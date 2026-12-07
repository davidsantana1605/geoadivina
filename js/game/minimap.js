import { $, say } from '../lib/dom.js';
import { searchPlace } from '../lib/net.js';
import { REGIONS } from '../data/regions.js';

const L = window.L; // Leaflet (script clásico cargado antes)
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
let map = null;
let marker = null;
let guess = null;

export const getGuess = () => guess;

export function initMinimap() {
  if (map) return;
  map = L.map('mini', { worldCopyJump: true, minZoom: 1 }).setView([20, 0], 2);
  L.tileLayer(TILES, { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
  map.on('click', (e) => setGuess(e.latlng));
}

export function setGuess(latlng) {
  guess = { lat: latlng.lat, lon: ((latlng.lng + 540) % 360) - 180 };
  if (marker) marker.setLatLng(latlng);
  else marker = L.marker(latlng, { keyboard: false }).addTo(map);
  $('#btnGuess').disabled = false;
  say(`Pin colocado en latitud ${latlng.lat.toFixed(1)}, longitud ${latlng.lng.toFixed(1)}. Pulsa Confirmar respuesta.`);
}

export function resetMinimap(region) {
  initMinimap();
  if (marker) {
    map.removeLayer(marker);
    marker = null;
  }
  guess = null;
  $('#btnGuess').disabled = true;
  const r = REGIONS[region];
  map.setView(r.center, Math.max(1, r.zoom - 1));
  setTimeout(() => map.invalidateSize(), 50);
}

export function setBig(on) {
  $('#miniwrap').classList.toggle('big', on);
  $('#btnBig').setAttribute('aria-expanded', String(on));
  $('#btnBig').textContent = on ? '⤡ Reducir' : '⤢ Agrandar';
  setTimeout(() => map?.invalidateSize(), 250);
}

async function goToPlace() {
  const q = $('#placeIn').value.trim();
  if (!q) return;
  say(`Buscando ${q}`);
  try {
    const found = await searchPlace(q);
    if (!found) return say('No se encontró ese lugar.');
    const ll = L.latLng(found.lat, found.lon);
    setGuess(ll);
    map.setView(ll, Math.max(map.getZoom(), 5));
  } catch {
    say('Error al buscar el lugar.');
  }
}

/** Conecta botones y atajos de teclado (P: pin en el centro, M: agrandar, Esc: reducir). */
export function bindMinimap() {
  $('#btnBig').addEventListener('click', () => setBig(!$('#miniwrap').classList.contains('big')));
  $('#btnCenter').addEventListener('click', () => map && setGuess(map.getCenter()));
  $('#btnPlace').addEventListener('click', goToPlace);
  $('#placeIn').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      goToPlace();
    }
  });
  document.addEventListener('keydown', (e) => {
    if ($('#game').hidden || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      $('#btnCenter').click();
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      $('#btnBig').click();
    } else if (e.key === 'Escape') setBig(false);
  });
}
