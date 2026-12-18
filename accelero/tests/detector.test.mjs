import test from 'node:test';
import assert from 'node:assert/strict';
import { createDetector } from '../detector.mjs';

function drive(rate = 60) {
  const d = createDetector();
  let tick = 0;
  const now = () => tick / rate;
  // z può essere una funzione del tempo: vibrazioni verticali della strada.
  function motion(seconds, x = 0, z = 0) {
    for (let i = 0; i < Math.round(seconds * rate); i++) {
      tick++;
      const v = typeof z === 'function' ? z(now()) : z;
      d.feed(now(), [x, 0, v], [x, 0, 9.81 + v]);
    }
    return d.read(now());
  }
  function gps(speed, accuracy = 6, age = 0) {
    return d.gps(now(), now() - age, speed, accuracy);
  }
  motion(1.3);
  assert.equal(d.read(now()).phase, 'launch');
  motion(1, 2);
  assert.equal(d.read(now()).phase, 'live');
  return { d, now, motion, gps };
}

for (const rate of [20, 60, 100]) {
  test('Partenza, velocità costante, frenata a ' + rate + ' Hz', () => {
    const { motion, gps } = drive(rate);
    gps(12);
    assert.equal(motion(0.5, 2).state, 'acc');
    assert.equal(motion(2).state, 'const');
    assert.equal(motion(1, -2).state, 'dec');
  });
}
test('Il GPS impreciso a zero non fa comparire FERMO', () => {
  const { motion, gps } = drive();
  gps(11.4);
  motion(1.5);
  assert.equal(gps(0, 150), false);
  const s = motion(1);
  assert.equal(s.state, 'const');
  assert.ok(s.speed > 11);
});
test('Nessuna velocità valida, nessuna lettura inventata', () => {
  const { motion, gps } = drive();
  for (const speed of [null, NaN, Infinity, -1, undefined]) {
    assert.equal(gps(speed), false);
    assert.equal(motion(1).speed, null);
  }
  assert.equal(motion(1).state, 'const');
});
test('Fix nulli non prolungano la stima e la ricezione riparte', () => {
  const { motion, gps } = drive();
  gps(10);
  motion(2);
  gps(null);
  assert.equal(motion(2).gps, 'estimate');
  gps(null);
  assert.equal(motion(5).speed, null);
  gps(7);
  assert.equal(motion(0.1).speed, 7);
});
const road = (t) => 0.5 * Math.sin(2 * Math.PI * 11 * t);
test('Su strada che vibra serve la conferma del GPS, poi ripartenza', () => {
  const { motion, gps } = drive();
  motion(2, 0, road);
  gps(0);
  assert.equal(motion(1, 0, road).state, 'const');
  gps(0);
  assert.equal(motion(0.1, 0, road).state, 'stop');
  assert.equal(motion(1, 2).state, 'acc');
});
test('A sensori quieti la sosta arriva col primo fix a zero', () => {
  const { motion, gps } = drive();
  motion(2, 0, road);
  gps(0);
  const s = motion(1);
  assert.equal(s.state, 'stop');
  assert.equal(s.stopBy, 'sensors');
});
test('La sosta resta se il GPS smette di aggiornarsi, finché i sensori sono quieti', () => {
  const { motion, gps } = drive();
  motion(2, 0, road);
  gps(0);
  motion(1);
  assert.equal(motion(10).state, 'stop');
  // Vibrazioni prolungate senza spinte e senza GPS: si riparte piano.
  assert.equal(motion(4, 0, road).state, 'const');
});
test('Scarta fix in ritardo, duplicati o fuori ordine', () => {
  const { motion, gps } = drive();
  assert.ok(gps(10));
  assert.equal(gps(0), false);
  motion(1);
  assert.equal(gps(0, 5, 2), false);
  motion(5);
  assert.equal(gps(0, 5, 4), false);
  assert.equal(motion(0.1).gps, 'estimate');
});
test('I dossi verticali non generano una frenata', () => {
  const { motion } = drive();
  assert.equal(motion(2, 0, -3).state, 'const');
});
test('Inverti dopo una partenza in retromarcia: spinte e frenate nel verso giusto', () => {
  const { d, motion } = drive();
  d.flip();
  // La stessa spinta della partenza ora è retromarcia che accelera.
  const s = motion(1, 2);
  assert.equal(s.state, 'acc');
  assert.equal(s.direction, -1);
  motion(1);
  assert.equal(motion(1, -1.3).state, 'dec');
});
test('Scarta dati incompleti e gestisce un intervallo senza sensori', () => {
  const { d, now, gps } = drive();
  gps(12);
  assert.equal(d.feed(now() + 0.1, [0, null, 0], [0, 0, 9.8]), null);
  const s = d.feed(now() + 15, [0, 0, 0], [0, 0, 9.8]);
  assert.equal(s.speed, null);
  assert.equal(s.state, 'const');
});
test('Non calibra senza gravità o con movimento continuo', () => {
  const d = createDetector();
  for (let i = 0; i <= 120; i++) d.feed(i / 60, [0, 0, 0], [0, 0, 0]);
  for (let i = 121; i <= 240; i++) d.feed(i / 60, [2, 0, 0], [2, 0, 9.8]);
  assert.equal(d.read(4).phase, 'rest');
});
