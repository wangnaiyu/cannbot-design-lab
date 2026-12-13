// 结束页与封面共用点阵语言。固定种子，让打印、总览和放映都停在同一片星空。
(() => {
  const sky = document.querySelector('.film .finale');
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 1600 900');
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('fill','none');
  svg.setAttribute('stroke-linecap','round');
  const layer = (name) => {
    const group = document.createElementNS(svg.namespaceURI,'g');
    group.setAttribute('class',name);
    svg.append(group);
    return group;
  };
  function stroke(group, d, color, width, opacity, spacing) {
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d);
    path.setAttribute('stroke',color);
    path.setAttribute('opacity',opacity.toFixed(2));
    path.setAttribute('stroke-width',width.toFixed(2));
    if (spacing) path.setAttribute('stroke-dasharray','0.05 '+spacing.toFixed(2));
    group.append(path);
  }
  let seed = 1253;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = layer('stars');
  for (let i=0; i<5; i++) {
    let d = '';
    for (let n=0; n<360/(i+1); n++) {
      const x = Math.round(1600*random()), y = Math.round(900*random());
      if (x>480 && x<1120 && y>196 && y<465) continue;
      d += 'M'+x+' '+y+'h.1';
    }
    stroke(stars,d,'#eceaff',.85+.32*i,.18+i*.12);
  }
  // 每层曲线用同一参数连续展开，在交会处形成更亮的波峰。
  const waves = layer('waves');
  const tide = layer('tide');
  for (let i=0; i<=56; i++) {
    const t=i/56, a=Math.sin(Math.PI*t);
    const crest = 'M-100 '+(365+410*t)+' C350 '+(310+700*t)+' 410 '+(855-250*t)+' 880 '+(640+65*t-55*a)+' S1350 '+(190+515*t)+' 1700 '+(435+130*t);
    stroke(waves,crest,i<25?'#a2b4ff':'#b999ff',1.35+t*.82,.28+.48*a,6.3+t*2);
    if (i%5===0) stroke(waves,crest,'#aaaaff',.72,.18+.22*a);
    const swell = 'M-100 '+(685+115*t)+' C325 '+(225+600*t)+' 630 '+(970-350*t)+' 1030 '+(690-115*t+80*a)+' S1480 '+(385+600*t)+' 1700 '+(630+265*t);
    stroke(tide,swell,i<30?'#dba8ff':'#78caff',1.6+1.38*t,.74-.6*t,7.6+t*5);
  }
  sky.append(svg);
})();
