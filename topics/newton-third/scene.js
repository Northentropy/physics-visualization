/* 牛顿第三定律 · 分步导览。力箭头的长度只表示同一对力的大小关系，示意物体不按真实比例。 */
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c';
const IDS=new Set();
function put(S,u,id,it){IDS.add(id);add(S,u,id,it)}
function wipe(S,u){[...IDS].forEach(id=>del(S,seg(u,0,.22),id))}

registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('person',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1,c=it.fill;
 return`<g${o}${tp}><circle cx="${x}" cy="${y-38*s}" r="${9*s}" fill="${c}"/><line x1="${x}" y1="${y-29*s}" x2="${x}" y2="${y-4*s}" stroke="${c}" stroke-width="${5*s}" stroke-linecap="round"/><line x1="${x}" y1="${y-20*s}" x2="${x+18*s}" y2="${y-12*s}" stroke="${c}" stroke-width="${4*s}" stroke-linecap="round"/><line x1="${x}" y1="${y-4*s}" x2="${x-9*s}" y2="${y+16*s}" stroke="${c}" stroke-width="${4*s}" stroke-linecap="round"/><line x1="${x}" y1="${y-4*s}" x2="${x+9*s}" y2="${y+16*s}" stroke="${c}" stroke-width="${4*s}" stroke-linecap="round"/>${it.label?T(x,y+34*s,it.label,'ts'):''}</g>`},{centered:true});
registerType('force',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
 const ah=11,aw=6.5,bx=it.x2-ux*ah,by=it.y2-uy*ah;
 const nx=-uy,ny=ux,lx=it.lx??((it.x1+it.x2)/2+nx*(it.loff||18)),ly=it.ly??((it.y1+it.y2)/2+ny*(it.loff||18));
 const p1=`${it.x2},${it.y2}`,p2=`${bx+nx*aw},${by+ny*aw}`,p3=`${bx-nx*aw},${by-ny*aw}`;
 return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||5}" stroke-linecap="round"/><polygon points="${p1} ${p2} ${p3}" fill="${it.color}"/>${it.label?T(lx,ly,it.label,it.lc||'ts'):''}</g>`;
});
registerType('spring',(it,T,o,tp)=>{
 const x1=it.x1,x2=it.x2,y=it.y,n=it.n||8,a=it.amp||13;
 let d=`M${x1} ${y} L${x1+12} ${y}`;
 for(let i=0;i<=2*n;i++){const x=x1+12+(x2-x1-24)*i/(2*n);d+=` L${x} ${i%2?y-a:y+a}`}
 d+=` L${x2} ${y}`;
 return`<g${o}${tp}><path d="${d}" fill="none" stroke="${it.color||GRAYC}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
});
registerType('scale',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h;
 return`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface)" stroke="${it.color}" stroke-width="2.4"/><rect x="${x+18}" y="${y+12}" width="${w-36}" height="${h-24}" rx="5" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(x+w/2,y+20,it.label,'tiny')}${T(x+w/2,y+43,it.reading,'th')}</g>`;
});
registerType('magnet',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||88,h=it.h||34;
 return`<g${o}${tp}><rect x="${x}" y="${y}" width="${w/2}" height="${h}" fill="${RED}"/><rect x="${x+w/2}" y="${y}" width="${w/2}" height="${h}" fill="${BLUE}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--border-emph)"/>${T(x+w*.25,y+h/2,it.left||'N','tiny')}${T(x+w*.75,y+h/2,it.right||'S','tiny')}${it.label?T(x+w/2,y+h+18,it.label,'ts'):''}</g>`;
});
registerType('egg',(it,T,o,tp)=>`<g${o}${tp}><ellipse cx="${it.x}" cy="${it.y}" rx="26" ry="34" fill="#fff7ed" stroke="${AMBER}" stroke-width="2.2"/><ellipse cx="${it.x-8}" cy="${it.y-10}" rx="7" ry="13" fill="rgba(255,255,255,.65)"/>${it.label?T(it.x,it.y+52,it.label,'ts'):''}</g>`,{centered:true});

chapter('1 · 力总是成对出现');
step(12,'先看手拉弹簧。红色和蓝色箭头都表示力，箭头旁标出受力物体：手对弹簧施加拉力，弹簧同时也反过来拉手，两个方向相反，力总是成对出现。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.12,.8),x1=285-28*k,x2=510;
 put(S,seg(u,0,.2),'s1wall',box(520,165,34,180,'gray','墙','弹簧右端固定。'));
 put(S,1,'s1spring',{type:'spring',x1,x2,y:245,color:GRAYC,tip:'弹簧被拉伸。弹簧受力发生形变，同时也会拉手。'});
 put(S,1,'s1person',{type:'person',x:150-28*k,y:326,fill:PURPLE,s:1.15,label:'人',tip:'人通过手拉弹簧。'});
 put(S,1,'s1arm',{type:'lines',lines:[[[168-28*k,302],[x1,245]]],color:PURPLE,width:4,x:150,y:245,w:140,h:60,tip:'手臂的简化示意。'});
 put(S,seg(u,.25,.55),'s1f1',{type:'force',x1:x1+4,y1:222,x2:x1-66,y2:222,color:BLUE,label:'手对弹簧 F',lx:x1-52,ly:197,tip:'受力物体是弹簧，方向向左。'});
 put(S,seg(u,.4,.7),'s1f2',{type:'force',x1:x1-4,y1:274,x2:x1+66,y2:274,color:RED,label:'弹簧对手 F′',lx:x1+45,ly:301,tip:'受力物体是手，方向向右。'});
 put(S,seg(u,.65,1),'s1note',text(340,470,'拉弹簧的同时，弹簧也在拉手','th','这是力的相互性。'))});

step(12,'坐在椅子上用力推桌子，会感到桌子也在推我们，身体甚至会向后仰。力不是单方面“给出去”的，另一个物体一定同时给回来，而不是只有施力物体在起作用。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.2,.75),px=238-18*k;
 put(S,seg(u,0,.2),'s2table',box(410,220,135,125,'gray','桌子','被人推的桌子。'));
 put(S,seg(u,0,.2),'s2chair',box(px-38,300,72,48,'frame','椅子','带轮椅子，图中只做示意。'));
 put(S,1,'s2person',{type:'person',x:px,y:321,fill:PURPLE,s:1.05,label:'人',tip:'人推桌子，同时也被桌子推。'});
 put(S,1,'s2arms',{type:'lines',lines:[[[px+17,300],[395,255]],[[px+15,307],[395,275]]],color:PURPLE,width:4,x:px,y:255,w:160,h:55,tip:'人的手臂推向桌面。'});
 put(S,seg(u,.25,.55),'s2f1',{type:'force',x1:386,y1:238,x2:463,y2:238,color:BLUE,label:'人对桌子',lx:430,ly:210,tip:'受力物体是桌子。'});
 put(S,seg(u,.42,.72),'s2f2',{type:'force',x1:388,y1:283,x2:311,y2:283,color:RED,label:'桌子对人',lx:348,ly:312,tip:'受力物体是人。'});
 put(S,seg(u,.65,1),'s2back',text(340,470,'推桌子 → 桌子也推人','th','两个力同时出现，分别作用在不同物体上。'))});

step(11,'不接触也同样相互。地球吸引人造卫星，人造卫星也同时吸引地球；这一对引力大小关系不能凭“地球更大”来猜，后面会用实验定量比较。',(S,u)=>{
 wipe(S,u);
 put(S,seg(u,0,.22),'s3earth',{type:'solid',x:295,y:350,r:74,fill:BLUE,label:'地球',tip:'地球吸引卫星，也受到卫星的吸引。'});
 put(S,seg(u,0,.22),'s3sat',box(470,122,72,44,'gray','卫星','人造卫星，尺寸显然不按比例。'));
 put(S,seg(u,.18,.42),'s3line',{type:'lines',lines:[[[330,292],[500,166]]],color:GRAYC,width:1.8,dash:true,x:330,y:166,w:170,h:126,tip:'两个力的作用线在同一条直线上。'});
 put(S,seg(u,.35,.65),'s3f1',{type:'force',x1:492,y1:174,x2:435,y2:240,color:RED,label:'地球对卫星',lx:410,ly:196,tip:'受力物体是卫星，方向指向地球。'});
 put(S,seg(u,.48,.78),'s3f2',{type:'force',x1:318,y1:313,x2:375,y2:247,color:GREEN,label:'卫星对地球',lx:405,ly:288,tip:'受力物体是地球，方向指向卫星。'});
 put(S,seg(u,.72,1),'s3note',text(340,485,'地球很大，也一样受到卫星的引力','th','相互吸引，不因物体大小悬殊而消失。'))});

step(12,'当一个物体对另一个物体施加力时，后一个物体一定同时对前一个物体也施加力。这样的一对力叫作作用力和反作用力，哪个叫作用力都可以。',(S,u)=>{
 wipe(S,u);
 put(S,seg(u,0,.22),'s4a',box(105,218,128,92,'gray','物体 A','两个相互作用的物体之一。'));
 put(S,seg(u,0,.22),'s4b',box(447,218,128,92,'gray','物体 B','两个相互作用的物体之一。'));
 put(S,seg(u,.2,.52),'s4f1',{type:'force',x1:447,y1:264,x2:340,y2:264,color:BLUE,label:'A 对 B',lx:394,ly:238,tip:'受力物体是 B，箭头从 B 的边缘画出。'});
 put(S,seg(u,.38,.7),'s4f2',{type:'force',x1:233,y1:264,x2:340,y2:264,color:RED,label:'B 对 A',lx:286,ly:294,tip:'受力物体是 A，箭头从 A 的边缘画出。'});
 put(S,seg(u,.62,.9),'s4swap',text(340,384,'作用力 ↔ 反作用力','th','名称可以互换，关键是二者成对存在。'));
 put(S,seg(u,.78,1),'s4note',text(340,448,'这一对力互相依赖、同时存在','tm','不能只存在其中任何一个。'))});

chapter('2 · 相等、相反、共线');
step(13,'教材用两个弹簧测力计做实验：B 一端固定，手拉 A，两个指针同时移动。实验发现，两个测力计示数总相等，两个拉力方向总相反；力变化时也一样。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.18,.85),f=.8+2.4*k,len=48+22*k,pull=18*k;
 put(S,seg(u,0,.2),'s5wall',box(48,168,35,172,'gray','墙','固定弹簧测力计 B。'));
 put(S,1,'s5rope1',{type:'lines',lines:[[[83,250],[126,250]]],color:GRAYC,width:4,x:83,y:250,w:43,h:1,tip:'固定端连线。'});
 put(S,1,'s5b',{type:'scale',x:126,y:218,w:150,h:64,color:GREEN,label:'测力计 B',reading:f.toFixed(1)+' N',tip:'B 的示数等于 A 拉 B 的力大小。'});
 put(S,1,'s5hook',{type:'lines',lines:[[[276,250],[315+pull,250]]],color:GRAYC,width:4,x:276,y:250,w:40,h:1,tip:'两个测力计互相钩住。'});
 put(S,1,'s5a',{type:'scale',x:315+pull,y:218,w:150,h:64,color:BLUE,label:'测力计 A',reading:f.toFixed(1)+' N',tip:'A 的示数等于 B 拉 A 的力大小。'});
 put(S,1,'s5hand',{type:'lines',lines:[[[465+pull,250],[548+pull,250]],[[548+pull,250],[565+pull,235]],[[548+pull,250],[565+pull,265]]],color:PURPLE,width:5,x:465,y:235,w:110,h:30,tip:'手向右拉测力计 A。'});
 const joint=300+pull/2;
 put(S,seg(u,.35,.7),'s5f1',{type:'force',x1:joint,y1:320,x2:joint+len,y2:320,color:BLUE,label:'A 拉 B',lx:joint+len/2,ly:294,tip:'受力物体是 B，方向向右。'});
 put(S,seg(u,.48,.82),'s5f2',{type:'force',x1:joint,y1:320,x2:joint-len,y2:320,color:RED,label:'B 拉 A',lx:joint-len/2,ly:350,tip:'受力物体是 A，方向向左。'});
 put(S,seg(u,.72,1),'s5eq',text(340,470,'示数始终相同，方向始终相反','th','力变化时，任一时刻仍然相等。'))});

step(12,'牛顿第三定律说：两个物体之间的作用力和反作用力总是大小相等，方向相反，作用在同一条直线上。三条条件缺一不可，用矢量写就是 A 对 B 的力等于负的 B 对 A 的力。',(S,u)=>{
 wipe(S,u);
 put(S,seg(u,0,.2),'s6a',box(100,172,110,76,'gray','A','物体 A。'));
 put(S,seg(u,0,.2),'s6b',box(470,172,110,76,'gray','B','物体 B。'));
 put(S,seg(u,.15,.45),'s6line',{type:'lines',lines:[[[150,210],[530,210]]],color:GRAYC,width:1.6,dash:true,x:150,y:210,w:380,h:1,tip:'两个力在同一直线上。'});
 put(S,seg(u,.25,.55),'s6f1',{type:'force',x1:470,y1:210,x2:340,y2:210,color:BLUE,label:'A 对 B',lx:405,ly:184,tip:'A 对 B 的力，受力物体是 B。'});
 put(S,seg(u,.38,.68),'s6f2',{type:'force',x1:210,y1:210,x2:340,y2:210,color:RED,label:'B 对 A',lx:275,ly:238,tip:'B 对 A 的力，受力物体是 A。'});
 put(S,seg(u,.58,.82),'s6eq',text(340,310,'F(A对B) = −F(B对A)','th','负号表示方向相反；两力大小相等。'));
 put(S,seg(u,.68,.88),'s6c1',text(200,385,'大小相等','th','不是“大物体施加的力更大”。'));
 put(S,seg(u,.76,.94),'s6c2',text(340,435,'方向相反','th','箭头朝向相反。'));
 put(S,seg(u,.84,1),'s6c3',text(480,485,'同一直线','th','两个力的作用线重合。'))});

step(13,'最容易漏掉的是：作用力与反作用力作用在两个不同物体上。桌面对书的支持力作用在书上，书对桌面的压力作用在桌面上，所以它们不会相互抵消。',(S,u)=>{
 wipe(S,u);
 put(S,seg(u,0,.2),'s7table',{type:'lines',lines:[[[130,322],[550,322]],[[175,322],[175,395]],[[505,322],[505,395]]],color:GRAYC,width:7,x:130,y:322,w:420,h:73,tip:'桌面和桌腿。'});
 put(S,seg(u,0,.2),'s7book',box(260,244,160,74,'gray','','静止在桌面上的书。'));
 put(S,seg(u,0,.2),'s7booklabel',text(292,281,'书','tm','静止在桌面上的书。'));
 put(S,seg(u,.25,.55),'s7up',{type:'force',x1:340,y1:313,x2:340,y2:235,color:GREEN,width:6,label:'桌面对书',lx:247,ly:270,tip:'受力物体是书，方向向上。'});
 put(S,seg(u,.42,.72),'s7down',{type:'force',x1:340,y1:318,x2:340,y2:396,color:ORANGE,width:6,label:'书对桌面',lx:433,ly:361,tip:'受力物体是桌面，方向向下。'});
 put(S,seg(u,.65,.9),'s7obj1',text(190,452,'受力物体：书','tm','支持力画在书上。'));
 put(S,seg(u,.65,.9),'s7obj2',text(490,452,'受力物体：桌面','tm','压力画在桌面上。'));
 put(S,seg(u,.82,1),'s7no',text(340,500,'不同物体受力，不能互相抵消','th','这是理解牛顿第三定律的关键。'))});

step(14,'核心辨析：书静止时，重力和桌面的支持力是一对平衡力，因为它们都作用在书上；支持力和书对桌面的压力才是作用力与反作用力，因为它们分别作用在书和桌面上。',(S,u)=>{
 wipe(S,u);
 put(S,seg(u,0,.2),'s8panel1',box(36,120,292,350,'frame','','左：同一物体上的平衡力。'));
 put(S,seg(u,0,.2),'s8panel2',box(352,120,292,350,'frame','','右：两个物体间的作用力与反作用力。'));
 put(S,seg(u,.05,.25),'s8t1',text(182,148,'平衡力','th','书静止时，竖直方向合力为零。'));
 put(S,seg(u,.05,.25),'s8t2',text(498,148,'作用力与反作用力','th','一对相互作用力。'));
 put(S,seg(u,.1,.3),'s8book1',box(118,261,128,58,'gray','','左图只分析书所受的力。'));
 put(S,seg(u,.1,.3),'s8booklabel1',text(160,290,'书','tm','左图只分析书所受的力。'));
 put(S,seg(u,.1,.3),'s8tab1',{type:'lines',lines:[[[82,322],[282,322]]],color:GRAYC,width:6,x:82,y:322,w:200,h:1,tip:'桌面。'});
 put(S,seg(u,.22,.5),'s8g',{type:'force',x1:182,y1:253,x2:182,y2:319,color:PURPLE,width:5,label:'重力',lx:133,ly:250,tip:'地球对书的引力，受力物体是书。'});
 put(S,seg(u,.32,.6),'s8n',{type:'force',x1:210,y1:316,x2:210,y2:250,color:GREEN,width:5,label:'支持力',lx:263,ly:290,tip:'桌面对书的支持力，受力物体也是书。'});
 put(S,seg(u,.5,.76),'s8same',text(182,405,'都作用在“书”上','tm','判断平衡力，先看是否同一受力物体。'));
 put(S,seg(u,.16,.36),'s8book2',box(434,261,128,58,'gray','','右图区分两个受力物体。'));
 put(S,seg(u,.16,.36),'s8booklabel2',text(535,290,'书','tm','右图区分两个受力物体。'));
 put(S,seg(u,.16,.36),'s8tab2',{type:'lines',lines:[[[398,322],[598,322]]],color:GRAYC,width:6,x:398,y:322,w:200,h:1,tip:'桌面。'});
 put(S,seg(u,.34,.62),'s8n2',{type:'force',x1:498,y1:315,x2:498,y2:245,color:GREEN,width:5,label:'支持力',lx:447,ly:275,tip:'桌面对书，受力物体是书。'});
 put(S,seg(u,.46,.74),'s8p2',{type:'force',x1:498,y1:322,x2:498,y2:392,color:ORANGE,width:5,label:'压力',lx:552,ly:359,tip:'书对桌面，受力物体是桌面。'});
 put(S,seg(u,.64,.88),'s8diff',text(498,405,'分别作用在书和桌面上','tm','受力物体不同，才不会抵消。'));
 put(S,seg(u,.82,1),'s8key',text(340,506,'判断口诀：先问“力作用在哪个物体上？”','th','这是区分两种力最根本的一步。'))});

step(12,'作用力与反作用力还同时产生、同时变化、同时消失，而且性质相同：弹力对弹力、摩擦力对摩擦力、磁力对磁力。图中磁体远离时，两个磁力一起减弱。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.35,.9),sep=k*120,len=88-28*k;
 put(S,seg(u,0,.2),'s9m1',{type:'magnet',x:135,y:220,label:'左磁体',tip:'左磁体受到向右的磁力。'});
 put(S,1,'s9m2',{type:'magnet',x:400+sep,y:220,label:'右磁体',tip:'右磁体受到向左的磁力。'});
 put(S,seg(u,.15,.45)*(1-k*.45),'s9f1',{type:'force',x1:205,y1:285,x2:205+len,y2:285,color:RED,width:5,label:'磁力',lx:220+len/2,ly:310,tip:'右磁体对左磁体的吸引力，性质是磁力。'});
 put(S,seg(u,.15,.45)*(1-k*.45),'s9f2',{type:'force',x1:462+sep,y1:285,x2:462+sep-len,y2:285,color:RED,width:5,label:'磁力',lx:430+sep-len/2,ly:310,tip:'左磁体对右磁体的吸引力，性质也是磁力。'});
 put(S,seg(u,.45,.75),'s9move',{type:'force',x1:505+sep*.55,y1:180,x2:585+sep*.55,y2:180,color:GRAYC,width:3,label:'移开',lx:548+sep*.55,ly:158,tip:'这只是演示相互作用消失，不表示磁力随距离线性变化。'});
 put(S,seg(u,.68,1),'s9sync',text(340,438,'一个减小时，另一个也同步减小','th','不会只剩其中一个力。'));
 put(S,seg(u,.78,1),'s9same',text(340,482,'同时产生 · 同时变化 · 同时消失 · 性质相同','tm','这是作用力与反作用力的又一组特征。'))});

chapter('3 · 用第三定律看世界');
step(12,'人在划船时，桨向后推水，水同时向前推桨。真正使船前进的是水对桨的向前的力，桨再带动船；这一对力仍然等大、反向、作用在不同物体上。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.15,.85),bx=210+35*k;
 put(S,seg(u,0,.2),'s10water',{type:'lines',lines:[[[45,365],[635,365]],[[55,385],[625,385]]],color:BLUE,width:2.5,x:45,y:365,w:590,h:20,tip:'水面。'});
 put(S,1,'s10boat',{type:'lines',lines:[[[bx,320],[bx+52,352],[bx+218,352],[bx+270,320]],[[bx+32,320],[bx+238,320]]],color:'#8a6d4b',width:5,x:bx,y:320,w:270,h:32,tip:'小船简化外形。'});
 put(S,1,'s10person',{type:'person',x:bx+105,y:312,fill:PURPLE,s:.9,tip:'划船的人。'});
 put(S,1,'s10paddle',{type:'lines',lines:[[[bx+125,285],[bx+205,375]]],color:'#8a6d4b',width:5,x:bx+125,y:285,w:80,h:90,tip:'船桨伸入水中。'});
 put(S,seg(u,.28,.55),'s10f1',{type:'force',x1:bx+196,y1:383,x2:bx+116,y2:383,color:BLUE,width:5,label:'桨对水',lx:bx+150,ly:414,tip:'受力物体是水，方向向后。'});
 put(S,seg(u,.42,.7),'s10f2',{type:'force',x1:bx+196,y1:383,x2:bx+276,y2:383,color:RED,width:5,label:'水对桨',lx:bx+270,ly:414,tip:'受力物体是桨，方向向前。'});
 put(S,seg(u,.7,1),'s10go',text(340,476,'水推桨向前 → 船获得前进的动力','th','不是桨“自己”凭空前进。'))});

step(12,'汽车前进也靠相互作用：驱动轮向后推地面，地面给车轮向前的摩擦力。若驱动轮架空或泥面太滑，车轮不能有效推地面，也就得不到足够向前的力。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.15,.85),cx=150+30*k,rot=k*Math.PI*5;
 put(S,seg(u,0,.2),'s11road',{type:'lines',lines:[[[55,365],[625,365]]],color:GRAYC,width:7,x:55,y:365,w:570,h:1,tip:'地面。'});
 put(S,1,'s11car',box(cx,235,250,92,'gray','汽车','汽车车身简化。'));
 const wheel=(x,y)=>{const pts=[];for(let i=0;i<4;i++){const a=rot+i*Math.PI/2;pts.push([[x,y],[x+22*Math.cos(a),y+22*Math.sin(a)]])}return pts};
 put(S,1,'s11w1',{type:'solid',x:cx+58,y:350,r:28,fill:GRAYC,tip:'车轮转动。'});
 put(S,1,'s11w2',{type:'solid',x:cx+193,y:350,r:28,fill:GRAYC,tip:'驱动轮向后推地面。'});
 put(S,1,'s11sp1',{type:'lines',lines:wheel(cx+58,350),color:'#e2e8f0',width:2.2,x:cx+36,y:328,w:44,h:44,tip:'轮子的转动示意。'});
 put(S,1,'s11sp2',{type:'lines',lines:wheel(cx+193,350),color:'#e2e8f0',width:2.2,x:cx+171,y:328,w:44,h:44,tip:'轮子的转动示意。'});
 put(S,seg(u,.3,.56),'s11f1',{type:'force',x1:cx+193,y1:365,x2:cx+113,y2:365,color:BLUE,width:5,label:'车轮对地面',lx:cx+153,ly:397,tip:'摩擦力作用在地面上，方向向后。'});
 put(S,seg(u,.45,.72),'s11f2',{type:'force',x1:cx+193,y1:365,x2:cx+273,y2:365,color:RED,width:5,label:'地面对车轮',lx:cx+282,ly:335,tip:'摩擦力作用在车轮上，方向向前。'});
 put(S,seg(u,.75,1),'s11note',text(340,478,'车轮推地面，地面同时推车轮向前','th','汽车受到的驱动力正是这样产生的。'))});

step(13,'鸡蛋碰石头时，鸡蛋对石头和石头对鸡蛋的力一样大，方向相反。鸡蛋碎而石头不碎，是因为两个力作用在不同物体上，效果取决于各自承受能力，蛋壳远比石头容易破裂。',(S,u)=>{
 wipe(S,u);
 const k=seg(u,.12,.55),ex=175+184*k,sx=445;
 put(S,seg(u,0,.18),'s12stone',{type:'lines',lines:[[[sx-55,325],[sx-42,265],[sx+10,235],[sx+52,270],[sx+58,325],[sx,355],[sx-55,325]]],color:GRAYC,width:5,x:sx-55,y:235,w:113,h:120,tip:'石头，形状简化。'});
 put(S,seg(u,0,.18),'s12stonel',text(sx,380,'石头','tm','受力物体之一。'));
 put(S,1,'s12egg',{type:'egg',x:ex,y:295,tip:'鸡蛋向石头运动。'});
 put(S,seg(u,0,.18),'s12eggl',text(ex,380,'鸡蛋','tm','受力物体之一。'));
 put(S,seg(u,.18,.42)*(1-seg(u,.55,.8)),'s12move',{type:'force',x1:ex-90,y1:250,x2:ex-40,y2:250,color:GRAYC,width:3,label:'运动方向',lx:ex-66,ly:225,tip:'表示鸡蛋向石头运动，不是相互作用力。'});
 if(k>.92){
  put(S,seg(u,.55,.75),'s12crack',{type:'lines',lines:[[[ex+8,273],[ex+18,292],[ex+7,310]],[[ex+22,279],[ex+13,296],[ex+27,317]]],color:RED,width:2.5,x:ex+5,y:273,w:24,h:44,tip:'蛋壳破裂是受力效果不同，不是因为鸡蛋受到的力更大。'});
 }
 put(S,seg(u,.56,.78),'s12f1',{type:'force',x1:390,y1:295,x2:460,y2:295,color:BLUE,width:5,label:'鸡蛋对石头',lx:450,ly:270,tip:'受力物体是石头。'});
 put(S,seg(u,.66,.88),'s12f2',{type:'force',x1:384,y1:295,x2:314,y2:295,color:RED,width:5,label:'石头对鸡蛋',lx:320,ly:326,tip:'受力物体是鸡蛋。'});
 put(S,seg(u,.82,1),'s12eq',text(340,470,'两个力大小相等；破碎程度不同是承受能力不同','th','“受力一样大”与“效果一样”不是一回事。'))});

step(14,'回顾全部要点：力总是成对出现；作用力与反作用力大小相等、方向相反、作用在同一直线上；它们作用在两个不同物体上，同时产生、变化、消失，并且性质相同。',(S,u)=>{
 wipe(S,u);
 put(S,seg(u,0,.24),'s13c1',box(95,120,490,58,'frame','',''));
 put(S,seg(u,0,.24),'s13t1',text(340,150,'① 力是物体对物体的作用，总是成对出现','th','谈到力，必须有施力物体和受力物体。'));
 put(S,seg(u,.18,.44),'s13c2',box(95,205,490,58,'frame','',''));
 put(S,seg(u,.18,.44),'s13t2',text(340,235,'② 大小相等 · 方向相反 · 同一直线','th','这就是牛顿第三定律的表述。'));
 put(S,seg(u,.36,.64),'s13c3',box(95,290,490,58,'frame','',''));
 put(S,seg(u,.36,.64),'s13t3',text(340,320,'③ 作用在两个不同物体上，不能相互抵消','th','这也是与平衡力的根本区别。'));
 put(S,seg(u,.54,.82),'s13c4',box(95,375,490,58,'frame','',''));
 put(S,seg(u,.54,.82),'s13t4',text(340,405,'④ 同时产生、变化、消失，性质相同','th','任一时刻都成立，不限于静止或匀速。'));
 put(S,seg(u,.78,1),'s13go',text(340,488,'到下面的实验台亲手互推、做辨析挑战','ts','重点盯住每个力的受力物体。'))});
