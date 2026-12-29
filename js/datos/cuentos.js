// Los cuentos de la clase «Los cuentos».
"use strict";

// Cuentos. Se leen palabra a palabra y el dibujo se va haciendo; lo que elige el niño (quién, en qué, a dónde) cambia el cuento.
// De cada página: hace (lo que pasa en el dibujo antes de leer), y después una de dos: elige (una pregunta y de dónde salen las
// opciones; lo elegido se guarda con esa letra y se coloca en `a`) o txt (la frase). En la frase, {el:h} es «EL LEÓN» o «LA RANA»,
// {al:d} «AL IGLÚ» o «A LA LUNA», {un:a} «UN GATO» o «UNA RANA», {o:h} la terminación (CONTENTO o CONTENTA), {w:h} la palabra sola
// y {n} un número. Tras leer puede haber que tocar algo (toca), poner unas cuantas estrellas (pon) o coger una forma (coge).
// El dibujo mide 184 × 104; las cosas se colocan por su centro: ["pon", nombre, dibujo, x, y, tamaño].
const CIELO = "#eaf5ff", TARDE = "#ffe7cc", NOCHE = "#cdd5f2", PRADO = "#d6edc9";
const CUENTOS = {
  viaje: [
    { hace: [["fondo", CIELO], ["suelo", PRADO], ["pon", "casa", "casa", 30, 62, 46]], elige: "h", de: ANIMALES, pregunta: "¿Quién sale en el cuento?", a: [74, 68, 34] },
    { txt: "{el:h} ESTÁ EN CASA.", toca: "casa" },
    { elige: "v", de: ["coche", "tren", "avion", "barco", "bici", "autobus", "cohete", "helicoptero"], pregunta: "¿En qué se va de viaje?", a: [124, 66, 46] },
    { txt: "{el:h} SUBE {al:v}.", hace: [["sube", "h", "v"]] },
    { hace: [["quita", "casa"], ["ve", "v", 60, 66]], elige: "d", de: ["luna", "iglu", "nube", "estrella", "arbol"], pregunta: "¿A dónde va?", a: [154, 34, 42] },
    { txt: "{el:v} VA {al:d}.", hace: [["ve", "v", 112, 52]] },
    { txt: "{el:h} VE {el:d}.", toca: "d" },
    { txt: "{el:h} ESTÁ CONTENT{o:h}." }
  ],
  noche: [
    { hace: [["fondo", TARDE], ["suelo", PRADO], ["forma", "sol", "circ", 150, 34, 15, 0, "#f6c945", "cielo"]], elige: "h", de: ANIMALES, pregunta: "¿Quién sale en el cuento?", a: [44, 70, 36] },
    { txt: "EL SOL SE VA.", hace: [["ve", "sol", 150, 100]] },
    { txt: "SALE LA LUNA.", hace: [["fondo", NOCHE], ["quita", "sol"], ["pon", "luna", "luna", 148, 30, 34, "cielo"]], toca: "luna" },
    { txt: "SALEN {n} ESTRELLAS.", pon: "estrella" },
    { txt: "{el:h} TIENE SUEÑO." },
    { txt: "{el:h} SE VA A LA CAMA.", hace: [["pon", "cama", "cama", 108, 70, 52], ["ve", "h", 102, 56]], toca: "cama" },
    { txt: "BUENAS NOCHES, {w:h}." }
  ],
  amigos: [
    { hace: [["fondo", CIELO], ["suelo", PRADO], ["forma", "sol", "circ", 160, 22, 12, 0, "#f6c945", "cielo"]], elige: "h", de: ANIMALES, pregunta: "¿Quién sale en el cuento?", a: [36, 68, 38] },
    { txt: "{el:h} ESTÁ SOL{o:h}." },
    { elige: "a", de: ANIMALES, pregunta: "¿A quién se encuentra?", a: [92, 68, 38] },
    { txt: "{el:h} VE {un:a}.", toca: "a" },
    { txt: "{el:a} DICE HOLA." },
    { elige: "b", de: ANIMALES, pregunta: "¿Quién llega ahora?", a: [148, 68, 38] },
    { txt: "LLEGA {un:b}.", toca: "b" },
    { txt: "YA SON TRES AMIGOS." },
    { txt: "LOS TRES JUEGAN A LA PELOTA.", hace: [["pon", "pelota", "pelota", 92, 36, 22]], toca: "pelota" }
  ],
  casa: [
    { txt: "PON UN CUADRADO.", hace: [["fondo", CIELO], ["suelo", PRADO]], coge: ["cuadrado", ["forma", "pared", "rect", 58, 44, 44, 40, "#f4d0b0"]] },
    { txt: "PON UN TRIÁNGULO.", coge: ["triangulo", ["forma", "tejado", "tri", 50, 18, 60, 26, "#e2775a"]] },
    { txt: "PON UN RECTÁNGULO.", coge: ["rectangulo", ["forma", "puerta", "rect", 74, 60, 12, 24, "#8a6a4a"]] },
    { txt: "PON UN CÍRCULO.", coge: ["circulo", ["forma", "sol", "circ", 152, 24, 13, 0, "#f6c945"]] },
    { txt: "YA ES UNA CASA." },
    { elige: "h", de: ANIMALES, pregunta: "¿Quién vive en la casa?", a: [130, 68, 36] },
    { txt: "{el:h} VIVE EN LA CASA." }
  ]
};
