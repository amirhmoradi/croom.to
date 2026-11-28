import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS en las páginas de la sala",
    body: "Hoy las páginas de la sala usan HTTP sin cifrar, así que las salas deben estar en una red de confianza. Con HTTPS en los dispositivos, la pantalla de la mesa y el letrero de la puerta estarían protegidos también en una red compartida.",
  },
  "zoom-outside-hosts": {
    title: "Reuniones de Zoom organizadas por otras cuentas, comprobadas en una reunión real",
    body: "El camino está hecho: tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom. Aún no se ha verificado en una reunión real organizada por una cuenta externa.",
  },
  "tv-real-sets": {
    title: "Control del televisor confirmado en aparatos LG y Samsung reales",
    body: "Por ahora, el control del televisor se ha probado con televisores simulados. El siguiente paso es confirmarlo en televisores LG webOS y Samsung Tizen reales.",
  },
  "sd-card-image": {
    title: "Una imagen de tarjeta SD lista para usar",
    body: "Una imagen para copiar en una tarjeta de memoria, de modo que una sala arranque sin ejecutar el instalador a mano.",
  },
  "teams-webex": {
    title: "Microsoft Teams y Webex",
    body: "Unirse a reuniones de Teams y Webex desde la propia sala. Hoy, Laptop mode (modo portátil) cubre esas llamadas.",
  },
  "microsoft-365-calendar": {
    title: "Calendario de Microsoft 365",
    body: "Leer y reservar una sala desde un calendario de Microsoft 365, como hace hoy una sala con Google Calendar.",
  },
  "screens-in-more-languages": {
    title: "Las pantallas de la sala en más idiomas",
    body: "La pantalla de la mesa, el letrero de la puerta y la página del televisor en otros idiomas además del inglés.",
  },
  "door-sign-photos": {
    title: "Tus propias fotografías en el letrero de la puerta",
    body: "Elegir tú mismo las imágenes de fondo del letrero de la puerta.",
  },
  "packaged-installer": {
    title: "Un instalador empaquetado",
    body: "Instalar Croom como un paquete, en lugar de copiar el repositorio y ejecutar un script.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Hoja de ruta",
  title: "Lo que viene",
  lead: "En qué vamos a trabajar a continuación, las ideas que estamos valorando y lo que una sala ya hace. Siendo sinceros, no hay fechas: Croom lo hacen las personas que lo usan.",
  next: "A continuación",
  idea: "Ideas que estamos valorando",
  shipped: "Lo que una sala hace hoy",
  suggest: "Sugerir una idea",
  suggestBody: "¿Echas algo en falta? Abre una incidencia en GitHub. Las ideas son bienvenidas en cualquier idioma.",
  meta: {
    title: "Hoja de ruta: lo que viene en Croom",
    description: "Lo que viene en Croom, la sala de reuniones de código abierto en Raspberry Pi: HTTPS en las páginas de la sala, más servicios de reuniones y lo que ya hace.",
  },
};

export default { items: ITEMS, copy: COPY };
