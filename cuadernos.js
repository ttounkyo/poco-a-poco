// Los cuadernos de la app «Poco a poco». Los cuatro primeros son los de papel (poco-1-el-sol.html…); los otros dos solo están aquí.
// En pantalla ninguna tarea sale dos veces igual: cada hoja no guarda un ejercicio, sino de dónde se saca (qué figuras,
// qué palabras, qué dibujos) y app.js lo sortea cada vez que se abre. La primera vez sale lo primero de cada lista, que es lo del tema.
// De cada hoja: `say` (lo que dice la voz al empezar), `you` (qué hay que hacer, para la guía de quien acompaña),
// `move` (el movimiento de «Ahora, los dos») y `sube` (si esa tarea va un nivel por delante).

// Cada dibujo con su artículo, su palabra, su plural y, si la voz lo llama de otra manera, cómo lo dice
const COSAS = {
  sol: ["el", "SOL", "SOLES"], luna: ["la", "LUNA", "LUNAS"], lunallena: ["la", "LUNA", "LUNAS", "LUNA LLENA"], medialuna: ["la", "LUNA", "LUNAS", "MEDIA LUNA"],
  estrella: ["la", "ESTRELLA", "ESTRELLAS"], nube: ["la", "NUBE", "NUBES"], tierra: ["la", "TIERRA", "TIERRAS"],
  saturno: ["", "SATURNO", "SATURNOS"], jupiter: ["", "JÚPITER", "JÚPITER"],
  cohete: ["el", "COHETE", "COHETES"], astronauta: ["el", "ASTRONAUTA", "ASTRONAUTAS"], cometa: ["el", "COMETA", "COMETAS"], ovni: ["la", "NAVE", "NAVES"],
  flor: ["la", "FLOR", "FLORES"], casa: ["la", "CASA", "CASAS"], arbol: ["el", "ÁRBOL", "ÁRBOLES"], cama: ["la", "CAMA", "CAMAS"],
  manzana: ["la", "MANZANA", "MANZANAS"], pelota: ["la", "PELOTA", "PELOTAS"], pez: ["el", "PEZ", "PECES"], coche: ["el", "COCHE", "COCHES"],
  barco: ["el", "BARCO", "BARCOS"], globo: ["el", "GLOBO", "GLOBOS"], gato: ["el", "GATO", "GATOS"], pato: ["el", "PATO", "PATOS"],
  oso: ["el", "OSO", "OSOS"], mesa: ["la", "MESA", "MESAS"], seta: ["la", "SETA", "SETAS"], dado: ["el", "DADO", "DADOS"]
};

// Figuras para unir puntos, en una caja de 184 de ancho. pts: [x, y, { i: el número va hacia dentro, l: [dx, dy] el número va justo ahí }];
// c: centro del que se alejan los números; pre: lo que ya viene dibujado; fill: de qué color se rellena al cerrarla
const FIGURAS = {
  estrella: { c: [92, 70], pts: [[92, 18], [104.9, 52.2], [141.5, 53.9], [112.9, 76.8], [122.6, 112.1], [92, 92], [61.4, 112.1], [71.1, 76.8], [42.5, 53.9], [79.1, 52.2]] },
  luna: { c: [92, 72], pts: [[107, 16], [63, 21.8], [36, 57], [36, 87], [63, 122.2], [107, 128], [92.1, 115.9, { i: 1 }], [68.8, 92.4, { i: 1 }], [68.8, 51.6, { i: 1 }], [92.1, 28.2, { i: 1 }]] },
  cohete: { c: [92, 70], fill: "#d5e2f3", pre: `<circle cx="92" cy="60" r="8"/>`,
    pts: [[92, 18], [110, 46], [110, 88, { l: [11, -3] }], [128, 114], [104, 106], [92, 120], [80, 106], [56, 114], [74, 88, { l: [-11, -3] }], [74, 46]] },
  casa: { c: [92, 76], fill: "#f4d0b0", pre: `<path d="M82 122V96H102V122"/>`,
    pts: [[92, 18], [146, 64], [130, 64, { i: 1 }], [130, 122], [54, 122], [54, 64, { i: 1 }], [38, 64]] },
  barco: { c: [92, 86], fill: "#bfdcf0", pts: [[88, 14], [140, 90, { l: [3, -12] }], [168, 90], [148, 124], [36, 124], [16, 90], [88, 90]] },
  pino: { c: [92, 80], fill: "#bfe3c8", pts: [[92, 14], [142, 98], [102, 98, { l: [12, 7] }], [102, 126], [82, 126], [82, 98, { l: [-12, 7] }], [42, 98]] },
  pez: { c: [86, 70], fill: "#f6cfa8", pre: `<circle cx="44" cy="62" r="3.5"/>`,
    pts: [[20, 70], [60, 38], [112, 46], [138, 62, { l: [-2, -11] }], [166, 36], [158, 70], [166, 104], [138, 78, { l: [-2, 11] }], [112, 94], [60, 102]] },
  corazon: { c: [92, 72], fill: "#f4b8b8", pts: [[92, 48], [112, 26], [140, 26], [158, 48], [150, 82], [92, 128], [34, 82], [26, 48], [44, 26], [72, 26]] },
  corona: { c: [92, 84], pts: [[30, 112], [26, 40], [60, 74, { l: [0, -14] }], [92, 26], [124, 74, { l: [0, -14] }], [158, 40], [154, 112]] },
  seta: { c: [92, 70], fill: "#f1b9b0", pre: `<circle cx="74" cy="52" r="6"/><circle cx="108" cy="48" r="7"/>`,
    pts: [[92, 20], [136, 36], [158, 74], [114, 78, { l: [11, 10] }], [118, 122], [66, 122], [70, 78, { l: [-11, 10] }], [26, 74], [48, 36]] },
  rayo: { c: [92, 70], pts: [[104, 14], [56, 78], [88, 78, { l: [-10, 10] }], [70, 130], [130, 60], [98, 60, { l: [10, -10] }], [120, 14]] },
  gato: { c: [92, 72], fill: "#e6d6c3", pre: `<circle cx="76" cy="68" r="3.5"/><circle cx="108" cy="68" r="3.5"/><path d="M87 82L92 87L97 82"/>`,
    pts: [[52, 22], [72, 44, { l: [6, -11] }], [112, 44, { l: [-6, -11] }], [132, 22], [140, 72], [120, 108], [92, 120], [64, 108], [44, 72]] },
  camiseta: { c: [92, 74], fill: "#c9d8f0", pts: [[70, 22], [114, 22], [156, 44], [142, 70], [124, 60, { i: 1 }], [124, 126], [60, 126], [60, 60, { i: 1 }], [42, 70], [28, 44]] }
};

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

// Movimientos de «Ahora, los dos». «MANDAS TÚ» es el turno de que el niño invente el movimiento.
const CUADERNOS = [
  {
    id: "sol", n: 1, title: "EL SOL", name: "El Sol", icon: "sol",
    facts: [
      "El Sol es una estrella: la que tenemos más cerca. Por eso la vemos tan grande.",
      "Nos da luz y calor. Sin él no crecerían las plantas.",
      "Es enorme: dentro cabrían más de un millón de Tierras. Y nunca se mira directamente."
    ],
    sheets: [
      { type: "dots", t: "UNE LOS PUNTOS", move: "5 SALTOS",
        say: "Une los puntos. Empieza en el punto verde, sigue los números y vuelve al punto verde.",
        you: "Del punto verde al último número, diciendo cada uno, y vuelta al verde. Puede arrastrar el dedo de un punto a otro o tocarlos en orden. Cada vez sale otra figura o se empieza por otro punto.",
        figs: ["estrella", "casa", "barco", "corazon", "pez", "pino"] },
      { type: "missing", t: "¿QUÉ LETRA FALTA?", move: "BAILA HASTA 10",
        say: "¿Qué letra falta?",
        you: "Decid el nombre del dibujo alargando los sonidos («SSS-ol»). Toca la letra o la arrastra hasta el hueco. En el nivel 1 falta siempre la primera letra; después, cualquiera.",
        words: ["sol", "nube", "flor", "casa", "arbol", "pato", "gato", "mesa", "pez", "oso", "seta", "dado"] },
      { type: "paths", t: "LLEVA LA LUZ", move: "ESTÍRATE COMO EL SOL",
        say: "Lleva la luz. Arrastra el punto verde por el camino, hasta el final.",
        you: "El Sol manda su luz. Arrastra el punto verde por cada camino sin levantar el dedo. Si se sale, el punto le espera donde lo dejó. Los caminos cambian y, con el nivel, se complican.",
        from: "sol", to: ["flor", "arbol", "casa", "nube", "manzana", "seta"] },
      { type: "name", t: "PONLE NOMBRE", move: "MANDAS TÚ",
        say: "Ponle nombre. Arrastra el punto verde para escribir cada letra.",
        you: "Leed la palabra señalando cada letra. Cada letra se escribe arrastrando el punto verde, y solo avanza en el sentido en que se escribe.",
        words: ["sol", "flor", "nube", "casa", "pez", "oso", "pato", "mesa", "arbol", "manzana"] },
      { type: "count", t: "¿CUÁNTOS HAY?", move: "DA 3 VUELTAS",
        say: "¿Cuántos hay? Toca cada dibujo para contarlo y después toca el número.",
        you: "Que toque cada dibujo mientras cuenta en voz alta y después toque el número. Nivel 1, hasta 5; nivel 2, hasta 8; nivel 3, hasta 10.",
        icons: ["sol", "flor", "nube", "arbol", "manzana", "seta", "pato"] },
      { type: "lpath", t: "SIGUE LA LETRA", move: "5 PASOS DE GIGANTE",
        say: "Sigue la letra.",
        you: "La flor busca el Sol. Empieza junto al punto verde y solo pasa por las casillas con la letra del título, tocándolas una a una o arrastrando el dedo. Cambian la letra y el camino.",
        letters: "SOL", from: "flor", to: "sol" },
      { type: "colorkey", t: "COLOREA CON LA CLAVE", move: "ESTATUA HASTA 5",
        say: "Colorea con la clave. Toca un color y después los dibujos que llevan su número.",
        you: "Cada número tiene su color, y cada vez le toca uno distinto: hay que mirar la clave de arriba. Primero toca un color y después los dibujos que llevan su número.",
        scenes: ["campo", "barco", "cohete", "planetas"] },
      { type: "listen", t: "ESCUCHA Y HAZ", move: "UN ABRAZO FUERTE",
        say: "Escucha y haz.",
        you: "La app dice una orden cada vez («Toca la nube y después la flor»), siempre distinta; si pasa un buen rato la repite una sola vez, y con la oreja la oye cuando quiera. Si no se oye o prefieres decirla tú, quita la voz: la orden sale escrita bajo el título.",
        icons: ["sol", "nube", "flor", "casa", "arbol", "estrella", "pato", "gato", "manzana"] }
    ]
  },
  {
    id: "luna", n: 2, title: "LA LUNA", name: "La Luna", icon: "luna",
    facts: [
      "La Luna da vueltas alrededor de la Tierra. Tarda casi un mes en dar una.",
      "No tiene luz propia: brilla porque la ilumina el Sol.",
      "Por eso cambia de cara: unas noches está llena, otras se ve media y otras, solo una rajita."
    ],
    sheets: [
      { type: "maze", t: "LLEGA A LA LUNA", move: "PASOS DE ASTRONAUTA",
        say: "Llega a la Luna. Arrastra el punto verde por los pasillos, sin atravesar las paredes.",
        you: "El cohete quiere llegar a la Luna. Arrastra el punto verde por los pasillos; si se mete por uno sin salida, vuelve atrás por donde vino. El laberinto es nuevo cada vez y crece con el nivel.",
        from: "cohete", to: "luna" },
      { type: "missing", t: "¿QUÉ LETRA FALTA?", move: "BAILA HASTA 10",
        say: "¿Qué letra falta?",
        you: "Decid el nombre del dibujo alargando los sonidos («LLL-una»). Toca la letra o la arrastra hasta el hueco. En el nivel 1 falta siempre la primera letra; después, cualquiera.",
        words: ["luna", "cama", "nube", "estrella", "gato", "oso", "globo", "cometa", "barco", "coche"] },
      { type: "match", t: "UNE LOS IGUALES", move: "MANDAS TÚ", de: "igual",
        say: "Une los iguales. Arrastra el dedo de cada dibujo al que es igual.",
        you: "La Luna no se ve siempre igual: llena, media o una rajita. Arrastra el dedo de cada dibujo de la izquierda al que es igual, o toca primero uno y después el otro. Desde el nivel 2, a la izquierda salen solo las sombras.",
        icons: ["lunallena", "medialuna", "luna", "estrella", "sol", "nube", "cometa"] },
      { type: "rows5", t: "TOCA LA LETRA", move: "5 SALTOS EN LA LUNA", de: "letra",
        say: "Toca la letra.",
        you: "Hay que tocar la letra del título todas las veces que salga en la fila (una, dos o tres). Las demás se le parecen cada vez más.",
        letters: "LUNA" },
      { type: "series", t: "¿CUÁL SIGUE?", move: "ESTATUA HASTA 5",
        say: "¿Cuál sigue? Di la fila en voz alta y toca el dibujo que va en el hueco.",
        you: "Decid la fila en voz alta («luna, estrella, luna…»). ¿Cuál toca en el hueco? Lo toca o lo arrastra. Nivel 1: de dos en dos; después, series de tres y con un dibujo de sobra.",
        icons: ["luna", "estrella", "sol", "nube", "cohete", "cometa"] },
      { type: "name", t: "PONLE NOMBRE", move: "DE PUNTILLAS, SIN RUIDO",
        say: "Ponle nombre. Arrastra el punto verde para escribir cada letra.",
        you: "Leed la palabra señalando cada letra. Cada letra se escribe arrastrando el punto verde, y solo avanza en el sentido en que se escribe.",
        words: ["luna", "cama", "nube", "gato", "oso", "globo", "cometa", "estrella"] },
      { type: "dots", t: "UNE LOS PUNTOS", move: "BAILE LOCO HASTA 10",
        say: "Une los puntos. Empieza en el punto verde, sigue los números y vuelve al punto verde.",
        you: "Del punto verde al último número, diciendo cada uno, y vuelta al verde. Cada vez sale otra figura o se empieza por otro punto.",
        figs: ["luna", "estrella", "gato", "seta", "corona", "rayo"] },
      { type: "listen", t: "ESCUCHA Y HAZ", move: "UN ABRAZO FUERTE",
        say: "Escucha y haz.",
        you: "La app dice una orden cada vez, siempre distinta; con la oreja la vuelve a oír. Sin voz, la orden sale escrita bajo el título para que la leas tú.",
        icons: ["luna", "estrella", "cohete", "cama", "nube", "cometa", "gato", "oso"] }
    ]
  },
  {
    id: "planetas", n: 3, title: "LOS PLANETAS", name: "Los planetas", icon: "saturno",
    facts: [
      "Alrededor del Sol giran ocho planetas: Mercurio, Venus, la Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.",
      "Nosotros vivimos en la Tierra, el tercero empezando por el Sol.",
      "Júpiter es el más grande de todos y Saturno tiene unos anillos enormes."
    ],
    sheets: [
      { type: "numrow", t: "¿QUÉ NÚMERO FALTA?", move: "GIRA COMO UN PLANETA",
        say: "¿Qué número falta? Cuenta señalando cada cuadro y toca el número que falta.",
        you: "Los planetas van en fila, cada uno en su sitio. Contad en voz alta señalando cada cuadro; toca el número que falta o lo arrastra al hueco. Desde el nivel 2 hay filas que cuentan hacia atrás.",
      },
      { type: "match", t: "UNE CON SU LETRA", move: "MANDAS TÚ", de: "letra",
        say: "Une con su letra. Di el nombre de cada dibujo y arrastra el dedo hasta la letra por la que empieza.",
        you: "Dile los nombres: la Tierra, Saturno (el de los anillos), Júpiter (el de las rayas)… Arrastra el dedo de cada dibujo a la letra por la que empieza, o toca primero uno y después la otra.",
        icons: ["tierra", "saturno", "jupiter", "luna", "cohete", "estrella", "nube", "astronauta"] },
      { type: "rows5", t: "TOCA EL MÁS GRANDE", move: "GRANDE Y PEQUEÑO", de: "grande",
        say: "Toca el más grande.",
        you: "En cada fila hay cinco tamaños: toca solo el más grande. Con el nivel se parecen más y, en el 3, a veces pide el más pequeño (lo dice la voz y cambia el título).",
        icons: ["jupiter", "tierra", "saturno", "luna", "sol"] },
      { type: "name", t: "PONLE NOMBRE", move: "BAILA HASTA 10",
        say: "Ponle nombre. Arrastra el punto verde para escribir cada letra.",
        you: "Leed la palabra señalando cada letra. Cada letra se escribe arrastrando el punto verde, y solo avanza en el sentido en que se escribe.",
        words: ["tierra", "sol", "luna", "cometa", "cohete", "nube", "saturno", "estrella"] },
      { type: "more", t: "¿DÓNDE HAY MÁS?", move: "5 SALTOS",
        say: "¿Dónde hay más? Cuenta los dos grupos y toca el que tiene más.",
        you: "Cuenta los dos grupos y toca el recuadro que tiene más. Con el nivel las cantidades se parecen y, en el 3, a veces pregunta dónde hay menos.",
        icons: ["estrella", "luna", "cohete", "manzana", "pelota", "globo"] },
      { type: "lpath", t: "SIGUE LA LETRA", move: "DA LA VUELTA A LA MESA",
        say: "Sigue la letra.",
        you: "El cohete vuelve a la Tierra. Empieza junto al punto verde y solo pasa por las casillas con la letra del título. Cambian la letra y el camino.",
        letters: "TPM", from: "cohete", to: "tierra" },
      { type: "colorkey", t: "COLOREA CON LA CLAVE", move: "ESTATUA HASTA 5",
        say: "Colorea con la clave. Toca un color y después los dibujos que llevan su número.",
        you: "Cada número tiene su color, y cada vez le toca uno distinto: hay que mirar la clave de arriba. En el dibujo de los planetas salen el Sol, la Tierra, Marte, Saturno y Neptuno.",
        scenes: ["planetas", "cohete", "campo", "barco"] },
      { type: "listen", t: "ESCUCHA Y HAZ", move: "UN ABRAZO FUERTE",
        say: "Escucha y haz.",
        you: "La app dice una orden cada vez, siempre distinta; con la oreja la vuelve a oír. Sin voz, la orden sale escrita bajo el título para que la leas tú.",
        icons: ["sol", "tierra", "saturno", "luna", "estrella", "cohete", "cometa", "ovni"] }
    ]
  },
  {
    id: "cohete", n: 4, title: "EL COHETE", name: "El cohete", icon: "cohete",
    facts: [
      "Para salir de la Tierra hace falta un cohete, que sube muy deprisa.",
      "En el espacio no hay aire: por eso los astronautas llevan traje y casco.",
      "Allí arriba las cosas flotan. Y unos astronautas ya han caminado por la Luna."
    ],
    sheets: [
      { type: "numrow", t: "CUENTA ATRÁS", move: "5, 4, 3, 2, 1… ¡SALTA!", atras: true,
        say: "Cuenta atrás. Di los números señalando cada cuadro y toca el que falta.",
        you: "Antes de despegar se cuenta al revés: 5, 4, 3, 2, 1. Decidlo señalando cada cuadro; toca el número que falta o lo arrastra al hueco. Desde el nivel 2 la cuenta atrás empieza más arriba.",
      },
      { type: "maze", t: "LLEGA AL COHETE", move: "FLOTA DESPACIO",
        say: "Llega al cohete. Arrastra el punto verde por los pasillos, sin atravesar las paredes.",
        you: "El astronauta tiene que llegar a su cohete. Arrastra el punto verde por los pasillos; si se mete por uno sin salida, vuelve atrás por donde vino. El laberinto es nuevo cada vez.",
        from: "astronauta", to: "cohete" },
      { type: "dots", t: "UNE LOS PUNTOS", move: "MANDAS TÚ",
        say: "Une los puntos. Empieza en el punto verde, sigue los números y vuelve al punto verde.",
        you: "Del punto verde al último número, diciendo cada uno, y vuelta al verde. Cada vez sale otra figura o se empieza por otro punto.",
        figs: ["cohete", "estrella", "camiseta", "casa", "barco", "rayo"] },
      { type: "missing", t: "¿QUÉ LETRA FALTA?", move: "BAILA HASTA 10",
        say: "¿Qué letra falta?",
        you: "Decid el nombre del dibujo alargando los sonidos («NNN-ave»). Toca la letra o la arrastra hasta el hueco. En el nivel 1 falta siempre la primera letra; después, cualquiera.",
        words: ["ovni", "cohete", "tierra", "cometa", "astronauta", "saturno", "estrella", "luna", "sol", "globo", "coche"] },
      { type: "match", t: "UNE CADA NÚMERO", move: "PASOS DE ASTRONAUTA", de: "cantidad",
        say: "Une cada número. Cuenta los dibujos de cada grupo y arrastra el dedo desde su número.",
        you: "Cuenta los dibujos de cada grupo y arrastra el dedo de cada número al grupo que tiene esa cantidad, o toca primero uno y después el otro.",
        icons: ["estrella", "cohete", "luna", "pelota", "manzana"] },
      { type: "name", t: "PONLE NOMBRE", move: "5 SALTOS DE COHETE",
        say: "Ponle nombre. Arrastra el punto verde para escribir cada letra.",
        you: "Leed la palabra señalando cada letra. En COHETE la H no suena. Cada letra se escribe arrastrando el punto verde.",
        words: ["cohete", "ovni", "cometa", "coche", "globo", "barco", "astronauta"] },
      { type: "rows5", t: "TOCA EL DIFERENTE", move: "ESTATUA HASTA 5", de: "diferente",
        say: "Toca el diferente. En la fila hay uno que no es igual que los demás.",
        you: "En cada fila hay uno que no es igual que los demás. Nivel 1, dibujos; después, letras y números que se parecen (C y G, 6 y 9).",
        icons: ["cohete", "ovni", "estrella", "luna", "cometa", "astronauta", "sol", "tierra"] },
      { type: "listen", t: "ESCUCHA Y HAZ", move: "UN ABRAZO FUERTE",
        say: "Escucha y haz.",
        you: "La app dice una orden cada vez, siempre distinta; con la oreja la vuelve a oír. Sin voz, la orden sale escrita bajo el título para que la leas tú.",
        icons: ["cohete", "astronauta", "estrella", "luna", "ovni", "tierra", "cometa", "sol"] }
    ]
  },
  {
    id: "estrellas", n: 5, title: "LAS ESTRELLAS", name: "Las estrellas", icon: "estrella",
    facts: [
      "Las estrellas son soles que están muy, muy lejos: por eso se ven tan pequeñas.",
      "Hay tantas que nadie ha podido contarlas todas.",
      "De día siguen ahí, pero la luz del Sol no deja verlas."
    ],
    sheets: [
      { type: "cifra", t: "ESCRIBE EL NÚMERO", move: "TOCA EL SUELO Y EL CIELO",
        say: "Escribe el número. Cuenta los dibujos y arrastra el punto verde.",
        you: "Arriba están los dibujos para contar y debajo, el número en grande. Lo escribe arrastrando el punto verde, que solo avanza en el sentido en que se escribe.",
        icons: ["estrella", "manzana", "pelota", "pez", "globo"] },
      { type: "suma", t: "JUNTA Y CUENTA", move: "3 PALMADAS FUERTES", de: "mas",
        say: "Junta y cuenta.",
        you: "«Tienes dos manzanas y te dan una más. ¿Cuántas tienes ahora?» La voz cuenta la historia (sin voz, sale escrita). Que toque los dibujos para contarlos todos y después el número. Nivel 1, hasta 5; nivel 2, hasta 8; nivel 3, hasta 10.",
        icons: ["manzana", "pelota", "pez", "globo", "coche", "estrella", "flor", "pato"] },
      { type: "dots", t: "UNE LOS PUNTOS", move: "A LA PATA COJA HASTA 5",
        say: "Une los puntos. Empieza en el punto verde, sigue los números y vuelve al punto verde.",
        you: "Del punto verde al último número, diciendo cada uno, y vuelta al verde. Cada vez sale otra figura o se empieza por otro punto.",
        figs: ["corona", "corazon", "rayo", "pez", "camiseta", "gato"] },
      { type: "count", t: "¿CUÁNTOS HAY?", move: "MANDAS TÚ", sube: 1,
        say: "¿Cuántos hay? Toca cada dibujo para contarlo y después toca el número.",
        you: "Como en el cuaderno del Sol, pero un nivel por delante: empieza contando hasta 8 y enseguida hasta 10.",
        icons: ["estrella", "luna", "cohete", "manzana", "pelota", "pez", "globo"] },
      { type: "more", t: "¿DÓNDE HAY MÁS?", move: "NADA COMO EN LA PISCINA",
        say: "¿Dónde hay más? Cuenta los dos grupos y toca el que tiene más.",
        you: "Cuenta los dos grupos y toca el recuadro que tiene más. Con el nivel las cantidades se parecen y, en el 3, a veces pregunta dónde hay menos.",
        icons: ["estrella", "pez", "globo", "coche", "flor", "pato"] },
      { type: "suma", t: "¿CUÁNTOS QUEDAN?", move: "BAILA HASTA 10", de: "menos",
        say: "¿Cuántos quedan?",
        you: "«Tienes cuatro globos y se van dos. ¿Cuántos quedan?» Los que se van salen tachados. Que toque los que quedan para contarlos y después el número.",
        icons: ["globo", "manzana", "pez", "pelota", "pato", "coche"] },
      { type: "numrow", t: "¿QUÉ NÚMERO FALTA?", move: "5 SALTOS", sube: 1,
        say: "¿Qué número falta? Cuenta señalando cada cuadro y toca el número que falta.",
        you: "Como en el cuaderno de los planetas, pero un nivel por delante: el hueco puede estar al principio o al final y hay filas que cuentan hacia atrás.",
      },
      { type: "colorkey", t: "COLOREA CON LA CLAVE", move: "UN ABRAZO FUERTE",
        say: "Colorea con la clave. Toca un color y después los dibujos que llevan su número.",
        you: "Cada número tiene su color, y cada vez le toca uno distinto: hay que mirar la clave de arriba. Primero toca un color y después los dibujos que llevan su número.",
        scenes: ["cohete", "barco", "planetas", "campo"] }
    ]
  },
  {
    id: "astronauta", n: 6, title: "EL ASTRONAUTA", name: "El astronauta", icon: "astronauta",
    facts: [
      "Los astronautas entrenan mucho antes de viajar: estudian, hacen deporte y ensayan cada paso.",
      "En la nave hay que pensar con calma y hacer las cosas en su orden.",
      "Nadie va solo al espacio: trabajan en equipo y se ayudan."
    ],
    sheets: [
      { type: "memo", t: "PAREJAS", move: "CAMINA COMO UN ROBOT",
        say: "Parejas. Toca dos tarjetas para darles la vuelta y busca las que son iguales.",
        you: "Las tarjetas están boca abajo. Toca dos: si son iguales se quedan a la vista; si no, se vuelven a esconder y hay que acordarse de dónde estaban. Nivel 1, tres parejas; nivel 2, cuatro; nivel 3, seis.",
        icons: ["sol", "luna", "estrella", "cohete", "tierra", "saturno", "ovni", "cometa", "astronauta", "nube", "gato", "pez", "manzana", "coche"] },
      { type: "series", t: "¿CUÁL SIGUE?", move: "ESTATUA HASTA 5", sube: 1,
        say: "¿Cuál sigue? Di la fila en voz alta y toca el dibujo que va en el hueco.",
        you: "Como en el cuaderno de la Luna, pero un nivel por delante: series de tres en tres y con un dibujo de sobra entre las respuestas.",
        icons: ["cohete", "astronauta", "ovni", "tierra", "estrella", "luna", "sol", "pez", "gato", "manzana"] },
      { type: "match", t: "¿DE QUIÉN ES LA SOMBRA?", move: "FLOTA DESPACIO", de: "sombra",
        say: "¿De quién es la sombra? Arrastra el dedo de cada sombra a su dibujo.",
        you: "A la izquierda, las sombras; a la derecha, los dibujos. Arrastra el dedo de cada sombra a su dibujo, o toca primero una y después el otro.",
        icons: ["estrella", "luna", "cohete", "casa", "arbol", "nube", "pez", "barco", "globo", "manzana", "seta", "coche", "gato", "sol", "cometa", "flor", "pato"] },
      { type: "inicial", t: "EMPIEZA POR…", move: "MANDAS TÚ",
        say: "Empieza por…",
        you: "Arriba hay una letra. Decid el nombre de cada dibujo y toca el que empieza por esa letra. Desde el nivel 2 hay cuatro dibujos para elegir.",
        icons: ["sol", "luna", "estrella", "nube", "tierra", "cohete", "astronauta", "flor", "casa", "manzana", "pelota", "barco", "globo", "gato", "oso", "dado", "jupiter"] },
      { type: "maze", t: "LLEGA A LA NAVE", move: "PASOS DE ASTRONAUTA", sube: 1,
        say: "Llega a la nave. Arrastra el punto verde por los pasillos, sin atravesar las paredes.",
        you: "Como los otros laberintos, pero un nivel por delante: más grande y con más pasillos sin salida. Si se mete por uno, vuelve atrás por donde vino.",
        from: "astronauta", to: "ovni" },
      { type: "rows5", t: "TOCA EL DIFERENTE", move: "CHOCA ESAS CINCO", de: "diferente", sube: 1,
        say: "Toca el diferente. En la fila hay uno que no es igual que los demás.",
        you: "Como en el cuaderno del cohete, pero un nivel por delante: enseguida salen letras y números que se parecen (C y G, 6 y 9, M y N).",
        icons: ["cohete", "ovni", "estrella", "luna", "cometa", "astronauta", "sol", "tierra", "gato", "oso"] },
      { type: "dots", t: "UNE LOS PUNTOS", move: "GIRA COMO UN PLANETA",
        say: "Une los puntos. Empieza en el punto verde, sigue los números y vuelve al punto verde.",
        you: "Del punto verde al último número, diciendo cada uno, y vuelta al verde. Cada vez sale otra figura o se empieza por otro punto.",
        figs: ["gato", "camiseta", "seta", "pino", "barco", "casa"] },
      { type: "listen", t: "ESCUCHA Y HAZ", move: "UN ABRAZO FUERTE", sube: 1,
        say: "Escucha y haz.",
        you: "Como en los otros cuadernos, pero un nivel por delante: las órdenes tienen dos o tres pasos («Toca el gato, después la nave, después el Sol»). Con la oreja la vuelve a oír.",
        icons: ["cohete", "astronauta", "ovni", "tierra", "estrella", "luna", "sol", "gato", "pez", "manzana", "coche", "casa"] }
    ]
  }
];
