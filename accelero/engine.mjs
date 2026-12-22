// Motore di Accelero: dai sensori del telefono al moto del veicolo.
//
// Unità: secondi, metri, radianti. I vettori sono negli assi del telefono:
// x verso destra, y verso l'alto dello schermo, z fuori dallo schermo.
// f è la forza specifica: a telefono fermo punta in alto e vale 9,81.
//
// Come funziona, in quattro passi:
// 1. la verticale si misura da fermi e poi si segue con il giroscopio;
// 2. "avanti" è la direzione in cui guarda il retro del telefono, corretta
//    dalle spinte in rettilineo: per questo il verso è noto già alla partenza;
// 3. la velocità ha un segno (negativa = retromarcia), viene integrata
//    dall'accelerometro e corretta dal GPS;
// 4. quando il veicolo è fermo le vibrazioni spariscono: la velocità torna a
//    zero e la spinta successiva dice da che parte si riparte.

const RAD = Math.PI / 180;
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => a.map((x) => x / norm(a));
export const add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
export const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const blend = (dt, tau) => 1 - Math.exp(-dt / tau);
const toward = (from, to, k) =>
  from ? from.map((x, i) => x + (to[i] - x) * k) : to.slice();
const flatten = (v, up) => add(v, up, -dot(v, up));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const valid = (v) => v.every(Number.isFinite);

// Legge un evento devicemotion. rotationRate dà alpha attorno a x, beta
// attorno a y e gamma attorno a z (specifica W3C, WebKit e Chromium): non è
// l'ordine degli angoli di deviceorientation, che hanno gli stessi nomi.
// Sui dispositivi Apple l'accelerometro ha il segno opposto.
export function readMotion(event, apple) {
  const g = event.accelerationIncludingGravity,
    r = event.rotationRate;
  if (!g) return null;
  const f = [g.x, g.y, g.z];
  if (f.some((x) => x === null) || !valid(f)) return null;
  const w = r && [r.alpha, r.beta, r.gamma];
  return {
    f: apple ? f.map((x) => -x) : f,
    w: w && w.every((x) => x !== null) && valid(w) ? w.map((x) => x * RAD) : null,
  };
}

// La velocità GPS arriva più vecchia di quanto dichiara. Confronta le sue
// variazioni con quelle integrate dai sensori e stima il ritardo in più.
const LAGS = Array.from({ length: 15 }, (_, i) => i * 0.2 - 0.4);
class GpsDelay {
  extra = 0.4;
  scores = LAGS.map(() => 0);
  seen = 0;
  observe(history, before, fix) {
    if (!before || fix.t - before.t > 3) return;
    const change = fix.speed - before.speed;
    LAGS.forEach((lag, i) => {
      const a = at(history, before.t - lag),
        b = at(history, fix.t - lag);
      const error = a && b ? change - b.dir * (b.sum - a.sum) : 1;
      this.scores[i] = this.scores[i] * 0.93 + error * error;
    });
    if (Math.abs(change) > 0.5) this.seen++;
    if (this.seen < 4) return;
    const best = this.scores.indexOf(Math.min(...this.scores));
    const now = LAGS.findIndex((lag) => Math.abs(lag - this.extra) < 0.01);
    if (this.scores[best] < 0.7 * this.scores[now]) this.extra = LAGS[best];
  }
}

// Stato al tempo t nello storico recente.
function at(history, t) {
  if (!history.length || t < history[0].t - 0.1) return null;
  let i = history.length - 1;
  while (i > 0 && history[i].t > t) i--;
  return history[i];
}

export function createEngine({ top = [0, 1, 0] } = {}) {
  let phase = 'rest',
    last,
    begun,
    rest = { time: 0, f: [0, 0, 0], w: [0, 0, 0], acc: 0, gyro: 0 },
    slow;

  // Assetto: verticale, direzione di marcia e giroscopio.
  let up,
    G,
    pose,
    base,
    facing,
    forward,
    left,
    angle = 0,
    gyro = false,
    drift = [0, 0, 0],
    push = { xx: 0.5, xy: 0, yy: 0 },
    hLP;

  // Quiete: scarto dalla media breve e rotazione residua.
  let mean,
    acc = 0,
    spin = 0,
    quietAcc = 0.08,
    quietSpin = 0.015,
    quietTime = 0;

  // Moto.
  let v = 0,
    bias = 0,
    P = { vv: 4, vb: 0, bb: 0.02 },
    along = 0,
    side = 0,
    yaw = 0,
    turned = 0,
    sum = 0,
    dir = 0,
    stopped = false,
    stopBy = null,
    since = 0,
    impulse = 0,
    launching = false,
    braked = 0,
    brakeAt = -Infinity,
    pause = 0,
    over = 0,
    handled = 0,
    level = 0,
    settle = 0,
    pushing = 0,
    trial = null;
  let history = [];

  // Verso di marcia da curve e rotta GPS.
  let curve = { xy: 0, xx: 0, vote: 0 },
    course = null,
    courseVote = 0;

  // Indicazioni.
  let state = 'const',
    candidate = 'const',
    dwell = 0,
    turn = 0,
    turnNext = 0,
    turnTime = 0;

  // GPS.
  let fix = null,
    before = null,
    suspect = null,
    seen = -Infinity,
    slowFixes = 0,
    restSpeed = 0,
    fastFixes = 0;
  const delay = new GpsDelay();

  // "Avanti" secondo la posa: il retro del telefono, che nel supporto guarda
  // la strada. Se è quasi disteso vale invece il lato alto dello schermo.
  function aim() {
    const back = flatten([0, 0, -1], up);
    facing = norm(back) > 0.42 ? [0, 0, -1] : top;
    pose = up.slice();
    angle = 0;
    push = { xx: 0.5, xy: 0, yy: 0 };
    axes();
  }
  function axes() {
    const e1 = unit(flatten(facing, up)),
      e2 = cross(up, e1);
    base = [e1, e2];
    forward = add(e1.map((x) => x * Math.cos(angle)), e2, Math.sin(angle));
    left = cross(up, forward);
  }

  function begin(t, still) {
    const f = still ? rest.f.map((x) => x / rest.time) : slow;
    G = norm(f);
    up = unit(f);
    if (still && gyro) drift = rest.w.map((x) => x / rest.time);
    if (still) {
      const a = Math.sqrt(rest.acc / rest.time),
        s = Math.sqrt(rest.gyro / rest.time);
      quietAcc = clamp(2.2 * a, 0.07, 0.45);
      quietSpin = clamp(2.5 * s, 0.012, 0.12);
    }
    aim();
    phase = 'live';
    if (still) enterStop(t, 'sensors');
    else {
      dir = 1;
      launching = true;
      P = { vv: 100, vb: 0, bb: 0.05 };
    }
  }

  function enterStop(t, by) {
    stopped = true;
    stopBy = by;
    since = t;
    v = bias = impulse = braked = over = pause = quietTime = settle = level = pushing = 0;
    trial = null;
    dir = 0;
    P = { vv: 0.01, vb: 0, bb: 0.01 };
    state = candidate = 'const';
    turn = dwell = 0;
    curve = { xy: 0, xx: 0, vote: 0 };
    courseVote = slowFixes = fastFixes = 0;
    for (const h of history) if (h.t > t - 0.3) h.v = 0;
  }

  function leaveStop(t, sign) {
    stopped = false;
    stopBy = null;
    since = t;
    dir = sign;
    launching = true;
    v = sign * Math.abs(impulse);
    P = { vv: 0.12, vb: 0, bb: 0.01 };
    trial = null;
    quietTime = braked = 0;
    slowFixes = 0;
  }

  function reverse() {
    dir = -dir;
    v = -v;
    for (const h of history) {
      h.v = -h.v;
      h.dir = -h.dir;
    }
    curve = { xy: 0, xx: 0, vote: 0 };
    courseVote = 0;
  }

  // Lo schermo guarda la strada: oltre i 23 km/h nessuno va in retro.
  function turnAround() {
    facing = facing.map((x) => -x);
    axes();
    v = Math.abs(v);
    along = -along;
    side = -side;
    bias = -bias;
    dir = 1;
    course = null;
    history = [];
    curve = { xy: 0, xx: 0, vote: 0 };
    courseVote = 0;
  }

  function wrongWay() {
    if (dir > 0 && Math.abs(v) > 6.5) turnAround();
    else reverse();
  }

  function feedRest(t, dt, f, w) {
    begun ??= t;
    slow = toward(slow, f, blend(dt, 1.5));
    const calm = acc < 0.5 && (!w || spin < 0.12) && Math.abs(norm(f) - 9.81) < 2.5;
    if (calm) {
      rest.time += dt;
      rest.f = add(rest.f, f, dt);
      if (w) rest.w = add(rest.w, w, dt);
      rest.acc += acc * acc * dt;
      rest.gyro += spin * spin * dt;
    } else rest = { time: 0, f: [0, 0, 0], w: [0, 0, 0], acc: 0, gyro: 0 };
    if (rest.time >= 0.9) begin(t, true);
    else if (t - begun > 5) begin(t, false);
  }

  function feed(t, f, w) {
    if (!Number.isFinite(t) || (last !== undefined && t <= last)) return false;
    const gap = last === undefined ? 1 / 60 : t - last;
    last = t;
    if (gap > 0.5) {
      // Sensori sospesi: la verticale resta, la velocità è da ritrovare.
      mean = hLP = undefined;
      history = [];
      along = side = yaw = quietTime = impulse = 0;
      rest = { time: 0, f: [0, 0, 0], w: [0, 0, 0], acc: 0, gyro: 0 };
      begun = undefined;
      if (phase === 'live') {
        P = { vv: 100, vb: 0, bb: 0.05 };
        if (gap > 5) phase = 'rest';
      }
    }
    const dt = Math.min(gap, 0.1);
    if (w) gyro = true;
    mean = toward(mean, f, blend(dt, 0.1));
    const wobble = add(f, mean, -1);
    acc = Math.sqrt(acc * acc + (dot(wobble, wobble) - acc * acc) * blend(dt, 0.15));
    const rate = w ? add(w, drift, -1) : [0, 0, 0];
    spin = Math.sqrt(spin * spin + (dot(rate, rate) - spin * spin) * blend(dt, 0.15));
    if (phase === 'rest') {
      feedRest(t, dt, f, w);
      return true;
    }

    // 1. Verticale.
    up = unit(add(up, cross(rate, up), -dt));
    axes();
    const yawRate = dot(rate, up);
    yaw += (yawRate - yaw) * blend(dt, 0.12);
    turned += yawRate * dt;
    const tumble = Math.sqrt(Math.max(0, dot(rate, rate) - yawRate * yawRate));
    handled = tumble > 0.6 ? 0.6 : Math.max(0, handled - dt);

    const h = add(f, up, -G);
    const raw = clamp(dot(h, forward), -12, 12);
    along += (raw - bias - along) * blend(dt, 0.1);
    side += (dot(h, left) - side) * blend(dt, 0.12);
    hLP = toward(hLP, flatten(h, up), blend(dt, 0.25));
    const quiet = acc < quietAcc && (!w || spin < quietSpin);

    if (stopped) atRest(t, dt, f, w, raw, quiet);
    else inMotion(t, dt, raw, quiet, w);

    sum += (raw - bias) * dt;
    history.push({ t, v, sum, dir: dir || 1, turned });
    while (history[0].t < t - 6) history.shift();
    if (!stopped) classify(dt);
    return true;
  }

  function atRest(t, dt, f, w, raw, quiet) {
    if (quiet) {
      // Da fermi la forza misurata è solo la gravità, anche in salita.
      // Una spinta che compare senza rotazione è già una partenza dolce.
      const settling = t - since < 1.2;
      const gentle = !settling && Math.abs(along) > (gyro ? 0.1 : 0.16);
      const k = blend(dt, settling ? 0.3 : 3);
      const g = norm(mean);
      if (!gentle && Math.abs(g - 9.81) < 1) {
        G += (g - G) * k;
        up = unit(toward(up, unit(mean), k));
        axes();
      }
      if (w) drift = toward(drift, w, blend(dt, 4));
      // Il telefono è stato sistemato diversamente nel supporto.
      if (dot(up, pose) < 0.94) aim();
      trial = null;
      if (!gentle) {
        impulse -= impulse * blend(dt, 0.2);
        return;
      }
    } else if (trial && t > trial.until) {
      // La quiete non è arrivata: il veicolo sta ancora rotolando piano.
      const { speed, way } = trial;
      leaveStop(t, way);
      v = way * speed;
      P.vv = 0.6;
      launching = false;
      return;
    }
    if (handled) {
      impulse = 0;
      return;
    }
    impulse += raw * dt - impulse * blend(dt, 2.5);
    // Appena fermi la carrozzeria oscilla: serve una spinta più chiara.
    const needed = t - since < 0.8 ? 0.28 : 0.14;
    // Un urto secco passa subito, una partenza dura.
    pushing = along * impulse > 0 && Math.abs(along) > 0.14 ? pushing + dt : 0;
    if (Math.abs(impulse) > needed && pushing > 0.2)
      leaveStop(t, Math.sign(impulse));
  }

  function inMotion(t, dt, raw, quiet, w) {
    // 3. Velocità con segno e incertezza (filtro di Kalman).
    const a = raw - bias;
    v += a * dt;
    P.vv += dt * (0.04 + 0.03 * Math.min(9, a * a)) - 2 * dt * P.vb + dt * dt * P.bb;
    P.vb -= dt * P.bb;
    P.bb += 0.0015 * dt;
    const known = P.vv < 16;
    const thrust = dir * along;

    if (launching) {
      // Nei primi istanti il verso segue la velocità, senza restare
      // legato a un sobbalzo.
      if (Math.abs(v) > 0.12) dir = Math.sign(v);
      if (Math.abs(v) > 1.2) launching = false;
      over = pause = 0;
    } else if (known) {
      if (dir * v <= 0) {
        // Una frenata finisce a zero. Per cambiare verso servono prima una
        // pausa e poi una spinta all'indietro.
        v = 0;
        if (Math.abs(along) < 0.25) pause += dt;
        if (pause > 0.25 && thrust < -0.15) over -= thrust * dt;
        if (over > 0.45) {
          dir = -dir;
          v = dir * over;
          over = pause = 0;
          launching = true;
        }
      } else if (dir * v > 0.4) over = pause = 0;
    }

    if (dir < 0 && known && v < -6.5) turnAround();

    // Sosta: sensori quieti e velocità già bassa, o quiete dopo una frenata.
    if (thrust < -0.25) {
      braked -= thrust * dt;
      brakeAt = t;
    } else if (thrust > 0.5 || t - brakeAt > 5) braked = 0;
    const speed = Math.abs(v);
    const recent = braked > 0.8 && t - brakeAt < 3;
    // Senza GPS la verticale può scostarsi un po': dopo una frenata una spinta
    // costante senza alcuna vibrazione è inclinazione, non movimento.
    const blind = !fix || t - fix.t > 6;
    const tilted = (recent || blind) && Math.abs(along) >= 0.3;
    const calm = quiet && Math.abs(along) < (tilted ? 0.9 : 0.3);
    quietTime = calm ? quietTime + dt : 0;
    const usual = !known
      ? recent
        ? 0.6
        : Infinity
      : speed < 0.6
        ? 0.25
        : speed < 1.5
          ? 0.45
          : recent
            ? speed < 4 + Math.sqrt(P.vv)
              ? 0.7
              : 1.4
            : Infinity;
    // Appena arrestato il veicolo dondola ancora sulle sospensioni: se la
    // frenata è finita e la velocità era quasi nulla è già una sosta, da
    // confermare entro poco con la quiete vera.
    level = level + (along - level) * blend(dt, 0.2);
    const ended = known && speed < 0.9 && t - brakeAt < 1 && braked > 0.5;
    const loose = acc < 5 * quietAcc && (!w || spin < 5 * quietSpin);
    settle = ended && loose && Math.abs(level) < 0.35 ? settle + dt : 0;
    if (settle > 0.15) {
      const before = { speed, way: dir, until: t + 1.3 };
      enterStop(t, 'sensors');
      trial = before;
      return;
    }
    const needed = Math.min(usual, blind ? 1.2 : Infinity);
    if (quietTime >= Math.max(needed, tilted ? 1 : 0)) {
      enterStop(t, 'sensors');
      return;
    }

    // Tiene in piano la verticale mentre il veicolo si muove.
    const lean = !gyro ? 0 : known ? side - v * yaw : Math.abs(yaw) < 0.02 ? side : 0;
    up = add(up, left, (clamp(lean, -1, 1) / G) * blend(dt, 15));
    if (fix && t - fix.t < 5) {
      const moved = bias * blend(dt, 8);
      up = add(up, forward, moved / G);
      bias -= moved;
    } else if (Math.abs(along) < 0.6) up = add(up, forward, (along / G) * blend(dt, 45));
    up = unit(up);

    // 2. Direzione di marcia: le spinte in rettilineo stanno tutte sull'asse.
    if (gyro && Math.abs(yaw) < 0.04 && norm(hLP) > 0.55 && !handled) {
      const x = dot(hLP, base[0]),
        y = dot(hLP, base[1]);
      const keep = Math.exp(-dt / 180);
      push.xx = push.xx * keep + x * x * dt;
      push.xy = push.xy * keep + x * y * dt;
      push.yy = push.yy * keep + y * y * dt;
      angle = clamp(0.5 * Math.atan2(2 * push.xy, push.xx - push.yy), -1.05, 1.05);
    }

    // In curva l'accelerazione laterale vale v·ω: ne esce il segno di v.
    if (gyro) {
      const keep = Math.exp(-dt / 1.5);
      curve.xy *= keep;
      curve.xx *= keep;
      if (Math.abs(yaw) > 0.07 && !handled) {
        curve.xy += side * yaw * dt;
        curve.xx += yaw * yaw * dt;
      }
      const sensed = curve.xx > 0.008 ? curve.xy / curve.xx : 0;
      if (Math.abs(sensed) > 0.8 && sensed * dir < 0) {
        curve.vote += dt;
        if (curve.vote > 0.6) wrongWay();
      } else curve.vote = 0;
    }
  }

  function classify(dt) {
    const limit = Math.min(0.8, 0.28 + 0.5 * acc);
    const thrust = dir * along;
    const next =
      thrust > limit * (state === 'acc' ? 0.5 : 1)
        ? 'acc'
        : thrust < -limit * (state === 'dec' ? 0.5 : 1)
          ? 'dec'
          : 'const';
    dwell = next === candidate ? dwell + dt : 0;
    candidate = next;
    if (dwell >= (next === 'const' ? 0.14 : Math.abs(thrust) > 1.2 ? 0.04 : 0.1)) state = next;

    // Lato della svolta: +1 destra, -1 sinistra.
    const strength = Math.abs(side) / (0.45 + 0.4 * acc);
    const bends = !gyro || Math.abs(yaw) > (turn ? 0.025 : 0.05);
    const now = bends && strength > (turn ? 0.5 : 1) ? -Math.sign(side) : 0;
    turnTime = now === turnNext ? turnTime + dt : 0;
    turnNext = now;
    if (turnTime >= 0.12) turn = now;
  }

  // now: istante attuale. t: istante dichiarato della misura.
  function gps({ now, t, speed, accuracy, heading }) {
    if (!(t > seen) || now - t > 4 || !Number.isFinite(speed) || speed < 0) return false;
    if (!(accuracy <= 60)) return false;
    seen = t;
    const good = accuracy <= 25;
    if (good) delay.observe(history, before, { t, speed });
    before = good ? { t, speed } : null;
    t = Math.min(now, t - delay.extra);
    fix = { t, speed, accuracy };
    if (phase !== 'live') return true;

    slowFixes = good && speed < 0.35 ? slowFixes + 1 : 0;
    if (stopped) {
      // Una velocità che scende è la coda della frenata arrivata in ritardo.
      const rising = good && speed > 0.8 && t > since + 0.2 && speed > restSpeed - 0.3;
      fastFixes = rising ? fastFixes + 1 : 0;
      restSpeed = speed;
      if (fastFixes >= (acc < quietAcc && (!gyro || spin < quietSpin) ? 4 : 2)) {
        leaveStop(now, Math.sign(impulse) || 1);
        v = dir * speed;
        P.vv = 0.5;
        launching = false;
      }
      return true;
    }
    if (slowFixes >= 2 && now - since > 3 && Math.abs(along) < 0.35 && (Math.abs(v) < 2 || acc < quietAcc)) {
      enterStop(now, 'gps');
      return true;
    }

    const then = at(history, t);
    // Partito da poco: la misura è di prima della ripartenza.
    if (!then || t < since) return true;
    const error = dir * speed - then.v;
    const sigma = Math.sqrt(P.vv + 0.1);
    if (P.vv < 20 && Math.abs(error) > Math.max(2.5, 4 * sigma)) {
      // Un salto isolato non conta. Due misure d'accordo sì.
      if (!suspect || t - suspect.t > 4 || Math.abs(error - suspect.error) > 2) {
        suspect = { t, error };
        return true;
      }
      P.vv = Math.max(P.vv, error * error);
    }
    suspect = null;
    // In manovra un ritardo sbagliato pesa: ci si fida un po' meno.
    const R = 0.09 + (0.4 * along) ** 2 + (good ? 0 : 1.5);
    const kv = P.vv / (P.vv + R),
      kb = P.vb / (P.vv + R);
    v += kv * error;
    for (const h of history) h.v += kv * error;
    if (dir * v < 0) v = 0;
    bias = clamp(bias + kb * error, -1, 1);
    P.bb -= kb * P.vb;
    P.vb *= 1 - kv;
    P.vv *= 1 - kv;

    // La rotta GPS confrontata con quella del giroscopio: in retromarcia
    // il veicolo si sposta dalla parte opposta a dove guarda.
    if (gyro && good && Number.isFinite(heading) && speed > 1.2) {
      const facingNorth = heading * RAD + then.turned;
      if (course !== null) {
        const off = Math.abs(wrap(facingNorth - course));
        const wrong = dir > 0 ? off > 2.1 : off < 1;
        courseVote = wrong ? courseVote + 1 : 0;
        if (courseVote >= 2 && speed < 7) reverse();
      }
      if (dir > 0 && speed > 3 && !courseVote)
        course = course === null ? facingNorth : course + 0.3 * wrap(facingNorth - course);
    }
    return true;
  }

  function read(t = last) {
    const age = fix ? t - fix.t : Infinity;
    const sure = phase === 'live' && (stopped || P.vv < 2.2);
    return {
      phase,
      // Alla fine di una frenata la velocità è già zero un attimo prima della
      // conferma dei sensori.
      state: stopped || (sure && !launching && state === 'const' && Math.abs(v) < 0.15) ? 'stop' : state,
      a: stopped ? 0 : along,
      // Positiva verso destra.
      lateral: stopped ? 0 : -side,
      sideThreshold: 0.3 + 0.3 * acc,
      turn: stopped ? 0 : turn,
      direction: stopped || phase !== 'live' ? 0 : dir,
      speed: sure ? Math.abs(v) : null,
      gps: age <= 3.5 ? 'ok' : sure ? 'estimate' : 'missing',
      stopBy,
      gyro,
      angle,
      gpsLag: delay.extra,
    };
  }

  return {
    feed,
    gps,
    read,
    debug: () => ({ v, along, bias, acc, quietAcc, spin, quietSpin, vv: P.vv, impulse }),
    // Scelta a mano, per chi viaggia di spalle: vale come "avanti" da ora.
    flip() {
      if (phase !== 'live') return;
      const moving = !stopped;
      const speed = Math.abs(v),
        way = dir;
      turnAround();
      dir = moving ? -way : 0;
      v = moving ? dir * speed : 0;
      impulse = -impulse;
    },
  };
}
