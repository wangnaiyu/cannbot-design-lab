// P5 只依赖本地快照。目录中的补充路径来自原报告的圆点和资源映射。
(()=>{
  const slide=document.querySelector('.film [data-key="inside"]');
  const find=q=>slide.querySelector(q);
  const data=JSON.parse(document.getElementById('skillsSnapshot').textContent);
  const map=find('.repo-map'), tree=find('.repo-tree'), grid=find('.matrix-scroll');
  const filter=find('.tree-filter'), toggle=find('.tree-toggle'), overview=find('.map-overview');
  const jump=find('.band-jump'), status=find('.path-status'), nav=find('.match-nav'), clear=find('.clear-path');
  const labels={team:'TEAM 插件目录',agent:'AGENT 角色文件',skill:'SKILL 技能文件'};
  const el=(tag,cls='',text='')=>{
    const n=document.createElement(tag);
    n.className=cls;n.textContent=text;
    if(tag==='button') n.type='button';
    return n;
  };
  const buttons=new Map(), cells=[], stageStarts=[];
  function mapped(cls,text,paths,title){
    const button=el('button',cls,text);
    button.title=title+' · '+paths.join('、');
    button.setAttribute('aria-label',title+'，定位 '+paths.length+' 个路径');
    buttons.set(button,paths);
    return button;
  }
  // 两种视图使用相同的行、列和对象标记。打印与缩略图始终显示完整分布。
  function matrix(compact){
    const table=el('table',compact?'skills-summary':'skills-detail');
    table.setAttribute('aria-label',compact?'全部领域和阶段的对象分布':'各领域的开发任务和仓库资源');
    const cols=el('colgroup');
    for(const c of ['layer-col','domain-col',...data.stages.map(()=>'stage-col')])cols.append(el('col',c));
    table.append(cols);
    const head=table.createTHead(), bands=head.insertRow(), stages=head.insertRow();
    for(const [cls,name] of [['layer','层'],['domain','具体领域']]){
      const h=el('th',cls,name);h.rowSpan=2;h.scope='col';bands.append(h);
    }
    for(const [name,count] of data.bands){
      const h=el('th','band',name);h.colSpan=count;h.scope='colgroup';bands.append(h);
      if(!compact){jump.add(new Option(name,String(stageStarts.length)));stageStarts.push(h)}
    }
    data.stages.forEach(name=>{const h=el('th','stage-name',name);h.scope='col';stages.append(h)});
    const body=table.createTBody();
    data.rows.forEach((row,i)=>{
      const tr=body.insertRow();
      if(row.layer){
        const [name,note,span]=row.layer,h=el('th','layer',name);
        h.rowSpan=span;h.scope='rowgroup';
        if(!compact){
          const label=el('div','layer-label',name);
          label.append(el('small','',note));h.replaceChildren(label);
        }
        tr.append(h);
      }
      const domain=el('th','domain');domain.scope='row';
      if(compact) domain.textContent=row.name;
      else{
        const button=mapped('domain-name',row.name,row.paths,row.name);
        button.append(el('small','',row.note));domain.append(button);
      }
      tr.append(domain);
      if(!compact)cells.push([]);
      row.cells.forEach((cell,j)=>{
        const td=tr.insertCell();
        if(!compact)cells[i].push(td);
        if(!cell){td.className='empty';td.textContent='—';return}
        const title=row.name+' · '+data.stages[j]+' · '+cell.action;
        const dots=el(compact?'button':'div','markers');
        if(compact){
          dots.title=title;dots.setAttribute('aria-label','查看'+title);
          dots.dataset.row=i;dots.dataset.col=j;
        }
        for(const [kind,paths] of Object.entries(cell.dots)){
          dots.append(compact?el('i','dot '+kind):mapped('dot '+kind,'',paths,title+' · '+labels[kind]));
        }
        if(!dots.children.length && compact){dots.textContent='资源';dots.classList.add('plain-resource')}
        td.append(dots);
        if(!compact){
          td.append(el('div','action',cell.action));
          for(const [name,paths] of cell.resources)td.append(mapped('resource',name,paths,title+' · '+name));
        }
      });
    });
    return table;
  }
  jump.add(new Option("跳到阶段",""));
  const detail=matrix(false), summary=matrix(true);
  grid.append(detail,summary);

  const root=data.tree[0].path,nodes=new Map(data.tree.map(n=>[n.path,{...n,children:[]}]));
  // 原报告在点击时才补齐部分文件。预先建立索引，使搜索和反查也能找到它们。
  function include(path,dir=false){
    if(!nodes.has(path))nodes.set(path,{path,dir:dir || !/\.[^/]+$/.test(path),children:[]});
    const slash=path.lastIndexOf('/');
    if(slash>0)include(path.slice(0,slash),true);
  }
  for(const n of data.tree)include(n.path,n.dir);
  for(const paths of buttons.values())paths.forEach(p=>include(p));
  for(const n of nodes.values()){
    if(n.path===root)continue;
    const slash=n.path.lastIndexOf('/');
    n.parent=nodes.get(slash<0?root:n.path.slice(0,slash));
    n.parent.children.push(n);
  }
  const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
  function treeIcon(d){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 16 16');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',d);svg.append(path);
    return svg;
  }
  const chevron=treeIcon('M6 4l4 4-4 4');
  const folder=treeIcon('M2 3h4l1.6 2H14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z');
  // 文件类型用同一画布绘制，避免 IMG、XML 等字母标记挤到下一行。
  const pageOutline='M3 1.5h6l4 4v9H3z M9 1.5v4h4 ';
  const files={
    text:treeIcon(pageOutline+'M5.5 8h5m-5 3h4'),
    code:treeIcon(pageOutline+'M6.5 8 5 9.5 6.5 11m3-3L11 9.5 9.5 11'),
    skill:treeIcon(pageOutline+'M8 7l.8 1.8 1.9.8-1.9.8L8 12.3l-.8-1.9-1.9-.8 1.9-.8Z'),
    image:treeIcon('M1.5 2.5h13v11h-13z M2 12l4-4 2.5 2.5L11 8l3 3 M10.5 5.5a.65.65 0 1 1-1.3 0 .65.65 0 1 1 1.3 0')
  };
  function fileIcon(n,name){
    if(n.dir)return folder;
    if(n.icon==='IMG')return files.image;
    if(name==='SKILL.md')return files.skill;
    return /\.(json|xml|py|ts|js|sh|ps1|ya?ml)$/i.test(name)?files.code:files.text;
  }
  function expand(n,open){
    if(!n.arrow)return;
    n.group.hidden=!open;n.arrow.setAttribute('aria-expanded',String(open));
  }
  function branch(n){
    const item=el('div','tree-item'), row=el('div','tree-line');
    n.item=item;n.row=row;row.dataset.path=n.path;
    const name=n.path.split('/').pop()+(n.dir?'/':'');
    const isRoot=n.path===root;
    if(!isRoot && n.children.length){
      n.arrow=el('button','twist');n.arrow.setAttribute('aria-label','展开或收起 '+name);
      n.arrow.append(chevron.cloneNode(true));
      n.arrow.onclick=()=>expand(n,n.group.hidden);
      row.append(n.arrow);
    }else if(!isRoot)row.append(el('span','twist'));
    const label=el(isRoot?'div':'button','tree-name');
    label.setAttribute('aria-description',n.path);
    if(!tip)label.title=name;
    const icon=el('span',n.dir?'file-icon folder':'file-icon');
    icon.append(fileIcon(n,name).cloneNode(true));
    icon.setAttribute('aria-hidden','true');
    label.append(icon,el('span','basename',name));
    if(n.meta)label.append(el('small','',n.meta));
    if(!isRoot)label.onclick=()=>{
      if(n.group)expand(n,n.group.hidden);
      fromTree(n);
    };
    row.append(label);item.append(row);
    if(n.children.length){
      n.group=el('div','tree-children');
      n.children.sort((a,b)=>Number(b.dir)-Number(a.dir)||collator.compare(a.path,b.path));
      n.children.forEach(child=>n.group.append(branch(child)));
      item.append(n.group);expand(n,false);
    }
    return item;
  }
  // 在顶层显示完整名称，不受目录滚动区裁切。旧浏览器使用原生 title。
  const tip='showPopover' in HTMLElement.prototype?el('div','repo-name-tip'):null;
  if(tip){
    tip.popover='manual';
    tip.setAttribute('aria-hidden','true'); // 按钮的可访问名称已包含全文。
    document.body.append(tip);
    let timer;
    function hide(){
      clearTimeout(timer);
      if(tip.matches(':popover-open'))tip.hidePopover();
    }
    function show(button){
      hide();
      timer=setTimeout(()=>{
        const name=button.querySelector('.basename'),r=name.getBoundingClientRect();
        if(!r.height || !button.matches(':hover,:focus-visible'))return;
        tip.textContent=name.textContent;
        tip.showPopover();
        const w=tip.offsetWidth,h=tip.offsetHeight;
        tip.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
        tip.style.top=(r.bottom+h+12<innerHeight?r.bottom+4:Math.max(8,r.top-h-4))+'px';
      },250);
    }
    tree.addEventListener('pointerover',e=>{
      const button=e.target.closest('.tree-name');
      if(e.pointerType!=='touch' && button && !button.contains(e.relatedTarget))show(button);
    });
    tree.addEventListener('pointerout',e=>{
      const button=e.target.closest('.tree-name');
      if(button && !button.contains(e.relatedTarget))hide();
    });
    tree.addEventListener('focusin',e=>{if(e.target.matches('.tree-name:focus-visible'))show(e.target)});
    tree.addEventListener('focusout',hide);
    document.addEventListener('pointerdown',hide,true);
    document.addEventListener('keydown',hide,true);
    window.addEventListener('scroll',hide,true);
    window.addEventListener('resize',hide);
  }
  const empty=el('p','tree-empty','没有匹配的路径');empty.hidden=true;
  tree.append(branch(nodes.get(root)),empty);
  let savedOpen=null;
  function search(){
    const q=filter.value.trim().toLowerCase();
    if(q && !savedOpen)savedOpen=new Set([...nodes.values()].filter(n=>n.group&&!n.group.hidden));
    function visit(n){
      const children=n.children.map(visit).some(Boolean);
      const visible=!q || children || n.path.toLowerCase().includes(q);
      n.item.hidden=n.path!==root && !visible;
      if(q)expand(n,children);
      else if(savedOpen)expand(n,savedOpen.has(n));
      return visible;
    }
    empty.hidden=visit(nodes.get(root));
    if(!q)savedOpen=null;
    tree.scrollTop=0;
  }
  filter.oninput=search;
  function panel(open){
    map.classList.toggle('tree-hidden',!open);
    toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'收起目录':'展开目录';
  }
  toggle.onclick=()=>panel(map.classList.contains('tree-hidden'));
  let previousScroll=[0,0];
  function compact(on){
    if(on===map.classList.contains('is-summary'))return;
    if(on)previousScroll=[grid.scrollLeft,grid.scrollTop];
    map.classList.toggle('is-summary',on);
    overview.textContent=on?'查看明细':'全表概览';
    grid.scrollTo(...(on?[0,0]:previousScroll));
  }
  overview.onclick=()=>compact(!map.classList.contains('is-summary'));

  // 放映器按窗口缩放整页。滚动距离须换回未缩放的布局单位，且不移动外层放映区。
  function offset(box,node){
    const a=box.getBoundingClientRect(),b=node.getBoundingClientRect(),scale=a.width/box.offsetWidth;
    return {x:(b.left-a.left)/scale+box.scrollLeft,y:(b.top-a.top)/scale+box.scrollTop};
  }
  const frozen=()=>detail.tHead.rows[0].cells[0].offsetWidth+detail.tHead.rows[0].cells[1].offsetWidth;
  function showCell(cell){
    compact(false);
    const pos=offset(grid,cell);
    grid.scrollTop=pos.y-detail.tHead.offsetHeight-2;
    grid.scrollLeft=cell.classList.contains('domain')?0:pos.x-frozen()-2;
  }
  function keepVisible(cell){
    const r=cell.getBoundingClientRect(),v=grid.getBoundingClientRect();
    const edge=detail.tHead.rows[0].cells[1].getBoundingClientRect().right;
    if(r.top<detail.tHead.getBoundingClientRect().bottom-1 || r.bottom>v.bottom+1 ||
       (!cell.classList.contains('domain') && (r.left<edge-1 || r.right>v.right+1)))showCell(cell);
  }
  jump.onchange=()=>{
    if(!jump.value)return;
    const target=stageStarts[+jump.value];
    grid.scrollLeft=offset(grid,target).x-frozen();
    stageStarts.forEach(h=>h.classList.toggle('chosen',h===target));
    jump.value='';
  };
  let matches=[],index=0;
  function reset(){
    map.querySelectorAll('.mapped,.current').forEach(n=>n.classList.remove('mapped','current'));
    matches=[];nav.hidden=clear.hidden=true;status.textContent='';status.removeAttribute('title');
  }
  clear.onclick=reset;
  // 空白处只取消当前定位，保留筛选、已展开的目录和当前视图。
  slide.addEventListener('click',e=>{
    if(e.target.closest('button,input,select,a,dialog,.tree-name,.path-status,.match-nav,.action,.repo-legend>span'))return;
    if(!window.getSelection()?.isCollapsed)return;
    if(!clear.hidden || map.querySelector('.current'))reset();
  });
  function reveal(n){
    for(let parent=n.parent;parent;parent=parent.parent)expand(parent,true);
  }
  function locate(i){
    index=(i+matches.length)%matches.length;
    map.querySelectorAll('.current').forEach(n=>n.classList.remove('current'));
    const {node,cell,label}=matches[index];
    // 路径栏出现后，按剩余的可视高度定位目录和单元格。
    status.textContent=status.title=label;
    nav.hidden=matches.length<2;clear.hidden=false;
    nav.querySelector('span').textContent=(index+1)+' / '+matches.length;
    if(node){
      panel(true);
      if(filter.value){filter.value='';search()}
      reveal(node);node.row.classList.add('current');
      tree.scrollTop=offset(tree,node.row).y-(tree.clientHeight-node.row.offsetHeight)/2;
      tree.scrollLeft=0;
    }
    if(cell){showCell(cell);cell.classList.add('current')}
  }
  nav.firstElementChild.onclick=()=>locate(index-1);
  nav.lastElementChild.onclick=()=>locate(index+1);
  function fromTable(button){
    reset();panel(true);
    button.classList.add('mapped');button.closest('td,th').classList.add('mapped');
    matches=buttons.get(button).map(path=>{
      const node=nodes.get(path);reveal(node);node.row.classList.add('mapped');
      return {node,label:path};
    });
    locate(0);
    keepVisible(button.closest('td,th'));
  }
  function fromTree(node){
    reset();node.row.classList.add('mapped');
    const found=new Set(),domains=[];
    for(const [button,paths] of buttons){
      if(!paths.some(p=>p===node.path || (node.dir && p.startsWith(node.path+'/'))))continue;
      const cell=button.closest('td,th');
      button.classList.add('mapped');cell.classList.add('mapped');
      if(cell.tagName==='TH')domains.push(cell);else found.add(cell);
    }
    matches=[...found,...domains].map(cell=>({cell,label:node.path+'　·　'+cell.parentElement.querySelector('.domain-name').firstChild.textContent+'　'+(cell.querySelector('.action')?.textContent || '领域')}));
    if(matches.length)locate(0);
    else{clear.hidden=false;status.textContent=node.path+'　·　报告未单独标注相关能力'}
    // 底部路径栏会缩短目录，确保刚选中的行仍完整可见。
    const top=offset(tree,node.row).y,bottom=top+node.row.offsetHeight;
    if(top<tree.scrollTop+4)tree.scrollTop=top-4;
    else if(bottom>tree.scrollTop+tree.clientHeight-4)tree.scrollTop=bottom-tree.clientHeight+4;
  }
  grid.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible') && buttons.has(e.target))keepVisible(e.target.closest('td,th'));
  });
  grid.onclick=e=>{
    const b=e.target.closest('button');
    if(buttons.has(b))fromTable(b);
    else if(b?.dataset.row!==undefined){
      const cell=cells[+b.dataset.row][+b.dataset.col];
      reset();showCell(cell);cell.classList.add('current');
      cell.querySelector('button').focus({preventScroll:true});
    }
  };
  // 表内滚动、输入和弹窗操作不触发 Deck 翻页。
  for(const type of ['touchstart','touchend'])map.addEventListener(type,e=>e.stopPropagation(),{passive:true});
  map.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !clear.hidden){reset();e.stopPropagation()}
    if((e.target===grid || e.target===tree) && /^(Arrow|Page|Home|End| )/.test(e.key))e.stopPropagation();
  });
  const example=find('#directExample');
  find('.direct-open').onclick=()=>example.showModal();
  example.addEventListener('keydown',e=>e.stopPropagation());
  example.addEventListener('click',e=>{
    if(e.target!==example)return;
    const r=example.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)example.close();
  });
})();
