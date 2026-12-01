/* LC 振荡实验台：电路、能量条与 q/i 曲线由同一个无量纲振子状态计算。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',ORANGE='#ea580c',GRAY='#64748b',GREEN='#059669',DARK='var(--wire)';
 const st={L:30,C:120,d:0,x:1,j:0,tau:0,playing:true,last:null};
 const Lref=30e-6,Cref=120e-12,Tref=2*Math.PI*Math.sqrt(Lref*Cref),SLOW=12;
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
 function poly(points,c,w=2.5,dash=false,op=1){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=6){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function calc(){
  const L=st.L*1e-6,C=st.C*1e-12,T=2*Math.PI*Math.sqrt(L*C),f=1/T;
  return{L,C,T,f,beta:st.d,q:st.x,i:st.j,eq:st.x*st.x,ei:st.j*st.j,et:st.x*st.x+st.j*st.j};
 }
 function fmtExp(v){
  if(v===0)return'0 s';
  const e=Math.floor(Math.log10(Math.abs(v))),m=v/Math.pow(10,e),sup=String(e).replace(/-/g,'⁻').replace(/\d/g,ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]);
  return m.toFixed(2)+'×10'+sup+' s';
 }
 function trim3(v){return v.toPrecision(3).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}
 function fmtHz(v){if(v>=1e6)return trim3(v/1e6)+' MHz';if(v>=1e3)return trim3(v/1e3)+' kHz';return xf(v)+' Hz'}
 function deriv(x,j,b){return[j,-x-2*b*j]}
 function rk4(x,j,h,b){
  const k1=deriv(x,j,b),k2=deriv(x+k1[0]*h/2,j+k1[1]*h/2,b),k3=deriv(x+k2[0]*h/2,j+k2[1]*h/2,b),k4=deriv(x+k3[0]*h,j+k3[1]*h,b);
  return[x+h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6,j+h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6];
 }
 function advance(dt){
  const c=calc(),screenPeriod=SLOW*c.T/Tref,h=2*Math.PI*dt/screenPeriod,n=Math.max(1,Math.ceil(Math.abs(h)/.018)),hh=h/n;
  for(let k=0;k<n;k++){const r=rk4(st.x,st.j,hh,c.beta);st.x=r[0];st.j=r[1]}
  st.tau+=h;
 }
 function history(){
  const n=180,c=calc(),h=-2*Math.PI/n;
  let x=st.x,j=st.j;const arr=[{f:1,x,j}];
  for(let k=1;k<=n;k++){const r=rk4(x,j,h,c.beta);x=r[0];j=r[1];arr.unshift({f:1-k/n,x,j})}
  return arr;
 }
 function phaseFrac(){return((st.tau/(2*Math.PI))%1+1)%1}
 function stageText(){
  const f=phaseFrac(),eps=.018;
  if(f<eps||f>1-eps)return'q 正最大，i=0';
  if(Math.abs(f-.25)<eps)return'q=0，放电电流最大';
  if(Math.abs(f-.5)<eps)return'q 负最大，i=0';
  if(Math.abs(f-.75)<eps)return'q=0，反向电流最大';
  if(f<.25)return'正极性放电：电场能 → 磁场能';
  if(f<.5)return'反向充电：磁场能 → 电场能';
  if(f<.75)return'负极性放电：电场能 → 磁场能';
  return'正向充电：磁场能 → 电场能';
 }
 function circuit(c){
  const x=180,y=158,sc=.78,q=st.x,ii=st.j,L=x-92*sc,R=x+92*sc,YT=y-63*sc,YB=y+63*sc;
  let s=`<rect x="25" y="42" width="300" height="230" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(175,60,'LC 回路（同一状态）','tm');
  function wire(pts){s+=poly(pts,DARK,3*sc,false,.92)}
  wire([[L,YT],[R,YT],[R,YB],[x+35*sc,YB]]);
  wire([[x-35*sc,YB],[L,YB],[L,y+11*sc]]);wire([[L,y-11*sc],[L,YT]]);
  s+=`<line x1="${L-25*sc}" y1="${y-11*sc}" x2="${L+25*sc}" y2="${y-11*sc}" stroke="${PUR}" stroke-width="${4*sc}" stroke-linecap="round"/><line x1="${L-25*sc}" y1="${y+11*sc}" x2="${L+25*sc}" y2="${y+11*sc}" stroke="${PUR}" stroke-width="${4*sc}" stroke-linecap="round"/>`;
  const qm=Math.min(1,Math.abs(q)),sgn=q>=0?1:-1,ns=Math.round(qm*3);
  for(let k=0;k<ns;k++){const xx=L+(-17+k*17)*sc;s+=txt(xx,y-23*sc,sgn>0?'+':'−','th')+txt(xx,y+23*sc,sgn>0?'−':'+','th')}
  if(qm>.03)s+=line(L,y+(sgn>0?-7:7)*sc,L,y+(sgn>0?7:-7)*sc,PUR,2,false,.5+.45*qm)+head(L,y+(sgn>0?7:-7)*sc,sgn>0?Math.PI/2:-Math.PI/2,PUR,5*sc);
  s+=txt(L-34*sc,y-21*sc,'C','th','end')+txt(L+34*sc,y+24*sc,'q/Q0 '+xf(q),'tiny','start');
  const x0=x-35*sc,x1=x+35*sc,gap=14*sc;
  s+=poly([[x0,YB],[x0+2*sc,YB]],DARK,3*sc,false,.95)+poly([[x1-2*sc,YB],[x1,YB]],DARK,3*sc,false,.95);
  for(let k=0;k<5;k++){const cx=x0+7*sc+k*gap;s+=`<path d="M${cx-7*sc} ${YB} A${7*sc} ${9*sc} 0 0 1 ${cx+7*sc} ${YB}" fill="none" stroke="${CYAN}" stroke-width="${3*sc}" stroke-linecap="round"/>`}
  const im=Math.min(1,Math.abs(ii));
  if(im>.03){
   s+=`<path d="M${x0-4*sc} ${YB} H${x1+4*sc}" stroke="${CYAN}" stroke-width="${9*sc}" opacity="${(.08+.28*im).toFixed(2)}" stroke-linecap="round"/>`;
   const dir=ii>=0?1:-1;s+=line(x-dir*32*sc,YB-22*sc,x+dir*40*sc,YB-22*sc,CYAN,2,true,.35+.6*im)+head(x+dir*40*sc,YB-22*sc,dir>0?0:Math.PI,CYAN,5*sc);
  }
  s+=txt(x,YB+27*sc,'L','th')+txt(x,YB+45*sc,'i/Im '+xf(ii),'tiny');
  s+=line(x+35*sc,YT-16*sc,x-19*sc,YT-16*sc,GRAY,1.6,true,.9)+head(x-19*sc,YT-16*sc,Math.PI,GRAY,5*sc)+txt(x+5*sc,YT-26*sc,'i 正方向','tiny');
  if(im>.035){
   const dir=ii>=0?-1:1;s+=line(x-dir*48*sc,YT,x+dir*48*sc,YT,ORANGE,3+2.5*im*sc,false,.35+.6*im)+head(x+dir*48*sc,YT,dir>0?0:Math.PI,ORANGE,6*sc);
  }else s+=txt(x,YT+19*sc,'i = 0','ts');
  s+=txt(175,264,stageText(),'ts','middle','由当前相位判断处于放电、反向充电、反向放电或正向充电哪一段。');
  return s;
 }
 function energyPanel(c){
  let s=`<rect x="345" y="42" width="310" height="230" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(500,60,'电场能 ↔ 磁场能','tm');
  const bx=388,bw=220;
  function bar(y,frac,color,label,value){
   frac=Math.max(0,Math.min(1,frac));
   s+=`<rect x="${bx}" y="${y}" width="${bw}" height="15" rx="8" fill="var(--track)"/><rect x="${bx}" y="${y}" width="${bw*frac}" height="15" rx="8" fill="${color}"/>${txt(bx,y+29,label,'tiny','start')}${txt(bx+bw,y+29,value,'tiny','end')}`;
  }
  bar(88,c.eq,PUR,'电场能 ∝ q²',Math.round(c.eq*100)+'%');
  bar(145,c.ei,CYAN,'磁场能 ∝ i²',Math.round(c.ei*100)+'%');
  bar(202,c.et,GREEN,'总电磁能（相对初始）',Math.round(c.et*100)+'%');
  s+=txt(388,247,'理想无阻尼：总量 100% 不变；有损耗：总量下降','tiny','start');
  return s;
 }
 function graphPanel(c){
  const hist=history(),gx0=25,gy0=292,gw=630,gh=236,left=55,right=20,top=30,bottom=34;
  const X=f=>gx0+left+f*(gw-left-right);
  let maxa=1.05;hist.forEach(p=>{maxa=Math.max(maxa,Math.abs(p.x),Math.abs(p.j))});
  const ymax=maxa*1.08,Y=v=>gy0+top+(ymax-v)/(2*ymax)*(gh-top-bottom);
  let s=`<rect x="${gx0}" y="${gy0}" width="${gw}" height="${gh}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(340,gy0+16,'q-t / i-t 同步曲线（右端是现在）','tm');
  const zy=Y(0);
  s+=line(X(0),zy,X(1),zy,GRAY,1.3)+line(X(0),gy0+gh-bottom,X(0),gy0+top,GRAY,1.3)+head(X(1),zy,0,GRAY,5)+head(X(0),gy0+top,-Math.PI/2,GRAY,5);
  const ticks=[[0,'−T'],[.25,'−3T/4'],[.5,'−T/2'],[.75,'−T/4'],[1,'现在']];
  ticks.forEach(tk=>{const xx=X(tk[0]);s+=line(xx,zy-4,xx,zy+4,GRAY,1.1)+txt(xx,gy0+gh-10,tk[1],'tiny')});
  function pathFor(key){return hist.map(p=>[X(p.f),Y(Math.max(-ymax,Math.min(ymax,p[key])))]).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}
  s+=`<polyline points="${pathFor('x')}" fill="none" stroke="${PUR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pathFor('j')}" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const px=X(1);s+=line(px,gy0+top,px,gy0+gh-bottom,ORANGE,1.5,true,.8)+`<circle cx="${px}" cy="${Y(st.x)}" r="5.5" fill="${PUR}" stroke="var(--surface)" stroke-width="1.4"/><circle cx="${px}" cy="${Y(st.j)}" r="5.5" fill="${ORANGE}" stroke="var(--surface)" stroke-width="1.4"/>`;
  s+=txt(X(1)-8,gy0+16,'q/Q0 紫实线　 i/Im 橙虚线','tiny','end')+txt(gx0+10,gy0+top+8,st.d>0?'纵轴自动缩放':'纵轴 ±1','tiny','start');
  return s;
 }
 function render(){
  const c=calc();
  scene.innerHTML=txt(340,22,'LC 振荡同步观察实验台','th','middle','电路、能量和图像都使用同一个无量纲振子状态。')+circuit(c)+energyPanel(c)+graphPanel(c);
  readout.innerHTML=metric('当前阶段',stageText(),'按 q、i 的符号和大小判断。')+metric('q/Q0',xf(st.x),'上极板电荷相对初始最大值。')+metric('i/Im',xf(st.j),'电流相对理想最大值；负号表示与规定正方向相反。')+metric('电场能占比',Math.round(c.eq*100)+'%','正比于 q²。')+metric('磁场能占比',Math.round(c.ei*100)+'%','正比于 i²。')+metric('总电磁能',Math.round(c.et*100)+'%','相对初始总电磁能。')+metric('周期 T',fmtExp(c.T),'按 T=2π√(LC) 计算。')+metric('频率 f',fmtHz(c.f),'f=1/T。')+metric('L × C',xf(st.L)+' μH × '+xf(st.C)+' pF','单位代入公式时要换成 H 和 F。')+metric('动画周期比例',xf(c.T/Tref),'以 L=30 μH、C=120 pF 为 1；动画快慢按这个比例变化。');
  syncControls();
 }
 function syncControls(){
  $('lcOL').textContent=xf(st.L)+' μH';$('lcOC').textContent=xf(st.C)+' pF';$('lcOD').textContent=xf(st.d);
  $('lcPlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';
 }
 function stopAtPhase(ph){
  const amp=Math.max(.05,Math.sqrt(st.x*st.x+st.j*st.j));
  st.x=amp*Math.cos(ph);st.j=-amp*Math.sin(ph);st.tau=ph;st.playing=false;render();
 }
 function resetAll(){
  Object.assign(st,{L:30,C:120,d:0,x:1,j:0,tau:0,playing:true});
  $('lcL').value='30';$('lcC').value='120';$('lcD').value='0';render();
 }
 $('lcL').addEventListener('input',()=>{st.L=val('lcL');render()});
 $('lcC').addEventListener('input',()=>{st.C=val('lcC');render()});
 $('lcD').addEventListener('input',()=>{st.d=val('lcD');render()});
 $('lcPlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 $('lcQuarter').onclick=()=>stopAtPhase(Math.PI/2);
 $('lcHalf').onclick=()=>stopAtPhase(Math.PI);
 $('lcReset').onclick=resetAll;
 document.querySelectorAll('[data-lcpreset]').forEach(b=>b.onclick=()=>{
  st.L=30;st.C=b.dataset.lcpreset==='exmin'?1.2:270;st.x=1;st.j=0;st.tau=0;
  $('lcL').value='30';$('lcC').value=String(st.C);render();
 });
 window.electromagneticOscillationData=function(){
  const c=calc();
  return{L:st.L,C:st.C,damping:st.d,q:st.x,i:st.j,electric:c.eq,magnetic:c.ei,total:c.et,T:c.T,f:c.f,beta:c.beta,phase:phaseFrac(),periodRatio:c.T/Tref,textbookHigh:1/(2*Math.PI*Math.sqrt(30e-6*1.2e-12)),textbookLow:1/(2*Math.PI*Math.sqrt(30e-6*270e-12))};
 };
 render();
 function loop(ts){
  if(st.last==null)st.last=ts;
  const dt=Math.min(.05,(ts-st.last)/1000);st.last=ts;
  if(!document.hidden&&st.playing){advance(dt);render()}
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}
