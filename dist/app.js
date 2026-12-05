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
const plotNumbers = new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const chartOptions = {
  fluxos:{title:'Quanto entrou e quanto saiu por mês',kind:'columns',series:[['Entradas','revenue','var(--s1)'],['Gastos','expense','var(--s2)']], min:0,max:18000000, note:'Em cada par de barras, as entradas ficam à esquerda. Junho foi o mês com mais gastos, R$ 156.714,24.'},
  resultado:{title:'Resultado de cada mês',kind:'columns',series:[['Resultado','result','var(--s1)']], min:-1400000,max:3500000, note:'Os gastos superaram as entradas em fevereiro e junho. Março teve o maior resultado positivo, R$ 31.319,62.'},
  saldos:{title:'Quanto havia nas contas e no fundo de reserva',kind:'line',series:[['Saldo total','balance','var(--s1)'],['Fundo de reserva (bruto)','reserve','var(--s2)','6 4']], min:0,max:24000000, note:'A linha tracejada mostra o fundo de reserva, que faz parte do saldo total. Em setembro, R$ 48.443,00 foram transferidos da conta corrente para a reserva.'}
};
const get = id => document.getElementById(id);
const year = 2026;
let currentChart = 'fluxos';
let selectedMonth = months.length - 1;
const chartMonth = get('chart-month');
const selection = get('month');
const monthOptions = months.map((month, index) =>
  '<option value="' + index + '">' + month.name + ' de ' + year + '</option>'
).join('');
for (const select of [chartMonth, selection].filter(Boolean)) select.innerHTML = monthOptions;

const totals = months.reduce((sum, month) => ({
  revenue: sum.revenue + month.revenue,
  expense: sum.expense + month.expense,
  result: sum.result + month.result
}), {revenue: 0, expense: 0, result: 0});
for (const [key, value] of Object.entries({...totals, balance: months.at(-1).balance})) {
  const summary = get('summary-' + key);
  if (summary) summary.textContent = format(value);
}

function selectMonth(index, reveal = true) {
  selectedMonth = index;
  const month = months[index];
  if (selection) {
    selection.value = String(index);
    showMonth();
  }
  if (chartMonth) {
    chartMonth.value = String(index);
    get('selected-report').href = month.report;
    get('selected-report').textContent = 'Ver relatório de ' + month.name.toLocaleLowerCase('pt-BR');
    drawChart(reveal);
  }
}

function drawChart(reveal = false) {
  const {title,kind,series,min,max,note} = chartOptions[currentChart];
  get('finance-chart-title').textContent = title;
  get('chart-note').textContent = note;
  drawLabeledChart(get('chart'), {
    labels: months.map(month => month.name.slice(0,3)),
    datasets: series.map(([name, key, color, dash]) => ({name, color, dash, values: months.map(month => month[key])})),
    kind, columnSpacing:136, columnWidth:38,
    minimum:min, maximum:max,
    formatter: value => plotNumbers.format(value / 100),
    detailFormatter: format,
    detailLabels: months.map(month => month.name + ' de ' + year),
    axisFormatter: value => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',notation:'compact',maximumFractionDigits:0}).format(value/100),
    selected: selectedMonth, reveal, showSelection: true, readingFirst: true,
    onSelect: index => selectMonth(index, false)
  });
  showFinanceTable(title, series);
}

function showFinanceTable(title, series) {
  const columns = series.map(([label]) => '<th scope="col">' + label + '</th>').join('');
  const rows = months.map((month, index) => {
    const values = series.map(([, key]) => '<td>' + format(month[key]) + '</td>').join('');
    const current = index === selectedMonth ? ' aria-current="true"' : '';
    return '<tr><th scope="row"' + current + '>' + month.name + '</th>' + values + '</tr>';
  }).join('');
  get('finance-table').innerHTML = '<table><caption>' + title + ' · ' + year +
    ' · em reais</caption><thead><tr><th scope="col">Mês</th>' + columns + '</tr></thead><tbody>' + rows + '</tbody></table>';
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
function showMonth() {
  const m = months[selectedMonth];
  const original=originalUrls.get(m.slug);
  get('month-detail').className='month-detail';
    get('month-detail').innerHTML='<h3>'+m.name+' de '+year+'</h3><p>'+m.note+'</p><div class="month-kpis" aria-label="Resumo financeiro de '+m.name+'"><article><span>Entradas</span><strong>'+format(m.revenue)+'</strong></article><article><span>Gastos</span><strong>'+format(m.expense)+'</strong></article><article><span>Resultado</span><strong>'+format(m.result)+'</strong></article></div><p>'+m.pages+' páginas digitais · '+m.gaps+' saltos na numeração das folhas.</p><div class="actions"><a class="button dark" href="'+m.report+'">Abrir relatório mensal</a>'+(original?'<a class="button dark" href="'+original+'" target="_blank" rel="noopener">Abrir original local</a>':'')+'</div>';
}
for (const select of [chartMonth, selection].filter(Boolean)) {
  select.addEventListener('change', () => selectMonth(Number(select.value)));
}
get('choose-files')?.addEventListener('click',()=>get('originals').click());
get('originals')?.addEventListener('change',event=>{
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
if (chartMonth) {
  buttons('chart-tabs','chart',chart=>{currentChart=chart;drawChart(true);});
  get('monthly-panel').hidden = false;
}
selectMonth(selectedMonth);
