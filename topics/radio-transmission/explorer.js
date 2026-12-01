/* 无线电波发射接收实验台：四种波形同一时间驱动，调谐回路按 f=1/(2π√LC) 计算。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 const RED='#dc2626',BLUE='#2563eb',CYAN='#0891b2',PUR='#7c3aed',ORANGE='#ea580c',GRAY='#64748b',GREEN='#059669',DARK='#334155',PINK='#db2777';
 const st={fc:10,fs:1.2,m:.65,C:130,t:0,playing:true,hide:false,last:null};
 const LFIX=300e-6,FDEV=2.28;
 const stations=[
  {f:.63,name:'1 号台',color:BLUE},
  {f:.99,name:'2 号台',color:ORANGE},
  {f:1.35,name:'3 号台',color:PUR}
 ];
 const SPECT={x:365,y:332,w:295,h:208,left:34,right:12,top:28,bottom:76,barBottomOffset:18,barMaxH:30};
 const val=id=>+$(id).value;
 function txt(x,y,s,c='ts',a='middle',tip){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function line(x1,y1,x2,y2,c,w=2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
 function poly(points,c,w=2.5,dash=false,op=1){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
 function head(x,y,ang,c,size=6){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${c}"/>`}
 function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function tuneFreq(Cpf=st.C){return 1/(2*Math.PI*Math.sqrt(LFIX*Cpf*1e-12))}
 function responseAt(f0,fs){const q=10,dd=f0/fs-fs/f0;return 1/Math.sqrt(1+q*q*dd*dd)}
 function calc(){
  const f0=tuneFreq()/1e6,res=stations.map(s=>({...s,resp:responseAt(f0,s.f)}));
  let best=res[0];res.forEach(r=>{if(r.resp>best.resp)best=r});
  return{f0,res,best};
 }
 function sigAt(q){return Math.cos(2*Math.PI*st.fs*q)}
 function waveValue(kind,q){
  const car=Math.sin(2*Math.PI*st.fc*q),sig=sigAt(q);
  if(kind==='signal')return .78*sig;
  if(kind==='am')return .86*(1+st.m*sig)/(1+st.m)*car;
  if(kind==='fm')return .86*Math.sin(2*Math.PI*st.fc*q+(FDEV/st.fs)*Math.sin(2*Math.PI*st.fs*q));
  return .86*car;
 }
 function wavePanel(x,y,w,h,kind,label,color,note){
  const left=28,right=10,top=20,bottom=18,X=f=>x+left+f*(w-left-right),ymin=-1.05,ymax=1.05,Y=v=>y+top+(ymax-v)/(ymax-ymin)*(h-top-bottom),zy=Y(0);
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=line(X(0),zy,X(1),zy,GRAY,1,true,.65)+line(X(0),y+h-bottom,X(0),y+top,GRAY,1.1)+head(X(1),zy,0,GRAY,4.5)+head(X(0),y+top,-Math.PI/2,GRAY,4.5);
  if(kind==='am'){
   const up=[],dn=[];
   for(let k=0;k<=150;k++){const f=k/150,q=f+st.t,amp=.86*(1+st.m*sigAt(q))/(1+st.m);up.push([X(f),Y(amp)]);dn.push([X(f),Y(-amp)])}
   s+=poly(up,PINK,1.7,true,.9)+poly(dn,PINK,1.7,true,.9);
  }
  const pts=[];
  for(let k=0;k<=180;k++){const f=k/180,xx=X(f),yy=Y(waveValue(kind,f+st.t));pts.push([xx,yy])}
  s+=poly(pts,color,2.5,false,1);
  const lab=st.hide?'？':label,nt=st.hide?'':note;
  s+=txt(x+left,y+10,lab,'tm','start')+(nt?txt(x+w-right,y+10,nt,'tiny','end'):'');
  return s;
 }
 function tunerCircuit(c){
  const x=176,y=438,sc=.9,Lx=x-74*sc,Rx=x+74*sc,YT=y-56*sc,YB=y+56*sc;
  let s=`<rect x="20" y="332" width="330" height="208" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(185,350,'LC 调谐回路（L 固定，C 可变）','tm');
  s+=line(x,y-75*sc,x,YT,DARK,3.2*sc)+head(x,y-75*sc,-Math.PI/2,DARK,6);
  const lead=13*sc,gap=(YB-YT-2*lead)/5;
  /* 右支路串联电感、左支路串联可变电容，导线在元件处断开。 */
  s+=line(x,YT,Rx,YT,DARK,2.8*sc)+line(Rx,YT,Rx,YT+lead,DARK,2.8*sc);
  for(let k=0;k<5;k++){const yy=YT+lead+k*gap;s+=`<path d="M${Rx} ${yy} A${8.5*sc} ${gap/2} 0 0 1 ${Rx} ${yy+gap}" fill="none" stroke="${CYAN}" stroke-width="${2.8*sc}" stroke-linecap="round"/>`}
  s+=line(Rx,YB-lead,Rx,YB,DARK,2.8*sc)+line(Rx,YB,Lx,YB,DARK,2.8*sc);
  s+=line(Lx,YB,Lx,y+9*sc,DARK,2.8*sc)+line(Lx,y-9*sc,Lx,YT,DARK,2.8*sc)+line(Lx,YT,x,YT,DARK,2.8*sc);
  s+=line(Lx-23*sc,y-9*sc,Lx+23*sc,y-9*sc,PUR,3.8*sc)+line(Lx-23*sc,y+9*sc,Lx+23*sc,y+9*sc,PUR,3.8*sc)+line(Lx-19*sc,y+21*sc,Lx+19*sc,y-21*sc,ORANGE,2.3*sc)+head(Lx+19*sc,y-21*sc,-Math.PI/4,ORANGE,5.5);
  s+=line(x,YB,x,YB+17*sc,DARK,2.4*sc)+line(x-13*sc,YB+17*sc,x+13*sc,YB+17*sc,DARK,2.1*sc)+line(x-8*sc,YB+23*sc,x+8*sc,YB+23*sc,DARK,2)+line(x-4*sc,YB+29*sc,x+4*sc,YB+29*sc,DARK,1.8);
  s+=txt(x+14*sc,y-66*sc,'接收天线','tiny','start')+txt(Rx+13*sc,y,'L=300 μH','tiny','start')+txt(Lx-8*sc,y-38*sc,'C','tm','end')+txt(x,y+98*sc,'f₀ = 1/(2π√LC)','tiny');
  return s;
 }
 function spectrum(c){
  const {x,y,w,h,left,right,top,bottom}=SPECT,fmin=.5,fmax=1.5;
  const X=f=>x+left+(f-fmin)/(fmax-fmin)*(w-left-right),Y=v=>y+top+(1.06-v)/1.12*(h-top-bottom),base=Y(0);
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=txt(x+w/2,y+13,'选台：电谐振响应（示意）','tm');
  s+=line(X(fmin),base,X(fmax),base,GRAY,1.1)+line(X(fmin),y+h-bottom,X(fmin),y+top,GRAY,1.1)+head(X(fmax),base,0,GRAY,4.5)+head(X(fmin),y+top,-Math.PI/2,GRAY,4.5);
  stations.forEach((stn,idx)=>{
   const pts=[];
   for(let k=0;k<=110;k++){const ff=fmin+(fmax-fmin)*k/110,rr=responseAt(ff,stn.f);pts.push([X(ff),Y(Math.min(1.05,rr))])}
   s+=poly(pts,stn.color,1.9,false,.78)+txt(X(stn.f),y+top-2,stn.name,'tiny');
  });
  const tx=X(c.f0);s+=line(tx,y+top,tx,y+h-bottom,RED,2,true,.95)+head(tx,y+top,-Math.PI/2,RED,5)+txt(tx+5,y+top+19,'f₀','tiny','start');
  [.5,.63,.99,1.35,1.5].forEach(ff=>{const xx=X(ff);s+=line(xx,base-3,xx,base+3,GRAY,1)+txt(xx,y+h-bottom+13,xf(ff),'tiny')});
  const by=y+h-SPECT.barBottomOffset,bw=42,gap=45,x0=x+58;
  c.res.forEach((r,i)=>{
   const bh=(SPECT.barMaxH-2)*r.resp+2,bx=x0+i*gap;
   s+=`<rect x="${bx}" y="${by-SPECT.barMaxH}" width="${bw}" height="${SPECT.barMaxH}" rx="4" fill="var(--track)"/><rect x="${bx}" y="${by-bh}" width="${bw}" height="${bh}" rx="4" fill="${r.color}"/>${txt(bx+bw/2,by+9,(i+1)+'号','tiny')}`;
  });
  return s;
 }
 function fmtMHz(v){return v.toFixed(3)+' MHz'}
 function fmtPct(v){return(v*100).toFixed(v>.995?1:0)+'%'}
 function render(){
  const c=calc();
  let s=txt(340,18,'调制波形 + 调谐选台实验台','th','middle','上半屏四种波形由同一时间状态计算；下半屏按 LC 公式计算调谐频率。');
  s+=wavePanel(20,34,310,132,'carrier','载波','#0891b2','等幅等距');
  s+=wavePanel(350,34,310,132,'signal','信号','#db2777','低频控制量');
  s+=wavePanel(20,178,310,132,'am','调幅波 AM','#0891b2','峰高变 · 峰距匀');
  s+=wavePanel(350,178,310,132,'fm','调频波 FM','#2563eb','峰距变 · 峰高匀');
  s+=tunerCircuit(c)+spectrum(c);
  scene.innerHTML=s;
  readout.innerHTML=metric('载波频率',xf(st.fc)+' 周/屏','教学化相对单位，不是 Hz。')+metric('信号频率',xf(st.fs)+' 周/屏','信号频率远低于载波频率。')+metric('调制度 m',xf(st.m),'0.25～0.85，避免过调制。')+metric('可变电容 C',xf(st.C)+' pF','L 固定为 300 μH。')+metric('调谐频率 f₀',fmtMHz(c.f0),'按 f=1/(2π√LC)。')+metric('当前最强台',c.best.name+' · '+fmtPct(c.best.resp),'响应最高的电台；若远离所有谐振点，也可能都不强。')+metric('1 号台响应',fmtPct(c.res[0].resp),'0.63 MHz。')+metric('2 号台响应',fmtPct(c.res[1].resp),'0.99 MHz。')+metric('3 号台响应',fmtPct(c.res[2].resp),'1.35 MHz。')+metric('选台后还需','检波 / 解调','调谐输出仍是高频已调电流。');
  syncControls();
 }
 function syncControls(){
  $('rtOFc').textContent=xf(st.fc)+' 周/屏';$('rtOFs').textContent=xf(st.fs)+' 周/屏';$('rtOM').textContent=xf(st.m);$('rtOC').textContent=xf(st.C)+' pF';
  $('rtPlay').textContent=st.playing?'❚❚ 暂停':'▶ 播放';$('rtHideLabels').textContent=st.hide?'显示名称':'遮住名称';
 }
 function setC(C){st.C=Math.max(40,Math.min(300,C));$('rtC').value=String(Math.round(st.C));render()}
 function resetAll(){
  Object.assign(st,{fc:10,fs:1.2,m:.65,C:130,t:0,playing:true,hide:false});
  $('rtFc').value='10';$('rtFs').value='1.2';$('rtM').value='.65';$('rtC').value='130';render();
 }
 $('rtFc').addEventListener('input',()=>{st.fc=val('rtFc');render()});
 $('rtFs').addEventListener('input',()=>{st.fs=val('rtFs');render()});
 $('rtM').addEventListener('input',()=>{st.m=val('rtM');render()});
 $('rtC').addEventListener('input',()=>{st.C=val('rtC');render()});
 $('rtPlay').onclick=()=>{st.playing=!st.playing;syncControls()};
 $('rtReset').onclick=resetAll;
 $('rtHideLabels').onclick=()=>{st.hide=!st.hide;render()};
 document.querySelectorAll('[data-rfcenter]').forEach(b=>b.onclick=()=>{
  const f=stations[+b.dataset.rfcenter-1].f*1e6,C=1/Math.pow(2*Math.PI*f,2)/LFIX*1e12;setC(C);
 });
 window.radioTransmissionData=function(){
  const c=calc();
  return{
   carrierCycles:st.fc,signalCycles:st.fs,modulation:st.m,C:st.C,L:LFIX,tuneMHz:c.f0,
   responses:c.res.map(r=>({name:r.name,f:r.f,resp:r.resp})),strongest:c.best.name,strongestResp:c.best.resp,
   hideLabels:st.hide,amFormula:'[1+m*signal]*carrier',fmRule:'instantaneous frequency follows signal',inverse:'demodulation',detectionIsFilterOnly:false,
   stationC:stations.map(stn=>1/Math.pow(2*Math.PI*stn.f*1e6,2)/LFIX*1e12),frequencyDeviation:FDEV,beta:FDEV/st.fs,
   spectrumLayout:{...SPECT,tickCenterY:SPECT.y+SPECT.h-SPECT.bottom+13,barTopAtMax:SPECT.y+SPECT.h-SPECT.barBottomOffset-SPECT.barMaxH},
   probe:(kind,q)=>waveValue(kind,q+st.t),
   wave0:waveValue('carrier',st.t),am0:waveValue('am',st.t),fm0:waveValue('fm',st.t)
  };
 };
 render();
 function loop(ts){
  if(st.last==null)st.last=ts;
  const dt=Math.min(.05,(ts-st.last)/1000);st.last=ts;
  if(!document.hidden&&st.playing){st.t+=dt*.22;render()}
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}
