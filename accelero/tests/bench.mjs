// Confronto su tutti i percorsi: node tests/bench.mjs
import { drive, mount, ROUTES } from './road.mjs';
import { createEngine, readMotion } from '../engine.mjs';

const MOUNTS = [
  { yaw: 0, tilt: 10 },
  { yaw: 30, tilt: 20 },
  { yaw: -35, tilt: 5 },
  { yaw: 10, tilt: 25, landscape: true },
  { yaw: 0, tilt: 88 },
];
const PHONES = [
  { apple: true, gps: { lag: 0.9, claimed: 0.4 } },
  { apple: false, gps: { lag: 1.3, claimed: 0.2, nullStill: true }, road: 1.6, idle: 0.07 },
];

export function make(apple) {
  const e = createEngine();
  return {
    motion(t, event) {
      const m = readMotion(event, apple);
      e.feed(t, m.f, m.w);
    },
    gps: (g) => e.gps(g),
    read: (t) => e.read(t),
  };
}

// Il verso conta da 0,8 s dopo la partenza, la sosta da 0,8 s dopo l'arrivo.
export function measure(route, options) {
  const m = make(options.apple ?? true);
  let changed = 0,
    truth = 0;
  const s = { way: 0, wayN: 0, back: 0, backN: 0, stop: 0, stopN: 0, err: 0, errN: 0, state: 0, stateN: 0, none: 0 };
  const log = [];
  let aSmooth = 0;
  const feed = {
    motion(t, ev) {
      m.motion(t, ev);
      log.push({ t, r: m.read(t) });
    },
    gps: m.gps,
  };
  const out = drive(route, options, feed);
  out.forEach((o, i) => {
    const { r } = log[i];
    if (o.truth !== truth) {
      truth = o.truth;
      changed = o.t;
    }
    aSmooth += (o.a - aSmooth) * 0.12;
    if (o.t < 3 || o.t - changed < 0.8) return;
    if (truth) {
      s.wayN++;
      if (r.direction !== truth) s.way++;
      if (truth < 0) {
        s.backN++;
        if (r.direction !== -1) s.back++;
      }
      if (r.speed === null || r.speed === undefined) s.none++;
      else {
        s.err += (r.speed - Math.abs(o.v)) ** 2;
        s.errN++;
      }
      const push = truth * aSmooth;
      const right = push > 0.9 ? 'acc' : push < -0.9 ? 'dec' : Math.abs(push) < 0.1 && Math.abs(o.a) < 0.1 ? 'const' : null;
      if (right) {
        s.stateN++;
        if (r.state !== right) s.state++;
      }
    } else {
      s.stopN++;
      if (r.state !== 'stop') s.stop++;
    }
  });
  return s;
}

if (process.argv[1]?.endsWith('bench.mjs')) {
  const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1).padStart(6) + '%' : '      –');
  console.log('percorso'.padEnd(32), 'verso✗  retro✗  sosta✗  stato✗  km/h±  senza');
  const total = {};
  for (const [name, route] of Object.entries(ROUTES)) {
    const sum = {};
    for (const phone of PHONES)
      for (const where of MOUNTS)
        for (let seed = 1; seed <= 4; seed++) {
          const s = measure(route, { ...phone, R: mount(where), seed: seed * 13 });
          for (const k in s) {
            sum[k] = (sum[k] ?? 0) + s[k];
            total[k] = (total[k] ?? 0) + s[k];
          }
        }
    row(name, sum);
  }
  row('TOTALE', total);
  function row(name, s) {
    console.log(
      name.padEnd(30),
      pct(s.way, s.wayN), pct(s.back, s.backN), pct(s.stop, s.stopN), pct(s.state, s.stateN),
      (3.6 * Math.sqrt(s.err / s.errN)).toFixed(1).padStart(6), pct(s.none, s.wayN),
    );
  }
}
