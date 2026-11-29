import type { Guide } from "./types";

// German guides (de), informal "du" throughout.
// Plain text only: no links, no HTML, no markdown.
// Every step, name and limit comes from the English source (lib/guides/en.ts).
// Names of buttons and screens stay in English, in German quotation marks: the product's
// own screens are English only. A German gloss follows in parentheses on first mention.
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
        text: "Die Seiten des Raums stehen im lokalen Netzwerk absichtlich offen, über unverschlüsseltes HTTP. Wer Port 8080 erreichen kann, kann ein Meeting steuern und dessen Titel lesen. Nur „Settings“ liegt hinter der PIN. Stell Räume in ein Netzwerk, dem du vertraust.",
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
        a: "Noch nicht. Der Raum tritt Zoom und Google Meet bei. Für andere Meetings kann Laptop mode (Laptop-Modus) Kamera und Fernseher des Raums an einen Laptop am Tisch leihen, in Räumen, die mit dem dazugehörigen USB-Umschalter ausgestattet sind.",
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
        a: "Diese Anleitung braucht es: Jeder Raum ist eine Raumressource in der Admin-Konsole von Google Workspace. Stattdessen kann ein Raum ein Microsoft-365-Raumpostfach lesen. Er zeigt dann die Buchungen und tritt ihnen bei, kann aber nicht an seinen eigenen Bildschirmen buchen, und dieser Weg ist nur an einer Simulation getestet. Die Schritte stehen in docs/reference.md im Repository.",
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
        text: "Zum Buchen muss der Raum mit Google Kalender verbunden sein, und sein Kalender muss so freigegeben sein, dass der Raum Termine ändern darf. Ein Raum, der einen Microsoft-365-Kalender liest, zeigt seine Buchungen, und dort, wo sonst die Schaltflächen wären, steht „Book this room in Outlook“ (Buche diesen Raum in Outlook). Am Schild braucht niemand eine Anmeldung oder eine PIN.",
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
      "Croom tritt Teams und Webex nicht bei. Laptop mode leiht Kamera, Freisprecheinrichtung und Fernseher einem Laptop am Tisch und bucht so lange den Raum.",
    intro:
      "Ein Croom-Raum tritt Zoom und Google Meet bei. Microsoft Teams und Webex tritt er nicht bei. Für diese Meetings übergibt Laptop mode (Laptop-Modus) Kamera, Mikrofone und Lautsprecher des Raums an einen Laptop am Tisch und bringt den Laptop auf den Fernseher, ohne dass jemand die Geräte des Raums aussteckt.",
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
        a: "Nein. Beitritte zu Teams und Webex werden nicht unterstützt. Eine Teams- oder Webex-Buchung erscheint trotzdem auf dem Türschild und dem Tisch, damit alle wissen, dass der Raum belegt ist, aber sie hat keine Schaltfläche „Join“ (Beitreten).",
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
  // TRANSLATE: English placeholder
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link. A Zoom or Meet link typed into the invitation wins over the Teams meeting Outlook attaches.",
          "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join. The room joins Zoom and Google Meet.",
        ],
      },
      // Booking: the one block of this guide's body that says what a Microsoft 365 room cannot book. Change it when the reference does.
      {
        type: "p",
        text: "The room reads this calendar and does not book in it. Use now, Book room and End now need Google Calendar, so a Microsoft 365 room has none of them. Its screens say Book this room in Outlook: booking here needs Google Calendar. People book the room in Outlook.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      // Booking: the one answer about booking in a Microsoft 365 calendar. Change it with the block above.
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Not with a Microsoft 365 calendar. The room reads it and does not book in it, and its screens say Book this room in Outlook. Booking from the room's screens needs Google Calendar.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "No. A booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "No. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys and Dashboard.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. The Settings pages are plain HTTP on the office network, so the PIN and an uploaded key cross it unencrypted.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
];
