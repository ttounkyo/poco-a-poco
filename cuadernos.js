// Los cuadernos de la app «Poco a poco». Son las mismas hojas que en papel (poco-1-el-sol.html…) con lo que cambia
// en pantalla: `say` (lo que dice la voz al empezar), `you` (qué hay que hacer, para la guía de quien acompaña)
// y los datos de las tareas que no se hacen igual con el dedo: colorkey lleva `parts` y listen, `orders`.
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
        say: "Une los puntos. Empieza en el punto verde, sigue los números hasta el diez y vuelve al punto verde.",
        you: "Del punto verde al 10, diciendo cada número, y vuelta al 1: sale una estrella, como el Sol. Puede arrastrar el dedo de un punto a otro o tocarlos en orden.",
        h: 130, c: [92, 70], pts: [[92, 18], [104.9, 52.2], [141.5, 53.9], [112.9, 76.8], [122.6, 112.1], [92, 92], [61.4, 112.1], [71.1, 76.8], [42.5, 53.9], [79.1, 52.2]] },
      { type: "missing", t: "¿QUÉ LETRA FALTA?", move: "BAILA HASTA 10",
        say: "¿Qué letra falta? Di el nombre del dibujo y toca la letra con la que empieza.",
        you: "Decid el nombre del dibujo alargando el principio («SSS-ol»). Toca la letra o la arrastra hasta el hueco: SOL, NUBE y FLOR.",
        items: [["sol", "SOL"], ["nube", "NUBE"], ["flor", "FLOR"]] },
      { type: "paths", t: "LLEVA LA LUZ", move: "ESTÍRATE COMO EL SOL",
        say: "Lleva la luz. Arrastra el punto verde por el camino, hasta el final.",
        you: "El Sol manda su luz. Arrastra el punto verde por cada camino sin levantar el dedo. Si se sale, el punto le espera donde lo dejó.",
        rows: [["sol", "flor", "recto"], ["sol", "arbol", "olas"], ["sol", "casa", "picos"]] },
      { type: "name", t: "PONLE NOMBRE", move: "MANDAS TÚ",
        say: "Ponle nombre. Arrastra el punto verde para escribir cada letra.",
        you: "Leed SOL señalando cada letra. Cada letra se escribe arrastrando el punto verde, y solo avanza en el sentido en que se escribe.",
        icon: "sol", word: "SOL" },
      { type: "count", t: "¿CUÁNTOS HAY?", move: "DA 3 VUELTAS",
        say: "¿Cuántos hay? Toca cada dibujo para contarlo y después toca el número.",
        you: "Que toque cada dibujo mientras cuenta en voz alta y después toque el número.",
        items: [["sol", 2], ["flor", 5], ["nube", 3]] },
      { type: "lpath", t: "SIGUE LA S", move: "5 PASOS DE GIGANTE",
        say: "Sigue la ese. Empieza en el punto verde y toca solo las casillas que tienen la ese.",
        you: "La flor busca el Sol. Empieza junto al punto verde y solo pasa por casillas con la S, tocándolas una a una o arrastrando el dedo.",
        letter: "S", others: "AEIOULTMP", seed: 5, from: "flor", to: "sol",
        path: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3], [3, 4], [4, 4], [4, 5]] },
      // parts: [número, forma que se colorea, dónde va el número (x, y) y su alto]; extra: lo que no se colorea
      { type: "colorkey", t: "COLOREA CON LA CLAVE", move: "ESTATUA HASTA 5",
        say: "Colorea con la clave. Toca un color y después los dibujos que llevan su número.",
        you: "Cada número tiene su color. Primero toca un color de arriba y después los dibujos que llevan su número.",
        key: [["AMARILLO", "#f2c230"], ["AZUL", "#1f7fc0"], ["VERDE", "#3fa66b"]], h: 136,
        extra: `<path d="M60 34H67M53.6 49.6L58.5 54.5M38 56V63M22.4 49.6L17.5 54.5M16 34H9M22.4 18.4L17.5 13.5M38 12V5M53.6 18.4L58.5 13.5"/><path d="M146 99.4V80.6M154 80.6V101.2"/>`,
        parts: [
          [1, `<circle cx="38" cy="34" r="17"/>`, 38, 34],
          [2, `<path d="M84 46H128A11 11 0 0 0 129 24A15 15 0 0 0 102 20A16 16 0 0 0 84 46Z"/>`, 108, 34],
          [2, `<path d="M66 84H96A8 8 0 0 0 97 68A11 11 0 0 0 77 66A11 11 0 0 0 66 84Z"/>`, 82, 75.5, 7],
          [3, `<path d="M4 132V112C40 84 120 84 180 112V132Z"/>`, 70, 115],
          [3, `<circle cx="150" cy="62" r="19"/>`, 150, 62]
        ] },
      // orders: lo que dice la voz y qué dibujos hay que tocar, en ese orden
      { type: "listen", t: "ESCUCHA Y HAZ", move: "UN ABRAZO FUERTE",
        say: "Escucha y haz.",
        you: "La app dice una orden cada vez; si pasa un buen rato la repite una sola vez, y con la oreja la oye cuando quiera. Si no se oye o prefieres decirla tú, quita la voz en esta página: la orden sale escrita bajo el título. 1: Toca el Sol. 2: Toca la nube y después la flor. 3: Toca la casa y después la estrella.",
        icons: ["sol", "nube", "flor", "casa", "arbol", "estrella"],
        orders: [
          { say: "Toca el sol.", want: ["sol"] },
          { say: "Toca la nube y después la flor.", want: ["nube", "flor"] },
          { say: "Toca la casa y después la estrella.", want: ["casa", "estrella"] }
        ] }
    ]
  }
];
