(function initializeSharedShell(document, window) {
  'use strict';

  const account = document.querySelector('#user-account');
  const accountToggle = document.querySelector('#user-menu-toggle');
  const accountDropdown = document.querySelector('#user-account-dropdown');
  const sidebar = document.querySelector('#sidebar');
  const employeeDashboard = document.querySelector('#employee-dashboard');
  const employeeNav = document.querySelector('#employee-nav');
  const employeeMenuToggle = document.querySelector('#employee-menu-toggle');
  const employeeMenuClose = document.querySelector('#employee-menu-close');
  const employeeMenuOverlay = document.querySelector('#employee-menu-overlay');
  const employeeMenuLogout = document.querySelector('#employee-menu-logout');
  const setEmployeeMenuOpen = open => {
    if (!employeeDashboard || !employeeMenuToggle) return;
    employeeDashboard.classList.toggle('employee-menu-open', open);
    document.body.classList.toggle('employee-menu-lock', open);
    employeeMenuToggle.setAttribute('aria-expanded', String(open));
    employeeMenuToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    if (open) employeeMenuClose?.focus();
    else if (document.activeElement === employeeMenuClose) employeeMenuToggle.focus();
  };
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
  employeeMenuToggle?.addEventListener('click', () => {
    setEmployeeMenuOpen(!employeeDashboard?.classList.contains('employee-menu-open'));
  });
  employeeMenuClose?.addEventListener('click', () => setEmployeeMenuOpen(false));
  employeeMenuOverlay?.addEventListener('click', () => setEmployeeMenuOpen(false));
  employeeMenuLogout?.addEventListener('click', () => {
    setEmployeeMenuOpen(false);
    window.dispatchEvent(new CustomEvent('hrm:logout'));
  });
  employeeNav?.addEventListener('click', event => {
    if (event.target.closest('a')) setEmployeeMenuOpen(false);
  });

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
    setEmployeeMenuOpen(false);
    setAccountOpen(false);
    document.querySelectorAll('.main-nav .nav-dropdown.open').forEach(item => {
      item.classList.remove('open');
      item.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
    });
  });
})(document, window);
