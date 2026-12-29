// App «Poco a poco». La voz, que es la del propio aparato.
"use strict";

// ---------- Voz: la del propio aparato, en español ----------
const voz = {
  ok: "speechSynthesis" in window && "SpeechSynthesisUtterance" in window, v: null, u: null, t: 0, c: 0, mudo: false,
  // Solo valen las voces que hablan desde el propio aparato: las que algunos navegadores de ordenador sintetizan en la red
  // mandarían el texto fuera. mudo: hay voces, pero ninguna así en español (con la lista aún vacía, como al arrancar en iOS, se habla igual).
  pick() {
    const todas = speechSynthesis.getVoices();
    // Las voces Eloquence de Apple (Eddy, Flo, Grandma…) suenan a robot y salen las primeras de la lista: no se eligen nunca
    const robot = v => /eloquence/i.test(v.voiceURI || "") || /^(Eddy|Flo|Grandma|Grandpa|Abuela|Abuelo|Reed|Rocko|Sandy|Shelley)\b/.test(v.name || "");
    const es = todas.filter(v => /^es/i.test(v.lang) && v.localService !== false && !robot(v));
    // En un iPad la lista de Safari puede no traer la voz española del aparato: sin elegir voz, solo con el idioma, habla la del sistema
    const apple = todas.some(v => /^com\.apple\./i.test(v.voiceURI || ""));
    this.v = es.find(v => /^es[-_]ES/i.test(v.lang)) || (apple ? null : es[0]) || null;
    this.mudo = todas.length > 0 && !this.v && !apple;
  },
  habla() { return this.ok && st.voz && !this.mudo; },
  libre() { try { return !speechSynthesis.speaking && !speechSynthesis.pending; } catch (e) { return true; } }, // ¿no está diciendo nada?
  say(t) {
    if (!t || !this.habla()) return;
    try {
      if (!this.v) { this.pick(); if (this.mudo) return; } // en iOS la lista de voces puede llegar tarde
      const u = this.u = new SpeechSynthesisUtterance(t.toLowerCase()); // en minúsculas, para que no deletree las mayúsculas
      u.lang = this.v ? this.v.lang : "es-ES"; if (this.v) u.voice = this.v; u.rate = .9;
      clearTimeout(this.t);
      // Si estaba hablando se corta, y lo que llega pegado a un cancel() espera un instante: Safari se lo traga
      const now = Date.now();
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); this.c = now; }
      if (now - this.c < 100) this.t = setTimeout(() => speechSynthesis.speak(this.u), 100); else speechSynthesis.speak(u);
    } catch (e) { /* sin voz, el título dice qué hay que hacer */ }
  },
  stop() { clearTimeout(this.t); if (this.ok) try { speechSynthesis.cancel(); this.c = Date.now(); } catch (e) { /* nada que parar */ } }
};
if (voz.ok) { voz.pick(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", () => voz.pick()); }
