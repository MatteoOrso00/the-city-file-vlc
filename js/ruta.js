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
} from "./recuerdos.js?v=67";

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
    const respuesta = await fetch("data/rutas.json", { cache: "no-cache" });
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
  pintarModo();
  pintarOtras();
  pintarLista();
  pintarMapa();
  pintarContadores();
  iniciarFicha();
  if (ruta.zonas) iniciarZonas();
  iniciarPortadas();

  // Redibuja el mapa al cambiar el ancho (girar el móvil, redimensionar)
  // (y la altura, cuando el mapa rellena la altura de la pantalla)
  const lienzoMapa = $("[data-mapa]");
  let previo = [lienzoMapa.clientWidth, lienzoMapa.clientHeight];
  new ResizeObserver(() => {
    const ahora = [lienzoMapa.clientWidth, lienzoMapa.clientHeight];
    const llena = $(".ruta-cuerpo__rejilla").classList.contains("ruta-cuerpo__rejilla--llena");
    if (Math.abs(ahora[0] - previo[0]) > 2 || (llena && Math.abs(ahora[1] - previo[1]) > 2)) {
      previo = ahora;
      pintarMapa();
    }
  }).observe(lienzoMapa);
  // Al cruzar los 1024 px cambia el modo (relleno o natural)
  matchMedia("(min-width: 1024px)").addEventListener("change", () => pintarMapa());
}

/* Portada de la ficha: cada 3 s pasa a la foto siguiente (fundido).
   Con «reducir movimiento» se queda la primera; con la ficha cerrada o la
   pestaña en segundo plano, no hace nada. */
function iniciarPortadas() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  setInterval(() => {
    if (document.hidden || !$("[data-ficha]")?.open) return;
    document.querySelectorAll(".ficha__portada").forEach((caja) => {
      const fotos = caja.querySelectorAll(".ficha__foto");
      if (fotos.length < 2) return;
      const actual = [...fotos].findIndex((f) => f.classList.contains("es-visible"));
      fotos[actual]?.classList.remove("es-visible");
      fotos[(actual + 1) % fotos.length].classList.add("es-visible");
    });
  }, 3000);
}

/** El orden guardado solo vale si contiene exactamente las paradas de la ruta. */
function ordenGuardado() {
  if (ruta.fija) return [...ruta.paradas]; // itinerario fijo: no se reordena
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

/** Itinerario fijo: otro título y otra ayuda, sin asas para arrastrar. */
function pintarModo() {
  if (!ruta.fija) return;
  $(".escaleta").classList.add("escaleta--fija");
  $("[data-escaleta-titulo]").textContent = "Tu itinerario";
  $("[data-escaleta-ayuda]").textContent =
    "Síguelo en este orden: entre parada y parada te decimos cómo llegar. Toca una parada para leer la guía y guardar tu foto y tu nota.";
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

/** Fotos de portada de una parada: primero la del usuario, luego las del lugar (máx. 3). */
function fotosPortada(id) {
  const fotos = [...(lugar(id).fotos ?? [])];
  if (urlsFoto.has(id)) fotos.unshift(urlsFoto.get(id));
  return fotos.slice(0, 3);
}

/** Una parada de la lista (tarjeta con número, miniatura y marcas). */
function filaParada(id, i) {
  const l = lugar(id);
  const hecha = visitada(id);
  return `
      <li class="parada${hecha ? " parada--visitada" : ""}" data-id="${id}">
        <span class="parada__numero" aria-hidden="true">${i + 1}</span>
        <button class="parada__abrir" type="button" data-abrir="${i}">
          <span class="parada__imagen">${miniatura(id)}</span>
          <span class="parada__texto">
            <span class="parada__nombre"><span class="sr-only">Parada ${i + 1}: </span>${l.nombre}</span>
            <span class="parada__meta">${l.barrio} · ${l.tiempo}${l.lejos ? ` · a ${l.lejos}` : ""}${l.entrada ? ` · ${l.entrada}` : ""}</span>
            <span class="parada__marcas">
              ${hecha ? '<span class="marca marca--visitada">✓ Visitada</span>' : ""}
              ${conFoto.has(id) ? '<span class="marca">Foto</span>' : ""}
              ${tieneNota(id) ? '<span class="marca">Nota</span>' : ""}
            </span>
          </span>
        </button>
        ${ruta.fija ? "" : `<button class="parada__asa" type="button" data-asa aria-label="Mover ${l.nombre}" aria-describedby="ayuda-mover">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>
        </button>`}
      </li>`;
}

function pintarLista() {
  if (ruta.zonas) return pintarZonas();
  const lista = $("[data-paradas]");
  lista.innerHTML = orden.map((id, i) =>
    filaParada(id, i) + (ruta.fija && i < orden.length - 1 ? pintarTramo(i) : "")).join("");
  $("[data-restablecer]").hidden = orden.join() === ruta.paradas.join();
}

/* Itinerario por zonas ------------------------------------------------------
   Las paradas se agrupan por momentos del día (Mañana, Mediodía…). Una
   pestaña por zona; cada panel lleva sus paradas y, antes de cada una, el
   tramo para llegar desde la anterior. En el mapa se resaltan sus pines. */
let zonaActiva = 0;

const ICONOS_ZONA = {
  temprano: '<path d="M4 9h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h1.5a2 2 0 0 1 0 4H16M8 3v3M12 3v3"/>',
  manana: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  mediodia: '<path d="M2.5 9.5c2.4-2 4.7-2 7 0s4.7 2 7 0 4.4-2 5 0M2.5 15c2.4-2 4.7-2 7 0s4.7 2 7 0 4.4-2 5 0"/>',
  atardecer: '<path d="M6.5 15.5a5.5 5.5 0 0 1 11 0M2.5 15.5h19M5 19.5h14M12 4.5v2.5M5.6 8l1.6 1.6M18.4 8l-1.6 1.6"/>',
  noche: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  // Sol alto, para el mediodía de las rutas sin mar
  sol: '<circle cx="12" cy="10" r="4.2"/><path d="M12 2.5v1.8M4.5 10H2.7M21.3 10h-1.8M6.7 4.7l1.2 1.2M17.3 4.7l-1.2 1.2M3 20h18M7 17h10"/>',
  // Ruta gastronómica: comida (cubiertos), merienda (cucurucho), cena (copa de vino)
  comida: '<path d="M7 3v7a2 2 0 0 0 2 2v9M5 3v5M9 3v5M17 3c-2 0-3 2-3 6s1 5 3 5v7"/>',
  merienda: '<path d="M7.5 11h9L12 21.5zM7.5 11a4.5 4.5 0 0 1 9 0"/>',
  cena: '<path d="M7.5 3h9c0 5-1.5 8.5-4.5 8.5S7.5 8 7.5 3zM12 11.5V21M8.5 21h7M8 7h8"/>',
};

/** Índice de la zona a la que pertenece la parada i. */
function zonaDe(i) {
  let fin = 0;
  for (let z = 0; z < ruta.zonas.length; z++) {
    fin += ruta.zonas[z].paradas;
    if (i < fin) return z;
  }
  return ruta.zonas.length - 1;
}

/** Zona de una pausa: la de la parada a la que lleva su tramo. */
function zonaDePausa(id) {
  const i = (ruta.tramos ?? []).findIndex((pasos) => pasos.some((paso) => paso.a === id));
  return i < 0 ? 0 : zonaDe(i + 1);
}

function pintarZonas() {
  const caja = $("[data-zonas]");
  caja.hidden = false;
  $(".escaleta").classList.add("escaleta--zonas");
  $("[data-escaleta-ayuda]").textContent = "Elige un momento del día. Toca una parada para leer la guía y guardar tu foto y tu nota.";
  $("[data-paradas]").hidden = true;
  $("[data-restablecer]").hidden = true;

  let inicio = 0;
  const pestanas = [];
  const paneles = [];
  ruta.zonas.forEach((zona, z) => {
    const indices = orden.slice(inicio, inicio + zona.paradas).map((_, k) => inicio + k);
    inicio += zona.paradas;
    const activa = z === zonaActiva;
    const desde = indices[0] + 1;
    const hasta = indices.at(-1) + 1;
    pestanas.push(`
      <button class="zonas__pestana" type="button" role="tab" id="pestana-${z}" data-zona="${z}"
        aria-selected="${activa}" aria-controls="panel-${z}" tabindex="${activa ? 0 : -1}">
        <span class="zonas__icono">${svgIcono(ICONOS_ZONA[zona.icono] ?? ICONOS_ZONA.manana)}</span>
        <span class="zonas__texto">
          <span class="zonas__momento">${zona.momento}</span>
          <span class="zonas__titulo">${zona.titulo}</span>
        </span>
      </button>`);
    paneles.push(`
      <div class="zonas__panel" role="tabpanel" id="panel-${z}" aria-labelledby="pestana-${z}" tabindex="0" ${activa ? "" : "hidden"}>
        <p class="zonas__resumen"><strong>${zona.titulo}</strong> · ${desde === hasta ? `parada ${desde}` : `paradas ${desde}–${hasta}`} de ${orden.length}</p>
        <ol class="escaleta__lista">
          ${indices.map((i) => (i > 0 ? pintarTramo(i - 1) : "") + filaParada(orden[i], i)).join("")}
          ${z === ruta.zonas.length - 1 && ruta.tramos?.[orden.length - 1] ? pintarTramo(orden.length - 1) : ""}
        </ol>
        ${z < ruta.zonas.length - 1 ? `<button class="zonas__siguiente" type="button" data-zona="${z + 1}">Siguiente: ${ruta.zonas[z + 1].momento} · ${ruta.zonas[z + 1].titulo} <span aria-hidden="true">→</span></button>` : ""}
      </div>`);
  });

  caja.innerHTML = `
    <div class="zonas__pestanas" role="tablist" aria-label="Momentos del día">${pestanas.join("")}</div>
    ${paneles.join("")}`;
}

/** Cambia de zona: pestaña, panel y pines del mapa. */
function cambiarZona(z, { foco = false } = {}) {
  if (!ruta.zonas || z < 0 || z >= ruta.zonas.length) return;
  zonaActiva = z;
  document.querySelectorAll(".zonas__pestana").forEach((b) => {
    const activa = Number(b.dataset.zona) === z;
    b.setAttribute("aria-selected", activa);
    b.tabIndex = activa ? 0 : -1;
    if (activa && foco) b.focus();
  });
  document.querySelectorAll(".zonas__panel").forEach((panel, k) => {
    panel.hidden = k !== z;
    if (k === z) panel.scrollTop = 0;
  });
  marcarZonaEnMapa();
}

/** En el mapa, atenúa los pines y pausas que no son de la zona activa. */
function marcarZonaEnMapa() {
  if (!ruta.zonas) return;
  document.querySelectorAll("[data-mapa] .pin").forEach((pin) => {
    pin.classList.toggle("pin--fuera", zonaDe(Number(pin.dataset.abrir)) !== zonaActiva);
  });
  document.querySelectorAll("[data-mapa] .pin-pausa").forEach((marca) => {
    marca.classList.toggle("pin--fuera", zonaDePausa(marca.dataset.pausa) !== zonaActiva);
  });
}

function iniciarZonas() {
  const caja = $("[data-zonas]");
  caja.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-zona]");
    if (boton) {
      const siguiente = boton.classList.contains("zonas__siguiente");
      cambiarZona(Number(boton.dataset.zona), { foco: siguiente });
      // En el móvil, vuelve al principio de la zona nueva
      if (siguiente && !matchMedia("(min-width: 1024px)").matches) caja.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    const abrir = evento.target.closest("[data-abrir]");
    if (abrir) abrirFicha(Number(abrir.dataset.abrir));
  });

  // Teclado en las pestañas: flechas izquierda/derecha
  caja.addEventListener("keydown", (evento) => {
    if (!evento.target.closest(".zonas__pestana")) return;
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    cambiarZona((zonaActiva + paso + ruta.zonas.length) % ruta.zonas.length, { foco: true });
  });

  // Deslizar el dedo de lado sobre el panel cambia de zona
  let toque = null;
  caja.addEventListener("touchstart", (evento) => {
    const t = evento.touches[0];
    toque = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  caja.addEventListener("touchend", (evento) => {
    if (!toque) return;
    const t = evento.changedTouches[0];
    const dx = t.clientX - toque.x;
    const dy = t.clientY - toque.y;
    toque = null;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 40) cambiarZona(zonaActiva + (dx < 0 ? 1 : -1));
  });
}

/* Tramos entre paradas (solo itinerario fijo) -------------------------------
   Cada tramo es una lista de pasos (a pie, bus…). Un paso puede terminar en
   una pausa (desayuno, comida) antes de seguir hacia la parada siguiente.
   «Cómo llegar ahora» abre Google Maps con el trayecto y, en transporte
   público, los horarios en directo. */
const MODOS = {
  pie: {
    nombre: "A pie",
    maps: "walking",
    icono: '<circle cx="13" cy="4.5" r="2"/><path d="M9.5 21l2.2-6.5 2.8 2.7V21M7 12.5l2.6-3.8 3.8.9 1.8 3.4 2.8 1M11.7 14.5l-1.6-5.4"/>',
  },
  bici: {
    nombre: "En bici",
    maps: "bicycling",
    icono: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5L9 9h6.5l3 7.5M9 9l3.5 7.5 3-7.5M8 6h3"/>',
  },
  taxi: {
    nombre: "En taxi",
    maps: "driving",
    icono: '<path d="M3 16v-4l2.5-5h13l2.5 5v4zM3 12h18M9.5 7l.5-3h4l.5 3M6 16v3M18 16v3"/>',
  },
  bus: {
    nombre: "Bus EMT",
    maps: "transit",
    icono: '<rect x="4.5" y="3" width="15" height="15" rx="3"/><path d="M4.5 11h15M8 18v3M16 18v3"/><circle cx="8.5" cy="14.5" r="0.6"/><circle cx="15.5" cy="14.5" r="0.6"/>',
  },
};
const ICONOS_PAUSA = {
  Desayuno: '<path d="M4 9h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h1.5a2 2 0 0 1 0 4H16M8 3v3M12 3v3"/>',
  Comida: '<path d="M7 3v7a2 2 0 0 0 2 2v9M5 3v5M9 3v5M17 3c-2 0-3 2-3 6s1 5 3 5v7"/>',
  Alternativa: '<path d="M4 7h11l5 5-5 5H4M9 9.5L12 12l-3 2.5"/>',
  // Copa de vermut
  Aperitivo: '<path d="M5 4h14l-7 8zM12 12v8M8 20.5h8M15.5 6.5l3-3.5"/>',
};
const svgIcono = (trazo) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazo}</svg>`;

/** Texto que Google Maps entiende para un lugar o una pausa. */
const destinoMaps = (sitio) => sitio.maps ?? `${sitio.nombre}, València`;

function enlaceMaps(desde, hasta, modo) {
  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("origin", destinoMaps(desde));
  url.searchParams.set("destination", destinoMaps(hasta));
  url.searchParams.set("travelmode", MODOS[modo].maps);
  return url.href;
}

function pintarTramo(i) {
  const pasos = ruta.tramos?.[i] ?? [];
  let desde = lugar(orden[i]);
  // Tras la última parada puede venir un tramo final (p. ej. el aperitivo)
  const hasta = orden[i + 1] ? lugar(orden[i + 1]) : null;
  const html = pasos.map((paso) => {
    const modo = MODOS[paso.modo] ?? MODOS.pie;
    const pausa = paso.a ? datos.pausas[paso.a] : null;
    const destino = pausa ?? hasta ?? desde;
    // A pie y muy cerca no hace falta mapa
    const conEnlace = paso.modo !== "pie" || paso.min >= 5;
    const enlace = conEnlace
      ? `<a class="tramo__ir" href="${enlaceMaps(desde, destino, paso.modo)}" target="_blank" rel="noopener">
          ${paso.modo === "pie" ? "Camino" : "Cómo llegar"}<span class="sr-only"> hasta ${destino.nombre} (se abre Google Maps)</span>
          <span aria-hidden="true">↗</span></a>`
      : "";
    desde = destino;
    // Una sola línea; la nota se despliega al tocarla
    const nota = [paso.nota, paso.modo === "bus" ? "Línea y próximo bus, en directo en Google Maps." : ""]
      .filter(Boolean).join(" ");
    const cabeza = `<span class="tramo__icono">${svgIcono(modo.icono)}</span>
        <span class="tramo__resumen"><strong>${modo.nombre} · ${paso.min} min</strong></span>`;
    return `
      <div class="tramo__paso tramo__paso--${paso.modo}">
        ${nota
          ? `<details class="tramo__detalle"><summary>${cabeza}<span class="tramo__mas" aria-hidden="true"></span></summary><p class="tramo__nota">${nota}</p></details>`
          : `<div class="tramo__detalle">${cabeza}</div>`}
        ${enlace}
      </div>
      ${pausa ? pintarPausa(pausa) : ""}`;
  }).join("");
  const etiqueta = hasta ? `Cómo llegar a ${hasta.nombre}` : "Para terminar el día";
  return `<li class="tramo" aria-label="${etiqueta}">${html}</li>`;
}

/** Pausa compacta: una línea (tipo · nombre) que se despliega con el detalle. */
function pintarPausa(p) {
  return `
    <details class="pausa pausa--${p.tipo.toLowerCase()}">
      <summary class="pausa__linea">
        <span class="pausa__icono">${svgIcono(ICONOS_PAUSA[p.tipo] ?? ICONOS_PAUSA.Comida)}</span>
        <span class="pausa__titulo"><span class="pausa__tipo">${p.tipo}</span> <span class="pausa__nombre">${p.nombre}</span></span>
        <span class="tramo__mas" aria-hidden="true"></span>
      </summary>
      <div class="pausa__cuerpo">
        ${p.fotos?.length ? `<div class="pausa__fotos">${p.fotos.map((src) => `<img src="${src}" alt="" width="120" height="120" loading="lazy">`).join("")}</div>` : ""}
        <p class="pausa__direccion">${p.direccion}</p>
        <p class="pausa__texto">${p.texto}</p>
        ${p.horario ? `<p class="pausa__horario">${p.horario}</p>` : ""}
        ${p.enlace ? `<a class="boton boton--principal boton--compacto pausa__enlace" href="${p.enlace.url}" target="_blank" rel="noopener">${p.enlace.texto}<span class="sr-only"> en ${p.nombre} (web del restaurante)</span> <span aria-hidden="true">↗</span></a>` : ""}
      </div>
    </details>`;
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
  if (ruta?.fija || evento.button !== 0 || arrastre) return;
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
  if (ruta.mapa) {
    pintarMapaImagen();
    marcarZonaEnMapa();
    return;
  }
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
  // Las paradas con ilustración llevan su monumento como «pegatina» (más grande)
  const dibujo = ancho < 600 ? 50 : 66;
  const puntos = orden.map((id) => {
    const l = lugar(id);
    let [x, y] = proyectar([l.lat, l.lng]);
    if (l.lejos) {
      x = Math.min(Math.max(x, margen), ancho - margen);
      y = Math.min(Math.max(y, margen), alto - margen);
    }
    const img = imagenLugar(id)?.replace(".webp", "-pin.webp") ?? null;
    return { id, x, y, px: x, py: y, img, r: img ? dibujo / 2 + 2 : 20 };
  });
  // Pausas (desayuno, comida): se separan junto a los pines para no taparlos
  const pausas = (ruta.tramos ?? []).flat().filter((paso) => paso.a).map((paso) => {
    const p = datos.pausas[paso.a];
    const [x, y] = proyectar([p.lat, p.lng]);
    return { pausa: p, x, y, px: x, py: y, r: 15 };
  });
  separarPines([...puntos, ...pausas], ancho, alto, margen * 0.6);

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
  // Playa: un trazo ancho de arena bajo la costa; el mar tapa la mitad
  anadir("path", { d: linea(costa), class: "mapa__playa", "stroke-width": Math.max(14, 160 * pxPorMetro) });
  anadir("path", { d: `${linea(mar)} Z`, class: "mapa__mar" });
  anadir("path", { d: linea(costa), class: "mapa__costa" });
  decorarCosta(costa, anadir, svg, ancho, alto);

  // Ciutat Vella: zona algo más oscura con borde discontinuo
  anadir("path", { d: `${linea(CIUTAT_VELLA.map(proyectar))} Z`, class: "mapa__centro" });

  // Turia: contorno negro + relleno verde, ancho real (~150 m) con mínimo
  const turia = linea(TURIA.map(proyectar));
  const anchoTuria = Math.max(16, 150 * pxPorMetro);
  anadir("path", { d: turia, class: "mapa__turia-borde", "stroke-width": anchoTuria + 5 });
  anadir("path", { d: turia, class: "mapa__turia", "stroke-width": anchoTuria });
  plantarArboles(TURIA.map(proyectar), anchoTuria, anadir, svg, ancho, alto);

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
    pin.className = `pin${p.img ? " pin--dibujo" : ""}${visitada(p.id) ? " pin--visitado" : ""}`;
    pin.style.setProperty("--dibujo", `${dibujo}px`);
    pin.style.left = `${p.x}px`;
    pin.style.top = `${p.y}px`;
    pin.dataset.abrir = i;
    pin.setAttribute("aria-label", `Parada ${i + 1}: ${l.nombre}${visitada(p.id) ? ", visitada" : ""}`);
    pin.innerHTML = `${p.img ? `<span class="pin__dibujo" aria-hidden="true"><img src="${p.img}" alt="" width="${dibujo}" height="${dibujo}"></span>` : ""}
      <span class="pin__numero" aria-hidden="true">${i + 1}</span>
      <span class="pin__nombre${p.x > ancho * 0.6 ? " pin__nombre--izquierda" : ""}" aria-hidden="true">${l.nombre}</span>
      ${l.lejos ? `<span class="pin__lejos" aria-hidden="true">a ${l.lejos}</span>` : ""}`;
    lienzo.appendChild(pin);
  });

  // Pausas del itinerario (desayuno, comida): marca pequeña, sin número
  pausas.forEach(({ pausa: p, x, y }) => {
    const marca = document.createElement("span");
    marca.className = "pin-pausa";
    marca.style.left = `${x}px`;
    marca.style.top = `${y}px`;
    marca.title = `${p.tipo}: ${p.nombre}`;
    marca.dataset.pausa = Object.keys(datos.pausas).find((k) => datos.pausas[k] === p);
    marca.innerHTML = svgIcono(ICONOS_PAUSA[p.tipo] ?? ICONOS_PAUSA.Comida);
    lienzo.appendChild(marca);
  });
  marcarZonaEnMapa();
}

/* Mapa ilustrado a mano (imagen) ------------------------------------------
   Si la ruta tiene "mapa", se usa su ilustración y los pines se colocan en
   porcentaje sobre la imagen (posiciones medidas a mano en data/rutas.json).
   En el móvil la imagen es más ancha que la pantalla y se desliza de lado. */
/**
 * Escritorio con zonas: el marco tiene la altura del itinerario y el dibujo
 * lo llena lo más posible. Para cada versión (horizontal y vertical) se
 * amplía como mucho un 12 % sobre «verlo entero», recortando solo un poco de
 * los bordes, y nunca deja un pin fuera. Gana la que llena más el marco; el
 * hueco que quede lo cubre una copia desenfocada del mismo dibujo.
 */
function encajarDibujo(w, h) {
  const versiones = [ruta.mapa]; // en escritorio, siempre la horizontal
  const margen = 30; // px libres alrededor de cada pin
  let mejor = null;
  versiones.forEach((v) => {
    const entero = Math.min(w / v.ancho, h / v.alto);
    const lleno = Math.max(w / v.ancho, h / v.alto);
    const puntos = [...Object.values(v.pines), ...Object.values(v.pausas ?? {})];
    // De más zoom a menos, la primera escala que deja todos los pines dentro
    for (let escala = Math.min(lleno, entero * 1.13); escala >= entero - 1e-6; escala -= entero * 0.02) {
      const dw = v.ancho * escala;
      const dh = v.alto * escala;
      const x0 = (w - dw) / 2;
      const y0 = (h - dh) / 2;
      const caben = puntos.every(([x, y]) => {
        const px = x0 + (x / 100) * dw;
        const py = y0 + (y / 100) * dh;
        return px >= margen && px <= w - margen && py >= margen && py <= h - margen;
      });
      if (!caben) continue;
      const llenado = (Math.min(dw, w) * Math.min(dh, h)) / (w * h);
      if (!mejor || llenado > mejor.llenado) mejor = { v, dw, dh, x0, y0, llenado };
      break;
    }
  });
  if (mejor) return mejor;
  const v = ruta.mapa;
  const escala = Math.min(w / v.ancho, h / v.alto);
  const dw = v.ancho * escala;
  const dh = v.alto * escala;
  return { v, dw, dh, x0: (w - dw) / 2, y0: (h - dh) / 2 };
}

function pintarMapaImagen() {
  const lienzo = $("[data-mapa]");
  const rejilla = $(".ruta-cuerpo__rejilla");
  // La ilustración va grande, a la izquierda del itinerario
  rejilla.classList.add("ruta-cuerpo__rejilla--mapa-grande");
  const llena = Boolean(ruta.zonas) && matchMedia("(min-width: 1024px)").matches;
  rejilla.classList.toggle("ruta-cuerpo__rejilla--llena", llena);
  lienzo.classList.add("mapa-ruta__lienzo--imagen");
  lienzo.style.height = "";

  let version;
  let encaje = null;
  if (llena) {
    encaje = encajarDibujo(lienzo.clientWidth, lienzo.clientHeight);
    version = encaje.v;
  } else {
    // En pantallas estrechas, la versión vertical (si existe) cabe entera sin deslizar
    const vertical = Boolean(ruta.mapa.movil) && lienzo.clientWidth < 600;
    version = vertical ? ruta.mapa.movil : ruta.mapa;
  }
  lienzo.classList.toggle("mapa-ruta__lienzo--vertical", !llena && version === ruta.mapa.movil);
  const { img, ancho, alto, pines, pausas = {} } = version;

  const marco = document.createElement("div");
  marco.className = "mapa-imagen";
  marco.style.aspectRatio = `${ancho} / ${alto}`;
  if (encaje) {
    Object.assign(marco.style, {
      width: `${encaje.dw}px`,
      height: `${encaje.dh}px`,
      left: `${encaje.x0}px`,
      top: `${encaje.y0}px`,
    });
  }
  marco.innerHTML = `<img class="mapa-imagen__dibujo" src="${img}" alt="" width="${ancho}" height="${alto}">`;

  orden.forEach((id, i) => {
    const [x, y] = pines[id] ?? [50, 50];
    const l = lugar(id);
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = `pin${visitada(id) ? " pin--visitado" : ""}`;
    pin.style.left = `${x}%`;
    pin.style.top = `${y}%`;
    pin.dataset.abrir = i;
    pin.setAttribute("aria-label", `Parada ${i + 1}: ${l.nombre}${visitada(id) ? ", visitada" : ""}`);
    pin.innerHTML = `<span class="pin__numero" aria-hidden="true">${i + 1}</span>
      <span class="pin__nombre${x > 60 ? " pin__nombre--izquierda" : ""}" aria-hidden="true">${l.nombre}</span>`;
    marco.appendChild(pin);
  });

  Object.entries(pausas).forEach(([id, [x, y]]) => {
    const p = datos.pausas[id];
    const marca = document.createElement("span");
    marca.className = "pin-pausa";
    marca.style.left = `${x}%`;
    marca.style.top = `${y}%`;
    marca.title = `${p.tipo}: ${p.nombre}`;
    marca.dataset.pausa = id;
    marca.innerHTML = svgIcono(ICONOS_PAUSA[p.tipo] ?? ICONOS_PAUSA.Comida);
    marco.appendChild(marca);
  });

  // Relleno del hueco: el mismo dibujo, ampliado y desenfocado, detrás
  if (encaje) {
    const fondo = document.createElement("img");
    fondo.className = "mapa-imagen__fondo";
    fondo.src = img;
    fondo.alt = "";
    lienzo.replaceChildren(fondo, marco);
  } else {
    lienzo.replaceChildren(marco);
  }
}

lienzoClic();
function lienzoClic() {
  $("[data-mapa]").addEventListener("click", (evento) => {
    const pin = evento.target.closest("[data-abrir]");
    if (!pin) return;
    if (ruta.zonas) cambiarZona(zonaDe(Number(pin.dataset.abrir)));
    abrirFicha(Number(pin.dataset.abrir));
  });
}

/* Decoración del mapa ---------------------------------------------------- */
/** Recorre una polilínea y devuelve puntos cada `paso` px con su dirección. */
function muestrear(pts, paso) {
  const salida = [];
  let resto = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    const largo = Math.hypot(x2 - x1, y2 - y1);
    if (!largo) continue;
    const ux = (x2 - x1) / largo;
    const uy = (y2 - y1) / largo;
    for (let t = paso - resto; t <= largo; t += paso) {
      salida.push({ x: x1 + ux * t, y: y1 + uy * t, ux, uy });
    }
    resto = (resto + largo) % paso;
  }
  return salida;
}

const dentro = (p, ancho, alto, m = 10) => p.x > -m && p.x < ancho + m && p.y > -m && p.y < alto + m;

/** Arbolitos redondos a los dos lados del Jardín del Turia. */
function plantarArboles(pts, anchoTuria, anadir, svg, ancho, alto) {
  const grupo = anadir("g", { class: "mapa__arboles" }, svg);
  const r = Math.max(3, Math.min(anchoTuria * 0.17, 5.5));
  muestrear(pts, r * 3.8).forEach((p, i) => {
    if (!dentro(p, ancho, alto)) return;
    const lado = i % 2 ? 1 : -1;
    const desvio = anchoTuria * 0.27 * lado;
    const cx = p.x - p.uy * desvio;
    const cy = p.y + p.ux * desvio;
    anadir("circle", { cx, cy: cy + r * 0.35, r, class: "mapa__arbol-sombra" }, grupo);
    anadir("circle", { cx, cy, r, class: i % 3 ? "mapa__arbol" : "mapa__arbol mapa__arbol--claro" }, grupo);
  });
}

/** Palmeras en el paseo marítimo y olas en el mar. */
function decorarCosta(costa, anadir, svg, ancho, alto) {
  const grupo = anadir("g", { class: "mapa__costa-deco" }, svg);
  muestrear(costa, 46).forEach((p, i) => {
    if (!dentro(p, ancho, alto, -12)) return;
    // Palmera: un poco hacia tierra (oeste de la costa)
    const x = p.x - 16;
    const y = p.y;
    const palmera = anadir("g", { class: "mapa__palmera", transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, grupo);
    anadir("path", { d: "M0 8 Q1 2 0 -4" }, palmera);
    anadir("path", { d: "M0 -4 Q-6 -7 -9 -3 M0 -4 Q6 -7 9 -3 M0 -4 Q-3 -10 -7 -10 M0 -4 Q3 -10 7 -10" }, palmera);
    // Ola: hacia el mar, alternando la distancia
    const ox = p.x + 26 + (i % 2) * 18;
    if (ox < ancho - 10) {
      anadir("path", { d: `M${ox - 8} ${y + 10} q4 -4 8 0 t8 0`, class: "mapa__ola" }, grupo);
    }
  });
}

/** Aleja los pines que se tocan (relajación simple) y los mantiene dentro. */
function separarPines(puntos, ancho, alto, borde) {
  for (let vuelta = 0; vuelta < 80; vuelta++) {
    let movido = false;
    for (let i = 0; i < puntos.length; i++) {
      for (let j = i + 1; j < puntos.length; j++) {
        const a = puntos[i];
        const b = puntos[j];
        let vx = b.x - a.x;
        let vy = b.y - a.y;
        let d = Math.hypot(vx, vy);
        const distancia = a.r + b.r + (a.img || b.img ? 12 : 4);
        if (d >= distancia) continue;
        if (d < 0.01) { vx = 1; vy = 0.5; d = Math.hypot(vx, vy); }
        const empuje = (distancia - d) / 2;
        a.x -= (vx / d) * empuje; a.y -= (vy / d) * empuje;
        b.x += (vx / d) * empuje; b.y += (vy / d) * empuje;
        movido = true;
      }
    }
    puntos.forEach((p) => {
      const b = Math.max(borde, p.r + 14);
      p.x = Math.min(Math.max(p.x, b), ancho - b);
      p.y = Math.min(Math.max(p.y, b), alto - b);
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
    if (ruta.zonas) zonaActiva = zonaDe(actual);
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
  const etiquetaEntrada = $("[data-ficha-entrada]");
  etiquetaEntrada.hidden = !l.entrada;
  etiquetaEntrada.textContent = l.entrada ? `Entrada: ${l.entrada}` : "";
  $("[data-ficha-texto]").textContent = l.texto;
  // Una ruta puede cambiar el consejo de un lugar que comparte con otra
  $("[data-ficha-consejo]").textContent = ruta.consejos?.[id] ?? l.consejo;
  const enlaceFicha = $("[data-ficha-enlace]");
  enlaceFicha.hidden = !l.enlace;
  if (l.enlace) {
    enlaceFicha.href = l.enlace.url;
    enlaceFicha.innerHTML = `${l.enlace.texto} <span class="sr-only">(web oficial de ${l.nombre})</span><span aria-hidden="true">↗</span>`;
  }

  const img = imagenLugar(id);
  const fotos = fotosPortada(id);
  const caja = $("[data-ficha-imagen]");
  caja.dataset.color = ruta.color;
  caja.classList.toggle("ficha__portada", fotos.length > 0);
  // Con fotos: portada que cambia cada 3 s y el número en una esquina
  caja.innerHTML = fotos.length
    ? `${fotos.map((src, k) =>
        `<img class="ficha__foto${k === 0 ? " es-visible" : ""}" src="${src}" alt="${k === 0 ? `Foto de ${l.nombre}` : ""}" decoding="async">`).join("")}
       <span class="ficha__inicial ficha__inicial--esquina" aria-hidden="true">${indice + 1}</span>`
    : img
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
