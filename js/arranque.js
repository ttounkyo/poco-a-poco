// App «Poco a poco». Lo último que se carga: la pone en marcha.
"use strict";

// ---------- Arranque ----------
document.addEventListener("touchstart", () => {}, { passive: true }); // sin esto, iOS no pinta el :active de los botones
const jugando = e => e.target.closest && e.target.closest(".juego");
document.addEventListener("gesturestart", e => { if (jugando(e)) e.preventDefault(); }); // el pellizco no amplía las pantallas del niño
document.addEventListener("contextmenu", e => { if (jugando(e)) e.preventDefault(); });
// Sin conexión solo funciona desde una dirección https (o con ?sw, para probarlo en el ordenador).
// Cada vez que la app vuelve a primer plano pregunta si hay versión nueva; cuando ya está guardada, se recarga sola en la portada.
if ("serviceWorker" in navigator && (location.protocol === "https:" || Q.has("sw"))) {
  const sw = navigator.serviceWorker;
  let servida = !!sw.controller; // ¿esta página ya venía de una versión guardada?
  sw.addEventListener("controllerchange", () => { if (!servida) { servida = true; return; } nueva = true; alDia(); });
  sw.register("sw.js").catch(() => {});
  // register() devuelve el registro que haya (o lo crea, si la primera instalación falló) y update() pregunta por la versión nueva
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { sw.register("sw.js").then(reg => reg.update()).catch(() => {}); alDia(); } });
}
if (PRUEBA) window.pap = { st, ctx: () => actual, home, abre: (id, i, opt = {}) => { const c = CUADERNOS.find(c => c.id === id); tarea(c, i, () => { if (!opt.queda) libro(c); }, opt); } };
// Si la portada se quedó en «HASTA MAÑANA» y al volver a la app ya es otro día (o la familia le ha dado más tiempo), se pinta otra vez
document.addEventListener("visibilitychange", () => { if (!document.hidden && app.querySelector(".descanso") && !agotado()) home(); });
home();
