import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS op de pagina's van de ruimte",
    body: "Vandaag gebruiken de pagina's van de ruimte gewoon HTTP, dus ruimtes horen op een netwerk dat je vertrouwt. Met HTTPS op de apparaten zouden het tafelscherm en het deurbord ook op een gedeeld netwerk beschermd zijn.",
  },
  "real-hardware": {
    title: "Gecontroleerd op echte hardware",
    body: "De snelle start, een pc als computer van de ruimte, de bediening van de tv en de Microsoft 365-agenda zijn alleen getest in containers of met nabootsingen. De volgende stap is om elk ervan te bevestigen in een echte ruimte.",
  },
  "zoom-outside-hosts": {
    title: "Zoom-vergaderingen van andere accounts, gecontroleerd met een echte vergadering",
    body: "De route is gebouwd: je eigen Meeting SDK-app, goedgekeurd in de beoordeling van Zoom. Ze is nog niet geverifieerd met een echte vergadering die door een extern account wordt gehost.",
  },
  "sd-card-image": {
    title: "Een kant-en-klare image voor de SD-kaart",
    body: "Een image om op een geheugenkaart te zetten, zodat een ruimte start zonder dat je het installatieprogramma met de hand uitvoert.",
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
  "microsoft-365-calendar": {
    title: "Reserveren in een Microsoft 365-agenda",
    body: "Een ruimte leest vandaag een ruimteagenda van Microsoft 365. Reserveren vanaf de schermen van de ruimte vereist nog steeds Google Agenda.",
  },
  "screens-in-more-languages": {
    title: "De schermen van de ruimte in meer talen",
    body: "Het tafelscherm, het deurbord en de tv-pagina in andere talen dan het Engels.",
  },
  "door-sign-photos": {
    title: "Je eigen foto's op het deurbord",
    body: "Zelf de afbeeldingen achter het deurbord kiezen.",
  },
  "packaged-installer": {
    title: "Een installatiepakket",
    body: "Croom installeren als systeempakket, in plaats van het installatiescript uit te voeren.",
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
