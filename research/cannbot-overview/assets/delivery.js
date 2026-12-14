// 产品端使用数据的公开记录弹窗。
(() => {
  const modal = document.getElementById('distribution');
  document.querySelector('.film .usage-more').addEventListener('click', () => {
    modal.showModal();
    modal.scrollTop = 0;
  });
  modal.addEventListener('keydown', e => e.stopPropagation());
  window.addEventListener('hashchange', () => { if (modal.open) modal.close(); });
})();
