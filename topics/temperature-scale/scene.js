/* 温度和温标 · 分步导览。教材边界：热力学温标只按 T=t+273.15 K 处理，不提前引入理想气体或绝对零度不可达性的细节。 */
const TS_RED='#dc2626',TS_ORANGE='#f97316',TS_YELLOW='#eab308',TS_GREEN='#059669',TS_CYAN='#0891b2',TS_BLUE='#2563eb',TS_PUR='#7c3aed',TS_GRAY='#64748b';
registerType('tsSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('tsCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
function tsT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function tsLine(x1,y1,x2,y2,color=TS_GRAY,width=1.6,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function tsHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function tsArrow(x1,y1,x2,y2,color=TS_GRAY,width=3,tip=''){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.42)*ux,by=y2-Math.min(10,len*.42)*uy;return`<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${tip?` data-tip="${esc(tip)}"`:''}/>`+tsHead(x2,y2,Math.atan2(dy,dx),color,7)}
function tsCircle(x,y,r,fill,stroke='',tip='',op=1){return`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"${stroke?` stroke="${stroke}" stroke-width="1.7"`:''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function tsPolyline(pts,color,width=3,dash=false,tip=''){return`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function tsRand(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function tsWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function tsPut(S,u,id,it,a=.1,b=.35){add(S,seg(u,a,b),id,it)}
function tsSvg(html,tip='',extra={}){return{type:'tsSvg',html,tip,x:0,y:0,w:680,h:570,...extra}}
function tsCard(x,y,w,h,rows,tip='',extra={}){return{type:'tsCard',x,y,w,h,rows,tip,...extra}}
function tsParticles(x0,y0,w,h,n,color,fast=1){
 let s='';
 for(let i=0;i<n;i++){
  const inset=8+9*fast,x=x0+inset+tsRand(i+x0)*Math.max(1,w-2*inset),y=y0+inset+tsRand(i+40+y0)*Math.max(1,h-2*inset),a=tsRand(i+80)*Math.PI*2,l=(5+tsRand(i+120)*4)*fast;
  s+=tsArrow(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,color,1.4)+tsCircle(x,y,3.6,color,'','圆点表示分子，箭头表示无规则热运动；数量和速率只作示意。',.82);
 }
 return s;
}
function tsSystemSvg(){
 let s='';
 s+=tsT(340,45,'先分清：研究对象是“系统”，周围相互作用的是“外界”','th');
 s+=`<rect x="78" y="88" width="310" height="285" rx="20" fill="#e0f2fe" stroke="${TS_CYAN}" stroke-width="2.5" stroke-dasharray="10 7" data-tip="${esc('容器中大量分子组成的对象是热力学系统。')}"/>`;
 s+=tsParticles(105,120,255,200,22,TS_BLUE,1.05);
 s+=tsT(233,112,'热力学系统','th')+tsT(233,348,'容器中大量分子组成的整体','tm');
 s+=`<rect x="445" y="105" width="150" height="72" rx="13" fill="var(--surface1)" stroke="${TS_ORANGE}" stroke-width="2"/>`+tsT(520,130,'容器','th')+tsT(520,156,'与系统相互作用','ts');
 s+=`<rect x="445" y="210" width="150" height="72" rx="13" fill="var(--surface1)" stroke="${TS_RED}" stroke-width="2"/>`+tsT(520,235,'酒精灯','th')+tsT(520,261,'向气体传热','ts');
 s+=tsArrow(445,246,390,246,TS_RED,4,'酒精灯作为外界向系统传热。')+tsT(417,226,'能量交换','tiny');
 s+=`<rect x="440" y="315" width="160" height="58" rx="13" fill="var(--surface1)" stroke="var(--border-strong)"/>`+tsT(520,340,'系统之外：外界','th')+tsT(520,363,'不是研究对象本身','ts');
 return s;
}
function tsParamsSvg(){
 let s='';
 s+=tsT(340,45,'描述系统宏观状态，需要一组状态参量','th');
 s+=`<rect x="65" y="105" width="285" height="220" rx="18" fill="#e0f2fe" stroke="${TS_CYAN}" stroke-width="2.2"/>`+tsT(207,130,'容器中的气体系统','th');
 s+=tsParticles(88,150,238,145,20,TS_BLUE,1);
 s+=`<rect x="94" y="302" width="226" height="35" rx="9" fill="var(--surface1)" stroke="${TS_BLUE}" stroke-width="1.8"/>`+tsT(207,320,'几何参量：体积 V','tm');
 const cards=[
  [475,112,'体积 V','确定系统的空间范围',TS_BLUE,'几何参量'],
  [475,222,'压强 p','描述力学作用',TS_ORANGE,'力学参量'],
  [475,332,'温度 T','描述冷热程度',TS_RED,'热学参量']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{
  s+=`<rect x="${x-105}" y="${y-43}" width="210" height="86" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+tsT(x,y-19,a,'th')+tsT(x,y+8,b,'tm')+tsT(x,y+31,c,'tiny');
 });
 s+=tsArrow(350,213,370,213,TS_GRAY,2.7)+tsArrow(350,282,370,282,TS_GRAY,2.7)+tsArrow(350,332,370,332,TS_GRAY,2.7);
 return s;
}
function tsEquilibriumSvg(){
 let s='';
 s+=tsT(340,45,'没有外界影响，经过足够长时间：状态参量达到稳定','th');
 s+=`<rect x="54" y="82" width="185" height="130" rx="16" fill="#e0f2fe" stroke="${TS_CYAN}" stroke-width="2"/>`+tsT(146,106,'被隔离的系统','th')+tsParticles(78,126,137,63,10,TS_BLUE,.9);
 s+=`<path d="M250 88 L284 122 M284 88 L250 122" stroke="${TS_RED}" stroke-width="4" stroke-linecap="round"/>`+tsT(267,140,'无外界','tm')+tsT(267,160,'影响','tm');
 const x0=300,x1=630,y0=360,top=95;
 s+=tsLine(x0,y0,x1,y0,TS_GRAY,1.5)+tsHead(x1,y0,0,TS_GRAY,6)+tsLine(x0,y0,x0,top,TS_GRAY,1.5)+tsHead(x0,top,-Math.PI/2,TS_GRAY,6);
 s+=tsT(x1-4,y0+20,'时间','tiny','end')+tsT(x0+12,top+12,'参量','tiny','start');
 const stable=500;
 const mk=(base,amp,col,label,yy)=>{
  const pts=[];
  for(let i=0;i<=100;i++){
   const x=x0+(x1-x0)*i/100;
   const calm=x>stable?1:Math.max(0,(x-x0)/(stable-x0));
   const y=base+amp*(1-calm)*Math.sin(i*.72+base)+amp*.16*(1-calm)*Math.sin(i*1.7);
   pts.push([x,y]);
  }
  s+=tsPolyline(pts,col,3,false,label+'先变化，后来不再随时间变化。曲线只作定性示意。');
  s+=tsT(x1-8,base-12,label,'tm','end');
 };
 mk(150,28,TS_BLUE,'p',150);mk(220,24,TS_ORANGE,'V',220);mk(290,25,TS_RED,'T',290);
 s+=tsLine(stable,103,stable,y0,TS_GREEN,1.7,true,.9)+tsT(stable+8,112,'达到平衡态','th','start');
 s+=tsT(456,395,'平衡态：所有状态参量都不随时间变化','th');
 return s;
}
function tsPartitionSvg(){
 let s='';
 s+=tsT(340,43,'教材开头的问题：挡板打开后，孤立容器中的气体最终会怎样？','th');
 s+=`<rect x="75" y="82" width="530" height="142" rx="17" fill="#e0f2fe" stroke="${TS_CYAN}" stroke-width="2"/>`;
 s+=tsLine(340,90,340,216,TS_GRAY,5)+`<rect x="329" y="68" width="22" height="34" rx="5" fill="${TS_GRAY}"/>`+tsT(340,61,'挡板 K','tm');
 s+=tsParticles(95,105,215,85,10,TS_BLUE,.9)+tsParticles(365,105,215,85,10,TS_PUR,.72);
 s+=tsT(205,105,'A 部分','th')+tsT(205,132,'pA、TA','tm')+tsT(475,105,'B 部分','th')+tsT(475,132,'pB、TB','tm');
 s+=tsArrow(340,236,340,267,TS_GRAY,3)+tsT(390,252,'打开挡板，容器与外界没有能量交换','tm','start');
 s+=`<rect x="75" y="278" width="530" height="132" rx="17" fill="#e0f2fe" stroke="${TS_GREEN}" stroke-width="2.4"/>`;
 s+=tsParticles(100,300,480,80,24,TS_BLUE,.95);
 s+=`<rect x="145" y="292" width="390" height="102" rx="14" fill="var(--surface)" opacity=".9" stroke="var(--border-strong)"/>`;
 s+=tsT(340,315,'最终成为一个平衡态整体','th')+tsT(340,342,'各部分压强、温度等参量达到稳定','tm')+tsT(340,369,'不是因为分子停止运动，而是宏观参量不再变化','ts');
 return s;
}
function tsHeatContactSvg(){
 let s='';
 s+=tsT(340,43,'两个温度不同的系统接触传热，状态参量会互相影响','th');
 s+=`<rect x="74" y="91" width="170" height="190" rx="14" fill="${TS_RED}" opacity=".72"/>`+`<rect x="244" y="91" width="170" height="190" rx="14" fill="${TS_BLUE}" opacity=".68"/>`;
 s+=tsT(159,119,'A：温度较高','th')+tsT(329,119,'B：温度较低','th');
 s+=tsParticles(96,145,125,105,11,TS_RED,1.25)+tsParticles(268,145,122,105,11,TS_BLUE,.72);
 for(let i=0;i<4;i++){const yy=150+i*28;s+=`<circle r="4" fill="${TS_ORANGE}" opacity=".86" data-tip="${esc('移动圆点表示能量在接触界面附近从高温系统传向低温系统；是简化示意，不是粒子穿过。')}"><animateMotion dur="2.5s" begin="${-i*.62}s" repeatCount="indefinite" path="M190 ${yy} L300 ${yy}"/></circle>`}
 s+=tsArrow(185,302,305,302,TS_ORANGE,4,'宏观净热传递方向：由温度较高的系统指向温度较低的系统。')+tsT(245,326,'热量传递方向','tm');
 const x0=470,x1=640,yt=104,yb=288;
 s+=tsLine(x0,yb,x1,yb,TS_GRAY,1.3)+tsLine(x0,yb,x0,yt,TS_GRAY,1.3)+tsT(x1-2,yb+18,'t','tiny','end')+tsT(x0-9,yt,'T','tiny','end');
 s+=tsPolyline([[x0,135],[500,150],[540,176],[580,194],[x1,203]],TS_RED,3)+tsPolyline([[x0,260],[500,245],[540,224],[580,210],[x1,203]],TS_BLUE,3);
 s+=tsLine(x0,203,x1,203,TS_GREEN,1.5,true)+tsT(555,242,'最终相等','tm');
 s+=tsT(555,104,'温度—时间示意','tm')+tsT(340,384,'各自状态参量不再变化时，两系统达到热平衡','th');
 return s;
}
function tsDynamicEquilibriumSvg(){
 let s='';
 s+=tsT(340,43,'热平衡不是“静止”：宏观稳定，微观仍在运动','th');
 s+=`<rect x="60" y="88" width="205" height="220" rx="14" fill="${TS_ORANGE}" opacity=".38" stroke="${TS_ORANGE}" stroke-width="1.8"/>`+`<rect x="265" y="88" width="205" height="220" rx="14" fill="${TS_ORANGE}" opacity=".38" stroke="${TS_ORANGE}" stroke-width="1.8"/>`;
 s+=tsT(162,113,'系统 A','th')+tsT(368,113,'系统 B','th')+tsT(265,137,'接触界面','tm');
 s+=tsParticles(82,145,160,130,12,TS_RED,1)+tsParticles(290,145,155,130,12,TS_PUR,1);
 s+=tsArrow(232,282,264,282,TS_GREEN,3,'界面两侧仍有微观能量交换。')+tsArrow(298,282,266,282,TS_GREEN,3)+tsT(265,303,'微观交换仍存在','tiny');
 s+=`<rect x="500" y="91" width="132" height="78" rx="13" fill="var(--surface1)" stroke="${TS_GREEN}" stroke-width="2"/>`+tsT(566,116,'宏观净热传递','tm')+tsT(566,143,'为 0','th');
 s+=`<rect x="500" y="195" width="132" height="78" rx="13" fill="var(--surface1)" stroke="${TS_BLUE}" stroke-width="2"/>`+tsT(566,220,'分子热运动','tm')+tsT(566,247,'不停止','th');
 s+=`<rect x="500" y="299" width="132" height="78" rx="13" fill="var(--surface1)" stroke="${TS_RED}" stroke-width="2"/>`+tsT(566,324,'状态参量','tm')+tsT(566,351,'不再变化','th');
 s+=tsT(340,420,'动态平衡：不是没有运动，而是正反效果在宏观上抵消','th','middle','“动态平衡”是对微观图景的教学阐释；教材正文强调状态参量不随时间变化。');
 return s;
}
function tsZerothLawSvg(){
 let s='';
 s+=tsT(340,43,'热平衡定律：第三个系统可以充当“裁判”','th');
 const nodes=[[150,145,'A',TS_BLUE],[530,145,'B',TS_PUR],[340,310,'C',TS_ORANGE]];
 nodes.forEach(([x,y,n,col])=>{s+=`<rect x="${x-62}" y="${y-43}" width="124" height="86" rx="15" fill="var(--surface1)" stroke="${col}" stroke-width="2.3"/>`+tsT(x,y-10,n,'th')+tsT(x,y+18,'系统','tm')});
 s+=tsLine(206,170,286,270,TS_GREEN,4)+tsT(235,218,'达到热平衡','tm','end');
 s+=tsLine(474,170,394,270,TS_GREEN,4)+tsT(448,218,'达到热平衡','tm','start');
 s+=tsLine(212,145,468,145,TS_GREEN,4,true)+tsT(340,123,'彼此也必定热平衡','th');
 s+=`<path d="M331 137 L340 145 L356 128" fill="none" stroke="${TS_GREEN}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=`<rect x="105" y="404" width="470" height="62" rx="14" fill="var(--surface1)" stroke="${TS_GREEN}" stroke-width="2"/>`+tsT(340,426,'如果 A-C 热平衡、B-C 热平衡','tm')+tsT(340,451,'那么 A-B 也必定热平衡','th');
 return s;
}
function tsTemperatureMeaningSvg(){
 let s='';
 s+=tsT(340,43,'温度：热平衡系统共同具有的热学性质','th');
 for(const [x,w,mass,col,lx] of [[180,220,'一大杯水',TS_BLUE,118],[500,130,'一小杯水',TS_CYAN,562]]){
  s+=`<path d="M${x-w/2} 112 L${x-w/2+18} 290 L${x+w/2-18} 290 L${x+w/2} 112 Z" fill="#e0f2fe" stroke="${col}" stroke-width="2"/>`;
  s+=`<rect x="${x-w/2+13}" y="174" width="${w-26}" height="103" fill="${col}" opacity=".28"/>`;
  s+=tsT(lx,137,mass,'th')+tsT(x,255,'T = 40 ℃','th');
  s+=`<rect x="${x-12}" y="84" width="24" height="110" rx="10" fill="var(--surface)" stroke="${TS_RED}" stroke-width="1.8"/>`+`<rect x="${x-5}" y="132" width="10" height="54" rx="5" fill="${TS_RED}"/>`+tsCircle(x,190,9,TS_RED,'var(--surface)','温度计示数相同，表示与被测系统热平衡后的温度相同。');
 }
 s+=tsT(340,318,'温度相同：40 ℃ = 40 ℃','th');
 s+=`<rect x="95" y="345" width="210" height="18" rx="7" fill="${TS_BLUE}" opacity=".66"/>`+`<rect x="410" y="345" width="86" height="18" rx="7" fill="${TS_CYAN}" opacity=".66"/>`;
 s+=tsT(200,382,'大水量的内能通常更大','tm')+tsT(453,382,'小水量较小','tm');
 s+=tsT(340,408,'热平衡相同的是温度，不是内能或分子总数','th','middle','内能还与物质的量、物质种类、状态等有关；这里用同种水作定性比较。')+tsT(340,436,'热量是过程量，不能说物体含有多少热量','tm');
 return s;
}
function tsThermometerSvg(){
 let s='';
 s+=tsT(340,43,'温度计为什么能测温度？先热平衡，再读随温度变化的性质','th');
 s+=`<path d="M92 132 L110 310 L275 310 L293 132 Z" fill="#e0f2fe" stroke="${TS_CYAN}" stroke-width="2"/>`+`<rect x="105" y="190" width="174" height="105" fill="${TS_CYAN}" opacity=".25"/>`+tsT(139,165,'被测液体','th');
 s+=`<rect x="178" y="82" width="27" height="196" rx="12" fill="var(--surface)" stroke="${TS_RED}" stroke-width="2"/>`+`<rect x="187" y="158" width="9" height="105" rx="4.5" fill="${TS_RED}"/>`+tsCircle(191.5,270,12,TS_RED,'var(--surface)','测温物质（例如水银）的体积随温度变化。');
 for(let i=0;i<7;i++)s+=tsLine(205,108+i*20,216,108+i*20,TS_GRAY,1);
 s+=tsArrow(132,239,165,239,TS_ORANGE,3,'温度计与被测物体接触并达到热平衡。')+tsT(140,218,'热平衡','tm');
 const rows=[[500,117,'① 与系统达到热平衡','温度计温度 = 系统温度',TS_GREEN],[500,220,'② 找随温度变化的性质','水银柱高度、气体压强、电阻等',TS_BLUE],[500,323,'③ 把性质换算成温度','预先规定零点和分度',TS_PUR]];
 rows.forEach(([x,y,a,b,col])=>{s+=`<rect x="${x-112}" y="${y-43}" width="224" height="86" rx="14" fill="var(--surface1)" stroke="${col}" stroke-width="2"/>`+tsT(x,y-14,a,'th')+tsT(x,y+17,b,'ts')});
 s+=tsT(340,421,'温度计读出的是与测温物质达到热平衡后的温度；响应需要时间','th');
 return s;
}
function tsCelsiusScaleSvg(){
 let s='';
 s+=tsT(340,43,'摄氏温标的历史规定：先定两个定点，再等分','th');
 s+=`<rect x="126" y="78" width="38" height="315" rx="17" fill="var(--surface)" stroke="${TS_RED}" stroke-width="2.2"/>`+`<rect x="140" y="148" width="10" height="225" rx="5" fill="${TS_RED}" opacity=".82"/>`+tsCircle(145,382,21,TS_RED,'var(--surface)','玻璃泡中的测温物质。');
 for(let i=0;i<=10;i++){const y=148+i*22.5;s+=tsLine(164,y,i%5?176:185,y,TS_GRAY,i%5?1.2:2)}
 s+=tsT(205,148,'100 ℃','th','start')+tsT(205,373,'0 ℃','th','start')+tsT(145,421,'0～100 ℃之间均分 100 份','tm');
 s+=`<rect x="280" y="282" width="140" height="96" rx="14" fill="#e0f2fe" stroke="${TS_CYAN}" stroke-width="2"/>`+tsT(350,306,'标准大气压下','ts')+tsT(350,334,'冰的熔点','th')+tsT(350,360,'规定为 0 ℃','tm');
 s+=`<rect x="280" y="91" width="140" height="96" rx="14" fill="var(--surface1)" stroke="${TS_RED}" stroke-width="2"/>`+tsT(350,115,'标准大气压下','ts')+tsT(350,143,'水的沸点','th')+tsT(350,169,'规定为 100 ℃','tm');
 s+=`<rect x="455" y="132" width="155" height="165" rx="15" fill="var(--surface1)" stroke="${TS_ORANGE}" stroke-width="2"/>`+tsT(532,160,'温标三要素','th')+tsT(532,194,'测温物质','tm')+tsT(532,224,'测温性质','tm')+tsT(532,254,'零点与分度','tm');
 s+=tsT(340,453,'0 ℃只是人为规定的一个刻度，不是“没有温度”','th');
 return s;
}
function tsKelvinScaleSvg(){
 let s='';
 s+=tsT(340,43,'热力学温标：热力学温度 T，单位开尔文 K','th');
 const y0=390,y1=90,Y=T=>y0-(y0-y1)*T/400;
 s+=tsT(188,70,'摄氏温度 t / ℃','th')+tsT(355,70,'热力学温度 T / K','th');
 s+=tsLine(188,y0,188,y1,TS_GRAY,3)+tsLine(355,y0,355,y1,TS_GRAY,3);
 for(let T=0;T<=400;T+=50){
  const y=Y(T);
  s+=tsLine(180,y,196,y,TS_GRAY,1.5)+tsLine(347,y,363,y,TS_GRAY,1.5);
  if(T%100===0&&T>0)s+=tsT(377,y,String(T),'tm','start');
 }
 const marks=[[0,'-273.15','0','0 K：绝对零度刻度',TS_PUR],[273.15,'0','273.15','0 ℃ 对齐 273.15 K',TS_BLUE],[373.15,'100','373.15','100 ℃ 对齐 373.15 K',TS_RED]];
 marks.forEach(([T,cval,kval,lab,col])=>{const y=Y(T);s+=tsLine(198,y,347,y,col,1.7,true,.95)+tsT(168,y,cval,'tm','end')+tsT(377,y,kval,'tm','start')+tsT(480,y,lab,'tm','start')});
 s+=`<rect x="455" y="232" width="168" height="76" rx="14" fill="var(--surface1)" stroke="${TS_GREEN}" stroke-width="2"/>`+tsT(539,256,'换算关系','tm')+tsT(539,284,'T = t + 273.15 K','th');
 s+=tsT(340,435,'开尔文写作 K，不写 °K；教材本节只给出关系，不展开推导','tm');
 return s;
}
function tsConvertSvg(){
 let s='';
 s+=tsT(340,43,'温度换算：差值等宽，零点错开','th');
 s+=`<rect x="72" y="92" width="230" height="108" rx="15" fill="var(--surface1)" stroke="${TS_BLUE}" stroke-width="2"/>`+tsT(187,120,'例 1：天气预报 27 ℃','th')+tsT(187,151,'T = (27 + 273.15) K','tm')+tsT(187,178,'= 300.15 K','th');
 s+=`<rect x="378" y="92" width="230" height="108" rx="15" fill="var(--surface1)" stroke="${TS_PUR}" stroke-width="2"/>`+tsT(493,120,'例 2：低温 2.5 K','th')+tsT(493,151,'t = (2.5 − 273.15) ℃','tm')+tsT(493,178,'= −270.65 ℃','th');
 s+=tsArrow(302,146,378,146,TS_GRAY,3)+tsArrow(378,164,302,164,TS_GRAY,3)+tsT(340,137,'双向换算','tm');
 s+=`<rect x="94" y="253" width="492" height="78" rx="15" fill="var(--surface1)" stroke="${TS_GREEN}" stroke-width="2"/>`+tsT(340,278,'表示温度差时，1 ℃ 与 1 K 相等','th')+tsT(340,306,'升高 10 ℃ 就是升高 10 K；但温度值本身要换零点','tm');
 s+=`<rect x="129" y="368" width="422" height="64" rx="14" fill="var(--surface1)" stroke="${TS_RED}" stroke-width="2"/>`+tsT(340,390,'热力学温度单位写 K，不写 °K','th')+tsT(340,416,'0 ℃不是没有温度；0 K 对应 −273.15 ℃','tm');
 return s;
}
function tsSummarySvg(){
 let s='';
 s+=tsT(340,43,'本节主线：从“状态稳定”走到“温度可量化”','th');
 const cards=[
  [165,155,'状态参量','V、p、T 描述系统状态',TS_BLUE,'无外界影响且足够久 → 平衡态'],
  [515,155,'热平衡','接触传热后参量不再变',TS_ORANGE,'动态平衡：宏观稳定，微观仍运动'],
  [165,325,'热平衡定律','都与第三系统热平衡 → 彼此热平衡',TS_GREEN,'共同热学性质叫作温度'],
  [515,325,'温标','摄氏温标与热力学温标',TS_PUR,'T = t + 273.15 K']
 ];
 cards.forEach(([x,y,a,b,col,c])=>{s+=`<rect x="${x-140}" y="${y-70}" width="280" height="140" rx="16" fill="var(--surface1)" stroke="${col}" stroke-width="2.2"/>`+tsT(x,y-38,a,'th')+tsT(x,y-8,b,'tm')+tsT(x,y+28,c,'ts')});
 s+=tsT(340,461,'判断两系统是否热平衡，看温度是否相同；不是看内能是否相同','th');
 return s;
}

chapter('1 · 状态参量与平衡态');
step(13,'研究容器中气体的热学性质时，容器中的大量分子组成的整体叫作热力学系统，简称系统；系统之外与系统发生相互作用的其他物体统称外界。把气体作为研究对象时，容器和酒精灯都属于外界。先划清系统与外界，后面讨论“有没有外界影响”才不会含糊。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'sys1',tsSvg(tsSystemSvg(),'系统与外界按教材定义划分。',{tag:'system'}),.07,.56);
 tsPut(S,u,'sys1c',tsCard(340,516,600,46,['热力学系统：大量分子组成的研究对象','外界：系统之外与系统发生相互作用的物体'],'定义按教材。',{stroke:TS_CYAN,bold:true}),.66,.94);
});
step(13,'在热学中，为确定系统的状态，需要用到一些物理量，这些物理量叫作系统的状态参量。体积 V 用来确定系统的空间范围，是几何参量；压强 p 描述力的作用，是力学参量；温度 T 描述冷热程度，是热学参量。以后讨论气体状态时，最常用的就是这三个参量。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'par2',tsSvg(tsParamsSvg(),'三类参量及作用按教材表述。',{tag:'parameters'}),.07,.57);
 tsPut(S,u,'par2c',tsCard(340,514,600,50,['状态参量：体积 V、压强 p、温度 T','V 是几何参量，p 是力学参量，T 是热学参量'],'记住每个参量描述什么。',{stroke:TS_BLUE,bold:true}),.66,.94);
});
step(14,'系统的参量常常随时间变化，这给定量描述带来困难。但在没有外界影响的情况下，只要经过足够长时间，系统内各部分的状态参量就能够达到稳定状态，这种状态叫作平衡态，否则就是非平衡态。系统处于平衡态时，所有状态参量都不随时间变化。图中的起伏曲线只作定性示意，稳定后的水平线才表示平衡态。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'eq3',tsSvg(tsEquilibriumSvg(),'参量曲线是定性示意，不是某一真实气体的数据。',{tag:'equilibrium'}),.07,.58);
 tsPut(S,u,'eq3c',tsCard(340,520,600,42,['平衡态：没有外界影响时，所有状态参量都不随时间变化'],'中学阶段主要处理平衡态。',{stroke:TS_GREEN,bold:true}),.7,.95);
});
step(14,'平衡态不是分子停下来。分子仍不停地做无规则热运动，碰撞和能量交换也一直存在；所谓稳定，是体积、压强、温度这些宏观状态参量不再随时间变化。因此，从分子动理论看，平衡态是一种动态平衡。教材开头的挡板问题中，容器与外界没有能量交换，打开挡板后气体最终会达到一个平衡态。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'mix4',tsSvg(tsPartitionSvg(),'挡板题取自教材本节引入；“动态平衡”是微观图景的教学阐释。',{tag:'partition'}),.07,.58);
 tsPut(S,u,'mix4c',tsCard(340,520,600,44,['平衡态 ≠ 静止','宏观参量稳定，微观热运动仍在继续'],'这是本节最重要的边界之一。',{stroke:TS_RED,bold:true}),.69,.95);
});

chapter('2 · 热平衡与温度');
step(14,'如果两个系统相互接触而传热，两个系统的状态参量会互相影响并分别改变。经过一段时间，各自的状态参量不再变化，就说明两个系统达到了平衡，这种平衡叫作热平衡。温度较高的系统温度降低，温度较低的系统温度升高，最终两者温度相同；图中的温度—时间曲线是定性示意。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'heat5',tsSvg(tsHeatContactSvg(),'移动圆点只表示能量传递方向，不表示粒子从一个物体穿进另一个物体。',{tag:'heat-contact'}),.07,.58);
 tsPut(S,u,'heat5c',tsCard(340,520,600,42,['热平衡：两个接触传热的系统状态参量不再变化'],'最终相同的是温度。',{stroke:TS_ORANGE,bold:true}),.7,.95);
});
step(13,'热平衡同样不是静止。达到热平衡后，宏观上没有净热传递，两个系统的状态参量不再变化；但分子热运动并没有停止，界面处仍有微观的相互作用和能量交换，只是正反效果在宏观上抵消。从分子动理论看，把“平衡”理解成动态平衡，才能同时接受“参量稳定”和“分子仍在运动”这两件事。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'dyn6',tsSvg(tsDynamicEquilibriumSvg(),'微观交换示意是教学阐释；教材正文定义落在宏观状态参量不再变化。',{tag:'dynamic-equilibrium'}),.07,.57);
 tsPut(S,u,'dyn6c',tsCard(340,516,600,46,['热平衡：宏观净热传递为 0，状态参量稳定','不是分子停止运动，也不是一切微观过程消失'],'动态平衡观点。',{stroke:TS_GREEN,bold:true}),.66,.94);
});
step(14,'实验表明：如果两个系统分别与第三个系统达到热平衡，那么这两个系统彼此之间也必定处于热平衡，这个结论称为热平衡定律，也常叫热力学第零定律。图中 A、B 都分别与 C 达到热平衡，因此不必让 A、B 直接接触，也能判断它们彼此处于热平衡。这个看似简单的传递性，正是温度可以测量的基础。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'zero7',tsSvg(tsZerothLawSvg(),'教材称“热平衡定律”；“热力学第零定律”是常用名称。',{tag:'zeroth-law'}),.07,.57);
 tsPut(S,u,'zero7c',tsCard(340,514,600,50,['A 与 C 热平衡，B 与 C 热平衡','则 A 与 B 也必定热平衡'],'热平衡定律 / 热力学第零定律。',{stroke:TS_GREEN,bold:true}),.66,.94);
});
step(14,'热平衡定律说明，两个系统处于热平衡时必定具有某个共同的热学性质，表征这一共同热学性质的物理量叫作温度。换句话说，温度是决定一个系统与另一个系统是否达到热平衡的物理量：达到热平衡的系统具有相同的温度。注意，温度相同不表示内能相同；一大杯和一小杯同温度的水，内能通常并不相同。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'temp8',tsSvg(tsTemperatureMeaningSvg(),'同种物质、同温度时，物质的量越大内能通常越大；图中只作定性比较。',{tag:'temperature-meaning'}),.07,.58);
 tsPut(S,u,'temp8c',tsCard(340,520,600,42,['温度相同 ⇔ 可以达到热平衡','温度相同 ≠ 内能相同'],'第二节易错点。',{stroke:TS_RED,bold:true}),.7,.95);
});
step(14,'温度计测量时，要先与被测系统充分接触并达到热平衡，这时温度计的温度与被测系统相同。再利用某种随温度变化的性质来指示温度，例如水银的热膨胀、气体压强随温度的变化、金属或半导体电阻随温度的变化。也就是说，温度计读数不是凭感觉，而是“热平衡 + 测温物质性质”的结果。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'thm9',tsSvg(tsThermometerSvg(),'温度计原理按教材“测温物质和测温性质”表述整理。',{tag:'thermometer'}),.07,.58);
 tsPut(S,u,'thm9c',tsCard(340,520,600,42,['温度计原理：先热平衡，再读取随温度变化的性质','所以测量需要足够的接触时间'],'常见测温性质只需举例理解。',{stroke:TS_BLUE,bold:true}),.7,.95);
});

chapter('3 · 温标与温度换算');
step(14,'要定量描述温度，必须有一套方法，这套方法就是温标。确定温标时，先选择测温物质和它用来测温的性质，再确定温度零点和分度方法。摄氏温标曾经规定：标准大气压下冰的熔点为 0 ℃，水的沸点为 100 ℃，并把 0 ℃ 到 100 ℃ 之间均匀分成 100 等份。0 ℃只是人为规定的一个刻度，不是“没有温度”。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'cel10',tsSvg(tsCelsiusScaleSvg(),'教材使用“曾经规定”的历史表述；现代科学中摄氏温标由热力学温标导出。',{tag:'celsius-scale'}),.07,.58);
 tsPut(S,u,'cel10c',tsCard(340,518,600,44,['温标 = 测温物质 + 测温性质 + 零点和分度','摄氏温标历史定点：0 ℃ 与 100 ℃'],'0 ℃不是没有温度。',{stroke:TS_ORANGE,bold:true}),.68,.95);
});
step(14,'现代科学中用得更多的是热力学温标。热力学温标表示的温度叫作热力学温度，是国际单位制中七个基本物理量之一，用符号 T 表示，单位是开尔文，简称开，符号 K。1960 年国际计量大会确定：摄氏温标由热力学温标导出，二者关系是 T = t + 273.15 K。由此可读出 T = 0 K 对应 t = −273.15 ℃，这个点叫作绝对零度刻度。教材本节没有展开绝对零度的微观含义或不可达性，本页也不提前引入理想气体细节。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'kel11',tsSvg(tsKelvinScaleSvg(),'绝对零度只按教材本节温标关系作刻度对应；不作理想气体推导或不可达性展开。',{tag:'kelvin-scale'}),.07,.58);
 tsPut(S,u,'kel11c',tsCard(340,520,600,42,['热力学温度 T，单位 K；摄氏温度 t，单位 ℃','T = t + 273.15 K'],'本节只要求掌握关系与换算。',{stroke:TS_PUR,bold:true}),.7,.95);
});
step(13,'温度换算要分清“温度值”和“温度差”。温度值的零点不同：27 ℃对应 300.15 K，2.5 K 对应 −270.65 ℃。表示温度差时可以用摄氏度代替开尔文，因为 1 ℃ 与 1 K 的间隔相等：升高 10 ℃也就是升高 10 K。写单位时注意，开尔文写作 K，不写 °K。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'conv12',tsSvg(tsConvertSvg(),'两道数值取自教材练习。',{tag:'conversion'}),.07,.57);
 tsPut(S,u,'conv12c',tsCard(340,516,600,46,['温度值：T = t + 273.15 K','温度差：ΔT 与 Δt 数值相同，1 K = 1 ℃（作温差单位）'],'两套规则不要混用。',{stroke:TS_GREEN,bold:true}),.66,.94);
});
step(13,'本节的主线是：先用体积、压强、温度等状态参量描述热力学系统；在没有外界影响时，参量稳定的状态叫平衡态；两个接触传热的系统参量不再变化时达到热平衡；热平衡定律保证温度可以作为共同热学性质；最后用摄氏温标或热力学温标把温度量化。判断热平衡看温度是否相同，不看内能是否相同；平衡态也绝不意味着微观静止。',(S,u)=>{
 tsWipe(S,u);
 tsPut(S,u,'sum13',tsSvg(tsSummarySvg(),'全节知识结构。',{tag:'summary'}),.07,.57);
 tsPut(S,u,'sum13c',tsCard(340,519,600,43,['状态参量 → 平衡态 → 热平衡 → 温度 → 温标','核心判断：热平衡时温度相同，微观运动不停止'],'收束全节。',{stroke:TS_BLUE,bold:true}),.68,.95);
});
