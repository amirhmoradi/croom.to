// The sovereignty page, in French (fr): a faithful translation of lib/sovereignty/en.ts.
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts. What is said of Croom is the
// reference's, with its limits: a Zoom or Google Meet call still runs on Zoom's
// or Google's servers, and only a call on a Jitsi Meet or BigBlueButton server you host runs on
// your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Souveraineté",
  home: {
    title: "La salle reste à vous",
    lead: "Croom convient le mieux aux administrations publiques, à la santé, à la finance, aux cabinets d’avocats, aux laboratoires de recherche et à toute organisation qui doit préserver la confidentialité.",
    points: [
      "Pas de licence à renouveler. Personne, de l’extérieur, ne peut éteindre une salle.",
      "Pas de cloud de fournisseur. Le tableau de bord tourne sur un ordinateur à vous.",
      "Pas d’enfermement chez un fournisseur. Le matériel est un Raspberry Pi ou un PC, et chaque ligne du code est publique.",
    ],
    limit: "Croom laisse la salle entre vos mains, et un appel aussi quand il passe par un serveur que vous hébergez. Il n’a aucune certification, n’a fait l’objet d’aucun audit de sécurité indépendant et n’a pas été essayé sur du vrai matériel: examinez-le donc comme tout logiciel que vous faites tourner vous-même. Un appel sur Zoom, Google Meet ou Teams passe toujours par les serveurs de ces entreprises.",
    link: "Ce qui reste entre vos mains, et ce qui n’y reste pas",
  },
  title: "Une salle de réunion qui reste à vous",
  lead: "Pour une salle de réunion, la souveraineté numérique tient en trois choses simples. La salle tourne sur du matériel qui vous appartient. Personne, de l’extérieur, ne peut l’éteindre. Et vous pouvez lire ce qu’elle fait. Voici ce que Croom laisse entre vos mains, et ce qu’il n’y laisse pas.",
  ownTitle: "Ce qui est entre vos mains",
  own: [
    { title: "Le matériel", body: "Un Raspberry Pi ou un PC que vous avez acheté, un téléviseur et une caméra USB. Chacun peut être remplacé par un autre, acheté dans n’importe quel magasin." },
    { title: "Le logiciel", body: "Chaque ligne est publique, sous licence Apache 2.0. Vous pouvez l’utiliser, le lire, le modifier et garder vos modifications." },
    { title: "La gestion", body: "Le tableau de bord tourne sur un ordinateur à vous. Il n’y a ni portail de fournisseur où se connecter, ni compte Croom." },
    { title: "Les clés", body: "La clé de l’agenda ou le mot de passe de votre propre serveur d’agenda, les clés Zoom, la clé Azure Communication Services pour Teams, la clé d’un serveur Jitsi Meet qui en demande une, les clés des services de notes de réunion et le mot de passe du relais de courriel, le mot de passe ou le secret du dossier ou du webhook où les notes peuvent être envoyées, le mot de passe du broker MQTT, le mot de passe du compte Matrix de la salle pour Element Call, la clé du support pour Signaler un problème, la clé d’appairage du téléviseur, la clé propre à la salle pour le tableau de bord et la clé de sa propre autorité de certification pour HTTPS restent sur l’appareil de la salle. Elles ne nous sont pas envoyées: il n’y a nulle part où les envoyer." },
    { title: "L’interrupteur", body: "Il n’y a pas de licence à renouveler. Une salle ne demande la permission de personne pour démarrer une réunion." },
  ],
  dependTitle: "De qui dépend une salle",
  dependLead: "Une salle sous licence d’un fournisseur fonctionne tant que le fournisseur le décide. Voici ce que disent les fournisseurs eux-mêmes, sur leurs pages publiques.",
  colCroom: "Une salle Croom",
  colLicensed: "Une salle sous licence",
  depend: [
    {
      criterion: "Pour démarrer une réunion",
      croom: "La permission de personne. Il n’y a pas de licence.",
      licensed: "Une licence à jour de paiement. L’aide de Google indique que, lorsque les licences Meet hardware ne sont pas renouvelées, les appareils ne peuvent pas rejoindre de réunions, puis sont déprovisionnés et leurs données supprimées.",
    },
    {
      criterion: "Pour gérer les salles",
      croom: "Un tableau de bord sur un ordinateur à vous. Une salle seule n’en a pas besoin.",
      licensed: "Le cloud du fournisseur. Les appareils Meet hardware sont inscrits dans la console d’administration Google. Microsoft indique que les appareils Teams Rooms sans licence Pro perdent l’accès aux fonctions de gestion Pro.",
    },
    {
      criterion: "Quand le matériel vieillit",
      croom: "Aucun fournisseur ne fixe de date. Remplacez le Raspberry Pi par un autre, ou par un PC.",
      licensed: "Le fournisseur fixe la date. Google indique qu’un appareil qui a dépassé sa date de fin de prise en charge de Meet pourrait cesser complètement de fonctionner à tout moment. Microsoft indique que certains appareils Teams Rooms certifiés ne peuvent pas passer à Windows 11 et doivent être remplacés.",
    },
    {
      criterion: "Si le fabricant passe à autre chose",
      croom: "Les salles continuent de tourner avec la version qu’elles ont. Le code reste public, et rien dans une salle ne nous contacte.",
      licensed: "La salle suit. Zoom a annoncé que son application de contrôleur, sur certains appareils Android anciens, cesserait de fonctionner quand cette version arriverait en fin de vie, en février 2025.",
    },
    {
      criterion: "Ce qu’il en coûte de la garder",
      croom: "Rien. Il n’y a pas de frais par salle.",
      licensed: "Des frais pour chaque salle, chaque année. Microsoft Teams Rooms Basic est l’exception: gratuit, pour un nombre limité de salles.",
    },
  ],
  othersTitle: "Ce qui dépend encore de quelqu’un d’autre",
  othersLead: "Soyons honnêtes: la salle est à vous, et un appel ne l’est que sur un serveur Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call à vous. Voici ce dont une salle Croom a encore besoin de la part des autres.",
  others: [
    { title: "La réunion elle-même", body: "Un appel Zoom passe par les serveurs de Zoom, et un appel Google Meet par ceux de Google. Croom les rejoint et ne les remplace pas. Une salle rejoint aussi Jitsi Meet sur un serveur que vous indiquez: hébergez ce serveur vous-même, et l’appel passe par vos propres machines. Cette fonction est testée sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle. Elle rejoint aussi BigBlueButton sur les serveurs que vous indiquez, de la même façon; cette fonction est testée sur un simulateur, et dans des réunions sur un vrai serveur en conteneurs, jamais dans une vraie salle. Elle rejoint aussi La Suite Meet sur les serveurs que vous indiquez, de la même façon ; c’est testé sur un simulateur, et dans des appels sur un vrai serveur en conteneurs, jamais dans une vraie salle. Elle rejoint aussi Nextcloud Talk sur les serveurs que vous indiquez, de la même façon, en invitée ; c’est testé sur un simulateur, et dans des appels sur un vrai serveur en conteneurs où personne d’autre n’était, jamais dans une vraie salle. Sauf si votre serveur en indique un autre, la page de Talk utilise le serveur STUN de Nextcloud GmbH, qui voit l’adresse publique de la salle. Elle rejoint aussi Element Call sur les serveurs que vous indiquez, connectée avec le compte Matrix propre à la salle ou comme invitée que sa page y inscrit; cette fonction est testée sur un simulateur, et a été essayée une fois dans des conteneurs par la page d’Element Call elle-même, seule dans l’appel avec une caméra et un micro simulés, jamais dans un appel avec quelqu’un d’autre." },
    { title: "L’agenda", body: "Une salle lit Google Agenda, Microsoft 365 ou un agenda sur un serveur à vous qui parle CalDAV, comme Nextcloud : l’agenda reste alors lui aussi sur vos machines. C’est testé sur un simulateur et sur Radicale et Nextcloud dans des conteneurs, pas encore dans une vraie salle. Elle fonctionne aussi sans agenda: on rejoint avec un lien ou un identifiant de réunion." },
    { title: "Les règles des services de réunion", body: "Pour rejoindre Zoom, une salle a besoin des clés d’une application Zoom Meeting SDK. Zoom examine cette application avant qu’elle puisse rejoindre des réunions organisées par d’autres comptes." },
    { title: "Les services d’IA, si vous en choisissez un hébergé", body: "Les notes de réunion peuvent fonctionner avec un modèle sur votre propre réseau, et alors rien n’en sort. Un fournisseur hébergé reçoit le son ou les mots de chaque réunion pour laquelle il est utilisé." },
    { title: "Les mises à jour", body: "Une salle cherche sur GitHub une version plus récente de Croom. Avec un accès root à l’ordinateur de la salle, vous pouvez indiquer à la place votre propre miroir git, et maintenir les salles à une version ; l’afficheur de porte prend alors son application dans une liste de versions que vous servez, ou ne se met pas à jour. Une mise à jour a toujours besoin de l’index des paquets Python et du serveur de téléchargement de Playwright, ou de vos propres miroirs de ceux-ci. Si la source des mises à jour est injoignable, la salle continue de tourner avec la version qu’elle a." },
    { title: "Vous", body: "Croom est un projet jeune, sans entreprise derrière lui et sans service d’assistance. Vous installez la salle et vous vous en occupez, ou vous le demandez à quelqu’un qui sait le faire." },
  ],
  fitTitle: "Pour les organisations qui doivent préserver la confidentialité",
  fitLead: "Les administrations publiques, la santé, la finance, les cabinets d’avocats et les laboratoires de recherche ne peuvent souvent pas laisser une salle de réunion dépendre du cloud d’un fournisseur, ni faire tourner un logiciel que personne n’a le droit de lire. C’est là que Croom convient le mieux.",
  fit: [
    { title: "Chaque ligne peut être auditée", body: "Le code est public, sous licence Apache 2.0. Votre équipe de sécurité peut tout lire, le compiler à partir des sources et garder la version qu’elle a examinée." },
    { title: "Il tourne là où sont déjà vos données", body: "La salle, ses clés et son tableau de bord tournent sur votre propre matériel et votre propre réseau. Avec un serveur Jitsi Meet à vous et les notes de réunion sur un modèle à vous, l’appel et ses notes restent sur vos machines. Un appel sur un serveur BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call à vous reste aussi sur vos machines, sans notes." },
    { title: "Il n’envoie rien à ses auteurs", body: "Il n’y a ni serveur Croom, ni compte, ni télémétrie de notre part. La page Confidentialité dit à qui parle une salle, ligne par ligne." },
    { title: "Rien ne change sans votre accord", body: "Une salle n’installe une nouvelle version que lorsque quelqu’un appuie sur «Update» (mettre à jour). L’ordinateur de la salle et le Raspberry Pi de la table reviennent d’eux-mêmes à la version précédente si la nouvelle ne démarre pas." },
  ],
  fitLimits: "Soyons honnêtes sur ce qui n’est pas encore fait: Croom n’a aucune certification, n’a fait l’objet d’aucun audit de sécurité indépendant et n’a pas été essayé sur du vrai matériel. Ses pages sont ouvertes sur votre réseau local, en HTTP non chiffré sauf pour un écran qui fait confiance à l’autorité de certification propre à la salle, et ses mises à jour viennent de GitHub, sauf si vous indiquez votre propre miroir. La mise à jour depuis un miroir est testée sur un simulateur et sur Forgejo dans un conteneur, pas dans une vraie organisation, et les commits ne sont pas encore vérifiés par signature.",
  whatIfTitle: "Si quelque chose se passe mal",
  whatIf: [
    { q: "La connexion Internet tombe", a: "Les pages de la salle viennent de l’ordinateur de la salle, sur votre réseau: l’écran de table et l’afficheur de porte s’ouvrent donc toujours. Un appel Zoom ou Google Meet a besoin d’Internet, parce que ces services sont sur Internet." },
    { q: "Le tableau de bord est en panne", a: "Les salles rejoignent les réunions sans lui. Le tableau de bord montre les salles, il ne les fait pas tourner." },
    { q: "Un Raspberry Pi tombe en panne", a: "Achetez-en un autre, ou prenez un PC, et réinstallez la salle à partir de son fichier de configuration et de ses clés." },
    { q: "Une mise à jour se passe mal", a: "L’ordinateur de la salle et le Raspberry Pi de la table reviennent d’eux-mêmes à la version précédente si la nouvelle ne démarre pas." },
    { q: "Un service de réunion change son prix ou ses conditions", a: "La salle n’est pas le produit de ce service. Elle rejoint Zoom, Google Meet et Jitsi Meet sur un serveur que vous indiquez, et vous pouvez cesser d’utiliser n’importe lequel d’entre eux sans remplacer la salle." },
    { q: "Le projet Croom s’arrête", a: "Rien dans une salle ne nous contacte, donc rien ne s’arrête. Vous gardez le logiciel, et le droit de le modifier." },
  ],
  privacyLink: "À qui parle une salle, ligne par ligne",
  costLink: "Ce que coûte une salle de réunion",
  faq: [
    {
      q: "Que veut dire la souveraineté numérique pour une salle de réunion?",
      a: "Que la salle est sous votre contrôle: elle tourne sur du matériel qui vous appartient, sur votre réseau, avec un logiciel que vous pouvez lire, et aucun fournisseur ne peut l’éteindre ni décider du moment où elle est trop vieille. Croom est construit ainsi. Un appel, lui, passe toujours par le service de réunion que vous rejoignez. Sur un serveur Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call à vous, ce service est à vous aussi.",
    },
    {
      q: "Avec Croom, mes réunions restent-elles chez moi?",
      a: "Seulement quand la réunion se tient sur un serveur Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call que vous hébergez. Un appel Zoom passe par les serveurs de Zoom, et un appel Google Meet par ceux de Google, quel que soit le système qui les rejoint. Une salle rejoint aussi Jitsi Meet sur un serveur que vous indiquez, et quand ce serveur est le vôtre, l’appel passe par vos propres machines. Cette fonction est testée sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle. Il en va de même pour BigBlueButton sur un serveur à vous, une fonction testée sur un simulateur et dans des réunions sur un vrai serveur en conteneurs. Et pour La Suite Meet et Nextcloud Talk sur un serveur à vous, deux connexions testées sur un simulateur et dans des appels sur un vrai serveur en conteneurs. Et pour Element Call sur un serveur à vous, une fonction testée sur un simulateur, et essayée une fois dans des conteneurs, seule dans l’appel. Dans tous les cas, la salle elle-même reste chez vous: son logiciel, ses clés, ses réglages et son tableau de bord. Les notes de réunion, si vous les activez, suivent les services que vous choisissez : avec un modèle sur votre propre réseau, elles restent chez vous, elles aussi. Une copie des notes envoyée par courriel à l’organisateur d’une réservation va là où se trouve sa boîte aux lettres.",
    },
    {
      q: "Une salle Croom fonctionne-t-elle sans Internet?",
      a: "Ses propres pages, oui, sur votre réseau: l’écran de table et l’afficheur de porte s’ouvrent toujours. Un appel Zoom ou Google Meet, non, parce que ces services sont sur Internet. Un appel sur un serveur Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call situé sur votre propre réseau n’a pas été essayé sans Internet.",
    },
    {
      q: "Croom envoie-t-il des données à ses auteurs?",
      a: "Non. Il n’y a ni serveur Croom, ni compte, ni télémétrie de notre part. Une salle parle aux services de réunion, à son agenda, à votre propre tableau de bord et à GitHub, ou au miroir que vous indiquez, pour les mises à jour, ainsi qu’au service de reconnaissance vocale et au modèle de langage que vous avez choisis, si vous activez les notes de réunion. Et au relais de courriel que vous indiquez, quand quelqu’un à la table demande que les notes soient envoyées par courriel, et au dossier ou au webhook que vous indiquez, quand quelqu’un demande qu’elles y soient envoyées.",
    },
    {
      q: "Croom convient-il aux secteurs réglementés et au travail confidentiel?",
      a: "Il répond à ce qu’ils demandent en premier: un code que chacun peut auditer, une salle et un tableau de bord sur vos propres machines, et rien d’envoyé à ses auteurs. Il n’a aucune certification, n’a fait l’objet d’aucun audit de sécurité indépendant et n’a pas été essayé sur du vrai matériel: examinez-le donc comme tout logiciel que vous faites tourner vous-même. Un appel sur Zoom, Google Meet ou Teams passe toujours par les serveurs de ces entreprises.",
    },
    {
      q: "Que devient une salle sous licence quand la licence prend fin?",
      a: "Cela dépend du fournisseur. La page d’aide de Google indique que les appareils Meet hardware dont les licences ne sont pas renouvelées ne peuvent pas rejoindre de réunions. Une salle Croom n’a pas de licence: rien ne peut donc prendre fin.",
    },
  ],
  meta: {
    title: "Souveraineté numérique des salles de réunion | Croom",
    description: "Une salle Croom tourne sur votre matériel, sans licence à renouveler, sans cloud de fournisseur ni compte. Ce qui reste à vous, ce qui dépend encore des autres.",
  },
  sharePoints: [
    "Open source, chaque ligne peut être auditée",
    "Sur vos machines, sans cloud de fournisseur ni compte",
    "Aucune licence qu’on puisse vous retirer",
    "Les appels peuvent rester sur un serveur à vous",
  ],
};

export default COPY;
