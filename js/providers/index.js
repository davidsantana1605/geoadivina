import { poolFor } from '../data/cities.js';
import { randomIn } from '../lib/geo.js';
import { google } from './google.js';
import { googleEmbed } from './googleEmbed.js';
import { mapillary } from './mapillary.js';
import { commons } from './commons.js';

export const PROVIDERS = { g: google, e: googleEmbed, m: mapillary, c: commons };

/** Proveedor a usar: el elegido o, en automático, el mejor disponible. */
export function resolveProvider(cfg) {
  if (cfg.prov !== 'auto') return PROVIDERS[cfg.prov];
  // Con clave de Google: Embed (sin costo) salvo que el modo exija la API JavaScript.
  const googleFor = cfg.mode === 'nomove' ? google : googleEmbed;
  return [googleFor, mapillary, commons].find((p) => p.available());
}

/** Busca un lugar nuevo con imágenes. Reintenta con distintas ciudades. */
export async function findLocation(cfg) {
  const provider = resolveProvider(cfg);
  const cities = poolFor(cfg.region);
  for (let i = 0; i < 14; i++) {
    try {
      const loc = await provider.find(randomIn(cities), cfg);
      if (loc) return loc;
    } catch (e) {
      if (e.fatal) throw e;
    }
  }
  throw new Error('No se encontraron imágenes. Revisa tu conexión o prueba otra zona o fuente.');
}

/** Muestra un lugar con el visor que le corresponde y oculta los demás. */
export async function showLocation(loc, cfg) {
  for (const p of Object.values(PROVIDERS)) if (p.id !== loc.p) p.hide();
  await PROVIDERS[loc.p].show(loc, cfg);
}
