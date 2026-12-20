# Prompts — Ilustraciones isométricas de los monumentos

Ilustraciones para sustituir los pines de los lugares principales del mapa 3D (`prototipos/mapa-3d.html`). Deben tener el mismo estilo que la ilustración del mapa del Figma (PEC 3).

Los prompts están en inglés porque los generadores de imágenes dan mejores resultados en inglés.

## Cómo generarlas para que salgan coherentes

1. **Genera primero la Catedral** con el prompt base + su descripción. Repite hasta que te guste: será la **referencia de estilo** para todas las demás.
2. Para las demás, usa siempre la misma referencia:
   - **ChatGPT / DALL·E:** genera todas en la misma conversación y añade *"Same style, angle, lighting and scale as the previous image."*
   - **Midjourney:** añade `--sref <URL de la imagen de la Catedral>` y `--ar 1:1`.
   - **Otros (Leonardo, Firefly, Ideogram…):** sube la Catedral como imagen de referencia de estilo.
3. **Fondo:** pide fondo transparente. Si el generador no lo permite, usa fondo blanco liso y quítalo después (remove.bg, Photoshop o la función "Quitar fondo" de Vista Previa en Mac).
4. **Exporta en PNG, 1024 × 1024 px**, y guárdalas en `img/monumentos/` con el nombre indicado en cada una.

## Prompt base (va siempre al principio)

```
Isometric 3D miniature illustration of a single landmark building, viewed from a 30-degree elevated three-quarter angle, isolated on a transparent background, no ground plane except a small rounded tile of terracotta pavement and a few round green trees around the base. Warm Mediterranean palette: terracotta and orange roofs, cream and sand-colored stone walls, bright green round trees, turquoise water where relevant. Soft warm sunlight from the top left, gentle soft shadows, clean edges, highly detailed but readable at small size, tilt-shift toy-like look, consistent with a stylized city map illustration. No text, no labels, no people close-up, no frame, centered composition, square format.
```

## Monumentos

Añade al prompt base la descripción de cada lugar:

| # | Lugar | Archivo | Descripción a añadir |
|---|---|---|---|
| 1 | Catedral de Valencia | `catedral.png` | `Subject: Valencia Cathedral, a Gothic cathedral with the tall octagonal Micalet bell tower, Baroque main door, cream stone and orange-tiled dome.` |
| 2 | Torres de Serranos | `torres-serranos.png` | `Subject: Torres de Serranos in Valencia, a massive medieval Gothic city gate with two polygonal stone towers joined by a central arch, crenellated top, cream stone.` |
| 3 | Torres de Quart | `torres-quart.png` | `Subject: Torres de Quart in Valencia, two cylindrical 15th-century defensive stone towers with a gate between them, weathered stone with small cannonball holes.` |
| 4 | La Lonja de la Seda | `lonja.png` | `Subject: La Lonja de la Seda in Valencia, a Gothic civil building with a crenellated rectangular facade, square tower, ornate pointed-arch doors, small orange-tree courtyard.` |
| 5 | Mercado Central | `mercado-central.png` | `Subject: Mercado Central of Valencia, a large Valencian Art Nouveau market hall with iron and glass domes, colorful ceramic tiles, a parrot weathervane on the main dome.` |
| 6 | Mercado de Colón | `mercado-colon.png` | `Subject: Mercado de Colón in Valencia, an Art Nouveau market with a red brick facade, colorful mosaic tiles and a large iron and glass roof structure, cafe tables in front.` |
| 7 | Ciudad de las Artes y las Ciencias | `ciudad-artes.png` | `Subject: City of Arts and Sciences in Valencia by Santiago Calatrava, the white futuristic Hemisfèric eye-shaped building and the Palau de les Arts with its curved white shell, surrounded by shallow turquoise pools.` |
| 8 | Oceanogràfic | `oceanografic.png` | `Subject: Oceanogràfic aquarium in Valencia, white water-lily-shaped curved concrete roof building, surrounded by turquoise pools.` |
| 9 | Museo de Bellas Artes | `bellas-artes.png` | `Subject: Museo de Bellas Artes of Valencia, a classical building with a blue-tiled dome and cream stone facade next to green gardens.` |
| 10 | Estadio de Mestalla | `mestalla.png` | `Subject: Mestalla football stadium in Valencia, a steep compact stadium with orange and white stands, bright green pitch visible from above, small floodlights.` |
| 11 | Bioparc Valencia | `bioparc.png` | `Subject: Bioparc Valencia zoo, a lush African savanna enclosure with acacia trees, a small giraffe and an elephant, rocks and a wooden entrance gate.` |
| 12 | Jardín del Turia | `jardin-turia.png` | `Subject: a section of the Turia Garden in Valencia, an old riverbed turned park with palm trees, round green trees, a winding path, a small fountain and a historic stone bridge crossing over it.` |
| 13 | Parque Gulliver | `gulliver.png` | `Subject: Gulliver Park in Valencia, a giant lying Gulliver figure turned into a playground with slides and ramps, surrounded by trees.` |
| 14 | Playa de la Malvarrosa | `malvarrosa.png` | `Subject: Malvarrosa beach in Valencia, golden sand with a few striped umbrellas, palm trees along a promenade, gentle turquoise waves.` |
| 15 | Playa de las Arenas | `las-arenas.png` | `Subject: Las Arenas beach in Valencia, a white historic beach club building (balneario) with palm trees and a paella restaurant terrace by the sand.` |
| 16 | Barrio del Carmen | `carmen.png` | `Subject: a small block of Barrio del Carmen in Valencia, narrow street with old colorful houses, wrought-iron balconies with plants, colorful street art on walls, bar terraces with warm lights.` |
| 17 | Ruzafa | `ruzafa.png` | `Subject: a small corner block of Ruzafa in Valencia, modernist residential buildings with balconies, trendy cafe terraces, bicycles and potted plants, warm evening lights.` |

## Variante sin fondo (si el generador no admite transparencia)

Sustituye en el prompt base `isolated on a transparent background` por:

```
isolated on a plain pure white background (#FFFFFF), no shadows reaching the edges
```

## Ejemplo completo (Catedral)

```
Isometric 3D miniature illustration of a single landmark building, viewed from a 30-degree elevated three-quarter angle, isolated on a transparent background, no ground plane except a small rounded tile of terracotta pavement and a few round green trees around the base. Warm Mediterranean palette: terracotta and orange roofs, cream and sand-colored stone walls, bright green round trees, turquoise water where relevant. Soft warm sunlight from the top left, gentle soft shadows, clean edges, highly detailed but readable at small size, tilt-shift toy-like look, consistent with a stylized city map illustration. No text, no labels, no people close-up, no frame, centered composition, square format. Subject: Valencia Cathedral, a Gothic cathedral with the tall octagonal Micalet bell tower, Baroque main door, cream stone and orange-tiled dome.
```
