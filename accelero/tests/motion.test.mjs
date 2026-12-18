import test from 'node:test';
import assert from 'node:assert/strict';
import { createDetector } from '../detector.mjs';

function drive(gravitySign = 1, hz = 60) {
  const d = createDetector({ gravitySign });
  let tick = 0;
  const now = () => tick / hz;
  function run(seconds, forward = 0, right = 0) {
    // Telefono verticale sul cruscotto, schermo rivolto all'indietro.
    const a = [right, 0, -forward].map((v) => v * gravitySign);
    for (let i = 0; i < Math.round(seconds * hz); i++) {
      tick++;
      d.feed(now(), a, [a[0], gravitySign * 9.81, a[2]]);
    }
    return d.read(now());
  }
  function gps(speed, lag = 0) {
    assert.ok(d.gps(now(), now() - lag, speed, 5));
    return d.read(now());
  }
  run(1.5);
  run(1, 2);
  return { run, gps, d };
}

for (const sign of [1, -1]) {
  test('Curve con gravità di segno ' + sign + ' senza variazioni di velocità', () => {
    const { run, gps, d } = drive(sign);
    run(1);
    gps(12);
    const right = run(1, 0, 2);
    assert.ok(right.lateral > 1.9);
    assert.equal(right.speed, 12);
    assert.equal(right.state, 'const');
    assert.ok(run(1, 0, -2).lateral < -1.9);
    d.flip();
    assert.ok(run(1, 0, -2).lateral > 1.9);
    assert.ok(Math.abs(run(1).lateral) < 0.01);
  });
}

for (const rate of [20, 60, 100]) {
  test('Frenata, retromarcia, fix ritardato e nuova partenza a ' + rate + ' Hz', () => {
    const { run, gps } = drive(1, rate);
    gps(2);
    assert.equal(run(1, -2).direction, 1);
    run(0.6);
    gps(0);
    run(1);
    assert.equal(gps(0).direction, 0);
    assert.equal(run(0.05, -2).direction, 0);
    run(0.95, -2);
    const reverse = gps(1.37, 0.315);
    assert.equal(reverse.direction, -1);
    assert.equal(reverse.state, 'acc');
    assert.ok(Math.abs(reverse.speed - 2) < 0.05);
    assert.equal(run(0.8).direction, -1);
    assert.equal(run(1, 2).state, 'dec');
    run(0.6);
    gps(0);
    run(1);
    assert.equal(gps(0).state, 'stop');
    assert.equal(run(0.5, 2).direction, 1);
  });
}

test('Inversione manuale dopo una prima partenza in retromarcia', () => {
  const { run, gps, d } = drive();
  gps(2);
  run(0.5, 2);
  d.flip();
  const reverse = run(0.5, 2);
  assert.equal(reverse.direction, -1);
  assert.ok(Math.abs(reverse.speed - 4) < 0.01);
  // Senza nuove informazioni il verso scelto resta.
  const later = run(9);
  assert.equal(later.direction, -1);
  assert.equal(later.speed, null);
});

test('La correzione manuale resta valida se il primo fix arriva dopo Inverti', () => {
  const { run, gps, d } = drive();
  d.flip();
  run(0.5, 2);
  const reverse = gps(2, 0.5);
  assert.equal(reverse.direction, -1);
  assert.ok(Math.abs(reverse.speed - 3) < 0.01);
});

test('Un piccolo salto isolato pesa meno di una variazione confermata', () => {
  const { run, gps } = drive();
  for (let i = 0; i < 10; i++) {
    run(1);
    gps(15);
  }
  run(1);
  assert.ok(gps(16.5).speed < 15.4);
  run(1);
  assert.ok(gps(16.5).speed > 16.1);
});

test('Senza GPS: accelerazioni sui due assi e verso dalla partenza, nessuna velocità', () => {
  const { run } = drive();
  const motion = run(1, -1, 2);
  assert.equal(motion.speed, null);
  assert.equal(motion.direction, 1);
  assert.ok(motion.a < -0.9 && motion.lateral > 1.9);
});

test('Crociera a 72 km/h con deriva, vibrazioni e oscillazioni GPS', (t) => {
  const d = createDetector();
  let total = 0,
    count = 0;
  for (let i = 1; i <= 7200; i++) {
    const time = i / 60;
    const a = time <= 2 ? 0 : time <= 12 ? 2 : 0;
    const x = a + (time < 12 ? 0 : 0.05) + 0.14 * Math.sin(time * 35);
    d.feed(time, [x, 0, 0], [x, 0, 9.81]);
    if (i % 60 === 0 && time >= 14) {
      const noise = 0.35 * Math.sin(time * 2.7) + 0.2 * Math.cos(time * 1.6);
      d.gps(time, time - 0.25, 20 + noise, 5);
    }
    if (time > 16) {
      total += Math.abs(d.read(time).speed - 20) * 3.6;
      count++;
    }
  }
  t.diagnostic('Errore assoluto medio in km/h ' + (total / count).toFixed(3));
  assert.ok(total / count < 0.36);
});
