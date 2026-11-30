import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Vérifié sur du vrai matériel",
    body: "Le démarrage rapide, un PC comme ordinateur de la salle, le contrôle du téléviseur, le calendrier Microsoft 365 et la réservation dans ce calendrier, le paquet système, l’image de carte SD, le HTTPS sur les pages de la salle, les écrans de la salle dans d’autres langues et l’accès à Microsoft Teams ne sont testés que dans des conteneurs ou sur des simulateurs. L’accès à Jitsi Meet a aussi été essayé avec un serveur dans des conteneurs. L’image de carte SD n’a jamais été démarrée sur un Raspberry Pi, et aucune salle n’a participé à une vraie réunion Teams. L’étape suivante est de confirmer chacun d’eux dans une vraie salle.",
  },
  "zoom-outside-hosts": {
    title: "Les réunions Zoom organisées par d’autres comptes, vérifiées sur une vraie réunion",
    body: "La voie d’accès est construite : votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom. Elle n’a pas encore été vérifiée sur une vraie réunion organisée par un compte extérieur.",
  },
  "ai-with-your-provider": {
    title: "L’aide de l’IA dans la salle, avec le fournisseur que vous choisissez",
    body: "Des notes et un résumé après une réunion, des sous-titres et une traduction en direct, avec le service d’IA que vous choisissez ou un modèle que vous hébergez vous-même. Désactivée tant que vous ne l’activez pas, et la page dira ce qui est envoyé et où.",
  },
  "door-sign-https": {
    title: "Le HTTPS pour l’application de l’afficheur de porte",
    body: "Les pages de la salle peuvent être servies en HTTPS, et un écran de table peut être configuré pour l’utiliser. L’application de l’afficheur de porte parle encore à la salle en HTTP non chiffré.",
  },
  "webex": {
    title: "Webex",
    body: "Rejoindre les réunions Webex depuis la salle elle-même. Aujourd’hui, Laptop mode (le mode ordinateur portable) couvre ces appels.",
  },
  "settings-in-more-languages": {
    title: "Les réglages dans d’autres langues",
    body: "L’afficheur de porte, la page du téléviseur et les écrans de tous les jours sur la table suivent la langue de la salle. « Settings » (les réglages) et les messages qu’écrit le logiciel de la salle sont encore en anglais.",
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
    description: "À venir pour Croom, la salle de réunion open source sur Raspberry Pi : vérifications sur du vrai matériel, aide de l’IA avec le fournisseur choisi, et Webex.",
  },
};

export default { items: ITEMS, copy: COPY };
