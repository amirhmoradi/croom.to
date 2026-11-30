import type { Comparison } from "./types";

// German comparison pages (de), informal "du" throughout.
// Plain text only: no links, no HTML, no markdown.
// A faithful translation of lib/compare/en.ts: nothing added, nothing softened.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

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
        croom: "Webex: nicht unterstützt. Teams: Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt; an einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Der Zoom-Rooms-Tarif führt den Beitritt zu Teams- und Webex-Meetings auf. Der Funktionsartikel nennt für beide SIP und Telefon, und für Teams den Webclient.",
        edge: "other",
      },
      {
        criterion: "Kalender",
        croom: "Google Kalender oder ein Microsoft-365-Raumpostfach, mit Buchen an den Bildschirmen des Raums. Der Weg über Microsoft 365 ist nur an einer Simulation getestet.",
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
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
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
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum).",
        other: "Räume werden im Zoom-Webportal hinzugefügt und verwaltet, unter deinem Zoom-Konto.",
      },
    ],
    chooseOther: [
      "Deine Meetings werden oft von anderen Organisationen in Zoom, Teams oder Webex gehostet, und der Raum muss ihnen aus der Kalendereinladung heraus beitreten.",
      "Deine Raumkalender liegen in Microsoft 365 oder Exchange. Croom liest ein Microsoft-365-Raumpostfach und bucht darin, wurde aber noch nicht an einem echten ausprobiert.",
      "Du willst zertifizierte Hardware, einen Hersteller hinter dem Produkt und zentrale Verwaltung für viele Räume.",
      "Deine Sicherheitsrichtlinie erlaubt keine Raumsteuerung, die ohne Anmeldung bereitgestellt wird, oder verlangt Zertifikate einer Zertifizierungsstelle, die deine Organisation verwaltet.",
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
        croom: "Webex: nicht unterstützt. Teams: Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt; an einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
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
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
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
      "Deine Sicherheitsrichtlinie erlaubt keine Raumsteuerung, die ohne Anmeldung bereitgestellt wird, oder verlangt Zertifikate einer Zertifizierungsstelle, die deine Organisation verwaltet.",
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
        a: "Teilweise. Ein Raum tritt Zoom mit den Schlüsseln einer Meeting-SDK-App von Zoom bei, und er kann einen Microsoft-365-Raumkalender lesen und darin buchen, auch wenn das nur an einer Simulation getestet ist. Er tritt auch Jitsi Meet auf einem Server bei, den du angibst, und braucht dafür kein Google-Konto (dieser Beitritt ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum). Der Beitritt zu Google Meet braucht Google: einen Google-Workspace-Nutzer für jeden Raum.",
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
      "Teams Rooms läuft auf zertifizierten Geräten mit Lizenz und tritt Teams, Zoom, Webex und Meet bei. Croom ist gratis, Teams nur an einer Simulation getestet.",
    intro:
      "Microsoft Teams Rooms ist Microsofts Raumsystem für Teams-Meetings. Es läuft auf zertifizierten Windows- oder Android-Geräten mit einer Teams-Rooms-Lizenz. Croom ist kostenlose Open-Source-Software für einen Raspberry Pi, die Zoom und Google Meet beitritt. Die kurze Antwort: Wenn deine Meetings in Teams stattfinden, kann Croom einen Teams Room heute nicht ersetzen.",
    verdict:
      "Für eine Organisation mit Microsoft 365 ist Teams Rooms das richtige Werkzeug. Es tritt Teams-Meetings nativ bei, liest Exchange-Raumkalender und kann Meetings in Zoom, Webex und Google Meet als Gast beitreten. Croom tritt Teams nur als externer Teilnehmer über Azure Communication Services bei, noch nie in einem echten Meeting, und sein Microsoft-365-Kalender, das Lesen eines Raumpostfachs und das Buchen darin, wurde noch nicht an einem echten Mandanten ausprobiert. Croom ist nur dort sinnvoll, wo die Organisation mit Google Workspace arbeitet, sich in Zoom oder Meet trifft und bereit ist, ein junges Open-Source-Projekt selbst zu pflegen.",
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
        croom: "Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt. An einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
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
        croom: "Google Kalender oder ein Microsoft-365-Raumpostfach, mit Buchen an den Bildschirmen des Raums. Der Weg über Microsoft 365 ist nur an einer Simulation getestet.",
        other: "Ein Raumpostfach in Exchange Online am Ressourcenkonto des Raums. Exchange Server braucht eine Hybridkonfiguration.",
      },
      {
        criterion: "Verwaltung und Sicherheit",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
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
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum).",
        other: "Das Gerät meldet sich mit seinem Ressourcenkonto bei Microsoft 365 an und braucht Netzwerkzugang zu Microsofts Diensten.",
      },
    ],
    chooseOther: [
      "Deine Organisation trifft sich in Microsoft Teams. Croom tritt Teams-Meetings nur als externer Teilnehmer bei, über einen Dienst, den du einrichtest, und wurde nie in einem echten ausprobiert.",
      "Deine Raumkalender liegen in Exchange oder Microsoft 365. Croom liest ein Microsoft-365-Raumpostfach und bucht darin, wurde aber noch nicht an einem echten ausprobiert.",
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
        a: "Nur über Azure Communication Services, das deine Organisation einrichtet und bezahlt: Der Raum tritt dann als externer Teilnehmer bei, wenn die Organisation des Meetings Gäste zulässt. Das ist an einer Simulation getestet und wurde nie in einem echten Teams-Meeting ausprobiert. Sonst leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch und blockiert für diese Zeit den Kalender des Raums.",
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
        a: "Teilweise. Ein Raum kann ein Microsoft-365-Raumpostfach lesen: Er zeigt die Buchungen und tritt denen bei, die einen Link zu Zoom oder Google Meet haben. In diesem Kalender bucht er an seinen eigenen Bildschirmen, wenn er in das Postfach schreiben darf. Einer Buchung, die nur einen Teams-Link hat, tritt der Raum bei, wenn er Teams beitritt; sonst wird sie angezeigt, aber der Raum tritt ihr nicht bei. Das ist nur an einer Simulation getestet, noch nicht an einem echten Mandanten.",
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
      "Ciscos Geräte sind die Wahl für größere Räume, gemischte Plattformen und IT-Teams, die zentrale Verwaltung, verschlüsselte Administration und eine Garantie brauchen. Croom deckt einen kleinen Raum mit Google Workspace ab, der sich in Zoom oder Google Meet trifft, für die Kosten der Teile und deine eigene Zeit. Croom tritt Webex nicht bei, Teams nur über einen Dienst, den du einrichtest, und nie in einem echten Meeting ausprobiert, hat keinen Hersteller-Support und ist ein junges Projekt.",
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
        croom: "Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt. An einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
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
        croom: "Google Kalender oder ein Microsoft-365-Raumpostfach, mit Buchen an den Bildschirmen des Raums. Der Weg über Microsoft 365 ist nur an einer Simulation getestet.",
        other: "Google Kalender, Microsoft Exchange oder Office 365, über Ciscos Hybrid Calendar.",
        edge: "other",
      },
      {
        criterion: "Wo es sich registriert",
        croom: "Nirgends. Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum).",
        other: "In der Webex-Cloud oder lokal (on premises) am Cisco Unified Communications Manager.",
      },
      {
        criterion: "Verwaltung und Sicherheit",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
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
      "Du triffst dich in Webex oder Microsoft Teams. Croom tritt Webex nicht bei, und sein Teams-Beitritt wurde nie in einem echten Meeting ausprobiert.",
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
        a: "Nein. Ciscos Datenblätter führen Administration über HTTPS und SSH sowie verschlüsselte Medien auf. Crooms Raumseiten stehen im lokalen Netzwerk ohne Anmeldung offen, nur „Settings“ liegt hinter einer PIN; wer das Gerät erreichen kann, kann also ein Meeting steuern. Croom stellt sie auch über HTTPS bereit, mit einem Zertifikat der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst, und das wurde nicht auf echten Geräten ausprobiert. Stell Croom-Räume in ein Netzwerk, dem du vertraust.",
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
      "Ein Neat-Gerät ist der einfachere Weg, wenn du ein fertiges Produkt mit Garantie willst, auf dem die eigene Raumsoftware deiner Plattform läuft, auch Microsoft Teams. Croom hat keine Lizenzgebühr und lässt dich jedes Teil auswählen, aber du baust es zusammen und pflegst es, und es tritt nur Zoom und Google Meet bei, Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Teams über einen Dienst, den du einrichtest (nur an einer Simulation getestet). Croom ist ein junges Projekt ohne Hersteller-Support. Es passt also zu Teams, die gern tüfteln, nicht zu Teams, die vergessen wollen, dass es den Raum gibt.",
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
        croom: "Zoom und Google Meet sowie Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Microsoft Teams über Azure Communication Services, das du einrichtest (nur an einer Simulation getestet).",
        other: "Zertifiziert für Google Meet, Microsoft Teams und Zoom, dazu Neat Open für die Nutzung ohne eine einzelne Videoplattform.",
        edge: "other",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt. An einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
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
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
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
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst.",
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
        a: "Nur über Azure Communication Services, das deine Organisation einrichtet und bezahlt: Der Raum tritt dann als externer Teilnehmer bei, wenn die Organisation des Meetings Gäste zulässt. Das ist an einer Simulation getestet und wurde nie in einem echten Teams-Meeting ausprobiert. Sonst leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch für diese Meetings.",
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
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs. Logitech Rally Bar: eine Videobar kaufen oder den Raum auf einem Raspberry Pi bauen?",
    metaTitle: "Croom vs. Logitech Rally Bar: Videobar oder Raspberry Pi?",
    description:
      "Logitechs Rally-Bar-Videobars sind für Microsoft Teams, Zoom und Google Meet zertifiziert. Croom: kostenlose Software für den Raspberry Pi, für Zoom und Meet.",
    intro:
      "Logitechs Rally-Bar-Familie ist eine Reihe von All-in-one-Videobars: die Rally Bar Huddle für Huddle Rooms und kleine Räume, Rally Bar und Rally Bar 2 für mittelgroße bis große Räume. Logitech nennt CollabOS das vereinheitlichende Betriebssystem für seine Geräte. Croom ist kostenlose Open-Source-Software, die aus einem Raspberry Pi und einer USB-Kamera und Freisprecheinrichtung deiner Wahl einen Raum baut.",
    verdict:
      "Eine Rally Bar ist der einfachere Weg, wenn du ein einziges fertiges Gerät willst, in dem Kamera, Mikrofone und Lautsprecher eingebaut sind, das für Microsoft Teams, Zoom und Google Meet zertifiziert ist und mit zwei Jahren Garantie und Cloud-Verwaltung kommt. Croom hat keine Lizenzgebühr und läuft auf Teilen, die du auswählst, aber du installierst und pflegst es, und es tritt nur Zoom und Google Meet bei, Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Teams über einen Dienst, den du einrichtest (nur an einer Simulation getestet). Croom ist ein junges Projekt ohne Hersteller-Support. Es passt also zu Teams, die gern tüfteln, nicht zu Teams, die vergessen wollen, dass es den Raum gibt.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Hardware: All-in-one-Videobars mit Kamera, Mikrofonen und Lautsprechern. Logitech nennt CollabOS das vereinheitlichende Betriebssystem für seine Geräte.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Ein Hardwarekauf. Laut Logitech ist eine Plattformlizenz nötig, wenn die Rally Bar Huddle mit Microsoft Teams Rooms, Zoom Rooms oder Google Meet eingerichtet wird, und keine im BYOD-Modus.",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung. Entwickelt an der Logitech MeetUp.",
        other: "Logitechs eigene Videobars: die Rally Bar Huddle für Huddle Rooms und kleine Räume, Rally Bar und Rally Bar 2 für mittelgroße bis große Räume.",
      },
      {
        criterion: "Meeting-Plattformen",
        croom: "Zoom und Google Meet sowie Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Microsoft Teams über Azure Communication Services, das du einrichtest (nur an einer Simulation getestet).",
        other: "Laut der Seite der Rally Bar 2 ist sie für die Nutzung mit Microsoft Teams, Zoom und Google Meet zertifiziert.",
        edge: "other",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt. An einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Die Seite der Rally Bar 2 führt Microsoft Teams Rooms unter ihren Plattformen auf. Die Videobar wird als PC-basiertes oder als Android-basiertes Raumsystem eingerichtet.",
        edge: "other",
      },
      {
        criterion: "Den eigenen Laptop nutzen",
        croom: "Laptop mode, über einen USB-Umschalter und ein Relais am Raumgerät. Für diese Zeit ist der Kalender des Raums blockiert.",
        other: "Ein BYOD-Modus bei der Rally Bar 2. Die Rally Bar Huddle wird an einen Raum-PC oder einen Laptop angeschlossen, als dessen Kamera, Mikrofon und Lautsprecher.",
      },
      {
        criterion: "Tisch-Controller und Türanzeige",
        croom: "Ein Tischbildschirm und ein Türschild, die das Raumgerät bereitstellt, auf einem zweiten Pi, einem Tablet oder einem Wandpanel.",
        other: "Tap IP, ein Touch-Controller, und Tap Scheduler, eine Planungsanzeige mit farbigen LED-Leuchten, die die Verfügbarkeit aus der Entfernung zeigen.",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
        other: "Logitech Sync, eine Cloud-Plattform. Überwachung, Einstellungen und Updates gehören zu dem Tarif, der im Kauf enthalten ist; der Fernzugriff auf den Bildschirm des Geräts und Benachrichtigungen per E-Mail brauchen einen kostenpflichtigen Serviceplan.",
        edge: "other",
      },
      {
        criterion: "Garantie und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Eine Standardgarantie von zwei Jahren und Helpdesk-Support zu den Geschäftszeiten. Der Serviceplan Select, bezahlt pro Raum und pro Jahr, fügt Support rund um die Uhr (24/7) hinzu und, wo möglich, Ersatz am nächsten Werktag.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst.",
        other: "Geräte werden über Logitech Sync verwaltet, eine Cloud-Plattform. Laut Logitech braucht eine Rally Bar Huddle, die mit Teams Rooms, Zoom Rooms oder Google Meet eingerichtet ist, außerdem die Lizenz dieser Plattform.",
      },
    ],
    chooseOther: [
      "Du willst ein einziges fertiges Gerät, in dem Kamera, Mikrofone und Lautsprecher eingebaut sind, statt eines Bausatzes aus Einzelteilen.",
      "Deine Organisation trifft sich in Microsoft Teams und will ein Teams-Rooms-Gerät.",
      "Du willst die eigene zertifizierte Raumsoftware deiner Plattform, auf Hardware mit zwei Jahren Garantie.",
      "Du willst Cloud-Verwaltung und einen kostenpflichtigen Serviceplan mit Support rund um die Uhr.",
      "Deine Sicherheitsrichtlinie erlaubt keine Raumsteuerung, die ohne Anmeldung bereitgestellt wird, oder verlangt Zertifikate einer Zertifizierungsstelle, die deine Organisation verwaltet.",
    ],
    chooseCroom: [
      "Du hast schon eine USB-Kamera und Freisprecheinrichtung, etwa eine Logitech MeetUp, und willst einen Raspberry Pi dahinter setzen.",
      "Du willst keine Raumlizenz von irgendeiner Plattform und kein Herstellerkonto für das Raumsystem.",
      "Deine Organisation arbeitet mit Google Workspace und trifft sich in Google Meet oder über dein eigenes Zoom-Konto.",
      "Du willst Open-Source-Software, die du lesen und ändern kannst.",
      "Deine Räume sind in einem Netzwerk, dem du vertraust, und du akzeptierst ein junges Projekt ohne Hersteller-Support.",
    ],
    faq: [
      {
        q: "Braucht eine Logitech Rally Bar eine Lizenz?",
        a: "Laut Logitechs Seite der Rally Bar Huddle ist eine Plattformlizenz nötig, wenn die Videobar mit einem Videokonferenzdienst eines Drittanbieters konfiguriert wird, etwa Microsoft Teams Rooms, Zoom Rooms oder Google Meet, und im BYOD-Modus ist keine zusätzliche Lizenz nötig. Der Basistarif von Logitech Sync ist im Kauf enthalten.",
      },
      {
        q: "Kann Croom eine Logitech-Kamera nutzen?",
        a: "Ja, über USB. Croom wurde an der Logitech MeetUp entwickelt, und jede USB-Kamera und Freisprecheinrichtung nimmt an Meetings teil. Croom läuft nicht auf einer Rally Bar: Es läuft auf einem Raspberry Pi oder einem PC neben der Kamera. Eine Rally Bar als USB-Kamera wurde mit Croom noch nicht ausprobiert.",
      },
      {
        q: "Was ist CollabOS?",
        a: "Logitech nennt CollabOS das vereinheitlichende Betriebssystem für seine Geräte. Laut der Seite dazu vereinheitlicht CollabOS Video, Audio, Touch-Panels und Sensoren, und sie nennt die Kameraausrichtung und die Geräuschunterdrückung RightSight 2 und RightSound 2. Croom hat nichts Gleichwertiges: Die Kamera wird mit Voreinstellungen vom Tischbildschirm aus ausgerichtet, und die automatische Kameraausrichtung ist nur an Simulationen getestet.",
      },
      {
        q: "Kann Croom Meetings in Microsoft Teams beitreten wie eine Rally Bar mit Teams Rooms?",
        a: "Nur über Azure Communication Services, das deine Organisation einrichtet und bezahlt: Der Raum tritt dann als externer Teilnehmer bei, wenn die Organisation des Meetings Gäste zulässt. Das ist an einer Simulation getestet und wurde nie in einem echten Teams-Meeting ausprobiert. Sonst leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch für diese Meetings.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs. Poly Studio X: Ist ein Raum mit Raspberry Pi eine faire Alternative zu HPs Videobars?",
    metaTitle: "Croom vs. Poly Studio X: Open-Source-Raum im Vergleich",
    description:
      "HPs Videobars Poly Studio X haben Apps für Teams, Zoom und Google Meet eingebaut, mit der Lizenz des Anbieters. Croom ist kostenlos und tritt Zoom und Meet bei.",
    intro:
      "Poly Studio X ist HPs Familie von All-in-one-Videobars: die Studio X32 für kleine Räume, die X52 für mittelgroße Räume und die X72 für große Räume, jeweils mit Kamera, Mikrofonen, Lautsprechern und Video-Apps, alles eingebaut. Croom ist kostenlose Open-Source-Software, die aus einem Raspberry Pi und einer USB-Kamera und Freisprecheinrichtung deiner Wahl einen Raum baut.",
    verdict:
      "Eine Videobar Poly Studio X ist die bessere Wahl, wenn du ein fertiges Gerät willst, das für Microsoft Teams, Zoom und Google Meet zertifiziert ist, mit Cloud-Verwaltung und den Supportplänen eines Herstellers dahinter. Croom hat keine Lizenzgebühr und läuft auf Teilen, die du auswählst, aber du installierst und pflegst es, und es tritt nur Zoom und Google Meet bei, Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Teams über einen Dienst, den du einrichtest (nur an einer Simulation getestet). Croom ist ein junges Projekt ohne Hersteller-Support, und für Zoom-Meetings, die andere Konten hosten, muss zuerst deine eigene Meeting-SDK-App von Zoom freigegeben werden.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Hardware: All-in-one-Videobars von HP, unter dem Namen Poly, mit Kamera, Mikrofonen, Lautsprechern und Video-Apps, alles eingebaut.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Ein Hardwarekauf. Laut HPs Handbuch braucht ein Anbietermodus wie Teams Rooms, Zoom Rooms oder Google Meet ein Konto und eine Lizenz nach den Anforderungen des Anbieters.",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "HPs eigene Videobars: Studio X32 für Huddle Rooms oder kleine Räume, X52 für mittelgroße Räume und X72 für große Räume, mit einem Touch-Controller TC8 oder TC10.",
      },
      {
        criterion: "Meeting-Plattformen",
        croom: "Zoom und Google Meet sowie Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Microsoft Teams über Azure Communication Services, das du einrichtest (nur an einer Simulation getestet).",
        other: "Die Seite jeder Videobar führt sie als zertifiziert für Microsoft Teams, Zoom und Google Meet auf. HPs Handbuch nennt außerdem Dialpad, GoToRoom, RingCentral Rooms und Tencent, nicht alle auf jedem System.",
        edge: "other",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt. An einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Microsoft Teams Rooms ist einer der Anbietermodi in HPs Handbuch.",
        edge: "other",
      },
      {
        criterion: "Anrufe über SIP und H.323",
        croom: "Nicht unterstützt.",
        other: "Der Poly Video Mode, die Standardeinstellung, bietet standardbasierte Videokonferenzen über SIP und H.323.",
        edge: "other",
      },
      {
        criterion: "Den eigenen Laptop nutzen",
        croom: "Laptop mode, über einen USB-Umschalter und ein Relais am Raumgerät. Für diese Zeit ist der Kalender des Raums blockiert.",
        other: "Poly Device Mode: Ein über USB angeschlossener Laptop nutzt die Videobar als seine externe Kamera, sein Mikrofon und seinen Lautsprecher.",
      },
      {
        criterion: "Tisch-Controller und Türanzeige",
        croom: "Ein Tischbildschirm und ein Türschild, die das Raumgerät bereitstellt, auf einem zweiten Pi, einem Tablet oder einem Wandpanel.",
        other: "Der Touch-Controller TC10. Mit einem Videosystem gekoppelt steuert er den Raum; für sich allein außerhalb eines Raums läuft auf ihm Zoom Rooms Scheduler oder ein Microsoft-Teams-Panel.",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
        other: "HP Poly Lens, ein Cloud-Dienst: Inventar, Überwachung, Fehlersuche und Software-Updates für HP-Poly-Geräte von einer Stelle aus, mit Single Sign-on.",
        edge: "other",
      },
      {
        criterion: "Garantie und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "HP verkauft den Support HP Poly+, mit technischem Support rund um die Uhr (24x7) und Vorabaustausch von Hardware. Die Seiten, die wir gelesen haben, nennen keine Garantiedauer.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst.",
        other: "Systeme registrieren sich bei HP Poly Lens in der Cloud. Für Google Meet wird das System laut HPs Handbuch im Admin-Portal von Google Workspace registriert.",
      },
    ],
    chooseOther: [
      "Du willst eine fertige Videobar in der Größe, die zum Raum passt, statt eines Bausatzes aus Einzelteilen.",
      "Deine Organisation trifft sich in Microsoft Teams, oder der Raum muss Anrufe über SIP oder H.323 führen.",
      "Du willst die eigene zertifizierte Raumsoftware deiner Plattform, mit ihren Admin-Werkzeugen.",
      "Du willst Cloud-Verwaltung für jedes Gerät und den Supportplan eines Herstellers mit Hardware-Austausch.",
      "Niemand im Team hat Zeit, ein Raumsystem zusammenzubauen, zu installieren und zu pflegen.",
    ],
    chooseCroom: [
      "Du hast einen kleinen Raum, und ein Raspberry Pi mit einer USB-Kamera und Freisprecheinrichtung genügt.",
      "Deine Organisation arbeitet mit Google Workspace und trifft sich in Google Meet oder über dein eigenes Zoom-Konto.",
      "Du willst keine Raumlizenz von irgendeiner Plattform und kein Herstellerkonto für das Raumsystem.",
      "Du willst Open-Source-Software, die du lesen und ändern kannst, und bist bereit, sie selbst zu pflegen.",
    ],
    faq: [
      {
        q: "Braucht eine Poly Studio X eine Lizenz?",
        a: "Laut HPs Handbuch zum Poly Partner Mode brauchst du ein Konto und eine Lizenz nach den Anforderungen des Anbieters, um das System im Modus eines Drittanbieters zu nutzen, etwa Teams Rooms, Zoom Rooms oder Google Meet. Für Google Meet brauchst du demnach ein Google-Workspace-Konto mit Google-Meet-Lizenzen. Standardmäßig ist das System auf den Poly Video Mode eingestellt.",
      },
      {
        q: "Kann eine Poly Studio X Zoom, Teams und Google Meet beitreten?",
        a: "Die Seite jeder Studio X führt die Videobar als zertifiziert für Microsoft Teams, Zoom und Google Meet auf, und laut der Seite der Studio X32 sind die Cloud-Video-Apps eingebaut, ohne dass ein PC oder ein separates Gateway nötig ist. HPs Handbuch beschreibt, dass man bei der Einrichtung einen Anbieter wählt und ihn später in der Weboberfläche des Systems ändert; danach startet das System neu.",
      },
      {
        q: "Ist Croom für Zoom oder Google Meet zertifiziert?",
        a: "Nein. Croom ist ein unabhängiges Open-Source-Projekt. Es tritt Zoom über Zooms Meeting SDK bei und Google Meet als angemeldeter Google-Workspace-Nutzer, ohne Zertifizierung von einem der beiden Unternehmen.",
      },
      {
        q: "Kann Croom Anrufe über SIP oder H.323 führen?",
        a: "Nein. Croom tritt nur Meetings in Zoom und Google Meet bei sowie Jitsi Meet auf einem Server, den du angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum), und Microsoft Teams über Azure Communication Services, das du einrichtest (nur an einer Simulation getestet). Für jeden anderen Anruf leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch, in Räumen, die mit dem dazugehörigen USB-Umschalter ausgestattet sind.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs. Yealink MeetingBar: eine zertifizierte Videobar für Teams oder Zoom, oder ein Open-Source-Raum, den du selbst baust?",
    metaTitle: "Croom vs. Yealink MeetingBar: ein fairer Vergleich",
    description:
      "Yealinks MeetingBar-Videobars sind für Microsoft Teams und Zoom zertifiziert und laufen mit Android. Croom: kostenlos, für Raspberry Pi, Zoom und Google Meet.",
    intro:
      "Yealinks MeetingBar ist eine Familie von All-in-one-Videobars auf Android-Basis: die MeetingBar A40 für kleine Räume und die A50 für mittelgroße bis große Räume, verkauft als Geräte für Microsoft Teams Rooms auf Android, die A40 auch als Zoom-Rooms-Appliance. Croom ist kostenlose Open-Source-Software, die aus einem Raspberry Pi und einer USB-Kamera und Freisprecheinrichtung deiner Wahl einen Raum baut.",
    verdict:
      "Eine MeetingBar ist die bessere Wahl, wenn deine Organisation sich in Microsoft Teams trifft oder ein fertiges, zertifiziertes Zoom-Rooms-Gerät mit zwei Jahren Hardware-Garantie will. Croom passt zu einem kleinen Team mit Google Workspace, das sich in Google Meet oder über sein eigenes Zoom-Konto trifft: Die MeetingBar-Seiten, die wir gelesen haben, nennen Microsoft Teams und Zoom als Plattformen und erwähnen Google Meet nicht. Croom ist ein junges Projekt ohne Hersteller-Support, und du installierst und pflegst es selbst.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0), die du auf einem Raspberry Pi oder einem PC hinter dem Fernseher installierst.",
        other: "Hardware: All-in-one-Videobars auf Basis von Android 13, verkauft als Geräte für Microsoft Teams Rooms auf Android oder als Zoom-Rooms-Appliances.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Ein Hardwarekauf. Laut Yealinks Anleitungsseite brauchen sowohl Zoom Rooms als auch Microsoft Teams Rooms Lizenzen für die jeweilige Plattform.",
      },
      {
        criterion: "Hardware",
        croom: "Ein Raspberry Pi 4 (4 GB) oder Pi 5, oder ein PC, dessen Installation nur in Containern geprüft ist. Jede USB-Kamera und Freisprecheinrichtung, jeder HDMI-Bildschirm.",
        other: "Yealinks eigene Videobars: die MeetingBar A40 für kleine Räume und die A50 für mittelgroße bis große Räume, mit der Touch-Konsole CTP25.",
      },
      {
        criterion: "Meetings in Microsoft Teams",
        croom: "Beitritt als externer Teilnehmer über Azure Communication Services, das deine Organisation einrichtet und bezahlt, wenn die Organisation des Meetings Gäste zulässt. An einer Simulation getestet, nie in einem echten Teams-Meeting. Für den Rest leiht Laptop mode (Laptop-Modus) Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch.",
        other: "Die A40 und die A50 werden als Geräte für Microsoft Teams Rooms auf Android verkauft. Laut Yealink sind die A40 und ihre Konsole CTP25 für Microsoft Teams zertifiziert.",
        edge: "other",
      },
      {
        criterion: "Zoom-Meetings",
        croom: "Beitritt über Zooms Meeting SDK. Meetings über dein eigenes Zoom-Konto funktionieren. Für Meetings, die ein anderes Konto hostet, muss deine eigene Meeting-SDK-App von Zooms Prüfung freigegeben sein.",
        other: "Die MeetingBar A40 wird auch als Zoom-Rooms-Appliance verkauft, und laut Yealink ist sie für Zoom zertifiziert.",
        edge: "other",
      },
      {
        criterion: "Google-Meet-Meetings",
        croom: "Der Raum tritt angemeldet als sein eigener Google-Workspace-Nutzer bei, mit Stummschalten, Kamera, Untertiteln, Layout, Chat und Host-Aktionen vom Tisch aus.",
        other: "Die MeetingBar-Seiten, die wir gelesen haben, erwähnen Google Meet nicht. Für eine andere Konferenz-App ist Yealinks Antwort der BYOD-Modus: Ein Laptop führt den Anruf, mit der Videobar als Kamera und Audiogerät.",
      },
      {
        criterion: "Anrufe über SIP und H.323",
        croom: "Nicht unterstützt.",
        other: "Der General Mode führt und empfängt Anrufe über SIP und H.323. Yealink führt ihn für die MeetingBar A10, A30 und A40 und die MeetingBoard-Serie auf.",
        edge: "other",
      },
      {
        criterion: "Den eigenen Laptop nutzen",
        croom: "Laptop mode, über einen USB-Umschalter und ein Relais am Raumgerät. Für diese Zeit ist der Kalender des Raums blockiert.",
        other: "Kabelgebundener BYOD-Modus: Ein Laptop an einem USB-C-Kabel nutzt die Videobar als seine Kamera, sein Mikrofon und seinen Lautsprecher.",
      },
      {
        criterion: "Tisch-Controller und Türanzeige",
        croom: "Ein Tischbildschirm und ein Türschild, die das Raumgerät bereitstellt, auf einem zweiten Pi, einem Tablet oder einem Wandpanel.",
        other: "Die Touch-Konsole CTP25, auf dem Tisch oder an der Wand. Yealinks Produktliste enthält außerdem das RoomPanel E2, eine Planungsanzeige für Besprechungsräume.",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
        other: "Yealink Management Cloud Service oder die eigene Konsole der Plattform, etwa das Teams Admin Center: Firmware-Updates für viele Geräte auf einmal, Alarme per E-Mail und geplante Aufgaben.",
        edge: "other",
      },
      {
        criterion: "Garantie und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Standardmäßig zwei Jahre Hardware-Garantie, laut Yealinks PrimeCare-Seite für seine Raumsysteme für Teams und Zoom. PrimeCare, in einigen Regionen von zertifizierten Partnern weiterverkauft, fügt bevorzugten Support und Ersatz am nächsten Werktag hinzu.",
        edge: "other",
      },
      {
        criterion: "Konten und Server",
        croom: "Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst (der Beitritt zu Jitsi Meet ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum).",
        other: "Yealink Management Cloud Service läuft auf Microsoft Azure. Eine Videobar, die für Teams Rooms oder Zoom Rooms eingerichtet ist, wird bei dieser Plattform angemeldet oder aktiviert.",
      },
    ],
    chooseOther: [
      "Deine Organisation trifft sich in Microsoft Teams. Croom tritt Teams-Meetings nur als externer Teilnehmer bei, über einen Dienst, den du einrichtest, und wurde nie in einem echten ausprobiert.",
      "Du willst eine zertifizierte Zoom-Rooms-Appliance, nicht einen Raum, der Zoom über eine SDK-App beitritt, die du selbst einreichst.",
      "Du willst ein fertiges Gerät mit zwei Jahren Hardware-Garantie statt eines Bausatzes aus Einzelteilen.",
      "Der Raum muss Anrufe über SIP oder H.323 führen.",
      "Deine Sicherheitsrichtlinie erlaubt keine Raumsteuerung, die ohne Anmeldung bereitgestellt wird, oder verlangt Zertifikate einer Zertifizierungsstelle, die deine Organisation verwaltet.",
    ],
    chooseCroom: [
      "Deine Organisation arbeitet mit Google Workspace und trifft sich in Google Meet, das die MeetingBar-Seiten, die wir gelesen haben, nicht erwähnen.",
      "Du willst keine Raumlizenz von irgendeiner Plattform und kein Herstellerkonto für das Raumsystem.",
      "Du willst einen Raspberry Pi und eine USB-Kamera und Freisprecheinrichtung nutzen, die du schon hast oder frei wählen kannst.",
      "Du willst Open-Source-Software, die du lesen und ändern kannst, und bist bereit, sie selbst zu pflegen.",
    ],
    faq: [
      {
        q: "Braucht eine Yealink MeetingBar eine Lizenz?",
        a: "Laut Yealinks Anleitungsseite zum Verbinden seiner Geräte brauchen sowohl Zoom Rooms als auch Microsoft Teams Rooms bestimmte Lizenzen für die jeweilige Plattform: eine Zoom-Rooms-Lizenz oder eine Lizenz für Microsoft Teams Rooms aus dem Microsoft 365 Admin Center.",
      },
      {
        q: "Kann eine MeetingBar Google Meet beitreten?",
        a: "Die Seiten der MeetingBar A40 und A50, die wir gelesen haben, nennen Microsoft Teams und Zoom und erwähnen Google Meet nicht. Für die Konferenz-App eines Drittanbieters antwortet Yealinks Seite der A50 mit dem BYOD-Modus: einen Laptop an die Videobar anschließen, die App öffnen und die Videobar als Audio- und Videogerät auswählen.",
      },
      {
        q: "Ist Croom für Zoom oder Google Meet zertifiziert?",
        a: "Nein. Croom ist ein unabhängiges Open-Source-Projekt. Es tritt Zoom über Zooms Meeting SDK bei und Google Meet als angemeldeter Google-Workspace-Nutzer, ohne Zertifizierung von einem der beiden Unternehmen.",
      },
      {
        q: "Kann Croom Meetings in Microsoft Teams beitreten wie eine MeetingBar?",
        a: "Nur über Azure Communication Services, das deine Organisation einrichtet und bezahlt: Der Raum tritt dann als externer Teilnehmer bei, wenn die Organisation des Meetings Gäste zulässt. Das ist an einer Simulation getestet und wurde nie in einem echten Teams-Meeting ausprobiert. Sonst leiht Laptop mode Kamera, Freisprecheinrichtung und Fernseher des Raums an einen Laptop am Tisch für diese Meetings.",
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
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs. Joan: ein Display für die Raumbuchung oder ein Raumsystem mit Türschild?",
    metaTitle: "Croom vs. Joan: Raumbuchungs-Display oder Raumsystem?",
    description:
      "Joan ist eine Raumbuchungs-Plattform mit ePaper-Türdisplays und Abo pro Gerät. Croom ist ein kostenloses Raumsystem, dessen Türschild in Google Kalender bucht.",
    intro:
      "Joan ist eine Arbeitsplatz-Plattform zum Buchen von Räumen, Schreibtischen, Parkplätzen und Ausstattung, mit eigenen ePaper-Displays für die Türen von Besprechungsräumen. Joans Seiten beschreiben Buchung und Displays, keine Kamera und keinen Weg, einem Videoanruf beizutreten. Croom ist kostenlose Open-Source-Software, die das Meeting auf dem Fernseher des Raums führt und außerdem ein Türschild bereitstellt. Diese Seite vergleicht also einen Teil von Croom, sein Türschild und das Buchen, mit dem, wofür Joan gemacht ist.",
    verdict:
      "Allein beim Buchen kann Joan viel mehr als Croom. Joan synchronisiert sich mit Google Workspace, Microsoft 365 und Exchange, gibt Räume frei, für die niemand eingecheckt hat, zeigt Auswertungen zur Nutzung, und seine ePaper-Displays laufen mit einem Akku, ohne Kabel. Crooms Türschild ist eine einzelne Seite, die der Raumcomputer bereitstellt. Es bucht in einem Google-Kalender oder in einem Microsoft-365-Raumpostfach, das noch nicht an einem echten Mandanten ausprobiert wurde, auf einem Bildschirm, den du selbst stellst und mit Strom versorgst, und es steht im lokalen Netzwerk ohne Anmeldung offen. Croom ist sinnvoll, wenn du das Videosystem des Raums und sein Türschild aus einem kostenlosen Projekt willst, das du selbst hostest, und ein junges Projekt ohne Hersteller-Support akzeptierst.",
    table: [
      {
        criterion: "Was es ist",
        croom: "Open-Source-Software (Apache License 2.0) für den Raumcomputer hinter dem Fernseher. Sie tritt dem Meeting bei und stellt einen Tischbildschirm und ein Türschild bereit.",
        other: "Eine Cloud-Plattform zum Buchen von Räumen, Schreibtischen, Parkplätzen und Ausstattung, mit Besucherverwaltung und Digital Signage, und Joans eigene ePaper-Türdisplays.",
      },
      {
        criterion: "Lizenz und Gebühr",
        croom: "Keine Lizenz, kein Croom-Konto, keine Gebühr.",
        other: "Ein Abo. Ein Tarif deckt Nutzer und Gerätelizenzen ab, und jeder Bildschirm, der mit Joan verbunden ist, braucht eine Gerätelizenz. Die Hardware wird separat gekauft. Joan bietet eine 30-tägige kostenlose Testphase an.",
        edge: "croom",
      },
      {
        criterion: "Hardware für die Türanzeige",
        croom: "Jeder kleine Bildschirm mit einem Browser, mit Strom und Netzwerk. Auf einem Wandpanel SMT1019 lässt eine App außerdem den Rand des Panels in der Statusfarbe leuchten.",
        other: "Joans ePaper-Displays. Das Joan 6 Pro ist kabellos, mit einem Akku, der laut Joan mit einer Ladung bis zu 6 Monate hält, und hat eine optionale PoE-Halterung. Joan läuft auch auf Tablets und LCD-Displays.",
        edge: "other",
      },
      {
        criterion: "Videomeetings",
        croom: "Der Raum tritt Zoom und Google Meet auf seinem Fernseher bei, mit den Bedienelementen auf dem Tischbildschirm. Er tritt auch Jitsi Meet auf einem Server bei, den du angibst (dieser Beitritt ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum).",
        other: "Dafür ist Joan nicht gemacht. Die Seiten, die wir gelesen haben, beschreiben keine Kamera, kein Mikrofon und keinen Weg, von einem Joan-Gerät aus einem Anruf beizutreten.",
        edge: "croom",
      },
      {
        criterion: "Kalender",
        croom: "Google Kalender oder ein Microsoft-365-Raumpostfach, mit Buchen an den Bildschirmen des Raums. Der Weg über Microsoft 365 ist nur an einer Simulation getestet.",
        other: "Google Workspace, Microsoft 365, Exchange und iCal.",
        edge: "other",
      },
      {
        criterion: "Buchen an der Tür",
        croom: "„Use now“ und „Book“ am Türschild, für 15 Minuten bis 4 Stunden, heute oder an einem der nächsten sechs Tage. Dafür braucht es einen Kalender, in den der Raum schreiben darf: Google Kalender oder ein Microsoft-365-Raumpostfach (nur an einer Simulation getestet).",
        other: "Buchen im Vorbeigehen am Display für 15, 30, 45 oder 60 Minuten, ohne App und ohne Anmeldung.",
      },
      {
        criterion: "Check-in und Freigabe ungenutzter Räume",
        croom: "Eine Buchung freizugeben, zu der niemand gekommen ist, gibt es, mit einer Kamera, die die Personen im Raum zählt. Das ist standardmäßig aus und nur an Simulationen getestet.",
        other: "Check-in an der Tür, und Räume werden automatisch freigegeben, wenn in dem Zeitfenster, das du festlegst, niemand eincheckt.",
        edge: "other",
      },
      {
        criterion: "Andere Wege zu buchen",
        croom: "Google Kalender selbst und der Tischbildschirm des Raums.",
        other: "Eine mobile App, das Webportal MyJoan, Outlook oder Google Kalender und ein Bot für Microsoft Teams und Slack.",
        edge: "other",
      },
      {
        criterion: "Auswertungen zur Nutzung",
        croom: "Keine Auswertungen zu Buchungen. Das Dashboard, das du hostest, zeigt den Status jedes Raums und seine Meetings, und wie viele Personen die Kamera gezählt hat, wo das eingeschaltet ist.",
        other: "Auslastung, Nachfragespitzen und Trends bei Buchungen, zu denen niemand erscheint (No-Shows), nach Raum, Etage oder Gebäude.",
        edge: "other",
      },
      {
        criterion: "Verwaltung und Zugriff",
        croom: "Ein Dashboard, das du selbst hostest. Die Seiten des Raums stehen jedem im lokalen Netzwerk ohne Anmeldung offen; nur „Settings“ (Einstellungen) liegt hinter einer PIN. Sie antworten über unverschlüsseltes HTTP und über HTTPS mit der eigenen Zertifizierungsstelle des Raums, der du jeden Bildschirm erst vertrauen lassen musst.",
        other: "Das Webportal MyJoan, mit Single Sign-on über Google oder Microsoft 365 und rollenbasiertem Zugriff. Geräte und Server kommunizieren über TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Wo die Daten liegen",
        croom: "Auf dem Raumcomputer. Keine Croom-Server, kein Konto, keine Telemetrie. Der Raum spricht mit Zoom, Google, deinem eigenen Dashboard und GitHub, und mit einem Jitsi-Meet-Server, wenn du einen angibst.",
        other: "In Joans Cloud, gehostet in Rechenzentren in der EU bei Google Cloud. Joan speichert die Kalendertermine der Räume für die nächsten drei Monate, mit Namen und E-Mail-Adressen der Organisatoren und Teilnehmer.",
      },
      {
        criterion: "Zertifizierung und Support",
        croom: "Keine. Ein junges Community-Projekt ohne Hersteller-Support, ohne Zertifizierung und ohne Garantie. Das Projekt hat es selbst noch nicht auf echter Hardware geprüft.",
        other: "Ein kommerzielles Produkt von Visionect; das Unternehmen ist nach ISO/IEC 27001:2022 zertifiziert. Die Seite des Joan 6 Pro führt eine einjährige beschränkte Garantie auf.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Du brauchst nur Raumbuchung und Türdisplays. Die Räume haben schon ein Videosystem oder brauchen keines.",
      "Deine Raumkalender liegen in Microsoft 365 oder Exchange. Croom liest ein Microsoft-365-Raumpostfach und bucht darin, wurde aber noch nicht an einem echten ausprobiert.",
      "Du willst Displays, die monatelang mit einem Akku laufen, ohne Kabel zur Tür.",
      "Du willst Check-in, die automatische Freigabe ungenutzter Räume und Auswertungen zur Nutzung über viele Räume hinweg.",
      "Du willst aus demselben Produkt auch Schreibtischbuchung, Besucherverwaltung oder Digital Signage.",
      "Deine Sicherheitsrichtlinie erlaubt keine Seiten, die ohne Anmeldung bereitgestellt werden, oder verlangt Zertifikate einer Zertifizierungsstelle, die deine Organisation verwaltet.",
    ],
    chooseCroom: [
      "Du willst das Videosystem des Raums und sein Türschild aus einem Projekt, ohne Abo für eines von beiden.",
      "Deine Räume werden in Google Kalender gebucht, und Buchen an der Tür und am Tisch ist alles, was du brauchst.",
      "Du willst, dass Buchungen zwischen dem Raumcomputer und Google bleiben, ohne einen weiteren Cloud-Dienst dazwischen.",
      "Du hast ein Tablet oder ein Wandpanel für die Tür, mit Strom und Netzwerk.",
      "Deine Räume sind in einem Netzwerk, dem du vertraust, und du akzeptierst ein junges Projekt ohne Hersteller-Support.",
    ],
    faq: [
      {
        q: "Tritt Joan Videomeetings bei?",
        a: "Joans Seiten beschreiben eine Plattform zum Buchen von Räumen, Schreibtischen, Parkplätzen und Ausstattung, mit Besucherverwaltung und Digital Signage. Die Seiten, die wir gelesen haben, beschreiben keine Kamera, kein Mikrofon und keinen Weg, von einem Joan-Gerät aus einem Anruf beizutreten. Joans Zoom-Integration wird so beschrieben, dass sie die Kalendertermine eines Zoom Room auf Joan-Geräten zeigt.",
      },
      {
        q: "Braucht ein Joan-Display ein Abo?",
        a: "Ja, laut Joans Seiten. Laut der Seite des Joan 6 Pro braucht das Gerät ein Abo, mit einer Joan-Gerätelizenz für jeden Bildschirm oder jedes Panel. Laut der Preisseite wird das Display selbst separat gekauft, und Personen, die Räume über Outlook oder Google Kalender buchen, werden nicht als Nutzer berechnet.",
      },
      {
        q: "Lässt sich Crooms Türschild ohne den Rest von Croom nutzen?",
        a: "Nein. Das Türschild ist eine Seite, die der Raumcomputer bereitstellt, unter seiner Adresse mit /sign am Ende, und es zeigt diesen einen Raum. Es gibt keine gehostete Version und keinen zentralen Buchungsdienst: Jeder Raum stellt sein eigenes Schild bereit.",
      },
      {
        q: "Kann Croom einen Raum in einem Microsoft-365-Kalender buchen?",
        a: "Ja, wenn der Raum in das Raumpostfach schreiben darf; mit Lesezugriff allein steht am Türschild dort, wo sonst die Schaltflächen wären, „Book this room in Outlook“ (Buche diesen Raum in Outlook). Das Lesen eines Microsoft-365-Kalenders und das Buchen darin sind nur an einer Simulation getestet, noch nicht an einem echten Mandanten.",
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
    updated: "2026-11-30",
  },
];
