import type { Comparison } from "./types";

// Vergelijkingen in het Nederlands (Nederland en Vlaanderen), overal "je".
// Alleen platte tekst: geen links, geen HTML, geen markdown.
// Vergelijkende reclame: elke bewering over een ander product komt van de eigen
// openbare pagina's van die aanbieder (veld `sources`), gelezen op de datum in
// `checked`. Prijzen veranderen en verschillen per regio, dus er worden er geen
// genoemd: alleen het soort kosten dat de pagina van de aanbieder vermeldt.
// Elke bewering over Croom komt uit de eigen documentatie van het product.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

// Cellen over Croom die op meerdere pagina's letterlijk terugkomen.
const C = {
  what: "Opensourcesoftware (Apache License 2.0) die je installeert op een Raspberry Pi achter de tv.",
  fee: "Geen licentie, geen account, geen kosten.",
  hardware: "Raspberry Pi 4 (4 GB) of Pi 5, een willekeurige USB-camera en speakerphone, een willekeurig HDMI-scherm.",
  zoom: "Deelname via de Meeting SDK van Zoom. Vergaderingen op je eigen Zoom-account werken. Voor vergaderingen die door een ander account worden gehost, moet je eigen Meeting SDK-app zijn goedgekeurd in de beoordeling van Zoom.",
  meet: "De ruimte neemt deel terwijl ze is aangemeld als haar eigen Google Workspace-gebruiker, met dempen, camera, ondertiteling, indeling, chat en hostacties vanaf de tafel.",
  laptop: "Niet ondersteund. In plaats daarvan leent Laptop mode de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel.",
  calendar: "Alleen Google Agenda, via een resource-agenda van Google Workspace.",
  management: "Een dashboard dat je zelf host. De pagina's van de ruimte staan over gewoon HTTP open voor iedereen op het lokale netwerk; alleen Settings (de instellingen) zit achter een pincode.",
  support: "Geen. Een jong communityproject zonder ondersteuning van een leverancier, zonder certificering en zonder garantie.",
  accounts: "Geen Croom-servers, geen account en geen telemetrie. De ruimte praat met Zoom, Google, je eigen dashboard en GitHub.",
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
        croom: C.laptop,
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
    body: [
      { type: "h2", text: "Wat elk van beide is" },
      {
        type: "p",
        text: "Zoom Rooms is software van Zoom die het scherm, de camera en de controller van een vergaderruimte aanstuurt. Volgens de installatiegids van Zoom heeft elke ruimte een Zoom Rooms-appliance, een iPad of een computer met macOS of Windows nodig, plus een controller, tenzij het scherm een aanraakapparaat is. Ruimtes worden toegevoegd en beheerd in de webportal van Zoom. Croom is een opensource-agent voor een Raspberry Pi achter de tv. Hij toont een screensaver tussen vergaderingen, leest de Google-agenda van de ruimte, en neemt deel wanneer iemand op het tafelscherm op Join now (nu deelnemen) drukt. Er is geen Croom-cloud en geen account.",
      },
      { type: "h2", text: "De echte verschillen" },
      {
        type: "p",
        text: "Het eerste is het bereik. Het Zoom Rooms-abonnement vermeldt deelname aan vergaderingen in Microsoft Teams, Google Meet en Webex, naast die van Zoom zelf, en agenda-integratie met Microsoft 365, Exchange en Google. Croom neemt alleen deel aan Zoom en Google Meet, en leest alleen Google Agenda, dus het heeft Google Workspace nodig. Voor een gesprek via Teams of Webex geeft Laptop mode de camera, de speakerphone en de tv van de ruimte aan een laptop op tafel.",
      },
      {
        type: "p",
        text: "Het tweede is de manier waarop aan Zoom zelf wordt deelgenomen. Croom gebruikt de Meeting SDK van Zoom. Vergaderingen op je eigen Zoom-account werken. Voor vergaderingen die door een ander account worden gehost, heb je een eigen Meeting SDK-app nodig die is goedgekeurd in de beoordeling van Zoom, een gratis Zoom-gebruiker per ruimte en een Server-to-Server-app, en die route is nog niet geverifieerd met een echte vergadering die extern wordt gehost. Eerlijk is eerlijk: worden de meeste van je Zoom-gesprekken gehost door klanten of partners, dan is dat vandaag een echt obstakel.",
      },
      {
        type: "p",
        text: "Het derde is de volwassenheid. Zoom Rooms is een commercieel product met gecertificeerde hardware en centraal beheer. Croom is een jong project. De pagina's van de ruimte staan over gewoon HTTP open op het lokale netwerk, met alleen Settings (de instellingen) achter een pincode, en de bediening van de tv is tot nu toe getest met nagebootste tv's.",
      },
      { type: "h2", text: "Wat voor kosten elk met zich meebrengt" },
      {
        type: "p",
        text: "Zoom Rooms vereist een licentie voor elke ruimte, maandelijks of jaarlijks gefactureerd, boven op de hardware van de ruimte. Croom heeft geen licentiekosten. Je koopt de Raspberry Pi, een USB-camera en speakerphone, een scherm en, als je ze wilt, een aanraakscherm voor de tafel en een paneel voor de deur. Je betaalt ook in tijd: je installeert het, je werkt het bij, en je repareert het als het stukgaat.",
      },
      { type: "h2", text: "Wie kiest wat" },
      {
        type: "p",
        text: "Kies Zoom Rooms als de ruimte moet werken voor iedereen die binnenloopt, op elk groot platform, met een leverancier erachter. Kies Croom als je een paar ruimtes hebt, Google Workspace, vergaderingen die vooral op je eigen Zoom-account of in Meet plaatsvinden, en iemand in het team die goed overweg kan met een Raspberry Pi en een opdrachtregel.",
      },
    ],
    chooseOther: [
      "Je vergaderingen worden vaak gehost door andere organisaties, in Zoom, Teams of Webex, en de ruimte moet eraan deelnemen vanuit de agenda-uitnodiging.",
      "De agenda's van je ruimtes staan in Microsoft 365 of Exchange.",
      "Je wilt gecertificeerde hardware, een leverancier achter het product en centraal beheer voor veel ruimtes.",
      "Je beveiligingsbeleid staat geen bediening van ruimtes toe die over gewoon HTTP en zonder aanmelden wordt aangeboden.",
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
        croom: "Vereist: een resource-agenda voor de ruimte en een Google Workspace-gebruiker voor elke ruimte.",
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
        croom: C.laptop,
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
    body: [
      { type: "h2", text: "Wat elk van beide is" },
      {
        type: "p",
        text: "Google beschrijft Meet hardware als apparaten voor vergaderruimtes van zijn partners die Google Meet naar ruimtes van elke grootte brengen. De apparaten zijn er als kits, videobars en boards. Elk apparaat wordt ingeschreven in je Google Workspace en krijgt in de Google Beheerdersconsole een licentie en een agenda, en daarna nemen mensen er via Agenda mee deel aan vergaderingen. Croom is een opensource-agent voor een Raspberry Pi achter de tv. Hij leest de Google-agenda van de ruimte met een serviceaccount, toont een screensaver tussen vergaderingen, en neemt deel wanneer iemand op het tafelscherm op Join now (nu deelnemen) drukt.",
      },
      { type: "h2", text: "De echte verschillen" },
      {
        type: "p",
        text: "Beide vereisen Google Workspace. Het verschil is hoe de ruimte in een vergadering komt. Een Meet hardware-apparaat is een Google-apparaat met licentie. Croom heeft zo'n status niet: Meet weigert geautomatiseerde gasten, dus elke Croom-ruimte neemt deel terwijl ze is aangemeld als haar eigen Google Workspace-gebruiker, vanuit een browserprofiel dat één keer op de tv is aangemeld.",
      },
      {
        type: "p",
        text: "Meet hardware reikt ook verder. Volgens de helppagina's van Google nemen de apparaten deel aan vergaderingen in Zoom, Webex en Microsoft Teams via ingebouwde interoperabiliteit die standaard is ingeschakeld, waarbij sommige functies bij die gesprekken ontbreken. Croom neemt alleen deel aan Zoom en Google Meet. Teams en Webex worden niet ondersteund; in plaats daarvan leent Laptop mode de ruimte uit aan een laptop. Bij Zoom werken vergaderingen op je eigen account, maar voor vergaderingen die door een ander account worden gehost, moet je eigen Meeting SDK-app door de beoordeling van Zoom komen.",
      },
      {
        type: "p",
        text: "Eerlijk is eerlijk: Croom is een jong project. De pagina's van de ruimte staan over gewoon HTTP open op het lokale netwerk, met alleen Settings (de instellingen) achter een pincode. Er is geen ondersteuning van een leverancier, geen certificering en geen garantie, en de bediening van de tv is tot nu toe getest met nagebootste tv's.",
      },
      { type: "h2", text: "Wat voor kosten elk met zich meebrengt" },
      {
        type: "p",
        text: "Meet hardware betekent dat je een apparaat van een partner koopt, en daarbij een Meet hardware-licentie. Volgens Google wordt de licentie verkocht voor een termijn van één jaar, boven op je Google Workspace-abonnement, en kun je een klein aantal rechtstreeks in de Beheerdersconsole kopen en grotere aantallen via een reseller. Croom heeft geen licentiekosten. Je koopt de Raspberry Pi, een USB-camera en speakerphone en een scherm, en je geeft elke ruimte een Google Workspace-gebruiker. Je betaalt ook in tijd: je installeert het zelf, werkt het zelf bij en repareert het zelf.",
      },
      { type: "h2", text: "Wie kiest wat" },
      {
        type: "p",
        text: "Kies Meet hardware als de ruimtes centraal moeten worden beheerd, moeten deelnemen aan welk platform de uitnodiging ook noemt, en als het de taak van iemand anders moet zijn om ze werkend te houden. Kies Croom als je een paar ruimtes hebt op een netwerk dat je vertrouwt, vergadert in Google Meet of op je eigen Zoom-account, en iemand hebt die goed overweg kan met een Raspberry Pi.",
      },
    ],
    chooseOther: [
      "Je wilt het eigen ruimteproduct van Google, ingeschreven en beheerd in de Google Beheerdersconsole.",
      "De ruimte moet deelnemen aan vergaderingen in Teams of Webex, of aan Zoom-vergaderingen die door andere organisaties worden gehost.",
      "Je hebt veel ruimtes en wilt één console voor allemaal.",
      "Je beveiligingsbeleid staat geen bediening van ruimtes toe die over gewoon HTTP en zonder aanmelden wordt aangeboden.",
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
        a: "Nee. Croom leest een resource-agenda van Google Workspace voor de ruimte, en elke ruimte neemt deel aan Google Meet als haar eigen Google Workspace-gebruiker. Agenda's van Microsoft 365 worden niet ondersteund.",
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
      "Teams Rooms: gecertificeerde apparaten met een Basic- of Pro-licentie, voor Teams, Zoom, Webex en Meet. Croom is gratis maar neemt niet deel aan Teams.",
    intro:
      "Microsoft Teams Rooms is het ruimtesysteem van Microsoft voor Teams-vergaderingen. Het draait op gecertificeerde Windows- of Android-apparaten met een Teams Rooms-licentie. Croom is gratis opensourcesoftware voor een Raspberry Pi die deelneemt aan Zoom en Google Meet. Het korte antwoord: vergader je in Teams, dan kan Croom vandaag geen Teams Room vervangen.",
    verdict:
      "Voor een organisatie op Microsoft 365 is Teams Rooms het juiste gereedschap. Het neemt systeemeigen deel aan Teams-vergaderingen, leest de ruimteagenda's van Exchange, en kan als gast deelnemen aan vergaderingen in Zoom, Webex en Google Meet. Croom ondersteunt Teams niet, en Microsoft 365-agenda's ook niet. Croom is alleen zinvol waar de organisatie op Google Workspace draait, vergadert in Zoom of Meet, en bereid is om zelf een jong opensourceproject te onderhouden.",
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
        croom: C.laptop,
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
        croom: "Alleen Google Agenda, via een resource-agenda van Google Workspace. Agenda's van Microsoft 365 worden niet ondersteund.",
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
    body: [
      { type: "h2", text: "Wat elk van beide is" },
      {
        type: "p",
        text: "Microsoft Teams Rooms is de Teams-app voor een gedeelde ruimte. Microsoft omschrijft een Teams Rooms-systeem als een Windows-rekenmodule met een aanraakconsole, een Android-apparaat met een console, of een Surface Hub. Elk apparaat meldt zich aan met een resourceaccount dat een Exchange-postvak heeft, en dat is ook wat mensen uitnodigen om de ruimte te reserveren. Croom is een opensource-agent voor een Raspberry Pi achter de tv. Hij leest de Google-agenda van de ruimte, toont een screensaver tussen vergaderingen, en neemt deel aan een vergadering in Zoom of Google Meet wanneer iemand op het tafelscherm op Join now (nu deelnemen) drukt.",
      },
      { type: "h2", text: "De echte verschillen" },
      {
        type: "p",
        text: "De twee leven in verschillende werelden. Teams Rooms hoort bij Microsoft 365: Teams-vergaderingen, Exchange-agenda's, het Teams-beheercentrum. Croom hoort bij Google Workspace: Google Agenda en Google Meet, plus Zoom. Croom neemt niet deel aan Teams-vergaderingen en leest geen Microsoft 365-agenda's. De uitweg is Laptop mode, die de camera, de speakerphone en de tv van de ruimte uitleent aan een laptop op tafel en de agenda van de ruimte voor die tijd blokkeert.",
      },
      {
        type: "p",
        text: "Teams Rooms werkt ook over platforms heen. De documentatie van Microsoft beschrijft Direct Guest Join voor vergaderingen in Webex, Zoom en Google Meet, tot 720p op één scherm, en een SIP-route met de Pro-licentie. Croom neemt deel aan Zoom via de Meeting SDK van Zoom, en voor vergaderingen die door een ander Zoom-account worden gehost, moet je eigen Meeting SDK-app door de beoordeling van Zoom komen.",
      },
      {
        type: "p",
        text: "Eerlijk is eerlijk over de rest: Croom is een jong project zonder ondersteuning van een leverancier, zonder certificering en zonder garantie. De pagina's van de ruimte staan over gewoon HTTP open op het lokale netwerk, met alleen Settings (de instellingen) achter een pincode, en de bediening van de tv is tot nu toe getest met nagebootste tv's.",
      },
      { type: "h2", text: "Wat voor kosten elk met zich meebrengt" },
      {
        type: "p",
        text: "Teams Rooms betekent dat je een gecertificeerd systeem koopt en er een Teams Rooms-licentie aan toewijst. Volgens Microsoft is Basic er zonder extra kosten voor maximaal 25 ruimtes, en is Pro een betaalde licentie per ruimte die functies toevoegt zoals twee schermen, beheer op afstand en apparaatanalyses. Croom heeft geen licentiekosten. Je koopt de Raspberry Pi, een USB-camera en speakerphone en een scherm, je hebt Google Workspace nodig, en je besteedt je eigen tijd aan installeren en onderhouden.",
      },
      { type: "h2", text: "Wie kiest wat" },
      {
        type: "p",
        text: "Gebruikt je organisatie Microsoft 365 en vergadert ze in Teams, kies dan Teams Rooms. Croom is daar geen alternatief. Werk je met Google Workspace, vergader je in Google Meet of op je eigen Zoom-account, en krijg je maar af en toe een Teams-uitnodiging, dan kan Croom met Laptop mode een kleine ruimte aan.",
      },
    ],
    chooseOther: [
      "Je organisatie vergadert in Microsoft Teams. Croom neemt niet deel aan Teams-vergaderingen.",
      "De agenda's van je ruimtes staan in Exchange of Microsoft 365. Croom leest alleen Google Agenda.",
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
        a: "Nee. Teams wordt niet ondersteund. Voor een Teams-gesprek leent Laptop mode de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel, en blokkeert de agenda van de ruimte voor die tijd.",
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
        a: "Nee. Croom leest een resource-agenda van Google Workspace. Ondersteuning voor Microsoft 365-agenda's is er vandaag niet.",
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
      "De apparaten van Cisco zijn de keuze voor grotere ruimtes, gemengde platforms en IT-teams die centraal beheer, versleutelde beheertoegang en een garantie nodig hebben. Croom dekt een kleine ruimte op Google Workspace die vergadert in Zoom of Google Meet, voor de kosten van de onderdelen en je eigen tijd. Croom neemt niet deel aan Webex of Teams, heeft geen ondersteuning van een leverancier, en is een jong project.",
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
        croom: "Raspberry Pi 4 (4 GB) of Pi 5 en een willekeurige USB-camera en speakerphone. Gebouwd op de Logitech MeetUp.",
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
        croom: "Niet ondersteund.",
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
        croom: "Nergens. Geen Croom-servers, geen account en geen telemetrie. De ruimte praat met Zoom, Google, je eigen dashboard en GitHub.",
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
    body: [
      { type: "h2", text: "Wat elk van beide is" },
      {
        type: "p",
        text: "Een Cisco Room Kit is een pakket hardware van Cisco. De datasheet van de Room Kit Pro G2 noemt een codec, een camera en een Room Navigator-aanraakcontroller. De apparaten draaien RoomOS en worden beheerd in Control Hub, het clouddashboard van Cisco. Volgens de datasheet van de Room Kit EQ kan dat apparaat zich registreren in de Webex-cloud of op locatie. Croom is een opensource-agent voor een Raspberry Pi achter de tv, met een USB-camera en speakerphone. Hij leest de Google-agenda van de ruimte, toont een screensaver tussen vergaderingen, en neemt deel wanneer iemand op het tafelscherm op Join now (nu deelnemen) drukt.",
      },
      { type: "h2", text: "De echte verschillen" },
      {
        type: "p",
        text: "Begin bij de platforms. De apparaten van Cisco nemen systeemeigen deel aan Webex, en de helppagina's van Cisco beschrijven deelname aan Microsoft Teams en Google Meet via WebRTC en aan Zoom op vier verschillende manieren. Op sommige modellen kan Microsoft Teams Rooms of Zoom Rooms draaien als de eigen interface van de ruimte. Croom neemt alleen deel aan Zoom en Google Meet. Webex en Teams worden niet ondersteund; in plaats daarvan geeft Laptop mode de camera, de speakerphone en de tv van de ruimte aan een laptop. Bij Zoom moet je eigen Meeting SDK-app door de beoordeling van Zoom komen voor vergaderingen die door een ander account worden gehost.",
      },
      {
        type: "p",
        text: "Dan beveiliging en beheer. De datasheets van Cisco vermelden beheer via HTTPS en SSH, versleutelde media en end-to-endversleuteling voor Webex-vergaderingen. De pagina's van een Croom-ruimte staan over gewoon HTTP open op het lokale netwerk, en alleen Settings (de instellingen) zit achter een pincode. HTTPS op de apparaten is niet gebouwd. Het dashboard van Croom host je zelf.",
      },
      {
        type: "p",
        text: "Eerlijk is eerlijk: dit is geen wedstrijd tussen gelijken. Cisco verkoopt speciaal ontworpen hardware met een garantie en een supportorganisatie. Croom is een jong project zonder ondersteuning van een leverancier, zonder certificering en zonder garantie, en de bediening van de tv is tot nu toe getest met nagebootste tv's.",
      },
      { type: "h2", text: "Wat voor kosten elk met zich meebrengt" },
      {
        type: "p",
        text: "Bij Cisco koop je de kit. De datasheets vermelden sommige softwareopties als apart te bestellen, en volgens de helppagina's van Cisco is voor de aangemelde Zoom-ervaring ook een Zoom Rooms-abonnement nodig. Andere licentie- of abonnementsvoorwaarden zijn een vraag voor Cisco of een reseller. Bij Croom zijn er geen licentiekosten. Je koopt een Raspberry Pi, een USB-camera en speakerphone en een scherm, je hebt Google Workspace nodig, en je besteedt je eigen tijd aan installatie en onderhoud.",
      },
      { type: "h2", text: "Wie kiest wat" },
      {
        type: "p",
        text: "Kies Cisco voor directiekamers, voor organisaties op Webex of Teams, en overal waar IT versleuteld beheer en een contract nodig heeft. Kies Croom voor een kleine ruimte op een vertrouwd netwerk, in een organisatie op Google Workspace die vergadert in Google Meet of op haar eigen Zoom-account en iemand heeft die graag een Raspberry Pi beheert.",
      },
    ],
    chooseOther: [
      "Je vergadert in Webex of Microsoft Teams. Croom neemt aan geen van beide deel.",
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
        a: "Nee. De datasheets van Cisco vermelden beheer via HTTPS en SSH en versleutelde media. De pagina's van een Croom-ruimte staan over gewoon HTTP open op het lokale netwerk, met alleen Settings (de instellingen) achter een pincode, dus iedereen die het apparaat kan bereiken, kan een vergadering bedienen. Zet Croom-ruimtes op een netwerk dat je vertrouwt.",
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
      "Een Neat-apparaat is de eenvoudigere route als je een kant-en-klaar product met garantie wilt waarop de eigen ruimtesoftware van je platform draait, ook die van Microsoft Teams. Croom heeft geen licentiekosten en laat je elk onderdeel kiezen, maar je stelt het zelf samen en onderhoudt het zelf, en het neemt alleen deel aan Zoom en Google Meet. Croom is een jong project zonder ondersteuning van een leverancier, dus het past bij teams die graag sleutelen, niet bij teams die willen vergeten dat de ruimte bestaat.",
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
        croom: "Onderdelen die je zelf kiest: Raspberry Pi 4 (4 GB) of Pi 5, een willekeurige USB-camera en speakerphone, een willekeurig HDMI-scherm.",
        other: "De eigen apparaten van Neat. De Neat Bar wordt beschreven als een apparaat voor vergaderruimtes van kleine tot middelgrote omvang.",
      },
      {
        criterion: "Vergaderplatforms",
        croom: "Zoom en Google Meet.",
        other: "Gecertificeerd voor Google Meet, Microsoft Teams en Zoom, plus Neat Open voor gebruik zonder één vast videoplatform.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams-vergaderingen",
        croom: C.laptop,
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
        croom: C.accounts,
        other: "Neat Open wordt geconfigureerd via Neat Pulse. Apparaten voor Zoom, Teams en Google Meet gebruiken de licentie en de beheertools van dat platform.",
      },
    ],
    body: [
      { type: "h2", text: "Wat elk van beide is" },
      {
        type: "p",
        text: "Neat maakt de hardware voor een vergaderruimte: bars, boards en de aanraakcontroller Neat Pad. Volgens Neat zijn de apparaten gecertificeerd voor Google Meet, Microsoft Teams en Zoom, en draait de ruimtesoftware van dat platform erop. Neat Open is een extra optie voor ruimtes die niet aan één videoplatform vastzitten. Croom is alleen software. Het draait op een Raspberry Pi achter de tv met een USB-camera en speakerphone, leest de Google-agenda van de ruimte, en neemt deel aan een vergadering in Zoom of Google Meet wanneer iemand op het tafelscherm op Join now (nu deelnemen) drukt.",
      },
      { type: "h2", text: "De echte verschillen" },
      {
        type: "p",
        text: "Een Neat-apparaat is één product van één bedrijf. Croom is een set onderdelen: een Pi, een camera, een speakerphone, een tv, misschien een tweede Pi met een aanraakscherm voor de tafel en een paneel bij de deur. Je kiest ze zelf en je zet ze zelf in elkaar. De camerabediening van Croom is gebouwd op de Logitech MeetUp, en de bediening van tv's van LG en Samsung is tot nu toe getest met nagebootste tv's.",
      },
      {
        type: "p",
        text: "Ook de platforms verschillen. Op een Neat-apparaat kan Microsoft Teams Rooms, Zoom Rooms of Google Meet draaien. Croom neemt alleen deel aan Zoom en Google Meet, heeft Google Workspace nodig, en ondersteunt Teams en Webex niet. Voor Zoom-vergaderingen die door een ander account worden gehost, heeft je organisatie een eigen Meeting SDK-app nodig die is goedgekeurd in de beoordeling van Zoom.",
      },
      {
        type: "p",
        text: "Eerlijk is eerlijk: Croom is een jong project. De pagina's van de ruimte staan over gewoon HTTP open op het lokale netwerk, met alleen Settings (de instellingen) achter een pincode, en er is geen ondersteuning van een leverancier, geen certificering en geen garantie. Neat verkoopt zijn apparaten met een garantie en een beheerdienst, Neat Pulse.",
      },
      { type: "h2", text: "Wat voor kosten elk met zich meebrengt" },
      {
        type: "p",
        text: "Bij Neat koop je het apparaat, en volgens de licentiegids van Neat komt de licentie van het platform daar bovenop: een Zoom Rooms-licentie per ruimte, Teams Rooms Basic of Pro, of een Google Meet hardware-licentie. Neat Pulse heeft een gratis Starter-abonnement en betaalde abonnementen met meer ondersteuning. Voor Neat Open is geen betaald abonnement nodig. Bij Croom zijn er geen licentiekosten. Je koopt de onderdelen, en je besteedt je eigen tijd aan het installeren, bijwerken en repareren van de ruimte.",
      },
      { type: "h2", text: "Wie kiest wat" },
      {
        type: "p",
        text: "Kies Neat als je één apparaat wilt ophangen, het wilt aanmelden en een garantie wilt hebben. Kies Croom als je graag dingen bouwt, je organisatie op Google Workspace zit, je vergaderingen in Google Meet of op je eigen Zoom-account plaatsvinden, en een ruimte die af en toe aandacht nodig heeft aanvaardbaar is.",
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
        a: "Vanuit een terminal op Raspberry Pi OS: je kloont de repository, kopieert en bewerkt een configuratiebestand voor de ruimte, en voert het installatieprogramma uit. De instellingen, de updates en het terugdraaien staan daarna op het tafelscherm, achter een pincode. Klinkt een terminal onbekend, dan is een kant-en-klaar apparaat de betere route.",
      },
      {
        q: "Kan Croom deelnemen aan Microsoft Teams-vergaderingen, zoals een Neat-apparaat met Teams Rooms?",
        a: "Nee. Croom ondersteunt Teams niet. Voor die gesprekken leent Laptop mode de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel.",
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
];
