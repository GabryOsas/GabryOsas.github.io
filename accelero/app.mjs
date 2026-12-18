import { createDetector } from './detector.mjs?v=2';
import { CueMotion } from './cues.mjs';

const $ = (id) => document.getElementById(id);
const clock = () => performance.now() / 1000;
const labels = { stop: 'Fermo', acc: 'Accelerando', dec: 'Frenando', const: 'Costante' };
const format = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const intro = $('sub').textContent;
const speedEnabled = () => $('gps').checked;
let detector, timer, geoId, lock, lastMotion, gpsDenied;
let frame, lastSample, fps, lag, accuracy, lastFix;
let session, phase;

function text(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
// Core Motion riporta la gravità con segno opposto alla convenzione web.
const appleMotion =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const cues = $('cues');
const rows = Array.from(cues.children);
let motion = new CueMotion(),
  cueData,
  lastFrame,
  dirty;
function motionPreference() {
  $('dots').disabled = reduce.matches;
  $('dots').checked = !reduce.matches;
  if (session) schedule();
}
motionPreference();
reduce.addEventListener('change', motionPreference);

function drawCues(time) {
  motion.advance(lastFrame === undefined ? 0 : (time - lastFrame) / 1000, cueData);
  lastFrame = time;
  for (let i = 0; i < rows.length; i++) {
    const { x, y, opacity } = motion.row(i, rows.length);
    rows[i].style.transform =
      `translate3d(calc(var(--travel) * ${x.toFixed(4)}), calc(var(--span) * ${y.toFixed(5)}), 0)`;
    rows[i].style.opacity = opacity.toFixed(3);
  }
}
let lastTone = -Infinity,
  toneTimer;
function screen(state) {
  if (root.dataset.s === state) return;
  root.dataset.s = state;
  clearTimeout(toneTimer);
  // Inizia subito la transizione, limitando solo cambi molto ravvicinati.

  const apply = () => {
    if (root.dataset.s !== state) return;
    root.dataset.tone = state;
    lastTone = clock();
  };
  if (state === 'idle') {
    root.dataset.tone = 'idle';
    lastTone = -Infinity;
  } else if (root.dataset.tone !== state) {
    const wait = 0.26 - (clock() - lastTone);
    if (wait > 0) toneTimer = setTimeout(apply, wait * 1000);
    else apply();
  }
}
function reading(data) {
  screen(data.state);
  cues.hidden = !$('dots').checked || data.tilted || reduce.matches;
  cueData = data;
  const turn = data.tilted ? 0 : data.turn;
  const side = turn > 0 ? 'right' : turn < 0 ? 'left' : '';
  if (cues.dataset.turn !== side) cues.dataset.turn = side;
  const moving = data.speed > 0.3 && !data.tilted;
  const heading = moving ? (data.direction < 0 ? 'Retromarcia' : 'Avanti') : 'In ascolto';
  text('phase', turn > 0 ? 'Destra →' : turn < 0 ? '← Sinistra' : heading);
  const title = labels[data.state];
  if ($('label').textContent !== title) {
    text('label', title);
    if (!reduce.matches && $('label').animate)
      $('label').animate([{ transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], {
        duration: 115,
        easing: 'ease-out',
      });
  }
  text(
    'kmh',
    data.speed === null ? '—' : (data.gps === 'estimate' ? '≈' : '') + Math.round(data.speed * 3.6),
  );
  const along = data.direction < 0 ? -data.a : data.a;
  text('acceleration', format.format(along));
  const size = Math.max(-1, Math.min(1, along / 4));
  $('gp').style.transform = 'scaleX(' + Math.max(0, size).toFixed(3) + ')';
  $('gn').style.transform = 'scaleX(' + Math.max(0, -size).toFixed(3) + ')';
}
function showPhase(key) {
  if (phase === key) return;
  phase = key;
  root.dataset.phase = key;
  const live = key === 'live',
    idle = key === 'idle';
  const lines = {
    idle: ['', 'Accelero o no?', intro],
    rest: ['Passo 1 di 2', 'Tieni fermo il telefono', 'Ci vuole un secondo a veicolo fermo.'],
    launch: [
      'Passo 2 di 2',
      'Attendo la partenza',
      'Parti in avanti per calibrare il verso. Se parti in retromarcia, premi Inverti dopo la partenza.',
    ],
    lost: ['In pausa', 'Nessun dato dai sensori', 'Controlla i permessi dei sensori nel browser.'],
    live: ['In ascolto', '', ''],
  };
  const [title, label, sub] = lines[key];
  text('phase', title);
  text('label', label);
  text('sub', sub);
  text('msg', '');
  $('label').className = live ? 'state' : idle ? '' : 'small';
  $('speed').hidden = !live || !speedEnabled();
  $('value').hidden = !live;
  $('gauge').classList.toggle('on', live);
  $('tools').hidden = $('stop').hidden = idle;
  $('flip').disabled = !live;
  $('recal').disabled = key === 'rest';
  $('go').hidden = $('gpsOption').hidden = !idle;
  if (!live) {
    cues.hidden = true;
    motion = new CueMotion();
    lastFrame = cueData = undefined;
    screen('idle');
  }
}

function calibrate() {
  detector = createDetector({ gravitySign: appleMotion ? -1 : 1 });
  lastMotion = clock();
  lastSample = fps = lag = accuracy = lastFix = undefined;
  showPhase('rest');
}

async function keepAwake() {
  if (!navigator.wakeLock || document.hidden || !session || lock) return;
  try {
    const request = await navigator.wakeLock.request('screen');
    if (!session || lock || document.hidden) {
      await request.release();
      return;
    }
    lock = request;
    request.addEventListener('release', () => {
      if (lock === request) lock = undefined;
    });
  } catch {
    /* Il risparmio energetico può impedire il blocco dello schermo. */
  }
}

// I sensori possono consegnare insieme eventi acquisiti in momenti diversi.
// Usa lo stesso orologio monotono anche se l'evento riporta il tempo Unix.
function onMotion(event) {
  const a = event.acceleration,
    g = event.accelerationIncludingGravity;
  if (!a || !g || !session) return;
  const now = clock();
  const stamp = event.timeStamp > 1e12 ? event.timeStamp - performance.timeOrigin : event.timeStamp;
  const t = stamp > 0 && stamp / 1000 <= now + 0.01 ? stamp / 1000 : now;
  if (now - t > 1) return;
  if (!detector.feed(t, [a.x, a.y, a.z], [g.x, g.y, g.z])) return;
  if (lastSample && t > lastSample) {
    const dt = t - lastSample;
    fps = dt > 0.5 ? undefined : 1 / (0.92 * (fps ? 1 / fps : dt) + 0.08 * dt);
  }
  lastMotion = lastSample = t;
  schedule();
}

function onGps({ coords, timestamp }) {
  const t = clock();
  // Un unico riferimento temporale evita che il tempo di consegna o
  // l'arrotondamento di Date.now() spostino la correzione fra due campioni.
  const epoch = performance.timeOrigin + t * 1000;
  const wall = Date.now();
  // Su alcuni telefoni il contatore monotono si ferma a schermo spento.
  const age = ((Math.abs(epoch - wall) < 100 ? epoch : wall) - timestamp) / 1000;
  if (!Number.isFinite(age) || age < -0.1) return;
  lag = Math.max(0, age);
  accuracy = coords.accuracy;
  if (detector.gps(t, t - lag, coords.speed, accuracy)) lastFix = t - lag;
  schedule();
}

// I numeri seguono l'ultimo campione, i pallini ogni fotogramma del display.
function schedule() {
  dirty = true;
  if (frame === undefined && !document.hidden) frame = requestAnimationFrame(paint);
}

function paint(time) {
  frame = undefined;
  if (!session || document.hidden) return;
  if (dirty) {
    dirty = false;
    update();
  }
  if (cues.hidden || !cueData || clock() - lastMotion > 0.35) {
    lastFrame = undefined;
    return;
  }
  drawCues(time);
  if (cueData.state !== 'stop' || Math.abs(motion.side) > 0.001)
    frame = requestAnimationFrame(paint);
}

function update() {
  const t = clock();
  const data = detector.read(t);
  const stale = t - lastMotion > 1.5;
  showPhase(stale ? 'lost' : data.phase);
  if ($('diagnostics').open) {
    const hz = fps && !stale ? Math.round(fps) + ' Hz' : '—';
    const age =
      lastFix === undefined
        ? 'non disponibile'
        : (t - lastFix).toFixed(1).replace('.', ',') + ' s fa';
    const delay = lag === undefined ? '—' : Math.round(lag * 1000) + ' ms';
    const location = Number.isFinite(accuracy) ? Math.round(accuracy) + ' m' : '—';
    const speed =
      data.speed === null ? '—' : (data.speed * 3.6).toFixed(1).replace('.', ',') + ' km/h';
    text(
      'stats',
      'Movimento ' +
        hz +
        (speedEnabled()
          ? '\nVelocità stimata ' +
            speed +
            '\nUltima velocità valida ' +
            age +
            '\nRitardo GPS ' +
            delay +
            '\nPrecisione posizione ' +
            location
          : ' · GPS disattivato'),
    );
  }
  if (phase !== 'live') return;
  reading(data);
  let message = '';
  if (data.tilted) message = 'Inclinazione cambiata. Ricalibra a veicolo fermo.';
  else if (!speedEnabled()) message = 'Solo movimento. La sosta richiede il GPS.';
  else if (gpsDenied)
    message = 'Posizione non disponibile. Consenti la posizione per vedere la velocità.';
  else if (data.gps === 'missing') message = 'Attendo una velocità GPS valida.';
  else if (data.gps === 'estimate') message = 'GPS debole. La velocità è stimata.';

  text('msg', message);
}

async function start() {
  $('go').disabled = true;
  try {
    if (!window.isSecureContext || !window.DeviceMotionEvent) {
      text('msg', 'Apri la pagina sul telefono in HTTPS con un browser che supporta i sensori.');
      return;
    }
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      const result = await DeviceMotionEvent.requestPermission();
      if (result !== 'granted') {
        text('msg', 'Permesso negato. Consenti Movimento e orientamento nel browser.');
        return;
      }
    }
    // Ignora gli eventi di una sessione già terminata.
    const current = {};
    session = current;
    calibrate();
    window.addEventListener('devicemotion', onMotion);
    gpsDenied = !navigator.geolocation;
    if (speedEnabled() && !gpsDenied) {
      try {
        geoId = navigator.geolocation.watchPosition(
          (position) => {
            if (session === current) onGps(position);
          },
          (error) => {
            if (session === current && error.code === 1) gpsDenied = true;
          },
          { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
        );
      } catch {
        gpsDenied = true;
      }
    }
    timer = setInterval(schedule, 250);
    keepAwake();
  } catch {
    stop();
    text('msg', 'Impossibile avviare i sensori. Controlla i permessi del browser.');
  } finally {
    $('go').disabled = false;
  }
}
function stop() {
  session = undefined;
  clearInterval(timer);
  cancelAnimationFrame(frame);
  frame = undefined;
  window.removeEventListener('devicemotion', onMotion);
  if (geoId !== undefined) navigator.geolocation.clearWatch(geoId);
  geoId = undefined;
  lock?.release().catch(() => {});
  lock = detector = undefined;
  if ($('diagnostics').open) $('diagnostics').close();
  showPhase('idle');
}

$('info').onclick = () => $('diagnostics').showModal();
$('dots').onchange = schedule;
$('go').onclick = start;
$('stop').onclick = stop;
$('recal').onclick = calibrate;
$('flip').onclick = () => {
  detector.flip();
  schedule();
};
document.addEventListener('visibilitychange', () => {
  lastFrame = undefined;
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = undefined;
  }
  if (!document.hidden && session) {
    keepAwake();
    schedule();
  }
});
window.addEventListener('pagehide', stop);
showPhase('idle');
