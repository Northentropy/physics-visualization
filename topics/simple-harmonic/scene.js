/* 简谐运动 · 分步导览。核心描图步骤中，小球位置和 x-t 曲线使用同一个相位函数逐帧计算。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.lx??it.x,it.ly??it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('springH',(it,T,o,tp)=>{
 const n=6,lead=13,pts=[[it.x1,it.y],[it.x1+lead,it.y]],len=Math.max(20,it.x2-it.x1-2*lead);
for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x1+lead+len*q,it.y+Math.sin(q*n*Math.PI*2)*(it.h||13)])}
 pts.push([it.x2-lead,it.y],[it.x2,it.y]);
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color||'#64748b'}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('springV',(it,T,o,tp)=>{
 const n=6,lead=13,pts=[[it.x,it.y1],[it.x,it.y1+lead]],len=Math.max(20,it.y2-it.y1-2*lead);
 for(let i=0;i<=56;i++){const q=i/56;pts.push([it.x+Math.sin(q*n*Math.PI*2)*(it.h||13),it.y1+lead+len*q])}
 pts.push([it.x,it.y2-lead],[it.x,it.y2]);
 return `<g${o}${tp}><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${it.color||'#64748b'}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`});
registerType('formulaCard',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>${T(it.x,it.y-it.h/4+2,it.s,'th')}${it.sub?T(it.x,it.y+it.h/4-1,it.sub,'ts'):''}</g>`);
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.3" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5*px} ${by+5*py} L${bx-5*px} ${by-5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??14),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c',CYAN='#0891b2';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const lineObj=(lines,color=GRAYC,width=2.5,tip='',dash=false)=>({type:'lines',lines,color,width,tip,dash});
const wipe=(S,u,a=0,b=.22)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const personSimple=(cx,cy,fill,s=1)=>`<g><circle cx="${cx}" cy="${cy-16*s}" r="${7*s}" fill="${fill}"/><line x1="${cx}" y1="${cy-9*s}" x2="${cx}" y2="${cy+12*s}" stroke="${fill}" stroke-width="${4*s}" stroke-linecap="round"/></g>`;
registerType('personSH',(it,T,o,tp)=>`<g${o}${tp}>${personSimple(it.x,it.y,it.fill,it.s||1)}${it.label?T(it.x,it.y+28,it.label,'ts'):''}</g>`,{centered:true});

function addHOsc(S,op,p,cx,y,x,tip='弹簧振子。'){
 add(S,op,p+'rod',{type:'lines',lines:[[[74,y],[614,y]]],color:GRAYC,width:3,x:74,y:y,w:540,h:2,tip:'光滑的杆穿过小球，杆只起导向作用；理想模型中忽略摩擦。'});
 add(S,op,p+'wall',{type:'lines',lines:[[[78,y-58],[78,y+58]],[[70,y-50],[78,y-40]],[[70,y-25],[78,y-15]],[[70,y],[78,y+10]],[[70,y+25],[78,y+35]],[[70,y+50],[78,y+58]]],color:GRAYC,width:3,x:70,y:y-58,w:10,h:116,tip:'弹簧左端固定。'});
 add(S,op,p+'eq',{type:'lines',lines:[[[cx,y-70],[cx,y+56]]],color:BLUE,width:1.8,dash:true,x:cx,y:y-70,w:2,h:126,tip:'蓝色虚线穿过平衡位置 O。'});
 add(S,op,p+'spr',{type:'springH',x1:78,y,x2:x-18,h:13,tip:'弹簧一端固定，另一端接小球；质量忽略。'});
 add(S,op,p+'ball',{type:'solid',x,y,r:18,fill:AMBER,tip});
}

function addVOsc(S,op,p,x,cy,yball,tip='竖直弹簧振子。'){
 add(S,op,p+'sup',{type:'lines',lines:[[[x-55,36],[x+55,36]],[[x-42,36],[x-28,22]],[[x-14,36],[x,22]],[[x+14,36],[x+28,22]]],color:GRAYC,width:3,x:x-55,y:22,w:110,h:14,tip:'竖直弹簧振子上端固定。'});
 add(S,op,p+'eq',{type:'lines',lines:[[[x-72,cy],[x+72,cy]]],color:BLUE,width:1.8,dash:true,x:x-72,y:cy,w:144,h:2,tip:'蓝色虚线是平衡位置。'});
 add(S,op,p+'spr',{type:'springV',x,y1:36,y2:yball-18,h:13,tip:'轻质弹簧上端固定，下端接钢球；弹簧始终连接两端。'});
 add(S,op,p+'ball',{type:'solid',x,y:yball,r:18,fill:AMBER,tip});
}
function graphAxes(gx,gy,gw,gh,tip='x-t 图像坐标轴。'){
 return{ type:'lines',color:GRAYC,width:2,tip,x:gx,y:gy-gh/2,w:gw,h:gh,lines:[
  [[gx,gy],[gx+gw,gy]],[[gx+gw,gy],[gx+gw-8,gy-5]],[[gx+gw,gy],[gx+gw-8,gy+5]],
  [[gx,gy+gh/2],[gx,gy-gh/2]],[[gx,gy-gh/2],[gx-5,gy-gh/2+8]],[[gx,gy-gh/2],[gx+5,gy-gh/2+8]]
 ]};
}
function sinePoints(gx,gy,gw,amp,t0,t1,tEnd,n=90){
 const pts=[];
 for(let i=0;i<=n;i++){const tt=t0+(t1-t0)*i/n;pts.push([gx+gw*tt/tEnd,gy-amp*Math.sin(Math.PI*2*tt/tEnd)])}
 return pts;
}
function tracePoints(gx,gy,gw,amp,q,n=100){
 const pts=[];
 for(let i=0;i<=Math.max(1,Math.round(n*q));i++){const f=q*i/Math.max(1,Math.round(n*q));pts.push([gx+gw*f,gy-amp*Math.sin(Math.PI*2*f)])}
 return pts;
}

chapter('1 · 振动与弹簧振子');
step(12,'钟摆来回摆动，水中浮标上下浮动，树梢在微风中摇摆。它们的具体运动不同，共同点是什么？',(S,u)=>{
 wipe(S,u);
 const sw=Math.sin(seg(u,.08,.92)*Math.PI*2)*.65;
 const top=[190,105],len=110,a=Math.PI/2+sw,bob=[190+len*Math.cos(a),105+len*Math.sin(a)];
 const arc1=[];for(let i=0;i<=24;i++){const aa=Math.PI/2-.65+1.3*i/24;arc1.push([190+110*Math.cos(aa),105+110*Math.sin(aa)])}
 add(S,seg(u,0,.2),'pendarc1',{type:'lines',lines:[arc1],color:PURPLE,width:1.8,dash:true,x:120,y:160,w:140,h:70,tip:'紫色虚线表示钟摆往复经过的弧线。'});
 add(S,seg(u,0,.2),'pend1',{type:'lines',lines:[[[top[0]-45,top[1]],[top[0]+45,top[1]]],[[top[0],top[1]],bob]],color:GRAYC,width:3,x:145,y:105,w:90,h:112,tip:'钟摆绕固定点来回摆动。'});
 add(S,seg(u,0,.2),'pendb1',{type:'solid',x:bob[0],y:bob[1],r:15,fill:AMBER,label:'钟摆',ly:bob[1]+34,tip:'钟摆在最低位置附近往复运动。'});
 const fy=205+32*Math.sin(seg(u,.05,.95)*Math.PI*2);
 add(S,seg(u,.15,.35),'water1',{type:'lines',lines:[[[285,240],[425,240]]],color:BLUE,width:3,x:285,y:240,w:140,h:3,tip:'水面。'});
 add(S,seg(u,.15,.35),'buoy1',{type:'solid',x:355,y:fy,r:17,fill:CYAN,label:'浮标',lx:397,ly:fy+2,tip:'浮标在水中上下浮动。'});
 add(S,seg(u,.32,.5),'buoyarr1',carrow(300,172,300,224,GREEN,'上下','浮标在水面附近上下往复。',13,0));
 const bend=30*Math.sin(seg(u,.1,.9)*Math.PI*2+1);
 add(S,seg(u,.3,.5),'tree1',{type:'lines',lines:[[[540,300],[535,220],[535+bend,145]],[[535,220],[500+bend*.5,180]],[[535,220],[570+bend*.5,178]]],color:'#15803d',width:5,x:500,y:145,w:80,h:155,tip:'树梢在微风中摇摆。'});
 add(S,seg(u,.45,.62),'treelab1',text(565,326,'树梢','ts','树梢在微风中来来回回地摆动。'));
 add(S,seg(u,.42,.6),'treearr1',carrow(510,128,590,128,GREEN,'摇摆','树梢往复摇摆。',0,-14));
 add(S,seg(u,.65,1),'q1',text(340,472,'共同点：总是在某个位置附近做往复运动','th','这是机械振动的共同特征。'))});
step(12,'物体或物体的一部分在一个位置附近的往复运动，叫作机械振动，简称振动。这个“一个位置”是理解振动的钥匙。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'base2',{type:'lines',lines:[[[135,310],[545,310]]],color:GRAYC,width:3,x:135,y:310,w:410,h:2,tip:'水平参考线。'});
 const cx=340,cy=245;
 add(S,seg(u,.1,.3),'center2',{type:'lines',lines:[[[cx,155],[cx,315]]],color:BLUE,width:2,dash:true,x:cx,y:155,w:2,h:160,tip:'物体总是在这个位置附近来回运动。'});
 const q=seg(u,.12,.88),x=cx+125*Math.sin(q*Math.PI*2);
 add(S,seg(u,.08,.2),'m2',{type:'solid',x,y:cy,r:17,fill:AMBER,tip:'运动的物体。'});
 add(S,seg(u,.18,.4),'range2',{type:'lines',lines:[[[cx-125,cy+46],[cx+125,cy+46]]],color:PURPLE,width:4,x:cx-125,y:cy+46,w:250,h:4,tip:'往复运动的范围。'});
 add(S,seg(u,.3,.52),'back2',carrow(cx+65,cy+76,cx-65,cy+76,PURPLE,'往复','向左、向右交替运动。',0,24));
 add(S,seg(u,.52,.78),'def2',{type:'formulaCard',x:340,y:410,w:510,h:72,s:'机械振动：在一个位置附近的往复运动',tip:'这是教材给出的定义；“一个位置”就是后面要说的平衡位置。'});
 add(S,seg(u,.78,1),'key2',text(340,486,'先看“围绕哪里”，再看“怎样来回”','tm','找振动的中心位置，是描述振动的第一步。'))});
step(13,'研究振动，从最简单的弹簧振子开始：把小球连接在弹簧一端，弹簧另一端固定；小球套在光滑的杆上自由滑动。弹簧质量、空气阻力都忽略，这是理想化模型。',(S,u)=>{
 wipe(S,u);
 const cx=330,y=210,x=cx;
 addHOsc(S,seg(u,.05,.25),'h3',cx,y,x,'弹簧振子：小球和弹簧组成的系统。');
 add(S,seg(u,.25,.45),'fix3',text(94,105,'固定端','tm','弹簧这一端固定不动。'));
 add(S,seg(u,.32,.52),'spr3l',text(190,145,'轻弹簧','tm','弹簧质量与小球相比可以忽略。'));
 add(S,seg(u,.42,.62),'ball3l',text(330,265,'小球','tm','小球套在光滑杆上，能自由滑动。'));
 add(S,seg(u,.52,.72),'rod3l',text(520,260,'光滑的杆','tm','理想模型中忽略摩擦。'));
 add(S,seg(u,.56,.74),'preo3',text(410,145,'弹簧未形变时的位置','ts','下一步会把这个位置叫作平衡位置 O。'));
 add(S,seg(u,.68,.92),'ideal3',{type:'formulaCard',x:340,y:430,w:520,h:82,s:'弹簧振子 = 小球 + 弹簧',sub:'忽略弹簧质量、空气阻力和摩擦的理想模型',tip:'教材说明：弹簧振子是研究一般性振动的基础。'})});
step(13,'弹簧未形变时，小球所受合力为 0，这个位置叫平衡位置 O。以 O 为原点、沿振动方向建坐标轴，规定水平向右为正：小球在 O 右侧 x 为正，在 O 左侧 x 为负。',(S,u)=>{
 wipe(S,u);
 const cx=330,y=225;
 const f=seg(u,.5,.75),xx=cx+85*Math.sin(f*Math.PI*2);
 addHOsc(S,seg(u,.04,.18),'h4',cx,y,xx,'小球先静止在平衡位置 O；随后画出它在不同位置时的坐标符号。');
 add(S,seg(u,.15,.32),'o4',{type:'solid',x:cx,y,r:5,fill:BLUE,label:'O',lx:cx+20,ly:y+36,tip:'平衡位置是坐标原点。'});
 add(S,seg(u,.28,.46),'axis4',{type:'lines',lines:[[[155,y+70],[535,y+70]],[[535,y+70],[525,y+65]],[[535,y+70],[525,y+75]]],color:GRAYC,width:2.5,x:155,y:y+70,w:380,h:5,tip:'沿振动方向建立坐标轴。'});
 add(S,seg(u,.38,.52),'plus4',text(505,y+92,'+x 向右','tm','规定水平向右为正方向。'));
 add(S,seg(u,.62,.82),'pos4',text(210,420,'O 左侧：x 为负','tm','位置坐标反映相对平衡位置的位移。'));
 add(S,seg(u,.72,.92),'neg4',text(470,455,'O 右侧：x 为正','tm','符号只表示在平衡位置哪一侧。'));
 add(S,seg(u,.84,1),'key4',{type:'formulaCard',x:340,y:520,w:520,h:58,s:'位置坐标 x = 相对平衡位置的位移',tip:'教材说明：小球的位置—时间图像就是小球的位移—时间图像。'})});
step(13,'把小球拉向右方再放开，它就在平衡位置附近运动起来：从最右出发，穿过 O 到最左，再返回。注意小球始终沿直线往复，并不是沿着曲线跑。',(S,u)=>{
 wipe(S,u);
 const cx=330,y=225,A=92,q=seg(u,.08,.88),x=cx+A*Math.cos(q*Math.PI*2);
 addHOsc(S,seg(u,.04,.15),'h5',cx,y,x,'被释放后的弹簧振子。');
 add(S,seg(u,.12,.28),'rmark5',{type:'lines',lines:[[[cx+A,y-55],[cx+A,y+55]],[[cx-A,y-55],[cx-A,y+55]]],color:PURPLE,width:2,dash:true,x:cx-A,y:y-55,w:2*A,h:110,tip:'两条紫色虚线标出左右最远位置。'});
 add(S,seg(u,.22,.42),'labr5',text(cx+A,y-73,'最右','ts','向右最大位移处。'));
 add(S,seg(u,.22,.42),'labl5',text(cx-A,y-73,'最左','ts','向左最大位移处。'));
 add(S,seg(u,.32,.58),'pass5',carrow(cx+70,y+58,cx-70,y+58,GREEN,'穿过 O','从右侧释放后，第一次经过平衡位置时向左运动。',0,23));
 add(S,seg(u,.62,.9),'nottraj5',{type:'formulaCard',x:340,y:430,w:520,h:76,s:'小球的真实轨迹：一条直线上的往复',sub:'后面的 x-t 曲线是记录图像，不是运动轨迹',tip:'这是本节最容易混淆的地方。'})});
step(13,'要得到位移与时间的关系，关键是记录相等时间间隔的位置。教材给出频闪照相、相机连拍、摄像后逐帧观察等方法：频闪仪每隔 0.05 s 闪光一次，数码相机通常可每隔 0.04 s 拍一帧；也可用位移传感器直接记录。',(S,u)=>{
 wipe(S,u);
 const cx=300,y=180;
 addHOsc(S,seg(u,.03,.15),'h6',cx,y,cx,'被拍摄的弹簧振子。');
 add(S,seg(u,.18,.32),'film6',{type:'box',x:58,y:318,w:116,h:192,c:'frame',tip:'灰色框表示匀速运动的底片。教材中拍摄时底片从下向上匀速运动。'});
 add(S,seg(u,.22,.36),'filmc6',{type:'lines',lines:[[[116,330],[116,498]]],color:BLUE,width:1.6,dash:true,x:116,y:330,w:2,h:168,tip:'底片上小球平衡位置对应的竖直基准线。'});
 const xs=[0,.7,1,.7,0,-.7,-1,-.7];
 xs.forEach((fx,i)=>{
  const show=seg(u,.2+i*.055,.34+i*.055),yy=488-i*21;
  add(S,show,'ghost6'+i,{type:'solid',x:116+fx*34,y:yy,r:8,fill:i%2?CYAN:PURPLE,tip:'底片上留下的小球像。相邻两个像的时间间隔相等，所以竖直间距相等。'});
 });
 add(S,seg(u,.42,.62),'upfilm6',carrow(190,482,190,350,GREEN,'底片匀速向上','底片匀速运动，相等时间就在底片上走出相等距离。',12,0));
 add(S,seg(u,.62,.8),'flash6',{type:'formulaCard',x:455,y:382,w:310,h:66,s:'频闪照相：0.05 s',sub:'每隔 0.05 s 记录一个位置',tip:'取自教材对图 2.1-2 的说明。'});
 add(S,seg(u,.72,.9),'cam6',{type:'formulaCard',x:455,y:466,w:310,h:66,s:'连拍常为 0.04 s · 也可用位移传感器',sub:'摄像后逐帧观察也可以',tip:'取自教材“做一做”；位移传感器是现代实验中常用的直接记录方式。'});
 add(S,seg(u,.84,1),'key6',text(455,535,'相等时间间隔 → 时间轴才能均匀展开','tm','这是把运动过程转换成图像的关键。'))});
chapter('2 · x-t 图像怎样生成');
step(13,'教材“做一做”用竖直弹簧振子拍照片：钢球原来静止的位置就是平衡位置。为了描图更直观，下面取向上为正，从钢球经过平衡位置并开始向上运动时计时。',(S,u)=>{
 wipe(S,u);
 const x=190,cy=292,yb=cy;
 addVOsc(S,seg(u,.04,.2),'v7',x,cy,yb,'竖直弹簧振子：钢球和轻质弹簧组成的振动系统。');
 add(S,seg(u,.2,.38),'eqlab7',text(190,338,'平衡位置 O','tm','钢球原来静止时的位置。'));
 add(S,seg(u,.34,.5),'up7',carrow(254,cy+58,254,cy-58,GREEN,'+x 向上','这里规定向上为正方向。',14,0));
 add(S,seg(u,.48,.66),'start7',{type:'solid',x,y:cy,r:6,fill:GREEN,label:'计时起点',lx:x-88,ly:cy+28,tip:'从经过平衡位置并开始向上运动时开始计时。'});
 add(S,seg(u,.58,.8),'why7',{type:'formulaCard',x:480,y:198,w:300,h:82,s:'为什么换竖直装置？',sub:'教材“做一做”用它拍连拍照片',tip:'竖直弹簧振子容易用相机连拍记录；其平衡位置已经把重力影响考虑在内。'});
 add(S,seg(u,.74,1),'key7',text(480,330,'初始条件：t=0 时 x=0，随后 x 为正','tm','教材在判断正弦函数时特别提醒这一点。'))});
step(13,'现在把时间轴均匀展开：横轴表示时间 t，纵轴表示位移 x。小球向上，描图点也向上；小球向下，描图点也向下。小球在什么位置，曲线上就描出同一位移对应的纵坐标。',(S,u)=>{
 wipe(S,u);
 const x=185,cy=292,A=72,q=seg(u,.08,.88),th=Math.PI*2*q,yb=cy-A*Math.sin(th);
 addVOsc(S,seg(u,.02,.1),'v8',x,cy,yb,'振子运动与右侧描图严格同步。');
 const gx=350,gy=cy,gw=285;
 add(S,seg(u,.02,.1),'ax8',graphAxes(gx,gy,gw,210,'横轴是时间 t，纵轴是位移 x。'));
 add(S,seg(u,.1,.18),'xlab8',text(gx+gw-10,gy+28,'t','tm','横轴：时间 t。'));
 add(S,seg(u,.1,.18),'ylab8',text(gx-20,gy-103,'x','tm','纵轴：位移 x。'));
 const pts=tracePoints(gx,gy,gw,A,q);
 if(q>.005)add(S,seg(u,.08,.12),'curve8',{type:'lines',lines:[pts],color:BLUE,width:4,x:gx,y:gy-A,w:gw,h:2*A,tip:'蓝色曲线是已经描出的位移—时间图像。'});
 const penx=gx+gw*q,peny=gy-A*Math.sin(th);
 add(S,seg(u,.08,.14),'proj8',{type:'lines',lines:[[[x+18,yb],[penx,peny]]],color:ORANGE,width:1.8,dash:true,x:Math.min(x+18,penx),y:peny,w:Math.abs(penx-x-18),h:2,tip:'橙色虚线强调：同一时刻，小球位移和描图点纵坐标相同。'});
 add(S,seg(u,.08,.14),'pen8',{type:'solid',x:penx,y:peny,r:6,fill:GREEN,tip:'绿色点是当前时刻正在描出的点。'});
 const shownX8=Math.abs(Math.sin(th))<1e-12?0:Math.sin(th)*10;
 add(S,seg(u,.16,.28),'read8',text(480,105,`同一相位：x = ${xf(shownX8)} cm`,'tm','若振幅按 10 cm 计，这里显示的位移与描图点纵坐标一致。'));
 add(S,seg(u,.3,.48),'equal8',{type:'formulaCard',x:505,y:470,w:280,h:64,s:'振子与图像逐帧同步',sub:'同一个 sin 相位同时决定两者',tip:'这是本页最核心的对应关系。'})});
step(13,'完整曲线看似正弦，还需要验证：在这个计时起点下，可测振幅和周期写出 x=A sin(2πt/T) 后逐点比较，也可把测量值输入计算机作图。仔细分析会发现，弹簧振子的 x-t 图像确是正弦曲线；这样的振动叫简谐运动。',(S,u)=>{
 wipe(S,u);
 const x=180,cy=285,A=64,q=seg(u,.05,.9),yb=cy-A*Math.sin(Math.PI*2*q);
 addVOsc(S,seg(u,.02,.1),'v10',x,cy,yb,'图 2.1-1 中的小球运动就是简谐运动；这里用竖直振子演示同一规律。');
 const gx=335,gy=cy,gw=290;
 add(S,seg(u,.05,.12),'ax10',graphAxes(gx,gy,gw,200,'简谐运动的 x-t 图像。'));
 const pts=tracePoints(gx,gy,gw,A,q);
 if(q>.005)add(S,seg(u,.05,.1),'c10',{type:'lines',lines:[pts],color:BLUE,width:4,x:gx,y:gy-A,w:gw,h:2*A,tip:'正弦曲线。'});
 const penx=gx+gw*q,peny=gy-A*Math.sin(Math.PI*2*q);
 add(S,seg(u,.05,.1),'p10',{type:'solid',x:penx,y:peny,r:6,fill:GREEN,tip:'当前描图点。'});
 add(S,seg(u,.32,.58),'def10',{type:'formulaCard',x:340,y:448,w:575,h:82,s:'简谐运动：x-t 图像是一条正弦曲线的振动',sub:'simple harmonic motion · 最基本的振动',tip:'教材定义。'});
 add(S,seg(u,.72,1),'key10',text(340,520,'判断依据看“位移—时间关系”，不是看外形像不像波浪','tm','振动图像正弦，才叫简谐运动。'))});

chapter('3 · 读懂振动图像');
step(13,'教材练习给出某质点的简谐运动图像：纵轴单位是 cm，最大位移是 10 cm，曲线每 4 s 重复一次。读图时先读振幅和周期，再看某一时刻的位置与运动方向。',(S,u)=>{
 wipe(S,u);
 const gx=110,gy=278,gw=450,A=95;
 add(S,seg(u,.02,.12),'ax11',graphAxes(gx,gy,gw,240,'教材练习图 2.1-6 的示意重绘。'));
 const pts=[];for(let i=0;i<=160;i++){const tt=4*i/160;pts.push([gx+gw*tt/4,gy-A*Math.sin(Math.PI*tt/2)])}
 add(S,seg(u,.08,.18),'c11',{type:'lines',lines:[pts],color:BLUE,width:4,x:gx,y:gy-A,w:gw,h:2*A,tip:'振幅 10 cm、周期 4 s 的正弦曲线。'});
 add(S,seg(u,.18,.32),'yplus11',text(gx-28,gy-A,'10','ts','纵坐标 +10 cm。'));
 add(S,seg(u,.18,.32),'yminus11',text(gx-32,gy+A,'−10','ts','纵坐标 −10 cm。'));
 add(S,seg(u,.18,.32),'zero11',text(gx-25,gy,'0','ts','平衡位置。'));
 [0,1,2,3,4].forEach(tt=>add(S,seg(u,.2,.34),'tick11'+tt,{type:'lines',lines:[[[gx+gw*tt/4,gy-4],[gx+gw*tt/4,gy+4]]],color:GRAYC,width:1.8,x:gx+gw*tt/4,y:gy-4,w:1,h:8,tip:`t=${tt} s 刻度。`}));
 add(S,seg(u,.26,.4),'t211',text(gx+gw/2,gy+28,'2','ts','2 s 刻度。'));
 add(S,seg(u,.26,.4),'t411',text(gx+gw-5,gy+28,'4','ts','4 s 刻度。'));
 add(S,seg(u,.4,.58),'amp11',{type:'lines',lines:[[[gx+gw*.25+18,gy],[gx+gw*.25+18,gy-A]]],color:PURPLE,width:3,x:gx+gw*.25+18,y:gy-A,w:2,h:A,tip:'最大距离 10 cm。'});
 add(S,seg(u,.48,.64),'ampl11',text(gx+gw*.25+58,gy-A/2,'10 cm','tm','离开平衡位置的最大距离。'));
 add(S,seg(u,.62,.84),'per11',{type:'lines',lines:[[[gx,gy+112],[gx+gw,gy+112]]],color:GREEN,width:3,x:gx,y:gy+112,w:gw,h:2,tip:'从 0 到 4 s 完成一次全振动。'});
 add(S,seg(u,.7,.88),'perl11',text(gx+gw/2,gy+137,'周期 4 s','tm','曲线每隔 4 s 重复。'))});
step(13,'在 1.5 s 和 2.5 s 时，读图位移大小都约为 7 cm；按正弦函数计算都约为 7.07 cm，符号分别为正、负。1.5 s 时质点正在向平衡位置运动，2.5 s 时正在继续向负方向运动。位移正负只说明在平衡位置哪一侧，运动方向要看下一时刻位置怎样变。',(S,u)=>{
 wipe(S,u);
 const gx=105,gy=268,gw=440,A=92;
 add(S,seg(u,.02,.1),'ax12',graphAxes(gx,gy,gw,230,'教材练习图 2.1-6。'));
 const pts=[];for(let i=0;i<=160;i++){const tt=4*i/160;pts.push([gx+gw*tt/4,gy-A*Math.sin(Math.PI*tt/2)])}
 add(S,seg(u,.04,.1),'c12',{type:'lines',lines:[pts],color:BLUE,width:4,x:gx,y:gy-A,w:gw,h:2*A,tip:'x-t 图像。'});
 [1.5,2.5].forEach((tt,i)=>{
  const px=gx+gw*tt/4,py=gy-A*Math.sin(Math.PI*tt/2);
  add(S,seg(u,.14+i*.12,.32+i*.12),'pt12'+i,{type:'solid',x:px,y:py,r:8,fill:i?PURPLE:ORANGE,label:`${tt} s`,lx:px+32,ly:py+(i?-24:24),tip:i?'2.5 s 时读图约 −7 cm，按正弦函数计算约 −7.07 cm。':'1.5 s 时读图约 +7 cm，按正弦函数计算约 +7.07 cm。'});
  add(S,seg(u,.2+i*.12,.38+i*.12),'grid12'+i,{type:'lines',lines:[[[px,gy],[px,py]],[[gx,py],[px,py]]],color:i?PURPLE:ORANGE,width:1.6,dash:true,x:Math.min(gx,px),y:Math.min(gy,py),w:Math.abs(px-gx),h:Math.abs(py-gy),tip:'用横坐标读时刻，用纵坐标读位移。'});
 });
 add(S,seg(u,.42,.62),'dir121',carrow(gx+gw*1.5/4+8,gy-65,gx+gw*1.82/4+8,gy-20,ORANGE,'向 O','1.5 s 后曲线向 0 靠近。',8,4));
 add(S,seg(u,.58,.78),'dir122',carrow(gx+gw*2.5/4+8,gy+65,gx+gw*2.82/4+8,gy+88,PURPLE,'向负向','2.5 s 后曲线继续向下。',8,-8));
 add(S,seg(u,.76,1),'key12',{type:'formulaCard',x:340,y:490,w:545,h:64,s:'位移方向 ≠ 瞬时速度方向',sub:'看下一时刻 x 怎样变，或看曲线切线倾斜方向',tip:'教材练习要求比较位移方向与瞬时速度方向。'})});
step(13,'继续完成教材练习：第 2 s 末 x=0；前 2 s 内质点从 O 到正最大处再回到 O，路程是 10+10=20 cm。位移方向与速度方向在 0～1 s、2～3 s 内相同，在 1～2 s、3～4 s 内相反。',(S,u)=>{
 wipe(S,u);
 const gx=100,gy=260,gw=425,A=88;
 add(S,seg(u,.02,.1),'ax13',graphAxes(gx,gy,gw,220,'教材练习图 2.1-6。'));
 const pts=[];for(let i=0;i<=160;i++){const tt=4*i/160;pts.push([gx+gw*tt/4,gy-A*Math.sin(Math.PI*tt/2)])}
 add(S,seg(u,.04,.1),'c13',{type:'lines',lines:[pts],color:BLUE,width:4,x:gx,y:gy-A,w:gw,h:2*A,tip:'x-t 图像。'});
 add(S,seg(u,.15,.28),'p2s13',{type:'solid',x:gx+gw/2,y:gy,r:8,fill:RED,label:'第 2 s 末',ly:gy+32,tip:'第 2 s 末曲线过 0，位移为 0。'});
 add(S,seg(u,.28,.44),'seg1301',{type:'lines',lines:[[[gx,gy-127],[gx+gw*.25,gy-127]]],color:GREEN,width:4,x:gx,y:gy-127,w:gw*.25,h:2,tip:'0～1 s：位移为正，速度向正方向，二者相同。'});
 add(S,seg(u,.36,.52),'seg1312',{type:'lines',lines:[[[gx+gw*.25,gy-127],[gx+gw*.5,gy-127]]],color:RED,width:4,x:gx+gw*.25,y:gy-127,w:gw*.25,h:2,tip:'1～2 s：位移为正，速度向负方向，二者相反。'});
 add(S,seg(u,.44,.6),'seg1323',{type:'lines',lines:[[[gx+gw*.5,gy-127],[gx+gw*.75,gy-127]]],color:GREEN,width:4,x:gx+gw*.5,y:gy-127,w:gw*.25,h:2,tip:'2～3 s：位移为负，速度向负方向，二者相同。'});
 add(S,seg(u,.52,.68),'seg1334',{type:'lines',lines:[[[gx+gw*.75,gy-127],[gx+gw,gy-127]]],color:RED,width:4,x:gx+gw*.75,y:gy-127,w:gw*.25,h:2,tip:'3～4 s：位移为负，速度向正方向，二者相反。'});
 add(S,seg(u,.3,.7),'segticks13',{type:'lines',lines:[0,1,2,3,4].map(tt=>[[gx+gw*tt/4,gy-134],[gx+gw*tt/4,gy-120]]),color:GRAYC,width:1.6,x:gx,y:gy-134,w:gw,h:14,tip:'五个端点刻度依次对应 0、1、2、3、4 s。'});
 add(S,seg(u,.62,.82),'ans13',{type:'formulaCard',x:535,y:426,w:235,h:64,s:'x(2 s)=0 · 路程=20 cm',sub:'最大距离 10 cm · 周期 4 s',tip:'数值与教材练习图一致。'});
 add(S,seg(u,.76,1),'legend13',text(340,495,'绿色段：位移与速度同向 · 红色段：位移与速度反向','tm','按一个周期 0～4 s 标注。'))});

chapter('4 · 回顾');
step(12,'回顾：振动是在一个位置附近往复运动；弹簧振子是理想模型；平衡位置是振子能保持静止的位置，对弹簧振子就是振动方向上回复力为 0 的位置；x-t 图像把相等时间间隔的位置按时间展开；x-t 图像为正弦曲线的振动叫简谐运动。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'k1',text(340,105,'① 机械振动：在一个位置附近往复运动','th','先找平衡位置。'));
 add(S,seg(u,.16,.42),'k2',text(340,190,'② 弹簧振子：理想化模型','th','忽略弹簧质量、摩擦和空气阻力。'));
 add(S,seg(u,.34,.6),'k3',text(340,275,'③ x-t 图像：横轴时间，纵轴相对平衡位置的位移','th','图像不是小球的空间轨迹。'));
 add(S,seg(u,.52,.78),'k4',text(340,360,'④ x-t 图像是正弦曲线 → 简谐运动','th','简谐运动是最基本的振动。'));
 add(S,seg(u,.72,1),'k5',text(340,458,'到下面的实验台亲手调一调，观察振子和曲线同步变化','tm','重点看振幅、质量、劲度系数对振动快慢的影响。'))});
