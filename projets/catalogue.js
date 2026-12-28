// Un projet par entrée, le plus récent en premier, avec un slug unique.
// Les chemins sont relatifs à projets/.
//   resume    texte du bloc sur la page Projets, 100 à 150 mots
//   contexte  une ou deux phrases en haut de la page du projet
//   document  type "html" (rendu Quarto autonome) ou "pdf" (avec ses aperçus page par page)
const projets = [
  {
    slug: "esperance-de-vie",
    titre: "La comparaison de l’espérance de vie mondiale en fonction de facteurs socio-économiques",
    matiere: "Économétrie et modélisation économique",
    annee: "Master 1, 2026-2027",
    outils: "R (ggplot2, ggiraph), Quarto",
    resume: "Dans quelle mesure la richesse, les conditions sanitaires et sociales, la pollution de l’air et le tabagisme sont-ils associés aux écarts d’espérance de vie entre pays ? Les données de la Banque mondiale couvrent 159 pays en 2022. Une régression linéaire multiple, estimée par moindres carrés ordinaires avec la correction de White pour l’hétéroscédasticité, explique 82 % de la variance (R² ajusté de 0,816). Quatre facteurs sont significatifs au seuil de 1 % : l’accès à l’assainissement, la fécondité des adolescentes, le PIB par habitant et l’appartenance à l’OCDE, associée à 2,6 années de plus à caractéristiques égales. En validation croisée, l’erreur est de 3,1 ans, proche de celle d’une forêt aléatoire. Ces associations ne sont pas causales. L’effet du PIB faiblit nettement dans un modèle à effets fixes de 2000 à 2022, et celui de l’OCDE n’est plus significatif si l’on ajoute le VIH et les dépenses de santé.",
    contexte: "Projet réalisé à deux en première année de master. Il cherche ce qui distingue les pays où l’on vit longtemps des autres, au-delà de la seule richesse.",
    illustration: {
      src: "esperance-de-vie.webp",
      alt: "Carte du monde de l’espérance de vie en 2022, de moins de 60 ans en bleu clair à plus de 80 ans en bleu foncé"
    },
    document: {
      type: "html",
      fichier: "esperance-de-vie.html?v=2"
    }
  },
  {
    slug: "derivee-fractionnelle",
    titre: "Dérivée fractionnelle",
    matiere: "Mathématiques",
    annee: "Licence",
    outils: "LaTeX",
    resume: "Que devient la dérivée n-ième lorsque n n’est pas un entier ? La question, posée par L’Hôpital à Leibniz en 1695, est à l’origine du calcul fractionnaire. Ce polycopié en construit les outils à partir des fonctions Gamma, Bêta et de Mittag-Leffler. L’intégrale de Riemann–Liouville étend l’intégration à un ordre réel : sa propriété de semi-groupe est démontrée et sa norme majorée grâce aux inégalités de Minkowski et de Hölder. Deux dérivées en découlent, celle de Riemann–Liouville, qui n’annule pas les constantes, et celle de Caputo, qui les annule et accepte des conditions initiales classiques. L’application porte sur la commande par apprentissage itératif. Pour un système linéaire d’ordre compris entre 1 et 2, la transformée de Laplace fournit la solution explicite au moyen des fonctions de Mittag-Leffler. La convergence de la commande n’est pas démontrée : le texte renvoie sur ce point à la bibliographie.",
    contexte: "Polycopié rédigé en licence. La première dérivée de la position d’une voiture donne sa vitesse, la deuxième son accélération : et entre les deux, que mesure la dérivée d’ordre √2 ?",
    illustration: {
      src: "derivee-fractionnelle.svg",
      alt: "Dérivée de la fonction f d’ordre racine carrée de deux"
    },
    document: {
      type: "pdf",
      titre: "Polycopié intégral",
      fichier: "derivee-fractionnelle.pdf?v=3",
      revision: 3,
      apercu: "derivee-fractionnelle-",
      pages: 44,
      taille: "647 ko"
    }
  }
];
