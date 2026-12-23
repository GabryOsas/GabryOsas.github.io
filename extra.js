/* Three extras for the page: the path drawn as Cassiopeia, the notebook of what crosses the sky,
   and a small neural network. The last two open on the stage of demos.js. */
(() => {
  const en = () => document.documentElement.lang === "en";
  const L = (it, eng) => (en() ? eng : it);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 901px)");

  /* ---------- the path drawn as Cassiopeia: five stars, five steps ---------- */

  const NS = "http://www.w3.org/2000/svg";
  const make = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const panel = document.getElementById("panel-path"), list = panel.querySelector(".list"), steps = [...list.children];
  // Caph, Schedar, Gamma, Ruchbah, Segin: how far each one sits from the middle line of the W, and its real brightness
  const CAS = [[1, 2.28, "#fff6e6"], [0, 2.24, "#ffd8ae"], [.83, 2.15, "#dfe9ff"], [.38, 2.68, "#f2f5ff"], [.88, 3.35, "#dbe6ff"]];
  const svg = make("svg", { class: "cas", "aria-hidden": "true" });
  svg.innerHTML = '<defs>' + CAS.map(([, , c], i) => `<radialGradient id="cg${i}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".3" stop-color="${c}" stop-opacity=".2"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("") + "</defs>";
  const lines = CAS.slice(1).map(() => svg.appendChild(make("line", { class: "cas-line" })));
  const stars = CAS.map(([, m, c], i) => {
    const g = svg.appendChild(make("g", { class: "cas-star" })), r = 4.9 - m * .85;
    g.append(make("circle", { r: r * 5.5, fill: `url(#cg${i})` }), make("circle", { r, fill: "#fff" }));
    return g;
  });
  list.append(svg);
  const says = panel.appendChild(document.createElement("p"));
  says.className = "cas-note";

  function place() {
    if (panel.hidden) return;
    const top = list.getBoundingClientRect().top, room = parseFloat(getComputedStyle(list).paddingLeft) - 28;
    svg.setAttribute("height", list.offsetHeight); svg.setAttribute("width", room + 28);
    const p = steps.map((li, i) => { const b = li.querySelector("h3").getBoundingClientRect(); return [8 + CAS[i][0] * room, b.top - top + Math.min(b.height, 26) / 2]; });
    p.forEach(([x, y], i) => { stars[i].style.transform = `translate(${x}px, ${y}px)`; });
    lines.forEach((l, i) => {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1], d = Math.hypot(x1 - x0, y1 - y0), g = 11 / d;
      l.setAttribute("x1", x0 + (x1 - x0) * g); l.setAttribute("y1", y0 + (y1 - y0) * g);
      l.setAttribute("x2", x1 - (x1 - x0) * g); l.setAttribute("y2", y1 - (y1 - y0) * g);
      l.style.strokeDasharray = d - 22;
    });
  }
  function draw() {
    place();
    if (still.matches || panel.hidden) return;
    stars.forEach((s, i) => s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: i * 260, fill: "backwards" }));
    lines.forEach((l, i) => l.animate([{ strokeDashoffset: l.style.strokeDasharray }, { strokeDashoffset: 0 }], { duration: 420, delay: 240 + i * 260, easing: "ease-in-out", fill: "backwards" }));
  }
  steps.forEach((li, i) => {
    li.addEventListener("pointerenter", () => stars[i].classList.add("lit"));
    li.addEventListener("pointerleave", () => stars[i].classList.remove("lit"));
  });
  new MutationObserver(draw).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  new ResizeObserver(place).observe(list);
  document.fonts?.ready.then(place);

  /* ---------- the notebook of what has crossed the sky ---------- */

  const SIGHTS = {
    cometa: ["Cometa", "Ghiaccio e polvere che il Sole fa evaporare. La coda punta sempre dalla parte opposta al Sole.", "Comet", "Ice and dust boiled off by the Sun. The tail always points away from it."],
    andromeda: ["Andromeda", "La grande galassia più vicina alla nostra. La sua luce è partita circa 2,5 milioni di anni fa.", "Andromeda", "The nearest large galaxy to ours. Its light left about 2.5 million years ago."],
    aurora: ["Aurora", "Particelle cariche che colpiscono l'alta atmosfera. Il verde viene dall'ossigeno, a oltre 100 km di quota.", "Aurora", "Charged particles hitting the upper atmosphere. The green comes from oxygen, over 100 km up."],
    supernova: ["Supernova", "Una stella che esplode. Quello che resta è una nebulosa che si allarga per migliaia di anni.", "Supernova", "A star exploding. What remains is a nebula that keeps growing for thousands of years."],
    pioggia: ["Pioggia di meteore", "La Terra attraversa la polvere lasciata da una cometa: le scie sembrano partire tutte dallo stesso punto.", "Meteor shower", "The Earth crosses the dust left by a comet: every trail seems to start from the same point."],
    costellazione: ["Costellazione", "Stelle vicine solo viste da qui: in realtà possono essere lontanissime tra loro.", "Constellation", "Stars that are close only as seen from here: they can be very far from each other."],
    satellite: ["Satellite", "Lo vedi perché riflette il Sole. Si spegne quando entra nell'ombra della Terra.", "Satellite", "You see it because it reflects the Sun. It goes out as it enters the Earth's shadow."],
    starlink: ["Treno di satelliti", "Appena lanciati, viaggiano ancora in fila prima di separarsi.", "Satellite train", "Just launched, still travelling in single file before they spread out."],
  };
  const KEYS = Object.keys(SIGHTS);
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem("sights") || "[]").filter(k => SIGHTS[k]); } catch {}
  const open = document.getElementById("notebook"), book = new Set();
  function count() {
    open.textContent = L(`Taccuino del cielo: ${seen.length} di ${KEYS.length}`, `Sky notebook: ${seen.length} of ${KEYS.length}`);
    book.forEach(f => f());
  }
  let nowSeeing = null;
  document.addEventListener("sight", e => {
    nowSeeing = e.detail;
    if (!seen.includes(e.detail)) { seen.push(e.detail); try { localStorage.setItem("sights", JSON.stringify(seen)); } catch {} }
    count();
  });
  document.addEventListener("sightend", () => { nowSeeing = null; count(); });

  function cielo(root) {
    root.innerHTML = '<ul class="tk"></ul>';
    const ul = root.firstChild;
    let full = "";
    function fill() {
      ul.replaceChildren(...KEYS.map(k => {
        const li = document.createElement("li"), h = document.createElement("h3"), p = document.createElement("p");
        const [a, b, c, d] = SIGHTS[k], ok = seen.includes(k);
        li.className = ok ? "ok" : "";
        h.textContent = ok ? L(a, c) : L("Non ancora visto", "Not seen yet");
        p.textContent = full === k ? L("Adesso non c'è abbastanza cielo libero: riprova con la finestra più grande.", "There isn't enough empty sky right now: try a larger window.") : ok ? L(b, d) : "";
        li.append(h);
        if (nowSeeing === k) li.append(Object.assign(document.createElement("span"), { textContent: L("in cielo adesso", "in the sky now") }));
        else if (ok) {
          const again = Object.assign(document.createElement("button"), { type: "button", textContent: L("Rivedi", "See again") });
          again.addEventListener("click", () => {
            full = window.sky?.show(k) ? "" : k;
            if (!full && !wide.matches) document.querySelector(".stage-close").click();
            fill();
          });
          li.append(again);
        }
        if (p.textContent) li.append(p);
        return li;
      }));
    }
    return { fluid: true, noteText: () => L("Ogni tanto nel cielo di questa pagina passa qualcosa. Quello che vedi finisce qui.", "Now and then something crosses the sky of this page. Whatever you see ends up here."),
      start() { book.add(fill); fill(); }, stop() { book.delete(fill); full = ""; }, relabel: fill };
  }

  /* ---------- the neural network that reads the digit you draw ----------
     28 x 28 pixels, two small convolutions, 32 neurons, 10 answers. Trained by tools/rete.py;
     the weights are whole numbers from -127 to 127 in assets/rete.json. */

  let brain = null;
  const load = () => brain ||= fetch("assets/rete.json").then(r => r.json()).then(j => {
    const net = {};
    for (const k in j) net[k] = { w: Float32Array.from(Int8Array.from(atob(j[k].w), c => c.charCodeAt(0)), v => v * j[k].s), b: j[k].b };
    return net;
  });

  function conv(x, inN, size, { w, b }, k, pad) {                      // stride 2, then only what is above zero
    const outN = b.length, n = size / 2, y = new Float32Array(outN * n * n);
    for (let o = 0; o < outN; o++) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      let s = b[o];
      for (let i = 0; i < inN; i++) for (let a = 0; a < k; a++) {
        const yy = r * 2 + a - pad; if (yy < 0 || yy >= size) continue;
        for (let d = 0; d < k; d++) {
          const xx = c * 2 + d - pad; if (xx < 0 || xx >= size) continue;
          s += w[((o * inN + i) * k + a) * k + d] * x[(i * size + yy) * size + xx];
        }
      }
      if (s > 0) y[(o * n + r) * n + c] = s;
    }
    return y;
  }
  function run(net, x) {
    const maps = conv(conv(x, 1, 28, net.c1, 5, 2), 12, 14, net.c2, 3, 1), N = net.h.b.length;
    const h = Float32Array.from(net.h.b, (b, i) => { let s = b; for (let j = 0; j < 1176; j++) s += net.h.w[i * 1176 + j] * maps[j]; return Math.max(0, s); });
    const z = net.o.b.map((b, o) => { let s = b; for (let i = 0; i < N; i++) s += net.o.w[o * N + i] * h[i]; return s; });
    return { maps, h, z };
  }

  function rete(root) {
    root.innerHTML = `<div class="nn"><canvas></canvas><p class="nn-says" aria-live="polite"></p><button type="button" class="nn-clear"></button></div>`;
    const cv = root.querySelector("canvas"), g = cv.getContext("2d"), says = root.querySelector(".nn-says"), clear = root.querySelector(".nn-clear");
    const Q = 112, big = Object.assign(document.createElement("canvas"), { width: Q, height: Q }).getContext("2d", { willReadFrequently: true });
    const N = 32, NEXT = 1300, SETTLE = 350;                            // ms: a stroke after NEXT starts a new digit
    let W = 0, H = 0, P = 0, top = 0, net = null, strokes = [], gone = [], goneAt = 0, pen = null, lifted = 0, dirty = false, said = false;
    let h = new Float32Array(N), out = new Float32Array(10), showH = new Float32Array(N), showO = new Float32Array(10), best = -1, wires = [];

    function size() {
      const w = root.clientWidth; if (!w || w === W) return;
      const k = W ? w / W : 1; for (const s of strokes) for (const p of s) { p[0] *= k; p[1] *= k; }
      W = w; P = Math.round(w * .56); H = P + 24; top = 12;
      const d = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * d; cv.height = H * d; cv.style.height = H + "px"; g.setTransform(d, 0, 0, d, 0, 0);
      dirty = true;
    }
    const hid = i => [W * .7 + (i % 2) * W * .07, 8 + (i + .5) * (H - 16) / N], res = i => [W - 24, 14 + i * (H - 28) / 9];

    // The drawing is brought to the shape of the training digits: longest side 20 px, same pen, centred on its weight.
    function look() {
      const all = strokes.flat();
      if (!all.length) return null;
      const xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const side = Math.max(x1 - x0, y1 - y0); if (side < P * .08) return null;
      const k = 20 / side, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      big.setTransform(1, 0, 0, 1, 0, 0); big.clearRect(0, 0, Q, Q);
      big.setTransform(4 * k, 0, 0, 4 * k, 56 - cx * 4 * k, 56 - cy * 4 * k);
      big.lineWidth = 2.5 / k; big.lineCap = big.lineJoin = "round"; big.strokeStyle = "#fff";
      for (const s of strokes) trace(big, s, 0);
      const px = big.getImageData(0, 0, Q, Q).data, m = new Float32Array(784);
      for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) m[(y >> 2) * 28 + (x >> 2)] += px[(y * Q + x) * 4 + 3] / 4080;
      let t = 0, mx = 0, my = 0;
      m.forEach((v, i) => { t += v; mx += v * (i % 28 + .5); my += v * ((i / 28 | 0) + .5); });
      const dx = Math.round(14 - mx / t), dy = Math.round(14 - my / t), x = new Float32Array(784);
      m.forEach((v, i) => { const a = i % 28 + dx, b = (i / 28 | 0) + dy; if (v && a >= 0 && a < 28 && b >= 0 && b < 28) x[b * 28 + a] = v; });
      return { x, spot: j => [((j % 7 + .5) * 4 - 14 - dx) / k + cx, (((j / 7 | 0) + .5) * 4 - 14 - dy) / k + cy] };
    }
    function think() {
      dirty = false;
      const seen = net && look(); wires = [];
      if (!seen) { h = new Float32Array(N); out = new Float32Array(10); best = -1; return; }
      const r = run(net, seen.x), m = Math.max(...r.z), e = r.z.map(v => Math.exp(v - m)), sum = e.reduce((a, b) => a + b);
      h = r.h; out = Float32Array.from(e, v => v / sum); best = out.indexOf(Math.max(...out));
      for (let i = 0; i < N; i++) if (h[i] > 0) for (let j = 0; j < 49; j++) {      // how much each patch of the drawing lights each neuron
        let c = 0; for (let f = 0; f < 24; f++) c += net.h.w[i * 1176 + f * 49 + j] * r.maps[f * 49 + j];
        if (c > 0) wires.push([c, seen.spot(j), i]);
      }
      wires.sort((a, b) => b[0] - a[0]); wires.length = Math.min(wires.length, 80);
      const w = wires[0]?.[0] || 1; wires.forEach(a => { a[0] /= w; });
    }
    function words() {
      clear.textContent = L("Cancella", "Clear"); clear.disabled = !strokes.length;
      const un = n => (n === 0 ? "uno 0" : `un ${n}`), a = n => (n === 8 ? "an 8" : `a ${n}`);
      if (!strokes.length) says.textContent = L("Disegna una cifra da 0 a 9 nel riquadro.", "Draw a digit from 0 to 9 in the box.");
      else if (!said) says.textContent = "\u00a0";
      else if (best < 0) says.textContent = L("Troppo piccola: disegnala più grande.", "Too small: draw it bigger.");
      else {
        const p = Math.min(99, Math.round(out[best] * 100)), two = out.indexOf(Math.max(...out.filter((_, i) => i !== best)));
        says.textContent = p >= 60 ? L(`È ${un(best)}, sicura ${p >= 80 && p < 90 ? "all'" : "al "}${p}%.`, `It's ${a(best)}, ${p}% sure.`) : L(`Non sono sicura: ${un(best)} o ${un(two)}?`, `Not sure: ${a(best)} or ${a(two)}?`);
      }
    }
    function trace(c, s, y) {                                             // through the midpoints: a shaky hand looks smooth
      c.beginPath(); c.moveTo(s[0][0], s[0][1] + y);
      if (s.length < 3) c.lineTo(s.at(-1)[0] + .01, s.at(-1)[1] + y);
      else { for (let i = 1; i < s.length - 1; i++) c.quadraticCurveTo(s[i][0], s[i][1] + y, (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2 + y); c.lineTo(s.at(-1)[0], s.at(-1)[1] + y); }
      c.stroke();
    }
    function star(X, Y, v, r, label) {
      if (v > .03) { const q = g.createRadialGradient(X, Y, 0, X, Y, r * 5.5); q.addColorStop(0, `rgba(223,233,255,${.55 * v})`); q.addColorStop(1, "rgba(223,233,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(X, Y, r * 5.5, 0, 7); g.fill(); }
      g.fillStyle = `rgba(255,255,255,${.35 + .65 * v})`; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
      if (label !== undefined) { g.font = `${v > .5 ? 600 : 400} 16px "Schibsted Grotesk", sans-serif`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText(label, X + 12, Y + 1); }
    }
    function frame(dt, ts) {
      if (root.clientWidth !== W) size();
      if (dirty) think();
      if (!said && !pen && strokes.length && performance.now() - lifted > SETTLE) { said = true; words(); }   // answers once the hand has stopped
      const f = still.matches ? 1 : 1 - Math.exp(-dt * 10), most = Math.max(.5, ...h);
      for (let i = 0; i < N; i++) showH[i] += (h[i] / most - showH[i]) * f;
      for (let i = 0; i < 10; i++) showO[i] += (out[i] - showO[i]) * f;
      g.clearRect(0, 0, W, H);
      g.fillStyle = "rgba(7,10,18,.6)"; g.strokeStyle = "rgba(172,180,196,.55)"; g.lineWidth = 1;
      g.beginPath(); g.roundRect(.5, top + .5, P - 1, P - 1, 10); g.fill(); g.stroke();
      const line = (a, b, al) => { if (al < .02) return; g.strokeStyle = `rgba(185,200,238,${al.toFixed(3)})`; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
      for (const [c, [a, b], i] of wires) line([a, b + top], hid(i), .5 * c * showH[i]);
      if (net) for (let o = 0; o < 10; o++) if (showO[o] > .04) for (let i = 0; i < N; i++) { const c = net.o.w[o * N + i] * showH[i]; if (c > .1) line(hid(i), res(o), Math.min(.85, c) * showO[o]); }
      g.strokeStyle = "#fff"; g.lineWidth = P * .055; g.lineCap = g.lineJoin = "round";
      const left = 1 - (performance.now() - goneAt) / 260;
      if (left > 0 && !still.matches) { g.globalAlpha = left; for (const s of gone) trace(g, s, top); g.globalAlpha = 1; }
      for (const s of strokes) trace(g, s, top);
      for (let i = 0; i < N; i++) star(...hid(i), showH[i], 1.1 + showH[i] * 1.7);
      for (let i = 0; i < 10; i++) star(...res(i), showO[i], 1.3 + showO[i] * 2, i);
    }
    function wipe() { gone = strokes; goneAt = performance.now(); strokes = []; said = false; dirty = true; }
    const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top - top]; };
    const inside = ([a, b]) => a >= 0 && a <= P && b >= 0 && b <= P, keep = p => p.map(v => Math.min(P - 5, Math.max(5, v)));
    cv.addEventListener("pointerdown", e => {
      const p = at(e); if (!inside(p) || e.button || pen) return;
      try { cv.setPointerCapture(e.pointerId); } catch {}
      if (strokes.length && performance.now() - lifted > NEXT) wipe();
      pen = [keep(p)]; strokes.push(pen); said = false; dirty = true; words(); e.preventDefault();
    });
    cv.addEventListener("pointermove", e => {
      cv.style.cursor = inside(at(e)) ? "crosshair" : "";
      if (!pen) return;
      const more = e.getCoalescedEvents?.() || [];
      for (const c of more.length ? more : [e]) { const p = keep(at(c)), q = pen.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) pen.push(p); }
      dirty = true;
    });
    for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { if (pen) { pen = null; lifted = performance.now(); } });
    cv.addEventListener("touchstart", e => { const b = cv.getBoundingClientRect(), q = e.touches[0]; if (inside([q.clientX - b.left, q.clientY - b.top - top])) e.preventDefault(); }, { passive: false });
    clear.addEventListener("click", () => { wipe(); words(); });
    load().then(n => { net = n; dirty = true; }, () => { brain = null; });
    words();
    return { fluid: true, noteText: () => L("Ogni punto è un neurone, ogni linea un collegamento che si accende. Ha imparato da 60.000 cifre scritte a mano e 40.000 tratti generati: su 10.000 cifre mai viste ne riconosce quasi 99 su 100. Il disegno resta nel tuo browser.", "Each dot is a neuron, each line a connection lighting up. It learned from 60,000 handwritten digits and 40,000 generated ones: it recognises almost 99 out of 100 digits it has never seen. Your drawing stays in your browser."),
      start() { size(); window.pageClock.add(frame); }, stop() { window.pageClock.remove(frame); pen = null; }, relabel: words };
  }

  window.EXTRA_DEMOS = { cielo, rete };
  window.EXTRA_NAMES = { cielo: () => L("Taccuino del cielo", "Sky notebook"), rete: () => L("Rete neurale", "Neural network") };

  /* ---------- words ---------- */

  function words() {
    says.textContent = L("La linea che unisce le tappe è Cassiopea.", "The line joining the steps is Cassiopeia.");
    count(); requestAnimationFrame(place);
  }
  document.addEventListener("langchange", words);
  words();
  if (still.matches) open.hidden = true;                                // no moving sky, nothing to note down
})();
