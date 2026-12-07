import { $ } from '../lib/dom.js';
import { getJSON } from '../lib/net.js';
import { jitter, randomIn } from '../lib/geo.js';

/** Respaldo sin clave: fotos geolocalizadas de Wikimedia Commons (sin movimiento). */
export const commons = {
  id: 'c',
  label: 'Wikimedia Commons',
  available: () => true,

  async find(city) {
    for (let k = 0; k < 4; k++) {
      const { lat, lon } = jitter(city, 0.4);
      const url =
        'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch' +
        `&ggscoord=${lat}|${lon}&ggsradius=10000&ggslimit=60&ggsnamespace=6` +
        '&prop=imageinfo|coordinates&colimit=60&iiprop=url|size|mime&iiurlwidth=1280';
      const json = await getJSON(url);
      const pages = Object.values(json.query?.pages || {}).filter((p) => {
        const i = p.imageinfo?.[0];
        return i && p.coordinates && i.mime === 'image/jpeg' && i.width >= 1200 && i.width >= i.height;
      });
      if (pages.length) {
        const p = randomIn(pages);
        return { p: 'c', id: p.imageinfo[0].thumburl, lat: p.coordinates[0].lat, lon: p.coordinates[0].lon };
      }
    }
    return null;
  },

  async show(loc) {
    const box = $('#img');
    const photo = $('#photo');
    box.hidden = false;
    box.classList.remove('zoom');
    $('#btnZoom').hidden = false;
    $('#btnZoom').setAttribute('aria-pressed', 'false');
    $('#btnZoom').textContent = '🔍 Ampliar foto';
    photo.src = loc.id;
    // No bloquear la partida si la foto tarda: máximo 8 s.
    await new Promise((resolve) => {
      photo.onload = photo.onerror = resolve;
      setTimeout(resolve, 8000);
    });
  },

  hide() {
    $('#img').hidden = true;
    $('#btnZoom').hidden = true;
  },
};

$('#btnZoom')?.addEventListener('click', () => {
  const on = $('#img').classList.toggle('zoom');
  $('#btnZoom').setAttribute('aria-pressed', String(on));
  $('#btnZoom').textContent = on ? '🔍 Reducir foto' : '🔍 Ampliar foto';
});
