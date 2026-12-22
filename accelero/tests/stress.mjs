// Condizioni difficili, mai usate per la taratura: node tests/stress.mjs
import { mount, ROUTES } from './road.mjs';
import { measure } from './bench.mjs';

export const CASES = {
  'senza GPS': { gps: null },
  'GPS lento (2 s, dichiara 0)': { gps: { lag: 2, claimed: 0 } },
  'GPS preciso nei tempi': { gps: { lag: 0.3, claimed: 0.3 } },
  'galleria': { gps: { lag: 0.9, claimed: 0.4, lost: [[8, 24]] } },
  'GPS muto da fermo': { gps: { lag: 1, claimed: 0.5, silent: true } },
  'strada rotta': { road: 2.6, idle: 0.05 },
  'diesel che vibra': { idle: 0.16, road: 1.4 },
  'giroscopio che deriva': { drift: 0.012 },
  'senza giroscopio': { gyro: false },
  '30 Hz': { hz: 30 },
  '100 Hz Android': { hz: 100, apple: false },
  'supporto girato di 50°': { R: mount({ yaw: 50, tilt: 15 }) },
  'supporto girato di -50°': { R: mount({ yaw: -50, tilt: 15 }) },
  'disteso, girato di 30°': { R: mount({ yaw: 30, tilt: 85 }) },
  'inclinato a 60°': { R: mount({ yaw: 15, tilt: 60 }) },
  'schermo verso la strada': { R: mount({ back: true, tilt: 10 }) },
};

if (process.argv[1]?.endsWith('stress.mjs')) {
  const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1).padStart(6) + '%' : '      –');
  console.log('condizione'.padEnd(30), 'verso✗  retro✗  sosta✗  stato✗  km/h±  senza');
  for (const [name, options] of Object.entries(CASES)) {
    const s = {};
    for (const route of Object.values(ROUTES))
      for (let seed = 101; seed <= 106; seed++) {
        const one = measure(route, { R: mount({ yaw: 20, tilt: 15 }), gps: { lag: 0.9, claimed: 0.4 }, ...options, seed });
        for (const k in one) s[k] = (s[k] ?? 0) + one[k];
      }
    console.log(
      name.padEnd(29), pct(s.way, s.wayN), pct(s.back, s.backN), pct(s.stop, s.stopN), pct(s.state, s.stateN),
      (3.6 * Math.sqrt(s.err / s.errN)).toFixed(1).padStart(6), pct(s.none, s.wayN),
    );
  }
}
