import { $ } from '../lib/dom.js';
import { settings } from '../lib/settings.js';
import { getJSON } from '../lib/net.js';
import { jitter } from '../lib/geo.js';

/** Comprueba la clave con una consulta de metadatos de Street View (gratuita). */
export async function testKey() {
  const key = encodeURIComponent(settings.googleKey);
  try {
    const meta = await getJSON(`https://maps.googleapis.com/maps/api/streetview/metadata?location=40.4168,-3.7038&radius=500&source=outdoor&key=${key}`);
    if (meta.status === 'OK') return { ok: true, msg: '✔ La clave es válida y hay cobertura de Street View. (Maps Embed API se confirma al jugar: si ves un error de Google en el iframe, revisa que esté habilitada y que la restricción incluya este sitio.)' };
    if (meta.status === 'REQUEST_DENIED') return { ok: false, msg: `Google denegó la solicitud: ${meta.error_message || 'revisa que «Street View Static API» esté habilitada y la restricción de la clave.'}` };
    return { ok: false, msg: `Respuesta inesperada de Google: ${meta.status}.` };
  } catch {
    return { ok: false, msg: 'No se pudo contactar con Google. Revisa tu conexión.' };
  }
}

/**
 * Google Street View mediante la Maps Embed API (iframe).
 * Google documenta esta API como "sin costo y con uso ilimitado"; solo necesita una clave.
 * Limitaciones: no se puede impedir el movimiento sin bloquear todo (el modo «sin movimiento» no está disponible);
 * el modo NMPZ se logra desactivando por completo la interacción con el iframe.
 */
export const googleEmbed = {
  id: 'e',
  label: 'Google Street View (Embed)',
  available: () => !!settings.googleKey,
  unsupportedModes: ['nomove'],

  async find(city) {
    const key = encodeURIComponent(settings.googleKey);
    for (let k = 0; k < 6; k++) {
      const { lat, lon } = jitter(city, 0.12);
      try {
        // Metadatos de Street View: comprueban que hay cobertura y no se facturan.
        const meta = await getJSON(
          `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lon}&radius=1500&source=outdoor&key=${key}`,
        );
        if (meta.status === 'OK' && /Google/i.test(meta.copyright || 'Google')) {
          return { p: 'e', id: meta.pano_id, lat: meta.location.lat, lon: meta.location.lng };
        }
        if (meta.status === 'REQUEST_DENIED') {
          const err = new Error(`Google denegó la solicitud: ${meta.error_message || 'revisa que «Street View Static API» esté habilitada y la clave bien restringida.'}`);
          err.fatal = true;
          throw err;
        }
      } catch (e) {
        if (e.fatal) throw e;
        // Metadatos no accesibles desde el navegador: usar un punto céntrico sin verificar cobertura.
        if (k >= 2) return { p: 'e', id: '', lat, lon };
      }
    }
    return null;
  },

  async show(loc, cfg) {
    const box = $('#egsv');
    const frame = $('#egsvFrame');
    const fixed = cfg.mode === 'nmpz';
    box.hidden = false;
    $('#gblock').hidden = !fixed;
    frame.tabIndex = fixed ? -1 : 0;
    frame.style.pointerEvents = fixed ? 'none' : 'auto';
    const where = loc.id ? `pano=${encodeURIComponent(loc.id)}` : `location=${loc.lat},${loc.lon}&radius=300`;
    frame.src =
      `https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(settings.googleKey)}` +
      `&${where}&heading=${Math.floor(Math.random() * 360)}&pitch=0&fov=90&language=es`;
  },

  hide() {
    $('#egsv').hidden = true;
    $('#egsvFrame').removeAttribute('src');
    $('#gblock').hidden = true;
  },
};
