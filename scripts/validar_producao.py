"""Valida a pasta estática que será publicada no Netlify."""

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import subprocess
import sys
import tomllib

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = Counter()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "script" and not attrs.get("src"):
            raise ValueError(f"Script embutido incompatível com a CSP: {self.path.name}")
        if any(name.startswith("on") for name in attrs):
            raise ValueError(f"Evento HTML embutido incompatível com a CSP: {self.path.name}")
        if "id" in attrs:
            self.ids[attrs["id"]] += 1
        self.links.extend(value for name, value in attributes if name in {"src", "href"} and value)


def check_pages():
    pages = {path: Page(path) for path in DIST.glob("*.html")}
    if DIST / "index.html" not in pages:
        raise ValueError("Página inicial ausente.")
    references = 0
    for page in pages.values():
        duplicates = [id_ for id_, count in page.ids.items() if count > 1]
        if duplicates:
            raise ValueError(f"IDs repetidos em {page.path.name}: {duplicates}")
        for value in page.links:
            url = urlsplit(value)
            if url.scheme or url.netloc:
                continue
            relative = unquote(url.path)
            target = (DIST / relative.lstrip("/") if relative.startswith("/") else page.path.parent / relative).resolve() if relative else page.path
            if not target.is_relative_to(DIST) or not target.is_file():
                raise ValueError(f"Referência local inválida em {page.path.name}: {value}")
            if target in pages and url.fragment and unquote(url.fragment) not in pages[target].ids:
                raise ValueError(f"Âncora ausente em {page.path.name}: {value}")
            if target.suffix == ".pdf" and not target.read_bytes().startswith(b"%PDF-"):
                raise ValueError(f"Arquivo PDF inválido: {value}")
            references += 1
    print(f"{len(pages)} páginas e {references} referências locais verificadas.")


def check_headers():
    config = tomllib.loads((ROOT / "netlify.toml").read_text(encoding="utf-8"))
    if config["build"]["publish"] != DIST.name:
        raise ValueError("Diretório de publicação incorreto.")
    headers = next(block["values"] for block in config["headers"] if block["for"] == "/*")
    manual = dict(line.strip().split(": ", 1) for line in (DIST / "_headers").read_text(encoding="utf-8").splitlines() if line.startswith("  "))
    if headers != manual:
        raise ValueError("Os cabeçalhos do Netlify e da publicação manual divergem.")


def main():
    subprocess.run([sys.executable, ROOT / "scripts" / "gerar_lancamentos.py", "--check"], check=True)
    scripts = sorted(DIST.glob("*.js"))
    for script in scripts:
        subprocess.run(["node", "--check", script], check=True)
    check_pages()
    check_headers()
    print(f"{len(scripts)} scripts e cabeçalhos verificados. A pasta dist está pronta para a validação visual.")


if __name__ == "__main__":
    main()
