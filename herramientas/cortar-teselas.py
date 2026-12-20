"""
Corta teselas/base/zona_completa.png en teselas de 1024 px con 128 px de solape
(el mismo PASO que la herramienta de captura) y las guarda en teselas/base/.

    python3 herramientas/cortar-teselas.py
"""
from pathlib import Path
from PIL import Image

LADO, PASO = 1024, 896
base = Path(__file__).resolve().parent.parent / "teselas" / "base"
zona = Image.open(base / "zona_completa.png").convert("RGB")
columnas = (zona.width - LADO) // PASO + 1
filas = (zona.height - LADO) // PASO + 1
for f in range(filas):
    for c in range(columnas):
        x, y = c * PASO, f * PASO
        zona.crop((x, y, x + LADO, y + LADO)).save(base / f"tesela_{f:02d}_{c:02d}.png")
print(f"{columnas * filas} teselas ({columnas} columnas × {filas} filas) en {base}")
