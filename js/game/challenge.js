import { REGIONS } from '../data/regions.js';
import { S } from './state.js';

const enc = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = (s) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/** Enlace que reproduce exactamente los lugares de la partida actual. */
export function buildChallengeLink() {
  const streak = S.cfg.mode === 'streak';
  const n = streak ? Math.max(1, S.locs.filter(Boolean).length - 1) : S.total;
  const data = {
    r: S.cfg.region,
    t: S.cfg.time,
    m: streak ? 'move' : S.cfg.mode,
    l: S.locs.slice(0, n).map((l) => [l.p, l.id, +l.lat.toFixed(5), +l.lon.toFixed(5)]),
  };
  return `${location.origin}${location.pathname}#c=${enc(JSON.stringify(data))}`;
}

/** Lee un desafío del hash de la URL; devuelve {cfg, locs} o null. */
export function readChallenge() {
  const m = location.hash.match(/^#c=(.+)$/);
  if (!m) return null;
  try {
    const d = JSON.parse(dec(m[1]));
    const locs = d.l.map(([p, id, lat, lon]) => ({ p, id, lat, lon }));
    if (!locs.length || !REGIONS[d.r] || !locs.every((l) => ['g', 'e', 'm', 'c'].includes(l.p))) return null;
    return { cfg: { region: d.r, rounds: locs.length, time: +d.t || 0, mode: d.m || 'move', prov: 'auto', pano: true }, locs };
  } catch {
    return null;
  }
}
