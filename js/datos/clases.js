// Las clases de la app y sus actividades. Aquí se añade una clase nueva o se cambia lo que sale en cada una.
"use strict";

// ---------- Las clases ----------
// Cada clase es un tema (vocales, números, animales…) con sus actividades. En «Para ti» la familia elige cuáles salen cada día.
// Una actividad es un tipo de TAREAS (app.js) más de dónde saca lo suyo: hoja(tipo, { lo que cambie }). Lo que dice la voz (say)
// y lo que lee el adulto en la guía (you) salen de TIPOS, salvo que la hoja ponga otra cosa. El movimiento de «Ahora, los dos»
// se reparte solo (MANDAS TÚ es el turno de que el niño lo invente).
const MOVES = ["5 SALTOS", "BAILA HASTA 10", "ESTATUA HASTA 5", "MANDAS TÚ", "DA 3 VUELTAS", "5 PASOS DE GIGANTE", "TOCA EL SUELO Y EL CIELO", "UN ABRAZO FUERTE", "PASOS DE ASTRONAUTA", "DE PUNTILLAS, SIN RUIDO", "3 PALMADAS FUERTES", "MANDAS TÚ", "A LA PATA COJA HASTA 5", "NADA COMO EN LA PISCINA", "CAMINA COMO UN ROBOT", "CHOCA ESAS CINCO", "GIRA COMO UN PLANETA", "RUGE COMO UN LEÓN"];
const TIPOS = {
  dots: { t: "UNE LOS PUNTOS", say: "Une los puntos. Empieza en el punto verde, sigue los números y vuelve al punto verde.",
    you: "Del punto verde al último número, diciendo cada uno, y vuelta al verde. Puede arrastrar el dedo de un punto a otro o tocarlos en orden; si levanta el dedo, lo apoya otra vez en el último y sigue desde ahí. Solo le dice que no si se salta un número. Cada vez sale otra figura o se empieza por otro punto." },
  missing: { t: "¿QUÉ LETRA FALTA?", say: "¿Qué letra falta?",
    you: "Decid el nombre del dibujo alargando los sonidos («SSS-ol»). Toca la letra o la arrastra hasta el hueco. En el nivel 1 falta siempre la primera letra; después, cualquiera." },
  paths: { t: "SIGUE EL CAMINO", say: "Sigue el camino. Arrastra el punto verde por la línea, hasta el final.",
    you: "Arrastra el punto verde por cada camino sin levantar el dedo. Si se sale, el punto le espera donde lo dejó. Con el nivel, los caminos se complican." },
  name: { t: "PONLE NOMBRE", say: "Ponle nombre. Arrastra el punto verde para escribir cada letra.",
    you: "Leed la palabra señalando cada letra. Cada letra se escribe arrastrando el punto verde, y solo avanza en el sentido en que se escribe." },
  count: { t: "¿CUÁNTOS HAY?", say: "¿Cuántos hay? Toca cada dibujo para contarlo y después toca el número.",
    you: "Que toque cada dibujo mientras cuenta en voz alta y después toque el número. Nivel 1, hasta 5; nivel 2, hasta 8; nivel 3, hasta 10." },
  lpath: { t: "SIGUE LA LETRA", say: "Sigue la letra.",
    you: "Empieza junto al punto verde y solo pasa por las casillas con la letra del título, tocándolas una a una o arrastrando el dedo. Cambian la letra y el camino." },
  colorkey: { t: "COLOREA CON LA CLAVE", say: "Colorea con la clave. Toca un color y después los dibujos que llevan su número.",
    you: "Cada número tiene su color, y cada vez le toca uno distinto: hay que mirar la clave de arriba. Primero toca un color y después los dibujos que llevan su número." },
  listen: { t: "ESCUCHA Y HAZ", say: "Escucha y haz.", oye: true,
    you: "La app dice una orden cada vez («Toca la nube y después la flor»), siempre distinta; con la oreja la vuelve a oír. Sin voz («Solo por escrito», o un aparato que no habla) esta actividad no sale: no se entiende sin oírla." },
  maze: { t: "LABERINTO", say: "Laberinto. Arrastra el punto verde por los pasillos, sin atravesar las paredes.",
    you: "Arrastra el punto verde por los pasillos hasta el otro dibujo. La raya la hace él: el punto sigue a su dedo, las paredes no le dejan pasar y lo que dibuja se queda hasta el final, también lo de los pasillos sin salida, para que vea por dónde ha ido. Si se mete por uno, vuelve atrás por donde vino. El laberinto es nuevo cada vez y crece con el nivel." },
  match: { t: "UNE LOS IGUALES", say: "Une los iguales. Arrastra el dedo de cada dibujo al que es igual.",
    you: "Arrastra el dedo de cada cosa de la izquierda a la suya de la derecha, o toca primero una y después la otra." },
  rows5: { t: "TOCA EL DIFERENTE", say: "Toca el diferente. En la fila hay uno que no es igual que los demás.",
    you: "En cada fila hay uno que no es igual que los demás. Nivel 1, dibujos; después, letras y números que se parecen (C y G, 6 y 9)." },
  series: { t: "¿CUÁL SIGUE?", say: "¿Cuál sigue? Di la fila en voz alta y toca el dibujo que va en el hueco.",
    you: "Decid la fila en voz alta («luna, estrella, luna…»). ¿Cuál toca en el hueco? Lo toca o lo arrastra. Nivel 1: de dos en dos; después, series de tres y con un dibujo de sobra." },
  numrow: { t: "¿QUÉ NÚMERO FALTA?", say: "¿Qué número falta? Cuenta señalando cada cuadro y toca el número que falta.",
    you: "Contad en voz alta señalando cada cuadro; toca el número que falta o lo arrastra al hueco. Desde el nivel 2 hay filas que cuentan hacia atrás." },
  more: { t: "¿DÓNDE HAY MÁS?", say: "¿Dónde hay más? Cuenta los dos grupos y toca el que tiene más.",
    you: "Cuenta los dos grupos y toca el recuadro que tiene más. Con el nivel las cantidades se parecen y, en el 3, a veces pregunta dónde hay menos." },
  suma: { t: "JUNTA Y CUENTA", say: "Junta y cuenta.",
    you: "«Tienes dos manzanas y te dan una más. ¿Cuántas tienes ahora?» La voz cuenta la historia (sin voz, sale escrita). Que toque los dibujos para contarlos todos y después el número. Nivel 1, hasta 5; nivel 2, hasta 8; nivel 3, hasta 10." },
  cifra: { t: "ESCRIBE EL NÚMERO", say: "Escribe el número. Cuenta los dibujos y arrastra el punto verde.",
    you: "Arriba están los dibujos para contar y debajo, el número en grande. Lo escribe arrastrando el punto verde, que solo avanza en el sentido en que se escribe." },
  memo: { t: "PAREJAS", say: "Parejas. Toca dos tarjetas para darles la vuelta y busca las que son iguales.",
    you: "Las tarjetas están boca abajo. Toca dos: si son iguales se quedan a la vista; si no, se vuelven a esconder y hay que acordarse de dónde estaban. Nivel 1, ocho tarjetas; después, doce." },
  inicial: { t: "EMPIEZA POR…", say: "Empieza por…",
    you: "Arriba hay una letra. Decid el nombre de cada dibujo y toca el que empieza por esa letra. Desde el nivel 2 hay cuatro dibujos para elegir." },
  traza: { t: "ESCRIBE LA LETRA", say: "Escribe la letra. Arrastra el punto verde.",
    you: "La letra sale en grande, con un dibujo que empieza por ella. La escribe arrastrando el punto verde, trazo a trazo y en su orden: solo avanza en el sentido en que se escribe." },
  cuento: { t: "CUENTO", say: "Vamos a leer un cuento.",
    you: "El protagonista es su compañero. Cada frase se lee tocando sus palabras en orden, de izquierda a derecha (el punto verde marca cuál toca), y después casi siempre hay algo que hacer en el dibujo: tocar, arrastrar una cosa hasta el círculo verde, poner estrellas o flores. Nivel 1: la voz lee la frase primero. Nivel 2: la voz dice cada palabra que toca. Nivel 3: lee él solo y la voz se lo confirma al final." },
  clasifica: { t: "¿POR DÓNDE VA?", say: "¿Por dónde va? Lleva cada dibujo a su sitio: la tierra, el agua o el aire.",
    you: "Sale un dibujo cada vez y abajo hay tres sitios: el camino (la tierra), las olas (el agua) y la nube (el aire). Lo arrastra a su sitio o toca el sitio. Hablad de por qué: «el barco va por el agua porque flota»." },
  silaba: { t: "¿POR QUÉ SÍLABA EMPIEZA?", say: "¿Por qué sílaba empieza? Di el nombre del dibujo y toca su primera sílaba.",
    you: "El paso de las letras sueltas a leer: decid la palabra dando una palmada por sílaba («PA-TO») y toca la primera. Nivel 1: las otras sílabas empiezan por otra letra. Después pueden empezar igual (PA y PE), que obliga a fijarse en la vocal." },
  lee: { t: "LEE Y TOCA", say: "Lee la palabra y toca su dibujo.",
    you: "Hay una palabra escrita y varios dibujos: toca el de la palabra. La voz no la dice hasta que acierta; si se atasca unos segundos, o toca a su compañero, se la dice. Nivel 1: palabras de hasta cuatro letras y dibujos que empiezan por letras distintas. Después, palabras más largas y dibujos que empiezan igual." },
  puzle: { t: "PUZLE", say: "Puzle. Lleva cada pieza a su sitio.",
    you: "Un dibujo partido en piezas, como un puzle de cartón: arrastra cada una desde la bandeja hasta su sitio en el tablero. Si es la suya, encaja; si la suelta en el hueco de otra, vuelve a la bandeja. Todas llevan un trozo del marco; las de las esquinas, con dos lados rectos, son las más fáciles para empezar. Nivel 1: cuatro piezas y el dibujo se ve debajo, en clarito. Nivel 2: seis piezas. Nivel 3: ocho piezas, con dos dibujos, y debajo solo queda la forma de cada hueco; la tarjeta entera sale aparte, en pequeño, para mirarla." }
};
let turno = 0;
const hoja = (type, extra = {}) => ({ type, ...TIPOS[type], move: MOVES[turno++ % MOVES.length], ...extra });
// Los puzles de la clase de puzles: el número de piezas es fijo (4, 6, 8 o 10) y con el nivel cambia la ayuda.
// En los de dos dibujos (8 y 10) no van los dibujos altos y estrechos (el cohete, el conejo, el árbol): dejarían piezas casi vacías.
// n: cuántas piezas; num: el número con letras, para la voz; como: lo que tiene de particular, para quien acompaña
const puzleDe = (n, num, como, icons) => hoja("puzle", { t: `PUZLE DE ${n} PIEZAS`, say: `Puzle de ${num} piezas. Lleva cada pieza a su sitio.`, piezas: n, icons,
  you: `${como} Aquí las piezas son siempre ${num}: con el nivel cambia la ayuda. Nivel 1: el dibujo se ve debajo, en clarito. Nivel 2: debajo solo queda la forma de cada hueco, y la tarjeta entera sale aparte, en pequeño, para mirarla. Nivel 3: el tablero está vacío, sin los huecos marcados: hay que fijarse en la tarjeta pequeña.` });

const CUADERNOS = [
  { id: "vocales", n: 1, title: "LAS VOCALES", name: "Las vocales", icon: "A",
    facts: ["Son cinco: A, E, I, O, U. Decidlas alargándolas, como cantando: «AAAA».", "Buscad vocales en lo que tengáis a mano: un cartel, un cuento, su nombre.", "Con la boca se ven: bien abierta en la A, sonrisa en la I, redonda en la O."],
    sheets: [
      hoja("traza", { t: "ESCRIBE LA VOCAL", say: "Escribe la vocal. Arrastra el punto verde.", de: "letra", letters: "AEIOU", icons: [...DIBUJOS, "ovalo"] }),
      hoja("rows5", { t: "TOCA LA VOCAL", say: "Toca la letra.", de: "letra", letters: "AEIOU", you: "Hay que tocar la vocal del título todas las veces que salga en la fila (una, dos o tres). Las demás se le parecen cada vez más." }),
      hoja("missing", { t: "¿QUÉ VOCAL FALTA?", falta: "vocal", words: ["sol", "luna", "casa", "oso", "pato", "gato", "mesa", "uva", "pez", "tren", "bici", "rana", "nube", "flor", "coche", "globo", "perro", "leon"],
        you: "Falta siempre una vocal, y las tres fichas son vocales. Decid la palabra despacio para oír cuál es («LLL-UUU-NA»)." }),
      hoja("inicial", { letras: "AEIOU", icons: [...DIBUJOS, "ovalo"], you: "Arriba hay una vocal. Decid el nombre de cada dibujo y toca el que empieza por ella: A de árbol, E de estrella, I de iglú, O de oso, U de uva." }),
      hoja("lpath", { t: "SIGUE LA VOCAL", letters: "AEIOU", from: "oso", to: "uva" }),
      hoja("memo", { t: "PAREJAS DE VOCALES", icons: ["A", "E", "I", "O", "U", "Á"] }),
      hoja("listen", { icons: ["A", "E", "I", "O", "U", "M"], you: "La app dice qué letras tocar y en qué orden («Toca la a y después la o»). Con la oreja la vuelve a oír." }),
      hoja("name", { words: ["oso", "uva", "pato", "mesa", "luna", "sol", "casa", "rana"] })
    ] },
  { id: "letras", n: 2, title: "LAS LETRAS", name: "Las letras", icon: "M",
    facts: ["En el cole escriben en mayúscula. Aquí salen en el orden en que cuesta menos trazarlas: L, T, P, M, S…", "Más que el nombre de la letra, importa cómo suena: «MMM» de mamá, «SSS» de sol.", "Su nombre es la mejor palabra para empezar: buscad sus letras por todas partes."],
    sheets: [
      hoja("traza", { de: "letra", letters: "LTPMSNDFCBRGJVZ", icons: DIBUJOS }),
      hoja("rows5", { t: "TOCA LA LETRA", say: "Toca la letra.", de: "letra", letters: "LTPMSNC", you: "Hay que tocar la letra del título todas las veces que salga en la fila. Las demás se le parecen cada vez más." }),
      hoja("missing", { words: DIBUJOS }),
      hoja("inicial", { icons: DIBUJOS }),
      hoja("lpath", { letters: "LTPMSNC", from: "gato", to: "casa" }),
      hoja("match", { t: "UNE CON SU LETRA", say: "Une con su letra. Di el nombre de cada dibujo y arrastra el dedo hasta la letra por la que empieza.", de: "letra", icons: DIBUJOS,
        you: "Decid el nombre de cada dibujo. Arrastra el dedo de cada uno a la letra por la que empieza, o toca primero uno y después la otra." }),
      hoja("name", { words: ["sol", "pato", "mesa", "tren", "luna", "gato", "casa", "perro", "leon", "coche", "barco", "pelota", "tortuga", "mariposa"] }),
      hoja("memo", { t: "PAREJAS DE LETRAS", icons: [..."LTPMSNDFCBRG"] }),
      hoja("silaba", { icons: DIBUJOS }),
      hoja("lee", { words: ["sol", "pato", "mesa", "luna", "gato", "casa", "oso", "pez", "tren", "uva", "rana", "dado", "seta", "nube", "flor", "bici", "leon", "coche", "perro", "barco", "pelota", "conejo", "cohete", "camion", "pajaro", "manzana", "tortuga", "autobus", "mariposa", "estrella"] })
    ] },
  { id: "numeros", n: 3, title: "LOS NÚMEROS", name: "Los números", icon: 3,
    facts: ["Contar es tocar: un dedo, un número. Que toque cada cosa mientras dice el número.", "El último número que dice es cuántos hay: preguntádselo al acabar («¿cuántos son?»).", "Contad de todo: escalones, cucharas, coches aparcados."],
    sheets: [
      hoja("cifra", { icons: ["estrella", "manzana", "pelota", "pez", "globo", "leon", "coche"] }),
      hoja("count", { icons: [...ANIMALES, "manzana", "pelota", "coche", "estrella"] }),
      hoja("numrow"),
      hoja("match", { t: "UNE CADA NÚMERO", say: "Une cada número. Cuenta los dibujos de cada grupo y arrastra el dedo desde su número.", de: "cantidad", icons: ["estrella", "manzana", "pelota", "pez", "leon"],
        you: "Cuenta los dibujos de cada grupo y arrastra el dedo de cada número al grupo que tiene esa cantidad." }),
      hoja("numrow", { t: "CUENTA ATRÁS", say: "Cuenta atrás. Di los números señalando cada cuadro y toca el que falta.", atras: true, you: "Antes de despegar se cuenta al revés: 5, 4, 3, 2, 1. Decidlo señalando cada cuadro; toca el número que falta o lo arrastra al hueco." }),
      hoja("dots", { figs: ["estrella", "leon", "casa", "barco", "corazon", "pez", "pino", "cohete", "luna"] }),
      hoja("memo", { t: "PAREJAS DE NÚMEROS", icons: [1, 2, 3, 4, 5, 6, 7, 8, 9] }),
      hoja("listen", { icons: [1, 2, 3, 4, 5, 6, 7, 8, 9], you: "La app dice qué números tocar y en qué orden («Toca el tres y después el siete»). Con la oreja la vuelve a oír." })
    ] },
  { id: "cuentas", n: 4, title: "LAS CUENTAS", name: "Las cuentas", icon: "mas",
    facts: ["Las cuentas, a esta edad, son historias: «tienes dos manzanas y te dan una más».", "Hacedlas con cosas de verdad antes que en la pantalla: galletas, piezas, calcetines.", "Sumar es juntar y contar todo; quitar es contar lo que queda. No hace falta más por ahora."],
    sheets: [
      hoja("suma", { de: "mas", icons: ["manzana", "pelota", "pez", "globo", "coche", "estrella", "flor", "pato", "leon"] }),
      hoja("more", { icons: ["estrella", "pez", "globo", "coche", "flor", "pato", "manzana", "leon"] }),
      hoja("suma", { t: "¿CUÁNTOS QUEDAN?", say: "¿Cuántos quedan?", de: "menos", icons: ["globo", "manzana", "pez", "pelota", "pato", "coche", "leon"],
        you: "«Tienes cuatro globos y se van dos. ¿Cuántos quedan?» Los que se van salen tachados. Que toque los que quedan para contarlos y después el número." }),
      hoja("count", { sube: 1, icons: ["estrella", "manzana", "pelota", "pez", "globo", "leon"], you: "Contar, un nivel por delante: empieza hasta 8 y enseguida hasta 10." }),
      hoja("match", { t: "UNE CADA NÚMERO", say: "Une cada número. Cuenta los dibujos de cada grupo y arrastra el dedo desde su número.", de: "cantidad", sube: 1, icons: ["estrella", "manzana", "pelota", "pez"],
        you: "Cuenta los dibujos de cada grupo y arrastra el dedo de cada número al grupo que tiene esa cantidad. Aquí, con cantidades más grandes." }),
      hoja("numrow", { sube: 1, you: "El número que falta, un nivel por delante: el hueco puede estar al principio o al final y hay filas que cuentan hacia atrás." })
    ] },
  { id: "formas", n: 5, title: "LAS FORMAS", name: "Las formas", icon: "formas",
    facts: ["Círculo, cuadrado, triángulo y rectángulo: buscadlos en casa (un plato, una ventana, un tejado, una puerta).", "Dibujar formas con el dedo en el aire, en la arena o en el vaho del cristal también cuenta.", "Casi todo se puede dibujar juntando formas: una casa, un sol, un coche."],
    sheets: [
      hoja("traza", { t: "TRAZA LA FORMA", say: "Traza la forma. Arrastra el punto verde.", de: "forma", shapes: ["palo", "raya", "circulo", "cruz", "cuadrado", "triangulo", "inclinada", "equis"],
        you: "Las formas de antes de las letras: palos, rayas, círculo, cruz, cuadrado, triángulo. Las traza arrastrando el punto verde." }),
      hoja("rows5", { de: "diferente", dibujos: true, icons: FORMAS, you: "En cada fila hay una forma que no es igual que las demás." }),
      hoja("series", { icons: FORMAS }),
      hoja("match", { t: "¿DE QUIÉN ES LA SOMBRA?", say: "¿De quién es la sombra? Arrastra el dedo de cada sombra a su forma.", de: "sombra", icons: ["circulo", "cuadrado", "triangulo", "rectangulo", "rombo", "ovalo", "corazon", "estrella"],
        you: "A la izquierda, las formas rellenas; a la derecha, solo el borde. Arrastra el dedo de cada una a la suya." }),
      hoja("count", { icons: FORMAS }),
      hoja("memo", { t: "PAREJAS DE FORMAS", icons: FORMAS }),
      hoja("rows5", { t: "TOCA EL MÁS GRANDE", say: "Toca el más grande.", de: "grande", icons: FORMAS, you: "En cada fila hay cinco tamaños: toca solo el más grande. Con el nivel se parecen más y, en el 3, a veces pide el más pequeño." }),
      hoja("listen", { icons: FORMAS }),
      hoja("puzle", { icons: FORMAS, you: "Una forma partida en piezas, como un puzle de cartón: arrastra cada una desde la bandeja hasta su sitio. Al juntarlas se ve de qué está hecha: los trozos curvos hacen un círculo y las cuatro esquinas, un cuadrado. Nivel 1: cuatro piezas y la forma se ve debajo, en clarito. Nivel 2: seis piezas. Nivel 3: ocho piezas, con dos formas, y debajo solo queda el hueco de cada una, con la tarjeta entera aparte, en pequeño." })
    ] },
  { id: "espacio", n: 6, title: "LOS PLANETAS", name: "Los planetas", icon: "saturno",
    facts: ["Alrededor del Sol giran ocho planetas. Nosotros vivimos en la Tierra, el tercero.", "Júpiter es el más grande de todos y Saturno tiene unos anillos enormes.", "La Luna da vueltas alrededor de la Tierra y no tiene luz propia: brilla porque la ilumina el Sol."],
    sheets: [
      hoja("match", { t: "UNE CON SU LETRA", say: "Une con su letra. Di el nombre de cada dibujo y arrastra el dedo hasta la letra por la que empieza.", de: "letra", icons: ["tierra", "saturno", "jupiter", "luna", "cohete", "estrella", "nube", "astronauta"],
        you: "Dile los nombres: la Tierra, Saturno (el de los anillos), Júpiter (el de las rayas)… Arrastra el dedo de cada uno a la letra por la que empieza." }),
      hoja("rows5", { t: "TOCA EL MÁS GRANDE", say: "Toca el más grande.", de: "grande", icons: ["jupiter", "tierra", "saturno", "luna", "sol"], you: "En cada fila hay cinco tamaños: toca solo el más grande. En el nivel 3, a veces pide el más pequeño." }),
      hoja("maze", { t: "LLEGA A LA LUNA", from: ["cohete", "astronauta", "ovni"], to: ["luna", "tierra", "saturno", "estrella"] }),
      hoja("name", { words: ["luna", "sol", "tierra", "cohete", "cometa", "saturno", "jupiter", "estrella"] }),
      hoja("lpath", { letters: "TSL", from: "cohete", to: "tierra" }),
      hoja("colorkey", { scenes: ["planetas", "cohete", "campo", "barco"] }),
      hoja("dots", { figs: ["luna", "estrella", "cohete", "rayo", "corona"] }),
      hoja("listen", { icons: ESPACIO })
    ] },
  { id: "transportes", n: 7, title: "LOS TRANSPORTES", name: "Los transportes", icon: "coche",
    facts: ["Unos van por tierra (coche, tren, bici), otros por el agua (barco) y otros por el aire (avión, helicóptero).", "Por la calle, jugad a decir quién ve antes un autobús, una moto o un camión.", "¿Cuántas ruedas tiene? Una bici, dos; un coche, cuatro. Contadlas."],
    sheets: [
      hoja("count", { icons: TRANSPORTES }),
      hoja("missing", { words: ["coche", "tren", "avion", "barco", "bici", "autobus", "camion", "cohete"] }),
      hoja("maze", { t: "LLEGA A CASA", from: ["coche", "bici", "autobus", "camion", "tren"], to: ["casa", "iglu", "arbol"] }),
      hoja("name", { words: ["tren", "bici", "coche", "barco", "avion", "cohete", "camion", "autobus"] }),
      hoja("series", { icons: TRANSPORTES }),
      hoja("memo", { t: "BUSCA LOS DOS IGUALES", de: "vista", icons: TRANSPORTES, say: "Busca los dos iguales.",
        you: "Las tarjetas están a la vista. Arriba, con el borde verde, sale la pareja que hay que buscar, y la voz la dice. Hay que encontrar las dos entre todas." }),
      hoja("match", { t: "¿DE QUIÉN ES LA SOMBRA?", say: "¿De quién es la sombra? Arrastra el dedo de cada sombra a su dibujo.", de: "sombra", icons: ["coche", "avion", "barco", "bici", "helicoptero", "cohete"],
        you: "A la izquierda, las sombras; a la derecha, los dibujos. Arrastra el dedo de cada sombra a su dibujo." }),
      hoja("listen", { icons: TRANSPORTES }),
      hoja("clasifica", { grupos: POR_DONDE, icons: TRANSPORTES })
    ] },
  { id: "animales", n: 8, title: "LOS ANIMALES", name: "Los animales", icon: "leon",
    facts: ["Cada uno hace su ruido: imitadlos (el león ruge, el pato hace cuac, la rana croa).", "¿Dónde vive cada uno? El pez, en el agua; el pájaro, en el árbol; el león, en la sabana.", "Y cómo se mueve: el conejo salta, la tortuga va despacio, la mariposa vuela."],
    sheets: [
      hoja("count", { icons: ANIMALES }),
      hoja("missing", { words: ANIMALES }),
      hoja("maze", { t: "LLEGA A CASA", from: ANIMALES, to: ["casa", "arbol", "flor", "manzana"] }),
      hoja("name", { words: ["leon", "gato", "oso", "pato", "pez", "rana", "perro", "conejo", "pajaro", "tortuga", "mariposa"] }),
      hoja("memo", { t: "BUSCA LA PAREJA", de: "dicho", icons: ANIMALES, say: "Busca la pareja.",
        you: "Las tarjetas están boca abajo. Arriba, con el borde verde, sale la pareja que hay que buscar, y la voz la dice. Puede levantar las que quiera para mirar: las que no son se vuelven a esconder solas y no cuentan como fallo." }),
      hoja("match", { t: "¿DE QUIÉN ES LA SOMBRA?", say: "¿De quién es la sombra? Arrastra el dedo de cada sombra a su dibujo.", de: "sombra", icons: ["leon", "gato", "perro", "pato", "pajaro", "pez", "mariposa", "tortuga"],
        you: "A la izquierda, las sombras; a la derecha, los dibujos. Arrastra el dedo de cada sombra a su dibujo." }),
      hoja("dots", { figs: ["leon", "gato", "pez", "seta", "pino"] }),
      hoja("listen", { icons: ANIMALES }),
      hoja("clasifica", { grupos: POR_DONDE, icons: ANIMALES, say: "¿Por dónde va? Lleva cada animal a su sitio: la tierra, el agua o el aire.",
        you: "Sale un animal cada vez y abajo hay tres sitios: el camino (los que andan por la tierra), las olas (los que nadan) y la nube (los que vuelan). Lo arrastra a su sitio o toca el sitio." }),
      hoja("puzle", { icons: ANIMALES })
    ] },
  { id: "juegos", n: 9, title: "PUNTOS Y LABERINTOS", name: "Puntos, laberintos y parejas", icon: "laberinto",
    facts: ["Son los juegos de mirar bien y pensar antes de mover el dedo.", "En las parejas, decid en voz alta lo que sale en cada tarjeta: nombrarlo ayuda a recordarlo.", "En los laberintos, primero se mira el camino con los ojos y después se hace con el dedo."],
    sheets: [
      hoja("dots", { figs: Object.keys(FIGURAS) }),
      hoja("maze", { from: [...ANIMALES, "coche", "cohete", "astronauta"], to: ["casa", "luna", "arbol", "estrella", "manzana"] }),
      hoja("memo", { t: "BUSCA LOS DOS IGUALES", de: "vista", icons: DIBUJOS,
        you: "Para fijarse en los detalles: las tarjetas están a la vista. Arriba, con el borde verde, sale la pareja que hay que buscar, y la voz la dice («Busca los dos gatos»). Hay que encontrar las dos entre todas, y algunas se parecen. Nivel 1, ocho tarjetas; después, doce." }),
      hoja("dots", { figs: ["corazon", "camiseta", "seta", "corona", "rayo", "gato", "leon", "barco", "casa"] }),
      hoja("maze", { t: "LABERINTO GRANDE", sube: 1, from: [...ANIMALES, "coche", "cohete", "astronauta"], to: ["casa", "luna", "arbol", "estrella", "manzana"],
        you: "Un laberinto un nivel por delante: más grande y con más pasillos sin salida. Si se mete por uno, vuelve atrás por donde vino." }),
      hoja("memo", { t: "BUSCA LA PAREJA", de: "dicho", icons: DIBUJOS,
        you: "Las tarjetas están boca abajo. Arriba, con el borde verde, sale la pareja que hay que buscar, y la voz la dice («Busca los dos leones»). Puede levantar las que quiera para mirar: las que no son se vuelven a esconder solas y no cuentan como fallo; solo se quedan a la vista las dos que se piden. Nivel 1, ocho tarjetas; después, doce." }),
      hoja("memo", { icons: DIBUJOS }),
      hoja("colorkey", { scenes: ["cohete", "barco", "campo", "planetas"] })
    ] },
  // Los puzles, de menos a más piezas. Con el rato de cuatro tareas salen los cuatro seguidos
  { id: "puzles", n: 10, title: "LOS PUZLES", name: "Los puzles", icon: "puzle",
    facts: ["Un puzle se empieza por las esquinas, que tienen dos lados rectos, y se sigue por el borde.", "Antes de mover una pieza, que diga qué ve en ella: «una oreja», «una rueda», «un trozo de marco amarillo».", "Con los puzles de cartón pasa lo mismo: vale más uno de pocas piezas hecho muchas veces que uno enorme a medias."],
    sheets: [
      puzleDe(4, "cuatro", "Una forma en cuatro piezas, todas de esquina: el más fácil.", FORMAS),
      puzleDe(6, "seis", "Un animal en seis piezas: cuatro esquinas y dos del borde.", ANIMALES),
      puzleDe(8, "ocho", "Dos transportes, uno al lado del otro, en ocho piezas. Ayuda separar primero las de cada dibujo: cada uno va dentro de su marco, casi siempre de otro color.", TRANSPORTES.filter(k => k !== "cohete")),
      puzleDe(10, "diez", "Dos dibujos, uno al lado del otro, en diez piezas: el más largo. Las dos piezas del centro llevan el marco de los dos dibujos.", ["sol", "casa", "luna", "estrella", "seta", "manzana", "pelota", ...ANIMALES.filter(k => k !== "conejo")])
    ] },
  { id: "cuentos", n: 11, title: "LOS CUENTOS", name: "Los cuentos", icon: "libro", rato: 1,
    facts: ["Leer empieza por seguir las palabras con el dedo, de izquierda a derecha. Eso es lo que hace aquí.", "Las frases son cortas y se repiten a propósito: así, a la tercera, ya «lee» la primera palabra él solo.", "Al acabar, pedidle que os cuente el cuento con sus palabras. Y seguid leyéndole cuentos de verdad cada día."],
    sheets: [
      hoja("cuento", { t: "EL VIAJE", cuento: "viaje" }),
      hoja("cuento", { t: "BUENAS NOCHES", cuento: "noche" }),
      hoja("cuento", { t: "EL JARDÍN", cuento: "jardin" }),
      hoja("cuento", { t: "LA CASA", cuento: "casa", you: "Un cuento que se construye con formas: lee «PON UN CUADRADO» y tiene que coger el cuadrado. Al final su compañero vive en la casa y planta flores." })
    ] }
];
