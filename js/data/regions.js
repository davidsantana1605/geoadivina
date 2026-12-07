/**
 * Zonas de juego.
 * - center/zoom: vista inicial del minimapa de respuesta.
 * - scale: distancia (km) de referencia para la puntuación; cuanto menor, más exigente.
 */
export const REGIONS = {
  mundo: { name: 'Todo el mundo', center: [20, 0], zoom: 2, scale: 14916.862 },
  eu: { name: 'Europa', center: [52, 12], zoom: 4, scale: 4500 },
  es: { name: 'España', center: [39.8, -3.5], zoom: 5, scale: 1000 },
  na: { name: 'Norteamérica y Centroamérica', center: [30, -95], zoom: 3, scale: 7500 },
  sa: { name: 'Sudamérica', center: [-17, -60], zoom: 3, scale: 7500 },
  as: { name: 'Asia', center: [30, 90], zoom: 3, scale: 9000 },
  af: { name: 'África', center: [2, 20], zoom: 3, scale: 8000 },
  oc: { name: 'Oceanía', center: [-28, 150], zoom: 3, scale: 6500 },
};

export const MODES = {
  move: 'Con movimiento',
  nomove: 'Sin movimiento',
  nmpz: 'Sin mover, girar ni zoom',
  streak: 'Racha de países',
};
