// Verifica dei sensori: osserva per qualche secondo e segnala anomalie di frequenza, taratura, rumore, deriva
// del giroscopio, ritardi e GPS.
import { norm } from './engine.mjs?v=4';

export const DURATION = 6;
const G = 9.80665;

const decimal = (v, digits = 2) =>
  v.toLocaleString('it-IT', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const percentile = (list, p) => {
  if (!list.length) return NaN;
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
};
const average = (list) => list.reduce((s, v) => s + v, 0) / list.length;

export function createCheckup() {
  const samples = [];
  const fixes = [];
  let backwards = 0,
    last;

  // delay: quanto tempo è passato fra la misura e la consegna dell'evento.
  function feed(t, sample, delay) {
    if (!Number.isFinite(t)) return;
    if (last !== undefined && t <= last) {
      backwards++;
      return;
    }
    last = t;
    samples.push({
      t,
      f: sample?.f ?? null,
      w: sample?.w ?? null,
      delay: Number.isFinite(delay) ? delay : null,
    });
  }

  function gps(fix) {
    fixes.push(fix);
  }

  function analyse({ gpsWanted = false, gpsDenied = false, duration = DURATION } = {}) {
    const rows = [];
    const add = (label, value, verdict, note) => rows.push({ label, value, verdict, note });
    const full = samples.filter((s) => s.f);
    if (full.length < 10) {
      add(
        'Accelerometro',
        'nessun dato',
        'bad',
        'Nessun evento di movimento: controlla il permesso Movimento e orientamento.',
      );
      return summary(rows);
    }

    // Frequenza e regolarità.
    const gaps = [];
    for (let i = 1; i < full.length; i++) gaps.push(full[i].t - full[i - 1].t);
    const median = percentile(gaps, 0.5);
    const hz = 1 / median;
    const jitter = percentile(gaps, 0.95) / median;
    const holes = gaps.filter((g) => g > 0.25).length;
    add(
      'Accelerometro',
      Math.round(hz) + ' Hz',
      hz < 15 ? 'bad' : hz < 30 || jitter > 2.5 || holes ? 'warn' : 'ok',
      hz < 15
        ? 'Troppo lento per riconoscere bene frenate e partenze.'
        : holes
          ? `${holes} interruzioni oltre un quarto di secondo: risparmio energetico attivo?`
          : hz < 30
            ? 'Un po’ lento: le reazioni saranno meno pronte.'
            : jitter > 2.5
              ? 'Campioni irregolari: chiudi le altre app pesanti.'
              : 'Regolare.',
    );

    // Il telefono è rimasto fermo? Altrimenti rumore e deriva non si misurano.
    const mean = [0, 1, 2].map((i) => average(full.map((s) => s.f[i])));
    const off = full.map((s) => norm(s.f.map((v, i) => v - mean[i])));
    const spins = full.filter((s) => s.w).map((s) => norm(s.w));
    const moved = percentile(off, 0.9) > 1 || (spins.length && percentile(spins, 0.9) > 0.35);
    const skip = 'Telefono mosso durante la prova: ripetila tenendolo fermo.';

    const g = norm(mean);
    const noise = Math.sqrt(average(off.map((v) => v * v)));
    if (moved) {
      add('Gravità', '—', 'na', skip);
      add('Rumore', '—', 'na', skip);
    } else {
      const wrong = Math.abs(g - G);
      add(
        'Gravità',
        decimal(g) + ' m/s²',
        wrong < 0.35 ? 'ok' : wrong < 0.8 ? 'warn' : 'bad',
        wrong < 0.35
          ? 'Taratura corretta.'
          : 'Lontana da 9,81: il sensore è starato, le accelerazioni saranno meno precise.',
      );
      add(
        'Rumore',
        decimal(noise) + ' m/s²',
        noise < 0.12 ? 'ok' : noise < 0.3 ? 'warn' : 'bad',
        noise < 0.12
          ? 'Basso.'
          : 'Alto: vibrazioni del supporto o sensore rumoroso. Le spinte leggere si vedranno meno.',
      );
    }

    // Giroscopio: da fermo dovrebbe segnare quasi zero.
    const rotating = full.filter((s) => s.w);
    if (rotating.length < full.length / 2)
      add(
        'Giroscopio',
        'assente',
        'warn',
        'Senza giroscopio curve e retromarcia sono molto meno affidabili.',
      );
    else if (moved) add('Giroscopio', 'presente', 'na', skip);
    else {
      const drift = norm([0, 1, 2].map((i) => average(rotating.map((s) => s.w[i]))));
      const degrees = (drift * 180) / Math.PI;
      add(
        'Giroscopio',
        'deriva ' + decimal(degrees, 1) + ' °/s',
        degrees < 1 ? 'ok' : degrees < 3 ? 'warn' : 'bad',
        degrees < 1
          ? 'Stabile.'
          : 'Deriva elevata: le curve verranno riconosciute con meno sicurezza.',
      );
    }

    // Tempi: eventi in ordine e consegnati presto.
    const delays = full.map((s) => s.delay).filter((d) => d !== null);
    const late = delays.length ? percentile(delays, 0.9) * 1000 : null;
    add(
      'Tempi dei sensori',
      late === null ? '—' : Math.round(late) + ' ms',
      backwards ? 'warn' : late === null || late < 80 ? 'ok' : late < 250 ? 'warn' : 'bad',
      backwards
        ? `${backwards} eventi fuori ordine scartati.`
        : late === null || late < 80
          ? 'Gli eventi arrivano in tempo.'
          : 'Gli eventi arrivano in ritardo: il telefono è sotto sforzo.',
    );

    if (gpsWanted) {
      const valid = fixes.filter((f) => Number.isFinite(f.accuracy));
      if (gpsDenied) add('GPS', 'negato', 'bad', 'Consenti la posizione per vedere la velocità.');
      else if (!valid.length)
        add(
          'GPS',
          'nessun fix',
          'warn',
          `Nessuna posizione in ${duration} secondi: all’aperto arriva più in fretta.`,
        );
      else {
        const accuracy = Math.min(...valid.map((f) => f.accuracy));
        const speeds = valid.filter((f) => Number.isFinite(f.speed) && f.speed >= 0).length;
        const lag = percentile(valid.map((f) => f.lag).filter(Number.isFinite), 0.5);
        const precise = accuracy <= 20;
        add(
          'GPS',
          '±' + Math.round(accuracy) + ' m',
          !precise || !speeds ? 'warn' : 'ok',
          !speeds
            ? 'Il browser non fornisce la velocità da fermo: la sosta la riconoscono i sensori.'
            : !precise
              ? 'Posizione ancora imprecisa: all’aperto migliora in qualche secondo.'
              : Number.isFinite(lag)
                ? 'Velocità disponibile, ritardo ' + decimal(lag, 1) + ' s.'
                : 'Velocità disponibile.',
        );
      }
    }

    return summary(rows);
  }

  return { feed, gps, analyse, count: () => samples.length };
}

function summary(rows) {
  const bad = rows.some((r) => r.verdict === 'bad');
  const warn = rows.some((r) => r.verdict === 'warn');
  return {
    rows,
    verdict: bad ? 'bad' : warn ? 'warn' : 'ok',
    title: bad ? 'Qualcosa non va' : warn ? 'Funziona, con qualche limite' : 'Sensori a posto',
  };
}
