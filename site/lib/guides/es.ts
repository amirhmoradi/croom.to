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
  // TRANSLATE: English placeholder
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link. A Zoom or Meet link typed into the invitation wins over the Teams meeting Outlook attaches.",
          "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join. The room joins Zoom and Google Meet.",
        ],
      },
      // Booking: the one block of this guide's body that says what a Microsoft 365 room cannot book. Change it when the reference does.
      {
        type: "p",
        text: "The room reads this calendar and does not book in it. Use now, Book room and End now need Google Calendar, so a Microsoft 365 room has none of them. Its screens say Book this room in Outlook: booking here needs Google Calendar. People book the room in Outlook.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      // Booking: the one answer about booking in a Microsoft 365 calendar. Change it with the block above.
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Not with a Microsoft 365 calendar. The room reads it and does not book in it, and its screens say Book this room in Outlook. Booking from the room's screens needs Google Calendar.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "No. A booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "No. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys and Dashboard.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. The Settings pages are plain HTTP on the office network, so the PIN and an uploaded key cross it unencrypted.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
];
