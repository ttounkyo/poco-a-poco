// Los cuentos de la clase «Los cuentos».
"use strict";

// Cuentos. Se leen palabra a palabra y el dibujo, en color, se va haciendo. El protagonista ({h}) es su compañero.
// De cada página: hace (lo que pasa en el dibujo antes de leer) y después una de dos: elige (una pregunta y de dónde salen las
// opciones; lo elegido se guarda con esa letra y se coloca en `a`: [x, y, tamaño], con y = 0 para que vaya al cielo o al suelo
// según lo que sea) o txt (la frase). En la frase, {el:h} es «EL LEÓN», {al:d} «AL IGLÚ» o «A LA LUNA», {un:a} «UN GATO» o
// «UNA RANA», {w:h} la palabra sola y {n} un número que cambia cada vez. Tras leer, casi siempre hay algo que hacer:
//   toca: una cosa del dibujo · lleva: [qué, hasta qué cosa o hasta [x, y], dx, dy] arrastrándolo (dx, dy: cuánto al lado de esa
//   cosa se queda, para no taparla; luego: lo que pasa al soltarlo)
//   pon: [qué, "cielo" o "suelo"], tantas veces como {n} · coge: una forma para construir · di: lo que dice la voz al pedirlo
// Lo que se puede hacer en `hace`: ["fondo", color], ["suelo", color], ["pon", nombre, dibujo, x, y, tamaño, "cielo"?],
// ["forma", nombre, "circ" | "rect" | "tri", x, y, ancho o radio, alto, color, "cielo"?], ["heroe", x, y, tamaño],
// ["cara", "bien"], ["ve", nombre, x, y], ["quita", nombre], ["sube", quién, a qué], ["delante", nombre]. El dibujo mide 184 × 104.

const CIELO = "#bfe6ff", TARDE = "#ffd0a6", NOCHE = "#8e9be6", PRADO = "#9bd97c", SOL = "#ffd23f";
const CUENTOS = {
  viaje: [
    { hace: [["fondo", CIELO], ["suelo", PRADO], ["forma", "sol", "circ", 70, 20, 11, 0, SOL, "cielo"], ["pon", "casa", "casa", 30, 60, 50], ["heroe", 80, 66, 40]], txt: "{el:h} SALE DE CASA.", toca: "h", di: "Toca {al:h}." },
    { elige: "v", de: ["coche", "tren", "avion", "barco", "bici", "autobus", "cohete", "helicoptero"], pregunta: "¿En qué se va de viaje?", a: [134, 64, 52] },
    { txt: "{el:h} SUBE {al:v}.", lleva: ["h", "v"], di: "Lleva {al:h} hasta {el:v}.", luego: [["sube", "h", "v"]] },
    { hace: [["quita", "casa"], ["ve", "v", 42, 64]], elige: "d", de: ["luna", "iglu", "arbol", "estrella", "nube"], pregunta: "¿A dónde va?", a: [152, 0, 46] },
    { txt: "{el:v} VA {al:d}.", lleva: ["v", "d", -38, 8], di: "Lleva {el:v} hasta {el:d}." },
    { hace: [["cara", "bien"]], txt: "{el:h} ESTÁ CONTENTO.", toca: "h", di: "Toca {al:h}." }
  ],
  noche: [
    { hace: [["fondo", TARDE], ["suelo", PRADO], ["forma", "sol", "circ", 150, 34, 14, 0, SOL, "cielo"], ["heroe", 40, 66, 40]], txt: "EL SOL SE VA.", lleva: ["sol", [150, 90]], di: "Baja el sol: arrástralo hasta el suelo." },
    { hace: [["fondo", NOCHE], ["quita", "sol"], ["pon", "luna", "luna", 150, 30, 36, "cielo"]], txt: "SALE LA LUNA.", toca: "luna" },
    { txt: "SALEN {n} ESTRELLAS.", pon: ["estrella", "cielo"], di: "Toca el cielo {n} veces para poner las estrellas." },
    { hace: [["pon", "cama", "cama", 120, 68, 58]], txt: "{el:h} TIENE SUEÑO.", toca: "cama" },
    { txt: "{el:h} SE VA A LA CAMA.", lleva: ["h", "cama"], di: "Lleva {al:h} a la cama.", luego: [["cara", "bien"], ["sube", "h", "cama"], ["delante", "h"], ["ve", "h", 107, 60]] },
    { txt: "BUENAS NOCHES." }
  ],
  jardin: [
    { hace: [["fondo", CIELO], ["suelo", PRADO], ["heroe", 32, 64, 40]], txt: "{el:h} PLANTA {n} FLORES.", pon: ["flor", "suelo"], di: "Toca la hierba {n} veces para plantar las flores." },
    { hace: [["forma", "sol", "circ", 152, 82, 14, 0, SOL, "cielo"]], txt: "SALE EL SOL.", lleva: ["sol", [152, 24]], di: "Sube el sol: arrástralo hasta arriba." },
    { hace: [["pon", "mariposa", "mariposa", 108, 36, 30]], txt: "VIENE UNA MARIPOSA.", toca: "mariposa" },
    { elige: "a", de: ["gato", "perro", "conejo", "pato", "rana", "tortuga", "pajaro", "oso"], pregunta: "¿Quién viene a jugar?", a: [104, 66, 42] },
    { txt: "VIENE {un:a}.", toca: "a", di: "Toca {al:a}." },
    { hace: [["pon", "pelota", "pelota", 68, 44, 24], ["cara", "bien"]], txt: "LOS DOS JUEGAN.", toca: "pelota" }
  ],
  casa: [
    { hace: [["fondo", CIELO], ["suelo", PRADO]], txt: "PON UN CUADRADO.", coge: ["cuadrado", ["forma", "pared", "rect", 60, 44, 40, 40, "#ffc48a"]] },
    { txt: "PON UN TRIÁNGULO.", coge: ["triangulo", ["forma", "tejado", "tri", 50, 18, 60, 26, "#f0705a"]] },
    { txt: "PON UN RECTÁNGULO.", coge: ["rectangulo", ["forma", "puerta", "rect", 74, 60, 12, 24, "#8a6a4a"]] },
    { txt: "PON UN CÍRCULO.", coge: ["circulo", ["forma", "sol", "circ", 152, 24, 13, 0, SOL]] },
    { hace: [["heroe", 134, 66, 40], ["cara", "bien"]], txt: "{el:h} VIVE EN LA CASA.", toca: "h", di: "Toca {al:h}." },
    { txt: "PLANTA {n} FLORES.", pon: ["flor", "suelo"], di: "Toca la hierba {n} veces para plantar las flores." }
  ]
};
