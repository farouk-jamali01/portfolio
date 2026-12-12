const header = document.querySelector(".site-header");
const menuButton = header.querySelector(".menu-toggle");
const menu = header.querySelector(".navigation");
const compact = window.matchMedia("(max-width: 53rem)");

function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}

menuButton.addEventListener("click", () => {
  const opening = !header.classList.contains("menu-open");
  setMenu(opening);
  if (opening) menu.querySelector("a").focus({ preventScroll: true });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("menu-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", event => {
  if (event.target.closest("a") || !header.contains(event.target)) setMenu(false);
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
compact.addEventListener("change", () => setMenu(false));

const sections = Array.from(menu.querySelectorAll('a[href^="#"]'), link => ({
  link,
  target: document.querySelector(link.hash)
}));

function updateNavigation() {
  header.classList.toggle("scrolled", window.scrollY > 8);
  const marker = header.offsetHeight + window.innerHeight * .22;
  for (const { link, target } of sections) {
    const bounds = target.getBoundingClientRect();
    if (bounds.top <= marker && marker < bounds.bottom) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

updateNavigation();
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);

if ("IntersectionObserver" in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("entering");
      reveals.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px 24px" });
  document.querySelectorAll("[data-reveal]").forEach(node => reveals.observe(node));
}

for (const item of document.querySelectorAll(".contact-item")) {
  const copy = item.querySelector(".copy");
  const result = item.querySelector(".copy-result");
  const link = item.querySelector("a");
  copy.hidden = false;
  let timeout;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link.textContent);
      result.textContent = link.protocol === "tel:" ? "Numéro copié" : "Adresse copiée";
    } catch {
      window.getSelection().selectAllChildren(link);
      result.textContent = document.execCommand("copy") ? "Copié" : "Sélection à copier";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { result.textContent = ""; }, 3000);
  });
}
