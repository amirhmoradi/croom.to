import type { Comparison } from "./types";

// German comparison pages (de), informal "du" throughout.
// Plain text only: no links, no HTML, no markdown.
// A faithful translation of lib/compare/en.ts: nothing added, nothing softened.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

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
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Zooms Raumsoftware, die auf einer Zoom-Rooms-Appliance oder auf einem Windows- oder Mac-Computer läuft, mit einem Controller.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Eine Zoom-Rooms-Lizenz für jeden Raum, monatlich oder jährlich abgerechnet. Zoom bietet eine 30-tägige Testphase an.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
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
        croom: "Google Kalender, mit Buchen an den Bildschirmen des Raums. Ein Microsoft-365-Raumpostfach wird nur gelesen, und das ist nur an einer Simulation getestet.",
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
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Ein kommerzielles Produkt von Zoom mit einem Programm für zertifizierte Hardware.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "Räume werden im Zoom-Webportal hinzugefügt und verwaltet, unter deinem Zoom-Konto.",
      },
    ],
    chooseOther: [
      "Deine Meetings werden oft von anderen Organisationen in Zoom, Teams oder Webex gehostet, und der Raum muss ihnen aus der Kalendereinladung heraus beitreten.",
      "Deine Raumkalender liegen in Microsoft 365 oder Exchange. Croom kann ein Microsoft-365-Raumpostfach nur lesen und wurde noch nicht an einem echten ausprobiert.",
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
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Raumgeräte von Googles Hardware-Partnern, auf denen Google Meet läuft, jedes mit einer Lizenz von Google.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Eine Meet-Hardware-Lizenz für jedes Gerät, verkauft mit einer Laufzeit von einem Jahr, zusätzlich zum Google-Workspace-Abo.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "Mit Google Meet kompatible Geräte von den Partnern, die Google nennt: Asus, Logitech, Neat und HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Nötig für Google Meet und zum Buchen: ein Google-Workspace-Nutzer für jeden Raum und ein Ressourcenkalender.",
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
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Ein kommerzielles Google-Workspace-Produkt, auf Geräten der von Google genannten Hardware-Partner.",
        edge: "other",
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
        a: "Teilweise. Ein Raum tritt Zoom mit den Schlüsseln einer Meeting-SDK-App von Zoom bei, und er kann einen Microsoft-365-Raumkalender lesen. Der Beitritt zu Google Meet und das Buchen an den Bildschirmen des Raums brauchen Google: einen Google-Workspace-Nutzer und einen Ressourcenkalender für jeden Raum.",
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
      "Für eine Organisation mit Microsoft 365 ist Teams Rooms das richtige Werkzeug. Es tritt Teams-Meetings nativ bei, liest Exchange-Raumkalender und kann Meetings in Zoom, Webex und Google Meet als Gast beitreten. Croom tritt Teams nicht bei, und einen Microsoft-365-Raumkalender liest es nur: Buchen kann es darin nicht. Croom ist nur dort sinnvoll, wo die Organisation mit Google Workspace arbeitet, sich in Zoom oder Meet trifft und bereit ist, ein junges Open-Source-Projekt selbst zu pflegen.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Microsofts Raumsoftware für Teams, auf einem Windows-Rechenmodul mit Touch-Konsole, einem Android-Gerät oder einem Surface Hub.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Jedes gemeinsam genutzte Meeting-Gerät braucht eine Teams-Rooms-Lizenz. Basic gibt es ohne zusätzliche Kosten mit einem zertifizierten System, für bis zu 25 Räume. Pro ist eine kostenpflichtige Lizenz pro Raum, jährlich bezahlt.",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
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
        croom: "Google Kalender, mit Buchen an den Bildschirmen des Raums. Ein Microsoft-365-Raumpostfach wird nur gelesen, und das ist nur an einer Simulation getestet.",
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
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Microsofts Teams Devices Certification Program deckt Design und Leistung der Hardware ab, einschließlich Sicherheit sowie Audio- und Videoqualität.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "Das Gerät meldet sich mit seinem Ressourcenkonto bei Microsoft 365 an und braucht Netzwerkzugang zu Microsofts Diensten.",
      },
    ],
    chooseOther: [
      "Deine Organisation trifft sich in Microsoft Teams. Croom tritt Teams-Meetings nicht bei.",
      "Deine Raumkalender liegen in Exchange oder Microsoft 365. Croom kann ein Microsoft-365-Raumpostfach nur lesen und wurde noch nicht an einem echten ausprobiert.",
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
        a: "Teilweise. Ein Raum kann ein Microsoft-365-Raumpostfach lesen: Er zeigt die Buchungen und tritt denen bei, die einen Link zu Zoom oder Google Meet haben. In diesem Kalender bucht er nicht, und eine Buchung, die nur einen Teams-Link hat, wird angezeigt, aber der Raum tritt ihr nicht bei. Das ist nur an einer Simulation getestet, noch nicht an einem echten Mandanten.",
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
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Hardware und Software zusammen: Kits mit einem Codec, einer Kamera und einem Touch-Controller Room Navigator, die mit Cisco RoomOS laufen.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Ein Hardwarekauf. Ciscos Datenblätter führen einige Softwareoptionen als separat zu bestellen auf, und Zooms angemeldeter Modus braucht ein Zoom-Rooms-Abo.",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung. Entwickelt an der Logitech MeetUp.",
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
        croom: "Google Kalender, mit Buchen an den Bildschirmen des Raums. Ein Microsoft-365-Raumpostfach wird nur gelesen, und das ist nur an einer Simulation getestet.",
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
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Eine einjährige beschränkte Garantie auf die Kits, deren Datenblätter wir gelesen haben, und Cisco Support.",
        edge: "other",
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
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Hardware: Videobars, Boards und Touch-Controller, auf denen die Raumsoftware einer Meeting-Plattform läuft.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Ein Hardwarekauf, dazu die Lizenz der Plattform: eine Zoom-Rooms-Lizenz, Teams Rooms Basic oder Pro oder eine Lizenz für Google Meet-Hardware. Neat Open braucht kein kostenpflichtiges Abo.",
      },
      {
        criterion: "Hardware",
        croom: "Teile, die du auswählst: ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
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
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Auf der Seite der Neat Bar ist eine einjährige Garantie beim Kauf aufgeführt. Kostenpflichtige Neat-Pulse-Tarife fügen bevorzugten Support hinzu und, bei Pro, eine verlängerte Garantie und den Vorabaustausch von Hardware.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub.",
        other: "Neat Open wird über Neat Pulse konfiguriert. Geräte für Zoom, Teams und Google Meet nutzen die Lizenz und die Admin-Werkzeuge der jeweiligen Plattform.",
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
        a: "Aus einem Terminal auf dem Raumcomputer: ein Befehl, dann ein Neustart. Der Fernseher zeigt danach die Adresse der Raumseite, und der Rest geschieht von einem Handy oder vom Tischbildschirm aus, hinter einer PIN. Wenn dir ein Terminal fremd ist, ist ein fertiges Gerät der bessere Weg.",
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

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },
];
