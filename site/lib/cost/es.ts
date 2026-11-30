// The cost page, in Spanish (neutral, informal address), translated from lib/cost/en.ts.
// No price is written here: each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Coste",
  home: {
    title: "Lo que ahorras",
    caption: (rooms, years) => `${rooms} salas durante ${years} años, a precios de lista`,
    link: "Todos los precios, y una calculadora",
  },
  title: "Cuánto cuesta una sala de reuniones",
  lead: "Una sala con licencia son unos miles de dólares de hardware, y después una cuota por cada sala, cada año. Una sala Croom es el hardware, comprado una sola vez. Aquí están los precios de lista, con sus fuentes, y una calculadora para tus propias salas.",
  calc: {
    title: "Tus salas, a lo largo de los años",
    lead: "Cambia los números. Todo está a precio de lista, en dólares estadounidenses y sin ningún descuento.",
    rooms: "Salas",
    years: "Años",
    croomRoom: "La sala Croom",
    full: "Barra de cámara y pantalla de mesa",
    small: "Cámara pequeña, y tu móvil como mando",
    chartTitle: (rooms, years) => `Coste de ${rooms} salas durante ${years} años`,
    headline: (amount, name) => `Con Croom gastas ${amount} menos que con ${name}.`,
    legendHardware: "Hardware, comprado una sola vez",
    legendFees: "Cuotas de licencia",
    colSystem: "Sistema",
    colHardware: "Hardware",
    colFees: "Cuotas de licencia",
    colTotal: "Total",
    colVsCroom: "Comparado con Croom",
    dearer: (amount, percent) => `${amount} más. Croom cuesta un ${percent} menos.`,
    cheaper: (amount) => `${amount} menos que Croom`,
    notPublished: "No publicado",
    from: (amount) => `desde ${amount}`,
    googleNote: (kit) => `Google no publica la cuota anual de un dispositivo Meet hardware, así que no hay total. Para un kit, la cifra que da el propio Google es que empiezan en torno a ${kit}.`,
    basicNote: (rooms) => `Teams Rooms Basic es gratis hasta ${rooms} salas, con menos funciones. Microsoft dice que las salas que pasan de ese número necesitan Teams Rooms Pro, y así se cuentan aquí.`,
    listNote: "Para todas las salas con licencia se cuenta la misma barra de vídeo y el mismo controlador táctil.",
  },
  parts: {
    title: "Qué hay en cada precio",
    lead: "Cada pieza, con el precio que mostraba su vendedor el día en que lo miramos.",
    full: "Una sala Croom con barra de cámara y pantalla de mesa",
    small: "La sala Croom más pequeña",
    licensed: "El hardware de una sala con licencia",
    colPart: "Pieza",
    colPrice: "Precio",
    sum: "Total",
    notBuilt: "Siendo sinceros, el proyecto no ha montado ninguna sala con esta lista exacta. La sala con la que se desarrolló Croom usa la Logitech MeetUp anterior y una pantalla táctil de 10,1 pulgadas.",
    feesTitle: "Las cuotas",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} por sala al mes, con facturación anual. Son ${f.zoomYear} por sala al año. Con facturación mensual, son ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} por sala al mes, con pago anual. Son ${f.teamsYear} por sala al año.`,
      `Microsoft Teams Rooms Basic: gratis, hasta ${f.basicRooms} salas, en un dispositivo certificado.`,
      `Google Meet hardware: una licencia y una cuota anual por cada dispositivo. Google no publica el importe.`,
      `Croom: sin licencia y sin cuota.`,
    ],
  },
  leftOut: {
    title: "Lo que estas cifras dejan fuera",
    items: [
      "El televisor, el montaje, los cables, los impuestos y el envío. Toda sala los necesita, funcione con lo que funcione.",
      "Tu tiempo. Una sala Croom la instalas y la cuidas tú. Una sala con licencia viene con el soporte de un proveedor, una garantía y hardware certificado. Eso vale dinero, y no está en estas cifras.",
      "A qué se une cada sala. Zoom Rooms y Teams Rooms se unen a más tipos de reunión que Croom, que se une a Zoom, a Google Meet, a Jitsi Meet en un servidor que tú indiques y a Teams a través de Azure Communication Services (probado solo con una simulación). Cada comparativa dice cuándo el otro sistema es mejor opción.",
      "Las suscripciones que tu gente ya tiene con Zoom, Google o Microsoft. Esas las pagas de todos modos.",
      "Los descuentos. Los distribuidores suelen vender por debajo del precio de lista, y los proveedores negocian cuando las salas son muchas.",
      "La diferencia entre las barras. Para las salas con licencia se cuenta una barra de vídeo que lleva el ordenador dentro. La sala Croom tiene una barra USB del mismo fabricante, y una Raspberry Pi como ordenador.",
    ],
  },
  switch: {
    title: "Una cuota es también un interruptor",
    paras: [
      "Una licencia no solo cuesta dinero. Decide si la sala funciona. La página de ayuda de Google dice que un dispositivo Meet hardware cuya licencia no se renueva no puede unirse a reuniones.",
      "Una sala Croom no tiene ninguna licencia que renovar, así que nadie puede apagarla.",
    ],
    link: "Lo que queda en tus manos",
  },
  faq: (f) => [
    {
      q: "¿Cuánto cuesta una Zoom Room?",
      a: `Zoom publica para la licencia de Zoom Rooms un precio de ${f.zoomMonth} por sala al mes con facturación anual, o de ${f.zoomMonthMonthly} con facturación mensual. El hardware va aparte. Con una barra de vídeo pequeña y un controlador táctil a precio de lista, son ${f.barKit} por la sala, y después ${f.zoomYear} cada año.`,
    },
    {
      q: "¿Cuánto cuesta Microsoft Teams Rooms?",
      a: `Microsoft publica para Teams Rooms Pro un precio de ${f.teamsMonth} por sala al mes, con pago anual. Teams Rooms Basic es gratis hasta ${f.basicRooms} salas, con menos funciones. Los dos necesitan un dispositivo certificado, que se compra aparte.`,
    },
    {
      q: "¿Cuánto cuesta una sala de reuniones con una Raspberry Pi?",
      a: `Con los precios de lista de esta página, ${f.croomSmall} la sala más pequeña: una Raspberry Pi 5, su fuente de alimentación, su ventilador y su tarjeta de memoria, y una cámara con un altavoz con micrófono. Una sala con barra de cámara y pantalla de mesa sale por ${f.croomFull}. El televisor va aparte, como en cualquier sala.`,
    },
    {
      q: "¿Hay algún sistema para salas de reuniones sin suscripción?",
      a: `Sí. Croom no tiene licencia ni cuota: pagas el hardware. Microsoft Teams Rooms Basic también es gratis, hasta ${f.basicRooms} salas en dispositivos certificados.`,
    },
    {
      q: "¿Por qué los precios de la Raspberry Pi son más altos de lo que recordaba?",
      a: "La memoria se encareció en 2025 y 2026, y Raspberry Pi subió sus precios varias veces. Esta página usa lo que mostraba un distribuidor autorizado el día en que lo miramos.",
    },
  ],
  meta: {
    title: "Coste de una sala de reuniones: Croom, Zoom Rooms y Teams",
    description: "Cuánto cuesta una sala de reuniones con los años, a precios de lista y con fuentes: Zoom Rooms, Teams Rooms, Google Meet hardware y una Raspberry Pi con Croom.",
  },
};

export default COPY;
