// The cost page, in German (informal "du", as in lib/locales/de/site.ts).
// A faithful translation of lib/cost/en.ts. No price is written here:
// each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Kosten",
  home: {
    title: "Was du sparst",
    caption: (rooms, years) => `${rooms} Räume über ${years} Jahre, zu Listenpreisen`,
    link: "Alle Preise und ein Rechner",
  },
  title: "Was ein Besprechungsraum kostet",
  lead: "Ein lizenzierter Raum heißt: Hardware für ein paar tausend Dollar, und danach eine Gebühr für jeden Raum, jedes Jahr. Ein Croom-Raum ist die Hardware, einmal gekauft. Hier stehen die Listenpreise mit ihren Quellen und ein Rechner für deine eigenen Räume.",
  calc: {
    title: "Deine Räume, über die Jahre",
    lead: "Ändere die Zahlen. Alles ist zum Listenpreis gerechnet, in US-Dollar und ohne Rabatt.",
    rooms: "Räume",
    years: "Jahre",
    croomRoom: "Der Croom-Raum",
    full: "Kameraleiste und Tischbildschirm",
    small: "Kleine Kamera, dein Handy als Fernbedienung",
    chartTitle: (rooms, years) => `Kosten für ${rooms} Räume über ${years} Jahre`,
    headline: (amount, name) => `Mit Croom gibst du ${amount} weniger aus als mit ${name}.`,
    legendHardware: "Hardware, einmal gekauft",
    legendFees: "Lizenzgebühren",
    colSystem: "System",
    colHardware: "Hardware",
    colFees: "Lizenzgebühren",
    colTotal: "Gesamt",
    colVsCroom: "Im Vergleich zu Croom",
    dearer: (amount, percent) => `${amount} mehr. Croom kostet ${percent} weniger.`,
    cheaper: (amount) => `${amount} weniger als Croom`,
    notPublished: "Nicht veröffentlicht",
    from: (amount) => `ab ${amount}`,
    googleNote: (kit) => `Google veröffentlicht die Jahresgebühr eines Meet-Hardware-Geräts nicht, deshalb gibt es keine Gesamtsumme. Googles eigene Angabe für ein Kit lautet, dass die Preise bei etwa ${kit} beginnen.`,
    basicNote: (rooms) => `Teams Rooms Basic ist für bis zu ${rooms} Räume kostenlos, mit weniger Funktionen. Laut Microsoft brauchen Räume darüber hinaus Teams Rooms Pro, und so sind sie hier gerechnet.`,
    listNote: "Die lizenzierten Räume sind alle mit derselben Videobar und demselben Touch-Controller gerechnet.",
  },
  parts: {
    title: "Was in jedem Preis steckt",
    lead: "Jedes Teil, mit dem Preis, den sein Verkäufer an dem Tag zeigte, an dem wir nachgesehen haben.",
    full: "Ein Croom-Raum mit Kameraleiste und Tischbildschirm",
    small: "Der kleinste Croom-Raum",
    licensed: "Die Hardware eines lizenzierten Raums",
    colPart: "Teil",
    colPrice: "Preis",
    sum: "Summe",
    notBuilt: "Ehrlich gesagt: Das Projekt hat keinen Raum aus genau dieser Liste gebaut. Der Raum, in dem Croom gebaut wurde, nutzt die frühere Logitech MeetUp und ein 10,1-Zoll-Touch-Display.",
    feesTitle: "Die Gebühren",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} pro Raum und Monat, bei jährlicher Abrechnung. Das sind ${f.zoomYear} pro Raum und Jahr. Bei monatlicher Abrechnung sind es ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} pro Raum und Monat, jährlich bezahlt. Das sind ${f.teamsYear} pro Raum und Jahr.`,
      `Microsoft Teams Rooms Basic: kostenlos, für bis zu ${f.basicRooms} Räume, auf einem zertifizierten Gerät.`,
      `Google Meet-Hardware: eine Lizenz und eine Jahresgebühr für jedes Gerät. Google veröffentlicht den Betrag nicht.`,
      `Croom: keine Lizenz und keine Gebühr.`,
    ],
  },
  leftOut: {
    title: "Was in diesen Zahlen fehlt",
    items: [
      "Der Fernseher, die Halterung, die Kabel, Steuern und Versand. Jeder Raum braucht sie, egal womit er läuft.",
      "Deine Zeit. Einen Croom-Raum installierst du selbst, und du kümmerst dich selbst um ihn. Ein lizenzierter Raum kommt mit dem Support eines Herstellers, einer Garantie und zertifizierter Hardware. Das ist Geld wert, und es steht nicht in diesen Zahlen.",
      "Welchen Meetings ein Raum beitritt. Zoom Rooms und Teams Rooms treten mehr Arten von Meetings bei als Croom, das Zoom und Google Meet beitritt, Jitsi Meet auf einem Server, den du angibst, und Teams über Azure Communication Services (nur an einer Simulation getestet). Jede Vergleichsseite sagt, wann das andere System die bessere Wahl ist.",
      "Die Abos, die deine Leute schon bei Zoom, Google oder Microsoft haben. Die bezahlst du so oder so.",
      "Rabatte. Händler verkaufen oft unter dem Listenpreis, und bei vielen Räumen lassen Hersteller mit sich verhandeln.",
      "Der Unterschied zwischen den Kameraleisten. Die lizenzierten Räume sind mit einer Videobar gerechnet, in die der Computer eingebaut ist. Der Croom-Raum hat eine USB-Leiste desselben Herstellers und einen Raspberry Pi als Computer.",
    ],
  },
  switch: {
    title: "Eine Gebühr ist auch ein Schalter",
    paras: [
      "Eine Lizenz kostet nicht nur Geld. Sie entscheidet, ob der Raum funktioniert. Auf Googles Hilfeseite steht, dass ein Meet-Hardware-Gerät, dessen Lizenz nicht verlängert wird, keinen Meetings beitreten kann.",
      "Ein Croom-Raum hat keine Lizenz, die verlängert werden müsste. Also kann ihn niemand abschalten.",
    ],
    link: "Was in deiner Hand bleibt",
  },
  faq: (f) => [
    {
      q: "Was kostet ein Zoom Room?",
      a: `Zoom gibt für die Zoom-Rooms-Lizenz ${f.zoomMonth} pro Raum und Monat an, bei jährlicher Abrechnung, oder ${f.zoomMonthMonthly} bei monatlicher Abrechnung. Die Hardware kommt dazu. Mit einer kleinen Videobar und einem Touch-Controller zum Listenpreis sind das ${f.barKit} für den Raum und danach ${f.zoomYear} jedes Jahr.`,
    },
    {
      q: "Was kostet Microsoft Teams Rooms?",
      a: `Microsoft gibt für Teams Rooms Pro ${f.teamsMonth} pro Raum und Monat an, jährlich bezahlt. Teams Rooms Basic ist für bis zu ${f.basicRooms} Räume kostenlos, mit weniger Funktionen. Beide brauchen ein zertifiziertes Gerät, das separat gekauft wird.`,
    },
    {
      q: "Was kostet ein Besprechungsraum mit einem Raspberry Pi?",
      a: `Zu den Listenpreisen auf dieser Seite ${f.croomSmall} für den kleinsten Raum: ein Raspberry Pi 5 mit Netzteil, Kühler und Speicherkarte und eine Kamera mit Freisprecheinrichtung. Ein Raum mit Kameraleiste und Tischbildschirm kommt auf ${f.croomFull}. Der Fernseher kommt dazu, wie in jedem Raum.`,
    },
    {
      q: "Gibt es ein Raumsystem für Besprechungsräume ohne Abo?",
      a: `Ja. Croom hat keine Lizenz und keine Gebühr: Du bezahlst die Hardware. Microsoft Teams Rooms Basic ist ebenfalls kostenlos, für bis zu ${f.basicRooms} Räume auf zertifizierten Geräten.`,
    },
    {
      q: "Warum sind die Preise für den Raspberry Pi höher, als ich sie in Erinnerung habe?",
      a: "Speicherchips sind 2025 und 2026 teurer geworden, und Raspberry Pi hat seine Preise mehrmals angehoben. Diese Seite nutzt, was ein zugelassener Händler an dem Tag zeigte, an dem wir nachgesehen haben.",
    },
  ],
  meta: {
    title: "Besprechungsraum-Kosten: Croom, Zoom Rooms, Teams Rooms",
    description: "Was ein Besprechungsraum über Jahre kostet, zu Listenpreisen mit Quellen: Zoom Rooms, Microsoft Teams Rooms, Google Meet-Hardware und Raspberry Pi mit Croom.",
  },
};

export default COPY;
