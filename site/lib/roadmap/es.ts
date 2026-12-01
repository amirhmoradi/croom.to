import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Comprobado en hardware real",
    body: "El inicio rápido, un PC como ordenador de la sala, el control del televisor, el calendario de Microsoft 365 y las reservas en él, el paquete del sistema y la imagen de tarjeta SD solo se han probado en contenedores o con simulaciones. Lo mismo vale para el HTTPS en las páginas de la sala, las pantallas de la sala en otros idiomas, la unión a Microsoft Teams y las notas de reunión. La unión a Jitsi Meet, y la forma en que una sala avisa a una llamada de Jitsi Meet de que toma notas, también se probaron con un servidor en contenedores. La imagen de tarjeta SD nunca se ha arrancado en una Raspberry Pi, ninguna sala ha estado en una reunión real de Teams y ninguna sala ha tomado notas con un micrófono real. El siguiente paso es confirmar cada uno de ellos en una sala real.",
  },
  "zoom-outside-hosts": {
    title: "Reuniones de Zoom organizadas por otras cuentas, comprobadas en una reunión real",
    body: "El camino está hecho: tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom. Aún no se ha verificado en una reunión real organizada por una cuenta externa.",
  },
  "ai-with-your-provider": {
    title: "Más ayuda de IA en la sala, con el proveedor que tú elijas",
    body: "Las notas de reunión ya están disponibles: un resumen, las decisiones y las tareas de una reunión celebrada en la sala, o de una llamada en tu propio servidor de Jitsi Meet, con el servicio de IA que elijas o con un modelo que alojes tú mismo, guardadas en la sala o también enviadas por correo a quien organiza la reunión. Después: subtítulos y traducción en directo. Desactivadas mientras no las actives, y la pantalla de la mesa dice qué se envía y adónde antes de que nadie empiece.",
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
