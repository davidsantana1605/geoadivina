import { $, alertMsg, setText } from './lib/dom.js';
import { settings } from './lib/settings.js';
import { PROVIDERS } from './providers/index.js';
import { testKey } from './providers/googleEmbed.js';
import { setGoogleErrorHandler } from './providers/google.js';
import { startGame, abandon, submitGuess, nextRound } from './game/engine.js';
import { bindMinimap } from './game/minimap.js';
import { buildChallengeLink, readChallenge } from './game/challenge.js';
import { showScreen } from './game/screens.js';
import { S } from './game/state.js';

/* ---------- claves ---------- */
setGoogleErrorHandler((msg) => {
  setText('#gkeyMsg', `⚠ ${msg}`);
  alertMsg(msg);
  if (!$('#game').hidden) {
    setText('#gameErrorText', msg);
    $('#gameError').hidden = false;
  }
});

function bindKey(inputSel, msgSel, get, set, label) {
  const input = $(inputSel);
  input.value = get();
  if (input.value) setText(msgSel, `${label} cargada.`);
  input.addEventListener('change', () => {
    set(input.value);
    setText(msgSel, get() ? `${label} guardada en este navegador. Si ya habías iniciado una partida, recarga la página.` : '');
  });
}
bindKey('#gkey', '#gkeyMsg', () => settings.googleKey, (v) => (settings.googleKey = v), 'Clave');
bindKey('#mlytoken', '#mlyMsg', () => settings.mapillaryToken, (v) => (settings.mapillaryToken = v), 'Token');

$('#testGoogle').addEventListener('click', async () => {
  if (!settings.googleKey) return setText('#gkeyMsg', 'Primero pega tu clave.');
  setText('#gkeyMsg', 'Probando la clave…');
  const res = await testKey();
  setText('#gkeyMsg', res.msg);
  if (!res.ok) alertMsg(res.msg);
});

/* ---------- configuración de partida ---------- */
function readConfig() {
  const f = $('#cfgForm');
  return {
    region: f.region.value,
    rounds: +f.rounds.value,
    time: +f.time.value,
    mode: f.mode.value,
    prov: f.prov.value,
    pano: f.pano.checked,
  };
}

function begin(cfg, preset) {
  const res = startGame(cfg, preset);
  if (!res.ok) {
    setText('#formMsg', res.msg);
    alertMsg(res.msg);
  }
}

$('#cfgForm').addEventListener('submit', (e) => {
  e.preventDefault();
  setText('#formMsg', '');
  begin(readConfig());
});

/* ---------- desafíos ---------- */
const challenge = readChallenge();
if (challenge) {
  $('#challengeBanner').hidden = false;
  $('#btnChallenge').addEventListener('click', () => {
    const missing = [...new Set(challenge.locs.map((l) => l.p))].filter((p) => !PROVIDERS[p].available());
    if (missing.length) {
      const names = missing.map((p) => PROVIDERS[p].label).join(' y ');
      const msg = `Este desafío usa ${names}: pega primero tu clave en «Claves y ajustes».`;
      setText('#formMsg', msg);
      alertMsg(msg);
      $('#keysPanel').open = true;
      return;
    }
    begin(challenge.cfg, challenge.locs);
  });
}

$('#btnShare').addEventListener('click', async () => {
  const url = buildChallengeLink();
  try {
    await navigator.clipboard.writeText(url);
    setText('#shareMsg', 'Enlace copiado. Envíalo a tus amigos: jugarán los mismos lugares.');
  } catch {
    setText('#shareMsg', `Copia este enlace: ${url}`);
  }
});

/* ---------- controles de la partida ---------- */
bindMinimap();
$('#btnGuess').addEventListener('click', () => submitGuess(false));
$('#btnNext').addEventListener('click', nextRound);
$('#btnQuit').addEventListener('click', () => confirm('¿Salir de la partida?') && abandon());
$('#btnCancel').addEventListener('click', abandon);
$('#btnErrorBack').addEventListener('click', abandon);
$('#btnAgain').addEventListener('click', () => begin({ ...S.cfg }));
$('#btnMenu').addEventListener('click', () => showScreen('setup'));
