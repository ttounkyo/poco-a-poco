// App «Poco a poco». Lo que se apunta, que se queda en el aparato: lo hecho, los ajustes y el tiempo de juego del día.
"use strict";

// ---------- Lo que se apunta: se queda en el aparato ----------
// hechas: cuántas veces y cuándo se ha hecho cada tarea; ult: qué salió la última vez, para que no repita;
// nivel: 0 (sube solo) o 1, 2, 3 (fijo); rato: cuántas tareas seguidas hay antes de «Ahora, los dos»;
// volver: la flecha de volver vale con un toque o hay que mantenerla pulsada; tiempo: minutos de juego al día (0, sin límite);
// uso: lo jugado hoy, en segundos, y los minutos de más que ha dado la familia; avatar y tema: el compañero y el color que ha elegido el niño
const st = { voz: true, texto: false, hechas: {}, ult: {}, nivel: 0, rato: 4, volver: "toque", tiempo: 10, uso: {}, fuera: {}, avatar: "perro", tema: "mar", v: 0 }; // el compañero y el color de entrada se ponen más abajo, al poner al día lo guardado
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin permiso para guardar se juega igual */ }
const esObjeto = v => !!v && typeof v === "object" && !Array.isArray(v);
if (!esObjeto(st.hechas)) st.hechas = {}; // si lo guardado viene dañado, se empieza de cero
if (!esObjeto(st.ult)) st.ult = {};
if (![0, 1, 2, 3].includes(st.nivel)) st.nivel = 0;
// Lo guardado con una versión anterior se pone al día una sola vez
if (!(st.v >= 3)) st.rato = 4;                                                                             // desde que hay tiempo de juego, las tareas van de cuatro en cuatro
if (!(st.v >= 4) && st.avatar === "perro" && st.tema === "mar") { st.avatar = "leon"; st.tema = "bosque"; } // de entrada, el león en verde (si no había elegido otra cosa)
if (!(st.v >= 5)) Object.keys(st.hechas).forEach(k => { if (k.startsWith("cuentos-")) delete st.hechas[k]; });                 // los cuentos se rehicieron: lo apuntado con los de antes no vale
// El puzle de «Puntos y laberintos» pasó a su propia clase: su apunte no vale para lo que venga después en ese sitio, y la clase
// nueva sale en el menú del día solo si salía aquella (si la familia la había quitado, no le aparece otra por sorpresa)
if (!(st.v >= 6)) { ["hechas", "ult"].forEach(q => { delete st[q]["juegos-8"]; }); if (esObjeto(st.fuera) && st.fuera.juegos) st.fuera.puzles = true; }
st.v = 6;
if (![2, 3, 4].includes(st.rato)) st.rato = 4;
if (![0, 5, 10, 15, 20].includes(st.tiempo)) st.tiempo = 10;
if (!esObjeto(st.uso)) st.uso = {};
if (!esObjeto(st.fuera)) st.fuera = {};
if (!["toque", "pulsado"].includes(st.volver)) st.volver = "toque";
// La foto que la familia pone de compañero se guarda aparte y tampoco sale del aparato
let foto = null;
try { const f = localStorage.getItem(KEY + "-foto"); if (f && f.startsWith("data:image/")) foto = f; } catch (e) { /* sin foto */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ídem */ } };
// El tiempo de juego es por día (el de aquí, no el de Greenwich): al cambiar de día, la cuenta empieza de cero
const hoyDia = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); };
const usoHoy = () => { const d = hoyDia(); if (st.uso.dia !== d || !(st.uso.seg >= 0)) st.uso = { dia: d, seg: 0, extra: 0 }; if (!(st.uso.extra >= 0)) st.uso.extra = 0; return st.uso; };
const tope = () => (st.tiempo + usoHoy().extra) * 60;
const agotado = () => st.tiempo > 0 && usoHoy().seg >= tope();
const clave = (c, i) => `${c.id}-${i}`;
const hecha = (c, i) => st.hechas[clave(c, i)];
const veces = (c, i) => { const h = hecha(c, i); return h && h.n > 0 ? h.n : 0; };
// El nivel de una tarea sube solo al repetirla (la segunda vez, 2; desde la cuarta, 3), salvo que se fije en «Para ti»
const nivelDe = (c, i) => { const n = veces(c, i); return Math.min(3, (st.nivel || 1 + (n > 0) + (n > 2)) + (c.sheets[i].sube || 0)); };
// Los ratos de un cuaderno: sus tareas, de dos en dos (o de tres en tres, o de cuatro en cuatro)
// Las actividades de una clase que salen: sin voz (solo por escrito) se dejan fuera las que solo se entienden oyendo (`oye`)
const salen = c => c.sheets.map((_, i) => i).filter(i => !(c.sheets[i].oye && !voz.habla()));
const trozos = c => { const n = c.rato || st.rato, ids = salen(c), out = []; for (let i = 0; i < ids.length; i += n) out.push(ids.slice(i, i + n)); return out; };
// Las clases que la familia ha dejado para hoy (si las quita todas, salen todas)
const activas = () => { const a = CUADERNOS.filter(c => !st.fuera[c.id]); return a.length ? a : CUADERNOS; };
const lleno = (c, ids) => ids.every(i => hecha(c, i));
