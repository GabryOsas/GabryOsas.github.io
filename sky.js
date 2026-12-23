// Night sky: the Milky Way drawn star by star (positions from a photograph by ESO/S. Brunier),
// shooting stars, and now and then one rarer event at a time.
// To call one at once add ?cielo= and its name to the address: aurora, supernova, andromeda,
// pioggia, cometa, costellazione, satellite, starlink.
// One clock for the whole page: the sky and the project demos (demos.js) draw in the same frames,
// at most 60 a second. On a 120 or 144 Hz screen that halves the work and the sky looks the same.
window.pageClock = (() => {
  const subs = new Set();
  let raf = 0, last = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (ts - last < 1000 / 66) return;
    const dt = Math.min(Math.max((ts - last) / 1000, 0), 0.05);   // a hidden tab just pauses
    last = ts;
    for (const f of subs) f(dt, ts);
  }
  return {
    add(f) { subs.add(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } },
    remove(f) { subs.delete(f); if (!subs.size && raf) { cancelAnimationFrame(raf); raf = 0; } },
  };
})();

(() => {
  const root = document.getElementById("sky");
  const here = document.currentScript.src;                          // files are found next to this script, from any page
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  const [galaxyCanvas, auroraCanvas, liveCanvas] = [0, 0, 0].map(() => root.appendChild(document.createElement("canvas")));
  const live = liveCanvas.getContext("2d");
  // Most of the time nothing moves on this layer: then it is neither cleared nor shown,
  // so the browser has one full-screen layer less to put together every frame.
  let inked = false;
  for (const k of ["fill", "stroke", "fillRect", "strokeRect", "drawImage", "putImageData", "fillText"]) {
    const f = live[k];
    live[k] = function (...a) { inked = true; return f.apply(this, a); };
  }
  liveCanvas.style.visibility = "hidden";
  auroraCanvas.style.display = "none";
  let W = 0, H = 0, D = 0, dpr = 1;
  let now = 0, event = null, lastEvent = "";

  function dot(x, y, r, color, alpha) {
    live.globalAlpha = alpha;
    live.fillStyle = color;
    live.beginPath();
    live.arc(x, y, r, 0, 7);
    live.fill();
  }

  function program(gl, vert, frag) {
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
  }

  function layout() {
    W = root.clientWidth; H = root.clientHeight; D = Math.hypot(W, H);
    dpr = Math.min(devicePixelRatio || 1, 2);
    liveCanvas.width = W * dpr; liveCanvas.height = H * dpr;
    live.setTransform(dpr, 0, 0, dpr, 0, 0);
    milkyWay.layout();
    for (const n of remnants) n.life = Math.min(n.life, n.age + 3);
  }

  /* ---------- Milky Way ----------
     Not a picture on the page: a soft glow plus tens of thousands of single stars, drawn live.
     A small map made from a real photograph says where the light and the dust are. */

  const milkyWay = (() => {
    const LAT = 32 * Math.PI / 180, MW = 2048, MH = 364;           // the map covers 32 degrees each side
    const gl = galaxyCanvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: false });
    const none = { layout() {}, draw() {}, band: () => 0, drift: () => [0, 0] };
    if (!gl) return none;

    // stereographic camera looking at the galactic centre; "sway" turns it along the galaxy
    const CAMERA = "uniform vec2 size, core, tilt; uniform float scale, sway, dpr;";

    const glow = program(gl, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }", `
      precision highp float;
      ${CAMERA}
      uniform float light; uniform sampler2D map, soft;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      void main(){
        vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
        vec2 q = (px - core * size) * scale;
        q = vec2(q.x * tilt.x + q.y * tilt.y, q.y * tilt.x - q.x * tilt.y);
        float r = dot(q, q) * .25;
        vec3 v = vec3(q, 1. - r) / (1. + r);
        float c = cos(sway), s = sin(sway);
        v = vec3(v.x * c - v.z * s, v.y, v.z * c + v.x * s);
        vec2 uv = vec2(atan(v.x, v.z) / 6.2831853 + .5, asin(clamp(v.y, -1., 1.)) / ${(2 * LAT).toFixed(5)} + .5);

        // fine detail where the galaxy is bright, only a smooth glow where the map is noisy;
        // some of that glow also seeps into the dust, so no lane is ever an empty black hole
        vec3 wide = texture2D(soft, uv).rgb, fine = texture2D(map, uv).rgb;
        float w = dot(wide, vec3(.333));
        vec3 m = mix(wide, fine * .74 + wide * .38, smoothstep(.16, .42, w));
        m *= smoothstep(0., .3, uv.y) * smoothstep(1., .7, uv.y);
        float l = dot(m, vec3(.333));
        m = max(mix(vec3(l), m, 1.35), 0.);
        m *= mix(vec3(.74, .88, 1.2), vec3(1.14, .98, .84), smoothstep(.3, .85, l));   // blue arms, golden core
        m = pow(m, vec3(1.3)) * light;

        float y = px.y / size.y;
        vec3 sky = mix(vec3(.022, .033, .062), vec3(.04, .063, .112), smoothstep(0., .65, y));
        sky = mix(sky, vec3(.062, .1, .168), smoothstep(.55, 1.05, y));
        vec3 col = 1. - (1. - sky) * (1. - min(m, .9));
        col += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 7.) - 1.) / 255.;       // hides colour steps
        gl_FragColor = vec4(col, 1.);
      }`);

    const stars = program(gl, `
      attribute vec3 dir; attribute vec4 look; attribute float phase;
      ${CAMERA}
      uniform float t; varying vec4 color; varying float extent;
      void main(){
        float c = cos(sway), s = sin(sway);
        vec3 v = vec3(dir.x * c + dir.z * s, dir.y, dir.z * c - dir.x * s);
        vec2 q = v.xy * 2. / (1. + v.z) / scale;
        q = vec2(q.x * tilt.x - q.y * tilt.y, q.x * tilt.y + q.y * tilt.x) + core * size;
        gl_Position = vec4(q.x / size.x * 2. - 1., 1. - q.y / size.y * 2., 0., 1.);
        float flux = look.a;
        extent = flux > .55 ? 7. + 5. * min(flux, 2.) : 4.2;
        gl_PointSize = extent * dpr;
        float deep = .06 + .3 * smoothstep(.2, 1., flux);          // bright ones twinkle more
        float twinkle = 1. - deep * (.5 + .5 * sin(t * (.6 + phase * 1.9) + phase * 40.) * sin(t * .43 + phase * 90.));
        color = vec4(look.rgb, flux * twinkle);
      }`, `
      precision mediump float; varying vec4 color; varying float extent; uniform float light;
      void main(){
        float r = length(gl_PointCoord - .5) * extent, f = color.a;
        float sigma = .52 + .2 * min(f, 1.6);
        float body = min(f, 1.) * exp(-r * r / (2. * sigma * sigma));
        float halo = step(.55, f) * .085 * f * exp(-r / 1.5);
        float edge = 1. - smoothstep(.36, .5, length(gl_PointCoord - .5));
        gl_FragColor = vec4((mix(color.rgb, vec3(1.), .35 * body) * body + color.rgb * halo) * edge * light, 1.);
      }`);
    if (!stars || !glow) return none;

    const u = p => Object.fromEntries(["size", "core", "scale", "sway", "tilt", "t", "dpr", "light", "map", "soft"].map(n => [n, gl.getUniformLocation(p, n)]));
    const us = u(stars), ug = u(glow), points = gl.createBuffer(), quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.blendFunc(gl.ONE, gl.ONE);

    // star colours from hot blue to cool orange, with how common each one looks to the eye
    const COLORS = [[[0.62, 0.75, 1], 0.2], [[0.8, 0.88, 1], 0.32], [[1, 0.98, 0.95], 0.24], [[1, 0.87, 0.69], 0.15], [[1, 0.72, 0.48], 0.09]];
    function starColor() {
      let r = Math.random();
      for (const [c, p] of COLORS) if ((r -= p) < 0) return c;
      return COLORS[2][0];
    }

    galaxyCanvas.style.visibility = "hidden";                      // until there is something to show
    let cam = null, count = 0, pixels = null, sums = null, light = 1, shown = 0, wait = 0;

    function scatter() {
      // with two columns the core sits exactly in the gap between them, with one it runs along the right side
      const me = document.querySelector(".me"), work = document.querySelector(".work");
      const left = me && me.getBoundingClientRect(), right = work && work.getBoundingClientRect();
      const wide = !!(left && right && right.left > left.right), a = (wide ? 101 : 106) * Math.PI / 180;
      cam = {
        core: wide ? [(left.right + right.left) / 2 / W + 0.004, 0.64] : [0.84, 0.62],
        tilt: [Math.cos(a), Math.sin(a)],
        scale: 4 * Math.tan((wide ? 104 : 96) * Math.PI / 720) / Math.min(D, 1900),
        glow: wide ? 0.3 + 0.13 * smooth((right.left - left.right - 56) / 180) : 0.28,   // dimmer when text is close
      };
      const n = Math.round(clamp(W * H / 14, 18000, 110000)), field = Math.round(n * 0.08);
      const data = new Float32Array(n * 8), total = sums[sums.length - 1];
      let i = 0;
      for (let guard = 0; i < n && guard < n * 14; guard++) {
        let lon, lat, rgb = starColor();
        if (i < field) {                                          // ordinary stars, all over the sky
          lon = R(-Math.PI, Math.PI); lat = Math.asin(R(-1, 1));
        } else {                                                  // and the crowd that makes up the band
          const want = Math.random() * total;
          let lo = 0, hi = sums.length - 1;
          while (lo < hi) { const mid = (lo + hi) >> 1; if (sums[mid] < want) lo = mid + 1; else hi = mid; }
          lon = ((lo % MW + Math.random()) / MW - 0.5) * 2 * Math.PI;
          lat = ((Math.floor(lo / MW) + Math.random()) / MH - 0.5) * 2 * LAT;
          const o = lo * 4, top = Math.max(pixels[o], pixels[o + 1], pixels[o + 2], 1);
          rgb = rgb.map((c, k) => c * (0.4 + 0.6 * pixels[o + k] / top));
        }
        const v = [Math.sin(lon) * Math.cos(lat), Math.sin(lat), Math.cos(lon) * Math.cos(lat)];
        const k = 2 / (1 + v[2]) / cam.scale, x = v[0] * k, y = v[1] * k;
        const sx = x * cam.tilt[0] - y * cam.tilt[1] + cam.core[0] * W, sy = x * cam.tilt[1] + y * cam.tilt[0] + cam.core[1] * H;
        if (!(sx > -120 && sx < W + 120 && sy > -120 && sy < H + 120)) continue;   // only what can be seen
        // real skies follow a law like this: for every bright star there are hundreds of faint ones
        const flux = Math.min(2, (i < field ? 0.055 : 0.036) * Math.pow(1 - Math.random(), -0.6));
        data.set([...v, ...rgb, flux, Math.random()], i++ * 8);
      }
      count = i;
      gl.bindBuffer(gl.ARRAY_BUFFER, points);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    }

    function texture(unit, source) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
      for (const [k, v] of [["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]);
    }

    function shrink(source, w, h, blur) {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.imageSmoothingQuality = "high";
      if (blur) {                                                  // average of shifted copies: works in every browser
        const n = 7;
        for (let i = 0, k = 1; i < n * n; i++, k++) {
          ctx.globalAlpha = 1 / k;
          ctx.drawImage(source, (i % n - 3) * blur, (Math.floor(i / n) - 3) * blur, w, h);
        }
      } else ctx.drawImage(source, 0, 0, w, h);
      return c;
    }

    const img = new Image();
    img.onload = () => {
      const small = shrink(img, MW, MH);
      pixels = small.getContext("2d").getImageData(0, 0, MW, MH).data;
      sums = new Float64Array(MW * MH);
      let sum = 0;
      for (let i = 0; i < sums.length; i++) {
        const l = (pixels[i * 4] + pixels[i * 4 + 1] + pixels[i * 4 + 2]) / 765;
        const edge = Math.abs(Math.floor(i / MW) / MH - 0.5) * 2;
        sums[i] = sum += Math.pow(l, 2) * (1 - smooth((edge - 0.45) / 0.55));
      }
      texture(0, img);
      texture(1, shrink(shrink(shrink(small, 1024, 182), 512, 91), 512, 91, 2.2));
      scatter();
      if (still) { shown = 1; draw(1); }
    };
    img.src = new URL("assets/milkyway-map.webp", here).href;

    const turned = () => 0.1 * Math.sin(now * 2 * Math.PI / 600);   // the sky turns, very slowly

    function draw(dt) {
      if (!count) return;
      galaxyCanvas.style.visibility = "";
      shown = Math.min(1, shown + dt / 2.5);
      light += ((event && lastEvent === "aurora" ? 0.3 : 1) - light) * Math.min(1, dt / 3);    // an aurora outshines it
      if ((wait -= dt) > 0) return;                                // slow sky: 30 frames a second are plenty
      wait = 1 / 30;
      const sway = turned(), on = smooth(shown);
      gl.viewport(0, 0, galaxyCanvas.width, galaxyCanvas.height);
      for (const [p, l] of [[glow, ug], [stars, us]]) {
        gl.useProgram(p);
        gl.uniform2f(l.size, W, H);
        gl.uniform2f(l.core, ...cam.core);
        gl.uniform2f(l.tilt, ...cam.tilt);
        gl.uniform1f(l.scale, cam.scale);
        gl.uniform1f(l.sway, sway);
        gl.uniform1f(l.dpr, dpr);
        for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
        if (p === glow) {
          gl.disable(gl.BLEND);
          gl.uniform1f(l.light, on * cam.glow * light);
          gl.uniform1i(l.map, 0);
          gl.uniform1i(l.soft, 1);
          gl.bindBuffer(gl.ARRAY_BUFFER, quad);
          const a = gl.getAttribLocation(p, "p");
          gl.enableVertexAttribArray(a);
          gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        } else {
          gl.enable(gl.BLEND);
          gl.uniform1f(l.light, on * (0.45 + 0.55 * light));
          gl.uniform1f(l.t, now);
          gl.bindBuffer(gl.ARRAY_BUFFER, points);
          for (const [n, len, off] of [["dir", 3, 0], ["look", 4, 12], ["phase", 1, 28]]) {
            const a = gl.getAttribLocation(p, n);
            gl.enableVertexAttribArray(a);
            gl.vertexAttribPointer(a, len, gl.FLOAT, false, 32, off);
          }
          gl.drawArrays(gl.POINTS, 0, count);
        }
      }
    }

    return {
      draw,
      drift: () => cam ? cam.tilt.map(k => k * turned() / cam.scale) : [0, 0],   // how far it has moved, in pixels
      band(x, y) {                                                 // 1 in the middle of the band, 0 away from it
        if (!cam) return 0;
        const v = (y - cam.core[1] * H) * cam.tilt[0] - (x - cam.core[0] * W) * cam.tilt[1];
        return Math.exp(-Math.pow(v / (Math.min(D, 1900) * 0.085), 2));
      },
      layout() {
        galaxyCanvas.width = W * dpr; galaxyCanvas.height = H * dpr;
        wait = 0;
        if (sums) { scatter(); if (still) draw(1); }
      },
    };
  })();

  /* ---------- shooting stars ----------
     Every point of the path lights up as the meteor crosses it and dies out a moment later.
     The path itself starts faint, peaks past the middle and goes out: thin at both ends. */

  let meteors = [];

  function shoot({ from, fireball = Math.random() < 0.035 } = {}) {
    const light = fireball ? 1 : 0.22 + 0.7 * Math.pow(Math.random(), 1.8);   // faint ones are the norm
    const m = {
      t: 0, light, fireball,
      len: D * (fireball ? R(0.22, 0.34) : R(0.05, 0.15) * (0.7 + light * 0.7)),
      dur: fireball ? R(0.9, 1.4) : R(0.22, 0.7),
      width: fireball ? R(2, 2.6) : 0.7 + light * R(0.5, 0.9),
      fade: fireball ? 0.3 : R(0.09, 0.2),
      peak: R(0.5, 0.8),
    };
    if (from) {
      // in a shower they all stream away from one point of the sky; the farther, the longer
      m.x = R(-0.05, 1.05) * W; m.y = R(0, 0.75) * H;
      m.a = Math.atan2(m.y - from.y, m.x - from.x);
      m.len *= 0.5 + Math.hypot(m.y - from.y, m.x - from.x) / D;
    } else {
      m.x = R(0, 1) * W; m.y = R(-0.03, 0.7) * H;
      m.a = Math.PI / 2 + R(-1.35, 1.35);
    }
    meteors.push(m);
  }

  const START = [165, 232, 214], MIDDLE = [244, 248, 255], END = [255, 226, 192];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

  function drawMeteor(m, dt) {
    m.t += dt;
    const after = m.fireball ? 3.2 : m.fade * 5;
    if (m.t > m.dur + after) return false;
    const cx = Math.cos(m.a), cy = Math.sin(m.a), head = Math.min(1, m.t / m.dur), N = 22;
    const at = s => {
      let l = s < m.peak ? Math.pow(s / m.peak, 1.6) : Math.pow((1 - s) / (1 - m.peak), 0.75);
      if (m.fireball) l = Math.max(l * 0.75, Math.exp(-Math.pow((s - 0.86) / 0.06, 2)));      // final flash
      const ago = Math.max(0, m.t - s * m.dur);
      let glow = Math.exp(-ago / m.fade);
      if (m.fireball) glow = Math.max(glow, 0.13 * smooth(1 - ago / after));                  // lingering trail
      return l * glow;
    };
    const g = live.createLinearGradient(m.x, m.y, m.x + cx * m.len * head, m.y + cy * m.len * head);
    const left = [], right = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N, s = k * head, b = at(s);
      const rgb = s < 0.45 ? mix(START, MIDDLE, s / 0.45) : mix(MIDDLE, END, (s - 0.45) / 0.55);
      g.addColorStop(k, `rgba(${rgb},${(b * m.light).toFixed(3)})`);
      const w = m.width * 0.5 * Math.sqrt(b) * (i === N ? 0.35 : 1), d = s * m.len;
      left.push([m.x + cx * d - cy * w, m.y + cy * d + cx * w]);
      right.unshift([m.x + cx * d + cy * w, m.y + cy * d - cx * w]);
    }
    live.globalAlpha = 1;
    live.fillStyle = g;
    live.beginPath();
    [...left, ...right].forEach(([x, y], i) => (i ? live.lineTo(x, y) : live.moveTo(x, y)));
    live.closePath();
    live.fill();
    if (m.light > 0.6) {          // only bright ones spread a little light around the line
      live.globalAlpha = 0.16;
      live.strokeStyle = g;
      live.lineWidth = m.width * 2.6;
      live.beginPath(); live.moveTo(m.x, m.y); live.lineTo(m.x + cx * m.len * head, m.y + cy * m.len * head); live.stroke();
    }
    return true;
  }

  function shower() {
    const from = { x: R(0.1, 0.9) * W, y: R(-0.5, -0.15) * H };
    const life = R(24, 34);
    let t = 0, next = 0.3;
    return dt => {
      t += dt;
      if (t > next && t < life) {
        shoot({ from, fireball: Math.random() < 0.05 });
        next = t + 0.2 - Math.log(1 - Math.random()) * (1.1 + 2.2 * Math.abs(t / life - 0.5) * 2);
      }
      return t < life;
    };
  }

  /* ---------- rare sights ----------
     They only show up where there is no text: freeSpot() looks for an empty place on the screen. */

  function freeSpot(w, h, avoidBand, cornersOnly) {
    const boxes = [];
    for (const el of document.querySelectorAll("h1, h3, main p, footer, .photo, .age, .contacts a, .contacts button, .tabs button, .lang")) {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const b of el.matches(".photo") ? [el.getBoundingClientRect()] : range.getClientRects()) boxes.push(b);
    }
    for (const n of remnants) {                                   // and from the nebulae already there
      const h = (n.w || n.size) * 0.38;
      boxes.push({ left: n.x - h, right: n.x + h, top: n.y - h, bottom: n.y + h });
    }
    const pad = cornersOnly ? 26 : 4;                             // how far it keeps from text and photo
    let best = null, least = 0.1;
    for (let i = 0; i < (cornersOnly ? 900 : 160); i++) {
      const x = R(w / 2 + 8, W - w / 2 - 8), y = R(h / 2 + 8, H - h / 2 - 8);
      if (cornersOnly && Math.hypot(Math.min(x, W - x) / W, Math.min(y, H - y) / H) > 0.23) continue;
      let cost = avoidBand ? 0.3 * milkyWay.band(x, y) : 0;
      for (const b of boxes) {
        const ow = Math.min(b.right + pad, x + w / 2) - Math.max(b.left - pad, x - w / 2), oh = Math.min(b.bottom + pad, y + h / 2) - Math.max(b.top - pad, y - h / 2);
        if (ow > 0 && oh > 0) cost += ow * oh / (w * h);
      }
      if (cost < least) { best = { x, y }; least = cost; if (cost < 0.004) break; }
    }
    return best;
  }

  // The same, trying smaller sizes when the screen is crowded.
  function fit(w, h, avoidBand) {
    for (const k of [1, 0.82, 0.66, 0.52]) {
      const spot = freeSpot(w * k, h * k, avoidBand);
      if (spot) return { ...spot, k };
    }
    return null;
  }

  const grid = Array.from({ length: 65536 }, Math.random);
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
    const g = (a, b) => grid[((b & 255) << 8) | (a & 255)];
    const top = g(xi, yi) + (g(xi + 1, yi) - g(xi, yi)) * fx, low = g(xi, yi + 1) + (g(xi + 1, yi + 1) - g(xi, yi + 1)) * fx;
    return top + (low - top) * fy;
  }

  // A small glowing image, computed pixel by pixel; light(x, y) returns [r, g, b] from 0 to 1.
  // It is built a few rows at a time (bake() works for a few milliseconds each frame), so the sky never
  // freezes while it is made, and it is kept once ready.
  const sprites = {};
  function sprite(name, w, h, light, finish) {
    if (sprites[name]) return sprites[name];
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d"), img = ctx.createImageData(w, h);
    const rows = (function* () {
      for (let y = 0, i = 0; y < h; y++) {
        for (let x = 0; x < w; x++, i += 4) {
          const rim = smooth(Math.min(x, y, w - 1 - x, h - 1 - y) / (h * 0.16));        // never a visible edge
          const p = light(x / (w - 1), y / (h - 1));
          const r = clamp(p[0] * rim), g = clamp(p[1] * rim), b = clamp(p[2] * rim), a = Math.max(r, g, b, 1e-4);
          img.data[i] = r / a * 255; img.data[i + 1] = g / a * 255; img.data[i + 2] = b / a * 255;
          img.data[i + 3] = a * 255 + Math.random() - 0.5;
        }
        yield;
      }
      ctx.putImageData(img, 0, 0);
      if (finish) finish(ctx);
    })();
    const s = sprites[name] = {
      image: c, width: w, height: h, ready: false,
      bake(ms = 5) {
        if (s.ready) return true;
        const end = performance.now() + ms;
        while (performance.now() < end) {
          if (rows.next().done) {
            s.ready = true;
            // a bitmap stays on the graphics card: much cheaper to draw every frame than a canvas
            if (window.createImageBitmap) createImageBitmap(c).then(b => { s.image = b; }, () => {});
            return true;
          }
        }
        return false;
      },
    };
    return s;
  }

  function drawSprite(s, x, y, w, h, angle, alpha) {
    if (!s.ready || alpha <= 0.002) return;
    live.globalAlpha = clamp(alpha);
    if (angle) {
      live.save();
      live.translate(x, y); live.rotate(angle);
      live.drawImage(s.image, -w / 2, -h / 2, w, h);
      live.restore();
    } else live.drawImage(s.image, x - w / 2, y - h / 2, w, h);
  }

  /* ---------- nebulae ----------
     What a supernova leaves behind, and it stays in the sky for a few minutes. No two are alike:
     a thin shell of filaments, a cloud lit from inside by its pulsar, a ring, a shell that has burst
     open on one side, or one blown into two lobes. The colours are those of the gases that glow in real
     ones: hydrogen red, oxygen teal, sulphur orange, and the blue light of a pulsar. */

  const NG = Float32Array.from({ length: 65536 }, Math.random);
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = (yi & 255) << 8, b = ((yi + 1) & 255) << 8, x0 = xi & 255, x1 = (xi + 1) & 255;
    const top = NG[a | x0] + (NG[a | x1] - NG[a | x0]) * fx, low = NG[b | x0] + (NG[b | x1] - NG[b | x0]) * fx;
    return top + (low - top) * fy;
  }
  function fbm(x, y, octaves) {                                    // each octave turned a little: no grid lines
    let sum = 0, amp = 1, total = 0;
    for (let i = 0; i < octaves; i++) {
      sum += vnoise(x, y) * amp; total += amp; amp *= 0.5;
      const nx = x * 1.62 + y * 1.18 + 17.3; y = y * 1.62 - x * 1.18 + 9.1; x = nx;
    }
    return sum / total;
  }

  //                rim (shock front)    filaments            inside
  const GASES = [
    [[0.3, 0.88, 0.95], [1, 0.3, 0.4], [0.5, 0.42, 1]],             // oxygen teal round hydrogen red, like the Veil
    [[0.3, 0.6, 1], [1, 0.72, 0.32], [0.5, 1, 0.78]],               // gold and blue, as in Hubble's colour scheme
    [[1, 0.42, 0.3], [1, 0.58, 0.28], [0.42, 0.6, 1]],              // orange web over blue light, like the Crab
    [[0.95, 0.38, 0.8], [1, 0.34, 0.38], [0.35, 0.75, 1]],          // rose
    [[0.5, 0.52, 1], [0.28, 0.9, 0.85], [1, 0.5, 0.72]],            // violet and ice
    [[0.42, 1, 0.62], [1, 0.36, 0.5], [0.45, 0.62, 1]],             // green oxygen, red hydrogen
  ];
  const SHAPES = ["shell", "pulsar", "ring", "open", "lobes"];
  let shapeBag = [], gasBag = [];
  const draw1 = (bag, all) => { if (!bag.length) bag.push(...all.map((_, i) => i).sort(() => Math.random() - 0.5)); return all[bag.pop()]; };

  // A new nebula, as a sprite to bake. Its shell sits at about two thirds of the image's half-width.
  // Soft gas, not lines: billowing clouds, long threads that run along the shell, dark lanes of dust,
  // and colours that blend into each other from one region to the next.
  function nebula(px, wanted) {
    const shape = wanted || draw1(shapeBag, SHAPES);
    let [rim, fil, core] = draw1(gasBag, GASES);
    if (Math.random() < 0.3) [rim, fil] = [fil, rim];
    const turn = R(0, 6.28), ct = Math.cos(turn), st = Math.sin(turn);
    const flat = shape === "lobes" ? 1 : shape === "pulsar" ? R(0.62, 0.78) : R(0.8, 1);
    const ox = R(0, 200), oy = R(0, 200), lumpy = R(0.16, 0.34), thick = R(0.12, 0.22);
    const side = R(0, 6.28), lit = R(0, 6.28), bright = R(1, 1.2), dusty = R(0.25, 0.5);
    const img = sprite("nebula" + Math.random(), px, px, (u, v) => {
      u = u * 2 - 1; v = v * 2 - 1;
      const x = u * ct + v * st, y = (v * ct - u * st) / flat;
      const r = Math.hypot(x, y), th = Math.atan2(y, x), cx = Math.cos(th), cy = Math.sin(th);
      // the edge is never a circle: it bulges and dents along the way
      let R0 = 0.6 * (1 + lumpy * (fbm(cx * 1.3 + ox, cy * 1.3 + oy, 3) - 0.5));
      let broken = 1;
      if (shape === "lobes") R0 *= 0.42 + 0.78 * Math.pow(Math.abs(cx), 1.3);
      if (shape === "open") {                                        // burst out on one side, where the gas was thinner
        const d = smooth((Math.cos(th - side) - 0.2) / 0.8);
        R0 *= 1 + 0.55 * d; broken = 1 - 0.85 * d;
      }
      const q = r / R0;
      // the gas is pushed around: warp the place where it is looked up
      const wx = fbm(x * 1.8 + ox + 5, y * 1.8 + oy, 3) - 0.5, wy = fbm(x * 1.8 + oy + 11, y * 1.8 + ox + 3, 3) - 0.5;
      const fx = x + wx * 0.5, fy = y + wy * 0.5;
      const cloud = smooth((fbm(fx * 2.6 + ox, fy * 2.6 + oy, 5) - 0.32) / 0.42);
      // threads: fine across the shell, long along it (two lookups hide the seam where the angle wraps)
      const al = th / 6.2832 + 0.5, aq = q * 11 + wx * 6 + wy * 4;
      const t1 = fbm(al * 22 + ox, aq, 3), t2 = fbm(((al + 0.5) % 1) * 22 + ox + 50, aq, 3);
      const thread = smooth((t1 + (t2 - t1) * Math.abs(2 * al - 1) - 0.45) / 0.35);
      const dust = smooth((fbm(fx * 4.5 + ox + 300, fy * 4.5 + oy, 4) - 0.56) / 0.12);
      const sideLit = 0.5 + 0.5 * smooth((Math.cos(th - lit) + 1) / 1.6);   // one side always shines brighter
      const tint = smooth((fbm(x * 1.3 + ox + 500, y * 1.3 + oy, 3) - 0.36) / 0.28);
      const front = q < 1 ? Math.exp(-(1 - q) / thick) : Math.exp(-Math.pow((q - 1) / 0.07, 2));
      const within = 1 - smooth((q - 0.8) / 0.35);
      let a = 0, b = 0, c = 0;
      const add = (col, k) => { a += col[0] * k; b += col[1] * k; c += col[2] * k; };
      const gas = (k, edge) => {                                     // where the gas is, colours blend by region
        const m = clamp(tint * 0.75 + edge * 0.45);
        add(fil, k * (1 - m)); add(rim, k * m);
      };
      if (shape === "pulsar") {
        add(core, 0.38 * Math.exp(-q * q * 2.6) * (0.6 + 0.6 * cloud));
        gas(0.75 * within * Math.pow(cloud, 1.4) * (0.7 + 0.4 * thread), 0.15 * front);
      } else if (shape === "ring") {
        const band = Math.exp(-Math.pow((q - 0.78) / 0.2, 2));
        add(core, 0.3 * (1 - smooth((q - 0.1) / 0.65)) * (0.6 + 0.5 * cloud));
        gas(0.7 * band * sideLit * (0.35 + 0.65 * cloud), smooth((q - 0.75) / 0.3));
      } else {
        gas(0.85 * broken * sideLit * front * (0.3 + 0.7 * cloud) * (0.6 + 0.55 * thread), front);
        gas(0.16 * within * cloud * (0.4 + 0.6 * broken), 0);           // thinner gas filling the inside
        add(core, (shape === "lobes" ? 0.14 : 0.05) * (1 - smooth(q / 0.9)) * (0.5 + 0.7 * cloud));
      }
      const k = 1.5 * bright * (1 - dusty * dust) * (1 - smooth((Math.hypot(u, v) - 0.78) / 0.22));
      return [1 - Math.exp(-a * k), 1 - Math.exp(-b * k), 1 - Math.exp(-c * k)];
    });
    img.shape = shape;
    return img;
  }

  // Nebulae left in the sky: they keep growing a little, turn with the Milky Way, and fade after a few minutes.
  let remnants = [];

  function drawRemnants(dt) {
    const [dx, dy] = milkyWay.drift();
    remnants = remnants.filter(n => {
      n.age += dt;
      if (n.age > n.life) return false;
      const grow = 0.12 + 0.88 * (1 - Math.exp(-n.age / 11)) + n.age / 2400;     // fast at first, then hardly at all
      const w = n.size * grow, light = 0.95 - 0.25 * smooth((n.age - 8) / 40);    // young ones are brighter
      n.x = n.x0 + dx - n.dx; n.y = n.y0 + dy - n.dy; n.w = w;
      const fade = smooth(n.age / 4) * smooth((n.life - n.age) / 50);
      drawSprite(n.img, n.x, n.y, w, w, 0, light * fade);
      if (n.pulsar) dot(n.x, n.y, 0.9, "#dfe8ff", 0.7 * fade);   // what is left of the star
      return true;
    });
  }

  // The same glow as shine(), made once for each colour and then only drawn: cheap every frame.
  const glows = {};
  function glow(x, y, r, rgb, alpha) {
    if (alpha <= 0.003) return;
    const key = rgb.join();
    if (!glows[key]) {
      const c = document.createElement("canvas"); c.width = c.height = 128;
      const g = c.getContext("2d"), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [s, a] of [[0, 1], [0.08, 0.62], [0.2, 0.26], [0.45, 0.07], [1, 0]]) grad.addColorStop(s, `rgba(${rgb},${a})`);
      g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
      glows[key] = c;
    }
    live.globalAlpha = clamp(alpha);
    live.drawImage(glows[key], x - r, y - r, r * 2, r * 2);
  }

  function shine(x, y, r, rgb, alpha) {
    const g = live.createRadialGradient(x, y, 0, x, y, r);
    for (const [s, a] of [[0, 1], [0.08, 0.62], [0.2, 0.26], [0.45, 0.07], [1, 0]]) g.addColorStop(s, `rgba(${rgb},${(a * clamp(alpha)).toFixed(3)})`);
    live.globalAlpha = 1;
    live.fillStyle = g;
    live.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const inOut = (t, life, rise, fall) => smooth(t / rise) * smooth((life - t) / fall);

  /* The Andromeda galaxy, the way the eye finds it: a small dim smudge towards a corner of the sky,
     made of the same glow and the same fine stars as the Milky Way, and turning with it. */
  function andromeda() {
    const size = clamp(D * 0.062, 62, 118);
    const spot = freeSpot(size, size * 0.8, true, true);
    if (!spot) return null;
    const px = Math.round(size * 1.5 * dpr);
    const img = sprite("andromeda" + px, px, Math.round(px / 2), (u, v) => {
      const x = (u - 0.5) * 3, y = (v - 0.5) * 1.5, Y = y / 0.26, r = Math.hypot(x, Y), th = Math.atan2(Y, x);
      const wind = 2 * th - 9 * Math.log(r + 0.08), outside = smooth((r - 0.2) / 0.3);
      const disc = 0.3 * Math.exp(-r * 2) * (1 - smooth((r - 0.6) / 0.6)) * (1 + 0.28 * outside * Math.cos(wind));
      const dust = 0.34 * outside * smooth(Math.cos(wind + 1.6)) * (1 - smooth((r - 0.7) / 0.3)) * smooth((Y + 0.25) / 0.6);
      const core = 0.5 * Math.exp(-Math.hypot(x, y / 0.62) * 9) + 0.24 * Math.exp(-Math.hypot(x, y / 0.5) * 3.6);
      const warm = Math.exp(-r * 2.2);
      return [[0.66, 1], [0.78, 0.89], [1, 0.74]].map(([blue, gold]) => (disc * (1 - dust) * (blue + (gold - blue) * warm) + core * gold));
    }, ctx => {                                                   // the same grain of tiny stars as the band
      const w = ctx.canvas.width, h = ctx.canvas.height;
      for (let i = 0; i < 260; i++) {
        const rr = -Math.log(1 - Math.random() * 0.93) * 0.36, a = R(0, 6.28);
        ctx.globalAlpha = 0.1 + 0.34 * Math.pow(Math.random(), 3);
        ctx.fillStyle = pick(["#cfdcff", "#ffffff", "#ffe9cc"]);
        ctx.beginPath();
        ctx.arc((0.5 + rr * Math.cos(a) / 3) * w, (0.5 + rr * Math.sin(a) * 0.26 / 1.5) * h, 0.5 * dpr, 0, 7);
        ctx.fill();
      }
    });
    const life = R(50, 70), [x0, y0] = milkyWay.drift();
    let t = 0;
    return dt => {
      if (!img.bake()) return true;                               // still being made: not on screen yet
      t += dt;
      const [x, y] = milkyWay.drift();
      drawSprite(img, spot.x + x - x0, spot.y + y - y0, size * 1.5, size * 0.75, -0.62, 0.72 * inOut(t, life, 14, 14));
      return t < life;
    };
  }

  /* A supernova: a faint star flares up in a second, cools from blue-white to orange,
     and leaves a nebula that grows fast, then slowly, and stays for a few minutes after the star is gone.
     ?cielo=supernova&nebulosa= and guscio, pulsar, anello, aperta or lobi asks for one shape. */
  const SHAPE_NAMES = { guscio: "shell", pulsar: "pulsar", anello: "ring", aperta: "open", lobi: "lobes" };

  function supernova() {
    const reach = clamp(D * 0.05, 40, 88) * R(0.85, 1.2);
    const spot = fit(reach * 2.1, reach * 2.1, false);
    if (!spot) return null;
    const max = reach * spot.k, w = max * 2.6;
    const shape = SHAPE_NAMES[new URLSearchParams(location.search).get("nebulosa")];
    const img = nebula(Math.round(clamp(w * dpr * 0.75, 160, 340)), shape);
    const life = 30;
    let t = 0, boom = 0, left = false;
    return dt => {
      t += dt;
      // the nebula is made a little at a time while the star brightens; it goes off once that is done
      if (img.bake(4) && !boom && t > 2.5) boom = t;
      const s = boom ? t - boom : -1;                               // seconds since the explosion
      const flash = s < 0 ? 0.1 * smooth(t / 1.5) : s < 0.9 ? 0.1 + 0.9 * smooth(s / 0.9) : Math.exp(-(s - 0.9) / 5.5);
      const cool = Math.round(clamp((s - 1) / 9) * 12) / 12;     // in 13 steps, so each colour's glow is made only once
      const rgb = cool < 0.5 ? mix([214, 228, 255], [255, 240, 214], cool * 2) : mix([255, 240, 214], [255, 168, 112], cool * 2 - 1);
      if (s > 1.2 && !left) {                                       // from here on the nebula looks after itself
        left = true;
        const [dx, dy] = milkyWay.drift();
        remnants.push({ img, x0: spot.x, y0: spot.y, x: spot.x, y: spot.y, dx, dy, size: w, age: 0, life: R(240, 360), pulsar: img.shape === "pulsar" });
        if (remnants.length > 3) remnants[0].life = Math.min(remnants[0].life, remnants[0].age + 40);   // the oldest makes room
      }
      const out = s < 0 ? 1 : smooth((life - s) / 10);
      glow(spot.x, spot.y, 5 + max * 1.15 * Math.sqrt(flash), rgb, 0.95 * Math.pow(flash, 0.6) * out);
      dot(spot.x, spot.y, 0.8 + 1.9 * Math.sqrt(flash), `rgb(${rgb})`, Math.min(1, 0.25 + flash * 1.4) * out * smooth(t / 1.5));
      return s < life;
    };
  }

  /* A comet: greenish head, straight blue gas tail, wider curved dust tail. */
  function comet() {
    const size = clamp(Math.min(W * 0.42, H * 0.4), 150, 330), angle = pick([R(-0.95, -0.4), Math.PI - R(-0.95, -0.4)]);
    const bw = Math.abs(Math.cos(angle)) * size * 0.9 + size * 0.2, bh = Math.abs(Math.sin(angle)) * size * 0.9 + size * 0.2;
    const spot = fit(bw, bh, true);
    if (!spot) return null;
    const img = sprite("comet", 600, 300, (px, py) => {
      const u = (px - 0.16) / 0.84, v = (py - 0.5) * 300 / 600 / 0.84, d = Math.hypot(u, v), on = smooth((u + 0.012) / 0.04), p = Math.max(u, 0);
      const head = 0.95 * Math.exp(-d * 60) + 0.4 * Math.exp(-d * 19);
      const gas = on * 0.42 * Math.exp(-Math.pow((v + p * 0.06) / (0.005 + 0.024 * p), 2)) * Math.exp(-p * 2.3) * (0.45 + 1.1 * noise(p * 9, (v + p * 0.06) / (0.01 + p * 0.05) * 3 + 40));
      const curve = v - 0.2 * Math.pow(p, 1.7), wide = 0.008 + 0.1 * p;
      const dust = on * 0.55 * Math.exp(-Math.pow(curve / wide, 2)) * Math.exp(-p * 2.9) * (0.75 + 0.5 * noise(p * 3, curve / wide * 4 + 70));
      return [head * 0.74 + gas * 0.42 + dust, head + gas * 0.66 + dust * 0.91, head * 0.86 + gas + dust * 0.76];
    });
    const life = R(36, 48), w = size * spot.k * 1.2, way = angle + Math.PI + R(-0.5, 0.5), speed = D / 480;
    let t = 0;
    return dt => {
      if (!img.bake()) return true;
      t += dt;
      const go = (t - life / 2) * speed;
      drawSprite(img, spot.x + Math.cos(way) * go, spot.y + Math.sin(way) * go, w, w / 2, angle, 0.95 * inOut(t, life, 7, 8));
      return t < life;
    };
  }

  /* Constellations, from the real coordinates of their stars (right ascension in hours, declination, brightness). */
  const FIGURES = [
    { it: "Orsa Maggiore", en: "The Plough", stars: [[11.062, 61.75, 1], [11.031, 56.38, 0.8], [11.897, 53.69, 0.8], [12.257, 57.03, 0.55], [12.9, 55.96, 1], [13.399, 54.93, 0.9], [13.792, 49.31, 0.95]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
    { it: "Cassiopea", en: "Cassiopeia", stars: [[1.907, 63.67, 0.6], [1.43, 60.24, 0.75], [0.945, 60.72, 0.9], [0.675, 56.54, 0.9], [0.153, 59.15, 0.9]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { it: "Orione", en: "Orion", stars: [[5.919, 7.41, 1.2, "#ffc08a"], [5.419, 6.35, 0.9], [5.533, -0.3, 0.85], [5.604, -1.2, 0.95], [5.679, -1.94, 0.95], [5.242, -8.2, 1.3, "#bcd2ff"], [5.796, -9.67, 0.85], [5.585, 9.93, 0.55]], lines: [[7, 0], [7, 1], [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [4, 6], [5, 6]] },
    { it: "Cigno", en: "Cygnus", stars: [[20.69, 45.28, 1.15], [20.371, 40.26, 0.9], [19.938, 35.08, 0.5], [19.512, 27.96, 0.7, "#ffd9a6"], [20.77, 33.97, 0.8], [19.75, 45.13, 0.7]], lines: [[0, 1], [1, 2], [2, 3], [5, 1], [1, 4]] },
    { it: "Leone", en: "Leo", stars: [[9.764, 23.77, 0.6], [9.879, 26.01, 0.5], [10.278, 23.42, 0.55], [10.333, 19.84, 0.85, "#ffdcae"], [10.122, 16.76, 0.55], [10.139, 11.97, 1.1], [11.237, 15.43, 0.6], [11.235, 20.52, 0.75], [11.818, 14.57, 0.85]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 8], [8, 7], [7, 3], [7, 6]] },
  ];
  let figure = Math.floor(R(0, FIGURES.length));

  function constellation() {
    const f = FIGURES[figure = (figure + 1) % FIGURES.length], rad = Math.PI / 180;
    const ra0 = f.stars.reduce((s, a) => s + a[0], 0) / f.stars.length * 15 * rad, de0 = f.stars.reduce((s, a) => s + a[1], 0) / f.stars.length * rad;
    let p = f.stars.map(([ra, de]) => {                               // tangent plane, east to the left as in the sky
      const a = ra * 15 * rad - ra0, d = de * rad, c = Math.sin(de0) * Math.sin(d) + Math.cos(de0) * Math.cos(d) * Math.cos(a);
      return [-Math.cos(d) * Math.sin(a) / c, -(Math.cos(de0) * Math.sin(d) - Math.sin(de0) * Math.cos(d) * Math.cos(a)) / c];
    });
    const xs = p.map(a => a[0]), ys = p.map(a => a[1]), w0 = Math.max(...xs) - Math.min(...xs), h0 = Math.max(...ys) - Math.min(...ys);
    const s = clamp(Math.min(W * 0.4, H * 0.32), 130, 260) / Math.max(w0, h0);
    const spot = fit(w0 * s + 30, h0 * s + 56, true);
    if (!spot) return null;
    const k = s * spot.k, mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    p = p.map(([x, y]) => [spot.x + (x - mx) * k, spot.y - 10 + (y - my) * k]);
    const life = 24;
    let t = 0;
    return dt => {
      t += dt;
      const out = smooth((life - t) / 5);
      live.lineWidth = 1;
      live.strokeStyle = "#b9c8ee";
      f.lines.forEach(([a, b], i) => {
        const grow = smooth((t - 2.2 - i * 0.32) / 0.8);
        if (!grow) return;
        const [x0, y0] = p[a], [x1, y1] = p[b], len = Math.hypot(x1 - x0, y1 - y0), g = Math.min(7, len / 4) / len;   // leaves a gap round the stars
        live.globalAlpha = 0.42 * out;
        live.beginPath();
        live.moveTo(x0 + (x1 - x0) * g, y0 + (y1 - y0) * g);
        live.lineTo(x0 + (x1 - x0) * (g + (1 - 2 * g) * grow), y0 + (y1 - y0) * (g + (1 - 2 * g) * grow));
        live.stroke();
      });
      f.stars.forEach(([, , m, c = "#e8eeff"], i) => {
        const on = smooth((t - i * 0.22) / 1.4) * out, n = parseInt(c.slice(1), 16);
        shine(p[i][0], p[i][1], 5 + m * 7, [n >> 16, (n >> 8) & 255, n & 255], 0.6 * on);
        dot(p[i][0], p[i][1], 0.7 + m * 0.75, "#ffffff", on);
      });
      live.globalAlpha = 0.8 * smooth((t - 3) / 2) * out;
      live.fillStyle = "#c9d3ea";
      live.font = `500 13px "Schibsted Grotesk", sans-serif`;
      live.textAlign = "center";
      live.fillText(f[document.documentElement.lang] || f.en, spot.x, spot.y + h0 * k / 2 + 18);
      return t < life;
    };
  }

  /* Satellites: one, or a fresh train of them in single file. Each fades as it enters the Earth's shadow. */
  function satellites(count) {
    const ltr = Math.random() < 0.5, y0 = R(0.08, 0.5) * H, y1 = R(0.02, 0.6) * H;
    const life = R(24, 34), gone = R(0.6, 0.95), bend = R(-0.07, 0.07) * H, gap = clamp(15 / W, 0.009, 0.03);
    const each = Array.from({ length: count }, () => R(0.55, 1));
    let t = 0;
    return dt => {
      t += dt;
      each.forEach((b, i) => {
        const p = t / life - i * gap;
        if (p < 0 || p > gone) return;
        dot((ltr ? p : 1 - p) * W, y0 + (y1 - y0) * p + bend * Math.sin(p * Math.PI), count > 1 ? 0.95 : 1.1, "#fff6e6",
          0.85 * b * smooth(p / 0.06) * smooth((gone - p) / 0.12));
      });
      return t / life - (count - 1) * gap < gone;
    };
  }

  /* ---------- aurora ---------- */

  const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FRAG = `
  precision highp float;
  uniform vec2 res, fov; uniform float t, power, seed; uniform vec3 low, high;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
  // Plan of one curtain: a long winding line running across the view. Returns light at p (x across, z away).
  float curtain(vec2 p, float z0, float s){
    float x = p.x + (noise(vec2(p.y * .8 + s, t * .03)) - .5) * 2.4;
    float wind = x * (hash(vec2(s, 3.)) - .5) * 1.1
               + (noise(vec2(x * .5 + s, t * .025)) - .5) * 2.8
               + (noise(vec2(x * 1.6 - s, t * .05 + 5.)) - .5) * .9
               + (noise(vec2(x * 5. + s * 2., t * .11)) - .5) * .2;
    float d = abs(p.y - z0 - wind);
    float sheet = exp(-d * d * 260.) + .13 * exp(-d * 2.6);
    float rays = .35 + .5 * noise(vec2(x * 9. + s, t * .2)) + .55 * pow(noise(vec2(x * 27. - s, t * .34)), 2.);
    float patches = smoothstep(.22, .7, noise(vec2(x * .5 + s * 3., t * .03 + 9.)));
    return sheet * rays * patches;
  }
  void main(){
    vec2 uv = gl_FragCoord.xy / res;
    float az = (uv.x - .5) * fov.x, el = .05 + uv.y * fov.y;
    vec3 ray = vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
    vec3 sum = vec3(0.);
    float jitter = hash(gl_FragCoord.xy * .731 + fract(t));
    const float N = 44.;
    for (float i = 0.; i < N; i++) {
      float k = (i + jitter) / N;
      vec2 at = ray.xz / ray.y * (1. + k * 1.5);
      if (at.y > 9.) break;
      float d = curtain(at, 2.7, seed);
      d *= smoothstep(0., .13, k) * (exp(-k * 5.) + .22 * exp(-k * 1.7));
      sum += d * mix(low, high, smoothstep(.1, .62, k));
    }
    sum *= 21. / N * power * smoothstep(0., .22, uv.y);
    sum = .52 * (1. - exp(-sum * 1.5));      // capped, so the text on top stays readable
    gl_FragColor = vec4(sum, max(sum.r, max(sum.g, sum.b)));
  }`;

  // oxygen green with violet, green with red tops, blue-green: real aurora colours
  const PALETTES = [
    [[0.2, 1, 0.5], [0.42, 0.22, 0.8]],
    [[0.24, 1, 0.45], [0.85, 0.18, 0.36]],
    [[0.14, 0.95, 0.66], [0.2, 0.36, 0.9]],
  ];

  let gl, uni, palette = Math.floor(R(0, 3));

  function initGL() {
    if (gl !== undefined) return gl;
    gl = auroraCanvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" }) || null;
    if (!gl) return gl;
    const prog = program(gl, VERT, FRAG);
    if (!prog) return (gl = null);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    uni = {};
    for (const n of ["res", "fov", "t", "power", "seed", "low", "high"]) uni[n] = gl.getUniformLocation(prog, n);
    return gl;
  }

  function paint(w, h, t, seed, power, low, high) {
    // the same camera on every screen: a wide one sees more sky to the sides, a phone sees more of it upwards
    const up = W > H ? 0.72 : 0.95;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uni.res, w, h);
    gl.uniform2f(uni.fov, Math.min(2.1, up * W / H * 1.05), up);
    gl.uniform1f(uni.t, t);
    gl.uniform1f(uni.seed, seed);
    gl.uniform1f(uni.power, power);
    gl.uniform3fv(uni.low, low);
    gl.uniform3fv(uni.high, high);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Some skies come out nearly empty, some solid green: try a few small ones, keep one in between.
  function goodSeed() {
    const w = 48, h = Math.max(8, Math.round(48 * H / W)), px = new Uint8Array(w * h * 4), tries = [];
    auroraCanvas.width = w; auroraCanvas.height = h;
    for (let i = 0; i < 7; i++) {
      const seed = R(0, 60);
      paint(w, h, 25, seed, 1, [1, 1, 1], [1, 1, 1]);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let sum = 0;
      for (let j = 3; j < px.length; j += 4) sum += px[j];
      tries.push([sum, seed]);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    return tries.sort((a, b) => b[0] - a[0])[2][1];
  }

  function aurora() {
    if (!initGL()) return null;
    palette = (palette + 1) % PALETTES.length;
    const [low, high] = PALETTES[palette];
    const life = R(55, 80), seed = goodSeed(), speed = R(0.8, 1.4);
    let t = 0, wait = 0;
    auroraCanvas.style.display = "";
    return dt => {
      t += dt;
      if ((wait -= dt) <= 0) {             // soft and slow: 30 frames a second, half the resolution
        wait = 1 / 30;
        const k = Math.min(1, 640 / Math.max(W, H)), w = Math.ceil(W * k), h = Math.ceil(H * k);
        if (auroraCanvas.width !== w || auroraCanvas.height !== h) { auroraCanvas.width = w; auroraCanvas.height = h; }
        paint(w, h, t * speed, seed, smooth(t / 9) * smooth((life - t) / 12) * (0.9 + 0.1 * Math.sin(t * 0.5)), low, high);
      }
      if (t < life) return true;
      auroraCanvas.style.display = "none";
      return false;
    };
  }

  /* ---------- what happens when: never two sights at once ---------- */

  const EVENTS = {
    aurora, supernova, andromeda,
    pioggia: shower, cometa: comet, costellazione: constellation,
    satellite: () => satellites(1), starlink: () => satellites(Math.round(R(14, 22))),
  };
  let nextMeteor = R(1.5, 3), nextEvent = R(7, 10), bag = [];

  function start(name) {
    event = EVENTS[name]();
    if (event) { lastEvent = name; document.dispatchEvent(new CustomEvent("sight", { detail: name })); }   // for the notebook in extra.js
  }

  // Shuffle bag: every sight comes up once before any of them repeats.
  function nextSight() {
    if (!bag.length) bag = Object.keys(EVENTS).sort(() => Math.random() - 0.5);
    if (bag.at(-1) === lastEvent) bag.unshift(bag.pop());
    return bag.pop();
  }

  function step(dt) {
    now += dt;
    if (inked) { live.clearRect(0, 0, W, H); inked = false; }
    milkyWay.draw(dt);
    drawRemnants(dt);

    if (event) {
      if (!event(dt)) { event = null; document.dispatchEvent(new Event("sightend")); nextEvent = now + R(12, 35); }
    } else if (now > nextEvent && !meteors.length) {
      start(nextSight());
      if (!event) nextEvent = now + 1;                              // no free place for that one: try another
    }
    if (now > nextMeteor) {
      if (!event || !["aurora", "pioggia"].includes(lastEvent)) shoot();
      nextMeteor = now + 2.5 - Math.log(1 - Math.random()) * 6;     // irregular, like real ones
    }
    meteors = meteors.filter(m => drawMeteor(m, dt));
    const show = inked ? "" : "hidden";
    if (liveCanvas.style.visibility !== show) liveCanvas.style.visibility = show;
  }

  layout();
  // Only rebuild the star field when its CSS box actually changes.
  new ResizeObserver(() => {
    if (root.clientWidth !== W || root.clientHeight !== H) layout();
  }).observe(root);
  if (still) return;

  const asked = new URLSearchParams(location.search).get("cielo");
  if (Object.hasOwn(EVENTS, asked || "")) { nextEvent = 0.5; bag = [asked]; }

  window.sky = { show(name) { start(name); if (!event) { nextEvent = now + 4; document.dispatchEvent(new Event("sightend")); } return !!event; } };
  window.pageClock.add(step);
})();
