// App «Poco a poco». Mirar bien y pensar: unir puntos, laberintos, unir parejas, el diferente, series, parejas de memoria, colorear y escuchar órdenes.
"use strict";

Object.assign(TAREAS, {
  // Unir puntos en orden, arrastrando de uno a otro o tocándolos. Al cerrar, la figura se rellena.
  dots(ctx, s) {
    const { svg } = ctx, F = FIGURAS[ctx.otra(s.figs)], esp = ctx.rand() < .5;
    // La misma figura tampoco sale igual: mira al otro lado, se recorre del revés o se empieza por otro punto
    let P = F.pts.map(([x, y, o = {}]) => ({ x: esp ? 184 - x : x, y, i: o.i, l: o.l && [esp ? -o.l[0] : o.l[0], o.l[1]] }));
    if (ctx.rand() < .5) P.reverse();
    const k0 = ctx.ent(0, P.length - 1); P = [...P.slice(k0), ...P.slice(0, k0)];
    const pts = P.map(p => [p.x, p.y]), n = pts.length, cx = esp ? 184 - F.c[0] : F.c[0], cy = F.c[1], total = n + 1;
    // El lienzo se ajusta a la figura (y a sus números) para que salga lo más grande posible
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x1 = Math.min(...xs) - 17, y1 = Math.min(...ys) - 17;
    ctx.view(Math.max(...xs) + 17 - x1, Math.max(...ys) + 17 - y1, y1, x1);
    const fill = el("polygon", { points: pts.map(p => p.join()).join(" "), fill: F.fill || "#f7df86", stroke: "none", class: "relleno" }, svg);
    if (F.pre) el("g", { fill: "none", stroke: INK, "stroke-width": .9, ...(esp ? { transform: "translate(184 0) scale(-1 1)" } : {}) }, svg).innerHTML = F.pre; // encima del relleno, para que no lo tape
    const lines = el("g", { stroke: INK, "stroke-width": 1.6, "stroke-linecap": "round" }, svg);
    const rubber = el("line", { stroke: GREY, "stroke-width": 1.2, "stroke-dasharray": "2.6 2.6", "stroke-linecap": "round", visibility: "hidden" }, svg);
    const labs = [], marks = pts.map(([x, y], i) => {
      const d = Math.hypot(x - cx, y - cy) || 1, k = P[i].i ? -1 : 1;
      const [lx, ly] = P[i].l || [k * (x - cx) / d * 11, k * (y - cy) / d * 11];
      labs[i] = [x + lx, y + ly]; glyph(svg, i + 1, x + lx, y + ly - 4, 8, 11);
      return el("circle", { cx: x, cy: y, r: i ? 2.1 : 3.4, fill: i ? INK : GREEN, stroke: "none", "data-dot": i + 1 }, svg);
    });
    let k = 0; // a cuántos puntos se ha llegado
    const hit = p => {
      const t = pts[k % n];
      if (Math.min(dist(p, t), dist(p, labs[k % n])) > ctx.tol()) return false; // tocar el número vale como tocar su punto
      if (k) { const a = pts[k - 1]; el("line", { x1: a[0], y1: a[1], x2: t[0], y2: t[1] }, lines); }
      k++;
      // Al llegar al último número falta cerrar la figura: se dice y se señala, porque la frase del principio ya no se oye
      if (k <= n) ctx.say(k === n ? `${NUM[k]}. Y vuelve al punto verde.` : NUM[k]);
      if (k === n) ctx.pulse(marks[0]);
      ctx.progress(k, total);
      if (k === total) { vis(rubber, false); fill.classList.add("lleno"); ctx.done(); }
      return true;
    };
    const band = p => {
      if (!k || k >= total) return;
      const a = pts[k - 1];
      rubber.setAttribute("x1", a[0]); rubber.setAttribute("y1", a[1]); rubber.setAttribute("x2", p[0]); rubber.setAttribute("y2", p[1]); vis(rubber, true);
    };
    // El punto (o su número) que queda más cerca del dedo, si hay alguno a mano
    const cerca = p => { let m = -1, d = ctx.tol(); pts.forEach((q, i) => { const e = Math.min(dist(p, q), dist(p, labs[i])); if (e <= d) { d = e; m = i; } }); return m; };
    ctx.on = {
      down: p => {
        if (hit(p)) return true;
        // Solo es un fallo saltarse un número: tocar uno al que todavía no ha llegado. Volver a poner el dedo en uno por el que
        // ya ha pasado no lo es: quien une los puntos de uno en uno levanta el dedo y lo apoya otra vez en el último para seguir
        const j = cerca(p), sigue = k > 0 && Math.min(dist(p, pts[k - 1]), dist(p, labs[k - 1])) <= ctx.tol() * 1.5;
        if (j > k && !sigue) ctx.no(marks[j]);
        if (!k) return ctx.pulse(marks[0]);
        band(p); return sigue;
      },
      move: p => { hit(p); band(p); },
      up: () => vis(rubber, false),
      cancel: () => vis(rubber, false)
    };
    ctx.sig = () => k < total ? [pts[k % n]] : null;
    ctx.idle(() => ctx.pulse(marks[k % n]));
  },

  // Laberinto de pasillos anchos, nuevo cada vez: se lleva el punto verde hasta el otro dibujo sin atravesar paredes.
  // La raya la hace él: el punto sigue al dedo por dentro de los pasillos (las paredes lo paran, y resbala por ellas) y va
  // dejando dibujado por dónde pasa, también cuando se mete por un pasillo sin salida. No se borra ni se endereza hasta el
  // final: así ve el camino que lleva hecho, aunque se equivoque. Por un pasillo sin salida se vuelve atrás por donde se vino.
  maze(ctx, s) {
    const { svg } = ctx, [cols, rows] = [[4, 3], [5, 4], [6, 5]][ctx.nivel - 1], C = Math.min(32, 140 / cols), w = cols * C, h = rows * C, x0 = (184 - w) / 2, y0 = 4;
    ctx.view(184, h + 8);
    const grid = () => Array.from({ length: rows }, () => Array(cols).fill(false)), seen = grid(), E = grid(), S = grid(), stack = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) { // se va abriendo camino a casillas sin visitar: todas quedan unidas y hay un solo camino entre dos cualesquiera
      const [c, r] = stack[stack.length - 1];
      const nb = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !seen[b][a]);
      if (!nb.length) { stack.pop(); continue; }
      const [a, b] = ctx.uno(nb);
      if (a !== c) E[r][Math.min(a, c)] = true; else S[Math.min(b, r)][c] = true;
      seen[b][a] = true; stack.push([a, b]);
    }
    const igual = (u, v) => u[0] === v[0] && u[1] === v[1];
    // ¿Se puede pasar de una casilla a la de al lado?
    const paso = ([c, r], [a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && (b === r ? Math.abs(a - c) === 1 && E[r][Math.min(a, c)] : a === c && Math.abs(b - r) === 1 && S[Math.min(b, r)][c]);
    // El camino de una casilla a otra, las dos incluidas
    const camino = (a, b) => {
      const from = { [a]: null }, cola = [a];
      while (cola.length) {
        const u = cola.shift();
        if (igual(u, b)) { const out = []; for (let v = u; v; v = from[v]) out.unshift(v); return out; }
        for (const v of [[u[0] + 1, u[1]], [u[0] - 1, u[1]], [u[0], u[1] + 1], [u[0], u[1] - 1]]) if (paso(u, v) && !(v in from)) { from[v] = u; cola.push(v); }
      }
      return [];
    };
    const meta = [cols - 1, rows - 1], sol = camino([0, 0], meta), mid = ([c, r]) => [x0 + c * C + C / 2, y0 + r * C + C / 2], puerta = [x0, y0 + C / 2], salida = [x0 + w, y0 + h - C / 2];
    // La raya del niño, de su color y por debajo de las paredes. Va en trozos, para no rehacer una raya larguísima con cada movimiento
    const raya = el("g", { fill: "none", "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .62, style: "stroke:var(--tema)" }, svg);
    // Las paredes, una a una: se dibujan y son con lo que choca el punto
    const muros = [[x0, y0, x0 + w, y0], [x0 + w, y0, x0 + w, y0 + h - C], [x0 + w, y0 + h, x0, y0 + h], [x0, y0 + h, x0, y0 + C]];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (c < cols - 1 && !E[r][c]) muros.push([x0 + (c + 1) * C, y0 + r * C, x0 + (c + 1) * C, y0 + (r + 1) * C]);
      if (r < rows - 1 && !S[r][c]) muros.push([x0 + c * C, y0 + (r + 1) * C, x0 + (c + 1) * C, y0 + (r + 1) * C]);
    }
    el("path", { d: muros.map(([ax, ay, bx, by]) => `M${ax} ${ay}L${bx} ${by}`).join(""), fill: "none", stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round" }, svg);
    const uno = v => Array.isArray(v) ? ctx.uno(v) : v, sale = uno(s.from), llega = uno(Array.isArray(s.to) ? s.to.filter(k => k !== sale) : s.to);
    use(svg, sale, x0 - 22, y0 + (C - 18) / 2, 18); use(svg, llega, x0 + w + 4, y0 + h - C + (C - 18) / 2, 18);
    ctx.first = ctx.repeat = `Laberinto. Lleva ${dicho(sale)} hasta ${dicho(llega)}: arrastra el punto verde por los pasillos, sin atravesar las paredes.`;
    const dot = el("circle", { cx: puerta[0], cy: puerta[1], r: 4.6, fill: GREEN, stroke: "#fff", "stroke-width": 1.2 }, svg);
    const R = Math.min(5, C * .2); // lo que el punto se separa de las paredes
    let q = puerta, on = false, hecho = 0, trozo = null, txt = "", np = 0, ult = puerta, armado = 0; // q: dónde está el punto; hecho: hasta qué casilla del camino bueno ha llegado
    const celda = p => [Math.max(0, Math.min(cols - 1, Math.floor((p[0] - x0) / C))), Math.max(0, Math.min(rows - 1, Math.floor((p[1] - y0) / C)))];
    // Un punto más en la raya: cuando se ha movido un poco o, con `ya`, al levantar el dedo y al llegar
    const traza = ya => {
      if (dist(q, ult) < (ya ? .05 : .8)) return;
      if (!trozo || np > 240) { trozo = el("polyline", {}, raya); txt = ult.map(v => v.toFixed(1)).join(); np = 1; }
      txt += ` ${q[0].toFixed(1)},${q[1].toFixed(1)}`; np++; ult = q; trozo.setAttribute("points", txt);
    };
    // El punto va hacia el dedo a pasos cortos. Si un paso lo mete en una pared, se queda a su lado y resbala por ella:
    // así no la atraviesa aunque el dedo sí lo haga, y un dedo que roza la pared no lo frena
    const anda = p => {
      for (let i = Math.ceil(dist(p, q)); i > 0; i--) {
        const d = dist(p, q); if (d < .01) break;
        const t = Math.min(1, d); let x = q[0] + (p[0] - q[0]) * t / d, y = q[1] + (p[1] - q[1]) * t / d;
        for (let v = 0; v < 3; v++) for (const [ax, ay, bx, by] of muros) {
          const ux = bx - ax, uy = by - ay, f = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy))), cx = ax + f * ux, cy = ay + f * uy, e = Math.hypot(x - cx, y - cy);
          if (e < R && e > 1e-6) { x = cx + (x - cx) * R / e; y = cy + (y - cy) * R / e; }
        }
        x = Math.min(x0 + w, Math.max(x0, x)); // ni por la entrada ni por la salida se sale del laberinto
        if (Math.hypot(x - q[0], y - q[1]) < .02) break; // contra una pared: de ahí no pasa
        q = [x, y]; traza();
      }
    };
    ctx.on = {
      // Se coge el punto verde donde esté; tocar en otro sitio no lo mueve
      down: p => { on = dist(p, q) <= ctx.tol() * 1.6; if (!on) ctx.pulse(dot); return on; },
      move: p => {
        if (!on) return;
        // Si el dedo se va lejos, el punto le espera donde lo dejó; y si una pared no le deja seguirlo, el compañero se pone triste.
        // Menos con el dedo fuera, sobre el dibujo de la entrada: muchos cogen el punto desde ahí y eso no es chocar con nada
        const dentro = p[0] >= x0;
        if (dist(p, q) > Math.max(C * 1.25, ctx.tol() * 1.6)) return void (dentro && ctx.ups());
        anda(p);
        if (dentro && dist(p, q) > C * .6) ctx.ups();
        dot.setAttribute("cx", q[0]); dot.setAttribute("cy", q[1]);
        if (Date.now() - armado > 400) { armado = Date.now(); ctx.touch(); } // mientras arrastra no está parado
        // Las casillas se marcan hasta donde ha llegado por el camino bueno; lo andado por los pasillos sin salida no las quita
        const [c, r] = celda(q), i = sol.findIndex(v => v[0] === c && v[1] === r);
        if (i >= hecho) { hecho = i + 1; ctx.progress(hecho, sol.length + 1); }
        // Llega cuando el punto está ya en la salida, pegado al otro dibujo
        if (c === meta[0] && r === meta[1] && q[0] >= x0 + w - C * .3) { on = false; traza(true); vis(dot, false); ctx.progress(1, 1); ctx.done(); }
      },
      up: () => { if (on) traza(true); on = false; },
      cancel: () => { if (on) traza(true); on = false; }
    };
    // Para probarlo: del punto al centro de su casilla y, de centro en centro, hasta la salida
    ctx.sig = () => { const a = celda(q); return [q, mid(a), ...camino(a, meta).slice(1).map(mid), salida]; };
    // El dedo enseña el gesto, no el camino: al empezar, de la puerta a la primera casilla (siempre es la misma); después, dónde está el punto
    ctx.gesto = () => dist(q, puerta) > 1 ? [q] : arrastre([puerta, mid([0, 0])]);
    ctx.idle(() => ctx.pulse(dot));
  },

  // Unir cada cosa de la izquierda con la suya de la derecha: se arrastra el dedo de una a otra o se tocan las dos.
  // de: "igual" (el mismo dibujo; desde el nivel 2, su sombra), "sombra", "letra" (la inicial) o "cantidad" (un número y su grupo)
  match(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, ys = [31, 93, 155];
    let pares, dice;
    if (s.de === "letra") { pares = distintas(ctx, s.icons, 3).map(k => [k, inicial(k)]); dice = par => nombre(par[0]); }
    else if (s.de === "cantidad") { const icon = ctx.uno(s.icons); pares = ctx.coge([[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]][L - 1], 3).map(n => [n, { i: icon, n }]); dice = par => cuantos(par[0], icon); }
    else { const negro = s.de === "sombra" || L > 1; pares = ctx.coge(s.icons, 3).map(k => [negro ? { i: k, negro } : k, k]); dice = par => nombre(par[1]); }
    ctx.view(184, 186);
    const izq = ctx.baraja([0, 1, 2]);
    let der; do der = ctx.baraja([0, 1, 2]); while (der.every((p, r) => p === izq[r])); // que no queden todos enfrente del suyo
    const lines = el("g", { stroke: INK, "stroke-width": 1.8, "stroke-linecap": "round" }, svg);
    const rubber = el("line", { stroke: GREY, "stroke-width": 1.4, "stroke-dasharray": "2.6 2.6", "stroke-linecap": "round", visibility: "hidden" }, svg);
    const pon = (it, cx, cy) => {
      const g = el("g", { style: "--k:1.1" }, svg);
      if (it && it.negro) use(el("g", { fill: INK, filter: "url(#f-sombra)" }, g), it.i, cx - 20, cy - 20, 40); else put(g, it, cx, cy, it && it.n ? 50 : 40);
      return g;
    };
    const items = [];
    [izq, der].forEach((orden, lado) => orden.forEach((par, r) => {
      const cx = lado ? 154 : 30, cy = ys[r], dx = lado ? 122 : 62;
      el("circle", { cx: dx, cy, r: 2.2, fill: INK, stroke: "none" }, svg);
      const ring = el("rect", { x: cx - 28, y: cy - 28, width: 56, height: 56, rx: 9, fill: "none", stroke: INK, "stroke-width": 1.3, "stroke-dasharray": "4 3.4", visibility: "hidden" }, svg);
      items.push({ lado, par, ring, g: pon(pares[par][lado], cx, cy), c: [cx, cy], dot: [dx, cy], x: lado ? 114 : 0, y: cy - 30, w: 70, h: 60, done: false });
    }));
    let a = null, sel = null, n = 0; // a: de dónde sale la raya mientras se arrastra; sel: lo que se ha tocado y espera pareja
    const marca = t => items.forEach(o => vis(o.ring, o === t));
    const libre = p => items.find(t => !t.done && inBox(p, t));
    const goma = p => { rubber.setAttribute("x1", a.dot[0]); rubber.setAttribute("y1", a.dot[1]); rubber.setAttribute("x2", p[0]); rubber.setAttribute("y2", p[1]); vis(rubber, true); };
    const une = (u, v) => {
      marca(null);
      if (u.par !== v.par) return ctx.no(v.g);
      u.done = v.done = true; n++;
      el("line", { x1: u.dot[0], y1: u.dot[1], x2: v.dot[0], y2: v.dot[1] }, lines);
      ctx.say(dice(pares[u.par])); ctx.progress(n, 3);
      if (n === 3) later(ctx.done, 900); // que se oiga la última palabra antes del «¡muy bien!»
    };
    ctx.on = {
      down: p => {
        const t = libre(p);
        if (!t) return;
        if (sel && sel.lado !== t.lado) { const u = sel; sel = null; une(u, t); return; }
        sel = null; marca(t); a = t; goma(p);
        return true;
      },
      move: p => { if (a) goma(p); },
      up: p => {
        if (!a) return;
        const u = a, t = libre(p); a = null; vis(rubber, false);
        if (t && t.lado !== u.lado) return une(u, t);
        if (t === u) { sel = u; return; } // un toque: se queda elegida y espera a que toque su pareja
        marca(null);
      },
      cancel: () => { a = sel = null; marca(null); vis(rubber, false); }
    };
    ctx.sig = () => { const u = items.find(t => !t.done && !t.lado); return u ? [u.c, items.find(t => t.lado && t.par === u.par).c] : null; };
    // El dedo va de uno a todos los del otro lado, sin decir cuál es su pareja
    ctx.gesto = () => { const u = sel || items.find(t => !t.done && !t.lado); return u ? arrastre([u.c, ...items.filter(t => !t.done && t.lado !== u.lado).map(t => t.c)]) : null; };
    ctx.idle(() => { const u = sel || items.find(t => !t.done && !t.lado); if (u) ctx.pulse(u.g); });
  },

  // Una fila de cinco: se toca el diferente, el más grande o la letra que se busca (todas las veces que salga)
  rows5(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, letra = s.de === "letra" ? ctx.otra([...s.letters]) : "";
    const PARES = ["CG", "OQ", "EF", "MN", "PR", "UV", "17", "69", "38"]; // letras y cifras que se parecen
    const T = { grande: ["TOCA EL MÁS GRANDE", "Ahora toca el más grande."], pequeno: ["TOCA EL MÁS PEQUEÑO", "Ahora toca el más pequeño."] };
    ctx.view(184, 76);
    if (letra) { ctx.titulo(`TOCA LA ${letra}`); ctx.first = ctx.repeat = `Busca la letra ${LETRA[letra]} y tócala todas las veces que salga.`; }
    let r = 0, antes = s.de;
    const step = () => {
      clear(svg);
      const de = s.de === "grande" && L === 3 && r && ctx.rand() < .5 ? "pequeno" : s.de; // en el nivel 3, a veces se pide el más pequeño
      let row, want;
      if (de === "diferente") {
        const [a, b] = s.dibujos || L === 1 || (L === 2 && !r) ? ctx.coge(s.icons, 2) : ctx.baraja([...ctx.uno(PARES)]), at = ctx.ent(0, 4);
        row = Array(5).fill(a); row[at] = b; want = [at];
      } else if (de === "letra") {
        const otras = otrasLetras(letra, L); want = ctx.coge([0, 1, 2, 3, 4], L === 1 ? ctx.ent(1, 2) : ctx.ent(2, 3));
        row = [0, 1, 2, 3, 4].map(i => want.includes(i) ? letra : ctx.uno(otras));
      } else {
        const icon = ctx.uno(s.icons), sc = ctx.baraja(L === 1 ? [.45, .58, .72, .86, 1] : [.6, .7, .8, .9, 1]);
        row = sc.map(x => ({ i: icon, s: x })); want = [sc.indexOf(de === "grande" ? 1 : Math.min(...sc))];
        if (de !== antes) { antes = de; ctx.titulo(T[de][0]); ctx.say(T[de][1]); ctx.repeat = T[de][1]; }
      }
      const its = row.map((it, i) => {
        const cx = 18.4 + i * 36.8, g = el("g", { style: "--k:1.12" }, svg);
        put(g, it, cx, 38, typeof it === "object" ? 34 : 28);
        return { g, cx, x: cx - 18.4, y: 4, w: 36.8, h: 68, ok: want.includes(i), done: false };
      });
      let n = 0, busy = false;
      ctx.on = { down: p => {
        if (busy) return;
        const t = its.find(t => inBox(p, t));
        if (!t || t.done) return;
        if (!t.ok) return ctx.no(t.g);
        t.done = true; el("circle", { cx: t.cx, cy: 38, r: 17.6, fill: "none", stroke: INK, "stroke-width": 1.5 }, svg);
        if (++n < want.length) return;
        busy = true; r++; ctx.next(r, 3, step);
      } };
      ctx.sig = () => busy ? null : [[its.find(t => t.ok && !t.done).cx, 38]];
      ctx.gesto = () => busy ? null : its.filter(t => !t.done).map(t => [t.cx, 38]);
      ctx.idle(() => { if (!busy) its.forEach(t => { if (!t.done) ctx.pulse(t.g); }); });
    };
    step();
  },

  // Series: cinco dibujos que se repiten con un orden y un hueco al final. Se toca el que sigue o se arrastra al hueco.
  series(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, MODOS = [["AB"], ["AB", "AAB", "ABB"], ["AAB", "ABB", "ABC", "AABB"]][L - 1];
    ctx.view(184, 118);
    let r = 0;
    const step = () => {
      clear(svg);
      const m = ctx.uno(MODOS), ics = ctx.coge(s.icons, 3), seq = Array.from({ length: 6 }, (_, i) => ics[m.charCodeAt(i % m.length) - 65]), ok = seq[5];
      seq.slice(0, 5).forEach((k, i) => use(svg, k, 5 + i * 29.5, 8, 26));
      const gap = { x: 151.5, y: 6, w: 29, h: 30 };
      const hueco = el("rect", { x: gap.x, y: gap.y, width: gap.w, height: gap.h, rx: 4, fill: SOFT, stroke: GREY, "stroke-width": .7, "stroke-dasharray": "2.6 2.2" }, svg);
      // En el nivel 1 se elige entre los dos de la serie; después hay siempre tres, uno de ellos de sobra
      const F = fichas(ctx, { ks: L === 1 ? ics.slice(0, 2) : ics, ok, y: 60, gap,
        pone: () => { hueco.setAttribute("fill", "#fff"); hueco.removeAttribute("stroke-dasharray"); use(svg, ok, 153, 8, 26); },
        bien: () => { r++; ctx.next(r, 3, step); } });
      ctx.on = F; ctx.sig = F.sig; ctx.gesto = F.gesto; ctx.idle(F.pista);
      const fila = `${seq.slice(0, 5).map(nombre).join(", ")}…`;
      ctx.repeat = `${s.say} ${fila}`;
      if (r) ctx.say(fila); else ctx.first = ctx.repeat;
    };
    step();
  },

  // Parejas. Tres maneras, de menos a más memoria:
  //   de: "vista" — las tarjetas están a la vista y se pide una pareja: es mirar bien y fijarse en los detalles;
  //   de: "dicho" — boca abajo, y se pide una pareja: solo se quedan a la vista las de esa pareja;
  //   sin `de`   — las de siempre: boca abajo, se tocan dos y, si son iguales, se quedan a la vista.
  // Nivel 1, ocho tarjetas; después, doce. En las tarjetas puede haber dibujos, letras o cifras.
  // La pareja que se pide la dice la voz y además se ve siempre arriba, en una tarjeta con el borde verde: sin eso, quien no la
  // oye no sabe cuál toca. Boca abajo, levantar una tarjeta que no es no cuenta como fallo (hay que mirar para encontrarlas):
  // se enseña un momento y se vuelve a esconder. A la vista sí, porque ahí se ve lo que se toca.
  memo(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, vista = s.de === "vista", guiado = vista || s.de === "dicho";
    const np = Math.min([4, 6, 6][L - 1], s.icons.length), cols = 4, filas = Math.ceil(2 * np / cols), cw = 40, ch = cw * 1.12, gx = (184 - cols * cw) / (cols + 1), gy = 8;
    const claves = ctx.coge(s.icons, np), orden = ctx.baraja(claves); // orden: en cuál se van pidiendo
    const arriba = guiado ? 42 : 0, meta = el("g", { style: "--k:1.18" }, svg); // arriba: el sitio de la tarjeta que dice qué pareja se busca
    ctx.view(184, arriba + filas * (ch + gy) + gy);
    const cards = ctx.baraja(claves.flatMap(k => [k, k])).map((k, i) => {
      const x = gx + (i % cols) * (cw + gx), y = arriba + gy + Math.floor(i / cols) * (ch + gy), g = el("g", { style: "--k:1.06" }, svg);
      const bg = el("rect", { x, y, width: cw, height: ch, rx: 6, fill: vista ? "#fff" : SOFT, stroke: INK, "stroke-width": 1.1 }, g), face = el("g", { visibility: vista ? "visible" : "hidden" }, g);
      put(face, k, x + cw / 2, y + ch / 2, cw * .74);
      return { k, g, bg, face, x, y, w: cw, h: ch, open: false, done: false };
    });
    let abiertas = [], hechas = 0, id = 0;
    // Dar la vuelta a una tarjeta; si están a la vista, darle la vuelta es dejarla marcada
    const gira = (c, on) => { c.open = on; if (vista) c.bg.setAttribute("fill", on ? SEEN : "#fff"); else { vis(c.face, on); c.bg.setAttribute("fill", on ? "#fff" : SOFT); } };
    const cierra = () => { clearTimeout(id); abiertas.forEach(c => gira(c, false)); abiertas = []; };
    const pide = primera => {
      if (hechas >= np) return; // si acabó la última pareja antes de que tocara pedir otra, ya no hay nada que pedir
      const k = orden[hechas], t = `Busca ${losDos(k)}.`;
      clear(meta); el("rect", { x: 74, y: 5, width: 36, height: 36, rx: 6, fill: "#fff", stroke: GREEN, "stroke-width": 2 }, meta); put(meta, k, 92, 23, 27);
      ctx.repeat = t; ctx.orden(t);
      if (primera === true) ctx.first = `Mira la tarjeta de arriba. ${t}`; else { ctx.say(`Ahora, ${losDos(k)}.`); ctx.pulse(meta); }
    };
    ctx.on = { down: p => {
      const c = cards.find(c => !c.done && !c.open && inBox(p, c));
      if (!c) return;
      if (abiertas.length === 2 || (guiado && abiertas.length && abiertas[0].k !== orden[hechas])) cierra(); // si no espera a que se escondan, se esconden al tocar otra
      gira(c, true); abiertas.push(c);
      // Con pareja pedida, una tarjeta que no es se enseña un momento y se vuelve a esconder. Solo es un fallo si estaba a la vista
      if (guiado && c.k !== orden[hechas]) { if (vista) ctx.no(c.g); id = later(cierra, vista ? 500 : 1300); return; }
      if (abiertas.length < 2) return;
      const [a, b] = abiertas;
      if (a.k !== b.k) { ctx.ups(); id = later(cierra, 1200); return; }
      abiertas = []; a.done = b.done = true; hechas++;
      [a, b].forEach(c => { c.bg.setAttribute("stroke-width", 2.2); c.bg.setAttribute("fill", "#fff"); if (vista) c.g.setAttribute("opacity", .32); });
      if (!guiado) ctx.say(llama(a.k));
      ctx.acierta(hechas, np);
      if (hechas === np) { clear(meta); return later(ctx.done, 900); }
      if (guiado) later(pide, 700);
    } };
    ctx.sig = () => {
      if (hechas >= np) return null;
      const libre = c => !c.done && !c.open, sigue = abiertas.length === 1 && (!guiado || abiertas[0].k === orden[hechas]);
      const c = sigue ? cards.find(c => c !== abiertas[0] && c.k === abiertas[0].k) : cards.find(c => libre(c) && (!guiado || c.k === orden[hechas]));
      return c ? centro(c) : null;
    };
    ctx.gesto = () => { const l = cards.filter(c => !c.done && !c.open); return hechas < np && l.length ? l.map(c => [c.x + c.w / 2, c.y + c.h / 2]) : null; };
    // Si se queda parado: con pareja pedida late la tarjeta de arriba, que es la que dice qué buscar; si no, las que quedan
    ctx.idle(() => { if (guiado) ctx.pulse(meta); else cards.forEach(c => { if (!c.done && !c.open) ctx.pulse(c.g); }); });
    if (guiado) pide(true);
  },

  // Colorear según el número: se toca un color y después las formas que llevan su número.
  // Qué número le toca a cada color se sortea: hay que mirar la clave cada vez.
  colorkey(ctx, s) {
    const { svg } = ctx, E = ESCENAS[ctx.otra(s.scenes)], orden = ctx.baraja(E.key.map((_, i) => i)), num = c => orden.indexOf(c - 1) + 1;
    ctx.view(184, E.h + 42, -42);
    const pal = el("g", { style: "--k:1.12" }, svg);
    const sw = orden.map((ci, i) => {
      const cx = 184 * (i + .5) / orden.length + 8, cy = -23;
      glyph(pal, i + 1, cx - 24, cy - 7, 14, 11);
      const ring = el("circle", { cx, cy, r: 14.6, fill: "none", stroke: INK, "stroke-width": 1.7, visibility: "hidden" }, pal);
      el("circle", { cx, cy, r: 11, fill: E.key[ci], stroke: INK, "stroke-width": .8, "data-color": i + 1 }, pal);
      return { k: i + 1, ring, x: cx - 32, y: cy - 18, w: 50, h: 36 };
    });
    el("g", { fill: "none", stroke: INK, "stroke-width": .9 }, svg).innerHTML = E.extra || "";
    const parts = E.parts.map(([c, shape, lx, ly, lH = 9]) => {
      const g = el("g", { fill: "#fff", stroke: INK, "stroke-width": .9, "data-part": num(c) }, svg); g.innerHTML = shape;
      return { k: num(c), g, lx, ly, lH, done: false };
    });
    el("g", { fill: "none", stroke: INK, "stroke-width": .9, "pointer-events": "none" }, svg).innerHTML = E.sobre || "";
    // Los números, encima de todo, para que no los tape la forma de al lado
    parts.forEach(t => { t.lab = el("g", { "pointer-events": "none" }, svg); glyph(t.lab, t.k, t.lx, t.ly - t.lH / 2, t.lH, 10); });
    // La parte que hay bajo el dedo, empezando por la de encima. Una parte puede ser varias formas o llevar su propio giro:
    // cada forma se prueba en sus propias coordenadas.
    const under = e => {
      const list = [...parts].reverse();
      if (!SVGGeometryElement.prototype.isPointInFill) { const hit = document.elementFromPoint(e.clientX, e.clientY); return list.find(t => t.g.contains(hit)); }
      return list.find(t => [...t.g.querySelectorAll("path,circle,ellipse,rect,polygon")].some(n => { const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return n.isPointInFill(q.matrixTransform(n.getScreenCTM().inverse())); }));
    };
    let cur = 0;
    ctx.on = { down: (p, e) => {
      const w = sw.find(w => inBox(p, w));
      if (w) { cur = w.k; sw.forEach(o => vis(o.ring, o === w)); return; }
      // En un móvil las formas pequeñas miden menos que una yema: si no cae dentro de ninguna, vale la más cercana del color cogido
      const cerca = () => { if (!cur) return; let m, d = ctx.tol(); for (const t of parts) if (!t.done && t.k === cur) { const q = dist(p, [t.lx, t.ly]); if (q <= d) { d = q; m = t; } } return m; };
      const part = under(e) || cerca();
      if (!part || part.done) return;
      if (!cur) return ctx.pulse(pal);
      if (cur !== part.k) return ctx.no(part.g);
      part.done = true; part.g.setAttribute("fill", E.key[orden[cur - 1]]); vis(part.lab, false);
      ctx.progress(sw.filter(w => parts.every(t => t.k !== w.k || t.done)).length, sw.length);
      if (parts.every(t => t.done)) ctx.done();
    } };
    ctx.sig = () => { const t = parts.find(t => !t.done); return !t ? null : cur !== t.k ? centro(sw[t.k - 1]) : [[t.lx, t.ly]]; };
    // El dedo pasa por los colores o, con un color ya cogido, por las formas que quedan: el número lo mira él
    ctx.gesto = () => { const q = parts.filter(t => !t.done); return !q.length ? null : cur && q.some(t => t.k === cur) ? q.map(t => [t.lx, t.ly]) : sw.map(w => [w.x + w.w / 2, w.y + w.h / 2]); };
    ctx.idle(() => { const t = cur && parts.find(t => !t.done && t.k === cur); ctx.pulse(t ? t.lab : pal); });
  },

  // Seis dibujos y tres órdenes que dice la voz (o lee el adulto): se tocan en el orden que se ha oído.
  // Las órdenes se inventan cada vez; con el nivel tienen más pasos.
  listen(ctx, s) {
    const { svg } = ctx, icons = ctx.coge(s.icons, 6);
    const orders = [[1, 2, 2], [2, 2, 3], [2, 3, 3]][ctx.nivel - 1].map(n => { const want = ctx.coge(icons, n); return { want, say: `Toca ${want.map(dicho).join(n === 2 ? " y después " : ", después ")}.` }; });
    ctx.view(184, 128);
    const zs = icons.map((name, i) => {
      const x = 8 + (i % 3) * 60, y = 4 + Math.floor(i / 3) * 62, g = el("g", { "data-icon": name }, svg);
      put(g, name, x + 28, y + 28, 46);
      return { name, g, x, y, w: 56, h: 56, ring: el("circle", { cx: x + 28, cy: y + 28, r: 29, fill: "none", stroke: INK, "stroke-width": 1.6, "stroke-dasharray": "5 4", visibility: "hidden" }, g) };
    });
    let o = 0, k = 0, busy = false, avisos = 0;
    const give = first => { const t = orders[o].say; avisos = 0; ctx.repeat = t; ctx.orden(t); if (first) ctx.first = `${s.say} ${t}`; else ctx.say(t); };
    ctx.on = { down: p => {
      if (busy) return;
      const z = zs.find(z => inBox(p, z)), want = orders[o].want;
      if (!z || want.slice(0, k).includes(z.name)) return; // los que ya ha tocado en esta orden ni cuentan ni dicen que no
      if (z.name !== want[k]) { ctx.no(z.g); return; }
      vis(z.ring, true); k++;
      if (k < want.length) return;
      busy = true; o++; k = 0;
      ctx.progress(o, orders.length);
      if (o === orders.length) return later(ctx.done, 450);
      later(() => { zs.forEach(z => vis(z.ring, false)); busy = false; give(); }, 1300);
    } };
    ctx.sig = () => busy ? null : centro(zs.find(z => z.name === orders[o].want[k]));
    ctx.gesto = () => busy ? null : zs.filter(z => !orders[o].want.slice(0, k).includes(z.name)).map(z => [z.x + z.w / 2, z.y + z.h / 2]);
    // Si pasa un buen rato sin acertar, la orden se repite una sola vez; para oírla más veces está la oreja
    ctx.idle(() => { if (!busy && ++avisos === 2) ctx.say(ctx.repeat); });
    give(true);
  }
});

Object.assign(TAREAS, {
  // Cada cosa a su sitio: sale un dibujo y hay que llevarlo, arrastrando o tocando, al grupo que le toca.
  // grupos: [[dibujo del grupo, cómo se dice, lo que va ahí]]; de cada grupo solo cuentan los dibujos que estén en icons
  clasifica(ctx, s) {
    const { svg } = ctx, G = s.grupos.map(([icon, dice, de]) => ({ icon, dice, de: de.filter(k => s.icons.includes(k)) })).filter(g => g.de.length), nb = G.length;
    // Seis dibujos, y al menos uno de cada sitio, para que ninguno se quede vacío toda la partida
    const fijos = G.map((g, gi) => [ctx.uno(g.de), gi]), resto = ctx.baraja(G.flatMap((g, gi) => g.de.map(k => [k, gi])).filter(([k]) => !fijos.some(f => f[0] === k)));
    const lista = ctx.baraja([...fijos, ...resto.slice(0, Math.max(0, 6 - fijos.length))]), total = lista.length;
    ctx.view(184, 150);
    const bw = Math.min(54, 172 / nb - 6), bx = i => (184 - nb * bw - (nb - 1) * 8) / 2 + i * (bw + 8);
    const bins = G.map((g, i) => {
      const gg = el("g", { style: "--k:1.06" }, svg);
      el("rect", { x: bx(i), y: 86, width: bw, height: 58, rx: 8, fill: "#fff", stroke: INK, "stroke-width": 1.1 }, gg); use(gg, g.icon, bx(i) + (bw - 26) / 2, 89, 26);
      return { g: gg, x: bx(i), y: 86, w: bw, h: 58, n: 0 };
    });
    let r = 0, cosa = null, drag = null, busy = false;
    const sale = () => {
      const [k] = lista[r], g = el("g", { class: "ficha" }, svg);
      use(g, k, 67, 14, 50); cosa = { g, x: 60, y: 8, w: 64, h: 62 }; busy = false;
      ctx.repeat = `${s.say} ${nombre(k)}.`;
      if (r) ctx.say(nombre(k)); else ctx.first = ctx.repeat;
    };
    const mueve = (dx, dy, suave) => { cosa.g.classList.toggle("suelta", !!suave); cosa.g.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : ""; };
    const suelta = b => {
      const [k, gi] = lista[r];
      if (bins.indexOf(b) !== gi) { mueve(0, 0, true); return ctx.no(b.g); }
      busy = true;
      // Se queda, pequeño, dentro de su grupo
      const hueco = b.n++, z = Math.min(13, (b.w - 10) / 3);
      cosa.g.remove(); use(svg, k, b.x + 5 + (hueco % 3) * ((b.w - 10) / 3), 117 + Math.floor(hueco / 3) * 13, z);
      ctx.say(`${dicho(k)} va ${G[gi].dice}.`); r++;
      ctx.next(r, total, sale, 1800);
    };
    ctx.on = {
      down: p => { if (busy) return; const b = bins.find(b => inBox(p, b)); if (b) return void suelta(b); if (!inBox(p, cosa)) return; drag = { p0: p }; return true; },
      move: p => { if (drag) mueve(p[0] - drag.p0[0], p[1] - drag.p0[1]); },
      up: p => {
        if (!drag) return;
        const c = [92 + p[0] - drag.p0[0], 39 + p[1] - drag.p0[1]]; drag = null;
        // Vale el sitio donde está el dedo o, si no, aquel en el que ha quedado el centro del dibujo (con un poco de margen por arriba)
        const b = bins.find(b => inBox(p, b)) || bins.find(b => c[0] >= b.x && c[0] <= b.x + b.w && c[1] >= b.y - 14 && c[1] <= b.y + b.h);
        if (b) suelta(b); else mueve(0, 0, true);
      },
      cancel: () => { if (drag) { drag = null; mueve(0, 0, true); } }
    };
    ctx.sig = () => busy ? null : centro(bins[lista[r][1]]);
    ctx.gesto = () => busy ? null : arrastre([[92, 39], ...bins.map(b => [b.x + b.w / 2, b.y + 30])]); // del dibujo a los grupos, sin decir cuál
    ctx.idle(() => { if (!busy && !drag) ctx.pulse(cosa.g); }); // con el dibujo cogido no late: el latido se lo quitaría del dedo
    sale();
  }
});
