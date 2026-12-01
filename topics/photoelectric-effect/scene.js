/* 光电效应 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
function peHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function peArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-10*ux,by=y2-10*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${peHead(x2,y2,Math.atan2(dy,dx),color,8)}`;
}
registerType('peSvg',(it,T,o,tp)=>`<g${o}${tp}>${it.html}</g>`);
registerType('peCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('peArrow',(it,T,o,tp)=>`<g${o}${tp}>${peArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??12),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`);

const PE_RED='#dc2626',PE_ORANGE='#f97316',PE_YELLOW='#eab308',PE_BLUE='#2563eb',PE_CYAN='#0891b2',PE_PURPLE='#7c3aed',PE_GREEN='#059669',PE_GRAY='#64748b',PE_DARK='#1f2937';
const PE_H=6.62607015e-34,PE_E=1.602176634e-19,PE_HEV=4.135667696e-15;
const peWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const peText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const peCard=(x,y,w,h,rows,tip='',align='middle')=>({type:'peCard',x,y,w,h,rows,tip,align});
const peArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3,dash=false)=>({type:'peArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const peSvg=(html,tip='')=>({type:'peSvg',html,tip,x:0,y:0,w:680,h:540});
function peT(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function peLine(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function peMix(a,b,f){
 const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));
 return'#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*f).toString(16).padStart(2,'0')).join('');
}
function peWavePath(x,y,len,amp,nw,phase=0){
 const pts=[];for(let i=0;i<=80;i++){const xx=x+len*i/80,yy=y-amp*Math.sin(2*Math.PI*(i/80*nw)-phase);pts.push([xx,yy])}
 return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
}
function peEPlate(x,y,len,nw,phase=0){
 const pts=[];for(let i=0;i<=60;i++){const xx=x+len*i/60,yy=y-10*Math.sin(2*Math.PI*(i/60*nw)-phase);pts.push([xx,yy])}
 return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
}
/* 光电流-电压特性曲线（示意）：遏止电压 Uc 处电流为 0，之后上升到饱和电流。 */
function peIUPlotSvg(x,y,w,h,curves){
 /* curves: [{nu14,Isat,lab,color}] Uc 由方程算：Uc=(hν-W0)/e；这里用给定 Uc。 */
 let s=`<g>`;
 s+=peLine(x,y,x,y-h,PE_GRAY,1.4)+peLine(x,y,x+w,y,PE_GRAY,1.4);
 s+=peHead(x,y-h,-Math.PI/2,PE_GRAY,7)+peHead(x+w,y,0,PE_GRAY,7);
 const U0=1.6,U1=-2.0;
 const X=U=>x+(U-U1)/(U0-U1)*w, Y=I=>y-I*(h-30);
 s+=peT(x+w/2,y+36,'电压 U','ts');
 s+=`<text class="ts" x="0" y="0" transform="translate(${x-34} ${y-h/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central" data-tip="${esc('纵轴是光电流 I（示意，不按真实安培数）。')}">光电流 I</text>`;
 s+=peLine(X(0),y,X(0),y-h,PE_GRAY,.8,true,.4)+peT(X(0),y+16,'0','tiny');
 for(const c of curves){
  const uc=c.Uc,pts=[];
  for(let i=0;i<=60;i++){
   const U=U1+(U0-U1)*i/60;
   let I=0;
   if(U>uc&&U<0)I=c.Isat*Math.pow((U-uc)/(-uc),.7);
   else if(U>=0)I=c.Isat;
   pts.push([X(U),Y(Math.min(1.05,I))]);
  }
  s+=`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${c.color}" stroke-width="3" stroke-linecap="round" data-tip="${esc(c.lab+'：遏止电压 Uc='+uc.toFixed(2)+' V，饱和电流由光强决定。')}"/>`;
  s+=peLine(X(uc),y,X(uc),Y(c.Isat*.55),c.color,1.6,true,.85)+peT(X(uc),y+30,'Uc'+c.sub,'tiny','middle','使光电流减为 0 的反向电压。');
 }
 s+=peT(x+w-8,y-h+18,'U≥0：饱和电流（光强越大越大）','ts','end','所有光电子都被阳极收集。');
 s+=peT(x+w-8,y-h+40,'-Uc<U<0：部分光电子被阻挡','ts','end','只有初动能足够大的光电子能到达阳极。');
 s+=peT(x+w-8,y-h+62,'U≤-Uc：I=0','ts','end','连最大初动能的光电子也到不了阳极。');
 return s+'</g>';
}
const PE_METALS=[
 {name:'钨',vc:10.95,W0:4.54,col:'#94a3b8'},
 {name:'钙',vc:7.73,W0:3.20,col:'#f97316'},
 {name:'钠',vc:5.53,W0:2.29,col:'#eab308'},
 {name:'钾',vc:5.44,W0:2.25,col:'#a855f7'},
 {name:'铷',vc:5.15,W0:2.13,col:'#ef4444'}
];
function peMetalTable(x,y,cols=[0,1,2,3,4],row2=null){
 const cw=96,lw=96;
 const w=lw+cols.length*cw;
 let s=`<g><rect x="${x}" y="${y}" width="${w}" height="64" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=peT(x+10,y+20,'金属','th','start');
 cols.forEach((mi,i)=>{const m=PE_METALS[mi];s+=peT(x+lw+cw*i+cw/2,y+20,m.name,'th','middle')});
 s+=peT(x+10,y+48,'νc /10¹⁴ Hz','tm','start');
 cols.forEach((mi,i)=>{s+=peT(x+lw+cw*i+cw/2,y+48,PE_METALS[mi].vc.toFixed(2),'ts','middle')});
 return s+'</g>';
}

chapter('1 · 光电效应的发现与实验规律');
step(13,'把一块锌板连接在验电器上，使锌板带负电，验电器指针张开。用紫外线灯照射锌板，发现指针张角变小——说明锌板带的负电荷变少了。这意味着紫外线让电子从锌板表面逸出。照射到金属表面的光能使金属中的电子从表面逸出，这种现象称为光电效应，逸出的电子常称为光电子。',(S,u)=>{
 peWipe(S,u);
 const close=seg(u,.45,.85);
 const ang=.55-.4*close;
 let zinc=`<rect x="100" y="330" width="95" height="46" rx="6" fill="#475569" stroke="var(--border-strong)" stroke-width="1.5" data-tip="${esc('锌板：演示用金属板。')}"/>`;
 zinc+=peT(147,326,'锌板（带负电）','th');
 for(let i=0;i<4;i++)zinc+=`<circle cx="${118+i*22}" cy="353" r="4" fill="${PE_BLUE}" opacity="${.9-.5*close}" data-tip="${esc('锌板上的多余电子（负电荷）。')}"/>`;
 zinc+=peLine(195,353,360,353,PE_GRAY,2.5)+peLine(360,353,360,430,PE_GRAY,2.5)+peLine(360,430,430,430,PE_GRAY,2.5);
 zinc+=peT(278,344,'连接导线','tiny');
 let leaf=`<line x1="430" y1="272" x2="430" y2="432" stroke="${PE_GRAY}" stroke-width="3"/><rect x="402" y="432" width="56" height="12" rx="4" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(const s of [-1,1]){
  const ex=430+s*46*Math.sin(ang),ey=272+46*Math.cos(ang);
  leaf+=`<line x1="430" y1="272" x2="${ex}" y2="${ey}" stroke="${PE_CYAN}" stroke-width="5" stroke-linecap="round" data-tip="${esc('验电器金属箔：带电时相互排斥而张开。')}"/>`;
 }
 leaf+=peT(470,250,'验电器','th','start','金属箔张角变小说明负电荷减少了。');
 let lamp=`<path d="M110 150 L180 150 L172 190 L118 190 Z" fill="${PE_PURPLE}" opacity=".85" stroke="var(--border-strong)"/><rect x="128" y="132" width="44" height="18" rx="6" fill="${PE_PURPLE}"/>`;
 for(let i=0;i<3;i++)lamp+=peLine(140+i*14,196,140+i*14,300-i*8,PE_PURPLE,2.4,true,.85,'紫外线照射锌板表面。');
 lamp+=peT(145,120,'紫外线灯','th');
 let rays='';
 for(let i=0;i<7;i++){
  const ph=i*.9,u2=seg(u,.3+i*.04,.55+i*.04);
  if(u2>0)rays+=`<circle cx="${150+((i*37)%60)-30}" cy="${326-((i*53)%64)*u2}" r="4.5" fill="${PE_CYAN}" opacity="${.9*u2}" data-tip="${esc('逸出的光电子。')}"/>`;
 }
 add(S,seg(u,.05,.95),'exp1',peSvg(zinc+leaf+lamp+rays,'紫外线照射后验电器指针张角变小。'));
 add(S,seg(u,.3,.5),'hist1',peCard(500,140,160,80,['1887 年','赫兹在研究电磁波时偶然发现','接收电路间隙受光照更易产生电火花'],'这是最早发现的光电效应。','start'));
 add(S,seg(u,.55,.8),'def1',peCard(340,470,590,64,['光电效应：照射到金属表面的光使电子从表面逸出','逸出的电子称为光电子','发生光电效应的最低频率与金属有关（后述）'],'先记住现象，实验规律在下一步给出。'));
});
step(13,'下面用图 4.2-1 所示的电路研究光电效应。阴极 K 和阳极 A 是密封在真空玻璃管中的两个电极；阴极 K 受光照时发射光电子，阳极 A 吸收光电子，在电路中形成光电流。K 与 A 之间的电压 U 可以调整，电源的正负极也可以对调。',(S,u)=>{
 peWipe(S,u);
 let tube=`<rect x="70" y="150" width="540" height="180" rx="22" fill="rgba(148,163,184,.08)" stroke="${PE_GRAY}" stroke-width="2" data-tip="${esc('真空光电管。')}"/>`;
 tube+=peT(120,180,'光','th');
 for(let i=0;i<3;i++)tube+=`<path d="${peWavePath(88,215+i*32,100,9,2.6,i)}" fill="none" stroke="${PE_YELLOW}" stroke-width="3" data-tip="${esc('照射阴极 K 的入射光。')}"/>`;
 tube+=peLine(200,190,200,290,PE_DARK,6)+peLine(200,190,200,290,PE_CYAN,2,true,.5,'阴极 K：受光照发射光电子。');
 for(let i=0;i<6;i++)tube+=`<circle cx="${235+i*36}" cy="${228+(i%3)*24}" r="4" fill="${PE_ORANGE}" opacity=".9" data-tip="${esc('在管内运动的光电子。')}"/>`;
 tube+=peLine(450,190,450,290,PE_DARK,6)+peLine(450,190,450,290,PE_CYAN,2,true,.5,'阳极 A：吸收光电子。');
 tube+=peT(200,318,'阴极 K','th')+peT(450,318,'阳极 A','th');
 tube+=peLine(200,292,200,398,PE_GRAY,2.5)+peLine(200,398,450,398,PE_GRAY,2.5)+peLine(450,398,450,292,PE_GRAY,2.5);
 tube+=peLine(318,388,318,408,PE_GRAY,2.5)+peLine(338,391,338,405,PE_GRAY,5)+'<line x1="346" y1="398" x2="397" y2="398" stroke="'+PE_GRAY+'" stroke-width="2.5"/>';
 tube+=`<circle cx="412" cy="398" r="15" fill="var(--surface1)" stroke="${PE_GRAY}" stroke-width="2"/>${peT(412,398,'A','th','middle','电流表：测量光电流 I。')}`;
 tube+=peT(318,384,'电压 U（可换极）','tm','middle','图 4.2-1：电源极性可对调，用于研究加速或减速电场对光电流的影响。');
 add(S,seg(u,.05,.95),'tube2',peSvg(tube,'阴极 K 发射光电子，阳极 A 收集，形成光电流。'));
 add(S,seg(u,.5,.75),'note2',peCard(340,478,590,56,['注意：电压 U=0 时光电流 I 并不为 0','因为光电子逸出后具有初速度，仍能到达阳极'],'这提示光电子有初动能，后面会用遏止电压测量它。'));
});
step(13,'科学家通过实验发现了光电效应的几条重要规律。一是存在截止频率：入射光的频率减小到某一数值 νc 时光电流消失，这表明已经没有光电子了，νc 称为截止频率（或极限频率）；频率低于 νc 时不发生光电效应。二是存在饱和电流：光照条件不变时，电压增大光电流趋于饱和值——单位时间内阴极发射的光电子数目一定，电压足够大时所有光电子都被阳极吸收。三是存在遏止电压：反向电压使光电流减为 0，这个电压称为遏止电压 Uc。',(S,u)=>{
 peWipe(S,u);
 const curves=[{Uc:-.55,Isat:.55,sub:'1',color:PE_BLUE,lab:'频率 ν₁ 光电流曲线'},{Uc:-1.05,Isat:.95,sub:'2',color:PE_PURPLE,lab:'频率 ν₂（更高）且光更强的曲线'}];
 add(S,seg(u,.05,.5),'plot3',peSvg(peIUPlotSvg(80,400,420,240,curves),'光电流-电压特性曲线示意：ν₂ 对应的截止频率更大（更靠左），光更强时饱和电流更大。'));
 add(S,seg(u,.24,.4),'cut3',peCard(560,140,110,86,['截止频率 νc','频率低于它','不发生光电效应'],'不同金属的 νc 不同，与金属性质有关。','start'));
 add(S,seg(u,.42,.58),'sat3',peCard(560,250,110,86,['饱和电流','单位时间光电子数一定','光越强饱和电流越大'],'光的频率不变时，入射光越强，单位时间发射的光电子越多。','start'));
 add(S,seg(u,.6,.78),'stop3',peCard(560,360,110,86,['遏止电压 Uc','反向电压使 I=0','光电子有最大初速度'],'使光电流减小到 0 的反向电压。','start'));
 add(S,seg(u,.8,.96),'sum3',peCard(340,492,590,44,['还有一条：光电效应几乎是瞬时发生的——频率超过 νc 时，无论入射光多微弱，都立即产生光电流'],'“瞬时”与经典理论的“需要积累时间”直接矛盾。'));
});
step(13,'遏止电压的存在意味着光电子具有一定的初速度，其上限 vc 满足 ½mvc²=eUc。进一步的实验表明：同一种金属对一定频率的光，无论光的强弱如何，遏止电压都一样；光的频率改变时，Uc 也改变。这意味着——对于同一种金属，光电子的能量只与入射光的频率有关，而与入射光的强弱无关。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.24),'emit4',peSvg(`<rect x="90" y="180" width="120" height="36" rx="6" fill="#475569" stroke="var(--border-strong)"/>${peT(150,176,'金属表面','th','middle','逸出电子具有初速度。')}${peArrowSvg(150,180,150,96,PE_ORANGE,4)}${peT(150,84,'光电子','th','middle','逸出电子具有初速度，能克服一定的反向电压。')}${peLine(340,150,500,150,PE_BLUE,3,true,.8)}${peLine(340,168,500,168,PE_BLUE,3,true,.8)}${peT(420,140,'反向电场（遏止电压 Uc）','tm','middle','电场使电子减速；调到恰好到不了阳极时，Uc 对应最大初动能。')}`,'遏止电压测量光电子的最大初动能。'));
 add(S,seg(u,.26,.48),'eq4',peCard(340,268,560,84,['½mvc² = eUc','Ek(max) = ½mvc² = eUc','Uc 与光强无关，只由频率决定'],'由此得到：光电子最大初动能与入射光频率有关、与强弱无关。'));
 add(S,seg(u,.5,.72),'inst4',peCard(340,388,560,84,['光电效应具有瞬时性','频率超过 νc 时，无论入射光多微弱，都立即产生光电流','精确测量表明产生电流的时间很快'],'“立即”与“需要积累能量”的经典图像矛盾。'));
 add(S,seg(u,.74,.94),'key4',peText(340,492,'四条实验规律：截止频率 νc · 饱和电流 · 遏止电压 Uc · 瞬时性','th','下一步看经典电磁理论能否解释它们。'));
});

chapter('2 · 经典解释的困难');
step(13,'金属中原子外层的电子会脱离原子做无规则的热运动，但在温度不很高时电子并不能大量逸出金属表面——这表明金属表面层内存在一种力阻碍电子逃逸，电子要逸出必须获得一些能量。要使电子脱离某种金属，需要外界对它做功，这个功的最小值叫作这种金属的逸出功 W0。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.24),'surf5',peSvg(`<rect x="230" y="200" width="220" height="140" rx="8" fill="#334155" stroke="var(--border-strong)" stroke-width="2"/><rect x="230" y="200" width="220" height="14" rx="6" fill="#475569" data-tip="${esc('金属表面层：存在阻碍电子逃逸的力。')}"/>${peT(340,178,'金属表面','th','middle','电子要逸出，必须获得至少 W0 的能量克服阻碍。')}`,'金属表面存在逸出势垒。'));
 for(let i=0;i<3;i++){
  const yy=240+i*36;
  add(S,seg(u,.2+i*.06,.4+i*.06),'el5'+i,peSvg(`<circle cx="${270+i*40}" cy="${yy}" r="7" fill="${PE_CYAN}"/><path d="M${270+i*40} ${yy} q10 -18 26 -26" fill="none" stroke="${PE_ORANGE}" stroke-width="2.4" stroke-dasharray="4 4"/>`,'金属中的自由电子示意。'));
 }
 add(S,seg(u,.46,.68),'def5',peCard(340,392,560,90,['逸出功 W0：使电子从金属中脱离所需做功的最小值','不同金属的 W0 不同（见下表）','电子吸收的能量超过 W0 才能逸出成光电子'],'W0 是金属本身的特性，与入射光无关。'));
 add(S,seg(u,.7,.92),'note5',peText(340,505,'光越强，逸出的电子数越多，光电流也越大——这部分与实验相符','tm','接下来看经典电磁理论还预言了什么。'));
});
step(13,'按光的电磁理论，人们还应得出三条结论：不管光的频率如何，只要光足够强，电子都可以获得足够能量从而逸出表面，不应存在截止频率；光越强，光电子的初动能应该越大，所以遏止电压 Uc 应该与光的强弱有关；如果光很弱，按经典理论估算，电子需要几分钟到十几分钟才能获得逸出所需的能量，这个时间远远大于实验中产生光电流的时间。这些结论都与实验结果相矛盾。',(S,u)=>{
 peWipe(S,u);
 const rows=[
  ['光足够强总能逸出，不应有截止频率','存在截止频率 νc','低于它无论多强都没有光电流'],
  ['光越强，Uc 应随光强增大','同一频率下 Uc','与光强无关'],
  ['弱光下电子要积累几分钟才逸出','光电效应','几乎瞬时发生']
 ];
 let t=`<g><rect x="60" y="96" width="560" height="290" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 t+=peT(86,124,'经典电磁理论预言','th','start')+peT(392,124,'实验事实','th','start');
 [146,208,286,364].forEach(yy=>{t+=peLine(80,yy,604,yy,'#334155',1,true,.5)});
 rows.forEach((r,ri)=>{
  const yy=170+ri*78;
  t+=peT(86,yy-8,r[0],'tm','start')+peT(392,yy-8,r[1],'tm','start')+peT(392,yy+10,r[2],'tm','start')+peT(612,yy,'✗','th','middle','预言与实验矛盾。');
 });
 t+='</g>';
 add(S,seg(u,.06,.5),'table6',peSvg(t,'经典电磁理论对光电效应的三条预言全部与实验矛盾。'));
 add(S,seg(u,.5,.72),'work6',peSvg(peMetalTable(60,398,PE_METALS.map((m,i)=>i)),'教材第 73 页表格：几种金属的截止频率（单位 10¹⁴ Hz）。'));
 add(S,seg(u,.74,.94),'crisis6',peCard(340,500,590,64,['这些矛盾说明：光的能量不能像经典理论那样“连续、可积累”','需要一个全新的假设——光的能量是“一份一份”的'],'爱因斯坦正是从普朗克的量子假说得到启发。'));
});

chapter('3 · 爱因斯坦的光电效应理论');
step(13,'爱因斯坦是在普朗克量子假说的基础上作出解释的。1905 年，他发表《关于光的产生和转化的一个试探性观点》，认为普朗克关于黑体辐射的观点还不够彻底：仅仅认为振动着的带电微粒的能量不连续是不够的，必须假定电磁波本身的能量也是不连续的——光本身就是由一个个不可分割的能量子组成的，频率为 ν 的光的能量子为 hν，这些能量子后来称为光子。',(S,u)=>{
 peWipe(S,u);
 const shift=90*seg(u,.2,.82);
 add(S,seg(u,.06,.2),'beam7',peSvg(`<path d="${peWavePath(72,232,536,30,5.2,0)}" fill="none" stroke="${PE_CYAN}" stroke-width="2.4" opacity=".5" data-tip="${esc('波形表示光是电磁波；粒子点表示光子，两种图像在中学层面只作概念示意。')}"/>`,'光既有电磁波图景，也有光子图景。'));
 for(let i=0;i<7;i++)add(S,seg(u,.18+i*.025,.48),'ph7'+i,peSvg(`<circle cx="${90+i*72+shift}" cy="232" r="10" fill="${PE_ORANGE}" stroke="var(--border-strong)" data-tip="${esc('一个圆点表示一个光子；间距和大小只是示意。')}"/>`,'光由一个个不可分割的能量子组成。'));
 add(S,seg(u,.5,.68),'ep7',peCard(340,344,430,72,['一个光子的能量','E = hν','频率 ν 越高，单个光子能量越大'],'光的强弱对应光子数目多少，不是单个光子能量。'));
 add(S,seg(u,.7,.9),'name7',peCard(340,449,590,66,['这些不可分割的能量子后来叫作光子（photon）','电磁场本身就是不连续的'],'这是爱因斯坦对普朗克能量子假设的推广。'));
});
step(13,'按照爱因斯坦的理论，当光子照到金属上时，它的能量可以被金属中的某个电子全部吸收。电子吸收一个光子获得的能量是 hν，其中一部分大小为 W0 的能量被用来脱离金属，剩下的是逸出后电子的初动能：hν = Ek + W0，即 Ek = hν − W0。这就是爱因斯坦光电效应方程，Ek 为光电子的最大初动能。',(S,u)=>{
 peWipe(S,u);
 const nu14=8;
 add(S,seg(u,.06,.22),'photon8',peSvg(`<circle cx="120" cy="150" r="16" fill="${PE_ORANGE}" stroke="var(--border-strong)"/><path d="${peWavePath(60,150,120,10,3,0)}" fill="none" stroke="${PE_CYAN}" stroke-width="2.4" opacity=".6"/><path d="${peWavePath(240,150,140,10,3,0)}" fill="none" stroke="${PE_CYAN}" stroke-width="2.4" opacity=".6"/>${peT(120,196,'一个光子 hν','th')}`,'光子携带能量 hν，被金属中的某个电子全部吸收。'));
 add(S,seg(u,.36,.58),'bars8',peSvg((()=>{
  const bx=330,bw=200,scale=52,hnuE=PE_HEV*nu14*1e14,W0e=2.29,Eke=hnuE-W0e;
  const h1=scale*(hnuE/3.6),h2=scale*(W0e/3.6),h3=scale*(Eke/3.6);
  let s=peLine(bx,300,bx+bw,300,PE_GRAY,1.6);
  s+=`<rect x="${bx}" y="${300-h1}" width="${bw}" height="${h1}" fill="${PE_PURPLE}" opacity=".85" rx="4" data-tip="${esc('光子能量 hν≈'+hnuE.toFixed(2)+' eV（ν=8×10¹⁴ Hz，钠）。')}"/>`;
  s+=`<rect x="${bx}" y="${300-h1-h2}" width="${bw}" height="${h2}" fill="${PE_GRAY}" opacity=".85" rx="4" data-tip="${esc('其中 W0≈'+W0e.toFixed(2)+' eV 用于克服逸出功。')}"/>`;
  s+=`<rect x="${bx}" y="${300-h1-h2-h3}" width="${bw}" height="${h3}" fill="${PE_GREEN}" opacity=".85" rx="4" data-tip="${esc('剩余 Ek≈'+Eke.toFixed(2)+' eV 是光电子初动能。')}"/>`;
  s+=peT(bx+bw/2,300-h1/2,'hν ≈ '+hnuE.toFixed(2)+' eV','tm','middle','光子能量全部被一个电子吸收。');
  s+=peT(bx+bw/2,300-h1-h2/2,'W0 = 2.29 eV','tm','middle','逸出功：脱离金属所需的最小能量。');
  s+=peT(bx+bw/2,300-h1-h2-h3-14,'Ek ≈ '+Eke.toFixed(2)+' eV','th','middle','');
  return s;
 })(),'能量分配示意：hν 一部分用来克服逸出功 W0，剩余变成光电子初动能（钠，ν=8×10¹⁴ Hz）。'));
 add(S,seg(u,.56,.78),'eq8',peCard(120,400,240,110,['hν = Ek + W0','Ek = hν − W0','Ek 为最大初动能'],'爱因斯坦光电效应方程。','start'));
 add(S,seg(u,.7,.9),'cut8',peCard(420,400,220,110,['只有 hν > W0','光电子才可逸出','截止频率 νc = W0/h'],'频率恰好等于 νc 时 Ek=0。','start'));
});
step(13,'爱因斯坦光电效应方程可以很好地解释光电效应实验中的各种现象：方程表明只有 hν>W0 时光电子才可以逸出，νc=W0/h 就是截止频率；Ek 与入射光频率有关而与光强无关，这解释了遏止电压和光强无关；电子一次性吸收光子的全部能量，不需要积累能量的时间，光电流自然几乎瞬时产生；同种频率的光越强，单位时间照射到金属的光子越多，产生的光电子越多，饱和电流越大。',(S,u)=>{
 peWipe(S,u);
 const items=[
  ['✓','截止频率','hν>W0 才有光电子 → νc=W0/h',''],
  ['✓','Ek 与光强无关','Ek=hν−W0 只含频率',''],
  ['✓','几乎瞬时','电子一次吸收整个光子，不积累',''],
  ['✓','饱和电流∝光强','同频率下光越强→单位时间光子越多→光电子越多','']
 ];
 items.forEach((it,i)=>{
  const yy=140+i*86;
  add(S,seg(u,.1+i*.14,.3+i*.14),'ok9'+i,peCard(340,yy,560,70,[it[0]+' '+it[1],it[2]],it[3]||'方程逐条对应实验规律。'));
 });
 add(S,seg(u,.66,.86),'none9',peCard(340,500,590,48,['方程中没有“光强”一项：同种频率下光强只决定光子数目（饱和电流），不决定单个光子能量','Ek=hν−W0 中 hν 是单个光子的能量'],'这正是四条实验规律的统一解释。'));
});
step(13,'很难直接测量光电子的动能，容易测量的是遏止电压 Uc。由 Ek=eUc 和 Ek=hν−W0 消去 Ek，得到 Uc=(h/e)ν−W0/e。对于确定的金属，W0、e、h 都是常量，所以遏止电压 Uc 与光的频率 ν 是线性关系，Uc-ν 图像是一条斜率为 h/e 的直线。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.24),'line10',peSvg((()=>{
  const x=80,y=320,w=400,h=170,U1=4,U2=12;
  const X=v=>x+(v-U1)/(U2-U1)*w,Y=u2=>y-Math.max(0,Math.min(3.2,u2))/3.2*(h-40);
  const W0=2.29;
  const pts=[];
  for(let i=0;i<=80;i++){const nu=U1+(U2-U1)*i/80,uc=(PE_HEV*nu*1e14-W0)/PE_E;pts.push([X(nu),Y(uc)])}
  let s=peLine(x,y,x,y-h,PE_GRAY,1.4)+peLine(x,y,x+w,y,PE_GRAY,1.4)+peHead(x,y-h,-Math.PI/2,PE_GRAY,7)+peHead(x+w,y,0,PE_GRAY,7);
  s+=peT(x+w/2,y+34,'频率 ν /10¹⁴ Hz','ts');
  s+=`<text class="ts" x="0" y="0" transform="translate(${x-32} ${y-h/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central">遏止电压 Uc / V</text>`;
  for(const nu of [6,8,10,12]){const xx=X(nu);s+=peLine(xx,y,xx,y+5,PE_GRAY,1)+peT(xx,y+17,String(nu),'tiny')}
  s+=`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${PE_ORANGE}" stroke-width="3.4" stroke-linecap="round" data-tip="${esc('钠（W0=2.29 eV）的 Uc-ν 关系：斜率为 h/e。')}"/>`;
  const nuc=W0/(PE_HEV*1e14);
  const xxc=X(nuc);
  s+=peLine(xxc,y,xxc,y-h,PE_GREEN,1.8,true,.9)+peT(xxc+5,y-12,'νc','th','start','νc=W0/h 处 Uc=0。');
  s+=peT(x+w-10,y-h+20,'斜率 = h/e','th','end','h/e=4.136×10⁻¹⁵ V·s。');
  return s;
 })(),'钠的 Uc-ν 图像是一条直线（纵轴按 3.2 V 满量程）。'));
 add(S,seg(u,.26,.48),'mill10',peCard(575,235,150,120,['密立根的验证','1907 年起测量 Uc 与 ν','算出 h，与普朗克值在 0.5% 误差内一致'],'为爱因斯坦光电效应理论提供了直接的实验证据。','start'));
 add(S,seg(u,.5,.72),'derive10',peCard(160,425,280,90,['由 Ek=eUc','和 Ek=hν−W0','消去 Ek'],'得到 Uc=(h/e)ν−W0/e：Uc 与 ν 线性关系。','start'));
 add(S,seg(u,.72,.92),'nobel10',peCard(490,425,180,90,['爱因斯坦','获 1921 年诺贝尔物理学奖','光子假说获得定量验证'],'普朗克常量的两种独立测定互相印证。','start'));
});

chapter('4 · 康普顿效应与光子的动量');
step(13,'光可以与介质中的物质微粒发生散射、改变传播方向。1918～1922 年，康普顿在研究石墨对 X 射线的散射时，发现在散射的 X 射线中，除了与入射波长 λ0 相同的成分外，还有波长大于 λ0 的成分，这个现象称为康普顿效应。康普顿的学生、中国留学生吴有训测试了多种物质对 X 射线的散射，证实了该效应的普遍性。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.24),'in11',peSvg(`<path d="${peWavePath(60,180,180,14,4,0)}" fill="none" stroke="${PE_CYAN}" stroke-width="3"/><peArrowSvg(240,180,330,180,PE_CYAN,3)}${peT(150,222,'入射 X 射线 λ0','th')}`,'入射 X 射线。'));
 add(S,seg(u,.2,.4),'scatter11',peSvg(`<circle cx="380" cy="180" r="26" fill="#475569" stroke="var(--border-strong)"/><circle cx="380" cy="180" r="10" fill="${PE_BLUE}" data-tip="${esc('晶体中的电子。')}"/><peT(380,232,'石墨中的电子','th','middle','散射微粒示意。')}`,'入射光子与晶体中的电子碰撞。'));
 add(S,seg(u,.36,.58),'out11a',peSvg(`<path d="${peWavePath(430,150,120,11,4.5,0)}" fill="none" stroke="${PE_CYAN}" stroke-width="3"/><peArrowSvg(550,150,620,150,PE_CYAN,3)}${peT(500,128,'散射光 λ0（不变）','th')}`,'与入射波长相同的成分。'));
 add(S,seg(u,.54,.76),'out11b',peSvg(`<path d="${peWavePath(430,240,120,7,3,0)}" fill="none" stroke="${PE_GREEN}" stroke-width="3"/><peArrowSvg(550,240,610,285,PE_GREEN,3)}${peT(505,285,'散射光 λ′ > λ0','th')}`,'波长变大的成分——康普顿效应。'));
 add(S,seg(u,.72,.92),'classic11',peCard(340,430,590,80,['经典物理学的困难','经典理论预言：散射波频率等于受迫振动频率，波长不会改变','λ′>λ0 的成分无法用经典物理学解释'],'康普顿效应是光子说的又一个证据。'));
});
step(13,'康普顿用光子的模型成功地解释了这种效应。他的基本思想是：光子不仅具有能量，而且具有动量，光子的动量 p 与光的波长 λ 和普朗克常量 h 有关：p = h/λ。在康普顿效应中，当入射的光子与晶体中的电子碰撞时，要把一部分动量转移给电子，因而光子动量可能会变小——p 减小意味着波长 λ 变大，因此这些光子散射后波长变大。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.22),'before12',peSvg(`<circle cx="170" cy="160" r="14" fill="${PE_ORANGE}"/><path d="${peWavePath(60,160,110,10,4,0)}" fill="none" stroke="${PE_CYAN}" stroke-width="2.6" opacity=".6"/><peArrowSvg(280,160,360,160,PE_CYAN,3)}${peT(170,205,'碰撞前光子','th')}${peT(300,140,'p = h/λ₀','tm','middle','波长越短，动量越大。')}`,'入射光子动量 p=h/λ。'));
 add(S,seg(u,.2,.42),'hit12',peSvg(`<circle cx="400" cy="160" r="24" fill="#475569" stroke="var(--border-strong)"/><circle cx="400" cy="160" r="9" fill="${PE_BLUE}"/><peArrowSvg(408,186,448,226,PE_BLUE,3.5)}${peT(438,214,'获得动量','th','end','电子被撞出，获得一部分动量。')}`,'碰撞把动量转移给电子。'));
 add(S,seg(u,.4,.62),'after12',peSvg(`<circle cx="560" cy="250" r="12" fill="${PE_ORANGE}"/><path d="${peWavePath(470,250,90,6,3,0)}" fill="none" stroke="${PE_GREEN}" stroke-width="2.6" opacity=".6"/><peArrowSvg(565,235,600,205,PE_GREEN,3)}${peT(560,290,'碰撞后光子','th')}${peT(500,220,'p′ = h/λ′ 更小','tm','middle','λ′ > λ0。')}`,'光子动量变小，波长变大。'));
 add(S,seg(u,.6,.8),'formula12',peCard(170,380,340,100,['光子的动量','p = h/λ','λ 越短，p 越大'],'康普顿用此假定的理论结果与实验符合得很好。','start'));
 add(S,seg(u,.72,.92),'nobel12',peCard(510,380,160,100,['吴有训证实普遍性','康普顿获 1927 年诺贝尔物理学奖','光子有动量 → 粒子性更实'],'爱因斯坦 1916 年论文中已提出光子有动量。','start'));
});
step(13,'人们认识到：光在某些方面确实会表现得像是由一些粒子（即一个个有确定能量和动量的光子）组成的——光电效应和康普顿效应重新揭示了光的粒子性。人们意识到，光既具有波动性，又具有粒子性，换句话说，光具有波粒二象性。此后人们建立了统一描述光的波动性和粒子性的理论——量子电动力学。',(S,u)=>{
 peWipe(S,u);
 const chain=['牛顿微粒说','惠更斯·杨波动说','麦克斯韦电磁理论','爱因斯坦光子理论','量子电动力学'];
 chain.forEach((c,i)=>{
  const xx=60+i*122;
  add(S,seg(u,.08+i*.1,.24+i*.1),'ch13'+i,peSvg(`<rect x="${xx}" y="120" width="108" height="44" rx="9" fill="${i===3?PE_ORANGE:'var(--surface1)'}" stroke="${i===3?PE_ORANGE:'var(--border-strong)'}" stroke-width="${i===3?2.4:1.4}"/>${peT(xx+54,142,c,'tm','middle')}${i<4?peArrowSvg(xx+110,142,xx+120,142,PE_GRAY,2.4):''}`,'人类对光的认识史。'));
 });
 add(S,seg(u,.5,.72),'dual13',peCard(340,260,560,100,['光的波粒二象性（wave-particle duality）','光既有波动性，又有粒子性','波动性：干涉、衍射；粒子性：光电效应、康普顿效应'],'这是以最新实验和量子理论为基础的认识，已和牛顿微粒说根本不同。'));
 add(S,seg(u,.72,.92),'meaning13',peCard(340,420,560,90,['波粒二象性不只是“光有时像波、有时像粒子”','而是同一个物理实体同时具有两种性质','量子电动力学统一描述了光的波动性和粒子性'],'微观世界的规律与宏观低速规律有很大不同。'));
});
step(13,'回顾本节：光照射金属表面使电子逸出（光电效应），实验发现截止频率、饱和电流、遏止电压和瞬时性四条规律；经典电磁理论对它们的三条预言全部与实验矛盾；爱因斯坦提出光由光子组成、单个光子能量 hν 被电子一次性吸收，由 Ek=hν−W0 解释了一切实验现象，密立根的测量在 0.5% 误差内验证了方程；康普顿效应证明光子还有动量 p=h/λ；光的波粒二象性由此确立。',(S,u)=>{
 peWipe(S,u);
 add(S,seg(u,.06,.22),'sum14a',peCard(170,145,270,96,['① 现象与规律','光电效应、光电子','截止频率·饱和电流·遏止电压·瞬时性'],'1887 年赫兹最早发现。'));
 add(S,seg(u,.17,.32),'sum14b',peCard(510,145,270,96,['② 经典困难','三条预言全错','不应有截止频率·Uc应随光强·需积累时间'],'矛盾逼出了量子假说。'));
 add(S,seg(u,.31,.47),'sum14c',peCard(170,306,270,100,['③ 爱因斯坦方程','Ek = hν − W0','νc = W0/h，Uc 与 ν 线性'],'光子能量 hν，电子一次性吸收。'));
 add(S,seg(u,.43,.6),'sum14d',peCard(510,306,270,100,['④ 康普顿效应','p = h/λ','散射后 λ 变大'],'证明光子有动量。'));
 add(S,seg(u,.62,.84),'future14',peCard(340,448,590,68,['光电效应和康普顿效应重新揭示了光的粒子性','光具有波粒二象性，量子电动力学统一描述','光电门、光电传感器等技术都建立在这些规律上'],'人类对光的认识构成了一部科学史诗。'));
 add(S,seg(u,.84,1),'go14',peText(340,511,'接下来在实验台调节频率、强度和金属，验证 Ek=hν−W0','tm','先试试把频率调到截止频率以下，再把强度拉满。'));
});
