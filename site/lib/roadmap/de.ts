import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Auf echter Hardware geprüft",
    body: "Der Schnellstart, ein PC als Raumcomputer, die Fernsehersteuerung, der Microsoft-365-Kalender und das Buchen darin, das Systempaket, das SD-Karten-Image, HTTPS auf den Seiten des Raums, die Bildschirme des Raums in anderen Sprachen und der Beitritt zu Microsoft Teams sind nur in Containern oder an Simulationen getestet. Der Beitritt zu Jitsi Meet wurde außerdem an einem Server in Containern ausprobiert. Das SD-Karten-Image wurde noch nie auf einem Raspberry Pi gestartet, und kein Raum war je in einem echten Teams-Meeting. Der nächste Schritt ist, jedes davon in einem echten Raum zu bestätigen.",
  },
  "zoom-outside-hosts": {
    title: "Zoom-Meetings anderer Konten, an einem echten Meeting geprüft",
    body: "Der Weg dorthin ist gebaut: deine eigene Meeting-SDK-App, von Zooms Prüfung freigegeben. Er ist noch nicht an einem echten Meeting geprüft, das ein fremdes Konto hostet.",
  },
  "ai-with-your-provider": {
    title: "KI-Hilfe im Raum, mit dem Anbieter deiner Wahl",
    body: "Notizen und eine Zusammenfassung nach einem Meeting, Live-Untertitel und Übersetzung, mit dem KI-Dienst deiner Wahl oder einem Modell, das du selbst hostest. Aus, solange du sie nicht einschaltest, und die Seite wird sagen, was wohin gesendet wird.",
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
