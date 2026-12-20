"""Convierte las fotos de personas (Unsplash) de la sección «Mi libro» a WebP.

Uso: python3 scripts/optimizar-libro.py <carpeta-con-los-jpg>
Salida: img/libro/NOMBRE-800.webp (las fotos se ven pequeñas, basta 800 px).
"""
import sys
from pathlib import Path
from PIL import Image

NOMBRES = ["paella-amigos", "amigos-mesa", "ciudad-artes-viajero", "turistas-foto"]
origen = Path(sys.argv[1])
destino = Path(__file__).resolve().parent.parent / "img" / "libro"
destino.mkdir(parents=True, exist_ok=True)

for nombre in NOMBRES:
    img = Image.open(origen / f"{nombre}.jpg").convert("RGB")
    img.thumbnail((800, 1200))
    salida = destino / f"{nombre}-800.webp"
    img.save(salida, "WEBP", quality=78, method=6)
    print(f"{salida.name}: {img.size[0]}x{img.size[1]}, {salida.stat().st_size // 1024} KB")
