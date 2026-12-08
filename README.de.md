# Croom

[English](README.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Open-Source-Konferenzräume auf einem Raspberry Pi.** Ein Pi hinter dem Fernseher tritt Meetings in Zoom und Google Meet bei, ein Touchscreen auf dem Tisch steuert das Meeting, ein kleiner Bildschirm an der Tür zeigt, ob der Raum frei ist, und ein Dashboard behält alle Räume im Blick. Es läuft in deinem Netzwerk, auf Hardware, die dir gehört.

### 👉 Die Website, auf Deutsch: **[croom.to/de](https://croom.to/de)**

| Der Tischbildschirm | In einem Meeting |
|---|---|
| ![Die Raumseite auf dem Tischbildschirm: die Buchungen von heute, „Join now“ und „Options“](deploy/zoom-marketplace/gallery-2-room-page.png) | ![Der Meeting-Bildschirm: Stummschalten, Kamera, Reaktionen, Teilnehmer und Verlassen](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **Der Fernseher zwischen den Meetings** | **Das Türschild** |
| ![Der Bildschirmschoner des Fernsehers mit dem Namen des Raums und der nächsten Buchung](deploy/zoom-marketplace/gallery-4-tv.png) | ![Das Türschild: der Status des Raums, die Uhrzeit und die Buchungen von heute](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Warum es Croom gibt

Ein Besprechungsraum braucht eines: Jemand kommt herein, drückt eine Schaltfläche, und das Meeting läuft auf dem Fernseher. Die Systeme, die das können, kosten Tausende pro Raum, dazu jeden Monat eine Lizenz, und sie binden den Raum an eine einzige Meeting-Plattform.

Croom erledigt dieselbe Aufgabe mit einem Raspberry Pi. Du musst bei uns kein Konto anlegen, zwischen dem Raum und seinen Meetings steht kein Cloud-Dienst, und die Software kostet nichts. Alles, was der Raum tut, steht in diesem Repository, zum Lesen und zum Ändern.

- **Was du sparst.** Ein lizenzierter Raum ist seine Hardware und danach eine Gebühr für jeden Raum, jedes Jahr. Ein Croom-Raum ist seine Hardware, einmal. [Was ein Besprechungsraum kostet](https://croom.to/de/cost) nennt die Listenpreise und ihre Quellen und hat einen Rechner.
- **Was deins bleibt.** Keine Lizenz, die du verlängern musst, keine Hersteller-Cloud, kein Konto: Niemand von außen kann einen Raum abschalten. Ein Meeting bei Zoom oder Google Meet läuft weiterhin auf deren Servern. Ein Meeting auf deinem eigenen Jitsi Meet-Server läuft auf deinem: Das ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum. [Was in deiner Hand bleibt und was nicht](https://croom.to/de/sovereignty).
- **Wie es im Vergleich dasteht.** [Croom neben Zoom Rooms, Google Meet-Hardware, Microsoft Teams Rooms, Cisco und Neat](https://croom.to/de/compare), mit Quellen und mit den Fällen, in denen das andere System die bessere Wahl ist.

## Ein Raum in drei Schritten

Du brauchst einen Raspberry Pi 4 (4 GB) oder 5 mit Raspberry Pi OS (64-bit, mit Desktop), einen Fernseher an seinem HDMI-Anschluss und eine USB-Kamera mit Mikrofon und Lautsprecher.

1. Führe auf dem Raumcomputer aus:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. Nach dem Neustart zeigt der Fernseher die Adresse der Raumseite, mit einem QR-Code.
3. Öffne sie auf deinem Handy und folge **Get started** (Loslegen). Das erste Meeting braucht eines von beiden: ein Google-Konto für den Raum, um Google Meet beizutreten, oder die Schlüssel einer Meeting-SDK-App von Zoom, um Zoom beizutreten.

Die [Anleitungen](https://croom.to/de/guides) gehen jeden Schritt durch: den Kalender, Zoom, Google Meet, das Türschild, den Fernseher und das Dashboard.

## Für regulierte Branchen und vertrauliche Arbeit

Für öffentliche Verwaltungen, das Gesundheitswesen, die Finanzbranche, Anwaltskanzleien und Forschungslabore lässt sich jede Zeile von Croom prüfen: Der Code ist öffentlich, unter der Lizenz Apache 2.0. Der Raum, seine Schlüssel und sein Dashboard laufen auf deiner eigenen Hardware und in deinem Netzwerk, und mit einem eigenen Server mit Jitsi Meet und Besprechungsnotizen auf einem eigenen Modell bleiben das Meeting und seine Notizen auf deinen Rechnern. Croom sendet nichts an seine Macher: keine Server, kein Konto, keine Telemetrie an sie. Nichts ändert sich, bevor du es sagst, denn ein Raum installiert eine neue Version nur, wenn jemand auf **Update** drückt; der Raumcomputer und der Raspberry Pi am Tisch kehren von selbst zur vorherigen zurück, wenn die neue nicht startet. Du kannst deine Räume auf einen Mirror des Codes in deinem eigenen Netzwerk zeigen lassen und sie auf einer Version halten, die du festlegst. Was noch fehlt: Croom hat keine Zertifizierung, wurde keinem unabhängigen Sicherheitsaudit unterzogen und nicht auf echter Hardware ausprobiert; Updates kommen von GitHub, sofern du keinen eigenen Mirror angibst, und Commits werden noch nicht auf ihre Signatur geprüft; und ein Meeting über Zoom, Google Meet oder Teams läuft auf den Servern dieser Unternehmen.

## Ehrlich gesagt

- Croom ist jung. Das meiste davon wurde in echten Konferenzräumen gebaut und betrieben, auf einem Raspberry Pi, in dem Fork, aus dem es stammt. Dieses Projekt hat es selbst noch nicht auf echter Hardware geprüft.
- Es tritt Zoom und Google Meet bei. Es tritt auch Jitsi Meet bei, auf einem Server, den du angibst ([Einrichtung](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)): Das ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, noch nicht in einem echten Raum. Microsoft Teams tritt es als externer Teilnehmer über Azure Communication Services bei, das deine Organisation einrichtet und bezahlt ([Einrichtung](docs/reference.md#join-microsoft-teams-through-azure-communication-services)): Das ist an einer Simulation getestet, nie in einem echten Teams-Meeting. Webex tritt es nicht bei: Für diese Meetings, und für ein Teams-Meeting, dem der Raum nicht beitreten kann, leiht Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch.
- Die Seiten des Raums stehen in deinem Netzwerk offen, ohne Anmeldung, über unverschlüsseltes HTTP und über HTTPS. HTTPS nutzt ein Zertifikat der eigenen Zertifizierungsstelle des Raums und schützt einen Bildschirm, sobald er dieser Zertifizierungsstelle vertraut; es wurde nicht auf echten Geräten ausprobiert. Nur „Settings“ (Einstellungen) liegt hinter einer PIN. Stell Räume in ein Netzwerk, dem du vertraust.
- Die eigenen Bildschirme des Raums (das Türschild, der Fernseher und die alltäglichen Bildschirme des Tischbildschirms) sprechen die Sprache des Raums, die du unter „Settings“ (Einstellungen), „Room“ (Raum), „Language“ (Sprache) wählst: Englisch oder eine der zehn Sprachen dieser Seite. „Settings“ und die Bildschirme hinter „Options“ (Optionen) bleiben auf Englisch. Die Übersetzungen hat noch kein Muttersprachler gelesen, und sie wurden bisher nur im Browser ausprobiert, noch nicht in einem echten Raum.

## Dokumentation

Diese Seite ist eine Kurzfassung. Die vollständige Dokumentation ist auf Englisch: das [README](README.md), der [Schnellstart](docs/quick-start.md) und die [Referenz](docs/reference.md).

Einen Fehler in dieser Übersetzung gefunden? [Eröffne ein Issue](https://github.com/amirhmoradi/croom.to/issues/new/choose).

## Lizenz

Croom steht unter der [Apache License 2.0](LICENSE). Der Code der Website, in `site/`, steht unter der AGPL-3.0, weil er aus dem von [Cachety](https://github.com/cachety/cachety) gebaut ist.
