// Calibrazione guidata in tre passi: fermo, partenza in avanti, frenata
// fino all'arresto. Ne esce un profilo per la posa del telefono nel
// supporto: asse di marcia, vibrazioni da fermo e in marcia, segno del
// giroscopio nelle curve e un confronto con il GPS.
import {
  Stillness,
  blend,
  clamp,
  cross,
  dot,
  flatten,
  lerp,
  magnitude,
  unit,
  validVector,
} from './detector.mjs';

export const STEPS = ['still', 'go', 'brake'];
const HOLD = 4,
  TARGET = 4;

const decimal = (v, digits = 2) =>
  v.toLocaleString('it-IT', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const angleOf = (a, b) => (Math.acos(clamp(dot(unit(a), unit(b)), -1, 1)) * 180) / Math.PI;

export function createCalibration() {
  const still = new Stillness();
  const samples = [];
  const fixes = [];
  let step = 'still',
    last,
    hint = '',
    progress = 0;
  let held = 0,
    shaken = 0,
    rotSeen = false,
    sums;
  let gravity,
    baseline,
    idle,
    gyro = false;
  let hLP,
    starting = 0,
    start,
    goSum = [0, 0, 0],
    brakeSum = [0, 0, 0],
    forward,
    lastStrong,
    quietFor = 0,
    settle,
    result;

  const clearStill = () => {
    held = 0;
    sums = { g: [0, 0, 0], a: [0, 0, 0], acc: 0, gyro: 0 };
  };
  clearStill();

  const status = () => ({
    step,
    index: STEPS.indexOf(step) + 1,
    progress: clamp(progress, 0, 1),
    hint,
    done: step === 'done',
    result,
  });

  function feed(t, a, ag, rot) {
    if (step === 'done' || !Number.isFinite(t) || !validVector(a) || !validVector(ag))
      return status();
    if (last !== undefined && t <= last) return status();
    if (!validVector(rot)) rot = undefined;
    const elapsed = last === undefined ? 1 / 60 : t - last;
    last = t;
    if (elapsed > 0.5) {
      still.reset();
      hLP = undefined;
      if (step === 'still') clearStill();
    }
    const dt = Math.min(elapsed, 0.1);
    still.observe(dt, a, rot);
    if (rot) rotSeen = true;

    if (step === 'still') {
      const g = ag.map((v, i) => v - a[i]);
      const calm =
        magnitude(a) < 0.6 &&
        still.accRms < 0.6 &&
        (!rot || still.gyroRms < 0.2) &&
        magnitude(g) > 7 &&
        magnitude(g) < 12.5;
      if (calm) {
        shaken = 0;
        held += dt;
        sums.g = sums.g.map((v, i) => v + g[i] * dt);
        sums.a = sums.a.map((v, i) => v + a[i] * dt);
        sums.acc += dt * still.accRms ** 2;
        sums.gyro += dt * (still.gyroRms ?? 0) ** 2;
      } else if ((shaken += dt) > 0.3) {
        clearStill();
        hint = 'Troppo movimento: lascia il telefono nel supporto senza toccarlo.';
      }
      progress = held / HOLD;
      if (held >= HOLD) {
        gravity = unit(sums.g);
        baseline = sums.a.map((v) => clamp(v / held, -0.25, 0.25));
        idle = { acc: Math.sqrt(sums.acc / held), gyro: Math.sqrt(sums.gyro / held) };
        gyro = rotSeen && idle.gyro > 1e-5;
        step = 'go';
        hint = '';
        progress = 0;
      }
      return status();
    }

    const h = flatten(
      a.map((v, i) => v - baseline[i]),
      gravity,
    );
    hLP = h.map((v, i) => lerp(hLP?.[i] ?? v, v, blend(dt, 0.12)));
    const w = gyro && rot ? dot(rot, gravity) : null;
    const straight = w === null || Math.abs(w) < 0.06;
    if (samples.length < 30000)
      samples.push({ t, dt, h, w, acc: still.accRms, gyro: still.gyroRms });

    if (step === 'go') {
      if (!start) {
        starting = magnitude(hLP) > 0.45 ? starting + dt : 0;
        if (starting >= 0.3) start = t - starting;
        return status();
      }
      if (straight && magnitude(hLP) > 0.25) goSum = goSum.map((v, i) => v + hLP[i] * dt);
      const net = magnitude(goSum);
      const fast = fixes.some((f) => f.t > start && f.speed >= 4.5);
      progress = fast && net > 1.5 ? 1 : net / TARGET;
      if (t - start > 25 && progress < 1)
        hint = 'Accelera ancora un po’, possibilmente su un tratto dritto.';
      if (progress >= 1) {
        forward = unit(goSum);
        step = 'brake';
        hint = '';
        progress = 0;
        lastStrong = t;
      }
      return status();
    }

    // step === 'brake'
    const along = dot(hLP, forward);
    if (Math.abs(along) > 0.3) lastStrong = t;
    if (straight && along < -0.3) brakeSum = brakeSum.map((v, i) => v + hLP[i] * dt);
    const braked = -dot(brakeSum, forward);
    const quiet =
      still.accRms < Math.max(2.5 * idle.acc, 0.05) &&
      (!gyro || still.gyroRms < Math.max(3 * idle.gyro, 0.02));
    const recent = fixes.at(-1);
    const rolling = recent && last - recent.t < 2.5 && recent.speed > 1.5;
    if (braked >= 1.5 && quiet && Math.abs(along) < 0.25 && !rolling) {
      settle ??= t - lastStrong;
      quietFor += dt;
    } else {
      quietFor = 0;
      settle = undefined;
    }
    const goal = Math.max(2, 0.8 * magnitude(goSum));
    progress = 0.75 * Math.min(1, braked / goal) + 0.25 * Math.min(1, quietFor / 1.5);
    if (t - lastStrong > 40 && quietFor === 0)
      hint = 'Frena fino a fermarti del tutto, poi resta fermo un paio di secondi.';
    if (quietFor >= 1.5) {
      result = finish();
      step = 'done';
      progress = 1;
    }
    return status();
  }

  function gps(t, speed, accuracy) {
    if (Number.isFinite(t) && Number.isFinite(speed) && speed >= 0 && accuracy <= 25)
      fixes.push({ t, speed });
  }

  function finish() {
    const along = unit(flatten(goSum, gravity));
    const back = unit(
      flatten(
        brakeSum.map((v) => -v),
        gravity,
      ),
    );
    const spread = angleOf(along, back);
    const fwd = unit(
      flatten(
        goSum.map((v, i) => v - brakeSum[i]),
        gravity,
      ),
    );
    const side = unit(cross(fwd, gravity));
    // Velocità ricostruita dai sensori dall'inizio della partenza, e
    // scarto dalle medie locali lungo i due assi (le vibrazioni, non le manovre).
    let v = 0,
      meanAlong,
      meanSide;
    for (const s of samples) {
      const x = dot(s.h, fwd),
        y = dot(s.h, side);
      if (s.t >= start) v = Math.max(0, v + x * s.dt);
      meanAlong = lerp(meanAlong ?? x, x, blend(s.dt, 0.3));
      meanSide = lerp(meanSide ?? y, y, blend(s.dt, 0.3));
      s.v = v;
      s.along = x - meanAlong;
      s.side = y - meanSide;
    }
    const rolling = samples.filter(
      (s) => s.v > 2.5 && Math.abs(dot(s.h, fwd)) < 0.6 && (s.w === null || Math.abs(s.w) < 0.06),
    );
    const rms = (list, get) =>
      list.length ? Math.sqrt(list.reduce((sum, s) => sum + get(s) ** 2, 0) / list.length) : 0;
    const drive = {
      acc: rms(rolling, (s) => s.acc),
      gyro: gyro ? rms(rolling, (s) => s.gyro ?? 0) : null,
      along: Math.min(
        1.4,
        rms(rolling, (s) => s.along),
      ),
      side: Math.min(
        1.4,
        rms(rolling, (s) => s.side),
      ),
    };
    const idleAcc = Math.max(idle.acc, 0.01),
      idleGyro = Math.max(idle.gyro, 0.003);
    const separation = Math.max(
      drive.acc / idleAcc,
      gyro && drive.gyro ? drive.gyro / idleGyro : 0,
    );
    const threshold = (calm, moving) =>
      moving > 1.4 * calm ? clamp(Math.sqrt(calm * moving), 1.6 * calm, 4 * calm) : 1.8 * calm;
    const quiet = {
      acc: threshold(idleAcc, drive.acc || idleAcc),
      gyro: gyro ? threshold(idleGyro, drive.gyro || idleGyro) : null,
    };

    // Curve: v = −a_lat / ω. Il segno dice come il browser orienta il giroscopio.
    let sxy = 0,
      sxx = 0,
      sv = 0;
    for (const s of samples)
      if (s.w !== null && Math.abs(s.w) > 0.06 && s.v > 1.5) {
        sxy -= dot(s.h, side) * s.w * s.dt;
        sxx += s.w * s.w * s.dt;
        sv += s.v * s.w * s.w * s.dt;
      }
    let yawSign = null,
      curves = gyro ? 'none' : 'nogyro';
    if (sxx > 0.04) {
      const ratio = Math.abs(sxy / sv);
      if (ratio > 0.35 && ratio < 3) {
        yawSign = Math.sign(sxy);
        curves = 'ok';
      } else curves = 'odd';
    }

    // Confronto con il GPS: la velocità dei sensori ai tempi dei fix.
    let num = 0,
      den = 0,
      i = 0;
    for (const f of fixes) {
      if (f.t < start || f.speed < 2) continue;
      while (i < samples.length - 1 && samples[i + 1].t <= f.t) i++;
      num += samples[i].v * f.speed;
      den += f.speed * f.speed;
    }
    const scale = den > 0 ? num / den : null;
    const duration = samples.length > 1 ? samples.at(-1).t - samples[0].t : 0;

    const rows = [];
    rows.push({
      label: 'Asse di marcia',
      value: 'scarto ' + Math.round(spread) + '°',
      verdict: spread < 12 ? 'ok' : spread < 25 ? 'warn' : 'bad',
      note:
        spread < 12
          ? 'Partenza e frenata sono allineate.'
          : 'Partenza e frenata non sono ben allineate: ripeti su un tratto dritto.',
    });
    rows.push({
      label: 'Vibrazioni da fermo',
      value: decimal(idle.acc) + ' m/s²',
      verdict: idle.acc < 0.15 ? 'ok' : 'warn',
      note:
        idle.acc < 0.15 ? 'Supporto stabile.' : 'Supporto poco stabile o motore che vibra molto.',
    });
    rows.push({
      label: 'Fermo o in marcia',
      value: rolling.length ? '×' + decimal(separation, 1) : '—',
      verdict: !rolling.length
        ? 'warn'
        : separation >= 2
          ? 'ok'
          : separation >= 1.4
            ? 'warn'
            : 'bad',
      note: !rolling.length
        ? 'Tratto troppo breve per misurare le vibrazioni in marcia.'
        : separation >= 2
          ? 'Le soste si riconoscono dai sensori in meno di un secondo.'
          : 'Fermo e marcia si somigliano: per le soste conterà di più il GPS.',
    });
    rows.push({
      label: 'Curve',
      value: { ok: 'verificate', none: 'nessuna', nogyro: 'giroscopio assente', odd: 'incoerenti' }[
        curves
      ],
      verdict: curves === 'ok' || curves === 'none' ? 'ok' : 'warn',
      note: {
        ok: 'In curva la retromarcia si riconosce anche senza fermarsi.',
        none: 'Lo imparo alla prima curva in avanti.',
        nogyro: 'La retromarcia si riconosce solo dopo una sosta.',
        odd: 'Il giroscopio dà valori strani: non lo uso per il verso di marcia.',
      }[curves],
    });
    rows.push({
      label: 'Accelerometro e GPS',
      value:
        scale === null ? 'GPS assente' : 'scarto ' + Math.round(Math.abs(scale - 1) * 100) + '%',
      verdict: scale === null ? 'ok' : Math.abs(scale - 1) < 0.2 ? 'ok' : 'warn',
      note:
        scale === null
          ? 'Senza velocità GPS non posso confrontarli.'
          : Math.abs(scale - 1) < 0.2
            ? 'La velocità dei sensori segue quella del GPS.'
            : 'I sensori e il GPS non concordano: il GPS correggerà la stima.',
    });
    const usable = spread < 25;
    return {
      usable,
      rows,
      profile: usable
        ? {
            v: 1,
            gravity,
            forward: fwd,
            quiet,
            idle,
            drive,
            yawSign,
            hz: duration > 0 ? Math.round(samples.length / duration) : null,
            settle: settle ?? null,
            created: Date.now(),
          }
        : null,
    };
  }

  return { feed, gps, status };
}
