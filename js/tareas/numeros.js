// App «Poco a poco». Contar y hacer cuentas: cuántos hay, qué número falta, dónde hay más, sumar y quitar.
"use strict";

Object.assign(TAREAS, {
  // Contar: se toca cada dibujo (se va numerando) y después el número
  count(ctx, s) {
    const { svg } = ctx, qs = ctx.coge([[1, 2, 3, 4, 5], [3, 4, 5, 6, 7, 8], [5, 6, 7, 8, 9, 10]][ctx.nivel - 1], 3), icons = ctx.coge(s.icons, 3);
    let r = 0;
    const step = () => {
      clear(svg);
      const q = qs[r], icon = icons[r], per = q <= 5 ? q : Math.ceil(q / 2), rows = Math.ceil(q / per), size = Math.min(34, 176 / per);
      const ty = Math.max(96, 14 + rows * (size + 14));
      ctx.view(184, ty + 54);
      const C = contar(ctx, Array.from({ length: q }, (_, i) => {
        const row = Math.floor(i / per), inRow = row < rows - 1 ? per : q - per * (rows - 1), j = i - row * per;
        return cosa(svg, icon, (184 - inRow * size) / 2 + j * size, 6 + row * (size + 14), size);
      }));
      const F = fichas(ctx, { ks: ventana(ctx, q, 3), ok: q, y: ty, bien: () => { ctx.say(cuantos(q, icon)); r++; ctx.next(r, 3, step, 1500); } });
      ctx.on = { ...F, down: p => { if (F.busy()) return; if (C.toca(p)) return; return F.down(p); } };
      ctx.sig = () => { if (F.busy()) return null; const t = C.falta(); return t ? centro(t) : F.sig(); };
      ctx.gesto = () => F.busy() || C.falta() ? null : F.gesto(); // contar es seguir un orden; elegir el número, no
      // Si se queda parado: lo que falta por contar o, si ya está todo contado, los números
      ctx.idle(() => { if (F.busy()) return; const t = C.falta(); if (t) ctx.pulse(t.u); else F.pista(); });
    };
    step();
  },

  // Cinco números seguidos y un hueco: se toca el que falta o se arrastra. atras: siempre hacia atrás, como antes de despegar.
  numrow(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, vistas = new Set();
    ctx.view(184, 122);
    let r = 0;
    const step = () => {
      clear(svg);
      let lo, at, baja, k = 0;
      do {
        baja = s.atras || (L > 1 && ctx.rand() < (L === 2 ? .34 : .5));
        lo = ctx.ent(1, s.atras && L === 1 ? 1 : 6); at = L === 1 ? ctx.ent(1, 3) : ctx.ent(0, 4);
      } while (vistas.has(`${lo},${at},${baja}`) && ++k < 20);
      vistas.add(`${lo},${at},${baja}`);
      const nums = Array.from({ length: 5 }, (_, i) => baja ? lo + 4 - i : lo + i), ok = nums[at], bx = i => 5 + i * 35.5;
      nums.forEach((q, i) => {
        el("rect", { x: bx(i), y: 8, width: 32, height: 40, rx: 4, fill: i === at ? SOFT : "#fff", stroke: GREY, "stroke-width": .7, ...(i === at ? { "stroke-dasharray": "2.6 2.2", id: "hueco" } : {}) }, svg);
        if (i !== at) glyph(svg, q, bx(i) + 16, 16, 24, 9);
      });
      const cerca = ctx.baraja([ok - 2, ok - 1, ok + 1, ok + 2].filter(q => q >= 1 && q <= 10)).slice(0, L === 3 ? 3 : 2);
      const F = fichas(ctx, { ks: [ok, ...cerca], ok, y: 66, gap: { x: bx(at), y: 8, w: 32, h: 40 },
        pone: () => { const h = $("hueco"); if (!h) return; h.setAttribute("fill", "#fff"); h.removeAttribute("stroke-dasharray"); glyph(svg, ok, bx(at) + 16, 16, 24, 9); },
        bien: () => { ctx.say(`${nums.map(q => NUM[q]).join(", ")}.`); r++; ctx.next(r, 3, step, 2600); } });
      ctx.on = F; ctx.sig = F.sig; ctx.gesto = F.gesto; ctx.idle(F.pista);
    };
    step();
  },

  // Dos grupos: se toca el que tiene más. Con el nivel se parecen y, en el 3, a veces se pregunta dónde hay menos.
  more(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, max = [5, 6, 8][L - 1];
    ctx.view(184, 96);
    let r = 0, antes = false;
    const step = () => {
      clear(svg);
      const menos = L === 3 && r > 0 && ctx.rand() < .5, icon = ctx.uno(s.icons), hay = [0, 0];
      do { hay[0] = ctx.ent(1, max); hay[1] = ctx.ent(1, max); } while (hay[0] === hay[1] || (L === 1 && Math.abs(hay[0] - hay[1]) < 2) || (L === 3 && Math.abs(hay[0] - hay[1]) > 2));
      const bien = menos ? Math.min(...hay) : Math.max(...hay), frase = menos ? "¿Dónde hay menos? Toca el grupo que tiene menos." : "¿Dónde hay más? Toca el grupo que tiene más.";
      if (menos !== antes) { antes = menos; ctx.titulo(menos ? "¿DÓNDE HAY MENOS?" : "¿DÓNDE HAY MÁS?"); ctx.say(frase); }
      ctx.repeat = frase;
      const porFila = q => q <= 4 ? q : Math.ceil(q / 2), z = Math.min(26, 80 / Math.max(...hay.map(porFila))); // los dos grupos, con dibujos del mismo tamaño
      const boxes = hay.map((q, k) => {
        const x = 3 + k * 92, g = el("g", { style: "--k:1.04" }, svg), per = porFila(q), filas = Math.ceil(q / per);
        const marco = el("rect", { x, y: 6, width: 86, height: 84, rx: 7, fill: "#fff", stroke: GREY, "stroke-width": .8 }, g);
        for (let i = 0; i < q; i++) { const f = Math.floor(i / per), enFila = f < filas - 1 ? per : q - per * (filas - 1); use(g, icon, x + 43 - enFila * z / 2 + (i - f * per) * z + z * .06, 48 - filas * z / 2 + f * z + z * .06, z * .88); }
        return { q, g, marco, x, y: 6, w: 86, h: 84 };
      });
      let busy = false;
      ctx.on = { down: p => {
        if (busy) return;
        const b = boxes.find(b => inBox(p, b));
        if (!b) return;
        if (b.q !== bien) return ctx.no(b.g);
        busy = true; b.marco.setAttribute("stroke", INK); b.marco.setAttribute("stroke-width", 2);
        const otro = boxes.find(o => o !== b).q;
        ctx.say(`${NUM[b.q]} ${b.q === 1 ? "es" : "son"} ${menos ? "menos" : "más"} que ${NUM[otro]}.`); r++; ctx.next(r, 3, step, 2300);
      } };
      ctx.sig = () => busy ? null : centro(boxes.find(b => b.q === bien));
      ctx.gesto = () => busy ? null : boxes.map(b => [b.x + b.w / 2, b.y + b.h / 2]);
      ctx.idle(() => { if (!busy) boxes.forEach(b => ctx.pulse(b.g)); });
    };
    step();
  },

  // Cuentas con dibujos, contadas como una historia: «Tienes dos manzanas y te dan una más» (de: "mas") o
  // «Tienes cuatro globos y se van dos» (de: "menos", con los que se van tachados). Se cuentan tocándolos y se toca el número.
  suma(ctx, s) {
    const { svg } = ctx, L = ctx.nivel, max = [5, 8, 10][L - 1], menos = s.de === "menos", vistas = new Set();
    let r = 0;
    const step = () => {
      clear(svg);
      const icon = ctx.uno(s.icons), f = fem(icon), N = q => q === 1 ? (f ? "una" : "uno") : NUM[q], cuant = f ? "Cuántas" : "Cuántos";
      let a, b, t, k = 0;
      do {
        if (menos) { a = ctx.ent(L === 1 ? 2 : 3, max); b = ctx.ent(1, a - 1); t = a - b; }
        else { t = ctx.ent(L === 1 ? 2 : 4, max); a = ctx.ent(1, t - 1); b = t - a; }
      } while (vistas.has(`${a},${b}`) && ++k < 20);
      vistas.add(`${a},${b}`);
      const n = menos ? a : a + b + 1, size = Math.min(30, 178 / n), x0 = (184 - n * size) / 2, y = 10, ty = 74, cosas = [];
      ctx.view(184, ty + 54);
      for (let i = 0; i < n; i++) {
        const x = x0 + i * size;
        if (!menos && i === a) el("path", { d: `M${x + size * .26} ${y + size / 2}h${size * .48}M${x + size / 2} ${y + size * .26}v${size * .48}`, fill: "none", stroke: INK, "stroke-width": 1.7, "stroke-linecap": "round" }, svg);
        else if (menos && i >= t) { // los que se van: más claros y tachados
          use(el("g", { opacity: .4 }, svg), icon, x + size * .07, y + size * .07, size * .86);
          el("path", { d: `M${x + size * .14} ${y + size * .14}l${size * .72} ${size * .72}M${x + size * .86} ${y + size * .14}l${-size * .72} ${size * .72}`, fill: "none", stroke: INK, "stroke-width": 1.5, "stroke-linecap": "round" }, svg);
        } else cosas.push(cosa(svg, icon, x, y, size));
      }
      const cuento = menos
        ? `Tienes ${cuantos(a, icon)} y se ${b === 1 ? "va" : "van"} ${N(b)}. ¿${cuant} quedan?`
        : `Tienes ${cuantos(a, icon)} y te dan ${N(b)} más. ¿${cuant} ${COSAS[icon][2]} tienes ahora?`;
      const C = contar(ctx, cosas), F = fichas(ctx, { ks: ventana(ctx, t, L === 3 ? 4 : 3), ok: t, y: ty,
        bien: () => { ctx.say(menos ? `${t === 1 ? "Queda" : "Quedan"} ${cuantos(t, icon)}.` : `${N(a)} y ${N(b)} son ${NUM[t]}.`); r++; ctx.next(r, 3, step, 2600); } });
      ctx.on = { ...F, down: p => { if (F.busy()) return; if (C.toca(p)) return; return F.down(p); } };
      ctx.sig = () => { if (F.busy()) return null; const c = C.falta(); return c ? centro(c) : F.sig(); };
      ctx.gesto = () => F.busy() || C.falta() ? null : F.gesto();
      ctx.idle(() => { if (F.busy()) return; const c = C.falta(); if (c) ctx.pulse(c.u); else F.pista(); });
      ctx.repeat = cuento; ctx.orden(cuento);
      if (r) ctx.say(cuento); else ctx.first = `${s.say} ${cuento}`;
    };
    step();
  }
});
