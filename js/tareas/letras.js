// App «Poco a poco». Juegos con letras: la que falta, el camino de una letra y por cuál empieza.
"use strict";

Object.assign(TAREAS, {
  // Un dibujo y su palabra con un hueco: se toca la letra que falta o se arrastra hasta el hueco.
  // Nivel 1: falta la primera letra. Después, cualquiera, y en el nivel 3 hay cuatro letras para elegir.
  missing(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, items = ctx.coge(s.words, 3), que = s.falta === "vocal" ? "la vocal que falta" : L === 1 ? "la letra con la que empieza" : "la letra que falta";
    ctx.view(184, 176);
    let r = 0;
    const step = () => {
      clear(svg);
      const icon = items[r], w = palabra(icon), cs = [...w], vocales = cs.map((ch, i) => "AEIOU".includes(sinTilde(ch)) ? i : -1).filter(i => i >= 0);
      // falta: "vocal" quita siempre una vocal. Si no, en el nivel 1 falta la primera letra y después, cualquiera
      const at = s.falta === "vocal" && vocales.length ? ctx.uno(vocales) : L === 1 ? 0 : ctx.ent(0, cs.length - 1), ok = cs[at];
      const H = Math.min(30, 172 * 100 / wordWidth(w, 100)), top = 70 + (30 - H) / 2, g = wordGap(H);
      use(svg, icon, 64, 2, 56);
      let x = (184 - wordWidth(w, H)) / 2;
      const xs = cs.map(ch => { const x0 = x; x += widthOf(ch, H) + g; return x0; });
      const gap = { x: xs[at] - 3.5, y: top - 4.5, w: widthOf(ok, H) + 7, h: H + 9 };
      const hueco = el("rect", { x: gap.x, y: gap.y, width: gap.w, height: gap.h, rx: 3.5, fill: SOFT, stroke: GREY, "stroke-width": .7, "stroke-dasharray": "2.6 2.2" }, svg);
      cs.forEach((ch, i) => { if (i !== at) drawGlyph(svg, ch, xs[i], top, H, "plain", INK, { w: 9 }); });
      const otras = ctx.coge([...(s.falta === "vocal" ? "AEIOU" : "AEIOULTPMSNDCRBG")].filter(ch => ch !== sinTilde(ok)), L === 3 ? 3 : 2);
      const F = fichas(ctx, { ks: [ok, ...otras], ok, y: 122, gap,
        pone: () => { hueco.setAttribute("fill", "#fff"); hueco.removeAttribute("stroke-dasharray"); drawGlyph(svg, ok, xs[at], top, H, "plain", INK, { w: 9 }); },
        bien: () => { ctx.say(w); r++; ctx.next(r, 3, step); } });
      ctx.on = F; ctx.sig = F.sig; ctx.gesto = F.gesto; ctx.idle(F.pista);
      ctx.repeat = `¿Qué letra falta? Di el nombre del dibujo y toca ${que}. ${w}.`;
      if (r) ctx.say(w); else ctx.first = ctx.repeat;
    };
    step();
  },

  // Camino de letras en una cuadrícula de 5 × 6: se pisan en orden las casillas con la letra. La letra y el camino cambian cada vez.
  lpath(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, C = 26, x0 = 27, y0 = 3, letter = ctx.otra([...s.letters]), otras = otrasLetras(letter, L), nom = LETRA[letter];
    // El camino va de izquierda a derecha y en cada columna sube o baja unas casillas, sin tocarse a sí mismo:
    // solo cambia de sentido después de una columna en la que no ha subido ni bajado
    const camino = () => {
      let r = ctx.ent(0, 5), last = 0, since = 9;
      const p = [];
      for (let c = 0; c < 5; c++) {
        p.push([c, r]);
        const dirs = (last && since < 1 ? [last] : [-1, 1]).filter(d => d > 0 ? r < 5 : r > 0);
        let v = dirs.length ? ctx.ent(0, L === 3 ? 3 : 2) : 0;
        if (!v) { since++; continue; }
        const d = ctx.uno(dirs); v = Math.min(v, d > 0 ? 5 - r : r);
        for (let k = 0; k < v; k++) { r += d; p.push([c, r]); }
        last = d; since = 0;
      }
      return p;
    };
    let path;
    do path = camino(); while (path.length < (L === 3 ? 10 : 8) || path.length > (L === 3 ? 13 : 10));
    const n = path.length, on = new Set(path.map(p => p.join()));
    ctx.view(184, 162);
    ctx.titulo(`SIGUE LA ${letter}`);
    ctx.first = ctx.repeat = `Sigue la ${nom}. Empieza en el punto verde y toca solo las casillas que tienen la ${nom}.`;
    const mid = ([c, r]) => [x0 + c * C + C / 2, y0 + r * C + C / 2];
    const fills = el("g", {}, svg), cells = {};
    const route = el("polyline", { fill: "none", stroke: INK, "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .22, points: "" }, svg);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
      const bg = el("rect", { x: x0 + c * C, y: y0 + r * C, width: C, height: C, fill: "#fff", stroke: GREY, "stroke-width": .4 }, fills), g = el("g", {}, svg);
      glyph(g, on.has(`${c},${r}`) ? letter : ctx.uno(otras), x0 + c * C + C / 2, y0 + r * C + 6, 14, 9);
      cells[`${c},${r}`] = { bg, g, seen: false };
    }
    el("rect", { x: x0, y: y0, width: 5 * C, height: 6 * C, rx: 2, fill: "none", stroke: INK, "stroke-width": .8 }, svg);
    const a = mid(path[0]), b = mid(path[n - 1]), line = [[x0 - 3, a[1]]];
    use(svg, s.from, 2, a[1] - 10, 20);
    const dot = el("circle", { cx: x0 - 3, cy: a[1], r: 3, fill: GREEN, stroke: "none" }, svg);
    use(svg, s.to, x0 + 5 * C + 4, b[1] - 10, 20);
    let k = 0;
    const enter = (p, tap) => {
      if (k >= n) return false;
      if (!k && dist(p, [x0 - 3, a[1]]) <= ctx.tol()) p = mid(path[0]); // tocar el punto verde es pisar la primera casilla
      const c = Math.floor((p[0] - x0) / C), r = Math.floor((p[1] - y0) / C);
      if (c < 0 || c > 4 || r < 0 || r > 5) return false;
      const cell = cells[`${c},${r}`];
      if (c !== path[k][0] || r !== path[k][1]) {
        // Una casilla con la letra que aún no toca no es un fallo: se le enseña cuál va ahora. Otra letra sí dice que no.
        if (tap && !cell.seen) { if (on.has(`${c},${r}`)) ctx.pulse(cells[path[k].join()].g); else ctx.no(cell.g); }
        return false;
      }
      const m = mid([c, r]);
      if (!tap && (Math.abs(p[0] - m[0]) > C * .4 || Math.abs(p[1] - m[1]) > C * .4)) return false; // al arrastrar hay que entrar bien en la casilla
      cell.seen = true; cell.bg.setAttribute("fill", SEEN); line.push(m); k++;
      if (k === n) line.push([x0 + 5 * C + 4, b[1]]);
      route.setAttribute("points", line.map(q => q.join()).join(" "));
      ctx.progress(k, n); if (k === n) ctx.done();
      return true;
    };
    ctx.on = { down: p => enter(p, true), move: p => { enter(p, false); } };
    ctx.sig = () => k < n ? [mid(path[k])] : null;
    ctx.idle(() => ctx.pulse(k && k < n ? cells[path[k].join()].g : dot));
  },

  // Una letra grande y tres o cuatro dibujos: se toca el que empieza por esa letra
  inicial(ctx, s) {
    const { svg } = ctx, n = ctx.nivel === 1 ? 3 : 4, vistas = new Set();
    ctx.view(184, 142);
    let r = 0;
    const step = () => {
      clear(svg);
      // letras: de qué letras puede ser la que se pregunta (por ejemplo, solo vocales)
      const vale = k => (!s.letras || s.letras.includes(inicial(k))) && !vistas.has(inicial(k)), buenos = s.icons.filter(vale);
      const ok = ctx.uno(buenos.length ? buenos : s.icons), ch = inicial(ok), ops = [ok, ...distintas(ctx, s.icons.filter(k => inicial(k) !== ch), n - 1)];
      vistas.add(ch);
      glyph(svg, ch, 92, 6, 50, 10);
      const F = fichas(ctx, { ks: ops, ok, y: 76, tw: n === 3 ? 52 : 42, th: 56, bien: () => { ctx.say(nombre(ok)); r++; ctx.next(r, 3, step, 1400); } });
      ctx.on = F; ctx.sig = F.sig; ctx.gesto = F.gesto; ctx.idle(F.pista);
      ctx.repeat = `¿Cuál empieza por la ${LETRA[ch]}? Di el nombre de cada dibujo y toca el que empieza por la ${LETRA[ch]}.`;
      if (r) ctx.say(`¿Cuál empieza por la ${LETRA[ch]}?`); else ctx.first = ctx.repeat;
    };
    step();
  }
});

// El camino a leer: de la letra a la sílaba, y de la sílaba a la palabra
Object.assign(TAREAS, {
  // ¿Por qué sílaba empieza? Un dibujo y tres sílabas: se toca la suya (SILABAS, en datos/cosas.js)
  silaba(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, pool = s.icons.filter(k => SILABAS[k]), todas = [...new Set(pool.map(k => SILABAS[k]))], vistas = new Set();
    ctx.view(184, 150);
    let r = 0;
    const step = () => {
      clear(svg);
      const nuevas = pool.filter(k => !vistas.has(SILABAS[k])), k = ctx.uno(nuevas.length ? nuevas : pool), ok = SILABAS[k];
      vistas.add(ok);
      // Nivel 1: las otras sílabas empiezan por otra letra. Después pueden empezar igual (PA, PE), que obliga a fijarse en la vocal
      // (desde el nivel 2, si hay una que empieza igual, sale siempre)
      const cand = todas.filter(x => x !== ok && (L > 1 || x[0] !== ok[0])), gemelas = L > 1 ? cand.filter(x => x[0] === ok[0]) : [], una = gemelas.length ? [ctx.uno(gemelas)] : [];
      const otras = [...una, ...ctx.coge(cand.filter(x => !una.includes(x)), (L === 3 ? 3 : 2) - una.length)];
      use(svg, k, 62, 6, 60);
      const F = fichas(ctx, { ks: [ok, ...otras], ok, y: 84, tw: L === 3 ? 42 : 52, th: 54, bien: () => { ctx.say(`${ok}, de ${nombre(k)}.`); r++; ctx.next(r, 3, step, 1500); } });
      ctx.on = F; ctx.sig = F.sig; ctx.gesto = F.gesto; ctx.idle(F.pista);
      ctx.repeat = `${s.say} ${nombre(k)}.`;
      if (r) ctx.say(nombre(k)); else ctx.first = ctx.repeat;
    };
    step();
  },

  // Lee y toca: una palabra escrita y tres o cuatro dibujos; se toca el de la palabra. La voz no la dice hasta que acierta
  // y, si se atasca o pide ayuda al compañero, se la dice: mejor oírla que quedarse parado
  lee(ctx, s) {
    // Nivel 1: palabras de hasta cuatro letras. Nivel 2: de hasta seis. Nivel 3: las largas, de seis a nueve
    const { svg } = ctx, L = ctx.nivel, n = L === 1 ? 3 : 4, [de, a] = [[1, 4], [1, 6], [6, 9]][L - 1], cortas = s.words.filter(k => { const l = [...palabra(k)].length; return l >= de && l <= a; });
    const palabras = ctx.coge(cortas.length >= 3 ? cortas : s.words, 3);
    ctx.view(184, 150);
    let r = 0;
    const step = () => {
      clear(svg);
      const ok = palabras[r], w = palabra(ok), H = Math.min(34, 170 * 100 / wordWidth(w, 100));
      drawWord(svg, w, (184 - wordWidth(w, H)) / 2, 14 + (34 - H) / 2, H, "plain", INK, { w: 9 });
      // Nivel 1: los otros dibujos empiezan por otra letra. Después pueden empezar igual: hay que leer más que la primera
      const otros = ctx.coge(s.words.filter(k => k !== ok && palabra(k) !== w && (L > 1 || inicial(k) !== inicial(ok))), n - 1);
      const F = fichas(ctx, { ks: [ok, ...otros], ok, y: 82, tw: n === 3 ? 52 : 42, th: 56, bien: () => { ctx.say(w); r++; ctx.next(r, 3, step, 1400); } });
      ctx.on = F; ctx.sig = F.sig; ctx.gesto = F.gesto;
      ctx.idle(() => { F.pista(); if (!F.busy()) ctx.say(w); });
      ctx.repeat = s.say;
      if (!r) ctx.first = s.say;
    };
    step();
  }
});
