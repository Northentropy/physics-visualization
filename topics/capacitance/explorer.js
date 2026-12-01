/* 平行板电容器实验台：充放电演示 + 控制变量探究。 */
function initExplorer(){
 const scene=$('xscene'),svg=$('xsvg'),readout=$('readout');
 if(!scene||!svg||!readout)return;
 const POS='#dc2626',NEG='#2563eb',FIELD='#0891b2',FORCE='#ea580c',GREEN='#059669',PURPLE='#7c3aed',GRAY='#64748b',AMBER='#d97706';
 const K=8.99e9;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 const txt=(x,y,s,c='ts',a='middle',tip='')=>xText(x,y,s,c,a,tip);
 const metric=(k,v,raw=false)=>`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${raw?v:esc(v)}</div></div>`;
 const sup=n=>String(n).replace(/-/g,'⁻').replace(/0/g,'⁰').replace(/1/g,'¹').replace(/2/g,'²').replace(/3/g,'³').replace(/4/g,'⁴').replace(/5/g,'⁵').replace(/6/g,'⁶').replace(/7/g,'⁷').replace(/8/g,'⁸').replace(/9/g,'⁹');
 function sci(v,unit='',digits=2){
  if(!Number.isFinite(v))return'无定义';
  if(v===0)return'0 '+unit;
  const a=Math.abs(v);
  if(a>=.01&&a<10000)return xf(v)+' '+unit;
  const e=Math.floor(Math.log10(a)),m=v/Math.pow(10,e);
  return m.toFixed(digits)+'×10'+sup(e)+' '+unit;
 }
 function fmtCap(F){
  if(!Number.isFinite(F))return'无定义';
  if(F>=1e-6)return xf(F*1e6)+' μF';
  if(F>=1e-9)return xf(F*1e9)+' nF';
  return xf(F*1e12)+' pF';
 }
 function fmtCharge(Q){
  if(!Number.isFinite(Q))return'无定义';
  const a=Math.abs(Q);
  if(a>=1e-6)return xf(Q*1e6)+' μC';
  if(a>=1e-9)return xf(Q*1e9)+' nC';
  if(a>=1e-12)return xf(Q*1e12)+' pC';
  return sci(Q,'C');
 }
 function fmtE(E){
  if(!Number.isFinite(E))return'无定义';
  if(Math.abs(E)>=1000)return xf(E/1000)+' kV/m';
  return xf(E)+' V/m';
 }
 const line=(x1,y1,x2,y2,color,width=2,dash=false,tip='',op=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const poly=(pts,color,width=2.4,dash=false,tip='',op=1)=>pts.length>1?`<polyline points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`:'';
 const circle=(x,y,r,fill,tip='',op=1,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}" ${extra.includes('stroke=')?'':'stroke="var(--border-strong)" stroke-width="1.1"'} ${extra}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const rect=(x,y,w,h,fill,tip='',rx=5,op=1,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${op}" stroke="var(--border-strong)" stroke-width="1" ${extra}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 const head=(x,y,ang,color,size=7,op=1)=>{const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}" opacity="${op}"/>`};
 function arrow(x1,y1,x2,y2,color,label='',tip='',width=3,lx=10,ly=0,dash=false,op=1){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<4)return circle(x1,y1,3,color,tip,op);
  const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
  return`<g opacity="${op}"${tip?` data-tip="${esc(tip)}"`:''}><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${head(x2,y2,Math.atan2(dy,dx),color,8,op)}</g>${label?txt(x2+lx,y2+ly,label,'tm','middle',tip):''}`;
 }
 function params(){
  const sCm=val('capS'),dMm=val('capD'),eps=val('capEps'),us=val('capUs');
  const s=sCm*1e-4,d=dMm*1e-3;
  const c=eps*s/(4*Math.PI*K*d);
  return{sCm,dMm,eps,us,s,d,c};
 }
 const C0=(1*(80e-4))/(4*Math.PI*K*(2e-3)),Q0=C0*8,E0=8/.002;
 let mode='demo',demoState='idle',geoConn='connected',q=0,lockedQ=0,qStart=0,lastTs=null;
 function activeQ(p){
  if(mode==='geometry')return geoConn==='connected'?p.c*p.us:lockedQ;
  return q;
 }
 function state(p){
  const qq=Math.max(0,activeQ(p)),u=p.c>0?qq/p.c:NaN,e=Number.isFinite(u)?u/p.d:NaN;
  return{q:qq,u,e};
 }
 function capGeom(p){
  const cx=488,cy=184,len=170*Math.sqrt(p.sCm/80),gap=p.dMm*20;
  return{cx,cy,len,gap,xL:cx-gap/2,xR:cx+gap/2,y0:cy-len/2,y1:cy+len/2};
 }
 function drawCircuit(p,st,g,irel){
  let s='';
  const yCap=g.cy,xL=g.xL,xR=g.xR;
  const pos=mode==='geometry'?(geoConn==='connected'?1:0):demoState==='charge'?1:demoState==='discharge'?2:0;
  s+=txt(178,43,mode==='demo'?'充放电电路（慢放）':'电路状态','th','middle','单刀双掷开关接 1 表示接电源充电；接 2 表示经电阻放电；断开表示理想保持。');
  s+=poly([[85,205],[85,105],[158,105]],GRAY,3,false,'电源正极到触点 1 的导线。');
  s+=poly([[218,130],[260,130]],GRAY,3,false,'开关公共端到电阻的导线。');
  s+=poly([[330,130],[382,130],[382,yCap],[xL,yCap]],GRAY,3,false,'电阻到左极板的导线。');
  s+=poly([[xR,yCap],[620,yCap],[620,350],[85,350],[85,275]],GRAY,3,false,'右极板回到电源负极的导线。');
  s+=poly([[163,155],[145,155],[145,350]],GRAY,3,false,'触点 2 到放电回路的导线。');
  if(pos===1&&mode==='demo'){
   const op=.25+.75*irel;
   s+=poly([[85,105],[158,105],[218,130],[260,130]],AMBER,4.2,false,'充电电流路径：电源正极 → 开关 → 电阻 → 左极板。',op);
   s+=poly([[330,130],[382,130],[382,yCap],[xL,yCap]],AMBER,4.2,false,'充电电流流向左极板。',op);
   s+=poly([[xR,yCap],[620,yCap],[620,350],[85,350],[85,275]],AMBER,4.2,false,'充电时右侧常规电流回到电源负极。',op);
   s+=arrow(112,89,205,89,AMBER,'充电电流','常规电流方向。箭头方向与电流方向一致。',3,8,-13,false,op);
  }else if(pos===2){
   const op=.25+.75*irel;
   s+=poly([[xL,yCap],[382,yCap],[382,130],[330,130]],AMBER,4.2,false,'放电电流路径：左极板 → 电阻。',op);
   s+=poly([[260,130],[218,130],[163,155],[145,155],[145,350],[620,350],[620,yCap],[xR,yCap]],AMBER,4.2,false,'放电电流经触点 2 和回路流向右极板。',op);
   s+=arrow(338,112,245,112,AMBER,'放电电流','放电时常规电流方向与充电时相反。',3,-8,-14,false,op);
  }
  s+=xBattery(85,240);
  let pts=[];for(let i=0;i<=6;i++){const x=260+i*10;pts.push([x,130+(i%2?-8:i?8:0)])}
  pts[0]=[260,130];pts[6]=[330,130];
  s+=`<g data-tip="${esc('电阻 R：充放电电流都经过它。')}">${poly(pts,FORCE,2.6,false,'',1)}${txt(295,108,'R','tm','middle','电阻限制电流，并在放电时接收转化出的能量。')}</g>`;
  const c1=[163,105],c2=[163,155],cm=[218,130];
  s+=`<g data-tip="${esc('单刀双掷开关。接 1 充电，接 2 放电；中间位置表示断开保持。')}"><circle cx="${c1[0]}" cy="${c1[1]}" r="4.5" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/><circle cx="${c2[0]}" cy="${c2[1]}" r="4.5" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/><circle cx="${cm[0]}" cy="${cm[1]}" r="4.5" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/>`;
  if(pos===1)s+=line(cm[0],cm[1],c1[0]+5,c1[1],'var(--wire)',4);
  else if(pos===2)s+=line(cm[0],cm[1],c2[0]+5,c2[1],'var(--wire)',4);
  else s+=line(cm[0],cm[1],190,112,'var(--wire)',4,true,'断开保持：理想情况下极板电荷没有通路。');
  s+=txt(c1[0]-12,c1[1],'1','ts','middle','触点 1：接电源充电。')+txt(c2[0]-12,c2[1],'2','ts','middle','触点 2：经电阻放电。')+txt(cm[0]+8,cm[1]+20,'S','ts','middle','开关公共端。')+'</g>';
  const stateText=mode==='demo'?(demoState==='charge'?'充电中：Q、U、E 增大':demoState==='discharge'?'放电中：Q、U、E 减小':st.q>1e-15?'断开保持：理想情况下 Q 不变':'未充电：Q=0'):(geoConn==='connected'?'探究条件：接电源，稳定后 U 不变':st.q>1e-15?'探究条件：断开电源，Q 不变':'探究条件：Q=0，无法判断 C 的变化');
  s+=txt(182,314,stateText,'tm','middle','先看电路状态，再判断哪个量保持不变。');
  return s;
 }
 function drawCap(p,st,g){
  let s='';
  const qref=Math.max(Q0,p.c*p.us),qf=clampN(st.q/qref,0,1),ef=clampN(st.e/(E0*3),0,1);
  const epsf=(p.eps-1)/7;
  if(p.eps>1.01)s+=rect(g.xL+4,g.y0+4,Math.max(2,g.gap-8),Math.max(2,g.len-8),AMBER,'橙色区域表示充满极板间的电介质。颜色深浅只表示 εr 相对大小。',5,.08+.18*epsf,'stroke-dasharray="5 5"');
  s+=rect(g.xL-5,g.y0,10,g.len,POS,'左极板带正电。极板长度按正对面积的平方根缩放，用来示意面积变化。',4,.24);
  s+=rect(g.xR-5,g.y0,10,g.len,NEG,'右极板带负电。左右极板带等量异种电荷。',4,.22);
  const n=8,inset=5+Math.min(2,Math.max(.8,g.gap*.04)),font=(8+4*qf)*clampN(g.gap/40,.62,1),stagger=g.gap<24?5:1.8,signOp=st.q>1e-15?.18+.78*qf:0;
  for(let i=0;i<n;i++){
   const y=g.y0+g.len*(i+1)/(n+1),dy=i%2?stagger:-stagger;
   s+=`<text x="${g.xL+inset}" y="${y+dy}" text-anchor="middle" dominant-baseline="central" font-size="${font}" font-weight="700" fill="${POS}" opacity="${signOp}">+</text>`;
   s+=`<text x="${g.xR-inset}" y="${y-dy}" text-anchor="middle" dominant-baseline="central" font-size="${font}" font-weight="700" fill="${NEG}" opacity="${signOp}">−</text>`;
  }
  if(st.e>1e-9){
   const nn=Math.max(1,Math.round(1+4*ef)),op=.18+.58*ef;
   for(let j=0;j<nn;j++){
    const y=g.cy-g.len*.31+(nn===1?0:g.len*.62*j/(nn-1));
    const insetA=Math.min(7,Math.max(1.2,g.gap*.08)),insetB=Math.min(9,Math.max(2,g.gap*.12)),xa=g.xL+insetA,xb=g.xR-insetB;
    if(xb-xa>4){
     s+=line(xa,y,xb,y,FIELD,1.6+1.4*ef,false,'板间近似匀强电场，方向由正极板指向负极板。',op);
     s+=head(xb,y,0,FIELD,5+3*ef,op);
    }
   }
  }
  s+=txt(g.cx,31,'平行板电容器','th','middle','正对面积、板间距离和电介质都可调节。');
  s+=txt(g.xL-7,g.y0-15,'正极板','ts','end','左极板带正电。');
  s+=txt(g.xR+7,g.y0-15,'负极板','ts','start','右极板带负电。');
  s+=txt(g.cx,g.y1+22,`S=${xf(p.sCm)} cm² · d=${xf(p.dMm)} mm · εr=${xf(p.eps)}`,'ts','middle','当前几何与介质参数。');
  if(st.q<1e-15)s+=txt(g.cx,g.y1+42,'Q=0：极板间无净电荷，E=0','ts','middle','这是明确的零值状态；U=Q/C=0，只是无法通过 U 的变化判断 C。');
  return s;
 }
 function bar(x,y,w,rel,maxrel,color,label,value,tip){
  const fr=clampN(rel/maxrel,0,1);
  return`<g data-tip="${esc(tip)}">${txt(x-9,y+8,label,'ts','end',tip)}<rect x="${x}" y="${y}" width="${w}" height="16" rx="5" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${x}" y="${y}" width="${w*fr}" height="16" rx="5" fill="${color}" opacity=".9"/>${txt(x+w+9,y+8,value,'tm','start',tip)}</g>`;
 }
 function draw(){
  const p=params(),st=state(p),g=capGeom(p);
  const target=p.c*p.us;
  let irel=0;
  if(demoState==='charge'&&target>0)irel=clampN(Math.abs(target-st.q)/target,0,1);
  if(demoState==='discharge'&&qStart>0)irel=clampN(st.q/qStart,0,1);
  let s='';
  s+=drawCircuit(p,st,g,irel);
  s+=drawCap(p,st,g);
  s+=txt(340,357,mode==='demo'?'充放电过程读数':'决定因素探究读数（每次操作后的稳定状态）','th','middle','下方条形图以 S=80 cm²、d=2 mm、εr=1、U=8 V 为基准，最多显示到基准的 4 倍。');
  const relC=st? p.c/C0:NaN,relQ=st.q/Q0,relU=st.u/8,relE=st.e/E0;
  s+=bar(112,384,170,relC,4,GREEN,'C',fmtCap(p.c),'电容 C。基准是 S=80 cm²、d=2 mm、εr=1 时的电容。');
  s+=bar(112,425,170,relQ,4,AMBER,'Q',fmtCharge(st.q),'一个极板所带电荷量的绝对值。');
  s+=bar(438,384,150,relU,4,PURPLE,'U',fmt(st.u,'V'),'两极板间电势差。');
  s+=bar(438,425,150,relE,4,FIELD,'E',fmtE(st.e),'板间匀强电场强度 E=U/d。');
  const warning=mode==='geometry'&&geoConn==='isolated'&&st.q<1e-15;
  if(warning){
   s+=rect(160,464,360,38,'#fff7ed','',9,.95);
   s+=txt(340,483,'Q=0：U 始终为 0，无法判断 C 的变化','tm','middle','先接电源充电，再断开并锁定 Q，静电计式探究才有可观察现象。');
  }else{
   const rule=mode==='geometry'?(geoConn==='connected'?'接电源：U 不变，Q=CU':'断开电源：Q 不变，U=Q/C'):(demoState==='charge'?'充电：I 逐渐减小，Q 趋向 CU':demoState==='discharge'?'放电：Q、U、E 逐渐减小到 0':'断开保持：理想无漏电，Q 不变');
   s+=txt(340,484,rule,'tm','middle','先判断哪个量不变，再使用 C=Q/U。');
  }
  scene.innerHTML=s;
  $('capOS').textContent=xf(p.sCm)+' cm²';
  $('capOd').textContent=xf(p.dMm)+' mm';
  $('capOe').textContent=xf(p.eps);
  $('capOU').textContent=xf(p.us)+' V';
  $('capCtlDemo').hidden=mode!=='demo';
  $('capCtlGeo').hidden=mode!=='geometry';
  const stateName=mode==='demo'?(demoState==='charge'?'充电中':demoState==='discharge'?'放电中':st.q>1e-15?'断开保持':'未充电'):(geoConn==='connected'?'接电源（U不变）':'断开电源（Q不变）');
  const judge=warning?'无法判断 C（Q=0）':mode==='geometry'?(geoConn==='connected'?'用 Q=CU 判断':'用 U=Q/C 判断'):'观察指数变化趋势';
  const stateHtml=mode==='geometry'?(geoConn==='connected'?'接电源<br><span style="font-size:14px">U 不变</span>':'断开电源<br><span style="font-size:14px">Q 不变</span>'):stateName;
  readout.innerHTML=metric('电容 C',fmtCap(p.c))+metric('电荷量 Q',fmtCharge(st.q))+metric('电势差 U',fmt(st.u,'V'))+metric('电场强度 E',fmtE(st.e))+metric('电路状态',stateHtml,true)+metric('判断方式',judge)+metric('相对电流',mode==='demo'?Math.round(irel*100)+'%':'稳定后为 0')+metric('平行板关系','C∝S，C∝1/d，C∝εr');
 }
 function tick(ts){
  const dt=lastTs==null?0:Math.min(.05,(ts-lastTs)/1000);
  lastTs=ts;
  if(mode==='demo'&&(demoState==='charge'||demoState==='discharge')){
   const p=params(),target=demoState==='charge'?p.c*p.us:0;
   q+=(target-q)*(1-Math.exp(-dt/1.45));
   if(Math.abs(target-q)<Math.max(1e-15,target*.0008))q=target;
   if(demoState==='discharge'&&q<1e-15)q=0;
  }
  draw();
  requestAnimationFrame(tick);
 }
 document.querySelectorAll('[data-capmode]').forEach(b=>b.onclick=()=>{
  const carry=activeQ(params());
  mode=b.dataset.capmode;
  document.querySelectorAll('[data-capmode]').forEach(x=>x.classList.toggle('on',x===b));
  if(mode==='geometry'){geoConn='connected';lockedQ=0}else{q=carry;demoState=q>1e-15?'hold':'idle'}
  draw();
 });
 document.querySelectorAll('.explorer input[type=range]').forEach(el=>el.addEventListener('input',draw));
 $('capCharge').onclick=()=>{demoState='charge';draw()};
 $('capDischarge').onclick=()=>{demoState='discharge';qStart=Math.max(q,1e-15);draw()};
 $('capHold').onclick=()=>{demoState='hold';draw()};
 $('capEmpty').onclick=()=>{demoState='idle';q=0;draw()};
 $('capConnect').onclick=()=>{geoConn='connected';draw()};
 $('capIsolate').onclick=()=>{lockedQ=activeQ(params());geoConn='isolated';draw()};
 $('capZero').onclick=()=>{geoConn='isolated';lockedQ=0;q=0;draw()};
 draw();
 requestAnimationFrame(tick);
}
