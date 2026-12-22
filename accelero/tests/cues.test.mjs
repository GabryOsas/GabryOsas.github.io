import test from 'node:test';
import assert from 'node:assert/strict';
import { CueMotion, flowRate } from '../cues.mjs';
import { createEngine } from '../engine.mjs';

const cruise = { direction: 1, speed: 15, a: 0, lateral: 0, sideThreshold: 0.22, state: 'const' };

test('Flusso continuo in marcia, frenata senza inversione e arresto immediato', () => {
  const m = new CueMotion();
  const rate = flowRate(cruise);
  assert.ok(rate > 0.3);
  const brake = flowRate({ ...cruise, a: -3 });
  assert.ok(brake > 0 && brake < rate);
  assert.ok(flowRate({ ...cruise, direction: -1 }) < 0);
  assert.equal(flowRate({ ...cruise, speed: null, direction: 0 }), 0);
  assert.equal(flowRate({ ...cruise, speed: 0 }), 0);
  for (let i = 0; i < 150; i++) {
    const before = m.offset;
    m.advance(1 / 60, cruise);
    const delta = (1 + before - m.offset) % 1;
    assert.ok(delta > 0 && delta < 0.01);
  }
  const last = m.offset;
  m.advance(1 / 60, { ...cruise, state: 'stop' });
  assert.equal(m.offset, last);
  m.advance(1 / 60, { ...cruise, direction: -1 });
  assert.ok(m.offset > last);
});

test('Scorrimento uniforme da 30 a 120 Hz, con rientro invisibile ai bordi', () => {
  for (const hz of [30, 60, 90, 120]) {
    const m = new CueMotion();
    for (let i = 0; i < hz; i++) m.advance(1 / hz, cruise);
    assert.ok(Math.abs(1 - m.offset - flowRate(cruise)) < 0.02);
    m.offset = 0.875;
    assert.equal(m.row(0, 4).opacity, 0);
    m.advance(2, cruise);
    assert.ok(0.875 - m.offset < 0.03);
  }
});

test('Le due colonne si inclinano verso la svolta anche in retromarcia', () => {
  for (const direction of [1, -1])
    for (const turn of [1, -1]) {
      const m = new CueMotion();
      for (let i = 0; i < 30; i++) m.advance(1 / 60, { ...cruise, direction, lateral: 2 * turn });
      const rows = [0, 1, 2, 3].map((i) => m.row(i, 4)).sort((a, b) => direction * (a.y - b.y));
      assert.ok(rows.every((row) => row.x * turn > 0 && Math.abs(row.x) <= 1));
      assert.ok((rows[0].x - rows[3].x) * turn > 0.4);
    }
});

function drive(hz) {
  const d = createEngine();
  let tick = 0;
  // Telefono disteso con il lato alto in avanti, senza giroscopio.
  function feed(forward = 0, side = 0) {
    d.feed(++tick / hz, [side, forward, 9.81], null);
    return d.read();
  }
  for (let i = 0; i < 4 * hz; i++) feed(i >= 1.5 * hz && i < 3 * hz ? 2 : 0);
  return { d, feed };
}

for (const hz of [20, 30, 60, 100]) {
  test('Nessuna svolta per vibrazioni laterali a ' + hz + ' Hz', () => {
    for (const f of [4, 7, 9])
      for (const offset of [0, 1.5, 3]) {
        const { feed } = drive(hz);
        for (let i = 0; i < 10 * hz; i++) {
          const side = 1.1 * Math.sin((2 * Math.PI * f * i) / hz + offset);
          assert.equal(feed(0, side).turn, 0);
        }
      }
  });
  test('Un urto a veicolo fermo non avvia la retromarcia a ' + hz + ' Hz', () => {
    const { d, feed } = drive(hz);
    d.gps({ now: 4, t: 4, speed: 0, accuracy: 4 });
    for (let i = 0; i < hz; i++) feed();
    d.gps({ now: 5, t: 5, speed: 0, accuracy: 4 });
    for (let i = 1; i <= hz; i++) assert.equal(feed(i / hz <= 0.05 ? -3 : 0).state, 'stop');
    let data;
    for (let i = 0; i < hz; i++) data = feed(-1);
    assert.equal(data.direction, -1);
    assert.ok(Math.abs(data.speed - 1) < 0.2);
  });
  test('Risposta a frenata, curva e lieve accelerazione a ' + hz + ' Hz', () => {
    const { feed } = drive(hz);
    let data;
    for (let i = 0; i < Math.ceil(0.25 * hz); i++) data = feed(-2, 1.5);
    assert.equal(data.state, 'dec');
    assert.equal(data.turn, 1);
    for (let i = 0; i < Math.ceil(0.5 * hz); i++) data = feed();
    assert.equal(data.state, 'const');
    assert.equal(data.turn, 0);
    for (let i = 0; i < Math.ceil(0.4 * hz); i++) data = feed(0.62, -1.5);
    assert.equal(data.state, 'acc');
    assert.equal(data.turn, -1);
  });
}
