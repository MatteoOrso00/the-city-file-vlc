/* ==========================================================================
   The City FILE.VLC — Mi libro
   Monta las hojas del libro con los lugares marcados como visitados, sus
   fotos y sus notas. El PDF lo genera el navegador al imprimir.
   libro.html            → todas las rutas
   libro.html?ruta=<id>  → solo esa ruta
   ========================================================================== */

import { leerEstado, guardarEstado, leerFoto, fechaFoto, lugaresConFoto } from "./recuerdos.js?v=67";

const $ = (selector) => document.querySelector(selector);
const estado = leerEstado();
estado.libro = { titulo: "", autor: "", ...estado.libro };

let datos;
let rutas;            // rutas que entran en este libro
let conFoto = new Set();

/** Crea un elemento con clase y texto (el texto del usuario nunca es HTML). */
function el(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto) nodo.textContent = texto;
  return nodo;
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const nota = (id) => estado.notas[id]?.trim() ?? "";
const formatoFecha = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" });

/** Lugares de las rutas elegidas, sin repetir los que comparten varias. */
function paradas() {
  const vistos = new Set();
  return rutas.flatMap((ruta) => ruta.paradas.map((id, i) => ({ id, ruta, numero: i + 1 })))
    .filter(({ id }) => datos.lugares[id] && !vistos.has(id) && vistos.add(id));
}

/** Foto de la guía para las paradas sin foto propia. */
function fotoGuia(lugar) {
  return lugar.fotos?.[0] ?? (lugar.img ? `img/monumentos/${lugar.img}.webp` : null);
}

/** Pegatina con la ilustración del monumento (decorativa). */
function pegatina(lugar, clase) {
  const img = el("img", `hoja__pegatina ${clase}`);
  img.src = `img/monumentos/${lugar.img}.webp`;
  img.alt = "";
  return img;
}

function hojaPortada(entradas, fotoPortada) {
  const hoja = el("article", "hoja hoja--portada");
  hoja.append(
    el("p", "hoja__marca", "The City FILE.VLC"),
    el("h2", "hoja__titulo-portada"),
    el("p", "hoja__autor"),
  );
  if (fotoPortada) {
    const img = el("img", "hoja__foto-portada");
    img.src = fotoPortada;
    img.alt = "";
    hoja.append(img);
  }
  const sello = el("p", "hoja__matasellos");
  sello.append(el("span", "", "Valencia"), el("strong", "", "VLC"), el("span", "", String(new Date().getFullYear())));
  hoja.append(sello);
  const de = rutas.length === 1 ? rutas[0].titulo : "Valencia";
  hoja.append(el("p", "hoja__datos", `${de} · ${plural(entradas.length, "lugar", "lugares")} · ${new Date().getFullYear()}`));
  return hoja;
}

async function hojaLugar({ id, ruta, numero }, pagina) {
  const lugar = datos.lugares[id];
  const hoja = el("article", "hoja hoja--lugar");
  hoja.append(
    el("p", "hoja__ruta", `${ruta.titulo} · Parada ${numero}`),
    el("h2", lugar.nombre.length > 18 ? "hoja__lugar hoja__lugar--largo" : "hoja__lugar", lugar.nombre),
  );

  const propia = conFoto.has(id) ? await leerFoto(id).catch(() => null) : null;
  const src = propia ? URL.createObjectURL(propia) : fotoGuia(lugar);
  const fecha = propia ? await fechaFoto(id).catch(() => null) : null;
  hoja.append(el("p", "hoja__barrio", [lugar.barrio, fecha && formatoFecha.format(fecha)].filter(Boolean).join(" · ")));

  if (src) {
    const marco = el("figure", "hoja__foto");
    const img = el("img");
    img.src = src;
    img.alt = propia ? `Tu foto en ${lugar.nombre}` : lugar.nombre;
    marco.append(img);
    if (!propia) marco.append(el("figcaption", "", "Foto de la guía"));
    hoja.append(marco);
  }

  // Los renglones se dibujan siempre: sin nota queda sitio para escribir a mano
  const texto = nota(id);
  if (texto.length > 160 || texto.split("\n").length > 3) hoja.classList.add("hoja--mucha-nota");
  hoja.append(el("p", "hoja__nota nota-mano", texto));
  if (lugar.img) hoja.append(pegatina(lugar, "hoja__pegatina--lugar"));

  hoja.append(el("span", "hoja__sello", "Visitado"), el("p", "hoja__pagina", String(pagina)));
  return { hoja, src: propia ? src : null };
}

function hojaFinal(entradas) {
  const hoja = el("article", "hoja hoja--final");
  const lista = el("ol", "hoja__indice");
  // Caben 18 nombres en la hoja
  entradas.slice(0, 18).forEach(({ id }) => lista.append(el("li", "", datos.lugares[id].nombre)));
  hoja.append(el("h2", "hoja__lugar", "Lo que vivimos"), lista);
  if (entradas.length > 18) hoja.append(el("p", "hoja__barrio", `… y ${entradas.length - 18} más`));
  // Con pocos lugares queda hueco para sus ilustraciones
  const dibujos = entradas.map(({ id }) => datos.lugares[id]).filter((l) => l.img).slice(0, 3);
  if (entradas.length <= 8) dibujos.forEach((l, i) => hoja.append(pegatina(l, `hoja__pegatina--final-${i + 1}`)));
  hoja.append(el("p", "hoja__despedida nota-mano", "No solo visites Valencia. Vívela."));
  return hoja;
}

function pintarPortada() {
  const titulo = estado.libro.titulo.trim() || "Mi Valencia";
  const h = $(".hoja__titulo-portada");
  if (!h) return;
  h.textContent = titulo;
  $(".hoja__autor").textContent = estado.libro.autor.trim();
  document.title = `${titulo} — The City FILE.VLC`; // nombre propuesto para el PDF
}

async function pintar() {
  const todas = paradas();
  const entradas = todas.filter(({ id }) => estado.visitadas.includes(id));
  const sinMarcar = todas.filter(({ id }) => !estado.visitadas.includes(id) && (conFoto.has(id) || nota(id)));

  const aviso = $("[data-aviso]");
  aviso.hidden = sinMarcar.length === 0;
  if (sinMarcar.length) {
    $("[data-aviso-texto]").textContent =
      `Tienes foto o nota en ${plural(sinMarcar.length, "lugar", "lugares")} sin marcar como visitado: ${sinMarcar.map(({ id }) => datos.lugares[id].nombre).join(", ")}.`;
    $("[data-aviso-incluir]").onclick = () => {
      estado.visitadas.push(...sinMarcar.map(({ id }) => id));
      guardarEstado(estado);
      pintar();
    };
  }

  const hojas = $("[data-hojas]");
  $("[data-vacio]").hidden = entradas.length > 0;
  $("[data-ajustes]").hidden = entradas.length === 0;
  $("[data-visor]").hidden = entradas.length === 0;
  if (!entradas.length) {
    paginas = [];
    hojas.replaceChildren();
    $("[data-resumen]").textContent = "Solo entran los lugares que de verdad has visitado.";
    return;
  }

  const lugares = await Promise.all(entradas.map((entrada, i) => hojaLugar(entrada, i + 2)));
  const fotoPortada = lugares.find((l) => l.src)?.src ?? fotoGuia(datos.lugares[entradas[0].id]);
  paginas = [hojaPortada(entradas, fotoPortada), ...lugares.map((l) => l.hoja), hojaFinal(entradas)];
  pagina = 0;
  montarVisor();
  pintarPortada();

  const fotos = entradas.filter(({ id }) => conFoto.has(id)).length;
  const notas = entradas.filter(({ id }) => nota(id)).length;
  $("[data-resumen]").textContent =
    `${plural(entradas.length, "lugar visitado", "lugares visitados")}, ${plural(fotos, "foto tuya", "fotos tuyas")} y ${plural(notas, "nota", "notas")}.`;
}

/* Visor: cada folio es una hoja de papel; en doble página tiene dos caras */
const doble = window.matchMedia("(min-width: 900px)");
let paginas = [];     // hojas en orden de lectura
let folios = [];
let pasados = 0;      // folios ya girados
let pagina = 0;       // primera página a la vista (para no perderse al girar el móvil)
let reposo;

function montarVisor() {
  if (!paginas.length) return;
  const porFolio = doble.matches ? 2 : 1;
  const vista = [...paginas];
  // En doble página el total debe ser par para acabar en la contraportada
  if (porFolio === 2 && vista.length % 2) {
    const relleno = el("article", "hoja hoja--relleno");
    relleno.append(el("p", "hoja__despedida nota-mano", "Continuará…"));
    vista.splice(-1, 0, relleno);
  }
  folios = [];
  for (let i = 0; i < vista.length; i += porFolio) {
    const folio = el("div", "folio");
    vista.slice(i, i + porFolio).forEach((hoja, cara) => {
      hoja.classList.toggle("hoja--dorso", cara === 1);
      folio.append(hoja);
    });
    folios.push(folio);
  }
  const libro = $("[data-hojas]");
  libro.classList.toggle("hojas--doble", porFolio === 2);
  libro.replaceChildren(...folios);
  pasados = porFolio === 2 ? Math.ceil(pagina / 2) : Math.min(pagina, folios.length - 1);
  actualizarVisor();
}

const maximo = () => (doble.matches ? folios.length : folios.length - 1);

/** Las caras que se ven con los folios girados actuales. */
function aLaVista() {
  const derecha = folios[pasados]?.children[0];
  if (!doble.matches) return [derecha];
  return [folios[pasados - 1]?.children[1], derecha].filter(Boolean);
}

function actualizarVisor(girando) {
  clearTimeout(reposo);
  folios.forEach((folio, i) => {
    folio.classList.toggle("folio--pasado", i < pasados);
    // El folio que se está girando va siempre por encima
    folio.style.zIndex = folio === girando ? folios.length + 1 : i < pasados ? i : folios.length - i;
  });
  const visibles = aLaVista();
  const caras = folios.flatMap((folio) => [...folio.children]);
  caras.forEach((cara) => {
    cara.inert = !visibles.includes(cara);
    cara.classList.remove("hoja--oculta");
  });
  // Al terminar el giro se ocultan las demás (Safari puede transparentarlas)
  reposo = setTimeout(() => {
    caras.forEach((cara) => cara.classList.toggle("hoja--oculta", !visibles.includes(cara)));
  }, girando ? 720 : 0);

  const libro = $("[data-hojas]");
  libro.classList.toggle("hojas--cerrado", pasados === 0);
  libro.classList.toggle("hojas--fin", pasados === folios.length);

  pagina = caras.indexOf(visibles[0]);
  const numeros = visibles.map((cara) => caras.indexOf(cara) + 1);
  $("[data-posicion]").textContent =
    `${numeros.length > 1 ? "Páginas " + numeros.join("–") : "Página " + numeros[0]} de ${caras.length}`;
  $('[data-pasar="-1"]').disabled = pasados === 0;
  $('[data-pasar="1"]').disabled = pasados === maximo();
}

function pasar(sentido) {
  const destino = pasados + sentido;
  if (destino < 0 || destino > maximo()) return;
  const girando = folios[sentido > 0 ? pasados : destino];
  pasados = destino;
  actualizarVisor(girando);
}

function prepararVisor() {
  document.querySelectorAll("[data-pasar]").forEach((boton) =>
    boton.addEventListener("click", () => pasar(Number(boton.dataset.pasar))));

  document.addEventListener("keydown", (evento) => {
    if (evento.target.matches("input, textarea") || $("[data-visor]").hidden) return;
    if (evento.key === "ArrowRight") pasar(1);
    if (evento.key === "ArrowLeft") pasar(-1);
  });

  // Deslizar o tocar: la mitad derecha avanza, la izquierda retrocede
  const libro = $("[data-hojas]");
  let inicio = null;
  libro.addEventListener("pointerdown", (evento) => { inicio = evento.clientX; });
  libro.addEventListener("pointercancel", () => { inicio = null; });
  libro.addEventListener("pointerup", (evento) => {
    if (inicio === null) return;
    const recorrido = evento.clientX - inicio;
    inicio = null;
    if (Math.abs(recorrido) > 40) return pasar(recorrido < 0 ? 1 : -1);
    const caja = evento.target.closest(".hoja")?.getBoundingClientRect();
    if (!caja) return;
    const enDerecha = doble.matches
      ? !evento.target.closest(".hoja--dorso")
      : evento.clientX > caja.left + caja.width / 3;
    pasar(enDerecha ? 1 : -1);
  });

  doble.addEventListener("change", montarVisor);
}

function prepararAjustes() {
  const formulario = $("[data-ajustes]");
  formulario.titulo.value = estado.libro.titulo;
  formulario.autor.value = estado.libro.autor;
  formulario.addEventListener("submit", (evento) => evento.preventDefault());
  formulario.addEventListener("input", () => {
    estado.libro = { titulo: formulario.titulo.value, autor: formulario.autor.value };
    guardarEstado(estado);
    pintarPortada();
  });
  $("[data-imprimir]").addEventListener("click", async () => {
    // Espera a las imágenes para que no salgan huecos en el PDF
    await Promise.all([...document.querySelectorAll(".hoja img")].map((img) => img.decode().catch(() => {})));
    window.print();
  });
}

async function iniciar() {
  try {
    datos = await (await fetch("data/rutas.json")).json();
  } catch {
    $("[data-resumen]").textContent = "No se ha podido cargar el libro. Recarga la página.";
    return;
  }
  const pedida = datos.rutas.find((r) => r.id === new URLSearchParams(location.search).get("ruta"));
  rutas = pedida ? [pedida] : datos.rutas;
  $("[data-filtro]").hidden = !pedida;
  conFoto = await lugaresConFoto();
  prepararAjustes();
  prepararVisor();
  await pintar();
}

iniciar();
