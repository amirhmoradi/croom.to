import type { SiteCopy } from "@/lib/site-copy";

// Spanish (neutral, informal "tú"). The same promises as in English, not one more.
// Names of buttons on the room's own screens stay in English, as a room shows them until its language is changed;
// the Spanish screens' words are in src/croom/control/static/i18n-es.js.

export const SITE_ES: SiteCopy = {
  ui: {
    langMenu: "Elegir idioma",
    share: "Compartir",
    shareCopied: "Enlace copiado",
    shareLang: (name: string) => `Copiar el enlace a este sitio en ${name}`,
    breadcrumb: "Ruta de navegación",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "Esta página se ha movido.",
  },
  nav: {
    guides: "Guías",
    compare: "Comparativas",
    hardware: "Hardware",
    why: "Por qué Croom",
    privacy: "Privacidad",
    contact: "Contacto",
    menu: "Menú",
    close: "Cerrar el menú",
    github: "GitHub",
    githubLabel: "Croom en GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "una sala de reuniones que es tuya",
  },
  hero: {
    title: "La sala de reuniones que funciona con una Raspberry Pi",
    lead: "Entra, pulsa Join now (unirse ahora) y la llamada aparece en el televisor. Croom es software gratuito y de código abierto para salas de Zoom y Google Meet, con hardware que es tuyo.",
    pills: ["Gratis y de código abierto", "Sin cuenta de Croom", "Funciona en tu red", "Zoom y Google Meet"],
    ctaSetup: "Configurar una sala",
    ctaCode: "Ver el código en GitHub",
    tableAlt: "La pantalla de la mesa de la sala Room 1. Una reunión empieza en 6 minutos, con un botón Join now y las reservas de hoy al lado.",
    signAlt: "El letrero de la puerta de la sala Room 1, con una etiqueta roja In use (en uso) y las reservas de hoy.",
    chipsLabel: "Los tres estados que muestra un letrero de puerta",
    chips: { free: "Libre", soon: "Empieza pronto", busy: "En uso" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Funciona",
    partly: "En parte",
    standIn: "Solo simulado",
    notYet: "Todavía no",
    yes: "Sí",
    no: "No",
    legendTitle: "Qué significan las marcas",
    legend: {
      works: "Ha funcionado en salas reales.",
      partly: "Funciona, con un límite.",
      standIn: "Probado en un contenedor o con una simulación. Todavía no se ha probado con el aparato o el servicio real.",
      no: "No está hecho, o no se admite.",
    },
  },
  landing: {
    startTitle: "Una sala en tres pasos",
    startLead: "Sin panel de control, sin pantalla de mesa y sin ningún archivo que editar.",
    needsLabel: "Qué necesitas",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Una Raspberry Pi o un PC", "Un televisor", "Una cámara USB con micrófono", "Tu móvil o tu portátil"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Ejecuta un solo comando", body: "En el ordenador de la sala. Después, reinícialo." },
      { title: "Lee la dirección en el televisor", body: "El televisor muestra dónde está la página de la sala, con un código QR." },
      { title: "Ábrela en tu móvil", body: "Sigue allí Get started (primeros pasos) y después únete a tu primera llamada." },
    ],
    startCommandLabel: "El comando de instalación",
    startTvAlt: "El televisor de una sala nueva. Dice Set up this room, muestra la dirección de la página de la sala en letras grandes y, al lado, un código QR.",
    startPhoneAlt: "La página de la sala en un móvil. Una lista Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar, Pair the TV.",
    firstCallTitle: "Para la primera llamada, una de estas dos cosas",
    firstCall: ["Una cuenta de Google para la sala, para unirse a Google Meet.", "Las claves de una aplicación Meeting SDK de Zoom, para unirse a Zoom."],
    startNote: "Siendo sinceros, el proyecto todavía no ha probado el inicio rápido en hardware real. Se ejecuta en un contenedor de Debian 13 con cada cambio.",
    startMore: "Todos los pasos, en una sola página",
    roomTitle: "De qué se compone una sala",
    room: {
      caption: "El ordenador de la sala va enchufado al televisor y a la cámara. Las demás pantallas llegan a él por tu red, y cada una es opcional.",
      wired: "Por cable",
      network: "Tu red",
      optional: "Opcional",
      talksTo: "Habla con",
      computer: {
        title: "El ordenador de la sala",
        body: "Una Raspberry Pi o un PC detrás del televisor. Se une a la llamada cuando alguien pulsa Join now.",
      },
      tv: {
        title: "El televisor",
        body: "La reunión, y un protector de pantalla entre reuniones.",
        alt: "El televisor entre reuniones: el nombre de la sala, la hora y la próxima reunión, que empieza en 6 minutos.",
      },
      camera: { title: "Cámara, micrófono, altavoz", body: "Cualquier cámara USB y cualquier altavoz con micrófono." },
      table: {
        title: "La pantalla de la mesa",
        body: "Join now, los controles de la reunión y, protegidos por un PIN, todos los ajustes. Una tableta, o cualquier navegador.",
        alt: "La pantalla de la mesa durante una reunión de Zoom: Mute, Turn camera off, Raise hand, Reactions, los controles de la cámara, el volumen del altavoz y un botón rojo Leave.",
      },
      sign: {
        title: "El letrero de la puerta",
        body: "Verde cuando está libre, ámbar diez minutos antes de una reserva, rojo mientras está en uso.",
        alt: "El letrero de la puerta mientras la sala está en uso: una franja roja en el lateral, una etiqueta roja In use y las reservas de hoy.",
      },
      dashboard: { title: "El panel de control", body: "Todas las salas de un vistazo, en un ordenador tuyo." },
    },
    trustTitle: "No hay nada entre tu sala y sus reuniones",
    trust: [
      { title: "Sin servidores de Croom", body: "La sala habla con Zoom, con Google y con tu propio panel de control." },
      { title: "Sin cuenta de Croom ni licencia de pago", body: "No hay nada que pagar por sala, por mes o por usuario." },
      { title: "Cada línea es pública", body: "Un solo repositorio, bajo la licencia Apache 2.0." },
      { title: "Las claves se quedan en la sala", body: "En el dispositivo, y solo puede leerlas el usuario propio de la sala." },
    ],
    featuresTitle: "Qué hace",
    features: [
      { title: "Zoom, por la vía que Zoom admite", body: "Croom se une mediante el Meeting SDK del propio Zoom, no con un navegador disfrazado." },
      { title: "Google Meet, con su propia identidad", body: "Cada sala se une como su propio usuario de Google Workspace, así que Meet la deja entrar." },
      { title: "Resérvala en la puerta", body: "Use now (usar ahora), Book (reservar), Cancel (cancelar) y End now (terminar ahora) en las propias pantallas de la sala, anotados en el calendario de la sala." },
      { title: "El televisor forma parte de la sala", body: "Croom encuentra el televisor en la red, lo enciende antes de una reunión y pone en la mesa un mando a distancia y un panel táctil." },
      { title: "Una cámara en la que caben todos", body: "Giro, inclinación, zoom, tres posiciones guardadas y Frame people (encuadrar a las personas), para cámaras orientables." },
      { title: "Ajustes sin terminal", body: "Las claves, las comprobaciones, los registros, la wifi y el inicio de sesión de Google están en la pantalla de la mesa, protegidos por un PIN." },
      { title: "Actualizaciones que se deshacen solas", body: "Una sala se actualiza desde la mesa. El ordenador de la sala y la Raspberry Pi de la mesa vuelven solos a la versión anterior si la nueva no arranca." },
      { title: "Un portátil es bienvenido", body: "Para una llamada de Webex, o una reunión de Teams a la que la sala no puede unirse, Laptop mode (modo portátil) presta la cámara y el televisor de la sala a un portátil en la mesa." },
      { title: "Notas de reunión, cuando las quieras", body: "Un resumen, las decisiones y las tareas de una reunión en la sala, o de una llamada en tu propio servidor de Jitsi Meet, con el servicio de IA que elijas. Probadas solo con simulaciones." },
    ],
    worksTitle: "Qué funciona hoy y qué no",
    works: {
      /** Five groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Reuniones",
          rows: [
            { name: "Zoom, en tu propia cuenta" },
            { name: "Zoom, organizadas por otra cuenta", note: "Tu aplicación Meeting SDK debe superar la revisión de Zoom. Aún no se ha verificado en una reunión real." },
            { name: "Google Meet", note: "La sala inicia sesión con su propia cuenta de Google. Solo se ha probado con cuentas de Google Workspace." },
            { name: "Jitsi Meet, en un servidor que tú indiques", note: "Probado con un servidor autoalojado en contenedores. Todavía no en una sala real." },
            { name: "BigBlueButton, en servidores que tú indiques", note: "Probado solo con una simulación. Todavía no con un servidor real ni en una sala real." },
            { name: "La Suite Meet, en servidores que tú indiques", note: "Probado solo con una simulación. Todavía no en una llamada en un servidor real ni en una sala real." },
            { name: "Nextcloud Talk, en servidores que tú indiques", note: "Probado con una simulación, y con un servidor real en contenedores hasta iniciar la llamada. Todavía no en una llamada en un servidor real ni en una sala real." },
            { name: "Microsoft Teams", note: "A través de Azure Communication Services, que tu organización configura y paga. Probado con una simulación, nunca en una reunión real." },
            { name: "Webex", note: "Usa Laptop mode." },
          ],
        },
        {
          title: "Calendarios",
          rows: [
            { name: "Google Calendar", note: "Muestra las reservas, se une a ellas y reserva. Requiere Google Workspace." },
            { name: "Microsoft 365", note: "Muestra las reservas y se une a ellas. Reserva desde las pantallas de la sala cuando la sala tiene permiso para escribir en el buzón de sala." },
            { name: "Tu propio servidor de calendario (CalDAV)", note: "Muestra las reservas, se une a ellas y reserva. Probado con Radicale y Nextcloud en contenedores. Todavía no en una sala real." },
            { name: "Sin calendario", note: "Únete con un enlace o con un ID de reunión." },
          ],
        },
        {
          title: "Ordenadores de sala",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 GB)" },
            { name: "PC con Debian 13 o Ubuntu 24.04 LTS", note: "La instalación está verificada en contenedores. Sin conmutador para el portátil." },
          ],
        },
        {
          title: "Control del televisor desde la mesa",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
        {
          title: "Tus propios sistemas",
          rows: [
            { name: "Sistemas del edificio, por MQTT", note: "Probado con Mosquitto y Home Assistant en contenedores. Nunca con el sistema real de un edificio." },
            { name: "Prometheus, Grafana y avisos", note: "Desde el panel de control. Probado en contenedores con una sala simulada, nunca con un conjunto de salas reales." },
            { name: "Actualizaciones desde tu propio espejo", note: "Probado con Forgejo en un contenedor. Nunca con el espejo real de una organización." },
          ],
        },
      ],
      tvNote: "Cualquier pantalla HDMI muestra la reunión. El control desde la mesa es para estos seis.",
      network: "Las páginas de la sala están abiertas en tu red, sin inicio de sesión. Solo Settings (los ajustes) está protegido por un PIN. Las páginas responden por HTTP sin cifrar y por HTTPS: cada sala tiene su propia autoridad de certificación, y una pantalla queda protegida en cuanto confía en esa autoridad. La aplicación del letrero de la puerta todavía no usa HTTPS, y el HTTPS no se ha probado en dispositivos reales. Mantén las salas en una red de confianza.",
      closing: "Siendo sinceros, Croom es joven. La mayor parte se desarrolló y se usó en salas de reuniones reales, con una Raspberry Pi, en el fork del que procede. Este proyecto todavía no lo ha verificado por sí mismo en hardware real.",
    },
    faqTitle: "Preguntas frecuentes",
    faq: [
      { q: "¿De verdad Croom es gratis?", a: "Sí. El software es gratuito y de código abierto, bajo la licencia Apache 2.0. Pagas el hardware. No hay cuenta de Croom, ni suscripción, ni versión de pago." },
      { q: "¿Qué cuentas necesito?", a: "Ninguna de Croom. Para unirse a Google Meet, la sala necesita una cuenta de Google propia: las salas del proyecto usan usuarios de Google Workspace, y no se ha probado con una cuenta personal. Para unirse a Zoom, necesita las claves de una aplicación Meeting SDK, creada con una cuenta de desarrollador de Zoom. Para unirse a Jitsi Meet, necesita el nombre de tu servidor en Settings (los ajustes), y ninguna cuenta, salvo que el servidor pida un token. Reservar desde las pantallas de la sala requiere un calendario en el que la sala pueda escribir: Google Workspace, o un buzón de sala de Microsoft 365 (solo probado con una simulación)." },
      { q: "¿La sala escucha o graba?", a: "Solo si tú lo activas. La cámara y el micrófono los usa la reunión. Con las notas de reunión activadas en Settings, una persona en la sala puede hacer que la sala tome notas de una reunión: el televisor lo indica, el sonido va al servicio de voz a texto que elegiste y a ningún otro sitio, y se borra en cuanto se ha convertido en palabras." },
      { q: "¿Es seguro ponerlo en la red de mi oficina?", a: "Las páginas de la sala están abiertas a cualquiera que esté en la misma red, para que la pantalla de la mesa y el letrero de la puerta no necesiten iniciar sesión. Los ajustes están protegidos por un PIN. Las páginas responden por HTTP sin cifrar y por HTTPS, con un certificado de la autoridad de la propia sala: una pantalla que confía en esa autoridad queda protegida de quien escuche en la red. Eso todavía no se ha probado en dispositivos reales. Pon las salas en una red de confianza, como harías con una impresora." },
    ],
    guidesTitle: "Guías",
    guidesAll: "Todas las guías",
    originTitle: "Desarrollado en Francia, a la vista de todos",
    originBody: "Croom nació para dejar de alquilar las salas de reuniones a las empresas que venden las reuniones. Lo hacen las personas que lo usan.",
    originBy: "Desarrollado por",
    supportTitle: "Ayuda a mejorarlo",
    supportBody: "¿Has probado Croom con un televisor, una cámara o un panel que nosotros no hemos probado? Cuéntanos qué pasó.",
    supportIssue: "Abrir una incidencia",
    supportContributing: "Leer la guía de contribución",
    cta: "Configurar una sala",
    backHome: "Volver a la página de inicio",
  },
  hardware: {
    title: "Hardware para una sala Croom",
    lead: "Croom es software. Las piezas las compras tú, y la mayoría pueden ser algo que ya tengas.",
    needTitle: "Qué necesitas",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "Una sala",
      note: "Suficiente para una primera llamada.",
      items: [
        "Una Raspberry Pi 4 (4 GB) o 5, o un PC",
        "Un televisor, o cualquier pantalla HDMI",
        "Una cámara USB con micrófono",
        "Tu móvil o tu portátil, como mando",
      ],
    },
    fleet: {
      title: "Varias salas",
      note: "Añade lo que necesite cada sala.",
      items: [
        "Una pantalla de mesa: una tableta, o una segunda Raspberry Pi con pantalla táctil",
        "Un letrero de puerta: cualquier pantalla pequeña con navegador",
        "El panel de control: cualquier ordenador de 64 bits que ejecute Docker",
        "Un archivo de configuración para cada sala",
      ],
    },
    firstCall: "Para su primera llamada, una sala necesita además una cuenta de Google propia, o las claves de una aplicación Meeting SDK de Zoom.",
    tableTitle: "La sala de referencia",
    tableLead: "La sala con la que Croom se desarrolló y se usó, y qué más funciona en cada lugar.",
    colPart: "Pieza",
    colReference: "La sala de referencia usa",
    colOther: "Qué más funciona",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Dispositivo de la sala",
        reference: "Una Raspberry Pi 5, o una Raspberry Pi 4 con 4 GB de memoria, con Raspberry Pi OS de 64 bits con escritorio (Bookworm o Trixie).",
        other: "Un PC (x86-64) con Debian 13 o Ubuntu 24.04 LTS, instalado sin escritorio. Verificado solo en contenedores, todavía no en un PC real.",
      },
      {
        part: "Cámara, micrófono y altavoz",
        reference: "Una Logitech MeetUp. Los controles de cámara de Croom se desarrollaron con ella.",
        other: "Cualquier cámara USB y cualquier altavoz con micrófono sirven para unirse a reuniones. El giro, la inclinación, el zoom y Frame people requieren una cámara orientable.",
      },
      {
        part: "Televisor",
        reference: "Un televisor inteligente LG webOS o Samsung Tizen, para que desde la mesa se pueda encender, cambiar de entrada y ajustar el volumen.",
        other: "Un Sony Bravia, un Roku TV, un Fire TV o un Google TV: consulta la tabla de abajo. Cualquier otra pantalla HDMI muestra la reunión, pero no se puede controlar desde la mesa.",
      },
      {
        part: "Pantalla de la mesa",
        reference: "Una segunda Raspberry Pi con una pantalla táctil de 10,1 pulgadas.",
        other: "Cualquier tableta o portátil con navegador. O un PC con Debian 13 y una pantalla táctil, verificado solo en contenedores.",
      },
      {
        part: "Letrero de la puerta",
        reference: "Un panel de pared SMT1019 con PoE y Android 14, con la aplicación Door Sign. Su barra de LED se ilumina con el color del estado.",
        other: "Cualquier pantalla pequeña con navegador. La barra de LED solo la tiene el panel de pared.",
      },
      {
        part: "Panel de control",
        reference: "Una Raspberry Pi 4 o 5 con 4 GB de memoria o más, dedicada solo a eso.",
        other: "Cualquier ordenador de 64 bits que ejecute Docker. O Kubernetes, con un chart de Helm que nunca se ha instalado en un clúster real. Una sola sala no necesita panel de control.",
      },
      {
        part: "Laptop mode",
        reference: "Un conmutador USB ATEN US234 y un relé cableado a la Raspberry Pi. Un PC no tiene conmutador para el portátil.",
        other: "Prescinde de él si todas las llamadas de la sala son por Zoom, por Google Meet o en tu servidor de Jitsi Meet.",
      },
    ],
    tvTitle: "Televisores que la mesa puede controlar",
    tvLead: "Cualquier pantalla HDMI muestra la reunión. Estos seis, además, se pueden encender y controlar desde la mesa, por tu red.",
    costTitle: "Cuánto cuesta",
    costParas: [
      "El software no cuesta nada. No hay licencia por sala, por mes ni por usuario, y no hay versión de pago.",
      "Pagas el hardware, una sola vez. La página de costes detalla cada pieza con su precio, y compara el total con el de los sistemas de sala con licencia.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "Qué puede hacer la mesa con cada tipo de televisor",
    colTv: "Televisor",
    colOn: "Encender",
    colInput: "Cambiar de entrada",
    colVolume: "Volumen",
    colPointer: "Puntero del televisor",
    colTested: "Probado",
    samsungInput: "Input abre el menú de fuentes del propio televisor.",
    tested: "Este proyecto no ha probado ninguno de los seis con un televisor real. Cada sala confirma su propio televisor la primera vez que se usa.",
  },
  why: {
    title: "Por qué existe Croom",
    lead: "Una sala de reuniones debería servir para cualquier reunión, con un hardware que sea tuyo.",
    sections: [
      {
        title: "Una sala no debería pertenecer a una sola plataforma",
        paras: [
          "La mayoría de los sistemas de sala los venden las mismas empresas que venden las reuniones. Cuestan miles por sala, y después una licencia cada mes. Y atan la sala a una sola plataforma.",
          "Creemos que eso es entenderlo al revés. La sala es tuya. Debería unirse a la reunión a la que te han invitado.",
        ],
      },
      {
        title: "Con una Raspberry Pi basta",
        paras: [
          "Unirse a una videollamada no es un trabajo pesado. Una Raspberry Pi detrás del televisor lo hace. Añade una cámara con micrófono y un navegador en la mesa, y ya tienes una sala.",
        ],
      },
      {
        title: "Abierto, para que puedas leerlo y arreglarlo",
        paras: [
          "Una sala de reuniones tiene dentro una cámara y un micrófono. Deberías poder leer qué hace el software que hay detrás. Cada línea de Croom es pública, bajo la licencia Apache 2.0.",
          "Si algo no encaja con tu sala, puedes cambiarlo, o pedírselo a alguien que sepa. Nadie tiene que esperar a un proveedor.",
        ],
      },
      {
        title: "Siendo sinceros, es joven",
        paras: [
          "Croom no se une a Webex, y nunca se ha unido a una reunión real de Teams: su unión a Teams solo se ha probado con una simulación. Las páginas de la sala no piden inicio de sesión, y el HTTPS solo protege una pantalla que confía en la autoridad de la propia sala, así que las salas deben estar en una red de confianza.",
          "La mayor parte de Croom se desarrolló y se usó en salas de reuniones reales, con una Raspberry Pi. Este proyecto todavía no lo ha verificado por sí mismo en hardware real. Las partes más recientes solo se han probado en contenedores o con simulaciones: el inicio rápido, un PC como ordenador de la sala, el control del televisor, el calendario de Microsoft 365, Jitsi Meet, unirse a Microsoft Teams y las notas de reunión. La página de inicio marca cuál es cuál.",
        ],
      },
      {
        title: "Quién lo desarrolla",
        paras: [
          "Amir Moradi desarrolla Croom en Francia, a la vista de todos: cada cambio es público.",
          "Se apoya en el trabajo de otras personas, a las que se da las gracias en el repositorio. Configura una sala, cuéntanos qué pasó, y tú también ayudas a desarrollarlo.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacidad y seguridad",
    updated: "Actualizado el 8 de diciembre de 2026",
    lead: "Este sitio web no guarda nada sobre ti. Una sala Croom no tiene ninguna nube detrás. Aquí explicamos qué hace cada uno.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "Este sitio web",
        items: [
          "No instala cookies.",
          "No tiene analíticas, ni publicidad, ni rastreo.",
          "No carga nada de otros sitios. Las fuentes, las imágenes y los scripts vienen todos de croom.to.",
          "Guarda una sola cosa en tu navegador: el idioma que elegiste. No se almacena nada más.",
        ],
      },
      {
        title: "El formulario de contacto",
        paras: [
          "El formulario de contacto envía lo que escribes, y la hora a la que lo enviaste, a las personas que mantienen el proyecto. No se añade nada más: ni cookie, ni identificador, ni datos sobre tu navegador.",
          "Pasa por un pequeño servicio de reenvío en contact.croom.to. Es la única dirección fuera de croom.to a la que este sitio web puede conectarse, y solo cuando pulsas Enviar mensaje.",
        ],
      },
      {
        title: "Con quién habla una sala",
        paras: [
          "No hay servidores de Croom, ni cuenta, ni telemetría nuestra. Una sala nunca nos informa de nada. Habla con:",
        ],
        items: [
          "Zoom, para unirse a las reuniones de Zoom.",
          "Google, para el calendario de la sala y para Google Meet.",
          "Un servidor de Jitsi Meet, solo si indicas uno: la sala carga la página de reunión de ese servidor, y de ningún otro.",
          "Servidores de BigBlueButton, solo si los indicas: la sala carga las páginas de la reunión de esos servidores, y de ningún otro. Probado solo con una simulación.",
          "Servidores de La Suite Meet, solo si los indicas: la sala carga las páginas de la llamada de esos servidores, y de ningún otro; el sonido y la imagen de la llamada van al servidor LiveKit que ella indica. Probado solo con una simulación.",
          "Servidores Nextcloud, solo si los indicas para Talk: la sala carga las páginas de la llamada de esos servidores, y una página que sale de ellos termina la unión (una redirección del servidor se carga antes); la página de la llamada también contacta con los servidores de señalización, STUN y TURN que indica el servidor Nextcloud (por defecto stun.nextcloud.com, de Nextcloud GmbH), y con los mosaicos de mapa de OpenStreetMap cuando se comparte una ubicación en el chat. Probado con una simulación, y con un servidor real en contenedores hasta iniciar la llamada.",
          "Tu propio servidor de calendario (CalDAV), solo si la sala lee allí su calendario.",
          "Microsoft, solo si la sala lee un calendario de Microsoft 365.",
          "Azure Communication Services de Microsoft, solo si activas las reuniones de Teams, con la clave de tu organización. La biblioteca de llamadas de Microsoft, que ejecuta la reunión en la página de la sala, envía sus propios datos de uso a Microsoft.",
          "El servicio de voz a texto y el modelo de lenguaje que elegiste, solo mientras una sala toma notas, y cuando alguien pulsa Check en Settings. Las notas de reunión vienen desactivadas, y solo se han probado con simulaciones de esos servicios.",
          "El relé de correo que indiques, solo cuando una persona en la mesa pide enviar las notas de una reunión al organizador de la reserva. El envío de las notas por correo viene desactivado, y solo se ha probado con la simulación de un servidor de correo.",
          "La carpeta o el webhook que indiques para las notas de reunión, solo cuando una persona en la mesa lo marca: el texto de las notas, nunca su enlace y nunca un sonido. Viene desactivado, y se ha probado con simulaciones, y una vez con Nextcloud y un receptor de webhooks en contenedores.",
          "El bróker MQTT que indiques, solo si activas los sistemas del edificio: si la sala está reservada y en uso, cuántas personas hay en ella mientras se cuentan, y cuándo empieza su próxima reserva (su título solo si lo permites). Nunca una imagen ni un sonido. Viene desactivado, y se ha probado con la simulación de un bróker, y una vez con Mosquitto y Home Assistant en contenedores.",
          "El servicio de asistencia que indiques (GLPI, Zammad, una dirección de correo o un webhook), solo si activas Informar de un problema, y solo cuando una persona en la mesa pulsa Enviar: el nombre, la ubicación y la dirección de la sala, su software, lo que está haciendo, sus pantallas de mesa y sus letreros de puerta, los problemas que ha detectado, el número de inventario que le diste, su zona horaria, cuántos avisos y errores ha contado su registro en el último día (nunca una línea del registro), y la nota de la persona, si escribe una. Nunca una imagen ni un sonido, ni nada dicho, mostrado o nombrado en una reunión. Comprobar, en Ajustes, también contacta con el servicio de asistencia, sin enviar nada del estado de la sala. Viene desactivado, y solo se ha probado con simulaciones.",
          "Tu propio panel de control, si tienes uno. No reenvía nada, salvo que le des un webhook para avisos: entonces envía a ese webhook el nombre de una sala, y cuándo se desconectó o volvió.",
          "GitHub, o el espejo que indiques, para buscar una versión más reciente de Croom.",
          "El canal público de datos de ESPN, solo si activas los resultados de fútbol americano en el letrero de la puerta. Vienen desactivados.",
        ],
      },
      {
        title: "Cámara y micrófono",
        paras: [
          "La cámara y el micrófono los usa la reunión, en la propia página de la reunión. Croom no graba ni transcribe una reunión, salvo que las notas de reunión estén activadas en Settings (los ajustes) de la sala y una persona en la sala las inicie después para esa reunión concreta.",
          "Las notas de reunión están desactivadas hasta que tú las actives. Mientras una sala toma notas, su televisor y su pantalla de la mesa lo indican, y en una llamada la sala avisa a las demás personas con su nombre y en el chat. Solo toma notas de una llamada en un servidor de Jitsi Meet que gestionas tú, nunca de una llamada de Zoom, Google Meet o Teams. La sala envía entonces el sonido de esa reunión al servicio de voz a texto que elegiste, y sus palabras al modelo de lenguaje que elegiste, y a nadie más. Si los dos funcionan en tu propia red, nada sale de ella. Si elegiste un servicio alojado, ese servicio recibe el sonido o las palabras y los guarda según sus propias condiciones, y la pantalla de la mesa lo nombra antes de que nadie empiece. En una llamada que tu servidor de Jitsi Meet transcribe por sí mismo, y si también activas eso, la sala no envía ningún sonido: toma las líneas del propio servidor, cada una con el nombre que la persona escribió en la llamada, y a dónde envía el servidor el sonido se configura en el servidor, no en la sala, y el servicio de transcripción que usa puede estar fuera de tu red.",
          "El sonido se borra en cuanto se ha convertido en palabras. Las palabras y las notas se quedan en el ordenador de la sala durante 24 horas, salvo que fijes otro tiempo, y solo se pueden leer con el enlace que la pantalla de la mesa mostró durante la reunión. Después se borran. Nada de ello se nos envía, y nada de ello a tu panel de control. Si una persona en la mesa lo pide, las notas también se envían por correo al organizador de la reserva: esa copia es suya, y la sala no puede borrarla. Si lo marca, las notas también se envían a la carpeta o el webhook que indicaste: esa copia es de tu organización, y la sala tampoco puede borrarla.",
          "Si activas Auto framing (encuadre automático) o el recuento de personas, el ordenador de la sala también mira por sí mismo la imagen de la cámara, para saber dónde están las personas o cuántas hay. Guarda un número, nunca una imagen.",
          "En el panel de pared SMT1019, la aplicación Door Sign puede hacer de cámara para UniFi Protect. Viene desactivado, y sigue así hasta que tú lo actives.",
        ],
      },
      {
        title: "En tu red",
        paras: [
          "Las páginas de la sala están abiertas a cualquiera que esté en la misma red. Es así a propósito: la pantalla de la mesa y el letrero de la puerta no necesitan iniciar sesión.",
          "También significa que cualquiera que pueda llegar al dispositivo de la sala por el puerto 8080 puede controlar una reunión y leer su título, su enlace y quién participa. Solo Settings (los ajustes) está protegido por un PIN, de 4 a 8 dígitos.",
          "Los dispositivos se comunican por HTTP sin cifrar y por HTTPS. Para el HTTPS, cada sala crea una autoridad de certificación propia, sin ningún servicio externo: una pantalla que confía en ella habla con la sala de forma cifrada, y una pantalla que no confía en ella recibe la advertencia de su navegador. La aplicación del letrero de la puerta sigue usando HTTP sin cifrar, y el HTTPS no se ha probado en dispositivos reales. Pon las salas en una red de confianza, como harías con una impresora.",
          "El panel de control también se comunica por HTTP sin cifrar. Un proxy inverso propio puede poner delante TLS y el inicio de sesión de tu organización. Eso no protege las páginas de la sala en el puerto 8080.",
        ],
      },
      {
        title: "Claves",
        paras: [
          "La clave del calendario o la contraseña de tu propio servidor de calendario, las claves de Zoom, la clave de Azure Communication Services para Teams, la clave de un servidor Jitsi Meet que la pida, las claves de los servicios de notas de reunión y la contraseña del relé de correo, la contraseña o el secreto de la carpeta o el webhook al que pueden enviarse las notas, la contraseña del bróker MQTT, la clave del servicio de asistencia para Informar de un problema, la clave de emparejamiento del televisor, la clave propia de la sala para el panel de control y la clave de su propia autoridad de certificación para HTTPS se quedan en el dispositivo de la sala, y solo puede leerlas el usuario propio de la sala. No se nos envían, porque no hay adónde enviarlas.",
        ],
      },
      {
        title: "Cómo comprobarlo tú mismo",
        items: [
          "El código fuente es público: el software de la sala, la aplicación del letrero de la puerta, el panel de control y este sitio web.",
          "Pon una sala en una red que puedas observar y mira a qué se conecta.",
          "La política de seguridad de este sitio web prohíbe a tu navegador conectarse a cualquier lugar que no sea croom.to y el servicio de reenvío del formulario de contacto.",
        ],
      },
    ],
    source: "Código fuente",
  },
  contact: {
    title: "Contacto",
    lead: "¿Una pregunta, una nota sobre hardware o una idea? Escribe a las personas que mantienen Croom.",
    required: "obligatorio",
    name: "Nombre",
    namePlaceholder: "Tu nombre",
    email: "Correo electrónico",
    emailPlaceholder: "you@example.com",
    type: "¿De qué se trata?",
    typePlaceholder: "Elige una opción",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "Pregunta general",
      technical: "Soporte técnico",
      enterprise: "Consulta de empresa",
      partnership: "Colaboración",
      contribution: "Contribuir al proyecto",
      other: "Otro",
    },
    organization: "Organización",
    organizationPlaceholder: "El nombre de tu organización",
    subject: "Asunto",
    subjectPlaceholder: "Unas pocas palabras",
    message: "Mensaje",
    messagePlaceholder: "Cuéntanos más",
    check: (a: number, b: number) => `Comprobación de seguridad: ¿cuánto es ${a} + ${b}?`,
    checkPlaceholder: "La respuesta",
    checkHelp: "Así se evita el spam automático.",
    submit: "Enviar mensaje",
    sending: "Enviando…",
    note: "El formulario envía lo que escribes a las personas que mantienen el proyecto, y nada más.",
    successTitle: "Mensaje enviado",
    successBody: "Gracias por escribir. Respondemos por correo electrónico.",
    errorTitle: "El mensaje no se ha enviado",
    errorCheck: "Esa no es la respuesta correcta a la comprobación de seguridad. Aquí tienes otra.",
    errorGeneric: "Algo ha fallado por el camino. Inténtalo más tarde, o usa una de las otras vías de abajo.",
    otherTitle: "Otras formas de contactarnos",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Preguntas, ideas y conversación general sobre Croom, a la vista de todos.",
    issuesTitle: "Informar de un problema",
    issuesBody: "¿Has encontrado un error, o has probado un hardware que nosotros no? Abre una incidencia en GitHub.",
  },
  guidesUi: {
    title: "Guías",
    lead: "Configura una sala paso a paso: la Raspberry Pi, el calendario, Zoom, Google Meet, Jitsi Meet, el letrero de la puerta, el televisor y el panel de control.",
    read: "Leer la guía",
    faqTitle: "Preguntas frecuentes",
    related: "Sigue leyendo",
    cta: "Consigue Croom en GitHub",
    ctaNote: "Gratis y de código abierto. Sin cuenta de Croom, y sin nada que pagar por sala.",
    updated: (date: string) => `Actualizado el ${date}`,
    allGuides: "Todas las guías",
  },
  compareUi: {
    title: "Croom frente a otros sistemas para salas de reuniones",
    lead: "Comparativas claras y verificadas con los sistemas de sala más usados: cuánto cuesta una sala, a qué reuniones se une y cuándo otro sistema es mejor opción.",
    read: "Leer la comparativa",
    verdictTitle: "En resumen",
    tableTitle: "Cara a cara",
    criterion: "Criterio",
    edgeCroom: "Ventaja de Croom",
    edgeOther: (name: string) => `Ventaja de ${name}`,
    chooseOther: (name: string) => `Cuándo ${name} es mejor opción`,
    chooseCroom: "Cuándo Croom es mejor opción",
    sourcesTitle: "Fuentes",
    checked: (date: string) =>
      `Datos comprobados el ${date} en las páginas públicas de cada empresa. Los productos cambian: si algo ya no es correcto, avísanos en GitHub y lo corregiremos.`,
    disclosure: "Escrito por las personas que hacen Croom. Buscamos ser objetivos y justos: cada afirmación sobre otro producto enlaza a su fuente.",
    allComparisons: "Todas las comparativas",
    related: "Otras comparativas",
  },
  footer: {
    tagline: "La sala de reuniones que funciona con una Raspberry Pi. Gratis y de código abierto.",
    /** One line that explains the name. */
    name: "Croom: una sala de reuniones que es tuya",
    builtBy: "Desarrollado en Francia por",
    icons: "Iconos",
    typeface: "Tipografía",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Agradecimientos",
    source: "Código fuente",
    /** Followed by a link to Cachety. */
    licenseSite: "Código del sitio bajo AGPL-3.0, de",
    licenseCroom: "Croom en sí, bajo Apache-2.0",
  },
  notFound: {
    message: "Esta página no existe.",
    back: "Volver a Croom",
  },
};
