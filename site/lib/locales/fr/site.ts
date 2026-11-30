import type { SiteCopy } from "@/lib/site-copy";

export const SITE_FR: SiteCopy = {
  ui: {
    langMenu: "Choisir la langue",
    share: "Partager",
    shareCopied: "Lien copié",
    shareLang: (name: string) => `Copier le lien de ce site en ${name}`,
    breadcrumb: "Fil d’Ariane",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "Cette page a changé d’adresse.",
  },
  nav: {
    guides: "Guides",
    compare: "Comparatifs",
    hardware: "Matériel",
    why: "Pourquoi Croom",
    privacy: "Confidentialité",
    contact: "Contact",
    menu: "Menu",
    close: "Fermer le menu",
    github: "GitHub",
    githubLabel: "Croom sur GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "une salle de réunion bien à vous",
  },
  hero: {
    title: "La salle de réunion qui tourne sur un Raspberry Pi",
    lead: "Entrez, appuyez sur « Join now » (rejoindre maintenant), et l’appel s’affiche sur le téléviseur. Croom est un logiciel gratuit et open source pour les salles Zoom et Google Meet, sur du matériel qui vous appartient.",
    pills: ["Gratuit et open source", "Sans compte Croom", "Tourne sur votre réseau", "Zoom et Google Meet"],
    ctaSetup: "Installer une salle",
    ctaCode: "Voir le code sur GitHub",
    tableAlt: "L’écran de table de la salle Room 1. Une réunion commence dans 6 minutes, avec un bouton « Join now » et, à côté, les réservations du jour.",
    signAlt: "L’afficheur de porte de la salle Room 1, avec une pastille rouge « In use » (occupée) et les réservations du jour.",
    chipsLabel: "Les trois états qu’indique un afficheur de porte",
    chips: { free: "Libre", soon: "Commence bientôt", busy: "Occupée" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Fonctionne",
    partly: "En partie",
    standIn: "Simulé seulement",
    notYet: "Pas encore",
    yes: "Oui",
    no: "Non",
    legendTitle: "Ce que veulent dire les symboles",
    legend: {
      works: "A tourné dans de vraies salles.",
      partly: "Fonctionne, avec une limite.",
      standIn: "Testé dans un conteneur ou sur un simulateur. Pas encore essayé en conditions réelles.",
      notYet: "Pas développé, ou pas pris en charge.",
    },
  },
  landing: {
    startTitle: "Une salle en trois étapes",
    startLead: "Sans tableau de bord, sans écran de table et sans fichier à modifier.",
    needsLabel: "Ce qu’il vous faut",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Un Raspberry Pi ou un PC", "Un téléviseur", "Une caméra USB avec micro", "Votre téléphone ou votre ordinateur portable"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Lancez une seule commande", body: "Sur l’ordinateur de la salle. Puis redémarrez-le." },
      { title: "Lisez l’adresse sur le téléviseur", body: "Le téléviseur indique où se trouve la page de la salle, avec un code QR." },
      { title: "Ouvrez-la sur votre téléphone", body: "Suivez les étapes de « Get started » (pour commencer), puis rejoignez votre premier appel." },
    ],
    startCommandLabel: "La commande d’installation",
    startTvAlt: "Le téléviseur d’une nouvelle salle. Il affiche « Set up this room » (configurer cette salle), l’adresse de la page de la salle en gros caractères et, à côté, un code QR.",
    startPhoneAlt: "La page de la salle sur un téléphone. Une liste « Get started » : « Sign in to Google », « Add Zoom keys », « Choose a Settings PIN », « Connect a calendar », « Pair the TV ».",
    firstCallTitle: "Pour le premier appel, l’un des deux",
    firstCall: ["Un compte Google pour la salle, pour rejoindre Google Meet.", "Les clés d’une application Zoom Meeting SDK, pour rejoindre Zoom."],
    startNote: "Soyons honnêtes : le projet n’a pas encore essayé le démarrage rapide sur du vrai matériel. Il est exécuté dans un conteneur Debian 13 à chaque modification.",
    startMore: "Toutes les étapes, sur une seule page",
    roomTitle: "De quoi une salle est faite",
    room: {
      caption: "L’ordinateur de la salle est branché sur le téléviseur et sur la caméra. Les autres écrans le joignent par votre réseau, et chacun est facultatif.",
      wired: "Branché",
      network: "Votre réseau",
      optional: "Facultatif",
      talksTo: "Il parle à",
      computer: {
        title: "L’ordinateur de la salle",
        body: "Un Raspberry Pi ou un PC derrière le téléviseur. Il rejoint l’appel quand quelqu’un appuie sur « Join now ».",
      },
      tv: {
        title: "Le téléviseur",
        body: "La réunion, et un écran de veille entre les réunions.",
        alt: "Le téléviseur entre deux réunions : le nom de la salle, l’heure et la prochaine réunion, qui commence dans 6 minutes.",
      },
      camera: { title: "Caméra, micro, haut-parleur", body: "Toute caméra USB et tout haut-parleur de conférence USB." },
      table: {
        title: "L’écran de table",
        body: "« Join now », les commandes de la réunion, et tous les réglages derrière un code PIN. Une tablette, ou n’importe quel navigateur.",
        alt: "L’écran de table pendant une réunion Zoom : « Mute », « Turn camera off », « Raise hand », « Reactions », les commandes de la caméra, le volume du haut-parleur et un bouton rouge « Leave ».",
      },
      sign: {
        title: "L’afficheur de porte",
        body: "Vert quand la salle est libre, orange dix minutes avant une réservation, rouge quand elle est occupée.",
        alt: "L’afficheur de porte quand la salle est occupée : une bande rouge sur le côté, une pastille rouge « In use » et les réservations du jour.",
      },
      dashboard: { title: "Le tableau de bord", body: "Toutes les salles d’un coup d’œil, sur un ordinateur à vous." },
    },
    trustTitle: "Rien ne s’interpose entre votre salle et ses réunions",
    trust: [
      { title: "Aucun serveur Croom", body: "La salle parle à Zoom, à Google et à votre propre tableau de bord." },
      { title: "Ni compte Croom, ni licence à payer", body: "Rien à payer par salle, par mois ou par utilisateur." },
      { title: "Chaque ligne est publique", body: "Un seul dépôt, sous licence Apache 2.0." },
      { title: "Les clés restent dans la salle", body: "Sur l’appareil, lisibles uniquement par le compte utilisateur de la salle." },
    ],
    featuresTitle: "Ce que fait Croom",
    features: [
      { title: "Zoom, par la voie officielle", body: "Croom rejoint les réunions par le Meeting SDK de Zoom, pas par un navigateur déguisé." },
      { title: "Google Meet, sous son propre nom", body: "Chaque salle rejoint la réunion avec son propre utilisateur Google Workspace, donc Meet la laisse entrer." },
      { title: "Réservez à la porte", body: "« Use now » (utiliser maintenant), « Book » (réserver), « Cancel » (annuler) et « End now » (terminer maintenant) sur les écrans de la salle, inscrits dans l’agenda de la salle." },
      { title: "Le téléviseur fait partie de la salle", body: "Croom trouve le téléviseur sur le réseau, l’allume avant une réunion, et donne à la table une télécommande et un pavé tactile." },
      { title: "Une caméra qui cadre tout le monde", body: "Panoramique, inclinaison, zoom, trois positions mémorisées et « Frame people » (cadrer les personnes), pour les caméras orientables." },
      { title: "Des réglages sans terminal", body: "Les clés, les vérifications, les journaux, le Wi-Fi et la connexion à Google sont sur l’écran de table, derrière un code PIN." },
      { title: "Des mises à jour qui s’annulent toutes seules", body: "Une salle se met à jour depuis la table, et revient d’elle-même à la version précédente si elle ne redémarre pas en bon état." },
      { title: "Les ordinateurs portables sont les bienvenus", body: "Pour un appel Webex, ou une réunion Teams que la salle ne peut pas rejoindre, Laptop mode (le mode ordinateur portable) prête la caméra et le téléviseur de la salle à un ordinateur portable posé sur la table." },
    ],
    worksTitle: "Ce qui marche aujourd’hui, et ce qui ne marche pas",
    works: {
      /** Four groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Réunions",
          rows: [
            { name: "Zoom, sur votre propre compte" },
            { name: "Zoom, organisé par un autre compte", note: "Votre application Meeting SDK doit passer l’examen de Zoom. Pas encore vérifié sur une vraie réunion." },
            { name: "Google Meet", note: "La salle se connecte à son propre compte Google. Essayé uniquement avec des comptes Google Workspace." },
            { name: "Jitsi Meet, sur un serveur que vous indiquez", note: "Essayé avec un serveur auto-hébergé dans des conteneurs. Pas encore dans une vraie salle." },
            { name: "Microsoft Teams", note: "Via Azure Communication Services, que votre organisation met en place et paie. Testé sur un simulateur, jamais dans une vraie réunion." },
            { name: "Webex", note: "Utilisez Laptop mode." },
          ],
        },
        {
          title: "Agendas",
          rows: [
            { name: "Google Agenda", note: "Affiche, rejoint et réserve. Nécessite Google Workspace." },
            { name: "Microsoft 365", note: "Affiche et rejoint les réservations. Réserve depuis les écrans de la salle quand la salle est autorisée à écrire dans la boîte aux lettres de salle." },
            { name: "Sans agenda", note: "On rejoint avec un lien ou un identifiant de réunion." },
          ],
        },
        {
          title: "Ordinateurs de salle",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 Go)" },
            { name: "PC sous Debian 13 ou Ubuntu 24.04 LTS", note: "L’installation est vérifiée dans des conteneurs. Pas de commutateur pour Laptop mode." },
          ],
        },
        {
          title: "Contrôle du téléviseur depuis la table",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
      ],
      tvNote: "N’importe quel écran HDMI affiche la réunion. Le contrôle depuis la table ne concerne que ces six-là.",
      network: "Les pages de la salle sont ouvertes sur votre réseau, sans identification. Seul « Settings » (les réglages) est derrière un code PIN. Les pages répondent en HTTP non chiffré et en HTTPS : chaque salle a sa propre autorité de certification, et un écran est protégé dès qu’il fait confiance à cette autorité. L’application de l’afficheur de porte n’est pas encore en HTTPS, et le HTTPS n’a pas été essayé sur de vrais appareils. Gardez les salles sur un réseau de confiance.",
      closing: "Soyons honnêtes : Croom est jeune. L’essentiel a été développé et utilisé dans de vraies salles de réunion, sur un Raspberry Pi, dans le fork dont il est issu. Ce projet ne l’a pas encore vérifié lui-même sur du vrai matériel.",
    },
    faqTitle: "Questions fréquentes",
    faq: [
      { q: "Croom est-il vraiment gratuit ?", a: "Oui. Le logiciel est gratuit et open source, sous licence Apache 2.0. Vous payez le matériel. Il n’y a ni compte Croom, ni abonnement, ni formule payante." },
      { q: "De quels comptes ai-je besoin ?", a: "D’aucun compte chez Croom. Pour rejoindre Google Meet, la salle a besoin de son propre compte Google : les salles du projet utilisent des utilisateurs Google Workspace, et un compte personnel n’a pas été essayé. Pour rejoindre Zoom, elle a besoin des clés d’une application Meeting SDK, créée avec un compte de développeur Zoom. Pour rejoindre Jitsi Meet, elle a besoin du nom de votre serveur dans « Settings » (les réglages), et d’aucun compte, sauf si le serveur demande un jeton. Réserver sur les écrans de la salle demande un agenda dans lequel la salle peut écrire : Google Workspace, ou une boîte aux lettres de salle Microsoft 365 (testée sur un simulateur seulement)." },
      { q: "La salle écoute-t-elle ou enregistre-t-elle ?", a: "Non. La caméra et le micro sont utilisés par la réunion, dans la page de la réunion elle-même, et par rien d’autre. Croom n’enregistre rien, ne transcrit rien et n’envoie rien nulle part." },
      { q: "Puis-je l’installer sans risque sur le réseau du bureau ?", a: "Les pages de la salle sont ouvertes à toute personne présente sur le même réseau, pour qu’un écran de table et un afficheur de porte fonctionnent sans identification. Les réglages sont derrière un code PIN. Les pages répondent en HTTP non chiffré et en HTTPS, avec un certificat de l’autorité propre à la salle : un écran qui fait confiance à cette autorité est protégé contre quelqu’un qui écoute sur le réseau. Cela n’a pas encore été essayé sur de vrais appareils. Placez les salles sur un réseau de confiance, comme vous le feriez pour une imprimante." },
    ],
    guidesTitle: "Guides",
    guidesAll: "Tous les guides",
    originTitle: "Construit en France, au grand jour",
    originBody: "Croom est né d’une envie : ne plus louer ses salles de réunion aux entreprises qui vendent les réunions. Il est construit par les personnes qui l’utilisent.",
    originBy: "Construit par",
    supportTitle: "Aidez à l’améliorer",
    supportBody: "Vous avez essayé Croom sur un téléviseur, une caméra ou un panneau que nous n’avons pas testés ? Dites-nous ce qui s’est passé.",
    supportIssue: "Ouvrir un ticket",
    supportContributing: "Lire le guide de contribution",
    cta: "Installer une salle",
    backHome: "Retour à l’accueil",
  },
  hardware: {
    title: "Le matériel d’une salle Croom",
    lead: "Croom est un logiciel. Vous achetez les éléments vous-même, et la plupart peuvent être du matériel que vous possédez déjà.",
    needTitle: "Ce qu’il vous faut",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "Une salle",
      note: "De quoi passer un premier appel.",
      items: [
        "Un Raspberry Pi 4 (4 Go) ou 5, ou un PC",
        "Un téléviseur, ou n’importe quel écran HDMI",
        "Une caméra USB avec micro",
        "Votre téléphone ou votre ordinateur portable, comme télécommande",
      ],
    },
    fleet: {
      title: "Plusieurs salles",
      note: "Ajoutez ce dont chaque salle a besoin.",
      items: [
        "Un écran de table : une tablette, ou un second Raspberry Pi avec un écran tactile",
        "Un afficheur de porte : n’importe quel petit écran doté d’un navigateur",
        "Le tableau de bord : n’importe quel ordinateur 64 bits qui fait tourner Docker",
        "Un fichier de configuration pour chaque salle",
      ],
    },
    firstCall: "Pour son premier appel, une salle a aussi besoin de son propre compte Google, ou des clés d’une application Zoom Meeting SDK.",
    tableTitle: "La salle de référence",
    tableLead: "La salle sur laquelle Croom a été développé et utilisé, et ce qui fonctionne aussi à chaque emplacement.",
    colPart: "Élément",
    colReference: "Dans la salle de référence",
    colOther: "Ce qui fonctionne aussi",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Appareil de la salle",
        reference: "Un Raspberry Pi 5, ou un Raspberry Pi 4 avec 4 Go de mémoire, sous Raspberry Pi OS 64 bits avec bureau (Bookworm ou Trixie).",
        other: "Un PC (x86-64) sous Debian 13 ou Ubuntu 24.04 LTS, installé sans bureau. Vérifié dans des conteneurs seulement, pas encore sur du vrai matériel PC.",
      },
      {
        part: "Caméra, micro et haut-parleur",
        reference: "Une Logitech MeetUp. Les commandes de caméra de Croom ont été développées avec elle.",
        other: "Toute caméra USB et tout haut-parleur de conférence USB permettent de rejoindre les réunions. Le panoramique, l’inclinaison, le zoom et « Frame people » demandent une caméra orientable.",
      },
      {
        part: "Téléviseur",
        reference: "Un téléviseur connecté LG webOS ou Samsung Tizen, pour que la table puisse l’allumer, changer son entrée et régler son volume.",
        other: "Un Sony Bravia, un Roku TV, un Fire TV ou un Google TV : voir le tableau ci-dessous. Tout autre écran HDMI affiche la réunion, mais ne peut pas être commandé depuis la table.",
      },
      {
        part: "Écran de table",
        reference: "Un second Raspberry Pi avec un écran tactile de 10,1 pouces.",
        other: "N’importe quelle tablette ou n’importe quel ordinateur portable doté d’un navigateur. Ou un PC sous Debian 13 avec un écran tactile, vérifié dans des conteneurs seulement.",
      },
      {
        part: "Afficheur de porte",
        reference: "Un panneau mural PoE SMT1019 sous Android 14, avec l’application Door Sign. Sa barre de LED s’allume à la couleur de l’état de la salle.",
        other: "N’importe quel petit écran doté d’un navigateur. La barre de LED n’existe que sur le panneau mural.",
      },
      {
        part: "Tableau de bord",
        reference: "Un Raspberry Pi 4 ou 5 avec au moins 4 Go de mémoire, qui ne fait que cela.",
        other: "N’importe quel ordinateur 64 bits qui fait tourner Docker. Ou Kubernetes, avec un chart Helm qui n’a jamais été installé sur un vrai cluster. Une salle seule n’a pas besoin de tableau de bord.",
      },
      {
        part: "Laptop mode",
        reference: "Un commutateur USB ATEN US234 et un relais câblé sur le Raspberry Pi. Un PC n’a pas de commutateur pour Laptop mode.",
        other: "Inutile si tous les appels de la salle passent par Zoom, Google Meet ou votre serveur Jitsi Meet.",
      },
    ],
    tvTitle: "Les téléviseurs que la table peut commander",
    tvLead: "N’importe quel écran HDMI affiche la réunion. Ces six-là peuvent aussi être allumés et commandés depuis la table, par votre réseau.",
    costTitle: "Ce que ça coûte",
    costParas: [
      "Le logiciel ne coûte rien. Il n’y a pas de licence par salle, par mois ou par utilisateur, et pas de formule payante.",
      "Vous payez le matériel, une seule fois. La page « Coût » détaille chaque élément avec son prix, et compare le total à celui des systèmes de salle sous licence.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "Ce que la table peut faire avec chaque type de téléviseur",
    colTv: "Téléviseur",
    colOn: "Allumer",
    colInput: "Changer d’entrée",
    colVolume: "Volume",
    colPointer: "Pointeur du téléviseur",
    colTested: "Testé",
    samsungInput: "« Input » ouvre le menu des sources du téléviseur lui-même.",
    tested: "Aucun des six n’a été essayé sur un vrai téléviseur par ce projet. Une salle confirme son propre téléviseur à la première utilisation.",
  },
  why: {
    title: "Pourquoi Croom existe",
    lead: "Une salle de réunion devrait fonctionner pour n’importe quelle réunion, sur du matériel qui vous appartient.",
    sections: [
      {
        title: "Une salle ne devrait pas appartenir à une seule plateforme",
        paras: [
          "La plupart des systèmes de salle sont vendus par les entreprises qui vendent les réunions. Ils coûtent des milliers d’euros par salle, puis une licence chaque mois. Et ils lient la salle à une seule plateforme.",
          "Nous pensons que c’est prendre les choses à l’envers. La salle est à vous. Elle devrait rejoindre la réunion à laquelle vous êtes invité.",
        ],
      },
      {
        title: "Un Raspberry Pi suffit",
        paras: [
          "Rejoindre une réunion vidéo n’est pas un travail lourd. Un Raspberry Pi derrière le téléviseur y suffit. Ajoutez une caméra avec micro et un navigateur sur la table, et vous avez une salle.",
        ],
      },
      {
        title: "Ouvert, pour que vous puissiez le lire et le corriger",
        paras: [
          "Dans une salle de réunion, il y a une caméra et un micro. Vous devriez pouvoir lire ce que fait le logiciel qui les pilote. Chaque ligne de Croom est publique, sous licence Apache 2.0.",
          "Si quelque chose ne convient pas à votre salle, vous pouvez le modifier, ou le demander à quelqu’un qui sait le faire. Personne n’a à attendre un fournisseur.",
        ],
      },
      {
        title: "Soyons honnêtes : il est jeune",
        paras: [
          "Croom ne rejoint pas encore Webex, et n’a jamais rejoint une vraie réunion Teams : son accès à Teams n’est testé que sur un simulateur. Les pages de la salle ne demandent aucune identification, et le HTTPS ne protège qu’un écran qui fait confiance à l’autorité propre à la salle : la place d’une salle est donc sur un réseau de confiance.",
          "L’essentiel de Croom a été développé et utilisé dans de vraies salles de réunion, sur un Raspberry Pi. Ce projet ne l’a pas encore vérifié lui-même sur du vrai matériel. Les parties les plus récentes ne sont testées que dans des conteneurs ou sur des simulateurs : le démarrage rapide, un PC comme ordinateur de la salle, le contrôle du téléviseur, le calendrier Microsoft 365 et Jitsi Meet. La page d’accueil indique ce qu’il en est pour chacune.",
        ],
      },
      {
        title: "Qui le construit",
        paras: [
          "Croom est construit en France par Amir Moradi, au grand jour : chaque modification est publique.",
          "Il s’appuie sur le travail d’autres personnes, qui sont remerciées dans le dépôt. Installez une salle, dites-nous ce qui s’est passé, et vous aidez vous aussi à le construire.",
        ],
      },
    ],
  },
  privacy: {
    title: "Confidentialité et sécurité",
    updated: "Mis à jour le 30 novembre 2026",
    lead: "Ce site ne garde rien sur vous. Une salle Croom n’a aucun cloud derrière elle. Voici ce que fait chacun des deux.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "Ce site",
        items: [
          "Il ne dépose aucun cookie.",
          "Il n’a ni mesure d’audience, ni publicité, ni pistage.",
          "Il ne charge rien depuis d’autres sites. Les polices, les images et les scripts viennent tous de croom.to.",
          "Il garde une seule chose dans votre navigateur : la langue que vous avez choisie. Rien d’autre n’est enregistré.",
        ],
      },
      {
        title: "Le formulaire de contact",
        paras: [
          "Le formulaire de contact envoie ce que vous écrivez, et l’heure de l’envoi, aux personnes qui maintiennent le projet. Rien d’autre n’est ajouté : ni cookie, ni identifiant, ni détail sur votre navigateur.",
          "Il passe par un petit relais à l’adresse contact.croom.to. C’est la seule adresse en dehors de croom.to que ce site est autorisé à joindre, et seulement quand vous appuyez sur « Envoyer le message ».",
        ],
      },
      {
        title: "À qui parle une salle",
        paras: [
          "Il n’y a ni serveur Croom, ni compte, ni télémétrie. Une salle ne nous envoie jamais rien. Elle parle à :",
        ],
        items: [
          "Zoom, pour rejoindre les réunions Zoom.",
          "Google, pour l’agenda de la salle et pour Google Meet.",
          "Un serveur Jitsi Meet, uniquement si vous en indiquez un : la salle charge la page de la réunion depuis ce serveur, et depuis aucun autre.",
          "Microsoft, uniquement si la salle lit un calendrier Microsoft 365.",
          "Votre propre tableau de bord, si vous en avez un.",
          "GitHub, pour chercher une version plus récente de Croom.",
          "Le flux public d’ESPN, uniquement si vous activez les scores de football américain sur l’afficheur de porte. Ils sont désactivés par défaut.",
        ],
      },
      {
        title: "Caméra et micro",
        paras: [
          "La caméra et le micro sont utilisés par la réunion, dans la page de la réunion elle-même, et par rien d’autre. Croom n’enregistre rien, ne transcrit rien et n’envoie rien nulle part.",
          "Sur le panneau mural SMT1019, l’application Door Sign peut servir de caméra pour UniFi Protect. Cette fonction est désactivée par défaut, et elle le reste tant que vous ne l’activez pas.",
        ],
      },
      {
        title: "Sur votre réseau",
        paras: [
          "Les pages de la salle sont ouvertes à toute personne présente sur le même réseau. C’est voulu : un écran de table et un afficheur de porte fonctionnent sans identification.",
          "Cela veut dire aussi que toute personne capable de joindre l’appareil de la salle sur le port 8080 peut piloter une réunion, et lire son titre, son lien et la liste des personnes présentes. Seul « Settings » (les réglages) est derrière un code PIN, de 4 à 8 chiffres.",
          "Les appareils communiquent en HTTP non chiffré et en HTTPS. Pour le HTTPS, chaque salle crée sa propre autorité de certification, sans service extérieur : un écran qui lui fait confiance échange avec la salle de façon chiffrée, et un écran qui ne lui fait pas confiance reçoit l’avertissement de son navigateur. L’application de l’afficheur de porte utilise encore HTTP non chiffré, et le HTTPS n’a pas été essayé sur de vrais appareils. Placez les salles sur un réseau de confiance, comme vous le feriez pour une imprimante.",
          "Le tableau de bord communique lui aussi en HTTP non chiffré. Un proxy inverse à vous peut placer devant lui TLS et l’authentification de votre organisation. Cela ne protège pas les pages de la salle sur le port 8080.",
        ],
      },
      {
        title: "Les clés",
        paras: [
          "La clé de l’agenda, les clés Zoom, la clé d’appairage du téléviseur et la clé propre à la salle pour le tableau de bord restent sur l’appareil de la salle, lisibles uniquement par le compte utilisateur de la salle. Elles ne nous sont pas envoyées, car il n’y a nulle part où les envoyer.",
        ],
      },
      {
        title: "Comment le vérifier vous-même",
        items: [
          "Le code source est public : le logiciel de la salle, l’application de l’afficheur de porte, le tableau de bord et ce site.",
          "Placez une salle sur un réseau que vous pouvez observer, et regardez ce qu’elle contacte.",
          "La politique de sécurité de ce site interdit à votre navigateur de se connecter ailleurs qu’à croom.to et au relais de contact.",
        ],
      },
    ],
    source: "Code source",
  },
  contact: {
    title: "Contact",
    lead: "Une question, une remarque sur du matériel ou une idée ? Écrivez aux personnes qui maintiennent Croom.",
    required: "obligatoire",
    name: "Nom",
    namePlaceholder: "Votre nom",
    email: "E-mail",
    emailPlaceholder: "you@example.com",
    type: "De quoi s’agit-il ?",
    typePlaceholder: "Choisissez",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "Question générale",
      technical: "Assistance technique",
      enterprise: "Demande d’entreprise",
      partnership: "Partenariat",
      contribution: "Contribuer au projet",
      other: "Autre",
    },
    organization: "Organisation",
    organizationPlaceholder: "Le nom de votre organisation",
    subject: "Objet",
    subjectPlaceholder: "Quelques mots",
    message: "Message",
    messagePlaceholder: "Dites-nous en plus",
    check: (a: number, b: number) => `Contrôle de sécurité : combien font ${a} + ${b} ?`,
    checkPlaceholder: "La réponse",
    checkHelp: "Cela écarte les envois automatiques.",
    submit: "Envoyer le message",
    sending: "Envoi…",
    note: "Le formulaire envoie ce que vous écrivez aux personnes qui maintiennent le projet, et rien d’autre.",
    successTitle: "Message envoyé",
    successBody: "Merci de nous avoir écrit. Nous répondons par e-mail.",
    errorTitle: "Le message n’a pas été envoyé",
    errorCheck: "Ce n’est pas la bonne réponse au contrôle de sécurité. En voici un nouveau.",
    errorGeneric: "Un problème est survenu en chemin. Réessayez plus tard, ou utilisez l’un des autres moyens ci-dessous.",
    otherTitle: "Autres moyens de nous joindre",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Questions, idées et échanges autour de Croom, en public.",
    issuesTitle: "Signaler un problème",
    issuesBody: "Vous avez trouvé un bug, ou essayé du matériel que nous n’avons pas testé ? Ouvrez un ticket sur GitHub.",
  },
  guidesUi: {
    title: "Guides",
    lead: "Installez une salle pas à pas : le Raspberry Pi, l’agenda, Zoom, Google Meet, Jitsi Meet, l’afficheur de porte, le téléviseur et le tableau de bord.",
    read: "Lire le guide",
    faqTitle: "Questions fréquentes",
    related: "À lire ensuite",
    cta: "Obtenir Croom sur GitHub",
    ctaNote: "Gratuit et open source. Aucun compte Croom, et rien à payer par salle.",
    updated: (date: string) => `Mis à jour le ${date}`,
    allGuides: "Tous les guides",
  },
  compareUi: {
    title: "Croom face aux autres systèmes de salle de réunion",
    lead: "Des comparatifs clairs et vérifiés avec les systèmes de salle les plus utilisés : ce que coûte une salle, quelles réunions elle rejoint, et quand un autre système est le meilleur choix.",
    read: "Lire le comparatif",
    verdictTitle: "En bref",
    tableTitle: "Côte à côte",
    criterion: "Critère",
    edgeCroom: "Avantage Croom",
    edgeOther: (name: string) => `Avantage ${name}`,
    chooseOther: (name: string) => `Quand ${name} est le meilleur choix`,
    chooseCroom: "Quand Croom est le meilleur choix",
    sourcesTitle: "Sources",
    checked: (date: string) =>
      `Faits vérifiés le ${date} sur les pages publiques de chaque éditeur. Les produits évoluent : si une information n’est plus à jour, signalez-le sur GitHub et nous la corrigerons.`,
    disclosure: "Rédigé par les personnes qui font Croom. Nous visons des faits exacts et une comparaison équitable : chaque affirmation sur un autre produit renvoie à sa source.",
    allComparisons: "Tous les comparatifs",
    related: "Autres comparatifs",
  },
  footer: {
    tagline: "La salle de réunion qui tourne sur un Raspberry Pi. Gratuite et open source.",
    /** One line that explains the name. */
    name: "Croom : une salle de réunion bien à vous",
    builtBy: "Construit en France par",
    icons: "Icônes",
    typeface: "Police",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Remerciements",
    source: "Code source",
    /** Followed by a link to Cachety. */
    licenseSite: "Code du site sous AGPL-3.0, issu de",
    licenseCroom: "Croom lui-même sous Apache-2.0",
  },
  notFound: {
    message: "Cette page n’existe pas.",
    back: "Retour à Croom",
  },
};
