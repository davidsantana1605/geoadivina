import { $ } from '../lib/dom.js';

/** Pantallas: setup | result | final (dentro de la página) y game (a pantalla completa). */
export function showScreen(name) {
  const inGame = name === 'game';
  $('#site').hidden = inGame;
  $('#game').hidden = !inGame;
  if (!inGame) {
    for (const id of ['setup', 'result', 'final']) $('#' + id).hidden = id !== name;
    window.scrollTo(0, 0);
  }
}
