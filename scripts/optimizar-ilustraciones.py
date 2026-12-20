"""
Convierte las ilustraciones originales (PNG 1024 px, ~1,6 MB) a WebP ligeros para la web.

    python3 scripts/optimizar-ilustraciones.py ~/Desktop/monumentos

Genera en img/monumentos/:
  - nombre-pin.webp   (256 px, para los pines del mapa)
  - nombre.webp       (640 px, para las tarjetas y las fichas)
"""
import sys
from pathlib import Path
from PIL import Image

origen = Path(sys.argv[1]).expanduser()
destino = Path(__file__).resolve().parent.parent / "img" / "monumentos"
destino.mkdir(parents=True, exist_ok=True)

for png in sorted(origen.glob("*.png")):
    im = Image.open(png).convert("RGBA")
    im = im.crop(im.getbbox())  # recorta el espacio transparente sobrante
    for sufijo, lado, calidad in (("-pin", 256, 82), ("", 640, 80)):
        copia = im.copy()
        copia.thumbnail((lado, lado), Image.LANCZOS)
        salida = destino / f"{png.stem}{sufijo}.webp"
        copia.save(salida, "WEBP", quality=calidad, method=6)
    print(f"{png.stem}: {(destino / (png.stem + '.webp')).stat().st_size // 1024} KB / pin {(destino / (png.stem + '-pin.webp')).stat().st_size // 1024} KB")
