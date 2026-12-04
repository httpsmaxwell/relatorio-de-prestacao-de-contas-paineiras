'use strict';
// Gerado por scripts/gerar_lancamentos.py.
const publicEntries = [
  [
    "Janeiro",
    "Contratos",
    "Portaria — Tower Tecnologia",
    2931131,
    "Líquido pago · referência Dez/25",
    "NF 178 · jan. pp. 25, 63–64",
    "contratos.html"
  ],
  [
    "Janeiro",
    "Água e esgoto",
    "Limpeza Caixa D’água e Cisterna",
    115980,
    "Planeta Águas, parcela 5/6.",
    "PDF de janeiro · pp. 263–264",
    "consumo.html#agua"
  ],
  [
    "Janeiro",
    "Água e esgoto",
    "Serviços Hidráulicos",
    335000,
    "Reparo da tubulação de água fria, com peças e tubos. A documentação registra proposta de reembolso da MRV. A baixa do crédito ainda precisa ser confirmada.",
    "PDF de janeiro · pp. 22, 27 e 316–319",
    "consumo.html#agua"
  ],
  [
    "Janeiro",
    "Água e esgoto",
    "Manutenção de Máquinas e Equipamentos",
    350000,
    "Manutenção das bombas de recalque do castelo d’água.",
    "PDF de janeiro · pp. 22, 26 e 231–232",
    "consumo.html#agua"
  ],
  [
    "Janeiro",
    "Água e esgoto",
    "Materiais Hidráulicos",
    34264,
    "Valor classificado como materiais hidráulicos nos dois resumos.",
    "PDF de janeiro · pp. 10 e 21",
    "consumo.html#agua"
  ],
  [
    "Fevereiro",
    "Água e esgoto",
    "Limpeza Caixa D’água e Cisterna",
    965980,
    "R$ 1.159,80 da Planeta Águas e R$ 8.500,00 da Hidro-ETE por limpeza de caixas de gordura e sabão. A devolução de R$ 0,36 aparece separadamente.",
    "PDF de fevereiro · pp. 25, 29–30, 287–288 e 338–339",
    "consumo.html#agua"
  ],
  [
    "Fevereiro",
    "Água e esgoto",
    "Manutenção de Máquinas e Equipamentos",
    427370,
    "R$ 2.896,20 por bombas de recalque e R$ 1.377,50 por reparo das bombas das piscinas.",
    "PDF de fevereiro · pp. 29, 306–307 e 332–333",
    "consumo.html#agua"
  ],
  [
    "Fevereiro",
    "Água e esgoto",
    "Materiais Hidráulicos",
    6840,
    "Engates.",
    "PDF de fevereiro · pp. 9, 24 e 43",
    "consumo.html#agua"
  ],
  [
    "Março",
    "Água e esgoto",
    "Serviço de Desentupimento",
    35000,
    "Desentupimento do banheiro da portaria.",
    "PDF de março · pp. 14, 32 e 59–60",
    "consumo.html#agua"
  ],
  [
    "Março",
    "Água e esgoto",
    "Manutenção de Máquinas e Equipamentos",
    76000,
    "Retirada e instalação de duas bombas centrífugas.",
    "PDF de março · pp. 14, 33 e 179–180",
    "consumo.html#agua"
  ],
  [
    "Junho",
    "Contratos",
    "Portaria — Tower Tecnologia",
    2806056,
    "Líquido pago · referência Mai/26",
    "NF 93 · jun. pp. 35 e 133–135",
    "contratos.html"
  ],
  [
    "Junho",
    "Contratos",
    "Limpeza — Royal Clean",
    2768055,
    "Líquido pago · referência Mai/26",
    "NF 79 · jun. pp. 86–87",
    "contratos.html"
  ],
  [
    "Junho",
    "Contratos",
    "Limpeza — Royal Clean",
    1029508,
    "Líquido pago · referência 11 dias de jun/26",
    "NF 85 · jun. pp. 116–117",
    "contratos.html"
  ],
  [
    "Junho",
    "Água e esgoto",
    "Manutenção da E.T.E.",
    210700,
    "Limpeza de caixas e desentupimento de esgoto. Valor líquido após retenção.",
    "PDF de junho · pp. 33, 35 e 100–101",
    "consumo.html#agua"
  ],
  [
    "Junho",
    "Água e esgoto",
    "Manutenção de Máquinas e Equipamentos",
    71250,
    "Manutenção dos quadros elétricos das bombas de recalque.",
    "PDF de junho · pp. 33, 35 e 66–67",
    "consumo.html#agua"
  ],
  [
    "Junho",
    "Água e esgoto",
    "Materiais Hidráulicos",
    74599,
    "Rubrica inclui registros e joelhos de PVC, além de outros materiais.",
    "PDF de junho · pp. 15 e 32",
    "consumo.html#agua"
  ],
  [
    "Julho",
    "Contratos",
    "Portaria — A. dos Santos Souza",
    3383100,
    "Líquido pago · referência Jun/26",
    "NF 30 · jul. pp. 32 e 41–42",
    "contratos.html"
  ],
  [
    "Julho",
    "Contratos",
    "Limpeza — A. dos Santos Souza",
    1721300,
    "Líquido pago · referência Jun/26",
    "NF 31 · jul. pp. 32 e 43–44",
    "contratos.html"
  ],
  [
    "Julho",
    "Água e esgoto",
    "Materiais Hidráulicos",
    57850,
    "Tubos de água e esgoto, torneira, conexões e engate.",
    "PDF de julho · pp. 15 e 29",
    "consumo.html#agua"
  ],
  [
    "Julho",
    "Água e esgoto",
    "Manutenção de quadro de bomba",
    71250,
    "Serviços Elétricos no app. O razão, o pagamento e a nota identificam o quadro da bomba.",
    "PDF de julho · pp. 30, 32 e 63–64",
    "consumo.html#agua"
  ],
  [
    "Agosto",
    "Contratos",
    "Portaria — A. dos Santos Souza",
    3311142,
    "Líquido pago · referência Jul/26",
    "NF 37 · ago. pp. 34 e 50–51",
    "contratos.html"
  ],
  [
    "Agosto",
    "Contratos",
    "Limpeza — A. dos Santos Souza",
    1685522,
    "Líquido pago · referência Jul/26",
    "NF 40 · ago. pp. 34 e 56–57",
    "contratos.html"
  ],
  [
    "Agosto",
    "Água e esgoto",
    "Materiais Hidráulicos",
    10000,
    "Fita veda-rosca e torneira de esfera, conforme o razão.",
    "PDF de agosto · pp. 15 e 31",
    "consumo.html#agua"
  ],
  [
    "Agosto",
    "Água e esgoto",
    "Manutenção de quadro de bomba",
    71250,
    "Serviços Elétricos no app. O razão, o pagamento e a nota identificam o quadro da bomba.",
    "PDF de agosto · pp. 32, 34 e 87–88",
    "consumo.html#agua"
  ],
  [
    "Setembro",
    "Contratos",
    "Portaria — A. dos Santos Souza",
    3311142,
    "Líquido pago · referência Ago/26",
    "NF 44 · set. pp. 37 e 55–56",
    "contratos.html"
  ],
  [
    "Setembro",
    "Contratos",
    "Limpeza — A. dos Santos Souza",
    1685522,
    "Líquido pago · referência Ago/26",
    "NF 45 · set. pp. 37 e 54–55",
    "contratos.html"
  ],
  [
    "Setembro",
    "Contratos",
    "Portaria — Tower Tecnologia (emissora)",
    1168129,
    "Líquido pago · referência 1 a 11 de jun/26",
    "NF 121 · set. pp. 38 e 256–257",
    "contratos.html"
  ],
  [
    "Setembro",
    "Água e esgoto",
    "Manutenção de quadro de bomba",
    104500,
    "Manutenção Elétrica no app. O razão, o pagamento e a NF 222 identificam o quadro da bomba.",
    "PDF de setembro · pp. 34, 38 e 218–219",
    "consumo.html#agua"
  ],
  [
    "Setembro",
    "Energia",
    "Torre 5",
    9153,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 147–148",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Torre 2",
    23815,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 149–150",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Castelo d’água",
    113641,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 151–152",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Torre 4",
    114542,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 153–154",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Torre 3",
    18227,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 155–156",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Torre 1",
    35744,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 157–158",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Área de lazer",
    174008,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 159–160",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Guarita e apoio",
    154685,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 161–162",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Iluminação interna",
    61339,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 163–164",
    "consumo.html#sept-energy"
  ],
  [
    "Setembro",
    "Energia",
    "Torre 6",
    30946,
    "Pago em setembro · consumo de agosto",
    "PDF de setembro · pp. 329–330",
    "consumo.html#sept-energy"
  ]
];
