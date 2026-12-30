// App «Poco a poco». Una sentada: las actividades una detrás de otra, «Ahora, los dos» y el final.
"use strict";

// Un rato: sus tareas seguidas y, al final, «Ahora, los dos». Si hay tiempo de juego, después sigue solo con el rato siguiente
// (y, al acabar el cuaderno, con el siguiente cuaderno) hasta que el tiempo se acaba: la tarea que esté haciendo la termina.
// Sin tiempo de juego, el rato se acaba ahí. llevan: las tareas hechas ya en esta sentada.
function rato(c, r, llevan = 0) {
  const ratos = trozos(c), ids = ratos[r], falta = ids.filter(i => !hecha(c, i));
  // Si dejó el rato a medias, sigue por las tareas que faltan en vez de repetir las que ya hizo
  const pasos = !llevan && falta.length && falta.length < ids.length ? falta : ids;
  const despues = n => {
    if (!st.tiempo) return fin(c, n);
    if (agotado()) return fin(c, n, true);
    if (r + 1 < ratos.length) return rato(c, r + 1, n);
    const hoy = activas(); // al acabar una clase sigue con la siguiente de las que la familia ha dejado para hoy
    rato(hoy[(hoy.indexOf(c) + 1) % hoy.length], 0, n);
  };
  const sigue = k => {
    if (k && agotado()) return fin(c, llevan + k, true); // se acabó el tiempo: no empieza otra tarea
    if (k === pasos.length) return mover(c, pasos[k - 1], () => despues(llevan + k));
    tarea(c, pasos[k], () => sigue(k + 1));
  };
  sigue(0);
}

// opt (solo para probar): { nivel, semilla, fija (qué figura, palabra o dibujo debe salir) }
function tarea(c, i, next, opt = {}) {
  const s = c.sheets[i], rand = rng(opt.semilla || (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)));
  show(`<main class="juego hoja">
    <header class="hd"><button class="atras" aria-label="Volver al cuaderno">${FLECHA}${ARO}</button><h1>${s.t}</h1><button class="oir" aria-label="Oír qué hay que hacer"${voz.habla() ? "" : " hidden"}>${ic("oreja")}</button></header>
    <div class="work"><p class="orden" hidden></p><svg class="lienzo ic" id="lienzo"></svg></div>
    <div class="done">${amigo()}<div class="steps"><i></i><i></i><i></i></div>${ic("premio", "star")}</div>
    ${st.tiempo ? `<div class="tiempo"><i></i></div>` : ""}
  </main>`);
  const svg = $("lienzo"), boxes = app.querySelectorAll(".steps i"), cara = app.querySelector(".amigo"), hoja = app.querySelector(".hoja"), t0 = Date.now();
  let over = false, active = null, engaged = false, anchor = [0, 0], downAt = 0, movedAt = -1e9, penAt = -1e9, penOn = false, hint = null, idleId = 0;
  let cajas = 0, dedo = null, gestoId = 0, casiAt = -1e9, casiN = 0; // casillas marcadas, dónde está el dedo y lo último que hizo el compañero
  let tocado = Date.now(), fallos = 0, upsAt = 0, escritoId = 0;
  // Por escrito: sale lo último que se ha dicho y, si era un aviso corto («tres», «casi»), a los dos segundos vuelve la instrucción
  const renglon = app.querySelector(".orden"), conTexto = st.texto || !voz.habla();
  const escrito = (t, fijo) => {
    if (!conTexto) return;
    // Un aviso corto ocupa el mismo alto que la instrucción a la que sustituye: si no, el dibujo sube y baja con cada «uno», «dos»
    const corto = !fijo && t !== ctx.repeat;
    if (!corto) renglon.style.minHeight = ""; else if (!renglon.hidden && !renglon.style.minHeight) renglon.style.minHeight = renglon.offsetHeight + "px";
    renglon.textContent = t || ""; renglon.hidden = !t;
    clearTimeout(escritoId);
    if (corto) escritoId = later(() => { renglon.style.minHeight = ""; renglon.textContent = ctx.repeat || ""; renglon.hidden = !ctx.repeat; }, 2400);
  };
  // El tiempo de juego solo corre mientras juega: si lleva 20 segundos sin tocar la pantalla, o la app no está a la vista, se para.
  // La raya de arriba es lo que queda de hoy.
  const raya = app.querySelector(".tiempo i"), pintaTiempo = () => { if (raya) raya.style.transform = `scaleX(${Math.max(0, 1 - usoHoy().seg / tope())})`; };
  pintaTiempo();
  if (st.tiempo) timers.push(setInterval(() => {
    const parado = over || document.hidden || Date.now() - tocado > 20000;
    hoja.classList.toggle("parado", parado);
    if (parado) return;
    const u = usoHoy(); u.seg++; if (u.seg % 5 === 0) save();
    pintaTiempo();
  }, 1000));
  // La cara del compañero: contento o «uy» un momento, y vuelve a la de siempre
  const gesto = (g, ms) => { cara.classList.remove("bien", "ups", "mira", "ladea", "hola"); cara.getBoundingClientRect(); cara.classList.add(g); clearTimeout(gestoId); if (ms) gestoId = later(() => cara.classList.remove(g), ms); };
  // El dedo que enseña cómo se juega, sin dar la respuesta. Cada actividad dice qué enseñar con ctx.gesto: si es de elegir, todas
  // las opciones, y el dedo las toca una a una; si es de arrastrar (`arrastre`), solo el gesto de salida. Las que no ponen
  // ctx.gesto son de trazar o de seguir un orden que ya está a la vista, y ahí el dedo hace el paso que toca (ctx.sig).
  const mano = document.createElement("span"); mano.className = "dedo"; hoja.appendChild(mano);
  let demo = null;
  const ensena = () => {
    if (over || !mano.animate || (active !== null && engaged)) return; // con algo cogido en el dedo no sale: estorbaría, y podría decir dónde va
    const g = ctx.gesto && ctx.gesto(), pts = g && g.length ? g : ctx.sig && ctx.sig();
    if (!pts || !pts.length) return;
    const m = svg.getScreenCTM(), tr = p => `translate(${p[0] * m.a + m.e}px, ${p[1] * m.d + m.f}px)`;
    // Un toque: el dedo aparece, aprieta y se va. a y b: en qué parte de la demostración empieza y acaba
    const toque = (t, a, b) => [[1.7, 0, 0], [1, 1, .3], [.78, 1, .5], [1, 1, .75], [1, 0, 1]].map(([z, o, f]) => ({ transform: `${t} scale(${z})`, opacity: o, offset: Math.round((a + (b - a) * f) * 1e4) / 1e4 }));
    const elegir = pts === g && pts.length > 1 && !pts.arrastra;
    let pasos, ms;
    if (elegir) {
      // Un toque en cada opción (hasta seis, repartidas), sin deslizarse de una a otra: deslizar no es el gesto
      const n = Math.min(6, pts.length), P = Array.from({ length: n }, (_, i) => tr(pts[Math.round(i * (pts.length - 1) / (n - 1))]));
      pasos = P.flatMap((t, i) => toque(t, i / n, (i + 1) / n)); ms = 640 * n;
    } else {
      const P = pts.slice(0, 45).map(tr), n = P.length;
      pasos = n === 1 ? toque(P[0], 0, 1) : [{ transform: P[0], opacity: 0 }, { transform: P[0], opacity: 1, offset: .15 }, ...P.slice(1).map((t, i) => ({ transform: t, opacity: 1, offset: .15 + .7 * (i + 1) / (n - 1) })), { transform: P[n - 1], opacity: 0 }];
      ms = n === 1 ? 1300 : 1500 + n * 20;
    }
    demo = mano.animate(pasos, { duration: ms, easing: elegir ? "linear" : "ease-in-out" });
  };
  // Ayuda: late lo que toca (la pista de cada actividad) y el dedo enseña el gesto. Sale sola si se queda parado y al tocar al
  // compañero. Con algo cogido en el dedo, el dedo verde no sale: estorbaría
  const ayuda = () => { if (over) return; if (hint) hint(); if (active === null || !engaged) ensena(); };
  // Acierto: el compañero se alegra y sale una marca verde donde está el dedo
  const acierto = () => {
    gesto("bien", 1300);
    if (!dedo) return;
    const m = document.createElement("span"); m.className = "acierto"; m.style.left = dedo[0] + "px"; m.style.top = dedo[1] + "px";
    hoja.appendChild(m); later(() => m.remove(), 800);
  };
  const arm = () => { clearTimeout(idleId); if (hint && !over) idleId = later(() => { ayuda(); arm(); }, 7000); };
  const ctx = actual = {
    svg, on: {}, first: "", repeat: s.say, touch: arm, sig: null, fin: false, sitio: -1,
    nivel: opt.nivel || nivelDe(c, i), rand,
    // El sorteo: un entero entre dos, uno de una lista, la lista barajada o unos cuantos de ella
    ent: (a, b) => a + Math.floor(rand() * (b - a + 1)),
    uno: list => list[Math.floor(rand() * list.length)],
    baraja: list => shuffle(list, rand),
    coge: (list, n) => shuffle(list, rand).slice(0, n),
    // Uno de la lista que no sea el de la última vez. La primera vez sale el primero, que es el del tema del cuaderno.
    otra(list) {
      const k = clave(c, i), prev = k in st.ult ? st.ult[k] : veces(c, i) ? list[0] : undefined, resto = list.filter(x => x !== prev);
      const v = opt.fija && list.includes(opt.fija) ? opt.fija : prev === undefined ? list[0] : ctx.uno(resto.length ? resto : list);
      st.ult[k] = v; save();
      return v;
    },
    view(w, h, y0 = 0, x0 = 0) { svg.setAttribute("viewBox", `${x0} ${y0} ${w} ${h}`); },
    titulo(t) { app.querySelector(".hd h1").textContent = t; },
    // Del dedo a las unidades del lienzo
    pt(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; },
    // Cuánto puede alejarse el dedo: unos 44 px de pantalla, lo que ocupa la yema de un niño
    tol() { return Math.min(16, Math.max(8, 44 / svg.getScreenCTM().a)); },
    // Lo que se dice: con la voz y, si la familia lo ha pedido o no hay voz, también por escrito bajo el título
    say(t) { voz.say(t); escrito(t); },
    // Las tres casillas se marcan según la parte hecha
    progress(a, b) { const n = Math.floor(3 * a / b + 1e-9); boxes.forEach((x, k) => x.classList.toggle("ok", k < n)); if (n > cajas) acierto(); cajas = n; arm(); },
    // Paso hecho: al siguiente o, si era el último, a terminar. ms: cuánto se espera, si lo que dice la voz es largo
    // Un acierto suelto (una pareja, un dibujo en su sitio): si no llega a marcar casilla, la marca verde y la alegría salen igual
    acierta(a, b) { const antes = cajas; ctx.progress(a, b); if (cajas === antes) acierto(); },
    next(a, b, step, ms) { ctx.acierta(a, b); later(a < b ? step : ctx.done, ms || (a < b ? 1100 : 450)); },
    idle(fn) { hint = fn; arm(); },
    // Lo que no es: se sacude, el compañero dice «uy» y, si la voz está callada y no lo acaba de decir, anima a probar otra vez
    no(node) {
      node.classList.remove("no"); node.getBoundingClientRect(); node.classList.add("no"); later(() => node.classList.remove("no"), 480);
      fallos++; upsAt = 0; ctx.ups();
      if (Date.now() - casiAt > 5000 && voz.libre()) { casiAt = Date.now(); ctx.say(CASI[casiN++ % CASI.length]); }
    },
    // El compañero se pone triste un momento (como mucho, cada segundo y medio: un dedo que se sale de la línea avisa muchas veces)
    ups() { if (over || Date.now() - upsAt < 1500) return; upsAt = Date.now(); gesto("ups", 1700); },
    pulse(node) { node.classList.remove("late"); node.getBoundingClientRect(); node.classList.add("late"); later(() => node.classList.remove("late"), 760); },
    // La orden por escrito solo sale si no hay voz, para que la lea quien acompaña
    orden(t) { escrito(t, true); },
    // Sin voz, el dedo enseña también lo que se pide a mitad de una actividad (en un cuento, lo que hay que hacer después de leer)
    muestra() { if (!voz.habla()) later(ensena, 700); },
    done() {
      if (over) return;
      over = ctx.fin = true; ctx.on = {}; ctx.sig = null;
      boxes.forEach(x => x.classList.add("ok")); app.querySelector(".star").classList.add("ok");
      const d = new Date();
      const ult = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); // el día de aquí, no el de Greenwich
      // niv: el nivel al que la ha hecho; f: cuántas veces ha tocado lo que no era. Con eso se pinta «Lo que va sabiendo»
      st.hechas[clave(c, i)] = { n: veces(c, i) + 1, ult, seg: Math.round((Date.now() - t0) / 1000), niv: ctx.nivel, f: fallos }; save();
      gesto("bien");
      later(() => { if (voz.libre()) { const t = BRAVO[Math.floor(Math.random() * BRAVO.length)]; voz.say(t); escrito(t, true); } }, 500);
      later(next, 2100);
    }
  };
  // Manda un solo contacto cada vez, pero uno que está quieto y sin nada cogido (la palma apoyada, el pulgar que sujeta el iPad,
  // el dedo de quien señala) no bloquea: el siguiente que llega le quita el sitio. No lo pierde el dedo que está arrastrando,
  // ni el que ha cogido algo (`down` devuelve true) mientras lo lleva, aunque se pare un par de segundos. El lápiz táctil gana siempre a la mano.
  svg.addEventListener("pointerdown", e => {
    const pen = e.pointerType === "pen", now = e.timeStamp;
    if (pen) penAt = now; else if (e.pointerType === "touch" && now - penAt < 800) return;
    if (over || Date.now() - t0 < (RAPIDO ? 0 : 500)) return; // medio segundo de gracia: el toque que abrió la tarea no contesta nada dentro
    if (active !== null) {
      if (!pen && (penOn || now - movedAt < 300 || (engaged && (now - downAt < 1200 || now - movedAt < 2500)))) return;
      if (ctx.on.cancel) ctx.on.cancel(); // lo que sujetaba el contacto quieto se suelta sin contar
      try { svg.releasePointerCapture(active); } catch (err) { /* ya no estaba */ }
    }
    if (demo) { demo.cancel(); demo = null; } // en cuanto toca él, el dedo que enseña se quita
    active = e.pointerId; penOn = pen; downAt = now; movedAt = -1e9; anchor = dedo = [e.clientX, e.clientY]; tocado = Date.now();
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* puntero sin captura: sigue funcionando dentro del lienzo */ }
    arm(); engaged = !!(ctx.on.down && ctx.on.down(ctx.pt(e), e));
  });
  svg.addEventListener("pointermove", e => {
    if (e.pointerId !== active || over) return;
    // Solo cuenta como movimiento un desplazamiento de verdad: una palma apoyada tiembla, pero no se mueve
    if (Math.hypot(e.clientX - anchor[0], e.clientY - anchor[1]) > 10) { movedAt = e.timeStamp; anchor = [e.clientX, e.clientY]; }
    if (e.pointerType === "pen") penAt = e.timeStamp;
    dedo = [e.clientX, e.clientY]; tocado = Date.now();
    if (ctx.on.move) ctx.on.move(ctx.pt(e), e);
  });
  // Un contacto que el sistema anula (pointercancel) no cuenta como haber soltado: no elige letra ni acaba nada
  const end = e => {
    if (e.pointerId !== active) return;
    active = null; if (over) return;
    const fn = e.type === "pointercancel" ? ctx.on.cancel || ctx.on.up : ctx.on.up;
    if (fn) fn(ctx.pt(e), e);
  };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
  app.querySelector(".oir").addEventListener("click", () => voz.say(ctx.repeat));
  volver(app.querySelector(".atras"), () => libro(c));
  TAREAS[s.type](ctx, s);
  ctx.say(ctx.first || s.say);
  // El compañero ayuda: al tocarlo repite qué hay que hacer y lo enseña. Y tiene vida cuando el niño lleva un rato sin tocar nada
  cara.addEventListener("click", () => { if (over) return; ctx.say(ctx.repeat); gesto("hola", 900); ayuda(); arm(); });
  daVida(cara, () => !over && Date.now() - tocado > 4000);
  // La primera vez que hace una actividad, y siempre que no hay voz, el dedo enseña cómo se juega nada más empezar
  if (!veces(c, i) || !voz.habla()) later(ensena, 1300);
}

// «Ahora, los dos»: se deja el aparato y se hace el movimiento juntos
function mover(c, i, next) {
  const s = c.sheets[i], tu = s.move === "MANDAS TÚ";
  show(`<main class="juego pausa">
    <button class="atras esquina" aria-label="Volver al cuaderno">${FLECHA}${ARO}</button>
    <div class="move"><small>${tu ? "AHORA" : "AHORA, LOS DOS"}</small><strong>${s.move}</strong></div>
    <button class="ya" aria-label="Ya está"><svg viewBox="0 0 100 100"><path d="M18 50H80M56 24L82 50L56 76"/></svg></button>
  </main>`);
  voz.say(tu ? "Ahora mandas tú. Inventa un movimiento y lo hacemos." : `Ahora, los dos: ${s.move}.`);
  // La flecha tarda un momento en valer: así un toque de más al acabar la tarea no se salta el movimiento
  const ya = app.querySelector(".ya"); ya.disabled = true; later(() => { ya.disabled = false; }, 1500);
  ya.addEventListener("click", next);
  volver(app.querySelector(".atras"), () => libro(c));
}

// El final: del rato (sin tiempo de juego) o del día (se acabó el tiempo). n: las tareas hechas en la sentada.
function fin(c, n, porTiempo) {
  save();
  show(`<main class="juego final">
    ${amigo("bien grande")}<h1>${porTiempo ? "SE ACABÓ POR HOY" : "RATO TERMINADO"}</h1><div class="par${n > 8 ? " muchas" : ""}">${star(true).repeat(Math.min(n, 30))}</div>
    <button class="casa" aria-label="Volver">${ic("casa")}${ARO}</button>
  </main>`);
  voz.say(porTiempo ? "Se acabó el tiempo de hoy. ¡Muy bien! Mañana, más." : "Has terminado el rato. ¡Muy bien!");
  // La casita tarda un momento en valer (o hay que mantenerla pulsada): así un toque de más no encadena un rato con otro
  const casa = app.querySelector(".casa");
  if (st.volver !== "pulsado") { casa.classList.add("espera"); later(() => casa.classList.remove("espera"), 1500); }
  volver(casa, () => libro(c), 1500);
}
