/* 原子核实验台：核素图（质子/中子计数）与三种射线磁偏转。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 let mode='nuclide',rafId=0;
 const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',BLUE='#2563eb',CYAN='#0891b2',PURPLE='#7c3aed',GREEN='#059669',GRAY='#64748b',DARK='#1f2937';
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹').replace(/\./g,'·');
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function arrow(x1,y1,x2,y2,color,width=3,dash=false,tip=''){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8)}</g>`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 /* 核子示意图：红点质子、蓝点中子，sunflower 螺旋布点，超出上限只画部分 */
 function nucleus(cx,cy,Z,N,opts={}){
  const maxShow=opts.maxShow||46,R=opts.R||92,r=opts.r||10.5;
  const total=Z+N,showN=Math.min(total,maxShow);
  const showP=Math.min(Z,Math.max(1,Math.round(showN*Z/Math.max(1,total))));
  const showM=Math.min(N,showN-showP);
  const golden=2.39996,pts=[];
  for(let i=0;i<showN;i++){
   const frac=(i+.5)/showN,rad=R*Math.sqrt(frac),ang=i*golden;
   pts.push([cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)]);
  }
  let s=`<circle cx="${cx}" cy="${cy}" r="${R+15}" fill="${GRAY}" opacity=".08"/>`;
  for(let i=0;i<showN;i++){
   const isP=i<showP,col=isP?RED:BLUE;
   s+=`<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="${r}" fill="${col}" stroke="var(--surface)" stroke-width="1.1" data-tip="${esc(isP?'质子 p：带正电，是核子。':'中子 n：不带电，是核子。')}"/>`;
   if(total<=30)s+=`<text class="tiny" x="${pts[i][0].toFixed(1)}" y="${pts[i][1].toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="var(--surface)">${isP?'p':'n'}</text>`;
  }
  if(total>showN)s+=txt(cx,cy+R+30,`图中只画出 ${showN} 个核子作示意（实际共 ${total} 个）`,'tiny','middle');
  return s;
 }
 function notation(A,Z,X){
  return sup(A)+sub(Z)+esc(X);
 }
 function sub(n){return String(n).replace(/0/g,'₀').replace(/1/g,'₁').replace(/2/g,'₂').replace(/3/g,'₃').replace(/4/g,'₄').replace(/5/g,'₅').replace(/6/g,'₆').replace(/7/g,'₇').replace(/8/g,'₈').replace(/9/g,'₉')}
 /* ---- 核素图 ---- */
 const ELEM_DEFAULTS={1:2,2:4,6:12,7:14,8:16,14:28,19:39,50:118,86:222,92:238};
 function elemInfo(){
  const parts=($('ncElem')?.value||'92:U:铀').split(':');
  return{Z:+parts[0],sym:parts[1],name:parts[2]};
 }
 function drawNuclide(){
  const {Z,sym,name}=elemInfo(),A=clampN(Math.round(val('ncA')),Z,999);
  const N=A-Z;
  const cx=340,cy=205;
  let s=txt(340,26,'原子核 = 质子 + 中子；红点 p 带正电，蓝点 n 不带电','th','middle','核子在核内的排布只是示意。');
  s+=nucleus(cx,cy,Z,N,{R:Z>60?96:84,maxShow:46});
  s+=`<text class="th" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="30" fill="none" stroke="var(--border-strong)" stroke-width=".6">${notation(A,Z,sym)}</text>`;
  s+=txt(110,320,'元素：'+name+'（'+sym+'）','ts','start','由质子数 Z 决定。');
  s+=txt(110,344,'电荷数 Z = '+Z+'（质子数 = 原子序数）','ts','start','中子不带电，不贡献电荷。');
  s+=txt(110,368,'质量数 A = '+A+' = Z + N','ts','start','质量数是核子数，不是核的质量。');
  s+=txt(110,392,'中子数 N = A − Z = '+N,'th','start','');
  s+=txt(110,418,'核表示记：'+sup(A)+sub(Z)+sym+'（左上 A，左下 Z）','tm','start','同位素：Z 同、N 不同，化学性质相同。');
  /* 图例 */
  s+=`<circle cx="500" cy="330" r="9" fill="${RED}"/>`+txt(516,330,'质子 p（带正电）','ts','start','');
  s+=`<circle cx="500" cy="356" r="9" fill="${BLUE}"/>`+txt(516,356,'中子 n（不带电）','ts','start','');
  scene.innerHTML=s;
  const isoNote=N>0?'与同种元素其他中子数不同的核互为同位素':'这是只有一个质子的核（氢核=质子）';
  readout.innerHTML=metric('核素',sup(A)+sub(Z)+sym+'（'+name+'）')+metric('电荷数 Z（质子数）',Z)+metric('质量数 A（核子数）',A)+metric('中子数 N = A − Z',N)+metric('核子总数',A)+metric('同位素说明',isoNote);
 }
 /* ---- 射线偏转 ---- */
 let rayT=0;
 function rayCurve(x1,y1,x2,y2,xe,ye,cxp,cyp,color,phase,dots){
  /* phase 0..1：可见进度；dots：沿曲线撒落点数 */
  const ex=x1+(xe-x1)*Math.min(1,phase*1.15), ey=y1+(ye-y1)*Math.pow(Math.max(0,(phase-.3)/.7),.8);
  const d=`M${x1} ${y1} L${x2} ${y2} Q${cxp} ${cyp} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  let s=`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`;
  if(dots>0&&phase>.15){
   for(let i=0;i<dots;i++){
    const f=.15+.8*((i*0.618+phase*0.7)%1);
    /* 在二次贝塞尔上取点 */
    const qx=(1-f)*(1-f)*x2+2*(1-f)*f*cxp+f*f*ex;
    const qy=(1-f)*(1-f)*y2+2*(1-f)*f*cyp+f*f*ey;
    s+=`<circle cx="${qx.toFixed(1)}" cy="${qy.toFixed(1)}" r="4" fill="${color}" stroke="var(--border-strong)"/>`;
   }
  }
  return s;
 }
 function drawRays(t){
  const which=$('ncRay')?.value||'all';
  const ph=t%1.2; /* 粒子往返演示用的相位，避免越过终点 */
  const show={a:which==='all'||which==='a',b:which==='all'||which==='b',g:which==='all'||which==='g'};
  const x0=90,yG=215,yB=250,xField=240;
  let s=txt(340,24,'射线在磁场中分三束：带电的偏转（方向相反），不带电的直行','th','middle','B 方向垂直纸面向里（⊗）；偏转方向只表电荷符号相反，不做定量。');
  /* 磁场区域 */
  s+=`<rect x="${xField}" y="80" width="330" height="290" rx="10" fill="${BLUE}" opacity=".06" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="6 5" data-tip="${esc('磁场区域：B⊗ 向里。带电粒子受洛伦兹力偏转，γ 射线不带电所以不偏转。')}"/>`;
  s+=txt(405,66,'磁场 B（⊗）','th','middle','');
  /* γ 直线 */
  if(show.g){
   s+=line(x0,yG,600,yG,GRAY,3,false,.95,'γ 射线：电磁波，不带电，不偏转。');
   for(let i=0;i<6;i++){const f=((t*.5+i*.17)%1);s+=`<circle cx="${(x0+f*510).toFixed(0)}" cy="${yG}" r="4" fill="${GRAY}"/>`}
   s+=txt(610,yG,'γ','th','start','不带电');
  }
  /* α：大半径向上弯（正电） */
  if(show.a){
   s+=rayCurve(x0,yB-26,xField,yB-26,470,110,370,60,ORANGE,ph,5);
   s+=txt(478,96,'α','th','start','α：带正电、质量大 → 缓弯（半径大）');
   s+=txt(478,116,'电离强、穿透弱','ts','start','一张纸即可挡住');
  }
  /* β：小半径向下急弯（负电） */
  if(show.b){
   s+=rayCurve(x0,yB+26,xField,yB+26,560,390,420,340,RED,ph,5);
   s+=txt(568,402,'β','th','start','β：带负电（电子）→ 急弯且方向与 α 相反');
   s+=txt(568,422,'穿几毫米铝板','ts','start','电离较弱、穿透较强');
  }
  /* 入射端标记 */
  s+=line(50,yG,90,yG,GRAY,3)+line(50,yB-26,90,yB-26,ORANGE,3)+line(50,yB+26,90,yB+26,RED,3);
  s+=txt(52,206,'射线源','ts','start','放射源小孔出射的细束。');
  /* 性质卡 */
  if(which!=='all'){
   const info={a:['α 射线','氦原子核流','带正电（+2e）','质量≈4 倍氢原子','电离最强、穿透最弱'],b:['β 射线','高速电子流','带负电（−e）','速度可近光速','电离较弱、穿透较强'],g:['γ 射线','电磁波（光子）','不带电','波长 < 10⁻¹⁰ m','电离最弱、穿透最强']}[which];
   if(info)s+=`<rect x="70" y="300" width="190" height="118" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`+
    txt(165,318,info[0],'th','middle')+info.slice(1).map((r,i)=>txt(165,340+i*20,r,'tm','middle')).join('');
  }else{
   s+=txt(340,392,'三种射线：电离能力 α > β > γ，穿透能力 α < β < γ','th','middle','记忆口诀：电离强的穿透弱。');
  }
  scene.innerHTML=s;
  const names={a:'α 射线',b:'β 射线',g:'γ 射线',all:'三种射线'};
  readout.innerHTML=metric('观察对象',names[which])+metric('在磁场中','带电粒子偏转、不带电直行')+metric('偏转方向','正负电荷相反（仅示意）')+metric('γ 射线本质','电磁波，不是粒子流')+metric('与 X 射线比较','γ 射线更像 X 射线（都是短波长电磁波）');
 }
 function startRayAnim(){stopRayAnim();const loop=()=>{rayT+=0.016;drawRays(rayT);rafId=requestAnimationFrame(loop)};rafId=requestAnimationFrame(loop)}
 function stopRayAnim(){if(rafId){cancelAnimationFrame(rafId);rafId=0}}
 function update(){
  const ep=($('ncElem')?.value||'').split(':');
  if(ep.length===3&&$('ncOElem'))$('ncOElem').textContent=ep[2]+' '+ep[1];
  $('ncNuclideControls').style.display=mode==='nuclide'?'grid':'none';
  $('ncRayControls').style.display=mode==='rays'?'grid':'none';
  $('ncOA').textContent=Math.round(val('ncA'));
  $('ncOAnim').textContent=$('ncAnim')?.checked?'动画中':'已暂停';
  $('ncORay').textContent=($('ncRay')?.value||'all')==='all'?'全部三种':($('ncRay')?.value==='a'?'α 射线':$('ncRay')?.value==='b'?'β 射线':'γ 射线');
  stopRayAnim();
  if(mode==='nuclide')drawNuclide();else if($('ncAnim')?.checked)startRayAnim();else drawRays(0);
 }
 /* 元素切换时同步滑块范围与默认质量数 */
 $('ncElem')?.addEventListener('change',()=>{
  const {Z}=elemInfo(),max=Math.min(260,Z+(Z<30?30:160));
  const s=$('ncA');s.min=Z;s.max=max;
  const def=ELEM_DEFAULTS[Z]||Z+2;
  s.value=clampN(def,Z,max);
  update();
 });
 document.querySelectorAll('[data-ncmode]').forEach(b=>b.onclick=()=>{mode=b.dataset.ncmode;document.querySelectorAll('[data-ncmode]').forEach(q=>q.classList.toggle('on',q===b));update()});
 document.querySelectorAll('.explorer input,.explorer select').forEach(el=>{if(el.id!=='ncElem')el.addEventListener('input',update)});
 update();
}
