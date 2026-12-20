/* Small working versions of some projects. "Prova" opens one on a stage that takes the place of the
   left column (the whole screen on a phone). Each demo keeps the look of its own project, and anything
   that moves runs on the page clock from sky.js, so the sky and the demos draw in the same frames. */
(() => {
  const S = {
    it: {
      try: "Prova", close: "Chiudi",
      wNote: "Avvia la trasmissione sul PC, inquadra il QR con il telefono e premi play: il telefono suona l'audio del PC, arrivato via Wi-Fi dentro il browser, senza installare niente.",
      wSongK: "Sul PC", wSong: "Brano in riproduzione", wSongSub: "Altoparlanti del PC",
      wIdle: "Il PC sta suonando. Avvia la trasmissione e ogni telefono sulla stessa rete Wi-Fi potrà ascoltarlo.",
      wStart: "Avvia trasmissione", wStop: "Ferma", wLive: "In onda",
      wRoom: "Codice stanza", wLevel: "Livello audio", wNone: "Nessun telefono collegato", wPhone: "Telefono",
      wWait: "In attesa del PC", wScanHint: "Inquadra il QR sullo schermo del PC", wScan: "Inquadra",
      wConnecting: "Connessione…", wConnected: "Connesso", wTap: "Premi play per ascoltare", wPlaying: "Stai ascoltando il PC",
      wPlay: "Ascolta", wPause: "Pausa", wVol: "Volume",
      aNote: "Premi Inizia sul telefono, poi guida trascinando il cerchio accanto: in su accelera, in giù frena, ai lati sterza. Vanno bene anche le frecce della tastiera. Il colore dice cosa fa l'auto: verde accelera, rosso frena, blu va a velocità costante, grigio è ferma. I pallini ai lati scorrono con la marcia e si piegano in curva.",
      aTitle: "Accelero o no?", aSub: "Da passeggero, fissa il telefono al supporto. Premi Inizia a veicolo fermo e attendi 1 secondo.",
      aStart: "Inizia", aCalib: "Resta fermo", aCalibSub: "Misuro come è inclinato il telefono.", aEnd: "Termina", aRecal: "Ricalibra",
      aBrake: "Freno", aGas: "Gas", aPad: "Comandi: in su accelera, in giù frena, ai lati sterza",
      aStop: "Fermo", aAcc: "Accelerando", aDec: "Frenando", aConst: "Costante",
      aListen: "In ascolto", aFwd: "Avanti", aL: "← Sinistra", aR: "Destra →",
      tNote: "Sopra c'è la LIM, sotto la cartella sul telefono. Estrai i numeri, segnali sulla cartella se li hai e chiama la vincita: l'ambo sono 2 numeri usciti sulla stessa riga, il terno 3, e così via fino alla tombola.",
      tLim: "LIM", tPhone: "Telefono", tDraw: "Estrai", tFor: "Si gioca per", tPrima: "Prima",
      tCard: "Cartella 481207", tMarked: n => n === 1 ? "1 segnato" : `${n} segnati`,
      tClaim: p => `Ho fatto ${p}!`,
      tNotOut: n => `${[1, 8, 11].includes(n) || (n >= 80 && n <= 89) ? "L'" : "Il "}${n} non è ancora uscito.`,
      tWrong: (p, k) => k === 15 ? "Non ancora: per la tombola servono tutti e 15 i numeri." : `Non ancora: per ${{ ambo: "l'ambo", terno: "il terno", quaterna: "la quaterna", cinquina: "la cinquina" }[p]} servono ${k} numeri usciti sulla stessa riga.`,
      tWon: a => `Hai vinto ${a}`, tNext: "Continua", tAgain: "Nuova partita", tEnd: "Tombola! Partita finita.",
      uNote: "Si gioca in gruppo con un telefono solo. Passalo ai quattro giocatori: ognuno gira la sua carta e legge la sua parola. Uno ne ha una simile ma diversa: è l'Undercover. Poi ognuno descrive la sua parola e si vota chi eliminare.",
      uTable: n => `${n} al tavolo`, uRoles: "3 Civili · 1 Undercover", uPlay: "Gioca",
      uTurn: "Tocca a", uTapCard: "Tocca per girare", uFlip: "Gira la carta", uWordK: "La tua parola", uWordSub: "Non sai se gli altri hanno la stessa.",
      uPass: n => `Nascondi e passa a ${n}`, uHide: "Nascondi e votate", uHint: "Guardala da solo, poi nascondila.",
      uVoteK: "Si vota", uVoteH: "Chi è l'Undercover?", uVoteP: "Ognuno ha descritto la sua parola. Tocca chi eliminare.",
      uGot: "Preso! Vincono i Civili", uGotSub: (n, w) => `${n} aveva «${w}», gli altri no.`,
      uCiv: "Civile", uUnd: "Undercover", uMiss: "Era un Civile", uMissSub: (n, w) => `L'Undercover era ${n}, con «${w}».`, uAgain: "Rigioca",
    },
    en: {
      try: "Try it", close: "Close",
      wNote: "Start broadcasting on the PC, scan the QR code with the phone and press play: the phone plays the PC's audio, sent over Wi-Fi straight into the browser, with nothing to install.",
      wSongK: "On the PC", wSong: "Track playing", wSongSub: "PC speakers",
      wIdle: "The PC is playing music. Start broadcasting and any phone on the same Wi-Fi can listen to it.",
      wStart: "Start broadcast", wStop: "Stop", wLive: "Live",
      wRoom: "Room code", wLevel: "Audio level", wNone: "No phone connected", wPhone: "Phone",
      wWait: "Waiting for the PC", wScanHint: "Scan the QR code on the PC screen", wScan: "Scan",
      wConnecting: "Connecting…", wConnected: "Connected", wTap: "Press play to listen", wPlaying: "Listening to the PC",
      wPlay: "Listen", wPause: "Pause", wVol: "Volume",
      aNote: "Press Start on the phone, then drive by dragging the circle next to it: up accelerates, down brakes, sideways steers. The arrow keys work too. The colour tells you what the car is doing: green is accelerating, red is braking, blue is a steady speed, grey is stopped. The dots on the sides flow with the motion and lean into turns.",
      aTitle: "Accelero o no?", aSub: "As a passenger, mount the phone in its holder. Press Start while the vehicle is still and wait 1 second.",
      aStart: "Start", aCalib: "Stay still", aCalibSub: "Measuring how the phone is tilted.", aEnd: "End", aRecal: "Recalibrate",
      aBrake: "Brake", aGas: "Gas", aPad: "Controls: up accelerates, down brakes, sideways steers",
      aStop: "Stopped", aAcc: "Accelerating", aDec: "Braking", aConst: "Steady",
      aListen: "Listening", aFwd: "Forward", aL: "← Left", aR: "Right →",
      tNote: "The classroom whiteboard is on top, the phone card below. Draw numbers, mark them on the card if you have them and call your win: ambo is 2 drawn numbers in the same row, terno 3, and so on up to tombola.",
      tLim: "Whiteboard", tPhone: "Phone", tDraw: "Draw", tFor: "Playing for", tPrima: "Before",
      tCard: "Card 481207", tMarked: n => `${n} marked`,
      tClaim: p => `I've got ${p}!`,
      tNotOut: n => `${n} hasn't been drawn yet.`,
      tWrong: (p, k) => k === 15 ? "Not yet: tombola needs all 15 numbers." : `Not yet: ${p} needs ${k} drawn numbers in the same row.`,
      tWon: a => `You won ${a}`, tNext: "Continue", tAgain: "New game", tEnd: "Tombola! Game over.",
      uNote: "A group game played with a single phone. Pass it to the four players: each one flips their card and reads their word. One of them gets a similar but different word: the Undercover. Then everyone describes their word and you vote someone out.",
      uTable: n => `${n} at the table`, uRoles: "3 Civilians · 1 Undercover", uPlay: "Play",
      uTurn: "Your turn", uTapCard: "Tap to flip", uFlip: "Flip the card", uWordK: "Your word", uWordSub: "You don't know if the others have the same one.",
      uPass: n => `Hide it, pass to ${n}`, uHide: "Hide it and vote", uHint: "Look at it alone, then hide it.",
      uVoteK: "Voting", uVoteH: "Who is the Undercover?", uVoteP: "Everyone has described their word. Tap who to vote out.",
      uGot: "Got them! Civilians win", uGotSub: (n, w) => `${n} had “${w}”, nobody else did.`,
      uCiv: "Civilian", uUnd: "Undercover", uMiss: "That was a Civilian", uMissSub: (n, w) => `The Undercover was ${n}, with “${w}”.`, uAgain: "Play again",
    },
  };
  const lang = () => (document.documentElement.lang === "en" ? "en" : "it");
  const t = (k, ...a) => { const v = S[lang()][k]; return typeof v === "function" ? v(...a) : v; };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 901px)");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NAMES = { wifora: "Wifora", accelero: "Accelero o no?", tombola: "Tombola 5AIN", undercover: "Undercover" };

  // The shared clock lives in sky.js; this copy is only for a page without it.
  const clock = window.pageClock || (() => {
    const subs = new Set(); let raf = 0, last = 0;
    const loop = ts => { raf = requestAnimationFrame(loop); if (ts - last < 1000 / 66) return; const dt = Math.min(0.05, (ts - last) / 1000); last = ts; subs.forEach(f => f(dt, ts)); };
    return { add(f) { subs.add(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, remove(f) { subs.delete(f); if (!subs.size) { cancelAnimationFrame(raf); raf = 0; } } };
  })();

  const loaded = new Set();
  function font(href) {
    if (loaded.has(href)) return;
    loaded.add(href);
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href }));
  }
  const GAME_FONTS = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,500..800&family=DM+Sans:opsz,wght@9..40,500;9..40,700&family=Figtree:wght@500;700;800&display=swap";

  function texts(root) { root.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); }); }
  function html(root, markup) { root.innerHTML = markup; texts(root); }
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- the stage ---------- */

  const stage = document.getElementById("stage");
  const slot = stage.querySelector(".stage-slot"), title = stage.querySelector("h2"), note = stage.querySelector(".stage-note"), shut = stage.querySelector(".stage-close");
  const tries = [...document.querySelectorAll(".try[data-demo]")];
  const cache = {};
  let cur = null, swap = 0;

  function label() {
    tries.forEach(b => { const on = cur?.btn === b; b.textContent = t(on ? "close" : "try"); b.setAttribute("aria-expanded", on); });
    shut.textContent = t("close");
  }

  function demo(name) {
    const narrow = slot.clientWidth < 400;
    let d = cache[name];
    if (d && d.narrow === narrow) return d;
    d?.api.stop();
    const fit = document.createElement("div"), box = document.createElement("div");
    fit.className = "demo-fit"; box.className = "demo-stage";
    fit.append(box);
    d = cache[name] = { name, fit, box, narrow, W: narrow ? 340 : 440 };
    d.api = DEMOS[name](box, narrow);
    sizes.observe(box);
    return d;
  }

  function fitNow() {
    if (!cur) return;
    const room = slot.clientWidth;
    if (!room) return;
    if ((room < 400) !== cur.demo.narrow) {                     // the window changed a lot: draw it again for the new size
      cur.demo.api.stop();
      cur.demo = demo(cur.name);
      slot.replaceChildren(cur.demo.fit);
      cur.demo.api.start();
    }
    const d = cur.demo, h = d.box.offsetHeight;
    let s = room / d.W;
    if (wide.matches) {                                         // beside the list it must also fit the window's height
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const free = innerHeight - top - slot.offsetTop - note.offsetHeight - 50;
      s = Math.max(0.72, Math.min(1.12, s, free / h));
    } else {                                                    // on a phone the demo fits the screen; the note may scroll
      const free = stage.clientHeight - slot.offsetTop - (parseFloat(getComputedStyle(stage).paddingBottom) || 0);
      s = Math.max(0.6, Math.min(1.2, s, free / h));
    }
    d.box.style.setProperty("--s", s.toFixed(4));
    d.fit.style.width = d.W * s + "px";
    d.fit.style.height = h * s + "px";
  }
  const sizes = new ResizeObserver(() => fitNow());
  sizes.observe(slot);
  addEventListener("resize", fitNow);

  function lock() { document.documentElement.classList.toggle("locked", !!cur && !wide.matches); }
  wide.addEventListener("change", () => { lock(); fitNow(); });

  const RISE = [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }];
  const SINK = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px)" }];

  function open(btn) {
    const name = btn.dataset.demo;
    if (cur?.name === name) return close();
    const first = !cur, mine = ++swap;
    if (cur) cur.demo.api.stop();
    const d = demo(name);
    cur = { name, btn, demo: d };
    label();
    const show = () => {
      title.textContent = NAMES[name];
      note.textContent = t(d.api.note);
      slot.replaceChildren(d.fit);
      fitNow();
      d.api.start();
      if (!first && !still.matches)
        [title, d.fit, note].forEach((el, i) => el.animate(RISE, { duration: 440, delay: i * 50, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
    };
    if (first) {
      show();
      document.body.classList.add("staging");
      stage.classList.add("on");
      stage.setAttribute("aria-hidden", "false");
      if (!wide.matches) stage.scrollTop = 0;
      lock();
    } else if (still.matches) show();
    else {
      const old = [title, slot.firstElementChild, note].filter(Boolean);
      Promise.all(old.map(el => el.animate(SINK, { duration: 150, easing: "ease-in", fill: "forwards" }).finished)).then(() => {
        old.forEach(el => el.getAnimations().forEach(a => a.cancel()));
        if (mine === swap) show();
      }, () => {});
    }
    title.focus({ preventScroll: true });
  }

  function close() {
    if (!cur) return;
    const { btn, demo: d } = cur;
    d.api.stop();
    cur = null; swap++;
    stage.classList.remove("on");
    stage.setAttribute("aria-hidden", "true");
    document.body.classList.remove("staging");
    lock(); label();
    btn.focus({ preventScroll: true });
  }

  tries.forEach(b => b.addEventListener("click", () => open(b)));
  shut.addEventListener("click", close);
  addEventListener("keydown", e => { if (e.key === "Escape" && cur) close(); });
  document.addEventListener("langchange", () => {
    label();
    if (cur) note.textContent = t(cur.demo.api.note);
    Object.values(cache).forEach(d => d.api.relabel?.());
  });
  label();

  /* ---------- Wifora: the PC's audio on the phone ---------- */

  function wifora(root, narrow) {
    const ICON_WIFI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/></svg>';
    const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
    const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>';
    const ICON_VOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';

    html(root, `
      <div class="wf${narrow ? " narrow" : ""}">
        <div class="wf-pc">
          <div class="wf-bar"><img src="assets/demo/wifora-logo.webp" alt="" width="16" height="16">Wifora<span class="wf-host">localhost:3975</span></div>
          <div class="wf-body"></div>
        </div>
        <div class="wf-air" aria-hidden="true">${ICON_WIFI}<i></i><i></i><i></i><i></i><i></i></div>
        <div class="wf-phone"><div class="wf-screen" aria-live="polite"></div></div>
      </div>`);
    const box = root.firstElementChild, pc = root.querySelector(".wf-body"), phone = root.querySelector(".wf-screen");
    const packets = [...root.querySelectorAll(".wf-air i")];
    let live = false, link = "wait", playing = false, volume = 0.7, timers = [], audio = null, ping = 4, pingAt = 0, active = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    // Not a real code: it only looks like one.
    function drawQR(canvas) {
      const n = 25, ctx = canvas.getContext("2d");
      canvas.width = canvas.height = n;
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, n, n);
      ctx.fillStyle = "#111113";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (rnd() < 0.47) ctx.fillRect(x, y, 1, 1);
      for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
        ctx.fillStyle = "#fff"; ctx.fillRect(x - 1, y - 1, 9, 9);
        ctx.fillStyle = "#111113"; ctx.fillRect(x, y, 7, 7);
        ctx.fillStyle = "#fff"; ctx.fillRect(x + 1, y + 1, 5, 5);
        ctx.fillStyle = "#111113"; ctx.fillRect(x + 2, y + 2, 3, 3);
      }
    }

    function renderPC() {
      if (!live) {
        pc.innerHTML = `
          <div class="wf-k" data-t="wSongK"></div>
          <div class="wf-song"><div><b data-t="wSong"></b><span data-t="wSongSub"></span></div><div class="wf-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
          <div class="wf-text" data-t="wIdle"></div>
          <button class="wf-btn" type="button" data-t="wStart"></button>`;
        pc.querySelector("button").onclick = () => { live = true; link = "ready"; renderPC(); renderPhone(); };
      } else {
        pc.innerHTML = `
          <div class="wf-room"><div class="wf-qr"><canvas></canvas></div><div><div class="wf-k" data-t="wRoom"></div><div class="wf-code">K7P2M9XA</div><div class="wf-url">192.168.1.50:3975</div></div></div>
          <div><div class="wf-k" data-t="wLevel" style="margin-bottom:5px"></div><div class="wf-meter"><i></i></div></div>
          <div class="wf-dev"></div>
          <div class="wf-foot"><div class="wf-row"><span class="wf-dot ok"></span><span class="wf-k" data-t="wLive" style="color:inherit"></span></div><button class="wf-btn ghost" type="button" data-t="wStop"></button></div>`;
        drawQR(pc.querySelector("canvas"));
        pc.querySelector(".wf-foot button").onclick = stopAll;
        renderDevice();
      }
      texts(pc);
      replay(pc, "enter");
    }

    function renderDevice(fresh) {
      const dev = pc.querySelector(".wf-dev");
      if (!dev) return;
      if (link === "on") {
        dev.className = "wf-dev" + (fresh ? " new" : "");
        dev.innerHTML = `<span>${t("wPhone")}</span><span>Ping ${ping} ms · 256 kbps</span>`;
      } else {
        dev.className = "wf-dev none";
        dev.textContent = t("wNone");
      }
    }

    function renderPhone() {
      phone.className = "wf-screen";
      if (link === "wait") {
        phone.innerHTML = `<img class="wf-logo" src="assets/demo/wifora-logo.webp" alt="" width="34" height="34"><div class="wf-text" data-t="wWait"></div>`;
      } else if (link === "ready" || link === "scan") {
        phone.innerHTML = `<div class="wf-cam${link === "scan" ? " scan" : ""}"></div><div class="wf-text" data-t="wScanHint"></div><button class="wf-btn" type="button" data-t="wScan"${link === "scan" ? " disabled" : ""}></button>`;
        phone.querySelector("button").onclick = scan;
      } else if (link === "connecting") {
        phone.innerHTML = `<div class="wf-status"><span class="wf-dot warn"></span><span data-t="wConnecting"></span></div>`;
      } else {
        phone.className = "wf-screen top";
        phone.innerHTML = `
          <div class="wf-status"><span class="wf-dot ok"></span><span data-t="wConnected"></span></div>
          <button class="wf-play" type="button"></button>
          <div class="wf-text"></div>
          <div class="wf-meter"><i></i></div>
          <label class="wf-vol">${ICON_VOL}<input type="range" min="0" max="1" step="0.01"></label>
          <div class="wf-stats">48 kHz · ~40 ms</div>`;
        const vol = phone.querySelector("input");
        vol.value = volume;
        vol.setAttribute("aria-label", t("wVol"));
        vol.oninput = () => { volume = +vol.value; audio?.setVolume(volume); };
        phone.querySelector(".wf-play").onclick = () => (playing ? pause() : play());
        playButton();
      }
      texts(phone);
      if (link !== "scan") { phone.style.animation = "none"; void phone.offsetWidth; phone.style.animation = ""; }
    }

    function playButton() {
      const b = phone.querySelector(".wf-play");
      if (!b) return;
      b.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      b.setAttribute("aria-label", t(playing ? "wPause" : "wPlay"));
      phone.querySelector(".wf-text").textContent = t(playing ? "wPlaying" : "wTap");
    }

    function scan() {
      link = "scan";
      phone.querySelector(".wf-cam").classList.add("scan");
      phone.querySelector("button").disabled = true;
      pc.querySelector(".wf-qr")?.classList.add("scan");
      later(() => { link = "connecting"; renderPhone(); }, still.matches ? 0 : 900);
      later(() => {
        link = "on";
        box.classList.add("linked");
        pc.querySelector(".wf-qr")?.classList.remove("scan");
        renderPhone(); renderDevice(true);
      }, still.matches ? 0 : 1500);
    }

    function play() {
      audio ||= music();
      if (!audio) return;
      audio.start(volume);
      playing = true;
      playButton();
    }
    function pause() { audio?.stop(); playing = false; playButton(); }
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });

    function stopAll() {
      pause();
      timers.forEach(clearTimeout); timers = [];
      live = false; link = "wait";
      box.classList.remove("linked");
      renderPC(); renderPhone();
    }

    // A soft four-chord loop made on the spot, so there is nothing to download.
    function music() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC(), master = ctx.createGain(), filter = ctx.createBiquadFilter(), analyser = ctx.createAnalyser();
      filter.type = "lowpass"; filter.frequency.value = 2400;
      analyser.fftSize = 512;
      master.connect(filter).connect(analyser).connect(ctx.destination);
      const hz = m => 440 * 2 ** ((m - 69) / 12);
      const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
      const BAR = 2.4;
      let next = 0, bar = 0, timer = 0;
      const note = (m, at, dur, type, gain) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = hz(m);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(gain, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g).connect(master);
        o.start(at); o.stop(at + dur + 0.05);
      };
      const tick = () => {
        while (next < ctx.currentTime + 0.4) {
          const c = chords[bar % 4];
          c.forEach(m => note(m, next, BAR * 1.05, "triangle", 0.045));
          note(c[0] - 12, next, BAR, "sine", 0.16);
          for (let i = 0; i < 8; i++) note(c[i % 3] + 12 + (i > 3 ? 12 : 0) * (i % 2), next + i * BAR / 8, 0.5, "sine", 0.05);
          next += BAR; bar++;
        }
      };
      const data = new Uint8Array(analyser.fftSize);
      return {
        start(v) {
          ctx.resume();
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(0.9 * v, ctx.currentTime);
          next = ctx.currentTime + 0.05;
          clearInterval(timer); timer = setInterval(tick, 120); tick();
        },
        stop() {
          clearInterval(timer);
          master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
          timer = 0;
          setTimeout(() => { if (!timer) ctx.suspend(); }, 300);
        },
        setVolume(v) { master.gain.setTargetAtTime(0.9 * v, ctx.currentTime, 0.03); },
        level() {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const d of data) sum += ((d - 128) / 128) ** 2;
          return Math.min(1, Math.sqrt(sum / data.length) * 5);
        },
      };
    }

    let shown = false;
    function tick(dt, ts) {
      const fake = 0.45 + 0.25 * Math.sin(ts / 260) * Math.sin(ts / 710) + 0.12 * Math.sin(ts / 90);
      pc.querySelectorAll(".wf-eq i").forEach((b, i) => { b.style.transform = `scaleY(${(0.35 + 0.65 * Math.abs(Math.sin(ts / (170 + i * 45) + i * 1.7))).toFixed(3)})`; });
      const pcLevel = pc.querySelector(".wf-meter i");
      if (pcLevel) pcLevel.style.transform = `scaleX(${Math.max(0.05, fake).toFixed(3)})`;
      const phoneLevel = phone.querySelector(".wf-meter i");
      if (phoneLevel) phoneLevel.style.transform = `scaleX(${playing && audio ? audio.level().toFixed(3) : 0})`;
      // packets travel from the PC to the phone while they are linked
      const on = link === "on" && !still.matches;
      if (on || shown) {
        packets.forEach((p, k) => {
          const f = (ts / 560 + k / packets.length) % 1, d = (f - 0.5) * (narrow ? 34 : 38);
          p.style.transform = narrow ? `translateY(${d.toFixed(1)}px)` : `translateX(${d.toFixed(1)}px)`;
          p.style.opacity = on ? Math.sin(Math.PI * f).toFixed(3) : 0;
        });
        shown = on;
      }
      if (link === "on" && ts - pingAt > 2600) { pingAt = ts; ping = 3 + Math.floor(Math.random() * 6); renderDevice(); }
    }

    renderPC(); renderPhone();
    return {
      note: "wNote",
      start() { if (!active) { active = true; clock.add(tick); } },
      stop() { active = false; clock.remove(tick); stopAll(); },
      relabel() { if (link !== "scan" && link !== "connecting") { renderPC(); renderPhone(); } },
    };
  }

  /* ---------- Accelero: you drive, the phone tells you what the car is doing ---------- */

  function accelero(root, narrow) {
    const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const INFO = svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>');
    const RECAL = svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>');
    html(root, `
      <div class="ac${narrow ? " narrow" : ""}">
        <div class="ac-phone ac-idle">
          <div class="ac-cues" aria-hidden="true" hidden><div></div><div></div><div></div><div></div></div>
          <div class="ac-head"><span>${INFO}</span><span class="ac-phase"></span><button class="ac-end" type="button" data-t="aEnd"></button></div>
          <div class="ac-main" aria-live="polite"></div>
          <div class="ac-foot"></div>
        </div>
        <div class="ac-drive off">
          <span class="ac-pl" data-t="aGas"></span>
          <div class="ac-pad" tabindex="0" role="application">
            <i class="ac-fill gas"></i><i class="ac-fill brake"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
            <span class="ac-knob"></span>
          </div>
          <span class="ac-pl" data-t="aBrake"></span>
        </div>
      </div>`);
    const $ = s => root.querySelector(s);
    const phone = $(".ac-phone"), cues = $(".ac-cues"), rows = [...cues.children], main = $(".ac-main"), foot = $(".ac-foot"), phaseEl = $(".ac-phase");
    const drive = $(".ac-drive"), pad = $(".ac-pad"), knob = $(".ac-knob"), [fillGas, fillBrake] = root.querySelectorAll(".ac-fill");
    const keys = { up: 0, down: 0, left: 0, right: 0 };
    const LABEL = { stop: "aStop", acc: "aAcc", dec: "aDec", const: "aConst" };
    let fmt, phase = "idle", motion = null, active = false, last, v = 0, a = 0, lat = 0, noise = 0;
    let shown = "stop", changed = 0, printed = 0, calibTimer = 0, span = 0, hover = false;
    // where the finger is (px, py) and where the knob is (kx, ky), from -1 to 1, up is positive
    let holding = false, px = 0, py = 0, kx = 0, ky = 0, R = 0, drawn = "", fills = "";
    import("./accelero/cues.mjs").then(m => { motion = new m.CueMotion(); }, () => {});

    function setPhase(p) {
      phase = p;
      phone.classList.toggle("ac-idle", p === "idle");
      phone.classList.toggle("ac-calib", p === "calib");
      drive.classList.toggle("off", p !== "live");
      if (p !== "live") { release(); cues.hidden = true; }
      if (p === "idle") {
        delete phone.dataset.tone;
        v = a = lat = 0;
        main.innerHTML = `<div class="ac-title" data-t="aTitle"></div><div class="ac-sub" data-t="aSub"></div>`;
        foot.innerHTML = `<button class="ac-pb go" type="button" data-t="aStart"></button>`;
        foot.firstElementChild.onclick = () => setPhase("calib");
      } else if (p === "calib") {
        main.innerHTML = `<div class="ac-title" data-t="aCalib"></div><div class="ac-sub" data-t="aCalibSub"></div><div class="ac-bar"><i></i></div>`;
        foot.innerHTML = "";
        const bar = main.querySelector(".ac-bar i");
        if (still.matches) bar.style.transform = "scaleX(1)";
        else bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 1100, easing: "linear", fill: "forwards" });
        clearTimeout(calibTimer);
        calibTimer = setTimeout(() => setPhase("live"), 1150);
      } else {
        main.innerHTML = `
          <div class="ac-kmh"><span>0</span><small>km/h</small></div>
          <div class="ac-label"></div>
          <div class="ac-val"><span>0,0</span><small>m/s²</small></div>
          <div class="ac-gauge" aria-hidden="true"><div class="ac-track"><i></i><i></i></div><b></b></div>`;
        foot.innerHTML = `<button class="ac-pb" type="button">${RECAL}<span data-t="aRecal"></span></button>`;
        foot.firstElementChild.onclick = () => setPhase("calib");
        shown = v < 0.15 ? "stop" : "const";
        phone.dataset.tone = shown;
        main.querySelector(".ac-label").textContent = t(LABEL[shown]);
        printed = 0;
      }
      texts(phone);
      if (!still.matches) replay(main, "ac-swap");
    }
    $(".ac-end").onclick = () => setPhase("idle");

    function release() { holding = false; drive.classList.remove("hold"); for (const k in keys) keys[k] = 0; }

    // A joystick: the knob goes where you press, stays inside the ring and comes back to the middle when you let go.
    function aim(e) {
      const r = pad.getBoundingClientRect(), k = r.width / pad.offsetWidth;
      const x = (e.clientX - r.left - r.width / 2) / (R * k), y = -(e.clientY - r.top - r.height / 2) / (R * k), d = Math.max(1, Math.hypot(x, y));
      px = x / d; py = y / d;
    }
    function reach() { if (!R && pad.offsetWidth) R = pad.offsetWidth / 2 - knob.offsetWidth / 2 - 6; }
    drive.addEventListener("pointerdown", e => {
      e.preventDefault();
      reach();
      if (phase !== "live") {                                   // not driving yet: point at the button that starts
        const go = foot.querySelector(".ac-pb");
        if (go && !still.matches) replay(go, "ac-nudge");
        return;
      }
      holding = true;
      drive.classList.add("hold");
      aim(e);
      try { drive.setPointerCapture(e.pointerId); } catch {}
    });
    drive.addEventListener("pointermove", e => { if (holding) aim(e); });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) drive.addEventListener(ev, () => { holding = false; drive.classList.remove("hold"); });
    drive.addEventListener("contextmenu", e => e.preventDefault());
    root.addEventListener("pointerenter", () => { hover = true; });
    root.addEventListener("pointerleave", () => { hover = false; });

    const ARROWS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    const onKey = on => e => {
      const k = ARROWS[e.key];
      if (!k || !active || phase !== "live" || e.altKey || e.ctrlKey || e.metaKey) return;
      // the arrows drive only while you are on the demo, so the page still scrolls with them elsewhere
      if (on && !hover && !root.contains(document.activeElement) && document.activeElement !== title) return;
      e.preventDefault();
      keys[k] = on ? 1 : 0;
    };
    const down = onKey(true), up = onKey(false);

    function tick(_, ts) {
      const dt = Math.min(0.5, last === undefined ? 0 : (ts - last) / 1000);
      last = ts;

      // the knob follows the finger closely and springs back more softly
      let tx = holding ? px : keys.right - keys.left, ty = holding ? py : keys.up - keys.down;
      if (tx && ty && !holding) { tx *= Math.SQRT1_2; ty *= Math.SQRT1_2; }        // two arrows at once: a diagonal, still inside the ring
      const follow = 1 - Math.exp(-Math.min(dt, 0.05) / (holding ? 0.03 : 0.09));
      kx += (tx - kx) * follow; ky += (ty - ky) * follow;
      if (Math.abs(kx) < 0.002 && !tx) kx = 0;
      if (Math.abs(ky) < 0.002 && !ty) ky = 0;
      reach();
      const pos = `translate(${(kx * R).toFixed(1)}px, ${(-ky * R).toFixed(1)}px)`;
      if (pos !== drawn) { knob.style.transform = drawn = pos; }
      const f = `${Math.max(0, ky).toFixed(2)} ${Math.max(0, -ky).toFixed(2)}`;
      if (f !== fills) { fills = f; fillGas.style.opacity = (Math.max(0, ky) * 0.75).toFixed(3); fillBrake.style.opacity = (Math.max(0, -ky) * 0.75).toFixed(3); }
      if (phase !== "live") return;

      // A small car: gas pushes less the faster it goes, rolling slows it down a little.
      // Small steps, so a slow screen does not make a slow car.
      const gas = Math.max(0, ky), brake = Math.max(0, -ky);
      for (let left = dt; left > 0; left -= 0.02) {
        const h = Math.min(0.02, left);
        let target = 0;
        if (gas > 0.05) target = 2.7 * gas * (1 - v / 36);
        else if (brake > 0.05 && v > 0) target = -5.2 * brake;
        else if (v > 0) target = -(0.1 + 0.0002 * v * v);
        a += (target - a) * (1 - Math.exp(-h / 0.22));
        v = Math.max(0, v + a * h);
        if (v === 0 && a < 0) a = 0;
        lat += (kx * Math.min(1, v / 6) * 3.2 - lat) * (1 - Math.exp(-h / 0.15));
      }
      noise += ((Math.random() - 0.5) * (v > 0.3 ? 0.16 : 0) - noise) * 0.2;   // a real sensor never reads perfectly still
      const reading = a + noise;

      const state = v < 0.15 && Math.abs(a) < 0.3 ? "stop" : a > 0.35 ? "acc" : a < -0.35 ? "dec" : "const";
      const label = main.querySelector(".ac-label");
      if (state !== shown && ts - changed > 260) {
        shown = state; changed = ts;
        phone.dataset.tone = state;
        label.textContent = t(LABEL[state]);
        if (!still.matches) label.animate([{ transform: "translateY(3px)" }, { transform: "none" }], { duration: 115, easing: "ease-out" });
      }
      // numbers change ten times a second, like on the real screen
      if (ts - printed > 100) {
        printed = ts;
        main.querySelector(".ac-kmh span").textContent = Math.round(v * 3.6);
        main.querySelector(".ac-val span").textContent = fmt.format(Math.abs(reading) < 0.05 ? 0 : reading);
      }
      const size = Math.max(-1, Math.min(1, reading / 4)), [gn, gp] = main.querySelectorAll(".ac-track i");
      gp.style.transform = `scaleX(${Math.max(0, size).toFixed(3)})`;
      gn.style.transform = `scaleX(${Math.max(0, -size).toFixed(3)})`;
      const turn = Math.abs(lat) > 0.6 ? Math.sign(lat) : 0;
      const head = t(turn > 0 ? "aR" : turn < 0 ? "aL" : shown === "stop" ? "aListen" : "aFwd");
      if (phaseEl.textContent !== head) phaseEl.textContent = head;
      const side = turn > 0 ? "right" : turn < 0 ? "left" : "";
      if (cues.dataset.turn !== side) cues.dataset.turn = side;

      const hide = !motion || still.matches;
      if (cues.hidden !== hide) cues.hidden = hide;
      if (!hide) {
        motion.advance(dt, { speed: v, direction: 1, a: reading, state: shown, lateral: lat, sideThreshold: 0.5 });
        span ||= cues.offsetHeight;
        rows.forEach((row, i) => {
          const { x, y, opacity } = motion.row(i, rows.length);
          row.style.transform = `translate3d(${(x * 10).toFixed(2)}px, ${(y * span).toFixed(2)}px, 0)`;
          row.style.opacity = opacity.toFixed(3);
        });
      }
    }

    function relabel() {
      fmt = new Intl.NumberFormat(lang() === "it" ? "it-IT" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
      texts(root);
      pad.setAttribute("aria-label", t("aPad"));
      const label = main.querySelector(".ac-label");
      if (label) label.textContent = t(LABEL[shown]);
      printed = 0;
    }
    relabel();
    setPhase("idle");
    return {
      note: "aNote",
      start() {
        if (active) return;
        active = true; last = undefined;
        addEventListener("keydown", down); addEventListener("keyup", up);
        clock.add(tick);
      },
      stop() {
        active = false;
        clock.remove(tick);
        removeEventListener("keydown", down); removeEventListener("keyup", up);
        release();
        kx = ky = 0; drawn = fills = "";
        knob.style.transform = ""; fillGas.style.opacity = fillBrake.style.opacity = "";
      },
      relabel,
    };
  }

  /* ---------- Tombola 5AIN: draw on the whiteboard, mark on the phone ---------- */

  const SMORFIA = [
    "L'Italia", "La bambina", "La gatta", "Il maiale", "La mano",
    "La terra", "Il vaso", "La Madonna", "I figli", "I fagioli",
    "I topi", "I soldati", "Sant'Antonio", "L'ubriaco", "Il ragazzo",
    "Il sedere", "La disgrazia", "Il sangue", "La risata", "La festa",
    "La donna", "Il pazzo", "Lo scemo", "Le guardie", "Natale",
    "Anna", "Il vasino", "Il latte", "Il papà", "Il tenente",
    "Il padrone di casa", "Il capitone", "Gli anni di Cristo", "La testa", "L'uccellino",
    "Le nacchere", "Il monaco", "Le botte", "La corda", "La noia",
    "Il coltello", "Il caffè", "La donna al balcone", "Il carcere", "Il vino buono",
    "I soldi", "Il morto", "Il morto che parla", "La carne", "Il pane",
    "Il giardino", "La mamma", "Il vecchio", "Il cappello", "La musica",
    "La caduta", "Il gobbo", "Il regalo", "I capelli", "Il lamento",
    "Il cacciatore", "Il colpo di pistola", "La sposa", "La giacca", "Il pianto",
    "Le due zitelle", "Il polpo nella chitarra", "La zuppa cotta", "Sottosopra", "Il palazzo",
    "L'uomo da niente", "La meraviglia", "L'ospedale", "La grotta", "Pulcinella",
    "La fontana", "I diavoli", "La bella ragazza", "Il ladro", "La bocca",
    "I fiori", "La tavola imbandita", "Il maltempo", "La chiesa", "Le anime del purgatorio",
    "La bottega", "I pidocchi", "I casatielli", "La vecchia", "La paura",
  ];

  function tombola(root, narrow) {
    font(GAME_FONTS);
    const PRIZES = [["ambo", 2, 1.2], ["terno", 3, 1.8], ["quaterna", 4, 2.4], ["cinquina", 5, 3], ["tombola", 15, 3.6]];
    const MOTIFS = ["fiocco", "agrifoglio", "campana", "stella", "decoro", "bastoncino"];
    const PAPER = Array.from({ length: 9 }, (_, i) => Object.assign(new Image(), { src: `assets/demo/tombola-coriandolo-${i + 1}.webp` }));
    const money = n => new Intl.NumberFormat(lang() === "it" ? "it-IT" : "en-GB", { style: "currency", currency: "EUR" }).format(n);
    const cap = s => s[0].toUpperCase() + s.slice(1);

    html(root, `
      <div class="tb${narrow ? " narrow" : ""}">
        <div class="tb-k" data-t="tLim"></div>
        <div class="tb-lim">
          <div class="tb-mouth"></div>
          <div class="tb-info">
            <div class="tb-prize"><img alt="" width="24" height="29"><div><span data-t="tFor"></span><b></b></div></div>
            <div class="tb-smorfia"></div>
            <div class="tb-prima"></div>
          </div>
          <button class="tb-az tb-draw" type="button" data-t="tDraw"></button>
        </div>
        <div class="tb-k" data-t="tPhone" style="margin-top:2px"></div>
        <div class="tb-card"><div class="tb-card-head"><b data-t="tCard"></b><span></span></div><div class="tb-grid"></div></div>
        <button class="tb-az oro tb-claim" type="button" style="margin-top:6px"></button>
        <div class="tb-msg" aria-live="polite"></div>
      </div>`);
    const $ = s => root.querySelector(s);
    const box = $(".tb"), mouth = $(".tb-mouth"), prima = $(".tb-prima"), smorfia = $(".tb-smorfia"), card = $(".tb-card"), grid = $(".tb-grid");
    const count = $(".tb-card-head span"), drawBtn = $(".tb-draw"), claim = $(".tb-claim"), msg = $(".tb-msg"), prize = $(".tb-prize");
    let rows, drawn, deck, level, rolling = false, marked, game = 0, confetti = null;
    const ball = (n, p) => `<span class="tb-palla"${p ? ` style="--p:${p}px"` : ""}><b>${n}</b></span>`;

    // A real card: 3 rows of 5 numbers; column 1 holds 1–9, column 2 10–19 … column 9 80–90.
    function newCard() {
      let pick;
      do pick = [0, 1, 2].map(() => [...Array(9).keys()].sort(() => Math.random() - 0.5).slice(0, 5));
      while (new Set(pick.flat()).size < 9);
      const out = pick.map(() => Array(9).fill(0));
      for (let c = 0; c < 9; c++) {
        const lo = c === 0 ? 1 : c * 10, hi = c === 8 ? 90 : c * 10 + 9, want = pick.filter(r => r.includes(c)).length;
        const pool = [];
        for (let n = lo; n <= hi; n++) pool.push(n);
        const nums = pool.sort(() => Math.random() - 0.5).slice(0, want).sort((x, y) => x - y);
        let i = 0;
        pick.forEach((r, ri) => { if (r.includes(c)) out[ri][c] = nums[i++]; });
      }
      return out;
    }

    function newGame() {
      game++;
      rows = newCard();
      drawn = []; marked = new Set(); level = 0; rolling = false;
      deck = Array.from({ length: 90 }, (_, i) => i + 1);
      grid.innerHTML = rows.map((row, ri) => `<div class="tb-row">${row.map((n, ci) => n
        ? `<button class="tb-cell" type="button" data-n="${n}"><span class="tb-coin"></span><b>${n}</b></button>`
        : `<span class="tb-cell vuota" style="--d:url(assets/demo/tombola-${MOTIFS[(ri * 4 + ci) % MOTIFS.length]}.webp)"></span>`).join("")}</div>`).join("");
      mouth.innerHTML = "";
      prima.innerHTML = "";
      smorfia.textContent = "";
      box.querySelector(".tb-win")?.remove();
      stopConfetti();
      drawBtn.disabled = false;
      say("");
      relabel(true);
      if (!still.matches) replay(card, "arriva");
    }

    // About half of the draws come from your card, so a short game still gets somewhere.
    function pickNumber() {
      const mine = rows.flat().filter(n => n && deck.includes(n));
      const n = mine.length && Math.random() < 0.5 ? mine[Math.floor(Math.random() * mine.length)] : deck[Math.floor(Math.random() * deck.length)];
      deck.splice(deck.indexOf(n), 1);
      return n;
    }

    // As on the real whiteboard: a row of balls runs past, slows down, the right one stops in the middle,
    // settles and comes forward. Every number is upright at the moment it crosses the middle.
    function roll(n, from) {
      const P = mouth.offsetHeight, L = mouth.offsetWidth, step = P * 1.07, K = 7, DUR = 3400;
      const nums = from ? [from] : [];
      while (nums.length < K + 3) { const x = 1 + Math.floor(Math.random() * 90); if (x !== n && !nums.includes(x)) nums.push(x); }
      nums[K] = n;
      mouth.innerHTML = `<div class="tb-vetrina"><div class="tb-fila"><div class="tb-fila">${nums.map((x, i) => `<span class="tb-palla" style="left:${(L - P) / 2 - i * step}px"><b>${x}</b></span>`).join("")}</div></div></div>`;
      const glass = mouth.firstElementChild, [zoom, line] = mouth.querySelectorAll(".tb-fila"), balls = [...line.children], deg = 57.3 / (P / 2);
      const arrive = K * step, past = arrive + P * 0.1, o = { duration: DUR, fill: "both" };
      const go = "cubic-bezier(.32,.06,.2,1)", back = "cubic-bezier(.45,0,.4,1)";
      const path = f => [{ ...f(0), easing: go }, { ...f(past), offset: 0.76, easing: back }, { ...f(arrive), offset: 0.87 }, f(arrive)];
      line.animate(path(d => ({ transform: `translateX(${d}px)` })), o);
      balls.forEach((el, i) => el.firstChild.animate(path(d => ({ transform: `rotate(${(d - i * step) * deg}deg)` })), o));
      const seen = i => (i || !from ? 0 : 1);           // the ball already in the mouth is there from the start
      balls.forEach((el, i) => i !== K && el.animate([{ opacity: seen(i) }, { opacity: seen(i), offset: 0.07 },{ opacity: 1, offset: 0.13 }, { opacity: 1, offset: 0.81 }, { opacity: 0, offset: 0.87 }, { opacity: 0 }], o));
      glass.animate([{ "--tb-lati": 1 }, { "--tb-lati": 0 }], { duration: DUR * 0.1, fill: "backwards" });
      glass.animate([{ "--tb-lati": 0 }, { "--tb-lati": 1 }], { delay: DUR * 0.86, duration: DUR * 0.03, fill: "forwards" });
      const spin = zoom.animate([{ transform: "none", easing: "ease-in-out" }, { transform: "scale(.72)", offset: 0.14 }, { transform: "scale(.72)", offset: 0.88, easing: "cubic-bezier(.3,0,.3,1)" }, { transform: "scale(1.05)", offset: 0.96, easing: "ease-in-out" }, { transform: "none" }], o);
      return Promise.race([spin.finished.catch(() => {}), wait(DUR + 250)]);
    }

    function showPrima(animate) {
      const prev = drawn.slice(narrow ? -3 : -4).reverse();
      prima.innerHTML = prev.length ? `<span>${t("tPrima")}</span>` + prev.map(n => ball(n, 26)).join("") : "";
      if (!animate || still.matches || !prev.length) return;
      const [first, ...rest] = prima.querySelectorAll(".tb-palla");
      const o = { duration: 620, easing: "cubic-bezier(.22,.8,.26,1)" };
      first.animate([{ transform: "translateX(-60%) rotate(-90deg)", opacity: 0 }, { transform: "none", opacity: 1 }], o);
      rest.forEach(el => el.animate([{ transform: "translateX(-112%)" }, { transform: "none" }], o));
    }

    async function draw() {
      if (rolling || !deck.length) return;
      const mine = game, from = drawn.at(-1), n = pickNumber();
      rolling = true; drawBtn.disabled = true;
      smorfia.classList.add("via");
      // the number counts only once it has stopped in the middle, as on the whiteboard
      if (still.matches) showPrima(false);
      else {
        if (from) setTimeout(() => mine === game && showPrima(true), 900);
        await roll(n, from);
        if (mine !== game) return;
      }
      drawn.push(n);
      mouth.innerHTML = ball(n);
      smorfia.textContent = SMORFIA[n - 1] || "";
      smorfia.classList.remove("via");
      rolling = false;
      drawBtn.disabled = !deck.length || !!box.querySelector(".tb-win");
    }

    function say(text, bad) { msg.textContent = text; msg.className = "tb-msg" + (bad ? " bad" : ""); }

    grid.addEventListener("click", e => {
      const cell = e.target.closest("button.tb-cell");
      if (!cell) return;
      const n = +cell.dataset.n;
      if (marked.has(n)) { marked.delete(n); cell.classList.remove("on", "posa"); }
      else if (!drawn.includes(n)) { replay(cell, "no"); say(t("tNotOut", n), true); return; }
      else { marked.add(n); cell.classList.add("on"); replay(cell, "posa"); }
      say("");
      count.textContent = t("tMarked", marked.size);
    });

    claim.addEventListener("click", () => {
      const [name, need, amount] = PRIZES[level];
      const lines = rows.map(row => row.filter(n => n && marked.has(n)));
      const best = need === 15 ? (marked.size === 15 ? lines.flat() : null) : lines.find(l => l.length >= need);
      if (!best) { replay(claim, "no"); say(t("tWrong", name, need), true); return; }
      say("");
      claim.disabled = drawBtn.disabled = true;
      (need === 15 ? best : best.slice(0, need)).forEach((n, i) => {
        const c = grid.querySelector(`[data-n="${n}"]`);
        c.style.setProperty("--dl", i * 0.09 + "s");
        c.classList.add("win");
      });
      const end = level === PRIZES.length - 1, mine = game;
      setTimeout(() => {
        if (mine !== game) return;
        const over = document.createElement("div");
        over.className = "tb-win";
        over.innerHTML = `<div><img src="assets/demo/tombola-premio-${name}.webp" alt="" width="92" height="110"><b>${cap(name)}</b><span>${end ? t("tEnd") : t("tWon", money(amount))}</span><button class="tb-az" type="button">${t(end ? "tAgain" : "tNext")}</button></div>`;
        box.append(over);
        party();
        const next = over.querySelector("button");
        next.focus({ preventScroll: true });
        next.onclick = () => {
          if (end) { newGame(); claim.disabled = false; return; }
          over.classList.add("via");
          setTimeout(() => over.remove(), still.matches ? 0 : 250);
          stopConfetti();
          grid.querySelectorAll(".win").forEach(c => c.classList.remove("win"));
          level++;
          claim.disabled = false;
          drawBtn.disabled = rolling || !deck.length;
          relabel(true);
          claim.focus({ preventScroll: true });
        };
      }, still.matches ? 0 : 650);
    });
    drawBtn.addEventListener("click", draw);

    // Confetti from both sides and from above, made of the game's own paper pieces.
    function party() {
      if (still.matches) return;
      stopConfetti();
      const c = document.createElement("canvas"), W = box.offsetWidth, H = box.offsetHeight, dpr = Math.min(2, devicePixelRatio || 1);
      c.className = "tb-confetti"; c.width = W * dpr; c.height = H * dpr;
      box.append(c);
      const x = c.getContext("2d"), r = (a, b) => a + Math.random() * (b - a), u = H / 520, bits = [];
      x.scale(dpr, dpr);
      const bit = (px, py, vx, vy, at) => bits.push({ im: PAPER[Math.floor(Math.random() * 9)], x: px, y: py, vx, vy, at, m: 15 * r(0.6, 1.2), a: r(0, 6.3), va: r(-7, 7), f: r(0, 6.3), vf: r(5, 13), w: r(0, 6.3), fall: r(200, 360) * u });
      for (let i = 0; i < 70; i++) {
        const s = i % 2, ang = r(0.7, 1.3), sp = r(700, 1300) * u;
        bit(s ? W + 10 : -10, H * r(0.7, 1), Math.cos(ang) * sp * (s ? -1 : 1) * 0.8, -Math.sin(ang) * sp, r(0, 0.15));
      }
      for (let i = 0; i < 50; i++) bit(r(0, W), -20, r(-40, 40) * u, r(80, 200) * u, r(0.1, 1.6));
      let time = 0;
      const tick = dt => {
        time += dt;
        x.clearRect(0, 0, W, H);
        let alive = 0;
        for (const p of bits) {
          if (time < p.at) { alive++; continue; }
          if (p.y > H + 30 && p.vy > 0) continue;
          alive++;
          p.vy += 900 * u * dt; p.vx *= 1 - 1.05 * dt;
          if (p.vy > p.fall) p.vy += (p.fall - p.vy) * Math.min(1, 7 * dt);
          p.x += (p.vx + Math.sin(time * 2.6 + p.w) * 40 * u) * dt; p.y += p.vy * dt;
          p.a += p.va * dt * 0.5; p.f += p.vf * dt;
          if (!p.im.naturalWidth) continue;
          const h = p.m * p.im.naturalHeight / p.im.naturalWidth;
          x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(p.f) * 0.85 + 0.15 * Math.sign(Math.cos(p.f) || 1));
          x.drawImage(p.im, -p.m / 2, -h / 2, p.m, h); x.restore();
        }
        if (!alive) stopConfetti();
      };
      confetti = { c, tick };
      clock.add(tick);
    }
    function stopConfetti() {
      if (!confetti) return;
      clock.remove(confetti.tick);
      confetti.c.remove();
      confetti = null;
    }

    function relabel(fresh) {
      const [name] = PRIZES[level];
      prize.querySelector("img").src = `assets/demo/tombola-premio-${name}.webp`;
      prize.querySelector("b").textContent = cap(name);
      if (fresh === true && !still.matches) replay(prize, "new");
      claim.textContent = t("tClaim", name);
      count.textContent = t("tMarked", marked.size);
      texts(box);
      const label = prima.querySelector("span");
      if (label) label.textContent = t("tPrima");
      if (msg.classList.contains("bad")) say("");
    }

    newGame();
    return {
      note: "tNote",
      start() { if (!drawn.length && !rolling) setTimeout(() => { if (!drawn.length) draw(); }, still.matches ? 0 : 650); },
      stop() { stopConfetti(); },
      relabel: () => relabel(false),
    };
  }

  /* ---------- Undercover: one phone passed around the table ---------- */

  function undercover(root, narrow) {
    font(GAME_FONTS);
    const PEOPLE = [["Marta", "av01"], ["Luca", "av02"], ["Sofia", "av03"], ["Davide", "av04"]];
    const SEATS = [[50, 9], [91, 50], [50, 91], [9, 50]];
    const PAIRS = {
      it: [["Mare", "Lago"], ["Pizza", "Focaccia"], ["Gatto", "Leone"], ["Caffè", "Cappuccino"], ["Treno", "Metropolitana"], ["Roma", "Milano"], ["Gelato", "Granita"], ["Cinema", "Teatro"]],
      en: [["Sea", "Lake"], ["Pizza", "Focaccia"], ["Cat", "Lion"], ["Coffee", "Cappuccino"], ["Train", "Subway"], ["Rome", "Milan"], ["Ice cream", "Sorbet"], ["Cinema", "Theatre"]],
    };
    html(root, `<div class="uc${narrow ? " narrow" : ""}"><div class="uc-phone"><div class="uc-screen"></div></div></div>`);
    const phone = root.querySelector(".uc-phone"), screen = root.querySelector(".uc-screen");
    let pair = 0, odd = 0, step = "table", turn = 0, open = false, voted = -1, busy = false;
    const word = i => PAIRS[lang()][pair][i === odd ? 1 : 0];
    const av = i => `assets/demo/uc-${PEOPLE[i][1]}.webp`;

    function deal() {
      pair = Math.floor(Math.random() * PAIRS.it.length);
      odd = Math.floor(Math.random() * 4);
      turn = 0; open = false; voted = -1;
    }

    function seats(asButtons) {
      return PEOPLE.map(([name], i) => {
        const tag = asButtons && voted < 0 ? "button" : "div";
        const out = voted === i;
        const role = out ? `<span class="stamp ${i === odd ? "und" : "civ"}">${t(i === odd ? "uUnd" : "uCiv")}</span>` : "";
        const w = voted >= 0 ? `<span class="wd${i === odd ? " odd" : ""}">${word(i)}</span>` : "";
        return `<${tag} class="uc-seat${out ? " out" : ""}"${tag === "button" ? ` type="button" data-i="${i}" aria-label="${name}"` : ""} style="--x:${SEATS[i][0]}%;--y:${SEATS[i][1]}%;--i:${i};--sx:${SEATS[i][0] < 30 ? 32 : SEATS[i][0] > 70 ? -32 : 0}px"><span class="av"><img src="${av(i)}" alt="">${role}</span><span class="nm">${name}</span>${w}</${tag}>`;
      }).join("");
    }

    function render() {
      if (step === "table") {
        screen.innerHTML = `
          <img class="uc-logo" src="assets/demo/uc-logo.webp" alt="Undercover Plus" width="132" height="41">
          <div class="uc-table"><img src="assets/demo/uc-table.webp" alt="">${seats(false)}<div class="uc-tag">${t("uTable", 4)}<br><small style="font:700 10px/1.3 Figtree,system-ui,sans-serif">${t("uRoles")}</small></div></div>
          <button class="uc-btn" type="button">${t("uPlay")}</button>`;
        screen.querySelector(".uc-btn").onclick = () => pass(() => { step = "card"; });
      } else if (step === "card") {
        const last = turn === PEOPLE.length - 1;
        screen.innerHTML = `
          <div class="uc-who"><img src="${av(turn)}" alt=""><div><div class="uc-k">${t("uTurn")}</div><div class="uc-h">${PEOPLE[turn][0]}</div></div></div>
          <button class="uc-flip${open ? " open" : ""}" type="button" aria-label="${t("uFlip")}"><span class="inner"><span class="uc-face back"><span>${t("uTapCard")}</span></span><span class="uc-face front"><span class="uc-k">${t("uWordK")}</span><b>${word(turn)}</b><small>${t("uWordSub")}</small></span></span></button>
          <div class="uc-p">${t("uHint")}</div>
          <button class="uc-btn${open ? "" : " alt"}" type="button">${open ? (last ? t("uHide") : t("uPass", PEOPLE[turn + 1][0])) : t("uFlip")}</button>`;
        const flip = screen.querySelector(".uc-flip"), btn = screen.querySelector(".uc-btn");
        const reveal = () => { if (open) return; open = true; flip.classList.add("open"); btn.className = "uc-btn"; btn.textContent = last ? t("uHide") : t("uPass", PEOPLE[turn + 1][0]); };
        flip.onclick = reveal;
        btn.onclick = () => {
          if (!open) return reveal();
          flip.classList.remove("open");
          pass(() => { open = false; if (last) step = "vote"; else turn++; }, still.matches ? 0 : 380);
        };
      } else {
        const done = voted >= 0, got = voted === odd;
        screen.innerHTML = `
          <div><div class="uc-k">${t("uVoteK")}</div><div class="uc-h">${t("uVoteH")}</div></div>
          <div class="uc-table uc-vote"><img src="assets/demo/uc-table.webp" alt="">${seats(true)}</div>
          ${done ? `<div class="uc-result"><b>${got ? t("uGot") : t("uMiss")}</b><span>${got ? t("uGotSub", PEOPLE[odd][0], word(odd)) : t("uMissSub", PEOPLE[odd][0], word(odd))}</span></div>` : `<div class="uc-p">${t("uVoteP")}</div>`}
          <button class="uc-btn" type="button"${done ? "" : " hidden"}>${t("uAgain")}</button>`;
        screen.querySelectorAll("button.uc-seat").forEach(b => { b.onclick = () => vote(+b.dataset.i); });
        screen.querySelector(".uc-btn").onclick = () => pass(() => { deal(); step = "table"; });
      }
      if (!still.matches) replay(screen, "enter");
    }

    // The vote changes the table in place: the stamp lands on the chosen seat and every word turns up.
    function vote(i) {
      if (voted >= 0) return;
      voted = i;
      const table = screen.querySelector(".uc-table"), got = i === odd;
      table.classList.remove("uc-vote");
      table.querySelectorAll(".uc-seat").forEach((s, k) => {
        s.disabled = true;
        s.insertAdjacentHTML("beforeend", `<span class="wd${k === odd ? " odd" : ""}" style="animation-delay:${0.3 + k * 0.06}s">${word(k)}</span>`);
      });
      const seat = table.querySelectorAll(".uc-seat")[i];
      seat.classList.add("out");
      seat.querySelector(".av").insertAdjacentHTML("beforeend", `<span class="stamp ${got ? "und" : "civ"}">${t(got ? "uUnd" : "uCiv")}</span>`);
      screen.querySelector(".uc-p").outerHTML = `<div class="uc-result"><b>${got ? t("uGot") : t("uMiss")}</b><span>${got ? t("uGotSub", PEOPLE[odd][0], word(odd)) : t("uMissSub", PEOPLE[odd][0], word(odd))}</span></div>`;
      const again = screen.querySelector(".uc-btn");
      again.hidden = false;
      if (!still.matches) again.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: 600, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    }

    // The phone really goes round the table: it slides out to one side and comes back from the other.
    async function pass(change, delay = 0) {
      if (busy) return;
      busy = true;
      if (delay) await wait(delay);
      if (still.matches) { change(); render(); busy = false; return; }
      await phone.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(70px) rotate(9deg)", opacity: 0 }], { duration: 260, easing: "cubic-bezier(.5,0,.75,.4)" }).finished.catch(() => {});
      change(); render();
      await phone.animate([{ transform: "translateX(-70px) rotate(-9deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.2,.9,.3,1)" }).finished.catch(() => {});
      busy = false;
    }

    deal(); render();
    return { note: "uNote", start() {}, stop() {}, relabel: render };
  }

  const DEMOS = { wifora, accelero, tombola, undercover };
})();
