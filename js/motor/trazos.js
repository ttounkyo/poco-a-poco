// Motor de trazos para los cuadernos de escritura: dibuja cada letra o forma como trazos en orden,
// con el punto verde donde se empieza y la flecha roja que dice hacia dónde mover el lápiz.
const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Letras en mayúscula (letra de palo), cifras y formas. Cada una: ancho W y trazos `s` en orden de escritura,
// en una caja de W × 100 (arriba y = 0, base y = 100). `a` (opcional): en qué punto de cada trazo
// van las flechas blancas del modelo, cuando las de por defecto chocan con otro punto de inicio.
// `t` (opcional): en qué punto de cada trazo va la flecha roja al repasar, si la de por defecto queda lejos del inicio.
const GLYPHS = {
  A: { W: 72, s: ["M36 4 L6 96", "M36 4 L66 96", "M17 64 L55 64"], a: [[.3, .84], [.8], [.65]] },
  E: { W: 58, s: ["M8 4 L8 96", "M8 4 L52 4", "M8 50 L46 50", "M8 96 L52 96"] },
  I: { W: 28, s: ["M14 4 L14 96"] },
  // La O es casi redonda, bien distinta del 0 estrecho del cuaderno de números
  O: { W: 92, s: ["M46 4 C 23.9 4, 6 24.6, 6 50 C 6 75.4, 23.9 96, 46 96 C 68.1 96, 86 75.4, 86 50 C 86 24.6, 68.1 4, 46 4"] },
  U: { W: 68, s: ["M8 4 L8 62 C 8 84, 20 96, 34 96 C 48 96, 60 84, 60 62 L60 4"] },
  // Vocal con tilde para escribir palabras: la rayita sobresale por encima de la caja y se pone al final
  "Á": { W: 72, top: 32, s: ["M36 4 L6 96", "M36 4 L66 96", "M17 64 L55 64", { d: "M50 -30 L42 -16", w: 9, q: 1 }], a: [[.3, .84], [.8], [.65], []] },
  "É": { W: 58, top: 32, s: ["M8 4 L8 96", "M8 4 L52 4", "M8 50 L46 50", "M8 96 L52 96", { d: "M38 -30 L30 -16", w: 9, q: 1 }] },
  "Í": { W: 28, top: 32, s: ["M14 4 L14 96", { d: "M20 -30 L12 -16", w: 9, q: 1 }] },
  "Ú": { W: 68, top: 32, s: ["M8 4 L8 62 C 8 84, 20 96, 34 96 C 48 96, 60 84, 60 62 L60 4", { d: "M42 -30 L34 -16", w: 9, q: 1 }] },
  "Ó": { W: 92, top: 32, s: ["M46 4 C 23.9 4, 6 24.6, 6 50 C 6 75.4, 23.9 96, 46 96 C 68.1 96, 86 75.4, 86 50 C 86 24.6, 68.1 4, 46 4", { d: "M58 -30 L50 -16", w: 9, q: 1 }] },

  // Primeras consonantes, de la más fácil de trazar a la más difícil
  L: { W: 58, s: ["M8 4 L8 96 L52 96"], a: [[.3, .82]] },
  T: { W: 68, s: ["M34 4 L34 96", "M6 4 L62 4"], a: [[.33, .72], [.82]] },
  P: { W: 64, s: ["M8 4 L8 96", "M8 4 L32 4 C 62 4, 62 52, 32 52 L8 52"], a: [[.33, .72], [.5, .86]] },
  M: { W: 88, s: ["M8 4 L8 96", "M8 4 L44 78 L80 4 L80 96"], a: [[.33, .72], [.17, .48, .82]], t: [null, .16] },
  S: { W: 64, s: ["M54 18 C 50 8, 40 4, 32 4 C 18 4, 8 12, 8 26 C 8 40, 20 46, 32 50 C 46 54, 56 62, 56 74 C 56 88, 46 96, 32 96 C 20 96, 10 90, 8 80"] },

  // El resto del abecedario. Las de barriga (B, D, R) siguen la misma idea que la P: palo y vuelta arriba.
  B: { W: 64, s: ["M8 4 L8 96", "M8 4 L30 4 C 54 4, 54 48, 30 48 L8 48 L34 48 C 62 48, 62 96, 34 96 L8 96"], a: [[.33, .72], [.23, .73]], t: [null, .2] },
  C: { W: 76, s: ["M68 24 C 60 11, 50 4, 40 4 C 20 4, 6 24, 6 50 C 6 76, 20 96, 40 96 C 50 96, 60 89, 68 76"] },
  D: { W: 72, s: ["M8 4 L8 96", "M8 4 L26 4 C 52 4, 66 24, 66 50 C 66 76, 52 96, 26 96 L8 96"], a: [[.33, .72], [.35, .75]], t: [null, .25] },
  F: { W: 56, s: ["M8 4 L8 96", "M8 4 L50 4", "M8 50 L42 50"] },
  G: { W: 82, s: ["M70 24 C 62 11, 52 4, 42 4 C 22 4, 6 24, 6 50 C 6 76, 22 96, 42 96 C 60 96, 74 84, 74 64 L74 54 L48 54"] },
  H: { W: 72, s: ["M8 4 L8 96", "M64 4 L64 96", "M8 50 L64 50"] },
  J: { W: 54, s: ["M44 4 L44 66 C 44 86, 35 96, 25 96 C 15 96, 8 88, 6 76"] },
  K: { W: 66, s: ["M8 4 L8 96", "M58 4 L8 54 L60 96"], a: [[.33, .72], [.25, .75]] },
  N: { W: 76, s: ["M8 4 L8 96", "M8 4 L68 96 L68 4"], a: [[.33, .72], [.3, .8]], t: [null, .2] },
  // La Ñ es una N con su rayita ondulada por encima de la caja (`top` dice cuánto sobresale)
  "Ñ": { W: 76, top: 28, s: ["M8 4 L8 96", "M8 4 L68 96 L68 4", { d: "M20 -15 C 26 -27, 34 -27, 38 -20 C 42 -13, 50 -13, 56 -25", w: 8, q: 1 }], a: [[.33, .72], [.3, .8], []], t: [null, .2] },
  Q: { W: 92, s: ["M46 4 C 23.9 4, 6 24.6, 6 50 C 6 75.4, 23.9 96, 46 96 C 68.1 96, 86 75.4, 86 50 C 86 24.6, 68.1 4, 46 4", "M58 72 L86 98"] },
  R: { W: 66, s: ["M8 4 L8 96", "M8 4 L32 4 C 60 4, 60 52, 32 52 L8 52 L60 96"], a: [[.33, .72], [.3, .85]], t: [null, .2] },
  V: { W: 76, s: ["M6 4 L38 96 L70 4"] },
  W: { W: 108, s: ["M6 4 L28 96 L54 4 L80 96 L102 4"], a: [[.12, .38, .62, .88]] },
  X: { W: 72, s: ["M8 4 L64 96", "M64 4 L8 96"] },
  Y: { W: 72, s: ["M6 4 L36 52", "M66 4 L36 52 L36 96"] },
  Z: { W: 68, s: ["M8 4 L60 4 L8 96 L60 96"], a: [[.12, .5, .88]] },

  // Cifras, con la misma forma que en el cuaderno «Mis números» (caja de 60 × 100).
  // Un trazo puede ser { d, dx } para desplazarlo a la derecha: así el 10 es un 1 y un 0.
  // También admite w (grosor en el modelo) y q (sin punto ni flecha al repasar): los usan las tildes y la rayita de la Ñ.
  0: { W: 60, s: ["M30 4 C 14 4, 5 24, 5 50 C 5 76, 14 96, 30 96 C 46 96, 55 76, 55 50 C 55 24, 46 4, 30 4"] },
  1: { W: 60, s: ["M14 28 L38 4 L38 96"] },
  2: { W: 60, s: ["M8 28 C 10 10, 22 4, 32 4 C 46 4, 54 14, 54 28 C 54 46, 30 70, 6 96 L 56 96"] },
  3: { W: 60, s: ["M8 16 C 16 6, 26 4, 32 4 C 46 4, 52 14, 52 25 C 52 38, 42 48, 26 48 C 44 48, 56 58, 56 72 C 56 88, 44 97, 30 97 C 20 97, 10 92, 5 84"] },
  4: { W: 60, s: ["M34 4 L6 66 L58 66", "M44 34 L44 96"] },
  5: { W: 60, s: ["M14 4 L10 46 C 18 40, 26 38, 32 38 C 46 38, 56 50, 56 66 C 56 84, 44 96, 30 96 C 20 96, 10 92, 5 84", "M14 4 L52 4"] },
  6: { W: 60, s: ["M50 10 C 44 5, 38 3, 32 3 C 14 3, 6 24, 6 56 C 6 82, 16 97, 31 97 C 46 97, 55 85, 55 72 C 55 58, 45 48, 31 48 C 18 48, 8 56, 6 66"] },
  7: { W: 60, s: ["M6 4 L54 4 L22 96"] },
  8: { W: 60, s: ["M30 4 C 16 4, 9 13, 9 25 C 9 38, 21 44, 30 50 C 41 56, 54 62, 54 76 C 54 90, 43 97, 30 97 C 17 97, 6 90, 6 76 C 6 62, 19 56, 30 50 C 39 44, 51 38, 51 25 C 51 13, 44 4, 30 4"] },
  9: { W: 60, s: ["M52 28 C 52 13, 42 4, 30 4 C 17 4, 8 14, 8 28 C 8 42, 18 52, 30 52 C 42 52, 52 42, 52 28 L 52 96"] },
  10: { W: 104, s: ["M14 28 L38 4 L38 96", { d: "M30 4 C 14 4, 5 24, 5 50 C 5 76, 14 96, 30 96 C 46 96, 55 76, 55 50 C 55 24, 46 4, 30 4", dx: 44 }] },

  // Rayas y formas previas a las letras, en la misma caja de W × 100.
  // Las formas cerradas van de un solo trazo, parando en las esquinas.
  palo:      { W: 28,  s: ["M14 4 L14 96"] },
  raya:      { W: 100, s: ["M6 50 L94 50"] },
  inclinada: { W: 92,  s: ["M12 4 L80 96"] },
  circulo:   { W: 104, s: ["M52 4 C 26.6 4, 6 24.6, 6 50 C 6 75.4, 26.6 96, 52 96 C 77.4 96, 98 75.4, 98 50 C 98 24.6, 77.4 4, 52 4"] },
  cruz:      { W: 92,  s: ["M46 4 L46 96", "M6 50 L86 50"] },
  cuadrado:  { W: 100, s: ["M6 6 L6 94 L94 94 L94 6 L6 6"], a: [[.125, .375, .625, .875]] },
  equis:     { W: 92,  s: ["M6 4 L86 96", "M86 4 L6 96"] },
  triangulo: { W: 108, s: ["M54 6 L6 94 L102 94 L54 6"], a: [[.17, .5, .83]] }
};
const widthOf = (k, H) => GLYPHS[k].W * H / 100;

function arrow(svg, p, L, map, size, fill) {
  const a = map(p.getPointAtLength(Math.max(0, L - 1.5))), b = map(p.getPointAtLength(L + 1.5)), c = map(p.getPointAtLength(L));
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = t + Math.PI / 2;
  const pt = (dx, dn) => `${c[0] + dx * Math.cos(t) + dn * Math.cos(n)},${c[1] + dx * Math.sin(t) + dn * Math.sin(n)}`;
  el("polygon", { points: [pt(size, 0), pt(-size * .7, size * .8), pt(-size * .7, -size * .8)].join(" "), fill }, svg);
}

// mode: "model" (relleno de color con flechas), "plain" (relleno de color sin marcas),
//       "trace" (discontinuo para repasar), "dot" (solo el punto de inicio del primer trazo)
// opts.w: grosor del trazo relleno (12 por defecto); opts.ac: color de la flecha al repasar (roja por defecto)
// opts.op: opacidad de la letra (se va aclarando a lo largo de la fila); el punto de inicio y la flecha se aclaran menos
// En tamaños pequeños (H < 30) solo se marca el primer trazo, para no llenar la letra de puntos.
function drawGlyph(svg, k, x0, y0, H, mode, color, opts = {}) {
  const s = H / 100, { s: strokes, a: arrows = [], t: tr = [] } = GLYPHS[k], op = opts.op ?? 1;
  const body = el("g", { opacity: op }, svg), starts = [];
  const marks = el("g", { opacity: Math.max(op, .55) }, svg); // puntos y flechas siempre encima del trazo
  const allMarks = mode === "model" || (mode === "trace" && H >= 30);
  strokes.forEach((st, i) => {
    const d = st.d || st, dx = st.dx || 0;
    const g = el("g", { transform: `translate(${x0 + dx * s} ${y0}) scale(${s})` }, body);
    const p = el("path", { d, fill: "none", stroke: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    if (mode === "model" || mode === "plain") { p.setAttribute("stroke", color); p.setAttribute("stroke-width", st.w || opts.w || 12); }
    if (mode === "trace") { p.setAttribute("stroke", "#6f7488"); p.setAttribute("vector-effect", "non-scaling-stroke"); p.setAttribute("style", `stroke-width:${opts.sw || 4.5}px;stroke-dasharray:${opts.dash || "7 6"}`); }
    if (mode === "plain") return;
    const L = p.getTotalLength(), map = q => [x0 + s * (dx + q.x), y0 + s * q.y];
    const r = mode === "model" ? H * .065 : Math.max(1.3, H * .055);
    // Si este trazo empieza donde otro anterior, su punto se desplaza un poco por el trazo para que no se tapen
    let [sx, sy] = map(p.getPointAtLength(0)), shifted = false;
    if (starts.some(([ax, ay]) => Math.hypot(ax - sx, ay - sy) < r * 2)) { [sx, sy] = map(p.getPointAtLength(Math.min(L * .3, 14))); shifted = true; }
    starts.push([sx, sy]);
    if (mode === "model") (arrows[i] || (shifted ? [.8] : L < 60 ? [.65] : [.33, .72])).forEach(f => arrow(body, p, L * f, map, H * .042, "#fff"));
    if (st.q && mode !== "model") return; // tildes: al repasar, el punto y la flecha las taparían
    if (!allMarks && i > 0) return;
    if (mode !== "model") arrow(marks, p, tr[i] != null ? L * tr[i] : shifted ? L * .5 : Math.min(L * .22, 24), map, Math.max(1.1, H * .055), opts.ac || "#e85a4a");
    el("circle", { cx: sx, cy: sy, r, fill: "#3fa66b", stroke: "#fff", "stroke-width": r * .22 }, marks);
    if (strokes.length > 1 && allMarks) {
      const t = el("text", { x: sx, y: sy + r * .45, "text-anchor": "middle", "font-size": r * 1.25, "font-family": "Fredoka, sans-serif", "font-weight": 600, fill: "#fff" }, marks);
      t.textContent = i + 1;
    }
  });
}
// Sílaba o palabra: sus letras seguidas con un hueco entre ellas. `color` puede ser una función (letra, posición)
const wordGap = H => H * .16;
const wordWidth = (w, H) => [...w].reduce((t, ch) => t + widthOf(ch, H), 0) + ([...w].length - 1) * wordGap(H);
function drawWord(svg, w, x0, y0, H, mode, color, opts) {
  let x = x0;
  [...w].forEach((ch, i) => { drawGlyph(svg, ch, x, y0, H, mode, typeof color === "function" ? color(ch, i) : color, opts); x += widthOf(ch, H) + wordGap(H); });
}

// Opacidad que baja de 1 a `last` a lo largo de n posiciones
const fade = (i, n, last = .12) => n === 1 ? 1 : 1 - i * (1 - last) / (n - 1);

// Pauta: línea de arriba, línea media discontinua y línea base de color
function guides(svg, y0, H, x1, x2, color) {
  el("line", { x1, x2, y1: y0, y2: y0, stroke: "#d4d7e2", "stroke-width": .35 }, svg);
  el("line", { x1, x2, y1: y0 + H / 2, y2: y0 + H / 2, stroke: "#e2e4ec", "stroke-width": .3, "stroke-dasharray": "1.5 1.5" }, svg);
  el("line", { x1, x2, y1: y0 + H, y2: y0 + H, stroke: color, "stroke-width": .6 }, svg);
}

// Camino suelto para repasar (rayas, toboganes, dibujos). `d` va en las unidades del propio svg.
// solo: no dibuja el camino, solo el punto de inicio y la flecha. mark: false quita punto y flecha. ac: color de la flecha; tip: su tamaño.
function tracePath(svg, d, { op = 1, solo = false, mark = true, r = 2.2, sw = 4.5, ac = "#e85a4a", tip = r } = {}) {
  const p = el("path", { d, fill: "none", stroke: solo ? "none" : "#6f7488", opacity: op, "stroke-linecap": "round", "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke", style: `stroke-width:${sw}px;stroke-dasharray:7 6` }, svg);
  if (!mark) return;
  const g = el("g", { opacity: Math.max(op, .55) }, svg), s = p.getPointAtLength(0);
  arrow(g, p, r * 3.2, q => [q.x, q.y], tip, ac);
  el("circle", { cx: s.x, cy: s.y, r, fill: "#3fa66b", stroke: "#fff", "stroke-width": r * .22 }, g);
}

// Emoji dentro de un svg, centrado en x y apoyado en y. flip: lo gira para que mire a la derecha
function emo(svg, x, y, size, s, flip) {
  const t = el("text", { "font-size": size, "text-anchor": "middle", "font-family": "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif", transform: `translate(${x} ${y})${flip ? " scale(-1 1)" : ""}` }, svg);
  t.textContent = s;
}

// Cuántas letras de ancho w caben entre x1 y x2 dejando al menos `gap` entre ellas
const fit = (w, x1, x2, nMax, gap) => Math.max(2, Math.min(nMax, Math.floor((x2 - x1 + gap) / (w + gap))));

// Fila de práctica de 184 mm: hasta nMax letras repartidas (las anchas, como la O, entran menos)
function practiceRow(svg, k, H, nMax, modeAt, color, opAt = () => 1) {
  // Las letras con algo por encima (Ñ, Á) piden más sitio sobre la línea de arriba
  const pad = 5, top = Math.max(4.5, (GLYPHS[k].top || 0) * H / 100 + 2.5), w = widthOf(k, H), n = fit(w, pad, 184 - pad, nMax, 9);
  svg.setAttribute("viewBox", `0 0 184 ${H + top + 4.5}`);
  guides(svg, top, H, 3, 181, color);
  for (let i = 0; i < n; i++) {
    const cx = pad + w / 2 + i * (184 - 2 * pad - w) / (n - 1);
    drawGlyph(svg, k, cx - w / 2, top, H, modeAt(i), color, { op: opAt(i, n) });
  }
}

// Tabla tipo cuaderno: modelo a la izquierda y letras que se van aclarando. rows: [{ k, hex, light }]
// modelMode: "plain" para tablas pequeñas, donde las flechas del modelo ya no se verían
function glyphTable(svg, rows, rowH, H, nMax, leftW, sw, modelMode = "model") {
  const W = 184, total = rows.length * rowH;
  svg.setAttribute("viewBox", `0 0 ${W} ${total + 1}`);
  rows.forEach(({ k, hex, light }, r) => {
    const y = .5 + r * rowH, top = y + (rowH - H) / 2 + (GLYPHS[k].top || 0) * H / 200; // la Ñ baja un poco para que quepa su rayita
    el("rect", { x: .5, y, width: leftW, height: rowH, fill: light }, svg);
    guides(svg, top, H, leftW + 3, W - 3, hex);
    const mw = widthOf(k, H * .95);
    drawGlyph(svg, k, .5 + (leftW - mw) / 2, top + H * .05, H * .95, modelMode, hex);
    const w = widthOf(k, H), x1 = leftW + 6, x2 = W - 5, n = fit(w, x1, x2, nMax, 8);
    for (let i = 0; i < n; i++) {
      const cx = x1 + w / 2 + i * (x2 - x1 - w) / (n - 1);
      drawGlyph(svg, k, cx - w / 2, top, H, "trace", hex, { op: fade(i, n), sw, dash: sw < 4 ? "5 4" : "7 6" });
    }
  });
  const d = rows.map((_, r) => r ? `M.5 ${.5 + r * rowH}H${W - .5}` : "").join("");
  el("path", { d: d + `M${leftW + .5} .5V${total + .5}`, stroke: "#9aa0b4", "stroke-width": .4, fill: "none" }, svg);
  el("rect", { x: .5, y: .5, width: W - 1, height: total, rx: 2.5, fill: "none", stroke: "#9aa0b4", "stroke-width": .6 }, svg);
}
