/* 电势差与电场强度的关系 · 分步导览。电场线、矢量箭头、电荷和说明卡使用 engine/primitives-electric.js 的通用元件。 */
registerType('fprPoint',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r||10}" fill="var(--surface)" stroke="${it.color}" stroke-width="3"/>${it.label?T(it.x,it.y-(it.r||10)-13,it.label,'th'):''}</g>`,{centered:true});
registerType('fprTag',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-13}" width="${it.w}" height="26" rx="8" fill="var(--surface)" stroke="var(--border-strong)"/>${T(it.x,it.y,it.s,'tm')}</g>`,{centered:true});
registerType('fprRing',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r||15}" fill="none" stroke="${it.color}" stroke-width="3"/></g>`,{centered:true});
registerType('fprBar',(it,T,o,tp)=>`<g${o}${tp}>${T(it.x-10,it.y+it.h/2,it.label,'ts','end')}<rect x="${it.x}" y="${it.y}" width="${Math.max(1,it.len)}" height="${it.h}" rx="4" fill="${it.color}"/>${T(it.x+Math.max(1,it.len)+9,it.y+it.h/2,it.value,'tm','start')}</g>`);
registerType('fprMeasure',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy),ux=dx/(len||1),uy=dy/(len||1),px=-uy,py=ux;
 const off=it.off??14,x1=it.x1+px*off,y1=it.y1+py*off,x2=it.x2+px*off,y2=it.y2+py*off;
 return`<g${o}${tp}><line x1="${it.x1+px*5}" y1="${it.y1+py*5}" x2="${it.x1+px*(off+7)}" y2="${it.y1+py*(off+7)}" stroke="${it.color}" stroke-width="1.2" opacity=".65"/><line x1="${it.x2+px*5}" y1="${it.y2+py*5}" x2="${it.x2+px*(off+7)}" y2="${it.y2+py*(off+7)}" stroke="${it.color}" stroke-width="1.2" opacity=".65"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${it.color}" stroke-width="2.4" stroke-linecap="round"/>${T((x1+x2)/2+(it.lx??0),(y1+y2)/2+(it.ly??0),it.label,'tm')}</g>`;
});

const FPR_POS='#dc2626',FPR_NEG='#2563eb',FPR_FIELD='#0891b2',FPR_FORCE='#ea580c',FPR_GREEN='#059669',FPR_PURPLE='#7c3aed',FPR_GRAY='#64748b',FPR_AMBER='#d97706';
const fprWipe=(S,u,a=0,b=.16)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const fprText=(x,y,s,c='ts',tip='')=>({type:'text',x,y,s,c,tip});
const fprCard=(x,y,w,h,rows,tip='')=>({type:'infoCard',x,y,w,h,rows,tip});
const fprArrow=(x1,y1,x2,y2,color,label,tip,lx=12,ly=0,width=3.4,dash=false)=>({type:'vectorArrow',x1,y1,x2,y2,color,label,tip,lx,ly,width,dash});
const fprCharge=(x,y,r,q,label,tip,lx,ly,halo=true)=>({type:'chargeBall',x,y,r,q,label,tip,lx,ly,halo});
const fprPoint=(x,y,label,color,tip,r=10)=>({type:'fprPoint',x,y,label,color,tip,r});
const fprTag=(x,y,s,w=86,tip='')=>({type:'fprTag',x,y,s,w,tip});
const fprRing=(x,y,color,tip,r=15)=>({type:'fprRing',x,y,color,tip,r});
const fprLines=(lines,color,width=2.5,tip='',dash=false,arrow=false,arrowAt=.55,lineOp=1)=>({type:'fieldLines',lines,color,width,tip,dash,arrow,arrowAt,lineOp,x:0,y:0,w:680,h:540});
const fprUniform=(ys,x1=105,x2=575,color=FPR_FIELD)=>fprLines(ys.map(y=>[[x1,y],[x2,y]]),color,2,'匀强电场的电场线。这里方向水平向右，沿此方向电势降低。',false,true,.58);
const fprMeasure=(x1,y1,x2,y2,color,label,tip='',off=14,lx=0,ly=0)=>({type:'fprMeasure',x1,y1,x2,y2,color,label,tip,off,lx,ly});
const fprBar=(x,y,len,color,label,value,tip)=>({type:'fprBar',x,y,len,h:15,color,label,value,tip});
const fprPlates=(x1=105,x2=575,y1=82,y2=334)=>[
 {type:'plateBlock',x:x1-18,y:y1,w:18,h:y2-y1,fill:FPR_POS,tip:'带正电的极板。x1 是它的内表面，匀强电场从电势较高处指向电势较低处。'},
 {type:'plateBlock',x:x2,y:y1,w:18,h:y2-y1,fill:FPR_NEG,tip:'带负电的极板。x2 是它的内表面。'},
 fprText(x1-9,y1-14,'+','th','正极板。'),fprText(x2+9,y1-14,'−','th','负极板。')
];
function fprRayEnd(cx,cy,a,xmin=42,xmax=638,ymin=70,ymax=370){
 const dx=Math.cos(a),dy=Math.sin(a);let t=1000;
 if(dx>0)t=Math.min(t,(xmax-cx)/dx);else if(dx<0)t=Math.min(t,(xmin-cx)/dx);
 if(dy>0)t=Math.min(t,(ymax-cy)/dy);else if(dy<0)t=Math.min(t,(ymin-cy)/dy);
 return[cx+dx*t,cy+dy*t];
}
function fprRadialLines(cx,cy,n=12,r0=34,xmax=638){
 const arr=[];
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n;arr.push([[cx+r0*Math.cos(a),cy+r0*Math.sin(a)],fprRayEnd(cx,cy,a,42,xmax,70,370)])}
 return arr;
}
function fprCircleLines(cx,cy,rs,color=FPR_GRAY,width=1.4,tip='等势面的剖面线。相邻两条线之间的电势差相等。'){
 return fprLines(rs.map(r=>{const p=[];for(let i=0;i<=48;i++){const a=i*Math.PI*2/48;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return p}),color,width,tip,true);
}
function fprProjectionBase(S,u,prefix,A,B,showAngle=true){
 const M=[B[0],A[1]];
 add(S,seg(u,.05,.2),prefix+'fld',fprUniform([125,185,245,305,365],95,585,FPR_FIELD));
 add(S,seg(u,.13,.29),prefix+'ab',fprArrow(A[0],A[1],B[0],B[1],FPR_PURPLE,'l','A 到 B 的直线位移。这里箭头只表示位移方向和顺序。',-25,-15,3.4));
 add(S,seg(u,.2,.36),prefix+'am',fprLines([[A,M]],FPR_AMBER,4,'AM 是 AB 沿电场方向的投影，也就是公式中的 d 对应的线段。'));
 add(S,seg(u,.2,.36),prefix+'mb',fprLines([[M,B]],FPR_GRAY,2.5,'MB 垂直于匀强电场的电场线。',true));
 add(S,seg(u,.14,.3),prefix+'pa',fprPoint(A[0],A[1],'A',FPR_GREEN,'起点 A。'));
 add(S,seg(u,.14,.3),prefix+'pb',fprPoint(B[0],B[1],'B',FPR_AMBER,'终点 B。'));
 add(S,seg(u,.24,.4),prefix+'pm',fprText(M[0]+23,M[1]+2,'M','th','M 是 B 在过 A 的电场线方向上的投影点。'));
 if(showAngle){
  const a=Math.atan2(B[1]-A[1],B[0]-A[0]),arc=[];
  for(let i=0;i<=18;i++){const t=a*i/18;arc.push([A[0]+38*Math.cos(t),A[1]+38*Math.sin(t)])}
  add(S,seg(u,.3,.46),prefix+'angarc',fprLines([arc],FPR_GRAY,1.8,'角弧标出 θ：它从电场方向量到位移 AB。',false,false,.55,.9));
  add(S,seg(u,.3,.46),prefix+'ang',fprText(A[0]+56*Math.cos(a/2),A[1]+56*Math.sin(a/2),'θ','th','θ 是位移 AB 与电场方向的夹角。'));
 }
 return M;
}

chapter('1 · 从疏密现象到 U=Ed');
step(13,'教材先给出一个现象：若每相邻两条等势线之间的电势差相等，电场线密的地方等势线也密，电场线稀疏的地方等势线也稀疏。电场线描述场强，等势线描述电势，这种对应说明二者之间有定量联系。',(S,u)=>{
 fprWipe(S,u);
 const cx=238,cy=220;
 add(S,seg(u,.05,.2),'rays1',fprLines(fprRadialLines(cx,cy,12,34,430),FPR_FIELD,1.8,'正点电荷的电场线沿半径向外。越往外，同样角度范围内相邻电场线离得越远。',false,true,.45));
 add(S,seg(u,.13,.29),'circ1',fprCircleLines(cx,cy,[39,52,78,156],FPR_GRAY,1.5,'圆形等势线只是剖面示意；本图按相邻电势差相等选取，间距向外增大。'));
 add(S,seg(u,.1,.24),'src1',fprCharge(cx,cy,19,1,'','正场源电荷。',cx,cy+42,false));
 add(S,seg(u,.28,.44),'leaddense1',fprLines([[[466,176],[283,220]]],FPR_GRAY,1.3,'指引线指向内侧较密区域。',true,false,.55,.75));
 add(S,seg(u,.28,.44),'dense1',fprTag(510,176,'此处较密',86,'靠近场源，电场线和等差等势线都较密。标签移到图外，用指引线指示位置。'));
 add(S,seg(u,.34,.5),'leadsparse1',fprLines([[[466,262],[355,220]]],FPR_GRAY,1.3,'指引线指向外侧较疏区域。',true,false,.55,.75));
 add(S,seg(u,.34,.5),'sparse1',fprTag(510,262,'此处较疏',86,'远离场源，两者都变稀疏。标签移到图外，用指引线指示位置。'));
 add(S,seg(u,.58,.78),'q1',fprCard(340,437,585,88,['电场线：描述电场强度','等势线：描述电势','两者疏密为何总是对应？'],'这是本节要建立的定量联系。'));
 add(S,seg(u,.8,1),'note1',fprText(340,508,'先从最简单的匀强电场推导，再回到非匀强电场做定性解释','ts','非匀强电场不能直接用同一个 E 乘整段距离。'));
});
step(13,'在匀强电场中，正电荷 q 沿电场方向从 A 移到 B，A、B 间沿场强方向的距离为 d。一方面，WAB=qUAB；另一方面，静电力 F=qE 是恒力，所以 WAB=Fd=qEd。',(S,u)=>{
 fprWipe(S,u);
 fprPlates().forEach((it,i)=>add(S,seg(u,.04,.18),'pl2'+i,it));
 add(S,seg(u,.1,.24),'fld2',fprUniform([125,175,225,275,325],110,570,FPR_FIELD));
 add(S,seg(u,.18,.3),'flegend2',fprArrow(282,96,332,96,FPR_FORCE,'','橙色箭头表示正电荷所受静电力 F=qE。',0,0,3.2));
 add(S,seg(u,.18,.3),'flegendt2',fprText(420,96,'橙色箭头：F=qE','tm','匀强电场中同一电荷所受静电力为恒力。'));
 const A=[175,225],B=[505,225],p=seg(u,.25,.58),qx=A[0]+(B[0]-A[0])*p;
 add(S,seg(u,.16,.3),'pa2',fprPoint(A[0],A[1],'A',FPR_GREEN,'起点 A。'));
 add(S,seg(u,.16,.3),'pb2',fprPoint(B[0],B[1],'B',FPR_AMBER,'终点 B。'));
 add(S,1,'q2',fprCharge(qx,A[1],13,1,'','正试探电荷 q 沿电场方向移动。',qx,A[1]+34,false));
 add(S,1,'pb2top',fprRing(B[0],B[1],FPR_AMBER,'终点 B。即使移动的试探电荷到达这里，橙色圆环仍表示位置 B。'));
 add(S,seg(u,.3,.5),'f2',fprArrow(qx+12,A[1]-12,qx+78,A[1]-12,FPR_FORCE,'','匀强电场中，正电荷所受静电力 F=qE 为恒力；橙色箭头方向向右。',0,0,3.5));
 add(S,seg(u,.44,.62),'d2',fprMeasure(A[0],A[1],B[0],B[1],FPR_AMBER,'d','d 是 A、B 沿电场方向的距离。',34,0,10));
 add(S,seg(u,.58,.78),'w12',fprCard(176,442,270,86,['用电势差表示','WAB = qUAB','UAB 由 A、B 决定'],'上一节已经得到的关系。'));
 add(S,seg(u,.68,.88),'w22',fprCard(504,442,270,86,['用静电力表示','WAB = Fd = qEd','恒力 × 沿力方向位移'],'这里移动方向与静电力方向相同。'));
});
step(13,'同一个过程，静电力做的功只能有一个值，所以 qUAB=qEd，约去 q 得 UAB=Ed。也就是说：匀强电场中两点间的电势差，等于电场强度与这两点沿电场方向距离的乘积。',(S,u)=>{
 fprWipe(S,u);
 add(S,seg(u,.05,.2),'mini3',fprUniform([115,165,215,265],130,550,FPR_FIELD));
 const A=[205,190],B=[475,190],p=seg(u,.16,.38),qx=A[0]+(B[0]-A[0])*.72;
 add(S,seg(u,.1,.24),'pa3',fprPoint(A[0],A[1],'A',FPR_GREEN,'起点 A。'));
 add(S,seg(u,.1,.24),'pb3',fprPoint(B[0],B[1],'B',FPR_AMBER,'终点 B。'));
 add(S,seg(u,.12,.28),'q3',fprCharge(qx,A[1],12,1,'','同一个正试探电荷 q。',qx,A[1]+32,false));
 add(S,seg(u,.24,.4),'d3',fprMeasure(A[0],A[1],B[0],B[1],FPR_AMBER,'d','沿电场方向的距离。',30,0,8));
 add(S,seg(u,.32,.5),'same3',fprCard(176,363,270,92,['同一个 A→B','WAB 只有一个值','两种算法必须相等'],'功是客观结果，不因计算方法改变。'));
 add(S,seg(u,.46,.64),'eq13',fprCard(504,363,270,92,['qUAB = qEd','两边约去 q','UAB = Ed'],'q 的正负不影响这条等量关系的成立。'));
 add(S,seg(u,.66,.88),'def3',fprCard(340,470,585,78,['匀强电场中','UAB = E·d','d 必须是沿电场方向的距离'],'这是教材给出的核心关系。'));
 add(S,seg(u,.88,1),'note3',fprText(340,517,'若 A→B 逆着电场方向，UAB 和 d 的顺序要一起带符号；只比大小时写 |UAB|=E|d|','ts','下一步专门处理斜向两点和正负号。'));
});

chapter('2 · d 是投影，E 指向电势降低最快处');
step(13,'如果 A、B 不在同一条电场线上，结论仍成立。把位移 AB 分解为沿电场方向的 AM 和垂直电场方向的 MB：垂直部分不引起电势变化，真正进入公式的是投影 AM。若 θ 从电场方向量起，有符号投影 dAB=|AB|cosθ；图示锐角情形下它就是 |AM|。',(S,u)=>{
 fprWipe(S,u);
 const A=[175,295],B=[475,185],M=fprProjectionBase(S,u,'s4',A,B,true);
 const p=seg(u,.3,.68),half=.64;
 let qx,qy,phase;
 if(p<half){qx=A[0]+(M[0]-A[0])*p/half;qy=A[1];phase='沿 AM：电势改变'}
 else{qx=M[0];qy=M[1]+(B[1]-M[1])*(p-half)/(1-half);phase='沿 MB：垂直 E，电势不变'}
 add(S,1,'q4',fprCharge(qx,qy,12,1,'','沿折线 A→M→B 移动的试探电荷 q。',qx,qy+31,false));
 add(S,1,'pb4top',fprRing(B[0],B[1],FPR_AMBER,'终点 B。橙色圆环表示位置，红色小球表示移动的试探电荷。'));
 add(S,seg(u,.48,.66),'ph4',fprText(340,397,phase,'tm','在匀强电场中，竖直的 MB 垂直于水平电场线，因而这一段位于同一等势线方向；更一般地说，沿等势面移动不做功。'));
 add(S,seg(u,.62,.82),'eq4',fprCard(340,456,585,94,['dAB = |AB|cosθ','图示锐角时 dAB = |AM|','UAB = EdAB','斜向距离 l 不能直接代入公式'],'这就是教材“思考与讨论”的答案；正负号在下一步专门处理。'));
 add(S,seg(u,.84,1),'note4',fprText(340,515,'“垂直电场线不做功”在这里指匀强电场中的直线分解；一般情况下应说“沿等势面移动不做功”','ts','弯曲电场中，不能只看某一点是否垂直；只有整段路径都沿等势面，才不做功。'));
});
step(13,'d 还要和 UAB 的顺序一致。把沿电场方向的分量记作 dAB：从 A 到 B 顺场强方向时 dAB 为正，UAB 为正；逆场强方向时二者同为负。只问大小时，用 |UAB|=E|dAB| 最不容易出错。',(S,u)=>{
 fprWipe(S,u);
 add(S,seg(u,.08,.24),'ref5',fprArrow(278,48,402,48,FPR_FIELD,'E','电场方向水平向右。为避免干扰正负号比较，本步不重复铺满电场线。',8,-15,3.5));
 const y1=190,y2=350;
 add(S,seg(u,.16,.32),'case15',fprCard(185,105,250,58,['情形一：顺场强','A 在左，B 在右'],'从 A 到 B 沿电场方向。'));
 add(S,seg(u,.2,.36),'a15',fprPoint(165,y1,'A',FPR_GREEN,'左侧起点 A。'));
 add(S,seg(u,.2,.36),'b15',fprPoint(465,y1,'B',FPR_AMBER,'右侧终点 B。'));
 add(S,seg(u,.28,.44),'ab15',fprArrow(184,y1,446,y1,FPR_PURPLE,'A→B','移动顺序从左到右。',-78,-18,3.3));
 add(S,seg(u,.4,.56),'sgn15',fprCard(185,264,250,72,['dAB > 0','UAB = EdAB > 0','电势沿 A→B 降低'],'正的 d 对应正的 U。'));
 add(S,seg(u,.3,.46),'case25',fprCard(495,105,250,58,['情形二：逆场强','A 在右，B 在左'],'从 A 到 B 逆着电场方向。'));
 add(S,seg(u,.36,.5),'a25',fprPoint(515,y2,'A',FPR_GREEN,'右侧起点 A。'));
 add(S,seg(u,.36,.5),'b25',fprPoint(245,y2,'B',FPR_AMBER,'左侧终点 B。'));
 add(S,seg(u,.44,.58),'ab25',fprArrow(496,y2,264,y2,FPR_PURPLE,'A→B','移动顺序从右到左。',-76,21,3.3));
 add(S,seg(u,.56,.72),'sgn25',fprCard(495,421,250,74,['dAB < 0','UAB = EdAB < 0','A→B 电势升高'],'负的 d 对应负的 U。'));
 add(S,seg(u,.76,.94),'mag5',fprCard(185,430,250,66,['只看大小','|UAB| = E|dAB|','符号先放一边'],'考试求“电势差大小”时常这样写。'));
});
step(13,'在同一点沿不同方向走同样一小段，电势变化并不一样：沿电场方向下降最多，垂直电场方向不变，逆电场方向升高。因此，电场强度方向就是电势降低最快的方向。',(S,u)=>{
 fprWipe(S,u);
 add(S,seg(u,.05,.2),'fld6',fprUniform([110,170,230,290,350],100,580,FPR_FIELD));
 const O=[330,230],L=105;
 const dirs=[
  [1,0,'沿 E','Δφ = −EL','下降最快',FPR_FIELD],
  [Math.SQRT1_2,-Math.SQRT1_2,'斜向','Δφ = −ELcos45°','下降较慢',FPR_PURPLE],
  [0,-1,'垂直 E','Δφ = 0','不变',FPR_GREEN],
  [-1,0,'逆 E','Δφ = +EL','升高',FPR_NEG]
 ];
 dirs.forEach((d,i)=>{
  const x2=O[0]+d[0]*L,y2=O[1]+d[1]*L;
  add(S,seg(u,.14+i*.08,.3+i*.08),'mv6'+i,fprArrow(O[0],O[1],x2,y2,d[5],d[2],'四条位移箭头长度相同，用于比较同样一小段位移引起的电势变化。',10,i===0?-15:i===1?-12:i===2?-8:18,3.2));
  add(S,seg(u,.34+i*.08,.5+i*.08),'lb6'+i,fprText(x2+(i===3?-58:i===0?54:0),y2+(i===1?-28:i===2?-27:i===3?2:22),d[3],'tm','Δφ 是末电势减初电势；负号表示电势降低。'));
 });
 add(S,seg(u,.2,.34),'o6',fprPoint(O[0],O[1],'P',FPR_AMBER,'同一点 P。'));
 add(S,seg(u,.58,.78),'why6',fprCard(340,431,585,88,['沿任意方向：电势变化取决于位移在 E 方向上的分量','同样长度里，沿 E 方向的分量最大','所以沿 E 方向电势降低最快'],'严格说，这里比较的是降低的速率大小。'));
 add(S,seg(u,.8,.96),'sum6',fprText(340,507,'电场强度方向 = 电势降低最快的方向；反方向是电势升高最快的方向','th','这也解释了为什么电场线总是由较高电势指向较低电势。'));
});

chapter('3 · E=U/d、单位与平行板例题');
step(13,'把 UAB=Ed 改写为 E=UAB/d：在匀强电场中，场强大小等于两点间电势差与两点沿场强方向距离之比。数值上，它表示沿场强方向每单位距离降低多少电势。',(S,u)=>{
 fprWipe(S,u);
 add(S,seg(u,.05,.2),'fld7',fprUniform([125,205,285],120,560,FPR_FIELD));
 for(const[x,phi]of[[205,'φA 较高'],[475,'φB 较低']])add(S,seg(u,.14,.3),'eq7'+x,fprLines([[[x,95],[x,345]]],FPR_GRAY,1.5,'匀强电场中等势面的剖面是竖直等势线。',true));
 add(S,seg(u,.2,.36),'phi7a',fprText(205,82,'φA','th','A 所在等势线的电势。'));
 add(S,seg(u,.2,.36),'phi7b',fprText(475,82,'φB','th','B 所在等势线的电势。'));
 add(S,seg(u,.26,.42),'u7',fprArrow(215,210,465,210,FPR_PURPLE,'A→B','沿场强方向从 A 到 B，UAB 为正。',-70,-18,3.4));
 add(S,seg(u,.34,.5),'d7',fprMeasure(205,250,475,250,FPR_AMBER,'d','两等势线之间沿场强方向的距离。',36,0,9));
 add(S,seg(u,.48,.66),'form7',fprCard(340,391,500,74,['E = UAB / d','沿场强方向单位距离上的电势降低'],'这是同一个关系的另一种读法。'));
 add(S,seg(u,.64,.84),'num7',fprCard(340,475,585,76,['例：UAB = 40 V，d = 0.02 m','E = 40 / 0.02 = 2.0×10³ V/m','含义：沿场强方向每米电势降低 2.0×10³ V'],'这里仍在匀强电场中使用。'));
});
step(13,'由 E=U/d 可得场强的另一个单位：伏每米（V/m）。它与牛每库（N/C）相同：1 V/m=1 (J/C)/m=1 J/(C·m)=1 N/C。比如空气击穿练习中，4×10⁴ V 加在 1.3 cm 间距上，E≈3.1×10⁶ V/m。',(S,u)=>{
 fprWipe(S,u);
 const chain=[
  ['1 V/m','伏每米'],
  ['1 (J/C)/m','把伏特写成焦每库'],
  ['1 J/(C·m)','整理分母'],
  ['1 N/C','因为 1 J = 1 N·m']
 ];
 chain.forEach((c,i)=>{
  const x=120+i*145;
  add(S,seg(u,.08+i*.1,.24+i*.1),'unit8'+i,fprCard(x,132,128,70,[c[0],c[1]],'单位换算链中的一环。'));
  if(i<3)add(S,seg(u,.18+i*.1,.3+i*.1),'eq8'+i,fprText(x+72,132,'=','th','相邻单位相等。'));
 });
 add(S,seg(u,.48,.64),'same8',fprText(340,205,'所以  1 V/m = 1 N/C','th','两种写法表示同一个场强单位。'));
 add(S,seg(u,.58,.74),'air8',fprCard(340,304,570,96,['空气击穿练习','U = 4×10⁴ V，d = 1.3 cm = 0.013 m','E = U/d ≈ 3.1×10⁶ V/m'],'这是教材练习中的数量级；击穿还受湿度、电极形状等因素影响，这里只做理想平行板估算。'));
 add(S,seg(u,.76,.92),'bars8',fprCard(340,437,585,84,['同一个场强也可以写成','E ≈ 3.1×10⁶ N/C','数值和单位一起换算'],'V/m 强调电势随距离变化，N/C 强调单位电荷受力。'));
});
step(13,'看教材例题：平行金属板 M、N 间距 d=0.04 m，加 200 V 直流电压。板间可看作匀强电场，E=U/d=5.0×10³ V/m；电荷量 q=8×10⁻¹⁵ C 的粒子受静电力 F=Eq=4×10⁻¹¹ N。',(S,u)=>{
 fprWipe(S,u);
 fprPlates().forEach((it,i)=>add(S,seg(u,.04,.18),'pl9'+i,it));
 add(S,seg(u,.1,.24),'fld9',fprUniform([125,175,225,275,325],110,570,FPR_FIELD));
 add(S,seg(u,.12,.26),'mn9',fprText(85,362,'M','th','左极板 M。'));
 add(S,seg(u,.12,.26),'nn9',fprText(596,362,'N','th','右极板 N。'));
 add(S,seg(u,.18,.34),'q9',fprCharge(142,225,13,1,'q','带正电粒子，开始位于 M 板旁。',142,263,false));
 add(S,seg(u,.3,.46),'f9',fprArrow(155,225,238,225,FPR_FORCE,'F','静电力方向向右；箭头从粒子边缘开始。',-5,-15,4));
 add(S,seg(u,.34,.5),'d9',fprMeasure(105,310,575,310,FPR_AMBER,'d = 0.04 m','两金属板内表面间距，与极板位置对齐。',28,0,9));
 add(S,seg(u,.46,.64),'e9',fprCard(176,432,270,92,['E = U/d','= 200 / 0.04','= 5.0×10³ V/m'],'两板间按匀强电场处理。'));
 add(S,seg(u,.6,.8),'fres9',fprCard(504,432,270,110,['F = Eq','= 5.0×10³ × 8×10⁻¹⁵','= 4×10⁻¹¹ N','比重力 2×10⁻¹⁴ N 大得多'],'所以教材在后续运动中忽略重力。'));
 add(S,seg(u,.84,1),'note9',fprText(340,515,'图中箭头长度只在本画面内比较；关键是数量级','ts','q 很小，但 E 很大，乘积仍可测。'));
});
step(13,'同一粒子从 M 板由静止到 N 板，静电力做功 qU 转化为动能：qU=½mv²，代入 q=8×10⁻¹⁵ C、U=200 V、m=2×10⁻¹⁵ kg 得 v=40 m/s。若板距加倍而电压不变，E 和 F 都减半，但加速距离也加倍，末速度仍是 40 m/s。',(S,u)=>{
 fprWipe(S,u);
 add(S,seg(u,.05,.2),'title10',fprCard(340,66,500,54,['加速电压相同：qU 相同','末动能由总功决定'],'用能量观点比只看力更直接。'));
 add(S,seg(u,.14,.3),'case110',fprCard(205,132,250,56,['原间距 d','场强 E，力 F'],'第一种情况。'));
 add(S,seg(u,.2,.36),'track110',fprLines([[[155,210],[335,210]],[[155,202],[155,218]],[[335,202],[335,218]]],FPR_GRAY,2.4,'原间距中的加速路径。图中两条轨道长度严格按 1:2 绘制。'));
 add(S,seg(u,.24,.4),'p110',fprCharge(155,210,11,1,'','原间距中，从静止开始的带电粒子。',155,243,false));
 add(S,seg(u,.3,.44),'f110',fprArrow(166,210,236,210,FPR_FORCE,'F','原间距中的静电力箭头从粒子边缘开始。',-30,-16,3.4));
 add(S,seg(u,.4,.56),'v110',fprText(388,210,'v = 40 m/s','tm','到达右板时的速度。'));
 add(S,seg(u,.34,.5),'case210',fprCard(505,132,250,56,['间距 2d','场强 E/2，力 F/2'],'第二种情况。'));
 add(S,seg(u,.42,.56),'track210',fprLines([[[155,305],[515,305]],[[155,297],[155,313]],[[515,297],[515,313]]],FPR_GRAY,2.4,'间距加倍后的加速路径。它的长度是上一条的两倍。'));
 add(S,seg(u,.44,.58),'p210',fprCharge(155,305,11,1,'','间距加倍后，从静止开始的同一带电粒子。',155,338,false));
 add(S,seg(u,.46,.62),'f210',fprArrow(166,305,201,305,FPR_FORCE,'F/2','间距加倍、电压不变时静电力减半；箭头长度与上方 F 按同一比例绘制。',-36,-16,3));
 add(S,seg(u,.5,.66),'half10',fprText(340,338,'力减半 × 距离加倍 → 总功不变','tm','F/2 作用在 2d 上，Fd 不变。'));
 add(S,seg(u,.58,.74),'v210',fprText(585,305,'v′ = 40 m/s','tm','末速度不变。'));
 add(S,seg(u,.68,.86),'calc10',fprCard(340,414,585,88,['qU = ½mv²','v = √(2qU/m)','= √[(2×8×10⁻¹⁵×200)/(2×10⁻¹⁵)] = 40 m/s'],'教材也用匀变速运动关系得到同一结果。'));
 add(S,seg(u,.86,1),'note10',fprText(340,510,'前提：板间仍为匀强电场、粒子从静止开始、重力可忽略、加速电压不变','ts','改变极板形状使电场不均匀时，不能简单套用一个恒定 E，但 qU 的能量关系仍可用于始末动能。'));
});

chapter('4 · 非匀强电场中的定性判断');
step(13,'对非匀强电场，不能拿整段任意距离直接套 U=Ed；但相邻等差等势面的电势差 ΔU 相同，局部仍有 |ΔU|≈E|Δd|。因此等势面间距越小，场强越大；这也解释了电场线密处等势面也密。',(S,u)=>{
 fprWipe(S,u);
 const cx=205,cy=220,rays=[];
 for(let i=0;i<12;i++){const a=i*Math.PI*2/12;rays.push([[cx+28*Math.cos(a),cy+28*Math.sin(a)],fprRayEnd(cx,cy,a,42,388,66,384)])}
 add(S,seg(u,.05,.2),'rays11',fprLines(rays,FPR_FIELD,1.6,'正点电荷电场线向外。这里用方向和疏密趋势作示意，不用线间距做定量比较。',false,true,.45));
 add(S,seg(u,.12,.28),'circ11',fprCircleLines(cx,cy,[39,52,78,156],FPR_GRAY,1.5,'相邻等势线的电势差相等。半径按正点电荷电势与 r 成反比选取：39、52、78、156 对应相对电势 1、3/4、1/2、1/4，相邻差值相同。'));
 add(S,seg(u,.1,.24),'src11',fprCharge(cx,cy,18,1,'','正场源电荷。',cx,cy+41,false));
 add(S,seg(u,.2,.34),'eqnote11',fprTag(cx,cy-176,'相邻 Δφ 相同',124,'这些圆环是等差等势面的剖面线。'));
 add(S,seg(u,.3,.44),'gapin11',fprLines([[[cx+39,cy],[cx+52,cy]]],FPR_AMBER,6,'内侧相邻等差等势线间距，沿半径精确画出。'));
 add(S,seg(u,.36,.5),'gapout11',fprLines([[[cx+78,cy],[cx+156,cy]]],FPR_AMBER,6,'外侧相邻等差等势线间距，沿半径精确画出。'));
 add(S,seg(u,.42,.56),'gapinlab11',fprTag(cx+62,cy-26,'间距小',76,'内侧等差等势线间距小，表示局部场强大。'));
 add(S,seg(u,.48,.62),'gapoutlab11',fprTag(cx+124,cy+29,'间距大',76,'外侧等差等势线间距大，表示局部场强小。'));
 add(S,seg(u,.5,.62),'bartitle11',fprText(535,87,'正点电荷：E ∝ 1/r²','th','右侧条形图严格按 1 : 1/4 : 1/16 的长度比例绘制。'));
 add(S,seg(u,.56,.68),'bar111',fprBar(480,116,120,FPR_FIELD,'r','E₀','距离为 r 时的相对场强。'));
 add(S,seg(u,.62,.74),'bar211',fprBar(480,160,30,FPR_FIELD,'2r','E₀/4','距离加倍，点电荷场强变为四分之一。'));
 add(S,seg(u,.68,.8),'bar311',fprBar(480,204,7.5,FPR_FIELD,'4r','E₀/16','距离变为四倍，点电荷场强变为十六分之一。'));
 add(S,seg(u,.72,.84),'barnote11',fprText(535,248,'条长按同一比例：1 : 1/4 : 1/16','ts','这只是正点电荷例子；一般非匀强电场不一定服从 1/r²，但“等势面越密、场强越大”的局部判断仍成立。'));
 add(S,seg(u,.76,.9),'rule11',fprCard(340,425,585,86,['相邻等势面：ΔU 相同','间距小 → 局部 E 大；间距大 → 局部 E 小','非匀强电场只做局部、定性判断'],'严格关系要用很小的间隔取极限，高中先掌握定性结论。'));
 add(S,seg(u,.9,1),'note11',fprText(340,510,'电场线密 ↔ 等差等势面密 ↔ 场强大','th','三个“密”描述的是同一个场强强弱趋势。'));
});
step(13,'回顾本节：匀强电场中 UAB=Ed，d 是沿场强方向的投影距离；E=UAB/d 表示单位距离上的电势降低；1 V/m=1 N/C；场强方向是电势降低最快的方向；非匀强电场中，等差等势面越密处场强越大。下面到实验台拖动斜向两点验证。',(S,u)=>{
 fprWipe(S,u);
 const cards=[
  ['核心公式','UAB = Ed','仅匀强电场定量使用'],
  ['d 的含义','沿 E 方向的投影','不是任意直线距离'],
  ['反向写法','E = UAB/d','单位距离电势降低'],
  ['单位','1 V/m = 1 N/C','两种写法等价'],
  ['方向','E 方向','电势降低最快'],
  ['非匀强电场','等差等势面越密','场强越大']
 ];
 const pos=[[176,106],[504,106],[176,235],[504,235],[176,364],[504,364]];
 cards.forEach((c,i)=>add(S,seg(u,.07+i*.065,.24+i*.065),'sum12'+i,fprCard(pos[i][0],pos[i][1],288,88,c,'本节第 '+(i+1)+' 个核心结论。')));
 add(S,seg(u,.58,.82),'go12',fprText(340,474,'到实验台：拖动 A、B，尤其是斜向放置，观察投影 d、UAB 和 E','th','再调节场强，看等差等势线为什么变密或变疏。'));
 add(S,seg(u,.84,1),'tiny12',fprText(340,516,'实验台中的绿色圆环是 A，橙色圆环是 B，紫色虚线表示 A→B 的位移，琥珀色箭头表示沿场强方向的投影','ts','为避免歧义，实验台读数同时给有符号 dAB 和距离大小 |dAB|。'));
});
