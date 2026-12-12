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
  texte.append(
    creerElement("h2", "", projet.titre),
    creerElement("p", "", projet.resume)
  );
  lien.append(image, texte);
  return lien;
}

function afficherGalerie(grille) {
  if (projets.length === 0) return;
  grille.replaceChildren(...projets.map(creerCarte));
  grille.hidden = false;
  document.querySelector("[data-projects-empty]").hidden = true;
}

function afficherFiche(fiche) {
  const slug = new URLSearchParams(window.location.search).get("projet");
  const projet = projets.find(entree => entree.slug === slug);
  if (!projet) {
    fiche.querySelector("[data-project-title]").textContent = "Projet introuvable";
    return;
  }

  document.title = projet.titre + " | Farouk Jamali";
  fiche.querySelector("[data-project-title]").textContent = projet.titre;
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
    const section = creerElement("section", "story-section");
    section.append(creerElement("h2", "", partie.titre));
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
}

const grille = document.querySelector("[data-projects-grid]");
const fiche = document.querySelector("[data-project-detail]");
if (grille) afficherGalerie(grille);
if (fiche) afficherFiche(fiche);
