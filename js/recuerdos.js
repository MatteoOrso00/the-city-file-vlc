/* ==========================================================================
   The City FILE.VLC — Almacén de recuerdos (solo en este navegador)
   - localStorage: orden de las paradas por ruta, paradas visitadas y notas.
   - IndexedDB: fotos (pesan demasiado para localStorage).
   Todo va por ciudad ("vlc"), para poder añadir otras ediciones más adelante.
   Lo usan ruta.html y libro.html.
   ========================================================================== */

export const CIUDAD = "vlc";
const CLAVE = `cityfile:${CIUDAD}`;
const BD_NOMBRE = "cityfile";
const BD_ALMACEN = "fotos";

/* --- Estado ligero (localStorage) ---------------------------------------- */

function estadoVacio() {
  return { ordenes: {}, visitadas: [], notas: {} };
}

export function leerEstado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return { ...estadoVacio(), ...guardado };
  } catch {
    return estadoVacio();
  }
}

export function guardarEstado(estado) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
    return true;
  } catch {
    // Modo privado o almacenamiento lleno: la página sigue funcionando sin guardar
    return false;
  }
}

/* --- Fotos (IndexedDB) --------------------------------------------------- */

let bdPromesa = null;

function abrirBD() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("Sin IndexedDB"));
  if (!bdPromesa) {
    bdPromesa = new Promise((resolver, rechazar) => {
      const peticion = indexedDB.open(BD_NOMBRE, 1);
      peticion.onupgradeneeded = () => peticion.result.createObjectStore(BD_ALMACEN);
      peticion.onsuccess = () => resolver(peticion.result);
      peticion.onerror = () => rechazar(peticion.error);
    });
  }
  return bdPromesa;
}

async function transaccion(modo, accion) {
  const bd = await abrirBD();
  return new Promise((resolver, rechazar) => {
    const tx = bd.transaction(BD_ALMACEN, modo);
    const peticion = accion(tx.objectStore(BD_ALMACEN));
    tx.oncomplete = () => resolver(peticion?.result);
    tx.onerror = () => rechazar(tx.error);
  });
}

const claveFoto = (lugarId) => `${CIUDAD}/${lugarId}`;

export function guardarFoto(lugarId, blob) {
  return transaccion("readwrite", (almacen) =>
    almacen.put({ blob, fecha: Date.now() }, claveFoto(lugarId))
  );
}

export async function leerFoto(lugarId) {
  const registro = await transaccion("readonly", (almacen) => almacen.get(claveFoto(lugarId)));
  return registro?.blob ?? null;
}

/** Fecha en la que se guardó la foto (o null). */
export async function fechaFoto(lugarId) {
  const registro = await transaccion("readonly", (almacen) => almacen.get(claveFoto(lugarId)));
  return registro?.fecha ? new Date(registro.fecha) : null;
}

export function borrarFoto(lugarId) {
  return transaccion("readwrite", (almacen) => almacen.delete(claveFoto(lugarId)));
}

/** Devuelve un Set con los ids de los lugares que tienen foto. */
export async function lugaresConFoto() {
  try {
    const claves = await transaccion("readonly", (almacen) => almacen.getAllKeys());
    const prefijo = `${CIUDAD}/`;
    return new Set(claves.filter((c) => c.startsWith(prefijo)).map((c) => c.slice(prefijo.length)));
  } catch {
    return new Set();
  }
}

/* --- Reducir la foto antes de guardarla ---------------------------------
   Las fotos del móvil pesan 3–8 MB; para el libro basta con 1600 px. */
export async function reducirImagen(archivo, ladoMax = 1600, calidad = 0.85) {
  const mapa = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, ladoMax / Math.max(mapa.width, mapa.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(mapa.width * escala);
  lienzo.height = Math.round(mapa.height * escala);
  lienzo.getContext("2d").drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close?.();
  return new Promise((resolver) => lienzo.toBlob(resolver, "image/jpeg", calidad));
}
