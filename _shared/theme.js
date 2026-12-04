// 在 head 中同步加载，先恢复主题，再绘制页面。
(function () {
  'use strict';
  var key = 'cannbot-design-lab:theme';
  var root = document.documentElement;
  var button;
  var moon = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>';
  var sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';

  function apply(value) {
    var dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (!button) return;
    var label = dark ? '切换到浅色主题' : '切换到深色主题';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (dark ? sun : moon) + '</svg>';
  }

  function restore() {
    try { apply(localStorage.getItem(key)); }
    catch (_) { apply(root.dataset.theme); }
  }

  restore();
  document.addEventListener('DOMContentLoaded', function () {
    button = document.getElementById('themeToggle');
    if (!button) return;
    apply(root.dataset.theme);
    button.addEventListener('click', function () {
      apply(root.dataset.theme === 'dark' ? 'light' : 'dark');
      try { localStorage.setItem(key, root.dataset.theme); }
      catch (_) { /* 浏览器禁止存储时仍可切换当前页面。 */ }
    });
  });
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) restore();
  });
})();
