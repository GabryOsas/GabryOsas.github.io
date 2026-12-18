// Tempi monotoni in secondi, velocità in m/s, accelerazione in m/s²,
// velocità angolari in rad/s. I vettori sono nel sistema del telefono.
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const magnitude = (a) => Math.hypot(...a);
export const unit = (a) => a.map((x) => x / magnitude(a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const blend = (dt, tau) => 1 - Math.exp(-dt / tau);
export const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
export const validVector = (v) => v?.length === 3 && v.every(Number.isFinite);
// Componente di un vettore perpendicolare alla gravità.
export const flatten = (v, g) => {
  const k = dot(v, g);
  return v.map((x, i) => x - k * g[i]);
};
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
    this.bias = clamp(this.bias + kb * error, -0.5, 0.5);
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
      const bias = this.current?.bias ?? 0;
      this.base = new SpeedFilter(fix.speed, fix.t);
      this.base.bias = bias;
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
  // Sosta riconosciuta: velocità nulla e certa, il bias del telefono resta.
  zero(t) {
    this.correct({ t, speed: 0, accuracy: 0 }, true);
    this.base.vv = this.current.vv = 0.02;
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

// Quanto vibra il telefono adesso: scarto dell'accelerazione dalla media
// degli ultimi 0,1 s e modulo della rotazione. Un veicolo fermo a motore
// acceso vibra poco e non ruota; in marcia la strada scuote e fa beccheggiare.
export class Stillness {
  observe(dt, a, rot) {
    this.mean = this.mean ? this.mean.map((v, i) => lerp(v, a[i], blend(dt, 0.1))) : a.slice();
    const d = a.map((v, i) => v - this.mean[i]);
    const k = blend(dt, 0.12);
    this.acc = lerp(this.acc ?? 0, dot(d, d), k);
    if (rot) this.gyro = lerp(this.gyro ?? dot(rot, rot), dot(rot, rot), k);
  }
  get accRms() {
    return Math.sqrt(this.acc ?? 0);
  }
  get gyroRms() {
    return this.gyro === undefined ? null : Math.sqrt(this.gyro);
  }
  reset() {
    this.acc = this.gyro = this.mean = undefined;
  }
}

// In curva l'accelerazione centripeta vale ω × v. Il rapporto fra
// accelerazione laterale e rotazione attorno alla verticale dà la velocità
// con il suo segno: positiva lungo l'asse calibrato, negativa all'indietro.
export class CurveSense {
  sxy = 0;
  sxx = 0;
  observe(dt, right, yaw) {
    const k = Math.exp(-dt / 1.8);
    this.sxy *= k;
    this.sxx *= k;
    if (Math.abs(yaw) < 0.06) return;
    this.sxy -= right * yaw * dt;
    this.sxx += yaw * yaw * dt;
  }
  get velocity() {
    return this.sxx > 0.012 ? this.sxy / this.sxx : null;
  }
  reset() {
    this.sxy = this.sxx = 0;
  }
}

// Il browser dichiara quando è stata presa una posizione, ma la velocità
// Doppler arriva filtrata e spesso più vecchia. Confrontando le variazioni
// di velocità GPS con quelle integrate dall'accelerometro si stima il
// ritardo vero. Un bias costante pesa allo stesso modo su ogni candidato.
const LAGS = Array.from({ length: 14 }, (_, i) => -1 + i * 0.2);
export class GpsDelay {
  constructor(extra = 0) {
    this.extra = clamp(extra, -1, 1.6);
    this.scores = LAGS.map(() => 0);
    this.informative = 0;
    this.trace = [];
    this.sum = 0;
  }
  push(t, dt, along) {
    this.sum += along * dt;
    this.trace.push({ t, c: this.sum });
    while (this.trace[0].t < t - 12) this.trace.shift();
  }
  // Integrale cumulato al tempo t, interpolato fra due campioni.
  at(t) {
    const trace = this.trace;
    if (!trace.length || t < trace[0].t || t > trace.at(-1).t) return null;
    let i = trace.length - 1;
    while (i > 0 && trace[i - 1].t > t) i--;
    const b = trace[i],
      a = trace[i - 1] ?? b;
    return b.t === a.t ? b.c : a.c + ((b.c - a.c) * (t - a.t)) / (b.t - a.t);
  }
  observe(previous, fix) {
    if (!previous || fix.t - previous.t > 3 || fix.t <= previous.t) return;
    const change = fix.speed - previous.speed;
    for (let i = 0; i < LAGS.length; i++) {
      const start = this.at(previous.t - LAGS[i]),
        end = this.at(fix.t - LAGS[i]);
      const error = start === null || end === null ? 1 : change - (end - start);
      this.scores[i] = this.scores[i] * 0.92 + error * error;
    }
    if (Math.abs(change) > 0.5) this.informative++;
    if (this.informative < 5) return;
    const best = this.scores.indexOf(Math.min(...this.scores));
    const current = LAGS.findIndex((l) => Math.abs(l - this.extra) < 0.01);
    if (current < 0 || this.scores[best] < 0.7 * this.scores[current]) this.extra = LAGS[best];
  }
}

// Una calibrazione guidata vale solo per la stessa posa del telefono.
export function profileFits(profile, gravity) {
  return (
    profile?.v === 1 &&
    validVector(profile.gravity) &&
    validVector(profile.forward) &&
    validVector(gravity) &&
    dot(unit(profile.gravity), unit(gravity)) > 0.985
  );
}

export function createDetector({ gravitySign = 1, profile, yawSign, gpsLag } = {}) {
  const delay = new GpsDelay(gpsLag);
  let lastValid;
  const vibration = new VibrationLevel();
  const sideVibration = new VibrationLevel();
  const still = new Stillness();
  const curve = new CurveSense();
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
  // Sosta riconosciuta dai sensori, senza aspettare il GPS.
  let idle = { acc: 0, gyro: 0 },
    idleSum = { acc: 0, gyro: 0 },
    quietAcc = 0.035,
    quietGyro = 0.012,
    rotSeen = false,
    gyro = false,
    yawLP = 0,
    armed = 0,
    overshoot = 0,
    hMean,
    quietTime = 0,
    loudTime = 0,
    loudDv = 0,
    stopSince = -Infinity,
    stopBy,
    brakeDv = 0,
    brakeT = -Infinity;
  // Verso di marcia dalle curve. Il segno del giroscopio dipende dal
  // browser: si impara nel primo tratto, a verso noto, se non è già noto.
  const knownYaw = yawSign ?? profile?.yawSign;
  const yaw = { sign: knownYaw ?? 1, known: knownYaw === 1 || knownYaw === -1, pos: 0, neg: 0 };
  let firstLeg = false,
    reverseVote = 0,
    axisSum,
    axisWeight = 0,
    calibrated = false,
    axisChecked = false,
    mismatch = false;

  const quietNow = (k = 1) =>
    still.accRms < k * quietAcc && (!gyro || (still.gyroRms ?? Infinity) < k * quietGyro);

  // Nessuna spinta. Se il GPS ha falsato il bias appreso, da fermi conta
  // anche la lettura grezza: l'accelerazione vera di un veicolo fermo è zero.
  const calmNow = (bias = 0) =>
    Math.min(Math.abs(acceleration), Math.abs(acceleration + bias)) < vibration.limit / 2;

  // Soglie di quiete: dalla calibrazione guidata se c'è, altrimenti dal
  // secondo da fermi all'avvio. Non scendono mai sotto il rumore attuale.
  function setQuiet() {
    const saved = calibrated ? profile.quiet : undefined;
    quietAcc = saved?.acc
      ? Math.max(saved.acc, 1.6 * idle.acc, 0.02)
      : clamp(2.4 * idle.acc, 0.035, 0.5);
    quietGyro = saved?.gyro
      ? Math.max(saved.gyro, 1.6 * idle.gyro, 0.008)
      : clamp(3 * idle.gyro, 0.012, 0.12);
  }

  function read(t) {
    const age = fix ? t - fix.t : Infinity;
    const fresh = age <= FRESH && fix.accuracy <= 20 && !suspect;
    const speed = stopped ? 0 : !timeline.current || age > EXPIRE ? null : timeline.current.v;
    return {
      phase,
      state: stopped ? 'stop' : state,
      a: acceleration,
      lateral: stopped ? 0 : lateral,
      sideThreshold: sideVibration.limit * 0.65,
      turn: stopped ? 0 : turn,
      direction: stopped || phase !== 'live' ? 0 : direction,
      speed,
      tilted: tiltTime > 0.8,
      gps: fresh ? 'ok' : age <= EXPIRE ? 'estimate' : 'missing',
      stopBy: stopped ? stopBy : null,
      gyro,
      calibrated,
      mismatch,
      yawSign: yaw.known ? yaw.sign : null,
      gpsLag: delay.informative >= 5 ? delay.extra : null,
    };
  }

  function enterStop(t, by) {
    stopped = true;
    stopBy = by;
    stopSince = t;
    stopExit = quietTime = loudTime = loudDv = reverseVote = brakeDv = overshoot = armed = 0;
    state = 'const';
    dwell = 0;
    firstLeg = false;
    curve.reset();
    // Da fermi l'accelerazione vera è zero: la lettura attuale è il bias.
    const rest = acceleration + (timeline.current?.bias ?? 0);
    timeline.zero(t);
    if (Math.abs(rest) < 0.5) {
      timeline.current.bias = timeline.base.bias = rest;
      acceleration = 0;
    }
  }

  function leaveStop(sign) {
    stopped = false;
    stopExit = quietTime = loudTime = loudDv = 0;
    curve.reset();
    if (sign) direction = sign;
    if (!calibrated || axisChecked) return;
    axisChecked = true;
    firstLeg = true;
    // La prima spinta deve stare sull'asse salvato. Se è di traverso il
    // telefono è stato ruotato nel supporto: si riparte dalla partenza.
    const h = hMean && magnitude(hMean) > 0.3 ? unit(hMean) : undefined;
    if (h && Math.abs(dot(h, forward)) < 0.8) {
      forward = h;
      right = unit(cross(forward, gravity)).map((v) => v * gravitySign);
      axisSum = forward.slice();
      axis = direction = 1;
      previous = undefined;
      acceleration = dot(hMean, forward);
      calibrated = false;
      mismatch = true;
    }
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
    // Ritardo stimato oltre a quello dichiarato dal browser.
    if (accuracy <= 20) {
      delay.observe(lastValid, { t, speed });
      lastValid = { t, speed };
    }
    t = Math.min(now, t - delay.extra);
    if (fix && t <= fix.t) return false;
    const gap = fix ? t - fix.t : Infinity;
    // Un fix misurato prima di una sosta riconosciuta dai sensori è superato.
    if (timeline.base && t <= timeline.base.t) {
      fix = { t, speed, accuracy };
      return true;
    }
    // Un salto GPS isolato non deve trascinare la stima lontano dai sensori.
    // Una seconda misura coerente consente il riaggancio anche dopo deriva.
    let reacquire = false,
      expected;
    if (timeline.base && gap <= EXPIRE && !stopped) {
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
    if (stopped) {
      // Da fermo serve un movimento misurato dopo l'inizio della sosta.
      const moving = t > stopSince + 0.3 && accuracy <= 20 && speed > (quietNow() ? 1.5 : 0.7);
      if (!moving) return true;
      leaveStop(0);
      timeline.correct(fix, true);
      return true;
    }
    timeline.correct(fix, reacquire || gap > EXPIRE, expected);

    if (speed < 0.4 && accuracy <= 20 && previousMotion <= t) {
      if (lowSince === undefined || gap > FRESH) lowSince = t;
      if (t - lowSince >= 0.7 && calmNow(timeline.current?.bias)) {
        enterStop(t, 'gps');
      }
    } else {
      lowSince = undefined;
    }
    return true;
  }

  function classify(dt, instant) {
    // Isteresi e permanenza minima per evitare cambi ad ogni vibrazione.
    const limit = vibration.limit;
    const along = direction * acceleration;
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

  function steer(dt, side, yawNeed) {
    sideVibration.observe(dt, side);
    const tau = 0.055 + 0.065 * Math.min(1, sideVibration.level);
    lateral = lerp(lateral, Math.max(-6, Math.min(6, side)), blend(dt, tau));
    const limit = sideVibration.limit * 1.25;
    // Con il giroscopio una curva deve anche far ruotare il veicolo:
    // un urto laterale o una strada in pendenza non sono svolte.
    const turning = yawNeed === null || Math.abs(yawLP) > yawNeed;
    const next = turning && Math.abs(lateral) > limit ? Math.sign(lateral) : 0;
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

  // Potenza dei campioni a riposo lungo un asse orizzontale.
  function restLevel(axisVector) {
    const offset = dot(baseline, axisVector);
    const power = calibration.reduce((v, s) => v + s.dt * (dot(s.a, axisVector) - offset) ** 2, 0);
    const duration = calibration.reduce((v, s) => v + s.dt, 0);
    return duration > 0 ? Math.min(1.4, Math.sqrt(power / duration)) : undefined;
  }

  // Con una calibrazione guidata l'asse è già noto: si parte da fermi
  // e la prima spinta dice se si va avanti o in retromarcia.
  function startCalibrated(t) {
    forward = unit(flatten(profile.forward, gravity));
    right = unit(cross(forward, gravity)).map((v) => v * gravitySign);
    axisSum = forward.slice();
    calibrated = true;
    setQuiet();
    const drive = profile.drive ?? {};
    vibration.level = Math.max(restLevel(forward) ?? 0, 0.6 * (drive.along ?? 0));
    sideVibration.level = Math.max(restLevel(right) ?? 0, 0.6 * (drive.side ?? 0));
    calibration.length = 0;
    phase = 'live';
    state = 'const';
    if (quietNow()) enterStop(t, 'sensors');
    else firstLeg = axisChecked = true;
  }

  function feed(t, a, ag, rot) {
    if (!Number.isFinite(t) || !validVector(a) || !validVector(ag) || t <= last) return null;
    if (!validVector(rot)) rot = undefined;
    const elapsed = last === undefined ? 1 / 60 : t - last;
    last = t;
    if (elapsed > 0.5) {
      stable = dwell = acceleration = lateral = stopExit = 0;
      turn = turnTime = 0;
      sideVibration.elapsed = sideVibration.sum = sideVibration.squares = 0;
      direction = 1;
      if (phase === 'rest') baseline = [0, 0, 0];
      sum = [0, 0, 0];
      mean = hMean = undefined;
      state = 'const';
      stopped = false;
      lowSince = undefined;
      timeline = new Timeline();
      launch.length = 0;
      fix = suspect = previous = undefined;
      tiltTime = 0;
      calibration.length = 0;
      vibration.elapsed = vibration.sum = vibration.squares = 0;
      still.reset();
      curve.reset();
      quietTime = loudTime = loudDv = reverseVote = brakeDv = overshoot = armed = yawLP = 0;
      idleSum = { acc: 0, gyro: 0 };
      firstLeg = false;
    }
    const dt = Math.min(elapsed, 0.1);
    still.observe(dt, a, rot);
    if (rot) rotSeen = true;
    if (phase === 'rest') {
      mean = a.map((v, i) => lerp(mean?.[i] ?? v, v, blend(dt, 0.3)));
      if (magnitude(mean) < 0.5 && magnitude(ag) > 5 && magnitude(ag) < 15) {
        stable += dt;
        calibration.push({ a, dt });
        sum = sum.map((v, i) => v + (ag[i] - a[i]) * dt);
        baseline = baseline.map((v, i) => v + a[i] * dt);
        idleSum.acc += dt * still.accRms ** 2;
        idleSum.gyro += dt * (still.gyroRms ?? 0) ** 2;
        if (stable >= 1 && magnitude(sum) > 5) {
          gravity = unit(sum);
          baseline = baseline.map((v) => Math.max(-0.2, Math.min(0.2, v / stable)));
          idle = {
            acc: Math.sqrt(idleSum.acc / stable),
            gyro: Math.sqrt(idleSum.gyro / stable),
          };
          gyro = rotSeen && idle.gyro > 1e-5;
          setQuiet();
          // Prima della partenza non si conosce ancora l'asse del veicolo.
          // Misuriamo il rumore orizzontale, escludendo le vibrazioni verticali.
          const energy = calibration.reduce((total, s) => {
            const centered = s.a.map((v, i) => v - baseline[i]);
            const vertical = dot(centered, gravity);
            return total + s.dt * Math.max(0, dot(centered, centered) - vertical * vertical);
          }, 0);
          vibration.level = sideVibration.level = Math.min(1.4, Math.sqrt(energy / stable));
          mean = undefined;
          stable = 0;
          sum = [0, 0, 0];
          if (profileFits(profile, gravity)) {
            startCalibrated(t);
            return read(t);
          }
          phase = 'launch';
        }
      } else {
        stable = 0;
        sum = [0, 0, 0];
        baseline = [0, 0, 0];
        calibration.length = 0;
        idleSum = { acc: 0, gyro: 0 };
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
          axisSum = sum.slice();
          // Proietta i campioni a riposo sugli assi reali appena riconosciuti.
          vibration.level = restLevel(forward) ?? vibration.level;
          sideVibration.level = restLevel(right) ?? sideVibration.level;
          calibration.length = 0;
          acceleration = dot(mean, forward);
          hMean = mean;
          phase = 'live';
          state = 'acc';
          firstLeg = true;
          for (const sample of launch) {
            timeline.push(sample.t, sample.dt, dot(sample.horizontal, forward));
            delay.push(sample.t, sample.dt, dot(sample.horizontal, forward));
          }
          launch.length = 0;
          if (fix && t - fix.t <= FRESH) timeline.correct(fix);
        }
      } else {
        stable = 0;
        sum = [0, 0, 0];
      }
      return read(t);
    }

    hMean = horizontal.map((v, i) => lerp(hMean?.[i] ?? v, v, blend(dt, 0.15)));
    const yawRate = gyro && rot ? dot(rot, gravity) : null;
    if (yawRate !== null) yawLP = lerp(yawLP, yawRate, blend(dt, 0.2));
    const raw = axis * dot(horizontal, forward);
    // In curva a_lat = v·ω: con la velocità nota la rotazione attesa è grande.
    const known = timeline.current && timeline.base && t - timeline.base.t <= EXPIRE;
    const yawNeed =
      yawRate === null
        ? null
        : known
          ? Math.max(0.02, (0.35 * Math.abs(lateral)) / Math.max(timeline.current.v, 3))
          : 0.03;
    steer(dt, axis * dot(horizontal, right), yawNeed);
    // Limita i picchi di un solo campione, senza un filtro lungo sulla velocità.
    const bound = Math.max(1.5, 100 * dt);
    const value =
      previous === undefined ? raw : Math.max(previous - bound, Math.min(previous + bound, raw));
    previous = value;
    const bias = timeline.current?.bias ?? 0;
    const unbiased = value - bias;
    vibration.observe(dt, unbiased);
    // Su fondo regolare privilegia la reattività. Aumenta lo smorzamento
    // con le vibrazioni senza filtrare una seconda volta i campioni dei km/h.
    const tau = 0.045 + 0.06 * Math.min(1, vibration.level);
    acceleration = lerp(acceleration, unbiased, blend(dt, tau));
    if (Math.abs(acceleration) > vibration.limit) previousMotion = t;
    if (Math.abs(acceleration) >= vibration.limit / 2) lowSince = undefined;
    const quiet = quietNow();
    if (stopped) {
      // Si cambia verso solo alla ripartenza da una sosta confermata.
      // Una frenata, anche forte, non è una retromarcia.
      const push = Math.max(0.25, vibration.limit * 0.6);
      stopExit = Math.abs(acceleration) > push ? stopExit + dt : 0;
      if (quiet) {
        loudTime = loudDv = 0;
        // Da fermi l'accelerazione vera è zero: quello che resta è il bias.
        if (t - stopSince > 0.4 && timeline.current) {
          const b = lerp(timeline.current.bias, value, blend(dt, 1.5));
          timeline.current.bias = timeline.base.bias = clamp(b, -0.5, 0.5);
        }
        // Una sosta confermata dal GPS insegna quanto vibra il veicolo fermo.
        if (stopBy === 'gps' && t - stopSince > 0.8) {
          idle.acc = lerp(idle.acc, still.accRms, blend(dt, 5));
          idle.gyro = lerp(idle.gyro, still.gyroRms ?? 0, blend(dt, 5));
          setQuiet();
        }
      } else {
        loudTime += dt;
        loudDv += unbiased * dt;
      }
      const gpsFresh = fix && t - fix.t <= FRESH && fix.accuracy <= 20;
      if (stopExit >= 0.12 && raw * acceleration > 0.04) {
        leaveStop(Math.sign(acceleration));
      } else if (loudTime > 3 && !gpsFresh) {
        // Partenza lentissima senza una spinta netta e senza GPS.
        leaveStop(Math.abs(loudDv) > 0.4 ? Math.sign(loudDv) : 0);
      }
    } else {
      const along = direction * acceleration;
      if (along < -vibration.limit / 2) {
        brakeDv -= along * dt;
        brakeT = t;
      } else if ((along > vibration.limit && !calmNow(bias)) || t - brakeT > 6) brakeDv = 0;
      // Fermo: velocità stimata quasi nulla, nessuna spinta, sensori quieti.
      // Appena finita la frenata il veicolo oscilla ancora sulle sospensioni:
      // se la velocità è già nulla basta una quiete meno rigorosa.
      // La stima può essere un po' alta se il GPS dichiara un ritardo
      // sbagliato: subito dopo una frenata decisa conta di più la quiete.
      const v = known ? timeline.current.v : null;
      const braked = brakeDv > 1.2 && t - brakeT < 2;
      const slow = v !== null ? v < 1.2 || (braked && v < 2.5) : brakeDv > 1.2;
      const settled = v !== null ? v < 0.3 : braked && t - brakeT < 1.5;
      const calm = calmNow(bias);
      quietTime = calm && (quiet || (settled && quietNow(2))) ? quietTime + dt : 0;
      const needed = settled ? 0.25 : v !== null && v >= 1.2 ? 0.6 : 0.5;
      // Dopo una frenata, un secondo intero di quiete vale più di una stima
      // di velocità che il GPS in ritardo tiene ancora alta.
      const rested = brakeDv > 1.2 && t - brakeT < 3 && quiet && quietTime >= 1;
      if ((slow && quietTime >= needed) || rested) enterStop(t, 'sensors');
      // Sosta sfuggita ai sensori (telefono scosso da fermo): velocità nulla
      // e nessuna spinta per un attimo, poi una spinta all'indietro che
      // dura. Una frenata che prosegue senza pausa è solo una stima bassa.
      if (v !== null && v < 0.05 && calm) armed += dt;
      else if (v === null || v > 0.3) armed = 0;
      if (!stopped && armed > 0.4 && along < -vibration.limit / 2) {
        overshoot -= along * dt;
        if (overshoot > 1.2) {
          direction = -direction;
          timeline.correct({ t, speed: overshoot, accuracy: 10 }, true);
          overshoot = armed = 0;
          state = 'acc';
          dwell = 0;
          curve.reset();
        }
      } else if (!calm || v === null || v > 0.3) overshoot = 0;
    }
    if (!stopped && yawRate !== null) {
      curve.observe(dt, gravitySign * lateral, yawRate);
      const velocity = curve.velocity;
      if (velocity !== null && Math.abs(velocity) > 0.6) {
        const agrees = Math.sign(velocity) * yaw.sign === direction;
        if (!yaw.known) {
          if (firstLeg) {
            if (agrees) yaw.pos += dt;
            else yaw.neg += dt;
            if (yaw.pos > 1.5 && yaw.neg < 0.25 * yaw.pos) yaw.known = true;
            else if (yaw.neg > 1.5 && yaw.pos < 0.25 * yaw.neg) {
              yaw.sign = -yaw.sign;
              yaw.known = true;
            }
          }
        } else if (!agrees) {
          // Curva percorsa nel verso opposto: sosta persa, è retromarcia.
          reverseVote += dt;
          if (reverseVote > 0.7) {
            direction = -direction;
            reverseVote = 0;
            state = 'const';
            dwell = 0;
            curve.reset();
          }
        } else reverseVote = 0;
      }
    }
    // Affina l'asse sulle spinte in rettilineo dei primi minuti.
    if (!stopped && !calibrated && yawRate !== null && Math.abs(yawLP) < 0.03 && axisWeight < 40) {
      const size = magnitude(hMean);
      if (size > Math.max(0.5, vibration.limit)) {
        const folded = dot(hMean, forward) >= 0 ? hMean : hMean.map((v) => -v);
        if (dot(folded, forward) > 0.82 * size) {
          axisSum = axisSum.map((v, i) => v + folded[i] * dt);
          axisWeight += dt * size;
          forward = unit(flatten(axisSum, gravity));
          right = unit(cross(forward, gravity)).map((v) => v * gravitySign);
        }
      }
    }
    // Conserva anche l'inizio della spinta mentre si conferma la ripartenza.
    const sign = stopped ? (stopExit ? Math.sign(acceleration) : 0) : direction;
    timeline.push(t, dt, value, sign);
    delay.push(t, dt, sign * value);
    if (!stopped) {
      classify(dt, raw - bias);
    }
    return read(t);
  }

  return {
    feed,
    gps,
    read,
    // Asse di marcia attuale nel sistema del telefono.
    axis: () => forward?.map((v) => v * axis),
    flip() {
      if (phase !== 'live') return;
      axis *= -1;
      previous = undefined;
      acceleration *= -1;
      lateral *= -1;
      turn *= -1;
      turnTime = 0;
      curve.reset();
      reverseVote = 0;
      // Ricorda la prima partenza in retro anche se il primo fix tarda.
      if (!stopped) direction *= -1;
      state = 'const';
      dwell = 0;
      for (const sample of timeline.samples) {
        sample.a *= -1;
        if (!stopped) sample.direction *= -1;
      }
      if (stopped) return;
      if (fix && last - fix.t <= FRESH) timeline.correct(fix, true);
      else timeline = new Timeline();
    },
  };
}
