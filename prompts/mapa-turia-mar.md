# Prompt — Mapa ilustrado de «Del Turia al mar» (ruta 05)

Para ChatGPT (generación de imagen). Mismo método que las rutas 01–04: prompt en inglés, sin texto en la imagen, paradas en posiciones fijas (en %) para colocar los pines encima.

**Antes de pegar el prompt:** sube `img/mapas/imprescindibles.png` y `img/mapas/arte-ciencia.png` como referencia de estilo.

## 1. Versión horizontal (escritorio) — 1536 × 1024

```
The attached images are the STYLE REFERENCE: two playful hand-drawn comic maps of Valencia that I made for other routes. Draw a NEW map for a different route in exactly the same style: same colors, same line work, same cute toy-like buildings, same floating island shape with soft wavy edges, same warm background and margins.

Format: landscape 3:2 (1536 x 1024).

Theme: a one-day BIKE route through Valencia, from the start of the old Turia riverbed to the sea. The old riverbed is a long green park (NO water in it) that crosses the map from the left edge towards the bottom-right, with trees, palm trees, lawns and an orange asphalt bike lane. On the right side of the map there is the Mediterranean sea (turquoise, with small waves) with a long golden sandy beach along the coast and a harbour with sailing boats at the bottom right. Bright sunny day.

Draw exactly 6 stops, each as a clearly recognizable landmark, a bit bigger than the trees around it. Positions are percentages of the image width and height, measured from the top-left corner:

1. (24% from left, 28% from top) — Bike rental shop: a small friendly shop on the edge of the green riverbed with a striped awning and a row of colorful city bikes parked outside.
2. (9% from left, 42% from top) — Parque de Cabecera: the start of the riverbed park, with a small lake with little rowing boats, a small hill with pine trees and a tiny wooden bridge.
3. (40% from left, 48% from top) — Puente de las Flores: a long low bridge crossing the green riverbed, completely covered with pots of bright pink and red flowers along both sides.
4. (55% from left, 64% from top) — Parque Gulliver: a GIANT man lying on his back on the grass, seen from above, with his body turned into a playground: slides on his arms and legs, ramps, ropes and tiny children climbing on him.
5. (76% from left, 80% from top) — La Marina: the harbour with many white sailing boats on the turquoise water, wooden docks, and a modern white building with long flat terraces stacked like floating white decks.
6. (86% from left, 34% from top) — Playa de la Malvarrosa: a wide golden beach with colorful umbrellas and towels, a promenade with tall palm trees and the turquoise sea.

Three small break stops, drawn SMALLER than the 6 landmarks:
- Breakfast at (12% from left, 22% from top): a tiny café terrace next to the lake park, with a small table, a coffee cup and a croissant.
- Lunch at (80% from left, 56% from top): a small market-style restaurant in a neighbourhood of low colorful houses with tiled facades near the beach, with a table and a plate of seafood.
- Aperitivo at (82% from left, 20% from top): a small seafront restaurant terrace on the beach promenade, with a table, two drinks and a big paella pan.

Path: ONE single orange dashed BIKE path (draw a tiny bicycle on it once or twice) that connects the stops in order 1 → 2 → breakfast → 3 → 4 → 5 → lunch → 6 → aperitivo, and nothing else. From 1 to 2 it goes left inside the riverbed; from 2 it turns back and runs inside the green riverbed to 3 and 4; after 4 it leaves the riverbed and follows a straight wide avenue with a bike lane to the harbour (5); then it goes north along the coast, to the lunch stop and up the beach promenade to 6 and the aperitivo.

Background (small, simple, never bigger than the stops):
- On both sides of the green riverbed: rows of small city blocks with terracotta and white roofs, a few orange trees, a few people cycling.
- One smiling sun at the top right, over the sea.

Keep it airy: half as many houses and trees as you would normally draw, so the path and the 6 stops are the first thing you see.

Strict rules: NO text, NO letters, NO numbers, NO labels, NO signs with words, NO map legend, NO compass with letters. Do not add other stops or other paths. Leave empty margins around the edges like in the references.
```

## 2. Versión vertical (móvil) — 1122 × 1402

Pegar en la misma conversación, después de la horizontal:

```
Now make a VERTICAL version of the same map for mobile: portrait format 1122 x 1402, same style, same 6 landmarks, same 3 break stops and the same single orange dashed bike path in the same order. The green riverbed now runs from the top-left down to the middle of the map in gentle curves, and the sea with the beach and the harbour is a vertical strip along the right side.

New positions (percent of width, percent of height, from the top-left corner):
1. Bike rental shop — (48%, 16%)
2. Parque de Cabecera (lake with boats) — (18%, 9%)
breakfast — café by the lake — (36%, 5%)
3. Puente de las Flores (bridge with flowers) — (28%, 32%)
4. Parque Gulliver (giant lying man) — (42%, 48%)
5. La Marina (harbour, white boats) — (64%, 84%)
lunch — market restaurant near the beach — (68%, 66%)
6. Playa de la Malvarrosa (beach, umbrellas) — (80%, 46%)
aperitivo — seafront terrace with paella — (74%, 34%)

Same strict rules: no text, no numbers, no labels, empty margins around the edges.
```

## Después

1. Guarda las imágenes como `img/mapas/turia-mar.png` y `img/mapas/turia-mar-movil.png` (o en el Escritorio).
2. Claude las convierte a webp y mide la posición real de cada pin y de las pausas (`deleita`, `mercabanal`, `el-trompo`) para `data/rutas.json` (campo `mapa`).
