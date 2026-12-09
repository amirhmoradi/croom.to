// The sovereignty page, in Dutch (the Netherlands and Flanders), with "je" throughout.
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts. What is said of Croom is the
// reference's, with its limits: a Zoom or Google Meet call still runs on Zoom's
// or Google's servers, and only a call on a Jitsi Meet or BigBlueButton server you host runs on
// your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Soevereiniteit",
  home: {
    title: "De ruimte blijft van jou",
    lead: "Croom past het best bij overheden, de zorg, de financiële sector, advocatenkantoren, onderzoekslabs en elke organisatie die dingen vertrouwelijk moet houden.",
    points: [
      "Geen licentie om te verlengen. Niemand van buitenaf kan een ruimte uitzetten.",
      "Geen cloud van een leverancier. Het dashboard draait op een computer van jezelf.",
      "Geen leverancier waar je aan vastzit. De hardware is een Raspberry Pi of een pc, en elke regel van de code is openbaar.",
    ],
    limit: "Croom laat de ruimte in je eigen hand, en een gesprek alleen op een server die je zelf host. Croom heeft geen certificering, is niet onafhankelijk op beveiliging gecontroleerd en is niet geprobeerd op echte hardware, dus beoordeel het zoals je alle software beoordeelt die je zelf draait. Een gesprek op Zoom, Google Meet of Teams draait nog steeds op de servers van die bedrijven.",
    link: "Wat je in eigen hand houdt, en wat niet",
  },
  title: "Een vergaderruimte die van jou blijft",
  lead: "Digitale soevereiniteit komt voor een vergaderruimte neer op drie eenvoudige dingen. De ruimte draait op hardware die van jou is. Niemand van buitenaf kan haar uitzetten. En je kunt lezen wat ze doet. Hier staat wat je met Croom in eigen hand houdt, en wat niet.",
  ownTitle: "Wat je in eigen hand hebt",
  own: [
    { title: "De hardware", body: "Een Raspberry Pi of een pc die je zelf hebt gekocht, een tv en een USB-camera. Elk ervan kun je vervangen door een andere, uit welke winkel ook." },
    { title: "De software", body: "Elke regel is openbaar, onder de Apache 2.0-licentie. Je mag de software draaien, lezen, aanpassen en je aanpassingen houden." },
    { title: "Het beheer", body: "Het dashboard draait op een computer van jezelf. Er is geen portaal van een leverancier om je bij aan te melden, en geen Croom-account." },
    { title: "De sleutels", body: "De sleutel van de agenda of het wachtwoord van je eigen agendaserver, de Zoom-sleutels, de Azure Communication Services-sleutel voor Teams, de sleutel van een Jitsi Meet-server die erom vraagt, de sleutels van de diensten voor vergadernotities en het wachtwoord van de mailrelay, het wachtwoord of geheim van de map of webhook waar de notities naartoe mogen, het wachtwoord van de MQTT-broker, het wachtwoord van het Matrix-account van de ruimte voor Element Call, de sleutel van de helpdesk voor Een probleem melden, de koppelsleutel van de tv, de eigen dashboardsleutel van de ruimte en de sleutel van haar eigen certificaatautoriteit voor HTTPS blijven op het apparaat van de ruimte. Ze worden niet naar ons gestuurd: er is niets om ze naartoe te sturen." },
    { title: "De schakelaar", body: "Er is geen licentie om te verlengen. Een ruimte vraagt niemand om toestemming om een vergadering te beginnen." },
  ],
  dependTitle: "Van wie een ruimte afhangt",
  dependLead: "Een ruimte met een licentie van een leverancier werkt zolang de leverancier dat zegt. Dit zeggen de leveranciers zelf, op hun openbare pagina's.",
  colCroom: "Een Croom-ruimte",
  colLicensed: "Een ruimte met licentie",
  depend: [
    {
      criterion: "Om een vergadering te beginnen",
      croom: "Niemands toestemming. Er is geen licentie.",
      licensed: "Een licentie die betaald is. Volgens de helppagina van Google kunnen Meet hardware-apparaten waarvan de licentie niet is verlengd, niet deelnemen aan vergaderingen. Later worden ze uitgeschreven en worden hun gegevens verwijderd.",
    },
    {
      criterion: "Om de ruimtes te beheren",
      croom: "Een dashboard op een computer van jezelf. Voor één ruimte heb je er geen nodig.",
      licensed: "De cloud van de leverancier. Meet hardware wordt ingeschreven in de Google Beheerdersconsole. Volgens Microsoft verliezen Teams Rooms-apparaten zonder Pro-licentie de toegang tot de beheerfuncties van Pro.",
    },
    {
      criterion: "Als de hardware oud wordt",
      croom: "Geen leverancier bepaalt een datum. Vervang de Raspberry Pi door een andere, of door een pc.",
      licensed: "De leverancier bepaalt de datum. Volgens Google zou een apparaat waarvan de einddatum van de Meet-ondersteuning voorbij is, op elk moment helemaal kunnen stoppen met werken. Volgens Microsoft kunnen sommige gecertificeerde Teams Rooms-apparaten niet worden bijgewerkt naar Windows 11 en moeten ze worden vervangen.",
    },
    {
      criterion: "Als de maker een andere kant op gaat",
      croom: "De ruimtes blijven draaien op de versie die ze hebben. De code blijft openbaar, en niets in een ruimte maakt contact met ons.",
      licensed: "De ruimte gaat mee. Zoom kondigde aan dat zijn controller-app op sommige oudere Android-apparaten zou stoppen met werken wanneer die versie het einde van haar levensduur bereikte, in februari 2025.",
    },
    {
      criterion: "Wat het kost om de ruimte te houden",
      croom: "Niets. Er zijn geen kosten per ruimte.",
      licensed: "Kosten voor elke ruimte, elk jaar. Microsoft Teams Rooms Basic is de uitzondering: gratis, voor een beperkt aantal ruimtes.",
    },
  ],
  othersTitle: "Wat nog van een ander afhangt",
  othersLead: "Eerlijk is eerlijk: de ruimte is van jou, en een gesprek is dat alleen op een Jitsi Meet-, BigBlueButton-, La Suite Meet-, Nextcloud Talk- of Element Call-server van jezelf. Dit heeft een Croom-ruimte nog van anderen nodig.",
  others: [
    { title: "De vergadering zelf", body: "Een Zoom-gesprek draait op de servers van Zoom, en een Google Meet-gesprek op die van Google. Croom neemt eraan deel en vervangt ze niet. Een ruimte neemt ook deel aan Jitsi Meet op een server die je opgeeft: host je die server zelf, dan draait het gesprek op je eigen machines. Die deelname is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte. Zo neemt ze ook deel aan BigBlueButton op servers die je opgeeft; dat is getest met een nabootsing, en in vergaderingen op een echte server in containers, nooit in een echte ruimte. Zo neemt ze ook deel aan La Suite Meet op servers die je opgeeft; dat is getest met een nabootsing, en in gesprekken op een echte server in containers, nooit in een echte ruimte. Zo neemt ze ook deel aan Nextcloud Talk op servers die je opgeeft, als gast; dat is getest met een nabootsing, en in gesprekken op een echte server in containers met verder niemand erin, nooit in een echte ruimte. Tenzij je server een andere noemt, gebruikt de pagina van Talk de STUN-server van Nextcloud GmbH, die het openbare adres van de ruimte ziet. Zo neemt ze ook deel aan Element Call op servers die je opgeeft, aangemeld met het eigen Matrix-account van de ruimte of als gast die de pagina daar registreert; dat is getest met een nabootsing, en één keer gedaan in containers via de eigen pagina van Element Call, alleen in het gesprek met een nagebootste camera en microfoon, nooit in een gesprek met iemand anders." },
    { title: "De agenda", body: "Een ruimte leest Google Agenda, Microsoft 365 of een agenda op een eigen server die CalDAV spreekt, zoals Nextcloud: dan blijft ook de agenda op je eigen machines. Dat is getest met een nabootsing en met Radicale en Nextcloud in containers, nog niet in een echte ruimte. Ze werkt ook zonder agenda: neem deel met een link of een vergader-ID." },
    { title: "De regels van de vergaderdiensten", body: "Om deel te nemen aan Zoom heeft een ruimte de sleutels van een Zoom Meeting SDK-app nodig. Zoom beoordeelt die app voordat ze mag deelnemen aan vergaderingen die door andere accounts worden gehost." },
    { title: "AI-diensten, als je een gehoste kiest", body: "Vergadernotities kunnen draaien op een model op je eigen netwerk, en dan verlaat niets dat netwerk. Een gehoste aanbieder ontvangt het geluid of de woorden van elke vergadering waarvoor hij wordt gebruikt." },
    { title: "Updates", body: "Een ruimte zoekt op GitHub naar een nieuwere versie van Croom. Met root-toegang tot de computer van de ruimte kun je in plaats daarvan een eigen git-mirror opgeven, en ruimtes op een versie vasthouden; het deurbord haalt zijn app dan uit een lijst met releases die je zelf aanbiedt, of krijgt geen updates. Een update heeft nog steeds de Python-pakketindex en de downloadserver van Playwright nodig, of eigen mirrors daarvan. Is de bron van de updates niet bereikbaar, dan blijft de ruimte draaien op de versie die ze heeft." },
    { title: "Jij", body: "Croom is een jong project, zonder bedrijf erachter en zonder helpdesk. Je installeert en onderhoudt de ruimte zelf, of je vraagt het aan iemand die dat kan." },
  ],
  fitTitle: "Voor organisaties die dingen vertrouwelijk moeten houden",
  fitLead: "Overheden, de zorg, de financiële sector, advocatenkantoren en onderzoekslabs kunnen een vergaderruimte vaak niet laten afhangen van de cloud van een leverancier, of software draaien die niemand mag lezen. Daar past Croom het best.",
  fit: [
    { title: "Elke regel kan worden gecontroleerd", body: "De code is openbaar, onder de Apache 2.0-licentie. Je securityteam kan alles lezen, het vanuit de broncode bouwen en de versie houden die het heeft beoordeeld." },
    { title: "Het draait waar je gegevens al staan", body: "De ruimte, haar sleutels en haar dashboard draaien op je eigen hardware en je eigen netwerk. Met een Jitsi Meet-server van jezelf en vergadernotities op een model van jezelf blijven het gesprek en de notities op je eigen machines. Een gesprek op een BigBlueButton-, La Suite Meet-, Nextcloud Talk- of Element Call-server van jezelf blijft ook op je eigen machines, zonder notities." },
    { title: "Het stuurt niets naar zijn makers", body: "Er zijn geen Croom-servers, er is geen account en er is geen telemetrie van ons. De privacypagina somt regel voor regel op waar een ruimte mee praat." },
    { title: "Niets verandert voordat jij het zegt", body: "Een ruimte installeert een nieuwe versie alleen als iemand op Update drukt. De computer van de ruimte en de Raspberry Pi op tafel keren vanzelf terug naar de vorige versie als de nieuwe niet start." },
  ],
  fitLimits: "Eerlijk over wat nog niet af is: Croom heeft geen certificering, is niet onafhankelijk op beveiliging gecontroleerd en is niet geprobeerd op echte hardware. De pagina's van een ruimte staan open op je lokale netwerk, over gewoon HTTP tenzij een scherm de eigen certificaatautoriteit van de ruimte vertrouwt, en de updates komen van GitHub, tenzij je een eigen mirror opgeeft. Updaten vanaf een mirror is getest met een nabootsing en met Forgejo in een container, niet in een echte organisatie, en de handtekening van commits wordt nog niet gecontroleerd.",
  whatIfTitle: "Als er iets misgaat",
  whatIf: [
    { q: "De internetverbinding valt weg", a: "De eigen pagina's van de ruimte komen van de computer van de ruimte, op je netwerk, dus het tafelscherm en het deurbord gaan nog steeds open. Voor een Zoom- of Google Meet-gesprek is internet nodig, want die diensten staan op internet." },
    { q: "Het dashboard is uitgevallen", a: "Ruimtes nemen ook zonder dashboard deel aan vergaderingen. Het dashboard toont de ruimtes; het laat ze niet draaien." },
    { q: "Een Raspberry Pi gaat kapot", a: "Koop een andere, of gebruik een pc, en installeer de ruimte opnieuw met haar configuratiebestand en haar sleutels." },
    { q: "Een update gaat mis", a: "De computer van de ruimte en de Raspberry Pi op tafel keren vanzelf terug naar de versie die ze daarvoor draaiden, als de nieuwe niet start." },
    { q: "Een vergaderdienst verandert zijn prijs of zijn voorwaarden", a: "De ruimte is geen product van die dienst. Ze neemt deel aan Zoom, aan Google Meet en aan Jitsi Meet op een server die je opgeeft, en je kunt met elk daarvan stoppen zonder de ruimte te vervangen." },
    { q: "Het Croom-project stopt", a: "Niets in een ruimte maakt contact met ons, dus er stopt niets. Je houdt de software, en het recht om die aan te passen." },
  ],
  privacyLink: "Waar een ruimte mee praat, regel voor regel",
  costLink: "Wat een vergaderruimte kost",
  faq: [
    {
      q: "Wat betekent digitale soevereiniteit voor een vergaderruimte?",
      a: "Dat je de ruimte zelf in handen hebt: ze draait op hardware die van jou is, op je eigen netwerk, met software die je kunt lezen, en geen leverancier kan haar uitzetten of bepalen wanneer ze te oud is. Zo is Croom gebouwd. Een gesprek draait nog steeds op de vergaderdienst waaraan je deelneemt. Op een Jitsi Meet-, BigBlueButton-, La Suite Meet-, Nextcloud Talk- of Element Call-server van jezelf is ook die dienst van jou.",
    },
    {
      q: "Houdt Croom mijn vergaderingen binnenshuis?",
      a: "Alleen als de vergadering draait op een Jitsi Meet-, BigBlueButton-, La Suite Meet-, Nextcloud Talk- of Element Call-server die je zelf host. Een Zoom-gesprek draait op de servers van Zoom en een Google Meet-gesprek op die van Google, wat er ook aan deelneemt. Een ruimte neemt ook deel aan Jitsi Meet op een server die je opgeeft, en als die server van jou is, draait het gesprek op je eigen machines. Die deelname is getest met een nabootsing en met een zelfgehoste server in containers, nog niet in een echte ruimte. Hetzelfde geldt voor BigBlueButton op een server van jou, getest met een nabootsing en in vergaderingen op een echte server in containers. En voor La Suite Meet en Nextcloud Talk op een server van jou, getest met een nabootsing en in gesprekken op een echte server in containers. En voor Element Call op een server van jou, een deelname getest met een nabootsing, en één keer gedaan in containers, alleen in het gesprek. In alle gevallen blijft de ruimte zelf binnenshuis: haar software, haar sleutels, haar instellingen en haar dashboard. Vergadernotities volgen, als je ze aanzet, de diensten die je kiest: met een model op je eigen netwerk blijven ook zij binnenshuis. Een kopie van de notities die naar de organisator van een boeking is gemaild, gaat naar waar diens mailbox staat.",
    },
    {
      q: "Werkt een Croom-ruimte zonder internet?",
      a: "Haar eigen pagina's wel, op je netwerk: het tafelscherm en het deurbord gaan nog steeds open. Een Zoom- of Google Meet-gesprek niet, want die diensten staan op internet. Een gesprek op een Jitsi Meet-, BigBlueButton-, La Suite Meet-, Nextcloud Talk- of Element Call-server op je eigen netwerk is niet zonder internet geprobeerd.",
    },
    {
      q: "Stuurt Croom gegevens naar zijn makers?",
      a: "Nee. Er zijn geen Croom-servers, er is geen account en er is geen telemetrie van ons. Een ruimte praat met de vergaderdiensten, met haar agenda, met je eigen dashboard en met GitHub, of de mirror die je opgeeft, voor updates, en met de spraakdienst en het taalmodel die je hebt gekozen, als je vergadernotities aanzet. En met de mailrelay die je opgeeft, als iemand aan tafel vraagt de notities te mailen, en met de map of webhook die je opgeeft, als iemand vraagt ze daarheen te sturen.",
    },
    {
      q: "Is Croom geschikt voor gereguleerde sectoren en vertrouwelijk werk?",
      a: "Het geeft antwoord op wat zij als eerste vragen: code die iedereen kan controleren, een ruimte en een dashboard op je eigen machines, en niets dat naar de makers wordt gestuurd. Croom heeft geen certificering, is niet onafhankelijk op beveiliging gecontroleerd en is niet geprobeerd op echte hardware, dus beoordeel het zoals je alle software beoordeelt die je zelf draait. Een gesprek op Zoom, Google Meet of Teams draait nog steeds op de servers van die bedrijven.",
    },
    {
      q: "Wat gebeurt er met een ruimte met licentie als de licentie afloopt?",
      a: "Dat hangt af van de leverancier. Op de helppagina van Google staat dat Meet hardware waarvan de licenties niet zijn verlengd, niet kan deelnemen aan vergaderingen. Een Croom-ruimte heeft geen licentie, dus er is niets dat kan aflopen.",
    },
  ],
  meta: {
    title: "Digitale soevereiniteit voor vergaderruimtes | Croom",
    description: "Een Croom-ruimte draait op je eigen hardware, zonder licentie om te verlengen, zonder leverancierscloud en zonder account. Wat van jou blijft, en wat niet.",
  },
  sharePoints: [
    "Open source, elke regel kan worden gecontroleerd",
    "Op je eigen machines, zonder leverancierscloud of account",
    "Geen licentie die iemand je kan afnemen",
    "Gesprekken kunnen op je eigen server blijven",
  ],
};

export default COPY;
