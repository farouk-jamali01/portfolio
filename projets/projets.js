"use strict";

function creerElement(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte) element.textContent = texte;
  return element;
}

function creerCarte(projet) {
  const lien = creerElement("a", "project-card");
  lien.dataset.reveal = "";
  lien.href = "fiche.html?" + new URLSearchParams({ projet: projet.slug });

  const image = creerElement("img", "project-thumbnail");
  image.src = projet.illustration.src;
  image.alt = projet.illustration.alt;
  image.loading = "lazy";
  image.decoding = "async";

  const texte = creerElement("div", "project-card-copy");
  const action = creerElement("span", "project-action", "Lire le projet");
  const fleche = creerElement("span", "", "→");
  fleche.setAttribute("aria-hidden", "true");
  action.append(fleche);
  texte.append(
    creerElement("span", "project-category", projet.matiere),
    creerElement("h2", "", projet.titre),
    creerElement("p", "project-meta", projet.annee + " · " + projet.outils),
    creerElement("p", "", projet.resume),
    action
  );
  lien.append(image, texte);
  return lien;
}

function afficherGalerie(grille) {
  document.querySelector("[data-projects-empty]").hidden = projets.length !== 0;
  if (projets.length === 0) return;
  grille.replaceChildren(...projets.map(creerCarte));
  grille.hidden = false;
}

function creerLecteur(doc) {
  const lecteur = creerElement("div", "document-reader");
  const barre = creerElement("div", "reader-controls");
  const precedent = creerElement("button", "", "←");
  const suivant = creerElement("button", "", "→");
  precedent.type = suivant.type = "button";
  precedent.setAttribute("aria-label", "Page précédente");
  suivant.setAttribute("aria-label", "Page suivante");
  const choix = creerElement("select");
  choix.setAttribute("aria-label", "Aller à la page");
  for (let i = 1; i <= doc.pages; i++) {
    const option = creerElement("option", "", "Page " + i);
    option.value = i;
    choix.append(option);
  }
  const total = creerElement("span", "", "sur " + doc.pages);
  const compteur = creerElement("div", "reader-counter");
  compteur.append(choix, total);
  const zoom = creerElement("button", "reader-zoom", "Agrandir");
  zoom.type = "button";
  zoom.setAttribute("aria-pressed", "false");
  barre.append(precedent, compteur, suivant, zoom);

  const cadre = creerElement("div", "reader-page");
  const page = creerElement("img");
  page.loading = "lazy";
  page.decoding = "async";
  const message = creerElement("p", "reader-message", "Aperçu indisponible. Le PDF reste accessible ci-dessus.");
  message.hidden = true;
  message.setAttribute("role", "status");
  page.addEventListener("error", () => {
    page.hidden = true;
    message.hidden = false;
  });
  cadre.append(page, message);
  lecteur.append(barre, cadre);

  function afficher(numero, recentrer = true) {
    choix.value = numero;
    precedent.disabled = numero === 1;
    suivant.disabled = numero === doc.pages;
    page.hidden = false;
    message.hidden = true;
    page.alt = doc.titre + ", page " + numero + " sur " + doc.pages;
    const version = doc.revision ? "?v=" + encodeURIComponent(doc.revision) : "";
    page.src = doc.apercu + String(numero).padStart(2, "0") + ".jpg" + version;
    cadre.scrollTo(0, 0);
    if (recentrer && lecteur.getBoundingClientRect().top < barre.getBoundingClientRect().top - 1) {
      lecteur.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  precedent.addEventListener("click", () => afficher(Number(choix.value) - 1));
  suivant.addEventListener("click", () => afficher(Number(choix.value) + 1));
  choix.addEventListener("change", () => afficher(Number(choix.value)));
  zoom.addEventListener("click", () => {
    const agrandi = cadre.classList.toggle("is-zoomed");
    zoom.setAttribute("aria-pressed", String(agrandi));
    zoom.textContent = agrandi ? "Réduire" : "Agrandir";
    cadre.scrollTo(0, 0);
  });
  afficher(1, false);
  return lecteur;
}

function creerLecteurPdf(doc) {
  const section = creerElement("section", "project-document");
  const entete = creerElement("div", "document-heading");
  const titre = creerElement("h2", "", doc.titre);
  titre.id = "titre-document";
  section.setAttribute("aria-labelledby", titre.id);
  const infos = creerElement("div");
  infos.append(titre, creerElement("p", "", `PDF · ${doc.pages} pages · ${doc.taille}`));
  const actions = creerElement("div", "document-actions");
  const ouvrir = creerElement("a", "button", "Ouvrir le PDF");
  ouvrir.href = doc.fichier;
  ouvrir.target = "_blank";
  ouvrir.rel = "noopener";
  const telecharger = creerElement("a", "text-link", "Télécharger");
  telecharger.href = doc.fichier;
  telecharger.download = "";
  actions.append(ouvrir, telecharger);
  entete.append(infos, actions);
  section.append(entete);
  if (doc.apercu) section.append(creerLecteur(doc));
  return section;
}

// Le document garde ses styles et ses scripts dans un cadre à part. Le cadre prend la hauteur
// du contenu : on lit tout dans la page, sans deuxième barre de défilement.
function creerDocumentHtml(doc, titre) {
  const section = creerElement("section", "html-document");
  section.setAttribute("aria-label", "Document complet");
  const cadre = creerElement("iframe");
  cadre.title = titre;
  const attente = creerElement("p", "document-loading", "Chargement du document…");
  attente.setAttribute("role", "status");
  const contenu = creerElement("div", "document-frame");
  contenu.append(attente, cadre);
  section.append(contenu);

  function afficher() {
    attente.remove();
    section.classList.add("is-ready");
  }
  cadre.addEventListener("load", () => {
    const interieur = cadre.contentDocument;
    if (!interieur) {
      section.classList.add("is-standalone");
      afficher();
      return;
    }
    const styles = interieur.createElement("link");
    styles.rel = "stylesheet";
    styles.href = new URL("document.css?v=1", document.baseURI);
    styles.addEventListener("load", () => {
      const ajuster = () => {
        cadre.style.height = Math.ceil(interieur.body.getBoundingClientRect().height) + "px";
      };
      new cadre.contentWindow.ResizeObserver(ajuster).observe(interieur.body);
      ajuster();
      relierLiens(section, cadre, doc);
      afficher();
    });
    interieur.head.append(styles);
  }, { once: true });
  cadre.src = doc.fichier;
  return section;
}

function relierLiens(section, cadre, doc) {
  const interieur = cadre.contentDocument;
  const entete = document.querySelector(".site-header");
  const large = window.matchMedia("(min-width: 63.01rem)");
  const liens = [];
  let sommaire, courant;

  const cible = lien => interieur.getElementById(decodeURIComponent(lien.hash.slice(1)));
  const marge = () => entete.offsetHeight + (sommaire && !large.matches ? sommaire.firstChild.offsetHeight : 0) + 16;

  function allerA(element) {
    const haut = cadre.getBoundingClientRect().top + element.getBoundingClientRect().top;
    window.scrollTo({ top: window.scrollY + haut - marge() });
    const titre = element.matches("section") ? element.querySelector("h1, h2, h3, h4") ?? element : element;
    titre.tabIndex = -1;
    titre.focus({ preventScroll: true });
  }

  interieur.addEventListener("click", event => {
    const lien = event.target.closest("a[href^='#']");
    const element = lien && cible(lien);
    if (!element) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    allerA(element);
  }, true);
  for (const lien of interieur.querySelectorAll("a[href^='http']")) {
    lien.target = "_blank";
    lien.rel = "noopener";
  }

  const source = interieur.querySelector("#TOC ul");
  if (!source) return;

  function creerListe(liste) {
    const copie = creerElement("ul");
    for (const item of liste.children) {
      const origine = item.querySelector(":scope > a[href^='#']");
      const element = origine && cible(origine);
      if (!element) continue;
      const lien = creerElement("a", "", origine.textContent.trim());
      lien.href = doc.fichier + origine.hash;
      lien.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        if (!large.matches) sommaire.open = false;
        allerA(element);
      });
      const entree = creerElement("li");
      entree.append(lien);
      liens.push({ lien, element });
      const suite = item.querySelector(":scope > ul");
      if (suite) entree.append(creerListe(suite));
      copie.append(entree);
    }
    return copie;
  }

  sommaire = creerElement("details", "document-outline");
  const intitule = creerElement("summary");
  const position = creerElement("small");
  const libelle = creerElement("span", "", "Sommaire");
  libelle.append(position);
  intitule.append(libelle);
  const navigation = creerElement("nav");
  navigation.setAttribute("aria-label", "Sommaire du document");
  navigation.append(creerListe(source));
  sommaire.append(intitule, navigation);
  section.prepend(sommaire);
  sommaire.addEventListener("toggle", () => {
    if (sommaire.open && !large.matches && courant) navigation.scrollTop = courant.offsetTop - 80;
  });

  const adapter = () => {
    sommaire.open = large.matches;
    intitule.tabIndex = large.matches ? -1 : 0;
  };
  adapter();
  large.addEventListener("change", adapter);
  document.addEventListener("click", event => {
    if (!large.matches && !sommaire.contains(event.target)) sommaire.open = false;
  });
  interieur.addEventListener("click", () => {
    if (!large.matches) sommaire.open = false;
  });

  function suivre() {
    const repere = marge() + 24 - cadre.getBoundingClientRect().top;
    const actuel = liens.findLast(({ element }) => element.getBoundingClientRect().top <= repere)?.lien;
    if (actuel === courant) return;
    courant?.removeAttribute("aria-current");
    for (const entree of navigation.querySelectorAll(".is-current")) entree.classList.remove("is-current");
    courant = actuel;
    position.textContent = courant?.textContent ?? "";
    if (!courant) return;
    courant.setAttribute("aria-current", "location");
    for (let entree = courant.closest("li"); entree; entree = entree.parentElement.closest("li")) {
      entree.classList.add("is-current");
    }
  }
  let prevu = false;
  window.addEventListener("scroll", () => {
    if (prevu) return;
    prevu = true;
    requestAnimationFrame(() => {
      prevu = false;
      suivre();
    });
  }, { passive: true });
  suivre();
}

function afficherFiche(fiche) {
  const slug = new URLSearchParams(window.location.search).get("projet");
  const projet = projets.find(entree => entree.slug === slug);
  const titre = fiche.querySelector("[data-project-title]");
  if (!projet) {
    titre.textContent = "Projet introuvable";
    fiche.querySelector("[data-project-missing]").hidden = false;
    return;
  }

  document.title = projet.titre + " | Farouk Jamali";
  titre.textContent = projet.titre;
  titre.classList.toggle("is-long", projet.titre.length > 45);
  titre.append(creerElement("span", "", "."));
  const contexte = fiche.querySelector("[data-project-context]");
  contexte.textContent = projet.contexte;
  contexte.hidden = false;

  const { document: doc } = projet;
  fiche.querySelector(".project-content").append(
    doc.type === "html" ? creerDocumentHtml(doc, projet.titre) : creerLecteurPdf(doc)
  );
}

const grille = document.querySelector("[data-projects-grid]");
const fiche = document.querySelector("[data-project-detail]");
if (grille) afficherGalerie(grille);
if (fiche) afficherFiche(fiche);
