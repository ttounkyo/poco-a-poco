// App «Poco a poco». Trazar con el punto verde: caminos, palabras, cifras, letras y formas.
"use strict";

Object.assign(TAREAS, {
  // Caminos para llevar el punto verde de un dibujo a otro, uno cada vez. Con el nivel entran las formas más difíciles.
  paths(ctx, s) {
    const { svg } = ctx, L = ctx.nivel;
    const D = {
      recto: "M48 75H136", olas: "M48 75q11 -64 22 0t22 0t22 0t22 0", picos: "M48 105L62.7 45L77.3 105L92 45L106.7 105L121.3 45L136 105",
      montes: "M48 105" + "c0 -80 22 -80 22 0".repeat(4), escalera: "M48 108H70V86H92V64H114V42H136", almenas: "M48 100V56H70V100H92V56H114V100H136V56",
      rizos: "M48 100" + "c12 0 22 -14 22 -30s-16 -16 -16 0s10 30 23.33 30".repeat(3)
    };
    const kinds = ctx.coge([["recto", "olas", "picos", "montes"], ["olas", "picos", "montes", "escalera", "almenas"], ["picos", "montes", "escalera", "almenas", "rizos"]][L - 1], 3);
    if (kinds.includes("recto")) { kinds.splice(kinds.indexOf("recto"), 1); kinds.unshift("recto"); } // el recto, si sale, es el primero
    const tos = ctx.coge(s.to, 3);
    ctx.view(184, 150);
    let r = 0;
    const step = () => {
      clear(svg);
      const d = D[kinds[r]];
      const raya = el("path", { d, fill: "none", stroke: GREY, "stroke-width": 1.5, "stroke-dasharray": "3.2 3.2", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
      const a = raya.getPointAtLength(0), b = raya.getPointAtLength(raya.getTotalLength()); // cada dibujo, a la altura de su punta del camino
      use(svg, s.from, a.x - 46, a.y - 21, 42); use(svg, tos[r], b.x + 4, b.y - 21, 42);
      trace(ctx, { d, sw: 2.4, end: () => { r++; ctx.next(r, 3, step); } });
    };
    step();
  },

  // Escribir una palabra letra a letra: arriba el modelo, en grande la letra que toca, trazo a trazo y en su orden.
  // Con el nivel salen palabras más largas.
  name(ctx, s) {
    const { svg } = ctx, max = [6, 8, 99][ctx.nivel - 1], cortas = s.words.filter(k => [...palabra(k)].length <= max);
    const icon = ctx.otra(cortas.length ? cortas : s.words), word = palabra(icon), letters = [...word], n = letters.length;
    const Hm = Math.min(22, 118 * 100 / wordWidth(word, 100)), mx = (184 - 34 - wordWidth(word, Hm)) / 2;
    const up = Math.max(...letters.map(ch => GLYPHS[ch].top || 0)) * Hm / 100; // sitio por arriba para la tilde de Á o la rayita de Ñ
    ctx.view(184, 178 + up, -up);
    ctx.first = ctx.repeat = `${s.say} ${word}.`;
    let li = 0;
    const step = () => {
      clear(svg);
      use(svg, icon, mx, 3, 26);
      let x = mx + 34;
      letters.forEach((ch, i) => {
        drawGlyph(svg, ch, x, 5, Hm, "plain", i < li ? INK : i === li ? GREY : NOW, { w: 10 });
        if (i === li) el("line", { x1: x, x2: x + widthOf(ch, Hm), y1: Hm + 10.5, y2: Hm + 10.5, stroke: INK, "stroke-width": 1.4, "stroke-linecap": "round" }, svg);
        x += widthOf(ch, Hm) + wordGap(Hm);
      });
      const ch = letters[li];
      escribe(ctx, ch, { x: 0, y: 50, w: 184, h: 120 }, () => { li++; ctx.say(li < n ? LETRA[ch] : word); ctx.next(li, n, step); });
    };
    step();
  },

  // Escribir un número: arriba, los dibujos que hay que contar; debajo, la cifra en grande para trazarla con el punto verde
  cifra(ctx, s) {
    const { svg } = ctx, qs = ctx.coge([[1, 2, 3, 4, 5], [3, 4, 5, 6, 7, 8, 9], [2, 3, 5, 6, 7, 8, 9, 10]][ctx.nivel - 1], 3), icons = ctx.coge(s.icons, 3);
    ctx.view(184, 178);
    let r = 0;
    const step = () => {
      clear(svg);
      const q = qs[r], icon = icons[r], z = Math.min(24, 178 / q);
      for (let i = 0; i < q; i++) use(svg, icon, (184 - q * z) / 2 + i * z + z * .06, 4 + (24 - z) / 2, z * .88);
      ctx.repeat = `${s.say} ${NUM[q]}.`;
      if (r) ctx.say(NUM[q]); else ctx.first = ctx.repeat;
      escribe(ctx, q, { x: 0, y: 44, w: 184, h: 126 }, () => { ctx.say(cuantos(q, icon)); r++; ctx.next(r, 3, step, 1500); });
    };
    step();
  },

  // Trazar en grande, con el punto verde: de: "letra" (con un dibujo que empieza por ella) o "forma" (palo, círculo, cuadrado…).
  // Las letras y las formas van de la más fácil a la más difícil: con el nivel entran más.
  traza(ctx, s) {
    const { svg } = ctx, forma = s.de === "forma", todas = forma ? s.shapes : [...s.letters];
    const FORMA = { palo: "un palo", raya: "una raya", circulo: "un círculo", cruz: "una cruz", cuadrado: "un cuadrado", triangulo: "un triángulo", inclinada: "una raya inclinada", equis: "una equis" };
    const ks = ctx.coge(todas.slice(0, Math.max(3, Math.ceil(todas.length * [.4, .7, 1][ctx.nivel - 1]))), 3);
    ctx.view(184, 178);
    let r = 0;
    const step = () => {
      clear(svg);
      const k = ks[r], icon = forma ? null : ctx.uno((s.icons || []).filter(i => inicial(i) === k));
      if (icon) use(svg, icon, 76, 4, 32);
      const frase = forma ? `Traza ${FORMA[k]}.` : `La ${LETRA[k]}${icon ? `, de ${palabra(icon)}` : ""}.`;
      ctx.repeat = `${s.say} ${frase}`;
      if (r) ctx.say(frase); else ctx.first = ctx.repeat;
      escribe(ctx, k, { x: 0, y: 44, w: 184, h: 126 }, () => { ctx.say(forma ? FORMA[k] : icon ? palabra(icon) : LETRA[k]); r++; ctx.next(r, 3, step, 1300); });
    };
    step();
  }
});
