// The sovereignty page, in Spanish (neutral, informal address), translated from lib/sovereignty/en.ts.
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts. What is said of Croom is the
// reference's, with its limits: a Zoom or Google Meet call still runs on Zoom's
// or Google's servers, and only a call on a Jitsi Meet or BigBlueButton server you host runs on
// your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Soberanía",
  home: {
    title: "La sala sigue siendo tuya",
    lead: "Croom encaja mejor en las administraciones públicas, la sanidad, las finanzas, los despachos de abogados, los laboratorios de investigación y cualquier organización que deba mantener la confidencialidad.",
    points: [
      "Sin licencia que renovar. Nadie de fuera puede apagar una sala.",
      "Sin la nube de ningún proveedor. El panel de control funciona en un ordenador tuyo.",
      "Sin ataduras. El hardware es una Raspberry Pi o un PC, y cada línea del código es pública.",
    ],
    limit: "Croom deja la sala en tus manos, y una llamada solo cuando va por un servidor que alojas tú. No tiene ninguna certificación, no ha pasado ninguna auditoría de seguridad independiente y no se ha probado en hardware real, así que revísalo como cualquier software que hagas funcionar tú mismo. Una llamada en Zoom, Google Meet o Teams sigue funcionando en los servidores de esas empresas.",
    link: "Lo que queda en tus manos, y lo que no",
  },
  title: "Una sala de reuniones que sigue siendo tuya",
  lead: "La soberanía digital, en una sala de reuniones, se reduce a tres cosas sencillas. La sala funciona con hardware que es tuyo. Nadie de fuera puede apagarla. Y puedes leer lo que hace. Esto es lo que Croom deja en tus manos, y lo que no.",
  ownTitle: "Lo que está en tus manos",
  own: [
    { title: "El hardware", body: "Una Raspberry Pi o un PC que has comprado tú, un televisor y una cámara USB. Cada pieza se puede cambiar por otra, de cualquier tienda." },
    { title: "El software", body: "Cada línea es pública, bajo la licencia Apache 2.0. Puedes ejecutarlo, leerlo, cambiarlo y quedarte con tus cambios." },
    { title: "La gestión", body: "El panel de control funciona en un ordenador tuyo. No hay ningún portal de un proveedor en el que iniciar sesión, ni cuenta de Croom." },
    { title: "Las claves", body: "La clave del calendario o la contraseña de tu propio servidor de calendario, las claves de Zoom, la clave de Azure Communication Services para Teams, la clave de un servidor Jitsi Meet que la pida, las claves de los servicios de notas de reunión y la contraseña del relé de correo, la contraseña o el secreto de la carpeta o el webhook al que pueden enviarse las notas, la contraseña del bróker MQTT, la contraseña de la cuenta de Matrix de la sala para Element Call, la clave del servicio de asistencia para Informar de un problema, la clave de emparejamiento del televisor, la clave propia de la sala para el panel de control y la clave de su propia autoridad de certificación para HTTPS se quedan en el dispositivo de la sala. No se nos envían: no hay adónde enviarlas." },
    { title: "El interruptor", body: "No hay licencia que renovar. Una sala no le pide permiso a nadie para empezar una reunión." },
  ],
  dependTitle: "De quién depende una sala",
  dependLead: "Una sala con licencia de un proveedor funciona mientras el proveedor lo diga. Esto es lo que dicen los propios proveedores, en sus páginas públicas.",
  colCroom: "Una sala Croom",
  colLicensed: "Una sala con licencia",
  depend: [
    {
      criterion: "Para empezar una reunión",
      croom: "El permiso de nadie. No hay licencia.",
      licensed: "Una licencia al corriente de pago. La ayuda de Google dice que, cuando las licencias de Meet hardware no se renuevan, los dispositivos no pueden unirse a reuniones, y que más adelante se dan de baja y sus datos se eliminan.",
    },
    {
      criterion: "Para gestionar las salas",
      croom: "Un panel de control en un ordenador tuyo. Una sola sala no necesita ninguno.",
      licensed: "La nube del proveedor. Meet hardware se registra en la consola de administración de Google. Microsoft dice que los dispositivos de Teams Rooms sin licencia Pro pierden el acceso a las funciones de gestión de Pro.",
    },
    {
      criterion: "Cuando el hardware envejece",
      croom: "Ningún proveedor pone una fecha. Cambia la Raspberry Pi por otra, o por un PC.",
      licensed: "La fecha la pone el proveedor. Google dice que un dispositivo que ha pasado su fecha de fin de soporte de Meet podría dejar de funcionar por completo en cualquier momento. Microsoft dice que algunos dispositivos certificados de Teams Rooms no se pueden actualizar a Windows 11 y hay que sustituirlos.",
    },
    {
      criterion: "Si quien lo hace pasa a otra cosa",
      croom: "Las salas siguen funcionando con la versión que tienen. El código sigue siendo público, y nada en una sala se conecta con nosotros.",
      licensed: "La sala va detrás. Zoom anunció que su aplicación de controlador dejaría de funcionar en algunos dispositivos Android antiguos cuando esa versión llegara al final de su vida útil, en febrero de 2025.",
    },
    {
      criterion: "Lo que cuesta mantenerla",
      croom: "Nada. No hay cuota por sala.",
      licensed: "Una cuota por cada sala, cada año. Microsoft Teams Rooms Basic es la excepción: gratis, para un número limitado de salas.",
    },
  ],
  othersTitle: "Lo que sigue dependiendo de otros",
  othersLead: "Siendo sinceros, la sala es tuya, y una llamada solo es tuya en un servidor de Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk o Element Call propio. Esto es lo que una sala Croom sigue necesitando de otros.",
  others: [
    { title: "La reunión en sí", body: "Una llamada de Zoom funciona en los servidores de Zoom, y una de Google Meet, en los de Google. Croom se une a ellas y no las sustituye. Una sala también se une a Jitsi Meet en un servidor que tú indiques: si alojas tú mismo ese servidor, la llamada funciona en tus propias máquinas. Unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real. También se une a BigBlueButton en los servidores que tú indiques, del mismo modo; eso está probado con una simulación, y en reuniones en un servidor real en contenedores, nunca en una sala real. También se une a La Suite Meet en los servidores que tú indiques, del mismo modo; esa unión está probada con una simulación, y en llamadas en un servidor real en contenedores, nunca en una sala real. También se une a Nextcloud Talk en los servidores que tú indiques, del mismo modo, como invitada; esa unión está probada con una simulación, y en llamadas en un servidor real en contenedores sin nadie más en ellas, nunca en una sala real. Salvo que tu servidor indique otro, la página de Talk usa el servidor STUN de Nextcloud GmbH, que ve la dirección pública de la sala. También se une a Element Call en los servidores que tú indiques, con la cuenta de Matrix propia de la sala o como invitada que su página registra allí; eso se ha probado con una simulación, y se hizo una vez en contenedores a través de la propia página de Element Call, sola en la llamada con una cámara y un micrófono simulados, nunca en una llamada con nadie más." },
    { title: "El calendario", body: "Una sala lee Google Calendar, Microsoft 365 o un calendario en un servidor propio que hable CalDAV, como Nextcloud: entonces el calendario también se queda en tus máquinas. Se ha probado con una simulación y con Radicale y Nextcloud en contenedores, todavía no en una sala real. También funciona sin calendario: únete con un enlace o con un ID de reunión." },
    { title: "Las reglas de los servicios de reuniones", body: "Para unirse a Zoom, una sala necesita las claves de una aplicación Meeting SDK de Zoom. Zoom revisa esa aplicación antes de que pueda unirse a reuniones organizadas por otras cuentas." },
    { title: "Los servicios de IA, si eliges uno alojado", body: "Las notas de reunión pueden funcionar con un modelo en tu propia red, y entonces nada sale de ella. Un proveedor alojado recibe el sonido o las palabras de cada reunión para la que se usa." },
    { title: "Las actualizaciones", body: "Una sala busca en GitHub una versión más reciente de Croom. Con acceso root al ordenador de la sala, puedes indicar en su lugar un espejo git propio y mantener las salas en una versión; el letrero de puerta toma entonces su app de una lista de versiones que sirves tú, o no se actualiza. Una actualización sigue necesitando el índice de paquetes de Python y el servidor de descargas de Playwright, o espejos propios de ellos. Si no se puede llegar al origen de las actualizaciones, la sala sigue funcionando con la versión que tiene." },
    { title: "Tú", body: "Croom es un proyecto joven, sin una empresa detrás y sin línea de soporte. La sala la instalas y la cuidas tú, o se lo pides a alguien que sepa." },
  ],
  fitTitle: "Para organizaciones que deben mantener la confidencialidad",
  fitLead: "Las administraciones públicas, la sanidad, las finanzas, los despachos de abogados y los laboratorios de investigación a menudo no pueden dejar que una sala de reuniones dependa de la nube de un proveedor, ni usar un software que nadie puede leer. Ahí es donde Croom encaja mejor.",
  fit: [
    { title: "Cada línea se puede auditar", body: "El código es público, bajo la licencia Apache 2.0. Tu equipo de seguridad puede leerlo entero, compilarlo desde el código fuente y quedarse con la versión que revisó." },
    { title: "Funciona donde ya están tus datos", body: "La sala, sus claves y su panel de control funcionan en tu propio hardware y en tu propia red. Con un servidor de Jitsi Meet propio y las notas de reunión con un modelo propio, la llamada y sus notas se quedan en tus máquinas. Una llamada en un servidor de BigBlueButton, La Suite Meet, Nextcloud Talk o Element Call propio también se queda en tus máquinas, sin notas." },
    { title: "No envía nada a quienes lo hacen", body: "No hay servidores de Croom, ni cuenta, ni telemetría nuestra. La página de privacidad dice, línea por línea, con quién habla una sala." },
    { title: "Nada cambia hasta que tú lo decides", body: "Una sala instala una versión nueva solo cuando alguien pulsa Update (actualizar). El ordenador de la sala y la Raspberry Pi de la mesa vuelven solos a la versión anterior si la nueva no arranca." },
  ],
  fitLimits: "Siendo sinceros sobre lo que aún falta: Croom no tiene ninguna certificación, no ha pasado ninguna auditoría de seguridad independiente y no se ha probado en hardware real. Sus páginas están abiertas en tu red local, por HTTP sin cifrar salvo para una pantalla que confía en la autoridad de certificación propia de la sala, y sus actualizaciones vienen de GitHub salvo que indiques un espejo propio. Actualizar desde un espejo se ha probado con una simulación y con Forgejo en un contenedor, no en una organización real, y aún no se verifica la firma de los commits.",
  whatIfTitle: "Si algo va mal",
  whatIf: [
    { q: "Se cae la conexión a internet", a: "Las páginas propias de la sala salen del ordenador de la sala, en tu red, así que la pantalla de la mesa y el letrero de la puerta se siguen abriendo. Una llamada de Zoom o de Google Meet necesita internet, porque esos servicios están en internet." },
    { q: "El panel de control no funciona", a: "Las salas se unen a las reuniones sin él. El panel de control muestra las salas; no las hace funcionar." },
    { q: "Falla una Raspberry Pi", a: "Compra otra, o usa un PC, y vuelve a instalar la sala con su archivo de configuración y sus claves." },
    { q: "Una actualización sale mal", a: "El ordenador de la sala y la Raspberry Pi de la mesa vuelven solos a la versión que tenían antes si la nueva no arranca." },
    { q: "Un servicio de reuniones cambia su precio o sus condiciones", a: "La sala no es un producto de ese servicio. Se une a Zoom, a Google Meet y a Jitsi Meet en un servidor que tú indiques, y puedes dejar de usar cualquiera de ellos sin cambiar de sala." },
    { q: "El proyecto Croom se detiene", a: "Nada en una sala se conecta con nosotros, así que nada se detiene. Te quedas con el software, y con el derecho a cambiarlo." },
  ],
  privacyLink: "Con quién habla una sala, línea por línea",
  costLink: "Cuánto cuesta una sala de reuniones",
  faq: [
    {
      q: "¿Qué significa la soberanía digital en una sala de reuniones?",
      a: "Que la sala está bajo tu control: funciona con hardware que es tuyo, en tu red, con software que puedes leer, y ningún proveedor puede apagarla ni decidir cuándo es demasiado vieja. Croom está hecho así. Una llamada sigue funcionando en el servicio de reuniones al que te unes. En un servidor de Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk o Element Call propio, ese servicio también es tuyo.",
    },
    {
      q: "¿Croom mantiene mis reuniones dentro de mi organización?",
      a: "Solo cuando la reunión funciona en un servidor de Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk o Element Call que alojas tú. Una llamada de Zoom funciona en los servidores de Zoom, y una de Google Meet, en los de Google, se una a ellas lo que se una. Una sala también se une a Jitsi Meet en un servidor que tú indiques, y cuando ese servidor es tuyo la llamada funciona en tus propias máquinas. Unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real. Lo mismo vale para BigBlueButton en un servidor tuyo, una unión probada con una simulación y en reuniones en un servidor real en contenedores. Y para La Suite Meet y Nextcloud Talk en un servidor tuyo, dos uniones probadas con una simulación y en llamadas en un servidor real en contenedores. Y para Element Call en un servidor tuyo, una unión probada con una simulación, y hecha una vez en contenedores, sola en la llamada. En todos los casos, la sala en sí se queda dentro: su software, sus claves, sus ajustes y su panel de control. Las notas de reunión, si las activas, siguen a los servicios que elijas: con un modelo en tu propia red, también se quedan dentro. Una copia de las notas enviada por correo al organizador de una reserva va allí donde esté su buzón.",
    },
    {
      q: "¿Una sala Croom funciona sin internet?",
      a: "Sus propias páginas sí, en tu red: la pantalla de la mesa y el letrero de la puerta se siguen abriendo. Una llamada de Zoom o de Google Meet no, porque esos servicios están en internet. Una llamada en un servidor de Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk o Element Call que esté en tu propia red no se ha probado sin internet.",
    },
    {
      q: "¿Croom envía datos a quienes lo hacen?",
      a: "No. No hay servidores de Croom, ni cuenta, ni telemetría nuestra. Una sala habla con los servicios de reuniones, con su calendario, con tu propio panel de control y con GitHub, o el espejo que indiques, para las actualizaciones, y también con el servicio de voz a texto y el modelo de lenguaje que elegiste, si activas las notas de reunión. Y con el relé de correo que indiques, cuando alguien en la mesa pide enviar las notas por correo, y con la carpeta o el webhook que indiques, cuando alguien pide enviarlas allí.",
    },
    {
      q: "¿Es Croom adecuado para sectores regulados y trabajo confidencial?",
      a: "Responde a lo primero que piden: un código que cualquiera puede auditar, una sala y un panel de control en tus propias máquinas, y nada enviado a quienes lo hacen. No tiene ninguna certificación, no ha pasado ninguna auditoría de seguridad independiente y no se ha probado en hardware real, así que revísalo como cualquier software que hagas funcionar tú mismo. Una llamada en Zoom, Google Meet o Teams sigue funcionando en los servidores de esas empresas.",
    },
    {
      q: "¿Qué le pasa a una sala con licencia cuando la licencia se acaba?",
      a: "Depende del proveedor. La página de ayuda de Google dice que los dispositivos Meet hardware cuyas licencias no se renuevan no pueden unirse a reuniones. Una sala Croom no tiene licencia, así que no hay nada que se acabe.",
    },
  ],
  meta: {
    title: "Soberanía digital para salas de reuniones | Croom",
    description: "Una sala Croom funciona con hardware que es tuyo, sin licencia que renovar, sin nube de proveedor y sin cuenta. Qué queda en tus manos y qué depende de otros.",
  },
  sharePoints: [
    "Código abierto, cada línea se puede auditar",
    "En tus propias máquinas, sin nube de proveedor ni cuenta",
    "Sin licencia que nadie te pueda quitar",
    "Las llamadas pueden quedarse en un servidor tuyo",
  ],
};

export default COPY;
