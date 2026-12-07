import type { Guide } from "./types";

// German guides (de), informal "du" throughout.
// Plain text only: no links, no HTML, no markdown.
// Every step, name and limit comes from the English source (lib/guides/en.ts).
// The room's screens follow the room's language, English by default. Names of the room's buttons
// and screens stay in English, in German quotation marks, as a room shows them until its language
// is changed; the German gloss in parentheses on first mention is the word the German screens show
// (src/croom/control/static/i18n-de.js): keep the two the same. Names in Google's, Zoom's and the
// TV makers' own consoles stay as they were.
// 10.0.0.21 stands for the room device's address and 10.0.0.50 for the dashboard's, as in the manuals.

export const GUIDES_DE: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "So machst du aus einem Raspberry Pi ein Konferenzraumsystem",
    metaTitle: "Raspberry Pi als Konferenzraumsystem einrichten",
    description:
      "Mach aus einem Raspberry Pi ein Konferenzraumsystem: ein Befehl, die Adresse auf dem Fernseher, ein erstes Meeting, dann Tischbildschirm und Türschild.",
    intro:
      "Croom macht aus einem Raspberry Pi hinter dem Fernseher des Raums ein Konferenzraumsystem für Zoom und Google Meet. Fang mit dem Schnellstart an: ein Raum, ein Befehl. Bei mehreren Räumen bekommt jeder Raum eine vorbereitete Konfiguration; das steht weiter unten.",
    body: [
      { type: "h2", text: "Was du brauchst" },
      {
        type: "list",
        items: [
          "Einen Raspberry Pi 4 (4 GB) oder Pi 5, das offizielle Netzteil und eine microSD-Karte mit 32 GB. An seine Stelle kann ein PC treten, mit Debian 13 oder Ubuntu 24.04 LTS, ohne Desktop installiert: Diese Installation ist nur in Containern geprüft, noch nicht auf echter PC-Hardware.",
          "Ein HDMI-Kabel zum Fernseher des Raums sowie eine USB-Kamera und eine Freisprecheinrichtung. Croom wurde an der Logitech MeetUp entwickelt; jede USB-Kamera und Freisprecheinrichtung nimmt an Meetings teil.",
          "Dein Handy oder deinen Laptop, im selben Netzwerk wie der Raumcomputer.",
          "Für das erste Meeting eines von beiden: ein Google-Konto für den Raum, um Google Meet beizutreten, oder die Schlüssel einer Meeting-SDK-App von Zoom, um Zoom beizutreten.",
        ],
      },
      { type: "h2", text: "Raspberry Pi OS auf die Karte schreiben" },
      {
        type: "steps",
        items: [
          "Öffne auf deinem Computer den Raspberry Pi Imager. Wähle dein Pi-Modell, dann Raspberry Pi OS (64-bit) mit Desktop und deine microSD-Karte.",
          "Wenn der Imager Anpassungen anbietet, leg einen Hostnamen wie croom-room-1 fest, den Benutzernamen pi mit einem Passwort, das du aufbewahrst, dein WLAN und deine Zeitzone, und schalte SSH ein. Schreib die Karte.",
          "Steck die Karte in den Pi. Schließ den Fernseher über HDMI und Kamera und Freisprecheinrichtung über USB an, danach den Strom. Warte, bis der Desktop auf dem Fernseher erscheint.",
          "Öffne „Preferences“ (Einstellungen), dann „Raspberry Pi Configuration“, dann „System“, und schalte „Auto Login“ (automatische Anmeldung) ein, damit der Raum nach einem Stromausfall von selbst zurückkommt.",
        ],
      },
      { type: "h2", text: "Schnellstart: ein Raum" },
      {
        type: "p",
        text: "Öffne ein Terminal auf dem Raumcomputer oder verbinde dich per SSH, als dessen üblicher Benutzer. Du musst keine Datei bearbeiten:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Das dauert einige Minuten: Der Befehl lädt die Raumsoftware und einen Browser herunter. Ohne Namen wird der Raum nach dem Rechner benannt. Um ihm einen Namen zu geben, gib der ersten Zeile stattdessen dieses Ende:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Nach dem Neustart zeigt der Fernseher „Set up this room“ (Diesen Raum einrichten) und groß die Adresse der Raumseite, daneben dieselbe Adresse als QR-Code.",
          "Öffne die Adresse auf deinem Handy oder Laptop, oder richte die Kamera deines Handys auf den Code. Bei einem neuen Raum zeigt die Raumseite „Get started“ (Loslegen).",
          "Für Google Meet tippst du auf „Sign in to Google“ (Bei Google anmelden). Beim ersten Mal wählst du eine PIN mit 4 bis 8 Ziffern. Googles Anmeldeseite öffnet sich auf dem Fernseher, dein Handy wird zum Touchpad dafür, und „Type on the TV“ (Auf dem Fernseher tippen) blendet eine Tastatur ein. Melde dich mit dem Google-Konto des Raums an, dann tippe auf „Done“ (Fertig).",
          "Für Zoom tippst du auf „Add Zoom keys“ (Zoom-Schlüssel hinzufügen), dann auf „Type the keys“ (Schlüssel eintippen). Gib den SDK-Schlüssel und das SDK-Secret ein, tippe auf „Save the keys“ (Schlüssel speichern), dann auf „Restart now“ (Jetzt neu starten).",
          "Füg unter „Join with a link“ (Mit einem Link beitreten) einen Link ein oder tippe eine Zoom-Meeting-ID oder einen Meet-Code ein, und tippe auf „Join“ (Beitreten). Der Fernseher zeigt das Meeting, und dein Handy dessen Bedienelemente.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Nach dem ersten Meeting des Raums kehrt der Fernseher zu seinem Bildschirmschoner zurück, und „Get started“ verschwindet von der Raumseite. Ein Kalender, die Fernsehersteuerung, ein Tischbildschirm, ein Türschild und das Dashboard lassen sich jeweils später hinzufügen: Alles steht unter „Options“ (Optionen), dann „Settings“ (Einstellungen).",
      },
      {
        type: "warning",
        text: "Ehrlich gesagt: Das Projekt hat den Schnellstart noch nicht auf echter Hardware ausprobiert. Er läuft bei jeder Änderung in einem Container mit Debian 13, bis zur Adresse auf dem Fernseher und „Get started“ auf der Raumseite.",
      },
      { type: "h2", text: "Mehrere Räume: eine vorbereitete Konfiguration" },
      {
        type: "p",
        text: "Für mehrere Räume richtest du zuerst das Croom-Dashboard ein: Die Konfiguration jedes Raums fragt nach seiner Adresse und einem Token. Gib jedem Pi eine feste Adresse auf deinem Router (eine DHCP-Reservierung), damit die anderen Bildschirme ihn immer finden. Dann holst du in einem Terminal auf dem Pi, als der Desktop-Benutzer, die Software und legst die Konfigurationsdatei des Raums an:",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "Trag in der Datei den Namen des Raums ein und ersetze die drei REPLACE-Werte: die Adresse des Dashboards auf Port 3001, das Registrierungstoken von der Seite „Provisioning“ des Dashboards und die Google-Kalender-Adresse des Raums. Bleibt die Kalenderadresse, wie sie ist, arbeitet der Raum nur mit eingetippten Links, bis du sie unter „Settings“ (Einstellungen) nachträgst. Danach installierst und startest du den Raum:",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "Der Installer braucht 10 bis 20 Minuten. Führ ihn mit sudo aus dem Konto des Desktop-Benutzers aus, denn der Dienst läuft als dieser Benutzer. Sobald der Dienst gestartet ist, füllt der Bildschirmschoner des Raums den Fernseher, mit dem Namen des Raums, seinem Status und der Uhrzeit.",
      },
      {
        type: "p",
        text: "Öffne dann auf einem Laptop oder Handy im Büronetzwerk http://croom-room-1.local:8080 oder die IP-Adresse des Pi mit :8080. Tippe auf „Options“, dann auf „Settings“: Beim ersten Mal sollst du eine PIN mit 4 bis 8 Ziffern wählen, die jede Einstellung des Raums öffnet. Ehrlich gesagt: Ein erster Beitritt wird vielleicht abgewiesen. Zoom lehnt den Raum als automatisierten Gast ab, bis seine Zoom-Schlüssel auf dem Gerät liegen, und für Google Meet muss der Raum einmal als sein eigener Google-Workspace-Nutzer angemeldet werden. Für beides gibt es eine eigene Anleitung, ebenso für Google Kalender.",
      },
      { type: "h2", text: "Tischbildschirm und Türschild auf das Gerät richten" },
      {
        type: "p",
        text: "Keiner der beiden Bildschirme ist per Kabel mit dem Pi verbunden: Jeder braucht nur einen Browser, Strom und das Netzwerk. Für einen Tischbildschirm auf einem zweiten Raspberry Pi mit Touch-Display klonst du das Repository darauf wie oben und führst diesen Befehl mit der Adresse des Raum-Pi aus:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "Die Raumseite öffnet sich dann bei jeder Anmeldung im Vollbild, mit ihrer eigenen Bildschirmtastatur. Tippe dort auf „Options“, dann „Settings“, dann „Software“, und unter „Devices waiting to join“ (Geräte, die beitreten möchten) neben dem neuen Pi auf „Allow“ (Erlauben). Auf einem Tablet stellst du dieselbe Adresse als Startseite des Kiosk-Browsers ein. Für die Tür stellst du als Startseite eines kleinen Bildschirms diese Adresse mit /sign am Ende ein, zum Beispiel http://10.0.0.21:8080/sign. Nutze auf den Bildschirmen die IP-Adresse: Viele Tablets lösen .local-Namen nicht auf.",
      },
      {
        type: "warning",
        text: "Die Seiten des Raums stehen im lokalen Netzwerk absichtlich offen, über unverschlüsseltes HTTP auf Port 8080 und über HTTPS auf Port 8443. Wer sie erreichen kann, kann ein Meeting steuern und dessen Titel lesen. Nur „Settings“ liegt hinter der PIN. HTTPS nutzt ein Zertifikat der eigenen Zertifizierungsstelle des Raums und schützt einen Bildschirm, der ihr vertraut. Es wurde nicht auf echten Geräten ausprobiert. Stell Räume in ein Netzwerk, dem du vertraust.",
      },
    ],
    faq: [
      {
        q: "Welchen Raspberry Pi und welches System braucht es?",
        a: "Einen Raspberry Pi 4 mit 4 GB oder einen Pi 5, mit Raspberry Pi OS 64-bit mit Desktop, Bookworm oder Trixie. Oder einen PC (x86-64) mit Debian 13 oder Ubuntu 24.04 LTS, ohne Desktop installiert: Diese Installation ist nur in Containern geprüft, und ein PC hat keinen Laptop-Umschalter.",
      },
      {
        q: "Tritt der Raum Meetings von selbst bei?",
        a: "Nein. Nichts tritt einem Meeting von selbst bei oder verlässt es von selbst. Jemand drückt „Join now“ (Jetzt beitreten); das wird ab zehn Minuten vor einer Buchung angeboten.",
      },
      {
        q: "Kann er Microsoft Teams oder Webex beitreten?",
        a: "Webex noch nicht. Teams dort, wo deine Organisation Azure Communication Services einrichtet, an einer Simulation getestet und nie in einem echten Meeting. Der Raum tritt Zoom und Google Meet bei. Für andere Meetings kann Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch leihen, in Räumen, die mit dem dazugehörigen USB-Umschalter ausgestattet sind.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "So verbindest du einen Besprechungsraum mit Google Kalender",
    metaTitle: "Besprechungsraum mit Google Kalender verbinden",
    description:
      "Zeig die Google-Kalender-Buchungen eines Besprechungsraums auf seinen Bildschirmen: Raumressourcen, ein Dienstkonto mit Schlüssel, Freigabe, Prüfung.",
    intro:
      "Croom liest den eigenen Google-Workspace-Kalender jedes Raums. So erscheinen Buchungen auf dem Tischbildschirm und dem Türschild, und „Join now“ (Jetzt beitreten) tritt ihnen bei. Die Google-Hälfte erledigst du einmal für alle Räume; sie dauert etwa 30 Minuten. Die Geräte-Hälfte dauert etwa fünf Minuten pro Raum.",
    body: [
      { type: "h2", text: "Die Räume als Ressourcen anlegen" },
      {
        type: "p",
        text: "Du brauchst einen Super Admin von Google Workspace oder jemanden, der Gebäude und Ressourcen verwalten und ein Google-Cloud-Projekt anlegen darf.",
      },
      {
        type: "steps",
        items: [
          "Öffne die Admin-Konsole unter admin.google.com, dann „Directory“ (Verzeichnis), dann „Buildings and resources“ (Gebäude und Ressourcen), dann „Manage resources“ (Ressourcen verwalten).",
          "Drück unter „Buildings“ (Gebäude) einmal auf „Add building“ (Gebäude hinzufügen) und trag Name, Adresse und Etagen ein.",
          "Drück unter „Resources“ (Ressourcen) für jeden Raum auf „Add new resource“ (Neue Ressource hinzufügen). Wähle die Kategorie „Meeting space (room)“ (Besprechungsraum) und den Typ „Conference room“ (Konferenzraum), und gib ihm denselben Namen, den das Gerät verwendet, zum Beispiel Room 1.",
          "Öffne jeden Raum und kopiere seine „Resource email“ (E-Mail-Adresse der Ressource), die auf @resource.calendar.google.com endet. Das ist die Kalenderadresse des Raums.",
        ],
      },
      { type: "h2", text: "Ein Dienstkonto und seinen Schlüssel anlegen" },
      {
        type: "steps",
        items: [
          "Öffne die Cloud Console unter console.cloud.google.com, leg ein neues Projekt namens Croom an und achte darauf, dass es ausgewählt ist.",
          "Geh zu „APIs & Services“ (APIs und Dienste), dann „Library“ (Bibliothek), such nach Google Calendar API und drück „Enable“ (Aktivieren).",
          "Geh zu „IAM & Admin“ (IAM und Verwaltung), dann „Service accounts“ (Dienstkonten). Drück „Create service account“ (Dienstkonto erstellen), nenn es croom-rooms, drück „Create and continue“ (Erstellen und fortfahren), überspring die Rollen und drück „Done“ (Fertig).",
          "Öffne das Konto, geh zu „Keys“ (Schlüssel), drück „Add key“ (Schlüssel hinzufügen), dann „Create new key“ (Neuen Schlüssel erstellen), und wähle JSON. Eine Datei wird heruntergeladen. Benenn sie in google-service-account.json um.",
          "Kopiere die E-Mail-Adresse des Kontos. Sie endet auf .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "Wenn Google meldet, dass das Erstellen von Schlüsseln nicht erlaubt ist, ist die Organisationsrichtlinie „Disable service account key creation“ (Erstellen von Dienstkontoschlüsseln deaktivieren) aktiv; bei neueren Google-Cloud-Organisationen ist das der Standard. Schalte unter „IAM & Admin“, dann „Organization policies“ (Organisationsrichtlinien), ihre Erzwingung für das Projekt Croom aus und erstelle den Schlüssel noch einmal.",
      },
      {
        type: "warning",
        text: "Der Schlüssel ist ein Passwort für die Raumkalender. Halte ihn aus E-Mail und Chat heraus, kopiere ihn direkt auf die Geräte und lösch danach die heruntergeladene Kopie.",
      },
      { type: "h2", text: "Jeden Raumkalender freigeben" },
      {
        type: "steps",
        items: [
          "Geh einmalig in der Admin-Konsole zu „Apps“, dann „Google Workspace“, dann „Calendar“ (Kalender), dann „Sharing settings“ (Freigabeeinstellungen). Wähle unter „External sharing options for secondary calendars“ (Optionen für die externe Freigabe sekundärer Kalender) die Option „Share all information, and outsiders can change calendars“ (Alle Informationen freigeben, und Externe können Kalender ändern). Raumkalender zählen als sekundäre Kalender, und das Dienstkonto ist eine externe Adresse.",
          "Öffne calendar.google.com. Drück neben „Other calendars“ (Weitere Kalender) auf +, wähle „Browse resources“ (Ressourcen durchsuchen) und setz bei den Räumen ein Häkchen.",
          "Öffne für jeden Raum „Settings and sharing“ (Einstellungen und Freigabe). Füg unter „Share with specific people or groups“ (Für bestimmte Personen oder Gruppen freigeben) die E-Mail-Adresse des Dienstkontos hinzu und stell die Berechtigung auf „Make changes to events“ (Änderungen an Terminen vornehmen).",
        ],
      },
      {
        type: "p",
        text: "„Make changes to events“ ist die zusätzliche Berechtigung, die das Buchen an den Bildschirmen braucht. Ein Raum, der mit „See all event details“ (Alle Termindetails anzeigen) freigegeben ist, zeigt seine Buchungen, lässt sich aber weder am Türschild noch am Tisch buchen: Was dort gebucht wird, bleibt auf dem Gerät, bis die Freigabe geändert wird.",
      },
      { type: "h2", text: "Den Schlüssel über „Settings“ auf das Gerät bringen" },
      {
        type: "steps",
        items: [
          "Tippe auf dem Tischbildschirm, oder im Browser eines Laptops unter der Adresse der Raumseite, auf „Options“ (Optionen), dann „Settings“ (Einstellungen), gib die PIN ein und öffne „Calendar“.",
          "Gib die Adresse des Raumkalenders ein.",
          "Übergib den Schlüssel mit „Upload“ von einem Laptop oder mit „From USB stick“ (Vom USB-Stick); dafür liegt die .json-Datei auf der obersten Ebene eines Sticks, der im Raum-Pi steckt. Danach zeigt die Seite nur noch, wessen Schlüssel es ist und wann er gespeichert wurde.",
          "Die Seite meldet „Saved: applies after a restart“ (Gespeichert: gilt nach einem Neustart). Tippe auf „Restart now“ (Jetzt neu starten).",
        ],
      },
      { type: "h2", text: "Prüfen" },
      {
        type: "p",
        text: "Öffne „Settings“, dann „Check“ (Prüfen), und tippe auf „Calendar“. Die Antwort nennt das Konto, mit dem die Verbindung zustande kam, den Kalender des Raums und die nächsten Buchungen, und sie sagt, ob Türschild und Raumseite diesen Kalender buchen können. Dieselbe Prüfung läuft auch in einem Terminal auf dem Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Leg dann in Google Kalender einen Testtermin in ein paar Minuten an, mit dem Raum unter „Rooms“ (Räume) und einem Link zu Google Meet oder Zoom. Innerhalb einer Minute führt die Raumseite ihn unter „Today“ (Heute) auf, und zehn Minuten vor Beginn zeigt sie „Join now“.",
      },
    ],
    faq: [
      {
        q: "Funktioniert das ohne Google Workspace?",
        a: "Diese Anleitung braucht es: Jeder Raum ist eine Raumressource in der Admin-Konsole von Google Workspace. Stattdessen kann ein Raum ein Microsoft-365-Raumpostfach lesen. Er zeigt dann die Buchungen und tritt ihnen bei, und er bucht an seinen eigenen Bildschirmen, wenn er in das Postfach schreiben darf; dieser Weg ist nur an einer Simulation getestet. Die Schritte stehen in docs/reference.md im Repository.",
      },
      {
        q: "Was kann der Schlüssel?",
        a: "Er kann nur die Kalender lesen und buchen, die du für ihn freigegeben hast. Er bleibt auf dem Raumgerät. Um ihm den Zugriff zu entziehen, löschst du den Schlüssel auf der Seite „Keys“ des Dienstkontos in der Cloud Console.",
      },
      {
        q: "Was passiert, wenn Google nicht erreichbar ist?",
        a: "Der Raum behält eine lokale Kopie seines Tages und arbeitet weiter. Buchungen an seinen Bildschirmen bleiben auf dem Gerät und werden an Google Kalender gesendet, sobald Google wieder erreichbar ist.",
      },
      {
        q: "Warum fehlt eine Buchung auf den Bildschirmen des Raums?",
        a: "Der Raum wurde dem Termin nicht hinzugefügt, der Raum hat ihn abgelehnt, weil die Zeit schon belegt war, oder der Termin liegt mehr als 7 Tage in der Zukunft. Abgesagte Buchungen werden nie angezeigt.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "So tritt ein Konferenzraum Google Meet bei, ohne dass sich jemand anmeldet",
    metaTitle: "Google Meet vom Konferenzraum-Gerät aus beitreten",
    description:
      "Google Meet weist automatisierte Gäste ab. Gib jedem Raum einen eigenen Workspace-Nutzer, lass die Sitzung nicht ablaufen und melde ihn einmal am Tisch an.",
    intro:
      "Google Meet weist Gäste ab, die über einen automatisierten Browser kommen, und genau so tritt ein Raumgerät bei. Der Ausweg: Gib jedem Raum einen eigenen Google-Workspace-Nutzer und melde ihn einmal an. Danach drücken die Leute im Raum einfach „Join now“ (Jetzt beitreten).",
    body: [
      { type: "h2", text: "Warum Meet einen automatisierten Gast abweist" },
      {
        type: "p",
        text: "Meet akzeptiert den Browser eines Menschen als Gast. Denselben Browser weist es ab, wenn Software ihn steuert, mit der Meldung „You can't join this video call“ (Du kannst diesem Videoanruf nicht beitreten), denn ein gesteuerter Browser gibt zu erkennen, dass er automatisiert ist. Croom tarnt seinen Browser nie, um das zu umgehen. Stattdessen tritt der Raum angemeldet als Workspace-Nutzer bei, aus einem Browserprofil, das auf dem Gerät liegt. Ein angemeldeter Raum tritt den Meetings deiner Organisation bei, ohne anzuklopfen, und bittet bei allen anderen unter seinem eigenen Namen um Einlass.",
      },
      { type: "h2", text: "Ein Workspace-Nutzer pro Raum" },
      {
        type: "steps",
        items: [
          "Öffne in der Admin-Konsole „Directory“ (Verzeichnis), dann „Users“ (Nutzer), dann „Add new user“ (Neuen Nutzer hinzufügen). Zum Beispiel: Vorname Room, Nachname 1, primäre E-Mail-Adresse room1@example.com.",
          "Leg selbst ein starkes Passwort fest, statt Google eines erzeugen zu lassen, das bei der ersten Anmeldung geändert werden muss.",
          "Wiederhole das für jeden Raum. Der Anzeigename ist das, was Hosts sehen, wenn der Raum beitritt, also nimm dafür den Namen des Raums.",
        ],
      },
      {
        type: "p",
        text: "Das kostet eine Workspace-Nutzerlizenz pro Raum; die Lizenz jeder Edition funktioniert. Ein gemeinsames Konto für alle Räume ist billiger, aber dann erscheint jeder Raum in Meetings unter demselben Namen, und niemand kann sagen, welcher Raum welcher ist.",
      },
      { type: "h2", text: "Sitzungen, die nicht ablaufen" },
      {
        type: "steps",
        items: [
          "Leg unter „Directory“, dann „Organizational units“ (Organisationseinheiten), eine Einheit namens Meeting rooms an. Markiere die Raumnutzer in der Nutzerliste und verschieb sie mit „Change organizational unit“ (Organisationseinheit ändern) dorthin.",
          "Wähle unter „Security“ (Sicherheit), dann „Access and data control“ (Zugriffs- und Datenkontrolle), dann „Google session control“ (Google-Sitzungssteuerung) die Einheit Meeting rooms aus und stell die Dauer der Websitzung so ein, dass sie nie abläuft, oder auf die längste angebotene Auswahl.",
          "Unter „Security“, dann „Authentication“ (Authentifizierung), dann „2-Step Verification“ (Bestätigung in zwei Schritten), für dieselbe Einheit: Erlaube den Nutzern, sie einzuschalten, aber erzwinge sie nicht, damit die einmalige Anmeldung nur das Passwort braucht.",
        ],
      },
      {
        type: "warning",
        text: "Ohne die Sitzungseinstellung meldet Google die Räume nach seinem eigenen Zeitplan ab, und jemand muss jeden wieder anmelden. Wird ein Raum alle paar Wochen abgemeldet, ist die Einstellung nicht auf die Einheit Meeting rooms angewendet.",
      },
      { type: "h2", text: "Die einmalige Anmeldung, vom Tisch aus auf dem Fernseher" },
      {
        type: "steps",
        items: [
          "Tippe auf dem Tischbildschirm auf „Options“ (Optionen), dann „Settings“ (Einstellungen), gib die PIN ein und öffne „Meetings“. Hat der Raum noch keinen Anmeldeordner, tippe auf „Use /var/lib/croom/meet-profile“, dann auf „Restart now“ (Jetzt neu starten).",
          "Tippe auf „Sign in to Google“ (Bei Google anmelden). Googles Anmeldeseite füllt den Fernseher, und der Tisch zeigt ein Touchpad im Vollbild mit „Type on the TV“ (Auf dem Fernseher tippen), „Done“ (Fertig) und „Cancel“ (Abbrechen).",
          "Klick mit dem Touchpad auf das E-Mail-Feld auf dem Fernseher, dann gib mit „Type on the TV“ die Adresse des Raums ein, zum Beispiel room1@example.com. Gib das Passwort ein und bestätige Googles Abfragen auf dieselbe Weise.",
          "Wenn Google das Konto anzeigt, tippe auf „Done“. Der Tisch meldet „Signed in as“ (Angemeldet als) mit der Adresse, und der Fernseher bekommt seinen Bildschirmschoner zurück.",
        ],
      },
      {
        type: "p",
        text: "„Cancel“ oder 15 Minuten ohne Berührung ändern nichts. Solange der Raum in einem Meeting ist, wird die Anmeldung abgelehnt. Wenn der Tisch nicht benutzt werden kann, läuft dieselbe Anmeldung aus einem Terminal, über VNC, nachdem der Raumdienst gestoppt wurde. Hier ist pi der Benutzer, unter dem der Dienst läuft:",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Testen" },
      {
        type: "p",
        text: "Starte ein Meeting mit einem Konto aus deiner eigenen Organisation, tippe seinen Code oder Link auf dem Tischbildschirm ein und drück „Join“ (Beitreten). Der Raum ist nach etwa fünfzehn Sekunden im Meeting, und niemand muss ihn hereinlassen. Bei einem Meeting, das eine andere Organisation oder ein privates Google-Konto hostet, bittet der Raum unter seinem eigenen Namen um Einlass, und der Host hat fünf Minuten Zeit, ihn hereinzulassen.",
      },
      {
        type: "p",
        text: "Eine Grenze solltest du kennen: Die englischen Schaltflächenbeschriftungen, nach denen der Raum auf der Meeting-Seite von Meet sucht, sind noch nicht an einem echten Raumgerät bestätigt. Ein Bedienelement, dessen Schaltfläche nicht gefunden wird, wird ausgeblendet, statt falsch gedrückt zu werden.",
      },
    ],
    faq: [
      {
        q: "Was kann der Raum in einem Meet-Meeting vom Tisch aus?",
        a: "Stummschalten, Kamera, Hand heben, Untertitel, Layout, Reaktionen, die Teilnehmerliste mit „Pin“ (Anpinnen), Chat und Host-Aktionen. Der Tisch zeigt nur an, was Meet dem Raum in diesem Moment anbietet.",
      },
      {
        q: "Wo liegt die angemeldete Sitzung?",
        a: "Auf dem Raumgerät, in /var/lib/croom/meet-profile. Der Ordner gehört dem Benutzer des Raumdienstes und sonst niemandem. Um einem Raum den Zugriff zu entziehen, sperrst du seinen Nutzer in der Admin-Konsole.",
      },
      {
        q: "Die Raumseite meldet, die Anmeldung sei abgelaufen oder nie erfolgt. Was nun?",
        a: "Statt des Meetings ist Googles Anmeldeseite erschienen. Führ „Sign in to Google“ unter „Settings“, dann „Meetings“, noch einmal aus.",
      },
      {
        q: "Google verlangt bei der Anmeldung ein Telefon oder einen zweiten Faktor. Warum?",
        a: "Die Bestätigung in zwei Schritten wird für die Raumnutzer erzwungen. Stell die Einheit Meeting rooms so ein, dass sie erlaubt, aber nicht erzwungen ist, warte ein paar Minuten und versuch es noch einmal.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "So trittst du Zoom-Meetings von einem Raspberry Pi aus bei",
    metaTitle: "Zoom-Meetings von einem Raspberry Pi aus beitreten",
    description:
      "Zoom blockiert automatisierte Gäste im Webclient. So tritt ein Raspberry-Pi-Raum über Zooms Meeting SDK bei: App, Zooms Prüfung, Zugangsdaten-Datei.",
    intro:
      "Ein Croom-Raum tritt Zoom über Zooms Meeting SDK bei, den Weg, den Zoom für einen eigenen Client unterstützt. Meetings über dein eigenes Zoom-Konto funktionieren, sobald die Schlüssel der SDK-App auf dem Gerät liegen. Meetings, die andere Konten hosten, brauchen zuerst Zooms Prüfung, und die dauert Wochen.",
    body: [
      { type: "h2", text: "Warum der öffentliche Webclient den Raum abweist" },
      {
        type: "p",
        text: "An einem Raumgerät sitzt niemand an der Tastatur, also steuert Software seinen Browser. Zooms öffentlicher Webclient antwortet einem solchen Browser mit „Automated bots aren't allowed to join this meeting“ (Automatisierte Bots dürfen diesem Meeting nicht beitreten). Das ist Zooms Richtlinie, kein Problem mit dem Seitenaufbau, und Croom tarnt seinen Browser nicht, um sie zu umgehen. Ein Raum ohne Zugangsdaten-Datei fällt auf diesen Webclient zurück, und Zoom blockiert ihn.",
      },
      { type: "h2", text: "Die Meeting-SDK-App anlegen" },
      {
        type: "steps",
        items: [
          "Melde dich im App Marketplace unter marketplace.zoom.us als Kontoinhaber an oder als Admin, dessen Rolle die Berechtigung „Zoom for developers“ hat. Öffne „Develop“ und wähle „Build App“.",
          "Wähle „General App“ und drück „Create“. Zoom hat seinen alten App-Typ Meeting SDK in die General App überführt.",
          "Gib ihr unter „Basic Information“ einen Namen, zum Beispiel Croom rooms, und wähle „Admin-managed“.",
          "Öffne „Features“ und dort den Tab „Embed“, schalte „Meeting SDK“ ein und speichere. Lass die drei Schalter darunter aus.",
          "Füg unter „Scopes“ den Eintrag user:read:zak:admin hinzu. Mit einer leeren Scopes-Seite geht der Erstellungsablauf nicht weiter.",
          "Kopiere unter „App Credentials“ die Client ID und das Client Secret für „Development“.",
        ],
      },
      { type: "h2", text: "Was mit deinem eigenen Konto sofort funktioniert" },
      {
        type: "p",
        text: "Das Development-Schlüsselpaar tritt Meetings, die über dein eigenes Zoom-Konto gehostet werden, sofort bei. Wenn deine Räume nur solchen Meetings beitreten, leg die beiden Schlüssel auf das Gerät und hör hier auf.",
      },
      { type: "h2", text: "Was Zooms Prüfung hinzufügt" },
      {
        type: "p",
        text: "Zoom lässt eine SDK-App Meetings, die andere Konten hosten, erst beitreten, wenn Zoom die App geprüft hat, und seit März 2026 nur als angemeldeter Zoom-Nutzer. Für Meetings mit Kunden und Lieferanten brauchst du drei weitere Dinge:",
      },
      {
        type: "list",
        items: [
          "Die Prüfung. Wähle für die App „Request to publish“, füll den Eintrag und ein kurzes Technical Design Document aus, wähle die Zielgruppe „External Zoom users“ und reiche ein. Stell die App nach der Freigabe auf „Unlisted“ (nicht gelistet) und nutze ihre Client ID und ihr Client Secret für „Production“.",
          "Eine Server-to-Server-OAuth-App mit den Scopes user:read:zak:admin und user:read:token:admin, aktiviert. Kopiere ihre Account ID, ihre Client ID und ihr Client Secret.",
          "Einen Zoom-Nutzer für jeden Raum, vom Typ Basic, mit dem Namen des Raums als Anzeigenamen.",
        ],
      },
      {
        type: "p",
        text: "Womit du rechnen musst: Die Prüfung dauert Wochen, und Zoom bittet Entwickler, mindestens einen Monat im Voraus einzureichen. Zoom verlangte die Seiten mit Dokumentation, Datenschutzerklärung und Nutzungsbedingungen auf einer verifizierten Domain, die dir gehört, und ein Demovideo oder eine Live-Vorführung eines Raums beim Beitritt. Jede Organisation reicht ihre eigene App ein; eine gemeinsame Croom-App gibt es nicht. Eine ausgearbeitete Einreichung als Vorlage liegt im Repository unter deploy/zoom-marketplace/.",
      },
      {
        type: "warning",
        text: "Der Weg für fremde Hosts ist noch nicht an einem echten Meeting geprüft, das ein anderes Konto hostet. Lehnt Zoom nach der Freigabe weiterhin ab, bleibt als Ausweichlösung die eigene OAuth-Autorisierung der SDK-App, und die ist nicht gebaut.",
      },
      { type: "h2", text: "Die Zugangsdaten-Datei" },
      {
        type: "p",
        text: "Kopiere deploy/rooms/zoom-credentials.example.json nach zoom-credentials.json. Füll sdk_client_id und sdk_client_secret immer aus, und account_id, s2s_client_id, s2s_client_secret und room_user für fremde Meetings. Diese vier gehören zusammen: Füll alle aus oder keinen. Jeder Raum bekommt seine eigene Datei, weil room_user sich unterscheidet.",
      },
      {
        type: "steps",
        items: [
          "Tippe auf dem Tischbildschirm auf „Options“ (Optionen), dann „Settings“ (Einstellungen), gib die PIN ein und öffne „Meetings“.",
          "Übergib die Datei per Upload von einem Laptop oder von einem USB-Stick im Raum-Pi, oder tippe auf „Type the keys“ (Schlüssel eintippen) für die beiden SDK-Schlüssel.",
          "Tippe auf „Restart now“ (Jetzt neu starten).",
          "Öffne „Check“ (Prüfen) und tippe auf „Zoom keys“. Die Antwort endet mit „Ready“ (Bereit).",
        ],
      },
      {
        type: "p",
        text: "Dieselbe Prüfung läuft auch in einem Terminal auf dem Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "Braucht jeder Raum eine bezahlte Zoom-Lizenz?",
        a: "Nein. Der Zoom-Nutzer des Raums ist ein Basic-Nutzer, und der ist in einem bezahlten Konto kostenlos. Er hostet nie etwas.",
      },
      {
        q: "Ist die App nach Zooms Prüfung öffentlich?",
        a: "Nein. Geprüft heißt nicht öffentlich. Du stellst die App nach der Freigabe auf „Unlisted“ (nicht gelistet). Sie hat keine eigenen Bildschirme und keine eigene Anmeldung, ist also ohne die Zugangsdaten auf deinen Geräten nutzlos.",
      },
      {
        q: "Was kann der Raum in einem Zoom-Meeting vom Tisch aus?",
        a: "Stummschalten, Kamera, Hand heben, Reaktionen, Untertitel, Galerie- oder Sprecheransicht, Selbstansicht ausblenden, Teilnehmer, Chat (nur lesen), Host-Funktionen und „Magnify“ (Vergrößern), um einen geteilten Bildschirm bis zu 4-fach zu vergrößern. Die Schaltflächenbeschriftungen, nach denen er sucht, stammen aus den Dateien von Zooms Webclient 6.5.0, noch nicht aus einem echten Meeting; ein Bedienelement, dessen Schaltfläche nicht gefunden wird, wird ausgeblendet, statt falsch gedrückt zu werden.",
      },
      {
        q: "Wohin kommt der Kenncode des Meetings?",
        a: "Er kann im Link stehen, im Einladungstext, der in die Buchung eingefügt wurde, oder du tippst ihn in das Feld „Passcode“ ein, das auf dem Tischbildschirm bei einer bloßen Meeting-ID oder einem Link ohne Kenncode erscheint.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "So zeigst du auf einem Bildschirm an der Tür, ob ein Besprechungsraum frei ist",
    metaTitle: "Türschild: zeigen, ob ein Besprechungsraum frei ist",
    description:
      "Ein Schild an der Tür des Besprechungsraums: jeder Browser unter /sign, Status in Grün, Orange und Rot, Buchen an der Tür und die Lichtleiste des SMT1019.",
    intro:
      "Jeder Croom-Raum liefert eine Türschild-Seite, die sagt, ob der Raum frei ist, wer ihn hat und bis wann. Jeder kleine Bildschirm mit einem Browser kann sie zeigen. Auf einem Wandpanel SMT1019 lässt eine App außerdem den Rand des Panels in der Statusfarbe leuchten.",
    body: [
      { type: "h2", text: "Jeder Browser unter /sign" },
      {
        type: "steps",
        items: [
          "Bring einen kleinen Bildschirm an der Tür an, in einem Netzwerk, das das Raumgerät erreicht. Er braucht nur Strom und das Netzwerk, über PoE oder WLAN.",
          "Stell als Startseite seines Browsers die Adresse des Raumgeräts auf Port 8080 ein, gefolgt von /sign. Zum Beispiel: http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "Das Schild zeigt den Namen des Raums, den Namen der Organisation neben dem Logo, Uhrzeit und Datum und die nächsten drei Buchungen von heute; „This week“ (Diese Woche) zeigt die nächsten sieben Tage. Die Seite verlangt keine Anmeldung: Sie ist nur für das Büronetzwerk gedacht. Ihre Schaltflächen brauchen einen Touchscreen.",
      },
      { type: "h2", text: "Die Farben und was sie bedeuten" },
      {
        type: "list",
        items: [
          "Grün: frei. Gerade läuft nichts, und in den nächsten zehn Minuten beginnt nichts. Im Statusfeld steht zum Beispiel „Free until 1:00 PM“ (Frei bis 13:00 Uhr).",
          "Orange: beginnt gleich. Eine Buchung beginnt innerhalb von zehn Minuten.",
          "Rot: belegt oder gebucht. Ein Meeting oder eine Buchung läuft, zum Beispiel „Booked until 2:00 PM“ (Gebucht bis 14:00 Uhr).",
          "Grau: „Sign not connected“ (Schild nicht verbunden). Das Schild erreicht das Raumgerät nicht.",
        ],
      },
      {
        type: "p",
        text: "Der Status wird auf drei Arten gleichzeitig gezeigt, damit man ihn vom Flur aus lesen kann: ein farbiger Streifen am linken Rand, ein vollfarbiges Statusfeld unter dem Namen des Raums und ein Ring um die laufende Buchung.",
      },
      { type: "h2", text: "Buchen an der Tür" },
      {
        type: "p",
        text: "Zum Buchen muss der Raum mit einem Kalender verbunden sein, in den er schreiben kann: Google Kalender, so freigegeben, dass der Raum Termine ändern darf, oder ein Microsoft-365-Raumpostfach, in das der Raum schreiben darf. Ein Microsoft-365-Raum, der seinen Kalender nur lesen darf, zeigt seine Buchungen, und dort, wo sonst die Schaltflächen wären, steht „Book this room in Outlook“ (Buche diesen Raum in Outlook). Am Schild braucht niemand eine Anmeldung oder eine PIN.",
      },
      {
        type: "steps",
        items: [
          "Um einen freien Raum sofort zu nehmen, tippe auf „Use now“ (Jetzt nutzen). Tippe deinen Namen oder den Namen des Meetings ein, wähle eine Dauer und tippe auf „Start“. Das Schild wird rot.",
          "Um im Voraus zu buchen, tippe auf „Book“ (Buchen). Wähle den Tag, heute oder einen der nächsten sechs, dann eine freie Startzeit. Die Zeiten laufen im 15-Minuten-Takt von 8:00 AM bis 6:00 PM (8 bis 18 Uhr), sofern die Buchungszeiten nicht geändert wurden.",
          "Tippe einen Namen ein, wähle unter „How long“ (Wie lange) eine Dauer von 15 Minuten bis 4 Stunden und tippe auf „Book“.",
        ],
      },
      {
        type: "p",
        text: "Die Buchung landet im Google-Kalender des Raums. Eine Buchung, die an den Bildschirmen des Raums gemacht wurde und noch nicht begonnen hat, hat „Cancel“ (Stornieren) neben sich. „End now“ (Jetzt beenden) gibt es nur auf dem Tischbildschirm, damit niemand vom Flur aus ein Meeting beendet. Eine Buchung aus Google Kalender wird in Google geändert.",
      },
      {
        type: "tip",
        text: "Meeting-Titel sind öffentlich: Sie erscheinen auf dem Türschild. Nimm für ein vertrauliches Meeting einen neutralen Titel.",
      },
      { type: "h2", text: "Das Wandpanel SMT1019 und seine Lichtleiste" },
      {
        type: "p",
        text: "Das SMT1019 ist ein 10,1-Zoll-Wandpanel mit PoE, auf dem Android 14 läuft. Die App Croom Door Sign zeigt dieselbe Seite im Vollbild und lässt die LED-Leiste rund um das Panel leuchten: grün, wenn der Raum frei ist, gelb, wenn eine Buchung innerhalb von zehn Minuten beginnt, rot, wenn er belegt ist, und aus, wenn das Schild nicht verbunden ist.",
      },
      {
        type: "p",
        text: "Ist die App als Device Owner (Gerätebesitzer) des Panels eingerichtet, kann der Raum über „Settings“ (Einstellungen) auf dem Tischbildschirm das Panel neu starten, sein WLAN ändern und die App aktualisieren. Dafür braucht es ein Zurücksetzen auf Werkseinstellungen, die Release-APK über USB und ein paar adb-Befehle, etwa 30 Minuten pro Panel; sie stehen in android/door-sign/README.md im Repository. Die App kann außerdem als ONVIF-Kamera für UniFi Protect dienen; das ist standardmäßig aus.",
      },
      {
        type: "warning",
        text: "Das Neustarten, Aktualisieren und Umziehen eines Panels über „Settings“ ist bisher an Android-Simulationen geprüft, noch nicht an einem echten Panel. Ein App-Update lässt sich nicht rückgängig machen, weil Android nur eine neuere Version installiert.",
      },
      { type: "h2", text: "Die Auswahl unter „Options“" },
      {
        type: "p",
        text: "Das Aussehen des Schilds wählst du auf dem Tischbildschirm unter „Options“ (Optionen), dann „Door sign“ (Türschild), ohne PIN. Jedes Türschild des Raums folgt innerhalb weniger Sekunden.",
      },
      {
        type: "list",
        items: [
          "„Door sign background“ (Hintergrund des Türschilds): acht Fotos von Austin, Texas, unter einem marineblauen Schleier, oder „Plain“ (Schlicht), das nur das Marineblau lässt.",
          "„Your pictures“ (Deine Bilder): eigene Fotos, sobald der Raum welche hat. Du fügst sie unter „Settings“, dann „Door sign pictures“ (Türschild-Bilder) hinzu, hinter der PIN, auf einem Laptop oder Handy im Büronetzwerk: JPEG, PNG oder WebP, höchstens zwölf. Bisher ist das mit Bilddateien in einem Desktop-Browser gelaufen, noch nicht auf einem Raspberry Pi, einem Wandpanel oder einem Handy.",
          "„Football scores“ (Football-Ergebnisse): ein Streifen am unteren Rand für Texas, Michigan, Texas A&M und Missouri, alle standardmäßig aus. Solange eines eingeschaltet ist, liest das Raumgerät den öffentlichen Spielplan-Feed von ESPN.",
        ],
      },
    ],
    faq: [
      {
        q: "Muss der Türbildschirm das Panel SMT1019 sein?",
        a: "Nein. Jeder kleine Bildschirm mit einem Browser zeigt das Schild. Die Lichtleiste gehört zum SMT1019; auf einem anderen Android-Tablet zeigt die App das Schild ohne Lichter.",
      },
      {
        q: "Kann jemand von der Tür aus ein Meeting beenden?",
        a: "Nein. „End now“ gibt es nur auf dem Touchscreen am Tisch.",
      },
      {
        q: "Was zeigt das Schild, wenn das Raumgerät aus ist?",
        a: "Es wird grau und meldet „Sign not connected“, und die Lichtleiste des Panels geht aus. Es erholt sich von selbst, sobald das Raumgerät wieder antwortet.",
      },
      {
        q: "Braucht der Türbildschirm Internetzugang?",
        a: "Nein. Er muss nur das Raumgerät auf Port 8080 erreichen, über unverschlüsseltes HTTP. Mit Google spricht das Raumgerät.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "So steuerst du den Fernseher des Raums vom Besprechungstisch aus",
    metaTitle: "Den Fernseher des Raums vom Besprechungstisch aus steuern",
    description:
      "Koppel den Fernseher des Raums vom Tischbildschirm aus: LG, Samsung, Sony, Roku TV, Fire TV oder Google TV. „Find TVs“, Aufwecken, Fernbedienung, Touchpad.",
    intro:
      "Ein Croom-Raum steuert seinen Fernseher über das Netzwerk. Vom Tischbildschirm aus findest du den Fernseher, koppelst ihn einmal und bekommst Ein/Aus, Eingang, Lautstärke, eine vollständige Fernbedienung und ein Touchpad. Sechs Arten von Fernsehern lassen sich steuern; jeder andere HDMI-Bildschirm zeigt das Meeting trotzdem.",
    body: [
      { type: "h2", text: "Welche Fernseher, und was der Tisch mit jedem tun kann" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "Was an jedem Fernseher eingeschaltet sein muss" },
      {
        type: "list",
        items: [
          "LG webOS: „LG Connect Apps“ ein, und „Mobile TV On“ ein (manche Fernseher nennen es „Turn on via Wi-Fi“), sofern nicht „Quick Start+“ eingeschaltet ist. Such unter „Settings“ (Einstellungen), „General“ (Allgemein), „Devices“ (Geräte); neuere webOS-Versionen haben sie meist unter „TV Management“ (TV-Verwaltung) oder „External Devices“ (Externe Geräte).",
          "Samsung Tizen: „Power On with Mobile“ (Mit Mobilgerät einschalten) ein, in den Netzwerkeinstellungen des Fernsehers. Wenn der Fernseher immer wieder fragt, ob er Croom zulassen soll, stell „Access Notification“ (Zugriffsbenachrichtigung) im „Device Connection Manager“ (Geräteverbindungsmanager) auf „First Time Only“ (Nur beim ersten Mal).",
          "Sony Bravia: „IP control“ (IP-Steuerung), mit „Authentication“ (Authentifizierung) auf „Normal and Pre-Shared Key“, und „Remote start“ (Fernstart).",
          "Roku TV: „Control by mobile apps“ (Steuerung durch mobile Apps) auf „Enabled“ (Aktiviert), und „Fast TV start“ (Schneller TV-Start).",
          "Fire TV: „ADB debugging“ (ADB-Debugging), unter „Settings“, „My Fire TV“, „Developer options“ (Entwickleroptionen).",
          "Google TV: nichts am Fernseher.",
          "Alle: Fernseher und Raum-Pi im selben lokalen Netzwerk, und die Adresse des Fernsehers auf dem Router reserviert, damit sie gleich bleibt.",
        ],
      },
      { type: "h2", text: "„Find TVs“ und das Koppeln" },
      {
        type: "steps",
        items: [
          "Schalte den Fernseher ein und halte seine eigene Fernbedienung bereit.",
          "Tippe auf dem Tischbildschirm auf „Options“ (Optionen), dann „TV“, dann „Find TVs“ (Fernseher suchen). Nach ein paar Sekunden werden die Fernseher aufgelistet, die sich im Netzwerk unterscheiden lassen.",
          "Tippe neben dem Fernseher des Raums auf „Connect“ (Verbinden). Der Raum speichert die Marke, die Adresse und die MAC-Adresse, die er ermitteln konnte, und beginnt mit dem Koppeln.",
          "Koppel ihn. Bei einem LG oder einem Samsung bestätigst du die Croom-Anfrage mit der eigenen Fernbedienung des Fernsehers, innerhalb einer Minute. Bei einem Fire TV setzt du ein Häkchen bei „Always allow from this computer“ (Von diesem Computer immer erlauben), dann wählst du „Allow“ (Erlauben). Bei einem Sony oder einem Google TV tippst du am Tisch den Code ein, den der Fernseher zeigt. Ein Roku TV fragt nichts.",
          "Tippe auf „Change TV“ (Fernseher ändern) und öffne „Connection settings“ (Verbindungseinstellungen). Prüfe „TV MAC address“ (MAC-Adresse des Fernsehers) und „Room Pi input“ (Eingang des Raum-Pi), der HDMI 1 ist, sofern du ihn nicht änderst, dann tippe auf „Save connection“ (Verbindung speichern).",
        ],
      },
      {
        type: "p",
        text: "Dafür muss keine Konfigurationsdatei bearbeitet und nichts neu gestartet werden. Konnte die MAC-Adresse nicht ermittelt werden, gib die ein, die in den Netzwerkeinstellungen des Fernsehers für seine aktive Verbindung steht. Der Tisch verbindet sich auch ohne sie, aber zum Einschalten des Fernsehers wird sie gebraucht.",
      },
      { type: "h2", text: "Den Fernseher vor einem Meeting aufwecken" },
      {
        type: "p",
        text: "Ein LG oder ein Samsung wird mit einer Wake-on-LAN-Nachricht geweckt; deshalb ist seine MAC-Adresse wichtig. Die anderen vier bekommen den Einschaltbefehl außerdem über ihre eigene Verbindung, und das funktioniert, solange der Fernseher im Standby im Netzwerk bleibt. Standardmäßig weckt der Raum den Fernseher, wenn seine Software startet, und vor jedem Beitritt. Vor einem Beitritt schaltet er den Fernseher außerdem auf den Eingang des Raum-Pi um, auch aus dem laufenden Fernsehprogramm oder einer App heraus, außer bei einem Samsung. Ein Beitritt wartet bis zu 15 Sekunden auf den Fernseher und geht dann ohne ihn weiter. Ein Fernseher, der vom Tisch aus ausgeschaltet wurde, bleibt aus, bis ihn jemand einschaltet oder der nächste Beitritt beginnt.",
      },
      { type: "h2", text: "Die Fernbedienung" },
      {
        type: "p",
        text: "Du öffnest sie mit „Options“, dann „TV“, oder während eines Meetings mit „TV“ in der oberen Leiste: „Power“, „Input“, „Home“, „Menu“, die Lautstärke und „Mute“, die Programmtasten, ein rundes Steuerkreuz mit „OK“, „Back“, „Exit“, „Info“ und „Guide“, die Zifferntasten sowie die Wiedergabe- und Farbtasten. „Power“ verlangt ein zweites Tippen, um den Fernseher auszuschalten. „Input“ listet die Eingänge des Fernsehers auf; der des Raum-Pi ist mit Croom markiert. Einen Fernseher einzuschalten dauert bis zu etwa 23 Sekunden.",
      },
      { type: "h2", text: "Das Touchpad" },
      {
        type: "p",
        text: "Unter den Tasten gibt es drei Modi. „Pointer“ (Zeiger) macht aus dem Steuerkreuz ein Trackpad für den eigenen Cursor des Fernsehers, bei LG. „Room Pi mouse“ (Maus des Raum-Pi) bewegt eine virtuelle Maus auf dem Pi hinter dem Fernseher, um während eines Meetings einen Dialog auf dem Fernseher anzuklicken. „Full-screen touchpad“ (Touchpad im Vollbild) gibt einem der beiden den ganzen Tischbildschirm. Ein Finger bewegt, ein Tippen klickt, zwei Finger scrollen, und gedrückt halten und dann bewegen zieht.",
      },
      { type: "h2", text: "Was manche Fernseher nicht melden können" },
      {
        type: "p",
        text: "Die Samsung-Steuerung nutzt eine lokale Verbindung, ohne SmartThings-Konto. Darüber meldet der Fernseher nicht zuverlässig, welcher Eingang gerade aktiv ist, wie laut er ist oder ob er stummgeschaltet ist. Deshalb öffnet „Input“ das Quellenmenü des Fernsehers, statt direkt umzuschalten, „Mute“ schaltet den Ton um, und der Raum kann den HDMI-Eingang vor einem Beitritt nicht von selbst auswählen. „Pointer“ ist bei einem Samsung-Fernseher ausgeblendet.",
      },
      {
        type: "p",
        text: "Nur ein LG hat einen Zeiger für den eigenen Cursor des Fernsehers. Ein Roku TV und ein Fire TV melden weder ihre Lautstärke noch, ob sie stummgeschaltet sind; die Lautstärketasten funktionieren trotzdem. Ein Fire TV oder ein Google TV kann nicht sagen, welchen Eingang er zeigt, deshalb schaltet der Raum ihn bei jedem Beitritt um. Erscheint der Raum-Pi nicht, probier unter „Connection settings“ den nächsten Anschluss aus.",
      },
      {
        type: "warning",
        text: "Ehrlich gesagt, zum Stand der Tests: Keinen der sechs hat dieses Projekt an einem echten Fernseher laufen lassen. Fernbedienung, Koppeln und Touchpad sind an simulierten Fernsehern und einer simulierten Maus geprüft. Ein Raum bestätigt seinen eigenen Fernseher, wenn er zum ersten Mal benutzt wird.",
      },
    ],
    faq: [
      {
        q: "Nutzt es HDMI-CEC?",
        a: "Nein. Die gesamte Fernsehersteuerung läuft über das Netzwerk; deshalb müssen Fernseher und Raum-Pi im selben lokalen Netzwerk sein.",
      },
      {
        q: "„Find TVs“ listet nichts auf. Was soll ich prüfen?",
        a: "Dass der Fernseher eingeschaltet ist, dass bei einem LG „LG Connect Apps“ eingeschaltet ist und dass Fernseher und Raum-Pi im selben Netzwerk sind. Eine Firewall auf dem Pi, die eingehendes UDP blockiert, verbirgt jeden Fernseher.",
      },
      {
        q: "Der Fernseher fragt immer wieder nach dem Koppeln. Was nun?",
        a: "Der Fernseher hat den Tisch vergessen, zum Beispiel nach einem Zurücksetzen. Tippe auf „Forget TV“ (Fernseher vergessen), dann auf „Pair“ (Koppeln), und bestätige die neue Anfrage auf dem Fernseher mit dessen eigener Fernbedienung.",
      },
      {
        q: "Wer kann die Fernbedienung benutzen?",
        a: "Jeder im Netzwerk, der die Raumseite öffnen kann: Wie der Rest der Seite verlangt die Fernbedienung keine Anmeldung. Stell Räume in ein Netzwerk, dem du vertraust.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "So behältst du alle Besprechungsräume mit einem Dashboard auf einem Raspberry Pi im Blick",
    metaTitle: "Ein Dashboard für Besprechungsräume auf dem Raspberry Pi",
    description:
      "Betreib das Croom-Dashboard auf einem eigenen Raspberry Pi: alle Räume auf einen Blick, Installation mit einem Befehl, Token, nächtliche Backups, nur HTTP.",
    intro:
      "Das Croom-Dashboard ist ein kleiner Raspberry Pi im Büronetzwerk, der immer läuft und an den jeder Raum berichtet. Ein Befehl installiert es, und derselbe Befehl aktualisiert es. Plane etwa 30 Minuten ein; die meiste Zeit davon lädt und baut der Pi.",
    body: [
      { type: "h2", text: "Was es zeigt" },
      {
        type: "p",
        text: "Das Dashboard zeigt alle Räume auf einen Blick: welche Raumgeräte online sind, ihren Status und ihre Meetings. Unter jedem Raum führt es die Tischbildschirme und Türschilder des Raums auf, so wie der Raum sie meldet. Seine Seite „Provisioning“ erzeugt das Registrierungstoken, das jeder Raum braucht. Räume treten weiter Meetings bei, während das Dashboard aus ist. Sie werden nur als „Offline“ angezeigt, bis es wieder da ist.",
      },
      { type: "h2", text: "Was du brauchst" },
      {
        type: "list",
        items: [
          "Einen Raspberry Pi 4 oder Pi 5 mit mindestens 4 GB, sein offizielles Netzteil, ein Ethernet-Kabel und eine microSD-Karte mit 32 GB. Jeder andere 64-Bit-Docker-Host funktioniert auch.",
          "Einen Computer mit Raspberry Pi Imager und SSH. Der Dashboard-Pi braucht weder Bildschirm noch Tastatur.",
          "Die Zugangsdaten zu deinem Router, um die Adresse des Pi zu reservieren.",
        ],
      },
      {
        type: "tip",
        text: "Betreib das Dashboard auf einem eigenen Pi, nicht auf einem Raumgerät. Ein Raum-Pi ist während der Meetings beschäftigt, und er ist das Erste, was ausgesteckt oder neu installiert wird.",
      },
      { type: "h2", text: "Den Pi vorbereiten" },
      {
        type: "steps",
        items: [
          "Wähle im Raspberry Pi Imager Raspberry Pi OS Lite (64-bit). Leg den Hostnamen croom fest, einen Benutzernamen und ein Passwort, das du aufbewahrst, und deine Zeitzone, und schalte SSH ein. Überspring das WLAN und nimm das Kabel.",
          "Starte den Pi, warte zwei Minuten und melde dich von deinem Computer aus mit ssh pi@croom.local an, mit deinem Benutzernamen anstelle von pi.",
          "Tippe hostname -I, um die Adresse des Pi zu sehen, und reserviere diese Adresse dann in deinem Router (eine DHCP-Reservierung). Sie kommt in die Konfiguration jedes Raums.",
        ],
      },
      { type: "h2", text: "Die Installation mit einem Befehl" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "Der Installer installiert Docker, kopiert den Code nach /opt/croom-dashboard, schreibt die Geheimnisse einmalig in eine private Datei, baut und startet das Dashboard mit seiner PostgreSQL-Datenbank und richtet nächtliche Backups ein. Der Build dauert auf einem Pi etwa zehn Minuten. Die letzten Zeilen zeigen die Adresse des Dashboards, die Admin-E-Mail-Adresse und ein Passwort, das nur dieses eine Mal angezeigt wird, also kopiere es sofort. Öffne dann das Dashboard von einem Computer im Büronetzwerk, melde dich an und ändere das Passwort unter „Settings“ (Einstellungen).",
      },
      {
        type: "p",
        text: "Um später zu aktualisieren, führ den Installer noch einmal aus. Er holt den neuen Stand, baut neu und startet neu; Geräte, Nutzer und Token bleiben erhalten.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Registrierungstoken" },
      {
        type: "steps",
        items: [
          "Tippe unter „Provisioning“ den Namen des Raums ein und drück „Generate Token“ (Token erzeugen).",
          "Kopiere das Token, das unter „Enrollment Token“ angezeigt wird, in die Konfiguration dieses Raums, zusammen mit der Adresse des Dashboards auf Port 3001, zum Beispiel http://10.0.0.50:3001.",
          "Installiere den Raum oder starte ihn neu. Innerhalb einer Minute erscheint er unter „Devices“ (Geräte) als online.",
        ],
      },
      {
        type: "p",
        text: "Ein Token funktioniert einmal, und 24 Stunden lang. Der Raum tauscht es gegen einen eigenen Schlüssel, den er auf dem Gerät behält und mit dem er sich von da an ausweist. Wird ein Gerät neu installiert, erzeuge ein neues Token dafür. Bei einem Raum, der schon läuft, findest du die Adresse des Dashboards und das Token auch auf dem Tischbildschirm, unter „Settings“, dann „AI & dashboard“.",
      },
      { type: "h2", text: "Backups" },
      {
        type: "p",
        text: "Jede Nacht um 02:30 Uhr läuft von selbst ein Backup nach /var/backups/croom-dashboard, lesbar nur für root, und 14 Tage werden aufbewahrt. Um sofort eines zu erstellen:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "Unverschlüsseltes HTTP im Büronetzwerk" },
      {
        type: "warning",
        text: "Das Dashboard spricht unverschlüsseltes HTTP, ohne TLS. Es ist für das Büronetzwerk gedacht: Aus dem Internet ist nichts erreichbar, solange du keinen Port weiterleitest, und das verlangt die Einrichtung nie von dir. HTTPS ist nicht eingebaut.",
      },
      { type: "h2", text: "Hinter Single Sign-on oder auf Kubernetes" },
      {
        type: "p",
        text: "Ein eigener Reverse Proxy kann TLS und die Anmeldung deiner Organisation vor das Dashboard setzen. Das ist ein zweites Tor: Man meldet sich am Proxy an, dann am Dashboard selbst. Die Anleitung dazu ist deploy/dashboard/single-sign-on.md im Repository, und ihre beiden Beispiele sind nur an Simulationen gelaufen.",
      },
      {
        type: "p",
        text: "Eine Organisation, die Kubernetes betreibt, kann das Dashboard statt mit Docker Compose mit dem Helm-Chart in deploy/kubernetes/croom-dashboard installieren. Ehrlich gesagt: Das Chart wurde gerendert und gegen die Kubernetes-Schemas geprüft, aber noch nie auf einem echten Cluster installiert.",
      },
    ],
    faq: [
      {
        q: "Hören Räume auf zu funktionieren, wenn das Dashboard ausfällt?",
        a: "Nein. Räume treten weiter Meetings bei. Im Dashboard werden sie nur als „Offline“ angezeigt, bis es wieder da ist. Nach einem Stromausfall kommt das Dashboard innerhalb von etwa einer Minute von selbst zurück.",
      },
      {
        q: "Gibt es eine gehostete Version des Dashboards?",
        a: "Nein. Es gibt keine Croom-Cloud und kein Konto. Das Dashboard läuft auf deinem eigenen Raspberry Pi oder Docker-Host, in deinem eigenen Netzwerk.",
      },
      {
        q: "Ich habe das Admin-Passwort vergessen. Was nun?",
        a: "Lösch den Admin-Nutzer aus der Datenbank und starte das Dashboard neu: Beim nächsten Start wird der Admin aus der privaten Einstellungsdatei neu angelegt. Die beiden Befehle stehen in deploy/dashboard/README.md im Repository.",
      },
      {
        q: "Was macht ein Update mit der Datenbank?",
        a: "Bei jedem Start aktualisiert das Dashboard zuerst die Tabellen, die eine ältere Version angelegt hat, ohne eine Zeile zu löschen, und legt dann die fehlenden Tabellen an. Nach einem Update von einer Version ohne Geräteschlüssel registriert sich jeder Raum einmal neu, mit einem neuen Token; Nutzer, Räume und ihr Verlauf bleiben erhalten.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "So nutzt du Kamera und Fernseher des Raums für ein Teams- oder Webex-Meeting vom Laptop aus",
    metaTitle: "Raumkamera und Fernseher für Teams oder Webex nutzen",
    description:
      "Für Webex oder ein Teams-Meeting, dem der Raum nicht beitreten kann: Laptop mode leiht Kamera, Freisprecheinrichtung und Fernseher einem Laptop am Tisch.",
    intro:
      "Ein Croom-Raum tritt Zoom und Google Meet bei, und Microsoft Teams dort, wo deine Organisation Azure Communication Services eingerichtet hat (an einer Simulation getestet, nie in einem echten Meeting). Webex tritt er nicht bei. Für ein Webex-Meeting oder ein Teams-Meeting, dem der Raum nicht beitreten kann, übergibt Laptop mode (Laptop-Modus) Kamera, Mikrofone und Lautsprecher des Raums an einen Laptop am Tisch und bringt den Laptop auf den Fernseher, ohne dass jemand die Geräte des Raums aussteckt.",
    body: [
      { type: "h2", text: "Was Laptop mode macht" },
      {
        type: "p",
        text: "Die Logitech MeetUp des Raums, also Kamera, Mikrofone und Lautsprecher in einem USB-Gerät, gehört normalerweise dem Pi hinter dem Fernseher. Tippt jemand auf dem Tischbildschirm auf „Laptop“, wechselt die MeetUp zu einem USB-Kabel auf dem Tisch, und der Fernseher schaltet auf den HDMI-Eingang des Laptops um. Der Laptop führt das Meeting in seiner eigenen App, mit der MeetUp als Kamera, Mikrofon und Lautsprecher. Wenn die Buchung endet oder jemand auf „Back to room“ (Zurück zum Raum) tippt, wechselt alles zurück, und „Join now“ (Jetzt beitreten) funktioniert wie zuvor.",
      },
      {
        type: "p",
        text: "Solange der Laptop die MeetUp hat, lehnt der Raum es ab, einem Meeting beizutreten, und meldet: „The camera is on the laptop: press Back to room first.“ (Die Kamera ist am Laptop: Drück zuerst „Back to room“.) Kameraausrichtung und Lautstärke des Raums liegen in dieser Zeit beim Laptop.",
      },
      { type: "h2", text: "Der USB-Umschalter und das Relais, die es braucht" },
      {
        type: "list",
        items: [
          "Ein Raspberry Pi als Raumcomputer. Ein PC hat keine GPIO-Stiftleiste für das Relais, also hat er keinen Laptop-Umschalter.",
          "Ein USB-Umschalter ATEN US234: die MeetUp an einem seiner Geräteanschlüsse, der Raum-Pi an Computeranschluss 1 und ein Kabel zum Tisch an Computeranschluss 2.",
          "Ein Relais an GPIO 17 des Raum-Pi (Pin 11 der Stiftleiste), verdrahtet über die beiden Kontakte des Ferntasters des US234. Der Raum drückt den Taster über das Relais, und der Taster lässt sich weiter von Hand drücken.",
          "Ein HDMI-Kabel vom Tisch zu einem eigenen Eingang am Fernseher, für das Bild des Laptops.",
        ],
      },
      {
        type: "p",
        text: "Um das Relais einzubauen, öffnest du das Gehäuse des Ferntasters und lötest an jeden Kontakt einen Draht. Die Verdrahtung steht in docs/superpowers/specs/2026-10-27-laptop-switch-design.md im Repository.",
      },
      {
        type: "warning",
        text: "Ehrlich gesagt: Laptop mode ist noch nie mit dem echten ATEN US234 und Relais gelaufen. Jeder Test bisher nutzt einen simulierten Umschalter, und die USB-ID der MeetUp, 046d:0866, muss noch bestätigt werden. Führ „Test the switch“ (Umschalter testen) aus, bevor du dich darauf verlässt.",
      },
      { type: "h2", text: "Einschalten" },
      {
        type: "steps",
        items: [
          "Tippe auf dem Tischbildschirm auf „Options“ (Optionen), dann „Settings“ (Einstellungen), gib die PIN ein und öffne „Laptop switch“ (Laptop-Umschalter). Schalte „Laptop mode“ ein und tippe auf „Restart now“ (Jetzt neu starten).",
          "Zurück unter „Laptop switch“ tippst du auf „Test the switch“. Der Test schaltet die MeetUp hinüber und zurück und sagt, was er gesehen hat.",
          "Öffne unter „Options“, dann „TV“, die „Connection settings“ (Verbindungseinstellungen) und wähle unter „Laptop input“ (Laptop-Eingang) einen HDMI-Eingang, der nicht der des Raum-Pi ist. Bleibt er auf „Not set“ (Nicht festgelegt), lässt Laptop mode den Fernseher in Ruhe.",
        ],
      },
      {
        type: "p",
        text: "In einem Terminal auf dem Pi, bei gestopptem Raumdienst, weil dieser den Pin belegt, zeigt dieser Befehl den Pin und wo die MeetUp gerade ist:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Vom Tisch aus starten und beenden" },
      {
        type: "steps",
        items: [
          "Steck das USB-Laptopkabel des Raums in deinen Laptop, und auch das HDMI-Kabel des Fernsehers, wenn du deinen Bildschirm zeigen willst.",
          "Tippe auf dem Hauptbildschirm des Tischs auf „Laptop“. Läuft deine Buchung gerade, schaltet er mit einem Tippen um. Ist der Raum frei, wähle unter „Use a laptop for“ (Laptop nutzen für) eine Dauer und tippe auf „Switch to laptop“ (Zum Laptop wechseln).",
          "Der Tisch meldet „The camera, microphones and speaker are on the laptop until“ (Kamera, Mikrofone und Lautsprecher sind am Laptop bis), mit der Endzeit.",
          "Öffne in Teams oder deiner anderen App die Audio- und Videoeinstellungen und wähle Logitech MeetUp als Kamera, Mikrofon und Lautsprecher.",
          "Wenn du fertig bist, tippe auf „Back to room“. Das passiert auch von selbst, wenn die Buchung endet.",
        ],
      },
      { type: "h2", text: "Die Buchung, die es hält" },
      {
        type: "p",
        text: "Läuft gerade eine Buchung, nutzt Laptop mode sie: Der Raum holt sich die MeetUp an ihrem Ende zurück und folgt dem Ende, wenn jemand es in Google Kalender verschiebt. Ist nichts gebucht, bucht Laptop mode den Raum ab dieser Minute als „Laptop“ für die gewählte Dauer, sodass Türschild und Google Kalender den Raum als belegt zeigen. „Back to room“ beendet nur eine Buchung, die Laptop mode selbst angelegt hat; eine Buchung von jemand anderem wird nie angetastet. Ein Raum ohne Google-Kalender verleiht die MeetUp ohne Ende und ohne Buchung.",
      },
    ],
    faq: [
      {
        q: "Kann der Raum einem Teams- oder Webex-Meeting direkt beitreten?",
        a: "Webex nein. Teams nur dort, wo deine Organisation es über Azure Communication Services eingerichtet hat, und das ist nur an einer Simulation getestet. Eine Webex-Buchung oder eine Teams-Buchung, der der Raum nicht beitritt, erscheint trotzdem auf dem Türschild und dem Tisch, damit alle wissen, dass der Raum belegt ist, aber sie hat keine Schaltfläche „Join“ (Beitreten).",
      },
      {
        q: "Was, wenn der Raum keinen USB-Umschalter hat?",
        a: "Dann gibt es keine Schaltfläche „Laptop“. Tritt von deinem Laptop aus bei, mit dessen eigener Kamera und eigenem Mikrofon oder mit einem Headset. Um deinen Bildschirm zu zeigen, steck das HDMI-Kabel des Fernsehers ein, falls der Raum eines hat, und wähle den Eingang am Tisch mit „TV“, dann „Input“ (Eingang).",
      },
      {
        q: "Der Fernseher zeigt meinen Laptop nicht. Was nun?",
        a: "Tippe am Tisch auf „TV“ und wähle mit „Input“ (Eingang) den Eingang des Laptops. Der Raum kann ihn nicht für dich umschalten, wenn kein „Laptop input“ festgelegt ist, wenn der Fernseher nicht antwortet oder bei einem Samsung-Fernseher.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "So nutzt du einen Mini-PC als Raumcomputer im Konferenzraum, mit Debian oder Ubuntu",
    metaTitle: "Mini-PC als Konferenzraum-Computer: Debian oder Ubuntu",
    description:
      "Stell statt eines Raspberry Pi einen Mini-PC hinter den Fernseher: Debian 13 oder Ubuntu 24.04 LTS ohne Desktop, ein Installer, und was noch ungeprüft ist.",
    intro:
      "Der Raumcomputer hinter dem Fernseher kann statt des Raspberry Pi ein gewöhnlicher PC sein, etwa ein Mini-PC oder ein NUC. Die Raumsoftware ist auf beiden dieselbe. Ehrlich gesagt, gleich zu Beginn: Ein PC wurde noch nicht in einem Raum ausprobiert. Die PC-Installation ist nur in Containern geprüft, also betrachte den ersten PC-Raum als Versuch.",
    body: [
      { type: "h2", text: "Was du brauchst" },
      {
        type: "list",
        items: [
          "Einen PC mit einem 64-Bit-Prozessor von Intel oder AMD (x86-64), etwa einen Mini-PC oder einen NUC, und ein HDMI-Kabel zum Fernseher des Raums.",
          "Debian 13 (trixie) oder Ubuntu 24.04 LTS (noble), ohne Desktop-Umgebung installiert. Jedes andere System und jede andere Version dieser beiden wird abgelehnt. macOS und Windows werden nicht unterstützt.",
          "Eine USB-Kamera und eine Freisprecheinrichtung. Croom wurde an der Logitech MeetUp entwickelt; jede USB-Kamera und Freisprecheinrichtung nimmt an Meetings teil.",
          "Dein Handy oder deinen Laptop im selben Netzwerk und, für das erste Meeting, ein Google-Konto für den Raum oder die Schlüssel einer Meeting-SDK-App von Zoom.",
        ],
      },
      { type: "h2", text: "Das System ohne Desktop installieren" },
      {
        type: "steps",
        items: [
          "Für Debian 13: Entferne im Debian-Installer bei „Software selection“ (Softwareauswahl) das Häkchen beim Desktop und behalte „SSH server“ (SSH-Server) und „standard system utilities“ (Standard-Systemwerkzeuge).",
          "Für Ubuntu 24.04 LTS: Installiere Ubuntu Server, nicht die Desktop-Ausgabe.",
          "Leg bei der Installation ein Benutzerkonto an. Der Raum läuft unter diesem Konto.",
          "Schließ den Fernseher über HDMI und Kamera und Freisprecheinrichtung über USB an, und verbinde den PC mit dem Netzwerk.",
        ],
      },
      {
        type: "p",
        text: "Warum ohne Desktop: Der Installer fügt den hinzu, auf dem sich der Browser des Fernsehers öffnet. Ein PC, der schon einen eigenen Desktop startet, etwa den von GNOME oder KDE, wird mit den Worten „This PC already starts a desktop of its own“ (Dieser PC startet schon einen eigenen Desktop) abgelehnt, und nichts an ihm wird geändert.",
      },
      { type: "h2", text: "Croom installieren" },
      {
        type: "p",
        text: "Für einen einzelnen Raum musst du keine Datei bearbeiten. Melde dich mit dem Konto an, das du angelegt hast, an der Tastatur oder per SSH, hol das Repository und führ den Installer aus. Ohne Namen wird der Raum nach dem Rechner benannt:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installiert kein sudo, wenn root ein Passwort bekommt. Auf einem solchen PC wirst du root und führst den Installer stattdessen mit dem Namen des Raumbenutzers aus:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "Nach dem Neustart zeigt der Fernseher „Set up this room“ (Diesen Raum einrichten) und die Adresse der Raumseite, daneben einen QR-Code. Ein PC, der ohne Desktop installiert wurde, antwortet auf keinen .local-Namen, deshalb zeigt der Fernseher die Adresse nur in Zahlen. Öffne sie auf deinem Handy oder Laptop: Alles Weitere steht unter „Options“ (Optionen), dann „Settings“ (Einstellungen), wie bei einem Raspberry Pi. Bei mehreren Räumen bekommt jeder PC eine vorbereitete Konfiguration, wie es die Anleitung zum Raspberry Pi beschreibt.",
      },
      { type: "h2", text: "Was der Installer auf einem PC tut" },
      {
        type: "steps",
        items: [
          "Er prüft den PC und ändert nichts an einem, den er nicht einrichten kann. Das System muss Debian 13 oder Ubuntu 24.04 LTS sein, von systemd gestartet, ohne eigenen Desktop, und jedes Paket, das der Raum braucht, muss installierbar sein. Jede Ablehnung endet mit „Nothing was changed“ (Nichts wurde geändert).",
          "Er holt die Software des Raums: die Systempakete, die Raumsoftware als Release, den Meeting-Browser sowie die Konfiguration und die Schlüssel des Raums. Bricht dieser Schritt ab, wurde nichts aktiviert, und der PC startet wie zuvor. Führ den Installer noch einmal aus.",
          "Erst dann richtet er den PC so ein, dass er den Raum startet. Der Benutzer des Raums wird beim Hochfahren angemeldet, direkt in einen schlichten Desktop ohne Leiste und ohne Symbole, der Fernseher wird auf 1920 mal 1080 bei 60 Hz eingestellt, und die beiden Dienste des Raums werden aktiviert.",
        ],
      },
      {
        type: "p",
        text: "Den Installer noch einmal auszuführen ist jederzeit gefahrlos, und so wird ein PC auch von Hand aktualisiert.",
      },
      { type: "h2", text: "Was anders ist als bei einem Raspberry Pi" },
      {
        type: "list",
        items: [
          "Kein Laptop-Umschalter. Ein PC hat keine GPIO-Stiftleiste für das Relais; deshalb sagt „Settings“, dann „Laptop switch“ (Laptop-Umschalter), warum, ohne Felder und ohne „Test the switch“ (Umschalter testen).",
          "Kein VNC und kein Symbol „Start Croom“ (Croom starten). Melde den Raum vom Tisch aus bei Google an, unter „Settings“, dann „Meetings“, dann „Sign in to Google“ (Bei Google anmelden).",
          "Schlüssel nur per Upload. Ein schlichter Desktop bindet von selbst keinen USB-Stick ein, deshalb findet „From USB stick“ (Vom USB-Stick) keinen: Nutze „Upload“ von einem Laptop.",
          "„Settings“, dann „Network“ (Netzwerk), hat vielleicht nichts zu zeigen. Ein PC, der ohne Desktop installiert wurde, richtet sein Netzwerk ohne NetworkManager ein, und der Installer lässt das unangetastet. Ist NetworkManager installiert und verwaltet er die Schnittstelle, funktioniert die Seite wie bei einem Pi.",
          "Bleibt der Fernseher nach einem Software-Update über „Settings“ schwarz, führ den Installer noch einmal aus. Nur der Installer fügt die Systembibliotheken hinzu, die ein neuerer Meeting-Browser vielleicht einmal braucht.",
          "Auf den Bildschirmen steht weiterhin „TV Pi“, „Room Pi mouse“ und „Touch Pi“. Das sind Namen auf der Seite, keine Prüfungen der Hardware.",
        ],
      },
      {
        type: "p",
        text: "Sollte der Dienst des Raums einmal stoppen, starte ihn per SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "Der Tischbildschirm auf einem PC" },
      {
        type: "p",
        text: "Ein zweiter PC kann der Tischbildschirm sein, nur mit Debian 13. Ubuntu wird dort abgelehnt, weil sein Chromium ein Snap ist. Klone das Repository darauf, führ diesen Befehl mit der Adresse des Raumcomputers aus und starte den PC dann einmal neu:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "Die Raumseite öffnet sich dann bei jedem Start im Vollbild. Sie läuft mit 1,5-facher Skalierung, gewählt für ein Touch-Panel mit 1920 mal 1200, und dafür gibt es noch keine Einstellung: Auf einem Touchscreen anderer Größe passt die Seite vielleicht nicht.",
      },
      { type: "h2", text: "Was geprüft ist und was nicht" },
      {
        type: "p",
        text: "Alles hier lief bei jeder Änderung in Wegwerf-Containern mit Debian 13 und Ubuntu 24.04: die Ablehnungen, die Pakete, die Installation als Release, die Unit-Dateien der Dienste, die Raumseite, das Türschild und die Fernseher-Seite, die auf Port 8080 antworten, und der Browser des Fernsehers, der sich auf einem Desktop ohne Bildschirm öffnet. Nichts lief auf echter PC-Hardware.",
      },
      {
        type: "warning",
        text: "Nicht geprüft, weil ein Container es nicht zeigen kann: die Anmeldung beim Hochfahren, das Bild auf einem echten Fernseher, eine echte Kamera, ein echtes Mikrofon und ein echter Lautsprecher, Ton über HDMI, die virtuelle Maus, ein echtes Meeting in Zoom oder Google Meet, „Sign in to Google“, ein Software-Update über „Settings“ und was der PC nach einem Stromausfall tut. Der Installer ändert keine Energieeinstellung: Stell die Firmware des PC so ein, dass er startet, wenn der Strom zurückkommt.",
      },
    ],
    faq: [
      {
        q: "Kann ich einen PC nutzen, der schon einen Desktop hat, etwa Ubuntu Desktop?",
        a: "Nein. Der Installer lehnt einen PC ab, der schon einen eigenen Desktop startet, und ändert nichts an ihm. Installiere Debian 13 ohne Desktop oder Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Funktioniert es mit Windows, macOS oder einem anderen Linux?",
        a: "Nein. Auf einem PC wird Croom auf Debian 13 oder Ubuntu 24.04 LTS installiert, 64-Bit. Jedes andere System und jede andere Version dieser beiden wird abgelehnt. macOS und Windows werden nicht unterstützt.",
      },
      {
        q: "Ist ein PC ein besserer Raumcomputer als ein Raspberry Pi?",
        a: "Das weiß noch niemand. Die Raumsoftware lief in echten Räumen auf einem Raspberry Pi. Auf einem PC wurde noch nichts auf echter Hardware ausprobiert, und ein PC hat keinen Laptop-Umschalter. Nimm einen PC, wenn du einen übrig hast und bereit bist zu berichten, wie es lief.",
      },
      {
        q: "Wie wird ein PC-Raum aktualisiert?",
        a: "Vom Tischbildschirm aus, unter „Options“, dann „Settings“, dann „Software“, wie bei einem Raspberry Pi, oder indem du den Installer auf dem PC noch einmal ausführst. Ein Update über „Settings“ ist auf einem PC noch nicht geprüft.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "So zeigst du einen Microsoft-365-Raumkalender auf den Bildschirmen eines Besprechungsraums",
    metaTitle: "Microsoft-365-Raumkalender im Besprechungsraum anzeigen",
    description:
      "Lass einen Croom-Raum ein Microsoft-365-Raumpostfach lesen: App-Registrierung, Lesezugriff nur auf die Raumpostfächer, vier Werte in „Settings“, Prüfung.",
    intro:
      "Ein Croom-Raum kann statt eines Google-Kalenders die Buchungen eines Microsoft-365-Raumpostfachs lesen. Sie erscheinen auf dem Tischbildschirm, dem Türschild und dem Fernseher, und „Join now“ (Jetzt beitreten) tritt denen bei, die einen Link zu Zoom oder Google Meet haben. Ehrlich gesagt, gleich zu Beginn: Das ist nur an einer Simulation von Microsoft Graph geprüft, nie an einem echten Mandanten.",
    body: [
      { type: "h2", text: "Was ein Microsoft-365-Raum kann und was nicht" },
      {
        type: "list",
        items: [
          "Er zeigt die Buchungen des Raumpostfachs für die Woche, mit jedem einzelnen Termin eines Serienmeetings, und prüft den Kalender alle 15 Sekunden.",
          "„Join now“ tritt einer Buchung bei, die einen Link zu Zoom oder Google Meet hat, und dem Teams-Meeting, das Outlook anhängt, wenn der Raum Teams beitritt. Ein Zoom- oder Meet-Link, der in die Einladung getippt wurde, hat Vorrang vor dem Teams-Meeting.",
          "Eine Buchung, die nur einen Link zu Webex hat, oder nur einen Teams-Link in einem Raum, der Teams nicht beitritt, wird als Buchung angezeigt und nicht zum Beitreten angeboten.",
        ],
      },
      {
        type: "p",
        text: "Mit dem Lesezugriff, den diese Anleitung einrichtet, liest der Raum diesen Kalender und bucht nicht darin: Auf seinen Bildschirmen steht „Book this room in Outlook: booking here is not set up“ (Buche diesen Raum in Outlook: Buchen ist hier nicht eingerichtet), und die Leute buchen den Raum in Outlook. „Use now“ (Jetzt nutzen), „Book room“ (Raum buchen), „Cancel“ (Stornieren) und „End now“ (Jetzt beenden) funktionieren, sobald die Anwendung auch in das Raumpostfach schreiben darf: die Rolle Application Calendars.ReadWrite, vergeben mit demselben Geltungsbereich, also weiterhin nur für die Raumpostfächer. Der Raum beginnt dann von selbst zu buchen. Dieser Schritt steht in docs/reference.md im Repository, und auch er ist nur an einer Simulation getestet.",
      },
      {
        type: "p",
        text: "Solange Microsoft nicht erreichbar ist, behält der Raum die zuletzt gelesenen Buchungen und meldet „Calendar offline since“ (Kalender offline seit), mit der Uhrzeit. Er behält sie nur im Arbeitsspeicher. Ein Raum, der neu startet, während Microsoft nicht erreichbar ist, hat also keine Buchungen zu zeigen, bis Microsoft antwortet.",
      },
      { type: "h2", text: "Die Anwendung registrieren" },
      {
        type: "p",
        text: "Das wird einmal erledigt, im Microsoft Entra Admin Center. Microsofts eigene Seite „Register an application“ (Eine Anwendung registrieren) hat die aktuellen Beschriftungen des Portals.",
      },
      {
        type: "steps",
        items: [
          "Öffne „Identity“ (Identität), dann „Applications“ (Anwendungen), dann „App registrations“ (App-Registrierungen), dann „New registration“ (Neue Registrierung). Gib ihr einen Namen, zum Beispiel Croom rooms, wähle „Accounts in this organizational directory only“ (Nur Konten in diesem Organisationsverzeichnis), lass die Umleitungs-URI leer und drück „Register“ (Registrieren).",
          "Kopiere unter „Overview“ (Übersicht) der App die „Application (client) ID“ (Anwendungs-ID) und die „Directory (tenant) ID“ (Verzeichnis-ID).",
          "Öffne „Certificates & secrets“ (Zertifikate und Geheimnisse), dann „New client secret“ (Neuer geheimer Clientschlüssel). Kopiere sofort den „Value“ (Wert) des Secrets: Er wird nur in diesem Moment angezeigt. Die „Secret ID“ daneben ist nicht das Secret.",
        ],
      },
      {
        type: "warning",
        text: "Füg unter „API permissions“ (API-Berechtigungen) nicht die Anwendungsberechtigung Calendars.Read von Microsoft Graph hinzu. Dort erteilt, lässt sie die Anwendung den Kalender jedes Postfachs der Organisation lesen. Die Berechtigung wird nur für die Raumpostfächer vergeben, im nächsten Schritt.",
      },
      { type: "h2", text: "Die Raumpostfächer lesen lassen, und keine anderen" },
      {
        type: "p",
        text: "Microsofts Weg, einer Anwendung eine Berechtigung nur für einige Postfächer zu geben, ist RBAC for Applications in Exchange Online. Dafür braucht es ein Mitglied der Rollengruppe Organization Management. In Exchange Online PowerShell, nach Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "Die erste Zeile macht die Anwendung bei Exchange bekannt. Beide IDs stammen von der Seite „Enterprise applications“ (Unternehmensanwendungen) in Entra, nicht aus „App registrations“, deren Object ID eine andere ist.",
          "Die nächsten beiden markieren die Raumpostfächer, die Croom liest, und bilden daraus einen Geltungsbereich. Führ die Zeile mit Set-Mailbox einmal für jeden Raum aus.",
          "Die vierte gibt nur lesenden Zugriff auf die Kalender dieser Postfächer.",
          "Die letzten beiden beweisen es: InScope ist True für einen Raum und False für das Postfach von jemand anderem.",
        ],
      },
      {
        type: "tip",
        text: "Laut Microsoft kann es 30 Minuten bis 2 Stunden dauern, bis eine Änderung an den Berechtigungen einer Anwendung wirkt. Schlägt die Prüfung des Raums direkt nach diesem Schritt fehl, warte und versuch es noch einmal.",
      },
      { type: "h2", text: "Die Einladung im Kalender des Raums behalten" },
      {
        type: "p",
        text: "Ein Raumpostfach, wie Exchange es anlegt, löscht den Text jeder Einladung und ersetzt ihren Betreff durch den Namen des Organisators. Der Raum zeigt dann für jedes Meeting den Namen des Organisators und findet keinen Zoom- oder Meet-Link zum Beitreten. Um beides zu behalten, für jeden Raum:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Die Werte auf den Raum bringen" },
      {
        type: "steps",
        items: [
          "Tippe auf dem Tischbildschirm, oder im Browser eines Laptops unter der Adresse der Raumseite, was zum Einfügen bequemer ist, auf „Options“ (Optionen), dann „Settings“ (Einstellungen), gib die PIN ein und öffne „Calendar“.",
          "Wähle unter „Calendar“ den Eintrag „Microsoft 365“. Die Seite zeigt dann die Einstellungen für Microsoft 365 anstelle der Einstellungen für Google.",
          "Gib die „Directory (tenant) ID“, die „Application (client) ID“ und unter „Room mailbox“ (Raumpostfach) das Postfach des Raums ein, etwa room1@example.com.",
          "Bei „Client secret“ tippst du auf „Type the secret“ (Secret eintippen) und fügst den „Value“ des Secrets ein. Er wird nie wieder angezeigt: Die Seite sagt nur, wann er gespeichert wurde.",
          "Tippe auf „Save“ (Speichern), dann auf „Restart now“ (Jetzt neu starten).",
        ],
      },
      { type: "h2", text: "Prüfen" },
      {
        type: "p",
        text: "Öffne „Settings“, dann „Check“ (Prüfen), und tippe auf „Calendar“. Die Prüfung meldet sich an, nennt das Raumpostfach und listet die Buchungen der nächsten sieben Tage auf, jede mit ihrem Link. Bei einem Teams-Meeting in einem Raum, der Teams nicht beitritt, steht dort „Teams link (the room does not join Teams)“ (Teams-Link: Der Raum tritt Teams nicht bei). Wird der Kalender nicht gelesen, sagt sie, warum: Der Mandant, die Client-ID oder das Secret wurde abgelehnt, mit Microsofts Code, oder das Raumpostfach wurde nicht gefunden oder ist für diese Anwendung nicht freigegeben, und das ist der Exchange-Schritt. Dieselbe Prüfung läuft auch in einem Terminal auf dem Raumcomputer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Vergleiche dann die Buchungen der ersten Tage auf den Bildschirmen des Raums mit Outlook. Noch hat niemand einen Raum mit Microsoft 365 betrieben, deshalb ist dieser erste Vergleich wichtig.",
      },
      {
        type: "warning",
        text: "Ein Client-Secret läuft an dem Datum ab, das beim Anlegen gewählt wurde, und ab diesem Tag wird der Kalender nicht mehr gelesen. Leg vorher ein neues an und speichere es unter „Settings“. Nationale Clouds, etwa US Government und China, werden nicht unterstützt.",
      },
    ],
    faq: [
      {
        q: "Kann man den Raum am Türschild oder am Tisch buchen?",
        a: "Nur, wenn die Anwendung in das Raumpostfach schreiben darf. Mit dem Lesezugriff, den diese Anleitung einrichtet, liest der Raum den Kalender, und auf seinen Bildschirmen steht „Book this room in Outlook“ (Buche diesen Raum in Outlook). Mit der Rolle Application Calendars.ReadWrite für die Raumpostfächer schreiben „Use now“, „Book“, „Cancel“ und „End now“ in diesen Kalender. Das ist nur an einer Simulation getestet, nie an einem echten Mandanten.",
      },
      {
        q: "Tritt der Raum einem Teams-Meeting aus dem Kalender bei?",
        a: "Nur wenn der Raum Teams beitritt, was Azure Communication Services braucht, von deiner Organisation eingerichtet, und nur an einer Simulation getestet ist. Sonst wird eine Buchung, die nur einen Teams-Link hat, als Buchung angezeigt, ohne Schaltfläche „Join“ (Beitreten). Wird ein Link zu Zoom oder Google Meet in die Einladung getippt, tritt der Raum diesem bei.",
      },
      {
        q: "Was kann die Anwendung lesen?",
        a: "Nur die Kalender der Raumpostfächer, die du in ihren Geltungsbereich gelegt hast, und mit dieser Rolle schreibt sie nie. Die Rolle ist Application Calendars.Read, weil der Raum den Text jeder Einladung braucht, um darin den Zoom- oder Meet-Link und den Kenncode zu finden.",
      },
      {
        q: "Wo wird das Client-Secret aufbewahrt?",
        a: "Auf dem Raumcomputer, in /etc/croom/microsoft-credentials.json, lesbar nur für den Benutzer des Raums. Es wird nie in die Konfigurationsdatei geschrieben, nie protokolliert und nie wieder angezeigt.",
      },
      {
        q: "Wie werden private Meetings angezeigt?",
        a: "Ein Raumpostfach entfernt die Privat-Markierung einer Einladung, sofern RemovePrivateProperty nicht mit Set-CalendarProcessing auf false gesetzt ist. Eine Buchung, die die Markierung noch trägt, wird auf den Bildschirmen des Raums als „Private meeting“ (Privates Meeting) angezeigt.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "So richtest du einen kleinen Besprechungsraum oder Huddle Room für Videoanrufe ein",
    metaTitle: "Kleinen Besprechungsraum oder Huddle Room einrichten",
    description:
      "Kleiner Besprechungsraum mit Raspberry Pi, Fernseher, USB-Kamera: ein Befehl, kein Dashboard, keine Konfigurationsdatei, dann ein Zoom- oder Meet-Meeting.",
    intro:
      "Ein kleiner Besprechungsraum oder Huddle Room braucht wenig: einen Fernseher, eine Kamera mit Mikrofon und etwas, das dem Meeting beitritt. Mit Croom ist das ein Raspberry Pi hinter dem Fernseher, mit deinem Handy als Fernbedienung. Das ist der Schnellstart für einen Raum: kein Dashboard, kein Tischbildschirm, kein Türschild, kein Kalender und keine Datei, die du bearbeiten musst.",
    body: [
      { type: "h2", text: "Was ein kleiner Raum braucht" },
      {
        type: "list",
        items: [
          "Einen Raumcomputer: einen Raspberry Pi 4 (4 GB) oder Pi 5 mit Raspberry Pi OS, 64-bit, mit Desktop. An seine Stelle kann ein PC mit Debian 13 oder Ubuntu 24.04 LTS treten; diese Installation ist nur in Containern geprüft.",
          "Einen Fernseher an seinem HDMI-Anschluss.",
          "Eine USB-Kamera mit Mikrofon und einen Lautsprecher: den der Kamera oder den des Fernsehers.",
          "Dein Netzwerk. Der Raumcomputer und dein Handy oder Laptop müssen im selben sein.",
          "Für das erste Meeting eines von beiden: ein Google-Konto für den Raum, um Google Meet beizutreten, oder die Schlüssel einer Meeting-SDK-App von Zoom, um Zoom beizutreten.",
        ],
      },
      {
        type: "p",
        text: "Ohne eines von beiden startet der Raum und zeigt seine Seiten, tritt aber keinem Meeting bei. Google Meet weist einen Gast ab, der über einen automatisierten Browser kommt, und Zoom blockiert einen solchen in seinem Webclient. Croom tarnt seinen Browser nicht, um das zu umgehen. Die Räume des Projekts nutzen einen Google-Workspace-Nutzer; ein privates Google-Konto wurde nicht ausprobiert.",
      },
      { type: "h2", text: "Installieren: ein Befehl" },
      {
        type: "p",
        text: "Auf dem Raumcomputer, angemeldet als dessen üblicher Benutzer, mit einer Tastatur oder per SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Das ist die ganze Installation. Sie dauert einige Minuten: Sie lädt die Raumsoftware und einen Browser herunter. Der Installer schreibt die Konfiguration des Raums selbst: ein Raum, kein Dashboard, kein Kalender, keine Fernsehersteuerung. Ohne Namen wird der Raum nach dem Rechner benannt. Um ihm einen Namen zu geben, gib der ersten Zeile stattdessen dieses Ende:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "Um das Skript zu lesen, bevor du es als root ausführst, klone das Repository und führ installer/install.sh von dort mit derselben Option --name aus, dann starte neu.",
      },
      { type: "h2", text: "Was du siehst" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Nach dem Neustart zeigt der Fernseher „Set up this room“ (Diesen Raum einrichten) und groß eine Adresse, etwa http://192.168.1.20:8080, daneben dieselbe Adresse als QR-Code.",
          "Öffne die Adresse auf deinem Handy oder Laptop, oder richte die Kamera deines Handys auf den Code. Das ist die Raumseite.",
          "Bei einem neuen Raum zeigt die Raumseite „Get started“ (Loslegen): „Sign in to Google“ (Bei Google anmelden), „Add Zoom keys“ (Zoom-Schlüssel hinzufügen), „Choose a Settings PIN“ (PIN für die Einstellungen wählen), „Connect a calendar“ (Kalender verbinden) und „Pair the TV“ (Fernseher koppeln). Jede Zeile sagt, wie es damit gerade steht, und ein Tippen öffnet den Bildschirm, auf dem du das erledigst.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Zeigt der Fernseher ein paar Minuten nach dem Neustart nichts Neues, sieh dir die Raumsoftware auf dem Raumcomputer an:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "Das erste Meeting" },
      {
        type: "steps",
        items: [
          "Mit Google Meet: Tippe auf „Sign in to Google“. Beim ersten Mal wählst du eine PIN mit 4 bis 8 Ziffern. Googles Anmeldeseite öffnet sich auf dem Fernseher, dein Handy wird zum Touchpad dafür, und „Type on the TV“ (Auf dem Fernseher tippen) blendet eine Tastatur ein. Melde dich mit dem Google-Konto des Raums an, dann tippe auf „Done“ (Fertig).",
          "Mit Zoom: Tippe auf „Add Zoom keys“, dann auf „Type the keys“ (Schlüssel eintippen). Gib den SDK-Schlüssel und das SDK-Secret ein, tippe auf „Save the keys“ (Schlüssel speichern), dann auf „Restart now“ (Jetzt neu starten).",
          "Füg unter „Join with a link“ (Mit einem Link beitreten) einen Link ein oder tippe eine Zoom-Meeting-ID oder einen Meet-Code ein, und tippe auf „Join“ (Beitreten).",
          "Während des Meetings zeigt dein Handy dessen Bedienelemente: Stummschalten, Kamera und „Leave“ (Verlassen).",
        ],
      },
      {
        type: "p",
        text: "Bei einem Meet-Meeting, das jemand anderes hostet, muss vielleicht der Host den Raum hereinlassen. Zoom-Meetings über dein eigenes Konto funktionieren allein mit den beiden Schlüsseln; Meetings, die ein anderes Konto hostet, brauchen außerdem Zooms Prüfung deiner App. Nach dem ersten Meeting des Raums kehrt der Fernseher zu seinem Bildschirmschoner zurück, und „Get started“ verschwindet von der Raumseite, endgültig.",
      },
      { type: "h2", text: "Was du als Nächstes hinzufügen kannst" },
      {
        type: "list",
        items: [
          "Einen Kalender, damit der Raum seine Buchungen und „Join now“ (Jetzt beitreten) zeigt: „Options“ (Optionen), dann „Settings“ (Einstellungen), dann „Calendar“.",
          "Die Fernsehersteuerung, für Ein/Aus, Eingang, Lautstärke und eine Fernbedienung: „Options“, dann „TV“, dann „Find TVs“ (Fernseher suchen).",
          "Einen Tischbildschirm: der Browser eines beliebigen Tablets unter derselben Adresse.",
          "Ein Türschild: jeder kleine Bildschirm mit einem Browser unter derselben Adresse mit /sign am Ende.",
          "Das Dashboard, um mehrere Räume im Blick zu behalten: Es wird auf einem anderen Rechner installiert.",
        ],
      },
      { type: "h2", text: "Gut zu wissen" },
      {
        type: "warning",
        text: "Die Seiten des Raums stehen in deinem Netzwerk offen, über unverschlüsseltes HTTP. Wer den Raumcomputer auf Port 8080 erreichen kann, kann darüber einem Meeting beitreten und es verlassen. Nur „Settings“ liegt hinter der PIN. Dieselben Seiten antworten über HTTPS auf Port 8443, mit einem Zertifikat der eigenen Zertifizierungsstelle des Raums: Ein Handy oder ein Laptop, der ihr vertraut, ist vor jemandem geschützt, der im Netzwerk mitliest, und die Adresse der Raumseite, gefolgt von /trust, erklärt, wie das geht. Das wurde nicht auf echten Geräten ausprobiert. Stell den Raum in ein Netzwerk, dem du vertraust.",
      },
      {
        type: "warning",
        text: "Ehrlich gesagt: Das Projekt hat den Schnellstart noch nicht auf echter Hardware ausprobiert. Er läuft bei jeder Änderung in einem Container mit Debian 13, bis zur Adresse auf dem Fernseher und „Get started“ auf der Raumseite. Die Raumsoftware, die er installiert, lief in echten Räumen auf einem Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Brauche ich zuerst ein Dashboard, einen Tischbildschirm oder einen Kalender?",
        a: "Nein. Jedes davon ist ein nächster Schritt, nichts, was du vor dem ersten Meeting brauchst. Alles, was „Get started“ aufgeführt hat, bleibt unter „Options“, dann „Settings“.",
      },
      {
        q: "Kann der Raum Microsoft Teams oder Webex beitreten?",
        a: "Webex nein. Teams dort, wo deine Organisation es eingerichtet hat. Der Raum tritt Zoom und Google Meet bei. Einem anderen Meeting trittst du von deinem eigenen Laptop aus bei, mit dessen Kamera und Mikrofon.",
      },
      {
        q: "Ich habe die PIN für „Settings“ vergessen. Was nun?",
        a: "Sie wird auf dem Raumcomputer zurückgesetzt, an seiner Tastatur oder per SSH: Lösch die Datei /var/lib/croom/settings-pin.json mit sudo. Wer „Settings“ als Nächstes öffnet, wählt eine neue PIN.",
      },
      {
        q: "Wie aktualisiere ich den Raum später?",
        a: "Öffne „Options“, dann „Settings“, dann „Software“, oder führ den Installer noch einmal aus. Ihn noch einmal auszuführen aktualisiert die Software und behält deine Einstellungen.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "So änderst du vom Tischbildschirm aus die Einstellungen eines Raums, aktualisierst ihn und kehrst zur vorherigen Version zurück",
    metaTitle: "Einstellungen, Updates und Rollback vom Tischbildschirm",
    description:
      "Pflege einen Croom-Raum ohne Terminal: „Settings“ hinter der PIN, Speichern mit Rückgängig, Updates, die von selbst zurückgehen, WLAN mit Sicherheitsnetz.",
    intro:
      "Nach der Installation wird ein Croom-Raum von seinem Tischbildschirm aus gepflegt. Unter „Options“ (Optionen), dann „Settings“ (Einstellungen), steht jede Einstellung des Raums, für die früher SSH nötig war: die Konfiguration, die Schlüssel, die Google-Anmeldung, die Prüfungen, das Protokoll, Neustarts, Software-Updates und WLAN. Dieselben Seiten funktionieren im Browser eines Laptops unter der Adresse der Raumseite.",
    body: [
      { type: "h2", text: "Die PIN" },
      {
        type: "steps",
        items: [
          "Tippe auf dem Tischbildschirm auf „Options“, dann „Settings“. Beim ersten Mal sollst du eine PIN mit 4 bis 8 Ziffern wählen und sie noch einmal eingeben.",
          "Danach wird die PIN verlangt, und „Settings“ bleibt 5 Minuten nach der letzten Aktion darin entsperrt. Die obere Leiste zählt herunter, zum Beispiel „Locks in 4 min“ (Sperrt in 4 Min.).",
          "Tippe auf „Lock“ (Sperren), um es sofort zu beenden. Auch wer „Settings“ verlässt, zum Hauptbildschirm oder in ein Meeting, oder die Seite neu lädt, beendet es.",
        ],
      },
      {
        type: "p",
        text: "Fünf falsche PINs sperren das Tastenfeld für 10 Minuten. „Security“ (Sicherheit) ändert die PIN: die aktuelle, dann zweimal die neue. „Security“ zeigt außerdem die HTTPS-Adressen des Raums und den Fingerabdruck der eigenen Zertifizierungsstelle des Raums und kann „Settings“ auf HTTPS beschränken. Die alltäglichen Bedienelemente bleiben außerhalb der PIN: „Camera framing“ (Kameraausrichtung), „Mic level“ (Mikrofonpegel), der „Screensaver“ (Bildschirmschoner), das Aussehen des Türschilds unter „Door sign“ (Türschild), die Fernbedienung für den Fernseher und „Key click“ (Tastenklick).",
      },
      { type: "h2", text: "Die Seiten" },
      {
        type: "list",
        items: [
          "„Room“ (Raum): Name, Standort und Unternehmen des Raums und die Zeitzone.",
          "„Calendar“ (Kalender): Google Kalender, Microsoft 365 oder keiner, mit den Einstellungen des gewählten und seinem Schlüssel.",
          "„Meetings“: die Plattformen, die Zoom-SDK-Schlüssel und „Sign in to Google“ (Bei Google anmelden).",
          "„Devices“ (Geräte): Lautsprecher, Mikrofon und Kamera und die Namen der Kamera-Voreinstellungen.",
          "„Laptop switch“ (Laptop-Umschalter) und „AI & dashboard“ (KI und Dashboard): Laptop mode (Laptop-Modus), die automatische Kameraausrichtung sowie Adresse und Registrierungstoken des Dashboards.",
          "„Network“ (Netzwerk): eine Karte pro Gerät, mit „Change Wi-Fi“ (WLAN ändern).",
          "„Check“ (Prüfen): je eine Schaltfläche für „Calendar“, „TV“, „Laptop switch“, „Google sign-in“ (Google-Anmeldung), „Zoom keys“ (Zoom-Schlüssel), „Dashboard“ und „HTTPS“.",
          "„Logs“ (Protokolle): das Protokoll der Raumsoftware, das Neueste zuerst, als „All“ (Alle) oder „Warnings and errors“ (Warnungen und Fehler).",
          "„Software“: eine Karte pro Gerät, mit seiner Version, der neuesten auf GitHub, „Update“ (Aktualisieren) und „Reboot“ (Neu starten).",
        ],
      },
      {
        type: "tip",
        text: "Die Bildschirme nennen den Raumcomputer „TV Pi“ und einen Tischbildschirm „Touch Pi“, egal, was für Computer es sind.",
      },
      { type: "h2", text: "Speichern, Neustarten und Rückgängigmachen" },
      {
        type: "p",
        text: "Jedes Feld wird geprüft, bevor etwas geschrieben wird. Bei einem abgelehnten Wert steht der Grund daneben, und nichts wird gespeichert. Eine Einstellung, die der Raum sofort anwendet, etwa die Buchungszeiten, meldet „Saved“ (Gespeichert). Jede andere meldet „Saved: applies after a restart“ (Gespeichert: gilt nach einem Neustart), und die Seite zeigt „Restart now“ (Jetzt neu starten).",
      },
      {
        type: "p",
        text: "Nach „Restart now“ wird der Raum 2 Minuten lang beobachtet. Antwortet er nicht und wartete eine gespeicherte Änderung auf den Neustart, wird die Konfiguration zurückgelegt, mit der der Raum zuletzt gestartet ist, und der Raum startet noch einmal neu. Die Seite meldet dann „Your last change was undone: the room did not start with it“ (Deine letzte Änderung wurde rückgängig gemacht: Der Raum ist damit nicht gestartet). Eine Änderung wird nur einmal rückgängig gemacht. Die fünf Versionen vor jedem Speichern werden neben der Konfigurationsdatei aufbewahrt.",
      },
      { type: "h2", text: "Den Raum aktualisieren" },
      {
        type: "steps",
        items: [
          "Öffne „Options“, dann „Settings“, dann „Software“. Jedes Gerät hat eine Karte mit seiner Version, der neuesten auf GitHub und den Änderungen dazwischen.",
          "Tippe auf der Karte eines Geräts auf „Update“, oder auf „Update all“ (Alle aktualisieren). „Update all“ aktualisiert den Raumcomputer zuletzt, weil sein Update den Raum neu startet.",
          "Verfolge den Fortschritt auf der Karte. Der Raumcomputer baut die neue Version neben der laufenden, wechselt dann in einem Schritt zu ihr und startet den Raum neu.",
          "Der Pi des Tischbildschirms installiert die neue Version und startet von selbst neu. Ein Türschild-Panel, dessen App als Device Owner (Gerätebesitzer) eingerichtet ist, installiert das neueste Release seiner App, ohne zu fragen.",
        ],
      },
      {
        type: "p",
        text: "Versionen sind Commits des Branches main auf GitHub. Der Raumcomputer fragt GitHub nach dem neuesten, ohne Konto, und merkt sich die Antwort 10 Minuten. Antwortet GitHub nicht, meldet „Software“: „Can't check for updates right now“ (Updates lassen sich gerade nicht prüfen), und alles andere funktioniert. Ein Update wird während eines Meetings abgelehnt, und auch, solange eine gespeicherte Änderung auf einen Neustart wartet: erst „Restart now“, dann aktualisieren.",
      },
      { type: "h2", text: "Was von selbst zurückgeht, und „Switch back to“" },
      {
        type: "list",
        items: [
          "Der Raumcomputer: Antwortet der Raum nicht innerhalb von 3 Minuten nach einem Update, kehrt er zur vorherigen Version zurück, startet neu und meldet, dass das Update rückgängig gemacht wurde, weil der Raum damit nicht gestartet ist.",
          "Ein Build, der fehlschlägt oder durch einen Stromausfall abgebrochen wird, hat die laufende Version nie angetastet.",
          "Der Pi des Tischbildschirms: Hat er sich nicht innerhalb von 5 Minuten nach seinem Neustart mit der neuen Version gemeldet, wechselt er zurück und startet noch einmal neu.",
          "Das Türschild-Panel: Hier gibt es kein Zurück, weil Android nur eine neuere Version installiert.",
        ],
      },
      {
        type: "p",
        text: "Der Raumcomputer behält die beiden neuesten Versionen. „Switch back to“ (Zurückwechseln zu) auf seiner Karte wechselt von Hand zur vorherigen.",
      },
      { type: "h2", text: "WLAN mit Sicherheitsnetz" },
      {
        type: "p",
        text: "„Change Wi-Fi“ auf der Karte eines Geräts bringt dieses Gerät in ein anderes Netzwerk. Das Gerät behält das Netzwerk, in dem es ist, tritt dem neuen bei und muss dort innerhalb von 90 Sekunden seine Aufgabe erfüllen: Ein Tischbildschirm oder ein Türschild muss den Raumcomputer erreichen, und der Raumcomputer sein Gateway und seinen Tischbildschirm. Andernfalls kehrt es ins alte Netzwerk zurück und sagt, warum. Netzwerke mit WPA-Enterprise und WEP werden abgelehnt, ebenso eine WLAN-Änderung während eines Meetings.",
      },
      { type: "h2", text: "Wann es noch ein Terminal braucht" },
      {
        type: "p",
        text: "Die erste Installation ist ein Befehl, und eine vergessene PIN lässt sich nur am Raumcomputer zurücksetzen, an seiner Tastatur oder per SSH. Ein Neustart ist nicht nötig: Wer „Settings“ als Nächstes öffnet, wählt eine neue PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "Ehrlich gesagt, zum Stand der Tests: Das Speichern und das Rückgängigmachen, Software-Updates und die Rückkehr zur vorherigen Version sowie WLAN mit seinem Sicherheitsnetz sind an Simulationen der Systemwerkzeuge, von GitHub und von Android getestet, noch nicht an den eigenen Geräten eines Raums. Über unverschlüsseltes HTTP gehen die PIN und ein hochgeladener Schlüssel unverschlüsselt durch das Büronetzwerk. Über die HTTPS-Adresse des Raums, auf einem Bildschirm, der der eigenen Zertifizierungsstelle des Raums vertraut, tun sie das nicht. HTTPS ist auf einem Entwicklungsrechner und in Containern getestet, noch nicht an den eigenen Geräten eines Raums.",
      },
    ],
    faq: [
      {
        q: "Was, wenn ein Update den Raum lahmlegt?",
        a: "Der Raumcomputer geht von selbst zurück: Antwortet der Raum nicht innerhalb von 3 Minuten, kehrt er zur vorherigen Version zurück und startet neu. Du kannst auch von Hand zurückgehen, mit „Switch back to“ auf seiner Karte. Das App-Update eines Türschild-Panels lässt sich nicht rückgängig machen.",
      },
      {
        q: "Kann ich während eines Meetings aktualisieren?",
        a: "Nein. Ein Neustart des Raums, ein Neustart des Geräts, ein Update, WLAN-Änderungen und die Google-Anmeldung werden während eines Meetings abgelehnt, mit den Worten „Leave the meeting first“ (Verlass zuerst das Meeting). Bevor ein Update zu einer neuen Version wechselt, wartet es außerdem auf das Ende eines laufenden Meetings, bis zu 30 Minuten.",
      },
      {
        q: "Funktionieren dieselben Seiten von einem Laptop aus?",
        a: "Ja. Öffne die Adresse der Raumseite, zum Beispiel http://10.0.0.21:8080, im Browser eines Laptops im Büronetzwerk, dann „Options“, dann „Settings“. Zum Einfügen von Schlüsseln ist das bequemer. Nur die Bildschirmtastatur fehlt.",
      },
      {
        q: "Wer kann „Settings“ öffnen?",
        a: "Jeder im Netzwerk, der die PIN kennt. Der Rest der Raumseite verlangt keine Anmeldung. Fünf falsche PINs sperren das Tastenfeld für 10 Minuten.",
      },
      {
        q: "Funktioniert das, wenn der Raumcomputer ein PC ist?",
        a: "Dieselben Seiten sind da. Ein Software-Update über „Settings“ ist auf einem PC nicht geprüft, und „Network“ meldet vielleicht, dass das Netzwerk des PC auf andere Weise eingerichtet ist. Bleibt der Fernseher nach einem Update auf einem PC schwarz, führ den Installer noch einmal aus.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "So tritt ein Besprechungsraum Jitsi Meet auf deinem eigenen Server bei",
    metaTitle: "Jitsi Meet auf eigenem Server: Beitritt vom Besprechungsraum",
    description:
      "Croom-Raum und Jitsi Meet auf eigenem Server: Server in „Settings“ angeben, „Join now“ drücken. In Containern getestet, noch nicht in einem echten Raum.",
    intro:
      "Jitsi Meet ist freie Software, die eine Organisation auf einem eigenen Server betreiben kann. Ein Croom-Raum tritt einem Meeting dort über „Join now“ (Jetzt beitreten) bei oder über einen Link, der am Tisch eingetippt wird, und das Meeting läuft dann auf dem Server, den du angegeben hast. Ehrlich gesagt, gleich zu Beginn: Das ist an einer Simulation und an einem selbst gehosteten Server in Containern getestet, und noch nicht in einem echten Raum.",
    body: [
      { type: "h2", text: "Warum ein eigener Server" },
      {
        type: "p",
        text: "Ein Zoom-Meeting läuft auf den Servern von Zoom, ein Google-Meet-Meeting auf denen von Google, egal, was ihnen beitritt. Bei Jitsi Meet ist das anders: Du kannst den Server selbst hosten, und ein Meeting darauf läuft dann auf deinen eigenen Rechnern. Der Raum tritt über die Schnittstelle bei, die Jitsi selbst für Seiten anbietet, die es einbetten: die IFrame API. Jedes Bedienelement am Tisch ist einer ihrer Befehle, und was der Tisch danach anzeigt, ist das, was Jitsi geantwortet hat.",
      },
      {
        type: "warning",
        text: "Der Stand der Dinge: Der Beitritt zu Jitsi Meet ist an einer Simulation eines Jitsi-Meet-Servers getestet und wurde an einem selbst gehosteten Server in Containern ausprobiert, auf einem Entwicklungsrechner mit einem Headless-Browser. Er ist noch nicht in einem echten Raum mit Kamera, Mikrofon und Fernseher ausprobiert, und Ton und Bild wurden nicht geprüft.",
      },
      { type: "h2", text: "Bevor du anfängst" },
      {
        type: "list",
        items: [
          "Einen eigenen Jitsi-Meet-Server, den der Raum über https erreichen kann, und seinen Namen, zum Beispiel meet.example.org.",
          "Die PIN des Raums für „Settings“ (Einstellungen).",
          "Nur wenn der Server ein Token verlangt: die ID der Anwendung und das Secret, das der Server bekommen hat.",
        ],
      },
      { type: "h2", text: "Den Server in „Settings“ angeben" },
      {
        type: "steps",
        items: [
          "Tippe auf der Raumseite auf „Options“ (Optionen), dann „Settings“, gib die PIN ein und öffne „Meetings“.",
          "Schalte unter „Platforms“ (Plattformen) Jitsi Meet ein.",
          "Tippe unter „Jitsi Meet servers“ (Jitsi-Meet-Server) den Namen des Servers ein, einen pro Zeile: meet.example.org, oder meet.example.org:8443 für einen Server auf einem eigenen Port. Tippe nur den Namen ein, ohne https davor und ohne den Namen eines Meetings dahinter.",
          "Tippe auf „Save“ (Speichern), und starte die Raumsoftware neu, wenn die Seite dazu auffordert.",
        ],
      },
      {
        type: "p",
        text: "Die Liste ist leer, bis jemand einen Server angibt, und ein Link ist nur dann ein Jitsi-Meeting, wenn sein Server auf der Liste steht. Der Name muss genau übereinstimmen: sub.meet.example.org ist ein anderer Server. Ein Link zu einem Server, der nicht auf der Liste steht, wird nie geöffnet. Eine Buchung mit einem solchen Link wird ohne „Join now“ angezeigt, und auf einen eingetippten antwortet der Raum mit „Unsupported meeting link“ (Meeting-Link nicht unterstützt).",
      },
      { type: "h2", text: "Den Link in eine Buchung setzen oder am Tisch eintippen" },
      {
        type: "p",
        text: "Der Link eines Meetings besteht aus dem Namen des Servers und dem Namen des Meetings:",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "In einer Buchung, in Google Kalender oder Microsoft 365, liest der Raum den Link aus dem Ort und der Beschreibung, und „Join now“ tritt dem Meeting bei. Am Tisch tippst du den ganzen Link in das Feld auf dem Hauptbildschirm oder fügst ihn dort ein: Eine Kurzform, wie es die Meeting-ID bei Zoom ist, gibt es nicht. Der Raum liest aus dem Link den Server und den Namen des Meetings und sonst nichts, denn er tritt mit seinen eigenen Einstellungen bei, als er selbst. Sein Name im Meeting ist der Name des Raums, außer unter „Settings“, „Meetings“ ist „Name in meetings“ gesetzt.",
      },
      { type: "h2", text: "Was der Tisch im Meeting kann und was nicht" },
      {
        type: "list",
        items: [
          "„Mute“ (Stummschalten), „Turn camera off“ (Kamera ausschalten) und „Raise hand“ (Hand heben), wie auf den anderen Plattformen.",
          "„Gallery view“ (Galerieansicht) und „Speaker view“ (Sprecheransicht): Jitsis Kachelansicht, ein und aus.",
          "„Participants“ (Teilnehmer): Jitsis eigene Liste, mit „Muted“ (Stummgeschaltet), „Video off“ (Video aus), „Hand raised“ (Hand gehoben) und „Host“ für einen Moderator.",
          "„Chat“: lesen und eine Nachricht senden.",
          "Solange der Raum Moderator ist: „Mute all“ (Alle stummschalten) sowie „Mute“ und „Remove“ (Entfernen) in der Zeile einer Person.",
          "„Leave“ (Verlassen) und die eigenen Bedienelemente des Raums: „Magnify“ (Vergrößern), „TV“, „Touchpad“, Lautstärke und Kamera.",
        ],
      },
      {
        type: "p",
        text: "Nicht angeboten, weil Jitsis Schnittstelle keinen Weg dafür bietet: „Reactions“ (Reaktionen), „Captions“ (Untertitel), „Hide self view“ (Selbstansicht ausblenden), „Pin“ (Anpinnen), Leute am Tisch aus einer Lobby hereinlassen, aufzeichnen, das Meeting sperren und es für alle beenden. Der Raum teilt seinen Bildschirm nicht. Das Livebild der Kamera auf dem Tisch wird während eines Jitsi-Meetings nicht angezeigt, und „Frame people“ (Personen ins Bild holen) und „Auto framing“ (automatische Kameraausrichtung) haben dann kein Bild, mit dem sie arbeiten können: Der Raum nimmt dieses Bild von der Seite des Meetings selbst, und Jitsi öffnet die Kamera innerhalb seines Frames. Die Voreinstellungen und die Tasten für kleine Schritte bewegen die Kamera wie immer. Ein Bedienelement, dessen Befehl die Jitsi-Meet-Version des Servers nicht hat, wird nicht angezeigt.",
      },
      { type: "h2", text: "Ein Passwort und eine Lobby" },
      {
        type: "list",
        items: [
          "Ein Passwort. Ein Jitsi-Link enthält keines. Hat das Meeting eines, endet der Beitritt mit „Jitsi needs the meeting password“ (Jitsi braucht das Passwort des Meetings), und die Karte auf dem Tisch zeigt den Link wieder an, mit dem Feld „Passcode“ (Kenncode) und „Join again“ (Erneut beitreten).",
          "Eine Lobby. Der Raum klopft von selbst an, mit seinem Namen, und der Tisch meldet bis zu fünf Minuten lang: „Waiting for the host to let the room in.“ (Warten, bis der Host den Raum hereinlässt.) Lehnt ein Moderator ab, endet der Beitritt mit „The meeting's moderator did not let the room in“ (Der Moderator des Meetings hat den Raum nicht hereingelassen).",
          "Nicht hereingelassen, aus welchem Grund auch immer. Der Tisch sagt in einfachen Worten, warum, und der Fernseher kehrt zu seinem Bildschirmschoner zurück. Der Raum bleibt nie anklopfend vor einem Meeting stehen, während niemand am Fernseher ist, der es sehen könnte.",
        ],
      },
      { type: "h2", text: "Ein Server, der ein Token verlangt" },
      {
        type: "p",
        text: "Ein Jitsi-Meet-Server kann so eingestellt sein, dass nur seine eigenen Leute Meetings starten oder ihnen beitreten dürfen, mit einem JSON Web Token (JWT). Der Raum hat dann eine Schlüsseldatei, aufbewahrt wie seine anderen Schlüssel. Die Datei nennt den einen Server, für den sie gilt, und enthält die ID der Anwendung und ihr Secret:",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "Tippe auf der Raumseite auf „Options“, dann „Settings“, gib die PIN ein und öffne „Meetings“.",
          "Tippe unter „Jitsi server key“ (Schlüssel des Jitsi-Servers) auf „Upload“ (Hochladen), um die Datei von einem Laptop zu übergeben, oder auf „From USB stick“ (Vom USB-Stick).",
          "Lies, was die Seite danach anzeigt: die Anwendung und den Server, für die der Schlüssel gilt, und das Datum. Der Schlüssel selbst wird nie wieder angezeigt.",
        ],
      },
      {
        type: "p",
        text: "Mit dieser Datei signiert der Raum für jeden Beitritt ein Token: nur für dieses Meeting, drei Stunden gültig, mit seinem Namen im Meeting darin. Der Schlüssel geht an den Server, den er nennt, und an keinen anderen, und ein Beitritt auf jedem anderen Server der Liste erfolgt als Gast. Es gibt eine Schlüsseldatei, also einen gesicherten Server. Ohne Schlüssel weist ein solcher Server den Raum ab, und der Tisch sagt, dass der Schlüssel des Servers unter „Settings“, „Meetings“ hinzuzufügen ist.",
      },
      { type: "h2", text: "Was die Seite des Raums lädt" },
      {
        type: "p",
        text: "Das Meeting wird auf einer eigenen Seite des Raums gezeigt, die an den eigenen Browser des Raums ausgeliefert wird und an sonst niemanden. Ihre Sicherheitsrichtlinie erlaubt ihr, ein Skript und einen Frame von dem Server zu laden, den du angegeben hast, und von nirgendwo sonst. Sie überlässt Kamera, Mikrofon und Lautsprecher allein diesem Server, und den Bildschirm überlässt sie nicht.",
      },
      {
        type: "p",
        text: "Was das nicht abdeckt: Die Meeting-Seite im Frame ist die des Servers, nach den eigenen Regeln des Servers. Was sie lädt und welchen Weg Ton und Bild des Meetings nehmen, entscheidet, wer diesen Server betreibt. Genau darum geht es, wenn du den Server angibst.",
      },
      { type: "h2", text: "Warum nicht meet.jit.si" },
      {
        type: "p",
        text: "meet.jit.si ist Jitsis eigener öffentlicher Dienst. Er steht nur dann auf der Liste des Raums, wenn du ihn eintippst, und er ist kein Server von dir. Er verlangt von der ersten Person in einem Meeting, sich mit einem Google-, GitHub- oder Facebook-Konto anzumelden. Seine eigene Oberfläche sagt über ein Meeting, das in eine andere Seite eingebettet ist, wie es das des Raums ist, dass das Einbetten nur für Demozwecke gedacht ist und dass das Meeting nach einigen Minuten getrennt wird. Daran wurde nichts ausprobiert. Verlass dich für einen Raum nicht darauf.",
      },
    ],
    faq: [
      {
        q: "Braucht der Raum ein Konto, um Jitsi Meet beizutreten?",
        a: "Nein, es sei denn, der Server verlangt ein Token. Der Raum braucht den Namen des Servers in „Settings“, und er tritt unter dem eigenen Namen des Raums bei. Für einen Server, der ein Token verlangt, signiert der Raum eines mit der Schlüsseldatei, die du ihm in „Settings“ gegeben hast.",
      },
      {
        q: "Wurde das in einem echten Besprechungsraum ausprobiert?",
        a: "Nein. Es wird bei jeder Änderung an einer Simulation eines Jitsi-Meet-Servers getestet, und es wurde an einem selbst gehosteten Server in Containern ausprobiert, auf einem Entwicklungsrechner, mit einem Headless-Browser und mit simulierter Kamera und simuliertem Mikrofon. Es ist noch nicht in einem echten Raum ausprobiert, und Ton und Bild wurden nicht geprüft.",
      },
      {
        q: "Bleibt ein Meeting mit Jitsi Meet auf unseren eigenen Rechnern?",
        a: "Das Meeting läuft auf dem Server, den du angegeben hast. Hostest du diesen Server selbst, läuft das Meeting auf deinen eigenen Rechnern. Was die Meeting-Seite des Servers lädt und welchen Weg Ton und Bild nehmen, entscheidet, wer den Server betreibt. Ein Zoom- oder Google-Meet-Meeting läuft auf den Servern von Zoom oder Google.",
      },
      {
        q: "Der Tisch meldet „Unsupported meeting link“. Warum?",
        a: "Der Server des Links steht nicht auf der Liste des Raums. Füg seinen Namen unter „Settings“, dann „Meetings“, dann „Jitsi Meet servers“ hinzu, genau so, wie er im Link steht, dann speichere und starte die Raumsoftware neu. Ein Name mit etwas davor, etwa sub.meet.example.org, ist ein anderer Server.",
      },
      {
        q: "Kann der Tisch Leute aus der Lobby hereinlassen oder das Meeting aufzeichnen?",
        a: "Nein. Jitsis Schnittstelle für Seiten, die es einbetten, bietet keinen Weg dafür, also bietet der Tisch keines von beiden an. Wenn jemand anklopft, erscheint Jitsis eigener Hinweis auf dem Fernseher, und das „Touchpad“ auf dem Tisch beantwortet ihn.",
      },
    ],
    updated: "2026-11-30",
  },
];
