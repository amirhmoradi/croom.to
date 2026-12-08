import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Auf echter Hardware geprüft",
    body: "Der Schnellstart, ein PC als Raumcomputer, die Fernsehersteuerung, der Microsoft-365-Kalender und das Buchen darin, das Systempaket und das SD-Karten-Image sind nur in Containern oder an Simulationen getestet. Ebenso HTTPS auf den Seiten des Raums, die Bildschirme des Raums in anderen Sprachen, der Beitritt zu Microsoft Teams, Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk und Element Call, die Besprechungsnotizen und ihr Versand, Kalender auf deinem eigenen Server (CalDAV), der Zustand des Raums für die Gebäudetechnik (MQTT), das Melden eines Problems, Updates von einem Mirror sowie die Werte und Warnungen des Dashboards. Einiges wurde außerdem an echten Servern in Containern ausprobiert: Jitsi Meet und wie ein Raum einem Jitsi-Meet-Meeting sagt, dass er Notizen macht; CalDAV mit Radicale und Nextcloud; MQTT mit Mosquitto und Home Assistant; ein Mirror auf Forgejo; die Werte und Warnungen mit Prometheus, Grafana und ntfy; eine Problemmeldung an GLPI und Zammad; Besprechungsnotizen an Nextcloud und an einen Webhook-Empfänger; und die Dienste der Besprechungsnotizen auf einem eigenen Computer. Der Raum ist außerdem echten Meetings in Containern beigetreten, mit einer simulierten Kamera und einem simulierten Mikrofon: in BigBlueButton 4.0.2 mit Greenlight 3.9, mit einem Moderator in einem zweiten Browser; in Nextcloud Talk, ohne jemand anderen im Meeting; und in Element Call, mit seinem eigenen Konto und als Gast, allein. Ein echtes La Suite Meet 1.39 hat auf einen Beitritt und einen Warteraum so geantwortet, wie der Raum sie liest, aber der Raum ist dort noch keinem Meeting beigetreten. Teams wurde nur an einer Simulation getestet. Das SD-Karten-Image wurde noch nie auf einem Raspberry Pi gestartet, kein Raum war je in einem echten Teams-Meeting oder auf irgendeiner Plattform in einem Meeting, in dem echte Menschen einander hören, und kein Raum hat je mit einem echten Mikrofon Notizen gemacht. Der nächste Schritt ist, jedes davon in einem echten Raum zu bestätigen.",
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
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Meetings in La Suite Meet beitreten, dem Open-Source-Videodienst, den der französische Staat für seine Bediensteten gebaut hat, auf einem Server, den du hostest oder angibst.",
  },
  "settings-in-more-languages": {
    title: "Die Einstellungen in weiteren Sprachen",
    body: "Das Türschild, die Fernseherseite und die alltäglichen Bildschirme am Tisch folgen der Sprache des Raums. „Settings“ (Einstellungen) und die Meldungen, die die Raumsoftware schreibt, sind noch auf Englisch.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Anrufen in Nextcloud Talk auf deinem eigenen Nextcloud-Server vom Raum aus beitreten.",
  },
  "element-call": {
    title: "Element Call",
    body: "Meetings in Element Call beitreten, den Videoanrufen des Matrix-Netzwerks, auf einem Server, den du betreibst.",
  },
  "jitsi-own-transcripts": {
    title: "Notizen aus der Transkription deines Jitsi-Servers",
    body: "Wo dein Jitsi-Meet-Server seine Meetings schon transkribiert, könnte der Raum diesen Text für seine Notizen übernehmen, statt das Meeting noch einmal aufzunehmen.",
  },
  "signed-releases": {
    title: "Signierte Versionen und eine Liste ihres Inhalts",
    body: "Eine Signatur, gegen die sich jede Version prüfen lässt, und eine Software-Stückliste (SBOM), die jedes enthaltene Paket aufführt, für alle, die prüfen, was in ihren Räumen läuft.",
  },
  "notes-to-your-tools": {
    title: "Besprechungsnotizen an deine eigenen Werkzeuge",
    body: "Heute bleiben die Notizen im Raum und können per E-Mail an die Person gehen, die das Meeting organisiert hat. Als Nächstes: sie an Nextcloud, La Suite Docs, Outline oder einen Chatraum deiner Wahl schicken, der am Tisch genannt wird, bevor jemand startet.",
  },
  "report-a-problem": {
    title: "Ein Problem vom Tisch aus melden",
    body: "Ein Knopf am Tisch, der ein Ticket in deinem Helpdesk öffnet, etwa GLPI oder Zammad, mit dem Zustand des Raums im Anhang.",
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
    description: "Was bei Croom ansteht, dem Open-Source-Besprechungsraum auf dem Raspberry Pi: Tests auf echter Hardware, Meetings auf deinen Servern, signierte Versionen, KI.",
  },
};

export default { items: ITEMS, copy: COPY };
