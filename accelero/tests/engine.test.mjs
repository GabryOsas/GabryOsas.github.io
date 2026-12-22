import test from 'node:test';
import assert from 'node:assert/strict';
import { createEngine, readMotion } from '../engine.mjs';
import { drive, mount, ROUTES } from './road.mjs';
import { measure } from './bench.mjs';
import { CASES } from './stress.mjs';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} invece di ${b}`);

test('rotationRate: alpha è x, beta è y, gamma è z', () => {
  const event = {
    accelerationIncludingGravity: { x: 1, y: 9.8, z: 0 },
    rotationRate: { alpha: 180, beta: 90, gamma: 45 },
  };
  const { f, w } = readMotion(event, false);
  assert.deepEqual(f, [1, 9.8, 0]);
  [Math.PI, Math.PI / 2, Math.PI / 4].forEach((v, i) => near(w[i], v));
  assert.deepEqual(readMotion(event, true).f, [-1, -9.8, -0]);
});

test('eventi incompleti: senza giroscopio si va avanti, senza accelerometro no', () => {
  const g = { x: 0, y: 9.8, z: 0 };
  assert.equal(readMotion({ accelerationIncludingGravity: null }, false), null);
  assert.equal(readMotion({ accelerationIncludingGravity: { x: null, y: null, z: null } }, false), null);
  assert.equal(readMotion({ accelerationIncludingGravity: g, rotationRate: null }, false).w, null);
  assert.equal(
    readMotion({ accelerationIncludingGravity: g, rotationRate: { alpha: null, beta: null, gamma: null } }, false).w,
    null,
  );
});

test('curva a destra con il telefono verticale: turn e lateral positivi', () => {
  for (const apple of [true, false]) {
    const engine = createEngine();
    const seen = [];
    drive([{ t: 2 }, { t: 5, a: 2 }, { t: 3, yaw: -0.25 }], { apple, R: mount(), gps: null }, {
      motion(t, event) {
        const m = readMotion(event, apple);
        engine.feed(t, m.f, m.w);
        if (t > 8.5) seen.push(engine.read(t));
      },
    });
    assert.ok(seen.filter((r) => r.turn === 1 && r.lateral > 0).length > 0.9 * seen.length);
  }
});

for (const [name, route] of Object.entries(ROUTES))
  test('percorso: ' + name, () => {
    for (const apple of [true, false])
      for (const seed of [5, 6]) {
        const s = measure(route, {
          apple,
          seed,
          R: mount({ yaw: -25, tilt: 15 }),
          gps: { lag: 1, claimed: 0.4, nullStill: !apple },
        });
        assert.ok(s.way <= 0.01 * s.wayN, 'verso');
        assert.ok(s.stop <= 0.12 * s.stopN, 'sosta');
        assert.ok(s.state <= 0.1 * s.stateN, 'stato');
        assert.ok(3.6 * Math.sqrt(s.err / s.errN) < 3.5, 'velocità');
      }
  });

for (const name of ['galleria', 'GPS muto da fermo', 'diesel che vibra', 'giroscopio che deriva', '30 Hz', '100 Hz Android', 'supporto girato di 50°', 'disteso, girato di 30°', 'inclinato a 60°'])
  test('esce dal parcheggio in retro: ' + name, () => {
    const s = measure(ROUTES['esco dal parcheggio in retro'], {
      gps: { lag: 0.9, claimed: 0.4 },
      seed: 9,
      ...CASES[name],
    });
    assert.ok(s.back <= 0.02 * s.backN, `retro sbagliata per ${s.back} campioni su ${s.backN}`);
  });

test('schermo verso la strada: Inverti sistema il verso, oltre i 23 km/h lo fa da solo', () => {
  const run = (script, flipAt) => {
    const engine = createEngine();
    let flipped = false;
    drive(script, { R: mount({ back: true, tilt: 10 }) }, {
      motion(t, event) {
        const m = readMotion(event, true);
        engine.feed(t, m.f, m.w);
        if (flipAt && t > flipAt && !flipped) {
          flipped = true;
          engine.flip();
        }
      },
      gps: (g) => engine.gps(g),
    });
    return engine.read().direction;
  };
  const slow = [{ t: 2 }, { t: 3, a: 1 }, { t: 3 }];
  assert.equal(run(slow), -1);
  assert.equal(run(slow, 1.5), 1);
  assert.equal(run(slow, 6), 1);
  assert.equal(run([{ t: 2 }, { t: 6, a: 2 }, { t: 2 }]), 1);
});

test('dopo una pausa dei sensori la velocità torna dal GPS', () => {
  const engine = createEngine();
  const feed = (from, to) => {
    for (let t = from; t < to; t += 1 / 60) engine.feed(t, [0.3 * Math.sin(t * 90), 9.81, 0], [0, 0, 0]);
  };
  feed(0, 2);
  assert.equal(engine.read().state, 'stop');
  feed(5, 5.5);
  assert.equal(engine.gps({ now: 5.5, t: 5.4, speed: 12, accuracy: 5, heading: 0 }), true);
});
