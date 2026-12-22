# The City FILE.VLC — Proyecto con IA (PEC 6)

Guía web de Valencia pensada para el móvil: eliges una de seis rutas, guardas una foto y una nota en cada parada y te llevas tu propio libro en PDF. Proyecto hecho con herramientas de inteligencia artificial.

- **Diseño Figma (PEC 3):** _pendiente de añadir enlace_
- **Web publicada:** <https://the-city-file-vlc.vercel.app>

## Páginas

| Página | Contenido |
|---|---|
| [`index.html`](index.html) | Portada, cómo funciona, las 6 rutas y vista previa del libro |
| [`ruta.html`](ruta.html) | Itinerario por zonas, mapa ilustrado y ficha de cada parada con foto y nota |
| [`libro.html`](libro.html) | Libro que se hojea en pantalla y se guarda en PDF |
| [`consejos.html`](consejos.html) | Consejos locales en cinco temas |
| [`privacidad.html`](privacidad.html) | Qué se guarda, dónde y cómo borrarlo |

Hecho solo con HTML, CSS y JavaScript, sin librerías. Las fotos y notas se guardan en el navegador del usuario (`localStorage` e IndexedDB).

## Cómo verlo en local

Las rutas se cargan desde un archivo JSON, así que hace falta un servidor (con doble clic no funciona). Por ejemplo, desde la carpeta del proyecto:

```bash
python3 -m http.server 8080
```

Después, abrir `http://localhost:8080`.

## Estructura del proyecto

```
/
├── *.html          Páginas del sitio
├── css/            Variables, base, layout, componentes y estilos de cada página
├── js/             Interacciones, rutas, libro y almacén de recuerdos
├── data/           Rutas, lugares y pausas (JSON)
├── img/            Fotos, mapas e ilustraciones
├── prompts/        Prompts de las imágenes
├── prototipos/     Mapas 3D descartados
├── agents/         Agentes de IA
├── skills/         Ajustes y comprobaciones
├── PLAN.md         Historial completo del proceso
└── README.md
```

## Herramientas de IA utilizadas

| Herramienta | Uso |
|---|---|
| Claude Code (Opus 5.5, Opus 5.6 y Sonnet 5.6) | Planificación, código, textos, prompts de imagen, revisión en el navegador y documentación |
| ChatGPT (generación de imagen) | Mapas ilustrados de las 6 rutas, en horizontal y vertical |
| Gemini (generación de imagen) | Pruebas de mapa, descartadas |

Las 17 ilustraciones de monumentos también se generaron con IA: _pendiente de indicar la herramienta_.

## Proceso de trabajo con IA

El trabajo se organizó con **agentes** (roles con tareas concretas, ver [`agents/`](agents/)) y **skills** (ajustes que se aplican al proyecto, ver [`skills/`](skills/)). En la práctica, cada parte siguió el mismo ciclo: el alumno decide o pide un cambio, la IA lo genera, se revisa en el navegador y se corrige.

Tres momentos que cambiaron el proyecto:

1. **El mapa 3D se abandonó.** Tras seis prototipos y una prueba con teselas dibujadas por IA, era demasiado complejo para el resultado que daba. Se sustituyó por un mapa ilustrado para cada ruta.
2. **Los itinerarios pasaron a ser fijos.** Primero las paradas se podían reordenar arrastrando. El alumno decidió fijar el orden, porque depende de los horarios y las distancias.
3. **Las rutas las rehizo el alumno.** Las primeras propuestas de la IA tenían fallos, como una ruta de «medio día» que incluía El Palmar, a 20 km.

## Prompts principales

Peticiones del alumno a Claude Code, recogidas en [`PLAN.md`](PLAN.md):

| Petición | Resultado |
|---|---|
| «Acerca el mapa al estilo de la ilustración» | Segunda versión del mapa 3D (descartado después) |
| «Resalta los edificios de los monumentos con un color especial» | Cuarta versión del mapa 3D (descartado después) |
| «Que se mueva al tocarla, que se pueda desplazar» | Tarjeta de la portada que se arrastra y se lanza |
| «La nav bar, hagámosla más grande» | Header más alto y ancho |
| «Me gustaba el itinerario a la derecha» | Diseño final de la página de ruta en escritorio |

Prompts completos para generar imágenes:

- [Ilustraciones de los monumentos](prompts/ilustraciones-monumentos.md)
- Mapas: [Sabores](prompts/mapa-sabores.md), [Ciutat Vella](prompts/mapa-ciutat-vella.md), [Arte y futuro](prompts/mapa-arte-ciencia.md), [Del Turia al mar](prompts/mapa-turia-mar.md) y [Valencia de noche](prompts/mapa-noche.md)
- [Teselas del mapa](prompts/teselas-mapa.md) (descartadas)

## Partes generadas con IA

- **Código:** el HTML, el CSS y el JavaScript de las cinco páginas.
- **Textos:** redacción de la web, a partir de las indicaciones y los datos del alumno.
- **Imágenes:** los mapas de las rutas y las ilustraciones de los monumentos. Las fotos no están generadas con IA.
- **Documentación:** `PLAN.md`, agentes, skills, prompts y el borrador de este README.

### Errores de la IA corregidos durante el proceso

- La nota «¡Muéveme!» quedaba cortada al llevar la tarjeta al borde. Lo detectó el alumno.
- El texto blanco sobre naranja no tenía contraste suficiente: los botones pasaron a texto negro.
- El mapa ilustrado ensanchaba toda la página en el móvil.
- La playa de la Malvarrosa aparecía dentro del mar por una coordenada equivocada.
- El primer mapa de Gemini tenía la geografía mal y convertía el Turia en canales de agua.

## Cambios realizados manualmente

Aportaciones del alumno registradas en `PLAN.md`:

- **Concepto:** la idea de la guía con libro de recuerdos, nacida de un viaje al Algarve.
- **Contenido:** elección de sitios y recorridos, pausas y consejos.
- **Imágenes:** generación de las ilustraciones y los mapas con los prompts, y selección de fotos.
- **Revisión:** pruebas del sitio y del PDF, y decisiones de diseño en cada entrega.

**Código editado a mano:** _pendiente de completar por el alumno._

## Fotografías

- **Unsplash:** portada, libro y parte de las paradas. Los autores de las fotos de paradas y del libro están en [`PLAN.md`](PLAN.md).
- **Google Maps y otras webs:** locales y lugares sin fotos en Unsplash. Pertenecen a sus autores y aquí se usan solo con fines académicos. Antes de publicar la web hay que revisar sus derechos o sustituirlas.
