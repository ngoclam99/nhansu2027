(function () {
 'use strict';
 const dashboard = document.querySelector('#employee-dashboard');
 if (!dashboard) return;
 const nav = dashboard.querySelector('#employee-nav'), quickNav = dashboard.querySelector('#mobile-quick-nav');
 function syncQuickNav() { if (!nav || !quickNav) return; const links = [...nav.querySelectorAll('a.employee-nav-link')].filter(link => new URL(link.href, location.origin).pathname !== '/home').slice(0,4); quickNav.replaceChildren(...links.map(link => link.cloneNode(true))); }
 if (nav && quickNav) { syncQuickNav(); new MutationObserver(syncQuickNav).observe(nav,{childList:true,subtree:true}); }
 const homeButton = dashboard.querySelector('[data-mobile-top]');
 homeButton?.classList.toggle('is-active', location.pathname === '/home');
 dashboard.querySelectorAll('[data-mobile-scroll]').forEach(button => button.addEventListener('click', () => {
  const target = dashboard.querySelector(button.dataset.mobileScroll);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else if (button.dataset.mobileScroll === '#home-news') window.location.assign('/news');
 }));
 dashboard.querySelectorAll('[data-mobile-attendance]').forEach(button => button.addEventListener('click', () => window.location.assign(button.dataset.mobileAttendance)));
 const servicesButton = dashboard.querySelector('[data-mobile-services]'), servicesDialog = dashboard.querySelector('#mobile-services-dialog');
 servicesButton?.addEventListener('click', () => {
  const list = dashboard.querySelector('#mobile-services-list');
  const shortcuts = [...dashboard.querySelectorAll('.mobile-tools > button:not([data-mobile-services])')];
  const items = shortcuts.map(original => { const button = original.cloneNode(true); button.addEventListener('click', () => { servicesDialog.close(); original.click(); }); return button; });
  const menuLinks = [...(nav?.querySelectorAll('a.employee-nav-link') || [])].filter(link => new URL(link.href, location.origin).pathname !== '/home');
  menuLinks.forEach(link => { const item = link.cloneNode(true); item.classList.remove('active'); items.push(item); });
  list.replaceChildren(...items);
  servicesDialog.showModal();
 });
 dashboard.querySelector('[data-mobile-services-close]')?.addEventListener('click', () => servicesDialog.close());
 servicesDialog?.addEventListener('click', event => { if (event.target === servicesDialog) servicesDialog.close(); });
 dashboard.querySelectorAll('[data-mobile-menu]').forEach(button => button.addEventListener('click', () => document.querySelector('#employee-menu-toggle')?.click()));
 dashboard.querySelector('[data-mobile-task]')?.addEventListener('click', () => {
  const link = document.querySelector('#employee-nav a[data-menu-key="task-management"]');
  if (link) window.location.assign(link.href);
  else if (window.Swal) window.Swal.fire({ title: 'Quản lý công việc', text: 'Mục công việc chưa được bật trong menu.', icon: 'info' });
 });
 homeButton?.addEventListener('click', () => { if (location.pathname === '/home') window.scrollTo({ top: 0, behavior: 'smooth' }); else window.location.assign('/home'); });
 dashboard.querySelectorAll('[data-mobile-placeholder]').forEach(button => button.addEventListener('click', () => {
  const title = button.dataset.mobilePlaceholder;
  if (window.Swal) window.Swal.fire({ title, text: 'Chức năng đang được phát triển.', icon: 'info', confirmButtonText: 'Đã hiểu' });
  else window.alert(title + ': Chức năng đang được phát triển.');
 }));
})();
