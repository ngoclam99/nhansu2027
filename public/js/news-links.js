(function () {
 'use strict';
 window.HRMNewsUrl = function (article) {
  const slug = String(article.title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120).replace(/-+$/g, '') || 'bai-viet';
  return '/news/' + slug + '-' + encodeURIComponent(article.id);
 };
})();
