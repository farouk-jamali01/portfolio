"use strict";

function creerElement(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte) element.textContent = texte;
  return element;
}

function creerCarte(projet) {
  const lien = creerElement("a", "project-card");
  lien.href = "fiche.html?" + new URLSearchParams({ projet: projet.slug });

  const image = creerElement("img", "project-thumbnail");
  image.src = projet.illustration.src;
  image.alt = projet.illustration.alt;
  image.loading = "lazy";
  image.decoding = "async";

  const texte = creerElement("div", "project-card-copy");
  if (projet.categorie) texte.append(creerElement("span", "project-category", projet.categorie));
  const action = creerElement("span", "project-action", "Lire le projet");
  const fleche = creerElement("span", "", "→");
  fleche.setAttribute("aria-hidden", "true");
  action.append(fleche);
  texte.append(
    creerElement("h2", "", projet.titre),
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

function creerDocument(doc) {
  const section = creerElement("section", "project-document");
  section.id = "polycopie";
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

function afficherFiche(fiche) {
  const slug = new URLSearchParams(window.location.search).get("projet");
  const projet = projets.find(entree => entree.slug === slug);
  if (!projet) {
    fiche.querySelector("[data-project-title]").textContent = "Projet introuvable";
    fiche.querySelector("[data-project-missing]").hidden = false;
    return;
  }

  document.title = projet.titre + " | Farouk Jamali";
  const titre = fiche.querySelector("[data-project-title]");
  titre.textContent = projet.titre;
  titre.append(creerElement("span", "", "."));
  const resume = fiche.querySelector("[data-project-summary]");
  resume.textContent = projet.resume;
  resume.hidden = false;
  fiche.querySelector("[data-project-missing]").hidden = true;

  const couverture = fiche.querySelector("[data-project-cover]");
  const image = couverture.querySelector("img");
  image.src = projet.illustration.src;
  image.alt = projet.illustration.alt;
  couverture.hidden = false;

  const contenu = fiche.querySelector("[data-project-story]");
  for (const partie of projet.sections) {
    const section = creerElement(partie.titre ? "section" : "div", "story-section");
    if (partie.titre) section.append(creerElement("h2", "", partie.titre));
    for (const paragraphe of partie.paragraphes) {
      section.append(creerElement("p", "", paragraphe));
    }
    contenu.append(section);
  }

  const liens = (projet.liens ?? []).filter(lien => /^https?:\/\//i.test(lien.url));
  if (liens.length) {
    const bloc = creerElement("section", "story-section");
    bloc.append(creerElement("h2", "", "Ressources"));
    const liste = creerElement("ul", "story-links");
    for (const lien of liens) {
      const element = creerElement("li");
      const ancre = creerElement("a", "text-link", lien.titre);
      ancre.href = lien.url;
      element.append(ancre);
      liste.append(element);
    }
    bloc.append(liste);
    contenu.append(bloc);
  }

  if (projet.document) {
    const lecteur = creerDocument(projet.document);
    fiche.querySelector(".project-content").append(lecteur);
    const lienLecture = fiche.querySelector("[data-reader-link]");
    if (lienLecture) lienLecture.hidden = false;
    if (window.location.hash === "#polycopie") {
      lecteur.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
}

const grille = document.querySelector("[data-projects-grid]");
const fiche = document.querySelector("[data-project-detail]");
if (grille) afficherGalerie(grille);
if (fiche) afficherFiche(fiche);
