/* 多普勒效应 · 分步导览。运动波源的每个圆形波前都以“发出那一刻”的波源位置为圆心，半径 = 波速 × 已传播时间；绝不用当前位置作圆心。 */
registerType('dpLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${it.opacity?` opacity="${it.opacity}"`:''}/>`).join('')}</g>`);
registerType('dpArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('dpDoubleArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const head=(x,y,sgn)=>`<path d="M${x} ${y} L${x+sgn*11*ux+5*px} ${y+sgn*11*uy+5*py} L${x+sgn*11*ux-5*px} ${y+sgn*11*uy-5*py} Z" fill="${it.color}"/>`;
 return `<g${o}${tp}><line x1="${it.x1+11*ux}" y1="${it.y1+11*uy}" x2="${it.x2-11*ux}" y2="${it.y2-11*uy}" stroke="${it.color}" stroke-width="2.7" stroke-linecap="round"/>${head(it.x1,it.y1,1)}${head(it.x2,it.y2,-1)}${it.label?T(it.lx??(it.x1+it.x2)/2,it.ly??(it.y1+it.y2)/2,it.label,'tm'):''}</g>`});
registerType('dpCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('dpSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--surface)" stroke-width="1.2"/>${it.label?T(it.lx??it.x,it.ly??it.y+it.r+15,it.label,'ts'):''}</g>`,{centered:true});
registerType('dpPerson',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y-14}" r="7" fill="${it.color}" stroke="var(--surface)" stroke-width="1.2"/><path d="M${it.x-10} ${it.y+14} Q${it.x} ${it.y-6} ${it.x+10} ${it.y+14}" fill="none" stroke="${it.color}" stroke-width="5" stroke-linecap="round"/>${it.label?`<rect x="${it.x-58}" y="${it.y+20}" width="116" height="23" rx="7" fill="var(--surface)" opacity=".88"/>`+T(it.x,it.y+32,it.label,'ts'):''}</g>`,{centered:true});
registerType('dpVehicle',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 return `<g${o}${tp}><rect x="${x-38}" y="${y-24}" width="76" height="30" rx="7" fill="${it.color}" stroke="var(--surface)" stroke-width="1.2"/><rect x="${x+9}" y="${y-20}" width="22" height="16" rx="3" fill="var(--surface)" opacity=".72"/><path d="M${x-18} ${y-15}h14M${x-11} ${y-22}v14" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/><circle cx="${x-22}" cy="${y+9}" r="7" fill="#1f2937" stroke="var(--surface)" stroke-width="1.2"/><circle cx="${x+22}" cy="${y+9}" r="7" fill="#1f2937" stroke="var(--surface)" stroke-width="1.2"/>${it.label?T(x,y+35,it.label,'ts'):''}</g>`},{centered:true});
registerType('dpWaveField',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,period=1/it.freq,phase=((it.time%period)+period)%period;
 const maxAge=(Math.hypot(w,h)+it.wv*period)/it.wv;
 let s=`<g${o}${tp}><defs><clipPath id="${it.clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs>`;
 if(it.panel!==false)s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--sunk)" stroke="var(--border-strong)"/>`;
 s+=`<g clip-path="url(#${it.clip})">`;
 for(let n=0;n<24;n++){
  const age=phase+n*period;
  if(age>maxAge)break;
  const r=it.wv*age,cx=it.cx-it.vx*age,cy=it.cy-(it.vy||0)*age;
  if(r>2)s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color||'#0284c7'}" stroke-width="${it.ringWidth||2.3}" opacity="${it.ringOpacity??.72}"/>`;
  if(it.centers&&age>.12)s+=`<circle cx="${cx}" cy="${cy}" r="2.7" fill="#64748b" opacity=".72"/>`;
 }
 s+=`</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="var(--border-strong)"/>`;
 if(it.label)s+=T(x+w/2,y-13,it.label,'tm');
 return s+'</g>'});
registerType('dpTicks',(it,T,o,tp)=>{
 let s=`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border)"/>`;
 const top=it.y+10,bottom=it.y+it.h-10;
 for(let xx=it.x+12+(it.shift||0);xx<it.x+it.w-8;xx+=it.spacing)s+=`<line x1="${xx}" y1="${top}" x2="${xx}" y2="${bottom}" stroke="${it.color}" stroke-width="3" stroke-linecap="round" opacity=".86"/>`;
 s+=T(it.x+it.w/2,it.y+it.h+15,it.label,'ts');
 return s+'</g>'});

const DPBLUE='#0284c7',DPAMBER='#d97706',DPGREEN='#059669',DPRED='#dc2626',DPGRAY='#64748b',DPPURPLE='#7c3aed',DPORANGE='#ea580c',DPCYAN='#0891b2';
const dpText=(x,y,s,c='ts',tip)=>({type:'text',x,y,s,c,tip});
const dpArr=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'dpArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const dpDouble=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'dpDoubleArrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const dpLine=(lines,color=DPGRAY,width=2.5,tip='',dash=false)=>({type:'dpLines',lines:(lines[0]&&typeof lines[0][0]==='number')?[lines]:lines,color,width,tip,dash});
const dpWipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
function dpCard(x,y,w,h,s,sub,tip){return{type:'dpCard',x,y,w,h,s,sub,tip}}
function dpWaveFixed(it){return{type:'dpWaveField',x:55,y:62,w:570,h:330,cx:340,cy:225,vx:0,wv:44,freq:.55,time:2.2,color:DPBLUE,ringOpacity:.68,...it}}

chapter('1 · 从鸣笛声到多普勒效应');
step(13,'急救车从身边驶过时，鸣笛的音调会先较高，经过身边后突然变低。不是司机改变了鸣笛，也不是声音“变粗变细”的错觉：波源和观察者的相对运动，改变了观察者接收到的频率。本页没有声音，用橙色折线模拟听到的音调变化。',(S,u)=>{
 dpWipe(S,u);
 const q=seg(u,.08,.72),x=105+430*q;
 add(S,seg(u,.03,.12),'road1',dpLine([[55,315],[625,315]],DPGRAY,3,'道路。'));
 add(S,seg(u,.06,.16),'car1',{type:'dpVehicle',x,y:299,color:DPRED,label:'急救车',tip:'车鸣笛的固有频率不变。'});
 add(S,seg(u,.18,.32),'person1',{type:'dpPerson',x:365,y:306,color:DPBLUE,label:'路边观察者',tip:'观察者先被车接近，车经过后又远离。'});
 add(S,seg(u,.32,.48),'approach1',dpArr(150,210,320,210,DPGREEN,'接近：音调较高','相互接近时，接收到的频率变高。',0,-16));
 if(q>.55)add(S,seg(u,.55,.72),'away1',dpArr(410,210,565,210,DPPURPLE,'远离：音调较低','相互远离时，接收到的频率变低。',0,-16));
 const pts=[];for(let k=0;k<=160;k++){const f=k/160,xx=90+500*f,g=f<.35?1:(f>.65?.28:1-.72*(f-.35)/.3),yy=448-54*g;pts.push([xx,yy])}
 add(S,seg(u,.45,.66),'pitchline1',dpLine([pts],DPORANGE,3.2,'橙色曲线只表示音调高低随经过过程的变化，不是波形。'));
 add(S,seg(u,.58,.78),'high1',dpText(166,382,'高','th','接近时听到的音调较高。'));
 add(S,seg(u,.68,.84),'low1',dpText(526,462,'低','th','远离时听到的音调较低。'));
 add(S,seg(u,.78,1),'key1',dpText(340,520,'音调变化背后，是“每秒接收到多少个密部（同相波面）”变了','tm','这就是接收频率变化。'))});
step(13,'教材用一队人做类比：人不表示介质质点，只代表传播中的同相波面；对声波可理解为密部，对水波可理解为波峰。观察者不动时每分钟经过人数一定；逆着队伍走，相遇人数增多；顺着队伍走且比队伍慢，相遇人数减少。',(S,u)=>{
 dpWipe(S,u);
 const people=[];
 for(let i=0;i<8;i++)people.push([115+i*58,182]);
 add(S,seg(u,.04,.14),'line2',dpLine([people],DPBLUE,4,'蓝色圆点连线只表示队伍；“人”类比传播中的同相波面。'));
 people.forEach((p,i)=>add(S,seg(u,.06+i*.025,.16+i*.025),'pp2'+i,{type:'dpSolid',x:p[0],y:p[1],r:9,fill:DPBLUE,tip:'这个人只代表一个同相波面；对声波可理解为密部，对水波可理解为波峰。'}));
 add(S,seg(u,.16,.3),'walk2',dpArr(120,145,520,145,DPBLUE,'队伍行进','类比波向前传播。'));
 add(S,seg(u,.3,.44),'base2',{type:'dpPerson',x:330,y:260,color:DPRED,label:'不动：频率不变',tip:'每分钟从身边经过的人数一定。'});
 add(S,seg(u,.44,.6),'against2',dpArr(470,235,390,235,DPGREEN,'逆着走','相遇次数增多，类比接收频率变高。',0,-18));
 add(S,seg(u,.56,.72),'with2',dpArr(232,305,312,305,DPPURPLE,'顺着走','若观察者比队伍慢，相遇次数减少，类比接收频率变低。',0,22));
 add(S,seg(u,.66,.82),'note2',dpCard(340,405,585,72,'这是“相遇次数”的类比','人不表示介质中的质点，只代表传播中的同相波面','教材特别提醒。'));
 add(S,seg(u,.8,1),'ask2',dpText(340,505,'真正声波中，什么在决定单位时间内遇到多少个密部？','tm','下一步给出定义。'))});
step(13,'1842 年，奥地利物理学家多普勒研究后发现：波源与观察者相互靠近或相互远离时，观察者接收到的波的频率都会发生变化。这种现象叫作多普勒效应。蜂鸣器在头顶转动时，远处听者也会听到音调周期性变化。',(S,u)=>{
 dpWipe(S,u);
 add(S,seg(u,.04,.16),'center3',{type:'dpSolid',x:340,y:218,r:9,fill:DPGRAY,label:'转动中心',lx:340,ly:246,tip:'蜂鸣器固定在长竹竿一端，绕头顶附近转动。'});
 const a=2*Math.PI*seg(u,.12,.78),bx=340+105*Math.cos(a),by=218+70*Math.sin(a);
 add(S,seg(u,.1,.24),'arm3',dpLine([[340,218],[bx,by]],DPGRAY,5,'长竹竿。'));
 add(S,seg(u,.12,.26),'buzz3',{type:'dpSolid',x:bx,y:by,r:13,fill:DPORANGE,label:'蜂鸣器',lx:bx,ly:by+31,tip:'蜂鸣器自身的发声频率不变。'});
 add(S,seg(u,.24,.4),'orbit3',{type:'dpLines',lines:[[Array.from({length:73},(_,k)=>[340+105*Math.cos(2*Math.PI*k/72),218+70*Math.sin(2*Math.PI*k/72)])][0]],color:DPGRAY,width:1.5,tip:'蜂鸣器运动轨迹。',dash:true});
 add(S,seg(u,.34,.5),'ear3',{type:'dpPerson',x:565,y:350,color:DPBLUE,label:'几米外听者',tip:'蜂鸣器有时靠近听者，有时远离听者。'});
 add(S,seg(u,.48,.66),'near3',dpCard(165,366,220,54,'靠近听者','音调偏高','蜂鸣器转向听者时，二者相互接近。'));
 add(S,seg(u,.58,.74),'far3',dpCard(395,366,220,54,'远离听者','音调偏低','蜂鸣器转离听者时，二者相互远离。'));
 add(S,seg(u,.68,.86),'def3',dpCard(340,452,600,74,'多普勒效应','波源与观察者相互靠近或远离时，接收到的波的频率发生变化','教材定义。'));
 add(S,seg(u,.84,1),'year3',dpText(340,524,'1842 年 · 多普勒','ts','教材开篇介绍的历史背景。'))});

chapter('2 · 波源运动怎样改变波前分布');
step(13,'先看波源不动：波源每隔一个周期发出一个同相波面，圆形波前以波源为圆心向四周均匀扩散。相邻波前间距在各个方向都等于波长，所以各个方向静止观察者接收到的频率都等于波源频率。',(S,u)=>{
 dpWipe(S,u);
 const mt=1.4+4.2*seg(u,.06,.9);
 add(S,seg(u,.03,.1),'field4',dpWaveFixed({clip:'dpf4',time:mt,centers:false,label:'静止波源的同心圆形波前',tip:'每个蓝圈表示一个同相波面；对声波可理解为密部，对水波可理解为波峰；相邻蓝圈间距等于波长。'}));
 add(S,seg(u,.1,.2),'src4',{type:'dpSolid',x:340,y:225,r:12,fill:DPORANGE,label:'波源 S',lx:340,ly:256,tip:'波源静止，所有波前的圆心都在这里。'});
 add(S,seg(u,.22,.34),'obs4a',{type:'dpPerson',x:548,y:230,color:DPGREEN,label:'右侧观察者',tip:'静止时接收频率等于波源频率。'});
 add(S,seg(u,.22,.34),'obs4b',{type:'dpPerson',x:132,y:230,color:DPPURPLE,label:'左侧观察者',tip:'静止时接收频率也等于波源频率。'});
 const per4=1/.55,ph4=((mt%per4)+per4)%per4,th4=-.45,r4a=44*(ph4+per4),r4b=44*(ph4+2*per4);
 const l4x1=340+r4a*Math.cos(th4),l4y1=225+r4a*Math.sin(th4),l4x2=340+r4b*Math.cos(th4),l4y2=225+r4b*Math.sin(th4);
 add(S,seg(u,.36,.52),'lam4',dpDouble(l4x1,l4y1,l4x2,l4y2,DPGREEN,'λ','双箭头沿同一条径向连接相邻两个同相波面；这个间距就是波长，各方向相同。',(l4x1+l4x2)/2+22,(l4y1+l4y2)/2-8));
 add(S,seg(u,.52,.7),'same4',dpCard(340,455,570,70,'波源、观察者都静止','接收频率 = 波源频率','1 秒内通过观察者的同相波面数目不变。'));
 add(S,seg(u,.72,1),'legend4',dpText(340,520,'蓝圈：同相波面 · 圆心：发出时的波源位置','tm','后面每一步都沿用这个约定。'))});
step(13,'关键构图来了：波源边向右运动边发声。每一个波前仍以它“发出那一刻”的波源位置为圆心扩散，半径等于波速乘已传播时间；它不是以波源当前位置为圆心。小灰点标出这些发射位置。',(S,u)=>{
 dpWipe(S,u);
 const mt=.55+4.2*seg(u,.08,.84),vx=14,wv=44,cx=340+vx*mt;
 add(S,seg(u,.03,.1),'field5',dpWaveFixed({clip:'dpf5',time:mt,cx,cy:225,vx,wv,freq:.55,centers:true,label:'运动波源：圆心跟着发射位置留在后面',tip:'小灰点是各波前发出时波源的位置；圆半径仍按波速×已传播时间增大。'}));
 add(S,seg(u,.04,.12),'track5',dpLine([[340,225],[cx,225]],DPORANGE,3,'波源在这段时间内的运动轨迹。'));
 add(S,seg(u,.05,.14),'src5',{type:'dpSolid',x:cx,y:225,r:12,fill:DPORANGE,label:'现在的波源',lx:cx,ly:258,tip:'当前位置只表示波源现在在哪里，不是老波前的圆心。'});
 const age=mt,rc=wv*age;
 if(mt>.8){
  add(S,seg(u,.26,.42),'center5',{type:'dpSolid',x:340,y:225,r:6,fill:DPGRAY,label:'发出时位置',lx:300,ly:205,tip:'最早这个波前的圆心。'});
  add(S,seg(u,.36,.54),'radius5',dpArr(340,225,340+rc*.7,225-rc*.7,DPGREEN,'r = v波 Δt','半径由波在介质中传播的时间决定。',10,-12));
 }
 add(S,seg(u,.55,.75),'wrong5',dpCard(178,455,270,70,'错误画法','所有圆都以当前波源位置为圆心','这样就会漏掉多普勒效应的核心。'));
 add(S,seg(u,.62,.82),'right5',dpCard(502,455,270,70,'正确画法','圆心留在各自的发射位置','圆心不同，前后间距才会不同。'));
 add(S,seg(u,.8,1),'note5',dpText(340,520,'波速仍由介质决定；每个圆向外扩张的快慢相同','tm','变化的是圆心的位置分布，不是介质中的波速。'))});
step(13,'持续发声后，波源前方的波前挤密，后方的波前稀疏。原因是相邻波前的圆心被波源运动错开：前方间距变为 (v波−v源)T，后方间距变为 (v波+v源)T。教材只要定性理解，不要求记住这个式子。',(S,u)=>{
 dpWipe(S,u);
 const mt=3.25,vx=15,wv=44,f=.6,cx=350,period=1/f,ph=mt%period,a1=ph+period,a2=ph+2*period;
 add(S,seg(u,.03,.1),'field6',dpWaveFixed({clip:'dpf6',time:mt,cx,cy:220,vx,wv,freq:f,centers:true,label:'向右运动的波源：前方压缩、后方拉伸',tip:'所有圆半径都按同一波速增大，但圆心错开。'}));
 add(S,seg(u,.08,.16),'src6',{type:'dpSolid',x:cx,y:220,r:12,fill:DPORANGE,label:'波源向右',lx:cx,ly:252,tip:'波源速度小于波速。'});
 add(S,seg(u,.12,.24),'move6',dpArr(cx-8,178,cx+62,178,DPORANGE,'v源','波源向右运动。',0,-15));
 const xf1=cx+(wv-vx)*a1,xf2=cx+(wv-vx)*a2,xb1=cx-(wv+vx)*a1,xb2=cx-(wv+vx)*a2;
 add(S,seg(u,.28,.44),'front6',dpDouble(xf1,220,xf2,220,DPGREEN,'前方 λ 短','双箭头沿波源运动方向真实连接相邻两个同相波前；前方间距为 (v波−v源)T，式子只帮助理解，教材不要求推导。',(xf1+xf2)/2,194));
 add(S,seg(u,.4,.56),'back6',dpDouble(xb1,220,xb2,220,DPPURPLE,'后方 λ 长','双箭头沿波源运动方向真实连接相邻两个同相波前；后方间距为 (v波+v源)T。',(xb1+xb2)/2,194));
 add(S,seg(u,.58,.74),'samewave6',dpCard(340,445,575,72,'波速没有变','每个波前仍以同一速度向外扩散；变密或变疏来自发射位置错开','这是最常见的误解。'));
 add(S,seg(u,.74,1),'limit6',dpText(340,515,'本页只讨论波源速度小于波速；超过声速会出现马赫锥，超出本节范围','ts','实验台也会把波源速度限制在声速以下。'))});
step(13,'波前挤密或稀疏，直接改变静止观察者接收到的频率。波源向右运动时，右侧观察者在 1 秒内遇到更多同相波面，频率变高；左侧观察者遇到更少同相波面，频率变低。',(S,u)=>{
 dpWipe(S,u);
 const mt=3.1+1.2*seg(u,.08,.82),vx=15,wv=44,f=.6,cx=345;
 add(S,seg(u,.03,.1),'field7',dpWaveFixed({clip:'dpf7',time:mt,cx,cy:214,vx,wv,freq:f,h:270,centers:false,label:'同一波源，两侧观察者感受不同',tip:'右侧波前间距短，左侧波前间距长。'}));
 add(S,seg(u,.08,.16),'src7',{type:'dpSolid',x:cx,y:214,r:12,fill:DPORANGE,tip:'向右运动的波源。'});
 add(S,seg(u,.14,.26),'obsR7',{type:'dpPerson',x:558,y:222,color:DPGREEN,label:'右侧：偏高',tip:'波源接近右侧观察者。'});
 add(S,seg(u,.14,.26),'obsL7',{type:'dpPerson',x:122,y:222,color:DPPURPLE,label:'左侧：偏低',tip:'波源远离左侧观察者。'});
 add(S,seg(u,.28,.44),'tickR7',{type:'dpTicks',x:360,y:425,w:245,h:45,spacing:30,color:DPGREEN,label:'右侧：同样时间遇到更多波面',tip:'tick 间距按定性比例画，不表示精确计数。'});
 add(S,seg(u,.4,.56),'tickL7',{type:'dpTicks',x:75,y:425,w:245,h:45,spacing:58,color:DPPURPLE,label:'左侧：同样时间遇到更少波面',tip:'波前稀疏，接收频率变低。'});
 add(S,seg(u,.58,.78),'rule7',dpCard(340,372,570,64,'相互接近 → 接收频率变高','相互远离 → 接收频率变低','教材的核心结论。'));
 add(S,seg(u,.7,.86),'frame7',dpText(340,502,'固定布局只看波前间距；人形位置不表示同一坐标系中的真实运动','ts','波形几何与观察者图标是混合示意，不能用圆环碰到人形的次数直接数频率。'));
 add(S,seg(u,.78,1),'note7',dpText(340,535,'发射频率没有变；变的是观察者每秒接收到的同相波面数','tm','这也是“接收频率”这个说法的意义。'))});

chapter('3 · 观察者运动与两种机制');
step(13,'再看波源不动、观察者运动。波前仍然是同心圆，分布没有被观察者改变；但观察者迎着波前运动时，会更快地与一个又一个同相波面相遇，所以接收频率变高。',(S,u)=>{
 dpWipe(S,u);
 const mt=2.2+3.3*seg(u,.06,.84),px=560-64*seg(u,.18,.82);
 add(S,seg(u,.03,.1),'field8',dpWaveFixed({clip:'dpf8',time:mt,cx:330,cy:220,vx:0,wv:42,freq:.55,h:270,centers:false,label:'波源静止：波前分布保持同心',tip:'观察者运动不会改变已经传播出去的波前。'}));
 add(S,seg(u,.08,.16),'src8',{type:'dpSolid',x:330,y:220,r:12,fill:DPORANGE,label:'静止波源',lx:330,ly:252,tip:'波源不动。'});
 add(S,seg(u,.15,.28),'obs8',{type:'dpPerson',x:px,y:226,color:DPGREEN,label:'向波源运动',tip:'观察者迎着波前运动。'});
 add(S,seg(u,.24,.4),'moveobs8',dpArr(px+18,176,px-48,176,DPGREEN,'迎着波前','观察者自己的运动使相遇次数增加。',0,-15));
 add(S,seg(u,.42,.58),'tickbase8',{type:'dpTicks',x:365,y:420,w:235,h:42,spacing:52,color:DPGRAY,label:'若静止：原来的节奏',tip:'静止观察者的接收频率等于波源频率。'});
 add(S,seg(u,.5,.66),'tickmove8',{type:'dpTicks',x:80,y:420,w:235,h:42,spacing:39,color:DPGREEN,label:'迎着走：节奏变密',tip:'同样是定性比例。'});
 add(S,seg(u,.68,.88),'key8',dpCard(340,365,570,66,'波形没变，相遇变快','观察者运动时，改变的是“主动遇到同相波面”的快慢','与波源压缩波前是两种机制。'));
 add(S,seg(u,.84,1),'note8',dpText(340,520,'所以即使波源不动，观察者运动也能产生多普勒效应','tm','教材练习中的 C、D 就是在考这一点。'))});
step(13,'观察者顺着波的传播方向远离波源时，同相波面从后面追上来，单位时间内相遇次数减少，接收频率变低。把两种情形放在一起：波源运动改变波前间距；观察者运动改变遇到波前的快慢。二者都能造成“接近高、远离低”。',(S,u)=>{
 dpWipe(S,u);
 const mt=2.2+2.6*seg(u,.05,.72),px=475+55*seg(u,.18,.7);
 add(S,seg(u,.03,.1),'field9',dpWaveFixed({clip:'dpf9',time:mt,cx:300,cy:200,vx:0,wv:42,freq:.55,h:250,centers:false,panel:true,tip:'静止波源的波前仍然同心。'}));
 add(S,seg(u,.08,.16),'src9',{type:'dpSolid',x:300,y:205,r:12,fill:DPORANGE,tip:'静止波源。'});
 add(S,seg(u,.14,.26),'obs9',{type:'dpPerson',x:px,y:214,color:DPPURPLE,label:'远离波源',tip:'同相波面从后面追上观察者。'});
 add(S,seg(u,.24,.38),'awayarr9',dpArr(px-16,168,px+52,168,DPPURPLE,'顺着远离','相遇次数减少，频率变低。',0,-15));
 add(S,seg(u,.42,.58),'mecha9',dpCard(180,435,280,74,'波源运动','改变波前间距：前方压缩、后方拉伸','空间分布变了。'));
 add(S,seg(u,.5,.68),'mechb9',dpCard(500,435,280,74,'观察者运动','改变遇到波前的快慢','波前分布本身不变。'));
 add(S,seg(u,.68,.88),'same9',dpCard(340,356,570,62,'共同结果','相互接近：频率变高 · 相互远离：频率变低','判断时先看相对运动。'));
 add(S,seg(u,.82,1),'note9',dpText(340,520,'教材本节只要求定性判断，不要求推导多普勒频率公式','ts','实验台中的定量数值是一维理想模型，便于核对趋势。'))});

chapter('4 · 应用、练习与回顾');
step(13,'多普勒测速仪利用反射波频率的变化测速。行进中的车辆或水流会改变反射波返回时的频率；仪器发射频率已知，测出反射波频率变化多少，就能知道速度。公路上可测车辆，海底也可测水流。',(S,u)=>{
 dpWipe(S,u);
 add(S,seg(u,.04,.14),'road10',dpLine([[70,290],[610,290]],DPGRAY,3,'公路。'));
 const carX=390+45*seg(u,.08,.78);
 add(S,seg(u,.08,.18),'car10',{type:'dpVehicle',x:carX,y:274,color:DPBLUE,label:'行驶车辆',tip:'车辆正在行驶，速度未知。'});
 add(S,seg(u,.18,.32),'speed10',dpArr(carX-8,226,carX+55,226,DPBLUE,'v车','车辆沿公路行驶；测速仪利用反射波频率变化测速。',0,-15));
 add(S,seg(u,.14,.26),'meter10',{type:'dpSolid',x:175,y:145,r:14,fill:DPGREEN,label:'测速仪',lx:175,ly:178,tip:'发射频率已知的超声波，并接收反射波。'});
 add(S,seg(u,.24,.4),'emit10',dpArr(190,150,carX-30,253,DPGREEN,'','超声波斜射向行驶车辆；为看清方向，往返两条线略错开。'));
 add(S,seg(u,.3,.46),'emitlab10',dpText(292,176,'发射：频率已知','tm','测速仪发出的超声波频率已知。'));
 add(S,seg(u,.38,.56),'refl10',dpArr(carX-15,265,195,166,DPORANGE,'','返回波的频率变化多少与车辆速度有关；为看清方向，往返两条线略错开。'));
 add(S,seg(u,.46,.62),'refllab10',dpText(286,240,'反射：频率改变','tm','车辆反射后的返回波频率发生变化。'));
 add(S,seg(u,.55,.74),'water10',dpCard(493,424,265,78,'水下多普勒测速仪','测海底水流速度，为养殖场选址','教材图3.5-4对应应用。'));
 add(S,seg(u,.65,.84),'traffic10',dpCard(188,424,270,78,'交通测速','测速同时可拍摄车牌并打印速度','教材原文应用。'));
 add(S,seg(u,.8,1),'principle10',dpText(340,515,'关键不是“声音变大变小”，而是频率发生了可测量的变化','tm','响度变化不是多普勒效应的本质。'))});
step(13,'医学中的“彩超”向人体内发射频率已知的超声波，血流反射后频率发生改变，由频率变化推知血流速度；超声束要斜向血流，因为测量的是沿波束方向的速度分量。光波或电磁波也有多普勒效应：把星体元素发光频率与地面静止时的频率对照，能判断并测算星体靠近或远离我们的速度；本节只看定性方向。',(S,u)=>{
 dpWipe(S,u);
 add(S,seg(u,.04,.14),'medframe11',dpLine([[45,86],[315,86],[315,362],[45,362],[45,86]],DPGRAY,2,'彩超应用区域。'));
 add(S,seg(u,.06,.16),'medtitle11',dpText(180,108,'彩超：测血流速度','th','向人体内发射频率已知的超声波。'));
 add(S,seg(u,.14,.26),'probe11',{type:'dpSolid',x:95,y:145,r:13,fill:DPGREEN,label:'探头',lx:136,ly:145,tip:'发射并接收超声波。'});
 add(S,seg(u,.24,.38),'probearr11',dpArr(108,158,194,264,DPGREEN,'','超声波斜射向血流；血流速度沿波束方向的分量不为零。'));
 add(S,seg(u,.3,.44),'probelab11',dpText(238,199,'斜射入血流','ts','发射频率已知；频率变化反映血流速度沿波束方向的分量。'));
 add(S,seg(u,.36,.48),'vessel11',dpLine([[82,270],[278,270]],DPRED,12,'血管示意，血流沿血管方向流动。'));
 add(S,seg(u,.44,.56),'bloodflow11',dpArr(96,288,154,288,DPRED,'血流','血流方向沿血管。',8,1));
 for(let i=0;i<4;i++)add(S,seg(u,.42+i*.04,.54+i*.04),'blood11'+i,{type:'dpSolid',x:105+i*38+35*seg(u,.55,.9),y:270,r:5,fill:DPRED,tip:'血液中的反射点随血流运动。'});
 add(S,seg(u,.58,.7),'medresult11a',dpText(180,318,'反射频率变化 → 血流速度','tm','可检查心脏、大脑和眼底血管等。'));
 add(S,seg(u,.64,.76),'medresult11b',dpText(180,342,'只测沿波束方向的速度分量','ts','所以超声束必须斜向血流，不能与血流垂直。'));
 add(S,seg(u,.1,.2),'starframe11',dpLine([[350,86],[635,86],[635,400],[350,400],[350,86]],DPGRAY,2,'星体运动测量区域。'));
 add(S,seg(u,.12,.22),'startitle11',dpText(492,108,'星光：对照频率测运动','th','把星体元素发光频率与地面静止时的频率对照，可判断并测算靠近或远离的速度；本节只看定性方向。'));
 add(S,seg(u,.2,.3),'star11',{type:'dpSolid',x:592,y:139,r:10,fill:DPORANGE,label:'星体',lx:592,ly:166,tip:'宇宙中的星球在运动。'});
 const base=[470,500,530],rows=[[0,180,DPBLUE,'静止元素'],[-18,235,DPPURPLE,'远离：频率偏低'],[18,290,DPGREEN,'靠近：频率偏高']];
 rows.forEach((row,ri)=>{
  add(S,seg(u,.3+ri*.09,.42+ri*.09),'speclab'+ri,dpText(398,row[1],row[3],'ts',ri===0?'地面静止元素的特征频率。':(ri===1?'频率变低，判断星体远离。':'频率变高，判断星体靠近。')));

  base.forEach((x,i)=>add(S,seg(u,.32+ri*.09,.44+ri*.09),'spec'+ri+'_'+i,dpLine([[x+row[0],row[1]-20],[x+row[0],row[1]+20]],row[2],3,'竖线表示元素发光的特征频率位置。')));
 });
 add(S,seg(u,.58,.7),'freqaxis11',dpArr(425,326,595,326,DPGRAY,'','频率增大的方向。'));
 add(S,seg(u,.62,.74),'freqaxislab11',dpText(510,348,'频率增大方向','ts','对照静止频率位置看整体偏移。'));
 add(S,seg(u,.7,.84),'redshift11',dpText(492,374,'偏低常称红移 · 偏高常称蓝移','ts','教材只要求根据频率变化判断靠近或远离；名称为拓展。'));
 add(S,seg(u,.8,1),'em11',dpText(340,510,'光波、电磁波也有多普勒效应','th','教材结论。'))});
step(13,'教材练习：甲每隔 1 s 向乙抛一个球。若乙向甲跑来，球与乙相遇的时间间隔小于 1 s；乙靠近越快，间隔越短。火车鸣笛题中，音调比原来低的是 B（火车离观察者驶去）和 D（观察者乘汽车远离静止火车）。',(S,u)=>{
 dpWipe(S,u);
 add(S,seg(u,.04,.14),'thrower12',{type:'dpPerson',x:145,y:190,color:DPORANGE,label:'甲：每 1 s 抛球',tip:'发球间隔不变，类比波源频率不变。'});
 const bp=seg(u,.12,.8),cx12=515-70*bp;
 add(S,seg(u,.04,.14),'catcher12',{type:'dpPerson',x:cx12,y:190,color:DPGREEN,label:'乙向甲跑来',tip:'乙实际向甲移动，接球间隔变短。'});
 for(let i=0;i<6;i++){
  const bx12=190+340*((bp+i*.18)%1);
  if(bx12<cx12-4)add(S,seg(u,.12+i*.04,.24+i*.04),'ball12'+i,{type:'dpSolid',x:bx12,y:162,r:6,fill:DPBLUE,tip:'球类比同相波面；这只是类比。'});
 }
 add(S,seg(u,.28,.44),'run12',dpArr(cx12-30,138,cx12-110,138,DPGREEN,'向甲跑','相遇间隔 < 1 s；速度越大，间隔越短。',0,-15));
 const rows=[
  ['A 火车向静止观察者驶来','接近 → 偏高',DPGRAY],
  ['B 火车离静止观察者驶去','远离 → 偏低 √',DPGREEN],
  ['C 观察者向静止火车运动','接近 → 偏高',DPGRAY],
  ['D 观察者远离静止火车','远离 → 偏低 √',DPGREEN]
 ];
 rows.forEach((r,i)=>{
  const yy=295+i*58;
  add(S,seg(u,.45+i*.08,.58+i*.08),'row12'+i,dpCard(340,yy,590,52,r[0],r[1],r[2]===DPGREEN?'符合“比原来低”。':'不符合“比原来低”。'));
 });
 add(S,seg(u,.82,1),'ans12',dpText(340,528,'答案：B、D','th','只看是否相互远离。'))});
step(13,'回顾：多普勒效应是波源与观察者相互靠近或远离时，接收频率发生变化。波源运动会使前方波前压缩、后方拉伸；观察者运动不改变波前分布，却改变遇到同相波面的快慢。测速仪、彩超和星体运动测量都利用频率变化。',(S,u)=>{
 dpWipe(S,u);
 add(S,seg(u,.04,.18),'sum13a',dpCard(172,128,270,84,'① 定义','相互靠近或远离时，接收频率改变','不是响度变化。'));
 add(S,seg(u,.16,.32),'sum13b',dpCard(508,128,270,84,'② 波源运动','前方波前密、后方波前疏','圆心留在发射时刻的位置。'));
 add(S,seg(u,.3,.46),'sum13c',dpCard(172,270,270,84,'③ 观察者运动','波前分布不变，相遇快慢改变','迎面相遇频率高，远离频率低。'));
 add(S,seg(u,.44,.6),'sum13d',dpCard(508,270,270,84,'④ 应用','测速仪 · 彩超 · 星体运动','都测频率变化。'));
 add(S,seg(u,.58,.78),'finalfield13',dpWaveFixed({x:145,y:340,w:390,h:145,cx:340,cy:412,vx:10,wv:32,freq:.75,time:2.4,clip:'dpf13',centers:true,panel:true,ringWidth:1.8,tip:'最后再看一次核心画面：圆心错开，前方压缩、后方拉伸。'}));
 add(S,seg(u,.66,.84),'finalsrc13',{type:'dpSolid',x:340,y:412,r:9,fill:DPORANGE,tip:'向右运动的波源。'});
 add(S,seg(u,.78,1),'go13',dpText(340,525,'到实验台调波源速度和观察者状态，亲自核对发射频率与接收频率','tm','重点比较波前分布和读数变化。'))});
