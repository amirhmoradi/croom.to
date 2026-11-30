import type { Comparison } from "./types";

// Spanish comparison pages (neutral Spanish, informal "tú"), translated from lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// A faithful translation: every claim about another product is the English one, no more and no less,
// and comes from that vendor's own public pages, listed in `sources` and read on the `checked` date.
// Prices change and vary by region, so none are quoted: only the kind of cost the vendor's page states.
// Every claim about Croom comes from the product's own documentation.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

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
        croom: "Webex: no se admite. Teams: se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados; probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "El plan Zoom Rooms incluye en su lista unirse a reuniones de Teams y Webex. El artículo de funciones enumera SIP y teléfono para ambas, y el cliente web para Teams.",
        edge: "other",
      },
      {
        criterion: "Calendario",
        croom: "Google Calendar o un buzón de sala de Microsoft 365, con reservas desde las pantallas de la sala. La vía de Microsoft 365 solo se ha probado con una simulación.",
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
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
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
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno (unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real).",
        other: "Las salas se añaden y se administran en el portal web de Zoom, bajo tu cuenta de Zoom.",
      },
    ],
    chooseOther: [
      "Tus reuniones las organizan a menudo otras organizaciones en Zoom, Teams o Webex, y la sala tiene que unirse a ellas desde la invitación del calendario.",
      "Los calendarios de tus salas están en Microsoft 365 o Exchange. Croom lee un buzón de sala de Microsoft 365 y reserva en él, pero todavía no se ha probado con uno real.",
      "Quieres hardware certificado, un proveedor detrás del producto y gestión centralizada para muchas salas.",
      "Tu política de seguridad no permite controles de sala servidos sin inicio de sesión, o exige certificados de una autoridad que gestiona tu organización.",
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
        croom: "Webex: no se admite. Teams: se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados; probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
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
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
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
      "Tu política de seguridad no permite controles de sala servidos sin inicio de sesión, o exige certificados de una autoridad que gestiona tu organización.",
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
        a: "En parte. Una sala se une a Zoom con las claves de una aplicación Meeting SDK de Zoom, y puede leer un calendario de sala de Microsoft 365 y reservar en él, aunque eso solo se ha probado con una simulación. También se une a Jitsi Meet en un servidor que tú indiques, para lo que no hace falta una cuenta de Google (unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real). Unirse a Google Meet requiere Google: un usuario de Google Workspace para cada sala.",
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
      "Teams Rooms usa dispositivos certificados con licencia y se une a Teams, Zoom, Webex y Meet. Croom es gratis; su unión a Teams solo se probó en simulación.",
    intro:
      "Microsoft Teams Rooms es el sistema de sala de Microsoft para las reuniones de Teams, que se ejecuta en dispositivos Windows o Android certificados con una licencia de Teams Rooms. Croom es un software gratuito y de código abierto para una Raspberry Pi que se une a Zoom y a Google Meet. La respuesta corta: si tus reuniones son en Teams, hoy Croom no puede sustituir a una Teams Room.",
    verdict:
      "Para una organización que usa Microsoft 365, Teams Rooms es la herramienta adecuada. Se une a las reuniones de Teams de forma nativa, lee los calendarios de sala de Exchange y puede unirse como invitado a reuniones de Zoom, Webex y Google Meet. Croom solo se une a Teams como participante externo a través de Azure Communication Services, todavía nunca en una reunión real, y su calendario de Microsoft 365, la lectura de un buzón de sala y las reservas en él, todavía no se ha probado con un inquilino (tenant) real. Croom solo tiene sentido donde la organización trabaja con Google Workspace, se reúne en Zoom o en Meet, y está dispuesta a mantener ella misma un proyecto joven de código abierto.",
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
        croom: "Se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados. Probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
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
        croom: "Google Calendar o un buzón de sala de Microsoft 365, con reservas desde las pantallas de la sala. La vía de Microsoft 365 solo se ha probado con una simulación.",
        other: "Un buzón de sala de Exchange Online en la cuenta de recurso de la sala. Exchange Server requiere una configuración híbrida.",
      },
      {
        criterion: "Gestión y seguridad",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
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
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno (unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real).",
        other: "El dispositivo inicia sesión en Microsoft 365 con su cuenta de recurso y necesita acceso de red a los servicios de Microsoft.",
      },
    ],
    chooseOther: [
      "Tu organización se reúne en Microsoft Teams. Croom solo se une a reuniones de Teams como participante externo, a través de un servicio que configuras tú, y nunca se ha probado en una real.",
      "Los calendarios de tus salas están en Exchange o Microsoft 365. Croom lee un buzón de sala de Microsoft 365 y reserva en él, pero todavía no se ha probado con uno real.",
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
        a: "Solo a través de Azure Communication Services, que tu organización configura y paga: la sala se une entonces como participante externo, cuando la organización de la reunión admite invitados. Esto se ha probado con una simulación y nunca en una reunión real de Teams. Si no, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa, y bloquea el calendario de la sala durante ese tiempo.",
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
        a: "En parte. Una sala puede leer un buzón de sala de Microsoft 365: muestra las reservas y se une a las que tienen un enlace de Zoom o de Google Meet. Reserva en ese calendario desde sus propias pantallas cuando tiene permiso para escribir en el buzón. Una reserva que solo tiene un enlace de Teams: la sala se une a ella cuando se une a Teams, y si no, solo la muestra. Esto solo se ha probado con una simulación, todavía no con un inquilino (tenant) real.",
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
      "Los dispositivos de Cisco son la elección para salas más grandes, plataformas mixtas y equipos de TI que necesitan gestión centralizada, administración cifrada y una garantía. Croom cubre una sala pequeña con Google Workspace que se reúne en Zoom o en Google Meet, por el coste de las piezas y de tu propio tiempo. Croom no se une a Webex, solo se une a Teams a través de un servicio que configuras tú y nunca lo ha probado en una reunión real, no tiene soporte de un proveedor y es un proyecto joven.",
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
        croom: "Se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados. Probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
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
        croom: "Google Calendar o un buzón de sala de Microsoft 365, con reservas desde las pantallas de la sala. La vía de Microsoft 365 solo se ha probado con una simulación.",
        other: "Google Calendar, Microsoft Exchange u Office 365, mediante el Hybrid Calendar de Cisco.",
        edge: "other",
      },
      {
        criterion: "Dónde se registra",
        croom: "En ningún sitio. Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno (unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real).",
        other: "En la nube de Webex, o en las instalaciones propias, en Cisco Unified Communications Manager.",
      },
      {
        criterion: "Gestión y seguridad",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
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
      "Te reúnes en Webex o en Microsoft Teams. Croom no se une a Webex, y su unión a Teams nunca se ha probado en una reunión real.",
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
        a: "No. Las fichas técnicas de Cisco enumeran la administración por HTTPS y SSH y los medios cifrados. Las páginas de las salas de Croom están abiertas en la red local sin inicio de sesión, con solo Settings (los ajustes) protegido por un PIN, así que cualquiera que pueda llegar al dispositivo puede controlar una reunión. Croom también las sirve por HTTPS, con un certificado de la autoridad de la propia sala, en la que hay que hacer que cada pantalla confíe, y eso no se ha probado en dispositivos reales. Pon las salas Croom en una red de confianza.",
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
      "Un dispositivo Neat es la vía más sencilla si quieres un producto terminado, con garantía, que ejecute el software de sala propio de tu plataforma, incluido Microsoft Teams. Croom no tiene cuota de licencia y te deja elegir cada pieza, pero lo montas y lo mantienes tú, y solo se une a Zoom, a Google Meet, a Jitsi Meet en un servidor que tú indiques (probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real) y a Teams a través de un servicio que configuras tú (probado solo con una simulación). Croom es un proyecto joven sin soporte de un proveedor, así que encaja con equipos que quieren trastear, no con equipos que quieren olvidarse de que la sala existe.",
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
        croom: "Zoom, Google Meet, y Jitsi Meet en un servidor que tú indiques (esto último se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real), y Microsoft Teams a través de Azure Communication Services, que tú configuras (probado solo con una simulación).",
        other: "Certificados para Google Meet, Microsoft Teams y Zoom, además de Neat Open para usarlos sin una plataforma de vídeo única.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "Se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados. Probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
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
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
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
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno.",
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
        a: "Solo a través de Azure Communication Services, que tu organización configura y paga: la sala se une entonces como participante externo, cuando la organización de la reunión admite invitados. Esto se ha probado con una simulación y nunca en una reunión real de Teams. Si no, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa para esas llamadas.",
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
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom frente a Logitech Rally Bar: ¿comprar una barra de vídeo o montar la sala con una Raspberry Pi?",
    metaTitle: "Croom frente a Logitech Rally Bar: ¿barra o Raspberry Pi?",
    description:
      "Las barras de vídeo Logitech Rally Bar están certificadas para Microsoft Teams, Zoom y Google Meet. Croom es software gratuito para Raspberry Pi: Zoom y Meet.",
    intro:
      "La familia Rally Bar de Logitech es una gama de barras de vídeo todo en uno: Rally Bar Huddle para huddle rooms y salas pequeñas, Rally Bar y Rally Bar 2 para salas de medianas a grandes. Logitech presenta CollabOS como el sistema operativo unificador de sus dispositivos. Croom es un software gratuito y de código abierto que monta una sala con una Raspberry Pi y con la cámara USB y el altavoz con micrófono que tú elijas.",
    verdict:
      "Una Rally Bar es la vía más sencilla si quieres un solo dispositivo terminado, con la cámara, los micrófonos y los altavoces integrados, que esté certificado para Microsoft Teams, Zoom y Google Meet y que venga con dos años de garantía y gestión en la nube. Croom no tiene cuota de licencia y funciona con las piezas que tú elijas, pero lo instalas y lo mantienes tú, y solo se une a Zoom, a Google Meet, a Jitsi Meet en un servidor que tú indiques (probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real) y a Teams a través de un servicio que configuras tú (probado solo con una simulación). Croom es un proyecto joven sin soporte de un proveedor, así que encaja con equipos que quieren trastear, no con equipos que quieren olvidarse de que la sala existe.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "Hardware: barras de vídeo todo en uno con cámara, micrófonos y altavoces. Logitech presenta CollabOS como el sistema operativo unificador de sus dispositivos.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una compra de hardware. Logitech dice que hace falta una licencia de la plataforma cuando la Rally Bar Huddle se configura con Microsoft Teams Rooms, Zoom Rooms o Google Meet, y ninguna en modo BYOD.",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono. Desarrollado sobre la Logitech MeetUp.",
        other: "Barras propias de Logitech: Rally Bar Huddle para huddle rooms y salas pequeñas, Rally Bar y Rally Bar 2 para salas de medianas a grandes.",
      },
      {
        criterion: "Plataformas de reuniones",
        croom: "Zoom, Google Meet, y Jitsi Meet en un servidor que tú indiques (esto último se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real), y Microsoft Teams a través de Azure Communication Services, que tú configuras (probado solo con una simulación).",
        other: "La página de la Rally Bar 2 dice que está certificada para su uso con Microsoft Teams, Zoom y Google Meet.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "Se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados. Probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "La página de la Rally Bar 2 incluye Microsoft Teams Rooms entre sus plataformas. La barra se configura como un sistema de sala basado en PC o basado en Android.",
        edge: "other",
      },
      {
        criterion: "Usar tu propio portátil",
        croom: "Laptop mode (modo portátil), mediante un conmutador USB y un relé en el dispositivo de la sala. Bloquea el calendario de la sala durante ese tiempo.",
        other: "Un modo BYOD en la Rally Bar 2. La Rally Bar Huddle se conecta a un PC de sala o a un portátil como su cámara, su micrófono y su altavoz.",
      },
      {
        criterion: "Controlador de mesa y pantalla de puerta",
        croom: "Una pantalla de mesa y un letrero de puerta servidos por el dispositivo de la sala, en una segunda Pi, una tableta o un panel de pared.",
        other: "Tap IP, un controlador táctil, y Tap Scheduler, un panel de programación con luces LED de colores que muestran la disponibilidad a distancia.",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
        other: "Logitech Sync, una plataforma en la nube. La supervisión, los ajustes y las actualizaciones están en el plan incluido con la compra; el acceso remoto a la pantalla del dispositivo y las alertas por correo requieren un plan de servicio de pago.",
        edge: "other",
      },
      {
        criterion: "Garantía y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "Una garantía estándar de dos años y un servicio de asistencia en horario laboral. El plan de servicio Select, de pago por sala y por año, añade soporte 24/7 y sustitución al siguiente día laborable cuando es posible.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno.",
        other: "Los dispositivos se gestionan desde Logitech Sync, una plataforma en la nube. Logitech dice que una Rally Bar Huddle configurada con Teams Rooms, Zoom Rooms o Google Meet necesita además la licencia de esa plataforma.",
      },
    ],
    chooseOther: [
      "Quieres un solo dispositivo terminado, con la cámara, los micrófonos y los altavoces integrados, y no un kit de piezas.",
      "Tu organización se reúne en Microsoft Teams y quiere un dispositivo Teams Rooms.",
      "Quieres el software de sala certificado propio de tu plataforma, en un hardware con dos años de garantía.",
      "Quieres gestión en la nube, y un plan de servicio de pago con soporte a cualquier hora del día.",
      "Tu política de seguridad no permite controles de sala servidos sin inicio de sesión, o exige certificados de una autoridad que gestiona tu organización.",
    ],
    chooseCroom: [
      "Ya tienes una cámara USB y un altavoz con micrófono, por ejemplo una Logitech MeetUp, y quieres poner una Raspberry Pi detrás.",
      "No quieres una licencia de sala de ninguna plataforma ni una cuenta de proveedor para el sistema de sala.",
      "Tu organización trabaja con Google Workspace y se reúne en Google Meet o en tu propia cuenta de Zoom.",
      "Quieres software de código abierto que puedas leer y cambiar.",
      "Tus salas están en una red de confianza, y aceptas un proyecto joven sin soporte de un proveedor.",
    ],
    faq: [
      {
        q: "¿Una Logitech Rally Bar necesita una licencia?",
        a: "La página de la Rally Bar Huddle de Logitech dice que hace falta una licencia de la plataforma cuando la barra se configura con un servicio de videoconferencia de terceros, como Microsoft Teams Rooms, Zoom Rooms o Google Meet, y que en modo BYOD no hace falta ninguna licencia adicional. El plan básico de Logitech Sync está incluido en la compra.",
      },
      {
        q: "¿Puede Croom usar una cámara Logitech?",
        a: "Sí, por USB. Croom está desarrollado sobre la Logitech MeetUp, y cualquier cámara USB y altavoz con micrófono sirve para unirse a reuniones. Croom no se ejecuta en una Rally Bar: se ejecuta en una Raspberry Pi o en un PC junto a la cámara. Una Rally Bar usada como cámara USB no se ha probado con Croom.",
      },
      {
        q: "¿Qué es CollabOS?",
        a: "Logitech presenta CollabOS como el sistema operativo unificador de sus dispositivos. Su página dice que CollabOS unifica el vídeo, el audio, los paneles táctiles y los sensores, y llama RightSight 2 y RightSound 2 a su encuadre y a su supresión de ruido. Croom no tiene nada equivalente: la cámara se encuadra con posiciones guardadas desde la pantalla de la mesa, y su encuadre automático solo se ha probado con simulaciones.",
      },
      {
        q: "¿Puede Croom unirse a reuniones de Microsoft Teams como una Rally Bar con Teams Rooms?",
        a: "Solo a través de Azure Communication Services, que tu organización configura y paga: la sala se une entonces como participante externo, cuando la organización de la reunión admite invitados. Esto se ha probado con una simulación y nunca en una reunión real de Teams. Si no, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa para esas llamadas.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom frente a Poly Studio X: ¿es una sala con Raspberry Pi una alternativa justa a las barras de vídeo de HP?",
    metaTitle: "Croom frente a Poly Studio X: la sala de código abierto",
    description:
      "Las barras HP Poly Studio X integran las aplicaciones de Teams, Zoom y Google Meet, con la licencia de ese proveedor. Croom es gratis y se une a Zoom y Meet.",
    intro:
      "Poly Studio X es la familia de barras de vídeo todo en uno de HP: la Studio X32 para salas pequeñas, la X52 para salas medianas y la X72 para salas grandes, cada una con cámara, micrófonos, altavoces y aplicaciones de vídeo integrados. Croom es un software gratuito y de código abierto que monta una sala con una Raspberry Pi y con la cámara USB y el altavoz con micrófono que tú elijas.",
    verdict:
      "Una barra Poly Studio X es la mejor opción si quieres un dispositivo terminado y certificado para Microsoft Teams, Zoom y Google Meet, con gestión en la nube y los planes de soporte de un proveedor detrás. Croom no tiene cuota de licencia y funciona con las piezas que tú elijas, pero lo instalas y lo mantienes tú, y solo se une a Zoom, a Google Meet, a Jitsi Meet en un servidor que tú indiques (probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real) y a Teams a través de un servicio que configuras tú (probado solo con una simulación). Croom es un proyecto joven sin soporte de un proveedor, y las reuniones de Zoom organizadas por otras cuentas requieren antes que Zoom apruebe tu propia aplicación Meeting SDK.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "Hardware: barras de vídeo todo en uno de HP, bajo el nombre Poly, con cámara, micrófonos, altavoces y aplicaciones de vídeo integrados.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una compra de hardware. La guía de HP dice que un modo de proveedor como Teams Rooms, Zoom Rooms o Google Meet necesita una cuenta y una licencia según los requisitos del proveedor.",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Barras propias de HP: Studio X32 para huddle rooms o salas pequeñas, X52 para salas medianas y X72 para salas grandes, con un controlador táctil TC8 o TC10.",
      },
      {
        criterion: "Plataformas de reuniones",
        croom: "Zoom, Google Meet, y Jitsi Meet en un servidor que tú indiques (esto último se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real), y Microsoft Teams a través de Azure Communication Services, que tú configuras (probado solo con una simulación).",
        other: "La página de cada barra la presenta como certificada para Microsoft Teams, Zoom y Google Meet. La guía de HP nombra además Dialpad, GoToRoom, RingCentral Rooms y Tencent, no todos en todos los sistemas.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "Se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados. Probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "Microsoft Teams Rooms es uno de los modos de proveedor de la guía de HP.",
        edge: "other",
      },
      {
        criterion: "Llamadas SIP y H.323",
        croom: "No se admiten.",
        other: "Poly Video Mode, el modo predeterminado, ofrece videoconferencia basada en estándares por SIP y H.323.",
        edge: "other",
      },
      {
        criterion: "Usar tu propio portátil",
        croom: "Laptop mode (modo portátil), mediante un conmutador USB y un relé en el dispositivo de la sala. Bloquea el calendario de la sala durante ese tiempo.",
        other: "Poly Device Mode: un portátil conectado por USB usa la barra como su cámara, su micrófono y su altavoz externos.",
      },
      {
        criterion: "Controlador de mesa y pantalla de puerta",
        croom: "Una pantalla de mesa y un letrero de puerta servidos por el dispositivo de la sala, en una segunda Pi, una tableta o un panel de pared.",
        other: "El controlador táctil TC10. Emparejado con un sistema de vídeo, controla la sala; por sí solo, fuera de una sala, ejecuta Zoom Rooms Scheduler o un panel de Microsoft Teams.",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
        other: "HP Poly Lens, un servicio en la nube: inventario, supervisión, resolución de problemas y actualizaciones de software de los dispositivos HP Poly desde un solo lugar, con inicio de sesión único.",
        edge: "other",
      },
      {
        criterion: "Garantía y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "HP vende el soporte HP Poly+, con soporte técnico 24x7 y sustitución anticipada del hardware. Las páginas que leímos no indican la duración de la garantía.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno.",
        other: "Los sistemas se registran en HP Poly Lens, en la nube. Para Google Meet, la guía de HP indica que el sistema se registra en el portal de administración de Google Workspace.",
      },
    ],
    chooseOther: [
      "Quieres una barra de vídeo terminada y del tamaño adecuado para la sala, y no un kit de piezas.",
      "Tu organización se reúne en Microsoft Teams, o la sala tiene que hacer llamadas SIP o H.323.",
      "Quieres el software de sala certificado propio de tu plataforma, con sus herramientas de administración.",
      "Quieres gestión en la nube de todos los dispositivos, y el plan de soporte de un proveedor con sustitución del hardware.",
      "Nadie en el equipo tiene tiempo para montar, instalar y mantener un sistema de sala.",
    ],
    chooseCroom: [
      "Tienes una sala pequeña, y te basta con una Raspberry Pi con una cámara USB y un altavoz con micrófono.",
      "Tu organización trabaja con Google Workspace y se reúne en Google Meet o en tu propia cuenta de Zoom.",
      "No quieres una licencia de sala de ninguna plataforma ni una cuenta de proveedor para el sistema de sala.",
      "Quieres software de código abierto que puedas leer y cambiar, y estás dispuesto a mantenerlo tú mismo.",
    ],
    faq: [
      {
        q: "¿Una Poly Studio X necesita una licencia?",
        a: "La guía Poly Partner Mode de HP dice que, para usar el sistema en un modo de proveedor externo, como Teams Rooms, Zoom Rooms o Google Meet, debes tener una cuenta y una licencia según los requisitos del proveedor. Para Google Meet dice que necesitas una cuenta de Google Workspace con licencias de Google Meet. De forma predeterminada, el sistema está en Poly Video Mode.",
      },
      {
        q: "¿Puede una Poly Studio X unirse a Zoom, Teams y Google Meet?",
        a: "La página de cada Studio X presenta la barra como certificada para Microsoft Teams, Zoom y Google Meet, y la página de la Studio X32 dice que las aplicaciones de vídeo en la nube vienen integradas, sin necesidad de un PC ni de una pasarela aparte. La guía de HP describe cómo se elige un proveedor durante la configuración y cómo se cambia más adelante en la interfaz web del sistema, tras lo cual el sistema se reinicia.",
      },
      {
        q: "¿Está Croom certificado para Zoom o Google Meet?",
        a: "No. Croom es un proyecto independiente de código abierto. Se une a Zoom mediante el Meeting SDK de Zoom y a Google Meet como un usuario de Google Workspace con la sesión iniciada, sin ninguna certificación de ninguna de las dos empresas.",
      },
      {
        q: "¿Puede Croom hacer llamadas SIP o H.323?",
        a: "No. Croom solo se une a reuniones de Zoom y de Google Meet, y a Jitsi Meet en un servidor que tú indiques (esto último se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real), y a Microsoft Teams a través de Azure Communication Services, que tú configuras (probado solo con una simulación). Para cualquier otra llamada, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa, en las salas equipadas con su conmutador USB.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom frente a Yealink MeetingBar: ¿una barra certificada para Teams o Zoom, o una sala de código abierto que montas tú?",
    metaTitle: "Croom frente a Yealink MeetingBar: una comparativa justa",
    description:
      "Las barras de vídeo Yealink MeetingBar están certificadas para Microsoft Teams y Zoom y usan Android. Croom es software gratis para Raspberry Pi: Zoom y Meet.",
    intro:
      "La MeetingBar de Yealink es una familia de barras de vídeo todo en uno basadas en Android: la MeetingBar A40 para salas pequeñas y la A50 para salas de medianas a grandes, vendidas como dispositivos Microsoft Teams Rooms on Android, y la A40 también como dispositivo dedicado de Zoom Rooms (appliance). Croom es un software gratuito y de código abierto que monta una sala con una Raspberry Pi y con la cámara USB y el altavoz con micrófono que tú elijas.",
    verdict:
      "Una MeetingBar es la mejor opción si tu organización se reúne en Microsoft Teams, o si quiere un dispositivo Zoom Rooms terminado y certificado, con dos años de garantía del hardware. Croom encaja con un equipo pequeño que usa Google Workspace y se reúne en Google Meet o en su propia cuenta de Zoom: las páginas de la MeetingBar que leímos nombran Microsoft Teams y Zoom como plataformas, y no mencionan Google Meet. Croom es un proyecto joven sin soporte de un proveedor, y lo instalas y lo mantienes tú mismo.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) que instalas en una Raspberry Pi o en un PC detrás del televisor.",
        other: "Hardware: barras de vídeo todo en uno basadas en Android 13, vendidas como dispositivos Microsoft Teams Rooms on Android o como dispositivos dedicados de Zoom Rooms (appliances).",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una compra de hardware. La página de instrucciones de Yealink dice que tanto Zoom Rooms como Microsoft Teams Rooms requieren licencias de la plataforma correspondiente.",
      },
      {
        criterion: "Hardware",
        croom: "Una Raspberry Pi 4 (4 GB) o Pi 5, o un PC, cuya instalación está verificada solo en contenedores. Cualquier cámara USB y altavoz con micrófono, cualquier pantalla HDMI.",
        other: "Barras propias de Yealink: la MeetingBar A40 para salas pequeñas y la A50 para salas de medianas a grandes, con la consola táctil CTP25.",
      },
      {
        criterion: "Reuniones de Microsoft Teams",
        croom: "Se une como participante externo a través de Azure Communication Services, que tu organización configura y paga, cuando la organización de la reunión admite invitados. Probado con una simulación, nunca en una reunión real de Teams. Para lo demás, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa.",
        other: "La A40 y la A50 se venden como dispositivos Microsoft Teams Rooms on Android. Yealink dice que la A40 y su consola CTP25 están certificadas para Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Zoom",
        croom: "Se une mediante el Meeting SDK de Zoom. Las reuniones de tu propia cuenta de Zoom funcionan. Las reuniones organizadas por otra cuenta requieren tu propia aplicación Meeting SDK, aprobada en la revisión de Zoom.",
        other: "La MeetingBar A40 también se vende como dispositivo dedicado de Zoom Rooms (appliance), y Yealink dice que está certificada para Zoom.",
        edge: "other",
      },
      {
        criterion: "Reuniones de Google Meet",
        croom: "La sala se une con la sesión iniciada como su propio usuario de Google Workspace, con silenciar, cámara, subtítulos, diseño, chat y acciones del anfitrión desde la mesa.",
        other: "Las páginas de la MeetingBar que leímos no mencionan Google Meet. Para otra aplicación de videoconferencia, la respuesta de Yealink es el modo BYOD: un portátil lleva la llamada con la barra como cámara y audio.",
      },
      {
        criterion: "Llamadas SIP y H.323",
        croom: "No se admiten.",
        other: "General Mode hace y recibe llamadas SIP y H.323. Yealink lo indica para las MeetingBar A10, A30 y A40 y para la serie MeetingBoard.",
        edge: "other",
      },
      {
        criterion: "Usar tu propio portátil",
        croom: "Laptop mode (modo portátil), mediante un conmutador USB y un relé en el dispositivo de la sala. Bloquea el calendario de la sala durante ese tiempo.",
        other: "Modo BYOD por cable: un portátil conectado con un cable USB-C usa la barra como su cámara, su micrófono y su altavoz.",
      },
      {
        criterion: "Controlador de mesa y pantalla de puerta",
        croom: "Una pantalla de mesa y un letrero de puerta servidos por el dispositivo de la sala, en una segunda Pi, una tableta o un panel de pared.",
        other: "La consola táctil CTP25, en la mesa o en la pared. La lista de productos de Yealink incluye también el RoomPanel E2, un panel de programación para salas de reuniones.",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
        other: "Yealink Management Cloud Service, o la consola propia de la plataforma, como el centro de administración de Teams: actualizaciones de firmware en bloque, alarmas por correo y tareas programadas.",
        edge: "other",
      },
      {
        criterion: "Garantía y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "Dos años de garantía del hardware de forma predeterminada, según la página PrimeCare de Yealink para sus sistemas de sala de Teams y Zoom. PrimeCare, que revenden socios certificados en algunas regiones, añade soporte prioritario y sustitución al siguiente día laborable.",
        edge: "other",
      },
      {
        criterion: "Cuentas y servidores",
        croom: "Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno (unirse a Jitsi Meet se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real).",
        other: "Yealink Management Cloud Service funciona sobre Microsoft Azure. Una barra configurada para Teams Rooms o Zoom Rooms inicia sesión o se activa en esa plataforma.",
      },
    ],
    chooseOther: [
      "Tu organización se reúne en Microsoft Teams. Croom solo se une a reuniones de Teams como participante externo, a través de un servicio que configuras tú, y nunca se ha probado en una real.",
      "Quieres un dispositivo dedicado de Zoom Rooms certificado, no una sala que se une a Zoom mediante una aplicación SDK que presentas tú mismo a revisión.",
      "Quieres un dispositivo terminado con dos años de garantía del hardware, y no un kit de piezas.",
      "La sala tiene que hacer llamadas SIP o H.323.",
      "Tu política de seguridad no permite controles de sala servidos sin inicio de sesión, o exige certificados de una autoridad que gestiona tu organización.",
    ],
    chooseCroom: [
      "Tu organización trabaja con Google Workspace y se reúne en Google Meet, que las páginas de la MeetingBar que leímos no mencionan.",
      "No quieres una licencia de sala de ninguna plataforma ni una cuenta de proveedor para el sistema de sala.",
      "Quieres usar una Raspberry Pi y una cámara USB y un altavoz con micrófono que ya tienes o que puedes elegir libremente.",
      "Quieres software de código abierto que puedas leer y cambiar, y estás dispuesto a mantenerlo tú mismo.",
    ],
    faq: [
      {
        q: "¿Una Yealink MeetingBar necesita una licencia?",
        a: "La página de instrucciones de Yealink para conectar sus dispositivos dice que tanto Zoom Rooms como Microsoft Teams Rooms requieren licencias específicas de la plataforma correspondiente: una licencia de Zoom Rooms, o una licencia de Microsoft Teams Rooms del centro de administración de Microsoft 365.",
      },
      {
        q: "¿Puede una MeetingBar unirse a Google Meet?",
        a: "Las páginas de las MeetingBar A40 y A50 que leímos nombran Microsoft Teams y Zoom, y no mencionan Google Meet. Para una aplicación de videoconferencia de terceros, la página de la A50 de Yealink responde con el modo BYOD: conectar un portátil a la barra, abrir la aplicación y seleccionar la barra como dispositivo de audio y vídeo.",
      },
      {
        q: "¿Está Croom certificado para Zoom o Google Meet?",
        a: "No. Croom es un proyecto independiente de código abierto. Se une a Zoom mediante el Meeting SDK de Zoom y a Google Meet como un usuario de Google Workspace con la sesión iniciada, sin ninguna certificación de ninguna de las dos empresas.",
      },
      {
        q: "¿Puede Croom unirse a reuniones de Microsoft Teams como una MeetingBar?",
        a: "Solo a través de Azure Communication Services, que tu organización configura y paga: la sala se une entonces como participante externo, cuando la organización de la reunión admite invitados. Esto se ha probado con una simulación y nunca en una reunión real de Teams. Si no, Laptop mode (modo portátil) presta la cámara, el altavoz con micrófono y el televisor de la sala a un portátil en la mesa para esas llamadas.",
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
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom frente a Joan: ¿una pantalla para reservar salas o un sistema de sala con letrero de puerta?",
    metaTitle: "Croom frente a Joan: ¿pantalla de reserva o sistema de sala?",
    description:
      "Joan es una plataforma de reserva de salas con pantallas ePaper y suscripción por dispositivo. Croom es un sistema de sala gratis y reserva en Google Calendar.",
    intro:
      "Joan es una plataforma para el lugar de trabajo con la que se reservan salas, puestos de trabajo, aparcamiento y activos, con sus propias pantallas ePaper para las puertas de las salas de reuniones. Sus páginas describen reservas y pantallas, no una cámara ni una forma de unirse a una videollamada. Croom es un software gratuito y de código abierto que lleva la reunión en el televisor de la sala y además sirve un letrero de puerta. Por eso esta página compara una parte de Croom, su letrero de puerta y sus reservas, con aquello para lo que Joan está hecho.",
    verdict:
      "Solo para reservar, Joan hace mucho más que Croom. Se sincroniza con Google Workspace, Microsoft 365 y Exchange, libera las salas en las que nadie registró su llegada (check-in), muestra analíticas de uso, y sus pantallas ePaper funcionan con batería, sin cable. El letrero de puerta de Croom es una sola página servida por el ordenador de la sala. Reserva en un calendario de Google, o en un buzón de sala de Microsoft 365 que todavía no se ha probado con un inquilino (tenant) real, en una pantalla que pones y alimentas tú, y está abierto en la red local sin inicio de sesión. Croom tiene sentido cuando quieres el sistema de vídeo de la sala y su letrero de puerta con un solo proyecto gratuito que alojas tú mismo, y aceptas un proyecto joven sin soporte de un proveedor.",
    table: [
      {
        criterion: "Qué es",
        croom: "Software de código abierto (licencia Apache 2.0) para el ordenador de la sala, detrás del televisor. Se une a la reunión y sirve una pantalla de mesa y un letrero de puerta.",
        other: "Una plataforma en la nube para reservar salas, puestos de trabajo, aparcamiento y activos, con gestión de visitantes y cartelería digital, y las pantallas ePaper de puerta propias de Joan.",
      },
      {
        criterion: "Licencia y cuotas",
        croom: "Sin licencia, sin cuenta de Croom, sin cuotas.",
        other: "Una suscripción. Un mismo plan cubre los usuarios y las licencias de dispositivo, y cada pantalla conectada a Joan necesita una licencia de dispositivo. El hardware se compra por separado. Joan ofrece una prueba gratuita de 30 días.",
        edge: "croom",
      },
      {
        criterion: "Hardware de la pantalla de puerta",
        croom: "Cualquier pantalla pequeña con navegador, con corriente y red. En un panel de pared SMT1019, una aplicación ilumina además el borde del panel con el color del estado.",
        other: "Las pantallas ePaper de Joan. La Joan 6 Pro es inalámbrica, con una batería que según Joan dura hasta 6 meses por carga, y tiene un soporte PoE opcional. Joan también funciona en tabletas y pantallas LCD.",
        edge: "other",
      },
      {
        criterion: "Reuniones por vídeo",
        croom: "La sala se une a Zoom y a Google Meet en su televisor, con los controles en la pantalla de la mesa. También se une a Jitsi Meet en un servidor que tú indiques (esto se ha probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real).",
        other: "Joan no está hecho para eso. Las páginas que leímos no describen ninguna cámara, ningún micrófono ni ninguna forma de unirse a una llamada desde un dispositivo Joan.",
        edge: "croom",
      },
      {
        criterion: "Calendario",
        croom: "Google Calendar o un buzón de sala de Microsoft 365, con reservas desde las pantallas de la sala. La vía de Microsoft 365 solo se ha probado con una simulación.",
        other: "Google Workspace, Microsoft 365, Exchange e iCal.",
        edge: "other",
      },
      {
        criterion: "Reservar en la puerta",
        croom: "Use now (usar ahora) y Book (reservar) en el letrero de puerta, de 15 minutos a 4 horas, hoy o en uno de los seis días siguientes. Necesita un calendario en el que la sala pueda escribir: Google Calendar, o un buzón de sala de Microsoft 365 (solo probado con una simulación).",
        other: "Reserva al llegar, en la propia pantalla, para 15, 30, 45 o 60 minutos, sin aplicación y sin inicio de sesión.",
      },
      {
        criterion: "Registro de llegada y liberación de salas sin usar",
        croom: "Liberar una reserva a la que no ha venido nadie es posible, con una cámara que cuenta las personas que hay en la sala. Viene desactivado y solo se ha probado con simulaciones.",
        other: "Registro de llegada (check-in) en la puerta, y salas que se liberan automáticamente cuando nadie registra su llegada dentro del plazo que tú fijas.",
        edge: "other",
      },
      {
        criterion: "Otras formas de reservar",
        croom: "El propio Google Calendar, y la pantalla de la mesa de la sala.",
        other: "Una aplicación móvil, el portal web MyJoan, Outlook o Google Calendar, y un bot para Microsoft Teams y Slack.",
        edge: "other",
      },
      {
        criterion: "Analíticas de uso",
        croom: "Sin analíticas de reservas. El panel de control que alojas tú muestra el estado de cada sala y sus reuniones, y cuántas personas contó la cámara donde eso está activado.",
        other: "Tasas de utilización, picos de demanda y tendencias de reservas a las que nadie acude, por sala, planta o edificio.",
        edge: "other",
      },
      {
        criterion: "Gestión y acceso",
        croom: "Un panel de control que alojas tú mismo. Las páginas de la sala están abiertas a cualquiera en la red local, sin inicio de sesión; solo Settings (los ajustes) está protegido por un PIN. Responden por HTTP sin cifrar y por HTTPS con la autoridad de certificación de la propia sala, en la que hay que hacer que cada pantalla confíe.",
        other: "El portal web MyJoan, con inicio de sesión único mediante Google o Microsoft 365 y acceso basado en roles. Los dispositivos y los servidores se comunican por TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Dónde están los datos",
        croom: "En el ordenador de la sala. Sin servidores de Croom, sin cuenta y sin telemetría. La sala habla con Zoom, Google, tu propio panel de control y GitHub, y con un servidor de Jitsi Meet si indicas uno.",
        other: "En la nube de Joan, alojada en centros de datos de la UE sobre Google Cloud. Joan guarda los eventos del calendario de las salas de los próximos tres meses, con los nombres y las direcciones de correo de los organizadores y de los asistentes.",
      },
      {
        criterion: "Certificación y soporte",
        croom: "No tiene. Es un proyecto comunitario joven, sin soporte de un proveedor, sin certificación y sin garantía. El proyecto todavía no lo ha verificado por sí mismo en hardware real.",
        other: "Un producto comercial de Visionect, que tiene la certificación ISO/IEC 27001:2022. La página de la Joan 6 Pro indica una garantía limitada de un año.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Solo necesitas reserva de salas y pantallas de puerta. Las salas ya tienen un sistema de vídeo, o no necesitan ninguno.",
      "Los calendarios de tus salas están en Microsoft 365 o Exchange. Croom lee un buzón de sala de Microsoft 365 y reserva en él, pero todavía no se ha probado con uno real.",
      "Quieres pantallas que funcionen durante meses con batería, sin cable hasta la puerta.",
      "Quieres registro de llegada, liberación automática de las salas sin usar y analíticas de uso de muchas salas.",
      "Quieres además reserva de puestos de trabajo, gestión de visitantes o cartelería digital con el mismo producto.",
      "Tu política de seguridad no permite páginas servidas sin inicio de sesión, o exige certificados de una autoridad que gestiona tu organización.",
    ],
    chooseCroom: [
      "Quieres el sistema de vídeo de la sala y su letrero de puerta con un solo proyecto, sin suscripción para ninguno de los dos.",
      "Tus salas se reservan en Google Calendar, y reservar en la puerta y en la mesa es todo lo que necesitas.",
      "Quieres que las reservas se queden entre el ordenador de la sala y Google, sin ningún otro servicio en la nube de por medio.",
      "Tienes una tableta o un panel de pared para poner junto a la puerta, con corriente y red.",
      "Tus salas están en una red de confianza, y aceptas un proyecto joven sin soporte de un proveedor.",
    ],
    faq: [
      {
        q: "¿Joan se une a reuniones por vídeo?",
        a: "Las páginas de Joan describen una plataforma para reservar salas, puestos de trabajo, aparcamiento y activos, con gestión de visitantes y cartelería digital. Las páginas que leímos no describen ninguna cámara, ningún micrófono ni ninguna forma de unirse a una llamada desde un dispositivo Joan. Su integración con Zoom se describe como mostrar en los dispositivos Joan los eventos del calendario de una Zoom Room.",
      },
      {
        q: "¿Una pantalla Joan necesita una suscripción?",
        a: "Sí, según las páginas de Joan. La página de la Joan 6 Pro dice que el dispositivo necesita una suscripción, con una licencia de dispositivo de Joan por cada pantalla o panel. La página de precios dice que la pantalla en sí se compra por separado, y que a las personas que reservan salas a través de Outlook o Google Calendar no se las factura como usuarios.",
      },
      {
        q: "¿Se puede usar el letrero de puerta de Croom sin el resto de Croom?",
        a: "No. El letrero de puerta es una página servida por el ordenador de la sala, en su dirección terminada en /sign, y muestra esa única sala. No hay versión alojada ni servicio central de reservas: cada sala sirve su propio letrero.",
      },
      {
        q: "¿Puede Croom reservar una sala en un calendario de Microsoft 365?",
        a: "Sí, cuando la sala tiene permiso para escribir en el buzón de sala; con solo acceso de lectura, el letrero de puerta dice Book this room in Outlook (reserva esta sala en Outlook) donde estarían los botones. Leer un calendario de Microsoft 365 y reservar en él solo se han probado con una simulación, todavía no con un inquilino (tenant) real.",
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
    updated: "2026-11-30",
  },
];
