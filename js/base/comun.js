// App «Poco a poco». Piezas que usan todas las pantallas: esperas, cambio de pantalla, botones de volver y de mantener pulsado.
"use strict";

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
const star = ok => ic("premio", "st" + (ok ? " ok" : "")); // «premio» es la estrella de lo hecho: sin color propio, se rellena al conseguirla
const ARO = `<svg class="aro" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg>`;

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
