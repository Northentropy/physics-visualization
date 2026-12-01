/* 超重和失重 · 分步导览。每步开头用 delList 清理上一场景，图形状态随进度逐帧重建。 */
const AMBER='#d97706',BLUE='#0284c7',GREEN='#059669',RED='#dc2626',PURPLE='#7c3aed',GRAYC='#64748b',GOLD='#f59e0b';
const wipe=(S,u)=>delList(S,u,Object.keys(S),0,.28);
const ct=(x,y,s,color,cls='tiny',anchor='middle')=>`<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" fill="${color}">${esc(s)}</text>`;
function vectorSvg(x1,y1,x2,y2,color,width=4){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<1)return'';
 const ux=dx/len,uy=dy/len,px=-uy,py=ux,ah=11,aw=6;
 const bx=x2-ux*ah,by=y2-uy*ah;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}" fill="${color}"/>`;
}
function personSvg(x,footY,color,crouch=0,s=1){
 const headY=footY-(76-22*crouch)*s,hipY=footY-(34-8*crouch)*s,shY=footY-(64-16*crouch)*s;
 const knee=12*crouch*s;
 return `<g stroke="${color}" stroke-linecap="round" fill="none"><circle cx="${x}" cy="${headY}" r="${9*s}" fill="${color}" stroke="none"/><line x1="${x}" y1="${headY+9*s}" x2="${x}" y2="${hipY}" stroke-width="${5*s}"/><line x1="${x-14*s}" y1="${shY+8*s}" x2="${x+14*s}" y2="${shY+8*s}" stroke-width="${4*s}"/><line x1="${x}" y1="${hipY}" x2="${x-9*s-knee}" y2="${footY-11*s}" stroke-width="${4*s}"/><line x1="${x-9*s-knee}" y1="${footY-11*s}" x2="${x-8*s}" y2="${footY}" stroke-width="${4*s}"/><line x1="${x}" y1="${hipY}" x2="${x+9*s+knee}" y2="${footY-11*s}" stroke-width="${4*s}"/><line x1="${x+9*s+knee}" y1="${footY-11*s}" x2="${x+8*s}" y2="${footY}" stroke-width="${4*s}"/></g>`;
}
registerType('vec',(it,T,o,tp)=>`<g${o}${tp}>${vectorSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||4)}${it.label?ct(it.lx??(it.x1+it.x2)/2+14,it.ly??(it.y1+it.y2)/2,it.label,it.color,'tiny',it.la||'start'):''}</g>`);
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('scaleperson',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1,w=150*s,h=28*s;
 const reading=Math.round(it.reading);
 return `<g${o}${tp}>${personSvg(x,y,(it.color||PURPLE),it.crouch||0,s)}<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="${7*s}" fill="var(--surface1)" stroke="var(--border-strong)"/><rect x="${x-48*s}" y="${y+6*s}" width="${96*s}" height="${16*s}" rx="${4*s}" fill="var(--surface)" stroke="var(--border)"/>${ct(x,y+14.5*s,reading+' N',BLUE,'tiny')}${it.label?T(x,y+h+18*s,it.label,'ts'):''}</g>`;
},{centered:true});
registerType('astro',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1,c=it.color||PURPLE;
 return `<g${o}${tp}><g transform="rotate(${it.ang||0} ${x} ${y})" stroke="${c}" stroke-linecap="round" fill="none"><circle cx="${x}" cy="${y-24*s}" r="${10*s}" fill="var(--surface)" stroke="${BLUE}" stroke-width="${2*s}"/><line x1="${x}" y1="${y-14*s}" x2="${x}" y2="${y+18*s}" stroke-width="${5*s}"/><line x1="${x-17*s}" y1="${y-2*s}" x2="${x+17*s}" y2="${y-8*s}" stroke-width="${4*s}"/><line x1="${x}" y1="${y+18*s}" x2="${x-13*s}" y2="${y+42*s}" stroke-width="${4*s}"/><line x1="${x}" y1="${y+18*s}" x2="${x+13*s}" y2="${y+40*s}" stroke-width="${4*s}"/></g></g>`;
},{centered:true});
registerType('lift',(it,T,o,tp)=>{
 const x=it.x,y=it.y,s=it.s||1,mg=it.mg||588,N=it.N??mg,ratio=mg?N/mg:0;
 const floorY=y+226*s,scaleTop=floorY-20*s,gap=(N<1?17*s:0);
 const cabX=x-67*s,cabY=y+42*s,cabW=134*s,cabH=184*s;
 const cy=y+139*s,alen=48*s;
 let out=`<g${o}${tp}>`;
 out+=`<line x1="${x-90*s}" y1="${y+5*s}" x2="${x-90*s}" y2="${y+270*s}" stroke="var(--border-strong)"/><line x1="${x+90*s}" y1="${y+5*s}" x2="${x+90*s}" y2="${y+270*s}" stroke="var(--border-strong)"/><line x1="${x-90*s}" y1="${y+5*s}" x2="${x+90*s}" y2="${y+5*s}" stroke="var(--border-strong)"/>`;
 out+=`<rect x="${cabX}" y="${cabY}" width="${cabW}" height="${cabH}" rx="${8*s}" fill="var(--surface1)" stroke="var(--border-strong)"/><line x1="${cabX}" y1="${floorY}" x2="${cabX+cabW}" y2="${floorY}" stroke="var(--border-emph)" stroke-width="${2*s}"/>`;
 out+=personSvg(x,scaleTop-gap,PURPLE,0,.9*s);
 out+=`<rect x="${x-44*s}" y="${scaleTop}" width="${88*s}" height="${20*s}" rx="${5*s}" fill="var(--surface)" stroke="var(--border-strong)"/>${ct(x,scaleTop+10*s,Math.round(N)+' N',BLUE,'tiny')}`;
 const footY=scaleTop-gap,cmY=footY-36*s,gx=x+11*s,nx=x-11*s,flen=34*s,fnlen=34*s*Math.max(0,ratio);
 if(fnlen>2){out+=vectorSvg(nx,footY,nx,footY-fnlen,BLUE,3.4*s);out+=ct(nx-9*s,footY-fnlen/2,'F_N',BLUE,'tiny','end')}
 else out+=ct(nx-9*s,footY-24*s,'F_N=0',BLUE,'tiny','end');
 out+=vectorSvg(gx,cmY,gx,cmY+flen,RED,3.4*s);
 out+=ct(gx+9*s,cmY+flen/2,'mg',RED,'tiny','start');
 if(it.adir){out+=vectorSvg(x-82*s,cy,x-82*s,cy-it.adir*alen,AMBER,3.2*s);out+=ct(x-82*s,cy-it.adir*(alen+16*s),'a',AMBER,'tiny')}
 else out+=ct(x-82*s,cy,'a=0',AMBER,'tiny');
 if(it.vdir){out+=vectorSvg(x+82*s,cy,x+82*s,cy-it.vdir*alen,GREEN,3.2*s);out+=ct(x+82*s,cy-it.vdir*(alen+16*s),'v',GREEN,'tiny')}
 else out+=ct(x+82*s,cy,'v=0',GREEN,'tiny');
 if(it.float)out+=`<circle cx="${x+42*s}" cy="${y+86*s}" r="${7*s}" fill="${BLUE}" opacity=".8"/>${ct(x+42*s,y+69*s,'漂浮',BLUE,'tiny')}`;
 out+=T(x,y+256*s,it.phase||'','tm');
 return out+'</g>';
},{centered:true});
registerType('barpair',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w||126,r=Math.max(0,it.ratio??1);
 const nw=w*r;
 return `<g${o}${tp}>${ct(x-12,y+7,'mg',RED,'tiny','end')}<rect x="${x}" y="${y}" width="${w}" height="11" rx="5" fill="${RED}" opacity=".86"/>${ct(x-12,y+35,'F_N',BLUE,'tiny','end')}${nw>1?`<rect x="${x}" y="${y+28}" width="${nw}" height="11" rx="5" fill="${BLUE}" opacity=".9"/>`:`<line x1="${x}" y1="${y+33}" x2="${x+34}" y2="${y+33}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="4 4"/>`}<text class="tiny" x="${x}" y="${y+58}" text-anchor="start" dominant-baseline="central" fill="var(--text2)">支持力与重力比较</text></g>`;
});
registerType('casecard',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,mid=x+w/2;
 const va=it.vdir>0?'↑':it.vdir<0?'↓':'—',aa=it.adir>0?'↑':'↓';
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="${it.color}" stroke-width="2"/>${T(x+16,y+25,it.title,'tm','start')}<line x1="${x+16}" y1="${y+48}" x2="${x+w-16}" y2="${y+48}" stroke="var(--border)"/>${ct(x+58,y+82,'速度 '+va,GREEN,'tm')}${ct(mid,y+82,'加速度 '+aa,AMBER,'tm')}${ct(x+w-57,y+82,it.status,it.color,'th')}<text class="ts" x="${mid}" y="${y+122}" text-anchor="middle" dominant-baseline="central">${esc(it.note)}</text></g>`;
});

chapter('1 · 视重与实重');
step(12,'站在体重计上向下蹲，示数会先变小、后变大、再变小，静止后才稳定。体重计到底在测什么？为什么会变？这要从人的受力分析说起。',(S,u)=>{
 wipe(S,u);
 const f1=seg(u,.05,.34),f2=seg(u,.36,.64),f3=seg(u,.66,.9);
 let reading=588,crouch=0;
 if(u<.36){reading=588-128*E(f1);crouch=E(f1)}
 else if(u<.66){reading=460+260*E(f2);crouch=1-.35*E(f2)}
 else{reading=720-132*E(f3);crouch=.65*(1-E(f3))}
 add(S,seg(u,0,.12),'p1scale',{type:'scaleperson',x:175,y:362,s:1.15,reading,crouch,w:170,h:125,tip:'体重计示数随下蹲过程变化。这里用力的单位牛顿表示示数。'});
 add(S,seg(u,.12,.28),'p1title',text(505,88,'力传感器示数随时间变化','th','教材中用传感器图线记录下蹲过程。'));
 const pts=[[395,244],[445,289],[520,198],[590,275],[640,244]];
 add(S,seg(u,.15,.32),'p1axes',{type:'lines',lines:[[[390,310],[650,310]],[[390,110],[390,310]]],color:GRAYC,width:1.5,x:390,y:110,w:260,h:200,tip:'横轴是时间，纵轴是力。'});
 add(S,seg(u,.15,.32),'p1curve',{type:'lines',lines:[pts],color:BLUE,width:3,x:390,y:110,w:260,h:200,tip:'示数先变小、后变大、再变小，最后稳定。'});
 const fi=clamp(u/.9),pi=Math.min(pts.length-2,Math.floor(fi*(pts.length-1))),ff=fi*(pts.length-1)-pi;
 const dx=pts[pi][0]+(pts[pi+1][0]-pts[pi][0])*ff,dy=pts[pi][1]+(pts[pi+1][1]-pts[pi][1])*ff;
 add(S,seg(u,.2,.35),'p1dot',{type:'dot',x:dx,y:dy,fill:AMBER,tip:'移动点表示当前时刻的示数。'});
 add(S,seg(u,.55,.85),'p1q',text(340,455,'示数为什么会变？它测到的真是重力吗？','th','这是本节要回答的核心问题。'));
});
step(12,'人受的重力 mg 由地球吸引产生，只要质量与地点不变就不变；体重计示数叫视重，反映人对体重计的压力，大小等于支持力 F_N。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.15),'p2scale',{type:'scaleperson',x:205,y:385,s:1.12,reading:588,w:170,h:130,tip:'静止时体重计示数等于支持力大小，也等于重力大小。'});
 add(S,seg(u,.2,.45),'p2mg',{type:'vec',x1:205,y1:325,x2:205,y2:382,color:RED,label:'重力 mg',lx:192,ly:354,la:'end',w:90,h:130,tip:'重力是地球对人的吸引力，方向竖直向下。'});
 add(S,seg(u,.32,.58),'p2n',{type:'vec',x1:214,y1:385,x2:214,y2:325,color:BLUE,label:'支持力 F_N',lx:226,ly:355,w:110,h:130,tip:'体重计对人的支持力，方向竖直向上。'});
 add(S,seg(u,.45,.68),'p2panel',box(405,125,225,210,'frame','','概念区分'));
 add(S,seg(u,.5,.7),'p2t1',text(518,172,'实重：重力 mg','tm','实重由地球吸引产生，不随电梯运动状态改变。'));
 add(S,seg(u,.58,.8),'p2t2',text(518,224,'视重：体重计示数','tm','视重反映压力；根据牛顿第三定律，它的大小等于支持力。'));
 add(S,seg(u,.68,.9),'p2t3',text(518,282,'静止时：F_N = mg','th','二力平衡，所以此时视重等于实重。'));
 add(S,seg(u,.78,1),'p2note',text(340,470,'重力本身不变；会变化的首先是支持力','th','这是理解超重和失重的出发点。'));
});
step(12,'向下加速时，加速度 a 向下。取竖直向下为正方向，牛顿第二定律给出 mg−F_N=ma，所以 F_N=m(g−a)，视重小于实重，这就是失重。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.15),'p3scale',{type:'scaleperson',x:195,y:385,s:1.1,reading:468,crouch:.55,w:170,h:130,tip:'以 m=60 kg、a=2 m/s² 为例，F_N=60×(9.8−2)=468 N。'});
 add(S,seg(u,.18,.4),'p3mg',{type:'vec',x1:195,y1:328,x2:195,y2:383,color:RED,label:'mg',lx:182,ly:356,la:'end',tip:'重力大小仍为 mg。'});
 add(S,seg(u,.25,.48),'p3n',{type:'vec',x1:204,y1:385,x2:204,y2:341,color:BLUE,label:'F_N',lx:216,ly:363,tip:'支持力小于重力。'});
 add(S,seg(u,.35,.58),'p3a',{type:'vec',x1:82,y1:176,x2:82,y2:262,color:AMBER,label:'a 向下',lx:95,ly:218,tip:'加速度方向向下。'});
 add(S,seg(u,.45,.66),'p3panel',box(395,110,245,230,'frame','','取向下为正'));
 add(S,seg(u,.52,.74),'p3e1',text(518,166,'mg − F_N = ma','th','沿正方向列牛顿第二定律。'));
 add(S,seg(u,.62,.84),'p3e2',text(518,220,'F_N = m(g − a) < mg','th','支持力小于重力。'));
 add(S,seg(u,.72,.94),'p3st',text(518,294,'视重 < 实重 → 失重','th','失重不是重力消失，而是支持力变小。'));
 add(S,seg(u,.82,1),'p3key',text(340,470,'失重时重力仍在，只是体重计受到的压力变小','tm','判断时先找加速度方向。'));
});
step(12,'向下减速时，速度仍向下，但加速度 a 向上。仍取向下为正，mg−F_N=−ma，于是 F_N=m(g+a)，视重大于实重，这就是超重。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.15),'p4scale',{type:'scaleperson',x:195,y:385,s:1.1,reading:708,crouch:.35,w:170,h:130,tip:'以 m=60 kg、a=2 m/s² 为例，F_N=60×(9.8+2)=708 N。'});
 add(S,seg(u,.15,.36),'p4v',{type:'vec',x1:52,y1:145,x2:52,y2:215,color:GREEN,label:'v 向下',lx:65,ly:180,tip:'速度方向仍然向下。'});
 add(S,seg(u,.28,.5),'p4a',{type:'vec',x1:108,y1:292,x2:108,y2:222,color:AMBER,label:'a 向上',lx:108,ly:315,la:'middle',tip:'减速说明加速度与速度方向相反。'});
 add(S,seg(u,.35,.56),'p4mg',{type:'vec',x1:195,y1:330,x2:195,y2:382,color:RED,label:'mg',lx:182,ly:356,la:'end',tip:'重力大小不变。'});
 add(S,seg(u,.42,.64),'p4n',{type:'vec',x1:204,y1:385,x2:204,y2:322,color:BLUE,label:'F_N',lx:216,ly:354,tip:'支持力大于重力。'});
 add(S,seg(u,.5,.7),'p4panel',box(395,110,245,230,'frame','','仍取向下为正'));
 add(S,seg(u,.56,.76),'p4e1',text(518,166,'mg − F_N = −ma','th','加速度与正方向相反，所以右边是 −ma。'));
 add(S,seg(u,.66,.86),'p4e2',text(518,220,'F_N = m(g + a) > mg','th','支持力大于重力。'));
 add(S,seg(u,.76,.95),'p4st',text(518,294,'视重 > 实重 → 超重','th','超重也不是重力变大。'));
 add(S,seg(u,.84,1),'p4key',text(340,470,'运动方向没变，结论却变了：关键在于加速度方向','th','这是最易错的地方。'));
});

chapter('2 · 电梯里的四种工况');
step(12,'把体重计放进电梯。电梯静止或匀速直线运动时加速度为零，支持力等于重力，示数仍是 mg；超重和失重都不是由速度大小直接决定。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p5l1',{type:'lift',x:170,y:48,s:.92,vdir:0,adir:0,N:588,mg:588,phase:'静止',w:180,h:270,tip:'静止：速度和加速度都为零。'});
 add(S,seg(u,.18,.4),'p5l2',{type:'lift',x:510,y:48,s:.92,vdir:1,adir:0,N:588,mg:588,phase:'匀速上升',w:180,h:270,tip:'匀速上升：速度不为零，但加速度为零。'});
 add(S,seg(u,.48,.72),'p5eq',text(340,382,'a = 0  →  F_N = mg','th','无论静止还是匀速直线运动，合力都为零。'));
 add(S,seg(u,.68,.94),'p5same',text(340,432,'两台体重计示数相同：588 N','tm','以 m=60 kg、g=9.8 m/s² 计算。'));
 add(S,seg(u,.82,1),'p5key',text(340,488,'有速度 ≠ 有超重或失重','th','速度大小本身不是判据。'));
});
step(12,'电梯向上加速时，加速度向上。取向上为正：F_N−mg=ma，所以 F_N=m(g+a)。教材例题中 m=60 kg、a=0.25 m/s²，示数为 603 N。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p6lift',{type:'lift',x:215,y:45,s:1,vdir:1,adir:1,N:603,mg:588,phase:'向上加速',w:190,h:275,tip:'速度向上，加速度也向上；支持力大于重力。'});
 add(S,seg(u,.25,.48),'p6panel',box(415,82,225,290,'frame','','教材例题'));
 add(S,seg(u,.34,.55),'p6l1',text(528,132,'m = 60 kg','tm','人的质量。'));
 add(S,seg(u,.42,.63),'p6l2',text(528,178,'a = 0.25 m/s²，向上','tm','取竖直向上为正方向。'));
 add(S,seg(u,.52,.74),'p6l3',text(528,226,'F_N − mg = ma','th','牛顿第二定律。'));
 add(S,seg(u,.64,.86),'p6l4',text(528,272,'F_N = 60×(9.8+0.25)','tm','代入数值。'));
 add(S,seg(u,.76,.96),'p6l5',text(528,326,'F_N = 603 N → 超重','th','人对地板的压力大小也是 603 N。'));
 add(S,seg(u,.76,.94),'p6bars',{type:'barpair',x:462,y:398,w:126,ratio:603/588,tip:'蓝色支持力比红色重力长，表示超重。'});
 add(S,seg(u,.84,1),'p6key',text(340,482,'加速度向上：支持力必须大于重力','th','多出来的力提供向上的 ma。'));
});
step(12,'电梯仍在上升，但快要停下，速度向上、加速度向下。取向上为正时 a 为负，F_N=m(g−|a|)，所以虽然正在上升，却已经失重。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p7lift',{type:'lift',x:215,y:45,s:1,vdir:1,adir:-1,N:468,mg:588,phase:'向上减速',w:190,h:275,tip:'速度向上，加速度向下；这是上升过程中的失重。'});
 add(S,seg(u,.24,.45),'p7q',text(510,112,'正在上升，为什么反而“变轻”？','th','因为运动方向不是判断依据。'));
 add(S,seg(u,.4,.62),'p7vsa',box(430,155,195,82,'frame','方向相反'));
 add(S,seg(u,.48,.68),'p7va',text(528,181,'v 向上 · a 向下','tm','加速度与速度方向相反，所以电梯在减速。'));
 add(S,seg(u,.58,.78),'p7eq1',text(528,270,'a = −2 m/s²','tm','取向上为正，向下加速度写成负值。'));
 add(S,seg(u,.68,.88),'p7eq2',text(528,318,'F_N = m(g+a) = 468 N','th','60×(9.8−2)=468 N。'));
 add(S,seg(u,.78,.96),'p7st',text(528,362,'视重 < 实重 → 失重','th','支持力小于重力。'));
 add(S,seg(u,.76,.94),'p7bars',{type:'barpair',x:462,y:398,w:126,ratio:468/588,tip:'蓝色支持力比红色重力短，表示失重。'});
 add(S,seg(u,.86,1),'p7key',text(340,482,'上升也可能失重：减速上升时加速度向下','th','不要凭“在往上走”下结论。'));
});
step(12,'电梯刚启动下降时，速度向下、加速度也向下。支持力小于重力，F_N=m(g−a)，出现失重；此时运动方向和加速度方向相同。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p8lift',{type:'lift',x:215,y:45,s:1,vdir:-1,adir:-1,N:468,mg:588,phase:'向下加速',w:190,h:275,tip:'速度向下，加速度也向下；支持力小于重力。'});
 add(S,seg(u,.25,.46),'p8same',text(510,122,'v 与 a 同向：正在加速下降','th','速度大小在增加。'));
 add(S,seg(u,.42,.62),'p8eq1',text(510,188,'取向下为正：mg − F_N = ma','tm','与下蹲第一阶段相同。'));
 add(S,seg(u,.55,.75),'p8eq2',text(510,244,'F_N = m(g − a)','th','支持力小于 mg。'));
 add(S,seg(u,.68,.88),'p8num',text(510,306,'60×(9.8−2)=468 N','tm','示例仍取 m=60 kg、a=2 m/s²。'));
 add(S,seg(u,.78,.96),'p8st',text(510,364,'视重 < 实重 → 失重','th','体重计读数变小。'));
 add(S,seg(u,.76,.94),'p8bars',{type:'barpair',x:462,y:398,w:126,ratio:468/588,tip:'蓝色支持力比红色重力短，表示失重。'});
 add(S,seg(u,.86,1),'p8key',text(340,482,'下降加速：加速度向下，所以失重','th','运动方向和加速度方向此时一致。'));
});
step(12,'电梯下降后准备停下，速度仍向下，但加速度向上。支持力大于重力，F_N=m(g+a)，出现超重；再一次说明不能只看运动方向。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p9lift',{type:'lift',x:215,y:45,s:1,vdir:-1,adir:1,N:708,mg:588,phase:'向下减速',w:190,h:275,tip:'速度向下，加速度向上；下降过程中的超重。'});
 add(S,seg(u,.25,.46),'p9opp',text(510,122,'v 与 a 反向：下降速度在减小','th','正在制动。'));
 add(S,seg(u,.42,.62),'p9eq1',text(510,188,'取向上为正：F_N − mg = ma','tm','加速度向上，a 为正值。'));
 add(S,seg(u,.55,.75),'p9eq2',text(510,244,'F_N = m(g + a)','th','支持力大于 mg。'));
 add(S,seg(u,.68,.88),'p9num',text(510,306,'60×(9.8+2)=708 N','tm','示例仍取 m=60 kg、a=2 m/s²。'));
 add(S,seg(u,.78,.96),'p9st',text(510,364,'视重 > 实重 → 超重','th','体重计读数变大。'));
 add(S,seg(u,.76,.94),'p9bars',{type:'barpair',x:462,y:398,w:126,ratio:708/588,tip:'蓝色支持力比红色重力长，表示超重。'});
 add(S,seg(u,.86,1),'p9key',text(340,482,'下降也可能超重：减速下降时加速度向上','th','仍只看加速度方向。'));
});
step(12,'把四种工况放在一起：加速上升、减速下降时加速度向上，都是超重；加速下降、减速上升时加速度向下，都是失重。判据只有加速度方向。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'p10c1',{type:'casecard',x:35,y:55,w:290,h:150,title:'上升 · 加速',vdir:1,adir:1,status:'超重',color:RED,note:'a 向上，F_N=m(g+|a|)',tip:'加速上升与减速下降本质相同：加速度都向上。'});
 add(S,seg(u,.12,.3),'p10c2',{type:'casecard',x:355,y:55,w:290,h:150,title:'上升 · 减速',vdir:1,adir:-1,status:'失重',color:BLUE,note:'a 向下，F_N=m(g−|a|)',tip:'虽然正在上升，但加速度向下，所以失重。'});
 add(S,seg(u,.24,.42),'p10c3',{type:'casecard',x:35,y:238,w:290,h:150,title:'下降 · 加速',vdir:-1,adir:-1,status:'失重',color:BLUE,note:'a 向下，F_N=m(g−|a|)',tip:'下降加速时，加速度向下，所以失重。'});
 add(S,seg(u,.36,.54),'p10c4',{type:'casecard',x:355,y:238,w:290,h:150,title:'下降 · 减速',vdir:-1,adir:1,status:'超重',color:RED,note:'a 向上，F_N=m(g+|a|)',tip:'虽然正在下降，但加速度向上，所以超重。'});
 add(S,seg(u,.58,.82),'p10rule',text(340,438,'加速度向上 → 超重    加速度向下 → 失重','th','这是四种工况共同的判据。'));
 add(S,seg(u,.76,1),'p10warn',text(340,488,'只看速度方向，必然会把“上升减速、下降减速”判断错','tm','速度告诉我们往哪走，加速度告诉我们怎样变化。'));
});

chapter('3 · 完全失重与应用');
step(12,'若向下加速度的大小正好等于 g，则 F_N=m(g−g)=0。人和体重计一起自由下落时对体重计没有压力，这就是完全失重，但重力 mg 仍然存在。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p11lift',{type:'lift',x:215,y:42,s:1,vdir:-1,adir:-1,N:0,mg:588,phase:'自由下落',float:true,w:190,h:275,tip:'理想情况下电梯和人一起以 g 向下加速，支持力为零。'});
 add(S,seg(u,.22,.42),'p11panel',box(420,92,215,258,'frame','','完全失重'));
 add(S,seg(u,.32,.52),'p11e1',text(528,142,'a = g，向下','tm','人和体重计的加速度相同。'));
 add(S,seg(u,.45,.65),'p11e2',text(528,194,'F_N = m(g − g) = 0','th','体重计示数为零。'));
 add(S,seg(u,.58,.78),'p11e3',text(528,248,'重力 mg 仍然存在','th','正是重力使人做自由落体运动。'));
 add(S,seg(u,.7,.9),'p11e4',text(528,302,'“失重”≠“不受重力”','th','失去的是支持力和压力，不是重力。'));
 add(S,seg(u,.72,.9),'p11bars',{type:'barpair',x:462,y:386,w:126,ratio:0,tip:'完全失重时支持力为零，用虚线表示。'});
 add(S,seg(u,.82,1),'p11key',text(340,482,'完全失重：对支持物完全没有作用力','th','自由落体中的水瓶不喷水，也是这个道理。'));
});
step(12,'火箭发射向上加速，航天员承受超重；航天器沿轨道运行时，舱内物体处于完全失重，水滴会飘浮成球。两种现象都来自支持力与重力的差。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'p12rocketbody',{type:'lines',lines:[[[150,310],[150,165],[180,105],[210,165],[210,310],[150,310]],[[150,240],[112,305],[150,282]],[[210,240],[248,305],[210,282]]],color:GRAYC,width:4,x:110,y:105,w:140,h:205,tip:'火箭发射时向上加速，航天员处于超重状态。'});
 const fl=seg(u,.1,.9);
 add(S,seg(u,.1,.35),'p12flame',{type:'lines',lines:[[[166,315],[180,352+22*fl],[194,315]]],color:GOLD,width:5,x:166,y:315,w:28,h:60,tip:'示意火箭喷焰，不按真实比例。'});
 add(S,seg(u,.15,.4),'p12ra',{type:'vec',x1:80,y1:335,x2:80,y2:200,color:AMBER,width:5,label:'a 向上',lx:94,ly:268,tip:'发射阶段加速度向上。'});
 add(S,seg(u,.2,.4),'p12astroR',{type:'astro',x:180,y:252,s:.62,ang:0,w:50,h:70,tip:'火箭中的航天员承受较大的支持力。'});
 add(S,seg(u,.25,.48),'p12rt',text(180,405,'发射升空：超重','th','支持力可达静止时的数倍。'));
 const arc=[];for(let i=0;i<=24;i++){const f=i/24;arc.push([350+310*f,442-52*Math.sin(Math.PI*f)])}
 add(S,seg(u,.34,.55),'p12earth',{type:'lines',lines:[arc],color:GREEN,width:4.5,x:350,y:390,w:310,h:52,tip:'示意地球弧线，轨道高度和形状不按比例。'});
 add(S,seg(u,.38,.58),'p12ship',box(415,88,225,220,'frame','','轨道航天器内的物体处于完全失重状态。'));
 add(S,seg(u,.42,.62),'p12shipt',text(528,120,'航天器座舱','tm','舱内没有支撑面托住物体。'));
 const bob=8*Math.sin(u*Math.PI*4);
 add(S,seg(u,.48,.68),'p12astroS',{type:'astro',x:495+bob*.4,y:183,s:.82,ang:-22,w:70,h:90,tip:'航天员在舱内飘浮。'});
 add(S,seg(u,.52,.72),'p12drop1',{type:'solid',x:568+bob,y:166,r:10,fill:BLUE,tip:'失重时液滴呈球形并飘浮。'});
 add(S,seg(u,.56,.76),'p12drop2',{type:'solid',x:585-bob,y:214,r:7,fill:BLUE,tip:'舱内水滴飘浮。'});
 add(S,seg(u,.62,.8),'p12dropT',text(528,250,'水滴呈球形并飘浮','tm','教材中展示了太空水球实验。'));
 add(S,seg(u,.58,.78),'p12st',text(528,284,'轨道运行：完全失重','th','航天器和舱内物体一起在重力作用下运动。'));
 add(S,seg(u,.76,1),'p12key',text(340,482,'超重与失重都不是“重力变了”，而是支持关系变了','th','火箭发射与轨道漂浮是两类典型应用。'));
});
step(12,'符号约定先说清：取向上为正时，a 向上为正、向下为负，统一写成 F_N−mg=ma；因此超重对应 a>0，失重对应 a<0，完全失重时 a=−g。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.2),'p13axis',{type:'vec',x1:170,y1:390,x2:170,y2:100,color:GRAYC,width:2.5,label:'+y 向上',lx:185,ly:112,tip:'这里统一取竖直向上为正方向。'});
 add(S,seg(u,.15,.35),'p13zero',text(205,245,'0','tm','加速度为零：既不超重也不失重。'));
 add(S,seg(u,.25,.45),'p13ap',{type:'vec',x1:135,y1:230,x2:135,y2:150,color:RED,width:5,label:'a>0',lx:98,ly:190,tip:'加速度向上，a 为正值。'});
 add(S,seg(u,.35,.55),'p13an',{type:'vec',x1:135,y1:265,x2:135,y2:345,color:BLUE,width:5,label:'a<0',lx:96,ly:305,tip:'加速度向下，a 为负值。'});
 add(S,seg(u,.42,.62),'p13panel',box(300,105,330,245,'frame','','统一公式'));
 add(S,seg(u,.5,.7),'p13eq',text(465,155,'F_N − mg = ma','th','a 是带符号的加速度，不是只表示大小。'));
 add(S,seg(u,.6,.8),'p13n',text(465,208,'F_N = m(g + a)','th','g 取正值 9.8 m/s²，方向信息由正负号表示。'));
 add(S,seg(u,.7,.88),'p13cases',text(465,265,'a>0 超重 · a<0 失重 · a=−g 完全失重','tm','这里的 a 都以向上为正。'));
 add(S,seg(u,.78,.96),'p13ex',text(465,315,'例：向下 2 m/s² 写成 a=−2 m/s²','tm','于是 F_N=m[9.8+(−2)]。'));
 add(S,seg(u,.86,1),'p13key',text(340,482,'先定正方向，再带符号计算；不要把 a 的大小和代数值混用','th','符号约定清楚，公式就不会用错。'));
});
step(14,'回顾：重力 mg 不因电梯运动而改变，改变的是支持力和体重计示数；判断超重、失重只看加速度方向。到下面的电梯模拟器，把四种工况轮流调出来验证。',(S,u)=>{
 wipe(S,u);
 add(S,seg(u,0,.18),'p14a',box(55,75,270,110,'frame','','重力 mg 不变'));
 add(S,seg(u,.12,.3),'p14a1',text(190,108,'① 实重：重力 mg 不变','th','实重就是物体所受的重力。'));
 add(S,seg(u,.16,.34),'p14a2',text(190,148,'重力由地球吸引产生','tm','电梯运动不会让 mg 变大或变小。'));
 add(S,seg(u,.18,.36),'p14b',box(355,75,270,110,'frame','','体重计示数'));
 add(S,seg(u,.24,.42),'p14b1',text(490,108,'② 视重：体重计示数','th','体重计显示的是等效作用力。'));
 add(S,seg(u,.3,.48),'p14b2',text(490,148,'视重反映压力，大小等于 F_N','tm','压力和支持力是一对相互作用力。'));
 add(S,seg(u,.36,.54),'p14c',box(55,245,270,110,'frame','','看加速度方向'));
 add(S,seg(u,.42,.6),'p14c1',text(190,278,'③ 判据：看加速度方向','th','核心判据。'));
 add(S,seg(u,.48,.66),'p14c2',text(190,318,'向上超重 · 向下失重','th','不能只看“上升”或“下降”。'));
 add(S,seg(u,.54,.72),'p14d',box(355,245,270,110,'frame','','a = g 向下'));
 add(S,seg(u,.58,.76),'p14d1',text(490,278,'④ 完全失重：a = g 向下','th','此时支持力为零。'));
 add(S,seg(u,.66,.84),'p14d2',text(490,318,'F_N=0，但 mg 仍存在','th','自由落体和轨道航天器都是例子。'));
 add(S,seg(u,.72,.9),'p14eq',text(340,414,'统一验算：F_N − mg = ma（向上为正）','tm','a 向上取正、向下取负。'));
 add(S,seg(u,.78,1),'p14go',text(340,470,'下面亲手调电梯：先猜读数，再看公式验证','th','四种工况都要试一试。'));
});
