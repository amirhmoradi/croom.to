import type { Comparison } from "./types";

// French comparison pages (fr), a faithful translation of lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor’s own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor’s page states.
// Every claim about Croom comes from the product’s own documentation.
// Comparative advertising: this file says no more and no less than the English one.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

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
        croom: "Webex : non prises en charge. Teams : rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités ; testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "L’offre Zoom Rooms mentionne la participation aux réunions Teams et Webex. L’article sur les fonctionnalités cite le SIP et le téléphone pour les deux, et le client Web pour Teams.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: "Google Agenda ou une boîte aux lettres de salle Microsoft 365, avec réservation depuis les écrans de la salle. La voie Microsoft 365 n’est testée que sur un simulateur.",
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
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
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
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle).",
        other: "Les salles sont ajoutées et administrées dans le portail Web de Zoom, sous votre compte Zoom.",
      },
    ],
    chooseOther: [
      "Vos réunions sont souvent organisées par d’autres organisations sur Zoom, Teams ou Webex, et la salle doit les rejoindre à partir de l’invitation de l’agenda.",
      "Les agendas de vos salles sont dans Microsoft 365 ou Exchange. Croom lit une boîte aux lettres de salle Microsoft 365 et y réserve, mais n’a pas encore été essayé sur une vraie.",
      "Vous voulez du matériel certifié, un fournisseur derrière le produit et une gestion centralisée pour de nombreuses salles.",
      "Votre politique de sécurité n’autorise pas des commandes de salle servies sans identification, ou exige des certificats d’une autorité gérée par votre organisation.",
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
        croom: "Webex : non prises en charge. Teams : rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités ; testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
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
      "Votre politique de sécurité n’autorise pas des commandes de salle servies sans identification, ou exige des certificats d’une autorité gérée par votre organisation.",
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
        a: "En partie. Une salle rejoint Zoom avec les clés d’une application Zoom Meeting SDK, et elle peut lire un calendrier de salle Microsoft 365 et y réserver, même si cela n’est testé que sur un simulateur. Elle rejoint aussi Jitsi Meet sur un serveur que vous indiquez, ce qui ne demande aucun compte Google (cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle). Rejoindre Google Meet demande Google : un utilisateur Google Workspace pour chaque salle.",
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
      "Teams Rooms tourne sur des appareils certifiés, sous licence, et rejoint Teams, Zoom, Webex et Meet. Croom, gratuit : Teams testé sur simulateur seulement.",
    intro:
      "Microsoft Teams Rooms est le système de salle de Microsoft pour les réunions Teams, exécuté sur des appareils Windows ou Android certifiés, avec une licence Teams Rooms. Croom est un logiciel gratuit et open source pour Raspberry Pi qui rejoint Zoom et Google Meet. La réponse courte : si vos réunions se tiennent sur Teams, Croom ne peut pas remplacer une Teams Room aujourd’hui.",
    verdict:
      "Pour une organisation sous Microsoft 365, Teams Rooms est le bon outil. Il rejoint nativement les réunions Teams, lit les calendriers de salle Exchange, et peut rejoindre en tant qu’invité des réunions Zoom, Webex et Google Meet. Croom ne rejoint Teams qu’en tant que participant externe via Azure Communication Services, jamais encore dans une vraie réunion, et son calendrier Microsoft 365, la lecture d’une boîte aux lettres de salle et la réservation dans celle-ci, n’a pas encore été essayé sur un vrai locataire Microsoft 365. Croom n’a de sens que là où l’organisation fonctionne sous Google Workspace, se réunit sur Zoom ou Meet, et accepte de maintenir elle-même un projet open source jeune.",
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
        croom: "Rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités. Testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
        croom: "Google Agenda ou une boîte aux lettres de salle Microsoft 365, avec réservation depuis les écrans de la salle. La voie Microsoft 365 n’est testée que sur un simulateur.",
        other: "Une boîte aux lettres de salle Exchange Online sur le compte de ressource de la salle. Exchange Server demande une configuration hybride.",
      },
      {
        criterion: "Gestion et sécurité",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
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
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle).",
        other: "L’appareil se connecte à Microsoft 365 avec son compte de ressource et a besoin d’un accès réseau aux services de Microsoft.",
      },
    ],
    chooseOther: [
      "Votre organisation se réunit sur Microsoft Teams. Croom ne rejoint les réunions Teams qu’en tant que participant externe, via un service que vous mettez en place, et n’a jamais été essayé dans une vraie réunion.",
      "Les calendriers de vos salles sont dans Exchange ou Microsoft 365. Croom lit une boîte aux lettres de salle Microsoft 365 et y réserve, mais n’a pas encore été essayé sur une vraie.",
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
        a: "Seulement via Azure Communication Services, que votre organisation met en place et paie : la salle rejoint alors la réunion en tant que participant externe, quand l’organisation de la réunion laisse entrer les invités. Cela est testé sur un simulateur et n’a jamais été essayé dans une vraie réunion Teams. Sinon, pour ces appels, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table, et bloque l’agenda de la salle pendant ce temps.",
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
        a: "En partie. Une salle peut lire une boîte aux lettres de salle Microsoft 365 : elle affiche les réservations et rejoint celles qui ont un lien Zoom ou Google Meet. Elle réserve dans ce calendrier depuis ses propres écrans quand elle est autorisée à écrire dans la boîte aux lettres. Une réservation qui n’a qu’un lien Teams est rejointe quand la salle rejoint Teams, et sinon affichée mais pas rejointe. Cela est testé sur un simulateur seulement, pas encore sur un vrai locataire Microsoft 365.",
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
      "Les appareils de Cisco sont le choix pour les grandes salles, les plateformes mixtes et les équipes informatiques qui ont besoin d’une gestion centralisée, d’une administration chiffrée et d’une garantie. Croom couvre une petite salle sous Google Workspace qui se réunit sur Zoom ou Google Meet, pour le coût des pièces et votre propre temps. Croom ne rejoint pas Webex, ne rejoint Teams que via un service que vous mettez en place et ne l’a jamais essayé dans une vraie réunion, n’a pas d’assistance d’un fournisseur, et c’est un projet jeune.",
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
        croom: "Rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités. Testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
        croom: "Google Agenda ou une boîte aux lettres de salle Microsoft 365, avec réservation depuis les écrans de la salle. La voie Microsoft 365 n’est testée que sur un simulateur.",
        other: "Google Agenda, Microsoft Exchange ou Office 365, par le Hybrid Calendar de Cisco.",
        edge: "other",
      },
      {
        criterion: "Où il s’enregistre",
        croom: "Nulle part. Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle).",
        other: "Dans le cloud Webex, ou sur site auprès de Cisco Unified Communications Manager.",
      },
      {
        criterion: "Gestion et sécurité",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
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
      "Vous vous réunissez sur Webex ou Microsoft Teams. Croom ne rejoint pas Webex, et son accès à Teams n’a jamais été essayé dans une vraie réunion.",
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
        a: "Non. Les fiches techniques de Cisco mentionnent l’administration par HTTPS et SSH et les médias chiffrés. Les pages des salles Croom sont ouvertes sur le réseau local sans identification, seul « Settings » (les réglages) étant derrière un code PIN : toute personne capable de joindre l’appareil peut donc piloter une réunion. Croom les sert aussi en HTTPS, avec un certificat de l’autorité propre à la salle, à laquelle chaque écran doit être amené à faire confiance, et cela n’a pas été essayé sur de vrais appareils. Placez les salles Croom sur un réseau de confiance.",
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
      "Un appareil Neat est la voie la plus simple si vous voulez un produit fini, avec une garantie, qui fait tourner le logiciel de salle de votre plateforme, Microsoft Teams compris. Croom n’a pas de frais de licence et vous laisse choisir chaque pièce, mais c’est vous qui l’assemblez et le maintenez, et il ne rejoint que Zoom, Google Meet, Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Teams via un service que vous mettez en place (testé sur un simulateur seulement). Croom est un projet jeune, sans assistance d’un fournisseur : il convient donc aux équipes qui aiment bricoler, pas à celles qui veulent oublier que la salle existe.",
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
        croom: "Zoom, Google Meet, et Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Microsoft Teams via Azure Communication Services, que vous mettez en place (testé sur un simulateur seulement).",
        other: "Certifiés pour Google Meet, Microsoft Teams et Zoom, plus Neat Open pour un usage sans plateforme vidéo unique.",
        edge: "other",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités. Testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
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
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un.",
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
        a: "Seulement via Azure Communication Services, que votre organisation met en place et paie : la salle rejoint alors la réunion en tant que participant externe, quand l’organisation de la réunion laisse entrer les invités. Cela est testé sur un simulateur et n’a jamais été essayé dans une vraie réunion Teams. Sinon, pour ces appels, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom ou Logitech Rally Bar : faut-il acheter une barre vidéo ou monter la salle sur un Raspberry Pi ?",
    metaTitle: "Croom ou Logitech Rally Bar : barre vidéo ou Raspberry Pi ?",
    description:
      "Les barres vidéo Logitech Rally Bar sont certifiées pour Microsoft Teams, Zoom et Google Meet. Croom, logiciel gratuit pour Raspberry Pi, rejoint Zoom et Meet.",
    intro:
      "La gamme Rally Bar de Logitech réunit des barres vidéo tout-en-un : la Rally Bar Huddle pour les espaces de réunion informels (huddle rooms) et les petites salles, la Rally Bar et la Rally Bar 2 pour les salles moyennes à grandes. Logitech présente CollabOS comme le système d’exploitation qui unifie ses appareils. Croom est un logiciel gratuit et open source qui monte une salle à partir d’un Raspberry Pi, d’une caméra et d’un haut-parleur de conférence USB de votre choix.",
    verdict:
      "Une Rally Bar est la voie la plus simple si vous voulez un seul appareil fini, avec caméra, micros et haut-parleurs intégrés, certifié pour Microsoft Teams, Zoom et Google Meet, et fourni avec une garantie de deux ans et une gestion dans le cloud. Croom n’a pas de frais de licence et tourne sur des pièces que vous choisissez, mais c’est vous qui l’installez et le maintenez, et il ne rejoint que Zoom, Google Meet, Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Teams via un service que vous mettez en place (testé sur un simulateur seulement). Croom est un projet jeune, sans assistance d’un fournisseur : il convient donc aux équipes qui aiment bricoler, pas à celles qui veulent oublier que la salle existe.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Du matériel : des barres vidéo tout-en-un avec caméra, micros et haut-parleurs. Logitech présente CollabOS comme le système d’exploitation qui unifie ses appareils.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Un achat de matériel. Logitech indique qu’une licence de la plateforme est exigée quand la Rally Bar Huddle est configurée avec Microsoft Teams Rooms, Zoom Rooms ou Google Meet, et aucune en mode BYOD.",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB. Développé avec la Logitech MeetUp.",
        other: "Les barres de Logitech : la Rally Bar Huddle pour les espaces de réunion informels et les petites salles, la Rally Bar et la Rally Bar 2 pour les salles moyennes à grandes.",
      },
      {
        criterion: "Plateformes de réunion",
        croom: "Zoom, Google Meet, et Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Microsoft Teams via Azure Communication Services, que vous mettez en place (testé sur un simulateur seulement).",
        other: "La page de la Rally Bar 2 indique qu’elle est certifiée pour une utilisation avec Microsoft Teams, Zoom et Google Meet.",
        edge: "other",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités. Testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "La page de la Rally Bar 2 cite Microsoft Teams Rooms parmi ses plateformes. La barre se configure comme un système de salle fondé sur un PC ou sur Android.",
        edge: "other",
      },
      {
        criterion: "Utiliser son propre ordinateur portable",
        croom: "Laptop mode, par un commutateur USB et un relais sur l’appareil de la salle. Il bloque l’agenda de la salle pendant ce temps.",
        other: "Un mode BYOD sur la Rally Bar 2. La Rally Bar Huddle se branche sur un PC de salle ou sur un ordinateur portable, dont elle devient la caméra, le micro et le haut-parleur.",
      },
      {
        criterion: "Contrôleur de table et écran de porte",
        croom: "Un écran de table et un afficheur de porte servis par l’appareil de la salle, sur un second Pi, une tablette ou un panneau mural.",
        other: "Tap IP, un contrôleur tactile, et Tap Scheduler, un panneau de planification dont les LED de couleur indiquent de loin si la salle est disponible.",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
        other: "Logitech Sync, une plateforme dans le cloud. La surveillance, les réglages et les mises à jour font partie de l’offre incluse dans l’achat ; l’accès à distance à l’écran de l’appareil et les alertes par e-mail demandent une offre de service payante.",
        edge: "other",
      },
      {
        criterion: "Garantie et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Une garantie standard de deux ans et une assistance aux heures ouvrables. L’offre de service Select, payée par salle et par an, ajoute une assistance 24 heures sur 24 et 7 jours sur 7 et, quand c’est possible, un remplacement le jour ouvré suivant.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un.",
        other: "Les appareils se gèrent depuis Logitech Sync, une plateforme dans le cloud. Logitech indique qu’une Rally Bar Huddle configurée avec Teams Rooms, Zoom Rooms ou Google Meet a aussi besoin de la licence de cette plateforme.",
      },
    ],
    chooseOther: [
      "Vous voulez un seul appareil fini, avec caméra, micros et haut-parleurs intégrés, plutôt qu’un kit de pièces.",
      "Votre organisation se réunit sur Microsoft Teams et veut un appareil Teams Rooms.",
      "Vous voulez le logiciel de salle certifié de votre plateforme, sur du matériel garanti deux ans.",
      "Vous voulez une gestion dans le cloud, et une offre de service payante avec une assistance à toute heure.",
      "Votre politique de sécurité n’autorise pas des commandes de salle servies sans identification, ou exige des certificats d’une autorité gérée par votre organisation.",
    ],
    chooseCroom: [
      "Vous possédez déjà une caméra et un haut-parleur de conférence USB, comme une Logitech MeetUp, et vous voulez placer un Raspberry Pi derrière.",
      "Vous ne voulez de licence de salle d’aucune plateforme, ni de compte fournisseur pour le système de salle.",
      "Votre organisation fonctionne sous Google Workspace et se réunit sur Google Meet ou sur votre propre compte Zoom.",
      "Vous voulez un logiciel open source que vous pouvez lire et modifier.",
      "Vos salles sont sur un réseau de confiance, et vous acceptez un projet jeune sans assistance d’un fournisseur.",
    ],
    faq: [
      {
        q: "Une Logitech Rally Bar demande-t-elle une licence ?",
        a: "La page de la Rally Bar Huddle de Logitech indique qu’une licence de la plateforme est exigée quand la barre est configurée avec un service de visioconférence tiers, comme Microsoft Teams Rooms, Zoom Rooms ou Google Meet, et qu’aucune licence supplémentaire n’est exigée en mode BYOD. L’offre de base de Logitech Sync est incluse dans l’achat.",
      },
      {
        q: "Croom peut-il utiliser une caméra Logitech ?",
        a: "Oui, par USB. Croom est développé avec la Logitech MeetUp, et toute caméra USB et tout haut-parleur de conférence USB permettent de rejoindre les réunions. Croom ne tourne pas sur une Rally Bar : il tourne sur un Raspberry Pi ou un PC placé à côté de la caméra. Une Rally Bar utilisée comme caméra USB n’a pas été essayée avec Croom.",
      },
      {
        q: "Qu’est-ce que CollabOS ?",
        a: "Logitech présente CollabOS comme le système d’exploitation qui unifie ses appareils. Sa page indique que CollabOS unifie la vidéo, l’audio, les panneaux tactiles et les capteurs, et nomme son cadrage RightSight 2 et sa réduction du bruit RightSound 2. Croom n’a rien d’équivalent : la caméra se cadre avec des préréglages depuis l’écran de table, et son cadrage automatique n’est testé que sur des simulateurs.",
      },
      {
        q: "Croom peut-il rejoindre des réunions Microsoft Teams comme une Rally Bar sous Teams Rooms ?",
        a: "Seulement via Azure Communication Services, que votre organisation met en place et paie : la salle rejoint alors la réunion en tant que participant externe, quand l’organisation de la réunion laisse entrer les invités. Cela est testé sur un simulateur et n’a jamais été essayé dans une vraie réunion Teams. Sinon, pour ces appels, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom ou Poly Studio X : une salle sur Raspberry Pi est-elle une alternative valable aux barres vidéo de HP ?",
    metaTitle: "Croom ou Poly Studio X : la salle open source comparée",
    description:
      "Les barres vidéo HP Poly Studio X intègrent les applications Teams, Zoom et Google Meet, avec la licence du fournisseur. Croom, gratuit, rejoint Zoom et Meet.",
    intro:
      "Poly Studio X est la gamme de barres vidéo tout-en-un de HP : la Studio X32 pour les petites salles, la X52 pour les salles moyennes et la X72 pour les grandes salles, chacune avec caméra, micros, haut-parleurs et applications vidéo intégrés. Croom est un logiciel gratuit et open source qui monte une salle à partir d’un Raspberry Pi, d’une caméra et d’un haut-parleur de conférence USB de votre choix.",
    verdict:
      "Une barre Poly Studio X est le meilleur choix si vous voulez un appareil fini, certifié pour Microsoft Teams, Zoom et Google Meet, avec une gestion dans le cloud et les offres d’assistance d’un fournisseur derrière lui. Croom n’a pas de frais de licence et tourne sur des pièces que vous choisissez, mais c’est vous qui l’installez et le maintenez, et il ne rejoint que Zoom, Google Meet, Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Teams via un service que vous mettez en place (testé sur un simulateur seulement). Croom est un projet jeune, sans assistance d’un fournisseur, et les réunions Zoom organisées par d’autres comptes exigent d’abord votre propre application Meeting SDK, approuvée par Zoom.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Du matériel : des barres vidéo tout-en-un de HP, sous le nom Poly, avec caméra, micros, haut-parleurs et applications vidéo intégrés.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Un achat de matériel. Le guide de HP indique qu’un mode fournisseur, comme Teams Rooms, Zoom Rooms ou Google Meet, demande un compte et une licence conformes aux exigences de ce fournisseur.",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Les barres de HP : la Studio X32 pour les espaces de réunion informels ou les petites salles, la X52 pour les salles moyennes et la X72 pour les grandes salles, avec un contrôleur tactile TC8 ou TC10.",
      },
      {
        criterion: "Plateformes de réunion",
        croom: "Zoom, Google Meet, et Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Microsoft Teams via Azure Communication Services, que vous mettez en place (testé sur un simulateur seulement).",
        other: "La page de chaque barre la présente comme certifiée pour Microsoft Teams, Zoom et Google Meet. Le guide de HP cite aussi Dialpad, GoToRoom, RingCentral Rooms et Tencent, pas tous sur chaque système.",
        edge: "other",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités. Testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "Microsoft Teams Rooms est l’un des modes fournisseur du guide de HP.",
        edge: "other",
      },
      {
        criterion: "Appels SIP et H.323",
        croom: "Non pris en charge.",
        other: "Poly Video Mode, le mode par défaut, offre une visioconférence fondée sur des standards, en SIP et en H.323.",
        edge: "other",
      },
      {
        criterion: "Utiliser son propre ordinateur portable",
        croom: "Laptop mode, par un commutateur USB et un relais sur l’appareil de la salle. Il bloque l’agenda de la salle pendant ce temps.",
        other: "Poly Device Mode : un ordinateur portable branché en USB utilise la barre comme caméra, micro et haut-parleur externes.",
      },
      {
        criterion: "Contrôleur de table et écran de porte",
        croom: "Un écran de table et un afficheur de porte servis par l’appareil de la salle, sur un second Pi, une tablette ou un panneau mural.",
        other: "Le contrôleur tactile TC10. Associé à un système vidéo, il commande la salle ; seul, à l’extérieur d’une salle, il fait tourner Zoom Rooms Scheduler ou un panneau Microsoft Teams.",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
        other: "HP Poly Lens, un service dans le cloud : inventaire, surveillance, dépannage et mises à jour logicielles des appareils HP Poly depuis un seul endroit, avec authentification unique.",
        edge: "other",
      },
      {
        criterion: "Garantie et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "HP vend l’assistance HP Poly+, avec une assistance technique 24 heures sur 24 et 7 jours sur 7 et le remplacement anticipé du matériel. Les pages que nous avons lues n’indiquent aucune durée de garantie.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un.",
        other: "Les systèmes s’enregistrent auprès de HP Poly Lens, dans le cloud. Pour Google Meet, le guide de HP fait enregistrer le système dans le portail d’administration Google Workspace.",
      },
    ],
    chooseOther: [
      "Vous voulez un appareil fini, une barre vidéo dimensionnée pour la salle, plutôt qu’un kit de pièces.",
      "Votre organisation se réunit sur Microsoft Teams, ou la salle doit passer des appels SIP ou H.323.",
      "Vous voulez le logiciel de salle certifié de votre plateforme, avec ses outils d’administration.",
      "Vous voulez une gestion dans le cloud de chaque appareil, et l’offre d’assistance d’un fournisseur, avec remplacement du matériel.",
      "Personne dans l’équipe n’a le temps d’assembler, d’installer et de maintenir un système de salle.",
    ],
    chooseCroom: [
      "Vous avez une petite salle, et un Raspberry Pi avec une caméra et un haut-parleur de conférence USB suffit.",
      "Votre organisation fonctionne sous Google Workspace et se réunit sur Google Meet ou sur votre propre compte Zoom.",
      "Vous ne voulez de licence de salle d’aucune plateforme, ni de compte fournisseur pour le système de salle.",
      "Vous voulez un logiciel open source que vous pouvez lire et modifier, et vous êtes prêt à le maintenir vous-même.",
    ],
    faq: [
      {
        q: "Une Poly Studio X demande-t-elle une licence ?",
        a: "Le guide Poly Partner Mode de HP indique que, pour utiliser le système dans le mode d’un fournisseur tiers, comme Teams Rooms, Zoom Rooms ou Google Meet, il faut un compte et une licence conformes aux exigences de ce fournisseur. Pour Google Meet, il indique qu’il faut un compte Google Workspace avec des licences Google Meet. Par défaut, le système est réglé sur Poly Video Mode.",
      },
      {
        q: "Une Poly Studio X peut-elle rejoindre Zoom, Teams et Google Meet ?",
        a: "La page de chaque Studio X présente la barre comme certifiée pour Microsoft Teams, Zoom et Google Meet, et celle de la Studio X32 indique que les applications vidéo cloud sont intégrées, sans PC ni passerelle séparée. Le guide de HP décrit le choix d’un fournisseur à la configuration, et son changement plus tard dans l’interface Web du système, après quoi le système redémarre.",
      },
      {
        q: "Croom est-il certifié pour Zoom ou Google Meet ?",
        a: "Non. Croom est un projet open source indépendant. Il rejoint Zoom par le Meeting SDK de Zoom et Google Meet en tant qu’utilisateur Google Workspace connecté, sans aucune certification de l’une ou l’autre entreprise.",
      },
      {
        q: "Croom peut-il passer des appels SIP ou H.323 ?",
        a: "Non. Croom ne rejoint que les réunions Zoom et Google Meet, et Jitsi Meet sur un serveur que vous indiquez (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle), et Microsoft Teams via Azure Communication Services, que vous mettez en place (testé sur un simulateur seulement). Pour tout autre appel, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table, dans les salles équipées de son commutateur USB.",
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
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom ou Yealink MeetingBar : une barre certifiée Teams ou Zoom, ou une salle open source que vous montez vous-même ?",
    metaTitle: "Croom ou Yealink MeetingBar : un comparatif équitable",
    description:
      "Les barres vidéo Yealink MeetingBar, sous Android, sont certifiées pour Microsoft Teams et Zoom. Croom, logiciel gratuit pour Raspberry Pi : Zoom et Meet.",
    intro:
      "La MeetingBar de Yealink est une gamme de barres vidéo tout-en-un fondées sur Android : la MeetingBar A40 pour les petites salles et l’A50 pour les salles moyennes à grandes, vendues comme appareils Microsoft Teams Rooms sur Android, l’A40 étant aussi vendue comme appareil dédié Zoom Rooms. Croom est un logiciel gratuit et open source qui monte une salle à partir d’un Raspberry Pi, d’une caméra et d’un haut-parleur de conférence USB de votre choix.",
    verdict:
      "Une MeetingBar est le meilleur choix si votre organisation se réunit sur Microsoft Teams, ou veut un appareil Zoom Rooms fini et certifié, avec une garantie matérielle de deux ans. Croom convient à une petite équipe sous Google Workspace qui se réunit sur Google Meet ou sur son propre compte Zoom : les pages de la MeetingBar que nous avons lues citent Microsoft Teams et Zoom comme plateformes, et ne mentionnent pas Google Meet. Croom est un projet jeune, sans assistance d’un fournisseur, et c’est vous qui l’installez et le maintenez.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi ou un PC derrière le téléviseur.",
        other: "Du matériel : des barres vidéo tout-en-un fondées sur Android 13, vendues comme appareils Microsoft Teams Rooms sur Android ou comme appareils dédiés Zoom Rooms.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Un achat de matériel. Le guide pratique de Yealink indique que Zoom Rooms et Microsoft Teams Rooms exigent tous deux des licences de leur plateforme respective.",
      },
      {
        criterion: "Matériel",
        croom: "Un Raspberry Pi 4 (4 Go) ou un Pi 5, ou un PC, dont l’installation est vérifiée dans des conteneurs seulement. N’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Les barres de Yealink : la MeetingBar A40 pour les petites salles et l’A50 pour les salles moyennes à grandes, avec la console tactile CTP25.",
      },
      {
        criterion: "Réunions Microsoft Teams",
        croom: "Rejointes en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie, quand l’organisation de la réunion laisse entrer les invités. Testé sur un simulateur, jamais dans une vraie réunion Teams. Pour le reste, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
        other: "L’A40 et l’A50 sont vendues comme appareils Microsoft Teams Rooms sur Android. Yealink indique que l’A40 et sa console CTP25 sont certifiées pour Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Réunions Zoom",
        croom: "Rejointes par le Meeting SDK de Zoom. Les réunions de votre propre compte Zoom fonctionnent. Les réunions organisées par un autre compte exigent votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom.",
        other: "La MeetingBar A40 est aussi vendue comme appareil dédié Zoom Rooms, et Yealink indique qu’elle est certifiée pour Zoom.",
        edge: "other",
      },
      {
        criterion: "Réunions Google Meet",
        croom: "La salle rejoint la réunion connectée avec son propre utilisateur Google Workspace, avec micro, caméra, sous-titres, disposition, discussion et actions de l’organisateur depuis la table.",
        other: "Les pages de la MeetingBar que nous avons lues ne mentionnent pas Google Meet. Pour une autre application de visioconférence, la réponse de Yealink est le mode BYOD : un ordinateur portable mène l’appel, avec la barre comme caméra et comme système audio.",
      },
      {
        criterion: "Appels SIP et H.323",
        croom: "Non pris en charge.",
        other: "General Mode passe et reçoit des appels SIP et H.323. Yealink le mentionne pour les MeetingBar A10, A30 et A40 et pour la série MeetingBoard.",
        edge: "other",
      },
      {
        criterion: "Utiliser son propre ordinateur portable",
        croom: "Laptop mode, par un commutateur USB et un relais sur l’appareil de la salle. Il bloque l’agenda de la salle pendant ce temps.",
        other: "Un mode BYOD filaire : un ordinateur portable relié par un câble USB-C utilise la barre comme caméra, micro et haut-parleur.",
      },
      {
        criterion: "Contrôleur de table et écran de porte",
        croom: "Un écran de table et un afficheur de porte servis par l’appareil de la salle, sur un second Pi, une tablette ou un panneau mural.",
        other: "La console tactile CTP25, sur la table ou au mur. La liste des produits de Yealink comprend aussi le RoomPanel E2, un panneau de planification pour salle de réunion.",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
        other: "Yealink Management Cloud Service, ou la console propre à la plateforme, comme le centre d’administration Teams : mises à jour du micrologiciel par lots, alarmes par e-mail et tâches planifiées.",
        edge: "other",
      },
      {
        criterion: "Garantie et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Une garantie matérielle de deux ans par défaut, d’après la page PrimeCare de Yealink pour ses systèmes de salle Teams et Zoom. PrimeCare, revendu par des partenaires certifiés dans certaines régions, ajoute une assistance prioritaire et un remplacement le jour ouvré suivant.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un (pour Jitsi Meet, cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle).",
        other: "Yealink Management Cloud Service tourne sur Microsoft Azure. Une barre configurée pour Teams Rooms ou Zoom Rooms est connectée ou activée auprès de cette plateforme.",
      },
    ],
    chooseOther: [
      "Votre organisation se réunit sur Microsoft Teams. Croom ne rejoint les réunions Teams qu’en tant que participant externe, via un service que vous mettez en place, et n’a jamais été essayé dans une vraie réunion.",
      "Vous voulez un appareil dédié Zoom Rooms certifié, pas une salle qui rejoint Zoom par une application SDK que vous déposez vous-même.",
      "Vous voulez un appareil fini avec une garantie matérielle de deux ans plutôt qu’un kit de pièces.",
      "La salle doit passer des appels SIP ou H.323.",
      "Votre politique de sécurité n’autorise pas des commandes de salle servies sans identification, ou exige des certificats d’une autorité gérée par votre organisation.",
    ],
    chooseCroom: [
      "Votre organisation fonctionne sous Google Workspace et se réunit sur Google Meet, que les pages de la MeetingBar que nous avons lues ne mentionnent pas.",
      "Vous ne voulez de licence de salle d’aucune plateforme, ni de compte fournisseur pour le système de salle.",
      "Vous voulez utiliser un Raspberry Pi, ainsi qu’une caméra et un haut-parleur de conférence USB que vous possédez déjà ou que vous pouvez choisir librement.",
      "Vous voulez un logiciel open source que vous pouvez lire et modifier, et vous êtes prêt à le maintenir vous-même.",
    ],
    faq: [
      {
        q: "Une Yealink MeetingBar demande-t-elle une licence ?",
        a: "Le guide pratique de Yealink sur la connexion de ses appareils indique que Zoom Rooms et Microsoft Teams Rooms exigent tous deux des licences propres à leur plateforme respective : une licence Zoom Rooms, ou une licence Microsoft Teams Rooms obtenue dans le centre d’administration Microsoft 365.",
      },
      {
        q: "Une MeetingBar peut-elle rejoindre Google Meet ?",
        a: "Les pages des MeetingBar A40 et A50 que nous avons lues citent Microsoft Teams et Zoom, et ne mentionnent pas Google Meet. Pour une application de visioconférence tierce, la page de l’A50 de Yealink répond par le mode BYOD : brancher un ordinateur portable sur la barre, ouvrir l’application et choisir la barre comme périphérique audio et vidéo.",
      },
      {
        q: "Croom est-il certifié pour Zoom ou Google Meet ?",
        a: "Non. Croom est un projet open source indépendant. Il rejoint Zoom par le Meeting SDK de Zoom et Google Meet en tant qu’utilisateur Google Workspace connecté, sans aucune certification de l’une ou l’autre entreprise.",
      },
      {
        q: "Croom peut-il rejoindre des réunions Microsoft Teams comme une MeetingBar ?",
        a: "Seulement via Azure Communication Services, que votre organisation met en place et paie : la salle rejoint alors la réunion en tant que participant externe, quand l’organisation de la réunion laisse entrer les invités. Cela est testé sur un simulateur et n’a jamais été essayé dans une vraie réunion Teams. Sinon, pour ces appels, Laptop mode (le mode ordinateur portable) prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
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
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom ou Joan : un écran de réservation de salle, ou un système de salle avec un afficheur de porte ?",
    metaTitle: "Croom ou Joan : écran de réservation ou système de salle ?",
    description:
      "Joan : réservation de salles, écrans de porte ePaper, abonnement par appareil. Croom : un système de salle gratuit dont l’afficheur réserve dans Google Agenda.",
    intro:
      "Joan est une plateforme pour le lieu de travail, qui sert à réserver des salles, des bureaux, des places de parking et des équipements, avec ses propres écrans à encre électronique (ePaper) pour les portes des salles de réunion. Ses pages décrivent la réservation et l’affichage, pas une caméra ni un moyen de rejoindre un appel vidéo. Croom est un logiciel gratuit et open source qui fait tourner la réunion sur le téléviseur de la salle et sert aussi un afficheur de porte. Cette page compare donc une partie de Croom, son afficheur de porte et sa réservation, avec ce pour quoi Joan est fait.",
    verdict:
      "Pour la seule réservation, Joan fait bien plus que Croom. Il se synchronise avec Google Workspace, Microsoft 365 et Exchange, libère les salles où personne n’a confirmé sa présence, affiche des statistiques d’utilisation, et ses écrans ePaper fonctionnent sur batterie, sans câble. L’afficheur de porte de Croom est une seule page servie par l’ordinateur de la salle. Il réserve dans un agenda Google, ou dans une boîte aux lettres de salle Microsoft 365 qui n’a pas encore été essayée sur un vrai locataire, sur un écran que vous fournissez et alimentez, et il est ouvert sur le réseau local sans identification. Croom a du sens quand vous voulez le système vidéo de la salle et son afficheur de porte fournis par un seul projet gratuit que vous hébergez vous-même, et que vous acceptez un projet jeune sans assistance d’un fournisseur.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) pour l’ordinateur de la salle, derrière le téléviseur. Il rejoint la réunion et sert un écran de table et un afficheur de porte.",
        other: "Une plateforme dans le cloud pour réserver des salles, des bureaux, des places de parking et des équipements, avec gestion des visiteurs et affichage dynamique, et les écrans de porte ePaper de Joan.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte Croom, ni frais.",
        other: "Un abonnement. Une même offre couvre les utilisateurs et les licences d’appareil, et chaque écran connecté à Joan a besoin d’une licence d’appareil. Le matériel s’achète séparément. Joan propose un essai gratuit de 30 jours.",
        edge: "croom",
      },
      {
        criterion: "Matériel de l’écran de porte",
        croom: "N’importe quel petit écran doté d’un navigateur, avec une alimentation et le réseau. Sur un panneau mural SMT1019, une application allume aussi le pourtour du panneau à la couleur de l’état.",
        other: "Les écrans ePaper de Joan. Le Joan 6 Pro est sans fil, avec une batterie qui, d’après Joan, tient jusqu’à 6 mois par charge, et un support PoE en option. Joan fonctionne aussi sur des tablettes et des écrans LCD.",
        edge: "other",
      },
      {
        criterion: "Réunions vidéo",
        croom: "La salle rejoint Zoom et Google Meet sur son téléviseur, avec les commandes sur l’écran de table. Elle rejoint aussi Jitsi Meet sur un serveur que vous indiquez (cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle).",
        other: "Ce n’est pas la vocation de Joan. Les pages que nous avons lues ne décrivent ni caméra, ni micro, ni moyen de rejoindre un appel depuis un appareil Joan.",
        edge: "croom",
      },
      {
        criterion: "Agenda",
        croom: "Google Agenda ou une boîte aux lettres de salle Microsoft 365, avec réservation depuis les écrans de la salle. La voie Microsoft 365 n’est testée que sur un simulateur.",
        other: "Google Workspace, Microsoft 365, Exchange et iCal.",
        edge: "other",
      },
      {
        criterion: "Réserver à la porte",
        croom: "« Use now » (utiliser maintenant) et « Book » (réserver) sur l’afficheur de porte, pour une durée de 15 minutes à 4 heures, aujourd’hui ou l’un des six jours suivants. Il faut un agenda dans lequel la salle peut écrire : Google Agenda, ou une boîte aux lettres de salle Microsoft 365 (testée sur un simulateur seulement).",
        other: "Une réservation sur place, sur l’écran, pour 15, 30, 45 ou 60 minutes, sans application ni identification.",
      },
      {
        criterion: "Confirmation de présence et libération des salles inutilisées",
        croom: "Libérer une réservation à laquelle personne n’est venu est possible, avec une caméra qui compte les personnes présentes dans la salle. C’est désactivé par défaut et testé sur des simulateurs seulement.",
        other: "Une confirmation de présence (check-in) à la porte, et des salles libérées automatiquement quand personne ne confirme sa présence dans le délai que vous fixez.",
        edge: "other",
      },
      {
        criterion: "Autres façons de réserver",
        croom: "Google Agenda lui-même, et l’écran de table de la salle.",
        other: "Une application mobile, le portail Web MyJoan, Outlook ou Google Agenda, et un bot pour Microsoft Teams et Slack.",
        edge: "other",
      },
      {
        criterion: "Statistiques d’utilisation",
        croom: "Aucune statistique sur les réservations. Le tableau de bord que vous hébergez montre l’état de chaque salle et ses réunions, ainsi que le nombre de personnes comptées par la caméra là où cette fonction est activée.",
        other: "Taux d’utilisation, pics de demande et tendances des réservations non honorées, par salle, par étage ou par bâtiment.",
        edge: "other",
      },
      {
        criterion: "Gestion et accès",
        croom: "Un tableau de bord que vous hébergez vous-même. Les pages de la salle sont ouvertes à toute personne présente sur le réseau local, sans identification ; seul « Settings » (les réglages) est derrière un code PIN. Elles répondent en HTTP non chiffré et en HTTPS avec l’autorité de certification propre à la salle, à laquelle chaque écran doit être amené à faire confiance.",
        other: "Le portail Web MyJoan, avec authentification unique par Google ou Microsoft 365 et accès selon les rôles. Les appareils et les serveurs communiquent en TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Où sont les données",
        croom: "Sur l’ordinateur de la salle. Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub, ainsi qu’à un serveur Jitsi Meet si vous en indiquez un.",
        other: "Dans le cloud de Joan, hébergé dans des centres de données de l’Union européenne, sur Google Cloud. Joan conserve les événements des agendas de salle des trois prochains mois, avec les noms et les adresses e-mail des organisateurs et des participants.",
      },
      {
        criterion: "Certification et assistance",
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Le projet lui-même n’a pas encore vérifié Croom sur du vrai matériel.",
        other: "Un produit commercial de Visionect, qui détient la certification ISO/IEC 27001:2022. La page du Joan 6 Pro mentionne une garantie limitée d’un an.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Il vous faut seulement la réservation des salles et des écrans de porte. Les salles ont déjà un système vidéo, ou n’en ont pas besoin.",
      "Les agendas de vos salles sont dans Microsoft 365 ou Exchange. Croom lit une boîte aux lettres de salle Microsoft 365 et y réserve, mais n’a pas encore été essayé sur une vraie.",
      "Vous voulez des écrans qui tiennent des mois sur batterie, sans câble jusqu’à la porte.",
      "Vous voulez la confirmation de présence, la libération automatique des salles inutilisées et des statistiques d’utilisation sur de nombreuses salles.",
      "Vous voulez aussi la réservation de bureaux, la gestion des visiteurs ou l’affichage dynamique dans le même produit.",
      "Votre politique de sécurité n’autorise pas des pages servies sans identification, ou exige des certificats d’une autorité gérée par votre organisation.",
    ],
    chooseCroom: [
      "Vous voulez le système vidéo de la salle et son afficheur de porte fournis par un seul projet, sans abonnement ni pour l’un ni pour l’autre.",
      "Vos salles se réservent dans Google Agenda, et réserver à la porte et sur la table vous suffit.",
      "Vous voulez que les réservations restent entre l’ordinateur de la salle et Google, sans autre service cloud entre les deux.",
      "Vous avez une tablette ou un panneau mural à placer près de la porte, avec une alimentation et le réseau.",
      "Vos salles sont sur un réseau de confiance, et vous acceptez un projet jeune sans assistance d’un fournisseur.",
    ],
    faq: [
      {
        q: "Joan rejoint-il les réunions vidéo ?",
        a: "Les pages de Joan décrivent une plateforme pour réserver des salles, des bureaux, des places de parking et des équipements, avec gestion des visiteurs et affichage dynamique. Les pages que nous avons lues ne décrivent ni caméra, ni micro, ni moyen de rejoindre un appel depuis un appareil Joan. Son intégration Zoom est décrite comme l’affichage, sur les appareils Joan, des événements de l’agenda d’une Zoom Room.",
      },
      {
        q: "Un écran Joan demande-t-il un abonnement ?",
        a: "Oui, d’après les pages de Joan. La page du Joan 6 Pro indique que l’appareil a besoin d’un abonnement, avec une licence d’appareil Joan pour chaque écran ou panneau. La page des tarifs indique que l’écran lui-même s’achète séparément, et que les personnes qui réservent des salles par Outlook ou Google Agenda ne sont pas facturées comme utilisateurs.",
      },
      {
        q: "L’afficheur de porte de Croom peut-il s’utiliser sans le reste de Croom ?",
        a: "Non. L’afficheur de porte est une page servie par l’ordinateur de la salle, à son adresse terminée par /sign, et il montre cette seule salle. Il n’existe ni version hébergée ni service central de réservation : chaque salle sert son propre afficheur.",
      },
      {
        q: "Croom peut-il réserver une salle dans un calendrier Microsoft 365 ?",
        a: "Oui, quand la salle est autorisée à écrire dans la boîte aux lettres de salle ; avec le seul accès en lecture, l’afficheur de porte indique « Book this room in Outlook » (réservez cette salle dans Outlook) là où se trouveraient les boutons. La lecture d’un calendrier Microsoft 365 et la réservation dans celui-ci sont testées sur un simulateur seulement, pas encore sur un vrai locataire.",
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
    updated: "2026-11-30",
  },
];
