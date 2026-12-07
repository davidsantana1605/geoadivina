export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Anuncio cortés para lectores de pantalla (no interrumpe). */
export function say(text) {
  const live = $('#live');
  if (!live) return;
  live.textContent = '';
  setTimeout(() => (live.textContent = text), 60);
}

/** Anuncio asertivo (errores). */
export function alertMsg(text) {
  const el = $('#alert');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => (el.textContent = text), 60);
}

export function setText(sel, text) {
  const el = $(sel);
  if (el) el.textContent = text;
}
