// 报告入口保留版本选择。放映覆盖整个窗口，原生全屏也包含可唤出的站点导航。
(() => {
  const tabs = document.querySelector('.editions');
  const report = document.querySelector('#report');
  const deck = document.querySelector('#deck');
  const bar = document.querySelector('.bar');
  const stage = deck.querySelector('.deck-stage');
  const slides = [...stage.querySelectorAll('.slide')];
  const picker = deck.querySelector('#slidePicker');
  const prev = deck.querySelector('#prevSlide');
  const next = deck.querySelector('#nextSlide');
  const full = deck.querySelector('#fullDeck');
  const read = deck.querySelector('#readChapter');
  const skip = document.querySelector('.skip');
  const root = document.documentElement;
  let current = 0, view = 'show', touchTimer;
  const frame = stage.querySelector('.screen');
  const film = stage.querySelector('.film');
  const side = deck.querySelector('.deck-side');
  const grip = deck.querySelector('.side-grip');
  const overview = deck.querySelector('.overview');
  const notes = deck.querySelector('.talk-notes');
  const noteToggle = deck.querySelector('#noteToggle');
  const allSlides = deck.querySelector('#allSlides');
  const navSlides = deck.querySelector('#navSlides');
  const narrow = matchMedia('(max-width:740px)');
  const viewer = document.querySelector('dialog');
  const pad = n => String(n).padStart(2,'0');
  const heading = s => s.querySelector('h2').textContent;
  const address = s => '#deck-' + s.dataset.key;
  const slideFor = hash => slides.findIndex(s => address(s) === hash);
  const graph = key => report.querySelector('[data-chart="' + key + '"]');
  const paper = n => report.querySelector('.enlarge[href$="cake-fig-' + n + '.png"]');
  const actions = ['本页要讲清什么','开场提问','讲解要点','容易误解的地方','下一步'];
  const names = new Map();
  let trigger;
  viewer.addEventListener('close', () => {
    if (trigger && !deck.hidden) trigger.focus({preventScroll:true});
    trigger = null;
  });
  function distinctMarkers(node, suffix) {
    node.querySelectorAll('marker[id]').forEach(marker => {
      const old = marker.id;
      marker.id += suffix;
      node.querySelectorAll('[marker-end="url(#' + old + ')"]').forEach(el =>
        el.setAttribute('marker-end','url(#' + marker.id + ')'));
    });
  }
  function media(slide, index) {
    slide.querySelectorAll('[data-paper],[data-graph]').forEach(slot => {
      const n = slot.dataset.paper;
      const original = n ? paper(n) : graph(slot.dataset.graph);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'art' + (n ? '' : ' plot');
      const graphic = original.querySelector(n ? 'img' : 'svg').cloneNode(true);
      if (n) { graphic.loading = 'eager'; button.dataset.paper = n; }
      else { distinctMarkers(graphic,'-slide-' + index); button.dataset.open = slot.dataset.graph; }
      const label = document.createElement('span');
      label.className = 'art-label';
      label.textContent = n ? '放大论文图 ' + n + ' ↗' : '展开完整流程 ↗';
      button.append(graphic,label);
      slot.replaceChildren(button);
    });
    slide.querySelectorAll('[data-lanes]').forEach(slot => slot.replaceChildren(report.querySelector('#pypto .lanes').cloneNode(true)));
  }
  slides.forEach((slide,i) => {
    const act = slide.dataset.act;
    if (!names.has(act)) names.set(act,names.size+1);
    const number = (i+1) + ' / ' + slides.length;
    picker.add(new Option(number,i));
    if (i) {
      const folio = document.createElement('div');
      folio.className = 'folio';
      folio.textContent = 'CANNBot　/　' + pad(names.get(act)) + '　' + act;
      slide.prepend(folio);
    }
    slide.setAttribute('role','group');
    slide.setAttribute('aria-label',number + ' ' + heading(slide));
    media(slide,i);
    slide.querySelectorAll('svg.map').forEach(svg => {
      const wrap=document.createElement('div');
      wrap.className='diagram-scroll';
      svg.replaceWith(wrap);
      wrap.append(svg);
    });
  });
  stage.addEventListener('click',e => {
    const preview=e.target.closest('.workbench-preview');
    if (preview) {
      if (!viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      trigger=preview;
      openImage(preview.getAttribute('href'),preview.dataset.description,preview.dataset.caption);
      return;
    }
    const button=e.target.closest('button[data-paper],button[data-open]');
    if (!button) return;
    trigger=button;
    const original=button.dataset.paper ? paper(button.dataset.paper) : graph(button.dataset.open).querySelector('.expand');
    original.click();
  });

  // 主画面始终取窗口内最大的 16:9 矩形。页眉、出处和署名可以使用两侧或上下的余量。
  function fit() {
    if (deck.hidden || stage.hidden) return;
    const w=stage.clientWidth, h=stage.clientHeight;
    const scale=Math.min(w/1120,h/630);
    if (!scale) return;
    const spareX=(w/scale-1120)/2, spareY=(h/scale-630)/2;
    frame.style.width = 1120*scale+'px';
    frame.style.height = 630*scale+'px';
    film.style.setProperty('--scale',scale);
    film.style.setProperty('--extra-x',spareX+'px');
    film.style.setProperty('--extra-y',spareY+'px');
  }
  const resize = new ResizeObserver(fit);
  resize.observe(stage);
  const thumbResize = new ResizeObserver(entries => {
    for (const item of entries) item.target.style.setProperty('--scale',item.contentRect.width / 1120);
  });
  function thumb(i,mode) {
    const slide = slides[i];
    const button = document.createElement('button');
    button.type='button';
    button.className='thumb';
    button.dataset.page=i;
    const box=document.createElement('span');
    box.className='mini-frame';
    box.setAttribute('aria-hidden','true');
    box.inert=true;
    const mini=document.createElement('span');
    mini.className='mini-film';
    const copy=slide.cloneNode(true);
    copy.hidden=false;
    copy.classList.add('mini-slide');
    copy.querySelector('.speaker-notes')?.remove();
    const answer=copy.querySelector('.choice-response');
    if(answer) answer.textContent='比较精度、耗时与交付条件。';
    distinctMarkers(copy,'-mini-'+mode+'-'+i);
    copy.querySelectorAll('[id]:not(marker)').forEach(el=>el.removeAttribute('id'));
    copy.querySelectorAll('svg a').forEach(link=>link.removeAttribute('href'));
    copy.querySelectorAll('a:not(svg a),button').forEach(el=>{
      const span=document.createElement('span');
      span.className=el.className;
      span.append(...el.childNodes);
      el.replaceWith(span);
    });
    copy.querySelectorAll('img').forEach(el=>{el.loading='lazy';el.decoding='async'});
    mini.append(copy);
    box.append(mini);
    button.append(box,pad(i+1)+'　'+heading(slide));
    thumbResize.observe(box);
    button.onclick=()=>{show(i);setView(mode==='nav'&&!narrow.matches?'nav':'show');stage.focus({preventScroll:true})};
    return button;
  }
  function build(mode) {
    if (mode==='nav') {
      const list=side.querySelector('.thumb-list');
      if (!list.children.length) slides.forEach((_,i)=>list.append(thumb(i,mode)));
    } else if (mode==='all'&&!overview.children.length) {
      const contents=document.createElement('nav');
      contents.className='act-jump';
      contents.setAttribute('aria-label','跳到演示分段');
      overview.append(contents);
      for (const [name,num] of names) {
        const h=document.createElement('h2');
        h.textContent=pad(num)+'　'+name;
        h.tabIndex=-1;
        const jump=document.createElement('button');
        jump.type='button';
        jump.textContent=h.textContent;
        jump.onclick=()=>{
          h.focus({preventScroll:true});
          overview.scrollTop+=h.getBoundingClientRect().top-overview.getBoundingClientRect().top-contents.offsetHeight-24;
        };
        contents.append(jump);
        const group=document.createElement('div');
        group.className='thumb-grid';
        slides.forEach((slide,i)=>{if(slide.dataset.act===name) group.append(thumb(i,mode))});
        overview.append(h,group);
      }
    }
  }
  function mark() {
    deck.querySelectorAll('.thumb').forEach(el=>{
      if (Number(el.dataset.page)===current) el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    });
    const list=view==='all'?overview:view==='nav'?side:null;
    if (list) {
      const item=list.querySelector('[aria-current]');
      const y=item.getBoundingClientRect().top-list.getBoundingClientRect().top;
      const top=list.querySelector('.act-jump,.side-head').offsetHeight+12;
      if (y<top || y+item.offsetHeight>list.clientHeight-68) list.scrollTop+=y-Math.max(top,list.clientHeight/3);
    }
  }
  function renderNotes() {
    const target=notes.querySelector('.note-copy');
    target.replaceChildren();
    slides[current].querySelectorAll('.speaker-notes p').forEach((p,i)=>{
      const h=document.createElement('h3');
      h.textContent=actions[i];
      target.append(h,p.cloneNode(true));
    });
    const help=document.createElement('small');
    help.textContent='备注在当前窗口显示，投屏时观众也能看到。按 N 收起。1 放映 · 2 导航 · 3 总览。';
    target.append(help);
    notes.scrollTop=0;
  }
  function setView(mode) {
    view=mode;
    build(mode);
    side.hidden=grip.hidden=mode!=='nav';
    overview.hidden=mode!=='all';
    stage.hidden=mode==='all';
    notes.hidden=mode!=='notes';
    for (const [button,id] of [[allSlides,'all'],[navSlides,'nav'],[noteToggle,'notes']])
      button.setAttribute('aria-pressed',String(mode===id));
    if (!notes.hidden) renderNotes();
    fit();mark();
    if (mode==='all') overview.focus({preventScroll:true});
  }
  allSlides.onclick=()=>setView(view==='all'?'show':'all');
  navSlides.onclick=()=>setView(view==='nav'?'show':'nav');
  noteToggle.onclick=()=>setView(view==='notes'?'show':'notes');
  for (const btn of deck.querySelectorAll('.side-head button')) btn.onclick=()=>{setView('show');stage.focus()};
  function sizeSide(width) {
    const max=Math.max(180,Math.min(470,innerWidth*.45));
    const value=Math.round(Math.min(max,Math.max(180,width)));
    deck.style.setProperty('--side',value+'px');
    grip.setAttribute('aria-valuemin','180');
    grip.setAttribute('aria-valuemax',Math.round(max));
    grip.setAttribute('aria-valuenow',value);
  }
  sizeSide(256);
  grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);e.preventDefault()};
  grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)) sizeSide(e.clientX)};
  grip.onkeydown=e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();e.stopPropagation();sizeSide(side.offsetWidth+(e.key==='ArrowLeft'?-24:24));
  };
  function show(index, updateURL=true) {
    current=Math.max(0,Math.min(slides.length-1,index));
    const slide=slides[current];
    slides.forEach((s,i)=>{s.hidden=i!==current});
    picker.selectedIndex=current;
    prev.disabled=current===0;
    next.disabled=current===slides.length-1;
    read.href='#'+slide.dataset.target;
    const target=document.getElementById(slide.dataset.target);
    read.title='回到报告版 · '+(target.querySelector('h2,h3') || target).textContent.trim().replace(/#$/,'');
    skip.href=address(slide);
    if(updateURL) history.replaceState(history.state,'',skip.hash);
    stage.scrollTop=0;
    if (!notes.hidden) renderNotes();
    mark();fit();
  }
  stage.addEventListener('click',e=>{
    const choice=e.target.closest('button[data-why]');
    if (!choice) return;
    const slide=choice.closest('.slide');
    slide.querySelectorAll('[data-why]').forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
    slide.querySelector('.choice-response').textContent=choice.dataset.why;
  });

  // 鼠标进入顶部 24px 即展开。离开时多留一段距离，避免在边缘来回闪动。
  // 下拉菜单和键盘焦点由 CSS 保持可见，触屏可轻点上沿。
  function revealBar(visible) {
    bar.classList.toggle('near-top', visible);
  }
  const controls=deck.querySelector('.deck-controls');
  const more=controls.querySelector('#moreDeck');
  function expandTools(open) {
    controls.classList.toggle('expanded',open);
    more.setAttribute('aria-expanded',String(open));
  }
  more.onclick=()=>expandTools(!controls.classList.contains('expanded'));
  document.addEventListener('pointerdown',e=>{
    if(!controls.contains(e.target)) expandTools(false);
  },{passive:true});
  controls.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.target===picker) return;
    expandTools(false);
    if(view==='show') stage.focus({preventScroll:true});
  });
  document.addEventListener('pointermove', e => {
    if (deck.hidden || e.pointerType === 'touch') return;
    if (e.clientY <= 24) revealBar(true);
    else if (e.clientY > bar.offsetHeight + 18) revealBar(false);
  }, {passive:true});
  document.addEventListener('pointerleave', () => revealBar(false));
  document.addEventListener('pointerdown', e => {
    if (deck.hidden || e.pointerType !== 'touch') return;
    clearTimeout(touchTimer);
    const visible = e.clientY <= 36 || bar.contains(e.target);
    revealBar(visible);
    if (visible) touchTimer = setTimeout(() => revealBar(false), 3600);
  }, {passive:true});

  function updateFullscreen() {
    const active = document.fullscreenElement === root;
    full.dataset.active = String(active);
    full.title = active ? '退出全屏' : '全屏';
    full.setAttribute('aria-label',full.title);
  }
  async function setFullscreen(active) {
    try {
      if (active && document.fullscreenEnabled && !document.fullscreenElement) {
        await root.requestFullscreen({navigationUI:'hide'});
        // 快速返回时，全屏请求可能比切换视图更晚完成。
        if (deck.hidden && document.fullscreenElement === root) await document.exitFullscreen();
      } else if (!active && document.fullscreenElement === root) {
        await document.exitFullscreen();
      }
    } catch {
      // 嵌入式浏览器可能拒绝全屏。保留铺满窗口的放映和手动全屏入口。
    }
    updateFullscreen();
  }
  full.hidden = !document.fullscreenEnabled;
  full.onclick = () => setFullscreen(!document.fullscreenElement);
  document.addEventListener('fullscreenchange',updateFullscreen);
  updateFullscreen();

  function syncView() {
    const hash = location.hash.slice(1);
    const index = slideFor(location.hash);
    const active = hash === 'deck' || index >= 0;
    const changed = deck.hidden === active;
    document.body.classList.toggle('presenting', active);
    report.hidden = active;
    deck.hidden = !active;
    for (const tab of tabs.children) {
      const chosen = tab.getAttribute('aria-controls') === (active ? 'deck' : 'report');
      tab.setAttribute('aria-selected', String(chosen));
      tab.tabIndex = chosen ? 0 : -1;
    }
    if (active) {
      show(Math.max(0,index), false);
      if (changed) {
        revealBar(false);
        fit();
        stage.focus({preventScroll:true});
        window.scrollTo(0,0);
      }
    } else if (changed) {
      setView('show');
      skip.href = '#scope';
      clearTimeout(touchTimer);
      revealBar(false);
      const openMenu = bar.querySelector('[aria-expanded="true"]');
      if (openMenu) openMenu.click();
      const restore = () => {
        if (!deck.hidden || location.hash.slice(1) !== hash) return;
        const target = document.getElementById(hash || 'top');
        if (target && target !== document.body) {
          target.setAttribute('tabindex','-1');
          target.focus({preventScroll:true});
          target.scrollIntoView();
        } else window.scrollTo(0,0);
        progress();
      };
      if (document.fullscreenElement === root) setFullscreen(false).then(restore);
      else restore();
    }
  }
  skip.addEventListener('click', e => {
    if (!deck.hidden) { e.preventDefault(); stage.focus(); }
  });
  tabs.hidden = false;
  tabs.addEventListener('click', e => {
    const tab = e.target.closest('button');
    if (!tab || tab.id !== 'deckTab') return;
    // 在用户激活入口的同一次事件中申请全屏。直接打开链接时先使用窗口放映。
    history.pushState(null, '', address(slides[current]));
    syncView();
    setFullscreen(true);
  });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const tab = e.key === 'Home' ? tabs.firstElementChild : tabs.lastElementChild;
    tab.focus();
    tab.click();
  });
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  picker.onchange = () => {
    show(picker.selectedIndex);
    if (view==='all') setView('show');
    stage.focus({preventScroll:true});
  };
  document.addEventListener('keydown', e => {
    if (viewer.open || deck.hidden || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
        e.target.closest('select,input,textarea,.pdl-shell') || (e.key === ' ' && e.target.closest('button,a'))) return;
    const mode={'1':'show','2':'nav','3':'all','n':view==='notes'?'show':'notes','N':view==='notes'?'show':'notes','Escape':'show'}[e.key];
    if (mode) {
      if(e.key==='Escape' && view==='show') return;
      e.preventDefault();setView(mode);
      if (mode!=='all' && !stage.hidden) stage.focus({preventScroll:true});
      return;
    }
    if (e.key==='ArrowUp'||e.key==='ArrowDown') {
      if (stage.scrollHeight>stage.clientHeight || view!=='show') return;
      e.preventDefault();show(current+(e.key==='ArrowUp'?-1:1));return;
    }
    const keys = {ArrowLeft:current-1, ArrowRight:current+1, PageUp:current-1, PageDown:current+1,
      Home:0, End:slides.length-1, ' ':current+(e.shiftKey ? -1 : 1)};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    show(keys[e.key]);
  });
  let touchStart;
  stage.addEventListener('touchstart',e=>{
    touchStart=e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if (!touchStart || e.target.closest('table,button,a,.diagram-scroll')) return;
    const dx=e.changedTouches[0].clientX-touchStart.clientX;
    const dy=e.changedTouches[0].clientY-touchStart.clientY;
    touchStart=null;
    if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.8) show(current+(dx<0?1:-1));
  },{passive:true});
  window.addEventListener('hashchange', syncView);
  window.addEventListener('popstate', syncView);
  window.addEventListener('pageshow', syncView);
  syncView();
})();
