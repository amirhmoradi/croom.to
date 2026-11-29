import type { Comparison } from "./types";

// French comparison pages (fr), a faithful translation of lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor’s own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor’s page states.
// Every claim about Croom comes from the product’s own documentation.
// Comparative advertising: this file says no more and no less than the English one.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

export const COMPARISONS_FR: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom ou Zoom Rooms : faut-il prendre une licence Zoom Rooms ou monter la salle sur un Raspberry Pi ?",
    metaTitle: "Croom ou Zoom Rooms : l’alternative open source comparée",
    description:
      "Zoom Rooms : sous licence par salle, rejoint Zoom, Teams, Meet et Webex. Croom : gratuit, sur Raspberry Pi, rejoint Zoom et Meet. Un comparatif équitable.",
    intro:
      "Zoom Rooms est le logiciel de Zoom pour les salles de réunion, vendu sous licence par salle et exécuté sur des appareils dédiés Zoom Rooms (« appliances ») ou sur un ordinateur Windows ou Mac. Croom est un logiciel gratuit et open source qui transforme un Raspberry Pi en système de salle pour Zoom et Google Meet. Ils répondent au même besoin, à des échelles très différentes.",
    verdict:
      "Si votre organisation vit sur Zoom et veut un produit commercial, avec du matériel certifié, qui atteint aussi les réunions Teams, Google Meet et Webex, Zoom Rooms est le choix le plus sûr. Croom convient à une petite équipe sous Google Workspace, à l’aise pour installer un logiciel sur un Raspberry Pi, et qui ne veut pas de licence par salle. Croom est un projet jeune, sans assistance d’un fournisseur, et les réunions Zoom organisées par d’autres comptes exigent d’abord votre propre application Meeting SDK, approuvée par Zoom.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Le logiciel de salle de Zoom, exécuté sur un appareil dédié Zoom Rooms ou sur un ordinateur Windows ou Mac, avec un contrôleur.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Une licence Zoom Rooms pour chaque salle, facturée au mois ou à l’année. Zoom propose un essai de 30 jours.",
        edge: "croom",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Un appareil dédié Zoom Rooms, un iPad, ou un ordinateur macOS ou Windows. Zoom répertorie du matériel certifié, testé avec de grands fabricants.",
      },
      {
        criterion: "Réunions Zoom",
        croom: "Rejointes par le Meeting SDK de Zoom. Les réunions de votre propre compte Zoom fonctionnent. Les réunions organisées par un autre compte exigent votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom.",
        other: "Le logiciel de salle de Zoom lui-même. Son guide d’installation cite comme prérequis une licence Zoom Rooms, un appareil pris en charge et un rôle d’administrateur.",
        edge: "other",
      },
      {
        criterion: "Réunions Google Meet",
        croom: "La salle rejoint la réunion connectée avec son propre utilisateur Google Workspace, avec micro, caméra, sous-titres, disposition, discussion et actions de l’organisateur depuis la table.",
        other: "Rejointes par le réglage d’interopérabilité de Zoom. L’article de Zoom indique que cela fonctionne avec une seule caméra, un seul micro et un seul haut-parleur, sur le premier écran uniquement.",
      },
      {
        criterion: "Réunions Microsoft Teams et Webex",
        croom: "Non prises en charge. À la place, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "L’offre Zoom Rooms mentionne la participation aux réunions Teams et Webex. L’article sur les fonctionnalités cite le SIP et le téléphone pour les deux, et le client Web pour Teams.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: "Google Agenda, avec réservation depuis les écrans de la salle. Une boîte aux lettres de salle Microsoft 365 est seulement lue, et cela n’est testé que sur un simulateur.",
        other: "Microsoft 365, Exchange, Google Agenda et Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Afficheur de porte et réservation",
        croom: "Une page d’afficheur de porte avec « Use now » (utiliser maintenant) et « Book » (réserver) sur l’afficheur lui-même, et la réservation depuis l’écran de table.",
        other: "Des écrans de planification, en nombre illimité d’après l’offre Rooms, ainsi que la réservation d’espaces de travail et un mode kiosque.",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, en HTTP non chiffré ; seul « Settings » (les réglages) est derrière un code PIN.",
        other: "Une gestion centralisée des salles dans le portail Web de Zoom, pour les administrateurs dont le rôle inclut Zoom Rooms, avec surveillance à distance, mises à jour et statistiques.",
        edge: "other",
      },
      {
        criterion: "Certification et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Un produit commercial de Zoom, avec un programme de matériel certifié.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "Les salles sont ajoutées et administrées dans le portail Web de Zoom, sous votre compte Zoom.",
      },
    ],
    chooseOther: [
      "Vos réunions sont souvent organisées par d’autres organisations sur Zoom, Teams ou Webex, et la salle doit les rejoindre à partir de l’invitation de l’agenda.",
      "Les agendas de vos salles sont dans Microsoft 365 ou Exchange. Croom ne fait que lire une boîte aux lettres de salle Microsoft 365, et n’a pas encore été essayé sur une vraie.",
      "Vous voulez du matériel certifié, un fournisseur derrière le produit et une gestion centralisée pour de nombreuses salles.",
      "Votre politique de sécurité n’autorise pas des commandes de salle servies en HTTP non chiffré, sans identification.",
      "Personne dans l’équipe ne veut installer et maintenir un logiciel sur un Raspberry Pi.",
    ],
    chooseCroom: [
      "Vous fonctionnez sous Google Workspace et vos réunions se tiennent sur Google Meet ou sur votre propre compte Zoom.",
      "Vous ne voulez ni licence par salle ni compte fournisseur pour le système de salle.",
      "Vous voulez lire et modifier le logiciel qui fait tourner votre salle. Il est sous licence Apache 2.0.",
      "Vous voulez un écran de table, un afficheur de porte et un écran de veille sur le téléviseur fournis par un seul petit système, sur du matériel que vous choisissez.",
      "Vos salles sont sur un réseau de confiance, et quelqu’un dans l’équipe aime ce genre d’installation.",
    ],
    faq: [
      {
        q: "Une salle Croom est-elle une Zoom Room ?",
        a: "Non. Croom rejoint les réunions Zoom par le Meeting SDK de Zoom. Ce n’est pas le logiciel Zoom Rooms, il n’utilise pas de licence Zoom Rooms, et il n’est pas certifié par Zoom.",
      },
      {
        q: "Croom peut-il rejoindre une réunion Zoom organisée par une autre entreprise ?",
        a: "Pas tel quel. Les réunions de votre propre compte Zoom fonctionnent. Pour les réunions organisées par un autre compte, votre organisation a besoin de sa propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom (elle peut rester non répertoriée), d’un utilisateur Zoom gratuit par salle et d’une application Server-to-Server. Cette voie n’est pas encore vérifiée sur une vraie réunion organisée à l’extérieur.",
      },
      {
        q: "Zoom Rooms demande-t-il une licence pour chaque salle ?",
        a: "Le guide d’installation de Zoom indique que, pour déployer une Zoom Room complète, votre compte doit inclure des licences Zoom Rooms ou un essai gratuit de 30 jours. Sa page produit présente l’offre comme facturée par salle, au mois ou à l’année.",
      },
      {
        q: "Zoom Rooms peut-il tourner sur un Raspberry Pi ?",
        a: "Les pages de configuration requise de Zoom recommandent Windows 11, macOS 12 ou une version ultérieure, ou des appareils dédiés sous Android pour l’ordinateur de la salle. Les pages que nous avons lues ne mentionnent pas le Raspberry Pi. Croom est conçu pour lui.",
      },
    ],
    sources: [
      { label: "Page produit et offre Zoom Rooms", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Assistance Zoom : premiers pas avec Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Assistance Zoom : configuration requise pour Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Assistance Zoom : fonctionnalités de Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Assistance Zoom : rejoindre une réunion tierce depuis une Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Assistance Zoom : interopérabilité de Zoom Rooms avec Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom ou Google Meet hardware : faut-il une licence Meet hardware pour afficher Google Meet sur le téléviseur de la salle ?",
    metaTitle: "Croom ou Google Meet hardware : un comparatif équitable",
    description:
      "Google Meet hardware : un appareil partenaire et une licence annuelle par appareil. Croom : un Raspberry Pi, sans frais. Les deux exigent Google Workspace.",
    intro:
      "Google Meet hardware (le matériel Google Meet) est le système de salle de Google : des appareils de partenaires comme Asus, Logitech, Neat et HP Poly, chacun avec une licence Meet hardware. Croom est un logiciel gratuit et open source qui affiche Google Meet et Zoom sur un téléviseur à partir d’un Raspberry Pi. Les deux s’adressent aux organisations sous Google Workspace.",
    verdict:
      "Google Meet hardware est la façon propre à Google de faire fonctionner Meet dans une salle. Il se gère depuis la console d’administration Google, et il rejoint aussi les réunions Zoom, Webex et Teams. Croom se passe de la licence par appareil et du matériel partenaire, mais c’est un projet jeune que vous installez et maintenez vous-même, sans assistance d’un fournisseur. Si vous avez plus qu’une poignée de salles, ou personne pour s’en occuper, Meet hardware convient mieux.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Des appareils de salle des partenaires matériels de Google, qui font tourner Google Meet, chacun avec une licence de Google.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Une licence Meet hardware pour chaque appareil, vendue pour une durée d’un an, en plus de l’abonnement Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Des appareils compatibles Google Meet des partenaires que Google cite : Asus, Logitech, Neat et HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Nécessaire pour Google Meet et pour la réservation : un utilisateur Google Workspace pour chaque salle, et un agenda de ressource.",
        other: "Obligatoire. Les licences sont attribuées et les appareils sont gérés dans la console d’administration Google.",
      },
      {
        criterion: "Comment la salle rejoint Google Meet",
        croom: "Connectée avec l’utilisateur Google Workspace propre à la salle, depuis un profil de navigateur persistant, après une connexion unique.",
        other: "En tant qu’appareil Meet hardware inscrit, avec un agenda qui lui est attribué dans la console d’administration.",
      },
      {
        criterion: "Réunions Zoom",
        croom: "Rejointes par le Meeting SDK de Zoom. Les réunions de votre propre compte Zoom fonctionnent. Les réunions organisées par un autre compte exigent votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom.",
        other: "Interopérabilité intégrée, activée par défaut, sans coût supplémentaire. Les sous-titres, l’envoi de messages dans la discussion et le double écran ne sont pas pris en charge dans ces appels.",
        edge: "other",
      },
      {
        criterion: "Réunions Microsoft Teams et Webex",
        croom: "Non prises en charge. À la place, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "Interopérabilité intégrée pour Webex et Teams, activée par défaut. La présentation par HDMI est indiquée comme non prise en charge dans les appels Teams.",
        edge: "other",
      },
      {
        criterion: "Agenda et réservation",
        croom: "Google Agenda. La salle réserve, annule et termine des réunions depuis ses écrans et garde une copie locale pour les moments où Google est injoignable.",
        other: "Google Agenda. Un agenda est attribué à chaque appareil, et les personnes planifient et rejoignent les réunions par Agenda.",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, en HTTP non chiffré ; seul « Settings » (les réglages) est derrière un code PIN.",
        other: "Les appareils sont inscrits, dotés d’une licence et gérés depuis la console d’administration Google.",
        edge: "other",
      },
      {
        criterion: "Certification et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Un produit commercial Google Workspace, sur des appareils des partenaires matériels cités par Google.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Vous voulez le produit de salle de Google lui-même, inscrit et géré dans la console d’administration Google.",
      "La salle doit rejoindre des réunions Teams ou Webex, ou des réunions Zoom organisées par d’autres organisations.",
      "Vous avez beaucoup de salles et voulez une seule console pour toutes.",
      "Votre politique de sécurité n’autorise pas des commandes de salle servies en HTTP non chiffré, sans identification.",
      "Vous préférez acheter un appareil fini plutôt que d’en assembler et d’en maintenir un.",
    ],
    chooseCroom: [
      "Vous avez quelques salles et ne voulez pas d’une licence annuelle pour chaque appareil.",
      "Vous voulez utiliser un Raspberry Pi, ainsi qu’une caméra et un haut-parleur de conférence USB que vous possédez déjà ou que vous pouvez choisir librement.",
      "Vous voulez que la salle réserve, annule et termine des réunions depuis un écran de table et un afficheur de porte, avec une copie locale de l’agenda.",
      "Vous vous réunissez aussi sur votre propre compte Zoom et voulez que la même salle rejoigne les deux.",
      "Vous voulez un logiciel open source sans compte fournisseur, et vous êtes prêt à vous en occuper.",
    ],
    faq: [
      {
        q: "Google Meet hardware exige-t-il une licence ?",
        a: "Oui. L’aide de Google indique qu’il faut acheter et attribuer une licence Meet hardware pour chaque appareil, que les licences sont vendues pour une durée d’un an, et qu’elles sont exigées en plus de votre abonnement Google Workspace.",
      },
      {
        q: "Meet hardware peut-il rejoindre des réunions Zoom ou Teams ?",
        a: "L’aide de Google indique que les appareils Meet hardware peuvent rejoindre les appels Webex, Zoom et Microsoft Teams sans coût supplémentaire, et que cette fonction est activée par défaut. Elle énumère des fonctions non prises en charge dans ces appels, comme les sous-titres et l’envoi de messages dans la discussion.",
      },
      {
        q: "Croom fonctionne-t-il sans Google Workspace ?",
        a: "En partie. Une salle rejoint Zoom avec les clés d’une application Zoom Meeting SDK, et elle peut lire un calendrier de salle Microsoft 365. Rejoindre Google Meet et réserver depuis les écrans de la salle demandent Google : un utilisateur Google Workspace et un agenda de ressource pour chaque salle.",
      },
      {
        q: "Croom est-il un appareil Google Meet officiel ?",
        a: "Non. Croom est un projet open source indépendant. Ce n’est pas du Meet hardware, il n’est pas certifié par Google, et il n’a ni assistance d’un fournisseur ni garantie.",
      },
    ],
    sources: [
      { label: "Google Workspace : Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Aide Google Workspace : présentation de Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Aide Google Workspace : acheter des licences Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Aide Google Workspace : questions fréquentes sur l’interopérabilité de Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Aide Google Workspace : autoriser Meet hardware à rejoindre des services de visioconférence tiers",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom ou Microsoft Teams Rooms : un système de salle open source peut-il remplacer une Teams Room ?",
    metaTitle: "Croom ou Microsoft Teams Rooms : un comparatif honnête",
    description:
      "Teams Rooms tourne sur des appareils certifiés, sous licence Basic ou Pro, et rejoint Teams, Zoom, Webex et Meet. Croom, gratuit, ne rejoint pas Teams.",
    intro:
      "Microsoft Teams Rooms est le système de salle de Microsoft pour les réunions Teams, exécuté sur des appareils Windows ou Android certifiés, avec une licence Teams Rooms. Croom est un logiciel gratuit et open source pour Raspberry Pi qui rejoint Zoom et Google Meet. La réponse courte : si vos réunions se tiennent sur Teams, Croom ne peut pas remplacer une Teams Room aujourd’hui.",
    verdict:
      "Pour une organisation sous Microsoft 365, Teams Rooms est le bon outil. Il rejoint nativement les réunions Teams, lit les calendriers de salle Exchange, et peut rejoindre en tant qu’invité des réunions Zoom, Webex et Google Meet. Croom ne rejoint pas Teams, et il ne fait que lire un calendrier de salle Microsoft 365 : il ne peut pas y réserver. Croom n’a de sens que là où l’organisation fonctionne sous Google Workspace, se réunit sur Zoom ou Meet, et accepte de maintenir elle-même un projet open source jeune.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Le logiciel de salle de Microsoft pour Teams, sur un module de calcul Windows avec une console tactile, un appareil Android ou un Surface Hub.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Chaque appareil de réunion partagé a besoin d’une licence Teams Rooms. Basic est fournie sans coût supplémentaire avec un système certifié, jusqu’à 25 salles. Pro est une licence payante par salle, payée à l’année.",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Des systèmes et périphériques Teams Rooms certifiés, des partenaires fabricants de Microsoft. Microsoft en publie la liste.",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Non prises en charge. À la place, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "Natives : participation d’un seul toucher, participation de proximité et participation par identifiant de réunion.",
        edge: "other",
      },
      {
        criterion: "Réunions Zoom",
        croom: "Rejointes par le Meeting SDK de Zoom. Les réunions de votre propre compte Zoom fonctionnent. Les réunions organisées par un autre compte exigent votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom.",
        other: "Direct Guest Join avec Basic ou Pro, jusqu’en 720p sur un seul écran, ou participation par SIP avec Pro et un forfait de numérotation SIP payant.",
      },
      {
        criterion: "Réunions Google Meet",
        croom: "La salle rejoint la réunion connectée avec son propre utilisateur Google Workspace, avec micro, caméra, sous-titres, disposition, discussion et actions de l’organisateur depuis la table.",
        other: "Direct Guest Join depuis le calendrier ou par identifiant de réunion, ou participation par SIP avec Pro et un forfait de numérotation SIP payant.",
      },
      {
        criterion: "Réunions Webex",
        croom: "Non prises en charge.",
        other: "Direct Guest Join depuis le calendrier, ou participation par SIP avec Pro et un forfait de numérotation SIP payant.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: "Google Agenda, avec réservation depuis les écrans de la salle. Une boîte aux lettres de salle Microsoft 365 est seulement lue, et cela n’est testé que sur un simulateur.",
        other: "Une boîte aux lettres de salle Exchange Online sur le compte de ressource de la salle. Exchange Server demande une configuration hybride.",
      },
      {
        criterion: "Gestion et sécurité",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, en HTTP non chiffré ; seul « Settings » (les réglages) est derrière un code PIN.",
        other: "Le centre d’administration Teams et le Pro Management Portal. Démarrage sécurisé et accès affecté (Assigned Access) avec les deux licences ; configuration à distance, statistiques et accès conditionnel avec Pro.",
        edge: "other",
      },
      {
        criterion: "Certification et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Le programme de certification des appareils Teams de Microsoft couvre la conception et les performances du matériel, y compris la sécurité et la qualité audio et vidéo.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "L’appareil se connecte à Microsoft 365 avec son compte de ressource et a besoin d’un accès réseau aux services de Microsoft.",
      },
    ],
    chooseOther: [
      "Votre organisation se réunit sur Microsoft Teams. Croom ne rejoint pas les réunions Teams.",
      "Les calendriers de vos salles sont dans Exchange ou Microsoft 365. Croom ne fait que lire une boîte aux lettres de salle Microsoft 365, et n’a pas encore été essayé sur une vraie.",
      "Vous voulez du matériel certifié et une gestion centralisée, avec l’accès conditionnel et les statistiques sur les appareils dans la licence Pro.",
      "Vous avez au plus 25 salles et la licence Basic couvre vos besoins sans coût de licence supplémentaire.",
      "La salle doit aussi rejoindre des réunions Webex, ou des réunions Zoom organisées par d’autres organisations.",
    ],
    chooseCroom: [
      "Votre organisation fonctionne sous Google Workspace et se réunit sur Google Meet ou sur votre propre compte Zoom.",
      "Les invitations Teams sont rares, et brancher pour elles un ordinateur portable à la salle par Laptop mode est acceptable.",
      "Vous voulez utiliser un Raspberry Pi, ainsi qu’une caméra et un haut-parleur de conférence USB de votre choix, sans licence de salle.",
      "Vous voulez un logiciel open source que vous pouvez lire et modifier, et vous êtes prêt à le maintenir vous-même.",
    ],
    faq: [
      {
        q: "Croom peut-il rejoindre une réunion Microsoft Teams ?",
        a: "Non. Teams n’est pas pris en charge. Pour un appel Teams, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table, et bloque l’agenda de la salle pendant ce temps.",
      },
      {
        q: "Teams Rooms Basic est-il gratuit ?",
        a: "Microsoft indique que Teams Rooms Basic fournit les fonctions de réunion essentielles sans coût supplémentaire aux organisations qui achètent un système Teams Rooms certifié, et que jusqu’à 25 licences Basic peuvent être attribuées. Au-delà, ou pour les fonctions Pro, il faut une licence Teams Rooms Pro.",
      },
      {
        q: "Une Teams Room peut-elle rejoindre des réunions Zoom ou Google Meet ?",
        a: "Oui, d’après la documentation de Microsoft. Direct Guest Join couvre Webex, Zoom et Google Meet, avec des limites comme la vidéo en 720p, un seul écran et l’absence de partage de contenu par HDMI. Une voie SIP est disponible avec la licence Pro et un forfait de numérotation SIP payant.",
      },
      {
        q: "Croom fonctionne-t-il avec les calendriers Microsoft 365 ?",
        a: "En partie. Une salle peut lire une boîte aux lettres de salle Microsoft 365 : elle affiche les réservations et rejoint celles qui ont un lien Zoom ou Google Meet. Elle ne réserve pas dans ce calendrier, et une réservation qui n’a qu’un lien Teams est affichée mais pas rejointe. Cela est testé sur un simulateur seulement, pas encore sur un vrai locataire Microsoft 365.",
      },
    ],
    sources: [
      {
        label: "Page produit Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn : licences Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn : réunions tierces sur Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn : systèmes et périphériques certifiés Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn : créer et configurer des comptes de ressource pour Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn : préparer votre environnement pour Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom ou Cisco Room Kit : une salle sur Raspberry Pi est-elle une alternative réaliste aux appareils de collaboration Cisco ?",
    metaTitle: "Croom ou Cisco Room Kit : la salle open source comparée",
    description:
      "Les appareils Cisco Room Kit, sous RoomOS, rejoignent Webex, Teams, Zoom et Google Meet. Croom, logiciel gratuit pour Raspberry Pi, rejoint Zoom et Meet.",
    intro:
      "Les appareils Cisco Room Kit sont des systèmes de salle conçus pour cet usage : un codec, une caméra et un contrôleur tactile, sous RoomOS de Cisco et gérés depuis Control Hub. Croom est un logiciel gratuit et open source qui monte une salle plus simple à partir d’un Raspberry Pi et d’une caméra USB. Ils visent des salles très différentes.",
    verdict:
      "Les appareils de Cisco sont le choix pour les grandes salles, les plateformes mixtes et les équipes informatiques qui ont besoin d’une gestion centralisée, d’une administration chiffrée et d’une garantie. Croom couvre une petite salle sous Google Workspace qui se réunit sur Zoom ou Google Meet, pour le coût des pièces et votre propre temps. Croom ne rejoint ni Webex ni Teams, n’a pas d’assistance d’un fournisseur, et c’est un projet jeune.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Matériel et logiciel ensemble : des kits avec un codec, une caméra et un contrôleur tactile Room Navigator, sous Cisco RoomOS.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Un achat de matériel. Les fiches techniques de Cisco indiquent que certaines options logicielles se commandent séparément, et le mode connecté de Zoom demande un abonnement Zoom Rooms.",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB. Développé avec la Logitech MeetUp.",
        other: "Les codecs, caméras et contrôleurs de Cisco. La fiche technique du Room Kit EQ décrit une caméra à plusieurs objectifs et une unité de calcul pour les grandes salles.",
      },
      {
        criterion: "Réunions Webex",
        croom: "Non prises en charge. À la place, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "Natives, avec un chiffrement de bout en bout pour les appels et les réunions sur Webex, mentionné dans les fiches techniques.",
        edge: "other",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Non prises en charge.",
        other: "Rejointes par WebRTC ou par l’intégration vidéo de Cisco (CVI), une fois activée dans Control Hub. Certains modèles peuvent faire tourner Microsoft Teams Rooms lui-même.",
        edge: "other",
      },
      {
        criterion: "Réunions Zoom",
        croom: "Rejointes par le Meeting SDK de Zoom. Les réunions de votre propre compte Zoom fonctionnent. Les réunions organisées par un autre compte exigent votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom.",
        other: "Quatre façons, d’après l’aide de Cisco : SIP, le Conference Room Connector de Zoom, le mode invité, ou le mode connecté avec un abonnement Zoom Rooms, sur les modèles pris en charge.",
        edge: "other",
      },
      {
        criterion: "Réunions Google Meet",
        croom: "La salle rejoint la réunion connectée avec son propre utilisateur Google Workspace, avec micro, caméra, sous-titres, disposition, discussion et actions de l’organisateur depuis la table.",
        other: "Rejointes par WebRTC, une fois activé dans Control Hub. La participation en un bouton demande le Hybrid Calendar de Cisco avec Google ou Microsoft 365.",
      },
      {
        criterion: "Agenda",
        croom: "Google Agenda, avec réservation depuis les écrans de la salle. Une boîte aux lettres de salle Microsoft 365 est seulement lue, et cela n’est testé que sur un simulateur.",
        other: "Google Agenda, Microsoft Exchange ou Office 365, par le Hybrid Calendar de Cisco.",
        edge: "other",
      },
      {
        criterion: "Où il s’enregistre",
        croom: "Nulle part. Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "Dans le cloud Webex, ou sur site auprès de Cisco Unified Communications Manager.",
      },
      {
        criterion: "Gestion et sécurité",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, en HTTP non chiffré ; seul « Settings » (les réglages) est derrière un code PIN.",
        other: "Control Hub pour le provisionnement, la surveillance et les statistiques. Administration par HTTPS et SSH, et médias chiffrés, d’après les fiches techniques.",
        edge: "other",
      },
      {
        criterion: "Garantie et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Une garantie limitée d’un an sur les kits dont nous avons lu les fiches techniques, et l’assistance Cisco (Cisco Support).",
        edge: "other",
      },
    ],
    chooseOther: [
      "Vous vous réunissez sur Webex ou Microsoft Teams. Croom ne rejoint ni l’un ni l’autre.",
      "Vous équipez une grande salle et voulez des caméras, un système audio et un contrôleur conçus comme un seul système.",
      "L’informatique exige une administration chiffrée et une gestion centralisée de chaque salle.",
      "Il vous faut une garantie et l’organisation d’assistance d’un fournisseur derrière la salle.",
      "Vous voulez pouvoir enregistrer les appareils sur site plutôt que dans un cloud.",
    ],
    chooseCroom: [
      "Vous avez une petite salle et un petit budget, et un Raspberry Pi avec une caméra et un haut-parleur de conférence USB suffit.",
      "Votre organisation fonctionne sous Google Workspace et se réunit sur Google Meet ou sur votre propre compte Zoom.",
      "Vous voulez un logiciel open source sans frais de licence et sans compte fournisseur.",
      "Vos salles sont sur un réseau de confiance, et quelqu’un dans l’équipe peut installer et maintenir le système.",
    ],
    faq: [
      {
        q: "Croom peut-il rejoindre des réunions Webex ?",
        a: "Non. Webex n’est pas pris en charge. Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table, pour que quelqu’un puisse mener l’appel Webex depuis son propre ordinateur.",
      },
      {
        q: "Les appareils Cisco Room Kit ont-ils besoin du cloud Webex ?",
        a: "Pas nécessairement. La fiche technique du Cisco Room Kit EQ indique que l’appareil peut s’enregistrer sur site ou dans le cloud Webex, et mentionne l’enregistrement natif sur Cisco Unified Communications Manager.",
      },
      {
        q: "Un appareil de salle Cisco peut-il rejoindre des réunions Zoom et Google Meet ?",
        a: "Oui, d’après les pages d’aide de Cisco. Google Meet est rejoint par WebRTC une fois activé dans Control Hub. Zoom peut être rejoint par SIP, par le Conference Room Connector de Zoom, ou en mode invité ou connecté sur les modèles pris en charge.",
      },
      {
        q: "Une salle Croom est-elle aussi sûre qu’un appareil Cisco ?",
        a: "Non. Les fiches techniques de Cisco mentionnent l’administration par HTTPS et SSH et les médias chiffrés. Les pages des salles Croom sont ouvertes sur le réseau local en HTTP non chiffré, seul « Settings » (les réglages) étant derrière un code PIN : toute personne capable de joindre l’appareil peut donc piloter une réunion. Placez les salles Croom sur un réseau de confiance.",
      },
    ],
    sources: [
      {
        label: "Cisco : terminaux de collaboration",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Fiche technique Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Fiche technique Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Aide Webex : activer WebRTC et CVI pour rejoindre une réunion Microsoft Teams depuis les séries Board, Desk et Room",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Aide Webex : activer WebRTC pour rejoindre des réunions Google Meet sur les séries Board, Desk et Room",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Aide Webex : activer les réunions Zoom sur les séries Board, Desk et Room",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Aide Webex : présentation de Zoom Rooms sur les appareils Cisco",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Aide Webex : appareils de collaboration vidéo Cisco avec Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Aide Webex : ajouter des appareils et services partagés à un espace de travail",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom ou Neat : faut-il acheter une Neat Bar ou monter la salle soi-même ?",
    metaTitle: "Croom ou Neat Bar : acheter un appareil ou monter la salle ?",
    description:
      "Les appareils Neat font tourner Zoom Rooms, Teams Rooms ou Google Meet avec la licence de la plateforme. Croom est un logiciel gratuit pour Raspberry Pi.",
    intro:
      "Neat fabrique des appareils de salle de réunion, comme la Neat Bar, certifiés pour Zoom, Microsoft Teams et Google Meet. Croom est un logiciel gratuit et open source qui monte une salle à partir d’un Raspberry Pi et d’une caméra USB de votre choix. L’un est un appareil fini ; l’autre est un projet que vous menez vous-même.",
    verdict:
      "Un appareil Neat est la voie la plus simple si vous voulez un produit fini, avec une garantie, qui fait tourner le logiciel de salle de votre plateforme, Microsoft Teams compris. Croom n’a pas de frais de licence et vous laisse choisir chaque pièce, mais c’est vous qui l’assemblez et le maintenez, et il ne rejoint que Zoom et Google Meet. Croom est un projet jeune, sans assistance d’un fournisseur : il convient donc aux équipes qui aiment bricoler, pas à celles qui veulent oublier que la salle existe.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Du matériel : des barres vidéo, des tableaux et des contrôleurs tactiles qui font tourner le logiciel de salle d’une plateforme de réunion.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Un achat de matériel, plus la licence de la plateforme : une licence Zoom Rooms, Teams Rooms Basic ou Pro, ou une licence Google Meet hardware. Neat Open ne demande aucun abonnement payant.",
      },
      {
        criterion: "Matériel",
        croom: "Des pièces que vous choisissez : un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Les appareils de Neat. La Neat Bar est décrite comme un appareil de salle de réunion pour les espaces petits à moyens.",
      },
      {
        criterion: "Plateformes de réunion",
        croom: "Zoom et Google Meet.",
        other: "Certifiés pour Google Meet, Microsoft Teams et Zoom, plus Neat Open pour un usage sans plateforme vidéo unique.",
        edge: "other",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Non prises en charge. À la place, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "La page de la Neat Bar mentionne Microsoft Teams Rooms sur Android comme plateforme native.",
        edge: "other",
      },
      {
        criterion: "Utiliser son propre ordinateur portable",
        croom: "Laptop mode, par un commutateur USB et un relais sur l’appareil de la salle. Il bloque l’agenda de la salle pendant ce temps.",
        other: "Un mode BYOD par USB, et Neat Open, qui permet de mener la réunion depuis un ordinateur portable avec la caméra et l’audio de l’appareil.",
      },
      {
        criterion: "Contrôleur de table et écran de porte",
        croom: "Un écran de table et un afficheur de porte servis par l’appareil de la salle, sur un second Pi, une tablette ou un panneau mural.",
        other: "Neat Pad, un contrôleur tactile dédié qui sert aussi d’écran de disponibilité de la salle.",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, en HTTP non chiffré ; seul « Settings » (les réglages) est derrière un code PIN.",
        other: "Neat Pulse, un service de gestion dans le cloud : mises à jour automatiques, contrôle à distance et journaux d’audit dans l’offre gratuite Starter ; authentification unique (SSO) et accès à l’API dans les offres payantes.",
        edge: "other",
      },
      {
        criterion: "Garantie et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "La page de la Neat Bar mentionne une garantie d’un an à l’achat. Les offres payantes Neat Pulse ajoutent une assistance prioritaire et, avec Pro, une extension de garantie et le remplacement anticipé du matériel.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "Neat Open se configure par Neat Pulse. Les appareils Zoom, Teams et Google Meet utilisent la licence et les outils d’administration de la plateforme concernée.",
      },
    ],
    chooseOther: [
      "Vous voulez un appareil fini avec une garantie plutôt qu’un kit de pièces.",
      "Votre organisation se réunit sur Microsoft Teams et veut un appareil Teams Rooms.",
      "Vous voulez le logiciel de salle certifié de votre plateforme, avec ses outils d’administration.",
      "Vous voulez une gestion dans le cloud avec des journaux d’audit, et l’authentification unique dans une offre payante.",
      "Personne dans l’équipe n’a le temps d’assembler, d’installer et de maintenir un système de salle.",
    ],
    chooseCroom: [
      "Vous voulez choisir et réutiliser vos propres pièces : un Raspberry Pi, une caméra et un haut-parleur de conférence USB, le téléviseur déjà au mur.",
      "Vous ne voulez de licence de salle d’aucune plateforme, ni de compte fournisseur pour le système de salle.",
      "Votre organisation fonctionne sous Google Workspace et se réunit sur Google Meet ou sur votre propre compte Zoom.",
      "Vous voulez un logiciel open source que vous pouvez lire et modifier.",
      "Vos salles sont sur un réseau de confiance, et vous acceptez un projet jeune sans assistance d’un fournisseur.",
    ],
    faq: [
      {
        q: "Une Neat Bar demande-t-elle un abonnement ?",
        a: "Les pages de Neat indiquent que ses appareils exigent une licence de la plateforme de réunion, achetée séparément auprès de Zoom ou de Microsoft, ou une licence Google Meet hardware pour Google Meet. Neat Pulse Starter est gratuit, et Neat indique que Neat Open ne demande aucun abonnement payant.",
      },
      {
        q: "Croom est-il certifié pour Zoom ou Google Meet ?",
        a: "Non. Croom est un projet open source indépendant. Il rejoint Zoom par le Meeting SDK de Zoom et Google Meet en tant qu’utilisateur Google Workspace connecté, sans aucune certification de l’une ou l’autre entreprise.",
      },
      {
        q: "Comment installe-t-on Croom ?",
        a: "Depuis un terminal sur l’ordinateur de la salle : une commande, puis un redémarrage. Le téléviseur affiche alors l’adresse de la page de la salle, et le reste se fait depuis un téléphone ou l’écran de table, derrière un code PIN. Si un terminal ne vous est pas familier, un appareil fini est la meilleure voie.",
      },
      {
        q: "Croom peut-il rejoindre des réunions Microsoft Teams comme un appareil Neat sous Teams Rooms ?",
        a: "Non. Croom ne prend pas en charge Teams. Pour ces appels, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
      },
    ],
    sources: [
      { label: "Neat : page d’accueil et gamme d’appareils", url: "https://neat.no/" },
      { label: "Page produit Neat Bar", url: "https://neat.no/bar/" },
      { label: "Offres Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "Guide des licences Neat pour les plateformes dédiées",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat pour Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Assistance Neat : présentation de Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-29",
  },
];
