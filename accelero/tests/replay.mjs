// Rilegge un viaggio salvato dall'app: node tests/replay.mjs accelero.json [passo in secondi]
import { readFileSync } from 'node:fs';
import { createEngine } from '../engine.mjs';

const [file, every = 0.5] = process.argv.slice(2);
const { phone, rows } = JSON.parse(readFileSync(file, 'utf8'));
const engine = createEngine();
const start = rows[0][1];
let next = 0,
  gps = '';
console.log(phone);
for (const [kind, t, ...x] of rows) {
  if (kind === 'g') {
    const [at, speed, accuracy, heading] = x;
    engine.gps({ now: t, t: at, speed: speed < 0 ? null : speed, accuracy, heading: heading < 0 ? NaN : heading });
    gps = speed < 0 ? 'GPS –' : 'GPS ' + (speed * 3.6).toFixed(1);
    continue;
  }
  engine.feed(t, x.slice(0, 3), x.length === 6 ? x.slice(3) : null);
  if (t - start < next) continue;
  next = t - start + +every;
  const r = engine.read();
  const kmh = r.speed === null ? '–' : (r.speed * 3.6).toFixed(1);
  console.log((t - start).toFixed(1).padStart(7), r.state.padEnd(6), String(r.direction).padStart(2), kmh.padStart(6), 'km/h', r.a.toFixed(2).padStart(6), 'm/s²  curva', r.turn, gps);
}
