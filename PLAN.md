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

### 2026-12-20 — Sesión 3: header más grande

- **Petición del alumno:** «la nav bar, hagámosla más grande».
- **Generado con IA** (`css/variables.css`, `css/layout.css`): la píldora pasa de 56 a 64 px en móvil y a 76 px desde 1024 px (`--alto-pildora`, `--alto-header` 88/100 px, así el contenido y el `scroll-padding` se ajustan solos); ancho máximo de 1100 a 1280 px; en escritorio, logo a 1,45rem, enlaces a 17 px con más separación y botón «Empieza a explorar» de 54 px. Los estilos van con `.header` delante para no cambiar el logo del menú lateral ni del footer.
- **Verificado** a 1440 px (portada y `ruta.html`) y a 375 px.
- **Petición del alumno:** la nota «¡Muéveme!» más grande → de 1,6rem a 2,4rem (después, a petición del alumno, un poco más pequeña: 2rem), un poco más fuera de la esquina de la tarjeta (`.portada__pista` en `css/components.css`).
- **Petición del alumno:** botón «Ordenar mis fotos / Volver al caos» más grande → sin `boton--compacto`; 60 px de alto, texto `--t-l` en negrita y más relleno (`.caos-bloque .caos__boton`).
- **Petición del alumno:** la nota «¡Muéveme!» tiene que volver a verse después de mover la tarjeta. Antes desaparecía para siempre la primera vez (`.ya-movida`); ahora solo se esconde mientras se arrastra (`.esta-cogida`) y al soltar vuelve a entrar (500 ms) y sigue balanceándose.
  - **Problema encontrado por el alumno:** seguía sin verse. Causa: si la tarjeta se llevaba al borde derecho, la nota (que sobresale de la esquina) quedaba fuera de la portada (`overflow: hidden`) y se cortaba. Arreglo en `limites()` (`js/main.js`): los límites del arrastre cuentan también lo que sobresale la nota a la derecha y arriba.
  - Los CSS y JS se enlazan con `?v=N` en `index.html` y `ruta.html` para que el navegador no use versiones viejas de la caché (cambiar el número en cada entrega).

### 2026-12-20 — Sesión 3 (cont.): itinerario fijo para «Valencia en un día»

- **Decisión del alumno** (tras comentarlo con la IA): **itinerario fijo**, no reordenable. Quien elige «Valencia en un día» quiere que alguien de aquí haya pensado el día por él; el orden depende de horarios y distancias.
- **Recorrido propuesto por el alumno:** quedada en la Plaza del Ayuntamiento y visita gratuita al Ayuntamiento → desayuno en Federal Café → Mercado Central → Plaza de la Reina → Catedral → Plaza de la Virgen → Torres de Serranos → bus a la playa y paella en La Pepica (con enlace para reservar) → paseo marítimo por la Malvarrosa → bus a la Ciudad de las Artes para el atardecer. 8 paradas y 2 pausas.
- **Horarios en directo:** la IA buscó APIs de EMT y Metrovalencia. No hay ninguna API oficial de llegadas en tiempo real: solo hay páginas web por parada, el GTFS estático y librerías no oficiales. Un sitio estático tampoco podría llamarlas por CORS. **Solución:** cada tramo indica medio y duración, y el botón «Cómo llegar ahora» abre Google Maps con el trayecto en transporte público y sus horarios en directo. El directo dentro de la página queda para la fase con backend.
- **Datos verificados por la IA** (web oficial del Ayuntamiento, VisitValencia, web de La Pepica): visita al Ayuntamiento gratuita de lunes a viernes laborables de 9:00 a 14:00 por la calle Arzobispo Mayoral (**los fines de semana no se puede**); Federal Café en la calle Embajador Vich, 15; La Pepica en el Passeig de Neptú, 6, con comidas de 13:00 a 16:00 (12:30 los fines de semana). No se ha confirmado una página de reservas propia: el enlace lleva a lapepica.com. Las líneas de bus no se escriben en la web: las da Google Maps en directo.
- **Generado con IA:**
  - `data/rutas.json`: nueva parada `plaza-reina`; Plaza del Ayuntamiento con la visita; ruta `imprescindibles` con `"fija": true`, 8 paradas y `tramos` (pasos a pie o en bus entre cada parada, con nota y una pausa opcional `"a"`); nuevo bloque `pausas` (Federal Café, La Pepica) reutilizable por otras rutas.
  - `js/ruta.js`: en una ruta fija no se guarda ni se cambia el orden (sin asas ni arrastre), el título pasa a «Tu itinerario» y entre parada y parada se pinta el tramo: icono del medio, minutos, nota y enlace a Google Maps («Ver el camino» a pie si son 5 min o más; «Cómo llegar ahora» en bus). Las pausas son tarjetas punteadas sin número (no cuentan como parada ni van al libro) y tienen una marca en el mapa.
  - `css/ruta.css`: estilos de `.tramo`, `.pausa` y `.pin-pausa`.
  - Tarjeta de la portada: «Del Ayuntamiento al mar, con desayuno y paella incluidos» · 8 paradas.
- Las otras 5 rutas siguen reordenables hasta que tengan su itinerario.
- **Verificado** a 1440 px y 375 px: 8 paradas, 7 tramos, 6 enlaces a Maps correctos, sin errores en consola; «Sabores» sigue con arrastre.

### 2026-12-20 — Sesión 3 (cont.): mapa ilustrado decorado

- **Intento con Gemini (descartado):** con un prompt detallado (estilo de nuestras ilustraciones, posiciones en % calculadas con las coordenadas, sin texto) Gemini generó una maqueta 3D inclinada, demasiado densa, con el Turia convertido en canales de agua y la geografía equivocada. El alumno la rechazó. Mismo límite que con la mapa 3D: la IA no respeta la geografía real de una ciudad.
- **Decisión del alumno:** mantener el mapa SVG generado con código (exacto y adaptable a cada ruta y pantalla) y decorarlo.
- **Generado con IA** (`js/ruta.js`, `css/ruta.css`):
  - Las paradas con ilustración llevan su **monumento como pegatina** redonda (66 px en escritorio, 50 px en móvil) con el número en la esquina; las demás mantienen el pin naranja. La separación entre pines tiene en cuenta el tamaño de cada uno, y también las marcas de pausa, para que nada se tape.
  - **Árboles** redondos a los dos lados del Jardín del Turia, **playa** de arena bajo la costa, **palmeras** en el paseo marítimo y **olas** en el mar.
- **Verificado** en `imprescindibles`, `ciutat-vella` y `mar` a 1440 px y 375 px, sin errores en consola.

### 2026-12-20 — Sesión 3 (cont.): mapa ilustrado de «Valencia en un día» con ChatGPT

- **Cambio de idea del alumno:** el SVG decorado no era lo que buscaba. Quería un mapa ilustrado tipo cómic, como el que hizo para su viaje al Algarve (isla flotante, personajes, sol sonriente), aunque no sea geográficamente exacto.
- **Herramienta:** ChatGPT (generación de imagen), con un prompt escrito por Claude que describe el estilo (con la captura del Algarve como referencia), el formato 3:2, la ausencia total de texto y números, y la posición en % de cada parada y de las pausas, en el orden del itinerario.
- **Iteraciones** (prompts de edición, también de Claude): 1) primera versión bonita pero demasiado llena, sin un recorrido legible y con el Turia irreconocible; 2) un solo sendero discontinuo en orden, el Turia como parque verde con carril bici, la mitad de casas y árboles, márgenes alrededor y una Catedral reconocible; 3) el sendero discontinuo empieza en la fuente del Ayuntamiento.
- **Generado con IA:**
  - `img/mapas/imprescindibles.webp` (1536 × 1024, 220 KB, convertido desde el PNG original con `cwebp -q 82`).
  - `data/rutas.json`: la ruta tiene `"mapa"` con la imagen, su tamaño y la posición en % de cada pin y de cada pausa, medida a mano sobre la ilustración.
  - `js/ruta.js` (`pintarMapaImagen`): si la ruta tiene `mapa`, se usa la ilustración en lugar del SVG y los pines numerados (los mismos botones que abren la ficha) se colocan en % encima. Las demás rutas siguen con el SVG.
  - `css/ruta.css`: en el móvil la ilustración mantiene 620 px de ancho y se desliza de lado dentro del marco. Corrección: la rejilla de la página necesitaba `minmax(0, 1fr)` para que el mapa no ensanchara toda la página.
- **Verificado** a 1440 px y 375 px: pines sobre su monumento, el pin 7 abre la ficha de la Malvarrosa y la página no se desborda en el móvil.
- **Ajustes del alumno sobre el mapa ilustrado:**
  - «Más grande»: en escritorio la ilustración pasa a ir encima del itinerario y a todo el ancho, con pines de 44 px; el itinerario queda debajo, centrado (760 px).
  - «Ahora es demasiado grande»: ancho máximo de 900 px, centrado.
  - «Me gustaba el itinerario a la derecha»: **diseño final** en escritorio: mapa a la izquierda (fijo al hacer scroll) e itinerario a la derecha, con columnas 1,65 : 1 en lugar de 1,25 : 1 → mapa de 722 × 481 px (antes 566 × 377) e itinerario de 441 px.
  - **Versión vertical para el móvil** (ChatGPT, 1122 × 1402, mismo estilo y mismo recorrido de arriba abajo): `img/mapas/imprescindibles-movil.webp` con sus propias posiciones de pines en `mapa.movil` (`data/rutas.json`). Si el marco del mapa mide menos de 600 px se usa la vertical, que cabe entera sin deslizar; si una ruta no tiene versión vertical, la horizontal se desliza de lado.
  - Verificado a 1440 px (895 × 597 px) y 375 px (326 × 407 px, sin desbordar la página).
- **Itinerario por zonas** (el alumno: «hay demasiado blanco, es largo y al hacer scroll pierdes el mapa»):
  - Las rutas pueden tener `zonas` en `data/rutas.json` (momento, título, icono y cuántas paradas incluye). «Valencia en un día»: Mañana · Centro histórico (paradas 1–6), Mediodía · El mar (7) y Atardecer · Ciudad de las Artes (8).
  - Pestañas accesibles (`role="tablist"`, flechas del teclado) y un panel por zona, con «Siguiente: …» al final. En el móvil también se cambia de zona deslizando el dedo de lado.
  - En el mapa, los pines y pausas de las otras zonas se atenúan; tocar un pin cambia a su zona.
  - Tramos y pausas compactos (`<details>`): una línea («A pie · 7 min», «Desayuno · Federal Café») que se despliega con la nota, la dirección y el botón de reservar.
  - Escritorio: el itinerario es un panel fijo con scroll propio a la altura de la pantalla, y «¿Terminaste?» va en una línea. Mapa e itinerario se ven siempre juntos.
  - Móvil: las pestañas quedan pegadas bajo el header; por debajo de 480 px solo muestran el icono y el momento.
  - Las rutas sin `zonas` siguen como antes (lista única).
- **Ajuste del alumno («la mañana sigue siendo larga, demasiado blanco; quitar la leyenda del mapa»):**
  - Se quita la leyenda «Mapa ilustrado, no a escala…» de todas las rutas (HTML y JS).
  - La mañana se divide en dos zonas: **Temprano** · Ayuntamiento y Mercado (1–2, con el desayuno) y **Mañana** · Catedral y Serranos (3–6). Cuatro pestañas en total, con el icono encima de la palabra; el subtítulo de la zona pasa al panel («Catedral y Serranos · paradas 3–6 de 8»).
  - Dentro de las zonas todo más compacto: miniaturas de 44 px, tarjetas con menos relleno, tramos de 30 px con iconos de 24 px, sin hueco entre filas.
  - Resultado en escritorio (1440 × 900): cada zona cabe entera en el panel, sin scroll.
- **Mapa a ras del «¿Terminaste?»** (escritorio, rutas con zonas e ilustración):
  - Mapa e itinerario tienen la misma altura, la de la pantalla (entre 600 y 860 px); el itinerario es una columna de 360–410 px y el mapa ocupa el resto (≈ 750 px de ancho).
  - El dibujo llena el marco: `encajarDibujo()` (`js/ruta.js`) prueba la versión horizontal y la vertical, amplía como mucho un 12 % sobre «verlo entero» sin dejar ningún pin fuera, y elige la que más llena. En 1440 × 900 gana la vertical; en pantallas más bajas (1280 × 760), la horizontal.
  - El hueco que pueda quedar lo cubre una copia desenfocada del mismo dibujo, así no se ven bandas planas.
  - El mapa se recalcula al cambiar el ancho o el alto de la ventana. En el móvil no cambia nada.
- **Corrección del alumno («vuelve a ponerla horizontal, solo había que bajarla un poco»):**
  - En escritorio, siempre la versión horizontal. El marco del mapa pasa a 4:3 (758 × 569 px a 1440 px, antes 722 × 481) con el dibujo ampliado como mucho un 13 % y sin perder pines.
  - Ahora es el mapa el que marca la altura: el itinerario se estira hasta su borde (`contain: size`) y «¿Terminaste?» queda a ras de él. El panel de la zona hace scroll si hace falta; en escritorio se oculta el texto de ayuda.
- **Ficha con portada de fotos** (el alumno: «en lugar del amarillo de la ficha, las imágenes»; en un primer intento se pusieron por error en las tarjetas de la lista, que vuelven a ser como antes):
  - Nuevo campo `fotos` en cada lugar (`data/rutas.json`). La cabecera de la ficha (antes color de la ruta + número) muestra hasta 3 fotos que se funden cada 3 s con un leve zoom; el número queda en una esquina. Si el usuario guardó una foto del sitio, va la primera.
  - Un solo `setInterval`, que solo actúa con la ficha abierta y la pestaña visible; con «reducir movimiento» se queda la primera foto. Sin fotos, la ficha sigue con la ilustración.
  - **Fotos de la ruta «Valencia en un día»** (descargadas con permiso del alumno): 16 fotos nuevas de Unsplash (licencia gratuita), en `img/lugares/<lugar>-N.webp` (800 px, webp q76, 1,1 MB en total), además de las que ya había en `img/portada` y `img/libro`. Cada foto se revisó para comprobar que es el sitio correcto. Se descartó una etiquetada como «Torres de Serranos» que en realidad son las Torres de Quart, por eso Serranos se queda con 2.
    - Autores: Joe Brier (Ayuntamiento); Marco De Luca y Eleni Afiontzi (Mercado Central); Silvie Geers, Ben Morris y Tamara Malaniy (Plaza de la Reina); Northleg Official, Shuishi Pan y Lynn Van den Broeck (Catedral); William Carletti, Olga Iacovlenco y E Vos (Plaza de la Virgen); Flavio Waser (Torres de Serranos); Maria Rojas (Ciudad de las Artes); Alain Rouiller (Malvarrosa, 2).

### 2026-12-21 — Sesión 4: ruta 02 «Sabores de Valencia»

- **Problema detectado por la IA:** la ruta antigua (Mercado Central, horchatería, Mercado de Colón, Casa Montaña, El Palmar) decía «Medio día» pero incluía El Palmar, a 20 km, y el orden no seguía las horas de comer.
- **Decisión del alumno:** la ruta la estructura él, con sitios de confianza, uno por comida del día. Las cuatro paradas son los propios sitios (no pausas):
  1. **Desayuno** · Horchatería de Santa Catalina (horchata con fartons).
  2. **Comida** · Tasca Ángel, tasca histórica junto a la Lonja (champiñones, sardinas y gambas al ajillo).
  3. **Merienda** · Gelateria La Romana (pedir probar los sabores; crepes y brioche con helado). Tiene dos locales: en el mapa va el de Joaquín Costa (Gran Vía), cerca de la cena; en la ficha se aconseja ir al más cercano.
  4. **Cena** · Maestro Bar, zona Cánovas (dejarse aconsejar con el vino; katsu y tarta de chocolate).
- **Generado con IA:** direcciones comprobadas en la web (Tasca Ángel, C/ Purísima 1; La Romana, C/ Joaquín Costa 6 y C/ Sant Vicent Màrtir 8; Maestro Bar, C/ Maestro Gozalbo 29), textos de las fichas a partir de las notas del alumno, itinerario fijo con 4 zonas (Desayuno / Comida / Merienda / Cena) y tramos a pie (5, 25 y 6 min) con enlace a Google Maps. Tres iconos nuevos para las pestañas: cubiertos, cucurucho y copa de vino.
- **Actualizado también:** tarjeta de la ruta en la portada («4 paradas · 1 día», nuevo texto) y la cinta (Tasca Ángel en lugar del Mercado Central).
- **Mapa ilustrado:** prompt de ChatGPT (horizontal y vertical) escrito por Claude en `prompts/mapa-sabores.md`; cada parada es un edificio con su comida y el recorrido va de la luz de la mañana a la noche. Generado por el alumno con ChatGPT (1536 × 1024): `img/mapas/sabores.webp` (224 KB, `cwebp -q 82`), con los pines medidos sobre la ilustración en `mapa.pines` (`data/rutas.json`). Verificado a 1440 px (cada pin sobre su sitio en las 4 zonas) y a 375 px (el mapa se desliza de lado, sin desbordar la página). Falta la versión vertical para el móvil (prompt 2).
- **Fotos de las fichas** (3 por sitio): la IA avisó de que en Unsplash no hay fotos de locales tan pequeños y de que las de Google Maps tienen derechos. **Decisión del alumno:** usar fotos de Google Maps, guardadas por él a mano. Claude las revisó (las 12 corresponden al sitio correcto), las convirtió a webp (máx. 800 px de ancho, q76, 0,7 MB en total) en `img/lugares/<lugar>-N.webp` y las añadió al campo `fotos`. Uso solo académico; en el README se indicará la fuente, y en un producto real habría que sustituirlas.

### 2026-12-21 — Sesión 4 (cont.): ruta 03 «Ciutat Vella a pie»

- **Decisión del alumno:** mantener las 6 paradas y su orden (Torres de Serranos → Barrio del Carmen → Plaza de la Virgen → Plaza Redonda → Lonja → Torres de Quart): se entra por una puerta de la muralla y se sale por la otra.
- **Generado con IA:** itinerario fijo con 3 zonas de dos paradas (Temprano · Serranos y el Carmen; Media mañana · Virgen y Plaza Redonda; Mediodía · Lonja y Quart) y tramos a pie (5, 7, 7, 4 y 10 min) con una nota por tramo y enlace a Google Maps. Icono nuevo «sol» (sol alto sobre el horizonte) para el mediodía, porque el de las olas era para el mar.
- **Pausa del alumno:** comida en **Tapeando**, junto al Mercado Central (consejo: las croquetas). Va después de la Lonja, en el tramo hacia las Torres de Quart (zona Mediodía), con su marca en el mapa. La IA no encontró la dirección exacta en la web: queda «Junto al Mercado Central» hasta que el alumno la confirme.
- **Fotos de Unsplash** (pedidas por el alumno): búsqueda en Unsplash y revisión una a una. Muchas fotos etiquetadas como «Plaza Redonda» eran del Palacio de Carlos V de Granada y se descartaron. Descargadas y convertidas a webp (800 px, q76) en `img/lugares/`:
  - Torres de Quart (3): Ben Morris; Northleg Official (2).
  - Lonja de la Seda (1): Ollie Singleton.
  - Plaza Redonda (1): Tahmina Mustafayeva.
  - Barrio del Carmen (3): Maru Heredia, Ben Morris, Raúl Mermans García (calles estrechas de Ciutat Vella; Unsplash no confirma la calle exacta).
  - Para la Lonja y la Plaza Redonda no hay más fotos buenas en Unsplash: el alumno añadirá las que faltan desde Google Maps.
- **Fotos en las pausas:** las pausas pueden tener ahora un campo `fotos`; al abrir la pausa se ve una tira de 3 miniaturas cuadradas encima de la dirección (`pintarPausa` en `js/ruta.js`, `.pausa__fotos` en `css/ruta.css`). Tapeando: 3 fotos de Google Maps guardadas por el alumno (sala, ensaladilla y bravas), en `img/lugares/tapeando-N.webp`.
- **Mapa ilustrado:** prompt horizontal y vertical en `prompts/mapa-ciutat-vella.md` (6 monumentos reconocibles, terraza con croquetas para la comida, recorrido en bucle de una puerta de la muralla a la otra). Generado por el alumno con ChatGPT (1536 × 1024): `img/mapas/ciutat-vella.webp` (320 KB, `cwebp -q 82`), con los 6 pines y la marca de la comida medidos sobre la ilustración (`mapa.pines` y `mapa.pausas`). Verificado a 1440 px (cada pin sobre su monumento) y a 375 px (se desliza de lado, sin desbordar). Falta la versión vertical para el móvil.

<!-- Plantilla para cada nueva sesión:
### AAAA-MM-DD — Sesión N: título
- **Prompt principal:** "..."
- **Generado con IA:** ...
- **Corregido a mano:** ...
- **Decisiones:** ...
- **Problemas encontrados:** ...
-->

## Sesión 5 (2026-12-21) — Ruta 4 «Arte y futuro» fija
- Itinerario: Bellas Artes → (café en el Turia, Alameda) → Palau de la Música → Parque Gulliver → Museo Fallero → (comida en Contrapunto, Ciudad de las Ciencias) → Museu de les Ciències → Oceanogràfic. Zonas: Temprano / Mañana / Mediodía.
- Nuevos en `data/rutas.json`: lugares `museo-fallero` y `oceanografic`, pausas `cafe-turia` y `contrapunto`. IVAM y L'Hemisfèric salen de la ruta (siguen en `lugares`).
- Café = Kiosko Bar Río Turia (confirmado). Pendiente: dirección exacta de Contrapunto, fotos, mapa ilustrado (de momento mapa SVG generado). `?v=38`.
- Entrada: campo `entrada` en `lugares` (Gratis / De pago / Entrada libre…), visible en la lista de paradas y como etiqueta en la ficha. Sin precios en euros (cambian): comprobar los datos antes de publicar. `?v=41`.
- Precios (búsqueda web 2026-12-21, orientativos): Museo Fallero, Lonja, Torres de Serranos y de Quart 2 € (gratis domingos y festivos); Museu de les Ciències y Hemisfèric 8,70 €; Oceanogràfic desde ~35 €; Catedral ~12 € + Miguelete ~2 €; IVAM ~5 €. Fuentes: valencia.es, visitvalencia.com, taquilla.com. `?v=42`.
- Precio simple en `entrada` («2 €», «Gratis»…); los domingos gratis pasan al consejo. Nuevo campo `enlace` en `lugares` (botón en la ficha): Oceanogràfic → entradas.oceanografic.org. Pausa Contrapunto Les Arts (Palau de les Arts) con horario y «Reservar mesa» → restaurantecontrapuntolesarts.com/reservas/. `?v=43`.
- Fotos Unsplash ruta 4 (descargadas con permiso, `img/lugares/`): oceanografic-1 Sviatoslav Fedorov (belugas), -2 Victoria Nezh (tortuga), -3 Sona Balayan (medusa); museu-ciencies-1 Ming, -2 Andreas Conrad, -3 Thomas K; museo-fallero-1 Andreas Conrad. Faltan fotos de Bellas Artes, Palau de la Música, Gulliver, 2 más del Museo Fallero y de las pausas (Kiosko Bar, Contrapunto): no hay en Unsplash → Google Maps. Prompt mapa: `prompts/mapa-arte-ciencia.md`. `?v=44`.
- Fotos Bellas Artes (bellas-artes-1..3: fachada, sala de retablos, túnel) enviadas por Matteo. `?v=45`.
- Fotos Palau de la Música (palau-musica-1..3) enviadas por Matteo. `?v=46`.
- Fotos Parque Gulliver (parque-gulliver-1..3) enviadas por Matteo; sirven también para la ruta 5. `?v=47`.
- Fotos Museo Fallero 2 y 3 (sala de ninots, ninot de flores) enviadas por Matteo. `?v=48`.
- Mapa ilustrado ruta 4 (`img/mapas/arte-ciencia.webp`, ChatGPT) con pines medidos. Falta la versión vertical (móvil). `?v=49`.

## Sesión 6 (2026-12-22) — Ruta 5 «Del Turia al mar» en bici
- Itinerario (dictado por Matteo): Valencia Bikes (Paseo de la Pechina 32, alquiler) → Parque de Cabecera → (desayuno en Deleita Cafetería) → Puente de las Flores → Parque Gulliver → La Marina → (comida en Mercabanal, Cabanyal) → Playa de la Malvarrosa → (aperitivo en El Trompo). Zonas: Temprano / Mañana / Mediodía / Atardecer. Malvarrosa sale de la ruta (se cruza en bici).
- Nuevos en `data/rutas.json`: lugares `valencia-bikes` (desde 10 €, «Reservar bici») ; pausas `deleita`, `mercabanal`, `el-trompo`.
- `js/ruta.js`: modo `bici` en los tramos (Google Maps `bicycling`), icono de pausa `Aperitivo` y tramo final tras la última parada (`tramos[n-1]`), para el aperitivo. `?v=50`.
- Pendiente: confirmar direcciones de Deleita, Mercabanal y El Trompo (no salen en la web) y la web de reservas de Valencia Bikes; fotos; mapa ilustrado.
- Matteo confirma: alquiler de 24 h en Valencia Bikes (la bici se devuelve en Paseo de la Pechina al día siguiente). Pausas con datos de Google Maps enviados por Matteo: Deleita Cafetería, Mercabanyal (nombre corregido), El Trompo Restaurante Paella House (está en el paseo de la Malvarrosa, no en la Patacona: pendiente decidir la última parada).
- Matteo decide terminar en la Playa de la Malvarrosa (El Trompo está allí); se quita `playa-patacona`. `?v=51`.
- Fotos ruta 5 enviadas por Matteo (Google Maps / web): valencia-bikes, parque-cabecera, puente-flores, mercabanyal, el-trompo (3 cada una, `img/lugares/`). Faltan La Marina y Deleita. Comprobar derechos antes de publicar. `?v=52`.
- Mapa ilustrado ruta 5 (`img/mapas/turia-mar.webp`, ChatGPT) con pines medidos. Falta la versión vertical (móvil). `?v=53`.
- Fotos La Marina (2; se descarta una tercera porque era un render). Falta solo Deleita. `?v=55`.
- Ruta 6 «Valencia de noche» rehecha según Matteo: Horchatería Daniel (Mercado de Colón) → Plaza del Ayuntamiento → Atenea Sky Bar → Vermúdez → Apotheke → Mya (fin de semana), con Marina Beach Club como alternativa. Zonas: Tarde / Atardecer / Cena / Noche. Nuevos en `js/ruta.js`: modo `taxi`, icono de zona `noche`, pausa `Alternativa`. Portada: cinta y tarjeta actualizadas. Enlaces de reserva comprobados (también valenciabikes.com). Faltan fotos, mapa y confirmar ubicación exacta de los pines. `?v=56`.
- Apotheke: botón «Reservar» (apothekevlc.com, enviado por Matteo). Atenea Sky: entrada 8 € (dato de Matteo). `?v=57`.
- Fotos ruta 6 (18, enviadas por Matteo; comprobar derechos). `?v=58`.
- Consejo por ruta (`rutas[].consejos`) para lugares compartidos: Malvarrosa (ruta 5) y Plaza del Ayuntamiento (ruta 6). `?v=59`.
- Fotos que faltaban (Federal, La Pepica, Kiosko Turia, Contrapunto, Lonja, Plaza Redonda, Torres de Serranos), enviadas por Matteo. Pendientes: Deleita. `?v=60`.
- Mapa ilustrado ruta 6 (`img/mapas/noche.webp`, ChatGPT) con pines medidos. Falta la vertical. Deleita queda sin fotos (no hay). `?v=61`.
- Mapa vertical ruta 6 (`img/mapas/noche-movil.webp`). `?v=62`.
- Mapa vertical ruta 2 (`img/mapas/sabores-movil.webp`). `?v=63`.
- Mapa vertical ruta 3 (`img/mapas/ciutat-vella-movil.webp`). `?v=64`.
- Mapa vertical ruta 4 (`img/mapas/arte-ciencia-movil.webp`). `?v=65`.
- Mapa vertical ruta 5 (`img/mapas/turia-mar-movil.webp`): las 6 rutas tienen mapa horizontal y vertical. `?v=66`.
- Se quitan del repositorio los scripts Python (`herramientas/`, `scripts/`): el proyecto usa solo HTML, CSS y JavaScript. Siguen en el historial de git.

## Sesión 6 (cont.) — `libro.html`
- Libro en hojas A4 (portada, una hoja por lugar visitado, hoja final) con fotos y notas guardadas en el navegador; `js/libro.js`, `css/libro.css`, `fechaFoto` en `js/recuerdos.js`.
- PDF con `window.print()` y `@page`, sin librerías. Título y autor personalizables; `?ruta=id` limita el libro a una ruta; aviso para incluir lugares con foto o nota sin marcar.
- Sin foto propia se usa una de la guía, etiquetada «Foto de la guía». Probado con datos de prueba (luego borrados). PDF real probado por Matteo: correcto.
- Libro hojeable en pantalla (feedback de Matteo): doble página en escritorio y una en móvil, giro 3D en CSS, botones, teclado, toque y deslizamiento. El PDF no cambia. `?v=70`.
- Libro más dibujado (feedback de Matteo): tapa dura y cantos, filetes, papel con grano, cinta adhesiva, renglones, pegatinas de los monumentos y matasellos. `?v=72`.

## Consejos locales
- `consejos.html` + `css/consejos.css`: consejos de las rutas en cinco temas (Gratis, Comer y beber, Reserva antes, La mejor foto, Moverse), cada uno con foto y enlace a su ruta. Textos tomados de `data/rutas.json` y ajustados. `?v=74`.

## Privacidad
- `privacidad.html` + `css/privacidad.css`: qué se guarda en el navegador, cómo borrarlo y servicios externos (Google Fonts, Google Maps, webs de reservas, alojamiento). Comprobado contra `js/recuerdos.js`, `js/ruta.js` y `js/libro.js`. `?v=75`.

## README
- Borrador completo de `README.md` a partir de este historial. Por decisión del alumno, no incluye el proyecto manual ni la comparación. Pendiente: enlace al Figma, herramienta de las ilustraciones y código editado a mano.

## Corrección de la portada en móvil
- Problema encontrado por el alumno: al mover la tarjeta de la portada y estrechar la ventana, el texto quedaba girado y fuera de la pantalla. La animación se reiniciaba en tamaño móvil. Arreglo en `iniciarTarjetaPortada` (`js/main.js`) y `css/components.css`. `?v=77`.
- Segundo fallo encontrado al revisarlo: las fotos giradas del bloque «caos» ensanchaban la página 25 px en el móvil → `overflow-x: clip` en el bloque amarillo.

## Publicación en Vercel (2026-12-22)
- Web publicada por decisión del alumno en <https://the-city-file-vlc.vercel.app> con `vercel deploy --prod`. `.vercelignore` deja fuera documentación, prompts, prototipos y PNG originales. Comprobado: las 5 páginas y los 195 archivos (CSS, JS, datos e imágenes) responden bien.
- Pendiente: derechos de las fotos de Google Maps y otras webs; responsable y contacto en `privacidad.html`.

## Recarga de la portada
- Petición del alumno: al recargar, la portada empieza arriba y no en las rutas (`#rutas` quedaba en la dirección). `iniciarRecarga` en `js/main.js`. `?v=79`.

## Tamaños en móvil
- Petición del alumno: en el teléfono todo se veía grande, sobre todo la ficha de cada lugar. Por debajo de 768 px, las medidas en rem bajan al 90 %, con menos espacio entre secciones; ficha más baja (foto de 160 px en vez de 260), paradas y tarjetas de ruta más compactas. Solo en pantalla: ni el escritorio ni el PDF cambian. `?v=81`.
- Vercel bloqueó una publicación porque el autor del commit no tenía un email reconocido: se configura el email de Git en este proyecto.
