"""
Optimiza las fotos de la portada (Unsplash, exportadas del Figma de la PEC 3)
desde ~/Desktop/citylife-fotos/ a img/portada/NOMBRE-800.webp y NOMBRE-1400.webp.

    python3 scripts/optimizar-portada.py
"""
from pathlib import Path
from PIL import Image, ImageOps

ORIGEN = Path.home() / "Desktop" / "citylife-fotos"
DESTINO = Path(__file__).resolve().parent.parent / "img" / "portada"

# archivo original → nombre descriptivo (autor en Unsplash entre paréntesis)
FOTOS = {
    "claudio-schwarz-pY7WBkQMK-c-unsplash.jpg": "palau-de-les-arts",       # Claudio Schwarz
    "juan-gomez-oKk6gBBgZ4c-unsplash.jpg": "mercado-central",              # Juan Gómez
    "jonny-james-TE0leJlNX8Y-unsplash.jpg": "naranjos",                    # Jonny James
    "juan-puyo-SZvm8bhmDIM-unsplash.jpg": "torres-de-serranos",            # Juan Puyo
    "dayso-Q-hAlm-YrYc-unsplash.jpg": "farola-centro",                     # Dayso
    "marco-de-luca-XfBPXHT7W08-unsplash.jpg": "mercado-de-colon",          # Marco de Luca
    "isaac-maffeis-J-WT9Zb0Dac-unsplash.jpg": "fallas-calle",              # Isaac Maffeis
    "tom-podmore-K358aM-cPRA-unsplash.jpg": "plaza-del-ayuntamiento",      # Tom Podmore
    "travelnow-or-crylater-7b0EXl2NaE8-unsplash.jpg": "vistas-ciutat-vella",  # Travelnow.or.crylater
    "marcelo-KSEFTfoH-ag-unsplash.jpg": "falla-monumento",                 # Marcelo
    "alain-rouiller-G1lWLj2uEn0-unsplash.jpg": "paseo-maritimo",           # Alain Rouiller
    "alain-rouiller-dbARICI_hYc-unsplash.jpg": "paseo-palmeras",           # Alain Rouiller
}

DESTINO.mkdir(parents=True, exist_ok=True)
total = 0
for original, nombre in FOTOS.items():
    imagen = ImageOps.exif_transpose(Image.open(ORIGEN / original)).convert("RGB")
    for ancho in (800, 1400):
        copia = imagen.copy()
        copia.thumbnail((ancho, ancho * 2), Image.LANCZOS)
        salida = DESTINO / f"{nombre}-{ancho}.webp"
        copia.save(salida, "WEBP", quality=78, method=6)
        total += salida.stat().st_size
print(f"{len(FOTOS) * 2} archivos, {total / 1024 / 1024:.1f} MB en {DESTINO}")
