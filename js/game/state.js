/** Estado de la partida en curso (módulo singleton). */
export const S = {
  cfg: null, // {region, rounds, time, mode, prov, pano}
  locs: [], // lugares ya resueltos [{p,id,lat,lon}]
  pending: {}, // promesas de búsqueda por índice de ronda
  i: 0, // ronda actual (0-based)
  total: 0,
  scores: [],
  kms: [],
  streak: 0,
  timer: null,
  endsAt: 0,
  busy: false,
  challenge: false, // true si los lugares vienen de un enlace de desafío
  over: false, // partida abandonada
  finishing: false, // la ronda actual es la última
};

export function resetState(cfg, preset) {
  Object.assign(S, {
    cfg,
    locs: preset ? preset.slice() : [],
    pending: {},
    i: 0,
    scores: [],
    kms: [],
    streak: 0,
    timer: null,
    busy: false,
    challenge: !!preset,
    over: false,
    finishing: false,
  });
  S.total = preset ? preset.length : cfg.mode === 'streak' ? Infinity : cfg.rounds;
}

export const totalScore = () => S.scores.reduce((a, b) => a + b, 0);
