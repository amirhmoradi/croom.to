import type { Comparison } from "./types";

// German comparison pages (de), informal "du" throughout.
// Plain text only: no links, no HTML, no markdown.
// A faithful translation of lib/compare/en.ts: nothing added, nothing softened.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

export const COMPARISONS_DE: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom vs. Zoom Rooms: Zoom Rooms lizenzieren oder den Raum auf einem Raspberry Pi bauen?",
    metaTitle: "Croom vs. Zoom Rooms: Open-Source-Alternative im Vergleich",
    description:
      "Zoom Rooms wird pro Raum lizenziert und tritt Zoom, Teams, Meet und Webex bei. Croom ist kostenlos, läuft auf dem Raspberry Pi und tritt Zoom und Meet bei.",
    intro:
      "Zoom Rooms ist Zooms eigene Software für Konferenzräume. Sie wird pro Raum lizenziert und läuft auf Zoom-Rooms-Appliances oder auf einem Windows- oder Mac-Computer. Croom ist kostenlose Open-Source-Software, die aus einem Raspberry Pi ein Raumsystem für Zoom und Google Meet macht. Beide decken denselben Bedarf, in sehr unterschiedlichen Größenordnungen.",
    verdict:
      "Wenn deine Organisation ganz auf Zoom setzt und ein kommerzielles Produkt mit zertifizierter Hardware will, das auch Meetings in Teams, Google Meet und Webex erreicht, ist Zoom Rooms die sicherere Wahl. Croom passt zu einem kleinen Team mit Google Workspace, das sich zutraut, Software auf einem Raspberry Pi zu installieren, und keine Lizenz pro Raum will. Croom ist ein junges Projekt ohne Hersteller-Support, und für Zoom-Meetings, die andere Konten hosten, muss zuerst deine eigene Meeting-SDK-App von Zoom freigegeben werden.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi hinter dem Fernseher installierst.",
        other: "Zooms Raumsoftware, die auf einer Zoom-Rooms-Appliance oder auf einem Windows- oder Mac-Computer läuft, mit einem Controller.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Konto, keine Gebühr.",
        other: "Eine Zoom-Rooms-Lizenz für jeden Raum, monatlich oder jährlich abgerechnet. Zoom bietet eine 30-tägige Testphase an.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) oder Pi 5, jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "Eine Zoom-Rooms-Appliance, ein iPad oder ein Computer mit macOS oder Windows. Zoom führt zertifizierte Hardware auf, die mit großen Herstellern getestet wurde.",
      },
      {
        criterion: "Zoom-Meetings",
        croom: "Beitritt über Zooms Meeting SDK. Meetings über dein eigenes Zoom-Konto funktionieren. Für Meetings, die ein anderes Konto hostet, muss deine eigene Meeting-SDK-App von Zooms Prüfung freigegeben sein.",
        other: "Zooms eigene Raumsoftware. Die Einrichtungsanleitung nennt als Voraussetzungen eine Zoom-Rooms-Lizenz, ein unterstütztes Gerät und eine Admin-Rolle.",
        edge: "other",
      },
      {
        criterion: "Google-Meet-Meetings",
        croom: "Der Raum tritt angemeldet als sein eigener Google-Workspace-Nutzer bei, mit Stummschalten, Kamera, Untertiteln, Layout, Chat und Host-Aktionen vom Tisch aus.",
        other: "Beitritt über Zooms Interoperabilitätseinstellung. Laut Zooms Artikel funktioniert das mit einer einzelnen Kamera, einem einzelnen Mikrofon und einem einzelnen Lautsprecher, nur auf dem ersten Display.",
      },
      {
        criterion: "Meetings in Microsoft Teams und Webex",
        croom: "Nicht unterstützt. Stattdessen leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Der Zoom-Rooms-Tarif führt den Beitritt zu Teams- und Webex-Meetings auf. Der Funktionsartikel nennt für beide SIP und Telefon, und für Teams den Webclient.",
        edge: "other",
      },
      {
        criterion: "Kalender",
        croom: "Nur Google Kalender, über einen Ressourcenkalender in Google Workspace.",
        other: "Microsoft 365, Exchange, Google Kalender und Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Türschild und Buchung",
        croom: "Eine Türschild-Seite mit „Use now“ und „Book“ direkt am Schild, und Buchen vom Tischbildschirm aus.",
        other: "Planungsanzeigen (Scheduling Displays), im Rooms-Tarif in unbegrenzter Zahl aufgeführt, dazu Arbeitsplatzreservierung und ein Kiosk-Modus.",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk über unverschlüsseltes HTTP offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN.",
        other: "Zentrale Raumverwaltung in Zooms Webportal, für Admins, deren Rolle Zoom Rooms einschließt, mit Fernüberwachung, Updates und Auswertungen.",
        edge: "other",
      },
      {
        criterion: "Zertifizierung und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie.",
        other: "Ein kommerzielles Produkt von Zoom mit einem Programm für zertifizierte Hardware.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "Räume werden im Zoom-Webportal hinzugefügt und verwaltet, unter deinem Zoom-Konto.",
      },
    ],
    body: [
      { type: "h2", text: "Was das jeweils ist" },
      {
        type: "p",
        text: "Zoom Rooms ist Software von Zoom, die Bildschirm, Kamera und Controller eines Besprechungsraums betreibt. Laut Zooms Einrichtungsanleitung braucht jeder Raum eine Zoom-Rooms-Appliance, ein iPad oder einen Computer mit macOS oder Windows, dazu einen Controller, sofern der Bildschirm kein Touch-Gerät ist. Räume werden im Zoom-Webportal hinzugefügt und verwaltet. Croom ist ein Open-Source-Agent für einen Raspberry Pi hinter dem Fernseher. Er zeigt zwischen den Meetings einen Bildschirmschoner, liest den Google-Kalender des Raums und tritt bei, wenn jemand auf dem Tischbildschirm „Join now“ (Jetzt beitreten) drückt. Es gibt keine Croom-Cloud und kein Konto.",
      },
      { type: "h2", text: "Die echten Unterschiede" },
      {
        type: "p",
        text: "Der erste ist die Reichweite. Der Zoom-Rooms-Tarif führt neben Zooms eigenen Meetings den Beitritt zu Meetings in Microsoft Teams, Google Meet und Webex auf, dazu die Kalenderintegration mit Microsoft 365, Exchange und Google. Croom tritt nur Zoom und Google Meet bei und liest nur Google Kalender, braucht also Google Workspace. Für ein Meeting in Teams oder Webex übergibt Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
      },
      {
        type: "p",
        text: "Der zweite ist, wie der Beitritt zu Zoom selbst abläuft. Croom nutzt Zooms Meeting SDK. Meetings über dein eigenes Zoom-Konto funktionieren. Meetings, die ein anderes Konto hostet, brauchen deine eigene Meeting-SDK-App, freigegeben von Zooms Prüfung, einen kostenlosen Zoom-Nutzer pro Raum und eine Server-to-Server-App, und dieser Weg ist noch nicht an einem echten, von außen gehosteten Meeting geprüft. Ehrlich gesagt: Wenn die meisten deiner Zoom-Meetings von Kunden oder Partnern gehostet werden, ist das heute ein echtes Hindernis.",
      },
      {
        type: "p",
        text: "Der dritte ist die Reife. Zoom Rooms ist ein kommerzielles Produkt mit zertifizierter Hardware und zentraler Verwaltung. Croom ist ein junges Projekt. Seine Raumseiten stehen im lokalen Netzwerk über unverschlüsseltes HTTP offen, nur „Settings“ liegt hinter einer PIN, und seine Fernsehersteuerung wurde bisher an simulierten Fernsehern getestet.",
      },
      { type: "h2", text: "Welche Art von Kosten jeweils anfällt" },
      {
        type: "p",
        text: "Zoom Rooms braucht für jeden Raum eine Lizenz, monatlich oder jährlich abgerechnet, zusätzlich zur Hardware des Raums. Croom hat keine Lizenzgebühr. Du kaufst den Raspberry Pi, eine USB-Kamera und Freisprecheinrichtung, einen Bildschirm und, wenn du sie willst, ein Touch-Display für den Tisch und ein Panel für die Tür. Du zahlst außerdem mit Zeit: Du installierst es, du aktualisierst es, und du reparierst es, wenn es kaputtgeht.",
      },
      { type: "h2", text: "Wer was wählen sollte" },
      {
        type: "p",
        text: "Wähle Zoom Rooms, wenn der Raum für jeden funktionieren muss, der hereinkommt, auf jeder großen Plattform, mit einem Hersteller dahinter. Wähle Croom, wenn du ein paar Räume hast, Google Workspace, Meetings überwiegend über dein eigenes Zoom-Konto oder in Meet, und jemanden im Team, der mit einem Raspberry Pi und einer Kommandozeile vertraut ist.",
      },
    ],
    chooseOther: [
      "Deine Meetings werden oft von anderen Organisationen in Zoom, Teams oder Webex gehostet, und der Raum muss ihnen aus der Kalendereinladung heraus beitreten.",
      "Deine Raumkalender liegen in Microsoft 365 oder Exchange.",
      "Du willst zertifizierte Hardware, einen Hersteller hinter dem Produkt und zentrale Verwaltung für viele Räume.",
      "Deine Sicherheitsrichtlinie erlaubt keine Raumsteuerung, die über unverschlüsseltes HTTP ohne Anmeldung bereitgestellt wird.",
      "Niemand im Team möchte Software auf einem Raspberry Pi installieren und pflegen.",
    ],
    chooseCroom: [
      "Du arbeitest mit Google Workspace, und deine Meetings laufen in Google Meet oder über dein eigenes Zoom-Konto.",
      "Du willst keine Lizenz pro Raum und kein Herstellerkonto für das Raumsystem.",
      "Du willst die Software, die deinen Raum betreibt, lesen und ändern können. Sie steht unter der Apache License 2.0.",
      "Du willst einen Tischbildschirm, ein Türschild und einen Bildschirmschoner für den Fernseher aus einem kleinen System, auf Hardware, die du auswählst.",
      "Deine Räume sind in einem Netzwerk, dem du vertraust, und jemand im Team hat Freude an dieser Art von Einrichtung.",
    ],
    faq: [
      {
        q: "Ist ein Croom-Raum ein Zoom Room?",
        a: "Nein. Croom tritt Zoom-Meetings über Zooms Meeting SDK bei. Es ist keine Zoom-Rooms-Software, es nutzt keine Zoom-Rooms-Lizenz, und es ist nicht von Zoom zertifiziert.",
      },
      {
        q: "Kann Croom einem Zoom-Meeting beitreten, das ein anderes Unternehmen hostet?",
        a: "Nicht ohne Vorarbeit. Meetings über dein eigenes Zoom-Konto funktionieren. Für Meetings, die ein anderes Konto hostet, braucht deine Organisation ihre eigene Meeting-SDK-App, freigegeben von Zooms Prüfung (sie kann ungelistet bleiben), einen kostenlosen Zoom-Nutzer pro Raum und eine Server-to-Server-App. Dieser Weg ist noch nicht an einem echten, von außen gehosteten Meeting geprüft.",
      },
      {
        q: "Braucht Zoom Rooms für jeden Raum eine Lizenz?",
        a: "Laut Zooms Einrichtungsanleitung muss dein Konto Zoom-Rooms-Lizenzen oder eine kostenlose 30-tägige Testphase enthalten, um einen vollständigen Zoom Room bereitzustellen. Die Produktseite zeigt den Tarif als pro Raum abgerechnet, monatlich oder jährlich.",
      },
      {
        q: "Kann Zoom Rooms auf einem Raspberry Pi laufen?",
        a: "Zooms Seiten zu den Anforderungen empfehlen für den Raumcomputer Windows 11, macOS 12 oder neuer oder Android-basierte Appliances. Die Seiten, die wir gelesen haben, erwähnen den Raspberry Pi nicht. Croom ist dafür gebaut.",
      },
    ],
    sources: [
      { label: "Zoom Rooms: Produktseite und Tarif", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Zoom Support: Erste Schritte mit Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Zoom Support: Systemanforderungen für Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Zoom Support: Funktionen von Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Zoom Support: Einem Drittanbieter-Meeting aus einem Zoom Room beitreten",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Zoom Support: Interoperabilität von Zoom Rooms mit Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom vs. Google Meet-Hardware: Brauchst du eine Meet-Hardware-Lizenz, um Google Meet auf den Fernseher im Raum zu bringen?",
    metaTitle: "Croom vs. Google Meet-Hardware: ein fairer Vergleich",
    description:
      "Google Meet-Hardware braucht ein Partnergerät plus Jahreslizenz je Gerät. Croom läuft ohne Gebühr auf dem Raspberry Pi. Beide brauchen Google Workspace.",
    intro:
      "Google Meet-Hardware ist Googles Raumsystem: Geräte von Partnern wie Asus, Logitech, Neat und HP Poly, jedes mit einer Meet-Hardware-Lizenz. Croom ist kostenlose Open-Source-Software, die Google Meet und Zoom von einem Raspberry Pi aus auf einen Fernseher bringt. Beide richten sich an Organisationen mit Google Workspace.",
    verdict:
      "Google Meet-Hardware ist Googles eigener Weg, Meet in einem Raum zu betreiben. Sie wird über die Google Admin-Konsole verwaltet und tritt auch Meetings in Zoom, Webex und Teams bei. Croom kommt ohne die Gerätelizenz und die Partner-Hardware aus, ist aber ein junges Projekt, das du selbst installierst und pflegst, ohne Hersteller-Support. Wenn du mehr als eine Handvoll Räume hast oder niemanden, der sich um sie kümmert, passt Meet-Hardware besser.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi hinter dem Fernseher installierst.",
        other: "Raumgeräte von Googles Hardware-Partnern, auf denen Google Meet läuft, jedes mit einer Lizenz von Google.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Konto, keine Gebühr.",
        other: "Eine Meet-Hardware-Lizenz für jedes Gerät, verkauft mit einer Laufzeit von einem Jahr, zusätzlich zum Google-Workspace-Abo.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) oder Pi 5, jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "Mit Google Meet kompatible Geräte von den Partnern, die Google nennt: Asus, Logitech, Neat und HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Erforderlich: ein Ressourcenkalender für den Raum und ein Google-Workspace-Nutzer für jeden Raum.",
        other: "Erforderlich. Lizenzen werden in der Google Admin-Konsole zugewiesen, und die Geräte werden dort verwaltet.",
      },
      {
        criterion: "Wie der Raum Google Meet beitritt",
        croom: "Angemeldet als eigener Google-Workspace-Nutzer des Raums, aus einem dauerhaften Browserprofil, nach einer einmaligen Anmeldung.",
        other: "Als registriertes Meet-Hardware-Gerät, dem in der Admin-Konsole ein Kalender zugewiesen ist.",
      },
      {
        criterion: "Zoom-Meetings",
        croom: "Beitritt über Zooms Meeting SDK. Meetings über dein eigenes Zoom-Konto funktionieren. Für Meetings, die ein anderes Konto hostet, muss deine eigene Meeting-SDK-App von Zooms Prüfung freigegeben sein.",
        other: "Eingebaute Interoperabilität, standardmäßig eingeschaltet, ohne zusätzliche Kosten. Untertitel, das Senden von Chatnachrichten und zwei Bildschirme werden bei diesen Meetings nicht unterstützt.",
        edge: "other",
      },
      {
        criterion: "Meetings in Microsoft Teams und Webex",
        croom: "Nicht unterstützt. Stattdessen leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Eingebaute Interoperabilität für Webex und Teams, standardmäßig eingeschaltet. Das Präsentieren über HDMI ist für Teams-Meetings als nicht unterstützt aufgeführt.",
        edge: "other",
      },
      {
        criterion: "Kalender und Buchung",
        croom: "Google Kalender. Der Raum bucht, storniert und beendet Meetings von seinen Bildschirmen aus und behält eine lokale Kopie für den Fall, dass Google nicht erreichbar ist.",
        other: "Google Kalender. Jedem Gerät wird ein Kalender zugewiesen, und die Leute planen Meetings über Kalender und treten ihnen darüber bei.",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk über unverschlüsseltes HTTP offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN.",
        other: "Geräte werden über die Google Admin-Konsole registriert, lizenziert und verwaltet.",
        edge: "other",
      },
      {
        criterion: "Zertifizierung und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie.",
        other: "Ein kommerzielles Google-Workspace-Produkt, auf Geräten der von Google genannten Hardware-Partner.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "Was das jeweils ist" },
      {
        type: "p",
        text: "Google beschreibt Meet-Hardware als Geräte für Besprechungsräume von seinen Partnern, die Google Meet in Räume jeder Größe bringen. Es gibt die Geräte als Kits, Videobars und Boards. Jedes wird in deinem Google Workspace registriert, bekommt in der Google Admin-Konsole eine Lizenz und einen Kalender, und dann treten die Leute von dort aus über Kalender Meetings bei. Croom ist ein Open-Source-Agent für einen Raspberry Pi hinter dem Fernseher. Er liest den Google-Kalender des Raums mit einem Dienstkonto, zeigt zwischen den Meetings einen Bildschirmschoner und tritt bei, wenn jemand auf dem Tischbildschirm „Join now“ (Jetzt beitreten) drückt.",
      },
      { type: "h2", text: "Die echten Unterschiede" },
      {
        type: "p",
        text: "Beide brauchen Google Workspace. Der Unterschied liegt darin, wie der Raum in ein Meeting kommt. Ein Meet-Hardware-Gerät ist ein lizenziertes Google-Gerät. Croom hat keinen solchen Status: Meet weist automatisierte Gäste ab, deshalb tritt jeder Croom-Raum angemeldet als sein eigener Google-Workspace-Nutzer bei, aus einem Browserprofil, das einmal am Fernseher angemeldet wird.",
      },
      {
        type: "p",
        text: "Meet-Hardware reicht außerdem weiter. Laut Googles Hilfeseiten treten die Geräte Meetings in Zoom, Webex und Microsoft Teams über eine eingebaute Interoperabilität bei, die standardmäßig eingeschaltet ist; bei diesen Meetings fehlen einige Funktionen. Croom tritt nur Zoom und Google Meet bei. Teams und Webex werden nicht unterstützt; stattdessen leiht Laptop mode den Raum an einen Laptop. Bei Zoom funktionieren Meetings über dein eigenes Konto, aber für Meetings, die ein anderes Konto hostet, muss deine eigene Meeting-SDK-App Zooms Prüfung bestehen.",
      },
      {
        type: "p",
        text: "Ehrlich gesagt: Croom ist ein junges Projekt. Seine Raumseiten stehen im lokalen Netzwerk über unverschlüsseltes HTTP offen, nur „Settings“ liegt hinter einer PIN. Es gibt keinen Hersteller-Support, keine Zertifizierung und keine Garantie, und seine Fernsehersteuerung wurde bisher an simulierten Fernsehern getestet.",
      },
      { type: "h2", text: "Welche Art von Kosten jeweils anfällt" },
      {
        type: "p",
        text: "Meet-Hardware heißt: ein Gerät von einem Partner kaufen und dazu eine Meet-Hardware-Lizenz. Laut Google wird die Lizenz mit einer Laufzeit von einem Jahr verkauft, zusätzlich zu deinem Google-Workspace-Abo; eine kleine Anzahl lässt sich direkt in der Admin-Konsole kaufen, größere Mengen über einen Reseller. Croom hat keine Lizenzgebühr. Du kaufst den Raspberry Pi, eine USB-Kamera und Freisprecheinrichtung und einen Bildschirm, und du gibst jedem Raum einen Google-Workspace-Nutzer. Du zahlst außerdem mit Zeit: Du installierst, aktualisierst und reparierst es selbst.",
      },
      { type: "h2", text: "Wer was wählen sollte" },
      {
        type: "p",
        text: "Wähle Meet-Hardware, wenn die Räume zentral verwaltet werden müssen, jeder Plattform beitreten sollen, die in der Einladung steht, und es die Aufgabe von jemand anderem sein soll, sie am Laufen zu halten. Wähle Croom, wenn du ein paar Räume in einem Netzwerk hast, dem du vertraust, dich in Google Meet oder über dein eigenes Zoom-Konto triffst und jemanden hast, der mit einem Raspberry Pi vertraut ist.",
      },
    ],
    chooseOther: [
      "Du willst Googles eigenes Raumprodukt, registriert und verwaltet in der Google Admin-Konsole.",
      "Der Raum muss Meetings in Teams oder Webex beitreten, oder Zoom-Meetings, die andere Organisationen hosten.",
      "Du hast viele Räume und willst eine Konsole für alle.",
      "Deine Sicherheitsrichtlinie erlaubt keine Raumsteuerung, die über unverschlüsseltes HTTP ohne Anmeldung bereitgestellt wird.",
      "Du kaufst lieber ein fertiges Gerät, als eines zusammenzubauen und zu pflegen.",
    ],
    chooseCroom: [
      "Du hast ein paar Räume und willst keine Jahreslizenz für jedes Gerät.",
      "Du willst einen Raspberry Pi und eine USB-Kamera und Freisprecheinrichtung nutzen, die du schon hast oder frei wählen kannst.",
      "Du willst, dass der Raum Meetings von einem Tischbildschirm und einem Türschild aus bucht, storniert und beendet, mit einer lokalen Kopie des Kalenders.",
      "Du triffst dich auch über dein eigenes Zoom-Konto und willst, dass derselbe Raum beidem beitritt.",
      "Du willst Open-Source-Software ohne Herstellerkonto und bist bereit, dich darum zu kümmern.",
    ],
    faq: [
      {
        q: "Braucht Google Meet-Hardware eine Lizenz?",
        a: "Ja. Laut Googles Hilfe musst du für jedes Gerät eine Meet-Hardware-Lizenz kaufen und zuweisen; die Lizenzen werden mit einer Laufzeit von einem Jahr verkauft und sind zusätzlich zu deinem Google-Workspace-Abo erforderlich.",
      },
      {
        q: "Kann Meet-Hardware Meetings in Zoom oder Teams beitreten?",
        a: "Laut Googles Hilfe können Meet-Hardware-Geräte Meetings in Webex, Zoom und Microsoft Teams ohne zusätzliche Kosten beitreten, und das ist standardmäßig eingeschaltet. Die Hilfe führt Funktionen auf, die bei diesen Meetings nicht unterstützt werden, zum Beispiel Untertitel und das Senden von Chatnachrichten.",
      },
      {
        q: "Funktioniert Croom ohne Google Workspace?",
        a: "Nein. Croom liest für den Raum einen Ressourcenkalender in Google Workspace, und jeder Raum tritt Google Meet als sein eigener Google-Workspace-Nutzer bei. Microsoft-365-Kalender werden nicht unterstützt.",
      },
      {
        q: "Ist Croom ein offizielles Google-Meet-Gerät?",
        a: "Nein. Croom ist ein unabhängiges Open-Source-Projekt. Es ist keine Meet-Hardware, es ist nicht von Google zertifiziert, und es hat weder Hersteller-Support noch Garantie.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet-Hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Google Workspace-Hilfe: Einführung in Meet-Hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Google Workspace-Hilfe: Meet-Hardware-Lizenzen kaufen",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Google Workspace-Hilfe: FAQ zur Interoperabilität von Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Google Workspace-Hilfe: Meet-Hardware den Beitritt zu Videokonferenzdiensten von Drittanbietern erlauben",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom vs. Microsoft Teams Rooms: Kann ein Open-Source-Raumsystem einen Teams Room ersetzen?",
    metaTitle: "Croom vs. Microsoft Teams Rooms: ein ehrlicher Vergleich",
    description:
      "Teams Rooms läuft auf zertifizierten Geräten mit Basic- oder Pro-Lizenz und tritt Teams, Zoom, Webex und Meet bei. Croom ist gratis, jedoch ohne Teams.",
    intro:
      "Microsoft Teams Rooms ist Microsofts Raumsystem für Teams-Meetings. Es läuft auf zertifizierten Windows- oder Android-Geräten mit einer Teams-Rooms-Lizenz. Croom ist kostenlose Open-Source-Software für einen Raspberry Pi, die Zoom und Google Meet beitritt. Die kurze Antwort: Wenn deine Meetings in Teams stattfinden, kann Croom einen Teams Room heute nicht ersetzen.",
    verdict:
      "Für eine Organisation mit Microsoft 365 ist Teams Rooms das richtige Werkzeug. Es tritt Teams-Meetings nativ bei, liest Exchange-Raumkalender und kann Meetings in Zoom, Webex und Google Meet als Gast beitreten. Croom unterstützt weder Teams noch Microsoft-365-Kalender. Croom ist nur dort sinnvoll, wo die Organisation mit Google Workspace arbeitet, sich in Zoom oder Meet trifft und bereit ist, ein junges Open-Source-Projekt selbst zu pflegen.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi hinter dem Fernseher installierst.",
        other: "Microsofts Raumsoftware für Teams, auf einem Windows-Rechenmodul mit Touch-Konsole, einem Android-Gerät oder einem Surface Hub.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Konto, keine Gebühr.",
        other: "Jedes gemeinsam genutzte Meeting-Gerät braucht eine Teams-Rooms-Lizenz. Basic gibt es ohne zusätzliche Kosten mit einem zertifizierten System, für bis zu 25 Räume. Pro ist eine kostenpflichtige Lizenz pro Raum, jährlich bezahlt.",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) oder Pi 5, jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "Zertifizierte Teams-Rooms-Systeme und Peripheriegeräte von Microsofts Gerätepartnern. Microsoft veröffentlicht die Liste.",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Nicht unterstützt. Stattdessen leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Nativ: Beitritt mit einem Tippen (One-Touch Join), Beitritt aus der Nähe (Proximity Join) und Beitritt per Meeting-ID.",
        edge: "other",
      },
      {
        criterion: "Zoom-Meetings",
        croom: "Beitritt über Zooms Meeting SDK. Meetings über dein eigenes Zoom-Konto funktionieren. Für Meetings, die ein anderes Konto hostet, muss deine eigene Meeting-SDK-App von Zooms Prüfung freigegeben sein.",
        other: "Direct Guest Join mit Basic oder Pro, mit bis zu 720p auf einem Display, oder SIP-Beitritt mit Pro und einem kostenpflichtigen SIP-Wählplan.",
      },
      {
        criterion: "Google-Meet-Meetings",
        croom: "Der Raum tritt angemeldet als sein eigener Google-Workspace-Nutzer bei, mit Stummschalten, Kamera, Untertiteln, Layout, Chat und Host-Aktionen vom Tisch aus.",
        other: "Direct Guest Join aus dem Kalender oder per Meeting-ID, oder SIP-Beitritt mit Pro und einem kostenpflichtigen SIP-Wählplan.",
      },
      {
        criterion: "Webex-Meetings",
        croom: "Nicht unterstützt.",
        other: "Direct Guest Join aus dem Kalender, oder SIP-Beitritt mit Pro und einem kostenpflichtigen SIP-Wählplan.",
        edge: "other",
      },
      {
        criterion: "Kalender",
        croom: "Nur Google Kalender, über einen Ressourcenkalender in Google Workspace. Microsoft-365-Kalender werden nicht unterstützt.",
        other: "Ein Raumpostfach in Exchange Online am Ressourcenkonto des Raums. Exchange Server braucht eine Hybridkonfiguration.",
      },
      {
        criterion: "Verwaltung und Sicherheit",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk über unverschlüsseltes HTTP offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN.",
        other: "Teams Admin Center und Pro Management Portal. Secure Boot und Assigned Access mit beiden Lizenzen; Fernkonfiguration, Auswertungen und Conditional Access mit Pro.",
        edge: "other",
      },
      {
        criterion: "Zertifizierung und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie.",
        other: "Microsofts Teams Devices Certification Program deckt Design und Leistung der Hardware ab, einschließlich Sicherheit sowie Audio- und Videoqualität.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "Das Gerät meldet sich mit seinem Ressourcenkonto bei Microsoft 365 an und braucht Netzwerkzugang zu Microsofts Diensten.",
      },
    ],
    body: [
      { type: "h2", text: "Was das jeweils ist" },
      {
        type: "p",
        text: "Microsoft Teams Rooms ist die Teams-App für einen gemeinsam genutzten Raum. Microsoft definiert ein Teams-Rooms-System als ein Windows-Rechenmodul mit Touch-Konsole, ein Android-Gerät mit Konsole oder einen Surface Hub. Jedes Gerät meldet sich mit einem Ressourcenkonto an, das ein Exchange-Postfach hat; dieses Postfach laden die Leute auch ein, um den Raum zu buchen. Croom ist ein Open-Source-Agent für einen Raspberry Pi hinter dem Fernseher. Er liest den Google-Kalender des Raums, zeigt zwischen den Meetings einen Bildschirmschoner und tritt einem Meeting in Zoom oder Google Meet bei, wenn jemand auf dem Tischbildschirm „Join now“ (Jetzt beitreten) drückt.",
      },
      { type: "h2", text: "Die echten Unterschiede" },
      {
        type: "p",
        text: "Die beiden leben in verschiedenen Welten. Teams Rooms gehört zu Microsoft 365: Teams-Meetings, Exchange-Kalender, das Teams Admin Center. Croom gehört zu Google Workspace: Google Kalender und Google Meet, dazu Zoom. Croom tritt Teams-Meetings nicht bei und liest keine Microsoft-365-Kalender. Sein Behelf ist Laptop mode, der Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch leiht und für diese Zeit den Kalender des Raums blockiert.",
      },
      {
        type: "p",
        text: "Teams Rooms überschreitet außerdem Plattformgrenzen. Microsofts Dokumentation beschreibt Direct Guest Join für Meetings in Webex, Zoom und Google Meet, mit bis zu 720p auf einem Display, und einen SIP-Weg mit der Pro-Lizenz. Croom tritt Zoom über Zooms Meeting SDK bei, und für Meetings, die ein anderes Zoom-Konto hostet, muss deine eigene Meeting-SDK-App Zooms Prüfung bestehen.",
      },
      {
        type: "p",
        text: "Ehrlich gesagt, zum Rest: Croom ist ein junges Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Seine Raumseiten stehen im lokalen Netzwerk über unverschlüsseltes HTTP offen, nur „Settings“ liegt hinter einer PIN, und seine Fernsehersteuerung wurde bisher an simulierten Fernsehern getestet.",
      },
      { type: "h2", text: "Welche Art von Kosten jeweils anfällt" },
      {
        type: "p",
        text: "Teams Rooms heißt: ein zertifiziertes System kaufen und ihm eine Teams-Rooms-Lizenz zuweisen. Laut Microsoft gibt es Basic ohne zusätzliche Kosten für bis zu 25 Räume, und Pro ist eine kostenpflichtige Lizenz pro Raum, die Funktionen wie zwei Bildschirme, Fernverwaltung und Geräteauswertungen hinzufügt. Croom hat keine Lizenzgebühr. Du kaufst den Raspberry Pi, eine USB-Kamera und Freisprecheinrichtung und einen Bildschirm, du brauchst Google Workspace, und du investierst deine eigene Zeit in Installation und Pflege.",
      },
      { type: "h2", text: "Wer was wählen sollte" },
      {
        type: "p",
        text: "Wenn deine Organisation Microsoft 365 nutzt und sich in Teams trifft, wähle Teams Rooms. Croom ist dort keine Alternative. Wenn du mit Google Workspace arbeitest, dich in Google Meet oder über dein eigenes Zoom-Konto triffst und nur hin und wieder eine Teams-Einladung bekommst, kann Croom mit Laptop mode einen kleinen Raum abdecken.",
      },
    ],
    chooseOther: [
      "Deine Organisation trifft sich in Microsoft Teams. Croom tritt Teams-Meetings nicht bei.",
      "Deine Raumkalender liegen in Exchange oder Microsoft 365. Croom liest nur Google Kalender.",
      "Du willst zertifizierte Hardware und zentrale Verwaltung, mit Conditional Access und Geräteauswertungen in der Pro-Lizenz.",
      "Du hast bis zu 25 Räume, und die Basic-Lizenz deckt ohne zusätzliche Lizenzkosten ab, was du brauchst.",
      "Der Raum muss auch Webex-Meetings beitreten, oder Zoom-Meetings, die andere Organisationen hosten.",
    ],
    chooseCroom: [
      "Deine Organisation arbeitet mit Google Workspace und trifft sich in Google Meet oder über dein eigenes Zoom-Konto.",
      "Teams-Einladungen sind selten, und es ist für sie akzeptabel, über Laptop mode einen Laptop an den Raum anzuschließen.",
      "Du willst einen Raspberry Pi und eine USB-Kamera und Freisprecheinrichtung deiner Wahl nutzen, ohne Raumlizenz.",
      "Du willst Open-Source-Software, die du lesen und ändern kannst, und bist bereit, sie selbst zu pflegen.",
    ],
    faq: [
      {
        q: "Kann Croom einem Meeting in Microsoft Teams beitreten?",
        a: "Nein. Teams wird nicht unterstützt. Für ein Teams-Meeting leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch und blockiert für diese Zeit den Kalender des Raums.",
      },
      {
        q: "Ist Teams Rooms Basic kostenlos?",
        a: "Laut Microsoft bietet Teams Rooms Basic grundlegende Meeting-Funktionen ohne zusätzliche Kosten für Organisationen, die ein zertifiziertes Teams-Rooms-System kaufen, und es können bis zu 25 Basic-Lizenzen zugewiesen werden. Darüber hinaus oder für die Pro-Funktionen wird eine Lizenz für Teams Rooms Pro gebraucht.",
      },
      {
        q: "Kann ein Teams Room Meetings in Zoom oder Google Meet beitreten?",
        a: "Ja, laut Microsofts Dokumentation. Direct Guest Join deckt Webex, Zoom und Google Meet ab, mit Grenzen wie 720p-Video, einem Display und keiner Inhaltsfreigabe über HDMI. Ein SIP-Weg ist mit der Pro-Lizenz und einem kostenpflichtigen SIP-Wählplan verfügbar.",
      },
      {
        q: "Funktioniert Croom mit Microsoft-365-Kalendern?",
        a: "Nein. Croom liest einen Ressourcenkalender in Google Workspace. Unterstützung für Microsoft-365-Kalender gibt es heute nicht.",
      },
    ],
    sources: [
      {
        label: "Microsoft Teams Rooms: Produktseite",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: Lizenzen für Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: Drittanbieter-Meetings in Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: Zertifizierte Systeme und Peripheriegeräte für Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: Ressourcenkonten für Teams Rooms erstellen und konfigurieren",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: Umgebung für Teams Rooms vorbereiten",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom vs. Cisco Room Kit: Ist ein Raum mit Raspberry Pi eine realistische Alternative zu Ciscos Collaboration-Geräten?",
    metaTitle: "Croom vs. Cisco Room Kit: Open-Source-Raum im Vergleich",
    description:
      "Cisco-Room-Kit-Geräte nutzen RoomOS und treten Webex, Teams, Zoom und Google Meet bei. Croom: kostenlose Software für den Raspberry Pi, für Zoom und Meet.",
    intro:
      "Cisco-Room-Kit-Geräte sind eigens dafür gebaute Raumsysteme: ein Codec, eine Kamera und ein Touch-Controller, die mit Ciscos RoomOS laufen und über Control Hub verwaltet werden. Croom ist kostenlose Open-Source-Software, die aus einem Raspberry Pi und einer USB-Kamera einen einfacheren Raum baut. Sie zielen auf sehr unterschiedliche Räume.",
    verdict:
      "Ciscos Geräte sind die Wahl für größere Räume, gemischte Plattformen und IT-Teams, die zentrale Verwaltung, verschlüsselte Administration und eine Garantie brauchen. Croom deckt einen kleinen Raum mit Google Workspace ab, der sich in Zoom oder Google Meet trifft, für die Kosten der Teile und deine eigene Zeit. Croom tritt Webex und Teams nicht bei, hat keinen Hersteller-Support und ist ein junges Projekt.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi hinter dem Fernseher installierst.",
        other: "Hardware und Software zusammen: Kits mit einem Codec, einer Kamera und einem Touch-Controller Room Navigator, die mit Cisco RoomOS laufen.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Konto, keine Gebühr.",
        other: "Ein Hardwarekauf. Ciscos Datenblätter führen einige Softwareoptionen als separat zu bestellen auf, und Zooms angemeldeter Modus braucht ein Zoom-Rooms-Abo.",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) oder Pi 5 und jede USB-Kamera und Freisprecheinrichtung. Entwickelt an der Logitech MeetUp.",
        other: "Ciscos eigene Codecs, Kameras und Controller. Das Datenblatt des Room Kit EQ beschreibt eine Kamera mit mehreren Objektiven und eine Recheneinheit für große Räume.",
      },
      {
        criterion: "Webex-Meetings",
        croom: "Nicht unterstützt. Stattdessen leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Nativ, mit Ende-zu-Ende-Verschlüsselung für Anrufe und Meetings in Webex, wie in den Datenblättern aufgeführt.",
        edge: "other",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Nicht unterstützt.",
        other: "Beitritt per WebRTC oder über Ciscos Video-Integration (CVI), sobald das in Control Hub aktiviert ist. Auf einigen Modellen kann Microsoft Teams Rooms selbst laufen.",
        edge: "other",
      },
      {
        criterion: "Zoom-Meetings",
        croom: "Beitritt über Zooms Meeting SDK. Meetings über dein eigenes Zoom-Konto funktionieren. Für Meetings, die ein anderes Konto hostet, muss deine eigene Meeting-SDK-App von Zooms Prüfung freigegeben sein.",
        other: "Vier Wege, laut Ciscos Hilfe: SIP, Zooms Conference Room Connector, Gastmodus oder angemeldeter Modus mit einem Zoom-Rooms-Abo, auf unterstützten Modellen.",
        edge: "other",
      },
      {
        criterion: "Google-Meet-Meetings",
        croom: "Der Raum tritt angemeldet als sein eigener Google-Workspace-Nutzer bei, mit Stummschalten, Kamera, Untertiteln, Layout, Chat und Host-Aktionen vom Tisch aus.",
        other: "Beitritt per WebRTC, sobald das in Control Hub aktiviert ist. Der Beitritt mit einem Tastendruck braucht Ciscos Hybrid Calendar mit Google oder Microsoft 365.",
      },
      {
        criterion: "Kalender",
        croom: "Nur Google Kalender, über einen Ressourcenkalender in Google Workspace.",
        other: "Google Kalender, Microsoft Exchange oder Office 365, über Ciscos Hybrid Calendar.",
        edge: "other",
      },
      {
        criterion: "Wo es sich registriert",
        croom: "Nirgends. Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "In der Webex-Cloud oder lokal (on premises) am Cisco Unified Communications Manager.",
      },
      {
        criterion: "Verwaltung und Sicherheit",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk über unverschlüsseltes HTTP offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN.",
        other: "Control Hub für Bereitstellung, Überwachung und Auswertungen. Administration über HTTPS und SSH sowie verschlüsselte Medien, laut den Datenblättern.",
        edge: "other",
      },
      {
        criterion: "Garantie und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie.",
        other: "Eine einjährige beschränkte Garantie auf die Kits, deren Datenblätter wir gelesen haben, und Cisco Support.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "Was das jeweils ist" },
      {
        type: "p",
        text: "Ein Cisco Room Kit ist ein Paket aus Cisco-Hardware. Das Datenblatt des Room Kit Pro G2 führt einen Codec, eine Kamera und einen Touch-Controller Room Navigator auf. Die Geräte laufen mit RoomOS und werden in Control Hub verwaltet, Ciscos Cloud-Dashboard. Laut dem Datenblatt des Room Kit EQ kann sich dieses Gerät in der Webex-Cloud oder lokal (on premises) registrieren. Croom ist ein Open-Source-Agent für einen Raspberry Pi hinter dem Fernseher, mit einer USB-Kamera und Freisprecheinrichtung. Er liest den Google-Kalender des Raums, zeigt zwischen den Meetings einen Bildschirmschoner und tritt bei, wenn jemand auf dem Tischbildschirm „Join now“ (Jetzt beitreten) drückt.",
      },
      { type: "h2", text: "Die echten Unterschiede" },
      {
        type: "p",
        text: "Zuerst die Plattformen. Ciscos Geräte treten Webex nativ bei, und Ciscos Hilfeseiten beschreiben den Beitritt zu Microsoft Teams und Google Meet per WebRTC und zu Zoom auf vier verschiedenen Wegen. Auf einigen Modellen kann Microsoft Teams Rooms oder Zoom Rooms als eigene Oberfläche des Raums laufen. Croom tritt nur Zoom und Google Meet bei. Webex und Teams werden nicht unterstützt; stattdessen übergibt Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop. Bei Zoom muss für Meetings, die ein anderes Konto hostet, deine eigene Meeting-SDK-App Zooms Prüfung bestehen.",
      },
      {
        type: "p",
        text: "Dann Sicherheit und Verwaltung. Ciscos Datenblätter führen Administration über HTTPS und SSH, verschlüsselte Medien und Ende-zu-Ende-Verschlüsselung für Webex-Meetings auf. Crooms Raumseiten stehen im lokalen Netzwerk über unverschlüsseltes HTTP offen, und nur „Settings“ liegt hinter einer PIN. HTTPS auf den Geräten ist nicht gebaut. Crooms Dashboard hostest du selbst.",
      },
      {
        type: "p",
        text: "Ehrlich gesagt: Das ist kein Wettbewerb unter Gleichen. Cisco verkauft durchentwickelte Hardware mit einer Garantie und einer Support-Organisation. Croom ist ein junges Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie, und seine Fernsehersteuerung wurde bisher an simulierten Fernsehern getestet.",
      },
      { type: "h2", text: "Welche Art von Kosten jeweils anfällt" },
      {
        type: "p",
        text: "Bei Cisco kaufst du das Kit. Die Datenblätter führen einige Softwareoptionen als separat zu bestellen auf, und laut Ciscos Hilfe braucht die angemeldete Zoom-Nutzung außerdem ein Zoom-Rooms-Abo. Alle weiteren Lizenz- oder Abobedingungen sind eine Frage an Cisco oder einen Reseller. Bei Croom gibt es keine Lizenzgebühr. Du kaufst einen Raspberry Pi, eine USB-Kamera und Freisprecheinrichtung und einen Bildschirm, du brauchst Google Workspace, und du investierst deine eigene Zeit in Installation und Instandhaltung.",
      },
      { type: "h2", text: "Wer was wählen sollte" },
      {
        type: "p",
        text: "Wähle Cisco für Vorstandsräume, für Organisationen mit Webex oder Teams und überall dort, wo die IT verschlüsselte Verwaltung und einen Vertrag braucht. Wähle Croom für einen kleinen Raum in einem vertrauenswürdigen Netzwerk, in einer Organisation mit Google Workspace, die sich in Google Meet oder über ihr eigenes Zoom-Konto trifft und jemanden hat, der gern einen Raspberry Pi betreibt.",
      },
    ],
    chooseOther: [
      "Du triffst dich in Webex oder Microsoft Teams. Croom tritt keinem von beiden bei.",
      "Du stattest einen großen Raum aus und willst Kameras, Audio und einen Controller, die als ein System entwickelt wurden.",
      "Die IT verlangt verschlüsselte Administration und zentrale Verwaltung jedes Raums.",
      "Du brauchst eine Garantie und die Support-Organisation eines Herstellers hinter dem Raum.",
      "Du willst die Möglichkeit, Geräte lokal (on premises) statt in einer Cloud zu registrieren.",
    ],
    chooseCroom: [
      "Du hast einen kleinen Raum und ein kleines Budget, und ein Raspberry Pi mit einer USB-Kamera und Freisprecheinrichtung genügt.",
      "Deine Organisation arbeitet mit Google Workspace und trifft sich in Google Meet oder über dein eigenes Zoom-Konto.",
      "Du willst Open-Source-Software ohne Lizenzgebühr und ohne Herstellerkonto.",
      "Deine Räume sind in einem Netzwerk, dem du vertraust, und jemand im Team kann das System installieren und pflegen.",
    ],
    faq: [
      {
        q: "Kann Croom Webex-Meetings beitreten?",
        a: "Nein. Webex wird nicht unterstützt. Laptop mode leiht Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch, sodass jemand das Webex-Meeting vom eigenen Computer aus führen kann.",
      },
      {
        q: "Brauchen Cisco-Room-Kit-Geräte die Webex-Cloud?",
        a: "Nicht unbedingt. Laut Ciscos Datenblatt des Room Kit EQ kann sich das Gerät lokal (on premises) oder in der Webex-Cloud registrieren, und das Datenblatt führt die native Registrierung am Cisco Unified Communications Manager auf.",
      },
      {
        q: "Kann ein Raumgerät von Cisco Meetings in Zoom und Google Meet beitreten?",
        a: "Ja, laut Ciscos Hilfeseiten. Der Beitritt zu Google Meet läuft per WebRTC, sobald er in Control Hub aktiviert ist. Der Beitritt zu Zoom ist per SIP, über Zooms Conference Room Connector oder im Gastmodus oder im angemeldeten Modus auf unterstützten Modellen möglich.",
      },
      {
        q: "Ist ein Croom-Raum so sicher wie ein Cisco-Gerät?",
        a: "Nein. Ciscos Datenblätter führen Administration über HTTPS und SSH sowie verschlüsselte Medien auf. Crooms Raumseiten stehen im lokalen Netzwerk über unverschlüsseltes HTTP offen, nur „Settings“ liegt hinter einer PIN; wer das Gerät erreichen kann, kann also ein Meeting steuern. Stell Croom-Räume in ein Netzwerk, dem du vertraust.",
      },
    ],
    sources: [
      {
        label: "Cisco: Collaboration-Endpunkte",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Cisco Room Kit EQ: Datenblatt",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Cisco Room Kit Pro G2: Datenblatt",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Webex-Hilfe: WebRTC und CVI aktivieren, um von Board, Desk und Room Series aus einem Microsoft-Teams-Meeting beizutreten",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Webex-Hilfe: WebRTC aktivieren, um auf Board, Desk und Room Series Google-Meet-Meetings beizutreten",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Webex-Hilfe: Zoom-Meetings auf Board, Desk und Room Series aktivieren",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Webex-Hilfe: Einführung in Zoom Rooms auf Cisco-Geräten",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Webex-Hilfe: Cisco-Geräte für Videozusammenarbeit mit Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Webex-Hilfe: Gemeinsam genutzte Geräte und Dienste zu einem Workspace hinzufügen",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom vs. Neat: eine Neat Bar kaufen oder den Raum selbst bauen?",
    metaTitle: "Croom vs. Neat Bar: Gerät kaufen oder Raum selbst bauen?",
    description:
      "Neat-Geräte laufen mit Zoom Rooms, Teams Rooms oder Google Meet, mit der Lizenz der Plattform. Croom ist kostenlose Software für einen Raspberry Pi.",
    intro:
      "Neat baut Geräte für Besprechungsräume, etwa die Neat Bar, die für Zoom, Microsoft Teams und Google Meet zertifiziert sind. Croom ist kostenlose Open-Source-Software, die aus einem Raspberry Pi und einer USB-Kamera deiner Wahl einen Raum baut. Das eine ist ein fertiges Gerät; das andere ist ein Projekt, das du selbst betreibst.",
    verdict:
      "Ein Neat-Gerät ist der einfachere Weg, wenn du ein fertiges Produkt mit Garantie willst, auf dem die eigene Raumsoftware deiner Plattform läuft, auch Microsoft Teams. Croom hat keine Lizenzgebühr und lässt dich jedes Teil auswählen, aber du baust es zusammen und pflegst es, und es tritt nur Zoom und Google Meet bei. Croom ist ein junges Projekt ohne Hersteller-Support. Es passt also zu Teams, die gern tüfteln, nicht zu Teams, die vergessen wollen, dass es den Raum gibt.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi hinter dem Fernseher installierst.",
        other: "Hardware: Videobars, Boards und Touch-Controller, auf denen die Raumsoftware einer Meeting-Plattform läuft.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Konto, keine Gebühr.",
        other: "Ein Hardwarekauf, dazu die Lizenz der Plattform: eine Zoom-Rooms-Lizenz, Teams Rooms Basic oder Pro oder eine Lizenz für Google Meet-Hardware. Neat Open braucht kein kostenpflichtiges Abo.",
      },
      {
        criterion: "Hardware",
        croom: "Teile, die du auswählst: Raspberry Pi 4 (4 GB) oder Pi 5, jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "Neats eigene Geräte. Die Neat Bar wird als Gerät für Besprechungsräume in kleinen bis mittelgroßen Räumen beschrieben.",
      },
      {
        criterion: "Meeting-Plattformen",
        croom: "Zoom und Google Meet.",
        other: "Zertifiziert für Google Meet, Microsoft Teams und Zoom, dazu Neat Open für die Nutzung ohne eine einzelne Videoplattform.",
        edge: "other",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Nicht unterstützt. Stattdessen leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Die Seite der Neat Bar führt Microsoft Teams Rooms auf Android als native Plattform auf.",
        edge: "other",
      },
      {
        criterion: "Den eigenen Laptop nutzen",
        croom: "Laptop mode, über einen USB-Umschalter und ein Relais am Raumgerät. Für diese Zeit ist der Kalender des Raums blockiert.",
        other: "Ein BYOD-Modus über USB, und Neat Open, mit dem jemand das Meeting von einem Laptop aus mit Kamera und Audio des Geräts führen kann.",
      },
      {
        criterion: "Tisch-Controller und Türanzeige",
        croom: "Ein Tischbildschirm und ein Türschild, die das Raumgerät bereitstellt, auf einem zweiten Pi, einem Tablet oder einem Wandpanel.",
        other: "Neat Pad, ein eigener Touch-Controller, der auch als Anzeige für die Raumverfügbarkeit dient.",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk über unverschlüsseltes HTTP offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN.",
        other: "Neat Pulse, ein Cloud-Verwaltungsdienst: automatische Updates, Fernsteuerung und Audit-Logs im kostenlosen Starter-Tarif; Single Sign-on und API-Zugriff in kostenpflichtigen Tarifen.",
        edge: "other",
      },
      {
        criterion: "Garantie und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie.",
        other: "Auf der Seite der Neat Bar ist eine einjährige Garantie beim Kauf aufgeführt. Kostenpflichtige Neat-Pulse-Tarife fügen bevorzugten Support hinzu und, bei Pro, eine verlängerte Garantie und den Vorabaustausch von Hardware.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "Neat Open wird über Neat Pulse konfiguriert. Geräte für Zoom, Teams und Google Meet nutzen die Lizenz und die Admin-Werkzeuge der jeweiligen Plattform.",
      },
    ],
    body: [
      { type: "h2", text: "Was das jeweils ist" },
      {
        type: "p",
        text: "Neat baut die Hardware für einen Besprechungsraum: Bars, Boards und den Touch-Controller Neat Pad. Laut Neat sind seine Geräte für Google Meet, Microsoft Teams und Zoom zertifiziert, und auf ihnen läuft die Raumsoftware der jeweiligen Plattform. Neat Open ist eine weitere Möglichkeit für Räume, die nicht an eine Videoplattform gebunden sind. Croom ist nur Software. Es läuft auf einem Raspberry Pi hinter dem Fernseher mit einer USB-Kamera und Freisprecheinrichtung, liest den Google-Kalender des Raums und tritt einem Meeting in Zoom oder Google Meet bei, wenn jemand auf dem Tischbildschirm „Join now“ (Jetzt beitreten) drückt.",
      },
      { type: "h2", text: "Die echten Unterschiede" },
      {
        type: "p",
        text: "Ein Neat-Gerät ist ein Produkt von einem Unternehmen. Croom ist eine Sammlung von Teilen: ein Pi, eine Kamera, eine Freisprecheinrichtung, ein Fernseher, vielleicht ein zweiter Pi mit Touch-Display für den Tisch und ein Panel an der Tür. Du wählst sie aus und baust sie zusammen. Crooms Kamerasteuerung wurde an der Logitech MeetUp entwickelt, und seine Fernsehersteuerung für Geräte von LG und Samsung wurde bisher an simulierten Fernsehern getestet.",
      },
      {
        type: "p",
        text: "Auch die Plattformen unterscheiden sich. Auf einem Neat-Gerät kann Microsoft Teams Rooms, Zoom Rooms oder Google Meet laufen. Croom tritt nur Zoom und Google Meet bei, braucht Google Workspace und unterstützt weder Teams noch Webex. Für Zoom-Meetings, die ein anderes Konto hostet, braucht deine Organisation ihre eigene Meeting-SDK-App, freigegeben von Zooms Prüfung.",
      },
      {
        type: "p",
        text: "Ehrlich gesagt: Croom ist ein junges Projekt. Seine Raumseiten stehen im lokalen Netzwerk über unverschlüsseltes HTTP offen, nur „Settings“ liegt hinter einer PIN, und es gibt keinen Hersteller-Support, keine Zertifizierung und keine Garantie. Neat verkauft seine Geräte mit einer Garantie und einem Verwaltungsdienst, Neat Pulse.",
      },
      { type: "h2", text: "Welche Art von Kosten jeweils anfällt" },
      {
        type: "p",
        text: "Bei Neat kaufst du das Gerät, und laut Neats Lizenzleitfaden kommt die Plattformlizenz obendrauf: eine Zoom-Rooms-Lizenz pro Raum, Teams Rooms Basic oder Pro oder eine Lizenz für Google Meet-Hardware. Neat Pulse hat einen kostenlosen Starter-Tarif und kostenpflichtige Tarife mit mehr Support. Neat Open braucht kein kostenpflichtiges Abo. Bei Croom gibt es keine Lizenzgebühr. Du kaufst die Teile, und du investierst deine eigene Zeit in Installation, Aktualisierung und Reparatur des Raums.",
      },
      { type: "h2", text: "Wer was wählen sollte" },
      {
        type: "p",
        text: "Wähle Neat, wenn du ein Gerät montieren, es anmelden und eine Garantie haben willst. Wähle Croom, wenn du gern Dinge baust, deine Organisation mit Google Workspace arbeitet, deine Meetings in Google Meet oder über dein eigenes Zoom-Konto laufen und ein Raum, der gelegentlich Aufmerksamkeit braucht, akzeptabel ist.",
      },
    ],
    chooseOther: [
      "Du willst ein fertiges Gerät mit Garantie statt eines Bausatzes aus Einzelteilen.",
      "Deine Organisation trifft sich in Microsoft Teams und will ein Teams-Rooms-Gerät.",
      "Du willst die eigene zertifizierte Raumsoftware deiner Plattform, mit ihren Admin-Werkzeugen.",
      "Du willst Cloud-Verwaltung mit Audit-Logs, und Single Sign-on in einem kostenpflichtigen Tarif.",
      "Niemand im Team hat Zeit, ein Raumsystem zusammenzubauen, zu installieren und zu pflegen.",
    ],
    chooseCroom: [
      "Du willst deine eigenen Teile auswählen und wiederverwenden: einen Raspberry Pi, eine USB-Kamera und Freisprecheinrichtung, den Fernseher, der schon an der Wand hängt.",
      "Du willst keine Raumlizenz von irgendeiner Plattform und kein Herstellerkonto für das Raumsystem.",
      "Deine Organisation arbeitet mit Google Workspace und trifft sich in Google Meet oder über dein eigenes Zoom-Konto.",
      "Du willst Open-Source-Software, die du lesen und ändern kannst.",
      "Deine Räume sind in einem Netzwerk, dem du vertraust, und du akzeptierst ein junges Projekt ohne Hersteller-Support.",
    ],
    faq: [
      {
        q: "Braucht eine Neat Bar ein Abo?",
        a: "Laut Neats Seiten brauchen seine Geräte eine Lizenz der Meeting-Plattform, separat bei Zoom oder Microsoft gekauft, oder für Google Meet eine Lizenz für Google Meet-Hardware. Neat Pulse Starter ist kostenlos, und laut Neat braucht Neat Open kein kostenpflichtiges Abo.",
      },
      {
        q: "Ist Croom für Zoom oder Google Meet zertifiziert?",
        a: "Nein. Croom ist ein unabhängiges Open-Source-Projekt. Es tritt Zoom über Zooms Meeting SDK bei und Google Meet als angemeldeter Google-Workspace-Nutzer, ohne Zertifizierung von einem der beiden Unternehmen.",
      },
      {
        q: "Wie wird Croom installiert?",
        a: "Aus einem Terminal unter Raspberry Pi OS: Du klonst das Repository, kopierst und bearbeitest eine Konfigurationsdatei für den Raum und führst den Installer aus. Einstellungen, Updates und Rollback liegen danach auf dem Tischbildschirm hinter einer PIN. Wenn dir ein Terminal fremd ist, ist ein fertiges Gerät der bessere Weg.",
      },
      {
        q: "Kann Croom Meetings in Microsoft Teams beitreten wie ein Neat-Gerät mit Teams Rooms?",
        a: "Nein. Croom unterstützt Teams nicht. Für diese Meetings leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
      },
    ],
    sources: [
      { label: "Neat: Startseite und Geräteübersicht", url: "https://neat.no/" },
      { label: "Neat Bar: Produktseite", url: "https://neat.no/bar/" },
      { label: "Neat Pulse: Tarife", url: "https://neat.no/pulse/" },
      {
        label: "Neat: Lizenzleitfaden für dedizierte Plattformen",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat für Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Neat Support: Überblick über Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },
];
