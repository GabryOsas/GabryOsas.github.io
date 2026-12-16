import test from 'node:test';
import assert from 'node:assert/strict';
import { createDetector } from '../detector.mjs';

function phone(hz) {
  const d = createDetector();
  let tick = 0;
  let sample;
  function run(seconds, x, amplitude = 0) {
    const states = new Set();
    for (let i = 0; i < Math.round(seconds * hz); i++) {
      const t = ++tick / hz;
      const a = x + amplitude * Math.sin(2 * Math.PI * 7 * t);
      sample = d.feed(t, [a, 0, 0], [a, 0, 9.81]);
      states.add(sample.state);
    }
    return { ...sample, states: [...states] };
  }
  return { run };
}

for (const hz of [20, 30, 60, 100]) {
  test('Partenza dolce e frenata leggera su fondo regolare, ' + hz + ' Hz', () => {
    const { run } = phone(hz);
    assert.equal(run(1.3, 0).phase, 'launch');
    assert.equal(run(1.5, 0.5).phase, 'live');
    assert.equal(run(1.2, 0).state, 'const');
    assert.equal(run(0.8, -0.52).state, 'dec');
  });
  test('Le vibrazioni non attivano una partenza o un cambio di stato, ' + hz + ' Hz', () => {
    const { run } = phone(hz);
    assert.equal(run(3, 0, 1.1).phase, 'launch');
    assert.equal(run(1.6, 1.8, 1.1).phase, 'live');
    run(1.2, 0, 1.1);
    assert.deepEqual(run(8, 0, 1.1).states, ['const']);
    assert.equal(run(0.4, -2, 1.1).state, 'dec');
  });
  test('Dopo un tratto rumoroso torna la sensibilità alle piccole spinte, ' + hz + ' Hz', () => {
    const { run } = phone(hz);
    run(1.5, 0);
    run(1.2, 2);
    run(2, 0);
    run(5, 0, 1.15);
    assert.equal(run(0.55, 0.48).state, 'const');
    run(7, 0);
    assert.equal(run(0.8, 0.48).state, 'acc');
  });
}
test('Un impulso di 50 ms viene ignorato, una frenata di 300 ms viene riconosciuta', () => {
  const { run } = phone(60);
  run(1.5, 0);
  run(1.5, 1.8);
  run(2, 0);
  assert.deepEqual(run(0.05, 3).states, ['const']);
  assert.deepEqual(run(0.9, 0).states, ['const']);
  assert.equal(run(0.3, -2).state, 'dec');
});
