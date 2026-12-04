'use strict';

const dashboard = document.getElementById('pendencias');
const filters = document.getElementById('panel-filters');
const filterBox = document.getElementById('panel-filter-box');
const sharePanel = document.getElementById('resumo-whatsapp');
const cards = [...dashboard.querySelectorAll('.tracked-issue')];
const theme = document.getElementById('issue-theme');
const status = document.getElementById('issue-status');
const priority = document.getElementById('issue-priority');
const copyStatus = document.getElementById('copy-status');
const message = document.getElementById('whatsapp-text');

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
}

function openLinkedItem() {
  if (location.hash === '#resumo-whatsapp') {
    sharePanel.open = true;
    sharePanel.scrollIntoView({ block: 'start', behavior: 'instant' });
    return;
  }
  const card = cards.find(item => location.hash === '#' + item.id);
  if (!card) return;
  if (card.hidden) {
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
if (location.hash !== '#resumo-whatsapp') sharePanel.open = false;
filters.addEventListener('change', applyFilters);
filters.addEventListener('submit', event => event.preventDefault());
for (const button of dashboard.querySelectorAll('[data-copy]')) button.hidden = false;
dashboard.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const isMessage = button.dataset.copy === 'whatsapp';
  const item = button.closest('.tracked-issue');
  const link = item?.querySelector('.actions a');
  copyStatus.textContent = '';
  if (await copyText(isMessage ? message.value : link.href)) {
    copyStatus.textContent = isMessage ? 'Resumo copiado. Pode colar no WhatsApp.' : 'Link do item copiado.';
  } else if (isMessage) {
    message.focus();
    message.select();
    copyStatus.textContent = 'Selecione Copiar no menu do celular para copiar o resumo.';
  } else {
    link.focus();
    copyStatus.textContent = 'Abra o link deste item e copie o endereço pelo navegador.';
  }
});
window.addEventListener('hashchange', openLinkedItem);
applyFilters();
openLinkedItem();
