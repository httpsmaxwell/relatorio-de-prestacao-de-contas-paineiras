'use strict';
function drawLabeledChart(target,{labels,datasets,kind='columns',formatter,axisFormatter,selected=0,
  onSelect, minimum, maximum, reveal=false, columnSpacing=122, columnWidth=30}) {
  const host=target.querySelector('.plot-scroll') || document.createElement('div');
  if(!host.parentNode){
    host.className='plot-scroll';
    host.tabIndex=0;
    host.setAttribute('aria-label','Gráfico rolável');
    target.replaceChildren(host);
  }
  const offset=83, gutter=27, height=275, bottom=238, top=31;
  const stride=kind==='line' ? 103 : (datasets.length===1 ? 103 : columnSpacing);
  const width=offset+gutter+stride*labels.length;
  const readings=datasets.flatMap(item=>item.values);
  const lower=minimum ?? Math.min(0,...readings);
  const upper=maximum ?? Math.max(1,...readings)*1.07;
  const x=index=>offset+(index+.5)*stride;
  const y=value=>top+(upper-value)/(upper-lower)*(bottom-top);
  const baseline=y(0);
  const labelMarker=(value,cx,cy,color)=>'<text class="plot-value" x="'+cx+'" y="'+cy+'" fill="'+color+'">'+formatter(value)+'</text>';
  const background=selected===null?'':'<rect x="'+(x(selected)-stride/2+3)+'" y="5" width="'+(stride-6)+'" height="262" rx="5" fill="#edf3e8"/>';
  const ticks=[...new Set([lower, lower+(upper-lower)/2, upper, 0])].sort((a,b)=>a-b)
    .filter((tick,index,all)=>tick===0||!all.some(other=>other===0&&Math.abs(tick-other)<(upper-lower)*.07));
  const grid=ticks.map(value=>'<line x1="'+offset+'" x2="'+(width-gutter)+'" y1="'+y(value)+'" y2="'+y(value)+'" stroke="'+(value===0?'#8c9c93':'#dde4db')+'"/><text class="plot-axis" x="'+(offset-9)+'" y="'+(y(value)+4)+'">'+axisFormatter(value)+'</text>').join('');
  const marks=datasets.map((item,s)=>{
    if(kind==='line'){
      const path=item.values.map((value,index)=>x(index)+','+y(value)).join(' ');
      const points=item.values.map((value,index)=>{
        const cx=x(index),cy=y(value);
        const other=datasets.find((_,j)=>j!==s);
        const above=!other||value>other.values[index]||(value===other.values[index]&&s===0);
        return '<circle cx="'+cx+'" cy="'+cy+'" r="'+(index===selected?4.5:3.3)+'" fill="'+item.color+'"/>'+labelMarker(value,cx,cy+(above?-10:17),item.color);
      }).join('');
      return '<polyline points="'+path+'" fill="none" stroke="'+item.color+'" stroke-width="2.6" stroke-linejoin="round"/>'+points;
    }
    return item.values.map((value,index)=>{
      const cx=x(index)+(s-(datasets.length-1)/2)*Math.floor(stride/2);
      const cy=y(value), fill=value<0?'#9c412c':item.color; const stagger=datasets.length===2 && s===1 && Math.abs(cy-y(datasets[0].values[index]))<16 ? 16 : 0;
      return '<rect x="'+(cx-columnWidth/2)+'" y="'+Math.min(cy,baseline)+'" width="'+columnWidth+'" height="'+Math.max(1,Math.abs(cy-baseline))+'" rx="3" fill="'+fill+'"/>'+labelMarker(value,cx,cy+(value<0?15:-8)-stagger,fill);
    }).join('');
  }).join('');
  const months=labels.map((label,i)=>'<text class="plot-month" x="'+x(i)+'" y="266">'+label+'</text>').join('');
  const hits=onSelect?labels.map((label,index)=>'<rect x="'+(x(index)-stride/2)+'" y="0" width="'+stride+'" height="'+height+'" fill="transparent" data-index="'+index+'"/>').join(''):'';
  host.innerHTML='<svg class="labeled-plot" aria-hidden="true" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+background+grid+marks+months+hits+'</svg>';
  if(reveal && selected!==null && host.scrollWidth>host.clientWidth){
    host.scrollLeft=Math.max(0,x(selected)-host.clientWidth/2);
  }
  host.onclick=event=>{
    const hit=event.target.closest('[data-index]');
    if(hit && onSelect) onSelect(Number(hit.dataset.index));
  };
}
