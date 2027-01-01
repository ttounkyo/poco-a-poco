// Motor de la colección «Poco a poco»: hojas tranquilas, en blanco y negro, con el mismo marco siempre.
// Un cuaderno es una lista de hojas { type, t, move, you, ...lo que pida ese tipo } y se monta con build().
// Necesita trazos.js (letras y cifras) y poco-a-poco.css.
const INK = "#26283b", GREY = "#9aa0b4", GREEN = "#3fa66b", SOFT = "#eff0f4";
const $ = id => document.getElementById(id);

// ---------- Dibujos ----------
// De línea y sin relleno, para que se puedan colorear. Todos en una caja de 100 × 100.
const ICONS = {
  sol: `<circle cx="50" cy="50" r="20"/><path d="M79 50H91M70.5 70.5L79 79M50 79V91M29.5 70.5L21 79M21 50H9M29.5 29.5L21 21M50 21V9M70.5 29.5L79 21"/>`,
  luna: `<path d="M60 15A36 36 0 1 0 85 60A28 28 0 0 1 60 15Z"/>`,
  medialuna: `<path d="M40 14A36 36 0 0 1 40 86Z"/>`,
  lunallena: `<circle cx="50" cy="50" r="36"/><circle cx="37" cy="40" r="8"/><circle cx="62" cy="60" r="10"/><circle cx="60" cy="31" r="4.5"/>`,
  estrella: `<polygon points="50,11 60,39.2 89.9,40 66.2,58.2 74.7,87 50,70 25.3,87 33.8,58.2 10.1,40 40,39.2"/>`,
  nube: `<path d="M24 72H74A17 17 0 0 0 76 38A23 23 0 0 0 34 34A19 19 0 0 0 24 72Z"/>`,
  tierra: `<circle cx="50" cy="50" r="36"/><path d="M17 36C26 34 30 42 38 40C46 38 42 28 50 24C54 22 56 16 54 14.3M85 42C78 44 74 40 68 44C62 48 66 56 72 58C78 60 80 66 82 66.5M34 82C40 76 52 78 60 74C64 72 68 76 70 79.9"/>`,
  saturno: `<g transform="rotate(-18 50 50)"><ellipse cx="50" cy="50" rx="45" ry="12"/><circle cx="50" cy="50" r="25" fill="#fff"/><path d="M5 50A45 12 0 0 0 95 50"/></g>`,
  jupiter: `<circle cx="50" cy="50" r="36"/><path d="M18 36C36 42 64 42 82 36M14 52C36 58 64 58 86 52"/><ellipse cx="60" cy="67" rx="9" ry="4.5"/>`,
  cohete: `<path d="M50 8C36 22 32 46 34 70H66C68 46 64 22 50 8ZM34 54L20 78H34.5M66 54L80 78H65.5M42 70C40 82 50 84 50 94C50 84 60 82 58 70"/><circle cx="50" cy="38" r="7"/>`,
  astronauta: `<circle cx="50" cy="36" r="25"/><path d="M38 27H62A7 7 0 0 1 69 34V38A10 10 0 0 1 59 48H41A10 10 0 0 1 31 38V34A7 7 0 0 1 38 27ZM26 94V81A16 16 0 0 1 42 65V59.7M58 59.7V65A16 16 0 0 1 74 81V94M43 76H57V87H43Z"/>`,
  cometa: `<polygon points="68,14 72.4,25.9 85.1,26.4 75.1,34.3 78.6,46.6 68,39.5 57.4,46.6 60.9,34.3 50.9,26.4 63.6,25.9"/><path d="M52 48L18 82M60 54L34 86M46 40L16 62"/>`,
  ovni: `<path d="M34 46A16 18 0 0 1 66 46"/><ellipse cx="50" cy="56" rx="40" ry="12"/><circle cx="30" cy="57" r="3"/><circle cx="50" cy="60" r="3"/><circle cx="70" cy="57" r="3"/>`,
  flor: `<circle cx="50" cy="36" r="9"/><circle cx="68" cy="36" r="9"/><circle cx="59" cy="51.6" r="9"/><circle cx="41" cy="51.6" r="9"/><circle cx="32" cy="36" r="9"/><circle cx="41" cy="20.4" r="9"/><circle cx="59" cy="20.4" r="9"/><path d="M50 53V94M50 82C60 72 70 76 72 80C64 86 56 86 50 82"/>`,
  casa: `<path d="M22 50V88H78V50M12 52L50 16L88 52M43 88V66H57V88"/>`,
  arbol: `<circle cx="50" cy="40" r="26"/><path d="M45 65.5V92M55 65.5V92M36 92H64"/>`,
  cama: `<path d="M12 78V36M12 62H88V78M88 62V54A8 8 0 0 0 80 46H44V62"/><rect x="18" y="46" width="20" height="12" rx="4"/>`,
  // Cosas de casa y animales: para contar, hacer cuentas y jugar con las letras
  manzana: `<path d="M50 33C41 24 20 27 20 53C20 75 35 90 50 85C65 90 80 75 80 53C80 27 59 24 50 33ZM50 33C50 24 53 17 59 12"/><path d="M60 23C66 15 76 15 80 20C74 27 65 28 60 23Z"/>`,
  pelota: `<circle cx="50" cy="50" r="36"/><path d="M14 50H86M50 14V86M24.5 24.5C38 38 38 62 24.5 75.5M75.5 24.5C62 38 62 62 75.5 75.5"/>`,
  pez: `<path d="M10 50C24 28 54 26 70 50C54 74 24 72 10 50ZM70 50L90 32V68Z"/><circle cx="28" cy="46" r="3"/><path d="M44 38C48 46 48 54 44 62"/>`,
  coche: `<path d="M21 66H12V52A6 6 0 0 1 18 46H26L34 30H62L74 46H82A6 6 0 0 1 88 52V66H79M39 66H61M28 46H72"/><circle cx="30" cy="66" r="9"/><circle cx="70" cy="66" r="9"/>`,
  barco: `<path d="M10 62H90L78 84H22ZM50 62V12M50 16L80 54H50M50 24L26 54H50"/>`,
  globo: `<path d="M50 10C32 10 22 24 22 40C22 58 40 70 50 72C60 70 78 58 78 40C78 24 68 10 50 10ZM45 72H55L53 79H47ZM50 79C42 84 58 89 50 95"/>`,
  gato: `<path d="M24 44L20 14L42 28C47 26 53 26 58 28L80 14L76 44C82 58 78 74 64 82C56 86 44 86 36 82C22 74 18 58 24 44Z"/><circle cx="39" cy="52" r="3"/><circle cx="61" cy="52" r="3"/><path d="M46 63L50 67L54 63M50 67V72"/>`,
  pato: `<circle cx="64" cy="30" r="15"/><path d="M78 25L92 31L78 36"/><circle cx="68" cy="27" r="2"/><path d="M54 41C50 50 40 52 30 50C22 48 14 42 10 44C8 60 20 84 48 84C72 84 86 70 82 54C80 48 76 44 72 43"/>`,
  oso: `<circle cx="27" cy="29" r="11"/><circle cx="73" cy="29" r="11"/><circle cx="50" cy="55" r="31" fill="#fff"/><circle cx="39" cy="48" r="3"/><circle cx="61" cy="48" r="3"/><ellipse cx="50" cy="65" rx="11" ry="8"/><path d="M46 62H54L50 66Z"/>`,
  mesa: `<path d="M10 34H90V44H10ZM20 44V88M80 44V88M20 62H80"/>`,
  seta: `<path d="M10 54C10 30 28 14 50 14C72 14 90 30 90 54ZM40 54V80A10 8 0 0 0 60 80V54"/><circle cx="34" cy="38" r="5"/><circle cx="58" cy="30" r="6"/><circle cx="72" cy="44" r="4"/>`,
  leon: `<path d="M39.5 19.7A11.6 11.6 0 0 1 60.5 19.7A11.6 11.6 0 0 1 77.5 32A11.6 11.6 0 0 1 84 52A11.6 11.6 0 0 1 77.5 72A11.6 11.6 0 0 1 60.5 84.3A11.6 11.6 0 0 1 39.5 84.3A11.6 11.6 0 0 1 22.5 72A11.6 11.6 0 0 1 16 52A11.6 11.6 0 0 1 22.5 32A11.6 11.6 0 0 1 39.5 19.7Z"/><circle cx="50" cy="52" r="20"/><circle cx="43" cy="48" r="2.6"/><circle cx="57" cy="48" r="2.6"/><path d="M46.5 55H53.5L50 59ZM50 59V62M44 63Q47 66 50 62Q53 66 56 63"/>`,
  dado: `<rect x="16" y="16" width="68" height="68" rx="12"/><circle cx="34" cy="34" r="4.5"/><circle cx="66" cy="34" r="4.5"/><circle cx="50" cy="50" r="4.5"/><circle cx="34" cy="66" r="4.5"/><circle cx="66" cy="66" r="4.5"/>`,
  // Transportes
  avion: `<path d="M14 62C6 62 6 48 16 48H68C82 48 92 54 92 58C92 62 86 62 82 62Z"/><path d="M20 48L12 28H24L36 48M46 60L36 82H48L64 60M52 55H52.1M62 55H62.1M72 55H72.1"/>`,
  tren: `<path d="M14 70V42H46V24H80V70ZM22 42V28H34V42M54 34H70V48H54ZM80 62H90M8 70H86"/><circle cx="30" cy="76" r="8" fill="#fff"/><circle cx="64" cy="76" r="8" fill="#fff"/>`,
  bici: `<circle cx="24" cy="66" r="16"/><circle cx="76" cy="66" r="16"/><path d="M24 66L42 38H64L76 66M42 38L52 66H24M36 30H46M58 28H70L64 38"/>`,
  autobus: `<rect x="8" y="26" width="84" height="46" rx="8"/><path d="M8 50H92M29 26V50M50 26V50M71 26V50"/><circle cx="28" cy="74" r="8" fill="#fff"/><circle cx="72" cy="74" r="8" fill="#fff"/>`,
  camion: `<path d="M8 28H58V68H8ZM58 42H76L90 56V68H58M66 48H74L80 56H66Z"/><circle cx="24" cy="72" r="8" fill="#fff"/><circle cx="74" cy="72" r="8" fill="#fff"/>`,
  helicoptero: `<path d="M22 56C22 44 32 38 44 38C58 38 68 46 68 56C68 66 58 72 44 72C32 72 22 68 22 56ZM66 50L92 46M92 38V54M12 26H76M44 26V38M30 72V82M56 72V82M22 82H64M48 46H58V56H48Z"/>`,
  // Más animales
  perro: `<path d="M30 30C19 27 12 38 16 54C18 62 26 62 30 55ZM70 30C81 27 88 38 84 54C82 62 74 62 70 55Z"/><path d="M30 42C30 27 39 20 50 20C61 20 70 27 70 42V58C70 72 62 82 50 82C38 82 30 72 30 58Z"/><circle cx="42" cy="46" r="3"/><circle cx="58" cy="46" r="3"/><ellipse cx="50" cy="60" rx="6" ry="4.4"/><path d="M50 64.4V69M43 70Q46.5 74 50 69Q53.5 74 57 70"/>`,
  conejo: `<ellipse cx="39" cy="26" rx="8" ry="19"/><ellipse cx="61" cy="26" rx="8" ry="19"/><circle cx="50" cy="62" r="26" fill="#fff"/><circle cx="41" cy="56" r="3"/><circle cx="59" cy="56" r="3"/><path d="M47 65H53L50 68.5ZM50 68.5V72M44 73Q47 76 50 72Q53 76 56 73"/>`,
  pajaro: `<path d="M22 56C22 40 36 30 52 30C68 30 80 42 80 56C80 70 68 80 52 80C36 80 22 72 22 56ZM80 50L94 55L80 61M36 58C44 48 58 50 62 60C54 70 42 68 36 58ZM23 62L8 58M24 68L10 74M46 80V90M58 80V90"/><circle cx="66" cy="46" r="3"/>`,
  rana: `<path d="M14 62C14 46 30 38 50 38C70 38 86 46 86 62C86 76 70 84 50 84C30 84 14 76 14 62Z"/><circle cx="32" cy="36" r="11" fill="#fff"/><circle cx="68" cy="36" r="11" fill="#fff"/><circle cx="32" cy="36" r="3"/><circle cx="68" cy="36" r="3"/><path d="M30 64Q50 78 70 64"/>`,
  mariposa: `<path d="M50 30V78M50 42C42 18 12 18 14 40C15 52 32 54 50 50C68 54 85 52 86 40C88 18 58 18 50 42M50 54C36 52 20 58 24 72C28 84 44 80 50 64C56 80 72 84 76 72C80 58 64 52 50 54M46 28L40 15M54 28L60 15"/>`,
  tortuga: `<path d="M18 64C18 44 34 30 52 30C70 30 84 44 84 64ZM84 58C92 53 97 60 93 66H84M30 64V76H40V64M62 64V76H72V64M18 62L8 67M40 46L52 38L64 46L60 60H44Z"/>`,
  // Formas
  circulo: `<circle cx="50" cy="50" r="36"/>`,
  cuadrado: `<rect x="16" y="16" width="68" height="68"/>`,
  triangulo: `<path d="M50 12L90 84H10Z"/>`,
  rectangulo: `<rect x="8" y="28" width="84" height="44"/>`,
  rombo: `<path d="M50 8L84 50L50 92L16 50Z"/>`,
  ovalo: `<ellipse cx="50" cy="50" rx="42" ry="26"/>`,
  corazon: `<path d="M50 84C20 62 10 46 10 32C10 20 20 12 30 12C40 12 46 18 50 26C54 18 60 12 70 12C80 12 90 20 90 32C90 46 80 62 50 84Z"/>`,
  // Para las vocales que no tenían dibujo
  iglu: `<path d="M10 78C10 46 28 28 50 28C72 28 90 46 90 78ZM40 78V64A10 10 0 0 1 60 64V78M18 52H82M30 36V52M50 28V52M70 36V52M12 66H40M60 66H88"/>`,
  uva: `<circle cx="34" cy="42" r="9.5"/><circle cx="50" cy="42" r="9.5"/><circle cx="66" cy="42" r="9.5"/><circle cx="42" cy="57" r="9.5"/><circle cx="58" cy="57" r="9.5"/><circle cx="50" cy="72" r="9.5"/><path d="M50 32V22C54 13 64 13 69 19"/>`,
  // Por dónde va o dónde vive cada cosa: por la tierra, por el agua o por el aire (el aire es la nube)
  camino: `<path d="M34 90L44 14M66 90L56 14M50 80V68M50 56V46M50 36V28"/>`,
  olas: `<path d="M8 36q10.5 -14 21 0t21 0t21 0t21 0M8 56q10.5 -14 21 0t21 0t21 0t21 0M8 76q10.5 -14 21 0t21 0t21 0t21 0"/>`,
  // Portadas de las clases y botones de la app
  premio: `<polygon points="50,11 60,39.2 89.9,40 66.2,58.2 74.7,87 50,70 25.3,87 33.8,58.2 10.1,40 40,39.2"/>`,
  mas: `<path d="M50 18V82M18 50H82"/>`,
  formas: `<circle cx="30" cy="32" r="18"/><rect x="56" y="14" width="32" height="32"/><path d="M50 56L84 88H16Z"/>`,
  laberinto: `<path d="M14 26V86H86V14H14M14 38H50M38 62H86M62 14V38M38 62V86"/>`,
  libro: `<path d="M50 28C40 20 24 20 12 24V78C24 74 40 74 50 82C60 74 76 74 88 78V24C76 20 60 20 50 28ZM50 28V82"/>`,
  puzle: `<path d="M13.8 28.3H36.3C40.1 28.3 39.5 24.5 37.9 23C34.7 18.6 37.9 13.8 42.8 13.8C47.6 13.8 50.8 18.6 47.6 23C46 24.5 45.4 28.3 49.2 28.3H71.8V50.8C71.8 54.6 75.5 54 77 52.4C81.4 49.2 86.2 52.4 86.2 57.3C86.2 62.1 81.4 65.3 77 62.1C75.5 60.5 71.8 59.9 71.8 63.7V86.3H49.2C45.4 86.3 46 82.5 47.6 81C50.8 76.6 47.6 71.8 42.8 71.8C37.9 71.8 34.7 76.6 37.9 81C39.5 82.5 40.1 86.3 36.3 86.3H13.8V63.7C13.8 59.9 17.5 60.5 19 62.1C23.4 65.3 28.2 62.1 28.2 57.3C28.2 52.4 23.4 49.2 19 52.4C17.5 54 13.8 54.6 13.8 50.8Z"/>`,
  engranaje: `<circle cx="50" cy="50" r="33" stroke-width="11" stroke-dasharray="13 12.92" stroke-linecap="butt"/><circle cx="50" cy="50" r="25"/><circle cx="50" cy="50" r="9"/>`,
  // Iconos del título: qué se hace en la hoja
  lapiz: `<path d="M18 82L24 62L66 20L80 34L38 76ZM24 62L38 76M57 29L71 43"/>`,
  rodear: `<circle cx="50" cy="50" r="33" stroke-dasharray="10 9"/><circle cx="50" cy="50" r="4" fill="${INK}" stroke="none"/>`,
  oreja: `<path d="M36 62C22 48 26 18 52 18C76 18 82 44 66 56C58 62 62 76 50 82C42 86 36 80 38 72M44 46C42 36 50 30 57 34C63 38 60 46 54 48"/>`,
  ojo: `<path d="M10 50C26 26 74 26 90 50C74 74 26 74 10 50Z"/><circle cx="50" cy="50" r="11"/>`
};
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 100 100">${v}</symbol>`).join("")}</svg>`);

// ---------- Piezas comunes ----------
let uid = 0;
const nid = () => `p${++uid}`;
const ic = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 100 100"><use href="#i-${name}"/></svg>`;
// Un dibujo dentro de otro svg; flip lo gira para que mire a la derecha
const use = (svg, name, x, y, size, flip) => el("use", { href: `#i-${name}`, x, y, width: size, height: size, ...(flip ? { transform: `translate(${2 * x + size} 0) scale(-1 1)` } : {}) }, svg);
// Letra o cifra en negro, más fina que en los modelos de color, centrada en cx
const glyph = (svg, k, cx, top, H, w = 8) => drawGlyph(svg, k, cx - widthOf(k, H) / 2, top, H, "plain", INK, { w });
// Un elemento centrado en (cx, cy): "sol" (dibujo), { i, s } (dibujo a escala), { i, n } (grupo de n dibujos), "L" (letra) o 3 (cifra)
function put(svg, it, cx, cy, size) {
  if (typeof it === "object") {
    if (!it.n) { const s = size * it.s; use(svg, it.i, cx - s / 2, cy - s / 2, s); return; }
    const per = it.n <= 3 ? it.n : Math.ceil(it.n / 2), rows = Math.ceil(it.n / per), c = size / 3;
    for (let k = 0; k < it.n; k++) {
      const r = Math.floor(k / per), inRow = r < rows - 1 ? per : it.n - per * (rows - 1), j = k - r * per;
      use(svg, it.i, cx + (j - (inRow - 1) / 2) * c - c * .45, cy + (r - (rows - 1) / 2) * c - c * .45, c * .9);
    }
  } else if (typeof it === "string" && it.length > 1) use(svg, it, cx - size / 2, cy - size / 2, size);
  else { const H = size * .85; glyph(svg, it, cx, cy - H / 2, H); }
}
// Cuadro con pauta para escribir una letra o una cifra
function writeBox(svg) {
  el("rect", { x: .5, y: .5, width: 33, height: 37, rx: 3, fill: "#fff", stroke: GREY, "stroke-width": .5 }, svg);
  guides(svg, 6, 26, 3, 31, INK);
}
// Palabra con un hueco gris donde falta una letra
function gapWord(svg, w, at, H) {
  const pad = 4, top = 7, g = wordGap(H);
  let x = pad;
  const xs = [...w].map(ch => { const x0 = x; x += widthOf(ch, H) + g; return x0; });
  const vw = x - g + pad, vh = H + 14;
  svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`); svg.style.width = vw + "mm"; svg.style.height = vh + "mm";
  el("rect", { x: xs[at] - 2.5, y: top - 3.5, width: widthOf(w[at], H) + 5, height: H + 7, rx: 2.5, fill: SOFT, stroke: GREY, "stroke-width": .4 }, svg);
  guides(svg, top, H, 1, vw - 1, INK);
  [...w].forEach((ch, i) => { if (i !== at) drawGlyph(svg, ch, xs[i], top, H, "plain", INK, { w: 8 }); });
}
// Tres filas numeradas, cada una con su tira de dibujo
const rows3 = (id, n, viewBox, cls = "strip ic") => `<div class="rows3">${Array.from({ length: n }, (_, r) => `<div class="row one"><span class="chip">${r + 1}</span><svg class="${cls}" id="${id}-${r}" viewBox="${viewBox}"></svg></div>`).join("")}</div>`;
const dash = (svg, x, y1, y2) => el("line", { x1: x, x2: x, y1, y2, stroke: "#c8cbd8", "stroke-width": .35, "stroke-dasharray": "1.5 1.5" }, svg);

// ---------- Tipos de hoja ----------
// Cada uno devuelve { tool, body, draw }: el icono del título, el HTML del centro de la hoja y lo que se dibuja después.
const TASKS = {
  // Unir puntos en orden. pts en milímetros dentro de una caja de 184 × h; c: centro del que se alejan los números;
  // inv: puntos cuyo número va hacia dentro (el hueco de la luna); lab: { punto: [dx, dy] } para colocar un número a mano;
  // pre: lo que ya viene dibujado, en línea fina
  dots(o) {
    const id = nid();
    return { tool: "lapiz", body: `<svg id="${id}" class="art" viewBox="0 0 184 ${o.h}">${o.pre ? `<g fill="none" stroke="${INK}" stroke-width=".7">${o.pre}</g>` : ""}</svg>`,
      draw() {
        const svg = $(id), [cx, cy] = o.c, H = 8;
        o.pts.forEach(([x, y], i) => {
          const d = Math.hypot(x - cx, y - cy) || 1, k = (o.inv || []).includes(i + 1) ? -1 : 1, ux = k * (x - cx) / d, uy = k * (y - cy) / d;
          const [lx, ly] = (o.lab && o.lab[i + 1]) || [ux * 10.5, uy * 10.5];
          el("circle", { cx: x, cy: y, r: i ? 1.5 : 2.6, fill: i ? INK : GREEN }, svg);
          glyph(svg, i + 1, x + lx, y + ly - H / 2, H, 11);
        });
      } };
  },
  // Tres palabras con su dibujo y un hueco: items [[dibujo, palabra, qué letra falta (0 = la primera)]]
  missing(o) {
    const id = nid();
    return { tool: "lapiz", body: `<div class="rows3">${o.items.map(([i], r) => `<div class="row word"><span class="chip">${r + 1}</span>${ic(i, "pic")}<svg id="${id}-${r}"></svg></div>`).join("")}</div>`,
      draw() { o.items.forEach(([, w, at = 0], r) => gapWord($(`${id}-${r}`), w, at, o.H || 26)); } };
  },
  // Tres caminos para repasar de un dibujo a otro: rows [[desde, hasta, forma]]
  paths(o) {
    const id = nid(), D = { recto: "M36 18H130", olas: "M36 18q11.75 -18 23.5 0t23.5 0t23.5 0t23.5 0", picos: "M36 28L51.7 8L67.3 28L83 8L98.7 28L114.3 8L130 28", montes: "M36 28" + "c0 -27 23.5 -27 23.5 0".repeat(4) };
    return { tool: "lapiz", body: rows3(id, o.rows.length, "0 0 166 36"),
      draw() { o.rows.forEach(([from, to, kind], r) => { const svg = $(`${id}-${r}`); use(svg, from, 4, 6, 24); tracePath(svg, D[kind], { r: 2.1, tip: 1.4, ac: INK }); use(svg, to, 138, 6, 24); }); } };
  },
  // Un dibujo y su palabra: arriba se repasa, abajo se escribe con los puntos de inicio
  name(o) {
    const id = nid();
    return { tool: "lapiz", body: `${ic(o.icon, "big")}<svg id="${id}" class="art" viewBox="0 0 184 94"></svg>`,
      draw() {
        const svg = $(id), H = Math.min(28, 164 * 100 / wordWidth(o.word, 100)), x = (184 - wordWidth(o.word, H)) / 2;
        [8, 56].forEach((top, k) => { guides(svg, top, H, 4, 180, INK); drawWord(svg, o.word, x, top, H, k ? "dot" : "trace", INK, { ac: INK }); });
      } };
  },
  // Contar y escribir: items [[dibujo, cuántos]] (hasta 5 por fila)
  count(o) {
    const id = nid();
    return { tool: "lapiz", body: `<div class="rows3">${o.items.map((_, r) => `<div class="row count"><span class="chip">${r + 1}</span><svg class="strip ic" id="${id}-${r}" viewBox="0 0 126 30"></svg><svg class="wbox" id="${id}-w${r}" viewBox="0 0 34 38"></svg></div>`).join("")}</div>`,
      draw() { o.items.forEach(([icon, n], r) => { for (let i = 0; i < n; i++) use($(`${id}-${r}`), icon, 2 + i * 24.5, 4, 22); writeBox($(`${id}-w${r}`)); }); } };
  },
  // Camino de letras en una cuadrícula de 5 × 6: solo las casillas de path llevan la letra; el resto, letras de others
  lpath(o) {
    const id = nid();
    return { tool: "ojo", body: `<svg id="${id}" class="art ic" viewBox="0 0 184 162"></svg>`,
      draw() {
        const svg = $(id), C = 26, x0 = 27, y0 = 3, rand = rng(o.seed), on = new Set(o.path.map(p => p.join()));
        for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
          el("rect", { x: x0 + c * C, y: y0 + r * C, width: C, height: C, fill: "none", stroke: GREY, "stroke-width": .4 }, svg);
          glyph(svg, on.has(`${c},${r}`) ? o.letter : o.others[Math.floor(rand() * o.others.length)], x0 + c * C + C / 2, y0 + r * C + 6, 14, 9);
        }
        el("rect", { x: x0, y: y0, width: 5 * C, height: 6 * C, rx: 2, fill: "none", stroke: INK, "stroke-width": .6 }, svg);
        const r0 = o.path[0][1], r1 = o.path.at(-1)[1];
        use(svg, o.from, 2, y0 + r0 * C + 3, 20, o.flip);
        el("circle", { cx: x0 - 3, cy: y0 + r0 * C + C / 2, r: 2.4, fill: GREEN, "stroke-width": 0 }, svg);
        use(svg, o.to, x0 + 5 * C + 4, y0 + r1 * C + 3, 20);
      } };
  },
  // Colorear según el número. key [[nombre del color, color]]; scene: el dibujo, en milímetros; labels [[número, x, y, alto]]
  colorkey(o) {
    const id = nid();
    return { tool: "lapiz", body: `<div class="key">${o.key.map(([w, c], i) => `<div><svg id="${id}-k${i}" viewBox="0 0 9 14"></svg><i style="background:${c}"></i>${w}</div>`).join("")}</div><svg id="${id}" class="art ic" style="stroke-width:.8" viewBox="0 0 184 ${o.h}">${o.scene}</svg>`,
      draw() {
        o.key.forEach((_, i) => glyph($(`${id}-k${i}`), i + 1, 4.5, 1, 12, 11));
        o.labels.forEach(([k, x, y, H = 9]) => glyph($(id), k, x, y - H / 2, H, 10));
      } };
  },
  // Tres filas de cinco elementos para rodear: el diferente, el más grande, una letra…
  rows5(o) {
    const id = nid();
    return { tool: "rodear", body: rows3(id, o.rows.length, "0 0 160 32"),
      draw() { o.rows.forEach((row, r) => row.forEach((it, i) => put($(`${id}-${r}`), it, 16 + i * 32, 16, typeof it === "object" ? 30 : 26))); } };
  },
  // Seis dibujos grandes; las tres órdenes las lee el adulto en la guía
  listen(o) { return { tool: "oreja", body: `<div class="six">${o.icons.map(i => ic(i)).join("")}</div>` }; },
  // Laberinto de pasillos anchos, distinto según seed. Se entra por arriba a la izquierda y se sale por abajo a la derecha.
  maze(o) {
    const id = nid(), { cols, rows } = o, C = Math.min(26, 140 / cols), w = cols * C, h = rows * C, x0 = (184 - w) / 2, y0 = 4;
    return { tool: "lapiz", body: `<svg id="${id}" class="art ic" viewBox="0 0 184 ${h + 8}"></svg>`,
      draw() {
        const svg = $(id), rand = rng(o.seed), grid = () => Array.from({ length: rows }, () => Array(cols).fill(false));
        const seen = grid(), openE = grid(), openS = grid(), stack = [[0, 0]];
        seen[0][0] = true;
        while (stack.length) { // se va abriendo camino a casillas sin visitar: todas quedan unidas y hay una sola solución
          const [c, r] = stack[stack.length - 1];
          const nb = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !seen[b][a]);
          if (!nb.length) { stack.pop(); continue; }
          const [a, b] = nb[Math.floor(rand() * nb.length)];
          if (a !== c) openE[r][Math.min(a, c)] = true; else openS[Math.min(b, r)][c] = true;
          seen[b][a] = true; stack.push([a, b]);
        }
        let d = `M${x0} ${y0}H${x0 + w}V${y0 + h - C}M${x0 + w} ${y0 + h}H${x0}V${y0 + C}`;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          if (c < cols - 1 && !openE[r][c]) d += `M${x0 + (c + 1) * C} ${y0 + r * C}v${C}`;
          if (r < rows - 1 && !openS[r][c]) d += `M${x0 + c * C} ${y0 + (r + 1) * C}h${C}`;
        }
        el("path", { d, fill: "none", stroke: INK, "stroke-width": 1 }, svg);
        use(svg, o.from, x0 - 22, y0 + (C - 18) / 2, 18, o.flip);
        el("circle", { cx: x0, cy: y0 + C / 2, r: 2.4, fill: GREEN, "stroke-width": 0 }, svg);
        use(svg, o.to, x0 + w + 4, y0 + h - C + (C - 18) / 2, 18);
      } };
  },
  // Series: rows [[cinco dibujos, dos opciones]]. El niño rodea la opción que toca en el cuadro
  series(o) {
    const id = nid();
    return { tool: "rodear", body: rows3(id, o.rows.length, "0 0 166 30"),
      draw() { o.rows.forEach(([seq, opts], r) => {
        const svg = $(`${id}-${r}`);
        seq.forEach((it, i) => use(svg, it, 2 + i * 19.5, 6, 18));
        el("rect", { x: 101, y: 5, width: 20, height: 20, rx: 3, fill: "none", stroke: INK, "stroke-width": .5, "stroke-dasharray": "2 1.6" }, svg);
        el("text", { x: 111, y: 19.4, "text-anchor": "middle", "font-size": 12, "font-family": "Fredoka, sans-serif", "font-weight": 600, fill: GREY, stroke: "none" }, svg).textContent = "?";
        dash(svg, 125.5, 3, 27);
        opts.forEach((it, i) => use(svg, it, 130 + i * 18.5, 6.5, 17));
      }); } };
  },
  // Unir con una raya cada elemento de la izquierda con el suyo de la derecha
  match(o) {
    const id = nid();
    return { tool: "lapiz", body: `<svg id="${id}" class="art ic" viewBox="0 0 184 186"></svg>`,
      draw() { const svg = $(id); [31, 93, 155].forEach((y, r) => {
        put(svg, o.left[r], 30, y, 40); put(svg, o.right[r], 154, y, o.right[r].n ? 48 : 40);
        [62, 122].forEach(x => el("circle", { cx: x, cy: y, r: 1.8, fill: INK, "stroke-width": 0 }, svg));
      }); } };
  },
  // Filas de cinco cuadros con números; null es el cuadro gris donde se escribe el que falta
  numrow(o) {
    const id = nid();
    return { tool: "lapiz", body: rows3(id, o.rows.length, "0 0 160 38", "strip"),
      draw() { o.rows.forEach((row, r) => row.forEach((k, i) => {
        const svg = $(`${id}-${r}`), x = 2 + i * 31.6;
        el("rect", { x, y: 2, width: 28, height: 34, rx: 3, fill: k == null ? SOFT : "#fff", stroke: GREY, "stroke-width": .45 }, svg);
        if (k == null) guides(svg, 8, 22, x + 2.5, x + 25.5, INK); else glyph(svg, k, x + 14, 8, 22, 9);
      })); } };
  },
  // ¿Dónde hay más? rows [[dibujo, cuántos a la izquierda, cuántos a la derecha]] (hasta 5 por grupo)
  more(o) {
    const id = nid();
    return { tool: "rodear", body: rows3(id, o.rows.length, "0 0 166 36"),
      draw() { o.rows.forEach(([icon, a, b], r) => [a, b].forEach((n, k) => {
        const svg = $(`${id}-${r}`), bx = 1 + k * 85;
        el("rect", { x: bx, y: 2, width: 79, height: 32, rx: 4, fill: "none", stroke: GREY, "stroke-width": .5 }, svg);
        for (let i = 0; i < n; i++) use(svg, icon, bx + (79 - (n * 14.6 - 1.6)) / 2 + i * 14.6, 11.5, 13);
      })); } };
  }
};

// ---------- Marco de la hoja, guía y montaje ----------
const frame = (book, s, i) => `
<section class="page calm">
  <header class="hd">${ic(s.tool, "tool")}<h1>${s.t}</h1><span class="no">${book.title} · ${i + 1}</span></header>
  <div class="work">${s.body}</div>
  <div class="done">
    <div class="steps"><i>1</i><i>2</i><i>3</i></div>
    ${ic("estrella", "star")}
    <div class="move"><small>${s.move === "MANDAS TÚ" ? "Ahora" : "Ahora, los dos"}</small>${s.move}</div>
  </div>
</section>`;

const ck = (...opts) => `<span class="ck">${opts.map(o => `<i></i>${o}`).join("")}</span>`;
const guide = (book, sheets) => `
<section class="page guide">
  <header class="gh"><span>Poco a poco · colección del espacio · cuaderno ${book.n}</span><h1>${book.title}</h1></header>
  <div class="two">
    <div><h2>Cómo se usa</h2><ul>
      <li><b>Un rato son dos hojas.</b> Dale una cada vez y deja que elija cuál va primero.</li>
      <li><b>Lee tú antes la tabla de abajo:</b> dice qué hay que hacer. En su hoja no hay nada escrito para ti.</li>
      <li><b>Tres casillas:</b> tacha una por cada cosa hecha. Al acabar, colorea la estrella.</li>
      <li><b>«Ahora, los dos»:</b> hacedlo juntos, tú de ejemplo. Si pone «Mandas tú», él inventa el movimiento y tú obedeces.</li>
    </ul></div>
    <div><h2>Para contarle</h2><ul>${book.facts.map(f => `<li>${f}</li>`).join("")}</ul></div>
  </div>
  <h2>Qué hay que hacer en cada hoja</h2>
  <table class="log">
    <tr><th>Hoja</th><th>Qué hay que hacer</th><th>¿La terminó?</th><th>¿Le gustó?</th></tr>
    ${sheets.map((s, i) => `${i % 2 ? "" : `<tr class="day"><td colspan="4">Rato ${i / 2 + 1}</td></tr>`}<tr><td>${i + 1}</td><td><b>${s.t}${/[?!]$/.test(s.t) ? "" : "."}</b> ${s.you}</td><td>${ck("sí", "casi", "no")}</td><td>${ck("sí", "regular", "no")}</td></tr>`).join("")}
  </table>
</section>`;

function build(book) {
  const sheets = book.sheets.map(s => ({ ...s, ...TASKS[s.type](s) }));
  $("book").innerHTML = guide(book, sheets) + sheets.map((s, i) => frame(book, s, i)).join("");
  sheets.forEach(s => s.draw && s.draw());
}
