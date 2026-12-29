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
  oso: ["el", "OSO", "OSOS"], leon: ["el", "LEÓN", "LEONES"],
  perro: ["el", "PERRO", "PERROS"], conejo: ["el", "CONEJO", "CONEJOS"], pajaro: ["el", "PÁJARO", "PÁJAROS"], rana: ["la", "RANA", "RANAS"],
  mariposa: ["la", "MARIPOSA", "MARIPOSAS"], tortuga: ["la", "TORTUGA", "TORTUGAS"],
  avion: ["el", "AVIÓN", "AVIONES"], tren: ["el", "TREN", "TRENES"], bici: ["la", "BICI", "BICIS"], autobus: ["el", "AUTOBÚS", "AUTOBUSES"],
  camion: ["el", "CAMIÓN", "CAMIONES"], helicoptero: ["el", "HELICÓPTERO", "HELICÓPTEROS"],
  circulo: ["el", "CÍRCULO", "CÍRCULOS"], cuadrado: ["el", "CUADRADO", "CUADRADOS"], triangulo: ["el", "TRIÁNGULO", "TRIÁNGULOS"],
  rectangulo: ["el", "RECTÁNGULO", "RECTÁNGULOS"], rombo: ["el", "ROMBO", "ROMBOS"], ovalo: ["el", "ÓVALO", "ÓVALOS"], corazon: ["el", "CORAZÓN", "CORAZONES"],
  iglu: ["el", "IGLÚ", "IGLÚS"], uva: ["la", "UVA", "UVAS"], mesa: ["la", "MESA", "MESAS"], seta: ["la", "SETA", "SETAS"], dado: ["el", "DADO", "DADOS"]
};


const ANIMALES = ["leon", "gato", "perro", "oso", "conejo", "pato", "pajaro", "pez", "rana", "mariposa", "tortuga"];
const TRANSPORTES = ["coche", "tren", "avion", "barco", "bici", "autobus", "camion", "helicoptero", "cohete"];
const ESPACIO = ["sol", "luna", "estrella", "tierra", "saturno", "cohete", "astronauta", "cometa", "ovni"];
const FORMAS = ["circulo", "cuadrado", "triangulo", "rectangulo", "rombo", "ovalo", "corazon", "estrella"];
const COSITAS = ["casa", "arbol", "flor", "nube", "cama", "mesa", "manzana", "pelota", "globo", "seta", "dado", "uva", "iglu"];
const DIBUJOS = [...new Set([...ANIMALES, ...TRANSPORTES, ...ESPACIO, ...COSITAS])];
// Los que sirven de sombra: los que llevan un relleno blanco propio (el oso, la rana, las ruedas del tren…) no valen
const SOMBRAS = ["leon", "gato", "perro", "pato", "pajaro", "pez", "mariposa", "tortuga", "coche", "avion", "barco", "bici", "helicoptero", "cohete", "sol", "luna", "estrella", "cometa", "casa", "arbol", "flor", "nube", "manzana", "globo", "seta"];
