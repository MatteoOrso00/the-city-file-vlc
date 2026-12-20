"""
Crea teselas/guia.jpg: vista general de la zona con la rejilla de teselas numerada,
para saber qué tesela es cada una y en qué orden redibujarlas.

    python3 herramientas/guia-teselas.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

LADO, PASO, ESCALA = 1024, 896, 4
raiz = Path(__file__).resolve().parent.parent / "teselas"
zona = Image.open(raiz / "base" / "zona_completa.png").convert("RGB")
cols, filas = (zona.width - LADO) // PASO + 1, (zona.height - LADO) // PASO + 1
img = zona.resize((zona.width // ESCALA, zona.height // ESCALA))
d = ImageDraw.Draw(img, "RGBA")
try:
    letra = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 34)
except OSError:
    letra = ImageFont.load_default()
hechas = raiz / "ilustradas"
for f in range(filas):
    for c in range(cols):
        x, y = c * PASO // ESCALA, f * PASO // ESCALA
        d.rectangle([x + 2, y + 2, x + PASO // ESCALA - 2, y + PASO // ESCALA - 2], outline=(255, 107, 0, 255), width=3)
        nombre = f"tesela_{f:02d}_{c:02d}"
        hecho = (hechas / f"{nombre}.png").exists()
        texto = f"{f:02d}_{c:02d}" + (" ✓" if hecho else "")
        d.rounded_rectangle([x + 10, y + 10, x + 150, y + 56], 10, fill=(255, 255, 255, 230))
        d.text((x + 20, y + 14), texto, fill=(255, 107, 0, 255), font=letra)
img.save(raiz / "guia.jpg", quality=88)
print(f"Guía: {raiz / 'guia.jpg'} ({cols}×{filas} teselas)")
