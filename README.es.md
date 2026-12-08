# Croom

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Español** · [Português](README.pt.md) · [Nederlands](README.nl.md) · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Salas de reuniones de código abierto con una Raspberry Pi.** Una Pi detrás del televisor se une a las llamadas de Zoom y de Google Meet, una pantalla táctil en la mesa maneja la reunión, una pantalla pequeña junto a la puerta muestra si la sala está libre, y un solo panel de control vigila todas las salas. Funciona en tu red, con hardware que es tuyo.

### 👉 El sitio web, en español: **[croom.to/es](https://croom.to/es)**

| La pantalla de la mesa | En una reunión |
|---|---|
| ![La página de la sala en la pantalla de la mesa: las reservas de hoy, Join now y Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![La pantalla de la reunión: silenciar, cámara, reacciones, participantes y salir](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **El televisor entre reuniones** | **El letrero de la puerta** |
| ![El protector de pantalla del televisor, con el nombre de la sala y la próxima reserva](deploy/zoom-marketplace/gallery-4-tv.png) | ![El letrero de la puerta: el estado de la sala, la hora y las reservas de hoy](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Por qué existe

Una sala de reuniones necesita una sola cosa: alguien entra, pulsa un botón y la llamada aparece en el televisor. Los sistemas que hacen esto cuestan miles por sala, más una licencia cada mes, y atan la sala a una sola plataforma de reuniones.

Croom hace el mismo trabajo con una Raspberry Pi. No hay ninguna cuenta que crear con nosotros, ningún servicio en la nube entre la sala y sus reuniones, y nada que pagar por el software. Todo lo que hace la sala está en este repositorio, para leerlo y para cambiarlo.

- **Lo que ahorras.** Una sala con licencia es su hardware, y después una cuota por cada sala, cada año. Una sala Croom es su hardware, una sola vez. [Cuánto cuesta una sala de reuniones](https://croom.to/es/cost) tiene los precios de lista, sus fuentes y una calculadora.
- **Lo que sigue siendo tuyo.** Sin licencia que renovar, sin la nube de ningún proveedor, sin cuenta: nadie de fuera puede apagar una sala. Una llamada de Zoom o de Google Meet sigue funcionando en sus servidores. Una llamada en tu propio servidor de Jitsi Meet funciona en el tuyo: eso está probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real. [Lo que queda en tus manos, y lo que no](https://croom.to/es/sovereignty).
- **Cómo se compara.** [Croom junto a Zoom Rooms, Google Meet hardware, Microsoft Teams Rooms, Cisco y Neat](https://croom.to/es/compare), con fuentes, y con los casos en los que el otro sistema es mejor opción.

## Una sala en tres pasos

Necesitas una Raspberry Pi 4 (4 GB) o 5 con Raspberry Pi OS (de 64 bits, con escritorio), un televisor en su puerto HDMI y una cámara USB con micrófono y altavoz.

1. En el ordenador de la sala, ejecuta:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. Después del reinicio, el televisor muestra la dirección de la página de la sala, con un código QR.
3. Ábrela en tu móvil y sigue **Get started** (primeros pasos). La primera llamada necesita una de estas dos cosas: una cuenta de Google para la sala, para unirse a Google Meet, o las claves de una aplicación Meeting SDK de Zoom, para unirse a Zoom.

Las [guías](https://croom.to/es/guides) recorren cada paso: el calendario, Zoom, Google Meet, el letrero de la puerta, el televisor y el panel de control.

## Para sectores regulados y trabajo confidencial

Para las administraciones públicas, la sanidad, las finanzas, los despachos de abogados y los laboratorios de investigación, cada línea de Croom se puede auditar: el código es público, bajo la licencia Apache 2.0. La sala, sus claves y su panel de control funcionan en tu propio hardware y en tu red, y con un servidor de Jitsi Meet propio y las notas de reunión con un modelo propio, la llamada y sus notas se quedan en tus máquinas. Croom no envía nada a quienes lo hacen: ni servidores, ni cuenta, ni telemetría hacia ellos. Nada cambia hasta que tú lo decides, porque una sala instala una versión nueva solo cuando alguien pulsa **Update** (actualizar); el ordenador de la sala y la Raspberry Pi de la mesa vuelven solos a la anterior si la nueva no arranca. Puedes apuntar tus salas a un espejo del código en tu propia red y mantenerlas en una versión que tú indiques. Lo que aún falta: Croom no tiene ninguna certificación, no ha pasado ninguna auditoría de seguridad independiente y no se ha probado en hardware real; las actualizaciones vienen de GitHub salvo que indiques un espejo propio, y aún no se verifica la firma de los commits; y una llamada en Zoom, Google Meet o Teams funciona en los servidores de esas empresas.

## Siendo sinceros

- Croom es joven. La mayor parte se desarrolló y se usó en salas de reuniones reales, con una Raspberry Pi, en el fork del que procede. Este proyecto todavía no lo ha verificado por sí mismo en hardware real.
- Se une a Zoom y a Google Meet. También se une a Jitsi Meet, en un servidor que tú indicas ([configuración](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)): eso está probado con una simulación y con un servidor autoalojado en contenedores, todavía no en una sala real. Se une a Microsoft Teams como participante externo a través de Azure Communication Services, que tu organización configura y paga ([configuración](docs/reference.md#join-microsoft-teams-through-azure-communication-services)): eso está probado con una simulación, nunca en una reunión real de Teams. No se une a Webex: para esas llamadas, y para una reunión de Teams a la que la sala no puede unirse, Laptop mode (modo portátil) presta la cámara y el televisor de la sala a un portátil en la mesa.
- Las páginas de la sala están abiertas en tu red, sin inicio de sesión, por HTTP sin cifrar y por HTTPS. El HTTPS usa un certificado de la autoridad de la propia sala y protege una pantalla en cuanto confía en esa autoridad; no se ha probado en dispositivos reales. Solo Settings (los ajustes) está protegido por un PIN. Pon las salas en una red de confianza.
- Las pantallas propias de la sala (el letrero de la puerta, el televisor y lo que la pantalla de la mesa muestra a diario) hablan el idioma de la sala, que se elige en Settings (los ajustes), Room (sala), Language (idioma): inglés o uno de los diez idiomas de esta página. Settings y las pantallas que hay detrás de Options (opciones) siguen en inglés. Las traducciones todavía no las han revisado hablantes nativos, y solo se han probado en un navegador, todavía no en una sala real.

## Documentación

Esta página es una versión corta. La documentación completa está en inglés: el [README](README.md), el [inicio rápido](docs/quick-start.md) y la [referencia](docs/reference.md).

¿Has encontrado un error en esta traducción? [Abre una incidencia](https://github.com/amirhmoradi/croom.to/issues/new/choose).

## Licencia

Croom se publica bajo la licencia [Apache License 2.0](LICENSE). El código del sitio web, en `site/`, está bajo la AGPL-3.0, porque se basa en el de [Cachety](https://github.com/cachety/cachety).
