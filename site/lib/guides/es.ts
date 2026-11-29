import type { Guide } from "./types";

// Spanish guides (neutral Spanish, informal "tú"), translated from lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Names of buttons and screens stay in English, as they appear on the product's own screens
// and in the consoles the English guides were written against; a translation follows in parentheses
// where it helps.
// 10.0.0.21 stands for the room device's address and 10.0.0.50 for the dashboard's, as in the manuals.

export const GUIDES_ES: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "Cómo convertir una Raspberry Pi en un sistema de sala de reuniones",
    metaTitle: "Una Raspberry Pi como sistema de sala de reuniones",
    description:
      "Convierte una Raspberry Pi detrás del televisor en un sistema de sala de reuniones: un comando, la dirección en el televisor, una llamada y las pantallas.",
    intro:
      "Croom convierte una Raspberry Pi, colocada detrás del televisor de la sala, en un sistema de sala de reuniones para Zoom y Google Meet. Empieza por el inicio rápido: una sala, un comando. Para varias salas, cada sala recibe una configuración preparada, más abajo.",
    body: [
      { type: "h2", text: "Qué necesitas" },
      {
        type: "list",
        items: [
          "Una Raspberry Pi 4 (4 GB) o una Pi 5, la fuente de alimentación oficial y una tarjeta microSD de 32 GB. Un PC puede ocupar su lugar, con Debian 13 o Ubuntu 24.04 LTS instalado sin escritorio: esa instalación está verificada solo en contenedores, todavía no en un PC real.",
          "Un cable HDMI hasta el televisor de la sala, y una cámara USB y un altavoz con micrófono. Croom está desarrollado sobre la Logitech MeetUp; cualquier cámara USB y altavoz con micrófono sirve para unirse a reuniones.",
          "Tu móvil o tu portátil, en la misma red que el ordenador de la sala.",
          "Para la primera llamada, una de estas dos cosas: una cuenta de Google para la sala, para unirse a Google Meet, o las claves de una aplicación Meeting SDK de Zoom, para unirse a Zoom.",
        ],
      },
      { type: "h2", text: "Graba Raspberry Pi OS" },
      {
        type: "steps",
        items: [
          "En tu ordenador, abre Raspberry Pi Imager. Elige tu modelo de Pi, después Raspberry Pi OS (64-bit) con escritorio, y tu tarjeta microSD.",
          "Cuando Imager ofrezca personalizar, pon un nombre de equipo como croom-room-1, el usuario pi con una contraseña que guardes, tu red wifi y tu zona horaria, y activa SSH. Graba la tarjeta.",
          "Mete la tarjeta en la Pi. Conecta el televisor por HDMI y la cámara y el altavoz por USB, y después la corriente. Espera a que aparezca el escritorio en el televisor.",
          "Abre Preferences (preferencias), después Raspberry Pi Configuration, después System (sistema), y activa Auto Login (inicio de sesión automático), para que la sala vuelva sola después de un corte de luz.",
        ],
      },
      { type: "h2", text: "Inicio rápido: una sala" },
      {
        type: "p",
        text: "Abre un terminal en el ordenador de la sala, o conéctate por SSH, como su usuario habitual. No hay ningún archivo que editar:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Tarda varios minutos: descarga el software de la sala y un navegador. Si no le das un nombre, la sala toma el nombre de la máquina. Para ponerle uno, termina la primera línea de esta otra manera:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Después del reinicio, el televisor muestra Set up this room (configura esta sala) y la dirección de la página de la sala en letras grandes, con la misma dirección en forma de código QR al lado.",
          "Abre la dirección en tu móvil o en tu portátil, o apunta al código con la cámara del móvil. En una sala nueva, la página de la sala muestra Get started (primeros pasos).",
          "Para Google Meet, toca Sign in to Google (iniciar sesión en Google). La primera vez, eliges un PIN de 4 a 8 dígitos. La página de inicio de sesión de Google se abre en el televisor, tu móvil se convierte en un panel táctil para manejarla, y Type on the TV (escribir en el televisor) hace aparecer un teclado. Inicia sesión con la cuenta de Google de la sala y después toca Done (listo).",
          "Para Zoom, toca Add Zoom keys (añadir las claves de Zoom) y después Type the keys (escribir las claves). Introduce la clave del SDK y el secreto del SDK, toca Save the keys (guardar las claves) y después Restart now (reiniciar ahora).",
          "En Join with a link (unirse con un enlace), pega un enlace o escribe un ID de reunión de Zoom o un código de Meet, y toca Join (unirse). El televisor muestra la reunión, y tu móvil sus controles.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Después de la primera llamada de la sala, el televisor vuelve a su protector de pantalla y Get started desaparece de la página de la sala. Un calendario, el control del televisor, una pantalla de mesa, un letrero de puerta y el panel de control se pueden añadir más adelante, cada uno por separado: todo está en Options (opciones) y después Settings (ajustes).",
      },
      {
        type: "warning",
        text: "Siendo sinceros, el proyecto todavía no ha probado el inicio rápido en hardware real. Se ejecuta en un contenedor de Debian 13 con cada cambio, hasta la dirección en el televisor y Get started en la página de la sala.",
      },
      { type: "h2", text: "Varias salas: una configuración preparada" },
      {
        type: "p",
        text: "Para varias salas, configura primero el panel de control de Croom: la configuración de cada sala pide su dirección y un token. Da a cada Pi una dirección fija en tu router (una reserva DHCP), para que las demás pantallas siempre la encuentren. Después, en un terminal en la Pi, como el usuario del escritorio, descarga el software y crea el archivo de configuración de la sala:",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "En el archivo, pon el nombre de la sala y sustituye los tres valores REPLACE: la dirección del panel de control en el puerto 3001, el token de registro de la página Provisioning del panel de control, y la dirección del calendario de Google de la sala. Si dejas la dirección del calendario como está, la sala funciona solo con enlaces escritos a mano hasta que la añadas en Settings (ajustes). Después instala y arranca la sala:",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "El instalador tarda de 10 a 20 minutos. Ejecútalo con sudo desde la cuenta del usuario del escritorio, porque el servicio se ejecuta como ese usuario. Cuando el servicio ha arrancado, el protector de pantalla de la sala llena el televisor con el nombre de la sala, su estado y la hora.",
      },
      {
        type: "p",
        text: "Después abre http://croom-room-1.local:8080, o la dirección IP de la Pi seguida de :8080, en un portátil o un móvil conectado a la red de la oficina. Toca Options y después Settings: la primera vez, te pide que elijas un PIN de 4 a 8 dígitos, que abre todos los ajustes de la sala. Siendo sinceros, puede que un primer intento de unirse sea rechazado. Zoom rechaza la sala por ser un invitado automatizado hasta que sus claves de Zoom están en el dispositivo, y Google Meet necesita que la sala inicie sesión una vez como su propio usuario de Google Workspace. Cada uno tiene su guía, igual que Google Calendar.",
      },
      { type: "h2", text: "Apunta una pantalla de mesa y un letrero de puerta al dispositivo" },
      {
        type: "p",
        text: "Ninguna de las dos pantallas va cableada a la Pi: cada una solo necesita un navegador, corriente y la red. Para una pantalla de mesa en una segunda Raspberry Pi con pantalla táctil, clona en ella el repositorio como antes y ejecuta esto con la dirección de la Pi de la sala:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "A partir de entonces, la página de la sala se abre a pantalla completa en cada inicio de sesión, con su propio teclado en pantalla. En ella, toca Options, después Settings, después Software, y toca Allow (permitir) junto a la nueva Pi, bajo Devices waiting to join (dispositivos que esperan para unirse). En una tableta, pon esa misma dirección como página de inicio del navegador en modo quiosco. Para la puerta, pon como página de inicio de una pantalla pequeña esa dirección terminada en /sign, por ejemplo http://10.0.0.21:8080/sign. Usa la dirección IP en las pantallas: muchas tabletas no resuelven los nombres .local.",
      },
      {
        type: "warning",
        text: "Las páginas de la sala están abiertas en la red local a propósito, por HTTP sin cifrar. Cualquiera que pueda llegar al puerto 8080 puede controlar una reunión y leer su título. Solo Settings está protegido por el PIN. Pon las salas en una red de confianza.",
      },
    ],
    faq: [
      {
        q: "¿Qué Raspberry Pi y qué sistema necesita?",
        a: "Una Raspberry Pi 4 con 4 GB o una Pi 5, con Raspberry Pi OS de 64 bits con escritorio, Bookworm o Trixie. O un PC (x86-64) con Debian 13 o Ubuntu 24.04 LTS, instalado sin escritorio: esa instalación está verificada solo en contenedores, y un PC no tiene conmutador para el portátil.",
      },
      {
        q: "¿La sala se une sola a las reuniones?",
        a: "No. Nada entra en una reunión ni sale de ella por sí solo. Alguien pulsa Join now (unirse ahora), que se ofrece desde diez minutos antes de una reserva.",
      },
      {
        q: "¿Puede unirse a Microsoft Teams o Webex?",
        a: "Todavía no. La sala se une a Zoom y a Google Meet. Para otras llamadas, Laptop mode (modo portátil) puede prestar la cámara y el televisor de la sala a un portátil en la mesa, en las salas equipadas con su conmutador USB.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "Cómo conectar una sala de reuniones a Google Calendar",
    metaTitle: "Cómo conectar una sala de reuniones a Google Calendar",
    description:
      "Muestra las reservas de Google Calendar de una sala en sus pantallas: recursos de sala, una cuenta de servicio y su clave, compartir cada calendario.",
    intro:
      "Croom lee el calendario de Google Workspace propio de cada sala, así que las reservas aparecen en la pantalla de la mesa y en el letrero de la puerta, y Join now (unirse ahora) se une a ellas. La parte de Google se hace una sola vez para todas las salas y lleva unos 30 minutos. La parte del dispositivo lleva unos cinco minutos por sala.",
    body: [
      { type: "h2", text: "Crea las salas como recursos" },
      {
        type: "p",
        text: "Necesitas un superadministrador de Google Workspace, o alguien que pueda gestionar Buildings and resources (edificios y recursos) y crear un proyecto de Google Cloud.",
      },
      {
        type: "steps",
        items: [
          "Abre la consola de administración en admin.google.com, después Directory (directorio), después Buildings and resources, después Manage resources (gestionar recursos).",
          "En Buildings (edificios), pulsa Add building (añadir edificio) una vez y rellena el nombre, la dirección y las plantas.",
          "En Resources (recursos), pulsa Add new resource (añadir recurso) para cada sala. Elige la categoría Meeting space (room) y el tipo Conference room, y ponle el mismo nombre que usa el dispositivo, por ejemplo Room 1.",
          "Abre cada sala y copia su Resource email (correo del recurso), que termina en @resource.calendar.google.com. Esta es la dirección del calendario de la sala.",
        ],
      },
      { type: "h2", text: "Crea una cuenta de servicio y su clave" },
      {
        type: "steps",
        items: [
          "Abre la consola de Cloud en console.cloud.google.com, crea un proyecto nuevo llamado Croom y asegúrate de que está seleccionado.",
          "Ve a APIs & Services, después Library (biblioteca), busca Google Calendar API y pulsa Enable (habilitar).",
          "Ve a IAM & Admin, después Service accounts (cuentas de servicio). Pulsa Create service account (crear cuenta de servicio), llámala croom-rooms, pulsa Create and continue (crear y continuar), sáltate los roles y pulsa Done (listo).",
          "Abre la cuenta, ve a Keys (claves), pulsa Add key (añadir clave), después Create new key (crear clave nueva), y elige JSON. Se descarga un archivo. Cámbiale el nombre a google-service-account.json.",
          "Copia el correo de la cuenta. Termina en .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "Si Google dice que no se permite crear claves, es que está activa la política de la organización Disable service account key creation (inhabilitar la creación de claves de cuentas de servicio), que es el valor predeterminado en las organizaciones de Google Cloud más recientes. En IAM & Admin, después Organization policies (políticas de la organización), desactiva su aplicación para el proyecto Croom y vuelve a crear la clave.",
      },
      {
        type: "warning",
        text: "La clave es una contraseña para los calendarios de las salas. No la envíes por correo ni por chat, cópiala directamente a los dispositivos y borra después la copia descargada.",
      },
      { type: "h2", text: "Comparte el calendario de cada sala" },
      {
        type: "steps",
        items: [
          "Una sola vez, en la consola de administración, ve a Apps, después Google Workspace, después Calendar, después Sharing settings (ajustes de uso compartido). En External sharing options for secondary calendars (opciones de uso compartido externo de los calendarios secundarios), elige Share all information, and outsiders can change calendars (compartir toda la información, y las personas externas pueden cambiar los calendarios). Los calendarios de sala cuentan como calendarios secundarios, y la cuenta de servicio es una dirección externa.",
          "Abre calendar.google.com. Junto a Other calendars (otros calendarios) pulsa +, elige Browse resources (explorar recursos) y marca las salas.",
          "Para cada sala, abre Settings and sharing (configuración y uso compartido). En Share with specific people or groups (compartir con determinadas personas o grupos), añade el correo de la cuenta de servicio y pon el permiso Make changes to events (hacer cambios en los eventos).",
        ],
      },
      {
        type: "p",
        text: "Make changes to events es el permiso adicional que necesitan las reservas hechas desde las pantallas. Una sala compartida con See all event details (ver todos los detalles de los eventos) muestra sus reservas, pero no se puede reservar desde el letrero de la puerta ni desde la mesa: lo que se reserva allí se queda en el dispositivo hasta que se cambie el uso compartido.",
      },
      { type: "h2", text: "Pon la clave en el dispositivo desde Settings" },
      {
        type: "steps",
        items: [
          "En la pantalla de la mesa, o en el navegador de un portátil en la dirección de la página de la sala, toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Calendar.",
          "Introduce la dirección del calendario de la sala.",
          "Entrega la clave con Upload from a laptop (subir desde un portátil), o con From USB stick (desde una memoria USB), con el archivo .json en la carpeta raíz de una memoria conectada a la Pi de la sala. Después, la página solo muestra de quién es la clave y cuándo se guardó.",
          "La página dice Saved: applies after a restart (guardado: se aplica tras reiniciar). Toca Restart now (reiniciar ahora).",
        ],
      },
      { type: "h2", text: "Compruébalo" },
      {
        type: "p",
        text: "Abre Settings, después Check (comprobar), y toca Calendar. La respuesta indica la cuenta con la que se conectó, el calendario de la sala y las próximas reservas, y dice si el letrero de la puerta y la página de la sala pueden reservar en este calendario. La misma comprobación se ejecuta desde un terminal en la Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Después crea un evento de prueba en Google Calendar para dentro de unos minutos, con la sala añadida en Rooms (salas) y un enlace de Google Meet o de Zoom. En menos de un minuto, la página de la sala lo muestra bajo Today (hoy), y diez minutos antes del inicio muestra Join now.",
      },
    ],
    faq: [
      {
        q: "¿Funciona sin Google Workspace?",
        a: "Esta guía lo necesita: cada sala es un recurso de sala en la consola de administración de Google Workspace. En su lugar, una sala puede leer un buzón de sala de Microsoft 365. Entonces muestra las reservas y se une a ellas, pero no puede reservar desde sus propias pantallas, y esa vía solo se ha probado con una simulación. Los pasos están en docs/reference.md, en el repositorio.",
      },
      {
        q: "¿Qué puede hacer la clave?",
        a: "Solo puede leer y reservar en los calendarios que hayas compartido con ella. Se queda en el dispositivo de la sala. Para quitarle el acceso, borra la clave en la página Keys de la cuenta de servicio, en la consola de Cloud.",
      },
      {
        q: "¿Qué pasa cuando no se puede conectar con Google?",
        a: "La sala conserva una copia local de su día y sigue funcionando. Las reservas hechas en sus pantallas se guardan en el dispositivo y se envían a Google Calendar cuando vuelve a haber conexión.",
      },
      {
        q: "¿Por qué falta una reserva en las pantallas de la sala?",
        a: "No se añadió la sala al evento, la sala lo rechazó porque esa hora ya estaba ocupada, o faltan más de 7 días. Las reservas canceladas nunca se muestran.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "Cómo hacer que una sala de reuniones se una a Google Meet sin que una persona inicie sesión",
    metaTitle: "Cómo unirse a Google Meet desde un dispositivo de sala",
    description:
      "Google Meet rechaza a invitados automatizados. Da a cada sala su usuario de Workspace, evita que su sesión caduque e inicia sesión una vez desde la mesa.",
    intro:
      "Google Meet rechaza a los invitados que llegan mediante un navegador automatizado, que es como se une un dispositivo de sala. La solución es dar a cada sala un usuario de Google Workspace propio e iniciar sesión con él una sola vez. Después, las personas de la sala solo tienen que pulsar Join now (unirse ahora).",
    body: [
      { type: "h2", text: "Por qué Meet rechaza a un invitado automatizado" },
      {
        type: "p",
        text: "Meet acepta como invitado el navegador de una persona. Rechaza ese mismo navegador cuando lo maneja un programa, con el mensaje «You can't join this video call» (no puedes unirte a esta videollamada), porque un navegador manejado por un programa anuncia que está automatizado. Croom nunca disfraza su navegador para esquivarlo. En su lugar, la sala se une con la sesión iniciada como usuario de Workspace, desde un perfil de navegador guardado en el dispositivo. Una sala con la sesión iniciada entra en las reuniones de tu organización sin llamar a la puerta, y pide unirse a las de todos los demás con su propio nombre.",
      },
      { type: "h2", text: "Un usuario de Workspace por sala" },
      {
        type: "steps",
        items: [
          "En la consola de administración abre Directory (directorio), después Users (usuarios), después Add new user (añadir usuario). Por ejemplo: nombre Room, apellido 1, correo principal room1@example.com.",
          "Pon tú mismo una contraseña segura, en lugar de dejar que Google genere una que haya que cambiar en el primer inicio de sesión.",
          "Repítelo para cada sala. El nombre visible es lo que ven los anfitriones cuando la sala se une, así que usa el nombre de la sala.",
        ],
      },
      {
        type: "p",
        text: "Esto cuesta una licencia de usuario de Workspace por sala; sirve la de cualquier edición. Una sola cuenta compartida en todas las salas es más barato, pero entonces todas las salas aparecen con un mismo nombre en las llamadas y nadie sabe cuál es cuál.",
      },
      { type: "h2", text: "Sesiones que no caducan" },
      {
        type: "steps",
        items: [
          "En Directory, después Organizational units (unidades organizativas), crea una unidad llamada Meeting rooms. Selecciona los usuarios de las salas en la lista de usuarios y muévelos a ella con Change organizational unit (cambiar de unidad organizativa).",
          "En Security (seguridad), después Access and data control (control de acceso y de datos), después Google session control (control de sesiones de Google), selecciona la unidad Meeting rooms y pon la duración de la sesión web en que no caduque nunca, o en la opción más larga que se ofrezca.",
          "En Security, después Authentication (autenticación), después 2-Step Verification (verificación en dos pasos), para la misma unidad: permite que los usuarios la activen, pero no la exijas, para que el inicio de sesión único solo necesite la contraseña.",
        ],
      },
      {
        type: "warning",
        text: "Sin el ajuste de la sesión, Google cierra la sesión de las salas siguiendo sus propios plazos, y alguien tiene que volver a iniciar sesión en cada una. Si una sala pierde la sesión cada dos semanas más o menos, es que el ajuste no está aplicado a la unidad Meeting rooms.",
      },
      { type: "h2", text: "El inicio de sesión único, desde la mesa y en el televisor" },
      {
        type: "steps",
        items: [
          "En la pantalla de la mesa toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Meetings. Si la sala aún no tiene carpeta de inicio de sesión, toca Use /var/lib/croom/meet-profile y después Restart now (reiniciar ahora).",
          "Toca Sign in to Google (iniciar sesión en Google). La página de inicio de sesión de Google llena el televisor, y la mesa muestra un panel táctil a pantalla completa con Type on the TV, Done y Cancel.",
          "Usa el panel táctil para hacer clic en el campo del correo en el televisor, y después Type on the TV (escribir en el televisor) para introducir la dirección de la sala, por ejemplo room1@example.com. Introduce la contraseña y acepta los avisos de Google de la misma manera.",
          "Cuando Google muestre la cuenta, toca Done (listo). La mesa dice Signed in as (sesión iniciada como), con la dirección, y el televisor recupera su protector de pantalla.",
        ],
      },
      {
        type: "p",
        text: "Cancel (cancelar), o 15 minutos sin tocar nada, no cambia nada. El inicio de sesión se rechaza mientras la sala está en una reunión. Cuando no se puede usar la mesa, el mismo inicio de sesión se ejecuta desde un terminal, por VNC, deteniendo antes el servicio de la sala. Aquí pi es el usuario con el que se ejecuta el servicio:",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Pruébalo" },
      {
        type: "p",
        text: "Empieza una reunión desde una cuenta de tu propia organización, escribe su código o su enlace en la pantalla de la mesa y pulsa Join (unirse). La sala está en la llamada en unos quince segundos, y nadie tiene que admitirla. Para una reunión organizada por otra organización o por una cuenta personal de Google, la sala pide unirse con su propio nombre, y el anfitrión tiene cinco minutos para admitirla.",
      },
      {
        type: "p",
        text: "Un límite que conviene conocer: los textos en inglés de los botones que la sala busca en la página de llamada de Meet aún no se han confirmado en un dispositivo de sala real. Un control cuyo botón no se encuentra se oculta, en lugar de pulsarse por error.",
      },
    ],
    faq: [
      {
        q: "¿Qué puede hacer la sala en una llamada de Meet desde la mesa?",
        a: "Silenciar, cámara, levantar la mano, subtítulos, diseño, reacciones, la lista de participantes con Pin (fijar), chat y acciones del anfitrión. La mesa solo muestra lo que Meet ofrece a la sala en ese momento.",
      },
      {
        q: "¿Dónde se guarda la sesión iniciada?",
        a: "En el dispositivo de la sala, en /var/lib/croom/meet-profile, que pertenece al usuario del servicio de la sala y a nadie más. Para quitarle el acceso a una sala, suspende su usuario en la consola de administración.",
      },
      {
        q: "La página de la sala dice que el inicio de sesión ha caducado o que nunca se hizo. ¿Y ahora?",
        a: "Ha aparecido la página de inicio de sesión de Google en lugar de la reunión. Vuelve a hacer Sign in to Google en Settings, después Meetings.",
      },
      {
        q: "Google pide un teléfono o un segundo factor durante el inicio de sesión. ¿Por qué?",
        a: "La verificación en dos pasos (2-Step Verification) se exige a los usuarios de las salas. Configura la unidad Meeting rooms para permitirla pero no exigirla, espera unos minutos e inténtalo de nuevo.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "Cómo unirse a reuniones de Zoom desde una Raspberry Pi",
    metaTitle: "Cómo unirse a reuniones de Zoom desde una Raspberry Pi",
    description:
      "Zoom bloquea a invitados automatizados en su cliente web. Únete desde una sala con Raspberry Pi con el Meeting SDK de Zoom: app, revisión y credenciales.",
    intro:
      "Una sala Croom se une a Zoom mediante el Meeting SDK de Zoom, la vía que Zoom admite para un cliente propio. Las reuniones de tu propia cuenta de Zoom funcionan en cuanto las claves de la aplicación SDK están en el dispositivo. Las reuniones organizadas por otras cuentas necesitan antes la revisión de Zoom, y eso lleva semanas.",
    body: [
      { type: "h2", text: "Por qué el cliente web público rechaza la sala" },
      {
        type: "p",
        text: "En un dispositivo de sala no hay nadie al teclado, así que su navegador lo maneja un programa. El cliente web público de Zoom responde a un navegador así con «Automated bots aren't allowed to join this meeting» (los bots automatizados no pueden unirse a esta reunión). Esa es la política de Zoom, no un problema de diseño de la página, y Croom no disfraza su navegador para esquivarla. Una sala sin archivo de credenciales recurre a ese cliente web, y Zoom la bloquea.",
      },
      { type: "h2", text: "Crea la aplicación Meeting SDK" },
      {
        type: "steps",
        items: [
          "Inicia sesión en el App Marketplace, en marketplace.zoom.us, como propietario de la cuenta o como un administrador cuyo rol tenga el permiso Zoom for developers. Abre Develop y elige Build App.",
          "Elige General App y pulsa Create. Zoom integró su antiguo tipo de aplicación Meeting SDK en General App.",
          "En Basic Information, ponle un nombre, por ejemplo Croom rooms, y elige Admin-managed.",
          "Abre Features y su pestaña Embed, activa Meeting SDK y guarda. Deja desactivados los tres interruptores que hay debajo.",
          "En Scopes, añade user:read:zak:admin. El proceso de creación no continúa con la página Scopes vacía.",
          "En App Credentials, copia el Client ID y el Client Secret de Development.",
        ],
      },
      { type: "h2", text: "Qué funciona enseguida con tu propia cuenta" },
      {
        type: "p",
        text: "El par de claves de desarrollo se une de inmediato a las reuniones organizadas en tu propia cuenta de Zoom. Si esas son las únicas reuniones a las que se unen tus salas, pon las dos claves en el dispositivo y no sigas.",
      },
      { type: "h2", text: "Qué añade la revisión de Zoom" },
      {
        type: "p",
        text: "Zoom solo permite que una aplicación SDK se una a reuniones organizadas por otras cuentas una vez que Zoom ha revisado la aplicación y, desde marzo de 2026, solo como un usuario de Zoom con la sesión iniciada. Para las reuniones de clientes y proveedores necesitas tres cosas más:",
      },
      {
        type: "list",
        items: [
          "La revisión. Elige Request to publish para la aplicación, rellena la ficha y un breve Technical Design Document (documento de diseño técnico), elige la audiencia External Zoom users y envíala. Tras la aprobación, pon la aplicación como Unlisted (no listada) y usa su Client ID y su Client Secret de Production.",
          "Una aplicación Server-to-Server OAuth con los permisos (scopes) user:read:zak:admin y user:read:token:admin, activada. Copia su Account ID, su Client ID y su Client Secret.",
          "Un usuario de Zoom para cada sala, de tipo Basic, con el nombre de la sala como nombre visible.",
        ],
      },
      {
        type: "p",
        text: "Cuánto hay que esperar: la revisión lleva semanas, y Zoom pide a los desarrolladores que envíen la solicitud con al menos un mes de antelación. Zoom pidió las páginas de documentación, privacidad y condiciones en un dominio verificado que sea tuyo, y un vídeo de demostración o una sesión en directo de una sala uniéndose. Cada organización presenta su propia aplicación; no hay una aplicación de Croom compartida. En deploy/zoom-marketplace/, en el repositorio, hay una solicitud completa que puedes copiar.",
      },
      {
        type: "warning",
        text: "La vía para anfitriones externos aún no se ha verificado en una reunión real organizada por otra cuenta. Si Zoom sigue rechazando la sala tras la aprobación, la alternativa es la autorización OAuth propia de la aplicación SDK, que no está desarrollada.",
      },
      { type: "h2", text: "El archivo de credenciales" },
      {
        type: "p",
        text: "Copia deploy/rooms/zoom-credentials.example.json como zoom-credentials.json. Rellena siempre sdk_client_id y sdk_client_secret, y account_id, s2s_client_id, s2s_client_secret y room_user para las reuniones externas. Esos cuatro van juntos: rellénalos todos o ninguno. Cada sala tiene su propio archivo, porque room_user es distinto.",
      },
      {
        type: "steps",
        items: [
          "En la pantalla de la mesa toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Meetings.",
          "Entrega el archivo subiéndolo desde un portátil o desde una memoria USB conectada a la Pi de la sala, o toca Type the keys (escribir las claves) para las dos claves del SDK.",
          "Toca Restart now (reiniciar ahora).",
          "Abre Check y toca Zoom keys. La respuesta termina con Ready (listo).",
        ],
      },
      {
        type: "p",
        text: "La misma comprobación se ejecuta desde un terminal en la Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "¿Necesita cada sala una licencia de Zoom de pago?",
        a: "No. El usuario de Zoom de la sala es un usuario Basic, que es gratuito en una cuenta de pago. Nunca organiza nada.",
      },
      {
        q: "¿Será pública la aplicación después de la revisión de Zoom?",
        a: "No. Revisada no significa pública. Tras la aprobación pones la aplicación como Unlisted. No tiene pantallas ni inicio de sesión propios, así que no sirve de nada sin las credenciales que están en tus dispositivos.",
      },
      {
        q: "¿Qué puede hacer la sala en una reunión de Zoom desde la mesa?",
        a: "Silenciar, cámara, levantar la mano, reacciones, subtítulos, vista de galería o del orador, ocultar la vista propia, participantes, chat (solo lectura), controles del anfitrión y Magnify (ampliar), para agrandar hasta 4 veces una pantalla compartida. Los textos de los botones que busca se leyeron de los archivos del cliente web 6.5.0 de Zoom, todavía no de una reunión real; un control cuyo botón no se encuentra se oculta, en lugar de pulsarse por error.",
      },
      {
        q: "¿Dónde se pone el código de acceso de la reunión?",
        a: "Puede estar en el enlace, en el texto de la invitación pegado en la reserva, o escribirse en el campo Passcode que aparece en la pantalla de la mesa cuando se da solo un ID de reunión o un enlace que no lo incluye.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "Cómo mostrar si una sala de reuniones está libre en una pantalla junto a la puerta",
    metaTitle: "Muestra si una sala está libre en una pantalla en la puerta",
    description:
      "Pon un letrero junto a la puerta de la sala: cualquier navegador en /sign, estado verde, ámbar y rojo, reservas en la puerta y el panel de pared SMT1019.",
    intro:
      "Cada sala Croom sirve una página de letrero de puerta que dice si la sala está libre, quién la tiene y hasta cuándo. Cualquier pantalla pequeña con navegador puede mostrarla. En un panel de pared SMT1019, una aplicación ilumina además el borde del panel con el color del estado.",
    body: [
      { type: "h2", text: "Cualquier navegador en /sign" },
      {
        type: "steps",
        items: [
          "Pon una pantalla pequeña junto a la puerta, en una red desde la que se llegue al dispositivo de la sala. Solo necesita corriente y red, por PoE o por wifi.",
          "Pon como página de inicio de su navegador la dirección del dispositivo de la sala en el puerto 8080, seguida de /sign. Por ejemplo: http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "El letrero muestra el nombre de la sala, el nombre de la organización junto al logotipo, la hora y la fecha, y las tres próximas reservas de hoy; This week (esta semana) muestra los siete días siguientes. La página no pide inicio de sesión: está pensada solo para la red de la oficina. Sus botones necesitan una pantalla táctil.",
      },
      { type: "h2", text: "Los colores y su significado" },
      {
        type: "list",
        items: [
          "Verde: libre. No hay nada ahora y nada empieza en los próximos diez minutos. La etiqueta dice, por ejemplo, Free until 1:00 PM (libre hasta la 1:00 PM).",
          "Ámbar: empieza pronto. Una reserva comienza en menos de diez minutos.",
          "Rojo: en uso o reservada. Hay una reunión o una reserva en curso, por ejemplo Booked until 2:00 PM (reservada hasta las 2:00 PM).",
          "Gris: Sign not connected (letrero sin conexión). El letrero no consigue llegar al dispositivo de la sala.",
        ],
      },
      {
        type: "p",
        text: "El estado se muestra de tres maneras a la vez, para que se pueda leer desde el pasillo: una franja de color en el borde izquierdo, una etiqueta de color sólido bajo el nombre de la sala y un aro alrededor de la reserva en curso.",
      },
      { type: "h2", text: "Reservar en la puerta" },
      {
        type: "p",
        text: "Para reservar, la sala debe estar conectada a Google Calendar, con su calendario compartido de modo que la sala pueda hacer cambios en los eventos. Una sala que lee un calendario de Microsoft 365 muestra sus reservas, y dice Book this room in Outlook (reserva esta sala en Outlook) donde estarían los botones. En el letrero nadie necesita iniciar sesión ni un PIN.",
      },
      {
        type: "steps",
        items: [
          "Para ocupar ahora mismo una sala libre, toca Use now (usar ahora). Escribe tu nombre o el de la reunión, elige una duración y toca Start (empezar). El letrero se pone rojo.",
          "Para reservar con antelación, toca Book (reservar). Elige el día, hoy o uno de los seis siguientes, y después una hora de inicio libre. Las horas van cada 15 minutos de 8:00 AM a 6:00 PM, salvo que se haya cambiado el horario de reservas.",
          "Escribe un nombre, elige la duración en How long (cuánto tiempo), de 15 minutos a 4 horas, y toca Book.",
        ],
      },
      {
        type: "p",
        text: "La reserva se anota en el calendario de Google de la sala. Una reserva hecha en las pantallas de la sala y que aún no ha empezado tiene Cancel (cancelar) al lado. End now (terminar ahora) solo está en la pantalla de la mesa, para que nadie termine una reunión desde el pasillo. Una reserva hecha en Google Calendar se cambia en Google.",
      },
      {
        type: "tip",
        text: "Los títulos de las reuniones son públicos: se ven en el letrero de la puerta. Para una reunión confidencial, usa un título neutro.",
      },
      { type: "h2", text: "El panel de pared SMT1019 y su barra de luz" },
      {
        type: "p",
        text: "El SMT1019 es un panel de pared PoE de 10,1 pulgadas con Android 14. La aplicación Croom Door Sign muestra la misma página a pantalla completa e ilumina la barra de LED que rodea el panel: verde cuando la sala está libre, amarillo cuando una reserva empieza en menos de diez minutos, rojo cuando está en uso, y apagada cuando el letrero no tiene conexión.",
      },
      {
        type: "p",
        text: "Configurada como propietaria del dispositivo (device owner) del panel, la aplicación permite que la sala reinicie el panel, cambie su wifi y actualice la aplicación desde Settings (ajustes), en la pantalla de la mesa. Eso exige un restablecimiento de fábrica, el APK de la versión publicada por USB y unos cuantos comandos adb, unos 30 minutos por panel; están en android/door-sign/README.md, en el repositorio. La aplicación también puede hacer de cámara ONVIF para UniFi Protect, algo que viene desactivado.",
      },
      {
        type: "warning",
        text: "Reiniciar, actualizar y trasladar un panel desde Settings se ha verificado por ahora con simulaciones de Android, todavía no en un panel real. Una actualización de la aplicación no se puede deshacer, porque Android solo instala una versión más reciente.",
      },
      { type: "h2", text: "Lo que se elige en Options" },
      {
        type: "p",
        text: "El aspecto del letrero se elige en la pantalla de la mesa, en Options (opciones) y después Door sign, sin PIN. Todos los letreros de puerta de la sala lo aplican en pocos segundos.",
      },
      {
        type: "list",
        items: [
          "Door sign background (fondo del letrero): ocho fotografías de Austin, Texas, bajo una capa azul marino, o Plain (liso), que deja solo el azul marino.",
          "Your pictures (tus imágenes): fotografías propias, en cuanto la sala tenga alguna. Se añaden en Settings y después Door sign pictures, tras el PIN, en un portátil o un móvil conectado a la red de la oficina: JPEG, PNG o WebP, doce como máximo. Por ahora se ha ejecutado con archivos de imagen en un navegador de ordenador, todavía no en una Raspberry Pi, un panel de pared ni un móvil.",
          "Football scores (resultados de fútbol americano): una franja en la parte inferior para Texas, Michigan, Texas A&M y Missouri, todos desactivados de forma predeterminada. Mientras alguno esté activado, el dispositivo de la sala lee el canal público de calendario de partidos de ESPN.",
        ],
      },
    ],
    faq: [
      {
        q: "¿La pantalla de la puerta tiene que ser el panel SMT1019?",
        a: "No. Cualquier pantalla pequeña con navegador muestra el letrero. La barra de luz es propia del SMT1019; en otra tableta Android, la aplicación muestra el letrero sin luces.",
      },
      {
        q: "¿Puede alguien terminar una reunión desde la puerta?",
        a: "No. End now solo está en la pantalla táctil de la mesa.",
      },
      {
        q: "¿Qué muestra el letrero cuando el dispositivo de la sala está apagado?",
        a: "Se pone gris y dice Sign not connected, y la barra de luz del panel se apaga. Se recupera solo cuando el dispositivo de la sala vuelve a responder.",
      },
      {
        q: "¿La pantalla de la puerta necesita acceso a internet?",
        a: "No. Solo necesita llegar al dispositivo de la sala por el puerto 8080, por HTTP sin cifrar. El que habla con Google es el dispositivo de la sala.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "Cómo controlar el televisor de la sala desde la mesa de reuniones",
    metaTitle: "Controla el televisor de la sala desde la mesa de reuniones",
    description:
      "Empareja el televisor de la sala desde la pantalla de la mesa: LG, Samsung, Sony, Roku TV, Fire TV o Google TV. Find TVs, encendido, mando y panel táctil.",
    intro:
      "Una sala Croom controla su televisor por la red. Desde la pantalla de la mesa encuentras el televisor, lo emparejas una vez y tienes encendido, entrada, volumen, un mando a distancia completo y un panel táctil. Se pueden controlar seis tipos de televisor; cualquier otra pantalla HDMI muestra igualmente la reunión.",
    body: [
      { type: "h2", text: "Qué televisores, y qué puede hacer la mesa con cada uno" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "Qué debe tener activado cada televisor" },
      {
        type: "list",
        items: [
          "LG webOS: LG Connect Apps activado, y Mobile TV On (algunos televisores lo llaman Turn on via Wi-Fi), salvo que Quick Start+ esté activado. Búscalos en Settings, General, Devices; las versiones recientes de webOS suelen tenerlos en TV Management o External Devices.",
          "Samsung Tizen: Power On with Mobile activado, en los ajustes de red del televisor. Si el televisor no deja de pedir permiso para Croom, pon Access Notification en First Time Only, dentro de Device Connection Manager.",
          "Sony Bravia: IP control, con Authentication en Normal and Pre-Shared Key, y Remote start.",
          "Roku TV: Control by mobile apps en Enabled, y Fast TV start.",
          "Fire TV: ADB debugging, en Settings, My Fire TV, Developer options.",
          "Google TV: nada en el televisor.",
          "Todos: el televisor y la Pi de la sala en la misma red local, y la dirección del televisor reservada en el router para que no cambie.",
        ],
      },
      { type: "h2", text: "Find TVs y el emparejamiento" },
      {
        type: "steps",
        items: [
          "Enciende el televisor y ten a mano su propio mando.",
          "En la pantalla de la mesa toca Options (opciones), después TV, después Find TVs (buscar televisores). Los televisores que la sala sabe distinguir en la red aparecen en la lista al cabo de unos segundos.",
          "Toca Connect (conectar) junto al televisor de la sala. La sala guarda su marca, su dirección y la dirección MAC que haya podido descubrir, y empieza el emparejamiento.",
          "Emparéjalo. En un LG o un Samsung, acepta la solicitud de Croom con el mando del propio televisor, en menos de un minuto. En un Fire TV, marca Always allow from this computer (permitir siempre desde este ordenador) y después Allow (permitir). Para un Sony o un Google TV, escribe en la mesa el código que muestra el televisor. Un Roku TV no pide nada.",
          "Toca Change TV (cambiar de televisor) y abre Connection settings (ajustes de conexión). Revisa TV MAC address y Room Pi input, que es HDMI 1 salvo que lo cambies, y después toca Save connection (guardar la conexión).",
        ],
      },
      {
        type: "p",
        text: "No hace falta editar ningún archivo de configuración ni reiniciar. Si no se pudo descubrir la dirección MAC, introduce la que aparece en los ajustes de red del televisor para su conexión activa. La mesa se conecta sin ella, pero para encender el televisor hace falta.",
      },
      { type: "h2", text: "Encender el televisor antes de una reunión" },
      {
        type: "p",
        text: "Un LG o un Samsung se enciende con un mensaje Wake-on-LAN, y por eso importa su dirección MAC. A los otros cuatro se les ordena además encenderse por su propia conexión, lo que funciona mientras el televisor sigue en la red en modo de espera. De forma predeterminada, la sala enciende el televisor cuando arranca su software y antes de unirse a cada reunión. Antes de unirse, además cambia el televisor a la entrada de la Pi de la sala, incluso desde la televisión en directo o desde una aplicación, salvo en un Samsung. Al unirse, la sala espera al televisor hasta 15 segundos, y después sigue adelante sin él. Un televisor apagado desde la mesa sigue apagado hasta que alguien lo enciende o hasta que la sala empieza a unirse a la siguiente reunión.",
      },
      { type: "h2", text: "El mando a distancia" },
      {
        type: "p",
        text: "Ábrelo con Options y después TV, o con TV en la barra superior durante una reunión: Power, Input, Home, Menu, el volumen y Mute, las teclas de canal, una cruceta redonda con OK, Back, Exit, Info y Guide, las teclas numéricas, y las teclas de reproducción y de colores. Power pide un segundo toque para apagar el televisor. Input muestra la lista de entradas del televisor, con la de la Pi de la sala marcada como Croom. Encender un televisor tarda hasta unos 23 segundos.",
      },
      { type: "h2", text: "El panel táctil" },
      {
        type: "p",
        text: "Debajo de las teclas hay tres modos. Pointer convierte la cruceta en un panel táctil para el cursor del propio televisor, en LG. Room Pi mouse mueve un ratón virtual en la Pi que está detrás del televisor, para hacer clic en un cuadro de diálogo del televisor durante una llamada. Full-screen touchpad dedica toda la pantalla de la mesa a cualquiera de los dos. Un dedo mueve, un toque hace clic, dos dedos desplazan, y mantener pulsado y después mover arrastra.",
      },
      { type: "h2", text: "Lo que algunos televisores no pueden comunicar" },
      {
        type: "p",
        text: "El control de Samsung usa una conexión local, sin cuenta de SmartThings. A través de ella, el televisor no comunica de forma fiable su entrada actual, su volumen ni si está silenciado. Por eso Input abre el menú de fuentes del televisor en lugar de cambiar directamente, Mute alterna el sonido, y la sala no puede seleccionar por sí sola la entrada HDMI antes de unirse. Pointer se oculta en un televisor Samsung.",
      },
      {
        type: "p",
        text: "Solo un LG tiene un puntero para el cursor del propio televisor. Un Roku TV y un Fire TV no comunican su volumen ni si están silenciados; las teclas de volumen siguen funcionando. Un Fire TV o un Google TV no puede decir qué entrada está mostrando, así que la sala la cambia cada vez que se une a una reunión. Si la Pi de la sala no aparece, prueba con la siguiente toma HDMI, en Connection settings.",
      },
      {
        type: "warning",
        text: "Siendo sinceros sobre las pruebas: este proyecto no ha probado ninguno de los seis con un televisor real. El mando, el emparejamiento y el panel táctil se han verificado con televisores simulados y un ratón simulado. Cada sala confirma su propio televisor la primera vez que se usa.",
      },
    ],
    faq: [
      {
        q: "¿Usa HDMI-CEC?",
        a: "No. Todo el control del televisor va por la red, y por eso el televisor y la Pi de la sala deben compartir una red local.",
      },
      {
        q: "Find TVs no muestra nada. ¿Qué debo revisar?",
        a: "Que el televisor esté encendido, que LG Connect Apps esté activado en un LG, y que el televisor y la Pi de la sala estén en la misma red. Un cortafuegos en la Pi que bloquee el UDP entrante oculta todos los televisores.",
      },
      {
        q: "El televisor no deja de pedir que se empareje de nuevo. ¿Y ahora?",
        a: "El televisor ha olvidado la mesa, por ejemplo tras un restablecimiento. Toca Forget TV (olvidar el televisor), después Pair (emparejar), y acepta la nueva solicitud en el televisor con su propio mando.",
      },
      {
        q: "¿Quién puede usar el mando?",
        a: "Cualquiera que esté en la red y pueda abrir la página de la sala: como el resto de la página, el mando no pide inicio de sesión. Pon las salas en una red de confianza.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "Cómo ver todas las salas de reuniones desde un panel de control en una Raspberry Pi",
    metaTitle: "Panel de control de salas de reuniones en una Raspberry Pi",
    description:
      "Ejecuta el panel de control de Croom en su propia Raspberry Pi: todas las salas de un vistazo, un solo comando, tokens de registro y copias nocturnas.",
    intro:
      "El panel de control de Croom es una Raspberry Pi pequeña y siempre encendida en la red de la oficina, a la que informan todas las salas. Un comando lo instala, y el mismo comando lo actualiza. Calcula unos 30 minutos, la mayor parte esperando a que la Pi descargue y compile.",
    body: [
      { type: "h2", text: "Qué muestra" },
      {
        type: "p",
        text: "El panel de control muestra todas las salas de un vistazo: qué dispositivos de sala están conectados, su estado y sus reuniones. Debajo de cada sala enumera las pantallas de mesa y los letreros de puerta de esa sala, tal como la sala los comunica. Su página Provisioning genera el token de registro que necesita cada sala. Las salas siguen uniéndose a las llamadas mientras el panel de control está apagado. Solo aparecen como Offline (sin conexión) hasta que vuelve.",
      },
      { type: "h2", text: "Qué necesitas" },
      {
        type: "list",
        items: [
          "Una Raspberry Pi 4 o Pi 5 con 4 GB o más, su fuente de alimentación oficial, un cable Ethernet y una tarjeta microSD de 32 GB. También sirve cualquier otro equipo de 64 bits con Docker.",
          "Un ordenador con Raspberry Pi Imager y SSH. La Pi del panel de control no necesita pantalla ni teclado.",
          "El acceso a tu router, para reservar la dirección de la Pi.",
        ],
      },
      {
        type: "tip",
        text: "Mantén el panel de control en su propia Pi, no en un dispositivo de sala. Una Pi de sala está ocupada durante las llamadas, y es lo primero que se desenchufa o se reinstala.",
      },
      { type: "h2", text: "Prepara la Pi" },
      {
        type: "steps",
        items: [
          "En Raspberry Pi Imager elige Raspberry Pi OS Lite (64-bit). Pon croom como nombre de equipo, un usuario y una contraseña que guardes, y tu zona horaria, y activa SSH. Sáltate la wifi y usa el cable.",
          "Arranca la Pi, espera dos minutos e inicia sesión desde tu ordenador con ssh pi@croom.local, con tu usuario en lugar de pi.",
          "Escribe hostname -I para ver la dirección de la Pi, y después reserva esa dirección en tu router (una reserva DHCP). Va en la configuración de cada sala.",
        ],
      },
      { type: "h2", text: "La instalación con un solo comando" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "El instalador instala Docker, copia el código en /opt/croom-dashboard, escribe los secretos una sola vez en un archivo privado, compila y arranca el panel de control con su base de datos PostgreSQL, y configura las copias de seguridad nocturnas. La compilación tarda unos diez minutos en una Pi. Las últimas líneas muestran la dirección del panel de control, el correo del administrador y una contraseña que solo se muestra esta vez, así que cópiala enseguida. Después abre el panel de control desde un ordenador de la red de la oficina, inicia sesión y cambia la contraseña en Settings (ajustes).",
      },
      {
        type: "p",
        text: "Para actualizar más adelante, ejecuta de nuevo el instalador. Descarga los cambios, vuelve a compilar y reinicia; los dispositivos, los usuarios y los tokens se conservan.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Tokens de registro" },
      {
        type: "steps",
        items: [
          "En Provisioning, escribe el nombre de la sala y pulsa Generate Token (generar token).",
          "Copia el token que aparece bajo Enrollment Token (token de registro) en la configuración de esa sala, junto con la dirección del panel de control en el puerto 3001, por ejemplo http://10.0.0.50:3001.",
          "Instala o reinicia la sala. Aparece en Devices (dispositivos) como conectada en menos de un minuto.",
        ],
      },
      {
        type: "p",
        text: "Un token funciona una sola vez, y durante 24 horas. La sala lo canjea por una clave propia, que guarda en el dispositivo y con la que demuestra quién es a partir de entonces. Si se reinstala un dispositivo, crea un token nuevo para él. Para una sala que ya está en marcha, la dirección del panel de control y el token también están en la pantalla de la mesa, en Settings y después AI & dashboard.",
      },
      { type: "h2", text: "Copias de seguridad" },
      {
        type: "p",
        text: "Cada noche a las 02:30 se hace sola una copia de seguridad en /var/backups/croom-dashboard, legible solo por root, y se conservan 14 días. Para hacer una ahora mismo:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "HTTP sin cifrar en la red de la oficina" },
      {
        type: "warning",
        text: "El panel de control se comunica por HTTP sin cifrar, sin TLS. Está pensado para la red de la oficina: nada es accesible desde internet salvo que redirijas un puerto, cosa que la instalación nunca te pide. El HTTPS no viene integrado.",
      },
      { type: "h2", text: "Detrás de un inicio de sesión único (SSO), o en Kubernetes" },
      {
        type: "p",
        text: "Un proxy inverso propio puede poner TLS y el inicio de sesión de tu organización delante del panel de control. Es una segunda puerta: las personas inician sesión en el proxy y después en el propio panel de control. La guía es deploy/dashboard/single-sign-on.md, en el repositorio, y sus dos ejemplos solo se han ejecutado con simulaciones.",
      },
      {
        type: "p",
        text: "Una organización que usa Kubernetes puede instalar el panel de control con el chart de Helm de deploy/kubernetes/croom-dashboard, en lugar de Docker Compose. Siendo sinceros, el chart se ha renderizado y se ha comprobado con los esquemas de Kubernetes, y nunca se ha instalado en un clúster real.",
      },
    ],
    faq: [
      {
        q: "¿Dejan de funcionar las salas cuando el panel de control está caído?",
        a: "No. Las salas siguen uniéndose a las llamadas. Solo aparecen como Offline en el panel de control hasta que vuelve. Después de un corte de luz, el panel de control vuelve solo en aproximadamente un minuto.",
      },
      {
        q: "¿Existe una versión alojada del panel de control?",
        a: "No. No hay nube de Croom ni cuenta. El panel de control se ejecuta en tu propia Raspberry Pi o en tu propio equipo con Docker, en tu propia red.",
      },
      {
        q: "He olvidado la contraseña del administrador. ¿Y ahora?",
        a: "Borra el usuario administrador de la base de datos y reinicia el panel de control: el siguiente arranque vuelve a crear el administrador a partir del archivo privado de ajustes. Los dos comandos están en deploy/dashboard/README.md, en el repositorio.",
      },
      {
        q: "¿Qué le hace una actualización a la base de datos?",
        a: "En cada arranque, el panel de control primero actualiza las tablas que creó una versión anterior, sin borrar ninguna fila, y después crea las tablas que faltan. Tras actualizar desde una versión sin claves de dispositivo, cada sala se registra de nuevo una vez, con un token nuevo; los usuarios, las salas y su historial se conservan.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "Cómo usar la cámara y el televisor de la sala para una llamada de Teams o Webex desde un portátil",
    metaTitle: "Usa la cámara y el televisor de la sala con Teams o Webex",
    description:
      "Las salas Croom no se unen a Teams ni a Webex. Laptop mode presta la cámara, el altavoz y el televisor a un portátil y reserva la sala mientras tanto.",
    intro:
      "Una sala Croom se une a Zoom y a Google Meet. No se une a Microsoft Teams ni a Webex. Para esas llamadas, Laptop mode (modo portátil) cede la cámara, los micrófonos y el altavoz de la sala a un portátil en la mesa y pone el portátil en el televisor, sin que nadie desenchufe el equipo de la sala.",
    body: [
      { type: "h2", text: "Qué hace Laptop mode" },
      {
        type: "p",
        text: "La Logitech MeetUp de la sala, que reúne la cámara, los micrófonos y el altavoz en un solo dispositivo USB, pertenece normalmente a la Pi que está detrás del televisor. Cuando alguien toca Laptop en la pantalla de la mesa, la MeetUp pasa a un cable USB que hay en la mesa y el televisor cambia a la entrada HDMI del portátil. El portátil lleva la llamada en su propia aplicación, con la MeetUp como cámara, micrófono y altavoz. Cuando termina la reserva, o cuando alguien toca Back to room (volver a la sala), todo vuelve a su sitio y Join now (unirse ahora) funciona como antes.",
      },
      {
        type: "p",
        text: "Mientras el portátil tiene la MeetUp, la sala se niega a unirse a una reunión y dice: The camera is on the laptop: press Back to room first (la cámara está en el portátil: pulsa primero Back to room). Durante ese tiempo, el encuadre de la cámara y el volumen de la sala dependen del portátil.",
      },
      { type: "h2", text: "El conmutador USB y el relé que necesita" },
      {
        type: "list",
        items: [
          "Una Raspberry Pi como ordenador de la sala. Un PC no tiene conector GPIO para el relé, así que no tiene conmutador para el portátil.",
          "Un conmutador USB para compartir dispositivos ATEN US234: la MeetUp en uno de sus puertos de dispositivo, la Pi de la sala en el puerto de ordenador 1, y un cable hasta la mesa en el puerto de ordenador 2.",
          "Un relé en el GPIO 17 de la Pi de la sala (pin 11 del conector), cableado entre los dos contactos del botón remoto del US234. La sala pulsa el botón a través del relé, y el botón manual sigue funcionando.",
          "Un cable HDMI desde la mesa hasta una entrada propia del televisor, para la imagen del portátil.",
        ],
      },
      {
        type: "p",
        text: "Montar el relé supone abrir la carcasa del botón remoto y soldar un cable a cada contacto. El cableado está en docs/superpowers/specs/2026-10-27-laptop-switch-design.md, en el repositorio.",
      },
      {
        type: "warning",
        text: "Siendo sinceros: Laptop mode nunca se ha ejecutado con el ATEN US234 y el relé reales. Todas las pruebas hechas hasta ahora usan un conmutador simulado, y el identificador USB de la MeetUp, 046d:0866, está todavía por confirmar. Ejecuta Test the switch (probar el conmutador) antes de confiar en él.",
      },
      { type: "h2", text: "Actívalo" },
      {
        type: "steps",
        items: [
          "En la pantalla de la mesa toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Laptop switch. Activa Laptop mode y toca Restart now (reiniciar ahora).",
          "De vuelta en Laptop switch, toca Test the switch. Pasa la MeetUp al otro lado y la devuelve, y dice lo que ha visto.",
          "En Options, después TV, abre Connection settings (ajustes de conexión) y elige Laptop input, una entrada HDMI distinta de la de la Pi de la sala. Si se deja en Not set (sin definir), Laptop mode no toca el televisor.",
        ],
      },
      {
        type: "p",
        text: "Desde un terminal en la Pi, con el servicio de la sala detenido porque es él quien ocupa el pin, esto muestra el pin y dónde está ahora la MeetUp:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Empezarlo y terminarlo desde la mesa" },
      {
        type: "steps",
        items: [
          "Conecta a tu portátil el cable USB que la sala tiene para portátiles, y también el cable HDMI del televisor si quieres mostrar tu pantalla.",
          "En la pantalla principal de la mesa, toca Laptop. Si tu reserva está en curso, cambia con un solo toque. Si la sala está libre, elige una duración en Use a laptop for (usar un portátil durante) y toca Switch to laptop (cambiar al portátil).",
          "La mesa dice The camera, microphones and speaker are on the laptop until (la cámara, los micrófonos y el altavoz están en el portátil hasta), con la hora de finalización.",
          "En Teams, o en la aplicación que uses, abre los ajustes de audio y vídeo y elige Logitech MeetUp como cámara, micrófono y altavoz.",
          "Cuando termines, toca Back to room. Esto también ocurre solo cuando termina la reserva.",
        ],
      },
      { type: "h2", text: "La reserva que mantiene" },
      {
        type: "p",
        text: "Si hay una reserva en curso, Laptop mode la usa: la sala recupera la MeetUp cuando termina, y sigue la nueva hora de fin si alguien la cambia en Google Calendar. Si no hay nada reservado, reserva la sala con el nombre Laptop desde este mismo minuto y durante el tiempo que hayas elegido, para que el letrero de la puerta y Google Calendar muestren la sala ocupada. Back to room solo termina una reserva que haya hecho el propio Laptop mode; una reserva hecha por otra persona no se toca nunca. Una sala sin calendario de Google presta la MeetUp sin hora de fin y sin reserva.",
      },
    ],
    faq: [
      {
        q: "¿Puede la sala unirse directamente a una reunión de Teams o Webex?",
        a: "No. No se admite unirse a reuniones de Teams ni de Webex. Una reserva de Teams o Webex se muestra igualmente en el letrero de la puerta y en la mesa, para que todos sepan que la sala está ocupada, pero no tiene botón Join.",
      },
      {
        q: "¿Y si la sala no tiene conmutador USB?",
        a: "Entonces no hay botón Laptop. Únete desde tu portátil con su propia cámara y su micrófono, o con unos auriculares con micrófono. Para mostrar tu pantalla, conecta el cable HDMI del televisor si la sala lo tiene y elige la entrada con TV y después Input en la mesa.",
      },
      {
        q: "El televisor no muestra mi portátil. ¿Y ahora?",
        a: "Toca TV en la mesa y usa Input para elegir la entrada del portátil. La sala no puede cambiarla por ti cuando no hay ningún Laptop input definido, cuando el televisor no responde, o en un televisor Samsung.",
      },
    ],
    updated: "2026-11-29",
  },
];
