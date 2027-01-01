// Guarda la app en el aparato para que abra sin conexión.
// Cada versión se guarda entera en su propia caja y solo entonces sustituye a la anterior: nunca se mezclan archivos viejos y nuevos.
// VERSION la escribe publicar-app.sh (es la huella de los archivos). Al cambiar, cambia este archivo y los aparatos descargan la versión nueva.
const VERSION = "e7f36ae42a";
const PREFIX = "poco-a-poco-", CACHE = PREFIX + VERSION;
const FILES = ["./", "css/app.css", "img/icono-180.png", "img/icono-192.png", "img/icono-512.png", "js/arranque.js", "js/base/companero.js", "js/base/comun.js", "js/base/constantes.js", "js/base/estado.js", "js/base/palabras.js", "js/base/voz.js", "js/datos/clases.js", "js/datos/cosas.js", "js/datos/cuentos.js", "js/datos/escenas.js", "js/datos/figuras.js", "js/motor/poco-a-poco.js", "js/motor/trazos.js", "js/pantallas/guia.js", "js/pantallas/portada.js", "js/pantallas/tarea.js", "js/tareas/cuento.js", "js/tareas/escribir.js", "js/tareas/letras.js", "js/tareas/mirar.js", "js/tareas/numeros.js", "js/tareas/piezas.js", "js/tareas/puzle.js", "manifest.json"];

// cache: "reload" se salta la copia del navegador: se guarda lo que hay ahora en el servidor. Si falta un solo archivo, no se guarda nada.
const guardar = () => caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))));

self.addEventListener("install", e => {
  e.waitUntil(guardar().then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // Solo se borran las cajas viejas de esta app: en github.io todas las webs de una cuenta comparten el mismo almacén
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  // Se busca por la dirección sin lo que venga detrás del «?»; index.html y la carpeta son la misma página
  const path = u.pathname.endsWith("/index.html") ? u.pathname.slice(0, -10) : u.pathname;
  e.respondWith(caches.open(CACHE).then(c => c.match(u.origin + path)).then(hit => {
    // Si la caja ha desaparecido (la vació el aparato u otra web de la misma cuenta), se vuelve a llenar al abrir la app
    if (!hit && e.request.mode === "navigate") { const g = guardar().catch(() => {}); try { e.waitUntil(g); } catch (err) { /* se llena igual, sin esperarla */ } }
    return hit || fetch(e.request);
  }));
});
