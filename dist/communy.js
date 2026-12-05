'use strict';

const parseAmount = cell => {
  const text = cell.textContent.trim().replace(/−/g, '-').replace(/\s/g, '').replace(/R\$/g, '');
  if (!/[\d]/.test(text)) return null;
  const normalized = text.replace(/\./g, '').replace(',', '.').replace(/[^\d.+-]/g, '');
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
};

function markPair(row, left, right) {
  const cells = [...row.children];
  const a = parseAmount(cells[left]), b = parseAmount(cells[right]);
  if (a === null || b === null || Math.abs(a - b) < 0.005) return 0;
  row.classList.add('has-difference');
  cells[left].classList.add('difference-cell');
  cells[right].classList.add('difference-cell');
  return Math.abs(a - b);
}

for (const table of document.querySelectorAll('.communy-table table')) {
  const columnCount = table.tHead?.rows[0]?.cells.length || 0;
  const headings = [...(table.tHead?.rows[0]?.cells || [])].map(cell => cell.textContent.trim().toLowerCase());
  for (const row of table.tBodies[0]?.rows || []) {
    if (columnCount === 3) markPair(row, 1, 2);
    if (columnCount === 7 && headings.some(text => text.includes('receita app'))) {
      markPair(row, 1, 2);
      markPair(row, 3, 4);
      markPair(row, 5, 6);
    }
    if (columnCount === 7 && headings.some(text => text.includes('reserva app'))) {
      markPair(row, 2, 3);
      markPair(row, 4, 5);
    }
    if (columnCount === 5 && table.closest('#divergencias')) markPair(row, 2, 3);
    if (columnCount === 4 && table.closest('#divergencias')) markPair(row, 1, 2);
  }
}

const months = [...document.querySelectorAll('#por-mes .month-check')];
const score = item => Math.max(0, ...[...item.querySelectorAll('.communy-table table')]
  .flatMap(table => [...table.tBodies[0]?.rows || []])
  .map(row => {
    const cells = [...row.children];
    return cells.length === 3 ? Math.abs((parseAmount(cells[1]) ?? 0) - (parseAmount(cells[2]) ?? 0)) : 0;
  }));
months.sort((a, b) => score(b) - score(a));
const monthList = document.querySelector('#por-mes .issue-list');
for (const month of months) monthList.append(month);
