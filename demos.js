/* Small working versions of some projects. "Prova" opens one on a stage that takes the place of the
   left column (the whole screen on a phone). Each demo keeps the look of its own project, and anything
   that moves runs on the page clock from sky.js, so the sky and the demos draw in the same frames. */
(() => {
  const S = {
    it: {
      try: "Prova", watch: "Video", close: "Chiudi",
      gNote: "Tre plugin sviluppati da me, ripresi in gioco. Il video arriva da YouTube solo quando lo fai partire.",
      gPlay: n => `Guarda il video di ${n}`, gMore: "Scheda completa",
      gShelf: "Scaffali da cui si compra direttamente in gioco. Guardi un oggetto e accanto al mirino compaiono nome e prezzo; clicchi e scegli quanti prenderne.",
      gClaw: "Una claw machine a cui si gioca davvero. Paghi, il braccio scende, afferra una capsula e la porta allo scivolo. Ogni premio ha la sua probabilità.",
      gStream: "Dirette dentro il server. Piazzi una telecamera, vai in live e gli altri guardano quello che inquadri, anche dalle TV in gioco.",
      wNote: "Premi Avvia sul PC, poi Inquadra sul telefono: l'audio del PC arriva via Wi-Fi nel browser, senza installare niente. Quando il Wi-Fi perde dei pacchetti, Wifora li ricostruisce prima che si sentano.",
      wOff: "Pronto", wOffDetail: "I telefoni collegati sentiranno quello che suona sul PC.", wOn: "In onda", wNone: "Nessun telefono collegato", wOne: "Su 1 telefono",
      wStart: "Avvia", wStop: "Ferma", wModeAuto: "Automatica", wModeVideo: "Film e giochi", wModeWeak: "Wi-Fi debole",
      wHintAuto: "Il ritardo resta basso e cresce solo se il Wi-Fi perde pezzi.", wHintVideo: "Ritardo minimo, per andare a tempo con le immagini.", wHintWeak: "Mezzo secondo di ritardo, quasi nessuna interruzione.",
      wScanK: "Inquadra con il telefono", wSame: "PC e telefono sulla stessa rete", wGood: "iPhone: si sente bene",
      wWait: "Il PC non sta trasmettendo", wWaitDetail: "L'audio parte quando premi Avvia sul PC.", wScan: "Inquadra",
      wPlaying: "Stai ascoltando il PC", wPaused: "In pausa", wPause: "Pausa", wResume: "Riprendi", wSaved: n => n === 1 ? "1 pacchetto perso e recuperato" : `${n} pacchetti persi e recuperati`,
      aNote: "Premi Inizia sul telefono, poi tieni premuto: l'auto accelera. Se lasci, frena fino a fermarsi. Il telefono non sa cosa fa l'auto: riceve accelerazione e rotazione, come nel supporto, e il motore dell'app ricava velocità, curve e retromarcia.",
      aTitle: "Accelero o no?", aSub: "Metti il telefono nel supporto con lo schermo verso di te. Premi Inizia a veicolo fermo.",
      aStart: "Inizia", aCalib: "Tieni fermo il telefono", aCalibSub: "Ci vuole un secondo.", aEnd: "Termina",
      aHold: "Tieni premuto e vai", aBack: "Retro", aFront: "Avanti",
      aStop: "Fermo", aAcc: "Accelerando", aDec: "Frenando", aConst: "Costante",
      aListen: "In ascolto", aFwd: "Avanti", aRev: "Retromarcia", aL: "← Sinistra", aR: "Destra →",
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
      try: "Try it", watch: "Videos", close: "Close",
      gNote: "Three plugins I developed, filmed in game. The video loads from YouTube only when you play it.",
      gPlay: n => `Watch the ${n} video`, gMore: "Full details",
      gShelf: "Shop shelves you buy from in game. Look at an item and its name and price appear next to the crosshair; click and choose how many you want.",
      gClaw: "A claw machine you actually play. Pay, and the arm drops, grabs a capsule and carries it to the chute. Each prize has its own chance.",
      gStream: "Live streams inside the server. Place a camera, go live and the others watch what it films, even on in-game TVs.",
      wNote: "Press Start on the PC, then Scan on the phone: the PC's audio travels over Wi-Fi into the browser, with nothing to install. When the Wi-Fi drops packets, Wifora rebuilds them before you can hear it.",
      wOff: "Ready", wOffDetail: "Connected phones will hear whatever plays on this PC.", wOn: "On air", wNone: "No phone connected", wOne: "On 1 phone",
      wStart: "Start", wStop: "Stop", wModeAuto: "Automatic", wModeVideo: "Films and games", wModeWeak: "Weak Wi-Fi",
      wHintAuto: "The delay stays low and grows only if the Wi-Fi loses pieces.", wHintVideo: "Shortest delay, to stay in time with the picture.", wHintWeak: "Half a second of delay, almost no gaps.",
      wScanK: "Scan with your phone", wSame: "PC and phone on the same network", wGood: "iPhone: sounds good",
      wWait: "The PC is not on air", wWaitDetail: "The sound begins when you press Start on the PC.", wScan: "Scan",
      wPlaying: "You are hearing the PC", wPaused: "Paused", wPause: "Pause", wResume: "Resume", wSaved: n => n === 1 ? "1 lost packet recovered" : `${n} lost packets recovered`,
      aNote: "Press Start on the phone, then hold: the car accelerates. Let go and it brakes to a stop. The phone is not told what the car does: it gets acceleration and rotation, as it would in its mount, and the app's engine works out speed, turns and reverse.",
      aTitle: "Accelero o no?", aSub: "Put the phone in its mount with the screen facing you. Press Start while the vehicle is still.",
      aStart: "Start", aCalib: "Keep the phone still", aCalibSub: "It takes one second.", aEnd: "End",
      aHold: "Hold to drive", aBack: "Reverse", aFront: "Forward",
      aStop: "Stopped", aAcc: "Accelerating", aDec: "Braking", aConst: "Steady",
      aListen: "Listening", aFwd: "Forward", aRev: "Reverse", aL: "← Left", aR: "Right →",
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
  const named = n => window.EXTRA_NAMES?.[n]?.() ?? NAMES[n];
  const NAMES = { gmdi: "GMDIDevelopment", wifora: "Wifora", accelero: "Accelero o no?", tombola: "Tombola 5AIN", undercover: "Undercover" };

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
    tries.forEach(b => { const on = cur?.btn === b; if (!b.dataset.own) b.textContent = t(on ? "close" : b.dataset.label || "try"); b.setAttribute("aria-expanded", on); });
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
    if (d.api.fluid) fit.classList.add("fluid");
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
    const d = cur.demo;
    if (d.api.fluid) return;                                    // laid out by CSS, never scaled
    const h = d.box.offsetHeight;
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
      title.textContent = named(name);
      note.textContent = d.api.noteText?.() ?? t(d.api.note);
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
    if (cur) { title.textContent = named(cur.name); note.textContent = cur.demo.api.noteText?.() ?? t(cur.demo.api.note); }
    Object.values(cache).forEach(d => d.api.relabel?.());
  });
  label();

  /* ---------- Wifora 2: the PC goes on air, the phone scans the code and plays it ---------- */

  function wifora(root, narrow) {
    const LOGO = '<img src="assets/demo/wifora-logo.svg" alt="" width="26" height="17">';
    const MODES = ["Auto", "Video", "Weak"];
    html(root, `
      <div class="wf${narrow ? " narrow" : ""}">
        <div class="wf-pc">
          <div class="wf-air">
            <div class="wf-brand">${LOGO}Wifora</div>
            <div class="wf-title"><b></b><button class="wf-stop" type="button"><i aria-hidden="true"></i><span data-t="wStop"></span></button></div>
            <div class="wf-soft wf-detail" aria-live="polite"></div>
            <div class="wf-play-area"><button class="wf-start" type="button"><i aria-hidden="true"></i><span data-t="wStart"></span></button><canvas aria-hidden="true"></canvas></div>
            <div class="wf-modes" role="radiogroup">${MODES.map((m, i) => `<button type="button" role="radio" data-m="${i}" data-t="wMode${m}"></button>`).join("")}</div>
            <div class="wf-soft wf-hint"></div>
          </div>
          <div class="wf-side">
            <div class="wf-qr"><img src="assets/demo/wifora-codice.svg" alt="" width="92" height="92"></div>
            <div><b data-t="wScanK"></b><div class="wf-code">K7MP4X</div><div class="wf-state"></div></div>
          </div>
        </div>
        <div class="wf-phone"><div class="wf-screen" aria-live="polite"></div></div>
      </div>`);
    const $ = s => root.querySelector(s);
    const box = root.firstElementChild, air = $(".wf-air"), qr = $(".wf-qr"), phone = $(".wf-phone"), screen = $(".wf-screen"), canvas = $("canvas"), ctx = canvas.getContext("2d");
    const modes = [...root.querySelectorAll(".wf-modes button")];
    let live = false, link = "wait", playing = false, mode = 0, timers = [], audio = null, active = false, saved = 0, savedAt = 0, moved = 0;
    const BARS = 34, levels = new Float32Array(BARS);
    const later = (fn, ms) => timers.push(setTimeout(fn, still.matches ? 0 : ms));

    function renderPC() {
      air.classList.toggle("on", live);
      $(".wf-title b").textContent = t(live ? "wOn" : "wOff");
      $(".wf-detail").textContent = t(!live ? "wOffDetail" : link === "on" ? "wOne" : "wNone");
      $(".wf-stop").hidden = !live;
      $(".wf-start").hidden = live;
      modes.forEach((b, i) => { b.setAttribute("aria-checked", i === mode); });
      $(".wf-hint").textContent = t("wHint" + MODES[mode]);
      $(".wf-state").textContent = t(link !== "on" ? "wSame" : playing ? "wGood" : "wPaused");
    }
    function renderPhone() {
      phone.classList.toggle("on", link === "on" && playing);
      if (link === "wait") screen.innerHTML = `<b data-t="wWait"></b><div class="wf-soft" data-t="wWaitDetail"></div>`;
      else if (link === "ready" || link === "scan") screen.innerHTML = `<div class="wf-cam"><img src="assets/demo/wifora-codice.svg" alt="" width="84" height="84"></div><button class="wf-scan" type="button" data-t="wScan"></button>`;
      else {
        screen.innerHTML = `<b></b><button class="wf-toggle" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M8 4.5v15l12-7.5z"/><path class="pause" d="M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z"/></svg><span></span></button><div class="wf-soft wf-saved"></div>`;
        screen.querySelector("button").onclick = () => (playing ? pause() : play());
        playState();
      }
      texts(screen);
      const scan = screen.querySelector(".wf-scan");
      if (scan) scan.onclick = connect;
      if (!still.matches) replay(screen, "wf-swap");
    }
    function playState() {
      if (link !== "on") return;
      phone.classList.toggle("on", playing);
      screen.querySelector("b").textContent = t(playing ? "wPlaying" : "wPaused");
      screen.querySelector(".wf-toggle span").textContent = t(playing ? "wPause" : "wResume");
      savedText();
      renderPC();
    }
    function savedText() {
      const el = screen.querySelector(".wf-saved");
      if (el) el.textContent = saved ? t("wSaved", saved) : "";
    }

    $(".wf-start").onclick = () => { live = true; link = "ready"; renderPC(); renderPhone(); };
    $(".wf-stop").onclick = stopAll;
    modes.forEach((b, i) => { b.onclick = () => { mode = i; renderPC(); }; });
    $(".wf-modes").addEventListener("keydown", e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      mode = (mode + d + 3) % 3; renderPC(); modes[mode].focus();
    });

    function connect() {
      if (link !== "ready") return;
      link = "scan";
      audio ||= music();                                        // made inside the tap, or a phone would keep it silent
      audio?.wake();
      screen.querySelector(".wf-cam").classList.add("scan");
      qr.classList.add("scan");
      screen.querySelector(".wf-scan").disabled = true;
      later(() => { link = "on"; saved = 0; qr.classList.remove("scan"); renderPhone(); play(); }, 850);
    }
    function play() { audio ||= music(); audio?.start(); playing = true; savedAt = 0; playState(); }
    function pause() { audio?.stop(); playing = false; playState(); }
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });
    function stopAll() {
      timers.forEach(clearTimeout); timers = [];
      audio?.stop();
      playing = live = false; link = "wait"; qr.classList.remove("scan");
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
        wake() { ctx.resume(); },
        start(v = 0.8) {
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
        level() {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const d of data) sum += ((d - 128) / 128) ** 2;
          return Math.min(1, Math.sqrt(sum / data.length) * 5);
        },
      };
    }

    // The bars are the loudness of the last seconds, like in the app. A silent PC is a flat row of dots.
    function bars() {
      const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(3, (devicePixelRatio || 1) * 1.2);
      if (!w) return;
      if (canvas.width !== Math.round(w * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      const gap = w / BARS, wide = gap * 0.5;
      levels.forEach((l, i) => { const tall = Math.max(wide, l * h); ctx.beginPath(); ctx.roundRect(i * gap, (h - tall) / 2, wide, tall, wide / 2); ctx.fill(); });
    }
    function tick(dt, ts) {
      if (ts - moved > 75) {
        moved = ts;
        levels.copyWithin(0, 1);
        const wave = 0.5 + 0.34 * Math.sin(ts / 620) + 0.14 * Math.sin(ts / 170);
        levels[BARS - 1] = live ? Math.max(0.08, playing && audio ? Math.min(1, audio.level() * 1.5) : wave) : 0;
        bars();
      }
      if (playing) {
        savedAt += dt;
        if (savedAt > 2.4) { savedAt = 0; saved += 1 + Math.floor(Math.random() * 4); savedText(); }
      }
    }

    renderPC(); renderPhone();
    return {
      note: "wNote",
      start() { if (!active) { active = true; clock.add(tick); } },
      stop() { active = false; clock.remove(tick); stopAll(); },
      relabel() { texts(root); renderPC(); if (link !== "scan") renderPhone(); },
    };
  }

  /* ---------- Accelero: a road runs around the phone, and the phone only knows what its sensors feel ---------- */

  function accelero(root, narrow) {
    const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const INFO = svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>');
    // The road: a rounded rectangle, 340 × 540. X, Y, B, R describe its centre line.
    const X = 24, Y = 24, B = 516, E = 316, R = 76, ARC = R * Math.PI / 2, UP = B - Y - 2 * R, ACROSS = E - X - 2 * R;
    const LAP = 2 * (UP + ACROSS) + 4 * ARC;
    const ring = `<rect x="${X}" y="${Y}" width="${E - X}" height="${B - Y}" rx="${R}"/>`;
    html(root, `
      <div class="ac${narrow ? " narrow" : ""}">
        <div class="ac-scene">
          <svg class="ac-road" viewBox="0 0 340 540" aria-hidden="true"><g class="edge">${ring}</g><g class="tar">${ring}</g><g class="dash">${ring}</g></svg>
          <div class="ac-car" aria-hidden="true"><i class="ac-beam"></i><img src="assets/demo/accelero-auto.webp" alt="" width="28" height="52" draggable="false"><i class="ac-wash"></i><i class="ac-stop"></i><i class="ac-stop"></i><i class="ac-rev"></i><i class="ac-rev"></i></div>
          <div class="ac-phone ac-idle">
            <div class="ac-cues" aria-hidden="true" hidden><div></div><div></div><div></div><div></div></div>
            <div class="ac-head"><span>${INFO}</span><span class="ac-phase"></span><button class="ac-end" type="button" data-t="aEnd"></button></div>
            <div class="ac-main" aria-live="polite"></div>
            <div class="ac-foot"></div>
          </div>
        </div>
        <div class="ac-tools"><button class="ac-pb ac-gas" type="button" data-t="aHold"></button><button class="ac-pb ac-gear" type="button"></button></div>
      </div>`);
    const $ = s => root.querySelector(s);
    const box = root.firstElementChild, phone = $(".ac-phone"), cues = $(".ac-cues"), rows = [...cues.children], main = $(".ac-main"), foot = $(".ac-foot"), phaseEl = $(".ac-phase");
    const car = $(".ac-car"), gas = $(".ac-gas"), gearBtn = $(".ac-gear");
    const LABEL = { stop: "aStop", acc: "aAcc", dec: "aDec", const: "aConst" };
    const STEP = 1 / 60;
    let fmt, phase = "idle", kit = null, motion = null, engine = null, active = false, hover = false;
    let holding = false, gear = 1, want = 1, rest = 0;
    let time = 0, debt = 0, s = 90, v = 0, a = 0, yaw = 0, rough = [0, 0, 0], past = [], fixAt = 0;
    let shown = "stop", printed = 0, span = 0;
    Promise.all([import("./accelero/engine.mjs"), import("./accelero/cues.mjs")]).then(([e, c]) => { kit = { ...e, ...c }; }, () => {});

    // Where the car is after `d` pixels, counterclockwise from the bottom of the right side.
    function place(d) {
      d = ((d % LAP) + LAP) % LAP;
      const legs = [[E, B - R, UP, 0], [E - R, Y, ACROSS, 1], [X, Y + R, UP, 2], [X + R, B, ACROSS, 3]];
      for (const [x, y, len, k] of legs) {
        const h = -k * Math.PI / 2, dx = Math.sin(h), dy = -Math.cos(h);
        if (d <= len) return { x: x + dx * d, y: y + dy * d, h, bend: false };
        d -= len;
        if (d <= ARC) {
          const th = d / R, cx = x + dx * len - Math.cos(h) * R, cy = y + dy * len - Math.sin(h) * R;
          return { x: cx + R * Math.cos(h - th), y: cy + R * Math.sin(h - th), h: h - th, bend: true };
        }
        d -= ARC;
      }
    }
    function drawCar() {
      const p = place(s);
      car.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) rotate(${(p.h * 180 / Math.PI).toFixed(2)}deg)`;
    }

    function setPhase(p) {
      phase = p;
      phone.classList.toggle("ac-idle", p === "idle");
      phone.classList.toggle("ac-calib", p === "calib");
      box.classList.toggle("off", p !== "live");
      gas.disabled = gearBtn.disabled = p !== "live";
      if (p !== "live") { hold(false); cues.hidden = true; }
      if (p === "idle") {
        delete phone.dataset.tone;
        v = a = yaw = 0; gear = want = 1; engine = null;
        car.className = "ac-car";
        gearText();
        main.innerHTML = `<div class="ac-title" data-t="aTitle"></div><div class="ac-sub" data-t="aSub"></div>`;
        foot.innerHTML = `<button class="ac-pb go" type="button" data-t="aStart"></button>`;
        foot.firstElementChild.onclick = begin;
      } else if (p === "calib") {
        main.innerHTML = `<div class="ac-title" data-t="aCalib"></div><div class="ac-sub" data-t="aCalibSub"></div>`;
        foot.innerHTML = "";
      } else {
        main.innerHTML = `
          <div class="ac-kmh"><span>0</span><small>km/h</small></div>
          <div class="ac-label"></div>
          <div class="ac-val"><span>0,0</span><small>m/s²</small></div>
          <div class="ac-gauge" aria-hidden="true"><div class="ac-track"><i></i><i></i></div><b></b></div>`;
        shown = "";
        printed = 0;
      }
      texts(phone);
      if (!still.matches) replay(main, "ac-swap");
    }
    function begin() {
      if (!kit) return;
      engine = kit.createEngine();
      motion = new kit.CueMotion();
      time = debt = fixAt = 0; past = [];
      setPhase("calib");
    }
    $(".ac-end").onclick = () => setPhase("idle");

    function hold(on) { holding = on; box.classList.toggle("hold", on); }
    function gearText() { gearBtn.textContent = t(want > 0 ? "aBack" : "aFront"); }
    // The gear goes in only when the car is still: before that it brakes by itself.
    gearBtn.onclick = () => { want = -want; hold(false); gearText(); };

    box.addEventListener("pointerdown", e => {
      if (e.button || e.target.closest("button:not(.ac-gas)")) return;
      if (phase !== "live") {                                   // not driving yet: point at the button that starts
        const go = foot.querySelector(".ac-pb");
        if (go && !still.matches) replay(go, "ac-nudge");
        return;
      }
      e.preventDefault();
      gas.focus({ preventScroll: true });
      hold(true);
      try { box.setPointerCapture(e.pointerId); } catch {}
    });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) box.addEventListener(ev, () => hold(false));
    box.addEventListener("contextmenu", e => e.preventDefault());
    root.addEventListener("pointerenter", () => { hover = true; });
    root.addEventListener("pointerleave", () => { hover = false; });
    const onKey = on => e => {
      if (phase !== "live" || e.altKey || e.ctrlKey || e.metaKey) return;
      const here = document.activeElement;
      const pressed = e.key === "ArrowUp" ? hover || root.contains(here) || here === title : (e.key === " " || e.key === "Enter") && here === gas;
      if (!on && holding && ["ArrowUp", " ", "Enter"].includes(e.key)) return hold(false);
      if (!on || !pressed) return;
      e.preventDefault();
      hold(true);
    };
    const down = onKey(true), up = onKey(false), away = () => hold(false);

    // One sixtieth of a second of driving, then what a phone in its mount would measure.
    function step() {
      const push = holding && want === gear && phase === "live", top = gear > 0 ? 12.5 : 4;
      let target = 0;
      if (push) target = gear * (gear > 0 ? 2.9 : 1.5) * (1 - Math.abs(v) / top);
      else if (v) target = -Math.sign(v) * 3.2;
      a += (target - a) * (1 - Math.exp(-STEP / 0.13));
      const before = v;
      v += a * STEP;
      if (!push && before * v <= 0) v = a = 0;
      rest = v ? 0 : rest + STEP;
      if (want !== gear && rest > 0.5) gear = want;
      s += v * 15 * STEP;
      const bend = place(s).bend ? v / (v > 0 ? 42 : 11) : 0;
      yaw += (bend - yaw) * (1 - Math.exp(-STEP / 0.12));
      const shake = 0.015 + (v ? 0.16 : 0);
      rough = rough.map(n => n * 0.55 + (Math.random() - 0.5) * shake * 2);
      time += STEP;
      engine.feed(time, [-v * yaw + rough[0], 9.81 + rough[1], -a + rough[2]], [0.02 * rough[0], yaw + 0.02 * rough[1], 0.02 * rough[2]]);
      past.push(Math.abs(v));
      if (past.length > 25) past.shift();
      if (time > fixAt) { fixAt = time + 0.5; engine.gps({ now: time, t: time, speed: past[0], accuracy: 5 }); }
    }

    function tick(dt, ts) {
      if (!engine) return;
      debt = Math.min(0.1, debt + dt);
      while (debt >= STEP) { step(); debt -= STEP; }
      const r = engine.read();
      if (phase === "calib") { if (r.phase === "live") setPhase("live"); return; }
      drawCar();
      const lights = "ac-car on" + (v && !(holding && want === gear) ? " brake" : "") + (gear < 0 ? " back" : "");
      if (car.className !== lights) car.className = lights;

      const label = main.querySelector(".ac-label");
      if (r.state !== shown) {
        shown = r.state;
        phone.dataset.tone = shown;
        label.textContent = t(LABEL[shown]);
        if (!still.matches) label.animate([{ transform: "translateY(3px)" }, { transform: "none" }], { duration: 115, easing: "ease-out" });
      }
      const along = r.direction < 0 ? -r.a : r.a;
      if (ts - printed > 100) {                                 // numbers a person can read: ten a second
        printed = ts;
        main.querySelector(".ac-kmh span").textContent = r.speed === null ? "–" : Math.round(r.speed * 3.6);
        main.querySelector(".ac-val span").textContent = fmt.format(Math.abs(along) < 0.05 ? 0 : along);
      }
      const size = Math.max(-1, Math.min(1, along / 4)), [gn, gp] = main.querySelectorAll(".ac-track i");
      gp.style.transform = `scaleX(${Math.max(0, size).toFixed(3)})`;
      gn.style.transform = `scaleX(${Math.max(0, -size).toFixed(3)})`;
      const head = t(r.turn > 0 ? "aR" : r.turn < 0 ? "aL" : !r.direction ? "aListen" : r.direction < 0 ? "aRev" : "aFwd");
      if (phaseEl.textContent !== head) phaseEl.textContent = head;
      const side = r.turn > 0 ? "right" : r.turn < 0 ? "left" : "";
      if (cues.dataset.turn !== side) cues.dataset.turn = side;
      if (cues.hidden !== still.matches) cues.hidden = still.matches;
      if (still.matches) return;
      motion.advance(dt, r);
      span ||= cues.offsetHeight;
      rows.forEach((row, i) => {
        const { x, y, opacity } = motion.row(i, rows.length);
        row.style.transform = `translate3d(${(x * 9).toFixed(2)}px, ${(y * span).toFixed(2)}px, 0)`;
        row.style.opacity = opacity.toFixed(3);
      });
    }

    function relabel() {
      fmt = new Intl.NumberFormat(lang() === "it" ? "it-IT" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
      texts(root);
      gearText();
      shown = ""; printed = 0;
    }
    relabel();
    setPhase("idle");
    drawCar();
    return {
      note: "aNote",
      start() {
        if (active) return;
        active = true;
        addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("blur", away);
        clock.add(tick);
      },
      stop() {
        active = false;
        clock.remove(tick);
        removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", away);
        setPhase("idle");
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

  /* ---------- GMDIDevelopment: the plugins, filmed in game ---------- */

  function gmdi(root) {
    const PLUGINS = [["GMDIShelf", "gShelf", "blV9o5qbDbM"], ["GMDIClaw", "gClaw", "KVqdgqrhDGw"], ["GMDIStreaming", "gStream", "nTzff48-G9M"]];
    let at = 0;
    root.innerHTML = `
      <div class="gm">
        <div class="gm-screen"></div>
        <div class="gm-names">${PLUGINS.map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`).join("")}</div>
        <p class="gm-text"></p>
        <a class="gm-more" target="_blank" rel="noopener"></a>
      </div>`;
    const screen = root.querySelector(".gm-screen"), names = [...root.querySelectorAll(".gm-names button")];
    const text = root.querySelector(".gm-text"), more = root.querySelector(".gm-more");

    function words() {
      const [name, key] = PLUGINS[at];
      text.textContent = t(key);
      more.textContent = t("gMore");
      more.href = `https://gmdidevelopment.store/plugins#${name.toLowerCase()}`;
      screen.querySelector("button")?.setAttribute("aria-label", t("gPlay", name));
    }
    function show(i) {
      at = i;
      names.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      screen.innerHTML = `<button type="button"><img src="assets/demo/${PLUGINS[i][0].toLowerCase()}.webp" alt="" width="960" height="540"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31"/><path d="M26 21.5v21L43.5 32z"/></svg></button>`;
      screen.firstChild.addEventListener("click", play);
      words();
    }
    function play() {
      const [name, , id] = PLUGINS[at];
      const f = Object.assign(document.createElement("iframe"), {
        title: name, allow: "autoplay; encrypted-media; fullscreen; picture-in-picture", allowFullscreen: true,
        referrerPolicy: "strict-origin-when-cross-origin",
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=${lang()}`,
      });
      screen.replaceChildren(f);
      f.focus();
    }
    names.forEach((b, i) => b.addEventListener("click", () => { if (i !== at || !screen.querySelector("iframe")) show(i); }));
    show(0);
    return { note: "gNote", fluid: true, start() {}, stop() { show(at); }, relabel: words };      // closing also stops the video
  }

  const DEMOS = { ...window.EXTRA_DEMOS, gmdi, wifora, accelero, tombola, undercover };
})();
