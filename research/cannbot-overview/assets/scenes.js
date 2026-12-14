// 40:19 · 场景在页内切换，方向键保留给整稿放映。
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('.deck-stage');
  const paths = {
    list:'M9 6h12M9 12h12M9 18h12M2 5l1.5 1.5L6 4M2 11l1.5 1.5L6 10M2 17l1.5 1.5L6 16',
    input:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 9l3 3-3 3M13 15h4',
    diff:'M3 3h18v18H3zM3 12h18M7 7.5h5M7 16.5h5M9.5 14v5',
    check:'M21.2 10a9.4 9.4 0 1 1-5-6.3M8 11.5l4 4L21 5',
    code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
    chart:'M3 3v18h18M7 15l5-6 3 3 6-8M16 4h5v5',
    file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5',
    chat:'M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 9h10M7 13h6',
    shield:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM12 7v5m0 3v.2',
    cloud:'M6 19a5 5 0 0 1-.6-10 7 7 0 0 1 13.5 1 4.5 4.5 0 0 1 .1 9H6M9 12l2 2 4-4',
    chip:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3M19 8h3m-3 4h3m-3 4h3',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    retry:'M3 4v6h6M3 10a9 9 0 1 1 2.3 8.1',
    sliders:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
    folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
    server:'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1M7 17.5h1',
    users:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-1a7 6 0 0 1 14 0v1M16 4a4 4 0 0 1 0 8m2 3q4 1 4 6',
    search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',
    expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
    play:'M6 3l14 9-14 9z', pause:'M7 5v14M17 5v14', stop:'M5 5h14v14H5z',
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
  const animate = (el, frames, duration=340) => {
    if (!reduce.matches) return el.animate(frames, {duration,easing:'cubic-bezier(.22,.7,.16,1)'});
  };
  function setup(layout) {
    const page=layout.closest('.slide'), bar=layout.querySelector('.ux-switch');
    const buttons=[...bar.querySelectorAll('button')], copies=[...layout.querySelectorAll('.ux-copy:not([data-followup])')];
    const frame=layout.querySelector('.ux-frame'), link=frame.querySelector('a'), img=link?.querySelector('img');
    let index=0, detail=-1, pins=[], play, movie, gif, expanded, silent=reduce.matches;
    let displayed=copies[0];
    const current=()=>displayed;
    const steps=layout.querySelector('.ux-steps');
    const stepStart=steps?.closest('.ux-copy');
    const views=steps?[stepStart,stepStart.nextElementSibling]:[];
    if (steps) {
      [...steps.children].forEach((button,i)=>button.onclick=()=>{
        present(index,views[i]);
        button.focus({preventScroll:true});
      });
    }
    const visible=()=>!page.hidden&&!stage.hidden&&!document.hidden;
    for (const span of layout.querySelectorAll('.ux-flow span')) {
      const {icon:name,keycap}=span.dataset;
      if (name) span.insertAdjacentHTML('afterbegin',icon(name));
      else {
        const key=document.createElement('i');
        key.textContent=keycap;
        span.prepend(key);
      }
    }
    function alignTab() {
      const tab=buttons[index];
      if (!tab.offsetWidth) return;
      bar.style.setProperty('--tab-x',tab.offsetLeft+'px');
      bar.style.setProperty('--tab-w',tab.offsetWidth+'px');
    }
    const observer=new ResizeObserver(alignTab);
    observer.observe(bar);
    buttons.forEach(button=>observer.observe(button));

    function focusDetail(next) {
      detail=next===detail?-1:next;
      const target=pins[detail];
      frame.classList.toggle('zoomed',!!target);
      pins.forEach((pin,i)=>{
        pin.tabIndex=target?-1:0;
        pin.classList.remove('hot');
        const point=current().querySelectorAll('.ux-point')[i];
        point.classList.toggle('is-detail',i===detail);
        point.setAttribute('aria-pressed',String(i===detail));
      });
      if (target) {
        const [x,y,z]=target.dataset.zoom.split(' ').map(Number);
        // 平移量钳制在原图边界内，靠边的注点放大时也不会露出画框底色。
        const shift=n=>Math.max(100-z*100,Math.min(0,50-n*z));
        img.style.transform='translate('+shift(x)+'%,'+shift(y)+'%) scale('+z+')';
      } else img.style.transform='';
      if (link) link.setAttribute('aria-label',target?'返回完整设计稿':'放大查看，'+img.alt);
    }
    function markPoints() {
      const points=[...current().querySelectorAll('button.ux-point')];
      while (pins.length>points.length) pins.pop().remove();
      points.forEach((point,i)=>{
        if (!pins[i]) {
          const pin=document.createElement('button');
          pin.type='button';pin.className='ux-pin';pin.textContent=i+1;
          pin.onclick=()=>{focusDetail(i);link.focus({preventScroll:true})};
          pin.onpointerenter=()=>current().querySelectorAll('.ux-point')[i]?.classList.add('hot');
          pin.onpointerleave=()=>current().querySelectorAll('.ux-point')[i]?.classList.remove('hot');
          pins.push(pin);frame.append(pin);
        }
        const pin=pins[i];
        const [x,y]=(point.dataset.pin||point.dataset.zoom).split(' ');
        pin.dataset.zoom=point.dataset.zoom;
        pin.style.left=x+'%';pin.style.top=y+'%';
        pin.setAttribute('aria-label','放大细节，'+point.querySelector('b').textContent);
        point.onclick=()=>focusDetail(i);
        point.onpointerenter=()=>pin.classList.add('hot');
        point.onpointerleave=()=>pin.classList.remove('hot');
      });
      focusDetail(-1);
    }
    const playing=()=>!!gif || !!(movie&&!movie.paused);
    function syncLabel() {
      if (!play) return;
      const isGif=current().hasAttribute('data-gif'), active=playing();
      play.innerHTML=icon(active?(isGif?'stop':'pause'):'play')+(active?(isGif?'看静帧':'暂停'):'播放');
      play.setAttribute('aria-label',active?(isGif?'停止动图，查看静帧':'暂停视频'):'播放演示');
    }
    function syncMotion() {
      if (!play) return;
      const {video,gif:src}=current().dataset;
      const active=visible()&&!silent&&!expanded;
      play.hidden=!video&&!src;
      if (!active||!src) {gif?.remove();gif=null}
      if (!active||!video) movie?.pause();
      if (!video && movie) {movie.remove();movie=null}
      if (active&&src&&!gif) {
        // 动图与视频仅挂在当前主放映画面上，缩略图和打印使用原比例静帧。
        // 动图是独立的原件链接，底下的本地预览仍由「放大查看」使用。
        gif=document.createElement('a');
        gif.className='ux-gif';
        gif.href=current().dataset.gifSource;
        gif.target='_blank';
        gif.rel='noopener noreferrer';
        gif.setAttribute('aria-label','在新标签页查看 GitCode 上的 CANNWork 联动完整动图');
        gif.style.setProperty('--movie','url("'+new URL(src,document.baseURI).href+'")');
        frame.append(gif);
      }
      if (gif) link.tabIndex=-1;
      else link.removeAttribute('tabindex');
      link.setAttribute('href',gif?src:img.getAttribute('src'));
      if (active&&video) {
        if (!movie) {
          movie=document.createElement('video');
          movie.muted=true;movie.loop=true;movie.playsInline=true;movie.preload='none';movie.poster=img.src;
          movie.src=video;movie.onplaying=movie.onpause=syncLabel;
          movie.onerror=()=>{movie.hidden=true;play.textContent='打开原片 ↗'};
          link.append(movie);
        }
        movie.play().catch(syncLabel);
      }
      syncLabel();
    }
    function cinema() {
      const position=movie?.currentTime||0;
      expanded=document.createElement('dialog');
      expanded.className='ux-cinema';
      expanded.setAttribute('aria-label',img.alt);
      expanded.innerHTML='<video controls playsinline muted loop></video><button type="button">关闭 ×</button>';
      document.body.append(expanded);
      const player=expanded.querySelector('video');
      player.poster=img.src;player.src=current().dataset.video;
      player.currentTime=position;
      expanded.querySelector('button').onclick=()=>expanded.close();
      expanded.onkeydown=e=>e.stopPropagation();
      expanded.onclose=()=>{
        if (movie) movie.currentTime=player.currentTime;
        silent=player.paused;
        player.pause();expanded.remove();expanded=null;
        syncMotion();
      };
      expanded.showModal();syncMotion();
      if (!silent) player.play().catch(()=>{});
    }
    function present(next,view=copies[next]) {
      if (current()===view) return;
      const sameScene=index===next;
      const old=current();
      const positions=[...old.children].map(item=>item.offsetTop);
      if (link) {
        focusDetail(-1);
        frame.querySelector('.ux-old')?.remove();
        if (!reduce.matches) {
          const previous=img.cloneNode(false);
          previous.className='ux-old';previous.alt='';
          previous.style.transform=getComputedStyle(img).transform;
          frame.append(previous);
          animate(previous,[{opacity:1},{opacity:0}],380).finished.then(()=>previous.remove());
        }
      }
      old.classList.remove('is-current');
      old.querySelectorAll('.hot').forEach(el=>el.classList.remove('hot'));
      index=next;
      displayed=view;
      // 同一组控件在两幅全量生成稿之间复用，切回这个场景时从批量结果开始。
      const phase=views.indexOf(view);
      if (phase>=0) {
        view.querySelector('h3').after(steps);
      }
      buttons.forEach((btn,i)=>{
        btn.classList.toggle('is-current',i===index);
        btn.setAttribute('aria-pressed',String(i===index));
      });
      current().classList.add('is-current');
      alignTab();
      if (phase>=0) {
        [...steps.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===phase)));
        steps.style.setProperty('--phase',phase);
      }
      // 过渡前后同一行的序号与图解从旧位置出发，避免说明换行引起突然跳动。
      [...current().children].forEach((item,i)=>{
        if (sameScene && i<2) return;
        const dy=positions[i]-item.offsetTop;
        animate(item,[{opacity:.12,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],420);
      });
      const {src,alt,ratio}=current().dataset;
      img.src=src;
      link.dataset.caption=link.dataset.description=img.alt=alt;
      frame.style.setProperty('--ratio',ratio||'16/9');
      markPoints();
      silent=reduce.matches;
      syncMotion();
    }
    buttons.forEach((button,i)=>button.onclick=()=>{if(i!==index)present(i)});
    if (!link) return;
    current().dataset.src=img.getAttribute('src');
    current().dataset.alt=link.dataset.caption=link.dataset.description=img.alt;
    const actions=document.createElement('div');
    actions.className='ux-actions';
    actions.innerHTML='<button type="button" hidden></button><button type="button" class="ux-expand">'+icon('expand')+'放大查看</button>';
    bar.append(actions);
    play=actions.firstElementChild;
    actions.lastElementChild.onclick=()=>{if(detail>=0)focusDetail(-1);link.click()};
    play.onclick=()=>{
      if (movie?.error) return window.open(current().dataset.video,'_blank','noopener');
      silent=playing();syncMotion();
    };
    link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      if(detail<0&&!current().dataset.video)return;
      e.preventDefault();e.stopPropagation();
      if (detail>=0) focusDetail(-1);
      else cinema();
    });
    page.addEventListener('keydown',e=>{
      if (e.key==='Escape'&&detail>=0) {e.preventDefault();focusDetail(-1)}
    });
    const visibility=new MutationObserver(syncMotion);
    for (const el of [page,stage]) visibility.observe(el,{attributes:true,attributeFilter:['hidden']});
    document.addEventListener('visibilitychange',syncMotion);
    reduce.addEventListener('change',()=>{silent=reduce.matches;syncMotion()});
    markPoints();syncMotion();
  }
  document.querySelectorAll('.film .ux-layout').forEach(setup);

  // 通用放映器用 cloneNode 构建缩略图。去掉临时过渡图和播放器，保留当前场景的静帧。
  for (const root of document.querySelectorAll('.deck-side .thumb-list,.overview')) {
    const clean=new MutationObserver(()=>{
      root.querySelectorAll('.ux-frame :is(video,.ux-gif,.ux-old)').forEach(node=>node.remove());
      clean.disconnect();
    });
    clean.observe(root,{childList:true});
  }
})();
