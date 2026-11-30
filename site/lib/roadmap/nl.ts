import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS op de pagina's van de ruimte",
    body: "Vandaag gebruiken de pagina's van de ruimte gewoon HTTP, dus ruimtes horen op een netwerk dat je vertrouwt. Met HTTPS op de apparaten zouden het tafelscherm en het deurbord ook op een gedeeld netwerk beschermd zijn.",
  },
  "real-hardware": {
    title: "Gecontroleerd op echte hardware",
    body: "De snelle start, een pc als computer van de ruimte, de bediening van de tv, de Microsoft 365-agenda en het reserveren daarin, het systeempakket en de image voor de SD-kaart zijn alleen getest in containers of met nabootsingen. De image voor de SD-kaart is nog nooit gestart op een Raspberry Pi. De volgende stap is om elk ervan te bevestigen in een echte ruimte.",
  },
  "zoom-outside-hosts": {
    title: "Zoom-vergaderingen van andere accounts, gecontroleerd met een echte vergadering",
    body: "De route is gebouwd: je eigen Meeting SDK-app, goedgekeurd in de beoordeling van Zoom. Ze is nog niet geverifieerd met een echte vergadering die door een extern account wordt gehost.",
  },
  "self-hosted-meetings": {
    title: "Vergaderingen op een dienst die je zelf host",
    body: "Deelnemen aan Jitsi Meet, zodat het gesprek zelf op een eigen server kan draaien. Vandaag neemt een ruimte deel aan Zoom en Google Meet, waarvan de gesprekken op hun servers draaien.",
  },
  "ai-with-your-provider": {
    title: "AI-hulp in de ruimte, met de aanbieder die je kiest",
    body: "Notities en een samenvatting na een vergadering, live ondertiteling en vertaling, met de AI-dienst die je kiest of een model dat je zelf host. Staat uit totdat je het aanzet, en de pagina zal zeggen wat waarheen wordt gestuurd.",
  },
  "teams-webex": {
    title: "Microsoft Teams en Webex",
    body: "Deelnemen aan vergaderingen in Teams en Webex vanuit de ruimte zelf. Vandaag vangt Laptop mode die gesprekken op.",
  },
  "screens-in-more-languages": {
    title: "De schermen van de ruimte in meer talen",
    body: "Het tafelscherm, het deurbord en de tv-pagina in andere talen dan het Engels.",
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
    description: "Wat er hierna komt voor Croom, de opensource-vergaderruimte op een Raspberry Pi: HTTPS op haar pagina's, Jitsi Meet en AI-hulp met de aanbieder die je kiest.",
  },
};

export default { items: ITEMS, copy: COPY };
