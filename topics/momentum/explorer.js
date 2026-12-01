/* 实验台：一维碰撞中的动量比较，以及钢球撞墙的动量变化量。 */
let moMode='collision',moModel='sticky',moWDir=1,moMeasuredV=.307,moStart=performance.now();
const moClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function moNum(v,sig=3){
 if(v===0)return'0';
 const av=Math.abs(v);
 if(av<.001){
  let exp=Math.floor(Math.log10(av)),mant=av/Math.pow(10,exp),ms=mant.toFixed(sig-1);
  if(+ms>=10){exp++;ms=(mant/10).toFixed(sig-1)}
  const sup={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  return ms+'×10'+String(exp).split('').map(ch=>sup[ch]).join('');
 }
 const dec=Math.max(0,sig-1-Math.floor(Math.log10(av)));
 return av.toFixed(dec);
}
function moSF(v,sig=3){
 if(v===0)return'0';
 return (v>0?'+':'−')+moNum(v,sig);
}
function moCtrlSF(v){
 return v===0?'0':(v>0?'+':'−')+Math.abs(v).toFixed(3);
}
function moArrowSvg(x1,y1,x2,y2,color,label='',tip='',lx=8,ly=-10,width=3.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<2)return `<circle cx="${x1}" cy="${y1}" r="3" fill="${color}" data-tip="${esc(tip)}"/>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=x2-10*ux,by=y2-10*uy;
 return `<g data-tip="${esc(tip)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${color}"/>${label?xText(x2+lx,y2+ly,label,'tm','middle',tip):''}</g>`;
}
function moKeepSpanInCanvas(x1,x2,min=42,max=638){
 const lo=Math.min(x1,x2),hi=Math.max(x1,x2);
 let shift=0;
 if(hi>max)shift=max-hi;
 if(lo+shift<min)shift=min-lo;
 return[x1+shift,x2+shift];
}
function moBallSvg(x,y,w,fill,name,mass,tip){
 const r=w/2;
 return `<g data-tip="${esc(tip)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="var(--border-strong)" stroke-width="1.5"/>${xText(x,y-7,name,'th','middle',tip)}${xText(x,y+12,mass,'tiny','middle',tip)}</g>`;
}
function moCollisionData(){
 const m1=+$('moM1').value,m2=+$('moM2').value,v1=+$('moV1').value,v2=+$('moV2').value;
 let v1f=null,v2f=null,measured=false;
 if(Math.abs(v1-v2)>1e-9){
  if(moModel==='sticky'){
   if(moMeasuredV!=null){v1f=v2f=moMeasuredV;measured=true}
   else v1f=v2f=(m1*v1+m2*v2)/(m1+m2);
  }else{
   v1f=((m1-m2)*v1+2*m2*v2)/(m1+m2);
   v2f=(2*m1*v1+(m2-m1)*v2)/(m1+m2);
  }
 }
 return{m1,m2,v1,v2,v1f,v2f,measured,can:Math.abs(v1-v2)>1e-9};
}
function moCollisionPositions(d,tt){
 const w1=64,w2=64,gap=(w1+w2)/2,pre=1.7,post=2.35;
 if(!d.can){
  const scale=95,tt2=tt%2.2,base=d.v1>=0?180:300;
  return{w1,w2,x1:base+d.v1*scale*tt2,x2:base+180+d.v2*scale*tt2,phase:'none',pre,scale};
 }
 const leftFirst=d.v1>d.v2;
 const x1c=leftFirst?340-gap/2:340+gap/2,x2c=leftFirst?340+gap/2:340-gap/2;
 let scale=95;
 const limit=(c,v,dur)=>{
  if(Math.abs(v)<1e-9)return;
  const room=v>0?626-c:c-54;
  scale=Math.min(scale,room/(Math.abs(v)*dur));
 };
 limit(x1c,d.v1,pre);limit(x2c,d.v2,pre);limit(x1c,d.v1f,post);limit(x2c,d.v2f,post);
 const x10=x1c-d.v1*scale*pre,x20=x2c-d.v2*scale*pre;
 if(tt<pre)return{w1,w2,x1:x10+d.v1*scale*tt,x2:x20+d.v2*scale*tt,phase:'before',pre,scale,leftFirst};
 const dt=Math.min(tt-pre,post);
 return{w1,w2,x1:x1c+d.v1f*scale*dt,x2:x2c+d.v2f*scale*dt,phase:'after',pre,scale,leftFirst,dt};
}
function renderCollision(now){
 const d=moCollisionData(),cycle=4.45,tt=((now-moStart)/1000)%cycle,pos=moCollisionPositions(d,tt),y=231;
 let g=`<rect x="18" y="18" width="644" height="386" rx="14" fill="var(--surface1)" opacity=".45"/>`;
 g+=xText(340,42,'两球碰撞 · 统一取向右为正','th','middle','速度、动量都带正负号；负号表示向左。');
 g+=moArrowSvg(88,78,590,78,'#64748b','x','正方向轴。',7,14,2.1);
 g+=`<line x1="62" y1="265" x2="618" y2="265" stroke="#64748b" stroke-width="4" stroke-linecap="round" data-tip="滑轨近似光滑。"/>`;
 if(!d.can){
  g+=xText(340,112,'两个初速度相同：不会发生碰撞','th','middle','要碰撞，两个物体间必须有相对运动。');
 }else if(pos.phase==='before'){
  g+=xText(340,112,'碰撞前：按各自初速度运动','tm','middle','碰撞前指即将接触的时刻。');
 }else{
  g+=xText(340,112,moModel==='sticky'?'碰撞后：两球粘在一起':'碰撞后：两球分开运动','tm','middle','碰撞后指碰撞刚结束之后的运动。');
 }
 g+=moBallSvg(pos.x1,y,pos.w1,'#0284c7','1',d.m1.toFixed(3),'小球 1，圈内数字是质量，单位 kg。两球大小相同，质量可以不同。');
 g+=moBallSvg(pos.x2,y,pos.w2,'#dc2626','2',d.m2.toFixed(3),'小球 2，圈内数字是质量，单位 kg。两球大小相同，质量可以不同。');
 const cv1=pos.phase==='after'?d.v1f:d.v1,cv2=pos.phase==='after'?d.v2f:d.v2;
 const vl1=Math.abs(cv1)*62,vl2=Math.abs(cv2)*62;
 if(Math.abs(cv1)>1e-9){
  const[a,b]=moKeepSpanInCanvas(pos.x1,pos.x1+Math.sign(cv1)*vl1);
  g+=moArrowSvg(a,y-42,b,y-42,'#ea580c','v₁','速度方向与正负号一致；箭长按同次演示中的速度大小成比例。',Math.sign(cv1)>=0?-8:8,-10);
 }else g+=xText(pos.x1,y-58,'v₁=0','tiny','middle','小球 1 当前静止。');
 if(Math.abs(cv2)>1e-9){
  const[a,b]=moKeepSpanInCanvas(pos.x2,pos.x2+Math.sign(cv2)*vl2);
  g+=moArrowSvg(a,y-66,b,y-66,'#ea580c','v₂','速度方向与正负号一致；箭长按同次演示中的速度大小成比例。',Math.sign(cv2)>=0?-8:8,-10);
 }else g+=xText(pos.x2,y-82,'v₂=0','tiny','middle','小球 2 当前静止。');
 const ps=[d.m1*d.v1,d.m2*d.v2,d.v1f==null?0:d.m1*d.v1f,d.v2f==null?0:d.m2*d.v2f],pmax=Math.max(.001,...ps.map(Math.abs));
 const cp1=pos.phase==='after'&&d.v1f!=null?d.m1*d.v1f:d.m1*d.v1,cp2=pos.phase==='after'&&d.v2f!=null?d.m2*d.v2f:d.m2*d.v2;
 const pl1=Math.abs(cp1)/pmax*64,pl2=Math.abs(cp2)/pmax*64;
 if(Math.abs(cp1)>1e-9){
  const[a,b]=moKeepSpanInCanvas(pos.x1,pos.x1+Math.sign(cp1)*pl1);
  g+=moArrowSvg(a,y+58,b,y+58,'#059669','p₁','动量方向与速度方向相同；不同大小的箭头按当前最大动量归一化。',Math.sign(cp1)>=0?-8:8,15);
 }
 if(Math.abs(cp2)>1e-9){
  const[a,b]=moKeepSpanInCanvas(pos.x2,pos.x2+Math.sign(cp2)*pl2);
  g+=moArrowSvg(a,y+82,b,y+82,'#059669','p₂','动量方向与速度方向相同；不同大小的箭头按当前最大动量归一化。',Math.sign(cp2)>=0?-8:8,15);
 }
 if(d.can&&Math.abs(tt-pos.pre)<.08){
  const cx=(pos.x1+pos.x2)/2;
  g+=`<circle cx="${cx}" cy="${y}" r="7" fill="#d97706" data-tip="两球边缘刚好接触，没有重叠。"/>`;
 }
 g+=xText(340,397,!d.can?'两球未相撞':moModel==='sticky'?(d.measured?'教材测量共同速度 v′='+moSF(d.v1f,3)+' m/s':'模型共同速度 v′='+moSF(d.v1f,3)+' m/s'):'弹性模型：v₁′='+moSF(d.v1f,3)+' m/s，v₂′='+moSF(d.v2f,3)+' m/s','ts','middle',!d.can?'两个初速度相同，没有相对运动。':d.measured?'使用教材表格记录的碰后共同速度。':'模型计算值，用来演示比较。');
 $('xscene').innerHTML=g;
}
function moMetrics(rows){
 return rows.map(([k,v,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
}
function renderCollisionReadout(){
 const d=moCollisionData();
 const p1=d.m1*d.v1,p2=d.m2*d.v2,pt=p1+p2,e0=.5*d.m1*d.v1*d.v1+.5*d.m2*d.v2*d.v2;
 let rows=[
  ['碰前 p₁',moSF(p1,3)+' kg·m/s','p₁=m₁v₁，正负号由 v₁ 决定。'],
  ['碰前 p₂',moSF(p2,3)+' kg·m/s','p₂=m₂v₂，正负号由 v₂ 决定。'],
  ['碰前总 mv',moSF(pt,3)+' kg·m/s','两个动量带正负号做代数和。']
 ];
 if(d.can){
  const q1=d.m1*d.v1f,q2=d.m2*d.v2f,qt=q1+q2,e1=.5*d.m1*d.v1f*d.v1f+.5*d.m2*d.v2f*d.v2f;
  rows.push(['碰后 p₁′',moSF(q1,3)+' kg·m/s','碰撞刚结束后小球 1 的动量。']);
  rows.push(['碰后 p₂′',moSF(q2,3)+' kg·m/s','碰撞刚结束后小球 2 的动量。']);
  rows.push(['碰后总 mv',moSF(qt,3)+' kg·m/s','注意比较它与碰前总 mv 是否接近。']);
  rows.push(['总 mv 比值',Math.abs(pt)>1e-9?(qt/pt).toFixed(3):'碰前为 0','碰后总 mv ÷ 碰前总 mv。教材实测值接近 1 但不完全等于 1；若碰前总 mv 为 0，比值没有意义。']);
  rows.push(['碰前动能',moNum(e0,3)+' J','动能是标量，只按速率计算。']);
  rows.push(['碰后动能',moNum(e1,3)+' J','粘在一起时动能通常明显减少；分成两格避免数值换行。']);
 }else rows.push(['碰撞状态','未碰撞','两个初速度相同，没有相对运动。']);
 $('readout').innerHTML=moMetrics(rows);
}
function renderWall(now){
 const m=+$('moWM').value,si=+$('moWin').value,soIn=+$('moWout').value,dir=moWDir;
 const so=Math.min(soIn,si),vi=dir*si,vf=-dir*so,r=17,groundY=278,y=groundY-r;
 const wallX=dir>0?568:112,wallHalf=5,faceX=wallX-dir*wallHalf,contact=faceX-dir*r;
 const pre=1.75,post=2.35,cycle=pre+post+.55,tt=((now-moStart)/1000)%cycle;
 const avail=(dir>0?contact-64:616-contact);
 const scale=moClampN(Math.min(avail/(Math.max(si,.2)*pre),avail/(Math.max(so,.2)*post)),10,48);
 let x,phase;
 if(si<=0){x=contact-dir*90;phase='none'}
 else if(tt<pre){x=contact-dir*si*scale*(pre-tt);phase='before'}
 else{x=contact-dir*so*scale*Math.min(tt-pre,post);phase='after'}
 let g=`<rect x="18" y="18" width="644" height="386" rx="14" fill="var(--surface1)" opacity=".45"/>`;
 g+=xText(340,42,'钢球撞墙 · 统一取向右为正','th','middle','撞墙前速率与弹回速率只填大小，方向由运动方向决定。');
 g+=moArrowSvg(88,78,590,78,'#64748b','x','正方向轴。',7,14,2.1);
 g+=`<line x1="70" y1="${groundY}" x2="610" y2="${groundY}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>`;
 g+=`<g data-tip="坚硬墙壁。球的接触面按墙的内侧边缘计算。"><line x1="${wallX}" y1="132" x2="${wallX}" y2="${groundY}" stroke="#64748b" stroke-width="10" stroke-linecap="round"/><line x1="${wallX}" y1="132" x2="${wallX-dir*34}" y2="132" stroke="#64748b" stroke-width="4"/><line x1="${wallX}" y1="${groundY}" x2="${wallX-dir*34}" y2="${groundY}" stroke="#64748b" stroke-width="4"/></g>`;
 g+=`<g data-tip="钢球。质量可以调节；球底落在地面上。"><circle cx="${x}" cy="${y}" r="${r}" fill="#0284c7" stroke="var(--border-strong)" stroke-width="1.5"/>${xText(x,y,'钢球','tiny','middle','钢球。')}</g>`;
 const len=Math.abs(vi)*8.2;
 if(si>0&&phase==='before'){
  const sx=x-dir*(r+8),[a,b]=moKeepSpanInCanvas(sx,sx+dir*len);
  g+=moArrowSvg(a,y-48,b,y-48,'#ea580c','v='+moSF(vi,2)+' m/s','撞墙前速度。',dir>0?-24:24,-10);
 }
 if(si>0&&phase==='after'){
  const sx=x-dir*(r+8),[a,b]=moKeepSpanInCanvas(sx,sx-dir*Math.abs(vf)*8.2);
  g+=moArrowSvg(a,y-48,b,y-48,'#ea580c','v′='+moSF(vf,2)+' m/s','弹回后速度，方向与撞墙前相反。',dir>0?24:-24,-10);
 }
 if(si>0&&Math.abs(tt-pre)<.09)g+=`<circle cx="${faceX}" cy="${y}" r="7" fill="#d97706" data-tip="钢球刚好接触墙的内侧边缘，没有穿进墙里。"/>`;
 const p=m*vi,pp=m*vf,dp=pp-p,pmax=Math.max(Math.abs(p),Math.abs(pp),.001);
 if(Math.abs(p)>1e-9)g+=moArrowSvg(150,344,150+Math.sign(p)*Math.abs(p)/pmax*120,344,'#059669','p','初动量，方向与初速度相同。',0,17,4);
 if(Math.abs(pp)>1e-9)g+=moArrowSvg(530,344,530+Math.sign(pp)*Math.abs(pp)/pmax*120,344,'#7c3aed','p′','末动量，方向与末速度相同。',0,17,4);
 g+=xText(340,392,si<=0?'未发生碰撞：Δp 不适用':'Δp = p′ − p = '+moSF(dp,3)+' kg·m/s','th','middle',si<=0?'撞墙前速率为 0，没有碰撞，也就没有碰后动量和动量变化量。':'负号表示 Δp 的方向与向右的正方向相反。');
 if(si<=0)g+=xText(340,112,'撞墙前速率为 0：不会撞墙','th','middle','调大撞墙前速率后再观察；此时弹回速率不参与计算。');
 else if(soIn>si+1e-9)g+=xText(340,112,'被动墙模型：弹回速率按撞墙前速率封顶','tm','middle','若要弹回更快，需要额外能量输入，本实验台不模拟这种情境。');
 $('xscene').innerHTML=g;
}
function renderWallReadout(){
 const m=+$('moWM').value,si=+$('moWin').value,soIn=+$('moWout').value,dir=moWDir;
 if(si<=0){
  $('readout').innerHTML=moMetrics([
   ['初速度 v','0 m/s','撞墙前速率为 0，钢球静止。'],
   ['碰撞状态','未发生碰撞','没有撞墙，弹回速率不参与计算。'],
   ['初动量 p','0 kg·m/s','静止钢球的动量为 0。'],
   ['末速度 v′','未发生碰撞','不存在碰撞后的速度。'],
   ['末动量 p′','未发生碰撞','不存在碰撞后的动量。'],
   ['Δp = p′−p','未发生碰撞','没有碰撞时 Δp 不适用。']
  ]);
  return;
 }
 const so=Math.min(soIn,si),vi=dir*si,vf=-dir*so,p=m*vi,pp=m*vf,dp=pp-p;
 const capTip=soIn>si+1e-9?'被动墙模型中弹回速率不能超过撞墙前速率，这里按封顶值计算。':'弹回方向与撞墙前相反。';
 $('readout').innerHTML=moMetrics([
  ['初速度 v',moSF(vi,2)+' m/s','向右为正；向左撞墙时初速度为负。'],
  ['末速度 v′',moSF(vf,2)+' m/s',capTip],
  ['初动量 p',moSF(p,3)+' kg·m/s','p=mv。'],
  ['末动量 p′',moSF(pp,3)+' kg·m/s','p′=mv′。'],
  ['Δp = p′−p',moSF(dp,3)+' kg·m/s','末动量减初动量。'],
  ['Δp 方向',dp>0?'水平向右':dp<0?'水平向左':'无变化','正号向右，负号向左；这是相对所选正方向而言。']
 ]);
}
function updateMoOutputs(){
 $('moOm1').textContent=(+$('moM1').value).toFixed(3)+' kg';
 $('moOm2').textContent=(+$('moM2').value).toFixed(3)+' kg';
 $('moOv1').textContent=moCtrlSF(+$('moV1').value)+' m/s';
 $('moOv2').textContent=moCtrlSF(+$('moV2').value)+' m/s';
 $('moOwm').textContent=(+$('moWM').value).toFixed(3)+' kg';
 $('moOwin').textContent=(+$('moWin').value).toFixed(1)+' m/s';
 $('moOwout').textContent=(+$('moWout').value).toFixed(1)+' m/s';
}
function renderMoReadout(){updateMoOutputs();if(moMode==='collision')renderCollisionReadout();else renderWallReadout()}
function moFrame(now){if(moMode==='collision')renderCollision(now);else renderWall(now);requestAnimationFrame(moFrame)}
function moSetMode(mode){
 moMode=mode;moStart=performance.now();
 [...$('moModes').children].forEach(b=>b.classList.toggle('on',b.dataset.momode===mode));
 document.querySelectorAll('.mo-collision').forEach(el=>el.classList.toggle('hidden',mode!=='collision'));
 document.querySelectorAll('.mo-wall').forEach(el=>el.classList.toggle('hidden',mode!=='wall'));
 renderMoReadout();
}
function moSetInputs(vals){
 for(const[id,v]of Object.entries(vals)){$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))}
}
function initExplorer(){
 $('moModes').onclick=e=>{const b=e.target.closest('[data-momode]');if(b)moSetMode(b.dataset.momode)};
 $('moModels').onclick=e=>{const b=e.target.closest('[data-momodel]');if(!b)return;moModel=b.dataset.momodel;moMeasuredV=null;moStart=performance.now();[...$('moModels').children].forEach(x=>x.classList.toggle('on',x===b));renderMoReadout()};
 $('moWDirs').onclick=e=>{const b=e.target.closest('[data-mowdir]');if(!b)return;moWDir=+b.dataset.mowdir;moStart=performance.now();[...$('moWDirs').children].forEach(x=>x.classList.toggle('on',x===b));renderMoReadout()};
 ['moM1','moM2','moV1','moV2','moWM','moWin','moWout'].forEach(id=>$(id).addEventListener('input',()=>{
  if(id==='moWin'||id==='moWout'){
   const si=+$('moWin').value;
   if(+$('moWout').value>si)$('moWout').value=si.toFixed(1);
  }
  if(['moM1','moM2','moV1','moV2'].includes(id))moMeasuredV=null;
  moStart=performance.now();renderMoReadout();
 }));
 const presets=[null,[.519,.519,.628,0,.307],[.519,.718,.656,0,.265],[.718,.519,.572,0,.321]];
 for(let k=1;k<=3;k++)$('moPreset'+k).onclick=()=>{moModel='sticky';[...$('moModels').children].forEach(x=>x.classList.toggle('on',x.dataset.momodel==='sticky'));const p=presets[k];moMeasuredV=p[4];moSetInputs({moM1:p[0],moM2:p[1],moV1:p[2],moV2:p[3]});moMeasuredV=p[4];moStart=performance.now();renderMoReadout()};
 $('moReplay').onclick=()=>{moStart=performance.now()};
 moSetMode('collision');
 requestAnimationFrame(moFrame);
}
