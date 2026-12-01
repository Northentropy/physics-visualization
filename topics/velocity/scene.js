/* 速度 · 分步导览。每一步开头清空上一场景，再按本步进度重建。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('vec',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
 const bx=it.x2-ux*12,by=it.y2-uy*12;
 const p1=[it.x2,it.y2],p2=[bx+px*5.5,by+py*5.5],p3=[bx-px*5.5,by-py*5.5];
 return`<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||4}" stroke-linecap="round"/><path d="M${p1}L${p2}L${p3}Z" fill="${it.color}"/>${it.label?T(it.lx||((it.x1+it.x2)/2),it.ly||((it.y1+it.y2)/2-18),it.label,'tm'):''}</g>`;
});
registerType('car',(it,T,o,tp)=>{
 const d=it.dir===-1?-1:1;
 return`<g${o}${tp}><g transform="translate(${it.x} ${it.y}) scale(${d} 1)"><path d="M-31 4 L-25 -11 L-6 -17 L19 -14 L30 -2 L29 10 L-28 10 Z" fill="${it.fill||'#0284c7'}" stroke="rgba(0,0,0,.18)" stroke-width="1"/><path d="M-15 -12 L-5 -15 L8 -13 L15 -4 L-18 -4 Z" fill="rgba(255,255,255,.42)"/><circle cx="-17" cy="11" r="6" fill="#334155"/><circle cx="17" cy="11" r="6" fill="#334155"/><circle cx="-17" cy="11" r="2.5" fill="#cbd5e1"/><circle cx="17" cy="11" r="2.5" fill="#cbd5e1"/></g>${it.label?T(it.x,it.y+34,it.label,'ts'):''}</g>`;
},{centered:true});
registerType('gauge',(it,T,o,tp)=>{
 const a=(-210+240*(it.frac??.5))*Math.PI/180,r=it.r||42,cx=it.x,cy=it.y;
 const nx=cx+Math.cos(a)*(r-11),ny=cy+Math.sin(a)*(r-11);
 let ticks='';
 for(let k=0;k<=4;k++){const aa=(-210+240*k/4)*Math.PI/180;ticks+=`<line x1="${cx+Math.cos(aa)*(r-5)}" y1="${cy+Math.sin(aa)*(r-5)}" x2="${cx+Math.cos(aa)*(r+1)}" y2="${cy+Math.sin(aa)*(r+1)}" stroke="currentColor" stroke-width="1.4" opacity=".55"/>`}
 return`<g${o}${tp} style="color:var(--text2)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-emph)" stroke-width="2"/>${ticks}<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${it.color||'#dc2626'}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="${it.color||'#dc2626'}"/>${T(cx,cy+r*.62,it.label||'','tiny')}${it.caption?T(cx,cy+r+18,it.caption,'ts'):''}</g>`;
},{centered:true});
registerType('pathline',(it,T,o,tp)=>`<path d="${it.d}" fill="none" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}${o}${tp}/>`);

const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',LIGHT='#94a3b8';
const wipe=(S,u)=>delList(S,u,Object.keys(S),0,.16);
const line=(pts,color,width=2.5,dash=false,tip)=>({type:'lines',lines:pts,color,width,dash,tip});
const vec=(x1,y1,x2,y2,color,tip,label,lx,ly,width=4)=>({type:'vec',x1,y1,x2,y2,color,tip,label,lx,ly,width});
const car=(x,y,fill,tip,label,dir=1)=>({type:'car',x,y,fill,tip,label,dir});
const easy=f=>f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
const fastSlow=f=>f<.5?.64*(f/.5):.64+.36*((f-.5)/.5);
const slowFast=f=>f*f*(3-2*f)*.35+.65*f*f*f;
const outBack=f=>f<.5?2*f:2-2*f;

function drawRoad(S,u,p,y,mx0,mx1,tickEvery=10,tipText='直线路面。它只是运动情景的示意，长度不按真实比例。'){
 const span=mx1-mx0,segs=[[[mx0,y],[mx1,y]]];
 for(let k=0;k<=span/tickEvery;k++){const x=mx0+k*tickEvery;segs.push([[x,y-6],[x,y+6]])}
 add(S,seg(u,0,.18),p+'axis',line(segs,GRAYC,2.6,false,tipText));
}
function flag(S,u,id,x,y,color,label,tip){
 add(S,seg(u,.05,.25),id,line([[[x,y],[x,y-44]],[[x,y-44],[x+22,y-36]],[[x,y-28],[x+22,y-36]]],color,2.4,false,tip));
 if(label)add(S,seg(u,.1,.3),id+'t',text(x,y+22,label,'ts',tip));
}
function cardText(S,u,id,x,y,w,line1,line2,tip){
 add(S,seg(u,.25,.55),id,box(x,y,w,48,'frame','',tip));
 add(S,seg(u,.3,.6),id+'a',text(x+w/2,y+18,line1,'tm',tip));
 if(line2)add(S,seg(u,.34,.64),id+'b',text(x+w/2,y+36,line2,'ts',tip));
}

chapter('1 · 速度是什么');
step(11,'汽车先快后慢地沿直线行驶：同样是运动，光说“走了很远”还不够。要准确描述运动，既要说出位置变化有多快，也要说出它朝哪个方向。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s1title',text(340,42,'位置变化有快慢，也有方向','th','本节课的核心：用位移和时间描述运动快慢，并同时说明方向。'));
 drawRoad(S,u,'s1r',340,90,610,65);
 const f=seg(u,.12,.88),pf=fastSlow(f),cx=105+480*pf;
 for(let k=0;k<=4;k++){const q=fastSlow(k/4),x=105+480*q;add(S,seg(u,.2+k*.05,.35+k*.05),'s1mark'+k,line([[[x,318],[x,326]]],k%2?BLUE:AMBER,3,false,'这些短竖线标记相同时间间隔时汽车所在的位置。间距不等，说明快慢在变。'))}
 add(S,seg(u,.05,.2),'s1car',car(cx,323,AMBER,'小汽车沿直线运动。前半程较快，后半程较慢。','汽车'));
 add(S,seg(u,.18,.4),'s1time',line([[[130,154],[550,154]]],GRAYC,2.2,false,'时间轴。相邻刻度之间的时间相同。'))
 for(let k=0;k<=4;k++){const x=130+k*105;add(S,seg(u,.2+k*.03,.32+k*.03),'s1tk'+k,line([[[x,146],[x,162]]],GRAYC,2.4,false,'相同的时间间隔。'));add(S,seg(u,.22+k*.03,.34+k*.03),'s1tl'+k,text(x,132,'t'+k,'ts','这些时刻之间的时间间隔相同。'))}
 add(S,seg(u,.24,.42),'s1timelab',text(340,184,'时间轴：每格时间相同','tm','把运动过程分成相同的时间间隔来比较。'))
 add(S,seg(u,.35,.75),'s1v',vec(cx-15,268,Math.min(620,cx+105),268,BLUE,'箭头表示汽车位置变化的方向。','运动方向',cx+40,246));
 add(S,seg(u,.55,.9),'s1note',text(340,410,'相同时间间隔里，位置变化有多有少','tm','前半段间距较大，后半段间距较小。'));
 add(S,seg(u,.72,1),'s1q',text(340,465,'怎样把“有多快”和“往哪边”同时说清？','th','这正是速度要完成的任务。'));
});
step(12,'物理学用位移与发生这段位移所用时间之比表示物体运动的快慢，这就是速度：v 等于 Δx 除以 Δt。在国际单位制中，速度的单位是米每秒。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s2title',text(340,40,'速度：位移与时间的比值','th','速度描述位置变化的快慢。'));
 const mx=x=>130+6*x,y=318;
 drawRoad(S,u,'s2r',y,mx(0),mx(60),60);
 flag(S,u,'s2f0',mx(0),y,GREEN,'起点 x₀','汽车从起点出发。');
 flag(S,u,'s2f1',mx(60),y,RED,'终点 x','经过 6 s 后到达终点。');
 const f=easy(seg(u,.18,.78)),xx=mx(0)+30+(mx(60)-mx(0)-60)*f;
 add(S,seg(u,.1,.25),'s2car',car(xx,y-17,BLUE,'汽车沿直线向右运动。这里动画时间作了压缩。',''));
 add(S,seg(u,.25,.55),'s2dx',vec(mx(0),242,mx(60),242,BLUE,'蓝色箭头表示位移 Δx：从初位置指向末位置。','Δx = +60 m',340,218));
 add(S,seg(u,.45,.7),'s2time',box(78,382,150,48,'frame','Δt = 6 s','这段时间为 6 秒。'));
 add(S,seg(u,.5,.76),'s2disp',box(246,382,170,48,'frame','Δx = +60 m','正号表示位移方向与规定的正方向相同。'));
 add(S,seg(u,.62,1),'s2form',text(340,475,'v = Δx / Δt = (+60 m) / (6 s) = +10 m/s','th','速度等于位移除以发生这段位移所用的时间。'));
 add(S,seg(u,.72,1),'s2unit',text(340,510,'读作“米每秒”，符号 m/s','ts','也可写成 m·s⁻¹。'));
});
step(12,'速度是矢量，既有大小，又有方向。速度的方向与这段时间内位移的方向相同；规定向右为正后，向右为正速度，向左就用负号表示，大小和方向要同时说清。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s3title',text(340,38,'速度的方向 = 位移的方向','th','直线运动中，可以用正负号表示方向。'));
 add(S,seg(u,.05,.25),'s3axis',vec(90,82,600,82,GRAYC,'先规定向右为正方向。正负号只有相对于这个规定才有意义。','规定向右为正',520,58,2.5));
 add(S,seg(u,.1,.28),'s3lane1',line([[[100,190],[600,190]]],GRAYC,2.4,false,'上面的车道。'));
 const f1=easy(seg(u,.15,.72));
 add(S,seg(u,.1,.28),'s3car1',car(230+250*f1,173,GREEN,'这辆汽车的位移向右，所以速度方向向右。','向右运动'));
 add(S,seg(u,.28,.55),'s3v1',vec(230,125,480,125,GREEN,'位移向右，速度也向右。','v = +8 m/s',355,101));
 add(S,seg(u,.3,.5),'s3lane2',line([[[100,372],[600,372]]],GRAYC,2.4,false,'下面的车道。'));
 const f2=easy(seg(u,.34,.9));
 add(S,seg(u,.3,.5),'s3car2',car(470-270*f2,355,AMBER,'这辆汽车的位移向左，所以速度方向向左。','向左运动',-1));
 add(S,seg(u,.52,.82),'s3v2',vec(470,307,200,307,RED,'位移向左，速度也向左。','v = −8 m/s',335,283));
 add(S,seg(u,.78,1),'s3sum',text(340,470,'“−”不表示变小，只表示与规定正方向相反','th','速率才只比较大小；速度还必须说明方向。'));
});

chapter('2 · 平均与瞬时');
step(12,'物体在一段时间内的快慢通常会变化。用整段位移除以整段时间得到的，是这段时间内的平均速度，它只反映平均快慢程度和方向，不代表每个时刻都相同。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s4title',text(340,38,'平均速度：一段时间里的平均快慢','th','平均速度仍然是矢量。'));
 const mx=x=>110+8*x,y=330;
 drawRoad(S,u,'s4r',y,mx(0),mx(60),60);
 const f=seg(u,.1,.82),pf=fastSlow(f),xx=mx(60*pf);
 for(let k=0;k<=4;k++){const q=fastSlow(k/4),x=mx(60*q);add(S,seg(u,.2+k*.04,.32+k*.04),'s4mk'+k,line([[[x,y-25],[x,y-15]]],AMBER,3,false,'相同时间间隔的位置标记。间距变化说明汽车并不是匀速运动。'))}
 add(S,seg(u,.06,.2),'s4car',car(xx,y-17,AMBER,'汽车先快后慢，动画只作示意。','先快后慢'));
 add(S,seg(u,.28,.55),'s4win',line([[[mx(0),230],[mx(60),230]],[[mx(0),222],[mx(0),238]],[[mx(60),222],[mx(60),238]]],PURPLE,3,false,'紫色括号表示选取的整段时间。'));
 add(S,seg(u,.34,.6),'s4wint',text(350,207,'整段时间 Δt = 8 s','tm','平均速度总是相对于一段时间而言的。'));
 add(S,seg(u,.42,.68),'s4dx',vec(mx(0),265,mx(60),265,BLUE,'整段位移是 +60 m。','Δx = +60 m',350,246));
 add(S,seg(u,.68,1),'s4form',text(340,430,'平均速度 v̄ = Δx / Δt = +60 m / 8 s = +7.5 m/s','th','v̄ 上面的横线表示“平均”。'));
 add(S,seg(u,.82,1),'s4warn',text(340,475,'它不等于每一瞬间的真实快慢','tm','快慢变化时，平均速度只是整段的平均效果。'));
});
step(13,'特别注意：平均速度是位移除以时间，不是路程除以时间。汽车向前开 50 m 又退回起点，路程是 100 m，但整段位移为 0，所以平均速度也是 0。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s5title',text(340,38,'易错点：位移 ≠ 路程','th','位移只看始末位置，路程看实际走过的路线长度。'));
 const x0=150,x1=500,y=330;
 drawRoad(S,u,'s5r',y,110,570,115);
 flag(S,u,'s5home',x0,y,GREEN,'起点也是终点','汽车最后回到出发点。');
 const f=seg(u,.1,.82),q=outBack(f),xx=x0+(x1-x0)*q;
 add(S,seg(u,.06,.18),'s5car',car(xx,y-17,AMBER,'汽车先向右行驶，再掉头向左回到起点。',''));
 add(S,seg(u,.18,.45),'s5out',vec(x0,220,x1,220,BLUE,'第一段位移向右，大小为 50 m。','向右 50 m',325,197));
 add(S,seg(u,.48,.75),'s5back',vec(x1,260,x0,260,RED,'第二段位移向左，大小也是 50 m。','向左 50 m',325,237));
 cardText(S,u,'s5path',72,405,150,'路程 = 100 m','没有方向','路程是实际走过路线的总长度。');
 cardText(S,u,'s5disp',266,405,150,'位移 Δx = 0','始末位置相同','位移从初位置指向末位置；回到起点时位移为零。');
 cardText(S,u,'s5avg',460,405,150,'平均速度 = 0','不是 100 m / Δt','平均速度用位移除以时间，不用路程除以时间。');
});
step(11,'平均速度只能概括一段时间。若汽车先慢后快，整段平均既不能代表刚开始那一刻，也不能代表后来那一刻。怎样描述物体在某一时刻运动的快慢和方向呢？',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s6title',text(340,40,'某一时刻的速度，怎样描述？','th','从“一段时间”走向“一个时刻”。'));
 const mx=x=>100+8*x,y=320;
 drawRoad(S,u,'s6r',y,mx(0),mx(60),60);
 const f=seg(u,.12,.86),pf=slowFast(f),xx=mx(60*pf);
 for(let k=0;k<=5;k++){const q=slowFast(k/5),x=mx(60*q);add(S,seg(u,.18+k*.035,.3+k*.035),'s6mk'+k,line([[[x,y-25],[x,y-15]]],BLUE,3,false,'相同时间间隔的位置标记。间距越来越大，说明汽车在加速。'))}
 add(S,seg(u,.08,.22),'s6car',car(xx,y-17,GREEN,'汽车先慢后快。','加速'));
 const tx=mx(38);
 add(S,seg(u,.35,.58),'s6moment',line([[[tx,205],[tx,355]]],RED,2.2,true,'红色竖线标出我们关心的某一时刻。'));
 add(S,seg(u,.42,.65),'s6mt',text(tx,185,'这一时刻 t','tm','我们要问的是这个瞬间，而不是一整段。'));
 add(S,seg(u,.56,.85),'s6q',text(340,425,'这一瞬间到底有多快？朝哪边？','th','平均速度只能粗略代表，不能精确回答。'));
 add(S,seg(u,.74,1),'s6hint',text(340,472,'办法：把包含这个时刻的时间间隔取得越来越小','tm','这正是下一幕的思想。'));
});
step(13,'教材的思想是：取包含该时刻的一小段时间，用这段时间的平均速度来代表该时刻的速度。Δt 越小，运动快慢差异越小；当 Δt 非常非常小时，就把它叫作瞬时速度。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s7title',text(340,38,'时间窗口越缩越小，平均速度越来越接近瞬时速度','th','这里用 x = 2t² 的理想运动作数值例子，单位分别是 m 和 s。'));
 add(S,seg(u,.05,.2),'s7model',text(340,72,'数值关系（x 用 m、t 用 s）：x = 2t²，观察 t = 3 s','ts','数值只服务于这个例子，不是所有运动的普遍公式。'));
 const t0x=210,scale=52,y0=238;
 add(S,seg(u,.08,.24),'s7axis',line([[[120,302],[610,302]]],GRAYC,2.4,false,'时间轴。向右表示时间增大。'));
 add(S,seg(u,.12,.3),'s7t0',line([[[t0x,180],[t0x,318]]],RED,2.2,true,'红色竖线表示 t = 3 s 这一时刻。'));
 add(S,seg(u,.14,.3),'s7t0t',text(t0x,160,'t = 3 s','tm','要测量这一时刻的瞬时速度。'));
 const bars=[[4,196,BLUE,'Δt = 4 s，v̄ = 20 m/s'],[1,234,PURPLE,'Δt = 1 s，v̄ = 14 m/s'],[.2,272,GREEN,'Δt = 0.2 s，v̄ = 12.4 m/s']];
 bars.forEach((b,i)=>{const[dt,yy,c,lab]=b,x1=t0x+dt*scale;
  add(S,seg(u,.22+i*.13,.4+i*.13),'s7bar'+i,line([[[t0x,yy],[x1,yy]],[[t0x,yy-7],[t0x,yy+7]],[[x1,yy-7],[x1,yy+7]]],c,3.2,false,'彩色括号是包含该时刻右侧的一段时间窗口。窗口越短，算出的平均速度越接近瞬时速度。'));
  add(S,seg(u,.25+i*.13,.46+i*.13),'s7lab'+i,text(x1+105,yy,lab,'ts','由 x = 2t² 精确计算：从 3 s 到 3+Δt s 的平均速度为 12 + 2Δt m/s。','start'))});
 add(S,seg(u,.66,.9),'s7lim',text(340,390,'Δt → 非常非常小  ⇒  v̄ → 12 m/s','th','对这个例子，t = 3 s 时的瞬时速度是 12 m/s。'));
 add(S,seg(u,.78,1),'s7def',text(340,448,'瞬时速度：Δt 非常非常小时，Δx / Δt 所表示的速度','th','这就是教材引出瞬时速度的极限思想。'));
 add(S,seg(u,.86,1),'s7note',text(340,492,'它不是“时间真的变成 0”，而是小到差异可以忽略','ts','若直接除以 0 是没有意义的。'));
});
step(11,'有一种特殊情况：匀速直线运动是瞬时速度保持不变的运动。这时任意一段时间算出的平均速度都相同，平均速度与瞬时速度相等，方向也保持不变。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s8title',text(340,40,'匀速直线运动：每个时刻都一样快','th','匀速直线运动中，瞬时速度保持不变。'));
 const mx=x=>105+7.4*x,y=320;
 drawRoad(S,u,'s8r',y,mx(0),mx(60),74);
 const f=seg(u,.1,.84),xx=mx(60*f);
 for(let k=0;k<=4;k++){const x=mx(15*k);add(S,seg(u,.18+k*.05,.3+k*.05),'s8mk'+k,line([[[x,y-25],[x,y-15]]],GREEN,3,false,'相同时间间隔的位置标记。间距相等，说明速度保持不变。'))}
 add(S,seg(u,.08,.2),'s8car',car(xx,y-17,GREEN,'汽车做匀速直线运动。','匀速'));
 add(S,seg(u,.32,.58),'s8v',vec(xx-10,255,Math.min(620,xx+100),255,GREEN,'速度方向向右，大小不变。','v = +10 m/s',xx+52,232));
 add(S,seg(u,.52,.82),'s8g1',{type:'gauge',x:210,y:430,r:46,frac:.48,label:'10 m/s',caption:'开始附近',color:GREEN,tip:'速度计只显示大小；这里用它表示瞬时速度的大小。'});
 add(S,seg(u,.62,.9),'s8g2',{type:'gauge',x:470,y:430,r:46,frac:.48,label:'10 m/s',caption:'后来附近',color:GREEN,tip:'两个时刻的瞬时速度相同。'});
 add(S,seg(u,.78,1),'s8eq',text(340,505,'平均速度 = 瞬时速度','th','这只在瞬时速度保持不变的匀速直线运动中成立。'));
});
step(12,'瞬时速度的大小通常叫作速率。速率只有大小，没有方向；汽车速度计不能显示车辆运动方向，它的示数实际是汽车的速率。生活中的“速度”有时指速率，要看上下文。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s9title',text(340,38,'速率：瞬时速度的大小','th','速率是标量，只有大小，没有方向。'));
 add(S,seg(u,.05,.2),'s9axis',vec(90,84,600,84,GRAYC,'仍然规定向右为正方向。','向右为正',520,60,2.5));
 drawRoad(S,u,'s9r',305,100,600,125);
 const f=easy(seg(u,.12,.78)),xx=450-250*f;
 add(S,seg(u,.08,.2),'s9car',car(xx,288,AMBER,'汽车向左行驶。','汽车',-1));
 add(S,seg(u,.3,.6),'s9vel',vec(xx+5,238,xx-105,238,RED,'瞬时速度的方向就是物体此时的运动方向，向左。','v = −12 m/s',xx-52,214));
 add(S,seg(u,.42,.7),'s9gauge',{type:'gauge',x:570,y:410,r:55,frac:.58,label:'12 m/s',caption:'速度计示数',color:AMBER,tip:'汽车速度计不显示方向，只显示速率。'});
 add(S,seg(u,.62,.9),'s9box1',box(80,382,205,58,'frame','瞬时速度 −12 m/s','有大小，也有方向。'));
 add(S,seg(u,.72,1),'s9box2',box(305,382,180,58,'frame','速率 12 m/s','只有大小，没有方向。'));
 add(S,seg(u,.86,1),'s9sum',text(340,490,'速率 = 瞬时速度的大小，方向信息被去掉','th','例如 −12 m/s 的速率是 12 m/s。'));
});

chapter('3 · 怎样测量与表示');
step(13,'用纸带可以测量速度：先测出两点间的位移 Δx 和所用时间 Δt，得到平均速度。把包含某点的间隔取得小一些，算出的平均速度就更接近该点的瞬时速度；但间隔过小，测量误差会增大。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s10title',text(340,38,'纸带：用一小段平均速度估计瞬时速度','th','纸带上的点同时记录位置信息和时间信息。'));
 add(S,seg(u,.08,.25),'s10tape',box(75,205,530,86,'gray','','纸带示意。点之间的距离反映纸带运动的位移。'));
 const pts={D:145,E:300,F:410,G:550},py=248;
 Object.entries(pts).forEach(([lab,x],i)=>{
  add(S,seg(u,.16+i*.06,.3+i*.06),'s10p'+lab,{type:'solid',x,y:py,r:6,fill:i===1?RED:BLUE,tip:'纸带上的计数点。E 是我们要估计瞬时速度的位置。'});
  add(S,seg(u,.2+i*.06,.34+i*.06),'s10l'+lab,text(x,py+25,lab,'tm','计数点标记。'));
 });
 add(S,seg(u,.38,.58),'s10big',line([[[pts.D,178],[pts.G,178]],[[pts.D,170],[pts.D,186]],[[pts.G,170],[pts.G,186]]],PURPLE,3,false,'较大的时间间隔：D 到 G。'));
 add(S,seg(u,.42,.62),'s10bigt',text(430,156,'D 到 G：间隔较大，估计较粗','tm','用这段平均速度粗略代表 E 点附近的速度。'));
 add(S,seg(u,.58,.78),'s10small',line([[[pts.D,126],[pts.F,126]],[[pts.D,118],[pts.D,134]],[[pts.F,118],[pts.F,134]]],GREEN,3,false,'更小、仍包含 E 的时间间隔：D 到 F。'));
 add(S,seg(u,.62,.82),'s10smallt',text(275,104,'D 到 F：间隔更小，更接近 E 点瞬时速度','tm','两点离 E 越近，通常估计越精确。'));
 add(S,seg(u,.72,.92),'s10formula',text(340,350,'v̄ = Δx / Δt','th','先算一小段的平均速度。'));
 cardText(S,u,'s10c1',105,405,190,'间隔小一些','更接近瞬时速度','教材用纸带实验说明这一思想。');
 cardText(S,u,'s10c2',365,405,190,'也不能无限小','测量误差会增大','实际测量要根据仪器精度选合适间隔。');
});
step(12,'速度随时间变化的情况，可以用速度—时间图像直观表示：以时间 t 为横轴、速度 v 为纵轴描点，再用平滑曲线连接，曲线就反映速度变化的大致规律。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s11title',text(340,38,'v-t 图像：速度怎样随时间变化','th','这是教材本节介绍的图像。横轴是时间，纵轴是速度。'));
 const ox=120,oy=420,sx=105,sy=24;
 add(S,seg(u,.08,.25),'s11axes',line([[[ox,oy],[610,oy]],[[ox,oy],[ox,105]]],GRAYC,2.4,false,'v-t 图像的坐标轴。'));
 add(S,seg(u,.16,.32),'s11xlab',text(620,438,'t / s','tm','横轴表示时间 t。'));
 add(S,seg(u,.16,.32),'s11ylab',text(82,104,'v / (m/s)','tm','纵轴表示速度 v。'));
 for(let k=0;k<=4;k++){const x=ox+k*sx;add(S,seg(u,.2,.34),'s11tx'+k,line([[[x,oy-5],[x,oy+5]]],GRAYC,1.8,false,'时间刻度。'));add(S,seg(u,.22,.36),'s11tn'+k,text(x,oy+22,String(k),'ts','时间，单位秒。'))}
 const vf=t=>1+6*t-.8*t*t;
 const pts=[];for(let k=0;k<=48;k++){const tt=k/12,x=ox+tt*sx,y=oy-vf(tt)*sy;pts.push([x,y])}
 add(S,seg(u,.3,.62),'s11curve',{type:'lines',lines:[pts],color:BLUE,width:3,tip:'平滑曲线表示速度随时间变化的大致规律。'});
 for(let k=0;k<=4;k++){const x=ox+k*sx,y=oy-vf(k)*sy;add(S,seg(u,.38+k*.05,.52+k*.05),'s11pt'+k,{type:'solid',x,y,r:5,fill:AMBER,tip:'根据实验数据描出的点。'})}
 add(S,seg(u,.72,.92),'s11read2',text(390,345,'点 → 平滑曲线 → 速度变化规律','tm','平滑曲线是对测量点趋势的合理描绘。'));
 add(S,seg(u,.84,1),'s11note',text(340,492,'横轴不是位置，而是时间；纵轴不是路程，而是速度','th','读 v-t 图像时先看坐标轴。'));
});
step(12,'位移传感器能自动完成类似测量：短时间测出两个位置，算位置差 Δx，再除以时间间隔 Δt。教材举例中 Δt 通常只有 0.02 s，很短，因此这个平均速度可以代表此刻的瞬时速度。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s12title',text(340,38,'位移传感器：很短时间里的平均速度','th','这是教材“拓展学习”的内容，原理仍然回到 v = Δx / Δt。'));
 drawRoad(S,u,'s12r',330,95,610,128);
 add(S,seg(u,.08,.28),'s12recv',box(72,250,70,58,'frame','接收器','固定在桌边的接收器。真实装置还利用声波或光信号测距，这里只画核心思想。'));
 const f=easy(seg(u,.18,.82)),xx=250+230*f;
 add(S,seg(u,.12,.3),'s12car',car(xx,313,BLUE,'发射器固定在运动物体上，随物体一起运动。','运动物体'));
 const x1=250,x2=480;
 add(S,seg(u,.34,.56),'s12pos1',line([[[x1,206],[x1,338]]],LIGHT,2,true,'第一次测得的位置。'));
 add(S,seg(u,.42,.64),'s12pos2',line([[[x2,206],[x2,338]]],BLUE,2,true,'短暂时间后第二次测得的位置。'));
 add(S,seg(u,.55,.78),'s12dx',vec(x1,198,x2,198,BLUE,'两个位置的差就是位移 Δx。','Δx',352,174));
 add(S,seg(u,.62,.82),'s12pulse1',line([[[142,262],[x1,262]]],AMBER,2,true,'传感器自动测量距离。信号传播细节已简化。'));
 add(S,seg(u,.68,.86),'s12pulse2',line([[[142,282],[x2,282]]],AMBER,2,true,'短暂时间后再测一次距离。'));
 add(S,seg(u,.78,1),'s12form',text(340,415,'v = Δx / Δt，Δt 约为 0.02 s','th','测得的严格说是这 0.02 s 内的平均速度。'));
 add(S,seg(u,.86,1),'s12why',text(340,470,'时间很短 → 可以代表此刻的瞬时速度','tm','这与纸带实验中“缩小时间窗口”的思想一致。'));
});

chapter('4 · 回顾');
step(14,'回顾：速度是位移与时间的比值，是矢量，方向与位移方向相同；平均速度对应一段时间，瞬时速度对应 Δt 非常非常小时的极限思想；速率只是瞬时速度的大小。下面到实验台亲自拖一拖时间窗口。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'s13title',text(340,40,'速度这一节，抓住四句话','th','先看定义，再区分平均、瞬时和速率。'));
 cardText(S,u,'s13a',75,105,250,'① v = Δx / Δt','位移 ÷ 时间','速度定义。位移和时间都要有对应的一段过程。');
 cardText(S,u,'s13b',355,105,250,'② 速度是矢量','方向 = 位移方向','直线运动中，正负号表示方向。');
 cardText(S,u,'s13c',75,245,250,'③ 平均速度对应 Δt','不是每一刻都快慢相同','平均速度只描述这段时间的平均效果。');
 cardText(S,u,'s13d',355,245,250,'④ 瞬时速度看极限','速率只是它的大小','Δt 非常非常小时，平均速度趋近瞬时速度。');
 add(S,seg(u,.55,.8),'s13car',car(300,390,AMBER,'到实验台改变运动过程和时间窗口。',''));
 add(S,seg(u,.62,.85),'s13vec',vec(320,370,440,370,BLUE,'蓝色箭头表示速度方向。','v',382,348));
 add(S,seg(u,.72,1),'s13go',text(340,478,'到下面的实验台：拖动 Δt，看平均速度怎样逼近瞬时速度','th','重点观察“差值”怎样随窗口缩小而变化。'));
});
