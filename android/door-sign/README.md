# Croom Door Sign (Android)

The door sign app for the SMT1019 wall panel (Apolosign / Hopestar, RK3576, Android 14). It shows the room's
`/sign` page full screen and colours the light bar round the panel from the room's state:

| Sign shows | Light bar |
|---|---|
| Free | green |
| Soon (a booking within 10 minutes) | yellow |
| In use / booked | red |
| Not connected, the page failed to load | off |
| Before the page's first status (it says Connecting) | unchanged |

The page tells the app its state through `window.CroomPanel.setLight(state)` (`src/croom/control/static/sign.js`,
`setLight`); the colours live only in the app (`LightBar.levels`). In a browser there is no `CroomPanel` and the
sign is unchanged.

## How the light bar is driven

The panel's light controller is `/dev/ledjni`. The panel's own LED test (`com.elc.smt_test`, `libjnielc.so`) opens
it read-only and sends one `ioctl` per channel, 161 red, 162 green and 163 blue, with a level from 0 to 15 as the
argument. `app/src/main/cpp/ledbar.c` does the same. On a tablet without `/dev/ledjni` the app shows the sign with
no lights.

## Build

Needs JDK 17 and the Android SDK (platform 34, build-tools 34.0.0, NDK 26.3.11579264, CMake 3.22.1).

```bash
cd android/door-sign
echo "sdk.dir=$ANDROID_HOME" > local.properties
./gradlew testDebugUnitTest assembleDebug
```

The APK is `app/build/outputs/apk/debug/app-debug.apk`, signed with the debug key, for development. A panel that updates itself
from Settings runs a release build signed with the room key (see "Releases and the signing key").

### The people model

`app/src/main/assets/people.tflite` is TensorFlow's EfficientDet-Lite0 object detector (trained on COCO, 8-bit, a 320 × 320
picture in, 25 things found out, with its post-processing built in), under the Apache License 2.0, as TensorFlow publishes it for
its Android examples:
`https://storage.googleapis.com/download.tensorflow.org/models/tflite/task_library/object_detection/android/lite-model_efficientdet_lite0_detection_metadata_1.tflite`
(SHA-256 `2e04c53bfeac0ac2a30c057c7e2a777594ce39baaac35a92f74fb1e8c4fc4e0b`). `PeopleModel` checks its shapes as it loads it
and refuses any other model. TensorFlow Lite (`org.tensorflow:tensorflow-lite`, Apache License 2.0), which runs it, is the app's
only library.

## Install on a panel for development

A panel for a room is set up as "Set up a panel (once)" below says, with the release APK: a debug install cannot be updated to a
release. For development, with USB debugging on and the panel connected:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell cmd package set-home-activity to.croom.doorsign/.MainActivity
adb shell setprop persist.sys.bootapp to.croom.doorsign/to.croom.doorsign.MainActivity
```

The app is then the panel's home app: it starts with the panel and Home comes back to it.

On first start the setup screen asks for the Croom server (for example `10.0.0.5:8080`; the app adds
`http://` and `/sign`) and a PIN of 4 to 8 digits. Give it the room's plain HTTP address: the app does not know the
room's own certificate authority, so it cannot use the room's HTTPS port yet (`docs/reference.md`, "HTTPS on the
room's pages"), and its check-in crosses the network unencrypted.

## Setup and leaving the sign

Hold the top-left corner of the sign for 5 seconds and enter the PIN. Setup has the server address, a new PIN, buttons
to test the light bar and **Exit to Android**, which opens the panel's own home screen (Launcher3) with its status bar;
Home brings the sign back.

The panel's SystemUI keeps its status bar up after a restart; the app hides it with the panel maker's `elc.view.hide`
broadcast and shows it again with `elc.view.show` on Exit to Android.

## Room settings: the app as the panel's device owner

Settings on the touch Pi (Options › Settings, behind the room's PIN) reboots the panel, changes its Wi-Fi and updates this app,
without anyone at the panel, when the app is the panel's **device owner**. Android allows a device owner only on a panel with no
accounts on it, so it is set once per panel, after a factory reset. Without it the sign and its light bar work as before, and the
app still checks in with the room, telling Settings which jobs it can't do ("The door sign is not the panel's device owner: see its
setup guide").

### Set up a panel (once)

1. **Factory reset** the panel (Android Settings › System › Reset options › Erase all data). Go through Android's first-start
   screens without adding a Google account, turn on Wi-Fi (or plug in Ethernet), then turn on USB debugging (Settings › About
   tablet, tap Build number seven times; Settings › System › Developer options › USB debugging).
2. **Install the release APK** (signed with the room key: see "Releases and the signing key"; a panel set up with a debug
   build cannot update itself to a release):

   ```bash
   adb install -r app-release.apk
   ```

3. **Make the app the device owner:**

   ```bash
   adb shell dpm set-device-owner to.croom.doorsign/.AdminReceiver
   ```

   Android answers `Success: Device owner set to package to.croom.doorsign`. If it says the device already has accounts or
   users, the reset was not complete: do step 1 again.
4. **Make it the home app** and start it, as in "Install on a panel for development" above:

   ```bash
   adb shell cmd package set-home-activity to.croom.doorsign/.MainActivity
   adb shell setprop persist.sys.bootapp to.croom.doorsign/to.croom.doorsign.MainActivity
   adb shell am start -n to.croom.doorsign/.MainActivity
   ```

5. In the app's setup, enter the room's address and a PIN. The app checks in with the room every 5 seconds.
6. On the touch Pi, open **Options › Settings › Software** and tap **Allow** beside the door sign under **Devices waiting to
   join**. Its card then shows its version, "Up to date" (or the newest release and **Update** when there is a newer one) and
   **Reboot**; Settings › Network shows its Wi-Fi. Until the room has a camera password the card also says "Camera off: set the
   door sign camera password in Settings › Devices": that is normal.

The panel then runs the sign in Android's lock-task kiosk: no status bar, Home or Recents to leave it by. Setup (hold the top-left
corner, then the PIN) still has **Exit to Android**, which ends the kiosk; Home brings the sign, and the kiosk, back. Setup also says
whether the app is the device owner and where its check-in is ("Waiting to join: tap Allow…", "Joined the room at …").

To take the device owner away again (to give the panel to something else): factory reset it.

### What the room can do with it

- **Reboot** (Settings › Software): Android's `DevicePolicyManager.reboot`. The card says "Rebooted" when the panel is back.
- **Wi-Fi** (Settings › Network): look for networks, join one (with its password, or a hidden one by its name), forget one. The
  safety net is the TV Pi's and the touch Pi's: the panel keeps the network it is on, joins the new one, and must reach the TV Pi
  (`GET /api/status`) on it within 90 seconds; otherwise it goes back and says why ("Joined New Net, but the door sign could not
  reach the TV Pi on it within 90 seconds. The door sign is back on Office"). A panel that restarts during those 90 seconds goes
  back when the app starts. Android does not tell an app other than its own Settings that a password was wrong, so a wrong password
  shows as "Could not join … within 90 seconds".
  Android saves a password typed for a network it knows over the one it has, and an app can't read the old one back to put it
  back, so the panel refuses those: a password for the network it is on ("This door sign is on Office now: join another network
  first"), and for any other network it has saved ("Forget Guest first, then join it again"; joining a saved network with the
  password field left empty uses its saved password and is allowed).
- **Update** (Settings › Software, and Update all): see "Releases" below. The TV Pi downloads the release's APK from GitHub,
  checks it and keeps it in its data directory (`door-sign/`); the panel downloads it from the TV Pi
  (`GET /api/devices/apk/<versionCode>`, with its id and token), checks its size and SHA-256 against the job, that it is this app
  (`to.croom.doorsign`), the version the job names and newer than the one installed, and signed with the same key, and only then
  installs it through Android's `PackageInstaller` without asking. Updates from Settings need Android 12 or newer on the panel (the
  SMT1019 runs 14): before it, Android does not give an APK's signers for that check. Android restarts the app with the new version, which reports
  "Updated to version N". There is no going back (Android does not install an older version over a newer one): a panel that has not
  checked in within 5 minutes of installing shows "Door sign didn't check in after updating", and someone looks at the panel.

- **The camera for UniFi Protect** (from version 3; spec `docs/superpowers/specs/2026-11-06-door-sign-camera-design.md`): once the
  room has a **Door sign camera password** (Settings › Devices), a joined panel's check-in answer carries `{"user": "camera",
  "password", "name": "<room> door sign"}`, and `CameraService` (a foreground service of the camera type) runs: the front camera
  into the hardware H.264 encoder (1280 × 720, 15 fps, 1.5 Mbit/s, a keyframe every 2 s, no sound), ONVIF on TCP 8000
  (`Onvif`, WS-UsernameToken on everything but GetSystemDateAndTime), RTSP on TCP 8554 (`Rtsp`, `H264Rtp`, `StreamClients`; TCP
  interleaved only, at a path derived from the password that only an authenticated GetStreamUri hands out) and WS-Discovery on
  UDP 3702 (`Discovery`). No login, nothing listens. A failure stops it, puts "Camera off: …" on the card (`cannot.camera`) and
  is retried in 10 seconds. Android shows its green camera dot on the sign while it runs. Adopting it in Protect: the door sign
  manual, "The camera in UniFi Protect".
- **Its sound** (from version 4; spec `docs/superpowers/specs/2026-11-10-door-sign-camera-sound-design.md`): while the room's **Door
  sign camera sound** is on, the login carries `"sound": true`, the app grants itself `RECORD_AUDIO` as device owner (and denies it
  again when the switch goes off), the service runs as camera and microphone, and `SoundStream` sends the microphone as AAC-LC
  (16 kHz mono, 32 kbit/s) on a second RTSP track (`trackID=1`, interleaved channels 2-3, RFC 3640 AAC-hbr, `AacRtp`); ONVIF's
  profile gets an audio source and an AAC encoder. A microphone that fails turns only the sound off ("Sound off: …" on the card,
  `cannot.sound`); the picture carries on. No RTCP: a viewer lines the two tracks up by when each began.
- **Its people detection** (from version 5; spec `docs/superpowers/specs/2026-11-22-door-sign-camera-people-design.md`): while the
  room's **Door sign camera people detection** is on, the login carries `"people": true`, the camera draws a second, small picture
  beside the encoder's (`CameraStream.Second`, an `ImageReader`) and `PeopleWatch` looks at it on a thread of its own: `MotionGate`
  for movement five times a second and, while something moves or someone is there, `PeopleModel` (EfficientDet-Lite0 on TensorFlow
  Lite) on the left or the right square of the picture (`Frame`). `Presence` makes one yes or no of it, which `Events` and
  `OnvifEvents` tell Protect as ONVIF motion over PullPoint subscriptions (`/onvif/event_service`, `/onvif/subscription/<id>`):
  the only detections Protect takes from a camera that is not Ubiquiti's. What fails costs only the telling apart ("People
  detection off: …" on the card, `cannot.people`), never the picture: without the model any movement counts as someone, and
  without pictures to look at Protect is told there is movement all the time, so a recording that waits for motion goes on.

The check-in is the touch Pi's protocol (`POST /api/devices/checkin`, kind `sign`, the version being the app's `versionCode`); the
id and token are made by the app at its first start and kept in its private storage. Clearing the app's data makes a new id, which
asks to join again (a refused id stays refused).

## Releases and the signing key

Every release APK must be signed with the **same key**: Android installs an update only over an app signed with the same key, and
the app checks it before it installs. Debug builds (`assembleDebug`) keep using the debug key for development; they cannot update a
panel that runs a release, nor be updated to one.

These steps are for the repository's owner, who holds the release key and approves the release workflow. A panel updates
from Settings only with releases of `amirhmoradi/croom.to`, signed with the key its first APK was signed with.

### Make the key (once, for every room)

```bash
keytool -genkeypair -v -keystore door-sign-release.jks -alias door-sign \
    -keyalg RSA -keysize 4096 -validity 36500
```

Keep `door-sign-release.jks` and its passwords **out of the repository** (`.gitignore` refuses `*.jks`, `*.keystore` and
`keystore.properties`): in the office password manager, with a second copy offline. A lost key means every panel has to be reset
and set up again to take a release signed with a new one.

### Build a release

Releases are built by the workflow `.github/workflows/door-sign.yml`, so that each release's Sigstore signature says which
commit and which workflow built its APK (`docs/reference.md`, "Check a release";
`docs/superpowers/specs/2026-12-08-signed-releases-and-sbom-design.md`). The workflow builds the release APK with no key.
Only its release job, which waits in the GitHub environment `release` for the owner's approval, gives the key to `apksigner`,
then signs the APK keyless. The key lives in that environment's secrets, which the owner sets in the repository's settings:
`DOOR_SIGN_KEYSTORE_BASE64` (the file, `base64 -w0 door-sign-release.jks`), `DOOR_SIGN_KEYSTORE_PASSWORD`,
`DOOR_SIGN_KEY_ALIAS` and `DOOR_SIGN_KEY_PASSWORD`. Without one of them the release job signs nothing and names the one
missing. The release job has not run yet: the first release made this way is its first try.

The key's certificate is pinned in `release-certificate.sha256`, beside this file: the release job signs nothing while it
holds no fingerprint, and attaches nothing when the APK's certificate (`apksigner verify --print-certs`) is another one, so
changing the secrets alone cannot change the key. The owner pinned it on 2026-12-09, replacing the line
`PLACEHOLDER-NO-FINGERPRINT-YET` the file shipped with by the line this prints; a new key is pinned the same way, through a
pull request:

```bash
keytool -list -v -keystore door-sign-release.jks -alias door-sign | grep 'SHA256:'
```

To try a release APK on a panel before releasing it, build it on your own machine. An APK built this way carries no
signature of the workflow. Give Gradle the key in `android/door-sign/keystore.properties` (never committed):

```properties
storeFile=/path/to/door-sign-release.jks
storePassword=…
keyAlias=door-sign
keyPassword=…
```

or in the environment (`DOOR_SIGN_KEYSTORE`, `DOOR_SIGN_KEYSTORE_PASSWORD`, `DOOR_SIGN_KEY_ALIAS`, `DOOR_SIGN_KEY_PASSWORD`). Then:

```bash
./gradlew testDebugUnitTest assembleRelease
```

The APK is `app/build/outputs/apk/release/app-release.apk` (without a key Gradle leaves `app-release-unsigned.apk`, which no panel
installs).

### Publish it

1. Raise `versionCode` (and `versionName`) in `app/build.gradle` for every release, and commit it.
2. Tag that commit **`door-sign-<versionCode>`** (for example `door-sign-6`) and push the tag. The workflow refuses a tag that is
   not the app's `versionCode`.
3. Approve the release job (Actions, the run, Review deployments). It attaches the APK as **`app-release.apk`**, the app's bill
   of materials `door-sign-<versionCode>.cdx.json`, and a `.sigstore.json` signature beside each, to a draft release
   `door-sign-<versionCode>`. GitHub states each asset's SHA-256, which the TV Pi checks; when GitHub states none, the line
   `SHA-256: <hex>` the job writes in the release's notes is used instead.
4. Read the draft, title it with what changed, and publish it. Drafts and pre-releases are not offered.

The Software page lists the newest release and the ones between the panel's version and it; **Update** installs the newest.

### Hands-on checklist (a panel)

- `adb shell dpm set-device-owner …` succeeds after a reset; the sign starts in the kiosk (no status bar, Home and Recents do
  nothing); Exit to Android leaves it, Home brings it back.
- The panel appears under Devices waiting to join; Allow; its card says "Checked in just now" and its version.
- Reboot: the panel restarts and the card says "Rebooted".
- Network: Change Wi-Fi lists the networks; join one the TV Pi is reached on: kept. Join one it is not (a guest network): back on
  the old one within about 2 minutes, in words. Pull the panel's power during the 90 seconds: back on the old one after it starts.
- Retype the password of the network the panel is on, wrongly: the panel refuses ("This door sign is on … now: join another
  network first") and stays connected, its saved password unchanged.
- Update to a newer release: the sign comes back by itself on the new version, the card says "Updated to version N". An APK signed
  with another key, or an older version, is refused in words and nothing is installed.
- A panel without device owner (a debug build installed the old way): the sign works, the card says it is not the device owner, and
  Reboot, Update and Change Wi-Fi are not offered.
- People detection (the room's switch on, the camera adopted again in Protect): `adb logcat -s DoorSign` says "People: someone is
  there" within a second of walking into the picture and "People: nobody is there" about 10 seconds after leaving it, and Protect
  shows motion on the camera for the visit. The stream still plays at 15 frames a second, the sign's page and its 5-second
  check-in stay smooth, and the setup screen's camera line ends ", with people detection". The card says nothing of people. With
  the switch off again the line loses its ending and Protect is told of no motion.

## Testing over USB

`adb reverse tcp:8080 tcp:8080` lets the panel reach a Croom server on the computer at `127.0.0.1:8080`
(set that as the server in setup). `adb logcat -s DoorSign` shows each light change (`Light bar: free`).
