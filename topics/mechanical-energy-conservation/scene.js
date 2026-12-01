/* 机械能守恒定律 · 分步导览。状态随时间逐帧重建，位置直接写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('bars',(it,T,o,tp)=>{
 const rows=[['重力势能 Ep',it.ep,AMBER],['动能 Ek',it.ek,BLUE],['机械能 E',it.total,GREEN],['耗散',it.loss||0,RED]];
 return`<g${o}${tp}>${rows.map((r,i)=>{const y=it.y+i*38,w=Math.max(0,Math.min(1,r[1]/(it.max||1)))*150;
  return`<text class="tiny" x="${it.x}" y="${y-9}" dominant-baseline="central">${esc(r[0])}</text><rect x="${it.x}" y="${y}" width="150" height="13" rx="6" fill="rgba(127,127,127,.16)"/><rect x="${it.x}" y="${y}" width="${w}" height="13" rx="6" fill="${r[2]}"/><text class="tiny" x="${it.x+158}" y="${y+7}" dominant-baseline="central">${esc(it.vals?it.vals[i]:Math.round(r[1]/(it.max||1)*100)+'%')}</text>`}).join('')}</g>`;
});
registerType('spring',(it,T,o,tp)=>{
 const n=8,x1=it.x,x2=it.x+it.len,y=it.y,amp=it.amp||10;let pts=[[x1,y]];
 for(let i=1;i<n;i++)pts.push([x1+it.len*i/n,y+(i%2?-amp:amp)]);
 pts.push([x2,y]);
 return`<g${o}${tp}><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||PURPLE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
});
registerType('rotbox',(it,T,o,tp)=>`<g${o}${tp}><g transform="translate(${it.x} ${it.y}) rotate(${it.angle||0})"><rect class="fill-gray" x="${-it.w/2}" y="${-it.h/2}" width="${it.w}" height="${it.h}" rx="6" stroke-width=".8"/>${it.l1?T(0,0,it.l1,'tm'):''}</g></g>`,{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',DARK='#334155';
function clearAll(S,u,b=.18){Object.keys(S).forEach(id=>del(S,seg(u,0,b),id))}
function curvePts(x0,y0,x1,y1,x2,y2,x3,y3,n=24){const p=[];for(let i=0;i<=n;i++){const f=i/n,q=1-f;p.push([q*q*q*x0+3*q*q*f*x1+3*q*f*f*x2+f*f*f*x3,q*q*q*y0+3*q*q*f*y1+3*q*f*f*y2+f*f*f*y3])}return p}
function lineAt(x1,y1,x2,y2,f){return[x1+(x2-x1)*f,y1+(y2-y1)*f]}
function yesno(x,y,yes){return`<g><circle cx="${x}" cy="${y}" r="13" fill="${yes?GREEN:RED}"/><text class="tm" x="${x}" y="${y+1}" text-anchor="middle" dominant-baseline="central" fill="white">${yes?'✓':'×'}</text></g>`}

chapter('1 · 追寻守恒量');
step(12,'伽利略研究过小球在斜面上的运动：无论另一侧斜面陡些还是缓些，小球速度变为 0 的位置，距底端的竖直高度几乎总与出发高度相同。',(S,u)=>{
 clearAll(S,u);
 const path=[[85,150],[330,365],[590,150]];
 add(S,seg(u,0,.18),'hline',{type:'lines',lines:[[[70,150],[610,150]]],color:AMBER,width:1.8,dash:true,x:70,y:150,w:540,h:2,tip:'两虚线端点在同一水平高度。'});
 add(S,seg(u,0,.18),'track',{type:'lines',lines:[path.slice(0,2),path.slice(1)],color:GRAYC,width:5,x:85,y:150,w:505,h:215,tip:'伽利略斜面实验的示意：小球从一侧滚下，再滚上另一侧。'});
 const f=seg(u,.12,.82);
 if(f>0){const[x,y]=pointOnPath(path,Math.min(f,.999));
  add(S,1,'ball',{type:'solid',x,y,r:15,fill:AMBER,tip:'小球的速度、位置、运动方向都在变化。'})}
 add(S,seg(u,.2,.4),'la',text(122,122,'出发高度 h','tm','小球从这里由静止释放。'));
 add(S,seg(u,.5,.75),'lb',text(535,122,'停下时仍约等于 h','tm','若阻力可忽略，终点的竖直高度基本相同。'));
 add(S,seg(u,.7,1),'q',text(340,465,'位置、速度、方向都在变；什么“东西”没有变？','th','伽利略已经走到机械能守恒的大门口。'))});
step(12,'物体沿光滑斜面滑下时，重力做正功，重力势能减少，动能增加；沿斜面上升时则反过来。减少多少，就转化多少——这是寻找定量关系的入口。',(S,u)=>{
 clearAll(S,u);
 const path=[[70,145],[250,360],[410,145]];
 add(S,seg(u,0,.16),'track2',{type:'lines',lines:[path.slice(0,2),path.slice(1)],color:GRAYC,width:5,x:70,y:145,w:340,h:215,tip:'光滑斜面：支持力不做功，只有重力做功。'});
 const f=seg(u,.08,.88);
 if(f>0){const[x,y]=pointOnPath(path,Math.min(f,.999));
  add(S,1,'ball2',{type:'solid',x,y,r:14,fill:AMBER,tip:'小球沿光滑斜面往复运动。'});
  const frac=Math.max(0,Math.min(1,(y-145)/(360-145)));
  add(S,1,'eb2',{type:'bars',x:450,y:125,ep:1-frac,ek:frac,total:1,loss:0,max:1,tip:'能量条按相对比例绘制：橙色重力势能、蓝色动能、绿色机械能总量。',x2:0,w:230,h:170})}
 add(S,seg(u,.2,.42),'downlab',text(120,425,'下滑：Ep ↓ → Ek ↑','tm','重力势能减少，动能增加。'));
 add(S,seg(u,.55,.78),'uplab',text(300,425,'上升：Ek ↓ → Ep ↑','tm','动能减少，重力势能增加。'));
 add(S,seg(u,.75,1),'tot2',text(520,392,'总量不变','th','没有阻力时，Ep 与 Ek 之和保持不变。'))});
step(13,'竖直上抛、压缩弹簧弹开物体、跳板弹起运动员，都是机械能内部转化的例子。重力势能、弹性势能和动能统称为机械能。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.2),'ground3',{type:'lines',lines:[[[55,405],[305,405]]],color:GRAYC,width:3,x:55,y:405,w:250,h:2,tip:'地面。'});
 const f=seg(u,.12,.72),yy=392-235*Math.sin(Math.PI*f);
 if(f>0)add(S,1,'tossball',{type:'solid',x:170,y:yy,r:15,fill:BLUE,tip:'竖直上抛：上升时动能转化为重力势能，下降时反过来。'});
 add(S,seg(u,.2,.45),'tossarr',arrow(170,370,170,175,[170,310],[170,230],'上升时速度减小、高度增加。'));
 add(S,seg(u,.28,.5),'tosslab',text(170,455,'竖直上抛：Ek ⇄ Ep（重力势能）','tm','教材用同一过程说明动能与重力势能相互转化。'));
 const comp=1-seg(u,.18,.58)*.72,slen=116-88*comp,bx3=405+slen;
 add(S,seg(u,.15,.4),'spr',{type:'spring',x:405,y:245,len:slen,amp:13,tip:'被压缩的弹簧具有弹性势能。'});
 add(S,seg(u,.15,.4),'block3',{type:'box',x:bx3,y:216,w:64,h:58,c:'gray',l1:'物块',tip:'弹簧恢复原状时，弹力做正功，物块动能增加。'});
 add(S,seg(u,.4,.68),'springarr',arrow(bx3+64,250,610,250,[bx3+92,250],[bx3+125,250],'弹性势能转化为动能。'));
 add(S,seg(u,.48,.74),'springlab',text(510,320,'弹簧：弹性势能 → 动能','tm','跳板弹起运动员也是弹性势能与动能的转化。'));
 add(S,seg(u,.72,1),'def3',text(340,475,'机械能 = 重力势能 + 弹性势能 + 动能','th','通过重力或弹力做功，机械能可以从一种形式转化成另一种形式。'))});

chapter('2 · 推导守恒定律');
step(13,'定量推导从光滑曲面开始。物体受重力和支持力：支持力始终与运动方向垂直，不做功，所以只有重力做功。',(S,u)=>{
 clearAll(S,u);
 const path=curvePts(95,135,240,170,250,365,525,380);
 add(S,seg(u,0,.18),'curve4',{type:'lines',lines:[path],color:GRAYC,width:5,x:95,y:135,w:430,h:245,tip:'光滑曲面。支持力沿法向，运动沿切向。'});
 const f=seg(u,.1,.72),[x,y]=pointOnPath(path,Math.min(f,.999));
 if(f>0){add(S,1,'mass4',{type:'solid',x,y,r:14,fill:AMBER,tip:'物体沿光滑曲面滑下。'});
  const[xA,yA]=pointOnPath(path,Math.max(0,f-.012)),[xB,yB]=pointOnPath(path,Math.min(.999,f+.012));
  const dl=Math.hypot(xB-xA,yB-yA)||1;let nx=(yB-yA)/dl,ny=-(xB-xA)/dl;if(ny>0){nx=-nx;ny=-ny}
  add(S,1,'gforce',arrow(x,y,x,y+76,[x-4,y+28],[x-4,y+55],'重力 mg 竖直向下，对物体做功。'));
  add(S,1,'nforce',arrow(x,y,x+nx*54,y+ny*54,[x+nx*20,y+ny*20],[x+nx*38,y+ny*38],'支持力 FN 与运动方向垂直，不做功。'));
  add(S,1,'glab4',text(x+18,y+55,'mg','ts','重力。'));
  add(S,1,'nlab4',text(x+nx*68,y+ny*68,'FN','ts','支持力。'))}
 add(S,seg(u,.22,.42),'alab',text(128,112,'A：h₁，v₁','tm','初状态。'));
 add(S,seg(u,.52,.75),'blab',text(575,414,'B：h₂，v₂','tm','末状态。'));
 add(S,seg(u,.6,.9),'key4',text(350,470,'关键：支持力存在，但不做功；只有重力做功','th','判断守恒条件要看“力做不做功”，不是只看“受不受力”。'))});
step(13,'重力做功有两种表达：一方面由动能定理，它等于动能的增加；另一方面，它等于重力势能的减少。',(S,u)=>{
 clearAll(S,u);
 const path=curvePts(70,150,145,170,145,360,275,390);
 add(S,seg(u,0,.18),'curve5',{type:'lines',lines:[path],color:GRAYC,width:4.5,x:70,y:150,w:205,h:240,tip:'同一段下滑过程。'});
 add(S,seg(u,.1,.3),'massA5',{type:'solid',x:82,y:154,r:11,fill:AMBER,label:'A',tip:'初状态：高度 h₁，速度 v₁。'});
 add(S,seg(u,.42,.62),'massB5',{type:'solid',x:264,y:384,r:11,fill:BLUE,label:'B',tip:'末状态：高度 h₂，速度 v₂。'});
 add(S,seg(u,.15,.4),'eq51',text(450,135,'动能定理：W = ½mv₂² − ½mv₁²','tm','重力做的功等于动能的增加量。'));
 add(S,seg(u,.38,.62),'eq52',text(450,220,'重力势能：W = mgh₁ − mgh₂','tm','重力做的功等于重力势能的减少量。'));
 add(S,seg(u,.62,.84),'eq53',text(450,315,'mgh₁ − mgh₂ = ½mv₂² − ½mv₁²','th','同一个 W 把两种能量变化联系起来。'));
 add(S,seg(u,.78,1),'meaning5',text(450,390,'重力做多少功，就有多少重力势能转化为动能','tm','这正是“转化多少”的定量表达。'))});
step(12,'把上式移项，初状态的动能加势能等于末状态的动能加势能：Ep₁ + Ek₁ = Ep₂ + Ek₂。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.2),'starteq',text(340,105,'mgh₁ − mgh₂ = ½mv₂² − ½mv₁²','th','上一步得到的关系。'));
 add(S,seg(u,.18,.42),'move1',arrow(225,140,225,195,[185,158],[185,178],'把 −mgh₂ 移到右边，把 −½mv₁² 移到左边。'));
 add(S,seg(u,.35,.62),'finaleq',text(340,230,'½mv₁² + mgh₁ = ½mv₂² + mgh₂','th','初状态机械能 = 末状态机械能。'));
 add(S,seg(u,.52,.76),'boxA',{type:'box',x:95,y:310,w:210,h:92,c:'frame',l1:'初状态 A',tip:'初状态的机械能：Ek₁ + Ep₁。'});
 add(S,seg(u,.52,.76),'boxB',{type:'box',x:375,y:310,w:210,h:92,c:'frame',l1:'末状态 B',tip:'末状态的机械能：Ek₂ + Ep₂。'});
 add(S,seg(u,.62,.84),'stateA',text(200,385,'Ek₁ + Ep₁','tm','动能与重力势能之和。'));
 add(S,seg(u,.62,.84),'stateB',text(480,385,'Ek₂ + Ep₂','tm','动能与重力势能之和。'));
 add(S,seg(u,.7,.9),'eqsign',text(340,356,'=','th','两者相等。'));
 add(S,seg(u,.82,1),'short6',text(340,468,'Ep₁ + Ek₁ = Ep₂ + Ek₂','th','机械能守恒最常用的写法。'))});

chapter('3 · 条件与易错点');
step(13,'在只有重力或弹力做功的物体系统内，动能与势能可以互相转化，而总的机械能保持不变。这就是机械能守恒定律。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.22),'law7',text(340,86,'只有重力或弹力做功 → 总机械能保持不变','th','机械能守恒定律的表述。'));
 add(S,seg(u,.15,.36),'slope7',{type:'lines',lines:[[[65,350],[275,180]]],color:GRAYC,width:5,x:65,y:180,w:210,h:170,tip:'光滑斜面。'});
 add(S,seg(u,.22,.44),'mass7',{type:'solid',x:178,y:259,r:13,fill:AMBER,tip:'滑块受重力和支持力。'});
 add(S,seg(u,.3,.5),'n7',arrow(178,259,142,210,[160,235],[151,222],'支持力 FN 与位移方向垂直，不做功。'));
 add(S,seg(u,.3,.5),'g7',arrow(178,259,178,330,[172,285],[172,307],'重力做功，引起动能和重力势能转化。'));
 add(S,seg(u,.48,.68),'lawex',text(185,414,'支持力存在，但不做功','tm','所以仍可以说“只有重力做功”。'));
 const px=500,py=125,L=180,th=55*Math.PI/180,bx=px-L*Math.sin(th),by=py+L*Math.cos(th);
 add(S,seg(u,.22,.44),'rod7',{type:'lines',lines:[[[px,py],[bx,by]]],color:GRAYC,width:3,x:px,y:py,w:L,h:L,tip:'细线拉力沿绳方向。'});
 add(S,seg(u,.22,.44),'pball7',{type:'solid',x:bx,y:by,r:14,fill:BLUE,tip:'摆球受重力和细线拉力。'});
 const tx=Math.cos(th),ty=Math.sin(th),vx=bx+42*tx,vy=by+42*ty;
 add(S,seg(u,.3,.5),'v7',arrow(bx,by,vx,vy,[bx+14*tx,by+14*ty],[bx+28*tx,by+28*ty],'摆动速度沿圆弧切线方向。'));
 add(S,seg(u,.34,.54),'vlab7',text(vx+28,vy+6,'v','ts','速度方向。'));
 add(S,seg(u,.34,.54),'tlab7',text(470,182,'拉力 T 沿绳','ts','拉力方向与速度方向垂直，所以拉力不做功。'));
 add(S,seg(u,.56,.78),'pendlab',text(500,414,'拉力存在，但也不做功','tm','忽略阻力时，摆动过程只有重力做功。'));
 add(S,seg(u,.78,1),'warn7',text(340,482,'“只有重力做功” ≠ “只受重力”','th','这是本节最经典的易错点。'))});
step(13,'用做功来判断：跳伞匀速下落时空气阻力做负功；标枪在空中只有重力做功；拉力使金属块上升时拉力做正功；小球—弹簧系统内只有弹力做功。',(S,u)=>{
 clearAll(S,u);
 const cards=[[80,110,'A 跳伞匀速下落','阻力做负功',false],[370,110,'B 标枪空中运动','只有重力做功',true],[80,295,'C 拉金属块匀速上升','拉力做正功',false],[370,295,'D 小球压缩弹簧又弹回','小球—弹簧系统守恒',true]];
 cards.forEach((c,i)=>{const a=seg(u,.06+i*.1,.22+i*.1);
  add(S,a,'case'+i,{type:'box',x:c[0],y:c[1],w:230,h:135,c:'frame',l1:c[2],tip:'教材练习中的四个判断。'});
  add(S,a,'casewhy'+i,text(c[0]+115,c[1]+83,c[3],'tm',c[4]?'符合机械能守恒条件。':'有其他力做功，机械能会改变。'));
  if(a>0){S['yn'+i]={type:'solid',x:c[0]+198,y:c[1]+25,r:13,fill:c[4]?GREEN:RED,op:a,tip:c[4]?'机械能守恒':'机械能不守恒'};
   S['ynl'+i]={type:'text',x:c[0]+198,y:c[1]+26,s:c[4]?'✓':'×',c:'tm',op:a}}});
 add(S,seg(u,.62,.9),'judge8',text(340,480,'判断标准：除重力或弹力外，其他力是否实际做功','th','阻力、拉力做功都会改变机械能。'))});
step(14,'教材例题：摆长为 l、最大偏角为 θ 的单摆，忽略阻力。细线拉力不做功，只有重力做功；取最低点为零势能面，可求最低点速度。',(S,u)=>{
 clearAll(S,u);
 const px=245,py=100,L=190,th=58*Math.PI/180,bx=px-L*Math.sin(th),by=py+L*Math.cos(th),lx=px,ly=py+L;
 add(S,seg(u,0,.2),'pivot9',{type:'solid',x:px,y:py,r:6,fill:GRAYC,label:'O',tip:'悬点。'});
 const arcPts=[];for(let k=0;k<=20;k++){const aa=-th+th*k/20;arcPts.push([px+L*Math.sin(aa),py+L*Math.cos(aa)])}
 add(S,seg(u,0,.2),'arc9',{type:'lines',lines:[arcPts],color:GRAYC,width:1.8,dash:true,x:bx,y:by,w:lx-bx+1,h:ly-by+1,tip:'摆球运动轨迹的一段圆弧。'});
 add(S,seg(u,.08,.25),'rod9',{type:'lines',lines:[[[px,py],[bx,by]],[[px,py],[lx,ly]]],color:GRAYC,width:2.6,x:px,y:py,w:L,h:L,tip:'摆长 l。'});
 add(S,seg(u,.12,.3),'pb9',{type:'solid',x:bx,y:by,r:15,fill:AMBER,label:'最高点',tip:'初状态：动能为 0。'});
 add(S,seg(u,.3,.48),'low9',{type:'solid',x:lx,y:ly,r:15,fill:BLUE,label:'最低点',tip:'末状态：重力势能取 0。'});
 add(S,seg(u,.32,.5),'hl9',{type:'lines',lines:[[[bx,by],[bx,ly]],[[bx,ly],[lx,ly]]],color:AMBER,width:1.8,dash:true,x:bx,y:by,w:lx-bx+1,h:ly-by+1,tip:'最高点比最低点高 l − l cosθ。'});
 add(S,seg(u,.2,.45),'e91',text(470,130,'初：Ek₁=0，Ep₁=mg(l−lcosθ)','tm','以最低点为零势能面。'));
 add(S,seg(u,.42,.65),'e92',text(470,205,'末：Ep₂=0，Ek₂=½mv²','tm','只有重力做功，所以机械能守恒。'));
 add(S,seg(u,.62,.85),'e93',text(470,285,'½mv² = mg(l−lcosθ)','th','由 Ek₂+Ep₂=Ek₁+Ep₁ 代入得到。'));
 add(S,seg(u,.78,1),'e94',text(470,365,'v = √[2gl(1−cosθ)]','th','θ 越大，小球最初越高，最低点速度越大。'))});
step(13,'教材练习数值：0.5 kg 石块从 10 m 高处以 30° 角斜向上抛出，初速度 5 m/s，不计空气阻力，g 取 10 m/s²。落地速度多大？',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.18),'ground10',{type:'lines',lines:[[[60,410],[620,410]]],color:GRAYC,width:3,x:60,y:410,w:560,h:2,tip:'地面，取为零势能面。'});
 const pts=curvePts(115,270,260,130,420,170,565,410);
 add(S,seg(u,.05,.25),'arc10',{type:'lines',lines:[pts],color:GRAYC,width:1.8,dash:true,x:115,y:130,w:450,h:280,tip:'斜抛轨迹示意。速度大小只由初速和高度决定，不由路径细节决定。'});
 const f=seg(u,.1,.66);
 if(f>0){const[x,y]=pointOnPath(pts,Math.min(f,.999));add(S,1,'stone',{type:'solid',x,y,r:13,fill:AMBER,tip:'石块在空中只受重力。'})}
 add(S,seg(u,.15,.35),'h10',{type:'lines',lines:[[[115,270],[115,410]]],color:AMBER,width:2,dash:true,x:115,y:270,w:1,h:140,tip:'抛出点比地面高 10 m。'});
 add(S,seg(u,.18,.38),'given10',text(430,95,'m=0.5 kg   h=10 m   v₀=5 m/s   θ=30°','tm','教材第八章第4节练习第3题数据。'));
 add(S,seg(u,.38,.58),'calc101',text(430,180,'½mv₀² + mgh = ½mv²','th','只有重力做功，机械能守恒。'));
 add(S,seg(u,.55,.78),'calc102',text(430,255,'v = √(v₀² + 2gh) = √(25 + 200) = 15 m/s','th','质量 m 消去，30° 仰角不影响落地速度大小。'));
 add(S,seg(u,.78,1),'note10',text(430,340,'落地速度大小：与质量、仰角无关；与初速度、抛出高度有关','tm','教材习题答案核对：v=15 m/s。'))});

chapter('4 · 实验验证');
step(13,'实验不能拿守恒定律自己证明自己。正确做法是独立测量高度和速度，分别算重力势能变化与动能变化，再比较二者是否相等。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.2),'fall11',{type:'box',x:75,y:105,w:150,h:270,c:'frame',l1:'自由下落',tip:'重物自由下落时，除重力外仍会有空气阻力、纸带阻力。'});
 add(S,seg(u,.08,.25),'weight11',{type:'solid',x:150,y:190+90*seg(u,.1,.55),r:18,fill:AMBER,label:'重物',tip:'下落过程用打点计时器记录。'});
 add(S,seg(u,.25,.46),'meas1',{type:'box',x:275,y:115,w:145,h:76,c:'frame',l1:'测高度',tip:'用刻度尺或纸带点间距独立测量高度差。'});
 add(S,seg(u,.34,.56),'meas2',{type:'box',x:275,y:245,w:145,h:76,c:'frame',l1:'测速度',tip:'用纸带上相邻点间距和打点周期独立求瞬时速度。'});
 add(S,seg(u,.52,.73),'compare11',{type:'box',x:480,y:170,w:145,h:100,c:'frame',l1:'独立比较',tip:'比较动能增加量与重力势能减少量，而不是先假定它们相等。'});
 add(S,seg(u,.3,.52),'arr111',arrow(225,155,275,153,[240,144],[258,144],'高度来自纸带位置。'));
 add(S,seg(u,.38,.6),'arr112',arrow(225,285,275,283,[240,274],[258,274],'速度由点距和时间间隔计算。'));
 add(S,seg(u,.58,.78),'arr113',arrow(420,153,480,190,[445,155],[462,171],'两组独立测量结果进入比较。'));
 add(S,seg(u,.58,.78),'arr114',arrow(420,283,480,250,[445,283],[462,267],'两组独立测量结果进入比较。'));
 add(S,seg(u,.78,1),'circleWarn',text(340,462,'禁止循环：先用守恒算速度，再说实验验证守恒','th','验证实验必须让高度和速度来自独立测量。'))});
step(14,'纸带方案中，A、B、C 是三个连续打出的点，O 是起始点；测得它们到 O 的距离 hA、hB、hC，打点周期为 T。B 点速度用 AC 段的平均速度近似。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.2),'tape',{type:'box',x:75,y:75,w:120,h:370,c:'frame',tip:'纸带竖直随重物下落，点迹越来越疏。'});
 add(S,seg(u,0,.2),'tapetitle',text(135,58,'纸带','tm','记录重物下落点迹的纸带。'));
 const ys=[105,175,275,405],names=['O','A','B','C'];
 names.forEach((n,i)=>{const a=seg(u,.08+i*.08,.2+i*.08);add(S,a,'pt'+n,{type:'solid',x:135,y:ys[i],r:i?6:5,fill:i?BLUE:GRAYC,tip:n+' 点。'});add(S,a,'pl'+n,text(105,ys[i],n,'tm','纸带上的点。'))});
 add(S,seg(u,.35,.55),'hb',{type:'lines',lines:[[[208,105],[208,275]],[[200,105],[216,105]],[[200,275],[216,275]]],color:AMBER,width:1.8,x:200,y:105,w:16,h:170,tip:'O 到 B 的距离 hB。'});
 add(S,seg(u,.35,.55),'hblab',text(242,190,'hB','tm','重力势能减少量按 mghB 计算。'));
 add(S,seg(u,.48,.68),'hac',{type:'lines',lines:[[[62,175],[62,405]],[[54,175],[70,175]],[[54,405],[70,405]]],color:BLUE,width:1.8,x:54,y:175,w:16,h:230,tip:'A 到 C 的距离 hC−hA。'});
 add(S,seg(u,.48,.68),'haclab',text(38,292,'hC−hA','tm','AC 段用时 2T。'));
 add(S,seg(u,.2,.42),'eq121',text(430,125,'B 点速度：vB = (hC − hA) / (2T)','th','匀变速直线运动中，中间时刻速度等于该段平均速度。'));
 add(S,seg(u,.42,.64),'eq122',text(430,205,'ΔEp减少 = mg·hB（hB 是 OB 距离）','tm','从打 O 点到打 B 点，教材习题答案采用起始点 O 计算。'));
 add(S,seg(u,.6,.82),'eq123',text(430,285,'ΔEk增加 = m(hC−hA)² / (8T²)','tm','代入 ΔEk=½mvB² 得到。'));
 add(S,seg(u,.78,1),'masscancel',text(430,380,'两边都含 m，所以实验中可以不测质量','tm','教材明确指出：比较时质量可以消去。'))});
step(13,'气垫导轨方案用光电门测瞬时速度，用高度差算重力势能变化。真实实验中阻力不能完全消除，所以重力势能减少量常略大于动能增加量。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.18),'rail13',{type:'lines',lines:[[[80,190],[505,330]],[[80,202],[505,342]]],color:GRAYC,width:3,x:80,y:190,w:425,h:152,tip:'倾斜气垫导轨。气膜让滑块与导轨不直接接触，阻力很小。'});
 const xA=80,yA=190,xB=505,yB=330,rlen=Math.hypot(xB-xA,yB-yA),tx13=(xB-xA)/rlen,ty13=(yB-yA)/rlen,nx13=ty13,ny13=-tx13,ang13=Math.atan2(yB-yA,xB-xA)*180/Math.PI;
 const f=seg(u,.08,.52),sx=115+295*f,ry=yA+(sx-xA)*(yB-yA)/(xB-xA),cx13=sx+nx13*14.5,cy13=ry+ny13*14.5;
 add(S,seg(u,.05,.25),'slider13',{type:'rotbox',x:cx13,y:cy13,w:62,h:26,angle:ang13,l1:'滑块',tip:'滑块贴合并沿着倾斜气垫导轨下滑。'});
 add(S,seg(u,.28,.48),'gate',{type:'box',x:438,y:270,w:38,h:86,c:'frame',l1:'门',tip:'光电门记录遮光时间，由遮光条宽度除以时间得到速度。'});
 add(S,seg(u,.45,.65),'h13',{type:'lines',lines:[[[535,190],[535,330]]],color:AMBER,width:1.8,dash:true,x:535,y:190,w:1,h:140,tip:'测量滑块下降的高度差 Δh。'});
 add(S,seg(u,.45,.65),'hlab13',text(590,260,'Δh','tm','高度差独立测量。'));
 add(S,seg(u,.5,.72),'eq131',text(355,405,'v = 遮光条宽度 d / 遮光时间 t','tm','光电门直接给出很短的遮光时间。'));
 add(S,seg(u,.65,.86),'err13',text(355,452,'常见结果：ΔEp减少 略大于 ΔEk增加','th','差值主要来自空气阻力、纸带或导轨阻力等做的负功。'));
 add(S,seg(u,.8,1),'improve13',text(355,498,'改进：选密度大的重物、减小纸带阻力、用气垫导轨','tm','这些方法只能减小阻力影响，不能把阻力变成绝对为零。'))});
step(14,'回顾：机械能是动能、重力势能和弹性势能的总称；只有重力或弹力做功时，初末机械能相等。判断时盯住“谁做功”，验证时独立测量高度和速度。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'sum1',text(340,95,'① 机械能 = 动能 + 重力势能 + 弹性势能','th','机械运动中的能量形式。'));
 add(S,seg(u,.2,.45),'sum2',text(340,180,'② Ep₁ + Ek₁ = Ep₂ + Ek₂','th','守恒时，初状态与末状态的总机械能相等。'));
 add(S,seg(u,.4,.65),'sum3',text(340,265,'③ 条件：只有重力或弹力做功','th','不是“只受重力”；支持力、拉力可以存在，但不能做功。'));
 add(S,seg(u,.6,.85),'sum4',text(340,350,'④ 实验：高度、速度独立测量，再比较','tm','不能用守恒定律先算其中一个量，否则就是循环论证。'));
 add(S,seg(u,.78,1),'go14',text(340,465,'到下面实验台：调摩擦，看绿色总量什么时候保持不变、什么时候减少','ts','亲手做一遍，守恒条件会更清楚。'))});
