import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS sur les pages de la salle",
    body: "Aujourd’hui, les pages de la salle utilisent HTTP non chiffré : la place d’une salle est donc sur un réseau de confiance. Avec le HTTPS sur les appareils, l’écran de table et l’afficheur de porte seraient protégés aussi sur un réseau partagé.",
  },
  "real-hardware": {
    title: "Vérifié sur du vrai matériel",
    body: "Le démarrage rapide, un PC comme ordinateur de la salle, le contrôle du téléviseur et le calendrier Microsoft 365 ne sont testés que dans des conteneurs ou sur des simulateurs. L’étape suivante est de confirmer chacun d’eux dans une vraie salle.",
  },
  "zoom-outside-hosts": {
    title: "Les réunions Zoom organisées par d’autres comptes, vérifiées sur une vraie réunion",
    body: "La voie d’accès est construite : votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom. Elle n’a pas encore été vérifiée sur une vraie réunion organisée par un compte extérieur.",
  },
  "sd-card-image": {
    title: "Une image de carte SD prête à l’emploi",
    body: "Une image à copier sur une carte mémoire, pour qu’une salle démarre sans lancer l’installateur à la main.",
  },
  "teams-webex": {
    title: "Microsoft Teams et Webex",
    body: "Rejoindre les réunions Teams et Webex depuis la salle elle-même. Aujourd’hui, Laptop mode (le mode ordinateur portable) couvre ces appels.",
  },
  "microsoft-365-calendar": {
    title: "Réserver dans un calendrier Microsoft 365",
    body: "Une salle lit aujourd’hui un calendrier de salle Microsoft 365. Réserver la salle depuis ses écrans demande encore Google Agenda.",
  },
  "screens-in-more-languages": {
    title: "Les écrans de la salle dans d’autres langues",
    body: "L’écran de table, l’afficheur de porte et la page du téléviseur dans d’autres langues que l’anglais.",
  },
  "door-sign-photos": {
    title: "Vos propres photos sur l’afficheur de porte",
    body: "Choisir vous-même les images affichées en fond de l’afficheur de porte.",
  },
  "packaged-installer": {
    title: "Un installateur sous forme de paquet",
    body: "Installer Croom comme un paquet système, au lieu de lancer le script d’installation.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Feuille de route",
  title: "Ce qui arrive",
  lead: "Ce qui vient ensuite, les idées à l’étude, et ce qu’une salle fait déjà. Soyons honnêtes : il n’y a pas de dates. Croom est construit par les personnes qui l’utilisent.",
  next: "Prochainement",
  idea: "Idées à l’étude",
  shipped: "Ce qu’une salle fait aujourd’hui",
  suggest: "Proposer une idée",
  suggestBody: "Il vous manque quelque chose ? Ouvrez un ticket sur GitHub. Les idées sont bienvenues dans toutes les langues.",
  meta: {
    title: "Feuille de route : ce qui arrive sur Croom",
    description: "À venir pour Croom, la salle de réunion open source sur Raspberry Pi : HTTPS sur ses pages, d’autres services de réunion, et ce qu’une salle fait déjà.",
  },
};

export default { items: ITEMS, copy: COPY };
