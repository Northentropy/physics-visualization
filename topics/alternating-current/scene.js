/* 交变电流 · 分步导览。角度 θ 统一从 0 到 2π，线圈图与图像共用同一个 θ。 */
const AC_RED='#dc2626',AC_BLUE='#2563eb',AC_B='#0891b2',AC_CUR='#7c3aed',AC_MOVE='#ea580c',AC_GRAY='#64748b',AC_COIL='#d97706',AC_GREEN='#059669',AC_YELLOW='#facc15',AC_DARK='#334155';
function acHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('acArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':acHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'middle'):''}</g>`;
});
registerType('acLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||AC_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of it.arrowFracs||[]){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
   const xx=a[0]+(p[b][0]-a[0])*r,yy=a[1]+(p[b][1]-a[1])*r;
   s+=acHead(xx,yy,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color||AC_GRAY,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('acCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length;
 /* 行距随卡片高度自动收缩，避免多行文字越出卡片。 */
 const gap=n>1?Math.min(it.gap||22,(it.h-26)/(n-1)):0,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="11" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
/* 交流/直流波形对照。 */
registerType('acWaveCompare',(it,T,o,tp)=>{
 function axes(x,y,w,h,label){
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=`<line x1="${x+28}" y1="${y+h/2}" x2="${x+w-10}" y2="${y+h/2}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
  s+=`<line x1="${x+28}" y1="${y+h-12}" x2="${x+28}" y2="${y+10}" stroke="var(--border-strong)" stroke-width="1.4"/>`;
  s+=acHead(x+w-10,y+h/2,0,AC_GRAY,5)+acHead(x+28,y+10,-Math.PI/2,AC_GRAY,5);
  s+=T(x+w/2,y+14,label,'ts');
  return s;
 }
 function pts(x,y,w,h,fn,n=90){
  const a=[];
  for(let k=0;k<=n;k++){const f=k/n;a.push([x+28+f*(w-44),y+h/2-fn(f)*(h/2-18)])}
  return a.map(q=>q.join(',')).join(' ');
 }
 const x=it.x-it.w/2,y=it.y-it.h/2,w=it.w,h=(it.h-14)/2;
 let s=`<g${o}${tp}>`;
 s+=axes(x,y,w,h,'交变电流：方向周期性变化');
 s+=`<polyline points="${pts(x,y,w,h,f=>Math.sin(f*Math.PI*4)*.82)}" fill="none" stroke="${AC_CUR}" stroke-width="3" stroke-linecap="round"/>`;
 s+=T(x+w-38,y+h/2-34,'+','tm')+T(x+w-38,y+h/2+34,'−','tm');
 const y2=y+h+14;
 s+=axes(x,y2,w,h,'直流：方向不随时间变化');
 s+=`<line x1="${x+32}" y1="${y2+h/2-28}" x2="${x+w-14}" y2="${y2+h/2-28}" stroke="${AC_BLUE}" stroke-width="3" stroke-linecap="round"/>`;
 s+=acHead(x+w-16,y2+h/2-28,0,AC_BLUE,7)+T(x+w-38,y2+h/2+28,'始终同一侧','tiny');
 return s+'</g>';
});
/* 线圈横截面：沿转轴看，AB、CD 两边缩成两个端点；中性面是竖直虚线。 */
registerType('acMachine',(it,T,o,tp)=>{
 const x=it.x,y=it.y,r=it.r||70,th=it.theta||0;
 const ax=x-r*Math.sin(th),ay=y-r*Math.cos(th),dx=x+r*Math.sin(th),dy=y+r*Math.cos(th);
 const sgn0=Math.sin(th),zeroMark=Math.abs(sgn0)<1e-9,pos=sgn0>=0;
 let s=`<g${o}${tp}>`;
 if(it.field!==false){
  const fe=it.fieldRight??42;
  for(const yy of [y-r*.72,y,y+r*.72]){
   s+=`<line x1="${x-r-48}" y1="${yy}" x2="${x+r+fe-8}" y2="${yy}" stroke="${AC_B}" stroke-width="2" opacity=".48"/>`+acHead(x+r+fe,yy,0,AC_B,6);
  }
  s+=T(x+r+fe-4,y-r*.72-15,'B','tm','end');
 }
 if(it.neutral!==false){
  s+=`<line x1="${x}" y1="${y-r-34}" x2="${x}" y2="${y+r+34}" stroke="${AC_GRAY}" stroke-width="1.8" stroke-dasharray="6 6" opacity=".85"/>`;
  if(it.neutralLabel!==false)s+=T(x,y-r-46,'中性面','ts');
 }
 s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 5" opacity=".8"/>`;
 s+=`<line x1="${ax}" y1="${ay}" x2="${dx}" y2="${dy}" stroke="${AC_COIL}" stroke-width="7" stroke-linecap="round"/>`;
 s+=`<circle cx="${x}" cy="${y}" r="4" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 if(it.normal){
  const nx=x+Math.cos(th)*r*.68,ny=y-Math.sin(th)*r*.68;
  s+=`<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="${AC_GREEN}" stroke-width="2.2" stroke-dasharray="5 4"/>`+acHead(nx,ny,Math.atan2(ny-y,nx-x),AC_GREEN,6)+T(nx+8,ny-8,'法线 n','tiny','start');
 }
 if(it.velocity){
  for(const q of [[ax,ay,1],[dx,dy,-1]]){
   const sgn=q[2],vx=-Math.cos(th)*sgn,vy=Math.sin(th)*sgn,len=34;
   const x2=q[0]+vx*len,y2=q[1]+vy*len;
   s+=`<line x1="${q[0]}" y1="${q[1]}" x2="${x2-8*vx}" y2="${y2-8*vy}" stroke="${AC_MOVE}" stroke-width="2.5" stroke-linecap="round"/>`+acHead(x2,y2,Math.atan2(vy,vx),AC_MOVE,6);
  }
 }
 function endMark(ex,ey,out,lab){
  let z=`<circle cx="${ex}" cy="${ey}" r="13" fill="var(--surface)" stroke="${AC_COIL}" stroke-width="2.4"/>`;
  if(out===true)z+=`<circle cx="${ex}" cy="${ey}" r="3" fill="${AC_CUR}"/>`;
  else if(out===false)z+=`<path d="M${ex-5} ${ey-5} L${ex+5} ${ey+5} M${ex+5} ${ey-5} L${ex-5} ${ey+5}" stroke="${AC_CUR}" stroke-width="2.2" stroke-linecap="round"/>`;
  const rx=(ex-x)/(r||1),ry=(ey-y)/(r||1);
  const labAnchor=Math.abs(rx)>.55?(rx>0?'start':'end'):'middle';
  z+=T(ex+rx*21,ey+ry*21,lab,'ts',labAnchor);
  return z;
 }
 if(it.marks!==false){
  s+=endMark(ax,ay,zeroMark?null:pos,it.aLabel||'A（AB边）');
  s+=endMark(dx,dy,zeroMark?null:!pos,it.dLabel||'D（CD边）');
 }
 if(it.angleLabel)s+=T(x+34,y+18,'θ=ωt','tiny','start');
 if(it.caption)s+=T(x,y+r+52,it.caption,'ts');
 return s+'</g>';
});
/* 单周期正弦/余弦图。theta 与 acMachine 的 theta 必须传同一个值。 */
registerType('acSineGraph',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,w=it.w,h=it.h;
 const left=38,right=12,top=20,bottom=30,px=x+left,pw=w-left-right,py=y+top,ph=h-top-bottom,mid=py+ph/2;
 const phase=((it.theta||0)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
 const X=f=>px+f/(Math.PI*2)*pw,Y=v=>mid-v*(ph/2-4);
 function curve(fn,color,width,op,dash){
  const pts=[];for(let k=0;k<=100;k++){const f=k/100*Math.PI*2;pts.push([X(f),Y(fn(f))])}
  return `<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}/>`;
 }
 function progress(fn,color){
  const pts=[];for(let k=0;k<=80;k++){const f=phase*k/80;pts.push([X(f),Y(fn(f))])}
  return `<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>`;
 }
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<line x1="${px}" y1="${mid}" x2="${x+w-right}" y2="${mid}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=`<line x1="${px}" y1="${mid}" x2="${px}" y2="${py}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=acHead(x+w-right,mid,0,AC_GRAY,5)+acHead(px,py,-Math.PI/2,AC_GRAY,5);
 for(const v of [1,-1]){
  s+=`<line x1="${px}" y1="${Y(v)}" x2="${x+w-right}" y2="${Y(v)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 5"/>`;
  s+=T(px-6,Y(v),(v>0?'+':'−')+(it.peakLabel||'Em'),'tiny','end');
 }
 s+=T(px-6,mid,'0','tiny','end');
 if(it.markers===false)s+=T(x+w-10,y+h-10,it.xlabel||'t','tiny','end');
 if(it.markers!==false){
  const marks=[[0,'甲'],[Math.PI/2,'乙'],[Math.PI,'丙'],[Math.PI*1.5,'丁']];
  for(const m of marks)s+=T(X(m[0]),y+h-13,m[1],'tiny');
  s+=T(X(Math.PI*2),y+h-13,'甲','tiny','end');
 }
 const series=it.series||['e'];
 if(series.includes('phi'))s+=curve(f=>Math.cos(f),AC_GREEN,2,.32,true);
 if(series.includes('e'))s+=curve(f=>Math.sin(f),AC_CUR,2,.22,true);
 if(series.includes('phi'))s+=progress(f=>Math.cos(f),AC_GREEN);
 if(series.includes('e'))s+=progress(f=>Math.sin(f),AC_CUR);
 const gx=X(phase);
 s+=`<line x1="${gx}" y1="${py}" x2="${gx}" y2="${py+ph}" stroke="${AC_MOVE}" stroke-width="1.6" stroke-dasharray="4 4" opacity=".8"/>`;
 if(series.includes('phi'))s+=`<circle cx="${gx}" cy="${Y(Math.cos(phase))}" r="5" fill="${AC_GREEN}" stroke="var(--surface)" stroke-width="1.5"/>`;
 if(series.includes('e'))s+=`<circle cx="${gx}" cy="${Y(Math.sin(phase))}" r="5" fill="${AC_CUR}" stroke="var(--surface)" stroke-width="1.5"/>`;
 if(it.title)s+=T(it.x,y+13,it.title,'ts');
 if(it.legend){
  let ly=y+31;
  if(series.includes('e')){s+=T(x+w-15,ly,'e/Em','tiny','end');ly+=16}
  if(series.includes('phi'))s+=T(x+w-15,ly,'Φ/Φm','tiny','end');
 }
 return s+'</g>';
});
/* 教学发电机结构示意。 */
registerType('acGenerator',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-142}" y="${y-70}" width="54" height="116" rx="8" fill="#fecaca" stroke="var(--border-strong)"/>${T(x-115,y-12,'N','th')}`;
 s+=`<rect x="${x+88}" y="${y-70}" width="54" height="116" rx="8" fill="#bfdbfe" stroke="var(--border-strong)"/>${T(x+115,y-12,'S','th')}`;
 for(const yy of [y-38,y,y+38])s+=`<line x1="${x-76}" y1="${yy}" x2="${x+76}" y2="${yy}" stroke="${AC_B}" stroke-width="1.8" opacity=".55"/>`+acHead(x+78,yy,0,AC_B,5);
 s+=`<line x1="${x}" y1="${y-84}" x2="${x}" y2="${y+62}" stroke="${AC_GRAY}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
 s+=`<path d="M${x-42} ${y-48} L${x+42} ${y-48} L${x+54} ${y+34} L${x-30} ${y+34} Z" fill="none" stroke="${AC_COIL}" stroke-width="5" stroke-linejoin="round"/>`;
 s+=T(x+6,y-57,'一匝线圈','ts');
 /* 线圈两端先接到滑环；电刷与滑环接触，外电路再从电刷接出。 */
 s+=`<path d="M${x-30} ${y+34} C${x-36} ${y+40} ${x-25} ${y+43} ${x-18} ${y+45}" fill="none" stroke="${AC_COIL}" stroke-width="3" stroke-linecap="round"/>`;
 s+=`<path d="M${x+54} ${y+34} C${x+43} ${y+40} ${x+28} ${y+43} ${x+18} ${y+45}" fill="none" stroke="${AC_COIL}" stroke-width="3" stroke-linecap="round"/>`;
 s+=`<circle cx="${x-18}" cy="${y+54}" r="9" fill="none" stroke="${AC_COIL}" stroke-width="4"/><circle cx="${x+18}" cy="${y+54}" r="9" fill="none" stroke="${AC_COIL}" stroke-width="4"/>`;
 s+=T(x-45,y+54,'滑环 K','tiny','end')+T(x+45,y+54,'滑环 L','tiny','start');
 s+=`<rect x="${x-32}" y="${y+59}" width="28" height="12" rx="3" fill="${AC_GRAY}"/><rect x="${x+4}" y="${y+59}" width="28" height="12" rx="3" fill="${AC_GRAY}"/>`;
 s+=T(x-42,y+84,'电刷 E','tiny','end')+T(x+42,y+84,'电刷 F','tiny','start');
 const yTop=y+106,yBot=y+140;
 s+=`<polyline points="${x+18},${y+71} ${x+18},${yTop} ${x+118},${yTop}" fill="none" stroke="${AC_GRAY}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=`<polyline points="${x-18},${y+71} ${x-18},${yBot} ${x+118},${yBot}" fill="none" stroke="${AC_GRAY}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 /* 教材约定：电流从 E 经过负载流向 F 为正。 */
 s+=`<line x1="${x+2}" y1="${yBot}" x2="${x+58}" y2="${yBot}" stroke="${AC_GREEN}" stroke-width="2.2" stroke-linecap="round"/>`+acHead(x+66,yBot,0,AC_GREEN,5.5);
 s+=`<line x1="${x+96}" y1="${yTop}" x2="${x+42}" y2="${yTop}" stroke="${AC_GREEN}" stroke-width="2.2" stroke-linecap="round"/>`+acHead(x+34,yTop,Math.PI,AC_GREEN,5.5);
 if(it.load==='leds'){
  /* 两条并联支路：红灯、蓝灯方向相反；正半周电流经蓝色支路向上。 */
  for(const bx of [x+82,x+106])s+=`<line x1="${bx}" y1="${yTop}" x2="${bx}" y2="${yBot}" stroke="${AC_GRAY}" stroke-width="2.2"/>`;
  s+=`<circle cx="${x+82}" cy="${(yTop+yBot)/2}" r="9" fill="${AC_RED}" opacity=".88" stroke="var(--border-strong)"/>`;
  s+=`<circle cx="${x+106}" cy="${(yTop+yBot)/2}" r="9" fill="${AC_BLUE}" opacity=".88" stroke="var(--border-strong)"/>`;
  s+=acHead(x+82,yBot-4,Math.PI/2,AC_RED,5)+acHead(x+106,yTop+4,-Math.PI/2,AC_BLUE,5);
  s+=T(x+82,yBot+15,'红','tiny')+T(x+106,yBot+15,'蓝','tiny')+T(x+128,(yTop+yBot)/2,'正半周','tiny','start');
 }else{
  s+=`<line x1="${x+95}" y1="${yTop}" x2="${x+95}" y2="${yTop+8}" stroke="${AC_GRAY}" stroke-width="2.4"/><rect x="${x+86}" y="${yTop+8}" width="18" height="23" rx="4" fill="var(--surface1)" stroke="var(--border-strong)"/><line x1="${x+95}" y1="${yTop+31}" x2="${x+95}" y2="${yBot}" stroke="${AC_GRAY}" stroke-width="2.4"/>${T(x+113,(yTop+yBot)/2,'R','tm')}`;
  s+=`<line x1="${x+95}" y1="${yBot-3}" x2="${x+95}" y2="${yBot-17}" stroke="${AC_GREEN}" stroke-width="2.2"/>`+acHead(x+95,yBot-24,-Math.PI/2,AC_GREEN,5.5);
 }
 s+=T(x+95,yBot+31,'约定正方向：E → 负载 → F','tiny');
 if(it.labels!==false)s+=T(x,y-96,'磁极间的匀强磁场 + 转动线圈','ts');
 return s+'</g>';
});
/* 教材练习4图3.1-9复盘：竖直矩形线框绕竖直轴转动。 */
registerType('acEx4',(it,T,o,tp)=>{
 const x=it.x,y=it.y,sc=it.scale||1,X=v=>x+v*sc,Y=v=>y+v*sc;
 const K=[-42,54],N=[-42,-6],M=[42,-54],L=[42,6];
 function P(p){return [X(p[0]),Y(p[1])]}
 function mid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
 function arrowOn(a,b,color,frac=.55){
  const aa=P(a),bb=P(b),dx=bb[0]-aa[0],dy=bb[1]-aa[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,px=aa[0]+dx*frac,py=aa[1]+dy*frac;
  return `<line x1="${px-ux*11}" y1="${py-uy*11}" x2="${px-ux*3}" y2="${py-uy*3}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`+acHead(px,py,Math.atan2(dy,dx),color,6.5);
 }
 let s=`<g${o}${tp}>`;
 for(const yy of [-28,4,36])s+=`<line x1="${X(-72)}" y1="${Y(yy)}" x2="${X(66)}" y2="${Y(yy)}" stroke="${AC_B}" stroke-width="1.8" opacity=".48"/>`+acHead(X(70),Y(yy),0,AC_B,5);
 s+=T(X(72),Y(-35),'B','tm','start');
 s+=`<line x1="${X(0)}" y1="${Y(-74)}" x2="${X(0)}" y2="${Y(74)}" stroke="${AC_GRAY}" stroke-width="2" stroke-dasharray="6 5"/>`;
 s+=T(X(4),Y(-76),'ω 竖直固定轴','tiny','start');
 const pts=[K,N,M,L].map(P).map(q=>q.join(',')).join(' ');
 s+=`<polygon points="${pts}" fill="none" stroke="${AC_COIL}" stroke-width="4" stroke-linejoin="round"/>`;
 s+=arrowOn(K,N,AC_CUR)+arrowOn(N,M,AC_CUR)+arrowOn(M,L,AC_CUR)+arrowOn(L,K,AC_CUR);
 s+=`<line x1="${X(N[0])}" y1="${Y(N[1])}" x2="${X(N[0]+31)}" y2="${Y(N[1])}" stroke="${AC_GRAY}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
 s+=T(X(N[0]+13),Y(N[1]-14),'30°','tiny');
 s+=T(X(K[0]-8),Y(K[1]+4),'K','ts','end')+T(X(N[0]-8),Y(N[1]-2),'N','ts','end')+T(X(M[0]+8),Y(M[1]-2),'M','ts','start')+T(X(L[0]+8),Y(L[1]+4),'L','ts','start');
 s+=T(x,Y(88),'练习4图示：电流 K→N→M→L→K','ts');
 return s+'</g>';
});
function acWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function acPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function acText(x,y,s,c='ts',tip){return{type:'text',x,y,s,c,tip}}
function acCard(x,y,w,h,rows,tip,extra={}){return{type:'acCard',x,y,w,h,rows,tip,...extra}}
function acArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'acArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function acLines(lines,tip,extra={}){return{type:'acLines',lines,color:AC_GRAY,width:2.5,tip,...extra}}

chapter('1 · 交变电流与直流');
step(12,'先用示波器或电压传感器比较：电池输出电压的极性不变，学生电源交流挡的电压正负交替。教材书页49说：发电机产生的电动势随时间做周期性变化，很多用电器中的电流、电压也随时间做周期性变化，这样的电流叫作交变电流，简称交流；方向不随时间变化的电流称为直流。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac1wave',{type:'acWaveCompare',x:330,y:250,w:500,h:330,tip:'横轴上下表示方向相反。'},.12,.34);
 acPut(S,u,'ac1def1',acCard(120,460,200,88,['教材原句','电流、电压也随时间','做周期性变化','这样的电流叫作交流'],'教材书页49定义原文。',{stroke:AC_CUR,fill:'var(--surface)'}),.54,.74);
 acPut(S,u,'ac1def2',acCard(340,460,200,88,['直流 DC','方向不随时间变化','电池供给的电流','方向不变，属于直流'],'教材书页49定义。',{stroke:AC_BLUE,fill:'var(--surface)'}),.62,.84);
 acPut(S,u,'ac1pulse',acCard(560,460,200,88,['辨析','脉动电流大小起伏','但方向不变时','仍不是交流'],'方向不变就是直流；交流会正反交替。',{stroke:AC_GREEN,fill:'var(--surface)'}),.68,.9);
 acPut(S,u,'ac1note',acText(340,523,'和直流相区分的关键：方向是否随时间正反交替','tm'),.82,.96);
});
step(11,'电力系统中发电机产生的电动势随时间周期性变化，很多用电器中的电流、电压也随时间周期性变化。正弦式电流是最简单、最基本的交流；电子技术中也会遇到三角形脉冲、矩形脉冲等其他交流。交流还可以经电子电路变成直流，常见充电器就是这样。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac2sine',{type:'acSineGraph',x:176,y:160,w:270,h:180,theta:Math.PI*.72,series:['e'],peakLabel:'Im',xlabel:'t',markers:false,title:'正弦式电流',legend:false},.1,.3);
 acPut(S,u,'ac2tri',{type:'acLines',lines:[[[362,226],[398,108],[434,226],[470,108],[506,226]]],color:AC_GREEN,width:3,tip:'三角形脉冲：方向也周期性变化。'},.28,.46);
 acPut(S,u,'ac2triax',{type:'acLines',lines:[[[340,167],[530,167]]],color:AC_GRAY,width:1.5},.3,.46);
 acPut(S,u,'ac2trit',acText(435,254,'三角形脉冲','ts'),.42,.56);
 acPut(S,u,'ac2rect',{type:'acLines',lines:[[[92,354],[150,354],[150,428],[208,428],[208,354],[266,354],[266,428],[324,428],[324,354],[382,354]]],color:AC_BLUE,width:3,tip:'矩形脉冲：正负半周近似保持恒定。'},.48,.66);
 acPut(S,u,'ac2rectax',{type:'acLines',lines:[[[70,391],[412,391]]],color:AC_GRAY,width:1.5},.5,.66);
 acPut(S,u,'ac2rectt',acText(226,458,'矩形脉冲','ts'),.62,.74);
 acPut(S,u,'ac2use',acCard(535,392,220,100,['生活中的转换','交流 → 电子电路','→ 低压直流','学生电源、充电器','都有这样的功能'],'教材书页50。',{stroke:AC_GREEN}),.68,.9);
 acPut(S,u,'ac2note',acText(340,516,'本节重点研究正弦式交变电流是怎样产生的','th'),.82,.96);
});

chapter('2 · 发电机怎样产生交流');
step(13,'教学用发电机中，两磁极之间的磁场可近似看作匀强磁场。线圈 AB 边、CD 边分别连到金属滑环 K、L；电刷 E、F压在滑环上，线圈转动时仍能与外电路保持连接。把两个正反向并联的发光二极管接在输出端，转动手柄会看到它们交替发光，说明电流方向在反转。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac3gen',{type:'acGenerator',x:330,y:205,load:'leds',tip:'结构按教材图3.1-3简化；两只反向并联的 LED 已接在电刷引出的外电路两端。'},.08,.3);
 acPut(S,u,'ac3slip',acCard(570,180,180,126,['连接关系','AB边 → 滑环K → 电刷E','CD边 → 滑环L → 电刷F','电刷压在滑环上','转动中仍接通'],'教材书页50；引线、滑环、电刷在图中实际接触。',{stroke:AC_COIL}),.36,.56);
 acPut(S,u,'ac3positive',acCard(535,438,230,76,['教材正方向约定','电流从 E 经负载流向 F 记为正','反之为负；曲线正半周按此读'],'教材书页51图3.1-4前的约定。',{stroke:AC_GREEN,fill:'var(--surface)'}),.72,.9);
 acPut(S,u,'ac3ledw',acLines([[[88,360],[254,360]],[[88,424],[254,424]],[[120,360],[120,376]],[[120,408],[120,424]],[[222,360],[222,376]],[[222,408],[222,424]]],'放大看输出端：两只 LED 接在同一对节点之间，是方向相反的两条并联支路。',{width:2.4}),.52,.66);
 acPut(S,u,'ac3led1',{type:'chargeBall',x:120,y:392,r:16,q:0,fill:AC_RED,inlabel:'1',label:'反向时亮',ly:444},.56,.72);
 acPut(S,u,'ac3led2',{type:'chargeBall',x:222,y:392,r:16,q:0,fill:AC_BLUE,inlabel:'2',label:'正向时亮',ly:444},.62,.78);
 acPut(S,u,'ac3dir1',acArrow(137,370,137,382,AC_RED,'','LED1 允许这个方向。',{width:2.2,headSize:5}),.66,.8);
 acPut(S,u,'ac3dir2',acArrow(205,414,205,402,AC_BLUE,'','LED2 允许相反方向。',{width:2.2,headSize:5}),.7,.84);
 acPut(S,u,'ac3alt',acText(171,338,'输出端的放大图：两灯反向并联','tm'),.72,.86);
 acPut(S,u,'ac3note',acText(340,512,'发光二极管有单向导电性：哪一个亮，取决于电流方向','ts'),.84,.98);
});
step(12,'为了看清转动，沿转轴方向看：AB、CD 两条有效边变成两个端点，线圈平面在图中就是连接两端点的直线。磁感线水平向右；当线圈平面与磁场垂直时，这个位置叫中性面。图中竖直虚线就是中性面。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac4mach',{type:'acMachine',x:250,y:248,r:92,theta:.62,velocity:false,normal:true,angleLabel:true,caption:'沿转轴看：端点代表 AB、CD 两条边',tip:'与教材图3.1-5一致的横截面画法。'},.1,.32);
 acPut(S,u,'ac4card',acCard(520,224,230,164,['横截面读法','圆点⊙=流出纸面，叉号×=流入','A端⊙时沿线圈 B→A→D→C','A端×时沿线圈 A→B→C→D','细虚线：中性面','θ 从中性面开始量'],'第一次出现圆点和叉号时先说明含义，并给出完整绕行链。'),.42,.68);
 acPut(S,u,'ac4axis',acCard(520,384,230,82,['转轴垂直纸面','线圈匀速转动','AB、CD 才是切割磁感线的','两条有效边'],'教材推导只计算 AB、CD 两边产生的电动势。'),.66,.88);
 acPut(S,u,'ac4note',acText(340,512,'后面所有同步图都用同一个 θ：从中性面转过的角度','tm'),.82,.96);
});
step(13,'中性面是本节第一个特殊位置：线圈平面与磁场垂直，穿过线圈的磁通量最大。但这一瞬间 AB、CD 的速度方向刚好与磁感线平行，不切割磁感线，所以感应电动势为 0。电动势看的是磁通量变化率，不是磁通量本身。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac5mach',{type:'acMachine',x:238,y:240,r:92,theta:0,velocity:true,caption:'甲位置：中性面',tip:'θ=0。'},.1,.3);
 acPut(S,u,'ac5v1',acText(110,132,'速度 ∥ B','tm','两条有效边的速度与磁感线平行。'),.4,.54);
 acPut(S,u,'ac5phi',acCard(504,158,230,86,['磁通量 Φ','最大','因为线圈平面正对磁场'],'Φ=BS（单匝、按图示正法线）。',{stroke:AC_GREEN}),.36,.56);
 acPut(S,u,'ac5e',acCard(504,286,230,102,['感应电动势 e','为 0','v 与 B 平行','不切割磁感线'],'教材书页51。',{stroke:AC_RED,fill:'var(--surface)'}),.52,.74);
 acPut(S,u,'ac5key',acCard(340,454,560,70,['反直觉的关键','Φ 最大 ≠ e 最大','e 取决于 Φ 的变化率；中性面处变化率为 0'],'练习与应用第1题针对的误区。',{stroke:AC_RED}),.74,.94);
});
step(13,'转过 90° 后，线圈平面与中性面垂直，也就是与磁场平行。穿过线圈的磁通量为 0，但此时 AB、CD 的速度与磁感线垂直，切割最快，磁通量变化率最大，感应电动势达到最大值。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac6mach',{type:'acMachine',x:238,y:240,r:92,theta:Math.PI/2,velocity:true,caption:'乙位置：垂直于中性面',tip:'θ=90°。'},.1,.3);
 acPut(S,u,'ac6v1',acText(104,120,'速度 ⊥ B','tm','两条有效边垂直切割磁感线。'),.4,.54);
 acPut(S,u,'ac6phi',acCard(504,158,230,86,['磁通量 Φ','为 0','磁感线贴着线圈平面掠过'],'线圈平面与磁场平行。',{stroke:AC_GREEN}),.36,.56);
 acPut(S,u,'ac6e',acCard(504,286,230,102,['感应电动势 e','大小最大','v 与 B 垂直','切割最快'],'教材书页51推导。',{stroke:AC_CUR,fill:'var(--surface)'}),.52,.74);
 acPut(S,u,'ac6key',acCard(340,454,560,70,['第二个特殊位置','Φ=0，但 |ΔΦ/Δt| 最大','所以 |e|=Em'],'这就是“磁通量为零但变化率最大”。',{stroke:AC_CUR}),.74,.94);
});
step(12,'把四个特殊位置排在一起：甲、丙都是中性面，电流为 0；乙、丁都垂直于中性面，电流大小最大。线圈每转一圈经过中性面两次，电流方向也改变两次。',(S,u)=>{
 acWipe(S,u);
 const xs=[104,242,380,518],ths=[0,Math.PI/2,Math.PI,Math.PI*1.5],names=['甲 0°','乙 90°','丙 180°','丁 270°'];
 for(let i=0;i<4;i++){
  acPut(S,u,'ac7m'+i,{type:'acMachine',x:xs[i],y:190,r:54,theta:ths[i],neutralLabel:false,marks:false,field:true,caption:names[i],tip:'四个特殊位置。'},.08+i*.07,.24+i*.07);
 }
 acPut(S,u,'ac7zero1',acCard(173,345,164,84,['甲、丙','中性面','i = 0','方向反转处'],'每圈两次。',{stroke:AC_RED}),.48,.68);
 acPut(S,u,'ac7max1',acCard(449,345,164,84,['乙、丁','垂直中性面','|i| 最大','方向相反'],'每圈两次达到峰值，正负各一次。',{stroke:AC_CUR}),.56,.76);
 acPut(S,u,'ac7turn',acCard(340,456,560,84,['转一圈','经过中性面 2 次','电流方向改变 2 次','反转发生在中性面，不在电流峰值位置'],'方向在 e=0 的中性面处反转。',{stroke:AC_GREEN,fill:'var(--surface)'}),.74,.94);
});
step(16,'现在让线圈匀速转一整圈。左侧线圈的角度 θ、右侧正弦曲线上的移动点、电流正负完全由同一个 θ 决定：从中性面出发，乙为正峰值，丙回到 0 并反向，丁为负峰值，最后回到甲。',(S,u)=>{
 acWipe(S,u);
 const th=Math.PI*2*seg(u,.16,.94);
 acPut(S,u,'ac8mach',{type:'acMachine',x:184,y:236,r:88,theta:th,velocity:true,angleLabel:true,fieldRight:14,caption:'线圈位置与曲线严格同步',tip:'θ 同时控制左侧线圈与右侧曲线上的点。'},.06,.16);
 acPut(S,u,'ac8graph',{type:'acSineGraph',x:466,y:238,w:340,h:246,theta:th,series:['e'],peakLabel:'Im',title:'感应电流 i–t（与线圈同一 θ）',xlabel:'t',legend:false,tip:'曲线上的点与左侧线圈位置逐帧同步。'},.1,.18);
 const deg=Math.round(th*180/Math.PI)%360;
 const sv=Math.abs(Math.sin(th))<1e-9?0:Math.sin(th);
 const zone=sv===0?'中性面':sv>0?'正半周':'负半周';
 acPut(S,u,'ac8state',acCard(340,448,570,86,['同步读数',`θ=${deg}°`,zone,Math.abs(sv)<.08?'经过中性面：方向要反转':Math.abs(Math.cos(th))<.08?'到达峰值位置':'正在连续变化'],'导览中这一行也由同一个 θ 计算。',{stroke:AC_MOVE}),.22,.34);
 acPut(S,u,'ac8note',acText(340,515,'拖动进度条来回看：图像点不会领先或落后于线圈','tm'),.78,.96);
});
step(13,'按教材的右手定则判断：从甲转向乙时，AB 边中电流是一个方向；从丙转向丁时，AB 边中电流方向相反。符号 ⊙、× 在中性面两侧互换。教材约定电流从 E 经过负载流向 F 为正，反之为负；图像的正半周、外电路箭头和电表右偏都按这套约定读。重要的是：每经过一次中性面，实际方向就反转一次。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac9m1',{type:'acMachine',x:174,y:210,r:72,theta:.75,marks:true,field:true,caption:'甲 → 乙：AB 边 ⊙',tip:'第一、二象限的转向示例。'},.1,.28);
 acPut(S,u,'ac9m2',{type:'acMachine',x:506,y:210,r:72,theta:Math.PI+.75,marks:true,field:true,caption:'丙 → 丁：AB 边 ×',tip:'第三、四象限的转向示例。'},.2,.38);
 acPut(S,u,'ac9rev',acArrow(276,210,404,210,AC_RED,'经过丙后反向','丙是中性面，经过它后电流方向反转。',{width:3.2,lx:0,ly:-18}),.46,.64);
 acPut(S,u,'ac9right',acCard(174,402,250,104,['方向怎么判','磁感线穿入掌心','拇指指向导线运动方向','四指所指即电流方向'],'右手定则的简化操作线。'),.6,.78);
 acPut(S,u,'ac9sign',acCard(506,402,250,118,['教材正方向约定','E → 负载 → F 记为正','正半周：A端⊙、D端×','AB 中 B→A，CD 中 D→C','线圈链 B→A→D→C','经过中性面后全链反向'],'教材图3.1-4的约定；负半周为 A→B→C→D。'),.68,.88);
 acPut(S,u,'ac9note',acText(340,512,'甲→乙 与 丙→丁，AB 边电流方向相反','th'),.82,.96);
});

chapter('3 · 正弦规律');
step(14,'推导从运动开始。设 AB、CD 长为 l，AD、BC 长为 d，角速度为 ω，则每条有效边的速率 v=ωd/2。真正切割磁感线的是垂直于 B 的速度分量 v⊥=v sinθ；θ=ωt 从中性面量起。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac10m',{type:'acMachine',x:180,y:228,r:78,theta:.82,velocity:true,angleLabel:true,caption:'取任意角 θ'},.08,.24);
 /* 右侧速度分解放大图 */
 acPut(S,u,'ac10v',{type:'acArrow',x1:418,y1:198,x2:360,y2:236,color:AC_MOVE,label:'v',tip:'有效边的瞬时速度沿切线。',width:3.4,lx:-4,ly:-10},.3,.44);
 acPut(S,u,'ac10vp',{type:'acArrow',x1:418,y1:198,x2:418,y2:236,color:AC_CUR,label:'v⊥=v sinθ',tip:'垂直于磁感线的分量。',width:3.2,lx:10,ly:16},.42,.58);
 acPut(S,u,'ac10vh',{type:'acArrow',x1:418,y1:198,x2:360,y2:198,color:AC_GRAY,label:'平行分量',tip:'平行于磁感线，不产生切割电动势。',width:2.5,dash:true,lx:-4,ly:-14},.48,.64);
 acPut(S,u,'ac10geom',acCard(486,376,300,100,['几何关系','v = ω·d/2','v⊥ = v sinθ','θ = ωt','d 是 AD、BC 的长度'],'教材书页51～52推导链。',{stroke:AC_MOVE}),.62,.84);
 acPut(S,u,'ac10note',acText(340,512,'速度大小不变，但“垂直于 B”的分量随 θ 正弦变化','tm'),.8,.96);
});
step(14,'两条有效边的电动势串联相加：e=2Blv⊥=2Bl·(ωd/2)sinωt=ωBld·sinωt。因为 ld 是线圈面积 S，所以 e=ωBS sinωt；若有 N 匝，峰值 Em=NωBS。于是 e=Em sinωt。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac11chain1',acCard(180,118,290,96,['一条有效边','e边 = Blv⊥','v⊥ = (ωd/2)sinωt','AB 与 CD 串联相加'],'教材书页52。'),.08,.26);
 acPut(S,u,'ac11arr1',acArrow(335,118,382,118,AC_MOVE,'','',{width:3}),.3,.42);
 acPut(S,u,'ac11chain2',acCard(510,118,270,96,['单匝线圈','e = 2Blv⊥','= ωBld sinωt','= ωBS sinωt'],'S=ld。',{stroke:AC_MOVE}),.4,.6);
 acPut(S,u,'ac11main',acCard(340,286,560,94,['正弦电动势','e = Em sinωt','单匝 Em = ωBS','N 匝 Em = NωBS'],'教材公式（1）。',{stroke:AC_CUR,fill:'var(--surface)',gap:22}),.62,.84);
 acPut(S,u,'ac11ex4',{type:'acEx4',x:150,y:418,scale:.82,tip:'按教材图3.1-9重画；箭头是答案要求的电流方向 K→N→M→L→K。'},.72,.86);
 acPut(S,u,'ac11axis',acCard(475,420,330,120,['教材练习4','MN与B成30°，线框与中性面夹角60°','e=BSωsin60°=(√3/2)BSω','方向见左图 K→N→M→L→K','轴⊥B且平行有效边时','轴线移动不影响总峰值'],'教材习题答案核对。磁通量只随线圈朝向变化，不随轴线平移变化。',{stroke:AC_GREEN}),.78,.94);
 acPut(S,u,'ac11note',acText(340,512,'适用：匀强磁场中，矩形线圈绕垂直于磁场的轴匀速转动；θ 从中性面计时','ts'),.86,.98);
});
step(12,'如果负载是电灯等纯电阻用电器，电压 u、电流 i 与电动势同相，也按正弦规律变化：u=Um sinωt，i=Im sinωt。e、u、i 是瞬时值，Em、Um、Im 是对应最大值，也叫峰值。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac12g1',{type:'acSineGraph',x:168,y:176,w:260,h:168,theta:Math.PI*.62,series:['e'],peakLabel:'Em',markers:false,title:'e = Em sinωt',legend:false},.1,.28);
 acPut(S,u,'ac12g2',{type:'acSineGraph',x:508,y:176,w:260,h:168,theta:Math.PI*.62,series:['e'],peakLabel:'Um',markers:false,title:'u = Um sinωt',legend:false},.2,.38);
 acPut(S,u,'ac12g3',{type:'acSineGraph',x:340,y:386,w:340,h:180,theta:Math.PI*.62,series:['e'],peakLabel:'Im',markers:false,title:'i = Im sinωt',legend:false},.38,.58);
 acPut(S,u,'ac12same',acCard(585,388,150,104,['纯电阻','u、i 与 e','同相','同步过零','同步到峰'],'教材书页52公式（2）（3）。',{stroke:AC_GREEN}),.58,.8);
 acPut(S,u,'ac12note',acText(340,514,'瞬时值小写，峰值大写下标 m；正弦式电流是最基本的交流','tm'),.8,.96);
});
step(16,'把 Φ 和 e 放在同一张图上再看一次：Φ 按 cosωt 变化，e 按 sinωt 变化，二者相差四分之一周期。线圈、曲线上的两个点和读数仍由同一个 θ 严格同步。中性面处 Φ 最大、e 过零；垂直中性面处 Φ=0、e 到峰。',(S,u)=>{
 acWipe(S,u);
 const th=Math.PI*2*seg(u,.12,.94);
 acPut(S,u,'ac13mach',{type:'acMachine',x:172,y:232,r:82,theta:th,velocity:true,angleLabel:true,fieldRight:8,caption:'同一 θ 驱动三处'},.06,.14);
 acPut(S,u,'ac13graph',{type:'acSineGraph',x:458,y:232,w:360,h:250,theta:th,series:['e','phi'],peakLabel:'峰值',title:'Φ-t 与 e-t 同步对照',xlabel:'t',legend:true,tip:'绿色是 Φ/Φm，紫色是 e/Em。'},.1,.18);
 let ep=Math.sin(th),ph=Math.cos(th);
 if(Math.abs(ep)<1e-12)ep=0;
 if(Math.abs(ph)<1e-12)ph=0;
 acPut(S,u,'ac13read',acCard(340,438,570,78,['同步读数',`Φ/Φm=${ph.toFixed(2)}`,`e/Em=${ep.toFixed(2)}`,Math.abs(ph)>.92?'中性面附近：Φ大，e小':Math.abs(ep)>.92?'峰值位置附近：Φ小，e大':'二者此消彼长'],'数值由同一个 θ 实时计算。',{stroke:AC_MOVE}),.2,.32);
 acPut(S,u,'ac13note',acText(340,515,'e 不是看 Φ 有多高，而是看 Φ 正在多快地变化','th'),.78,.96);
});
step(13,'验算教材练习第2题：B=0.01 T，单匝线圈长 AB=20 cm、宽 BC=10 cm，转速 n=50 r/s。面积 S=0.20×0.10=0.020 m²，角速度 ω=2πn=100π rad/s，所以 Em=NωBS=1×100π×0.01×0.020=0.020π≈0.0628 V。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac14given',acCard(170,142,270,126,['已知','B = 0.01 T','l = 0.20 m，d = 0.10 m','S = ld = 0.020 m²','n = 50 r/s，N = 1'],'教材书页53练习第2题。'),.08,.28);
 acPut(S,u,'ac14omega',acCard(505,132,270,84,['先换算角速度','ω = 2πn','= 100π rad/s','≈ 314 rad/s'],'单位转/秒要先变成弧度/秒。',{stroke:AC_BLUE}),.32,.52);
 acPut(S,u,'ac14calc',acCard(340,304,560,100,['代入峰值公式','Em = NωBS','= 1×100π×0.01×0.020 V','= 0.020π V ≈ 0.0628 V'],'小数值保留 2～3 位有效数字。',{stroke:AC_CUR,fill:'var(--surface)'}),.56,.8);
 acPut(S,u,'ac14note',acText(340,458,'约 63 mV：很小但不是 0；峰值与转速、B、S、N 都成正比','tm'),.78,.94);
});
step(13,'验算教材练习第3题：若 Em=400 V、ω=314 rad/s，且 t=0 时 e=0，则 e=400 sin(314t) V。外电路只有电阻元件、总电阻 2 kΩ 时，电流峰值 Im=Em/R=400/2000=0.200 A，所以 i=0.200 sin(314t) A。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac15e',acCard(170,144,270,104,['电动势','Em = 400 V','ω = 314 rad/s','t=0 时 e=0','e = 400sin(314t) V'],'教材书页53练习第3题。',{stroke:AC_CUR}),.08,.3);
 acPut(S,u,'ac15arr',acArrow(312,144,372,144,AC_MOVE,'','纯电阻电路中同相。',{width:3}),.34,.48);
 acPut(S,u,'ac15i',acCard(510,144,270,104,['电流峰值','Im = Em/R','= 400/2000 A','= 0.200 A','i = 0.200sin(314t) A'],'R=2 kΩ。',{stroke:AC_GREEN}),.46,.68);
 acPut(S,u,'ac15graph',{type:'acSineGraph',x:340,y:370,w:450,h:190,theta:Math.PI*.35,series:['e'],peakLabel:'峰值',markers:false,title:'同一 ω：e、i 波形只差比例尺',legend:false},.64,.86);
 acPut(S,u,'ac15note',acText(340,514,'写表达式要带上单位；sin 后面的 ωt 是角度','ts'),.82,.96);
});

chapter('4 · 实际发电机与易错点');
step(13,'实际交流发电机的基本部分仍是产生感应电动势的线圈（电枢）和产生磁场的磁体。电枢转动、磁极不动叫旋转电枢式；磁极转动、电枢不动也能产生感应电动势，叫旋转磁极式。转动的部分叫转子，不动的部分叫定子。大多数发电机是旋转磁极式：电枢输出电流不必再经过滑环和电刷引出，避免高压下火花放电烧蚀；同时也绕开了转动电枢尺寸和匝数受限的问题，能产生几千伏到几万伏电压、几百兆瓦功率。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac16gen',{type:'acGenerator',x:235,y:214,labels:false},.08,.26);
 acPut(S,u,'ac16base',acCard(520,118,240,82,['共同基本部分','电枢：产生电动势的线圈','磁体：产生磁场','转子动，定子不动'],'教材书页52。'),.16,.36);
 acPut(S,u,'ac16arm',acCard(520,252,240,118,['旋转电枢式','线圈转动','电枢输出电流经滑环、电刷引出','高压易火花放电烧蚀','电枢尺寸和匝数受限','一般不超过 500 V'],'教材书页52～53。',{stroke:AC_RED}),.4,.62);
 acPut(S,u,'ac16pole',acCard(520,392,240,110,['旋转磁极式','磁极转动，电枢不动','克服滑环高压引出缺点','几千伏～几万伏','功率可达几百兆瓦'],'教材书页53。',{stroke:AC_GREEN}),.58,.84);
 acPut(S,u,'ac16energy',acText(340,512,'蒸汽轮机、水轮机把机械能传给发电机，发电机把机械能转化为电能','tm'),.78,.96);
});
step(14,'总结本节：交变电流的方向周期性变化；矩形线圈在匀强磁场中绕垂直于磁场方向的轴匀速转动时，产生正弦式电动势。中性面处磁通量最大但电动势为零，也是电流方向反转处；垂直中性面处磁通量为零但电动势最大。e=Em sinωt，Em=NωBS；在满足轴垂直于磁场且平行于有效边的教材模型中，转轴沿线圈宽度方向的位置不影响总峰值。',(S,u)=>{
 acWipe(S,u);
 acPut(S,u,'ac17a',acCard(168,126,270,108,['中性面','线圈平面 ⊥ B','Φ 最大','e = 0','电流方向反转处'],'最易反直觉的位置。',{stroke:AC_RED,fill:'var(--surface)'}),.08,.28);
 acPut(S,u,'ac17b',acCard(510,126,270,108,['垂直中性面','线圈平面 ∥ B','Φ = 0','|e| = Em','切割磁感线最快'],'另一个特殊位置。',{stroke:AC_CUR,fill:'var(--surface)'}),.18,.38);
 acPut(S,u,'ac17c',acCard(168,306,270,132,['正弦规律','e = Em sinωt','Em = NωBS','匀强磁场；转轴 ⊥ B','纯电阻：u、i 同相','每圈方向改变 2 次'],'教材公式（1）（2）（3）；适用条件随公式一起记。',{stroke:AC_GREEN}),.42,.64);
 acPut(S,u,'ac17d',acCard(510,306,270,116,['实际发电机','电枢 + 磁体','转子 + 定子','多数是旋转磁极式','机械能 → 电能'],'教材书页52～53。',{stroke:AC_BLUE}),.52,.74);
 acPut(S,u,'ac17go',acText(340,474,'到实验台：锁住中性面和垂直中性面，亲手验证 Φ、e、方向三者关系','th'),.74,.95);
});
