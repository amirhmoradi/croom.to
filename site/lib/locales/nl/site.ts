import type { SiteCopy } from "@/lib/site-copy";

// Sitetekst in het Nederlands (Nederland en Vlaanderen), overal "je". Dezelfde
// beloftes als in het Engels, niet meer en niet minder. De schermen van het
// product zelf zijn Engelstalig: namen van knoppen en schermen blijven Engels.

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
    lead: "Loop binnen, druk op Join now (nu deelnemen) en het gesprek staat op de tv. Croom maakt van een Raspberry Pi een systeem voor vergaderruimtes, voor Zoom en Google Meet, met een aanraakscherm op tafel en een bord bij de deur. Het is gratis en open source, en het draait op je eigen netwerk.",
    pills: ["Gratis en open source", "Geen account", "Draait op je netwerk", "Zoom en Google Meet"],
    ctaSetup: "Een ruimte inrichten",
    ctaCode: "Bekijk de code op GitHub",
    tableAlt: "Het tafelscherm van Room 1. Over 6 minuten begint een vergadering, met een knop Join now en daarnaast de reserveringen van vandaag.",
    signAlt: "Het deurbord van Room 1, met een rood label In use (in gebruik) en de reserveringen van vandaag.",
    chipsLabel: "De drie toestanden die een deurbord laat zien",
    chips: { free: "Vrij", soon: "Begint bijna", busy: "In gebruik" },
  },
  landing: {
    trustTitle: "Er zit niets tussen je ruimte en je vergaderingen",
    trust: [
      { title: "Geen Croom-servers", body: "Er is geen Croom-cloud. De ruimte praat met Zoom, met Google en met je eigen dashboard." },
      { title: "Geen account, geen licentiekosten", body: "Je hoeft je nergens voor aan te melden, en je betaalt niets per ruimte, per maand of per gebruiker." },
      { title: "Elke regel is openbaar", body: "De software van de ruimte, de app voor het deurbord en het dashboard staan in één repository, onder de Apache 2.0-licentie." },
      { title: "Sleutels blijven in de ruimte", body: "De sleutel van de agenda, de Zoom-sleutels en de koppelsleutel van de tv blijven op het apparaat. Alleen de eigen gebruiker van de ruimte kan ze lezen." },
    ],
    checkTitle: "Controleer het zelf: kijk waar de ruimte mee praat",
    checkBody: "Zet een ruimte op een netwerk waarop je kunt meekijken. Je ziet dat de ruimte contact maakt met Zoom, met Google, met je dashboard, en met GitHub als ze naar een update zoekt. Naar ons gaat er niets, want er is niets waar het heen zou kunnen.",
    howTitle: "Zo werkt het",
    how: [
      { title: "Reserveer de ruimte", body: "Nodig de ruimte in Google Agenda uit voor een vergadering, net als elke andere gast. Of loop ernaartoe en reserveer op het deurbord." },
      { title: "Druk op Join now", body: "Op het tafelscherm staan de reserveringen van vandaag. Eén druk op de knop, vanaf tien minuten voor de vergadering, en het gesprek opent op de tv." },
      { title: "Bedien de vergadering vanaf de tafel", body: "Dempen, de camera uitzetten, een hand opsteken, zien wie er is, de camera draaien, de tv harder zetten. Druk op Leave (verlaten) en de ruimte is weer vrij." },
    ],
    partsTitle: "Waar een ruimte uit bestaat",
    parts: {
      device: {
        title: "Het apparaat van de ruimte",
        body: "Een Raspberry Pi achter de tv. Tussen vergaderingen toont hij een screensaver, en zodra iemand deelneemt de vergadering. Hij regelt ook de tv, de camera en het geluid.",
        alt: "De tv tussen vergaderingen: de naam van de ruimte, de tijd en de volgende vergadering, die over 6 minuten begint.",
      },
      table: {
        title: "Het tafelscherm",
        body: "Een aanraakscherm, een tablet of een willekeurige browser. De reserveringen van vandaag, Join now en de bediening van de vergadering. Alle instellingen staan hier ook, achter een pincode.",
        alt: "Het tafelscherm tijdens een Zoom-vergadering: Mute, Turn camera off, Raise hand, Reactions, de bediening van de camera, het volume van de luidspreker en een rode knop Leave.",
      },
      sign: {
        title: "Het deurbord",
        body: "Groen als de ruimte vrij is, oranje tien minuten voor een reservering, rood zolang de ruimte in gebruik is. Reserveren kan ter plekke.",
        alt: "Het deurbord terwijl de ruimte in gebruik is: een rode balk langs de zijkant, een rood label In use en de reserveringen van vandaag.",
      },
      dashboard: {
        title: "Het dashboard",
        body: "Alle ruimtes in één oogopslag, op een eigen kleine computer. Welke ruimtes online zijn, welke in een vergadering zitten, en de tokens waarmee je een nieuwe ruimte toevoegt.",
      },
    },
    featuresTitle: "Wat het doet",
    features: [
      { title: "Zoom, op de ondersteunde manier", body: "Croom neemt deel via de Meeting SDK van Zoom zelf, niet via een vermomde browser. Dempen, camera, reacties, ondertiteling, galerijweergave, deelnemers, chat en de bediening voor de host, allemaal vanaf de tafel." },
      { title: "Google Meet, onder eigen naam", body: "Elke ruimte neemt deel als een eigen Google Workspace-gebruiker, dus Meet laat de ruimte binnen. Ondertiteling, indeling, hand opsteken, deelnemers en hostacties vanaf de tafel." },
      { title: "Reserveer bij de deur", body: "Use now, Book, Cancel en End now staan op de schermen van de ruimte zelf en komen in de Google-agenda van de ruimte. De ruimte onthoudt haar dag, ook als Google onbereikbaar is." },
      { title: "De tv hoort bij de ruimte", body: "Croom vindt LG- en Samsung-tv's op het netwerk, zet de tv aan voor een vergadering, en geeft de tafel een volledige afstandsbediening en een touchpad." },
      { title: "Een camera waar iedereen op past", body: "Draaien, kantelen en zoomen vanaf de tafel, drie voorkeurstanden, live beeld en Frame people (iedereen in beeld). Voor camera's die je kunt besturen, zoals de Logitech MeetUp." },
      { title: "Instellingen zonder terminal", body: "Sleutels, controles, logboeken, wifi en het aanmelden bij Google staan op het tafelscherm, achter een pincode. Niemand heeft SSH nodig om een ruimte te beheren." },
      { title: "Updates die zichzelf terugdraaien", body: "Een ruimte werk je bij vanaf de tafel. Komt ze daarna niet goed terug, dan keert ze vanzelf terug naar de vorige versie. Bij een wijziging van de wifi gaat het net zo." },
      { title: "Een laptop is welkom", body: "Voor een gesprek via Teams of Webex leent Laptop mode de camera en de tv van de ruimte uit aan een laptop op tafel, en houdt de ruimte intussen bezet in de agenda." },
    ],
    worksTitle: "Wat vandaag werkt, en wat niet",
    works: {
      colWhat: "Wat",
      colStatus: "Vandaag",
      colNote: "Goed om te weten",
      status: { works: "Werkt", condition: "Werkt, onder een voorwaarde", notYet: "Nog niet" },
      /** Eight rows, in the order of WORKS_STATUS (lib/works.ts). A row with nothing to add has no note. */
      rows: [
        { name: "Zoom-vergaderingen op je eigen account" },
        { name: "Zoom-vergaderingen die door een ander account worden gehost", note: "Je Meeting SDK-app moet door de beoordeling van Zoom komen. Nog niet geverifieerd met een echte vergadering die door een extern account wordt gehost." },
        { name: "Google Meet", note: "Vereist Google Workspace, met één gebruiker per ruimte." },
        { name: "Reserveren via Google Agenda", note: "Vereist Google Workspace." },
        { name: "Bediening van LG- en Samsung-tv's", note: "Tot nu toe getest met nagebootste tv's." },
        { name: "Microsoft Teams en Webex", note: "Gebruik Laptop mode." },
        { name: "Microsoft 365-agenda" },
        { name: "HTTPS op de pagina's van de ruimte", note: "Houd ruimtes op een netwerk dat je vertrouwt." },
      ],
      closing: "Eerlijk is eerlijk: Croom is jong. Deze tabel wordt bijgewerkt als er iets verandert, in beide richtingen.",
    },
    faqTitle: "Veelgestelde vragen",
    faq: [
      { q: "Is Croom echt gratis?", a: "Ja. De software is gratis en open source, onder de Apache 2.0-licentie. Je betaalt voor de hardware: een Raspberry Pi, een camera en de schermen die je kiest. Er is geen account, geen abonnement en geen betaalde versie." },
      { q: "Aan welke vergaderingen kan een ruimte deelnemen?", a: "Vandaag aan Zoom en Google Meet. Microsoft Teams en Webex worden nog niet ondersteund; daarvoor geeft Laptop mode de camera en de tv van de ruimte aan een laptop op tafel." },
      { q: "Heb ik Google Workspace nodig?", a: "Voor de agenda en voor Google Meet wel: de ruimte heeft een eigen agenda en een eigen Workspace-gebruiker. Een ruimte zonder agenda neemt nog steeds deel aan elke Zoom-vergadering, met een ingetypte ID of een geplakte link." },
      { q: "Luistert de ruimte mee, of neemt ze iets op?", a: "Nee. De camera en de microfoon worden gebruikt door de vergadering, op de eigen pagina van de vergadering, en door niets anders. Croom neemt niets op, schrijft niets uit en stuurt niets ergens heen." },
      { q: "Is het veilig om dit op mijn kantoornetwerk te zetten?", a: "De pagina's van de ruimte staan open voor iedereen op hetzelfde netwerk, zodat een tafelscherm en een deurbord zonder aanmelden werken. Settings (de instellingen) zit achter een pincode. De pagina's gebruiken voorlopig gewoon HTTP. Zet ruimtes op een netwerk dat je vertrouwt, zoals je met een printer zou doen." },
      { q: "Kan ik de tv en de camera gebruiken die ik al heb?", a: "Ja. Elk HDMI-scherm toont de vergadering en elke USB-camera met microfoon neemt eraan deel. Voor de bediening van de tv heb je een smart-tv van LG of Samsung nodig, en voor het kaderen met de camera een camera die je kunt besturen." },
      { q: "Wat als er iets stukgaat?", a: "Een ruimte die na een wijziging niet meer start, zet vanzelf de laatste werkende instellingen terug, en een update waarna de ruimte niet goed terugkomt, wordt teruggedraaid. In de handleiding van elk apparaat staat een tabel voor het oplossen van problemen." },
      { q: "Wie maakt Croom?", a: "Croom is een opensourceproject dat in Frankrijk is gestart door Amir Moradi en voortbouwt op PiMeet van Peter Mansour. Het meeste van wat een ruimte vandaag kan, is gebouwd door Ben, die Croom in echte vergaderruimtes gebruikt." },
    ],
    guidesTitle: "Handleidingen",
    guidesLead: "Elk onderdeel van een ruimte heeft een eigen handleiding, geschreven voor iemand die het voor het eerst doet.",
    guidesAll: "Alle handleidingen",
    originTitle: "Gestart in Frankrijk, in het openbaar gebouwd",
    originBody: "Croom begon als een manier om geen vergaderruimtes meer te huren van de bedrijven die de vergaderingen verkopen. Het wordt gebouwd door de mensen die het gebruiken, en alles staat in één openbare repository.",
    originBy: "Gestart door",
    supportTitle: "Help het beter te maken",
    supportBody: "Heb je Croom geprobeerd op een tv, een camera of een paneel dat wij nog niet hebben getest? Vertel ons hoe het ging. Bugmeldingen, ervaringen met hardware en pull requests maken het inrichten van de volgende ruimte makkelijker.",
    supportIssue: "Een issue openen",
    supportContributing: "Lees de gids voor bijdragers",
    cta: "Een ruimte inrichten",
    backHome: "Terug naar de startpagina",
  },
  hardware: {
    title: "Hardware voor een Croom-ruimte",
    lead: "Croom is software. De ruimte bestaat uit onderdelen die je zelf koopt, en de meeste kun je vervangen door iets wat je al hebt.",
    tableTitle: "De referentieruimte",
    tableLead: "Dit is de ruimte waarop Croom wordt gebouwd en getest. In de laatste kolom staat wat op elke plek nog meer werkt.",
    colPart: "Onderdeel",
    colReference: "De referentieruimte gebruikt",
    colOther: "Wat nog meer werkt",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Apparaat van de ruimte",
        reference: "Een Raspberry Pi 5, of een Raspberry Pi 4 met 4 GB geheugen, met Raspberry Pi OS 64-bit met desktop (Bookworm of Trixie).",
        other: "Een 64-bit-pc met Ubuntu 22.04 of 24.04. Het installatieprogramma accepteert die ook.",
      },
      {
        part: "Camera, microfoon en luidspreker",
        reference: "Een Logitech MeetUp. De camerabediening van Croom is daarop gebouwd.",
        other: "Elke USB-camera en speakerphone neemt deel aan vergaderingen. Voor draaien, kantelen, zoomen en Frame people heb je een camera nodig die je kunt besturen.",
      },
      {
        part: "Tv",
        reference: "Een smart-tv met LG webOS of Samsung Tizen, zodat je vanaf de tafel de tv kunt aanzetten, de ingang kunt wisselen en het volume kunt regelen.",
        other: "Elk HDMI-scherm toont de vergadering. Je kunt het alleen niet vanaf de tafel bedienen.",
      },
      {
        part: "Tafelscherm",
        reference: "Een tweede Raspberry Pi met een aanraakscherm van 10,1 inch.",
        other: "Elke tablet of laptop met een browser.",
      },
      {
        part: "Deurbord",
        reference: "Een SMT1019-wandpaneel met PoE en Android 14, waarop de Door Sign-app draait. De ledbalk licht op in de kleur van de status.",
        other: "Elk klein scherm met een browser. De ledbalk zit alleen op het wandpaneel.",
      },
      {
        part: "Dashboard",
        reference: "Een aparte Raspberry Pi 4 of 5 met 4 GB geheugen of meer.",
        other: "Elke 64-bit-computer waarop Docker draait. Voor één ruimte heb je geen dashboard nodig.",
      },
      {
        part: "Laptop mode",
        reference: "Een ATEN US234 USB-switch en een relais dat op het apparaat van de ruimte is aangesloten.",
        other: "Laat het weg als elk gesprek in de ruimte via Zoom of Google Meet loopt.",
      },
    ],
    costTitle: "Wat het kost",
    costParas: [
      "De software kost niets. Er is geen licentie per ruimte, per maand of per gebruiker, en geen betaalde versie.",
      "Je betaalt voor de hardware, één keer. Voor een eerste ruimte is dat een Raspberry Pi met voeding en geheugenkaart, een camera met microfoon, en een luidspreker als de camera er geen heeft. De tv heb je waarschijnlijk al.",
      "Een tafelscherm, een deurbord en een dashboard voegen elk een apparaat toe. Geen van de drie is nodig om te beginnen: een tablet of een laptop op hetzelfde netwerk kan het tafelscherm zijn.",
      "Eerlijk is eerlijk: we noemen hier geen prijzen. Ze veranderen van maand tot maand en van land tot land. Tel de onderdelen die je nog nodig hebt bij elkaar op waar je ze gewoonlijk koopt.",
    ],
    minTitle: "Het minimum",
    minLead: "De kleinste ruimte die aan een vergadering deelneemt, bestaat uit vier dingen.",
    minItems: [
      "Een Raspberry Pi 4 met 4 GB geheugen.",
      "Een willekeurige USB-camera met microfoon.",
      "Een willekeurig HDMI-scherm.",
      "Een browser voor de tafel: een tablet of een laptop op hetzelfde netwerk.",
    ],
    minNote: "Hiermee neemt een ruimte deel aan vergaderingen in Zoom en Google Meet. De bediening van de tv, het kaderen met de camera en het deurbord komen met de onderdelen uit de tabel hierboven.",
  },
  why: {
    title: "Waarom Croom bestaat",
    lead: "Een vergaderruimte hoort voor elke vergadering te werken, op hardware die van jou is.",
    sections: [
      {
        title: "Een ruimte hoort niet van één platform te zijn",
        paras: [
          "De meeste systemen voor vergaderruimtes worden verkocht door de bedrijven die de vergaderingen verkopen. Ze kosten duizenden per ruimte, en daarna elke maand een licentie. En ze binden de ruimte aan één platform: stuurt een gast een link van een andere dienst, dan kan de ruimte die niet openen.",
          "Wij vinden dat de omgekeerde wereld. De ruimte is van jou. Ze hoort deel te nemen aan de vergadering waarvoor je bent uitgenodigd.",
        ],
      },
      {
        title: "Een Raspberry Pi is genoeg",
        paras: [
          "Deelnemen aan een videovergadering is geen zwaar werk. Een Raspberry Pi achter de tv kan het aan. Voeg een camera met microfoon toe en een browser op tafel, en je hebt een ruimte. Jij kiest elk onderdeel, en je kunt elk onderdeel vervangen.",
          "Croom neemt vandaag deel aan Zoom en Google Meet. Voor een gesprek via een andere dienst leent Laptop mode de camera en de tv van de ruimte uit aan een laptop op tafel.",
        ],
      },
      {
        title: "Open, zodat je het kunt lezen en repareren",
        paras: [
          "In een vergaderruimte hangen een camera en een microfoon. Je hoort te kunnen lezen wat de software erachter doet. Elke regel van Croom is openbaar, onder de Apache 2.0-licentie. Er is geen Croom-cloud en geen account. De ruimte praat met Zoom, met Google en met je eigen dashboard, en je kunt meekijken terwijl ze dat doet.",
          "Past iets niet bij jouw ruimte, dan kun je het aanpassen, of het vragen aan iemand die dat kan. Niemand hoeft op een leverancier te wachten.",
        ],
      },
      {
        title: "Eerlijk is eerlijk: het is jong",
        paras: [
          "Croom neemt nog niet deel aan Microsoft Teams of Webex. De pagina's van de ruimte gebruiken gewoon HTTP, dus ruimtes horen op een netwerk dat je vertrouwt. De bediening van de tv is getest met nagebootste tv's, nog niet met echte toestellen. Op de startpagina staat een tabel met wat werkt en wat niet, en die wordt in beide richtingen bijgewerkt.",
        ],
      },
      {
        title: "Waar het vandaan komt",
        paras: [
          "Croom is voortgekomen uit PiMeet, van Peter Mansour, dat als eerste liet zien dat een Raspberry Pi een vergaderruimte kan aansturen. Amir Moradi startte Croom in Frankrijk, om geen vergaderruimtes meer te huren van de bedrijven die de vergaderingen verkopen.",
          "Het meeste van wat een ruimte vandaag kan, is gebouwd door Ben, terwijl hij Croom in echte vergaderruimtes gebruikte: het tafelscherm, het deurbord, de bediening van de tv, het reserveren, en instellingen die zichzelf bijwerken en terugdraaien. Het wordt gebouwd door de mensen die het gebruiken. Richt een ruimte in, en je bent een van hen.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy en beveiliging",
    updated: "Bijgewerkt op 28 november 2026",
    lead: "Deze website bewaart niets over jou. Achter een Croom-ruimte zit geen cloud. Hier lees je wat elk van beide doet, en wat je moet weten voordat je een ruimte op je netwerk zet.",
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
          "Er zijn geen Croom-servers, er is geen account en er is geen telemetrie. Een ruimte meldt nooit iets aan ons. Ze praat met:",
        ],
        items: [
          "Zoom, om deel te nemen aan Zoom-vergaderingen.",
          "Google, voor de agenda van de ruimte en voor Google Meet.",
          "Je eigen dashboard, als je er een hebt draaien.",
          "GitHub, om naar een nieuwere versie van Croom te zoeken.",
          "De openbare feed van ESPN, alleen als je op het deurbord de uitslagen van American football aanzet. Die staan standaard uit.",
        ],
      },
      {
        title: "Camera en microfoon",
        paras: [
          "De camera en de microfoon worden gebruikt door de vergadering, op de eigen pagina van de vergadering, en door niets anders. Croom neemt niets op, schrijft niets uit en stuurt niets ergens heen.",
          "Op het SMT1019-wandpaneel kan de Door Sign-app zich gedragen als een camera voor UniFi Protect. Dat staat standaard uit, en het blijft uit totdat jij het aanzet.",
        ],
      },
      {
        title: "Op je netwerk",
        paras: [
          "De pagina's van de ruimte staan open voor iedereen op hetzelfde netwerk. Dat is zo ontworpen: een tafelscherm en een deurbord werken zonder aanmelden.",
          "Het betekent ook dat iedereen die het apparaat van de ruimte op poort 8080 kan bereiken, een vergadering kan bedienen, en de titel, de link en de deelnemers ervan kan lezen. Alleen Settings (de instellingen) zit achter een pincode, van 4 tot 8 cijfers.",
          "De apparaten gebruiken voorlopig gewoon HTTP. HTTPS op de apparaten is nog niet gebouwd. Zet ruimtes op een netwerk dat je vertrouwt, zoals je met een printer zou doen.",
        ],
      },
      {
        title: "Sleutels",
        paras: [
          "De sleutel van de agenda, de Zoom-sleutels en de koppelsleutel van de tv blijven op het apparaat van de ruimte, en alleen de eigen gebruiker van de ruimte kan ze lezen. Ze worden niet naar ons gestuurd, want er is niets om ze naartoe te sturen.",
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
    lead: "Richt stap voor stap een ruimte in: de Raspberry Pi, de agenda, Zoom, Google Meet, het deurbord, de tv en het dashboard.",
    read: "Lees de handleiding",
    faqTitle: "Veelgestelde vragen",
    related: "Lees ook",
    cta: "Haal Croom op GitHub",
    ctaNote: "Gratis en open source. Geen account, en niets te betalen per ruimte.",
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
    startedBy: "Gestart in Frankrijk door",
    builtOn: "Gebouwd op",
    by: "van",
    roomSoftware: "Software van de ruimte door",
    icons: "Pictogrammen",
    typeface: "Lettertype",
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
