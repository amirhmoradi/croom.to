import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Vérifié sur du vrai matériel",
    body: "Le démarrage rapide, un PC comme ordinateur de la salle, le contrôle du téléviseur, le calendrier Microsoft 365 et la réservation dans ce calendrier, le paquet système et l’image de carte SD ne sont testés que dans des conteneurs ou sur des simulateurs. De même pour le HTTPS sur les pages de la salle, les écrans de la salle dans d’autres langues, l’accès à Microsoft Teams, Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk et Element Call, les notes de réunion et leur envoi, les agendas sur votre propre serveur (CalDAV), l’état de la salle pour les systèmes du bâtiment (MQTT), le signalement d’un problème, les mises à jour depuis un miroir, et les métriques et alertes du tableau de bord. Certains ont aussi été essayés avec de vrais serveurs dans des conteneurs : Jitsi Meet, et la façon dont une salle prévient un appel Jitsi Meet qu’elle prend des notes ; CalDAV avec Radicale et Nextcloud ; MQTT avec Mosquitto et Home Assistant ; un miroir sur Forgejo ; les métriques et alertes avec Prometheus, Grafana et ntfy ; un signalement de problème envoyé à GLPI et Zammad ; les notes de réunion envoyées à Nextcloud et à un récepteur de webhook ; et les services des notes de réunion sur un ordinateur à vous. La salle a aussi rejoint de vrais appels dans des conteneurs, avec une caméra et un microphone factices : sur BigBlueButton 4.0.2 avec Greenlight 3.9, avec un modérateur dans un second navigateur ; sur Nextcloud Talk, sans personne d’autre dans l’appel ; et sur Element Call, avec son propre compte et en invitée, seule. Un vrai La Suite Meet 1.39 a répondu à une demande d’accès et à une salle d’attente comme la salle les lit, mais la salle n’y a pas encore rejoint d’appel. Teams n’a été testé que sur un simulateur. L’image de carte SD n’a jamais été démarrée sur un Raspberry Pi, aucune salle n’a participé à une vraie réunion Teams ni à un appel où de vraies personnes s’entendent, sur aucune plateforme, et aucune salle n’a pris de notes avec un vrai microphone. L’étape suivante est de confirmer chacun d’eux dans une vraie salle.",
  },
  "zoom-outside-hosts": {
    title: "Les réunions Zoom organisées par d’autres comptes, vérifiées sur une vraie réunion",
    body: "La voie d’accès est construite : votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom. Elle n’a pas encore été vérifiée sur une vraie réunion organisée par un compte extérieur.",
  },
  "ai-with-your-provider": {
    title: "Plus d’aide de l’IA dans la salle, avec le fournisseur que vous choisissez",
    body: "Les notes de réunion sont disponibles : un résumé, les décisions et les actions à mener d’une réunion tenue dans la salle, ou d’un appel sur votre propre serveur Jitsi Meet, avec le service d’IA que vous choisissez ou un modèle que vous hébergez vous-même, gardées dans la salle ou aussi envoyées par courriel à l’organisateur de la réunion. Ensuite : des sous-titres et une traduction en direct. Désactivées tant que vous ne les activez pas, et l’écran de table dit ce qui est envoyé et où avant que quiconque commence.",
  },
  "door-sign-https": {
    title: "Le HTTPS pour l’application de l’afficheur de porte",
    body: "Les pages de la salle peuvent être servies en HTTPS, et un écran de table peut être configuré pour l’utiliser. L’application de l’afficheur de porte parle encore à la salle en HTTP non chiffré.",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Rejoindre des appels sur La Suite Meet, le service de visioconférence open source que l’État français a construit pour ses agents, sur un serveur que vous hébergez ou que vous indiquez.",
  },
  "settings-in-more-languages": {
    title: "Les réglages dans d’autres langues",
    body: "L’afficheur de porte, la page du téléviseur et les écrans de tous les jours sur la table suivent la langue de la salle. « Settings » (les réglages) et les messages qu’écrit le logiciel de la salle sont encore en anglais.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Rejoindre des appels Nextcloud Talk sur votre propre serveur Nextcloud, depuis la salle.",
  },
  "element-call": {
    title: "Element Call",
    body: "Rejoindre des réunions Element Call, les appels vidéo du réseau Matrix, sur un serveur que vous gérez.",
  },
  "jitsi-own-transcripts": {
    title: "Des notes à partir de la transcription de votre serveur Jitsi",
    body: "Là où votre serveur Jitsi Meet transcrit déjà ses appels, la salle pourrait reprendre ce texte pour ses notes au lieu d’enregistrer l’appel une seconde fois.",
  },
  "signed-releases": {
    title: "Des versions signées et la liste de ce qu’elles contiennent",
    body: "Une signature pour vérifier chaque version, et une nomenclature logicielle (SBOM) qui liste chacun de ses paquets, pour celles et ceux qui auditent ce qui tourne dans leurs salles.",
  },
  "notes-to-your-tools": {
    title: "Les notes de réunion envoyées vers vos propres outils",
    body: "Aujourd’hui, les notes sont gardées dans la salle et peuvent être envoyées par courriel à l’organisateur de la réunion. Ensuite : les envoyer vers Nextcloud, La Suite Docs, Outline ou un salon de discussion de votre choix, indiqué à la table avant que quiconque commence.",
  },
  "report-a-problem": {
    title: "Signaler un problème depuis la table",
    body: "Un bouton sur la table qui ouvre un ticket dans votre outil d’assistance, comme GLPI ou Zammad, avec l’état de la salle en pièce jointe.",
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
    description: "À venir pour Croom, la salle de réunion open source sur Raspberry Pi : tests sur du vrai matériel, appels sur vos serveurs, versions signées, aide de l’IA.",
  },
};

export default { items: ITEMS, copy: COPY };
