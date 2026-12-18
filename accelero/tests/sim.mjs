// Simulatore di un veicolo con telefono nel supporto. Sistema del veicolo:
// x avanti, y sinistra, z alto. Il telefono è verticale con lo schermo verso
// il conducente, eventualmente ruotato e inclinato nel supporto.
const G = 9.81;

function random(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(next() + 1e-12)) * Math.cos(2 * Math.PI * next());
}

const multiply = (A, B) =>
  A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
const apply = (R, v) => R.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
const rotZ = (a) => [
  [Math.cos(a), -Math.sin(a), 0],
  [Math.sin(a), Math.cos(a), 0],
  [0, 0, 1],
];
const rotX = (a) => [
  [1, 0, 0],
  [0, Math.cos(a), -Math.sin(a)],
  [0, Math.sin(a), Math.cos(a)],
];

// Righe: assi del telefono espressi nel sistema del veicolo.
const PORTRAIT = [
  [0, -1, 0],
  [0, 0, 1],
  [-1, 0, 0],
];

export function mount({ yaw = 0, tilt = 0 } = {}) {
  const deg = Math.PI / 180;
  // Supporto ruotato attorno alla verticale, telefono inclinato all'indietro.
  return multiply(rotX(tilt * deg), multiply(PORTRAIT, rotZ(yaw * deg)));
}

// Asse di marcia del veicolo visto dal telefono.
export const forwardOf = (R) => apply(R, [1, 0, 0]);
export const gravityOf = (R) => apply(R, [0, 0, 1]);

/**
 * script: elenco di tratti { t: durata, a: accelerazione lungo x (sul verso
 * della velocità con segno), yaw: rotazione rad/s, side: urto laterale m/s²,
 * shake: rumore extra da fermo }.
 */
export function vehicle({
  hz = 60,
  R = mount(),
  ios = false,
  gyro = true,
  seed = 7,
  road = 0.045,
  idle = 0.03,
  gps,
} = {}) {
  const noise = random(seed);
  let t = 0,
    v = 0,
    yaw = 0,
    pitch = 0,
    lastA = 0;
  const history = [];
  const fixes = [];
  let nextFix = 1;
  function step(target, segment, sink) {
    const dt = 1 / hz;
    t += dt;
    // Accelerazione lungo x limitata dal raggiungimento dello zero.
    let a = segment.a ?? 0;
    if (segment.stopAtZero && Math.abs(v) < 1e-6) a = 0;
    const next = v + a * dt;
    if (segment.stopAtZero && v !== 0 && Math.sign(next) !== Math.sign(v)) {
      a = -v / dt;
    }
    v += a * dt;
    if (Math.abs(v) < 1e-9) v = 0;
    yaw = segment.yaw ?? 0;
    // Beccheggio: oscillazione dopo una variazione brusca di spinta.
    const jerk = a - lastA;
    lastA = a;
    pitch = pitch * Math.exp(-dt / 0.3) + 0.03 * jerk;
    const speed = Math.abs(v);
    const shake = idle + road * Math.min(10, speed) + (segment.shake ?? 0);
    const spin = 0.004 + 0.006 * Math.min(8, speed) + (segment.shake ?? 0) * 0.05;
    const linear = [
      a + shake * noise(),
      v * yaw + (segment.side ?? 0) + shake * noise(),
      1.6 * shake * noise(),
    ];
    const omega = [spin * noise(), pitch + spin * noise(), yaw + spin * noise()];
    let pa = apply(R, linear);
    let pg = apply(
      R,
      linear.map((x, i) => x + (i === 2 ? G : 0)),
    );
    if (ios) {
      pa = pa.map((x) => -x);
      pg = pg.map((x) => -x);
    }
    const rot = gyro ? apply(R, omega) : undefined;
    history.push({ t, v });
    const sample = { t, a: pa, ag: pg, rot, v };
    sink?.(sample);
    // GPS: misura in ritardo, eventualmente senza velocità da fermo.
    if (gps && t >= nextFix - 1e-9) {
      nextFix += gps.every ?? 1;
      const lag = gps.lag ?? 0.8;
      const measured = history.findLast((h) => h.t <= t - lag) ?? history[0];
      const still = Math.abs(measured.v) < 0.5;
      if (!(still && gps.silentWhenStill)) {
        const value = still && gps.nullWhenStill ? null : Math.abs(measured.v) + 0.12 * noise();
        // Il tempo dichiarato dal browser può non coincidere con la misura.
        const stamp = Math.max(0, t - (gps.claimed ?? lag));
        fixes.push({ now: t, t: stamp, speed: value === null ? null : Math.max(0, value) });
        target?.gps?.(t, stamp, value === null ? null : Math.max(0, value), gps.accuracy ?? 8);
      }
    }
    return sample;
  }
  function run(target, segments, observe) {
    for (const segment of segments) {
      const n = Math.round(segment.t * hz);
      for (let i = 0; i < n; i++) {
        const s = step(target, segment);
        const data = target?.feed?.(s.t, s.a, s.ag, s.rot);
        observe?.({ ...s, data, segment });
      }
    }
  }
  return {
    run,
    now: () => t,
    speed: () => v,
    fixes,
  };
}
