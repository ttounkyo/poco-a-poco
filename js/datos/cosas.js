// Cada dibujo con su artículo, su palabra y su plural (COSAS), y las listas de dibujos por tema.
// La voz solo dice palabras que salen de aquí.
"use strict";

// Cada dibujo con su artículo, su palabra, su plural y, si la voz lo llama de otra manera, cómo lo dice
const COSAS = {
  sol: ["el", "SOL", "SOLES"], luna: ["la", "LUNA", "LUNAS"], lunallena: ["la", "LUNA", "LUNAS", "LUNA LLENA"], medialuna: ["la", "LUNA", "LUNAS", "MEDIA LUNA"],
  estrella: ["la", "ESTRELLA", "ESTRELLAS"], nube: ["la", "NUBE", "NUBES"], tierra: ["la", "TIERRA", "TIERRAS"],
  saturno: ["", "SATURNO", "SATURNOS"], jupiter: ["", "JÚPITER", "JÚPITER"],
  cohete: ["el", "COHETE", "COHETES"], astronauta: ["el", "ASTRONAUTA", "ASTRONAUTAS"], cometa: ["el", "COMETA", "COMETAS"], ovni: ["la", "NAVE", "NAVES"],
  flor: ["la", "FLOR", "FLORES"], casa: ["la", "CASA", "CASAS"], arbol: ["el", "ÁRBOL", "ÁRBOLES"], cama: ["la", "CAMA", "CAMAS"],
  manzana: ["la", "MANZANA", "MANZANAS"], pelota: ["la", "PELOTA", "PELOTAS"], pez: ["el", "PEZ", "PECES"], coche: ["el", "COCHE", "COCHES"],
  barco: ["el", "BARCO", "BARCOS"], globo: ["el", "GLOBO", "GLOBOS"], gato: ["el", "GATO", "GATOS"], pato: ["el", "PATO", "PATOS"],
  oso: ["el", "OSO", "OSOS"], leon: ["el", "LEÓN", "LEONES"], robot: ["el", "ROBOT", "ROBOTS"], marciano: ["el", "MARCIANO", "MARCIANOS"],
  perro: ["el", "PERRO", "PERROS"], conejo: ["el", "CONEJO", "CONEJOS"], pajaro: ["el", "PÁJARO", "PÁJAROS"], rana: ["la", "RANA", "RANAS"],
  mariposa: ["la", "MARIPOSA", "MARIPOSAS"], tortuga: ["la", "TORTUGA", "TORTUGAS"],
  avion: ["el", "AVIÓN", "AVIONES"], tren: ["el", "TREN", "TRENES"], bici: ["la", "BICI", "BICIS"], autobus: ["el", "AUTOBÚS", "AUTOBUSES"],
  camion: ["el", "CAMIÓN", "CAMIONES"], helicoptero: ["el", "HELICÓPTERO", "HELICÓPTEROS"],
  circulo: ["el", "CÍRCULO", "CÍRCULOS"], cuadrado: ["el", "CUADRADO", "CUADRADOS"], triangulo: ["el", "TRIÁNGULO", "TRIÁNGULOS"],
  rectangulo: ["el", "RECTÁNGULO", "RECTÁNGULOS"], rombo: ["el", "ROMBO", "ROMBOS"], ovalo: ["el", "ÓVALO", "ÓVALOS"], corazon: ["el", "CORAZÓN", "CORAZONES"],
  iglu: ["el", "IGLÚ", "IGLÚS"], uva: ["la", "UVA", "UVAS"], mesa: ["la", "MESA", "MESAS"], seta: ["la", "SETA", "SETAS"], dado: ["el", "DADO", "DADOS"]
};


// El color de cada dibujo: suave, con el borde oscuro de siempre. Con el color «tinta» elegido salen en blanco y negro.
const COLOR = {
  sol: "#ffd95a", luna: "#ffeaa0", lunallena: "#ffeaa0", medialuna: "#ffeaa0", estrella: "#ffd95a", nube: "#ffffff", tierra: "#9fd3f5", saturno: "#f7c98b", jupiter: "#f5b48a",
  cohete: "#ff9e91", astronauta: "#e3e8f4", cometa: "#ffd95a", ovni: "#c9b8f0", flor: "#f9b6cf", casa: "#ffc48a", arbol: "#9ad79f", cama: "#b9c9f7",
  manzana: "#f58f8f", pelota: "#ffb38a", pez: "#7fd0c4", coche: "#ff8f8a", barco: "#9ccdf2", globo: "#f79ac0", gato: "#ffcf8f", pato: "#ffe26b", oso: "#c9a98e", mesa: "#d9b38c",
  seta: "#f49a8f", dado: "#ffffff", leon: "#f6c46a", perro: "#dcc6b0", conejo: "#f1eee8", pajaro: "#8fd3f7", rana: "#9ddc8f", mariposa: "#cfa2e8", tortuga: "#b5dc7a",
  avion: "#d5e6fb", tren: "#9ecbf3", bici: "#bfe3a2", autobus: "#ffd45e", camion: "#f5a77a", helicoptero: "#b9a7ea",
  circulo: "#f58f8f", cuadrado: "#8fc4f5", triangulo: "#ffd95a", rectangulo: "#9ad79f", rombo: "#cfa2e8", ovalo: "#ffb38a", corazon: "#f58f9f",
  iglu: "#e6f3ff", uva: "#b693e6", formas: "#cfe6ff", libro: "#ffe9b3", puzle: "#cdb9f0", camino: "#d9cdbf", olas: "#9ccdf2"
};
// La sílaba por la que empieza cada palabra, solo las que son una consonante y una vocal (o una vocal sola)
const SILABAS = { pato: "PA", mesa: "ME", luna: "LU", gato: "GA", casa: "CA", coche: "CO", bici: "BI", rana: "RA", nube: "NU", dado: "DA", seta: "SE", pelota: "PE", mariposa: "MA", cama: "CA", leon: "LE", perro: "PE", conejo: "CO", cometa: "CO", cohete: "CO", camion: "CA", uva: "U", oso: "O" };
// Por dónde va o dónde vive cada cosa: [el dibujo del sitio, cómo se dice, lo que va ahí]
const POR_DONDE = [["camino", "por la tierra", ["coche", "tren", "bici", "autobus", "camion", "leon", "gato", "perro", "oso", "conejo"]], ["olas", "por el agua", ["barco", "pez"]], ["nube", "por el aire", ["avion", "helicoptero", "cohete", "pajaro", "mariposa"]]];
const ANIMALES = ["leon", "gato", "perro", "oso", "conejo", "pato", "pajaro", "pez", "rana", "mariposa", "tortuga"];
const TRANSPORTES = ["coche", "tren", "avion", "barco", "bici", "autobus", "camion", "helicoptero", "cohete"];
const ESPACIO = ["sol", "luna", "estrella", "tierra", "saturno", "cohete", "astronauta", "cometa", "ovni"];
const FORMAS = ["circulo", "cuadrado", "triangulo", "rectangulo", "rombo", "ovalo", "corazon", "estrella"];
const COSITAS = ["casa", "arbol", "flor", "nube", "cama", "mesa", "manzana", "pelota", "globo", "seta", "dado", "uva", "iglu"];
const DIBUJOS = [...new Set([...ANIMALES, ...TRANSPORTES, ...ESPACIO, ...COSITAS])];
// Los que sirven de sombra: los que llevan un relleno blanco propio (el oso, la rana, las ruedas del tren…) no valen
const SOMBRAS = ["leon", "gato", "perro", "pato", "pajaro", "pez", "mariposa", "tortuga", "coche", "avion", "barco", "bici", "helicoptero", "cohete", "sol", "luna", "estrella", "cometa", "casa", "arbol", "flor", "nube", "manzana", "globo", "seta"];
