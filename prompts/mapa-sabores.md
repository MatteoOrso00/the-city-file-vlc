# Prompt — Mapa ilustrado de «Sabores de Valencia» (ruta 02)

Para ChatGPT (generación de imagen). Mismo método que el mapa de «Valencia en un día»: un prompt en inglés, sin texto en la imagen, y las paradas en posiciones fijas (en %) para poder colocar los pines encima.

**Antes de pegar el prompt:** sube `img/mapas/imprescindibles.png` como referencia de estilo (o pégalo en la misma conversación donde se hizo ese mapa).

## 1. Versión horizontal (escritorio) — 1536 × 1024

```
The attached image is the STYLE REFERENCE: a playful hand-drawn comic map of Valencia that I made for another route. Draw a NEW map for a different route in exactly the same style: same colors, same line work, same cute toy-like buildings, same soft paper background, same margins around the edges.

Format: landscape 3:2 (1536 x 1024).

Theme: a FOOD route through Valencia, from breakfast to dinner, all on foot in the city center. The mood goes from morning light on the left to a warm evening glow on the right.

Draw exactly 4 stops, each as a small cute building with a big, clearly readable food symbol on it or next to it. Positions are percentages of the image width and height, measured from the top-left corner:

1. (32% from left, 28% from top) — an old traditional horchata bar: small historic facade with blue and white tiles, a big glass of white horchata and two long golden fartons (sweet buns) on a little table outside. Next to it, the bell tower of a small church.
2. (16% from left, 38% from top) — a tiny old-fashioned tapas bar with a narrow counter and a hot grill: grilled sardines, a small clay dish of garlic prawns and sautéed mushrooms.
3. (62% from left, 62% from top) — an Italian gelato shop: a giant gelato cone with three colorful scoops on top of the shop, a small crepe and a brioche filled with ice cream.
4. (80% from left, 74% from top) — a cozy modern wine bar at dusk with warm lights in the windows, a terrace table with two glasses of red wine and a slice of dark chocolate cake.

Path: ONE single orange dashed footpath that connects the stops in order 1 → 2 → 3 → 4 and nothing else. The path from 1 to 2 is very short. The path from 2 to 3 is the longest: it goes south through the old town streets and then along a wide tree-lined boulevard. The path from 3 to 4 is short.

Background (small, simple, never bigger than the stops):
- Around stops 1 and 2: the old town with terracotta roofs, the dome of the Central Market and the Gothic Silk Exchange near stop 2, and a small Gothic cathedral bell tower in the distance at the top.
- Between 2 and 3: a big square with a fountain along the path (Plaza del Ayuntamiento).
- Around stops 3 and 4: wider elegant streets with rows of trees and an Art Nouveau market hall with iron and colorful ceramic details.
- Top right corner: a slice of the old Turia riverbed as a green park with trees and a bike lane (NO water in it).
- A few small people walking and eating, orange trees, one smiling sun at the top left.

Keep it airy: half as many houses and trees as you would normally draw, so the path and the 4 stops are the first thing you see.

Strict rules: NO text, NO letters, NO numbers, NO labels, NO signs with words, NO map legend, NO compass with letters. Do not add other stops or other paths. Leave empty margins around the edges like in the reference.
```

## 2. Versión vertical (móvil) — 1122 × 1402

Pegar en la misma conversación, después de la horizontal:

```
Now make a VERTICAL version of the same map for mobile: portrait format 1122 x 1402, same style, same 4 stops with the same food symbols, same single orange dashed path in the same order, going from the top to the bottom.

New positions (percent of width, percent of height, from the top-left corner):
1. horchata bar — (55%, 15%)
2. tapas bar with the grill — (25%, 25%)
3. gelato shop — (60%, 62%)
4. wine bar at dusk — (72%, 82%)

The long path from 2 to 3 crosses the square with the fountain halfway down. Keep the Turia park as a green strip on the top right. Same strict rules: no text, no numbers, no labels, empty margins around the edges.
```

## Después

1. Guarda las imágenes como `img/mapas/sabores.png` y `img/mapas/sabores-movil.png`.
2. Claude las convierte a webp y mide la posición real de cada pin para `data/rutas.json` (campo `mapa`).
