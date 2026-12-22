// Simulatore: un veicolo su strada che produce gli stessi eventi del browser.
// Veicolo: x avanti, y sinistra, z alto. A differenza del vecchio simulatore
// passa da rotationRate e accelerationIncludingGravity, con i segni di Apple e
// di Android, e include pendenze, molleggio, vibrazioni e deriva.
const G = 9.80665;

function random(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(next() + 1e-12)) * Math.cos(2 * Math.PI * next());
}
const mul = (R, v) => R.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const mat = (A, B) =>
  A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));

// Telefono nel supporto. yaw: ruotato verso chi guida. tilt: 0 verticale,
// 90 disteso con lo schermo in su. landscape: in orizzontale.
export function mount({ yaw = 0, tilt = 0, landscape = false, back = false } = {}) {
  const d = Math.PI / 180,
    c = Math.cos,
    s = Math.sin;
  const a = (yaw + (back ? 180 : 0)) * d,
    b = tilt * d;
  const Z = [
    [c(a), -s(a), 0],
    [s(a), c(a), 0],
    [0, 0, 1],
  ];
  // Righe: x, y, z del telefono nel sistema del veicolo.
  const P = [
    [0, -1, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];
  const X = [
    [1, 0, 0],
    [0, c(b), -s(b)],
    [0, s(b), c(b)],
  ];
  const L = [
    [0, 1, 0],
    [-1, 0, 0],
    [0, 0, 1],
  ];
  const R = mat(X, mat(P, Z));
  return landscape ? mat(L, R) : R;
}

// Tratti: { t, a, yaw, slope }. a è lungo x: negativa da fermi = retromarcia.
// stop: frena fino a zero e poi resta lì.
export function drive(script, options = {}, sinks) {
  const {
    hz = 60,
    R = mount(),
    apple = true,
    gyro = true,
    seed = 1,
    road = 1,
    idle = 0.03,
    drift = 0.0015,
    gps = {},
  } = options;
  const n = random(seed);
  const dt = 1 / hz;
  let t = 0,
    v = 0,
    x = 0,
    a = 0,
    yaw = 0,
    slope = 0,
    heading = 0.7,
    squat = 0,
    squatRate = 0,
    roll = 0,
    rollBefore = 0,
    pitchBefore = 0,
    low = [0, 0, 0],
    nextFix = 0.4;
  const w0 = [n() * drift, n() * drift, n() * drift];
  const past = [];
  const out = [];
  for (const part of script) {
    const steps = Math.round(part.t * hz);
    for (let i = 0; i < steps; i++) {
      t += dt;
      // Il piede non è istantaneo: circa 0,25 s per arrivare a regime.
      let want = part.a ?? 0;
      if (part.stop) want = v === 0 ? 0 : -Math.sign(v) * Math.abs(part.stop);
      a += (want - a) * (1 - Math.exp(-dt / 0.12));
      if (part.stop && v !== 0 && Math.abs(v) <= Math.abs(a) * dt * 1.01) {
        v = 0;
        a = 0;
      } else if (part.stop && v === 0) a = 0;
      else if (!part.stop && !part.a && v === 0) a = 0;
      const vBefore = v;
      v += a * dt;
      if (part.stop && Math.sign(v) !== Math.sign(vBefore)) v = 0;
      x += v * dt;
      yaw += ((v === 0 ? 0 : (part.yaw ?? 0)) - yaw) * (1 - Math.exp(-dt / 0.3));
      heading -= yaw * dt;
      slope += ((part.slope ?? 0) - slope) * (1 - Math.exp(-(Math.abs(v) * dt) / 6));
      // Molleggio: la carrozzeria si alza e si abbassa, e oscilla alla sosta.
      const k = (2 * Math.PI * 1.3) ** 2;
      const force = k * (0.011 * a - squat) - 2 * 0.28 * Math.sqrt(k) * squatRate;
      squatRate += force * dt;
      squat += squatRate * dt;
      const pitch = slope + squat;
      roll += (-0.012 * v * yaw - roll) * (1 - Math.exp(-dt / 0.2));
      const speed = Math.abs(v);
      const rough = road * (0.08 * Math.min(1, speed / 0.8) + 0.075 * Math.sqrt(speed));
      low = low.map((l) => l * Math.exp(-dt / 0.03) + n() * Math.sqrt(1 - Math.exp(-2 * dt / 0.03)));
      const shake = (j, s = 1) => s * (rough * low[j] + idle * n());
      const f = [
        a - 0.45 * force + G * Math.sin(pitch) + shake(0),
        v * yaw + G * Math.sin(roll) + shake(1),
        G * Math.cos(pitch) * Math.cos(roll) + shake(2, 1.7),
      ];
      const spin = 0.003 + 0.05 * rough;
      const w = [
        (roll - rollBefore) / dt + spin * n(),
        -(pitch - pitchBefore) / dt + spin * n(),
        yaw + spin * n(),
      ];
      pitchBefore = pitch;
      rollBefore = roll;
      const pf = mul(R, f).map((q) => (apple ? -q : q));
      const linear = mul(R, [f[0] - G * Math.sin(pitch), f[1], f[2] - G]).map((q) => (apple ? -q : q));
      const pw = mul(R, w).map((q, j) => ((q + w0[j]) * 180) / Math.PI);
      const event = {
        accelerationIncludingGravity: { x: pf[0], y: pf[1], z: pf[2] },
        acceleration: { x: linear[0], y: linear[1], z: linear[2] },
        rotationRate: gyro ? { alpha: pw[0], beta: pw[1], gamma: pw[2] } : null,
      };
      sinks.motion(t, event);
      past.push({ t, v, heading });
      if (gps && t >= nextFix) {
        nextFix += (gps.every ?? 1) * (1 + 0.05 * n());
        const lag = (gps.lag ?? 0.9) + 0.05 * n();
        const m = past.findLast((p) => p.t <= t - lag) ?? past[0];
        const still = Math.abs(m.v) < 0.4;
        const lost = gps.lost?.some(([from, to]) => t > from && t < to);
        if (!lost && !(still && gps.silent)) {
          const course = m.heading + (m.v < 0 ? Math.PI : 0) + (0.35 * n()) / Math.max(1, Math.abs(m.v));
          sinks.gps({
            now: t,
            t: Math.max(0, t - (gps.claimed ?? 0.5)),
            speed: still && gps.nullStill ? null : Math.max(0, Math.abs(m.v) + 0.12 * n()),
            accuracy: gps.accuracy ?? 6,
            heading: still ? null : ((course * 180) / Math.PI + 720) % 360,
          });
        }
      }
      out.push({ t, v, a, yaw, truth: v === 0 ? 0 : Math.sign(v) });
    }
  }
  return out;
}

// Percorsi reali in miniatura.
export const ROUTES = {
  'partenza e sosta': [{ t: 3 }, { t: 4, a: 1.8 }, { t: 4 }, { t: 6, stop: 2.2 }, { t: 3 }],
  'esco dal parcheggio in retro': [
    { t: 3 },
    { t: 2.5, a: -0.7 },
    { t: 3, yaw: 0.25 },
    { t: 3, stop: 1.2 },
    { t: 1.5 },
    { t: 4, a: 1.6 },
    { t: 5 },
    { t: 7, stop: 1.8 },
    { t: 2 },
  ],
  'retro lenta': [{ t: 3 }, { t: 3, a: -0.4 }, { t: 4 }, { t: 3, stop: 0.8 }, { t: 3 }],
  'inversione in tre manovre': [
    { t: 3 },
    { t: 4, a: 1.7 },
    { t: 3 },
    { t: 5, stop: 2 },
    { t: 0.9 },
    { t: 2, a: -0.8 },
    { t: 2, yaw: 0.3 },
    { t: 2.5, stop: 1.3 },
    { t: 0.8 },
    { t: 3, a: 1.4, yaw: 0.25 },
    { t: 4 },
    { t: 6, stop: 1.8 },
    { t: 2 },
  ],
  'città con curve': [
    { t: 3 },
    { t: 5, a: 2 },
    { t: 5 },
    { t: 2.5, a: -1.6 },
    { t: 4, yaw: 0.32 },
    { t: 3, a: 1.6 },
    { t: 6 },
    { t: 4, yaw: -0.15 },
    { t: 4 },
    { t: 7, stop: 2.4 },
    { t: 4 },
    { t: 4, a: 2 },
    { t: 6 },
    { t: 5, stop: 3 },
    { t: 2 },
  ],
  'salita e discesa': [
    { t: 3 },
    { t: 5, a: 1.8 },
    { t: 8, slope: 0.09 },
    { t: 5, stop: 2, slope: 0.09 },
    { t: 4, slope: 0.09 },
    { t: 4, a: 1.6, slope: 0.09 },
    { t: 10, slope: -0.07 },
    { t: 6, stop: 2, slope: -0.07 },
    { t: 3, slope: -0.07 },
    { t: 2, a: -0.8, slope: -0.07 },
    { t: 3, slope: -0.07 },
    { t: 3, stop: 1.2, slope: -0.07 },
    { t: 2, slope: -0.07 },
  ],
  'coda': [
    { t: 3 },
    ...Array.from({ length: 5 }, () => [{ t: 1.8, a: 0.9 }, { t: 2 }, { t: 2.4, stop: 1.1 }, { t: 2 }]).flat(),
  ],
  'strada veloce': [
    { t: 3 },
    { t: 10, a: 2.3 },
    { t: 30 },
    { t: 5, yaw: 0.06 },
    { t: 4, a: -1.2 },
    { t: 20 },
    { t: 12, stop: 2.4 },
    { t: 3 },
  ],
};
