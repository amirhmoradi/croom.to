import type { SiteCopy } from "@/lib/site-copy";

// German site copy, informal "du" throughout (as on Cachety). The same promises as
// the English source, not one more. Names of buttons and screens on the device stay
// in English, in German quotation marks, because the product's screens are English only.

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
    lead: "Reinkommen, „Join now“ drücken, und das Meeting läuft auf dem Fernseher. Croom macht aus einem Raspberry Pi ein Konferenzraumsystem für Zoom und Google Meet, mit einem Touchscreen auf dem Tisch und einem Schild an der Tür. Es ist kostenlos, Open Source und läuft in deinem eigenen Netzwerk.",
    pills: ["Kostenlos und Open Source", "Ohne Konto", "Läuft in deinem Netzwerk", "Zoom und Google Meet"],
    ctaSetup: "Raum einrichten",
    ctaCode: "Code auf GitHub ansehen",
    tableAlt: "Der Tischbildschirm von Room 1. Ein Meeting beginnt in 6 Minuten, mit der Schaltfläche „Join now“ und den Buchungen von heute daneben.",
    signAlt: "Das Türschild von Room 1 mit einem roten Statusfeld „In use“ (belegt) und den Buchungen von heute.",
    chipsLabel: "Die drei Zustände, die ein Türschild zeigt",
    chips: { free: "Frei", soon: "Beginnt gleich", busy: "Belegt" },
  },
  landing: {
    trustTitle: "Zwischen deinem Raum und seinen Meetings steht nichts",
    trust: [
      { title: "Keine Croom-Server", body: "Es gibt keine Croom-Cloud. Der Raum spricht mit Zoom, mit Google und mit deinem eigenen Dashboard." },
      { title: "Kein Konto, keine Lizenzgebühr", body: "Du musst dich nirgends registrieren und zahlst nichts: weder pro Raum noch pro Monat noch pro Nutzer." },
      { title: "Jede Zeile ist öffentlich", body: "Die Raumsoftware, die Türschild-App und das Dashboard liegen in einem einzigen Repository, unter der Apache-2.0-Lizenz." },
      { title: "Schlüssel bleiben im Raum", body: "Der Kalenderschlüssel, die Zoom-Schlüssel und der Kopplungsschlüssel des Fernsehers bleiben auf dem Gerät. Lesen kann sie nur das Benutzerkonto des Raums." },
    ],
    checkTitle: "Prüf es selbst: Sieh nach, womit der Raum spricht",
    checkBody: "Stell einen Raum in ein Netzwerk, das du beobachten kannst. Du siehst, wie er Zoom, Google und dein Dashboard erreicht, und GitHub, wenn er nach einem Update sucht. An uns geht nichts, denn es gibt keinen Ort, an den es gehen könnte.",
    howTitle: "So funktioniert’s",
    how: [
      { title: "Raum buchen", body: "Lade den Raum in Google Kalender zu einem Meeting ein, wie jeden anderen Gast. Oder geh hin und buch ihn direkt am Türschild." },
      { title: "„Join now“ drücken", body: "Der Tischbildschirm zeigt die Buchungen von heute. Ein Druck genügt, ab zehn Minuten vor dem Meeting, und das Meeting öffnet sich auf dem Fernseher." },
      { title: "Das Meeting vom Tisch aus steuern", body: "Stummschalten, Kamera ausschalten, Hand heben, sehen, wer da ist, die Kamera bewegen, den Fernseher lauter stellen. Drück „Leave“ (Verlassen), und der Raum ist wieder frei." },
    ],
    partsTitle: "Woraus ein Raum besteht",
    parts: {
      device: {
        title: "Das Raumgerät",
        body: "Ein Raspberry Pi hinter dem Fernseher. Zwischen den Meetings zeigt er einen Bildschirmschoner, und das Meeting, sobald jemand beitritt. Er kümmert sich um Fernseher, Kamera und Ton.",
        alt: "Der Fernseher zwischen zwei Meetings: der Name des Raums, die Uhrzeit und das nächste Meeting, das in 6 Minuten beginnt.",
      },
      table: {
        title: "Der Tischbildschirm",
        body: "Ein Touch-Display, ein Tablet oder irgendein Browser. Die Buchungen von heute, „Join now“ und die Bedienelemente des Meetings. Auch alle Einstellungen sind hier, hinter einer PIN.",
        alt: "Der Tischbildschirm während eines Zoom-Meetings: „Mute“, „Turn camera off“, „Raise hand“, „Reactions“, Kamerasteuerung, Lautsprecherlautstärke und eine rote Schaltfläche „Leave“.",
      },
      sign: {
        title: "Das Türschild",
        body: "Grün, wenn der Raum frei ist, orange zehn Minuten vor einer Buchung, rot, solange er belegt ist. Buchen kannst du den Raum gleich dort.",
        alt: "Das Türschild, während der Raum belegt ist: ein roter Streifen an der Seite, ein rotes Statusfeld „In use“ und die Buchungen von heute.",
      },
      dashboard: {
        title: "Das Dashboard",
        body: "Alle Räume auf einen Blick, auf einem eigenen kleinen Computer. Welche Räume online sind, welche in einem Meeting sind, und die Token, mit denen du einen neuen Raum hinzufügst.",
      },
    },
    featuresTitle: "Was es kann",
    features: [
      { title: "Zoom, auf dem unterstützten Weg", body: "Croom tritt über Zooms eigenes Meeting SDK bei, nicht über einen getarnten Browser. Stummschalten, Kamera, Reaktionen, Untertitel, Galerieansicht, Teilnehmer, Chat und Host-Funktionen, alles vom Tisch aus." },
      { title: "Google Meet, unter eigenem Namen", body: "Jeder Raum tritt als eigener Google-Workspace-Nutzer bei, deshalb lässt Meet ihn herein. Untertitel, Layout, Hand heben, Teilnehmer und Host-Aktionen vom Tisch aus." },
      { title: "Buchen an der Tür", body: "„Use now“, „Book“, „Cancel“ und „End now“ auf den Bildschirmen des Raums, eingetragen im Google-Kalender des Raums. Der Raum behält seinen Tagesplan, auch wenn Google nicht erreichbar ist." },
      { title: "Der Fernseher gehört zum Raum", body: "Croom findet Fernseher von LG und Samsung im Netzwerk, schaltet den Fernseher vor einem Meeting ein und gibt dem Tisch eine vollständige Fernbedienung und ein Touchpad." },
      { title: "Eine Kamera, auf der alle Platz haben", body: "Schwenken, Neigen und Zoomen vom Tisch aus, drei Voreinstellungen, ein Livebild und „Frame people“ (Personen ins Bild holen). Für steuerbare Kameras wie die Logitech MeetUp." },
      { title: "Einstellungen ohne Terminal", body: "Schlüssel, Prüfungen, Protokolle, WLAN und die Google-Anmeldung findest du auf dem Tischbildschirm, hinter einer PIN. Niemand braucht SSH, um einen Raum zu betreuen." },
      { title: "Updates, die sich selbst zurücknehmen", body: "Ein Raum wird vom Tisch aus aktualisiert. Läuft er danach nicht einwandfrei, kehrt er von selbst zur vorherigen Version zurück. Bei einer WLAN-Änderung ist es genauso." },
      { title: "Ein Laptop ist willkommen", body: "Für ein Meeting in Teams oder Webex leiht Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch und hält den Raum so lange im Kalender belegt." },
    ],
    worksTitle: "Was heute funktioniert und was nicht",
    works: {
      colWhat: "Was",
      colStatus: "Heute",
      colNote: "Gut zu wissen",
      status: { works: "Funktioniert", condition: "Funktioniert, mit einer Bedingung", notYet: "Noch nicht" },
      /** Eight rows, in the order of WORKS_STATUS (lib/works.ts). A row with nothing to add has no note. */
      rows: [
        { name: "Zoom-Meetings über dein eigenes Konto" },
        { name: "Zoom-Meetings, die ein anderes Konto hostet", note: "Deine Meeting-SDK-App muss Zooms Prüfung bestehen. Noch nicht an einem echten Meeting geprüft, das ein fremdes Konto hostet." },
        { name: "Google Meet", note: "Braucht Google Workspace, mit einem Nutzer pro Raum." },
        { name: "Buchen über Google Kalender", note: "Braucht Google Workspace." },
        { name: "Steuerung von LG- und Samsung-Fernsehern", note: "Bisher an simulierten Fernsehern getestet." },
        { name: "Microsoft Teams und Webex", note: "Nutze Laptop mode." },
        { name: "Microsoft-365-Kalender" },
        { name: "HTTPS auf den Seiten des Raums", note: "Lass Räume in einem Netzwerk, dem du vertraust." },
      ],
      closing: "Ehrlich gesagt: Croom ist jung. Diese Tabelle wird aktualisiert, wenn sich etwas ändert, in beide Richtungen.",
    },
    faqTitle: "Häufige Fragen",
    faq: [
      { q: "Ist Croom wirklich kostenlos?", a: "Ja. Die Software ist kostenlos und Open Source unter der Apache-2.0-Lizenz. Du bezahlst die Hardware: einen Raspberry Pi, eine Kamera und die Bildschirme, die du auswählst. Es gibt kein Konto, kein Abo und keine Bezahlversion." },
      { q: "Welchen Meetings kann ein Raum beitreten?", a: "Heute Zoom und Google Meet. Microsoft Teams und Webex werden noch nicht unterstützt; dafür übergibt Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch." },
      { q: "Brauche ich Google Workspace?", a: "Für den Kalender und für Google Meet: ja. Der Raum hat seinen eigenen Kalender und seinen eigenen Workspace-Nutzer. Ein Raum ohne Kalender tritt trotzdem jedem Zoom-Meeting bei, über eine eingetippte ID oder einen eingefügten Link." },
      { q: "Hört der Raum mit oder nimmt er auf?", a: "Nein. Kamera und Mikrofon nutzt nur das Meeting, auf der Seite des Meetings selbst, und sonst nichts. Croom nimmt nichts auf, transkribiert nichts und sendet nichts irgendwohin." },
      { q: "Ist es sicher, Croom ins Büronetzwerk zu stellen?", a: "Die Seiten des Raums stehen jedem im selben Netzwerk offen, damit Tischbildschirm und Türschild ohne Anmeldung auskommen. Die Einstellungen liegen hinter einer PIN. Die Seiten nutzen vorerst unverschlüsseltes HTTP. Stell Räume in ein Netzwerk, dem du vertraust, so wie einen Drucker." },
      { q: "Kann ich den Fernseher und die Kamera nutzen, die ich schon habe?", a: "Ja. Jeder HDMI-Bildschirm zeigt das Meeting, und jede USB-Kamera mit Mikrofon nimmt daran teil. Die Fernsehersteuerung braucht einen Smart-TV von LG oder Samsung, und die Kameraausrichtung braucht eine steuerbare Kamera." },
      { q: "Was, wenn etwas kaputtgeht?", a: "Ein Raum, der nach einer Änderung nicht startet, stellt von selbst die letzten funktionierenden Einstellungen wieder her, und ein Update, nach dem er nicht einwandfrei läuft, wird rückgängig gemacht. Im Handbuch jedes Geräts steht eine Tabelle zur Fehlersuche." },
      { q: "Wer macht Croom?", a: "Croom ist ein Open-Source-Projekt, das Amir Moradi in Frankreich gestartet hat. Es baut auf PiMeet von Peter Mansour auf. Das meiste, was ein Raum heute kann, hat Ben gebaut, der Croom in echten Konferenzräumen betreibt." },
    ],
    guidesTitle: "Anleitungen",
    guidesLead: "Jeder Teil eines Raums hat seine eigene Anleitung, geschrieben für jemanden, der es zum ersten Mal macht.",
    guidesAll: "Alle Anleitungen",
    originTitle: "In Frankreich gestartet, offen entwickelt",
    originBody: "Croom entstand, um Besprechungsräume nicht länger von den Firmen zu mieten, die auch die Meetings verkaufen. Gebaut wird es von den Menschen, die es nutzen, und alles liegt in einem einzigen öffentlichen Repository.",
    originBy: "Gestartet von",
    supportTitle: "Hilf mit, es besser zu machen",
    supportBody: "Hast du Croom an einem Fernseher, einer Kamera oder einem Panel ausprobiert, die wir nicht kennen? Erzähl uns, was passiert ist. Fehlerberichte, Hinweise zur Hardware und Pull Requests machen es leichter, den nächsten Raum einzurichten.",
    supportIssue: "Issue eröffnen",
    supportContributing: "Leitfaden für Mitwirkende lesen",
    cta: "Raum einrichten",
    backHome: "Zurück zur Startseite",
  },
  hardware: {
    title: "Hardware für einen Croom-Raum",
    lead: "Croom ist Software. Der Raum besteht aus Teilen, die du selbst kaufst, und die meisten lassen sich durch etwas ersetzen, das du schon hast.",
    tableTitle: "Der Referenzraum",
    tableLead: "Auf diesem Raum wird Croom entwickelt und getestet. Die letzte Spalte sagt, was an der jeweiligen Stelle sonst noch funktioniert.",
    colPart: "Teil",
    colReference: "Im Referenzraum",
    colOther: "Was sonst funktioniert",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Raumgerät",
        reference: "Ein Raspberry Pi 5 oder ein Raspberry Pi 4 mit 4 GB Arbeitsspeicher, mit Raspberry Pi OS 64-bit mit Desktop (Bookworm oder Trixie).",
        other: "Ein 64-Bit-PC mit Ubuntu 22.04 oder 24.04. Der Installer akzeptiert auch ihn.",
      },
      {
        part: "Kamera, Mikrofon und Lautsprecher",
        reference: "Eine Logitech MeetUp. An ihr wurde Crooms Kamerasteuerung entwickelt.",
        other: "Jede USB-Kamera und Freisprecheinrichtung nimmt an Meetings teil. Schwenken, Neigen, Zoomen und „Frame people“ brauchen eine steuerbare Kamera.",
      },
      {
        part: "Fernseher",
        reference: "Ein Smart-TV mit LG webOS oder Samsung Tizen, damit der Tisch ihn einschalten, den Eingang wechseln und die Lautstärke einstellen kann.",
        other: "Jeder HDMI-Bildschirm zeigt das Meeting. Er lässt sich nur nicht vom Tisch aus steuern.",
      },
      {
        part: "Tischbildschirm",
        reference: "Ein zweiter Raspberry Pi mit einem 10,1-Zoll-Touch-Display.",
        other: "Jedes Tablet und jeder Laptop mit einem Browser.",
      },
      {
        part: "Türschild",
        reference: "Ein PoE-Wandpanel SMT1019 mit Android 14, auf dem die App Door Sign läuft. Seine LED-Leiste leuchtet in der Statusfarbe.",
        other: "Jeder kleine Bildschirm mit einem Browser. Die LED-Leiste gibt es nur am Wandpanel.",
      },
      {
        part: "Dashboard",
        reference: "Ein eigener Raspberry Pi 4 oder 5 mit mindestens 4 GB Arbeitsspeicher.",
        other: "Jeder 64-Bit-Computer, auf dem Docker läuft. Ein einzelner Raum braucht kein Dashboard.",
      },
      {
        part: "Laptop mode",
        reference: "Ein USB-Umschalter ATEN US234 und ein Relais, das mit dem Raumgerät verdrahtet ist.",
        other: "Lass es weg, wenn jedes Meeting im Raum über Zoom oder Google Meet läuft.",
      },
    ],
    costTitle: "Was es kostet",
    costParas: [
      "Die Software kostet nichts. Es gibt keine Lizenz pro Raum, pro Monat oder pro Nutzer und keine Bezahlversion.",
      "Du bezahlst die Hardware, einmal. Für einen ersten Raum heißt das: ein Raspberry Pi mit Netzteil und Speicherkarte, eine Kamera mit Mikrofon und ein Lautsprecher, falls die Kamera keinen hat. Den Fernseher hast du wahrscheinlich schon.",
      "Ein Tischbildschirm, ein Türschild und ein Dashboard bringen jeweils ein weiteres Gerät mit. Für den Anfang ist keines davon nötig: Ein Tablet oder ein Laptop im selben Netzwerk kann der Tischbildschirm sein.",
      "Ehrlich gesagt: Preise nennen wir hier nicht. Sie ändern sich von Monat zu Monat und von Land zu Land. Rechne die Teile, die dir noch fehlen, dort zusammen, wo du sonst einkaufst.",
    ],
    minTitle: "Das Minimum",
    minLead: "Der kleinste Raum, der einem Meeting beitritt, besteht aus vier Dingen.",
    minItems: [
      "Ein Raspberry Pi 4 mit 4 GB Arbeitsspeicher.",
      "Irgendeine USB-Kamera mit Mikrofon.",
      "Irgendein HDMI-Bildschirm.",
      "Ein Browser für den Tisch: ein Tablet oder ein Laptop im selben Netzwerk.",
    ],
    minNote: "Damit tritt ein Raum Meetings in Zoom und Google Meet bei. Fernsehersteuerung, Kameraausrichtung und Türschild kommen mit den Teilen aus der Tabelle oben dazu.",
  },
  why: {
    title: "Warum es Croom gibt",
    lead: "Ein Besprechungsraum sollte für jedes Meeting funktionieren, auf Hardware, die dir gehört.",
    sections: [
      {
        title: "Ein Raum sollte nicht einer einzigen Plattform gehören",
        paras: [
          "Die meisten Raumsysteme werden von den Firmen verkauft, die auch die Meetings verkaufen. Sie kosten Tausende pro Raum, und danach jeden Monat eine Lizenz. Und sie binden den Raum an eine Plattform: Schickt ein Gast einen Link von einem anderen Dienst, kann der Raum ihn nicht öffnen.",
          "Wir finden, das ist verkehrt herum. Der Raum gehört dir. Er sollte dem Meeting beitreten, zu dem du eingeladen wurdest.",
        ],
      },
      {
        title: "Ein Raspberry Pi genügt",
        paras: [
          "Einem Videomeeting beizutreten ist keine schwere Arbeit. Ein Raspberry Pi hinter dem Fernseher schafft das. Dazu eine Kamera mit Mikrofon und ein Browser auf dem Tisch, und du hast einen Raum. Du wählst jedes Teil aus und kannst jedes austauschen.",
          "Croom tritt heute Zoom und Google Meet bei. Für ein Meeting bei einem anderen Dienst leiht Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch.",
        ],
      },
      {
        title: "Offen, damit du es lesen und reparieren kannst",
        paras: [
          "In einem Besprechungsraum gibt es eine Kamera und ein Mikrofon. Du solltest nachlesen können, was die Software dahinter tut. Jede Zeile von Croom ist öffentlich, unter der Apache-2.0-Lizenz. Es gibt keine Croom-Cloud und kein Konto. Der Raum spricht mit Zoom, mit Google und mit deinem eigenen Dashboard, und du kannst ihm dabei zusehen.",
          "Wenn etwas nicht zu deinem Raum passt, kannst du es ändern oder jemanden fragen, der es kann. Niemand muss auf einen Hersteller warten.",
        ],
      },
      {
        title: "Ehrlich gesagt: Es ist jung",
        paras: [
          "Croom tritt Microsoft Teams und Webex noch nicht bei. Die Seiten des Raums nutzen unverschlüsseltes HTTP, deshalb gehören Räume in ein Netzwerk, dem du vertraust. Die Fernsehersteuerung wurde an simulierten Fernsehern getestet, noch nicht an echten Geräten. Auf der Startseite steht eine Tabelle mit dem, was funktioniert und was nicht, und sie wird in beide Richtungen aktualisiert.",
        ],
      },
      {
        title: "Woher es kommt",
        paras: [
          "Croom ist aus PiMeet von Peter Mansour hervorgegangen, das als Erstes zeigte, dass ein Raspberry Pi einen Besprechungsraum betreiben kann. Amir Moradi hat Croom in Frankreich gestartet, um Besprechungsräume nicht länger von den Firmen zu mieten, die auch die Meetings verkaufen.",
          "Das meiste, was ein Raum heute kann, hat Ben gebaut, während er Croom in echten Konferenzräumen betrieb: den Tischbildschirm, das Türschild, die Fernsehersteuerung, das Buchen und Einstellungen, die sich selbst aktualisieren und zurücknehmen. Gebaut wird es von den Menschen, die es nutzen. Richte einen Raum ein, und du gehörst dazu.",
        ],
      },
    ],
  },
  privacy: {
    title: "Datenschutz und Sicherheit",
    updated: "Aktualisiert am 28. November 2026",
    lead: "Diese Website speichert nichts über dich. Hinter einem Croom-Raum steht keine Cloud. Hier steht, was beide tun und was du wissen solltest, bevor du einen Raum in dein Netzwerk stellst.",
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
          "Es gibt keine Croom-Server, kein Konto und keine Telemetrie. Ein Raum meldet nie etwas an uns. Er spricht mit:",
        ],
        items: [
          "Zoom, um Zoom-Meetings beizutreten.",
          "Google, für den Kalender des Raums und für Google Meet.",
          "Deinem eigenen Dashboard, falls du eines betreibst.",
          "GitHub, um nach einer neueren Version von Croom zu suchen.",
          "Dem öffentlichen Feed von ESPN, nur wenn du auf dem Türschild Football-Ergebnisse einschaltest. Sie sind standardmäßig aus.",
        ],
      },
      {
        title: "Kamera und Mikrofon",
        paras: [
          "Kamera und Mikrofon nutzt nur das Meeting, auf der Seite des Meetings selbst, und sonst nichts. Croom nimmt nichts auf, transkribiert nichts und sendet nichts irgendwohin.",
          "Auf dem Wandpanel SMT1019 kann die App Door Sign als Kamera für UniFi Protect dienen. Das ist standardmäßig aus und bleibt aus, bis du es einschaltest.",
        ],
      },
      {
        title: "In deinem Netzwerk",
        paras: [
          "Die Seiten des Raums stehen jedem im selben Netzwerk offen. Das ist Absicht: Tischbildschirm und Türschild brauchen keine Anmeldung.",
          "Es heißt auch: Wer das Raumgerät auf Port 8080 erreichen kann, kann ein Meeting steuern und dessen Titel, dessen Link und die Teilnehmer lesen. Nur „Settings“ (Einstellungen) liegt hinter einer PIN mit 4 bis 8 Ziffern.",
          "Die Geräte sprechen vorerst unverschlüsseltes HTTP. HTTPS auf den Geräten ist noch nicht gebaut. Stell Räume in ein Netzwerk, dem du vertraust, so wie einen Drucker.",
        ],
      },
      {
        title: "Schlüssel",
        paras: [
          "Der Kalenderschlüssel, die Zoom-Schlüssel und der Kopplungsschlüssel des Fernsehers bleiben auf dem Raumgerät, lesbar nur für das Benutzerkonto des Raums. Sie werden nicht an uns gesendet, denn es gibt keinen Ort, an den man sie senden könnte.",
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
    lead: "Richte einen Raum Schritt für Schritt ein: den Raspberry Pi, den Kalender, Zoom, Google Meet, das Türschild, den Fernseher und das Dashboard.",
    read: "Anleitung lesen",
    faqTitle: "Häufige Fragen",
    related: "Weiterlesen",
    cta: "Croom auf GitHub holen",
    ctaNote: "Kostenlos und Open Source. Kein Konto, und nichts zu bezahlen pro Raum.",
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
    startedBy: "In Frankreich gestartet von",
    builtOn: "Basiert auf",
    by: "von",
    roomSoftware: "Raumsoftware von",
    icons: "Icons",
    typeface: "Schrift",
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
