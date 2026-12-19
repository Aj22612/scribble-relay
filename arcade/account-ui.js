// Presentation for the main site only. Games continue to use /account.js on its own.
(function enhanceAccounts() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceAccounts, { once: true });
    return;
  }
  const { icon } = window.Arcade;
  const account = document.getElementById('sa-account');

  function decorateHeader() {
    const login = account.querySelector('#sa-open');
    if (login && !login.querySelector('svg')) {
      login.insertAdjacentHTML('afterbegin', icon('ticket'));
      login.setAttribute('aria-haspopup', 'dialog');
    }
    const me = account.querySelector('#sa-me');
    if (!me) return;
    const menu = account.querySelector('.sa-menu');
    me.setAttribute('aria-expanded', String(!!menu));
    if (!me.querySelector('svg')) {
      me.setAttribute('aria-label', 'Account for ' + me.lastElementChild.textContent);
      me.removeAttribute('aria-haspopup'); // A disclosure of links, not an ARIA application menu.
      me.insertAdjacentHTML('beforeend', icon('down'));
    }
    if (!menu) {
      me.removeAttribute('aria-controls');
      return;
    }
    if (menu.id) return;
    menu.id = 'sa-links';
    me.setAttribute('aria-controls', menu.id);
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Account');
    const entries = [
      ['a[href="/profile"]', 'user', 'My profile'],
      ['a[href="/profile#friends"]', 'users', 'Friends'],
      ['a[href="/profile#settings"]', 'settings', 'Settings'],
      ['a[href="/admin"]', 'shield', 'Admin'],
      ['#sa-app', 'download', 'Get the app'],
      ['#sa-out', 'logout', 'Log out']
    ];
    for (const [selector, glyph, caption] of entries) {
      const item = menu.querySelector(selector);
      if (item) item.innerHTML = icon(glyph) + caption;
    }
  }

  if (account) {
    // /account.js redraws the button on login, session refresh and profile edits.
    new MutationObserver(decorateHeader).observe(account, { childList: true, subtree: true });
    decorateHeader();
    account.addEventListener('keydown', e => {
      const me = account.querySelector('#sa-me');
      if (!me) return;
      const menu = account.querySelector('.sa-menu');
      if (menu && e.key === 'Escape') {
        e.preventDefault();
        me.click();
        me.focus();
      }
      if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      if (!menu) me.click();
      const items = Array.from(account.querySelectorAll('.sa-menu a, .sa-menu button'));
      const i = items.indexOf(document.activeElement);
      const next = e.key === 'ArrowUp' ? Math.max(0, i) - 1 : i + 1;
      items[(next + items.length) % items.length]?.focus();
    });
    account.addEventListener('focusout', e => {
      if (e.relatedTarget && !account.contains(e.relatedTarget) && account.querySelector('.sa-menu')) {
        account.querySelector('#sa-me').click();
      }
    });
  }

  function passwordToggle(field) {
    const wrap = document.createElement('div');
    wrap.className = 'sa-password';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', field.id);
    toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M2 12Q11.4-2.5 22 12Q12 26.2 2 12Z"/><circle cx="12" cy="12" r="3.1"/><path d="m4 3 16 18"/></svg>';
    const update = () => {
      toggle.setAttribute('aria-label', field.type === 'password' ? 'Show password' : 'Hide password');
    };
    toggle.onclick = () => {
      field.type = field.type === 'password' ? 'text' : 'password';
      update();
    };
    update();
    field.before(wrap);
    wrap.append(field, toggle);
  }

  // Keep the original inputs, error regions and submit handlers. No credentials are copied.
  function decorateDialog(overlay) {
    if (overlay.classList.contains('sa-dialog') || !overlay.querySelector('#sa-f, #sa-fl')) return;
    overlay.classList.add('sa-dialog');
    const title = overlay.querySelector('h2');
    title.id = 'sa-dialog-title';
    overlay.querySelector('.sa-card').setAttribute('aria-labelledby', title.id);
    const close = overlay.querySelector('#sa-x');
    if (close) close.innerHTML = icon('close');
    const tabs = overlay.querySelector('.sa-tabs');
    if (tabs) {
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Account access');
      title.textContent = tabs.querySelector('[data-m="login"][aria-pressed="true"]') ? 'Welcome back' : 'Join the arcade';
      // Selecting the current mode again should not clear a half-completed form.
      tabs.querySelector('[aria-pressed="true"]').onclick = null;
    }

    const names = { 'sa-u': 'Username', 'sa-p': 'Password', 'sa-n': 'Display name' };
    for (const field of overlay.querySelectorAll('.sa-in')) {
      const label = document.createElement('label');
      label.htmlFor = field.id;
      label.textContent = names[field.id];
      field.before(label);
      field.removeAttribute('placeholder');
      if (field.id === 'sa-n' && tabs) field.placeholder = 'Optional, visible to friends';
      if (field.id === 'sa-p') passwordToggle(field);
    }
    overlay.querySelector('#sa-fl')?.setAttribute('aria-live', 'polite');
    if (!overlay.contains(document.activeElement)) close?.focus({ preventScroll: true });

    overlay.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const targets = overlay.querySelectorAll('button:enabled, a[href], input:enabled');
      if (!targets.length) return;
      const first = targets[0], last = targets[targets.length - 1];
      if (e.shiftKey ? e.target === first : e.target === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    });
  }

  function decorateAnnouncement(bar) {
    // Keep notices in document flow, clear of both the navigation and the page controls.
    if (bar.dataset.ready) return;
    bar.dataset.ready = 'true';
    const text = bar.querySelector('span');
    text.textContent = text.textContent.replace(/^📣 /u, '');
    bar.insertAdjacentHTML('afterbegin', icon('bell'));
    bar.querySelector('button').innerHTML = icon('close');
    document.body.prepend(bar);
  }

  let previous;
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.sa-ov')) previous = e.target;
  });
  function decorate(node) {
    if (node.nodeType !== 1) return;
    if (node.matches('.sa-ov')) decorateDialog(node);
    if (node.matches('.sa-ann')) decorateAnnouncement(node);
  }
  new MutationObserver(records => {
    let closed = false;
    for (const record of records) {
      record.addedNodes.forEach(decorate);
      for (const node of record.removedNodes) {
        if (node.classList?.contains('sa-dialog')) closed = true;
      }
    }
    if (!closed || document.querySelector('.sa-dialog') || document.activeElement !== document.body) return;
    const target = previous?.isConnected ? previous : account?.querySelector('button');
    target?.focus({ preventScroll: true });
  }).observe(document.body, { childList: true });
  document.querySelectorAll('body > .sa-ann, body > .sa-ov').forEach(decorate);
})();
