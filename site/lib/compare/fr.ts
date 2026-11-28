import type { Comparison } from "./types";

// French comparison pages (fr), a faithful translation of lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor’s own public pages,
// listed in `sources` and read on the `checked` date. Prices change and vary by
// region, so none are quoted: only the kind of cost the vendor’s page states.
// Every claim about Croom comes from the product’s own documentation.
// Comparative advertising: this file says no more and no less than the English one.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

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
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi derrière le téléviseur.",
        other: "Le logiciel de salle de Zoom, exécuté sur un appareil dédié Zoom Rooms ou sur un ordinateur Windows ou Mac, avec un contrôleur.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte, ni frais.",
        other: "Une licence Zoom Rooms pour chaque salle, facturée au mois ou à l’année. Zoom propose un essai de 30 jours.",
        edge: "croom",
      },
      {
        criterion: "Matériel",
        croom: "Raspberry Pi 4 (4 Go) ou Pi 5, n’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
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
        croom: "Google Agenda uniquement, par un agenda de ressource Google Workspace.",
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
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie.",
        other: "Un produit commercial de Zoom, avec un programme de matériel certifié.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "Les salles sont ajoutées et administrées dans le portail Web de Zoom, sous votre compte Zoom.",
      },
    ],
    body: [
      { type: "h2", text: "Ce qu’est chacun" },
      {
        type: "p",
        text: "Zoom Rooms est un logiciel de Zoom qui fait fonctionner l’écran, la caméra et le contrôleur d’une salle de réunion. Le guide d’installation de Zoom indique que chaque salle a besoin d’un appareil dédié Zoom Rooms, d’un iPad, ou d’un ordinateur macOS ou Windows, ainsi que d’un contrôleur, sauf si l’écran est tactile. Les salles sont ajoutées et gérées dans le portail Web de Zoom. Croom est un agent open source pour un Raspberry Pi placé derrière le téléviseur. Il affiche un écran de veille entre les réunions, lit l’agenda Google de la salle, et rejoint la réunion quand quelqu’un appuie sur « Join now » (rejoindre maintenant) sur l’écran de table. Il n’y a ni cloud Croom ni compte.",
      },
      { type: "h2", text: "Les vraies différences" },
      {
        type: "p",
        text: "La première est la portée. L’offre Zoom Rooms mentionne la participation aux réunions Microsoft Teams, Google Meet et Webex en plus de celles de Zoom, et l’intégration d’agenda avec Microsoft 365, Exchange et Google. Croom ne rejoint que Zoom et Google Meet, et ne lit que Google Agenda : il lui faut donc Google Workspace. Pour un appel Teams ou Webex, Laptop mode (le mode ordinateur portable) confie la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table.",
      },
      {
        type: "p",
        text: "La deuxième est la façon de rejoindre Zoom lui-même. Croom utilise le Meeting SDK de Zoom. Les réunions de votre propre compte Zoom fonctionnent. Les réunions organisées par un autre compte exigent votre propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom, un utilisateur Zoom gratuit par salle et une application Server-to-Server, et cette voie n’est pas encore vérifiée sur une vraie réunion organisée à l’extérieur. Soyons honnêtes : si la plupart de vos appels Zoom sont organisés par des clients ou des partenaires, c’est un vrai obstacle aujourd’hui.",
      },
      {
        type: "p",
        text: "La troisième est la maturité. Zoom Rooms est un produit commercial, avec du matériel certifié et une gestion centralisée. Croom est un projet jeune. Les pages de ses salles sont ouvertes sur le réseau local en HTTP non chiffré, seul « Settings » (les réglages) étant derrière un code PIN, et son contrôle du téléviseur a été testé pour l’instant sur des téléviseurs simulés.",
      },
      { type: "h2", text: "Ce que coûte chacun, par nature de dépense" },
      {
        type: "p",
        text: "Zoom Rooms demande une licence pour chaque salle, facturée au mois ou à l’année, en plus du matériel de la salle. Croom n’a pas de frais de licence. Vous achetez le Raspberry Pi, une caméra et un haut-parleur de conférence USB, un écran et, si vous le souhaitez, un écran tactile pour la table et un panneau pour la porte. Vous payez aussi en temps : vous l’installez, vous le mettez à jour, et vous le réparez quand il tombe en panne.",
      },
      { type: "h2", text: "Qui devrait choisir quoi" },
      {
        type: "p",
        text: "Choisissez Zoom Rooms si la salle doit fonctionner pour quiconque y entre, sur n’importe quelle grande plateforme, avec un fournisseur derrière elle. Choisissez Croom si vous avez quelques salles, Google Workspace, des réunions surtout sur votre propre compte Zoom ou sur Meet, et quelqu’un dans l’équipe qui est à l’aise avec un Raspberry Pi et une ligne de commande.",
      },
    ],
    chooseOther: [
      "Vos réunions sont souvent organisées par d’autres organisations sur Zoom, Teams ou Webex, et la salle doit les rejoindre à partir de l’invitation de l’agenda.",
      "Les agendas de vos salles sont dans Microsoft 365 ou Exchange.",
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
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi derrière le téléviseur.",
        other: "Des appareils de salle des partenaires matériels de Google, qui font tourner Google Meet, chacun avec une licence de Google.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte, ni frais.",
        other: "Une licence Meet hardware pour chaque appareil, vendue pour une durée d’un an, en plus de l’abonnement Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "Matériel",
        croom: "Raspberry Pi 4 (4 Go) ou Pi 5, n’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
        other: "Des appareils compatibles Google Meet des partenaires que Google cite : Asus, Logitech, Neat et HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Obligatoire : un agenda de ressource pour la salle et un utilisateur Google Workspace pour chaque salle.",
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
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie.",
        other: "Un produit commercial Google Workspace, sur des appareils des partenaires matériels cités par Google.",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "Ce qu’est chacun" },
      {
        type: "p",
        text: "Google décrit Meet hardware comme des appareils de salle de réunion de ses partenaires, qui apportent Google Meet dans des salles de toutes tailles. Les appareils existent sous forme de kits, de barres vidéo et de tableaux. Chacun est inscrit dans votre Google Workspace, reçoit une licence et un agenda dans la console d’administration Google, puis les personnes rejoignent les réunions depuis l’appareil par Agenda. Croom est un agent open source pour un Raspberry Pi placé derrière le téléviseur. Il lit l’agenda Google de la salle avec un compte de service, affiche un écran de veille entre les réunions, et rejoint la réunion quand quelqu’un appuie sur « Join now » (rejoindre maintenant) sur l’écran de table.",
      },
      { type: "h2", text: "Les vraies différences" },
      {
        type: "p",
        text: "Les deux exigent Google Workspace. La différence tient à la façon dont la salle entre dans une réunion. Un appareil Meet hardware est un appareil Google sous licence. Croom n’a pas ce statut : Meet refuse les invités automatisés, donc chaque salle Croom rejoint la réunion connectée avec son propre utilisateur Google Workspace, depuis un profil de navigateur connecté une seule fois, sur le téléviseur.",
      },
      {
        type: "p",
        text: "Meet hardware va aussi plus loin. Les pages d’aide de Google indiquent que les appareils rejoignent les réunions Zoom, Webex et Microsoft Teams grâce à une interopérabilité intégrée, activée par défaut, certaines fonctions étant absentes dans ces appels. Croom ne rejoint que Zoom et Google Meet. Teams et Webex ne sont pas pris en charge ; à la place, Laptop mode (le mode ordinateur portable) prête la salle à un ordinateur portable. Pour Zoom, les réunions de votre propre compte fonctionnent, mais les réunions organisées par un autre compte exigent que votre propre application Meeting SDK passe l’examen de Zoom.",
      },
      {
        type: "p",
        text: "Soyons honnêtes : Croom est un projet jeune. Les pages de ses salles sont ouvertes sur le réseau local en HTTP non chiffré, seul « Settings » (les réglages) étant derrière un code PIN. Il n’y a ni assistance d’un fournisseur, ni certification, ni garantie, et son contrôle du téléviseur a été testé pour l’instant sur des téléviseurs simulés.",
      },
      { type: "h2", text: "Ce que coûte chacun, par nature de dépense" },
      {
        type: "p",
        text: "Meet hardware suppose d’acheter un appareil chez un partenaire et une licence Meet hardware pour cet appareil. Google indique que la licence est vendue pour une durée d’un an, en plus de votre abonnement Google Workspace, et qu’un petit nombre de licences peut être acheté directement dans la console d’administration, les quantités plus importantes passant par un revendeur. Croom n’a pas de frais de licence. Vous achetez le Raspberry Pi, une caméra et un haut-parleur de conférence USB et un écran, et vous donnez à chaque salle un utilisateur Google Workspace. Vous payez aussi en temps : vous l’installez, le mettez à jour et le réparez vous-même.",
      },
      { type: "h2", text: "Qui devrait choisir quoi" },
      {
        type: "p",
        text: "Choisissez Meet hardware si les salles doivent être gérées de façon centralisée, rejoindre la plateforme que l’invitation indique, quelle qu’elle soit, et si leur bon fonctionnement doit être l’affaire de quelqu’un d’autre. Choisissez Croom si vous avez quelques salles sur un réseau de confiance, si vous vous réunissez sur Google Meet ou sur votre propre compte Zoom, et si vous avez quelqu’un qui est à l’aise avec un Raspberry Pi.",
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
        a: "Non. Croom lit un agenda de ressource Google Workspace pour la salle, et chaque salle rejoint Google Meet avec son propre utilisateur Google Workspace. Les calendriers Microsoft 365 ne sont pas pris en charge.",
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
      "Pour une organisation sous Microsoft 365, Teams Rooms est le bon outil. Il rejoint nativement les réunions Teams, lit les calendriers de salle Exchange, et peut rejoindre en tant qu’invité des réunions Zoom, Webex et Google Meet. Croom ne prend en charge ni Teams ni les calendriers Microsoft 365. Croom n’a de sens que là où l’organisation fonctionne sous Google Workspace, se réunit sur Zoom ou Meet, et accepte de maintenir elle-même un projet open source jeune.",
    table: [
      {
        criterion: "Ce que c’est",
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi derrière le téléviseur.",
        other: "Le logiciel de salle de Microsoft pour Teams, sur un module de calcul Windows avec une console tactile, un appareil Android ou un Surface Hub.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte, ni frais.",
        other: "Chaque appareil de réunion partagé a besoin d’une licence Teams Rooms. Basic est fournie sans coût supplémentaire avec un système certifié, jusqu’à 25 salles. Pro est une licence payante par salle, payée à l’année.",
      },
      {
        criterion: "Matériel",
        croom: "Raspberry Pi 4 (4 Go) ou Pi 5, n’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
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
        croom: "Google Agenda uniquement, par un agenda de ressource Google Workspace. Les calendriers Microsoft 365 ne sont pas pris en charge.",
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
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie.",
        other: "Le programme de certification des appareils Teams de Microsoft couvre la conception et les performances du matériel, y compris la sécurité et la qualité audio et vidéo.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "L’appareil se connecte à Microsoft 365 avec son compte de ressource et a besoin d’un accès réseau aux services de Microsoft.",
      },
    ],
    body: [
      { type: "h2", text: "Ce qu’est chacun" },
      {
        type: "p",
        text: "Microsoft Teams Rooms est l’application Teams pour une salle partagée. Microsoft définit un système Teams Rooms comme un module de calcul Windows avec une console tactile, un appareil Android avec une console, ou un Surface Hub. Chaque appareil se connecte avec un compte de ressource doté d’une boîte aux lettres Exchange, qui est aussi ce que l’on invite pour réserver la salle. Croom est un agent open source pour un Raspberry Pi placé derrière le téléviseur. Il lit l’agenda Google de la salle, affiche un écran de veille entre les réunions, et rejoint une réunion Zoom ou Google Meet quand quelqu’un appuie sur « Join now » (rejoindre maintenant) sur l’écran de table.",
      },
      { type: "h2", text: "Les vraies différences" },
      {
        type: "p",
        text: "Les deux vivent dans des mondes différents. Teams Rooms appartient à Microsoft 365 : réunions Teams, calendriers Exchange, centre d’administration Teams. Croom appartient à Google Workspace : Google Agenda et Google Meet, plus Zoom. Croom ne rejoint pas les réunions Teams et ne lit pas les calendriers Microsoft 365. Sa solution de contournement est Laptop mode (le mode ordinateur portable), qui prête la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable posé sur la table et bloque l’agenda de la salle pendant ce temps.",
      },
      {
        type: "p",
        text: "Teams Rooms franchit aussi les frontières entre plateformes. La documentation de Microsoft décrit Direct Guest Join pour les réunions Webex, Zoom et Google Meet, jusqu’en 720p sur un seul écran, et une voie SIP avec la licence Pro. Croom rejoint Zoom par le Meeting SDK de Zoom, et les réunions organisées par un autre compte Zoom exigent que votre propre application Meeting SDK passe l’examen de Zoom.",
      },
      {
        type: "p",
        text: "Soyons honnêtes sur le reste : Croom est un projet jeune, sans assistance d’un fournisseur, sans certification et sans garantie. Les pages de ses salles sont ouvertes sur le réseau local en HTTP non chiffré, seul « Settings » (les réglages) étant derrière un code PIN, et son contrôle du téléviseur a été testé pour l’instant sur des téléviseurs simulés.",
      },
      { type: "h2", text: "Ce que coûte chacun, par nature de dépense" },
      {
        type: "p",
        text: "Teams Rooms suppose d’acheter un système certifié et de lui attribuer une licence Teams Rooms. Microsoft indique que Basic est fournie sans coût supplémentaire jusqu’à 25 salles, et que Pro est une licence payante par salle qui ajoute des fonctions comme le double écran, la gestion à distance et les statistiques sur les appareils. Croom n’a pas de frais de licence. Vous achetez le Raspberry Pi, une caméra et un haut-parleur de conférence USB et un écran, il vous faut Google Workspace, et vous consacrez votre propre temps à l’installer et à le maintenir.",
      },
      { type: "h2", text: "Qui devrait choisir quoi" },
      {
        type: "p",
        text: "Si votre organisation utilise Microsoft 365 et se réunit sur Teams, choisissez Teams Rooms. Croom n’y est pas une alternative. Si vous fonctionnez sous Google Workspace, si vous vous réunissez sur Google Meet ou sur votre propre compte Zoom, et si vous ne recevez une invitation Teams que de temps en temps, Croom avec Laptop mode peut couvrir une petite salle.",
      },
    ],
    chooseOther: [
      "Votre organisation se réunit sur Microsoft Teams. Croom ne rejoint pas les réunions Teams.",
      "Les calendriers de vos salles sont dans Exchange ou Microsoft 365. Croom ne lit que Google Agenda.",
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
        a: "Non. Croom lit un agenda de ressource Google Workspace. La prise en charge du calendrier Microsoft 365 n’est pas disponible aujourd’hui.",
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
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi derrière le téléviseur.",
        other: "Matériel et logiciel ensemble : des kits avec un codec, une caméra et un contrôleur tactile Room Navigator, sous Cisco RoomOS.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte, ni frais.",
        other: "Un achat de matériel. Les fiches techniques de Cisco indiquent que certaines options logicielles se commandent séparément, et le mode connecté de Zoom demande un abonnement Zoom Rooms.",
      },
      {
        criterion: "Matériel",
        croom: "Raspberry Pi 4 (4 Go) ou Pi 5, et n’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB. Développé avec la Logitech MeetUp.",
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
        croom: "Google Agenda uniquement, par un agenda de ressource Google Workspace.",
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
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie.",
        other: "Une garantie limitée d’un an sur les kits dont nous avons lu les fiches techniques, et l’assistance Cisco (Cisco Support).",
        edge: "other",
      },
    ],
    body: [
      { type: "h2", text: "Ce qu’est chacun" },
      {
        type: "p",
        text: "Un Cisco Room Kit est un ensemble de matériel Cisco. La fiche technique du Room Kit Pro G2 énumère un codec, une caméra et un contrôleur tactile Room Navigator. Les appareils tournent sous RoomOS et se gèrent dans Control Hub, le tableau de bord cloud de Cisco. La fiche technique du Room Kit EQ indique que cet appareil peut s’enregistrer dans le cloud Webex ou sur site. Croom est un agent open source pour un Raspberry Pi placé derrière le téléviseur, avec une caméra et un haut-parleur de conférence USB. Il lit l’agenda Google de la salle, affiche un écran de veille entre les réunions, et rejoint la réunion quand quelqu’un appuie sur « Join now » (rejoindre maintenant) sur l’écran de table.",
      },
      { type: "h2", text: "Les vraies différences" },
      {
        type: "p",
        text: "Commençons par les plateformes. Les appareils de Cisco rejoignent Webex nativement, et les pages d’aide de Cisco décrivent comment rejoindre Microsoft Teams et Google Meet par WebRTC, et Zoom de quatre façons différentes. Certains modèles peuvent faire tourner Microsoft Teams Rooms ou Zoom Rooms comme interface propre de la salle. Croom ne rejoint que Zoom et Google Meet. Webex et Teams ne sont pas pris en charge ; à la place, Laptop mode (le mode ordinateur portable) confie la caméra, le haut-parleur de conférence et le téléviseur de la salle à un ordinateur portable. Sur Zoom, les réunions organisées par un autre compte exigent que votre propre application Meeting SDK passe l’examen de Zoom.",
      },
      {
        type: "p",
        text: "Viennent ensuite la sécurité et la gestion. Les fiches techniques de Cisco mentionnent l’administration par HTTPS et SSH, les médias chiffrés et le chiffrement de bout en bout pour les réunions Webex. Les pages des salles Croom sont ouvertes sur le réseau local en HTTP non chiffré, et seul « Settings » (les réglages) est derrière un code PIN. Le HTTPS sur les appareils n’est pas développé. Le tableau de bord de Croom est à héberger vous-même.",
      },
      {
        type: "p",
        text: "Soyons honnêtes : ce n’est pas un match entre égaux. Cisco vend du matériel conçu par des ingénieurs, avec une garantie et une organisation d’assistance. Croom est un projet jeune, sans assistance d’un fournisseur, sans certification et sans garantie, et son contrôle du téléviseur a été testé pour l’instant sur des téléviseurs simulés.",
      },
      { type: "h2", text: "Ce que coûte chacun, par nature de dépense" },
      {
        type: "p",
        text: "Avec Cisco, vous achetez le kit. Les fiches techniques indiquent que certaines options logicielles se commandent séparément, et l’aide de Cisco précise que l’expérience Zoom en mode connecté demande aussi un abonnement Zoom Rooms. Toute autre condition de licence ou d’abonnement est une question à poser à Cisco ou à un revendeur. Avec Croom, il n’y a pas de frais de licence. Vous achetez un Raspberry Pi, une caméra et un haut-parleur de conférence USB et un écran, il vous faut Google Workspace, et vous consacrez votre propre temps à l’installation et à l’entretien.",
      },
      { type: "h2", text: "Qui devrait choisir quoi" },
      {
        type: "p",
        text: "Choisissez Cisco pour les salles de conseil, pour les organisations sous Webex ou Teams, et partout où l’informatique a besoin d’une gestion chiffrée et d’un contrat. Choisissez Croom pour une petite salle sur un réseau de confiance, dans une organisation sous Google Workspace qui se réunit sur Google Meet ou sur son propre compte Zoom et qui a quelqu’un d’heureux de faire tourner un Raspberry Pi.",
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
        croom: "Un logiciel open source (licence Apache 2.0) que vous installez sur un Raspberry Pi derrière le téléviseur.",
        other: "Du matériel : des barres vidéo, des tableaux et des contrôleurs tactiles qui font tourner le logiciel de salle d’une plateforme de réunion.",
      },
      {
        criterion: "Licence et frais",
        croom: "Ni licence, ni compte, ni frais.",
        other: "Un achat de matériel, plus la licence de la plateforme : une licence Zoom Rooms, Teams Rooms Basic ou Pro, ou une licence Google Meet hardware. Neat Open ne demande aucun abonnement payant.",
      },
      {
        criterion: "Matériel",
        croom: "Des pièces que vous choisissez : Raspberry Pi 4 (4 Go) ou Pi 5, n’importe quelle caméra USB et n’importe quel haut-parleur de conférence USB, n’importe quel écran HDMI.",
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
        croom: "Aucune. Un projet communautaire jeune, sans assistance d’un fournisseur, sans certification et sans garantie.",
        other: "La page de la Neat Bar mentionne une garantie d’un an à l’achat. Les offres payantes Neat Pulse ajoutent une assistance prioritaire et, avec Pro, une extension de garantie et le remplacement anticipé du matériel.",
        edge: "other",
      },
      {
        criterion: "Comptes et serveurs",
        croom: "Ni serveur Croom, ni compte, ni télémétrie. La salle parle à Zoom, à Google, à votre propre tableau de bord et à GitHub.",
        other: "Neat Open se configure par Neat Pulse. Les appareils Zoom, Teams et Google Meet utilisent la licence et les outils d’administration de la plateforme concernée.",
      },
    ],
    body: [
      { type: "h2", text: "Ce qu’est chacun" },
      {
        type: "p",
        text: "Neat fabrique le matériel d’une salle de réunion : des barres, des tableaux et le contrôleur tactile Neat Pad. Neat indique que ses appareils sont certifiés pour Google Meet, Microsoft Teams et Zoom, et ils font tourner le logiciel de salle de la plateforme concernée. Neat Open est une option supplémentaire pour les salles qui ne sont pas liées à une seule plateforme vidéo. Croom n’est que du logiciel. Il tourne sur un Raspberry Pi placé derrière le téléviseur, avec une caméra et un haut-parleur de conférence USB, lit l’agenda Google de la salle, et rejoint une réunion Zoom ou Google Meet quand quelqu’un appuie sur « Join now » (rejoindre maintenant) sur l’écran de table.",
      },
      { type: "h2", text: "Les vraies différences" },
      {
        type: "p",
        text: "Un appareil Neat est un seul produit d’une seule entreprise. Croom est un ensemble de pièces : un Pi, une caméra, un haut-parleur de conférence, un téléviseur, peut-être un second Pi avec un écran tactile pour la table et un panneau près de la porte. Vous les choisissez et vous les assemblez. Les commandes de caméra de Croom ont été développées avec la Logitech MeetUp, et son contrôle des téléviseurs LG et Samsung a été testé pour l’instant sur des téléviseurs simulés.",
      },
      {
        type: "p",
        text: "Les plateformes diffèrent aussi. Un appareil Neat peut faire tourner Microsoft Teams Rooms, Zoom Rooms ou Google Meet. Croom ne rejoint que Zoom et Google Meet, exige Google Workspace, et ne prend en charge ni Teams ni Webex. Pour les réunions Zoom organisées par un autre compte, votre organisation a besoin de sa propre application Meeting SDK, approuvée à l’issue de l’examen de Zoom.",
      },
      {
        type: "p",
        text: "Soyons honnêtes : Croom est un projet jeune. Les pages de ses salles sont ouvertes sur le réseau local en HTTP non chiffré, seul « Settings » (les réglages) étant derrière un code PIN, et il n’y a ni assistance d’un fournisseur, ni certification, ni garantie. Neat vend ses appareils avec une garantie et un service de gestion, Neat Pulse.",
      },
      { type: "h2", text: "Ce que coûte chacun, par nature de dépense" },
      {
        type: "p",
        text: "Avec Neat, vous achetez l’appareil, et le guide des licences de Neat indique que la licence de la plateforme s’y ajoute : une licence Zoom Rooms par espace, Teams Rooms Basic ou Pro, ou une licence Google Meet hardware. Neat Pulse a une offre gratuite Starter et des offres payantes avec davantage d’assistance. Neat Open ne demande aucun abonnement payant. Avec Croom, il n’y a pas de frais de licence. Vous achetez les pièces, et vous consacrez votre propre temps à installer, mettre à jour et réparer la salle.",
      },
      { type: "h2", text: "Qui devrait choisir quoi" },
      {
        type: "p",
        text: "Choisissez Neat si vous voulez fixer un seul appareil, le connecter et avoir une garantie. Choisissez Croom si vous aimez construire des choses, si votre organisation est sous Google Workspace, si vos réunions se tiennent sur Google Meet ou sur votre propre compte Zoom, et si une salle qui demande de l’attention de temps en temps est acceptable.",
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
        a: "Depuis un terminal sous Raspberry Pi OS : vous clonez le dépôt, vous copiez et modifiez un fichier de configuration de salle, et vous lancez l’installateur. Les réglages, les mises à jour et le retour à la version précédente se trouvent ensuite sur l’écran de table, derrière un code PIN. Si un terminal ne vous est pas familier, un appareil fini est la meilleure voie.",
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
];
