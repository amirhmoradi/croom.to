import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS auf den Seiten des Raums",
    body: "Heute nutzen die Seiten des Raums unverschlüsseltes HTTP, deshalb gehören Räume in ein Netzwerk, dem du vertraust. Mit HTTPS auf den Geräten wären Tischbildschirm und Türschild auch in einem geteilten Netzwerk geschützt.",
  },
  "real-hardware": {
    title: "Auf echter Hardware geprüft",
    body: "Der Schnellstart, ein PC als Raumcomputer, die Fernsehersteuerung und der Microsoft-365-Kalender sind nur in Containern oder an Simulationen getestet. Der nächste Schritt ist, jedes davon in einem echten Raum zu bestätigen.",
  },
  "zoom-outside-hosts": {
    title: "Zoom-Meetings anderer Konten, an einem echten Meeting geprüft",
    body: "Der Weg dorthin ist gebaut: deine eigene Meeting-SDK-App, von Zooms Prüfung freigegeben. Er ist noch nicht an einem echten Meeting geprüft, das ein fremdes Konto hostet.",
  },
  "sd-card-image": {
    title: "Ein fertiges SD-Karten-Image",
    body: "Ein Image zum Kopieren auf eine Speicherkarte, damit ein Raum startet, ohne dass jemand den Installer von Hand ausführt.",
  },
  "teams-webex": {
    title: "Microsoft Teams und Webex",
    body: "Meetings in Teams und Webex direkt vom Raum aus beitreten. Heute deckt Laptop mode (Laptop-Modus) diese Meetings ab.",
  },
  "microsoft-365-calendar": {
    title: "Buchen in einem Microsoft-365-Kalender",
    body: "Ein Raum liest heute einen Microsoft-365-Raumkalender. Das Buchen an den Bildschirmen des Raums braucht weiterhin Google Kalender.",
  },
  "screens-in-more-languages": {
    title: "Die Bildschirme des Raums in weiteren Sprachen",
    body: "Der Tischbildschirm, das Türschild und die Fernseherseite in anderen Sprachen als Englisch.",
  },
  "door-sign-photos": {
    title: "Eigene Fotos auf dem Türschild",
    body: "Die Bilder hinter dem Türschild selbst auswählen.",
  },
  "packaged-installer": {
    title: "Ein Installer als Paket",
    body: "Croom als Systempaket installieren, statt das Installationsskript auszuführen.",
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
    description: "Was bei Croom ansteht, dem Open-Source-Besprechungsraum auf dem Raspberry Pi: HTTPS auf den Raumseiten, mehr Meeting-Dienste und was ein Raum schon kann.",
  },
};

export default { items: ITEMS, copy: COPY };
