import type { Comparison } from "./types";

// Vergelijkingen in het Nederlands (Nederland en Vlaanderen), overal "je".
// Alleen platte tekst: geen links, geen HTML, geen markdown.
// Vergelijkende reclame: elke bewering over een ander product komt van de eigen
// openbare pagina's van die aanbieder (veld `sources`), gelezen op de datum in
// `checked`. Prijzen veranderen en verschillen per regio, dus er worden er geen
// genoemd: alleen het soort kosten dat de pagina van de aanbieder vermeldt.
// Elke bewering over Croom komt uit de eigen documentatie van het product.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

// Cellen over Croom die op meerdere pagina's letterlijk terugkomen.
const C = {
  what: "Opensourcesoftware (Apache License 2.0) die je installeert op een Raspberry Pi of een pc achter de tv.",
  fee: "Geen licentie, geen Croom-account, geen kosten.",
  hardware: "Een Raspberry Pi 4 (4 GB) of Pi 5, of een pc, waarvan de installatie alleen in containers is geverifieerd. Een willekeurige USB-camera en speakerphone, een willekeurig HDMI-scherm.",
  zoom: "Deelname via de Meeting SDK van Zoom. Vergaderingen op je eigen Zoom-account werken. Voor vergaderingen die door een ander account worden gehost, moet je eigen Meeting SDK-app zijn goedgekeurd in de beoordeling van Zoom.",
  meet: "De ruimte neemt deel terwijl ze is aangemeld als haar eigen Google Workspace-gebruiker, met dempen, camera, ondertiteling, indeling, chat en hostacties vanaf de tafel.",
  laptop: "Niet ondersteund. In plaats daarvan leent Laptop mode de camera, de speakerphone en de tv van de ruimte uit aan een laptop op tafel.",
  calendar: "Google Agenda, met reserveren vanaf de schermen van de ruimte. Een ruimtepostvak van Microsoft 365 wordt alleen gelezen, en dat is alleen getest met een nabootsing.",
  management: "Een dashboard dat je zelf host. De pagina's van de ruimte staan over gewoon HTTP open voor iedereen op het lokale netwerk; alleen Settings (de instellingen) zit achter een pincode.",
  support: "Geen. Een jong communityproject zonder ondersteuning van een leverancier, zonder certificering en zonder garantie. Het project heeft het zelf nog niet op echte hardware geverifieerd.",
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
    chooseOther: [
      "Je vergaderingen worden vaak gehost door andere organisaties, in Zoom, Teams of Webex, en de ruimte moet eraan deelnemen vanuit de agenda-uitnodiging.",
      "De agenda's van je ruimtes staan in Microsoft 365 of Exchange. Croom kan een ruimtepostvak van Microsoft 365 alleen lezen, en dat is nog niet met een echt postvak geprobeerd.",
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
        a: "Deels. Een ruimte neemt deel aan Zoom met de sleutels van een Zoom Meeting SDK-app, en ze kan een ruimteagenda van Microsoft 365 lezen. Voor deelnemen aan Google Meet en voor reserveren vanaf de schermen van de ruimte is Google nodig: een Google Workspace-gebruiker en een resource-agenda voor elke ruimte.",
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
      "Voor een organisatie op Microsoft 365 is Teams Rooms het juiste gereedschap. Het neemt systeemeigen deel aan Teams-vergaderingen, leest de ruimteagenda's van Exchange, en kan als gast deelnemen aan vergaderingen in Zoom, Webex en Google Meet. Croom neemt niet deel aan Teams, en een ruimteagenda van Microsoft 365 kan het alleen lezen: reserveren kan het daarin niet. Croom is alleen zinvol waar de organisatie op Google Workspace draait, vergadert in Zoom of Meet, en bereid is om zelf een jong opensourceproject te onderhouden.",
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
      "Je organisatie vergadert in Microsoft Teams. Croom neemt niet deel aan Teams-vergaderingen.",
      "De agenda's van je ruimtes staan in Exchange of Microsoft 365. Croom kan een ruimtepostvak van Microsoft 365 alleen lezen, en dat is nog niet met een echt postvak geprobeerd.",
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
        a: "Deels. Een ruimte kan een ruimtepostvak van Microsoft 365 lezen: ze toont de reserveringen en neemt deel aan die met een link van Zoom of Google Meet. Ze reserveert niet in die agenda, en een reservering met alleen een Teams-link wordt wel getoond, maar de ruimte neemt er niet aan deel. Dit is alleen getest met een nabootsing, nog niet met een echte tenant.",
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
        croom: "Onderdelen die je zelf kiest: een Raspberry Pi 4 (4 GB) of Pi 5, of een pc, waarvan de installatie alleen in containers is geverifieerd. Een willekeurige USB-camera en speakerphone, een willekeurig HDMI-scherm.",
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

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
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
    updated: "2026-11-29",
  },
];
