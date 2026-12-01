/* 电荷 · 分步导览。状态随时间逐帧重建，位置都写成进度 u 的函数。 */
registerType('ecLines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('ecSolid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}" stroke="var(--border-strong)" stroke-width="1.2"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,it.lc||'ts'):''}</g>`,{centered:true});
registerType('ecArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<2)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.2}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''}/>${it.dash?'':`<path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>`}${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`});
registerType('ecCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s,it.sub].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${rows.map((s,i)=>T(it.x,first+i*gap,s,i===0?'th':'tm')).join('')}</g>`});
registerType('ecRect',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.rx??4}" fill="${it.fill}" stroke="${it.stroke||'none'}" stroke-width="${it.sw??1}"/>${it.label?T(it.x+it.w/2,it.y+it.h+16,it.label,'ts'):''}</g>`);
/* 带电球：sign 为 '+'、'−' 或 ''（中性），球面画几个小符号 */
registerType('ecCharge',(it,T,o,tp)=>{
 const col=it.sign==='+'?'#ef4444':it.sign==='−'?'#3b82f6':'#94a3b8';
 let marks='';
 if(it.sign){const n=it.n||4;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.6;const mx=it.x+it.r*.52*Math.cos(a),my=it.y+it.r*.52*Math.sin(a);marks+=T(mx,my,it.sign,'ts')}}
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="2.4"/>${marks}${it.big?T(it.x,it.y,it.sign,'th'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,it.lc||'ts'):''}</g>`},{centered:true});
/* 验电器：x,y 为顶端小球中心；a 为箔片张开角度（度） */
registerType('ecScope',(it,T,o,tp)=>{
 const x=it.x,y=it.y,a=(it.a||0)*Math.PI/180,ry=y+30,fy=y+102,L=44;
 const x1=x-Math.sin(a)*L,y1=fy+Math.cos(a)*L,x2=x+Math.sin(a)*L,y2=fy+Math.cos(a)*L;
 return `<g${o}${tp}><circle cx="${x}" cy="${y}" r="11" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="2"/><line x1="${x}" y1="${y+11}" x2="${x}" y2="${fy}" stroke="var(--border-strong)" stroke-width="4" stroke-linecap="round"/><line x1="${x-26}" y1="${fy}" x2="${x+26}" y2="${fy}" stroke="var(--border-strong)" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="${fy}" x2="${x1}" y2="${y1}" stroke="#d97706" stroke-width="3.4" stroke-linecap="round"/><line x1="${x}" y1="${fy}" x2="${x2}" y2="${y2}" stroke="#d97706" stroke-width="3.4" stroke-linecap="round"/>${it.label?T(x,y2+18,it.label,'ts'):''}</g>`},{centered:true});

const EC_RED='#dc2626',EC_BLUE='#0284c7',EC_GREEN='#059669',EC_ORANGE='#ea580c',EC_PURPLE='#7c3aed',EC_GRAY='#64748b',EC_AMBER='#d97706';
const POS='#ef4444',NEG='#3b82f6';
const ecWipe=(S,u,a=0,b=.18)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const ecLine=(lines,color,width=2.5,tip='',dash=false)=>({type:'ecLines',lines,color,width,tip,dash,x:0,y:0,w:680,h:540});
const ecText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const ecCard=(x,y,w,h,rows,tip='')=>({type:'ecCard',x,y,w,h,rows,tip});
const ecArrow=(x1,y1,x2,y2,color,label,tip,lx=14,ly=0,width=3.2,dash=false)=>({type:'ecArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const ecCharge=(x,y,r,sign,label,tip,lx,ly,n)=>({type:'ecCharge',x,y,r,sign,label,tip,lx,ly,n});
/* 在矩形区域边缘摆一排符号，返回线条数组不需要，这里生成符号文本项的辅助 */
const ecSigns=(S,u,prefix,cx,cy,sign,count,spreadX,spreadY,tip)=>{
 for(let i=0;i<count;i++){
  const gx=(i%3-1)*spreadX,gy=(Math.floor(i/3)-.5)*spreadY;
  add(S,u,prefix+i,ecText(cx+gx,cy+gy,sign,'tm',tip));
 }
};

/* 静电感应装置共用绘制：A、B 两导体（可接触/分开）、C 带电球、箔片。
   cfg: {sep:分开程度0-1, cx:C球x, csign, aQ:A净电荷符号, bQ:B净电荷符号, nearA:A近端感应符号, farB:B远端感应符号, foil:张角0-1, showSigns} */
const ABY=200,ABH=64;
function drawInduction(S,u,pfx,cfg){
 const sep=cfg.sep||0;
 const ax=270-48*sep,bx=460+48*sep;
 /* 绝缘柱 */
 add(S,u,pfx+'stA',{type:'ecRect',x:ax-8,y:ABY+ABH/2,w:16,h:86,rx:3,fill:'#94a3b8',tip:'绝缘柱支撑着导体，电荷不能经它流走。'});
 add(S,u,pfx+'stB',{type:'ecRect',x:bx-8,y:ABY+ABH/2,w:16,h:86,rx:3,fill:'#94a3b8',tip:'绝缘柱支撑着导体，电荷不能经它流走。'});
 add(S,u,pfx+'base',ecLine([[[120,ABY+ABH/2+86],[560,ABY+ABH/2+86]]],EC_GRAY,3,'实验台面。'));
 /* 导体 A、B */
 add(S,u,pfx+'cA',{type:'ecRect',x:ax-95,y:ABY-ABH/2,w:190,h:ABH,rx:30,fill:'rgba(148,163,184,.25)',stroke:'var(--border-strong)',sw:2,tip:'导体 A。内部有可以自由移动的电子。'});
 add(S,u,pfx+'cB',{type:'ecRect',x:bx-95,y:ABY-ABH/2,w:190,h:ABH,rx:30,fill:'rgba(148,163,184,.25)',stroke:'var(--border-strong)',sw:2,tip:'导体 B。起初与 A 接触，整体是一个导体。'});
 add(S,u,pfx+'lA',ecText(ax,ABY-ABH/2-14,'导体 A','ts','导体 A。'));
 add(S,u,pfx+'lB',ecText(bx,ABY-ABH/2-14,'导体 B','ts','导体 B。'));
 /* 电荷符号 */
 const sy=ABY;
 if(cfg.nearA)ecSigns(S,u,pfx+'nA',ax-62,sy,cfg.nearA,3,26,20,'导体靠近带电体的一端带异种电荷。');
 if(cfg.farB)ecSigns(S,u,pfx+'fB',bx+62,sy,cfg.farB,3,26,20,'导体远离带电体的一端带同种电荷。');
 if(cfg.aQ)ecSigns(S,u,pfx+'qA',ax,sy,cfg.aQ,5,30,20,'分开后 A 整体带的净电荷。');
 if(cfg.bQ)ecSigns(S,u,pfx+'qB',bx,sy,cfg.bQ,5,30,20,'分开后 B 整体带的净电荷。');
 /* 箔片 */
 const fa=(cfg.foil||0)*30*Math.PI/180,L=30,fy=ABY+ABH/2+4;
 const foil=(x,p)=>{const x1=x-Math.sin(fa)*L,y1=fy+Math.cos(fa)*L,x2=x+Math.sin(fa)*L,y2=fy+Math.cos(fa)*L;return[[[x,fy],[x1,y1]],[[x,fy],[x2,y2]]]};
 add(S,u,pfx+'foilA',{type:'ecLines',lines:foil(ax-42),color:EC_AMBER,width:2.6,x:0,y:0,w:680,h:540,tip:'贴在导体下部的金属箔：张开说明导体带了电。'});
 add(S,u,pfx+'foilB',{type:'ecLines',lines:foil(bx+42),color:EC_AMBER,width:2.6,x:0,y:0,w:680,h:540,tip:'贴在导体下部的金属箔：张开说明导体带了电。'});
 /* C 带电球 */
 if(cfg.cx!=null){
  add(S,u,pfx+'cC',ecCharge(cfg.cx,ABY,30,cfg.csign||'+','','带电体 C 带正电荷。',null,null,4));
  add(S,u,pfx+'lC',ecText(cfg.cx,ABY+52,'C（带正电）','ts','带电体 C。'));
 }
 return{ax,bx};
}

chapter('1 · 两种电荷');
step(13,'摩擦过的琥珀能吸引草芥，摩擦过的气球能吸起纸屑——很多物体都会由于摩擦而带电，这种方式叫作摩擦起电。雷电的性质和摩擦产生的电完全相同。',(S,u)=>{
 ecWipe(S,u);
 const f=seg(u,.15,.7),bx=300,by=160+12*Math.sin(u*Math.PI*2*1.5);
 add(S,seg(u,0,.2),'balloon',{type:'ecCharge',x:bx,y:by,r:44,sign:'−',n:5,label:'摩擦过的气球',tip:'气球在头发上摩擦后带上了电。',lx:bx+150,ly:by-30});
 add(S,seg(u,.1,.3),'hair',ecLine([[[bx-70,by-58],[bx-30,by-44]],[[bx-72,by-40],[bx-34,by-32]]],EC_AMBER,3,'头发。摩擦让气球带电。'));
 add(S,seg(u,.2,.4),'table1',ecLine([[[230,320],[560,320]]],EC_GRAY,3,'桌面。纸屑起初在桌面上。'));
 const pf=seg(u,.35,.78);
 const paperS=[[400,296],[445,302],[490,298]],paperE=[[296,216],[330,228],[362,214]];
 paperS.forEach((ps,i)=>{
  const px=ps[0]+(paperE[i][0]-ps[0])*pf,py=ps[1]+(paperE[i][1]-ps[1])*pf;
  add(S,seg(u,.3,.55),'paper'+i,{type:'ecRect',x:px,y:py,w:22,h:14,rx:2,fill:'#e2e8f0',stroke:'var(--border-strong)',tip:'轻小纸屑被带电气球吸引过去。'});
 });
 add(S,seg(u,.6,.85),'amber',ecCard(180,440,300,72,['“顿牟掇芥”——《论衡》','摩擦过的琥珀吸引草芥'],'公元1世纪，我国学者王充记下了这个现象。'));
 add(S,seg(u,.75,1),'note1',ecCard(490,440,300,72,['雷电 = 摩擦起的电','富兰克林的风筝实验'],'富兰克林证明雷电与摩擦产生的电性质完全相同。'))});

step(13,'富兰克林命名了正电荷和负电荷：同种电荷互相排斥，异种电荷互相吸引。人们从未发现对这两种电荷都排斥或都吸引的电荷——自然界的电荷只有两种。电荷的多少叫电荷量，单位是库仑。',(S,u)=>{
 ecWipe(S,u);
 const push=20*Math.sin(Math.min(seg(u,.15,.55),1)*Math.PI/2);
 add(S,seg(u,0,.2),'pp1',ecCharge(150-push,140,26,'+','','两个正电荷互相排斥。'));
 add(S,seg(u,0,.2),'pp2',ecCharge(268+push,140,26,'+','','两个正电荷互相排斥。'));
 add(S,seg(u,.2,.45),'pa1',ecArrow(150-push-28,140,96-push,140,EC_RED,'','排斥力把两者推开。'));
 add(S,seg(u,.2,.45),'pa2',ecArrow(268+push+28,140,322+push,140,EC_RED,'','排斥力把两者推开。'));
 add(S,seg(u,.45,.65),'lab1',ecText(209,208,'同种电荷互相排斥','tm','两个都带正电，彼此远离。'));
 const pull=22*Math.sin(Math.min(seg(u,.4,.8),1)*Math.PI/2);
 add(S,seg(u,.4,.6),'pn1',ecCharge(440+pull,300,26,'+','','异种电荷互相吸引。'));
 add(S,seg(u,.4,.6),'pn2',ecCharge(558-pull,300,26,'−','','异种电荷互相吸引。'));
 add(S,seg(u,.6,.8),'na1',ecArrow(440+pull+28,300,494+pull,300,EC_GREEN,'','吸引力把两者拉近。'));
 add(S,seg(u,.6,.8),'na2',ecArrow(558-pull-28,300,504-pull,300,EC_GREEN,'','吸引力把两者拉近。'));
 add(S,seg(u,.78,.92),'lab2',ecText(499,368,'异种电荷互相吸引','tm','一个正电一个负电，彼此靠近。'));
 add(S,seg(u,.85,1),'sum2',ecCard(200,428,330,86,['自然界的电荷只有两种','电荷量 Q：单位库仑 C','正电荷为正，负电荷为负'],'1881年定义：1 A 恒定电流 1 s 传送的电荷量为 1 C。'))});

chapter('2 · 带电的微观本质');
step(13,'为什么物体能带电？看原子：原子由带正电的质子、不带电的中子和带负电的电子组成。质子的正电荷数量与电子的负电荷数量一样多，所以整个原子对外表现为电中性。',(S,u)=>{
 ecWipe(S,u);
 const cx=300,cy=250;
 const ang=u*Math.PI*2.2;
 add(S,seg(u,0,.2),'nuc',{type:'ecSolid',x:cx,y:cy,r:30,fill:'#fca5a5',tip:'原子核：质子和中子紧紧束缚在一起，结构很稳定。'});
 add(S,seg(u,.1,.3),'nucplus',ecText(cx-10,cy,'+','tm','质子带正电。'));
 add(S,seg(u,.1,.3),'nucn',ecText(cx+12,cy+10,'n','ts','中子不带电。'));
 add(S,seg(u,.15,.35),'ring',ecLine([[Array.from({length:25},(_,i)=>[cx+95*Math.cos(i/24*Math.PI*2),cy+95*Math.sin(i/24*Math.PI*2)])].flat()],EC_GRAY,1.6,'电子在核外运动。这是简化示意，不是真实轨道。',true));
 const ringPts=[];for(let i=0;i<=24;i++)ringPts.push([cx+95*Math.cos(i/24*Math.PI*2),cy+95*Math.sin(i/24*Math.PI*2)]);
 add(S,seg(u,.15,.35),'ring2',{type:'ecLines',lines:[ringPts],color:EC_GRAY,width:1.6,dash:true,x:0,y:0,w:680,h:540,tip:'电子在核外运动，简化示意。'});
 for(let i=0;i<3;i++){
  const a=ang+i*Math.PI*2/3;
  add(S,seg(u,.25,.45),'e'+i,{type:'ecSolid',x:cx+95*Math.cos(a),y:cy+95*Math.sin(a),r:8,fill:NEG,inlabel:'',tip:'电子带负电。离核较远的电子受束缚较弱。'});
  add(S,seg(u,.25,.45),'em'+i,ecText(cx+95*Math.cos(a),cy+95*Math.sin(a),'−','tm','电子带负电。'));
 }
 add(S,seg(u,.45,.7),'leg1',ecCard(560,150,190,76,['质子 +','正电荷'],'在原子核内。'));
 add(S,seg(u,.55,.78),'leg2',ecCard(560,246,190,76,['中子 n','不带电'],'在原子核内。'));
 add(S,seg(u,.65,.88),'leg3',ecCard(560,342,190,76,['电子 −','负电荷','离核远的束缚较弱'],'束缚弱的电子容易受外界作用脱离原子。'));
 add(S,seg(u,.8,1),'neu',ecText(300,440,'正电荷数量 = 负电荷数量 → 原子对外电中性','th','所以普通物体平时不显示带电。'))});

step(13,'两种物质互相摩擦时，一些受束缚较弱的电子会从一个物体转移到另一个物体：得到电子的物体带负电，失去电子的物体带正电。摩擦起电不是创造电荷，是电子搬了家。',(S,u)=>{
 ecWipe(S,u);
 const rub=Math.sin(u*Math.PI*5)*16*(1-seg(u,.7,1));
 add(S,seg(u,0,.2),'obj1',{type:'ecRect',x:120+rub,y:150,w:180,h:110,rx:14,fill:'rgba(217,119,6,.25)',stroke:EC_AMBER,sw:2,tip:'物体甲：摩擦中失去电子。'});
 add(S,seg(u,0,.2),'obj2',{type:'ecRect',x:380-rub,y:280,w:180,h:110,rx:14,fill:'rgba(2,132,199,.22)',stroke:EC_BLUE,sw:2,tip:'物体乙：摩擦中得到电子。'});
 add(S,seg(u,.05,.2),'lab1',ecText(150,178,'甲','th','物体甲。'));
 add(S,seg(u,.05,.2),'lab2',ecText(530,308,'乙','th','物体乙。'));
 const f=seg(u,.25,.7);
 for(let i=0;i<4;i++){
  const fi=clamp(f*1.6-i*.12);
  const x=280+150*E(fi),y=210+95*E(fi)+i*8;
  if(fi>0&&fi<1){
   add(S,1,'mv'+i,{type:'ecSolid',x,y,r:7,fill:NEG,tip:'电子从甲转移到乙。'});
   add(S,1,'mvm'+i,ecText(x,y,'−','tm','电子从甲转移到乙。'));
  }
 }
 add(S,seg(u,.3,.6),'mvarr',ecArrow(300,225,420,300,EC_GRAY,'','受束缚较弱的电子从甲转移到乙。',-30,-24,2.6,true));
 if(f>.6){
  ecSigns(S,seg(u,.68,.85),'sgA',210,205,'+',4,32,26,'甲失去电子，带正电。');
  ecSigns(S,seg(u,.68,.85),'sgB',470,335,'−',4,32,26,'乙得到电子，带负电。');
 }
 add(S,seg(u,.55,.75),'labA2',ecText(210,300,'甲：失去电子 → 带正电','tm','正电荷并没有移动，是电子走了。'));
 add(S,seg(u,.55,.75),'labB2',ecText(470,455,'乙：得到电子 → 带负电','tm','电子总数没有变，只是换了位置。'));
 add(S,seg(u,.82,1),'key4',ecText(340,505,'摩擦起电 = 电子转移，不是创造电荷','th','甲失去的电子数等于乙得到的电子数。'))});

step(13,'金属为什么容易导电、容易被感应？金属中原子的外层电子会脱离原子核的束缚自由运动，叫作自由电子；失去电子的原子成为正离子，只在平衡位置附近振动而不移动。绝缘体中几乎没有能自由移动的电荷。',(S,u)=>{
 ecWipe(S,u);
 const x0=130,y0=150,dx=64,dy=62;
 add(S,seg(u,0,.2),'frame5',{type:'ecRect',x:x0-38,y:y0-38,w:dx*4+76,h:dy*3+76,rx:14,fill:'rgba(148,163,184,.16)',stroke:'var(--border-strong)',sw:2,tip:'金属内部：正离子排列起来，自由电子穿梭其中。'});
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){
  const px=x0+c*dx+Math.sin(u*Math.PI*14+r+c)*2.2,py=y0+r*dy+Math.cos(u*Math.PI*14+r*2+c)*2.2;
  add(S,seg(u,.05,.25),'ion'+r+c,{type:'ecSolid',x:px,y:py,r:15,fill:'#fca5a5',tip:'正离子在自己的平衡位置附近振动，不移动。'});
  add(S,seg(u,.05,.25),'ionm'+r+c,ecText(px,py,'+','tm','正离子。'));
 }
 for(let i=0;i<5;i++){
  const t=((u*1.4+i*.2)%1);
  const ex=x0-30+t*(dx*4+60),ey=y0+10+((i*97)%3)*dy+Math.sin(t*Math.PI*6+i)*16;
  add(S,seg(u,.3,.5),'fe'+i,{type:'ecSolid',x:ex,y:ey,r:6,fill:NEG,tip:'自由电子在金属中自由运动。'});
 }
 add(S,seg(u,.5,.7),'cap5',ecText(340,400,'正离子振动而不移动 · 只有自由电子穿梭其中','th','这就是金属成为导体的原因。'));
 add(S,seg(u,.68,.9),'ins5',ecCard(340,472,470,72,['绝缘体：几乎没有能自由移动的电荷','金属导电、感应，都靠自由电子'],'金属微观结构的描述是简化模型，能有效解释与金属导电有关的现象。'))});

chapter('3 · 静电感应与验电器');
step(14,'做一个实验：一对用绝缘柱支持的导体 A 和 B 彼此接触，起初不带电，贴在下部的金属箔是闭合的。手握绝缘棒，把带正电荷的带电体 C 移近导体 A——金属箔张开了。',(S,u)=>{
 ecWipe(S,u);
 const cx=8+88*seg(u,.2,.6);
 add(S,seg(u,0,.15),'dev',ecText(340,86,'导体 A、B 彼此接触，起初不带电','th','贴在下部的两片金属箔是闭合的。'));
 const near=seg(u,.35,.65);
 drawInduction(S,u,'s6',{sep:0,cx:cx,csign:'+',nearA:near>0?'−':'',farB:near>0?'+':'',foil:near});
 add(S,seg(u,.4,.65),'why6',ecCard(540,420,220,88,['电子被吸向近端','近端 − 远端 +','箔片张开'],'带正电的 C 吸引自由电子，电子在导体里重新分布。'));
 add(S,seg(u,.7,1),'q6',ecText(340,505,'C 没有碰到导体，导体内部电荷已经重新分布','tm','这是静电感应现象。'))});

step(14,'这时手持绝缘柱把 A 和 B 分开，再移开 C：金属箔仍然张开——A 带上了负电，B 带上了正电。再让 A 和 B 接触，金属箔又闭合了。这种利用静电感应使金属导体带电的方法，叫作感应起电。',(S,u)=>{
 ecWipe(S,u);
 const ph1=seg(u,.1,.4),ph2=seg(u,.45,.7),ph3=seg(u,.75,1);
 const sep=ph1, cx=ph2>0?96-450*ph2:96, back=ph3;
 const useSep=sep-back;
 drawInduction(S,u,'s7',{
  sep:useSep,
  cx:ph3>0?null:cx,csign:'+',
  nearA:ph2>0?'':'−',farB:ph2>0?'':'+',
  aQ:ph2>0&&ph3<1?'−':'',bQ:ph2>0&&ph3<1?'+':'',
  foil:ph3>.5?1-ph3:1
 });
 const phaseT=ph3>0?['③ 再让 A、B 接触：箔片闭合','正负电荷重新中和，整体恢复电中性。']:ph2>0?['② 移开 C：箔片仍张开','A 带负电，B 带正电——感应起电。']:['① C 还在近旁时，把 A、B 分开','电荷被“困”在各自的一半上。'];
 add(S,seg(u,.06,.16),'tt7',ecText(340,86,phaseT[0],'th',phaseT[1]));
 add(S,seg(u,.82,1),'def7',ecText(340,505,'整个过程没有创造电荷，只是电子从 B 转移到了 A','tm','分开时电子已经被 C 吸引到 A 这一侧。'))});

step(12,'验电器就是按这个原理检测带电的装置：金属箔用金属丝挂在导体棒下端。带电体靠近导体棒上端时，电荷间相互吸引或排斥，自由电荷趋向或远离带电体——近端带异种电荷，远端带同种电荷，箔片因带同种电荷相斥而张开。',(S,u)=>{
 ecWipe(S,u);
 add(S,seg(u,0,.15),'jar',{type:'ecRect',x:200,y:150,w:150,h:210,rx:16,fill:'rgba(148,163,184,.12)',stroke:'var(--border-strong)',sw:2,tip:'玻璃瓶内有两片金属箔。'});
 const a=38*seg(u,.35,.7);
 add(S,seg(u,.1,.25),'scope',{type:'ecScope',x:275,y:128,a,label:'验电器',tip:'带电体靠近上端时，金属箔张开。'});
 const cx=460-128*seg(u,.2,.5);
 add(S,seg(u,.15,.35),'cC8',ecCharge(cx,128,26,'+','带电体','带正电的带电体靠近导体棒上端。'));
 add(S,seg(u,.4,.6),'ind8a',ecText(275,128,'−','tm','自由电子被吸引到上端。'));
 add(S,seg(u,.5,.7),'ind8b',ecText(240,246,'+','tm','下端箔片带同种电荷。'));
 add(S,seg(u,.5,.7),'ind8c',ecText(310,246,'+','tm','两片箔带同种电荷，互相排斥而张开。'));
 add(S,seg(u,.7,1),'use8',ecCard(520,300,240,110,['验电器的用途','检测物体是否带电','比较带电多少','换指针＋金属外壳 = 静电计'],'张角越大，带电越多。'))});

chapter('4 · 电荷守恒与元电荷');
step(13,'无论摩擦起电还是感应起电，都没有创造电荷，只是电荷从一个物体转移到另一个物体，或从物体的一部分转移到另一部分。电荷既不会创生，也不会消灭，转移过程中总量保持不变——这就是电荷守恒定律。',(S,u)=>{
 ecWipe(S,u);
 add(S,seg(u,0,.2),'box9a',{type:'ecRect',x:90,y:150,w:210,h:130,rx:14,fill:'rgba(148,163,184,.15)',stroke:'var(--border-strong)',sw:2,tip:'物体甲。'});
 add(S,seg(u,0,.2),'box9b',{type:'ecRect',x:380,y:150,w:210,h:130,rx:14,fill:'rgba(148,163,184,.15)',stroke:'var(--border-strong)',sw:2,tip:'物体乙。'});
 add(S,seg(u,.05,.2),'t9a',ecText(195,300,'甲','tm','物体甲。'));
 add(S,seg(u,.05,.2),'t9b',ecText(485,300,'乙','tm','物体乙。'));
 const f=seg(u,.25,.6);
 const x=300+80*E(f),y=215;
 if(f<1){add(S,seg(u,.2,.35),'mv9',{type:'ecSolid',x,y,r:8,fill:NEG,tip:'电子只能转移，不会凭空出现或消失。'});
 add(S,seg(u,.2,.35),'mv9m',ecText(x,y,'−','tm','电子只能转移。'))}
 if(f<.7){add(S,seg(u,.15,.35),'before9',ecText(195,215,'电中性','tm','转移前：甲乙各自电中性。'));
 add(S,seg(u,.15,.35),'before9b',ecText(485,215,'电中性','tm','转移前：甲乙各自电中性。'))}
 else{add(S,seg(u,.55,.75),'after9a',ecText(195,215,'+','th','甲失去电子带正电。'));
 add(S,seg(u,.55,.75),'after9b',ecText(485,215,'−','th','乙得到电子带负电，总数没变。'))}
 add(S,seg(u,.62,.85),'law9',ecCard(340,398,560,76,['电荷守恒定律','电荷既不会创生，也不会消灭，只能转移','转移过程中电荷的总量保持不变'],'追寻守恒量是物理学研究物质世界的重要方法。'));
 add(S,seg(u,.85,1),'more9',ecText(340,492,'更普遍：与外界没有电荷交换的系统，电荷的代数和保持不变','tm','正、负电子成对产生或湮没时，代数和仍然不变。'))});

step(13,'实验发现的最小电荷量就是电子所带的电荷量，叫作元电荷，用 e 表示。现在公认 e=1.602176634×10⁻¹⁹ C，计算中可取 1.60×10⁻¹⁹ C。所有带电体的电荷量都是 e 的整数倍——电荷量不能连续变化。',(S,u)=>{
 ecWipe(S,u);
 add(S,seg(u,0,.2),'e10ball',ecCharge(180,210,42,'−','','电子带负电，其电荷量的绝对值就是元电荷 e。'));
 add(S,seg(u,.15,.35),'e10lab',ecText(180,296,'电子电荷量 = −e','tm','质子、正电子的电荷量为 +e。'));
 add(S,seg(u,.3,.55),'e10eq',ecCard(480,180,290,100,['e = 1.602176634×10⁻¹⁹ C','计算中取','e = 1.60×10⁻¹⁹ C'],'最早由密立根测得，他因此获得诺贝尔物理学奖。'));
 const base=356;
 for(let i=0;i<5;i++){
  add(S,seg(u,.5+i*.05,.62+i*.05),'stair'+i,{type:'ecRect',x:120+i*80,y:base-20*(i+1),w:60,h:20*(i+1),rx:4,fill:`rgba(2,132,199,${.18+i*.1})`,stroke:EC_BLUE,tip:'电荷量只能取 e、2e、3e……这样的整数倍。'});
  add(S,seg(u,.55+i*.05,.68+i*.05),'stairl'+i,ecText(150+i*80,base+18,(i+1)+'e','ts','电荷量的可能取值。'));
 }
 add(S,seg(u,.78,1),'q10',ecText(340,470,'电荷量不能连续变化——要么 2e，要么 3e，没有 2.5e','th','带电体得失电子只能一个一个来。'))});

step(12,'电子的电荷量 e 与质量 mₑ 之比，叫作电子的比荷。电子质量 mₑ=9.11×10⁻³¹ kg，所以比荷 e/mₑ=1.76×10¹¹ C/kg——很小的粒子带着相对很大的电荷，这是研究微观粒子的重要物理量。',(S,u)=>{
 ecWipe(S,u);
 add(S,seg(u,0,.2),'e11ball',ecCharge(170,200,38,'−','','电子。'));
 add(S,seg(u,.15,.35),'e11m',ecCard(170,330,240,80,['质量 mₑ = 9.11×10⁻³¹ kg','电荷量 e = 1.60×10⁻¹⁹ C'],'电子极小、极轻。'));
 const f=seg(u,.4,.65);
 add(S,seg(u,.35,.55),'e11arr',ecArrow(250,200,420,200,EC_GRAY,'','电荷量除以质量。',0,-18,2.6,true));
 add(S,seg(u,.55,.8),'e11eq',ecCard(520,200,250,110,['电子的比荷','e/mₑ = 1.76×10¹¹ C/kg','每千克电子物质','携带 1.76×10¹¹ C'],'比荷 = 电荷量与质量之比。'));
 add(S,seg(u,.8,1),'use11',ecText(340,470,'比荷大 → 电场、磁场很容易改变电子的运动','tm','后面学习带电粒子在电场、磁场中的运动会反复用到。'))});

step(13,'教材练习算一笔账：静电感应实验中，导体分开后 A 带上了 −1.0×10⁻⁸ C 的电荷。是电子从 A 转移到 B，还是从 B 转移到 A？转移的电子数是多少？——带正电的 C 把电子吸引到 A，所以是电子由 B 转移到 A；个数 n = 1.0×10⁻⁸ ÷ 1.60×10⁻¹⁹ = 6.25×10¹⁰ 个。',(S,u)=>{
 ecWipe(S,u);
 drawInduction(S,u,'s12',{sep:1,cx:null,aQ:'−',bQ:'+',foil:1});
 add(S,seg(u,0,.18),'t12',ecText(340,86,'分开后 A 带 −1.0×10⁻⁸ C：电子往哪边转移了？','th','回忆：带正电的 C 当初在 A 这一侧。'));
 add(S,seg(u,.2,.45),'jud12',ecCard(530,420,240,88,['A 带负电','说明 A 多了电子','电子由 B → A'],'C 带正电，把自由电子吸引到了 A。'));
 add(S,seg(u,.5,.75),'calc12',ecCard(180,430,270,100,['n = q ÷ e','= 1.0×10⁻⁸ ÷ 1.60×10⁻¹⁹','= 6.25×10¹⁰ 个'],'A 得到、B 失去的电子各为 6.25×10¹⁰ 个。'));
 add(S,seg(u,.8,1),'chk12',ecText(340,505,'1.0×10⁻⁸ ÷ 1.60×10⁻¹⁹：数量级 10¹¹，系数 1.0÷1.60 = 0.625 → 6.25×10¹⁰','ts','科学记数法除法：指数相减 10⁻⁸⁺¹⁹ = 10¹¹，再乘系数比。'))});

step(13,'回顾本节：自然界只有正负两种电荷，同种相斥、异种相吸；带电的本质是电子转移，金属里移动的是自由电子；感应起电不接触也能让导体带电；电荷守恒——电荷只能转移，总量不变，一切都是 e 的整数倍。下面到实验台亲手做静电感应实验。',(S,u)=>{
 ecWipe(S,u);
 add(S,seg(u,0,.18),'r1',ecCard(190,132,285,82,['两种电荷','同种相斥 · 异种相吸','电荷量单位：库仑 C'],'自然界只有两种电荷。'));
 add(S,seg(u,.15,.32),'r2',ecCard(490,132,285,82,['带电本质 = 电子转移','金属里是自由电子在动','正离子振动不移动'],'摩擦起电不是创造电荷。'));
 add(S,seg(u,.3,.48),'r3',ecCard(190,255,285,88,['静电感应','近端异种 · 远端同种','分开后再移开 → 感应起电'],'顺序：C 在时分开，再移开 C。'));
 add(S,seg(u,.45,.62),'r4',ecCard(490,255,285,88,['电荷守恒定律','只能转移，总量不变','系统电荷代数和不变'],'正负电子成对产生湮没也不破坏守恒。'));
 add(S,seg(u,.58,.76),'r5',ecCard(340,386,500,78,['元电荷 e = 1.60×10⁻¹⁹ C · 比荷 1.76×10¹¹ C/kg','电荷量都是 e 的整数倍'],'密立根最早测得元电荷。'));
 add(S,seg(u,.76,1),'go13',ecText(340,493,'到实验台：亲手移近、分开、接地、移开，看不同顺序的不同结果','th','重点比较：接地与不接地，结局完全不同。'))});
