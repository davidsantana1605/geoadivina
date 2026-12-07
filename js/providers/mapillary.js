import { $ } from '../lib/dom.js';
import { settings } from '../lib/settings.js';
import { getJSON, loadScript, loadCSS } from '../lib/net.js';
import { jitter, randomIn } from '../lib/geo.js';

const VERSION = '4.1.2';
let viewer = null;

async function loadViewer() {
  loadCSS(`https://unpkg.com/mapillary-js@${VERSION}/dist/mapillary.css`);
  await loadScript(`https://unpkg.com/mapillary-js@${VERSION}/dist/mapillary.js`);
}

export const mapillary = {
  id: 'm',
  label: 'Mapillary',
  available: () => !!settings.mapillaryToken,

  async find(city, cfg) {
    for (let k = 0; k < 4; k++) {
      const { lat, lon } = jitter(city, 0.3);
      const h = 0.04; // bbox de ~9 km (la API limita el área)
      const url =
        `https://graph.mapillary.com/images?access_token=${encodeURIComponent(settings.mapillaryToken)}` +
        `&fields=id,computed_geometry,is_pano&bbox=${lon - h},${lat - h},${lon + h},${lat + h}&limit=200`;
      let json;
      try {
        json = await getJSON(url);
      } catch (e) {
        if (e.status === 401 || e.status === 403) {
          const err = new Error('El token de Mapillary no es válido.');
          err.fatal = true;
          throw err;
        }
        throw e;
      }
      let items = (json.data || []).filter((x) => x.computed_geometry);
      if (cfg.pano) items = items.filter((x) => x.is_pano);
      if (items.length) {
        const x = randomIn(items);
        const [lng, lt] = x.computed_geometry.coordinates;
        return { p: 'm', id: x.id, lat: lt, lon: lng };
      }
    }
    return null;
  },

  async show(loc, cfg) {
    await loadViewer();
    $('#mly').hidden = false;
    if (!viewer) {
      viewer = new window.mapillary.Viewer({
        accessToken: settings.mapillaryToken,
        container: 'mly',
        imageId: loc.id,
        component: { cover: false },
      });
      window.addEventListener('resize', () => viewer?.resize());
    } else {
      try {
        await viewer.moveTo(loc.id);
      } catch {
        /* imagen no disponible: el visor mantiene la anterior */
      }
    }
    const move = cfg.mode === 'move';
    const fixed = cfg.mode === 'nmpz';
    try {
      ['direction', 'sequence'].forEach((c) => (move ? viewer.activateComponent(c) : viewer.deactivateComponent(c)));
      ['pointer', 'keyboard', 'zoom'].forEach((c) => (fixed ? viewer.deactivateComponent(c) : viewer.activateComponent(c)));
      viewer.resize();
    } catch {
      /* componente no disponible */
    }
  },

  hide() {
    $('#mly').hidden = true;
  },
};
