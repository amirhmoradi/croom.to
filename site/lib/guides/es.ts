import type { Guide } from "./types";

// Spanish guides (neutral Spanish, informal "tú"), translated from lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// The room's screens follow the room's language, English by default. The guides keep the English names of
// the room's buttons and screens, as a room shows them until its language is changed, with the word the
// Spanish screens show beside them in parentheses (src/croom/control/static/i18n-es.js): keep the two the same.
// Names in Google's, Zoom's and the TV makers' own consoles stay in English as before, with a translation in
// parentheses where it helps.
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
        text: "Las páginas de la sala están abiertas en la red local a propósito, por HTTP sin cifrar en el puerto 8080 y por HTTPS en el puerto 8443. Cualquiera que pueda llegar a ellas puede controlar una reunión y leer su título. Solo Settings está protegido por el PIN. El HTTPS usa un certificado de la autoridad de la propia sala y protege una pantalla que confía en ella. No se ha probado en dispositivos reales. Pon las salas en una red de confianza.",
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
        a: "A Webex, todavía no. A Teams, donde tu organización configura Azure Communication Services, probado con una simulación y nunca en una reunión real. La sala se une a Zoom y a Google Meet. Para otras llamadas, Laptop mode (modo portátil) puede prestar la cámara y el televisor de la sala a un portátil en la mesa, en las salas equipadas con su conmutador USB.",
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
        a: "Esta guía lo necesita: cada sala es un recurso de sala en la consola de administración de Google Workspace. En su lugar, una sala puede leer un buzón de sala de Microsoft 365. Entonces muestra las reservas y se une a ellas, y reserva desde sus propias pantallas cuando tiene permiso para escribir en el buzón; esa vía solo se ha probado con una simulación. Los pasos están en docs/reference.md, en el repositorio.",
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
        text: "Para reservar, la sala debe estar conectada a un calendario en el que pueda escribir: Google Calendar, compartido de modo que la sala pueda hacer cambios en los eventos, o un buzón de sala de Microsoft 365 en el que la sala tenga permiso para escribir. Una sala de Microsoft 365 que solo puede leer su calendario muestra sus reservas, y dice Book this room in Outlook (reserva esta sala en Outlook) donde estarían los botones. En el letrero nadie necesita iniciar sesión ni un PIN.",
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
      "Para Webex, o una reunión de Teams a la que la sala no puede unirse: Laptop mode presta la cámara, el altavoz y el televisor a un portátil.",
    intro:
      "Una sala Croom se une a Zoom y a Google Meet, y a Microsoft Teams donde tu organización ha configurado Azure Communication Services (probado con una simulación, nunca en una reunión real). No se une a Webex. Para una llamada de Webex, o una reunión de Teams a la que la sala no puede unirse, Laptop mode (modo portátil) cede la cámara, los micrófonos y el altavoz de la sala a un portátil en la mesa y pone el portátil en el televisor, sin que nadie desenchufe el equipo de la sala.",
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
        a: "A Webex, no. A Teams, solo donde tu organización lo ha configurado a través de Azure Communication Services, y eso solo se ha probado con una simulación. Una reserva de Webex, o una de Teams a la que la sala no se une, se muestra igualmente en el letrero de la puerta y en la mesa, para que todos sepan que la sala está ocupada, pero no tiene botón Join.",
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
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "Cómo usar un mini PC como ordenador de la sala de reuniones, con Debian o Ubuntu",
    metaTitle: "Un mini PC como ordenador de la sala: Debian o Ubuntu",
    description:
      "Pon un mini PC detrás del televisor en lugar de una Raspberry Pi: Debian 13 o Ubuntu 24.04 LTS sin escritorio, un instalador, y lo que falta por verificar.",
    intro:
      "El ordenador de la sala que va detrás del televisor puede ser un PC corriente, como un mini PC o un NUC, en lugar de la Raspberry Pi. El software de la sala es el mismo en los dos. Siendo sinceros desde el principio: todavía no se ha probado un PC en una sala. La instalación en un PC está verificada solo en contenedores, así que trata la primera sala con PC como un ensayo.",
    body: [
      { type: "h2", text: "Qué necesitas" },
      {
        type: "list",
        items: [
          "Un PC con un procesador Intel o AMD de 64 bits (x86-64), como un mini PC o un NUC, y un cable HDMI hasta el televisor de la sala.",
          "Debian 13 (trixie) o Ubuntu 24.04 LTS (noble), instalado sin entorno de escritorio. Cualquier otro sistema, y cualquier otra versión de estos dos, se rechaza. macOS y Windows no se admiten.",
          "Una cámara USB y un altavoz con micrófono. Croom está desarrollado sobre la Logitech MeetUp; cualquier cámara USB y altavoz con micrófono sirve para unirse a reuniones.",
          "Tu móvil o tu portátil en la misma red y, para la primera llamada, una cuenta de Google para la sala o las claves de una aplicación Meeting SDK de Zoom.",
        ],
      },
      { type: "h2", text: "Instala el sistema sin escritorio" },
      {
        type: "steps",
        items: [
          "Para Debian 13: en el instalador de Debian, desmarca el escritorio en Software selection (selección de programas), y deja marcados SSH server y standard system utilities.",
          "Para Ubuntu 24.04 LTS: instala Ubuntu Server, no la edición de escritorio.",
          "Crea una sola cuenta de usuario durante la instalación. La sala se ejecuta con esa cuenta.",
          "Conecta el televisor por HDMI y la cámara y el altavoz con micrófono por USB, y conecta el PC a la red.",
        ],
      },
      {
        type: "p",
        text: "Por qué sin escritorio: el instalador añade el escritorio sobre el que se abre el navegador del televisor. Un PC que ya arranca un escritorio propio, como el de GNOME o el de KDE, se rechaza con el mensaje This PC already starts a desktop of its own (este PC ya arranca un escritorio propio), y no se cambia nada en él.",
      },
      { type: "h2", text: "Instala Croom" },
      {
        type: "p",
        text: "Para una sola sala, no hay ningún archivo que editar. Inicia sesión con la cuenta que creaste, desde el teclado o por SSH, descarga el repositorio y ejecuta el instalador. Si no le das un nombre, la sala toma el nombre de la máquina:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian no instala sudo cuando se le pone una contraseña a root. En un PC así, hazte root y ejecuta el instalador con el nombre del usuario de la sala:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "Después del reinicio, el televisor muestra Set up this room (configura esta sala) y la dirección de la página de la sala, con un código QR al lado. Un PC instalado sin escritorio no responde a ningún nombre .local, así que el televisor muestra la dirección solo en números. Ábrela en tu móvil o en tu portátil: todo lo demás está en Options (opciones) y después Settings (ajustes), como en una Raspberry Pi. Para varias salas, da a cada PC una configuración preparada, como describe la guía de la Raspberry Pi.",
      },
      { type: "h2", text: "Qué hace el instalador en un PC" },
      {
        type: "steps",
        items: [
          "Comprueba el PC, y no cambia nada en uno que no puede configurar. El sistema debe ser Debian 13 o Ubuntu 24.04 LTS, arrancado por systemd, sin escritorio propio, y todos los paquetes que necesita la sala deben poder instalarse. Cada rechazo termina con Nothing was changed (no se ha cambiado nada).",
          "Descarga el software de la sala: los paquetes del sistema, el software de la sala como una versión publicada, el navegador de las reuniones, y la configuración y las claves de la sala. Si este paso se interrumpe, no se ha activado nada y el PC arranca como antes. Ejecuta de nuevo el instalador.",
          "Solo entonces configura el PC para que arranque la sala. El usuario de la sala inicia sesión solo al arrancar, directamente en un escritorio vacío, sin panel y sin iconos, el televisor se pone a 1920 por 1080 a 60 Hz, y se activan los dos servicios de la sala.",
        ],
      },
      {
        type: "p",
        text: "Ejecutar de nuevo el instalador es seguro en cualquier momento, y es también la forma de actualizar un PC a mano.",
      },
      { type: "h2", text: "En qué se diferencia de una Raspberry Pi" },
      {
        type: "list",
        items: [
          "Sin conmutador para el portátil. Un PC no tiene conector GPIO para el relé, así que Settings y después Laptop switch dice por qué, sin campos y sin Test the switch (probar el conmutador).",
          "Sin VNC y sin el icono Start Croom. Inicia la sesión de Google de la sala desde la mesa, en Settings, después Meetings, después Sign in to Google (iniciar sesión en Google).",
          "Las claves, solo subiéndolas. Un escritorio vacío no monta por sí solo ninguna memoria USB, así que From USB stick (desde una memoria USB) no encuentra ninguna: usa Upload from a laptop (subir desde un portátil).",
          "Settings y después Network puede no tener nada que mostrar. Un PC instalado sin escritorio configura su red sin NetworkManager, y el instalador no toca eso. Con NetworkManager instalado y gestionando la interfaz, la página funciona como en una Pi.",
          "Después de una actualización del software desde Settings, si el televisor se queda en negro, ejecuta de nuevo el instalador. Solo el instalador añade las bibliotecas del sistema que un navegador de reuniones más reciente puede llegar a necesitar.",
          "Las pantallas siguen diciendo TV Pi, Room Pi mouse y Touch Pi. Son nombres en la página, no comprobaciones del hardware.",
        ],
      },
      {
        type: "p",
        text: "Si alguna vez el servicio de la sala se detiene, arráncalo por SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "La pantalla de la mesa en un PC" },
      {
        type: "p",
        text: "Un segundo PC puede ser la pantalla de la mesa, solo con Debian 13. Ubuntu se rechaza ahí, porque su Chromium es un snap. Clona en él el repositorio y ejecuta esto con la dirección del ordenador de la sala, y después reinícialo una vez:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "A partir de entonces, la página de la sala se abre a pantalla completa en cada arranque. Se muestra a una escala de 1,5, elegida para un panel táctil de 1920 por 1200, y todavía no hay ningún ajuste para cambiarla: en una pantalla táctil de otro tamaño, puede que la página no quepa.",
      },
      { type: "h2", text: "Qué está verificado y qué no" },
      {
        type: "p",
        text: "Todo lo que hay aquí se ha ejecutado en contenedores desechables de Debian 13 y Ubuntu 24.04, con cada cambio: los rechazos, los paquetes, la instalación como versión publicada, los archivos de unidad de los servicios, la página de la sala, el letrero de puerta y la página del televisor respondiendo en el puerto 8080, y el navegador del televisor abriéndose en un escritorio sin pantalla. Nada se ha ejecutado en el hardware de un PC real.",
      },
      {
        type: "warning",
        text: "No está verificado, porque un contenedor no puede mostrarlo: el inicio de sesión al arrancar, la imagen en un televisor real, una cámara, un micrófono y un altavoz reales, el sonido por HDMI, el ratón virtual, una llamada real de Zoom o de Google Meet, Sign in to Google, una actualización del software desde Settings, y lo que hace el PC después de un corte de luz. El instalador no cambia ningún ajuste de energía: configura el firmware del PC para que arranque cuando vuelva la corriente.",
      },
    ],
    faq: [
      {
        q: "¿Puedo usar un PC que ya tiene escritorio, como Ubuntu Desktop?",
        a: "No. El instalador rechaza un PC que ya arranca un escritorio propio, y no cambia nada en él. Instala Debian 13 sin escritorio, o Ubuntu Server 24.04 LTS.",
      },
      {
        q: "¿Funciona en Windows, en macOS o en otro Linux?",
        a: "No. En un PC, Croom se instala en Debian 13 o Ubuntu 24.04 LTS, de 64 bits. Cualquier otro sistema, y cualquier otra versión de estos dos, se rechaza. macOS y Windows no se admiten.",
      },
      {
        q: "¿Es un PC mejor ordenador de sala que una Raspberry Pi?",
        a: "Nadie lo sabe todavía. El software de la sala ha funcionado en salas reales con una Raspberry Pi. En un PC no se ha probado nada en hardware real, y un PC no tiene conmutador para el portátil. Elige un PC si tienes uno de sobra y estás dispuesto a contar cómo te ha ido.",
      },
      {
        q: "¿Cómo se actualiza una sala con PC?",
        a: "Desde la pantalla de la mesa, en Options, después Settings, después Software, como en una Raspberry Pi, o ejecutando de nuevo el instalador en el PC. Una actualización desde Settings todavía no se ha verificado en un PC.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "Cómo mostrar un calendario de sala de Microsoft 365 en las pantallas de una sala de reuniones",
    metaTitle: "Un calendario de sala de Microsoft 365 en las pantallas",
    description:
      "Haz que una sala Croom lea un buzón de sala de Microsoft 365: registrar la aplicación, leer solo los buzones de sala, cuatro valores y la comprobación.",
    intro:
      "Una sala Croom puede leer las reservas de un buzón de sala de Microsoft 365 en lugar de un calendario de Google. Aparecen en la pantalla de la mesa, en el letrero de la puerta y en el televisor, y Join now (unirse ahora) se une a las que tienen un enlace de Zoom o de Google Meet. Siendo sinceros desde el principio: esto está verificado solo con una simulación de Microsoft Graph, nunca con un inquilino (tenant) real.",
    body: [
      { type: "h2", text: "Qué hace una sala con Microsoft 365, y qué no" },
      {
        type: "list",
        items: [
          "Muestra las reservas de la semana del buzón de sala, con cada repetición de una reunión periódica, y consulta el calendario cada 15 segundos.",
          "Join now se une a una reserva que tiene un enlace de Zoom o de Google Meet, y a la reunión de Teams que adjunta Outlook cuando la sala se une a Teams. Un enlace de Zoom o de Meet escrito en la invitación tiene prioridad sobre la reunión de Teams.",
          "Una reserva que solo tiene un enlace de Webex, o solo un enlace de Teams en una sala que no se une a Teams, se muestra como reserva y no se ofrece unirse a ella.",
        ],
      },
      {
        type: "p",
        text: "Con el acceso de lectura que configura esta guía, la sala lee este calendario y no reserva en él: sus pantallas dicen Book this room in Outlook: booking here is not set up (reserva esta sala en Outlook: aquí las reservas no están configuradas), y las personas reservan la sala en Outlook. Use now (usar ahora), Book room (reservar la sala), Cancel (cancelar) y End now (terminar ahora) funcionan en cuanto la aplicación tiene también permiso para escribir en el buzón de sala: el rol Application Calendars.ReadWrite, asignado con el mismo ámbito, es decir, todavía solo para los buzones de sala. Entonces la sala empieza a reservar por sí sola. Ese paso está en docs/reference.md, en el repositorio, y también se ha probado solo con una simulación.",
      },
      {
        type: "p",
        text: "Mientras no se puede conectar con Microsoft, la sala conserva las últimas reservas que leyó y dice Calendar offline since (calendario sin conexión desde), con la hora. Las guarda solo en memoria, así que una sala que se reinicia mientras Microsoft está fuera de alcance no tiene reservas que mostrar hasta que responde.",
      },
      { type: "h2", text: "Registra la aplicación" },
      {
        type: "p",
        text: "Esto se hace una sola vez, en el centro de administración de Microsoft Entra. La página del propio Microsoft, Register an application, tiene los nombres actuales del portal.",
      },
      {
        type: "steps",
        items: [
          "Abre Identity, después Applications, después App registrations, después New registration. Ponle un nombre, por ejemplo Croom rooms, elige Accounts in this organizational directory only (solo las cuentas de este directorio de la organización), deja vacío el URI de redirección y pulsa Register.",
          "En Overview, la página de resumen de la aplicación, copia el Application (client) ID y el Directory (tenant) ID.",
          "Abre Certificates & secrets y después New client secret. Copia enseguida el Value (valor) del secreto: solo se muestra en ese momento. El Secret ID que hay al lado no es el secreto.",
        ],
      },
      {
        type: "warning",
        text: "No añadas el permiso de aplicación de Microsoft Graph Calendars.Read en API permissions. Concedido ahí, permite a la aplicación leer el calendario de todos los buzones de la organización. El permiso se da solo para los buzones de sala, en el paso siguiente.",
      },
      { type: "h2", text: "Deja que lea los buzones de sala, y ningún otro" },
      {
        type: "p",
        text: "La forma que ofrece Microsoft de dar a una aplicación un permiso solo sobre algunos buzones es RBAC for Applications, en Exchange Online. Hace falta un miembro del grupo de roles Organization Management. En Exchange Online PowerShell, después de Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "La primera línea da a conocer la aplicación a Exchange. Los dos ID salen de la página Enterprise applications de Entra, no de App registrations, cuyo Object ID es otro distinto.",
          "Las dos siguientes marcan los buzones de sala que lee Croom y hacen con ellos un ámbito (scope). Ejecuta la línea de Set-Mailbox una vez por cada sala.",
          "La cuarta da acceso de solo lectura a los calendarios de esos buzones.",
          "Las dos últimas lo demuestran: InScope es True para una sala, y False para el buzón de cualquier otra persona.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft dice que un cambio en los permisos de una aplicación puede tardar de 30 minutos a 2 horas en aplicarse. Si la comprobación de la sala falla justo después de este paso, espera e inténtalo de nuevo.",
      },
      { type: "h2", text: "Conserva la invitación en el calendario de la sala" },
      {
        type: "p",
        text: "Un buzón de sala, tal como lo crea Exchange, borra el texto de cada invitación y sustituye su asunto por el nombre del organizador. Entonces la sala muestra el nombre del organizador en todas las reuniones y no encuentra ningún enlace de Zoom o de Meet al que unirse. Para conservar ambos, para cada sala:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Pon los valores en la sala" },
      {
        type: "steps",
        items: [
          "En la pantalla de la mesa, o en el navegador de un portátil en la dirección de la página de la sala, que es más cómodo para pegar, toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Calendar.",
          "En Calendar, elige Microsoft 365. La página muestra entonces los ajustes de Microsoft 365 en lugar de los de Google.",
          "Introduce el Directory (tenant) ID, el Application (client) ID y el Room mailbox (buzón de sala), por ejemplo room1@example.com.",
          "En Client secret, toca Type the secret (escribir el secreto) y pega el Value del secreto. No se vuelve a mostrar nunca: la página solo dice cuándo se guardó.",
          "Toca Save (guardar) y después Restart now (reiniciar ahora).",
        ],
      },
      { type: "h2", text: "Compruébalo" },
      {
        type: "p",
        text: "Abre Settings, después Check (comprobar), y toca Calendar. La comprobación inicia sesión, nombra el buzón de sala y enumera las reservas de los próximos siete días con el enlace que tiene cada una. Para una reunión de Teams en una sala que no se une a Teams dice Teams link (the room does not join Teams), es decir, enlace de Teams (la sala no se une a Teams). Cuando el calendario no se puede leer, dice por qué: el inquilino, el ID de cliente o el secreto rechazados, con el código de Microsoft, o el buzón de sala no encontrado o no abierto a esta aplicación, que es el paso de Exchange. La misma comprobación se ejecuta desde un terminal en el ordenador de la sala:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Después compara con Outlook las reservas de los primeros días en las pantallas de la sala. Nadie ha hecho funcionar todavía una sala con Microsoft 365, así que esta primera comparación importa.",
      },
      {
        type: "warning",
        text: "Un secreto de cliente caduca en la fecha que se eligió al crearlo, y ese día el calendario deja de leerse. Crea uno nuevo y guárdalo en Settings antes de esa fecha. Las nubes nacionales, como US Government y China, no se admiten.",
      },
    ],
    faq: [
      {
        q: "¿Se puede reservar la sala desde el letrero de la puerta o desde la mesa?",
        a: "Solo cuando la aplicación tiene permiso para escribir en el buzón de sala. Con el acceso de lectura que configura esta guía, la sala lee el calendario y sus pantallas dicen Book this room in Outlook (reserva esta sala en Outlook). Con el rol Application Calendars.ReadWrite sobre los buzones de sala, Use now, Book, Cancel y End now escriben en ese calendario. Eso solo se ha probado con una simulación, nunca con un inquilino (tenant) real.",
      },
      {
        q: "¿Se unirá la sala a una reunión de Teams desde el calendario?",
        a: "Solo cuando la sala se une a Teams, lo que requiere Azure Communication Services configurado por tu organización y solo se ha probado con una simulación. Si no, una reserva que solo tiene un enlace de Teams se muestra como reserva, sin botón Join. Si en la invitación se escribe un enlace de Zoom o de Google Meet, la sala se une a ese.",
      },
      {
        q: "¿Qué puede leer la aplicación?",
        a: "Solo los calendarios de los buzones de sala que pongas en su ámbito, y con este rol nunca escribe. El rol es Application Calendars.Read porque la sala necesita el texto de cada invitación para encontrar su enlace de Zoom o de Meet y su código de acceso.",
      },
      {
        q: "¿Dónde se guarda el secreto de cliente?",
        a: "En el ordenador de la sala, en /etc/croom/microsoft-credentials.json, legible solo por el usuario de la sala. Nunca se escribe en el archivo de configuración, nunca aparece en los registros y nunca se vuelve a mostrar.",
      },
      {
        q: "¿Cómo se muestran las reuniones privadas?",
        a: "Un buzón de sala quita la marca de privada de una invitación, salvo que RemovePrivateProperty se ponga en false con Set-CalendarProcessing. Una reserva que conserva la marca se muestra como Private meeting (reunión privada) en las pantallas de la sala.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "Cómo montar una sala de reuniones pequeña o huddle room para videollamadas",
    metaTitle: "Montar una sala pequeña o huddle room para videollamadas",
    description:
      "Monta una sala pequeña con una Raspberry Pi, un televisor y una cámara USB: un comando, sin panel ni archivo de configuración, y una primera llamada.",
    intro:
      "Una sala de reuniones pequeña, o huddle room, necesita poco: un televisor, una cámara con micrófono y algo que se una a la llamada. Con Croom, ese algo es una Raspberry Pi detrás del televisor, con tu móvil como mando. Este es el inicio rápido para una sola sala: sin panel de control, sin pantalla de mesa, sin letrero de puerta, sin calendario y sin ningún archivo que editar.",
    body: [
      { type: "h2", text: "Qué necesita una sala pequeña" },
      {
        type: "list",
        items: [
          "Un ordenador de sala: una Raspberry Pi 4 (4 GB) o una Pi 5 con Raspberry Pi OS de 64 bits con escritorio. Un PC con Debian 13 o Ubuntu 24.04 LTS puede ocupar su lugar; esa instalación está verificada solo en contenedores.",
          "Un televisor, en su puerto HDMI.",
          "Una cámara USB con micrófono, y un altavoz: el de la propia cámara o el del televisor.",
          "Tu red. El ordenador de la sala y tu móvil o tu portátil deben estar en la misma.",
          "Para la primera llamada, una de estas dos cosas: una cuenta de Google para la sala, para unirse a Google Meet, o las claves de una aplicación Meeting SDK de Zoom, para unirse a Zoom.",
        ],
      },
      {
        type: "p",
        text: "Sin ninguna de las dos, la sala arranca y muestra sus páginas, pero no se une a ninguna llamada. Google Meet rechaza a un invitado que llega mediante un navegador automatizado, y Zoom lo bloquea en su cliente web. Croom no disfraza su navegador para esquivarlo. Las salas del proyecto usan un usuario de Google Workspace; una cuenta personal de Google no se ha probado.",
      },
      { type: "h2", text: "Instalar: un comando" },
      {
        type: "p",
        text: "En el ordenador de la sala, con la sesión iniciada como su usuario habitual, con un teclado o por SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Esa es toda la instalación. Tarda varios minutos: descarga el software de la sala y un navegador. El instalador escribe él mismo la configuración de la sala: una sala, sin panel de control, sin calendario, sin control del televisor. Si no le das un nombre, la sala toma el nombre de la máquina. Para ponerle uno, termina la primera línea de esta otra manera:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "Para leer el script antes de ejecutarlo como root, clona el repositorio y ejecuta installer/install.sh desde ahí con la misma opción --name, y después reinicia.",
      },
      { type: "h2", text: "Qué ves" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Después del reinicio, el televisor muestra Set up this room (configura esta sala) y una dirección en letras grandes, por ejemplo http://192.168.1.20:8080, con la misma dirección en forma de código QR al lado.",
          "Abre la dirección en tu móvil o en tu portátil, o apunta al código con la cámara del móvil. Esta es la página de la sala.",
          "En una sala nueva, la página de la sala muestra Get started (primeros pasos): Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar y Pair the TV. Cada fila dice en qué punto está, y un toque abre la pantalla donde se hace.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Si el televisor no muestra nada nuevo unos minutos después del reinicio, mira el software de la sala en el ordenador de la sala:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "La primera llamada" },
      {
        type: "steps",
        items: [
          "Con Google Meet: toca Sign in to Google (iniciar sesión en Google). La primera vez, eliges un PIN de 4 a 8 dígitos. La página de inicio de sesión de Google se abre en el televisor, tu móvil se convierte en un panel táctil para manejarla, y Type on the TV (escribir en el televisor) hace aparecer un teclado. Inicia sesión con la cuenta de Google de la sala y después toca Done (listo).",
          "Con Zoom: toca Add Zoom keys (añadir las claves de Zoom) y después Type the keys (escribir las claves). Introduce la clave del SDK y el secreto del SDK, toca Save the keys (guardar las claves) y después Restart now (reiniciar ahora).",
          "En Join with a link (unirse con un enlace), pega un enlace o escribe un ID de reunión de Zoom o un código de Meet, y toca Join (unirse).",
          "Durante la llamada, tu móvil muestra los controles de la reunión: silenciar, cámara y Leave (salir).",
        ],
      },
      {
        type: "p",
        text: "Una llamada de Meet organizada por otra persona puede pedir a su anfitrión que deje entrar a la sala. Las reuniones de Zoom de tu propia cuenta funcionan solo con las dos claves; las reuniones organizadas por otra cuenta necesitan además que Zoom revise tu aplicación. Después de la primera llamada de la sala, el televisor vuelve a su protector de pantalla y Get started desaparece de la página de la sala, para siempre.",
      },
      { type: "h2", text: "Qué añadir después" },
      {
        type: "list",
        items: [
          "Un calendario, para que la sala muestre sus reservas y Join now (unirse ahora): Options (opciones), después Settings (ajustes), después Calendar.",
          "El control del televisor, para el encendido, la entrada, el volumen y un mando a distancia: Options, después TV, después Find TVs (buscar televisores).",
          "Una pantalla de mesa: el navegador de cualquier tableta en la misma dirección.",
          "Un letrero de puerta: cualquier pantalla pequeña con navegador en la misma dirección terminada en /sign.",
          "El panel de control, para vigilar varias salas: se instala en otra máquina.",
        ],
      },
      { type: "h2", text: "Conviene saberlo" },
      {
        type: "warning",
        text: "Las páginas de la sala están abiertas en tu red, por HTTP sin cifrar. Cualquiera que pueda llegar al ordenador de la sala por el puerto 8080 puede unirse a una reunión y salir de ella desde ahí. Settings es la única parte protegida por el PIN. Las mismas páginas responden por HTTPS en el puerto 8443, con un certificado de la autoridad de la propia sala: un móvil o un portátil que confía en ella queda protegido de quien escuche en la red, y la dirección de la página de la sala seguida de /trust explica cómo hacerlo. Esto no se ha probado en dispositivos reales. Pon la sala en una red de confianza.",
      },
      {
        type: "warning",
        text: "Siendo sinceros, el proyecto todavía no ha probado el inicio rápido en hardware real. Se ejecuta en un contenedor de Debian 13 con cada cambio, hasta la dirección en el televisor y Get started en la página de la sala. El software de sala que instala ha funcionado en salas reales con una Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "¿Necesito antes un panel de control, una pantalla de mesa o un calendario?",
        a: "No. Cada uno de ellos es un paso siguiente, no algo que necesites antes de la primera llamada. Todo lo que enumeraba Get started sigue en Options y después Settings.",
      },
      {
        q: "¿Puede la sala unirse a Microsoft Teams o Webex?",
        a: "A Webex, no. A Teams, donde tu organización lo ha configurado. La sala se une a Zoom y a Google Meet. Para otra llamada, únete desde tu propio portátil con su cámara y su micrófono.",
      },
      {
        q: "He olvidado el PIN de Settings. ¿Y ahora?",
        a: "Se restablece en el ordenador de la sala, desde su teclado o por SSH: borra el archivo /var/lib/croom/settings-pin.json con sudo. La siguiente persona que abra Settings elige un PIN nuevo.",
      },
      {
        q: "¿Cómo actualizo la sala más adelante?",
        a: "Abre Options, después Settings, después Software, o ejecuta de nuevo el instalador. Ejecutarlo de nuevo actualiza el software y conserva tus ajustes.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "Cómo cambiar los ajustes de una sala, actualizarla y volver a la versión anterior desde la pantalla de la mesa",
    metaTitle: "Ajustes, actualizaciones y vuelta atrás desde la mesa",
    description:
      "Cuida una sala Croom sin terminal: Settings protegido por un PIN, guardar con deshacer, actualizaciones que se deshacen solas y wifi con red de seguridad.",
    intro:
      "Después de la instalación, una sala Croom se cuida desde su pantalla de mesa. Options (opciones) y después Settings (ajustes) reúne todos los ajustes de la sala que antes exigían SSH: la configuración, las claves, el inicio de sesión de Google, las comprobaciones, el registro, los reinicios, las actualizaciones del software y la wifi. Las mismas páginas funcionan en el navegador de un portátil, en la dirección de la página de la sala.",
    body: [
      { type: "h2", text: "El PIN" },
      {
        type: "steps",
        items: [
          "En la pantalla de la mesa, toca Options y después Settings. La primera vez, te pide que elijas un PIN de 4 a 8 dígitos y que lo introduzcas otra vez.",
          "A partir de entonces pide el PIN, y sigue desbloqueado durante 5 minutos después de lo último que se haya hecho en él. La barra superior muestra la cuenta atrás, por ejemplo Locks in 4 min (se bloquea en 4 min).",
          "Toca Lock (bloquear) para terminarlo enseguida. Salir de Settings hacia la pantalla de reposo o hacia una reunión, o recargar la página, también lo termina.",
        ],
      },
      {
        type: "p",
        text: "Cinco PIN incorrectos bloquean el teclado del PIN durante 10 minutos. Security cambia el PIN: el actual, y después el nuevo dos veces. También muestra las direcciones HTTPS de la sala y la huella digital de la autoridad de certificación de la propia sala, y puede limitar Settings a HTTPS. Los controles de todos los días quedan fuera del PIN: Camera framing (encuadre de la cámara), Mic level (nivel del micrófono), Screensaver (protector de pantalla), el aspecto de Door sign (letrero de puerta), el mando del televisor y Key click (clic de las teclas).",
      },
      { type: "h2", text: "Las páginas" },
      {
        type: "list",
        items: [
          "Room: el nombre, la ubicación y la empresa de la sala, y la zona horaria.",
          "Calendar: Google Calendar, Microsoft 365 o ninguno, con los ajustes del elegido y su clave.",
          "Meetings: las plataformas, las claves del SDK de Zoom y Sign in to Google.",
          "Devices: el altavoz, el micrófono y la cámara, y los nombres de las posiciones guardadas de la cámara.",
          "Laptop switch, y AI & dashboard: Laptop mode, el encuadre automático, y la dirección del panel de control y su token de registro.",
          "Network: una tarjeta por dispositivo, con Change Wi-Fi (cambiar de wifi).",
          "Check: un botón para cada uno de Calendar, TV, Laptop switch, Google sign-in, Zoom keys, Dashboard y HTTPS.",
          "Logs: el registro del software de la sala, lo más reciente primero, como All (todo) o Warnings and errors (avisos y errores).",
          "Software: una tarjeta por dispositivo, con su versión, la más reciente en GitHub, Update (actualizar) y Reboot (reiniciar el equipo).",
        ],
      },
      {
        type: "tip",
        text: "Las pantallas llaman TV Pi al ordenador de la sala y Touch Pi a una pantalla de mesa, sean cuales sean los ordenadores.",
      },
      { type: "h2", text: "Guardar, reiniciar y deshacer" },
      {
        type: "p",
        text: "Cada campo se comprueba antes de escribir nada. Un valor rechazado dice por qué a su lado, y no se guarda nada. Un ajuste que la sala aplica al momento, como el horario de reservas, dice Saved (guardado). Cualquier otro dice Saved: applies after a restart (guardado: se aplica tras reiniciar), y la página muestra Restart now (reiniciar ahora).",
      },
      {
        type: "p",
        text: "Después de Restart now, la sala se vigila durante 2 minutos. Si no responde y había un cambio guardado esperando el reinicio, se restaura la configuración con la que la sala arrancó por última vez y la sala se reinicia de nuevo. La página dice entonces Your last change was undone: the room did not start with it (tu último cambio se ha deshecho: la sala no arrancó con él). Un cambio se deshace una sola vez. Las cinco versiones anteriores a cada guardado se conservan junto al archivo de configuración.",
      },
      { type: "h2", text: "Actualiza la sala" },
      {
        type: "steps",
        items: [
          "Abre Options, después Settings, después Software. Cada dispositivo tiene una tarjeta con su versión, la más reciente en GitHub y los cambios entre una y otra.",
          "Toca Update en la tarjeta de un dispositivo, o Update all (actualizar todo). Update all actualiza el ordenador de la sala en último lugar, porque su actualización reinicia la sala.",
          "Sigue el progreso en la tarjeta. El ordenador de la sala prepara la nueva versión junto a la que está en marcha, después pasa a ella en un solo paso y reinicia la sala.",
          "La Pi de la pantalla de la mesa instala la nueva versión y se reinicia sola. Un panel de letrero de puerta cuya aplicación está configurada como propietaria del dispositivo (device owner) instala la última versión publicada de su aplicación sin preguntar.",
        ],
      },
      {
        type: "p",
        text: "Las versiones son commits de la rama main en GitHub. El ordenador de la sala pregunta a GitHub por la más reciente, sin cuenta, y conserva la respuesta 10 minutos. Cuando GitHub no responde, Software dice Can't check for updates right now (ahora mismo no se pueden buscar actualizaciones), y todo lo demás funciona. Una actualización se rechaza durante una reunión, y mientras un cambio guardado espera un reinicio: primero Restart now, y después actualiza.",
      },
      { type: "h2", text: "Lo que se deshace solo, y Switch back to" },
      {
        type: "list",
        items: [
          "El ordenador de la sala: si la sala no responde en los 3 minutos siguientes a una actualización, vuelve a la versión anterior, se reinicia y dice que la actualización se ha deshecho porque la sala no arrancó con ella.",
          "Una preparación que falla, o que un corte de luz interrumpe, nunca ha tocado la versión en marcha.",
          "La Pi de la pantalla de la mesa: si no ha dado señales con la nueva versión en los 5 minutos siguientes a su reinicio, vuelve a la anterior y se reinicia de nuevo.",
          "El panel del letrero de puerta: no hay vuelta atrás, porque Android solo instala una versión más reciente.",
        ],
      },
      {
        type: "p",
        text: "El ordenador de la sala conserva las dos versiones más recientes. Switch back to (volver a), en su tarjeta, pasa a mano a la anterior.",
      },
      { type: "h2", text: "Wifi con red de seguridad" },
      {
        type: "p",
        text: "Change Wi-Fi, en la tarjeta de un dispositivo, pasa ese dispositivo a otra red. El dispositivo conserva la red en la que está, se une a la nueva y, en 90 segundos, tiene que poder hacer allí su trabajo: una pantalla de mesa o un letrero de puerta debe llegar al ordenador de la sala, y el ordenador de la sala a su puerta de enlace y a su pantalla de mesa. Si no, vuelve a la red anterior y dice por qué. Las redes WPA-Enterprise y WEP se rechazan, y también un cambio de wifi durante una reunión.",
      },
      { type: "h2", text: "Cuándo sigue haciendo falta un terminal" },
      {
        type: "p",
        text: "La primera instalación es un comando, y un PIN olvidado solo se restablece en el ordenador de la sala, desde su teclado o por SSH. No hace falta reiniciar: la siguiente persona que abra Settings elige un PIN nuevo.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "Siendo sinceros sobre las pruebas: guardar y deshacer, las actualizaciones del software y la vuelta a la versión anterior, y la wifi con su red de seguridad se han probado con simulaciones de las herramientas del propio sistema, de GitHub y de Android, todavía no en los dispositivos propios de una sala. Por HTTP sin cifrar, el PIN y una clave subida cruzan la red de la oficina sin cifrar. Por la dirección HTTPS de la sala, en una pantalla que confía en la autoridad de la propia sala, no lo hacen. El HTTPS se ha probado en una máquina de desarrollo y en contenedores, todavía no en los dispositivos propios de una sala.",
      },
    ],
    faq: [
      {
        q: "¿Y si una actualización estropea la sala?",
        a: "El ordenador de la sala vuelve atrás por sí solo: si la sala no responde en 3 minutos, regresa a la versión anterior y se reinicia. También puedes volver atrás a mano con Switch back to, en su tarjeta. La actualización de la aplicación de un panel de letrero de puerta no se puede deshacer.",
      },
      {
        q: "¿Puedo actualizar durante una reunión?",
        a: "No. Reiniciar la sala, reiniciar el equipo, actualizar, cambiar de wifi e iniciar sesión en Google se rechazan durante una reunión, con el mensaje Leave the meeting first (sal primero de la reunión). Antes de pasar a una nueva versión, una actualización espera además a que termine una reunión en curso, hasta 30 minutos.",
      },
      {
        q: "¿Funcionan las mismas páginas desde un portátil?",
        a: "Sí. Abre la dirección de la página de la sala, por ejemplo http://10.0.0.21:8080, en el navegador de un portátil conectado a la red de la oficina, y después Options y Settings. Es más cómodo para pegar claves. Solo falta el teclado en pantalla.",
      },
      {
        q: "¿Quién puede abrir Settings?",
        a: "Cualquiera que esté en la red y conozca el PIN. El resto de la página de la sala no pide inicio de sesión. Cinco PIN incorrectos bloquean el teclado del PIN durante 10 minutos.",
      },
      {
        q: "¿Funciona esto cuando el ordenador de la sala es un PC?",
        a: "Las mismas páginas están ahí. Una actualización del software desde Settings no se ha verificado en un PC, y Network puede decir que la red del PC está configurada de otra manera. Si el televisor se queda en negro después de una actualización en un PC, ejecuta de nuevo el instalador.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "Cómo unirse a Jitsi Meet en tu propio servidor desde una sala de reuniones",
    metaTitle: "Unirse a Jitsi Meet en tu propio servidor desde una sala",
    description:
      "Une una sala Croom a Jitsi Meet en un servidor que alojas tú: indícalo en Settings y pulsa Join now. Probado en contenedores, todavía no en una sala real.",
    intro:
      "Jitsi Meet es software libre que una organización puede ejecutar en un servidor propio. Una sala Croom se une allí a una reunión con Join now (unirse ahora), o con un enlace escrito en la mesa, y la llamada funciona entonces en el servidor que has indicado. Siendo sinceros desde el principio: esto se ha probado con una simulación y con un servidor autoalojado en contenedores, y todavía no en una sala real.",
    body: [
      { type: "h2", text: "Por qué un servidor propio" },
      {
        type: "p",
        text: "Una llamada de Zoom funciona en los servidores de Zoom, y una de Google Meet, en los de Google, se una a ellas lo que se una. Jitsi Meet es distinto: puedes alojar tú mismo el servidor, y entonces una llamada en él funciona en tus propias máquinas. La sala se une mediante la interfaz que el propio Jitsi ofrece a las páginas que lo incrustan, la IFrame API. Cada control de la mesa es uno de sus comandos, y lo que la mesa muestra después es lo que Jitsi ha respondido.",
      },
      {
        type: "warning",
        text: "En qué punto está esto: unirse a Jitsi Meet se prueba con una simulación de un servidor de Jitsi Meet, y se probó con un servidor autoalojado en contenedores, en una máquina de desarrollo y con un navegador sin interfaz gráfica (headless). Todavía no se ha probado en una sala real con una cámara, un micrófono y un televisor, y no se ha comprobado ni el sonido ni la imagen.",
      },
      { type: "h2", text: "Antes de empezar" },
      {
        type: "list",
        items: [
          "Un servidor de Jitsi Meet propio al que la sala pueda llegar por https, y su nombre, por ejemplo meet.example.org.",
          "El PIN de Settings de la sala.",
          "Solo si el servidor pide un token: el ID de la aplicación y el secreto que se le dio al servidor.",
        ],
      },
      { type: "h2", text: "Indica el servidor en Settings" },
      {
        type: "steps",
        items: [
          "En la página de la sala toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Meetings.",
          "En Platforms (plataformas), activa Jitsi Meet.",
          "En Jitsi Meet servers (servidores de Jitsi Meet), escribe el nombre del servidor, uno por línea: meet.example.org, o meet.example.org:8443 para un servidor en un puerto propio. Escribe solo el nombre, sin https delante y sin el nombre de una reunión detrás.",
          "Toca Save (guardar), y reinicia el software de la sala cuando la página lo indique.",
        ],
      },
      {
        type: "p",
        text: "La lista está vacía hasta que alguien indica un servidor, y un enlace es una reunión de Jitsi solo cuando su servidor está en la lista. La coincidencia es exacta: sub.meet.example.org es otro servidor. Un enlace a un servidor que no está en la lista no se abre nunca. Una reserva que tiene uno se muestra sin Join now, y uno escrito en la mesa recibe la respuesta «Unsupported meeting link» (enlace de reunión no admitido).",
      },
      { type: "h2", text: "Pon el enlace en una reserva, o escríbelo en la mesa" },
      {
        type: "p",
        text: "El enlace de una reunión es el nombre del servidor y el nombre de la reunión:",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "En una reserva, en Google Calendar o en Microsoft 365, la sala lee el enlace de la ubicación y de la descripción, y Join now se une a esa reunión. En la mesa, escribe o pega el enlace completo en el cuadro de la pantalla de reposo: no hay una forma corta, como sí lo es un ID de reunión de Zoom. La sala lee del enlace el servidor y el nombre de la reunión, y nada más, porque se une con sus propios ajustes y con su propia identidad. Su nombre en la reunión es el nombre de la sala, salvo que Name in meetings tenga un valor en Settings, Meetings.",
      },
      { type: "h2", text: "Qué puede hacer la mesa en la reunión, y qué no" },
      {
        type: "list",
        items: [
          "Mute (silenciar), Turn camera off (apagar la cámara) y Raise hand (levantar la mano), como en las demás plataformas.",
          "Gallery view (vista de galería) y Speaker view (vista del orador): la vista en mosaico de Jitsi, activada y desactivada.",
          "Participants (participantes): la lista propia de Jitsi, con Muted (silenciado), Video off (vídeo apagado), Hand raised (mano levantada) y Host (anfitrión) para un moderador.",
          "Chat: leer, y enviar un mensaje.",
          "Mientras la sala es moderadora: Mute all (silenciar a todos), y Mute y Remove (quitar) en la fila de una persona.",
          "Leave (salir), y los controles propios de la sala: Magnify (ampliar), TV, Touchpad (panel táctil), el volumen y la cámara.",
        ],
      },
      {
        type: "p",
        text: "No se ofrecen, porque la interfaz de Jitsi no da ninguna manera de hacerlo: Reactions (reacciones), Captions (subtítulos), Hide self view (ocultar la vista propia), Pin (fijar), admitir desde la mesa a quienes esperan en una sala de espera, grabar, bloquear la reunión y terminarla para todos. La sala no comparte su pantalla. La imagen en directo de la cámara no aparece en la mesa durante una reunión de Jitsi, y Frame people (encuadrar a las personas) y Auto framing (encuadre automático) no tienen entonces ninguna imagen con la que trabajar: la sala toma esa imagen de la propia página de la llamada, y Jitsi abre la cámara dentro de su marco (frame). Las posiciones guardadas y los botones de pequeños movimientos mueven la cámara como siempre. Un control cuyo comando no existe en la versión de Jitsi Meet del servidor no se muestra.",
      },
      { type: "h2", text: "Una contraseña y una sala de espera" },
      {
        type: "list",
        items: [
          "Una contraseña. Un enlace de Jitsi no lleva ninguna. Cuando la reunión tiene una, el intento de unirse termina con «Jitsi needs the meeting password» (Jitsi necesita la contraseña de la reunión), y la tarjeta de la mesa vuelve a poner el enlace, con el campo Passcode (código de acceso) y Join again (unirse de nuevo).",
          "Una sala de espera. La sala llama a la puerta por sí sola, con su nombre, y la mesa dice «Waiting for the host to let the room in.» (esperando a que el anfitrión deje entrar a la sala) durante un máximo de cinco minutos. Si un moderador se niega, el intento de unirse termina con «The meeting's moderator did not let the room in» (el moderador de la reunión no ha dejado entrar a la sala).",
          "Si no la dejan entrar, por el motivo que sea. La mesa dice por qué con palabras sencillas, y el televisor vuelve a su protector de pantalla. La sala nunca se queda llamando a la puerta de una reunión sin nadie delante del televisor para verlo.",
        ],
      },
      { type: "h2", text: "Un servidor que pide un token" },
      {
        type: "p",
        text: "Un servidor de Jitsi Meet se puede configurar para que solo su propia gente pueda empezar reuniones o unirse a ellas, con un JSON Web Token (JWT). La sala tiene entonces un archivo de clave, guardado como sus demás claves. El archivo indica el único servidor para el que sirve, y contiene el ID de la aplicación y su secreto:",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "En la página de la sala toca Options (opciones), después Settings (ajustes), introduce el PIN y abre Meetings.",
          "En Jitsi server key (clave del servidor de Jitsi), toca Upload (subir) para entregar el archivo desde un portátil, o From USB stick (desde una memoria USB).",
          "Lee lo que la página muestra entonces: la aplicación y el servidor para los que sirve la clave, y la fecha. La clave en sí no se vuelve a mostrar nunca.",
        ],
      },
      {
        type: "p",
        text: "Con ese archivo, la sala firma un token cada vez que se une: solo para esa reunión, válido durante tres horas y con su nombre en la reunión. La clave va al servidor que indica su archivo y a ningún otro, y en cualquier otro servidor de la lista la sala se une como invitada. Hay un solo archivo de clave, así que un solo servidor protegido. Sin clave, un servidor así rechaza a la sala, y la mesa dice que añadas la clave del servidor en Settings, Meetings.",
      },
      { type: "h2", text: "Qué carga la página de la sala" },
      {
        type: "p",
        text: "La reunión se muestra en una página propia de la sala, que se sirve al navegador de la propia sala y a nadie más. Su política de seguridad le permite cargar un script y un marco (frame) desde el servidor que has indicado, y desde ningún otro lugar. Entrega la cámara, el micrófono y los altavoces solo a ese servidor, y no entrega la pantalla.",
      },
      {
        type: "p",
        text: "Lo que esto no cubre: la página de la reunión que hay dentro del marco es del servidor, y sigue las reglas del propio servidor. Qué carga esa página, y por dónde viajan el sonido y la imagen de la llamada, lo decide quien gestiona ese servidor. Ese es el sentido de indicarlo tú.",
      },
      { type: "h2", text: "Por qué no meet.jit.si" },
      {
        type: "p",
        text: "meet.jit.si es el servicio público del propio Jitsi. Solo está en la lista de la sala si lo escribes, y no es un servidor tuyo. Pide a la primera persona de una reunión que inicie sesión con una cuenta de Google, GitHub o Facebook. Su propia interfaz dice, de una llamada incrustada en otra página, como lo está la de la sala, que la incrustación solo está pensada para demostraciones, y que la llamada se desconecta al cabo de unos minutos. No se ha probado nada con él. No cuentes con él para una sala.",
      },
    ],
    faq: [
      {
        q: "¿Necesita la sala una cuenta para unirse a Jitsi Meet?",
        a: "No, salvo que el servidor pida un token. La sala necesita el nombre del servidor en Settings, y se une con el nombre de la propia sala. Para un servidor que pide un token, la sala firma uno con el archivo de clave que le diste en Settings.",
      },
      {
        q: "¿Se ha probado esto en una sala de reuniones real?",
        a: "No. Se prueba con una simulación de un servidor de Jitsi Meet con cada cambio, y se probó con un servidor autoalojado en contenedores, en una máquina de desarrollo, con un navegador sin interfaz gráfica (headless) y con una cámara y un micrófono ficticios. Todavía no se ha probado en una sala real, y no se ha comprobado ni el sonido ni la imagen.",
      },
      {
        q: "¿Una llamada de Jitsi Meet se queda en nuestras propias máquinas?",
        a: "La llamada funciona en el servidor que has indicado. Si alojas tú mismo ese servidor, la llamada funciona en tus propias máquinas. Qué carga la página de reunión del servidor, y por dónde viajan el sonido y la imagen, lo decide quien gestiona el servidor. Una llamada de Zoom o de Google Meet funciona en los servidores de Zoom o de Google.",
      },
      {
        q: "La mesa dice «Unsupported meeting link». ¿Por qué?",
        a: "El servidor del enlace no está en la lista de la sala. Añade su nombre en Settings, después Meetings, después Jitsi Meet servers, exactamente como está escrito en el enlace, y después guarda y reinicia el software de la sala. Un nombre con algo delante, como sub.meet.example.org, es otro servidor.",
      },
      {
        q: "¿Puede la mesa dejar entrar a quienes esperan en la sala de espera, o grabar la reunión?",
        a: "No. La interfaz de Jitsi para las páginas que lo incrustan no da ninguna manera de hacerlo, así que la mesa no ofrece ni lo uno ni lo otro. Cuando alguien llama a la puerta, el aviso del propio Jitsi aparece en el televisor, y se responde con el Touchpad (panel táctil) de la mesa.",
      },
    ],
    updated: "2026-11-30",
  },
];
