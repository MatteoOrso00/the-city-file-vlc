"""
Descarga de OpenStreetMap (Overpass API) la planta real de los monumentos de Valencia
y la guarda como GeoJSON en data/monumentos.geojson.

El mapa 3D usa este archivo para dibujar los monumentos en dorado encima de los
edificios normales. Se ejecuta una sola vez (o cuando se quiera añadir un monumento):

    python3 scripts/monumentos-osm.py

Para añadir un monumento: añade su nombre de OSM a la lista MONUMENTOS.
"""
import json
import math
import time
import urllib.parse
import urllib.request
from pathlib import Path

OVERPASS = "https://overpass-api.de/api/interpreter"
SALIDA = Path(__file__).resolve().parent.parent / "data" / "monumentos.geojson"

# nombre exacto en OSM → (nombre en la web, altura por defecto en metros si OSM no la tiene)
MONUMENTOS = {
    "Catedral de València": ("Catedral de Valencia", 25),
    "Torres de Serrans": ("Torres de Serranos", 33),
    "Torres de Quart": ("Torres de Quart", 34),
    "Llotja de la Seda": ("La Lonja de la Seda", 22),
    "Mercat Central": ("Mercado Central", 28),
    "Mercat de Colón": ("Mercado de Colón", 20),
    "Museu de Belles Arts de València": ("Museo de Bellas Artes", 20),
    "Mestalla": ("Estadio de Mestalla", 40),
    "Palau de les Arts Reina Sofia": ("Ciudad de las Artes y las Ciencias", 70),
    "L'Hemisfèric": ("Ciudad de las Artes y las Ciencias", 25),
    "Museu de les Ciències «Príncep Felip»": ("Ciudad de las Artes y las Ciencias", 40),
    "Ágora": ("Ciudad de las Artes y las Ciencias", 70),
}

# Partes de la Catedral (el Micalet, el cimborrio…) que en OSM son "building:part"
BBOX_CATEDRAL = (39.4749, -0.3762, 39.4762, -0.3745)


def overpass(consulta):
    datos = urllib.parse.urlencode({"data": consulta}).encode()
    peticion = urllib.request.Request(OVERPASS, data=datos, headers={"User-Agent": "pec6-mapa-valencia"})
    for intento in range(4):
        try:
            with urllib.request.urlopen(peticion, timeout=120) as r:
                return json.load(r)
        except Exception as error:  # el servidor público a veces está saturado
            print(f"Overpass ocupado ({error}), reintento…")
            time.sleep(5 * 2 ** intento)
    raise SystemExit("No se ha podido conectar con Overpass")


def anillo_de_way(elemento):
    return [[p["lon"], p["lat"]] for p in elemento["geometry"]]


def anillos_de_relacion(elemento):
    """Une los 'outer' de una relación en anillos cerrados."""
    trozos = [[[p["lon"], p["lat"]] for p in m["geometry"]]
              for m in elemento["members"] if m.get("role") == "outer" and "geometry" in m]
    anillos = []
    while trozos:
        anillo = trozos.pop(0)
        cambiado = True
        while anillo[0] != anillo[-1] and cambiado:
            cambiado = False
            for i, t in enumerate(trozos):
                if t[0] == anillo[-1]:
                    anillo += t[1:]
                elif t[-1] == anillo[-1]:
                    anillo += t[-2::-1]
                else:
                    continue
                trozos.pop(i)
                cambiado = True
                break
        if anillo[0] == anillo[-1] and len(anillo) >= 4:
            anillos.append(anillo)
    return anillos


def ampliar(anillo, metros=0.8):
    """Agranda el polígono un poco para que tape las paredes del edificio normal que hay debajo."""
    cx = sum(p[0] for p in anillo) / len(anillo)
    cy = sum(p[1] for p in anillo) / len(anillo)
    m_lon = 111320 * math.cos(math.radians(cy))
    m_lat = 110540
    resultado = []
    for x, y in anillo:
        dx, dy = (x - cx) * m_lon, (y - cy) * m_lat
        d = math.hypot(dx, dy) or 1
        f = (d + metros) / d
        resultado.append([round(cx + dx * f / m_lon, 7), round(cy + dy * f / m_lat, 7)])
    return resultado


def altura(tags, defecto):
    for clave in ("height", "building:height"):
        try:
            return float(tags[clave].replace("m", "").strip())
        except (KeyError, ValueError):
            pass
    if "building:levels" in tags:
        try:
            return float(tags["building:levels"]) * 3.5
        except ValueError:
            pass
    return defecto


def dentro(punto, anillo):
    x, y = punto
    res = False
    for i in range(len(anillo)):
        (xi, yi), (xj, yj) = anillo[i], anillo[i - 1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            res = not res
    return res


def main():
    nombres = "|".join(MONUMENTOS)
    datos = overpass(f"""
        [out:json][timeout:60];
        (
          wr["name"~"^({nombres})$"]["building"](39.445,-0.39,39.485,-0.34);
          wr["name"="Mestalla"]["leisure"="stadium"](39.46,-0.37,39.48,-0.35);
        );
        out geom;""")

    features = []
    planta_catedral = None
    for e in datos["elements"]:
        nombre_osm = e["tags"]["name"]
        lugar, defecto = MONUMENTOS[nombre_osm]
        anillos = [anillo_de_way(e)] if e["type"] == "way" else anillos_de_relacion(e)
        if nombre_osm == "Catedral de València":
            planta_catedral = anillos[0]
        for anillo in anillos:
            features.append({
                "type": "Feature",
                # nunca más bajo que la altura por defecto (p. ej. el Mercado Central figura con solo 2 plantas)
                "properties": {"lugar": lugar, "osm": f"{e['type']}/{e['id']}",
                               "altura": max(altura(e["tags"], defecto), defecto), "base": 0},
                "geometry": {"type": "Polygon", "coordinates": [ampliar(anillo)]},
            })

    # Partes de la Catedral: solo las que están dentro de su planta y tienen altura
    s, o, n, e_ = BBOX_CATEDRAL
    partes = overpass(f'[out:json][timeout:60];way["building:part"]({s},{o},{n},{e_});out geom tags;')
    for p in partes["elements"]:
        t = p["tags"]
        anillo = anillo_de_way(p)
        centro = [sum(c[0] for c in anillo) / len(anillo), sum(c[1] for c in anillo) / len(anillo)]
        es_micalet = t.get("name") == "el Micalet"
        if "height" not in t or not (es_micalet or (planta_catedral and dentro(centro, planta_catedral))):
            continue
        features.append({
            "type": "Feature",
            "properties": {"lugar": "Catedral de Valencia", "osm": f"way/{p['id']}",
                           "altura": altura(t, 20), "base": float(t.get("min_height", 0))},
            "geometry": {"type": "Polygon", "coordinates": [ampliar(anillo, 0.6)]},
        })

    SALIDA.parent.mkdir(exist_ok=True)
    SALIDA.write_text(json.dumps({"type": "FeatureCollection", "features": features}, ensure_ascii=False))
    lugares = sorted({f["properties"]["lugar"] for f in features})
    print(f"{len(features)} polígonos guardados en {SALIDA} ({len(lugares)} lugares):")
    for l in lugares:
        print("  -", l)


if __name__ == "__main__":
    main()
