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
  "caldav-calendars": {
    title: "Calendarios en tu propio servidor",
    body: "Hoy una sala lee Google Calendar o Microsoft 365. Después: un calendario en un servidor que gestiones tú, por CalDAV, como Nextcloud, SOGo o Radicale, con reservas desde la mesa y desde el letrero de la puerta, como con los otros dos.",
  },
  "notes-on-your-network": {
    title: "Notas de reunión en tu propia red, listas para usar",
    body: "Las notas de reunión ya pueden usar un servicio de voz a texto y un modelo de lenguaje en tus propias máquinas. Después: una guía y una configuración lista para poner en marcha ambos en un solo ordenador tuyo, para que nada de lo que se dice en una reunión salga de tu red.",
  },
  "bigbluebutton": {
    title: "BigBlueButton",
    body: "Unirse a reuniones de BigBlueButton en un servidor que tú indiques, desde la propia sala, como con Jitsi Meet. Una llamada en un servidor propio funciona en tus propias máquinas.",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Unirse a llamadas en La Suite Meet, el servicio de videollamadas de código abierto que el Estado francés creó para sus empleados públicos, en un servidor que alojes tú o que indiques.",
  },
  "building-systems": {
    title: "El estado de la sala para los sistemas de tu edificio",
    body: "Si la sala está reservada, si está en uso y cuántas personas hay dentro, enviado por MQTT a Home Assistant o a otro sistema del edificio, para que las luces, la calefacción y las persianas puedan seguirlo. Solo esos datos, nunca una imagen ni un sonido.",
  },
  "fleet-alerts": {
    title: "Alertas y supervisión de las salas",
    body: "El panel de control muestra el estado de cada sala. Después: las mismas cifras para Prometheus y Grafana, y un aviso a un chat o a un teléfono, mediante un webhook, cuando una sala se desconecta.",
  },
  "updates-from-your-mirror": {
    title: "Actualizaciones desde una fuente que tú controlas",
    body: "Una sala instala una versión nueva solo cuando alguien pulsa Update (actualizar), y la descarga de GitHub. Después: actualizaciones desde un espejo en tu propia red, y una versión que tú elijas, para salas que no pueden salir a internet.",
  },
  "webex": {
    title: "Webex",
    body: "Unirse a reuniones de Webex desde la propia sala. Hoy, Laptop mode (modo portátil) cubre esas llamadas.",
  },
  "settings-in-more-languages": {
    title: "Los ajustes en más idiomas",
    body: "El letrero de la puerta, la página del televisor y las pantallas de uso diario de la mesa siguen el idioma de la sala. Settings (los ajustes) y los mensajes que escribe el software de la sala siguen en inglés.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Unirse a llamadas de Nextcloud Talk en tu propio servidor Nextcloud desde la sala.",
  },
  "element-call": {
    title: "Element Call",
    body: "Unirse a reuniones de Element Call, las videollamadas de la red Matrix, en un servidor que gestiones tú.",
  },
  "jitsi-own-transcripts": {
    title: "Notas a partir de la transcripción de tu servidor Jitsi",
    body: "Cuando tu servidor de Jitsi Meet ya transcribe sus llamadas, la sala podría tomar ese texto para sus notas en lugar de grabar la llamada otra vez.",
  },
  "signed-releases": {
    title: "Versiones firmadas y una lista de lo que contienen",
    body: "Una firma con la que comprobar cada versión, y una lista de materiales de software (SBOM) con cada paquete que incluye, para quienes auditan lo que funciona en sus salas.",
  },
  "notes-to-your-tools": {
    title: "Notas de reunión enviadas a tus propias herramientas",
    body: "Hoy las notas se guardan en la sala y se pueden enviar por correo a quien organiza la reunión. Una idea: enviarlas a Nextcloud, La Suite Docs, Outline o una sala de chat que elijas, indicada en la mesa antes de que nadie empiece.",
  },
  "report-a-problem": {
    title: "Avisar de un problema desde la mesa",
    body: "Un botón en la mesa que abre una incidencia en tu servicio de soporte, como GLPI o Zammad, con el estado de la sala adjunto.",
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
    description: "Lo que viene en Croom, la sala de reuniones de código abierto en Raspberry Pi: pruebas en hardware real, calendarios y llamadas en tus servidores, ayuda de IA.",
  },
};

export default { items: ITEMS, copy: COPY };
