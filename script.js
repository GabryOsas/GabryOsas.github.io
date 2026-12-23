(() => {
  const BORN = new Date(2008, 2, 1);   // month precision is enough
  const DAY = 86400000;
  const YEAR = 365.256363 * DAY;

  const T = {
    it: {
      study: "Frequento il quinto anno di Informatica e Telecomunicazioni all'IIS Mazzone di Roccella Ionica.",
      bio: "Programmo in Java da quando ho iniziato a sviluppare plugin per Minecraft, attività che oggi porto avanti con GMDIDevelopment. Al momento approfondisco il machine learning, in particolare reti neurali e modelli linguistici.",
      next: "Dopo il diploma intendo proseguire con Ingegneria Informatica. Mi interessano anche la matematica, la chimica, l'astronomia e il volo.",
      title: "Gabriele Muià (GabryOsas), sviluppatore Java e studente di Informatica",
      description: "Gabriele Muià, in rete GabryOsas: sviluppatore Java, fondatore di GMDIDevelopment e studente di Informatica a Roccella Ionica. Progetti da provare, percorso e contatti.",
      projects: "Progetti",
      path: "Percorso",
      site: "Sito",
      source: "Codice",
      channel: "Canale Telegram",
      gmdi: "Il mio studio: plugin, modelli 3D e texture per server Minecraft roleplay.",
      wifora: "Porta l'audio del PC Windows su telefoni e tablet tramite Wi-Fi, senza installare app. La versione 2.0, riscritta da zero, ricostruisce i pacchetti che il Wi-Fi perde. È open source.",
      accelero: "Mostra accelerazioni, frenate e velocità GPS sul telefono. I pallini ai bordi seguono le curve e il verso di marcia.",
      open: "Apri",
      scryvia: "In sviluppo. Ne parlerò quando sarà pronto.",
      undercover: "Gioco di parole per gruppi, con un solo telefono da passarsi: qualcuno ha una parola diversa e va scoperto. Non è disponibile al pubblico.",
      quiz: "App che ho fatto per prepararmi all'esame di teoria della patente B, che ora ho. Ha un percorso di studio guidato ed è per uso personale.",
      capolavoro: "Progetto scolastico in Java: un'app ispirata a Duolingo per studiare educazione civica.",
      tombola: "Tombola di Natale per la mia classe, fatta in gruppo: i numeri escono sulla LIM e ognuno gioca con la sua cartella sul telefono. Io ho curato il design. Il codice non è pubblico.",
      wGmdi: "da agosto 2022",
      vGmdi: "Fondatore e sviluppatore. Sviluppo plugin in Java per server Minecraft roleplay e seguo ogni lavoro dall'idea alla consegna. Finora ne ho consegnati oltre 15.",
      wSchool: "settembre 2022 – luglio 2027",
      vSchool: "Diploma in Informatica e Telecomunicazioni. Sono al quinto anno.",
      hErasmus: "Erasmus a Lloret de Mar, Spagna",
      wErasmus: "novembre 2025",
      vErasmus: "Due settimane per conoscere da vicino la cultura spagnola. Abbiamo creato pubblicità dei luoghi più importanti del comune, l'abbiamo scoperto con una caccia al tesoro e visitato Girona e Tossa de Mar.",
      hPcto: "Tirocinio in FENLES, Spagna",
      wPcto: "gennaio 2025",
      vPcto: "Due settimane di PCTO nell'azienda che sviluppa FENLES, app per scoprire eventi e ristoranti. Ho realizzato in Flutter l'interfaccia dei filtri del sito, cercato e pubblicato nuovi eventi e collaborato alle grafiche promozionali e al volantinaggio a Barcellona.",
      wEnglish: "giugno 2024",
      vEnglish: "Certificazione di inglese. Sto preparando il B2 First.",
      galaxy: "Via Lattea",
      adapted: "rielaborata",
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
      title: "Gabriele Muià (GabryOsas), Java developer and computer science student",
      description: "Gabriele Muià, known online as GabryOsas: Java developer, founder of GMDIDevelopment and computer science student in Roccella Ionica, Italy. Projects to try, background and contacts.",
      projects: "Projects",
      path: "Background",
      site: "Website",
      source: "Source code",
      channel: "Telegram channel",
      gmdi: "My studio: plugins, 3D models and textures for Minecraft roleplay servers.",
      wifora: "Plays your Windows PC's audio on phones and tablets over Wi-Fi, with no app to install. Version 2.0, rewritten from scratch, rebuilds the packets the Wi-Fi loses. It's open source.",
      accelero: "Shows acceleration, braking and GPS speed on your phone. Dots along the edges follow turns and indicate forward or reverse motion.",
      open: "Open",
      scryvia: "In development. I'll talk about it when it's ready.",
      undercover: "A word game for groups, played by passing a single phone around: someone has a different word and has to be found out. It isn't publicly available.",
      quiz: "An app I made to prepare for the Italian driving theory test; I now have my licence. It has a guided study path and is for personal use.",
      capolavoro: "A school project in Java: a Duolingo-inspired app for studying civic education.",
      tombola: "A Christmas tombola (Italian bingo) for my class, made as a team: numbers are drawn on the classroom whiteboard and everyone plays their own card on their phone. I did the design. The code isn't public.",
      wGmdi: "since August 2022",
      vGmdi: "Founder and developer. I build Java plugins for Minecraft roleplay servers and follow each job from idea to delivery. I've delivered more than 15 so far.",
      wSchool: "September 2022 – July 2027",
      vSchool: "Diploma in Computer Science and Telecommunications. I'm in my final year.",
      hErasmus: "Erasmus in Lloret de Mar, Spain",
      wErasmus: "November 2025",
      vErasmus: "Two weeks getting to know Spanish culture up close. We made adverts for the town's main sights, explored it with a treasure hunt and visited Girona and Tossa de Mar.",
      hPcto: "Internship at FENLES, Spain",
      wPcto: "January 2025",
      vPcto: "A two-week school internship at the company behind FENLES, an app for discovering events and restaurants. I built the website's filter interface in Flutter, found and published new events, and helped with promotional graphics and handing out flyers in Barcelona.",
      wEnglish: "June 2024",
      vEnglish: "English certificate. I'm now preparing for B2 First.",
      galaxy: "Milky Way",
      adapted: "adapted",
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
    document.title = t.title;
    $('meta[name="description"]').content = t.description;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t[el.dataset.i18n]; });
    $(".tabs").setAttribute("aria-label", t.tabsAria);
    const lb = $("#lang");
    lb.textContent = t.langBtn;
    lb.setAttribute("aria-label", t.langAria);
    $("#year").textContent = new Date().getFullYear();
    age.title = t.ageHint;
    setAge(unit, false);
    document.dispatchEvent(new Event("langchange"));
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

  // Each tab has its own address (#progetti, #percorso), so it can be sent to someone and survives a reload.
  const HASH = { "tab-projects": "#progetti", "tab-path": "#percorso" };
  function choose(tab, focus) {
    selectTab(tab, focus);
    history.replaceState(null, "", HASH[tab.id]);
  }
  function fromAddress() {
    const tab = tabs.find(t => HASH[t.id] === location.hash);
    if (!tab) return;
    selectTab(tab);
    const box = tab.parentElement;
    if (box.getBoundingClientRect().top > innerHeight * 0.5) scrollTo(0, box.getBoundingClientRect().top + scrollY - 24);   // on a phone the tabs are below
  }
  addEventListener("hashchange", fromAddress);
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => choose(tab));
    tab.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) choose(tabs[(i + d + tabs.length) % tabs.length], true);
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

  /* ---------- Scryvia: a name that can't pick a handwriting ----------
     The word is already drawn in 40 handwritings, as shapes in one small file
     (assets/scryvia.json, made by tools/scryvia.py): no fonts to download. */

  function startShapeshift(shapes) {
    const name = $("#scryvia-name"), card = name.closest("li");
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    svg.setAttribute("class", "hand");
    svg.append(path);

    let queue = [], last = -1, visible = false, fast = false, t = null;
    const next = () => {
      if (!queue.length) queue = shapes.map((_, i) => i).sort(() => Math.random() - 0.5);
      let i = queue.pop();
      if (i === last && queue.length) i = queue.pop();
      last = i;
      const [x, y, w, h, d] = shapes[i];                          // 64 units = 1em of the title
      svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
      Object.assign(svg.style, { left: x / 64 + "em", top: `calc(var(--base) + ${y / 64}em)`, width: w / 64 + "em", height: h / 64 + "em" });
      path.setAttribute("d", d);
      if (!svg.isConnected) name.replaceChildren(svg);
    };
    const loop = () => {
      clearTimeout(t);
      if (!visible) return;
      next();
      t = setTimeout(loop, fast ? 120 : 900);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(card);
    card.addEventListener("pointerenter", () => { fast = true; loop(); });
    card.addEventListener("pointerleave", () => { fast = false; });
  }

  // only fetch the shapes once the card is getting close to the screen
  if (!still.matches) {
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      fetch("assets/scryvia.json").then(r => r.json()).then(startShapeshift, () => {});
    }, { rootMargin: "300px" }).observe($("#scryvia-name"));
  }

  render();
  fromAddress();
})();
