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
const wideIssues = matchMedia('(min-width: 1100px)');
const issueDetail = document.getElementById('issue-detail');
const detailTitle = document.getElementById('issue-detail-title');
let selectedCard = null;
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
  if (wideIssues.matches && (!selectedCard || selectedCard.hidden)) syncIssueDetail();
  for (const chip of shortcuts.querySelectorAll('button')) {
    const select = chip.dataset.field === 'status' ? status : priority;
    chip.setAttribute('aria-pressed', String(select.value === chip.dataset.value));
  }
}

function showIssueDetail(card) {
  if (selectedCard === card) return;
  if (selectedCard) {
    selectedCard.append(issueDetail.querySelector('.issue-body'));
    selectedCard.querySelector('summary').removeAttribute('aria-controls');
    selectedCard.classList.remove('issue-current');
    if (wideIssues.matches) selectedCard.open = false;
  }
  selectedCard = card;
  issueDetail.hidden = card === null;
  if (!card) return;
  const summary = card.querySelector('summary');
  summary.setAttribute('aria-controls', issueDetail.id);
  card.classList.add('issue-current');
  detailTitle.textContent = summary.querySelector('strong').textContent;
  issueDetail.append(card.querySelector('.issue-body'));
}

function syncIssueDetail() {
  if (!wideIssues.matches) {
    showIssueDetail(null);
    return;
  }
  const openCards = cards.filter(card => card.open && !card.hidden);
  const card = openCards[0] || cards.find(item => !item.hidden) || null;
  showIssueDetail(card);
  if (card) card.open = true;
  for (const other of openCards) if (other !== card) other.open = false;
}

for (const card of cards) {
  card.addEventListener('toggle', event => {
    if (event.target !== card || !wideIssues.matches) return;
    if (card.open && !card.hidden) showIssueDetail(card);
    else if (selectedCard === card) showIssueDetail(null);
  });
}
wideIssues.addEventListener('change', syncIssueDetail);

function openLinkedItem() {
  const card = cards.find(item => location.hash === '#' + item.id);
  if (!card) return;
  if (card.hidden) {
    usingInitialPriority = false;
    filters.reset();
    applyFilters();
  }
  card.open = true;
  if (wideIssues.matches) showIssueDetail(card);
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
  if (!item) return;
  const link = new URL('#' + item.id, location.href).href;
  copyStatus.textContent = '';
  if (await copyText(link)) copyStatus.textContent = 'Link do item copiado.';
  else copyStatus.textContent = 'Não foi possível copiar automaticamente. Abra o item e copie o endereço da página.';
});
window.addEventListener('hashchange', openLinkedItem);
syncInitialPriority();
openLinkedItem();
