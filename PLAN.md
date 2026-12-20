# PLAN — The City Life VLC (PEC 6, proyecto con IA)

Registro cronológico de todo el proceso de trabajo: decisiones, prompts, qué ha generado la IA y qué se ha corregido a mano. Se actualiza en cada sesión de trabajo.

## Objetivo

Crear una segunda versión completa y navegable de *The City Life VLC* con ayuda de herramientas de IA, coherente con la investigación (PEC 2) y el diseño visual (PEC 3), y compararla con el proyecto manual (PEC 4-5).

## Requisitos (checklist)

- [ ] Al menos 4 páginas completas con navegación entre ellas
- [ ] Header y footer comunes, estilo visual coherente con la PEC 3
- [ ] HTML semántico y válido
- [ ] CSS organizado
- [ ] Al menos 1 interacción con JavaScript
- [ ] Responsive (móvil, tablet, escritorio), revisado a detalle
- [ ] Git con `.gitignore` y `.gitattributes`
- [ ] `PLAN.md` con el historial del proyecto (este archivo)
- [ ] Archivos de agentes en `agents/`
- [ ] Archivos de skills/ajustes en `skills/`
- [ ] `README.md` con herramientas, prompts, partes IA, cambios manuales y comparación
- [ ] Enlace al Figma de la PEC 3
- [ ] Repositorio publicado en GitHub

## Fases

1. **Preparación** — repositorio, estructura de carpetas, documentación base.
2. **Análisis del material** — instrucciones, Figma PEC 3, páginas de la PEC 2, proyecto manual.
3. **Design tokens** — colores, tipografías, espaciados extraídos del Figma.
4. **Maquetación HTML** — páginas, header y footer.
5. **CSS** — estilos base, componentes, layout.
6. **Interacción JS**.
7. **Responsive a detalle** — revisión por breakpoints.
8. **Revisión y correcciones manuales**.
9. **Documentación final** — README y comparación con el proyecto manual.
10. **Publicación** — GitHub (y GitHub Pages, opcional).

## Historial

### 2026-12-20 — Sesión 1: preparación

- **Herramienta:** Claude Code (Claude Opus 5.5), app de escritorio.
- Lectura de las instrucciones de la PEC 6 y de la rúbrica.
- Rúbrica detectada: Git con `.gitignore`/`.gitattributes` (5 pt), `PLAN.md` con el historial (4 pt), archivos de agentes (3 pt), archivos de skills (2 pt), `README.md` (1 pt).
- **Generado con IA:** `git init`, `.gitignore`, `.gitattributes`, estructura de carpetas (`css/`, `js/`, `img/`, `agents/`, `skills/`), primera versión de este `PLAN.md`, de los agentes, de las skills y del README.
- **Pendiente:** recibir el diseño de Figma (PEC 3), la lista de páginas (PEC 2) y el proyecto manual.

### 2026-12-20 — Sesión 1 (cont.): análisis del Figma y el mapa

- Figma PEC 3 revisado: 6 páginas (Inicio, Explorar Valencia, Ficha del lugar, Mi Ruta, Mi Libro, Consejos Locales). Estilo blanco + naranja; el mapa es una ilustración isométrica de Valencia generada con IA.
- **Problema detectado por el alumno:** el mapa del Figma es una imagen fija y cubre solo el centro y el puerto. Se quiere un mapa navegable (mover y hacer zoom) y con más lugares seleccionables (Mestalla, Bioparc…).
- **Opciones valoradas:**
  1. Ilustración como imagen navegable (Leaflet `CRS.Simple`): fiel al Figma, pero cada lugar nuevo obliga a regenerar la imagen.
  2. Mapa real con estilo propio en 3D (MapLibre GL + teselas vectoriales gratuitas de OpenFreeMap / OpenStreetMap), con colores sacados de la ilustración: ampliable sin límite, solo hay que añadir coordenadas.
- **Prototipo generado con IA:** `prototipos/mapa-3d.html` (opción 2). Edificios en 3D color terracota, Turia y parques en verde, mar turquesa, pines naranjas con etiqueta blanca como en el Figma, 17 lugares y filtros por categoría funcionando.
- **Problemas detectados en el prototipo:** etiquetas solapadas en Ciutat Vella; MapLibre sobrescribe el `aria-label` de los pines ("Map marker").
- **Decisión del alumno:** seguir con el mapa real 3D y acercar su estética a la ilustración del Figma (descartado el estilo minimalista). La v1 se conserva en `prototipos/mapa-3d-v1.html`.

### 2026-12-20 — Sesión 1 (cont.): mapa v2 "ilustrado"

- **Prompt principal:** "Acerca el mapa al estilo de la ilustración" (el alumno elige esta dirección frente a un estilo minimalista).
- **Generado con IA** (`prototipos/mapa-3d.html`):
  - Tejados con 6 tonos de terracota alternados según el id del edificio, altura exagerada ×1,25 y mínimo de 6 m.
  - Luz cálida, cielo y niebla en el horizonte.
  - Patrón de árboles dibujado con `<canvas>` en parques y Jardín del Turia.
  - "Espuma" clara en la orilla del agua, arena en la playa, calles crema con borde.
  - Pines en forma de gota con icono por categoría y color por categoría.
  - Etiquetas: siempre visibles solo en los imprescindibles; las demás al hacer zoom (≥16), al pasar el ratón o con el foco del teclado.
  - Tarjeta del lugar con foto (marcador de posición), categoría, descripción, "Ver ficha" y "+ Mi Ruta".
  - Animación de entrada (`flyTo`) que respeta `prefers-reduced-motion`.
- **Errores encontrados y corregidos:**
  - Los tejados salían todos del mismo color: los id de las teselas OpenMapTiles son `id_OSM × 10 + tipo`, así que el módulo siempre daba 0. Se divide entre 10 antes de calcular el módulo.
  - `.pin { display: flex }` anulaba el atributo `hidden` de los filtros: se añade `.pin[hidden] { display: none }`.
  - `aria-label` restaurado después de crear el marcador.
- **Pendiente:** fotos reales en las tarjetas, ilustraciones de los monumentos (posible generación con IA en el estilo del Figma), conectar "+ Mi Ruta" y "Ver ficha" con las demás páginas.

### 2026-12-20 — Sesión 1 (cont.): prompts de ilustraciones

- **Generado con IA:** `prompts/ilustraciones-monumentos.md`, con un prompt base de estilo común, 17 descripciones de lugares, el método para mantener la coherencia (imagen de referencia / `--sref`) y las especificaciones de exportación (PNG 1024×1024, fondo transparente, `img/monumentos/`).
- **Pendiente (alumno):** generar las imágenes con su herramienta de IA y revisarlas. Después se sustituirán los pines de los monumentos por las ilustraciones.

### 2026-12-20 — Sesión 1 (cont.): mapa v3, fachadas y tejados

- **Pregunta del alumno:** ¿se pueden modificar más los edificios?
- **Limitación técnica:** en MapLibre un edificio 3D (`fill-extrusion`) tiene un solo color para paredes y techo.
- **Solución generada con IA:** dividir cada edificio en dos capas:
  1. `fachadas`: paredes con un patrón dibujado con `<canvas>` (4 tonos crema/arena, ventanas con persiana y balcón).
  2. `tejados`: una "tapa" de 1,6 m de terracota encima de cada edificio (`base` = altura del edificio).
- Resultado: paredes claras con ventanas y tejados naranjas, como en la ilustración. Verificado en el navegador sin errores. La v2 se conserva en `prototipos/mapa-3d-v2.html`.

### 2026-12-20 — Sesión 1 (cont.): mapa v4, monumentos resaltados

- **Prompt del alumno:** "Resalta los edificios de los monumentos con un color especial".
- **Primer intento (descartado):** buscar en las teselas los edificios cercanos a cada monumento por posición y colorearlos por id.
  - Problema: las teselas no tienen el nombre de los edificios y, además, fusionan manzanas enteras en polígonos gigantes que heredan el id de uno de sus edificios. Resultado: barrios enteros pintados de amarillo. Aunque se intentó filtrar por tamaño, el recorte de las teselas hace el método poco fiable.
- **Solución final:** descargar una sola vez la planta real de los monumentos desde OpenStreetMap (Overpass API) con `scripts/monumentos-osm.py` y guardarla en `data/monumentos.geojson` (64 polígonos, 9 lugares, incluidas las partes de la Catedral como el Micalet y el cimborrio).
  - Se dibujan como capa aparte con fachada dorada (patrón con arcos góticos) y tejado amarillo `#ffc21a`, ligeramente más grandes y altos que el edificio normal para taparlo.
  - Altura mínima por monumento en el script, porque OSM da alturas muy bajas en algunos casos (Mercado Central: 2 plantas).
- **Errores corregidos:** imagen `fachada-monumento` añadida dos veces (su nombre empieza por `fachada-` y entraba también en la condición de las fachadas normales).
- **Nota:** al cargar un GeoJSON, el mapa debe abrirse desde un servidor (`localhost` o GitHub Pages), no con doble clic (`file://`).
- **Pendiente:** el Oceanogràfic no aparece en OSM con un nombre que encaje; Bioparc y Gulliver no son edificios.
- Versiones anteriores conservadas: `prototipos/mapa-3d-v3.html`.

### 2026-12-20 — Sesión 1 (cont.): mapa v5, ilustraciones de los monumentos

- **Generado por el alumno con IA:** 17 ilustraciones isométricas (PNG 1024×1024, fondo transparente) a partir de los prompts de `prompts/ilustraciones-monumentos.md`. Estilo coherente entre todas.
- **Optimización (IA):** `scripts/optimizar-ilustraciones.py` recorta el espacio vacío y genera dos WebP por lugar en `img/monumentos/`: `-pin.webp` de 256 px (20-28 KB) y `.webp` de 640 px (90-140 KB). De 27 MB a 2,3 MB en total. Los PNG originales no se suben al repositorio.
- **Mapa (IA):**
  - Los pines de gota se sustituyen por las ilustraciones, ancladas por la base en el lugar real.
  - Tamaño según el zoom (de 36 a 170 px) con una variable CSS `--tam` que actualiza JavaScript.
  - Al pasar el ratón la ilustración "salta" y crece; la etiqueta lleva un borde del color de la categoría.
  - La tarjeta muestra la ilustración grande, se abre encima del dibujo y el mapa se centra en el lugar para que quepa en pantalla.
- **Errores corregidos:**
  - Los pines aparecían desplazados: `.pin { position: relative }` anulaba el `position: absolute` que MapLibre pone a los marcadores.
  - La tarjeta tapaba la ilustración y se cortaba en el borde de la pantalla.
- Versión anterior conservada: `prototipos/mapa-3d-v4.html`.

### 2026-12-20 — Sesión 1 (cont.): mapa v6, ilustraciones integradas

- **Feedback del alumno:** la v5 no sirve. Las ilustraciones parecen pegatinas encima del mapa; se esperaba que sustituyeran a los edificios de forma uniforme.
- **Causa:** las ilustraciones son imágenes 2D con un ángulo fijo, mientras que el mapa se podía girar e inclinar; además tenían un tamaño fijo en pantalla y el edificio 3D seguía debajo.
- **Opciones planteadas:** (A) ángulo fijo con ilustraciones a escala real, o (B) modelos 3D generados con IA (image-to-3D) cargados con three.js. **El alumno elige A.**
- **Cambios (IA):**
  - Cámara fija con `pitch` 60° y `bearing` −28°, el ángulo de las ilustraciones. Se puede mover y hacer zoom, pero no girar ni inclinar; se quita la brújula.
  - Cada lugar tiene un `ancho` real en metros. JavaScript calcula en cada movimiento cuántos píxeles ocupan esos metros en ese punto, así que la ilustración crece y se encoge con el mapa y respeta la perspectiva.
  - Los edificios 3D de los monumentos se ocultan con un filtro por id (id OSM × 10 + 2, sacado de `data/monumentos.geojson`) y en su lugar queda solo la ilustración. Se eliminan las capas doradas.
  - Ajustes: la CAC se centra en el complejo (380 m) y el Oceanogràfic baja a 200 m para que no se solapen.
- **Verificado:** integración en Ciutat Vella (Catedral, Lonja, Carmen, Serranos) y en la CAC, tarjeta, bloqueo de inclinación y consola sin errores.
- Versión anterior conservada: `prototipos/mapa-3d-v5.html`.

### 2026-12-20 — Sesión 1 (cont.): cambio de enfoque, mapa ilustrado por teselas

- **Feedback del alumno:** la v6 tampoco sirve. Necesita un mapa como el del Figma (ilustrado), navegable y que *parezca* 3D; no hace falta que gire.
- **Investigación:** no existe un mapa así de Valencia (solo mapas ilustrados estáticos, mapas 2D interactivos y modelos 3D de pago). Referencia encontrada: *Isometric NYC* (Andy Coenen), un mapa isométrico de Nueva York generado con IA tesela a tesela y navegable con zoom.
- **Nuevo enfoque (decisión del alumno):** versión reducida de ese método:
  1. Base geográfica: el mapa 3D de los prototipos, en vista isométrica (campo de visión `fov` reducido a 4° → sin perspectiva).
  2. Cada tesela se redibuja con IA (ChatGPT / Gemini, manualmente, sin API) usando la ilustración del Figma como referencia de estilo.
  3. Las teselas se unen en un mapa navegable con zoom y lugares clicables.
- **Herramientas creadas (IA):** `herramientas/captura-teselas.html`, `herramientas/servidor-captura.py` (guarda los PNG), `herramientas/cortar-teselas.py`, `prompts/teselas-mapa.md`.
- **Problema encontrado:** capturar cada tesela por separado moviendo la cámara daba desajustes en los bordes. **Solución:** un único render grande de toda la zona y cortarlo después en teselas de 1024 px con 128 px de solape.
- **Prueba en curso:** 2 teselas vecinas del centro histórico (`teselas/base/tesela_00_00.png` y `tesela_00_01.png`) para comprobar si al redibujarlas con IA encajan en el borde.
- **Resultado de la prueba (Gemini / Nano Banana, en la misma conversación): éxito.**
  - Superponiendo cada dibujo a su tesela base al 50 % no hay "dobles": calles, manzanas, plazas, la plaza de toros y el Turia mantienen la posición.
  - Uniendo las dos teselas con un fundido en los 128 px de solape, la costura casi no se ve (diferencia media ~15/255).
  - Única incoherencia: en la primera tesela Gemini dibujó un canal de agua en el Turia y en la segunda un parque. Hay que añadir al prompt que el Turia es un parque sin agua.
- **Zona centro (decisión del alumno):** render único de 3712 × 2816 px centrado en `[-0.36437, 39.46531]`, cortado en **12 teselas (4 × 3)**: Ciutat Vella, Turia, Eixample, Ruzafa, Mestalla y Ciutat de les Arts. Guía numerada en `teselas/guia.jpg` (`herramientas/guia-teselas.py`).
  - La franja inferior es huerta real (pocas construcciones al sur de la Ronda Sud): se añadió al prompt que se dibuje como campos de cultivo.

### 2026-12-20 — Sesión 1 (cont.): cambio de concepto y base del sitio

- **Decisión del alumno:** se abandona el mapa navegable (prototipos v1–v6 y teselas con Gemini). Motivo: demasiado complejo para un resultado que no sería «top». Todo queda en `prototipos/`, `herramientas/` y `teselas/` como historia del proceso.
- **Concepto redefinido** (origen: viaje del alumno al Algarve, de ahí solo se toma la idea):
  - Producto real y gratuito, pensado para el móvil, con vocación de portfolio y de crecer a otras ciudades (Barcelona, Roma…) y ediciones temáticas (Fallas).
  - Flujo: portada con mosaico de fotos → qué es y cómo funciona → elegir una de **6 rutas** → mapa ilustrado estático (IA) por ruta con paradas → ordenar paradas → ficha con guía, foto y nota → **Mi libro** (solo lugares visitados) en PDF.
  - Más adelante: cuentas de usuario (p. ej. Supabase), newsletter, privacidad.
- **Sistema visual** tomado de la PEC 1: naranja `#FF6B00`, amarillo `#FFD54F`, blanco, negro `#171717`, crema `#FFF7ED`; Montserrat (títulos) + Poppins (textos). Nombre: **The City FILE.VLC**.
- **Base creada (IA, revisada en navegador a 375 px y 1280 px):**
  - `css/variables.css` (tokens), `base.css`, `layout.css` (header, menú lateral, footer), `components.css` (BEM).
  - `js/main.js`: menú lateral accesible (Esc, foco atrapado, `inert`), header sólido al hacer scroll, mosaico que recupera el color (hover en escritorio, «la ciudad se enciende» foto a foto en táctil), apariciones al hacer scroll, año del footer. Respeta `prefers-reduced-motion`.
  - `index.html`: landing con portada (mosaico en blanco y negro), qué es, cómo funciona, 6 rutas provisionales, vista previa del libro, llamada final y footer.
- **Correcciones manuales en la revisión:**
  - Contraste: el texto blanco sobre naranja no llega a AA → botones con texto negro sobre naranja y `--naranja-texto` (#B84A00) para texto pequeño.
  - `.header__cta` y `.header__menu-btn` no se ocultaban porque `.boton`/`.boton-icono` (cargados después) ganaban en la cascada → se sube la especificidad.
  - La etiqueta de categoría se estiraba a todo el ancho de la tarjeta → `justify-self: start`.
- **Pendiente:** fotos del mosaico (el alumno las exporta del Figma), confirmar las 6 rutas y sus paradas, páginas `ruta.html`, `consejos.html`, `privacidad.html`.

- **Portada con fotos reales (feedback del alumno):** 12 fotos de Unsplash exportadas del Figma (`~/Desktop/citylife-fotos`), optimizadas con `scripts/optimizar-portada.py` a `img/portada/*-800.webp` y `*-1400.webp` (4,2 MB en total, antes ~50 MB).
  - El alumno pide: **no simétrico sino tipo puzle**, **a color** (no blanco y negro) y **zoom al pasar el cursor**, y después **fondo blanco** (no negro).
  - Puzle con `grid-area` por pieza: 3 × 4 en móvil (5 fotos) y 6 × 4 desde 768 px (12 fotos). Hover: la pieza se eleva y la foto se amplía. En táctil, zoom lento («respirar») desfasado.
  - Móvil: puzle arriba y texto debajo (sobre las fotos no se leía). Escritorio: texto en una tarjeta blanca sobre el puzle. Header siempre sólido blanco.
  - Corrección: la primera versión usaba `style` en línea para las áreas; se pasó a clases `mosaico__foto--N` para respetar la convención «sin estilos en línea».
  - Créditos de las fotos (Unsplash) en el footer y en el script.

- **Rediseño de la experiencia (UX) de la landing**, pensado para el móvil:
  - Header en forma de **píldora flotante** (separado del borde, deja ver las fotos).
  - **Barra fija inferior** con «Elige tu ruta»: aparece al dejar atrás los botones de la portada y se oculta en la llamada final; mientras está oculta es `inert` (no enfocable).
  - Secciones como **bloques redondeados de colores** de la paleta (amarillo, crema, blanco, negro, naranja).
  - **Cinta de ciudades** en movimiento (Valencia disponible; Barcelona, Roma, Berlín y edición Fallas próximamente). Texto alternativo para lectores de pantalla; parada con `prefers-reduced-motion`.
  - Bloque **problema → solución** («Cientos de fotos. Ningún recuerdo de dónde las hiciste.»).
  - **Cómo funciona como una ruta**: línea discontinua y chinchetas numeradas (vertical en móvil, horizontal en escritorio).
  - **Tabla de comparación** «Una guía de siempre» vs «The City FILE.VLC» (`<table>` con `caption` y `scope`).
  - **La historia**: el origen del proyecto en el viaje al Algarve, firmado por el alumno.
- **Correcciones en la revisión:**
  - `.aparecer` usa `transform` y anulaba el `rotate()` de la nota y del icono de archivo → se usa la propiedad independiente `rotate`.
  - La tabla tenía `min-width` y en móvil obligaba a deslizar para ver la columna importante → tamaño y relleno reducidos en móvil.
  - Título del problema demasiado largo en móvil → se acorta.

- **Ajustes pedidos por el alumno:**
  - Hover: en las tarjetas de ruta se quita el zoom de la ilustración; en el puzle el marco ya no crece (tapaba a las vecinas y parpadeaba), solo la foto se amplía dentro.
  - Safari: la rejilla de rutas se salía por la derecha → `repeat(3, minmax(0, 1fr))`.
  - Se quita «Gratis · Sin descargar nada · Pensado para el móvil» de la portada.
  - La cinta ya no anuncia ciudades futuras: ahora muestra paradas reales de las rutas (Mercado Central, Torres de Serranos, Ruzafa…).

- **Sección de rutas en pantallas grandes** (feedback: laterales blancos vacíos): contenedor más ancho (`.contenedor--ancho`, hasta 1440 px) y 4 naranjas decorativas en SVG (`<symbol>` reutilizado con `<use>`), solo desde 1024 px, con un leve flotar que se desactiva con `prefers-reduced-motion`.

- **«Mi libro» más visual** (feedback: las dos tarjetas no explicaban el producto): ahora es una escena que cuenta el proceso de principio a fin:
  - 3 pasos a la izquierda: haz la foto → escribe dos líneas → recibe tu libro.
  - Un **móvil** guardando un recuerdo en una parada (foto + nota a medio escribir con cursor parpadeando).
  - El **libro abierto** con fotos reales tipo polaroid, notas escritas a mano y el sello «Visitado».
  - La **portada** del libro («Nuestra Valencia · 3 días · 11 paradas») y el **archivo PDF** final.
  - Técnica: `container-type: inline-size` y unidades `cqi`, así toda la escena escala con su ancho (móvil y escritorio iguales en proporción). Nueva fuente **Caveat** solo para las notas a mano (`--fuente-mano`, tinta azul); también se aplica a la nota de la historia.
  - La escena es `aria-hidden`: la explicación accesible está en el texto de los 3 pasos.

- **Personas en el libro** (feedback: faltaban fotos de gente): búsqueda en Unsplash (licencia gratuita), 4 fotos elegidas con el alumno y descargadas con su permiso: amigos compartiendo paella (Joyce Romero), amigos a la mesa (Edward Lawrence), viajero en la Ciudad de las Artes (Ömer Karakus) y turistas haciendo fotos (Alina Degli). Se descartaron fotos tomadas en Madrid y Barcelona.
  - `scripts/optimizar-libro.py` las convierte a WebP 800 px en `img/libro/` (48–128 KB cada una).
  - Nueva polaroid suelta («¡Sonreíd!») y páginas del libro reescritas (La Malvarrosa, Ciudad de las Artes).
  - Ajuste de composición: la polaroid quedaba tapada por el libro y el móvil tapaba la nota → libro desplazado y nota encima de la foto.
  - Créditos de los autores en el footer.

- **Bloque del problema animado** (feedback: hacerlo más visual): el icono estático «valencia.vlc» se sustituye por la animación **«del caos al archivo»**.
  - Estado desordenado: 6 fotos del carrete torcidas y amontonadas, con nombres de archivo reales de móvil (IMG_4827.JPG, Captura…, WhatsApp Image…), que «tiemblan»; pegatinas «2.347 fotos» y «¿Dónde era esto?» (letra a mano).
  - Al entrar en pantalla (IntersectionObserver, 60 %) se ordenan solas, una tras otra, dentro del archivo «valencia.vlc · 6 paradas · ordenado ✓»: nombre de la parada y número en un círculo naranja.
  - Botón «Ordenar mis fotos / Volver al caos» (`aria-pressed`) para repetirla: segunda interacción JavaScript del sitio (`iniciarCaos` en `js/main.js`).
  - Técnica: cada foto guarda dos posiciones en variables CSS (`--x/--y/--r` y `--ox/--oy`) y se anima con las propiedades `translate` y `rotate` y un retraso escalonado (`--i`). Sin movimiento con `prefers-reduced-motion`.
  - Corrección: los nombres ordenados se cortaban («Mercado Cen…») → nombres más cortos y el número pasa a un círculo.

### 2026-12-20 — Sesión 2: página de ruta (`ruta.html`)

- **Herramienta:** Claude Code (Claude Opus 5.5), app de escritorio.
- **Paradas confirmadas por el alumno** (propuestas por la IA, con lugares reales y el mismo número de paradas que las tarjetas de la portada):
  1. *Valencia en un día:* Plaza de la Virgen · Catedral y Miguelete · Lonja · Mercado Central · Plaza del Ayuntamiento · Ciudad de las Artes.
  2. *Sabores de Valencia:* Mercado Central · Horchatería de Santa Catalina · Mercado de Colón · Casa Montaña · Paella en El Palmar.
  3. *Ciutat Vella a pie:* Torres de Serranos · Barrio del Carmen · Plaza de la Virgen · Plaza Redonda · Lonja · Torres de Quart.
  4. *Arte y futuro:* Bellas Artes · IVAM · Palau de la Música · L'Hemisfèric · Museu de les Ciències + Oceanogràfic.
  5. *Del Turia al mar:* Parque de Cabecera · Puente de las Flores · Parque Gulliver · La Marina · Malvarrosa.
  6. *Valencia de noche:* Mercado de Ruzafa · Calle Sueca · Plaza del Tossal · Barrio del Carmen · Café de las Horas.
- **Generado con IA:**
  - `data/rutas.json`: ciudad, 28 lugares (coordenadas, barrio, texto de guía, consejo local, tiempo, ilustración) y 6 rutas. Pensado por ciudad/edición para añadir otras ciudades sin tocar el código. Un lugar compartido por varias rutas (p. ej. Mercado Central) tiene una sola ficha y un solo recuerdo.
  - `ruta.html?ruta=<id>` + `css/ruta.css` + `js/ruta.js` (módulo ES):
    - Cabecera con el color de la ruta (los mismos tonos que las tarjetas) y **contadores** visitadas / fotos / notas.
    - **Mapa ilustrado estilo cómic en SVG**, dibujado con JavaScript a partir de las coordenadas reales: papel punteado, antiguo cauce del Turia, mar y costa con el puerto, contorno de Ciutat Vella, rótulos de barrios en letra a mano, recorrido punteado (curva Catmull-Rom), brújula y barra de escala. Los pines son botones HTML numerados encima del dibujo.
    - Las paradas muy juntas se separan solas (relajación simple) con una línea guía a su sitio real; las lejanas (El Palmar, a 20 km) se pegan al borde con la etiqueta «a 20 km». Los rótulos que quedan debajo de un pin no se dibujan.
    - **Escaleta**: lista numerada que se reordena (primero con flechas ↑/↓; después, arrastrando: ver abajo); botón «Orden original».
    - **Ficha de parada** en `<dialog>` (hoja inferior en móvil, tarjeta centrada en escritorio): ilustración, barrio, tiempo, guía, consejo local y **Mi recuerdo**: foto, nota (guardado automático) e interruptor «La he visitado». Anterior/Siguiente entre paradas.
    - «Otras rutas» y enlace a `libro.html?ruta=<id>`.
  - `js/recuerdos.js`: almacén compartido con el futuro `libro.html`. Orden, visitadas y notas en `localStorage`; fotos en **IndexedDB**, reducidas antes a 1600 px en JPEG (las fotos del móvil pesan 3–8 MB). Todo bajo la clave de ciudad `vlc`.
- **Decisiones (IA, a revisar por el alumno):**
  - Mapa en SVG generado y no una imagen hecha con IA: no hay que generar 6 ilustraciones, siempre coincide con las coordenadas y se redibuja al cambiar el orden. Se puede sustituir por una ilustración por ruta más adelante.
  - Reordenar con flechas en vez de arrastrar: funciona con teclado y lector de pantalla y no choca con el scroll en el móvil.
  - Añadir una foto marca la parada como visitada automáticamente.
- **Correcciones tras revisar en el navegador:** la imagen de la foto vacía se veía por `img { display: block }` → regla `[hidden] { display: none !important }`; la Malvarrosa caía en el mar → coordenada en el paseo marítimo; rótulo del Turia encima del río → desplazado; «Otras rutas» en 4 + 1 columnas → 5 en escritorio.
- **Verificado** a 375 px y 1440 px en las 6 rutas, sin errores en consola: reordenar, guardar nota, subir foto (se marca visitada) y persistencia tras recargar.
- **Feedback del alumno:** cambiar las flechas ↑/↓ por **mantener pulsado y arrastrar**.
  - Sin librerías, con Pointer Events: en el móvil, pulsación larga (300 ms) sobre la parada y arrastrar; si el dedo se mueve antes, es scroll normal. Con ratón, pulsar y arrastrar. Un asa ⋮⋮ a la derecha arrastra al instante.
  - Durante el arrastre: la tarjeta se levanta (borde negro, ligero giro), las demás se apartan con animación, los números cambian en directo y la página hace scroll sola cerca de los bordes. Vibración corta al empezar (si el móvil lo permite).
  - Al soltar no se abre la ficha; un toque normal sí la abre.
  - Accesibilidad: el asa es un botón; con el teclado, flechas ↑/↓ (instrucción para lector de pantalla con `aria-describedby`), y la nueva posición se anuncia con `aria-live`.
  - Verificado con ratón real y con eventos táctiles simulados (toque que se mueve = scroll; pulsación larga = arrastre) y con teclado.
- **Petición del alumno:** quitar del footer de la portada la línea de créditos de fotos (Unsplash y autores) y «Proyecto académico · Diseño Web (PEC 6)» (también en `ruta.html`, donde queda solo el aviso de que las fotos y notas se guardan en el navegador). La licencia de Unsplash no obliga a citar a los autores.
- **Feedback del alumno (portada):** mejorar la tarjeta blanca sobre el mosaico, «que se mueva al tocarla, que se pueda desplazar».
  - **Generado con IA** (`iniciarTarjetaPortada` en `js/main.js`, estilos en `css/components.css`), solo desde 768 px (en móvil no hay tarjeta: el texto va bajo las fotos):
    - La tarjeta **se coge y se lanza** sobre las fotos: sigue al puntero con un poco de «peso», se inclina según la velocidad del gesto, se levanta (escala y sombra mayores) y al soltarla sigue con **inercia**, frena con rozamiento y **rebota** en los bordes de la portada sin meterse bajo el header. Queda un poco torcida, como un papel. **Doble clic:** vuelve a su sitio.
    - Con el ratón, además, se **inclina en 3D** hacia el cursor (`perspective` + `rotateX/rotateY`, máx. 4°).
    - **Cinta adhesiva** amarilla arriba (bordes rasgados con `mask`): refuerza la idea de papel pegado y es el asa en pantallas táctiles, para no bloquear el scroll de la página.
    - Nota a mano **«¡Muéveme!»** (Caveat sobre naranja) que se balancea cada pocos segundos y desaparece la primera vez que se mueve la tarjeta.
    - Botones y enlaces de la tarjeta siguen funcionando (no inician el arrastre). Con `prefers-reduced-motion`: sin inclinación ni lanzamiento.
  - Verificado a 1280 px (arrastrar, lanzar sin salir de la portada, doble clic, botón «Empieza a explorar») y a 375 px (sin cambios en móvil).
- **Feedback del alumno (mosaico de portada):** en vez del zoom de la foto, que la pieza «salga un poco» al pasar el cursor.
  - La pieza crece un 7 % por encima de las vecinas, gira ±1–1,5° (cada una hacia un lado), gana un marco blanco y sombra, con una curva con rebote (`cubic-bezier(0.34, 1.56, 0.64, 1)`). La foto ya no se amplía dentro.
  - **Ajuste del alumno:** que salga menos y de forma menos brusca, sin marco blanco → escala 3 %, giro ±0,5–0,8°, transición de 700 ms sin rebote y solo sombra.
  - Solo `scale` + `rotate`, sin desplazar la pieza: así sus bordes no se alejan del cursor y no vuelve el parpadeo que tenía la primera versión. Sin efecto con `prefers-reduced-motion`; en táctil se mantiene el zoom lento «respirar».
- **Pendiente:** `libro.html`, `consejos.html`, `privacidad.html`, README, publicación.

<!-- Plantilla para cada nueva sesión:
### AAAA-MM-DD — Sesión N: título
- **Prompt principal:** "..."
- **Generado con IA:** ...
- **Corregido a mano:** ...
- **Decisiones:** ...
- **Problemas encontrados:** ...
-->
