# Croom

[English](README.md) · **Français** · [Deutsch](README.de.md) · [Español](README.es.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Des salles de réunion open source sur un Raspberry Pi.** Un Pi derrière le téléviseur rejoint les appels Zoom et Google Meet, un écran tactile sur la table pilote la réunion, un petit écran près de la porte indique si la salle est libre, et un seul tableau de bord surveille toutes les salles. Tout tourne sur votre réseau, sur du matériel qui vous appartient.

### 👉 Le site, en français : **[croom.to/fr](https://croom.to/fr)**

| L’écran de table | En réunion |
|---|---|
| ![La page de la salle sur l’écran de table : les réservations du jour, « Join now » et « Options »](deploy/zoom-marketplace/gallery-2-room-page.png) | ![L’écran de réunion : couper le micro, caméra, réactions, participants et quitter](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **Le téléviseur entre les réunions** | **L’afficheur de porte** |
| ![L’écran de veille du téléviseur, avec le nom de la salle et la prochaine réservation](deploy/zoom-marketplace/gallery-4-tv.png) | ![L’afficheur de porte : l’état de la salle, l’heure et les réservations du jour](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Pourquoi Croom existe

Une salle de réunion n’a besoin que d’une chose : quelqu’un entre, appuie sur un bouton, et l’appel s’affiche sur le téléviseur. Les systèmes qui font cela coûtent des milliers d’euros par salle, plus une licence chaque mois, et ils lient la salle à une seule plateforme de réunion.

Croom fait le même travail avec un Raspberry Pi. Il n’y a pas de compte à créer chez nous, pas de service cloud entre la salle et ses réunions, et rien à payer pour le logiciel. Tout ce que fait la salle est dans ce dépôt, à lire et à modifier.

- **Ce que vous économisez.** Une salle sous licence, c’est son matériel, puis des frais pour chaque salle, chaque année. Une salle Croom, c’est son matériel, une seule fois. [Ce que coûte une salle de réunion](https://croom.to/fr/cost) donne les prix catalogue, leurs sources et un calculateur.
- **Ce qui reste à vous.** Pas de licence à renouveler, pas de cloud de fournisseur, pas de compte : personne, de l’extérieur, ne peut éteindre une salle. Un appel Zoom ou Google Meet passe toujours par leurs serveurs. Un appel sur votre propre serveur Jitsi Meet passe par le vôtre : cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle. [Ce qui reste entre vos mains, et ce qui n’y reste pas](https://croom.to/fr/sovereignty).
- **Face aux autres systèmes.** [Croom à côté de Zoom Rooms, Google Meet hardware, Microsoft Teams Rooms, Cisco et Neat](https://croom.to/fr/compare), avec les sources, et avec les cas où l’autre système est le meilleur choix.

## Une salle en trois étapes

Il vous faut un Raspberry Pi 4 (4 Go) ou 5 sous Raspberry Pi OS (64 bits, avec bureau), un téléviseur sur son port HDMI, et une caméra USB avec micro et haut-parleur.

1. Sur l’ordinateur de la salle, lancez :

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. Après le redémarrage, le téléviseur affiche l’adresse de la page de la salle, avec un code QR.
3. Ouvrez-la sur votre téléphone et suivez **Get started** (pour commencer). Le premier appel demande l’une de ces deux choses : un compte Google pour la salle, pour rejoindre Google Meet, ou les clés d’une application Zoom Meeting SDK, pour rejoindre Zoom.

Les [guides](https://croom.to/fr/guides) détaillent chaque étape : l’agenda, Zoom, Google Meet, l’afficheur de porte, le téléviseur et le tableau de bord.

## Pour les secteurs réglementés et le travail confidentiel

Pour les administrations publiques, la santé, la finance, les cabinets d’avocats et les laboratoires de recherche, chaque ligne de Croom peut être auditée : le code est public, sous licence Apache 2.0. La salle, ses clés et son tableau de bord tournent sur votre propre matériel et votre réseau, et avec votre propre serveur Jitsi Meet et les notes de réunion sur votre propre modèle, l’appel et ses notes restent sur vos machines. Croom n’envoie rien à ses auteurs : ni serveur, ni compte, ni télémétrie vers eux. Rien ne change sans votre accord, car une salle n’installe une nouvelle version que lorsque quelqu’un appuie sur **Update** (mettre à jour) ; l’ordinateur de la salle et le Raspberry Pi de la table reviennent d’eux-mêmes à la précédente si la nouvelle ne démarre pas. Vous pouvez faire pointer vos salles vers un miroir du code sur votre propre réseau, et les maintenir à une version que vous indiquez. Ce qui n’est pas encore fait : Croom n’a aucune certification, n’a fait l’objet d’aucun audit de sécurité indépendant et n’a pas été essayé sur du vrai matériel ; les mises à jour viennent de GitHub, sauf si vous indiquez votre propre miroir, et les commits ne sont pas encore vérifiés par signature ; et un appel sur Zoom, Google Meet ou Teams passe par les serveurs de ces entreprises.

## Soyons honnêtes

- Croom est jeune. L’essentiel a été développé et utilisé dans de vraies salles de réunion, sur un Raspberry Pi, dans le fork dont il est issu. Ce projet ne l’a pas encore vérifié lui-même sur du vrai matériel.
- Il rejoint Zoom et Google Meet. Il rejoint aussi Jitsi Meet, sur un serveur que vous indiquez ([configuration](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)) : cela est testé sur un simulateur et sur un serveur auto-hébergé dans des conteneurs, pas encore dans une vraie salle. Il rejoint Microsoft Teams en tant que participant externe via Azure Communication Services, que votre organisation met en place et paie ([configuration](docs/reference.md#join-microsoft-teams-through-azure-communication-services)) : cela est testé sur un simulateur, jamais dans une vraie réunion Teams. Il ne rejoint pas Webex : pour ces appels, et pour une réunion Teams que la salle ne peut pas rejoindre, Laptop mode (le mode ordinateur portable) prête la caméra et le téléviseur de la salle à un ordinateur portable posé sur la table.
- Les pages de la salle sont ouvertes sur votre réseau, sans identification, en HTTP non chiffré et en HTTPS. Le HTTPS utilise un certificat de l’autorité propre à la salle et protège un écran dès qu’il fait confiance à cette autorité ; il n’a pas été essayé sur de vrais appareils. Seul « Settings » (les réglages) est derrière un code PIN. Placez les salles sur un réseau de confiance.
- Les écrans de la salle (l’afficheur de porte, le téléviseur et les écrans de tous les jours de l’écran de table) parlent la langue de la salle, choisie sous « Settings » (les réglages), « Room » (la salle), « Language » (la langue) : l’anglais ou l’une des dix langues de cette page. « Settings » et les écrans derrière « Options » restent en anglais. Les traductions n’ont pas encore été relues par des locuteurs natifs, et n’ont été essayées que dans un navigateur, pas encore dans une vraie salle.

## Documentation

Cette page est une version courte. La documentation complète est en anglais : le [README](README.md), le [démarrage rapide](docs/quick-start.md) et la [référence](docs/reference.md).

Vous avez trouvé une erreur dans cette traduction ? [Ouvrez un ticket](https://github.com/amirhmoradi/croom.to/issues/new/choose).

## Licence

Croom est publié sous la [licence Apache 2.0](LICENSE). Le code du site, dans `site/`, est sous AGPL-3.0, car il est issu de celui de [Cachety](https://github.com/cachety/cachety).
