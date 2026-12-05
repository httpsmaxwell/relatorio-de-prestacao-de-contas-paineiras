'use strict';

// Quantities from the consumption lines of each invoice, before generation credits.
// Pairs contain kWh and the digital page in the book for that billing month.
const energyUnits = [
  {id:'t1', name:'Torre 1', short:'Torre 1'},
  {id:'t2', name:'Torre 2', short:'Torre 2'},
  {id:'t3', name:'Torre 3', short:'Torre 3'},
  {id:'t4', name:'Torre 4', short:'Torre 4'},
  {id:'t5', name:'Torre 5', short:'Torre 5'},
  {id:'t6', name:'Torre 6', short:'Torre 6'},
  {id:'lazer', name:'Área de lazer', short:'Lazer'},
  {id:'guarita', name:'Guarita e apoio', short:'Guarita'},
  {id:'castelo', name:'Castelo d’água', short:'Castelo'},
  {id:'via', name:'Iluminação interna', short:'Via interna'}
];
const energyBills = [
  {label:'Dez/25', period:'Dezembro de 2025', book:'Janeiro', entries:[[315,46],[246,56],[191,54],[923,58],[473,60],[481,62],[1954,38],[1613,52],[1675,50],[672,48]]},
  {label:'Jan/26', period:'Janeiro de 2026', book:'Fevereiro', entries:[[385,266],[272,278],[205,268],[999,270],[490,272],[503,274],[2191,52],[1585,191],[1210,187],[672,264]]},
  {label:'Fev/26', period:'Fevereiro de 2026', book:'Março', entries:[[394,42],[267,50],[205,44],[1014,52],[466,54],[468,56],[1393,40],[1439,174],[1333,48],[607,178]]},
  {label:'Mar/26', period:'Março de 2026', book:'Abril', entries:[[421,228],[268,226],[205,224],[1087,222],[417,220],[469,232],[1859,230],[1420,234],[1374,236],[672,215,'Maio']]},
  {label:'Abr/26', period:'Abril de 2026', book:'Maio', entries:[[460,231],[260,235],[196,239],[991,243],[418,247],[441,253],[1484,217],[1417,225],[1701,223],[651,221]]},
  {label:'Mai/26', period:'Maio de 2026', book:'Maio', entries:[[349,233],[268,237],[207,241],[949,245],[424,249],[456,251],[1538,219],[1401,229],[1597,227],[672,82,'Junho']]},
  {label:'Jun/26', period:'Junho de 2026', book:'Junho', entries:[[543,199],[282,201],[217,203],[1066,205],[376,207],[366,211],[1718,213],[1383,209],[1200,215],[651,88,'Julho']]},
  {label:'Jul/26', period:'Julho de 2026', book:'Agosto', entries:[[409,113],[266,117],[204,119],[1169,127],[322,111],[353,115],[1926,125],[1414,129],[1166,123],[672,121]]},
  {label:'Ago/26', period:'Agosto de 2026', book:'Setembro', entries:[[390,158],[260,150],[199,156],[1253,154],[322,148],[344,330],[1897,160],[1696,162],[1243,152],[672,164]]}
];

function initEnergyExplorer(){
  const el=id=>document.getElementById(id);
  const billing=el('energy-billing'), scope=el('energy-scope'), unit=el('energy-unit');
  const periods=energyBills.map(bill=>bill.label);
  const number=new Intl.NumberFormat('pt-BR');
  const fmt=value=>number.format(value);
  const source=(bill,entry)=>'Livro de '+(entry[2]||bill.book).toLowerCase()+', p. '+entry[1];

  billing.innerHTML=energyBills.map((bill,index)=>'<option value="'+index+'">'+bill.period+'</option>').join('');
  billing.value=String(energyBills.length-1);
  unit.innerHTML=energyUnits.map((item,index)=>'<option value="'+index+'">'+item.name+'</option>').join('');

  function compare(){
    const bill=energyBills[Number(billing.value)];
    el('energy-compare-period').textContent=bill.period+' · consumo em kWh';
    const indices=energyUnits.map((_,index)=>index).filter(index=>scope.value==='towers'?index<6:index>=6);
    const towerScope=scope.value==='towers';
    const mainIndices=indices.filter(index=>!towerScope||index!==3);
    const renderComparison=(target,chartIndices)=>{
      const values=chartIndices.map(index=>bill.entries[index][0]);
      const peak=Math.max(...energyBills.flatMap(month=>chartIndices.map(index=>month.entries[index][0])));
      drawLabeledChart(target,{
      labels:chartIndices.map(index=>energyUnits[index].short),
      datasets:[{name:'kWh',color:'var(--s1)',values}],
      detailLabels:chartIndices.map(index=>energyUnits[index].name),
      formatter:fmt,axisFormatter:v=>fmt(Math.round(v)),maximum:Math.ceil(peak/400)*400,minimum:0,selected:null,onSelect:index=>{
        unit.value=String(chartIndices[index]);
        history();
      }
      });
    };
    renderComparison(el('energy-compare-chart'),mainIndices);
    const towerFour=el('energy-tower-four');
    if(towerFour){
      towerFour.hidden=!towerScope;
      if(towerScope) renderComparison(towerFour.querySelector('.energy-tower-four-chart'),[3]);
    }
    el('energy-month-table').innerHTML=rowsTable(['Unidade','kWh','Onde conferir'],indices.map(index=>[
      energyUnits[index].name,fmt(bill.entries[index][0]),source(bill,bill.entries[index])
    ]));
  }

  function history(){
    const index=Number(unit.value), item=energyUnits[index];
    const values=energyBills.map(bill=>bill.entries[index][0]);
    drawLabeledChart(el('kwh-chart'),{
      labels:periods,datasets:[{name:item.name,color:'var(--s1)',values}],
      detailLabels:energyBills.map(bill=>bill.period),
      detailFormatter:value=>fmt(value)+' kWh',
      formatter:fmt,axisFormatter:v=>fmt(Math.round(v)),kind:'line',minimum:0,maximum:Math.ceil(Math.max(...energyBills.flatMap(bill=>bill.entries[index][0]))/400)*400,selected:null
    });
    el('energy-unit-label').textContent=item.name;
    el('kwh-table').innerHTML=rowsTable(['Mês faturado','kWh','Onde conferir'],energyBills.map((bill,i)=>[
      bill.period,fmt(values[i]),source(bill,bill.entries[index])
    ]));
  }

  billing.addEventListener('change',compare);
  scope.addEventListener('change',compare);
  unit.addEventListener('change',history);
  compare();
  history();
}
