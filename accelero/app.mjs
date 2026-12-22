import { createEngine, readMotion } from './engine.mjs?v=4';
import { CueMotion } from './cues.mjs?v=4';
import { createCheckup, DURATION } from './checkup.mjs?v=4';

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
let engine, checkup, timer, geoId, lock, lastMotion, gpsDenied;
let frame, lastSample, fps, lag, accuracy, lastFix;
let session, phase, report;

// Gli ultimi minuti di dati grezzi, per capire una misura sbagliata. Restano
// nella pagina finché non si preme Salva, e non contengono la posizione.
const LOG = 40000;
let log = [];

function text(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
// I dispositivi Apple riportano le accelerazioni con il segno opposto.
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
  cues.hidden = !$('dots').checked || reduce.matches;
  cueData = data;
  const turn = data.turn;
  const side = turn > 0 ? 'right' : turn < 0 ? 'left' : '';
  if (cues.dataset.turn !== side) cues.dataset.turn = side;
  const moving =
    data.state !== 'stop' &&
    data.direction &&
    (data.speed === null || data.speed > 0.2);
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
    data.speed === null
      ? '—'
      : (data.gps === 'estimate' && data.state !== 'stop' ? '≈' : '') +
          Math.round(data.speed * 3.6),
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
    idle = key === 'idle',
    guided = key === 'check',
    done = key === 'report';
  const lines = {
    idle: ['', 'Accelero o no?', intro],
    rest: [
      'Preparazione',
      'Tieni fermo il telefono',
      'Ci vuole un secondo a veicolo fermo. Se sei già in marcia ne servono cinque.',
    ],
    lost: ['In pausa', 'Nessun dato dai sensori', 'Controlla i permessi dei sensori nel browser.'],
    live: ['In ascolto', '', ''],
    check: [
      'Verifica sensori',
      'Lascia il telefono fermo',
      `Bastano ${DURATION} secondi.`,
    ],
    report: [report?.heading ?? '', report?.title ?? '', report?.sub ?? ''],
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
  $('progress').hidden = !guided;
  $('report').hidden = !done;
  $('tools').hidden = idle || guided || done;
  $('after').hidden = !done;
  $('stop').hidden = idle;
  $('stop').textContent = guided ? 'Annulla' : done ? 'Chiudi' : 'Termina';
  $('stop').setAttribute(
    'aria-label',
    guided ? 'Annulla' : done ? 'Chiudi' : 'Termina misurazione',
  );
  $('info').style.visibility = guided || done ? 'hidden' : '';
  $('flip').disabled = !live;
  $('recal').disabled = key === 'rest';
  $('go').hidden = $('gpsOption').hidden = $('extras').hidden = !idle;
  if (!live) {
    cues.hidden = true;
    motion = new CueMotion();
    lastFrame = cueData = undefined;
    screen('idle');
  }
}

function progress(value) {
  $('bar').style.transform = 'scaleX(' + Math.max(0, Math.min(1, value)).toFixed(3) + ')';
}

function calibrate() {
  // Con il telefono disteso "avanti" è il lato alto di quello che si legge.
  const turned = ((screenAngle() || 0) * Math.PI) / 180;
  engine = createEngine({ top: [Math.sin(turned), Math.cos(turned), 0] });
  lastMotion = clock();
  lastSample = fps = lag = accuracy = lastFix = undefined;
  showPhase('rest');
}
const screenAngle = () => window.screen.orientation?.angle ?? window.orientation;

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
  if (!session) return;
  const now = clock();
  const stamp = event.timeStamp > 1e12 ? event.timeStamp - performance.timeOrigin : event.timeStamp;
  const t = stamp > 0 && stamp / 1000 <= now + 0.01 ? stamp / 1000 : now;
  const sample = readMotion(event, appleMotion);
  if (session.mode === 'check') {
    checkup.feed(t, sample, now - t);
    lastMotion = t;
    return;
  }
  if (!sample || now - t > 1) return;
  if (!engine.feed(t, sample.f, sample.w)) return;
  record(['m', t, ...sample.f, ...(sample.w ?? [])]);
  if (lastSample && t > lastSample) {
    const dt = t - lastSample;
    fps = dt > 0.5 ? undefined : 1 / (0.92 * (fps ? 1 / fps : dt) + 0.08 * dt);
  }
  lastMotion = lastSample = t;
  schedule();
}

function record(row) {
  log.push(row.map((x) => (typeof x === 'number' ? +x.toFixed(4) : x)));
  if (log.length > LOG * 1.1) log = log.slice(-LOG);
}

async function saveLog() {
  const data = JSON.stringify({ v: 1, phone: navigator.userAgent, rows: log });
  const file = new File([data], 'accelero.json', { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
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
  const speed = coords.speed ?? null;
  if (session.mode === 'check') checkup.gps({ t: t - lag, speed, accuracy: coords.accuracy, lag });
  else {
    const fix = { now: t, t: t - lag, speed, accuracy, heading: coords.heading ?? NaN };
    if (engine.gps(fix)) lastFix = t - lag;
    record(['g', t, t - lag, speed ?? -1, accuracy, coords.heading ?? -1]);
  }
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
  if (session?.mode !== 'drive') return;
  if (cues.hidden || !cueData || clock() - lastMotion > 0.35) {
    lastFrame = undefined;
    return;
  }
  drawCues(time);
  if (cueData.state !== 'stop' || Math.abs(motion.side) > 0.001)
    frame = requestAnimationFrame(paint);
}

const verdictWords = { ok: 'Ok', warn: 'Attenzione', bad: 'Problema', na: 'Non misurato' };
function showReport(result) {
  report = result;
  const list = $('report');
  list.replaceChildren(
    ...result.rows.map((row) => {
      const item = document.createElement('div');
      item.dataset.v = row.verdict;
      const name = document.createElement('dt');
      name.textContent = row.label;
      const value = document.createElement('dd');
      value.textContent = row.value;
      value.title = verdictWords[row.verdict];
      item.append(name, value);
      // Le righe in ordine restano sobrie: la spiegazione solo se serve.
      if (row.verdict !== 'ok') {
        const note = document.createElement('p');
        note.textContent = row.note;
        item.append(note);
      }
      return item;
    }),
  );
  phase = undefined;
  showPhase('report');
}

function checkUpdate(t) {
  const elapsed = t - session.started;
  progress(elapsed / DURATION);
  text('msg', t - lastMotion > 1.5 ? 'Nessun dato dai sensori finora.' : '');
  if (elapsed < DURATION) return;
  const result = checkup.analyse({ gpsWanted: session.gps, gpsDenied });
  finishSensors();
  showReport({
    heading: 'Verifica sensori',
    title: result.title,
    sub:
      result.verdict === 'ok'
        ? 'Accelerometro, giroscopio e tempi sono regolari.'
        : 'Le righe evidenziate spiegano cosa cambia nell’uso.',
    rows: result.rows,
  });
}

function update() {
  const t = clock();
  if (session.mode !== 'drive') {
    checkUpdate(t);
    return;
  }
  const data = engine.read(t);
  const stale = t - lastMotion > 1.5;
  showPhase(stale ? 'lost' : data.phase);
  if ($('diagnostics').open) {
    $('save').disabled = log.length < 200;
    const hz = fps && !stale ? Math.round(fps) + ' Hz' : '—';
    const age =
      lastFix === undefined
        ? 'non disponibile'
        : (t - lastFix).toFixed(1).replace('.', ',') + ' s fa';
    const delay = lag === undefined ? '—' : Math.round((lag + data.gpsLag) * 1000) + ' ms';
    const location = Number.isFinite(accuracy) ? Math.round(accuracy) + ' m' : '—';
    const speed =
      data.speed === null ? '—' : (data.speed * 3.6).toFixed(1).replace('.', ',') + ' km/h';
    const stopBy = { sensors: 'dai sensori', gps: 'dal GPS' }[data.stopBy];
    text(
      'stats',
      'Movimento ' +
        hz +
        (data.gyro ? ' · giroscopio attivo' : ' · senza giroscopio') +
        '\nTelefono girato di ' +
        Math.abs(Math.round((data.angle * 180) / Math.PI)) +
        '° rispetto alla marcia' +
        (stopBy ? '\nSosta riconosciuta ' + stopBy : '') +
        (speedEnabled()
          ? '\nVelocità stimata ' +
            speed +
            '\nUltima velocità valida ' +
            age +
            '\nRitardo GPS ' +
            delay +
            '\nPrecisione posizione ' +
            location
          : '\nGPS disattivato'),
    );
  }
  if (phase !== 'live') return;
  reading(data);
  let message = '';
  if (!speedEnabled()) message = 'Senza GPS: accelerazioni, soste e verso, niente velocità.';
  else if (gpsDenied)
    message = 'Posizione non disponibile. Consenti la posizione per vedere la velocità.';
  else if (data.gps === 'missing' && data.state !== 'stop')
    message = 'Attendo una velocità GPS valida.';
  else if (data.gps === 'estimate' && data.state !== 'stop')
    message = 'GPS debole. La velocità è stimata.';

  text('msg', message);
}

async function start(mode = 'drive') {
  const button = mode === 'drive' ? $('go') : $('check');
  button.disabled = true;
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
    const current = { mode, started: clock(), gps: speedEnabled() };
    session = current;
    lastMotion = clock();
    if (mode === 'drive') {
      log = [];
      calibrate();
    } else {
      checkup = createCheckup();
      showPhase('check');
      progress(0);
    }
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
    timer = setInterval(schedule, mode === 'drive' ? 250 : 100);
    keepAwake();
  } catch {
    stop();
    text('msg', 'Impossibile avviare i sensori. Controlla i permessi del browser.');
  } finally {
    button.disabled = false;
  }
}

// Chiude sensori e GPS lasciando visibile l'ultima schermata.
function finishSensors() {
  session = undefined;
  clearInterval(timer);
  cancelAnimationFrame(frame);
  frame = undefined;
  window.removeEventListener('devicemotion', onMotion);
  if (geoId !== undefined) navigator.geolocation.clearWatch(geoId);
  geoId = undefined;
  lock?.release().catch(() => {});
  lock = engine = checkup = undefined;
}

function stop() {
  finishSensors();
  report = undefined;
  if ($('diagnostics').open) $('diagnostics').close();
  showPhase('idle');
}

$('info').onclick = () => $('diagnostics').showModal();
$('dots').onchange = schedule;
$('go').onclick = () => start('drive');
$('check').onclick = () => start('check');
$('stop').onclick = stop;
$('recal').onclick = calibrate;
$('again').onclick = () => {
  stop();
  start('check');
};
$('next').onclick = stop;
$('save').onclick = saveLog;
$('flip').onclick = () => {
  engine.flip();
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
