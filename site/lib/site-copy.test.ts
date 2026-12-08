import { describe, expect, test } from "bun:test";
import { ACKNOWLEDGEMENTS_URL, AUTHOR, CREDITS, REPO_URL } from "./brand";
import { INQUIRY_TYPES } from "./contact";
import { SITE_COPY } from "./site-copy";
import { SOVEREIGNTY_COPY } from "./sovereignty";
import { LANG_CODES } from "./site-meta";
import { TV_BRANDS } from "./tv-brands";
import { WORKS, WORKS_STATUSES } from "./works";

/** The structure of an object: keys and lengths of lists, without the values. */
function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (typeof v === "function") return "fn";
  if (v && typeof v === "object")
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape((v as Record<string, unknown>)[k])]));
  return typeof v;
}

/** The meeting notes services' keys, as each language's privacy page and sovereignty page name them. */
// The notes paragraph's sentence on a call whose Jitsi server transcribes it (spec 2026-12-08 notes from Jitsi's transcription):
// the room sends no sound and takes the server's own lines, with the names typed in the call
const SERVER_LINES: Record<string, string> = {
  en: "the room sends no sound: it takes the server's own lines",
  fr: "la salle n’envoie aucun son",
  de: "schickt der Raum keinen Ton",
  es: "la sala no envía ningún sonido",
  pt: "a sala não envia som nenhum",
  nl: "stuurt de ruimte geen geluid",
  ja: "会議室は音を送りません",
  zh: "会议室不发送任何声音",
  ar: "لا ترسل الغرفة أي صوت",
  fa: "اتاق هیچ صدایی نمی‌فرستد",
  id: "ruangan tidak mengirim suara apa pun",
};

const OWN_NETWORK: Record<string, string> = {
  en: "If both run on your own network", fr: "Si les deux tournent sur votre propre réseau", de: "Laufen beide in deinem eigenen Netzwerk",
  es: "Si los dos funcionan en tu propia red", pt: "Se os dois rodam na sua própria rede", nl: "Draaien ze allebei op je eigen netwerk",
  ja: "両方が自分のネットワークで動いていれば", zh: "如果两者都运行在您自己的网络上", ar: "وإذا كانا يعملان كلاهما على شبكتك أنت",
  fa: "اگر هر دو روی شبکهٔ خود", id: "Jika keduanya berjalan di jaringan Anda sendiri",
};

const SERVER_OUTSIDE: Record<string, string> = {
  en: "the transcription service it uses may be outside your network", fr: "peut se trouver hors de votre réseau",
  de: "kann außerhalb deines Netzwerks liegen", es: "puede estar fuera de tu red", pt: "pode estar fora da sua rede",
  nl: "kan buiten je netwerk staan", ja: "あなたのネットワークの外にあるかもしれません", zh: "可能位于您的网络之外",
  ar: "وقد تكون خدمة النسخ النصي التي يستخدمها خارج شبكتك", fa: "ممکن است بیرون از شبکهٔ شما باشد",
  id: "mungkin berada di luar jaringan Anda",
};

const NOTES_KEYS: Record<string, string> = {
  en: "the keys of the meeting notes services", fr: "les clés des services de notes de réunion",
  de: "die Schlüssel der Dienste für Besprechungsnotizen", es: "las claves de los servicios de notas de reunión",
  pt: "as chaves dos serviços de notas de reunião", nl: "de sleutels van de diensten voor vergadernotities", ja: "会議メモ用サービスの鍵",
  zh: "会议纪要服务的密钥", ar: "مفاتيح خدمات ملاحظات الاجتماعات", fa: "کلیدهای سرویس‌های یادداشت جلسه", id: "kunci layanan catatan rapat",
};

/** The mail relay's password (phase 4 of the AI design note), as each language's privacy page and sovereignty page name it. */
const MAIL_PASSWORD: Record<string, string> = {
  en: "the mail relay's password", fr: "le mot de passe du relais de courriel", de: "das Passwort des Mail-Relays",
  es: "la contraseña del relé de correo", pt: "a senha do relay de e-mail", nl: "het wachtwoord van de mailrelay",
  ja: "メール中継サーバーのパスワード", zh: "邮件中继服务器的密码", ar: "كلمة مرور مُرحِّل البريد", fa: "گذرواژهٔ رلهٔ ایمیل",
  id: "kata sandi relay email",
};

/** The notes destination's password or secret (spec 2026-12-08, notes to your own tools), as each language's privacy page and
 * sovereignty page name it, right after the mail relay's password. */
const SEND_SECRET: Record<string, string> = {
  en: "the password or secret of the folder or webhook the notes may be sent to",
  fr: "le mot de passe ou le secret du dossier ou du webhook où les notes peuvent être envoyées",
  de: "das Passwort oder Geheimnis des Ordners oder Webhooks, an den die Notizen gehen dürfen",
  es: "la contraseña o el secreto de la carpeta o el webhook al que pueden enviarse las notas",
  pt: "a senha ou o segredo da pasta ou do webhook para onde as notas podem ser enviadas",
  nl: "het wachtwoord of geheim van de map of webhook waar de notities naartoe mogen",
  ja: "メモの送り先のフォルダーまたは Webhook のパスワードやシークレット",
  zh: "纪要可发送到的文件夹或 Webhook 的密码或密钥",
  ar: "كلمة مرور أو سرّ المجلد أو الـ Webhook الذي قد تُرسل إليه الملاحظات",
  fa: "گذرواژه یا کلید مخفی پوشه یا Webhookی که ممکن است یادداشت‌ها به آن فرستاده شوند",
  id: "kata sandi atau rahasia folder atau webhook tujuan pengiriman catatan",
};

/** The password of a calendar on your own server (CalDAV), as each language's privacy page and sovereignty page name it. */
const CALDAV_PASSWORD: Record<string, string> = {
  en: "the password of your own calendar server", fr: "le mot de passe de votre propre serveur d’agenda",
  de: "das Passwort deines eigenen Kalenderservers", es: "la contraseña de tu propio servidor de calendario",
  pt: "a senha do seu próprio servidor de agenda", nl: "het wachtwoord van je eigen agendaserver", ja: "自前のカレンダーサーバーのパスワード",
  zh: "您自己日历服务器的密码", ar: "كلمة مرور خادم التقويم الخاص بك", fa: "گذرواژهٔ سرور تقویم خودتان", id: "kata sandi server kalender Anda sendiri",
};

/** The MQTT broker's password (building systems, spec 2026-12-07), as each language's privacy page and sovereignty page name it. */
const MQTT_PASSWORD: Record<string, string> = {
  en: "the MQTT broker's password", fr: "le mot de passe du broker MQTT", de: "das Passwort des MQTT-Brokers",
  es: "la contraseña del bróker MQTT", pt: "a senha do broker MQTT", nl: "het wachtwoord van de MQTT-broker",
  ja: "MQTT ブローカーのパスワード", zh: "MQTT 代理服务器的密码", ar: "كلمة مرور وسيط MQTT", fa: "گذرواژهٔ کارگزار MQTT",
  id: "kata sandi broker MQTT",
};

/** Element Call's guest, as each language's privacy item says it is registered: under the room's name, on the homeserver (T-012). */
const GUEST_WAY: Record<string, string> = {
  en: "as a guest Element Call's page registers on the homeserver under the room's name",
  fr: "comme invité que la page d’Element Call inscrit sur le serveur d’accueil sous le nom de la salle",
  de: "als Gast, den die Seite von Element Call unter dem Namen des Raums auf dem Homeserver registriert",
  es: "como invitado que la página de Element Call registra en el servidor doméstico con el nombre de la sala",
  pt: "como convidado que a página do Element Call registra no servidor doméstico com o nome da sala",
  nl: "als gast die de pagina van Element Call onder de naam van de ruimte op de homeserver registreert",
  id: "sebagai tamu yang didaftarkan halaman Element Call di homeserver dengan nama ruangan",
  ja: "Element Call のページが会議室の名前でホームサーバーに登録するゲスト",
  zh: "以 Element Call 页面用会议室名称在主服务器上注册的访客身份加入",
  ar: "بصفة ضيف تسجّله صفحة Element Call على الخادم المنزلي باسم الغرفة",
  fa: "به‌عنوان مهمانی که صفحهٔ Element Call با نام اتاق روی سرور خانگی ثبت می‌کند",
};

/** Element Call's guest account, as each language's privacy item says the room deactivates it after the call (T-015). */
const GUEST_DEACTIVATED: Record<string, string> = {
  en: "(a new account for each call, deactivated after it; left signed out where the homeserver refuses)",
  fr: "(un nouveau compte à chaque appel, désactivé ensuite ; laissé déconnecté si le serveur d’accueil refuse)",
  de: "(für jeden Anruf ein neues Konto, danach deaktiviert; abgemeldet belassen, wenn der Homeserver das ablehnt)",
  es: "(una cuenta nueva en cada llamada, desactivada después; con la sesión cerrada si el servidor doméstico se niega)",
  nl: "(bij elk gesprek een nieuw account, daarna gedeactiveerd; afgemeld achtergelaten als de homeserver weigert)",
  pt: "(uma conta nova a cada chamada, desativada depois; deixada desconectada se o servidor doméstico recusar)",
  ar: "(حساب جديد لكل مكالمة، يُعطَّل بعدها؛ ويبقى مسجَّل الخروج منه إذا رفض الخادم المنزلي)",
  fa: "(برای هر تماس یک حساب تازه، که پس از تماس غیرفعال می‌شود؛ و اگر سرور خانگی نپذیرد، خارج‌شده باقی می‌ماند)",
  ja: "（通話ごとに新しいアカウントができ、通話後に無効化します。ホームサーバーが拒否した場合は、サインアウトした状態で残ります）",
  zh: "（每次通话一个新账号，通话后停用；主服务器拒绝时则登出后保留）",
  id: "(akun baru untuk setiap panggilan, dinonaktifkan setelahnya; dibiarkan keluar jika homeserver menolak)",
};

/** The password of the room's Matrix account for Element Call, as each language's privacy page and sovereignty page name it. */
const MATRIX_PASSWORD: Record<string, string> = {
  en: "the password of the room's Matrix account for Element Call",
  fr: "le mot de passe du compte Matrix de la salle pour Element Call",
  de: "das Passwort des Matrix-Kontos des Raums für Element Call",
  es: "la contraseña de la cuenta de Matrix de la sala para Element Call",
  pt: "a senha da conta Matrix da sala para o Element Call",
  nl: "het wachtwoord van het Matrix-account van de ruimte voor Element Call",
  id: "kata sandi akun Matrix ruangan untuk Element Call",
  ja: "Element Call 用の会議室の Matrix アカウントのパスワード",
  zh: "会议室用于 Element Call 的 Matrix 账号的密码",
  ar: "كلمة مرور حساب Matrix الخاص بالغرفة لـ Element Call",
  fa: "گذرواژهٔ حساب Matrix اتاق برای Element Call",
};

/** The helpdesk's key of Report a problem (spec 2026-12-08), as each language's privacy page and sovereignty page name it. */
const HELPDESK_KEY: Record<string, string> = {
  en: "the helpdesk's key for Report a problem", fr: "la clé du support pour Signaler un problème",
  de: "der Schlüssel des Helpdesks für Problem melden", es: "la clave del servicio de asistencia para Informar de un problema",
  pt: "a chave do suporte para Relatar um problema", nl: "de sleutel van de helpdesk voor Een probleem melden",
  ja: "問題の報告に使うヘルプデスクの鍵", zh: "报告问题所用的服务台密钥", ar: "مفتاح مكتب الدعم الخاص بالإبلاغ عن مشكلة",
  fa: "کلید میز کمک برای گزارش مشکل", id: "kunci helpdesk untuk Laporkan masalah",
};

/** Every text of a dictionary, functions left out. */
function texts(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(texts);
  if (v && typeof v === "object") return Object.values(v).flatMap(texts);
  return [];
}

describe("the site's words (parity between every language)", () => {
  // One test per language: a language that is behind does not hide the others.
  for (const l of LANG_CODES) {
    test(`${l}: the same structure as English, the source`, () => {
      expect(shape(SITE_COPY[l])).toEqual(shape(SITE_COPY.en));
    });
  }

  test("no empty text", () => {
    for (const l of LANG_CODES) for (const t of texts(SITE_COPY[l])) expect(t.trim().length, l).toBeGreaterThan(0);
  });

  test("texts with a blank to fill: what is given appears in the sentence", () => {
    for (const l of LANG_CODES) {
      const c = SITE_COPY[l];
      expect(c.ui.shareLang("Deutsch"), l).toContain("Deutsch");
      expect(c.guidesUi.updated("28 nov"), l).toContain("28 nov");
      expect(c.compareUi.edgeOther("Example Rooms"), l).toContain("Example Rooms");
      expect(c.compareUi.chooseOther("Example Rooms"), l).toContain("Example Rooms");
      expect(c.compareUi.checked("28 nov"), l).toContain("28 nov");
      for (const part of ["7", "4"]) expect(c.contact.check(7, 4), l).toContain(part);
    }
  });

  test("plain text: no tag, no markdown, no link", () => {
    for (const l of LANG_CODES) {
      for (const t of texts(SITE_COPY[l])) {
        expect(t, l).not.toMatch(/<[a-z!/]|\]\(|\*\*|https?:\/\//i);
      }
    }
  });
});

describe("home page", () => {
  test("the honesty paragraph names joining Microsoft Teams and Meeting notes among the parts tested only against stand-ins", () => {
    const notes: Record<string, string> = {
      en: "Meeting notes", fr: "notes de réunion", de: "Besprechungsnotizen", es: "notas de reunión", pt: "notas de reunião",
      nl: "vergadernotities", ja: "会議メモ", zh: "会议纪要", ar: "ملاحظات الاجتماعات", fa: "یادداشت جلسه", id: "catatan rapat",
    };
    for (const l of LANG_CODES) {
      const honesty = texts(SITE_COPY[l]).find((t) => t.includes("Raspberry Pi") && t.includes("Jitsi Meet") && t.includes("365")) ?? "";
      expect(honesty, `${l}: joining Teams`).toContain("Microsoft Teams");
      expect(honesty, `${l}: Meeting notes`).toContain(notes[l]);
    }
  });

  test("the same number of blocks in every language: 4 pills, 4 things to have, 3 steps, 2 ways to a first call, 4 promises, 9 features, 4 questions", () => {
    for (const l of LANG_CODES) {
      const c = SITE_COPY[l];
      expect(c.hero.pills, l).toHaveLength(4);
      expect(c.landing.needs, l).toHaveLength(4);
      expect(c.landing.start, l).toHaveLength(3);
      expect(c.landing.firstCall, l).toHaveLength(2);
      expect(c.landing.trust, l).toHaveLength(4);
      expect(c.landing.features, l).toHaveLength(9);
      expect(c.landing.faq, l).toHaveLength(4);
      expect(new Set(c.landing.faq.map((f) => f.q)).size, l).toBe(4);
    }
  });

  // docs/reference.md, "Software updates": the TV Pi and the table Pi go back by themselves; the door sign cannot.
  test("home: the updates feature names the devices that undo an update, not the whole room", () => {
    const updates = SITE_COPY.en.landing.features.find((f) => f.title === "Updates that undo themselves")!;
    expect(updates.body).toContain("The room computer and the table Pi go back by themselves");
    expect(updates.body).not.toContain("goes back by itself");
    const i = SITE_COPY.en.landing.features.indexOf(updates);
    for (const l of LANG_CODES) expect(SITE_COPY[l].landing.features[i].body, l).toContain("Pi");
  });

  test("what works today: one row per state in every group, and every mark has a name and a meaning", () => {
    for (const l of LANG_CODES) {
      const c = SITE_COPY[l];
      expect(c.landing.works.groups.map((g) => g.rows.length), l).toEqual(WORKS.map((g) => g.length));
      for (const s of WORKS_STATUSES) {
        expect(c.marks[s].trim().length, l).toBeGreaterThan(0);
        expect(c.marks.legend[s].trim().length, l).toBeGreaterThan(0);
      }
      for (const s of ["yes", "no"] as const) expect(c.marks[s].trim().length, l).toBeGreaterThan(0);
    }
  });

  /** The names of the rows that carry a state, in English. */
  const rowsIn = (state: string) =>
    SITE_COPY.en.landing.works.groups.flatMap((g, i) => g.rows.filter((_, j) => WORKS[i][j] === state).map((r) => r.name)).join(" | ");

  // The candour the page promises: what does not work is said, by name.
  test("English: the limits are on the page (Teams, Webex, HTTPS, and what is only tested against a stand-in)", () => {
    const w = SITE_COPY.en.landing.works;
    expect(rowsIn("no")).toContain("Webex");
    // Teams is joined through Azure Communication Services, and only against a stand-in so far (spec 2026-11-29 Teams)
    expect(rowsIn("no")).not.toContain("Teams");
    expect(rowsIn("standIn")).toContain("Microsoft Teams");
    expect(w.groups[0].rows.find((r) => r.name === "Microsoft Teams")!.note).toContain("Tested against a stand-in, never in a real meeting");
    // The library a Google TV is spoken to through is installed with the room software: built, and not yet tried on a TV.
    expect(rowsIn("no")).not.toContain("Google TV");
    for (const word of ["Microsoft 365", "PC with Debian 13 or Ubuntu 24.04 LTS", "LG", "Samsung", "Sony", "Roku", "Fire TV", "Google TV"]) {
      expect(rowsIn("standIn")).toContain(word);
    }
    expect(rowsIn("works")).not.toContain("Microsoft");
    // Built in the integrations wave, and tried in containers or against a stand-in only (docs/reference.md, "What is verified").
    for (const word of ["BigBlueButton", "La Suite Meet", "Nextcloud Talk", "Element Call", "CalDAV", "MQTT", "Prometheus", "mirror"]) expect(rowsIn("standIn")).toContain(word);
    const note = (name: string) => w.groups.flatMap((g) => g.rows).find((r) => r.name.startsWith(name))!.note;
    const items = (l: (typeof LANG_CODES)[number]) => SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
    // in meetings on a real BigBlueButton 4.0 with Greenlight 3 in containers (T-016); Greenlight's own recording default said
    expect(note("BigBlueButton")).toBe("Tested against a stand-in, and in meetings on a real server in containers, with a made-up camera and microphone. A Greenlight room is joined only once its owner turns recording off. Not yet in a real room.");
    for (const l of LANG_CODES) {
      const row = SITE_COPY[l].landing.works.groups.flatMap((g) => g.rows).find((r) => r.name.startsWith("BigBlueButton"))!;
      expect(row.note, l).toContain("Greenlight");
    }
    // joined calls through La Suite Meet's own page on a real server in containers, under xvfb-run (T-017): said in every language,
    // in its works note, its privacy item and its two sovereignty sentences
    expect(note("La Suite Meet")).toBe("Tested against a stand-in, and in calls on a real server in containers, with a made-up camera and microphone. Not yet in a real room.");
    const containers: Record<(typeof LANG_CODES)[number], string> = { en: "containers", fr: "conteneurs", de: "Containern", es: "contenedores", nl: "containers", pt: "contêineres", ja: "コンテナ", zh: "容器", ar: "حاويات", fa: "کانتینر", id: "kontainer" };
    for (const l of LANG_CODES) {
      const row = SITE_COPY[l].landing.works.groups.flatMap((g) => g.rows).find((r) => r.name.startsWith("La Suite Meet"))!;
      expect(row.note, l).toContain(containers[l]);
      expect(items(l).find((t) => t.includes("LiveKit") && t.includes("Suite"))!, l).toContain(containers[l]);
    }
    expect(note("Nextcloud Talk")).toBe("Tested against a stand-in, and in calls on a real server in containers, with a made-up camera and microphone and nobody else in them. Not yet in a real room.");
    // Nextcloud Talk's privacy item, once in each language, never says no page off the list loads: a redirect from the server does,
    // and the room ends the join.
    for (const l of LANG_CODES) expect(items(l).filter((t) => t.includes("Nextcloud") && t.includes("STUN")).length, l).toBe(1);
    expect(items("en").join(" ")).toContain(
      "the room loads a call's pages from those servers, and a page that leaves them ends the join (a redirect from the server loads first)"
    );
    // BigBlueButton's and La Suite Meet's say the same, in each language as Talk's does: never "from no other" (T-009).
    for (const l of LANG_CODES) {
      for (const name of ["BigBlueButton", "Suite"]) expect(items(l).filter((t) => t.includes(name)).length, `${l} ${name}`).toBe(1);
    }
    for (const name of ["BigBlueButton", "La Suite Meet"]) {
      expect(items("en").find((t) => t.startsWith(name))!).toContain(
        "pages from those servers, and a page that leaves them ends the join (a redirect from the server loads first)"
      );
    }
    for (const word of ["and from no other", "y de ningún otro", "et depuis aucun autre", "und von keinem anderen", "en van geen andere",
      "e de nenhum outro", "dan tidak dari server lain", "不从其他任何服务器加载", "ほかのサーバーからは読み込みません", "و نه از هیچ سرور دیگری",
      "ولا تحمّلها من أي خادم غيرها"]) {
      for (const l of LANG_CODES) expect(items(l).filter((t) => t.includes("BigBlueButton") || t.includes("Suite")).join(" "), `${l} ${word}`).not.toContain(word);
    }
    // joined once through Element Call's own page under xvfb-run (T-012): alone in the call, with a made-up camera and microphone
    expect(note("Element Call")).toBe("Tested against a stand-in, and joined once through Element Call's own page in containers, as the room's account and as a guest, alone in the call with a made-up camera and microphone. Not yet in a call with anyone else or in a real room.");
    // and in every language: the row's note names Element Call's own page, which the earlier note (its servers' answers only) did not
    for (const l of LANG_CODES) {
      const row = SITE_COPY[l].landing.works.groups.flatMap((g) => g.rows).find((r) => r.name.startsWith("Element Call"))!;
      expect(row.note, l).toContain("Element Call");
    }
    expect(note("Your own calendar server (CalDAV)")).toContain("Tried against Radicale and Nextcloud in containers. Not yet in a real room.");
    expect(note("Building systems")).toContain("Mosquitto and Home Assistant in containers");
    expect(note("Prometheus")).toContain("never with a fleet of real rooms");
    expect(note("Updates from a mirror")).toContain("Forgejo in a container");
    expect(rowsIn("partly")).toContain("hosted by another account");
    // A Microsoft 365 calendar is read, and booked in when the room may write to it: no page says booking needs Google any more.
    expect(w.groups[1].rows[1].note).toContain("Books from the room's screens when the room is allowed to write to the room mailbox");
    expect(JSON.stringify(SITE_COPY.en)).not.toContain("needs Google Calendar");
    expect(JSON.stringify(SITE_COPY.en)).not.toContain("Booking from the room's screens needs Google Workspace.");
    // HTTPS is there, and the note says what it takes and what was not verified: no more than docs/reference.md does.
    for (const word of ["plain HTTP", "its own certificate authority", "once it trusts that authority", "The door sign app is not on HTTPS yet",
      "has not been tried on real devices", "PIN", "network you trust"]) expect(w.network).toContain(word);
    expect(texts(SITE_COPY.en).join(" ")).not.toContain("HTTPS is not built yet");
    expect(w.closing).toContain("To be honest");
    // What the repository's README says of itself, where a visitor sees it.
    expect(w.closing).toContain("has not yet verified it on real hardware itself");
    expect(SITE_COPY.en.landing.startNote).toContain("has not yet tried the quick start on real hardware");
    expect(SITE_COPY.en.marks.legend.standIn).toContain("Not yet tried on the real thing");
  });

  test("English: a first call needs a Google account or Zoom keys, and the page says so beside the quick start", () => {
    const l = SITE_COPY.en.landing;
    expect(l.firstCall.join(" ")).toContain("Google account");
    expect(l.firstCall.join(" ")).toContain("Zoom Meeting SDK app");
    expect(l.faq[1].a).toContain("None with Croom");
  });

  test("English: the given text, word for word", () => {
    const c = SITE_COPY.en;
    expect(c.hero.title).toBe("The meeting room that runs on a Raspberry Pi");
    expect(c.hero.pills).toEqual(["Free and open source", "No Croom account", "Runs on your network", "Zoom and Google Meet"]);
    expect(c.hero.chips).toEqual({ free: "Free", soon: "Starting soon", busy: "In use" });
    expect(c.landing.startTitle).toBe("One room in three steps");
    expect(c.landing.start.map((s) => s.title)).toEqual(["Run one command", "Read the address on the TV", "Open it on your phone"]);
    expect(c.landing.trustTitle).toBe("Nothing sits between your room and its meetings");
    expect(c.landing.faq[0]).toEqual({
      q: "Is Croom really free?",
      a: "Yes. The software is free and open source under the Apache 2.0 license. You pay for the hardware. There is no Croom account, no subscription and no paid tier.",
    });
    expect(c.footer.name).toBe("Croom: a conference room you own");
    expect(c.landing.originTitle).toBe("Built in France, in the open");
    expect(c.landing.originBy).toBe("Built by");
    expect(c.footer.builtBy).toBe("Built in France by");
    expect(c.why.sections.at(-1)).toEqual({
      title: "Who builds it",
      paras: [
        "Croom is built in France by Amir Moradi, in the open: every change is public.",
        "It stands on the work of others, who are thanked in the repository. Set up a room, tell us what happened, and you help build it too.",
      ],
    });
  });
});

// The site says who builds Croom and names nobody else: the people and projects it stands on are thanked in one file
// of the repository (ACKNOWLEDGEMENTS.md), which the footer links to in small type. e2e/site-meta.static.test.ts reads
// the export for the names themselves.
describe("who builds it, and the acknowledgements", () => {
  test("the footer's link has its word in every language, and goes to the file in the repository", () => {
    expect(Object.fromEntries(LANG_CODES.map((l) => [l, SITE_COPY[l].footer.acknowledgements]))).toEqual({
      en: "Acknowledgements",
      fr: "Remerciements",
      de: "Danksagungen",
      es: "Agradecimientos",
      pt: "Agradecimentos",
      nl: "Dankbetuigingen",
      ja: "謝辞",
      zh: "致谢",
      ar: "شكر وتقدير",
      fa: "سپاسگزاری",
      id: "Ucapan terima kasih",
    });
    expect(ACKNOWLEDGEMENTS_URL).toBe(`${REPO_URL}/blob/main/ACKNOWLEDGEMENTS.md`);
    expect(Object.keys(CREDITS)).toEqual(["lucide", "lexend"]);
  });

  test("the Why page ends on who builds it, with the author's name as it is written everywhere (it becomes a link)", () => {
    for (const l of LANG_CODES) {
      const last = SITE_COPY[l].why.sections.at(-1)!;
      expect(last.paras, l).toHaveLength(2);
      expect(last.paras[0], l).toContain(AUTHOR.name);
      expect(texts(SITE_COPY[l]).filter((t) => t.includes(AUTHOR.name)), l).toEqual([last.paras[0]]);
    }
  });
});

describe("TV brands", () => {
  test("six kinds of TV, each cell with a mark that has a name in every language", () => {
    expect(TV_BRANDS.map((t) => t.name)).toEqual(["LG webOS", "Samsung Tizen", "Sony Bravia", "Roku TV", "Fire TV", "Google TV"]);
    for (const l of LANG_CODES) {
      const m = SITE_COPY[l].marks;
      for (const tv of TV_BRANDS) for (const k of ["on", "input", "volume", "pointer"] as const) expect(m[tv[k]].trim().length, `${l} ${tv.id}`).toBeGreaterThan(0);
    }
  });

  // docs/reference.md, "TV brands": only an LG has a pointer, a Samsung's Input opens its own menu, a Google TV takes the volume keys and the four HDMI keys.
  test("what the reference says of each brand", () => {
    const by = Object.fromEntries(TV_BRANDS.map((t) => [t.id, t]));
    expect(TV_BRANDS.filter((t) => t.pointer === "yes").map((t) => t.id)).toEqual(["lg"]);
    expect(by.samsung.input).toBe("partly");
    expect([by.androidtv.on, by.androidtv.input, by.androidtv.volume, by.androidtv.pointer]).toEqual(["yes", "yes", "yes", "no"]);
    for (const l of LANG_CODES) expect("googleTv" in SITE_COPY[l].tvGrid, l).toBe(false);
    expect(SITE_COPY.en.tvGrid.tested).toContain("None of the six has been run against a real TV by this project");
  });
});

describe("the voice (English, the source)", () => {
  const all = texts(SITE_COPY.en);

  test("no em dash, no exclamation mark", () => {
    for (const t of all) expect(t).not.toMatch(/[—!]/);
  });

  test("no price is quoted: prices change", () => {
    for (const t of all) expect(t).not.toMatch(/[$€£]\s?\d|\d\s?(dollars|euros|USD|EUR)/i);
  });

  test("why Croom exists: 250 to 350 words", () => {
    const w = SITE_COPY.en.why;
    const words = [w.lead, ...w.sections.flatMap((s) => [s.title, ...s.paras])].join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(250);
    expect(words).toBeLessThanOrEqual(350);
  });
});

describe("pages", () => {
  test("hardware: seven parts in every language; one room needs four things, and several rooms add four", () => {
    for (const l of LANG_CODES) {
      expect(SITE_COPY[l].hardware.rows, l).toHaveLength(7);
      expect(SITE_COPY[l].hardware.one.items, l).toHaveLength(4);
      expect(SITE_COPY[l].hardware.fleet.items, l).toHaveLength(4);
    }
  });

  test("hardware (English): a PC is Debian 13 or Ubuntu 24.04 LTS, verified in containers only, and has no laptop switch", () => {
    const rows = SITE_COPY.en.hardware.rows;
    expect(rows[0].other).toContain("Debian 13 or Ubuntu 24.04 LTS");
    expect(rows[0].other).toContain("Verified in containers only, not yet on real PC hardware");
    expect(rows[6].reference).toContain("A PC has no laptop switch");
    expect(rows[5].other).toContain("never been installed on a real cluster");
    expect(texts(SITE_COPY.en).join(" ")).not.toContain("22.04");
  });

  test("privacy: says what the site does not do and what a room talks to (English)", () => {
    const p = SITE_COPY.en.privacy;
    const all = texts(p).join(" ");
    for (const word of ["no cookies", "no analytics", "Zoom", "Google", "GitHub", "port 8080", "plain HTTP", "PIN",
      "a certificate authority of its own, with no outside service", "has not been tried on real devices"]) {
      expect(all).toContain(word);
    }
    expect(p.sections.length).toBeGreaterThanOrEqual(5);
  });

  // docs/reference.md, "Metrics and alerts from the dashboard": the dashboard sends a webhook you set a room's name and when it went
  // offline or came back. The item that names the dashboard says so, in every language, just before GitHub's.
  test("privacy: the dashboard's item names the webhook for alerts, and what it is sent", () => {
    for (const l of LANG_CODES) {
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      const github = items.findIndex((i) => i.includes("GitHub"));
      expect(github, l).toBeGreaterThan(0);
      expect(items[github - 1], l).toMatch(/webhook/i);
    }
    const items = texts(SITE_COPY.en.privacy);
    expect(items).toContain(
      "Your own dashboard, if you run one. It sends nothing on, unless you give it a webhook for alerts: then it sends that webhook a room's name, and when the room went offline or came back.",
    );
  });

  // Element Call: the room signs in as its own Matrix account on servers you name, and its call goes to the media server those
  // servers name. Listed right after La Suite Meet, in every language, with what it was tested against.
  test("privacy: Element Call servers are a place a room talks to, after La Suite Meet and Nextcloud Talk, with what they were tested against", () => {
    const en = SITE_COPY.en.privacy.sections.find((s) => s.title === "What a room talks to");
    const item = (en && "items" in en && en.items ? [...en.items] : []).find((i) => i.startsWith("Element Call servers")) ?? "";
    expect(item).toBe(
      "Element Call servers, only if you name them: the room signs in there as its own Matrix account, or, with guest join on, as a guest Element Call's page registers on the homeserver under the room's name (a new account for each call, deactivated after it; left signed out where the homeserver refuses), refuses the TV's requests addressed to any other host in those calls (a listed server can still redirect one there), and ends the join when the call's page goes to one; the call's sound and video go to the media server those servers name. Tested against a stand-in, and joined once in containers, alone in the call with a made-up camera and microphone."
    );
    expect(item).toContain("Tested against a stand-in");
    for (const l of LANG_CODES) {
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      const element = items.filter((i) => i.includes("Element Call"));
      expect(element.length, l).toBe(1);
      expect(element[0], l).toContain("Matrix");
      // the guest way in (T-012): what leaves is the room's name, as a new account on the homeserver each call
      expect(element[0], l).toContain(GUEST_WAY[l]);
      expect(element[0], l).toContain(GUEST_DEACTIVATED[l]);
      expect(items[items.indexOf(element[0]) - 1], l).toMatch(/Nextcloud/);
    }
  });

  // docs/reference.md, "What the room's page may load": Microsoft's calling library sends its own telemetry to
  // Microsoft. A list that names Microsoft for the calendar and leaves Teams out would hide it.
  test("privacy: where Microsoft is listed for the calendar, joining Teams and its library's usage data are listed too", () => {
    for (const l of LANG_CODES) {
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      const calendar = items.findIndex((i) => /Microsoft[ -]365/.test(i));
      expect(calendar, l).toBeGreaterThanOrEqual(0);
      const teams = items[calendar + 1] ?? "";
      for (const word of ["Azure Communication Services", "Teams", "Microsoft"]) expect(teams, l).toContain(word);
      expect(teams.split("Microsoft").length - 1, `${l}: the service and the library are both Microsoft's`).toBeGreaterThanOrEqual(3);
    }
    const en = SITE_COPY.en.privacy;
    const teams = texts(en).find((t) => t.includes("Azure Communication Services")) ?? "";
    expect(teams).toContain("only if you switch on joining Teams, with your organization's own key");
    expect(teams).toContain("sends its own usage data to Microsoft");
    const all = texts(en).join(" ");
    expect(all).toContain("no telemetry of ours");
    expect(all).not.toContain("no telemetry.");
  });

  // docs/reference.md, "Read a calendar on your own server (CalDAV)": the room talks to that server, and keeps its password.
  test("privacy: a calendar on your own server (CalDAV) is a place a room talks to, and its password a key it keeps", () => {
    for (const l of LANG_CODES) {
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      expect(items.filter((i) => i.includes("(CalDAV)") || i.includes("（CalDAV）")).length, l).toBe(1);
      const keys = texts(SITE_COPY[l].privacy).find((t) => t.includes(NOTES_KEYS[l])) ?? "";
      expect(keys, l).toContain(CALDAV_PASSWORD[l]);
      expect(SOVEREIGNTY_COPY[l].own.map((t) => t.body).join(" "), l).toContain(CALDAV_PASSWORD[l]);
    }
    const en = texts(SITE_COPY.en.privacy);
    expect(en).toContain("Your own calendar server (CalDAV), only if the room reads its calendar there.");
    expect(en.find((t) => t.includes("pairing key"))).toContain("The calendar key or the password of your own calendar server, the Zoom keys");
  });

  test("privacy (English): the camera is the meeting's, and Auto framing and the people count look at it too; every key is named", () => {
    const en = SITE_COPY.en;
    const all = [...texts(en.privacy), ...en.landing.faq.map((f) => f.a)].join(" ");
    expect(all).not.toContain("by nothing else");
    expect(all).toContain(
      "If you switch on Auto framing or the people count, the room computer also looks at the camera's picture itself, to find where people are or how many there are. It keeps a number, never a picture."
    );
    const keys = texts(en.privacy).find((t) => t.includes("pairing key")) ?? "";
    for (const key of ["calendar key", "Zoom keys", "Azure Communication Services key for Teams", "Jitsi Meet server", "dashboard key", "HTTPS certificate authority"])
      expect(keys).toContain(key);
  });

  test("privacy: meeting notes as section 12 of the AI design note words them, the services named, and their keys", () => {
    // Phases 2 and 3 of the AI design note (docs/superpowers/specs/2026-11-30-ai-in-the-room-design.md): notes of a meeting in the room,
    // and of a call on a Jitsi Meet server the organization runs. Its section 12's words, "in a call" back in, with which calls said.
    const en = SITE_COPY.en;
    const privacy = texts(en.privacy);
    for (const words of [
      "The camera and the microphone are used by the meeting, in the meeting's own page. Croom does not record or transcribe a meeting unless Meeting notes is switched on in the room's Settings and a person in the room then starts it for that one meeting.",
      "Meeting notes is off until you switch it on. While a room takes notes, its TV and its table screen say so, and in a call the room tells the other people in its name and in the chat. It takes notes of a call only on a Jitsi Meet server you run, never of a Zoom, Google Meet or Teams call. The room then sends the sound of that meeting to the speech service you chose, and its words to the language model you chose, and to nobody else. If both run on your own network, nothing leaves it. If you chose a hosted service, that service receives the sound or the words and keeps them under its own terms, and the table screen names it before anyone starts. In a call that your Jitsi Meet server transcribes itself, and if you switch that on too, the room sends no sound: it takes the server's own lines, each with the name the person typed in the call. Where the server sends the sound is set on the server, not by the room, and the transcription service it uses may be outside your network.",
      "The sound is deleted as soon as it has been turned into words. The words and the notes stay on the room computer for 24 hours, unless you set another time, and can be read only with the link the table screen showed during the meeting. Then they are deleted. None of it is sent to us, and none of it to your dashboard. If a person at the table asks for it, the notes are also mailed to the booking's organizer: that copy is the organizer's, and the room cannot delete it. If they tick it, the notes are also sent to the folder or webhook you named: that copy is your organization's, and the room cannot delete it either.",
      "The speech service and the language model you chose, only while a room takes notes, and when someone presses Check in Settings. Meeting notes is off by default, and has been tested against stand-in services only.",
      // Phase 4: the mail relay, only when a person asks for the notes to be mailed; its password among the keys
      "The mail relay you name, only when a person at the table asks for a meeting's notes to be mailed to the booking's organizer. Mailing the notes is off by default, and has been tested against a stand-in mail server only.",
      // Spec 2026-12-08: the folder or webhook, only when ticked (the copy there is the organization's, in the paragraph above)
      "The folder or webhook you name for meeting notes, only when a person at the table ticks it: the notes' text, never their link and never a sound. It is off by default, and has been tested against stand-ins, and once against Nextcloud and a webhook receiver in containers.",
    ])
      expect(privacy).toContain(words);
    expect(privacy.join(" ")).not.toContain("does not record, transcribe or send anything anywhere");
    for (const l of LANG_CODES) {
      // The second paragraph of the camera section: in a call the room tells the others, and which calls (a Jitsi Meet server you run)
      const notes = SITE_COPY[l].privacy.sections.find((s) => s.paras?.some((p) => p.includes("24")))?.paras?.[1] ?? "";
      for (const name of ["Jitsi Meet", "Zoom", "Google Meet", "Teams"]) expect(notes, `${l}: the notes paragraph names ${name}`).toContain(name);
      expect(notes, `${l}: a call its Jitsi server transcribes sends no sound`).toContain(SERVER_LINES[l]);
      // ... said last, so that "nothing leaves your network" is never read as covering the server's own transcription service
      expect(notes.indexOf(SERVER_LINES[l]), `${l}: the server's lines come after "nothing leaves it"`).toBeGreaterThan(notes.indexOf(OWN_NETWORK[l]));
      expect(notes, `${l}: the server's transcription service may be outside the network`).toContain(SERVER_OUTSIDE[l]);
    }
    expect(en.landing.faq.find((f) => f.q === "Does the room listen or record?")?.a).toBe(
      "Not unless you switch it on. The camera and the microphone are used by the meeting. With Meeting notes switched on in Settings, a person in the room can have the room take notes of one meeting: the TV says so, the sound goes to the speech service you chose and nowhere else, and it is deleted once it is words."
    );
    for (const l of LANG_CODES) {
      const all = texts(SITE_COPY[l].privacy);
      const item = all.find((t) => t.includes("Check") && t.includes("Settings")) ?? "";
      expect(item, `${l}: the services, while a room takes notes and at Check in Settings`).not.toBe("");
      const camera = SITE_COPY[l].privacy.sections.find((s) => s.paras?.some((p) => p.includes("24")))?.paras ?? [];
      expect(camera.length, `${l}: the camera section has the three paragraphs of section 12, Auto framing and the wall panel`).toBe(5);
      const keys = all.find((t) => t.includes("Teams") && t.includes("Jitsi Meet") && t.includes("HTTPS")) ?? "";
      expect(keys, `${l}: the keys name the meeting notes services' keys`).toContain(NOTES_KEYS[l]);
      expect(keys, `${l}: and the mail relay's password`).toContain(MAIL_PASSWORD[l]);
      expect(SEND_SECRET[l], `${l}: the destination's secret is worded`).toBeTruthy();
      expect(keys.indexOf(SEND_SECRET[l]), `${l}: the destination's secret, right after the mail relay's password`).toBeGreaterThan(keys.indexOf(MAIL_PASSWORD[l]));
      expect(SOVEREIGNTY_COPY[l].own.some((t) => t.body.includes(SEND_SECRET[l])), `${l}: and on the sovereignty page`).toBe(true);
      // the folder or webhook is listed among what a room talks to, as Nextcloud
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      expect(items.some((i) => i.includes("Nextcloud")), `${l}: the destination is listed`).toBe(true);
    }
  });

  test("privacy: the MQTT broker of building systems, after the mail relay, what it is sent, and its password among the keys", () => {
    // docs/reference.md, "The room's state for building systems (MQTT)": off by default, never a picture or a sound
    expect(texts(SITE_COPY.en.privacy)).toContain(
      "The MQTT broker you name, only if you switch on building systems: whether the room is booked and in use, how many people are in it while they are counted, and when its next booking starts (its title only if you allow it). Never a picture or a sound. It is off by default, and has been tested against a stand-in broker, and once against Mosquitto and Home Assistant in containers."
    );
    for (const l of LANG_CODES) {
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      const broker = items.findIndex((i) => i.includes("MQTT"));
      expect(broker, `${l}: the broker is listed`).toBeGreaterThan(0);
      for (const word of ["Mosquitto", "Home Assistant"]) expect(items[broker], `${l}: ${word}`).toContain(word);
      const keys = texts(SITE_COPY[l].privacy).find((t) => t.includes("Teams") && t.includes("Jitsi Meet") && t.includes("HTTPS")) ?? "";
      expect(keys, `${l}: the keys name the MQTT broker's password`).toContain(MQTT_PASSWORD[l]);
      expect(keys.indexOf(MQTT_PASSWORD[l]), `${l}: after the mail relay's password`).toBeGreaterThan(keys.indexOf(MAIL_PASSWORD[l]));
      // the password of the room's Matrix account for Element Call, right after the MQTT broker's
      expect(keys, `${l}: the keys name the Matrix account's password`).toContain(MATRIX_PASSWORD[l]);
      expect(keys.indexOf(MATRIX_PASSWORD[l]), `${l}: after the MQTT broker's password`).toBeGreaterThan(keys.indexOf(MQTT_PASSWORD[l]));
      expect(SOVEREIGNTY_COPY[l].own.some((t) => t.body.includes(MQTT_PASSWORD[l]) && t.body.includes(MATRIX_PASSWORD[l])), l).toBe(true);
      // and the sovereignty page's "The keys" says it too
      expect(SOVEREIGNTY_COPY[l].own.some((t) => t.body.includes(MAIL_PASSWORD[l]) && t.body.includes(MQTT_PASSWORD[l])), l).toBe(true);
    }
  });

  test("privacy: the helpdesk of Report a problem, after the MQTT broker, only when Send is pressed, and its key among the keys", () => {
    // docs/reference.md, "Report a problem from the table": off by default, sent only at Send, tested against stand-ins and once by
    // hand against GLPI and Zammad in containers (experiments/helpdesks/), never against an organization's real helpdesk
    expect(texts(SITE_COPY.en.privacy)).toContain(
      "The helpdesk you name (GLPI, Zammad, a mail address or a webhook), only if you switch on Report a problem, and only when a person at the table presses Send: the room's name, place and address, its software, what it is doing, its table screens and door signs, the problems it has noted, the asset tag you gave it, its time zone, how many warnings and errors its log counted in the last day (never a line of it), and the person's note, if they write one. Never a picture or a sound, and nothing said, shown or named in a meeting. Check, in Settings, also reaches the helpdesk, and sends nothing of the room's state. It is off by default; it has been tested against stand-ins, and once by hand against GLPI and Zammad in containers, never against an organization's real helpdesk."
    );
    for (const l of LANG_CODES) {
      const items = SITE_COPY[l].privacy.sections.flatMap((s) => ("items" in s && s.items ? [...s.items] : []));
      const broker = items.findIndex((i) => i.includes("MQTT"));
      const helpdesk = items.findIndex((i) => i.includes("GLPI"));
      expect(helpdesk, `${l}: the helpdesk is listed, right after the broker`).toBe(broker + 1);
      for (const word of ["GLPI", "Zammad", "webhook"]) expect(items[helpdesk].toLowerCase(), `${l}: ${word}`).toContain(word.toLowerCase());
      // named twice: among the helpdesks it may be, and in how far it is verified (the run in containers)
      for (const word of ["GLPI", "Zammad"]) expect(items[helpdesk].split(word).length - 1, `${l}: ${word} twice`).toBe(2);
      const keys = texts(SITE_COPY[l].privacy).find((t) => t.includes("Teams") && t.includes("Jitsi Meet") && t.includes("HTTPS")) ?? "";
      expect(keys, `${l}: the keys name the helpdesk's key`).toContain(HELPDESK_KEY[l]);
      expect(keys.indexOf(HELPDESK_KEY[l]), `${l}: after the MQTT broker's password`).toBeGreaterThan(keys.indexOf(MQTT_PASSWORD[l]));
      expect(SOVEREIGNTY_COPY[l].own.some((t) => t.body.includes(MQTT_PASSWORD[l]) && t.body.includes(HELPDESK_KEY[l])), l).toBe(true);
    }
  });

  test("contact: a label for each kind of message the relay accepts", () => {
    for (const l of LANG_CODES) {
      expect(Object.keys(SITE_COPY[l].contact.types).sort(), l).toEqual([...INQUIRY_TYPES].sort());
    }
  });
});
