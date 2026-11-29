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
];
