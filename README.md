# relatorio-de-presta-o-de-contas-paineiras

Abra dist/index.html para consultar o portal. Para publicação manual no Netlify, envie a pasta dist. Ao conectar o repositório ao Netlify, use a branch main. O arquivo netlify.toml define dist como diretório de publicação e o comando de build pode ficar vazio. O site não requer instalação nem compilação.

A pasta dist contém os nove relatórios mensais, o resumo comparativo inicial, o relatório final e o relatório da conferência do Communy. O consolidado reúne as conclusões revisadas após a primeira rodada mensal.

As prestações de contas originais ficam na pasta Condominio. No portal, em Documentos, selecione os nove PDFs originais de uma vez. Cada arquivo reconhecido fica disponível no mês correspondente durante aquela sessão, inclusive MAIO 2026.pdf (2). Os arquivos são lidos localmente e não são enviados ao site.

O cabeçalho noindex desencoraja indexação em buscadores. Um site estático publicado com acesso público permite que qualquer pessoa que tenha o endereço acesse seu conteúdo. Para circulação restrita, use hospedagem com controle de acesso.

O portal tem cinco páginas ligadas pelo menu. Financeiro apresenta os valores do período e o comparativo de cada mês. Consumo detalha os desembolsos e a leitura em kWh das seis torres e quatro áreas comuns. Contratos mostra o peso da rubrica e a seleção de pagamentos de portaria e limpeza. Lacunas e método explica o uso da IA, as limitações das cópias e os documentos a pedir à administração. Communy apresenta a comparação mensal entre as telas de balancetes e os demonstrativos dos PDFs.

## Atualizar o painel da comissão

O registro público em dist/relatorios/registro-pendencias-2026.md contém a situação, o fato conferido e o pedido para cada ID. Antes de editar, compare com o registro local do projeto e publique apenas informações apropriadas para circulação. Revise a data e as chamadas curtas quando houver uma nova rodada.

Execute python scripts/gerar_painel.py (Python com ReportLab) para recriar os cartões do início, os 19 itens do painel, a mensagem para WhatsApp e dist/relatorios/painel-pendencias-2026.pdf. O script mantém os links de cada item pelo ID e conserva os arquivos do restante do portal. Se um ID for incluído ou removido, atualize os metadados correspondentes no script.
