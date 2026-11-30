import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS sur les pages de la salle",
    body: "Aujourd’hui, les pages de la salle utilisent HTTP non chiffré : la place d’une salle est donc sur un réseau de confiance. Avec le HTTPS sur les appareils, l’écran de table et l’afficheur de porte seraient protégés aussi sur un réseau partagé.",
  },
  "real-hardware": {
    title: "Vérifié sur du vrai matériel",
    body: "Le démarrage rapide, un PC comme ordinateur de la salle, le contrôle du téléviseur, le calendrier Microsoft 365 et la réservation dans ce calendrier, le paquet système et l’image de carte SD ne sont testés que dans des conteneurs ou sur des simulateurs. L’image de carte SD n’a jamais été démarrée sur un Raspberry Pi. L’étape suivante est de confirmer chacun d’eux dans une vraie salle.",
  },
  "zoom-outside-hosts": {
    title: "Les réunions Zoom organisées par d’autres comptes, vérifiées sur une vraie réunion",
    body: "La voie d’accès est construite : votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom. Elle n’a pas encore été vérifiée sur une vraie réunion organisée par un compte extérieur.",
  },
  "self-hosted-meetings": {
    title: "Des réunions sur un service que vous hébergez vous-même",
    body: "Rejoindre Jitsi Meet, pour que l’appel lui-même puisse passer par un serveur à vous. Aujourd’hui, une salle rejoint Zoom et Google Meet, dont les appels passent par leurs serveurs.",
  },
  "ai-with-your-provider": {
    title: "L’aide de l’IA dans la salle, avec le fournisseur que vous choisissez",
    body: "Des notes et un résumé après une réunion, des sous-titres et une traduction en direct, avec le service d’IA que vous choisissez ou un modèle que vous hébergez vous-même. Désactivée tant que vous ne l’activez pas, et la page dira ce qui est envoyé et où.",
  },
  "teams-webex": {
    title: "Microsoft Teams et Webex",
    body: "Rejoindre les réunions Teams et Webex depuis la salle elle-même. Aujourd’hui, Laptop mode (le mode ordinateur portable) couvre ces appels.",
  },
  "screens-in-more-languages": {
    title: "Les écrans de la salle dans d’autres langues",
    body: "L’écran de table, l’afficheur de porte et la page du téléviseur dans d’autres langues que l’anglais.",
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
    description: "À venir pour Croom, la salle de réunion open source sur Raspberry Pi : HTTPS sur ses pages, Jitsi Meet, et l’aide de l’IA avec le fournisseur de votre choix.",
  },
};

export default { items: ITEMS, copy: COPY };
