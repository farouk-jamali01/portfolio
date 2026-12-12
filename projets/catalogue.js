// Ajouter un objet par projet. Le catalogue est vide tant qu’aucun projet
// n’a été communiqué. Les images se placent dans dist/assets.
//
// Champs obligatoires : slug (unique), titre, resume, illustration.src,
// illustration.alt et sections [{ titre, paragraphes: [...] }].
// Le chemin de l’illustration est relatif à cette page, par exemple
// "../assets/mon-projet.jpg". Les liens [{ titre, url }] sont facultatifs.
const projets = [];
