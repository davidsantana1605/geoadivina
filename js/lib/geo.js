import { REGIONS } from '../data/regions.js';

const EARTH_KM = 6371.0088;
const rad = (x) => (x * Math.PI) / 180;

/** Distancia ortodrómica (haversine) en km. */
export function distanceKm(lat1, lon1, lat2, lon2) {
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

/** Dirección cardinal (en español) desde el punto 1 hacia el punto 2. */
export function compass(lat1, lon1, lat2, lon2) {
  const y = Math.sin(rad(lon2 - lon1)) * Math.cos(rad(lat2));
  const x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) - Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(rad(lon2 - lon1));
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][Math.round(deg / 45) % 8];
}

/** 0–5000 puntos; decae exponencialmente con la distancia (escala por zona). */
export function scoreFor(km, region) {
  if (km < 0.05) return 5000;
  return Math.round(5000 * Math.exp((-10 * km) / REGIONS[region].scale));
}

export function formatKm(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 100) return `${km.toFixed(1).replace('.', ',')} km`;
  return `${Math.round(km).toLocaleString('es')} km`;
}

export const randomIn = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Punto aleatorio alrededor de una ciudad (span en grados). */
export function jitter(city, span) {
  return { lat: city.lat + (Math.random() - 0.5) * span, lon: city.lon + (Math.random() - 0.5) * span };
}
