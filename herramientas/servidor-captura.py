"""
Servidor local para la herramienta de captura de teselas.
Sirve el proyecto en http://localhost:8081 y guarda en teselas/base/ los PNG
que la página envía con PUT /guardar/<nombre>.png

    python3 herramientas/servidor-captura.py
"""
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "teselas" / "base"


class Manejador(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(RAIZ), **kwargs)

    def do_PUT(self):
        m = re.fullmatch(r"/guardar/(tesela_\d{2}_-?\d{2}\.png|zona_completa\.png)", self.path)
        if not m:
            self.send_error(400, "Nombre no válido")
            return
        datos = self.rfile.read(int(self.headers["Content-Length"]))
        DESTINO.mkdir(parents=True, exist_ok=True)
        (DESTINO / m.group(1)).write_bytes(datos)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    print("Sirviendo en http://localhost:8081")
    ThreadingHTTPServer(("127.0.0.1", 8081), Manejador).serve_forever()
