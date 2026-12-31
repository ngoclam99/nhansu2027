(function () {
 'use strict';
 const dashboard = document.querySelector('#employee-dashboard');
 if (!dashboard) return;
 dashboard.querySelectorAll('[data-mobile-scroll]').forEach(button => button.addEventListener('click', () => {
  dashboard.querySelector(button.dataset.mobileScroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
 }));
 dashboard.querySelectorAll('[data-mobile-menu]').forEach(button => button.addEventListener('click', () => document.querySelector('#employee-menu-toggle')?.click()));
 dashboard.querySelector('[data-mobile-task]')?.addEventListener('click', () => {
  const link = document.querySelector('#employee-nav a[data-menu-key="task-management"]');
  if (link) window.location.assign(link.href);
  else if (window.Swal) window.Swal.fire({ title: 'Quản lý công việc', text: 'Mục công việc chưa được bật trong menu.', icon: 'info' });
 });
 dashboard.querySelector('[data-mobile-top]')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
 dashboard.querySelectorAll('[data-mobile-placeholder]').forEach(button => button.addEventListener('click', () => {
  const title = button.dataset.mobilePlaceholder;
  if (window.Swal) window.Swal.fire({ title, text: 'Chức năng đang được phát triển.', icon: 'info', confirmButtonText: 'Đã hiểu' });
  else window.alert(title + ': Chức năng đang được phát triển.');
 }));
})();
