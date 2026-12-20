(function initializeSharedShell(document, window) {
  'use strict';

  const account = document.querySelector('#user-account');
  const accountToggle = document.querySelector('#user-menu-toggle');
  const accountDropdown = document.querySelector('#user-account-dropdown');
  const sidebar = document.querySelector('#sidebar');
  const setAccountOpen = open => {
    if (!account || !accountToggle || !accountDropdown) return;
    account.classList.toggle('open', open);
    accountDropdown.classList.toggle('hidden', !open);
    accountToggle.setAttribute('aria-expanded', String(open));
  };

  accountToggle?.addEventListener('click', event => {
    event.stopPropagation();
    setAccountOpen(!account?.classList.contains('open'));
  });
  document.querySelector('#logout-button')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('hrm:logout'));
  });
  document.querySelector('#menu-toggle')?.addEventListener('click', () => sidebar?.classList.toggle('open'));

  document.querySelector('.main-nav')?.addEventListener('click', event => {
    const trigger = event.target.closest('.nav-dropdown-trigger');
    if (!trigger) return;
    event.preventDefault();
    const dropdown = trigger.closest('.nav-dropdown');
    const open = !dropdown?.classList.contains('open');
    document.querySelectorAll('.main-nav .nav-dropdown.open').forEach(item => {
      if (item === dropdown) return;
      item.classList.remove('open');
      item.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
    });
    dropdown?.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', event => {
    if (account && !account.contains(event.target)) setAccountOpen(false);
    if (event.target.closest('.main-nav')) return;
    document.querySelectorAll('.main-nav .nav-dropdown.open').forEach(item => {
      item.classList.remove('open');
      item.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    setAccountOpen(false);
    document.querySelectorAll('.main-nav .nav-dropdown.open').forEach(item => {
      item.classList.remove('open');
      item.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
    });
  });
})(document, window);
