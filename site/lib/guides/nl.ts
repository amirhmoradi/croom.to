import type { Guide } from "./types";

// Handleidingen in het Nederlands (Nederland en Vlaanderen), overal "je".
// Alleen platte tekst: geen links, geen HTML, geen markdown.
// De schermen van de ruimte volgen de taal van de ruimte, standaard Engels. De
// handleidingen houden de Engelse namen van de knoppen en schermen van de ruimte,
// zoals een ruimte ze toont tot haar taal wordt gewijzigd, met daarnaast het woord
// dat de Nederlandse schermen tonen (src/croom/control/static/i18n-nl.js): houd die
// twee gelijk. Namen in de eigen consoles van Google, Zoom en de tv-fabrikanten
// blijven Engels, zoals je ze ziet.
// 10.0.0.21 staat voor het adres van het apparaat van de ruimte en 10.0.0.50 voor dat van het dashboard.

export const GUIDES_NL: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "Zo maak je van een Raspberry Pi een systeem voor je vergaderruimte",
    metaTitle: "Van een Raspberry Pi een vergaderruimtesysteem maken",
    description:
      "Maak van een Raspberry Pi achter de tv een vergaderruimtesysteem: één opdracht, het adres op de tv, een eerste gesprek, dan schermen voor tafel en deur.",
    intro:
      "Croom maakt van een Raspberry Pi achter de tv van de ruimte een systeem voor vergaderruimtes, voor Zoom en Google Meet. Begin met de snelle start: één ruimte, één opdracht. Voor meerdere ruimtes krijgt elke ruimte een voorbereide configuratie; die staat verderop.",
    body: [
      { type: "h2", text: "Wat je nodig hebt" },
      {
        type: "list",
        items: [
          "Een Raspberry Pi 4 (4 GB) of Pi 5, de officiële voeding en een microSD-kaart van 32 GB. Een pc kan zijn plaats innemen, met Debian 13 of Ubuntu 24.04 LTS, geïnstalleerd zonder desktop: die installatie is alleen geverifieerd in containers, nog niet op echte pc-hardware.",
          "Een HDMI-kabel naar de tv van de ruimte, en een USB-camera en speakerphone. Croom is gebouwd op de Logitech MeetUp; elke USB-camera en speakerphone neemt deel aan vergaderingen.",
          "Je telefoon of laptop, op hetzelfde netwerk als de computer van de ruimte.",
          "Voor het eerste gesprek een van deze twee: een Google-account voor de ruimte, om deel te nemen aan Google Meet, of de sleutels van een Zoom Meeting SDK-app, om deel te nemen aan Zoom.",
        ],
      },
      { type: "h2", text: "Raspberry Pi OS op de kaart zetten" },
      {
        type: "steps",
        items: [
          "Open op je computer Raspberry Pi Imager. Kies je Pi-model, dan Raspberry Pi OS (64-bit) met desktop, en je microSD-kaart.",
          "Biedt Imager aanpassingen aan, stel dan een hostnaam in, bijvoorbeeld croom-room-1, de gebruikersnaam pi met een wachtwoord dat je bewaart, je wifi-netwerk en je tijdzone, en zet SSH aan. Schrijf de kaart.",
          "Steek de kaart in de Pi. Sluit de tv aan via HDMI en de camera en de speakerphone via USB, en daarna de voeding. Wacht tot het bureaublad op de tv verschijnt.",
          "Open Preferences, dan Raspberry Pi Configuration, dan System, en zet Auto Login aan, zodat de ruimte na een stroomstoring vanzelf terugkomt.",
        ],
      },
      { type: "h2", text: "Snelle start: één ruimte" },
      {
        type: "p",
        text: "Open een terminal op de computer van de ruimte, of maak verbinding via SSH, als de gewone gebruiker ervan. Er is geen bestand om te bewerken:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Dat duurt een paar minuten: de opdracht downloadt de software van de ruimte en een browser. Zonder naam krijgt de ruimte de naam van de machine. Wil je haar een naam geven, geef de eerste regel dan dit einde:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Na de herstart toont de tv Set up this room (deze ruimte instellen) en het adres van de pagina van de ruimte in grote letters, met daarnaast hetzelfde adres als QR-code.",
          "Open het adres op je telefoon of laptop, of richt de camera van je telefoon op de code. Bij een nieuwe ruimte toont de pagina van de ruimte Get started (aan de slag).",
          "Voor Google Meet tik je op Sign in to Google (aanmelden bij Google). De eerste keer kies je een pincode van 4 tot 8 cijfers. De aanmeldpagina van Google opent op de tv, je telefoon wordt er een touchpad voor, en Type on the TV toont een toetsenbord. Meld je aan als het Google-account van de ruimte en tik dan op Done.",
          "Voor Zoom tik je op Add Zoom keys en dan op Type the keys. Voer de SDK-sleutel en het SDK-geheim in, tik op Save the keys en dan op Restart now.",
          "Plak onder Join with a link een link, of typ een Zoom-vergader-ID of een Meet-code, en tik op Join (deelnemen). De tv toont de vergadering, en je telefoon de bediening ervan.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Na het eerste gesprek van de ruimte keert de tv terug naar de screensaver en verdwijnt Get started van de pagina van de ruimte. Een agenda, de bediening van de tv, een tafelscherm, een deurbord en het dashboard kun je elk later toevoegen: alles staat onder Options (opties), dan Settings (instellingen).",
      },
      {
        type: "warning",
        text: "Eerlijk is eerlijk: het project heeft de snelle start nog niet op echte hardware geprobeerd. Hij wordt bij elke wijziging uitgevoerd in een Debian 13-container, tot en met het adres op de tv en Get started op de pagina van de ruimte.",
      },
      { type: "h2", text: "Meerdere ruimtes: een voorbereide configuratie" },
      {
        type: "p",
        text: "Voor meerdere ruimtes richt je eerst het Croom-dashboard in: de configuratie van elke ruimte vraagt om het adres ervan en om een token. Geef elke Pi een vast adres op je router (een DHCP-reservering), zodat de andere schermen hem altijd kunnen vinden. Haal daarna, in een terminal op de Pi als de gebruiker van het bureaublad, de software op en maak het configuratiebestand van de ruimte:",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "Stel in het bestand de naam van de ruimte in en vervang de drie REPLACE-waarden: het adres van het dashboard op poort 3001, het registratietoken van de pagina Provisioning van het dashboard, en het Google Agenda-adres van de ruimte. Laat je het agenda-adres zoals het is, dan werkt de ruimte alleen met ingetypte links, totdat je het toevoegt onder Settings (instellingen). Installeer en start daarna de ruimte:",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "Het installatieprogramma heeft 10 tot 20 minuten nodig. Voer het uit met sudo vanuit het account van de bureaubladgebruiker, want de service draait als die gebruiker. Zodra de service is gestart, vult de screensaver van de ruimte de tv met de naam van de ruimte, de status en de tijd.",
      },
      {
        type: "p",
        text: "Open daarna op een laptop of telefoon op het kantoornetwerk http://croom-room-1.local:8080, of het IP-adres van de Pi met :8080 erachter. Tik op Options en dan op Settings: de eerste keer vraagt het scherm je om een pincode van 4 tot 8 cijfers te kiezen, waarmee je elke instelling van de ruimte opent. Eerlijk is eerlijk: een eerste deelname kan worden geweigerd. Zoom weigert de ruimte als geautomatiseerde gast zolang de Zoom-sleutels niet op het apparaat staan, en voor Google Meet moet de ruimte één keer zijn aangemeld als haar eigen Google Workspace-gebruiker. Voor beide is er een eigen handleiding, net als voor Google Agenda.",
      },
      { type: "h2", text: "Een tafelscherm en een deurbord met het apparaat verbinden" },
      {
        type: "p",
        text: "Geen van beide schermen zit met een kabel aan de Pi vast: elk heeft alleen een browser, stroom en het netwerk nodig. Voor een tafelscherm op een tweede Raspberry Pi met een aanraakscherm kloon je daarop de repository zoals hierboven, en voer je deze opdracht uit met het adres van de Pi van de ruimte:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "De pagina van de ruimte opent daarna bij elke aanmelding op volledig scherm, met een eigen schermtoetsenbord. Tik daarop op Options, dan Settings, dan Software, en tik op Allow (toestaan) naast de nieuwe Pi onder Devices waiting to join (apparaten die willen aansluiten). Stel op een tablet de startpagina van de kioskbrowser in op hetzelfde adres. Stel voor de deur de startpagina van een klein scherm in op dat adres met /sign erachter, bijvoorbeeld http://10.0.0.21:8080/sign. Gebruik op de schermen het IP-adres: veel tablets kunnen namen die op .local eindigen niet vinden.",
      },
      {
        type: "warning",
        text: "De pagina's van de ruimte staan bewust open op het lokale netwerk, over gewoon HTTP op poort 8080 en over HTTPS op poort 8443. Iedereen die ze kan bereiken, kan een vergadering bedienen en de titel ervan lezen. Alleen Settings zit achter de pincode. HTTPS gebruikt een certificaat van de eigen autoriteit van de ruimte en beschermt een scherm dat die autoriteit vertrouwt. Het is niet op echte apparaten geprobeerd. Zet ruimtes op een netwerk dat je vertrouwt.",
      },
    ],
    faq: [
      {
        q: "Welke Raspberry Pi en welk systeem zijn er nodig?",
        a: "Een Raspberry Pi 4 met 4 GB of een Pi 5, met Raspberry Pi OS 64-bit met desktop, Bookworm of Trixie. Of een pc (x86-64) met Debian 13 of Ubuntu 24.04 LTS, geïnstalleerd zonder desktop: die installatie is alleen geverifieerd in containers, en een pc heeft geen laptopswitch.",
      },
      {
        q: "Neemt de ruimte vanzelf deel aan vergaderingen?",
        a: "Nee. Niets neemt vanzelf deel aan een vergadering of verlaat die vanzelf. Iemand drukt op Join now (nu deelnemen), en die knop verschijnt vanaf tien minuten voor een reservering.",
      },
      {
        q: "Kan de ruimte deelnemen aan Microsoft Teams of Webex?",
        a: "Aan Webex nog niet. Aan Teams wel, waar je organisatie Azure Communication Services inricht; getest met een nabootsing, nooit in een echte vergadering. De ruimte neemt deel aan Zoom en Google Meet. Voor andere gesprekken kan Laptop mode de camera en de tv van de ruimte uitlenen aan een laptop op tafel, in ruimtes die de bijbehorende USB-switch hebben.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "Zo koppel je een vergaderruimte aan Google Agenda",
    metaTitle: "Een vergaderruimte koppelen aan Google Agenda",
    description:
      "Toon de reserveringen uit Google Agenda op de schermen van een vergaderruimte: ruimtes als resource, één serviceaccount met sleutel, delen en controleren.",
    intro:
      "Croom leest de eigen Google Workspace-agenda van elke ruimte, zodat reserveringen op het tafelscherm en het deurbord staan en je er met Join now (nu deelnemen) aan deelneemt. Het Google-deel doe je één keer voor alle ruimtes, in ongeveer 30 minuten. Het deel op het apparaat kost ongeveer vijf minuten per ruimte.",
    body: [
      { type: "h2", text: "Maak de ruimtes aan als resources" },
      {
        type: "p",
        text: "Je hebt een superbeheerder van Google Workspace nodig, of iemand die Buildings and resources (gebouwen en resources) mag beheren en een Google Cloud-project mag aanmaken.",
      },
      {
        type: "steps",
        items: [
          "Open de Beheerdersconsole op admin.google.com, dan Directory, dan Buildings and resources, dan Manage resources.",
          "Druk onder Buildings één keer op Add building en vul de naam, het adres en de verdiepingen in.",
          "Druk onder Resources voor elke ruimte op Add new resource. Kies de categorie Meeting space (room) en het type Conference room, en geef de ruimte dezelfde naam als op het apparaat, bijvoorbeeld Room 1.",
          "Open elke ruimte en kopieer de Resource email, die eindigt op @resource.calendar.google.com. Dat is het agenda-adres van de ruimte.",
        ],
      },
      { type: "h2", text: "Maak één serviceaccount en de sleutel ervan" },
      {
        type: "steps",
        items: [
          "Open de Cloud Console op console.cloud.google.com, maak een nieuw project met de naam Croom en controleer of het is geselecteerd.",
          "Ga naar APIs & Services, dan Library, zoek naar Google Calendar API en druk op Enable.",
          "Ga naar IAM & Admin, dan Service accounts. Druk op Create service account, noem het croom-rooms, druk op Create and continue, sla de rollen over en druk op Done.",
          "Open het account, ga naar Keys, druk op Add key, dan Create new key, en kies JSON. Er wordt een bestand gedownload. Hernoem het naar google-service-account.json.",
          "Kopieer het e-mailadres van het account. Het eindigt op .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "Zegt Google dat je geen sleutel mag aanmaken, dan staat het organisatiebeleid Disable service account key creation aan. Dat is de standaard voor nieuwere Google Cloud-organisaties. Zet onder IAM & Admin, dan Organization policies, de handhaving ervan uit voor het Croom-project en maak de sleutel opnieuw aan.",
      },
      {
        type: "warning",
        text: "De sleutel is een wachtwoord voor de agenda's van de ruimtes. Houd hem uit e-mail en chat, kopieer hem rechtstreeks naar de apparaten en verwijder daarna de gedownloade kopie.",
      },
      { type: "h2", text: "Deel de agenda van elke ruimte" },
      {
        type: "steps",
        items: [
          "Ga één keer, in de Beheerdersconsole, naar Apps, dan Google Workspace, dan Calendar, dan Sharing settings. Kies onder External sharing options for secondary calendars de optie Share all information, and outsiders can change calendars. De agenda's van ruimtes tellen als secundaire agenda's, en het serviceaccount is een extern adres.",
          "Open calendar.google.com. Druk naast Other calendars op +, kies Browse resources en vink de ruimtes aan.",
          "Open voor elke ruimte Settings and sharing. Voeg onder Share with specific people or groups het e-mailadres van het serviceaccount toe en zet de machtiging op Make changes to events.",
        ],
      },
      {
        type: "p",
        text: "Make changes to events (afspraken wijzigen) is de extra machtiging die nodig is om vanaf de schermen te reserveren. Een ruimte die is gedeeld met See all event details (alle afspraakgegevens bekijken) toont haar reserveringen, maar kan niet worden gereserveerd op het deurbord of aan tafel: wat daar wordt gereserveerd, blijft op het apparaat staan totdat het delen is aangepast.",
      },
      { type: "h2", text: "Zet de sleutel op het apparaat via Settings" },
      {
        type: "steps",
        items: [
          "Tik op het tafelscherm, of in de browser van een laptop op het adres van de pagina van de ruimte, op Options (opties) en dan op Settings (instellingen). Voer de pincode in en open Calendar.",
          "Voer het adres van de agenda van de ruimte in.",
          "Lever de sleutel aan met Upload from a laptop, of met From USB stick, met het .json-bestand in de hoofdmap van een stick die in de Pi van de ruimte zit. Daarna toont de pagina alleen van wie de sleutel is en wanneer die is opgeslagen.",
          "De pagina zegt Saved: applies after a restart (opgeslagen: geldt na een herstart). Tik op Restart now.",
        ],
      },
      { type: "h2", text: "Controleer het" },
      {
        type: "p",
        text: "Open Settings, dan Check, en tik op Calendar. Het antwoord noemt het account waarmee verbinding is gemaakt, de agenda van de ruimte en de volgende reserveringen, en zegt of het deurbord en de pagina van de ruimte in deze agenda kunnen reserveren. Dezelfde controle kun je uitvoeren vanuit een terminal op de Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Maak daarna in Google Agenda een testafspraak die over een paar minuten begint, met de ruimte toegevoegd onder Rooms en met een link van Google Meet of Zoom. Binnen een minuut staat de afspraak op de pagina van de ruimte onder Today, en tien minuten voor het begin verschijnt Join now.",
      },
    ],
    faq: [
      {
        q: "Werkt dit zonder Google Workspace?",
        a: "Voor deze handleiding is het nodig: elke ruimte is een resource in de Beheerdersconsole van Google Workspace. Een ruimte kan in plaats daarvan een ruimtepostvak van Microsoft 365 lezen. Ze toont dan de reserveringen en neemt eraan deel, en ze reserveert vanaf haar eigen schermen wanneer ze in het postvak mag schrijven; die route is alleen getest met een nabootsing. De stappen staan in docs/reference.md in de repository.",
      },
      {
        q: "Wat kan de sleutel?",
        a: "Hij kan alleen de agenda's lezen en reserveren die je ermee hebt gedeeld. Hij blijft op het apparaat van de ruimte. Wil je de toegang intrekken, verwijder dan de sleutel op de pagina Keys van het serviceaccount in de Cloud Console.",
      },
      {
        q: "Wat gebeurt er als Google niet bereikbaar is?",
        a: "De ruimte bewaart een lokale kopie van haar dag en blijft werken. Reserveringen die op de schermen van de ruimte worden gemaakt, blijven op het apparaat staan en gaan naar Google Agenda zodra die weer bereikbaar is.",
      },
      {
        q: "Waarom ontbreekt een reservering op de schermen van de ruimte?",
        a: "De ruimte is niet aan de afspraak toegevoegd, de ruimte heeft de afspraak geweigerd omdat dat tijdstip al bezet was, of de afspraak ligt meer dan 7 dagen in de toekomst. Geannuleerde reserveringen worden nooit getoond.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "Zo laat je een vergaderruimte deelnemen aan Google Meet zonder dat iemand zich aanmeldt",
    metaTitle: "Met een vergaderruimte deelnemen aan Google Meet",
    description:
      "Google Meet weigert geautomatiseerde gasten. Geef elke ruimte een eigen Workspace-gebruiker, laat de sessie niet verlopen en meld één keer aan.",
    intro:
      "Google Meet weigert gasten die via een geautomatiseerde browser binnenkomen, en zo neemt een apparaat in een ruimte nu eenmaal deel. De oplossing is om elke ruimte een eigen Google Workspace-gebruiker te geven en die één keer aan te melden. Daarna drukken de mensen in de ruimte gewoon op Join now (nu deelnemen).",
    body: [
      { type: "h2", text: "Waarom Meet een geautomatiseerde gast weigert" },
      {
        type: "p",
        text: "Meet accepteert de browser van een persoon als gast. Dezelfde browser wordt geweigerd als software hem bestuurt, met de melding “You can't join this video call” (je kunt niet deelnemen aan dit videogesprek), omdat een bestuurde browser laat weten dat hij geautomatiseerd is. Croom vermomt zijn browser nooit om daar omheen te komen. In plaats daarvan neemt de ruimte deel terwijl ze is aangemeld als Workspace-gebruiker, vanuit een browserprofiel dat op het apparaat wordt bewaard. Een aangemelde ruimte neemt zonder aankloppen deel aan de vergaderingen van je eigen organisatie, en vraagt bij die van alle anderen onder haar eigen naam om toegang.",
      },
      { type: "h2", text: "Eén Workspace-gebruiker per ruimte" },
      {
        type: "steps",
        items: [
          "Open in de Beheerdersconsole Directory, dan Users, dan Add new user. Bijvoorbeeld: voornaam Room, achternaam 1, primair e-mailadres room1@example.com.",
          "Stel zelf een sterk wachtwoord in, in plaats van Google er een te laten maken dat bij de eerste aanmelding moet worden gewijzigd.",
          "Herhaal dit voor elke ruimte. De weergavenaam is wat hosts zien als de ruimte deelneemt, dus houd daarvoor de naam van de ruimte aan.",
        ],
      },
      {
        type: "p",
        text: "Dit kost één Workspace-licentie per ruimte; een licentie van elke editie werkt. Eén gedeeld account op alle ruimtes is goedkoper, maar dan verschijnt elke ruimte onder één naam in gesprekken en kan niemand zien welke ruimte welke is.",
      },
      { type: "h2", text: "Sessies die niet verlopen" },
      {
        type: "steps",
        items: [
          "Maak onder Directory, dan Organizational units, een eenheid met de naam Meeting rooms. Selecteer de gebruikers van de ruimtes in de gebruikerslijst en verplaats ze erheen met Change organizational unit.",
          "Selecteer onder Security, dan Access and data control, dan Google session control, de eenheid Meeting rooms en stel de duur van de websessie in op nooit verlopen, of op de langste keuze die wordt aangeboden.",
          "Onder Security, dan Authentication, dan 2-Step Verification, voor dezelfde eenheid: sta gebruikers toe om het aan te zetten, maar dwing het niet af, zodat voor de eenmalige aanmelding alleen het wachtwoord nodig is.",
        ],
      },
      {
        type: "warning",
        text: "Zonder de sessie-instelling meldt Google de ruimtes volgens zijn eigen schema af, en moet iemand elke ruimte opnieuw aanmelden. Wordt een ruimte om de paar weken afgemeld, dan is de instelling niet toegepast op de eenheid Meeting rooms.",
      },
      { type: "h2", text: "De eenmalige aanmelding, vanaf de tafel op de tv" },
      {
        type: "steps",
        items: [
          "Tik op het tafelscherm op Options (opties) en dan op Settings (instellingen), voer de pincode in en open Meetings. Heeft de ruimte nog geen aanmeldmap, tik dan op Use /var/lib/croom/meet-profile en daarna op Restart now.",
          "Tik op Sign in to Google (aanmelden bij Google). De aanmeldpagina van Google vult de tv, en de tafel toont een touchpad op volledig scherm met Type on the TV, Done en Cancel.",
          "Klik met de touchpad op het e-mailveld op de tv en gebruik daarna Type on the TV om het adres van de ruimte in te voeren, bijvoorbeeld room1@example.com. Voer het wachtwoord in en accepteer de vragen van Google op dezelfde manier.",
          "Toont Google het account, tik dan op Done. De tafel zegt Signed in as, met het adres, en de tv krijgt de screensaver terug.",
        ],
      },
      {
        type: "p",
        text: "Cancel, of 15 minuten zonder aanraking, verandert niets. De aanmelding wordt geweigerd zolang de ruimte in een vergadering zit. Kan de tafel niet worden gebruikt, dan kun je dezelfde aanmelding uitvoeren vanuit een terminal, via VNC, nadat je eerst de service van de ruimte hebt gestopt. Hier is pi de gebruiker waaronder de service draait:",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Test het" },
      {
        type: "p",
        text: "Start een vergadering vanuit een account in je eigen organisatie, typ de code of de link op het tafelscherm en druk op Join. De ruimte zit binnen ongeveer vijftien seconden in het gesprek, en niemand hoeft haar toe te laten. Bij een vergadering die wordt gehost door een andere organisatie of door een persoonlijk Google-account vraagt de ruimte onder haar eigen naam om toegang, en heeft de host vijf minuten om haar toe te laten.",
      },
      {
        type: "p",
        text: "Eén beperking om te kennen: de Engelse knopteksten die de ruimte op de gesprekspagina van Meet zoekt, zijn nog niet bevestigd op een echt apparaat in een ruimte. Een bediening waarvan de knop niet wordt gevonden, wordt verborgen in plaats van verkeerd ingedrukt.",
      },
    ],
    faq: [
      {
        q: "Wat kan de ruimte vanaf de tafel doen in een Meet-gesprek?",
        a: "Dempen, camera, hand opsteken, ondertiteling, indeling, reacties, de deelnemerslijst met Pin, chat en hostacties. De tafel toont alleen wat Meet de ruimte op dat moment aanbiedt.",
      },
      {
        q: "Waar wordt de aangemelde sessie bewaard?",
        a: "Op het apparaat van de ruimte, in /var/lib/croom/meet-profile, een map die van de gebruiker van de service van de ruimte is en van niemand anders. Wil je de toegang van een ruimte intrekken, schors dan de gebruiker van die ruimte in de Beheerdersconsole.",
      },
      {
        q: "De pagina van de ruimte zegt dat de aanmelding is verlopen of nooit is gedaan. Wat nu?",
        a: "De aanmeldpagina van Google verscheen in plaats van de vergadering. Doe Sign in to Google opnieuw onder Settings, dan Meetings.",
      },
      {
        q: "Google vraagt tijdens de aanmelding om een telefoon of een tweede factor. Waarom?",
        a: "2-Step Verification wordt afgedwongen voor de gebruikers van de ruimtes. Stel de eenheid Meeting rooms zo in dat het is toegestaan maar niet wordt afgedwongen, wacht een paar minuten en probeer het opnieuw.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "Zo neem je vanaf een Raspberry Pi deel aan Zoom-vergaderingen",
    metaTitle: "Deelnemen aan Zoom-vergaderingen vanaf een Raspberry Pi",
    description:
      "Zoom blokkeert geautomatiseerde gasten in de webclient. Neem vanaf een Raspberry Pi deel via de Meeting SDK: de app, de beoordeling, de inloggegevens.",
    intro:
      "Een Croom-ruimte neemt deel aan Zoom via de Meeting SDK van Zoom, de route die Zoom ondersteunt voor een eigen client. Vergaderingen op je eigen Zoom-account werken zodra de sleutels van de SDK-app op het apparaat staan. Voor vergaderingen die door andere accounts worden gehost, is eerst de beoordeling van Zoom nodig, en die duurt weken.",
    body: [
      { type: "h2", text: "Waarom de openbare webclient de ruimte weigert" },
      {
        type: "p",
        text: "Bij een apparaat in een ruimte zit niemand achter een toetsenbord, dus software bestuurt de browser. De openbare webclient van Zoom antwoordt zo'n browser met “Automated bots aren't allowed to join this meeting” (geautomatiseerde bots mogen niet deelnemen aan deze vergadering). Dat is het beleid van Zoom, geen probleem met de opmaak van de pagina, en Croom vermomt zijn browser niet om eromheen te komen. Een ruimte zonder bestand met inloggegevens valt terug op die webclient, en Zoom blokkeert haar.",
      },
      { type: "h2", text: "Maak de Meeting SDK-app" },
      {
        type: "steps",
        items: [
          "Meld je aan bij de App Marketplace op marketplace.zoom.us als eigenaar van het account, of als beheerder met een rol die de machtiging Zoom for developers heeft. Open Develop en kies Build App.",
          "Kies General App en druk op Create. Zoom heeft het oude app-type Meeting SDK in de General App opgenomen.",
          "Geef de app op Basic Information een naam, bijvoorbeeld Croom rooms, en kies Admin-managed.",
          "Open Features en het tabblad Embed, zet Meeting SDK aan en sla op. Laat de drie schakelaars eronder uit.",
          "Voeg op Scopes user:read:zak:admin toe. Met een lege pagina Scopes gaat het aanmaken niet verder.",
          "Kopieer onder App Credentials de Development Client ID en Client Secret.",
        ],
      },
      { type: "h2", text: "Wat meteen werkt met je eigen account" },
      {
        type: "p",
        text: "Met het ontwikkelpaar neem je meteen deel aan vergaderingen die op je eigen Zoom-account worden gehost. Zijn dat de enige vergaderingen waaraan je ruimtes deelnemen, zet dan de twee sleutels op het apparaat en stop hier.",
      },
      { type: "h2", text: "Wat de beoordeling van Zoom toevoegt" },
      {
        type: "p",
        text: "Zoom laat een SDK-app pas deelnemen aan vergaderingen die door andere accounts worden gehost nadat Zoom de app heeft beoordeeld en, sinds maart 2026, alleen als aangemelde Zoom-gebruiker. Voor vergaderingen van klanten en leveranciers heb je nog drie dingen nodig:",
      },
      {
        type: "list",
        items: [
          "De beoordeling. Kies voor de app Request to publish, vul de vermelding en een kort Technical Design Document in, kies het publiek External Zoom users en dien de aanvraag in. Zet de app na de goedkeuring op Unlisted en gebruik de Production Client ID en Client Secret ervan.",
          "Een Server-to-Server OAuth-app met de scopes user:read:zak:admin en user:read:token:admin, geactiveerd. Kopieer de Account ID, de Client ID en de Client Secret ervan.",
          "Een Zoom-gebruiker voor elke ruimte, van het type Basic, met de naam van de ruimte als weergavenaam.",
        ],
      },
      {
        type: "p",
        text: "Hoelang het duurt: de beoordeling duurt weken, en Zoom vraagt ontwikkelaars om minstens een maand van tevoren in te dienen. Zoom wilde de pagina's met documentatie, privacy en voorwaarden op een geverifieerd domein dat van jou is, en een demovideo of een livesessie van een ruimte die deelneemt. Elke organisatie dient haar eigen app in; er is geen gedeelde Croom-app. Een uitgewerkte aanvraag om over te nemen staat in deploy/zoom-marketplace/ in de repository.",
      },
      {
        type: "warning",
        text: "De route voor externe hosts is nog niet geverifieerd met een echte vergadering die door een ander account wordt gehost. Weigert Zoom na de goedkeuring nog steeds, dan is de terugvaloptie de eigen OAuth-autorisatie van de SDK-app, en die is niet gebouwd.",
      },
      { type: "h2", text: "Het bestand met inloggegevens" },
      {
        type: "p",
        text: "Kopieer deploy/rooms/zoom-credentials.example.json naar zoom-credentials.json. Vul sdk_client_id en sdk_client_secret altijd in, en account_id, s2s_client_id, s2s_client_secret en room_user voor externe vergaderingen. Die vier horen bij elkaar: vul ze allemaal in of geen enkele. Elke ruimte krijgt een eigen bestand, omdat room_user verschilt.",
      },
      {
        type: "steps",
        items: [
          "Tik op het tafelscherm op Options (opties) en dan op Settings (instellingen), voer de pincode in en open Meetings.",
          "Lever het bestand aan door het te uploaden vanaf een laptop of vanaf een USB-stick in de Pi van de ruimte, of tik op Type the keys voor de twee SDK-sleutels.",
          "Tik op Restart now.",
          "Open Check en tik op Zoom keys. Het antwoord eindigt met Ready.",
        ],
      },
      {
        type: "p",
        text: "Dezelfde controle kun je uitvoeren vanuit een terminal op de Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "Heeft elke ruimte een betaalde Zoom-licentie nodig?",
        a: "Nee. De Zoom-gebruiker van de ruimte is een Basic-gebruiker, en die is gratis op een betaald account. Die gebruiker host nooit iets.",
      },
      {
        q: "Is de app na de beoordeling van Zoom openbaar?",
        a: "Nee. Beoordeeld betekent niet openbaar. Na de goedkeuring zet je de app op Unlisted. De app heeft geen eigen schermen of aanmelding, en is dus nutteloos zonder de inloggegevens op je apparaten.",
      },
      {
        q: "Wat kan de ruimte vanaf de tafel doen in een Zoom-vergadering?",
        a: "Dempen, camera, hand opsteken, reacties, ondertiteling, galerij- of sprekerweergave, eigen beeld verbergen, deelnemers, chat (alleen lezen), de bediening voor de host, en Magnify (vergroten) om een gedeeld scherm tot 4 keer te vergroten. De knopteksten die de ruimte zoekt, zijn afgelezen uit de bestanden van de webclient 6.5.0 van Zoom, nog niet uit een echte vergadering; een bediening waarvan de knop niet wordt gevonden, wordt verborgen in plaats van verkeerd ingedrukt.",
      },
      {
        q: "Waar vul je de toegangscode van de vergadering in?",
        a: "Die kan in de link staan, in de uitnodigingstekst die in de reservering is geplakt, of je typt hem in het veld Passcode dat op het tafelscherm verschijnt bij een losse vergader-ID of een link zonder toegangscode.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "Zo laat je op een scherm bij de deur zien of een vergaderruimte vrij is",
    metaTitle: "Op een scherm bij de deur zien of een ruimte vrij is",
    description:
      "Hang een bord bij de deur van de vergaderruimte: elke browser op /sign, groen, oranje en rood, reserveren bij de deur, en de lichtbalk van de SMT1019.",
    intro:
      "Elke Croom-ruimte biedt een pagina voor het deurbord aan die zegt of de ruimte vrij is, door wie ze bezet is en tot wanneer. Elk klein scherm met een browser kan die tonen. Op een SMT1019-wandpaneel laat een app bovendien de rand van het paneel oplichten in de kleur van de status.",
    body: [
      { type: "h2", text: "Elke browser op /sign" },
      {
        type: "steps",
        items: [
          "Hang een klein scherm bij de deur, op een netwerk dat het apparaat van de ruimte kan bereiken. Het heeft alleen stroom en het netwerk nodig, via PoE of wifi.",
          "Stel de startpagina van de browser in op het adres van het apparaat van de ruimte op poort 8080, gevolgd door /sign. Bijvoorbeeld: http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "Het bord toont de naam van de ruimte, de naam van de organisatie naast het logo, de tijd en de datum, en de volgende drie reserveringen van vandaag; This week (deze week) toont de komende zeven dagen. De pagina vraagt geen aanmelding: ze is alleen bedoeld voor het kantoornetwerk. Voor de knoppen is een aanraakscherm nodig.",
      },
      { type: "h2", text: "De kleuren en wat ze betekenen" },
      {
        type: "list",
        items: [
          "Groen: vrij. Er is nu niets bezig en er begint niets binnen tien minuten. Op het label staat bijvoorbeeld Free until 1:00 PM.",
          "Oranje: begint bijna. Binnen tien minuten begint een reservering.",
          "Rood: in gebruik of gereserveerd. Er is een vergadering of een reservering bezig, bijvoorbeeld Booked until 2:00 PM.",
          "Grijs: Sign not connected (bord niet verbonden). Het bord kan het apparaat van de ruimte niet bereiken.",
        ],
      },
      {
        type: "p",
        text: "De status wordt op drie manieren tegelijk getoond, zodat je hem vanuit de gang kunt lezen: een gekleurde balk langs de linkerrand, een effen label onder de naam van de ruimte, en een ring om de reservering die bezig is.",
      },
      { type: "h2", text: "Reserveren bij de deur" },
      {
        type: "p",
        text: "Om te reserveren moet de ruimte gekoppeld zijn aan een agenda waarin ze kan schrijven: Google Agenda, zo gedeeld dat de ruimte afspraken mag wijzigen, of een ruimtepostvak van Microsoft 365 waarin de ruimte mag schrijven. Een Microsoft 365-ruimte die haar agenda alleen mag lezen, toont haar reserveringen, en zegt Book this room in Outlook (reserveer deze ruimte in Outlook) op de plek waar de knoppen zouden staan. Niemand heeft bij het bord een login of een pincode nodig.",
      },
      {
        type: "steps",
        items: [
          "Wil je een vrije ruimte meteen gebruiken, tik dan op Use now (nu gebruiken). Typ je naam of de naam van de vergadering, kies een duur en tik op Start. Het bord wordt rood.",
          "Wil je vooruit reserveren, tik dan op Book (reserveren). Kies de dag, vandaag of een van de volgende zes, en dan een vrije begintijd. De tijden lopen per 15 minuten van 8:00 AM tot 6:00 PM, tenzij de reserveringstijden zijn aangepast.",
          "Typ een naam, kies bij How long een duur van 15 minuten tot 4 uur, en tik op Book.",
        ],
      },
      {
        type: "p",
        text: "De reservering komt in de Google-agenda van de ruimte. Bij een reservering die op de schermen van de ruimte is gemaakt en nog niet is begonnen, staat Cancel (annuleren). End now (nu beëindigen) staat alleen op het tafelscherm, zodat niemand in de gang een vergadering beëindigt. Een reservering die in Google Agenda is gemaakt, wijzig je in Google.",
      },
      {
        type: "tip",
        text: "Titels van vergaderingen zijn openbaar: ze staan op het deurbord. Gebruik voor een vertrouwelijke vergadering een neutrale titel.",
      },
      { type: "h2", text: "Het SMT1019-wandpaneel en de lichtbalk" },
      {
        type: "p",
        text: "De SMT1019 is een PoE-wandpaneel van 10,1 inch met Android 14. De Croom Door Sign-app toont dezelfde pagina op volledig scherm en laat de ledbalk rond het paneel oplichten: groen als de ruimte vrij is, geel als een reservering binnen tien minuten begint, rood als de ruimte in gebruik is, en uit als het bord niet verbonden is.",
      },
      {
        type: "p",
        text: "Is de app ingesteld als device owner (apparaateigenaar) van het paneel, dan kan de ruimte het paneel herstarten, de wifi ervan wijzigen en de app bijwerken vanuit Settings (instellingen) op het tafelscherm. Daarvoor zijn een fabrieksreset, de release-APK via USB en een paar adb-opdrachten nodig, ongeveer 30 minuten per paneel; ze staan in android/door-sign/README.md in de repository. De app kan zich ook gedragen als een ONVIF-camera voor UniFi Protect, en dat staat standaard uit.",
      },
      {
        type: "warning",
        text: "Het herstarten, bijwerken en verplaatsen van een paneel vanuit Settings is tot nu toe geverifieerd met nabootsingen van Android, nog niet op een echt paneel. Een update van de app kan niet worden teruggedraaid, omdat Android alleen een nieuwere versie installeert.",
      },
      { type: "h2", text: "De keuzes onder Options" },
      {
        type: "p",
        text: "Het uiterlijk van het bord kies je op het tafelscherm onder Options (opties), dan Door sign, zonder pincode. Elk deurbord van de ruimte volgt binnen een paar seconden.",
      },
      {
        type: "list",
        items: [
          "Door sign background: acht foto's van Austin, Texas onder een marineblauwe laag, of Plain, waarbij alleen het marineblauw overblijft.",
          "Your pictures: je eigen foto's, zodra de ruimte er heeft. Je voegt ze toe onder Settings, dan Door sign pictures, achter de pincode, op een laptop of telefoon op het kantoornetwerk: JPEG, PNG of WebP, hooguit twaalf. Tot nu toe is dit uitgevoerd met afbeeldingsbestanden in een browser op een computer, nog niet op een Raspberry Pi, een wandpaneel of een telefoon.",
          "Football scores: een strook langs de onderkant voor Texas, Michigan, Texas A&M en Missouri, die standaard allemaal uit staan. Zolang er één aan staat, leest het apparaat van de ruimte de openbare feed met het wedstrijdschema van ESPN.",
        ],
      },
    ],
    faq: [
      {
        q: "Moet het scherm bij de deur het SMT1019-paneel zijn?",
        a: "Nee. Elk klein scherm met een browser toont het bord. De lichtbalk hoort bij de SMT1019; op een andere Android-tablet toont de app het bord zonder licht.",
      },
      {
        q: "Kan iemand bij de deur een vergadering beëindigen?",
        a: "Nee. End now staat alleen op het aanraakscherm op tafel.",
      },
      {
        q: "Wat toont het bord als het apparaat van de ruimte uit staat?",
        a: "Het wordt grijs en zegt Sign not connected, en de lichtbalk van het paneel gaat uit. Het herstelt zich vanzelf zodra het apparaat van de ruimte weer antwoordt.",
      },
      {
        q: "Heeft het scherm bij de deur internettoegang nodig?",
        a: "Nee. Het hoeft alleen het apparaat van de ruimte te bereiken op poort 8080, over gewoon HTTP. Het is het apparaat van de ruimte dat met Google praat.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "Zo bedien je de tv van de ruimte vanaf de vergadertafel",
    metaTitle: "De tv van de ruimte bedienen vanaf de vergadertafel",
    description:
      "Koppel de tv van de ruimte vanaf het tafelscherm: LG, Samsung, Sony, Roku TV, Fire TV of Google TV. Find TVs, de tv wekken, afstandsbediening, touchpad.",
    intro:
      "Een Croom-ruimte bedient haar tv via het netwerk. Vanaf het tafelscherm zoek je de tv, koppel je hem één keer, en krijg je aan/uit, ingang, volume, een volledige afstandsbediening en een touchpad. Zes soorten tv's kun je bedienen; elk ander HDMI-scherm toont nog steeds de vergadering.",
    body: [
      { type: "h2", text: "Welke tv's, en wat de tafel met elk ervan kan doen" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "Wat op elke tv aan moet staan" },
      {
        type: "list",
        items: [
          "LG webOS: LG Connect Apps aan, en Mobile TV On (op sommige tv's heet het Turn on via Wi-Fi), tenzij Quick Start+ aan staat. Kijk onder Settings, General, Devices; bij recente webOS-versies staan ze meestal onder TV Management of External Devices.",
          "Samsung Tizen: Power On with Mobile aan, in de netwerkinstellingen van de tv. Blijft de tv vragen of Croom toegang mag krijgen, zet dan Access Notification op First Time Only onder Device Connection Manager.",
          "Sony Bravia: IP control, met Authentication op Normal and Pre-Shared Key, en Remote start.",
          "Roku TV: Control by mobile apps op Enabled, en Fast TV start.",
          "Fire TV: ADB debugging, onder Settings, My Fire TV, Developer options.",
          "Google TV: niets op de tv.",
          "Allemaal: de tv en de Pi van de ruimte op hetzelfde lokale netwerk, en het adres van de tv gereserveerd op de router, zodat het hetzelfde blijft.",
        ],
      },
      { type: "h2", text: "Find TVs en koppelen" },
      {
        type: "steps",
        items: [
          "Zet de tv aan en houd de eigen afstandsbediening van de tv bij de hand.",
          "Tik op het tafelscherm op Options (opties), dan TV, dan Find TVs (tv's zoeken). Na een paar seconden staan de tv's die de ruimte op het netwerk kan herkennen in de lijst.",
          "Tik op Connect naast de tv van de ruimte. De ruimte slaat het merk, het adres en het MAC-adres dat ze kon vinden op, en begint met koppelen.",
          "Koppel de tv. Bij een LG of een Samsung accepteer je binnen een minuut het verzoek van Croom, met de eigen afstandsbediening van de tv. Bij een Fire TV vink je Always allow from this computer aan en kies je daarna Allow. Bij een Sony of een Google TV typ je aan tafel de code die de tv toont. Een Roku TV vraagt niets.",
          "Tik op Change TV en open Connection settings. Controleer TV MAC address en Room Pi input, dat HDMI 1 is tenzij je het wijzigt, en tik dan op Save connection.",
        ],
      },
      {
        type: "p",
        text: "Je hoeft geen configuratiebestand te bewerken en niet te herstarten. Kon het MAC-adres niet worden gevonden, voer dan het adres in dat in de netwerkinstellingen van de tv bij de actieve verbinding staat. De tafel maakt ook zonder dat adres verbinding, maar om de tv aan te zetten is het nodig.",
      },
      { type: "h2", text: "De tv wekken voor een vergadering" },
      {
        type: "p",
        text: "Een LG of een Samsung wordt gewekt met een Wake-on-LAN-bericht, en daarom is het MAC-adres ervan belangrijk. De andere vier krijgen ook via hun eigen verbinding de opdracht om aan te gaan, en dat werkt zolang de tv in stand-by op het netwerk blijft. Standaard wekt de ruimte de tv wanneer de software start en voor elke deelname. Voor een deelname schakelt ze de tv ook naar de ingang van de Pi van de ruimte, zelfs vanaf live-tv of een app, behalve bij een Samsung. Een deelname wacht maximaal 15 seconden op de tv en gaat dan zonder de tv door. Een tv die vanaf de tafel is uitgezet, blijft uit totdat iemand hem aanzet of de volgende deelname begint.",
      },
      { type: "h2", text: "De afstandsbediening" },
      {
        type: "p",
        text: "Open die met Options, dan TV, of tijdens een vergadering met TV in de bovenste balk: Power, Input, Home, Menu, het volume en Mute, de zendertoetsen, een ronde pijltjestoets met OK, Back, Exit, Info en Guide, de cijfertoetsen, en de afspeel- en kleurtoetsen. Power vraagt om een tweede tik om de tv uit te zetten. Input toont de ingangen van de tv, waarbij die van de Pi van de ruimte is gemarkeerd met Croom. Een tv aanzetten duurt tot ongeveer 23 seconden.",
      },
      { type: "h2", text: "De touchpad" },
      {
        type: "p",
        text: "Onder de toetsen staan drie standen. Pointer maakt van de pijltjestoets een trackpad voor de eigen cursor van de tv, bij LG. Room Pi mouse beweegt een virtuele muis op de Pi achter de tv, om tijdens een gesprek op een dialoogvenster op de tv te klikken. Full-screen touchpad geeft het hele tafelscherm aan een van beide. Eén vinger beweegt, een tik klikt, twee vingers scrollen, en ingedrukt houden en dan bewegen sleept.",
      },
      { type: "h2", text: "Wat sommige tv's niet kunnen melden" },
      {
        type: "p",
        text: "De bediening van Samsung gebruikt een lokale verbinding, zonder SmartThings-account. Via die verbinding meldt de tv niet betrouwbaar wat de huidige ingang is, hoe hoog het volume is en of het geluid is gedempt. Daarom opent Input het bronmenu van de tv in plaats van rechtstreeks te schakelen, zet Mute het geluid afwisselend uit en aan, en kan de ruimte voor een deelname niet zelf de HDMI-ingang kiezen. Pointer is verborgen bij een Samsung-tv.",
      },
      {
        type: "p",
        text: "Alleen een LG heeft een aanwijzer voor de eigen cursor van de tv. Een Roku TV en een Fire TV melden hun volume niet, en ook niet of het geluid is gedempt; de volumetoetsen werken wel. Een Fire TV of een Google TV kan niet zeggen welke ingang hij toont, dus de ruimte schakelt hem bij elke deelname om. Verschijnt de Pi van de ruimte niet, probeer dan de volgende aansluiting onder Connection settings.",
      },
      {
        type: "warning",
        text: "Eerlijk is eerlijk over het testen: geen van de zes is door dit project met een echte tv getest. De afstandsbediening, het koppelen en de touchpad zijn geverifieerd met nagebootste tv's en een nagebootste muis. Een ruimte bevestigt haar eigen tv bij het eerste gebruik.",
      },
    ],
    faq: [
      {
        q: "Gebruikt het HDMI-CEC?",
        a: "Nee. Alle bediening van de tv loopt via het netwerk, en daarom moeten de tv en de Pi van de ruimte op hetzelfde lokale netwerk zitten.",
      },
      {
        q: "Find TVs vindt niets. Wat moet ik controleren?",
        a: "Of de tv aan staat, of LG Connect Apps aan staat bij een LG, en of de tv en de Pi van de ruimte op hetzelfde netwerk zitten. Een firewall op de Pi die inkomend UDP blokkeert, verbergt elke tv.",
      },
      {
        q: "De tv blijft vragen om opnieuw te koppelen. Wat nu?",
        a: "De tv is de tafel vergeten, bijvoorbeeld na een reset. Tik op Forget TV, dan op Pair, en accepteer het nieuwe verzoek op de tv met de eigen afstandsbediening van de tv.",
      },
      {
        q: "Wie kan de afstandsbediening gebruiken?",
        a: "Iedereen op het netwerk die de pagina van de ruimte kan openen: net als de rest van de pagina vraagt de afstandsbediening geen aanmelding. Zet ruimtes op een netwerk dat je vertrouwt.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "Zo houd je alle vergaderruimtes in de gaten vanaf één dashboard op een Raspberry Pi",
    metaTitle: "Een dashboard voor vergaderruimtes op een Raspberry Pi",
    description:
      "Het Croom-dashboard op een eigen Raspberry Pi: alle ruimtes in één oogopslag, één installatieopdracht, registratietokens, nachtelijke back-up, gewoon HTTP.",
    intro:
      "Het Croom-dashboard is één kleine Raspberry Pi op het kantoornetwerk die altijd aan staat en waaraan elke ruimte zich meldt. Eén opdracht installeert het, en dezelfde opdracht werkt het bij. Reken op ongeveer 30 minuten, waarvan het meeste wachten is terwijl de Pi downloadt en bouwt.",
    body: [
      { type: "h2", text: "Wat het toont" },
      {
        type: "p",
        text: "Het dashboard toont alle ruimtes in één oogopslag: welke apparaten van ruimtes online zijn, hun status en hun vergaderingen. Onder elke ruimte staan de tafelschermen en deurborden van die ruimte, zoals de ruimte ze meldt. Op de pagina Provisioning maak je het registratietoken dat elke ruimte nodig heeft. Ruimtes blijven deelnemen aan gesprekken terwijl het dashboard uit staat. Ze staan alleen op Offline totdat het terug is.",
      },
      { type: "h2", text: "Wat je nodig hebt" },
      {
        type: "list",
        items: [
          "Een Raspberry Pi 4 of Pi 5 met 4 GB of meer, de officiële voeding, een ethernetkabel en een microSD-kaart van 32 GB. Elke andere 64-bit Docker-host werkt ook.",
          "Een computer met Raspberry Pi Imager en SSH. De Pi van het dashboard heeft geen scherm of toetsenbord nodig.",
          "De inloggegevens van je router, om het adres van de Pi te reserveren.",
        ],
      },
      {
        type: "tip",
        text: "Zet het dashboard op een eigen Pi, niet op het apparaat van een ruimte. De Pi van een ruimte heeft het druk tijdens gesprekken, en is het eerste dat wordt losgekoppeld of opnieuw geïnstalleerd.",
      },
      { type: "h2", text: "De Pi voorbereiden" },
      {
        type: "steps",
        items: [
          "Kies in Raspberry Pi Imager Raspberry Pi OS Lite (64-bit). Stel de hostnaam in op croom, kies een gebruikersnaam en een wachtwoord dat je bewaart, en je tijdzone, en zet SSH aan. Sla wifi over en gebruik de kabel.",
          "Start de Pi op, wacht twee minuten en meld je vanaf je computer aan met ssh pi@croom.local, met je eigen gebruikersnaam in plaats van pi.",
          "Typ hostname -I om het adres van de Pi te zien, en reserveer dat adres daarna in je router (een DHCP-reservering). Het komt in de configuratie van elke ruimte.",
        ],
      },
      { type: "h2", text: "Installeren met één opdracht" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "Het installatieprogramma installeert Docker, kopieert de code naar /opt/croom-dashboard, schrijft de geheimen één keer naar een afgeschermd bestand, bouwt en start het dashboard met de bijbehorende PostgreSQL-database, en stelt nachtelijke back-ups in. Het bouwen duurt op een Pi ongeveer tien minuten. De laatste regels tonen het adres van het dashboard, het e-mailadres van de beheerder en een wachtwoord dat alleen deze ene keer wordt getoond, dus kopieer het meteen. Open daarna het dashboard vanaf een computer op het kantoornetwerk, meld je aan en wijzig het wachtwoord onder Settings.",
      },
      {
        type: "p",
        text: "Wil je later bijwerken, voer dan het installatieprogramma opnieuw uit. Het haalt de nieuwe code op, bouwt opnieuw en herstart; apparaten, gebruikers en tokens blijven bewaard.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Registratietokens" },
      {
        type: "steps",
        items: [
          "Typ op Provisioning de naam van de ruimte en druk op Generate Token.",
          "Kopieer het token dat onder Enrollment Token staat naar de configuratie van die ruimte, samen met het adres van het dashboard op poort 3001, bijvoorbeeld http://10.0.0.50:3001.",
          "Installeer of herstart de ruimte. Binnen een minuut verschijnt ze op Devices als online.",
        ],
      },
      {
        type: "p",
        text: "Een token werkt één keer, en 24 uur lang. De ruimte ruilt het in voor een eigen sleutel, die ze op het apparaat bewaart en waarmee ze voortaan aantoont wie ze is. Wordt een apparaat opnieuw geïnstalleerd, maak er dan een nieuw token voor. Bij een ruimte die al draait, staan het adres van het dashboard en het token ook op het tafelscherm, onder Settings, dan AI & dashboard.",
      },
      { type: "h2", text: "Back-ups" },
      {
        type: "p",
        text: "Elke nacht om 02:30 wordt vanzelf een back-up gemaakt in /var/backups/croom-dashboard, alleen leesbaar voor root, en er worden 14 dagen bewaard. Zo maak je er nu meteen een:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "Gewoon HTTP op het kantoornetwerk" },
      {
        type: "warning",
        text: "Het dashboard gebruikt gewoon HTTP, zonder TLS. Het is bedoeld voor het kantoornetwerk: niets is vanaf internet bereikbaar, tenzij je een poort doorstuurt, en de installatie vraagt je dat nooit. HTTPS is niet ingebouwd.",
      },
      { type: "h2", text: "Achter single sign-on, of op Kubernetes" },
      {
        type: "p",
        text: "Een eigen reverse proxy kan TLS en de aanmelding van je organisatie voor het dashboard zetten. Het is een tweede deur: mensen melden zich aan bij de proxy, en daarna bij het dashboard zelf. De handleiding daarvoor is deploy/dashboard/single-sign-on.md in de repository, en de twee voorbeelden erin zijn alleen met nabootsingen uitgevoerd.",
      },
      {
        type: "p",
        text: "Een organisatie die Kubernetes gebruikt, kan het dashboard installeren met de Helm-chart in deploy/kubernetes/croom-dashboard, in plaats van met Docker Compose. Eerlijk is eerlijk: de chart is gerenderd en gecontroleerd aan de hand van de Kubernetes-schema's, en nooit op een echt cluster geïnstalleerd.",
      },
    ],
    faq: [
      {
        q: "Stoppen ruimtes met werken als het dashboard uit de lucht is?",
        a: "Nee. Ruimtes blijven deelnemen aan gesprekken. Ze staan in het dashboard alleen op Offline totdat het terug is. Na een stroomstoring komt het dashboard binnen ongeveer een minuut vanzelf terug.",
      },
      {
        q: "Is er een gehoste versie van het dashboard?",
        a: "Nee. Er is geen Croom-cloud en geen account. Het dashboard draait op je eigen Raspberry Pi of Docker-host, op je eigen netwerk.",
      },
      {
        q: "Ik ben het beheerderswachtwoord vergeten. Wat nu?",
        a: "Verwijder de beheerder uit de database en herstart het dashboard: bij de volgende start wordt de beheerder opnieuw aangemaakt vanuit het afgeschermde instellingenbestand. De twee opdrachten staan in deploy/dashboard/README.md in de repository.",
      },
      {
        q: "Wat doet een update met de database?",
        a: "Bij elke start werkt het dashboard eerst de tabellen bij die een oudere versie heeft gemaakt, zonder een rij te verwijderen, en maakt het daarna de ontbrekende tabellen aan. Na een update vanaf een versie zonder apparaatsleutels registreert elke ruimte zich één keer opnieuw, met een nieuw token; gebruikers, ruimtes en hun geschiedenis blijven bewaard.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "Zo gebruik je de camera en de tv van de ruimte voor een Teams- of Webex-gesprek vanaf een laptop",
    metaTitle: "Camera en tv van de ruimte voor een Teams- of Webex-gesprek",
    description:
      "Voor Webex, of een Teams-vergadering waaraan de ruimte niet kan deelnemen: Laptop mode leent camera, speakerphone en tv uit aan een laptop op tafel.",
    intro:
      "Een Croom-ruimte neemt deel aan Zoom en Google Meet, en aan Microsoft Teams waar je organisatie Azure Communication Services heeft ingericht (getest met een nabootsing, nooit in een echte vergadering). Aan Webex neemt ze niet deel. Voor een Webex-gesprek, of een Teams-vergadering waaraan de ruimte niet kan deelnemen, geeft Laptop mode de camera, de microfoons en de luidspreker van de ruimte aan een laptop op tafel en zet de laptop op de tv, zonder dat iemand de apparatuur van de ruimte hoeft los te koppelen.",
    body: [
      { type: "h2", text: "Wat Laptop mode doet" },
      {
        type: "p",
        text: "De Logitech MeetUp van de ruimte, die camera, microfoons en luidspreker in één USB-apparaat is, hoort normaal bij de Pi achter de tv. Tikt iemand op het tafelscherm op Laptop, dan gaat de MeetUp naar een USB-kabel op tafel en schakelt de tv naar de HDMI-ingang van de laptop. De laptop voert het gesprek in zijn eigen app, met de MeetUp als camera, microfoon en luidspreker. Eindigt de reservering, of tikt iemand op Back to room (terug naar de ruimte), dan gaat alles terug en werkt Join now weer zoals voorheen.",
      },
      {
        type: "p",
        text: "Zolang de laptop de MeetUp heeft, weigert de ruimte om aan een vergadering deel te nemen en zegt ze: The camera is on the laptop: press Back to room first (de camera zit op de laptop: druk eerst op Back to room). Het kaderen met de camera en het volume van de ruimte zijn in die tijd van de laptop.",
      },
      { type: "h2", text: "De USB-switch en het relais die ervoor nodig zijn" },
      {
        type: "list",
        items: [
          "Een Raspberry Pi als computer van de ruimte. Een pc heeft geen GPIO-header voor het relais, en dus geen laptopswitch.",
          "Een ATEN US234 USB-deelswitch: de MeetUp op een van de apparaatpoorten, de Pi van de ruimte op computerpoort 1, en een kabel naar de tafel op computerpoort 2.",
          "Een relais op GPIO 17 van de Pi van de ruimte (pin 11 van de header), aangesloten over de twee contacten van de afstandsknop van de US234. De ruimte drukt via het relais op de knop, en de handknop blijft werken.",
          "Een HDMI-kabel van de tafel naar een eigen ingang van de tv, voor het beeld van de laptop.",
        ],
      },
      {
        type: "p",
        text: "Om het relais in te bouwen moet je de behuizing van de afstandsknop openen en een draad aan elk contact solderen. De bedrading staat in docs/superpowers/specs/2026-10-27-laptop-switch-design.md in de repository.",
      },
      {
        type: "warning",
        text: "Eerlijk is eerlijk: Laptop mode heeft nog nooit op de echte ATEN US234 met relais gedraaid. Elke test tot nu toe gebruikt een nagebootste switch, en de USB-id van de MeetUp, 046d:0866, moet nog worden bevestigd. Voer Test the switch uit voordat je erop vertrouwt.",
      },
      { type: "h2", text: "Zet het aan" },
      {
        type: "steps",
        items: [
          "Tik op het tafelscherm op Options (opties) en dan op Settings (instellingen), voer de pincode in en open Laptop switch. Zet Laptop mode aan en tik op Restart now.",
          "Ga terug naar Laptop switch en tik op Test the switch. De MeetUp gaat heen en terug, en de test zegt wat hij zag.",
          "Open onder Options, dan TV, de Connection settings en kies de Laptop input, een andere HDMI-ingang dan die van de Pi van de ruimte. Blijft die op Not set staan, dan laat Laptop mode de tv met rust.",
        ],
      },
      {
        type: "p",
        text: "Vanuit een terminal op de Pi, met de service van de ruimte gestopt omdat die de pin bezet houdt, toont deze opdracht de pin en waar de MeetUp nu is:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Starten en beëindigen vanaf de tafel" },
      {
        type: "steps",
        items: [
          "Sluit de USB-kabel voor laptops die in de ruimte ligt aan op je laptop, en ook de HDMI-kabel van de tv als je je scherm wilt tonen.",
          "Tik op het hoofdscherm van de tafel op Laptop. Is je reservering bezig, dan schakelt de ruimte met één tik. Is de ruimte vrij, kies dan een duur onder Use a laptop for en tik op Switch to laptop.",
          "De tafel zegt The camera, microphones and speaker are on the laptop until, met de eindtijd.",
          "Open in Teams, of in je andere app, de audio- en video-instellingen en kies Logitech MeetUp als camera, microfoon en luidspreker.",
          "Ben je klaar, tik dan op Back to room. Dat gebeurt ook vanzelf als de reservering eindigt.",
        ],
      },
      { type: "h2", text: "De reservering die Laptop mode vasthoudt" },
      {
        type: "p",
        text: "Is er een reservering bezig, dan gebruikt Laptop mode die: de ruimte neemt de MeetUp terug aan het einde ervan, en volgt het einde als iemand het in Google Agenda verschuift. Is er niets gereserveerd, dan reserveert Laptop mode de ruimte als Laptop, vanaf deze minuut en voor de duur die je hebt gekozen, zodat het deurbord en Google Agenda laten zien dat de ruimte bezet is. Back to room beëindigt alleen een reservering die Laptop mode zelf heeft gemaakt; aan een reservering van iemand anders wordt nooit iets veranderd. Een ruimte zonder Google-agenda leent de MeetUp uit zonder eindtijd en zonder reservering.",
      },
    ],
    faq: [
      {
        q: "Kan de ruimte rechtstreeks deelnemen aan een Teams- of Webex-vergadering?",
        a: "Aan Webex niet. Aan Teams alleen waar je organisatie het heeft ingericht via Azure Communication Services, en dat is alleen getest met een nabootsing. Een reservering met Webex, of een Teams-reservering waaraan de ruimte niet deelneemt, staat wel op het deurbord en op de tafel, zodat iedereen weet dat de ruimte bezet is, maar ze heeft geen knop Join.",
      },
      {
        q: "Wat als de ruimte geen USB-switch heeft?",
        a: "Dan is er geen knop Laptop. Neem deel vanaf je laptop met de eigen camera en microfoon of met een headset. Wil je je scherm tonen, sluit dan de HDMI-kabel van de tv aan als de ruimte er een heeft, en kies de ingang met TV en dan Input op de tafel.",
      },
      {
        q: "De tv toont mijn laptop niet. Wat nu?",
        a: "Tik op de tafel op TV en kies met Input de ingang van de laptop. De ruimte kan niet voor je schakelen als er geen Laptop input is ingesteld, als de tv niet antwoordt, of bij een Samsung-tv.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "Zo gebruik je een mini-pc als computer van de vergaderruimte, met Debian of Ubuntu",
    metaTitle: "Mini-pc als computer van de vergaderruimte: Debian, Ubuntu",
    description:
      "Een mini-pc in plaats van een Raspberry Pi: Debian 13 of Ubuntu 24.04 LTS zonder desktop, één installatieprogramma, en wat nog niet is geverifieerd.",
    intro:
      "De computer van de ruimte achter de tv kan een gewone pc zijn, zoals een mini-pc of een NUC, in plaats van de Raspberry Pi. De software van de ruimte is op beide dezelfde. Eerlijk is eerlijk, en meteen aan het begin: een pc is nog niet in een ruimte geprobeerd. De installatie op een pc is alleen geverifieerd in containers, dus beschouw de eerste ruimte met een pc als een proef.",
    body: [
      { type: "h2", text: "Wat je nodig hebt" },
      {
        type: "list",
        items: [
          "Een pc met een 64-bit processor van Intel of AMD (x86-64), zoals een mini-pc of een NUC, en een HDMI-kabel naar de tv van de ruimte.",
          "Debian 13 (trixie) of Ubuntu 24.04 LTS (noble), geïnstalleerd zonder desktopomgeving. Elk ander systeem, en elke andere release van deze twee, wordt geweigerd. macOS en Windows worden niet ondersteund.",
          "Een USB-camera en speakerphone. Croom is gebouwd op de Logitech MeetUp; elke USB-camera en speakerphone neemt deel aan vergaderingen.",
          "Je telefoon of laptop op hetzelfde netwerk en, voor het eerste gesprek, een Google-account voor de ruimte of de sleutels van een Zoom Meeting SDK-app.",
        ],
      },
      { type: "h2", text: "Installeer het systeem zonder desktop" },
      {
        type: "steps",
        items: [
          "Voor Debian 13: vink in het installatieprogramma van Debian bij Software selection de desktop uit, en laat SSH server en standard system utilities aangevinkt.",
          "Voor Ubuntu 24.04 LTS: installeer Ubuntu Server, niet de desktopeditie.",
          "Maak tijdens de installatie één gebruikersaccount aan. De ruimte draait als dat account.",
          "Sluit de tv aan via HDMI en de camera en de speakerphone via USB, en verbind de pc met het netwerk.",
        ],
      },
      {
        type: "p",
        text: "Waarom zonder desktop: het installatieprogramma voegt zelf de desktop toe waarop de browser van de tv opent. Een pc die al een eigen desktop start, zoals die van GNOME of KDE, wordt geweigerd met de woorden This PC already starts a desktop of its own (deze pc start al een eigen desktop), en er wordt niets aan veranderd.",
      },
      { type: "h2", text: "Installeer Croom" },
      {
        type: "p",
        text: "Voor één ruimte is er geen bestand om te bewerken. Meld je aan als het account dat je hebt gemaakt, aan het toetsenbord of via SSH, haal de repository op en voer het installatieprogramma uit. Zonder naam krijgt de ruimte de naam van de machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installeert geen sudo als root een wachtwoord krijgt. Word op zo'n pc root en voer het installatieprogramma uit met de naam van de gebruiker van de ruimte:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "Na de herstart toont de tv Set up this room (deze ruimte instellen) en het adres van de pagina van de ruimte, met een QR-code ernaast. Een pc die zonder desktop is geïnstalleerd, antwoordt niet op een naam die op .local eindigt, dus de tv toont het adres alleen in cijfers. Open het op je telefoon of laptop: al het andere staat onder Options (opties), dan Settings (instellingen), net als op een Raspberry Pi. Voor meerdere ruimtes geef je elke pc een voorbereide configuratie, zoals de handleiding voor de Raspberry Pi beschrijft.",
      },
      { type: "h2", text: "Wat het installatieprogramma op een pc doet" },
      {
        type: "steps",
        items: [
          "Het controleert de pc, en verandert niets aan een pc die het niet kan inrichten. Het systeem moet Debian 13 of Ubuntu 24.04 LTS zijn, gestart door systemd, zonder eigen desktop, en elk pakket dat de ruimte nodig heeft, moet te installeren zijn. Elke weigering eindigt met Nothing was changed (er is niets veranderd).",
          "Het haalt de software van de ruimte op: de systeempakketten, de software van de ruimte als release, de vergaderbrowser, en de configuratie en de sleutels van de ruimte. Stopt deze stap, dan is er niets ingeschakeld en start de pc zoals voorheen. Voer het installatieprogramma opnieuw uit.",
          "Pas daarna stelt het de pc zo in dat hij de ruimte start. De gebruiker van de ruimte wordt bij het opstarten aangemeld, rechtstreeks in een kale desktop zonder paneel en zonder pictogrammen, de tv wordt ingesteld op 1920 bij 1080 op 60 Hz, en de twee services van de ruimte worden ingeschakeld.",
        ],
      },
      {
        type: "p",
        text: "Het installatieprogramma opnieuw uitvoeren is op elk moment veilig, en zo werk je een pc ook met de hand bij.",
      },
      { type: "h2", text: "Wat anders is dan op een Raspberry Pi" },
      {
        type: "list",
        items: [
          "Geen laptopswitch. Een pc heeft geen GPIO-header voor het relais, dus Settings, dan Laptop switch zegt waarom, zonder velden en zonder Test the switch.",
          "Geen VNC en geen pictogram Start Croom. Meld de ruimte vanaf de tafel aan bij Google, onder Settings, dan Meetings, dan Sign in to Google.",
          "Sleutels alleen via uploaden. Een kale desktop koppelt uit zichzelf geen USB-stick aan, dus From USB stick vindt er geen: gebruik Upload from a laptop.",
          "Settings, dan Network heeft misschien niets te tonen. Een pc die zonder desktop is geïnstalleerd, stelt zijn netwerk in zonder NetworkManager, en het installatieprogramma blijft daarvan af. Is NetworkManager geïnstalleerd en beheert het de interface, dan werkt de pagina zoals op een Pi.",
          "Blijft de tv na een software-update vanuit Settings zwart, voer dan het installatieprogramma opnieuw uit. Alleen het installatieprogramma voegt de systeembibliotheken toe die een nieuwere vergaderbrowser nodig kan krijgen.",
          "Op de schermen staat nog steeds TV Pi, Room Pi mouse en Touch Pi. Dat zijn namen op de pagina, geen controles van de hardware.",
        ],
      },
      {
        type: "p",
        text: "Stopt de service van de ruimte ooit, start hem dan via SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "Het tafelscherm op een pc" },
      {
        type: "p",
        text: "Een tweede pc kan het tafelscherm zijn, alleen op Debian 13. Ubuntu wordt daar geweigerd, omdat Chromium er een snap is. Kloon de repository op die pc en voer deze opdracht uit met het adres van de computer van de ruimte, en herstart de pc daarna één keer:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "De pagina van de ruimte opent daarna bij elke start op volledig scherm. Ze draait op een schaal van 1,5 keer, gekozen voor een aanraakpaneel van 1920 bij 1200, en daar is nog geen instelling voor: op een aanraakscherm van een ander formaat past de pagina mogelijk niet.",
      },
      { type: "h2", text: "Wat is geverifieerd, en wat niet" },
      {
        type: "p",
        text: "Alles hier is bij elke wijziging uitgevoerd in wegwerpcontainers met Debian 13 en Ubuntu 24.04: de weigeringen, de pakketten, de installatie als release, de unitbestanden van de services, de pagina van de ruimte, het deurbord en de tv-pagina die antwoorden op poort 8080, en de browser van de tv die opent op een desktop zonder scherm. Niets is uitgevoerd op echte pc-hardware.",
      },
      {
        type: "warning",
        text: "Niet geverifieerd, omdat een container het niet kan laten zien: de aanmelding bij het opstarten, het beeld op een echte tv, een echte camera, microfoon en luidspreker, geluid via HDMI, de virtuele muis, een echt gesprek in Zoom of Google Meet, Sign in to Google, een software-update vanuit Settings, en wat de pc doet na een stroomstoring. Het installatieprogramma wijzigt geen enkele energie-instelling: stel de firmware van de pc zo in dat hij start zodra de stroom terugkomt.",
      },
    ],
    faq: [
      {
        q: "Kan ik een pc gebruiken die al een desktop heeft, zoals Ubuntu Desktop?",
        a: "Nee. Het installatieprogramma weigert een pc die al een eigen desktop start, en verandert er niets aan. Installeer Debian 13 zonder desktop, of Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Werkt het op Windows, macOS of een andere Linux?",
        a: "Nee. Op een pc wordt Croom geïnstalleerd op Debian 13 of Ubuntu 24.04 LTS, 64-bit. Elk ander systeem, en elke andere release van deze twee, wordt geweigerd. macOS en Windows worden niet ondersteund.",
      },
      {
        q: "Is een pc een betere computer voor de ruimte dan een Raspberry Pi?",
        a: "Dat weet nog niemand. De software van de ruimte heeft in echte ruimtes gedraaid op een Raspberry Pi. Op een pc is nog niets op echte hardware geprobeerd, en een pc heeft geen laptopswitch. Kies een pc als je er een over hebt en bereid bent te vertellen hoe het ging.",
      },
      {
        q: "Hoe wordt een ruimte met een pc bijgewerkt?",
        a: "Vanaf het tafelscherm, onder Options, dan Settings, dan Software, net als op een Raspberry Pi, of door het installatieprogramma opnieuw uit te voeren op de pc. Een update vanuit Settings is op een pc nog niet geverifieerd.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "Zo toon je een ruimteagenda van Microsoft 365 op de schermen van een vergaderruimte",
    metaTitle: "Een ruimteagenda van Microsoft 365 op de schermen tonen",
    description:
      "Laat een Croom-ruimte een ruimtepostvak van Microsoft 365 lezen: een app-registratie, leestoegang tot alleen die postvakken, vier waarden en de controle.",
    intro:
      "Een Croom-ruimte kan de reserveringen van een ruimtepostvak van Microsoft 365 lezen, in plaats van een Google-agenda. Ze staan op het tafelscherm, het deurbord en de tv, en met Join now (nu deelnemen) neem je deel aan de reserveringen met een link van Zoom of Google Meet. Eerlijk is eerlijk, en meteen aan het begin: dit is alleen geverifieerd met een nabootsing van Microsoft Graph, nooit met een echte tenant.",
    body: [
      { type: "h2", text: "Wat een ruimte met Microsoft 365 doet, en wat niet" },
      {
        type: "list",
        items: [
          "Ze toont de reserveringen van het ruimtepostvak voor de week, met elke keer dat een terugkerende vergadering plaatsvindt, en controleert de agenda elke 15 seconden.",
          "Met Join now neem je deel aan een reservering met een link van Zoom of Google Meet, en aan de Teams-vergadering die Outlook toevoegt wanneer de ruimte deelneemt aan Teams. Een link van Zoom of Meet die in de uitnodiging is getypt, gaat voor op de Teams-vergadering.",
          "Een reservering met alleen een link van Webex, of alleen een Teams-link in een ruimte die niet deelneemt aan Teams, wordt getoond als reservering, en deelnemen wordt niet aangeboden.",
        ],
      },
      {
        type: "p",
        text: "Met de leestoegang die deze handleiding instelt, leest de ruimte deze agenda en reserveert ze er niet in: op haar schermen staat Book this room in Outlook: booking here is not set up (reserveer deze ruimte in Outlook: reserveren is hier niet ingesteld), en mensen reserveren de ruimte in Outlook. Use now, Book room, Cancel en End now werken zodra de app ook in het ruimtepostvak mag schrijven: de rol Application Calendars.ReadWrite, toegekend met hetzelfde bereik, dus nog steeds alleen voor de ruimtepostvakken. De ruimte begint dan vanzelf te reserveren. Die stap staat in docs/reference.md in de repository, en ook die is alleen getest met een nabootsing.",
      },
      {
        type: "p",
        text: "Zolang Microsoft niet bereikbaar is, houdt de ruimte de laatste reserveringen aan die ze heeft gelezen en zegt ze Calendar offline since (agenda offline sinds), met de tijd. Ze bewaart ze alleen in het geheugen, dus een ruimte die herstart terwijl Microsoft onbereikbaar is, heeft geen reserveringen om te tonen totdat Microsoft antwoordt.",
      },
      { type: "h2", text: "Registreer de applicatie" },
      {
        type: "p",
        text: "Dit doe je één keer, in het Microsoft Entra-beheercentrum. De eigen pagina van Microsoft, Register an application, heeft de actuele benamingen van de portal.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, dan Applications, dan App registrations, dan New registration. Geef de app een naam, bijvoorbeeld Croom rooms, kies Accounts in this organizational directory only, laat de redirect URI leeg en druk op Register.",
          "Kopieer op de pagina Overview van de app de Application (client) ID en de Directory (tenant) ID.",
          "Open Certificates & secrets, dan New client secret. Kopieer meteen de Value van het geheim: die wordt alleen dan getoond. De Secret ID ernaast is niet het geheim.",
        ],
      },
      {
        type: "warning",
        text: "Voeg onder API permissions niet de applicatiemachtiging Calendars.Read van Microsoft Graph toe. Als die daar wordt verleend, kan de applicatie de agenda van elk postvak in de organisatie lezen. De machtiging wordt in de volgende stap gegeven, alleen voor de ruimtepostvakken.",
      },
      { type: "h2", text: "Laat de applicatie de ruimtepostvakken lezen, en geen andere" },
      {
        type: "p",
        text: "De manier van Microsoft om een applicatie een machtiging op slechts enkele postvakken te geven, is RBAC for Applications in Exchange Online. Daarvoor is een lid van de rolgroep Organization Management nodig. In Exchange Online PowerShell, na Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "De eerste regel maakt de applicatie bekend bij Exchange. Beide ID's komen van de pagina Enterprise applications van Entra, niet van App registrations, waar de Object ID een andere is.",
          "De volgende twee markeren de ruimtepostvakken die Croom leest en maken er een bereik van. Voer de regel met Set-Mailbox één keer uit voor elke ruimte.",
          "De vierde geeft alleen-lezentoegang tot de agenda's van die postvakken.",
          "De laatste twee bewijzen het: InScope is True voor een ruimte, en False voor het postvak van ieder ander.",
        ],
      },
      {
        type: "tip",
        text: "Volgens Microsoft kan het 30 minuten tot 2 uur duren voordat een wijziging in de machtigingen van een applicatie van kracht is. Mislukt de controle van de ruimte direct na deze stap, wacht dan en probeer het opnieuw.",
      },
      { type: "h2", text: "Bewaar de uitnodiging in de agenda van de ruimte" },
      {
        type: "p",
        text: "Een ruimtepostvak, zoals Exchange het aanmaakt, verwijdert de tekst van elke uitnodiging en vervangt het onderwerp door de naam van de organisator. De ruimte toont dan bij elke vergadering de naam van de organisator en vindt geen link van Zoom of Meet om aan deel te nemen. Wil je beide behouden, voer dan voor elke ruimte dit uit:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Zet de waarden op de ruimte" },
      {
        type: "steps",
        items: [
          "Tik op het tafelscherm, of in de browser van een laptop op het adres van de pagina van de ruimte, waar plakken makkelijker gaat, op Options (opties) en dan op Settings (instellingen). Voer de pincode in en open Calendar.",
          "Kies onder Calendar de optie Microsoft 365. De pagina toont dan de instellingen van Microsoft 365 in plaats van die van Google.",
          "Voer de Directory (tenant) ID, de Application (client) ID en de Room mailbox in, bijvoorbeeld room1@example.com.",
          "Tik bij Client secret op Type the secret en plak de Value van het geheim. Die wordt nooit meer getoond: de pagina zegt alleen wanneer het geheim is opgeslagen.",
          "Tik op Save en dan op Restart now.",
        ],
      },
      { type: "h2", text: "Controleer het" },
      {
        type: "p",
        text: "Open Settings, dan Check, en tik op Calendar. De controle meldt zich aan, noemt het ruimtepostvak en somt de reserveringen van de komende zeven dagen op, met de link die elke reservering heeft. Bij een Teams-vergadering in een ruimte die niet deelneemt aan Teams zegt ze Teams link (the room does not join Teams). Wordt de agenda niet gelezen, dan zegt ze waarom: de tenant, de client-ID of het geheim is geweigerd, met de code van Microsoft, of het ruimtepostvak is niet gevonden of staat niet open voor deze applicatie, en dat is de stap in Exchange. Dezelfde controle kun je uitvoeren vanuit een terminal op de computer van de ruimte:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Leg daarna de reserveringen van de eerste dagen op de schermen van de ruimte naast Outlook. Nog niemand heeft een ruimte met Microsoft 365 laten draaien, dus deze eerste vergelijking is belangrijk.",
      },
      {
        type: "warning",
        text: "Een clientgeheim verloopt op de datum die is gekozen toen het werd gemaakt, en vanaf die dag wordt de agenda niet meer gelezen. Maak voor die tijd een nieuw geheim en sla het op in Settings. Nationale clouds, zoals US Government en China, worden niet ondersteund.",
      },
    ],
    faq: [
      {
        q: "Kunnen mensen de ruimte reserveren op het deurbord of aan tafel?",
        a: "Alleen wanneer de app in het ruimtepostvak mag schrijven. Met de leestoegang die deze handleiding instelt, leest de ruimte de agenda en staat op haar schermen Book this room in Outlook. Met de rol Application Calendars.ReadWrite op de ruimtepostvakken schrijven Use now, Book, Cancel en End now in die agenda. Dat is alleen getest met een nabootsing, nooit met een echte tenant.",
      },
      {
        q: "Neemt de ruimte vanuit de agenda deel aan een Teams-vergadering?",
        a: "Alleen wanneer de ruimte deelneemt aan Teams, waarvoor je organisatie Azure Communication Services inricht; dat is alleen getest met een nabootsing. Anders wordt een reservering met alleen een Teams-link getoond als reservering, zonder knop Join. Is er een link van Zoom of Google Meet in de uitnodiging getypt, dan neemt de ruimte daaraan deel.",
      },
      {
        q: "Wat kan de applicatie lezen?",
        a: "Alleen de agenda's van de ruimtepostvakken die je in haar bereik hebt gezet, en met deze rol schrijft ze nooit. De rol is Application Calendars.Read omdat de ruimte de tekst van elke uitnodiging nodig heeft om de link van Zoom of Meet en de toegangscode te vinden.",
      },
      {
        q: "Waar wordt het clientgeheim bewaard?",
        a: "Op de computer van de ruimte, in /etc/croom/microsoft-credentials.json, alleen leesbaar voor de gebruiker van de ruimte. Het wordt nooit in het configuratiebestand geschreven, nooit gelogd en nooit meer getoond.",
      },
      {
        q: "Hoe worden privévergaderingen getoond?",
        a: "Een ruimtepostvak wist de privémarkering van een uitnodiging, tenzij RemovePrivateProperty met Set-CalendarProcessing op false is gezet. Een reservering die de markering nog heeft, staat als Private meeting op de schermen van de ruimte.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "Zo richt je een kleine vergaderruimte of huddle room in voor videogesprekken",
    metaTitle: "Een kleine vergaderruimte of huddle room inrichten",
    description:
      "Richt één kleine vergaderruimte in met een Raspberry Pi, een tv en een USB-camera: één opdracht, geen dashboard, dan een eerste gesprek in Zoom of Meet.",
    intro:
      "Een kleine vergaderruimte of huddle room heeft weinig nodig: een tv, een camera met een microfoon, en iets dat aan het gesprek deelneemt. Bij Croom is dat een Raspberry Pi achter de tv, met je telefoon als afstandsbediening. Dit is de snelle start voor één ruimte: geen dashboard, geen tafelscherm, geen deurbord, geen agenda en geen bestand om te bewerken.",
    body: [
      { type: "h2", text: "Wat een kleine ruimte nodig heeft" },
      {
        type: "list",
        items: [
          "Een computer voor de ruimte: een Raspberry Pi 4 (4 GB) of Pi 5 met Raspberry Pi OS, 64-bit, met desktop. Een pc met Debian 13 of Ubuntu 24.04 LTS kan zijn plaats innemen; die installatie is alleen geverifieerd in containers.",
          "Een tv op de HDMI-poort van die computer.",
          "Een USB-camera met een microfoon, en een luidspreker: die van de camera zelf, of die van de tv.",
          "Je netwerk. De computer van de ruimte en je telefoon of laptop moeten op hetzelfde netwerk zitten.",
          "Voor het eerste gesprek een van deze twee: een Google-account voor de ruimte, om deel te nemen aan Google Meet, of de sleutels van een Zoom Meeting SDK-app, om deel te nemen aan Zoom.",
        ],
      },
      {
        type: "p",
        text: "Zonder een van die twee start de ruimte en toont ze haar pagina's, maar neemt ze aan geen enkel gesprek deel. Google Meet weigert een gast die via een geautomatiseerde browser binnenkomt, en Zoom blokkeert zo'n gast in zijn webclient. Croom vermomt zijn browser niet om daar omheen te komen. De ruimtes van het project gebruiken een Google Workspace-gebruiker; een persoonlijk Google-account is niet geprobeerd.",
      },
      { type: "h2", text: "Installeren: één opdracht" },
      {
        type: "p",
        text: "Op de computer van de ruimte, aangemeld als de gewone gebruiker ervan, met een toetsenbord of via SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Dat is de hele installatie. Ze duurt een paar minuten: de opdracht downloadt de software van de ruimte en een browser. Het installatieprogramma schrijft de configuratie van de ruimte zelf: één ruimte, geen dashboard, geen agenda, geen bediening van de tv. Zonder naam krijgt de ruimte de naam van de machine. Wil je haar een naam geven, geef de eerste regel dan dit einde:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "Wil je het script lezen voordat je het als root uitvoert, kloon dan de repository en voer installer/install.sh van daaruit uit met dezelfde optie --name, en herstart daarna.",
      },
      { type: "h2", text: "Wat je ziet" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Na de herstart toont de tv Set up this room (deze ruimte instellen) en een adres in grote letters, bijvoorbeeld http://192.168.1.20:8080, met daarnaast hetzelfde adres als QR-code.",
          "Open het adres op je telefoon of laptop, of richt de camera van je telefoon op de code. Dit is de pagina van de ruimte.",
          "Bij een nieuwe ruimte toont de pagina van de ruimte Get started (aan de slag): Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar en Pair the TV. Elke regel zegt hoe het er nu voor staat, en een tik opent het scherm waarop je het regelt.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Toont de tv een paar minuten na de herstart niets nieuws, kijk dan op de computer van de ruimte naar de software van de ruimte:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "Het eerste gesprek" },
      {
        type: "steps",
        items: [
          "Met Google Meet: tik op Sign in to Google (aanmelden bij Google). De eerste keer kies je een pincode van 4 tot 8 cijfers. De aanmeldpagina van Google opent op de tv, je telefoon wordt er een touchpad voor, en Type on the TV toont een toetsenbord. Meld je aan als het Google-account van de ruimte en tik dan op Done.",
          "Met Zoom: tik op Add Zoom keys en dan op Type the keys. Voer de SDK-sleutel en het SDK-geheim in, tik op Save the keys en dan op Restart now.",
          "Plak onder Join with a link een link, of typ een Zoom-vergader-ID of een Meet-code, en tik op Join (deelnemen).",
          "Tijdens het gesprek toont je telefoon de bediening van de vergadering: dempen, camera en Leave (verlaten).",
        ],
      },
      {
        type: "p",
        text: "Bij een Meet-gesprek dat door iemand anders wordt gehost, kan de host worden gevraagd om de ruimte toe te laten. Zoom-vergaderingen op je eigen account werken met alleen de twee sleutels; voor vergaderingen die door een ander account worden gehost, is ook de beoordeling van je app door Zoom nodig. Na het eerste gesprek van de ruimte keert de tv terug naar de screensaver en verdwijnt Get started van de pagina van de ruimte, voorgoed.",
      },
      { type: "h2", text: "Wat je daarna kunt toevoegen" },
      {
        type: "list",
        items: [
          "Een agenda, zodat de ruimte haar reserveringen en Join now toont: Options, dan Settings, dan Calendar.",
          "De bediening van de tv, voor aan/uit, ingang, volume en een afstandsbediening: Options, dan TV, dan Find TVs.",
          "Een tafelscherm: de browser van een willekeurige tablet op hetzelfde adres.",
          "Een deurbord: een willekeurig klein scherm met een browser op hetzelfde adres met /sign erachter.",
          "Het dashboard, om meerdere ruimtes in de gaten te houden: dat wordt op een andere machine geïnstalleerd.",
        ],
      },
      { type: "h2", text: "Goed om te weten" },
      {
        type: "warning",
        text: "De pagina's van de ruimte staan open op je netwerk, over gewoon HTTP. Iedereen die de computer van de ruimte op poort 8080 kan bereiken, kan de ruimte aan een vergadering laten deelnemen en die laten verlaten. Settings is het enige deel achter de pincode. Dezelfde pagina's antwoorden over HTTPS op poort 8443, met een certificaat van de eigen autoriteit van de ruimte: een telefoon of laptop die deze autoriteit vertrouwt, is beschermd tegen iemand die op het netwerk meeluistert, en het adres van de pagina van de ruimte gevolgd door /trust legt uit hoe je dat doet. Dit is niet op echte apparaten geprobeerd. Zet de ruimte op een netwerk dat je vertrouwt.",
      },
      {
        type: "warning",
        text: "Eerlijk is eerlijk: het project heeft de snelle start nog niet op echte hardware geprobeerd. Hij wordt bij elke wijziging uitgevoerd in een Debian 13-container, tot en met het adres op de tv en Get started op de pagina van de ruimte. De software van de ruimte die hij installeert, heeft in echte ruimtes gedraaid op een Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Heb ik eerst een dashboard, een tafelscherm of een agenda nodig?",
        a: "Nee. Elk daarvan is een volgende stap, niet iets wat je voor het eerste gesprek nodig hebt. Alles wat Get started opsomde, blijft staan onder Options, dan Settings.",
      },
      {
        q: "Kan de ruimte deelnemen aan Microsoft Teams of Webex?",
        a: "Aan Webex niet. Aan Teams wel, waar je organisatie het heeft ingericht. De ruimte neemt deel aan Zoom en Google Meet. Voor een ander gesprek neem je deel vanaf je eigen laptop, met de camera en de microfoon daarvan.",
      },
      {
        q: "Ik ben de pincode van Settings vergeten. Wat nu?",
        a: "Die wordt gereset op de computer van de ruimte, aan het toetsenbord ervan of via SSH: verwijder het bestand /var/lib/croom/settings-pin.json met sudo. De volgende persoon die Settings opent, kiest een nieuwe pincode.",
      },
      {
        q: "Hoe werk ik de ruimte later bij?",
        a: "Open Options, dan Settings, dan Software, of voer het installatieprogramma opnieuw uit. Opnieuw uitvoeren werkt de software bij en laat je instellingen staan.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "Zo wijzig je de instellingen van een ruimte, werk je haar bij en draai je een update terug vanaf het tafelscherm",
    metaTitle: "Instellingen, updates en terugdraaien vanaf het tafelscherm",
    description:
      "Beheer een Croom-ruimte zonder terminal: Settings achter een pincode, opslaan met ongedaan maken, updates die vanzelf teruggaan, en wifi met een vangnet.",
    intro:
      "Na de installatie zorg je voor een Croom-ruimte vanaf het tafelscherm. Onder Options (opties), dan Settings (instellingen) staat elke instelling van de ruimte waarvoor vroeger SSH nodig was: de configuratie, de sleutels, de aanmelding bij Google, de controles, het logboek, herstarten, software-updates en wifi. Dezelfde pagina's werken in de browser van een laptop, op het adres van de pagina van de ruimte.",
    body: [
      { type: "h2", text: "De pincode" },
      {
        type: "steps",
        items: [
          "Tik op het tafelscherm op Options en dan op Settings. De eerste keer vraagt het scherm je om een pincode van 4 tot 8 cijfers te kiezen en die nog een keer in te voeren.",
          "Daarna vraagt het om de pincode, en blijft Settings ontgrendeld tot 5 minuten na het laatste wat je er hebt gedaan. De bovenste balk telt af, bijvoorbeeld Locks in 4 min (vergrendelt over 4 min).",
          "Tik op Lock om Settings meteen te vergrendelen. Dat gebeurt ook als je Settings verlaat voor het beginscherm of een vergadering, of als je de pagina opnieuw laadt.",
        ],
      },
      {
        type: "p",
        text: "Na vijf verkeerde pincodes is het toetsenblok 10 minuten vergrendeld. Onder Security wijzig je de pincode: de huidige, dan twee keer de nieuwe. Security toont ook de HTTPS-adressen van de ruimte en de vingerafdruk van de eigen certificaatautoriteit van de ruimte, en kan Settings tot HTTPS beperken. De dagelijkse bediening blijft buiten de pincode: Camera framing, Mic level, de Screensaver, het uiterlijk van de Door sign, de afstandsbediening van de tv en Key click.",
      },
      { type: "h2", text: "De pagina's" },
      {
        type: "list",
        items: [
          "Room: de naam, de locatie en het bedrijf van de ruimte, en de tijdzone.",
          "Calendar: Google Agenda, Microsoft 365 of geen, met de instellingen en de sleutel van de gekozen agenda.",
          "Meetings: de platforms, de Zoom SDK-sleutels, en Sign in to Google.",
          "Devices: de luidspreker, de microfoon en de camera, en de namen van de camerapresets.",
          "Laptop switch, en AI & dashboard: Laptop mode, automatisch kaderen, en het adres en het registratietoken van het dashboard.",
          "Network: een kaart per apparaat, met Change Wi-Fi.",
          "Check: één knop voor elk van Calendar, TV, Laptop switch, Google sign-in, Zoom keys, Dashboard en HTTPS.",
          "Logs: het logboek van de software van de ruimte, het nieuwste eerst, als All of Warnings and errors.",
          "Software: een kaart per apparaat, met de versie ervan, de nieuwste op GitHub, Update en Reboot.",
        ],
      },
      {
        type: "tip",
        text: "De schermen noemen de computer van de ruimte de TV Pi en een tafelscherm de Touch Pi, wat voor computers het ook zijn.",
      },
      { type: "h2", text: "Opslaan, herstarten en ongedaan maken" },
      {
        type: "p",
        text: "Elk veld wordt gecontroleerd voordat er iets wordt weggeschreven. Bij een geweigerde waarde staat ernaast waarom, en er wordt niets opgeslagen. Een instelling die de ruimte meteen toepast, zoals de reserveringstijden, zegt Saved (opgeslagen). Elke andere zegt Saved: applies after a restart (opgeslagen: geldt na een herstart), en de pagina toont Restart now.",
      },
      {
        type: "p",
        text: "Na Restart now wordt de ruimte 2 minuten in de gaten gehouden. Antwoordt ze niet en wachtte er een opgeslagen wijziging op de herstart, dan wordt de configuratie waarmee de ruimte het laatst is gestart teruggezet en herstart de ruimte opnieuw. De pagina zegt dan Your last change was undone: the room did not start with it (je laatste wijziging is ongedaan gemaakt: de ruimte startte er niet mee). Een wijziging wordt maar één keer ongedaan gemaakt. Bij elke keer opslaan blijven de vijf vorige versies naast het configuratiebestand bewaard.",
      },
      { type: "h2", text: "De ruimte bijwerken" },
      {
        type: "steps",
        items: [
          "Open Options, dan Settings, dan Software. Elk apparaat heeft een kaart met zijn versie, de nieuwste op GitHub en de wijzigingen daartussen.",
          "Tik op Update op de kaart van een apparaat, of op Update all. Update all werkt de computer van de ruimte als laatste bij, omdat de update daarvan de ruimte herstart.",
          "Volg de voortgang op de kaart. De computer van de ruimte bouwt de nieuwe versie naast de versie die draait, stapt er dan in één keer op over en herstart de ruimte.",
          "De Pi van het tafelscherm installeert de nieuwe versie en herstart vanzelf. Een paneel van het deurbord waarop de app is ingesteld als device owner (apparaateigenaar), installeert de nieuwste release van zijn app zonder te vragen.",
        ],
      },
      {
        type: "p",
        text: "Versies zijn commits van de main-branch op GitHub. De computer van de ruimte vraagt GitHub naar de nieuwste, zonder account, en bewaart het antwoord 10 minuten. Antwoordt GitHub niet, dan zegt Software Can't check for updates right now (kan nu niet op updates controleren), en werkt al het andere gewoon. Een update wordt geweigerd tijdens een vergadering, en zolang een opgeslagen wijziging op een herstart wacht: eerst Restart now, dan bijwerken.",
      },
      { type: "h2", text: "Wat vanzelf teruggaat, en Switch back to" },
      {
        type: "list",
        items: [
          "De computer van de ruimte: antwoordt de ruimte niet binnen 3 minuten na een update, dan gaat hij terug naar de vorige versie, herstart hij, en zegt hij dat de update ongedaan is gemaakt omdat de ruimte er niet mee startte.",
          "Een build die mislukt, of die door een stroomstoring wordt afgebroken, heeft de draaiende versie nooit aangeraakt.",
          "De Pi van het tafelscherm: heeft hij zich binnen 5 minuten na zijn herstart niet gemeld met de nieuwe versie, dan schakelt hij terug en herstart hij opnieuw.",
          "Het paneel van het deurbord: teruggaan kan niet, omdat Android alleen een nieuwere versie installeert.",
        ],
      },
      {
        type: "p",
        text: "De computer van de ruimte bewaart de twee nieuwste versies. Met Switch back to (terugschakelen naar), op zijn kaart, ga je met de hand naar de vorige.",
      },
      { type: "h2", text: "Wifi met een vangnet" },
      {
        type: "p",
        text: "Met Change Wi-Fi op de kaart van een apparaat verplaats je dat apparaat naar een ander netwerk. Het apparaat onthoudt het netwerk waarop het zit, maakt verbinding met het nieuwe, en moet daar binnen 90 seconden zijn werk kunnen doen: een tafelscherm of een deurbord moet de computer van de ruimte bereiken, en de computer van de ruimte zijn gateway en zijn tafelscherm. Lukt dat niet, dan gaat het terug naar het oude netwerk en zegt het waarom. Netwerken met WPA-Enterprise en WEP worden geweigerd, en een wifi-wijziging tijdens een vergadering ook.",
      },
      { type: "h2", text: "Wanneer je nog een terminal nodig hebt" },
      {
        type: "p",
        text: "De eerste installatie is een opdracht, en een vergeten pincode reset je alleen op de computer van de ruimte, aan het toetsenbord ervan of via SSH. Herstarten is niet nodig: de volgende persoon die Settings opent, kiest een nieuwe pincode.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "Eerlijk is eerlijk over het testen: opslaan en ongedaan maken, software-updates en terugdraaien, en wifi met het vangnet zijn getest met nabootsingen van de eigen hulpprogramma's van het systeem, van GitHub en van Android, nog niet op de eigen apparaten van een ruimte. Over gewoon HTTP gaan de pincode en een geüploade sleutel onversleuteld over het kantoornetwerk. Via het HTTPS-adres van de ruimte, op een scherm dat de eigen autoriteit van de ruimte vertrouwt, gebeurt dat niet. HTTPS is getest op een ontwikkelmachine en in containers, nog niet op de eigen apparaten van een ruimte.",
      },
    ],
    faq: [
      {
        q: "Wat als een update de ruimte stukmaakt?",
        a: "De computer van de ruimte gaat vanzelf terug: antwoordt de ruimte niet binnen 3 minuten, dan keert hij terug naar de vorige versie en herstart hij. Je kunt ook met de hand teruggaan met Switch back to op zijn kaart. Een update van de app op een paneel van het deurbord kan niet ongedaan worden gemaakt.",
      },
      {
        q: "Kan ik bijwerken tijdens een vergadering?",
        a: "Nee. Herstarten, het apparaat opnieuw opstarten, bijwerken, wifi wijzigen en aanmelden bij Google worden tijdens een vergadering geweigerd, met de woorden Leave the meeting first (verlaat eerst de vergadering). Voordat een update op een nieuwe versie overstapt, wacht ze ook tot een lopende vergadering is afgelopen, maximaal 30 minuten.",
      },
      {
        q: "Werken dezelfde pagina's vanaf een laptop?",
        a: "Ja. Open het adres van de pagina van de ruimte, bijvoorbeeld http://10.0.0.21:8080, in de browser van een laptop op het kantoornetwerk, en dan Options, dan Settings. Sleutels plakken gaat daar makkelijker. Alleen het schermtoetsenbord ontbreekt.",
      },
      {
        q: "Wie kan Settings openen?",
        a: "Iedereen op het netwerk die de pincode kent. De rest van de pagina van de ruimte vraagt geen aanmelding. Na vijf verkeerde pincodes is het toetsenblok 10 minuten vergrendeld.",
      },
      {
        q: "Werkt dit als de computer van de ruimte een pc is?",
        a: "Dezelfde pagina's zijn er. Een software-update vanuit Settings is op een pc niet geverifieerd, en Network kan zeggen dat het netwerk van de pc op een andere manier is ingesteld. Blijft de tv na een update op een pc zwart, voer dan het installatieprogramma opnieuw uit.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "Zo laat je een vergaderruimte deelnemen aan Jitsi Meet op je eigen server",
    metaTitle: "Jitsi Meet op je eigen server vanuit een vergaderruimte",
    description:
      "Laat een Croom-ruimte deelnemen aan Jitsi Meet op je eigen server: geef de server op, druk op Join now. Getest in containers, nog niet in een echte ruimte.",
    intro:
      "Jitsi Meet is vrije software die een organisatie op een eigen server kan draaien. Een Croom-ruimte neemt daar deel aan een vergadering met Join now (nu deelnemen), of met een link die aan tafel wordt getypt, en het gesprek draait dan op de server die je hebt opgegeven. Eerlijk is eerlijk, en meteen aan het begin: dit is getest met een nabootsing en met een zelfgehoste server in containers, en nog niet in een echte ruimte.",
    body: [
      { type: "h2", text: "Waarom een eigen server" },
      {
        type: "p",
        text: "Een Zoom-gesprek draait op de servers van Zoom, en een Google Meet-gesprek op die van Google, wat er ook aan deelneemt. Jitsi Meet is anders: je kunt de server zelf hosten, en een gesprek daarop draait dan op je eigen machines. De ruimte neemt deel via de eigen interface van Jitsi voor pagina's die Jitsi Meet insluiten, de IFrame API. Elke bediening op de tafel is een van de opdrachten van die interface, en wat de tafel daarna toont, is wat Jitsi heeft geantwoord.",
      },
      {
        type: "warning",
        text: "Hoe het ervoor staat: deelnemen aan Jitsi Meet is getest met een nabootsing van een Jitsi Meet-server, en is geprobeerd met een zelfgehoste server in containers, op een ontwikkelmachine met een headless browser. Het is nog niet geprobeerd in een echte ruimte met een camera, een microfoon en een tv, en het geluid en het beeld zijn niet gecontroleerd.",
      },
      { type: "h2", text: "Voordat je begint" },
      {
        type: "list",
        items: [
          "Een eigen Jitsi Meet-server die de ruimte via https kan bereiken, en de naam ervan, bijvoorbeeld meet.example.org.",
          "De pincode van Settings (de instellingen) van de ruimte.",
          "Alleen als de server om een token vraagt: de ID van de applicatie en het geheim dat de server heeft gekregen.",
        ],
      },
      { type: "h2", text: "Geef de server op in Settings" },
      {
        type: "steps",
        items: [
          "Tik op de pagina van de ruimte op Options (opties) en dan op Settings, voer de pincode in en open Meetings.",
          "Zet onder Platforms Jitsi Meet aan.",
          "Typ onder Jitsi Meet servers de naam van de server, één per regel: meet.example.org, of meet.example.org:8443 voor een server op een eigen poort. Typ alleen de naam, zonder https ervoor en zonder de naam van een vergadering erachter.",
          "Tik op Save, en herstart de software van de ruimte als de pagina dat zegt.",
        ],
      },
      {
        type: "p",
        text: "De lijst is leeg totdat iemand een server opgeeft, en een link is alleen een Jitsi-vergadering als de server ervan op de lijst staat. De naam moet exact overeenkomen: sub.meet.example.org is een andere server. Een link naar een server die niet op de lijst staat, wordt nooit geopend. Een reservering met zo'n link wordt getoond zonder Join now, en op een getypte link is het antwoord “Unsupported meeting link” (niet-ondersteunde vergaderlink).",
      },
      { type: "h2", text: "Zet de link in een reservering, of typ hem aan tafel" },
      {
        type: "p",
        text: "De link van een vergadering is de naam van de server en de naam van de vergadering:",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "In een reservering, in Google Agenda of Microsoft 365, leest de ruimte de link uit de locatie en de beschrijving, en met Join now neem je eraan deel. Aan tafel typ of plak je de hele link in het vak op het beginscherm: er is geen korte vorm, zoals een Zoom-vergader-ID dat is. De ruimte leest de server en de naam van de vergadering en verder niets van de link, omdat ze deelneemt met haar eigen instellingen, als zichzelf. Haar naam in de vergadering is de naam van de ruimte, tenzij Name in meetings is ingevuld onder Settings, Meetings.",
      },
      { type: "h2", text: "Wat de tafel in de vergadering kan doen, en wat niet" },
      {
        type: "list",
        items: [
          "Mute (dempen), Turn camera off (camera uit) en Raise hand (hand opsteken), zoals op de andere platforms.",
          "Gallery view (galerijweergave) en Speaker view (sprekerweergave): de tegelweergave van Jitsi, aan en uit.",
          "Participants (deelnemers): de eigen lijst van Jitsi, met Muted (gedempt), Video off (video uit), Hand raised (hand opgestoken), en Host voor een moderator.",
          "Chat: lezen, en een bericht sturen.",
          "Zolang de ruimte moderator is: Mute all (iedereen dempen), en Mute en Remove (verwijderen) op de rij van een persoon.",
          "Leave (verlaten), en de eigen bediening van de ruimte: Magnify (vergroten), TV, Touchpad, het volume en de camera.",
        ],
      },
      {
        type: "p",
        text: "Niet aangeboden, omdat de interface van Jitsi er geen mogelijkheid voor geeft: Reactions (reacties), Captions (ondertiteling), Hide self view (eigen beeld verbergen), Pin (vastzetten), aan tafel mensen toelaten vanuit een lobby, opnemen, de vergadering vergrendelen en die voor iedereen beëindigen. De ruimte deelt haar scherm niet. Het livebeeld van de camera is tijdens een Jitsi-vergadering niet op de tafel te zien, en Frame people (iedereen in beeld) en Auto framing (automatisch kaderen) hebben dan geen beeld om mee te werken: de ruimte haalt dat beeld van de eigen pagina van het gesprek, en Jitsi opent de camera binnen zijn frame. De presets en de knoppen voor kleine stapjes bewegen de camera zoals altijd. Een bediening waarvan de opdracht ontbreekt in de versie van Jitsi Meet op de server, wordt niet getoond.",
      },
      { type: "h2", text: "Een wachtwoord en een lobby" },
      {
        type: "list",
        items: [
          "Een wachtwoord. In een Jitsi-link staat er geen. Heeft de vergadering er een, dan eindigt het deelnemen met de melding “Jitsi needs the meeting password” (Jitsi heeft het wachtwoord van de vergadering nodig), en zet de kaart op de tafel de link terug, met het veld Passcode (toegangscode) en Join again (opnieuw deelnemen).",
          "Een lobby. De ruimte klopt zelf aan, onder haar naam, en de tafel zegt maximaal vijf minuten lang “Waiting for the host to let the room in.” (wachten tot de host de ruimte binnenlaat). Weigert een moderator, dan eindigt het deelnemen met de melding “The meeting's moderator did not let the room in” (de moderator van de vergadering heeft de ruimte niet binnengelaten).",
          "Niet binnengelaten, om welke reden ook. De tafel zegt in gewone woorden waarom, en de tv keert terug naar de screensaver. De ruimte blijft nooit aankloppen bij een vergadering terwijl er niemand bij de tv is om het te zien.",
        ],
      },
      { type: "h2", text: "Een server die om een token vraagt" },
      {
        type: "p",
        text: "Een Jitsi Meet-server kan zo zijn ingesteld dat alleen zijn eigen mensen vergaderingen mogen beginnen of eraan mogen deelnemen, met een JSON Web Token (JWT). De ruimte heeft dan een sleutelbestand, dat wordt bewaard zoals haar andere sleutels. Het bestand noemt de ene server waarvoor het is bedoeld, en bevat de ID van de applicatie en het geheim ervan:",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "Tik op de pagina van de ruimte op Options en dan op Settings, voer de pincode in en open Meetings.",
          "Tik onder Jitsi server key (sleutel van de Jitsi-server) op Upload om het bestand vanaf een laptop aan te leveren, of op From USB stick (vanaf een USB-stick).",
          "Lees wat de pagina daarna toont: de applicatie en de server waarvoor de sleutel is bedoeld, en de datum. De sleutel zelf wordt nooit meer getoond.",
        ],
      },
      {
        type: "p",
        text: "Met dat bestand ondertekent de ruimte voor elke deelname een token: alleen voor die vergadering, drie uur geldig, met haar naam in de vergadering erin. De sleutel gaat naar de server die in het bestand wordt genoemd en naar geen andere, en aan een vergadering op elke andere server van de lijst neemt de ruimte deel als gast. Er is één sleutelbestand, dus één beveiligde server. Zonder sleutel weigert zo'n server de ruimte, en de tafel zegt dat je de sleutel van de server moet toevoegen onder Settings, Meetings.",
      },
      { type: "h2", text: "Wat de pagina van de ruimte laadt" },
      {
        type: "p",
        text: "De vergadering wordt getoond op een eigen pagina van de ruimte, die aan de eigen browser van de ruimte wordt aangeboden en aan niemand anders. Het beveiligingsbeleid van die pagina laat haar een script en een frame laden van de server die je hebt opgegeven, en nergens anders vandaan. Ze geeft de camera, de microfoon en de luidsprekers alleen aan die server, en het scherm geeft ze niet af.",
      },
      {
        type: "p",
        text: "Wat dit niet dekt: de vergaderpagina binnen het frame is van de server, en valt onder de eigen regels van de server. Wat die pagina laadt, en langs welke weg het geluid en het beeld van het gesprek gaan, bepaalt wie die server beheert. Dat is precies waarom je de server opgeeft.",
      },
      { type: "h2", text: "Waarom niet meet.jit.si" },
      {
        type: "p",
        text: "meet.jit.si is de eigen openbare dienst van Jitsi. Die staat alleen op de lijst van de ruimte als je hem typt, en het is geen server van jou. De dienst vraagt de eerste persoon in een vergadering om zich aan te melden met een account van Google, GitHub of Facebook. Over een gesprek dat in een andere pagina is ingesloten, zoals dat van de ruimte, zegt zijn eigen interface dat insluiten alleen voor demonstraties is bedoeld, en dat het gesprek na enkele minuten wordt verbroken. Met meet.jit.si is niets geprobeerd. Reken er niet op voor een ruimte.",
      },
    ],
    faq: [
      {
        q: "Heeft de ruimte een account nodig om deel te nemen aan Jitsi Meet?",
        a: "Nee, tenzij de server om een token vraagt. De ruimte heeft de naam van de server nodig in Settings, en ze neemt deel onder haar eigen naam. Voor een server die om een token vraagt, ondertekent de ruimte er een met het sleutelbestand dat je haar in Settings hebt gegeven.",
      },
      {
        q: "Is dit in een echte vergaderruimte geprobeerd?",
        a: "Nee. Het wordt bij elke wijziging getest met een nabootsing van een Jitsi Meet-server, en het is geprobeerd met een zelfgehoste server in containers, op een ontwikkelmachine, met een headless browser en een nagebootste camera en microfoon. Het is nog niet in een echte ruimte geprobeerd, en het geluid en het beeld zijn niet gecontroleerd.",
      },
      {
        q: "Blijft een Jitsi Meet-gesprek op onze eigen machines?",
        a: "Het gesprek draait op de server die je hebt opgegeven. Host je die server zelf, dan draait het gesprek op je eigen machines. Wat de vergaderpagina van de server laadt, en langs welke weg het geluid en het beeld gaan, bepaalt wie de server beheert. Een Zoom- of Google Meet-gesprek draait op de servers van Zoom of van Google.",
      },
      {
        q: "De tafel zegt “Unsupported meeting link”. Waarom?",
        a: "De server van de link staat niet op de lijst van de ruimte. Voeg de naam ervan toe onder Settings, dan Meetings, dan Jitsi Meet servers, precies zoals hij in de link staat, sla op en herstart de software van de ruimte. Een naam met iets ervoor, zoals sub.meet.example.org, is een andere server.",
      },
      {
        q: "Kan de tafel mensen toelaten vanuit de lobby, of de vergadering opnemen?",
        a: "Nee. De interface van Jitsi voor pagina's die Jitsi Meet insluiten, geeft daar geen mogelijkheid voor, dus de tafel biedt geen van beide aan. Klopt er iemand aan, dan staat de eigen melding van Jitsi op de tv, en reageer je daarop met de Touchpad op de tafel.",
      },
    ],
    updated: "2026-11-30",
  },
];
