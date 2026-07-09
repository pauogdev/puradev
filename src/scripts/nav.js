// Marca el enlace del menú correspondiente a la sección visible/activa.
export function initActiveLinks() {
  const links = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  if (!links.length) return;

  const setActive = (link) => {
    links.forEach((l) => l.classList.toggle("active", l === link));
  };

  links.forEach((link) => {
    link.addEventListener("click", () => setActive(link));
  });

  // Observa las secciones ancla (cuando existan) para activar el enlace
  // correspondiente al hacer scroll, sin esperar al click.
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (!visible) return;
      const match = links.find((l) => l.getAttribute("href") === `#${visible.target.id}`);
      if (match) setActive(match);
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}
