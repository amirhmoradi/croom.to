import type { Guide } from "./types";

// French guides (fr), translated from lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// The product’s screens are in English: the names of its buttons and screens stay in English,
// between guillemets, with a French gloss in parentheses on first mention.
// 10.0.0.21 stands for the room device’s address and 10.0.0.50 for the dashboard’s, as in the manuals.

export const GUIDES_FR: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "Comment transformer un Raspberry Pi en système de salle de réunion",
    metaTitle: "Transformer un Raspberry Pi en système de salle de réunion",
    description:
      "Faites d’un Raspberry Pi un système de salle de réunion : une commande, l’adresse sur le téléviseur, un premier appel, les écrans de table et de porte.",
    intro:
      "Croom transforme un Raspberry Pi, placé derrière le téléviseur de la salle, en système de salle de réunion pour Zoom et Google Meet. Commencez par le démarrage rapide : une salle, une commande. Pour plusieurs salles, chaque salle reçoit une configuration préparée, décrite plus bas.",
    body: [
      { type: "h2", text: "Ce qu’il vous faut" },
      {
        type: "list",
        items: [
          "Un Raspberry Pi 4 (4 Go) ou un Pi 5, l’alimentation officielle et une carte microSD de 32 Go. Un PC peut le remplacer, sous Debian 13 ou Ubuntu 24.04 LTS installé sans bureau : cette installation est vérifiée dans des conteneurs seulement, pas encore sur du vrai matériel PC.",
          "Un câble HDMI vers le téléviseur de la salle, ainsi qu’une caméra et un haut-parleur de conférence USB. Croom est développé avec la Logitech MeetUp ; toute caméra USB et tout haut-parleur de conférence USB permettent de rejoindre les réunions.",
          "Votre téléphone ou votre ordinateur portable, sur le même réseau que l’ordinateur de la salle.",
          "Pour le premier appel, l’un des deux : un compte Google pour la salle, pour rejoindre Google Meet, ou les clés d’une application Zoom Meeting SDK, pour rejoindre Zoom.",
        ],
      },
      { type: "h2", text: "Écrire Raspberry Pi OS sur la carte" },
      {
        type: "steps",
        items: [
          "Sur votre ordinateur, ouvrez Raspberry Pi Imager. Choisissez votre modèle de Pi, puis Raspberry Pi OS (64-bit) avec bureau, et votre carte microSD.",
          "Quand Imager propose de personnaliser le système, définissez un nom d’hôte comme croom-room-1, le nom d’utilisateur pi avec un mot de passe que vous conservez, votre réseau Wi-Fi et votre fuseau horaire, et activez SSH. Écrivez la carte.",
          "Insérez la carte dans le Pi. Branchez le téléviseur en HDMI, la caméra et le haut-parleur de conférence en USB, puis l’alimentation. Attendez que le bureau apparaisse sur le téléviseur.",
          "Ouvrez « Preferences » (Préférences), puis « Raspberry Pi Configuration », puis « System », et activez « Auto Login » (connexion automatique), pour que la salle redémarre toute seule après une coupure de courant.",
        ],
      },
      { type: "h2", text: "Démarrage rapide : une salle" },
      {
        type: "p",
        text: "Ouvrez un terminal sur l’ordinateur de la salle, ou connectez-vous en SSH, avec son compte utilisateur habituel. Il n’y a aucun fichier à modifier :",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Comptez plusieurs minutes : la commande télécharge le logiciel de la salle et un navigateur. Sans nom, la salle prend le nom de la machine. Pour lui en donner un, terminez plutôt la première ligne ainsi :",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Après le redémarrage, le téléviseur affiche « Set up this room » (configurer cette salle) et l’adresse de la page de la salle en gros caractères, avec, à côté, la même adresse sous forme de code QR.",
          "Ouvrez l’adresse sur votre téléphone ou votre ordinateur portable, ou visez le code avec l’appareil photo de votre téléphone. Sur une nouvelle salle, la page de la salle affiche « Get started » (pour commencer).",
          "Pour Google Meet, touchez « Sign in to Google » (se connecter à Google). La première fois, vous choisissez un code PIN de 4 à 8 chiffres. La page de connexion de Google s’ouvre sur le téléviseur, votre téléphone lui sert de pavé tactile, et « Type on the TV » (écrire sur le téléviseur) fait apparaître un clavier. Connectez-vous avec le compte Google de la salle, puis touchez « Done » (terminé).",
          "Pour Zoom, touchez « Add Zoom keys » (ajouter les clés Zoom), puis « Type the keys » (saisir les clés). Saisissez la clé SDK et le secret SDK, touchez « Save the keys » (enregistrer les clés), puis « Restart now » (redémarrer maintenant).",
          "Sous « Join with a link » (rejoindre avec un lien), collez un lien ou saisissez un identifiant de réunion Zoom ou un code Meet, puis touchez « Join » (rejoindre). Le téléviseur affiche la réunion, et votre téléphone ses commandes.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Après le premier appel de la salle, le téléviseur revient à son écran de veille et « Get started » disparaît de la page de la salle. Un agenda, le contrôle du téléviseur, un écran de table, un afficheur de porte et le tableau de bord peuvent chacun s’ajouter plus tard : tout se trouve sous « Options », puis « Settings » (les réglages).",
      },
      {
        type: "warning",
        text: "Soyons honnêtes : le projet n’a pas encore essayé le démarrage rapide sur du vrai matériel. Il est exécuté dans un conteneur Debian 13 à chaque modification, jusqu’à l’adresse sur le téléviseur et « Get started » sur la page de la salle.",
      },
      { type: "h2", text: "Plusieurs salles : une configuration préparée" },
      {
        type: "p",
        text: "Pour un parc de salles, installez d’abord le tableau de bord Croom : la configuration de chaque salle demande son adresse et un jeton. Donnez à chaque Pi une adresse fixe sur votre routeur (une réservation DHCP), pour que les autres écrans le retrouvent toujours. Ensuite, dans un terminal sur le Pi, avec le compte utilisateur du bureau, récupérez le logiciel et créez le fichier de configuration de la salle :",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "Dans le fichier, indiquez le nom de la salle et remplacez les trois valeurs REPLACE : l’adresse du tableau de bord sur le port 3001, le jeton d’inscription fourni par la page Provisioning du tableau de bord, et l’adresse de l’agenda Google de la salle. Si vous laissez l’adresse de l’agenda telle quelle, la salle ne fonctionne qu’avec des liens saisis, jusqu’à ce que vous l’ajoutiez dans « Settings » (les réglages). Ensuite, installez et démarrez la salle :",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "L’installateur prend 10 à 20 minutes. Lancez-le avec sudo depuis le compte de l’utilisateur du bureau, car le service tourne sous cet utilisateur. Une fois le service démarré, l’écran de veille de la salle remplit le téléviseur avec le nom de la salle, son état et l’heure.",
      },
      {
        type: "p",
        text: "Ouvrez ensuite http://croom-room-1.local:8080, ou l’adresse IP du Pi suivie de « :8080 », sur un ordinateur portable ou un téléphone connecté au réseau du bureau. Touchez « Options », puis « Settings » : la première fois, il vous est demandé de choisir un code PIN de 4 à 8 chiffres, qui ouvre tous les réglages de la salle. Soyons honnêtes : une première tentative peut être refusée. Zoom refuse la salle en tant qu’invité automatisé tant que ses clés Zoom ne sont pas sur l’appareil, et Google Meet demande que la salle soit connectée une fois avec son propre utilisateur Google Workspace. Chacun a son guide, tout comme Google Agenda.",
      },
      { type: "h2", text: "Relier un écran de table et un afficheur de porte à l’appareil" },
      {
        type: "p",
        text: "Aucun des deux écrans n’est câblé au Pi : chacun a seulement besoin d’un navigateur, d’une alimentation et du réseau. Pour un écran de table sur un second Raspberry Pi avec écran tactile, clonez le dépôt dessus comme ci-dessus et lancez cette commande avec l’adresse du Pi de la salle :",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "La page de la salle s’ouvre alors en plein écran à chaque ouverture de session, avec son propre clavier à l’écran. Sur cette page, touchez « Options », puis « Settings », puis « Software », et touchez « Allow » (autoriser) à côté du nouveau Pi, sous « Devices waiting to join » (appareils en attente). Sur une tablette, réglez la page de démarrage du navigateur kiosque sur la même adresse. Pour la porte, réglez la page de démarrage d’un petit écran sur cette adresse terminée par /sign, par exemple http://10.0.0.21:8080/sign. Utilisez l’adresse IP sur les écrans : beaucoup de tablettes ne savent pas résoudre les noms en .local.",
      },
      {
        type: "warning",
        text: "Les pages de la salle sont ouvertes sur le réseau local, c’est voulu, et en HTTP non chiffré. Toute personne capable de joindre le port 8080 peut piloter une réunion et lire son titre. Seul « Settings » est derrière le code PIN. Placez les salles sur un réseau de confiance.",
      },
    ],
    faq: [
      {
        q: "De quel Raspberry Pi et de quel système a-t-il besoin ?",
        a: "Un Raspberry Pi 4 avec 4 Go ou un Pi 5, sous Raspberry Pi OS 64 bits avec bureau, Bookworm ou Trixie. Ou un PC (x86-64) sous Debian 13 ou Ubuntu 24.04 LTS, installé sans bureau : cette installation est vérifiée dans des conteneurs seulement, et un PC n’a pas de commutateur pour Laptop mode.",
      },
      {
        q: "La salle rejoint-elle les réunions toute seule ?",
        a: "Non. Rien ne rejoint ni ne quitte une réunion tout seul. Quelqu’un appuie sur « Join now » (rejoindre maintenant), proposé à partir de dix minutes avant une réservation.",
      },
      {
        q: "Peut-elle rejoindre Microsoft Teams ou Webex ?",
        a: "Pas encore. La salle rejoint Zoom et Google Meet. Pour les autres appels, Laptop mode (le mode ordinateur portable) peut prêter la caméra et le téléviseur de la salle à un ordinateur portable posé sur la table, dans les salles équipées de son commutateur USB.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "Comment relier une salle de réunion à Google Agenda",
    metaTitle: "Relier une salle de réunion à Google Agenda",
    description:
      "Affichez les réservations Google Agenda d’une salle sur ses écrans : ressources, un compte de service et sa clé, partage de chaque agenda, vérification.",
    intro:
      "Croom lit l’agenda Google Workspace propre à chaque salle : les réservations s’affichent sur l’écran de table et sur l’afficheur de porte, et « Join now » (rejoindre maintenant) permet de les rejoindre. La partie Google se fait une fois pour toutes les salles et prend environ 30 minutes. La partie sur l’appareil prend environ cinq minutes par salle.",
    body: [
      { type: "h2", text: "Créer les salles comme ressources" },
      {
        type: "p",
        text: "Il vous faut un super-administrateur Google Workspace, ou quelqu’un qui peut gérer « Buildings and resources » (Bâtiments et ressources) et créer un projet Google Cloud.",
      },
      {
        type: "steps",
        items: [
          "Ouvrez la console d’administration à l’adresse admin.google.com, puis « Directory » (Annuaire), puis « Buildings and resources », puis « Manage resources » (Gérer les ressources).",
          "Sous « Buildings » (Bâtiments), appuyez une fois sur « Add building » (Ajouter un bâtiment) et renseignez le nom, l’adresse et les étages.",
          "Sous « Resources » (Ressources), appuyez sur « Add new resource » (Ajouter une ressource) pour chaque salle. Choisissez la catégorie « Meeting space (room) » et le type « Conference room », et donnez-lui le même nom que celui utilisé par l’appareil, par exemple Room 1.",
          "Ouvrez chaque salle et copiez son « Resource email » (adresse e-mail de la ressource), qui se termine par @resource.calendar.google.com. C’est l’adresse de l’agenda de la salle.",
        ],
      },
      { type: "h2", text: "Créer un compte de service et sa clé" },
      {
        type: "steps",
        items: [
          "Ouvrez la console Cloud à l’adresse console.cloud.google.com, créez un projet nommé Croom et vérifiez qu’il est sélectionné.",
          "Allez dans « APIs & Services » (API et services), puis « Library » (Bibliothèque), cherchez Google Calendar API et appuyez sur « Enable » (Activer).",
          "Allez dans « IAM & Admin » (IAM et administration), puis « Service accounts » (Comptes de service). Appuyez sur « Create service account », nommez-le croom-rooms, appuyez sur « Create and continue », passez l’étape des rôles, puis appuyez sur « Done ».",
          "Ouvrez le compte, allez dans « Keys » (Clés), appuyez sur « Add key », puis sur « Create new key », et choisissez JSON. Un fichier est téléchargé. Renommez-le google-service-account.json.",
          "Copiez l’adresse e-mail du compte. Elle se termine par .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "Si Google indique que la création de clés n’est pas autorisée, c’est que la règle d’organisation « Disable service account key creation » est active, ce qui est le réglage par défaut des organisations Google Cloud récentes. Dans « IAM & Admin », puis « Organization policies » (Règles d’administration), désactivez son application pour le projet Croom et créez de nouveau la clé.",
      },
      {
        type: "warning",
        text: "La clé est un mot de passe pour les agendas des salles. Ne la faites passer ni par e-mail ni par messagerie, copiez-la directement sur les appareils, puis supprimez l’exemplaire téléchargé.",
      },
      { type: "h2", text: "Partager l’agenda de chaque salle" },
      {
        type: "steps",
        items: [
          "Une seule fois, dans la console d’administration, allez dans « Apps » (Applications), puis « Google Workspace », puis « Calendar » (Agenda), puis « Sharing settings » (Paramètres de partage). Sous « External sharing options for secondary calendars », choisissez « Share all information, and outsiders can change calendars ». Les agendas de salle comptent comme des agendas secondaires, et le compte de service est une adresse extérieure.",
          "Ouvrez calendar.google.com. À côté de « Other calendars » (Autres agendas), appuyez sur +, choisissez « Browse resources » (Parcourir les ressources) et cochez les salles.",
          "Pour chaque salle, ouvrez « Settings and sharing » (Paramètres et partage). Sous « Share with specific people or groups », ajoutez l’adresse e-mail du compte de service et choisissez l’autorisation « Make changes to events » (Apporter des modifications aux événements).",
        ],
      },
      {
        type: "p",
        text: "« Make changes to events » est l’autorisation supplémentaire qu’exige la réservation depuis les écrans. Une salle partagée avec « See all event details » (Afficher tous les détails des événements) affiche ses réservations, mais on ne peut la réserver ni sur l’afficheur de porte ni sur la table : ce qui y est réservé reste sur l’appareil jusqu’à ce que le partage soit modifié.",
      },
      { type: "h2", text: "Déposer la clé sur l’appareil depuis « Settings »" },
      {
        type: "steps",
        items: [
          "Sur l’écran de table, ou dans le navigateur d’un ordinateur portable à l’adresse de la page de la salle, touchez « Options », puis « Settings » (les réglages), saisissez le code PIN et ouvrez « Calendar ».",
          "Saisissez l’adresse de l’agenda de la salle.",
          "Fournissez la clé avec « Upload » depuis un ordinateur portable, ou avec « From USB stick », le fichier .json étant placé à la racine d’une clé USB branchée sur le Pi de la salle. Ensuite, la page indique seulement à qui appartient la clé et quand elle a été enregistrée.",
          "La page affiche « Saved: applies after a restart » (enregistré, s’applique après un redémarrage). Touchez « Restart now » (redémarrer maintenant).",
        ],
      },
      { type: "h2", text: "Vérifier" },
      {
        type: "p",
        text: "Ouvrez « Settings », puis « Check », et touchez « Calendar ». La réponse nomme le compte avec lequel la connexion s’est faite, l’agenda de la salle et les prochaines réservations, et indique si l’afficheur de porte et la page de la salle peuvent réserver dans cet agenda. La même vérification se lance depuis un terminal sur le Pi :",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Créez ensuite dans Google Agenda un événement d’essai qui commence dans quelques minutes, avec la salle ajoutée sous « Rooms » (Salles) et un lien Google Meet ou Zoom. En moins d’une minute, la page de la salle l’affiche sous « Today », et dix minutes avant le début elle propose « Join now ».",
      },
    ],
    faq: [
      {
        q: "Est-ce que cela fonctionne sans Google Workspace ?",
        a: "Ce guide en a besoin : chaque salle est une ressource de type salle dans la console d’administration Google Workspace. À la place, une salle peut lire une boîte aux lettres de salle Microsoft 365. Elle affiche alors les réservations et permet de les rejoindre, mais elle ne peut pas réserver depuis ses propres écrans, et cette voie est testée sur un simulateur seulement. Les étapes figurent dans docs/reference.md dans le dépôt.",
      },
      {
        q: "Que peut faire la clé ?",
        a: "Elle peut seulement lire les agendas que vous avez partagés avec elle, et y réserver. Elle reste sur l’appareil de la salle. Pour lui retirer son accès, supprimez la clé sur la page « Keys » du compte de service, dans la console Cloud.",
      },
      {
        q: "Que se passe-t-il quand Google est injoignable ?",
        a: "La salle garde une copie locale de sa journée et continue de fonctionner. Les réservations faites sur ses écrans sont conservées sur l’appareil, puis envoyées à Google Agenda dès qu’il est de nouveau joignable.",
      },
      {
        q: "Pourquoi une réservation n’apparaît-elle pas sur les écrans de la salle ?",
        a: "La salle n’a pas été ajoutée à l’événement, la salle l’a refusé parce que ce créneau était déjà pris, ou il a lieu dans plus de 7 jours. Les réservations annulées ne s’affichent jamais.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "Comment faire rejoindre Google Meet à une salle de réunion sans que personne ne se connecte",
    metaTitle: "Rejoindre Google Meet depuis un appareil de salle",
    description:
      "Google Meet refuse les invités automatisés. Donnez à chaque salle son utilisateur Workspace, empêchez sa session d’expirer, connectez-la une fois.",
    intro:
      "Google Meet refuse les invités qui arrivent par un navigateur automatisé, et c’est ainsi qu’un appareil de salle rejoint une réunion. La solution : donner à chaque salle son propre utilisateur Google Workspace et la connecter une seule fois. Ensuite, les personnes présentes dans la salle n’ont qu’à appuyer sur « Join now » (rejoindre maintenant).",
    body: [
      { type: "h2", text: "Pourquoi Meet refuse un invité automatisé" },
      {
        type: "p",
        text: "Meet accepte comme invité le navigateur d’une personne. Il refuse ce même navigateur quand c’est un logiciel qui le pilote, avec le message « You can’t join this video call » (vous ne pouvez pas participer à cet appel vidéo), parce qu’un navigateur piloté annonce qu’il est automatisé. Croom ne déguise jamais son navigateur pour contourner ce refus. À la place, la salle rejoint la réunion connectée en tant qu’utilisateur Workspace, depuis un profil de navigateur conservé sur l’appareil. Une salle connectée rejoint les réunions de votre organisation sans demander à entrer, et demande à rejoindre celles de tous les autres sous son propre nom.",
      },
      { type: "h2", text: "Un utilisateur Workspace par salle" },
      {
        type: "steps",
        items: [
          "Dans la console d’administration, ouvrez « Directory » (Annuaire), puis « Users » (Utilisateurs), puis « Add new user » (Ajouter un utilisateur). Par exemple : prénom Room, nom 1, adresse e-mail principale room1@example.com.",
          "Définissez vous-même un mot de passe robuste, plutôt que de laisser Google en générer un qu’il faudrait changer à la première connexion.",
          "Recommencez pour chaque salle. Le nom affiché est ce que voient les organisateurs quand la salle rejoint une réunion : gardez donc le nom de la salle.",
        ],
      },
      {
        type: "p",
        text: "Cela coûte une licence utilisateur Workspace par salle ; celle de n’importe quelle édition convient. Un seul compte partagé par toutes les salles revient moins cher, mais toutes les salles apparaissent alors sous un même nom dans les appels, et personne ne peut dire laquelle est laquelle.",
      },
      { type: "h2", text: "Des sessions qui n’expirent pas" },
      {
        type: "steps",
        items: [
          "Dans « Directory », puis « Organizational units » (Unités organisationnelles), créez une unité nommée Meeting rooms. Sélectionnez les utilisateurs des salles dans la liste des utilisateurs et déplacez-les dans cette unité avec « Change organizational unit ».",
          "Dans « Security » (Sécurité), puis « Access and data control », puis « Google session control », sélectionnez l’unité Meeting rooms et réglez la durée de la session Web pour qu’elle n’expire jamais, ou sur le choix le plus long proposé.",
          "Dans « Security », puis « Authentication », puis « 2-Step Verification » (Validation en deux étapes), pour la même unité : autorisez les utilisateurs à l’activer, mais ne l’imposez pas, afin que la connexion unique ne demande que le mot de passe.",
        ],
      },
      {
        type: "warning",
        text: "Sans ce réglage de session, Google déconnecte les salles à son propre rythme, et quelqu’un doit reconnecter chacune d’elles. Si une salle est déconnectée toutes les deux semaines environ, c’est que le réglage n’est pas appliqué à l’unité Meeting rooms.",
      },
      { type: "h2", text: "La connexion unique, depuis la table, sur le téléviseur" },
      {
        type: "steps",
        items: [
          "Sur l’écran de table, touchez « Options », puis « Settings » (les réglages), saisissez le code PIN et ouvrez « Meetings ». Si la salle n’a pas encore de dossier de connexion, touchez « Use /var/lib/croom/meet-profile », puis « Restart now » (redémarrer maintenant).",
          "Touchez « Sign in to Google » (se connecter à Google). La page de connexion de Google remplit le téléviseur, et la table affiche un pavé tactile plein écran avec « Type on the TV » (écrire sur le téléviseur), « Done » (terminé) et « Cancel » (annuler).",
          "Avec le pavé tactile, cliquez sur le champ de l’adresse e-mail sur le téléviseur, puis utilisez « Type on the TV » pour saisir l’adresse de la salle, par exemple room1@example.com. Saisissez le mot de passe et acceptez les demandes de Google de la même façon.",
          "Quand Google affiche le compte, touchez « Done ». La table indique « Signed in as » (connecté en tant que), suivi de l’adresse, et le téléviseur retrouve son écran de veille.",
        ],
      },
      {
        type: "p",
        text: "« Cancel », ou 15 minutes sans toucher l’écran, ne change rien. La connexion est refusée tant que la salle est en réunion. Quand la table ne peut pas servir, la même connexion se lance depuis un terminal, par VNC, après avoir arrêté le service de la salle. Ici, pi est l’utilisateur sous lequel tourne le service :",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Tester" },
      {
        type: "p",
        text: "Lancez une réunion depuis un compte de votre organisation, saisissez son code ou son lien sur l’écran de table et appuyez sur « Join » (rejoindre). La salle est dans l’appel en une quinzaine de secondes, et personne n’a besoin de l’admettre. Pour une réunion organisée par une autre organisation ou par un compte Google personnel, la salle demande à participer sous son propre nom, et l’organisateur a cinq minutes pour l’admettre.",
      },
      {
        type: "p",
        text: "Une limite à connaître : les libellés anglais des boutons que la salle cherche sur la page d’appel de Meet ne sont pas encore confirmés sur un véritable appareil de salle. Une commande dont le bouton est introuvable est masquée plutôt qu’actionnée à tort.",
      },
    ],
    faq: [
      {
        q: "Que peut faire la salle depuis la table dans un appel Meet ?",
        a: "Micro, caméra, main levée, sous-titres, disposition, réactions, liste des participants avec « Pin » (épingler), discussion et actions de l’organisateur. La table n’affiche que ce que Meet propose à la salle à ce moment-là.",
      },
      {
        q: "Où la session connectée est-elle conservée ?",
        a: "Sur l’appareil de la salle, dans /var/lib/croom/meet-profile, un dossier qui appartient à l’utilisateur du service de la salle et à personne d’autre. Pour retirer son accès à une salle, suspendez son utilisateur dans la console d’administration.",
      },
      {
        q: "La page de la salle indique que la connexion a expiré ou n’a jamais été faite. Que faire ?",
        a: "La page de connexion de Google s’est affichée à la place de la réunion. Refaites « Sign in to Google » dans « Settings », puis « Meetings ».",
      },
      {
        q: "Google demande un téléphone ou un second facteur pendant la connexion. Pourquoi ?",
        a: "La validation en deux étapes est imposée aux utilisateurs des salles. Réglez l’unité Meeting rooms pour l’autoriser sans l’imposer, attendez quelques minutes et réessayez.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "Comment rejoindre des réunions Zoom depuis un Raspberry Pi",
    metaTitle: "Rejoindre des réunions Zoom depuis un Raspberry Pi",
    description:
      "Zoom bloque les invités automatisés dans son client Web. Une salle sur Raspberry Pi passe par le Meeting SDK : application, examen de Zoom, identifiants.",
    intro:
      "Une salle Croom rejoint Zoom par le Meeting SDK de Zoom, la voie que Zoom prend en charge pour un client sur mesure. Les réunions de votre propre compte Zoom fonctionnent dès que les clés de l’application SDK sont sur l’appareil. Les réunions organisées par d’autres comptes exigent d’abord l’examen de Zoom, et cela prend des semaines.",
    body: [
      { type: "h2", text: "Pourquoi le client Web public refuse la salle" },
      {
        type: "p",
        text: "Un appareil de salle n’a personne au clavier : c’est donc un logiciel qui pilote son navigateur. Le client Web public de Zoom répond à un tel navigateur par « Automated bots aren’t allowed to join this meeting » (les robots automatisés ne sont pas autorisés à rejoindre cette réunion). C’est la politique de Zoom, pas un problème de mise en page, et Croom ne déguise pas son navigateur pour la contourner. Une salle sans fichier d’identifiants se rabat sur ce client Web, et Zoom la bloque.",
      },
      { type: "h2", text: "Créer l’application Meeting SDK" },
      {
        type: "steps",
        items: [
          "Connectez-vous à l’App Marketplace, à l’adresse marketplace.zoom.us, en tant que propriétaire du compte, ou en tant qu’administrateur dont le rôle possède l’autorisation « Zoom for developers ». Ouvrez « Develop » et choisissez « Build App ».",
          "Choisissez « General App » et appuyez sur « Create ». Zoom a intégré son ancien type d’application Meeting SDK à la General App.",
          "Dans « Basic Information », donnez-lui un nom, par exemple Croom rooms, et choisissez « Admin-managed ».",
          "Ouvrez « Features » et son onglet « Embed », activez « Meeting SDK » et enregistrez. Laissez désactivés les trois interrupteurs situés en dessous.",
          "Dans « Scopes », ajoutez user:read:zak:admin. Le parcours de création ne continue pas si la page « Scopes » est vide.",
          "Sous « App Credentials », copiez le Client ID et le Client Secret de développement (Development).",
        ],
      },
      { type: "h2", text: "Ce qui fonctionne tout de suite avec votre propre compte" },
      {
        type: "p",
        text: "La paire de clés de développement rejoint immédiatement les réunions organisées sur votre propre compte Zoom. Si ce sont les seules réunions que rejoignent vos salles, mettez les deux clés sur l’appareil et arrêtez-vous là.",
      },
      { type: "h2", text: "Ce qu’ajoute l’examen de Zoom" },
      {
        type: "p",
        text: "Zoom ne laisse une application SDK rejoindre des réunions organisées par d’autres comptes qu’une fois l’application examinée par Zoom et, depuis mars 2026, seulement en tant qu’utilisateur Zoom connecté. Pour les réunions de clients et de fournisseurs, il vous faut trois choses de plus :",
      },
      {
        type: "list",
        items: [
          "L’examen. Choisissez « Request to publish » pour l’application, remplissez la fiche de présentation et un court Technical Design Document (document de conception technique), sélectionnez le public « External Zoom users » et envoyez la demande. Après l’approbation, passez l’application en « Unlisted » (non répertoriée) et utilisez son Client ID et son Client Secret de production (Production).",
          "Une application Server-to-Server OAuth avec les scopes user:read:zak:admin et user:read:token:admin, activée. Copiez son Account ID, son Client ID et son Client Secret.",
          "Un utilisateur Zoom pour chaque salle, de type Basic, avec le nom de la salle comme nom affiché.",
        ],
      },
      {
        type: "p",
        text: "Les délais à prévoir : l’examen prend des semaines, et Zoom demande aux développeurs de déposer leur demande au moins un mois à l’avance. Zoom a voulu que les pages de documentation, de confidentialité et de conditions d’utilisation soient sur un domaine vérifié qui vous appartient, ainsi qu’une vidéo de démonstration ou une session en direct montrant une salle qui rejoint une réunion. Chaque organisation dépose sa propre application ; il n’existe pas d’application Croom partagée. Un dossier complet à reprendre se trouve dans deploy/zoom-marketplace/ dans le dépôt.",
      },
      {
        type: "warning",
        text: "La voie des organisateurs extérieurs n’est pas encore vérifiée sur une vraie réunion organisée par un autre compte. Si Zoom refuse encore après l’approbation, la solution de repli est l’autorisation OAuth propre à l’application SDK, qui n’est pas développée.",
      },
      { type: "h2", text: "Le fichier d’identifiants" },
      {
        type: "p",
        text: "Copiez deploy/rooms/zoom-credentials.example.json sous le nom zoom-credentials.json. Renseignez toujours sdk_client_id et sdk_client_secret, et renseignez account_id, s2s_client_id, s2s_client_secret et room_user pour les réunions extérieures. Ces quatre-là vont ensemble : renseignez-les tous ou aucun. Chaque salle a son propre fichier, car room_user diffère.",
      },
      {
        type: "steps",
        items: [
          "Sur l’écran de table, touchez « Options », puis « Settings » (les réglages), saisissez le code PIN et ouvrez « Meetings ».",
          "Fournissez le fichier en l’envoyant depuis un ordinateur portable ou depuis une clé USB branchée sur le Pi de la salle, ou touchez « Type the keys » (saisir les clés) pour les deux clés SDK.",
          "Touchez « Restart now » (redémarrer maintenant).",
          "Ouvrez « Check » et touchez « Zoom keys ». La réponse se termine par « Ready » (prêt).",
        ],
      },
      {
        type: "p",
        text: "La même vérification se lance depuis un terminal sur le Pi :",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "Chaque salle a-t-elle besoin d’une licence Zoom payante ?",
        a: "Non. L’utilisateur Zoom de la salle est un utilisateur Basic, gratuit sur un compte payant. Il n’organise jamais rien.",
      },
      {
        q: "L’application sera-t-elle publique après l’examen de Zoom ?",
        a: "Non. Examinée ne veut pas dire publique. Vous passez l’application en « Unlisted » (non répertoriée) après l’approbation. Elle n’a ni écran ni connexion qui lui soient propres : elle est donc inutilisable sans les identifiants présents sur vos appareils.",
      },
      {
        q: "Que peut faire la salle depuis la table dans une réunion Zoom ?",
        a: "Micro, caméra, main levée, réactions, sous-titres, vue galerie ou intervenant, masquage de sa propre image, participants, discussion (lecture seule), commandes de l’organisateur, et « Magnify » (agrandir) pour agrandir un écran partagé jusqu’à 4 fois. Les libellés des boutons qu’elle cherche ont été relevés dans les fichiers du client Web 6.5.0 de Zoom, pas encore dans une vraie réunion ; une commande dont le bouton est introuvable est masquée plutôt qu’actionnée à tort.",
      },
      {
        q: "Où va le code secret de la réunion ?",
        a: "Il peut se trouver dans le lien, dans le texte de l’invitation collé dans la réservation, ou être saisi dans le champ « Passcode » qui apparaît sur l’écran de table pour un identifiant de réunion seul ou un lien qui n’en contient pas.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "Comment afficher si une salle de réunion est libre sur un écran près de la porte",
    metaTitle: "Afficher si une salle est libre sur un écran de porte",
    description:
      "Un afficheur à la porte de la salle : un navigateur sur /sign, états vert, orange et rouge, réservation sur place, barre lumineuse du panneau SMT1019.",
    intro:
      "Chaque salle Croom sert une page d’afficheur de porte qui indique si la salle est libre, qui l’occupe et jusqu’à quand. N’importe quel petit écran doté d’un navigateur peut l’afficher. Sur un panneau mural SMT1019, une application allume aussi le pourtour du panneau à la couleur de l’état.",
    body: [
      { type: "h2", text: "N’importe quel navigateur sur /sign" },
      {
        type: "steps",
        items: [
          "Placez un petit écran près de la porte, sur un réseau qui peut joindre l’appareil de la salle. Il n’a besoin que d’une alimentation et du réseau, en PoE ou en Wi-Fi.",
          "Réglez la page de démarrage de son navigateur sur l’adresse de l’appareil de la salle, port 8080, suivie de /sign. Par exemple : http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "L’afficheur montre le nom de la salle, le nom de l’organisation à côté du logo, l’heure et la date, et les trois prochaines réservations du jour ; « This week » (cette semaine) montre les sept prochains jours. La page ne demande aucune identification : elle est faite pour le réseau du bureau uniquement. Ses boutons demandent un écran tactile.",
      },
      { type: "h2", text: "Les couleurs et ce qu’elles veulent dire" },
      {
        type: "list",
        items: [
          "Vert : libre. Rien n’est en cours et rien ne commence dans les dix minutes. La pastille indique, par exemple, « Free until 1:00 PM » (libre jusqu’à 13 h).",
          "Orange : commence bientôt. Une réservation débute dans les dix minutes.",
          "Rouge : occupée ou réservée. Une réunion ou une réservation est en cours, par exemple « Booked until 2:00 PM » (réservée jusqu’à 14 h).",
          "Gris : « Sign not connected » (afficheur non connecté). L’afficheur ne parvient pas à joindre l’appareil de la salle.",
        ],
      },
      {
        type: "p",
        text: "L’état est indiqué de trois façons à la fois, pour être lisible depuis le couloir : une bande de couleur le long du bord gauche, une pastille pleine sous le nom de la salle, et un anneau autour de la réservation en cours.",
      },
      { type: "h2", text: "Réserver à la porte" },
      {
        type: "p",
        text: "La réservation demande que la salle soit reliée à Google Agenda, avec son agenda partagé de façon que la salle puisse modifier les événements. Une salle qui lit un calendrier Microsoft 365 affiche ses réservations, et indique « Book this room in Outlook » (réservez cette salle dans Outlook) là où se trouveraient les boutons. Personne n’a besoin d’identifiant ni de code PIN sur l’afficheur.",
      },
      {
        type: "steps",
        items: [
          "Pour prendre tout de suite une salle libre, touchez « Use now » (utiliser maintenant). Saisissez votre nom ou celui de la réunion, choisissez une durée et touchez « Start » (démarrer). L’afficheur passe au rouge.",
          "Pour réserver à l’avance, touchez « Book » (réserver). Choisissez le jour, aujourd’hui ou l’un des six suivants, puis une heure de début disponible. Les créneaux se suivent toutes les 15 minutes de 8 h à 18 h, sauf si les heures de réservation ont été modifiées.",
          "Saisissez un nom, choisissez la durée sous « How long », de 15 minutes à 4 heures, et touchez « Book ».",
        ],
      },
      {
        type: "p",
        text: "La réservation est inscrite dans l’agenda Google de la salle. Une réservation faite sur les écrans de la salle et qui n’a pas commencé a un bouton « Cancel » (annuler) à côté d’elle. « End now » (terminer maintenant) ne se trouve que sur l’écran de table, pour que personne ne mette fin à une réunion depuis le couloir. Une réservation faite dans Google Agenda se modifie dans Google.",
      },
      {
        type: "tip",
        text: "Les titres des réunions sont publics : ils s’affichent sur l’afficheur de porte. Pour une réunion confidentielle, utilisez un titre neutre.",
      },
      { type: "h2", text: "Le panneau mural SMT1019 et sa barre lumineuse" },
      {
        type: "p",
        text: "Le SMT1019 est un panneau mural PoE de 10,1 pouces sous Android 14. L’application Croom Door Sign affiche la même page en plein écran et allume la barre de LED qui entoure le panneau : verte quand la salle est libre, jaune quand une réservation commence dans les dix minutes, rouge quand elle est occupée, et éteinte quand l’afficheur n’est pas connecté.",
      },
      {
        type: "p",
        text: "Configurée comme propriétaire de l’appareil (device owner) du panneau, l’application permet à la salle de redémarrer le panneau, de changer son Wi-Fi et de mettre à jour l’application depuis « Settings » (les réglages) sur l’écran de table. Cela demande une réinitialisation d’usine, l’APK de la version publiée par USB et quelques commandes adb, soit environ 30 minutes par panneau ; elles figurent dans android/door-sign/README.md dans le dépôt. L’application peut aussi servir de caméra ONVIF pour UniFi Protect, fonction désactivée par défaut.",
      },
      {
        type: "warning",
        text: "Le redémarrage, la mise à jour et le déplacement d’un panneau depuis « Settings » sont pour l’instant vérifiés sur des simulateurs d’Android, pas encore sur un vrai panneau. Une mise à jour de l’application ne peut pas être annulée, car Android n’installe qu’une version plus récente.",
      },
      { type: "h2", text: "Les choix sous « Options »" },
      {
        type: "p",
        text: "L’apparence de l’afficheur se choisit sur l’écran de table sous « Options », puis « Door sign », sans code PIN. Tous les afficheurs de porte de la salle suivent en quelques secondes.",
      },
      {
        type: "list",
        items: [
          "« Door sign background » (fond de l’afficheur) : huit photographies d’Austin, au Texas, sous un voile bleu marine, ou « Plain », qui laisse le bleu marine seul.",
          "« Your pictures » (vos images) : vos propres photographies, dès que la salle en a. Vous les ajoutez sous « Settings », puis « Door sign pictures », derrière le code PIN, sur un ordinateur portable ou un téléphone connecté au réseau du bureau : JPEG, PNG ou WebP, douze au plus. Pour l’instant, cela a tourné avec des fichiers d’images dans un navigateur d’ordinateur, pas encore sur un Raspberry Pi, un panneau mural ou un téléphone.",
          "« Football scores » (scores de football américain) : un bandeau en bas de l’écran pour Texas, Michigan, Texas A&M et Missouri, tous désactivés par défaut. Tant que l’un d’eux est activé, l’appareil de la salle lit le flux public de calendrier d’ESPN.",
        ],
      },
    ],
    faq: [
      {
        q: "L’écran de porte doit-il être le panneau SMT1019 ?",
        a: "Non. N’importe quel petit écran doté d’un navigateur peut servir d’afficheur. La barre lumineuse est propre au SMT1019 ; sur une autre tablette Android, l’application montre l’afficheur sans lumières.",
      },
      {
        q: "Peut-on mettre fin à une réunion depuis la porte ?",
        a: "Non. « End now » (terminer maintenant) ne se trouve que sur l’écran tactile de la table.",
      },
      {
        q: "Que montre l’afficheur quand l’appareil de la salle est éteint ?",
        a: "Il passe au gris et indique « Sign not connected » (afficheur non connecté), et la barre lumineuse du panneau s’éteint. Il se rétablit tout seul dès que l’appareil de la salle répond de nouveau.",
      },
      {
        q: "L’écran de porte a-t-il besoin d’un accès à Internet ?",
        a: "Non. Il lui suffit de joindre l’appareil de la salle sur le port 8080, en HTTP non chiffré. C’est l’appareil de la salle qui parle à Google.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "Comment commander le téléviseur de la salle depuis la table de réunion",
    metaTitle: "Commander le téléviseur de la salle depuis la table",
    description:
      "Appairez le téléviseur de la salle depuis l’écran de table : LG, Samsung, Sony, Roku TV, Fire TV, Google TV. Find TVs, réveil, télécommande, pavé tactile.",
    intro:
      "Une salle Croom commande son téléviseur par le réseau. Depuis l’écran de table, vous trouvez le téléviseur, vous l’appairez une fois, et vous disposez de l’alimentation, de l’entrée, du volume, d’une télécommande complète et d’un pavé tactile. Six types de téléviseurs peuvent être commandés ; tout autre écran HDMI affiche quand même la réunion.",
    body: [
      { type: "h2", text: "Quels téléviseurs, et ce que la table peut faire avec chacun" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "Ce qu’il faut activer sur chaque téléviseur" },
      {
        type: "list",
        items: [
          "LG webOS : « LG Connect Apps » activé, ainsi que « Mobile TV On » (appelé « Turn on via Wi-Fi » sur certains téléviseurs), sauf si « Quick Start+ » est activé. Cherchez dans « Settings », « General », « Devices » ; les versions récentes de webOS les placent en général sous « TV Management » ou « External Devices ».",
          "Samsung Tizen : « Power On with Mobile » activé, dans les réglages réseau du téléviseur. Si le téléviseur demande sans cesse d’autoriser Croom, réglez « Access Notification » sur « First Time Only » dans « Device Connection Manager ».",
          "Sony Bravia : « IP control » activé, avec « Authentication » réglé sur « Normal and Pre-Shared Key », ainsi que « Remote start ».",
          "Roku TV : « Control by mobile apps » réglé sur « Enabled », ainsi que « Fast TV start ».",
          "Fire TV : « ADB debugging », dans « Settings », « My Fire TV », « Developer options ».",
          "Google TV : rien sur le téléviseur.",
          "Pour tous : le téléviseur et le Pi de la salle sur le même réseau local, et l’adresse du téléviseur réservée sur le routeur pour qu’elle ne change pas.",
        ],
      },
      { type: "h2", text: "« Find TVs » et l’appairage" },
      {
        type: "steps",
        items: [
          "Allumez le téléviseur et gardez sa propre télécommande à portée de main.",
          "Sur l’écran de table, touchez « Options », puis « TV », puis « Find TVs » (trouver les téléviseurs). Les téléviseurs que la salle sait reconnaître sur le réseau sont listés au bout de quelques secondes.",
          "Touchez « Connect » à côté du téléviseur de la salle. La salle enregistre sa marque, son adresse et l’adresse MAC qu’elle a pu découvrir, puis lance l’appairage.",
          "Appairez-le. Sur un LG ou un Samsung, acceptez la demande de Croom avec la télécommande du téléviseur, dans la minute. Sur un Fire TV, cochez « Always allow from this computer » (toujours autoriser depuis cet ordinateur), puis « Allow » (autoriser). Pour un Sony ou un Google TV, saisissez sur la table le code qu’affiche le téléviseur. Un Roku TV ne demande rien.",
          "Touchez « Change TV » et ouvrez « Connection settings ». Vérifiez « TV MAC address » et « Room Pi input », qui vaut HDMI 1 sauf si vous le changez, puis touchez « Save connection ».",
        ],
      },
      {
        type: "p",
        text: "Aucune modification de fichier de configuration ni aucun redémarrage n’est nécessaire. Si l’adresse MAC n’a pas pu être découverte, saisissez celle qu’affichent les réglages réseau du téléviseur pour sa connexion active. La table se connecte sans elle, mais allumer le téléviseur l’exige.",
      },
      { type: "h2", text: "Réveiller le téléviseur avant une réunion" },
      {
        type: "p",
        text: "Un LG ou un Samsung est réveillé par un message Wake-on-LAN : c’est pourquoi son adresse MAC compte. Les quatre autres reçoivent aussi l’ordre de s’allumer par leur propre connexion, ce qui fonctionne tant que le téléviseur, en veille, reste sur le réseau. Par défaut, la salle réveille le téléviseur au démarrage de son logiciel et avant de rejoindre chaque réunion. Avant de rejoindre, elle bascule aussi le téléviseur sur l’entrée du Pi de la salle, même depuis la télévision en direct ou une application, sauf sur un Samsung. Au moment de rejoindre, la salle attend le téléviseur jusqu’à 15 secondes, puis continue sans lui. Un téléviseur éteint depuis la table reste éteint jusqu’à ce que quelqu’un l’allume ou que la salle rejoigne la réunion suivante.",
      },
      { type: "h2", text: "La télécommande" },
      {
        type: "p",
        text: "Ouvrez-la avec « Options », puis « TV », ou avec « TV » dans la barre du haut pendant une réunion : Power, Input, Home, Menu, le volume et Mute, les touches de chaîne, un pavé directionnel rond avec OK, Back, Exit, Info et Guide, les touches numériques, et les touches de lecture et de couleur. « Power » demande un second appui pour éteindre le téléviseur. « Input » liste les entrées du téléviseur, celle du Pi de la salle étant marquée Croom. Allumer un téléviseur prend jusqu’à 23 secondes environ.",
      },
      { type: "h2", text: "Le pavé tactile" },
      {
        type: "p",
        text: "Sous les touches se trouvent trois modes. « Pointer » transforme le pavé directionnel en pavé tactile pour le curseur du téléviseur lui-même, sur LG. « Room Pi mouse » déplace une souris virtuelle sur le Pi placé derrière le téléviseur, pour cliquer dans une boîte de dialogue sur le téléviseur pendant un appel. « Full-screen touchpad » donne tout l’écran de table à l’un ou à l’autre. Un doigt déplace, un toucher clique, deux doigts font défiler, et un appui long suivi d’un mouvement fait glisser.",
      },
      { type: "h2", text: "Ce que certains téléviseurs ne peuvent pas indiquer" },
      {
        type: "p",
        text: "Le contrôle Samsung utilise une connexion locale, sans compte SmartThings. Par cette connexion, le téléviseur n’indique pas de façon fiable son entrée actuelle, son volume ni si le son est coupé. « Input » ouvre donc le menu des sources du téléviseur au lieu de basculer directement, « Mute » inverse l’état du son, et la salle ne peut pas sélectionner elle-même l’entrée HDMI avant de rejoindre une réunion. « Pointer » est masqué sur un téléviseur Samsung.",
      },
      {
        type: "p",
        text: "Seul un LG a un pointeur pour le curseur du téléviseur lui-même. Un Roku TV et un Fire TV n’indiquent ni leur volume ni si le son est coupé ; les touches de volume fonctionnent quand même. Un Fire TV ou un Google TV ne peut pas dire quelle entrée il affiche : la salle le bascule donc chaque fois qu’elle rejoint une réunion. Si le Pi de la salle n’apparaît pas, essayez la prise suivante sous « Connection settings ».",
      },
      {
        type: "warning",
        text: "Soyons honnêtes sur les tests : aucun des six n’a été essayé sur un vrai téléviseur par ce projet. La télécommande, l’appairage et le pavé tactile sont vérifiés sur des téléviseurs simulés et une souris simulée. Une salle confirme son propre téléviseur à la première utilisation.",
      },
    ],
    faq: [
      {
        q: "Utilise-t-il le HDMI-CEC ?",
        a: "Non. Tout le contrôle du téléviseur passe par le réseau : c’est pourquoi le téléviseur et le Pi de la salle doivent partager un réseau local.",
      },
      {
        q: "« Find TVs » ne liste rien. Que dois-je vérifier ?",
        a: "Que le téléviseur est allumé, que « LG Connect Apps » est activé sur un LG, et que le téléviseur et le Pi de la salle sont sur le même réseau. Un pare-feu sur le Pi qui bloque l’UDP entrant masque tous les téléviseurs.",
      },
      {
        q: "Le téléviseur redemande sans cesse l’appairage. Que faire ?",
        a: "Le téléviseur a oublié la table, après une réinitialisation par exemple. Touchez « Forget TV », puis « Pair », et acceptez la nouvelle demande sur le téléviseur avec sa propre télécommande.",
      },
      {
        q: "Qui peut utiliser la télécommande ?",
        a: "Toute personne sur le réseau qui peut ouvrir la page de la salle : comme le reste de la page, la télécommande ne demande aucune identification. Placez les salles sur un réseau de confiance.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "Comment surveiller toutes les salles de réunion depuis un tableau de bord sur un Raspberry Pi",
    metaTitle: "Un tableau de bord des salles sur un Raspberry Pi",
    description:
      "Le tableau de bord Croom sur son propre Raspberry Pi : les salles d’un coup d’œil, une commande pour l’installer, jetons, sauvegardes, HTTP non chiffré.",
    intro:
      "Le tableau de bord Croom est un petit Raspberry Pi toujours allumé sur le réseau du bureau, auquel chaque salle rend compte. Une seule commande l’installe, et la même commande le met à jour. Comptez environ 30 minutes, passées surtout à attendre que le Pi télécharge et compile.",
    body: [
      { type: "h2", text: "Ce qu’il montre" },
      {
        type: "p",
        text: "Le tableau de bord montre toutes les salles d’un coup d’œil : quels appareils de salle sont en ligne, leur état et leurs réunions. Sous chaque salle, il liste ses écrans de table et ses afficheurs de porte, tels que la salle les déclare. Sa page Provisioning crée le jeton d’inscription dont chaque salle a besoin. Les salles continuent de rejoindre les appels quand le tableau de bord est éteint. Elles s’affichent seulement comme « Offline » (hors ligne) jusqu’à son retour.",
      },
      { type: "h2", text: "Ce qu’il vous faut" },
      {
        type: "list",
        items: [
          "Un Raspberry Pi 4 ou un Pi 5 avec 4 Go ou plus, son alimentation officielle, un câble Ethernet et une carte microSD de 32 Go. Tout autre hôte Docker 64 bits convient aussi.",
          "Un ordinateur avec Raspberry Pi Imager et SSH. Le Pi du tableau de bord n’a besoin ni d’écran ni de clavier.",
          "Les identifiants de connexion de votre routeur, pour réserver l’adresse du Pi.",
        ],
      },
      {
        type: "tip",
        text: "Gardez le tableau de bord sur son propre Pi, pas sur un appareil de salle. Un Pi de salle est occupé pendant les appels, et c’est le premier à être débranché ou réinstallé.",
      },
      { type: "h2", text: "Préparer le Pi" },
      {
        type: "steps",
        items: [
          "Dans Raspberry Pi Imager, choisissez Raspberry Pi OS Lite (64-bit). Définissez le nom d’hôte croom, un nom d’utilisateur et un mot de passe que vous conservez, et votre fuseau horaire, et activez SSH. Passez l’étape du Wi-Fi et utilisez le câble.",
          "Démarrez le Pi, attendez deux minutes, et connectez-vous depuis votre ordinateur avec ssh pi@croom.local, en mettant votre nom d’utilisateur à la place de pi.",
          "Tapez hostname -I pour voir l’adresse du Pi, puis réservez cette adresse sur votre routeur (une réservation DHCP). Elle sera inscrite dans la configuration de chaque salle.",
        ],
      },
      { type: "h2", text: "L’installation en une commande" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "L’installateur installe Docker, copie le code dans /opt/croom-dashboard, écrit une seule fois les secrets dans un fichier privé, compile et démarre le tableau de bord avec sa base de données PostgreSQL, et met en place des sauvegardes nocturnes. La compilation prend environ dix minutes sur un Pi. Les dernières lignes affichent l’adresse du tableau de bord, l’adresse e-mail de l’administrateur et un mot de passe affiché cette seule fois : copiez-le tout de suite. Ouvrez ensuite le tableau de bord depuis un ordinateur du réseau du bureau, connectez-vous, et changez le mot de passe sous « Settings ».",
      },
      {
        type: "p",
        text: "Pour mettre à jour plus tard, relancez l’installateur. Il récupère le code, recompile et redémarre ; les appareils, les utilisateurs et les jetons sont conservés.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Les jetons d’inscription" },
      {
        type: "steps",
        items: [
          "Sur la page Provisioning, saisissez le nom de la salle et appuyez sur « Generate Token ».",
          "Copiez le jeton affiché sous « Enrollment Token » dans la configuration de cette salle, avec l’adresse du tableau de bord sur le port 3001, par exemple http://10.0.0.50:3001.",
          "Installez ou redémarrez la salle. Elle apparaît en ligne sur la page Devices en moins d’une minute.",
        ],
      },
      {
        type: "p",
        text: "Un jeton ne sert qu’une fois, et pendant 24 heures. La salle l’échange contre une clé qui lui est propre, qu’elle conserve sur l’appareil et avec laquelle elle prouve ensuite son identité. Si un appareil est réinstallé, créez-lui un nouveau jeton. Pour une salle déjà en service, l’adresse du tableau de bord et le jeton se trouvent aussi sur l’écran de table, sous « Settings », puis « AI & dashboard ».",
      },
      { type: "h2", text: "Les sauvegardes" },
      {
        type: "p",
        text: "Une sauvegarde se lance toute seule chaque nuit à 2 h 30 dans /var/backups/croom-dashboard, lisible uniquement par root, et 14 jours sont conservés. Pour en faire une tout de suite :",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "HTTP non chiffré sur le réseau du bureau" },
      {
        type: "warning",
        text: "Le tableau de bord communique en HTTP non chiffré, sans TLS. Il est fait pour le réseau du bureau : rien n’est accessible depuis Internet, sauf si vous redirigez un port, ce que l’installation ne vous demande jamais. Le HTTPS n’est pas intégré.",
      },
      { type: "h2", text: "Derrière une authentification unique, ou sur Kubernetes" },
      {
        type: "p",
        text: "Un proxy inverse à vous peut placer TLS et l’authentification de votre organisation devant le tableau de bord. C’est une seconde porte : on se connecte au proxy, puis au tableau de bord lui-même. Le guide se trouve dans deploy/dashboard/single-sign-on.md dans le dépôt, et ses deux exemples n’ont été exécutés que sur des simulateurs.",
      },
      {
        type: "p",
        text: "Une organisation qui utilise Kubernetes peut installer le tableau de bord avec le chart Helm de deploy/kubernetes/croom-dashboard, au lieu de Docker Compose. Soyons honnêtes : le chart a été rendu et vérifié par rapport aux schémas de Kubernetes, et n’a jamais été installé sur un vrai cluster.",
      },
    ],
    faq: [
      {
        q: "Les salles cessent-elles de fonctionner quand le tableau de bord est en panne ?",
        a: "Non. Les salles continuent de rejoindre les appels. Elles s’affichent seulement comme « Offline » (hors ligne) sur le tableau de bord jusqu’à son retour. Après une coupure de courant, le tableau de bord redémarre tout seul en une minute environ.",
      },
      {
        q: "Existe-t-il une version hébergée du tableau de bord ?",
        a: "Non. Il n’y a ni cloud Croom ni compte. Le tableau de bord tourne sur votre propre Raspberry Pi ou hôte Docker, sur votre propre réseau.",
      },
      {
        q: "J’ai oublié le mot de passe administrateur. Que faire ?",
        a: "Supprimez l’utilisateur administrateur de la base de données et redémarrez le tableau de bord : le démarrage suivant recrée l’administrateur à partir du fichier de réglages privé. Les deux commandes figurent dans deploy/dashboard/README.md dans le dépôt.",
      },
      {
        q: "Que fait une mise à jour à la base de données ?",
        a: "À chaque démarrage, le tableau de bord met d’abord à niveau les tables créées par une version plus ancienne, sans supprimer aucune ligne, puis crée les tables manquantes. Après une mise à jour depuis une version sans clés d’appareil, chaque salle s’inscrit de nouveau une fois, avec un nouveau jeton ; les utilisateurs, les salles et leur historique sont conservés.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "Comment utiliser la caméra et le téléviseur de la salle pour un appel Teams ou Webex depuis un ordinateur portable",
    metaTitle: "Caméra et téléviseur de la salle pour Teams ou Webex",
    description:
      "Une salle Croom ne rejoint ni Teams ni Webex. Laptop mode prête sa caméra, son haut-parleur et son téléviseur à un ordinateur portable et réserve la salle.",
    intro:
      "Une salle Croom rejoint Zoom et Google Meet. Elle ne rejoint ni Microsoft Teams ni Webex. Pour ces appels, Laptop mode (le mode ordinateur portable) confie la caméra, les micros et le haut-parleur de la salle à un ordinateur portable posé sur la table et affiche l’ordinateur sur le téléviseur, sans que personne ne débranche le matériel de la salle.",
    body: [
      { type: "h2", text: "Ce que fait Laptop mode" },
      {
        type: "p",
        text: "La Logitech MeetUp de la salle, qui réunit la caméra, les micros et le haut-parleur en un seul appareil USB, appartient normalement au Pi placé derrière le téléviseur. Quand quelqu’un touche « Laptop » sur l’écran de table, la MeetUp passe sur un câble USB posé sur la table et le téléviseur bascule sur l’entrée HDMI de l’ordinateur portable. L’ordinateur mène l’appel dans sa propre application, avec la MeetUp comme caméra, micro et haut-parleur. Quand la réservation se termine, ou que quelqu’un touche « Back to room » (retour à la salle), tout revient en place et « Join now » (rejoindre maintenant) fonctionne comme avant.",
      },
      {
        type: "p",
        text: "Tant que l’ordinateur portable dispose de la MeetUp, la salle refuse de rejoindre une réunion et indique « The camera is on the laptop: press Back to room first » (la caméra est sur l’ordinateur portable, appuyez d’abord sur Back to room). Pendant ce temps, le cadrage de la caméra et le volume de la salle reviennent à l’ordinateur portable.",
      },
      { type: "h2", text: "Le commutateur USB et le relais nécessaires" },
      {
        type: "list",
        items: [
          "Un Raspberry Pi comme ordinateur de la salle. Un PC n’a pas de connecteur GPIO pour le relais : il n’a donc pas de commutateur pour Laptop mode.",
          "Un commutateur de partage USB ATEN US234 : la MeetUp sur l’un de ses ports pour périphériques, le Pi de la salle sur le port ordinateur 1, et un câble vers la table sur le port ordinateur 2.",
          "Un relais sur le GPIO 17 du Pi de la salle (broche 11 du connecteur), câblé entre les deux contacts du bouton déporté de l’US234. La salle appuie sur le bouton par l’intermédiaire du relais, et le bouton manuel continue de fonctionner.",
          "Un câble HDMI allant de la table à une entrée du téléviseur qui lui est réservée, pour l’image de l’ordinateur portable.",
        ],
      },
      {
        type: "p",
        text: "Monter le relais suppose d’ouvrir le boîtier du bouton déporté et de souder un fil sur chaque contact. Le câblage est décrit dans docs/superpowers/specs/2026-10-27-laptop-switch-design.md dans le dépôt.",
      },
      {
        type: "warning",
        text: "Soyons honnêtes : Laptop mode n’a jamais tourné sur le vrai ATEN US234 avec son relais. Tous les tests menés jusqu’ici utilisent un commutateur simulé, et l’identifiant USB de la MeetUp, 046d:0866, reste à confirmer. Lancez « Test the switch » (tester le commutateur) avant de compter dessus.",
      },
      { type: "h2", text: "L’activer" },
      {
        type: "steps",
        items: [
          "Sur l’écran de table, touchez « Options », puis « Settings » (les réglages), saisissez le code PIN et ouvrez « Laptop switch ». Activez « Laptop mode » et touchez « Restart now » (redémarrer maintenant).",
          "De retour dans « Laptop switch », touchez « Test the switch ». Le test fait passer la MeetUp de l’autre côté puis la ramène, et indique ce qu’il a constaté.",
          "Sous « Options », puis « TV », ouvrez « Connection settings » et choisissez « Laptop input », une entrée HDMI différente de celle du Pi de la salle. Si ce réglage reste sur « Not set », Laptop mode ne touche pas au téléviseur.",
        ],
      },
      {
        type: "p",
        text: "Depuis un terminal sur le Pi, une fois le service de la salle arrêté car il occupe la broche, cette commande affiche la broche et l’endroit où se trouve la MeetUp à cet instant :",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Le démarrer et l’arrêter depuis la table" },
      {
        type: "steps",
        items: [
          "Branchez sur votre ordinateur le câble USB de la salle prévu pour l’ordinateur portable, ainsi que le câble HDMI du téléviseur si vous voulez montrer votre écran.",
          "Sur l’écran principal de la table, touchez « Laptop ». Si votre réservation est en cours, la bascule se fait d’un seul toucher. Si la salle est libre, choisissez une durée sous « Use a laptop for » et touchez « Switch to laptop ».",
          "La table indique « The camera, microphones and speaker are on the laptop until » (la caméra, les micros et le haut-parleur sont sur l’ordinateur portable jusqu’à), suivi de l’heure de fin.",
          "Dans Teams, ou dans votre autre application, ouvrez les réglages audio et vidéo et choisissez Logitech MeetUp comme caméra, micro et haut-parleur.",
          "Quand vous avez terminé, touchez « Back to room ». Cela se fait aussi tout seul à la fin de la réservation.",
        ],
      },
      { type: "h2", text: "La réservation qu’il occupe" },
      {
        type: "p",
        text: "Si une réservation est en cours, Laptop mode s’en sert : la salle reprend la MeetUp à la fin de celle-ci, et suit la nouvelle heure de fin si quelqu’un la déplace dans Google Agenda. Si rien n’est réservé, il réserve la salle sous le nom Laptop, à partir de cette minute et pour la durée choisie, de sorte que l’afficheur de porte et Google Agenda montrent la salle comme prise. « Back to room » ne met fin qu’à une réservation créée par Laptop mode lui-même ; une réservation créée par quelqu’un d’autre n’est jamais touchée. Une salle sans agenda Google prête la MeetUp sans heure de fin et sans réservation.",
      },
    ],
    faq: [
      {
        q: "La salle peut-elle rejoindre directement une réunion Teams ou Webex ?",
        a: "Non. Rejoindre Teams ou Webex n’est pas pris en charge. Une réservation Teams ou Webex s’affiche quand même sur l’afficheur de porte et sur la table, pour que chacun sache que la salle est prise, mais elle n’a pas de bouton « Join ».",
      },
      {
        q: "Et si la salle n’a pas de commutateur USB ?",
        a: "Il n’y a alors pas de bouton « Laptop ». Rejoignez la réunion depuis votre ordinateur portable avec sa propre caméra et son micro, ou avec un casque. Pour montrer votre écran, branchez le câble HDMI du téléviseur si la salle en a un et choisissez l’entrée avec « TV », puis « Input », sur la table.",
      },
      {
        q: "Le téléviseur n’affiche pas mon ordinateur portable. Que faire ?",
        a: "Touchez « TV » sur la table et utilisez « Input » pour choisir l’entrée de l’ordinateur portable. La salle ne peut pas la changer pour vous quand aucune « Laptop input » n’est définie, quand le téléviseur ne répond pas, ou sur un téléviseur Samsung.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link. A Zoom or Meet link typed into the invitation wins over the Teams meeting Outlook attaches.",
          "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join. The room joins Zoom and Google Meet.",
        ],
      },
      // Booking: the one block of this guide's body that says what a Microsoft 365 room cannot book. Change it when the reference does.
      {
        type: "p",
        text: "The room reads this calendar and does not book in it. Use now, Book room and End now need Google Calendar, so a Microsoft 365 room has none of them. Its screens say Book this room in Outlook: booking here needs Google Calendar. People book the room in Outlook.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      // Booking: the one answer about booking in a Microsoft 365 calendar. Change it with the block above.
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Not with a Microsoft 365 calendar. The room reads it and does not book in it, and its screens say Book this room in Outlook. Booking from the room's screens needs Google Calendar.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "No. A booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "No. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys and Dashboard.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. The Settings pages are plain HTTP on the office network, so the PIN and an uploaded key cross it unencrypted.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
];
