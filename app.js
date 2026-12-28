// App «Poco a poco»: los cuadernos de la colección para hacerlos con el dedo o con un lápiz táctil.
// Tan tranquila como el papel: una tarea por pantalla, en blanco y negro, con tres casillas, la estrella y «Ahora, los dos».
// Usa trazos.js y poco-a-poco.js (copias del motor de papel: letras, cifras y dibujos) y cuadernos.js (los datos).
(() => {
"use strict";
const app = $("app"), KEY = "poco-a-poco";
const NUM = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const TODO = "#e6e8ef", NOW = "#cbcfdb", SEEN = "#e3e6ee"; // trazo por hacer, trazo que toca y casilla ya pisada

// ---------- Lo que se apunta: se queda en el aparato ----------
const st = { voz: true, hechas: {} };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin permiso para guardar se juega igual */ }
if (!st.hechas || typeof st.hechas !== "object" || Array.isArray(st.hechas)) st.hechas = {}; // si lo guardado viene dañado, se empieza de cero
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ídem */ } };
const clave = (c, i) => `${c.id}-${i}`;
const hecha = (c, i) => st.hechas[clave(c, i)];

// ---------- Voz: la del propio aparato, en español ----------
const voz = {
  ok: "speechSynthesis" in window && "SpeechSynthesisUtterance" in window, v: null, u: null, t: 0, c: 0, mudo: false,
  // Solo valen las voces que hablan desde el propio aparato: las que algunos navegadores de ordenador sintetizan en la red
  // mandarían el texto fuera. mudo: hay voces, pero ninguna así en español (con la lista aún vacía, como al arrancar en iOS, se habla igual).
  pick() {
    const todas = speechSynthesis.getVoices();
    // Las voces Eloquence de Apple (Eddy, Flo, Grandma…) suenan a robot y salen las primeras de la lista: no se eligen nunca
    const robot = v => /eloquence/i.test(v.voiceURI || "") || /^(Eddy|Flo|Grandma|Grandpa|Abuela|Abuelo|Reed|Rocko|Sandy|Shelley)\b/.test(v.name || "");
    const es = todas.filter(v => /^es/i.test(v.lang) && v.localService !== false && !robot(v));
    // En un iPad la lista de Safari puede no traer la voz española del aparato: sin elegir voz, solo con el idioma, habla la del sistema
    const apple = todas.some(v => /^com\.apple\./i.test(v.voiceURI || ""));
    this.v = es.find(v => /^es[-_]ES/i.test(v.lang)) || (apple ? null : es[0]) || null;
    this.mudo = todas.length > 0 && !this.v && !apple;
  },
  habla() { return this.ok && st.voz && !this.mudo; },
  say(t) {
    if (!t || !this.habla()) return;
    try {
      if (!this.v) { this.pick(); if (this.mudo) return; } // en iOS la lista de voces puede llegar tarde
      const u = this.u = new SpeechSynthesisUtterance(t.toLowerCase()); // en minúsculas, para que no deletree las mayúsculas
      u.lang = this.v ? this.v.lang : "es-ES"; if (this.v) u.voice = this.v; u.rate = .9;
      clearTimeout(this.t);
      // Si estaba hablando se corta, y lo que llega pegado a un cancel() espera un instante: Safari se lo traga
      const now = Date.now();
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); this.c = now; }
      if (now - this.c < 100) this.t = setTimeout(() => speechSynthesis.speak(this.u), 100); else speechSynthesis.speak(u);
    } catch (e) { /* sin voz, el título dice qué hay que hacer */ }
  },
  stop() { clearTimeout(this.t); if (this.ok) try { speechSynthesis.cancel(); this.c = Date.now(); } catch (e) { /* nada que parar */ } }
};
if (voz.ok) { voz.pick(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", () => voz.pick()); }

// ---------- Piezas comunes ----------
// Cuando ya hay una versión nueva guardada se estrena al pasar por la portada, nunca en mitad de una tarea
let nueva = false;
const alDia = () => { if (nueva && app.querySelector(".inicio")) location.reload(); };
let timers = [];
const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
function show(html) { timers.forEach(clearTimeout); timers = []; app.innerHTML = html; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inBox = (p, b) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
const clear = node => { while (node.firstChild) node.removeChild(node.firstChild); };
const vis = (node, on) => node.setAttribute("visibility", on ? "visible" : "hidden");
function shuffle(list, rand) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const star = ok => ic("estrella", "st" + (ok ? " ok" : ""));
const ARO = `<svg class="aro" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg>`;

// Botón que solo responde si se mantiene pulsado: para salir y para la guía, que no son cosa del niño
function hold(btn, fn, ms) {
  let id = 0;
  const stop = () => { clearTimeout(id); btn.classList.remove("held"); };
  // El reloj es de los que se paran al cambiar de pantalla: un botón que ya no está no puede abrir nada
  btn.addEventListener("pointerdown", e => { e.preventDefault(); stop(); btn.classList.add("held"); id = later(() => { stop(); fn(); }, ms); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(t => btn.addEventListener(t, stop));
  // En una pantalla táctil el dedo que se sale del botón no avisa: se mira dónde está
  btn.addEventListener("pointermove", e => { const r = btn.getBoundingClientRect(); if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) stop(); });
  btn.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
}

// Ficha con una letra o una cifra, para tocar o arrastrar
function tile(svg, k, x, y, w, h) {
  const g = el("g", { class: "ficha", "data-k": k }, svg);
  el("rect", { x, y, width: w, height: h, rx: 7, fill: "#fff", stroke: INK, "stroke-width": 1.1 }, g);
  const H = h * .6; glyph(g, k, x + w / 2, y + (h - H) / 2, H, 10);
  return { g, k, x, y, w, h };
}

// Arrastrar el punto verde por un trazo: solo avanza hacia delante y si el dedo va cerca de la línea.
// o: { d, g (grupo donde va la tinta), map (del trazo a las unidades del lienzo), scale, sw (grosor de la tinta), end }
function trace(ctx, o) {
  const { svg } = ctx, map = o.map || (q => [q.x, q.y]);
  const ink = el("path", { d: o.d, fill: "none", stroke: INK, "stroke-width": o.sw, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 100, "stroke-dasharray": "0 100", visibility: "hidden", "data-ink": "" }, o.g || svg);
  const L = ink.getTotalLength(), n = Math.max(4, Math.ceil(L * (o.scale || 1))), pts = [];
  for (let i = 0; i <= n; i++) pts.push(map(ink.getPointAtLength(L * i / n)));
  const top = el("g", {}, svg), tip = el("polygon", { fill: INK, stroke: "none", opacity: .5 }, top);
  const dot = el("circle", { r: 5.2, fill: GREEN, stroke: "#fff", "stroke-width": 1.3, class: "tirador" }, top);
  let head = 0, on = false;
  const draw = () => {
    vis(ink, head > 0); ink.setAttribute("stroke-dasharray", `${100 * head / n} 100`);
    dot.setAttribute("cx", pts[head][0]); dot.setAttribute("cy", pts[head][1]);
    const a = Math.min(n, head + 11); // la flechita va un poco por delante y dice hacia dónde tirar
    vis(tip, a - head >= 8); if (a - head < 8) return;
    const [x, y] = pts[a], [px, py] = pts[a - 1], t = Math.atan2(y - py, x - px), c = Math.cos(t), s = Math.sin(t), z = 3;
    tip.setAttribute("points", [[z, 0], [-z * .7, z * .8], [-z * .7, -z * .8]].map(([u, v]) => `${x + u * c - v * s},${y + u * s + v * c}`).join(" "));
  };
  ctx.on = {
    down: p => { on = dist(p, pts[head]) <= ctx.tol() * 1.5; if (!on) ctx.pulse(dot); return on; },
    move: p => {
      if (!on) return;
      let best = -1, bd = ctx.tol();
      for (let i = head + 1, m = Math.min(n, head + 16); i <= m; i++) { const d = dist(p, pts[i]); if (d < bd) { bd = d; best = i; } }
      if (best < 0) return;
      head = best >= n - 2 ? n : best; draw(); ctx.touch();
      if (head === n) { on = false; top.remove(); ctx.on = {}; o.end(); }
    },
    up: () => { on = false; },
    cancel: () => { on = false; }
  };
  ctx.idle(() => ctx.pulse(dot));
  draw();
}

// ---------- Las tareas ----------
// Cada una recibe ctx (el lienzo y lo común: avance, voz, pistas) y s (los datos de la hoja).
// Ninguna tiene fallos que borrar: lo que no toca, simplemente no avanza.
const TAREAS = {
  // Unir puntos en orden, arrastrando de uno a otro o tocándolos. Al cerrar, la figura se rellena.
  dots(ctx, s) {
    const { svg } = ctx, pts = s.pts, n = pts.length, [cx, cy] = s.c, total = s.open ? n : n + 1;
    // El lienzo se ajusta a la figura (y a sus números) para que salga lo más grande posible
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x1 = Math.min(...xs) - 17, y1 = Math.min(...ys) - 17;
    if (s.pre) ctx.view(184, s.h); else ctx.view(Math.max(...xs) + 17 - x1, Math.max(...ys) + 17 - y1, y1, x1);
    const fill = el("polygon", { points: pts.map(p => p.join()).join(" "), fill: s.fill || "#f7df86", stroke: "none", class: "relleno" }, svg);
    if (s.pre) el("g", { fill: "none", stroke: INK, "stroke-width": .9 }, svg).innerHTML = s.pre; // encima del relleno, para que no lo tape
    const lines = el("g", { stroke: INK, "stroke-width": 1.6, "stroke-linecap": "round" }, svg);
    const rubber = el("line", { stroke: GREY, "stroke-width": 1.2, "stroke-dasharray": "2.6 2.6", "stroke-linecap": "round", visibility: "hidden" }, svg);
    const labs = [], marks = pts.map(([x, y], i) => {
      const d = Math.hypot(x - cx, y - cy) || 1, k = (s.inv || []).includes(i + 1) ? -1 : 1;
      const [lx, ly] = (s.lab && s.lab[i + 1]) || [k * (x - cx) / d * 11, k * (y - cy) / d * 11];
      labs[i] = [x + lx, y + ly]; glyph(svg, i + 1, x + lx, y + ly - 4, 8, 11);
      return el("circle", { cx: x, cy: y, r: i ? 2.1 : 3.4, fill: i ? INK : GREEN, stroke: "none", "data-dot": i + 1 }, svg);
    });
    let k = 0; // a cuántos puntos se ha llegado
    const hit = p => {
      const t = pts[k % n];
      if (Math.min(dist(p, t), dist(p, labs[k % n])) > ctx.tol()) return false; // tocar el número vale como tocar su punto
      if (k) { const a = pts[k - 1]; el("line", { x1: a[0], y1: a[1], x2: t[0], y2: t[1] }, lines); }
      k++;
      // Al llegar al último número falta cerrar la figura: se dice y se señala, porque la frase del principio ya no se oye
      if (k <= n) ctx.say(k === n && !s.open ? `${NUM[k] || k}. Y vuelve al punto verde.` : NUM[k] || String(k));
      if (k === n && !s.open) ctx.pulse(marks[0]);
      ctx.progress(k, total);
      if (k === total) { vis(rubber, false); if (!s.open) fill.classList.add("lleno"); ctx.done(); }
      return true;
    };
    const band = p => {
      if (!k || k >= total) return;
      const a = pts[k - 1];
      rubber.setAttribute("x1", a[0]); rubber.setAttribute("y1", a[1]); rubber.setAttribute("x2", p[0]); rubber.setAttribute("y2", p[1]); vis(rubber, true);
    };
    ctx.on = {
      down: p => { if (hit(p)) return true; if (!k) return ctx.pulse(marks[0]); band(p); return dist(p, pts[k - 1]) <= ctx.tol() * 1.5; },
      move: p => { hit(p); band(p); },
      up: () => vis(rubber, false),
      cancel: () => vis(rubber, false)
    };
    ctx.idle(() => ctx.pulse(marks[k % n]));
  },

  // Un dibujo y su palabra con un hueco: se toca la letra que falta o se arrastra hasta el hueco.
  // Las tres fichas son las letras que faltan en las tres palabras, para elegir entre sonidos conocidos.
  missing(ctx, s) {
    const { svg } = ctx, n = s.items.length, pool = [...new Set(s.items.map(([, w, at = 0]) => w[at]))];
    for (const ch of "AEOLMT") if (pool.length < 3 && !pool.includes(ch)) pool.push(ch);
    ctx.view(184, 176);
    let r = 0, prev = -1;
    const step = () => {
      clear(svg);
      const [icon, w, at = 0] = s.items[r], H = 30, top = 70, g = wordGap(H), ok = w[at];
      use(svg, icon, 64, 2, 56);
      let x = (184 - wordWidth(w, H)) / 2;
      const xs = [...w].map(ch => { const x0 = x; x += widthOf(ch, H) + g; return x0; });
      const gap = { x: xs[at] - 3.5, y: top - 4.5, w: widthOf(ok, H) + 7, h: H + 9 };
      const hueco = el("rect", { x: gap.x, y: gap.y, width: gap.w, height: gap.h, rx: 3.5, fill: SOFT, stroke: GREY, "stroke-width": .7, "stroke-dasharray": "2.6 2.2" }, svg);
      [...w].forEach((ch, i) => { if (i !== at) drawGlyph(svg, ch, xs[i], top, H, "plain", INK, { w: 9 }); });
      const ks = shuffle([ok, ...pool.filter(k => k !== ok).slice(0, 2)], rng(31 + r * 7 + (s.seed || 0)));
      // La letra que toca no cae dos veces seguidas en el mismo sitio: repetir el toque no resuelve el paso siguiente
      { const i = ks.indexOf(ok); if (i === prev) { const j = (i + 1) % ks.length; [ks[i], ks[j]] = [ks[j], ks[i]]; } prev = ks.indexOf(ok); }
      const tw = 44, th = 48, gx = 16, x0 = (184 - 3 * tw - 2 * gx) / 2, tiles = ks.map((k, i) => tile(svg, k, x0 + i * (tw + gx), 122, tw, th));
      let drag = null, busy = false;
      const off = (t, dx, dy, soft) => { t.g.classList.toggle("suelta", !!soft); t.g.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : ""; };
      const right = t => {
        busy = true;
        off(t, gap.x + gap.w / 2 - (t.x + t.w / 2), gap.y + gap.h / 2 - (t.y + t.h / 2), true);
        tiles.forEach(o => { if (o !== t) o.g.setAttribute("opacity", .25); });
        later(() => { t.g.remove(); hueco.setAttribute("fill", "#fff"); hueco.removeAttribute("stroke-dasharray"); drawGlyph(svg, ok, xs[at], top, H, "plain", INK, { w: 9 }); }, 260);
        r++; ctx.next(r, n, step);
      };
      ctx.repeat = `${s.say} ${w}.`;
      if (r) ctx.say(w); else ctx.first = ctx.repeat;
      ctx.on = {
        down: p => { if (busy) return; const t = tiles.find(t => inBox(p, t)); if (!t) return; drag = { t, p0: p, far: false }; svg.appendChild(t.g); off(t, 0, 0); return true; },
        move: p => { if (!drag) return; const dx = p[0] - drag.p0[0], dy = p[1] - drag.p0[1]; if (Math.hypot(dx, dy) > 4) drag.far = true; if (drag.far) off(drag.t, dx, dy); },
        up: p => {
          if (!drag) return;
          const { t, p0, far } = drag; drag = null;
          // Si el dedo acaba cerca de donde empezó, ha sido un toque aunque resbale un poco; si no, cuenta dónde suelta la ficha
          const tap = dist(p, p0) < t.w / 3, c = [t.x + t.w / 2 + p[0] - p0[0], t.y + t.h / 2 + p[1] - p0[1]];
          const over = tap || (Math.abs(c[0] - gap.x - gap.w / 2) < gap.w / 2 + 16 && Math.abs(c[1] - gap.y - gap.h / 2) < gap.h / 2 + 16);
          if (over && t.k === ok) return right(t);
          off(t, 0, 0, true); if (over) later(() => ctx.no(t.g), far ? 230 : 0); // una letra que no es vuelve a su sitio y dice que no
        },
        cancel: () => { if (drag) { off(drag.t, 0, 0, true); drag = null; } }
      };
      ctx.idle(() => { if (!busy && !drag) tiles.forEach(t => ctx.pulse(t.g)); });
    };
    step();
  },

  // Caminos para llevar el punto verde de un dibujo a otro, uno cada vez: rows [[desde, hasta, forma]]
  paths(ctx, s) {
    const { svg } = ctx, n = s.rows.length;
    const D = { recto: "M48 75H136", olas: "M48 75q11 -64 22 0t22 0t22 0t22 0", picos: "M48 105L62.7 45L77.3 105L92 45L106.7 105L121.3 45L136 105", montes: "M48 105" + "c0 -80 22 -80 22 0".repeat(4) };
    ctx.view(184, 150);
    let r = 0;
    const step = () => {
      clear(svg);
      const [from, to, kind] = s.rows[r], y = kind === "recto" || kind === "olas" ? 75 : 105;
      use(svg, from, 2, y - 21, 42); use(svg, to, 140, y - 21, 42);
      el("path", { d: D[kind], fill: "none", stroke: GREY, "stroke-width": 1.5, "stroke-dasharray": "3.2 3.2", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
      trace(ctx, { d: D[kind], sw: 2.4, end: () => { r++; ctx.next(r, n, step); } });
    };
    step();
  },

  // Escribir una palabra letra a letra: arriba el modelo, en grande la letra que toca, trazo a trazo y en su orden
  name(ctx, s) {
    const { svg } = ctx, letters = [...s.word], n = letters.length;
    const Hm = Math.min(22, 118 * 100 / wordWidth(s.word, 100)), mx = (184 - 34 - wordWidth(s.word, Hm)) / 2;
    const up = Math.max(...letters.map(ch => GLYPHS[ch].top || 0)) * Hm / 100; // sitio por arriba para la tilde de Á o la rayita de Ñ
    ctx.view(184, 178 + up, -up);
    let li = 0;
    const step = () => {
      clear(svg);
      use(svg, s.icon, mx, 3, 26);
      let x = mx + 34;
      letters.forEach((ch, i) => {
        drawGlyph(svg, ch, x, 5, Hm, "plain", i < li ? INK : i === li ? GREY : NOW, { w: 10 });
        if (i === li) el("line", { x1: x, x2: x + widthOf(ch, Hm), y1: Hm + 10.5, y2: Hm + 10.5, stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round" }, svg);
        x += widthOf(ch, Hm) + wordGap(Hm);
      });
      const ch = letters[li], G = GLYPHS[ch], H = 120 * 100 / (100 + (G.top || 0)), top = 170 - H, k = H / 100, x0 = (184 - G.W * k) / 2;
      const under = el("g", {}, svg), over = el("g", {}, svg); // primero todos los trazos en gris; la tinta, siempre encima
      const strokes = G.s.map(st => {
        const d = st.d || st, dx = st.dx || 0, tf = { transform: `translate(${x0 + dx * k} ${top}) scale(${k})` };
        const guide = el("path", { d, fill: "none", stroke: TODO, "stroke-width": 10, "stroke-linecap": "round", "stroke-linejoin": "round" }, el("g", tf, under));
        return { d, guide, g: el("g", tf, over), map: q => [x0 + k * (dx + q.x), top + k * q.y] };
      });
      const run = i => {
        if (i === strokes.length) { li++; ctx.say(li < n ? ch : s.word); return ctx.next(li, n, step); }
        const st = strokes[i]; st.guide.setAttribute("stroke", NOW);
        trace(ctx, { g: st.g, d: st.d, map: st.map, scale: k, sw: 7.5, end: () => run(i + 1) });
      };
      run(0);
    };
    step();
  },

  // Contar: se toca cada dibujo (se va numerando) y después el número. items [[dibujo, cuántos]]
  count(ctx, s) {
    const { svg } = ctx, n = s.items.length;
    let r = 0, prev = -1;
    const step = () => {
      clear(svg);
      const [icon, q] = s.items[r], per = q <= 5 ? q : Math.ceil(q / 2), rows = Math.ceil(q / per), size = Math.min(34, 176 / per);
      const ty = Math.max(96, 14 + rows * (size + 14)), tw = 44, th = 48, gx = 16, x0 = (184 - 3 * tw - 2 * gx) / 2;
      ctx.view(184, ty + th + 6);
      const things = Array.from({ length: q }, (_, i) => {
        const row = Math.floor(i / per), inRow = row < rows - 1 ? per : q - per * (rows - 1), j = i - row * per;
        const t = { x: (184 - inRow * size) / 2 + j * size, y: 6 + row * (size + 14), w: size, h: size, n: 0 };
        t.bg = el("circle", { cx: t.x + size / 2, cy: t.y + size / 2, r: size * .48, fill: SEEN, stroke: "none", visibility: "hidden" }, svg);
        // El pulso de la pista va en un <g>: en Safari un <use> con x e y no crece sobre su centro, se desliza
        t.u = el("g", { style: "--k:1.15" }, svg); use(t.u, icon, t.x + size * .07, t.y + size * .07, size * .86);
        return t;
      });
      const lo = Math.max(1, Math.min(8, q - 1)), ns = shuffle([lo, lo + 1, lo + 2], rng(17 + r * 5 + q));
      { const i = ns.indexOf(q); if (i === prev) { const j = (i + 1) % ns.length; [ns[i], ns[j]] = [ns[j], ns[i]]; } prev = ns.indexOf(q); } // el número que toca cambia de sitio de un paso a otro
      const tiles = ns.map((k, i) => tile(svg, k, x0 + i * (tw + gx), ty, tw, th));
      let c = 0, busy = false;
      ctx.on = { down: p => {
        if (busy) return;
        const t = things.find(t => !t.n && inBox(p, t));
        // Al contar el último se le dice el paso que falta, porque la frase del principio ya no se oye
        if (t) { t.n = ++c; vis(t.bg, true); glyph(svg, c, t.x + size / 2, t.y + size + 2, 10, 11); ctx.say(c === q ? `${NUM[c]}. Ahora toca el número.` : NUM[c]); return; }
        const k = tiles.find(t => inBox(p, t));
        if (!k) return;
        if (k.k !== q) return ctx.no(k.g);
        busy = true;
        el("rect", { x: k.x - 2.5, y: k.y - 2.5, width: tw + 5, height: th + 5, rx: 9, fill: "none", stroke: INK, "stroke-width": 1.8 }, svg);
        tiles.forEach(o => { if (o !== k) o.g.setAttribute("opacity", .25); });
        ctx.say(NUM[q]); r++; ctx.next(r, n, step);
      } };
      // Si se queda parado: lo que falta por contar o, si ya está todo contado, los números
      ctx.idle(() => { if (busy) return; const t = things.find(t => !t.n); if (t) ctx.pulse(t.u); else tiles.forEach(k => ctx.pulse(k.g)); });
    };
    step();
  },

  // Camino de letras en una cuadrícula de 5 × 6, la misma que sale en papel: se pisan en orden las casillas con la letra
  lpath(ctx, s) {
    const { svg } = ctx, C = 26, x0 = 27, y0 = 3, rand = rng(s.seed), path = s.path, n = path.length, on = new Set(path.map(p => p.join()));
    ctx.view(184, 162);
    const mid = ([c, r]) => [x0 + c * C + C / 2, y0 + r * C + C / 2];
    const fills = el("g", {}, svg), cells = {};
    const route = el("polyline", { fill: "none", stroke: INK, "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .22, points: "" }, svg);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
      const bg = el("rect", { x: x0 + c * C, y: y0 + r * C, width: C, height: C, fill: "#fff", stroke: GREY, "stroke-width": .4 }, fills), g = el("g", {}, svg);
      glyph(g, on.has(`${c},${r}`) ? s.letter : s.others[Math.floor(rand() * s.others.length)], x0 + c * C + C / 2, y0 + r * C + 6, 14, 9);
      cells[`${c},${r}`] = { bg, g, seen: false };
    }
    el("rect", { x: x0, y: y0, width: 5 * C, height: 6 * C, rx: 2, fill: "none", stroke: INK, "stroke-width": .8 }, svg);
    const a = mid(path[0]), b = mid(path[n - 1]), line = [[x0 - 3, a[1]]];
    use(svg, s.from, 2, a[1] - 10, 20, s.flip);
    const dot = el("circle", { cx: x0 - 3, cy: a[1], r: 3, fill: GREEN, stroke: "none" }, svg);
    use(svg, s.to, x0 + 5 * C + 4, b[1] - 10, 20);
    let k = 0;
    const enter = (p, tap) => {
      if (k >= n) return false;
      if (!k && dist(p, [x0 - 3, a[1]]) <= ctx.tol()) p = mid(path[0]); // tocar el punto verde es pisar la primera casilla
      const c = Math.floor((p[0] - x0) / C), r = Math.floor((p[1] - y0) / C);
      if (c < 0 || c > 4 || r < 0 || r > 5) return false;
      const cell = cells[`${c},${r}`];
      if (c !== path[k][0] || r !== path[k][1]) {
        // Una casilla con la letra que aún no toca no es un fallo: se le enseña cuál va ahora. Otra letra sí dice que no.
        if (tap && !cell.seen) { if (on.has(`${c},${r}`)) ctx.pulse(cells[path[k].join()].g); else ctx.no(cell.g); }
        return false;
      }
      const m = mid([c, r]);
      if (!tap && (Math.abs(p[0] - m[0]) > C * .4 || Math.abs(p[1] - m[1]) > C * .4)) return false; // al arrastrar hay que entrar bien en la casilla
      cell.seen = true; cell.bg.setAttribute("fill", SEEN); line.push(m); k++;
      if (k === n) line.push([x0 + 5 * C + 4, b[1]]);
      route.setAttribute("points", line.map(q => q.join()).join(" "));
      ctx.progress(k, n); if (k === n) ctx.done();
      return true;
    };
    ctx.on = { down: p => enter(p, true), move: p => { enter(p, false); } };
    ctx.idle(() => ctx.pulse(k && k < n ? cells[path[k].join()].g : dot));
  },

  // Colorear según el número: se toca un color y después las formas que llevan su número
  colorkey(ctx, s) {
    const { svg } = ctx;
    ctx.view(184, s.h + 42, -42);
    const pal = el("g", { style: "--k:1.12" }, svg);
    const sw = s.key.map(([, color], i) => {
      const cx = 184 * (i + .5) / s.key.length + 8, cy = -23;
      glyph(pal, i + 1, cx - 24, cy - 7, 14, 11);
      const ring = el("circle", { cx, cy, r: 14.6, fill: "none", stroke: INK, "stroke-width": 1.7, visibility: "hidden" }, pal);
      el("circle", { cx, cy, r: 11, fill: color, stroke: INK, "stroke-width": .8, "data-color": i + 1 }, pal);
      return { k: i + 1, ring, x: cx - 32, y: cy - 18, w: 50, h: 36 };
    });
    el("g", { fill: "none", stroke: INK, "stroke-width": .9 }, svg).innerHTML = s.extra || "";
    const parts = s.parts.map(([k, shape, lx, ly, lH = 9]) => {
      const g = el("g", { fill: "#fff", stroke: INK, "stroke-width": .9, "data-part": k }, svg); g.innerHTML = shape;
      const lab = el("g", { "pointer-events": "none" }, svg); glyph(lab, k, lx, ly - lH / 2, lH, 10);
      return { k, g, lab, done: false };
    });
    // La parte que hay bajo el dedo, empezando por la de encima. Una parte puede ser varias formas o llevar su propio giro:
    // cada forma se prueba en sus propias coordenadas.
    const under = e => {
      const list = [...parts].reverse();
      if (!SVGGeometryElement.prototype.isPointInFill) { const hit = document.elementFromPoint(e.clientX, e.clientY); return list.find(t => t.g.contains(hit)); }
      return list.find(t => [...t.g.querySelectorAll("path,circle,ellipse,rect,polygon")].some(n => { const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return n.isPointInFill(q.matrixTransform(n.getScreenCTM().inverse())); }));
    };
    let cur = 0;
    ctx.on = { down: (p, e) => {
      const w = sw.find(w => inBox(p, w));
      if (w) { cur = w.k; sw.forEach(o => vis(o.ring, o === w)); return; }
      const part = under(e);
      if (!part || part.done) return;
      if (!cur) return ctx.pulse(pal);
      if (cur !== part.k) return ctx.no(part.g);
      part.done = true; part.g.setAttribute("fill", s.key[cur - 1][1]); vis(part.lab, false);
      ctx.progress(s.key.filter((_, i) => parts.every(t => t.k !== i + 1 || t.done)).length, s.key.length);
      if (parts.every(t => t.done)) ctx.done();
    } };
    ctx.idle(() => { const t = cur && parts.find(t => !t.done && t.k === cur); ctx.pulse(t ? t.lab : pal); });
  },

  // Seis dibujos y tres órdenes que dice la voz (o lee el adulto): se tocan en el orden que se ha oído
  listen(ctx, s) {
    const { svg } = ctx;
    ctx.view(184, 128);
    const zs = s.icons.map((name, i) => {
      const x = 8 + (i % 3) * 60, y = 4 + Math.floor(i / 3) * 62, g = el("g", { "data-icon": name }, svg);
      use(g, name, x + 4, y + 4, 48);
      return { name, g, x, y, w: 56, h: 56, ring: el("circle", { cx: x + 28, cy: y + 28, r: 29, fill: "none", stroke: INK, "stroke-width": 1.6, "stroke-dasharray": "5 4", visibility: "hidden" }, g) };
    });
    let o = 0, k = 0, busy = false, avisos = 0;
    const give = first => { const t = s.orders[o].say; avisos = 0; ctx.repeat = t; ctx.orden(t); if (first) ctx.first = `${s.say} ${t}`; else ctx.say(t); };
    ctx.on = { down: p => {
      if (busy) return;
      const z = zs.find(z => inBox(p, z)), want = s.orders[o].want;
      if (!z || want.slice(0, k).includes(z.name)) return; // los que ya ha tocado en esta orden ni cuentan ni dicen que no
      if (z.name !== want[k]) { ctx.no(z.g); return; }
      vis(z.ring, true); k++;
      if (k < want.length) return;
      busy = true; o++; k = 0;
      ctx.progress(o, s.orders.length);
      if (o === s.orders.length) return later(ctx.done, 450);
      later(() => { zs.forEach(z => vis(z.ring, false)); busy = false; give(); }, 1300);
    } };
    // Si pasa un buen rato sin acertar, la orden se repite una sola vez; para oírla más veces está la oreja
    ctx.idle(() => { if (!busy && ++avisos === 2) ctx.say(ctx.repeat); });
    give(true);
  }
};

// ---------- Pantallas ----------
// Portada: los ratos del cuaderno. El punto verde marca el que toca; cada estrella, una tarea hecha.
function home() {
  const c = CUADERNOS[0], ratos = Array.from({ length: Math.ceil(c.sheets.length / 2) }, (_, r) => r);
  const lleno = r => hecha(c, 2 * r) && (2 * r + 1 >= c.sheets.length || hecha(c, 2 * r + 1)), hoy = ratos.find(r => !lleno(r));
  voz.stop();
  show(`<main class="juego inicio">
    <header class="portada">${ic(c.icon, "sello")}<div><small>POCO A POCO · ${c.n}</small><h1>${c.title}</h1></div></header>
    <div class="ratos">${ratos.map(r => `<button class="rato${r === hoy ? " hoy" : ""}" data-r="${r}" aria-label="Rato ${r + 1}"><svg class="num" viewBox="0 0 60 100"></svg><span class="par">${star(hecha(c, 2 * r))}${2 * r + 1 < c.sheets.length ? star(hecha(c, 2 * r + 1)) : ""}</span></button>`).join("")}</div>
    <button class="parati" aria-label="Para quien acompaña: mantén pulsado">PARA TI</button>
  </main>`);
  app.querySelectorAll(".rato").forEach(b => { glyph(b.querySelector(".num"), +b.dataset.r + 1, 30, 4, 92, 11); b.addEventListener("click", () => rato(c, +b.dataset.r)); });
  hold(app.querySelector(".parati"), () => guia(c), 1000);
  alDia();
}

// Un rato: tarea, movimiento, tarea, movimiento y se acabó. No hay «siguiente».
function rato(c, r) {
  // Si dejó el rato a medias, sigue por la tarea que falta en vez de repetir la que ya hizo
  const todos = [2 * r, 2 * r + 1].filter(i => i < c.sheets.length), falta = todos.filter(i => !hecha(c, i));
  const pasos = falta.length && falta.length < todos.length ? falta : todos;
  const sigue = k => k === pasos.length ? fin(c, pasos.length) : tarea(c, pasos[k], () => mover(c, pasos[k], () => sigue(k + 1)));
  sigue(0);
}

function tarea(c, i, next) {
  const s = c.sheets[i];
  show(`<main class="juego hoja">
    <header class="hd"><button class="oir" aria-label="Oír qué hay que hacer"${voz.habla() ? "" : " hidden"}>${ic("oreja")}</button><h1>${s.t}</h1><button class="salir" aria-label="Salir: mantén pulsado">${ic("casa")}${ARO}</button></header>
    <div class="work"><p class="orden" hidden></p><svg class="lienzo ic" id="lienzo"></svg></div>
    <div class="done"><div class="steps"><i></i><i></i><i></i></div>${ic("estrella", "star")}</div>
  </main>`);
  const svg = $("lienzo"), boxes = app.querySelectorAll(".steps i"), t0 = Date.now();
  let over = false, active = null, engaged = false, anchor = [0, 0], downAt = 0, movedAt = -1e9, penAt = -1e9, penOn = false, hint = null, idleId = 0;
  const arm = () => { clearTimeout(idleId); if (hint && !over) idleId = later(() => { if (!over && hint) hint(); arm(); }, 7000); };
  const ctx = {
    svg, on: {}, first: "", repeat: s.say, touch: arm,
    view(w, h, y0 = 0, x0 = 0) { svg.setAttribute("viewBox", `${x0} ${y0} ${w} ${h}`); },
    // Del dedo a las unidades del lienzo
    pt(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; },
    // Cuánto puede alejarse el dedo: unos 44 px de pantalla, lo que ocupa la yema de un niño
    tol() { return Math.min(16, Math.max(8, 44 / svg.getScreenCTM().a)); },
    say: t => voz.say(t),
    // Las tres casillas se marcan según la parte hecha
    progress(a, b) { const n = Math.floor(3 * a / b + 1e-9); boxes.forEach((x, k) => x.classList.toggle("ok", k < n)); arm(); },
    // Paso hecho: al siguiente o, si era el último, a terminar
    next(a, b, step) { ctx.progress(a, b); later(a < b ? step : ctx.done, a < b ? 1100 : 450); },
    idle(fn) { hint = fn; arm(); },
    no(node) { node.classList.remove("no"); node.getBoundingClientRect(); node.classList.add("no"); later(() => node.classList.remove("no"), 330); },
    pulse(node) { node.classList.remove("late"); node.getBoundingClientRect(); node.classList.add("late"); later(() => node.classList.remove("late"), 760); },
    // La orden por escrito solo sale si no hay voz, para que la lea quien acompaña
    orden(t) { const p = app.querySelector(".orden"); p.textContent = t; p.hidden = voz.habla(); },
    done() {
      if (over) return;
      over = true; ctx.on = {};
      boxes.forEach(x => x.classList.add("ok")); app.querySelector(".star").classList.add("ok");
      const h = hecha(c, i) || { n: 0 }, d = new Date();
      const ult = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); // el día de aquí, no el de Greenwich
      st.hechas[clave(c, i)] = { n: h.n + 1, ult, seg: Math.round((Date.now() - t0) / 1000) }; save();
      later(next, 1500);
    }
  };
  // Manda un solo contacto cada vez, pero uno que está quieto y sin nada cogido (la palma apoyada, el pulgar que sujeta el iPad,
  // el dedo de quien señala) no bloquea: el siguiente que llega le quita el sitio. No lo pierde el dedo que está arrastrando,
  // ni el que ha cogido algo (`down` devuelve true) mientras lo lleva, aunque se pare un par de segundos. El lápiz táctil gana siempre a la mano.
  svg.addEventListener("pointerdown", e => {
    const pen = e.pointerType === "pen", now = e.timeStamp;
    if (pen) penAt = now; else if (e.pointerType === "touch" && now - penAt < 800) return;
    if (over || Date.now() - t0 < 500) return; // medio segundo de gracia: el toque que abrió la tarea no contesta nada dentro
    if (active !== null) {
      if (!pen && (penOn || now - movedAt < 300 || (engaged && (now - downAt < 1200 || now - movedAt < 2500)))) return;
      if (ctx.on.cancel) ctx.on.cancel(); // lo que sujetaba el contacto quieto se suelta sin contar
      try { svg.releasePointerCapture(active); } catch (err) { /* ya no estaba */ }
    }
    active = e.pointerId; penOn = pen; downAt = now; movedAt = -1e9; anchor = [e.clientX, e.clientY];
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* puntero sin captura: sigue funcionando dentro del lienzo */ }
    arm(); engaged = !!(ctx.on.down && ctx.on.down(ctx.pt(e), e));
  });
  svg.addEventListener("pointermove", e => {
    if (e.pointerId !== active || over) return;
    // Solo cuenta como movimiento un desplazamiento de verdad: una palma apoyada tiembla, pero no se mueve
    if (Math.hypot(e.clientX - anchor[0], e.clientY - anchor[1]) > 10) { movedAt = e.timeStamp; anchor = [e.clientX, e.clientY]; }
    if (e.pointerType === "pen") penAt = e.timeStamp;
    if (ctx.on.move) ctx.on.move(ctx.pt(e), e);
  });
  // Un contacto que el sistema anula (pointercancel) no cuenta como haber soltado: no elige letra ni acaba nada
  const end = e => {
    if (e.pointerId !== active) return;
    active = null; if (over) return;
    const fn = e.type === "pointercancel" ? ctx.on.cancel || ctx.on.up : ctx.on.up;
    if (fn) fn(ctx.pt(e), e);
  };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
  app.querySelector(".oir").addEventListener("click", () => voz.say(ctx.repeat));
  hold(app.querySelector(".salir"), home, 1400);
  TAREAS[s.type](ctx, s);
  voz.say(ctx.first || s.say);
}

// «Ahora, los dos»: se deja el aparato y se hace el movimiento juntos
function mover(c, i, next) {
  const s = c.sheets[i], tu = s.move === "MANDAS TÚ";
  show(`<main class="juego pausa">
    <div class="move"><small>${tu ? "AHORA" : "AHORA, LOS DOS"}</small><strong>${s.move}</strong></div>
    <button class="ya" aria-label="Ya está"><svg viewBox="0 0 100 100"><path d="M18 50H80M56 24L82 50L56 76"/></svg></button>
  </main>`);
  voz.say(tu ? "Ahora mandas tú. Inventa un movimiento y lo hacemos." : `Ahora, los dos: ${s.move}.`);
  // La flecha tarda un momento en valer: así un toque de más al acabar la tarea no se salta el movimiento
  const ya = app.querySelector(".ya"); ya.disabled = true; later(() => { ya.disabled = false; }, 1500);
  ya.addEventListener("click", next);
}

function fin(c, n) {
  show(`<main class="juego final">
    ${ic(c.icon, "sello")}<h1>SE ACABÓ POR HOY</h1><div class="par">${star(true).repeat(n)}</div>
    <button class="casa" aria-label="Volver al principio: mantén pulsado">${ic("casa")}${ARO}</button>
  </main>`);
  voz.say("Has terminado. Se acabó por hoy.");
  hold(app.querySelector(".casa"), home, 1400); // volver a la portada es cosa de quien acompaña: así un rato no se encadena con otro
}

// Para quien acompaña: cómo se usa, qué contarle y qué hay que hacer en cada tarea, con lo que ya está hecho
function guia(c) {
  voz.stop();
  const guardada = !!(navigator.serviceWorker && navigator.serviceWorker.controller); // ¿la sirve ya la copia guardada?
  // ¿Abierta desde su icono? En una pestaña de Safari lo guardado se borra solo si pasa una semana sin abrirla
  const icono = navigator.standalone === true || !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const sinRed = icono
    ? (guardada ? "ya está guardada en este aparato y abre sin conexión." : "todavía no está guardada. Déjala abierta un momento con wifi y vuelve a mirar aquí.")
    : "añádela a la pantalla de inicio (Compartir › Añadir a pantalla de inicio), ábrela una vez desde su icono con wifi y usadla siempre desde ahí. En una pestaña de Safari, lo apuntado y la copia sin conexión se borran si pasa una semana sin abrirla, y lo hecho en Safari no pasa al icono.";
  const fecha = d => new Date(`${d}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  const tiempo = t => t < 60 ? `${t} s` : `${Math.floor(t / 60)} min ${t % 60} s`;
  const fila = (s, i) => { const h = hecha(c, i); return `${i % 2 ? "" : `<tr class="dia"><td colspan="3">Rato ${i / 2 + 1}</td></tr>`}<tr><td>${i + 1}</td><td><b>${s.t}${/[?!]$/.test(s.t) ? "" : "."}</b> ${s.you}</td><td>${h ? `Hecha${h.n > 1 ? ` ${h.n} veces` : ""}<br>${fecha(h.ult)} · ${tiempo(h.seg)}` : "Sin hacer"}</td></tr>`; };
  show(`<main class="guia"><div class="col">
    <button class="volver">Volver</button>
    <p class="sobre">Poco a poco · cuaderno ${c.n}</p>
    <h1>${c.name}</h1>
    <h2>Cómo se usa</h2>
    <ul>
      <li><b>Un rato son dos tareas.</b> Al terminar la segunda, la app se acaba sola: no hay «siguiente». Si deja un rato a medias, la próxima vez sigue por la tarea que falta.</li>
      <li><b>Siéntate a su lado.</b> En su pantalla no hay nada escrito para ti; lo que hay que hacer en cada tarea está aquí abajo.</li>
      <li><b>La oreja</b> repite en voz alta qué hay que hacer. Si no se oye, sube el volumen y quita el modo silencio (la campana del centro de control).</li>
      <li><b>Tres casillas y una estrella:</b> se marcan solas según avanza. No hay fallos: lo que no toca, no avanza.</li>
      <li><b>«Ahora, los dos»:</b> dejad el iPad en la mesa y hacedlo juntos, tú de ejemplo. Si pone «Mandas tú», él inventa el movimiento y tú obedeces.</li>
      <li><b>Las casitas se mantienen pulsadas</b> hasta que se cierra el círculo: la de arriba, para salir de una tarea, y la del final, para volver a la portada. Así no sale ni empieza otro rato él solo.</li>
      <li><b>Para que no se salga de la app:</b> activa Acceso guiado en Ajustes › Accesibilidad y ponle un código. Con la app abierta, pulsa tres veces seguidas el botón superior (o el de inicio) y toca Iniciar. Para salir, pulsa otras tres veces, escribe el código y toca Terminar.</li>
      <li><b>Sin internet:</b> ${sinRed}</li>
      <li><b>El dedo no sustituye al lápiz.</b> Las hojas de papel siguen haciendo falta para la fuerza de la mano. Aquí, si tenéis un lápiz táctil, probad también con él.</li>
    </ul>
    ${voz.ok && !voz.mudo ? `<label class="conmuta"><input type="checkbox" id="voz"${st.voz ? " checked" : ""}> Que la app diga en voz alta qué hay que hacer</label>` : `<p class="nota">Este navegador no tiene voz: léele tú el título de cada tarea.</p>`}
    <h2>Para contarle</h2>
    <ul>${c.facts.map(f => `<li>${f}</li>`).join("")}</ul>
    <h2>Qué hay que hacer en cada tarea</h2>
    <table class="log"><tr><th>N.º</th><th>Tarea</th><th>Cómo va</th></tr>${c.sheets.map(fila).join("")}</table>
    <p class="nota">Lo apuntado se guarda solo en este aparato.<span id="version"></span></p>
    <button class="borrar">Borrar lo apuntado</button>
  </div></main>`);
  app.querySelector(".volver").addEventListener("click", home);
  // Qué versión hay guardada: es el final del nombre de su caja (lo pone sw.js)
  if (window.caches) caches.keys().then(ks => { const k = ks.find(k => k.startsWith("poco-a-poco-")), v = $("version"); if (k && v) v.textContent = ` Versión ${k.slice(12)}.`; }).catch(() => {});
  const v = $("voz"); if (v) v.addEventListener("change", () => { st.voz = v.checked; save(); });
  const b = app.querySelector(".borrar"); let seguro = false;
  b.addEventListener("click", () => {
    if (!seguro) { seguro = true; b.textContent = "¿Seguro? Toca otra vez para borrarlo"; later(() => { seguro = false; b.textContent = "Borrar lo apuntado"; }, 4000); return; }
    st.hechas = {}; save(); guia(c);
  });
}

// ---------- Arranque ----------
document.addEventListener("touchstart", () => {}, { passive: true }); // sin esto, iOS no pinta el :active de los botones
const jugando = e => e.target.closest && e.target.closest(".juego");
document.addEventListener("gesturestart", e => { if (jugando(e)) e.preventDefault(); }); // el pellizco no amplía las pantallas del niño
document.addEventListener("contextmenu", e => { if (jugando(e)) e.preventDefault(); });
// Sin conexión solo funciona desde una dirección https (o con ?sw, para probarlo en el ordenador).
// Cada vez que la app vuelve a primer plano pregunta si hay versión nueva; cuando ya está guardada, se recarga sola en la portada.
if ("serviceWorker" in navigator && (location.protocol === "https:" || /[?&]sw\b/.test(location.search))) {
  const sw = navigator.serviceWorker;
  let servida = !!sw.controller; // ¿esta página ya venía de una versión guardada?
  sw.addEventListener("controllerchange", () => { if (!servida) { servida = true; return; } nueva = true; alDia(); });
  sw.register("sw.js").catch(() => {});
  // register() devuelve el registro que haya (o lo crea, si la primera instalación falló) y update() pregunta por la versión nueva
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { sw.register("sw.js").then(reg => reg.update()).catch(() => {}); alDia(); } });
}
home();
})();
