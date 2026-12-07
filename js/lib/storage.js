const PREFIX = 'geoadivina.';

export const store = {
  get(key, fallback = '') {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, String(value));
    } catch {
      /* almacenamiento no disponible */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* noop */
    }
  },
};

/** Copia los valores guardados por la primera versión (claves «gg_*») una sola vez. */
export function migrateLegacy() {
  const map = { gg_gkey: 'gkey', gg_token: 'mlytoken', gg_contrast: 'contrast', gg_big: 'big' };
  try {
    for (const [old, now] of Object.entries(map)) {
      const v = localStorage.getItem(old);
      if (v !== null && localStorage.getItem(PREFIX + now) === null) localStorage.setItem(PREFIX + now, v);
    }
  } catch {
    /* noop */
  }
}
