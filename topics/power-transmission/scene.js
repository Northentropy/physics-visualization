/* 电能的输送 · 分步导览。所有状态都是时间线进度 u 的函数。 */
const PT_RED='#dc2626',PT_BLUE='#2563eb',PT_CYAN='#0891b2',PT_PUR='#7c3aed',PT_ORANGE='#ea580c',PT_GRAY='#64748b',PT_GREEN='#059669',PT_AMBER='#d97706',PT_DARK='#334155',PT_COPPER='#b45309';
function ptHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('ptArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,bx=it.x2-11*ux,by=it.y2-11*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':ptHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`;
});
registerType('ptCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('ptTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||34;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+23+i*rh;if(i)s+=`<line x1="${x}" y1="${yy-rh/2}" x2="${x+it.w}" y2="${yy-rh/2}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){s+=T(cx+cw[j]/2,yy,r[j],i===0?'th':'tm');cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-12,it.title,'th');
 return s+'</g>';
});
/* 教材简化输电电路：两条导线总电阻集中画成一个电阻 r。 */
registerType('ptCircuit',(it,T,o,tp)=>{
 const y=it.y||195,x0=(it.x||340)-280,x1=(it.x||340)+280;
 let s=`<g${o}${tp}><rect x="${x0}" y="${y-95}" width="560" height="220" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const sy=y+45,top=y-45,bot=y+78;
 /* 电源、上导线、集中电阻、用户和回线真正首尾相连。 */
 s+=`<circle cx="${x0+55}" cy="${sy}" r="25" fill="var(--surface)" stroke="${PT_GREEN}" stroke-width="2.5"/>`;
 s+=`<polyline points="${[x0+42,sy]} ${[x0+55,sy-12]} ${[x0+68,sy]}" fill="none" stroke="${PT_GREEN}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=T(x0+55,sy+45,it.sourceLabel||'电源','ts');
 s+=`<polyline points="${x0+55},${sy-25} ${x0+55},${top} ${x0+210},${top}" fill="none" stroke="${PT_GRAY}" stroke-width="3" stroke-linecap="round"/>`;
 const zx=x0+210,zz=x0+350;
 s+=`<polyline points="${zx},${top} ${zx+14},${top-16} ${zx+42},${top+16} ${zx+70},${top-16} ${zx+98},${top+16} ${zz},${top}" fill="none" stroke="${PT_ORANGE}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" data-tip="电阻 r 是两条输电导线的总电阻集中画法。"/>`;
 s+=`<polyline points="${zz},${top} ${x1-75},${top} ${x1-75},${sy-28}" fill="none" stroke="${PT_GRAY}" stroke-width="3" stroke-linecap="round"/>`;
 s+=`<rect x="${x1-112}" y="${sy-28}" width="74" height="56" rx="9" fill="var(--surface)" stroke="${PT_BLUE}" stroke-width="2.5"/>`;
 s+=T(x1-75,sy,it.userLabel||'用户','tm')+T(x1-75,sy+48,it.userSub||'得到功率 P','ts');
 s+=`<polyline points="${x1-75},${sy+28} ${x1-75},${bot} ${x0+55},${bot} ${x0+55},${sy+25}" fill="none" stroke="${PT_GRAY}" stroke-width="3" stroke-linecap="round"/>`;
 if(it.current){s+=ptHead(x0+160,top,0,PT_CYAN,7)+ptHead(x1-125,top,0,PT_CYAN,7)+T(x0+145,top-28,'电流 I 流经输电线','ts');}
 s+=T((zx+zz)/2,top+38,'r（两条导线总电阻）','ts');
 if(it.loss){for(const xx of [zx+24,zx+58,zx+92]){s+=`<path d="M${xx} ${top-18} q6 -8 0 -15 q-6 -8 0 -15" fill="none" stroke="${PT_RED}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`}s+=T((zx+zz)/2,top-66,'电阻发热：P损 = I²r','tm', 'middle');}
 if(it.note)s+=T((x0+x1)/2,y+107,it.note,'ts');
 return s+'</g>';
});
/* 完整输电链。默认使用教材练习第5题数值。所有导线端点都落在明确接线柱上。 */
registerType('ptChain',(it,T,o,tp)=>{
 const y=it.y||210;
 const px=66,tx1=176,lx1=238,lx2=438,tx2=504,ux=614;
 const top=y-12,bot=y+20,plantTermX=102;
 let s=`<g${o}${tp}><rect x="24" y="${y-116}" width="632" height="230" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 function terminal(x,yy,color,tip='接线柱。导线端点准确落在这里。'){
  return `<circle cx="${x}" cy="${yy}" r="4.2" fill="var(--surface)" stroke="${color}" stroke-width="2" data-tip="${tip}"/>`;
 }
 function wireSeg(xa,xb,yy){return `<line x1="${xa}" y1="${yy}" x2="${xb}" y2="${yy}" stroke="${PT_GRAY}" stroke-width="3" stroke-linecap="round"/>`}
 function wirePath(points){return `<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${PT_GRAY}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`}
 /* 发电厂：先用短引线把圆周连到两个明确接线柱，再从接线柱出线。 */
 s+=`<circle cx="${px}" cy="${y}" r="30" fill="var(--surface)" stroke="${PT_GREEN}" stroke-width="2.6"/>`;
 s+=`<path d="M${px+3} ${y-19} L${px-11} ${y+5} H${px-1} L${px-5} ${y+20} L${px+13} ${y-5} H${px+3} Z" fill="${PT_GREEN}" opacity=".85"/>`;
 const ptxTop=px+Math.sqrt(30*30-(top-y)*(top-y)),ptxBot=px+Math.sqrt(30*30-(bot-y)*(bot-y));
 s+=wireSeg(ptxTop,plantTermX,top)+wireSeg(ptxBot,plantTermX,bot);
 s+=terminal(plantTermX,top,PT_GREEN)+terminal(plantTermX,bot,PT_GREEN);
 s+=T(px,y+51,'发电厂','ts')+T(px,y+70,it.u1||'250 V','tm');
 function coilPath(x){
  /* 四段连续的半椭圆弧线：不是装饰断弧，首末端就是上下接线柱。 */
  let d=`M${x} ${top}`;
  for(let k=0;k<4;k++)d+=` a9 4 0 0 1 0 8`;
  return d;
 }
 function trans(x,label,ratio,color){
  const xl=x-30,xr=x+30;
  let q=`<rect x="${x-20}" y="${y-38}" width="40" height="76" rx="8" fill="none" stroke="${PT_GRAY}" stroke-width="2.2"/>`;
  q+=`<path d="${coilPath(xl)}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" data-tip="线圈连续绕组；上下端点接外部导线。"/>`;
  q+=`<path d="${coilPath(xr)}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" data-tip="线圈连续绕组；上下端点接外部导线。"/>`;
  q+=terminal(xl,top,color)+terminal(xl,bot,color)+terminal(xr,top,color)+terminal(xr,bot,color);
  q+=T(x,y+56,label,'ts')+T(x,y+75,ratio,'tm');
  return q;
 }
 /* 发电厂到升压变压器原线圈。 */
 s+=wireSeg(plantTermX,tx1-30,top)+wireSeg(plantTermX,tx1-30,bot);
 s+=trans(tx1,it.upLabel||'升压变压器',it.upRatio||'n1:n2 = 1:16',PT_PUR);
 /* 升压变压器副线圈到输电线路。 */
 s+=wireSeg(tx1+30,lx1,top)+wireSeg(tx1+30,lx1,bot);
 /* 输电线：上导线在电阻处断开，左段—电阻—右段串联；下导线保持连续。 */
 const z0=(lx1+lx2)/2-58,z1=(lx1+lx2)/2+58,zy=top;
 s+=wireSeg(lx1,z0,top)+wireSeg(lx1,lx2,bot);
 s+=`<polyline points="${z0},${zy} ${z0+12},${zy-13} ${z0+36},${zy+13} ${z0+60},${zy-13} ${z0+84},${zy+13} ${z1},${zy}" fill="none" stroke="${PT_ORANGE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-tip="电阻串联在上导线中；上导线没有绕过电阻的直通线。"/>`;
 s+=terminal(z0,zy,PT_ORANGE,'电阻左端接线点。')+terminal(z1,zy,PT_ORANGE,'电阻右端接线点。');
 s+=wireSeg(z1,lx2,top);
 s+=T((lx1+lx2)/2,y-55,'输电线','ts')+T((lx1+lx2)/2,y+51,it.lineText||'r = 8 Ω','tm');
 if(it.currentText){s+=ptHead(lx1+55,top,0,PT_CYAN,6)+ptHead(lx2-45,top,0,PT_CYAN,6)+T(lx1+48,y-34,'I = '+it.currentText,'tm','start');}
 if(it.lossText)s+=T((lx1+lx2)/2,y+73,'P损 = '+it.lossText,'ts');
 /* 输电线路到降压变压器原线圈。 */
 s+=wireSeg(lx2,tx2-30,top)+wireSeg(lx2,tx2-30,bot);
 s+=trans(tx2,it.downLabel||'降压变压器',it.downRatio||'n3:n4 = 190:11',PT_ORANGE);
 /* 降压变压器副线圈到用户外墙上的两个接线柱。上线从屋顶外侧绕行，避免穿过屋顶。 */
 const wallX=ux-23,upperJoinY=y+10,bendX=ux-40;
 s+=wirePath([[tx2+30,top],[bendX,top],[bendX,upperJoinY],[wallX,upperJoinY]]);
 s+=wireSeg(tx2+30,wallX,bot);
 s+=terminal(wallX,upperJoinY,PT_BLUE,'用户上端接线柱。')+terminal(wallX,bot,PT_BLUE,'用户下端接线柱。');
 /* 用户小屋 */
 s+=`<path d="M${ux-31} ${y+4} L${ux} ${y-22} L${ux+31} ${y+4} Z" fill="var(--surface)" stroke="${PT_BLUE}" stroke-width="2.4"/><rect x="${ux-23}" y="${y+4}" width="46" height="34" fill="var(--surface)" stroke="${PT_BLUE}" stroke-width="2.4"/>`;
 s+=T(ux,y+59,'用户','ts')+T(ux,y+78,it.u4||'220 V','tm');
 /* 各节点电压 */
 if(it.u2)s+=T(206,y+96,it.u2,'ts','middle');
 if(it.u3)s+=T(474,y+96,it.u3,'ts','middle');
 if(it.caption)s+=T(340,y+112,it.caption,'ts');
 return s+'</g>';
});
registerType('ptWireCut',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 let s=`<g${o}${tp}><rect x="${x-150}" y="${y-95}" width="300" height="190" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<circle cx="${x-65}" cy="${y-8}" r="22" fill="${PT_COPPER}" opacity=".85"/><circle cx="${x+65}" cy="${y-8}" r="42" fill="${PT_COPPER}" opacity=".85"/>`;
 s+=T(x-65,y+54,'细导线','tm')+T(x+65,y+54,'加粗导线','tm');
 s+=T(x,y-68,'增大横截面积 S 可减小 R','ts')+T(x,y+79,'但更重、更贵、更难架设','ts');
 return s+'</g>';
});
registerType('ptBars',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,rows=it.rows||[],rh=it.rh||48;
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 rows.forEach((r,i)=>{
  const yy=y+28+i*rh,bx=x+145,bw=it.w-185;
  s+=T(x+18,yy+9,r.label,'tm','start');
  s+=`<rect x="${bx}" y="${yy}" width="${bw}" height="15" rx="7" fill="var(--track)"/><rect x="${bx}" y="${yy}" width="${Math.max(1.5,bw*Math.min(1,r.frac))}" height="15" rx="7" fill="${r.color||PT_RED}"/>`;
  s+=T(x+it.w-18,yy+9,r.value,'tm','end');
 });
 if(it.title)s+=T(it.x,y-12,it.title,'th');
 if(it.note)s+=T(it.x,y+it.h+20,it.note,'ts');
 return s+'</g>';
});
registerType('ptCurve',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,left=48,right=20,top=28,bottom=36;
 const X=f=>x+left+f*(it.w-left-right),Y=f=>y+top+(1-f)*(it.h-top-bottom);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(0)}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1)}" stroke="var(--border-strong)" stroke-width="1.5"/>`;
 s+=ptHead(X(1),Y(0),0,PT_GRAY,5)+ptHead(X(0),Y(1),-Math.PI/2,PT_GRAY,5);
 const pts=[];for(let k=0;k<=90;k++){const f=k/90,q=.18+.82*f,loss=(0.18*0.18)/(q*q);pts.push([X(f),Y(Math.min(1,loss))])}
 s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${PT_RED}" stroke-width="3" stroke-linecap="round"/>`;
 s+=T(X(.98),Y(0)+20,'输电电压 U','tiny','end')+T(X(0)-8,Y(1)+4,'P损','tiny','end');
 s+=T(x+it.w/2,y+15,it.title||'同 P、r 时：P损 ∝ 1/U²','th');
 if(it.mark){const mf=it.mark.f,v=(0.18*0.18)/((.18+.82*mf)**2),px=X(mf),py=Y(Math.min(1,v));s+=`<circle cx="${px}" cy="${py}" r="5" fill="${PT_BLUE}" stroke="var(--surface)" stroke-width="1.5"/>`+T(px+8,py-10,it.mark.label,'tiny','start');}
 return s+'</g>';
});
registerType('ptNetwork',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 const nodes=[[x-210,y-70,'水电'],[x-205,y+80,'火电'],[x-10,y-100,'核电'],[x+190,y-65,'城市'],[x+195,y+80,'工业'],[x-5,y+70,'变电站']];
 const links=[[0,5],[1,5],[2,5],[5,3],[5,4],[0,2],[3,4],[1,4]];
 let s=`<g${o}${tp}><rect x="${x-285}" y="${y-150}" width="570" height="300" rx="12" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 for(const q of links){const a=nodes[q[0]],b=nodes[q[1]];s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${PT_CYAN}" stroke-width="2.6" opacity=".72"/>`}
 nodes.forEach((n,i)=>{const power=i<3;s+=`<circle cx="${n[0]}" cy="${n[1]}" r="${power?25:29}" fill="var(--surface)" stroke="${power?PT_GREEN:PT_BLUE}" stroke-width="2.5"/>`+T(n[0],n[1],n[2],'ts')});
 s+=T(x,y+128,'许多电厂和用户通过网状输电线、变电站连接成电网','tm');
 return s+'</g>';
});
function ptWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function ptPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function ptText(x,y,s,c='ts',tip,a='middle'){return{type:'text',x,y,s,c,tip,a}}
function ptCard(x,y,w,h,rows,tip,extra={}){return{type:'ptCard',x,y,w,h,rows,tip,...extra}}
function ptArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'ptArrow',x1,y1,x2,y2,color,label,tip,...extra}}

chapter('1 · 输电损耗：为什么高压是关键');
step(12,'我国很多发电厂建在能源聚集的西部，而用电量大的城市多在东部沿海。远距离输电要同时满足可靠、保质、经济：线路故障少，电压和频率稳定，建造运行费用低、电能损耗少。本节聚焦“经济”中最核心的问题：怎样减少输电过程中的电能损耗？',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt1west',ptCard(165,130,270,112,['能源聚集地','西部：水电、火电、风电等','发电厂离用户很远'],'教材书页63问题情境。',{stroke:PT_GREEN}),.08,.26);
 ptPut(S,u,'pt1east',ptCard(515,130,270,112,['用电负荷中心','东部沿海城市、工厂','需要稳定电压和频率'],'教材书页63“可靠、保质”。',{stroke:PT_BLUE}),.18,.36);
 ptPut(S,u,'pt1arrow',ptArrow(270,132,410,132,PT_ORANGE,'','箭头表示电能输送方向，不是电荷从电源一路跑到用户。',{width:4}),.32,.46);
 ptPut(S,u,'pt1arrowtext',ptText(340,164,'远距离输电','tm','箭头表示电能输送方向，不是电荷从电源一路跑到用户。'),.36,.5);
 ptPut(S,u,'pt1need',ptCard(340,310,600,120,['输送电能的基本要求','可靠：线路故障少','保质：电压和频率稳定','经济：建设运行费用低，电能损耗少'],'教材书页63。',{stroke:PT_PUR,gap:24}),.5,.72);
 ptPut(S,u,'pt1q',ptCard(340,470,600,62,['本节核心问题','从发电厂到用户的远距离输电中，如何减少电能损耗？'],'教材书页63“问题”。',{stroke:PT_RED,fill:'var(--surface)'}),.76,.94);
});
step(13,'先看损耗从哪里来。输电线有电阻，电流通过时把一部分电能转化为内能。教材把两条输电导线的总电阻集中画成一个电阻 r：若输电电流为 I，则输电线上的功率损失 P损=I²r。这个公式只针对输电线电阻这一段电路。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt2circuit',{type:'ptCircuit',x:340,y:190,current:true,loss:true,note:'红色波浪线：导线发热；r 为两线总电阻',tip:'教材书页64图3.4-2的简化画法。'},.08,.3);
 ptPut(S,u,'pt2eq',ptCard(340,430,590,92,['输电线发热功率','P损 = I²r','I 是流过输电线的电流，r 是两条导线总电阻','公式对象是“输电线电阻”这一段'],'教材书页63。',{stroke:PT_RED,fill:'var(--surface)',gap:22}),.58,.86);
});
step(13,'第一条降损路径是减小输电线电阻。输电距离 L 一定时，均匀导体 R=ρL/S：选用电阻率小的铜、铝，或增大横截面积 S，都能减小电阻。但导线不能无限加粗：材料成本增加，太重太粗也会给铺设工程带来困难。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt3cut',{type:'ptWireCut',x:205,y:190,tip:'铜、铝电阻率小。画面截面积比例只是定性示意。'},.1,.3);
 ptPut(S,u,'pt3formula',ptCard(515,145,250,116,['电阻怎样减小','R = ρL/S（均匀导体）','ρ 小：铜、铝','S 大：导线加粗'],'教材书页63，公式适用条件为均匀导体。',{stroke:PT_COPPER,gap:22}),.32,.5);
 ptPut(S,u,'pt3limit',ptCard(515,300,250,116,['现实限制','金属材料耗用多','输电线太重、太粗','铺设和维护更困难'],'教材书页63。',{stroke:PT_RED,gap:22}),.48,.66);
 ptPut(S,u,'pt3note',ptCard(340,460,600,70,['结论','减小电阻有效，但受重量、成本和施工条件限制','还需要寻找另一条更有力的途径'],'教材书页63。',{stroke:PT_ORANGE,fill:'var(--surface)'}),.72,.92);
});
step(12,'教材“思考与讨论”让我们比较两条路径的倍数效果：若电流 I 一定，电阻 r 减半，P损也减半；若电阻 r 一定，电流 I 减半，P损变为原来的 1/4。因为损耗与电流平方成正比，减小电流往往更有效。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt4tab',{type:'ptTable',x:340,y:205,w:560,h:178,title:'同一初始损耗 P0 = I²r 的比较',cols:[1.6,1.1,1.1,1.4],rows:[['改变什么','电流 I','电阻 r','新线损'],['只把 r 减半','不变','r/2','P0/2'],['只把 I 减半','I/2','不变','P0/4'],['只把 I 变为 1/10','I/10','不变','P0/100']],rh:38,tip:'教材书页64思考与讨论；后一行由同一平方关系直接推算。'},.1,.3);
 ptPut(S,u,'pt4bar',{type:'ptBars',x:340,y:405,w:520,h:112,title:'电流平方带来的差异',rows:[{label:'r 减半',value:'损耗 ×1/2',frac:.5,color:PT_ORANGE},{label:'I 减半',value:'损耗 ×1/4',frac:.25,color:PT_RED}],rh:45},.46,.68);
 ptPut(S,u,'pt4note',ptText(340,498,'真正的问题是：输送功率不变时，怎样才能让电流变小？','th'),.76,.94);
});
step(14,'灵魂逻辑链来了：要输送的功率 P 一定时，P=UI，所以输电电压 U 越高，电流 I=P/U 越小；代入 P损=I²r，就得到 P损=(P/U)²r。也就是说，在 P、r 一定时，线损与输电电压的平方成反比：电压提高到 10 倍，电流变为 1/10，线损变为 1/100。',(S,u)=>{
 ptWipe(S,u);
 const y=145;
 ptPut(S,u,'pt5a',ptCard(102,y,150,94,['① 目标不变','输送功率 P','要保持一定'],'功率目标是用户需要。',{stroke:PT_GREEN}),.1,.24);
 ptPut(S,u,'pt5b',ptCard(268,y,150,94,['② 功率关系','P = UI','I = P/U'],'U 是输电电压。',{stroke:PT_BLUE}),.24,.38);
 ptPut(S,u,'pt5c',ptCard(434,y,150,94,['③ 电压升高','U 变大','I 变小'],'同一功率下。',{stroke:PT_PUR}),.38,.52);
 ptPut(S,u,'pt5d',ptCard(592,y,140,94,['④ 线损','P损 = I²r','= P²r/U²'],'平方反比。',{stroke:PT_RED}),.52,.66);
 ptPut(S,u,'pt5ar1',ptArrow(177,y,193,y,PT_GRAY,'','逻辑链。',{width:2.4}),.3,.42);
 ptPut(S,u,'pt5ar2',ptArrow(343,y,359,y,PT_GRAY,'','逻辑链。',{width:2.4}),.44,.56);
 ptPut(S,u,'pt5ar3',ptArrow(509,y,522,y,PT_GRAY,'','逻辑链。',{width:2.4}),.58,.7);
 ptPut(S,u,'pt5curve',{type:'ptCurve',x:205,y:355,w:330,h:205,title:'P、r 一定时',mark:{f:.78,label:'U大，损耗小'},tip:'曲线按归一化电压画出的 1/U² 趋势。'},.68,.84);
 ptPut(S,u,'pt5ten',ptCard(520,335,240,126,['最有冲击力的一组数','U → 10U','I → I/10','P损 → P损/100'],'同 P、r 条件下的倍数关系。',{stroke:PT_RED,fill:'var(--surface)',gap:24}),.72,.88);
 ptPut(S,u,'pt5warn',ptText(340,505,'注意：这里的 U 是输电电压，不是输电线上的电压降 ΔU','th'),.86,.97);
});

chapter('2 · 数字验算：倍数关系与易错公式');
step(13,'用教材练习第3题验算。发电站输出功率 200 kW，输电线总电阻 0.05 Ω。用 1.1 kV 输电时电流约 182 A，线压降约 9.09 V；改用 11 kV 时电流约 18.2 A，线压降约 0.909 V。电压提高到 10 倍，电流和电压损失都变为 1/10，功率损失变为 1/100。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt6tab',{type:'ptTable',x:340,y:210,w:610,h:230,title:'教材练习第3题：P = 200 kW，r = 0.05 Ω',cols:[1.2,1.1,1.1,1.2,1.25],rows:[['输电电压','电流 I','线压降 Ir','线损 I²r','效率约'],['1.1 kV','182 A','9.09 V','1.65 kW','99.2%'],['11 kV','18.2 A','0.909 V','16.5 W','99.992%'],['倍数','×1/10','×1/10','×1/100','显著提高']],rh:44,tip:'教材答案给出电流约 1.8×10² A、18 A，电压损失约 9 V、0.9 V；表中线损和效率是按同一简化模型进一步计算。'},.1,.34);
 ptPut(S,u,'pt6bar',{type:'ptBars',x:340,y:418,w:560,h:96,title:'同一功率、同一输电线',rows:[{label:'1.1 kV',value:'1.65 kW',frac:1,color:PT_RED},{label:'11 kV',value:'16.5 W（1/100）',frac:.01,color:PT_GREEN}],rh:40},.52,.76);
 ptPut(S,u,'pt6note',ptText(340,505,'10 倍电压 → 1/10 电流 → 1/100 线损；这就是高压输电的数字冲击力','th'),.8,.95);
});
step(12,'教材练习第1题把对比推得更极端：输送 4 800 kW，若用 110 kV，电流约 43.6 A；若用 110 V，电流约 4.36×10⁴ A。电压相差 1000 倍，电流也相差 1000 倍；若输电线电阻相同，线损会相差 100 万倍。低压长距离输送大功率几乎不可行。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt7high',ptCard(170,155,270,142,['110 kV 输电','P = 4 800 kW','I ≈ 43.6 A','电流小到可工程实现'],'教材练习第1题答案。',{stroke:PT_GREEN,gap:24}),.1,.3);
 ptPut(S,u,'pt7low',ptCard(510,155,270,142,['110 V 输电','P = 4 800 kW','I ≈ 4.36×10⁴ A','电流巨大，损耗不可接受'],'教材练习第1题答案。',{stroke:PT_RED,gap:24}),.22,.42);
 ptPut(S,u,'pt7ratio',ptCard(340,340,590,118,['同一 r 下看平方','电压比：110 V / 110 kV = 1/1000','电流比：低压 / 高压 = 1000','线损比：低压 / 高压 = 1000² = 10⁶'],'由 P=UI 与 P损=I²r 联立。',{stroke:PT_PUR,fill:'var(--surface)',gap:24}),.5,.74);
 ptPut(S,u,'pt7note',ptText(340,468,'“电压高”不是目的；真正的直接原因是同样功率下电流变小','th'),.8,.95);
});
step(13,'教材练习第2题给出一段错误推导：先写 P损=UI，再把 U=IR 代入，最后竟得出低压送电、增大电阻更有利。错因是对象混淆：P=UI 里的 U 是输电电压，不是输电线电阻上的电压降；对输电线这段电阻，电压降应写作 ΔU=Ir，损耗应写作 P损=I²r。正确代入是 I=P/U输电，得到 P损=P²r/U输电²。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt8wrong',ptCard(170,172,280,178,['错误推导','P损 = UI','U = IR','于是 P损 = U²/R','结论竟变成“低压减损”'],'教材练习第2题。',{stroke:PT_RED,gap:25}),.1,.28);
 ptPut(S,u,'pt8cross1',ptArrow(105,132,235,215,PT_RED,'','错误对象。',{width:4}),.34,.44);
 ptPut(S,u,'pt8cross2',ptArrow(235,132,105,215,PT_RED,'','错误对象。',{width:4}),.34,.44);
 ptPut(S,u,'pt8right',ptCard(510,172,280,178,['正确分清两段电路','输送功率：I = P/U输电','线电阻：ΔU = Ir','线损：P损 = I²r','联立：P损 = P²r/U输电²'],'教材习题答案第2题。',{stroke:PT_GREEN,gap:25}),.46,.66);
 ptPut(S,u,'pt8warn',ptCard(340,398,600,108,['最容易混的两个 U','U输电：升压后送往远方的电压，用来由 P=UI 求电流','ΔU=Ir：只降在输电线电阻上的电压损失','二者不能互相替换'],'教材习题答案第1、2题共同强调“对应同一段电路”。',{stroke:PT_ORANGE,fill:'var(--surface)',gap:24}),.68,.9);
});
step(12,'用户端电压也不是天然固定。简化链条中，若升压后的输电电压是 U2，输电线电流是 I，则线压降 ΔU=Ir，到达降压变压器输入端的电压要扣掉这部分：U3=U2−Ir。输送功率或负载增大使 I 增大时，线压降增大，用户端电压就会下降；同时效率 η=1−P损/P 也会下降。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt9chain',{type:'ptChain',y:185,u1:'250 V',u2:'U2 = 4.00 kV',u3:'U3 = 3.80 kV',u4:'220 V',upRatio:'升压',downRatio:'降压',currentText:'25 A',lossText:'5.00 kW',lineText:'r = 8 Ω',tip:'本图用教材简化标量关系，未计交流相位和线路电抗。'},.1,.32);
 ptPut(S,u,'pt9eq',ptCard(210,392,300,126,['电压怎样损失','ΔU = Ir','U3 = U2 − Ir','I 增大 → ΔU 增大','用户端电压下降'],'用户端电压随负载变化的核心原因。',{stroke:PT_ORANGE,gap:22}),.44,.62);
 ptPut(S,u,'pt9eff',ptCard(510,392,260,126,['效率怎样计算','P用户 = P − P损','η = P用户/P','= 1 − P损/P','线损越大，效率越低'],'教材“经济”要求的定量体现。',{stroke:PT_GREEN,gap:22}),.56,.74);
 ptPut(S,u,'pt9note',ptText(340,505,'不是高压“消灭”损耗，而是把同样功率所需电流降下来，从源头减小 I²r','th'),.82,.96);
});

chapter('3 · 完整链条：升降压、电网与直流输电');
step(13,'把变压器接回完整链条：发电厂输出电压较低，先由升压变压器升高到远距离输电所需电压；到达用电区后，再由降压变压器降到用户能安全使用的电压。以教材设计题为例：发电机 250 V、输出功率 100 kW，输电线总电阻 8 Ω，要求线损 5 kW、用户得到 95 kW 和 220 V。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt10chain',{type:'ptChain',y:190,u1:'250 V',u2:'U2 = 4.00 kV',u3:'U3 = 3.80 kV',u4:'220 V',upRatio:'n1:n2 = 1:16',downRatio:'n3:n4 = 190:11',currentText:'25 A',lossText:'5.00 kW',lineText:'r = 8 Ω',tip:'教材练习第5题最终结果。'},.1,.36);
 ptPut(S,u,'pt10roles',ptCard(340,414,600,104,['每个环节的角色','升压：让远距离段用小电流输送同样功率','输电线：不可避免地产生 I²r 热损耗和 Ir 电压损失','降压：把电压降到用户可安全使用的等级'],'教材书页65图3.4-3的简化单链。',{stroke:PT_BLUE,gap:24}),.56,.86);
});
step(13,'先算教材设计题的电流。用户得到 95 kW、电压 220 V，所以用户侧电流约 432 A；输电线损失 5 kW 且 r=8 Ω，由 P损=I²r 得输电线电流 I=√(5000/8)=25 A。注意这两个电流位于变压器两侧，不能直接混用：高压侧小电流正是升压输电的目的。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt11power',{type:'ptBars',x:340,y:130,w:520,h:86,title:'100 kW 输出功率的去向',rows:[{label:'用户得到',value:'95 kW',frac:.95,color:PT_GREEN},{label:'线路损耗',value:'5 kW',frac:.05,color:PT_RED}],rh:37},.08,.24);
 ptPut(S,u,'pt11line',ptCard(170,310,270,154,['高压输电线一侧','P损 = I²r','I = √(P损/r)','= √(5000/8)','= 25 A'],'教材习题答案第5题(1)。',{stroke:PT_RED,gap:24}),.3,.5);
 ptPut(S,u,'pt11user',ptCard(510,310,270,154,['低压用户一侧','P用 = U用 I用','I用 = 95 kW/220 V','≈ 432 A','低压大电流'],'教材习题答案第5题(1)。',{stroke:PT_BLUE,gap:24}),.42,.62);
 ptPut(S,u,'pt11note',ptCard(340,468,600,62,['别混淆','25 A 在高压输电线中；432 A 在 220 V 用户侧','变压器改变电压的同时也改变电流'],'理想变压器功率守恒。',{stroke:PT_PUR,fill:'var(--surface)'}),.7,.92);
});
step(13,'继续算电压和匝数比。输电线电压损失 ΔU=Ir=25×8=200 V；升压变压器输出电压 U2=P/I=100 kW/25 A=4000 V，所以升压匝数比 n1:n2=250:4000=1:16。降压变压器输入电压 U3=4000−200=3800 V，要降到 220 V，所以 n3:n4=3800:220=190:11。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt12tab',{type:'ptTable',x:340,y:192,w:610,h:198,title:'教材设计题的完整验算',cols:[1.5,1.8,1.5],rows:[['量','计算','结果'],['线压降','ΔU = Ir = 25×8','200 V'],['升压输出','U2 = P/I = 100 kW/25 A','4 000 V'],['升压匝数比','n1:n2 = 250:4000','1:16'],['降压输入','U3 = U2−ΔU','3 800 V'],['降压匝数比','n3:n4 = 3800:220','190:11']],rh:30,tip:'教材习题答案第5题(2)(3)。'},.1,.32);
 ptPut(S,u,'pt12chain',{type:'ptChain',y:420,u1:'250 V',u2:'4 kV',u3:'3.8 kV',u4:'220 V',upRatio:'1:16',downRatio:'190:11',currentText:'25 A',lossText:'5 kW',lineText:'8 Ω',},.5,.72);
});
step(12,'输电电压也不是越高越好。电压越高，对线路绝缘性能要求越高，建设费用增加；变压器承受的电压更高，制造和运行要求也更高。实际工程要综合输送功率、距离远近、技术和经济要求选择电压。我国远距离输电有 110、220、330 kV，输电干线采用 500、750 kV，特高压达到 1 100 kV。',(S,u)=>{
 ptWipe(S,u);
 const xs=[120,230,340,450,560],labs=['110 kV','220/330 kV','500 kV','750 kV','1 100 kV'],cols=[PT_GREEN,PT_CYAN,PT_BLUE,PT_PUR,PT_RED];
 xs.forEach((x,i)=>ptPut(S,u,'pt13v'+i,ptCard(x,160,96,104,['电压等级',labs[i],i<2?'远距离输电':i<4?'超高压':'特高压'],'教材书页64列举的我国输电电压。',{stroke:cols[i],gap:21}),.12+i*.08,.3+i*.08));
 ptPut(S,u,'pt13cost',ptCard(180,350,290,134,['电压升高的代价','线路绝缘要求更高','建设费用增加','变压器要求也提高'],'教材书页64。',{stroke:PT_RED,gap:24}),.48,.66);
 ptPut(S,u,'pt13choose',ptCard(500,350,290,134,['怎样选择','看输送功率大小','看输电距离远近','看技术和经济要求'],'教材书页64。',{stroke:PT_GREEN,gap:24}),.58,.76);
 ptPut(S,u,'pt13note',ptText(340,492,'高压是“用绝缘和成本换更小线损”的工程权衡，不是无条件越高越好','th'),.82,.96);
});
step(13,'实际供电不是一个电厂对一批用户的简单一对一。一般发电机组输出电压约 10 kV，先升到几百千伏远距离输送；到用电区后先由一次高压变电站降到 100 kV 左右，再由二次高压变电站降到 10 kV 左右，最后工业用户直接使用较高电压，其他用户经低压变电站得到 220 V/380 V。许多电厂、变电站和用户通过网状线路连成电网，可以降低断电风险、调剂地区供需并合理调度火电、水电、核电。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt14net',{type:'ptNetwork',x:340,y:230,tip:'网状结构是示意，不代表具体地理连接。'},.1,.3);
 ptPut(S,u,'pt14chain',ptCard(340,455,620,94,['电压逐级降低','发电约 10 kV → 升压到几百 kV 远距离输送','一次高压变电站约 100 kV → 二次高压变电站约 10 kV','工业用户或低压变电站 220 V/380 V'],'教材书页65图3.4-3。',{stroke:PT_BLUE,gap:23}),.52,.78);
});
step(13,'教材还介绍了直流输电：发电机发出的仍是交流，用户主要也用交流；送电端先用整流设备把交流变为直流，远距离高压输送后，在用户端再用逆变设备变回交流。这样可减少长距离交流线路中感抗、容抗带来的影响，但大功率整流和逆变设备制造困难。现代特高压直流已成为远距离大容量输电的重要技术。最后记住本节主线：功率一定，高压让电流变小；电流平方决定线损，所以高压输电大幅降低损耗。',(S,u)=>{
 ptWipe(S,u);
 ptPut(S,u,'pt15dc1',ptCard(128,145,170,104,['发电厂','交流发电','同步运行有要求'],'教材书页66。',{stroke:PT_GREEN}),.1,.24);
 ptPut(S,u,'pt15dc2',ptCard(318,145,170,104,['送电端','整流','交流 → 直流'],'减少感抗、容抗影响。',{stroke:PT_PUR}),.24,.38);
 ptPut(S,u,'pt15dc3',ptCard(508,145,170,104,['用户端','逆变','直流 → 交流'],'大功率设备曾是难点。',{stroke:PT_ORANGE}),.38,.52);
 ptPut(S,u,'pt15a1',ptArrow(213,145,228,145,PT_GRAY,'','直流输电链。',{width:3}),.3,.42);
 ptPut(S,u,'pt15a2',ptArrow(403,145,418,145,PT_GRAY,'','直流输电链。',{width:3}),.42,.54);
 ptPut(S,u,'pt15dcnote',ptCard(340,270,590,72,['直流输电按教材范围理解','交流发电 → 整流 → 高压直流输送 → 逆变 → 交流给用户','我国已有 ±1 100 kV 特高压直流输电工程'],'教材书页66～67。',{stroke:PT_CYAN,gap:23}),.54,.72);
 ptPut(S,u,'pt15sum',ptCard(340,420,600,116,['本节最终逻辑','P 一定：I = P/U输电','线损：P损 = I²r = P²r/U输电²','电压损失：ΔU = Ir，用户端电压要扣除它','完整链条：发电 → 升压 → 输电 → 降压 → 用户'],'复习时按这条链检查每个 U、I、P 属于哪一段。',{stroke:PT_RED,fill:'var(--surface)',gap:23}),.72,.94);
});
