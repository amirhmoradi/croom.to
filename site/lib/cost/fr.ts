// The cost page, in French (fr): a faithful translation of lib/cost/en.ts.
// No price is written here: each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Coût",
  home: {
    title: "Ce que vous économisez",
    caption: (rooms, years) => `${rooms} salles sur ${years} ans, aux prix catalogue`,
    link: "Tous les prix, et un calculateur",
  },
  title: "Ce que coûte une salle de réunion",
  lead: "Une salle sous licence, c’est quelques milliers de dollars de matériel, puis des frais pour chaque salle, chaque année. Une salle Croom, c’est le matériel, acheté une seule fois. Voici les prix catalogue, avec leurs sources, et un calculateur pour vos propres salles.",
  calc: {
    title: "Vos salles, au fil des années",
    lead: "Changez les chiffres. Tout est au prix catalogue, en dollars américains, sans remise.",
    rooms: "Salles",
    years: "Années",
    croomRoom: "La salle Croom",
    full: "Barre caméra et écran de table",
    small: "Petite caméra, votre téléphone comme télécommande",
    chartTitle: (rooms, years) => `Coût de ${rooms} salles sur ${years} ans`,
    headline: (amount, name) => `Avec Croom, vous dépensez ${amount} de moins qu’avec ${name}.`,
    legendHardware: "Matériel, acheté une seule fois",
    legendFees: "Frais de licence",
    colSystem: "Système",
    colHardware: "Matériel",
    colFees: "Frais de licence",
    colTotal: "Total",
    colVsCroom: "Par rapport à Croom",
    dearer: (amount, percent) => `${amount} de plus. Croom coûte ${percent} de moins.`,
    cheaper: (amount) => `${amount} de moins que Croom`,
    notPublished: "Non publié",
    from: (amount) => `à partir de ${amount}`,
    googleNote: (kit) => `Google ne publie pas les frais annuels d’un appareil Meet hardware : il n’y a donc pas de total. D’après Google lui-même, un kit coûte à partir d’environ ${kit}.`,
    basicNote: (rooms) => `Teams Rooms Basic est gratuit jusqu’à ${rooms} salles, avec moins de fonctions. Microsoft indique qu’au-delà, les salles ont besoin de Teams Rooms Pro, et c’est ainsi qu’elles sont comptées ici.`,
    listNote: "Les salles sous licence sont toutes chiffrées avec la même barre vidéo et le même contrôleur tactile.",
  },
  parts: {
    title: "Ce que contient chaque prix",
    lead: "Chaque élément, avec le prix que son vendeur affichait le jour où nous avons regardé.",
    full: "Une salle Croom avec une barre caméra et un écran de table",
    small: "La plus petite salle Croom",
    licensed: "Le matériel d’une salle sous licence",
    colPart: "Élément",
    colPrice: "Prix",
    sum: "Total",
    notBuilt: "Soyons honnêtes : le projet n’a pas monté de salle à partir de cette liste exacte. La salle sur laquelle Croom a été développé utilise la Logitech MeetUp, le modèle précédent, et un écran tactile de 10,1 pouces.",
    feesTitle: "Les frais",
    fees: (f) => [
      `Zoom Rooms : ${f.zoomMonth} par salle et par mois, en facturation annuelle. Soit ${f.zoomYear} par salle et par an. En facturation mensuelle, c’est ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro : ${f.teamsMonth} par salle et par mois, en paiement annuel. Soit ${f.teamsYear} par salle et par an.`,
      `Microsoft Teams Rooms Basic : gratuit, jusqu’à ${f.basicRooms} salles, sur un appareil certifié.`,
      `Google Meet hardware : une licence et des frais annuels pour chaque appareil. Google n’en publie pas le montant.`,
      `Croom : ni licence, ni frais.`,
    ],
  },
  leftOut: {
    title: "Ce que ces chiffres ne comptent pas",
    items: [
      "Le téléviseur, la fixation, les câbles, les taxes et la livraison. Toute salle en a besoin, quel que soit le système qui la fait tourner.",
      "Votre temps. Une salle Croom, c’est vous qui l’installez et qui vous en occupez. Une salle sous licence vient avec l’assistance d’un fournisseur, une garantie et du matériel certifié. Cela a une valeur, et elle n’est pas dans ces chiffres.",
      "Ce que chaque salle rejoint. Zoom Rooms et Teams Rooms rejoignent plus de types de réunions que Croom, qui rejoint Zoom, Google Meet, Jitsi Meet sur un serveur que vous indiquez, et Teams via Azure Communication Services (testé sur un simulateur seulement). Chaque comparatif dit quand l’autre système est le meilleur choix.",
      "Les abonnements que vos équipes ont déjà chez Zoom, Google ou Microsoft. Vous les payez dans les deux cas.",
      "Les remises. Les revendeurs vendent souvent en dessous du prix catalogue, et les fournisseurs négocient quand il y a beaucoup de salles.",
      "La différence entre les barres. Les salles sous licence sont chiffrées avec une barre vidéo qui a son ordinateur intégré. La salle Croom a une barre USB du même fabricant, et un Raspberry Pi comme ordinateur.",
    ],
  },
  switch: {
    title: "Des frais, c’est aussi un interrupteur",
    paras: [
      "Une licence ne fait pas que coûter de l’argent. Elle décide si la salle fonctionne. La page d’aide de Google indique qu’un appareil Meet hardware dont la licence n’est pas renouvelée ne peut pas rejoindre de réunions.",
      "Une salle Croom n’a pas de licence à renouveler : personne ne peut donc l’éteindre.",
    ],
    link: "Ce qui reste entre vos mains",
  },
  faq: (f) => [
    {
      q: "Combien coûte une Zoom Room ?",
      a: `Zoom affiche la licence Zoom Rooms à ${f.zoomMonth} par salle et par mois en facturation annuelle, ou à ${f.zoomMonthMonthly} en facturation mensuelle. Le matériel est à part. Avec une petite barre vidéo et un contrôleur tactile au prix catalogue, cela fait ${f.barKit} pour la salle, puis ${f.zoomYear} chaque année.`,
    },
    {
      q: "Combien coûte Microsoft Teams Rooms ?",
      a: `Microsoft affiche Teams Rooms Pro à ${f.teamsMonth} par salle et par mois, en paiement annuel. Teams Rooms Basic est gratuit jusqu’à ${f.basicRooms} salles, avec moins de fonctions. Les deux demandent un appareil certifié, qui s’achète à part.`,
    },
    {
      q: "Combien coûte une salle de réunion sur Raspberry Pi ?",
      a: `Aux prix catalogue de cette page, ${f.croomSmall} pour la plus petite salle : un Raspberry Pi 5, son alimentation, son refroidisseur et sa carte mémoire, et une caméra avec un haut-parleur de conférence. Une salle avec une barre caméra et un écran de table revient à ${f.croomFull}. Le téléviseur est en plus, comme dans toute salle.`,
    },
    {
      q: "Existe-t-il un système de salle de réunion sans abonnement ?",
      a: `Oui. Croom n’a ni licence ni frais : vous payez le matériel. Microsoft Teams Rooms Basic est gratuit lui aussi, jusqu’à ${f.basicRooms} salles, sur des appareils certifiés.`,
    },
    {
      q: "Pourquoi les prix du Raspberry Pi sont-ils plus élevés que dans mon souvenir ?",
      a: "La mémoire est devenue plus chère en 2025 et en 2026, et Raspberry Pi a augmenté ses prix plusieurs fois. Cette page reprend ce qu’un revendeur agréé affichait le jour où nous avons regardé.",
    },
  ],
  meta: {
    title: "Coût d’une salle de réunion : Croom, Zoom Rooms, Teams Rooms",
    description: "Le coût d’une salle de réunion au fil des ans, aux prix catalogue, avec les sources : Zoom Rooms, Teams Rooms, Google Meet hardware, Raspberry Pi avec Croom.",
  },
};

export default COPY;
