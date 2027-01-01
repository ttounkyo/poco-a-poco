// App «Poco a poco». Puzle: un dibujo partido en piezas que encajan.
"use strict";

Object.assign(TAREAS, {
  // Uno o dos de los dibujos que ya hay (animales, formas…) hechos tarjeta, con su marco, y la tarjeta partida en piezas con
  // salientes, como las de un puzle de cartón. Las piezas esperan revueltas en la bandeja y se arrastran al tablero: soltada en
  // su sitio (o cerca), encaja; en el hueco de otra, vuelve a la bandeja y dice que no; en cualquier otra parte, vuelve sin más.
  // Cuatro, seis, ocho o diez piezas (2 × 2, 3 × 2, 4 × 2 y 5 × 2). Con ocho y con diez la tarjeta lleva dos dibujos, uno al
  // lado del otro y cada uno con su marco: así las piezas salen casi cuadradas y todas llevan algo.
  // Si la hoja dice cuántas piezas (`piezas`), el nivel solo cambia la ayuda. Nivel 1: el dibujo se ve debajo, en clarito.
  // Nivel 2: debajo solo queda la forma de cada hueco, con la tarjeta entera aparte, en pequeño, para mirarla. Nivel 3: ni los
  // huecos: el tablero vacío y la tarjeta pequeña. Si no lo dice, crece con el nivel: cuatro y seis piezas con el dibujo
  // debajo, y ocho con los huecos y la tarjeta pequeña.
  // Ninguna pieza es igual que otra, aunque le toque un trozo sin dibujo: las del borde llevan su parte del marco y los
  // salientes se sortean hasta que no hay dos piezas con el mismo contorno.
  puzle(ctx, s) {
    // Por escrito, el renglón de la instrucción tiene que estar ya puesto antes de medir el lienzo, porque le quita alto
    ctx.orden(s.say);
    const { svg } = ctx, L = ctx.nivel, fijas = [4, 6, 8, 10].includes(s.piezas);
    const n = fijas ? s.piezas : [4, 6, 8][L - 1], ayuda = fijas ? L : L < 3 ? 1 : 2; // ayuda: 1, el dibujo debajo; 2, los huecos y la tarjeta pequeña; 3, solo la tarjeta pequeña
    // El color del marco de cada dibujo. Con ocho y diez piezas van dos dibujos, y el segundo se busca con un marco de otro color
    // (bien distinto, si lo hay): así las piezas de cada uno se distinguen también por el marco
    const tono = q => st.tema !== "tinta" && COLOR[q] && COLOR[q] !== "#ffffff" ? COLOR[q] : "#dfe2ea";
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lejos = (a, b) => rgb(a).reduce((t, v, i) => t + Math.abs(v - rgb(b)[i]), 0) > 100;
    const k = ctx.otra(s.icons), resto = s.icons.filter(x => x !== k), otros = resto.filter(x => lejos(tono(x), tono(k)));
    const ks = n > 6 && resto.length ? [k, ctx.uno(otros.length ? otros : resto)] : [k], m = ks.length;
    // Lo que se parte: lo que ocupa cada dibujo dentro de su caja de 100 × 100, con sitio para el marco, y ni muy ancho ni muy
    // alto. Con dos dibujos, las dos mitades miden lo mismo y cada dibujo va centrado en la suya
    const bbs = ks.map(q => {
      const g = el("g", {}, svg); g.innerHTML = ICONS[q];
      let b = null; try { b = g.getBBox(); } catch (e) { /* sin medida, vale la caja entera */ }
      g.remove();
      return b && b.width > 0 && b.height > 0 ? b : { x: 10, y: 10, width: 80, height: 80 };
    });
    let rw = Math.max(...bbs.map(b => b.width)) + 20, rh = Math.max(...bbs.map(b => b.height)) + 20;
    const prop = Math.max(n === 10 ? 1 : .8, Math.min(n === 10 ? 1.5 : 1.35, rw / rh)); if (rw / rh > prop) rh = rw / prop; else rw = rh * prop;
    // z: de las medidas del dibujo a las del lienzo; M × Q: cada mitad; P × Q: la tarjeta entera
    const z = 92 / Math.max(rw, rh), M = rw * z, P = M * m, Q = rh * z;
    const [cols, rows] = n === 4 ? [2, 2] : n === 6 ? (P >= Q ? [3, 2] : [2, 3]) : [n / 2, 2], w = P / cols, h = Q / rows;
    const T = Math.min(w, h) * .24, K = T * 1.04, cw = w + 2 * K + 3, ch = h + 2 * K + 3; // el saliente, lo que sobresale y el sitio de cada pieza en la bandeja
    // Dónde va cada cosa. El tablero y la bandeja pueden ir uno al lado de la otra («lado») o uno encima de la otra («bajo»), la
    // bandeja con más o menos columnas, y la tarjeta pequeña debajo del tablero, a su izquierda o encima («alto»). Se prueban
    // todas las maneras y se queda la que deja las piezas más grandes en el lienzo que hay: así vale para la tableta y el móvil,
    // de pie y tumbados, y para los tableros anchos de ocho y diez piezas
    const marco = svg.getBoundingClientRect ? svg.getBoundingClientRect() : null, aw = marco && marco.width > 0 ? marco.width : 4, ah = marco && marco.height > 0 ? marco.height : 3;
    const e = .4, mw = ayuda > 1 ? P * e : 0, mh = ayuda > 1 ? Q * e : 0;
    let sale = null;
    for (let tc = 1; tc <= n; tc++) {
      const TH = Math.ceil(n / tc) * ch, TW = tc * cw;
      const mira = (modo, W, H) => { const esc = Math.min(aw / W, ah / H); if (!sale || esc > sale.esc * 1.001) sale = { modo, tc, W, H, esc }; };
      mira("lado", 4 + P + 10 + TW + 3, Math.max(Q + (mh ? 7 + mh : 0) + 8, TH + 4));
      mira("bajo", Math.max(P + (mw ? mw + 8 : 0), TW) + 8, 4 + Q + 8 + TH + 1);
      if (mh) mira("alto", Math.max(P, TW) + 8, 4 + mh + 6 + Q + 8 + TH + 1);
    }
    const { modo, tc, W, H } = sale, TW = tc * cw, TH = Math.ceil(n / tc) * ch;
    let bx, by, tx, ty, mx, my; // la esquina del tablero, la de la bandeja y la de la tarjeta pequeña
    if (modo === "lado") { bx = 4; by = (H - Q - (mh ? 7 + mh : 0)) / 2; tx = 4 + P + 10; ty = (H - TH) / 2; mx = bx + (P - mw) / 2; my = by + Q + 7; }
    else {
      const fila = P + (modo === "bajo" && mw ? mw + 8 : 0), x0 = (W - fila) / 2;
      by = modo === "alto" ? 4 + mh + 6 : 4; bx = x0 + fila - P; tx = (W - TW) / 2; ty = by + Q + 8;
      mx = modo === "alto" ? (W - mw) / 2 : x0; my = modo === "alto" ? 4 : by + (Q - mh) / 2;
    }
    ctx.view(W, H);
    const f = v => +v.toFixed(2);
    // La tarjeta entera, con la esquina en (0, 0): fondo blanco y, en cada mitad, el marco del color de su dibujo y el dibujo
    const tarjeta = (g, fondo) => {
      if (fondo) el("rect", { width: f(P), height: f(Q), fill: "#fff", stroke: "none" }, g);
      ks.forEach((q, i) => {
        el("rect", { x: f(i * M + 3), y: 3, width: f(M - 6), height: f(Q - 6), rx: 4.5, fill: "none", stroke: tono(q), "stroke-width": 2.4 }, g);
        use(g, q, f(i * M + M / 2 - (bbs[i].x + bbs[i].width / 2) * z), f(Q / 2 - (bbs[i].y + bbs[i].height / 2) * z), f(100 * z));
      });
    };
    // Los cortes: cada raya entre dos piezas lleva un saliente hacia un lado o hacia el otro, a suertes. Se sortea otra vez
    // mientras haya dos piezas con el mismo contorno (con ocho y diez piezas, las del medio de cada fila tienen los mismos lados rectos)
    const signo = () => ctx.rand() < .5 ? 1 : -1;
    let V, Hz, vueltas = 0;
    // El contorno de una pieza: cómo es cada lado (arriba, derecha, abajo, izquierda): 0, recto; 1 o -1, el saliente hacia un lado o hacia el otro
    const contorno = (c, r) => [r ? Hz[r - 1][c] : 0, c < cols - 1 ? -V[r][c] : 0, r < rows - 1 ? -Hz[r][c] : 0, c ? V[r][c - 1] : 0];
    do {
      V = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, signo)); Hz = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, signo));
    } while (new Set(Array.from({ length: n }, (_, i) => String(contorno(i % cols, Math.floor(i / cols))))).size < n && ++vueltas < 200);
    // Un lado de una pieza, de a hasta b: recto si es borde de la tarjeta (sg 0) o con el saliente hacia dentro o hacia fuera.
    // El saliente es simétrico: la pieza de al lado recorre la misma raya al revés y le sale la misma curva
    const lado = (a, b, sg) => {
      if (!sg) return `L${f(b[0])} ${f(b[1])}`;
      const len = dist(a, b), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, nx = -uy * sg, ny = ux * sg;
      const p = (u, v) => `${f(a[0] + ux * (len / 2 + u * T) + nx * v * T)} ${f(a[1] + uy * (len / 2 + u * T) + ny * v * T)}`;
      return `L${p(-.46, 0)}C${p(-.19, 0)} ${p(-.23, .27)} ${p(-.35, .38)}C${p(-.58, .69)} ${p(-.35, 1.04)} ${p(0, 1.04)}C${p(.35, 1.04)} ${p(.58, .69)} ${p(.35, .38)}C${p(.23, .27)} ${p(.19, 0)} ${p(.46, 0)}L${f(b[0])} ${f(b[1])}`;
    };
    const forma = (c, r) => {
      const A = [c * w, r * h], B = [A[0] + w, A[1]], D = [A[0], A[1] + h], E = [A[0] + w, A[1] + h], sg = contorno(c, r);
      return `M${f(A[0])} ${f(A[1])}${lado(A, B, sg[0])}${lado(B, E, sg[1])}${lado(E, D, sg[2])}${lado(D, A, sg[3])}Z`;
    };
    const formas = Array.from({ length: n }, (_, i) => forma(i % cols, Math.floor(i / cols)));
    // El tablero: gris claro, con la forma de cada hueco (menos con la ayuda 3) y, con la ayuda 1, la tarjeta debajo, en clarito
    const tablero = el("g", { transform: `translate(${f(bx)} ${f(by)})` }, svg);
    el("rect", { width: f(P), height: f(Q), fill: SOFT, stroke: "none" }, tablero);
    if (ayuda === 1) tarjeta(el("g", { opacity: .3 }, tablero));
    if (ayuda < 3) formas.forEach(d => el("path", { d, fill: "none", stroke: GREY, "stroke-width": .6 }, tablero));
    el("rect", { width: f(P), height: f(Q), fill: "none", stroke: GREY, "stroke-width": .9 }, tablero);
    // Sin el dibujo debajo, la tarjeta entera en pequeño, para mirarla
    if (ayuda > 1) {
      const g = el("g", { transform: `translate(${f(mx)} ${f(my)}) scale(${e})` }, svg);
      tarjeta(g, true); el("rect", { width: f(P), height: f(Q), fill: "none", stroke: INK, "stroke-width": 2 }, g);
    }
    // Las piezas. Cada una es un grupo que se mueve entero (g) con otro dentro (cuerpo), que es el que late o se sacude y tiene
    // el origen en el centro de la pieza. sitio: dónde encaja; casa: dónde espera en la bandeja; (x, y): dónde está ahora
    const pon = (t, x, y, suave) => { t.x = x; t.y = y; t.g.classList.toggle("suelta", !!suave); t.g.style.transform = `translate(${f(x)}px, ${f(y)}px)`; };
    let orden; do orden = ctx.baraja(formas.map((_, i) => i)); while (orden.some((j, i) => j === i)); // ninguna espera en el mismo sitio en que va
    // El sitio j de la bandeja: por filas de tc, y la última fila, si no se llena, centrada
    const espera = j => { const r = Math.floor(j / tc), hay = Math.min(tc, n - r * tc); return [tx + (tc - hay) * cw / 2 + (j % tc) * cw + cw / 2, ty + r * ch + ch / 2]; };
    const piezas = formas.map((d, i) => {
      const cx = (i % cols) * w + w / 2, cy = Math.floor(i / cols) * h + h / 2, j = orden[i], id = `pz-${nid()}`;
      const g = el("g", { class: "ficha" }, svg), cuerpo = el("g", { class: "pieza" }, g), fijo = el("g", { transform: `translate(${f(-cx)} ${f(-cy)})` }, cuerpo);
      el("path", { d }, el("clipPath", { id }, fijo));
      tarjeta(el("g", { "clip-path": `url(#${id})` }, fijo), true);
      const borde = el("path", { d, fill: "none", stroke: INK, "stroke-width": .9, "stroke-linejoin": "round", style: "transition:opacity .6s ease-out" }, fijo);
      const t = { g, cuerpo, borde, j, sitio: [bx + cx, by + cy], casa: espera(j), done: false };
      pon(t, t.casa[0], t.casa[1]);
      return t;
    });
    let drag = null, fin = false, hechas = 0;
    const libres = () => piezas.filter(t => !t.done), lado1 = Math.min(w, h);
    // La pieza de la bandeja que hay bajo el dedo (contando sus salientes); si hay dos, la más cercana
    const bajo = p => { let mas = null, d = 1e9; for (const t of libres()) if (Math.abs(p[0] - t.x) <= w / 2 + K && Math.abs(p[1] - t.y) <= h / 2 + K) { const q = dist(p, [t.x, t.y]); if (q < d) { d = q; mas = t; } } return mas; };
    const encaja = t => {
      t.done = true; hechas++; pon(t, t.sitio[0], t.sitio[1], true);
      ctx.acierta(hechas, n);
      if (hechas < n) return;
      // Ya está entero: se van las rayas de los cortes y encima aparece la tarjeta de una pieza, con su borde (así no queda
      // a la vista ni el filo de los cortes), y se dice qué es
      fin = true;
      later(() => {
        piezas.forEach(o => { o.borde.style.opacity = 0; });
        const g = el("g", { transform: `translate(${f(bx)} ${f(by)})`, style: "opacity:0;transition:opacity .6s ease-out" }, svg);
        tarjeta(g, true); el("rect", { width: f(P), height: f(Q), fill: "none", stroke: INK, "stroke-width": .9 }, g);
        g.getBoundingClientRect(); g.style.opacity = 1;
      }, 350);
      ctx.say(`¡${ks.map(dicho).join(" y ")}!`); later(ctx.done, 1300);
    };
    ctx.on = {
      down: p => {
        if (fin || drag) return;
        const t = bajo(p);
        if (!t) return;
        drag = { t, p0: p, x0: t.x, y0: t.y, far: false }; svg.appendChild(t.g); t.g.classList.remove("suelta"); // la que se coge pasa por encima de las demás
        return true;
      },
      move: p => {
        if (!drag) return;
        const { t, p0, x0, y0 } = drag;
        if (dist(p, p0) > 4) drag.far = true;
        if (drag.far) pon(t, Math.max(w / 2, Math.min(W - w / 2, x0 + p[0] - p0[0])), Math.max(h / 2, Math.min(H - h / 2, y0 + p[1] - p0[1])));
      },
      up: () => {
        if (!drag) return;
        const { t, far } = drag; drag = null;
        if (!far) return ctx.pulse(t.cuerpo); // un toque sin moverla: late, para que se vea que se puede coger
        // Ante la duda, a favor del niño: su sitio vale con soltarla cerca; el hueco de otra solo cuenta si la deja bien encima
        if (dist([t.x, t.y], t.sitio) <= Math.max(ctx.tol(), lado1 * .6)) return encaja(t);
        const otro = piezas.some(o => o !== t && !o.done && dist([t.x, t.y], o.sitio) <= lado1 * .38);
        pon(t, t.casa[0], t.casa[1], true);
        if (otro) later(() => ctx.no(t.cuerpo), 240); // cuando ya ha vuelto a la bandeja
      },
      cancel: () => { if (drag) { pon(drag.t, drag.t.casa[0], drag.t.casa[1], true); drag = null; } }
    };
    ctx.sig = () => { const t = libres()[0]; return t && !fin && !drag ? [[t.x, t.y], t.sitio] : null; }; // con una pieza cogida, nada: el dedo verde no puede ir a su hueco
    // El dedo enseña el gesto sin decir dónde va cada una: de la primera pieza de la bandeja a varios huecos del tablero
    ctx.gesto = () => {
      const l = libres(); if (fin || drag || !l.length) return null;
      const t = l.reduce((a, b) => a.j < b.j ? a : b), hs = l.map(o => o.sitio);
      return arrastre([[t.x, t.y], ...(hs.length > 3 ? [hs[0], hs[hs.length >> 1], hs[hs.length - 1]] : hs)]);
    };
    ctx.idle(() => { if (!drag && !fin) libres().forEach(t => ctx.pulse(t.cuerpo)); }); // con una pieza cogida no laten
  }
});
