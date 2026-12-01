/* 实验台：单个圆周运动 + 教材式传动比较 */
let xpMode='single',xpT=0,xpLastTs=null,xpPlaying=true,xpPair='ab';
const XGREEN='#059669',XBLUE='#0284c7',XAMBER='#d97706',XPURPLE='#7c3aed',XORANGE='#ea580c',XGRAY='#64748b';

function xpArrow(x1,y1,x2,y2,color,label,tip,lx=14,ly=0){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+4.5*px} ${by+4.5*py} L${bx-4.5*px} ${by-4.5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm'):''}</g>`;
}
function xpPolar(cx,cy,r,a){return[cx+r*Math.cos(a),cy+r*Math.sin(a)]}
function xpTangent(a,dir=1){return[-Math.sin(a)*dir,Math.cos(a)*dir]}
function xpCircleLine(cx,cy,r,color='#64748b',dash=false){return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="2.2"${dash?' stroke-dasharray="6 5"':''}/>`}
function xpSector(cx,cy,r,a0,a1,fill=XORANGE){
 const[x0,y0]=xpPolar(cx,cy,r,a0),[x1,y1]=xpPolar(cx,cy,r,a1),large=Math.abs(a1-a0)>Math.PI?1:0;
 return `<path d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z" fill="${fill}" opacity=".24" data-tip="橙色扇形表示半径扫过的角。"/>`;
}
function xpWheel(cx,cy,r,rot,color=XGRAY){
 let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(100,116,139,.28)" stroke="${color}" stroke-width="3"/>`;
 for(let k=0;k<6;k++){const a=rot+k*Math.PI/3,[x,y]=xpPolar(cx,cy,r*.82,a);s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>`}
 s+=`<circle cx="${cx}" cy="${cy}" r="${Math.max(5,r*.12)}" fill="var(--surface)" stroke="${color}" stroke-width="1.4"/>`;
 return s;
}
function xpPoint(x,y,fill,label,tip,selected=false){
 return `<g data-tip="${esc(tip)}">${selected?`<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="var(--energy)" stroke-width="2.6"/>`:''}<circle cx="${x}" cy="${y}" r="8" fill="${fill}"/>${label?xText(x+20,y-12,label,'tm'):''}</g>`;
}
function xpMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function xpSetOutputs(){
 if($('inRad')){$('orad').textContent=fmt(+$('inRad').value,'m');$('oomega').textContent=fmt(+$('inOmega').value,'rad/s')}
 if($('inDriveW'))$('odw').textContent=fmt(+$('inDriveW').value,'rad/s');
}

function xpRenderSingle(){
 const r=+$('inRad').value,w=+$('inOmega').value;
 xpSetOutputs();
 const cx=230,cy=170,scale=42,rp=r*scale;
 const a=-Math.PI/2+xpT*w*.55;
 const[x,y]=xpPolar(cx,cy,rp,a),[tx,ty]=xpTangent(a,1);
 const v=w*r,T=2*Math.PI/w,n=1/T;
 const alen=28+32*Math.min(1,v/9);
 let g='';
 g+=xText(340,18,'单个物体的匀速圆周运动','th');
 g+=xpCircleLine(cx,cy,rp,XGRAY,true);
 const a0=-Math.PI/2,a1=-Math.PI/2+((a+Math.PI/2)%(Math.PI*2));
 if(a1>a0+.03)g+=xpSector(cx,cy,Math.min(58,rp*.55),a0,a1);
 g+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${XBLUE}" stroke-width="3" data-tip="蓝色线段表示半径 r。"/>`;
 g+=`<circle cx="${cx}" cy="${cy}" r="5" fill="${XBLUE}"/>${xText(cx,cy+22,'O','ts')}`;
 g+=xpPoint(x,y,XAMBER,'P','做匀速圆周运动的物体 P。');
 g+=xpArrow(x,y,x+tx*alen,y+ty*alen,XGREEN,'v','线速度 v 从运动点 P 出发，沿该点切线；箭头长度只表示相对大小。',16,-6);
 g+=xText(cx-rp-8,cy,'圆形轨迹','ts','end');
 const panelX=505;
 g+=`<rect x="385" y="54" width="250" height="220" rx="13" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(panelX,82,'边看边算','th');
 g+=xText(panelX,122,`v = ωr = ${xf(w)}×${xf(r)}`,'tm');
 g+=xText(panelX,153,`v = ${xf(v)} m/s`,'th');
 g+=xText(panelX,194,`T = 2π/ω = ${xf(T)} s`,'tm');
 g+=xText(panelX,225,`n = 1/T = ${xf(n)} r/s`,'tm');
 g+=xText(panelX,256,'ω 不变时：r 加倍，v 也加倍','ts');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  xpMetric('线速度 v',fmt(v,'m/s'),'v=ωr。半径或角速度增大，线速度都增大。'),
  xpMetric('周期 T',fmt(T,'s'),'运动一周所用的时间。角速度越大，周期越短。'),
  xpMetric('转速 n',fmt(n,'r/s'),'转动圈数与所用时间之比；匀速时 n=1/T。'),
  xpMetric('画面角速度比例','一致','动画角速度与实际角速度按同一比例换算，调大 ω 会看到转得更快。')
 ].join('');
}

/* 闭合皮带路径：两段外公切线 + 两轮上的绕轮弧段。 */
function xpBeltPath(x1,y1,r1,x2,y2,r2){
 const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,nx=(r1-r2)/d,ny=Math.sqrt(Math.max(0,1-nx*nx));
 const nu=[nx,-ny],nl=[nx,ny];
 const p1u=[x1+r1*nu[0],y1+r1*nu[1]],p2u=[x2+r2*nu[0],y2+r2*nu[1]];
 const p1l=[x1+r1*nl[0],y1+r1*nl[1]],p2l=[x2+r2*nl[0],y2+r2*nl[1]];
 const au=Math.atan2(nu[1],nu[0]),al=Math.atan2(nl[1],nl[0]),tau=Math.PI*2;
 const sd=(al-au+tau)%tau,bd=(au-al+tau)%tau;
 return `M${p1u[0]} ${p1u[1]} L${p2u[0]} ${p2u[1]} A${r2} ${r2} 0 ${sd>Math.PI?1:0} 1 ${p2l[0]} ${p2l[1]} L${p1l[0]} ${p1l[1]} A${r1} ${r1} 0 ${bd>Math.PI?1:0} 1 ${p1u[0]} ${p1u[1]} Z`;
}
function xpRenderDrive(){
 const wb=+$('inDriveW').value;
 xpSetOutputs();
 const R=2,r=1,scale=42,rp=R*scale,rq=r*scale;
 const x1=205,x2=500,cy=164;
 const th=xpT*wb*.55;
 const aa=-Math.PI/2+th,ac=aa,ab=-Math.PI/2+th*R/r;
 const[xa,ya]=xpPolar(x1,cy,rp,aa),[xc,yc]=xpPolar(x1,cy,rp/2,ac),[xb,yb]=xpPolar(x2,cy,rq,ab);
 const beltD=xpBeltPath(x1,cy,rp,x2,cy,rq);
 const va=wb*R,vb=va,vc=wb*(R/2),ws=va/r;
 const la=62,lb=62,lc=31;
 const[atx,aty]=xpTangent(aa,1),[btx,bty]=xpTangent(ab,1),[ctx,cty]=xpTangent(ac,1);
 const sel=id=>xpPair===id;
 let g='';
 g+=xText(340,18,'皮带传动：大轮半径 2 m，小轮半径 1 m','th');
 g+=xpWheel(x1,cy,rp,th,XGRAY)+xpWheel(x2,cy,rq,th*R/r,XGRAY);
 g+=`<path d="${beltD}" fill="none" stroke="${XPURPLE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" data-tip="紫色闭合回路表示绷紧的皮带：直线段是外公切线，弧段绕在轮缘上；皮带不可伸长且不打滑。"/>`;
 g+=`<line x1="${x1}" y1="${cy}" x2="${xa}" y2="${ya}" stroke="${XBLUE}" stroke-width="3" data-tip="A 的半径是 2 m。"/>`;
 g+=`<line x1="${x1}" y1="${cy}" x2="${xc}" y2="${yc}" stroke="${XBLUE}" stroke-width="2.4" data-tip="C 在大轮半径中点，半径是 1 m。"/>`;
 g+=`<line x1="${x2}" y1="${cy}" x2="${xb}" y2="${yb}" stroke="${XBLUE}" stroke-width="2.4" data-tip="B 的半径是 1 m。"/>`;
 g+=xpPoint(xa,ya,XAMBER,'A','A：大轮边缘，r=2 m。',sel('ab')||sel('ac'));
 g+=xpPoint(xb,yb,'#0891b2','B','B：小轮边缘，r=1 m。',sel('ab')||sel('bc'));
 g+=xpPoint(xc,yc,XPURPLE,'C','C：大轮半径中点，r=1 m。',sel('ac')||sel('bc'));
 g+=xpArrow(xa,ya,xa+atx*la,ya+aty*la,XGREEN,'vA','A 的线速度。',16,-6);
 g+=xpArrow(xb,yb,xb+btx*lb,yb+bty*lb,XGREEN,'vB','B 的线速度。皮带不打滑，所以 vB=vA。',16,-6);
 g+=xpArrow(xc,yc,xc+ctx*lc,yc+cty*lc,XGREEN,'vC','C 与 A 同轮，角速度相同，半径一半，所以 vC=vA/2。',16,-6);
 g+=xText(88,cy,'大轮','ts')+xText(592,cy,'小轮','ts');
 const pairText={
  ab:['A—B：v 相等','v 相同 → ω 跟 r 成反比；小轮角速度是大轮的 2 倍。'],
  ac:['A—C：ω 相等','ω 相同 → v 跟 r 成正比；C 的半径一半，vC=vA/2。'],
  bc:['B—C：r 相等','r 相同 → v 跟 ω 成正比；B 的角速度更大，线速度也更大。']
 }[xpPair];
 g+=`<rect x="72" y="272" width="536" height="36" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 g+=xText(340,290,`${pairText[0]} · ${pairText[1]}`,'tm');
 $('xscene').innerHTML=g;
 $('readout').innerHTML=[
  xpMetric('A：r=2 m',`${fmt(va,'m/s')} · ω=${fmt(wb,'rad/s')}`,'大轮边缘点。'),
  xpMetric('B：r=1 m',`${fmt(vb,'m/s')} · ω=${fmt(ws,'rad/s')}`,'皮带不打滑：vB=vA；由 ω=v/r，小轮角速度是大轮的 2 倍。'),
  xpMetric('C：r=1 m',`${fmt(vc,'m/s')} · ω=${fmt(wb,'rad/s')}`,'C 与 A 同轮，角速度相同；半径是 A 的一半。'),
  xpMetric('当前比较',pairText[0],pairText[1])
 ].join('');
}

function xpRender(){if(xpMode==='single')xpRenderSingle();else xpRenderDrive()}
function xpSetPlaying(p){xpPlaying=p;['xplay','xplay2'].forEach(id=>{const el=$(id);if(el){el.textContent=p?'❚❚ 暂停':'▶ 继续';el.classList.toggle('on',p)}})}
function xpReset(){xpT=0;xpRender()}

function initExplorer(){
 $('xmodes').onclick=e=>{const b=e.target.closest('[data-xmode]');if(!b)return;xpMode=b.dataset.xmode;[...$('xmodes').children].forEach(x=>x.classList.toggle('on',x===b));$('xp-single').hidden=xpMode!=='single';$('xp-drive').hidden=xpMode!=='drive';xpRender()};
 $('pairpick').onclick=e=>{const b=e.target.closest('[data-pair]');if(!b)return;xpPair=b.dataset.pair;[...$('pairpick').children].forEach(x=>x.classList.toggle('on',x===b));xpRender()};
 ['inRad','inOmega','inDriveW'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',xpRender)});
 ['xplay','xplay2'].forEach(id=>{const el=$(id);if(el)el.onclick=()=>xpSetPlaying(!xpPlaying)});
 ['xreset','xreset2'].forEach(id=>{const el=$(id);if(el)el.onclick=xpReset});
 xpRender();
 const loop=ts=>{if(xpLastTs==null)xpLastTs=ts;const dt=Math.min(.05,(ts-xpLastTs)/1000);xpLastTs=ts;if(xpPlaying&&!document.hidden)xpT+=dt;xpRender();requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
