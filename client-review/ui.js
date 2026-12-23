'use strict';

const menu = document.getElementById('navigation');
const toggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.documentElement.classList.add('has-menu');
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
if (typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function') {
  for (const opener of document.querySelectorAll('[data-detail]')) {
    const dialog = document.getElementById(opener.getAttribute('aria-controls'));
    opener.addEventListener('click', () => dialog.showModal());
  }
  document.documentElement.classList.add('has-dialogs');
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
}

// Drafts are prepared locally. Only the visitor's mail app can send a message.
function mailPart(value) {
  const clean = value.toWellFormed ? value.toWellFormed() :
    Array.from(value, char => /^[\uD800-\uDFFF]$/.test(char) ? '\uFFFD' : char).join('');
  return encodeURIComponent(clean);
}

for (const panel of document.querySelectorAll('.draft-control')) {
  const checkbox = panel.querySelector('input[type="checkbox"]');
  const message = panel.querySelector('[data-message]');
  const brand = panel.querySelector('[data-brand]');
  const warning = panel.querySelector('.long-draft');
  const {subject, template, version} = panel.dataset;
  const prefix = 'mailto:info@retaildesk.tech?subject=' + mailPart(subject) + '&body=';
  const confirmation = 'Даю согласие на обработку моих персональных данных для ответа на обращение. Редакция от ' + version + '.';

  function getDraft() {
    const lines = template ? template.split('|').map(field => field + ': ').join('\r\n') :
      [brand.value.trim(), message.value.trim()].filter(Boolean).join('\r\n\r\n');
    return prefix + mailPart([confirmation, lines].join('\r\n\r\n').replace(/\r\n?|\n/g, '\r\n'));
  }

  panel.addEventListener('input', () => {
    warning.hidden = getDraft().length <= 2000;
  });
  panel.querySelector('.mail-draft').addEventListener('click', () => {
    if (!checkbox.reportValidity()) return;
    const url = getDraft();
    warning.hidden = url.length <= 2000;
    window.location.assign(url);
  });
  // Returning from another page must not implicitly confirm a different request.
  window.addEventListener('pageshow', () => { checkbox.checked = false; });
  panel.hidden = false;
}
