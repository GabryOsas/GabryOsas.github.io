import { createDetector } from './detector.mjs';

const $ = (id) => document.getElementById(id);
const clock = () => performance.now() / 1000;
const labels = { stop: 'FERMO', acc: 'ACCELERANDO', dec: 'FRENANDO', const: 'COSTANTE' };
const colors = { acc: '#178a47', dec: '#c9302c', const: '#2b3a55' };
const format = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const intro = $('sub').textContent;
const speedEnabled = () => $('gps').checked;
let detector, timer, geoId, lock, lastMotion, gpsDenied;
let nextPaint = 0,
  frame,
  lastSample,
  fps,
  lag,
  accuracy,
  lastFix;
let session, phase;

function text(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
function screen(state) {
  if (document.documentElement.dataset.s === state) return;
  document.documentElement.dataset.s = state;
  document.querySelector('meta[name="theme-color"]').content = colors[state] ?? '#1c1c1e';
}

function showPhase(key) {
  if (phase === key) return;
  phase = key;
  const live = key === 'live',
    idle = key === 'idle';
  const lines = {
    idle: ['', 'Accelero o no?', intro],
    rest: ['Passo 1 di 2', 'Tieni fermo il telefono', 'Ci vuole un secondo a veicolo fermo.'],
    launch: [
      'Passo 2 di 2',
      'Attendo la partenza',
      'Alla prima accelerazione rileverò la direzione di marcia.',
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
  $('tools').hidden = $('diagnostics').hidden = $('thrBox').hidden = idle;
  $('flip').disabled = !live;
  $('go').hidden = $('gpsOption').hidden = !idle;
  if (!live) screen('idle');
}

function calibrate() {
  detector = createDetector(Number($('thr').value));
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
  const age = (Date.now() - timestamp) / 1000;
  if (!Number.isFinite(age)) return;
  lag = Math.max(0, age);
  accuracy = coords.accuracy;
  if (detector.gps(t, t - lag, coords.speed, accuracy)) lastFix = t - lag;
  schedule();
}

// Il calcolo segue i sensori. La grafica aggiorna solo il fotogramma utile.
function schedule() {
  if (frame !== undefined || document.hidden || clock() < nextPaint) return;
  frame = requestAnimationFrame(() => {
    frame = undefined;
    if (session) update();
  });
}

function update() {
  const t = clock();
  nextPaint = t + 1 / 40;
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
    text(
      'stats',
      'Movimento ' +
        hz +
        (speedEnabled()
          ? ' · Ultima velocità valida ' +
            age +
            ' · Ritardo GPS ' +
            delay +
            ' · Precisione posizione ' +
            location
          : ' · GPS disattivato'),
    );
  }
  if (phase !== 'live') return;
  screen(data.state);
  text('label', labels[data.state]);
  text(
    'kmh',
    data.speed === null ? '—' : (data.gps === 'estimate' ? '≈' : '') + Math.round(data.speed * 3.6),
  );
  text('acceleration', format.format(data.a));
  const size = Math.max(-1, Math.min(1, data.a / 4));
  $('gp').style.transform = 'scaleX(' + Math.max(0, size).toFixed(3) + ')';
  $('gn').style.transform = 'scaleX(' + Math.max(0, -size).toFixed(3) + ')';

  let message = '';
  if (data.tilted) message = 'Inclinazione cambiata. Ricalibra a veicolo fermo.';
  else if (!speedEnabled()) message = 'Solo movimento. La sosta richiede il GPS.';
  else if (gpsDenied)
    message = 'Posizione non disponibile. Consenti la posizione per vedere la velocità.';
  else if (data.gps === 'missing') message = 'Attendo una velocità GPS valida.';
  else if (data.gps === 'estimate') message = 'GPS debole. La velocità è stimata.';
  else message = 'Colori al contrario? Premi Inverti.';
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
  $('diagnostics').open = false;
  showPhase('idle');
}

$('go').onclick = start;
$('stop').onclick = stop;
$('recal').onclick = calibrate;
$('flip').onclick = () => detector.flip();
$('thr').oninput = () => {
  const threshold = Number($('thr').value);
  text('thrOut', threshold.toFixed(2).replace('.', ','));
  detector?.setThreshold(threshold);
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && session) {
    keepAwake();
    schedule();
  }
});
window.addEventListener('pagehide', stop);
showPhase('idle');
