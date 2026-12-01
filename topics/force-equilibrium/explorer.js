/* 三力平衡实验台：悬绳 AO、水平绳 BO 与重物拉力共同作用于 O 点。 */
let xmode='triangle';
const REDX='#dc2626',BLUEX='#0284c7',GREENX='#059669',PURPLEX='#7c3aed',AMBERX='#d97706',GRAYXX='#64748b',CYANX='#0891b2',DARKX='#334155';

function xvec(x,y,dx,dy,color,label,tip,more={}){
 const len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,ah=more.head||9,aw=more.headW||5.5;
 const x2=x+dx,y2=y+dy,bx=x2-ux*ah,by=y2-uy*ah,px=-uy,py=ux;
 const lab=label?`<text x="${x2+(more.lx??10)}" y="${y2+(more.ly??0)}" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="650" style="fill:${color}" data-tip="${esc(tip)}">${esc(label)}</text>`:'';
 return`<g data-tip="${esc(tip)}"><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${more.width||3.6}" stroke-linecap="round"${more.dash?' stroke-dasharray="6 5"':''}/><polygon points="${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}" fill="${color}"/>${lab}</g>`;
}
function xline(x1,y1,x2,y2,color,width,tip,dash=false){
 return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} data-tip="${esc(tip)}"/>`;
}
function xpoly(points,color,width,tip,dash=false,close=false){
 const pts=points.map(p=>p.join(',')).join(' ');
 return`<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="6 5"':''} data-tip="${esc(tip)}"/>${close?xline(points[points.length-1][0],points[points.length-1][1],points[0][0],points[0][1],color,width,tip,dash):''}`;
}
function xtxt(x,y,s,c,tip,a='middle'){
 return xText(x,y,s,c,a,tip||s);
}
function xctext(x,y,s,color,tip){
 return`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="650" style="fill:${color}" data-tip="${esc(tip||s)}">${esc(s)}</text>`;
}
function xdirlabel(x,y,dx,dy,minR,color,label,tip,ox=0,oy=0){
 const len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,r=Math.max(len*.55,minR);
 return xctext(x+ux*r+ox,y+uy*r+oy,label,color,tip);
}
function xarc(cx,cy,r,a1,a2,color,tip){
 const pts=[];for(let i=0;i<=12;i++){const a=(a1+(a2-a1)*i/12)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}
 return xpoly(pts,color,2,tip,false);
}

function renderExplorer(){
 const thDeg=+$('inTheta').value,G=+$('inG').value,th=thDeg*Math.PI/180;
 const F1=G/Math.cos(th),F2=G*Math.tan(th),sx=F2-F1*Math.sin(th),sy=F1*Math.cos(th)-G;
 $('oth').textContent=thDeg+'°';$('og').textContent=fmt(G,'N');
 let g='';
 g+=xtxt(190,18,'装置与受力图','th','左边按真实方向画出三根绳和 O 点受到的三个力。');
 g+=xtxt(535,18,xmode==='triangle'?'矢量三角形：首尾相接':'正交分解：分方向验算','th','右侧面板可用上方按钮切换。');
 /* 左：装置 */
 const ox=270,oy=140,ay=42,k=.65;
 const ax=ox-(oy-ay)*Math.tan(th),bx=385,by=oy;
 g+=xline(45,42,385,42,GRAYXX,5,'上方的固定支架。');
 g+=xline(385,42,385,230,GRAYXX,5,'水平绳 BO 在右侧固定。');
 g+=xline(ax,ay,ox,oy,DARKX,3.2,'悬绳 AO。绳对 O 点的拉力沿绳指向 A。');
 g+=`<circle cx="${ax}" cy="${ay}" r="5" fill="${DARKX}" data-tip="A 点是悬绳 AO 的固定端，绳子明确连接在支架上。"/>`;
 g+=xline(ox,oy,bx,by,DARKX,3.2,'水平绳 BO。绳对 O 点的拉力水平向右。');
 g+=xline(ox,oy,ox,250,DARKX,3.2,'下方悬绳。它把重物重力传给 O 点。');
 g+=`<rect x="${ox-30}" y="250" width="60" height="40" rx="7" fill="rgba(100,116,139,.35)" stroke="rgba(100,116,139,.8)" data-tip="重物。重力 G 可在下方滑杆调节。"/>${xtxt(ox,271,'重物','ts','重物所受重力为 G。')}`;
 g+=`<circle cx="${ox}" cy="${oy}" r="9" fill="${PURPLEX}" data-tip="研究对象 O 点。把它视为质点，三个力是共点力。"/>`;
 const f1x=-F1*Math.sin(th)*k,f1y=-F1*Math.cos(th)*k,f2x=F2*k,f3y=G*k;
 g+=xvec(ox,oy,f1x,f1y,BLUEX,'','绳 AO 对 O 点的拉力。竖直分力正好平衡重力。');
 g+=xvec(ox,oy,f2x,0,GREENX,'','绳 BO 对 O 点的水平拉力。');
 g+=xvec(ox,oy,0,f3y,REDX,'','下方悬绳对 O 点的拉力，大小等于重物重力 G。');
 g+=xctext(ox-55*Math.sin(th)-9,oy-55*Math.cos(th),'F₁',BLUEX,'绳 AO 对 O 点的拉力。');
 g+=xctext(ox+57,oy-13,'F₂',GREENX,'绳 BO 对 O 点的水平拉力。');
 g+=xctext(ox+17,oy+49,'F₃',REDX,'下方悬绳对 O 点的拉力，大小等于 G。');
 g+=xline(ox,oy-112,ox,oy-18,'#94a3b8',1.6,'竖直参考线。',true);
 g+=xarc(ox,oy,38,-90,-90-thDeg,AMBERX,'θ 是 AO 与竖直方向的夹角。');
 g+=xtxt(ox-17,oy-34,'θ','th','θ 是 AO 与竖直方向的夹角。');
 g+=xtxt(207,311,'O 点静止：三个共点力的合力为 0','ts','这是全部读数和图形的前提。');
 if(xmode==='triangle'){
  /* 右：矢量三角形；比例固定为 1.1 px/N */
  const kt=1.1,w=F2*kt,h=G*kt,cx=535,cy=160;
  const p0=[cx+w/2,cy+h/2],p1=[p0[0]-F1*Math.sin(th)*kt,p0[1]-F1*Math.cos(th)*kt],p2=[p1[0]+w,p1[1]];
  g+=xvec(p0[0],p0[1],p1[0]-p0[0],p1[1]-p0[1],BLUEX,'','第一条边：F₁。平移矢量时大小和方向不变。',{width:3.2});
  g+=xvec(p1[0],p1[1],p2[0]-p1[0],p2[1]-p1[1],GREENX,'','第二条边：F₂ 从 F₁ 的箭头末端接着画。',{width:3.2});
  g+=xvec(p2[0],p2[1],p0[0]-p2[0],p0[1]-p2[1],REDX,'','第三条边：F₃。它正好回到起点。',{width:3.2});
  g+=xctext((p0[0]+p1[0])/2-15,(p0[1]+p1[1])/2+12,'F₁',BLUEX,'第一条边：F₁。');
  g+=xctext((p1[0]+p2[0])/2,(p1[1]+p2[1])/2-17,'F₂',GREENX,'第二条边：F₂。');
  g+=xctext((p2[0]+p0[0])/2+17,(p2[1]+p0[1])/2+2,'F₃',REDX,'第三条边：F₃。');
  g+=xpoly([p0,p1,p2],PURPLEX,1.3,'三条边首尾相接后闭合，说明合力为 0。',true,true);
  g+=`<circle cx="${p0[0]}" cy="${p0[1]}" r="4.5" fill="${AMBERX}" data-tip="起点。沿三个力矢量走一圈后仍回到这里。"/>`;
  g+=xtxt(535,286,'闭合三角形 ⇔ F₁＋F₂＋F₃＝0','ts','矢量三角形按 1.1 px/N 绘制。');
 }else{
  /* 右：正交分解 */
  const kd=.95,cx=535,cy=215;
  const hx=-F1*Math.sin(th)*kd,hy=-F1*Math.cos(th)*kd;
  g+=xvec(cx,cy,hx,hy,BLUEX,'','F₁ 是斜边。把它分解到水平和竖直方向。',{width:3.4});
  g+=xvec(cx,cy,hx,0,CYANX,'','水平分力。方向向左，与 F₂ 等大反向。',{width:2.8,dash:true});
  g+=xvec(cx,cy,0,hy,CYANX,'','竖直分力。方向向上，与重力 G 等大反向。',{width:2.8,dash:true});
  g+=xdirlabel(cx,cy,hx,hy,32,BLUEX,'F₁','F₁ 是斜边。',-24,-4);
  g+=xdirlabel(cx,cy,hx,0,36,CYANX,'F₁sinθ','水平分力。',0,14);
  g+=xdirlabel(cx,cy,0,hy,36,CYANX,'F₁cosθ','竖直分力。',34,0);
  g+=xline(cx+hx,cy,cx+hx,cy+hy,'#94a3b8',1.3,'分力和合力构成的直角三角形边。',true);
  g+=xline(cx,cy+hy,cx+hx,cy+hy,'#94a3b8',1.3,'分力和合力构成的直角三角形边。',true);
  g+=xarc(cx,cy,34,-90,-90-thDeg,AMBERX,'θ 是 F₁ 与竖直方向的夹角。');
  g+=xtxt(535,248,'x：F₂＝F₁sinθ','ts','水平方向合力为 0。');
  g+=xtxt(535,270,'y：F₁cosθ＝G','ts','竖直方向合力为 0。');
  g+=xtxt(535,296,'所以 F₁＝G/cosθ，F₂＝Gtanθ','ts','正交分解得到与矢量三角形相同的结果。');
 }
 $('xscene').innerHTML=g;
 const zx=Math.abs(sx)<1e-9?0:sx,zy=Math.abs(sy)<1e-9?0:sy;
 const cards=[
  ['绳 AO 拉力 F₁',fmt(F1,'N'),'由 F₁cosθ=G 求得。θ 越大，cosθ 越小，F₁ 越大。'],
  ['绳 BO 拉力 F₂',fmt(F2,'N'),'由 F₂=F₁sinθ=Gtanθ 求得。'],
  ['水平合力 ΣFx',fmt(zx,'N'),'向右的 F₂ 与向左的 F₁sinθ 正好抵消。'],
  ['竖直合力 ΣFy',fmt(zy,'N'),'向上的 F₁cosθ 与向下的 G 正好抵消。']];
 $('readout').innerHTML=cards.map(([a,b,c])=>`<div class="metric" data-tip="${esc(c)}"><div class="k">${a}</div><div class="v">${b}</div></div>`).join('');
}

function initExplorer(){
 $('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;xmode=b.dataset.mode;[...$('modes').children].forEach(x=>x.classList.toggle('on',x===b));renderExplorer()};
 ['inTheta','inG'].forEach(id=>$(id).addEventListener('input',renderExplorer));
 renderExplorer();
}
