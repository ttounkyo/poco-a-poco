// App «Poco a poco». Leer un cuento palabra a palabra mientras el dibujo se va haciendo.
"use strict";

Object.assign(TAREAS, {
  // Un cuento (CUENTOS, en datos/cuentos.js). El protagonista es su compañero (el león, o el que haya elegido), en color.
  // Cada página se lee tocando las palabras en orden, de izquierda a derecha, y después casi siempre hay algo que hacer en el
  // dibujo: tocar una cosa, llevarla con el dedo a otro sitio, poner estrellas o flores, o coger una forma. A veces elige él
  // (en qué viaja, a dónde va, quién viene) y eso cambia las frases.
  // Nivel 1: la voz lee la frase primero. Nivel 2: dice cada palabra que toca y, al final, la frase. Nivel 3: lee él solo.
  cuento(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, pags = CUENTOS[s.cuento], cosas = {}, F = 13;
    const V = { n: ctx.ent(2, 5), h: AVATARES[st.avatar] ? st.avatar : "leon" }; // lo que cambia de una vez a otra: un número y el protagonista
    ctx.view(184, 152);
    // De abajo arriba: el fondo, lo del cielo (se esconde detrás del suelo), el suelo, lo demás, el marco, lo que tapa y la frase
    const fondo = el("rect", { x: 0, y: 0, width: 184, height: 104, fill: "#bfe6ff", stroke: "none" }, svg), cielo = el("g", {}, svg);
    const suelo = el("rect", { x: 0, y: 84, width: 184, height: 20, fill: "none", stroke: "none" }, svg), escena = el("g", {}, svg);
    el("rect", { x: 0, y: 0, width: 184, height: 104, fill: "none", stroke: INK, "stroke-width": .9 }, svg);
    const encima = el("g", {}, svg), texto = el("g", {}, svg), punto = el("circle", { r: 2, fill: GREEN, stroke: "none", visibility: "hidden" }, svg);
    // Cada cosa del dibujo es un grupo que se mueve entero (g) con otro dentro (dentro), que es el que late o se sacude
    const quita = id => { const c = cosas[id]; if (c) { c.g.remove(); delete cosas[id]; } };
    const crea = (id, capa, pinta, x, y, z, k) => {
      quita(id);
      const g = el("g", { class: "cosa" }, capa === "cielo" ? cielo : escena), dentro = el("g", {}, g);
      pinta(dentro); g.style.transform = `translate(${x}px, ${y}px)`;
      return cosas[id] = { g, dentro, k, x, y, z, lleva: [] };
    };
    const dibujo = (id, k, x, y, z, capa) => crea(id, capa, g => use(el("g", { fill: "#fff" }, g), k, -z / 2, -z / 2, z), x, y, z, k);
    const ve = (id, x, y) => { const c = cosas[id]; if (!c) return; const dx = x - c.x, dy = y - c.y; c.x = x; c.y = y; c.g.style.transform = `translate(${x}px, ${y}px)`; c.lleva.forEach(o => cosas[o] && ve(o, cosas[o].x + dx, cosas[o].y + dy)); };
    // Dónde se toca cada cosa: nunca menos que la yema de un dedo
    const caja = c => { const z = Math.max(c.z, 30); return { x: c.x - z / 2, y: c.y - z / 2, w: z, h: z }; };
    const borde = { stroke: INK, "stroke-width": .9, "stroke-linejoin": "round" };
    const haz = ([que, a, b, c, d, e, f, g, h]) => {
      if (que === "fondo") fondo.setAttribute("fill", a);
      else if (que === "suelo") suelo.setAttribute("fill", a);
      else if (que === "pon") dibujo(a, V[b] || b, c, d, e, f);
      else if (que === "ve") ve(a, b, c);
      else if (que === "quita") quita(a);
      // heroe: el protagonista, con la cara de su compañero; cara: contento ("bien") o normal
      else if (que === "heroe") crea("h", "", gg => { gg.innerHTML = `<g class="heroe" transform="translate(${-c / 2} ${-c / 2}) scale(${c / 100})">${caraDe(V.h)}</g>`; }, a, b, c, V.h);
      else if (que === "cara" && cosas.h) cosas.h.dentro.firstChild.classList.toggle("bien", a === "bien");
      // forma: un círculo (centro y radio), un rectángulo o un triángulo (esquina, ancho y alto), con su color
      else if (que === "forma") crea(a, h, gg => b === "circ" ? el("circle", { r: e, fill: g, ...borde }, gg) : b === "tri" ? el("polygon", { points: `${e / 2},0 ${e},${f} 0,${f}`, fill: g, ...borde }, gg) : el("rect", { width: e, height: f, fill: g, ...borde }, gg), c, d, b === "circ" ? 2 * e : Math.max(e, f));
      // sube: uno se monta en otro y desde entonces viaja con él
      else if (que === "sube" && cosas[a] && cosas[b]) { ve(a, cosas[b].x, cosas[b].y - cosas[b].z * .42); cosas[a].dentro.setAttribute("transform", "scale(.7)"); cosas[b].lleva.push(a); }
      // delante: pasa a pintarse encima de lo demás (el protagonista acostado, con la cabeza sobre la almohada)
      else if (que === "delante" && cosas[a]) cosas[a].g.parentNode.appendChild(cosas[a].g);
    };
    // La frase con lo que toca: {el:h} «EL LEÓN», {al:d} «A LA LUNA», {un:a} «UN GATO», {w:h} la palabra sola, {n} un número
    const sust = t => t.replace(/\{(\w+):(\w)\}/g, (_, f, v) => {
      const k = V[v], a = COSAS[k][0].toUpperCase(), w = palabra(k), fe = fem(k);
      return f === "el" ? `${a} ${w}`.trim() : f === "al" ? (fe ? `A LA ${w}` : a ? `AL ${w}` : `A ${w}`) : f === "un" ? `${fe ? "UNA" : "UN"} ${w}` : w;
    }).replace("{n}", NUM[V.n].toUpperCase());
    const limpia = t => t.replace(/[.,¿?¡!]/g, "");
    // Escribir la frase, en una línea si cabe y, si no, en dos lo más iguales posible. De cada palabra queda su caja para tocarla
    const pinta = frase => {
      clear(texto);
      const ws = frase.split(" ").map(t => { const e = el("text", { "font-size": F, "font-weight": 700, fill: GREY, stroke: "none" }, texto); e.textContent = t; return { t, e, w: e.getComputedTextLength() }; });
      const esp = F * .45, ancho = lista => lista.reduce((t, w) => t + w.w + esp, -esp), total = ancho(ws);
      let corte = ws.length;
      if (total > 176) { let mejor = 1e9; for (let i = 1; i < ws.length; i++) { const dif = Math.abs(2 * ancho(ws.slice(0, i)) - total); if (dif < mejor) { mejor = dif; corte = i; } } }
      [ws.slice(0, corte), ws.slice(corte)].forEach((linea, n) => {
        let x = (184 - ancho(linea)) / 2;
        const y = corte < ws.length ? 124 + n * 19 : 133;
        linea.forEach(w => { w.e.setAttribute("x", x); w.e.setAttribute("y", y); w.caja = { x: x - esp / 2, y: y - F, w: w.w + esp, h: F + 8 }; w.cx = x + w.w / 2; w.y = y; x += w.w + esp; });
      });
      return ws;
    };
    let p = -1;
    const pasa = () => {
      p++; ctx.progress(p, pags.length);
      if (p === pags.length) return ctx.done();
      const pg = pags[p];
      (pg.hace || []).forEach(haz);
      if (pg.elige) elige(pg, !p); else lee(pg, !p);
    };
    const listo = () => { ctx.on = {}; ctx.sig = null; ctx.gesto = null; };
    // Elegir entre tres: lo elegido se queda en el dibujo y entra en las frases que vienen
    const elige = (pg, primera) => {
      clear(texto); vis(punto, false);
      const ya = Object.values(V), ops = ctx.coge(pg.de.filter(k => !ya.includes(k)), 3), panel = el("g", {}, encima);
      el("rect", { x: 6, y: 14, width: 172, height: 76, rx: 8, fill: "#fff", "fill-opacity": .95, stroke: INK, "stroke-width": .9 }, panel);
      const zs = ops.map((k, i) => { const cx = 36 + i * 56, g = el("g", { style: "--k:1.1" }, panel); use(g, k, cx - 24, 28, 48); return { k, g, x: cx - 27, y: 22, w: 54, h: 60 }; });
      ctx.repeat = pg.pregunta; ctx.orden(pg.pregunta);
      const sale = Date.now();
      if (primera) ctx.first = `${s.say} ${pg.pregunta}`; else ctx.say(pg.pregunta);
      ctx.on = { down: q => {
        const z = zs.find(z => inBox(q, z));
        if (!z || (!RAPIDO && Date.now() - sale < 700)) return; // un toque de más no elige sin haber visto las opciones
        listo(); V[pg.elige] = z.k; panel.remove(); ctx.orden("");
        // lo que va por el cielo (la Luna, una estrella) se coloca arriba; lo demás, en el suelo
        const [x, y, t] = pg.a;
        dibujo(pg.elige, z.k, x, y || (["luna", "estrella", "nube", "sol"].includes(z.k) ? 32 : 62), t); ctx.say(nombre(z.k)); later(pasa, 900);
      } };
      ctx.sig = () => centro(zs[0]);
      ctx.gesto = () => zs.map(z => [z.x + z.w / 2, z.y + z.h / 2]); // cualquiera vale: el dedo pasa por los tres
      ctx.idle(() => zs.forEach(z => ctx.pulse(z.g)));
      if (!primera) ctx.muestra();
    };
    // Leer: se tocan las palabras en orden; el punto verde dice cuál toca
    const lee = (pg, primera) => {
      const frase = sust(pg.txt), ws = pinta(frase);
      let k = 0;
      const marca = () => { ws.forEach((w, i) => w.e.setAttribute("fill", i < k ? INK : GREY)); const w = ws[k]; vis(punto, !!w); if (w) { punto.setAttribute("cx", w.cx); punto.setAttribute("cy", w.y + 5.5); } };
      marca();
      ctx.repeat = frase;
      if (primera) ctx.first = L === 1 ? `${s.say} ${frase}` : `${s.say} Toca cada palabra para leerla.`; else if (L === 1) ctx.say(frase); else ctx.orden("Toca cada palabra para leerla.");
      ctx.on = { down: q => {
        // La palabra que toca se deja tocar en lo que ocupa una yema, aunque sea una «A», y un poco por debajo de su punto verde
        const b = ws[k].caja, m = Math.max(0, ctx.tol() - b.w / 2);
        const i = inBox(q, { x: b.x - m, y: b.y - 2, w: b.w + 2 * m, h: b.h + 8 }) ? k : ws.findIndex(w => inBox(q, w.caja));
        if (i < 0) return;
        if (i !== k) return ctx.pulse(punto);
        if (L < 3) ctx.say(limpia(ws[k].t));
        k++; marca(); ctx.touch();
        if (k < ws.length) return;
        listo();
        if (L > 1) later(() => ctx.say(frase), L === 2 ? 650 : 250);
        later(() => despues(pg), L === 1 || !voz.habla() ? 800 : 1200 + 420 * ws.length);
      } };
      ctx.sig = () => centro(ws[k].caja);
      ctx.idle(() => ctx.pulse(punto));
    };
    // Después de leer, casi siempre hay algo que hacer en el dibujo. `di` es lo que se le pide (si no se pone, se deduce)
    const despues = pg => {
      const pide = t => { ctx.say(t); ctx.repeat = t; };
      if (pg.toca && cosas[pg.toca]) {
        const c = cosas[pg.toca];
        pide(pg.di ? sust(pg.di) : `Toca ${dicho(c.k)}.`);
        ctx.on = { down: q => {
          // Lo que se pide gana aunque tenga otra cosa encima o debajo (el protagonista va montado en su coche)
          const t = inBox(q, caja(c)) ? c : Object.values(cosas).filter(o => o.k).reverse().find(o => inBox(q, caja(o)));
          if (!t) return;
          if (t !== c) return ctx.no(t.dentro);
          listo(); ctx.pulse(c.dentro); later(pasa, 800);
        } };
        ctx.sig = () => centro(caja(c)); ctx.idle(() => ctx.pulse(c.dentro)); ctx.muestra();
      } else if (pg.lleva && cosas[pg.lleva[0]]) {
        // Llevar una cosa con el dedo hasta otra, o hasta un sitio [x, y]: el círculo verde dice dónde soltarla
        const [id, a] = pg.lleva, c = cosas[id], fin = Array.isArray(a) ? a : [cosas[a].x + (pg.lleva[2] || 0), cosas[a].y + (pg.lleva[3] || 0)], x0 = c.x, y0 = c.y;
        const diana = el("circle", { cx: fin[0], cy: fin[1], r: 14, fill: "none", stroke: GREEN, "stroke-width": 1.7, "stroke-dasharray": "3.4 3" }, encima);
        let cogida = false;
        // Lo que va montado se coge y se mueve con lo que lo lleva (el protagonista con su coche); r: lo arrastrado no se sale del dibujo
        const grupo = [c, ...c.lleva.map(o => cosas[o]).filter(Boolean)], r = Math.min(c.z, 52) / 2;
        const deja = () => { cogida = false; grupo.forEach(o => o.g.classList.remove("cogida")); };
        pide(sust(pg.di));
        ctx.on = {
          down: q => { cogida = grupo.some(o => inBox(q, caja(o))); if (cogida) grupo.forEach(o => o.g.classList.add("cogida")); else ctx.pulse(c.dentro); return cogida; },
          move: q => { if (cogida) ve(id, Math.max(r, Math.min(184 - r, q[0])), Math.max(r, Math.min(104 - r, q[1]))); },
          up: () => {
            if (!cogida) return;
            deja();
            if (dist([c.x, c.y], fin) > 24) return ve(id, x0, y0); // la ha soltado lejos: vuelve a su sitio
            listo(); diana.remove(); ve(id, fin[0], fin[1]); (pg.luego || []).forEach(haz); later(pasa, 900);
          },
          cancel: () => { if (cogida) { deja(); ve(id, x0, y0); } }
        };
        ctx.sig = () => [[c.x, c.y], fin]; ctx.idle(() => ctx.pulse(c.dentro)); ctx.muestra();
      } else if (pg.pon) {
        // Poner unas cuantas cosas tocando: estrellas en el cielo o flores en la hierba. La voz las va contando
        const [k, zona] = pg.pon, arriba = zona === "cielo", z = arriba ? 15 : 22, puestas = [];
        let c = 0;
        // Ninguna encima de otra ni, en el cielo, detrás de alguien: si el sitio está cogido, va al hueco libre más cercano
        const libre = (x, y) => !puestas.some(p => dist(p, [x, y]) < z * .9) && !(arriba && Object.values(cosas).some(o => o.g.parentNode === escena && inBox([x, y], caja(o))));
        const sitio = (x, y) => { for (let d = 0; d < 184; d += z) for (const xx of [x + d, x - d]) if (xx >= 10 && xx <= 174 && libre(xx, y)) return [xx, y]; return [x, y]; };
        pide(sust(pg.di));
        ctx.on = { down: q => {
          if (q[0] < 0 || q[0] > 184 || c >= V.n || (arriba ? q[1] < 0 || q[1] > 80 : q[1] < 62 || q[1] > 104)) return;
          const en = sitio(Math.max(10, Math.min(174, q[0])), arriba ? Math.max(10, q[1]) : 80);
          c++; puestas.push(en); dibujo(`p${c}`, k, en[0], en[1], z, arriba ? "cielo" : ""); ctx.say(NUM[c]);
          if (c === V.n) { listo(); later(pasa, 900); }
        } };
        ctx.sig = () => [arriba ? [24 + c * 28, 22 + (c % 2) * 24] : [60 + c * 24, 92]]; ctx.idle(() => {}); ctx.muestra();
      } else if (pg.coge) {
        const [ok, op] = pg.coge, panel = el("g", {}, encima);
        el("rect", { x: 20, y: 68, width: 144, height: 32, rx: 6, fill: "#fff", stroke: INK, "stroke-width": .9 }, panel);
        const zs = ctx.baraja(["cuadrado", "triangulo", "rectangulo", "circulo"]).map((k, i) => { const x = 30 + i * 34, g = el("g", {}, panel); use(g, k, x, 73, 22); return { k, g, x: x - 4, y: 70, w: 30, h: 28 }; });
        pide(`Toca ${dicho(ok)}.`);
        ctx.on = { down: q => {
          const z = zs.find(z => inBox(q, z));
          if (!z) return;
          if (z.k !== ok) return ctx.no(z.g);
          listo(); panel.remove(); haz(op); later(pasa, 900);
        } };
        ctx.sig = () => centro(zs.find(z => z.k === ok));
        ctx.gesto = () => zs.map(z => [z.x + z.w / 2, z.y + z.h / 2]);
        ctx.idle(() => zs.forEach(z => ctx.pulse(z.g))); ctx.muestra();
      } else pasa();
    };
    pasa();
  }
});
