// App «Poco a poco». La portada con las clases, la pantalla de elegir compañero y color, y cada clase con sus ratos.
"use strict";

// Portada: los cuadernos. El punto verde marca por cuál seguir; cada estrella, un rato entero hecho.
// Arriba está el compañero: al tocarlo se elige otro o se cambia de color. Cuando se acaba el tiempo de hoy, la portada descansa.
function home() {
  const fuera = agotado(), clases = activas(), hoy = fuera ? null : clases.find(c => trozos(c).some(ids => !lleno(c, ids))), n = clases.length;
  let dichoAt = 0;
  voz.stop();
  show(`<main class="juego inicio${fuera ? " descanso" : ""}">
    <header class="marca"><button class="yo" aria-label="Elegir compañero y color">${amigo()}</button><h1>${fuera ? "HASTA MAÑANA" : "POCO A POCO"}</h1></header>
    <div class="libros${n > 6 ? " muchos" : ""}${n > 10 ? " seis" : ""}" style="--cp:${n <= 4 ? 2 : 3};--cl:${n <= 3 ? n : n <= 8 ? 4 : n <= 10 ? 5 : 6}">${clases.map(c => `<button class="libro${c === hoy ? " hoy" : ""}" data-c="${c.id}" aria-label="${c.name}">${sello(c)}<strong>${c.title}</strong><span class="par">${trozos(c).map(ids => star(lleno(c, ids))).join("")}</span></button>`).join("")}</div>
    ${TUERCA}
  </main>`);
  pintaSellos();
  app.querySelectorAll(".libro").forEach(b => b.addEventListener("click", () => {
    if (!agotado()) return libro(CUADERNOS.find(c => c.id === b.dataset.c)); // se mira el reloj al tocar: la portada puede llevar pintada desde ayer
    if (Date.now() - dichoAt > 4000) { dichoAt = Date.now(); voz.say("Por hoy ya está. Mañana, más."); } // el tiempo de hoy se ha acabado
  }));
  app.querySelector(".yo").addEventListener("click", yo);
  daVida(app.querySelector(".yo .amigo"));
  hold(app.querySelector(".parati"), () => guia(), 1000);
  alDia();
}

// Elegir compañero y color. Es cosa del niño: no lleva ni una palabra.
function yo() {
  voz.stop();
  const lista = [...Object.keys(AVATARES), ...(foto ? ["foto"] : [])];
  show(`<main class="juego elige">
    <header class="portada"><button class="atras" aria-label="Volver">${FLECHA}</button>${amigo("grande bien")}</header>
    <div class="avatares">${lista.map(k => `<button class="av${k === st.avatar ? " si" : ""}" data-k="${k}" aria-label="${k === "foto" ? "Vuestra foto" : AVATARES[k][0]}">${amigo("", k)}</button>`).join("")}</div>
    <div class="colores">${Object.keys(TEMAS).map(k => `<button class="tono${k === st.tema ? " si" : ""}" data-k="${k}" aria-label="Color ${k}" style="--c:${TEMAS[k][0]};--t:${TEMAS[k][1]}"></button>`).join("")}</div>
  </main>`);
  app.querySelector(".atras").addEventListener("click", home);
  app.querySelectorAll(".av").forEach(b => b.addEventListener("click", () => { st.avatar = b.dataset.k; save(); yo(); if (AVATARES[st.avatar]) voz.say(AVATARES[st.avatar][0]); }));
  app.querySelectorAll(".tono").forEach(b => b.addEventListener("click", () => { st.tema = b.dataset.k; save(); pintaTema(); yo(); }));
}

// Un cuaderno: sus ratos. El punto verde marca el que toca; cada estrella, una tarea hecha.
function libro(c) {
  if (agotado()) return home();
  const ratos = trozos(c), pend = ratos.findIndex(ids => !lleno(c, ids)), jugado = ids => ids.reduce((t, i) => t + veces(c, i), 0);
  // Con todo hecho, el punto verde va al rato que menos veces se ha jugado
  const hoy = pend >= 0 ? pend : ratos.reduce((m, ids, r) => jugado(ids) < jugado(ratos[m]) ? r : m, 0);
  voz.stop();
  show(`<main class="juego inicio">
    <header class="portada"><button class="atras" aria-label="Volver a las clases">${FLECHA}</button>${sello(c)}<div><h1>${c.title}</h1></div></header>
    <div class="ratos${ratos.length === 1 ? " unico" : ""}" style="--n:${ratos.length}">${ratos.map((ids, r) => `<button class="rato${r === hoy ? " hoy" : ""}" data-r="${r}" aria-label="Rato ${r + 1}"><svg class="num" viewBox="0 0 60 100"></svg><span class="par">${ids.map(i => star(hecha(c, i))).join("")}</span></button>`).join("")}</div>
    ${TUERCA}
  </main>`);
  pintaSellos();
  app.querySelectorAll(".rato").forEach(b => { glyph(b.querySelector(".num"), +b.dataset.r + 1, 30, 4, 92, 11); b.addEventListener("click", () => rato(c, +b.dataset.r)); });
  // Esta flecha vale siempre con un toque (aquí no hay nada a medias), pero no al instante: está donde la de las tareas
  const t0 = Date.now();
  app.querySelector(".atras").addEventListener("click", () => { if (RAPIDO || Date.now() - t0 >= 500) home(); });
  hold(app.querySelector(".parati"), () => guia(c), 1000);
  alDia();
}
