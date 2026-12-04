'use strict';

const dashboard = document.getElementById('pendencias');
const filters = document.getElementById('panel-filters');
const filterBox = document.getElementById('panel-filter-box');
const cards = [...dashboard.querySelectorAll('.tracked-issue')];
const theme = document.getElementById('issue-theme');
const status = document.getElementById('issue-status');
const priority = document.getElementById('issue-priority');
const copyStatus = document.getElementById('copy-status');
const shortcuts = document.getElementById('issue-shortcuts');
const showAll = document.getElementById('issue-show-all');
const compactIssues = matchMedia('(max-width: 620px)');
let usingInitialPriority = true;

function syncInitialPriority() {
  if (usingInitialPriority) priority.value = compactIssues.matches ? 'alta' : '';
  applyFilters();
}

function applyFilters() {
  let count = 0;
  for (const card of cards) {
    card.hidden = Boolean(
      (theme.value && card.dataset.themeFilter !== theme.value) ||
      (status.value && card.dataset.status !== status.value) ||
      (priority.value && card.dataset.priority !== priority.value)
    );
    if (!card.hidden) count++;
  }
  document.getElementById('issue-count').textContent = count + ' de ' + cards.length + ' itens';
  document.getElementById('issue-empty').hidden = count !== 0;
  showAll.hidden = count === cards.length;
  for (const chip of shortcuts.querySelectorAll('button')) {
    const select = chip.dataset.field === 'status' ? status : priority;
    chip.setAttribute('aria-pressed', String(select.value === chip.dataset.value));
  }
}

function openLinkedItem() {
  const card = cards.find(item => location.hash === '#' + item.id);
  if (!card) return;
  if (card.hidden) {
    usingInitialPriority = false;
    filters.reset();
    applyFilters();
  }
  card.open = true;
  card.scrollIntoView({ block: 'start', behavior: 'instant' });
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // The browser may deny clipboard access even in a secure context.
    }
  }
  const field = document.createElement('textarea');
  field.className = 'panel-copy-fallback';
  field.value = text;
  field.setAttribute('readonly', '');
  dashboard.append(field);
  const previousFocus = document.activeElement;
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  field.remove();
  previousFocus?.focus({ preventScroll: true });
  return copied;
}

filters.hidden = false;
filterBox.hidden = false;
shortcuts.hidden = false;
compactIssues.addEventListener('change', syncInitialPriority);
filters.addEventListener('change', () => {
  usingInitialPriority = false;
  applyFilters();
});
shortcuts.addEventListener('click', event => {
  const chip = event.target.closest('button');
  if (!chip) return;
  const wasSelected = chip.getAttribute('aria-pressed') === 'true';
  const select = chip.dataset.field === 'status' ? status : priority;
  usingInitialPriority = false;
  filters.reset();
  if (!wasSelected) select.value = chip.dataset.value;
  applyFilters();
});
showAll.addEventListener('click', () => {
  usingInitialPriority = false;
  filters.reset();
  applyFilters();
  document.getElementById('issue-count').focus();
});
filters.addEventListener('submit', event => event.preventDefault());
for (const button of dashboard.querySelectorAll('[data-copy]')) button.hidden = false;
dashboard.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const item = button.closest('.tracked-issue');
  const link = item?.querySelector('.actions a');
  copyStatus.textContent = '';
  if (await copyText(link.href)) copyStatus.textContent = 'Link do item copiado.';
  else {
    link.focus();
    copyStatus.textContent = 'Abra o link deste item e copie o endereço pelo navegador.';
  }
});
window.addEventListener('hashchange', openLinkedItem);
syncInitialPriority();
openLinkedItem();
