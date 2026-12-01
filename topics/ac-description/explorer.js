/* 交变电流的描述实验台：平方—平均—开方与热量累积对比。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',ORANGE='#ea580c',GRAY='#64748b',GREEN='#059669',YELLOW='#facc15',DARK='#334155';
 const R=50,CYCLE_SECONDS=5;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const st={wave:'sine',Um:311,f:50,ph:0,playing:true,last:null};
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=6){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function waveName(){return{sine:'正弦波',square:'方波',half:'半波脉动'}[st.wave]}
 function waveN(x){
  x=((x%1)+1)%1;
  if(st.wave==='square')return x<.5?1:-1;
  if(st.wave==='half')return x<.5?Math.sin(2*Math.PI*x):0;
  return Math.sin(2*Math.PI*x);
 }
 function msN(){return st.wave==='square'?1:st.wave==='half'?0.25:0.5}
 function absMeanN(){return st.wave==='square'?1:st.wave==='half'?1/Math.PI:2/Math.PI}
 function signedMeanN(){return st.wave==='half'?1/Math.PI:0}
 function rmsN(){return Math.sqrt(msN())}
 function qFrac(x){
  x=clampN(x,0,1);
  if(st.wave==='square')return x;
  if(st.wave==='half'){
   if(x>=.5)return 1;
   return (x/2-Math.sin(4*Math.PI*x)/(8*Math.PI))/.25;
  }
  return (x/2-Math.sin(4*Math.PI*x)/(8*Math.PI))/.5;
 }
 function numbers(){
  const T=1/st.f,omega=2*Math.PI*st.f,ue=st.Um*rmsN(),im=ue/R;
  return{T,omega,ue,ie:im,ratio:rmsN(),absMean:st.Um*absMeanN(),signedMean:st.Um*signedMeanN(),power:ue*ue/R,heat:ue*ue/R*T,uNow:st.Um*waveN(st.ph),msN:msN(),pNorm:(waveN(st.ph)**2)/msN(),qac:qFrac(st.ph),qdc:st.ph};
 }
 function ptsWave(n=180){const a=[];for(let k=0;k<=n;k++){const f=k/n;a.push([f,waveN(f)])}return a}
 function ptsSquare(n=180){const a=[];for(let k=0;k<=n;k++){const f=k/n,v=waveN(f);a.push([f,v*v])}return a}
 function cropPts(pts,frac){return pts.slice(0,Math.max(2,Math.ceil(pts.length*clampN(frac,0,1))))}
 function axes(x,y,w,h,title,ylabel,ymin,ymax){
  return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>${txt(x+w/2,y+12,title,'ts')}${txt(x+11,y+24,ylabel,'tiny','start')}`;
 }
 function drawUGraph(n){
  const x=22,y=35,w=310,h=160,left=42,right=10,top=24,bottom=24;
  const X=f=>x+left+f*(w-left-right),Y=v=>y+top+(1.15-v)/2.3*(h-top-bottom);
  let s=axes(x,y,w,h,'① 电压波形 u(t)','u',-1.15,1.15);
  s+=line(X(0),Y(0),X(1),Y(0),GRAY,1.3)+line(X(0),Y(-1.05),X(0),Y(1.05),GRAY,1.3);
  s+=head(X(1),Y(0),0,GRAY,5)+head(X(0),Y(1.05),-Math.PI/2,GRAY,5);
  for(const [f,lab] of [[0,'0'],[.25,'T/4'],[.5,'T/2'],[.75,'3T/4'],[1,'T']]){
   s+=line(X(f),Y(0)-3,X(f),Y(0)+3,GRAY,1)+txt(X(f),y+h-8,lab,'tiny');
  }
  const full=ptsWave(),live=cropPts(full,st.ph);
  const pp=p=>p.map(q=>[X(q[0]),Y(q[1])]).map(q=>q.join(',')).join(' ');
  s+=`<polyline points="${pp(full)}" fill="none" stroke="${CYAN}" stroke-width="2" opacity=".2"/>`;
  s+=`<polyline points="${pp(live)}" fill="none" stroke="${CYAN}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rr=rmsN(),am=absMeanN();

  s+=line(X(0),Y(1),X(1),Y(1),ORANGE,1.2,true,.35)+txt(X(1)-3,Y(1)-7,'+Um','tiny','end');
  s+=line(X(0),Y(-1),X(1),Y(-1),BLUE,1.2,true,.3)+txt(X(1)-3,Y(-1)+9,'−Um','tiny','end');
  s+=line(X(0),Y(rr),X(1),Y(rr),GREEN,2,true,.9)+txt(X(1)-3,Y(rr)-8,'U有效','tiny','end');
  s+=line(X(0),Y(am),X(1),Y(am),PUR,1.7,true,.85)+txt(X(1)-3,Y(am)+11,'绝对值平均','tiny','end');
  const pv=waveN(st.ph);
  s+=line(X(st.ph),Y(-1.05),X(st.ph),Y(1.05),ORANGE,1.2,true,.5);
  s+=`<circle cx="${X(st.ph)}" cy="${Y(pv)}" r="5" fill="${ORANGE}" stroke="var(--surface)" stroke-width="1.5"/>`;
  s+=txt(X(.04),Y(-1.02),'正负表示方向','tiny','start');
  return s;
 }
 function drawSqGraph(){
  const x=348,y=35,w=310,h=160,left=38,right=10,top=24,bottom=24;
  const X=f=>x+left+f*(w-left-right),Y=v=>y+top+(1.05-v)/1.05*(h-top-bottom);
  let s=axes(x,y,w,h,'② 先平方：u²(t)','u²/Um²',0,1.05);
  s+=line(X(0),Y(0),X(1),Y(0),GRAY,1.3)+line(X(0),Y(0),X(0),Y(1),GRAY,1.3);
  for(const [f,lab] of [[0,'0'],[.5,'T/2'],[1,'T']])s+=txt(X(f),y+h-8,lab,'tiny');
  const full=ptsSquare(),live=cropPts(full,st.ph);
  const XY=p=>p.map(q=>[X(q[0]),Y(q[1])]);
  const lp=XY(live);
  if(lp.length>1)s+=`<polygon points="${lp.map(q=>q.join(',')).join(' ')} ${X(st.ph)},${Y(0)} ${X(0)},${Y(0)}" fill="${CYAN}" opacity=".22"/>`;
  const mean=msN();
  s+=`<rect x="${X(0)}" y="${Y(mean)}" width="${X(1)-X(0)}" height="${Y(0)-Y(mean)}" fill="${GREEN}" opacity=".12"/>`;
  s+=`<polyline points="${XY(full).map(q=>q.join(',')).join(' ')}" fill="none" stroke="${CYAN}" stroke-width="2" opacity=".2"/>`;
  if(lp.length>1)s+=`<polyline points="${lp.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${CYAN}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=line(X(0),Y(mean),X(1),Y(mean),GREEN,2.4,true,.95)+txt(X(1)-4,Y(mean)-8,'周期平均','tiny','end');
  s+=line(X(0),Y(1),X(1),Y(1),ORANGE,1.2,true,.4)+txt(X(1)-4,Y(1)+10,'Um²','tiny','end');
  s+=line(X(st.ph),Y(0),X(st.ph),Y(1),ORANGE,1.2,true,.5);
  const vv=waveN(st.ph)**2;
  s+=`<circle cx="${X(st.ph)}" cy="${Y(vv)}" r="5" fill="${ORANGE}" stroke="var(--surface)" stroke-width="1.5"/>`;
  s+=txt(X(.04),Y(.06),'负半周平方后也发热','tiny','start');
  return s;
 }
 function qPoint(f){return[f,qFrac(f)]}
 function drawHeatGraph(){
  const x=22,y=226,w=420,h=174,left=42,right=12,top=24,bottom=28;
  const X=f=>x+left+f*(w-left-right),Y=v=>y+top+(1-v)*(h-top-bottom);
  let s=axes(x,y,w,h,'③ 热量累积：交流 vs 等效直流','Q/Q周期',0,1);
  s+=line(X(0),Y(0),X(1),Y(0),GRAY,1.3)+line(X(0),Y(0),X(0),Y(1),GRAY,1.3);
  for(const [f,lab] of [[0,'0'],[.5,'T/2'],[1,'T']])s+=txt(X(f),y+h-9,lab,'tiny');
  for(const v of [.5,1])s+=line(X(0),Y(v),X(1),Y(v),'var(--border)',1,true,.7)+txt(X(0)-5,Y(v),String(v),'tiny','end');
  const ac=[];for(let k=0;k<=160;k++)ac.push(qPoint(k/160));
  const acLive=cropPts(ac,st.ph);
  const xy=p=>p.map(q=>[X(q[0]),Y(q[1])]).map(q=>q.join(',')).join(' ');
  s+=`<polyline points="${xy(ac)}" fill="none" stroke="${CYAN}" stroke-width="2" opacity=".18"/>`;
  s+=`<polyline points="${xy(acLive)}" fill="none" stroke="${CYAN}" stroke-width="3.4" stroke-linecap="round"/>`;
  s+=line(X(0),Y(0),X(st.ph),Y(st.ph),GREEN,3,false,.95);
  s+=line(X(st.ph),Y(0),X(st.ph),Y(1),ORANGE,1.2,true,.45);
  s+=`<circle cx="${X(st.ph)}" cy="${Y(qFrac(st.ph))}" r="5" fill="${CYAN}" stroke="var(--surface)" stroke-width="1.5"/><circle cx="${X(st.ph)}" cy="${Y(st.ph)}" r="5" fill="${GREEN}" stroke="var(--surface)" stroke-width="1.5"/>`;
  s+=`<circle cx="${X(1)}" cy="${Y(1)}" r="5.5" fill="${PUR}" stroke="var(--surface)" stroke-width="1.5"/>`;
  s+=txt(X(1)-5,Y(1)-10,'周期末重合','tiny','end','这就是有效值定义的图像化表达。');
  s+=txt(X(.68),Y(.53),'交流累积','tiny','start')+txt(X(.68),Y(.72),'等效直流','tiny','start');
  return s;
 }
 function resistorIcon(cx,cy,glow,color,label){
  const pts=[[cx-42,cy],[cx-31,cy],[cx-23,cy-10],[cx-9,cy+10],[cx+5,cy-10],[cx+19,cy+10],[cx+27,cy],[cx+42,cy]];
  let s='';
  if(glow>.02)s+=`<circle cx="${cx}" cy="${cy}" r="${20+10*glow}" fill="${YELLOW}" opacity="${(.07+.22*glow).toFixed(2)}"/>`;
  s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${DARK}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=txt(cx,cy+27,label,'ts');
  return s;
 }
 function heatBar(x,y,frac,color,label){
  const bx=x+80,bw=70,bh=12;
  return`${txt(x+12,y,label,'tiny','start')}<rect x="${bx}" y="${y-bh/2}" width="${bw}" height="${bh}" rx="6" fill="var(--track)"/><rect x="${bx}" y="${y-bh/2}" width="${bw*frac}" height="${bh}" rx="6" fill="${color}"/>${txt(bx+bw+8,y,Math.round(frac*100)+'%','tiny','start')}`;
 }
 function drawCompare(n){
  const x=458,y=226,w=200,h=174;
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=resistorIcon(x+55,y+42,clampN(n.pNorm/2,0,1),CYAN,'交流');
  s+=resistorIcon(x+145,y+42,clampN(1/2,0,1),GREEN,'直流');
  s+=heatBar(x,y+105,n.qac,CYAN,'交流热量');
  s+=heatBar(x,y+132,n.qdc,GREEN,'直流热量');
  s+=txt(x+w/2,y+h-12,'周期末同为 100%','tiny');
  s+=txt(x+w/2,y+12,'同一电阻 R = 50 Ω','ts');
  return s;
 }
 function render(){
  const n=numbers();
  scene.innerHTML=txt(340,18,'有效值 = 与交流在相同电阻、一个周期内发热相等的直流','th','middle','动画把一个周期归一化为 5 秒，便于观察。')+drawUGraph(n)+drawSqGraph()+drawHeatGraph()+drawCompare(n);
  readout.innerHTML=metric('波形',waveName())+metric('峰值 Um',xf(st.Um)+' V')+metric('有效值 U',xf(n.ue)+' V')+metric('U有效 / Um',xf(n.ratio))+metric('绝对值平均',xf(n.absMean)+' V')+metric('周期 T',xf(n.T)+' s')+metric('角速度 ω',xf(n.omega)+' rad/s')+metric('一周期热量',xf(n.heat)+' J')+metric('瞬时电压 u',xf(n.uNow)+' V')+metric('当前周期进度',Math.round(st.ph*100)+'%');
  syncControls();
 }
 function syncControls(){
  $('adOUm').textContent=xf(st.Um)+' V';
  $('adOF').textContent=xf(st.f)+' Hz';
  $('adPlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';
 }
 function reset(){st.ph=0;st.playing=true;render()}
 function loop(ts){
  if(st.last==null)st.last=ts;
  const dt=Math.min(.05,(ts-st.last)/1000);st.last=ts;
  if(!document.hidden&&st.playing){st.ph=(st.ph+dt/CYCLE_SECONDS)%1;render()}
  requestAnimationFrame(loop);
 }
 document.querySelectorAll('[data-adwave]').forEach(b=>b.onclick=()=>{
  st.wave=b.dataset.adwave;
  document.querySelectorAll('[data-adwave]').forEach(q=>q.classList.toggle('on',q===b));
  reset();
 });
 $('adUm').addEventListener('input',()=>{st.Um=val('adUm');render()});
 $('adF').addEventListener('input',()=>{st.f=val('adF');render()});
 $('adPlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 $('adReset').onclick=reset;
 window.acDescriptionData=function(){
  const n=numbers();
  return{wave:st.wave,Um:st.Um,f:st.f,ph:st.ph,T:n.T,omega:n.omega,Ueff:n.ue,Ieff:n.ie,ratio:n.ratio,absMean:n.absMean,signedMean:n.signedMean,msN:n.msN,uNow:n.uNow,pNorm:n.pNorm,qac:n.qac,qdc:n.qdc,heat:n.heat,power:n.power,qEndAC:qFrac(1),qEndDC:1};
 };
 render();requestAnimationFrame(loop);
}
