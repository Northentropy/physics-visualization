/* 涡流、电磁阻尼和电磁驱动 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
const ED_RED='#dc2626',ED_BLUE='#2563eb',ED_METAL='#94a3b8',ED_B='#0891b2',ED_CUR='#7c3aed',ED_MOVE='#ea580c',ED_GRAY='#64748b',ED_HEAT='#b91c1c',ED_GREEN='#059669',ED_COIL='#d97706';
function edHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('edArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':edHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('edLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||[];
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
   const x=a[0]+(p[b][0]-a[0])*r,y=a[1]+(p[b][1]-a[1])*r;
   s+=edHead(x,y,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('edCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 const hh=Math.max(it.h||0,(n-1)*gap+34);
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-hh/2}" width="${it.w}" height="${hh}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('edTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cw=it.w/it.cols.length,rh=it.h/it.rows.length;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(let c=1;c<it.cols.length;c++)s+=`<line x1="${x+c*cw}" y1="${y}" x2="${x+c*cw}" y2="${y+it.h}" stroke="var(--border)"/>`;
 for(let r=1;r<it.rows.length;r++)s+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+it.w}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 it.rows.forEach((row,r)=>row.forEach((cell,c)=>{s+=T(x+c*cw+cw/2,y+r*rh+rh/2,cell,r===0?'th':'ts')}));
 if(it.title)s+=T(it.x,y-14,it.title,'th');
 return s+'</g>';
});
/* 涡旋电流环：椭圆 + 沿环箭头；dir cw/ccw 按画面方向；strength 0~1 控制透明度与线宽。 */
registerType('edEddy',(it,T,o,tp)=>{
 const rx=it.rx||40,ry=it.ry||28,st=Math.max(.12,Math.min(1,it.strength??1));
 const w=it.width||(1.6+2.6*st),col=it.color||ED_CUR;
 let s=`<g${o}${tp} opacity="1"><ellipse cx="${it.x}" cy="${it.y}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${.35+.6*st}"/>`;
 const n=it.n??2;
 for(let k=0;k<n;k++){
  const a=(it.phase??0)+k*2*Math.PI/n;
  const px=it.x+rx*Math.cos(a),py=it.y+ry*Math.sin(a);
  const tangent=Math.atan2(ry*Math.cos(a),-rx*Math.sin(a));
  const ang=it.dir==='cw'?tangent:tangent+Math.PI;
  s+=edHead(px,py,ang,col,5+2.5*st);
 }
 if(it.label)s+=T(it.x,it.y+ry+16,it.label,'ts');
 return s+'</g>';
});
/* 金属块：solid 整块 / laminated 叠片（横向薄片）。heat 0~1 发热红晕。 */
registerType('edBlock',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 let s=`<g${o}${tp}>`;
 if(it.heat)s+=`<rect x="${x-6}" y="${y-6}" width="${it.w+12}" height="${it.h+12}" rx="14" fill="${ED_HEAT}" opacity="${(.1+.3*it.heat).toFixed(2)}"/>`;
 s+=`<rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="8" fill="${it.fill||'#cbd5e1'}" opacity="${it.metalOp??.55}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
 if(it.laminated){
  const n=it.sheets||7;
  for(let i=1;i<n;i++){
   const yy=y+it.h*i/n;
   s+=`<line x1="${x+2}" y1="${yy}" x2="${x+it.w-2}" y2="${yy}" stroke="var(--surface)" stroke-width="${it.gapW||3.4}"/><line x1="${x+2}" y1="${yy}" x2="${x+it.w-2}" y2="${yy}" stroke="${ED_GRAY}" stroke-width=".8" opacity=".6"/>`;
  }
 }
 if(it.label)s+=T(it.x,it.y+it.h/2+17,it.label,'ts');
 return s+'</g>';
});
/* 磁场区域：矩形区域内画 ⊗（into）或 ⊙（out）或方向箭头。 */
registerType('edField',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="6" fill="${ED_B}" opacity=".07" stroke="${ED_B}" stroke-width="1.2" stroke-dasharray="6 5"/>`;
 const nx=Math.max(2,Math.floor(it.w/58)),ny=Math.max(2,Math.floor(it.h/52));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const xx=x+it.w*(i+.5)/nx,yy=y+it.h*(j+.5)/ny;
  if(it.dir==='in'){
   s+=`<line x1="${xx-5}" y1="${yy-5}" x2="${xx+5}" y2="${yy+5}" stroke="${ED_B}" stroke-width="2" opacity=".8"/><line x1="${xx+5}" y1="${yy-5}" x2="${xx-5}" y2="${yy+5}" stroke="${ED_B}" stroke-width="2" opacity=".8"/>`;
  }else if(it.dir==='out'){
   s+=`<circle cx="${xx}" cy="${yy}" r="6.5" fill="none" stroke="${ED_B}" stroke-width="1.8" opacity=".8"/><circle cx="${xx}" cy="${yy}" r="2" fill="${ED_B}" opacity=".8"/>`;
  }
 }
 if(it.label)s+=T(it.x,y-13,it.label,'ts');
 return s+'</g>';
});
/* 线圈截面（螺线管侧视）：一串圆，表示通变化电流的线圈。 */
registerType('edCoil',(it,T,o,tp)=>{
 const n=it.n||5,x0=it.x-(n-1)*(it.gap||16)/2;
 let s=`<g${o}${tp}>`;
 for(let i=0;i<n;i++)s+=`<circle cx="${x0+i*(it.gap||16)}" cy="${it.y}" r="${it.r||9}" fill="none" stroke="${it.color||ED_COIL}" stroke-width="3.4"/>`;
 if(it.label)s+=T(it.x,it.y+(it.r||9)+18,it.label,'ts');
 return s+'</g>';
});
/* 摆：pivot 支点、杆、摆片（矩形），angle 弧度（0 竖直向下，正号向右）。 */
registerType('edPend',(it,T,o,tp)=>{
 const L=it.len||120,px=it.x+Math.sin(it.angle)*L,py=it.y+Math.cos(it.angle)*L;
 const pw=it.pw||54,ph=it.ph||64;
 let s=`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="5" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2"/><line x1="${it.x}" y1="${it.y}" x2="${px}" y2="${py}" stroke="${ED_GRAY}" stroke-width="4" stroke-linecap="round"/>`;
 const rot=it.angle*180/Math.PI;
 s+=`<g transform="rotate(${rot} ${px} ${py})"><rect x="${px-pw/2}" y="${py-ph/2}" width="${pw}" height="${ph}" rx="5" fill="#cbd5e1" opacity=".8" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 if(it.slotted){
  for(let i=-1;i<=1;i++)s+=`<rect x="${px+i*16-3}" y="${py-ph/2+7}" width="6" height="${ph-14}" rx="3" fill="var(--surface1)" stroke="${ED_GRAY}" stroke-width="1"/>`;
 }
 s+=`</g>`;
 if(it.label)s+=T(px,py+ph/2+17,it.label,'ts');
 return s+'</g>';
});
/* 蹄形磁体两极（上下）夹铝框：转动演示。frame 角、magnet 角各画方向箭头。 */
registerType('edSpinDemo',(it,T,o,tp)=>{
 const x=it.x,y=it.y,R=it.r||72;
 let s=`<g${o}${tp}>`;
 /* 上下磁极 */
 const ma=it.magnetAngle||0;
 s+=`<g transform="rotate(${ma*180/Math.PI} ${x} ${y})"><rect x="${x-30}" y="${y-R-26}" width="60" height="34" rx="6" fill="${ED_RED}" opacity=".88"/><rect x="${x-30}" y="${y+R-8}" width="60" height="34" rx="6" fill="${ED_BLUE}" opacity=".88"/><text x="${x}" y="${y-R-9}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="13" font-weight="700">N</text><text x="${x}" y="${y+R+9}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="13" font-weight="700">S</text></g>`;
 /* 磁极间磁场线随磁体一起旋转 */
 let fld='';
 for(const xx of [-14,0,14])fld+=`<line x1="${x+xx}" y1="${y-R+10}" x2="${x+xx}" y2="${y+R-10}" stroke="${ED_B}" stroke-width="1.6" opacity=".38"/>`;
 s+=`<g transform="rotate(${ma*180/Math.PI} ${x} ${y})">${fld}</g>`;
 /* 铝框：镂空线框（闭合导体框），按 frameAngle 旋转窄宽 */
 const fa=it.frameAngle||0,fw=Math.abs(Math.cos(fa))*46+6;
 s+=`<rect x="${x-fw/2}" y="${y-44}" width="${fw}" height="88" rx="6" fill="none" stroke="${ED_METAL}" stroke-width="5.5" opacity=".95"/><rect x="${x-fw/2}" y="${y-44}" width="${fw}" height="88" rx="6" fill="none" stroke="var(--border-strong)" stroke-width="1.2"/>`;
 if(it.eddy)s+=`<ellipse cx="${x}" cy="${y}" rx="${Math.max(8,fw/2-5)}" ry="30" fill="none" stroke="${ED_CUR}" stroke-width="2.6" opacity=".8"/>`;
 s+=`<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 if(it.magnetSpin){
  const a0=Math.PI*.62,a1=Math.PI*.98;
  s+=`<path d="M${x+Math.cos(a0)*(R+40)} ${y+Math.sin(a0)*(R+40)} A${R+40} ${R+40} 0 0 1 ${x+Math.cos(a1)*(R+40)} ${y+Math.sin(a1)*(R+40)}" fill="none" stroke="${ED_MOVE}" stroke-width="3"/>`;
  s+=edHead(x+Math.cos(a1)*(R+40),y+Math.sin(a1)*(R+40),a1+Math.PI/2,ED_MOVE,7);
  s+=T(x+R+44,y+R+30,'磁体转动','ts');
 }
 if(it.label)s+=T(x,y+R+52,it.label,'ts');
 return s+'</g>';
});
function edWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function edPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function edText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function edCard(x,y,w,h,rows,tip,extra={}){return{type:'edCard',x,y,w,h,rows,tip,...extra}}
function edArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'edArrow',x1,y1,x2,y2,color,label,tip,...extra}}

chapter('1 · 感生电场与涡流');
step(12,'麦克斯韦认为：磁场变化时会在空间激发一种电场。这种电场与静电场不同，它不是由电荷产生的，叫作感生电场。如果此刻空间存在闭合导体，导体中的自由电荷就会在感生电场的作用下定向运动，产生感应电流——由感生电场产生的感应电动势也叫感生电动势。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed0ring1',{type:'edEddy',x:230,y:250,rx:112,ry:96,dir:'cw',strength:.75,n:3,color:ED_GREEN,tip:'感生电场的电场线：环绕变化磁场的闭合曲线。'},.3,.5);
 edPut(S,u,'ed0ring2',{type:'edEddy',x:230,y:250,rx:76,ry:62,dir:'cw',strength:.6,n:2,color:ED_GREEN},.36,.54);
 edPut(S,u,'ed0b',{type:'edField',x:230,y:250,w:96,h:96,dir:'in',tip:'变化的磁场（俯视，垂直纸面向内）。'},.12,.3);
 edPut(S,u,'ed0blab',edText(230,250,'B 变化','tm'),.3,.42);
 edPut(S,u,'ed0elab',edText(230,378,'感生电场线（闭合环形）','ts','电场线绕变化磁场成闭合环。'),.48,.62);
 edPut(S,u,'ed0def',edCard(520,140,270,120,['感生电场（书页35）','磁场变化时会在空间','激发一种电场','不是由电荷产生的','与静电场不同'],'教材原文。',{stroke:ED_GREEN}),.14,.34);
 edPut(S,u,'ed0use',edCard(520,300,270,100,['它怎样产生电流','空间存在闭合导体时','自由电荷在感生电场作用下','定向运动 → 感应电流'],'此时的感应电动势也叫感生电动势。'),.44,.64);
 edPut(S,u,'ed0note',edText(340,500,'注意：感生电场不需要导体就存在；导体只是把它的作用“显形”','tm'),.72,.92);
});
step(13,'电子感应加速器就是利用感生电场使电子加速的设备（图2.3-1）：上、下电磁铁磁极之间有一个环形真空室，电子在真空室中做圆周运动。磁场方向由下向上；从上向下看，电子沿逆时针方向运动。电子带负电，受力方向与电场方向相反，所以使电子加速的感生电场应沿顺时针方向。根据楞次定律，要产生顺时针方向的感生电场，磁场应该由弱变强，电磁铁线圈中的电流由小变大。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed0aring',{type:'edEddy',x:230,y:250,rx:96,ry:96,dir:'cw',strength:.85,n:3,color:ED_GREEN,tip:'俯视：感生电场沿顺时针方向。'},.3,.5);
 const ringPts=[];for(let k=0;k<=24;k++){const a=k/24*2*Math.PI;ringPts.push([230+96*Math.cos(a),250+96*Math.sin(a)])}
 edPut(S,u,'ed0vac',{type:'edLines',lines:[ringPts],color:'#94a3b8',width:7,lineOp:.5,tip:'环形真空室（俯视）：电子在其中做圆周运动。'},.16,.3);
 edPut(S,u,'ed0e1',{type:'dot',x:230+96,y:250,fill:ED_BLUE,tip:'电子（带负电）：沿逆时针方向运动并被加速。'},.44,.58);
 edPut(S,u,'ed0e2',{type:'dot',x:230+96*Math.cos(2.1),y:250+96*Math.sin(2.1),fill:ED_BLUE},.46,.6);
 edPut(S,u,'ed0e3',{type:'dot',x:230+96*Math.cos(4.2),y:250+96*Math.sin(4.2),fill:ED_BLUE},.48,.62);
 edPut(S,u,'ed0emo',edArrow(340,180,326,146,ED_BLUE,'电子逆时针','电子运动方向（俯视逆时针）。',{width:3,lx:4,ly:-8}),.56,.72);
 edPut(S,u,'ed0blab',edText(230,236,'B 向上','tm'),.36,.5);edPut(S,u,'ed0blab2',edText(230,262,'由弱变强','ts'),.38,.52);
 edPut(S,u,'ed0chain',edCard(520,150,270,130,['因果链（教材书页35）','磁场向上、由弱变强','→ 感生电场顺时针（俯视）','电子带负电，受力逆电场','→ 电子沿逆时针加速'],'电磁铁线圈中的电流由小变大。',{stroke:ED_GREEN}),.2,.42);
 edPut(S,u,'ed0use2',edCard(520,340,270,90,['与本节的关系','感生电场驱动自由电荷','金属块中没有导线回路','但感生电场照样存在','→ 下一幕：涡流'],'感生电场是涡流的驱动者。'),.6,.82);
 edPut(S,u,'ed0note2',edText(340,510,'电磁铁线圈电流由小变大 → 磁场由弱变强（教材原文）','ts'),.84,.97);
});
step(12,'电磁炉的面板并不发热，铁锅放上去却迅速热起来。前两节回答了感应电流的方向和大小，但那些电流都流在现成的导线回路里。现在追问：如果变化磁场穿过的是一整块金属，没有导线回路，会发生什么？',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed1hook',edCard(340,88,600,76,['本节问题（教材书页35）','电磁炉盘面不热，铁锅却迅速发热','磁场穿过的是一整块金属锅底'],'教材本章第3节“问题”栏目。'),.06,.2);
 edPut(S,u,'ed1r1',edCard(180,252,290,98,['已有知识','磁通量变化 → 感应电流','方向：楞次定律','大小：法拉第定律'],'回顾 lenz-law 与 faraday-law。'),.22,.38);
 edPut(S,u,'ed1r2',edCard(500,252,290,98,['本节追问','没有导线回路的整块金属','电流在哪里流？','沿什么路径流？'],'金属内部有大量自由电子。'),.32,.48);
 edPut(S,u,'ed1q',{type:'edBlock',x:340,y:420,w:150,h:86,label:'一整块金属',tip:'金属块虽然不像线圈，内部却可以想象出无数闭合回路。'},.52,.68);
 edPut(S,u,'ed1qm',edText(340,378,'？','th'),.6,.74);
 edPut(S,u,'ed1note',edText(340,516,'整块金属 ≠ 绝缘体：它内部到处都能导电','tm'),.82,.96);
});
step(13,'教材图2.3-2：只要穿过导体的磁通量发生变化，导体内部就会产生感应电流。这些电流在金属内部绕成一圈圈旋涡，所以叫涡电流，简称涡流。磁场变化越快，涡流越强。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed2coil',{type:'edCoil',x:110,y:150,n:5,gap:17,r:10,label:'通入迅速变化的电流',tip:'线圈中电流随时间变化，产生变化的磁场。'},.1,.26);
 edPut(S,u,'ed2i',edArrow(60,196,160,196,ED_MOVE,'i 变化','线圈电流迅速变化。',{width:3,lx:8}),.2,.34);
 edPut(S,u,'ed2block',{type:'edBlock',x:410,y:230,w:190,h:180,label:'金属块',tip:'穿过金属块的磁通量变化时，内部产生涡流。'},.26,.42);
 for(const xx of [190,240,290])edPut(S,u,'ed2b'+xx,edArrow(xx,150,318,xx===240?150:(xx===190?170:130),ED_B,'','变化的磁场穿过金属块。',{width:3,noHead:false,lineOp:.9}),.36+ (xx-190)/500,.52+(xx-190)/500);
 edPut(S,u,'ed2blab',edText(252,112,'B 迅速变化','tm'),.48,.6);
 edPut(S,u,'ed2e1',{type:'edEddy',x:410,y:230,rx:66,ry:56,dir:'cw',strength:.95,n:3,tip:'涡流：金属内部的旋涡状感应电流。'},.56,.74);
 edPut(S,u,'ed2e2',{type:'edEddy',x:410,y:230,rx:36,ry:30,dir:'cw',strength:.7,n:2},.64,.8);
 edPut(S,u,'ed2elab',edText(560,230,'涡流','th','像水中漩涡一样的感应电流（教材图2.3-2 虚线）。'),.74,.88);
 edPut(S,u,'ed2card',edCard(180,430,300,80,['关键点','回路不在导线里','而在金属块内部','一圈一圈，像水中漩涡'],'涡电流，简称涡流 eddy current。'),.78,.94);
 edPut(S,u,'ed2note',edText(500,470,'磁场变化越快，涡流越强','tm'),.86,.98);
});
step(13,'涡流的热效应可以为人所用。真空冶炼炉：炉外线圈通入迅速变化的电流，炉内金属产生涡流、发热熔化，全过程在真空中进行，防止空气中的杂质进入金属，可以冶炼高质量合金。电磁炉也是同样道理：变化的磁场使铁锅底部产生涡流，锅迅速发热。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed3t1',edText(170,40,'真空冶炼炉（教材图2.3-3）','th'),.06,.18);
 edPut(S,u,'ed3coilL',{type:'edCoil',x:96,y:210,n:1,gap:16,r:10,tip:'炉外线圈（截面）：环绕炉内金属，通迅速变化的电流。'},.14,.28);
 edPut(S,u,'ed3coilR',{type:'edCoil',x:244,y:210,n:1,gap:16,r:10},.16,.3);
 for(const yy of [170,250]){
  edPut(S,u,'ed3cl'+yy,{type:'edCoil',x:96,y:yy,n:1,r:10},.18,.3);
  edPut(S,u,'ed3cr'+yy,{type:'edCoil',x:244,y:yy,n:1,r:10},.2,.32);
 }
 edPut(S,u,'ed3coilLab',edText(170,88,'炉外线圈（环绕炉体，通迅速变化的电流）','ts'),.3,.44);
 edPut(S,u,'ed3coilWire',{type:'edLines',lines:[[[96,150],[96,270]],[[244,150],[244,270]]],color:ED_COIL,width:2.2,dash:true,lineOp:.55,tip:'线圈绕行方向示意。'},.26,.4);
 edPut(S,u,'ed3pot1',{type:'edBlock',x:170,y:210,w:130,h:110,heat:.85,label:'炉内金属',tip:'涡流产生的热量使金属熔化。'},.26,.42);
 edPut(S,u,'ed3e1',{type:'edEddy',x:170,y:210,rx:44,ry:36,dir:'cw',strength:.9,n:2},.4,.56);
 edPut(S,u,'ed3heat',edArrow(120,160,100,128,ED_HEAT,'热','涡流的热效应。',{width:2.6,lx:-8}),.52,.66);
 edPut(S,u,'ed3c1',edCard(170,340,260,72,['优点','全过程在真空中进行','防止空气中的杂质进入','冶炼高质量合金'],'教材书页36原文。'),.6,.78);
 edPut(S,u,'ed3t2',edText(500,40,'电磁炉（教材图2.3-4）','th'),.14,.26);
 edPut(S,u,'ed3pan',{type:'edBlock',x:500,y:120,w:170,h:34,fill:'#94a3b8',heat:.7,tip:'铁锅底部：涡流在这里产生。'},.28,.44);
 edPut(S,u,'ed3e2',{type:'edEddy',x:470,y:120,rx:34,ry:9,dir:'cw',strength:.85,n:2},.42,.58);
 edPut(S,u,'ed3e3',{type:'edEddy',x:540,y:120,rx:30,ry:9,dir:'cw',strength:.85,n:2},.46,.62);
 edPut(S,u,'ed3plate',edText(500,168,'— 面板（不发热）—','tm','面板本身不发热，热的是铁锅。'),.5,.64);
 edPut(S,u,'ed3coil2',{type:'edCoil',x:500,y:210,n:6,gap:20,r:9,label:'面板下方的线圈',tip:'迅速变化的电流产生迅速变化的磁场。'},.56,.72);
 edPut(S,u,'ed3c2',edCard(500,340,260,72,['能量路径','线圈电能 → 变化磁场','→ 锅底涡流 → 内能','锅发热，面板不发热'],'教材书页36。'),.68,.86);
 edPut(S,u,'ed3note',edText(340,470,'涡流的其他利用：探雷器、安检门（涡流的磁场反过来影响线圈，仪器报警）','ts','教材书页36～37。'),.84,.97);
});
step(13,'涡流有时也有害。电动机、变压器的线圈都绕在铁芯上，铁芯中的涡流使铁芯发热，浪费能量，还可能损坏设备。减小的途径有两条：用电阻率较大的硅钢；用互相绝缘的硅钢片叠成铁芯，代替整块铁芯。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed4core',{type:'edBlock',x:180,y:210,w:160,h:170,heat:.9,label:'整块铁芯',tip:'整块铁芯内涡流回路大，发热严重。'},.1,.28);
 edPut(S,u,'ed4e',{type:'edEddy',x:180,y:210,rx:56,ry:62,dir:'cw',strength:1,n:3},.24,.4);
 edPut(S,u,'ed4bad',edText(180,120,'发热浪费能量','tm','铁芯发热浪费能量，还可能损坏电器。'),.4,.54);
 edPut(S,u,'ed4q',edText(340,215,'怎样减小涡流？','th'),.5,.62);
 edPut(S,u,'ed4way1',edCard(510,140,280,88,['途径一：增大电阻率','用硅钢做铁芯材料','同样的感应电动势下','电阻大，涡流小'],'教材书页36。',{stroke:ED_GREEN}),.6,.76);
 edPut(S,u,'ed4way2',edCard(510,284,280,118,['途径二：切断涡流回路','用互相绝缘的硅钢片','叠成铁芯','代替整块硅钢铁芯','教材图2.3-5'],'教材书页36。',{stroke:ED_GREEN}),.72,.88);
 edPut(S,u,'ed4note',edText(340,470,'两条途径常常同时使用：硅钢 + 叠片 + 片间绝缘','tm'),.86,.98);
});
step(14,'叠层方向是易错点。涡流的回路总在垂直于磁感线的平面内，所以叠压时要让磁感线平行于硅钢片平面穿过（叠压的法线方向与磁感线垂直）：涡流想绕大圈就必须穿过层层绝缘，于是被限制在单片之内，电阻大增。若磁感线垂直穿过片平面，涡流在每一片内部照样绕大圈，叠片等于白叠。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed5ok',edText(170,36,'正确：磁感线沿薄片平面','th'),.06,.18);
 edPut(S,u,'ed5core1',{type:'edBlock',x:170,y:210,w:180,h:170,laminated:true,sheets:7,tip:'硅钢片水平叠压，片间绝缘。'},.16,.32);
 for(const yy of [172,210,248])edPut(S,u,'ed5bf'+yy,{type:'edArrow',x1:88,y1:yy,x2:252,y2:yy,color:ED_B,label:'',width:2.6,lineOp:.85,tip:'磁感线沿硅钢片平面穿过。'},.3,.46);
 edPut(S,u,'ed5blab1',edText(170,132,'B 沿片平面','tm'),.42,.54);
 edPut(S,u,'ed5sm1',{type:'edEddy',x:150,y:161,rx:26,ry:7.5,dir:'cw',strength:.5,n:1,tip:'涡流被限制在单片薄层之内：回路小、电阻大。'},.54,.7);
 edPut(S,u,'ed5sm2',{type:'edEddy',x:196,y:210,rx:24,ry:7.5,dir:'cw',strength:.45,n:1},.58,.74);
 edPut(S,u,'ed5sm3',{type:'edEddy',x:150,y:259,rx:26,ry:7.5,dir:'cw',strength:.45,n:1},.62,.78);
 edPut(S,u,'ed5cut1',edText(170,296,'涡流回路被绝缘层切碎 ✓','ts'),.66,.8);
 edPut(S,u,'ed5no',edText(500,36,'错误：磁感线垂直穿过层面','th'),.1,.22);
 edPut(S,u,'ed5core2',{type:'edBlock',x:500,y:210,w:180,h:170,laminated:true,sheets:7,tip:'同样的叠片，但磁场方向错了。'},.2,.36);
 for(const xx of [460,500,540])edPut(S,u,'ed5bb'+xx,{type:'edArrow',x1:xx,y1:128,x2:xx,y2:292,color:ED_B,width:2.6,lineOp:.85,tip:'磁感线垂直穿过薄片平面。'},.36,.52);
 edPut(S,u,'ed5big',{type:'edEddy',x:500,y:186,rx:68,ry:7,dir:'cw',strength:1,n:2,tip:'磁感线垂直穿片时，涡流在每一片内部绕大圈，绝缘层不起作用。'},.56,.74);
 edPut(S,u,'ed5big2',{type:'edEddy',x:500,y:259,rx:68,ry:7,dir:'cw',strength:.9,n:2},.6,.78);
 edPut(S,u,'ed5cut2',edText(500,296,'片内照样绕大圈，叠了也白叠 ✗','ts'),.72,.86);
 edPut(S,u,'ed5card',edCard(340,420,600,76,['为什么涂绝缘漆、为什么用薄片不用整块','薄片把涡流挤进窄条，回路电阻大幅增加','绝缘漆保证片与片之间不漏电流','方向叠错，这两条都失效'],'教材书页36“互相绝缘的硅钢片叠成”。'),.78,.95);
});
step(12,'还要注意：涡流并非交变磁场的专利。磁场本身恒定不变，只要导体在磁场中运动、穿过它的磁通量发生变化，同样产生涡流。金属片进入磁场的过程就是例子——这正是下一节电磁阻尼的来源。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed6field',{type:'edField',x:430,y:230,w:270,h:250,dir:'in',label:'恒定匀强磁场 ⊗（本身不变化）',tip:'磁场恒定，但金属片进入时穿过片的磁通量仍在变化。'},.1,.28);
 edPut(S,u,'ed6plate',{type:'edBlock',x:230,y:230,w:120,h:150,label:'',tip:'金属片向右进入磁场。'},.24,.4);
 edPut(S,u,'ed6v',edArrow(230,320,310,320,ED_MOVE,'v','金属片运动方向。',{width:3.4,lx:8,ly:16}),.34,.5);
 edPut(S,u,'ed6eddy',{type:'edEddy',x:288,y:230,rx:34,ry:52,dir:'ccw',strength:.9,n:2,tip:'进入磁场的过程中，穿过片的磁通量增大，产生涡流。'},.52,.7);
 edPut(S,u,'ed6c1',edCard(160,430,270,80,['误区纠正','“只有交变磁场才有涡流”','错：恒定磁场 + 相对运动','同样产生涡流'],'pit 之一。',{stroke:ED_RED}),.68,.86);
 edPut(S,u,'ed6c2',edCard(490,430,300,80,['判据只有一个','穿过导体的磁通量是否变化','不管变化来自磁场本身','还是来自相对运动'],'电磁感应条件的直接推论。',{stroke:ED_GREEN}),.74,.92);
 edPut(S,u,'ed6note',edText(340,514,'这个涡流会带来什么后果？→ 电磁阻尼','th'),.88,.98);
});

chapter('2 · 电磁阻尼：安培力阻碍运动');
step(12,'导体在磁场中运动时，感应电流会使导体受到安培力，安培力的方向总是阻碍导体的运动，这种现象称为电磁阻尼。它不是新的定律，而是楞次定律的直接推论：感应电流的效果总要阻碍引起它的相对运动。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed7def',edCard(340,140,600,110,['电磁阻尼（教材书页37）','导体在磁场中运动时','感应电流使导体受到安培力','安培力总是阻碍导体的运动'],'教材原文。',{stroke:ED_CUR,fill:'var(--surface)'}),.1,.3);
 edPut(S,u,'ed7why',edCard(180,330,290,96,['为什么“总是阻碍”','若安培力帮助运动','导体越跑越快、电流越来越大','能量凭空产生','违反能量守恒'],'与楞次定律的能量解释一致。'),.42,.6);
 edPut(S,u,'ed7lenz',edCard(500,330,290,96,['楞次定律视角','磁通量变化 → 感应电流','感应电流的安培力','阻碍相对运动','“阻碍变化”的又一表现'],'贯穿本节的主线。',{stroke:ED_GREEN}),.52,.7);
 edPut(S,u,'ed7note',edText(340,480,'方向判断不用背：先判感应电流，再用左手定则判安培力','tm'),.78,.94);
});
step(14,'教材“思考与讨论”：单匝线圈落入磁场。图示位置线圈正在进入磁场，向纸内的磁通量增大，感应电流为逆时针；左右两边所受安培力沿水平方向、相互抵消，底边在磁场中载流受安培力向上，与下落方向相反——线圈的下落受到阻碍。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed8field',{type:'edField',x:245,y:330,w:340,h:150,dir:'in',label:'',tip:'教材图2.3-7：匀强磁场垂直纸面向内。'},.08,.24);
 edPut(S,u,'ed8flab',edText(245,420,'匀强磁场 ⊗ 垂直纸面向内（教材图2.3-7）','ts'),.14,.26);
 /* 线圈：宽100 高110，下边在磁场内，上边在磁场外；逆时针电流（左下、底右、右上、顶左）。 */
 const x1=195,x2=295,ytop=205,ybot=315;
 edPut(S,u,'ed8coil',{type:'edLines',lines:[[[x1,ytop],[x1,ybot],[x2,ybot],[x2,ytop],[x1,ytop]]],color:ED_COIL,width:4.5,tip:'单匝线圈正在下落，下边已进入磁场。',arrowFracs:[.5],headSize:0},.22,.38);
 edPut(S,u,'ed8i1',edArrow(x1,ytop+30,x1,ybot-14,ED_CUR,'','线圈左边电流向下。',{width:3}),.4,.55);
 edPut(S,u,'ed8i3',edArrow(x1+14,ybot,x2-14,ybot,ED_CUR,'','下边（磁场中）电流向右。',{width:3.2}),.46,.61);
 edPut(S,u,'ed8i2',edArrow(x2,ybot-14,x2,ytop+30,ED_CUR,'','线圈右边电流向上。',{width:3}),.42,.57);
 edPut(S,u,'ed8ilab',edText(x1-24,(ytop+ybot)/2,'I','tm'),.5,.62);
 edPut(S,u,'ed8ccw',edText(245,262,'逆时针','ts','俯视纸面，感应电流为逆时针方向。'),.52,.66);
 edPut(S,u,'ed8v',edArrow(120,180,120,243,ED_MOVE,'v 下落','线圈下落方向。',{width:3.4,lx:8}),.44,.58);
 edPut(S,u,'ed8f',edArrow(245,352,245,320,ED_RED,'F 向上','底边在磁场中载流受安培力，左手定则判定向上，作用在底边上，与下落方向相反。',{width:4,lx:10,ly:6}),.62,.8);
 edPut(S,u,'ed8fh1',edArrow(171,300,191,300,ED_GRAY,'','左侧边在磁场中的部分受水平向右的安培力。',{width:2.4,headSize:5.5}),.66,.8);
 edPut(S,u,'ed8fh2',edArrow(319,300,299,300,ED_GRAY,'','右侧边在磁场中的部分受水平向左的安培力，与左侧抵消。',{width:2.4,headSize:5.5}),.68,.82);
 edPut(S,u,'ed8fhlab',edText(245,388,'两侧水平安培力相互抵消','ts'),.74,.88);
 edPut(S,u,'ed8card',edCard(540,150,250,120,['分析四步','磁通量向内、增大','→ 感应电流逆时针','→ 载流边受安培力向上','→ 阻碍下落'],'教材书页37思考与讨论。'),.7,.88);
 edPut(S,u,'ed8note',edText(340,500,'机械能 → 电能 → 内能：下落减速不是“被吸住”，是能量被转走','tm'),.86,.98);
});
step(13,'把导体做成摆片，效果肉眼可见：完整铝片摆进磁场，进出磁场时涡流受安培力，摆动迅速衰减停下来；换成开口（开槽）铝片，槽缝切断涡流回路，涡流大大减弱，摆动几乎不受影响。有没有闭合回路，是电磁阻尼的灵魂。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed9t1',edText(170,24,'完整铝片','th'),.06,.16);
 edPut(S,u,'ed9t2',edText(500,24,'开口（开槽）铝片','th'),.1,.2);
 edPut(S,u,'ed9gap1',{type:'edField',x:170,y:290,w:130,h:170,dir:'in',label:'磁极间隙 ⊗',tip:'铝片每次进出磁场区域都受到阻尼。'},.1,.26);
 edPut(S,u,'ed9p1',{type:'edPend',x:170,y:45,len:210,angle:.3,pw:56,ph:80,tip:'完整铝片内涡流回路畅通；图示为正在进入磁场的瞬间。'},.2,.38);
 edPut(S,u,'ed9e1',{type:'edEddy',x:228,y:246,rx:17,ry:23,dir:'ccw',strength:.95,n:2,tip:'进入⊗磁场时磁通量增大，涡流为逆时针（离开磁场时反转）。'},.38,.54);
 edPut(S,u,'ed9v1',edArrow(238,286,296,290,ED_MOVE,'v','摆动方向。',{width:3,lx:6}),.46,.6);
 edPut(S,u,'ed9f1',edArrow(262,214,196,210,ED_RED,'F 阻碍','安培力阻碍运动。',{width:3.6,lx:-92,ly:-4}),.54,.7);
 edPut(S,u,'ed9stop',edCard(170,462,250,66,['结果','一两次之内就停住','像被“黏”在磁场里'],'电磁阻尼的直观演示。',{stroke:ED_RED}),.62,.8);
 edPut(S,u,'ed9gap2',{type:'edField',x:500,y:290,w:130,h:170,dir:'in',label:'磁极间隙 ⊗'},.16,.32);
 edPut(S,u,'ed9p2',{type:'edPend',x:500,y:45,len:210,angle:.3,pw:56,ph:80,slotted:true,tip:'槽缝切断涡流回路，涡流大减。'},.28,.46);
 edPut(S,u,'ed9e2',{type:'edEddy',x:558,y:246,rx:6,ry:8,dir:'ccw',strength:.3,n:1,tip:'槽缝里只剩很小很弱的涡流。'},.48,.62);
 edPut(S,u,'ed9v2',edArrow(568,286,626,290,ED_MOVE,'v','同样的摆动。',{width:3,lx:6}),.52,.66);
 edPut(S,u,'ed9go',edCard(500,462,250,66,['结果','摆动持续很久','几乎不受磁场影响'],'回路被切断 → 涡流弱 → 阻尼弱。',{stroke:ED_GREEN}),.68,.86);
 edPut(S,u,'ed9note',edText(340,526,'对比实验的灵魂：同样的铝、同样的磁场，只差“回路通不通”','th'),.86,.98);
});
step(13,'电磁阻尼有大用。磁电式仪表的线圈绕在铝框骨架上，指针固定在铝框上（图2.3-8）：线圈通电转动时，铝框在磁场中产生涡流，涡流的安培力阻碍转动，指针迅速稳定下来，不来回晃。运输微安表时要用导线连接两个接线柱（做一做），也是用电磁阻尼保护表针。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed10c1',edCard(170,150,260,132,['磁电式仪表（图2.3-8）','线圈绕在铝框骨架上','指针固定在铝框上','铝框也是导体','随线圈一起在磁场中转动'],'与第一章电流表结构呼应。'),.08,.26);
 edPut(S,u,'ed10c2',edCard(170,322,260,152,['阻尼怎样产生','铝框是导体，随线圈转动','穿过铝框的磁通量变化','→ 铝框中产生涡流','→ 安培力阻碍转动','指针迅速稳定不晃动'],'教材书页37。',{stroke:ED_GREEN}),.3,.5);
 edPut(S,u,'ed10c3',edCard(500,170,280,128,['做一做（书页38）','用手晃动微安表表壳','表针大幅摆动','用导线连接两个接线柱再晃','摆动明显变小'],'教材“做一做”实验。'),.5,.68);
 edPut(S,u,'ed10c4',edCard(500,336,280,132,['为什么','接线柱连通 → 闭合回路','线圈随表针摆动 → 磁通变化','→ 线圈中产生感应电流','→ 安培力阻碍运动（电磁阻尼）','运输时总要短接保护表针'],'教材书页38。',{stroke:ED_GREEN}),.66,.84);
 edPut(S,u,'ed10note',edText(340,500,'同一个原理：回路闭合才有明显阻尼——和阻尼摆完全一致的物理','tm'),.86,.98);
});

chapter('3 · 电磁驱动：磁场拖着导体跑');
step(13,'反过来，让磁场动起来会怎样？教材演示（图2.3-10）：铝框放在蹄形磁体两极间，可以绕轴自由转动。转动磁体，磁场相对铝框运动，铝框中产生感应电流，感应电流的安培力拖着铝框跟着转起来——这就是电磁驱动。',(S,u)=>{
 edWipe(S,u);
 const ma=E(seg(u,.3,.9))*Math.PI*1.5;
 edPut(S,u,'ed10spin',{type:'edSpinDemo',x:270,y:250,r:80,magnetAngle:ma*.28,frameAngle:ma*.1,eddy:true,magnetSpin:true,label:'铝框跟着磁体转起来',tip:'教材图2.3-10 演示。'},.1,.9);
 edPut(S,u,'ed10why1',edCard(530,130,260,88,['因果链','磁场相对铝框运动','→ 铝框磁通量变化','→ 感应电流','→ 安培力拖动铝框'],'教材书页38。'),.3,.48);
 edPut(S,u,'ed10def',edCard(530,280,260,96,['电磁驱动（教材原文）','磁场相对于导体转动时','导体中产生感应电流','安培力使导体运动起来'],'书页38。',{stroke:ED_CUR,fill:'var(--surface)'}),.52,.7);
 edPut(S,u,'ed10note',edText(340,500,'注意方向：安培力仍是“阻碍相对运动”——只是这次表现为拖动','tm'),.78,.94);
});
step(13,'铝框能追上磁体吗？不能。如果铝框和磁体转得一样快，两者之间就没有相对运动，磁通量不再变化，感应电流消失，驱动力也就消失。所以铝框转速总要比磁体慢一些，靠这点转速差维持感应电流。交流感应电动机就是利用电磁驱动：三个线圈接三相电源产生旋转磁场，拖动转子转动，把电能转化成机械能。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed11chain1',edCard(170,105,270,78,['假设：铝框追上磁体','两者一样快','没有相对运动'],'反证法。'),.08,.24);
 edPut(S,u,'ed11a1',edArrow(170,148,170,172,ED_GRAY,'','',{width:2.4}),.24,.34);
 edPut(S,u,'ed11chain2',edCard(170,209,270,78,['磁通量不再变化','感应电流消失','驱动力消失'],'电磁驱动的条件消失。'),.32,.48);
 edPut(S,u,'ed11a2',edArrow(170,252,170,276,ED_GRAY,'','',{width:2.4}),.48,.58);
 edPut(S,u,'ed11chain3',edCard(170,322,270,90,['结论','铝框必定慢一些','靠转速差维持电流','转速差大 → 电流大 → 力大'],'滑差：感应电动机的核心概念。',{stroke:ED_RED}),.56,.76);
 edPut(S,u,'ed11motor',{type:'edSpinDemo',x:520,y:215,r:74,magnetAngle:1.1,frameAngle:.9,eddy:true,magnetSpin:true,label:'旋转磁场拖动导线框',tip:'教材图2.3-11 产生旋转磁场的装置。'},.62,.8);
 edPut(S,u,'ed11c',edCard(520,404,280,90,['交流感应电动机（图2.3-11/12）','三个线圈接三相电源','产生旋转磁场','导线框跟随转动：电能 → 机械能'],'教材书页38。',{stroke:ED_GREEN}),.76,.94);
});
step(13,'收束全节：涡流是整块金属中的旋涡状感应电流；利用它的热效应（电磁炉、真空冶炼炉），防止它的浪费（硅钢、叠片绝缘）。电磁阻尼和电磁驱动是同一枚硬币的两面——感应电流的安培力总是阻碍相对运动，区别只在是导体动还是磁场动。到实验台亲手验证吧。',(S,u)=>{
 edWipe(S,u);
 edPut(S,u,'ed12table',{type:'edTable',x:340,y:215,w:620,h:240,cols:['','','',''],rows:[
  ['现象','条件','效果','例子'],
  ['涡流热效应','穿过金属的磁通量变化','电能 → 内能','电磁炉、真空冶炼炉'],
  ['电磁阻尼','导体在磁场中运动','安培力阻碍导体运动','磁电式仪表铝框'],
  ['电磁驱动','磁场相对导体运动','安培力拖动导体运动','交流感应电动机']
 ],title:'三种现象一张表',tip:'教材书页36～38。'},.1,.34);
 edPut(S,u,'ed12lenz',edCard(340,400,600,72,['楞次定律视角（本节主线）','感应电流的安培力总是阻碍相对运动','阻尼：导体动 → 被减速；驱动：磁场动 → 导体被拖着跟','“阻碍”二字统一全节'],'贯穿 lenz-law → faraday-law → 本节。',{stroke:ED_GREEN}),.5,.7);
 edPut(S,u,'ed12warn',edCard(170,490,270,56,['记牢','涡流不只在交变磁场才有','回路通不通决定效果强弱'],'pit 复习。',{stroke:ED_RED}),.74,.9);
 edPut(S,u,'ed12go',edCard(500,490,280,56,['下一步','到实验台切换三种情境','重点做开口/完整对比'],'任务卡引导探究。'),.78,.94);
});
