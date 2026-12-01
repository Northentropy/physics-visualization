/* 分子动理论实验台：布朗运动模拟 + 分子间作用力 + 油膜法估算。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('mtPanel');
const st={mode:'brown',temp:20,size:1,dist:1,conc:1,drops:58,grid:250};
const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<3)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.4)*ux,by=y2-Math.min(10,len*.4)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xc(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function supNum(n){return String(n).replace('-','⁻').replace(/\d/g,ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch])}
function sci(v,d=3){if(!Number.isFinite(v))return'—';if(v===0)return'0';const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e);return m.toPrecision(d)+'×10'+supNum(e)}
function sig(v,d=3){return String(+v.toPrecision(d))}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function forceParts(x){const rep=Math.pow(x,-12),att=-Math.pow(x,-6);return{rep,att,net:rep+att}}
function forceState(x){const f=forceParts(x);return Math.abs(f.net)<1e-9?'平衡':f.net>0?'斥力':'引力'}

/* ---- 布朗运动模拟：折线/抖动轨迹是底线 ---- */
const brown={mol:[],px:340,py:205,vx:0,vy:0,trace:[],sampleTimes:[],sampleInterval:.4,nextSample:.4,time:0,last:0,kick:0,randIndex:1000};
function resetBrown(){
 brown.mol=[];for(let i=0;i<34;i++){const a=rnd(i)*Math.PI*2,sp=50+rnd(i+9)*45;brown.mol.push({x:75+rnd(i+2)*530,y:78+rnd(i+5)*260,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}
 brown.px=340;brown.py=205;
 const a0=rnd(500)*Math.PI*2,sp0=28+rnd(501)*18;
 brown.vx=Math.cos(a0)*sp0;brown.vy=Math.sin(a0)*sp0;
 brown.trace=[[brown.px,brown.py]];brown.sampleTimes=[0];brown.time=0;brown.nextSample=brown.sampleInterval;brown.randIndex=1000;brown.kick=0;brown.last=performance.now();
}
function stepBrown(now){
 const dt=Math.min(.05,(now-brown.last)/1000||.016);brown.last=now;brown.time+=dt;
 const tf=.45+st.temp/80,spScale=.75+st.temp/55;
 for(const m of brown.mol){
  m.x+=m.vx*spScale*dt;m.y+=m.vy*spScale*dt;
  if(m.x<62||m.x>618){m.vx*=-1;m.x=Math.max(62,Math.min(618,m.x))}
  if(m.y<70||m.y>338){m.vy*=-1;m.y=Math.max(70,Math.min(338,m.y))}
  const dx=brown.px-m.x,dy=brown.py-m.y,rr=18*st.size+8;
  if(dx*dx+dy*dy<rr*rr){
   const d=Math.max(1,Math.hypot(dx,dy)),imp=(42+80*tf)/(st.size*st.size);
   brown.vx+=dx/d*imp*.12;brown.vy+=dy/d*imp*.12;
   m.vx*=-1;m.vy*=-1;
  }
 }
 brown.kick-=dt;
 if(brown.kick<=0){
  brown.kick=.12+rnd(brown.randIndex++)*.16;
  const a=rnd(brown.randIndex++)*Math.PI*2,imp=(58+105*tf)/(st.size*st.size);
  brown.vx+=Math.cos(a)*imp;brown.vy+=Math.sin(a)*imp;
 }
 brown.vx*=Math.pow(.22,dt);brown.vy*=Math.pow(.22,dt);
 brown.px+=brown.vx*dt;brown.py+=brown.vy*dt;
 const r=15*st.size;
 if(brown.px<62+r){brown.px=62+r;brown.vx=Math.abs(brown.vx)}
 if(brown.px>618-r){brown.px=618-r;brown.vx=-Math.abs(brown.vx)}
 if(brown.py<70+r){brown.py=70+r;brown.vy=Math.abs(brown.vy)}
 if(brown.py>338-r){brown.py=338-r;brown.vy=-Math.abs(brown.vy)}
 while(brown.time>=brown.nextSample){
  brown.trace.push([brown.px,brown.py]);brown.sampleTimes.push(brown.nextSample);brown.nextSample+=brown.sampleInterval;
  if(brown.trace.length>40){brown.trace.shift();brown.sampleTimes.shift()}
 }
}
function brownSvg(){
 const r=15*st.size;
 let s=`<rect x="50" y="58" width="580" height="292" rx="18" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2"/>`;
 s+=xt(340,36,'显微镜下的布朗运动（趋势模拟）','th');
 s+=xt(340,407,'蓝色小点：液体分子　橙色大圆：悬浮微粒　橙色折线：采样位置连线','ts','middle','看见的是悬浮微粒，不是分子；折线不是真实连续轨迹。');
 for(const m of brown.mol)s+=xc(m.x,m.y,3.2,BLUE,'','小蓝点表示液体分子；数量和速度只作趋势示意。',.72);
 const pts=brown.trace;
 if(pts.length>1)s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" data-tip="${esc('采样位置依次连成的折线；不是微粒真实连续轨迹。')}"/>`;
 for(let i=0;i<pts.length;i++)s+=xc(pts[i][0],pts[i][1],3.4,ORANGE,'var(--surface)','每隔 0.4 s 记录的位置。',.82);
 s+=xc(brown.px,brown.py,r,ORANGE,'var(--surface)','悬浮微粒。布朗运动是这颗微粒的运动，不是分子的运动。');
 s+=xt(82,385,'温度 '+st.temp+' ℃','tm','start')+xt(618,385,'微粒 '+st.size.toFixed(1)+'×','tm','end');
 return s;
}
function renderBrownFrame(){scene.innerHTML=brownSvg()}
function brownLoop(now){if(st.mode==='brown'){stepBrown(now);renderBrownFrame()}else brown.last=now;requestAnimationFrame(brownLoop)}

/* ---- 分子间作用力 ---- */
function pairSvg(cx,cy,x){
 const sep=64+42*(x-.75)/(2.5-.75)*3,c1=cx-sep/2,c2=cx+sep/2,f=forceParts(x),net=f.net;
 let s=xc(c1,cy,17,BLUE,'var(--surface)','左分子。')+xc(c2,cy,17,RED,'var(--surface)','右分子。');
 if(net>1e-9){s+=xa(c1-3,cy,c1-55,cy,RED,3.4)+xa(c2+3,cy,c2+55,cy,RED,3.4)+xt(cx,cy-49,'合力表现为斥力','th')}
 else if(net<-1e-9){s+=xa(c1-3,cy,c1+42,cy,GREEN,3.4)+xa(c2+3,cy,c2-42,cy,GREEN,3.4)+xt(cx,cy-49,'合力表现为引力','th')}
 else s+=xt(cx,cy-49,'平衡位置：合力为 0','th');
 s+=xt(cx,cy+51,'绿色向内箭头：引力效果；红色向外箭头：斥力效果','tiny');
 return s;
}
function forceCurve(x0,y0,w,h,mark){
 const X=x=>x0+w*(x-.75)/(2.5-.75),Y=v=>y0+h/2-v*h*.43;
 let s=`<rect x="${x0-22}" y="${y0-28}" width="${w+50}" height="${h+60}" rx="10" fill="var(--surface1)" opacity=".5"/>`;
 s+=xl(x0,y0+h/2,x0,y0-10,GRAY,1.5)+xh(x0,y0-10,-Math.PI/2,GRAY,6)+xl(x0,y0+h/2,x0,y0+h+5,GRAY,1.5)+xl(x0,y0+h/2,x0+w+10,y0+h/2,GRAY,1.5)+xh(x0+w+10,y0+h/2,0,GRAY,6);
 const zeroY=y0+h/2;
 const fmax=forceParts(.75).net,vf=f=>f>=0?Math.log10(1+f)/Math.log10(1+fmax):-Math.min(1,Math.abs(f)/.25);
 const pts=[];for(let i=0;i<=140;i++){const x=.75+1.75*i/140,f=forceParts(x).net;pts.push([X(x),Y(vf(f))])}
 s+=`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${PUR}" stroke-width="4" stroke-linejoin="round" data-tip="${esc('紫色曲线是简化合力曲线。横轴上方为斥力，下方为引力。')}"/>`;
 const xr0=X(1);s+=xl(xr0,y0+h/2,xr0,y0,GREEN,1.8,true)+xc(xr0,zeroY,5.5,GREEN,'var(--surface)','r₀：合力为 0 的平衡位置。')+xt(xr0,y0+h/2+18,'r₀','th');
 const xm=X(mark),fm=forceParts(mark).net,ym=Y(vf(fm));
 s+=xl(xm,zeroY,xm,ym,ORANGE,1.5,true)+xc(xm,ym,7,ORANGE,'var(--surface)','当前间距对应的合力。');
 s+=xt(x0+10,y0+12,'斥力为正','tm','start')+xt(x0+10,y0+h-9,'引力为负','tm','start')+xt(x0-8,y0-15,'F','ts','end')+xt(x0+w+4,y0+h/2+20,'r','ts','end');
 return s;
}
function renderForce(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const x=st.dist,p=forceParts(x),state=forceState(x);
 let s=xt(340,28,'分子间作用力：先看 r 与 r₀，再判断合力','th');
 s+=`<rect x="42" y="72" width="238" height="265" rx="15" fill="var(--surface1)" stroke="${CYAN}" stroke-width="2"/>`+xt(161,98,'双分子模型','th')+pairSvg(161,210,x);
 s+=xt(161,300,'当前 r/r₀ = '+x.toFixed(2),'tm')+xt(161,326,'r₀ 是合力为 0 的位置','ts');
 s+=forceCurve(345,88,285,245,x);
 s+=xt(494,382,'简化曲线 x⁻¹²−x⁻⁶：只用于判断方向和趋势','tiny');
 scene.innerHTML=s;
 readout.innerHTML=metric('分子间距','r = '+x.toFixed(2)+' r₀','r₀ 是平衡位置。')+metric('引力分量',sci(p.att,3)+'（相对）','取吸引方向为负；数值只是教学相对单位。')+metric('斥力分量',sci(p.rep,3)+'（相对）','斥力分量随距离减小增长更快。')+metric('合力表现',state,'正号为斥力，负号为引力；r₀ 处为 0。')+metric('同时存在','是','r<r₀ 时引力也存在，只是小于斥力。');
 panel.innerHTML='<h3>怎样不画反？</h3>先规定正方向：本实验台把斥力取正、引力取负。r/r₀ 小于 1 时，合力在横轴上方，两个分子互相推开；大于 1 时，合力在横轴下方，两个分子互相靠近。引力和斥力两条分量始终同时存在，“表现为引力或斥力”说的是合力效果。距离增大时两者都减小，但斥力减小得更快。';
}

/* ---- 油膜法 ---- */
function oilVals(){
 const vMl=st.conc/1000*(1/st.drops);
 const v=vMl*1e-6,s=st.grid*1e-4,d=v/s;
 return{vMl,v,s,d,textbookV:1.7e-11,textbookD:1.7e-11/(250e-4)};
}
function clipRect(poly,x0,y0,x1,y1){
 const ix=(p,q,x)=>{const dx=q[0]-p[0],t=dx?(x-p[0])/dx:0;return[x,p[1]+t*(q[1]-p[1])]};
 const iy=(p,q,y)=>{const dy=q[1]-p[1],t=dy?(y-p[1])/dy:0;return[p[0]+t*(q[0]-p[0]),y]};
 const edge=(inp,inside,intersect)=>{
  const out=[];if(!inp.length)return out;
  let prev=inp[inp.length-1],pin=inside(prev);
  for(const cur of inp){
   const cin=inside(cur);
   if(cin){if(!pin)out.push(intersect(prev,cur));out.push(cur)}
   else if(pin)out.push(intersect(prev,cur));
   prev=cur;pin=cin;
  }
  return out;
 };
 let out=poly.slice();
 out=edge(out,p=>p[0]>=x0-1e-9,(p,q)=>ix(p,q,x0));
 out=edge(out,p=>p[0]<=x1+1e-9,(p,q)=>ix(p,q,x1));
 out=edge(out,p=>p[1]>=y0-1e-9,(p,q)=>iy(p,q,y0));
 out=edge(out,p=>p[1]<=y1+1e-9,(p,q)=>iy(p,q,y1));
 return out;
}
function polyArea(poly){
 if(poly.length<3)return 0;
 let a=0;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];a+=p[0]*q[1]-q[0]*p[1]}
 return Math.abs(a/2);
}
function oilHalfCells(){
 const x0=45,y0=72,cell=16,cols=20,rows=18;
 const base=[[.08,.12],[.35,.02],[.68,.04],[.94,.14],[1,.43],[.93,.82],[.68,.97],[.32,.92],[.08,.78],[.02,.43],[.08,.12]];
 const sc=.955,frac=base.map(q=>[.5+(q[0]-.5)*sc,.5+(q[1]-.5)*sc]);
 const pts=frac.map(q=>[x0+q[0]*cols*cell,y0+q[1]*rows*cell]),filled=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const overlap=polyArea(clipRect(pts,x0+i*cell,y0+j*cell,x0+(i+1)*cell,y0+(j+1)*cell));
  if(overlap>cell*cell/2+1e-8)filled.push([i,j]);
 }
 return{pts,filled,count:filled.length,x0,y0,cell,cols,rows};
}
function oilGridSvg(n){
 const g=oilHalfCells(),x0=g.x0,y0=g.y0,cell=g.cell,cols=g.cols,rows=g.rows,pts=g.pts;
 let s=`<rect x="${x0-12}" y="${y0-24}" width="${cols*cell+24}" height="${rows*cell+55}" rx="12" fill="var(--surface1)" stroke="${CYAN}" stroke-width="1.6"/>`;
 for(const [i,j] of g.filled)s+=`<rect x="${x0+i*cell+1.5}" y="${y0+j*cell+1.5}" width="${cell-3}" height="${cell-3}" rx="2" fill="${ORANGE}" opacity=".38"/>`;
 for(let i=0;i<=cols;i++)s+=xl(x0+i*cell,y0,x0+i*cell,y0+rows*cell,GRAY,.7,false,.45);
 for(let j=0;j<=rows;j++)s+=xl(x0,y0+j*cell,x0+cols*cell,y0+j*cell,GRAY,.7,false,.45);
 s+=`<polygon points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3" data-tip="${esc('红色轮廓表示油膜边界；橙色格子按重叠面积是否超过半格计入。')}"/>`;
 s+=xt(x0+cols*cell/2,y0+rows*cell+25,'轮廓计数 '+g.count+' 格；当前按重新计数 '+n+' 格计算','tm');
 return s;
}
function renderOil(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const q=oilVals();
 let s=xt(340,28,'油膜法：测宏观的 V 和 S，估微观的 d','th');
 s+=oilGridSvg(st.grid);
 const x=450;
 s+=`<rect x="410" y="70" width="225" height="286" rx="15" fill="var(--surface1)" stroke="${ORANGE}" stroke-width="2"/>`;
 s+=xt(522,99,'计算链','th');
 s+=xt(522,137,'① 一滴溶液体积','tm')+xt(522,163,'1/'+st.drops+' mL','ts');
 s+=xt(522,199,'② 乘浓度','tm')+xt(522,225,st.conc.toFixed(1)+'×10⁻³','ts');
 s+=xt(522,260,'③ 纯油酸体积 V','tm')+xt(522,286,sci(q.v,3)+' m³','th');
 s+=xt(522,318,'④ d = V/S','tm')+xt(522,344,sci(q.d,3)+' m','th');
 s+=xt(340,405,'球形 · 紧密排列 · 单分子层：三条理想化假设必须写出','ts');
 scene.innerHTML=s;
 readout.innerHTML=metric('纯油酸体积 V',sci(q.v,3)+' m³','一滴溶液体积乘浓度；不能把一滴溶液全当纯油酸。')+metric('油膜面积 S',sci(q.s,3)+' m²','方格数 × 1 cm²；1 cm² = 10⁻⁴ m²。')+metric('估算直径 d',sci(q.d,3)+' m','按当前未舍入数据计算。')+metric('教材习题值','≈ 6.8×10⁻¹⁰ m','教材用 V=1.7×10⁻¹¹ m³、S=2.50×10⁻² m²。')+metric('数量级','10⁻¹⁰ m','除一些有机大分子外，多数分子大小数量级为 10⁻¹⁰ m。');
 panel.innerHTML='<h3>这是测量还是估算？</h3>是估算。油膜法把油酸分子看成球形，认为它们紧密排列并形成单分子层，再用 d=V/S 把厚度当成分子直径。数格子时不足半格舍去、多于半格算一格；左侧固定轮廓按此规则计入 250 格，格子数滑块表示另一次重新计数的结果，用于观察面积误差怎样影响 d；浓度、每滴体积和面积测量都会带来误差。不同方法得到的数值可有差异，但多数分子大小的数量级一致，为 10⁻¹⁰ m。';
}

function renderBrownStatic(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 if(!brown.trace.length)resetBrown();
 renderBrownFrame();
 readout.innerHTML=metric('温度',st.temp+' ℃','温度越高，分子热运动越剧烈。')+metric('微粒大小',st.size.toFixed(1)+'×','越小，撞击不平衡越明显。')+metric('观察对象','悬浮微粒','不是液体分子本身。')+metric('轨迹形式','0.4 s 等时采样折线','采样位置连线不是平滑真实轨迹。')+metric('物理结论','间接反映分子运动','分子无规则撞击导致微粒无规则运动。');
 panel.innerHTML='<h3>这颗橙色微粒是不是分子？</h3>不是。蓝色小点表示大量液体分子，橙色大圆表示悬浮微粒。液体分子从各方向撞击微粒；撞击作用瞬间不平衡，微粒就突然改变运动状态。温度越高，分子运动越剧烈；微粒越小，撞击不平衡越明显且质量越小，所以布朗运动越明显。轨迹按 0.4 s 的等时间隔记录位置并连成折线，不能画成平滑曲线。';
}
function sync(){
 $('mtOTemp').textContent=st.temp+' ℃';
 $('mtOSize').textContent=st.size.toFixed(1)+'×';
 $('mtODist').textContent=st.dist.toFixed(2);
 $('mtOConc').textContent=st.conc.toFixed(1)+' mL / 10³ mL';
 $('mtODrops').textContent=st.drops+' 滴/mL';
 $('mtOGrid').textContent=st.grid+' 格';
 const brownMode=st.mode==='brown',forceMode=st.mode==='force',oilMode=st.mode==='oil';
 $('mtTempBox').classList.toggle('hidden',!brownMode);
 $('mtSizeBox').classList.toggle('hidden',!brownMode);
 $('mtDistBox').classList.toggle('hidden',!forceMode);
 $('mtConcBox').classList.toggle('hidden',!oilMode);
 $('mtDropsBox').classList.toggle('hidden',!oilMode);
 $('mtGridBox').classList.toggle('hidden',!oilMode);
 document.querySelectorAll('[data-mtmode]').forEach(q=>q.classList.toggle('on',q.dataset.mtmode===st.mode));
 if(forceMode)renderForce();else if(oilMode)renderOil();else renderBrownStatic();
}
document.querySelectorAll('[data-mtmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.mtmode;if(st.mode==='brown')resetBrown();sync()});
$('mtTemp').addEventListener('input',()=>{st.temp=+$('mtTemp').value;sync()});
$('mtSize').addEventListener('input',()=>{st.size=+$('mtSize').value;sync()});
$('mtDist').addEventListener('input',()=>{st.dist=+$('mtDist').value;sync()});
$('mtConc').addEventListener('input',()=>{st.conc=+$('mtConc').value;sync()});
$('mtDrops').addEventListener('input',()=>{st.drops=+$('mtDrops').value;sync()});
$('mtGrid').addEventListener('input',()=>{st.grid=+$('mtGrid').value;sync()});
window.molecularData=function(){
 const p75=forceParts(.8),p1=forceParts(1),p16=forceParts(1.6),q=oilVals();
 const xs=brown.trace.map(p=>p[0]),ys=brown.trace.map(p=>p[1]);
 return{
  mode:st.mode,beats:BEATS.length,
  brown:{temp:st.temp,size:st.size,tracePoints:brown.trace.length,xs,ys,sampleTimes:brown.sampleTimes.slice(),sampleInterval:brown.sampleInterval,smallStronger:(58+105*.7)/(.6*.6)>(58+105*.7)/(1.8*1.8)},
  force:{r:st.dist,netAt08:p75.net,netAt1:p1.net,netAt16:p16.net,attAt08:p75.att,signAt08:p75.net>0?'repulsive':'wrong',signAt16:p16.net<0?'attractive':'wrong',attractiveExistsAt08:p75.att<0,bothDecrease:forceParts(.9).rep>forceParts(1.2).rep&&Math.abs(forceParts(.9).att)>Math.abs(forceParts(1.2).att)},
  oil:{conc:st.conc,drops:st.drops,grid:st.grid,volume:q.v,area:q.s,diameter:q.d,textbookDiameter:q.textbookD,fixedGridCount:oilHalfCells().count}
 };
};
resetBrown();
sync();
requestAnimationFrame(brownLoop);
}
