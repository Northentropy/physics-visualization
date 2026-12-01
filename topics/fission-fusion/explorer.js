/* 核裂变与核聚变实验台：链式反应代数模拟 + 聚变点火 + 能量对比。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('ffPanel');
const RED='#dc2626',ORANGE='#f97316',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b',GOLD='#b45309';
function xt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xl(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xh(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xa(x1,y1,x2,y2,color=GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return'';const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+xh(x2,y2,Math.atan2(dy,dx),color,7)}
function xci(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xrect(x,y,w,h,fill,stroke='',rx=10,tip=''){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="1.8"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function metric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clampNum(v,a,b){return Math.max(a,Math.min(b,v))}

/* ---------- 状态 ---------- */
const st={size:50,k:3,temp:30,mass:10,gens:[1],auto:false,timer:null};
const J_EV=1.602e-13, J_ME_1KG_COAL=2.93e7;/* 1 t 标准煤=2.93e10 J → 1 kg=2.93e7 J */
const E_U235=2800*2.93e10;/* 1 kg 铀-235 ≈ 2800 t 标准煤 */
const E_D=3.58e27*J_EV;/* 1 kg 氘聚变 ≈ 3.58e27 MeV（教材习题答案） */
const TIG=8e6;/* 点火温度示意阈值（K） */

/* ---------- 链式反应 ---------- */
function captureP(){/* 铀块大小 0~100 → 中子打中铀核概率（示意映射） */
 return 0.03+0.9*Math.pow(st.size/100,1.6);
}
function nextGen(n){return Math.max(0,Math.round(n*st.k*captureP()));}
function chainSvg(){
 let s=xt(340,32,'链式反应模拟器：一代代裂变，中子在铀块里“接力”','th');
 s+=xt(340,54,'每次裂变放 '+st.k+' 个中子；铀块越大，中子越不容易逃逸','tm');
 const win=st.gens.slice(-5);/* 只显示最近 5 代，列数固定不溢出 */
 const gOff=st.gens.length-win.length;
 const cols=win.length;
 const gap=140;
 const startX=340-(cols-1)*gap/2;
 /* 代标题 */
 for(let gi=0;gi<cols;gi++){
  const g=gOff+gi,cx=startX+gi*gap,n=win[gi];
  s+=xt(cx,96,'第 '+(g+1)+' 代','ts');
  /* 铀核圆点（最多画 12 个） */
  const show=Math.min(n,12);
  for(let i=0;i<show;i++){
   const px=cx-42+(i%4)*28,py=132+Math.floor(i/4)*30;
   s+=xci(px,py,10,'#fde68a',GOLD,'铀-235 核：这一代发生裂变的铀核（示意）。');
  }
  if(n>12)s+=xt(cx+30,246,'×'+n,'th', 'start');
  s+=xt(cx,272,'裂变 '+n+' 个','tm');
  /* 中子沿箭头飞向下一代：画在两列铀核之间的空隙里 */
  if(gi<cols-1&&n>0){
   const x1=cx+48,x2=startX+(gi+1)*gap-48,nn=Math.min(n*st.k,10);
   for(let i=0;i<nn;i++){
    const nx=x1+4+(nn>1?(x2-x1-8)*i/(nn-1):0);
    s+=xci(nx,158,4,GRAY,'','中子：裂变放出，继续轰击别的铀核。',.85);
   }
   if(n*st.k>10)s+=xt((x1+x2)/2,140,'…','ts');
   s+=xa(x1,176,x2,176,CYAN,2.2,'中子飞向下一代铀核');
  }
 }
 /* 状态判定 */
 const gl=st.gens.length,last=st.gens[gl-1],prev=gl>1?st.gens[gl-2]:null;
 let verdict,color;
 if(gl>=14||(prev!==null&&last>prev*1.15&&last>50)){verdict='链式反应持续增强（超临界趋势）';color=RED}
 else if(prev!==null&&last<prev*0.85){verdict='每代裂变数下降，反应将熄灭（次临界）';color=ORANGE}
 else if(last===0){verdict='中子全部逃逸，链式反应熄灭';color=GRAY}
 else{verdict='代际基本持平（接近临界）';color=GREEN}
 s+=xrect(90,300,500,44,'var(--surface1)',color,10)+xt(340,322,verdict,'tm');
 s+=xt(340,352,'规律：每代裂变数 ≈ 上一代 × '+st.k+' × 中子俘获概率；铀块大小调的就是这个概率','ts');
 return s;
}

/* ---------- 聚变点火 ---------- */
function fusionSvg(){
 const t01=st.temp/100;
 const T=Math.pow(10,6+2*t01);/* 1e6 ~ 1e8 K 对数滑块 */
 const ignited=T>=TIG;
 const gap=ignited?44:230-140*t01;/* 温度越高两核越近 */
 let s=xt(340,392,'聚变点火：氘核与氚核要先跨过库仑斥力','th');
 const cy=452,cx1=340-gap/2,cx2=340+gap/2;
 /* 势垒示意：两核之间的“墙”；点燃后变淡表示被跨过 */
 s+=`<rect x="294" y="412" width="92" height="80" rx="8" fill="#fee2e2" stroke="${RED}" stroke-width="1.8" opacity="${ignited?0.28:1}" data-tip="${esc('两个带正电的原子核靠近时互相排斥（库仑斥力）。')}"/>`+xt(340,436,'库仑','ts')+xt(340,456,'斥力','ts');
 if(ignited){
  s+=xci(cx1,cy,20,'#bfdbfe',BLUE,'氘核')+xt(cx1,cy,'²H','th')+xci(cx2,cy,20,'#bbf7d0',GREEN,'氚核')+xt(cx2,cy,'³H','th');
  s+=xa(cx1+22,cy,cx2-22,cy,GOLD,3)+xci(340,cy,16,'#fde68a',GOLD,'','聚变发生！放出 17.6 MeV 与一个中子。',.9);
  s+=xt(340,cy+44,'²H＋³H → ⁴He＋n＋17.6 MeV','tm');
 }else{
  s+=xci(cx1,cy,20,'#bfdbfe',BLUE,'氘核：温度不够，动能不足以跨过斥力。')+xt(cx1,cy,'²H','th')+xci(cx2,cy,20,'#bbf7d0',GREEN,'氚核')+xt(cx2,cy,'³H','th');
  s+=xt(340,cy+52,'两核被斥开，无法聚合——需要更高温度','tm');
 }
 const stTxt=ignited?'温度 '+T.toExponential(1)+' K ≥ 点火温度：热运动使核“撞”到一起，发生热核反应':'温度 '+T.toExponential(1)+' K < 点火温度（约 '+(TIG/1e6)+'×10⁶ K）：核动能不够，过不去势垒';
 s+=xrect(110,540,460,40,'var(--surface1)',ignited?GREEN:ORANGE,10)+xt(340,560,stTxt,'tm');
 return s;
}

/* ---------- 能量对比 ---------- */
function energySvg(){
 const m=st.mass/10;/* 滑块 2~50 → 0.2~5.0 kg */
 const fuels=[
  {name:'煤（完全燃烧）',e:J_ME_1KG_COAL*m,c:GRAY,j:'2.93×10⁷ J/kg'},
  {name:'铀-235（完全裂变）',e:E_U235*m,c:GOLD,j:'≈2800 t 标准煤/kg'},
  {name:'氘（完全聚变）',e:E_D*m,c:CYAN,j:'3.58×10²⁷ MeV/kg'}
 ];
 let s=xt(340,606,'同样 '+m.toFixed(1)+' kg 燃料，完全释放能量对比（对数刻度）','th');
 const x0=150,maxW=400,logMin=6,logMax=16;
 fuels.forEach((f,i)=>{
  const y=648+i*46,lg=Math.log10(f.e);
  const w=maxW*(lg-logMin)/(logMax-logMin);
  s+=xt(140,y+16,f.name,'tm','end');
  s+=xrect(x0,y,w,26,f.c,'',8,'释放能量 E = '+f.e.toExponential(2)+' J');
  s+=xt(x0+w+8,y+17,f.j,'ts','start');
 });
 /* 对数轴 */
 s+=xl(x0,790,x0+maxW,790,GRAY,1.4)+xh(x0+maxW,790,0,GRAY,6);
 s+=xt(x0,806,'10⁶ J','tiny')+xt(x0+maxW*(10-logMin)/(logMax-logMin),806,'10¹⁰','tiny')+xt(x0+maxW*(14-logMin)/(logMax-logMin),806,'10¹⁴','tiny')+xt(x0+maxW,806,'10¹⁶ J','tiny','end');
 return s;
}

/* ---------- 渲染 ---------- */
function render(){
 scene.innerHTML=chainSvg()+fusionSvg()+energySvg();
 const last=st.gens[st.gens.length-1];
 const p=captureP(),growth=st.k*p;
 const T=Math.pow(10,6+2*st.temp/100);
 readout.innerHTML=
  metric('本代裂变铀核数',String(last),'第 '+st.gens.length+' 代；期望下一代 ≈ '+Math.round(last*growth)+' 个。')+
  metric('中子俘获概率',p.toFixed(2),'由铀块大小映射（示意）；临界条件：每代中子数 × 俘获概率 ≈ 1。')+
  metric('增长因子',growth.toFixed(2),'>1 趋势增强，<1 趋势熄灭；当前 '+(growth>1?'铀块偏大':'铀块偏小')+'。')+
  metric('聚变温度',T.toExponential(1)+' K','点火阈值约 '+(TIG/1e6)+'×10⁶ K；'+(T>=TIG?'已点燃':'未点燃')+'。')+
  metric('燃料质量',(st.mass/10).toFixed(1)+' kg','三种燃料按同一质量比较。');
 panel.innerHTML='<h3>这三个实验台在讲什么？</h3>链式反应的关键是“中子接力”：每次裂变放出的中子若能打中别的铀核，反应就一代接一代；铀块太小，中子容易跑出块外（逃逸），反应会熄灭——能持续下去的最小体积叫临界体积。聚变则相反：氘核和氚核要先克服库仑斥力，只有温度足够高、核动能足够大才“撞”到一起，所以叫热核反应。右下能量账说明为什么核能这么诱人：同样 1 kg，氘聚变放能约为铀-235 裂变的 7 倍、约为煤燃烧的 2000 万倍（2×10⁷ 倍）——但聚变的“点火”条件至今没有在装置里稳定实现。';
}
function sync(){
 $('ffOSize').textContent=st.size;
 $('ffOT').textContent=Math.pow(10,6+2*st.temp/100).toExponential(1)+' K';
 $('ffOMass').textContent=(st.mass/10).toFixed(1)+' kg';
 $('ffGen').textContent=st.auto?'停止自动':'推进一代';
 render();
}
$('ffSize').addEventListener('input',e=>{st.size=+e.target.value;sync()});
$('ffTemp').addEventListener('input',e=>{st.temp=+e.target.value;sync()});
$('ffMass').addEventListener('input',e=>{st.mass=+e.target.value;sync()});
document.querySelectorAll('[data-ffk]').forEach(b=>b.onclick=()=>{st.k=+b.dataset.ffk;sync()});
$('ffGen').onclick=()=>{
 if(st.auto)return stopAuto();
 st.gens.push(nextGen(st.gens[st.gens.length-1]));
 if(st.gens.length>14)st.gens=st.gens.slice(-14);
 sync();
};
$('ffReset').onclick=()=>{stopAuto();st.gens=[1];sync()};
function stopAuto(){st.auto=false;if(st.timer){clearInterval(st.timer);st.timer=null}}
$('ffAuto').onclick=()=>{
 if(st.auto){stopAuto();sync();return}
 st.auto=true;sync();
 st.timer=setInterval(()=>{
  st.gens.push(nextGen(st.gens[st.gens.length-1]));
  if(st.gens.length>14)st.gens=st.gens.slice(-14);
  if(st.gens[st.gens.length-1]===0||st.gens.length>=14){stopAuto()}
  sync();
 },650);
};
sync();
window.fissionFusionData=function(){
 const p=captureP(),T=Math.pow(10,6+2*st.temp/100),m=st.mass/10;
 return{
  chain:{size:st.size,kPerFission:st.k,captureProb:+p.toFixed(3),growthFactor:+(st.k*p).toFixed(3),
   generations:st.gens.slice(),lastFissions:st.gens[st.gens.length-1],
   criticalWhen:'k × p ≈ 1',subcritical:'铀块小、中子俘获概率低，代数递减直至熄灭',
   supercritical:'铀块大、中子俘获概率高，代数递增（直至燃料耗尽或失控）'},
  fusion:{temperatureK:+T.toExponential(3),ignitionTemp:Math.round(TIG),ignited:T>=TIG,
   reason:'库仑斥力需要核动能足够大；加热到高温是热核反应的条件',equation:'²H+³H→⁴He+n+17.6 MeV'},
  energy:{massKg:m,
   coal:{j:J_ME_1KG_COAL*m,tStdCoal:m*1e-3},
   u235:{j:E_U235*m,tStdCoal:m*2800},
   deuterium:{j:E_D*m,mev:3.58e27*m},
   ratios:{dOverU:E_D/E_U235,dOverCoal:E_D/J_ME_1KG_COAL,uOverCoal:E_U235/J_ME_1KG_COAL},
   note:'1 kg 氘聚变 ≈ 7× 1 kg 铀-235 裂变 ≈ 2×10⁷× 1 kg 煤燃烧（对数刻度）'},
  modelLimits:'俘获概率为教学示意映射；点火温度取约 8×10⁶ K 量级示意；能量数值按教材及习题答案'
 };
};
}
