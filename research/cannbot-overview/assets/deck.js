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
  const controls = deck.querySelector('.deck-controls');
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
  const viewer = document.querySelector('dialog[aria-labelledby="imageTitle"]');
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

  const platform=slideFor('#deck-platform');
  const summary=slideFor('#deck-why-cannbot');
  const builds=new Map([
    [slideFor('#deck-people'),['四种入口的用户画像','共用的开发流程与 UX 设计']],
    [slideFor('#deck-panorama'),['场景插件','能力架构','产品能力与工程仓库','工程架构与用户触点','完整业务全景图']],
    [platform,['是什么','怎么用','如何工作']],
    [summary,['开发痛点与核心问题','用户诉求与 CANNBot 需要具备的能力']]
  ]);
  const portrait=matchMedia('(max-width:740px) and (orientation:portrait)');
  const portraitMode=deck.querySelector('#portraitMode');
  let reading=false, step=1;
  const stepHash=(index,n)=>address(slides[index])+(n>1?'-'+n:'');
  const destinations=new Map();
  slides.forEach((_,index)=>{
    const count=builds.get(index)?.length || 1;
    for (let n=1;n<=count;n++) destinations.set(stepHash(index,n),{index,step:n});
  });
  function setStep(n,animate=false,write=false) {
    const story=slides[current], names=builds.get(current);
    step=Math.max(1,Math.min(names?.length || 1,n));
    skip.href=stepHash(current,step);
    if (write) history.replaceState(history.state,'',skip.hash);
    if (!names) return;
    story.classList.toggle('story-moving',animate);
    if (story.dataset.key==='panorama') story.dataset.previousBuild=animate ? story.dataset.build : '';
    story.dataset.build=step;
    story.querySelectorAll('[data-reveal]').forEach(el=>{el.inert=+el.dataset.reveal>step});
    story.setAttribute('aria-label','第 '+(current+1)+' 页，第 '+step+' 步，共 '+names.length+' 步，'+names[step-1]);
    if (stage.classList.contains('reading') && animate) {
      const target=current===summary && step===2 ? story.querySelector('.develop .reason-result')
        : current===platform && step===3 ? story.querySelector('.story-examples') : story;
      stage.scrollTop=target===story?0:target.getBoundingClientRect().top-stage.getBoundingClientRect().top+stage.scrollTop-20;
    }
  }
  function advance(delta) {
    const count=builds.get(current)?.length || 1;
    if (view!=='all' && step+delta>=1 && step+delta<=count) {
      setStep(step+delta,true,true);
    } else {
      const target=current+delta;
      show(target,true,delta<0 ? builds.get(target)?.length || 1 : 1);
    }
  }
  stage.addEventListener('click',e=>{
    if (!builds.has(current) || detail.open || viewer.open || e.defaultPrevented ||
        e.target.closest('button,a,select,input,textarea') ||
        e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.getSelection().isCollapsed) return;
    advance(1);
  });
  portraitMode.onclick=()=>{
    reading=!reading;
    portraitMode.setAttribute('aria-pressed',String(reading));
    portraitMode.textContent=reading?'返回放映':'竖屏阅读';
    stage.scrollTop=0;
    fit();
  };
  portrait.addEventListener('change',()=>{stage.scrollTop=0;fit()});

  // 1920 × 1080 是设计基准。1120 × 630 是等比例排版单位。
  // 放映区跟随真实窗口和侧栏，缩放只决定字号与图形比例，不限定画面边界。
  function fit() {
    if (deck.hidden || stage.hidden) return;
    stage.classList.toggle('reading',portrait.matches && reading);
    const w=stage.clientWidth, h=stage.clientHeight;
    const scale=Math.min(w/1120,h/630);
    if (!scale || stage.classList.contains('reading')) return;
    const width=w/scale, height=h/scale;
    film.style.setProperty('--scale',scale);
    film.style.setProperty('--show-width',width+'px');
    film.style.setProperty('--show-height',height+'px');
    const slide=slides[current], body=slide.querySelector('.slide-body');
    if (!body) return;
    // 页脚优先留在翻页器左侧。窄窗口或侧栏挤占空间时移到控件上方。
    const credit=slide.querySelector('.credit');
    const bounds=frame.getBoundingClientRect();
    const toolbar=controls.getBoundingClientRect();
    const toolsWidth=parseFloat(getComputedStyle(controls).getPropertyValue('--tools-width'));
    const halfPager=(prev.offsetWidth+picker.parentElement.offsetWidth+next.offsetWidth)/2;
    const leftRoom=(innerWidth/2-bounds.left-halfPager-toolsWidth-20)/scale-18;
    const above=leftRoom<240 || portrait.matches;
    const reserve=Math.max(0,bounds.bottom-toolbar.top)+8;
    const bottom=above ? (portrait.matches?Math.max(110,reserve):reserve)/scale : 14;
    film.style.setProperty('--credit-bottom',bottom+'px');
    film.style.setProperty('--credit-width',(above?width-36:Math.min(width-36,leftRoom))+'px');
    const foot=Math.max(39,reserve/scale,bottom+9+(credit?.offsetHeight||0));
    film.style.setProperty('--foot',foot+'px');
    // 多出的高度用于拉开图表行距和段落间距。上下限防止竖屏把相关内容拆得太远。
    const extra=Math.max(0,Math.min(15,(height-630)/18));
    film.style.setProperty('--extra',extra+'px');
    const max=Math.min(1,Math.max(0,(h-440)/620)+extra/14);
    const blocks=[...body.children];
    function fits(room) {
      film.style.setProperty('--room',room);
      const box=body.getBoundingClientRect();
      return blocks.every(el=>{
        const r=el.getBoundingClientRect();
        return !r.height || (r.top>=box.top-0.6 && r.bottom<=box.bottom+0.6);
      });
    }
    film.style.setProperty('--body-scale',1);
    film.style.removeProperty('--pack');
    if (fits(max)) return;
    if (fits(0)) {
      let low=0,high=max;
      for(let i=0;i<5;i++){
        const mid=(low+high)/2;
        if(fits(mid)) low=mid; else high=mid;
      }
      film.style.setProperty('--room',low);
      return;
    }
    // 短横屏留出操作条。只在最低间距仍放不下时等比缩小本页正文。
    const visible=blocks.map(el=>el.getBoundingClientRect()).filter(r=>r.height);
    const content=Math.max(...visible.map(r=>r.bottom))-Math.min(...visible.map(r=>r.top));
    if (content>0) {
      // space-evenly 在溢出时会顶端对齐。先让内容与缩放中心重合，避免下沿压住翻页器。
      film.style.setProperty('--pack','unsafe center');
      film.style.setProperty('--body-scale',Math.min(1,(body.clientHeight-3)*scale/content));
    }
  }
  document.fonts.ready.then(fit);
  film.addEventListener('load',fit,true);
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
    copy.removeAttribute('data-build');
    copy.classList.remove('story-moving');
    copy.querySelectorAll('[inert]').forEach(el=>el.inert=false);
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
  function copyNotes(slide,target) {
    target.replaceChildren();
    slide.querySelectorAll('.speaker-notes p').forEach((p,i)=>{
      const h=document.createElement('h3');
      h.textContent=actions[i];
      target.append(h,p.cloneNode(true));
    });
  }
  function renderNotes() {
    const target=notes.querySelector('.note-copy');
    copyNotes(slides[current],target);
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
  function show(index, updateURL=true, build=1) {
    current=Math.max(0,Math.min(slides.length-1,index));
    const slide=slides[current];
    slides.forEach((s,i)=>{s.hidden=i!==current});
    picker.selectedIndex=current;
    prev.disabled=current===0;
    next.disabled=current===slides.length-1;
    read.href='#'+slide.dataset.target;
    const target=document.getElementById(slide.dataset.target);
    read.title='回到报告版 · '+(target.querySelector('h2,h3') || target).textContent.trim().replace(/#$/,'');
    setStep(build);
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

  // 详讲共用原来的页锚点。它们只在汇总页上方打开，不参与主放映计数。
  const detail = deck.querySelector('#detailDialog');
  const viewport = detail.querySelector('.detail-viewport');
  const pages = detail.querySelector('.detail-pages');
  const steps = detail.querySelector('.detail-steps');
  const detailNotes = detail.querySelector('#detailNotes');
  const detailCopy = detail.querySelector('.detail-notes');
  const detailClose = detail.querySelector('#detailClose');
  const byHash = new Map();
  let currentDetail, returnLink;
  for (const group of pages.children) {
    const items = [...group.querySelectorAll('.slide')];
    const link = slides[summary].querySelector('.reason-open[href="' + address(items[0]) + '"]');
    items.forEach((page,i) => byHash.set(address(page), {group,items,link,page,i}));
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState({fromSummary:true,summaryStep:step},'',link.hash);
      openDetail(byHash.get(link.hash));
    });
  }
  function fitDetail() {
    if (detail.open && viewport.clientWidth) pages.style.setProperty('--scale',viewport.clientWidth/1120);
  }
  new ResizeObserver(fitDetail).observe(viewport);
  function toggleDetailNotes(visible) {
    detailNotes.setAttribute('aria-pressed',String(visible));
    detailNotes.textContent=visible?'看图':'备注';
    detailNotes.title=visible?'返回图示（N）':'讲解备注（N，投屏时观众也可见）';
    detailCopy.hidden=!visible;
    pages.hidden=visible;
    viewport.scrollTop=detailCopy.scrollTop=0;
  }
  function selectDetail(index) {
    const page=currentDetail.items[index];
    if (!page || page===currentDetail.page) return;
    history.replaceState(history.state,'',address(page));
    openDetail(byHash.get(address(page)));
  }
  function openDetail(item) {
    const {group,items,link,page,i}=item;
    const changedGroup=currentDetail?.group!==group;
    currentDetail=item;
    returnLink=link;
    if (changedGroup) {
      for (const g of pages.children) g.hidden=g!==group;
      detail.querySelector('#detailTitle').textContent=link.closest('.reason-row').querySelector('h3').textContent;
      steps.replaceChildren();
      steps.hidden=items.length===1;
      if (!steps.hidden) items.forEach((s,j)=>{
        const button=document.createElement('button');
        button.type='button';
        button.textContent=s.dataset.step;
        button.title=heading(s);
        button.onclick=()=>selectDetail(j);
        steps.append(button);
      });
      toggleDetailNotes(false);
    }
    items.forEach(s=>{s.hidden=s!==page});
    [...steps.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    detail.querySelector('#detailRead').href='#'+page.dataset.target;
    copyNotes(page,detailCopy);
    if (!detail.open) detail.showModal();
    fitDetail();
    viewport.scrollTop=detailCopy.scrollTop=0;
    if (!changedGroup && steps.contains(document.activeElement)) steps.children[i]?.focus({preventScroll:true});
  }
  function dismissDetail() {
    if (history.state?.fromSummary) history.back();
    else {
      history.replaceState(null,'',address(slides[summary]));
      syncView();
    }
  }
  detailClose.onclick=dismissDetail;
  detail.addEventListener('cancel',e=>{e.preventDefault();dismissDetail()});
  detail.addEventListener('click',e=>{
    if (e.target!==detail) return;
    const r=detail.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismissDetail();
  });
  detailNotes.onclick=()=>toggleDetailNotes(detailCopy.hidden);
  detail.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase()==='n') {e.preventDefault();detailNotes.click();return}
    const {i,items}=currentDetail;
    const keys={ArrowLeft:i-1,ArrowRight:i+1,PageUp:i-1,PageDown:i+1,Home:0,End:items.length-1};
    if (items.length>1 && Object.hasOwn(keys,e.key)) {e.preventDefault();selectDetail(keys[e.key])}
  });

  function syncView() {
    const hash = location.hash.slice(1);
    const item = byHash.get(location.hash);
    const destination=destinations.get(location.hash);
    const index=item ? summary : destination?.index ?? -1;
    const build=item ? history.state?.summaryStep || 1 : destination?.step || 1;
    const returning = detail.open && !item && index===summary;
    if (detail.open && !item) {
      detail.close();
      currentDetail=null;
      if (returning) returnLink.focus({preventScroll:true});
    }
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
      if (item && view==='all') setView('show');
      // 打开或关闭详讲时保留汇总页的滚动位置，手机上可继续读同一行。
      if (changed || current!==index || step!==build) show(Math.max(0,index), false, build);
      if (changed) {
        revealBar(false);
        fit();
        stage.focus({preventScroll:true});
        window.scrollTo(0,0);
      }
      if (item) openDetail(item);
    } else if (changed) {
      setView('show');
      skip.href = '#' + report.querySelector('article section').id;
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
    history.pushState(null, '', stepHash(current,step));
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
  prev.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  picker.onchange = () => {
    show(picker.selectedIndex);
    if (view==='all') setView('show');
    stage.focus({preventScroll:true});
  };
  document.addEventListener('keydown', e => {
    if (viewer.open || detail.open || deck.hidden || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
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
      e.preventDefault();advance(e.key==='ArrowUp'?-1:1);return;
    }
    const keys = {ArrowLeft:current-1, ArrowRight:current+1, PageUp:current-1, PageDown:current+1,
      Home:0, End:slides.length-1, ' ':current+(e.shiftKey ? -1 : 1)};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    if(e.key==='Home'||e.key==='End') show(keys[e.key]);
    else advance(keys[e.key]-current);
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
    if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.8) advance(dx<0?1:-1);
  },{passive:true});
  window.addEventListener('hashchange', syncView);
  window.addEventListener('popstate', syncView);
  window.addEventListener('pageshow', syncView);
  syncView();
})();
