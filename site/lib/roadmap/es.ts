import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Comprobado en hardware real",
    body: "El inicio rápido, un PC como ordenador de la sala, el control del televisor, el calendario de Microsoft 365 y las reservas en él, el paquete del sistema, la imagen de tarjeta SD, el HTTPS en las páginas de la sala, las pantallas de la sala en otros idiomas y la unión a Microsoft Teams solo se han probado en contenedores o con simulaciones. La unión a Jitsi Meet también se probó con un servidor en contenedores. La imagen de tarjeta SD nunca se ha arrancado en una Raspberry Pi, y ninguna sala ha estado en una reunión real de Teams. El siguiente paso es confirmar cada uno de ellos en una sala real.",
  },
  "zoom-outside-hosts": {
    title: "Reuniones de Zoom organizadas por otras cuentas, comprobadas en una reunión real",
    body: "El camino está hecho: tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom. Aún no se ha verificado en una reunión real organizada por una cuenta externa.",
  },
  "ai-with-your-provider": {
    title: "Ayuda de IA en la sala, con el proveedor que tú elijas",
    body: "Notas y un resumen después de una reunión, subtítulos y traducción en directo, con el servicio de IA que elijas o con un modelo que alojes tú mismo. Desactivada mientras no la actives, y la página dirá qué se envía y adónde.",
  },
  "door-sign-https": {
    title: "HTTPS para la aplicación del letrero de la puerta",
    body: "Las páginas de la sala se pueden servir por HTTPS, y una pantalla de la mesa se puede configurar para usarlo. La aplicación del letrero de la puerta todavía habla con la sala por HTTP sin cifrar.",
  },
  "webex": {
    title: "Webex",
    body: "Unirse a reuniones de Webex desde la propia sala. Hoy, Laptop mode (modo portátil) cubre esas llamadas.",
  },
  "settings-in-more-languages": {
    title: "Los ajustes en más idiomas",
    body: "El letrero de la puerta, la página del televisor y las pantallas de uso diario de la mesa siguen el idioma de la sala. Settings (los ajustes) y los mensajes que escribe el software de la sala siguen en inglés.",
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
    description: "Lo que viene en Croom, la sala de reuniones de código abierto en Raspberry Pi: comprobaciones en hardware real, ayuda de IA con el proveedor que elijas y Webex.",
  },
};

export default { items: ITEMS, copy: COPY };
