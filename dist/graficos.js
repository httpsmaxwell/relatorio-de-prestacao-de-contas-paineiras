'use strict';
const axisMeasure = document.createElement('canvas').getContext('2d');
/*
  Gráfico SVG responsivo (colunas ou linhas). Mesma API de antes.
  - Largura confortável: mostra o valor de todas as colunas.
  - Tela estreita (modo compacto): ajusta as colunas ao contêiner, sem rolagem,
    e rotula só o mês selecionado. Os demais valores aparecem no tooltip.
  - O mouse mostra uma prévia. Toque, clique ou teclado mantêm a leitura selecionada.
*/
function drawLabeledChart(target, options) {
  let host = target.querySelector('.plot-scroll');
  if (!host) {
    host = document.createElement('div');
    host.className = 'plot-scroll';
    host.tabIndex = 0;
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', 'Gráfico interativo. Toque ou use as setas para consultar os valores.');
    const reading = document.createElement('div');
    reading.className = 'plot-reading';
    reading.setAttribute('role', 'status');
    reading.hidden = true;
    if (options.readingFirst) {
      target.replaceChildren(reading, host);
    } else {
      target.replaceChildren(host, reading);
    }
  }
  if (target._chartOptions && options.selected === null) target._chartReading = null;
  target._chartOptions = options;
  paintChart(target, host);
  if (!target._chartObserver && 'ResizeObserver' in window) {
    let lastWidth = target.clientWidth;
    target._chartObserver = new ResizeObserver(() => {
      if (Math.abs(target.clientWidth - lastWidth) > 1) {
        lastWidth = target.clientWidth;
        paintChart(target, host);
      }
    });
    target._chartObserver.observe(target);
  }
}

function paintChart(target, host) {
  const {labels, datasets, kind = 'columns', formatter, axisFormatter, selected = 0,
    onSelect, minimum, maximum, reveal = false, columnSpacing = 122, columnWidth = 30,
    detailLabels = labels, detailFormatter = formatter, showSelection = false} = target._chartOptions;
  const reading = target.querySelector('.plot-reading');
  const multi = datasets.length > 1;
  const fullStride = kind === 'line' ? 103 : (multi ? columnSpacing : 103);
  const readings = datasets.flatMap(item => item.values);
  const lower = minimum ?? Math.min(0, ...readings);
  const upper = maximum ?? Math.max(1, ...readings) * 1.07;
  const span = upper - lower;
  const rawStep = span / 4;
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(rawStep, 1)));
  const fraction = rawStep / magnitude;
  const niceStep = (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10) * magnitude;
  const ticks = [];
  for (let tick = Math.ceil(lower / niceStep) * niceStep; tick <= upper + niceStep * 1e-8; tick += niceStep) ticks.push(tick);
  if (lower < 0 && upper > 0 && !ticks.some(tick => Math.abs(tick) < niceStep * 1e-8)) ticks.push(0);
  ticks.sort((a, b) => a - b);
  const tickLabels = ticks.map(value => axisFormatter(value));
  if (axisMeasure) {
    const style = getComputedStyle(target);
    const axisFontSize = style.getPropertyValue('--plot-axis-font-size').trim();
    axisMeasure.font = axisFontSize + ' ' + style.fontFamily;
  }
  const tickWidth = Math.max(...tickLabels.map(label => axisMeasure
    ? axisMeasure.measureText(label).width
    : label.length * 12));
  const tickOffset = Math.ceil(tickWidth) + 12;
  const fullOffset = Math.max(83, tickOffset), fullGutter = 27;
  const fullWidth = fullOffset + fullGutter + fullStride * labels.length;
  const avail = target.clientWidth;
  const compact = avail > 0 && avail < fullWidth;
  const offset = compact ? Math.max(avail < 460 ? 46 : 52, tickOffset) : fullOffset;
  const gutter = compact ? 8 : fullGutter;
  const room = compact ? Math.floor((avail - offset - gutter) / labels.length * 100) / 100 : fullStride;
  const minStride = labels.every(label => String(label).length <= 3) ? 23 : 30;
  const clamped = compact && room < minStride;
  const stride = compact ? Math.max(minStride, room) : fullStride;
  const width = offset + gutter + stride * labels.length;
  const crowded = compact && labels.some(l => String(l).length * 6.6 > stride - 4);
  const split = label => { const t = String(label); const i = t.search(/[ \/]/); return i > 0 && crowded ? [t.slice(0, i + (t[i] === '/' ? 1 : 0)), t.slice(i + (t[i] === '/' ? 1 : 1))] : [t]; };
  const height = crowded ? 290 : 275, bottom = 238, top = 31;
  const barWidth = compact ? Math.min(columnWidth, stride * (multi ? .34 : .56)) : columnWidth;
  const barGap = compact ? barWidth + 2 : Math.floor(stride / 2);

  const x = index => offset + (index + .5) * stride;
  const y = value => top + (upper - value) / (upper - lower) * (bottom - top);
  const baseline = y(0);
  const showLabel = index => !compact || (index === selected && !(multi && kind !== 'line'));
  const labelMarker = (value, cx, cy, index) => {
    if (!showLabel(index)) return '';
    const text = formatter(value);
    const half = text.length * 3.7;
    const safeX = Math.min(Math.max(cx, half + 4), width - half - 4);
    return '<text class="plot-value" x="' + safeX + '" y="' + cy + '">' + text + '</text>';
  };
  const background = selected === null ? '' :
    '<rect class="plot-sel" x="' + (x(selected) - stride / 2 + 2) + '" y="5" width="' + (stride - 4) + '" height="' + (height - 7) + '" rx="6"/>';
  const grid = ticks.map((value, index) =>
    '<line class="' + (value === 0 ? 'plot-zero' : 'plot-grid') + '" x1="' + offset + '" x2="' + (width - gutter) +
    '" y1="' + y(value) + '" y2="' + y(value) + '"/><text class="plot-axis" x="' + (offset - 8) + '" y="' + (y(value) + 4) + '">' +
    tickLabels[index] + '</text>').join('');

  const marks = datasets.map((item, s) => {
    if (kind === 'line') {
      const path = item.values.map((value, index) => x(index) + ',' + y(value)).join(' ');
      const points = item.values.map((value, index) => {
        const cx = x(index), cy = y(value);
        const other = datasets.find((_, j) => j !== s);
        const above = !other || value > other.values[index] || (value === other.values[index] && s === 0);
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (index === selected ? 5 : 3.4) + '" fill="' + item.color +
          '" stroke="var(--paper)" stroke-width="1.5"/>' + labelMarker(value, cx, cy + (above ? -11 : 19), index);
      }).join('');
      const pattern = item.dash ? ' stroke-dasharray="' + item.dash + '"' : ' pathLength="1"';
      return '<polyline' + pattern + ' points="' + path + '" fill="none" stroke="' + item.color + '" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>' + points;
    }
    return item.values.map((value, index) => {
      const cx = x(index) + (s - (datasets.length - 1) / 2) * barGap;
      const cy = y(value), fill = value < 0 ? 'var(--negative)' : item.color;
      const stagger = multi && s === 1 && Math.abs(cy - y(datasets[0].values[index])) < 16 ? 16 : 0;
      const dim = selected !== null && index !== selected && compact && !showSelection ? ' opacity=".55"' : '';
      return '<rect x="' + (cx - barWidth / 2) + '" y="' + Math.min(cy, baseline) + '" width="' + barWidth +
        '" height="' + Math.max(1, Math.abs(cy - baseline)) + '" rx="3" fill="' + fill + '"' + dim + '/>' +
        labelMarker(value, cx, cy + (value < 0 ? 16 : -8) - stagger, index);
    }).join('');
  }).join('');
  const months = labels.map((label, i) =>
    '<text class="plot-month' + (i === selected ? ' is-selected' : '') + '" x="' + x(i) + '" y="' + (crowded ? 260 : 266) + '"' +
    (crowded ? ' style="font-size:11px"' : '') + '>' + split(label).map((part, k) => '<tspan x="' + x(i) + '" dy="' + (k ? 14 : 0) + '">' + part + '</tspan>').join('') + '</text>').join('');
  const hits = labels.map((label, index) =>
    '<rect class="plot-hit" x="' + (x(index) - stride / 2) + '" y="0" width="' + stride + '" height="' + height +
    '" fill="transparent" data-index="' + index + '"' + (onSelect ? ' style="cursor:pointer"' : '') + '/>').join('');

  const firstPaint = !host.querySelector('svg');
  host.innerHTML = '<svg class="labeled-plot' + (firstPaint ? ' plot-enter' : '') + '" aria-hidden="true" width="' + width + '" height="' + height +
    '" viewBox="0 0 ' + width + ' ' + height + '"' + (clamped ? ' style="min-width:' + width + 'px"' : '') + '>' +
    background + grid + marks + months + hits + '</svg><div class="plot-tip" hidden></div>';

  const svg = host.querySelector('svg');
  const tip = host.querySelector('.plot-tip');
  const readingMarkup = index =>
    '<strong>' + detailLabels[index] + '</strong>' + datasets.map(item =>
      '<span><i aria-hidden="true" style="background:' + item.color + '"></i>' +
      item.name + ' <b>' + detailFormatter(item.values[index]) + '</b></span>').join('');
  const showTip = index => {
    tip.innerHTML = readingMarkup(index);
    tip.hidden = false;
    const ratio = svg.getBoundingClientRect().width / width;
    const half = tip.offsetWidth / 2;
    const left = Math.min(Math.max(x(index) * ratio, host.scrollLeft + half + 4), host.scrollLeft + host.clientWidth - half - 4);
    tip.style.left = left + 'px';
  };
  svg.addEventListener('pointermove', event => {
    if (showSelection || event.pointerType !== 'mouse' || target._chartReading != null) return;
    const hit = event.target.closest('[data-index]');
    if (hit) showTip(Number(hit.dataset.index)); else tip.hidden = true;
  });
  svg.addEventListener('pointerleave', () => { tip.hidden = true; });

  if (reveal && selected !== null && host.scrollWidth > host.clientWidth) {
    host.scrollLeft = Math.max(0, x(selected) - host.clientWidth / 2);
  }
  function showReading(index) {
    reading.hidden = false;
    const markup = readingMarkup(index);
    if (reading.innerHTML !== markup) reading.innerHTML = markup;
  }
  if (target._chartReading != null) {
    target._chartReading = selected ?? target._chartReading;
    showReading(target._chartReading);
  } else if (showSelection && selected !== null) {
    showReading(selected);
  } else {
    reading.hidden = true;
    reading.textContent = '';
  }

  function pick(index, scrollToPoint = false) {
    target._chartReading = index;
    tip.hidden = true;
    if (scrollToPoint) {
      const center = x(index) * svg.getBoundingClientRect().width / width;
      if (center < host.scrollLeft || center > host.scrollLeft + host.clientWidth) {
        host.scrollLeft = Math.max(0, center - host.clientWidth / 2);
      }
    }
    onSelect?.(index);
    // Some consumers redraw this SVG in onSelect; their new paint restores the reading.
    if (host.contains(svg)) showReading(index);
  }
  host.onkeydown = event => {
    if (event.key === 'Escape') {
      tip.hidden = true;
      target._chartReading = null;
      if (showSelection && selected !== null) showReading(selected);
      else {
        reading.hidden = true;
        reading.textContent = '';
      }
      return;
    }
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const current = target._chartReading ?? selected ?? (step > 0 ? -1 : 0);
    pick((current + step + labels.length) % labels.length, true);
  };
  host.onclick = event => {
    const hit = event.target.closest('[data-index]');
    if (!hit) return;
    pick(Number(hit.dataset.index));
  };
}
