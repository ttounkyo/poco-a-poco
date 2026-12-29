// App «Poco a poco». Lo que no cambia: dónde se pinta, los números y las letras con su nombre, y los modos de prueba.
"use strict";

const app = $("app"), KEY = "poco-a-poco";
// Para probarla en el ordenador: ?prueba deja abrir cualquier tarea desde la consola (window.pap) y ?rapido acorta las esperas
const Q = new URLSearchParams(location.search), PRUEBA = Q.has("prueba"), RAPIDO = Q.has("rapido");
const NUM = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const LETRA = { A: "a", "Á": "a con tilde", "É": "e con tilde", "Í": "i con tilde", "Ó": "o con tilde", "Ú": "u con tilde", B: "be", C: "ce", D: "de", E: "e", F: "efe", G: "ge", H: "hache", I: "i", J: "jota", K: "ka", L: "ele", M: "eme", N: "ene", "Ñ": "eñe", O: "o", P: "pe", Q: "cu", R: "erre", S: "ese", T: "te", U: "u", V: "uve", W: "uve doble", X: "equis", Y: "i griega", Z: "zeta" };
// Letras que se confunden con cada una: con el nivel, buscar una letra cuesta un poco más
const PAREC = { A: "VHR", E: "FLB", O: "CQD", U: "VJO", L: "ITE", T: "ILF", P: "RBD", M: "NWH", S: "ZCG", N: "MHZ", C: "GOS" };
const TODO = "#e6e8ef", NOW = "#cbcfdb", SEEN = "#e3e6ee"; // trazo por hacer, trazo que toca y casilla ya pisada
