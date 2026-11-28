import type { Comparison } from "./types";

// Spanish comparison pages (neutral Spanish, informal "tú"), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// A faithful translation: every claim about another product is the English one, no more and no less,
// and comes from that vendor's own public pages, listed in `sources` and read on the `checked` date.
// Prices change and vary by region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

export const COMPARISONS_ES: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom frente a Zoom Rooms: ¿contratar la licencia de Zoom Rooms o montar la sala con una Raspberry Pi?",
    metaTitle: "Croom frente a Zoom Rooms: alternativa de código abierto",
    description:
      "Zoom Rooms se licencia por sala y se une a Zoom, Teams, Meet y Webex. Croom es gratis, usa una Raspberry Pi y se une a Zoom y Meet. Una comparativa justa.",
    intro:
      "Zoom Rooms es el software del propio Zoom para salas de reuniones, con licencia por sala, que se ejecuta en dispositivos dedicados de Zoom Rooms (appliances) o en un ordenador con Windows o Mac. Croom es un software gratuito y de código abierto que convierte una Raspberry Pi en un sistema de sala para Zoom y Google Meet. Responden a la misma necesidad a escalas muy distintas.",
    verdict:
      "Si tu organización vive en Zoom y quiere un producto comercial con hardware certificado que además llegue a reuniones de Teams, Google Meet y Webex, Zoom Rooms es la opción más segura. Croom encaja con un equipo pequeño que usa Google Workspace, que se siente cómodo instalando software en una Raspberry Pi y que no quiere una licencia por sala. Croom es un proyecto joven sin soporte de un proveedor, y las reuniones de Zoom organizadas por otras cuentas requieren antes que Zoom apruebe tu propia aplicación Meeting SDK.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi detrás del televisor.",
        other: "El software de sala de Zoom, que se ejecuta en un dispositivo dedicado de Zoom Rooms (appliance) o en un ordenador con Windows o Mac, con un controlador.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta, sin cuotas.",
        other: "Una licencia de Zoom Rooms por cada sala, facturada mensual o anualmente. Zoom ofrece una prueba de 30 días.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) o Pi 5, cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Un dispositivo dedicado de Zoom Rooms, un iPad, o un ordenador con macOS o Windows. Zoom enumera hardware certificado, probado con los principales fabricantes.",
      },
      {
        criterion: "Reuniones de Zoom",
        croom: "Se une mediante el Meeting SDK de Zoom. Las reuniones de tu propia cuenta de Zoom funcionan. Las reuniones organizadas por otra cuenta requieren tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom.",
        other: "El software de sala del propio Zoom. Su guía de configuración enumera como requisitos previos una licencia de Zoom Rooms, un dispositivo compatible y un rol de administrador.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Google Meet",
        croom: "La sala se une con la sesión iniciada como su propio usuario de Google Workspace, con silenciar, cámara, subtítulos, diseño, chat y acciones del anfitrión desde la mesa.",
        other: "Se une mediante el ajuste de interoperabilidad de Zoom. El artículo de Zoom dice que esto funciona con una sola cámara, un solo micrófono y un solo altavoz, y únicamente en la primera pantalla.",
      },
      {
        criterion: "Reuniones de Microsoft Teams y Webex",
        croom: "No se admiten. En su lugar, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "El plan Zoom Rooms incluye en su lista unirse a reuniones de Teams y Webex. El artículo de funciones enumera SIP y teléfono para ambas, y el cliente web para Teams.",
        edge: "other",
      },
      {
        criterion: "Calendario",
        croom: "Solo Google Calendar, mediante un calendario de recurso de Google Workspace.",
        other: "Microsoft 365, Exchange, Google Calendar y Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Letrero de puerta y reservas",
        croom: "Una página de letrero de puerta con Use now (usar ahora) y Book (reservar) en el propio letrero, y reservas desde la pantalla de la mesa.",
        other: "Pantallas de programación, en número ilimitado según la lista del plan Rooms, además de reserva de espacios de trabajo y un modo quiosco.",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local por HTTP sin cifrar; solo Settings (los ajustes) está protegido por un PIN.",
        other: "Gestión centralizada de las salas en el portal web de Zoom, para los administradores cuyo rol incluye Zoom Rooms, con supervisión remota, actualizaciones y analíticas.",
        edge: "other",
      },
      {
        criterion: "Certificación y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía.",
        other: "Un producto comercial de Zoom con un programa de hardware certificado.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "Las salas se añaden y se administran en el portal web de Zoom, bajo tu cuenta de Zoom.",
      },
    ],
    body: [
      { type: "h2", text: "Qué es cada uno" },
      {
        type: "p",
        text: "Zoom Rooms es un software de Zoom que hace funcionar la pantalla, la cámara y el controlador de una sala de reuniones. La guía de configuración de Zoom dice que cada sala necesita un dispositivo dedicado de Zoom Rooms, un iPad, o un ordenador con macOS o Windows, además de un controlador salvo que la pantalla sea un dispositivo táctil. Las salas se añaden y se gestionan en el portal web de Zoom. Croom es un agente de código abierto para una Raspberry Pi colocada detrás del televisor. Muestra un protector de pantalla entre reuniones, lee el calendario de Google de la sala y se une cuando alguien pulsa Join now (unirse ahora) en la pantalla de la mesa. No hay nube de Croom ni cuenta.",
      },
      { type: "h2", text: "Las diferencias reales" },
      {
        type: "p",
        text: "La primera es el alcance. El plan Zoom Rooms incluye en su lista unirse a reuniones de Microsoft Teams, Google Meet y Webex además de las del propio Zoom, e integración de calendario con Microsoft 365, Exchange y Google. Croom solo se une a Zoom y a Google Meet, y solo lee Google Calendar, así que necesita Google Workspace. Para una llamada de Teams o Webex, Laptop mode (modo portátil) cede la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
      },
      {
        type: "p",
        text: "La segunda es cómo se entra en el propio Zoom. Croom usa el Meeting SDK de Zoom. Las reuniones de tu propia cuenta de Zoom funcionan. Las reuniones organizadas por otra cuenta requieren tu propia aplicación Meeting SDK aprobada en la revisión de Zoom, un usuario gratuito de Zoom por sala y una aplicación Server-to-Server, y esa vía aún no se ha verificado en una reunión real organizada por una cuenta externa. Siendo sinceros, si la mayoría de tus llamadas de Zoom las organizan clientes o socios, hoy eso es un obstáculo real.",
      },
      {
        type: "p",
        text: "La tercera es la madurez. Zoom Rooms es un producto comercial con hardware certificado y gestión centralizada. Croom es un proyecto joven. Las páginas de sus salas están abiertas en la red local por HTTP sin cifrar, con solo Settings (los ajustes) protegido por un PIN, y su control del televisor se ha probado por ahora con televisores simulados.",
      },
      { type: "h2", text: "Qué tipo de coste tiene cada uno" },
      {
        type: "p",
        text: "Zoom Rooms necesita una licencia por cada sala, facturada mensual o anualmente, además del hardware de la sala. Croom no tiene cuota de licencia. Compras la Raspberry Pi, una cámara USB y un altavoz con micrófono, una pantalla y, si los quieres, una pantalla táctil para la mesa y un panel para la puerta. También pagas en tiempo: lo instalas tú, lo actualizas tú y lo arreglas tú cuando se estropea.",
      },
      { type: "h2", text: "Quién debería elegir cuál" },
      {
        type: "p",
        text: "Elige Zoom Rooms si la sala debe funcionar para cualquiera que entre, en cualquiera de las grandes plataformas, con un proveedor detrás. Elige Croom si tienes pocas salas, Google Workspace, reuniones sobre todo en tu propia cuenta de Zoom o en Meet, y alguien en el equipo que se maneje bien con una Raspberry Pi y una línea de comandos.",
      },
    ],
    chooseOther: [
      "Tus reuniones las organizan a menudo otras organizaciones en Zoom, Teams o Webex, y la sala tiene que unirse a ellas desde la invitación del calendario.",
      "Los calendarios de tus salas están en Microsoft 365 o Exchange.",
      "Quieres hardware certificado, un proveedor detrás del producto y gestión centralizada para muchas salas.",
      "Tu política de seguridad no permite controles de sala servidos por HTTP sin cifrar y sin inicio de sesión.",
      "Nadie en el equipo quiere instalar y mantener software en una Raspberry Pi.",
    ],
    chooseCroom: [
      "Trabajas con Google Workspace y tus reuniones son en Google Meet o en tu propia cuenta de Zoom.",
      "No quieres una licencia por sala ni una cuenta de proveedor para el sistema de sala.",
      "Quieres leer y cambiar el software que hace funcionar tu sala. Está bajo la licencia Apache 2.0.",
      "Quieres una pantalla de mesa, un letrero de puerta y un protector de pantalla para el televisor con un solo sistema pequeño, en el hardware que tú elijas.",
      "Tus salas están en una red de confianza, y a alguien del equipo le gusta este tipo de montaje.",
    ],
    faq: [
      {
        q: "¿Una sala Croom es una Zoom Room?",
        a: "No. Croom se une a las reuniones de Zoom mediante el Meeting SDK de Zoom. No es el software Zoom Rooms, no usa una licencia de Zoom Rooms y no está certificado por Zoom.",
      },
      {
        q: "¿Puede Croom unirse a una reunión de Zoom organizada por otra empresa?",
        a: "No sin preparación previa. Las reuniones de tu propia cuenta de Zoom funcionan. Para las reuniones organizadas por otra cuenta, tu organización necesita su propia aplicación Meeting SDK aprobada en la revisión de Zoom (puede quedar como no listada), un usuario gratuito de Zoom por sala y una aplicación Server-to-Server. Esa vía aún no se ha verificado en una reunión real organizada por una cuenta externa.",
      },
      {
        q: "¿Zoom Rooms necesita una licencia para cada sala?",
        a: "La guía de configuración de Zoom dice que, para desplegar una Zoom Room completa, tu cuenta debe incluir licencias de Zoom Rooms o una prueba gratuita de 30 días. Su página de producto muestra el plan como facturado por sala, mensual o anualmente.",
      },
      {
        q: "¿Puede Zoom Rooms ejecutarse en una Raspberry Pi?",
        a: "Las páginas de requisitos de Zoom recomiendan Windows 11, macOS 12 o posterior, o dispositivos dedicados basados en Android para el ordenador de la sala. Las páginas que leímos no mencionan la Raspberry Pi. Croom está hecho para ella.",
      },
    ],
    sources: [
      { label: "Página de producto y plan de Zoom Rooms", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Soporte de Zoom: primeros pasos con Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Soporte de Zoom: requisitos del sistema de Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Soporte de Zoom: funciones de Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Soporte de Zoom: unirse a una reunión de terceros desde una Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Soporte de Zoom: interoperabilidad de Zoom Rooms con Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom frente a Google Meet hardware: ¿necesitas una licencia de Meet hardware para poner Google Meet en el televisor de la sala?",
    metaTitle: "Croom frente a Google Meet hardware: comparativa justa",
    description:
      "Google Meet hardware exige un dispositivo de un socio y una licencia anual por dispositivo. Croom usa una Raspberry Pi, sin cuotas. Ambos exigen Workspace.",
    intro:
      "Google Meet hardware es el sistema de sala de Google: dispositivos de socios como Asus, Logitech, Neat y HP Poly, cada uno con una licencia de Meet hardware. Croom es un software gratuito y de código abierto que pone Google Meet y Zoom en un televisor desde una Raspberry Pi. Ambos son para organizaciones que usan Google Workspace.",
    verdict:
      "Google Meet hardware es la forma propia de Google de llevar Meet a una sala. Se gestiona desde la consola de administración de Google, y además se une a reuniones de Zoom, Webex y Teams. Croom prescinde de la licencia del dispositivo y del hardware de socios, pero es un proyecto joven que instalas y mantienes tú mismo, sin soporte de un proveedor. Si tienes más de un puñado de salas, o nadie que se ocupe de ellas, Meet hardware encaja mejor.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi detrás del televisor.",
        other: "Dispositivos de sala de los socios de hardware de Google que ejecutan Google Meet, cada uno con una licencia de Google.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta, sin cuotas.",
        other: "Una licencia de Meet hardware por cada dispositivo, vendida por un periodo de un año, además de la suscripción a Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) o Pi 5, cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Dispositivos compatibles con Google Meet de los socios que Google nombra: Asus, Logitech, Neat y HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Obligatorio: un calendario de recurso para la sala y un usuario de Google Workspace para cada sala.",
        other: "Obligatorio. Las licencias se asignan y los dispositivos se gestionan en la consola de administración de Google.",
      },
      {
        criterion: "Cómo se une la sala a Google Meet",
        croom: "Con la sesión iniciada como el usuario de Google Workspace propio de la sala, desde un perfil de navegador persistente, tras un inicio de sesión único.",
        other: "Como un dispositivo Meet hardware inscrito, con un calendario asignado en la consola de administración.",
      },
      {
        criterion: "Reuniones de Zoom",
        croom: "Se une mediante el Meeting SDK de Zoom. Las reuniones de tu propia cuenta de Zoom funcionan. Las reuniones organizadas por otra cuenta requieren tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom.",
        other: "Interoperabilidad integrada, activada de forma predeterminada, sin coste adicional. En estas llamadas no se admiten los subtítulos, el envío de mensajes de chat ni las pantallas dobles.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Microsoft Teams y Webex",
        croom: "No se admiten. En su lugar, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "Interoperabilidad integrada para Webex y Teams, activada de forma predeterminada. Presentar por HDMI figura como no admitido en las llamadas de Teams.",
        edge: "other",
      },
      {
        criterion: "Calendario y reservas",
        croom: "Google Calendar. La sala reserva, cancela y termina reuniones desde sus pantallas y guarda una copia local para cuando no se puede conectar con Google.",
        other: "Google Calendar. A cada dispositivo se le asigna un calendario, y las personas programan las reuniones y se unen a ellas a través de Calendar.",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local por HTTP sin cifrar; solo Settings (los ajustes) está protegido por un PIN.",
        other: "Los dispositivos se inscriben, se licencian y se gestionan desde la consola de administración de Google.",
        edge: "other",
      },
      {
        criterion: "Certificación y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía.",
        other: "Un producto comercial de Google Workspace, en dispositivos de los socios de hardware que Google nombra.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "Qué es cada uno" },
      {
        type: "p",
        text: "Google describe Meet hardware como dispositivos para salas de reuniones, de sus socios, que llevan Google Meet a salas de cualquier tamaño. Los dispositivos se presentan como kits, barras de vídeo y pizarras. Cada uno se inscribe en tu Google Workspace, recibe una licencia y un calendario en la consola de administración de Google, y después las personas se unen a las reuniones desde él a través de Calendar. Croom es un agente de código abierto para una Raspberry Pi colocada detrás del televisor. Lee el calendario de Google de la sala con una cuenta de servicio, muestra un protector de pantalla entre reuniones y se une cuando alguien pulsa Join now (unirse ahora) en la pantalla de la mesa.",
      },
      { type: "h2", text: "Las diferencias reales" },
      {
        type: "p",
        text: "Ambos necesitan Google Workspace. La diferencia está en cómo entra la sala en una reunión. Un dispositivo Meet hardware es un dispositivo de Google con licencia. Croom no tiene esa condición: Meet rechaza a los invitados automatizados, así que cada sala Croom se une con la sesión iniciada como su propio usuario de Google Workspace, desde un perfil de navegador en el que se inicia sesión una sola vez, en el televisor.",
      },
      {
        type: "p",
        text: "Meet hardware también llega más lejos. Las páginas de ayuda de Google dicen que los dispositivos se unen a reuniones de Zoom, Webex y Microsoft Teams mediante una interoperabilidad integrada que está activada de forma predeterminada, con algunas funciones ausentes en esas llamadas. Croom solo se une a Zoom y a Google Meet. Teams y Webex no se admiten; en su lugar, Laptop mode (modo portátil) presta la sala a un portátil. En Zoom, las reuniones de tu propia cuenta funcionan, pero las organizadas por otra cuenta requieren que tu propia aplicación Meeting SDK supere la revisión de Zoom.",
      },
      {
        type: "p",
        text: "Siendo sinceros, Croom es un proyecto joven. Las páginas de sus salas están abiertas en la red local por HTTP sin cifrar, con solo Settings (los ajustes) protegido por un PIN. No hay soporte de un proveedor, ni certificación, ni garantía, y su control del televisor se ha probado por ahora con televisores simulados.",
      },
      { type: "h2", text: "Qué tipo de coste tiene cada uno" },
      {
        type: "p",
        text: "Meet hardware supone comprar un dispositivo a un socio y una licencia de Meet hardware para él. Google dice que la licencia se vende por un periodo de un año, además de tu suscripción a Google Workspace, y que un número reducido se puede comprar directamente en la consola de administración y cantidades mayores a través de un distribuidor. Croom no tiene cuota de licencia. Compras la Raspberry Pi, una cámara USB y un altavoz con micrófono y una pantalla, y das a cada sala un usuario de Google Workspace. También pagas en tiempo: lo instalas, lo actualizas y lo reparas tú mismo.",
      },
      { type: "h2", text: "Quién debería elegir cuál" },
      {
        type: "p",
        text: "Elige Meet hardware si las salas deben gestionarse de forma centralizada, unirse a la plataforma que indique la invitación, sea cual sea, y si mantenerlas en funcionamiento debe ser trabajo de otra persona. Elige Croom si tienes pocas salas en una red de confianza, te reúnes en Google Meet o en tu propia cuenta de Zoom, y cuentas con alguien que se maneje bien con una Raspberry Pi.",
      },
    ],
    chooseOther: [
      "Quieres el producto de sala del propio Google, inscrito y gestionado en la consola de administración de Google.",
      "La sala debe unirse a reuniones de Teams o Webex, o a reuniones de Zoom organizadas por otras organizaciones.",
      "Tienes muchas salas y quieres una sola consola para todas.",
      "Tu política de seguridad no permite controles de sala servidos por HTTP sin cifrar y sin inicio de sesión.",
      "Prefieres comprar un dispositivo terminado antes que montar y mantener uno.",
    ],
    chooseCroom: [
      "Tienes pocas salas y no quieres una licencia anual por cada dispositivo.",
      "Quieres usar una Raspberry Pi y una cámara USB y un altavoz con micrófono que ya tienes o que puedes elegir libremente.",
      "Quieres que la sala reserve, cancele y termine reuniones desde una pantalla de mesa y un letrero de puerta, con una copia local del calendario.",
      "También te reúnes en tu propia cuenta de Zoom y quieres que la misma sala se una a ambos.",
      "Quieres software de código abierto sin cuenta de proveedor, y estás dispuesto a ocuparte de él.",
    ],
    faq: [
      {
        q: "¿Google Meet hardware necesita una licencia?",
        a: "Sí. La ayuda de Google dice que tienes que comprar y asignar una licencia de Meet hardware a cada dispositivo, que las licencias se venden por un periodo de un año y que son necesarias además de tu suscripción a Google Workspace.",
      },
      {
        q: "¿Puede Meet hardware unirse a reuniones de Zoom o Teams?",
        a: "La ayuda de Google dice que los dispositivos Meet hardware pueden unirse a llamadas de Webex, Zoom y Microsoft Teams sin coste adicional, y que esto está activado de forma predeterminada. Enumera funciones que no se admiten en esas llamadas, como los subtítulos y el envío de mensajes de chat.",
      },
      {
        q: "¿Croom funciona sin Google Workspace?",
        a: "No. Croom lee un calendario de recurso de Google Workspace para la sala, y cada sala se une a Google Meet como su propio usuario de Google Workspace. Los calendarios de Microsoft 365 no se admiten.",
      },
      {
        q: "¿Es Croom un dispositivo oficial de Google Meet?",
        a: "No. Croom es un proyecto independiente de código abierto. No es Meet hardware, no está certificado por Google y no tiene soporte de un proveedor ni garantía.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Ayuda de Google Workspace: introducción a Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Ayuda de Google Workspace: comprar licencias de Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Ayuda de Google Workspace: preguntas frecuentes sobre la interoperabilidad de Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Ayuda de Google Workspace: permitir que Meet hardware se una a servicios de videoconferencia de terceros",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom frente a Microsoft Teams Rooms: ¿puede un sistema de sala de código abierto sustituir a una Teams Room?",
    metaTitle: "Croom frente a Microsoft Teams Rooms: comparativa honesta",
    description:
      "Teams Rooms funciona en dispositivos certificados con licencia Basic o Pro y se une a Teams, Zoom, Webex y Meet. Croom es gratis, pero no se une a Teams.",
    intro:
      "Microsoft Teams Rooms es el sistema de sala de Microsoft para las reuniones de Teams, que se ejecuta en dispositivos Windows o Android certificados con una licencia de Teams Rooms. Croom es un software gratuito y de código abierto para una Raspberry Pi que se une a Zoom y a Google Meet. La respuesta corta: si tus reuniones son en Teams, hoy Croom no puede sustituir a una Teams Room.",
    verdict:
      "Para una organización que usa Microsoft 365, Teams Rooms es la herramienta adecuada. Se une a las reuniones de Teams de forma nativa, lee los calendarios de sala de Exchange y puede unirse como invitado a reuniones de Zoom, Webex y Google Meet. Croom no admite ni Teams ni los calendarios de Microsoft 365. Croom solo tiene sentido donde la organización trabaja con Google Workspace, se reúne en Zoom o en Meet, y está dispuesta a mantener ella misma un proyecto joven de código abierto.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi detrás del televisor.",
        other: "El software de sala de Microsoft para Teams, en un módulo de cómputo Windows con una consola táctil, en un dispositivo Android o en un Surface Hub.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta, sin cuotas.",
        other: "Cada dispositivo de reuniones compartido necesita una licencia de Teams Rooms. Basic no tiene coste adicional con un sistema certificado, para un máximo de 25 salas. Pro es una licencia de pago por sala, que se paga anualmente.",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) o Pi 5, cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Sistemas y periféricos certificados para Teams Rooms, de los socios de dispositivos de Microsoft. Microsoft publica la lista.",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "No se admiten. En su lugar, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "Nativas: unirse con un toque, unirse por proximidad y unirse con el ID de la reunión.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Zoom",
        croom: "Se une mediante el Meeting SDK de Zoom. Las reuniones de tu propia cuenta de Zoom funcionan. Las reuniones organizadas por otra cuenta requieren tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom.",
        other: "Direct Guest Join con Basic o Pro, a un máximo de 720p en una pantalla, o unirse por SIP con Pro y un plan de marcación SIP de pago.",
      },
      {
        criterion: "Reuniones de Google Meet",
        croom: "La sala se une con la sesión iniciada como su propio usuario de Google Workspace, con silenciar, cámara, subtítulos, diseño, chat y acciones del anfitrión desde la mesa.",
        other: "Direct Guest Join desde el calendario o con el ID de la reunión, o unirse por SIP con Pro y un plan de marcación SIP de pago.",
      },
      {
        criterion: "Reuniones de Webex",
        croom: "No se admiten.",
        other: "Direct Guest Join desde el calendario, o unirse por SIP con Pro y un plan de marcación SIP de pago.",
        edge: "other",
      },
      {
        criterion: "Calendario",
        croom: "Solo Google Calendar, mediante un calendario de recurso de Google Workspace. Los calendarios de Microsoft 365 no se admiten.",
        other: "Un buzón de sala de Exchange Online en la cuenta de recurso de la sala. Exchange Server requiere una configuración híbrida.",
      },
      {
        criterion: "Gestión y seguridad",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local por HTTP sin cifrar; solo Settings (los ajustes) está protegido por un PIN.",
        other: "El centro de administración de Teams y el Pro Management Portal. Arranque seguro y Assigned Access con ambas licencias; configuración remota, analíticas y Conditional Access con Pro.",
        edge: "other",
      },
      {
        criterion: "Certificación y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía.",
        other: "El Teams Devices Certification Program de Microsoft abarca el diseño y el rendimiento del hardware, incluidas la seguridad y la calidad de audio y vídeo.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "El dispositivo inicia sesión en Microsoft 365 con su cuenta de recurso y necesita acceso de red a los servicios de Microsoft.",
      },
    ],
    body: [
      { type: "h2", text: "Qué es cada uno" },
      {
        type: "p",
        text: "Microsoft Teams Rooms es la aplicación de Teams para una sala compartida. Microsoft define un sistema Teams Rooms como un módulo de cómputo Windows con una consola táctil, un dispositivo Android con una consola, o un Surface Hub. Cada dispositivo inicia sesión con una cuenta de recurso que tiene un buzón de Exchange, que es también lo que las personas invitan para reservar la sala. Croom es un agente de código abierto para una Raspberry Pi colocada detrás del televisor. Lee el calendario de Google de la sala, muestra un protector de pantalla entre reuniones y se une a una reunión de Zoom o de Google Meet cuando alguien pulsa Join now (unirse ahora) en la pantalla de la mesa.",
      },
      { type: "h2", text: "Las diferencias reales" },
      {
        type: "p",
        text: "Los dos viven en mundos distintos. Teams Rooms pertenece a Microsoft 365: reuniones de Teams, calendarios de Exchange, el centro de administración de Teams. Croom pertenece a Google Workspace: Google Calendar y Google Meet, además de Zoom. Croom no se une a reuniones de Teams ni lee calendarios de Microsoft 365. Su solución alternativa es Laptop mode (modo portátil), que presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa y bloquea el calendario de la sala durante ese tiempo.",
      },
      {
        type: "p",
        text: "Teams Rooms también cruza de una plataforma a otra. La documentación de Microsoft describe Direct Guest Join para reuniones de Webex, Zoom y Google Meet, a un máximo de 720p en una pantalla, y una vía SIP con la licencia Pro. Croom se une a Zoom mediante el Meeting SDK de Zoom, y las reuniones organizadas por otra cuenta de Zoom requieren que tu propia aplicación Meeting SDK supere la revisión de Zoom.",
      },
      {
        type: "p",
        text: "Siendo sinceros sobre lo demás: Croom es un proyecto joven sin soporte de un proveedor, sin certificación y sin garantía. Las páginas de sus salas están abiertas en la red local por HTTP sin cifrar, con solo Settings (los ajustes) protegido por un PIN, y su control del televisor se ha probado por ahora con televisores simulados.",
      },
      { type: "h2", text: "Qué tipo de coste tiene cada uno" },
      {
        type: "p",
        text: "Teams Rooms supone comprar un sistema certificado y asignarle una licencia de Teams Rooms. Microsoft dice que Basic no tiene coste adicional para un máximo de 25 salas, y que Pro es una licencia de pago por sala que añade funciones como las pantallas dobles, la gestión remota y las analíticas de dispositivos. Croom no tiene cuota de licencia. Compras la Raspberry Pi, una cámara USB y un altavoz con micrófono y una pantalla, necesitas Google Workspace, y dedicas tu propio tiempo a instalarlo y mantenerlo.",
      },
      { type: "h2", text: "Quién debería elegir cuál" },
      {
        type: "p",
        text: "Si tu organización usa Microsoft 365 y se reúne en Teams, elige Teams Rooms. Ahí Croom no es una alternativa. Si trabajas con Google Workspace, te reúnes en Google Meet o en tu propia cuenta de Zoom, y solo de vez en cuando recibes una invitación de Teams, Croom con Laptop mode puede cubrir una sala pequeña.",
      },
    ],
    chooseOther: [
      "Tu organización se reúne en Microsoft Teams. Croom no se une a reuniones de Teams.",
      "Los calendarios de tus salas están en Exchange o Microsoft 365. Croom solo lee Google Calendar.",
      "Quieres hardware certificado y gestión centralizada, con Conditional Access y analíticas de dispositivos en la licencia Pro.",
      "Tienes hasta 25 salas y la licencia Basic cubre lo que necesitas sin coste de licencia adicional.",
      "La sala también debe unirse a reuniones de Webex, o a reuniones de Zoom organizadas por otras organizaciones.",
    ],
    chooseCroom: [
      "Tu organización trabaja con Google Workspace y se reúne en Google Meet o en tu propia cuenta de Zoom.",
      "Las invitaciones de Teams son poco frecuentes, y para ellas es aceptable conectar un portátil a la sala mediante Laptop mode.",
      "Quieres usar una Raspberry Pi y una cámara USB y un altavoz con micrófono que tú elijas, sin licencia de sala.",
      "Quieres software de código abierto que puedas leer y cambiar, y estás dispuesto a mantenerlo tú mismo.",
    ],
    faq: [
      {
        q: "¿Puede Croom unirse a una reunión de Microsoft Teams?",
        a: "No. Teams no se admite. Para una llamada de Teams, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa, y bloquea el calendario de la sala durante ese tiempo.",
      },
      {
        q: "¿Teams Rooms Basic es gratis?",
        a: "Microsoft dice que Teams Rooms Basic ofrece las experiencias de reunión básicas sin coste adicional a las organizaciones que compran un sistema Teams Rooms certificado, y que se pueden asignar hasta 25 licencias Basic. Más allá de eso, o para las funciones Pro, hace falta una licencia Teams Rooms Pro.",
      },
      {
        q: "¿Puede una Teams Room unirse a reuniones de Zoom o Google Meet?",
        a: "Sí, según la documentación de Microsoft. Direct Guest Join abarca Webex, Zoom y Google Meet, con límites como vídeo a 720p, una sola pantalla y sin compartir contenido por HDMI. Hay una vía SIP disponible con la licencia Pro y un plan de marcación SIP de pago.",
      },
      {
        q: "¿Croom funciona con calendarios de Microsoft 365?",
        a: "No. Croom lee un calendario de recurso de Google Workspace. La compatibilidad con el calendario de Microsoft 365 no está disponible hoy.",
      },
    ],
    sources: [
      {
        label: "Página de producto de Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: licencias de Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: reuniones de terceros en Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: sistemas y periféricos certificados para Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: crear y configurar cuentas de recursos para Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: preparar el entorno para Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom frente a Cisco Room Kit: ¿es una sala con Raspberry Pi una alternativa realista a los dispositivos de colaboración de Cisco?",
    metaTitle: "Croom frente a Cisco Room Kit: la sala de código abierto",
    description:
      "Los dispositivos Cisco Room Kit usan RoomOS y se unen a Webex, Teams, Zoom y Google Meet. Croom, software gratis para Raspberry Pi, se une a Zoom y Meet.",
    intro:
      "Los dispositivos Cisco Room Kit son sistemas de sala diseñados expresamente para ese fin: un códec, una cámara y un controlador táctil que ejecutan RoomOS, de Cisco, y se gestionan desde Control Hub. Croom es un software gratuito y de código abierto que monta una sala más sencilla con una Raspberry Pi y una cámara USB. Están pensados para salas muy distintas.",
    verdict:
      "Los dispositivos de Cisco son la elección para salas más grandes, plataformas mixtas y equipos de TI que necesitan gestión centralizada, administración cifrada y una garantía. Croom cubre una sala pequeña con Google Workspace que se reúne en Zoom o en Google Meet, por el coste de las piezas y de tu propio tiempo. Croom no se une a Webex ni a Teams, no tiene soporte de un proveedor y es un proyecto joven.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi detrás del televisor.",
        other: "Hardware y software juntos: kits con un códec, una cámara y un controlador táctil Room Navigator, que ejecutan Cisco RoomOS.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta, sin cuotas.",
        other: "Una compra de hardware. Las fichas técnicas de Cisco indican que algunas opciones de software se piden por separado, y el modo con sesión iniciada de Zoom requiere una suscripción a Zoom Rooms.",
      },
      {
        criterion: "Hardware",
        croom: "Raspberry Pi 4 (4 GB) o Pi 5 y cualquier cámara USB y altavoz con micrófono. Desarrollado sobre la Logitech MeetUp.",
        other: "Códecs, cámaras y controladores propios de Cisco. La ficha técnica del Room Kit EQ describe una cámara de varias lentes y una unidad de cómputo para salas grandes.",
      },
      {
        criterion: "Reuniones de Webex",
        croom: "No se admiten. En su lugar, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "Nativas, con cifrado de extremo a extremo para las llamadas y reuniones en Webex, según figura en las fichas técnicas.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "No se admiten.",
        other: "Se une mediante WebRTC o la integración de vídeo de Cisco (CVI), una vez habilitada en Control Hub. Algunos modelos pueden ejecutar el propio Microsoft Teams Rooms.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Zoom",
        croom: "Se une mediante el Meeting SDK de Zoom. Las reuniones de tu propia cuenta de Zoom funcionan. Las reuniones organizadas por otra cuenta requieren tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom.",
        other: "Cuatro maneras, según la ayuda de Cisco: SIP, el Conference Room Connector de Zoom, el modo invitado, o el modo con sesión iniciada con una suscripción a Zoom Rooms, en los modelos compatibles.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Google Meet",
        croom: "La sala se une con la sesión iniciada como su propio usuario de Google Workspace, con silenciar, cámara, subtítulos, diseño, chat y acciones del anfitrión desde la mesa.",
        other: "Se une mediante WebRTC, una vez habilitado en Control Hub. Unirse con un solo botón requiere el Hybrid Calendar de Cisco con Google o Microsoft 365.",
      },
      {
        criterion: "Calendario",
        croom: "Solo Google Calendar, mediante un calendario de recurso de Google Workspace.",
        other: "Google Calendar, Microsoft Exchange u Office 365, mediante el Hybrid Calendar de Cisco.",
        edge: "other",
      },
      {
        criterion: "Dónde se registra",
        croom: "En ningún sitio. Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "En la nube de Webex, o en las instalaciones propias, en Cisco Unified Communications Manager.",
      },
      {
        criterion: "Gestión y seguridad",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local por HTTP sin cifrar; solo Settings (los ajustes) está protegido por un PIN.",
        other: "Control Hub para el aprovisionamiento, la supervisión y las analíticas. Administración por HTTPS y SSH, y medios cifrados, según las fichas técnicas.",
        edge: "other",
      },
      {
        criterion: "Garantía y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía.",
        other: "Una garantía limitada de un año en los kits cuyas fichas técnicas leímos, y Cisco Support.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "Qué es cada uno" },
      {
        type: "p",
        text: "Un Cisco Room Kit es un conjunto de hardware de Cisco. La ficha técnica del Room Kit Pro G2 enumera un códec, una cámara y un controlador táctil Room Navigator. Los dispositivos ejecutan RoomOS y se gestionan en Control Hub, el panel de control en la nube de Cisco. La ficha técnica del Room Kit EQ dice que ese dispositivo puede registrarse en la nube de Webex o en las instalaciones propias. Croom es un agente de código abierto para una Raspberry Pi colocada detrás del televisor, con una cámara USB y un altavoz con micrófono. Lee el calendario de Google de la sala, muestra un protector de pantalla entre reuniones y se une cuando alguien pulsa Join now (unirse ahora) en la pantalla de la mesa.",
      },
      { type: "h2", text: "Las diferencias reales" },
      {
        type: "p",
        text: "Empecemos por las plataformas. Los dispositivos de Cisco se unen a Webex de forma nativa, y las páginas de ayuda de Cisco describen cómo unirse a Microsoft Teams y a Google Meet mediante WebRTC, y a Zoom de cuatro maneras distintas. Algunos modelos pueden ejecutar Microsoft Teams Rooms o Zoom Rooms como interfaz propia de la sala. Croom solo se une a Zoom y a Google Meet. Webex y Teams no se admiten; en su lugar, Laptop mode (modo portátil) cede la cámara, el altavoz con micrófono y el televisor de la sala a un portátil. En Zoom, las reuniones organizadas por otra cuenta requieren que tu propia aplicación Meeting SDK supere la revisión de Zoom.",
      },
      {
        type: "p",
        text: "Después, la seguridad y la gestión. Las fichas técnicas de Cisco enumeran la administración por HTTPS y SSH, los medios cifrados y el cifrado de extremo a extremo para las reuniones de Webex. Las páginas de las salas de Croom están abiertas en la red local por HTTP sin cifrar, y solo Settings (los ajustes) está protegido por un PIN. El HTTPS en los dispositivos no está desarrollado. El panel de control de Croom es algo que alojas tú mismo.",
      },
      {
        type: "p",
        text: "Siendo sinceros, esto no es una competición entre iguales. Cisco vende hardware de ingeniería propia, con una garantía y una organización de soporte. Croom es un proyecto joven sin soporte de un proveedor, sin certificación y sin garantía, y su control del televisor se ha probado por ahora con televisores simulados.",
      },
      { type: "h2", text: "Qué tipo de coste tiene cada uno" },
      {
        type: "p",
        text: "Con Cisco compras el kit. Las fichas técnicas indican que algunas opciones de software se piden por separado, y la ayuda de Cisco dice que la experiencia de Zoom con sesión iniciada requiere además una suscripción a Zoom Rooms. Cualquier otra condición de licencia o de suscripción es una pregunta para Cisco o para un distribuidor. Con Croom no hay cuota de licencia. Compras una Raspberry Pi, una cámara USB y un altavoz con micrófono y una pantalla, necesitas Google Workspace, y dedicas tu propio tiempo a la instalación y al mantenimiento.",
      },
      { type: "h2", text: "Quién debería elegir cuál" },
      {
        type: "p",
        text: "Elige Cisco para salas de juntas, para organizaciones que usan Webex o Teams, y allí donde TI necesite gestión cifrada y un contrato. Elige Croom para una sala pequeña en una red de confianza, en una organización que usa Google Workspace, que se reúne en Google Meet o en su propia cuenta de Zoom y que tiene a alguien encantado de ocuparse de una Raspberry Pi.",
      },
    ],
    chooseOther: [
      "Te reúnes en Webex o en Microsoft Teams. Croom no se une a ninguno de los dos.",
      "Estás equipando una sala grande y quieres cámaras, audio y un controlador diseñados como un solo sistema.",
      "TI exige administración cifrada y gestión centralizada de todas las salas.",
      "Necesitas una garantía y la organización de soporte de un proveedor detrás de la sala.",
      "Quieres la opción de registrar los dispositivos en tus propias instalaciones en lugar de en una nube.",
    ],
    chooseCroom: [
      "Tienes una sala pequeña y un presupuesto pequeño, y te basta con una Raspberry Pi con una cámara USB y un altavoz con micrófono.",
      "Tu organización trabaja con Google Workspace y se reúne en Google Meet o en tu propia cuenta de Zoom.",
      "Quieres software de código abierto sin cuota de licencia y sin cuenta de proveedor.",
      "Tus salas están en una red de confianza, y alguien del equipo puede instalar y mantener el sistema.",
    ],
    faq: [
      {
        q: "¿Puede Croom unirse a reuniones de Webex?",
        a: "No. Webex no se admite. Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa, para que alguien pueda llevar la llamada de Webex desde su propio ordenador.",
      },
      {
        q: "¿Los dispositivos Cisco Room Kit necesitan la nube de Webex?",
        a: "No necesariamente. La ficha técnica del Room Kit EQ de Cisco dice que el dispositivo puede registrarse en las instalaciones propias o en la nube de Webex, y enumera el registro nativo en Cisco Unified Communications Manager.",
      },
      {
        q: "¿Puede un dispositivo de sala de Cisco unirse a reuniones de Zoom y Google Meet?",
        a: "Sí, según las páginas de ayuda de Cisco. A Google Meet se une mediante WebRTC una vez que se habilita en Control Hub. A Zoom se puede unir por SIP, mediante el Conference Room Connector de Zoom, o en modo invitado o con sesión iniciada en los modelos compatibles.",
      },
      {
        q: "¿Es una sala Croom tan segura como un dispositivo de Cisco?",
        a: "No. Las fichas técnicas de Cisco enumeran la administración por HTTPS y SSH y los medios cifrados. Las páginas de las salas de Croom están abiertas en la red local por HTTP sin cifrar, con solo Settings (los ajustes) protegido por un PIN, así que cualquiera que pueda llegar al dispositivo puede controlar una reunión. Pon las salas Croom en una red de confianza.",
      },
    ],
    sources: [
      {
        label: "Cisco: terminales de colaboración",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Ficha técnica del Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Ficha técnica del Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Ayuda de Webex: habilitar WebRTC y CVI para unirse a una reunión de Microsoft Teams desde las series Board, Desk y Room",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Ayuda de Webex: habilitar WebRTC para unirse a reuniones de Google Meet en las series Board, Desk y Room",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Ayuda de Webex: habilitar las reuniones de Zoom en las series Board, Desk y Room",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Ayuda de Webex: introducción a Zoom Rooms en dispositivos de Cisco",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Ayuda de Webex: dispositivos de colaboración por vídeo de Cisco con Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Ayuda de Webex: añadir dispositivos y servicios compartidos a un espacio de trabajo",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom frente a Neat: ¿comprar una Neat Bar o montar la sala tú mismo?",
    metaTitle: "Croom frente a Neat Bar: ¿comprar un dispositivo o montarlo?",
    description:
      "Los dispositivos Neat ejecutan Zoom Rooms, Teams Rooms o Google Meet con la licencia de esa plataforma. Croom es software gratuito para una Raspberry Pi.",
    intro:
      "Neat fabrica dispositivos para salas de reuniones, como la Neat Bar, que están certificados para Zoom, Microsoft Teams y Google Meet. Croom es un software gratuito y de código abierto que monta una sala con una Raspberry Pi y una cámara USB que tú eliges. Uno es un dispositivo terminado; el otro es un proyecto que llevas tú mismo.",
    verdict:
      "Un dispositivo Neat es la vía más sencilla si quieres un producto terminado, con garantía, que ejecute el software de sala propio de tu plataforma, incluido Microsoft Teams. Croom no tiene cuota de licencia y te deja elegir cada pieza, pero lo montas y lo mantienes tú, y solo se une a Zoom y a Google Meet. Croom es un proyecto joven sin soporte de un proveedor, así que encaja con equipos que quieren trastear, no con equipos que quieren olvidarse de que la sala existe.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi detrás del televisor.",
        other: "Hardware: barras de vídeo, pizarras y controladores táctiles que ejecutan el software de sala de una plataforma de reuniones.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta, sin cuotas.",
        other: "Una compra de hardware, más la licencia de la plataforma: una licencia de Zoom Rooms, Teams Rooms Basic o Pro, o una licencia de Google Meet hardware. Neat Open no necesita ninguna suscripción de pago.",
      },
      {
        criterion: "Hardware",
        croom: "Piezas que tú eliges: Raspberry Pi 4 (4 GB) o Pi 5, cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Dispositivos propios de Neat. La Neat Bar se describe como un dispositivo de sala de reuniones para espacios pequeños y medianos.",
      },
      {
        criterion: "Plataformas de reuniones",
        croom: "Zoom y Google Meet.",
        other: "Certificados para Google Meet, Microsoft Teams y Zoom, además de Neat Open para usarlos sin una plataforma de vídeo única.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "No se admiten. En su lugar, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "La página de la Neat Bar incluye Microsoft Teams Rooms on Android como plataforma nativa.",
        edge: "other",
      },
      {
        criterion: "Usar tu propio portátil",
        croom: "Laptop mode (modo portátil), mediante un conmutador USB y un relé en el dispositivo de la sala. Bloquea el calendario de la sala durante ese tiempo.",
        other: "Un modo BYOD por USB, y Neat Open, que permite llevar la reunión desde un portátil con la cámara y el audio del dispositivo.",
      },
      {
        criterion: "Controlador de mesa y pantalla de puerta",
        croom: "Una pantalla de mesa y un letrero de puerta servidos por el dispositivo de la sala, en una segunda Pi, una tableta o un panel de pared.",
        other: "Neat Pad, un controlador táctil dedicado que también sirve de pantalla de disponibilidad de la sala.",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local por HTTP sin cifrar; solo Settings (los ajustes) está protegido por un PIN.",
        other: "Neat Pulse, un servicio de gestión en la nube: actualizaciones automáticas, control remoto y registros de auditoría en el plan gratuito Starter; inicio de sesión único y acceso a la API en los planes de pago.",
        edge: "other",
      },
      {
        criterion: "Garantía y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía.",
        other: "La página de la Neat Bar indica una garantía de un año con la compra. Los planes de pago de Neat Pulse añaden soporte prioritario y, en Pro, una garantía ampliada y la sustitución anticipada del hardware.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "Neat Open se configura a través de Neat Pulse. Los dispositivos para Zoom, Teams y Google Meet usan la licencia y las herramientas de administración de esa plataforma.",
      },
    ],
    body: [
      { type: "h2", text: "Qué es cada uno" },
      {
        type: "p",
        text: "Neat fabrica el hardware de una sala de reuniones: barras, pizarras y el controlador táctil Neat Pad. Neat dice que sus dispositivos están certificados para Google Meet, Microsoft Teams y Zoom, y ejecutan el software de sala de esa plataforma. Neat Open es una opción más, para las salas que no están atadas a una sola plataforma de vídeo. Croom es solo software. Funciona en una Raspberry Pi colocada detrás del televisor, con una cámara USB y un altavoz con micrófono, lee el calendario de Google de la sala y se une a una reunión de Zoom o de Google Meet cuando alguien pulsa Join now (unirse ahora) en la pantalla de la mesa.",
      },
      { type: "h2", text: "Las diferencias reales" },
      {
        type: "p",
        text: "Un dispositivo Neat es un solo producto de una sola empresa. Croom es un conjunto de piezas: una Pi, una cámara, un altavoz con micrófono, un televisor, quizá una segunda Pi con una pantalla táctil para la mesa y un panel junto a la puerta. Las eliges tú y las montas tú. Los controles de cámara de Croom se desarrollaron sobre la Logitech MeetUp, y su control de televisores LG y Samsung se ha probado por ahora con televisores simulados.",
      },
      {
        type: "p",
        text: "Las plataformas también son distintas. Un dispositivo Neat puede ejecutar Microsoft Teams Rooms, Zoom Rooms o Google Meet. Croom solo se une a Zoom y a Google Meet, necesita Google Workspace y no admite Teams ni Webex. Para las reuniones de Zoom organizadas por otra cuenta, tu organización necesita su propia aplicación Meeting SDK aprobada en la revisión de Zoom.",
      },
      {
        type: "p",
        text: "Siendo sinceros, Croom es un proyecto joven. Las páginas de sus salas están abiertas en la red local por HTTP sin cifrar, con solo Settings (los ajustes) protegido por un PIN, y no hay soporte de un proveedor, ni certificación, ni garantía. Neat vende sus dispositivos con una garantía y un servicio de gestión, Neat Pulse.",
      },
      { type: "h2", text: "Qué tipo de coste tiene cada uno" },
      {
        type: "p",
        text: "Con Neat compras el dispositivo, y la guía de licencias de Neat dice que la licencia de la plataforma se suma a eso: una licencia de Zoom Rooms por espacio, Teams Rooms Basic o Pro, o una licencia de Google Meet hardware. Neat Pulse tiene un plan gratuito Starter y planes de pago con más soporte. Neat Open no necesita ninguna suscripción de pago. Con Croom no hay cuota de licencia. Compras las piezas, y dedicas tu propio tiempo a instalar, actualizar y reparar la sala.",
      },
      { type: "h2", text: "Quién debería elegir cuál" },
      {
        type: "p",
        text: "Elige Neat si quieres colocar un solo dispositivo, iniciar sesión en él y tener una garantía. Elige Croom si te gusta construir cosas, tu organización usa Google Workspace, tus reuniones son en Google Meet o en tu propia cuenta de Zoom, y te parece aceptable una sala que necesita atención de vez en cuando.",
      },
    ],
    chooseOther: [
      "Quieres un dispositivo terminado con garantía, y no un kit de piezas.",
      "Tu organización se reúne en Microsoft Teams y quiere un dispositivo Teams Rooms.",
      "Quieres el software de sala certificado propio de tu plataforma, con sus herramientas de administración.",
      "Quieres gestión en la nube con registros de auditoría, e inicio de sesión único en un plan de pago.",
      "Nadie en el equipo tiene tiempo para montar, instalar y mantener un sistema de sala.",
    ],
    chooseCroom: [
      "Quieres elegir y reutilizar tus propias piezas: una Raspberry Pi, una cámara USB y un altavoz con micrófono, el televisor que ya está en la pared.",
      "No quieres una licencia de sala de ninguna plataforma ni una cuenta de proveedor para el sistema de sala.",
      "Tu organización trabaja con Google Workspace y se reúne en Google Meet o en tu propia cuenta de Zoom.",
      "Quieres software de código abierto que puedas leer y cambiar.",
      "Tus salas están en una red de confianza, y aceptas un proyecto joven sin soporte de un proveedor.",
    ],
    faq: [
      {
        q: "¿Una Neat Bar necesita una suscripción?",
        a: "Las páginas de Neat dicen que sus dispositivos requieren una licencia de la plataforma de reuniones, que se compra por separado a Zoom o a Microsoft, o una licencia de Google Meet hardware para Google Meet. Neat Pulse Starter es gratuito, y Neat dice que Neat Open no necesita ninguna suscripción de pago.",
      },
      {
        q: "¿Está Croom certificado para Zoom o Google Meet?",
        a: "No. Croom es un proyecto independiente de código abierto. Se une a Zoom mediante el Meeting SDK de Zoom y a Google Meet como un usuario de Google Workspace con la sesión iniciada, sin ninguna certificación de ninguna de las dos empresas.",
      },
      {
        q: "¿Cómo se instala Croom?",
        a: "Desde un terminal en Raspberry Pi OS: clonas el repositorio, copias y editas un archivo de configuración de la sala, y ejecutas el instalador. Después, los ajustes, las actualizaciones y la vuelta a la versión anterior están en la pantalla de la mesa, protegidos por un PIN. Si un terminal te resulta desconocido, un dispositivo terminado es la mejor vía.",
      },
      {
        q: "¿Puede Croom unirse a reuniones de Microsoft Teams como un dispositivo Neat con Teams Rooms?",
        a: "No. Croom no admite Teams. Para esas llamadas, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
      },
    ],
    sources: [
      { label: "Neat: página de inicio y gama de dispositivos", url: "https://neat.no/" },
      { label: "Página de producto de la Neat Bar", url: "https://neat.no/bar/" },
      { label: "Planes de Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "Guía de licencias de Neat para plataformas dedicadas",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat para Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Soporte de Neat: descripción general de Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },
];
