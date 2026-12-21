# Prompt — Mapa ilustrado de «Arte y futuro» (ruta 04)

Para ChatGPT (generación de imagen). Mismo método que las rutas 01, 02 y 03: prompt en inglés, sin texto en la imagen, paradas en posiciones fijas (en %) para colocar los pines encima.

**Antes de pegar el prompt:** sube `img/mapas/imprescindibles.png` y `img/mapas/ciutat-vella.png` como referencia de estilo.

## 1. Versión horizontal (escritorio) — 1536 × 1024

```
The attached images are the STYLE REFERENCE: two playful hand-drawn comic maps of Valencia that I made for other routes. Draw a NEW map for a different route in exactly the same style: same colors, same line work, same cute toy-like buildings, same floating island shape with soft wavy edges, same warm background and margins.

Format: landscape 3:2 (1536 x 1024).

Theme: a one-day walking route along the old Turia riverbed of Valencia, from a classic art museum to the futuristic City of Arts and Sciences. The old riverbed is a long green park (NO water in it) that crosses the whole map diagonally, from the top-left corner to the bottom-right corner, with trees, palm trees, lawns, a bike lane and a few old stone bridges crossing it. Bright sunny day.

Draw exactly 6 stops, each as a clearly recognizable landmark, a bit bigger than the trees around it. Positions are percentages of the image width and height, measured from the top-left corner:

1. (12% from left, 22% from top) — Museo de Bellas Artes: a large cream stone Baroque building with a big blue-tiled dome in the middle, on the edge of the green riverbed, with a stone bridge in front of it.
2. (38% from left, 48% from top) — Palau de la Música: a modern concert hall with a long, tall barrel-vaulted GLASS gallery like a giant greenhouse, with a rectangular pond and palm trees in front of it, inside the green riverbed.
3. (50% from left, 60% from top) — Parque Gulliver: a GIANT man lying on his back on the grass, seen from above, with his body turned into a playground: slides on his arms and legs, ramps, ropes and tiny children climbing on him.
4. (68% from left, 40% from top) — Museo Fallero: a simple low cream building with a garden, and in front of it two or three big colorful papier-mâché Fallas figures (cartoon characters with big heads and bright clothes), like giant toys.
5. (76% from left, 72% from top) — Museu de les Ciències: a very long WHITE building that looks like the skeleton of a whale, with repeated white ribs and big glass windows, next to a shallow turquoise pool. Next to it, a smaller white building shaped like a giant EYE with an eyelid, reflected in the water.
6. (88% from left, 84% from top) — Oceanogràfic: a white building with a roof shaped like a water lily (curved white petals), surrounded by round blue pools with two dolphins jumping.

Two small break stops, drawn SMALLER than the 6 landmarks:
- Breakfast at (26% from left, 36% from top): a tiny kiosk bar with a striped awning in the middle of the green riverbed, with two small tables under the trees, a coffee cup and a toast.
- Lunch at (58% from left, 76% from top): a small restaurant terrace with a table and tapas plates at the foot of a huge white futuristic opera house shaped like a helmet with a long white feather on top.

Path: ONE single orange dashed footpath that connects the stops in order 1 → breakfast → 2 → 3 → 4 → lunch → 5 → 6, and nothing else. It runs mostly inside the green riverbed, following it from the top-left to the bottom-right.

Background (small, simple, never bigger than the stops):
- On both sides of the green riverbed: rows of small city blocks with terracotta and white roofs, a few orange trees, a few people walking and cycling.
- One smiling sun at the top right.

Keep it airy: half as many houses and trees as you would normally draw, so the path and the 6 stops are the first thing you see.

Strict rules: NO text, NO letters, NO numbers, NO labels, NO signs with words, NO map legend, NO compass with letters. Do not add other stops or other paths. Leave empty margins around the edges like in the references.
```

## 2. Versión vertical (móvil) — 1122 × 1402

Pegar en la misma conversación, después de la horizontal:

```
Now make a VERTICAL version of the same map for mobile: portrait format 1122 x 1402, same style, same 6 landmarks, same 2 break stops and the same single orange dashed path in the same order, going from the top to the bottom. The green riverbed now runs from the top-left down to the bottom, in gentle curves.

New positions (percent of width, percent of height, from the top-left corner):
1. Museo de Bellas Artes — (25%, 10%)
breakfast — kiosk bar in the riverbed — (42%, 21%)
2. Palau de la Música (glass gallery) — (60%, 31%)
3. Parque Gulliver (giant lying man) — (35%, 44%)
4. Museo Fallero (Fallas figures) — (72%, 52%)
lunch — terrace by the white opera house — (35%, 64%)
5. Museu de les Ciències (whale skeleton) with the eye building — (64%, 75%)
6. Oceanogràfic (water lily roof, dolphins) — (38%, 88%)

Same strict rules: no text, no numbers, no labels, empty margins around the edges.
```

## Después

1. Guarda las imágenes como `img/mapas/arte-ciencia.png` y `img/mapas/arte-ciencia-movil.png` (o en el Escritorio).
2. Claude las convierte a webp y mide la posición real de cada pin y de las pausas (`cafe-turia`, `contrapunto`) para `data/rutas.json` (campo `mapa`).
