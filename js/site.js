// Script común a todas las páginas: preferencias de accesibilidad, navegación y modo sin conexión.
import { applyPrefs, bindPrefControls } from './lib/settings.js';

applyPrefs();
bindPrefControls();

const page = document.body.dataset.page;
document.querySelectorAll('.nav a').forEach((a) => {
  if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
});
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

// Menú móvil
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

// Service worker (solo en https o localhost)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
}
