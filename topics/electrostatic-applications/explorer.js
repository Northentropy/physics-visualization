/* 实验台：静电屏蔽、空腔电场与尖端电荷分布。 */
let xaShield='solid';
const XA_RED='#dc2626',XA_BLUE='#2563eb',XA_FIELD='#0891b2',XA_GRAY='#64748b',XA_AMBER='#d97706';
function xaArrow(x1,y1,x2,y2,color,tip,width=2.5){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<3)return'';
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-9*ux,by=y2-9*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/></g>`;
}
function xaSign(x,y,sign,tip,size=14){
 return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="700" fill="${sign==='+'?XA_RED:XA_BLUE}" data-tip="${esc(tip)}">${sign}</text>`;
}
function xaBall(x,y,r,sign,label,tip){
 const fill=sign==='+'?XA_RED:XA_BLUE;
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${r*1.75}" fill="${fill}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.2"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="white">${sign}</text>${xText(x,y+r+18,label,'ts')}</g>`;
}
function xaScope(x,y,a,label,tip){
 const L=38,rad=a*Math.PI/180,y0=y+34;
 const lx=x-Math.sin(rad)*L,ly=y0+Math.cos(rad)*L,rx=x+Math.sin(rad)*L,ry=y0+Math.cos(rad)*L;
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="11" fill="#94a3b8" stroke="var(--border-strong)"/><line x1="${x}" y1="${y+11}" x2="${x}" y2="${y0}" stroke="#64748b" stroke-width="3.5" stroke-linecap="round"/><line x1="${x}" y1="${y0}" x2="${lx}" y2="${ly}" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/><line x1="${x}" y1="${y0}" x2="${rx}" y2="${ry}" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>${xText(x,y+88,label,'ts')}</g>`;
}
function xaOuterPath(cx,cy,w,h,tip){
 const left=cx-w/2,right=cx+w/2+78*tip,top=cy-h/2,bottom=cy+h/2;
 return `M${left} ${cy} C${left} ${cy-h*.53} ${cx-w*.24} ${top} ${cx} ${top} C${cx+w*.25} ${top} ${cx+w*.43} ${cy-h*.28} ${right} ${cy} C${cx+w*.43} ${cy+h*.28} ${cx+w*.25} ${bottom} ${cx} ${bottom} C${cx-w*.24} ${bottom} ${left} ${cy+h*.53} ${left} ${cy} Z`;
}
function xaInnerPath(cx,cy,w,h,tip){
 const ww=w*.68,hh=h*.68,left=cx-ww/2,right=cx+ww/2+22*tip,top=cy-hh/2,bottom=cy+hh/2;
 return `M${left} ${cy} C${left} ${cy-hh*.55} ${cx-ww*.24} ${top} ${cx} ${top} C${cx+ww*.28} ${top} ${right-8} ${cy-hh*.25} ${right} ${cy} C${right-8} ${cy+hh*.25} ${cx+ww*.28} ${bottom} ${cx} ${bottom} C${cx-ww*.24} ${bottom} ${left} ${cy+hh*.55} ${left} ${cy} Z`;
}
function xaCubic(p0,p1,p2,p3,t){
 const a=(1-t)**3,b=3*(1-t)**2*t,c=3*(1-t)*t*t,d=t**3;
 return [a*p0[0]+b*p1[0]+c*p2[0]+d*p3[0],a*p0[1]+b*p1[1]+c*p2[1]+d*p3[1]];
}
function xaBoundaryPoint(p0,p1,p2,p3,y){
 let best=p0,err=1e9;
 for(let j=0;j<=160;j++){
  const p=xaCubic(p0,p1,p2,p3,j/160),e=Math.abs(p[1]-y);
  if(e<err){err=e;best=p}
 }
 return best;
}
function xaLeftSurface(cx,cy,w,h,dy){
 const left=cx-w/2,top=cy-h/2,bottom=cy+h/2,up=dy<0?-1:1;
 return xaBoundaryPoint([left,cy],[left,cy+up*h*.53],[cx-w*.24,up<0?top:bottom],[cx,up<0?top:bottom],cy+dy);
}
function xaRightSurface(cx,cy,w,h,tip,dy){
 const right=cx+w/2+78*tip,top=cy-h/2,bottom=cy+h/2,up=dy<0?-1:1;
 return xaBoundaryPoint([right,cy],[cx+w*.43,cy+up*h*.28],[cx+w*.25,up<0?top:bottom],[cx,up<0?top:bottom],cy+dy);
}
function xaShell(cx,cy,w,h,tip,mesh){
 const outer=xaOuterPath(cx,cy,w,h,tip),inner=xaInnerPath(cx,cy,w,h,tip);
 if(!mesh)return `<g data-tip="连续金属壳。达到静电平衡且腔内无带电体时，净电荷只分布在导体外表面，空腔内电场为 0。"><path d="${outer}" fill="rgba(148,163,184,.30)" stroke="#64748b" stroke-width="3"/><path d="${inner}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/></g>`;
 return `<g data-tip="金属网罩。教材把金属网屏蔽作为理想化结论；真实屏蔽效果还与网孔尺寸、频率和结构有关。这里用断续线表示带孔的网罩边界。"><path d="${outer}" fill="rgba(148,163,184,.05)" stroke="#64748b" stroke-width="3" stroke-dasharray="8 7"/><path d="${inner}" fill="none" stroke="var(--border-strong)" stroke-width="1" opacity=".45"/></g>`;
}
function xaFieldLines(q,shield,cx,cy,w,h,tip){
 const sx=76,sy=184,n=3+Math.round(q*.8);
 let g='';
 for(let i=0;i<n;i++){
  const f=n===1?0:i/(n-1),ang=(-34+68*f)*Math.PI/180;
  const x1=sx+30*Math.cos(ang),y1=sy+30*Math.sin(ang);
  if(shield==='none'){
   const x2=640,y2=sy+Math.sin(ang)*250;
   const mx=350,my=sy+Math.sin(ang)*130;
   const pts=[];
   for(let k=0;k<=18;k++){const t=k/18,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t;pts.push([a*x1+b*mx+c*x2,a*y1+b*my+c*y2])}
   g+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${XA_FIELD}" stroke-width="2.4" opacity=".82" data-tip="没有金属罩时，外部电场进入验电器所在区域。"/>`;
   const a=pts[11],b=pts[12],aa=Math.atan2(b[1]-a[1],b[0]-a[0]),ux=Math.cos(aa),uy=Math.sin(aa),px=-uy,py=ux,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
   g+=`<path d="M${x} ${y} L${x-7*ux+4*px} ${y-7*uy+4*py} L${x-7*ux-4*px} ${y-7*uy-4*py} Z" fill="${XA_FIELD}"/>`;
  }else{
   const endY=cy+(y1-sy)*.48;
   if(Math.abs(endY-cy)<h*.48){
    const p=xaLeftSurface(cx,cy,w,h,endY-cy),endX=p[0]-1;
    g+=xaArrow(x1,y1,endX,endY,XA_FIELD,'外部电场线在金属壳外表面的感应负电荷处终止，箭头端点停在表面外侧。',2.4);
   }else{
    const x2=cx-w/2-8;
    g+=xaArrow(x1,y1,x2,endY,XA_FIELD,'外部电场到达导体外表面附近。',2.2);
   }
   const stY=cy+(endY-cy)*.82,rp=xaRightSurface(cx,cy,w,h,tip,stY-cy),stX=rp[0]+2;
   const outX=640,outY=cy+(endY-cy)*1.35;
   g+=xaArrow(stX,stY,outX,outY,XA_FIELD,'电场线从金属壳外表面感应正电荷处发出；空腔内部没有电场线。',2.2);
  }
 }
 return g;
}
function xaChargesOnShell(cx,cy,w,h,tip,q){
 let g='';
 const qs=11.5+q*.8;
 const negYs=[-52,-26,0,26,52];
 negYs.forEach(dy=>{
  const p=xaLeftSurface(cx,cy,w,h,dy);
  g+=xaSign(p[0]-9,cy+dy,'−','外部带正电球吸引自由电子，使靠近带电球的一侧显负电。符号总数固定，带电球强度用符号大小表示。',qs);
 });
 const spread=42-20*tip,posYs=[-spread,-spread/2,0,spread/2,spread];
 posYs.forEach(dy=>{
  const p=xaRightSurface(cx,cy,w,h,tip,dy);
  g+=xaSign(p[0]+9,cy+dy,'+','远端缺少电子而显正电。正负符号总数始终相等；尖端程度越大，正电荷符号越向尖端聚集，用来表示面密度更大。',qs);
 });
 return g;
}
function xaDischarge(cx,cy,w,tipX,tip,q){
 const score=q*(.25+tip*tip);
 if(tip<.45||score<2.2)return'';
 let g=`<g data-tip="尖端附近电场增强，空气更容易电离；异种电荷被吸向尖端并发生中和。这里只画代表粒子。">`;
 for(let i=0;i<3;i++){
  const sy=cy-34+i*32,sx=tipX+82+i*8,path=`M${sx} ${sy} Q${tipX+35} ${cy+(sy-cy)*.25} ${tipX+4} ${cy}`;
  g+=`<circle r="5" fill="${XA_BLUE}" opacity=".9"><animateMotion dur="${(1.5+i*.35).toFixed(2)}s" begin="${(-i*.45).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></circle>`;
 }
 g+='</g>';
 return g;
}
function renderXA(){
 const q=+$('inQ').value,tip=+$('inTip').value;
 $('inTip').disabled=xaShield==='none';
 $('oQ').textContent=xf(q)+'×';$('oTip').textContent=tip.toFixed(2);
 const cx=405,cy=210,w=230,h=150,tipX=cx+w/2+78*tip;
 let g='';
 g+=`<rect x="15" y="15" width="650" height="390" rx="14" fill="var(--surface1)" opacity=".42"/>`;
 g+=xText(340,36,xaShield==='none'?'外部带电球 + 无屏蔽的验电器区域':'外部带电球 + 金属罩内的验电器','th','middle','电场线的疏密只表示相对趋势，不按精确平方反比绘制。');
 g+=xaFieldLines(q,xaShield,cx,cy,w,h,tip);
 g+=xaBall(76,184,25,'+',`带电球 ${xf(q)}×`,'外部带正电金属球。它产生外电场，但不接触实验装置。');
 if(xaShield!=='none'){
  g+=xaShell(cx,cy,w,h,tip,xaShield==='mesh');
  g+=xaChargesOnShell(cx,cy,w,h,tip,q);
  g+=xText(cx-45,cy+28,'空腔 E = 0','th','middle','连续金属壳或金属网罩达到静电屏蔽、且腔内无带电体时，空腔内电场强度为 0。');
  g+=xText(cx-52,cy-29,'验电器','ts','middle','放在空腔里的验电器。');
 }else{
  g+=xText(cx,cy+95,'这里有电场','th','middle','没有金属罩时，外部电场进入验电器所在区域。');
 }
 const open=xaShield==='none'?Math.min(31,13+q*3.2):0;
 g+=xaScope(cx,cy-42,open,xaShield==='none'?'验电器':'',xaShield==='none'?'外部电场使验电器中电荷重新分布，箔片张开。':'屏蔽后空腔内电场为 0，箔片保持闭合。');
 if(xaShield!=='none')g+=xaDischarge(cx,cy,w,tipX,tip,q);
 g+=xText(76,275,'正电荷源','ts','middle','带电球带正电。');
 g+=xText(340,394,xaShield==='none'?'无屏蔽：箔片张开':'静电屏蔽：净电荷只在导体外表面，箔片闭合','tm','middle','注意导体内并非没有带电粒子，而是内部合电场为 0、没有净剩电荷。');
 $('xscene').innerHTML=g;
 const riskScore=q*(.25+tip*tip);
 const risk=riskScore<2.1?'较低':riskScore<3.7?'中等':'较高';
 const rows=[
  [xaShield==='none'?'验电器处电场':'空腔电场',xaShield==='none'?'有':'0','达到静电平衡并被屏蔽、且腔内无带电体时，空腔内电场强度处处为 0；无罩时外部电场可进入验电器所在区域。'],
  ['验电器箔片',xaShield==='none'?'张开':'闭合','箔片张开说明外电场影响了验电器；闭合说明金属壳或金属网起到屏蔽作用。'],
  ['净电荷位置',xaShield==='none'?'无导体壳':'只在导体外表面','静电平衡时导体内部没有净剩电荷；带空腔导体静电平衡时内表面没有净电荷。'],
  ['尖端电离趋势',risk,'由带电球强度和尖端程度共同决定的定性指示；不是教材给出的定量公式。']
 ];
 $('readout').innerHTML=rows.map(([k,v,t])=>`<div class="metric" data-tip="${esc(t)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function initExplorer(){
 $('shieldpick').onclick=e=>{const b=e.target.closest('[data-sh]');if(!b)return;xaShield=b.dataset.sh;[...$('shieldpick').children].forEach(x=>x.classList.toggle('on',x===b));renderXA()};
 ['inQ','inTip'].forEach(id=>$(id).addEventListener('input',renderXA));
 renderXA();
}
