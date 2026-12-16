import test from 'node:test';
import assert from 'node:assert/strict';
import { createDetector } from '../detector.mjs';

function simulate({ delay, noise = 0, rate = 60 }) {
  const d = createDetector();
  let firstBrake,
    peak = 0,
    total = 0,
    count = 0,
    wrong = 0;
  const speed = (t) => Math.max(0, Math.min(16, (t - 2) * 2, (22 - t) * 2));
  for (let i = 1; i <= 26 * rate; i++) {
    const t = i / rate;
    const a = t > 2 && t <= 10 ? 2 : t > 14 && t <= 22 ? -2 : 0;
    const x = a + noise * (0.1 + 0.42 * Math.cos(t * 42) + 0.22 * Math.sin(20 * t));
    const y = t > 8 ? noise * 1.6 * Math.sin((t - 8) * 0.45) : 0;
    const z = noise * (i % 47 === 0 ? 3 : 0);
    const data = d.feed(t, [x, y, z], [x, y, z + 9.81]);
    if (i % rate === 0 && t >= 5) {
      const fix = t - delay(t);
      d.gps(t, fix, speed(fix) + noise * 0.25 * Math.sin(fix * 3), 6);
    }
    if (t > 14 && data.state === 'dec') firstBrake ??= t - 14;
    if (t > 6 && t < 22) {
      assert.notEqual(data.speed, null);
      const error = Math.abs(data.speed - speed(t)) * 3.6;
      peak = Math.max(peak, error);
      total += error;
      count++;
      if (t > 11 && t < 14 && data.state !== 'const') wrong++;
    }
  }
  return { peak, mean: total / count, firstBrake, wrong };
}

for (const seconds of [0, 0.5, 1.5, 2.5]) {
  test('GPS in ritardo di ' + seconds + ' s, accelerazione e frenata', () => {
    const result = simulate({ delay: () => seconds });
    assert.ok(result.peak < 0.2, JSON.stringify(result));
    assert.ok(result.firstBrake <= 0.2);
  });
}
for (const rate of [30, 60, 100]) {
  test('GPS variabile, vibrazioni, deriva, curva e dossi, ' + rate + ' Hz', (t) => {
    const result = simulate({ delay: (t) => 1.5 + 0.65 * Math.sin(t), noise: 1, rate });
    t.diagnostic(JSON.stringify(result));
    assert.ok(result.mean < 1.5);
    assert.ok(result.peak < 3);
    assert.equal(result.wrong, 0);
  });
}
test('Un salto GPS isolato non cambia la velocità', () => {
  const d = createDetector();
  for (let i = 1; i <= 300; i++) {
    const x = i > 90 && i < 180 ? 2 : 0;
    d.feed(i / 60, [x, 0, 0], [x, 0, 9.81]);
    if (i === 240) d.gps(4, 4, 10, 5);
  }
  assert.equal(d.gps(5, 5, 45, 5), false);
  assert.equal(d.read(5).speed, 10);
  assert.equal(d.read(5).gps, 'estimate');
  assert.equal(d.gps(6, 6, 10, 5), true);
  assert.equal(d.read(6).gps, 'ok');
});
test('Un cambio di inclinazione persistente genera un avviso', () => {
  const d = createDetector();
  for (let i = 1; i <= 120; i++) d.feed(i / 60, [0, 0, 0], [0, 0, 9.81]);
  for (let i = 121; i <= 200; i++) d.feed(i / 60, [0, 0, 0], [0, 9.81, 0]);
  assert.equal(d.read(4).tilted, true);
});
