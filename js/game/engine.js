import { $, say, alertMsg, setText } from '../lib/dom.js';
import { distanceKm, compass, scoreFor, formatKm } from '../lib/geo.js';
import { reverseGeocode } from '../lib/net.js';
import { findLocation, showLocation, resolveProvider } from '../providers/index.js';
import { S, resetState, totalScore } from './state.js';
import { showScreen } from './screens.js';
import { initMinimap, resetMinimap, setBig, getGuess } from './minimap.js';
import { drawRoundMap, renderFinal } from './results.js';

/** Inicia una partida. Devuelve {ok:false, msg} si falta algo (p. ej. una clave). */
export function startGame(cfg, preset) {
  if (!preset && cfg.prov !== 'auto' && !resolveProvider(cfg).available()) {
    return { ok: false, msg: 'Falta la clave de esa fuente de imágenes. Pégala en «Claves y ajustes» o elige otra fuente.' };
  }
  const unsupported = preset ? null : resolveProvider(cfg).unsupportedModes;
  if (unsupported?.includes(cfg.mode)) {
    return { ok: false, msg: 'Ese modo no está disponible con Google Street View (Embed). Elige «Google (API JavaScript)», otro modo u otra fuente.' };
  }
  resetState(cfg, preset);
  $('#gameError').hidden = true;
  showScreen('game');
  initMinimap();
  setBig(false);
  loadRound();
  return { ok: true };
}

export function abandon() {
  S.over = true;
  clearInterval(S.timer);
  showScreen('setup');
}

function getLocation(i) {
  if (S.locs[i]) return Promise.resolve(S.locs[i]);
  if (!S.pending[i]) {
    S.pending[i] = findLocation(S.cfg)
      .then((l) => (S.locs[i] = l))
      .catch((e) => {
        delete S.pending[i];
        throw e;
      });
  }
  return S.pending[i];
}

async function loadRound() {
  clearInterval(S.timer);
  $('#loading').hidden = false;
  setText('#loadMsg', `Buscando lugar ${S.i + 1}…`);
  let loc;
  try {
    loc = await getLocation(S.i);
  } catch (e) {
    setText('#loadMsg', e.message);
    alertMsg(e.message);
    return;
  }
  if (S.over) return;
  try {
    await showLocation(loc, S.cfg);
  } catch (e) {
    setText('#loadMsg', e.message);
    alertMsg(e.message);
    return;
  }
  $('#loading').hidden = true;
  const streak = S.cfg.mode === 'streak';
  setText('#hRound', streak ? `Racha ${S.streak}` : `Ronda ${S.i + 1}/${S.total}`);
  setText('#hScore', `${totalScore().toLocaleString('es')} pts`);
  resetMinimap(S.cfg.region);
  startTimer();
  say(`${$('#hRound').textContent}. ${S.cfg.time ? `Tienes ${S.cfg.time} segundos.` : 'Sin límite de tiempo.'}`);
  // Precarga el siguiente lugar mientras juegas.
  if (!S.challenge && (streak || S.i + 1 < S.total)) getLocation(S.i + 1).catch(() => {});
}

function startTimer() {
  if (!S.cfg.time) return setText('#hTime', '⏱ ∞');
  S.endsAt = Date.now() + S.cfg.time * 1000;
  let last = -1;
  const tick = () => {
    const left = Math.max(0, Math.ceil((S.endsAt - Date.now()) / 1000));
    setText('#hTime', `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
    if (left !== last && [30, 10, 5].includes(left)) say(`${left} segundos`);
    last = left;
    if (left <= 0) {
      clearInterval(S.timer);
      submitGuess(true);
    }
  };
  tick();
  S.timer = setInterval(tick, 250);
}

export async function submitGuess(auto = false) {
  if (S.busy || S.over) return;
  S.busy = true;
  clearInterval(S.timer);
  const streak = S.cfg.mode === 'streak';
  const loc = S.locs[S.i];
  const g = getGuess();
  const km = g ? distanceKm(g.lat, g.lon, loc.lat, loc.lon) : null;
  const pts = g && !streak ? scoreFor(km, S.cfg.region) : 0;
  S.scores.push(pts);
  S.kms.push(km);

  showScreen('result');
  setText('#rh', `Ronda ${S.i + 1}`);
  setText('#rscore', streak ? '' : `+${pts.toLocaleString('es')} puntos`);
  let text = g
    ? `Estabas a ${formatKm(km)} del lugar real. Tu pin estaba al ${compass(loc.lat, loc.lon, g.lat, g.lon)} del lugar correcto.`
    : auto
      ? 'Se acabó el tiempo y no colocaste ningún pin: 0 puntos.'
      : 'Sin respuesta.';
  setText('#rtext', `${text} Cargando nombre del lugar…`);
  $('#btnNext').disabled = true;
  drawRoundMap(loc, g);
  $('#rh').focus();

  const place = await reverseGeocode(loc.lat, loc.lon, streak ? 3 : 10);
  let ended = false;
  if (streak) {
    const mine = g ? await reverseGeocode(g.lat, g.lon, 3) : {};
    const ok = !!(g && mine.cc && place.cc && mine.cc === place.cc);
    if (ok) {
      S.streak++;
      text = `¡Correcto! Era ${place.country}. Racha: ${S.streak}.`;
    } else {
      ended = true;
      text = `Fallaste. Era ${place.country || 'un lugar desconocido'}${mine.country ? ` y elegiste ${mine.country}` : ''}. Racha final: ${S.streak}.`;
    }
    S.scores[S.scores.length - 1] = ok ? 1 : 0;
  }
  setText('#rtext', text + (place.name ? ` Lugar real: ${place.name}.` : ''));
  say(`${$('#rscore').textContent}. ${$('#rtext').textContent}`);

  S.finishing = ended || (!streak && S.i + 1 >= S.total);
  setText('#btnNext', S.finishing ? 'Ver resumen ▶' : 'Siguiente ▶');
  $('#btnNext').disabled = false;
  S.busy = false;
  $('#btnNext').focus();
}

export function nextRound() {
  if (S.finishing) {
    showScreen('final');
    return renderFinal();
  }
  S.i++;
  showScreen('game');
  loadRound();
}
