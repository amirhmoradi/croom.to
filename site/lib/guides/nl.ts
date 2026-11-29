import type { Guide } from "./types";

// Handleidingen in het Nederlands (Nederland en Vlaanderen), overal "je".
// Alleen platte tekst: geen links, geen HTML, geen markdown.
// De schermen van het product zijn Engelstalig: namen van knoppen, schermen en
// menu's (ook die van Google, Zoom en de tv's) blijven Engels, zoals je ze ziet.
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
        text: "De pagina's van de ruimte staan bewust open op het lokale netwerk, over gewoon HTTP. Iedereen die poort 8080 kan bereiken, kan een vergadering bedienen en de titel ervan lezen. Alleen Settings zit achter de pincode. Zet ruimtes op een netwerk dat je vertrouwt.",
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
        a: "Nog niet. De ruimte neemt deel aan Zoom en Google Meet. Voor andere gesprekken kan Laptop mode de camera en de tv van de ruimte uitlenen aan een laptop op tafel, in ruimtes die de bijbehorende USB-switch hebben.",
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
        a: "Voor deze handleiding is het nodig: elke ruimte is een resource in de Beheerdersconsole van Google Workspace. Een ruimte kan in plaats daarvan een ruimtepostvak van Microsoft 365 lezen. Ze toont dan de reserveringen en neemt eraan deel, maar ze kan niet reserveren vanaf haar eigen schermen, en die route is alleen getest met een nabootsing. De stappen staan in docs/reference.md in de repository.",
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
        text: "Om te reserveren moet de ruimte gekoppeld zijn aan Google Agenda, met de agenda zo gedeeld dat de ruimte afspraken mag wijzigen. Een ruimte die een Microsoft 365-agenda leest, toont haar reserveringen, en zegt Book this room in Outlook (reserveer deze ruimte in Outlook) op de plek waar de knoppen zouden staan. Niemand heeft bij het bord een login of een pincode nodig.",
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
      "Croom-ruimtes doen niet mee aan Teams of Webex. Laptop mode leent camera, speakerphone en tv uit aan een laptop op tafel en reserveert intussen de ruimte.",
    intro:
      "Een Croom-ruimte neemt deel aan Zoom en Google Meet. Aan Microsoft Teams of Webex neemt ze niet deel. Voor die gesprekken geeft Laptop mode de camera, de microfoons en de luidspreker van de ruimte aan een laptop op tafel en zet de laptop op de tv, zonder dat iemand de apparatuur van de ruimte hoeft los te koppelen.",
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
        a: "Nee. Deelnemen aan Teams en Webex wordt niet ondersteund. Een reservering met Teams of Webex staat wel op het deurbord en op de tafel, zodat iedereen weet dat de ruimte bezet is, maar ze heeft geen knop Join.",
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
