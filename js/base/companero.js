// App «Poco a poco». Los colores y el compañero que elige el niño.
"use strict";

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
  // Los dibujos llevan su color (COLOR, en datos/cosas.js); con el color «tinta» se quedan en blanco y negro, como en papel
  Object.keys(ICONS).forEach(k => { const d = $("i-" + k); if (!d) return; if (COLOR[k] && st.tema !== "tinta") d.setAttribute("fill", COLOR[k]); else d.removeAttribute("fill"); });
}
// El filtro que convierte un dibujo en su sombra, tenga el color que tenga
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="f-sombra" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .15  0 0 0 0 .16  0 0 0 0 .23  0 0 0 1 0"/></filter></svg>`);
pintaTema();

// El compañero que mira cómo va. Son dibujos hechos para esta app (no son personajes de la tele): seis para elegir, todos con casco
// de astronauta, o una foto que la familia pone en «Para ti». Tres caras: la de siempre, contento (bien) y triste (ups).
// De cada uno: lo que va detrás de la cabeza (orejas, antenas), la cabeza y lo que va delante (hocico, bigotes, nariz).
const CABEZA = "M28 46C28 30 38 22 50 22C62 22 72 30 72 46V56C72 70 63 78 50 78C37 78 28 70 28 56Z", NARIZ = `<ellipse cx="50" cy="57.5" rx="5" ry="3.6" fill="${INK}" stroke="none"/>`;
// La melena del león: diez ondas alrededor de la cabeza
const MELENA = Array.from({ length: 11 }, (_, k) => { const a = (36 * k - 108) * Math.PI / 180, x = (50 + 36 * Math.cos(a)).toFixed(1), y = (50 + 36 * Math.sin(a)).toFixed(1); return k ? `A12.3 12.3 0 0 1 ${x} ${y}` : `M${x} ${y}`; }).join("") + "Z";
const AVATARES = {
  leon: ["León", `<path class="melena" d="${MELENA}"/><circle cx="35" cy="27" r="7"/><circle cx="65" cy="27" r="7"/>`, CABEZA, `<path d="M46 55.5H54L50 60Z" fill="${INK}"/><path d="M36 60H36.1M33.5 65H33.6M64 60H64.1M66.5 65H66.6"/>`],
  perro: ["Perro", `<path d="M29 40C19 37 14 47 16 58C18 66 25 66 28 59ZM71 40C81 37 86 47 84 58C82 66 75 66 72 59Z"/>`, CABEZA, NARIZ],
  gato: ["Gato", `<path d="M31 36L29 13L47 25ZM69 36L71 13L53 25Z"/>`, CABEZA, `<path d="M46.5 55.5H53.5L50 59.5Z" fill="${INK}"/><path d="M27 57H13M27 62L14 67M73 57H87M73 62L86 67"/>`],
  oso: ["Oso", `<circle cx="33" cy="26" r="10"/><circle cx="67" cy="26" r="10"/>`, CABEZA, `<ellipse cx="50" cy="63" rx="13" ry="10" fill="#fff"/>${NARIZ}`],
  conejo: ["Conejo", `<ellipse cx="40" cy="19" rx="6.5" ry="13.5"/><ellipse cx="60" cy="19" rx="6.5" ry="13.5"/>`, "M29 50C29 36 38 28 50 28C62 28 71 36 71 50V57C71 70 62 78 50 78C38 78 29 70 29 57Z", `<path d="M47 56H53L50 59.5Z" fill="${INK}"/>`],
  robot: ["Robot", `<path d="M50 28V16M17 46H24V60H17ZM76 46H83V60H76Z"/><circle cx="50" cy="13" r="3.6"/>`, "M31 28H69A7 7 0 0 1 76 35V69A7 7 0 0 1 69 76H31A7 7 0 0 1 24 69V35A7 7 0 0 1 31 28Z", ""],
  marciano: ["Marciano", `<path d="M40 25L33 11M60 25L67 11"/><circle cx="32" cy="9" r="3.6"/><circle cx="68" cy="9" r="3.6"/>`, "M24 44C24 30 35 22 50 22C65 22 76 30 76 44C76 62 62 79 50 79C38 79 24 62 24 44Z", ""]
};
if (!(st.avatar === "foto" && foto) && !AVATARES[st.avatar]) st.avatar = "leon";
const OJOS = `<circle class="ojo" cx="40" cy="47" r="3.3" fill="${INK}" stroke="none"/><circle class="ojo" cx="60" cy="47" r="3.3" fill="${INK}" stroke="none"/>`;
// La cara de un compañero, sin el casco: la usan el compañero de las pantallas y el protagonista de los cuentos
const caraDe = cual => {
  const [, atras, cabeza, delante] = AVATARES[cual] || AVATARES.leon;
  return `<g class="piel">${atras}<path d="${cabeza}"/></g>${delante}
  <g class="c-normal">${OJOS}<path d="M43.5 65.5Q50 71 56.5 65.5"/></g>
  <g class="c-bien"><path d="M35.5 49Q40 42.5 44.5 49M55.5 49Q60 42.5 64.5 49"/><path d="M41.5 64Q50 76 58.5 64Z" fill="#fff"/></g>
  <g class="c-ups">${OJOS}<path d="M34 42.5L44 39M66 42.5L56 39M43.5 70Q50 64 56.5 70"/></g>`;
};
// cual: qué compañero se pinta (si no se dice, el elegido)
const amigo = (cls = "", cual = st.avatar) => cual === "foto" && foto ? `<img class="amigo foto ${cls}" src="${foto}" alt="">`
  : `<svg class="amigo ic ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle class="casco" cx="50" cy="50" r="46"/>${caraDe(cual)}</svg>`;
// El compañero tiene vida: de vez en cuando mira a los lados, ladea la cabeza o da un saltito. Poco y solo cuando no molesta
// (puede() dice cuándo): lo que se mueve mientras el niño trabaja le distrae más de lo que le anima.
function daVida(nodo, puede = () => true) {
  const otra = () => later(() => {
    if (nodo.isConnected && puede() && !nodo.classList.contains("bien") && !nodo.classList.contains("ups")) { const g = ["mira", "ladea", "hola"][Math.floor(Math.random() * 3)]; nodo.classList.add(g); later(() => nodo.classList.remove(g), 1400); }
    otra();
  }, 4500 + Math.random() * 5000);
  otra();
}
const BRAVO = ["¡Muy bien!", "¡Genial!", "¡Lo has conseguido!", "¡Estupendo!", "¡Bien hecho!"], CASI = ["Esa no. Prueba otra.", "Casi. Mira otra vez.", "Prueba otra vez."];
const FLECHA = `<svg viewBox="0 0 100 100"><path d="M82 50H20M44 24L18 50L44 76"/></svg>`;
// El dibujo de una clase: uno de ICONS o, si es una letra o una cifra, escrita con trazos.js (se pinta después, con pintaSellos)
const sello = c => ICONS[c.icon] ? ic(c.icon, "sello") : `<svg class="ic sello glifo" viewBox="0 0 100 100" data-g="${c.icon}"></svg>`;
const pintaSellos = () => app.querySelectorAll(".glifo").forEach(v => { const g = v.dataset.g; glyph(v, isNaN(g) ? g : +g, 50, 14, 72, 9); });
// El engranaje de «Para ti»: solo se abre manteniéndolo pulsado, porque es cosa de quien acompaña
const TUERCA = `<button class="parati" aria-label="Para quien acompaña: mantén pulsado">${ic("engranaje")}<svg class="aro" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg></button>`;
