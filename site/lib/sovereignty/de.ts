// The sovereignty page, in German (informal "du", as in lib/locales/de/site.ts).
// A faithful translation of lib/sovereignty/en.ts: nothing added, nothing softened.
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts. What is said of Croom is the
// reference's, with its limits: a Zoom or Google Meet call still runs on Zoom's
// or Google's servers, and only a call on a Jitsi Meet or BigBlueButton server you host runs on
// your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Souveränität",
  home: {
    title: "Der Raum bleibt deiner",
    lead: "Croom passt am besten zu öffentlichen Verwaltungen, dem Gesundheitswesen, der Finanzbranche, Anwaltskanzleien, Forschungslaboren und jeder Organisation, die Vertrauliches schützen muss.",
    points: [
      "Keine Lizenz, die du verlängern musst. Niemand von außen kann einen Raum abschalten.",
      "Keine Hersteller-Cloud. Das Dashboard läuft auf einem Computer, der dir gehört.",
      "Keine Bindung an einen Hersteller. Die Hardware ist ein Raspberry Pi oder ein PC, und jede Zeile des Codes ist öffentlich.",
    ],
    limit: "Croom lässt dir den Raum in der Hand, eine Besprechung aber nur auf einem Server, den du selbst betreibst. Es hat keine Zertifizierung, wurde keinem unabhängigen Sicherheitsaudit unterzogen und nicht auf echter Hardware ausprobiert, also prüfe es wie jede Software, die du selbst betreibst. Ein Meeting über Zoom, Google Meet oder Teams läuft weiterhin auf den Servern dieser Unternehmen.",
    link: "Was in deiner Hand bleibt und was nicht",
  },
  title: "Ein Besprechungsraum, der deiner bleibt",
  lead: "Digitale Souveränität heißt für einen Besprechungsraum drei einfache Dinge. Der Raum läuft auf Hardware, die dir gehört. Niemand von außen kann ihn abschalten. Und du kannst nachlesen, was er tut. Hier steht, was mit Croom in deiner Hand bleibt und was nicht.",
  ownTitle: "Was in deiner Hand liegt",
  own: [
    { title: "Die Hardware", body: "Ein Raspberry Pi oder ein PC, den du gekauft hast, ein Fernseher und eine USB-Kamera. Jedes Teil lässt sich durch ein anderes ersetzen, aus jedem Laden." },
    { title: "Die Software", body: "Jede Zeile ist öffentlich, unter der Apache-2.0-Lizenz. Du darfst sie ausführen, lesen, ändern und deine Änderungen behalten." },
    { title: "Die Verwaltung", body: "Das Dashboard läuft auf einem Computer, der dir gehört. Es gibt kein Herstellerportal, bei dem du dich anmelden musst, und kein Croom-Konto." },
    { title: "Die Schlüssel", body: "Der Kalenderschlüssel oder das Passwort deines eigenen Kalenderservers, die Zoom-Schlüssel, der Azure-Communication-Services-Schlüssel für Teams, der Schlüssel eines Servers mit Jitsi Meet, der einen verlangt, die Schlüssel der Dienste für Besprechungsnotizen und das Passwort des Mail-Relays, das Passwort oder Geheimnis des Ordners oder Webhooks, an den die Notizen gehen dürfen, das Passwort des MQTT-Brokers, das Passwort des Matrix-Kontos des Raums für Element Call, der Schlüssel des Helpdesks für Problem melden, der Kopplungsschlüssel des Fernsehers, der eigene Dashboard-Schlüssel des Raums und der Schlüssel seiner eigenen Zertifizierungsstelle für HTTPS bleiben auf dem Raumgerät. Sie werden nicht an uns gesendet: Es gibt keinen Ort, an den man sie senden könnte." },
    { title: "Der Schalter", body: "Es gibt keine Lizenz, die verlängert werden müsste. Ein Raum fragt niemanden um Erlaubnis, um ein Meeting zu starten." },
  ],
  dependTitle: "Von wem ein Raum abhängt",
  dependLead: "Ein Raum, der von einem Hersteller lizenziert ist, funktioniert so lange, wie der Hersteller es sagt. Das hier sagen die Hersteller selbst, auf ihren öffentlichen Seiten.",
  colCroom: "Ein Croom-Raum",
  colLicensed: "Ein lizenzierter Raum",
  depend: [
    {
      criterion: "Um ein Meeting zu starten",
      croom: "Niemandes Erlaubnis. Es gibt keine Lizenz.",
      licensed: "Eine Lizenz, die bezahlt ist. Laut Googles Hilfe können die Geräte keinen Meetings beitreten, wenn Meet-Hardware-Lizenzen nicht verlängert werden. Später wird ihre Bereitstellung aufgehoben, und ihre Daten werden gelöscht.",
    },
    {
      criterion: "Um die Räume zu verwalten",
      croom: "Ein Dashboard auf einem Computer, der dir gehört. Ein einzelner Raum braucht keines.",
      licensed: "Die Cloud des Herstellers. Meet-Hardware wird in der Google Admin-Konsole registriert. Laut Microsoft verlieren Teams-Rooms-Geräte ohne Pro-Lizenz den Zugriff auf die Pro-Verwaltungsfunktionen.",
    },
    {
      criterion: "Wenn die Hardware alt wird",
      croom: "Kein Hersteller legt ein Datum fest. Ersetze den Raspberry Pi durch einen anderen oder durch einen PC.",
      licensed: "Der Hersteller legt das Datum fest. Laut Google kann ein Gerät nach dem Enddatum seines Meet-Supports jederzeit ganz aufhören zu funktionieren. Laut Microsoft lassen sich manche zertifizierten Teams-Rooms-Geräte nicht auf Windows 11 aktualisieren und müssen ersetzt werden.",
    },
    {
      criterion: "Wenn der Hersteller weiterzieht",
      croom: "Die Räume laufen mit der Version weiter, die sie haben. Der Code bleibt öffentlich, und nichts in einem Raum meldet sich bei uns.",
      licensed: "Der Raum zieht mit. Zoom kündigte an, dass seine Controller-App auf einigen älteren Android-Geräten den Betrieb einstellt, sobald diese Version das Ende ihrer Lebensdauer erreicht, im Februar 2025.",
    },
    {
      criterion: "Was es kostet, ihn zu behalten",
      croom: "Nichts. Es gibt keine Gebühr pro Raum.",
      licensed: "Eine Gebühr für jeden Raum, jedes Jahr. Microsoft Teams Rooms Basic ist die Ausnahme: kostenlos, für eine begrenzte Zahl von Räumen.",
    },
  ],
  othersTitle: "Was weiter von anderen abhängt",
  othersLead: "Ehrlich gesagt: Der Raum gehört dir, ein Meeting nur auf einem eigenen Server mit Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk oder Element Call. Das braucht ein Croom-Raum weiterhin von anderen.",
  others: [
    { title: "Das Meeting selbst", body: "Ein Zoom-Meeting läuft auf den Servern von Zoom, ein Google-Meet-Meeting auf denen von Google. Croom tritt ihnen bei und ersetzt sie nicht. Ein Raum tritt auch Jitsi Meet auf einem Server bei, den du angibst: Hostest du diesen Server selbst, läuft das Meeting auf deinen eigenen Rechnern. Dieser Beitritt ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum. Ebenso tritt er BigBlueButton auf Servern bei, die du angibst; das ist an einer Simulation getestet und in Meetings auf einem echten Server in Containern, nie in einem echten Raum. Ebenso tritt er La Suite Meet auf Servern bei, die du angibst; das ist an einer Simulation getestet und in Anrufen auf einem echten Server in Containern, nie in einem echten Raum. Ebenso tritt er Nextcloud Talk auf Servern bei, die du angibst, als Gast; das ist an einer Simulation getestet und in Anrufen auf einem echten Server in Containern, in denen sonst niemand war, nie in einem echten Raum. Wenn dein Server keinen anderen nennt, nutzt die Talk-Seite den STUN-Server von Nextcloud GmbH, der die öffentliche Adresse des Raums sieht. Ebenso tritt er Element Call auf Servern bei, die du angibst, angemeldet mit dem eigenen Matrix-Konto des Raums oder als Gast, den seine Seite dort registriert; dieser Beitritt ist an einer Simulation getestet und wurde einmal in Containern über die eigene Seite von Element Call ausgeführt, allein im Meeting mit simulierter Kamera und simuliertem Mikrofon, nie in einem Meeting mit anderen." },
    { title: "Der Kalender", body: "Ein Raum liest Google Kalender, Microsoft 365 oder einen Kalender auf einem eigenen Server, der CalDAV spricht, etwa Nextcloud: Dann bleibt auch der Kalender auf deinen Rechnern. Das ist an einer Simulation und an Radicale und Nextcloud in Containern getestet, noch nicht in einem echten Raum. Er läuft auch ohne Kalender: Der Beitritt geht dann über einen Link oder eine Meeting-ID." },
    { title: "Die Regeln der Meeting-Dienste", body: "Um Zoom beizutreten, braucht ein Raum die Schlüssel einer Meeting-SDK-App von Zoom. Zoom prüft diese App, bevor sie Meetings beitreten darf, die andere Konten hosten." },
    { title: "KI-Dienste, wenn du einen gehosteten wählst", body: "Besprechungsnotizen können mit einem Modell in deinem eigenen Netzwerk laufen, und dann verlässt nichts das Netzwerk. Ein gehosteter Anbieter erhält den Ton oder die Worte jedes Meetings, für das er genutzt wird." },
    { title: "Updates", body: "Ein Raum sucht auf GitHub nach einer neueren Version von Croom. Mit Root-Zugang zum Raumcomputer kannst du stattdessen einen eigenen Git-Mirror angeben und Räume auf einer Version halten; das Türschild bezieht seine App dann aus einer Liste von Releases, die du bereitstellst, oder aktualisiert sich nicht. Ein Update braucht weiterhin den Python-Paketindex und den Download-Server von Playwright, oder eigene Mirrors davon. Ist die Quelle der Updates nicht erreichbar, läuft der Raum mit der Version weiter, die er hat." },
    { title: "Du", body: "Croom ist ein junges Projekt, ohne Firma dahinter und ohne Support-Hotline. Du installierst den Raum und kümmerst dich um ihn, oder du fragst jemanden, der es kann." },
  ],
  fitTitle: "Für Organisationen, die Vertrauliches schützen müssen",
  fitLead: "Öffentliche Verwaltungen, das Gesundheitswesen, die Finanzbranche, Anwaltskanzleien und Forschungslabore können einen Besprechungsraum oft nicht von der Cloud eines Herstellers abhängig machen oder Software betreiben, die niemand lesen darf. Genau dort passt Croom am besten.",
  fit: [
    { title: "Jede Zeile lässt sich prüfen", body: "Der Code ist öffentlich, unter der Lizenz Apache 2.0. Dein Sicherheitsteam kann alles lesen, ihn aus dem Quellcode bauen und die Version behalten, die es geprüft hat." },
    { title: "Es läuft dort, wo deine Daten schon sind", body: "Der Raum, seine Schlüssel und sein Dashboard laufen auf deiner eigenen Hardware und in deinem eigenen Netzwerk. Mit einem eigenen Server mit Jitsi Meet und Besprechungsnotizen auf einem eigenen Modell bleiben das Meeting und seine Notizen auf deinen Rechnern. Ein Meeting auf einem eigenen Server mit BigBlueButton, La Suite Meet, Nextcloud Talk oder Element Call bleibt ebenfalls auf deinen Rechnern, ohne Notizen." },
    { title: "Es sendet nichts an seine Macher", body: "Es gibt keine Croom-Server, kein Konto und keine Telemetrie von uns. Die Seite Datenschutz zeigt Zeile für Zeile, womit ein Raum spricht." },
    { title: "Nichts ändert sich, bevor du es sagst", body: "Ein Raum installiert eine neue Version nur, wenn jemand auf „Update“ drückt. Der Raumcomputer und der Raspberry Pi am Tisch kehren von selbst zur vorherigen Version zurück, wenn die neue nicht startet." },
  ],
  fitLimits: "Ehrlich gesagt, was noch fehlt: Croom hat keine Zertifizierung, wurde keinem unabhängigen Sicherheitsaudit unterzogen und nicht auf echter Hardware ausprobiert. Seine Seiten stehen in deinem lokalen Netzwerk offen, über unverschlüsseltes HTTP, außer für einen Bildschirm, der der eigenen Zertifizierungsstelle des Raums vertraut, und seine Updates kommen von GitHub, sofern du keinen eigenen Mirror angibst. Updates von einem Mirror sind an einer Simulation und an Forgejo in einem Container getestet, nicht in einer echten Organisation, und Commits werden noch nicht auf ihre Signatur geprüft.",
  whatIfTitle: "Wenn etwas schiefgeht",
  whatIf: [
    { q: "Die Internetverbindung fällt aus", a: "Die eigenen Seiten des Raums kommen vom Raumcomputer, in deinem Netzwerk. Tischbildschirm und Türschild lassen sich also weiterhin öffnen. Ein Zoom- oder Google-Meet-Meeting braucht das Internet, weil diese Dienste im Internet sind." },
    { q: "Das Dashboard ist ausgefallen", a: "Räume treten Meetings auch ohne Dashboard bei. Das Dashboard zeigt die Räume; es betreibt sie nicht." },
    { q: "Ein Raspberry Pi geht kaputt", a: "Kauf einen anderen oder nimm einen PC, und installiere den Raum neu, mit seiner Konfigurationsdatei und seinen Schlüsseln." },
    { q: "Ein Update geht schief", a: "Der Raumcomputer und der Raspberry Pi am Tisch kehren von selbst zu der Version zurück, die vorher lief, wenn die neue nicht startet." },
    { q: "Ein Meeting-Dienst ändert seinen Preis oder seine Bedingungen", a: "Der Raum ist kein Produkt dieses Dienstes. Er tritt Zoom und Google Meet bei sowie Jitsi Meet auf einem Server, den du angibst, und du kannst auf jedes davon verzichten, ohne den Raum zu ersetzen." },
    { q: "Das Croom-Projekt hört auf", a: "Nichts in einem Raum meldet sich bei uns, also hört auch nichts auf. Du behältst die Software und das Recht, sie zu ändern." },
  ],
  privacyLink: "Womit ein Raum spricht, Zeile für Zeile",
  costLink: "Was ein Besprechungsraum kostet",
  faq: [
    {
      q: "Was bedeutet digitale Souveränität für einen Besprechungsraum?",
      a: "Dass der Raum unter deiner Kontrolle steht: Er läuft auf Hardware, die dir gehört, in deinem Netzwerk, mit Software, die du lesen kannst. Und kein Hersteller kann ihn abschalten oder entscheiden, wann er zu alt ist. So ist Croom gebaut. Ein Meeting läuft weiterhin bei dem Meeting-Dienst, dem du beitrittst. Auf einem eigenen Server mit Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk oder Element Call gehört auch dieser Dienst dir.",
    },
    {
      q: "Bleiben meine Meetings mit Croom im eigenen Haus?",
      a: "Nur wenn das Meeting auf einem Server mit Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk oder Element Call läuft, den du selbst hostest. Ein Zoom-Meeting läuft auf den Servern von Zoom und ein Google-Meet-Meeting auf denen von Google, egal, was ihnen beitritt. Ein Raum tritt auch Jitsi Meet auf einem Server bei, den du angibst, und wenn dieser Server deiner ist, läuft das Meeting auf deinen eigenen Rechnern. Dieser Beitritt ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum. Dasselbe gilt für BigBlueButton auf einem eigenen Server, an einer Simulation getestet und in Meetings auf einem echten Server in Containern. Und für La Suite Meet und Nextcloud Talk auf einem eigenen Server, an einer Simulation getestet und in Anrufen auf einem echten Server in Containern. Und für Element Call auf einem eigenen Server: ein Beitritt, an einer Simulation getestet und einmal in Containern ausgeführt, allein im Meeting. In jedem Fall bleibt der Raum selbst im eigenen Haus: seine Software, seine Schlüssel, seine Einstellungen und sein Dashboard. Besprechungsnotizen folgen, wenn du sie einschaltest, den Diensten, die du wählst: Mit einem Modell in deinem eigenen Netzwerk bleiben auch sie im eigenen Haus. Eine Kopie der Notizen, die per E-Mail an die Person geht, die eine Buchung organisiert hat, landet dort, wo deren Postfach ist.",
    },
    {
      q: "Funktioniert ein Croom-Raum ohne Internet?",
      a: "Seine eigenen Seiten ja, in deinem Netzwerk: Tischbildschirm und Türschild lassen sich weiterhin öffnen. Ein Zoom- oder Google-Meet-Meeting nicht, weil diese Dienste im Internet sind. Ein Meeting auf einem Server mit Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk oder Element Call in deinem eigenen Netzwerk wurde ohne Internet nicht ausprobiert.",
    },
    {
      q: "Sendet Croom Daten an seine Macher?",
      a: "Nein. Es gibt keine Croom-Server, kein Konto und keine Telemetrie von uns. Ein Raum spricht mit den Meeting-Diensten, mit seinem Kalender, mit deinem eigenen Dashboard und, für Updates, mit GitHub oder dem Mirror, den du angibst, außerdem mit dem Spracherkennungsdienst und dem Sprachmodell, die du gewählt hast, wenn du Besprechungsnotizen einschaltest. Und mit dem Mail-Relay, das du angibst, wenn jemand am Tisch darum bittet, die Notizen per E-Mail zu schicken, und mit dem Ordner oder Webhook, den du angibst, wenn jemand darum bittet, sie dorthin zu schicken.",
    },
    {
      q: "Eignet sich Croom für regulierte Branchen und vertrauliche Arbeit?",
      a: "Es erfüllt, was sie zuerst verlangen: Code, den jeder prüfen kann, einen Raum und ein Dashboard auf deinen eigenen Rechnern und nichts, was an seine Macher geht. Es hat keine Zertifizierung, wurde keinem unabhängigen Sicherheitsaudit unterzogen und nicht auf echter Hardware ausprobiert, also prüfe es wie jede Software, die du selbst betreibst. Ein Meeting über Zoom, Google Meet oder Teams läuft weiterhin auf den Servern dieser Unternehmen.",
    },
    {
      q: "Was passiert mit einem lizenzierten Raum, wenn die Lizenz endet?",
      a: "Das hängt vom Hersteller ab. Auf Googles Hilfeseite steht, dass Meet-Hardware, deren Lizenzen nicht verlängert werden, keinen Meetings beitreten kann. Ein Croom-Raum hat keine Lizenz, also gibt es nichts, das enden könnte.",
    },
  ],
  meta: {
    title: "Digitale Souveränität für Besprechungsräume | Croom",
    description: "Ein Croom-Raum läuft auf Hardware, die dir gehört: ohne Lizenz zum Verlängern, ohne Hersteller-Cloud, ohne Konto. Was in deiner Hand bleibt und was nicht.",
  },
  sharePoints: [
    "Open Source, jede Zeile lässt sich prüfen",
    "Auf deinen eigenen Rechnern, ohne Hersteller-Cloud und Konto",
    "Keine Lizenz, die dir jemand entziehen kann",
    "Besprechungen können auf deinem eigenen Server bleiben",
  ],
};

export default COPY;
