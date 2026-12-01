/* 法拉第电磁感应定律 · 分步导览。所有状态都写成进度 u 的函数，便于拖动时间线。 */
const FD_RED='#dc2626',FD_BLUE='#2563eb',FD_COIL='#d97706',FD_B='#0891b2',FD_BI='#059669',FD_MOVE='#ea580c',FD_GRAY='#64748b',FD_INK='#7c3aed',FD_E='#be185d';
function fdHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('fdArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':fdHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm'):''}</g>`;
});
registerType('fdLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 const fracs=it.arrowFracs||(it.arrow?[it.arrowAt??.55]:[]);
 for(const p of it.lines){
  if(p.length<2)continue;
  for(const f of fracs){
   const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=p[Math.min(p.length-1,k+1)];
   const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
   s+=fdHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color,it.headSize||6);
  }
 }
 return s+'</g>';
});
registerType('fdCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||24,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('fdMagnetV',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h,mid=it.y-it.h/2;
 const bottomN=it.poleDown==='N';
 const topColor=bottomN?FD_BLUE:FD_RED,botColor=bottomN?FD_RED:FD_BLUE;
 const topLab=bottomN?'S':'N',botLab=bottomN?'N':'S';
 const wt=(xx,yy,s)=>`<text x="${xx}" y="${yy}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="13" font-weight="700">${s}</text>`;
 return `<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h/2}" rx="5" fill="${topColor}" opacity=".9"/><rect x="${x}" y="${mid}" width="${it.w}" height="${it.h/2}" rx="5" fill="${botColor}" opacity=".9"/><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="5" fill="none" stroke="var(--border-strong)" stroke-width="1.3"/>${wt(it.x,y+it.h*.25,topLab)+wt(it.x,y+it.h*.75,botLab)}${it.label?T(it.x,it.y+16,it.label,'ts'):''}</g>`;
});
registerType('fdCoilV',(it,T,o,tp)=>{
 let s=`<g${o}${tp}><rect x="${it.x-it.w/2+7}" y="${it.y-it.h/2}" width="${it.w-14}" height="${it.h}" rx="12" fill="#eab308" opacity=".22" stroke="var(--border-strong)"/>`;
 for(let j=0;j<4;j++){
  const yy=it.y-it.h/2+10+j*(it.h-20)/3;
  s+=`<ellipse cx="${it.x}" cy="${yy}" rx="${it.w/2}" ry="${it.w*.13}" fill="none" stroke="${it.color||FD_COIL}" stroke-width="${it.width||4}" stroke-linecap="round"/>`;
 }
 s+=`<circle cx="${it.x-it.w/2}" cy="${it.y}" r="4" fill="${it.color||FD_COIL}"/><circle cx="${it.x+it.w/2}" cy="${it.y}" r="4" fill="${it.color||FD_COIL}"/>`;
 if(it.label)s+=T(it.x,it.y-it.h/2-14,it.label,'ts');
 return s+'</g>';
});
registerType('fdVoltmeter',(it,T,o,tp)=>{
 /* 电压表：偏转 -1..1，正中 0。 */
 const r=it.r||32,def=Math.max(-1,Math.min(1,it.def||0)),a=-Math.PI/2+def*.68;
 const x2=it.x+Math.cos(a)*r*.68,y2=it.y+Math.sin(a)*r*.68;
 return `<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${r}" fill="var(--surface1)" stroke="var(--border-strong)" stroke-width="1.5"/><path d="M${it.x-r*.72} ${it.y+r*.25} A${r*.76} ${r*.76} 0 0 1 ${it.x+r*.72} ${it.y+r*.25}" fill="none" stroke="var(--muted)" stroke-width="2"/><line x1="${it.x-r*.48}" y1="${it.y+r*.22}" x2="${it.x+r*.48}" y2="${it.y+r*.22}" stroke="var(--muted)" stroke-width="1.6"/><line x1="${it.x}" y1="${it.y}" x2="${x2}" y2="${y2}" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/><circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--surface)" stroke="var(--border-strong)"/>${T(it.x-r*.56,it.y+r*.36,'−','tm')+T(it.x,it.y+r*.39,'0','tiny')+T(it.x+r*.56,it.y+r*.36,'+','tm')}${it.label?T(it.x,it.y+r+17,it.label,'ts'):''}</g>`;
});
registerType('fdTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cw=it.w/it.cols.length,rh=it.h/it.rows.length;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="${var_or(it,'stroke','var(--border-strong)')}"/>`;
 for(let c=1;c<it.cols.length;c++)s+=`<line x1="${x+c*cw}" y1="${y}" x2="${x+c*cw}" y2="${y+it.h}" stroke="var(--border)"/>`;
 for(let r=1;r<it.rows.length;r++)s+=`<line x1="${x}" y1="${y+r*rh}" x2="${x+it.w}" y2="${y+r*rh}" stroke="var(--border)"/>`;
 it.rows.forEach((row,r)=>row.forEach((cell,c)=>{s+=T(x+c*cw+cw/2,y+r*rh+rh/2,cell,r===0?'th':'ts')}));
 if(it.title)s+=T(it.x,y-14,it.title,'th');
 return s+'</g>';
});
function var_or(it,k,d){return it[k]||d}
registerType('fdPhiPlot',(it,T,o,tp)=>{
 /* Φ-t 教学图：横轴 t、纵轴 Φ，一条或多条曲线，斜率即磁通量变化率。 */
 const x=it.x-it.w/2,y=it.y-it.h/2;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const ax=x+26,ay=y+it.h/2,bx=x+it.w-14,ty=y+18;
 s+=`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${ay}" stroke="var(--text)" stroke-width="1.6"/>`+fdHead(bx,ay,0,'var(--text)',5);
 s+=`<line x1="${ax}" y1="${y+it.h-16}" x2="${ax}" y2="${ty}" stroke="var(--text)" stroke-width="1.6"/>`+fdHead(ax,ty,-Math.PI/2,'var(--text)',5);
 s+=T(bx+2,ay+15,'t','tiny')+T(ax-11,ty+4,'Φ','tiny');
 for(const curve of it.curves){
  s+=`<polyline points="${curve.pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${curve.color||FD_E}" stroke-width="${curve.width||3}" stroke-linecap="round"${curve.dash?' stroke-dasharray="6 4"':''}/>`;
  if(curve.label)s+=T(curve.lx,curve.ly,curve.label,'ts');
 }
 if(it.caption)s+=T(it.x,y+it.h+15,it.caption,'ts');
 return s+'</g>';
});
registerType('fdRodScene',(it,T,o,tp)=>{
 /* 水平导轨与右移导体棒（教材图2.2-2）：B 向纸内，棒 MN 以速度 v 向右运动。 */
 const x=it.x,y=it.y,w=it.w,h=it.h,rodX=x+w*(it.frac??.5);
 let s=`<g${o}${tp}>`;
 for(let xx=x+32;xx<x+w-20;xx+=46)for(let yy=y+26;yy<y+h-20;yy+=38)s+=T(xx,yy,'×','th');
 s+=`<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="${y+h}" x2="${x+w}" y2="${y+h}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y+h}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>`;
 s+=`<line x1="${rodX}" y1="${y}" x2="${rodX}" y2="${y+h}" stroke="${FD_COIL}" stroke-width="7" stroke-linecap="round"/>`;
 s+=T(rodX-13,y-13,'N','ts')+T(rodX-13,y+h+4,'M','ts');
 if(it.x0!=null){
  const x0=x+w*it.x0;
  if(rodX-x0>6){
   s+=`<rect x="${x0+3}" y="${y+4}" width="${rodX-x0-3}" height="${h-8}" fill="${FD_MOVE}" opacity=".20"/>`;
   s+=T((x0+rodX)/2,y+h/2,'ΔS = l·v·Δt','ts');
   s+=fdHead((x0+rodX)/2,y+h/2+24,0,FD_MOVE,7);
  }
  s+=`<line x1="${x0}" y1="${y}" x2="${x0}" y2="${y+h}" stroke="${FD_GRAY}" stroke-width="3.5" stroke-dasharray="6 5" stroke-linecap="round" opacity=".8"/>`;
  s+=T(x0,y+h+4,'原位置','tiny');
 }
 if(it.swept){
  s+=`<rect x="${rodX+4}" y="${y+4}" width="${Math.max(0,(x+w-6)-(rodX+4))}" height="${h-8}" fill="${FD_MOVE}" opacity=".10"/>`;
 }
 if(it.vel!==false){
  s+=`<line x1="${rodX+10}" y1="${y-24}" x2="${rodX+52}" y2="${y-24}" stroke="${FD_MOVE}" stroke-width="3" stroke-linecap="round"/>`+fdHead(rodX+58,y-24,0,FD_MOVE,8)+T(rodX+33,y-40,'v','tm');
 }
 if(it.len){
  s+=`<line x1="${rodX+13}" y1="${y+4}" x2="${rodX+13}" y2="${y+h-4}" stroke="${FD_BI}" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  s+=T(rodX+26,y+h/2,'l','tm','start');
 }
 s+=T(x+w/2,y+h+22,it.label||'匀强磁场垂直纸面向内 ⊗','ts');
 return s+'</g>';
});
registerType('fdBattery',(it,T,o,tp)=>{
 /* 串联小电池组示意：n 匝线圈相当于 n 个单匝电源串联。 */
 let s=`<g${o}${tp}>`;
 for(let i=0;i<it.n;i++){
  const cx=it.x+i*(it.gap||56);
  s+=`<line x1="${cx-16}" y1="${it.y}" x2="${cx+16}" y2="${it.y}" stroke="var(--wire)" stroke-width="2.4"/>`;
  s+=`<line x1="${cx-5}" y1="${it.y}" x2="${cx-5}" y2="${it.y-14}" stroke="var(--text)" stroke-width="2"/>`;
  s+=`<line x1="${cx+5}" y1="${it.y}" x2="${cx+5}" y2="${it.y-25}" stroke="var(--text)" stroke-width="3.4"/>`;
  s+=T(cx,it.y+16,it.labels?it.labels[i]:'E0','ts');
  if(i<it.n-1)s+=`<line x1="${cx+5}" y1="${it.y-25}" x2="${cx+5}" y2="${it.y-33}" stroke="var(--wire)" stroke-width="2"/><line x1="${cx+(it.gap||56)-5}" y1="${it.y-14}" x2="${cx+(it.gap||56)-5}" y2="${it.y-33}" stroke="var(--wire)" stroke-width="2"/><line x1="${cx+5}" y1="${it.y-33}" x2="${cx+(it.gap||56)-5}" y2="${it.y-33}" stroke="var(--wire)" stroke-width="2"/>`;
 }
 return s+'</g>';
});
function fdWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function fdPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function fdText(x,y,s,c='ts',tip,a){return{type:'text',x,y,s,c,tip,a}}
function fdCard(x,y,w,h,rows,tip,extra={}){return{type:'fdCard',x,y,w,h,rows,tip,...extra}}
function fdArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'fdArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function fdTable(x,y,w,h,rows,title,tip){return{type:'fdTable',x,y,w,h,rows,title,tip,cols:rows[0]}}
function fdApparatus(prefix,cx,coilY,tip){
 /* 磁铁 + 线圈 + 电压表（教材图2.2-1 的电压表接法）。 */
 const magBottom=coilY-74;
 return [
  [prefix+'mag',{type:'fdMagnetV',x:cx,y:magBottom,w:42,h:92,poleDown:'N',tip:'朝线圈的一端是 N 极。'}],
  [prefix+'coil',{type:'fdCoilV',x:cx,y:coilY,w:88,h:58,tip:'线圈两端接电压表；感应电动势由电压表读出。'}],
  [prefix+'volt',{type:'fdVoltmeter',x:cx+180,y:coilY+8,r:31,def:0,label:'电压表',tip:'教材“做一做”：线圈两端与电压表相连，直接显示感应电动势的相对大小。'}],
  [prefix+'wire',{type:'fdLines',lines:[[[cx-44,coilY],[cx-44,coilY+58],[cx+149,coilY+58],[cx+149,coilY+8]],[[cx+44,coilY],[cx+44,coilY+74],[cx+211,coilY+74],[cx+211,coilY+8]]],color:'#64748b',width:2.6,tip:'线圈与电压表连成回路。'}]
 ];
}

chapter('1 · 感应电动势：先看现象，再找规律');
step(12,'上节楞次定律回答了“感应电流向哪边”。本节回答“有多大”。先看实验事实：导线切割磁感线越快、磁场越强，感应电流越大；磁铁插入线圈越快、磁体越强，感应电流也越大。这些现象提示：感应电流的大小，可能与磁通量变化的快慢有关。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd1bridge',fdCard(340,62,600,56,['上节：方向——楞次定律','本节：大小——感应电动势由什么决定？'],'与 lenz-law 衔接：方向与大小是两件事。'),.06,.2);
 fdApparatus('fd1',230,300,'').forEach(([id,it],i)=>fdPut(S,u,id,it,.22+i*.04,.38+i*.04));
 fdPut(S,u,'fd1fast',fdArrow(292,118,292,196,FD_MOVE,'插入越快','速度越大，磁通量变化越快。',{width:3,lx:12}),.42,.56);
 fdPut(S,u,'fd1fact1',fdCard(520,152,230,86,['实验事实 ①','插入速度越快','偏转越大'],'教材本节“问题”：速度越快、磁场越强，感应电流越大。'),.56,.7);
 fdPut(S,u,'fd1fact2',fdCard(520,272,230,86,['实验事实 ②','磁体磁场越强','偏转越大'],'同一实验的另一变量。'),.66,.8);
 fdPut(S,u,'fd1note',fdText(340,512,'回路电阻一定时：电流大小看磁通量变化的“快慢”，不是磁通量的多少','th'),.84,.98);
});
step(12,'电路中有感应电流，就一定有电动势。即使电路没有闭合、没有感应电流，这个电动势依然存在。在电磁感应现象中产生的电动势叫作感应电动势；产生感应电动势的那部分导体，就相当于电源。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd2def',fdCard(340,150,600,130,['感应电动势','在电磁感应现象中产生的电动势','产生它的那部分导体相当于电源','电路不闭合：没有电流，电动势仍在'],'教材书页31原文；感应电动势英文 induction electromotive force。',{stroke:FD_E,fill:'var(--surface)'}),.1,.3);
 fdPut(S,u,'fd2closed',fdCard(190,330,290,100,['闭合回路','有感应电动势','也有感应电流'],'电动势推动电荷形成电流。'),.44,.6);
 fdPut(S,u,'fd2open',fdCard(490,330,290,100,['断开回路','感应电动势仍在','只是没有电流'],'电动势是否存在，不依赖电路是否闭合。'),.54,.72);
 fdPut(S,u,'fd2coil',{type:'fdCoilV',x:190,y:456,w:80,h:44,label:'这部分导体 = 电源'},.74,.88);
 fdPut(S,u,'fd2note',fdText(340,516,'先接受“电动势”这个角色，再看它的大小怎么算','tm'),.88,.98);
});
step(13,'纽曼、韦伯在 1845 年和 1846 年先后指出：闭合电路中感应电动势的大小，跟穿过这一电路的磁通量的变化率成正比。后人因法拉第的巨大贡献，把它称为法拉第电磁感应定律。在国际单位制中比例常量 k=1，于是 E = ΔΦ/Δt。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd3law',fdCard(340,150,600,120,['法拉第电磁感应定律','闭合电路中感应电动势的大小','跟穿过这一电路的磁通量的变化率成正比'],'教材书页31原文；纽曼、韦伯 1845/1846 年提出，因法拉第的贡献命名。',{stroke:FD_E,fill:'var(--surface)'}),.08,.26);
 fdPut(S,u,'fd3eq',fdCard(340,300,380,86,['E = ΔΦ / Δt','ΔΦ：磁通量的变化量（Wb）','Δt：所用时间（s），E 单位伏（V）'],'在国际单位制中 k=1。公式只表示大小，方向由楞次定律判定。',{stroke:FD_E}),.36,.56);
 fdPut(S,u,'fd3hist',fdText(340,388,'纽曼、韦伯严格分析理论与实验资料后提出（1845、1846）','ts'),.6,.72);
 fdPut(S,u,'fd3warn',fdCard(340,462,580,64,['读法','分子是“变化量”，分母是“时间”','比值 ΔΦ/Δt 才是磁通量的变化率'],'变化率 = 变化快慢，是本节的灵魂。'),.74,.92);
});
step(13,'这三个量是三代人，别认错：磁通量 Φ 本身、变化量 ΔΦ、变化率 ΔΦ/Δt。Φ-t 图上，曲线的斜率就是变化率。水平线：Φ 再大，斜率为零，E 就是零；陡峭处：哪怕 Φ 正穿过零点，斜率大，E 照样大。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd4t',fdText(340,30,'Φ-t 图：斜率 = 磁通量变化率，斜率的绝对值 = 单匝电动势大小','th'),.05,.15);
 fdPut(S,u,'fd4p1',{type:'fdPhiPlot',x:130,y:170,w:190,h:180,curves:[{pts:[[70,130],[205,130]],color:FD_B}],caption:'Φ 不变 → E = 0',tip:'水平线：磁通量保持很大，但没有变化，斜率为零，感应电动势为零。'},.15,.35);
 fdPut(S,u,'fd4p2',{type:'fdPhiPlot',x:340,y:170,w:190,h:180,curves:[{pts:[[280,230],[410,115]],color:FD_E},{pts:[[280,230],[410,185]],color:FD_B,dash:true}],caption:'越陡 → E 越大',tip:'两条线起点相同、时间相同，斜率大的变化率大、电动势大。'},.3,.5);
 fdPut(S,u,'fd4p3',{type:'fdPhiPlot',x:550,y:170,w:190,h:180,curves:[{pts:[[488,105],[624,235]],color:FD_E}],caption:'Φ = 0 但 E 很大',tip:'磁通量经过零点的瞬间，斜率（变化率）可以很大——Φ 和 ΔΦ/Δt 是两回事。'},.45,.65);
 fdPut(S,u,'fd4c1',fdCard(130,352,200,66,['Φ 大 ≠ E 大','不变就是零','磁通量“多少”不算数'],'误区一。',{stroke:FD_B}),.62,.76);
 fdPut(S,u,'fd4c2',fdCard(340,352,180,66,['要比斜率','ΔΦ 还要除以 Δt','快慢才算数'],'误区二。',{stroke:FD_E}),.68,.82);
 fdPut(S,u,'fd4c3',fdCard(550,352,200,66,['Φ = 0 ≠ E = 0','零点处斜率可以最大','“瞬时为零”不传染'],'误区三。',{stroke:FD_E}),.74,.88);
 fdPut(S,u,'tr4legend',fdText(340,306,'图例：品红实线 Φ 变化快（陡）；青色虚线 Φ 变化慢（缓）——斜率即 ΔΦ/Δt','ts','中间一张图画了两条 Φ-t 曲线：实线斜率大、虚线斜率小，对应不同的磁通量变化率。'),.66,.8);
 fdPut(S,u,'fd4same',fdTable(340,468,600,88,[
  ['同样 ΔΦ = 0.07 Wb','Δt = 0.4 s','Δt = 0.1 s'],
  ['变化率 ΔΦ/Δt','0.175 Wb/s','0.7 Wb/s（4 倍）'],
  ['单匝电动势 E','0.175 V','0.7 V（4 倍）']
 ],'变化量相同，时间越短电动势越大'),.84,.98);
});

chapter('2 · 定律成形：n 匝线圈与教材例题');
step(12,'闭合电路常常是一个匝数为 n 的线圈，穿过每匝的磁通量总是相同。这样的线圈可以看成 n 个单匝线圈串联，整个线圈的感应电动势就是单匝的 n 倍：E = n·ΔΦ/Δt。匝数是最直接的放大器。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd5coil',{type:'fdCoilV',x:170,y:150,w:110,h:72,label:'n 匝线圈'},.1,.26);
 fdPut(S,u,'fd5bat',{type:'fdBattery',x:330,y:150,n:4,gap:78,labels:['E₀','E₀','E₀','E₀']},.28,.46);
 fdPut(S,u,'fd5eq',fdText(340,196,'= n 个单匝电源串联','ts'),.42,.54);
 fdPut(S,u,'fd5eq2',fdCard(340,270,420,84,['E = n·ΔΦ/Δt','E₀ = ΔΦ/Δt 是单匝电动势','总电动势 = n × E₀'],'教材书页31式（2）：每匝磁通量相同，串联相加。',{stroke:FD_E}),.5,.7);
 fdPut(S,u,'fd5ex',fdCard(340,400,560,86,['试一试','单匝变化率 0.5 mWb/s，匝数 n = 1000','E = 1000 × 0.5 mWb/s = 0.5 V','匝数翻一倍，电动势也翻一倍'],'数量感：匝数把微弱的磁通量变化放大成可测量的电压。'),.72,.92);
});
step(13,'用教材练习第 1 题验算：1000 匝线圈，0.4 s 内磁通量从 0.02 Wb 增加到 0.09 Wb。ΔΦ = 0.07 Wb，E = 1000 × 0.07 / 0.4 = 175 V。若线圈电阻 10 Ω，接 990 Ω 电热器，总电阻 1000 Ω，电流 I = 175 V / 1000 Ω = 0.175 A。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd6data',fdCard(170,120,280,100,['已知（教材题1）','n = 1000 匝，Δt = 0.4 s','Φ：0.02 Wb → 0.09 Wb','线圈电阻 10 Ω，电热器 990 Ω'],'教材书页33“练习与应用”第1题。'),.08,.26);
 const chain=[
  ['① ΔΦ = 0.09 − 0.02 = 0.07 Wb',.2,.36],
  ['② E = n·ΔΦ/Δt = 1000 × 0.07 / 0.4',.32,.48],
  ['③ E = 175 V',.44,.6],
  ['④ I = E / (R+r) = 175 / 1000 = 0.175 A',.56,.76]
 ];
 chain.forEach((c,i)=>{
  fdPut(S,u,'fd6s'+i,fdCard(480,105+i*74,320,56,[c[0]],'按顺序代入，单位和数量级都要核对。',{firstClass:'tm'}),c[1],c[2]);
 });
 fdPut(S,u,'fd6check',fdCard(155,330,250,110,['核对','175 V：0.07/0.4 = 0.175','再乘 1000 匝 = 175 ✓','175/1000 = 0.175 A ✓','数值与教材习题答案一致'],'已按教材习题口径验算。'),.62,.82);
 fdPut(S,u,'fd6note',fdText(340,500,'注意：线圈自身 10 Ω 也要算进总电阻','th'),.84,.97);
});

chapter('3 · 导线切割磁感线：E = Blv');
step(13,'一种重要情形：导线切割磁感线使磁通量变化。教材图2.2-2：矩形线框放在磁感应强度为 B 的匀强磁场中，长为 l 的导体棒 MN 以速度 v 向右运动，Δt 时间内从 MN 移到 M₁N₁。跟着推导链走一遍。',(S,u)=>{
 fdWipe(S,u);
 const f=.28+.22*E(seg(u,.1,.5));
 fdPut(S,u,'fd7rod',{type:'fdRodScene',x:95,y:120,w:320,h:190,frac:f,x0:.28,vel:true,len:true,label:'图2.2-2：B 垂直纸面向内，棒长 l，速度 v；虚线为棒的初始位置'},.08,.3);
 fdPut(S,u,'fd7s1',fdCard(560,120,180,72,['① 面积变化量','ΔS = l·v·Δt','棒扫过的矩形面积'],'教材书页32推导第一行。'),.34,.5);
 fdPut(S,u,'fd7s2',fdCard(560,215,180,72,['② 磁通量变化量','ΔΦ = B·ΔS','= B·l·v·Δt'],'线框平面与磁感线垂直。'),.5,.66);
 fdPut(S,u,'fd7s3',fdCard(560,310,180,80,['③ 代入定律','E = ΔΦ/Δt','= B·l·v·Δt / Δt'],'Δt 约掉，快慢信息进了 v。'),.66,.84);
 fdPut(S,u,'fd7note',fdText(340,460,'每一条都不是新假设，只是法拉第定律 + 几何','tm'),.86,.95);
});
step(12,'约掉 Δt，得到切割情形的简洁形式：E = Blv。适用条件：匀强磁场，B、l、v 三者两两垂直。单位核对：特斯拉 × 米 × 米每秒 = 伏。磁通量变化的快慢，现在直接写在速度 v 里——切得越快，电动势越大。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd8eq',fdCard(340,130,420,90,['E = B l v','条件：匀强磁场，B⊥l，v 同时垂直于 B 和 l','单位：T × m × m/s = V'],'教材书页32。这是法拉第定律在切割情形的特例，不是新定律。',{stroke:FD_E,fill:'var(--surface)'}),.08,.3);
 fdPut(S,u,'fd8rod',{type:'fdRodScene',x:120,y:210,w:285,h:150,frac:.55,vel:true,len:true,label:'l 是导体棒切割磁感线的有效长度'},.32,.5);
 fdPut(S,u,'fd8l',fdCard(530,260,230,110,['l 的有效长度','棒必须“横着切”','斜着的棒只算','垂直于 v 方向的有效投影'],'教学补充：若导体弯曲或倾斜，l 取有效切割长度，教材默认直棒与 v、B 两两垂直。'),.52,.72);
 fdPut(S,u,'tr8leaklabel',fdText(262,404,'虚线标出导体棒的有效长度 l；“×”表示磁感线垂直纸面向内','ts','图中绿色虚线是棒的有效长度，灰色虚线（若出现）是棒的初始位置；点阵“×”是垂直纸面向内的匀强磁场。'),.56,.7);
 fdPut(S,u,'fd8fast',fdCard(340,450,580,64,['和实验事实对上了','v 越大 E 越大，B 越强 E 越大','正是本节开头的现象'],'理论解释实验，闭环。'),.76,.94);
});
step(13,'如果导线运动方向与磁感线不垂直、夹角为 θ（图2.2-3）：把 v 分解，平行分量 v₂ = v·cosθ 不切割磁感线、不产生电动势；垂直分量 v₁ = v·sinθ 切割磁感线。所以 E = Blv₁ = Blv·sinθ。θ = 90° 时退化为 Blv；θ = 0 时顺着磁感线运动，E = 0。',(S,u)=>{
 fdWipe(S,u);
 const ox=190,oy=300;
 fdPut(S,u,'fd9b',fdArrow(ox-110,oy+52,ox+180,oy+52,FD_B,'B','匀强磁场方向（水平）。',{width:2.6,lx:12,ly:4}),.1,.24);
 fdPut(S,u,'fd9wl',fdText(120,110,'⊙ 导线垂直于纸面','ts','start'),.16,.3);
 const ang=-52*Math.PI/180,L=130;
 const vx=Math.cos(ang)*L,vy=Math.sin(ang)*L,tx=ox+vx,ty=oy+vy;
 fdPut(S,u,'fd9v2',fdArrow(ox,oy,tx,oy,FD_GRAY,'','v₂ = v·cosθ：平行于磁感线的分量，不切割、不产生电动势。',{width:2.8,dash:true}),.3,.44);
 fdPut(S,u,'fd9v1',fdArrow(tx,oy,tx,ty,FD_E,'','v₁ = v·sinθ：垂直于磁感线的分量，切割磁感线、产生电动势。',{width:2.8,dash:true}),.4,.56);
 fdPut(S,u,'fd9v',fdArrow(ox,oy,tx,ty,FD_MOVE,'','导线的运动速度 v，与 B 夹角 θ。',{width:3.6}),.24,.4);
 fdPut(S,u,'fd9vlab',fdText(tx+16,ty+2,'v','tm'),.34,.44);
 fdPut(S,u,'fd9v1lab',fdText(tx+14,(oy+ty)/2,'v₁ = v·sinθ','ts',null,'start'),.48,.6);
 fdPut(S,u,'fd9v2lab',fdText((ox+tx)/2,oy+18,'v₂ = v·cosθ','ts'),.56,.68);
 fdPut(S,u,'fd9arc',fdText(ox+52,oy-12,'θ','tm'),.6,.7);
 fdPut(S,u,'fd9eq',fdCard(520,120,240,72,['E = B l v sinθ','θ 是 v 与 B 的夹角','图2.2-3'],'教材书页32。'),.64,.8);
 fdPut(S,u,'fd9lim1',fdCard(520,225,240,64,['θ = 90°：sinθ = 1','E = Blv','最常用情形'],'垂直切割，电动势最大。'),.76,.88);
 fdPut(S,u,'fd9lim2',fdCard(520,330,240,64,['θ = 0°：sinθ = 0','沿磁感线运动','E = 0'],'不切割就没有电动势。'),.84,.96);
 fdPut(S,u,'fd9note',fdText(340,500,'分解速度：只有“横切”磁感线的那部分算数','th'),.9,.99);
});

chapter('4 · 微观解释、能量与方向大小的合流');
step(13,'为什么切割会产生电动势？导体棒中的自由电荷随棒一起运动，在磁场中受到洛伦兹力，沿棒定向移动、在两端积累——这时的非静电力与洛伦兹力有关。这样产生的感应电动势也叫动生电动势。棒中一旦有了电流，棒就受安培力，方向与推力相反：维持匀速就要推力持续做功，机械能转化为电能。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd10rod',{type:'fdRodScene',x:110,y:110,w:320,h:170,frac:.5,vel:true,len:false,label:'B 向纸内 ⊗，棒向右运动'},.08,.26);
 fdPut(S,u,'fd10q1',fdText(270,264,'+','tm'),.24,.36);
 fdPut(S,u,'fd10fl',fdArrow(270,245,270,140,FD_INK,'','自由电荷（看作正电荷）随棒右移，在棒内受洛伦兹力沿棒指向 N 端。',{width:3.2}),.34,.5);
 fdPut(S,u,'fd10fll',fdText(246,158,'F洛','ts'),.42,.52);
 fdPut(S,u,'fd10acc',fdText(200,322,'正电荷向 N 端积累，N 端电势较高','ts'),.48,.62);
 fdPut(S,u,'fd10s1',fdCard(540,120,210,80,['微观机制','自由电荷受洛伦兹力','沿棒向 N 端移动','非静电力 ← 洛伦兹力'],'教材书页33“思考与讨论”：不要求考虑热运动。'),.3,.5);
 fdPut(S,u,'fd10s2',fdCard(540,232,210,80,['能量守恒','通电后棒受安培力','方向与推力相反','推力做功 → 电能'],'匀速运动时推力仍做功；没有推力，棒消耗自身机械能。'),.54,.74);
 fdPut(S,u,'fd10note',fdText(340,440,'动生电动势：由导体运动产生的感应电动势','tm'),.78,.9);
 fdPut(S,u,'fd10note2',fdText(340,480,'方向仍由楞次定律或右手定则判定；本节只算大小','ts'),.84,.96);
});
step(12,'再验算一道教材题：绳系卫星在赤道上空沿东西方向运行，缆绳长 20.5 km，地磁场 B = 4.6×10⁻⁵ T 水平由南向北，速度 7.6 km/s。缆绳切割磁感线：E = Blv = 4.6×10⁻⁵ × 2.05×10⁴ × 7.6×10³ ≈ 7.2×10³ V。太空里一根缆绳就是几千伏的电源。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd11data',fdCard(160,120,270,110,['已知（教材题2）','B = 4.6×10⁻⁵ T（水平，南→北）','l = 20.5 km = 2.05×10⁴ m','v = 7.6 km/s = 7.6×10³ m/s'],'教材书页33“练习与应用”第2题：缆绳竖直、速度向东、磁场水平向北，三者两两垂直。'),.08,.3);
 fdPut(S,u,'fd11calc',fdCard(490,120,300,110,['代入 E = Blv','4.6×10⁻⁵ × 2.05×10⁴','= 0.943（T·m）','0.943 × 7.6×10³','≈ 7.2×10³ V'],'逐位验算：4.6e-5×20500 = 0.943；再乘 7600 ≈ 7167 ≈ 7.2×10³。'),.3,.52);
 fdPut(S,u,'fd11earth',{type:'fdLines',lines:[[[140,330],[540,330]]],color:FD_B,width:3,arrow:true,arrowAt:.6},.5,.64);
 fdPut(S,u,'fd11blab',fdText(340,352,'地磁场 B：由南向北（水平）','ts'),.6,.7);
 fdPut(S,u,'fd11cable',{type:'fdLines',lines:[[[340,240],[340,320]]],color:FD_COIL,width:5},.64,.76);
 fdPut(S,u,'fd11cab',fdText(360,282,'缆绳 l','ts'),.7,.78);
 fdPut(S,u,'fd11vmark',fdText(340,225,'⊙','th'),.72,.82);
 fdPut(S,u,'fd11vlab',fdText(340,208,'v 向东（垂直纸面向外）','ts'),.76,.86);
 fdPut(S,u,'fd11res',fdCard(340,440,560,66,['结果','E ≈ 7.2×10³ V','速度沿东西方向时缆绳垂直切割地磁场'],'航天飞机与卫星速度相同，缆绳保持竖直。'),.78,.95);
});
step(12,'收束：方向与大小各管一半。磁通量是否变化，决定有没有感应电动势；变化率 ΔΦ/Δt 决定电动势多大，乘上匝数 n；方向由楞次定律（或切割情形的右手定则）判定。三个误区再钉一次：Φ 大≠E 大、Φ=0 时变化率可以很大、Blv 中 l 是有效切割长度。',(S,u)=>{
 fdWipe(S,u);
 fdPut(S,u,'fd12a',fdCard(170,105,270,74,['有没有？','磁通量是否变化','变化 → 有电动势'],'产生条件。'),.08,.22);
 fdPut(S,u,'fd12b',fdCard(510,105,270,74,['多大？','E = n·ΔΦ/Δt','本节核心'],'法拉第电磁感应定律。'),.16,.3);
 fdPut(S,u,'fd12c',fdCard(170,195,270,74,['向哪边？','楞次定律 / 右手定则','上节内容'],'方向与大小分开算。'),.24,.38);
 fdPut(S,u,'fd12d',fdCard(510,195,270,74,['切割情形','E = Blv（垂直）','E = Blv·sinθ（一般）'],'特例，不是新定律。'),.32,.46);
 fdPut(S,u,'fd12table',fdTable(340,340,600,120,[
  ['误区','正确理解'],
  ['Φ 大 → E 大','Φ 不变，再大 E 也是 0'],
  ['Φ = 0 → E = 0','零点处变化率可以很大'],
  ['Blv 的 l 是棒全长','l 是垂直切割的有效长度']
 ],'三个最易踩的坑'),.5,.72);
 fdPut(S,u,'fd12go',fdText(340,500,'现在到实验台：同样的 ΔΦ，亲手对比快插与慢插的电动势','th'),.8,.95);
});
