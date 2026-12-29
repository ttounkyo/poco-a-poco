// App «Poco a poco». Cómo se nombra cada dibujo, letra o cifra.
"use strict";

// ---------- Las palabras de los dibujos ----------
const fem = k => COSAS[k][0] === "la";
const palabra = k => COSAS[k][1];
const nombre = k => COSAS[k][3] || COSAS[k][1];                 // «LUNA LLENA»
// Cómo se nombra lo que hay en una tarjeta o en una casilla: un dibujo, una letra o una cifra
const esCifra = k => typeof k === "number";
const llama = k => COSAS[k] ? nombre(k) : esCifra(k) ? NUM[k] : LETRA[k] || String(k);
const dicho = k => COSAS[k] ? `${COSAS[k][0]} ${nombre(k)}`.trim() : esCifra(k) ? `el ${NUM[k]}` : `la ${LETRA[k]}`;   // «el SOL», «SATURNO», «la a», «el tres»
const losDos = k => COSAS[k] ? `${fem(k) ? "las dos" : "los dos"} ${COSAS[k][2]}` : esCifra(k) ? `los dos números ${NUM[k]}` : `las dos letras ${LETRA[k]}`;
const cuantos = (n, k) => n === 1 ? `${fem(k) ? "una" : "un"} ${palabra(k)}` : `${NUM[n]} ${COSAS[k][2]}`; // «tres FLORES»
const sinTilde = ch => "AEIOU"["ÁÉÍÓÚ".indexOf(ch)] || ch;
const inicial = k => sinTilde(palabra(k)[0]);
// Las letras entre las que se esconde una: lejanas en el nivel 1; después, sobre todo las que se le parecen
const otrasLetras = (l, L) => { const cerca = [...(PAREC[l] || "")], lejos = [..."AEIOULTMPSN"].filter(ch => ch !== l && !cerca.includes(ch)); return L === 1 || !cerca.length ? lejos : [...cerca, ...cerca, ...lejos.slice(0, 3)]; };
