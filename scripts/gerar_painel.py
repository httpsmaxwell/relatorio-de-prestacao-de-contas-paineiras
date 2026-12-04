"""Regenera o painel, a mensagem e o PDF a partir do registro público em Markdown."""
from dataclasses import dataclass
from html import escape
from pathlib import Path
import re

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer

DIST = Path(__file__).resolve().parents[1] / "dist"
SITE = "https://prestacao-de-contas-paineiras.netlify.app"
REGISTRY = DIST / "relatorios/registro-pendencias-2026.md"
PRIORITY = {
    "F01": "Como a redução foi calculada e em qual mês começa?",
    "F02": "Quais meses estão na transferência feita em setembro?",
    "C02": "Quem trabalhou em cada dia de junho e como os valores foram calculados?",
}
PRIORITY_TITLES = {"F01": "Taxa do condomínio", "C02": "Portaria e limpeza"}
# Chamadas curtas para os cartões. A evidência, o status e o pedido vêm do registro.
CARD_INFO = {
    "F01": ("financas", "R$ 15,01 de redução divulgada", "Assembleia de 23/09 e livro de setembro, pp. 13 e 37–38", "revisao.html#cota"),
    "F02": ("financas", "R$ 59.123,97 previstos em nove meses", "Orçamento 2025/2026, item 7.1 e livro de setembro, pp. 38 e 40", "revisao.html#reserva"),
    "F03": ("financas", "R$ 551,80 de diferença em receitas", "Conferência dos balancetes e demonstrativos mensais", "communy.html#comparacao"),
    "F04": ("financas", "2,50% e R$ 1,50 por boleto", "AGE de 18/11/2025, p. 3 e contrato LLZ, pp. 5–6", "revisao.html#contratos"),
    "F05": ("financas", "R$ 1.574,16 de repasse em setembro", "AGE de 18/11/2025, p. 4 e livro de setembro, pp. 38 e 42–44", "revisao.html#contratos"),
    "C01": ("consumo", "R$ 85.500,00 previstos em nove meses", "Ata de instalação, p. 3, orçamento e termo de contratação", "consumo.html#agua"),
    "C02": ("contratos", "R$ 11.681,29 no PIX residual", "Contratos e livros de julho, pp. 41–44, e setembro, pp. 38 e 256–257", "revisao.html#contratos"),
    "C03": ("contratos", "R$ 17.800,00 brutos", "NFS-e 40, livro de agosto, p. 54 e setembro, p. 171", "revisao.html#contratos"),
    "C04": ("contratos", "R$ 3.571,48 brutos proporcionais", "Contrato 084/2026, p. 4 e livro de setembro, pp. 169 e 254–255", "contratos.html"),
    "C05": ("contratos", "R$ 8.265,00 pagos pelos módulos", "Proposta Communy e livros de julho, pp. 149–151, e agosto, pp. 153–155", "contratos.html"),
    "C06": ("contratos", "R$ 70,84 de encargos conciliados", "Apólice, pp. 3–4, e livros de abril a julho, incluindo maio, p. 186", "revisao.html#seguro"),
    "C07": ("contratos", "Três mensalidades de elevadores condicionadas ao aceite", "Contrato New Elevadores e livros de fevereiro e julho", "contratos.html"),
    "D01": ("documentos", "Cobertura parcial de 2026 documentada", "Livros mensais, lote de certidões e AGO de 03/12/2025", "lacunas.html#certidoes"),
    "D02": ("documentos", "552 posições sem folha correspondente", "AGO de 03/03/2026, comunicado de 23/09 e livros mensais", "revisao.html#pedidos"),
    "D03": ("documentos", "Regimento aprovado por capítulos", "AGE de 15/02/2025, item 5, e ata de instalação", "lacunas.html"),
    "H01": ("historico", "R$ 6.059,10 incorporados aos balancetes", "Livro de abril, p. 16, e versões posteriores", "revisao.html#cota"),
    "H02": ("historico", "R$ 3.829,16 em encargos de junho", "Livros de junho e agosto e relatório final, pp. 9 e 11", "relatorios/Relatorio-final-janeiro-a-setembro-2026.pdf#page=11"),
    "H03": ("historico", "R$ 14.590,00 pagos à WM Extintores", "Comprovantes e relatório final, p. 8", "relatorios/Relatorio-final-janeiro-a-setembro-2026.pdf#page=8"),
    "H04": ("consumo", "R$ 1.501,64 compensados", "Faturas e baixas de março e maio", "consumo.html#energia"),
}
THEMES = {
    "financas": "Finanças e repasses", "consumo": "Água e consumo",
    "contratos": "Contratos e seguro", "documentos": "Atas e certidões",
    "historico": "Patrimônio e outros",
}
STATUS = {"em aberto": "aberta", "parcial": "parcial", "conciliado": "conciliada"}
STATUS_LABEL = {"em aberto": "Falta resposta", "parcial": "Parte esclarecida", "conciliado": "Esclarecido"}


@dataclass
class Item:
    code: str
    title: str
    priority: str
    status: str
    fact: str
    request: str
    theme: str
    amount: str
    source: str
    reference: str

    @property
    def anchor(self):
        return "pendencia-" + self.code.lower()


def load_items():
    items = {}
    for line in REGISTRY.read_text(encoding="utf-8-sig").splitlines():
        if not re.match(r"^\| [A-Z]\d{2} \|", line):
            continue
        code, title_status, fact, request = (field.strip() for field in line.strip("|").split("|"))
        labels, title = title_status.split(" — ", 1)
        parts = labels.lower().split(" · ")
        priority, status = tuple(parts) if len(parts) == 2 else ("", parts[0])
        if code in items or status not in STATUS or priority not in ("", "alta", "média"):
            raise ValueError(f"Status, prioridade ou ID inválido: {code}")
        items[code] = Item(code, title[0].upper() + title[1:], priority, status, fact, request, *CARD_INFO[code])
    if set(items) != set(CARD_INFO):
        raise ValueError("Os itens do registro e os cartões divergem.")
    return items


def card(item):
    badge = ' <span class="issue-priority">Prioridade alta</span>' if item.priority == "alta" else ""
    priority = item.priority.replace("é", "e")
    status = STATUS[item.status]
    return f"""<details class="issue tracked-issue" id="{item.anchor}" data-theme-filter="{item.theme}" data-status="{status}" data-priority="{priority}">
<summary><span class="issue-heading"><span class="issue-code">{item.code} · {THEMES[item.theme]}</span><strong>{escape(item.title)}</strong><span class="amount">{escape(item.amount)}</span></span><span class="issue-badges"><span class="pill {status}">{STATUS_LABEL[item.status]}</span>{badge}</span></summary>
<div class="issue-body">
<p><strong>O que pedir ou fazer.</strong> {escape(item.request)}</p>
<details class="table-toggle"><summary>Ver os detalhes da conferência</summary>
<p>{escape(item.fact)}</p>
<p class="source-note"><strong>Fonte.</strong> {escape(item.source)}. <a href="{escape(item.reference)}">Ver contexto e referências</a>.</p>
</details>
<div class="actions"><a href="#{item.anchor}">Link deste item</a><button class="button secondary" data-copy="item" type="button" hidden>Copiar link</button></div>
</div></details>"""


def generate_html(items):
    index = DIST / "index.html"
    contents = index.read_text(encoding="utf-8")
    priorities = "<ol class=\"priority-list\">" + "".join(
        f'<li><a href="#{items[code].anchor}">{escape(PRIORITY_TITLES.get(code, items[code].title))}</a><span>{escape(action)}</span></li>'
        for code, action in PRIORITY.items()
    ) + "</ol>"
    ordered = sorted(items.values(), key=lambda item: (item.status == "conciliado", item.priority != "alta", item.code))
    whatsapp = """Oi, comissão! Atualizamos a conferência das contas de janeiro a setembro de 2026.

• Nova cota: os valores divulgados caem R$ 15,01 (3,79% na integral e 4,04% na pontual). Pedir a ata, o cálculo dos 7,02% anunciados e o primeiro boleto atualizado.
• Fundo de reserva: previsão de R$ 59.123,97 em nove meses e transferência localizada de R$ 48.443,00. Pedir o registro mês a mês e quais meses entraram nessa transferência.
• Portaria e limpeza: pedir a lista de dias e postos atendidos em junho, a confirmação de quitação do PIX de R$ 11.681,29 e a correção da nota que menciona outro condomínio.
• Água: pedir faturas de 2026, leituras e o histórico do responsável pelo pagamento. O orçamento previa R$ 85.500,00 em nove meses.
• Já esclarecido: os R$ 70,84 do seguro foram discriminados como encargos. As duas duplicidades de energia, de R$ 1.501,64 no total, foram compensadas.

Os valores a conciliar ainda precisam de conferência nos documentos originais. Painel com fontes, situação e próximos pedidos:
""" + SITE + "/#pendencias"
    for region, body in (
        ("prioridades", priorities),
        ("itens", "\n".join(map(card, ordered))),
        ("whatsapp", f'<textarea id="whatsapp-text" readonly rows="8">{escape(whatsapp)}</textarea>'),
    ):
        start, end = f"<!-- {region}:inicio -->", f"<!-- {region}:fim -->"
        if contents.count(start) != 1 or contents.count(end) != 1:
            raise ValueError(f"Marcadores ausentes ou repetidos: {region}")
        before, tail = contents.split(start)
        _, after = tail.split(end)
        contents = before + start + "\n" + body + "\n" + end + after
    index.write_text(contents, encoding="utf-8", newline="\n")


def generate_pdf(items):
    regular = Path("C:/Windows/Fonts/segoeui.ttf")
    bold = Path("C:/Windows/Fonts/segoeuib.ttf")
    if not regular.exists():
        regular = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
        bold = regular.with_name("DejaVuSans-Bold.ttf")
    pdfmetrics.registerFont(TTFont("Painel", str(regular)))
    pdfmetrics.registerFont(TTFont("PainelBold", str(bold)))
    pdfmetrics.registerFontFamily("Painel", normal="Painel", bold="PainelBold")
    ink, jade, muted = "#172c26", "#106653", "#4d645c"
    title = ParagraphStyle("Title", fontName="PainelBold", fontSize=24, leading=29, textColor=colors.HexColor(ink), spaceAfter=10)
    body = ParagraphStyle("Body", fontName="Painel", fontSize=10.5, leading=15, textColor=colors.HexColor(ink), spaceAfter=5)
    section = ParagraphStyle("Section", parent=body, fontName="PainelBold", fontSize=16, leading=20, textColor=colors.HexColor(jade), spaceBefore=14, spaceAfter=8, keepWithNext=True)
    heading = ParagraphStyle("Heading", parent=body, fontName="PainelBold", fontSize=12, leading=16, spaceAfter=4)
    meta = ParagraphStyle("Meta", parent=body, fontSize=9, leading=13, textColor=colors.HexColor(muted))
    def paragraph(text, style=body):
        return Paragraph(text, style)
    story = [
        paragraph("VISTA DAS PAINEIRAS · COMISSÃO DE MORADORES", meta),
        paragraph("Painel de pendências", title),
        paragraph("Janeiro a setembro de 2026 · Atualização de 04/12/2026 · 19 itens", meta),
        paragraph("O registro reúne fatos conferidos, documentos a pedir e o que já foi conciliado. A análise foi auxiliada por IA. Consulte os documentos originais antes de encaminhar uma cobrança. Os valores dos casos não representam prejuízo apurado."),
        paragraph(f'<a color="{jade}" href="{SITE}/#pendencias">Abrir painel no portal</a>'),
        paragraph("Três pedidos para começar", section),
    ]
    story.extend(paragraph(f"<b>{code} · {escape(items[code].title)}</b> — {escape(action)}") for code, action in PRIORITY.items())
    for theme, label in THEMES.items():
        group = [item for item in items.values() if item.theme == theme]
        for index, item in enumerate(group):
            status = item.status.capitalize() + (f" · Prioridade {item.priority}" if item.priority else "")
            section_title = [paragraph(label, section)] if index == 0 else []
            story.append(KeepTogether([
                *section_title,
                paragraph(f'{item.code} · <a href="{SITE}/#{item.anchor}">{escape(item.title)}</a>', heading),
                paragraph(f'{status} · {escape(item.amount)}', meta),
                paragraph("<b>Conferido.</b> " + escape(item.fact)),
                paragraph("<b>O que pedir ou fazer.</b> " + escape(item.request)),
                paragraph("<b>Fonte.</b> " + escape(item.source), meta),
                Spacer(1, 9),
            ]))
    def footer(canvas, doc):
        canvas.setStrokeColor(colors.HexColor("#d5e2db"))
        canvas.line(44, 42, A4[0] - 44, 42)
        canvas.setFillColor(colors.HexColor(muted))
        canvas.setFont("Painel", 8.5)
        canvas.drawString(44, 27, "Vista das Paineiras · Painel de pendências")
        canvas.drawRightString(A4[0] - 44, 27, str(doc.page))
    out = DIST / "relatorios/painel-pendencias-2026.pdf"
    SimpleDocTemplate(str(out), pagesize=A4, leftMargin=44, rightMargin=44, topMargin=43,
                      bottomMargin=55, title="Painel de pendências — Vista das Paineiras",
                      author="Portal da comissão de moradores").build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    items = load_items()
    generate_html(items)
    generate_pdf(items)
