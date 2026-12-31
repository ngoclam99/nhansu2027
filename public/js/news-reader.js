(function () {
 'use strict';
 const $ = selector => document.querySelector(selector);
 async function request(url) {
  const response = await fetch(url);
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Không tải được tin tức.');
  return result;
 }
 function dateLabel(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || '');
  return match ? match[3] + '/' + match[2] + '/' + match[1] : '';
 }
 function imageFor(value) {
  return (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value || '') || /^\/api\/news\/images\/[a-f0-9]{32}\.(jpeg|png|webp)$/.test(value || '')) ? value : '';
 }
 function itemLink(article, listView) {
  const link = document.createElement('a');
  link.href = window.HRMNewsUrl(article);
  link.className = listView ? 'news-list-item' : 'home-news-item';
  const image = document.createElement('img');
  image.src = imageFor(article.thumbnail);
  image.alt = '';
  const content = document.createElement('div');
  const title = document.createElement(listView ? 'h2' : 'strong');
  title.textContent = article.title;
  content.append(title);
  if (listView) {
   const description = document.createElement('p');
   description.textContent = article.description;
   content.append(description);
  }
  const time = document.createElement('time');
  time.textContent = dateLabel(article.created_at);
  content.append(time);
  link.append(image, content);
  return link;
 }
 function safeContent(html, destination) {
  const template = document.createElement('template');
  template.innerHTML = html;
  const allowed = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'FIGURE', 'FIGCAPTION', 'IMG']);
  const discard = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'FORM', 'TEMPLATE']);
  function copy(node, target) {
   if (node.nodeType === Node.TEXT_NODE) { target.append(document.createTextNode(node.nodeValue)); return; }
   if (node.nodeType !== Node.ELEMENT_NODE || discard.has(node.tagName)) return;
   if (!allowed.has(node.tagName)) { for (const child of node.childNodes) copy(child, target); return; }
   const element = document.createElement(node.tagName.toLowerCase());
   if (node.tagName === 'IMG') {
    const src = node.getAttribute('src') || '';
    if (!/^\/api\/news\/images\/[a-f0-9]{32}\.(?:jpeg|png|webp)$/.test(src)) return;
    element.src = src; element.alt = String(node.getAttribute('alt') || '').slice(0, 255); element.loading = 'lazy';
   }
   if (node.tagName === 'FIGURE' && node.classList.contains('image')) element.className = 'image';
   if (node.tagName === 'A') {
    try {
     const url = new URL(node.getAttribute('href') || '', window.location.origin);
     if (['http:', 'https:'].includes(url.protocol)) { element.href = url.href; element.rel = 'noopener noreferrer'; }
    } catch { /* Bỏ liên kết không hợp lệ. */ }
   }
   for (const child of node.childNodes) copy(child, element);
   target.append(element);
  }
  destination.replaceChildren();
  for (const node of template.content.childNodes) copy(node, destination);
 }
 async function home(section) {
  try {
   const data = await request('/api/news?view=home');
   const feature = section.querySelector('.home-news-feature');
   const featured = data.featured;
   if (featured) {
    feature.href = window.HRMNewsUrl(featured);
    feature.querySelector('img').src = imageFor(featured.banner || featured.thumbnail);
    feature.querySelector('strong').textContent = featured.title;
    feature.querySelector('p').textContent = featured.description;
    feature.hidden = false;
   } else {
    const message = document.createElement('p');
    message.className = 'home-news-empty';
    message.textContent = 'Chưa có tin chính.';
    feature.replaceWith(message);
   }
   const list = section.querySelector('.home-news-items') || document.querySelector('#home-news-latest .home-news-items');
   list.replaceChildren(...data.latest.map(article => itemLink(article, false)));
   if (!data.latest.length) list.textContent = 'Chưa có tin mới.';
  } catch (error) { const list = section.querySelector('.home-news-items') || document.querySelector('#home-news-latest .home-news-items'); if (list) list.textContent = error.message; }
 }
 async function list() {
  const raw = Number(new URLSearchParams(location.search).get('page'));
  const page = Number.isInteger(raw) && raw > 0 ? raw : 1;
  const target = $('#news-article-list');
  try {
   const data = await request('/api/news?page=' + page);
   target.replaceChildren(...data.articles.map(article => itemLink(article, true)));
   if (!data.articles.length) target.textContent = 'Không có tin tức ở trang này.';
   const nav = $('#news-pagination');
   if (page > 1) { const prev = document.createElement('a'); prev.href = '/news?page=' + (page - 1); prev.textContent = '← Trang trước'; nav.append(prev); }
   if (page < data.pages) { const next = document.createElement('a'); next.href = '/news?page=' + (page + 1); next.textContent = 'Trang sau →'; nav.append(next); }
  } catch (error) { target.textContent = error.message; }
 }
 async function detail() {
  const id = location.pathname.match(/^\/news\/(?:[a-z0-9]+(?:-[a-z0-9]+)*-)?(\d+)$/)?.[1];
  try {
   if (!id) throw new Error('Không tìm thấy bài viết.');
   const data = await request('/api/news/' + id);
   const article = data.article;
   $('#news-detail-title').textContent = article.title;
   $('#news-detail-date').textContent = dateLabel(article.created_at);
   $('#news-detail-description').textContent = article.description;
   const image = $('#news-detail-image');
   const thumbnail = imageFor(article.thumbnail);
   if (thumbnail) { image.src = thumbnail; image.alt = article.title; image.hidden = false; }
   const canonicalPath = window.HRMNewsUrl(article);
   if (location.pathname !== canonicalPath) history.replaceState(history.state, '', canonicalPath + location.search + location.hash);
   safeContent(article.content, $('#news-detail-content'));
   if (article.attachment_name) {
    const section = $('#news-detail-attachment'), link = $('#news-detail-attachment-link'), frame = $('#news-detail-attachment-pdf');
    link.href = '/api/news/' + id + '/attachment'; link.textContent = article.attachment_name; section.hidden = false;
    if (/\.pdf$/i.test(article.attachment_name)) { frame.src = link.href; frame.hidden = false; }
   }
   document.title = article.title + ' - HRM';
  } catch (error) { $('#news-detail-title').textContent = error.message; }
 }
 const section = $('#home-news');
 if (section) home(section);
 const page = $('#news-page');
 if (page?.dataset.view === 'list') list();
 if (page?.dataset.view === 'detail') detail();
})();
