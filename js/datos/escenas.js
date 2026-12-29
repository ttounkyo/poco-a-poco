// Los dibujos de «Colorea con la clave».
"use strict";

// Dibujos para colorear con la clave. key: los tres colores; parts: [qué color lleva, forma, dónde va su número (x, y) y su alto];
// extra: lo que no se colorea y va debajo; sobre: lo que va encima. Qué número le toca a cada color se sortea cada vez.
const estrellita = (cx, cy, R) => `<polygon points="${Array.from({ length: 10 }, (_, k) => { const a = (36 * k - 90) * Math.PI / 180, r = k % 2 ? R * .42 : R; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ")}"/>`;
const AMARILLO = "#f2c230", AZUL = "#1f7fc0", VERDE = "#3fa66b", ROJO = "#e2483a";
const ESCENAS = {
  campo: { h: 136, key: [AMARILLO, AZUL, VERDE],
    extra: `<path d="M60 34H67M53.6 49.6L58.5 54.5M38 56V63M22.4 49.6L17.5 54.5M16 34H9M22.4 18.4L17.5 13.5M38 12V5M53.6 18.4L58.5 13.5"/><path d="M146 99.4V80.6M154 80.6V101.2"/>`,
    parts: [
      [1, `<circle cx="38" cy="34" r="17"/>`, 38, 34],
      [2, `<path d="M84 46H128A11 11 0 0 0 129 24A15 15 0 0 0 102 20A16 16 0 0 0 84 46Z"/>`, 108, 34],
      [2, `<path d="M66 84H96A8 8 0 0 0 97 68A11 11 0 0 0 77 66A11 11 0 0 0 66 84Z"/>`, 82, 75.5, 7],
      [3, `<path d="M4 132V112C40 84 120 84 180 112V132Z"/>`, 70, 115],
      [3, `<circle cx="150" cy="62" r="19"/>`, 150, 62]
    ] },
  planetas: { h: 120, key: [AMARILLO, AZUL, ROJO],
    extra: `<path d="M42 60H48M39.1 43.6L44.7 41.5M39.1 76.4L44.7 78.5M30.8 29.1L35.4 25.3M30.8 90.9L35.4 94.7"/>`,
    parts: [
      [1, `<path d="M4 17.2A44 44 0 0 1 4 102.8Z"/>`, 19, 60, 11],
      [2, `<circle cx="66" cy="60" r="9"/>`, 66, 60, 8],
      [3, `<circle cx="92" cy="60" r="7"/>`, 92, 60, 6.5],
      [1, `<g transform="rotate(-15 128 60)"><ellipse cx="128" cy="60" rx="25" ry="6.5"/><circle cx="128" cy="60" r="15"/><path d="M103 60A25 6.5 0 0 0 153 60" fill="none"/></g>`, 128, 52.5, 7],
      [2, `<circle cx="170" cy="60" r="11.5"/>`, 170, 60, 9]
    ] },
  cohete: { h: 138, key: [ROJO, AZUL, AMARILLO],
    sobre: `<circle cx="92" cy="60" r="8" fill="#fff"/>`,
    parts: [
      [2, `<path d="M76 46H108V100H76Z"/>`, 92, 84],
      [1, `<path d="M76 46C76 28 84 14 92 6C100 14 108 28 108 46Z"/>`, 92, 33, 8],
      [1, `<path d="M76 72L54 106H76Z"/>`, 69, 97, 6.5],
      [1, `<path d="M108 72L130 106H108Z"/>`, 115, 97, 6.5],
      [3, `<path d="M82 100C80 116 92 120 92 136C92 120 104 116 102 100Z"/>`, 92, 109, 6.5],
      [3, estrellita(30, 36, 17), 30, 37, 7],
      [3, estrellita(156, 96, 17), 156, 97, 7],
      [2, `<circle cx="152" cy="34" r="15"/>`, 152, 34]
    ] },
  barco: { h: 136, key: [AMARILLO, ROJO, AZUL],
    extra: `<path d="M86 14V92"/><path d="M44 30H50M8 30H2M26 12V6M26 48V54M38.7 42.7L43 47M13.3 42.7L9 47M38.7 17.3L43 13M13.3 17.3L9 13"/>`,
    parts: [
      [1, `<circle cx="26" cy="30" r="14"/>`, 26, 30],
      [1, `<path d="M90 20V84H136Z"/>`, 104, 68, 8],
      [2, `<path d="M82 36V84H50Z"/>`, 72, 72, 7],
      [2, `<path d="M38 92H142L128 116H52Z"/>`, 90, 101, 8],
      [3, `<path d="M4 134V112C20 104 32 120 48 112S76 104 92 112S120 120 136 112S164 104 180 112V134Z"/>`, 150, 124, 8]
    ] }
};
