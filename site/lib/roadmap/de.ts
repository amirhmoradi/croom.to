import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Auf echter Hardware geprüft",
    body: "Der Schnellstart, ein PC als Raumcomputer, die Fernsehersteuerung, der Microsoft-365-Kalender und das Buchen darin, das Systempaket und das SD-Karten-Image sind nur in Containern oder an Simulationen getestet. Ebenso HTTPS auf den Seiten des Raums, die Bildschirme des Raums in anderen Sprachen, der Beitritt zu Microsoft Teams und die Besprechungsnotizen. Der Beitritt zu Jitsi Meet und wie ein Raum einem Jitsi-Meet-Meeting sagt, dass er Notizen macht, wurden außerdem an einem Server in Containern ausprobiert. Das SD-Karten-Image wurde noch nie auf einem Raspberry Pi gestartet, kein Raum war je in einem echten Teams-Meeting, und kein Raum hat je mit einem echten Mikrofon Notizen gemacht. Der nächste Schritt ist, jedes davon in einem echten Raum zu bestätigen.",
  },
  "zoom-outside-hosts": {
    title: "Zoom-Meetings anderer Konten, an einem echten Meeting geprüft",
    body: "Der Weg dorthin ist gebaut: deine eigene Meeting-SDK-App, von Zooms Prüfung freigegeben. Er ist noch nicht an einem echten Meeting geprüft, das ein fremdes Konto hostet.",
  },
  "ai-with-your-provider": {
    title: "Mehr KI-Hilfe im Raum, mit dem Anbieter deiner Wahl",
    body: "Besprechungsnotizen gibt es schon: eine Zusammenfassung, die Entscheidungen und die Aufgaben eines Meetings im Raum oder eines Online-Meetings auf deinem eigenen Jitsi-Meet-Server, mit dem KI-Dienst deiner Wahl oder einem Modell, das du selbst hostest. Sie bleiben im Raum oder gehen auch per E-Mail an die Person, die das Meeting organisiert hat. Als Nächstes: Live-Untertitel und Übersetzung. Aus, solange du sie nicht einschaltest, und der Tischbildschirm sagt, was wohin gesendet wird, bevor jemand startet.",
  },
  "door-sign-https": {
    title: "HTTPS für die Türschild-App",
    body: "Die Seiten des Raums können über HTTPS ausgeliefert werden, und ein Tischbildschirm lässt sich so einrichten, dass er es nutzt. Die Türschild-App spricht mit dem Raum noch über unverschlüsseltes HTTP.",
  },
  "webex": {
    title: "Webex",
    body: "Webex-Meetings direkt vom Raum aus beitreten. Heute deckt Laptop mode (Laptop-Modus) diese Meetings ab.",
  },
  "settings-in-more-languages": {
    title: "Die Einstellungen in weiteren Sprachen",
    body: "Das Türschild, die Fernseherseite und die alltäglichen Bildschirme am Tisch folgen der Sprache des Raums. „Settings“ (Einstellungen) und die Meldungen, die die Raumsoftware schreibt, sind noch auf Englisch.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Roadmap",
  title: "Was kommt",
  lead: "Was als Nächstes kommt, was wir prüfen und was ein Raum schon kann. Ehrlich gesagt: Termine gibt es keine. Croom wird von den Menschen gebaut, die es nutzen.",
  next: "Als Nächstes",
  idea: "Ideen, die wir prüfen",
  shipped: "Was ein Raum heute kann",
  suggest: "Idee vorschlagen",
  suggestBody: "Fehlt dir etwas? Eröffne ein Issue auf GitHub. Ideen sind in jeder Sprache willkommen.",
  meta: {
    title: "Roadmap: was bei Croom als Nächstes kommt",
    description: "Was bei Croom ansteht, dem Open-Source-Besprechungsraum auf dem Raspberry Pi: Prüfungen auf echter Hardware, KI-Hilfe mit dem Anbieter deiner Wahl und Webex.",
  },
};

export default { items: ITEMS, copy: COPY };
