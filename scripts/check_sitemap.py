"""Validate the public Archon XML sitemap without fetching its URLs."""
import argparse
from pathlib import Path
import sys
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
HOST = "archonconsultancies.com"


def validate_sitemap(path: Path) -> int:
    try:
        root = ET.parse(path).getroot()
    except ET.ParseError as exc:
        raise ValueError(f"XML no válido: {exc}") from exc
    if root.tag != NS + "urlset":
        raise ValueError("Se esperaba <urlset> en el espacio de nombres de sitemap.")

    seen = set()
    for i, entry in enumerate(root, start=1):
        if entry.tag != NS + "url":
            raise ValueError(f"Entrada {i}: se esperaba <url>.")
        locations = entry.findall(NS + "loc")
        if len(locations) != 1:
            raise ValueError(
                f"Entrada {i}: se esperaba un único <loc>; encontrados: {len(locations)}."
            )
        loc = locations[0]
        address = (loc.text or "").strip()
        if len(loc) or not address or any(c.isspace() for c in address):
            raise ValueError(f"Entrada {i}: <loc> debe contener una URL sin espacios.")
        try:
            url = urlsplit(address)
        except ValueError as exc:
            raise ValueError(f"Entrada {i}: URL no válida: {address!r}.") from exc
        if url.scheme != "https" or url.netloc != HOST or not url.path.startswith("/") or "#" in address:
            raise ValueError(f"Entrada {i}: se esperaba una URL HTTPS en {HOST} sin fragmento: {address!r}.")
        if address in seen:
            raise ValueError(f"Entrada {i}: URL duplicada: {address!r}.")
        seen.add(address)
    if not seen:
        raise ValueError("El sitemap no contiene URLs.")
    return len(seen)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sitemap", type=Path, nargs="?", default=Path("sitemap.xml"))
    args = parser.parse_args()
    try:
        count = validate_sitemap(args.sitemap)
    except (OSError, ValueError) as exc:
        print(f"{args.sitemap}: {exc}", file=sys.stderr)
        return 1
    print(f"{args.sitemap}: {count} URLs válidas.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
