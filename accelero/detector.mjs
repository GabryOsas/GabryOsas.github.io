// Tempi monotoni in secondi, velocità in m/s, accelerazione in m/s².
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const magnitude = (a) => Math.hypot(...a);
const unit = (a) => a.map((x) => x / magnitude(a));
const lerp = (a, b, k) => a + (b - a) * k;
const blend = (dt, tau) => 1 - Math.exp(-dt / tau);
const validVector = (v) => v?.length === 3 && v.every(Number.isFinite);
const FRESH = 3,
  EXPIRE = 8;

// Kalman a due stati [velocità, bias]. La covarianza è simmetrica.
// Si conserva lo storico per applicare le correzioni GPS all'istante del fix.
class SpeedFilter {
  constructor(speed, t) {
    this.t = t;
    this.v = speed;
    this.bias = 0;
    this.vv = 1;
    this.vb = 0;
    this.bb = 0.05;
  }
  predict({ t, dt, a: acceleration }) {
    if (t <= this.t) return;
    dt = Math.min(dt, t - this.t);
    this.t = t;
    this.v = Math.max(0, this.v + (acceleration - this.bias) * dt);
    this.vv += dt * (dt * this.bb - 2 * this.vb) + 0.16 * dt;
    this.vb -= dt * this.bb;
    this.bb += 0.0025 * dt;
  }
  correct(fix) {
    const error = fix.speed - this.v;
    const variance = this.vv + (fix.accuracy > 20 ? 1 : 0.16);
    const kv = this.vv / variance,
      kb = this.vb / variance;
    this.v = Math.max(0, this.v + kv * error);
    this.bias = Math.max(-0.5, Math.min(0.5, this.bias + kb * error));
    this.vv *= 1 - kv;
    this.bb -= kb * this.vb;
    this.vb *= 1 - kv;
  }
}

// L'ultimo stato GPS corretto è la base. Ogni campione IMU viene applicato
// una volta nella previsione. All'arrivo di un fix ritardato riavvolgiamo
// alla base, correggiamo al tempo del fix e riapplichiamo solo la coda.
class Timeline {
  samples = [];
  push(t, dt, a) {
    const sample = { t, dt, a };
    this.samples.push(sample);
    while (this.samples[0].t < t - EXPIRE) this.samples.shift();
    this.current?.predict(sample);
  }
  // Stima all'istante del fix, senza toccare la traiettoria corrente.
  at(t) {
    const predicted = Object.assign(new SpeedFilter(0, 0), this.base);
    for (const sample of this.samples) {
      if (sample.t <= t) predicted.predict(sample);
      else {
        const start = Math.max(predicted.t, sample.t - sample.dt);
        if (t > start) predicted.predict({ t, dt: t - start, a: sample.a });
        break;
      }
    }
    predicted.t = t;
    return predicted;
  }
  correct(fix, reset = false) {
    if (reset || !this.base) {
      this.base = new SpeedFilter(fix.speed, fix.t);
    } else {
      this.base = this.at(fix.t);
      this.base.correct(fix);
    }
    this.samples = this.samples.filter((s) => s.t > fix.t);
    this.current = Object.assign(new SpeedFilter(0, 0), this.base);
    for (const sample of this.samples) this.current.predict(sample);
  }
}

export function createDetector(threshold = 0.8) {
  let phase = 'rest',
    state = 'const',
    candidate,
    dwell = 0;
  let last,
    gravity,
    forward,
    mean,
    sum = [0, 0, 0],
    stable = 0;
  let axis = 1,
    acceleration = 0,
    fix,
    lastSeen = -Infinity;
  let lowSince,
    stopped = false,
    timeline = new Timeline();
  const launch = [];
  let suspect,
    tiltTime = 0,
    baseline = [0, 0, 0],
    noise = 0,
    previous;
  let previousMotion = -Infinity;

  function read(t) {
    const age = fix ? t - fix.t : Infinity;
    const fresh = age <= FRESH && fix.accuracy <= 20 && !suspect;
    const stationary = stopped && age <= FRESH;
    const speed = !timeline.current || age > EXPIRE ? null : stationary ? 0 : timeline.current.v;
    return {
      phase,
      state: stationary ? 'stop' : state,
      a: acceleration,
      speed,
      tilted: tiltTime > 0.8,
      gps: fresh ? 'ok' : age <= EXPIRE ? 'estimate' : 'missing',
    };
  }

  function gps(now, t, speed, accuracy) {
    // Solo una velocità effettivamente misurata può confermare una sosta.
    if (!Number.isFinite(t) || !Number.isFinite(now) || t <= lastSeen || t > now || now - t > FRESH)
      return false;
    lastSeen = t;
    if (
      !Number.isFinite(speed) ||
      speed < 0 ||
      !Number.isFinite(accuracy) ||
      accuracy < 0 ||
      accuracy > 50
    ) {
      lowSince = undefined;
      return false;
    }
    const gap = fix ? t - fix.t : Infinity;
    // Un salto GPS isolato non deve trascinare la stima lontano dai sensori.
    // Una seconda misura coerente consente il riaggancio anche dopo deriva.
    let reacquire = false;
    if (timeline.base && gap <= EXPIRE) {
      const expected = timeline.at(t);
      const margin = Math.max(2.5, 4 * Math.sqrt(expected.vv + 0.16));
      if (Math.abs(speed - expected.v) > margin) {
        if (
          !suspect ||
          t - suspect.t > FRESH ||
          Math.abs(speed - suspect.speed) > 1 + 3 * (t - suspect.t)
        ) {
          suspect = { speed, t };
          lowSince = undefined;
          return false;
        }
        reacquire = true;
      }
    }
    suspect = undefined;
    fix = { t, speed, accuracy };
    if (phase !== 'live') return true;
    timeline.correct(fix, reacquire || gap > EXPIRE || (stopped && speed > 0.7));

    if (speed < 0.4 && accuracy <= 20 && previousMotion <= t) {
      if (lowSince === undefined || gap > FRESH) lowSince = t;
      if (t - lowSince >= 0.7 && Math.abs(acceleration) < threshold / 2) {
        stopped = true;
        timeline.correct({ ...fix, speed: 0 }, true);
        state = 'const';
      }
    } else {
      lowSince = undefined;
      if (speed > 0.7) stopped = false;
    }
    return true;
  }

  function classify(dt) {
    // Isteresi e permanenza minima per evitare cambi ad ogni vibrazione.
    const limit = Math.max(threshold, Math.min(1.5 * threshold, noise * 1.6));
    const next =
      acceleration > limit * (state === 'acc' ? 0.5 : 1)
        ? 'acc'
        : acceleration < -limit * (state === 'dec' ? 0.5 : 1)
          ? 'dec'
          : 'const';
    if (candidate !== next) {
      candidate = next;
      dwell = 0;
    }
    dwell += dt;
    if (dwell >= (state === 'const' ? 0.08 : 0.22) || Math.abs(acceleration) > 2 * threshold)
      state = next;
  }

  function feed(t, a, ag) {
    if (!Number.isFinite(t) || !validVector(a) || !validVector(ag) || t <= last) return null;
    const elapsed = last === undefined ? 1 / 60 : t - last;
    last = t;
    if (elapsed > 0.5) {
      stable = dwell = acceleration = 0;
      if (phase === 'rest') baseline = [0, 0, 0];
      sum = [0, 0, 0];
      mean = undefined;
      state = 'const';
      stopped = false;
      lowSince = undefined;
      timeline = new Timeline();
      launch.length = 0;
      fix = suspect = previous = undefined;
      tiltTime = noise = 0;
    }
    const dt = Math.min(elapsed, 0.1);
    if (phase === 'rest') {
      mean = a.map((v, i) => lerp(mean?.[i] ?? v, v, blend(dt, 0.3)));
      if (magnitude(mean) < 0.5 && magnitude(ag) > 5 && magnitude(ag) < 15) {
        stable += dt;
        sum = sum.map((v, i) => v + ag[i] * dt);
        baseline = baseline.map((v, i) => v + a[i] * dt);
        if (stable >= 1 && magnitude(sum) > 5) {
          gravity = unit(sum);
          baseline = baseline.map((v) => Math.max(-0.2, Math.min(0.2, v / stable)));
          phase = 'launch';
          mean = undefined;
          stable = 0;
          sum = [0, 0, 0];
        }
      } else {
        stable = 0;
        sum = [0, 0, 0];
        baseline = [0, 0, 0];
      }
      return read(t);
    }

    // La differenza fra i due canali fornisce la gravità istantanea.
    // Avvisa se la posa del telefono è cambiata in modo persistente.
    const g = ag.map((v, i) => v - a[i]);
    tiltTime = magnitude(g) > 6 && dot(unit(g), gravity) < 0.966 ? tiltTime + dt : 0;
    a = a.map((v, i) => v - baseline[i]);
    const vertical = dot(a, gravity);
    const horizontal = a.map((v, i) => v - vertical * gravity[i]);
    if (phase === 'launch') {
      launch.push({ t, dt, horizontal });
      while (launch[0].t < t - FRESH) launch.shift();
      mean = horizontal.map((v, i) => lerp(mean?.[i] ?? 0, v, blend(dt, 0.15)));
      if (magnitude(mean) > 0.7) {
        stable += dt;
        sum = sum.map((v, i) => v + mean[i] * dt);
        if (stable >= 0.35 && magnitude(sum) > 0.15) {
          forward = unit(sum);
          acceleration = dot(mean, forward);
          phase = 'live';
          state = 'acc';
          for (const sample of launch)
            timeline.push(sample.t, sample.dt, dot(sample.horizontal, forward));
          launch.length = 0;
          if (fix && t - fix.t <= FRESH) timeline.correct(fix);
        }
      } else {
        stable = 0;
        sum = [0, 0, 0];
      }
      return read(t);
    }

    const raw = axis * dot(horizontal, forward);
    // Limita i picchi di un solo campione, senza un filtro lungo sulla velocità.
    const bound = Math.max(1.5, 100 * dt);
    const value =
      previous === undefined ? raw : Math.max(previous - bound, Math.min(previous + bound, raw));
    previous = value;
    const bias = fix && t - fix.t <= EXPIRE ? timeline.current?.bias : 0;
    const unbiased = value - (bias ?? 0);
    noise = lerp(noise, Math.min(2, Math.abs(unbiased - acceleration)), blend(dt, 0.8));
    acceleration = lerp(acceleration, unbiased, blend(dt, 0.14));
    if (Math.abs(unbiased) > threshold) previousMotion = t;
    if (Math.abs(acceleration) >= threshold / 2) lowSince = undefined;
    if (Math.abs(acceleration) > threshold || (fix && t - fix.t > FRESH)) stopped = false;
    timeline.push(t, dt, stopped ? 0 : value);
    if (!stopped) {
      classify(dt);
    }
    return read(t);
  }

  return {
    feed,
    gps,
    read,
    setThreshold(value) {
      if (value >= 0.3 && value <= 2) threshold = value;
    },
    flip() {
      if (phase !== 'live') return;
      axis *= -1;
      previous = undefined;
      acceleration *= -1;
      state = 'const';
      dwell = 0;
      for (const sample of timeline.samples) sample.a *= -1;
      if (fix && last - fix.t <= FRESH) timeline.correct(fix, true);
      else timeline = new Timeline();
    },
  };
}
