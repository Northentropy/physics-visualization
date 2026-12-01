/* 电磁振荡 · 分步导览。所有图像都用同一时间相位计算 q、i 与能量。 */
const LC_RED='#dc2626',LC_BLUE='#2563eb',LC_CYAN='#0891b2',LC_PUR='#7c3aed',LC_ORANGE='#ea580c',LC_GRAY='#64748b',LC_GREEN='#059669',LC_DARK='var(--wire)';
function lcHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
registerType('lcArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,hb=Math.min(11,len*.45),bx=it.x2-hb*ux,by=it.y2-hb*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':lcHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`;
});
registerType('lcCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('lcLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||LC_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 for(const p of it.lines)for(const f of it.arrowFracs||[]){
  const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
  const x=a[0]+(p[b][0]-a[0])*r,y=a[1]+(p[b][1]-a[1])*r;
  s+=lcHead(x,y,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color||LC_GRAY,it.headSize||6);
 }
 return s+'</g>';
});
/* 左侧竖放电容器、底部线圈。规定 i 正方向为使上极板正电荷增加的逆时针方向。 */
registerType('lcCircuit',(it,T,o,tp)=>{
 const x=it.x,y=it.y,sc=it.scale||1,q=it.q??1,ii=it.i??0;
 const L=x-105*sc,R=x+105*sc,YT=y-70*sc,YB=y+70*sc;
 let s=`<g${o}${tp}>`;
 function wire(pts,width=3*sc,op=.9){s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${LC_DARK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`}
 wire([[L,YT],[R,YT],[R,YB],[x+43*sc,YB]]);
 wire([[x-43*sc,YB],[L,YB],[L,y+12*sc]]);wire([[L,y-12*sc],[L,YT]]);
 /* 电容器：左支路上下两块水平极板。 */
 s+=`<line x1="${L-27*sc}" y1="${y-12*sc}" x2="${L+27*sc}" y2="${y-12*sc}" stroke="${LC_PUR}" stroke-width="${4*sc}" stroke-linecap="round"/><line x1="${L-27*sc}" y1="${y+12*sc}" x2="${L+27*sc}" y2="${y+12*sc}" stroke="${LC_PUR}" stroke-width="${4*sc}" stroke-linecap="round"/>`;
 const qm=Math.abs(q),sgn=q>=0?1:-1,ns=Math.round(qm*3);
 if(qm>.04){
  for(let k=0;k<ns;k++){
   const xx=L+(-18+k*18)*sc,up=sgn>0?'+':'−',dn=sgn>0?'−':'+';
   s+=T(xx,y-24*sc,up,'th')+T(xx,y+24*sc,dn,'th');
  }
  const ey=y+(sgn>0?-8:8)*sc,ey2=y+(sgn>0?8:-8)*sc;
  s+=`<line x1="${L}" y1="${ey}" x2="${L}" y2="${ey2}" stroke="${LC_PUR}" stroke-width="${1.8*sc}" opacity="${(.35+.6*qm).toFixed(2)}"/>${lcHead(L,ey2,sgn>0?Math.PI/2:-Math.PI/2,LC_PUR,5*sc)}`;
 }
 s+=T(L-42*sc,y-24*sc,'C','th','end')+T(L+34*sc,y+25*sc,'电场能∝q²','tiny','start');
 /* 线圈：底部水平的电感符号。 */
 const x0=x-43*sc,x1=x+43*sc,gap=16*sc;
 wire([[x0,YB],[x0+6*sc,YB]],3*sc,.95);
 for(let k=0;k<5;k++){const cx=x0+10*sc+k*gap;s+=`<path d="M${cx-8*sc} ${YB} A${8*sc} ${10*sc} 0 0 1 ${cx+8*sc} ${YB}" fill="none" stroke="${LC_CYAN}" stroke-width="${3.2*sc}" stroke-linecap="round"/>`}
 wire([[x1-6*sc,YB],[x1,YB]],3*sc,.95);
 const im=Math.abs(ii);
 if(im>.03){
  s+=`<path d="M${x0-4*sc} ${YB} H${x1+4*sc}" stroke="${LC_CYAN}" stroke-width="${10*sc}" opacity="${(.08+.28*im).toFixed(2)}" stroke-linecap="round"/>`;
  const dir=ii>=0?1:-1,ax=x+dir*47*sc;
  s+=`<line x1="${x-dir*38*sc}" y1="${YB-25*sc}" x2="${ax}" y2="${YB-25*sc}" stroke="${LC_CYAN}" stroke-width="${2.2*sc}" opacity="${(.3+.65*im).toFixed(2)}" stroke-dasharray="6 4"/>${lcHead(ax,YB-25*sc,dir>0?0:Math.PI,LC_CYAN,5.5*sc)}`;
 }
 s+=T(x,YB+22,'L','th')+T(x,YB+46,'磁场能 ∝ i²','tiny');
 /* 正方向和实际电流方向。 */
 s+=`<line x1="${x+42*sc}" y1="${YT-18*sc}" x2="${x-20*sc}" y2="${YT-18*sc}" stroke="${LC_GRAY}" stroke-width="1.7" stroke-dasharray="5 4"/>${lcHead(x-20*sc,YT-18*sc,Math.PI,LC_GRAY,5*sc)}`;
 s+=T(x+62*sc,YT-18*sc,'i 正方向','tiny','start');
 if(im>.035){
  const dir=ii>=0?-1:1,sx=x-dir*56*sc,ex=x+dir*56*sc;
  s+=`<line x1="${sx}" y1="${YT}" x2="${ex}" y2="${YT}" stroke="${LC_ORANGE}" stroke-width="${3+3*im*sc}" stroke-linecap="round" opacity="${(.35+.6*im).toFixed(2)}"/>${lcHead(ex,YT,dir>0?0:Math.PI,LC_ORANGE,7*sc)}`;
 }else s+=T(x+12*sc,YT+19*sc,'此刻 i = 0','ts');
 if(it.labels!==false){
  s+=T(x,y-103*sc,it.title||'LC 振荡电路','th')+T(R+13*sc,y,'闭合回路','tiny','start');
 }
 if(it.note)s+=T(x,y+160*sc,it.note,'ts');
 return s+'</g>';
});
registerType('lcGraph',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,left=it.left??40,right=it.right??14,top=it.top??20,bottom=it.bottom??30;
 const ymin=it.ymin??-1.18,ymax=it.ymax??1.18;
 const X=f=>x+left+f*(it.w-left-right),Y=v=>y+top+(ymax-v)/(ymax-ymin)*(it.h-top-bottom);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 const zeroY=(ymin<0&&ymax>0)?Y(0):y+it.h-bottom;
 s+=`<line x1="${X(0)}" y1="${zeroY}" x2="${X(1)}" y2="${zeroY}" stroke="var(--border-strong)" stroke-width="1.3"/><line x1="${X(0)}" y1="${y+it.h-bottom}" x2="${X(0)}" y2="${y+top}" stroke="var(--border-strong)" stroke-width="1.3"/>`;
 s+=lcHead(X(1),zeroY,0,LC_GRAY,5)+lcHead(X(0),y+top,-Math.PI/2,LC_GRAY,5);
 s+=T(X(1)-2,zeroY+16,it.xlabel||'t','tiny','end')+T(X(0)-7,y+top+2,it.ylabel||'','tiny','end');
 for(const tick of it.xticks||[]){const xx=X(tick.f);s+=`<line x1="${xx}" y1="${zeroY-4}" x2="${xx}" y2="${zeroY+4}" stroke="var(--border-strong)" stroke-width="1.1"/>${T(xx,y+it.h-10,tick.label,'tiny')}`}
 (it.series||[]).forEach((ser,idx)=>{
  const pts=(ser.pts||[]).map(p=>[X(p[0]),Y(p[1])]);
  if(pts.length>1)s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${ser.color}" stroke-width="${ser.width||3}" stroke-linecap="round" stroke-linejoin="round"${ser.dash?' stroke-dasharray="7 5"':''} opacity="${ser.op??1}"/>`;
  if(ser.label)s+=T(X(1)-6-idx*70,y+9,ser.label,'tiny','end');
 });
 if(it.probe){const px=X(it.probe.f);s+=`<line x1="${px}" y1="${y+top}" x2="${px}" y2="${y+it.h-bottom}" stroke="${it.probe.color||LC_ORANGE}" stroke-width="1.6" stroke-dasharray="4 4" opacity=".78"/>`;(it.probe.vals||[]).forEach(v=>{s+=`<circle cx="${px}" cy="${Y(v.v)}" r="5" fill="${v.color}" stroke="var(--surface)" stroke-width="1.4"/>`});if(it.probe.label){const atEnd=it.probe.f>.92;s+=T(px+(atEnd?-7:7),y+top+8,it.probe.label,'tiny',atEnd?'end':'start')}}
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
registerType('lcTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||34;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+22+i*rh;if(i)s+=`<line x1="${x}" y1="${yy-rh/2}" x2="${x+it.w}" y2="${yy-rh/2}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){s+=T(cx+cw[j]/2,yy,r[j],i===0?'th':'tm');cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
/* 同一相位驱动的电路、能量条和 q/i 图像。 */
registerType('lcSync',(it,T,o,tp)=>{
 const x=it.x,y=it.y,ph=it.phase??0,q=Math.cos(ph),ii=-Math.sin(ph),rawf=ph/(2*Math.PI),f=it.noWrap?rawf:((rawf%1)+1)%1;
 let s=`<g${o}${tp}><rect x="${x-315}" y="${y-165}" width="630" height="330" rx="13" fill="var(--surface)" stroke="var(--border-strong)"/>`;
 s+=T(x,y-149,it.title||'同一时刻：电路、能量、q-t / i-t 图像','th');
 s+=DRAWERS.lcCircuit.draw({x:x-185,y:y-38,scale:.62,q,i:ii,labels:false},T,'','');
 const bx=x-278,by=y+88,bw=174,bh=13,eq=q*q,ei=ii*ii;
 function bar(yy,frac,color,label,val){s+=`<rect x="${bx}" y="${yy}" width="${bw}" height="${bh}" rx="7" fill="var(--track)"/><rect x="${bx}" y="${yy}" width="${bw*frac}" height="${bh}" rx="7" fill="${color}"/>${T(bx,yy+25,label,'tiny','start')}${T(bx+bw,yy+25,val,'tiny','end')}`}
 bar(by-8,eq,LC_PUR,'电场能 ∝ q²',Math.round(eq*100)+'%');bar(by+42,ei,LC_CYAN,'磁场能 ∝ i²',Math.round(ei*100)+'%');
 const qs=[],is=[];for(let k=0;k<=120;k++){const ff=k/120;qs.push([ff,Math.cos(2*Math.PI*ff)]);is.push([ff,-Math.sin(2*Math.PI*ff)])}
 s+=DRAWERS.lcGraph.draw({x:x+119,y:y+37,w:372,h:222,title:'q、i 随时间变化（归一化）',series:[{pts:qs,color:LC_PUR,width:3,label:'q/Q0'},{pts:is,color:LC_ORANGE,width:3,dash:true,label:'i/Im'}],xticks:[{f:0,label:'0'},{f:.25,label:'T/4'},{f:.5,label:'T/2'},{f:.75,label:'3T/4'},{f:1,label:'T'}],probe:{f,vals:[{v:q,color:LC_PUR},{v:ii,color:LC_ORANGE}],label:'此刻'},ylabel:'归一化'},T,'','');
 return s+'</g>';
});
function lcWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function lcPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function lcText(x,y,s,c='ts',tip,a='middle'){return{type:'text',x,y,s,c,tip,a}}
function lcCard(x,y,w,h,rows,tip,extra={}){return{type:'lcCard',x,y,w,h,rows,tip,...extra}}
function lcArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'lcArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function lcCircuit(x,y,scale,q,i,tip,extra={}){return{type:'lcCircuit',x,y,scale,q,i,tip,...extra}}
function lcSync(x,y,phase,tip,extra={}){return{type:'lcSync',x,y,phase,tip,...extra}}
function lcCos(n=121){const a=[];for(let k=0;k<n;k++){const f=k/(n-1);a.push([f,Math.cos(2*Math.PI*f)])}return a}
function lcNegSin(n=121){const a=[];for(let k=0;k<n;k++){const f=k/(n-1);a.push([f,-Math.sin(2*Math.PI*f)])}return a}
function lcDamped(n=170){const a=[];for(let k=0;k<n;k++){const f=k/(n-1),ph=2*Math.PI*f*2.2,amp=Math.exp(-1.05*f);a.push([f,amp*Math.cos(ph)])}return a}

chapter('1 · 从实验现象到 LC 振荡电路');
step(12,'水波要靠不断击打水面才能持续；广播、电视接收的电磁波，也需要持续变化的电流来产生。教材先做一个演示：用电源给电容器充电，再把开关掷向线圈一侧，让电容器通过线圈放电，电压传感器会显示出周期性变化的电压。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo1a',lcCard(170,155,280,130,['机械振动的启发','一颗石子：只有一阵涟漪','持续击打水面：才有持续水波','要持续电磁波，也要持续变化的电流'],'教材书页71“问题”的开篇类比。',{stroke:LC_BLUE}),.08,.3);
 lcPut(S,u,'eo1b',{type:'lcCircuit',x:492,y:180,scale:.62,q:1,i:0,title:'演示电路（充电后接到线圈）',tip:'教材图4.1-1甲的简化：单刀双掷开关先接电源充电，再接线圈放电。'},.24,.42);
 lcPut(S,u,'eo1c',lcCard(492,385,300,96,['观察对象','电压传感器接在电容器两极板间','显示器上的电压波形周期性变化','电流也发生周期性变化'],'教材书页71演示。',{stroke:LC_GREEN}),.52,.72);
 lcPut(S,u,'eo1q',lcCard(340,502,600,54,['本节核心问题','怎样由线圈和电容器得到持续变化的电流？','电流、电荷和能量在振荡中怎样配合？'],'教材书页71问题与本节主线。',{stroke:LC_RED,fill:'var(--surface)'}),.76,.94);
});
step(13,'大小和方向都做周期性迅速变化的电流叫振荡电流，产生振荡电流的电路叫振荡电路。开关置于线圈一侧时，由电感线圈 L 和电容器 C 组成的电路，就是最简单的振荡电路，称为 LC 振荡电路。振荡电流实际上就是交变电流，只是习惯上指频率很高的交变电流。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo2cir',lcCircuit(235,220,.78,1,0,'LC 振荡电路示意。',{title:'LC 振荡电路',note:'先只看构造：一个电容器 C + 一个电感线圈 L 接成闭合回路'}),.08,.3);
 lcPut(S,u,'eo2a',lcCard(525,150,230,94,['振荡电流','大小周期性变化','方向也周期性变化','通常指频率很高的交变电流'],'教材书页72定义与页边说明。',{stroke:LC_ORANGE}),.34,.52);
 lcPut(S,u,'eo2b',lcCard(525,270,230,94,['振荡电路','能产生振荡电流','最简单形式','电感 L + 电容 C'],'教材书页72。',{stroke:LC_CYAN}),.5,.68);
 lcPut(S,u,'eo2c',lcCard(525,390,230,94,['符号约定','q：上极板电荷','i 正方向：使 q 增大','实际电流可与正方向相反'],'本页为图像相位关系规定的方向。',{stroke:LC_PUR}),.66,.86);
 lcPut(S,u,'eo2note',lcText(340,510,'后面的 q、i 正负都按这个约定看；换正方向只会把 i-t 图像整体翻折，不改变物理过程','ts'),.82,.96);
});
step(13,'第一阶段是“刚要放电”：开关刚掷向线圈一侧时，电路里没有电流，电容器两极板上的电荷最多。此时电容器里的电场最强，电路中的能量全部储存在电容器的电场中。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo3cir',lcCircuit(220,230,.82,1,0,'教材图4.1-2甲a。上极板先按带正电画。'),.08,.28);
 lcPut(S,u,'eo3a',lcCard(525,170,230,104,['时刻 a','q = 最大值','i = 0','电场最强，磁场为 0'],'教材书页72第一段。',{stroke:LC_PUR}),.34,.52);
 lcPut(S,u,'eo3b',lcCard(525,318,230,104,['能量状态','电场能最大','磁场能 = 0','全部能量在电场中'],'教材书页73能量分析。',{stroke:LC_GREEN}),.52,.7);
 lcPut(S,u,'eo3bar1',{type:'lcArrow',x1:405,y1:410,x2:405,y2:356,color:LC_PUR,width:18,noHead:true,tip:'紫色粗条表示电场能相对大小。'},.64,.78);
 lcPut(S,u,'eo3bar2',{type:'lcArrow',x1:455,y1:410,x2:455,y2:410,color:LC_CYAN,width:18,noHead:true,tip:'青色粗条表示磁场能相对大小，此刻为零。'},.7,.82);
 lcPut(S,u,'eo3lab',lcText(430,438,'电场能 █████　磁场能 0','tm'),.78,.92);
 lcPut(S,u,'eo3warn',lcCard(235,480,360,56,['先记住这个“反直觉”起点','电荷最多时，电流反而是零','“有电荷”不等于“此刻电流大”'],'本节第一个易错点。',{stroke:LC_RED,fill:'var(--surface)'}),.72,.92);
});

chapter('2 · 四个阶段：自感让振荡继续下去');
step(14,'第二阶段是放电：电容器开始放电后，由于线圈的自感作用，放电电流不能立刻达到最大值，而是由 0 逐渐增大；同时极板上的电荷逐渐减少。能量上，电场逐渐减弱、线圈磁场逐渐增强，电场能逐渐转化为磁场能。',(S,u)=>{
 lcWipe(S,u);
 const ph=Math.PI/4;
 lcPut(S,u,'eo4cir',lcCircuit(215,225,.78,Math.cos(ph),-Math.sin(ph),'放电中途示意：q 仍为正但正在减少，实际电流方向与 i 正方向相反。'),.08,.28);
 lcPut(S,u,'eo4a',lcCard(512,125,250,84,['q：减少','上极板正电荷变少','电场 E 减弱'],'教材书页72。',{stroke:LC_PUR}),.32,.48);
 lcPut(S,u,'eo4b',lcCard(512,232,250,84,['|i|：从 0 增大','不能立刻达到最大','原因：线圈自感作用'],'教材书页72。',{stroke:LC_ORANGE}),.44,.6);
 lcPut(S,u,'eo4c',lcCard(512,339,250,84,['能量','电场能 → 磁场能','两者此消彼长'],'教材书页73。',{stroke:LC_GREEN}),.56,.72);
 lcPut(S,u,'eo4fl',{type:'lcLines',lines:[[[378,413],[435,413],[493,413]],[[380,448],[435,448],[490,448]]],color:LC_GRAY,width:2.6,arrowFracs:[.9],tip:'能量转化方向示意。'},.68,.82);
 lcPut(S,u,'eo4note',lcText(340,505,'放电不是“电流一上来就最大”：自感会阻碍电流的突变，所以电流只能逐渐增大','th'),.78,.96);
});
step(13,'第三阶段是放电完毕的瞬间：极板上没有电荷，放电电流达到最大值。此时电场能为 0，全部能量转化为线圈的磁场能。这里最反直觉：电流最大时，电容器电荷恰恰是 0，而不是也最大。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo5sync',lcSync(340,270,Math.PI/2,'严格同一相位：q=0 时 i 的大小最大；图中 i 为负，表示实际方向与规定正方向相反。',{title:'放电完毕瞬间：q = 0，|i| 最大'}),.08,.3);
 lcPut(S,u,'eo5a',lcCard(135,493,230,72,['q = 0','电场能 = 0','电压也为 0'],'教材书页72、75练习答案。',{stroke:LC_PUR,fill:'var(--surface)'}),.48,.66);
 lcPut(S,u,'eo5b',lcCard(340,493,230,72,['|i| 最大','磁场 B 最强','磁场能最大'],'教材书页72、73。',{stroke:LC_CYAN,fill:'var(--surface)'}),.58,.76);
 lcPut(S,u,'eo5c',lcCard(545,493,230,72,['易错判断','“电流最大”不是','“电荷最多”'],'本页灵魂辨析。',{stroke:LC_RED,fill:'var(--surface)'}),.68,.9);
});
step(14,'第四阶段是反向充电：电容器放电完毕时，线圈自感不会让电流立即减小为 0，而是要阻碍电流的变化，使电流保持原方向继续流动并逐渐减小。继续流动的电流把电容器反向充电，两极板带上与原来相反的电荷；充电完毕时电流减小为 0，极板电荷又达到最多。',(S,u)=>{
 lcWipe(S,u);
 const ph=3*Math.PI/4;
 lcPut(S,u,'eo6cir',lcCircuit(215,222,.78,Math.cos(ph),-Math.sin(ph),'反向充电中途：实际电流仍沿放电时的方向，q 已变号。'),.08,.28);
 lcPut(S,u,'eo6a',lcCard(514,112,250,82,['自感的关键作用','阻碍电流变化','电流保持原方向继续流'],'教材书页72～73。',{stroke:LC_CYAN}),.32,.48);
 lcPut(S,u,'eo6b',lcCard(514,216,250,82,['反向充电','极板电荷与原来相反','电荷量绝对值逐渐增多'],'教材书页73。',{stroke:LC_PUR}),.46,.62);
 lcPut(S,u,'eo6c',lcCard(514,320,250,82,['能量回流','磁场能 → 电场能','磁场减弱，电场增强'],'教材书页73。',{stroke:LC_GREEN}),.6,.76);
 lcPut(S,u,'eo6end',lcCard(340,474,600,66,['到 c 点','q 达到反向最大，i = 0','若没有自感维持电流，电容器放电完毕时振荡就会停住','自感是振荡能持续下去的关键'],'本页核心因果。',{stroke:LC_RED,fill:'var(--surface)'}),.74,.94);
});
step(13,'此后电容器再放电、再充电，电路中不断重复“放电—反向充电—反向放电—正向充电”的过程，于是出现大小、方向都在变化的振荡电流。在整个过程中，电流 i、极板电荷量 q、电容器里的电场强度 E、线圈里的磁感应强度 B 都在周期性变化，这种现象就是电磁振荡。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo7sync',lcSync(340,263,5*Math.PI/4,'完成半周期后进入再放电阶段。',{title:'不断重复：q、i、E、B 都周期性变化'}),.08,.26);
 const yy=492;
 lcPut(S,u,'eo7a',lcCard(112,yy,160,72,['a','q 正最大','i = 0'],'四阶段循环。',{stroke:LC_PUR}),.48,.62);
 lcPut(S,u,'eo7b',lcCard(285,yy,160,72,['b','q = 0','|i| 最大'],'放电完毕。',{stroke:LC_CYAN}),.56,.7);
 lcPut(S,u,'eo7c',lcCard(455,yy,160,72,['c','q 负最大','i = 0'],'反向充电完毕。',{stroke:LC_PUR}),.64,.78);
 lcPut(S,u,'eo7d',lcCard(590,yy,122,72,['d/e','再放电','再充电'],'完成循环。',{stroke:LC_ORANGE}),.72,.88);
});
step(13,'教材把电磁振荡同机械振动作类比：二者本质不同，但都有周期性变化的物理量。机械振动中位移 x、速度 v、加速度 a 周期性变化，动能与势能周期性转化；电磁振荡中 q、i、E、B 周期性变化，电场能与磁场能周期性转化。可以借“势能↔动能”帮助理解“电场能↔磁场能”，但不能说电容器真的在做机械运动。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo8tab',{type:'lcTable',x:340,y:235,w:590,h:274,title:'教材类比：共同点是“周期性变化与能量转化”',cols:[1.1,1.25,1.25,1.25],rows:[['','机械振动','电磁振荡','共同点'],['周期性物理量','x、v、a','q、i、E、B','都随时间周期变化'],['能量形式','动能、势能','磁场能、电场能','两种能量相互转化'],['理想情况','无阻力则等幅','无能量损耗则等幅','能量总量保持不变']],rh:62,tip:'教材书页73“思考与讨论”前后的类比。'},.08,.3);
 lcPut(S,u,'eo8a',lcCard(170,430,280,96,['可以类比的部分','q ↔ x（偏离的程度）','i ↔ v（变化的快慢）','电场能 ↔ 势能，磁场能 ↔ 动能'],'只是帮助理解，不是等同。',{stroke:LC_GREEN}),.48,.68);
 lcPut(S,u,'eo8b',lcCard(510,430,280,96,['不能类比过头','电磁振荡不是机械振动','没有电荷在两板间“来回穿过”电容器','电流方向和电荷分布按电路规律判断'],'避免错误图景。',{stroke:LC_RED}),.6,.84);
 lcPut(S,u,'eo8note',lcText(340,514,'抓住共同结构：一个量储存“势”的能量，另一个量表示变化的快慢，两种能量来回转化','th'),.82,.96);
});

chapter('3 · q-t / i-t 图像：相位差四分之一周期');
step(16,'灵魂画面来了：同一条时间轴上同时看 q-t 与 i-t。这里严格采用前面规定的正方向，使 i 就是 q 的变化率：q 最大或反向最大时曲线瞬时变化率为 0，所以 i=0；q 经过 0 时变化最快，所以 |i| 最大。因而 q 和 i 不同时达到最大，峰值错开四分之一周期。播放这一步时，左侧电路、能量条和右侧两条曲线都由同一个时间相位驱动。',(S,u)=>{
 lcWipe(S,u);
 const ph=2*Math.PI*seg(u,.16,.92);
 lcPut(S,u,'eo9sync',lcSync(340,267,ph,'同一相位驱动：电路中的 q、i、能量条和右侧曲线探针严格同步。',{title:'同一时刻：电路、能量、q-t / i-t 图像',noWrap:true}),.05,.16);
 lcPut(S,u,'eo9a',lcCard(129,493,210,72,['q 最大时','q-t 曲线最平','i = 0'],'变化率为零。',{stroke:LC_PUR,fill:'var(--surface)'}),.62,.76);
 lcPut(S,u,'eo9b',lcCard(340,493,210,72,['q 过零时','q-t 曲线最陡','|i| 最大'],'变化率最大。',{stroke:LC_ORANGE,fill:'var(--surface)'}),.7,.84);
 lcPut(S,u,'eo9c',lcCard(551,493,210,72,['相位关系','峰值错开 T/4','不是“同时最大”'],'四分之一周期。',{stroke:LC_RED,fill:'var(--surface)'}),.78,.94);
});
step(13,'把四个特殊时刻标在图像上：a 点 q 正最大、i=0；b 点 q=0、放电电流最大；c 点 q 负最大、i=0；随后再经过 q=0 时反向电流最大，最后回到初始状态，完成一个周期。图像中 i 的正负只表示相对规定正方向的方向；判断能量大小时看平方，不看正负。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo10g',{type:'lcGraph',x:340,y:238,w:600,h:310,title:'四个特殊时刻在 q-t / i-t 图像上',series:[{pts:lcCos(),color:LC_PUR,width:3.2,label:'q/Q0'},{pts:lcNegSin(),color:LC_ORANGE,width:3,dash:true,label:'i/Im'}],xticks:[{f:0,label:'a · 0'},{f:.25,label:'b · T/4'},{f:.5,label:'c · T/2'},{f:.75,label:'3T/4'},{f:1,label:'T'}],probe:{f:.5,vals:[{v:-1,color:LC_PUR},{v:0,color:LC_ORANGE}],label:'c'},ylabel:'归一化',tip:'q=Q0cos(2πt/T)，i=−Im sin(2πt/T)，因此 i 是 q 的变化率。'},.08,.28);
 lcPut(S,u,'eo10a',lcArrow(130,145,88,112,LC_PUR,'a','q正最大，i=0。',{width:2.6,lx:28,ly:18}),.42,.55);
 lcPut(S,u,'eo10b',lcArrow(216.5,190,216.5,343,LC_ORANGE,'b','q=0，放电电流最大；因正方向规定，曲线在负最大。',{width:2.6,lx:10,ly:-28}),.52,.65);
 lcPut(S,u,'eo10c',lcArrow(394,330,360,356,LC_PUR,'c','q负最大，i=0。',{width:2.6,lx:28,ly:-10}),.62,.75);
 lcPut(S,u,'eo10note',lcCard(340,493,600,62,['看能量的正确方法','电场能看 q²，磁场能看 i²','q、i 的正负表示方向和极性，正负号本身不决定能量正负'],'避免把负电荷量理解成负能量。',{stroke:LC_GREEN,fill:'var(--surface)'}),.76,.94);
});

chapter('4 · 能量损耗、周期频率与教材例题');
step(13,'如果没有能量损耗，振荡可以永远持续，振荡电流振幅保持不变。但任何电路都有电阻，总有一部分能量转化为内能；还会有一部分能量以电磁波形式辐射出去。于是电路能量逐渐减少，振荡电流振幅逐渐减小，最后停止，这就是阻尼振荡。若能适时补充能量补偿损耗，就能得到振幅不变的等幅振荡；实际电路中由电源通过电子器件为 LC 电路补充能量。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo11g1',{type:'lcGraph',x:185,y:190,w:300,h:190,title:'无阻尼：等幅振荡',series:[{pts:lcCos(),color:LC_PUR,width:2.8,label:'q'}],xticks:[{f:0,label:'0'},{f:1,label:'t'}],tip:'教材图4.1-3等幅振荡。'},.08,.26);
 lcPut(S,u,'eo11g2',{type:'lcGraph',x:495,y:190,w:300,h:190,title:'有损耗：阻尼振荡',series:[{pts:lcDamped(),color:LC_PUR,width:2.8,label:'q'}],xticks:[{f:0,label:'0'},{f:1,label:'t'}],tip:'振幅因内能和电磁辐射损耗而逐渐减小；波形是示意。'},.2,.38);
 lcPut(S,u,'eo11a',lcCard(170,392,280,104,['能量去向','导线电阻 → 内能','一部分能量 → 电磁波辐射','总能量逐渐减少'],'教材书页73～74。',{stroke:LC_RED}),.46,.64);
 lcPut(S,u,'eo11b',lcCard(510,392,280,104,['怎样维持等幅','适时补充能量','补偿损耗','实际由电源通过电子器件补充'],'教材书页74。',{stroke:LC_GREEN}),.58,.78);
 lcPut(S,u,'eo11note',lcText(340,507,'教材本节只要求定性认识阻尼与等幅，不要求推导衰减曲线公式','ts'),.8,.96);
});
step(14,'电磁振荡完成一次周期性变化需要的时间叫周期；完成周期性变化的次数与所用时间之比叫频率。教材直接给出理论结果：T=2π√(LC)，f=1/(2π√(LC))。因此 L 或 C 越大，充放电越慢，周期越长、频率越低；适当选择电容器和电感线圈，就能得到需要的周期和频率。无能量损耗且不受外界影响时，这叫固有周期和固有频率。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo12eq',lcCard(340,125,600,108,['LC 振荡电路','T = 2π√(LC)','f = 1 / (2π√(LC))','T 单位 s，f 单位 Hz，L 单位 H，C 单位 F'],'教材书页74给出定量公式。',{stroke:LC_GREEN,fill:'var(--surface)'}),.08,.28);
 lcPut(S,u,'eo12a',lcCard(170,300,280,126,['L 变大','自感“惯性”更强','充放电更慢','T 变长，f 变低','T ∝ √L'],'教材“思考与讨论”的定性关系。',{stroke:LC_CYAN}),.42,.62);
 lcPut(S,u,'eo12b',lcCard(510,300,280,126,['C 变大','同样电压下可储更多电荷','充放电更慢','T 变长，f 变低','T ∝ √C'],'教材“思考与讨论”的定性关系。',{stroke:LC_PUR}),.52,.72);
 lcPut(S,u,'eo12warn',lcCard(340,465,600,72,['使用条件','这里指无能量损耗、不受其他外界条件影响的固有周期和固有频率','实际线圈电阻、辐射和外部电路都会影响振荡'],'教材书页74～75。',{stroke:LC_RED,fill:'var(--surface)'}),.74,.94);
});
step(14,'教材例题验算：L=30 μH=30×10⁻⁶ H，可调电容范围 C=1.2～270 pF。电容越小频率越高：C=1.2 pF 时 f≈2.65×10⁷ Hz；电容越大频率越低：C=270 pF 时 f≈1.77×10⁶ Hz。所以频率范围是 1.77×10⁶～2.65×10⁷ Hz。注意 pF 是 10⁻¹² F，μH 是 10⁻⁶ H，单位换算最容易错。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo13a',lcCard(170,203,280,216,['高频端：C 最小','L = 30×10⁻⁶ H','C = 1.2×10⁻¹² F','f = 1/(2π√LC)','≈ 2.65×10⁷ Hz','= 26.5 MHz'],'教材书页75例题。',{stroke:LC_GREEN}),.1,.34);
 lcPut(S,u,'eo13b',lcCard(510,203,280,216,['低频端：C 最大','L = 30×10⁻⁶ H','C = 270×10⁻¹² F','f = 1/(2π√LC)','≈ 1.77×10⁶ Hz','= 1.77 MHz'],'教材书页75例题。',{stroke:LC_ORANGE}),.24,.48);
 lcPut(S,u,'eo13chk',lcCard(340,420,600,92,['反代核对','2π√(30×10⁻⁶×1.2×10⁻¹²) ≈ 3.77×10⁻⁸ s','2π√(30×10⁻⁶×270×10⁻¹²) ≈ 5.65×10⁻⁷ s','频率范围：1.77×10⁶～2.65×10⁷ Hz','电容变为 225 倍，频率变为 1/15'],'用本页脚本核算到三位有效数字。',{stroke:LC_PUR,fill:'var(--surface)'}),.58,.9);
});
step(13,'教材练习还把同一规律用到收音机和液位计：固定 L 时，535～1605 kHz 的频率比为 1:3，由 f∝1/√C 可得最大电容与最小电容之比为 9:1；储罐液面降低时极板间电介质减少，电容减小，所以 LC 回路振荡频率增大。最后收束：LC 振荡靠电场能与磁场能周期性转化维持，自感让电流不在放电完毕时立刻消失；q 与 i 的峰值错开 T/4；T=2π√(LC)。',(S,u)=>{
 lcWipe(S,u);
 lcPut(S,u,'eo14a',lcCard(170,142,280,112,['练习：收音机调谐','fmin = 535 kHz','fmax = 1605 kHz = 3×535 kHz','f ∝ 1/√C','Cmax : Cmin = 9 : 1'],'教材书页75练习3及答案。',{stroke:LC_BLUE}),.08,.3);
 lcPut(S,u,'eo14b',lcCard(510,142,280,112,['练习：液位计','液面降低 → 电介质减少','C 减小','f = 1/(2π√LC) 增大','频率变化反映液位'],'教材书页75练习4及答案。',{stroke:LC_GREEN}),.18,.4);
 lcPut(S,u,'eo14c',lcCard(170,326,280,116,['振荡机制','电场能 ↔ 磁场能','自感阻碍电流突变','放电完毕后电流继续','于是反向充电并循环'],'核心因果链。',{stroke:LC_CYAN}),.44,.64);
 lcPut(S,u,'eo14d',lcCard(510,326,280,116,['图像与公式','q 最大 ↔ i = 0','q = 0 ↔ |i| 最大','峰值错开 T/4','T = 2π√(LC)'],'本节必会结论。',{stroke:LC_ORANGE}),.54,.74);
 lcPut(S,u,'eo14go',lcCard(340,493,600,62,['接下来去实验台','调 L、C 和能量损耗','看电荷、电流、能量条、q-t/i-t 曲线四者严格同步','重点停在 T/4、T/2 检查反直觉关系'],'任务卡会按顺序引导。',{stroke:LC_PUR,fill:'var(--surface)'}),.76,.94);
});
