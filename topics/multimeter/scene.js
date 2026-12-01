/* 多用电表 · 分步导览。表盘、内部改装电路和测量接法按人教版必修第三册第十一章第4、5节绘制。 */
const MM_RED='#dc2626',MM_BLACK='#1f2937',MM_BLUE='#2563eb',MM_GREEN='#059669',MM_AMBER='#d97706',MM_PURPLE='#7c3aed',MM_CYAN='#0891b2',MM_GRAY='#64748b';
const mmClampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function mmPol(cx,cy,r,deg){const a=deg*Math.PI/180;return[cx+r*Math.cos(a),cy-r*Math.sin(a)]}
function mmArc(cx,cy,r,a1=170,a2=10,n=44){const pts=[];for(let i=0;i<=n;i++)pts.push(mmPol(cx,cy,r,a1+(a2-a1)*i/n));return pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}
function mmNeedle(cx,cy,r,f,color=MM_RED,width=3){f=mmClampN(f,0,1);const a=170-160*f,[x2,y2]=mmPol(cx,cy,r,a);return`<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="${color}"/>`}
registerType('mmDevice',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||185,h=it.h||255,cx=x+w/2,py=y+h*.43,R=w*.39,f=mmClampN(it.f??0,0,1);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=`<rect x="${x+12}" y="${y+12}" width="${w-24}" height="${h*.47}" rx="8" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 s+=`<polyline points="${mmArc(cx,py,R)}" fill="none" stroke="${MM_RED}" stroke-width="2" opacity=".8"/><polyline points="${mmArc(cx,py,R*.78)}" fill="none" stroke="${MM_BLUE}" stroke-width="2" opacity=".8"/>`;
 for(let k=0;k<=10;k++){const fr=k/10,a=170-160*fr,p1=mmPol(cx,py,R*.78,a),p2=mmPol(cx,py,R*.70,a);s+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${MM_BLUE}" stroke-width="1"/>`}
 const ohms=[[Infinity,'∞'],[50,'50'],[20,'20'],[10,'10'],[5,'5'],[0,'0']];
 for(const [rv,lab] of ohms){const fr=rv===Infinity?0:15/(15+rv),a=170-160*fr,p1=mmPol(cx,py,R,a),p2=mmPol(cx,py,R*.88,a),pt=mmPol(cx,py,R*1.08,a);s+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${MM_RED}" stroke-width="1.2"/><text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" dominant-baseline="central" font-size="9" fill="${MM_RED}">${lab}</text>`}
 s+=`<text x="${cx}" y="${y+33}" text-anchor="middle" dominant-baseline="central" font-size="10" fill="${MM_RED}">Ω</text><text x="${cx}" y="${y+67}" text-anchor="middle" dominant-baseline="central" font-size="9" fill="${MM_BLUE}">A-V-Ω</text>`;
 s+=mmNeedle(cx,py,R*.92,f);
 const ky=y+h*.72;s+=`<circle cx="${cx}" cy="${y+h*.61}" r="${w*.035}" fill="var(--surface)" stroke="var(--border-strong)"/><line x1="${cx-w*.022}" y1="${y+h*.61}" x2="${cx+w*.022}" y2="${y+h*.61}" stroke="var(--text2)" stroke-width="1.2"/>`;s+=`<circle cx="${cx}" cy="${ky}" r="${w*.15}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2"/><line x1="${cx}" y1="${ky}" x2="${cx+w*.11}" y2="${ky-w*.08}" stroke="var(--text)" stroke-width="4" stroke-linecap="round"/><circle cx="${x+w*.78}" cy="${y+h*.62}" r="${w*.055}" fill="${MM_AMBER}" stroke="var(--border-strong)"/><text x="${x+w*.78}" y="${y+h*.62}" text-anchor="middle" dominant-baseline="central" font-size="8" fill="white">Ω0</text>`;
 s+=`<circle cx="${x+w*.28}" cy="${y+h*.9}" r="8" fill="${MM_BLACK}" stroke="#f8fafc" stroke-width="1.5"/><circle cx="${x+w*.72}" cy="${y+h*.9}" r="8" fill="${MM_RED}"/>`;
 s+=`<text x="${x+w*.28}" y="${y+h*.9+18}" text-anchor="middle" dominant-baseline="central" font-size="10" fill="var(--text2)">黑</text><text x="${x+w*.72}" y="${y+h*.9+18}" text-anchor="middle" dominant-baseline="central" font-size="10" fill="${MM_RED}">红</text>`;
 return s+'</g>';
},{centered:true});
registerType('mmScale',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||420,h=it.h||235,cx=x+w/2,py=y+h*.88,R=w*.43,f=mmClampN(it.f??0,0,1);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<polyline points="${mmArc(cx,py,R)}" fill="none" stroke="${MM_RED}" stroke-width="3"/><polyline points="${mmArc(cx,py,R*.76)}" fill="none" stroke="${MM_BLUE}" stroke-width="3"/>`;
 const marks=[[Infinity,'∞'],[100,'100'],[50,'50'],[30,'30'],[20,'20'],[15,'15'],[10,'10'],[5,'5'],[2,'2'],[1,'1'],[0,'0']];
 for(const [rv,lab] of marks){const fr=rv===Infinity?0:15/(15+rv),a=170-160*fr,p1=mmPol(cx,py,R,a),p2=mmPol(cx,py,R*.9,a),pt=mmPol(cx,py,R*1.11,a);s+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${MM_RED}" stroke-width="1.8"/><text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="600" fill="${MM_RED}">${lab}</text>`}
 for(let k=0;k<=10;k++){const fr=k/10,a=170-160*fr,p1=mmPol(cx,py,R*.76,a),p2=mmPol(cx,py,R*.66,a);s+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${MM_BLUE}" stroke-width="1.5"/>`;if(k%2===0){const pt=mmPol(cx,py,R*.58,a);s+=`<text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="${MM_BLUE}">${k*5}</text>`}}
 if(w>=300)s+=`<text x="${x+20}" y="${y+22}" text-anchor="start" dominant-baseline="central" font-size="12" font-weight="600" fill="${MM_RED}">Ω：反向、不均匀</text><text x="${x+w-20}" y="${y+22}" text-anchor="end" dominant-baseline="central" font-size="12" font-weight="600" fill="${MM_BLUE}">直流：0～50 均匀</text>`;
 s+=mmNeedle(cx,py,R*.9,f,MM_RED,4);
 if(it.caption)s+=`<text x="${cx}" y="${y+h-5}" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--text2)">${esc(it.caption)}</text>`;
 return s+'</g>';
},{centered:true});
registerType('mmProbePair',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1;return`<g${o}${tp}><path d="M${it.x1} ${it.y1} C${it.x1+dx*.25} ${it.y1+dy*.15} ${it.x2-dx*.25} ${it.y2-dy*.15} ${it.x2} ${it.y2}" fill="none" stroke="${it.color}" stroke-width="4" stroke-linecap="round"/><circle cx="${it.x2}" cy="${it.y2}" r="6" fill="${it.color}"/><line x1="${it.x2}" y1="${it.y2}" x2="${it.x2+(it.tipdx||18)}" y2="${it.y2+(it.tipdy||0)}" stroke="${it.color}" stroke-width="5" stroke-linecap="round"/></g>`;
});
registerType('mmHBattery',(it,T,o,tp)=>{const x=it.x,y=it.y;return`<g${o}${tp}><line x1="${x-36}" y1="${y}" x2="${x-8}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x+8}" y1="${y}" x2="${x+36}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x-8}" y1="${y-20}" x2="${x-8}" y2="${y+20}" stroke="${MM_AMBER}" stroke-width="4" stroke-linecap="round"/><line x1="${x+8}" y1="${y-11}" x2="${x+8}" y2="${y+11}" stroke="${MM_AMBER}" stroke-width="2.6" stroke-linecap="round"/>${T(x-27,y-19,'+','th')}${T(x+28,y+19,'−','th')}</g>`},{centered:true});
const mmWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const mmText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const mmCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const mmArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.2,dash=false)=>({type:'vectorArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const mmDevice=(x,y,f=0,tip='',title='',w=185,h=255)=>({type:'mmDevice',x,y,w,h,f,tip,title});
const mmScale=(x,y,w,h,f,caption,tip='')=>({type:'mmScale',x,y,w,h,f,caption,tip});
const mmWire=(lines,tip='导线。这里忽略导线电阻。')=>wires(lines,0,0,680,540,tip);
const mmMeter=(x,y,label,tip)=>meter(x,y,label,tip);
const mmRes=(x,y,vertical,label,tip)=>resistor(x,y,vertical,label,tip);
const mmBat=(x,y,tip)=>battery(x,y,tip);

chapter('1 · 认识多用电表');
step(13,'多用电表是一种多功能仪表。简单的多用电表可以测直流电流、直流电压、交变电压以及电阻。上半部分是表盘，下半部分是选择开关；选择开关周围标有测量功能和量程。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.22),'dev1',mmDevice(240,70,.38,'多用电表外形示意。上半部分是表盘，下半部分是选择开关。','多用电表'));
 add(S,seg(u,.16,.34),'dial1',mmText(160,112,'表盘','th','读数区域：不同测量功能使用不同刻度线。'));
 add(S,seg(u,.16,.34),'dl1',mmArrow(190,118,255,125,MM_GRAY,'','指向表盘。',0,0,1.6));
 add(S,seg(u,.25,.42),'knob1',mmText(500,274,'选择开关','th','旋转后接通表内对应的测量电路。'));
 add(S,seg(u,.25,.42),'kl1',mmArrow(477,284,342,272,MM_GRAY,'','指向选择开关。',0,0,1.6));
 add(S,seg(u,.34,.52),'zero1',mmText(522,232,'欧姆调零旋钮','th','只在欧姆挡测量前使用。'));
 add(S,seg(u,.34,.52),'zl1',mmArrow(474,238,391,224,MM_AMBER,'','指向欧姆调零旋钮。',0,0,1.6));
 add(S,seg(u,.46,.64),'probe1',mmCard(160,407,250,92,['红、黑表笔','红表笔通常接“+”插孔','黑表笔通常接“−”插孔'],'测电压、电流时的电势高低和电流方向都与红、黑表笔有关。'));
 add(S,seg(u,.62,.84),'func1',mmCard(500,428,290,110,['可测：直流电压、直流电流','交变电压、电阻','换挡就是换内部电路'],'不是换一张表纸，而是改变表头与内部电阻、电源的连接。'));
});
step(13,'表盘上有多种刻度。最上面的欧姆刻度右端是 0、左端是 ∞，而且不均匀；直流电流、电压共用均匀刻度；低压交流电压常单独使用一条刻度。读数前必须先确认选择的是哪一挡。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.24),'scale2',mmScale(130,75,420,245,.48,'同一只指针，在不同功能下读不同刻度','红色欧姆刻度反向不均匀；蓝色直流刻度均匀。'));
 add(S,seg(u,.2,.38),'ohm2',mmText(127,99,'Ω','th','欧姆刻度：∞ 在左，0 在右。'));
 add(S,seg(u,.28,.46),'dc2',mmText(548,185,'0～50','th','直流电压、电流共用均匀刻度，读数按所选量程换算。'));
 add(S,seg(u,.44,.62),'row2',mmCard(175,391,270,90,['欧姆刻度','∞ … 15 … 0','不均匀且方向相反'],'测电阻时还必须乘所选倍率。'));
 add(S,seg(u,.52,.72),'row2b',mmCard(505,391,270,90,['直流刻度','0、10、20 … 50','均匀刻度'],'量程不是 50 时，要把刻度按比例换算。'));
 add(S,seg(u,.72,.92),'warn2',mmCard(340,489,570,70,['先看选择开关，再看对应刻度','不能拿电压量程去读欧姆刻度，也不能忘乘倍率'],'这是多用电表读数最容易出错的地方。'));
});
step(13,'常用电压表和电流表都由小量程电流表（表头）改装而成。测较大电压时，表头串联分压电阻，电压表相当于“大电阻”；测较大电流时，表头并联分流电阻，电流表相当于“小电阻”。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.2),'head3',mmCard(340,69,430,56,['表头：内阻 Rg，满偏电流 Ig','Ug = IgRg'],'表头本身能承受的电压、电流都很小。'));
 add(S,seg(u,.14,.3),'vt3',mmText(175,139,'改装成电压表','th','串联分压电阻，量程扩大。'));
 add(S,seg(u,.18,.36),'vw3',mmWire([[[90,190],[152,190]],[[192,190],[258,190]],[[320,190],[377,190]]],'电压表内部：表头与分压电阻串联。'));
 add(S,seg(u,.2,.38),'vg3',mmMeter(172,190,'G','表头。'));
 add(S,seg(u,.2,.38),'vr3',mmRes(289,190,false,'R分压','分压电阻，分担大部分电压。'));
 add(S,seg(u,.32,.5),'vv3',mmArrow(90,226,377,226,MM_BLUE,'U','电压表并联在被测部分两端。箭头只表示测量方向。',-42,20,3));
 add(S,seg(u,.42,.58),'at3',mmText(505,139,'改装成电流表','th','并联分流电阻，量程扩大。'));
 add(S,seg(u,.46,.62),'aw3',mmWire([[[430,190],[496,190]],[[536,190],[620,190]],[[496,190],[480,190],[480,232]],[[536,190],[552,190],[552,232]]],'电流表内部：表头与分流电阻并联。'));
 add(S,seg(u,.48,.64),'ag3',mmMeter(516,190,'G','表头。'));
 add(S,seg(u,.48,.64),'ar3',mmRes(516,232,false,'R分流','分流电阻，分走大部分电流。'));
 add(S,seg(u,.62,.82),'ia3',mmArrow(430,277,620,277,MM_GREEN,'I','电流表串联进电路，电流从红表笔流入。',-32,20,3));
 add(S,seg(u,.78,.95),'sum3',mmCard(340,445,585,104,['电压表 = 表头 + 串联分压电阻 → 大电阻，并联使用','电流表 = 表头 + 并联分流电阻 → 小电阻，串联使用','多用电表的选择开关负责接通这些不同电路'],'这是理解“为什么接法不同”的关键。'));
});
step(13,'使用前，先调节指针定位螺丝，使指针指到零刻度；使用时先选测量功能，再选大于估计值的量程。不使用时应把选择开关旋转到 OFF 位置；没有 OFF 挡的表，应旋到交流电压最高挡。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.22),'dev4',mmDevice(78,95,.03,'指针不在机械零点时，所有读数都会带系统误差。','使用前'));
 add(S,seg(u,.18,.36),'zscrew4',mmArrow(205,244,171,226,MM_AMBER,'','指针定位螺丝。',0,0,2));
 add(S,seg(u,.24,.42),'ztext4',mmText(390,137,'① 机械调零','th','用螺丝刀轻调指针定位螺丝，使指针指在左侧零刻度。'));
 add(S,seg(u,.35,.54),'range4',mmText(390,187,'② 先选功能和量程','th','测电压、电流时量程要大于估计值；未知时先用较大量程试测。'));
 add(S,seg(u,.47,.66),'oper4',mmText(390,237,'③ 再接入电路','th','接线方式由测量对象决定：电压并联，电流串联。'));
 add(S,seg(u,.58,.78),'off4',mmDevice(469,296,0,'测量结束。','用后复位',125,168));
 add(S,seg(u,.68,.88),'offt4',mmCard(240,405,290,96,['用完','OFF 挡','没有 OFF：交流电压最高挡'],'这样下次误接时最不容易损坏电表。'));
 add(S,seg(u,.84,1),'note4',mmText(340,517,'机械调零不是每次换挡都调；欧姆挡另有“欧姆调零”','ts','两种“调零”作用不同，不能混为一谈。'));
});

chapter('2 · 测电压与测电流');
step(13,'测量小灯泡两端的直流电压：小灯泡正常供电，选择直流电压挡和大于估计值的量程，把两支表笔分别接触灯泡两端；红表笔接触点的电势应比黑表笔高。电压表与被测部分并联。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.2),'cir5',mmWire([[[145,165],[275,165]],[[350,165],[530,165],[530,352],[145,352],[145,278]],[[145,218],[145,165]]],'小灯泡直流供电电路。理想电源电压取 3.0 V。'));
 add(S,seg(u,.1,.26),'bat5',mmBat(145,248,'直流电源。上端为正极，电势较高。'));
 add(S,seg(u,.12,.28),'lamp5',mmRes(312,165,false,'灯','小灯泡，正常发光时电压约 3.0 V。'));
 add(S,seg(u,.2,.38),'plus5',mmText(235,139,'高电势端 P','tm','电流先经过的一端电势较高。'));
 add(S,seg(u,.2,.38),'minus5',mmText(445,190,'低电势端 Q','tm','电流流出灯泡的一端电势较低。'));
 add(S,seg(u,.3,.48),'par5',mmWire([[[275,165],[275,116],[413,116],[413,165]]],'电压表并联在灯泡两端。'));
 add(S,seg(u,.36,.54),'met5',mmMeter(344,116,'V','电压表并联使用，内阻很大。'));
 add(S,seg(u,.48,.66),'red5',mmArrow(292,116,267,148,MM_RED,'红','红表笔接高电势端 P。',-28,38,2.7));
 add(S,seg(u,.48,.66),'black5halo',mmArrow(397,116,421,148,'#f8fafc','','黑表笔接低电势端 Q。',0,0,6));
 add(S,seg(u,.48,.66),'black5',mmArrow(397,116,421,148,MM_BLACK,'黑','黑表笔接低电势端 Q。',18,-16,2.7));
 add(S,seg(u,.64,.84),'note5',mmCard(340,437,575,100,['示例：电源约 3.0 V，灯泡电压约 3.0 V','选直流电压 10 V 挡，不选 2.5 V 挡','量程太小会满偏甚至损坏表头'],'先估计，再选挡；不能只看能不能接入。'));
});
step(13,'直流电压挡使用均匀刻度。若选 10 V 量程，0～50 刻度上的“50”就代表 10 V；指针指在 15 时，读数为 15÷50×10 V=3.0 V。读数要按量程比例换算。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.24),'scale6',mmScale(128,70,424,245,.30,'指针在直流刻度的 15 处','10 V 量程时满刻度 50 对应 10 V。'));
 add(S,seg(u,.28,.46),'calc6',mmCard(176,390,280,96,['刻度读数：15','量程：10 V','满刻度：50'],'先用均匀刻度读“格数”。'));
 add(S,seg(u,.46,.66),'calc6b',mmCard(504,390,282,96,['U = 15 ÷ 50 × 10 V','= 3.0 V','与灯泡电压一致'],'比例换算才是电压值。'));
 add(S,seg(u,.68,.88),'cmp6',mmCard(340,485,575,70,['若误按 50 V 量程读，就会错报成 15 V','先看量程，再读刻度，最后写单位'],'同一个指针位置在不同量程下表示不同电压。'));
});
step(13,'测量通过小灯泡的直流电流：先断开电路，把多用电表串联在断开处，再闭合开关；电流应从红表笔流入多用电表。电流表内阻很小，绝不能直接并联在灯泡两端。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.22),'wire7',mmWire([[[125,155],[245,155]],[[333,155],[515,155],[515,340],[125,340],[125,270]],[[125,210],[125,155]]],'原电路被断开一处，电表串联进去。'));
 add(S,seg(u,.1,.26),'bat7',mmBat(125,240,'直流电源。'));
 add(S,seg(u,.12,.28),'lamp7',mmRes(288,155,false,'灯','小灯泡。电流约 0.25 A。'));
 add(S,seg(u,.2,.38),'gap7',mmText(392,132,'断开后串入电表','tm','测电流必须让全部电流通过电流表。'));
 add(S,seg(u,.3,.48),'met7',mmMeter(390,155,'A','电流表串联，内阻很小。'));
 add(S,seg(u,.4,.58),'flow7',mmArrow(143,196,143,145,MM_GREEN,'电流','传统电流方向从电源正极出发。',-64,3,2.7));
 add(S,seg(u,.48,.66),'flow7b',mmArrow(340,117,444,117,MM_GREEN,'红进黑出','电流从红表笔流入，从黑表笔流出。',-35,-24,2.7));
 add(S,seg(u,.58,.76),'read7',mmCard(180,429,300,108,['示例：忽略电表内阻','I = 3.0 V ÷ 12 Ω ≈ 0.25 A','串入 0.10 Ω 电表后 ≈ 0.248 A','实验台按串入后计算'],'选 0.5 A 直流电流挡较合适。'));
 add(S,seg(u,.68,.88),'danger7',mmCard(504,429,284,112,['危险接法','把电流挡直接并联在灯泡两端','相当于接入很小电阻，可能烧表'],'这是实验台上会模拟的真实后果。'));
});
chapter('3 · 欧姆挡原理');
step(13,'欧姆挡内部有电池。两表笔接上被测电阻后，内部电源、表头、内阻和被测电阻组成闭合电路；电阻越小，电流越大，指针越向右偏。对指针式欧姆表，内部电流从黑表笔流出、经被测电阻后由红表笔流回，常说“红进黑出”。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.22),'ow8',mmWire([[[120,150],[200,150]],[[240,150],[320,150]],[[390,150],[540,150],[540,300],[466,300]],[[394,300],[255,300]],[[185,300],[120,300],[120,150]]],'欧姆挡简化闭合电路：内部电源、表头、内阻和 Rx 串联。'));
 add(S,seg(u,.12,.28),'bat8',{type:'mmHBattery',x:220,y:300,tip:'欧姆挡内部电池。左侧为正极，使外部电流按图中方向流动。'});
 add(S,seg(u,.14,.3),'met8',mmMeter(220,150,'G','表头。'));
 add(S,seg(u,.14,.3),'res8',mmRes(355,150,false,'R内','表内等效电阻。'));
 add(S,seg(u,.2,.38),'rx8',mmRes(430,300,false,'Rx','被测电阻。'));
 add(S,seg(u,.28,.44),'blackdot8',{type:'chargeBall',x:466,y:300,r:6,q:0,fill:MM_BLACK,label:'',tip:'黑表笔接触 Rx 右端。指针式欧姆表中，电流从黑表笔流出。',halo:false});
 add(S,seg(u,.28,.44),'reddot8',{type:'chargeBall',x:394,y:300,r:6,q:0,fill:MM_RED,label:'',tip:'红表笔接触 Rx 左端。电流经 Rx 后从红表笔流回表内。',halo:false});
 add(S,seg(u,.3,.46),'blacklab8',mmText(585,284,'黑表笔','tm','电流从黑表笔流出，进入被测电阻。'));
 add(S,seg(u,.3,.46),'redlab8',mmText(300,326,'红表笔','tm','电流从被测电阻经红表笔流回表内。'));
 add(S,seg(u,.4,.56),'cur8a',mmArrow(143,270,143,178,MM_GREEN,'','内部电流沿左支路向上。',0,0,2.5));
 add(S,seg(u,.46,.62),'cur8b',mmArrow(280,122,370,122,MM_GREEN,'','内部电流沿上支路向右。',0,0,2.5));
 add(S,seg(u,.52,.68),'cur8c',mmArrow(558,190,558,265,MM_GREEN,'','电流沿右支路向下，准备从黑表笔流出。',0,0,2.5));
 add(S,seg(u,.58,.76),'cur8d',mmArrow(465,336,390,336,MM_GREEN,'Rx 中电流','被测电阻中的电流方向：黑表笔端 → 红表笔端。',-20,24,2.7));
 add(S,seg(u,.66,.86),'eq8',mmCard(340,434,565,92,['Rx 小 → 电流大 → 指针向右偏得多','Rx = 0（短接）→ 满偏，欧姆刻度为 0','Rx 断开 → 无电流，指针在左端 ∞'],'欧姆刻度方向因此与普通直流刻度相反。'));
});
step(13,'欧姆刻度不均匀。短接时 Rx=0，指针满偏，右侧为 0；接入电阻后电流变小，偏转变小。若表内等效电阻为 R内，当 Rx=R内 时电流正好减半，指针指在刻度盘中央，所以这个中值读数就等于该挡的内阻。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.22),'scale9',mmScale(130,64,420,240,.5,'指针居中：Rx = R内，中值电阻','欧姆刻度左密右疏、方向反向。'));
 add(S,seg(u,.25,.43),'case9a',mmCard(172,381,270,86,['Rx = 0','I 最大，满偏','右侧 Ω=0'],'测量前短接调零就是利用这个状态。'));
 add(S,seg(u,.39,.57),'case9b',mmCard(506,381,270,86,['Rx → ∞','I = 0，指针不动','左侧 Ω=∞'],'表笔断开相当于接入无穷大电阻。'));
 add(S,seg(u,.58,.78),'mid9',mmCard(340,476,575,82,['中值读数 15 × 倍率 = 该挡内阻','例如 ×10 挡中值电阻约 150 Ω','指针接近中央时读数误差较小'],'这就是要选择合适倍率的原因。'));
});
step(13,'测电阻的正确顺序是：先选适当倍率；把红、黑表笔直接接触；调节欧姆调零旋钮，使指针指向欧姆零点；再接被测电阻读数，并把刻度数乘倍率。换用不同倍率后，必须重新短接并欧姆调零。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.2),'title10',mmText(340,32,'测电阻操作链','th','顺序错了，读数就不可靠。'));
 const ys=[104,190,276,362];
 const rows=[
  ['① 选倍率','让指针落在中间区域；未知时先中等倍率试测','×1、×10、×100 …'],
  ['② 短接表笔','红、黑表笔直接接触','此时 Rx=0'],
  ['③ 欧姆调零','指针调到右侧 Ω=0','不是调机械零点'],
  ['④ 测量读数','刻度数 × 倍率','换挡后回到②重新调零']
 ];
 rows.forEach((r,i)=>{
  add(S,seg(u,.1+i*.12,.28+i*.12),'step10'+i,mmCard(190,ys[i],300,64,r,'测电阻的第 '+(i+1)+' 步。'));
  if(i<3)add(S,seg(u,.2+i*.12,.34+i*.12),'down10'+i,mmArrow(190,ys[i]+34,190,ys[i+1]-36,MM_GRAY,'','操作顺序。',0,0,1.8));
 });
 add(S,seg(u,.24,.42),'scale10',mmScale(405,82,220,155,.76,'×10 挡：约 4.7×10 = 47 Ω','刻度读数约 4.7，乘倍率 10。'));
 add(S,seg(u,.58,.82),'ex10',mmCard(515,363,235,108,['示例','刻度约 4.7，倍率 ×10','Rx ≈ 47 Ω','若未调零，读数会偏离真实值'],'实验台可以亲手比较调零前后的差别。'));
 add(S,seg(u,.84,1),'warn10',mmText(340,515,'换挡后必须重新短接调零；机械调零螺丝不能代替欧姆调零','ts','教材练习中，测完 13 Ω 再测约 2 kΩ：选 ×100、短接、欧姆调零。'));
});
chapter('4 · 二极管与安全规范');
step(13,'用欧姆挡测二极管时，要交换表笔分别测“正向”和“反向”。指针式多用电表内部电池使黑表笔电势较高：黑表笔接阳极、红表笔接阴极时二极管正向导通，电阻较小；反过来测，电阻很大。',(S,u)=>{
 mmWipe(S,u);
 add(S,seg(u,.06,.22),'dio11',mmWire([[[135,160],[230,160]],[[330,160],[430,160]]],'二极管符号。电流容易从阳极流向阴极。'));
 add(S,seg(u,.1,.26),'tri11',{type:'fieldLines',lines:[[[230,135],[230,185],[330,160],[230,135]]],color:MM_GRAY,width:2,tip:'三角形一侧是阳极，竖线一侧是阴极。',x:0,y:0,w:680,h:540});
 add(S,seg(u,.1,.26),'bar11',mmWire([[[330,135],[330,185]]],'阴极竖线。'));
 add(S,seg(u,.16,.32),'an11',mmText(206,132,'阳极 A','tm','黑表笔接这里时为正向。'));
 add(S,seg(u,.16,.32),'ca11',mmText(357,132,'阴极 K','tm','红表笔接这里时为正向。'));
 add(S,seg(u,.28,.46),'fwd11',mmArrow(238,204,324,204,MM_GREEN,'正向电流','黑接阳极、红接阴极，二极管导通。',-22,22,3));
 add(S,seg(u,.42,.6),'low11',mmCard(176,339,270,92,['正向','黑表笔 → A，红表笔 → K','电阻较小'],'模拟约几十到一百欧，具体随挡位和二极管而变。'));
 add(S,seg(u,.52,.7),'rev11',mmCard(504,339,270,92,['反向','红表笔 → A，黑表笔 → K','电阻很大'],'指针靠近欧姆刻度左端。'));
 add(S,seg(u,.7,.9),'nonlin11',mmCard(340,468,575,82,['二极管不是定值电阻','不同欧姆挡测出的“正向电阻”可能不同','这里比较的是导通与截止，不是精确电阻值'],'这也是数字表常另设二极管挡的原因。'));
});
step(13,'最后看安全规范：不能用欧姆挡测带电电路，测电阻前应断电，与电源及其他通路分离，必要时断开元件一端；不要用电流挡直接并联测电压；手不要同时碰两支表笔金属端；用完打到 OFF，若没有 OFF 就打到交流电压最高挡。',(S,u)=>{
 mmWipe(S,u);
 const cards=[
  ['欧姆挡','断电并分离后测电阻','必要时断开元件一端'],
  ['电流挡','必须串联','并联相当接入小电阻，电流可能很大'],
  ['人体','手别碰金属尖端','测电阻时人体并联会影响读数'],
  ['量程','电压、电流先大后小','未知时先用较大量程试测'],
  ['换挡','欧姆挡重新调零','倍率改变，内部电路也改变'],
  ['收纳','OFF 或交流电压最高挡','减少下次误接损坏风险']
 ];
 const pos=[[176,112],[504,112],[176,242],[504,242],[176,372],[504,372]];
 cards.forEach((c,i)=>add(S,seg(u,.06+i*.07,.24+i*.07),'sum12'+i,mmCard(pos[i][0],pos[i][1],288,88,c,'多用电表操作规范。')));
 add(S,seg(u,.68,.88),'go12',mmText(340,492,'到实验台：换挡、接表笔、调零、读数，并故意试一次错误操作看后果','th','先完成任务卡，再做安全复位。'));
 add(S,seg(u,.88,1),'end12',mmText(340,522,'实验台所有电压、电流和欧姆挡指针位置都按所接电路实时计算','ts','表盘不是动画摆设。'));
});
