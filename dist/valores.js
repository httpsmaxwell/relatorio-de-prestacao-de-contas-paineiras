'use strict';
const monthLabels = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set'];
const spending = {
  consumo:[1763567,700446,2734022,1482487,1221995,2038632,1648932,730877,1814148],
  contratos:[6963751,7752637,6424772,8002153,7020848,8529334,7737455,6863535,8178916],
  despesas:[14701830,14840510,11533297,12118591,12193868,15671424,13961301,13365631,12340021],
  energia:[678049,688448,671324,584299,1194697,678232,58235,686453,736100],
  gas:[1073270,0,2050700,884940,14300,1360400,1564400,31300,1065050],
  telefone:[12248,11998,11998,13248,12998,0,26297,13124,12998]
};
const vendorItems = [
  ['Janeiro','Portaria','Tower Tecnologia','Dez/25',2931131,'NF 178 · jan. pp. 25, 63–64'],
  ['Junho','Portaria','Tower Tecnologia','Mai/26',2806056,'NF 93 · jun. pp. 35 e 133–135'],
  ['Junho','Limpeza','Royal Clean','Mai/26',2768055,'NF 79 · jun. pp. 86–87'],
  ['Junho','Limpeza','Royal Clean','11 dias de jun/26',1029508,'NF 85 · jun. pp. 116–117'],
  ['Julho','Portaria','A. dos Santos Souza','Jun/26',3383100,'NF 30 · jul. pp. 32 e 41–42'],
  ['Julho','Limpeza','A. dos Santos Souza','Jun/26',1721300,'NF 31 · jul. pp. 32 e 43–44'],
  ['Agosto','Portaria','A. dos Santos Souza','Jul/26',3311142,'NF 37 · ago. pp. 34 e 50–51'],
  ['Agosto','Limpeza','A. dos Santos Souza','Jul/26',1685522,'NF 40 · ago. pp. 34 e 56–57'],
  ['Setembro','Portaria','A. dos Santos Souza','Ago/26',3311142,'NF 44 · set. pp. 37 e 55–56'],
  ['Setembro','Limpeza','A. dos Santos Souza','Ago/26',1685522,'NF 45 · set. pp. 37 e 54–55'],
  ['Setembro','Portaria','Tower Tecnologia (emissora)','1 a 11 de jun/26',1168129,'NF 121 · set. pp. 38 e 256–257']
];
const currency = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const asMoney = cents => currency.format(cents/100);
const plain = new Intl.NumberFormat('pt-BR');
const asPercent = fraction => (fraction*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
const sum = values => values.reduce((total,value)=>total+value,0);
const rowsTable = (heads,rows) => '<div class="table-wrap" tabindex="0"><table><thead><tr>'+heads.map(head=>'<th scope="col">'+head+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const series = (name, values, color) => ({name,values,color});
const colors = ['var(--s1)','var(--s2)','var(--s3)'];
function barPanel(target,{labels,datasets,formatter,initial=labels.length-1,kind='columns',unit='reais',filter=false}) {
  const decimals=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  let selected=initial;
  target.innerHTML='<div class="plot-control"><label>Mês <select class="plot-period"></select></label></div><p class="plot-unit">Valores em '+unit+'. Toque no gráfico para manter os valores selecionados abaixo dele.</p><div class="plot-host"></div><div class="value-strip" aria-live="polite"></div>';
  const control=target.querySelector('.plot-control');
  const period=target.querySelector('.plot-period');
  const plot=target.querySelector('.plot-host');
  const strip=target.querySelector('.value-strip');
  period.innerHTML=labels.map((label,i)=>'<option value="'+i+'">'+label+'</option>').join('');
  let category;
  if(filter){
    control.insertAdjacentHTML('beforeend','<label>Despesa <select class="plot-category">'+datasets.map((item,i)=>'<option value="'+i+'">'+item.name+'</option>').join('')+'</select></label>');
    category=target.querySelector('.plot-category');
    category.addEventListener('change',render);
  }
  function render(reveal=false){
    const displayed=category?[datasets[Number(category.value)]]:datasets;
    drawLabeledChart(plot,{labels,datasets:displayed,kind,selected,reveal:reveal===true,
      formatter:unit==='reais'?value=>decimals.format(value/100):value=>plain.format(value),
      detailFormatter:formatter,
      axisFormatter:unit==='reais'?value=>plain.format(Math.round(value/100)):value=>plain.format(Math.round(value)),
      maximum:category?Math.ceil(Math.max(...datasets.flatMap(item=>item.values))/500000)*500000:undefined,
      onSelect:index=>{selected=index;render();}
    });
    period.value=String(selected);
    strip.innerHTML='<strong>'+labels[selected]+'</strong>'+displayed.map(item=>'<span style="--swatch:'+item.color+'">'+item.name+' <b>'+formatter(item.values[selected])+'</b></span>').join('');
  }
  period.addEventListener('change',()=>{selected=Number(period.value);render(true);});
  render();
}
const article = document.body.dataset.page;
if(article==='consumo') {
  initEnergyExplorer();
  document.querySelector('#cons-total').textContent=asMoney(sum(spending.consumo));
  document.querySelector('#cons-energy').textContent=asMoney(sum(spending.energia));
  document.querySelector('#cons-gas').textContent=asMoney(sum(spending.gas));
  document.querySelector('#cons-phone').textContent=asMoney(sum(spending.telefone));
  barPanel(document.querySelector('#cons-chart'),{labels:monthLabels,datasets:[series('Energia',spending.energia,colors[0]),series('Gás',spending.gas,colors[1]),series('Telefonia',spending.telefone,colors[2])],formatter:asMoney,initial:5,filter:true});
  document.querySelector('#cons-table').innerHTML=rowsTable(['Mês','Energia','Gás','Telefonia','Total'],monthLabels.map((month,i)=>[month,...['energia','gas','telefone','consumo'].map(key=>asMoney(spending[key][i]))]));
}
if(article==='contratos') {
  document.querySelector('#ct-total').textContent=asMoney(sum(spending.contratos));
  document.querySelector('#ct-share').textContent=asPercent(sum(spending.contratos)/sum(spending.despesas));
  document.querySelector('#ct-peak').textContent=asMoney(Math.max(...spending.contratos));
  barPanel(document.querySelector('#ct-chart'),{labels:monthLabels,datasets:[series('Contratos',spending.contratos,colors[0]),series('Demais despesas',spending.despesas.map((value,i)=>value-spending.contratos[i]),colors[1])],formatter:asMoney,initial:5});
  document.querySelector('#ct-table').innerHTML=rowsTable(['Mês','Contratos','Demais despesas','Total','% em contratos'],monthLabels.map((month,i)=>[month,asMoney(spending.contratos[i]),asMoney(spending.despesas[i]-spending.contratos[i]),asMoney(spending.despesas[i]),asPercent(spending.contratos[i]/spending.despesas[i])]));
  const vendorFilter=document.querySelector('#vendor-filter');
  function showVendors(){
    const items=vendorItems.filter(item=>vendorFilter.value==='todos'||vendorFilter.value===item[1]);
    document.querySelector('#vendor-count').textContent=items.length+' pagamentos na seleção';
    document.querySelector('#vendor-table').innerHTML=rowsTable(['Pago em','Serviço','Empresa na nota','Competência','Líquido pago','Referência'],items.map(([month,service,vendor,period,value,source])=>[month,service,vendor,period,asMoney(value),source]));
  }
  vendorFilter.addEventListener('change',showVendors);
  showVendors();
}
if(article==='inicio'){
  document.querySelector('#details-consumo').textContent=asMoney(sum(spending.consumo));
  document.querySelector('#details-contratos').textContent=asMoney(sum(spending.contratos));
}
if(article==='consumo'){
  const september=[
    ['Torre 5',9153,'147–148'],['Torre 2',23815,'149–150'],['Castelo d’água',113641,'151–152'],
    ['Torre 4',114542,'153–154'],['Torre 3',18227,'155–156'],['Torre 1',35744,'157–158'],
    ['Área de lazer',174008,'159–160'],['Guarita e apoio',154685,'161–162'],
    ['Iluminação interna',61339,'163–164'],['Torre 6',30946,'329–330']
  ];
  document.querySelector('#sept-energy-table').innerHTML=rowsTable(['Unidade','Pago','Páginas no original'],september.map(([name,value,ref])=>[name,asMoney(value),ref]));
  const towers = september.filter(([name]) => name.startsWith('Torre')).sort(([a], [b]) => a.localeCompare(b, 'pt-BR'));
  const towerChart = document.getElementById('sept-tower-chart');
  const showTower = selected => drawLabeledChart(towerChart, {
    labels: towers.map(([name]) => name.replace('Torre ', 'T')),
    detailLabels: towers.map(([name]) => name + ' · pago em setembro de 2026'),
    datasets: [{name: 'Pago', color: 'var(--s1)', values: towers.map(([, amount]) => amount)}],
    formatter: asMoney,
    axisFormatter: cents => 'R$ ' + plain.format(Math.round(cents / 100)),
    minimum: 0, selected, showSelection: true, readingFirst: true, onSelect: showTower
  });
  showTower(0);
}
