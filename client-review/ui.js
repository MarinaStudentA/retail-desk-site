'use strict';

const menu = document.getElementById('navigation');
const toggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
for (const opener of document.querySelectorAll('[data-detail]')) {
  const dialog = document.getElementById(opener.getAttribute('aria-controls'));
  opener.addEventListener('click', () => dialog.showModal());
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
}
for (const panel of document.querySelectorAll('.email-panel')) {
  const draft = panel.querySelector('.mail-draft');
  const brand = panel.querySelector('[data-brand]');
  const message = panel.querySelector('[data-message]');
  // Keep the entire request in the body. Address and subject are fixed.
  function updateDraft() {
    const body = [brand.value.trim(), message.value.trim()].filter(Boolean).join('\r\n\r\n');
    draft.href = 'mailto:info@retaildesk.tech?subject=Retail%20Desk&body=' + encodeURIComponent(body.toWellFormed ? body.toWellFormed() : Array.from(body, char => /^[\uD800-\uDFFF]$/.test(char) ? '\uFFFD' : char).join(''));
  }
  panel.querySelector('.draft-fields').hidden = false;
  panel.addEventListener('input', updateDraft);
}
