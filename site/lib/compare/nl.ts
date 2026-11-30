import type { Comparison } from "./types";

// Vergelijkingen in het Nederlands (Nederland en Vlaanderen), overal "je".
// Alleen platte tekst: geen links, geen HTML, geen markdown.
// Vergelijkende reclame: elke bewering over een ander product komt van de eigen
// openbare pagina's van die aanbieder (veld `sources`), gelezen op de datum in
// `checked`. Prijzen veranderen en verschillen per regio, dus er worden er geen
// genoemd: alleen het soort kosten dat de pagina van de aanbieder vermeldt.
// Elke bewering over Croom komt uit de eigen documentatie van het product.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

// Cellen en antwoorden over Croom die op meerdere pagina's letterlijk terugkomen.
const C = {
  what: "Opensourcesoftware (Apache License 2.0) die je installeert op een Raspberry Pi of een pc achter de tv.",
  fee: "Geen licentie, geen Croom-account, geen kosten.",
  hardware: "Een Raspberry Pi 4 (4 GB) of Pi 5, of een pc, waarvan de installatie alleen in containers is geverifieerd. Een willekeurige USB-camera en speakerphone, een willekeurig HDMI-scherm.",
  zoom: "Deelname via de Meeting SDK van Zoom. Vergaderingen op je eigen Zoom-account werken. Voor vergaderingen die door een ander account worden gehost, moet je eigen Meeting SDK-app zijn goedgekeurd in de beoordeling van Zoom.",
  meet: "De ruimte neemt deel terwijl ze is aangemeld als haar eigen Google Workspace-gebruiker, met dempen, camera, ondertiteling, indeling, chat en hostacties vanaf de tafel.",
  laptop: "Niet ondersteund. In plaats daarvan leent Laptop mode de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel.",
  calendar: "Google Agenda of een ruimtepostvak van Microsoft 365, met reserveren vanaf de schermen van de ruimte. De route via Microsoft 365 is alleen getest met een nabootsing.",
  management: "Een dashboard dat je zelf host. De pagina's van de ruimte staan zonder aanmelden open voor iedereen op het lokale netwerk; alleen Settings (de instellingen) zit achter een pincode. Ze antwoorden over gewoon HTTP en over HTTPS met de eigen certificaatautoriteit van de ruimte, die je elk scherm moet laten vertrouwen.",
  support: "Geen. Een jong communityproject zonder ondersteuning van een leverancier, zonder certificering en zonder garantie. Het project heeft het zelf nog niet op echte hardware geverifieerd.",
  accounts: "Geen Croom-servers, geen account en geen telemetrie. De ruimte praat met Zoom, Google, je eigen dashboard en GitHub, en met een Jitsi Meet-server als je er een opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte).",
  accountsShort: "Geen Croom-servers, geen account en geen telemetrie. De ruimte praat met Zoom, Google, je eigen dashboard en GitHub, en met een Jitsi Meet-server als je er een opgeeft.",
  platforms: "Zoom, Google Meet, en Jitsi Meet op een server die je opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte), en Microsoft Teams via Azure Communication Services, dat je zelf instelt (alleen getest met een nabootsing).",
  ownLaptop: "Laptop mode, via een USB-switch en een relais op het apparaat van de ruimte. Het blokkeert de agenda van de ruimte voor die tijd.",
  tableAndDoor: "Een tafelscherm en een deurbord die door het apparaat van de ruimte worden aangeboden, op een tweede Pi, een tablet of een wandpaneel.",
  certifiedAnswer: "Nee. Croom is een onafhankelijk opensourceproject. Het neemt deel aan Zoom via de Meeting SDK van Zoom en aan Google Meet als aangemelde Google Workspace-gebruiker, zonder enige certificering van een van beide bedrijven.",
  teamsAnswer: "Alleen via Azure Communication Services, dat je organisatie zelf inricht en betaalt: de ruimte neemt dan deel als externe deelnemer, wanneer de organisatie van de vergadering gasten toelaat. Dit is getest met een nabootsing en nooit geprobeerd in een echte Teams-vergadering. Anders Laptop mode leent de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel voor die gesprekken.",
  teams: "Deelname als externe deelnemer via Azure Communication Services, dat je organisatie zelf inricht en betaalt, wanneer de organisatie van de vergadering gasten toelaat. Getest met een nabootsing, nooit in een echte Teams-vergadering. Voor de rest Laptop mode leent de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel.",
  teamsAndWebex: "Webex: niet ondersteund. Teams: deelname als externe deelnemer via Azure Communication Services, dat je organisatie zelf inricht en betaalt, wanneer de organisatie van de vergadering gasten toelaat; getest met een nabootsing, nooit in een echte Teams-vergadering. Voor de rest Laptop mode leent de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel.",
};

export const COMPARISONS_NL: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom of Zoom Rooms: neem je een licentie voor Zoom Rooms of bouw je de ruimte op een Raspberry Pi?",
    metaTitle: "Croom of Zoom Rooms: opensource-alternatief vergeleken",
    description:
      "Zoom Rooms: licentie per ruimte, voor Zoom, Teams, Meet en Webex. Croom: gratis, op een Raspberry Pi, voor Zoom en Meet. Een eerlijke vergelijking.",
    intro:
      "Zoom Rooms is de eigen software van Zoom voor vergaderruimtes. Je neemt een licentie per ruimte, en de software draait op Zoom Rooms-appliances of op een Windows- of Mac-computer. Croom is gratis opensourcesoftware die van een Raspberry Pi een ruimtesysteem voor Zoom en Google Meet maakt. Ze beantwoorden dezelfde behoefte op een heel andere schaal.",
    verdict:
      "Draait je organisatie op Zoom en wil je een commercieel product met gecertificeerde hardware dat ook vergaderingen in Teams, Google Meet en Webex bereikt, dan is Zoom Rooms de veiligere keuze. Croom past bij een klein team op Google Workspace dat er geen moeite mee heeft om software op een Raspberry Pi te installeren en geen licentie per ruimte wil. Croom is een jong project zonder ondersteuning van een leverancier, en voor Zoom-vergaderingen die door andere accounts worden gehost, moet je eigen Meeting SDK-app eerst door Zoom zijn goedgekeurd.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "De ruimtesoftware van Zoom, die draait op een Zoom Rooms-appliance of op een Windows- of Mac-computer, met een controller.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een Zoom Rooms-licentie voor elke ruimte, maandelijks of jaarlijks gefactureerd. Zoom biedt een proefperiode van 30 dagen aan.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "Een Zoom Rooms-appliance, een iPad, of een computer met macOS of Windows. Zoom vermeldt gecertificeerde hardware die is getest met grote leveranciers.",
      },
      {
        criterion: "Zoom-vergaderingen",
        croom: C.zoom,
        other: "De eigen ruimtesoftware van Zoom. De installatiegids noemt een Zoom Rooms-licentie, een ondersteund apparaat en een beheerdersrol als vereisten.",
        edge: "other",
      },
      {
        criterion: "Google Meet-vergaderingen",
        croom: C.meet,
        other: "Deelname via de interoperabiliteitsinstelling van Zoom. Volgens het artikel van Zoom werkt dit met één camera, microfoon en luidspreker, alleen op het eerste scherm.",
      },
      {
        criterion: "Vergaderingen in Microsoft Teams en Webex",
        croom: C.teamsAndWebex,
        other: "Het Zoom Rooms-abonnement vermeldt deelname aan vergaderingen in Teams en Webex. Het artikel over functies noemt SIP en telefoon voor beide, en de webclient voor Teams.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Microsoft 365, Exchange, Google Agenda en Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Deurbord en reserveren",
        croom: "Een pagina voor het deurbord met Use now en Book op het bord zelf, en reserveren vanaf het tafelscherm.",
        other: "Planningsschermen, waarvan het Rooms-abonnement een onbeperkt aantal vermeldt, plus het reserveren van werkplekken en een kioskmodus.",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "Centraal beheer van ruimtes in de webportal van Zoom, voor beheerders met een rol die Zoom Rooms omvat, met bewaking op afstand, updates en analyses.",
        edge: "other",
      },
      {
        criterion: "Certificering en ondersteuning",
        croom: C.support,
        other: "Een commercieel product van Zoom met een programma voor gecertificeerde hardware.",
        edge: "other",
      },
      {
        criterion: "Accounts en servers",
        croom: C.accounts,
        other: "Ruimtes worden toegevoegd en beheerd in de webportal van Zoom, onder je Zoom-account.",
      },
    ],
    chooseOther: [
      "Je vergaderingen worden vaak gehost door andere organisaties, in Zoom, Teams of Webex, en de ruimte moet eraan deelnemen vanuit de agenda-uitnodiging.",
      "De agenda's van je ruimtes staan in Microsoft 365 of Exchange. Croom leest een ruimtepostvak van Microsoft 365 en reserveert erin, maar dat is nog niet met een echt postvak geprobeerd.",
      "Je wilt gecertificeerde hardware, een leverancier achter het product en centraal beheer voor veel ruimtes.",
      "Je beveiligingsbeleid staat geen bediening van ruimtes toe die zonder aanmelden wordt aangeboden, of vereist certificaten van een autoriteit die je organisatie beheert.",
      "Niemand in het team wil software op een Raspberry Pi installeren en onderhouden.",
    ],
    chooseCroom: [
      "Je werkt met Google Workspace en je vergaderingen vinden plaats in Google Meet of op je eigen Zoom-account.",
      "Je wilt geen licentie per ruimte en geen account bij een leverancier voor het ruimtesysteem.",
      "Je wilt de software die je ruimte aanstuurt kunnen lezen en aanpassen. Ze valt onder de Apache License 2.0.",
      "Je wilt een tafelscherm, een deurbord en een screensaver op de tv uit één klein systeem, op hardware die je zelf kiest.",
      "Je ruimtes staan op een netwerk dat je vertrouwt, en iemand in het team vindt dit soort werk leuk.",
    ],
    faq: [
      {
        q: "Is een Croom-ruimte een Zoom Room?",
        a: "Nee. Croom neemt deel aan Zoom-vergaderingen via de Meeting SDK van Zoom. Het is geen Zoom Rooms-software, het gebruikt geen Zoom Rooms-licentie en het is niet gecertificeerd door Zoom.",
      },
      {
        q: "Kan Croom deelnemen aan een Zoom-vergadering die door een ander bedrijf wordt gehost?",
        a: "Niet zonder meer. Vergaderingen op je eigen Zoom-account werken. Voor vergaderingen die door een ander account worden gehost, heeft je organisatie een eigen Meeting SDK-app nodig die is goedgekeurd in de beoordeling van Zoom (de app hoeft niet in de openbare lijst te staan), een gratis Zoom-gebruiker per ruimte en een Server-to-Server-app. Die route is nog niet geverifieerd met een echte vergadering die extern wordt gehost.",
      },
      {
        q: "Heeft Zoom Rooms voor elke ruimte een licentie nodig?",
        a: "Volgens de installatiegids van Zoom moet je account Zoom Rooms-licenties of een gratis proefperiode van 30 dagen bevatten om een volledige Zoom Room in te richten. De productpagina toont het abonnement als gefactureerd per ruimte, maandelijks of jaarlijks.",
      },
      {
        q: "Kan Zoom Rooms op een Raspberry Pi draaien?",
        a: "De pagina's met vereisten van Zoom raden Windows 11, macOS 12 of later, of op Android gebaseerde appliances aan voor de computer van de ruimte. De pagina's die wij hebben gelezen, noemen de Raspberry Pi niet. Croom is ervoor gebouwd.",
      },
    ],
    sources: [
      { label: "Productpagina en abonnement van Zoom Rooms", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Zoom Support: aan de slag met Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Zoom Support: systeemvereisten voor Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Zoom Support: functies van Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Zoom Support: vanuit een Zoom Room deelnemen aan een vergadering van een andere aanbieder",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Zoom Support: interoperabiliteit van Zoom Rooms met Google Meet",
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
    title: "Croom of Google Meet hardware: heb je een Meet hardware-licentie nodig om Google Meet op de tv van de ruimte te zetten?",
    metaTitle: "Croom of Google Meet hardware: een eerlijke vergelijking",
    description:
      "Google Meet hardware vraagt een partnerapparaat en een jaarlicentie per apparaat. Croom draait gratis op een Raspberry Pi. Beide vereisen Google Workspace.",
    intro:
      "Google Meet hardware is het ruimtesysteem van Google: apparaten van partners als Asus, Logitech, Neat en HP Poly, elk met een Meet hardware-licentie. Croom is gratis opensourcesoftware die Google Meet en Zoom vanaf een Raspberry Pi op een tv zet. Beide zijn bedoeld voor organisaties op Google Workspace.",
    verdict:
      "Google Meet hardware is de eigen manier van Google om Meet in een ruimte te gebruiken. Het wordt beheerd vanuit de Google Beheerdersconsole, en het neemt ook deel aan vergaderingen in Zoom, Webex en Teams. Croom doet het zonder de apparaatlicentie en de partnerhardware, maar het is een jong project dat je zelf installeert en onderhoudt, zonder ondersteuning van een leverancier. Heb je meer dan een handvol ruimtes, of niemand om ervoor te zorgen, dan past Meet hardware beter.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "Apparaten voor vergaderruimtes van de hardwarepartners van Google waarop Google Meet draait, elk met een licentie van Google.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een Meet hardware-licentie voor elk apparaat, verkocht voor een termijn van één jaar, boven op het Google Workspace-abonnement.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "Met Google Meet compatibele apparaten van de partners die Google noemt: Asus, Logitech, Neat en HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Nodig voor Google Meet en voor het reserveren: een Google Workspace-gebruiker voor elke ruimte, en een resource-agenda.",
        other: "Vereist. Licenties worden toegewezen en apparaten worden beheerd in de Google Beheerdersconsole.",
      },
      {
        criterion: "Hoe de ruimte deelneemt aan Google Meet",
        croom: "Aangemeld als de eigen Google Workspace-gebruiker van de ruimte, vanuit een blijvend browserprofiel, na een eenmalige aanmelding.",
        other: "Als een ingeschreven Meet hardware-apparaat, waaraan in de Beheerdersconsole een agenda is toegewezen.",
      },
      {
        criterion: "Zoom-vergaderingen",
        croom: C.zoom,
        other: "Ingebouwde interoperabiliteit, standaard ingeschakeld, zonder extra kosten. Ondertiteling, het versturen van chatberichten en twee schermen worden bij deze gesprekken niet ondersteund.",
        edge: "other",
      },
      {
        criterion: "Vergaderingen in Microsoft Teams en Webex",
        croom: C.teamsAndWebex,
        other: "Ingebouwde interoperabiliteit voor Webex en Teams, standaard ingeschakeld. Presenteren via HDMI staat vermeld als niet ondersteund bij Teams-gesprekken.",
        edge: "other",
      },
      {
        criterion: "Agenda en reserveren",
        croom: "Google Agenda. De ruimte reserveert, annuleert en beëindigt vergaderingen vanaf haar schermen en bewaart een lokale kopie voor als Google onbereikbaar is.",
        other: "Google Agenda. Aan elk apparaat wordt een agenda toegewezen, en mensen plannen vergaderingen en nemen eraan deel via Agenda.",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "Apparaten worden ingeschreven, van een licentie voorzien en beheerd vanuit de Google Beheerdersconsole.",
        edge: "other",
      },
      {
        criterion: "Certificering en ondersteuning",
        croom: C.support,
        other: "Een commercieel Google Workspace-product, op apparaten van de hardwarepartners die Google noemt.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Je wilt het eigen ruimteproduct van Google, ingeschreven en beheerd in de Google Beheerdersconsole.",
      "De ruimte moet deelnemen aan vergaderingen in Teams of Webex, of aan Zoom-vergaderingen die door andere organisaties worden gehost.",
      "Je hebt veel ruimtes en wilt één console voor allemaal.",
      "Je beveiligingsbeleid staat geen bediening van ruimtes toe die zonder aanmelden wordt aangeboden, of vereist certificaten van een autoriteit die je organisatie beheert.",
      "Je koopt liever een kant-en-klaar apparaat dan dat je er zelf een samenstelt en onderhoudt.",
    ],
    chooseCroom: [
      "Je hebt een paar ruimtes en wilt geen jaarlicentie voor elk apparaat.",
      "Je wilt een Raspberry Pi en een USB-camera en speakerphone gebruiken die je al hebt of vrij kunt kiezen.",
      "Je wilt dat de ruimte vergaderingen reserveert, annuleert en beëindigt vanaf een tafelscherm en een deurbord, met een lokale kopie van de agenda.",
      "Je vergadert ook op je eigen Zoom-account en wilt dat dezelfde ruimte aan beide deelneemt.",
      "Je wilt opensourcesoftware zonder account bij een leverancier, en je bent bereid er zelf voor te zorgen.",
    ],
    faq: [
      {
        q: "Heeft Google Meet hardware een licentie nodig?",
        a: "Ja. Volgens de helppagina's van Google moet je voor elk apparaat een Meet hardware-licentie kopen en toewijzen, worden licenties verkocht voor een termijn van één jaar, en zijn ze vereist boven op je Google Workspace-abonnement.",
      },
      {
        q: "Kan Meet hardware deelnemen aan vergaderingen in Zoom of Teams?",
        a: "Volgens de helppagina's van Google kunnen Meet hardware-apparaten zonder extra kosten deelnemen aan gesprekken in Webex, Zoom en Microsoft Teams, en is dit standaard ingeschakeld. Ze noemen functies die bij die gesprekken niet worden ondersteund, zoals ondertiteling en het versturen van chatberichten.",
      },
      {
        q: "Werkt Croom zonder Google Workspace?",
        a: "Deels. Een ruimte neemt deel aan Zoom met de sleutels van een Zoom Meeting SDK-app, en ze kan een ruimteagenda van Microsoft 365 lezen en erin reserveren, al is dat alleen getest met een nabootsing. Ze neemt ook deel aan Jitsi Meet op een server die je opgeeft, en daarvoor is geen Google-account nodig (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte). Voor deelnemen aan Google Meet is Google nodig: een Google Workspace-gebruiker voor elke ruimte.",
      },
      {
        q: "Is Croom een officieel Google Meet-apparaat?",
        a: "Nee. Croom is een onafhankelijk opensourceproject. Het is geen Meet hardware, het is niet gecertificeerd door Google, en het heeft geen ondersteuning van een leverancier en geen garantie.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Google Workspace Help: inleiding tot Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Google Workspace Help: Meet hardware-licenties kopen",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Google Workspace Help: veelgestelde vragen over de interoperabiliteit van Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Google Workspace Help: Meet hardware laten deelnemen aan videovergaderdiensten van andere aanbieders",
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
    title: "Croom of Microsoft Teams Rooms: kan een opensource-ruimtesysteem een Teams Room vervangen?",
    metaTitle: "Croom of Microsoft Teams Rooms: een eerlijke vergelijking",
    description:
      "Teams Rooms: gecertificeerde apparaten met een licentie, voor Teams, Zoom, Webex en Meet. Croom is gratis; Teams alleen getest met een nabootsing.",
    intro:
      "Microsoft Teams Rooms is het ruimtesysteem van Microsoft voor Teams-vergaderingen. Het draait op gecertificeerde Windows- of Android-apparaten met een Teams Rooms-licentie. Croom is gratis opensourcesoftware voor een Raspberry Pi die deelneemt aan Zoom en Google Meet. Het korte antwoord: vergader je in Teams, dan kan Croom vandaag geen Teams Room vervangen.",
    verdict:
      "Voor een organisatie op Microsoft 365 is Teams Rooms het juiste gereedschap. Het neemt systeemeigen deel aan Teams-vergaderingen, leest de ruimteagenda's van Exchange, en kan als gast deelnemen aan vergaderingen in Zoom, Webex en Google Meet. Croom neemt aan Teams alleen deel als externe deelnemer via Azure Communication Services, nog nooit in een echte vergadering, en zijn Microsoft 365-agenda, het lezen van een ruimtepostvak en het reserveren erin, is nog niet met een echte tenant geprobeerd. Croom is alleen zinvol waar de organisatie op Google Workspace draait, vergadert in Zoom of Meet, en bereid is om zelf een jong opensourceproject te onderhouden.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "De ruimtesoftware van Microsoft voor Teams, op een Windows-rekenmodule met een aanraakconsole, een Android-apparaat of een Surface Hub.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Elk gedeeld vergaderapparaat heeft een Teams Rooms-licentie nodig. Basic is er zonder extra kosten bij een gecertificeerd systeem, voor maximaal 25 ruimtes. Pro is een betaalde licentie per ruimte, die per jaar wordt betaald.",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "Gecertificeerde Teams Rooms-systemen en randapparatuur van de apparaatpartners van Microsoft. Microsoft publiceert de lijst.",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.teams,
        other: "Systeemeigen: deelnemen met één aanraking, deelnemen op basis van nabijheid en deelnemen met een vergader-ID.",
        edge: "other",
      },
      {
        criterion: "Zoom-vergaderingen",
        croom: C.zoom,
        other: "Direct Guest Join met Basic of Pro, tot 720p op één scherm, of deelname via SIP met Pro en een betaald SIP-belplan.",
      },
      {
        criterion: "Google Meet-vergaderingen",
        croom: C.meet,
        other: "Direct Guest Join vanuit de agenda of met een vergader-ID, of deelname via SIP met Pro en een betaald SIP-belplan.",
      },
      {
        criterion: "Webex-vergaderingen",
        croom: "Niet ondersteund.",
        other: "Direct Guest Join vanuit de agenda, of deelname via SIP met Pro en een betaald SIP-belplan.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Een ruimtepostvak van Exchange Online op het resourceaccount van de ruimte. Exchange Server vereist een hybride configuratie.",
      },
      {
        criterion: "Beheer en beveiliging",
        croom: C.management,
        other: "Het Teams-beheercentrum en de Pro Management Portal. Secure boot en Assigned Access bij beide licenties; configuratie op afstand, analyses en Conditional Access bij Pro.",
        edge: "other",
      },
      {
        criterion: "Certificering en ondersteuning",
        croom: C.support,
        other: "Het Teams Devices Certification Program van Microsoft omvat het ontwerp en de prestaties van hardware, waaronder beveiliging, audio- en videokwaliteit.",
        edge: "other",
      },
      {
        criterion: "Accounts en servers",
        croom: C.accounts,
        other: "Het apparaat meldt zich met zijn resourceaccount aan bij Microsoft 365 en heeft netwerktoegang tot de diensten van Microsoft nodig.",
      },
    ],
    chooseOther: [
      "Je organisatie vergadert in Microsoft Teams. Croom neemt aan Teams-vergaderingen alleen deel als externe deelnemer, via een dienst die je zelf inricht, en is nog nooit in een echte geprobeerd.",
      "De agenda's van je ruimtes staan in Exchange of Microsoft 365. Croom leest een ruimtepostvak van Microsoft 365 en reserveert erin, maar dat is nog niet met een echt postvak geprobeerd.",
      "Je wilt gecertificeerde hardware en centraal beheer, met Conditional Access en apparaatanalyses bij de Pro-licentie.",
      "Je hebt maximaal 25 ruimtes en de Basic-licentie dekt wat je nodig hebt, zonder extra licentiekosten.",
      "De ruimte moet ook deelnemen aan Webex-vergaderingen, of aan Zoom-vergaderingen die door andere organisaties worden gehost.",
    ],
    chooseCroom: [
      "Je organisatie draait op Google Workspace en vergadert in Google Meet of op je eigen Zoom-account.",
      "Teams-uitnodigingen zijn zeldzaam, en het is voor die gevallen aanvaardbaar om via Laptop mode een laptop op de ruimte aan te sluiten.",
      "Je wilt een Raspberry Pi en een USB-camera en speakerphone gebruiken die je zelf kiest, zonder licentie voor de ruimte.",
      "Je wilt opensourcesoftware die je kunt lezen en aanpassen, en je bent bereid die zelf te onderhouden.",
    ],
    faq: [
      {
        q: "Kan Croom deelnemen aan een Microsoft Teams-vergadering?",
        a: "Alleen via Azure Communication Services, dat je organisatie zelf inricht en betaalt: de ruimte neemt dan deel als externe deelnemer, wanneer de organisatie van de vergadering gasten toelaat. Dit is getest met een nabootsing en nooit geprobeerd in een echte Teams-vergadering. Anders Laptop mode leent de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel, en blokkeert de agenda van de ruimte voor die tijd.",
      },
      {
        q: "Is Teams Rooms Basic gratis?",
        a: "Volgens Microsoft biedt Teams Rooms Basic de kernfuncties voor vergaderen zonder extra kosten aan organisaties die een gecertificeerd Teams Rooms-systeem kopen, en kunnen er maximaal 25 Basic-licenties worden toegewezen. Daarboven, of voor de Pro-functies, is een Teams Rooms Pro-licentie nodig.",
      },
      {
        q: "Kan een Teams Room deelnemen aan vergaderingen in Zoom of Google Meet?",
        a: "Ja, volgens de documentatie van Microsoft. Direct Guest Join dekt Webex, Zoom en Google Meet, met beperkingen zoals 720p-video, één scherm en geen delen van inhoud via HDMI. Een SIP-route is beschikbaar met de Pro-licentie en een betaald SIP-belplan.",
      },
      {
        q: "Werkt Croom met Microsoft 365-agenda's?",
        a: "Deels. Een ruimte kan een ruimtepostvak van Microsoft 365 lezen: ze toont de reserveringen en neemt deel aan die met een link van Zoom of Google Meet. Ze reserveert in die agenda vanaf haar eigen schermen wanneer ze in het postvak mag schrijven. Aan een reservering met alleen een Teams-link neemt de ruimte deel wanneer ze deelneemt aan Teams; anders wordt ze wel getoond, maar neemt de ruimte er niet aan deel. Dit is alleen getest met een nabootsing, nog niet met een echte tenant.",
      },
    ],
    sources: [
      {
        label: "Productpagina van Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: licenties voor Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: vergaderingen van andere aanbieders op Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: gecertificeerde systemen en randapparatuur voor Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: resourceaccounts voor Teams Rooms maken en configureren",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: je omgeving voorbereiden op Teams Rooms",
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
    title: "Croom of Cisco Room Kit: is een ruimte op een Raspberry Pi een realistisch alternatief voor de samenwerkingsapparaten van Cisco?",
    metaTitle: "Croom of Cisco Room Kit: opensource-ruimte vergeleken",
    description:
      "Cisco Room Kit draait RoomOS en neemt deel aan Webex, Teams, Zoom en Google Meet. Croom is gratis software voor een Raspberry Pi, voor Zoom en Meet.",
    intro:
      "Cisco Room Kit-apparaten zijn ruimtesystemen die speciaal voor dat doel zijn gebouwd: een codec, een camera en een aanraakcontroller, met RoomOS van Cisco en beheerd vanuit Control Hub. Croom is gratis opensourcesoftware die een eenvoudigere ruimte bouwt met een Raspberry Pi en een USB-camera. Ze zijn bedoeld voor heel verschillende ruimtes.",
    verdict:
      "De apparaten van Cisco zijn de keuze voor grotere ruimtes, gemengde platforms en IT-teams die centraal beheer, versleutelde beheertoegang en een garantie nodig hebben. Croom dekt een kleine ruimte op Google Workspace die vergadert in Zoom of Google Meet, voor de kosten van de onderdelen en je eigen tijd. Croom neemt niet deel aan Webex, neemt aan Teams alleen deel via een dienst die je zelf inricht en heeft dat nooit in een echte vergadering geprobeerd, heeft geen ondersteuning van een leverancier, en is een jong project.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "Hardware en software samen: kits met een codec, een camera en een Room Navigator-aanraakcontroller, met Cisco RoomOS.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een aankoop van hardware. De datasheets van Cisco vermelden sommige softwareopties als apart te bestellen, en voor de aangemelde modus van Zoom is een Zoom Rooms-abonnement nodig.",
      },
      {
        criterion: "Hardware",
        croom: "Een Raspberry Pi 4 (4 GB) of Pi 5, of een pc, waarvan de installatie alleen in containers is geverifieerd. Een willekeurige USB-camera en speakerphone. Gebouwd op de Logitech MeetUp.",
        other: "De eigen codecs, camera's en controllers van Cisco. De datasheet van de Room Kit EQ beschrijft een camera met meerdere lenzen en een rekeneenheid voor grote ruimtes.",
      },
      {
        criterion: "Webex-vergaderingen",
        croom: C.laptop,
        other: "Systeemeigen, met end-to-endversleuteling voor gesprekken en vergaderingen in Webex, zoals vermeld in de datasheets.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.teams,
        other: "Deelname via WebRTC of de video-integratie van Cisco (CVI), zodra die in Control Hub is ingeschakeld. Op sommige modellen kan Microsoft Teams Rooms zelf draaien.",
        edge: "other",
      },
      {
        criterion: "Zoom-vergaderingen",
        croom: C.zoom,
        other: "Vier manieren, volgens de helppagina's van Cisco: SIP, de Conference Room Connector van Zoom, gastmodus, of aangemelde modus met een Zoom Rooms-abonnement, op ondersteunde modellen.",
        edge: "other",
      },
      {
        criterion: "Google Meet-vergaderingen",
        croom: C.meet,
        other: "Deelname via WebRTC, zodra dat in Control Hub is ingeschakeld. Deelnemen met één knop vereist de Hybrid Calendar van Cisco met Google of Microsoft 365.",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Google Agenda, Microsoft Exchange of Office 365, via de Hybrid Calendar van Cisco.",
        edge: "other",
      },
      {
        criterion: "Waar het zich registreert",
        croom: "Nergens. Geen Croom-servers, geen account en geen telemetrie. De ruimte praat met Zoom, Google, je eigen dashboard en GitHub, en met een Jitsi Meet-server als je er een opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte).",
        other: "Bij de Webex-cloud, of op locatie bij Cisco Unified Communications Manager.",
      },
      {
        criterion: "Beheer en beveiliging",
        croom: C.management,
        other: "Control Hub voor inrichting, bewaking en analyses. Beheer via HTTPS en SSH, en versleutelde media, volgens de datasheets.",
        edge: "other",
      },
      {
        criterion: "Garantie en ondersteuning",
        croom: C.support,
        other: "Een beperkte garantie van één jaar op de kits waarvan wij de datasheets hebben gelezen, en Cisco Support.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Je vergadert in Webex of Microsoft Teams. Croom neemt niet deel aan Webex, en zijn deelname aan Teams is nooit in een echte vergadering geprobeerd.",
      "Je richt een grote ruimte in en wilt camera's, audio en een controller die als één systeem zijn ontworpen.",
      "IT eist versleutelde beheertoegang en centraal beheer van elke ruimte.",
      "Je hebt een garantie en de supportorganisatie van een leverancier achter de ruimte nodig.",
      "Je wilt de mogelijkheid om apparaten op locatie te registreren in plaats van in een cloud.",
    ],
    chooseCroom: [
      "Je hebt een kleine ruimte en een klein budget, en een Raspberry Pi met een USB-camera en speakerphone is genoeg.",
      "Je organisatie draait op Google Workspace en vergadert in Google Meet of op je eigen Zoom-account.",
      "Je wilt opensourcesoftware zonder licentiekosten en zonder account bij een leverancier.",
      "Je ruimtes staan op een netwerk dat je vertrouwt, en iemand in het team kan het systeem installeren en onderhouden.",
    ],
    faq: [
      {
        q: "Kan Croom deelnemen aan Webex-vergaderingen?",
        a: "Nee. Webex wordt niet ondersteund. Laptop mode leent de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel, zodat iemand het Webex-gesprek vanaf de eigen computer kan voeren.",
      },
      {
        q: "Hebben Cisco Room Kit-apparaten de Webex-cloud nodig?",
        a: "Niet per se. Volgens de datasheet van de Cisco Room Kit EQ kan het apparaat zich op locatie of in de Webex-cloud registreren, en de datasheet vermeldt systeemeigen registratie bij Cisco Unified Communications Manager.",
      },
      {
        q: "Kan een ruimteapparaat van Cisco deelnemen aan vergaderingen in Zoom en Google Meet?",
        a: "Ja, volgens de helppagina's van Cisco. Deelname aan Google Meet verloopt via WebRTC, zodra dat in Control Hub is ingeschakeld. Aan Zoom kan worden deelgenomen via SIP, via de Conference Room Connector van Zoom, of in gastmodus of aangemelde modus op ondersteunde modellen.",
      },
      {
        q: "Is een Croom-ruimte even veilig als een Cisco-apparaat?",
        a: "Nee. De datasheets van Cisco vermelden beheer via HTTPS en SSH en versleutelde media. De pagina's van een Croom-ruimte staan zonder aanmelden open op het lokale netwerk, met alleen Settings (de instellingen) achter een pincode, dus iedereen die het apparaat kan bereiken, kan een vergadering bedienen. Croom biedt ze ook over HTTPS aan, met een certificaat van de eigen autoriteit van de ruimte, die je elk scherm moet laten vertrouwen, en dat is niet op echte apparaten geprobeerd. Zet Croom-ruimtes op een netwerk dat je vertrouwt.",
      },
    ],
    sources: [
      {
        label: "Cisco: samenwerkingsapparaten",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Datasheet van de Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Datasheet van de Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Webex Help: WebRTC en CVI inschakelen om vanaf Board, Desk en Room Series deel te nemen aan een Microsoft Teams-vergadering",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Webex Help: WebRTC inschakelen om op Board, Desk en Room Series deel te nemen aan Google Meet-vergaderingen",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Webex Help: Zoom-vergaderingen inschakelen op Board, Desk en Room Series",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Webex Help: inleiding tot Zoom Rooms op Cisco-apparaten",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Webex Help: Cisco-apparaten voor videosamenwerking met Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Webex Help: gedeelde apparaten en services toevoegen aan een werkruimte",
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
    title: "Croom of Neat: koop je een Neat Bar of bouw je de ruimte zelf?",
    metaTitle: "Croom of Neat Bar: een apparaat kopen of zelf bouwen?",
    description:
      "Neat-apparaten draaien Zoom Rooms, Teams Rooms of Google Meet met de licentie van dat platform. Croom is gratis, op een Raspberry Pi. Eerlijk vergeleken.",
    intro:
      "Neat maakt apparaten voor vergaderruimtes, zoals de Neat Bar, die zijn gecertificeerd voor Zoom, Microsoft Teams en Google Meet. Croom is gratis opensourcesoftware die een ruimte bouwt met een Raspberry Pi en een USB-camera die je zelf kiest. Het ene is een kant-en-klaar apparaat; het andere is een project dat je zelf draaiende houdt.",
    verdict:
      "Een Neat-apparaat is de eenvoudigere route als je een kant-en-klaar product met garantie wilt waarop de eigen ruimtesoftware van je platform draait, ook die van Microsoft Teams. Croom heeft geen licentiekosten en laat je elk onderdeel kiezen, maar je stelt het zelf samen en onderhoudt het zelf, en het neemt alleen deel aan Zoom, Google Meet, Jitsi Meet op een server die je opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte), en Teams via een dienst die je zelf inricht (alleen getest met een nabootsing). Croom is een jong project zonder ondersteuning van een leverancier, dus het past bij teams die graag sleutelen, niet bij teams die willen vergeten dat de ruimte bestaat.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "Hardware: videobars, boards en aanraakcontrollers waarop de ruimtesoftware van een vergaderplatform draait.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een aankoop van hardware, plus de licentie van het platform: een Zoom Rooms-licentie, Teams Rooms Basic of Pro, of een Google Meet hardware-licentie. Voor Neat Open is geen betaald abonnement nodig.",
      },
      {
        criterion: "Hardware",
        croom: "Onderdelen die je zelf kiest: een Raspberry Pi 4 (4 GB) of Pi 5, of een pc, waarvan de installatie alleen in containers is geverifieerd. Een willekeurige USB-camera en speakerphone, een willekeurig HDMI-scherm.",
        other: "De eigen apparaten van Neat. De Neat Bar wordt beschreven als een apparaat voor vergaderruimtes van kleine tot middelgrote omvang.",
      },
      {
        criterion: "Vergaderplatforms",
        croom: "Zoom, Google Meet, en Jitsi Meet op een server die je opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte), en Microsoft Teams via Azure Communication Services, dat je zelf instelt (alleen getest met een nabootsing).",
        other: "Gecertificeerd voor Google Meet, Microsoft Teams en Zoom, plus Neat Open voor gebruik zonder één vast videoplatform.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.teams,
        other: "De pagina van de Neat Bar vermeldt Microsoft Teams Rooms op Android als systeemeigen platform.",
        edge: "other",
      },
      {
        criterion: "Je eigen laptop gebruiken",
        croom: "Laptop mode, via een USB-switch en een relais op het apparaat van de ruimte. Het blokkeert de agenda van de ruimte voor die tijd.",
        other: "Een BYOD-modus via USB, en Neat Open, waarmee iemand de vergadering vanaf een laptop kan voeren met de camera en het geluid van het apparaat.",
      },
      {
        criterion: "Tafelcontroller en deurscherm",
        croom: "Een tafelscherm en een deurbord die door het apparaat van de ruimte worden aangeboden, op een tweede Pi, een tablet of een wandpaneel.",
        other: "Neat Pad, een speciale aanraakcontroller die ook dienstdoet als scherm dat de beschikbaarheid van de ruimte toont.",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "Neat Pulse, een beheerdienst in de cloud: automatische updates, bediening op afstand en auditlogboeken in het gratis Starter-abonnement; eenmalige aanmelding (single sign-on) en API-toegang in betaalde abonnementen.",
        edge: "other",
      },
      {
        criterion: "Garantie en ondersteuning",
        croom: C.support,
        other: "Op de pagina van de Neat Bar staat een garantie van één jaar bij aankoop vermeld. Betaalde Neat Pulse-abonnementen voegen ondersteuning met voorrang toe en, bij Pro, een verlengde garantie en vervanging van hardware vooraf.",
        edge: "other",
      },
      {
        criterion: "Accounts en servers",
        croom: C.accountsShort,
        other: "Neat Open wordt geconfigureerd via Neat Pulse. Apparaten voor Zoom, Teams en Google Meet gebruiken de licentie en de beheertools van dat platform.",
      },
    ],
    chooseOther: [
      "Je wilt een kant-en-klaar apparaat met garantie in plaats van een set losse onderdelen.",
      "Je organisatie vergadert in Microsoft Teams en wil een Teams Rooms-apparaat.",
      "Je wilt de eigen gecertificeerde ruimtesoftware van je platform, met de bijbehorende beheertools.",
      "Je wilt beheer in de cloud met auditlogboeken, en eenmalige aanmelding (single sign-on) in een betaald abonnement.",
      "Niemand in het team heeft tijd om een ruimtesysteem samen te stellen, te installeren en te onderhouden.",
    ],
    chooseCroom: [
      "Je wilt je eigen onderdelen kiezen en hergebruiken: een Raspberry Pi, een USB-camera en speakerphone, de tv die al aan de muur hangt.",
      "Je wilt geen ruimtelicentie van welk platform ook en geen account bij een leverancier voor het ruimtesysteem.",
      "Je organisatie draait op Google Workspace en vergadert in Google Meet of op je eigen Zoom-account.",
      "Je wilt opensourcesoftware die je kunt lezen en aanpassen.",
      "Je ruimtes staan op een netwerk dat je vertrouwt, en je aanvaardt een jong project zonder ondersteuning van een leverancier.",
    ],
    faq: [
      {
        q: "Heeft een Neat Bar een abonnement nodig?",
        a: "Volgens de pagina's van Neat vereisen de apparaten een licentie van het vergaderplatform, die je apart koopt bij Zoom of Microsoft, of een Google Meet hardware-licentie voor Google Meet. Neat Pulse Starter is gratis, en volgens Neat is voor Neat Open geen betaald abonnement nodig.",
      },
      {
        q: "Is Croom gecertificeerd voor Zoom of Google Meet?",
        a: "Nee. Croom is een onafhankelijk opensourceproject. Het neemt deel aan Zoom via de Meeting SDK van Zoom en aan Google Meet als aangemelde Google Workspace-gebruiker, zonder enige certificering van een van beide bedrijven.",
      },
      {
        q: "Hoe wordt Croom geïnstalleerd?",
        a: "Vanuit een terminal op de computer van de ruimte: één opdracht, en dan een herstart. De tv toont daarna het adres van de pagina van de ruimte, en de rest doe je vanaf een telefoon of het tafelscherm, achter een pincode. Klinkt een terminal onbekend, dan is een kant-en-klaar apparaat de betere route.",
      },
      {
        q: "Kan Croom deelnemen aan Microsoft Teams-vergaderingen, zoals een Neat-apparaat met Teams Rooms?",
        a: C.teamsAnswer,
      },
    ],
    sources: [
      { label: "Neat: startpagina en assortiment apparaten", url: "https://neat.no/" },
      { label: "Productpagina van de Neat Bar", url: "https://neat.no/bar/" },
      { label: "Abonnementen van Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "Licentiegids van Neat voor vaste platforms",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat voor Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Neat Support: overzicht van Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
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
    title: "Croom of Logitech Rally Bar: koop je een videobar of bouw je de ruimte op een Raspberry Pi?",
    metaTitle: "Croom of Logitech Rally Bar: videobar of Raspberry Pi?",
    description:
      "Logitech Rally Bar-videobars zijn gecertificeerd voor Microsoft Teams, Zoom en Google Meet. Croom is gratis software voor een Raspberry Pi, voor Zoom en Meet.",
    intro:
      "De Rally Bar-familie van Logitech is een reeks alles-in-één-videobars: de Rally Bar Huddle voor huddle rooms en kleine ruimtes, de Rally Bar en de Rally Bar 2 voor middelgrote tot grote ruimtes. Logitech noemt CollabOS het besturingssysteem dat zijn apparaten verenigt. Croom is gratis opensourcesoftware die een ruimte bouwt met een Raspberry Pi en een USB-camera en speakerphone die je zelf kiest.",
    verdict:
      "Een Rally Bar is de eenvoudigere route als je één kant-en-klaar apparaat wilt, met de camera, de microfoons en de luidsprekers ingebouwd, dat is gecertificeerd voor Microsoft Teams, Zoom en Google Meet en dat wordt geleverd met twee jaar garantie en beheer in de cloud. Croom heeft geen licentiekosten en draait op onderdelen die je zelf kiest, maar je installeert en onderhoudt het zelf, en het neemt alleen deel aan Zoom, Google Meet, Jitsi Meet op een server die je opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte), en Teams via een dienst die je zelf inricht (alleen getest met een nabootsing). Croom is een jong project zonder ondersteuning van een leverancier, dus het past bij teams die graag sleutelen, niet bij teams die willen vergeten dat de ruimte bestaat.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "Hardware: alles-in-één-videobars met een camera, microfoons en luidsprekers. Logitech noemt CollabOS het besturingssysteem dat zijn apparaten verenigt.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een aankoop van hardware. Volgens Logitech is een platformlicentie vereist wanneer de Rally Bar Huddle wordt ingericht met Microsoft Teams Rooms, Zoom Rooms of Google Meet, en is er in BYOD-modus geen nodig.",
      },
      {
        criterion: "Hardware",
        croom: "Een Raspberry Pi 4 (4 GB) of Pi 5, of een pc, waarvan de installatie alleen in containers is geverifieerd. Een willekeurige USB-camera en speakerphone. Gebouwd op de Logitech MeetUp.",
        other: "De eigen bars van Logitech: de Rally Bar Huddle voor huddle rooms en kleine ruimtes, de Rally Bar en de Rally Bar 2 voor middelgrote tot grote ruimtes.",
      },
      {
        criterion: "Vergaderplatforms",
        croom: C.platforms,
        other: "Volgens de pagina van de Rally Bar 2 is hij gecertificeerd voor gebruik met Microsoft Teams, Zoom en Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.teams,
        other: "De pagina van de Rally Bar 2 noemt Microsoft Teams Rooms als een van zijn platforms. De bar wordt ingericht als een ruimtesysteem op basis van een pc of op basis van Android.",
        edge: "other",
      },
      {
        criterion: "Je eigen laptop gebruiken",
        croom: C.ownLaptop,
        other: "Een BYOD-modus op de Rally Bar 2. De Rally Bar Huddle wordt aangesloten op een pc van de ruimte of op een laptop, als camera, microfoon en luidspreker daarvan.",
      },
      {
        criterion: "Tafelcontroller en deurscherm",
        croom: C.tableAndDoor,
        other: "Tap IP, een aanraakcontroller, en Tap Scheduler, een planningspaneel met gekleurde ledlampjes die de beschikbaarheid van een afstand laten zien.",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "Logitech Sync, een cloudplatform. Bewaking, instellingen en updates zitten in het plan dat bij de aankoop is inbegrepen; voor toegang op afstand tot het scherm van het apparaat en voor meldingen per e-mail is een betaald serviceplan nodig.",
        edge: "other",
      },
      {
        criterion: "Garantie en ondersteuning",
        croom: C.support,
        other: "Standaard twee jaar garantie en ondersteuning van de helpdesk tijdens kantooruren. Het serviceplan Select, betaald per ruimte en per jaar, voegt ondersteuning 24 uur per dag en 7 dagen per week toe, en waar mogelijk vervanging op de volgende werkdag.",
        edge: "other",
      },
      {
        criterion: "Accounts en servers",
        croom: C.accountsShort,
        other: "Apparaten worden beheerd vanuit Logitech Sync, een cloudplatform. Volgens Logitech heeft een Rally Bar Huddle die is ingericht met Teams Rooms, Zoom Rooms of Google Meet ook de licentie van dat platform nodig.",
      },
    ],
    chooseOther: [
      "Je wilt één kant-en-klaar apparaat met de camera, de microfoons en de luidsprekers ingebouwd, in plaats van een set losse onderdelen.",
      "Je organisatie vergadert in Microsoft Teams en wil een Teams Rooms-apparaat.",
      "Je wilt de eigen gecertificeerde ruimtesoftware van je platform, op hardware met twee jaar garantie.",
      "Je wilt beheer in de cloud, en een betaald serviceplan met ondersteuning de klok rond.",
      "Je beveiligingsbeleid staat geen bediening van ruimtes toe die zonder aanmelden wordt aangeboden, of vereist certificaten van een autoriteit die je organisatie beheert.",
    ],
    chooseCroom: [
      "Je hebt al een USB-camera en speakerphone, zoals een Logitech MeetUp, en wilt er een Raspberry Pi achter zetten.",
      "Je wilt geen ruimtelicentie van welk platform ook en geen account bij een leverancier voor het ruimtesysteem.",
      "Je organisatie draait op Google Workspace en vergadert in Google Meet of op je eigen Zoom-account.",
      "Je wilt opensourcesoftware die je kunt lezen en aanpassen.",
      "Je ruimtes staan op een netwerk dat je vertrouwt, en je aanvaardt een jong project zonder ondersteuning van een leverancier.",
    ],
    faq: [
      {
        q: "Heeft een Logitech Rally Bar een licentie nodig?",
        a: "Volgens de pagina van Logitech over de Rally Bar Huddle is een platformlicentie vereist wanneer de bar wordt geconfigureerd met een videovergaderdienst van een andere aanbieder, zoals Microsoft Teams Rooms, Zoom Rooms of Google Meet, en is er in BYOD-modus geen extra licentie vereist. Het basisplan van Logitech Sync is bij de aankoop inbegrepen.",
      },
      {
        q: "Kan Croom een camera van Logitech gebruiken?",
        a: "Ja, via USB. Croom is gebouwd op de Logitech MeetUp, en elke USB-camera en speakerphone neemt deel aan vergaderingen. Croom draait niet op een Rally Bar: het draait op een Raspberry Pi of een pc naast de camera. Een Rally Bar als USB-camera is nog niet met Croom geprobeerd.",
      },
      {
        q: "Wat is CollabOS?",
        a: "Logitech noemt CollabOS het besturingssysteem dat zijn apparaten verenigt. Volgens de pagina erover verenigt CollabOS video, audio, aanraakpanelen en sensoren, en heten het kaderen en de ruisonderdrukking ervan RightSight 2 en RightSound 2. Croom heeft niets wat daaraan gelijk is: de camera kader je met presets vanaf het tafelscherm, en het automatisch kaderen van Croom is alleen getest met nabootsingen.",
      },
      {
        q: "Kan Croom deelnemen aan Microsoft Teams-vergaderingen, zoals een Rally Bar met Teams Rooms?",
        a: C.teamsAnswer,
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
    title: "Croom of Poly Studio X: is een ruimte op een Raspberry Pi een redelijk alternatief voor de videobars van HP?",
    metaTitle: "Croom of Poly Studio X: opensource-ruimte vergeleken",
    description:
      "HP Poly Studio X-videobars hebben apps voor Teams, Zoom en Google Meet ingebouwd, met de licentie van die aanbieder. Croom is gratis, voor Zoom en Meet.",
    intro:
      "Poly Studio X is de familie alles-in-één-videobars van HP: de Studio X32 voor kleine ruimtes, de X52 voor middelgrote ruimtes en de X72 voor grote ruimtes, elk met een camera, microfoons, luidsprekers en video-apps ingebouwd. Croom is gratis opensourcesoftware die een ruimte bouwt met een Raspberry Pi en een USB-camera en speakerphone die je zelf kiest.",
    verdict:
      "Een Poly Studio X-bar is de betere keuze als je een kant-en-klaar apparaat wilt dat is gecertificeerd voor Microsoft Teams, Zoom en Google Meet, met beheer in de cloud en de ondersteuningsplannen van een leverancier erachter. Croom heeft geen licentiekosten en draait op onderdelen die je zelf kiest, maar je installeert en onderhoudt het zelf, en het neemt alleen deel aan Zoom, Google Meet, Jitsi Meet op een server die je opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte), en Teams via een dienst die je zelf inricht (alleen getest met een nabootsing). Croom is een jong project zonder ondersteuning van een leverancier, en voor Zoom-vergaderingen die door andere accounts worden gehost, moet je eigen Meeting SDK-app eerst door Zoom zijn goedgekeurd.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "Hardware: alles-in-één-videobars van HP, onder de naam Poly, met een camera, microfoons, luidsprekers en video-apps ingebouwd.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een aankoop van hardware. Volgens de gids van HP zijn voor een modus van een aanbieder, zoals Teams Rooms, Zoom Rooms of Google Meet, een account en een licentie nodig volgens de vereisten van die aanbieder.",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "De eigen bars van HP: de Studio X32 voor huddle rooms of kleine ruimtes, de X52 voor middelgrote ruimtes en de X72 voor grote ruimtes, met een TC8- of TC10-aanraakcontroller.",
      },
      {
        criterion: "Vergaderplatforms",
        croom: C.platforms,
        other: "De pagina van elke bar vermeldt hem als gecertificeerd voor Microsoft Teams, Zoom en Google Meet. De gids van HP noemt ook Dialpad, GoToRoom, RingCentral Rooms en Tencent, niet allemaal op elk systeem.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.teams,
        other: "Microsoft Teams Rooms is een van de modi van aanbieders in de gids van HP.",
        edge: "other",
      },
      {
        criterion: "Gesprekken via SIP en H.323",
        croom: "Niet ondersteund.",
        other: "Poly Video Mode, de standaard, biedt videovergaderen op basis van standaarden, via SIP en H.323.",
        edge: "other",
      },
      {
        criterion: "Je eigen laptop gebruiken",
        croom: C.ownLaptop,
        other: "Poly Device Mode: een laptop die via USB is aangesloten, gebruikt de bar als externe camera, microfoon en luidspreker.",
      },
      {
        criterion: "Tafelcontroller en deurscherm",
        croom: C.tableAndDoor,
        other: "De TC10-aanraakcontroller. Gekoppeld aan een videosysteem bedient hij de ruimte; los, buiten een ruimte, draait hij Zoom Rooms Scheduler of een Microsoft Teams-paneel.",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "HP Poly Lens, een clouddienst: inventaris, bewaking, probleemoplossing en software-updates voor HP Poly-apparaten vanaf één plek, met eenmalige aanmelding (single sign-on).",
        edge: "other",
      },
      {
        criterion: "Garantie en ondersteuning",
        croom: C.support,
        other: "HP verkoopt HP Poly+-ondersteuning, met technische ondersteuning 24 uur per dag en 7 dagen per week en vervanging van hardware vooraf. De pagina's die wij hebben gelezen, vermelden geen garantieduur.",
        edge: "other",
      },
      {
        criterion: "Accounts en servers",
        croom: C.accountsShort,
        other: "Systemen registreren zich bij HP Poly Lens in de cloud. Voor Google Meet wordt het systeem volgens de gids van HP geregistreerd in de beheerportal van Google Workspace.",
      },
    ],
    chooseOther: [
      "Je wilt een kant-en-klare videobar op maat van de ruimte, in plaats van een set losse onderdelen.",
      "Je organisatie vergadert in Microsoft Teams, of de ruimte moet via SIP of H.323 kunnen bellen.",
      "Je wilt de eigen gecertificeerde ruimtesoftware van je platform, met de bijbehorende beheertools.",
      "Je wilt beheer in de cloud van elk apparaat, en een ondersteuningsplan van een leverancier met vervanging van hardware.",
      "Niemand in het team heeft tijd om een ruimtesysteem samen te stellen, te installeren en te onderhouden.",
    ],
    chooseCroom: [
      "Je hebt een kleine ruimte, en een Raspberry Pi met een USB-camera en speakerphone is genoeg.",
      "Je organisatie draait op Google Workspace en vergadert in Google Meet of op je eigen Zoom-account.",
      "Je wilt geen ruimtelicentie van welk platform ook en geen account bij een leverancier voor het ruimtesysteem.",
      "Je wilt opensourcesoftware die je kunt lezen en aanpassen, en je bent bereid die zelf te onderhouden.",
    ],
    faq: [
      {
        q: "Heeft een Poly Studio X een licentie nodig?",
        a: "Volgens de gids van HP voor Poly Partner Mode moet je, om het systeem te gebruiken in een modus van een andere aanbieder, zoals Teams Rooms, Zoom Rooms of Google Meet, een account en een licentie hebben volgens de vereisten van die aanbieder. Voor Google Meet heb je volgens de gids een Google Workspace-account met Google Meet-licenties nodig. Standaard staat het systeem in Poly Video Mode.",
      },
      {
        q: "Kan een Poly Studio X deelnemen aan Zoom, Teams en Google Meet?",
        a: "De pagina van elke Studio X vermeldt de bar als gecertificeerd voor Microsoft Teams, Zoom en Google Meet, en volgens de pagina van de Studio X32 zijn de video-apps uit de cloud ingebouwd, zonder dat een pc of een aparte gateway nodig is. De gids van HP beschrijft dat je bij de installatie één aanbieder kiest en die later wijzigt in de webinterface van het systeem, waarna het systeem herstart.",
      },
      {
        q: "Is Croom gecertificeerd voor Zoom of Google Meet?",
        a: C.certifiedAnswer,
      },
      {
        q: "Kan Croom via SIP of H.323 bellen?",
        a: "Nee. Croom neemt alleen deel aan vergaderingen in Zoom en Google Meet, en aan Jitsi Meet op een server die je opgeeft (de deelname aan Jitsi Meet is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte), en aan Microsoft Teams via Azure Communication Services, dat je zelf instelt (alleen getest met een nabootsing). Voor elk ander gesprek leent Laptop mode de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel, in ruimtes die de bijbehorende USB-switch hebben.",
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
    title: "Croom of Yealink MeetingBar: een gecertificeerde bar voor Teams of Zoom, of een opensource-ruimte die je zelf bouwt?",
    metaTitle: "Croom of Yealink MeetingBar: een eerlijke vergelijking",
    description:
      "Yealink MeetingBars zijn videobars op Android, gecertificeerd voor Microsoft Teams en Zoom. Croom is gratis software voor een Raspberry Pi: Zoom en Google Meet.",
    intro:
      "De MeetingBar van Yealink is een familie alles-in-één-videobars op basis van Android: de MeetingBar A40 voor kleine ruimtes en de A50 voor middelgrote tot grote ruimtes, verkocht als apparaten voor Microsoft Teams Rooms op Android, en de A40 ook als Zoom Rooms-appliance. Croom is gratis opensourcesoftware die een ruimte bouwt met een Raspberry Pi en een USB-camera en speakerphone die je zelf kiest.",
    verdict:
      "Een MeetingBar is de betere keuze als je organisatie vergadert in Microsoft Teams, of een kant-en-klaar, gecertificeerd Zoom Rooms-apparaat wil met twee jaar garantie op de hardware. Croom past bij een klein team op Google Workspace dat vergadert in Google Meet of op zijn eigen Zoom-account: de pagina's van de MeetingBar die wij hebben gelezen, noemen Microsoft Teams en Zoom als platforms, en vermelden Google Meet niet. Croom is een jong project zonder ondersteuning van een leverancier, en je installeert en onderhoudt het zelf.",
    table: [
      {
        criterion: "Wat het is",
        croom: C.what,
        other: "Hardware: alles-in-één-videobars op basis van Android 13, verkocht als apparaten voor Microsoft Teams Rooms op Android of als Zoom Rooms-appliances.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een aankoop van hardware. Volgens de instructiepagina van Yealink vereisen zowel Zoom Rooms als Microsoft Teams Rooms licenties voor het betreffende platform.",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "De eigen bars van Yealink: de MeetingBar A40 voor kleine ruimtes en de A50 voor middelgrote tot grote ruimtes, met de CTP25-aanraakconsole.",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.teams,
        other: "De A40 en de A50 worden verkocht als apparaten voor Microsoft Teams Rooms op Android. Volgens Yealink zijn de A40 en de bijbehorende CTP25-console gecertificeerd voor Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom-vergaderingen",
        croom: C.zoom,
        other: "De MeetingBar A40 wordt ook verkocht als Zoom Rooms-appliance, en volgens Yealink is hij gecertificeerd voor Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet-vergaderingen",
        croom: C.meet,
        other: "De pagina's van de MeetingBar die wij hebben gelezen, vermelden Google Meet niet. Voor een andere vergaderapp is het antwoord van Yealink de BYOD-modus: een laptop voert het gesprek, met de bar als camera en audio.",
      },
      {
        criterion: "Gesprekken via SIP en H.323",
        croom: "Niet ondersteund.",
        other: "General Mode voert en ontvangt gesprekken via SIP en H.323. Yealink vermeldt die modus voor de MeetingBar A10, A30 en A40 en de MeetingBoard-serie.",
        edge: "other",
      },
      {
        criterion: "Je eigen laptop gebruiken",
        croom: C.ownLaptop,
        other: "Bekabelde BYOD-modus: een laptop aan een USB-C-kabel gebruikt de bar als camera, microfoon en luidspreker.",
      },
      {
        criterion: "Tafelcontroller en deurscherm",
        croom: C.tableAndDoor,
        other: "De CTP25-aanraakconsole, op tafel of aan de wand. In de productlijst van Yealink staat ook de RoomPanel E2, een planningspaneel voor vergaderruimtes.",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "Yealink Management Cloud Service, of de eigen console van het platform, zoals het Teams-beheercentrum: firmware-updates in bulk, alarmen per e-mail en geplande taken.",
        edge: "other",
      },
      {
        criterion: "Garantie en ondersteuning",
        croom: C.support,
        other: "Standaard twee jaar garantie op de hardware, volgens de PrimeCare-pagina van Yealink voor zijn ruimtesystemen voor Teams en Zoom. PrimeCare, dat in sommige regio's door gecertificeerde partners wordt doorverkocht, voegt ondersteuning met voorrang en vervanging op de volgende werkdag toe.",
        edge: "other",
      },
      {
        criterion: "Accounts en servers",
        croom: C.accounts,
        other: "Yealink Management Cloud Service draait op Microsoft Azure. Een bar die is ingericht voor Teams Rooms of Zoom Rooms, wordt bij dat platform aangemeld of geactiveerd.",
      },
    ],
    chooseOther: [
      "Je organisatie vergadert in Microsoft Teams. Croom neemt aan Teams-vergaderingen alleen deel als externe deelnemer, via een dienst die je zelf inricht, en is nog nooit in een echte geprobeerd.",
      "Je wilt een gecertificeerde Zoom Rooms-appliance, geen ruimte die aan Zoom deelneemt via een SDK-app die je zelf bij Zoom indient.",
      "Je wilt een kant-en-klaar apparaat met twee jaar garantie op de hardware in plaats van een set losse onderdelen.",
      "De ruimte moet via SIP of H.323 kunnen bellen.",
      "Je beveiligingsbeleid staat geen bediening van ruimtes toe die zonder aanmelden wordt aangeboden, of vereist certificaten van een autoriteit die je organisatie beheert.",
    ],
    chooseCroom: [
      "Je organisatie draait op Google Workspace en vergadert in Google Meet, dat de pagina's van de MeetingBar die wij hebben gelezen niet vermelden.",
      "Je wilt geen ruimtelicentie van welk platform ook en geen account bij een leverancier voor het ruimtesysteem.",
      "Je wilt een Raspberry Pi en een USB-camera en speakerphone gebruiken die je al hebt of vrij kunt kiezen.",
      "Je wilt opensourcesoftware die je kunt lezen en aanpassen, en je bent bereid die zelf te onderhouden.",
    ],
    faq: [
      {
        q: "Heeft een Yealink MeetingBar een licentie nodig?",
        a: "Volgens de instructiepagina van Yealink over het verbinden van zijn apparaten vereisen zowel Zoom Rooms als Microsoft Teams Rooms specifieke licenties voor het betreffende platform: een Zoom Rooms-licentie, of een Microsoft Teams Rooms-licentie uit het Microsoft 365-beheercentrum.",
      },
      {
        q: "Kan een MeetingBar deelnemen aan Google Meet?",
        a: "De pagina's van de MeetingBar A40 en A50 die wij hebben gelezen, noemen Microsoft Teams en Zoom, en vermelden Google Meet niet. Voor een vergaderapp van een andere aanbieder antwoordt de A50-pagina van Yealink met de BYOD-modus: sluit een laptop aan op de bar, open de app en kies de bar als audio- en videoapparaat.",
      },
      {
        q: "Is Croom gecertificeerd voor Zoom of Google Meet?",
        a: C.certifiedAnswer,
      },
      {
        q: "Kan Croom deelnemen aan Microsoft Teams-vergaderingen, zoals een MeetingBar?",
        a: C.teamsAnswer,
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
    title: "Croom of Joan: een reserveringsscherm voor ruimtes, of een ruimtesysteem met een deurbord?",
    metaTitle: "Croom of Joan: reserveringsscherm of ruimtesysteem?",
    description:
      "Joan is een platform om ruimtes te reserveren, met ePaper-deurschermen en een abonnement per apparaat. Croom is een gratis ruimtesysteem met een deurbord.",
    intro:
      "Joan is een werkplekplatform voor het reserveren van ruimtes, werkplekken, parkeerplaatsen en bedrijfsmiddelen, met eigen ePaper-schermen voor de deuren van vergaderruimtes. De pagina's van Joan beschrijven reserveren en schermen, geen camera en geen manier om aan een videogesprek deel te nemen. Croom is gratis opensourcesoftware die de vergadering op de tv van de ruimte zet en ook een deurbord aanbiedt. Deze pagina vergelijkt dus één onderdeel van Croom, het deurbord en het reserveren, met waar Joan voor is gemaakt.",
    verdict:
      "Voor reserveren alleen doet Joan veel meer dan Croom. Het synchroniseert met Google Workspace, Microsoft 365 en Exchange, geeft ruimtes vrij waarvoor niemand heeft ingecheckt, toont gebruiksanalyses, en de ePaper-schermen van Joan werken op een batterij, zonder kabel. Het deurbord van Croom is één pagina die door de computer van de ruimte wordt aangeboden. Het reserveert in een Google-agenda, of in een ruimtepostvak van Microsoft 365 dat nog niet met een echte tenant is geprobeerd, op een scherm dat je zelf levert en van stroom voorziet, en het staat zonder aanmelden open op het lokale netwerk. Croom is zinvol als je het videosysteem van de ruimte en het deurbord uit één gratis project wilt dat je zelf host, en je een jong project zonder ondersteuning van een leverancier aanvaardt.",
    table: [
      {
        criterion: "Wat het is",
        croom: "Opensourcesoftware (Apache License 2.0) voor de computer van de ruimte achter de tv. Ze neemt deel aan de vergadering en biedt een tafelscherm en een deurbord aan.",
        other: "Een cloudplatform voor het reserveren van ruimtes, werkplekken, parkeerplaatsen en bedrijfsmiddelen, met bezoekersbeheer en digital signage, en de eigen ePaper-deurschermen van Joan.",
      },
      {
        criterion: "Licentie en kosten",
        croom: C.fee,
        other: "Een abonnement. Eén abonnement dekt zowel gebruikers als apparaatlicenties, en elk scherm dat met Joan is verbonden, heeft een apparaatlicentie nodig. De hardware koop je apart. Joan biedt een gratis proefperiode van 30 dagen aan.",
        edge: "croom",
      },
      {
        criterion: "Hardware voor het deurscherm",
        croom: "Elk klein scherm met een browser, met stroom en het netwerk. Op een SMT1019-wandpaneel laat een app bovendien de rand van het paneel oplichten in de kleur van de status.",
        other: "De ePaper-schermen van Joan. De Joan 6 Pro is draadloos, met een batterij die volgens Joan tot 6 maanden meegaat op één lading, en heeft een optionele PoE-houder. Joan draait ook op tablets en lcd-schermen.",
        edge: "other",
      },
      {
        criterion: "Videovergaderingen",
        croom: "De ruimte neemt op haar tv deel aan Zoom en Google Meet, met de bediening op het tafelscherm. Ze neemt ook deel aan Jitsi Meet op een server die je opgeeft (die deelname is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte).",
        other: "Niet waar Joan voor is bedoeld. De pagina's die wij hebben gelezen, beschrijven geen camera, geen microfoon en geen manier om vanaf een Joan-apparaat aan een gesprek deel te nemen.",
        edge: "croom",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Google Workspace, Microsoft 365, Exchange en iCal.",
        edge: "other",
      },
      {
        criterion: "Reserveren bij de deur",
        croom: "Use now en Book op het deurbord, voor 15 minuten tot 4 uur, vandaag of op een van de volgende zes dagen. Daarvoor is een agenda nodig waarin de ruimte mag schrijven: Google Agenda, of een ruimtepostvak van Microsoft 365 (alleen getest met een nabootsing).",
        other: "Ter plekke reserveren op het scherm, voor 15, 30, 45 of 60 minuten, zonder app en zonder login.",
      },
      {
        criterion: "Inchecken en vrijgeven van ongebruikte ruimtes",
        croom: "Er is een functie die een reservering vrijgeeft als er niemand is gekomen, met een camera die de mensen in de ruimte telt. Die staat standaard uit en is alleen getest met nabootsingen.",
        other: "Inchecken bij de deur, en ruimtes die automatisch worden vrijgegeven als niemand incheckt binnen de termijn die je instelt.",
        edge: "other",
      },
      {
        criterion: "Andere manieren om te reserveren",
        croom: "Google Agenda zelf, en het tafelscherm van de ruimte.",
        other: "Een mobiele app, de webportal MyJoan, Outlook of Google Agenda, en een bot voor Microsoft Teams en Slack.",
        edge: "other",
      },
      {
        criterion: "Gebruiksanalyses",
        croom: "Geen analyses van reserveringen. Het dashboard dat je zelf host, toont de status van elke ruimte en haar vergaderingen, en hoeveel mensen de camera heeft geteld waar dat is ingeschakeld.",
        other: "Bezettingsgraden, piekvraag en trends in no-shows per ruimte, verdieping of gebouw.",
        edge: "other",
      },
      {
        criterion: "Beheer en toegang",
        croom: C.management,
        other: "De webportal MyJoan, met eenmalige aanmelding (single sign-on) via Google of Microsoft 365 en toegang op basis van rollen. Apparaten en servers communiceren via TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Waar de gegevens staan",
        croom: "Op de computer van de ruimte. Geen Croom-servers, geen account en geen telemetrie. De ruimte praat met Zoom, Google, je eigen dashboard en GitHub, en met een Jitsi Meet-server als je er een opgeeft.",
        other: "In de cloud van Joan, gehost in datacenters in de EU op Google Cloud. Joan bewaart de agenda-afspraken van ruimtes voor de komende drie maanden, met de namen en e-mailadressen van organisatoren en deelnemers.",
      },
      {
        criterion: "Certificering en ondersteuning",
        croom: C.support,
        other: "Een commercieel product van Visionect, dat een ISO/IEC 27001:2022-certificering heeft. De pagina van de Joan 6 Pro vermeldt een beperkte garantie van één jaar.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Je hebt alleen het reserveren van ruimtes en deurschermen nodig. De ruimtes hebben al een videosysteem, of hebben er geen nodig.",
      "De agenda's van je ruimtes staan in Microsoft 365 of Exchange. Croom leest een ruimtepostvak van Microsoft 365 en reserveert erin, maar dat is nog niet met een echt postvak geprobeerd.",
      "Je wilt schermen die maandenlang op een batterij werken, zonder kabel naar de deur.",
      "Je wilt inchecken, automatisch vrijgeven van ongebruikte ruimtes en gebruiksanalyses over veel ruimtes heen.",
      "Je wilt ook het reserveren van werkplekken, bezoekersbeheer of digital signage uit hetzelfde product.",
      "Je beveiligingsbeleid staat geen pagina's toe die zonder aanmelden worden aangeboden, of vereist certificaten van een autoriteit die je organisatie beheert.",
    ],
    chooseCroom: [
      "Je wilt het videosysteem van de ruimte en het deurbord uit één project, zonder abonnement voor een van beide.",
      "Je ruimtes worden gereserveerd in Google Agenda, en reserveren bij de deur en aan tafel is alles wat je nodig hebt.",
      "Je wilt dat reserveringen tussen de computer van de ruimte en Google blijven, zonder een andere clouddienst ertussen.",
      "Je hebt een tablet of een wandpaneel om bij de deur te hangen, met stroom en het netwerk.",
      "Je ruimtes staan op een netwerk dat je vertrouwt, en je aanvaardt een jong project zonder ondersteuning van een leverancier.",
    ],
    faq: [
      {
        q: "Neemt Joan deel aan videovergaderingen?",
        a: "De pagina's van Joan beschrijven een platform voor het reserveren van ruimtes, werkplekken, parkeerplaatsen en bedrijfsmiddelen, met bezoekersbeheer en digital signage. De pagina's die wij hebben gelezen, beschrijven geen camera, geen microfoon en geen manier om vanaf een Joan-apparaat aan een gesprek deel te nemen. De Zoom-integratie van Joan wordt beschreven als het tonen van de agenda-afspraken van een Zoom Room op Joan-apparaten.",
      },
      {
        q: "Heeft een Joan-scherm een abonnement nodig?",
        a: "Ja, volgens de pagina's van Joan. Volgens de pagina van de Joan 6 Pro heeft het apparaat een abonnement nodig, met één Joan-apparaatlicentie voor elk scherm of paneel. Volgens de pagina met tarieven wordt het scherm zelf apart gekocht, en worden mensen die ruimtes reserveren via Outlook of Google Agenda niet als gebruikers gefactureerd.",
      },
      {
        q: "Kan het deurbord van Croom zonder de rest van Croom worden gebruikt?",
        a: "Nee. Het deurbord is een pagina die door de computer van de ruimte wordt aangeboden, op het adres ervan met /sign erachter, en het toont die ene ruimte. Er is geen gehoste versie en geen centrale reserveringsdienst: elke ruimte biedt haar eigen bord aan.",
      },
      {
        q: "Kan Croom een ruimte reserveren in een Microsoft 365-agenda?",
        a: "Ja, wanneer de ruimte in het ruimtepostvak mag schrijven; met alleen leestoegang zegt het deurbord Book this room in Outlook (reserveer deze ruimte in Outlook) op de plek waar de knoppen zouden staan. Het lezen van een Microsoft 365-agenda en het reserveren erin zijn alleen getest met een nabootsing, nog niet met een echte tenant.",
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
