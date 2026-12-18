import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalibration } from '../calibration.mjs';
import { createCheckup } from '../checkup.mjs';
import { createDetector, dot } from '../detector.mjs';
import { vehicle, mount, forwardOf } from './sim.mjs';

const drive = [
  { t: 5 },
  { t: 4, a: 1.5 },
  { t: 3, yaw: 0.25 },
  { t: 2 },
  { t: 4.5, a: -2, stopAtZero: true },
  { t: 3 },
];

function calibrate(options) {
  const c = createCalibration();
  const steps = new Set();
  vehicle(options).run(
    {
      feed: (t, a, ag, rot) => steps.add(c.feed(t, a, ag, rot).step),
      gps: (now, t, speed, accuracy) => c.gps(t, speed, accuracy),
    },
    drive,
  );
  return { status: c.status(), steps: [...steps] };
}

for (const ios of [false, true])
  test('Calibrazione guidata completa' + (ios ? ', iPhone' : ''), () => {
    const R = mount({ yaw: 25, tilt: 20 });
    const { status, steps } = calibrate({ R, ios, gps: { lag: 1 } });
    assert.deepEqual(steps, ['still', 'go', 'brake', 'done']);
    const { profile, rows, usable } = status.result;
    assert.ok(usable);
    // Su iPhone i vettori arrivano col segno opposto: l'asse anche.
    const truth = forwardOf(R).map((v) => (ios ? -v : v));
    const error = (Math.acos(Math.min(1, dot(profile.forward, truth))) * 180) / Math.PI;
    assert.ok(error < 3, 'asse sbagliato di ' + error.toFixed(1) + '°');
    assert.equal(profile.yawSign, 1);
    assert.ok(
      rows.every((r) => r.verdict === 'ok'),
      JSON.stringify(rows),
    );
    assert.ok(profile.quiet.acc > profile.idle.acc);
  });

test('Il profilo calibrato riconosce subito una partenza in retromarcia', () => {
  const R = mount({ yaw: -15, tilt: 10 });
  const { profile } = calibrate({ R, gps: { lag: 1 } }).status.result;
  const d = createDetector({ profile });
  const log = [];
  vehicle({ R, seed: 3 }).run(
    { feed: (...a) => d.feed(...a) },
    [{ t: 1.5 }, { t: 2, a: -1.2, mark: 'go' }, { t: 1, mark: 'go' }],
    (s) => log.push(s),
  );
  const go = log.filter((s) => s.segment.mark === 'go');
  const first = go.find((s) => s.data.direction !== 0);
  assert.equal(first.data.direction, -1);
  assert.ok(first.t - go[0].t < 0.4);
  assert.ok(go.slice(go.indexOf(first)).every((s) => s.data.direction === -1));
});

test('Movimenti durante il primo passo ripartono da capo', () => {
  const c = createCalibration();
  vehicle().run({ feed: (...a) => c.feed(...a) }, [{ t: 2 }, { t: 1, shake: 1.5 }]);
  const status = c.status();
  assert.equal(status.step, 'still');
  assert.ok(status.progress < 0.3);
  assert.match(status.hint, /movimento/);
});

function checkup(options, seconds = 6, extra = {}) {
  const c = createCheckup();
  vehicle(options).run(
    {
      feed: (t, a, ag, rot) => c.feed(t, a, ag, rot, 0.01),
      gps: (now, t, speed, accuracy) => c.gps({ t, speed, accuracy, lag: now - t }),
    },
    [{ t: seconds, ...extra }],
  );
  return c.analyse({ gpsWanted: !!options.gps });
}

test('Verifica dei sensori: telefono sano e fermo', () => {
  const result = checkup({ gps: { lag: 0.9 } });
  assert.equal(result.verdict, 'ok', JSON.stringify(result.rows));
  assert.equal(result.title, 'Sensori a posto');
});

test('Verifica dei sensori: anomalie riconosciute', () => {
  const slow = checkup({ hz: 10 });
  assert.equal(slow.rows.find((r) => r.label === 'Accelerometro').verdict, 'bad');
  const nogyro = checkup({ gyro: false });
  assert.equal(nogyro.rows.find((r) => r.label === 'Giroscopio').verdict, 'warn');
  const shaken = checkup({}, 6, { shake: 2 });
  assert.equal(shaken.rows.find((r) => r.label === 'Rumore').verdict, 'na');
  const nospeed = checkup({ gps: { nullWhenStill: true } });
  assert.match(nospeed.rows.find((r) => r.label === 'GPS').note, /non fornisce la velocità/);
  const empty = createCheckup().analyse();
  assert.equal(empty.verdict, 'bad');
});
