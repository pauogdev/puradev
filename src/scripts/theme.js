// Lógica del toggle de tema (claro/oscuro) del Header.
const STORAGE_KEY = "puradev-theme";

/**
 * Conecta el botón #themeToggle: aplica el tema guardado y alterna
 * body.dark-mode al hacer click, persistiendo la preferencia.
 */
export function initThemeToggle() {
  const body = document.body;
  const btn = document.getElementById("themeToggle");
  if (!btn) return;

  const applyTheme = (isDark) => {
    body.classList.toggle("dark-mode", isDark);
    btn.setAttribute("aria-label", isDark ? "Activar modo claro" : "Activar modo oscuro");
  };

  applyTheme(localStorage.getItem(STORAGE_KEY) === "dark");

  btn.addEventListener("click", () => {
    const isDark = !body.classList.contains("dark-mode");
    applyTheme(isDark);
    localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
  });
}

/**
 * Convierte el nav en una "isla" flotante: separada del borde superior
 * al inicio, y pegada (sin margen) al hacer scroll.
 */
export function initStickyHeader() {
  const island = document.querySelector(".nav-island");
  if (!island) return;

  const onScroll = () => {
    island.classList.toggle("is-stuck", window.scrollY > 12);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
