<div align="center">

# Vista das Paineiras · Prestação de contas

**Um portal independente para acompanhar, com mais clareza, as informações financeiras do condomínio.**

[🌐 Abrir o portal](https://prestacao-de-contas-paineiras.netlify.app/) · [📊 Ver pendências](https://prestacao-de-contas-paineiras.netlify.app/pendencias.html) · [📚 Consultar relatórios](https://prestacao-de-contas-paineiras.netlify.app/revisao.html)

</div>

---

## Sobre o projeto

Este projeto organiza e apresenta de forma visual informações encontradas nas prestações de contas e nos balancetes disponibilizados aos moradores pelo aplicativo Communy. A proposta é facilitar o acompanhamento das finanças e ajudar moradores e comissão a localizar perguntas que merecem conferência com a administração.

O portal é uma iniciativa independente de organização e leitura documental. **Não é um canal oficial do condomínio, auditoria contábil ou parecer jurídico.**

## O que você encontra

- **Visão geral:** panorama do período analisado e acesso às consultas principais.
- **Mês a mês:** receitas, despesas, resultado e saldos apresentados nos documentos.
- **Consumo:** contas e leituras de energia por torre, além de informações de água, gás e telefonia encontradas nos registros.
- **Contratos:** valores de referência e pagamentos selecionados para facilitar a comparação.
- **Communy × PDFs:** conferência dos balancetes do aplicativo com as prestações em PDF.
- **Pendências:** fatos documentados, pontos ainda sem resposta e perguntas sugeridas para a administração.
- **Lançamentos:** busca em uma seleção de registros, com opção de exportar os resultados.
- **Relatórios:** sínteses mensais, revisão integrada e arquivos para consulta e compartilhamento.

## Fontes e método

A análise considera documentos fornecidos pela administração aos moradores no Communy, incluindo prestações de contas em PDF, balancetes, contratos, atas, orçamento e outros documentos disponibilizados para consulta. O período financeiro principal é **janeiro a setembro de 2026**; alguns dados de consumo podem corresponder a competências anteriores ao mês do pagamento.

Os valores são organizados conforme aparecem nas fontes. Quando necessário, o portal distingue pagamento, competência, previsão orçamentária e saldo. Diferenças entre documentos são apresentadas para conferência, sem forçar conciliações nem presumir suas causas. Sempre que possível, os relatórios indicam mês, página ou referência para localizar o registro original.

## Como interpretar

A leitura e a consolidação tiveram auxílio de inteligência artificial e podem conter erros de extração, cálculo ou interpretação. As informações refletem somente os documentos consultados e podem estar incompletas. Uma informação não localizada no material analisado não prova que ela inexista ou que houve irregularidade.

Antes de questionar ou cobrar a administração, confira o PDF ou balancete original indicado. Algumas páginas ou comprovantes podem não aparecer nas cópias disponíveis por conterem dados sensíveis. O portal evita divulgar identificadores pessoais de moradores e informações individuais de inadimplência.

## Privacidade e segurança

O site é estático e não usa uma API para consultar dados financeiros. A função **Documentos** permite selecionar cópias de PDFs no próprio navegador para leitura local; os arquivos selecionados não são enviados pelo portal. Não publique documentos com dados pessoais em repositórios ou hospedagens abertas.

O repositório inclui cabeçalhos de segurança e uma orientação para mecanismos de busca não indexarem o conteúdo. Isso **não restringe o acesso**: qualquer pessoa com o endereço público do portal pode abri-lo.

## Acessar e publicar

O portal está publicado no Netlify: **[prestacao-de-contas-paineiras.netlify.app](https://prestacao-de-contas-paineiras.netlify.app/)**.

Para executar localmente, abra `dist/index.html` no navegador. Para publicação manual no Netlify, envie a pasta `dist/`. O site não requer instalação de dependências nem etapa de compilação; a configuração do Netlify também publica essa pasta.

Para validar arquivos e referências antes de publicar, com Python 3.11+ e Node.js instalados, execute:

```bash
python scripts/validar_producao.py
```

## Estrutura

```text
portal-comissao/
├── dist/                 # Site estático e relatórios publicados
├── scripts/              # Validação e geração de conteúdo selecionado
├── netlify.toml          # Pasta de publicação e cabeçalhos de segurança
└── README.md
```

Os documentos originais e materiais de análise de trabalho ficam no acervo local do projeto e não fazem parte da pasta pública do site.

---

<div align="center">

Feito para tornar a consulta aos documentos mais simples, visual e verificável.

</div>
