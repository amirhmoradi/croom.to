package to.croom.doorsign;

import android.Manifest;
import android.app.PendingIntent;
import android.app.admin.DevicePolicyManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.os.Build;
import android.util.Log;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.Supplier;
import org.json.JSONObject;

/**
 * The panel the door sign runs on: what it says of itself in its check-ins (Agent.Device) and the jobs it does (JobRunner.Abilities).
 * Reboot, Wi-Fi and silent updates need the app to be the panel's device owner (DevicePolicyManager.isDeviceOwnerApp); without it the
 * sign and its light bar work as before, it still checks in, and it tells the TV Pi which jobs it can't do and why.
 */
final class Panel implements Agent.Device, JobRunner.Abilities {

    static final String TAG = "DoorSign";
    static final String NOT_OWNER = "The door sign is not the panel's device owner: see its setup guide";
    static final String OLD_ANDROID = "Wi-Fi from Settings needs Android 11 or newer on the panel";
    // Before Android 12, getPackageArchiveInfo does not give an APK's signers with GET_SIGNING_CERTIFICATES: no updates there
    static final String OLD_ANDROID_UPDATE = "Updates from Settings need Android 12 or newer on the panel";
    static final int UPDATE_MIN_SDK = 31;
    static final long INSTALL_WAIT_MS = 3 * 60_000;
    // Why the camera is off, on the door sign's card (spec 2026-11-06, section 6)
    static final String CAMERA_NOT_OWNER = "Camera off: this panel is not the device owner";
    static final String CAMERA_NO_PASSWORD = "Camera off: set the door sign camera password in Settings › Devices";
    static final String CAMERA_FAILED = "Camera off: the camera did not start: ";
    static final String SOUND_OFF = "Sound off: ";          // the room records sound but the panel sends none (spec 2026-11-10)
    static final String PEOPLE_OFF = "People detection off: ";    // the room wants people told to Protect, the panel can't tell them (spec 2026-11-22)

    private final Context context;
    private final WifiChange wifi;
    private final Agent.Http http;
    private final Supplier<String> server;
    private final Supplier<Identity> identity;
    private final Store store;
    private final Supplier<String> cameraTrouble;
    private final Supplier<String> soundTrouble;
    private final Supplier<String> peopleTrouble;

    /**
     * @param cameraTrouble why the camera service is not running, or null while it runs; soundTrouble, why it sends no sound;
     *                      peopleTrouble, why it can't tell people from other movement.
     */
    Panel(Context context, WifiChange wifi, Agent.Http http, Supplier<String> server, Supplier<Identity> identity, Store store,
          Supplier<String> cameraTrouble, Supplier<String> soundTrouble, Supplier<String> peopleTrouble) {
        this.context = context.getApplicationContext();
        this.wifi = wifi;
        this.http = http;
        this.server = server;
        this.identity = identity;
        this.store = store;
        this.cameraTrouble = cameraTrouble;
        this.soundTrouble = soundTrouble;
        this.peopleTrouble = peopleTrouble;
    }

    boolean isOwner() {
        return Kiosk.isOwner(context);
    }

    private DevicePolicyManager dpm() {
        return context.getSystemService(DevicePolicyManager.class);
    }

    /**
     * As device owner: the location permission and location on, which Android asks for before it tells network names; the camera,
     * for the camera service (spec 2026-11-06); and the microphone while the room records sound, denied again when it stops (spec
     * 2026-11-10). On the check-in thread: the grants wait on Android's permission controller.
     */
    void grantPermissions() {
        if (!isOwner()) return;
        try {
            DevicePolicyManager dpm = dpm();
            String pkg = context.getPackageName();
            if (context.checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                dpm.setPermissionGrantState(AdminReceiver.component(context), pkg, Manifest.permission.CAMERA,
                        DevicePolicyManager.PERMISSION_GRANT_STATE_GRANTED);
            }
            CameraLogin login = CameraLogin.load(store);
            dpm.setPermissionGrantState(AdminReceiver.component(context), pkg, Manifest.permission.RECORD_AUDIO, login != null && login.sound
                    ? DevicePolicyManager.PERMISSION_GRANT_STATE_GRANTED : DevicePolicyManager.PERMISSION_GRANT_STATE_DENIED);
            dpm.setPermissionGrantState(AdminReceiver.component(context), pkg, Manifest.permission.ACCESS_FINE_LOCATION,
                    DevicePolicyManager.PERMISSION_GRANT_STATE_GRANTED);
            if (Build.VERSION.SDK_INT >= 33) {
                dpm.setPermissionGrantState(AdminReceiver.component(context), pkg, Manifest.permission.NEARBY_WIFI_DEVICES,
                        DevicePolicyManager.PERMISSION_GRANT_STATE_GRANTED);
            }
            if (Build.VERSION.SDK_INT >= 30) dpm.setLocationEnabled(AdminReceiver.component(context), true);
        } catch (RuntimeException e) {
            Log.w(TAG, "Could not grant the Wi-Fi, camera and microphone permissions: " + e);
        }
    }

    // --- Agent.Device

    @Override public long versionCode() {
        return installedVersion();
    }

    @Override public String versionName() {
        try {
            String name = context.getPackageManager().getPackageInfo(context.getPackageName(), 0).versionName;
            return name == null ? "" : name;
        } catch (PackageManager.NameNotFoundException e) {
            return "";
        }
    }

    @Override public String name() {
        return Build.MODEL == null ? "" : Build.MODEL;
    }

    @Override public JSONObject network() {
        try {
            return wifi.status();
        } catch (RuntimeException e) {
            return new JSONObject();
        }
    }

    @Override public Map<String, String> cannot() {
        Map<String, String> cannot = new LinkedHashMap<>();
        for (String type : Job.TYPES) {
            String why = cannot(type);
            if (why != null) cannot.put(type, why);
        }
        CameraLogin login = CameraLogin.load(store);
        String camera = cameraCannot(isOwner(), login, cameraTrouble.get());
        if (camera != null) cannot.put("camera", camera);
        String sound = camera == null ? soundCannot(login, soundTrouble.get()) : null;     // a camera that is off says enough
        if (sound != null) cannot.put("sound", sound);
        String people = camera == null ? peopleCannot(login, peopleTrouble.get()) : null;
        if (people != null) cannot.put("people", people);
        return cannot;
    }

    /** Why the camera is off, in the card's words, or null while it runs (`trouble`: the service's own reason, null when it runs). */
    static String cameraCannot(boolean owner, CameraLogin login, String trouble) {
        if (!owner) return CAMERA_NOT_OWNER;
        if (login == null) return CAMERA_NO_PASSWORD;
        return trouble == null ? null : CAMERA_FAILED + trouble;
    }

    /** Why the room's sound is not being sent, in the card's words, or null (`trouble`: the camera service's reason, null while it sends it). */
    static String soundCannot(CameraLogin login, String trouble) {
        return login == null || !login.sound || trouble == null ? null : SOUND_OFF + trouble;
    }

    /** Why people are not told from other movement, in the card's words, or null (`trouble`: the camera service's reason, null while they are). */
    static String peopleCannot(CameraLogin login, String trouble) {
        return login == null || !login.people || trouble == null ? null : PEOPLE_OFF + trouble;
    }

    // --- JobRunner.Abilities

    @Override public String cannot(String type) {
        if (!isOwner()) return NOT_OWNER;
        if (type.startsWith("wifi_") && Build.VERSION.SDK_INT < 30) return OLD_ANDROID;
        if (type.equals(Job.UPDATE) && Build.VERSION.SDK_INT < UPDATE_MIN_SDK) return OLD_ANDROID_UPDATE;
        return null;
    }

    @Override public void reboot() throws Refused {
        try {
            dpm().reboot(AdminReceiver.component(context));
        } catch (RuntimeException e) {
            throw new Refused("Android did not reboot the panel: " + e.getMessage());
        }
    }

    @Override public JSONObject scan() throws Refused {
        grantPermissions();
        return wifi.scan(true);
    }

    @Override public String connect(String ssid, String password, boolean hidden, String jobId, JobRunner.Progress progress) throws Refused {
        grantPermissions();
        return wifi.change(ssid, password, hidden, jobId, progress);
    }

    @Override public String forget(String ssid) throws Refused {
        grantPermissions();
        return wifi.forget(ssid);
    }

    @Override public long installedVersion() {
        try {
            return code(context.getPackageManager().getPackageInfo(context.getPackageName(), 0));
        } catch (PackageManager.NameNotFoundException e) {
            return 0;
        }
    }

    @Override public JSONObject wifiOutcome(String jobId) {
        JSONObject record = wifi.record();     // DoorSignApp has recovered the change already (WifiChange.recover) by now
        if (record == null || !jobId.equals(record.optString("job"))) return null;
        return record;
    }

    @SuppressWarnings("deprecation")
    static long code(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    @android.annotation.TargetApi(31)     // cannot(UPDATE) refuses updates on older Android
    @Override public String update(int versionCode, String sha256, long size, JobRunner.Progress progress) throws Refused {
        long installed = installedVersion();
        if (versionCode <= installed) {
            throw new Refused("The door sign has version " + installed + " already: Android installs only a newer one");
        }
        String base = server.get();
        if (base == null) throw new Refused("The sign has no Croom server");
        File folder = new File(context.getCacheDir(), "updates");
        File apk = new File(folder, "door-sign-" + versionCode + ".apk");
        try {
            clear(folder);
            if (!folder.mkdirs() && !folder.isDirectory()) throw new Refused("Could not make room for the download");
            Map<String, String> headers = new HashMap<>();
            headers.put(CheckIn.ID_HEADER, identity.get().id);
            headers.put(CheckIn.TOKEN_HEADER, identity.get().token);
            int status;
            try {
                status = http.download(base + "/api/devices/apk/" + versionCode, headers, apk, size);
            } catch (IOException e) {
                throw new Refused("Could not download version " + versionCode + " from the TV Pi: " + e.getMessage());
            }
            if (status != 200) throw new Refused("The TV Pi answered " + status + " for version " + versionCode);
            String problem = ApkCheck.download(apk.length(), ApkCheck.sha256(apk), size, sha256);
            if (problem != null) throw new Refused(problem);

            progress.say("Checking version " + versionCode);
            PackageManager pm = context.getPackageManager();
            PackageInfo own = pm.getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
            PackageInfo info = pm.getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNING_CERTIFICATES);
            problem = ApkCheck.app(context.getPackageName(), own.getLongVersionCode(), signers(own.signingInfo), versionCode,
                    info == null ? null : info.packageName, info == null ? -1 : info.getLongVersionCode(),
                    info == null ? null : signers(info.signingInfo));
            if (problem != null) throw new Refused(problem);

            progress.say("Installing version " + versionCode);
            install(apk, versionCode);
            return "Updated to version " + versionCode;
        } catch (IOException e) {
            throw new Refused("Could not install version " + versionCode + ": " + e.getMessage());
        } catch (PackageManager.NameNotFoundException e) {
            throw new Refused("Android does not know the door sign app: " + e.getMessage());
        } finally {
            clear(folder);
        }
    }

    @android.annotation.TargetApi(31)
    private static Set<String> signers(SigningInfo info) {
        Set<String> digests = new HashSet<>();
        if (info == null) return digests;
        Signature[] signatures = info.getApkContentsSigners();
        if (signatures != null) for (Signature s : signatures) digests.add(ApkCheck.sha256(s.toByteArray()));
        return digests;
    }

    /** One PackageInstaller session for the APK; as device owner Android installs it without asking anyone. Returns once Android says
     * it is installed (if the app is still alive to hear it); Refused with Android's words otherwise. */
    @android.annotation.TargetApi(31)
    private void install(File apk, int versionCode) throws IOException, Refused {
        PackageInstaller installer = context.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(context.getPackageName());
        params.setSize(apk.length());
        if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int session = installer.createSession(params);
        try (PackageInstaller.Session s = installer.openSession(session)) {
            try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("door-sign.apk", 0, apk.length())) {
                byte[] buffer = new byte[64 * 1024];
                for (int n; (n = in.read(buffer)) > 0; ) out.write(buffer, 0, n);
                s.fsync(out);
            }
            Intent done = new Intent(context, InstallReceiver.class).setAction(InstallReceiver.ACTION);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent pending = PendingIntent.getBroadcast(context, session, done, flags);
            Log.i(TAG, "Installing version " + versionCode + " (session " + session + ")");
            s.commit(pending.getIntentSender());
        } catch (IOException | RuntimeException e) {
            installer.abandonSession(session);
            throw e;
        }
        Installs.Result result;
        try {
            result = Installs.await(session, INSTALL_WAIT_MS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new Refused("The install of version " + versionCode + " was interrupted");
        }
        if (result == null) throw new Refused("Android did not finish installing version " + versionCode + " within 3 minutes");
        if (!result.ok) throw new Refused(result.words);
    }

    private static void clear(File folder) {
        File[] files = folder.listFiles();
        if (files != null) for (File f : files) //noinspection ResultOfMethodCallIgnored
            f.delete();
    }
}
