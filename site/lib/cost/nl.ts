// The cost page, in Dutch (the Netherlands and Flanders), with "je" throughout.
// No price is written here: each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Kosten",
  home: {
    title: "Wat je bespaart",
    caption: (rooms, years) => `${rooms} ruimtes over ${years} jaar, tegen catalogusprijzen`,
    link: "Elke prijs, en een rekentool",
  },
  title: "Wat een vergaderruimte kost",
  lead: "Een ruimte met licentie kost een paar duizend dollar aan hardware, en daarna licentiekosten voor elke ruimte, elk jaar. Bij een Croom-ruimte betaal je de hardware, één keer. Hier staan de catalogusprijzen, met hun bronnen, en een rekentool voor je eigen ruimtes.",
  calc: {
    title: "Jouw ruimtes, over de jaren",
    lead: "Pas de getallen aan. Alles is tegen catalogusprijs, in Amerikaanse dollars, zonder korting.",
    rooms: "Ruimtes",
    years: "Jaren",
    croomRoom: "De Croom-ruimte",
    full: "Camerabalk en tafelscherm",
    small: "Kleine camera, je telefoon als afstandsbediening",
    chartTitle: (rooms, years) => `Kosten van ${rooms} ruimtes over ${years} jaar`,
    headline: (amount, name) => `Met Croom geef je ${amount} minder uit dan met ${name}.`,
    legendHardware: "Hardware, één keer gekocht",
    legendFees: "Licentiekosten",
    colSystem: "Systeem",
    colHardware: "Hardware",
    colFees: "Licentiekosten",
    colTotal: "Totaal",
    colVsCroom: "Vergeleken met Croom",
    dearer: (amount, percent) => `${amount} meer. Croom kost ${percent} minder.`,
    cheaper: (amount) => `${amount} minder dan Croom`,
    notPublished: "Niet gepubliceerd",
    from: (amount) => `vanaf ${amount}`,
    googleNote: (kit) => `Google publiceert de jaarlijkse kosten van een Meet hardware-apparaat niet, dus er is geen totaal. Google zegt zelf dat een kit begint rond ${kit}.`,
    basicNote: (rooms) => `Teams Rooms Basic is gratis voor maximaal ${rooms} ruimtes, met minder functies. Volgens Microsoft hebben ruimtes daarboven Teams Rooms Pro nodig, en zo zijn ze hier meegeteld.`,
    listNote: "Voor alle ruimtes met licentie is gerekend met dezelfde videobar en dezelfde aanraakcontroller.",
  },
  parts: {
    title: "Wat er in elke prijs zit",
    lead: "Elk onderdeel, met de prijs die de verkoper toonde op de dag dat we keken.",
    full: "Een Croom-ruimte met een camerabalk en een tafelscherm",
    small: "De kleinste Croom-ruimte",
    licensed: "De hardware van een ruimte met licentie",
    colPart: "Onderdeel",
    colPrice: "Prijs",
    sum: "Totaal",
    notBuilt: "Eerlijk is eerlijk: het project heeft geen ruimte gebouwd met precies deze lijst. De ruimte waarop Croom is gebouwd, gebruikt de eerdere Logitech MeetUp en een aanraakscherm van 10,1 inch.",
    feesTitle: "De licentiekosten",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} per ruimte per maand, jaarlijks gefactureerd. Dat is ${f.zoomYear} per ruimte per jaar. Maandelijks gefactureerd is het ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} per ruimte per maand, per jaar betaald. Dat is ${f.teamsYear} per ruimte per jaar.`,
      `Microsoft Teams Rooms Basic: gratis, voor maximaal ${f.basicRooms} ruimtes, op een gecertificeerd apparaat.`,
      `Google Meet hardware: een licentie en jaarlijkse kosten voor elk apparaat. Google publiceert het bedrag niet.`,
      `Croom: geen licentie en geen kosten.`,
    ],
  },
  leftOut: {
    title: "Wat niet in deze cijfers zit",
    items: [
      "De tv, de bevestiging, de kabels, belasting en verzendkosten. Elke ruimte heeft ze nodig, welk systeem er ook op draait.",
      "Je tijd. Een Croom-ruimte installeer en onderhoud je zelf. Bij een ruimte met licentie krijg je de ondersteuning van een leverancier, garantie en gecertificeerde hardware. Dat is geld waard, en het zit niet in deze cijfers.",
      "Waaraan elke ruimte deelneemt. Zoom Rooms en Teams Rooms nemen deel aan meer soorten vergaderingen dan Croom, dat deelneemt aan Zoom, aan Google Meet, aan Jitsi Meet op een server die je opgeeft, en aan Teams via Azure Communication Services (alleen getest met een nabootsing). Op elke vergelijkingspagina staat wanneer het andere systeem de betere keuze is.",
      "De abonnementen die je mensen al hebben bij Zoom, Google of Microsoft. Die betaal je hoe dan ook.",
      "Kortingen. Wederverkopers verkopen vaak onder de catalogusprijs, en leveranciers onderhandelen als het om veel ruimtes gaat.",
      "Het verschil tussen de camerabalken. Voor de ruimtes met licentie is gerekend met een videobar waarin de computer is ingebouwd. De Croom-ruimte heeft een USB-balk van dezelfde fabrikant, en een Raspberry Pi als computer.",
    ],
  },
  switch: {
    title: "Licentiekosten zijn ook een schakelaar",
    paras: [
      "Een licentie kost niet alleen geld. Ze bepaalt ook of de ruimte werkt. Op de helppagina van Google staat dat een Meet hardware-apparaat waarvan de licentie niet is verlengd, niet kan deelnemen aan vergaderingen.",
      "Een Croom-ruimte heeft geen licentie om te verlengen, dus niemand kan haar uitzetten.",
    ],
    link: "Wat je in eigen hand houdt",
  },
  faq: (f) => [
    {
      q: "Wat kost een Zoom Room?",
      a: `Zoom vermeldt de Zoom Rooms-licentie voor ${f.zoomMonth} per ruimte per maand bij jaarlijkse facturering, of ${f.zoomMonthMonthly} bij maandelijkse facturering. De hardware komt er apart bij. Met een kleine videobar en een aanraakcontroller tegen catalogusprijs is dat ${f.barKit} voor de ruimte, en daarna elk jaar ${f.zoomYear}.`,
    },
    {
      q: "Wat kost Microsoft Teams Rooms?",
      a: `Microsoft vermeldt Teams Rooms Pro voor ${f.teamsMonth} per ruimte per maand, per jaar betaald. Teams Rooms Basic is gratis voor maximaal ${f.basicRooms} ruimtes, met minder functies. Voor beide heb je een gecertificeerd apparaat nodig, dat je apart koopt.`,
    },
    {
      q: "Wat kost een vergaderruimte met een Raspberry Pi?",
      a: `Tegen de catalogusprijzen op deze pagina ${f.croomSmall} voor de kleinste ruimte: een Raspberry Pi 5, met voeding, koeler en geheugenkaart, en een camera met een speakerphone. Een ruimte met een camerabalk en een tafelscherm komt op ${f.croomFull}. De tv komt er nog bij, zoals in elke ruimte.`,
    },
    {
      q: "Bestaat er een systeem voor vergaderruimtes zonder abonnement?",
      a: `Ja. Voor Croom is er geen licentie en zijn er geen kosten: je betaalt voor de hardware. Microsoft Teams Rooms Basic is ook gratis, voor maximaal ${f.basicRooms} ruimtes op gecertificeerde apparaten.`,
    },
    {
      q: "Waarom zijn de prijzen van de Raspberry Pi hoger dan ik me herinner?",
      a: "Geheugen is in 2025 en 2026 duurder geworden, en Raspberry Pi heeft zijn prijzen meerdere keren verhoogd. Deze pagina gebruikt wat een erkende wederverkoper toonde op de dag dat we keken.",
    },
  ],
  meta: {
    title: "Kosten vergaderruimte: Croom, Zoom Rooms, Teams Rooms",
    description: "Wat een vergaderruimte over de jaren kost, tegen catalogusprijzen met bronnen: Zoom Rooms, Teams Rooms, Google Meet hardware en een Raspberry Pi met Croom.",
  },
};

export default COPY;
