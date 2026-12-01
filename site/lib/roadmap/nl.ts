import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Gecontroleerd op echte hardware",
    body: "De snelle start, een pc als computer van de ruimte, de bediening van de tv, de Microsoft 365-agenda en het reserveren daarin, het systeempakket en de image voor de SD-kaart zijn alleen getest in containers of met nabootsingen. Dat geldt ook voor HTTPS op de pagina's van de ruimte, de schermen van de ruimte in andere talen, deelnemen aan Microsoft Teams en vergadernotities. Deelnemen aan Jitsi Meet, en hoe een ruimte een Jitsi Meet-gesprek laat weten dat ze notities maakt, zijn ook geprobeerd met een server in containers. De image voor de SD-kaart is nog nooit gestart op een Raspberry Pi, geen enkele ruimte heeft aan een echte Teams-vergadering deelgenomen, en geen enkele ruimte heeft notities gemaakt met een echte microfoon. De volgende stap is om elk ervan te bevestigen in een echte ruimte.",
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
  "webex": {
    title: "Webex",
    body: "Deelnemen aan Webex-vergaderingen vanuit de ruimte zelf. Vandaag vangt Laptop mode die gesprekken op.",
  },
  "settings-in-more-languages": {
    title: "De instellingen in meer talen",
    body: "Het deurbord, de tv-pagina en de dagelijkse schermen op tafel volgen de taal van de ruimte. Settings (de instellingen) en de meldingen die de software van de ruimte schrijft, zijn nog in het Engels.",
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
    description: "Wat er hierna komt voor Croom, de opensource-vergaderruimte op een Raspberry Pi: controles op echte hardware, AI-hulp met de aanbieder die je kiest, en Webex.",
  },
};

export default { items: ITEMS, copy: COPY };
