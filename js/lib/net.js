export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** fetch JSON con tiempo máximo. */
export async function getJSON(url, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const loaded = new Map();

/** Carga un script externo una sola vez. */
export function loadScript(src) {
  if (!loaded.has(src)) {
    loaded.set(
      src,
      new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = resolve;
        s.onerror = () => {
          loaded.delete(src);
          reject(new Error(`No se pudo cargar ${src}`));
        };
        document.head.appendChild(s);
      }),
    );
  }
  return loaded.get(src);
}

export function loadCSS(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  document.head.appendChild(l);
}

/* Nominatim (OpenStreetMap): política de uso → máx. 1 petición por segundo. */
let lastNominatim = 0;
async function nominatim(path) {
  const wait = lastNominatim + 1100 - Date.now();
  if (wait > 0) await sleep(wait);
  lastNominatim = Date.now();
  const sep = path.includes('?') ? '&' : '?';
  return getJSON(`https://nominatim.openstreetmap.org/${path}${sep}format=jsonv2&accept-language=es`);
}

/** Geocodificación inversa: nombre del lugar y país. */
export async function reverseGeocode(lat, lon, zoom = 8) {
  try {
    const j = await nominatim(`reverse?lat=${lat}&lon=${lon}&zoom=${zoom}`);
    return { name: j.display_name || null, cc: j.address?.country_code, country: j.address?.country };
  } catch {
    return {};
  }
}

/** Búsqueda de un lugar por nombre; devuelve {lat, lon} o null. */
export async function searchPlace(query) {
  const j = await nominatim(`search?limit=1&q=${encodeURIComponent(query)}`);
  return j.length ? { lat: +j[0].lat, lon: +j[0].lon } : null;
}
