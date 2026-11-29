import type { Comparison } from "./types";

// Spanish comparison pages (neutral Spanish, informal "tú"), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// A faithful translation: every claim about another product is the English one, no more and no less,
// and comes from that vendor's own public pages, listed in `sources` and read on the `checked` date.
// Prices change and vary by region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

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
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "El software de sala de Zoom, que se ejecuta en un dispositivo dedicado de Zoom Rooms (appliance) o en un ordenador con Windows o Mac, con un controlador.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una licencia de Zoom Rooms por cada sala, facturada mensual o anualmente. Zoom ofrece una prueba de 30 días.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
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
        croom: "Google Calendar, con reservas desde las pantallas de la sala. Un buzón de sala de Microsoft 365 solo se lee, y eso solo se ha probado con una simulación.",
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
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "Un producto comercial de Zoom con un programa de hardware certificado.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "Las salas se añaden y se administran en el portal web de Zoom, bajo tu cuenta de Zoom.",
      },
    ],
    chooseOther: [
      "Tus reuniones las organizan a menudo otras organizaciones en Zoom, Teams o Webex, y la sala tiene que unirse a ellas desde la invitación del calendario.",
      "Los calendarios de tus salas están en Microsoft 365 o Exchange. Croom solo lee un buzón de sala de Microsoft 365, y todavía no se ha probado con uno real.",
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
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "Dispositivos de sala de los socios de hardware de Google que ejecutan Google Meet, cada uno con una licencia de Google.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una licencia de Meet hardware por cada dispositivo, vendida por un periodo de un año, además de la suscripción a Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Dispositivos compatibles con Google Meet de los socios que Google nombra: Asus, Logitech, Neat y HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Necesario para Google Meet y para reservar: un usuario de Google Workspace para cada sala, y un calendario de recurso.",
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
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "Un producto comercial de Google Workspace, en dispositivos de los socios de hardware que Google nombra.",
        edge: "other",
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
        a: "En parte. Una sala se une a Zoom con las claves de una aplicación Meeting SDK de Zoom, y puede leer un calendario de sala de Microsoft 365. Unirse a Google Meet y reservar desde las pantallas de la sala requieren Google: un usuario de Google Workspace y un calendario de recurso para cada sala.",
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
      "Para una organización que usa Microsoft 365, Teams Rooms es la herramienta adecuada. Se une a las reuniones de Teams de forma nativa, lee los calendarios de sala de Exchange y puede unirse como invitado a reuniones de Zoom, Webex y Google Meet. Croom no se une a Teams, y un calendario de sala de Microsoft 365 solo lo lee: no puede reservar en él. Croom solo tiene sentido donde la organización trabaja con Google Workspace, se reúne en Zoom o en Meet, y está dispuesta a mantener ella misma un proyecto joven de código abierto.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "El software de sala de Microsoft para Teams, en un módulo de cómputo Windows con una consola táctil, en un dispositivo Android o en un Surface Hub.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Cada dispositivo de reuniones compartido necesita una licencia de Teams Rooms. Basic no tiene coste adicional con un sistema certificado, para un máximo de 25 salas. Pro es una licencia de pago por sala, que se paga anualmente.",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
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
        croom: "Google Calendar, con reservas desde las pantallas de la sala. Un buzón de sala de Microsoft 365 solo se lee, y eso solo se ha probado con una simulación.",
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
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "El Teams Devices Certification Program de Microsoft abarca el diseño y el rendimiento del hardware, incluidas la seguridad y la calidad de audio y vídeo.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "El dispositivo inicia sesión en Microsoft 365 con su cuenta de recurso y necesita acceso de red a los servicios de Microsoft.",
      },
    ],
    chooseOther: [
      "Tu organización se reúne en Microsoft Teams. Croom no se une a reuniones de Teams.",
      "Los calendarios de tus salas están en Exchange o Microsoft 365. Croom solo lee un buzón de sala de Microsoft 365, y todavía no se ha probado con uno real.",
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
        a: "En parte. Una sala puede leer un buzón de sala de Microsoft 365: muestra las reservas y se une a las que tienen un enlace de Zoom o de Google Meet. No reserva en ese calendario, y una reserva que solo tiene un enlace de Teams se muestra, pero la sala no se une a ella. Esto solo se ha probado con una simulación, todavía no con un inquilino (tenant) real.",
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
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "Hardware y software juntos: kits con un códec, una cámara y un controlador táctil Room Navigator, que ejecutan Cisco RoomOS.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una compra de hardware. Las fichas técnicas de Cisco indican que algunas opciones de software se piden por separado, y el modo con sesión iniciada de Zoom requiere una suscripción a Zoom Rooms.",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono. Desarrollado sobre la Logitech MeetUp.",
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
        croom: "Google Calendar, con reservas desde las pantallas de la sala. Un buzón de sala de Microsoft 365 solo se lee, y eso solo se ha probado con una simulación.",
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
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "Una garantía limitada de un año en los kits cuyas fichas técnicas leímos, y Cisco Support.",
        edge: "other",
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
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "Hardware: barras de vídeo, pizarras y controladores táctiles que ejecutan el software de sala de una plataforma de reuniones.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una compra de hardware, más la licencia de la plataforma: una licencia de Zoom Rooms, Teams Rooms Basic o Pro, o una licencia de Google Meet hardware. Neat Open no necesita ninguna suscripción de pago.",
      },
      {
        criterion: "Hardware",
        croom: "Piezas que tú eliges: una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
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
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "La página de la Neat Bar indica una garantía de un año con la compra. Los planes de pago de Neat Pulse añaden soporte prioritario y, en Pro, una garantía ampliada y la sustitución anticipada del hardware.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub.",
        other: "Neat Open se configura a través de Neat Pulse. Los dispositivos para Zoom, Teams y Google Meet usan la licencia y las herramientas de administración de esa plataforma.",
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
        a: "Desde un terminal en el ordenador de la sala: un comando y después un reinicio. Entonces el televisor muestra la dirección de la página de la sala, y el resto se hace desde un móvil o desde la pantalla de la mesa, protegido por un PIN. Si un terminal te resulta desconocido, un dispositivo terminado es la mejor vía.",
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

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },
];
