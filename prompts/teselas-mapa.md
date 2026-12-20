# Prompts — Teselas del mapa ilustrado de Valencia

Método inspirado en *Isometric NYC*: la ciudad se renderiza en 3D (vista isométrica, sin perspectiva) a partir de datos de OpenStreetMap y cada tesela se **redibuja con IA** en el estilo de la ilustración del Figma (PEC 3). Después las teselas se unen en un mapa navegable.

- **Teselas base:** `teselas/base/tesela_FF_CC.png` (FF = fila, CC = columna), 1024 × 1024 px.
- **Solape:** cada tesela comparte 128 px con la de al lado (sirve para unirlas sin cortes).
- **Resultado:** guardar cada tesela redibujada en `teselas/ilustradas/` con **el mismo nombre**.

## Cómo hacerlo (ChatGPT o Gemini)

1. Abre una conversación nueva.
2. Sube **dos imágenes**:
   - **Imagen 1 — referencia de estilo:** la ilustración del mapa del Figma (PEC 3).
   - **Imagen 2 — tesela base:** por ejemplo `teselas/base/tesela_00_00.png`.
3. Pega el prompt de abajo.
4. Descarga el resultado y guárdalo como `teselas/ilustradas/tesela_00_00.png`.
5. **Para las siguientes teselas sigue en la misma conversación.** Sube solo la nueva tesela base y escribe: *"Same style as before. Now redraw this tile."* Así el estilo se mantiene igual.

## Zona centro (12 teselas)

`teselas/guia.jpg` muestra qué zona es cada tesela (4 columnas × 3 filas). Orden recomendado: fila por fila, de izquierda a derecha (`00_00`, `00_01`, `00_02`, `00_03`, `01_00`…), siempre en la **misma conversación** de Gemini. Si la conversación se alarga mucho y el estilo empieza a cambiar, abre una nueva y vuelve a subir la referencia del Figma **y una tesela ya terminada** como ejemplo.

## Prompt principal

```
Image 1 is the STYLE REFERENCE: an isometric illustrated map of Valencia.
Image 2 is a MAP TILE rendered in 3D from real map data.

Redraw Image 2 in exactly the visual style of Image 1.

Strict rules:
- Keep the layout of Image 2 EXACTLY: every street, square, park, river bed and building block stays in the same position, with the same size and shape. Do not move, add or remove streets or blocks.
- Keep the same camera angle and the same scale as Image 2.
- Turn the simple 3D blocks into detailed Mediterranean buildings like in Image 1: terracotta tiled roofs, cream and sand stone facades, small windows and balconies, inner courtyards.
- Parks become lush green areas with round trees and palm trees, like in Image 1. Water is turquoise.
- Large beige empty areas are the Valencian HUERTA: draw them as small green and brown farm fields with a few farmhouses, not as desert.
- Near the Ciutat de les Arts i les Ciències (white futuristic buildings) the turquoise ponds are real water: keep them.
- The old Turia river bed is a long PARK (trees, paths, sports fields). Never draw water or a canal inside it.
- Same colors, lighting (warm sun from the top left) and level of detail as Image 1.
- The illustration must fill the whole square edge to edge: no border, no frame, no vignette, no sky, no white background, no rounded corners.
- No text, no labels, no pins, no icons, no people in the foreground.
- Output a square image, same size as Image 2 (1024 × 1024).
```

## Si el resultado no respeta la planta

Añade al final:

```
The street layout is the most important thing. Trace over Image 2: the result must overlay perfectly on top of it.
```

## Si cambia el estilo entre teselas

```
Use exactly the same colors, roof style, tree style and line thickness as the previous tile you made.
```
