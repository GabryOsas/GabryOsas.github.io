// Tempi monotoni in secondi, velocità in m/s, accelerazione in m/s².
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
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
  predict({ t, dt, a, direction }) {
    if (t <= this.t) return;
    dt = Math.min(dt, t - this.t);
    this.t = t;
    if (!direction) {
      // Scarta le spinte isolate che non hanno confermato una ripartenza.
      this.v = 0;
      return;
    }
    // Il GPS misura il modulo. Il bias invece resta solidale al telefono.
    const signedDt = direction * dt;
    this.v = Math.max(0, this.v + (a - this.bias) * signedDt);
    // A velocità costante il rumore di un singolo fix pesa meno. Durante
    // una manovra aumenta l'incertezza della proiezione sull'asse calibrato.
    const process = 0.018 + 0.022 * Math.min(9, a * a);
    this.vv += signedDt * (signedDt * this.bb - 2 * this.vb) + process * dt;
    this.vb -= signedDt * this.bb;
    this.bb += 0.0025 * dt;
  }
  correct(fix, consistent) {
    const error = fix.speed - this.v;
    // La precisione della posizione è solo un indizio sulla qualità del GPS.
    // Due scarti consecutivi nello stesso verso suggeriscono deriva dell'IMU.
    if (consistent && fix.accuracy <= 20) this.vv = Math.max(this.vv, 0.48);
    // Attenua anche i piccoli salti isolati quando la previsione è stabile.
    const isolated = !consistent && this.vv < 0.5 && Math.abs(error) > 1.2;
    const variance = this.vv + (fix.accuracy > 20 ? 1 : isolated ? 0.64 : 0.16);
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
  push(t, dt, a, direction = 1) {
    const sample = { t, dt, a, direction };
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
        if (t > start) predicted.predict({ ...sample, t, dt: t - start });
        break;
      }
    }
    predicted.t = t;
    return predicted;
  }
  correct(fix, reset = false, prediction) {
    if (reset || !this.base) {
      this.base = new SpeedFilter(fix.speed, fix.t);
      this.residual = 0;
    } else {
      this.base = prediction ?? this.at(fix.t);
      const error = fix.speed - this.base.v;
      this.base.correct(fix, Math.abs(error) > 0.45 && error * this.residual > 0.24);
      this.residual = fix.accuracy <= 20 ? error : 0;
    }
    this.samples = this.samples.filter((s) => s.t > fix.t);
    this.current = Object.assign(new SpeedFilter(0, 0), this.base);
    for (const sample of this.samples) this.current.predict(sample);
  }
}

// Misura le vibrazioni su finestre di tempo, indipendentemente dagli Hz.
// Lo scarto rispetto alla media locale non cresce durante una spinta uniforme.
// Aggiornamenti limitati e graduali evitano che una buca alzi la sensibilità
// necessaria per rilevare la manovra successiva.
class VibrationLevel {
  elapsed = 0;
  sum = 0;
  squares = 0;
  level = 0;

  observe(dt, value) {
    this.elapsed += dt;
    this.sum += dt * value;
    this.squares += dt * value * value;
    if (this.elapsed < 0.16) return;
    const mean = this.sum / this.elapsed;
    const sigma = Math.sqrt(Math.max(0, this.squares / this.elapsed - mean * mean));
    if (Math.abs(mean) < 0.3) {
      const tau = sigma > this.level ? 0.65 : 2.4;
      this.level = lerp(this.level, Math.min(1.4, sigma), blend(this.elapsed, tau));
    }
    this.elapsed = this.sum = this.squares = 0;
  }

  get limit() {
    // m/s². Con sensori stabili ammetti anche accelerazioni leggere.
    return Math.min(0.95, 0.34 + 0.63 * this.level);
  }
}

export function createDetector({ gravitySign = 1 } = {}) {
  const vibration = new VibrationLevel();
  const sideVibration = new VibrationLevel();
  const calibration = [];
  let phase = 'rest',
    state = 'const',
    candidate,
    dwell = 0;
  let last,
    gravity,
    forward,
    right,
    mean,
    sum = [0, 0, 0],
    stable = 0;
  let axis = 1,
    direction = 1,
    lateral = 0,
    turn = 0,
    turnCandidate = 0,
    turnTime = 0,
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
    previous;
  let previousMotion = -Infinity;
  let stopExit = 0;

  function read(t) {
    const age = fix ? t - fix.t : Infinity;
    const fresh = age <= FRESH && fix.accuracy <= 20 && !suspect;
    const stationary = stopped && age <= FRESH;
    const speed = !timeline.current || age > EXPIRE ? null : stationary ? 0 : timeline.current.v;
    return {
      phase,
      state: stationary ? 'stop' : state,
      a: acceleration,
      lateral: stationary ? 0 : lateral,
      sideThreshold: sideVibration.limit * 0.65,
      turn: stationary ? 0 : turn,
      direction: stationary || speed === null ? 0 : direction,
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
    let reacquire = false,
      expected;
    if (timeline.base && gap <= EXPIRE) {
      expected = timeline.at(t);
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
    timeline.correct(fix, reacquire || gap > EXPIRE || (stopped && speed > 0.7), expected);

    if (speed < 0.4 && accuracy <= 20 && previousMotion <= t) {
      if (lowSince === undefined || gap > FRESH) lowSince = t;
      if (t - lowSince >= 0.7 && Math.abs(acceleration) < vibration.limit / 2) {
        stopped = true;
        stopExit = 0;
        timeline.correct({ ...fix, speed: 0 }, true);
        state = 'const';
      }
    } else {
      lowSince = undefined;
      if (speed > 0.7) stopped = false;
    }
    return true;
  }

  function classify(dt, instant) {
    // Isteresi e permanenza minima per evitare cambi ad ogni vibrazione.
    const limit = vibration.limit;
    const along = fix ? direction * acceleration : acceleration;
    const next =
      along > limit * (state === 'acc' ? 0.5 : 1)
        ? 'acc'
        : along < -limit * (state === 'dec' ? 0.5 : 1)
          ? 'dec'
          : 'const';
    if (candidate !== next) {
      candidate = next;
      dwell = 0;
    }
    dwell += dt;
    // Una frenata netta può arrivare subito dopo una spinta. Le oscillazioni
    // al limite, invece, devono persistere per modificare l'indicazione.
    // Anche il campione attuale deve confermare la spinta. La sola coda
    // del filtro dopo una buca non deve far cambiare stato.
    const agreement = instant * acceleration;
    const strong = agreement > 0.3 && Math.abs(acceleration) >= Math.max(0.95, 1.5 * limit);
    const required = next === 'const' ? 0.16 : strong ? 0.06 : 0.13;
    if (dwell >= required && (next === 'const' || agreement > 0.02)) state = next;
  }

  function steer(dt, side) {
    sideVibration.observe(dt, side);
    const tau = 0.055 + 0.065 * Math.min(1, sideVibration.level);
    lateral = lerp(lateral, Math.max(-6, Math.min(6, side)), blend(dt, tau));
    const limit = sideVibration.limit * 1.25;
    const next = Math.abs(lateral) > limit ? Math.sign(lateral) : 0;
    if (turnCandidate !== next) {
      turnCandidate = next;
      turnTime = 0;
    }
    if (next === turn || (!next && Math.abs(lateral) > limit * 0.55)) {
      turnTime = 0;
    } else {
      turnTime += dt;
      if (turnTime >= (next ? 0.105 : 0.16) && (!next || side * next > 0.15)) {
        turn = next;
        turnTime = 0;
      }
    }
  }

  function feed(t, a, ag) {
    if (!Number.isFinite(t) || !validVector(a) || !validVector(ag) || t <= last) return null;
    const elapsed = last === undefined ? 1 / 60 : t - last;
    last = t;
    if (elapsed > 0.5) {
      stable = dwell = acceleration = lateral = stopExit = 0;
      turn = turnTime = 0;
      sideVibration.elapsed = sideVibration.sum = sideVibration.squares = 0;
      direction = 1;
      if (phase === 'rest') baseline = [0, 0, 0];
      sum = [0, 0, 0];
      mean = undefined;
      state = 'const';
      stopped = false;
      lowSince = undefined;
      timeline = new Timeline();
      launch.length = 0;
      fix = suspect = previous = undefined;
      tiltTime = 0;
      calibration.length = 0;
      vibration.elapsed = vibration.sum = vibration.squares = 0;
    }
    const dt = Math.min(elapsed, 0.1);
    if (phase === 'rest') {
      mean = a.map((v, i) => lerp(mean?.[i] ?? v, v, blend(dt, 0.3)));
      if (magnitude(mean) < 0.5 && magnitude(ag) > 5 && magnitude(ag) < 15) {
        stable += dt;
        calibration.push({ a, dt });
        sum = sum.map((v, i) => v + (ag[i] - a[i]) * dt);
        baseline = baseline.map((v, i) => v + a[i] * dt);
        if (stable >= 1 && magnitude(sum) > 5) {
          gravity = unit(sum);
          baseline = baseline.map((v) => Math.max(-0.2, Math.min(0.2, v / stable)));
          // Prima della partenza non si conosce ancora l'asse del veicolo.
          // Misuriamo il rumore orizzontale, escludendo le vibrazioni verticali.
          const energy = calibration.reduce((total, s) => {
            const centered = s.a.map((v, i) => v - baseline[i]);
            const vertical = dot(centered, gravity);
            return total + s.dt * Math.max(0, dot(centered, centered) - vertical * vertical);
          }, 0);
          vibration.level = Math.min(1.4, Math.sqrt(energy / stable));
          phase = 'launch';
          mean = undefined;
          stable = 0;
          sum = [0, 0, 0];
        }
      } else {
        stable = 0;
        sum = [0, 0, 0];
        baseline = [0, 0, 0];
        calibration.length = 0;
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
      if (magnitude(mean) > Math.max(0.4, vibration.limit * 0.85)) {
        stable += dt;
        sum = sum.map((v, i) => v + mean[i] * dt);
        if (stable >= 0.35 && magnitude(sum) > 0.38 * stable) {
          forward = unit(sum);
          right = unit(cross(forward, gravity)).map((v) => v * gravitySign);
          // Proietta i campioni a riposo sull'asse reale appena riconosciuto.
          const offset = dot(baseline, forward);
          const power = calibration.reduce(
            (v, s) => v + s.dt * (dot(s.a, forward) - offset) ** 2,
            0,
          );
          const duration = calibration.reduce((v, s) => v + s.dt, 0);
          if (duration > 0) vibration.level = Math.min(1.4, Math.sqrt(power / duration));
          calibration.length = 0;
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
    steer(dt, axis * dot(horizontal, right));
    // Limita i picchi di un solo campione, senza un filtro lungo sulla velocità.
    const bound = Math.max(1.5, 100 * dt);
    const value =
      previous === undefined ? raw : Math.max(previous - bound, Math.min(previous + bound, raw));
    previous = value;
    const bias = fix && t - fix.t <= EXPIRE ? timeline.current?.bias : 0;
    const unbiased = value - (bias ?? 0);
    vibration.observe(dt, unbiased);
    // Su fondo regolare privilegia la reattività. Aumenta lo smorzamento
    // con le vibrazioni senza filtrare una seconda volta i campioni dei km/h.
    const tau = 0.045 + 0.06 * Math.min(1, vibration.level);
    acceleration = lerp(acceleration, unbiased, blend(dt, tau));
    if (Math.abs(acceleration) > vibration.limit) previousMotion = t;
    if (Math.abs(acceleration) >= vibration.limit / 2) lowSince = undefined;
    if (stopped) {
      // Si cambia verso solo alla ripartenza da una sosta confermata.
      // Una frenata, anche forte, non è una retromarcia.
      stopExit = Math.abs(acceleration) > vibration.limit ? stopExit + dt : 0;
      if (stopExit >= 0.1 && raw * acceleration > 0.04) {
        direction = Math.sign(acceleration);
        stopped = false;
        stopExit = 0;
      } else if (fix && t - fix.t > FRESH) {
        stopped = false;
        stopExit = 0;
      }
    }
    // Conserva anche l'inizio della spinta mentre si conferma la ripartenza.
    const sign = stopped ? (stopExit ? Math.sign(acceleration) : 0) : direction;
    timeline.push(t, dt, value, sign);
    if (!stopped) {
      classify(dt, raw - (bias ?? 0));
    }
    return read(t);
  }

  return {
    feed,
    gps,
    read,
    flip() {
      if (phase !== 'live') return;
      axis *= -1;
      previous = undefined;
      acceleration *= -1;
      lateral *= -1;
      turn *= -1;
      turnTime = 0;
      // Ricorda la prima partenza in retro anche se il primo fix tarda.
      if (!stopped) direction *= -1;
      state = 'const';
      dwell = 0;
      for (const sample of timeline.samples) {
        sample.a *= -1;
        if (!stopped) sample.direction *= -1;
      }
      if (fix && last - fix.t <= FRESH) timeline.correct(fix, true);
      else timeline = new Timeline();
    },
  };
}
