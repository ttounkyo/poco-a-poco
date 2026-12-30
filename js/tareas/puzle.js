// App «Poco a poco». Puzle: un dibujo partido en piezas que encajan.
"use strict";

Object.assign(TAREAS, {
  // Uno de los dibujos que ya hay (un animal, una forma…) hecho tarjeta, con su marco, y partido en piezas con salientes, como
  // las de un puzle de cartón. Las piezas esperan revueltas en la bandeja y se arrastran al tablero: soltada en su sitio (o
  // cerca), encaja; en el hueco de otra, vuelve a la bandeja y dice que no; en cualquier otra parte, vuelve sin más.
  // Nivel 1: cuatro piezas y el dibujo se ve debajo, en clarito. Nivel 2: seis piezas. Nivel 3: nueve, y debajo solo queda la
  // forma de cada hueco, con la tarjeta entera en pequeño al lado para mirarla.
  // Ninguna pieza es igual que otra, aunque le toque un trozo sin dibujo: las del borde llevan su parte del marco, y hasta
  // con nueve piezas no hay dos con los mismos lados rectos.
  puzle(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, k = ctx.otra(s.icons);
    // Lo que se parte: lo que ocupa el dibujo dentro de su caja de 100 × 100, con sitio para el marco, y ni muy ancho ni muy alto
    const mide = el("g", {}, svg); mide.innerHTML = ICONS[k];
    let bb = null; try { bb = mide.getBBox(); } catch (e) { /* sin medida, vale la caja entera */ }
    mide.remove();
    if (!bb || !(bb.width > 0 && bb.height > 0)) bb = { x: 10, y: 10, width: 80, height: 80 };
    let rw = bb.width + 20, rh = bb.height + 20;
    const prop = Math.max(.8, Math.min(1.35, rw / rh)); if (rw / rh > prop) rh = rw / prop; else rw = rh * prop;
    // z: de las medidas del dibujo a las del lienzo; P × Q: la tarjeta; (ix, iy): la esquina de lo que se ve del dibujo
    const z = 92 / Math.max(rw, rh), P = rw * z, Q = rh * z, ix = bb.x + bb.width / 2 - rw / 2, iy = bb.y + bb.height / 2 - rh / 2;
    const [cols, rows] = L === 1 ? [2, 2] : L === 3 ? [3, 3] : P >= Q ? [3, 2] : [2, 3], w = P / cols, h = Q / rows, n = cols * rows;
    const T = Math.min(w, h) * .24, K = T * 1.04, cw = w + 2 * K + 3, ch = h + 2 * K + 3; // el saliente, lo que sobresale y el sitio de cada pieza en la bandeja
    // Con la pantalla tumbada, el tablero va a la izquierda y la bandeja a la derecha; de pie, el tablero arriba y la bandeja debajo
    const marco = svg.getBoundingClientRect ? svg.getBoundingClientRect() : null, tumbado = !!marco && marco.width > marco.height * 1.2;
    const tx = tumbado ? 4 + P + 10 : (184 - cols * cw) / 2, ty = tumbado ? 3 : 4 + Q + 8;
    const W = tumbado ? tx + cols * cw + 3 : 184, H = ty + rows * ch + 1;
    const bx = tumbado ? 4 : (184 - P) / 2, by = tumbado && L < 3 ? (H - Q) / 2 : 4;
    ctx.view(W, H);
    const f = v => +v.toFixed(2);
    // La tarjeta entera, con la esquina en (0, 0): fondo blanco, marco del color del dibujo y el dibujo
    const tono = st.tema !== "tinta" && COLOR[k] && COLOR[k] !== "#ffffff" ? COLOR[k] : "#dfe2ea";
    const tarjeta = (g, fondo) => {
      if (fondo) el("rect", { width: f(P), height: f(Q), fill: "#fff", stroke: "none" }, g);
      el("rect", { x: 3, y: 3, width: f(P - 6), height: f(Q - 6), rx: 4.5, fill: "none", stroke: tono, "stroke-width": 2.4 }, g);
      use(g, k, f(-ix * z), f(-iy * z), f(100 * z));
    };
    // Los cortes: cada raya entre dos piezas lleva un saliente hacia un lado o hacia el otro, a suertes
    const signo = () => ctx.rand() < .5 ? 1 : -1;
    const V = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, signo)), Hz = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, signo));
    // Un lado de una pieza, de a hasta b: recto si es borde de la tarjeta (sg 0) o con el saliente hacia dentro o hacia fuera.
    // El saliente es simétrico: la pieza de al lado recorre la misma raya al revés y le sale la misma curva
    const lado = (a, b, sg) => {
      if (!sg) return `L${f(b[0])} ${f(b[1])}`;
      const len = dist(a, b), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, nx = -uy * sg, ny = ux * sg;
      const p = (u, v) => `${f(a[0] + ux * (len / 2 + u * T) + nx * v * T)} ${f(a[1] + uy * (len / 2 + u * T) + ny * v * T)}`;
      return `L${p(-.46, 0)}C${p(-.19, 0)} ${p(-.23, .27)} ${p(-.35, .38)}C${p(-.58, .69)} ${p(-.35, 1.04)} ${p(0, 1.04)}C${p(.35, 1.04)} ${p(.58, .69)} ${p(.35, .38)}C${p(.23, .27)} ${p(.19, 0)} ${p(.46, 0)}L${f(b[0])} ${f(b[1])}`;
    };
    const forma = (c, r) => {
      const A = [c * w, r * h], B = [A[0] + w, A[1]], D = [A[0], A[1] + h], E = [A[0] + w, A[1] + h];
      return `M${f(A[0])} ${f(A[1])}${lado(A, B, r ? Hz[r - 1][c] : 0)}${lado(B, E, c < cols - 1 ? -V[r][c] : 0)}${lado(E, D, r < rows - 1 ? -Hz[r][c] : 0)}${lado(D, A, c ? V[r][c - 1] : 0)}Z`;
    };
    const formas = Array.from({ length: n }, (_, i) => forma(i % cols, Math.floor(i / cols)));
    // El tablero: gris claro, con la forma de cada hueco y, en los niveles 1 y 2, la tarjeta debajo, en clarito
    const tablero = el("g", { transform: `translate(${f(bx)} ${f(by)})` }, svg);
    el("rect", { width: f(P), height: f(Q), fill: SOFT, stroke: "none" }, tablero);
    if (L < 3) tarjeta(el("g", { opacity: .3 }, tablero));
    formas.forEach(d => el("path", { d, fill: "none", stroke: GREY, "stroke-width": .6 }, tablero));
    el("rect", { width: f(P), height: f(Q), fill: "none", stroke: GREY, "stroke-width": .9 }, tablero);
    // En el nivel 3, la tarjeta entera en pequeño: al lado del tablero (de pie) o debajo (tumbado)
    if (L === 3) {
      const e = .4, g = el("g", { transform: `translate(${f(tumbado ? bx + P * (1 - e) / 2 : (bx - P * e) / 2)} ${f(tumbado ? by + Q + 7 : by + 2)}) scale(${e})` }, svg);
      tarjeta(g, true); el("rect", { width: f(P), height: f(Q), fill: "none", stroke: INK, "stroke-width": 2 }, g);
    }
    // Las piezas. Cada una es un grupo que se mueve entero (g) con otro dentro (cuerpo), que es el que late o se sacude y tiene
    // el origen en el centro de la pieza. sitio: dónde encaja; casa: dónde espera en la bandeja; (x, y): dónde está ahora
    const pon = (t, x, y, suave) => { t.x = x; t.y = y; t.g.classList.toggle("suelta", !!suave); t.g.style.transform = `translate(${f(x)}px, ${f(y)}px)`; };
    let orden; do orden = ctx.baraja(formas.map((_, i) => i)); while (orden.some((j, i) => j === i)); // ninguna espera en el mismo sitio en que va
    const piezas = formas.map((d, i) => {
      const cx = (i % cols) * w + w / 2, cy = Math.floor(i / cols) * h + h / 2, j = orden[i], id = `pz-${nid()}`;
      const g = el("g", { class: "ficha" }, svg), cuerpo = el("g", { class: "pieza" }, g), fijo = el("g", { transform: `translate(${f(-cx)} ${f(-cy)})` }, cuerpo);
      el("path", { d }, el("clipPath", { id }, fijo));
      tarjeta(el("g", { "clip-path": `url(#${id})` }, fijo), true);
      const borde = el("path", { d, fill: "none", stroke: INK, "stroke-width": .9, "stroke-linejoin": "round", style: "transition:opacity .6s ease-out" }, fijo);
      const t = { g, cuerpo, borde, j, sitio: [bx + cx, by + cy], casa: [tx + (j % cols) * cw + cw / 2, ty + Math.floor(j / cols) * ch + ch / 2], done: false };
      pon(t, t.casa[0], t.casa[1]);
      return t;
    });
    let drag = null, fin = false, hechas = 0;
    const libres = () => piezas.filter(t => !t.done), lado1 = Math.min(w, h);
    // La pieza de la bandeja que hay bajo el dedo (contando sus salientes); si hay dos, la más cercana
    const bajo = p => { let m = null, d = 1e9; for (const t of libres()) if (Math.abs(p[0] - t.x) <= w / 2 + K && Math.abs(p[1] - t.y) <= h / 2 + K) { const e = dist(p, [t.x, t.y]); if (e < d) { d = e; m = t; } } return m; };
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
      ctx.say(`¡${dicho(k)}!`); later(ctx.done, 1300);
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
