import type { SiteCopy } from "@/lib/site-copy";

// Sitetekst in het Nederlands (Nederland en Vlaanderen), overal "je". Dezelfde
// beloftes als in het Engels, niet meer en niet minder. De schermen van de ruimte
// volgen de taal van de ruimte, standaard Engels: namen van knoppen en schermen
// blijven Engels, zoals een ruimte ze toont tot haar taal wordt gewijzigd, met
// daarnaast het woord van de Nederlandse schermen (src/croom/control/static/i18n-nl.js)
// tussen haakjes: houd die twee gelijk.

export const SITE_NL: SiteCopy = {
  ui: {
    langMenu: "Taal kiezen",
    share: "Delen",
    shareCopied: "Link gekopieerd",
    shareLang: (name: string) => `Kopieer de link naar deze site in deze taal: ${name}`,
    breadcrumb: "Kruimelpad",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "Deze pagina is verhuisd.",
  },
  nav: {
    guides: "Handleidingen",
    compare: "Vergelijkingen",
    hardware: "Hardware",
    why: "Waarom Croom",
    privacy: "Privacy",
    contact: "Contact",
    menu: "Menu",
    close: "Menu sluiten",
    github: "GitHub",
    githubLabel: "Croom op GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "een vergaderruimte die van jou is",
  },
  hero: {
    title: "De vergaderruimte die op een Raspberry Pi draait",
    lead: "Loop binnen, druk op Join now (nu deelnemen) en het gesprek staat op de tv. Croom is gratis opensourcesoftware voor vergaderruimtes met Zoom en Google Meet, op hardware die van jou is.",
    pills: ["Gratis en open source", "Geen Croom-account", "Draait op je netwerk", "Zoom en Google Meet"],
    ctaSetup: "Een ruimte inrichten",
    ctaCode: "Bekijk de code op GitHub",
    tableAlt: "Het tafelscherm van Room 1. Over 6 minuten begint een vergadering, met een knop Join now en daarnaast de reserveringen van vandaag.",
    signAlt: "Het deurbord van Room 1, met een rood label In use (in gebruik) en de reserveringen van vandaag.",
    chipsLabel: "De drie toestanden die een deurbord laat zien",
    chips: { free: "Vrij", soon: "Begint bijna", busy: "In gebruik" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Werkt",
    partly: "Deels",
    standIn: "Alleen nagebootst",
    notYet: "Nog niet",
    yes: "Ja",
    no: "Nee",
    legendTitle: "Wat de tekens betekenen",
    legend: {
      works: "Heeft in echte ruimtes gedraaid.",
      partly: "Werkt, met een beperking.",
      standIn: "Getest in een container of met een nabootsing. Nog niet in het echt geprobeerd.",
      no: "Niet gebouwd, of niet ondersteund.",
    },
  },
  landing: {
    startTitle: "Eén ruimte in drie stappen",
    startLead: "Geen dashboard, geen tafelscherm en geen bestand om te bewerken.",
    needsLabel: "Wat je nodig hebt",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Een Raspberry Pi of een pc", "Een tv", "Een USB-camera met microfoon", "Je telefoon of laptop"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Voer één opdracht uit", body: "Op de computer van de ruimte. Herstart die daarna." },
      { title: "Lees het adres op de tv", body: "De tv toont waar de pagina van de ruimte staat, met een QR-code." },
      { title: "Open het op je telefoon", body: "Volg daar Get started (aan de slag) en neem dan deel aan je eerste gesprek." },
    ],
    startCommandLabel: "De installatieopdracht",
    startTvAlt: "De tv van een nieuwe ruimte. Er staat Set up this room, met het adres van de pagina van de ruimte in grote letters en daarnaast een QR-code.",
    startPhoneAlt: "De pagina van de ruimte op een telefoon. Een lijst Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar, Pair the TV.",
    firstCallTitle: "Voor het eerste gesprek, een van deze twee",
    firstCall: ["Een Google-account voor de ruimte, om deel te nemen aan Google Meet.", "De sleutels van een Zoom Meeting SDK-app, om deel te nemen aan Zoom."],
    startNote: "Eerlijk is eerlijk: het project heeft de snelle start nog niet op echte hardware geprobeerd. Hij wordt bij elke wijziging uitgevoerd in een Debian 13-container.",
    startMore: "Elke stap, op één pagina",
    roomTitle: "Waar een ruimte uit bestaat",
    room: {
      caption: "De computer van de ruimte is aangesloten op de tv en de camera. De andere schermen bereiken hem via je netwerk, en elk ervan is optioneel.",
      wired: "Aangesloten",
      network: "Je netwerk",
      optional: "Optioneel",
      talksTo: "Praat met",
      computer: {
        title: "De computer van de ruimte",
        body: "Een Raspberry Pi of een pc achter de tv. Hij neemt deel aan het gesprek zodra iemand op Join now drukt.",
      },
      tv: {
        title: "De tv",
        body: "De vergadering, en tussen vergaderingen een screensaver.",
        alt: "De tv tussen vergaderingen: de naam van de ruimte, de tijd en de volgende vergadering, die over 6 minuten begint.",
      },
      camera: { title: "Camera, microfoon, luidspreker", body: "Elke USB-camera en speakerphone." },
      table: {
        title: "Het tafelscherm",
        body: "Join now, de bediening van de vergadering, en alle instellingen achter een pincode. Een tablet, of een willekeurige browser.",
        alt: "Het tafelscherm tijdens een Zoom-vergadering: Mute, Turn camera off, Raise hand, Reactions, de bediening van de camera, het volume van de luidspreker en een rode knop Leave.",
      },
      sign: {
        title: "Het deurbord",
        body: "Groen als de ruimte vrij is, oranje tien minuten voor een reservering, rood zolang ze in gebruik is.",
        alt: "Het deurbord terwijl de ruimte in gebruik is: een rode balk langs de zijkant, een rood label In use en de reserveringen van vandaag.",
      },
      dashboard: { title: "Het dashboard", body: "Alle ruimtes in één oogopslag, op een computer van jezelf." },
    },
    trustTitle: "Er zit niets tussen je ruimte en je vergaderingen",
    trust: [
      { title: "Geen Croom-servers", body: "De ruimte praat met Zoom, met Google en met je eigen dashboard." },
      { title: "Geen Croom-account, geen licentiekosten", body: "Je betaalt niets per ruimte, per maand of per gebruiker." },
      { title: "Elke regel is openbaar", body: "Eén repository, onder de Apache 2.0-licentie." },
      { title: "Sleutels blijven in de ruimte", body: "Op het apparaat, alleen leesbaar voor de eigen gebruiker van de ruimte." },
    ],
    featuresTitle: "Wat het doet",
    features: [
      { title: "Zoom, op de ondersteunde manier", body: "Croom neemt deel via de Meeting SDK van Zoom zelf, niet via een vermomde browser." },
      { title: "Google Meet, onder eigen naam", body: "Elke ruimte neemt deel als een eigen Google Workspace-gebruiker, dus Meet laat de ruimte binnen." },
      { title: "Reserveer bij de deur", body: "Use now, Book, Cancel en End now staan op de schermen van de ruimte zelf en komen in de agenda van de ruimte." },
      { title: "De tv hoort bij de ruimte", body: "Croom vindt de tv op het netwerk, zet hem aan voor een vergadering, en geeft de tafel een afstandsbediening en een touchpad." },
      { title: "Een camera waar iedereen op past", body: "Draaien, kantelen, zoomen, drie voorkeurstanden en Frame people (iedereen in beeld), voor camera's die je kunt besturen." },
      { title: "Instellingen zonder terminal", body: "Sleutels, controles, logboeken, wifi en het aanmelden bij Google staan op het tafelscherm, achter een pincode." },
      { title: "Updates die zichzelf terugdraaien", body: "Een ruimte werk je bij vanaf de tafel. Start de nieuwe versie niet, dan keren de computer van de ruimte en de Raspberry Pi op tafel vanzelf terug naar de vorige versie." },
      { title: "Een laptop is welkom", body: "Voor een gesprek via Webex, of een Teams-vergadering waaraan de ruimte niet kan deelnemen, leent Laptop mode de camera en de tv van de ruimte uit aan een laptop op tafel." },
      { title: "Vergadernotities, als je ze wilt", body: "Een samenvatting, de besluiten en de actiepunten van een vergadering in de ruimte, of van een gesprek op je eigen Jitsi Meet-server, door de AI-dienst die je kiest. Alleen getest met nabootsingen." },
    ],
    worksTitle: "Wat vandaag werkt, en wat niet",
    works: {
      /** Five groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Vergaderingen",
          rows: [
            { name: "Zoom, op je eigen account" },
            { name: "Zoom, gehost door een ander account", note: "Je Meeting SDK-app moet door de beoordeling van Zoom komen. Nog niet geverifieerd met een echte vergadering." },
            { name: "Google Meet", note: "De ruimte meldt zich aan bij haar eigen Google-account. Alleen geprobeerd met Google Workspace-accounts." },
            { name: "Jitsi Meet, op een server die je opgeeft", note: "Geprobeerd met een zelfgehoste server in containers. Nog niet in een echte ruimte." },
            { name: "BigBlueButton, op servers die je opgeeft", note: "Getest met een nabootsing, en in vergaderingen op een echte server in containers, met een nagebootste camera en microfoon. Aan een Greenlight-ruimte neemt ze pas deel als de eigenaar opnemen uitzet. Nog niet in een echte ruimte." },
            { name: "La Suite Meet, op servers die je opgeeft", note: "Getest met een nabootsing, en in gesprekken op een echte server in containers, met een nagebootste camera en microfoon. Nog niet in een echte ruimte." },
            { name: "Nextcloud Talk, op servers die je opgeeft", note: "Getest met een nabootsing, en in gesprekken op een echte server in containers, met een nagebootste camera en microfoon en verder niemand erin. Nog niet in een echte ruimte." },
            { name: "Element Call, op servers die je opgeeft", note: "Getest met een nabootsing, en één keer deelgenomen via de eigen pagina van Element Call in containers, met het account van de ruimte en als gast, alleen in het gesprek met een nagebootste camera en microfoon. Nog niet in een gesprek met iemand anders of in een echte ruimte." },
            { name: "Microsoft Teams", note: "Via Azure Communication Services, dat je organisatie zelf inricht en betaalt. Getest met een nabootsing, nooit in een echte vergadering." },
            { name: "Webex", note: "Gebruik Laptop mode." },
          ],
        },
        {
          title: "Agenda's",
          rows: [
            { name: "Google Agenda", note: "Toont reserveringen, neemt eraan deel en reserveert. Vereist Google Workspace." },
            { name: "Microsoft 365", note: "Toont reserveringen en neemt eraan deel. Reserveert vanaf de schermen van de ruimte wanneer de ruimte in het ruimtepostvak mag schrijven." },
            { name: "Je eigen agendaserver (CalDAV)", note: "Toont reserveringen, neemt eraan deel en reserveert. Geprobeerd met Radicale en Nextcloud in containers. Nog niet in een echte ruimte." },
            { name: "Geen agenda", note: "Neem deel met een link of een vergader-ID." },
          ],
        },
        {
          title: "Computers voor de ruimte",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 GB)" },
            { name: "Pc met Debian 13 of Ubuntu 24.04 LTS", note: "De installatie is geverifieerd in containers. Geen laptopswitch." },
          ],
        },
        {
          title: "Bediening van de tv vanaf de tafel",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
        {
          title: "Je eigen systemen",
          rows: [
            { name: "Gebouwsystemen, via MQTT", note: "Geprobeerd met Mosquitto en Home Assistant in containers. Nooit met het echte systeem van een gebouw." },
            { name: "Prometheus, Grafana en meldingen", note: "Vanuit het dashboard. Geprobeerd in containers met een nagebootste ruimte, nooit met een reeks echte ruimtes." },
            { name: "Updates van je eigen mirror", note: "Geprobeerd met Forgejo in een container. Nooit met de echte mirror van een organisatie." },
          ],
        },
      ],
      tvNote: "Elk HDMI-scherm toont de vergadering. Bediening vanaf de tafel is er voor deze zes.",
      network: "De pagina's van de ruimte staan open op je netwerk, zonder aanmelden. Alleen Settings (de instellingen) zit achter een pincode. De pagina's antwoorden over gewoon HTTP en over HTTPS: elke ruimte heeft een eigen certificaatautoriteit, en een scherm is beschermd zodra het die autoriteit vertrouwt. De app voor het deurbord gebruikt nog geen HTTPS, en HTTPS is niet op echte apparaten geprobeerd. Houd ruimtes op een netwerk dat je vertrouwt.",
      closing: "Eerlijk is eerlijk: Croom is jong. Het meeste is gebouwd en gebruikt in echte vergaderruimtes, op een Raspberry Pi, in de fork waar het uit voortkomt. Dit project heeft het zelf nog niet op echte hardware geverifieerd.",
    },
    faqTitle: "Veelgestelde vragen",
    faq: [
      { q: "Is Croom echt gratis?", a: "Ja. De software is gratis en open source, onder de Apache 2.0-licentie. Je betaalt voor de hardware. Er is geen Croom-account, geen abonnement en geen betaalde versie." },
      { q: "Welke accounts heb ik nodig?", a: "Bij Croom geen enkel. Om deel te nemen aan Google Meet heeft de ruimte een eigen Google-account nodig: de ruimtes van het project gebruiken Google Workspace-gebruikers, en een persoonlijk account is niet geprobeerd. Om deel te nemen aan Zoom heeft ze de sleutels van een Meeting SDK-app nodig, gemaakt met een ontwikkelaarsaccount van Zoom. Om deel te nemen aan Jitsi Meet heeft ze in Settings (de instellingen) de naam van je server nodig, en geen account, tenzij de server om een token vraagt. Reserveren vanaf de schermen van de ruimte vereist een agenda waarin de ruimte mag schrijven: Google Workspace, of een ruimtepostvak van Microsoft 365 (alleen getest met een nabootsing)." },
      { q: "Luistert de ruimte mee, of neemt ze iets op?", a: "Niet tenzij je het aanzet. De camera en de microfoon worden gebruikt door de vergadering. Staan vergadernotities aan in Settings, dan kan iemand in de ruimte de ruimte notities laten maken van één vergadering: de tv meldt het, het geluid gaat naar de spraakdienst die je hebt gekozen en nergens anders heen, en het wordt verwijderd zodra het woorden is geworden." },
      { q: "Is het veilig om dit op mijn kantoornetwerk te zetten?", a: "De pagina's van de ruimte staan open voor iedereen op hetzelfde netwerk, zodat een tafelscherm en een deurbord zonder aanmelden werken. Settings (de instellingen) zit achter een pincode. De pagina's antwoorden over gewoon HTTP en over HTTPS, met een certificaat van de eigen autoriteit van de ruimte: een scherm dat die autoriteit vertrouwt, is beschermd tegen iemand die op het netwerk meeluistert. Dat is nog niet op echte apparaten geprobeerd. Zet ruimtes op een netwerk dat je vertrouwt, zoals je met een printer zou doen." },
    ],
    guidesTitle: "Handleidingen",
    guidesAll: "Alle handleidingen",
    originTitle: "Gebouwd in Frankrijk, in het openbaar",
    originBody: "Croom begon als een manier om geen vergaderruimtes meer te huren van de bedrijven die de vergaderingen verkopen. Het wordt gebouwd door de mensen die het gebruiken.",
    originBy: "Gebouwd door",
    supportTitle: "Help het beter te maken",
    supportBody: "Heb je Croom geprobeerd op een tv, een camera of een paneel dat wij nog niet hebben getest? Vertel ons hoe het ging.",
    supportIssue: "Een issue openen",
    supportContributing: "Lees de gids voor bijdragers",
    cta: "Een ruimte inrichten",
    backHome: "Terug naar de startpagina",
  },
  hardware: {
    title: "Hardware voor een Croom-ruimte",
    lead: "Croom is software. De onderdelen koop je zelf, en de meeste kunnen iets zijn wat je al hebt.",
    needTitle: "Wat je nodig hebt",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "Eén ruimte",
      note: "Genoeg voor een eerste gesprek.",
      items: [
        "Een Raspberry Pi 4 (4 GB) of 5, of een pc",
        "Een tv, of een willekeurig HDMI-scherm",
        "Een USB-camera met microfoon",
        "Je telefoon of laptop, als afstandsbediening",
      ],
    },
    fleet: {
      title: "Meerdere ruimtes",
      note: "Voeg toe wat elke ruimte nodig heeft.",
      items: [
        "Een tafelscherm: een tablet, of een tweede Raspberry Pi met een aanraakscherm",
        "Een deurbord: elk klein scherm met een browser",
        "Het dashboard: elke 64-bit-computer waarop Docker draait",
        "Een configuratiebestand voor elke ruimte",
      ],
    },
    firstCall: "Voor haar eerste gesprek heeft een ruimte ook een eigen Google-account nodig, of de sleutels van een Zoom Meeting SDK-app.",
    tableTitle: "De referentieruimte",
    tableLead: "De ruimte waarop Croom is gebouwd en heeft gedraaid, en wat op elke plek nog meer werkt.",
    colPart: "Onderdeel",
    colReference: "De referentieruimte gebruikt",
    colOther: "Wat nog meer werkt",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Apparaat van de ruimte",
        reference: "Een Raspberry Pi 5, of een Raspberry Pi 4 met 4 GB geheugen, met Raspberry Pi OS 64-bit met desktop (Bookworm of Trixie).",
        other: "Een pc (x86-64) met Debian 13 of Ubuntu 24.04 LTS, geïnstalleerd zonder desktop. Alleen geverifieerd in containers, nog niet op echte pc-hardware.",
      },
      {
        part: "Camera, microfoon en luidspreker",
        reference: "Een Logitech MeetUp. De camerabediening van Croom is daarop gebouwd.",
        other: "Elke USB-camera en speakerphone neemt deel aan vergaderingen. Voor draaien, kantelen, zoomen en Frame people heb je een camera nodig die je kunt besturen.",
      },
      {
        part: "Tv",
        reference: "Een smart-tv met LG webOS of Samsung Tizen, zodat je vanaf de tafel de tv kunt aanzetten, de ingang kunt wisselen en het volume kunt regelen.",
        other: "Een Sony Bravia, een Roku TV, een Fire TV of een Google TV: zie de tabel hieronder. Elk ander HDMI-scherm toont de vergadering, maar je kunt het niet vanaf de tafel bedienen.",
      },
      {
        part: "Tafelscherm",
        reference: "Een tweede Raspberry Pi met een aanraakscherm van 10,1 inch.",
        other: "Elke tablet of laptop met een browser. Of een pc met Debian 13 en een aanraakscherm, alleen geverifieerd in containers.",
      },
      {
        part: "Deurbord",
        reference: "Een SMT1019-wandpaneel met PoE en Android 14, waarop de Door Sign-app draait. De ledbalk licht op in de kleur van de status.",
        other: "Elk klein scherm met een browser. De ledbalk zit alleen op het wandpaneel.",
      },
      {
        part: "Dashboard",
        reference: "Een aparte Raspberry Pi 4 of 5 met 4 GB geheugen of meer.",
        other: "Elke 64-bit-computer waarop Docker draait. Of Kubernetes, met een Helm-chart die nog nooit op een echt cluster is geïnstalleerd. Voor één ruimte heb je geen dashboard nodig.",
      },
      {
        part: "Laptop mode",
        reference: "Een ATEN US234 USB-switch en een relais dat op de Raspberry Pi is aangesloten. Een pc heeft geen laptopswitch.",
        other: "Laat het weg als elk gesprek in de ruimte via Zoom, Google Meet of je Jitsi Meet-server loopt.",
      },
    ],
    tvTitle: "Tv's die je vanaf de tafel kunt bedienen",
    tvLead: "Elk HDMI-scherm toont de vergadering. Deze zes kun je ook vanaf de tafel aanzetten en bedienen, via je netwerk.",
    costTitle: "Wat het kost",
    costParas: [
      "De software kost niets. Er is geen licentie per ruimte, per maand of per gebruiker, en geen betaalde versie.",
      "Je betaalt voor de hardware, één keer. Op de kostenpagina staat elk onderdeel met zijn prijs, en wordt het totaal vergeleken met de ruimtesystemen met licentie.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "Wat de tafel met elke soort tv kan doen",
    colTv: "Tv",
    colOn: "Aanzetten",
    colInput: "Ingang wisselen",
    colVolume: "Volume",
    colPointer: "Tv-cursor",
    colTested: "Getest",
    samsungInput: "Input opent het eigen bronmenu van de tv.",
    tested: "Geen van de zes is door dit project met een echte tv getest. Een ruimte bevestigt haar eigen tv bij het eerste gebruik.",
  },
  why: {
    title: "Waarom Croom bestaat",
    lead: "Een vergaderruimte hoort voor elke vergadering te werken, op hardware die van jou is.",
    sections: [
      {
        title: "Een ruimte hoort niet van één platform te zijn",
        paras: [
          "De meeste systemen voor vergaderruimtes worden verkocht door de bedrijven die de vergaderingen verkopen. Ze kosten duizenden per ruimte, en daarna elke maand een licentie. En ze binden de ruimte aan één platform.",
          "Wij vinden dat de omgekeerde wereld. De ruimte is van jou. Ze hoort deel te nemen aan de vergadering waarvoor je bent uitgenodigd.",
        ],
      },
      {
        title: "Een Raspberry Pi is genoeg",
        paras: [
          "Deelnemen aan een videovergadering is geen zwaar werk. Een Raspberry Pi achter de tv kan het aan. Voeg een camera met microfoon toe en een browser op tafel, en je hebt een ruimte.",
        ],
      },
      {
        title: "Open, zodat je het kunt lezen en repareren",
        paras: [
          "In een vergaderruimte hangen een camera en een microfoon. Je hoort te kunnen lezen wat de software erachter doet. Elke regel van Croom is openbaar, onder de Apache 2.0-licentie.",
          "Past iets niet bij jouw ruimte, dan kun je het aanpassen, of het vragen aan iemand die dat kan. Niemand hoeft op een leverancier te wachten.",
        ],
      },
      {
        title: "Eerlijk is eerlijk: het is jong",
        paras: [
          "Croom neemt niet deel aan Webex, en heeft nog nooit deelgenomen aan een echte Teams-vergadering: de deelname aan Teams is alleen getest met een nabootsing. De pagina's van de ruimte vragen geen aanmelding, en HTTPS beschermt alleen een scherm dat de eigen autoriteit van de ruimte vertrouwt, dus ruimtes horen op een netwerk dat je vertrouwt.",
          "Het meeste van Croom is gebouwd en gebruikt in echte vergaderruimtes, op een Raspberry Pi. Dit project heeft het zelf nog niet op echte hardware geverifieerd. De nieuwere onderdelen zijn alleen getest in containers of met nabootsingen: de snelle start, een pc als computer van de ruimte, de bediening van de tv, de Microsoft 365-agenda, Jitsi Meet, deelnemen aan Microsoft Teams en de vergadernotities. Op de startpagina staat bij elk onderdeel aangegeven welke van de twee het is.",
        ],
      },
      {
        title: "Wie het bouwt",
        paras: [
          "Croom wordt in Frankrijk gebouwd door Amir Moradi, in het openbaar: elke wijziging is openbaar.",
          "Het bouwt voort op het werk van anderen, die in de repository worden bedankt. Richt een ruimte in, vertel ons hoe het ging, en je bouwt zelf mee.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy en beveiliging",
    updated: "Bijgewerkt op 8 december 2026",
    lead: "Deze website bewaart niets over jou. Achter een Croom-ruimte zit geen cloud. Hier lees je wat elk van beide doet.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "Deze website",
        items: [
          "Er worden geen cookies geplaatst.",
          "Er zijn geen bezoekersstatistieken, geen advertenties en geen tracking.",
          "Er wordt niets van andere sites geladen. Lettertypen, afbeeldingen en scripts komen allemaal van croom.to.",
          "Er wordt één ding in je browser bewaard: de taal die je hebt gekozen. Verder wordt er niets opgeslagen.",
        ],
      },
      {
        title: "Het contactformulier",
        paras: [
          "Het contactformulier stuurt wat je typt, en het tijdstip waarop je het verstuurt, naar de mensen die het project onderhouden. Er wordt niets aan toegevoegd: geen cookie, geen identificatiecode, geen gegevens over je browser.",
          "Het bericht gaat via een klein doorgeefpunt op contact.croom.to. Dat is het enige adres buiten croom.to dat deze website mag bereiken, en alleen wanneer je op Bericht versturen drukt.",
        ],
      },
      {
        title: "Waar een ruimte mee praat",
        paras: [
          "Er zijn geen Croom-servers, er is geen account en er is geen telemetrie van ons. Een ruimte meldt nooit iets aan ons. Ze praat met:",
        ],
        items: [
          "Zoom, om deel te nemen aan Zoom-vergaderingen.",
          "Google, voor de agenda van de ruimte en voor Google Meet.",
          "Een Jitsi Meet-server, alleen als je er een opgeeft: de ruimte laadt de vergaderpagina van die server, en van geen andere.",
          "BigBlueButton-servers, alleen als je ze opgeeft: de ruimte laadt de pagina's van een vergadering van die servers, en een pagina die ze verlaat beëindigt de deelname (een doorverwijzing van de server laadt eerst). Getest met een nabootsing, en in vergaderingen op een echte server in containers, met een nagebootste camera en microfoon.",
          "La Suite Meet-servers, alleen als je ze opgeeft: de ruimte laadt de pagina's van een gesprek van die servers, en een pagina die ze verlaat beëindigt de deelname (een doorverwijzing van de server laadt eerst); geluid en beeld van het gesprek gaan naar de LiveKit-server die het noemt. Getest met een nabootsing, en in gesprekken op een echte server in containers, met een nagebootste camera en microfoon.",
          "Nextcloud-servers, alleen als je ze opgeeft voor Talk: de ruimte laadt de pagina's van een gesprek van die servers, en een pagina die ze verlaat beëindigt de deelname (een doorverwijzing van de server laadt eerst); de pagina van het gesprek bereikt ook de signalerings-, STUN- en TURN-servers die de Nextcloud-server noemt (standaard stun.nextcloud.com van Nextcloud GmbH), en de kaarttegels van OpenStreetMap wanneer in de chat een locatie wordt gedeeld. Getest met een nabootsing, en in gesprekken op een echte server in containers, met een nagebootste camera en microfoon en verder niemand erin.",
          "Element Call-servers, alleen als je ze opgeeft: de ruimte meldt zich daar aan met haar eigen Matrix-account of, met deelnemen als gast aan, als gast die de pagina van Element Call onder de naam van de ruimte op de homeserver registreert (bij elk gesprek een nieuw account, daarna gedeactiveerd; afgemeld achtergelaten als de homeserver weigert), weigert in die gesprekken de verzoeken van de tv aan elke andere host (een opgegeven server kan er toch een daarheen doorverwijzen), en stopt de deelname als de pagina van het gesprek naar zo'n host gaat; geluid en beeld van het gesprek gaan naar de mediaserver die die servers noemen. Getest met een nabootsing, en één keer deelgenomen in containers, alleen in het gesprek met een nagebootste camera en microfoon.",
          "Je eigen agendaserver (CalDAV), alleen als de ruimte daar haar agenda leest.",
          "Microsoft, alleen als de ruimte een Microsoft 365-agenda leest.",
          "Azure Communication Services van Microsoft, alleen als je deelname aan Teams-vergaderingen aanzet, met de eigen sleutel van je organisatie. De belbibliotheek van Microsoft, die de vergadering in de pagina van de ruimte draait, stuurt eigen gebruiksgegevens naar Microsoft.",
          "De spraakdienst en het taalmodel die je hebt gekozen, alleen terwijl een ruimte notities maakt, en als iemand in Settings op Check drukt. Vergadernotities staan standaard uit, en zijn alleen getest met nabootsingen van die diensten.",
          "De mailrelay die je opgeeft, alleen als iemand aan tafel vraagt de notities van een vergadering naar de organisator van de boeking te mailen. Het mailen van de notities staat standaard uit, en is alleen getest met een nagebootste mailserver.",
          "De map of webhook die je opgeeft voor vergadernotities, alleen als iemand aan tafel dat aanvinkt: de tekst van de notities, nooit hun link en nooit geluid. Dit staat standaard uit, en is getest met nagebootste diensten, en één keer met Nextcloud en een webhook-ontvanger in containers.",
          "De MQTT-broker die je opgeeft, alleen als je de gebouwsystemen aanzet: of de ruimte geboekt en in gebruik is, hoeveel mensen er zijn zolang ze geteld worden, en wanneer de volgende boeking begint (de titel alleen als je dat toestaat). Nooit een beeld of geluid. Dit staat standaard uit, en is getest met een nagebootste broker, en één keer met Mosquitto en Home Assistant in containers.",
          "De helpdesk die je opgeeft (GLPI, Zammad, een mailadres of een webhook), alleen als je Een probleem melden aanzet, en alleen wanneer iemand aan tafel op Versturen tikt: de naam, de plek en het adres van de ruimte, de software, wat de ruimte doet, de tafelschermen en deurborden, de problemen die de ruimte heeft opgemerkt, het inventarisnummer dat je de ruimte gaf, de tijdzone, hoeveel waarschuwingen en fouten het logboek de afgelopen dag telde (nooit een regel eruit), en de notitie van de persoon, als die er een schrijft. Nooit een beeld of geluid, en niets wat in een vergadering wordt gezegd, getoond of genoemd. Controleren, in Instellingen, bereikt de helpdesk ook, en stuurt niets van de toestand van de ruimte. Het staat standaard uit; getest met nagebootste diensten, en één keer met de hand tegen GLPI en Zammad in containers, nooit tegen de echte helpdesk van een organisatie.",
          "Je eigen dashboard, als je er een hebt draaien. Het stuurt niets door, tenzij je het een webhook voor meldingen geeft: dan stuurt het die webhook de naam van een ruimte, en wanneer die offline ging of terugkwam.",
          "GitHub, of de mirror die je opgeeft, om naar een nieuwere versie van Croom te zoeken.",
          "De openbare feed van ESPN, alleen als je op het deurbord de uitslagen van American football aanzet. Die staan standaard uit.",
        ],
      },
      {
        title: "Camera en microfoon",
        paras: [
          "De camera en de microfoon worden gebruikt door de vergadering, op de eigen pagina van de vergadering. Croom neemt een vergadering niet op en schrijft haar niet uit, tenzij vergadernotities aanstaan in Settings (de instellingen) van de ruimte en iemand in de ruimte ze daarna voor die ene vergadering start.",
          "Vergadernotities staan uit totdat jij ze aanzet. Terwijl een ruimte notities maakt, melden haar tv en haar tafelscherm dat, en in een gesprek laat de ruimte het de anderen weten via haar naam en in de chat. Ze maakt alleen notities van een gesprek op een Jitsi Meet-server die je zelf beheert, nooit van een Zoom-, Google Meet- of Teams-gesprek. De ruimte stuurt dan het geluid van die vergadering naar de spraakdienst die je hebt gekozen, en de woorden ervan naar het taalmodel dat je hebt gekozen, en naar niemand anders. Draaien ze allebei op je eigen netwerk, dan verlaat niets dat netwerk. Heb je een gehoste dienst gekozen, dan ontvangt die dienst het geluid of de woorden en bewaart hij ze volgens zijn eigen voorwaarden, en het tafelscherm noemt hem voordat iemand begint. In een gesprek dat je Jitsi Meet-server zelf transcribeert, en als je dat ook aanzet, stuurt de ruimte geen geluid: ze neemt de regels van de server zelf, elk met de naam die de persoon in het gesprek heeft getypt, en waar de server het geluid heen stuurt, is op de server ingesteld, niet door de ruimte, en de transcriptiedienst die hij gebruikt kan buiten je netwerk staan.",
          "Het geluid wordt verwijderd zodra het in woorden is omgezet. De woorden en de notities blijven 24 uur op de computer van de ruimte, tenzij je een andere tijd instelt, en zijn alleen te lezen met de link die het tafelscherm tijdens de vergadering liet zien. Daarna worden ze verwijderd. Niets daarvan wordt naar ons gestuurd, en niets daarvan naar je dashboard. Als iemand aan tafel erom vraagt, worden de notities ook naar de organisator van de boeking gemaild: die kopie is van de organisator, en de ruimte kan die niet verwijderen. Vinkt iemand dat aan, dan worden de notities ook naar de map of webhook gestuurd die je hebt opgegeven: die kopie is van je organisatie, en ook die kan de ruimte niet verwijderen.",
          "Als je Auto framing (automatisch kaderen) of het tellen van de mensen aanzet, kijkt de computer van de ruimte ook zelf naar het beeld van de camera, om te vinden waar mensen zijn of hoeveel het er zijn. Hij bewaart een getal, nooit een beeld.",
          "Op het SMT1019-wandpaneel kan de Door Sign-app zich gedragen als een camera voor UniFi Protect. Dat staat standaard uit, en het blijft uit totdat jij het aanzet.",
        ],
      },
      {
        title: "Op je netwerk",
        paras: [
          "De pagina's van de ruimte staan open voor iedereen op hetzelfde netwerk. Dat is zo ontworpen: een tafelscherm en een deurbord werken zonder aanmelden.",
          "Het betekent ook dat iedereen die het apparaat van de ruimte op poort 8080 kan bereiken, een vergadering kan bedienen, en de titel, de link en de deelnemers ervan kan lezen. Alleen Settings (de instellingen) zit achter een pincode, van 4 tot 8 cijfers.",
          "De apparaten gebruiken gewoon HTTP en HTTPS. Voor HTTPS maakt elke ruimte een eigen certificaatautoriteit, zonder externe dienst: een scherm dat die autoriteit vertrouwt, praat versleuteld met de ruimte, en een scherm dat dat niet doet, krijgt de waarschuwing van zijn browser. De app voor het deurbord gebruikt nog gewoon HTTP, en HTTPS is niet op echte apparaten geprobeerd. Zet ruimtes op een netwerk dat je vertrouwt, zoals je met een printer zou doen.",
          "Ook het dashboard gebruikt gewoon HTTP. Een eigen reverse proxy kan er TLS en de aanmelding van je organisatie voor zetten. Dat beschermt de pagina's van de ruimte op poort 8080 niet.",
        ],
      },
      {
        title: "Sleutels",
        paras: [
          "De sleutel van de agenda of het wachtwoord van je eigen agendaserver, de Zoom-sleutels, de Azure Communication Services-sleutel voor Teams, de sleutel van een Jitsi Meet-server die erom vraagt, de sleutels van de diensten voor vergadernotities en het wachtwoord van de mailrelay, het wachtwoord of geheim van de map of webhook waar de notities naartoe mogen, het wachtwoord van de MQTT-broker, het wachtwoord van het Matrix-account van de ruimte voor Element Call, de sleutel van de helpdesk voor Een probleem melden, de koppelsleutel van de tv, de eigen dashboardsleutel van de ruimte en de sleutel van haar eigen certificaatautoriteit voor HTTPS blijven op het apparaat van de ruimte, en alleen de eigen gebruiker van de ruimte kan ze lezen. Ze worden niet naar ons gestuurd, want er is niets om ze naartoe te sturen.",
        ],
      },
      {
        title: "Zo controleer je het zelf",
        items: [
          "De broncode is openbaar: de software van de ruimte, de app voor het deurbord, het dashboard en deze website.",
          "Zet een ruimte op een netwerk waarop je kunt meekijken, en kijk waar ze contact mee maakt.",
          "Het beveiligingsbeleid van deze website verbiedt je browser om ergens anders verbinding mee te maken dan met croom.to en het doorgeefpunt van het contactformulier.",
        ],
      },
    ],
    source: "Broncode",
  },
  contact: {
    title: "Contact",
    lead: "Een vraag, een ervaring met hardware of een idee? Schrijf naar de mensen die Croom onderhouden.",
    required: "verplicht",
    name: "Naam",
    namePlaceholder: "Je naam",
    email: "E-mailadres",
    emailPlaceholder: "you@example.com",
    type: "Waar gaat het over?",
    typePlaceholder: "Kies er een",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "Algemene vraag",
      technical: "Technische ondersteuning",
      enterprise: "Zakelijke aanvraag",
      partnership: "Samenwerking",
      contribution: "Bijdragen aan het project",
      other: "Iets anders",
    },
    organization: "Organisatie",
    organizationPlaceholder: "De naam van je organisatie",
    subject: "Onderwerp",
    subjectPlaceholder: "Een paar woorden",
    message: "Bericht",
    messagePlaceholder: "Vertel ons meer",
    check: (a: number, b: number) => `Beveiligingscontrole: hoeveel is ${a} + ${b}?`,
    checkPlaceholder: "Het antwoord",
    checkHelp: "Zo houden we automatische spam buiten.",
    submit: "Bericht versturen",
    sending: "Bezig met versturen…",
    note: "Het formulier stuurt wat je typt naar de mensen die het project onderhouden, en verder niets.",
    successTitle: "Bericht verstuurd",
    successBody: "Bedankt voor je bericht. We antwoorden per e-mail.",
    errorTitle: "Het bericht is niet verstuurd",
    errorCheck: "Dat is niet het juiste antwoord op de beveiligingscontrole. Hier is een nieuwe.",
    errorGeneric: "Er ging onderweg iets mis. Probeer het later opnieuw, of gebruik een van de andere manieren hieronder.",
    otherTitle: "Andere manieren om ons te bereiken",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Vragen, ideeën en algemene gesprekken over Croom, in het openbaar.",
    issuesTitle: "Een probleem melden",
    issuesBody: "Een bug gevonden, of hardware geprobeerd die wij nog niet hebben getest? Open een issue op GitHub.",
  },
  guidesUi: {
    title: "Handleidingen",
    lead: "Richt stap voor stap een ruimte in: de Raspberry Pi, de agenda, Zoom, Google Meet, Jitsi Meet, het deurbord, de tv en het dashboard.",
    read: "Lees de handleiding",
    faqTitle: "Veelgestelde vragen",
    related: "Lees ook",
    cta: "Haal Croom op GitHub",
    ctaNote: "Gratis en open source. Geen Croom-account, en niets te betalen per ruimte.",
    updated: (date: string) => `Bijgewerkt op ${date}`,
    allGuides: "Alle handleidingen",
  },
  compareUi: {
    title: "Croom vergeleken met andere systemen voor vergaderruimtes",
    lead: "Heldere, gecontroleerde vergelijkingen met de systemen voor vergaderruimtes die het meest worden gebruikt: wat een ruimte kost, aan welke vergaderingen ze deelneemt, en wanneer een ander systeem de betere keuze is.",
    read: "Lees de vergelijking",
    verdictTitle: "In het kort",
    tableTitle: "Naast elkaar",
    criterion: "Criterium",
    edgeCroom: "Voordeel Croom",
    edgeOther: (name: string) => `Voordeel ${name}`,
    chooseOther: (name: string) => `Wanneer ${name} de betere keuze is`,
    chooseCroom: "Wanneer Croom de betere keuze is",
    sourcesTitle: "Bronnen",
    checked: (date: string) =>
      `Feiten gecontroleerd op ${date} op de openbare pagina's van elke aanbieder. Producten veranderen: klopt hier iets niet meer, laat het ons weten op GitHub en we passen het aan.`,
    disclosure: "Geschreven door de mensen die Croom maken. We willen feitelijk en eerlijk zijn: elke bewering over een ander product verwijst naar de bron.",
    allComparisons: "Alle vergelijkingen",
    related: "Andere vergelijkingen",
  },
  footer: {
    tagline: "De vergaderruimte die op een Raspberry Pi draait. Gratis en open source.",
    /** One line that explains the name. */
    name: "Croom: een vergaderruimte die van jou is",
    builtBy: "Gebouwd in Frankrijk door",
    icons: "Pictogrammen",
    typeface: "Lettertype",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Dankbetuigingen",
    source: "Broncode",
    /** Followed by a link to Cachety. */
    licenseSite: "Code van de site AGPL-3.0, van",
    licenseCroom: "Croom zelf Apache-2.0",
  },
  notFound: {
    message: "Deze pagina bestaat niet.",
    back: "Terug naar Croom",
  },
};
