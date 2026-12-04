"""Gera o índice de busca usando somente as tabelas públicas já revisadas."""

from ast import literal_eval
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys

DIST = Path(__file__).resolve().parents[1] / "dist"
MONTHS = "Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro".split()


class Rows(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.rows = []
        self.cell = None
        self.row = None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row = []
        if tag in {"td", "th"}:
            self.cell = []

    def handle_data(self, text):
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if tag in {"td", "th"}:
            self.row.append("".join(self.cell).strip())
            self.cell = None
        if tag == "tr":
            self.rows.append(self.row)
            self.row = None


def js_rows(source, name):
    match = re.search(rf"const {name}\s*=\s*(\[[\s\S]*?\n\s*\]);", source)
    if not match:
        raise ValueError(f"Tabela de origem ausente: {name}")
    return literal_eval(match.group(1))


def records():
    source = (DIST / "valores.js").read_text(encoding="utf-8")
    for month, service, vendor, competence, value, reference in js_rows(source, "vendorItems"):
        title = f"{service} — {vendor}"
        yield [month, "Contratos", title, value, f"Líquido pago · referência {competence}", reference, "contratos.html"]

    water = (DIST / "consumo.html").read_text(encoding="utf-8")
    body = water.split('aria-label="Manutenção de água e esgoto"', 1)[1].split("</table>", 1)[0]
    for month, title, amount, detail, _, pages in Rows(body).rows[1:]:
        value = int(re.sub(r"[^\d]", "", amount))
        yield [month, "Água e esgoto", title, value, detail, f"PDF de {month.lower()} · pp. {pages}", "consumo.html#agua"]

    for location, value, pages in js_rows(source, "september"):
        yield ["Setembro", "Energia", location, value, "Pago em setembro · consumo de agosto", f"PDF de setembro · pp. {pages}", "consumo.html#sept-energy"]


def main():
    rows = sorted(records(), key=lambda row: MONTHS.index(row[0]))
    script = "'use strict';\n// Gerado por scripts/gerar_lancamentos.py.\nconst publicEntries = " + json.dumps(rows, ensure_ascii=False, indent=2) + ";\n"
    target = DIST / "dados-lancamentos.js"
    if "--check" in sys.argv:
        if not target.is_file() or target.read_text(encoding="utf-8") != script:
            raise SystemExit("O índice de lançamentos precisa ser atualizado.")
    else:
        target.write_text(script, encoding="utf-8", newline="\n")
    print(f"{len(rows)} lançamentos públicos conferidos com as tabelas de origem.")


if __name__ == "__main__":
    main()
