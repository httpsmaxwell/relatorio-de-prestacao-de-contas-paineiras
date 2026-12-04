'use strict';
const money = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const format = value => money.format(value / 100);
const months = [
  ['Janeiro','janeiro',14823671,14701830,10763420,5065309,333,68,'Pendência de documentação da jardinagem e conferência de certidões.'],
  ['Fevereiro','fevereiro',14589563,14840510,10512473,5090693,340,64,'Pagamento de energia excedente em R$ 327,29, compensado em março.'],
  ['Março','marco',14665259,11533297,13644435,5121790,189,61,'Pagamento de energia excedente em R$ 1.174,35, compensado em maio.'],
  ['Abril','abril',14856745,12118591,16382589,5150032,270,61,'Os balancetes posteriores incorporaram a compra de R$ 6.059,10. Falta comprovar o recebimento e o inventário.'],
  ['Maio','maio',14436284,12193868,18625005,5178087,254,57,'A reserva registrada ficou R$ 2.721,50 abaixo da posição bruta do relatório bancário.'],
  ['Junho','junho',14706600,15671424,17660181,5504803,216,58,'Déficit de R$ 9.648,24 e encargos documentados em guias fiscais e no gás.'],
  ['Julho','julho',14802160,13961301,18501040,5564636,159,66,'Primeira parcela dos módulos Bravas e compras para o controle de acesso.'],
  ['Agosto','agosto',14480305,13365631,19615714,5619056,160,61,'O extrato registra transferência judicial líquida de R$ 3.847,87.'],
  ['Setembro','setembro',14552034,12340021,21827727,10528083,331,56,'O pagamento residual da portaria foi para empresa diferente da emissora.']
].map(([name, slug, revenue, expense, balance, reserve, pages, gaps, note], index) => ({
  name, slug, revenue, expense, balance, reserve, pages, gaps, note, result: revenue-expense,
  report: 'relatorios/' + String(index+1).padStart(2,'0') + '-' + slug + '-2026.pdf'
}));
const report = 'relatorios/Relatorio-final-janeiro-a-setembro-2026.pdf';
const issues = [
  ['Nova cota condominial','7,02% anunciados · R$ 15,01 de redução divulgada','alta','revisao.html#cota','Os valores divulgados na assembleia equivalem a 3,79% de redução na cota integral e a 4,04% na cota pontual.','A base dos 7,02% e a primeira competência com a nova cota ainda não foram documentadas.','Ata integral, memória do percentual, orçamento revisado e primeiro boleto com a nova cota.'],
  ['Água das áreas comuns','R$ 85.500,00 previstos em nove meses','alta','revisao.html#agua','O termo identifica a matrícula de água e a ata de instalação prevê a transição do pagamento da MRV para o condomínio.','Ainda faltam os documentos que indiquem a data da transferência e quem pagou em 2026.','Termo de entrega, histórico da matrícula, titularidade, faturas e comprovantes.'],
  ['Descrição da nota de limpeza','R$ 17.800,00 brutos','alta','revisao.html#contratos','A NFS-e 40 identifica o Vista das Paineiras como tomador, mas a descrição do serviço cita outro condomínio.','A cópia de setembro, por si só, não indica novo pagamento.','Nota corrigida ou substituta, medição de julho e vínculo com o pagamento de agosto.'],
  ['Portaria e limpeza','R$ 11.681,29','alta',9,'O PIX de setembro foi para empresa diferente da emissora da nota. A NF de portaria cobre 1º a 11 de junho e a nota da sucessora menciona junho sem discriminar os dias. Na limpeza, as duas notas também mencionam junho.','Pode ter havido autorização para pagar à outra empresa. A coincidência de competência deixa em aberto se houve sobreposição de postos.','Autorização e quitação da emissora, rescisões, ordens de início, escalas e medições por dia.'],
  ['Encargos por atraso','R$ 3.829,16','alta',11,'As guias de junho identificam R$ 3.067,33 em encargos fiscais, incluindo R$ 1.361,52 dentro do ISS. O gás teve R$ 761,83 em encargos.','O motivo de cada atraso ainda precisa ser documentado.','Guias originais, vencimentos, explicação dos atrasos e controle adotado para prevenir recorrência.'],
  ['Abatimento e transferência judicial','R$ 3.399,61 em junho · R$ 3.847,87 em agosto','alta',9,'Em junho, houve abatimento declarado no pagamento à Tower. Em agosto, o banco registra bloqueio, desbloqueio e transferência. O efeito líquido foi uma saída de R$ 3.847,87.','A relação entre os dois eventos permanece em aberto.','Decisões ou acordos, identificação e destino dos valores, quitação e registros de baixa.'],
  ['Folhas ausentes e aprovação','552 posições sem correspondência','alta',14,'A triagem alcançou 2.252 páginas digitais. A numeração original pula 552 posições declaradas.','Alguns cortes podem proteger dados pessoais, como a identificação de moradores em relatórios de inadimplência. A razão de cada corte precisa ser confirmada.','Índice das folhas por tipo e competência, versões anonimizadas, dados agregados de inadimplência, atas e pareceres. Para terceirizadas, comprovação por posto e competência.'],
  ['Módulos de controle de acesso','R$ 4.132,50 com documento fiscal pendente','aberta',8,'Dois títulos distintos somam R$ 8.265,00 e os dois livros incluem a mesma nota da primeira parcela.','A evidência favorece parcelamento. O preço global e o suporte fiscal da segunda parcela precisam ser confirmados.','Proposta, documento fiscal da segunda parcela e aceite dos seis módulos.'],
  ['Fundo de reserva','Ajuste de R$ 2.721,50 · aplicação de R$ 48.443,00','aberta',10,'O saldo bancário de maio superou o livro em R$ 2.721,50. A diferença entrou na variação contábil de junho. Setembro registra o aporte na aplicação.','A dotação aprovada é R$ 6.569,33 por mês. A diferença para o aporte isolado não permite concluir quanto foi efetivamente destinado por competência.','Razão mensal, competências do aporte, extratos na mesma base, memória do ajuste e autorização da aplicação.'],
  ['Câmeras e gravador','R$ 6.059,10','aberta',10,'Os livros de maio e junho incorporam a despesa omitida do balancete de abril e corrigem o saldo de fechamento.','O registro como manutenção requer confirmação contábil e patrimonial.','Balancete definitivo, histórico dos ajustes, nota, aceite e inventário.'],
  ['WM Extintores','R$ 14.590,00 em quatro pagamentos localizados','aberta',8,'Os pagamentos localizados somam o total das duas notas. A cobrança posterior registra como vencida uma parcela cujo vencimento coincide com o boleto pago em abril.','Há divergência na baixa por parcela.','Extrato de títulos do fornecedor, imputação dos pagamentos e termo de quitação das duas notas.'],
  ['Arrecadação e inadimplência','83 de 386 unidades nas telas de maio a setembro','aberta',15,'Os repasses conciliam no agregado nos casos testados. Os gráficos repetem a quantidade de unidades em atraso.','Os números repetidos são os que aparecem nos documentos. Falta confirmar a data de corte e a evolução da inadimplência em reais.','Arquivos de repasse e tarifa, contratos, vendas que sustentam o repasse do mercado e posição mensal de atrasos sem nomes.'],
  ['Seguro predial','R$ 70,84 de encargos identificados','aberta','revisao.html#seguro','Os comprovantes discriminam R$ 36,37 de encargos em abril e R$ 34,47 em maio.','O valor da diferença foi conciliado. A quitação, a cobertura anterior e o cadastro seguem em conferência.','Quitação, apólice anterior, motivo dos encargos e confirmação do identificador do segurado.'],
  ['Energia paga em duplicidade','R$ 1.501,64 compensados','resolvida',7,'R$ 327,29 foram creditados em março. R$ 1.174,35 foram creditados em maio. As faturas e as baixas confirmam a compensação integral.','','Registrar as duas baixas e verificar o controle preventivo por unidade, competência e número fiscal.']
];
const plotNumbers = new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const chartOptions = {
  fluxos:{title:'Quanto entrou e quanto saiu por mês',kind:'columns',series:[['Receitas','revenue','var(--s1)'],['Despesas','expense','var(--s2)']], min:0,max:18000000,step:6000000, note:'As receitas se mantiveram próximas entre os meses. Junho teve a maior despesa, R$ 156.714,24.'},
  resultado:{title:'Resultado de cada mês',kind:'columns',series:[['Resultado','result','var(--s1)']], min:-1400000,max:3500000,step:1000000, note:'Fevereiro e junho fecharam com déficit. Março teve o maior superávit, R$ 31.319,62.'},
  saldos:{title:'Evolução do saldo e da reserva',kind:'line',series:[['Saldo consolidado','balance','var(--s1)'],['Reserva bruta','reserve','var(--s2)']], min:0,max:24000000,step:8000000, note:'A reserva bruta cresceu em setembro após o aporte de R$ 48.443,00 da conta corrente.'}
};
const get = id => document.getElementById(id);
let currentChart = 'fluxos';
const chartMonth = get('chart-month');
chartMonth.innerHTML=months.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('');
chartMonth.value='8';
chartMonth.addEventListener('change',()=>drawChart(true));
function drawChart(reveal=false) {
  const {title,kind,series,min,max,note} = chartOptions[currentChart];
  const chosen=Number(chartMonth.value);
  drawLabeledChart(get('chart'),{
    labels:months.map(m=>m.name.slice(0,3)),
    datasets:series.map(([name,key,color])=>({name,color,values:months.map(m=>m[key])})),
    kind, columnSpacing:136, columnWidth:38,
    minimum:min, maximum:max,
    formatter:value=>plotNumbers.format(value/100),
    detailFormatter:format,
    detailLabels:months.map(m=>m.name),
    axisFormatter:value=>Math.round(value/100000).toLocaleString('pt-BR')+' mil',
    selected:chosen, reveal,
    onSelect:index=>{chartMonth.value=String(index);drawChart();}
  });
  get('chart-values').textContent=series.map(([label,key])=>label+' '+format(months[chosen][key])).join(' · ');
  get('finance-chart-title').textContent=title;
  get('chart-legend').innerHTML=series.map(([label,,color])=>'<span style="--swatch:'+color+'">'+label+'</span>').join('')+(currentChart==='resultado'?'<span style="--swatch:var(--negative)">Déficit</span>':'');
  get('chart-note').textContent=note;
}
function buttons(id,attr,action) {
  const region = get(id);
  region.addEventListener('click',event => {
    const selected=event.target.closest('button');
    if(!selected) return;
    for(const button of region.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button===selected));
    action(selected.dataset[attr]);
  });
}
function renderIssues(filter) {
  const labels={alta:'Prioridade alta',aberta:'Pendente',resolvida:'Resolvida'};
  const visible=issues.filter(i=>filter==='todas'||i[2]===filter);
  get('issue-count').textContent=visible.length+' '+(visible.length===1?'ocorrência':'ocorrências');
  get('issue-list').innerHTML=visible.map(([title,amount,status,page,fact,hypothesis,request])=>
    '<details class="issue"><summary><span><strong>'+title+'</strong><span class="amount">'+amount+'</span></span><span class="pill '+status+'">'+labels[status]+'</span></summary><div class="issue-body"><p><strong>Evidência.</strong> '+fact+'</p>'+(hypothesis?'<p><strong>Em análise.</strong> '+hypothesis+'</p>':'')+'<p><strong>O que pedir.</strong> '+request+'</p>'+(typeof page==='number'?'<a href="'+report+'#page='+page+'">Consultar o relatório, p. '+page+'</a>':'<a href="'+page+'">Consultar a revisão integrada</a>')+'</div></details>'
  ).join('');
}
const originalUrls = new Map();
const selection = get('month');
function showMonth() {
  const m = months[Number(selection.value)];
  const original=originalUrls.get(m.slug);
  get('month-detail').className='month-detail';
  get('month-detail').innerHTML='<h3>'+m.name+' de 2026</h3><p>'+m.note+'</p><p>Resultado de <strong>'+format(m.result)+'</strong> · '+m.pages+' páginas digitais · '+m.gaps+' posições ausentes na numeração.</p><div class="actions"><a class="button dark" href="'+m.report+'">Abrir relatório mensal</a>'+(original?'<a class="button dark" href="'+original+'" target="_blank" rel="noopener">Abrir original local</a>':'')+'</div>';
}
selection.innerHTML=months.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('');
selection.value='8';
selection.addEventListener('change',showMonth);
get('choose-files').addEventListener('click',()=>get('originals').click());
get('originals').addEventListener('change',event=>{
  const files=[...event.target.files];
  if (!files.length) return;
  for(const file of files) {
    const title=file.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const m=months.find(({slug})=>title.startsWith(slug+' 2026.pdf'));
    if(!m) continue;
    if(originalUrls.has(m.slug)) URL.revokeObjectURL(originalUrls.get(m.slug));
    originalUrls.set(m.slug,URL.createObjectURL(file));
  }
  get('file-status').textContent=originalUrls.size ? originalUrls.size+' de 9 originais disponíveis nesta sessão.' : 'Nenhum PDF mensal reconhecido. Use nomes como JANEIRO 2026.pdf.';
  showMonth();
});
get('finance-table').innerHTML='<table><thead><tr>'+['Mês','Receitas','Despesas','Resultado','Saldo consolidado','Reserva bruta'].map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+months.map(m=>'<tr><th scope="row">'+m.name+'</th>'+['revenue','expense','result','balance','reserve'].map(key=>'<td>'+format(m[key])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
buttons('chart-tabs','chart',chart=>{currentChart=chart;drawChart(true);});
buttons('issue-filters','filter',renderIssues);

renderIssues('todas');
showMonth();
drawChart(true);
