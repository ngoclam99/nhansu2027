(function () {
 'use strict';
 const dashboard = document.querySelector('#dashboard-view');
 if (!dashboard) return;
 const nav = dashboard.querySelector('.main-nav');
 const quick = dashboard.querySelector('#admin-mobile-quick');
 const services = dashboard.querySelector('#admin-mobile-services');
 const home = dashboard.querySelector('#home');
 const date = home?.querySelector('#dashboard-date');
 if (home && date) {
  const originalParent = date.parentElement;
  const originalNext = date.nextSibling;
  const mobile = window.matchMedia('(max-width: 767px)');
  const moveDate = () => {
   if (mobile.matches) home.insertBefore(date, home.firstChild);
   else originalParent.insertBefore(date, originalNext);
  };
  moveDate();
  mobile.addEventListener('change', moveDate);
 }
 function syncMenu() {
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[data-menu-key]')].filter(a => a.getAttribute('href') && a.getAttribute('href') !== '#' && new URL(a.href, location.origin).pathname !== '/home');
  const preferred = ['task-management','timesheet','leave','leave-request','employee-leave'];
  const ordered = [...links].sort((a,b) => { const x=preferred.indexOf(a.dataset.menuKey), y=preferred.indexOf(b.dataset.menuKey); return (x<0?99:x)-(y<0?99:y); });
  const clone = link => { const item=link.cloneNode(true); item.classList.remove('nav-item','nav-subitem'); item.classList.add('admin-mobile-service'); item.querySelectorAll('.nav-count,.nav-badge').forEach(node=>node.remove()); return item; };
  if (quick) quick.replaceChildren(...ordered.slice(0,3).map(clone));
  if (services) services.replaceChildren(...links.slice(0,8).map(clone));
 }
 if (nav) { syncMenu(); new MutationObserver(syncMenu).observe(nav,{childList:true,subtree:true}); }
 const avatarToggle = dashboard.querySelector('#admin-avatar-toggle');
 const avatarDropdown = dashboard.querySelector('#admin-avatar-dropdown');
 function setAvatarMenu(open) { if (!avatarToggle || !avatarDropdown) return; avatarDropdown.hidden = !open; avatarToggle.setAttribute('aria-expanded', String(open)); }
 avatarToggle?.addEventListener('click', () => setAvatarMenu(avatarDropdown.hidden));
 dashboard.querySelector('#admin-avatar-logout')?.addEventListener('click', () => { setAvatarMenu(false); dashboard.querySelector('#logout-button')?.click(); });
 document.addEventListener('click', event => { if (!event.target.closest('.admin-mobile-actions')) setAvatarMenu(false); });
 document.addEventListener('keydown', event => { if (event.key === 'Escape' && avatarDropdown && !avatarDropdown.hidden) { setAvatarMenu(false); avatarToggle.focus(); } });
 dashboard.querySelectorAll('[data-admin-menu]').forEach(button => button.addEventListener('click', () => dashboard.querySelector('#menu-toggle')?.click()));
 if (location.pathname === '/home') dashboard.querySelector('[data-admin-home]')?.setAttribute('aria-current','page');
})();
