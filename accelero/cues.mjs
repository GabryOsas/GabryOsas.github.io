// La posizione è una frazione dell'altezza della fascia laterale. Il tempo
// arriva dal display, indipendentemente dalla frequenza di GPS e sensori.
const clamp = (n) => Math.min(1, Math.max(0, n));
const response = (a, threshold) =>
  Math.sign(a) * Math.tanh(Math.max(0, Math.abs(a) - threshold) / 0.95);

export function flowRate({ speed, direction, a, state }) {
  if (state === 'stop') return 0;
  const thrust = response(a, 0.23);
  // Senza verso rappresentiamo solo la spinta misurata.
  if (!direction) return thrust * 0.38;
  // In marcia senza velocità GPS: passo moderato nel verso riconosciuto.
  if (speed === null) return direction * (0.2 + 0.13 * direction * thrust);
  const moving = clamp((speed - 0.12) / 0.65);
  const cruise = 0.22 + 0.23 * Math.tanh(speed / 16);
  // Una frenata rallenta lo scorrimento senza invertirlo.
  return direction * moving * (cruise + 0.13 * direction * thrust);
}

export class CueMotion {
  offset = 0;
  side = 0;
  rate = 0;

  advance(dt, data) {
    // Evita salti al rientro da una pausa o dopo un fotogramma molto lungo.
    dt = Math.min(0.05, Math.max(0, dt));
    const target = flowRate(data);
    const lateral = response(data.lateral, data.sideThreshold);
    this.side += (lateral - this.side) * (1 - Math.exp(-dt / 0.04));
    if (data.state === 'stop' || this.rate * target < 0) this.rate = 0;
    this.rate += (target - this.rate) * (1 - Math.exp(-dt / 0.045));
    this.offset = (1 + this.offset - this.rate * dt) % 1;
  }

  row(index, count) {
    const y = (this.offset + (index + 0.5) / count) % 1;
    // In curva la traiettoria si inclina verso il lato della svolta.
    const progress = this.rate < 0 ? y : 1 - y;
    const x = this.side * (0.32 + 0.68 * progress);
    const fade = clamp(Math.min(y, 1 - y) * 9);
    const intensity = Math.max(Math.abs(this.side), clamp(Math.abs(this.rate) * 3));
    return { x, y, opacity: fade * (0.32 + 0.5 * intensity) };
  }
}
