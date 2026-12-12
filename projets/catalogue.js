// Ajouter chaque projet à la suite du précédent, avec un slug unique.
// Les chemins sont relatifs à projets/. Le document est facultatif.
const projets = [
  {
    slug: "derivee-fractionnelle",
    titre: "Dérivée fractionnelle",
    categorie: "Mathématiques",
    resume: "Une voiture roule en ligne droite. La première dérivée de sa position donne sa vitesse, la deuxième son accélération. Et entre les deux, que mesure la dérivée d’ordre √2 ?",
    illustration: {
      src: "derivee-fractionnelle.svg",
      alt: "Dérivée de la fonction f d’ordre racine carrée de deux"
    },
    sections: [
      {
        paragraphes: [
          "Dans ce polycopié rédigé en licence, je compare les définitions de Riemann–Liouville et de Caputo.",
          "Avec la définition de Caputo, à l’ordre √2, on intègre l’accélération depuis le départ en donnant plus de poids aux instants récents. Deux voitures peuvent donc avoir la même vitesse et la même accélération à un instant donné, mais des dérivées d’ordre √2 différentes.",
          "Je termine par la commande par apprentissage itératif. Quand une machine répète un geste, l’écart entre la trajectoire prévue et la trajectoire réelle sert à ajuster la commande de l’essai suivant."
        ]
      }
    ],
    document: {
      titre: "Polycopié intégral",
      fichier: "derivee-fractionnelle.pdf?v=2",
      revision: 2,
      apercu: "derivee-fractionnelle-",
      pages: 44,
      taille: "655 ko"
    }
  }
];
