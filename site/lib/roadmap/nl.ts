import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Gecontroleerd op echte hardware",
    body: "De snelle start, een pc als computer van de ruimte, de bediening van de tv, de Microsoft 365-agenda en het reserveren daarin, het systeempakket en de image voor de SD-kaart zijn alleen getest in containers of met nabootsingen. Dat geldt ook voor HTTPS op de pagina's van de ruimte, de schermen van de ruimte in andere talen, deelnemen aan Microsoft Teams, Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk en Element Call, vergadernotities en het versturen ervan, agenda's op je eigen server (CalDAV), de toestand van de ruimte voor gebouwsystemen (MQTT), een probleem melden, updates van een mirror en de cijfers en meldingen van het dashboard. Een deel is ook geprobeerd met echte servers in containers: Jitsi Meet, en hoe een ruimte een Jitsi Meet-gesprek laat weten dat ze notities maakt; CalDAV met Radicale en Nextcloud; MQTT met Mosquitto en Home Assistant; een mirror op Forgejo; de cijfers en meldingen met Prometheus, Grafana en ntfy; een probleemmelding naar GLPI en Zammad; vergadernotities naar Nextcloud en naar een webhook-ontvanger; en de diensten van de vergadernotities op een eigen computer. De ruimte nam ook deel aan echte gesprekken in containers, met een nagebootste camera en microfoon: in BigBlueButton 4.0.2 met Greenlight 3.9, met een moderator in een tweede browser; in Nextcloud Talk, zonder iemand anders in het gesprek; en in Element Call, met een eigen account en als gast, alleen. Een echte La Suite Meet 1.39 beantwoordde een deelname en een wachtruimte zoals de ruimte ze leest, maar de ruimte heeft daar nog niet aan een gesprek deelgenomen. Teams is alleen getest met een nabootsing. De image voor de SD-kaart is nog nooit gestart op een Raspberry Pi, geen enkele ruimte heeft aan een echte Teams-vergadering deelgenomen of aan een gesprek waarin echte mensen elkaar horen, op welk platform ook, en geen enkele ruimte heeft notities gemaakt met een echte microfoon. De volgende stap is om elk ervan te bevestigen in een echte ruimte.",
  },
  "zoom-outside-hosts": {
    title: "Zoom-vergaderingen van andere accounts, gecontroleerd met een echte vergadering",
    body: "De route is gebouwd: je eigen Meeting SDK-app, goedgekeurd in de beoordeling van Zoom. Ze is nog niet geverifieerd met een echte vergadering die door een extern account wordt gehost.",
  },
  "ai-with-your-provider": {
    title: "Meer AI-hulp in de ruimte, met de aanbieder die je kiest",
    body: "Vergadernotities zijn er al: een samenvatting, de besluiten en de actiepunten van een vergadering in de ruimte, of van een gesprek op je eigen Jitsi Meet-server, met de AI-dienst die je kiest of een model dat je zelf host, bewaard in de ruimte of ook gemaild naar wie de vergadering organiseert. Hierna: live ondertiteling en vertaling. Staat uit totdat je het aanzet, en het tafelscherm zegt wat waarheen wordt gestuurd voordat iemand begint.",
  },
  "door-sign-https": {
    title: "HTTPS voor de app van het deurbord",
    body: "De pagina's van de ruimte kunnen over HTTPS worden aangeboden, en een tafelscherm kan zo worden ingericht dat het dat gebruikt. De app voor het deurbord praat nog over gewoon HTTP met de ruimte.",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Deelnemen aan gesprekken op La Suite Meet, de opensource-videodienst die de Franse staat voor zijn ambtenaren heeft gebouwd, op een server die je zelf host of een die je opgeeft.",
  },
  "settings-in-more-languages": {
    title: "De instellingen in meer talen",
    body: "Het deurbord, de tv-pagina en de dagelijkse schermen op tafel volgen de taal van de ruimte. Settings (de instellingen) en de meldingen die de software van de ruimte schrijft, zijn nog in het Engels.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Deelnemen aan Nextcloud Talk-gesprekken op je eigen Nextcloud-server, vanuit de ruimte.",
  },
  "element-call": {
    title: "Element Call",
    body: "Deelnemen aan Element Call-vergaderingen, de videogesprekken van het Matrix-netwerk, op een server die je zelf beheert.",
  },
  "jitsi-own-transcripts": {
    title: "Notities uit de eigen transcriptie van je Jitsi-server",
    body: "Waar je Jitsi Meet-server zijn gesprekken al uitschrijft, zou de ruimte die tekst voor haar notities kunnen gebruiken in plaats van het gesprek opnieuw op te nemen.",
  },
  "signed-releases": {
    title: "Ondertekende releases en een lijst van wat erin zit",
    body: "Een handtekening om elke versie mee te controleren, en een software bill of materials (SBOM) die elk pakket erin opsomt, voor wie controleert wat er in zijn ruimtes draait.",
  },
  "notes-to-your-tools": {
    title: "Vergadernotities naar je eigen tools",
    body: "Vandaag worden de notities in de ruimte bewaard en kunnen ze worden gemaild naar wie de vergadering organiseert. Hierna: ze sturen naar Nextcloud, La Suite Docs, Outline of een chatruimte die je kiest, aan tafel genoemd voordat iemand begint.",
  },
  "report-a-problem": {
    title: "Een probleem melden vanaf de tafel",
    body: "Een knop aan tafel die een ticket opent in je helpdesk, zoals GLPI of Zammad, met de toestand van de ruimte erbij.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Roadmap",
  title: "Wat er aankomt",
  lead: "Wat er hierna komt, wat we overwegen, en wat een ruimte nu al kan. Eerlijk is eerlijk: er zijn geen datums. Croom wordt gebouwd door de mensen die het gebruiken.",
  next: "Hierna",
  idea: "Ideeën die we overwegen",
  shipped: "Wat een ruimte vandaag kan",
  suggest: "Stel een idee voor",
  suggestBody: "Mis je iets? Open een issue op GitHub. Ideeën zijn welkom in elke taal.",
  meta: {
    title: "Roadmap: wat er aankomt voor Croom",
    description: "Wat er komt voor Croom, de opensource-vergaderruimte op een Raspberry Pi: controles op echte hardware, gesprekken op eigen servers, ondertekende releases en AI.",
  },
};

export default { items: ITEMS, copy: COPY };
