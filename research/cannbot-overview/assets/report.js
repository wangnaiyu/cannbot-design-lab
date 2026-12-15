// 与 CLI Patterns 相同的相关条目菜单。
(() => {
  const nav = document.querySelector(".pdl-shell");
  const related = nav.querySelector(".pdl-shell__related");
  const toggle = related.querySelector("button");
  const menu = related.querySelector("ul");
  function setMenu(open){
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", function(){ setMenu(menu.hidden); });
  document.addEventListener("click", function(event){
    if (!menu.hidden && !related.contains(event.target)) setMenu(false);
  });
  related.addEventListener("keydown", function(event){
    if (event.key === "Escape" && !menu.hidden) {
      setMenu(false);
      toggle.focus();
    }
  });
  related.addEventListener('focusout', event => {
    if (event.relatedTarget && !related.contains(event.relatedTarget)) setMenu(false);
  });
})();
// 章节标题和正文都保留在 HTML 中，断网仍可阅读全文。
const sections = [...document.querySelectorAll('article section')];
const links = [...document.querySelectorAll('.toc a[data-section]')];
const select = document.querySelector('#jump');
select.prepend(new Option('报告首页', 'top'));
const meter = document.querySelector('#meter');
// 两端的二级目录共用不可见的章节链接模板。
const submenus = new Map();
sections.forEach((section, index) => {
  const local = section.querySelector('template.chapter-links')?.content;
  if (!local) return;
  const menu = document.createElement('div');
  menu.className = 'subnav';
  links[index].after(menu);
  let previous = select.querySelector('option[value="' + section.id + '"]');
  for (const link of local.querySelectorAll('a')) {
    menu.append(link.cloneNode(true));
    const option = new Option('　' + link.textContent, link.getAttribute('href').slice(1));
    previous.after(option);
    previous = option;
  }
  submenus.set(section.id, menu);
});
// 窄屏逐项显示说明表，列名取自同一份表头。数值对照仍保留并排布局。
document.querySelectorAll('.cols3, .cols4').forEach(table => {
  const titles = [...table.tHead.rows[0].cells].map(cell => cell.textContent);
  table.querySelectorAll('td').forEach(cell => { cell.dataset.label = titles[cell.cellIndex]; });
  table.classList.add('stackable');
});
function progress() {
  if (document.body.classList.contains("presenting")) return;
  let index = 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= 128) index = i; });
  if (scrollY >= max - 2) index = sections.length - 1;
  links.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  let id = sections[0].getBoundingClientRect().top > 128 ? 'top' : sections[index].id;
  submenus.forEach((menu, parent) => {
    menu.hidden = parent !== sections[index].id;
    let selected;
    for (const link of menu.children) {
      link.removeAttribute('aria-current');
      if (!menu.hidden && document.getElementById(link.hash.slice(1)).getBoundingClientRect().top <= 128) selected = link;
    }
    if (selected) {
      selected.setAttribute('aria-current', 'location');
      id = selected.hash.slice(1);
    }
  });
  if (select.value !== id) select.value = id;
  meter.style.width = Math.min(100, Math.max(0, scrollY / Math.max(max, 1) * 100)) + '%';
}
select.addEventListener('change', () => {
  const id = select.value;
  if (location.hash === '#' + id) document.getElementById(id).scrollIntoView();
  else location.hash = id;
});
window.addEventListener('scroll', progress, {passive:true});
window.addEventListener('resize', progress);
window.addEventListener('pageshow', progress);
document.querySelectorAll('details').forEach(el => el.addEventListener('toggle', progress));
sections.forEach(section => {
  section.querySelectorAll('h3').forEach((heading, i) => {
    if (!heading.id) {
      let id = section.id + '-' + (i + 1);
      while (document.getElementById(id)) id += '-more';
      heading.id = id;
    }
    const a = document.createElement('a');
    a.className = 'anchor';
    a.href = '#' + heading.id;
    a.setAttribute('aria-label', '定位到' + heading.textContent);
    a.textContent = '#';
    heading.append(a);
  });
});
progress();

const dialog = document.querySelector('dialog[aria-labelledby="imageTitle"]');
const canvas = dialog.querySelector('.canvas');
const image = canvas.querySelector('img');
const zoom = dialog.querySelector('#zoom');
function scale(big) {
  const graphic = canvas.querySelector('svg') || image;
  graphic.style.width = big ? 'max(150%, 1160px)' : '100%';
  zoom.textContent = big ? '适应宽度' : '放大细节';
  zoom.setAttribute('aria-pressed', String(big));
  canvas.scrollTo(0,0);
}
function openImage(src, alt, title, source) {
  image.src = src;
  image.alt = alt;
  const heading = dialog.querySelector('#imageTitle');
  heading.textContent = title;
  if (source) {
    const link = document.createElement('a');
    link.href = source;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '查看原文 ↗';
    link.setAttribute('aria-label', '在新标签页查看' + title + '（PDF）');
    heading.append('　', link);
  }
  dialog.showModal();
  scale(false);
}
if (dialog.showModal) {
  // 复用正文矢量图。弹窗中的箭头使用独立 ID，避免与原图冲突。
  document.querySelectorAll('.diagram').forEach(figure => {
    const show = () => {
      const svg = figure.querySelector('svg').cloneNode(true);
      const marker = svg.querySelector('marker');
      marker.id += '-viewer';
      svg.querySelectorAll('[marker-end]').forEach(path => path.setAttribute('marker-end', 'url(#' + marker.id + ')'));
      canvas.querySelector('svg')?.remove();
      image.hidden = true;
      canvas.append(svg);
      dialog.querySelector('b').textContent = figure.querySelector('figcaption b').textContent;
      dialog.showModal();
      scale(innerWidth < 740);
      if (innerWidth < 740) canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
    };
    figure.querySelector('.expand').onclick = show;
    figure.querySelector('.plot').onclick = show;
  });
  dialog.addEventListener('close', () => {
    canvas.querySelector('svg')?.remove();
    image.hidden = false;
  });
  document.querySelectorAll('.enlarge').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const source = a.closest('figure').querySelector('figcaption a');
    openImage(a.href, a.querySelector('img').alt, source.textContent.split(' · ').slice(1).join(' · '), source.href);
  }));
  zoom.onclick = () => scale(zoom.getAttribute('aria-pressed') !== 'true');
  dialog.querySelector('#close').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
}

// Show the input that exposes a missing final block. Keep the example readable without JS.
const lab = document.querySelector('.block-lab');
if (lab) {
  const options = lab.querySelectorAll('button');
  const grid = lab.querySelector('.lab-grid');
  const result = lab.querySelector('p');
  function splitInput(n) {
    const full = Math.floor(n / 32);
    const tail = n % 32;
    options.forEach(b => b.setAttribute('aria-pressed', Number(b.textContent) === n));
    const groups = [];
    for (let group = 0; group < Math.ceil(n / 32); group++) {
      const box = document.createElement('div');
      const size = Math.min(n - group * 32,32);
      if (size < 32) box.className = 'tail';
      for (let i = 0; i < 32; i++) {
        const cell = document.createElement('i');
        cell.toggleAttribute('data-value',i < size);
        box.append(cell);
      }
      const label = document.createElement('b');
      label.textContent = size + ' / 32';
      box.append(label);
      groups.push(box);
    }
    grid.replaceChildren(...groups);
    const title = document.createElement('strong');
    title.textContent = full + ' 个完整块' + (tail ? '，余 1 个数。' : '，没有余数。');
    result.replaceChildren(title, tail
      ? ' 只处理完整块会漏掉第 ' + n + ' 个数。还要给最后一块分配任务，并限制实际读写的长度。'
      : ' 即使代码遗漏了末块处理逻辑，这组输入也可能通过。试试多加一个数。');
  }
  for (const button of options) button.onclick = () => splitInput(Number(button.textContent));
  splitInput(33);
}
