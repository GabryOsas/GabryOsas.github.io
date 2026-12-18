import test from 'node:test';
import assert from 'node:assert/strict';
import { createDetector, dot } from '../detector.mjs';
import { flowRate } from '../cues.mjs';
import { vehicle, mount, forwardOf, gravityOf } from './sim.mjs';

const target = (d) => ({
  feed: (t, a, ag, rot) => d.feed(t, a, ag, rot),
  gps: (now, t, speed, accuracy) => d.gps(now, t, speed, accuracy),
});

// Avanti, frenata fino a fermarsi, cambio marcia, retromarcia, frenata.
const parking = [
  { t: 2 },
  { t: 4, a: 1.5 },
  { t: 3 },
  { t: 3.5, a: -2, stopAtZero: true, mark: 'stop' },
  { t: 2.5 },
  { t: 1.5, a: -1.2, mark: 'reverse' },
  { t: 2, mark: 'cruise' },
  { t: 2.5, a: 1.5, stopAtZero: true },
  { t: 2 },
];

function drive(options, script = parking, detector = {}) {
  const d = createDetector(detector);
  const car = vehicle(options);
  const log = [];
  car.run(target(d), script, (s) => log.push(s));
  return { d, log };
}

// Tempo dal fermo fisico alla prima lettura FERMO.
function stopDelay(log, from) {
  const still = log.find((s) => s.t > from && s.v === 0);
  const seen = log.find((s) => s.t >= still.t && s.data.state === 'stop');
  return seen ? seen.t - still.t : Infinity;
}

const gpsCases = {
  'GPS senza velocità da fermo': { lag: 1, nullWhenStill: true },
  'GPS che tace da fermo': { lag: 1.2, silentWhenStill: true },
  'GPS in ritardo di 1,5 s': { lag: 1.5 },
  'GPS con ritardo dichiarato più alto del vero': { lag: 0.1, claimed: 1 },
  // La prima sosta può arrivare prima che il ritardo vero sia stato stimato.
  'GPS con ritardo dichiarato più basso del vero': { lag: 1.6, claimed: 0.4, slow: 1.7 },
  'senza GPS': undefined,
};

for (const [name, gps] of Object.entries(gpsCases))
  for (const hz of [30, 60])
    for (const ios of [false, true])
      test(`Retromarcia dopo una sosta, ${name}, ${hz} Hz${ios ? ', iPhone' : ''}`, (t) => {
        const { log } = drive({ hz, gps, ios, R: mount({ yaw: 12, tilt: 15 }) }, parking, {
          gravitySign: ios ? -1 : 1,
        });
        const brakeEnd = log.find((s) => s.segment.mark === 'stop').t;
        const delay = stopDelay(log, brakeEnd);
        const reverse = log.filter((s) => s.segment.mark === 'reverse');
        const flip = reverse.find((s) => s.data.direction === -1);
        const cruise = log.filter((s) => s.segment.mark === 'cruise');
        const wrong = cruise.filter((s) => s.data.direction !== -1).length;
        t.diagnostic(
          JSON.stringify({
            delay: +delay.toFixed(2),
            reverseAfter: flip && +(flip.t - reverse[0].t).toFixed(2),
            wrong,
          }),
        );
        assert.ok(delay < (gps?.slow ?? 1.1), 'sosta in ' + delay);
        assert.ok(flip && flip.t - reverse[0].t < 0.5, 'retromarcia riconosciuta');
        assert.equal(wrong, 0);
        assert.ok(
          cruise.every((s) => flowRate(s.data) < 0),
          'pallini all’indietro',
        );
        // Mai un verso sbagliato: avanti prima della retromarcia, indietro dopo.
        const start = reverse[0].t;
        assert.ok(
          log.every((s) => (s.t < start ? s.data.direction !== -1 : s.data.direction !== 1)),
        );
      });

test('Il ritardo vero del GPS si stima dai sensori', () => {
  for (const [lag, claimed] of [
    [1.6, 0.4],
    [0.2, 1.2],
    [0.9, 0.9],
  ]) {
    const { d } = drive({ gps: { lag, claimed } });
    assert.ok(Math.abs(d.read(0).gpsLag - (lag - claimed)) < 0.25, lag + ' ' + claimed);
  }
});

test('Crociera su strada con frenate parziali: nessuna sosta inventata', () => {
  for (const gps of [undefined, { lag: 1 }]) {
    const { log } = drive({ gps, road: 0.03 }, [
      { t: 2 },
      { t: 6, a: 2 },
      { t: 5 },
      { t: 2, a: -2 },
      { t: 8 },
      { t: 1.5, a: -1.5 },
      { t: 10 },
    ]);
    assert.equal(log.filter((s) => s.data?.state === 'stop').length, 0);
  }
});

test('Retromarcia in curva anche quando la sosta sfugge', () => {
  const { log } = drive(
    { gps: { lag: 1, nullWhenStill: true } },
    [
      { t: 2 },
      { t: 3, a: 1.5 },
      { t: 3, yaw: 0.2 },
      { t: 2.25, a: -2, stopAtZero: true },
      // Passeggeri che si muovono: telefono scosso durante la breve sosta.
      { t: 1.2, shake: 0.6 },
      { t: 1, a: -1, shake: 0.3 },
      { t: 3, yaw: -0.3, mark: 'curve' },
    ],
    { yawSign: 1 },
  );
  const curve = log.filter((s) => s.segment.mark === 'curve');
  const fixed = curve.find((s) => s.data.direction === -1);
  assert.ok(fixed && fixed.t - curve[0].t < 1.6, 'verso corretto in curva');
  assert.equal(curve.at(-1).data.direction, -1);
});

for (const ios of [false, true])
  test('Il segno del giroscopio si impara nella prima curva' + (ios ? ', iPhone' : ''), () => {
    const { d } = drive(
      { ios, gps: { lag: 1 } },
      [{ t: 2 }, { t: 3, a: 1.5 }, { t: 3, yaw: 0.25 }],
      {
        gravitySign: ios ? -1 : 1,
      },
    );
    assert.equal(d.read(0).yawSign, 1);
  });

const R = mount({ yaw: 25, tilt: 20 });
const profile = {
  v: 1,
  gravity: gravityOf(R),
  forward: forwardOf(R),
  quiet: { acc: 0.08, gyro: 0.02 },
  drive: { along: 0.2, side: 0.2 },
  yawSign: 1,
};

test('Calibrazione salvata: la partenza in retromarcia è riconosciuta subito', () => {
  const { log } = drive(
    { R, gps: { lag: 1 } },
    [{ t: 2 }, { t: 2, a: -1.2, mark: 'go' }, { t: 2 }],
    {
      profile,
    },
  );
  const go = log.filter((s) => s.segment.mark === 'go');
  assert.equal(log.find((s) => s.t > 1.5).data.phase, 'live');
  const seen = go.find((s) => s.data.direction === -1);
  assert.ok(seen && seen.t - go[0].t < 0.4);
  assert.ok(log.at(-1).data.direction === -1 && log.at(-1).data.calibrated);
});

test('Supporto ruotato rispetto alla calibrazione: si riparte dalla prima spinta', () => {
  const { log } = drive(
    { R: mount({ yaw: 85, tilt: 20 }) },
    [{ t: 2 }, { t: 2, a: 1.5 }, { t: 1 }],
    {
      profile,
    },
  );
  const end = log.at(-1).data;
  assert.equal(end.mismatch, true);
  assert.equal(end.direction, 1);
  assert.equal(end.calibrated, false);
});

test('Urti laterali senza rotazione non diventano svolte', () => {
  const bumps = [];
  for (let i = 0; i < 8; i++) bumps.push({ t: 0.25, side: i % 2 ? -1.3 : 1.3 }, { t: 0.5 });
  const { log } = drive({ gps: { lag: 1 } }, [{ t: 2 }, { t: 2, a: 1.5 }, ...bumps]);
  assert.equal(log.filter((s) => s.data?.turn).length, 0);
  const curve = drive({ gps: { lag: 1 } }, [{ t: 2 }, { t: 2, a: 1.5 }, { t: 1.5, yaw: 0.3 }]).log;
  assert.equal(curve.at(-1).data.turn, -1);
});

test('Asse affinato dopo una partenza in curva', () => {
  const R = mount({ yaw: 30 });
  const d = createDetector();
  const car = vehicle({ R, gps: { lag: 1 } });
  car.run(target(d), [
    { t: 2 },
    { t: 0.6, a: 1.2, yaw: 0.35 },
    { t: 1.5, a: 1.2 },
    { t: 6, a: 1.5 },
    { t: 4, a: -1.5 },
    { t: 3, a: 2 },
    { t: 4, a: -2 },
  ]);
  const error = Math.acos(Math.min(1, dot(d.axis(), forwardOf(R)))) * (180 / Math.PI);
  assert.ok(error < 4, 'scarto ' + error.toFixed(1) + '°');
});
