(() => {
  const BORN = new Date(2008, 2, 4); // local midnight
  const DAY = 86400000;

  const T = {
    it: {
      locale: "it-IT",
      lead: "Ho {age} e frequento il quinto anno di Informatica e Telecomunicazioni all'IIS Mazzone di Roccella Ionica.",
      ageLabel: n => `${n} anni`,
      bio: "Ho imparato Java scrivendo plugin per Minecraft; ora mi sto concentrando su reti neurali e LLM. Dopo il diploma probabilmente farò Ingegneria Informatica a Cosenza, anche se il sogno sarebbe diventare pilota. Mi piacciono la matematica, la chimica e l'astronomia.",
      projects: "progetti",
      path: "percorso",
      wifora: "L'audio del PC Windows su telefoni e tablet via Wi-Fi, senza installare app.",
      site: "sito",
      source: "codice",
      personal: "uso personale",
      quiz: "Il mio allenatore per i quiz della patente, con apprendimento guidato.",
      scryvia: "Ci sto lavorando.",
      gmdi: "Plugin e texture per server Minecraft roleplay. L'ultimo è GMDIStreaming.",
      school: "scuola",
      capolavoro: "Un'app in Java stile Duolingo, ma sull'educazione civica.",
      more: "altro su GitHub",
      kSchool: "scuola",
      vSchool: "Informatica e Telecomunicazioni, dal 2022. Maturità nel 2027.",
      kPcto: "PCTO",
      hPcto: "Fenles, Spagna",
      vPcto: "Due settimane in un'azienda che sviluppa software per eventi e ristoranti.",
      kEnglish: "inglese",
      kContests: "gare",
      hContests: "Olimpiadi di Matematica e di Astronomia",
      vContests: "Partecipato, mai passato il turno. Pura sfortuna, ovviamente.",
      cv: "CV in arrivo, Europass permettendo",
      copied: "Username Discord copiato: GabryOsas",
      tabsAria: "Sezioni",
      langBtn: "EN",
      langAria: "Switch to English",
      spoiler: "niente spoiler",
      close: "Chiudi",
      title: n => `${n} anni, in altre unità`,
      planetsTitle: "e su altri pianeti avrei…",
      rows: {
        seconds: "secondi",
        minutes: "minuti",
        hours: "ore",
        days: "giorni",
        beats: "battiti del cuore (circa)",
        spins: "rotazioni della Terra",
        orbits: "giri intorno al Sole",
        kmSun: "km percorsi attorno al Sole",
        kmGal: "km percorsi nella Via Lattea",
        moons: "lune piene",
        galactic: "di un anno galattico",
      },
      planets: { mercury: "Mercurio", venus: "Venere", mars: "Marte", jupiter: "Giove", saturn: "Saturno", neptune: "Nettuno" },
      yearsUnit: "anni",
      light: (passed, next, eta) =>
        `La luce partita dalla Terra il giorno in cui sono nato ha già superato <b>${passed}</b> e arriverà a <b>${next}</b> tra circa ${eta}.`,
      eta: n => (n <= 1 ? "un anno" : `${n} anni`),
      moon: "Luna",
      phases: ["nuova", "crescente", "primo quarto", "gibbosa crescente", "piena", "gibbosa calante", "ultimo quarto", "calante"],
    },
    en: {
      locale: "en-GB",
      lead: "I'm {age} and in my final year of Computer Science &amp; Telecommunications at IIS Mazzone in Roccella Ionica, Italy.",
      ageLabel: n => `${n} years old`,
      bio: "I learned Java by writing Minecraft plugins; now I'm focusing on neural networks and LLMs. After school I'll most likely study Computer Engineering in Cosenza, though my dream would be to become a pilot. I love maths, chemistry and astronomy.",
      projects: "projects",
      path: "background",
      wifora: "Your Windows PC's audio on phones and tablets over Wi-Fi, no app to install.",
      site: "website",
      source: "source",
      personal: "personal",
      quiz: "My own trainer for the driving theory test, with guided learning.",
      scryvia: "Working on it.",
      gmdi: "Plugins and textures for Minecraft roleplay servers. The latest is GMDIStreaming.",
      school: "school",
      capolavoro: "My final-year school project: a Duolingo-style Java app about civic education.",
      more: "more on GitHub",
      kSchool: "school",
      vSchool: "Computer Science &amp; Telecommunications, since 2022. Graduating in 2027.",
      kPcto: "internship",
      hPcto: "Fenles, Spain",
      vPcto: "Two weeks at a company that builds software for events and restaurants.",
      kEnglish: "english",
      kContests: "contests",
      hContests: "Maths and Astronomy Olympiads",
      vContests: "Took part, never made it past the first round. Pure bad luck, obviously.",
      cv: "CV coming soon, if Europass cooperates",
      copied: "Discord username copied: GabryOsas",
      tabsAria: "Sections",
      langBtn: "IT",
      langAria: "Passa all'italiano",
      spoiler: "no spoilers",
      close: "Close",
      title: n => `${n} years, in other units`,
      planetsTitle: "and on other planets I'd be…",
      rows: {
        seconds: "seconds",
        minutes: "minutes",
        hours: "hours",
        days: "days",
        beats: "heartbeats (roughly)",
        spins: "Earth rotations",
        orbits: "trips around the Sun",
        kmSun: "km travelled around the Sun",
        kmGal: "km travelled through the Milky Way",
        moons: "full moons",
        galactic: "of a galactic year",
      },
      planets: { mercury: "Mercury", venus: "Venus", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn", neptune: "Neptune" },
      yearsUnit: "years",
      light: (passed, next, eta) =>
        `The light that left Earth on the day I was born has already passed <b>${passed}</b> and will reach <b>${next}</b> in about ${eta}.`,
      eta: n => (n <= 1 ? "a year" : `${n} years`),
      moon: "Moon",
      phases: ["new", "waxing crescent", "first quarter", "waxing gibbous", "full", "waning gibbous", "last quarter", "waning crescent"],
    },
  };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  let lang = store.get("lang") || ((navigator.language || "it").toLowerCase().startsWith("it") ? "it" : "en");

  const $ = s => document.querySelector(s);
  const panel = $("#age-panel");

  function ageYears(now = new Date()) {
    let a = now.getFullYear() - BORN.getFullYear();
    const hadBirthday = now.getMonth() > BORN.getMonth() || (now.getMonth() === BORN.getMonth() && now.getDate() >= BORN.getDate());
    return hadBirthday ? a : a - 1;
  }

  /* ---------- i18n ---------- */

  function render() {
    const t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const k = el.dataset.i18n;
      if (k === "lead") {
        const open = !panel.hidden;
        el.innerHTML = t.lead.replace(
          "{age}",
          `<button class="age" type="button" aria-expanded="${open}" aria-controls="age-panel">${t.ageLabel(ageYears())}</button>`
        );
      } else if (t[k] != null) {
        el.innerHTML = t[k];
      }
    });
    document.querySelectorAll(".redacted").forEach(el => (el.title = t.spoiler));
    $(".age-close").setAttribute("aria-label", t.close);
    $(".tabs").setAttribute("aria-label", t.tabsAria);
    const lb = $("#lang");
    lb.textContent = t.langBtn;
    lb.setAttribute("aria-label", t.langAria);
    $("#year").textContent = new Date().getFullYear();
    buildPanel();
    renderMoon();
  }

  $("#lang").addEventListener("click", () => {
    lang = lang === "it" ? "en" : "it";
    store.set("lang", lang);
    render();
  });

  /* ---------- tabs ---------- */

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function selectTab(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) selectTab(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- age easter egg ---------- */

  const SID_DAY = 86164.0905;           // s, one Earth rotation
  const SID_YEAR = 365.256363 * DAY;    // ms
  const SYNODIC = 29.530588853 * DAY;   // ms
  const GAL_YEAR = 225e6 * 365.25 * DAY;
  const PLANETS = { mercury: 87.969, venus: 224.701, mars: 686.98, jupiter: 4332.59, saturn: 10759.22, neptune: 60190 };
  const STARS = [
    ["Proxima Centauri", 4.25], ["Sirius", 8.6], ["Procyon", 11.5], ["Altair", 16.7],
    ["Vega", 25.0], ["Arcturus", 36.7], ["Capella", 42.9], ["Aldebaran", 65.3],
  ];

  let timer = null;

  function buildPanel() {
    const t = T[lang];
    panel.querySelector('[data-age="title"]').textContent = t.title(ageYears());
    panel.querySelector('[data-age="planets"]').textContent = t.planetsTitle;
    $("#age-list").innerHTML = Object.keys(t.rows)
      .map(k => `<div><dt>${t.rows[k]}</dt><dd data-k="${k}"></dd></div>`).join("");
    $("#age-planets").innerHTML = Object.keys(PLANETS)
      .map(k => `<div><dt>${t.planets[k]}</dt><dd data-p="${k}"></dd></div>`).join("");
    tick();
  }

  function tick() {
    const t = T[lang];
    const ms = Date.now() - BORN.getTime();
    const s = ms / 1000;
    const int = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 0 });
    const dec = d => new Intl.NumberFormat(t.locale, { minimumFractionDigits: d, maximumFractionDigits: d });

    const v = {
      seconds: int.format(Math.floor(s)),
      minutes: int.format(Math.floor(s / 60)),
      hours: int.format(Math.floor(s / 3600)),
      days: int.format(Math.floor(ms / DAY)),
      beats: "≈ " + int.format(s / 60 * 80),
      spins: int.format(Math.floor(s / SID_DAY)),
      orbits: dec(7).format(ms / SID_YEAR),
      kmSun: int.format(s * 29.78),
      kmGal: int.format(s * 230),
      moons: int.format(Math.floor(ms / SYNODIC)),
      galactic: dec(7).format(ms / GAL_YEAR * 100) + " %",
    };
    for (const k in v) { const el = panel.querySelector(`[data-k="${k}"]`); if (el) el.textContent = v[k]; }

    for (const k in PLANETS) {
      const el = panel.querySelector(`[data-p="${k}"]`);
      if (el) el.textContent = `${dec(2).format(ms / (PLANETS[k] * DAY))} ${t.yearsUnit}`;
    }

    const ly = ms / (365.25 * DAY);
    const passed = STARS.filter(([, d]) => d <= ly).pop();
    const next = STARS.find(([, d]) => d > ly);
    const light = $("#age-light");
    if (passed && next) {
      light.innerHTML = t.light(`${passed[0]}`, `${next[0]}`, t.eta(Math.max(1, Math.round(next[1] - ly))));
    }
  }

  function setPanel(open) {
    panel.hidden = !open;
    document.querySelectorAll(".age").forEach(b => b.setAttribute("aria-expanded", open));
    clearInterval(timer);
    if (open) { tick(); timer = setInterval(tick, 100); }
  }

  document.addEventListener("click", e => {
    if (e.target.closest(".age")) setPanel(panel.hidden);
    else if (e.target.closest(".age-close")) { setPanel(false); document.querySelector(".age")?.focus(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) setPanel(false); });

  /* ---------- copy ---------- */

  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  document.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = Object.assign(document.createElement("textarea"), { value: text });
        document.body.append(ta); ta.select();
        try { document.execCommand("copy"); } catch {}
        ta.remove();
      }
      showToast(T[lang].copied);
    });
  });

  /* ---------- moon phase ---------- */

  function renderMoon() {
    const t = T[lang];
    const ref = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
    const syn = 29.530588853;
    const age = (((Date.now() - ref) / DAY) % syn + syn) % syn;
    const p = age / syn; // 0 new → 0.5 full → 1 new
    const lit = Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100);
    const idx = Math.floor((p * 8 + 0.5)) % 8;

    const r = 6, rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
    const waxing = p < 0.5;
    const s1 = waxing ? 1 : 0;
    const s2 = waxing ? (p < 0.25 ? 0 : 1) : (p > 0.75 ? 1 : 0);
    const path = `M0,${-r} A${r},${r} 0 0 ${s1} 0,${r} A${rx.toFixed(2)},${r} 0 0 ${s2} 0,${-r}Z`;

    $("#moon").innerHTML =
      `<svg viewBox="-7 -7 14 14" aria-hidden="true"><circle r="6" fill="#2a2d33"/><path d="${path}" fill="#e7e4dd"/></svg>` +
      `${t.moon}: ${t.phases[idx]}, ${lit}%`;
  }

  /* ---------- Scryvia: a name that can't pick a handwriting ---------- */

  // font → size tweak, so thin scripts and chunky display faces look about the same size
  const FONTS = {
    "Caveat": 1.2, "Dancing Script": 1.1, "Pacifico": 0.95, "Homemade Apple": 0.85, "Permanent Marker": 0.95,
    "Shadows Into Light": 1.15, "Indie Flower": 1.05, "Satisfy": 1.1, "Great Vibes": 1.25, "Sacramento": 1.35,
    "Kalam": 1, "Reenie Beanie": 1.35, "La Belle Aurore": 1.05, "Nothing You Could Do": 0.95, "Cedarville Cursive": 1,
    "Mrs Saint Delafield": 1.4, "Rock Salt": 0.8, "Zeyada": 1.3, "Allura": 1.25, "Parisienne": 1.1,
    "Yellowtail": 1.1, "Kaushan Script": 1, "Marck Script": 1.1, "Playfair Display": 1, "UnifrakturMaguntia": 1.05,
    "Special Elite": 1, "Press Start 2P": 0.62, "Monoton": 0.85, "Cinzel": 0.95, "Lobster": 1.05,
    "Abril Fatface": 1, "Bodoni Moda": 1, "VT323": 1.3, "Silkscreen": 0.9, "Major Mono Display": 0.8,
    "Fraunces": 1, "Pinyon Script": 1.1, "Italianno": 1.4, "Meddon": 0.8, "Herr Von Muellerhoff": 1.4,
  };

  function startShapeshift() {
    const name = $("#scryvia-name");
    const card = name.closest(".item");
    if (!name || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const families = Object.keys(FONTS);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?" +
      families.map(f => "family=" + f.replace(/ /g, "+")).join("&") + "&text=Scryvia&display=block";
    document.head.append(link);

    let queue = [], last = "", visible = false, fast = false, t = null;
    const next = () => {
      if (!queue.length) queue = families.slice().sort(() => Math.random() - 0.5);
      let f = queue.pop();
      if (f === last && queue.length) f = queue.pop();
      last = f;
      name.style.fontFamily = `"${f}", var(--sans)`;
      name.style.fontSize = (FONTS[f] * 1.12).toFixed(3) + "em";
    };
    const loop = () => {
      clearTimeout(t);
      if (!visible) return;
      next();
      t = setTimeout(loop, fast ? 120 : 900);
    };

    link.onload = () => {
      Promise.allSettled(families.map(f => document.fonts.load(`16px "${f}"`, "Scryvia"))).then(() => {
        name.parentElement.classList.add("alive");
        new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(card);
      });
    };
    card.addEventListener("pointerenter", () => { fast = true; loop(); });
    card.addEventListener("pointerleave", () => { fast = false; });
  }

  // only fetch the fonts once the card is getting close to the screen
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { obs.disconnect(); startShapeshift(); }
  }, { rootMargin: "300px" }).observe($("#scryvia-name"));

  /* ---------- sky ---------- */

  const sky = $("#sky");
  function drawSky() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    sky.width = w * dpr; sky.height = h * dpr;
    const ctx = sky.getContext("2d");
    ctx.scale(dpr, dpr);
    let seed = 42;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const n = Math.round(w * h / 7000);
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h;
      const big = rnd() > 0.93;
      ctx.globalAlpha = big ? 0.35 + rnd() * 0.25 : 0.08 + rnd() * 0.2;
      ctx.fillStyle = rnd() > 0.85 ? "#f1d3b0" : "#dfe6f5";
      ctx.beginPath();
      ctx.arc(x, y, big ? 0.9 + rnd() * 0.4 : 0.4 + rnd() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  let rs, lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return; // ignore mobile address-bar resizes
    lastW = window.innerWidth;
    clearTimeout(rs); rs = setTimeout(drawSky, 150);
  });

  drawSky();
  render();
})();
