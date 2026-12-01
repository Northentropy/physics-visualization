/* 楞次定律 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
const LZ_RED='#dc2626',LZ_BLUE='#2563eb',LZ_COIL='#d97706',LZ_B='#0891b2',LZ_BI='#059669',LZ_MOVE='#ea580c',LZ_GRAY='#64748b',LZ_INK='#7c3aed';
function lzHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('lzArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':lzHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('lzLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=lzHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('lzCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('lzMagnetV',(it,T,o,tp)=>{
 /* x 为中心，y 为磁铁底端。poleDown 是朝向线圈的下端磁极。 */
 const x=it.x-it.w/2,y=it.y-it.h,mid=it.y-it.h/2;
 const bottomN=it.poleDown==='N';
 const topColor=bottomN?LZ_BLUE:LZ_RED,botColor=bottomN?LZ_RED:LZ_BLUE;
 const topLab=bottomN?'S':'N',botLab=bottomN?'N':'S';
 const wt=(xx,yy,s)=>`<text x="${xx}" y="${yy}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="13" font-weight="700">${s}</text>`;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h/2}" rx="5" fill="${topColor}" opacity=".9"/><rect x="${x}" y="${mid}" width="${it.w}" height="${it.h/2}" rx="5" fill="${botColor}" opacity=".9"/><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="5" fill="none" stroke="var(--border-strong)" stroke-width="1.3"/>${wt(it.x,y+it.h*.25,topLab)+wt(it.x,y+it.h*.75,botLab)}${it.label?T(it.x,it.y+16,it.label,'ts'):''}</g>`;
});
registerType('lzCoilV',(it,T,o,tp)=>{
 /* 竖直轴线线圈的侧视示意；current 的 cw/ccw 一律按俯视理解。 */
 let s=`<g${o}${tp}><rect x="${it.x-it.w/2+7}" y="${it.y-it.h/2}" width="${it.w-14}" height="${it.h}" rx="12" fill="#eab308" opacity=".22" stroke="var(--border-strong)"/>`;
 for(let j=0;j<4;j++){
  const yy=it.y-it.h/2+10+j*(it.h-20)/3;
  s+=`<ellipse cx="${it.x}" cy="${yy}" rx="${it.w/2}" ry="${it.w*.13}" fill="none" stroke="${it.color||LZ_COIL}" stroke-width="${it.width||4}" stroke-linecap="round"/>`;
  if(it.current){
   const dir=it.current==='cw'?1:-1,xx=it.x+it.w/2,ang=dir>0?Math.PI/2:-Math.PI/2;
   s+=lzHead(xx,yy,ang,it.iColor||LZ_INK,5.5);
  }
 }
 s+=`<circle cx="${it.x-it.w/2}" cy="${it.y}" r="4" fill="${it.color||LZ_COIL}"/><circle cx="${it.x+it.w/2}" cy="${it.y}" r="4" fill="${it.color||LZ_COIL}"/>`;
 if(it.current)s+=T(it.x,it.y+it.h/2+18,it.current==='cw'?'俯视顺时针':'俯视逆时针','ts');
 if(it.label)s+=T(it.x,it.y-it.h/2-14,it.label,'ts');
 return s+'</g>';
});
registerType('lzRingTop',(it,T,o,tp)=>{
 const r=it.r||48,dir=it.dir;
 let s=`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="none" stroke="${it.color||LZ_COIL}" stroke-width="4"/>`;
 if(dir){
  const a=dir==='cw'?Math.PI/2:-Math.PI/2;
  s+=lzHead(it.x+r,it.y,a,it.iColor||LZ_INK,8);
  s+=T(it.x,it.y+r+19,dir==='cw'?'俯视顺时针':'俯视逆时针','ts');
 }
 if(it.field==='up')s+=`<circle cx="${it.x}" cy="${it.y}" r="13" fill="none" stroke="${it.fieldColor||LZ_BI}" stroke-width="2.4"/><circle cx="${it.x}" cy="${it.y}" r="3.5" fill="${it.fieldColor||LZ_BI}"/>`;
 if(it.field==='down')s+=`<circle cx="${it.x}" cy="${it.y}" r="13" fill="none" stroke="${it.fieldColor||LZ_B}" stroke-width="2.4"/><line x1="${it.x-6}" y1="${it.y-6}" x2="${it.x+6}" y2="${it.y+6}" stroke="${it.fieldColor||LZ_B}" stroke-width="2.4"/><line x1="${it.x+6}" y1="${it.y-6}" x2="${it.x-6}" y2="${it.y+6}" stroke="${it.fieldColor||LZ_B}" stroke-width="2.4"/>`;
 if(it.field)s+=T(it.x,it.y-r-15,it.field==='up'?'磁场向上 ⊙':'磁场向下 ⊗','tiny');
 if(it.label)s+=T(it.x,it.y+4,it.label,'tm');
 return s+'</g>';
});
registerType('lzGalvo',(it,T,o,tp)=>{
 const r=it.r||32,def=Math.max(-1,Math.min(1,it.def||0)),a=-Math.PI/2+def*.68;
 const x2=it.x+Math.cos(a)*r*.68,y2=it.y+Math.sin(a)*r*.68;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${it.x-r*.72} ${it.y+r*.25} A${r*.76} ${r*.76} 0 0 1 ${it.x+r*.72} ${it.y+r*.25}" fill="none" stroke="var(--muted)" stroke-width="2"/><line x1="${it.x-r*.48}" y1="${it.y+r*.22}" x2="${it.x+r*.48}" y2="${it.y+r*.22}" stroke="var(--muted)" stroke-width="1.6"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/><circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${T(it.x-r*.56,it.y+r*.36,'−','tm')+T(it.x,it.y+r*.39,'0','tiny')+T(it.x+r*.56,it.y+r*.36,'+','tm')}${it.label?T(it.x,it.y+r+17,it.label,'ts'):''}</g>`;
});
/* 四种实验组合的小卡片由一组独立对象拼成，便于时间线检查。 */
function lzCaseObjects(prefix,x,y,w,h,name,poleDown,motion,current,note){
 const cx=x+w/2,magBottom=y+67,coilY=y+105;
 const movingDown=motion==='in';
 return [
  [prefix+'box',{type:'lzCard',x:cx,y:y+h/2,w:w,h:h,rows:[''],stroke:'var(--border-strong)',fill:'var(--surface1)'}],
  [prefix+'name',{type:'text',x:cx,y:y+18,s:name,c:'th',tip:note}],
  [prefix+'mag',{type:'lzMagnetV',x:cx,y:magBottom+11,w:24,h:46,poleDown:poleDown,tip:'朝线圈的一端是'+poleDown+'极。'}],
  [prefix+'move',{type:'lzArrow',x1:cx+w/2-18,y1:y+28,x2:cx+w/2-18,y2:y+(movingDown?58:8),color:LZ_MOVE,width:2.4,tip:movingDown?'磁极向线圈插入。':'磁极从线圈中拔出。'}],
  [prefix+'coil',{type:'lzCoilV',x:cx,y:coilY,w:56,h:38,current:current,tip:'线圈与电流计组成闭合回路。'}],
  [prefix+'cur',{type:'text',x:cx,y:y+h-18,s:current==='ccw'?'感应电流：俯视逆时针；右偏':'感应电流：俯视顺时针；左偏',c:'ts',tip:'教材图2.1-1对应的电流方向；偏转按本页“右偏=俯视逆时针”的接线约定。'}]
 ];
}
registerType('lzTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cw=it.w/it.cols.length,rh=it.h/it.rows.length;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(let c=1;c<it.cols.length;c++)s+=`<line x1="${x+c*cw}" y1="${y}" x2="${x+c*cw}" y2="${y+it.h}" stroke="var(--border)"/>`;
 for(let r=1;r<it.rows.length;r++)s+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+it.w}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 it.rows.forEach((row,r)=>row.forEach((cell,c)=>{s+=T(x+c*cw+cw/2,y+r*rh+rh/2,cell,r===0?'th':'ts')}));
 if(it.title)s+=T(it.x,y-14,it.title,'th');
 return s+'</g>';
});
registerType('lzRodScene',(it,T,o,tp)=>{
 /* 水平导轨与右移导体棒：B 向纸内，面积增大，感应电流逆时针，棒中电流向上。 */
 const x=it.x,y=it.y,w=it.w,h=it.h,rodX=x+w*(it.frac??.68);
 let s=`<g${o}${tp}>`;
 for(let xx=x+32;xx<x+w-20;xx+=46)for(let yy=y+26;yy<y+h-20;yy+=38)s+=T(xx,yy,'×','th');
 s+=`<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="${y+h}" x2="${x+w}" y2="${y+h}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y+h}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>`;
 s+=`<line x1="${rodX}" y1="${y}" x2="${rodX}" y2="${y+h}" stroke="${LZ_COIL}" stroke-width="7" stroke-linecap="round"/>`;
 s+=lzHead(rodX,y+h*.28,-Math.PI/2,LZ_INK,8)+T(rodX+18,y+h*.24,'I','tm','start');
 s+=`<line x1="${rodX+10}" y1="${y-18}" x2="${rodX+48}" y2="${y-18}" stroke="${LZ_MOVE}" stroke-width="3" stroke-linecap="round"/>`+lzHead(rodX+54,y-18,0,LZ_MOVE,8)+T(rodX+32,y-34,'v','tm');
 if(it.area){s+=`<rect x="${x+4}" y="${y+4}" width="${rodX-x-4}" height="${h-8}" fill="${LZ_BI}" opacity=".08"/>`;s+=T(x+24,y-18,'回路面积增大','ts','start')}
 s+=T(x+w/2,y+h+22,it.label||'匀强磁场垂直纸面向内','ts');
 return s+'</g>';
});
registerType('lzHand',(it,T,o,tp)=>{
 /* 右手定则的示意手型：四指向上、拇指向右，与右侧导体棒例子同向。 */
 const x=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 const heights=[72,88,82,64];
 for(let i=0;i<4;i++){
  const fx=x-33+i*22,hh=heights[i];
  s+=`<rect x="${fx-7}" y="${y-hh}" width="14" height="${hh+8}" rx="7" fill="var(--surface1)" stroke="${LZ_INK}" stroke-width="2"/>`;
  s+=lzHead(fx,y-hh-3,-Math.PI/2,LZ_INK,6);
 }
 s+=`<line x1="${x+30}" y1="${y+18}" x2="${x+82}" y2="${y+18}" stroke="var(--surface1)" stroke-width="18" stroke-linecap="round"/><line x1="${x+30}" y1="${y+18}" x2="${x+82}" y2="${y+18}" stroke="${LZ_INK}" stroke-width="2" stroke-linecap="round" opacity=".65"/>`;
 s+=`<rect x="${x-46}" y="${y-8}" width="92" height="96" rx="25" fill="var(--surface1)" stroke="${LZ_INK}" stroke-width="2.4"/>`;
 s+=`<line x1="${x+42}" y1="${y+18}" x2="${x+82}" y2="${y+18}" stroke="${LZ_MOVE}" stroke-width="3" stroke-linecap="round"/>`;
 s+=lzHead(x+91,y+18,0,LZ_MOVE,7);
 s+=T(x,y+38,'掌心','tm')+T(x,y-112,'四指：电流 I','ts')+T(x+105,y-30,'拇指：运动 v','ts')+T(x,y+116,'磁感线从掌心进入','ts');
 return s+'</g>';
});
registerType('lzEnergy',(it,T,o,tp)=>{
 const rows=it.rows;
 return `<g${o}${tp}>${rows.map((row,i)=>`<rect x="${it.x}" y="${it.y+i*62}" width="${it.w}" height="44" rx="10" fill="var(--surface1)" stroke="${row[2]||'var(--border-strong)'}"/>${T(it.x+it.w/2,it.y+i*62+22,row[0],'tm')}`).join('')}${rows.slice(0,-1).map((row,i)=>lzHead(it.x+it.w/2,it.y+i*62+54,Math.PI/2,LZ_GRAY,6)).join('')}</g>`;
});
function lzWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function lzPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function lzText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function lzCard(x,y,w,h,rows,tip,extra={}){return{type:'lzCard',x,y,w,h,rows,tip,...extra}}
function lzArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'lzArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function lzTable(x,y,w,h,rows,title,tip){return{type:'lzTable',x,y,w,h,rows,title,tip,cols:rows[0]}}
function lzApparatus(prefix,cx,coilY,poleDown,motion,current,def,tip){
 const magBottom=coilY-74;
 return [
  [prefix+'mag',{type:'lzMagnetV',x:cx,y:magBottom,w:42,h:92,poleDown:poleDown,tip:'朝线圈的一端是'+poleDown+'极。'}],
  [prefix+'move',{type:'lzArrow',x1:cx+48,y1:magBottom-88,x2:cx+48,y2:magBottom-(motion==='in'?22:72),color:LZ_MOVE,width:3,label:motion==='in'?'插入':'拔出',lx:10,ly:2,tip:motion==='in'?'磁极向线圈运动。':'磁极远离线圈。'}],
  [prefix+'coil',{type:'lzCoilV',x:cx,y:coilY,w:88,h:58,current:current,tip:'闭合线圈；电流方向按俯视标注。'}],
  [prefix+'gal',{type:'lzGalvo',x:cx+180,y:coilY+8,r:31,def:def,label:'电流计',tip:'偏转方向与线圈绕向、接线方式相对应。本页规定右偏对应俯视逆时针。'}],
  [prefix+'wire',{type:'lzLines',lines:[[[cx-44,coilY],[cx-44,coilY+58],[cx+149,coilY+58],[cx+149,coilY+8]],[[cx+44,coilY],[cx+44,coilY+74],[cx+211,coilY+74],[cx+211,coilY+8]]],color:'#64748b',width:2.6,tip:'线圈两端与电流计连成闭合回路。'}]
 ];
}

chapter('1 · 实验：四种插入与拔出');
step(12,'必修三已经知道：穿过闭合回路的磁通量变化，就会产生感应电流。本节追问更深一层——电流沿哪个方向？磁铁插入和拔出时，电流计偏转方向不同，说明方向不是随意细节，而是有规律的。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lzr1',lzCard(340,82,600,72,['承接：电磁感应现象及应用','磁通量变化 → 产生感应电流','本节追问：感应电流沿哪个方向？'],'与必修三知识点 em-induction-intro 衔接。'),.06,.2);
 lzApparatus('lz1',250,330,'N','in','ccw',.72,'').forEach(([id,it],i)=>lzPut(S,u,id,it,.24+i*.035,.4+i*.035));
 lzPut(S,u,'lz1note',lzText(340,508,'磁通量变化决定“有没有”；本节要找出“向哪边”','th'),.78,.94);
});
step(13,'教材实验记录四种情况：甲、乙是插入，穿过线圈的磁通量增大；丙、丁是拔出，磁通量减小。按本页接线约定，甲、乙、丙、丁的电流计分别右偏、左偏、左偏、右偏；先只看现象：四种情况下感应电流方向并不相同。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz2title',lzText(340,32,'图2.1-1 的四种实验组合','th'),.05,.16);
 const cases=[
  ['甲：N极插入','N','in','ccw','书页25表1：磁通量增大，俯视逆时针。'],
  ['乙：S极插入','S','in','cw','书页25表1：磁通量增大，俯视顺时针。'],
  ['丙：N极拔出','N','out','cw','磁通量减小，俯视顺时针。'],
  ['丁：S极拔出','S','out','ccw','磁通量减小，俯视逆时针。']
 ];
 cases.forEach((c,i)=>{
  const col=i%2,row=Math.floor(i/2),x=52+col*330,y=58+row*218;
  lzCaseObjects('lz2'+i,x,y,286,190,c[0],c[1],c[2],c[3],c[4]).forEach(([id,it],j)=>lzPut(S,u,id,it,.14+i*.08+j*.018,.28+i*.08+j*.018));
 });
 lzPut(S,u,'lz2note',lzText(340,524,'插入/拔出、N/S 两个因素混在一起，直接看不出简单规律','tm'),.86,.98);
});
step(13,'先看磁通量增大的两种。甲：N 极朝下插入，线圈处原磁场向下且增强，感应电流俯视逆时针，它的磁场向上。乙：S 极朝下插入，原磁场向上且增强，感应电流俯视顺时针，它的磁场向下。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz3t',lzText(340,32,'磁通量增大时：感应磁场与原磁场相反','th'),.05,.16);
 [['甲 N极插入','N','ccw','down','up',145],['乙 S极插入','S','cw','up','down',500]].forEach((a,i)=>{
  const cx=a[5];
  lzPut(S,u,'lz3mag'+i,{type:'lzMagnetV',x:cx,y:180,w:38,h:86,poleDown:a[1]},.16,.3);
  lzPut(S,u,'lz3coil'+i,{type:'lzCoilV',x:cx,y:260,w:90,h:58,current:a[2]},.22,.36);
  lzPut(S,u,'lz3b0'+i,lzArrow(cx-28,a[3]==='down'?178:244,cx-28,a[3]==='down'?244:178,LZ_B,'B0 '+(a[3]==='down'?'向下':'向上'),'原磁场方向；插入时磁通量增大。',{width:3.4,lx:18,ly:5,lc:'ts'}),.34,.48);
  lzPut(S,u,'lz3bi'+i,lzArrow(cx+34,a[4]==='down'?178:244,cx+34,a[4]==='down'?244:178,LZ_BI,'Bi '+(a[4]==='down'?'向下':'向上'),'感应电流的磁场方向；此处与原磁场相反。',{width:3.4,lx:18,ly:5,lc:'ts',dash:true}),.48,.64);
  lzPut(S,u,'lz3lab'+i,lzText(cx,330,a[0]+'　电流'+(a[2]==='ccw'?'俯视逆时针':'俯视顺时针'),'ts'),.58,.72);
 });
 lzPut(S,u,'lz3card',lzCard(340,420,570,88,['共同点','磁通量都在增大','Bi 与 B0 方向相反','相反，是在阻碍磁通量的增加'],'教材书页25表1后的结论。'),.68,.86);
 lzPut(S,u,'lz3note',lzText(340,512,'“增大”这个条件不能丢','tm'),.88,.98);
});
step(13,'再看磁通量减小的两种。丙：N 极拔出，向下的磁通量减小，感应电流变成俯视顺时针，感应磁场向下。丁：S 极拔出，向上的磁通量减小，感应电流变成俯视逆时针，感应磁场向上。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz4t',lzText(340,32,'磁通量减小时：感应磁场与原磁场相同','th'),.05,.16);
 [['丙 N极拔出','N','cw','down','down',145],['丁 S极拔出','S','ccw','up','up',500]].forEach((a,i)=>{
  const cx=a[5];
  lzPut(S,u,'lz4mag'+i,{type:'lzMagnetV',x:cx,y:180,w:38,h:86,poleDown:a[1]},.16,.3);
  lzPut(S,u,'lz4coil'+i,{type:'lzCoilV',x:cx,y:260,w:90,h:58,current:a[2]},.22,.36);
  lzPut(S,u,'lz4b0'+i,lzArrow(cx-28,a[3]==='down'?178:244,cx-28,a[3]==='down'?244:178,LZ_B,'B0 '+(a[3]==='down'?'向下':'向上'),'原磁场方向；拔出时磁通量减小。',{width:3.4,lx:18,ly:5,lc:'ts'}),.34,.48);
  lzPut(S,u,'lz4bi'+i,lzArrow(cx+34,a[4]==='down'?178:244,cx+34,a[4]==='down'?244:178,LZ_BI,'Bi 同向','感应电流的磁场方向；此处与原磁场相同。',{width:3.4,lx:18,ly:5,lc:'ts',dash:true}),.48,.64);
  lzPut(S,u,'lz4lab'+i,lzText(cx,330,a[0]+'　电流'+(a[2]==='ccw'?'俯视逆时针':'俯视顺时针'),'ts'),.58,.72);
 });
 lzPut(S,u,'lz4card',lzCard(340,420,570,88,['共同点','磁通量都在减小','Bi 与 B0 方向相同','相同，是在阻碍磁通量的减小'],'教材书页26表2要求学生据实验结果填写；物理方向由图2.1-1和右手螺旋定则确定。'),.68,.86);
 lzPut(S,u,'lz4note',lzText(340,512,'不是“总相反”：减小时是同向','th'),.88,.98);
});
step(12,'把四种情况放到一张表：磁通量增大时，感应磁场与原磁场相反；磁通量减小时，感应磁场与原磁场相同。简短说就是“增反减同”——但它只是桥梁，完整规律还要看下一步。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz5table',lzTable(340,260,600,310,[
  ['图号','磁体磁场方向','磁通量','感应电流方向','感应磁场方向'],
  ['甲 N极插入','向下','增大','逆时针（俯视）','向上'],
  ['乙 S极插入','向上','增大','顺时针（俯视）','向下'],
  ['丙 N极拔出','向下','减小','顺时针（俯视）','向下'],
  ['丁 S极拔出','向上','减小','逆时针（俯视）','向上']
 ],'四种组合的完整比较'),.12,.32);
 lzPut(S,u,'lz5inc',lzCard(170,462,270,66,['增大','Bi 与 B0 相反','阻碍增加'],'“反”只对磁通量增大成立。',{stroke:LZ_BI}),.56,.72);
 lzPut(S,u,'lz5dec',lzCard(510,462,270,66,['减小','Bi 与 B0 相同','阻碍减少'],'“同”只对磁通量减小成立。',{stroke:LZ_BI}),.66,.82);
 lzPut(S,u,'lz5note',lzText(340,520,'增反减同：先问“磁通量怎么变”，再谈方向相同还是相反','th'),.84,.98);
});

chapter('2 · 楞次定律与“阻碍变化”');
step(12,'1834 年，楞次归纳大量实验得到：感应电流具有这样的方向，即感应电流的磁场总要阻碍引起感应电流的磁通量的变化。注意宾语是“磁通量的变化”，不是原磁场本身。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz6law',lzCard(340,210,610,150,['楞次定律','感应电流的磁场','总要阻碍','引起感应电流的磁通量的变化'],'教材书页26原文。',{stroke:LZ_BI,fill:'var(--surface)'}),.12,.32);
 lzPut(S,u,'lz6h1',lzCard(170,380,270,72,['不是阻碍原磁场','原磁场可强可弱','关键是它怎样变'],'若磁场不变，即使很强，也没有持续感应电流。'),.48,.64);
 lzPut(S,u,'lz6h2',lzCard(510,380,270,72,['不是阻碍磁通量','磁通量仍会变','阻碍的是“变化”'],'“变化”包括增大，也包括减小。'),.58,.76);
 lzPut(S,u,'lz6note',lzText(340,500,'一句话：感应磁场总是“跟变化作对”','th'),.82,.96);
});
step(13,'“阻碍”也不是“阻止”。N 极插入时，穿过线圈的向下磁通量仍然真实增大；感应磁场向上，只是让这种增大必须克服阻力、付出代价。磁铁最终可以插进去，磁通量并没有被挡住。',(S,u)=>{
 lzWipe(S,u);
 const cx=250,coilY=305;
 lzPut(S,u,'lz7mag',{type:'lzMagnetV',x:cx,y:coilY-88-44*(1-E(u)),w:42,h:92,poleDown:'N'},.12,.9);
 lzPut(S,u,'lz7move',lzArrow(cx+50,105,cx+50,178,LZ_MOVE,'继续插入','磁铁仍然向下运动。',{width:3,lx:10}),.18,.32);
 lzPut(S,u,'lz7coil',{type:'lzCoilV',x:cx,y:coilY,w:92,h:60,current:'ccw'},.22,.38);
 lzPut(S,u,'lz7b0',lzArrow(cx-28,165,cx-28,260,LZ_B,'B0 向下','原磁场穿过线圈的方向。',{width:3.4,lx:16}),.34,.48);
 lzPut(S,u,'lz7bi',lzArrow(cx+34,260,cx+34,165,LZ_BI,'Bi 向上','感应磁场反向，阻碍增大。',{width:3.4,lx:16,ly:-14,dash:true}),.44,.6);
 const f=E(seg(u,.56,.92));
 lzPut(S,u,'lz7barbg',{type:'lzLines',lines:[[[440,350],[630,350]]],color:'#94a3b8',width:12,lineOp:.25},.52,.64);
 lzPut(S,u,'lz7bar',{type:'lzLines',lines:[[[440,350],[440+190*f,350]]],color:LZ_B,width:12},.54,.94);
 lzPut(S,u,'lz7blab',lzText(535,382,'磁通量仍在增大','tm'),.66,.8);
 lzPut(S,u,'lz7warn',lzCard(535,160,210,100,['正确理解','阻碍 ≠ 阻止','变化仍会发生','只是不再“免费”'],'本节最易错点。'),.72,.9);
});
step(12,'为什么一定要这个方向？能量守恒给出深层原因。感应电流流过电阻会发热，这些能量不能凭空出现：插入或拔出磁铁时，推力或拉力必须做机械功，机械能转化为电能，再部分转化为内能。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz8chain',{type:'lzEnergy',x:140,y:105,w:320,rows:[['手推或拉磁铁：机械功',0,LZ_MOVE],['感应电流的电能',0,LZ_INK],['电阻发热：内能',0,'#dc2626']],tip:'教材书页26的能量守恒说明。'},.12,.34);
 lzPut(S,u,'lz8loop',{type:'lzCoilV',x:540,y:260,w:82,h:56,current:'ccw'},.32,.46);
 lzPut(S,u,'lz8heat1',lzArrow(500,306,470,350,'#dc2626','热','线圈有电阻，感应电流会发热。',{width:2.8,lx:-4,ly:8}),.52,.66);
 lzPut(S,u,'lz8card',lzCard(340,440,580,82,['如果感应磁场“帮助”变化','磁铁会被自动加速，能量凭空增加','这违反能量守恒定律'],'所以楞次定律的方向不是巧合，而是能量守恒的必然结果。'),.68,.9);
});
step(13,'用楞次定律判断方向，可以固定成四步：①明确研究哪个闭合回路；②判断原磁场穿过回路的方向；③判断磁通量增大还是减小；④按“阻碍变化”定感应磁场方向，再用右手螺旋定则定感应电流方向。',(S,u)=>{
 lzWipe(S,u);
 const rows=[
  ['① 定回路','研究对象是谁？'],
  ['② 定 B0','原磁场向哪边穿？'],
  ['③ 判增减','磁通量增大还是减小？'],
  ['④ 定 Bi 再定 I','增反减同 + 右手螺旋定则']
 ];
 rows.forEach((r,i)=>{
  lzPut(S,u,'lz9s'+i,lzCard(185,120+i*88,290,64,r,'教材例1、例2共同体现的分析顺序。'),.12+i*.1,.28+i*.1);
  if(i<3)lzPut(S,u,'lz9a'+i,lzArrow(185,154+i*88,185,172+i*88,LZ_GRAY,'','',{width:2.4,noHead:false}),.25+i*.1,.33+i*.1);
 });
 lzPut(S,u,'lz9ring',{type:'lzRingTop',x:520,y:188,r:62,dir:'ccw',field:'up',label:'',fieldColor:LZ_BI},.48,.66);
 lzPut(S,u,'lz9right',lzCard(520,350,230,104,['右手螺旋定则','四指沿电流方向弯曲','拇指指向感应磁场','俯视逆时针 → Bi 向上'],'由电流方向判磁场方向，也可以反过来用。'),.62,.86);
 lzPut(S,u,'lz9note',lzText(340,510,'步骤看起来慢，但比背口诀可靠','th'),.88,.98);
});

chapter('3 · 应用：由方向反推运动，再到右手定则');
step(13,'教材例2反过来用楞次定律：长直导线旁的矩形线圈中产生 A→B→C→D→A 的电流。这个电流的磁场垂直纸面向外，与原磁场相反，说明原磁通量在增大；越靠近导线磁场越强，所以线圈在向左移动。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz10wire',{type:'lzLines',lines:[[[150,420],[150,90]]],color:LZ_B,width:5,arrow:true,arrowAt:.25,tip:'通电长直导线，电流向上。'},.1,.24);
 lzPut(S,u,'lz10ilab',lzText(128,74,'I','th'),.18,.3);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)lzPut(S,u,'lz10x'+i+'_'+j,lzText(205+j*38,130+i*64,'×','th'),.22,.32);
 lzPut(S,u,'lz10fld',lzText(285,82,'导线右侧：B0 垂直纸面向里','ts'),.3,.42);
 const pts=[[370,165],[370,335],[530,335],[530,165],[370,165]];
 lzPut(S,u,'lz10loop',{type:'lzLines',lines:[pts],color:LZ_COIL,width:4,arrowFracs:[.12,.37,.62,.87],tip:'矩形线圈 ABCD；电流方向为 A→B→C→D→A。'},.36,.52);
 lzPut(S,u,'lz10abcd',lzText(370,150,'A','tm') , .46,.56);
 lzPut(S,u,'lz10b',lzText(370,350,'B','tm'),.46,.56);
 lzPut(S,u,'lz10c',lzText(530,350,'C','tm'),.46,.56);
 lzPut(S,u,'lz10d',lzText(530,150,'D','tm'),.46,.56);
 lzPut(S,u,'lz10dot',lzText(450,250,'⊙','th'),.54,.66);
 lzPut(S,u,'lz10bi',lzText(450,278,'Bi 向外','tm'),.58,.7);
 lzPut(S,u,'lz10left',lzArrow(500,390,400,390,LZ_MOVE,'向左移动','Bi 与 B0 相反，说明向里的磁通量正在增大；靠近导线磁场更强。',{width:4,lx:-12,ly:20}),.72,.9);
 lzPut(S,u,'lz10note',lzText(340,508,'反向推理：已知电流方向 → 定 Bi → 判磁通量增减 → 判运动','tm'),.86,.98);
});
step(13,'导线切割磁感线也能用同一套逻辑。导体棒向右运动，闭合回路面积增大，向纸内的磁通量增大；感应磁场必须向纸外，回路电流为逆时针，所以棒中的感应电流向上。',(S,u)=>{
 lzWipe(S,u);
 const f=.3+.42*E(seg(u,.18,.82));
 lzPut(S,u,'lz11rod',{type:'lzRodScene',x:110,y:135,w:360,h:205,frac:f,area:true,label:'匀强磁场垂直纸面向内 ⊗'},.1,.28);
 lzPut(S,u,'lz11s1',lzCard(570,145,160,72,['① 面积增大','回路磁通量增大','B0 向纸内'],'先判原磁通量怎样变。'),.28,.43);
 lzPut(S,u,'lz11s2',lzCard(570,245,160,72,['② 阻碍增大','Bi 向纸外','与 B0 相反'],'增反。'),.43,.58);
 lzPut(S,u,'lz11s3',lzCard(570,345,160,78,['③ 定电流','回路逆时针','棒中电流向上'],'右手螺旋定则。'),.58,.78);
 lzPut(S,u,'lz11note',lzText(340,508,'切割磁感线并不是新规律，仍然可以用楞次定律解释','th'),.82,.96);
});
step(12,'为了更快判断切割情形，教材给出右手定则：伸开右手，使拇指与其余四指垂直且同掌面；让磁感线从掌心进入，拇指指向导线运动方向，这时四指所指方向就是感应电流方向。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz12handpalm',{type:'lzHand',x:220,y:270,tip:'教材书页28右手定则的手势示意。'},.12,.36);
 lzPut(S,u,'lz12rod',{type:'lzRodScene',x:410,y:150,w:210,h:160,frac:.68,area:false,label:'回到同一例子：棒中电流向上'},.58,.76);
 lzPut(S,u,'lz12warn',lzCard(340,470,580,58,['适用边界','右手定则只用于导线切割磁感线','一般情形仍回到楞次定律'],'它是快捷工具，不是替代定律。'),.78,.95);
});
step(12,'收束一下：电磁感应中“有没有电流”看磁通量是否变化；“电流向哪边”看感应磁场如何阻碍这种变化。增大时反向，减小时同向；静止时没有持续感应电流。下一节法拉第电磁感应定律将继续回答“有多大”。',(S,u)=>{
 lzWipe(S,u);
 lzPut(S,u,'lz13a',lzCard(170,120,270,78,['有没有？','磁通量是否变化','必修三已学'],'变化是产生条件。'),.1,.25);
 lzPut(S,u,'lz13b',lzCard(510,120,270,78,['向哪边？','阻碍磁通量的变化','本节核心'],'楞次定律。'),.2,.35);
 lzPut(S,u,'lz13table',lzTable(340,290,560,180,[
  ['磁通量','感应磁场 Bi','典型误区'],
  ['增大','与 B0 相反','不是永远相反'],
  ['减小','与 B0 相同','不是阻止减小'],
  ['不变','无持续感应电流','磁场再强也无持续电流']
 ],'楞次定律使用卡'),.38,.6);
 lzPut(S,u,'lz13next',lzCard(340,440,590,76,['下一节：法拉第电磁感应定律','方向：楞次定律','大小：感应电动势跟磁通量变化率成正比','方向与大小合起来才完整'],'教材第二章第2节。'),.68,.9);
 lzPut(S,u,'lz13go',lzText(340,514,'现在到实验台：亲手完成 N/S、插入/拔出四种组合','th'),.88,.98);
});
