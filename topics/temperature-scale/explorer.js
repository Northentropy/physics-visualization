/* 温度和温标实验台：热平衡趋同模拟 + ℃/K 双向换算。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('tsPanel');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
const st={mode:'heat',ta0:80,tb0:20,ma:1,mb:1,speed:1,time:0,ta:80,tb:20,running:false,history:[],c:27};
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xc(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}
function fmt2(v){return String(Math.round(v*100)/100)}
function eqT(){return (st.ma*st.ta0+st.mb*st.tb0)/(st.ma+st.mb)}
function lambdaHeat(){return .3*(1/st.ma+1/st.mb)/2}
function tempsAt(time){const tf=eqT(),f=Math.exp(-lambdaHeat()*time);return[tf+(st.ta0-tf)*f,tf+(st.tb0-tf)*f]}
function heatColor(t){const f=clampNum(t/100,0,1);const r=Math.round(37+220*f),g=Math.round(99+(80-99)*f),b=Math.round(235+(38-235)*f);return`rgb(${r} ${g} ${b})`}
function particles(x0,y0,w,h,n,color,fast){
 let s='';
 for(let i=0;i<n;i++){
  const inset=7+8*Math.min(1.2,fast),x=x0+inset+rnd(i+x0)*Math.max(1,w-2*inset),y=y0+inset+rnd(i+40+y0)*Math.max(1,h-2*inset),a=rnd(i+80)*Math.PI*2,l=(4+rnd(i+120)*4)*Math.min(1.2,fast);
  s+=xa(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,color,1.2)+xc(x,y,3,color,'','圆点表示分子，箭头长短只定性表示热运动强弱。',.78);
 }
 return s;
}
function resetHeat(){
 st.running=false;st.time=0;st.ta=st.ta0;st.tb=st.tb0;st.history=[{time:0,ta:st.ta,tb:st.tb}];
 $('tsStart').textContent='▶ 开始';
}
function renderHeat(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const tf=eqT(),diff=st.ta-st.tb,balanced=Math.abs(diff)<.02||Math.abs(st.ta0-st.tb0)<1e-9&&st.time===0;
 const wA=70+30*st.ma,wB=70+30*st.mb,xi=275,xA0=xi-wA,xB1=xi+wB;
 let s=xt(340,25,'热平衡模拟：高温物体降温，低温物体升温，最终温度相同','th');
 s+=xt(210,52,'同种物质、与外界绝热的教学模型','ts');
 /* 两个接触物体 */
 s+=`<rect x="${xA0}" y="82" width="${wA}" height="150" rx="13" fill="${heatColor(st.ta)}" opacity=".76" stroke="${RED}" stroke-width="1.7"/>`;
 s+=`<rect x="${xi}" y="82" width="${wB}" height="150" rx="13" fill="${heatColor(st.tb)}" opacity=".76" stroke="${BLUE}" stroke-width="1.7"/>`;
 s+=xl(xi,82,xi,232,GRAY,2.2,false,.9,'两物体接触界面。');
 s+=particles(xA0+7,104,Math.max(10,wA-14),93,9,RED,.6+st.ta/70)+particles(xi+7,104,Math.max(10,wB-14),93,9,BLUE,.6+st.tb/70);
 s+=xt((xA0+xi)/2,101,'A','th')+xt((xi+xB1)/2,101,'B','th');
 s+=xt((xA0+xi)/2,220,st.ta.toFixed(1)+' ℃','th')+xt((xi+xB1)/2,220,st.tb.toFixed(1)+' ℃','th');
 if(Math.abs(diff)>=.02){
  const leftHot=st.ta>st.tb,y=251;
  const ax1=leftHot?xi-78:xi+78,ax2=leftHot?xi+78:xi-78;
  s+=xa(ax1,y,ax2,y,ORANGE,4,'宏观热量传递方向总是从温度较高的一侧到温度较低的一侧。');
  s+=xt(xi,y+20,'热量：高温 → 低温','tm');
 }else{
  s+=xt(xi,251,'无宏观净热传递','th');
  s+=xt(xi,272,'热平衡：温度相同，微观运动仍继续','tiny');
 }
 /* 内能相对条：未达热平衡前灰化，达到同温后才用于比较质量影响 */
 const ia=balanced?1:.32,caA=balanced?RED:GRAY,caB=balanced?BLUE:GRAY;
 s+=xt(83,304,balanced?'达到同温后，内能相对多少':'尚未平衡：内能相对条先灰化，平衡后再比较',balanced?'tm':'ts','start','同种物质、同温度、同状态时，内能近似随物质的量增大而增大；这里只比较质量影响。');
 const bw=120,xb=105;
 s+=xt(76,329,'A','tm','end')+`<rect x="${xb}" y="318" width="${bw}" height="15" rx="6" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${xb}" y="318" width="${bw*st.ma/3}" height="15" rx="6" fill="${caA}" opacity="${(.68*ia).toFixed(2)}"/>`+xt(xb+bw+8,326,st.ma.toFixed(1)+' kg','ts','start');
 s+=xt(76,358,'B','tm','end')+`<rect x="${xb}" y="347" width="${bw}" height="15" rx="6" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${xb}" y="347" width="${bw*st.mb/3}" height="15" rx="6" fill="${caB}" opacity="${(.68*ia).toFixed(2)}"/>`+xt(xb+bw+8,355,st.mb.toFixed(1)+' kg','ts','start');
 s+=xt(240,394,balanced?'热平衡时：温度相同，内能不必相同':'尚未平衡：先看温度怎样趋同，平衡后再比较内能',balanced?'th':'tm','middle','温度相同不推出内能相同；内能还与质量、物质种类和状态有关。');
 /* 温度—时间图 */
 const gx0=470,gx1=650,gy0=382,gy1=74;
 const X=tm=>gx0+(gx1-gx0)*tm/Math.max(18,st.time,1);
 const Y=tv=>gy0-(gy0-gy1)*tv/100;
 s+=`<rect x="448" y="55" width="205" height="349" rx="15" fill="var(--surface1)" stroke="var(--border-strong)" opacity=".7"/>`;
 s+=xt(550,74,'温度—时间','th');
 s+=xl(gx0,gy0,gx1,gy0,GRAY,1.2)+xl(gx0,gy0,gx0,gy1+20,GRAY,1.2);
 for(const tv of [0,25,50,75,100]){s+=xl(gx0-4,Y(tv),gx0,Y(tv),GRAY,1)+xt(gx0-9,Y(tv),String(tv),'tiny','end')}
 s+=xt(gx1-2,gy0+16,'模型时间','tiny','end')+xt(gx0-29,gy1+22,'t/℃','tiny');
 s+=xl(gx0,Y(tf),gx1,Y(tf),GREEN,1.6,true,.9,'理论平衡温度，由能量守恒和质量加权得到。')+xt(gx1-3,Y(tf)-10,'平衡温度 '+tf.toFixed(1)+' ℃','tiny','end');
 const hp=st.history;
 if(hp.length){
  const pa=hp.map(q=>[X(q.time),Y(q.ta)]),pb=hp.map(q=>[X(q.time),Y(q.tb)]);
  s+=`<polyline points="${pa.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${RED}" stroke-width="3" data-tip="${esc('A 物体温度曲线。')}"/>`;
  s+=`<polyline points="${pb.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3" data-tip="${esc('B 物体温度曲线。')}"/>`;
 }
 s+=xl(gx0+8,96,gx0+28,96,RED,3)+xt(gx0+35,96,'A','tiny','start')+xl(gx0+62,96,gx0+82,96,BLUE,3)+xt(gx0+89,96,'B','tiny','start');
 scene.innerHTML=s;
 const direction=Math.abs(diff)<.02?'无净热传递':diff>0?'A → B':'B → A';
 readout.innerHTML=metric('A 当前温度',st.ta.toFixed(2)+' ℃','高温物体温度降低。')+metric('B 当前温度',st.tb.toFixed(2)+' ℃','低温物体温度升高。')+metric('理论平衡温度',tf.toFixed(2)+' ℃','同种物质且忽略散热：按质量加权平均。')+metric('热量方向',direction,'方向由温度高低决定，不是固定从 A 到 B。')+metric('热平衡判据','温度相同','不是内能相同，也不是分子停止运动。');
 panel.innerHTML='<h3>平衡态时两个物体什么相同？</h3>相同的是温度。最终温度由能量守恒决定；在同种物质、忽略散热的简化模型中，质量越大热容量越大，温度变化越小，所以平衡温度更靠近质量较大物体的初温。达到热平衡后宏观净热传递为零，但分子热运动仍继续；若两物体质量不同，内能相对多少仍不同，因此不能说热平衡就是内能相同。';
}
function scaleTicks(maxT){
 const steps=[25,50,100,200,500,1000];
 return steps.find(v=>maxT/v<=8)||1000;
}
function renderScale(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const k=st.c+273.15,maxT=400;
 const y0=370,y1=72,Y=T=>y0-(y0-y1)*T/maxT;
 let s=xt(340,25,'摄氏温标与热力学温标：间隔相同，零点错开 273.15','th');
 s+=xt(205,52,'摄氏温度 t / ℃','th')+xt(375,52,'热力学温度 T / K','th');
 s+=xl(205,y0,205,y1,GRAY,3)+xl(375,y0,375,y1,GRAY,3);
 const stepT=scaleTicks(maxT);
 for(let T=0;T<=maxT+.001;T+=stepT){
  const y=Y(T);
  s+=xl(197,y,213,y,GRAY,1.3)+xl(367,y,383,y,GRAY,1.3);
  if(T>0&&Math.abs(T-k)>8)s+=xt(397,y,String(Math.round(T)),'tiny','start');
 }
 for(const [T,cval,kval,lab,col] of [[0,'−273.15','0','0 K 对齐 −273.15 ℃',PUR],[273.15,'0','273.15','0 ℃ 对齐 273.15 K',BLUE],[373.15,'100','373.15','100 ℃ 对齐 373.15 K',RED]]){
  if(T<=maxT){const y=Y(T);s+=xl(213,y,367,y,col,1.5,true,.85)+xt(184,y,cval,'tiny','end')+xt(397,y,kval,'tiny','start')+xt(452,y,lab,'tiny','start')}
 }
 if(k<=maxT){
  const cy=Y(k),py=Math.max(y1+8,cy-14),ty=Math.max(y1+22,cy);
  s+=`<rect x="258" y="${py}" width="70" height="28" rx="10" fill="${ORANGE}" opacity=".88"/>`+xt(293,ty,fmt2(st.c)+' ℃','th','middle','当前摄氏温度。')+xa(328,ty,367,ty,ORANGE,2.7)+`<rect x="384" y="${py}" width="64" height="28" rx="10" fill="${ORANGE}" opacity=".88"/>`+xt(416,ty,fmt2(k)+' K','tm','middle','当前热力学温度。');
 }else{
  s+=`<rect x="228" y="142" width="124" height="62" rx="12" fill="${ORANGE}" opacity=".88"/>`+xt(290,165,'超出图示范围','th')+xt(290,190,'换算读数看下方','ts');
 }
 s+=`<rect x="112" y="388" width="456" height="30" rx="11" fill="var(--surface1)" stroke="${GREEN}" stroke-width="1.8"/>`+xt(340,403,'T = t + 273.15 K　　温度差：1 ℃ = 1 K','th');
 scene.innerHTML=s;
 const zeroNote=Math.abs(k)<.01?'当前是 0 K：绝对零度刻度；教材本节只要求温标对应，不展开微观含义。':'0 K 对应 −273.15 ℃；0 ℃不是没有温度。';
 readout.innerHTML=metric('摄氏温度 t',fmt2(st.c)+' ℃','输入左边或点击预设。')+metric('热力学温度 T',fmt2(k)+' K','开尔文写 K，不写 °K。')+metric('换算关系','T = t + 273.15 K','教材给定关系。')+metric('温度差','1 ℃ = 1 K','只有表示温度差时能这样等同。')+metric('绝对零度刻度','0 K = −273.15 ℃',zeroNote);
 panel.innerHTML='<h3>为什么温度值要加减，温度差却不用？</h3>两种温标的每一分一样宽，所以温度差数值相同；但零点位置不同，因此具体温度值要错开 273.15。比如 27 ℃对应 300.15 K，2.5 K 对应 −270.65 ℃；而升高 10 ℃就是升高 10 K。教材本节只给出摄氏温标由热力学温标导出的关系，不用理想气体外推来推导热力学温标，也不展开绝对零度不可达性的细节。';
}
function sync(){
 $('tsOTA').textContent=st.ta0+' ℃';$('tsOTB').textContent=st.tb0+' ℃';$('tsOMA').textContent=st.ma.toFixed(1)+' kg';$('tsOMB').textContent=st.mb.toFixed(1)+' kg';$('tsOSpeed').textContent=st.speed.toFixed(1)+'×';
 $('tsHeatControls').classList.toggle('hidden',st.mode!=='heat');
 $('tsScaleControls').classList.toggle('hidden',st.mode!=='scale');
 $('tsHeatBtns').classList.toggle('hidden',st.mode!=='heat');
 $('tsScaleBtns').classList.toggle('hidden',st.mode!=='scale');
 document.querySelectorAll('[data-tsmode]').forEach(q=>q.classList.toggle('on',q.dataset.tsmode===st.mode));
 if(st.mode==='scale')renderScale();else renderHeat();
}
function setHeatControl(id,key,parse=v=>+v){
 $(id).addEventListener('input',()=>{st[key]=parse($(id).value);if(key!=='speed')resetHeat();sync()});
}
setHeatControl('tsTA','ta0');setHeatControl('tsTB','tb0');setHeatControl('tsMA','ma');setHeatControl('tsMB','mb');setHeatControl('tsSpeed','speed');
document.querySelectorAll('[data-tsmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.tsmode;st.running=false;$('tsStart').textContent='▶ 开始';sync()});
$('tsStart').onclick=()=>{st.running=!st.running;$('tsStart').textContent=st.running?'❚❚ 暂停':'▶ 开始';sync()};
$('tsReset').onclick=()=>{resetHeat();sync()};
document.querySelectorAll('[data-tspair]').forEach(b=>b.onclick=()=>{
 if(b.dataset.tspair==='equal'){st.ta0=80;st.tb0=20;st.ma=1;st.mb=1}else{st.ta0=80;st.tb0=20;st.ma=2;st.mb=.5}
 $('tsTA').value=st.ta0;$('tsTB').value=st.tb0;$('tsMA').value=st.ma;$('tsMB').value=st.mb;resetHeat();sync();
});
function formatScaleInputs(){$('tsCVal').value=fmt2(st.c);$('tsKVal').value=fmt2(st.c+273.15)}
function setCelsius(v,source=''){v=clampNum(+v,-273.15,3000);if(!Number.isFinite(v))return;st.c=v;if(source!=='c')$('tsCVal').value=fmt2(v);if(source!=='k')$('tsKVal').value=fmt2(v+273.15);sync()}
function setKelvin(v,source=''){v=clampNum(+v,0,3273.15);if(!Number.isFinite(v))return;st.c=v-273.15;if(source!=='c')$('tsCVal').value=fmt2(st.c);if(source!=='k')$('tsKVal').value=fmt2(v);sync()}
$('tsCVal').addEventListener('input',()=>{if($('tsCVal').value!=='')setCelsius($('tsCVal').value,'c')});
$('tsKVal').addEventListener('input',()=>{if($('tsKVal').value!=='')setKelvin($('tsKVal').value,'k')});
$('tsCVal').addEventListener('change',formatScaleInputs);
$('tsKVal').addEventListener('change',formatScaleInputs);
$('tsCVal').addEventListener('blur',formatScaleInputs);
$('tsKVal').addEventListener('blur',formatScaleInputs);
document.querySelectorAll('[data-tscelsius]').forEach(b=>b.onclick=()=>setCelsius(b.dataset.tscelsius));
document.querySelectorAll('[data-tskelvin]').forEach(b=>b.onclick=()=>setKelvin(b.dataset.tskelvin));
setInterval(()=>{
 if(st.mode!=='heat'||!st.running)return;
 st.time+=.16*st.speed;
 const [ta,tb]=tempsAt(st.time),tf=eqT();
 st.ta=ta;st.tb=tb;
 st.history.push({time:st.time,ta,tb});
 if(st.history.length>420)st.history.shift();
 if(Math.abs(st.ta0-st.tb0)*Math.exp(-lambdaHeat()*st.time)<.05){st.ta=tf;st.tb=tf;st.running=false;$('tsStart').textContent='▶ 开始'}
 renderHeat();
},80);
window.temperatureScaleData=function(){
 const tf=eqT(),diff=st.ta-st.tb;
 return{
  mode:st.mode,beats:BEATS.length,
  heat:{
   ta0:st.ta0,tb0:st.tb0,ma:st.ma,mb:st.mb,ta:st.ta,tb:st.tb,time:st.time,finalT:tf,
   equalMassExampleFinal:(80+20)/2,heavyAExampleFinal:(2*80+.5*20)/(2+.5),
   finalEnergyConserving:Math.abs((st.ma*st.ta0+st.mb*st.tb0)-((st.ma+st.mb)*tf))<1e-9,
   currentTemperaturesEqual:Math.abs(diff)<.02,
   currentHeatDirection:Math.abs(diff)<.02?'none':diff>0?'A-to-B':'B-to-A'
  },
  scale:{celsius:st.c,kelvin:st.c+273.15}
 };
};
resetHeat();sync();
}
