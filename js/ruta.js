/* ==========================================================================
   The City FILE.VLC — Página de ruta (ruta.html?ruta=<id>)
   1. Carga de datos y ruta elegida
   2. Cabecera, contadores y otras rutas
   3. Escaleta: lista de paradas que se puede reordenar
   4. Mapa ilustrado (SVG generado a partir de las coordenadas)
   5. Ficha de parada con foto, nota y «visitada»
   ========================================================================== */

import {
  leerEstado, guardarEstado, guardarFoto, leerFoto, borrarFoto,
  lugaresConFoto, reducirImagen,
} from "./recuerdos.js";

const $ = (selector, raiz = document) => raiz.querySelector(selector);

let datos;          // contenido de data/rutas.json
let ruta;           // ruta actual
let orden;          // ids de las paradas en el orden del usuario
let estado;         // estado guardado (orden, visitadas, notas)
let conFoto;        // Set de lugares con foto
let actual = 0;     // índice de la parada abierta en la ficha
const urlsFoto = new Map(); // miniaturas de las fotos del usuario (object URLs)

/* 1. Datos ---------------------------------------------------------------- */
async function iniciar() {
  try {
    const respuesta = await fetch("data/rutas.json");
    datos = await respuesta.json();
  } catch {
    $("[data-ruta-titulo]").textContent = "No se ha podido cargar la ruta";
    $("[data-ruta-intro]").textContent = "Abre la web desde un servidor (no con doble clic) y vuelve a intentarlo.";
    return;
  }

  const id = new URLSearchParams(location.search).get("ruta");
  ruta = datos.rutas.find((r) => r.id === id) ?? datos.rutas[0];
  if (ruta.id !== id) history.replaceState(null, "", `?ruta=${ruta.id}`);

  estado = leerEstado();
  orden = ordenGuardado();
  conFoto = await lugaresConFoto();
  await cargarMiniaturas();

  pintarCabecera();
  pintarOtras();
  pintarLista();
  pintarMapa();
  pintarContadores();
  iniciarFicha();

  // Redibuja el mapa al cambiar el ancho (girar el móvil, redimensionar)
  let anchoPrevio = $("[data-mapa]").clientWidth;
  new ResizeObserver(() => {
    const ancho = $("[data-mapa]").clientWidth;
    if (Math.abs(ancho - anchoPrevio) > 2) {
      anchoPrevio = ancho;
      pintarMapa();
    }
  }).observe($("[data-mapa]"));
}

/** El orden guardado solo vale si contiene exactamente las paradas de la ruta. */
function ordenGuardado() {
  const guardado = estado.ordenes[ruta.id];
  const valido = Array.isArray(guardado)
    && guardado.length === ruta.paradas.length
    && ruta.paradas.every((p) => guardado.includes(p));
  return valido ? [...guardado] : [...ruta.paradas];
}

const lugar = (id) => datos.lugares[id];
const visitada = (id) => estado.visitadas.includes(id);
const tieneNota = (id) => Boolean(estado.notas[id]?.trim());
const imagenLugar = (id) => (lugar(id).img ? `img/monumentos/${lugar(id).img}.webp` : null);

async function cargarMiniaturas() {
  await Promise.all([...conFoto].filter((id) => orden.includes(id)).map(async (id) => {
    const blob = await leerFoto(id).catch(() => null);
    if (blob) urlsFoto.set(id, URL.createObjectURL(blob));
  }));
}

/* 2. Cabecera, contadores y otras rutas ----------------------------------- */
function pintarCabecera() {
  document.title = `${ruta.titulo} — The City FILE.VLC`;
  $(".ruta-cabecera").dataset.color = ruta.color;
  $("[data-ruta-eyebrow]").textContent = `Ruta ${ruta.numero} · ${ruta.categoria}`;
  $("[data-ruta-titulo]").textContent = ruta.titulo;
  $("[data-ruta-intro]").textContent = ruta.intro;
  $("[data-ruta-paradas]").textContent = `${ruta.paradas.length} paradas`;
  $("[data-ruta-duracion]").textContent = ruta.duracion;
  document.querySelectorAll("[data-enlace-libro]").forEach((a) => {
    a.href = `libro.html?ruta=${ruta.id}`;
  });
}

function pintarContadores() {
  $('[data-contador="visitadas"]').textContent = orden.filter(visitada).length;
  $('[data-contador="total"]').textContent = orden.length;
  $('[data-contador="fotos"]').textContent = orden.filter((id) => conFoto.has(id)).length;
  $('[data-contador="notas"]').textContent = orden.filter(tieneNota).length;
}

function pintarOtras() {
  $("[data-otras]").innerHTML = datos.rutas
    .filter((r) => r.id !== ruta.id)
    .map((r) => `
      <li>
        <a class="otra-ruta" href="ruta.html?ruta=${r.id}" data-color="${r.color}">
          <span class="otra-ruta__numero">${r.numero}</span>
          <span class="otra-ruta__texto">
            <span class="otra-ruta__categoria">${r.categoria}</span>
            <span class="otra-ruta__nombre">${r.titulo}</span>
          </span>
          <span class="otra-ruta__flecha" aria-hidden="true">→</span>
        </a>
      </li>`)
    .join("");
}

/* 3. Escaleta --------------------------------------------------------------- */
function miniatura(id) {
  if (urlsFoto.has(id)) return `<img class="parada__foto" src="${urlsFoto.get(id)}" alt="">`;
  const img = imagenLugar(id);
  if (img) return `<img src="${img.replace(".webp", "-pin.webp")}" alt="" width="64" height="64" loading="lazy">`;
  return `<span class="parada__inicial" aria-hidden="true">${lugar(id).nombre.charAt(0)}</span>`;
}

function pintarLista() {
  const lista = $("[data-paradas]");
  lista.innerHTML = orden.map((id, i) => {
    const l = lugar(id);
    const hecha = visitada(id);
    return `
      <li class="parada${hecha ? " parada--visitada" : ""}" data-id="${id}">
        <span class="parada__numero" aria-hidden="true">${i + 1}</span>
        <button class="parada__abrir" type="button" data-abrir="${i}">
          <span class="parada__imagen">${miniatura(id)}</span>
          <span class="parada__texto">
            <span class="parada__nombre"><span class="sr-only">Parada ${i + 1}: </span>${l.nombre}</span>
            <span class="parada__meta">${l.barrio} · ${l.tiempo}${l.lejos ? ` · a ${l.lejos}` : ""}</span>
            <span class="parada__marcas">
              ${hecha ? '<span class="marca marca--visitada">✓ Visitada</span>' : ""}
              ${conFoto.has(id) ? '<span class="marca">Foto</span>' : ""}
              ${tieneNota(id) ? '<span class="marca">Nota</span>' : ""}
            </span>
          </span>
        </button>
        <button class="parada__asa" type="button" data-asa aria-label="Mover ${l.nombre}" aria-describedby="ayuda-mover">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>
        </button>
      </li>`;
  }).join("");

  $("[data-restablecer]").hidden = orden.join() === ruta.paradas.join();
}

/** Lleva una parada a otra posición, guarda y repinta lista y mapa. */
function colocar(id, hasta) {
  const desde = orden.indexOf(id);
  if (hasta < 0 || hasta >= orden.length || hasta === desde) return false;
  orden.splice(desde, 1);
  orden.splice(hasta, 0, id);
  guardarOrden();
  pintarLista();
  pintarMapa();
  $("[data-anuncio]").textContent = `${lugar(id).nombre}, ahora parada ${hasta + 1} de ${orden.length}.`;
  return true;
}

function guardarOrden() {
  if (orden.join() === ruta.paradas.join()) delete estado.ordenes[ruta.id];
  else estado.ordenes[ruta.id] = [...orden];
  guardarEstado(estado);
}

/* Arrastrar para reordenar -------------------------------------------------
   - Dedo: mantener pulsada una parada un momento y arrastrarla. Si el dedo se
     mueve antes, es scroll normal.
   - Ratón: pulsar y arrastrar (o mantener pulsado).
   - Asa (⋮⋮): arrastra al instante; con teclado, flechas ↑/↓. */
const lista = $("[data-paradas]");
const ESPERA = 300;     // ms de pulsación para empezar a arrastrar
const TOLERANCIA = 8;   // px de movimiento antes de decidir si es scroll
let pulsacion = null;   // pulsación en curso, antes de arrastrar
let arrastre = null;    // arrastre en curso
let ignorarClic = false;

lista.addEventListener("pointerdown", (evento) => {
  if (evento.button !== 0 || arrastre) return;
  const fila = evento.target.closest(".parada");
  if (!fila) return;
  pulsacion = { fila, x: evento.clientX, y: evento.clientY, tipo: evento.pointerType };
  if (evento.target.closest("[data-asa]")) {
    evento.preventDefault();
    empezarArrastre();
    return;
  }
  fila.classList.add("parada--pulsada");
  pulsacion.temporizador = setTimeout(empezarArrastre, ESPERA);
});

window.addEventListener("pointermove", (evento) => {
  if (arrastre) {
    arrastre.ultimoY = evento.clientY;
    moverArrastre();
    return;
  }
  if (!pulsacion) return;
  const distancia = Math.hypot(evento.clientX - pulsacion.x, evento.clientY - pulsacion.y);
  if (distancia <= TOLERANCIA) return;
  if (pulsacion.tipo === "mouse") {
    pulsacion.y = evento.clientY;
    empezarArrastre();
  } else {
    cancelarPulsacion(); // el dedo se mueve: es scroll
  }
});

window.addEventListener("pointerup", soltar);
window.addEventListener("pointercancel", soltar);

// Mientras se arrastra con el dedo, la página no hace scroll
window.addEventListener("touchmove", (evento) => {
  if (arrastre) evento.preventDefault();
}, { passive: false });

// Sin menú contextual ni selección al mantener pulsado
lista.addEventListener("contextmenu", (evento) => {
  if (pulsacion || arrastre) evento.preventDefault();
});

function cancelarPulsacion() {
  if (!pulsacion) return;
  clearTimeout(pulsacion.temporizador);
  pulsacion.fila.classList.remove("parada--pulsada");
  pulsacion = null;
}

function empezarArrastre() {
  const { fila, y } = pulsacion;
  cancelarPulsacion();
  const filas = [...lista.children];
  const huecoFilas = parseFloat(getComputedStyle(lista).rowGap) || 0;
  const medios = filas.map((f) => {
    const r = f.getBoundingClientRect();
    return r.top + scrollY + r.height / 2;
  });
  const desde = filas.indexOf(fila);
  arrastre = {
    fila, filas, medios, desde, hasta: desde,
    centro: medios[desde],
    paso: fila.getBoundingClientRect().height + huecoFilas,
    inicioY: y, ultimoY: y, scroll0: scrollY,
  };
  lista.classList.add("esta-ordenando");
  fila.classList.add("parada--arrastrando");
  navigator.vibrate?.(15);
  arrastre.bucle = requestAnimationFrame(desplazarSolo);
}

function moverArrastre() {
  const a = arrastre;
  const dy = a.ultimoY - a.inicioY + (scrollY - a.scroll0);
  a.fila.style.transform = `translateY(${dy}px)`;

  // Nueva posición: cuántas otras paradas quedan por encima del centro
  const centro = a.centro + dy;
  a.hasta = a.filas.filter((f, i) => f !== a.fila && a.medios[i] < centro).length;

  // Las demás se apartan para hacer hueco
  a.filas.forEach((f, i) => {
    if (f === a.fila) return;
    let t = 0;
    if (a.desde < a.hasta && i > a.desde && i <= a.hasta) t = -a.paso;
    if (a.desde > a.hasta && i >= a.hasta && i < a.desde) t = a.paso;
    f.style.transform = t ? `translateY(${t}px)` : "";
  });

  // Los números se actualizan en directo
  const nuevo = a.filas.map((f) => f.dataset.id).filter((id) => id !== a.fila.dataset.id);
  nuevo.splice(a.hasta, 0, a.fila.dataset.id);
  a.filas.forEach((f) => {
    $(".parada__numero", f).textContent = nuevo.indexOf(f.dataset.id) + 1;
  });
}

/** Scroll automático cuando se arrastra cerca del borde de la pantalla. */
function desplazarSolo() {
  if (!arrastre) return;
  const y = arrastre.ultimoY;
  const arriba = 120; // deja libre el header flotante
  const abajo = innerHeight - 80;
  let velocidad = 0;
  if (y < arriba) velocidad = -Math.min(18, (arriba - y) / 5);
  else if (y > abajo) velocidad = Math.min(18, (y - abajo) / 5);
  if (velocidad) {
    scrollBy(0, velocidad);
    moverArrastre();
  }
  arrastre.bucle = requestAnimationFrame(desplazarSolo);
}

function soltar() {
  cancelarPulsacion();
  if (!arrastre) return;
  const { fila, filas, hasta, bucle } = arrastre;
  cancelAnimationFrame(bucle);
  arrastre = null;
  lista.classList.remove("esta-ordenando");
  fila.classList.remove("parada--arrastrando");

  // El clic que llega justo después de soltar no debe abrir la ficha
  ignorarClic = true;
  setTimeout(() => { ignorarClic = false; }, 50);

  if (!colocar(fila.dataset.id, hasta)) {
    filas.forEach((f, i) => {
      f.style.transform = "";
      $(".parada__numero", f).textContent = i + 1;
    });
  }
}

// Teclado: flechas sobre el asa
lista.addEventListener("keydown", (evento) => {
  const asa = evento.target.closest("[data-asa]");
  if (!asa || !["ArrowUp", "ArrowDown"].includes(evento.key)) return;
  evento.preventDefault();
  const id = asa.closest(".parada").dataset.id;
  const hasta = orden.indexOf(id) + (evento.key === "ArrowUp" ? -1 : 1);
  if (colocar(id, hasta)) $(`.parada[data-id="${id}"] [data-asa]`).focus();
});

lista.addEventListener("click", (evento) => {
  if (ignorarClic) return;
  const abrir = evento.target.closest("[data-abrir]");
  if (abrir) abrirFicha(Number(abrir.dataset.abrir));
});

$("[data-restablecer]").addEventListener("click", () => {
  orden = [...ruta.paradas];
  guardarOrden();
  pintarLista();
  pintarMapa();
  $("[data-anuncio]").textContent = "Paradas en el orden original.";
  $(".parada__abrir").focus();
});

/* 4. Mapa ilustrado ----------------------------------------------------------
   No es un mapa de teselas: es un dibujo en SVG, estilo cómic, generado a
   partir de las coordenadas reales (proyección simple, suficiente a escala
   de ciudad). Se dibujan el antiguo cauce del Turia, el mar y el recorrido
   punteado; los números son botones HTML encima del dibujo. */

// Trazado aproximado del Jardín del Turia (antiguo cauce), de oeste a este
const TURIA = [
  [39.4790, -0.4100], [39.4795, -0.4045], [39.4810, -0.3960], [39.4808, -0.3890],
  [39.4800, -0.3830], [39.4796, -0.3765], [39.4780, -0.3700], [39.4745, -0.3665],
  [39.4705, -0.3640], [39.4660, -0.3600], [39.4615, -0.3560], [39.4570, -0.3530],
  [39.4530, -0.3495], [39.4490, -0.3450], [39.4440, -0.3380],
];
// Costa aproximada, de norte a sur (con el puerto)
const COSTA = [
  [39.5200, -0.3270], [39.4950, -0.3255], [39.4800, -0.3236], [39.4680, -0.3250],
  [39.4630, -0.3262], [39.4610, -0.3225], [39.4560, -0.3180], [39.4470, -0.3150],
  [39.4420, -0.3230], [39.4380, -0.3270], [39.4200, -0.3290], [39.3500, -0.3100],
  [39.2800, -0.2950],
];

// Contorno aproximado de Ciutat Vella (el antiguo recinto amurallado)
const CIUTAT_VELLA = [
  [39.4797, -0.3760], [39.4790, -0.3712], [39.4762, -0.3688], [39.4712, -0.3680],
  [39.4683, -0.3725], [39.4678, -0.3770], [39.4686, -0.3792], [39.4725, -0.3830],
  [39.4757, -0.3840], [39.4800, -0.3845], [39.4805, -0.3800],
];
// Barrios que se rotulan de fondo (solo los que caen dentro del mapa)
const BARRIOS = [
  ["Ciutat Vella", [39.4722, -0.3748]],
  ["Ruzafa", [39.4588, -0.3712]],
  ["Eixample", [39.4655, -0.3655]],
  ["Benimaclet", [39.4865, -0.3600]],
  ["El Cabanyal", [39.4700, -0.3320]],
  ["Campanar", [39.4840, -0.3950]],
];

const SVG = "http://www.w3.org/2000/svg";

function pintarMapa() {
  const lienzo = $("[data-mapa]");
  const ancho = lienzo.clientWidth;
  if (!ancho) return;
  const alto = Math.round(Math.min(Math.max(ancho * (ancho < 600 ? 1.05 : 0.78), 340), 640));
  const margen = ancho < 600 ? 44 : 64;

  // --- Proyección: encaja las paradas cercanas en el lienzo ---
  const cercanas = orden.filter((id) => !lugar(id).lejos).map(lugar);
  const lat0 = cercanas.reduce((s, l) => s + l.lat, 0) / cercanas.length;
  const kx = Math.cos((lat0 * Math.PI) / 180);
  const xs = cercanas.map((l) => l.lng * kx);
  const ys = cercanas.map((l) => -l.lat);
  let [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Tamaño mínimo (~600 m) para que dos paradas juntas no llenen todo el mapa
  const minimo = 0.0055;
  const ampliar = (a, b) => (b - a < minimo ? [(a + b) / 2 - minimo / 2, (a + b) / 2 + minimo / 2] : [a, b]);
  [minX, maxX] = ampliar(minX, maxX);
  [minY, maxY] = ampliar(minY, maxY);
  const escala = Math.min((ancho - 2 * margen) / (maxX - minX), (alto - 2 * margen) / (maxY - minY));
  const dx = (ancho - (maxX - minX) * escala) / 2;
  const dy = (alto - (maxY - minY) * escala) / 2;
  const proyectar = ([lat, lng]) => [dx + (lng * kx - minX) * escala, dy + (-lat - minY) * escala];
  const pxPorMetro = escala / 111320;

  // --- Puntos de las paradas (las lejanas se pegan al borde) ---
  const puntos = orden.map((id) => {
    const l = lugar(id);
    let [x, y] = proyectar([l.lat, l.lng]);
    if (l.lejos) {
      x = Math.min(Math.max(x, margen), ancho - margen);
      y = Math.min(Math.max(y, margen), alto - margen);
    }
    return { id, x, y, px: x, py: y };
  });
  separarPines(puntos, ancho < 600 ? 40 : 46, ancho, alto, margen * 0.6);

  // --- Dibujo SVG ---
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${ancho} ${alto}`);
  svg.setAttribute("width", ancho);
  svg.setAttribute("height", alto);
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("mapa-ruta__svg");

  const linea = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const anadir = (etiqueta, atributos, padre = svg) => {
    const el = document.createElementNS(SVG, etiqueta);
    Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
    padre.appendChild(el);
    return el;
  };

  // Papel punteado
  const defs = anadir("defs", {});
  const patron = anadir("pattern", { id: "papel", width: 18, height: 18, patternUnits: "userSpaceOnUse" }, defs);
  anadir("circle", { cx: 2, cy: 2, r: 1.1, class: "mapa__punto" }, patron);
  anadir("rect", { width: ancho, height: alto, class: "mapa__fondo" });
  anadir("rect", { width: ancho, height: alto, fill: "url(#papel)" });

  // Mar: la costa se cierra por el este, fuera del lienzo
  const costa = COSTA.map(proyectar);
  const mar = [...costa, [ancho + 400, costa.at(-1)[1]], [ancho + 400, costa[0][1]]];
  anadir("path", { d: `${linea(mar)} Z`, class: "mapa__mar" });
  anadir("path", { d: linea(costa), class: "mapa__costa" });

  // Ciutat Vella: zona algo más oscura con borde discontinuo
  anadir("path", { d: `${linea(CIUTAT_VELLA.map(proyectar))} Z`, class: "mapa__centro" });

  // Turia: contorno negro + relleno verde, ancho real (~150 m) con mínimo
  const turia = linea(TURIA.map(proyectar));
  const anchoTuria = Math.max(16, 150 * pxPorMetro);
  anadir("path", { d: turia, class: "mapa__turia-borde", "stroke-width": anchoTuria + 5 });
  anadir("path", { d: turia, class: "mapa__turia", "stroke-width": anchoTuria });

  // Rótulos de fondo, solo si caen dentro del mapa
  const rotulo = (texto, coordenada, clase) => {
    const [x, y] = proyectar(coordenada);
    if (x < 30 || x > ancho - 30 || y < 20 || y > alto - 20) return;
    // Si un pin cae encima, el rótulo sobra
    if (puntos.some((p) => Math.abs(p.x - x) < 70 && Math.abs(p.y - y) < 30)) return;
    anadir("text", { x, y, class: `mapa__rotulo ${clase}`, "text-anchor": "middle" }).textContent = texto;
  };
  BARRIOS.forEach(([nombre, coordenada]) => rotulo(nombre, coordenada, "mapa__rotulo--barrio"));
  rotulo("Mar Mediterráneo", [39.4700, -0.3150], "mapa__rotulo--mar");
  rotulo("Jardín del Turia", [39.4862, -0.3935], "mapa__rotulo--turia");
  rotulo("Jardín del Turia", [39.4695, -0.3585], "mapa__rotulo--turia");

  // Recorrido punteado (curva suave entre las paradas)
  const recorrido = curva(puntos.map((p) => [p.x, p.y]));
  anadir("path", { d: recorrido, class: "mapa__recorrido-sombra" });
  anadir("path", { d: recorrido, class: "mapa__recorrido" });

  // Líneas guía cuando un pin se ha separado de su sitio real
  puntos.forEach((p) => {
    if (Math.hypot(p.x - p.px, p.y - p.py) > 6) {
      anadir("line", { x1: p.px, y1: p.py, x2: p.x, y2: p.y, class: "mapa__guia" });
      anadir("circle", { cx: p.px, cy: p.py, r: 3.5, class: "mapa__sitio" });
    }
  });

  // Rosa de los vientos y escala
  const brujula = anadir("g", { class: "mapa__brujula", transform: `translate(${ancho - 30} 34)` });
  anadir("path", { d: "M0 -16 L6 4 L0 0 L-6 4 Z" }, brujula);
  anadir("text", { y: 18, "text-anchor": "middle" }, brujula).textContent = "N";

  const metros = elegirEscala(pxPorMetro, ancho);
  const largo = metros * pxPorMetro;
  const escalaG = anadir("g", { class: "mapa__escala", transform: `translate(16 ${alto - 18})` });
  anadir("path", { d: `M0 -5 V0 H${largo} V-5` }, escalaG);
  anadir("text", { x: largo + 6, y: 1 }, escalaG).textContent = metros >= 1000 ? `${metros / 1000} km` : `${metros} m`;

  // --- Pines (botones HTML encima del SVG) ---
  lienzo.replaceChildren(svg);
  lienzo.style.height = `${alto}px`;
  puntos.forEach((p, i) => {
    const l = lugar(p.id);
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = `pin${visitada(p.id) ? " pin--visitado" : ""}`;
    pin.style.left = `${p.x}px`;
    pin.style.top = `${p.y}px`;
    pin.dataset.abrir = i;
    pin.setAttribute("aria-label", `Parada ${i + 1}: ${l.nombre}${visitada(p.id) ? ", visitada" : ""}`);
    pin.innerHTML = `<span class="pin__numero" aria-hidden="true">${i + 1}</span>
      <span class="pin__nombre${p.x > ancho * 0.6 ? " pin__nombre--izquierda" : ""}" aria-hidden="true">${l.nombre}</span>
      ${l.lejos ? `<span class="pin__lejos" aria-hidden="true">a ${l.lejos}</span>` : ""}`;
    lienzo.appendChild(pin);
  });
}

lienzoClic();
function lienzoClic() {
  $("[data-mapa]").addEventListener("click", (evento) => {
    const pin = evento.target.closest("[data-abrir]");
    if (pin) abrirFicha(Number(pin.dataset.abrir));
  });
}

/** Aleja los pines que se tocan (relajación simple) y los mantiene dentro. */
function separarPines(puntos, distancia, ancho, alto, borde) {
  for (let vuelta = 0; vuelta < 80; vuelta++) {
    let movido = false;
    for (let i = 0; i < puntos.length; i++) {
      for (let j = i + 1; j < puntos.length; j++) {
        const a = puntos[i];
        const b = puntos[j];
        let vx = b.x - a.x;
        let vy = b.y - a.y;
        let d = Math.hypot(vx, vy);
        if (d >= distancia) continue;
        if (d < 0.01) { vx = 1; vy = 0.5; d = Math.hypot(vx, vy); }
        const empuje = (distancia - d) / 2;
        a.x -= (vx / d) * empuje; a.y -= (vy / d) * empuje;
        b.x += (vx / d) * empuje; b.y += (vy / d) * empuje;
        movido = true;
      }
    }
    puntos.forEach((p) => {
      p.x = Math.min(Math.max(p.x, borde), ancho - borde);
      p.y = Math.min(Math.max(p.y, borde), alto - borde);
    });
    if (!movido) break;
  }
}

/** Curva suave (Catmull-Rom → Bézier) que pasa por todos los puntos. */
function curva(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((n) => n.toFixed(1))} ${c2.map((n) => n.toFixed(1))} ${p2.map((n) => n.toFixed(1))}`;
  }
  return d;
}

/** Elige una longitud redonda para la barra de escala (≈ 1/5 del ancho). */
function elegirEscala(pxPorMetro, ancho) {
  const objetivo = (ancho / 5) / pxPorMetro;
  return [50, 100, 200, 250, 500, 1000, 2000, 5000].reduce((mejor, m) =>
    Math.abs(m - objetivo) < Math.abs(mejor - objetivo) ? m : mejor);
}

/* 5. Ficha de parada -------------------------------------------------------- */
const ficha = $("[data-ficha]");
let temporizadorNota;

function iniciarFicha() {
  $("[data-ficha-anterior]").addEventListener("click", () => mostrarParada(actual - 1));
  $("[data-ficha-siguiente]").addEventListener("click", () => mostrarParada(actual + 1));

  $("[data-nota]").addEventListener("input", (evento) => {
    clearTimeout(temporizadorNota);
    $("[data-nota-estado]").textContent = "";
    temporizadorNota = setTimeout(() => guardarNota(evento.target.value), 500);
  });

  $("[data-visitada]").addEventListener("change", (evento) => {
    marcarVisitada(orden[actual], evento.target.checked);
  });

  $("[data-foto-input]").addEventListener("change", async (evento) => {
    const archivo = evento.target.files[0];
    evento.target.value = "";
    if (archivo) await anadirFoto(orden[actual], archivo);
  });

  $("[data-foto-quitar]").addEventListener("click", () => quitarFoto(orden[actual]));

  // Cerrar tocando fuera de la ficha
  ficha.addEventListener("click", (evento) => {
    if (evento.target === ficha) ficha.close();
  });

  // Al cerrar: guarda la nota pendiente, refresca la lista y devuelve el foco
  ficha.addEventListener("close", () => {
    if (temporizadorNota) {
      clearTimeout(temporizadorNota);
      guardarNota($("[data-nota]").value);
    }
    document.body.classList.remove("sin-scroll");
    const id = orden[actual];
    pintarLista();
    pintarMapa();
    $(`.parada[data-id="${id}"] .parada__abrir`)?.focus();
  });
}

function abrirFicha(indice) {
  mostrarParada(indice);
  if (!ficha.open) {
    ficha.showModal();
    document.body.classList.add("sin-scroll");
  }
}

function mostrarParada(indice) {
  if (indice < 0 || indice >= orden.length) return;
  if (temporizadorNota) {
    clearTimeout(temporizadorNota);
    guardarNota($("[data-nota]").value);
  }
  actual = indice;
  const id = orden[indice];
  const l = lugar(id);

  $("[data-ficha-numero]").textContent = `Parada ${indice + 1} de ${orden.length}`;
  $("[data-ficha-titulo]").textContent = l.nombre;
  $("[data-ficha-barrio]").textContent = l.barrio;
  $("[data-ficha-tiempo]").textContent = l.lejos ? `${l.tiempo} · a ${l.lejos}` : l.tiempo;
  $("[data-ficha-texto]").textContent = l.texto;
  $("[data-ficha-consejo]").textContent = l.consejo;

  const img = imagenLugar(id);
  $("[data-ficha-imagen]").dataset.color = ruta.color;
  $("[data-ficha-imagen]").innerHTML = img
    ? `<img src="${img}" alt="Ilustración de ${l.nombre}" width="640" height="640">`
    : `<span class="ficha__inicial" aria-hidden="true">${indice + 1}</span>`;

  $("[data-nota]").value = estado.notas[id] ?? "";
  $("[data-nota-estado]").textContent = "";
  $("[data-visitada]").checked = visitada(id);
  pintarFoto(id);

  $("[data-ficha-anterior]").disabled = indice === 0;
  $("[data-ficha-siguiente]").disabled = indice === orden.length - 1;
  $(".ficha__cuerpo").scrollTop = 0;
  ficha.scrollTop = 0;
}

function pintarFoto(id) {
  const imagen = $("[data-foto-img]");
  const url = urlsFoto.get(id);
  imagen.hidden = !url;
  if (url) {
    imagen.src = url;
    imagen.alt = `Mi foto en ${lugar(id).nombre}`;
  } else {
    imagen.removeAttribute("src");
  }
  $("[data-foto]").classList.toggle("tiene-foto", Boolean(url));
  $("[data-foto-texto]").textContent = url ? "Cambiar foto" : "Añadir una foto";
  $("[data-foto-quitar]").hidden = !url;
}

async function anadirFoto(id, archivo) {
  const aviso = $("[data-nota-estado]");
  aviso.textContent = "Guardando foto…";
  try {
    const blob = await reducirImagen(archivo);
    await guardarFoto(id, blob);
    if (urlsFoto.has(id)) URL.revokeObjectURL(urlsFoto.get(id));
    urlsFoto.set(id, URL.createObjectURL(blob));
    conFoto.add(id);
    // Una foto en el sitio significa que se ha visitado
    if (!visitada(id)) {
      marcarVisitada(id, true);
      $("[data-visitada]").checked = true;
      aviso.textContent = "Foto guardada. Parada marcada como visitada.";
    } else {
      aviso.textContent = "Foto guardada.";
    }
    if (orden[actual] === id) pintarFoto(id);
    pintarContadores();
  } catch {
    aviso.textContent = "No se ha podido guardar la foto en este navegador.";
  }
}

async function quitarFoto(id) {
  try {
    await borrarFoto(id);
  } catch { /* si falla, al menos se quita de la vista */ }
  if (urlsFoto.has(id)) URL.revokeObjectURL(urlsFoto.get(id));
  urlsFoto.delete(id);
  conFoto.delete(id);
  pintarFoto(id);
  pintarContadores();
  $("[data-nota-estado]").textContent = "Foto quitada.";
  $("[data-foto-input]").focus();
}

function guardarNota(texto) {
  temporizadorNota = null;
  const id = orden[actual];
  if (texto.trim()) estado.notas[id] = texto;
  else delete estado.notas[id];
  const ok = guardarEstado(estado);
  $("[data-nota-estado]").textContent = ok ? "Nota guardada." : "No se ha podido guardar en este navegador.";
  pintarContadores();
}

function marcarVisitada(id, valor) {
  estado.visitadas = estado.visitadas.filter((v) => v !== id);
  if (valor) estado.visitadas.push(id);
  guardarEstado(estado);
  pintarContadores();
}

iniciar();
