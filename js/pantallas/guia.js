// App «Poco a poco». «Para ti»: lo que elige y lo que ve quien acompaña.
"use strict";

// Lo que va sabiendo, por materias: cuántas tareas de cada una ha hecho, a qué nivel y con cuántos tropiezos la última vez
const AREAS = [["letras", "Letras"], ["numeros", "Números"], ["cuentas", "Cuentas: más y menos, sumar y quitar"], ["logica", "Lógica: series, parejas, laberintos, puzles, el diferente"], ["atencion", "Atención y pulso: escuchar órdenes, seguir la clave, llevar el dedo"], ["lectura", "Leer: sílabas, palabras y cuentos"]];
const TIPO = { missing: "letras", lpath: "letras", name: "letras", inicial: "letras", count: "numeros", cifra: "numeros", numrow: "numeros", dots: "numeros", suma: "cuentas", more: "cuentas", series: "logica", memo: "logica", maze: "logica", paths: "atencion", colorkey: "atencion", listen: "atencion", cuento: "lectura", silaba: "lectura", lee: "lectura", clasifica: "logica", puzle: "logica" };
const areaDe = s => s.type === "traza" ? (s.de === "forma" ? "atencion" : "letras") : s.type === "rows5" ? (s.de === "letra" ? "letras" : "logica") : s.type === "match" ? (s.de === "letra" ? "letras" : s.de === "cantidad" ? "numeros" : "logica") : TIPO[s.type];
function sabe() {
  return AREAS.map(([k, nom]) => {
    const hs = []; let total = 0;
    CUADERNOS.forEach(c => { const sale = salen(c); c.sheets.forEach((s, i) => { if (areaDe(s) !== k || (!sale.includes(i) && !veces(c, i))) return; total++; if (veces(c, i)) hs.push(hecha(c, i)); }); }); // las que sin voz no salen no cuentan
    const niv = hs.length ? hs.reduce((t, h) => t + (h.niv >= 1 ? h.niv : Math.min(3, h.n)), 0) / hs.length : 0;
    const conF = hs.filter(h => h.f >= 0), f = conF.length ? conF.reduce((t, h) => t + h.f, 0) / conF.length : -1;
    const como = !hs.length ? "Sin empezar." : `${hs.length} de ${total} tareas hechas, por el nivel ${Math.max(1, Math.round(niv))}.${f < 0 ? "" : f <= 1 ? " Le sale casi sin fallos." : f <= 3 ? " Con algún tropiezo." : " Todavía le cuesta: hacedlo juntos."}`;
    return `<div class="sabe"><b>${nom}</b><span class="nivel"><i style="width:${Math.round(100 * niv / 3)}%"></i></span><small>${como}</small></div>`;
  }).join("");
}

// Para quien acompaña: cómo se usa, los ajustes y, de cada cuaderno, qué contarle y qué hay que hacer en cada tarea, con lo ya hecho.
// c: el cuaderno desde el que se abre, que sale desplegado
function guia(c) {
  voz.stop();
  const guardada = !!(navigator.serviceWorker && navigator.serviceWorker.controller); // ¿la sirve ya la copia guardada?
  // ¿Abierta desde su icono? En una pestaña de Safari lo guardado se borra solo si pasa una semana sin abrirla
  const icono = navigator.standalone === true || !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const sinRed = icono
    ? (guardada ? "ya está guardada en este aparato y abre sin conexión." : "todavía no está guardada. Déjala abierta un momento con wifi y vuelve a mirar aquí.")
    : "añádela a la pantalla de inicio (Compartir › Añadir a pantalla de inicio), ábrela una vez desde su icono con wifi y usadla siempre desde ahí. En una pestaña de Safari, lo apuntado y la copia sin conexión se borran si pasa una semana sin abrirla, y lo hecho en Safari no pasa al icono.";
  const fecha = d => new Date(`${d}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  const tiempo = t => t < 60 ? `${t} s` : `${Math.floor(t / 60)} min ${t % 60} s`;
  const fila = (b, s, i) => { const h = hecha(b, i), n = veces(b, i); return `<tr><td>${i + 1}</td><td><b>${s.t}${/[?!…]$/.test(s.t) ? "" : "."}</b> ${s.you}</td><td>${n ? `Hecha${n > 1 ? ` ${n} veces` : ""}<br>${fecha(h.ult)} · ${tiempo(h.seg)}` : salen(b).includes(i) ? "Sin hacer" : "Sin voz no sale"}<br>Ahora, nivel ${nivelDe(b, i)}</td></tr>`; };
  const opcion = (name, v, cur, txt) => `<label><input type="radio" name="${name}" value="${v}"${v === cur ? " checked" : ""}> ${txt}</label>`;
  show(`<main class="guia"><div class="col">
    <button class="volver">Volver</button>
    <p class="sobre">Poco a poco · para quien acompaña</p>
    <h1>Para ti</h1>
    <h2>Qué hace hoy</h2>
    <p class="apunte">Marca las clases que quieres que salgan. Con una sola, todo el rato es de eso; con varias, él elige por cuál empieza y la app va pasando de una a otra.</p>
    <div class="clases" id="clases">${CUADERNOS.map(b => `<label><input type="checkbox" value="${b.id}"${st.fuera[b.id] ? "" : " checked"}> ${b.name}</label>`).join("")}</div>
    <div class="comp"><button class="boton" id="todas">Marcarlas todas</button></div>
    <h2>Lo que va sabiendo</h2>
    ${sabe()}
    <p class="nota">Es una orientación sacada de lo que hace en la app (qué tareas, a qué nivel y con cuántos tropiezos la última vez), no una evaluación. El detalle de cada tarea está abajo, en cada cuaderno.</p>
    <h2>Cómo se usa</h2>
    <ul>
      <li><b>${CUADERNOS.length} clases por temas</b> (vocales, letras, números, cuentas, formas, planetas, transportes, animales, juegos, puzles y cuentos), cada una con sus actividades. Arriba eliges cuáles salen hoy. El punto verde marca por dónde seguir, pero puede abrir la que quiera de las que has dejado.</li>
      <li><b>Juega el tiempo que tú decidas:</b> ${st.tiempo ? `ahora, ${st.tiempo} minutos al día` : "ahora no hay límite"} (se cambia aquí abajo). Toca un rato y las tareas van saliendo una detrás de otra; al acabar un rato sigue solo con el siguiente. El tiempo solo cuenta mientras juega: si deja de tocar la pantalla 20 segundos, o durante «Ahora, los dos», el reloj se para. La raya de arriba es lo que le queda.</li>
      <li><b>Cuando se acaba el tiempo</b> no le corta: termina la tarea que tiene entre manos y entonces le dice que se acabó por hoy. Hasta mañana la portada descansa y no abre nada. Si quieres dejarle un poco más, se lo das aquí abajo.</li>
      <li><b>Ninguna tarea sale dos veces igual.</b> Cada vez que la abre cambian la figura, las palabras, los números, los dibujos y el sitio de las respuestas: no se la puede aprender de memoria.</li>
      <li><b>Sube de nivel sola.</b> La primera vez, nivel 1; al repetirla, nivel 2; desde la cuarta vez, nivel 3. Si se le hace cuesta arriba o se le queda fácil, fija tú el nivel aquí abajo.</li>
      <li><b>Siéntate a su lado.</b> En su pantalla no hay nada escrito para ti; lo que hay que hacer en cada tarea está en la lista de cada cuaderno.</li>
      <li><b>Su compañero le ayuda:</b> si lo toca, repite qué hay que hacer; y tanto si lo toca como si se queda parado unos segundos, late lo que toca y un dedo verde enseña el gesto sin dar la respuesta: en las actividades de elegir toca las opciones una a una, en los laberintos solo enseña a coger el punto verde y en los puzles, a llevar una pieza al tablero. La primera vez que hace una actividad, el dedo lo enseña nada más empezar.</li>
      <li><b>La oreja</b> repite en voz alta qué hay que hacer. Si no se oye, sube el volumen y quita el modo silencio (la campana del centro de control).</li>
      <li><b>Tres casillas y una estrella:</b> se marcan solas según avanza.</li>
      <li><b>Cuando acierta y cuando no:</b> al acertar sale una marca verde donde tiene el dedo, se marca una casilla y su compañero se alegra (el casco se le pone verde); al terminar la tarea, la voz le dice «¡muy bien!». Si toca lo que no es, eso se sacude, el compañero se pone triste y cambia de color, y la voz le anima a probar otra vez. No se borra ni se pierde nada: simplemente no avanza.</li>
      <li><b>«Ahora, los dos»</b> sale cada ${st.rato} tareas: dejad el iPad en la mesa y hacedlo juntos, tú de ejemplo. Si pone «Mandas tú», él inventa el movimiento y tú obedeces.</li>
      <li><b>La flecha de arriba a la izquierda</b> vuelve atrás con un toque: de una tarea o de «Ahora, los dos», al cuaderno; del cuaderno, a la portada. La tarea que deja a medias no cuenta como hecha. Si se dedica a salirse de las tareas, cambia aquí abajo la flecha para que haya que mantenerla pulsada.</li>
      <li><b>Para que no se salga de la app:</b> activa Acceso guiado en Ajustes › Accesibilidad y ponle un código. Con la app abierta, pulsa tres veces seguidas el botón superior (o el de inicio) y toca Iniciar. Para salir, pulsa otras tres veces, escribe el código y toca Terminar.</li>
      <li><b>Sin internet:</b> ${sinRed}</li>
      <li><b>El dedo no sustituye al lápiz.</b> Las hojas de papel siguen haciendo falta para la fuerza de la mano. Aquí, si tenéis un lápiz táctil, probad también con él.</li>
    </ul>
    <h2>Ajustes</h2>
    ${voz.ok && !voz.mudo ? `<fieldset class="opc" id="oye"><legend>Cómo le dice la app lo que hay que hacer</legend>${opcion("oye", "voz", st.voz ? (st.texto ? "los dos" : "voz") : "texto", "Con voz")}${opcion("oye", "los dos", st.voz ? (st.texto ? "los dos" : "voz") : "texto", "Con voz y por escrito")}${opcion("oye", "texto", st.voz ? (st.texto ? "los dos" : "voz") : "texto", "Solo por escrito")}</fieldset>
    <p class="apunte">Por escrito, todo lo que diría la voz sale en letras bajo el título, para leérselo tú, o para quien no oye. Con «Solo por escrito», el dedo verde enseña el gesto al empezar cada actividad y no salen las que solo se entienden oyendo («Escucha y haz»).</p>` : `<p class="nota">Este navegador no tiene voz: lo que hay que hacer sale escrito bajo el título de cada tarea.</p>`}
    <fieldset class="opc" id="tiempo"><legend>Tiempo de juego al día</legend>${[5, 10, 15, 20].map(v => opcion("tiempo", v, st.tiempo, `${v} min`)).join("")}${opcion("tiempo", 0, st.tiempo, "Sin límite")}</fieldset>
    ${st.tiempo ? `<p class="apunte">Hoy ha jugado ${tiempo(usoHoy().seg)} de ${st.tiempo + usoHoy().extra} min.${agotado() ? " Se acabó por hoy." : ""}</p>
    <div class="comp"><button class="boton" id="mas5">Dejarle 5 minutos más hoy</button>${usoHoy().seg || usoHoy().extra ? `<button class="boton" id="cero">Empezar el día de cero</button>` : ""}</div>` : `<p class="apunte">Sin límite, cada rato se acaba solo al terminar sus tareas.</p>`}
    <fieldset class="opc" id="rato"><legend>Tareas seguidas antes de «Ahora, los dos»</legend>${[2, 3, 4].map(v => opcion("rato", v, st.rato, v)).join("")}</fieldset>
    <fieldset class="opc" id="nivel"><legend>Nivel</legend>${opcion("nivel", 0, st.nivel, "Sube solo")}${[1, 2, 3].map(v => opcion("nivel", v, st.nivel, `Siempre el ${v}`)).join("")}</fieldset>
    <fieldset class="opc" id="volver"><legend>La flecha de volver</legend>${opcion("volver", "toque", st.volver, "Con un toque")}${opcion("volver", "pulsado", st.volver, "Manteniéndola pulsada")}</fieldset>
    <div class="opc"><p class="leg">Su compañero</p>
      <p>El compañero y el color los elige él: en la portada, tocando al compañero de arriba. Hay siete, con el león, dibujados para esta app. No pueden ser personajes de la tele: esos dibujos y sus nombres tienen dueño. Lo que sí podéis es poner una foto vuestra (su muñeco o su peluche favorito, o él mismo), que saldrá como uno más para elegir. La foto se queda en este aparato: no se sube a ningún sitio.</p>
      <div class="comp">${amigo("", foto ? "foto" : st.avatar)}<label class="boton">${foto ? "Cambiar la foto" : "Poner una foto"}<input type="file" accept="image/*" id="foto" hidden></label>${foto ? `<button class="boton" id="sinfoto">Quitar la foto</button>` : ""}</div></div>
    <h2>Las clases, una a una</h2>
    ${CUADERNOS.map(b => `<details${b === c ? " open" : ""}><summary>${b.n} · ${b.name} <small>${b.sheets.filter((_, i) => hecha(b, i)).length} de ${b.sheets.filter((_, i) => salen(b).includes(i) || hecha(b, i)).length} hechas</small></summary>
      <h3>Para contarle</h3><ul>${b.facts.map(f => `<li>${f}</li>`).join("")}</ul>
      <h3>Qué hay que hacer en cada tarea</h3><table class="log"><tr><th>N.º</th><th>Tarea</th><th>Cómo va</th></tr>${b.sheets.map((s, i) => fila(b, s, i)).join("")}</table></details>`).join("")}
    <p class="nota">Lo apuntado se guarda solo en este aparato.<span id="version"></span></p>
    <button class="borrar">Borrar lo apuntado</button>
  </div></main>`);
  // Al cambiar un ajuste se vuelve a pintar la guía (los niveles de las listas cambian) sin moverla de sitio
  const repinta = () => { const y = app.querySelector(".guia").scrollTop; save(); guia(c); app.querySelector(".guia").scrollTop = y; };
  app.querySelector(".volver").addEventListener("click", () => c && !st.fuera[c.id] ? libro(c) : home());
  // Qué versión hay guardada: es el final del nombre de su caja (lo pone sw.js)
  if (window.caches) caches.keys().then(ks => { const k = ks.find(k => k.startsWith("poco-a-poco-")), v = $("version"); if (k && v) v.textContent = ` Versión ${k.slice(12)}.`; }).catch(() => {});
  const oye = $("oye"); if (oye) oye.addEventListener("change", e => { st.voz = e.target.value !== "texto"; st.texto = e.target.value !== "voz"; save(); });
  $("clases").addEventListener("change", e => { st.fuera[e.target.value] = !e.target.checked; if (CUADERNOS.every(b => st.fuera[b.id])) st.fuera[e.target.value] = false; repinta(); });
  $("todas").addEventListener("click", () => { st.fuera = {}; repinta(); });
  $("rato").addEventListener("change", e => { st.rato = +e.target.value; repinta(); });
  $("nivel").addEventListener("change", e => { st.nivel = +e.target.value; repinta(); });
  $("volver").addEventListener("change", e => { st.volver = e.target.value; repinta(); });
  $("tiempo").addEventListener("change", e => { st.tiempo = +e.target.value; repinta(); });
  const mas = $("mas5"); if (mas) mas.addEventListener("click", () => { usoHoy().extra += 5; repinta(); });
  const cero = $("cero"); if (cero) cero.addEventListener("click", () => { st.uso = {}; repinta(); });
  // La foto del compañero: se recorta en cuadrado, se hace pequeña y se guarda en el aparato
  $("foto").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const z = 240, cv = document.createElement("canvas"), k = Math.max(z / img.width, z / img.height), w = img.width * k, h = img.height * k;
      cv.width = cv.height = z; cv.getContext("2d").drawImage(img, (z - w) / 2, (z - h) / 2, w, h);
      URL.revokeObjectURL(url);
      try { const d = cv.toDataURL("image/jpeg", .82); localStorage.setItem(KEY + "-foto", d); foto = d; st.avatar = "foto"; } catch (err) { /* sin sitio para guardarla: se queda el que había */ }
      repinta();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  });
  const sf = $("sinfoto"); if (sf) sf.addEventListener("click", () => { foto = null; if (st.avatar === "foto") st.avatar = "leon"; try { localStorage.removeItem(KEY + "-foto"); } catch (err) { /* ya no estaba */ } repinta(); });
  const b = app.querySelector(".borrar"); let seguro = false;
  b.addEventListener("click", () => {
    if (!seguro) { seguro = true; b.textContent = "¿Seguro? Toca otra vez para borrarlo"; later(() => { seguro = false; b.textContent = "Borrar lo apuntado"; }, 4000); return; }
    st.hechas = {}; st.ult = {}; save(); guia(c);
  });
}
