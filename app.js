// App «Poco a poco»: los cuadernos de la colección para hacerlos con el dedo o con un lápiz táctil.
// Tan tranquila como el papel: una tarea por pantalla, en blanco y negro, con tres casillas, la estrella y «Ahora, los dos».
// Usa trazos.js y poco-a-poco.js (copias del motor de papel: letras, cifras y dibujos) y cuadernos.js (los datos).
// Ninguna tarea sale dos veces igual: cada vez que se abre se sortean sus palabras, sus números, sus dibujos y el sitio de las respuestas.
(() => {
"use strict";
const app = $("app"), KEY = "poco-a-poco";
// Para probarla en el ordenador: ?prueba deja abrir cualquier tarea desde la consola (window.pap) y ?rapido acorta las esperas
const Q = new URLSearchParams(location.search), PRUEBA = Q.has("prueba"), RAPIDO = Q.has("rapido");
const NUM = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const LETRA = { A: "a", "Á": "a con tilde", B: "be", C: "ce", D: "de", E: "e", F: "efe", G: "ge", H: "hache", I: "i", J: "jota", K: "ka", L: "ele", M: "eme", N: "ene", "Ñ": "eñe", O: "o", P: "pe", Q: "cu", R: "erre", S: "ese", T: "te", U: "u", V: "uve", W: "uve doble", X: "equis", Y: "i griega", Z: "zeta" };
// Letras que se confunden con cada una: con el nivel, buscar una letra cuesta un poco más
const PAREC = { A: "VHR", E: "FLB", O: "CQD", U: "VJO", L: "ITE", T: "ILF", P: "RBD", M: "NWH", S: "ZCG", N: "MHZ", C: "GOS" };
const TODO = "#e6e8ef", NOW = "#cbcfdb", SEEN = "#e3e6ee"; // trazo por hacer, trazo que toca y casilla ya pisada

// ---------- Lo que se apunta: se queda en el aparato ----------
// hechas: cuántas veces y cuándo se ha hecho cada tarea; ult: qué salió la última vez, para que no repita;
// nivel: 0 (sube solo) o 1, 2, 3 (fijo); rato: cuántas tareas seguidas hay antes de «Ahora, los dos»;
// volver: la flecha de volver vale con un toque o hay que mantenerla pulsada; tiempo: minutos de juego al día (0, sin límite);
// uso: lo jugado hoy, en segundos, y los minutos de más que ha dado la familia; avatar y tema: el compañero y el color que ha elegido el niño
const st = { voz: true, hechas: {}, ult: {}, nivel: 0, rato: 4, volver: "toque", tiempo: 10, uso: {}, avatar: "perro", tema: "mar", v: 0 };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin permiso para guardar se juega igual */ }
const esObjeto = v => !!v && typeof v === "object" && !Array.isArray(v);
if (!esObjeto(st.hechas)) st.hechas = {}; // si lo guardado viene dañado, se empieza de cero
if (!esObjeto(st.ult)) st.ult = {};
if (![0, 1, 2, 3].includes(st.nivel)) st.nivel = 0;
if (st.v !== 3) { st.v = 3; st.rato = 4; } // desde la versión con tiempo de juego, las tareas van de cuatro en cuatro salvo que la familia lo cambie
if (![2, 3, 4].includes(st.rato)) st.rato = 4;
if (![0, 5, 10, 15, 20].includes(st.tiempo)) st.tiempo = 10;
if (!esObjeto(st.uso)) st.uso = {};
if (!["toque", "pulsado"].includes(st.volver)) st.volver = "toque";
// La foto que la familia pone de compañero se guarda aparte y tampoco sale del aparato
let foto = null;
try { const f = localStorage.getItem(KEY + "-foto"); if (f && f.startsWith("data:image/")) foto = f; } catch (e) { /* sin foto */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ídem */ } };
// El tiempo de juego es por día (el de aquí, no el de Greenwich): al cambiar de día, la cuenta empieza de cero
const hoyDia = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };
const usoHoy = () => { const d = hoyDia(); if (st.uso.dia !== d || !(st.uso.seg >= 0)) st.uso = { dia: d, seg: 0, extra: 0 }; if (!(st.uso.extra >= 0)) st.uso.extra = 0; return st.uso; };
const tope = () => (st.tiempo + usoHoy().extra) * 60;
const agotado = () => st.tiempo > 0 && usoHoy().seg >= tope();
const clave = (c, i) => `${c.id}-${i}`;
const hecha = (c, i) => st.hechas[clave(c, i)];
const veces = (c, i) => { const h = hecha(c, i); return h && h.n > 0 ? h.n : 0; };
// El nivel de una tarea sube solo al repetirla (la segunda vez, 2; desde la cuarta, 3), salvo que se fije en «Para ti»
const nivelDe = (c, i) => { const n = veces(c, i); return Math.min(3, (st.nivel || 1 + (n > 0) + (n > 2)) + (c.sheets[i].sube || 0)); };
// Los ratos de un cuaderno: sus tareas, de dos en dos (o de tres en tres, o de cuatro en cuatro)
const trozos = c => { const out = []; for (let i = 0; i < c.sheets.length; i += st.rato) out.push(c.sheets.slice(i, i + st.rato).map((_, k) => i + k)); return out; };
const lleno = (c, ids) => ids.every(i => hecha(c, i));

// ---------- Las palabras de los dibujos ----------
const fem = k => COSAS[k][0] === "la";
const palabra = k => COSAS[k][1];
const nombre = k => COSAS[k][3] || COSAS[k][1];                 // «LUNA LLENA»
const dicho = k => `${COSAS[k][0]} ${nombre(k)}`.trim();        // «el SOL», «SATURNO»
const cuantos = (n, k) => n === 1 ? `${fem(k) ? "una" : "un"} ${palabra(k)}` : `${NUM[n]} ${COSAS[k][2]}`; // «tres FLORES»
const inicial = k => palabra(k)[0].replace("Á", "A");
// Las letras entre las que se esconde una: lejanas en el nivel 1; después, sobre todo las que se le parecen
const otrasLetras = (l, L) => { const cerca = [...(PAREC[l] || "")], lejos = [..."AEIOULTMPSN"].filter(ch => ch !== l && !cerca.includes(ch)); return L === 1 || !cerca.length ? lejos : [...cerca, ...cerca, ...lejos.slice(0, 3)]; };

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
  libre() { try { return !speechSynthesis.speaking && !speechSynthesis.pending; } catch (e) { return true; } }, // ¿no está diciendo nada?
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
let nueva = false, actual = null; // actual: la tarea que hay en pantalla
const alDia = () => { if (nueva && app.querySelector(".inicio")) location.reload(); };
let timers = [];
const later = (fn, ms) => { const id = setTimeout(fn, RAPIDO ? ms / 25 : ms); timers.push(id); return id; };
function show(html) { timers.forEach(clearTimeout); timers = []; actual = null; app.innerHTML = html; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inBox = (p, b) => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h;
const centro = b => [[b.x + b.w / 2, b.y + b.h / 2]];
const clear = node => { while (node.firstChild) node.removeChild(node.firstChild); };
const vis = (node, on) => node.setAttribute("visibility", on ? "visible" : "hidden");
function shuffle(list, rand) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const star = ok => ic("estrella", "st" + (ok ? " ok" : ""));
const ARO = `<svg class="aro" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg>`;

// Colores para elegir: tema (el color fuerte: dibujos de la portada y estrellas), tinte (el suave: la cara del compañero)
// y papel (el fondo). Las tareas siguen en blanco y negro, con el verde de «empieza aquí» y de «bien».
const TEMAS = {
  mar: ["#1f7fc0", "#cfe6f7", "#f5fafe"], sol: ["#dc9a00", "#fde7a3", "#fffaf0"], bosque: ["#2e9a5e", "#cdeedb", "#f5fbf7"],
  fresa: ["#e0557c", "#fbd3de", "#fff7f9"], noche: ["#7a5cd6", "#e1d8fb", "#f9f7ff"], tinta: [INK, "#e7e9f0", "#fbfaf6"]
};
if (!TEMAS[st.tema]) st.tema = "mar";
function pintaTema() {
  const [tema, tinte, papel] = TEMAS[st.tema], r = document.documentElement.style;
  r.setProperty("--tema", tema); r.setProperty("--tinte", tinte); r.setProperty("--paper", papel);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = papel;
}
pintaTema();

// El compañero que mira cómo va. Son dibujos hechos para esta app (no son personajes de la tele): seis para elegir, todos con casco
// de astronauta, o una foto que la familia pone en «Para ti». Tres caras: la de siempre, contento (bien) y triste (ups).
// De cada uno: lo que va detrás de la cabeza (orejas, antenas), la cabeza y lo que va delante (hocico, bigotes, nariz).
const CABEZA = "M28 46C28 30 38 22 50 22C62 22 72 30 72 46V56C72 70 63 78 50 78C37 78 28 70 28 56Z", NARIZ = `<ellipse cx="50" cy="57.5" rx="5" ry="3.6" fill="${INK}" stroke="none"/>`;
const AVATARES = {
  perro: ["Perro", `<path d="M29 40C19 37 14 47 16 58C18 66 25 66 28 59ZM71 40C81 37 86 47 84 58C82 66 75 66 72 59Z"/>`, CABEZA, NARIZ],
  gato: ["Gato", `<path d="M31 36L29 13L47 25ZM69 36L71 13L53 25Z"/>`, CABEZA, `<path d="M46.5 55.5H53.5L50 59.5Z" fill="${INK}"/><path d="M27 57H13M27 62L14 67M73 57H87M73 62L86 67"/>`],
  oso: ["Oso", `<circle cx="33" cy="26" r="10"/><circle cx="67" cy="26" r="10"/>`, CABEZA, `<ellipse cx="50" cy="63" rx="13" ry="10" fill="#fff"/>${NARIZ}`],
  conejo: ["Conejo", `<ellipse cx="40" cy="19" rx="6.5" ry="13.5"/><ellipse cx="60" cy="19" rx="6.5" ry="13.5"/>`, "M29 50C29 36 38 28 50 28C62 28 71 36 71 50V57C71 70 62 78 50 78C38 78 29 70 29 57Z", `<path d="M47 56H53L50 59.5Z" fill="${INK}"/>`],
  robot: ["Robot", `<path d="M50 28V16M17 46H24V60H17ZM76 46H83V60H76Z"/><circle cx="50" cy="13" r="3.6"/>`, "M31 28H69A7 7 0 0 1 76 35V69A7 7 0 0 1 69 76H31A7 7 0 0 1 24 69V35A7 7 0 0 1 31 28Z", ""],
  marciano: ["Marciano", `<path d="M40 25L33 11M60 25L67 11"/><circle cx="32" cy="9" r="3.6"/><circle cx="68" cy="9" r="3.6"/>`, "M24 44C24 30 35 22 50 22C65 22 76 30 76 44C76 62 62 79 50 79C38 79 24 62 24 44Z", ""]
};
if (!(st.avatar === "foto" && foto) && !AVATARES[st.avatar]) st.avatar = "perro";
const OJOS = `<circle class="ojo" cx="40" cy="47" r="3.3" fill="${INK}" stroke="none"/><circle class="ojo" cx="60" cy="47" r="3.3" fill="${INK}" stroke="none"/>`;
// cual: qué compañero se pinta (si no se dice, el elegido)
const amigo = (cls = "", cual = st.avatar) => {
  if (cual === "foto" && foto) return `<img class="amigo foto ${cls}" src="${foto}" alt="">`;
  const [, atras, cabeza, delante] = AVATARES[cual] || AVATARES.perro;
  return `<svg class="amigo ic ${cls}" viewBox="0 0 100 100" aria-hidden="true">
  <circle class="casco" cx="50" cy="50" r="46"/><g class="piel">${atras}<path d="${cabeza}"/></g>${delante}
  <g class="c-normal">${OJOS}<path d="M43.5 65.5Q50 71 56.5 65.5"/></g>
  <g class="c-bien"><path d="M35.5 49Q40 42.5 44.5 49M55.5 49Q60 42.5 64.5 49"/><path d="M41.5 64Q50 76 58.5 64Z" fill="#fff"/></g>
  <g class="c-ups">${OJOS}<path d="M34 42.5L44 39M66 42.5L56 39M43.5 70Q50 64 56.5 70"/></g></svg>`;
};
const BRAVO = ["¡Muy bien!", "¡Genial!", "¡Lo has conseguido!", "¡Estupendo!", "¡Bien hecho!"], CASI = ["Esa no. Prueba otra.", "Casi. Mira otra vez.", "Prueba otra vez."];
const FLECHA = `<svg viewBox="0 0 100 100"><path d="M82 50H20M44 24L18 50L44 76"/></svg>`;

// Botón que solo responde si se mantiene pulsado: para la guía y, si la familia lo pide, para volver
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

// La flecha de volver (y la casita del final): con un toque o, si así se ha puesto en «Para ti», manteniéndola pulsada.
// Con un toque tarda un instante en valer, para que el toque que abrió la pantalla no la cierre de rebote.
function volver(btn, fn, espera = 500) {
  if (st.volver === "pulsado") { btn.classList.add("pulsado"); return hold(btn, fn, 1400); }
  const t0 = Date.now();
  btn.addEventListener("click", () => { if (RAPIDO || Date.now() - t0 >= espera) fn(); });
}

// Ficha con una letra, una cifra o un dibujo, para tocar o arrastrar
function tile(svg, k, x, y, w, h) {
  const g = el("g", { class: "ficha", "data-k": k }, svg);
  el("rect", { x, y, width: w, height: h, rx: 7, fill: "#fff", stroke: INK, "stroke-width": 1.1 }, g);
  if (typeof k === "string" && k.length > 1) { const z = Math.min(w, h) * .78; use(g, k, x + (w - z) / 2, y + (h - z) / 2, z); }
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
      const over = tap || (!!gap && Math.abs(c[0] - gap.x - gap.w / 2) < gap.w / 2 + 16 && Math.abs(c[1] - gap.y - gap.h / 2) < gap.h / 2 + 16);
      if (over && t.k === o.ok) return right(t);
      off(t, 0, 0, true); if (over) later(() => ctx.no(t.g), far ? 230 : 0); // una que no es vuelve a su sitio y dice que no
    },
    cancel: () => { if (drag) { off(drag.t, 0, 0, true); drag = null; } },
    pista: () => { if (!busy && !drag) tiles.forEach(t => ctx.pulse(t.g)); },
    sig: () => busy ? null : centro(tiles.find(t => t.k === o.ok))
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
const TAREAS = {
  // Unir puntos en orden, arrastrando de uno a otro o tocándolos. Al cerrar, la figura se rellena.
  dots(ctx, s) {
    const { svg } = ctx, F = FIGURAS[ctx.otra(s.figs)], esp = ctx.rand() < .5;
    // La misma figura tampoco sale igual: mira al otro lado, se recorre del revés o se empieza por otro punto
    let P = F.pts.map(([x, y, o = {}]) => ({ x: esp ? 184 - x : x, y, i: o.i, l: o.l && [esp ? -o.l[0] : o.l[0], o.l[1]] }));
    if (ctx.rand() < .5) P.reverse();
    const k0 = ctx.ent(0, P.length - 1); P = [...P.slice(k0), ...P.slice(0, k0)];
    const pts = P.map(p => [p.x, p.y]), n = pts.length, cx = esp ? 184 - F.c[0] : F.c[0], cy = F.c[1], total = n + 1;
    // El lienzo se ajusta a la figura (y a sus números) para que salga lo más grande posible
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x1 = Math.min(...xs) - 17, y1 = Math.min(...ys) - 17;
    ctx.view(Math.max(...xs) + 17 - x1, Math.max(...ys) + 17 - y1, y1, x1);
    const fill = el("polygon", { points: pts.map(p => p.join()).join(" "), fill: F.fill || "#f7df86", stroke: "none", class: "relleno" }, svg);
    if (F.pre) el("g", { fill: "none", stroke: INK, "stroke-width": .9, ...(esp ? { transform: "translate(184 0) scale(-1 1)" } : {}) }, svg).innerHTML = F.pre; // encima del relleno, para que no lo tape
    const lines = el("g", { stroke: INK, "stroke-width": 1.6, "stroke-linecap": "round" }, svg);
    const rubber = el("line", { stroke: GREY, "stroke-width": 1.2, "stroke-dasharray": "2.6 2.6", "stroke-linecap": "round", visibility: "hidden" }, svg);
    const labs = [], marks = pts.map(([x, y], i) => {
      const d = Math.hypot(x - cx, y - cy) || 1, k = P[i].i ? -1 : 1;
      const [lx, ly] = P[i].l || [k * (x - cx) / d * 11, k * (y - cy) / d * 11];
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
      if (k <= n) ctx.say(k === n ? `${NUM[k]}. Y vuelve al punto verde.` : NUM[k]);
      if (k === n) ctx.pulse(marks[0]);
      ctx.progress(k, total);
      if (k === total) { vis(rubber, false); fill.classList.add("lleno"); ctx.done(); }
      return true;
    };
    const band = p => {
      if (!k || k >= total) return;
      const a = pts[k - 1];
      rubber.setAttribute("x1", a[0]); rubber.setAttribute("y1", a[1]); rubber.setAttribute("x2", p[0]); rubber.setAttribute("y2", p[1]); vis(rubber, true);
    };
    ctx.on = {
      down: p => {
        if (hit(p)) return true;
        const j = pts.findIndex(q => dist(p, q) <= ctx.tol()); // ha tocado un punto, pero no el que sigue
        if (j >= 0 && j !== k % n && k < total) ctx.no(marks[j]);
        if (!k) return ctx.pulse(marks[0]);
        band(p); return dist(p, pts[k - 1]) <= ctx.tol() * 1.5;
      },
      move: p => { hit(p); band(p); },
      up: () => vis(rubber, false),
      cancel: () => vis(rubber, false)
    };
    ctx.sig = () => k < total ? [pts[k % n]] : null;
    ctx.idle(() => ctx.pulse(marks[k % n]));
  },

  // Un dibujo y su palabra con un hueco: se toca la letra que falta o se arrastra hasta el hueco.
  // Nivel 1: falta la primera letra. Después, cualquiera, y en el nivel 3 hay cuatro letras para elegir.
  missing(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, items = ctx.coge(s.words, 3), que = L === 1 ? "la letra con la que empieza" : "la letra que falta";
    ctx.view(184, 176);
    let r = 0;
    const step = () => {
      clear(svg);
      const icon = items[r], w = palabra(icon), cs = [...w], at = L === 1 ? 0 : ctx.ent(0, cs.length - 1), ok = cs[at];
      const H = Math.min(30, 172 * 100 / wordWidth(w, 100)), top = 70 + (30 - H) / 2, g = wordGap(H);
      use(svg, icon, 64, 2, 56);
      let x = (184 - wordWidth(w, H)) / 2;
      const xs = cs.map(ch => { const x0 = x; x += widthOf(ch, H) + g; return x0; });
      const gap = { x: xs[at] - 3.5, y: top - 4.5, w: widthOf(ok, H) + 7, h: H + 9 };
      const hueco = el("rect", { x: gap.x, y: gap.y, width: gap.w, height: gap.h, rx: 3.5, fill: SOFT, stroke: GREY, "stroke-width": .7, "stroke-dasharray": "2.6 2.2" }, svg);
      cs.forEach((ch, i) => { if (i !== at) drawGlyph(svg, ch, xs[i], top, H, "plain", INK, { w: 9 }); });
      const otras = ctx.coge([..."AEIOULTPMSNDCRBG"].filter(ch => ch !== ok.replace("Á", "A")), L === 3 ? 3 : 2);
      const F = fichas(ctx, { ks: [ok, ...otras], ok, y: 122, gap,
        pone: () => { hueco.setAttribute("fill", "#fff"); hueco.removeAttribute("stroke-dasharray"); drawGlyph(svg, ok, xs[at], top, H, "plain", INK, { w: 9 }); },
        bien: () => { ctx.say(w); r++; ctx.next(r, 3, step); } });
      ctx.on = F; ctx.sig = F.sig; ctx.idle(F.pista);
      ctx.repeat = `¿Qué letra falta? Di el nombre del dibujo y toca ${que}. ${w}.`;
      if (r) ctx.say(w); else ctx.first = ctx.repeat;
    };
    step();
  },

  // Caminos para llevar el punto verde de un dibujo a otro, uno cada vez. Con el nivel entran las formas más difíciles.
  paths(ctx, s) {
    const { svg } = ctx, L = ctx.nivel;
    const D = {
      recto: "M48 75H136", olas: "M48 75q11 -64 22 0t22 0t22 0t22 0", picos: "M48 105L62.7 45L77.3 105L92 45L106.7 105L121.3 45L136 105",
      montes: "M48 105" + "c0 -80 22 -80 22 0".repeat(4), escalera: "M48 108H70V86H92V64H114V42H136", almenas: "M48 100V56H70V100H92V56H114V100H136V56",
      rizos: "M48 100" + "c12 0 22 -14 22 -30s-16 -16 -16 0s10 30 23.33 30".repeat(3)
    };
    const kinds = ctx.coge([["recto", "olas", "picos", "montes"], ["olas", "picos", "montes", "escalera", "almenas"], ["picos", "montes", "escalera", "almenas", "rizos"]][L - 1], 3);
    if (kinds.includes("recto")) { kinds.splice(kinds.indexOf("recto"), 1); kinds.unshift("recto"); } // el recto, si sale, es el primero
    const tos = ctx.coge(s.to, 3);
    ctx.view(184, 150);
    let r = 0;
    const step = () => {
      clear(svg);
      const d = D[kinds[r]];
      const raya = el("path", { d, fill: "none", stroke: GREY, "stroke-width": 1.5, "stroke-dasharray": "3.2 3.2", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
      const a = raya.getPointAtLength(0), b = raya.getPointAtLength(raya.getTotalLength()); // cada dibujo, a la altura de su punta del camino
      use(svg, s.from, a.x - 46, a.y - 21, 42); use(svg, tos[r], b.x + 4, b.y - 21, 42);
      trace(ctx, { d, sw: 2.4, end: () => { r++; ctx.next(r, 3, step); } });
    };
    step();
  },

  // Escribir una palabra letra a letra: arriba el modelo, en grande la letra que toca, trazo a trazo y en su orden.
  // Con el nivel salen palabras más largas.
  name(ctx, s) {
    const { svg } = ctx, max = [6, 8, 99][ctx.nivel - 1], cortas = s.words.filter(k => [...palabra(k)].length <= max);
    const icon = ctx.otra(cortas.length ? cortas : s.words), word = palabra(icon), letters = [...word], n = letters.length;
    const Hm = Math.min(22, 118 * 100 / wordWidth(word, 100)), mx = (184 - 34 - wordWidth(word, Hm)) / 2;
    const up = Math.max(...letters.map(ch => GLYPHS[ch].top || 0)) * Hm / 100; // sitio por arriba para la tilde de Á o la rayita de Ñ
    ctx.view(184, 178 + up, -up);
    ctx.first = ctx.repeat = `${s.say} ${word}.`;
    let li = 0;
    const step = () => {
      clear(svg);
      use(svg, icon, mx, 3, 26);
      let x = mx + 34;
      letters.forEach((ch, i) => {
        drawGlyph(svg, ch, x, 5, Hm, "plain", i < li ? INK : i === li ? GREY : NOW, { w: 10 });
        if (i === li) el("line", { x1: x, x2: x + widthOf(ch, Hm), y1: Hm + 10.5, y2: Hm + 10.5, stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round" }, svg);
        x += widthOf(ch, Hm) + wordGap(Hm);
      });
      const ch = letters[li];
      escribe(ctx, ch, { x: 0, y: 50, w: 184, h: 120 }, () => { li++; ctx.say(li < n ? LETRA[ch] : word); ctx.next(li, n, step); });
    };
    step();
  },

  // Contar: se toca cada dibujo (se va numerando) y después el número
  count(ctx, s) {
    const { svg } = ctx, qs = ctx.coge([[1, 2, 3, 4, 5], [3, 4, 5, 6, 7, 8], [5, 6, 7, 8, 9, 10]][ctx.nivel - 1], 3), icons = ctx.coge(s.icons, 3);
    let r = 0;
    const step = () => {
      clear(svg);
      const q = qs[r], icon = icons[r], per = q <= 5 ? q : Math.ceil(q / 2), rows = Math.ceil(q / per), size = Math.min(34, 176 / per);
      const ty = Math.max(96, 14 + rows * (size + 14));
      ctx.view(184, ty + 54);
      const C = contar(ctx, Array.from({ length: q }, (_, i) => {
        const row = Math.floor(i / per), inRow = row < rows - 1 ? per : q - per * (rows - 1), j = i - row * per;
        return cosa(svg, icon, (184 - inRow * size) / 2 + j * size, 6 + row * (size + 14), size);
      }));
      const F = fichas(ctx, { ks: ventana(ctx, q, 3), ok: q, y: ty, bien: () => { ctx.say(cuantos(q, icon)); r++; ctx.next(r, 3, step, 1500); } });
      ctx.on = { ...F, down: p => { if (F.busy()) return; if (C.toca(p)) return; return F.down(p); } };
      ctx.sig = () => { if (F.busy()) return null; const t = C.falta(); return t ? centro(t) : F.sig(); };
      // Si se queda parado: lo que falta por contar o, si ya está todo contado, los números
      ctx.idle(() => { if (F.busy()) return; const t = C.falta(); if (t) ctx.pulse(t.u); else F.pista(); });
    };
    step();
  },

  // Camino de letras en una cuadrícula de 5 × 6: se pisan en orden las casillas con la letra. La letra y el camino cambian cada vez.
  lpath(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, C = 26, x0 = 27, y0 = 3, letter = ctx.otra([...s.letters]), otras = otrasLetras(letter, L), nom = LETRA[letter];
    // El camino va de izquierda a derecha y en cada columna sube o baja unas casillas, sin tocarse a sí mismo:
    // solo cambia de sentido después de una columna en la que no ha subido ni bajado
    const camino = () => {
      let r = ctx.ent(0, 5), last = 0, since = 9;
      const p = [];
      for (let c = 0; c < 5; c++) {
        p.push([c, r]);
        const dirs = (last && since < 1 ? [last] : [-1, 1]).filter(d => d > 0 ? r < 5 : r > 0);
        let v = dirs.length ? ctx.ent(0, L === 3 ? 3 : 2) : 0;
        if (!v) { since++; continue; }
        const d = ctx.uno(dirs); v = Math.min(v, d > 0 ? 5 - r : r);
        for (let k = 0; k < v; k++) { r += d; p.push([c, r]); }
        last = d; since = 0;
      }
      return p;
    };
    let path;
    do path = camino(); while (path.length < (L === 3 ? 10 : 8) || path.length > (L === 3 ? 13 : 10));
    const n = path.length, on = new Set(path.map(p => p.join()));
    ctx.view(184, 162);
    ctx.titulo(`SIGUE LA ${letter}`);
    ctx.first = ctx.repeat = `Sigue la ${nom}. Empieza en el punto verde y toca solo las casillas que tienen la ${nom}.`;
    const mid = ([c, r]) => [x0 + c * C + C / 2, y0 + r * C + C / 2];
    const fills = el("g", {}, svg), cells = {};
    const route = el("polyline", { fill: "none", stroke: INK, "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .22, points: "" }, svg);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
      const bg = el("rect", { x: x0 + c * C, y: y0 + r * C, width: C, height: C, fill: "#fff", stroke: GREY, "stroke-width": .4 }, fills), g = el("g", {}, svg);
      glyph(g, on.has(`${c},${r}`) ? letter : ctx.uno(otras), x0 + c * C + C / 2, y0 + r * C + 6, 14, 9);
      cells[`${c},${r}`] = { bg, g, seen: false };
    }
    el("rect", { x: x0, y: y0, width: 5 * C, height: 6 * C, rx: 2, fill: "none", stroke: INK, "stroke-width": .8 }, svg);
    const a = mid(path[0]), b = mid(path[n - 1]), line = [[x0 - 3, a[1]]];
    use(svg, s.from, 2, a[1] - 10, 20);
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
    ctx.sig = () => k < n ? [mid(path[k])] : null;
    ctx.idle(() => ctx.pulse(k && k < n ? cells[path[k].join()].g : dot));
  },

  // Colorear según el número: se toca un color y después las formas que llevan su número.
  // Qué número le toca a cada color se sortea: hay que mirar la clave cada vez.
  colorkey(ctx, s) {
    const { svg } = ctx, E = ESCENAS[ctx.otra(s.scenes)], orden = ctx.baraja(E.key.map((_, i) => i)), num = c => orden.indexOf(c - 1) + 1;
    ctx.view(184, E.h + 42, -42);
    const pal = el("g", { style: "--k:1.12" }, svg);
    const sw = orden.map((ci, i) => {
      const cx = 184 * (i + .5) / orden.length + 8, cy = -23;
      glyph(pal, i + 1, cx - 24, cy - 7, 14, 11);
      const ring = el("circle", { cx, cy, r: 14.6, fill: "none", stroke: INK, "stroke-width": 1.7, visibility: "hidden" }, pal);
      el("circle", { cx, cy, r: 11, fill: E.key[ci], stroke: INK, "stroke-width": .8, "data-color": i + 1 }, pal);
      return { k: i + 1, ring, x: cx - 32, y: cy - 18, w: 50, h: 36 };
    });
    el("g", { fill: "none", stroke: INK, "stroke-width": .9 }, svg).innerHTML = E.extra || "";
    const parts = E.parts.map(([c, shape, lx, ly, lH = 9]) => {
      const g = el("g", { fill: "#fff", stroke: INK, "stroke-width": .9, "data-part": num(c) }, svg); g.innerHTML = shape;
      return { k: num(c), g, lx, ly, lH, done: false };
    });
    el("g", { fill: "none", stroke: INK, "stroke-width": .9, "pointer-events": "none" }, svg).innerHTML = E.sobre || "";
    // Los números, encima de todo, para que no los tape la forma de al lado
    parts.forEach(t => { t.lab = el("g", { "pointer-events": "none" }, svg); glyph(t.lab, t.k, t.lx, t.ly - t.lH / 2, t.lH, 10); });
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
      part.done = true; part.g.setAttribute("fill", E.key[orden[cur - 1]]); vis(part.lab, false);
      ctx.progress(sw.filter(w => parts.every(t => t.k !== w.k || t.done)).length, sw.length);
      if (parts.every(t => t.done)) ctx.done();
    } };
    ctx.sig = () => { const t = parts.find(t => !t.done); return !t ? null : cur !== t.k ? centro(sw[t.k - 1]) : [[t.lx, t.ly]]; };
    ctx.idle(() => { const t = cur && parts.find(t => !t.done && t.k === cur); ctx.pulse(t ? t.lab : pal); });
  },

  // Seis dibujos y tres órdenes que dice la voz (o lee el adulto): se tocan en el orden que se ha oído.
  // Las órdenes se inventan cada vez; con el nivel tienen más pasos.
  listen(ctx, s) {
    const { svg } = ctx, icons = ctx.coge(s.icons, 6);
    const orders = [[1, 2, 2], [2, 2, 3], [2, 3, 3]][ctx.nivel - 1].map(n => { const want = ctx.coge(icons, n); return { want, say: `Toca ${want.map(dicho).join(n === 2 ? " y después " : ", después ")}.` }; });
    ctx.view(184, 128);
    const zs = icons.map((name, i) => {
      const x = 8 + (i % 3) * 60, y = 4 + Math.floor(i / 3) * 62, g = el("g", { "data-icon": name }, svg);
      use(g, name, x + 4, y + 4, 48);
      return { name, g, x, y, w: 56, h: 56, ring: el("circle", { cx: x + 28, cy: y + 28, r: 29, fill: "none", stroke: INK, "stroke-width": 1.6, "stroke-dasharray": "5 4", visibility: "hidden" }, g) };
    });
    let o = 0, k = 0, busy = false, avisos = 0;
    const give = first => { const t = orders[o].say; avisos = 0; ctx.repeat = t; ctx.orden(t); if (first) ctx.first = `${s.say} ${t}`; else ctx.say(t); };
    ctx.on = { down: p => {
      if (busy) return;
      const z = zs.find(z => inBox(p, z)), want = orders[o].want;
      if (!z || want.slice(0, k).includes(z.name)) return; // los que ya ha tocado en esta orden ni cuentan ni dicen que no
      if (z.name !== want[k]) { ctx.no(z.g); return; }
      vis(z.ring, true); k++;
      if (k < want.length) return;
      busy = true; o++; k = 0;
      ctx.progress(o, orders.length);
      if (o === orders.length) return later(ctx.done, 450);
      later(() => { zs.forEach(z => vis(z.ring, false)); busy = false; give(); }, 1300);
    } };
    ctx.sig = () => busy ? null : centro(zs.find(z => z.name === orders[o].want[k]));
    // Si pasa un buen rato sin acertar, la orden se repite una sola vez; para oírla más veces está la oreja
    ctx.idle(() => { if (!busy && ++avisos === 2) ctx.say(ctx.repeat); });
    give(true);
  },

  // Laberinto de pasillos anchos, nuevo cada vez: se lleva el punto verde hasta el otro dibujo sin atravesar paredes.
  // Por un pasillo sin salida se vuelve atrás por donde se vino.
  maze(ctx, s) {
    const { svg } = ctx, [cols, rows] = [[4, 3], [5, 4], [6, 5]][ctx.nivel - 1], C = Math.min(32, 140 / cols), w = cols * C, h = rows * C, x0 = (184 - w) / 2, y0 = 4;
    ctx.view(184, h + 8);
    const grid = () => Array.from({ length: rows }, () => Array(cols).fill(false)), seen = grid(), E = grid(), S = grid(), stack = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) { // se va abriendo camino a casillas sin visitar: todas quedan unidas y hay un solo camino entre dos cualesquiera
      const [c, r] = stack[stack.length - 1];
      const nb = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !seen[b][a]);
      if (!nb.length) { stack.pop(); continue; }
      const [a, b] = ctx.uno(nb);
      if (a !== c) E[r][Math.min(a, c)] = true; else S[Math.min(b, r)][c] = true;
      seen[b][a] = true; stack.push([a, b]);
    }
    const igual = (u, v) => u[0] === v[0] && u[1] === v[1];
    // ¿Se puede pasar de una casilla a la de al lado?
    const paso = ([c, r], [a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && (b === r ? Math.abs(a - c) === 1 && E[r][Math.min(a, c)] : a === c && Math.abs(b - r) === 1 && S[Math.min(b, r)][c]);
    // El camino de una casilla a otra, las dos incluidas
    const camino = (a, b) => {
      const from = { [a]: null }, cola = [a];
      while (cola.length) {
        const u = cola.shift();
        if (igual(u, b)) { const out = []; for (let v = u; v; v = from[v]) out.unshift(v); return out; }
        for (const v of [[u[0] + 1, u[1]], [u[0] - 1, u[1]], [u[0], u[1] + 1], [u[0], u[1] - 1]]) if (paso(u, v) && !(v in from)) { from[v] = u; cola.push(v); }
      }
      return [];
    };
    const meta = [cols - 1, rows - 1], sol = camino([0, 0], meta), mid = ([c, r]) => [x0 + c * C + C / 2, y0 + r * C + C / 2], puerta = [x0, y0 + C / 2];
    const route = el("polyline", { fill: "none", stroke: INK, "stroke-width": 3.2, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .28, points: "" }, svg);
    let d = `M${x0} ${y0}H${x0 + w}V${y0 + h - C}M${x0 + w} ${y0 + h}H${x0}V${y0 + C}`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (c < cols - 1 && !E[r][c]) d += `M${x0 + (c + 1) * C} ${y0 + r * C}v${C}`;
      if (r < rows - 1 && !S[r][c]) d += `M${x0 + c * C} ${y0 + (r + 1) * C}h${C}`;
    }
    el("path", { d, fill: "none", stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round" }, svg);
    use(svg, s.from, x0 - 22, y0 + (C - 18) / 2, 18); use(svg, s.to, x0 + w + 4, y0 + h - C + (C - 18) / 2, 18);
    const dot = el("circle", { r: 4.6, fill: GREEN, stroke: "#fff", "stroke-width": 1.2 }, svg);
    let path = [], on = false; // path: las casillas recorridas desde la entrada
    const head = () => path.length ? mid(path[path.length - 1]) : puerta;
    const pinta = () => {
      const fin = path.length && igual(path[path.length - 1], meta);
      route.setAttribute("points", [puerta, ...path.map(mid), ...(fin ? [[x0 + w, y0 + h - C / 2]] : [])].map(q => q.join()).join(" "));
      const [x, y] = head(); dot.setAttribute("cx", x); dot.setAttribute("cy", y);
    };
    // Mover el punto a la casilla del dedo si está a tres pasos o menos por los pasillos; volver sobre lo andado lo deshace
    const ir = (p, tap) => {
      const c = Math.floor((p[0] - x0) / C), r = Math.floor((p[1] - y0) / C);
      if (c < 0 || r < 0 || c >= cols || r >= rows) return false;
      const m = mid([c, r]);
      if (!tap && (Math.abs(p[0] - m[0]) > C * .4 || Math.abs(p[1] - m[1]) > C * .4)) return false; // al arrastrar hay que entrar bien en la casilla
      const tramo = path.length ? camino(path[path.length - 1], [c, r]).slice(1) : camino([0, 0], [c, r]);
      if (tramo.length > 3 && path.length && dist(m, mid(path[path.length - 1])) < C * 1.1) ctx.ups(); // la casilla de al lado, pero hay pared
      if (!tramo.length || tramo.length > 3) return false;
      for (const v of tramo) { const prev = path[path.length - 2]; if (prev && igual(prev, v)) path.pop(); else path.push(v); }
      let k = 0; while (k < path.length && k < sol.length && igual(path[k], sol[k])) k++;
      pinta(); ctx.progress(k, sol.length);
      if (igual(path[path.length - 1], meta)) { on = false; vis(dot, false); ctx.done(); }
      return true;
    };
    ctx.on = {
      down: p => { const cerca = dist(p, head()) <= ctx.tol() * 1.6; on = ir(p, true) || cerca; if (!on) ctx.pulse(dot); return on; },
      move: p => { if (on) ir(p, false); },
      up: () => { on = false; },
      cancel: () => { on = false; }
    };
    ctx.sig = () => [head(), ...camino(path.length ? path[path.length - 1] : [0, 0], meta).slice(path.length ? 1 : 0).map(mid)];
    ctx.idle(() => ctx.pulse(dot));
    pinta();
  },

  // Unir cada cosa de la izquierda con la suya de la derecha: se arrastra el dedo de una a otra o se tocan las dos.
  // de: "igual" (el mismo dibujo; desde el nivel 2, su sombra), "sombra", "letra" (la inicial) o "cantidad" (un número y su grupo)
  match(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, ys = [31, 93, 155];
    let pares, dice;
    if (s.de === "letra") { pares = distintas(ctx, s.icons, 3).map(k => [k, inicial(k)]); dice = par => nombre(par[0]); }
    else if (s.de === "cantidad") { const icon = ctx.uno(s.icons); pares = ctx.coge([[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]][L - 1], 3).map(n => [n, { i: icon, n }]); dice = par => cuantos(par[0], icon); }
    else { const negro = s.de === "sombra" || L > 1; pares = ctx.coge(s.icons, 3).map(k => [negro ? { i: k, negro } : k, k]); dice = par => nombre(par[1]); }
    ctx.view(184, 186);
    const izq = ctx.baraja([0, 1, 2]);
    let der; do der = ctx.baraja([0, 1, 2]); while (der.every((p, r) => p === izq[r])); // que no queden todos enfrente del suyo
    const lines = el("g", { stroke: INK, "stroke-width": 1.8, "stroke-linecap": "round" }, svg);
    const rubber = el("line", { stroke: GREY, "stroke-width": 1.4, "stroke-dasharray": "2.6 2.6", "stroke-linecap": "round", visibility: "hidden" }, svg);
    const pon = (it, cx, cy) => {
      const g = el("g", { style: "--k:1.1" }, svg);
      if (it && it.negro) use(el("g", { fill: INK }, g), it.i, cx - 20, cy - 20, 40); else put(g, it, cx, cy, it && it.n ? 50 : 40);
      return g;
    };
    const items = [];
    [izq, der].forEach((orden, lado) => orden.forEach((par, r) => {
      const cx = lado ? 154 : 30, cy = ys[r], dx = lado ? 122 : 62;
      el("circle", { cx: dx, cy, r: 2.2, fill: INK, stroke: "none" }, svg);
      const ring = el("rect", { x: cx - 28, y: cy - 28, width: 56, height: 56, rx: 9, fill: "none", stroke: INK, "stroke-width": 1.3, "stroke-dasharray": "4 3.4", visibility: "hidden" }, svg);
      items.push({ lado, par, ring, g: pon(pares[par][lado], cx, cy), c: [cx, cy], dot: [dx, cy], x: lado ? 114 : 0, y: cy - 30, w: 70, h: 60, done: false });
    }));
    let a = null, sel = null, n = 0; // a: de dónde sale la raya mientras se arrastra; sel: lo que se ha tocado y espera pareja
    const marca = t => items.forEach(o => vis(o.ring, o === t));
    const libre = p => items.find(t => !t.done && inBox(p, t));
    const goma = p => { rubber.setAttribute("x1", a.dot[0]); rubber.setAttribute("y1", a.dot[1]); rubber.setAttribute("x2", p[0]); rubber.setAttribute("y2", p[1]); vis(rubber, true); };
    const une = (u, v) => {
      marca(null);
      if (u.par !== v.par) return ctx.no(v.g);
      u.done = v.done = true; n++;
      el("line", { x1: u.dot[0], y1: u.dot[1], x2: v.dot[0], y2: v.dot[1] }, lines);
      ctx.say(dice(pares[u.par])); ctx.progress(n, 3);
      if (n === 3) later(ctx.done, 900); // que se oiga la última palabra antes del «¡muy bien!»
    };
    ctx.on = {
      down: p => {
        const t = libre(p);
        if (!t) return;
        if (sel && sel.lado !== t.lado) { const u = sel; sel = null; une(u, t); return; }
        sel = null; marca(t); a = t; goma(p);
        return true;
      },
      move: p => { if (a) goma(p); },
      up: p => {
        if (!a) return;
        const u = a, t = libre(p); a = null; vis(rubber, false);
        if (t && t.lado !== u.lado) return une(u, t);
        if (t === u) { sel = u; return; } // un toque: se queda elegida y espera a que toque su pareja
        marca(null);
      },
      cancel: () => { a = sel = null; marca(null); vis(rubber, false); }
    };
    ctx.sig = () => { const u = items.find(t => !t.done && !t.lado); return u ? [u.c, items.find(t => t.lado && t.par === u.par).c] : null; };
    ctx.idle(() => { const u = sel || items.find(t => !t.done && !t.lado); if (u) ctx.pulse(u.g); });
  },

  // Una fila de cinco: se toca el diferente, el más grande o la letra que se busca (todas las veces que salga)
  rows5(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, letra = s.de === "letra" ? ctx.otra([...s.letters]) : "";
    const PARES = ["CG", "OQ", "EF", "MN", "PR", "UV", "17", "69", "38"]; // letras y cifras que se parecen
    const T = { grande: ["TOCA EL MÁS GRANDE", "Ahora toca el más grande."], pequeno: ["TOCA EL MÁS PEQUEÑO", "Ahora toca el más pequeño."] };
    ctx.view(184, 76);
    if (letra) { ctx.titulo(`TOCA LA ${letra}`); ctx.first = ctx.repeat = `Busca la letra ${LETRA[letra]} y tócala todas las veces que salga.`; }
    let r = 0, antes = s.de;
    const step = () => {
      clear(svg);
      const de = s.de === "grande" && L === 3 && r && ctx.rand() < .5 ? "pequeno" : s.de; // en el nivel 3, a veces se pide el más pequeño
      let row, want;
      if (de === "diferente") {
        const [a, b] = L === 1 || (L === 2 && !r) ? ctx.coge(s.icons, 2) : ctx.baraja([...ctx.uno(PARES)]), at = ctx.ent(0, 4);
        row = Array(5).fill(a); row[at] = b; want = [at];
      } else if (de === "letra") {
        const otras = otrasLetras(letra, L); want = ctx.coge([0, 1, 2, 3, 4], L === 1 ? ctx.ent(1, 2) : ctx.ent(2, 3));
        row = [0, 1, 2, 3, 4].map(i => want.includes(i) ? letra : ctx.uno(otras));
      } else {
        const icon = ctx.uno(s.icons), sc = ctx.baraja(L === 1 ? [.45, .58, .72, .86, 1] : [.6, .7, .8, .9, 1]);
        row = sc.map(x => ({ i: icon, s: x })); want = [sc.indexOf(de === "grande" ? 1 : Math.min(...sc))];
        if (de !== antes) { antes = de; ctx.titulo(T[de][0]); ctx.say(T[de][1]); ctx.repeat = T[de][1]; }
      }
      const its = row.map((it, i) => {
        const cx = 18.4 + i * 36.8, g = el("g", { style: "--k:1.12" }, svg);
        put(g, it, cx, 38, typeof it === "object" ? 34 : 28);
        return { g, cx, x: cx - 18.4, y: 4, w: 36.8, h: 68, ok: want.includes(i), done: false };
      });
      let n = 0, busy = false;
      ctx.on = { down: p => {
        if (busy) return;
        const t = its.find(t => inBox(p, t));
        if (!t || t.done) return;
        if (!t.ok) return ctx.no(t.g);
        t.done = true; el("circle", { cx: t.cx, cy: 38, r: 17.6, fill: "none", stroke: INK, "stroke-width": 1.5 }, svg);
        if (++n < want.length) return;
        busy = true; r++; ctx.next(r, 3, step);
      } };
      ctx.sig = () => busy ? null : [[its.find(t => t.ok && !t.done).cx, 38]];
      ctx.idle(() => { if (!busy) its.forEach(t => { if (!t.done) ctx.pulse(t.g); }); });
    };
    step();
  },

  // Series: cinco dibujos que se repiten con un orden y un hueco al final. Se toca el que sigue o se arrastra al hueco.
  series(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, MODOS = [["AB"], ["AB", "AAB", "ABB"], ["AAB", "ABB", "ABC", "AABB"]][L - 1];
    ctx.view(184, 118);
    let r = 0;
    const step = () => {
      clear(svg);
      const m = ctx.uno(MODOS), ics = ctx.coge(s.icons, 3), seq = Array.from({ length: 6 }, (_, i) => ics[m.charCodeAt(i % m.length) - 65]), ok = seq[5];
      seq.slice(0, 5).forEach((k, i) => use(svg, k, 5 + i * 29.5, 8, 26));
      const gap = { x: 151.5, y: 6, w: 29, h: 30 };
      const hueco = el("rect", { x: gap.x, y: gap.y, width: gap.w, height: gap.h, rx: 4, fill: SOFT, stroke: GREY, "stroke-width": .7, "stroke-dasharray": "2.6 2.2" }, svg);
      // En el nivel 1 se elige entre los dos de la serie; después hay siempre tres, uno de ellos de sobra
      const F = fichas(ctx, { ks: L === 1 ? ics.slice(0, 2) : ics, ok, y: 60, gap,
        pone: () => { hueco.setAttribute("fill", "#fff"); hueco.removeAttribute("stroke-dasharray"); use(svg, ok, 153, 8, 26); },
        bien: () => { r++; ctx.next(r, 3, step); } });
      ctx.on = F; ctx.sig = F.sig; ctx.idle(F.pista);
      const fila = `${seq.slice(0, 5).map(nombre).join(", ")}…`;
      ctx.repeat = `${s.say} ${fila}`;
      if (r) ctx.say(fila); else ctx.first = ctx.repeat;
    };
    step();
  },

  // Cinco números seguidos y un hueco: se toca el que falta o se arrastra. atras: siempre hacia atrás, como antes de despegar.
  numrow(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, vistas = new Set();
    ctx.view(184, 122);
    let r = 0;
    const step = () => {
      clear(svg);
      let lo, at, baja, k = 0;
      do {
        baja = s.atras || (L > 1 && ctx.rand() < (L === 2 ? .34 : .5));
        lo = ctx.ent(1, s.atras && L === 1 ? 1 : 6); at = L === 1 ? ctx.ent(1, 3) : ctx.ent(0, 4);
      } while (vistas.has(`${lo},${at},${baja}`) && ++k < 20);
      vistas.add(`${lo},${at},${baja}`);
      const nums = Array.from({ length: 5 }, (_, i) => baja ? lo + 4 - i : lo + i), ok = nums[at], bx = i => 5 + i * 35.5;
      nums.forEach((q, i) => {
        el("rect", { x: bx(i), y: 8, width: 32, height: 40, rx: 4, fill: i === at ? SOFT : "#fff", stroke: GREY, "stroke-width": .7, ...(i === at ? { "stroke-dasharray": "2.6 2.2", id: "hueco" } : {}) }, svg);
        if (i !== at) glyph(svg, q, bx(i) + 16, 16, 24, 9);
      });
      const cerca = ctx.baraja([ok - 2, ok - 1, ok + 1, ok + 2].filter(q => q >= 1 && q <= 10)).slice(0, L === 3 ? 3 : 2);
      const F = fichas(ctx, { ks: [ok, ...cerca], ok, y: 66, gap: { x: bx(at), y: 8, w: 32, h: 40 },
        pone: () => { const h = $("hueco"); if (!h) return; h.setAttribute("fill", "#fff"); h.removeAttribute("stroke-dasharray"); glyph(svg, ok, bx(at) + 16, 16, 24, 9); },
        bien: () => { ctx.say(`${nums.map(q => NUM[q]).join(", ")}.`); r++; ctx.next(r, 3, step, 2600); } });
      ctx.on = F; ctx.sig = F.sig; ctx.idle(F.pista);
    };
    step();
  },

  // Dos grupos: se toca el que tiene más. Con el nivel se parecen y, en el 3, a veces se pregunta dónde hay menos.
  more(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, max = [5, 6, 8][L - 1];
    ctx.view(184, 96);
    let r = 0, antes = false;
    const step = () => {
      clear(svg);
      const menos = L === 3 && r > 0 && ctx.rand() < .5, icon = ctx.uno(s.icons), hay = [0, 0];
      do { hay[0] = ctx.ent(1, max); hay[1] = ctx.ent(1, max); } while (hay[0] === hay[1] || (L === 1 && Math.abs(hay[0] - hay[1]) < 2) || (L === 3 && Math.abs(hay[0] - hay[1]) > 2));
      const bien = menos ? Math.min(...hay) : Math.max(...hay), frase = menos ? "¿Dónde hay menos? Toca el grupo que tiene menos." : "¿Dónde hay más? Toca el grupo que tiene más.";
      if (menos !== antes) { antes = menos; ctx.titulo(menos ? "¿DÓNDE HAY MENOS?" : "¿DÓNDE HAY MÁS?"); ctx.say(frase); }
      ctx.repeat = frase;
      const porFila = q => q <= 4 ? q : Math.ceil(q / 2), z = Math.min(26, 80 / Math.max(...hay.map(porFila))); // los dos grupos, con dibujos del mismo tamaño
      const boxes = hay.map((q, k) => {
        const x = 3 + k * 92, g = el("g", { style: "--k:1.04" }, svg), per = porFila(q), filas = Math.ceil(q / per);
        const marco = el("rect", { x, y: 6, width: 86, height: 84, rx: 7, fill: "#fff", stroke: GREY, "stroke-width": .8 }, g);
        for (let i = 0; i < q; i++) { const f = Math.floor(i / per), enFila = f < filas - 1 ? per : q - per * (filas - 1); use(g, icon, x + 43 - enFila * z / 2 + (i - f * per) * z + z * .06, 48 - filas * z / 2 + f * z + z * .06, z * .88); }
        return { q, g, marco, x, y: 6, w: 86, h: 84 };
      });
      let busy = false;
      ctx.on = { down: p => {
        if (busy) return;
        const b = boxes.find(b => inBox(p, b));
        if (!b) return;
        if (b.q !== bien) return ctx.no(b.g);
        busy = true; b.marco.setAttribute("stroke", INK); b.marco.setAttribute("stroke-width", 2);
        const otro = boxes.find(o => o !== b).q;
        ctx.say(`${NUM[b.q]} ${b.q === 1 ? "es" : "son"} ${menos ? "menos" : "más"} que ${NUM[otro]}.`); r++; ctx.next(r, 3, step, 2300);
      } };
      ctx.sig = () => busy ? null : centro(boxes.find(b => b.q === bien));
      ctx.idle(() => { if (!busy) boxes.forEach(b => ctx.pulse(b.g)); });
    };
    step();
  },

  // Cuentas con dibujos, contadas como una historia: «Tienes dos manzanas y te dan una más» (de: "mas") o
  // «Tienes cuatro globos y se van dos» (de: "menos", con los que se van tachados). Se cuentan tocándolos y se toca el número.
  suma(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, max = [5, 8, 10][L - 1], menos = s.de === "menos", vistas = new Set();
    let r = 0;
    const step = () => {
      clear(svg);
      const icon = ctx.uno(s.icons), f = fem(icon), N = q => q === 1 ? (f ? "una" : "uno") : NUM[q], cuant = f ? "Cuántas" : "Cuántos";
      let a, b, t, k = 0;
      do {
        if (menos) { a = ctx.ent(L === 1 ? 2 : 3, max); b = ctx.ent(1, a - 1); t = a - b; }
        else { t = ctx.ent(L === 1 ? 2 : 4, max); a = ctx.ent(1, t - 1); b = t - a; }
      } while (vistas.has(`${a},${b}`) && ++k < 20);
      vistas.add(`${a},${b}`);
      const n = menos ? a : a + b + 1, size = Math.min(30, 178 / n), x0 = (184 - n * size) / 2, y = 10, ty = 74, cosas = [];
      ctx.view(184, ty + 54);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * size;
        if (!menos && i === a) el("path", { d: `M${x + size * .26} ${y + size / 2}h${size * .48}M${x + size / 2} ${y + size * .26}v${size * .48}`, fill: "none", stroke: INK, "stroke-width": 1.7, "stroke-linecap": "round" }, svg);
        else if (menos && i >= t) { // los que se van: más claros y tachados
          use(el("g", { opacity: .4 }, svg), icon, x + size * .07, y + size * .07, size * .86);
          el("path", { d: `M${x + size * .14} ${y + size * .14}l${size * .72} ${size * .72}M${x + size * .86} ${y + size * .14}l${-size * .72} ${size * .72}`, fill: "none", stroke: INK, "stroke-width": 1.5, "stroke-linecap": "round" }, svg);
        } else cosas.push(cosa(svg, icon, x, y, size));
      }
      const cuento = menos
        ? `Tienes ${cuantos(a, icon)} y se ${b === 1 ? "va" : "van"} ${N(b)}. ¿${cuant} quedan?`
        : `Tienes ${cuantos(a, icon)} y te dan ${N(b)} más. ¿${cuant} ${COSAS[icon][2]} tienes ahora?`;
      const C = contar(ctx, cosas), F = fichas(ctx, { ks: ventana(ctx, t, L === 3 ? 4 : 3), ok: t, y: ty,
        bien: () => { ctx.say(menos ? `${t === 1 ? "Queda" : "Quedan"} ${cuantos(t, icon)}.` : `${N(a)} y ${N(b)} son ${NUM[t]}.`); r++; ctx.next(r, 3, step, 2600); } });
      ctx.on = { ...F, down: p => { if (F.busy()) return; if (C.toca(p)) return; return F.down(p); } };
      ctx.sig = () => { if (F.busy()) return null; const c = C.falta(); return c ? centro(c) : F.sig(); };
      ctx.idle(() => { if (F.busy()) return; const c = C.falta(); if (c) ctx.pulse(c.u); else F.pista(); });
      ctx.repeat = cuento; ctx.orden(cuento);
      if (r) ctx.say(cuento); else ctx.first = `${s.say} ${cuento}`;
    };
    step();
  },

  // Escribir un número: arriba, los dibujos que hay que contar; debajo, la cifra en grande para trazarla con el punto verde
  cifra(ctx, s) {
    const { svg } = ctx, qs = ctx.coge([[1, 2, 3, 4, 5], [3, 4, 5, 6, 7, 8, 9], [2, 3, 5, 6, 7, 8, 9, 10]][ctx.nivel - 1], 3), icons = ctx.coge(s.icons, 3);
    ctx.view(184, 178);
    let r = 0;
    const step = () => {
      clear(svg);
      const q = qs[r], icon = icons[r], z = Math.min(24, 178 / q);
      for (let i = 0; i < q; i++) use(svg, icon, (184 - q * z) / 2 + i * z + z * .06, 4 + (24 - z) / 2, z * .88);
      ctx.repeat = `${s.say} ${NUM[q]}.`;
      if (r) ctx.say(NUM[q]); else ctx.first = ctx.repeat;
      escribe(ctx, q, { x: 0, y: 44, w: 184, h: 126 }, () => { ctx.say(cuantos(q, icon)); r++; ctx.next(r, 3, step, 1500); });
    };
    step();
  },

  // Parejas: tarjetas boca abajo. Se tocan dos; si son iguales se quedan a la vista y, si no, se vuelven a esconder.
  memo(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, np = [3, 4, 6][L - 1], cols = L === 1 ? 3 : 4, filas = 2 * np / cols, cw = cols === 3 ? 50 : 40, ch = cw * 1.12, gx = (184 - cols * cw) / (cols + 1), gy = 8;
    ctx.view(184, filas * (ch + gy) + gy);
    const cards = ctx.baraja(ctx.coge(s.icons, np).flatMap(k => [k, k])).map((k, i) => {
      const x = gx + (i % cols) * (cw + gx), y = gy + Math.floor(i / cols) * (ch + gy), g = el("g", { style: "--k:1.06" }, svg);
      const bg = el("rect", { x, y, width: cw, height: ch, rx: 6, fill: SOFT, stroke: INK, "stroke-width": 1.1 }, g), face = el("g", { visibility: "hidden" }, g);
      use(face, k, x + cw * .13, y + (ch - cw * .74) / 2, cw * .74);
      return { k, g, bg, face, x, y, w: cw, h: ch, open: false, done: false };
    });
    let abiertas = [], hechas = 0, id = 0;
    const gira = (c, on) => { c.open = on; vis(c.face, on); c.bg.setAttribute("fill", on ? "#fff" : SOFT); };
    const cierra = () => { clearTimeout(id); abiertas.forEach(c => gira(c, false)); abiertas = []; };
    ctx.on = { down: p => {
      const c = cards.find(c => !c.done && !c.open && inBox(p, c));
      if (!c) return;
      if (abiertas.length === 2) cierra(); // si no espera a que se escondan, se esconden al tocar otra
      gira(c, true); abiertas.push(c);
      if (abiertas.length < 2) return;
      const [a, b] = abiertas;
      if (a.k !== b.k) { ctx.ups(); id = later(cierra, 1200); return; }
      abiertas = []; a.done = b.done = true; hechas++;
      [a, b].forEach(c => c.bg.setAttribute("stroke-width", 2.2));
      ctx.say(nombre(a.k)); ctx.progress(hechas, np);
      if (hechas === np) later(ctx.done, 900);
    } };
    ctx.sig = () => { const c = abiertas.length === 1 ? cards.find(c => c !== abiertas[0] && c.k === abiertas[0].k) : cards.find(c => !c.done && !c.open); return c ? centro(c) : null; };
    ctx.idle(() => cards.forEach(c => { if (!c.done && !c.open) ctx.pulse(c.g); }));
  },

  // Una letra grande y tres o cuatro dibujos: se toca el que empieza por esa letra
  inicial(ctx, s) {
    const { svg } = ctx, n = ctx.nivel === 1 ? 3 : 4, vistas = new Set();
    ctx.view(184, 142);
    let r = 0;
    const step = () => {
      clear(svg);
      let ops, k = 0;
      do ops = distintas(ctx, s.icons, n); while (vistas.has(inicial(ops[0])) && ++k < 20);
      const ok = ops[0], ch = inicial(ok);
      vistas.add(ch);
      glyph(svg, ch, 92, 6, 50, 10);
      const F = fichas(ctx, { ks: ops, ok, y: 76, tw: n === 3 ? 52 : 42, th: 56, bien: () => { ctx.say(nombre(ok)); r++; ctx.next(r, 3, step, 1400); } });
      ctx.on = F; ctx.sig = F.sig; ctx.idle(F.pista);
      ctx.repeat = `¿Cuál empieza por la ${LETRA[ch]}? Di el nombre de cada dibujo y toca el que empieza por la ${LETRA[ch]}.`;
      if (r) ctx.say(`¿Cuál empieza por la ${LETRA[ch]}?`); else ctx.first = ctx.repeat;
    };
    step();
  }
};

// ---------- Pantallas ----------
// Portada: los cuadernos. El punto verde marca por cuál seguir; cada estrella, un rato entero hecho.
// Arriba está el compañero: al tocarlo se elige otro o se cambia de color. Cuando se acaba el tiempo de hoy, la portada descansa.
function home() {
  const fuera = agotado(), hoy = fuera ? null : CUADERNOS.find(c => trozos(c).some(ids => !lleno(c, ids)));
  let dichoAt = 0;
  voz.stop();
  show(`<main class="juego inicio${fuera ? " descanso" : ""}">
    <header class="marca"><button class="yo" aria-label="Elegir compañero y color">${amigo()}</button><h1>${fuera ? "HASTA MAÑANA" : "POCO A POCO"}</h1></header>
    <div class="libros">${CUADERNOS.map(c => `<button class="libro${c === hoy ? " hoy" : ""}" data-c="${c.id}" aria-label="Cuaderno ${c.n}: ${c.name}">${ic(c.icon, "sello")}<strong>${c.title}</strong><span class="par">${trozos(c).map(ids => star(lleno(c, ids))).join("")}</span></button>`).join("")}</div>
    <button class="parati" aria-label="Para quien acompaña: mantén pulsado">PARA TI</button>
  </main>`);
  app.querySelectorAll(".libro").forEach(b => b.addEventListener("click", () => {
    if (!fuera) return libro(CUADERNOS.find(c => c.id === b.dataset.c));
    if (Date.now() - dichoAt > 4000) { dichoAt = Date.now(); voz.say("Por hoy ya está. Mañana, más."); } // el tiempo de hoy se ha acabado
  }));
  app.querySelector(".yo").addEventListener("click", yo);
  hold(app.querySelector(".parati"), () => guia(), 1000);
  alDia();
}

// Elegir compañero y color. Es cosa del niño: no lleva ni una palabra.
function yo() {
  voz.stop();
  const lista = [...Object.keys(AVATARES), ...(foto ? ["foto"] : [])];
  show(`<main class="juego elige">
    <header class="portada"><button class="atras" aria-label="Volver">${FLECHA}</button>${amigo("grande bien")}</header>
    <div class="avatares">${lista.map(k => `<button class="av${k === st.avatar ? " si" : ""}" data-k="${k}" aria-label="${k === "foto" ? "Vuestra foto" : AVATARES[k][0]}">${amigo("", k)}</button>`).join("")}</div>
    <div class="colores">${Object.keys(TEMAS).map(k => `<button class="tono${k === st.tema ? " si" : ""}" data-k="${k}" aria-label="Color ${k}" style="--c:${TEMAS[k][0]};--t:${TEMAS[k][1]}"></button>`).join("")}</div>
  </main>`);
  app.querySelector(".atras").addEventListener("click", home);
  app.querySelectorAll(".av").forEach(b => b.addEventListener("click", () => { st.avatar = b.dataset.k; save(); yo(); if (AVATARES[st.avatar]) voz.say(AVATARES[st.avatar][0]); }));
  app.querySelectorAll(".tono").forEach(b => b.addEventListener("click", () => { st.tema = b.dataset.k; save(); pintaTema(); yo(); }));
}

// Un cuaderno: sus ratos. El punto verde marca el que toca; cada estrella, una tarea hecha.
function libro(c) {
  if (agotado()) return home();
  const ratos = trozos(c), pend = ratos.findIndex(ids => !lleno(c, ids)), jugado = ids => ids.reduce((t, i) => t + veces(c, i), 0);
  // Con todo hecho, el punto verde va al rato que menos veces se ha jugado
  const hoy = pend >= 0 ? pend : ratos.reduce((m, ids, r) => jugado(ids) < jugado(ratos[m]) ? r : m, 0);
  voz.stop();
  show(`<main class="juego inicio">
    <header class="portada"><button class="atras" aria-label="Volver a los cuadernos">${FLECHA}</button>${ic(c.icon, "sello")}<div><small>POCO A POCO · ${c.n}</small><h1>${c.title}</h1></div></header>
    <div class="ratos" style="--n:${ratos.length}">${ratos.map((ids, r) => `<button class="rato${r === hoy ? " hoy" : ""}" data-r="${r}" aria-label="Rato ${r + 1}"><svg class="num" viewBox="0 0 60 100"></svg><span class="par">${ids.map(i => star(hecha(c, i))).join("")}</span></button>`).join("")}</div>
    <button class="parati" aria-label="Para quien acompaña: mantén pulsado">PARA TI</button>
  </main>`);
  app.querySelectorAll(".rato").forEach(b => { glyph(b.querySelector(".num"), +b.dataset.r + 1, 30, 4, 92, 11); b.addEventListener("click", () => rato(c, +b.dataset.r)); });
  // Esta flecha vale siempre con un toque (aquí no hay nada a medias), pero no al instante: está donde la de las tareas
  const t0 = Date.now();
  app.querySelector(".atras").addEventListener("click", () => { if (RAPIDO || Date.now() - t0 >= 500) home(); });
  hold(app.querySelector(".parati"), () => guia(c), 1000);
  alDia();
}

// Un rato: sus tareas seguidas y, al final, «Ahora, los dos». Si hay tiempo de juego, después sigue solo con el rato siguiente
// (y, al acabar el cuaderno, con el siguiente cuaderno) hasta que el tiempo se acaba: la tarea que esté haciendo la termina.
// Sin tiempo de juego, el rato se acaba ahí. llevan: las tareas hechas ya en esta sentada.
function rato(c, r, llevan = 0) {
  const ratos = trozos(c), ids = ratos[r], falta = ids.filter(i => !hecha(c, i));
  // Si dejó el rato a medias, sigue por las tareas que faltan en vez de repetir las que ya hizo
  const pasos = !llevan && falta.length && falta.length < ids.length ? falta : ids;
  const despues = n => {
    if (!st.tiempo) return fin(c, n);
    if (agotado()) return fin(c, n, true);
    if (r + 1 < ratos.length) return rato(c, r + 1, n);
    rato(CUADERNOS[(CUADERNOS.indexOf(c) + 1) % CUADERNOS.length], 0, n);
  };
  const sigue = k => {
    if (k && agotado()) return fin(c, llevan + k, true); // se acabó el tiempo: no empieza otra tarea
    if (k === pasos.length) return mover(c, pasos[k - 1], () => despues(llevan + k));
    tarea(c, pasos[k], () => sigue(k + 1));
  };
  sigue(0);
}

// opt (solo para probar): { nivel, semilla, fija (qué figura, palabra o dibujo debe salir) }
function tarea(c, i, next, opt = {}) {
  const s = c.sheets[i], rand = rng(opt.semilla || (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)));
  show(`<main class="juego hoja">
    <header class="hd"><button class="atras" aria-label="Volver al cuaderno">${FLECHA}${ARO}</button><h1>${s.t}</h1><button class="oir" aria-label="Oír qué hay que hacer"${voz.habla() ? "" : " hidden"}>${ic("oreja")}</button></header>
    <div class="work"><p class="orden" hidden></p><svg class="lienzo ic" id="lienzo"></svg></div>
    <div class="done">${amigo()}<div class="steps"><i></i><i></i><i></i></div>${ic("estrella", "star")}</div>
    ${st.tiempo ? `<div class="tiempo"><i></i></div>` : ""}
  </main>`);
  const svg = $("lienzo"), boxes = app.querySelectorAll(".steps i"), cara = app.querySelector(".amigo"), hoja = app.querySelector(".hoja"), t0 = Date.now();
  let over = false, active = null, engaged = false, anchor = [0, 0], downAt = 0, movedAt = -1e9, penAt = -1e9, penOn = false, hint = null, idleId = 0;
  let cajas = 0, dedo = null, gestoId = 0, casiAt = -1e9, casiN = 0; // casillas marcadas, dónde está el dedo y lo último que hizo el compañero
  let tocado = Date.now(), fallos = 0, upsAt = 0;
  // El tiempo de juego solo corre mientras juega: si lleva 20 segundos sin tocar la pantalla, o la app no está a la vista, se para.
  // La raya de arriba es lo que queda de hoy.
  const raya = app.querySelector(".tiempo i"), pintaTiempo = () => { if (raya) raya.style.transform = `scaleX(${Math.max(0, 1 - usoHoy().seg / tope())})`; };
  pintaTiempo();
  if (st.tiempo) timers.push(setInterval(() => {
    const parado = over || document.hidden || Date.now() - tocado > 20000;
    hoja.classList.toggle("parado", parado);
    if (parado) return;
    const u = usoHoy(); u.seg++; if (u.seg % 5 === 0) save();
    pintaTiempo();
  }, 1000));
  // La cara del compañero: contento o «uy» un momento, y vuelve a la de siempre
  const gesto = (g, ms) => { cara.classList.remove("bien", "ups"); cara.getBoundingClientRect(); cara.classList.add(g); clearTimeout(gestoId); if (ms) gestoId = later(() => cara.classList.remove(g), ms); };
  // Acierto: el compañero se alegra y sale una marca verde donde está el dedo
  const acierto = () => {
    gesto("bien", 1300);
    if (!dedo) return;
    const m = document.createElement("span"); m.className = "acierto"; m.style.left = dedo[0] + "px"; m.style.top = dedo[1] + "px";
    hoja.appendChild(m); later(() => m.remove(), 800);
  };
  const arm = () => { clearTimeout(idleId); if (hint && !over) idleId = later(() => { if (!over && hint) hint(); arm(); }, 7000); };
  const ctx = actual = {
    svg, on: {}, first: "", repeat: s.say, touch: arm, sig: null, fin: false, sitio: -1,
    nivel: opt.nivel || nivelDe(c, i), rand,
    // El sorteo: un entero entre dos, uno de una lista, la lista barajada o unos cuantos de ella
    ent: (a, b) => a + Math.floor(rand() * (b - a + 1)),
    uno: list => list[Math.floor(rand() * list.length)],
    baraja: list => shuffle(list, rand),
    coge: (list, n) => shuffle(list, rand).slice(0, n),
    // Uno de la lista que no sea el de la última vez. La primera vez sale el primero, que es el del tema del cuaderno.
    otra(list) {
      const k = clave(c, i), prev = k in st.ult ? st.ult[k] : veces(c, i) ? list[0] : undefined, resto = list.filter(x => x !== prev);
      const v = opt.fija && list.includes(opt.fija) ? opt.fija : prev === undefined ? list[0] : ctx.uno(resto.length ? resto : list);
      st.ult[k] = v; save();
      return v;
    },
    view(w, h, y0 = 0, x0 = 0) { svg.setAttribute("viewBox", `${x0} ${y0} ${w} ${h}`); },
    titulo(t) { app.querySelector(".hd h1").textContent = t; },
    // Del dedo a las unidades del lienzo
    pt(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; },
    // Cuánto puede alejarse el dedo: unos 44 px de pantalla, lo que ocupa la yema de un niño
    tol() { return Math.min(16, Math.max(8, 44 / svg.getScreenCTM().a)); },
    say: t => voz.say(t),
    // Las tres casillas se marcan según la parte hecha
    progress(a, b) { const n = Math.floor(3 * a / b + 1e-9); boxes.forEach((x, k) => x.classList.toggle("ok", k < n)); if (n > cajas) acierto(); cajas = n; arm(); },
    // Paso hecho: al siguiente o, si era el último, a terminar. ms: cuánto se espera, si lo que dice la voz es largo
    next(a, b, step, ms) { ctx.progress(a, b); later(a < b ? step : ctx.done, ms || (a < b ? 1100 : 450)); },
    idle(fn) { hint = fn; arm(); },
    // Lo que no es: se sacude, el compañero dice «uy» y, si la voz está callada y no lo acaba de decir, anima a probar otra vez
    no(node) {
      node.classList.remove("no"); node.getBoundingClientRect(); node.classList.add("no"); later(() => node.classList.remove("no"), 480);
      fallos++; upsAt = 0; ctx.ups();
      if (Date.now() - casiAt > 5000 && voz.libre()) { casiAt = Date.now(); voz.say(CASI[casiN++ % CASI.length]); }
    },
    // El compañero se pone triste un momento (como mucho, cada segundo y medio: un dedo que se sale de la línea avisa muchas veces)
    ups() { if (over || Date.now() - upsAt < 1500) return; upsAt = Date.now(); gesto("ups", 1700); },
    pulse(node) { node.classList.remove("late"); node.getBoundingClientRect(); node.classList.add("late"); later(() => node.classList.remove("late"), 760); },
    // La orden por escrito solo sale si no hay voz, para que la lea quien acompaña
    orden(t) { const p = app.querySelector(".orden"); p.textContent = t; p.hidden = voz.habla(); },
    done() {
      if (over) return;
      over = ctx.fin = true; ctx.on = {}; ctx.sig = null;
      boxes.forEach(x => x.classList.add("ok")); app.querySelector(".star").classList.add("ok");
      const d = new Date();
      const ult = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); // el día de aquí, no el de Greenwich
      // niv: el nivel al que la ha hecho; f: cuántas veces ha tocado lo que no era. Con eso se pinta «Lo que va sabiendo»
      st.hechas[clave(c, i)] = { n: veces(c, i) + 1, ult, seg: Math.round((Date.now() - t0) / 1000), niv: ctx.nivel, f: fallos }; save();
      gesto("bien");
      later(() => { if (voz.libre()) voz.say(BRAVO[Math.floor(Math.random() * BRAVO.length)]); }, 500);
      later(next, 2100);
    }
  };
  // Manda un solo contacto cada vez, pero uno que está quieto y sin nada cogido (la palma apoyada, el pulgar que sujeta el iPad,
  // el dedo de quien señala) no bloquea: el siguiente que llega le quita el sitio. No lo pierde el dedo que está arrastrando,
  // ni el que ha cogido algo (`down` devuelve true) mientras lo lleva, aunque se pare un par de segundos. El lápiz táctil gana siempre a la mano.
  svg.addEventListener("pointerdown", e => {
    const pen = e.pointerType === "pen", now = e.timeStamp;
    if (pen) penAt = now; else if (e.pointerType === "touch" && now - penAt < 800) return;
    if (over || Date.now() - t0 < (RAPIDO ? 0 : 500)) return; // medio segundo de gracia: el toque que abrió la tarea no contesta nada dentro
    if (active !== null) {
      if (!pen && (penOn || now - movedAt < 300 || (engaged && (now - downAt < 1200 || now - movedAt < 2500)))) return;
      if (ctx.on.cancel) ctx.on.cancel(); // lo que sujetaba el contacto quieto se suelta sin contar
      try { svg.releasePointerCapture(active); } catch (err) { /* ya no estaba */ }
    }
    active = e.pointerId; penOn = pen; downAt = now; movedAt = -1e9; anchor = dedo = [e.clientX, e.clientY]; tocado = Date.now();
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* puntero sin captura: sigue funcionando dentro del lienzo */ }
    arm(); engaged = !!(ctx.on.down && ctx.on.down(ctx.pt(e), e));
  });
  svg.addEventListener("pointermove", e => {
    if (e.pointerId !== active || over) return;
    // Solo cuenta como movimiento un desplazamiento de verdad: una palma apoyada tiembla, pero no se mueve
    if (Math.hypot(e.clientX - anchor[0], e.clientY - anchor[1]) > 10) { movedAt = e.timeStamp; anchor = [e.clientX, e.clientY]; }
    if (e.pointerType === "pen") penAt = e.timeStamp;
    dedo = [e.clientX, e.clientY]; tocado = Date.now();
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
  volver(app.querySelector(".atras"), () => libro(c));
  TAREAS[s.type](ctx, s);
  voz.say(ctx.first || s.say);
}

// «Ahora, los dos»: se deja el aparato y se hace el movimiento juntos
function mover(c, i, next) {
  const s = c.sheets[i], tu = s.move === "MANDAS TÚ";
  show(`<main class="juego pausa">
    <button class="atras esquina" aria-label="Volver al cuaderno">${FLECHA}${ARO}</button>
    <div class="move"><small>${tu ? "AHORA" : "AHORA, LOS DOS"}</small><strong>${s.move}</strong></div>
    <button class="ya" aria-label="Ya está"><svg viewBox="0 0 100 100"><path d="M18 50H80M56 24L82 50L56 76"/></svg></button>
  </main>`);
  voz.say(tu ? "Ahora mandas tú. Inventa un movimiento y lo hacemos." : `Ahora, los dos: ${s.move}.`);
  // La flecha tarda un momento en valer: así un toque de más al acabar la tarea no se salta el movimiento
  const ya = app.querySelector(".ya"); ya.disabled = true; later(() => { ya.disabled = false; }, 1500);
  ya.addEventListener("click", next);
  volver(app.querySelector(".atras"), () => libro(c));
}

// El final: del rato (sin tiempo de juego) o del día (se acabó el tiempo). n: las tareas hechas en la sentada.
function fin(c, n, porTiempo) {
  save();
  show(`<main class="juego final">
    ${amigo("bien grande")}<h1>${porTiempo ? "SE ACABÓ POR HOY" : "RATO TERMINADO"}</h1><div class="par${n > 8 ? " muchas" : ""}">${star(true).repeat(Math.min(n, 30))}</div>
    <button class="casa" aria-label="Volver">${ic("casa")}${ARO}</button>
  </main>`);
  voz.say(porTiempo ? "Se acabó el tiempo de hoy. ¡Muy bien! Mañana, más." : "Has terminado el rato. ¡Muy bien!");
  // La casita tarda un momento en valer (o hay que mantenerla pulsada): así un toque de más no encadena un rato con otro
  const casa = app.querySelector(".casa");
  if (st.volver !== "pulsado") { casa.classList.add("espera"); later(() => casa.classList.remove("espera"), 1500); }
  volver(casa, () => libro(c), 1500);
}

// Lo que va sabiendo, por materias: cuántas tareas de cada una ha hecho, a qué nivel y con cuántos tropiezos la última vez
const AREAS = [["letras", "Letras"], ["numeros", "Números"], ["cuentas", "Cuentas: más y menos, sumar y quitar"], ["logica", "Lógica: series, parejas, laberintos, el diferente"], ["atencion", "Atención y pulso: escuchar órdenes, seguir la clave, llevar el dedo"]];
const TIPO = { missing: "letras", lpath: "letras", name: "letras", inicial: "letras", count: "numeros", cifra: "numeros", numrow: "numeros", dots: "numeros", suma: "cuentas", more: "cuentas", series: "logica", memo: "logica", maze: "logica", paths: "atencion", colorkey: "atencion", listen: "atencion" };
const areaDe = s => s.type === "rows5" ? (s.de === "letra" ? "letras" : "logica") : s.type === "match" ? (s.de === "letra" ? "letras" : s.de === "cantidad" ? "numeros" : "logica") : TIPO[s.type];
function sabe() {
  return AREAS.map(([k, nom]) => {
    const hs = []; let total = 0;
    CUADERNOS.forEach(c => c.sheets.forEach((s, i) => { if (areaDe(s) !== k) return; total++; if (veces(c, i)) hs.push(hecha(c, i)); }));
    const niv = hs.length ? hs.reduce((t, h) => t + (h.niv >= 1 ? h.niv : Math.min(3, h.n)), 0) / hs.length : 0;
    const conF = hs.filter(h => h.f >= 0), f = conF.length ? conF.reduce((t, h) => t + h.f, 0) / conF.length : -1;
    const como = !hs.length ? "Sin empezar." : `${hs.length} de ${total} tareas hechas, por el nivel ${Math.max(1, Math.round(niv))}.${f < 0 ? "" : f <= 1 ? " Le sale casi sin fallos." : f <= 3 ? " Con algún tropiezo." : " Todavía le cuesta: hacedlo juntos."}`;
    return `<div class="sabe"><b>${nom}</b><span class="nivel"><i style="width:${Math.round(100 * niv / 3)}%"></i></span><small>${como}</small></div>`;
  }).join("");
}

// Para quien acompaña: cómo se usa, los ajustes y, de cada cuaderno, qué contarle y qué hay que hacer en cada tarea, con lo ya hecho.
// c: el cuaderno desde el que se abre, que sale desplegado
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
  const fila = (b, s, i) => { const h = hecha(b, i), n = veces(b, i); return `<tr><td>${i + 1}</td><td><b>${s.t}${/[?!…]$/.test(s.t) ? "" : "."}</b> ${s.you}</td><td>${n ? `Hecha${n > 1 ? ` ${n} veces` : ""}<br>${fecha(h.ult)} · ${tiempo(h.seg)}` : "Sin hacer"}<br>Ahora, nivel ${nivelDe(b, i)}</td></tr>`; };
  const opcion = (name, v, cur, txt) => `<label><input type="radio" name="${name}" value="${v}"${v === cur ? " checked" : ""}> ${txt}</label>`;
  show(`<main class="guia"><div class="col">
    <button class="volver">Volver</button>
    <p class="sobre">Poco a poco · para quien acompaña</p>
    <h1>Para ti</h1>
    <h2>Lo que va sabiendo</h2>
    ${sabe()}
    <p class="nota">Es una orientación sacada de lo que hace en la app (qué tareas, a qué nivel y con cuántos tropiezos la última vez), no una evaluación. El detalle de cada tarea está abajo, en cada cuaderno.</p>
    <h2>Cómo se usa</h2>
    <ul>
      <li><b>Seis cuadernos de ocho tareas.</b> El punto verde marca por dónde seguir, pero puede abrir el que quiera.</li>
      <li><b>Juega el tiempo que tú decidas:</b> ${st.tiempo ? `ahora, ${st.tiempo} minutos al día` : "ahora no hay límite"} (se cambia aquí abajo). Toca un rato y las tareas van saliendo una detrás de otra; al acabar un rato sigue solo con el siguiente. El tiempo solo cuenta mientras juega: si deja de tocar la pantalla 20 segundos, o durante «Ahora, los dos», el reloj se para. La raya de arriba es lo que le queda.</li>
      <li><b>Cuando se acaba el tiempo</b> no le corta: termina la tarea que tiene entre manos y entonces le dice que se acabó por hoy. Hasta mañana la portada descansa y no abre nada. Si quieres dejarle un poco más, se lo das aquí abajo.</li>
      <li><b>Ninguna tarea sale dos veces igual.</b> Cada vez que la abre cambian la figura, las palabras, los números, los dibujos y el sitio de las respuestas: no se la puede aprender de memoria.</li>
      <li><b>Sube de nivel sola.</b> La primera vez, nivel 1; al repetirla, nivel 2; desde la cuarta vez, nivel 3. Si se le hace cuesta arriba o se le queda fácil, fija tú el nivel aquí abajo.</li>
      <li><b>Siéntate a su lado.</b> En su pantalla no hay nada escrito para ti; lo que hay que hacer en cada tarea está en la lista de cada cuaderno.</li>
      <li><b>La oreja</b> repite en voz alta qué hay que hacer. Si no se oye, sube el volumen y quita el modo silencio (la campana del centro de control).</li>
      <li><b>Tres casillas y una estrella:</b> se marcan solas según avanza.</li>
      <li><b>Cuando acierta y cuando no:</b> al acertar sale una marca verde donde tiene el dedo, se marca una casilla y su compañero se alegra (el casco se le pone verde); al terminar la tarea, la voz le dice «¡muy bien!». Si toca lo que no es, eso se sacude, el compañero se pone triste y cambia de color, y la voz le anima a probar otra vez. No se borra ni se pierde nada: simplemente no avanza.</li>
      <li><b>«Ahora, los dos»</b> sale cada ${st.rato} tareas: dejad el iPad en la mesa y hacedlo juntos, tú de ejemplo. Si pone «Mandas tú», él inventa el movimiento y tú obedeces.</li>
      <li><b>La flecha de arriba a la izquierda</b> vuelve atrás con un toque: de una tarea o de «Ahora, los dos», al cuaderno; del cuaderno, a la portada. La tarea que deja a medias no cuenta como hecha. Si se dedica a salirse de las tareas, cambia aquí abajo la flecha para que haya que mantenerla pulsada.</li>
      <li><b>Para que no se salga de la app:</b> activa Acceso guiado en Ajustes › Accesibilidad y ponle un código. Con la app abierta, pulsa tres veces seguidas el botón superior (o el de inicio) y toca Iniciar. Para salir, pulsa otras tres veces, escribe el código y toca Terminar.</li>
      <li><b>Sin internet:</b> ${sinRed}</li>
      <li><b>El dedo no sustituye al lápiz.</b> Las hojas de papel siguen haciendo falta para la fuerza de la mano. Aquí, si tenéis un lápiz táctil, probad también con él.</li>
    </ul>
    <h2>Ajustes</h2>
    ${voz.ok && !voz.mudo ? `<label class="conmuta"><input type="checkbox" id="voz"${st.voz ? " checked" : ""}> Que la app diga en voz alta qué hay que hacer</label>` : `<p class="nota">Este navegador no tiene voz: léele tú el título de cada tarea.</p>`}
    <fieldset class="opc" id="tiempo"><legend>Tiempo de juego al día</legend>${[5, 10, 15, 20].map(v => opcion("tiempo", v, st.tiempo, `${v} min`)).join("")}${opcion("tiempo", 0, st.tiempo, "Sin límite")}</fieldset>
    ${st.tiempo ? `<p class="hoy">Hoy ha jugado ${tiempo(usoHoy().seg)} de ${st.tiempo + usoHoy().extra} min.${agotado() ? " Se acabó por hoy." : ""}</p>
    <div class="comp"><button class="boton" id="mas5">Dejarle 5 minutos más hoy</button>${usoHoy().seg || usoHoy().extra ? `<button class="boton" id="cero">Empezar el día de cero</button>` : ""}</div>` : `<p class="hoy">Sin límite, cada rato se acaba solo al terminar sus tareas.</p>`}
    <fieldset class="opc" id="rato"><legend>Tareas seguidas antes de «Ahora, los dos»</legend>${[2, 3, 4].map(v => opcion("rato", v, st.rato, v)).join("")}</fieldset>
    <fieldset class="opc" id="nivel"><legend>Nivel</legend>${opcion("nivel", 0, st.nivel, "Sube solo")}${[1, 2, 3].map(v => opcion("nivel", v, st.nivel, `Siempre el ${v}`)).join("")}</fieldset>
    <fieldset class="opc" id="volver"><legend>La flecha de volver</legend>${opcion("volver", "toque", st.volver, "Con un toque")}${opcion("volver", "pulsado", st.volver, "Manteniéndola pulsada")}</fieldset>
    <div class="opc"><p class="leg">Su compañero</p>
      <p>El compañero y el color los elige él: en la portada, tocando al compañero de arriba. Hay seis, dibujados para esta app. No pueden ser personajes de la tele: esos dibujos y sus nombres tienen dueño. Lo que sí podéis es poner una foto vuestra (su muñeco o su peluche favorito, o él mismo), que saldrá como uno más para elegir. La foto se queda en este aparato: no se sube a ningún sitio.</p>
      <div class="comp">${amigo("", foto ? "foto" : st.avatar)}<label class="boton">${foto ? "Cambiar la foto" : "Poner una foto"}<input type="file" accept="image/*" id="foto" hidden></label>${foto ? `<button class="boton" id="sinfoto">Quitar la foto</button>` : ""}</div></div>
    <h2>Los cuadernos</h2>
    ${CUADERNOS.map(b => `<details${b === c ? " open" : ""}><summary>${b.n} · ${b.name} <small>${b.sheets.filter((_, i) => hecha(b, i)).length} de ${b.sheets.length} hechas</small></summary>
      <h3>Para contarle</h3><ul>${b.facts.map(f => `<li>${f}</li>`).join("")}</ul>
      <h3>Qué hay que hacer en cada tarea</h3><table class="log"><tr><th>N.º</th><th>Tarea</th><th>Cómo va</th></tr>${b.sheets.map((s, i) => fila(b, s, i)).join("")}</table></details>`).join("")}
    <p class="nota">Lo apuntado se guarda solo en este aparato.<span id="version"></span></p>
    <button class="borrar">Borrar lo apuntado</button>
  </div></main>`);
  app.querySelector(".volver").addEventListener("click", () => c ? libro(c) : home());
  // Qué versión hay guardada: es el final del nombre de su caja (lo pone sw.js)
  if (window.caches) caches.keys().then(ks => { const k = ks.find(k => k.startsWith("poco-a-poco-")), v = $("version"); if (k && v) v.textContent = ` Versión ${k.slice(12)}.`; }).catch(() => {});
  const v = $("voz"); if (v) v.addEventListener("change", () => { st.voz = v.checked; save(); });
  // Al cambiar un ajuste se vuelve a pintar la guía (los niveles de las listas cambian) sin moverla de sitio
  const repinta = () => { const y = app.querySelector(".guia").scrollTop; save(); guia(c); app.querySelector(".guia").scrollTop = y; };
  $("rato").addEventListener("change", e => { st.rato = +e.target.value; repinta(); });
  $("nivel").addEventListener("change", e => { st.nivel = +e.target.value; repinta(); });
  $("volver").addEventListener("change", e => { st.volver = e.target.value; repinta(); });
  $("tiempo").addEventListener("change", e => { st.tiempo = +e.target.value; repinta(); });
  const mas = $("mas5"); if (mas) mas.addEventListener("click", () => { usoHoy().extra += 5; repinta(); });
  const cero = $("cero"); if (cero) cero.addEventListener("click", () => { st.uso = {}; repinta(); });
  // La foto del compañero: se recorta en cuadrado, se hace pequeña y se guarda en el aparato
  $("foto").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const z = 240, cv = document.createElement("canvas"), k = Math.max(z / img.width, z / img.height), w = img.width * k, h = img.height * k;
      cv.width = cv.height = z; cv.getContext("2d").drawImage(img, (z - w) / 2, (z - h) / 2, w, h);
      URL.revokeObjectURL(url);
      try { const d = cv.toDataURL("image/jpeg", .82); localStorage.setItem(KEY + "-foto", d); foto = d; st.avatar = "foto"; } catch (err) { /* sin sitio para guardarla: se queda el que había */ }
      repinta();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  });
  const sf = $("sinfoto"); if (sf) sf.addEventListener("click", () => { foto = null; if (st.avatar === "foto") st.avatar = "perro"; try { localStorage.removeItem(KEY + "-foto"); } catch (err) { /* ya no estaba */ } repinta(); });
  const b = app.querySelector(".borrar"); let seguro = false;
  b.addEventListener("click", () => {
    if (!seguro) { seguro = true; b.textContent = "¿Seguro? Toca otra vez para borrarlo"; later(() => { seguro = false; b.textContent = "Borrar lo apuntado"; }, 4000); return; }
    st.hechas = {}; st.ult = {}; save(); guia(c);
  });
}

// ---------- Arranque ----------
document.addEventListener("touchstart", () => {}, { passive: true }); // sin esto, iOS no pinta el :active de los botones
const jugando = e => e.target.closest && e.target.closest(".juego");
document.addEventListener("gesturestart", e => { if (jugando(e)) e.preventDefault(); }); // el pellizco no amplía las pantallas del niño
document.addEventListener("contextmenu", e => { if (jugando(e)) e.preventDefault(); });
// Sin conexión solo funciona desde una dirección https (o con ?sw, para probarlo en el ordenador).
// Cada vez que la app vuelve a primer plano pregunta si hay versión nueva; cuando ya está guardada, se recarga sola en la portada.
if ("serviceWorker" in navigator && (location.protocol === "https:" || Q.has("sw"))) {
  const sw = navigator.serviceWorker;
  let servida = !!sw.controller; // ¿esta página ya venía de una versión guardada?
  sw.addEventListener("controllerchange", () => { if (!servida) { servida = true; return; } nueva = true; alDia(); });
  sw.register("sw.js").catch(() => {});
  // register() devuelve el registro que haya (o lo crea, si la primera instalación falló) y update() pregunta por la versión nueva
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { sw.register("sw.js").then(reg => reg.update()).catch(() => {}); alDia(); } });
}
if (PRUEBA) window.pap = { st, ctx: () => actual, home, abre: (id, i, opt = {}) => { const c = CUADERNOS.find(c => c.id === id); tarea(c, i, () => { if (!opt.queda) libro(c); }, opt); } };
home();
})();
