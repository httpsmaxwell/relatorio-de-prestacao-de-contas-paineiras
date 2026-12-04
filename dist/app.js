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
    selected:chosen, reveal, showSelection:true,
    onSelect:index=>{chartMonth.value=String(index);drawChart();}
  });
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

showMonth();
drawChart(true);
