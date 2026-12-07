import { $, say } from '../lib/dom.js';
import { formatKm } from '../lib/geo.js';
import { store } from '../lib/storage.js';
import { S, totalScore } from './state.js';

const L = window.L;
let rmap = null;
let layer = null;

/** Dibuja el lugar real, la respuesta y la línea que las une. */
export function drawRoundMap(loc, guess) {
  if (!rmap) {
    rmap = L.map('rmap');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(rmap);
    layer = L.layerGroup().addTo(rmap);
  }
  layer.clearLayers();
  const dot = (ll, fill, label) =>
    L.circleMarker(ll, { radius: 10, color: '#000', fillColor: fill, fillOpacity: 1, weight: 3 })
      .bindTooltip(label, { permanent: true })
      .addTo(layer);
  const bounds = [[loc.lat, loc.lon]];
  dot([loc.lat, loc.lon], '#5fe08a', 'Lugar real');
  if (guess) {
    dot([guess.lat, guess.lon], '#ff7b7b', 'Tu respuesta');
    L.polyline([[guess.lat, guess.lon], [loc.lat, loc.lon]], { color: '#ffd23f', weight: 3, dashArray: '6 8' }).addTo(layer);
    bounds.push([guess.lat, guess.lon]);
  }
  setTimeout(() => {
    rmap.invalidateSize();
    rmap.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
  }, 50);
}

/** Pantalla final: total, récord personal y tabla por rondas. */
export function renderFinal() {
  const streak = S.cfg.mode === 'streak';
  const total = totalScore();
  $('#ftotal').textContent = streak
    ? `Racha: ${S.streak} país${S.streak === 1 ? '' : 'es'}`
    : `${total.toLocaleString('es')} / ${(S.total * 5000).toLocaleString('es')} puntos`;

  const key = `best.${S.cfg.mode}.${S.cfg.region}.${streak ? 0 : S.total}`;
  const best = +store.get(key, 0);
  const current = streak ? S.streak : total;
  $('#fbest').textContent = current > best ? '¡Nuevo récord personal en esta configuración!' : `Tu récord en esta configuración: ${best.toLocaleString('es')}`;
  if (current > best) store.set(key, current);

  $('#ftable').innerHTML = S.scores
    .map((p, i) => {
      const dist = S.kms[i] == null ? '—' : formatKm(S.kms[i]);
      const pts = streak ? (p ? '✔ acierto' : '✘ fallo') : p.toLocaleString('es');
      return `<tr><td>${i + 1}</td><td>${dist}</td><td>${pts}</td></tr>`;
    })
    .join('');
  $('#shareMsg').textContent = '';
  $('#btnShare').hidden = S.locs.length === 0;
  $('#fh').focus();
  say($('#ftotal').textContent);
}
