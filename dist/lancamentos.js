'use strict';

const entryQuery = document.getElementById('entry-query');
const entryMonth = document.getElementById('entry-month');
const entryCategory = document.getElementById('entry-category');
const entryStatus = document.getElementById('entry-status');
const entryError = document.getElementById('entry-error');
const entryTable = document.getElementById('entry-table');
const entryRows = document.getElementById('entry-rows');
const entryCards = document.getElementById('entry-cards');
const entryExport = document.getElementById('entry-export');
const entryMoney = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const entryDecimal = new Intl.NumberFormat('pt-BR', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 });
const searchable = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
const recordsAvailable = typeof publicEntries !== 'undefined' && Array.isArray(publicEntries);
const sourceEntries = recordsAvailable ? publicEntries : [];
const entryIndex = sourceEntries.map(row => ({
  row,
  text: searchable(row.slice(0, 6).join(' ') + ' ' + entryMoney.format(row[3] / 100))
}));
let entrySelection = [];

for (const [select, column] of [[entryMonth, 0], [entryCategory, 1]]) {
  for (const value of new Set(sourceEntries.map(row => row[column]))) {
    select.add(new Option(value, value));
  }
}

function entryCell(row, tag, value) {
  const cell = document.createElement(tag);
  cell.textContent = value;
  row.append(cell);
  return cell;
}

function renderEntries() {
  if (!recordsAvailable) {
    entryError.hidden = false;
    entryStatus.textContent = '';
    entryTable.hidden = true;
    entryCards.hidden = true;
    entryExport.disabled = true;
    return;
  }
  entryError.hidden = true;
  const phrase = searchable(entryQuery.value.trim()).replace(/\s+/g, ' ');
  entrySelection = entryIndex.filter(({row, text}) =>
    (!entryMonth.value || row[0] === entryMonth.value) &&
    (!entryCategory.value || row[1] === entryCategory.value) &&
    text.includes(phrase)
  ).map(item => item.row);

  const rows = entrySelection.map(([month, category, title, amount, detail, reference, href]) => {
    const row = document.createElement('tr');
    const heading = entryCell(row, 'th', title);
    heading.scope = 'row';
    const description = document.createElement('small');
    description.textContent = category + ' · ' + detail;
    heading.append(description);
    const link = document.createElement('a');
    link.href = href;
    link.textContent = reference;
    heading.append(link);
    entryCell(row, 'td', month);
    entryCell(row, 'td', entryMoney.format(amount / 100));
    return row;
  });
  const cards = rows.map(row => {
    const [heading, month, amount] = row.cells;
    const card = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = heading.firstChild.textContent;
    const meta = document.createElement('div');
    meta.className = 'entry-card-meta';
    const period = document.createElement('span');
    period.textContent = month.textContent;
    const value = document.createElement('strong');
    value.textContent = amount.textContent;
    meta.append(period, value);
    card.append(title, ...[...heading.children].map(node => node.cloneNode(true)), meta);
    return card;
  });
  entryRows.replaceChildren(...rows);
  entryCards.replaceChildren(...cards);
  entryCards.hidden = !cards.length;
  entryTable.hidden = !rows.length;
  entryExport.disabled = !rows.length;
  const count = rows.length;
  entryStatus.textContent = count ? `${count} de ${sourceEntries.length} lançamentos` :
    'Nenhum lançamento encontrado. Tente outro termo ou filtro.';
}

function exportEntries() {
  const rows = [['Mês do registro', 'Categoria', 'Lançamento', 'Valor registrado (R$)', 'Descrição', 'Referência']];
  for (const [month, category, title, amount, detail, reference] of entrySelection) {
    rows.push([month, category, title, entryDecimal.format(amount / 100), detail, reference]);
  }
  const quote = (value, column) => {
    const safe = column !== 3 && /^\s*[=+\-@\t\r]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const csv = rows.map(row => row.map(quote).join(';')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'lancamentos-paineiras-2026.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

entryQuery.addEventListener('input', renderEntries);
entryMonth.addEventListener('change', renderEntries);
entryCategory.addEventListener('change', renderEntries);
entryExport.addEventListener('click', exportEntries);
document.getElementById('entry-panel').hidden = false;
renderEntries();
