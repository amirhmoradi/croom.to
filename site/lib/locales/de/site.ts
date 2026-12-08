import type { SiteCopy } from "@/lib/site-copy";

// German site copy, informal "du" throughout (as on Cachety). The same promises as
// the English source, not one more. The room's screens follow the room's language, English
// by default. Names of buttons and screens on the device stay in English, in German quotation
// marks, as a room shows them until its language is changed, with the word the German screens
// show beside them (src/croom/control/static/i18n-de.js): keep the two the same.

export const SITE_DE: SiteCopy = {
  ui: {
    langMenu: "Sprache wählen",
    share: "Teilen",
    shareCopied: "Link kopiert",
    shareLang: (name: string) => `Link zu dieser Website auf ${name} kopieren`,
    breadcrumb: "Navigationspfad",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "Diese Seite ist umgezogen.",
  },
  nav: {
    guides: "Anleitungen",
    compare: "Vergleiche",
    hardware: "Hardware",
    why: "Warum Croom",
    privacy: "Datenschutz",
    contact: "Kontakt",
    menu: "Menü",
    close: "Menü schließen",
    github: "GitHub",
    githubLabel: "Croom auf GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "ein Konferenzraum, der dir gehört",
  },
  hero: {
    title: "Der Besprechungsraum, der auf einem Raspberry Pi läuft",
    lead: "Reinkommen, „Join now“ drücken, und das Meeting läuft auf dem Fernseher. Croom ist kostenlose Open-Source-Software für Räume mit Zoom und Google Meet, auf Hardware, die dir gehört.",
    pills: ["Gratis und Open Source", "Ohne Croom-Konto", "Läuft in deinem Netzwerk", "Zoom und Google Meet"],
    ctaSetup: "Raum einrichten",
    ctaCode: "Code auf GitHub ansehen",
    tableAlt: "Der Tischbildschirm von Room 1. Ein Meeting beginnt in 6 Minuten, mit der Schaltfläche „Join now“ und den Buchungen von heute daneben.",
    signAlt: "Das Türschild von Room 1 mit einem roten Statusfeld „In use“ (belegt) und den Buchungen von heute.",
    chipsLabel: "Die drei Zustände, die ein Türschild zeigt",
    chips: { free: "Frei", soon: "Beginnt gleich", busy: "Belegt" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Funktioniert",
    partly: "Teilweise",
    standIn: "Nur simuliert",
    notYet: "Noch nicht",
    yes: "Ja",
    no: "Nein",
    legendTitle: "Was die Zeichen bedeuten",
    legend: {
      works: "Ist in echten Räumen gelaufen.",
      partly: "Funktioniert, mit einer Einschränkung.",
      standIn: "In einem Container oder an einer Simulation getestet. Noch nicht am echten Gerät oder Dienst ausprobiert.",
      no: "Nicht gebaut oder nicht unterstützt.",
    },
  },
  landing: {
    startTitle: "Ein Raum in drei Schritten",
    startLead: "Ohne Dashboard, ohne Tischbildschirm und ohne Datei, die du bearbeiten musst.",
    needsLabel: "Was du brauchst",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Ein Raspberry Pi oder ein PC", "Ein Fernseher", "Eine USB-Kamera mit Mikrofon", "Dein Handy oder Laptop"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Einen Befehl ausführen", body: "Auf dem Raumcomputer. Danach startest du ihn neu." },
      { title: "Die Adresse auf dem Fernseher ablesen", body: "Der Fernseher zeigt, wo die Raumseite zu finden ist, mit einem QR-Code." },
      { title: "Auf dem Handy öffnen", body: "Folge dort „Get started“ (Loslegen) und tritt dann deinem ersten Meeting bei." },
    ],
    startCommandLabel: "Der Installationsbefehl",
    startTvAlt: "Der Fernseher eines neuen Raums. Darauf steht „Set up this room“, groß die Adresse der Raumseite und daneben ein QR-Code.",
    startPhoneAlt: "Die Raumseite auf einem Handy. Eine Liste „Get started“: „Sign in to Google“, „Add Zoom keys“, „Choose a Settings PIN“, „Connect a calendar“, „Pair the TV“.",
    firstCallTitle: "Für das erste Meeting eines von beiden",
    firstCall: ["Ein Google-Konto für den Raum, um Google Meet beizutreten.", "Die Schlüssel einer Meeting-SDK-App von Zoom, um Zoom beizutreten."],
    startNote: "Ehrlich gesagt: Das Projekt hat den Schnellstart noch nicht auf echter Hardware ausprobiert. Er läuft bei jeder Änderung in einem Container mit Debian 13.",
    startMore: "Jeder Schritt, auf einer Seite",
    roomTitle: "Woraus ein Raum besteht",
    room: {
      caption: "Der Raumcomputer ist per Kabel mit dem Fernseher und der Kamera verbunden. Die anderen Bildschirme erreichen ihn über dein Netzwerk, und jeder davon ist optional.",
      wired: "Per Kabel",
      network: "Dein Netzwerk",
      optional: "Optional",
      talksTo: "Er spricht mit",
      computer: {
        title: "Der Raumcomputer",
        body: "Ein Raspberry Pi oder ein PC hinter dem Fernseher. Er tritt dem Meeting bei, sobald jemand „Join now“ drückt.",
      },
      tv: {
        title: "Der Fernseher",
        body: "Das Meeting, und zwischen den Meetings ein Bildschirmschoner.",
        alt: "Der Fernseher zwischen zwei Meetings: der Name des Raums, die Uhrzeit und das nächste Meeting, das in 6 Minuten beginnt.",
      },
      camera: { title: "Kamera, Mikrofon, Lautsprecher", body: "Jede USB-Kamera und Freisprecheinrichtung." },
      table: {
        title: "Der Tischbildschirm",
        body: "„Join now“, die Bedienelemente des Meetings und alle Einstellungen hinter einer PIN. Ein Tablet oder irgendein Browser.",
        alt: "Der Tischbildschirm während eines Zoom-Meetings: „Mute“, „Turn camera off“, „Raise hand“, „Reactions“, Kamerasteuerung, Lautsprecherlautstärke und eine rote Schaltfläche „Leave“.",
      },
      sign: {
        title: "Das Türschild",
        body: "Grün, wenn der Raum frei ist, orange zehn Minuten vor einer Buchung, rot, solange er belegt ist.",
        alt: "Das Türschild, während der Raum belegt ist: ein roter Streifen an der Seite, ein rotes Statusfeld „In use“ und die Buchungen von heute.",
      },
      dashboard: { title: "Das Dashboard", body: "Alle Räume auf einen Blick, auf einem Computer, der dir gehört." },
    },
    trustTitle: "Zwischen deinem Raum und seinen Meetings steht nichts",
    trust: [
      { title: "Keine Croom-Server", body: "Der Raum spricht mit Zoom, mit Google und mit deinem eigenen Dashboard." },
      { title: "Kein Croom-Konto, keine Lizenzgebühr", body: "Du zahlst nichts: weder pro Raum noch pro Monat noch pro Nutzer." },
      { title: "Jede Zeile ist öffentlich", body: "Ein einziges Repository, unter der Apache-2.0-Lizenz." },
      { title: "Schlüssel bleiben im Raum", body: "Auf dem Gerät, lesbar nur für das Benutzerkonto des Raums." },
    ],
    featuresTitle: "Was es kann",
    features: [
      { title: "Zoom, auf dem unterstützten Weg", body: "Croom tritt über Zooms eigenes Meeting SDK bei, nicht über einen getarnten Browser." },
      { title: "Google Meet, unter eigenem Namen", body: "Jeder Raum tritt als eigener Google-Workspace-Nutzer bei, deshalb lässt Meet ihn herein." },
      { title: "Buchen an der Tür", body: "„Use now“, „Book“, „Cancel“ und „End now“ auf den Bildschirmen des Raums, eingetragen im Kalender des Raums." },
      { title: "Der Fernseher gehört zum Raum", body: "Croom findet den Fernseher im Netzwerk, schaltet ihn vor einem Meeting ein und gibt dem Tisch eine Fernbedienung und ein Touchpad." },
      { title: "Eine Kamera, auf der alle Platz haben", body: "Schwenken, Neigen, Zoomen, drei Voreinstellungen und „Frame people“ (Personen ins Bild holen), für steuerbare Kameras." },
      { title: "Einstellungen ohne Terminal", body: "Schlüssel, Prüfungen, Protokolle, WLAN und die Google-Anmeldung findest du auf dem Tischbildschirm, hinter einer PIN." },
      { title: "Updates, die sich selbst zurücknehmen", body: "Ein Raum wird vom Tisch aus aktualisiert. Startet die neue Version nicht, kehren der Raumcomputer und der Raspberry Pi am Tisch von selbst zur vorherigen Version zurück." },
      { title: "Ein Laptop ist willkommen", body: "Für ein Webex-Meeting oder ein Teams-Meeting, dem der Raum nicht beitreten kann, leiht Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch." },
      { title: "Besprechungsnotizen, wenn du sie willst", body: "Eine Zusammenfassung, die Entscheidungen und die Aufgaben eines Meetings im Raum oder eines Online-Meetings auf deinem eigenen Jitsi-Meet-Server, vom KI-Dienst deiner Wahl. Nur an Simulationen getestet." },
    ],
    worksTitle: "Was heute funktioniert und was nicht",
    works: {
      /** Five groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Meetings",
          rows: [
            { name: "Zoom, über dein eigenes Konto" },
            { name: "Zoom, von einem anderen Konto gehostet", note: "Deine Meeting-SDK-App muss Zooms Prüfung bestehen. Noch nicht an einem echten Meeting geprüft." },
            { name: "Google Meet", note: "Der Raum meldet sich mit seinem eigenen Google-Konto an. Nur mit Google-Workspace-Konten ausprobiert." },
            { name: "Jitsi Meet, auf einem Server, den du angibst", note: "An einem selbst gehosteten Server in Containern ausprobiert. Noch nicht in einem echten Raum." },
            { name: "BigBlueButton, auf Servern, die du angibst", note: "An einer Simulation getestet, und in Meetings auf einem echten Server in Containern, mit einer simulierten Kamera und einem simulierten Mikrofon. Einem Greenlight-Raum tritt der Raum erst bei, wenn dessen Besitzer die Aufzeichnung ausschaltet. Noch nicht in einem echten Raum." },
            { name: "La Suite Meet, auf Servern, die du angibst", note: "An einer Simulation getestet, und in Anrufen auf einem echten Server in Containern, mit einer simulierten Kamera und einem simulierten Mikrofon. Noch nicht in einem echten Raum." },
            { name: "Nextcloud Talk, auf Servern, die du angibst", note: "An einer Simulation getestet, und in Anrufen auf einem echten Server in Containern, mit einer simulierten Kamera und einem simulierten Mikrofon und niemandem sonst darin. Noch nicht in einem echten Raum." },
            { name: "Element Call, auf Servern, die du angibst", note: "An einer Simulation getestet und einmal in Containern über die eigene Seite von Element Call beigetreten, mit dem Konto des Raums und als Gast, allein im Meeting mit simulierter Kamera und simuliertem Mikrofon. Noch nicht in einem Meeting mit anderen Teilnehmenden oder in einem echten Raum." },
            { name: "Microsoft Teams", note: "Über Azure Communication Services, das deine Organisation einrichtet und bezahlt. An einer Simulation getestet, nie in einem echten Meeting." },
            { name: "Webex", note: "Nutze Laptop mode." },
          ],
        },
        {
          title: "Kalender",
          rows: [
            { name: "Google Kalender", note: "Zeigt Buchungen an, tritt ihnen bei und bucht. Braucht Google Workspace." },
            { name: "Microsoft 365", note: "Zeigt Buchungen an und tritt ihnen bei. Bucht an den Bildschirmen des Raums, wenn der Raum in das Raumpostfach schreiben darf." },
            { name: "Dein eigener Kalenderserver (CalDAV)", note: "Zeigt Buchungen an, tritt ihnen bei und bucht. An Radicale und Nextcloud in Containern ausprobiert. Noch nicht in einem echten Raum." },
            { name: "Ohne Kalender", note: "Beitritt über einen Link oder eine Meeting-ID." },
          ],
        },
        {
          title: "Raumcomputer",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 GB)" },
            { name: "PC mit Debian 13 oder Ubuntu 24.04 LTS", note: "Die Installation ist in Containern geprüft. Kein Laptop-Umschalter." },
          ],
        },
        {
          title: "Fernsehersteuerung vom Tisch aus",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
        {
          title: "Deine eigenen Systeme",
          rows: [
            { name: "Gebäudetechnik, per MQTT", note: "An Mosquitto und Home Assistant in Containern ausprobiert. Nie mit der echten Technik eines Gebäudes." },
            { name: "Prometheus, Grafana und Warnungen", note: "Vom Dashboard. In Containern mit einem simulierten Raum ausprobiert, nie mit vielen echten Räumen." },
            { name: "Updates von deinem eigenen Mirror", note: "An Forgejo in einem Container ausprobiert. Nie mit dem echten Mirror einer Organisation." },
          ],
        },
      ],
      tvNote: "Jeder HDMI-Bildschirm zeigt das Meeting. Die Steuerung vom Tisch aus gibt es für diese sechs.",
      network: "Die Seiten des Raums stehen in deinem Netzwerk offen, ohne Anmeldung. Nur „Settings“ (Einstellungen) liegt hinter einer PIN. Die Seiten antworten über unverschlüsseltes HTTP und über HTTPS: Jeder Raum hat seine eigene Zertifizierungsstelle, und ein Bildschirm ist geschützt, sobald er dieser Zertifizierungsstelle vertraut. Die Türschild-App nutzt HTTPS noch nicht, und HTTPS wurde nicht auf echten Geräten ausprobiert. Lass Räume in einem Netzwerk, dem du vertraust.",
      closing: "Ehrlich gesagt: Croom ist jung. Das meiste davon wurde in echten Konferenzräumen gebaut und betrieben, auf einem Raspberry Pi, in dem Fork, aus dem es stammt. Dieses Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
    },
    faqTitle: "Häufige Fragen",
    faq: [
      { q: "Ist Croom wirklich kostenlos?", a: "Ja. Die Software ist kostenlos und Open Source unter der Apache-2.0-Lizenz. Du bezahlst die Hardware. Es gibt kein Croom-Konto, kein Abo und keine Bezahlversion." },
      { q: "Welche Konten brauche ich?", a: "Bei Croom keines. Um Google Meet beizutreten, braucht der Raum ein eigenes Google-Konto: Die Räume des Projekts nutzen Google-Workspace-Nutzer, und ein privates Konto wurde nicht ausprobiert. Um Zoom beizutreten, braucht er die Schlüssel einer Meeting-SDK-App, angelegt mit einem Zoom-Entwicklerkonto. Um Jitsi Meet beizutreten, braucht er den Namen deines Servers in „Settings“ (Einstellungen) und kein Konto, es sei denn, der Server verlangt ein Token. Buchen an den Bildschirmen des Raums braucht einen Kalender, in den der Raum schreiben darf: Google Workspace oder ein Microsoft-365-Raumpostfach (nur an einer Simulation getestet)." },
      { q: "Hört der Raum mit oder nimmt er auf?", a: "Nur wenn du es einschaltest. Kamera und Mikrofon nutzt das Meeting. Sind Besprechungsnotizen in „Settings“ eingeschaltet, kann eine Person im Raum den Raum Notizen zu einem Meeting machen lassen: Der Fernseher zeigt das an, der Ton geht an den Spracherkennungsdienst, den du gewählt hast, und nirgendwohin sonst, und er wird gelöscht, sobald er zu Worten geworden ist." },
      { q: "Ist es sicher, Croom ins Büronetzwerk zu stellen?", a: "Die Seiten des Raums stehen jedem im selben Netzwerk offen, damit Tischbildschirm und Türschild ohne Anmeldung auskommen. Die Einstellungen liegen hinter einer PIN. Die Seiten antworten über unverschlüsseltes HTTP und über HTTPS, mit einem Zertifikat der eigenen Zertifizierungsstelle des Raums: Ein Bildschirm, der dieser Zertifizierungsstelle vertraut, ist vor jemandem geschützt, der im Netzwerk mitliest. Das wurde noch nicht auf echten Geräten ausprobiert. Stell Räume in ein Netzwerk, dem du vertraust, so wie einen Drucker." },
    ],
    guidesTitle: "Anleitungen",
    guidesAll: "Alle Anleitungen",
    originTitle: "In Frankreich gebaut, vor aller Augen",
    originBody: "Croom entstand, um Besprechungsräume nicht länger von den Firmen zu mieten, die auch die Meetings verkaufen. Gebaut wird es von den Menschen, die es nutzen.",
    originBy: "Gebaut von",
    supportTitle: "Hilf mit, es besser zu machen",
    supportBody: "Hast du Croom an einem Fernseher, einer Kamera oder einem Panel ausprobiert, die wir nicht kennen? Erzähl uns, was passiert ist.",
    supportIssue: "Issue eröffnen",
    supportContributing: "Leitfaden für Mitwirkende lesen",
    cta: "Raum einrichten",
    backHome: "Zurück zur Startseite",
  },
  hardware: {
    title: "Hardware für einen Croom-Raum",
    lead: "Croom ist Software. Die Teile kaufst du selbst, und die meisten können etwas sein, das du schon hast.",
    needTitle: "Was du brauchst",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "Ein Raum",
      note: "Genug für ein erstes Meeting.",
      items: [
        "Ein Raspberry Pi 4 (4 GB) oder 5, oder ein PC",
        "Ein Fernseher oder irgendein HDMI-Bildschirm",
        "Eine USB-Kamera mit Mikrofon",
        "Dein Handy oder Laptop als Fernbedienung",
      ],
    },
    fleet: {
      title: "Mehrere Räume",
      note: "Dazu kommt, was jeder Raum braucht.",
      items: [
        "Ein Tischbildschirm: ein Tablet oder ein zweiter Raspberry Pi mit Touch-Display",
        "Ein Türschild: jeder kleine Bildschirm mit einem Browser",
        "Das Dashboard: jeder 64-Bit-Computer, auf dem Docker läuft",
        "Eine Konfigurationsdatei für jeden Raum",
      ],
    },
    firstCall: "Für sein erstes Meeting braucht ein Raum außerdem ein eigenes Google-Konto oder die Schlüssel einer Meeting-SDK-App von Zoom.",
    tableTitle: "Der Referenzraum",
    tableLead: "Der Raum, in dem Croom gebaut und betrieben wurde, und was an der jeweiligen Stelle sonst noch funktioniert.",
    colPart: "Teil",
    colReference: "Im Referenzraum",
    colOther: "Was sonst funktioniert",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Raumgerät",
        reference: "Ein Raspberry Pi 5 oder ein Raspberry Pi 4 mit 4 GB Arbeitsspeicher, mit Raspberry Pi OS 64-bit mit Desktop (Bookworm oder Trixie).",
        other: "Ein PC (x86-64) mit Debian 13 oder Ubuntu 24.04 LTS, ohne Desktop installiert. Nur in Containern geprüft, noch nicht auf echter PC-Hardware.",
      },
      {
        part: "Kamera, Mikrofon und Lautsprecher",
        reference: "Eine Logitech MeetUp. An ihr wurde Crooms Kamerasteuerung entwickelt.",
        other: "Jede USB-Kamera und Freisprecheinrichtung nimmt an Meetings teil. Schwenken, Neigen, Zoomen und „Frame people“ brauchen eine steuerbare Kamera.",
      },
      {
        part: "Fernseher",
        reference: "Ein Smart-TV mit LG webOS oder Samsung Tizen, damit der Tisch ihn einschalten, den Eingang wechseln und die Lautstärke einstellen kann.",
        other: "Ein Sony Bravia, ein Roku TV, ein Fire TV oder ein Google TV: siehe die Tabelle unten. Jeder andere HDMI-Bildschirm zeigt das Meeting, lässt sich aber nicht vom Tisch aus steuern.",
      },
      {
        part: "Tischbildschirm",
        reference: "Ein zweiter Raspberry Pi mit einem 10,1-Zoll-Touch-Display.",
        other: "Jedes Tablet und jeder Laptop mit einem Browser. Oder ein PC mit Debian 13 und einem Touchscreen, nur in Containern geprüft.",
      },
      {
        part: "Türschild",
        reference: "Ein PoE-Wandpanel SMT1019 mit Android 14, auf dem die App Door Sign läuft. Seine LED-Leiste leuchtet in der Statusfarbe.",
        other: "Jeder kleine Bildschirm mit einem Browser. Die LED-Leiste gibt es nur am Wandpanel.",
      },
      {
        part: "Dashboard",
        reference: "Ein eigener Raspberry Pi 4 oder 5 mit mindestens 4 GB Arbeitsspeicher.",
        other: "Jeder 64-Bit-Computer, auf dem Docker läuft. Oder Kubernetes, mit einem Helm-Chart, das noch nie auf einem echten Cluster installiert wurde. Ein einzelner Raum braucht kein Dashboard.",
      },
      {
        part: "Laptop mode",
        reference: "Ein USB-Umschalter ATEN US234 und ein Relais, das mit dem Raspberry Pi verdrahtet ist. Ein PC hat keinen Laptop-Umschalter.",
        other: "Lass es weg, wenn jedes Meeting im Raum über Zoom, Google Meet oder deinen Jitsi-Meet-Server läuft.",
      },
    ],
    tvTitle: "Fernseher, die der Tisch steuern kann",
    tvLead: "Jeder HDMI-Bildschirm zeigt das Meeting. Diese sechs lassen sich außerdem vom Tisch aus einschalten und steuern, über dein Netzwerk.",
    costTitle: "Was es kostet",
    costParas: [
      "Die Software kostet nichts. Es gibt keine Lizenz pro Raum, pro Monat oder pro Nutzer und keine Bezahlversion.",
      "Du bezahlst die Hardware, einmal. Die Kostenseite führt jedes Teil mit seinem Preis auf und vergleicht die Summe mit den lizenzierten Raumsystemen.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "Was der Tisch mit jeder Art von Fernseher tun kann",
    colTv: "Fernseher",
    colOn: "Einschalten",
    colInput: "Eingang wechseln",
    colVolume: "Lautstärke",
    colPointer: "TV-Zeiger",
    colTested: "Getestet",
    samsungInput: "„Input“ öffnet das eigene Quellenmenü des Fernsehers.",
    tested: "Keinen der sechs hat dieses Projekt an einem echten Fernseher laufen lassen. Ein Raum bestätigt seinen eigenen Fernseher, wenn er zum ersten Mal benutzt wird.",
  },
  why: {
    title: "Warum es Croom gibt",
    lead: "Ein Besprechungsraum sollte für jedes Meeting funktionieren, auf Hardware, die dir gehört.",
    sections: [
      {
        title: "Ein Raum sollte nicht einer einzigen Plattform gehören",
        paras: [
          "Die meisten Raumsysteme werden von den Firmen verkauft, die auch die Meetings verkaufen. Sie kosten Tausende pro Raum, und danach jeden Monat eine Lizenz. Und sie binden den Raum an eine Plattform.",
          "Wir finden, das ist verkehrt herum. Der Raum gehört dir. Er sollte dem Meeting beitreten, zu dem du eingeladen wurdest.",
        ],
      },
      {
        title: "Ein Raspberry Pi genügt",
        paras: [
          "Einem Videomeeting beizutreten ist keine schwere Arbeit. Ein Raspberry Pi hinter dem Fernseher schafft das. Dazu eine Kamera mit Mikrofon und ein Browser auf dem Tisch, und du hast einen Raum.",
        ],
      },
      {
        title: "Offen, damit du es lesen und reparieren kannst",
        paras: [
          "In einem Besprechungsraum gibt es eine Kamera und ein Mikrofon. Du solltest nachlesen können, was die Software dahinter tut. Jede Zeile von Croom ist öffentlich, unter der Apache-2.0-Lizenz.",
          "Wenn etwas nicht zu deinem Raum passt, kannst du es ändern oder jemanden fragen, der es kann. Niemand muss auf einen Hersteller warten.",
        ],
      },
      {
        title: "Ehrlich gesagt: Es ist jung",
        paras: [
          "Croom tritt Webex nicht bei und ist nie einem echten Teams-Meeting beigetreten: Sein Teams-Beitritt ist nur an einer Simulation getestet. Die Seiten des Raums verlangen keine Anmeldung, und HTTPS schützt nur einen Bildschirm, der der eigenen Zertifizierungsstelle des Raums vertraut, deshalb gehören Räume in ein Netzwerk, dem du vertraust.",
          "Das meiste von Croom wurde in echten Konferenzräumen gebaut und betrieben, auf einem Raspberry Pi. Dieses Projekt hat es selbst noch nicht auf echter Hardware geprüft. Die neueren Teile sind nur in Containern oder an Simulationen getestet: der Schnellstart, ein PC als Raumcomputer, die Fernsehersteuerung, der Microsoft-365-Kalender, Jitsi Meet, die Teilnahme an Microsoft Teams und die Besprechungsnotizen. Auf der Startseite ist gekennzeichnet, was was ist.",
        ],
      },
      {
        title: "Wer es baut",
        paras: [
          "Croom wird in Frankreich von Amir Moradi gebaut, vor aller Augen: Jede Änderung ist öffentlich.",
          "Es baut auf der Arbeit anderer auf, denen im Repository gedankt wird. Richte einen Raum ein, erzähl uns, was passiert ist, und du baust mit.",
        ],
      },
    ],
  },
  privacy: {
    title: "Datenschutz und Sicherheit",
    updated: "Aktualisiert am 8. Dezember 2026",
    lead: "Diese Website speichert nichts über dich. Hinter einem Croom-Raum steht keine Cloud. Hier steht, was beide tun.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "Diese Website",
        items: [
          "Sie setzt keine Cookies.",
          "Sie hat keine Besucherstatistik, keine Werbung und kein Tracking.",
          "Sie lädt nichts von anderen Websites. Schriften, Bilder und Skripte kommen alle von croom.to.",
          "Sie speichert genau eine Sache in deinem Browser: die Sprache, die du gewählt hast. Sonst wird nichts gespeichert.",
        ],
      },
      {
        title: "Das Kontaktformular",
        paras: [
          "Das Kontaktformular sendet das, was du eintippst, und den Zeitpunkt des Absendens an die Menschen, die das Projekt betreuen. Sonst kommt nichts dazu: kein Cookie, keine Kennung, keine Angaben zu deinem Browser.",
          "Es läuft über einen kleinen Weiterleitungsdienst unter contact.croom.to. Das ist die einzige Adresse außerhalb von croom.to, die diese Website erreichen darf, und nur, wenn du auf „Nachricht senden“ drückst.",
        ],
      },
      {
        title: "Womit ein Raum spricht",
        paras: [
          "Es gibt keine Croom-Server, kein Konto und keine Telemetrie von uns. Ein Raum meldet nie etwas an uns. Er spricht mit:",
        ],
        items: [
          "Zoom, um Zoom-Meetings beizutreten.",
          "Google, für den Kalender des Raums und für Google Meet.",
          "Einem Jitsi-Meet-Server, nur wenn du einen angibst: Der Raum lädt seine Meeting-Seite von diesem Server und von keinem anderen.",
          "BigBlueButton-Servern, nur wenn du welche angibst: Der Raum lädt die Seiten eines Meetings von diesen Servern, und eine Seite, die sie verlässt, beendet den Beitritt (eine Weiterleitung des Servers lädt zuerst). An einer Simulation getestet, und in Meetings auf einem echten Server in Containern, mit einer simulierten Kamera und einem simulierten Mikrofon.",
          "La-Suite-Meet-Servern, nur wenn du welche angibst: Der Raum lädt die Seiten eines Meetings von diesen Servern, und eine Seite, die sie verlässt, beendet den Beitritt (eine Weiterleitung des Servers lädt zuerst); Ton und Bild des Meetings gehen an den LiveKit-Server, den es nennt. An einer Simulation getestet, und in Anrufen auf einem echten Server in Containern, mit einer simulierten Kamera und einem simulierten Mikrofon.",
          "Nextcloud-Servern, nur wenn du welche für Talk angibst: Der Raum lädt die Seiten eines Anrufs von diesen Servern, und eine Seite, die sie verlässt, beendet den Beitritt (eine Weiterleitung des Servers lädt zuerst); die Seite des Anrufs erreicht auch die Signalisierungs-, STUN- und TURN-Server, die der Nextcloud-Server nennt (standardmäßig stun.nextcloud.com von Nextcloud GmbH), und die Kartenkacheln von OpenStreetMap, wenn im Chat ein Ort geteilt wird. An einer Simulation getestet, und in Anrufen auf einem echten Server in Containern, mit einer simulierten Kamera und einem simulierten Mikrofon und niemandem sonst darin.",
          "Servern von Element Call, nur wenn du welche angibst: Der Raum meldet sich dort mit seinem eigenen Matrix-Konto an oder, mit eingeschaltetem Gastzugang, als Gast, den die Seite von Element Call unter dem Namen des Raums auf dem Homeserver registriert (für jeden Anruf ein neues Konto, danach deaktiviert; abgemeldet belassen, wenn der Homeserver das ablehnt), weist in diesen Meetings die Anfragen des Fernsehers an jeden anderen Host ab (ein angegebener Server kann eine davon trotzdem dorthin weiterleiten) und beendet den Beitritt, wenn die Seite des Meetings zu einem solchen Host wechselt; Ton und Bild des Meetings gehen an den Medienserver, den diese Server nennen. An einer Simulation getestet und einmal in Containern beigetreten, allein im Meeting mit simulierter Kamera und simuliertem Mikrofon.",
          "Dein eigener Kalenderserver (CalDAV), nur wenn der Raum dort seinen Kalender liest.",
          "Microsoft, nur wenn der Raum einen Microsoft-365-Kalender liest.",
          "Azure Communication Services von Microsoft, nur wenn du den Beitritt zu Teams-Meetings einschaltest, mit dem eigenen Schlüssel deiner Organisation. Die Anrufbibliothek von Microsoft, die das Meeting in der Seite des Raums ausführt, sendet eigene Nutzungsdaten an Microsoft.",
          "Dem Spracherkennungsdienst und dem Sprachmodell, die du gewählt hast, nur während ein Raum Notizen macht, und wenn jemand in „Settings“ auf „Check“ tippt. Besprechungsnotizen sind standardmäßig aus und nur an Simulationen dieser Dienste getestet.",
          "Dem Mail-Relay, das du angibst, nur wenn jemand am Tisch darum bittet, die Notizen einer Besprechung per E-Mail an die Person zu schicken, die die Buchung organisiert hat. Das Senden der Notizen per E-Mail ist standardmäßig aus und nur an einer Simulation eines Mailservers getestet.",
          "Dem Ordner oder Webhook, den du für Besprechungsnotizen angibst, nur wenn jemand am Tisch das ankreuzt: der Text der Notizen, nie ihr Link und nie ein Ton. Das ist standardmäßig aus und an Simulationen getestet, und einmal mit Nextcloud und einem Webhook-Empfänger in Containern.",
          "Dem MQTT-Broker, den du angibst, nur wenn du die Gebäudesysteme einschaltest: ob der Raum gebucht und belegt ist, wie viele Personen darin sind, solange sie gezählt werden, und wann seine nächste Buchung beginnt (ihr Titel nur, wenn du es erlaubst). Nie ein Bild oder ein Ton. Das ist standardmäßig aus und an einer Simulation eines Brokers getestet, und einmal mit Mosquitto und Home Assistant in Containern.",
          "Dem Helpdesk, den du angibst (GLPI, Zammad, eine E-Mail-Adresse oder ein Webhook), nur wenn du Problem melden einschaltest, und nur wenn jemand am Tisch auf Senden tippt: Name, Ort und Adresse des Raums, seine Software, was er gerade tut, seine Tischbildschirme und Türschilder die Probleme, die er bemerkt hat, die Inventarnummer, die du ihm gegeben hast, seine Zeitzone, wie viele Warnungen und Fehler sein Protokoll am letzten Tag gezählt hat (nie eine Zeile daraus), und die Notiz der Person, wenn sie eine schreibt. Nie ein Bild oder ein Ton und nichts, was in einer Besprechung gesagt, gezeigt oder genannt wird. Prüfen in den Einstellungen erreicht den Helpdesk ebenfalls und sendet nichts vom Zustand des Raums. Das ist standardmäßig aus; getestet an Simulationen und einmal von Hand an GLPI und Zammad in Containern, nie am echten Helpdesk einer Organisation.",
          "Deinem eigenen Dashboard, falls du eines betreibst. Es gibt nichts weiter, außer du gibst ihm einen Webhook für Warnungen: Dann schickt es diesem Webhook den Namen eines Raums und wann der Raum offline ging oder zurückkam.",
          "GitHub oder der Mirror, den du angibst, um nach einer neueren Version von Croom zu suchen.",
          "Dem öffentlichen Feed von ESPN, nur wenn du auf dem Türschild Football-Ergebnisse einschaltest. Sie sind standardmäßig aus.",
        ],
      },
      {
        title: "Kamera und Mikrofon",
        paras: [
          "Kamera und Mikrofon nutzt das Meeting, auf der Seite des Meetings selbst. Croom nimmt ein Meeting nicht auf und transkribiert es nicht, außer wenn Besprechungsnotizen in „Settings“ (Einstellungen) des Raums eingeschaltet sind und eine Person im Raum sie dann für dieses eine Meeting startet.",
          "Besprechungsnotizen sind aus, bis du sie einschaltest. Während ein Raum Notizen macht, zeigen sein Fernseher und sein Tischbildschirm das an, und in einem Online-Meeting sagt der Raum es den anderen Teilnehmenden über seinen Namen und im Chat. Notizen zu einem Online-Meeting macht er nur auf einem Server mit Jitsi Meet, den du betreibst, nie in einem Meeting mit Zoom, Google Meet oder Teams. Der Raum schickt dann den Ton dieses Meetings an den Spracherkennungsdienst, den du gewählt hast, und die Worte des Meetings an das Sprachmodell, das du gewählt hast, und an niemanden sonst. Laufen beide in deinem eigenen Netzwerk, verlässt nichts das Netzwerk. Hast du einen gehosteten Dienst gewählt, erhält dieser Dienst den Ton oder die Worte und bewahrt sie nach seinen eigenen Bedingungen auf, und der Tischbildschirm nennt ihn, bevor jemand startet. In einem Online-Meeting, das dein Server mit Jitsi Meet selbst transkribiert, schickt der Raum keinen Ton, wenn du das auch einschaltest: Er nimmt die Zeilen des Servers, jede mit dem Namen, den die Person im Meeting eingegeben hat, und wohin der Server den Ton schickt, ist auf dem Server eingestellt, nicht vom Raum, und der Transkriptionsdienst, den er nutzt, kann außerhalb deines Netzwerks liegen.",
          "Der Ton wird gelöscht, sobald er in Worte umgewandelt ist. Die Worte und die Notizen bleiben 24 Stunden auf dem Raumcomputer, wenn du keine andere Zeit einstellst, und lassen sich nur mit dem Link lesen, den der Tischbildschirm während des Meetings gezeigt hat. Dann werden sie gelöscht. Nichts davon wird an uns gesendet, und nichts davon an dein Dashboard. Wenn jemand am Tisch darum bittet, gehen die Notizen auch per E-Mail an die Person, die die Buchung organisiert hat: Diese Kopie gehört ihr, und der Raum kann sie nicht löschen. Kreuzt jemand das an, gehen die Notizen auch an den Ordner oder Webhook, den du angegeben hast: Diese Kopie gehört deiner Organisation, und auch sie kann der Raum nicht löschen.",
          "Wenn du „Auto framing“ (automatische Kameraausrichtung) oder das Zählen der Personen einschaltest, schaut sich der Raumcomputer das Bild der Kamera auch selbst an, um zu finden, wo Personen sind oder wie viele es sind. Er behält eine Zahl, nie ein Bild.",
          "Auf dem Wandpanel SMT1019 kann die App Door Sign als Kamera für UniFi Protect dienen. Das ist standardmäßig aus und bleibt aus, bis du es einschaltest.",
        ],
      },
      {
        title: "In deinem Netzwerk",
        paras: [
          "Die Seiten des Raums stehen jedem im selben Netzwerk offen. Das ist Absicht: Tischbildschirm und Türschild brauchen keine Anmeldung.",
          "Es heißt auch: Wer das Raumgerät auf Port 8080 erreichen kann, kann ein Meeting steuern und dessen Titel, dessen Link und die Teilnehmer lesen. Nur „Settings“ (Einstellungen) liegt hinter einer PIN mit 4 bis 8 Ziffern.",
          "Die Geräte sprechen unverschlüsseltes HTTP und HTTPS. Für HTTPS erstellt jeder Raum eine eigene Zertifizierungsstelle, ohne externen Dienst: Ein Bildschirm, der ihr vertraut, spricht verschlüsselt mit dem Raum, und ein Bildschirm, der ihr nicht vertraut, bekommt die Warnung seines Browsers. Die Türschild-App nutzt weiterhin unverschlüsseltes HTTP, und HTTPS wurde nicht auf echten Geräten ausprobiert. Stell Räume in ein Netzwerk, dem du vertraust, so wie einen Drucker.",
          "Auch das Dashboard spricht unverschlüsseltes HTTP. Ein eigener Reverse Proxy kann TLS und die Anmeldung deiner Organisation davorsetzen. Die Seiten des Raums auf Port 8080 schützt das nicht.",
        ],
      },
      {
        title: "Schlüssel",
        paras: [
          "Der Kalenderschlüssel oder das Passwort deines eigenen Kalenderservers, die Zoom-Schlüssel, der Azure-Communication-Services-Schlüssel für Teams, der Schlüssel eines Servers mit Jitsi Meet, der einen verlangt, die Schlüssel der Dienste für Besprechungsnotizen und das Passwort des Mail-Relays, das Passwort oder Geheimnis des Ordners oder Webhooks, an den die Notizen gehen dürfen, das Passwort des MQTT-Brokers, das Passwort des Matrix-Kontos des Raums für Element Call, der Schlüssel des Helpdesks für Problem melden, der Kopplungsschlüssel des Fernsehers, der eigene Dashboard-Schlüssel des Raums und der Schlüssel seiner eigenen Zertifizierungsstelle für HTTPS bleiben auf dem Raumgerät, lesbar nur für das Benutzerkonto des Raums. Sie werden nicht an uns gesendet, denn es gibt keinen Ort, an den man sie senden könnte.",
        ],
      },
      {
        title: "So prüfst du es selbst",
        items: [
          "Der Quellcode ist öffentlich: die Raumsoftware, die Türschild-App, das Dashboard und diese Website.",
          "Stell einen Raum in ein Netzwerk, das du beobachten kannst, und sieh nach, was er erreicht.",
          "Die Sicherheitsrichtlinie dieser Website verbietet deinem Browser, sich mit irgendetwas anderem als croom.to und dem Weiterleitungsdienst des Kontaktformulars zu verbinden.",
        ],
      },
    ],
    source: "Quellcode",
  },
  contact: {
    title: "Kontakt",
    lead: "Eine Frage, ein Hinweis zur Hardware oder eine Idee? Schreib den Menschen, die Croom betreuen.",
    required: "Pflichtfeld",
    name: "Name",
    namePlaceholder: "Dein Name",
    email: "E-Mail",
    emailPlaceholder: "you@example.com",
    type: "Worum geht es?",
    typePlaceholder: "Bitte auswählen",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "Allgemeine Frage",
      technical: "Technische Unterstützung",
      enterprise: "Anfrage eines Unternehmens",
      partnership: "Partnerschaft",
      contribution: "Am Projekt mitwirken",
      other: "Sonstiges",
    },
    organization: "Organisation",
    organizationPlaceholder: "Der Name deiner Organisation",
    subject: "Betreff",
    subjectPlaceholder: "Ein paar Worte",
    message: "Nachricht",
    messagePlaceholder: "Erzähl uns mehr",
    check: (a: number, b: number) => `Sicherheitsfrage: Wie viel ist ${a} + ${b}?`,
    checkPlaceholder: "Die Antwort",
    checkHelp: "Das hält automatischen Spam fern.",
    submit: "Nachricht senden",
    sending: "Wird gesendet…",
    note: "Das Formular sendet das, was du eintippst, an die Menschen, die das Projekt betreuen, und sonst nichts.",
    successTitle: "Nachricht gesendet",
    successBody: "Danke für deine Nachricht. Wir antworten per E-Mail.",
    errorTitle: "Die Nachricht wurde nicht gesendet",
    errorCheck: "Das ist nicht die richtige Antwort auf die Sicherheitsfrage. Hier ist eine neue.",
    errorGeneric: "Unterwegs ist etwas schiefgegangen. Versuch es später noch einmal oder nutze einen der anderen Wege unten.",
    otherTitle: "Andere Wege, uns zu erreichen",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Fragen, Ideen und allgemeiner Austausch über Croom, öffentlich.",
    issuesTitle: "Problem melden",
    issuesBody: "Einen Fehler gefunden oder Hardware ausprobiert, die wir nicht kennen? Eröffne ein Issue auf GitHub.",
  },
  guidesUi: {
    title: "Anleitungen",
    lead: "Richte einen Raum Schritt für Schritt ein: den Raspberry Pi, den Kalender, Zoom, Google Meet, Jitsi Meet, das Türschild, den Fernseher und das Dashboard.",
    read: "Anleitung lesen",
    faqTitle: "Häufige Fragen",
    related: "Weiterlesen",
    cta: "Croom auf GitHub holen",
    ctaNote: "Kostenlos und Open Source. Kein Croom-Konto, und nichts zu bezahlen pro Raum.",
    updated: (date: string) => `Aktualisiert am ${date}`,
    allGuides: "Alle Anleitungen",
  },
  compareUi: {
    title: "Croom im Vergleich mit anderen Konferenzraumsystemen",
    lead: "Verständliche, geprüfte Vergleiche mit den meistgenutzten Raumsystemen: was ein Raum kostet, welchen Meetings er beitritt und wann ein anderes System die bessere Wahl ist.",
    read: "Vergleich lesen",
    verdictTitle: "Kurz gesagt",
    tableTitle: "Im direkten Vergleich",
    criterion: "Kriterium",
    edgeCroom: "Vorteil Croom",
    edgeOther: (name: string) => `Vorteil ${name}`,
    chooseOther: (name: string) => `Wann ${name} die bessere Wahl ist`,
    chooseCroom: "Wann Croom die bessere Wahl ist",
    sourcesTitle: "Quellen",
    checked: (date: string) =>
      `Angaben am ${date} auf den öffentlichen Seiten der jeweiligen Anbieter geprüft. Produkte ändern sich: Wenn hier etwas nicht mehr stimmt, sag uns auf GitHub Bescheid, dann korrigieren wir es.`,
    disclosure: "Geschrieben von den Menschen, die Croom machen. Wir bemühen uns um Sachlichkeit und Fairness: Jede Aussage über ein anderes Produkt verweist auf ihre Quelle.",
    allComparisons: "Alle Vergleiche",
    related: "Weitere Vergleiche",
  },
  footer: {
    tagline: "Der Besprechungsraum, der auf einem Raspberry Pi läuft. Kostenlos und Open Source.",
    /** One line that explains the name. */
    name: "Croom: ein Konferenzraum, der dir gehört",
    builtBy: "In Frankreich gebaut von",
    icons: "Icons",
    typeface: "Schrift",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Danksagungen",
    source: "Quellcode",
    /** Followed by a link to Cachety. */
    licenseSite: "Code der Website unter AGPL-3.0, von",
    licenseCroom: "Croom selbst unter Apache-2.0",
  },
  notFound: {
    message: "Diese Seite gibt es nicht.",
    back: "Zurück zu Croom",
  },
};
