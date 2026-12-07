import { store, migrateLegacy } from './storage.js';

migrateLegacy();

/** Ajustes del usuario. Las claves de API solo viven en este navegador. */
export const settings = {
  get googleKey() { return store.get('gkey').trim(); },
  set googleKey(v) { store.set('gkey', String(v).trim()); },
  get mapillaryToken() { return store.get('mlytoken').trim(); },
  set mapillaryToken(v) { store.set('mlytoken', String(v).trim()); },
  flag(name) { return store.get(name, '0') === '1'; },
  setFlag(name, on) { store.set(name, on ? 1 : 0); },
};

const PREF_CLASSES = { contrast: 'contrast', big: 'big' };

/** Aplica preferencias visuales (contraste, texto grande, corrección de colores). */
export function applyPrefs() {
  if (store.get('contrast', null) === null && matchMedia('(prefers-contrast: more)').matches) {
    store.set('contrast', 1);
  }
  for (const [name, cls] of Object.entries(PREF_CLASSES)) {
    document.body.classList.toggle(cls, settings.flag(name));
  }
  document.querySelectorAll('[data-pref]').forEach((el) => {
    const on = settings.flag(el.dataset.pref);
    if (el.type === 'checkbox') el.checked = on;
    else el.setAttribute('aria-pressed', String(on));
  });
}

/** Conecta controles [data-pref] (botones de cabecera o casillas). */
export function bindPrefControls() {
  document.querySelectorAll('[data-pref]').forEach((el) => {
    const toggle = () => {
      const name = el.dataset.pref;
      const next = el.type === 'checkbox' ? el.checked : !settings.flag(name);
      settings.setFlag(name, next);
      applyPrefs();
    };
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'click', toggle);
  });
}
