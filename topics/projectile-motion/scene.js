/* 抛体运动 · 分步导览。状态随时间逐帧重建，位置直接写成进度 u 的函数。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('carrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-12*ux,by=it.y2-12*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="3.5" stroke-linecap="round"/><path d="M${it.x2} ${it.y2} L${bx+5.5*px} ${by+5.5*py} L${bx-5.5*px} ${by-5.5*py} Z" fill="${it.color}"/>${it.label?T(it.x2+(it.lx??16),it.y2+(it.ly??0),it.label,'tm'):''}</g>`});
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" style="font-size:${it.size||42}px;font-weight:700" fill="var(--text)">${it.s}</text>${it.sub?T(it.x,it.y+(it.size||42)*0.9,it.sub,'ts'):''}</g>`,{centered:true});
registerType('drone',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-30}" y="${it.y-10}" width="60" height="20" rx="10" fill="${it.fill}"/><line x1="${it.x-44}" y1="${it.y}" x2="${it.x-30}" y2="${it.y}" stroke="${it.fill}" stroke-width="4"/><line x1="${it.x+30}" y1="${it.y}" x2="${it.x+44}" y2="${it.y}" stroke="${it.fill}" stroke-width="4"/><circle cx="${it.x-48}" cy="${it.y}" r="8" fill="none" stroke="${it.fill}" stroke-width="2"/><circle cx="${it.x+48}" cy="${it.y}" r="8" fill="none" stroke="${it.fill}" stroke-width="2"/>${it.label?T(it.x,it.y+(it.ly??30),it.label,'ts'):''}</g>`,{centered:true});
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',ORANGE='#ea580c';
const carrow=(x1,y1,x2,y2,color,label,tip,lx,ly)=>({type:'carrow',x1,y1,x2,y2,color,label,tip,lx,ly});
const lineObj=(lines,color,width,x,y,w,h,tip,dash=true)=>({type:'lines',lines,color,width,x,y,w,h,tip,dash});
const wipe=(S,u)=>Object.keys(S).forEach(id=>del(S,seg(u,0,.16),id));
const para=(x0,y0,xr,yr,n=40)=>{const p=[];for(let i=0;i<=n;i++){const f=i/n;p.push([x0+xr*f,y0+yr*f*f])}return p};
const ppos=(x0,y0,xr,yr,f)=>[x0+xr*f,y0+yr*f*f];
const ground=(y,x1=45,x2=640)=>[[[x1,y],[x2,y]]];
const axisXY=(ox,oy,x2,y2)=>[[[ox,oy],[x2,oy]],[[ox,oy],[ox,y2]]];

chapter('1 · 抛体运动与分解思路');
step(12,'以一定速度把物体抛出，若空气阻力可以忽略，物体只受重力，这种运动叫作抛体运动；初速度沿水平方向时，叫作平抛运动。先看小球从水平桌边飞出后的运动。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'table',{type:'box',x:42,y:128,w:82,h:20,c:'gray',l1:'',tip:'水平桌面。小球从桌边水平飞出。'});
 add(S,seg(u,0,.18),'leg',{type:'lines',lines:[[[62,148],[62,455]],[[104,148],[104,455]]],color:GRAYC,width:3,x:62,y:148,w:42,h:307,tip:'桌腿和地面只作场景参照。'});
 add(S,seg(u,0,.18),'gnd',{type:'lines',lines:ground(455,35,650),color:GRAYC,width:2.5,x:35,y:455,w:615,h:2,tip:'水平地面。'});
 const f=seg(u,.16,.9),[bx,by]=ppos(124,118,390,327,f);
 add(S,1,'traj',{type:'lines',lines:[para(124,118,390,327,36)],color:'#94a3b8',width:1.7,dash:true,x:124,y:118,w:390,h:305,tip:'小球相对地面的轨迹。'});
 add(S,seg(u,.05,.2),'ball',{type:'solid',x:bx,y:by,r:10,fill:ORANGE,tip:'小球抛出后只受重力（忽略空气阻力）。'});
 if(f<0.08)add(S,seg(u,.12,.35),'v0a',carrow(134,118,230,118,BLUE,'v₀','蓝色箭头表示水平初速度，从小球中心出发。',12,-8));
 const gl=Math.min(64,Math.max(0,440-by));
 if(f>0.12&&gl>12)add(S,1,'vga',carrow(bx,by,bx,by+gl,RED,'mg','红色箭头表示重力，从小球中心出发。',18,2));
 add(S,seg(u,.45,.78),'def1',text(345,490,'抛体运动：只受重力 · 平抛运动：初速度水平','th','两个定义的关键条件分别是“只受重力”和“初速度水平”。'));
});
step(12,'平抛运动是曲线运动，速度和位移的方向都在变。由于重力只在竖直方向，研究时可以尝试把它分解为水平方向和竖直方向两个较简单的分运动。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'path2',{type:'lines',lines:[para(130,105,360,280,36)],color:'#94a3b8',width:2,dash:true,x:130,y:105,w:360,h:280,tip:'平抛运动的轨迹是一条曲线。'});
 const f=.58,[bx,by]=ppos(130,105,360,280,f);
 add(S,seg(u,.1,.3),'ball2',{type:'solid',x:bx,y:by,r:10,fill:ORANGE,tip:'小球在某一时刻的位置。'});
 add(S,seg(u,.2,.45),'projx',{type:'lines',lines:[[[bx,by],[bx,105]],[[130,105],[bx,105]]],color:BLUE,width:2,x:130,y:105,w:bx-130,h:by-105,tip:'把位置投影到水平方向，得到水平分运动。'});
 add(S,seg(u,.35,.6),'projy',{type:'lines',lines:[[[bx,by],[130,by]],[[130,105],[130,by]]],color:GREEN,width:2,x:130,y:105,w:bx-130,h:by-105,tip:'把位置投影到竖直方向，得到竖直分运动。'});
 add(S,seg(u,.45,.7),'xl2',text(410,128,'水平方向','tm','沿初速度方向。'));
 add(S,seg(u,.55,.8),'yl2',text(95,240,'竖直方向','tm','沿重力方向。'));
 add(S,seg(u,.65,1),'idea2',text(340,462,'复杂曲线 → 两个方向上的直线分运动','th','这是研究平抛运动的基本思路，还不是结论。'));
});
chapter('2 · 实验探究分运动特点');
step(13,'教材给出两种可选实验方案。先看参考案例的步骤1：小锤击打弹性金属片，A 球水平抛出，B 球同时自由下落。改变高度和击打力度重复实验，都观察到两球同时落地——这为“平抛竖直分运动与自由落体相同”提供了实验证据。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'g3',{type:'lines',lines:ground(430,55,630),color:GRAYC,width:2.5,x:55,y:430,w:575,h:2,tip:'地面。'});
 add(S,seg(u,0,.18),'dev3',{type:'box',x:95,y:100,w:150,h:22,c:'gray',l1:'弹性金属片',tip:'教材图 5.3-2 的装置示意。两球从同一高度同时开始运动。'});
 const f=seg(u,.18,.88),ya=132+288*f*f,yb=ya,xa=170+270*f,xb=220;
 if(f>0){
  add(S,1,'atr3',{type:'lines',lines:[para(170,132,270,288,30)],color:'#94a3b8',width:1.5,dash:true,x:170,y:132,w:270,h:288,tip:'A 球的轨迹。'});
  add(S,1,'btr3',{type:'lines',lines:[[[220,132],[220,420]]],color:'#94a3b8',width:1.5,dash:true,x:220,y:132,w:1,h:288,tip:'B 球自由下落的轨迹。'});
 }
 add(S,seg(u,.08,.22),'ba3',{type:'solid',x:xa,y:ya,r:10,fill:ORANGE,inlabel:'A',tip:'A 球沿水平方向抛出，做平抛运动。'});
 add(S,seg(u,.08,.22),'bb3',{type:'solid',x:xb,y:yb,r:10,fill:BLUE,inlabel:'B',tip:'B 球同时被释放，做自由落体运动。'});
 if(f>.98)add(S,1,'hit3',text(330,382,'同时落地','th','听声音或观察落点，可比较落地先后。'));
 add(S,seg(u,.55,.85),'note3',text(340,482,'实验观察：同时落地；改变高度和力度，现象不变','th','这里呈现的是实验事实，不用平抛公式倒推结论。'));
});
step(13,'方案一则直接记录位置：闪光灯每隔相同时间记录一次小球位置。这里按教材照片特征重绘示意点，并加入小幅测量弥散。把各位置投影到两个方向测量，水平间距近似相等；竖直方向连续相等时间内的位移之比约为 1∶3∶5。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'frame4',{type:'box',x:85,y:70,w:510,h:360,c:'frame',tip:'频闪照片示意图：每个点代表相等时间间隔记录到的位置。真实课堂中应使用实测照片数据。'});
 add(S,seg(u,.08,.25),'axis4',{type:'lines',lines:axisXY(130,105,570,105).concat([[[130,105],[130,395]]]),color:GRAYC,width:1.6,x:130,y:105,w:440,h:290,tip:'以第一次闪光位置为测量原点，x 轴水平，y 轴竖直向下。'});
 add(S,seg(u,.1,.25),'ax4x',text(574,96,'x','ts','水平方向。'));
 add(S,seg(u,.1,.25),'ax4y',text(112,392,'y','ts','竖直向下。'));
 const jit=[[0,0],[1.3,.4],[-1,-.6],[.8,.8],[-.8,-.5],[.8,.6]],pts=[];
 for(let n=0;n<=5;n++)pts.push([140+76*n+jit[n][0],112+8*n*n+jit[n][1]]);
 add(S,seg(u,.15,.35),'curve4',{type:'lines',lines:[pts],color:'#94a3b8',width:1.6,dash:true,x:140,y:112,w:382,h:202,tip:'把频闪位置平滑连接，得到轨迹。'});
 pts.forEach((p,i)=>add(S,seg(u,.18+i*.06,.32+i*.06),'p4'+i,{type:'solid',x:p[0],y:p[1],r:7,fill:AMBER,tip:i===0?'第 1 次闪光位置；示意图把它作为抛出瞬间和测量原点。':'频闪照片记录的位置；相邻点的时间间隔相同。'}));
 add(S,seg(u,.24,.42),'flash4',text(218,88,'第 1 次闪光（抛出瞬间）','ts','第一个点对应第一次闪光；本示意把它取在抛出瞬间。'));
 for(let i=0;i<3;i++){const xa=pts[i][0],xb=pts[i+1][0];add(S,seg(u,.48,.68),'hm4'+i,{type:'lines',lines:[[[xa,338],[xb,338]],[[xa,332],[xa,344]],[[xb,332],[xb,344]]],color:BLUE,width:1.8,x:xa,y:332,w:xb-xa,h:12,tip:'水平方向的相邻间距，由示意测量点直接量出。'})}
 add(S,seg(u,.56,.78),'hm4l',text(292,364,'水平间距近似相等','tm','由图上位置直接量得，并带有小幅测量弥散。'));
 const y40=pts[0][1],y41=pts[1][1],y42=pts[2][1],y43=pts[3][1];
 add(S,seg(u,.66,.82),'vm4a',{type:'lines',lines:[[[548,y40],[548,y41]],[[543,y40],[553,y40]],[[543,y41],[553,y41]]],color:GREEN,width:2.4,x:543,y:y40,w:10,h:y41-y40,tip:'第一段：0 到 T 的竖直位移。'});
 add(S,seg(u,.7,.86),'vm4b',{type:'lines',lines:[[[565,y41],[565,y42]],[[560,y41],[570,y41]],[[560,y42],[570,y42]]],color:GREEN,width:2.4,x:560,y:y41,w:10,h:y42-y41,tip:'第二段：T 到 2T 的竖直位移。'});
 add(S,seg(u,.74,.9),'vm4c',{type:'lines',lines:[[[582,y42],[582,y43]],[[577,y42],[587,y42]],[[577,y43],[587,y43]]],color:GREEN,width:2.4,x:577,y:y42,w:10,h:y43-y42,tip:'第三段：2T 到 3T 的竖直位移。'});
 add(S,seg(u,.68,.9),'vm4n1',text(522,(y40+y41)/2+4,'Δy₁','ts','第一段竖直位移。'));
 add(S,seg(u,.72,.9),'vm4n2',text(522,(y41+y42)/2+4,'Δy₂','ts','第二段竖直位移。'));
 add(S,seg(u,.76,.9),'vm4n3',text(522,(y42+y43)/2+4,'Δy₃','ts','第三段竖直位移。'));
 add(S,seg(u,.78,.94),'vm4l',text(510,402,'Δy₁∶Δy₂∶Δy₃ ≈ 1∶3∶5','tm','三段用分隔刻度标出；比值由带弥散的示意数据近似得到。'));
 add(S,seg(u,.82,1),'sum4',text(340,466,'从图上测量看：水平像匀速，竖直像自由落体','th','结论应来自真实测量数据；这里只用示意点呈现读数方法。'));
});
step(12,'回到参考案例的步骤2：竖直分运动已由前面的实验独立确认后，可以反过来利用它标出相等的时间间隔。在轨迹上找出 T、2T、3T 时刻的位置，再测量对应的水平位移，发现相等时间内水平位移相等。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'g5',{type:'lines',lines:ground(430,55,630),color:GRAYC,width:2,x:55,y:430,w:575,h:2,tip:'地面。'});
 const pts=para(130,105,390,285,42);
 add(S,seg(u,.05,.22),'traj5',{type:'lines',lines:[pts],color:'#94a3b8',width:2,x:130,y:105,w:390,h:285,tip:'实验描出的平抛轨迹。'});
 add(S,seg(u,.1,.24),'o5',{type:'solid',x:130,y:105,r:5,fill:GRAYC,tip:'抛出点，对应计时起点 t=0。'});
 add(S,seg(u,.14,.28),'ol5',text(130,82,'O · t=0','ts','抛出点是计时起点。'));
 const marks=[.2,.4,.6].map((f,i)=>{const[x,y]=ppos(130,105,390,285,f);return{x,y,t:['T','2T','3T'][i]}});
 marks.forEach((m,i)=>{
  add(S,seg(u,.18+i*.1,.34+i*.1),'m5'+i,{type:'solid',x:m.x,y:m.y,r:7,fill:ORANGE,tip:'利用竖直分运动确定的相等时间位置。'});
  add(S,seg(u,.22+i*.1,.38+i*.1),'ml5'+i,text(m.x,m.y-22,m.t,'ts','相等时间间隔的位置标记。'));
  add(S,seg(u,.36+i*.08,.52+i*.08),'vp5'+i,{type:'lines',lines:[[[m.x,m.y],[m.x,415]]],color:BLUE,width:1.2,dash:true,x:m.x,y:m.y,w:1,h:415-m.y,tip:'把时刻标记投影到水平方向，比较相同时间内的水平位移。'});
 });
 add(S,seg(u,.42,.62),'h5a',carrow(208,415,286,415,BLUE,'','T 到 2T 的水平位移。'));
 add(S,seg(u,.52,.72),'h5b',carrow(286,415,364,415,BLUE,'','2T 到 3T 的水平位移。'));
 add(S,seg(u,.65,.9),'eq5',text(340,454,'Δx₁ ≈ Δx₂ → 水平分运动是匀速直线运动','th','竖直结论来自前面的独立实验，这里只用它计时。'));
});
chapter('3 · 平抛运动的规律');
step(12,'理论分析同样从受力开始：水平方向不受力，加速度为 0，所以 vx 保持 v₀；竖直方向只受重力，加速度为 g，而竖直初速度为 0，所以 vy = gt。',(S,u)=>{
 wipe(S,u);
 const f=.56,[bx,by]=ppos(120,105,330,250,f);
 add(S,seg(u,0,.2),'traj6',{type:'lines',lines:[para(120,105,330,250,36)],color:'#94a3b8',width:1.8,dash:true,x:120,y:105,w:330,h:250,tip:'平抛运动轨迹。'});
 add(S,seg(u,.05,.22),'ball6',{type:'solid',x:bx,y:by,r:10,fill:ORANGE,tip:'运动中的小球。所有速度箭头都从小球中心出发。'});
 add(S,seg(u,.12,.3),'mg6',carrow(bx-6,by,bx-6,by+72,RED,'mg','重力竖直向下；为避免与速度箭头完全重合，红色箭杆在小球内略偏左，方向不变。',-34,0));
 add(S,seg(u,.28,.48),'vx6',carrow(bx,by,bx+88,by,BLUE,'vx=v₀','水平分速度保持不变，从小球中心出发。',8,-10));
 add(S,seg(u,.45,.68),'vy6',carrow(bx,by,bx,by+76,GREEN,'vy=gt','竖直分速度随时间增大，从小球中心出发。',18,0));
 add(S,seg(u,.68,.9),'v6',carrow(bx,by,bx+88,by+76,PURPLE,'v','实际速度是两个分速度的矢量和。',12,8));
 add(S,seg(u,.82,1),'eq6',text(360,475,'x 方向：ax=0，vx=v₀ · y 方向：ay=g，vy=gt','th','以初速度方向为 x 轴、竖直向下为 y 轴。'));
});
step(13,'教材例题：物体以 10 m/s 从 10 m 高处水平抛出。落地时 vx 仍为 10 m/s；由 vy² = 2gh 得 vy ≈ 14.1 m/s，所以 tanθ = vy/vx ≈ 1.41，θ = 55°。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'g7',{type:'lines',lines:ground(249,45,322),color:GRAYC,width:2.5,x:45,y:249,w:277,h:2,tip:'地面。'});
 add(S,seg(u,.05,.2),'tr7',{type:'lines',lines:[para(70,80,226,160,32)],color:'#94a3b8',width:1.8,dash:true,x:70,y:80,w:226,h:160,tip:'高 10 m、初速度 10 m/s 的平抛示意；水平与竖直按同一比例绘制。'});
 add(S,seg(u,.15,.35),'land7',{type:'solid',x:296,y:240,r:9,fill:ORANGE,tip:'落地点。小球按质点处理。'});
 add(S,seg(u,.18,.4),'h7',{type:'lines',lines:[[[56,80],[56,249]],[[50,80],[62,80]],[[50,249],[62,249]]],color:GRAYC,width:1.7,x:50,y:80,w:12,h:169,tip:'下落高度 h = 10 m。'});
 add(S,seg(u,.24,.45),'h7l',text(34,164,'h=10 m','ts','教材例题 1 的数值。'));
 add(S,seg(u,.3,.52),'vecbox',{type:'box',x:342,y:86,w:275,h:310,c:'frame',tip:'落地时的速度分解图。'});
 add(S,seg(u,.35,.55),'vec0',{type:'solid',x:405,y:180,r:5,fill:GRAYC,tip:'速度矢量图的起点，对应落地时的物体。'});
 add(S,seg(u,.42,.62),'vvx',carrow(405,180,505,180,BLUE,'vx=10','水平分速度保持 10 m/s。',6,-10));
 add(S,seg(u,.55,.75),'vvy',carrow(405,180,405,321,GREEN,'vy≈14.1','竖直分速度约 14.1 m/s。',36,-24));
 add(S,seg(u,.72,.9),'vv',carrow(405,180,505,321,PURPLE,'v','落地时速度沿对角线。',10,4));
 add(S,seg(u,.78,.95),'ang7',{type:'lines',lines:[[[505,180],[505,321]],[[405,321],[505,321]]],color:'#94a3b8',width:1.5,x:405,y:180,w:100,h:141,tip:'速度分矢量构成直角三角形。'});
 const arc7=[];for(let i=0;i<=10;i++){const a=i/10*55*Math.PI/180;arc7.push([405+44*Math.cos(a),180+44*Math.sin(a)])}
 add(S,seg(u,.82,.96),'theta7',{type:'lines',lines:[arc7],color:AMBER,width:2,x:405,y:180,w:44,h:36,tip:'θ 是落地速度方向与水平地面的夹角。'});
 add(S,seg(u,.86,1),'theta7l',text(462,216,'θ','tm','θ 是落地速度方向与水平方向的夹角。'));
 add(S,seg(u,.86,1),'calc7',text(340,475,'tanθ=14.1/10≈1.41 → θ=55°','th','落地速度方向与水平地面的夹角。'));
});
step(12,'位移也分方向写。水平分运动是匀速直线运动，所以 x = v₀t；竖直分运动是从静止开始、加速度为 g 的匀加速运动，所以 y = ½gt²。两个式子一起确定任意时刻的位置。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'ax8',{type:'lines',lines:axisXY(105,90,600,90).concat([[[105,90],[105,430]]]),color:GRAYC,width:1.7,x:105,y:90,w:495,h:340,tip:'以抛出点为原点，x 轴沿初速度方向，y 轴竖直向下。'});
 add(S,seg(u,.05,.2),'ax8x',text(606,108,'x','ts','水平方向。'));
 add(S,seg(u,.05,.2),'ax8y',text(88,428,'y','ts','竖直向下。'));
 const f=seg(u,.1,.78),[bx,by]=ppos(105,90,360,270,Math.max(f,.001));
 add(S,seg(u,.08,.25),'tr8',{type:'lines',lines:[para(105,90,360,270,38)],color:'#94a3b8',width:1.8,dash:true,x:105,y:90,w:360,h:270,tip:'平抛运动轨迹。'});
 add(S,seg(u,.08,.25),'ball8',{type:'solid',x:bx,y:by,r:9,fill:ORANGE,tip:'时刻 t 的位置，用坐标 x、y 描述。'});
 add(S,seg(u,.32,.55),'dx8',{type:'lines',lines:[[[105,404],[bx,404]],[[105,398],[105,410]],[[bx,398],[bx,410]]],color:BLUE,width:2,x:105,y:398,w:bx-105,h:12,tip:'水平分位移 x。'});
 add(S,seg(u,.42,.65),'dy8',{type:'lines',lines:[[[82,90],[82,by]],[[76,90],[88,90]],[[76,by],[88,by]]],color:GREEN,width:2,x:76,y:90,w:12,h:by-90,tip:'竖直分位移 y。'});
 add(S,seg(u,.55,.78),'drop8',{type:'lines',lines:[[[bx,by],[bx,404]],[[105,by],[bx,by]]],color:'#94a3b8',width:1.4,x:105,y:by,w:bx-105,h:404-by,tip:'坐标投影线。'});
 add(S,seg(u,.68,.94),'eq8',text(370,475,'x = v₀t · y = ½gt²','th','t 相同，两个分运动同时发生。'));
});
step(12,'消去时间 t：由 x = v₀t 得 t = x/v₀，代入 y = ½gt²，得到 y = gx²/(2v₀²)。g 和 v₀ 都是常量，所以它具有 y = ax² 的形式——平抛运动的轨迹是一条抛物线。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'panel9',{type:'box',x:55,y:92,w:285,h:300,c:'frame',tip:'轨迹方程的推导。'});
 add(S,seg(u,.08,.3),'e9a',text(198,152,'x = v₀t  →  t = x/v₀','th','由水平分位移解出时间。'));
 add(S,seg(u,.28,.5),'e9b',text(198,225,'y = ½gt²','th','竖直分位移。'));
 add(S,seg(u,.48,.72),'e9c',text(198,300,'y = gx²/(2v₀²)','th','消去 t 得到轨迹方程。'));
 add(S,seg(u,.62,.85),'e9d',text(198,360,'y = ax² 的形式','tm','g、v₀ 固定时，系数是常量。'));
 add(S,seg(u,.25,.45),'ax9',{type:'lines',lines:axisXY(405,120,630,120).concat([[[405,120],[405,420]]]),color:GRAYC,width:1.6,x:405,y:120,w:225,h:300,tip:'轨迹坐标系。'});
 add(S,seg(u,.45,.8),'parab9',{type:'lines',lines:[para(405,120,190,260,38)],color:ORANGE,width:3,x:405,y:120,w:190,h:260,tip:'轨迹是一条抛物线。'});
 add(S,seg(u,.78,1),'pb9',text(518,468,'平抛运动的轨迹：抛物线','th','“抛物线”这个名称就来自抛体运动。'));
});
step(13,'教材例题：无人机以 2 m/s 水平飞行，在 20 m 高处释放小球。竖直方向 h = ½gt²，下落时间 t = 2 s；水平方向 l = v₀t，落地点与释放点的水平距离 l = 4 m。',(S,u)=>{
 wipe(S,u);
 const x0=120,y0=118,gy=406;
 add(S,seg(u,0,.18),'g10',{type:'lines',lines:ground(gy,45,330),color:GRAYC,width:2.5,x:45,y:gy,w:285,h:2,tip:'地面。'});
 const ff=seg(u,.15,.88),xx=x0+56*ff,yy=y0+280*ff*ff;
 add(S,seg(u,.05,.2),'dr10',{type:'drone',x:xx,y:y0-24,fill:GRAYC,label:'无人机',ly:-24,tip:'无人机释放小球后继续以同一水平速度飞行，因此小球始终大致在无人机正下方。'});
 add(S,seg(u,.1,.25),'ball10',{type:'solid',x:xx,y:yy,r:8,fill:ORANGE,tip:'小球离开无人机后做平抛运动。'});
 add(S,seg(u,.18,.35),'tr10',{type:'lines',lines:[para(x0,y0,56,280,24)],color:'#94a3b8',width:1.7,dash:true,x:x0,y:y0,w:56,h:280,tip:'轨迹按同一比例绘制：水平 4 m，竖直 20 m，所以看起来较窄。'});
 add(S,seg(u,.28,.48),'h10',{type:'lines',lines:[[[92,y0],[92,gy]],[[86,y0],[98,y0]],[[86,gy],[98,gy]]],color:GRAYC,width:1.6,x:86,y:y0,w:12,h:gy-y0,tip:'高度 h = 20 m。'});
 add(S,seg(u,.34,.52),'h10l',text(70,260,'h=20 m','ts','教材例题 2。'));
 add(S,seg(u,.5,.68),'l10',{type:'lines',lines:[[[x0,gy+18],[x0+56,gy+18]],[[x0,gy+12],[x0,gy+24]],[[x0+56,gy+12],[x0+56,gy+24]]],color:BLUE,width:1.8,x:x0,y:gy+12,w:56,h:12,tip:'水平距离 l = 4 m。'});
 add(S,seg(u,.55,.72),'l10l',text(x0+28,gy+38,'l=4 m','ts','释放点正下方到落地点的水平距离。'));
 add(S,seg(u,.62,.85),'c10a',text(475,175,'h=½gt² → t=√(2h/g)=2 s','th','竖直方向求时间。'));
 add(S,seg(u,.76,1),'c10b',text(475,250,'l=v₀t=2×2 m=4 m','th','水平方向求距离。'));
 add(S,seg(u,.85,1),'c10c',text(475,335,'下落时间只由高度决定','tm','在空气阻力忽略、同一 g 下，与水平初速度无关。'));
});
chapter('4 · 斜抛与回顾');
step(12,'如果初速度不沿水平方向，而是斜向上或斜向下，就叫斜抛。受力情况与平抛相同：水平方向加速度为 0，竖直方向加速度为 g；不同的是，竖直方向的初速度不再是 0。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'g11',{type:'lines',lines:ground(430,45,640),color:GRAYC,width:2.5,x:45,y:430,w:595,h:2,tip:'地面。'});
 const pts=[];for(let i=0;i<=44;i++){const f=i/44;pts.push([120+390*f,420-920*f+920*f*f])}
 const f=seg(u,.12,.88),x=120+390*f,y=420-920*f+920*f*f;
 add(S,seg(u,.05,.25),'arc11',{type:'lines',lines:[pts],color:'#94a3b8',width:1.9,dash:true,x:120,y:190,w:390,h:230,tip:'斜抛运动轨迹示意。'});
 add(S,seg(u,.08,.25),'ball11',{type:'solid',x,y,r:10,fill:ORANGE,tip:'斜抛物体也只受重力。'});
 add(S,seg(u,.18,.4),'v011',carrow(120,420,159,328,PURPLE,'v₀','初速度斜向上，从抛出点出发；方向与轨迹初切线一致。',12,0));
 add(S,seg(u,.34,.55),'v0x11',carrow(120,420,159,420,BLUE,'v₀cosθ','水平初速度分量。',10,-14));
 add(S,seg(u,.46,.67),'v0y11',carrow(120,420,120,328,GREEN,'v₀sinθ','竖直初速度分量。',-46,0));
 const thArc=[];for(let i=0;i<=10;i++){const a=-i/10*67*Math.PI/180;thArc.push([120+42*Math.cos(a),420+42*Math.sin(a)])}
 add(S,seg(u,.58,.78),'th11',{type:'lines',lines:[thArc],color:GRAYC,width:1.8,x:120,y:385,w:44,h:35,tip:'θ 是初速度与水平方向的夹角。'});
 add(S,seg(u,.62,.8),'th11l',text(166,391,'θ','ts','θ 是初速度与水平方向的夹角。'));
 add(S,seg(u,.72,1),'eq11',text(365,475,'v₀x=v₀cosθ · v₀y=v₀sinθ；加速度水平为 0、竖直向下为 g','th','处理方法与平抛相同，只是初速度分量不同。'));
});
step(14,'回顾：实验先独立发现平抛竖直分运动与自由落体相同，再由频闪位置数据看出水平分运动匀速；理论上由受力求得 vx=v₀、vy=gt，位移 x=v₀t、y=½gt²，轨迹是抛物线。下面到实验台亲手调一调。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.25),'k1',text(340,105,'① 实验：竖直分运动与自由落体相同','th','来自对比实验和位置数据，不用公式循环论证。'));
 add(S,seg(u,.16,.4),'k2',text(340,185,'② 水平分运动：相等时间内水平位移相等','th','即水平方向做匀速直线运动。'));
 add(S,seg(u,.32,.56),'k3',text(340,265,'③ 速度：vx=v₀，vy=gt','th','实际速度是两个分速度的矢量和。'));
 add(S,seg(u,.48,.72),'k4',text(340,345,'④ 位移：x=v₀t，y=½gt²；轨迹是抛物线','th','消去 t 可得 y=gx²/(2v₀²)。'));
 add(S,seg(u,.64,.86),'k5',text(340,425,'⑤ 斜抛：初速度有竖直分量，受力规律不变','tm','v₀x=v₀cosθ，v₀y=v₀sinθ。'));
 add(S,seg(u,.78,1),'k6',text(340,495,'到实验台调节初速度、高度和抛射角，观察轨迹、落点和速度分量','ts','模拟器按规律直接计算，用来应用规律、建立直觉。'));
});
