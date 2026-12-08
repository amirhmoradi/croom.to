# Croom

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português](README.pt.md) · **Nederlands** · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Opensource-vergaderruimtes op een Raspberry Pi.** Een Pi achter de tv neemt deel aan gesprekken in Zoom en Google Meet, een aanraakscherm op tafel bedient de vergadering, een klein scherm bij de deur laat zien of de ruimte vrij is, en één dashboard houdt alle ruimtes in het oog. Het draait op je netwerk, op hardware die van jou is.

### 👉 De website, in het Nederlands: **[croom.to/nl](https://croom.to/nl)**

| Het tafelscherm | In een vergadering |
|---|---|
| ![De pagina van de ruimte op het tafelscherm: de reserveringen van vandaag, Join now en Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![Het vergaderscherm: dempen, camera, reacties, deelnemers en verlaten](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **De tv tussen vergaderingen** | **Het deurbord** |
| ![De screensaver van de tv met de naam van de ruimte en de volgende reservering](deploy/zoom-marketplace/gallery-4-tv.png) | ![Het deurbord: de status van de ruimte, de tijd en de reserveringen van vandaag](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Waarom het bestaat

Een vergaderruimte heeft één ding nodig: iemand loopt binnen, drukt op een knop, en het gesprek staat op de tv. De systemen die dat doen kosten duizenden per ruimte, plus elke maand een licentie, en ze binden de ruimte aan één vergaderplatform.

Croom doet hetzelfde werk met een Raspberry Pi. Je hoeft bij ons geen account aan te maken, er zit geen clouddienst tussen de ruimte en haar vergaderingen, en voor de software betaal je niets. Alles wat de ruimte doet staat in deze repository, om te lezen en aan te passen.

- **Wat het bespaart.** Een ruimte met licentie is haar hardware, en daarna kosten voor elke ruimte, elk jaar. Een Croom-ruimte is haar hardware, één keer. Op [Wat een vergaderruimte kost](https://croom.to/nl/cost) staan de catalogusprijzen, hun bronnen en een rekentool.
- **Wat van jou blijft.** Geen licentie om te verlengen, geen cloud van een leverancier, geen account: niemand van buitenaf kan een ruimte uitzetten. Een gesprek op Zoom of Google Meet draait nog steeds op hun servers. Een gesprek op je eigen Jitsi Meet-server draait op die van jou: dat is getest met een nabootsing en met een zelf gehoste server in containers, nog niet in een echte ruimte. [Wat je in eigen hand houdt, en wat niet](https://croom.to/nl/sovereignty).
- **Hoe het zich verhoudt tot andere systemen.** [Croom naast Zoom Rooms, Google Meet hardware, Microsoft Teams Rooms, Cisco en Neat](https://croom.to/nl/compare), met bronnen, en met de gevallen waarin het andere systeem de betere keuze is.

## Eén ruimte in drie stappen

Je hebt een Raspberry Pi 4 (4 GB) of 5 nodig met Raspberry Pi OS (64-bit, met desktop), een tv op de HDMI-poort, en een USB-camera met een microfoon en een luidspreker.

1. Voer op de computer van de ruimte dit uit:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. Na de herstart toont de tv het adres van de pagina van de ruimte, met een QR-code.
3. Open het op je telefoon en volg **Get started**. Voor het eerste gesprek is een van deze twee nodig: een Google-account voor de ruimte, om deel te nemen aan Google Meet, of de sleutels van een Zoom Meeting SDK-app, om deel te nemen aan Zoom.

De [handleidingen](https://croom.to/nl/guides) lopen elke stap door: de agenda, Zoom, Google Meet, het deurbord, de tv en het dashboard.

## Voor gereguleerde sectoren en vertrouwelijk werk

Voor overheden, de zorg, de financiële sector, advocatenkantoren en onderzoekslabs telt eerst dit: elke regel van Croom kan worden gecontroleerd, want de code is openbaar onder Apache 2.0. De ruimte, haar sleutels en haar dashboard draaien op je eigen hardware en netwerk, en met een Jitsi Meet-server van jezelf en vergadernotities op een eigen model blijven ook het gesprek en de notities daar. Croom stuurt niets naar zijn makers: geen servers, geen account, geen telemetrie naar hen. Er verandert niets voordat jij het zegt, want een ruimte installeert een nieuwe versie alleen als iemand op **Update** drukt; de computer van de ruimte en de Raspberry Pi op tafel keren vanzelf terug als die niet start. Je kunt je ruimtes laten updaten vanaf een mirror van de code op je eigen netwerk, en ze vasthouden op een versie die jij opgeeft. Wat nog niet af is: Croom heeft geen certificering, is niet onafhankelijk op beveiliging gecontroleerd en is niet op echte hardware geprobeerd; updates komen van GitHub, tenzij je een eigen mirror opgeeft, en de handtekening van commits wordt nog niet gecontroleerd; en een gesprek op Zoom, Google Meet of Teams draait op de servers van die bedrijven.

## Eerlijk is eerlijk

- Croom is jong. Het meeste is gebouwd en gebruikt in echte vergaderruimtes, op een Raspberry Pi, in de fork waar het uit voortkomt. Dit project heeft het zelf nog niet op echte hardware geverifieerd.
- Het neemt deel aan Zoom en Google Meet. Het neemt ook deel aan Jitsi Meet, op een server die jij opgeeft ([instellen](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)): dat is getest met een nabootsing en met een zelf gehoste server in containers, nog niet in een echte ruimte. Het neemt deel aan Microsoft Teams als externe deelnemer via Azure Communication Services, dat je organisatie zelf inricht en betaalt ([instellen](docs/reference.md#join-microsoft-teams-through-azure-communication-services)): dat is getest met een nabootsing, nooit in een echte Teams-vergadering. Het neemt niet deel aan Webex: voor die gesprekken, en voor een Teams-vergadering waaraan de ruimte niet kan deelnemen, leent Laptop mode de camera en de tv van de ruimte uit aan een laptop op tafel.
- De pagina's van de ruimte staan open op je netwerk, zonder aanmelden, over gewoon HTTP en over HTTPS. HTTPS gebruikt een certificaat van de eigen autoriteit van de ruimte en beschermt een scherm zodra het die autoriteit vertrouwt; het is niet op echte apparaten geprobeerd. Alleen Settings zit achter een pincode. Zet ruimtes op een netwerk dat je vertrouwt.
- De eigen schermen van de ruimte (het deurbord, de tv en de dagelijkse schermen van het tafelscherm) spreken de taal van de ruimte, die je kiest onder Settings, Room, Language: Engels of een van de tien talen van deze pagina. Settings en de schermen achter Options blijven Engels. De vertalingen zijn nog niet door moedertaalsprekers gelezen, en alleen in een browser geprobeerd, nog niet in een echte ruimte.

## Documentatie

Deze pagina is een korte versie. De volledige documentatie is in het Engels: de [README](README.md), de [snelle start](docs/quick-start.md) en de [referentie](docs/reference.md).

Een fout gevonden in deze vertaling? [Open een issue](https://github.com/amirhmoradi/croom.to/issues/new/choose).

## Licentie

Croom is uitgebracht onder de [Apache License 2.0](LICENSE). De code van de website, in `site/`, valt onder de AGPL-3.0, omdat ze is gebouwd op die van [Cachety](https://github.com/cachety/cachety).
