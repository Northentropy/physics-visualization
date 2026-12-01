/* 互感和自感 · 分步导览。所有状态都是时间线进度 u 的函数。 */
const MS_RED='#dc2626',MS_BLUE='#2563eb',MS_B='#0891b2',MS_CUR='#7c3aed',MS_MOVE='#ea580c',MS_GRAY='#64748b',MS_COIL='#d97706',MS_GREEN='#059669',MS_YELLOW='#facc15',MS_DARK='#334155';
function msHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('msArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':msHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('msLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||MS_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||[];
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
   const x=a[0]+(p[b][0]-a[0])*r,y=a[1]+(p[b][1]-a[1])*r;
   s+=msHead(x,y,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color||MS_GRAY,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('msCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
/* 螺线管侧视：一串圆环。iron=true 时加铁芯横线；lead=true 时画贯穿导线。 */
registerType('msCoil',(it,T,o,tp)=>{
 const n=it.n||6,gap=it.gap||18,r=it.r||10,x0=it.x-(n-1)*gap/2;
 let s=`<g${o}${tp}>`;
 if(it.lead)s+=`<line x1="${it.x-(n-1)*gap/2-r-20}" y1="${it.y}" x2="${it.x+(n-1)*gap/2+r+20}" y2="${it.y}" stroke="${MS_GRAY}" stroke-width="2.5" stroke-linecap="round"/>`;
 if(it.iron)for(const dy of [-5,5])s+=`<line x1="${x0-r+2}" y1="${it.y+dy}" x2="${x0+(n-1)*gap+r-2}" y2="${it.y+dy}" stroke="#94a3b8" stroke-width="2" opacity=".75"/>`;
 for(let i=0;i<n;i++)s+=`<circle cx="${x0+i*gap}" cy="${it.y}" r="${r}" fill="none" stroke="${it.color||MS_COIL}" stroke-width="${it.width||3.4}"/>`;
 if(it.label)s+=T(it.x,it.y+r+18,it.label,'ts');
 return s+'</g>';
});
/* 灯泡：brightness 0～1，发光颜色与光晕只表示相对亮度。 */
registerType('msBulb',(it,T,o,tp)=>{
 const b=Math.max(0,Math.min(1,it.brightness??0)),r=it.r||18;
 let s=`<g${o}${tp}>`;
 if(b>.02)s+=`<circle cx="${it.x}" cy="${it.y}" r="${r+12+12*b}" fill="${MS_YELLOW}" opacity="${(.08+.22*b).toFixed(2)}"/>`;
 s+=`<circle cx="${it.x}" cy="${it.y}" r="${r}" fill="${b>.02?MS_YELLOW:'var(--surface1)'}" opacity="${(.28+.72*b).toFixed(2)}" stroke="var(--border-strong)" stroke-width="1.7"/>`;
 s+=`<path d="M${it.x-r*.55} ${it.y+r*.2} Q${it.x} ${it.y-r*.35} ${it.x+r*.55} ${it.y+r*.2}" fill="none" stroke="${MS_DARK}" stroke-width="1.5" opacity=".75"/>`;
 s+=`<line x1="${it.x-r-20}" y1="${it.y}" x2="${it.x-r}" y2="${it.y}" stroke="${MS_GRAY}" stroke-width="2.5"/><line x1="${it.x+r}" y1="${it.y}" x2="${it.x+r+20}" y2="${it.y}" stroke="${MS_GRAY}" stroke-width="2.5"/>`;
 if(it.label)s+=T(it.x,it.y+r+18,it.label,'ts');
 return s+'</g>';
});
/* 开关：open=true 时触点抬起。 */
registerType('msSwitch',(it,T,o,tp)=>{
 const len=it.len||48,x2=it.x+len,y=it.y;
 const ey=it.open?y-24:y;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><circle cx="${x2}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/><line x1="${it.x}" y1="${y}" x2="${x2-3}" y2="${ey}" stroke="${MS_GRAY}" stroke-width="3" stroke-linecap="round"/>${it.label?T(it.x+len/2,y+22,it.label,'ts'):''}</g>`;
});
/* 简化 I-t 坐标图。series: [{pts:[[x01,y01]],color,label,dash}]，x01/y01 均为 0～1。 */
registerType('msGraph',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="8" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<line x1="${x+34}" y1="${y+it.h-28}" x2="${x+it.w-10}" y2="${y+it.h-28}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=`<line x1="${x+34}" y1="${y+it.h-28}" x2="${x+34}" y2="${y+10}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=msHead(x+it.w-10,y+it.h-28,0,MS_GRAY,5)+msHead(x+34,y+10,-Math.PI/2,MS_GRAY,5);
 s+=T(x+it.w-16,y+it.h-12,it.xlabel||'t','tiny','end')+T(x+12,y+16,it.ylabel||'I','tiny','middle');
 for(const g of it.grid||[]){
  const yy=y+it.h-28-g*(it.h-42);
  s+=`<line x1="${x+34}" y1="${yy}" x2="${x+it.w-10}" y2="${yy}" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 5"/>`;
 }
 (it.series||[]).forEach((ser,idx)=>{
  const pts=(ser.pts||[]).map(p=>[x+34+p[0]*(it.w-48),y+it.h-28-p[1]*(it.h-42)]);
  if(pts.length>1)s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${ser.color}" stroke-width="${ser.width||3}" stroke-linecap="round"${ser.dash?' stroke-dasharray="6 5"':''}/>`;
  /* 图例下移，避开贴近图上沿的稳态/起始曲线。 */
  if(ser.label)s+=T(x+it.w-18,y+38+idx*20,ser.label,'ts','end');
 });
 if(it.title)s+=T(it.x,y-13,it.title,'th');
 return s+'</g>';
});
function msWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function msPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function msText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function msCard(x,y,w,h,rows,tip,extra={}){return{type:'msCard',x,y,w,h,rows,tip,...extra}}
function msArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'msArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function msWire(lines,tip,extra={}){return{type:'msLines',lines,color:MS_GRAY,width:2.7,tip,...extra}}
function msCurve(fn,n=48){const a=[];for(let i=0;i<=n;i++){const x=i/n;a.push([x,fn(x)])}return a}
function msExpRise(x){return 1-Math.exp(-4*x)}
function msExpDecay(x){return Math.exp(-4*x)}
function msCrop(pts,f){const n=Math.max(2,Math.ceil(pts.length*f));return pts.slice(0,n)}

chapter('1 · 互感：没有导线相连，能量怎样过去');
step(12,'教材“问题”：线圈 A 接手机音频输出，线圈 B 接扩音器输入，二者没有导线相连。把 A 插入 B，扩音器竟能放出手机声音。声音信号怎样穿过空气间隙？',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms1q',msCard(340,82,610,78,['教材书页40“问题”','两个线圈 A、B 之间并没有导线相连','A 插入 B 时，扩音器能听见手机声音'],'教材本节开头情境。'),.06,.2);
 msPut(S,u,'ms1phone',msCard(88,270,112,90,['手机','音频输出','变化电流'],'手机输出随声音变化的电流。',{w:112,h:90}),.18,.34);
 msPut(S,u,'ms1coilA',{type:'msCoil',x:232,y:270,n:5,gap:17,r:12,lead:true,label:'线圈 A',tip:'线圈 A 中的电流随声音信号变化。'},.28,.44);
 msPut(S,u,'ms1coilB',{type:'msCoil',x:432,y:270,n:5,gap:17,r:12,lead:true,label:'线圈 B',tip:'线圈 B 没有导线接 A，只靠近或套在 A 外。'},.38,.54);
 msPut(S,u,'ms1amp',msCard(580,270,108,90,['扩音器','输入端','发出声音'],'线圈 B 中感应出的信号送入扩音器。'),.48,.64);
 msPut(S,u,'ms1wire1',msWire([[[140,270],[172,270]]],'导线把手机信号送入线圈 A。'),.24,.38);
 msPut(S,u,'ms1wire2',msWire([[[492,270],[524,270]]],'线圈 B 接扩音器输入端。'),.48,.62);
 msPut(S,u,'ms1gap',msArrow(300,236,364,236,MS_RED,'空气间隙','A、B 之间没有导线相连。',{width:2.7,lx:8,ly:-14}),.58,.74);
 msPut(S,u,'ms1mark',msText(340,398,'没有导线，却有信号 → 靠什么相互作用？','th'),.74,.9);
 msPut(S,u,'ms1note',msText(340,514,'圆环表示线圈侧视示意图，不代表真实匝数和形状。','ts'),.88,.98);
});
step(13,'答案仍是电磁感应：A 中电流变化，产生变化的磁场；变化的磁场穿过 B，B 中磁通量变化，于是产生感应电动势。这种一个线圈在另一个线圈中感应电动势的现象叫互感。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms2a',{type:'msCoil',x:170,y:230,n:6,gap:18,r:12,lead:true,label:'线圈 A：电流 i 变化',tip:'A 的电流变化是起因。'},.08,.24);
 msPut(S,u,'ms2b',{type:'msCoil',x:500,y:230,n:6,gap:18,r:12,lead:true,label:'线圈 B：出现感应电动势',tip:'B 是另一个线圈。'},.18,.34);
 for(const yy of [190,230,270])msPut(S,u,'ms2fl'+yy,msArrow(242,yy,424,yy,MS_B,'','A 产生的变化磁场穿过 B。',{width:2.8,lineOp:.75}),.32+yy/900,.5+yy/900);
 msPut(S,u,'ms2blab',msText(333,166,'A 的磁场穿过线圈 B','tm'),.46,.6);
 msPut(S,u,'ms2i',msArrow(116,304,224,304,MS_MOVE,'i 变化','线圈 A 中的电流随时间变化。',{width:3.2,lx:8}),.5,.66);
 msPut(S,u,'ms2emf',msCard(500,374,240,72,['线圈 B','磁通量变化','→ 感应电动势'],'电磁感应定律的应用。',{stroke:MS_GREEN}),.62,.8);
 msPut(S,u,'ms2def',msCard(180,430,300,86,['互感 mutual induction','一个线圈电流变化','在另一个线圈中产生','感应电动势的现象'],'教材书页40定义。',{stroke:MS_CUR,fill:'var(--surface)'}),.72,.9);
 msPut(S,u,'ms2note',msText(340,514,'这种感应电动势叫互感电动势','tm'),.86,.98);
});
step(12,'互感能把能量从一个线圈传递到另一个线圈，所以应用很广：教材明确提到变压器就是利用互感制成的；手机无线充电也常利用互感。它也可能有害：相互靠近的电路彼此串扰，影响正常工作，就要设法减小互感。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms3left',msText(170,42,'利用：隔空传递能量','th'),.06,.18);
 msPut(S,u,'ms3c1',{type:'msCoil',x:120,y:145,n:5,gap:17,r:10,lead:true,label:'原线圈'},.16,.3);
 msPut(S,u,'ms3c2',{type:'msCoil',x:228,y:145,n:5,gap:17,r:10,lead:true,label:'副线圈'},.22,.36);
 msPut(S,u,'ms3core',{type:'msLines',lines:[[[92,132],[256,132]],[[92,158],[256,158]]],color:'#94a3b8',width:2.4,tip:'变压器中两线圈常绕在同一铁芯上，增强磁耦合。'},.28,.42);
 msPut(S,u,'ms3t1',msText(174,205,'变压器：教材明确例子','tm'),.44,.58);
 msPut(S,u,'ms3c3',{type:'msCoil',x:132,y:306,n:6,gap:18,r:10,lead:true,label:'充电座线圈'},.5,.64);
 msPut(S,u,'ms3phone',{type:'plateBlock',x:212,y:282,w:92,h:48,fill:'var(--surface1)',label:'手机'},.58,.72);
 msPut(S,u,'ms3fl',msArrow(166,282,212,282,MS_B,'','变化磁场穿过手机内接收线圈。',{width:2.6}),.66,.8);
 msPut(S,u,'ms3t2',msText(204,356,'无线充电也是互感应用','tm'),.72,.84);
 msPut(S,u,'ms3right',msCard(500,164,280,118,['有时也会碍事','任意两个相互靠近的电路','都可能发生互感','信号串到不该去的电路','就要设法减小互感'],'教材书页40。',{stroke:MS_RED}),.14,.34);
 msPut(S,u,'ms3shield',msCard(500,338,280,92,['减小思路','拉远距离、改变相对方向','减少穿过对方回路的磁通量','具体做法在后续技术课程学习'],'按教材范围只作定性说明。',{stroke:MS_GREEN}),.5,.72);
 msPut(S,u,'ms3note',msText(340,500,'互感的本质仍是：磁通量变化 → 感应电动势','th'),.82,.96);
});
step(11,'把问题反过来：线圈中电流变化时，它自己的磁场也在变化，这个变化的磁场会穿过线圈本身，于是在线圈自身激发出感应电动势。这种现象叫自感，产生的电动势叫自感电动势。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms4coil',{type:'msCoil',x:340,y:230,n:8,gap:21,r:14,lead:true,label:'同一个线圈',tip:'电流产生的磁场反过来穿过线圈本身。'},.12,.3);
 msPut(S,u,'ms4i',msArrow(230,306,450,306,MS_MOVE,'i 变化','线圈自身电流变化。',{width:3.4,lx:10}),.3,.46);
 msPut(S,u,'ms4loop1',{type:'msLines',lines:[[[260,230],[260,150],[420,150],[420,230]]],color:MS_B,width:2.4,dash:true,arrowFracs:[.45],tip:'示意：电流的磁场穿过线圈自身。'},.46,.64);
 msPut(S,u,'ms4loop2',{type:'msLines',lines:[[[280,230],[280,178],[400,178],[400,230]]],color:MS_B,width:2.2,dash:true,lineOp:.8,arrowFracs:[.45]},.52,.7);
 msPut(S,u,'ms4def',msCard(340,430,590,88,['自感 self-induction','当一个线圈中的电流变化时','它所产生的变化磁场在线圈本身激发感应电动势','这种电动势叫自感电动势'],'教材书页40定义。',{stroke:MS_CUR,fill:'var(--surface)'}),.68,.9);
 msPut(S,u,'ms4note',msText(340,514,'互感：影响“别人”；自感：影响“自己”','th'),.86,.98);
});

chapter('2 · 通电自感：电流只能逐渐增大');
step(13,'教材图2.4-1：两个灯泡 A1、A2 规格相同。A1 与线圈 L 串联成一条支路，A2 与可调电阻 R 串联成另一条支路。实验前先闭合开关，调 R 使两灯亮度相同，再调 R1 使它们正常发光，然后断开开关，准备重新接通观察。',(S,u)=>{
 msWipe(S,u);
 /* 两条并联支路 + 下方含电源和开关的第三支路；不在节点间画短路直通线。 */
 msPut(S,u,'ms5w',msWire([[[190,196],[520,196]],[[190,314],[520,314]],[[190,196],[190,314]],[[520,196],[520,314]]],'教材图2.4-1的并联支路示意。左右竖线是两条公共节点。'),.08,.24);
 msPut(S,u,'ms5ws1',msWire([[[190,314],[190,315]],[[190,385],[190,390],[250,390]]],'电源上端引线接左节点。'),.12,.26);
 msPut(S,u,'ms5ws2',msWire([[[308,390],[520,390],[520,314]]],'开关另一端接右节点。'),.14,.28);
 msPut(S,u,'ms5bat',battery(190,350,'电源。',21),.16,.3);
 msPut(S,u,'ms5sw',{type:'msSwitch',x:250,y:390,len:58,open:true,label:'S',tip:'重新接通瞬间观察两灯。'},.22,.36);
 msPut(S,u,'ms5b1',{type:'msBulb',x:286,y:196,brightness:0,label:'A1',tip:'A1 与线圈串联；开关已断开，当前不发光。'},.3,.44);
 msPut(S,u,'ms5l',{type:'msCoil',x:430,y:196,n:6,gap:17,r:10,lead:true,iron:true,label:'线圈 L',tip:'带铁芯线圈的自感明显。'},.36,.5);
 msPut(S,u,'ms5b2',{type:'msBulb',x:286,y:314,brightness:0,label:'A2',tip:'A2 与可调电阻串联；开关已断开，当前不发光。'},.42,.56);
 msPut(S,u,'ms5r',resistor(430,314,false,'R','可调电阻。先调到两灯亮度相同。'),.48,.62);
 msPut(S,u,'ms5same',msCard(340,472,560,76,['实验前的关键调节','两个灯泡规格相同；先调 R 使亮度相同','这一步保证：两支路的稳态电阻可比较','之后才重新接通，观察“亮起来的先后”'],'教材书页41演示步骤。R1 是串联总调节电阻，导览图做了简化。'),.66,.9);
 msPut(S,u,'ms5note',msText(340,526,'重点不是稳态谁亮，而是闭合瞬间谁先亮','th'),.88,.98);
});
step(13,'重新闭合开关的瞬间，线圈支路电流从无到有。穿过线圈的磁通量增大，线圈中出现自感电动势；按楞次定律，它阻碍电流增加，相当于暂时“顶着”电源。于是 A1 较慢亮起来，A2 几乎立刻达到稳定亮度。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms6w',msWire([[[190,196],[520,196]],[[190,314],[520,314]],[[190,196],[190,314]],[[520,196],[520,314]]],'闭合后的电路：两条并联支路接在左右公共节点之间。'),.06,.18);
 msPut(S,u,'ms6ws1',msWire([[[190,314],[190,315]],[[190,385],[190,390],[250,390]]],'电源支路上段。'),.08,.2);
 msPut(S,u,'ms6ws2',msWire([[[308,390],[520,390],[520,314]]],'电源支路下段。'),.09,.21);
 msPut(S,u,'ms6bat',battery(190,350,'电源。',21),.1,.22);
 msPut(S,u,'ms6sw',{type:'msSwitch',x:250,y:390,len:58,open:false,label:'S 已闭合'},.14,.26);
 msPut(S,u,'ms6b1',{type:'msBulb',x:286,y:196,brightness:.15+.65*seg(u,.5,.9),label:'A1 渐亮',tip:'线圈支路电流逐渐增加，A1 慢亮。'},.2,.34);
 msPut(S,u,'ms6l',{type:'msCoil',x:430,y:196,n:6,gap:17,r:10,lead:true,label:'L',tip:'电流增加时，线圈中出现自感电动势。'},.24,.38);
 msPut(S,u,'ms6b2',{type:'msBulb',x:286,y:314,brightness:.8,label:'A2 先亮',tip:'电阻支路几乎没有自感，电流迅速达到稳定值。'},.3,.44);
 msPut(S,u,'ms6r',resistor(430,314,false,'R','可调电阻。'),.34,.48);
 msPut(S,u,'ms6i',msArrow(210,166,500,166,MS_MOVE,'电流想增大','线圈支路电流从零开始增大。',{width:3,lx:8,ly:-8}),.42,.56);
 msPut(S,u,'ms6e',msArrow(500,242,250,242,MS_CUR,'自感电动势阻碍增大','按楞次定律，自感电动势的方向阻碍电流增加。',{width:4,lx:-10,ly:18}),.54,.74);
 msPut(S,u,'ms6lenz',msCard(340,474,560,76,['方向判断：用楞次定律','电流增大 → 自感电动势阻碍增大','“阻碍”不是反向顶住后永远不动','只是让电流上升变慢'],'教材图2.4-2。',{stroke:MS_CUR}),.76,.94);
});
step(12,'用电流传感器能直接看到：拆掉线圈时，电流几乎阶跃式升到稳定值；接上线圈时，电流从 0 开始连续上升，逐渐接近稳定值。理想 RL 电路的定量形式是指数上升，时间常数 τ=L/R：τ 越大，上升越慢。',(S,u)=>{
 msWipe(S,u);
 const rise=msCrop(msCurve(msExpRise),Math.max(.08,seg(u,.36,.95)));
 msPut(S,u,'ms7g',{type:'msGraph',x:245,y:250,w:390,h:330,title:'开关闭合后的 I–t 图像',xlabel:'t',ylabel:'I',grid:[.5,1],series:[{pts:msCurve(x=>x<.04?x*25:1,12),color:MS_GRAY,label:'无线圈：几乎立刻',dash:true,width:2.4},{pts:rise,color:MS_CUR,label:'有线圈：指数上升',width:3.6}],tip:'教学定量扩展：理想 RL 电路电流按指数规律趋近稳态。'},.1,.3);
 msPut(S,u,'ms7tau',msCard(555,164,190,104,['时间常数','τ = L / R','τ 越大上升越慢','约 3τ 后接近稳态'],'OpenStax 定量模型；教材本节只要求定性观察。',{stroke:MS_GREEN}),.4,.62);
 msPut(S,u,'ms7form',msCard(555,302,190,106,['通电过程','I = I稳态(1−e^(−t/τ))','I稳态 = 电源电压 / 支路电阻','电流不会突变'],'指数公式是教材演示的定量补充。',{stroke:MS_BLUE}),.56,.78);
 msPut(S,u,'ms7note',msText(340,500,'“逐渐”不是灯泡迟钝，是电感让电流不能突变','th'),.82,.96);
});
step(11,'通电自感中，自感电动势只是在电流增加时拖慢过程。等电流稳定后，磁通量不再变化，自感电动势消失；理想稳态下，线圈只剩导线电阻的作用。因此 A1 最终也能达到实验前调好的亮度。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms8c1',msCard(180,156,290,118,['刚闭合','电流在增加','ΔI/Δt 较大','自感电动势明显','A1 慢亮'],'暂态过程。',{stroke:MS_CUR}),.1,.3);
 msPut(S,u,'ms8c2',msCard(500,156,290,118,['稳定以后','电流不再变化','ΔI/Δt = 0','自感电动势为 0','亮度由电阻决定'],'稳态过程。',{stroke:MS_GREEN}),.22,.42);
 msPut(S,u,'ms8line',msArrow(318,156,360,156,MS_MOVE,'','从暂态走向稳态。',{width:3}),.36,.5);
 msPut(S,u,'ms8warn',msCard(340,342,560,104,['易错辨析','“阻碍增大”不是“阻止增大”','电流仍能升到稳定值','稳定后也不是线圈一直耗电发热以外的特殊阻碍','真正决定稳态电流的是欧姆电阻'],'pit：阻碍变化而非阻止变化。',{stroke:MS_RED}),.52,.76);
 msPut(S,u,'ms8note',msText(340,486,'电流不能突变，但可以变化；变化完成后自感电动势退出舞台','tm'),.8,.96);
});

chapter('3 · 断电自感：线圈临时变成电源');
step(13,'再看教材图2.4-3：线圈 L 与灯泡 A 并联，开关和电源接在干路。先闭合开关，让灯泡正常发光。此时线圈支路和灯泡支路各有稳定电流。真正的关键是：断开开关前，线圈支路的电流有多大？',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms9w',msWire([[[230,210],[500,210]],[[230,320],[500,320]],[[230,210],[230,320]],[[500,210],[500,320]]],'教材图2.4-3：线圈与灯泡并联，左右竖线是公共节点。'),.08,.24);
 msPut(S,u,'ms9ws1',msWire([[[230,320],[230,329]],[[230,399],[230,404],[300,404]]],'电源支路上段。'),.12,.26);
 msPut(S,u,'ms9ws2',msWire([[[358,404],[500,404],[500,320]]],'开关另一端接右节点。'),.14,.28);
 msPut(S,u,'ms9bat',battery(230,364,'电源。',21),.16,.3);
 msPut(S,u,'ms9sw',{type:'msSwitch',x:300,y:404,len:58,open:false,label:'S 先闭合'},.22,.34);
 msPut(S,u,'ms9coil',{type:'msCoil',x:366,y:210,n:6,gap:17,r:10,lead:true,label:'线圈 L',tip:'线圈支路有稳定电流 IL。'},.3,.44);
 msPut(S,u,'ms9bulb',{type:'msBulb',x:366,y:320,brightness:.75,label:'灯泡 A',tip:'灯泡支路有稳定电流 IA。'},.36,.5);
 msPut(S,u,'ms9il',msArrow(250,184,482,184,MS_MOVE,'IL','断开前线圈支路的稳态电流。',{width:3.3,lx:8,ly:-8}),.52,.68);
 msPut(S,u,'ms9ia',msArrow(250,346,482,346,MS_BLUE,'IA','断开前灯泡支路的稳态电流。',{width:3.3,lx:8,ly:14}),.58,.74);
 msPut(S,u,'ms9q',msCard(340,478,560,72,['先想清楚','断开前：IL 和 IA 各是多少？','若 IL > IA，断电瞬间灯泡可能更亮','若 IL ≤ IA，就不会出现“闪亮一下”'],'教材书页41思考题的核心。',{stroke:MS_CUR}),.76,.94);
});
step(13,'断开开关后，电源所在干路被切断，但线圈和灯泡仍组成闭合回路。线圈中的电流不能立刻消失；它减小会激发自感电动势，方向是阻碍减小，因此线圈像临时电源一样，让电流沿线圈—灯泡回路继续流动。通过灯泡的感应电流方向与原来相反。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms10w',msWire([[[230,210],[500,210]],[[230,320],[500,320]],[[230,210],[230,320]],[[500,210],[500,320]]],'开关断开后，线圈与灯泡仍构成闭合回路；没有再画电源支路，避免短路直通线。'),.08,.24);
 msPut(S,u,'ms10gap',msText(112,265,'电源已断开','tm','开关断开，电源不再给回路供电。'),.18,.32);
 msPut(S,u,'ms10coil',{type:'msCoil',x:366,y:210,n:6,gap:17,r:10,lead:true,label:'线圈 L',tip:'线圈电流保持原方向，逐渐减小。'},.28,.42);
 msPut(S,u,'ms10bulb',{type:'msBulb',x:366,y:320,brightness:1,label:'灯泡 A',tip:'感应电流通过灯泡的方向与原来相反。'},.34,.48);
 msPut(S,u,'ms10same',msArrow(250,184,482,184,MS_MOVE,'线圈中方向不变','自感电动势阻碍电流减小，线圈中电流保持原方向。',{width:3.4,lx:8,ly:-8}),.5,.66);
 msPut(S,u,'ms10rev',msArrow(482,346,250,346,MS_CUR,'灯泡中方向反转','回路绕行时，通过灯泡的感应电流与原来相反。',{width:3.8,lx:-10,ly:16}),.62,.8);
 msPut(S,u,'ms10src',msCard(340,474,560,76,['此时的线圈像临时电源','磁场中储存的能量释放出来','维持电流一小段时间','电流最终仍衰减到零'],'教材书页41～43。',{stroke:MS_GREEN}),.78,.94);
});
step(14,'为什么会“闪亮一下”？断开瞬间，回路电流先接续断开前的线圈电流 IL，再逐渐衰减。若 IL 大于断开前灯泡自己的电流 IA，灯泡会先比原来更亮；若 IL 不大于 IA，只会看到变暗或维持很短时间。教材图2.4-3的简化并联电路中，IL>IA 的条件等效为线圈电阻小于灯泡电阻；真实电路要严格比较两条支路的实际稳态电流；考虑灯丝非线性和支路附加电阻时不能只看线圈直流电阻。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms11cond',msCard(340,92,600,86,['“闪亮一下”的必要前提','断开前线圈支路电流 IL','必须大于灯泡支路原来的电流 IA','教材简化并联电路中 ⇔ 线圈电阻 < 灯泡电阻'],'严格说比较稳态电流；教材简化图可化为电阻比较。',{stroke:MS_RED,fill:'var(--surface)'}),.08,.26);
 msPut(S,u,'ms11yes',msCard(170,272,280,150,['满足：r线圈 < R灯','IL = 并联支路电压 / r线圈','IA = 并联支路电压 / R灯','所以 IL > IA','断开瞬间灯泡先更亮','再按指数衰减'],'教材简化图的条件推导。',{stroke:MS_GREEN}),.34,.56);
 msPut(S,u,'ms11no',msCard(510,272,280,150,['不满足：r线圈 ≥ R灯','IL ≤ IA','灯泡不会比原来更亮','只会从不超过原亮度的水平','逐渐衰减到熄灭','不是“没有自感”，只是看不到闪亮'],'自感仍存在，只是峰值不够大。',{stroke:MS_RED}),.46,.68);
 msPut(S,u,'ms11note',msText(340,452,'实验台会把线圈电阻调成可滑动，亲手让“闪亮”出现和消失','th'),.72,.9);
 msPut(S,u,'ms11warn',msText(340,506,'更严谨的真实电路：灯丝非线性、支路附加电阻等都应直接比较实际稳态电流','ts'),.84,.98);
});
step(12,'断电后的电流也不是竖直掉到零，而是按指数规律衰减：开始衰减最快，后来越慢，最后趋近于零。L 越大、回路总电阻越小，时间常数 τ=L/R 越大，灯泡维持发光的时间越长。',(S,u)=>{
 msWipe(S,u);
 const dec=msCrop(msCurve(msExpDecay),Math.max(.08,seg(u,.34,.95)));
 msPut(S,u,'ms12g',{type:'msGraph',x:245,y:248,w:390,h:326,title:'断开开关后的 I–t 图像',xlabel:'t',ylabel:'I',grid:[.5,1],series:[{pts:dec,color:MS_CUR,label:'断电后：指数衰减',width:3.6},{pts:msCurve(x=>.34,4),color:MS_GRAY,label:'原来的灯泡电流',dash:true,width:2.3}],tip:'粗虚线表示断开前灯泡原来的电流。若衰减曲线起点高于它，就会看到闪亮。'},.1,.3);
 msPut(S,u,'ms12peak',msArrow(88,152,88,244,MS_RED,'起点 = IL0','断开后回路电流从线圈原电流开始。',{width:3,lx:8}),.42,.6);
 msPut(S,u,'ms12c',msCard(555,184,190,106,['时间常数','τ = L / R总','L 大 → 衰减慢','R总 小 → 衰减慢'],'RL 放电回路定量模型。',{stroke:MS_GREEN}),.54,.74);
 msPut(S,u,'ms12c2',msCard(555,330,190,100,['若起点高于 IA','灯泡先更亮','若起点不高于 IA','没有“闪亮一下”'],'与上一步的条件对应。',{stroke:MS_RED}),.66,.86);
 msPut(S,u,'ms12note',msText(340,500,'指数衰减是实验台的定量扩展；教材要求理解“不会立即消失”','ts'),.84,.98);
});
step(12,'断电后灯泡还能亮一小段时间，能量从哪里来？不是凭空产生。开关闭合、线圈电流逐渐建立时，电源把一部分能量储存在磁场中；开关断开后，线圈中的磁场减弱，储存的能量释放出来，转化为灯泡发光的能量和内能。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms13coil',{type:'msCoil',x:250,y:220,n:8,gap:20,r:13,lead:true,iron:true,label:'载流线圈',tip:'有电流就有磁场，能量储存在磁场中。'},.1,.28);
 for(const yy of [172,220,268])msPut(S,u,'ms13b'+yy,{type:'msLines',lines:[[[150,yy],[350,yy]]],color:MS_B,width:2.4,dash:true,lineOp:.8,arrowFracs:[.5],tip:'线圈周围磁场的示意。'},.28,.46);
 msPut(S,u,'ms13store',msCard(145,382,240,100,['接通时','电源输出能量','一部分储存在磁场中','磁场随电流建立'],'教材书页43。',{stroke:MS_BLUE}),.48,.66);
 msPut(S,u,'ms13release',msCard(525,382,240,100,['断电后','磁场减弱','储存的能量释放','灯泡继续发光一小段'],'教材书页43。',{stroke:MS_GREEN}),.58,.76);
 msPut(S,u,'ms13flow',msArrow(272,382,398,382,MS_MOVE,'能量转移','磁场能 → 灯泡的光能和内能。',{width:3.4,lx:8}),.7,.84);
 msPut(S,u,'ms13note',msText(340,486,'“有时更亮”也正因如此：释放开始时电流可能比原灯泡电流更大','tm'),.8,.96);
});

chapter('4 · 自感系数与电的“惯性”');
step(13,'自感电动势也是感应电动势，遵从法拉第电磁感应定律。教材进一步说明：磁场强弱正比于电流强弱，磁通量变化正比于电流变化，因此自感电动势正比于电流变化率，写成 E = L ΔI/Δt。比例系数 L 叫自感系数，简称自感或电感。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms14far',msCard(180,132,290,92,['从法拉第定律来','E = n ΔΦ / Δt','磁场强弱 ∝ 电流强弱','ΔΦ ∝ ΔI'],'教材书页43推导链条。'),.08,.26);
 msPut(S,u,'ms14arr',msArrow(330,132,388,132,MS_MOVE,'','比例关系合并为 L。',{width:3}),.28,.42);
 msPut(S,u,'ms14eq',msCard(505,132,260,92,['自感电动势大小','E = L ΔI / Δt','L：自感系数','单位：亨利 H'],'教材书页43公式。',{stroke:MS_CUR,fill:'var(--surface)'}),.38,.58);
 msPut(S,u,'ms14fast',msCard(180,302,290,112,['同样大的 L','电流变化越快','ΔI/Δt 越大','自感电动势越大','断电火花常由此产生'],'教材书页43还指出：有时自感电动势会大于原来电源电动势。'),.58,.78);
 msPut(S,u,'ms14L',msCard(505,302,260,112,['L 与什么有关','线圈的大小、形状','匝数多少','是否有铁芯','匝数多、有铁芯通常 L 更大'],'教材书页43；图2.4-6展示不同线圈电感不同。',{stroke:MS_GREEN}),.64,.86);
 msPut(S,u,'ms14unit',msText(340,486,'1 亨利很大，实际常用毫亨 mH、微亨 μH','tm'),.82,.96);
});
step(13,'自感让线圈表现出电的“惯性”：刚接通时阻碍电流增加，断电时阻碍电流减小；L 越大，这种惯性越明显。变压器、电动机等设备中匝数很多的线圈断电时，可能产生很大的自感电动势，在开关触点间打出电火花，烧蚀触点甚至伤人，所以必须采用特制安全开关。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms15inertia',msCard(340,96,600,80,['线圈的电“惯性”','电流要增大 → 阻碍增大','电流要减小 → 阻碍减小','自感系数 L 越大，现象越明显'],'教材书页43“磁场的能量”末段。',{stroke:MS_CUR,fill:'var(--surface)'}),.08,.26);
 msPut(S,u,'ms15sw',{type:'msSwitch',x:285,y:236,len:70,open:true,label:'断电瞬间'},.3,.44);
 msPut(S,u,'ms15spark1',{type:'msLines',lines:[[[330,218],[344,236],[334,236],[350,258]]],color:MS_YELLOW,width:4,tip:'大自感电动势可能击穿空气，产生电火花。'},.46,.62);
 msPut(S,u,'ms15sparklab',msText(394,232,'电火花','th','开关金属片之间可能产生电火花。'),.56,.7);
 msPut(S,u,'ms15danger',msCard(340,352,560,92,['危害与防护','烧蚀开关接触点，甚至引起人身伤害','切断含大线圈的电路','必须采用特制的安全开关','避免出现电火花'],'教材书页42。',{stroke:MS_RED}),.64,.84);
 msPut(S,u,'ms15note',msText(340,500,'自感有用也有害：理解它，才能利用它、避开它','tm'),.84,.98);
});
step(12,'总结本节：互感是一个线圈电流变化在另一个线圈中产生感应电动势；自感是同一个线圈反过来在自身产生感应电动势。通电时电流只能逐渐增大，断电时只能逐渐减小；方向永远按楞次定律判断。断电灯泡是否“闪亮一下”，取决于断开前线圈电流是否大于灯泡原电流。现在去实验台，把这个条件亲手调出来。',(S,u)=>{
 msWipe(S,u);
 msPut(S,u,'ms16a',msCard(170,124,280,116,['互感','一个线圈电流变化','另一个线圈中出现','感应电动势','应用：变压器、无线充电'],'教材书页40。',{stroke:MS_B}),.08,.26);
 msPut(S,u,'ms16b',msCard(510,124,280,116,['自感','线圈自身电流变化','在自身激发感应电动势','E = L ΔI / Δt','L 单位：亨利 H'],'教材书页40、43。',{stroke:MS_CUR}),.18,.36);
 msPut(S,u,'ms16c',msCard(170,302,280,124,['通电自感','自感电动势阻碍增大','A1 慢亮','电流连续上升','稳定后自感电动势消失'],'教材书页41。',{stroke:MS_GREEN}),.4,.6);
 msPut(S,u,'ms16d',msCard(510,302,280,124,['断电自感','自感电动势阻碍减小','线圈临时供电','灯泡电流方向反转','IL>IA 才会闪亮'],'教材书页41～43；严格比较断开前两条支路电流。',{stroke:MS_RED}),.5,.7);
 msPut(S,u,'ms16go',msText(340,474,'到实验台：闭合、断开、调 L、调线圈电阻，看曲线和亮度','th'),.76,.95);
});
