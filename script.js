(() => {
  const BORN = new Date(2008, 2, 4);
  const DAY = 86400000;
  const YEAR = 365.256363 * DAY;

  const T = {
    it: {
      study: "Frequento il quinto anno di Informatica e Telecomunicazioni all'IIS Mazzone di Roccella Ionica.",
      bio: "Programmo in Java da quando ho iniziato a sviluppare plugin per Minecraft, attività che oggi porto avanti con GMDIDevelopment. Al momento approfondisco il machine learning, in particolare reti neurali e modelli linguistici.",
      next: "Dopo il diploma intendo proseguire con Ingegneria Informatica. Mi interessano anche la matematica, la chimica, l'astronomia e il volo.",
      projects: "Progetti",
      path: "Percorso",
      site: "Sito",
      source: "Codice",
      channel: "Canale Telegram",
      gmdi: "Il mio studio: plugin, modelli 3D e texture per server Minecraft roleplay.",
      wifora: "Porta l'audio del PC Windows su telefoni e tablet tramite Wi-Fi, senza installare app. È open source.",
      accelero: "Web app per telefono: fissato in auto, usa i sensori per dire in tempo reale se stai accelerando o frenando.",
      open: "Apri",
      scryvia: "In sviluppo. Ne parlerò quando sarà pronto.",
      undercover: "Gioco di parole per gruppi, con un solo telefono da passarsi: qualcuno ha una parola diversa e va scoperto. Non è disponibile al pubblico.",
      quiz: "App per prepararmi all'esame di teoria della patente, con un percorso di studio guidato. È per uso personale.",
      capolavoro: "Progetto scolastico in Java: un'app ispirata a Duolingo per studiare educazione civica.",
      vSchool: "Informatica e Telecomunicazioni, dal 2022. Maturità nel 2027.",
      hPcto: "Fenles, Spagna",
      vPcto: "Due settimane di PCTO in un'azienda che sviluppa software per eventi e ristoranti.",
      vEnglish: "Certificazione di inglese, 2024.",
      hContests: "Olimpiadi di Matematica e di Astronomia",
      vContests: "Partecipato, mai passato il turno. Pura sfortuna, ovviamente.",
      cv: "CV in arrivo, Europass permettendo.",
      galaxy: "Via Lattea",
      copied: "Username Discord copiato: GabryOsas",
      tabsAria: "Sezioni",
      langBtn: "English",
      langAria: "Switch to English",
      ageHint: "Cambia unità di misura",
    },
    en: {
      study: "I'm in my final year of Computer Science and Telecommunications at IIS Mazzone in Roccella Ionica, Italy.",
      bio: "I have been programming in Java since I started developing Minecraft plugins, which I now do as GMDIDevelopment. I'm currently studying machine learning, with a focus on neural networks and language models.",
      next: "After school I plan to study Computer Engineering. I'm also interested in maths, chemistry, astronomy and aviation.",
      projects: "Projects",
      path: "Background",
      site: "Website",
      source: "Source code",
      channel: "Telegram channel",
      gmdi: "My studio: plugins, 3D models and textures for Minecraft roleplay servers.",
      wifora: "Plays your Windows PC's audio on phones and tablets over Wi-Fi, with no app to install. It's open source.",
      accelero: "A web app for phones: mounted in a car, it uses the sensors to tell in real time whether you are accelerating or braking.",
      open: "Open",
      scryvia: "In development. I'll talk about it when it's ready.",
      undercover: "A word game for groups, played by passing a single phone around: someone has a different word and has to be found out. It isn't publicly available.",
      quiz: "An app I use to prepare for the Italian driving theory test, with a guided study path. It's for personal use.",
      capolavoro: "A school project in Java: a Duolingo-inspired app for studying civic education.",
      vSchool: "Computer Science and Telecommunications, since 2022. Graduating in 2027.",
      hPcto: "Fenles, Spain",
      vPcto: "A two-week internship at a company that builds software for events and restaurants.",
      vEnglish: "English certificate, 2024.",
      hContests: "Maths and Astronomy Olympiads",
      vContests: "Took part, never made it past the first round. Pure bad luck, obviously.",
      cv: "CV coming soon, if Europass cooperates.",
      galaxy: "Milky Way",
      copied: "Discord username copied: GabryOsas",
      tabsAria: "Sections",
      langBtn: "Italiano",
      langAria: "Passa all'italiano",
      ageHint: "Change unit",
    },
  };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  let lang = store.get("lang") || ((navigator.language || "it").toLowerCase().startsWith("it") ? "it" : "en");

  const $ = s => document.querySelector(s);
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- i18n ---------- */

  function render() {
    const t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t[el.dataset.i18n]; });
    $(".tabs").setAttribute("aria-label", t.tabsAria);
    const lb = $("#lang");
    lb.textContent = t.langBtn;
    lb.setAttribute("aria-label", t.langAria);
    $("#year").textContent = new Date().getFullYear();
    age.title = t.ageHint;
    setAge(unit, false);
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

  /* ---------- age: every click says it in another unit ---------- */

  const age = $("#age");
  const SYNODIC = 29.530588853;
  const FULL_MOON = Date.UTC(2000, 0, 21, 4, 40);

  function fullYears(now) {
    const n = now.getFullYear() - BORN.getFullYear();
    const had = now.getMonth() > BORN.getMonth() || (now.getMonth() === BORN.getMonth() && now.getDate() >= BORN.getDate());
    return had ? n : n - 1;
  }

  // Whole sentences, one per unit and language, so the grammar is always right.
  const UNITS = {
    years:    { it: v => `Ho ${v.years} anni.`, en: v => `I'm ${v.years} years old.` },
    months:   { it: v => `Sono al mondo da ${v.months} mesi.`, en: v => `I've been around for ${v.months} months.` },
    weeks:    { it: v => `Sono al mondo da circa ${v.weeks} settimane.`, en: v => `I've been around for about ${v.weeks} weeks.` },
    days:     { it: v => `Sono al mondo da circa ${v.days} giorni.`, en: v => `I've been around for about ${v.days} days.` },
    hours:    { it: v => `Sono al mondo da circa ${v.hours} mila ore.`, en: v => `I've been around for about ${v.hours} thousand hours.` },
    seconds:  { it: v => `Sono al mondo da ${v.seconds} milioni di secondi.`, en: v => `I've been around for ${v.seconds} million seconds.` },
    heart:    { it: v => `Il mio cuore ha battuto ${v.beats} milioni di volte.`, en: v => `My heart has beaten ${v.beats} million times.` },
    sleep:    { it: v => `Ho passato circa ${v.sleep} anni a dormire.`, en: v => `I've spent about ${v.sleep} years asleep.` },
    moons:    { it: v => `Ho vissuto ${v.moons} lune piene.`, en: v => `I've lived through ${v.moons} full moons.` },
    orbits:   { it: v => `Ho completato ${v.years} giri intorno al Sole.`, en: v => `I've completed ${v.years} laps of the Sun.` },
    distance: { it: v => `Ho fatto ${v.km} miliardi di km intorno al Sole.`, en: v => `I've gone ${v.km} billion km around the Sun.` },
    mercury:  { it: v => `Su Mercurio avrei ${v.mercury} anni.`, en: v => `On Mercury I'd be ${v.mercury} years old.` },
    venus:    { it: v => `Su Venere avrei ${v.venus} anni.`, en: v => `On Venus I'd be ${v.venus} years old.` },
    mars:     { it: v => `Su Marte avrei ${v.mars} anni.`, en: v => `On Mars I'd be ${v.mars} years old.` },
    saturn:   { it: () => "Su Saturno non avrei ancora un anno.", en: () => "On Saturn I wouldn't be one yet." },
  };

  function sentence(key) {
    const now = new Date(), ms = now - BORN, days = ms / DAY;
    const f = (n, d = 0) => new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: d, useGrouping: "always" }).format(n);
    const moon = t => Math.floor((t - FULL_MOON) / DAY / SYNODIC);
    return UNITS[key][lang]({
      years: fullYears(now),
      months: (now.getFullYear() - BORN.getFullYear()) * 12 + now.getMonth() - BORN.getMonth() - (now.getDate() < BORN.getDate() ? 1 : 0),
      weeks: f(Math.round(days / 7 / 10) * 10),
      days: f(Math.round(days / 100) * 100),
      hours: f(days * 24 / 1000),
      seconds: f(ms / 1e9),
      beats: f(Math.round(days * 1440 * 80 / 1e7) * 10),
      sleep: f(ms / YEAR / 3),
      moons: moon(now) - moon(BORN),
      km: f(ms / 1000 * 29.78 / 1e9, 1),
      mercury: Math.floor(days / 87.969),
      venus: Math.floor(days / 224.701),
      mars: Math.floor(days / 686.98),
    });
  }

  let unit = "years", bag = [];

  // Shuffle bag: every unit comes up once before any of them repeats.
  function nextUnit() {
    if (!bag.length) {
      bag = Object.keys(UNITS).filter(k => k !== unit);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return bag.pop();
  }

  // Words are masked one by one; digits are little reels that can roll into place.
  function buildLine(text) {
    const line = document.createElement("span");
    line.className = "age-line";
    line.setAttribute("aria-hidden", "true");
    text.split(" ").forEach((word, i) => {
      if (i) line.append(" ");
      const mask = document.createElement("span"), inner = document.createElement("span");
      mask.className = "w";
      if (/\d/.test(word)) {
        mask.classList.add("num");
        for (const c of word) {
          const s = document.createElement("span");
          s.textContent = c;
          if (/\d/.test(c)) { s.className = "d"; s.dataset.d = c; }
          inner.append(s);
        }
      } else inner.textContent = word;
      mask.append(inner);
      line.append(mask);
    });
    return line;
  }

  function rollDigit(el, delay) {
    const target = +el.dataset.d, from = Math.floor(Math.random() * 10);
    const steps = 10 + ((target - from + 10) % 10);
    const reel = document.createElement("span");
    reel.className = "reel";
    for (let i = 0; i <= steps; i++) {
      const n = document.createElement("span");
      n.textContent = (from + i) % 10;
      reel.append(n);
    }
    el.append(reel);
    el.classList.add("rolling");
    reel.animate(
      [{ transform: "translateY(0)" }, { transform: `translateY(${-100 * steps / (steps + 1)}%)` }],
      { duration: 900, delay, easing: "cubic-bezier(.2,.75,.2,1)", fill: "both" }
    ).finished.then(() => { el.classList.remove("rolling"); reel.remove(); }, () => {});
  }

  function setAge(key, animate) {
    unit = key;
    const text = sentence(key);
    const old = [...age.children], prev = old.pop();
    old.forEach(n => n.remove());
    const line = buildLine(text);
    age.setAttribute("aria-label", text);
    if (!animate || still.matches) { age.replaceChildren(line); return; }

    const w0 = age.offsetWidth;
    prev.classList.add("leaving");
    age.append(line);
    age.animate([{ width: w0 + "px" }, { width: age.offsetWidth + "px" }], { duration: 520, easing: "cubic-bezier(.3,.8,.3,1)" });

    let last;
    prev.querySelectorAll(".w > span").forEach((s, i) => {
      last = s.animate([{ transform: "translateY(0)" }, { transform: "translateY(-115%)" }],
        { duration: 240, delay: i * 18, easing: "cubic-bezier(.5,0,.9,.5)", fill: "both" });
    });
    if (last) last.finished.then(() => prev.remove(), () => {}); else prev.remove();

    line.querySelectorAll(".w").forEach((m, i) => {
      m.firstChild.animate([{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
        { duration: 460, delay: 170 + i * 35, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
    line.querySelectorAll(".d").forEach((d, i) => rollDigit(d, 170 + i * 80));
  }

  age.addEventListener("click", () => {
    setAge(nextUnit(), true);
    $("#age-live").textContent = age.getAttribute("aria-label");
  });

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
    const card = name.closest("li");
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

  render();
})();
