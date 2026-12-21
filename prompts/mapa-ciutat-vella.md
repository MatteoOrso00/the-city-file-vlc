# Prompt — Mapa ilustrado de «Ciutat Vella a pie» (ruta 03)

Para ChatGPT (generación de imagen). Mismo método que las rutas 01 y 02: prompt en inglés, sin texto en la imagen, paradas en posiciones fijas (en %) para colocar los pines encima.

**Antes de pegar el prompt:** sube `img/mapas/imprescindibles.png` y `img/mapas/sabores.png` como referencia de estilo.

## 1. Versión horizontal (escritorio) — 1536 × 1024

```
The attached images are the STYLE REFERENCE: two playful hand-drawn comic maps of Valencia that I made for other routes. Draw a NEW map for a different route in exactly the same style: same colors, same line work, same cute toy-like buildings, same floating island shape with soft wavy edges, same warm background and margins.

Format: landscape 3:2 (1536 x 1024).

Theme: a walking route through the medieval old town of Valencia, entering through one gate of the old city wall and leaving through the other. Morning light.

Draw exactly 6 stops, each as a clearly recognizable landmark, a bit bigger than the houses around it. Positions are percentages of the image width and height, measured from the top-left corner:

1. (60% from left, 18% from top) — Torres de Serranos: a massive medieval Gothic city gate with two tall polygonal stone towers joined by a central part with a big pointed arch and fine Gothic tracery, crenellated top.
2. (35% from left, 32% from top) — Barrio del Carmen: a tangle of narrow colorful streets with balconies, plants, small street-art murals on the walls and a tiny café terrace.
3. (72% from left, 42% from top) — Plaza de la Virgen: a sunny square with a round fountain with a reclining bronze figure, the Baroque basilica with a blue-tiled dome, and the back of the Gothic cathedral.
4. (64% from left, 72% from top) — Plaza Redonda: a small perfectly ROUND square seen from above, closed by a ring of cream three-storey houses with balconies, little craft stalls in the middle, and a slender Baroque church bell tower behind it.
5. (38% from left, 72% from top) — Lonja de la Seda: a Gothic stone building with a crenellated facade, a square tower and an ornate pointed door, with a small courtyard of orange trees. Right next to it, the Central Market with its iron and glass dome.
6. (14% from left, 50% from top) — Torres de Quart: two massive CYLINDRICAL stone towers with crenellated tops and a gate between them, the stone visibly marked with small cannonball holes.

Lunch stop: a small tapas bar terrace with a plate of croquettes on a table at (48% from left, 82% from top), between the Lonja and the Central Market. Draw it smaller than the 6 landmarks.

Path: ONE single orange dashed footpath through the narrow streets that connects the stops in order 1 → 2 → 3 → 4 → 5 → lunch → 6, and nothing else. The path makes a loop through the old town and ends at the second gate on the left.

Background (small, simple, never bigger than the stops):
- Along the top edge, behind the Torres de Serranos: the old Turia riverbed as a long green park with trees and a bike lane (NO water in it), with an old stone bridge.
- Everywhere else: terracotta roofs of the old town, small squares, orange trees, a few people walking, one smiling sun at the top left.

Keep it airy: half as many houses and trees as you would normally draw, so the path and the 6 stops are the first thing you see.

Strict rules: NO text, NO letters, NO numbers, NO labels, NO signs with words, NO map legend, NO compass with letters. Do not add other stops or other paths. Leave empty margins around the edges like in the references.
```

## 2. Versión vertical (móvil) — 1122 × 1402

Pegar en la misma conversación, después de la horizontal:

```
Now make a VERTICAL version of the same map for mobile: portrait format 1122 x 1402, same style, same 6 landmarks, same lunch stop and the same single orange dashed path in the same order, going from the top to the bottom.

New positions (percent of width, percent of height, from the top-left corner):
1. Torres de Serranos — (60%, 12%)
2. Barrio del Carmen — (28%, 25%)
3. Plaza de la Virgen — (72%, 37%)
4. Plaza Redonda — (65%, 57%)
5. Lonja de la Seda with the Central Market — (32%, 66%)
lunch — tapas terrace with croquettes — (55%, 76%)
6. Torres de Quart — (25%, 87%)

Keep the green Turia park along the top edge. Same strict rules: no text, no numbers, no labels, empty margins around the edges.
```

## Después

1. Guarda las imágenes como `img/mapas/ciutat-vella.png` y `img/mapas/ciutat-vella-movil.png` (o en el Escritorio).
2. Claude las convierte a webp y mide la posición real de cada pin y de la pausa para `data/rutas.json` (campo `mapa`).
