// App «Poco a poco». Piezas que comparten las actividades: fichas para elegir, dibujos que se cuentan, trazos que se siguen con el punto verde.
// Cada tipo de actividad se apunta en TAREAS desde su archivo.
"use strict";

// Ficha con una letra, una cifra o un dibujo, para tocar o arrastrar
function tile(svg, k, x, y, w, h) {
  const g = el("g", { class: "ficha", "data-k": k }, svg);
  el("rect", { x, y, width: w, height: h, rx: 7, fill: "#fff", stroke: INK, "stroke-width": 1.1 }, g);
  if (ICONS[k]) { const z = Math.min(w, h) * .78; use(g, k, x + (w - z) / 2, y + (h - z) / 2, z); }
  else if (typeof k === "string" && k.length > 1) { const H = Math.min(h * .46, (w - 9) * 100 / wordWidth(k, 100)); drawWord(g, k, x + (w - wordWidth(k, H)) / 2, y + (h - H) / 2, H, "plain", INK, { w: 10 }); } // una sílaba
  else { const H = h * .6; glyph(g, k, x + w / 2, y + (h - H) / 2, H, 10); }
  return { g, k, x, y, w, h };
}

// Fichas para elegir: se toca la que vale o se arrastra hasta el hueco. Se barajan, y la que vale no cae dos pasos seguidos en el mismo sitio.
// o: { ks (lo que lleva cada una), ok, y, tw, th, gap (el hueco al que va la buena; sin hueco se queda rodeada), pone() (lo que queda en el hueco), bien() }
function fichas(ctx, o) {
  const { svg } = ctx, n = o.ks.length, tw = o.tw || (n > 3 ? 40 : 44), th = o.th || 48, gx = Math.min(16, (178 - n * tw) / Math.max(1, n - 1)), x0 = (184 - n * tw - (n - 1) * gx) / 2;
  const ks = ctx.baraja(o.ks), i0 = ks.indexOf(o.ok), gap = o.gap;
  if (i0 === ctx.sitio && n > 1) { const j = (i0 + 1 + Math.floor(ctx.rand() * (n - 1))) % n; [ks[i0], ks[j]] = [ks[j], ks[i0]]; }
  ctx.sitio = ks.indexOf(o.ok);
  const tiles = ks.map((k, i) => tile(svg, k, x0 + i * (tw + gx), o.y, tw, th));
  let drag = null, busy = false;
  const off = (t, dx, dy, soft) => { t.g.classList.toggle("suelta", !!soft); t.g.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : ""; };
  const right = t => {
    busy = true;
    tiles.forEach(q => { if (q !== t) q.g.setAttribute("opacity", .25); });
    if (gap) { off(t, gap.x + gap.w / 2 - (t.x + t.w / 2), gap.y + gap.h / 2 - (t.y + t.h / 2), true); later(() => { t.g.remove(); if (o.pone) o.pone(); }, 260); }
    else { off(t, 0, 0, true); el("rect", { x: t.x - 2.5, y: t.y - 2.5, width: tw + 5, height: th + 5, rx: 9, fill: "none", stroke: INK, "stroke-width": 1.8 }, svg); }
    o.bien();
  };
  return {
    busy: () => busy,
    down: p => { if (busy) return; const t = tiles.find(t => inBox(p, t)); if (!t) return; drag = { t, p0: p, far: false }; svg.appendChild(t.g); off(t, 0, 0); return true; },
    move: p => { if (!drag) return; const dx = p[0] - drag.p0[0], dy = p[1] - drag.p0[1]; if (Math.hypot(dx, dy) > 4) drag.far = true; if (drag.far) off(drag.t, dx, dy); },
    up: p => {
      if (!drag) return;
      const { t, p0, far } = drag; drag = null;
      // Si el dedo acaba cerca de donde empezó, ha sido un toque aunque resbale un poco; si no, cuenta dónde suelta la ficha
      const tap = dist(p, p0) < t.w / 3, c = [t.x + t.w / 2 + p[0] - p0[0], t.y + t.h / 2 + p[1] - p0[1]];
      // Sin hueco al que llevarla, también es elegirla levantar el dedo dentro de la ficha o subirla hacia el dibujo o la palabra
      const over = tap || (gap ? Math.abs(c[0] - gap.x - gap.w / 2) < gap.w / 2 + 16 && Math.abs(c[1] - gap.y - gap.h / 2) < gap.h / 2 + 16 : inBox(p, t) || c[1] < t.y);
      if (over && t.k === o.ok) return right(t);
      off(t, 0, 0, true); if (over) later(() => ctx.no(t.g), far ? 230 : 0); // una que no es vuelve a su sitio y dice que no
    },
    cancel: () => { if (drag) { off(drag.t, 0, 0, true); drag = null; } },
    pista: () => { if (!busy && !drag) tiles.forEach(t => ctx.pulse(t.g)); },
    sig: () => busy ? null : centro(tiles.find(t => t.k === o.ok)),
    // Para enseñar cómo se juega sin decir la respuesta: el dedo pasa por todas las fichas
    gesto: () => busy ? null : tiles.map(t => [t.x + t.w / 2, t.y + t.h / 2])
  };
}
// Tres o cuatro números seguidos entre los que está el que toca, que no siempre es el del medio
const ventana = (ctx, q, n) => { const lo = Math.max(1, Math.min(11 - n, q - ctx.ent(0, n - 1))); return Array.from({ length: n }, (_, i) => lo + i); };

// Un dibujo que se cuenta: al tocarlo se queda marcado y con su número debajo
function cosa(svg, icon, x, y, size) {
  const t = { x, y, w: size, h: size, n: 0 };
  t.bg = el("circle", { cx: x + size / 2, cy: y + size / 2, r: size * .48, fill: SEEN, stroke: "none", visibility: "hidden" }, svg);
  // El pulso de la pista va en un <g>: en Safari un <use> con x e y no crece sobre su centro, se desliza
  t.u = el("g", { style: "--k:1.15" }, svg); use(t.u, icon, x + size * .07, y + size * .07, size * .86);
  return t;
}
function contar(ctx, cosas) {
  let c = 0;
  return {
    toca(p) {
      const t = cosas.find(t => !t.n && inBox(p, t));
      if (!t) return false;
      t.n = ++c; vis(t.bg, true); glyph(ctx.svg, c, t.x + t.w / 2, t.y + t.h + 1.5, Math.min(10, t.w * .42), 11);
      // Al contar el último se le dice el paso que falta, porque la frase del principio ya no se oye
      ctx.say(c === cosas.length ? `${NUM[c]}. Ahora toca el número.` : NUM[c]);
      return true;
    },
    falta: () => cosas.find(t => !t.n)
  };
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
      if (best < 0) { if (dist(p, pts[head]) > ctx.tol() * 2.6) ctx.ups(); return; } // el dedo se ha ido lejos de la línea
      head = best >= n - 2 ? n : best; draw(); ctx.touch();
      if (head === n) { on = false; top.remove(); ctx.on = {}; ctx.sig = null; o.end(); }
    },
    up: () => { on = false; },
    cancel: () => { on = false; }
  };
  ctx.sig = () => pts.slice(head);
  ctx.idle(() => ctx.pulse(dot));
  draw();
}

// Escribir una letra o una cifra en grande dentro de box { x, y, w, h }: primero todos sus trazos en gris y después,
// uno a uno y en su orden, con el punto verde. La tinta va siempre encima.
function escribe(ctx, ch, box, end) {
  const { svg } = ctx, G = GLYPHS[ch], k = Math.min(box.h / (100 + (G.top || 0)), box.w / G.W), x0 = box.x + (box.w - G.W * k) / 2, top = box.y + box.h - 100 * k;
  const under = el("g", {}, svg), over = el("g", {}, svg);
  const strokes = G.s.map(st => {
    const d = st.d || st, dx = st.dx || 0, tf = { transform: `translate(${x0 + dx * k} ${top}) scale(${k})` };
    const guide = el("path", { d, fill: "none", stroke: TODO, "stroke-width": 10, "stroke-linecap": "round", "stroke-linejoin": "round" }, el("g", tf, under));
    return { d, guide, g: el("g", tf, over), map: q => [x0 + k * (dx + q.x), top + k * q.y] };
  });
  const run = i => {
    if (i === strokes.length) return end();
    const st = strokes[i]; st.guide.setAttribute("stroke", NOW);
    trace(ctx, { g: st.g, d: st.d, map: st.map, scale: k, sw: 7.5, end: () => run(i + 1) });
  };
  run(0);
}

// Varios dibujos cuyo nombre empieza cada uno por una letra distinta
const distintas = (ctx, list, n) => { const out = []; for (const k of ctx.baraja(list)) if (out.length < n && !out.some(o => inicial(o) === inicial(k))) out.push(k); return out; };


// ---------- Las tareas ----------
// Cada una recibe ctx (el lienzo y lo común: avance, voz, pistas, el nivel y el sorteo) y s (de dónde saca lo suyo esa hoja).
// Ninguna tiene fallos que borrar: lo que no toca, simplemente no avanza.
// ctx.sig() dice qué habría que tocar ahora (un punto) o por dónde arrastrar (varios): sirve para probarlas de principio a fin.
// Para ctx.gesto: estos puntos son un arrastre (el dedo los recorre). Sin esto son opciones para elegir, y el dedo las toca una a una
const arrastre = pts => Object.assign(pts, { arrastra: true });
const TAREAS = {};
