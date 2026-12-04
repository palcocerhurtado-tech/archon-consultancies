#!/usr/bin/env python3
"""
Servidor estatico minimo para probar el sitio en local antes de desplegar.

Imita lo imprescindible de vercel.json para esta auditoria:
- cleanUrls: sirve "/ruta" desde "ruta.html" (y redirige "/ruta.html" -> "/ruta").
- Aplica las cabeceras de seguridad (incluida la Content-Security-Policy)
  definidas en vercel.json, para poder comprobar en el navegador que nada
  se bloquea por CSP antes de desplegar.

Uso:
    python3 scripts/local-server.py [puerto]   # por defecto 3000
"""
import http.server
import json
import os
import re
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_vercel_config():
    with open(os.path.join(ROOT, "vercel.json"), encoding="utf-8") as f:
        return json.load(f)


CONFIG = load_vercel_config()


def matching_headers(path):
    headers = []
    for rule in CONFIG.get("headers", []):
        source = rule["source"]
        pattern = "^" + source.replace("(.*)", ".*").replace(":path*", ".*") + "$"
        if re.match(pattern, path):
            headers.extend((h["key"], h["value"]) for h in rule["headers"])
    return headers


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path

        if path != "/" and path.endswith(".html"):
            clean = path[: -len(".html")]
            self.send_response(308)
            self.send_header("Location", clean + (("?" + parsed.query) if parsed.query else ""))
            self.end_headers()
            return None

        fs_path = self.translate_path(path)
        if path != "/" and not path.endswith("/"):
            # Un archivo "ruta.html" tiene prioridad sobre una carpeta
            # "ruta/" del mismo nombre (p.ej. blog.html vs blog/, casos.html
            # vs casos/): asi es como Vercel resuelve cleanUrls en produccion.
            candidate = fs_path + ".html"
            if os.path.exists(candidate):
                self.path = path + ".html" + (("?" + parsed.query) if parsed.query else "")
                return super().send_head()

        return super().send_head()

    def end_headers(self):
        for key, value in matching_headers(self.path.split("?", 1)[0]):
            self.send_header(key, value)
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Sirviendo {ROOT} en http://localhost:{port} (Ctrl+C para parar)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
