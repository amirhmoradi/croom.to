import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS en las páginas de la sala",
    body: "Hoy las páginas de la sala usan HTTP sin cifrar, así que las salas deben estar en una red de confianza. Con HTTPS en los dispositivos, la pantalla de la mesa y el letrero de la puerta estarían protegidos también en una red compartida.",
  },
  "real-hardware": {
    title: "Comprobado en hardware real",
    body: "El inicio rápido, un PC como ordenador de la sala, el control del televisor y el calendario de Microsoft 365 solo se han probado en contenedores o con simulaciones. El siguiente paso es confirmar cada uno de ellos en una sala real.",
  },
  "zoom-outside-hosts": {
    title: "Reuniones de Zoom organizadas por otras cuentas, comprobadas en una reunión real",
    body: "El camino está hecho: tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom. Aún no se ha verificado en una reunión real organizada por una cuenta externa.",
  },
  "sd-card-image": {
    title: "Una imagen de tarjeta SD lista para usar",
    body: "Una imagen para copiar en una tarjeta de memoria, de modo que una sala arranque sin ejecutar el instalador a mano.",
  },
  "self-hosted-meetings": {
    title: "Reuniones en un servicio que alojas tú mismo",
    body: "Unirse a Jitsi Meet, para que la propia llamada pueda funcionar en un servidor tuyo. Hoy una sala se une a Zoom y a Google Meet, cuyas llamadas funcionan en sus servidores.",
  },
  "ai-with-your-provider": {
    title: "Ayuda de IA en la sala, con el proveedor que tú elijas",
    body: "Notas y un resumen después de una reunión, subtítulos y traducción en directo, con el servicio de IA que elijas o con un modelo que alojes tú mismo. Desactivada mientras no la actives, y la página dirá qué se envía y adónde.",
  },
  "teams-webex": {
    title: "Microsoft Teams y Webex",
    body: "Unirse a reuniones de Teams y Webex desde la propia sala. Hoy, Laptop mode (modo portátil) cubre esas llamadas.",
  },
  "microsoft-365-calendar": {
    title: "Reservar en un calendario de Microsoft 365",
    body: "Hoy una sala lee un calendario de sala de Microsoft 365. Para reservarla desde las pantallas de la sala sigue haciendo falta Google Calendar.",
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
    body: "Instalar Croom como un paquete del sistema, en lugar de ejecutar el script de instalación.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Hoja de ruta",
  title: "Lo que viene",
  lead: "Lo que viene a continuación, lo que estamos valorando y lo que una sala ya hace. Siendo sinceros, no hay fechas: Croom lo hacen las personas que lo usan.",
  next: "A continuación",
  idea: "Ideas que estamos valorando",
  shipped: "Lo que una sala hace hoy",
  suggest: "Sugerir una idea",
  suggestBody: "¿Echas algo en falta? Abre una incidencia en GitHub. Las ideas son bienvenidas en cualquier idioma.",
  meta: {
    title: "Hoja de ruta: lo que viene en Croom",
    description: "Lo que viene en Croom, la sala de reuniones de código abierto en Raspberry Pi: HTTPS en sus páginas, Jitsi Meet y ayuda de IA con el proveedor que elijas.",
  },
};

export default { items: ITEMS, copy: COPY };
