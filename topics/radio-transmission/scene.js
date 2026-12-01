/* 无线电波的发射和接收 · 分步导览。波形按载波、信号、调幅、调频的数学关系直接生成。 */
const RT_RED='#dc2626',RT_BLUE='#2563eb',RT_CYAN='#0891b2',RT_PUR='#7c3aed',RT_ORANGE='#ea580c',RT_GRAY='#64748b',RT_GREEN='#059669',RT_DARK='#334155',RT_PINK='#db2777';
function rtHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function rtLine(x1,y1,x2,y2,c,w=2,dash=false,op=1){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''} opacity="${op}"/>`}
function rtPoly(points,c,w=2.5,dash=false,op=1){return`<polyline points="${points.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="7 5"':''} opacity="${op}"/>`}
registerType('rtCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length;
 let gap=it.gap||23;
 if(n>1)gap=Math.min(gap,(it.h-24)/(n-1));
 const first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('rtArrow',(it,T,o,tp)=>{
 const dx=it.x2-it.x1,dy=it.y2-it.y1,len=Math.hypot(dx,dy);
 if(len<3)return `<g${o}${tp}><circle cx="${it.x1}" cy="${it.y1}" r="3.5" fill="${it.color}"/></g>`;
 const ux=dx/len,uy=dy/len,hb=Math.min(11,len*.45),bx=it.x2-hb*ux,by=it.y2-hb*uy;
 return `<g${o}${tp}><line x1="${it.x1}" y1="${it.y1}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 5"':''} opacity="${it.lineOp??1}"/>${it.noHead?'':rtHead(it.x2,it.y2,Math.atan2(dy,dx),it.color,it.headSize||7)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`;
});
registerType('rtLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>rtPoly(p,it.color||RT_GRAY,it.width||2.5,it.dash,it.lineOp??1)).join('')}`;
 for(const p of it.lines)for(const f of it.arrowFracs||[]){
  const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1);
  const x=a[0]+(p[b][0]-a[0])*r,y=a[1]+(p[b][1]-a[1])*r;
  s+=rtHead(x,y,Math.atan2(p[b][1]-a[1],p[b][0]-a[0]),it.color||RT_GRAY,it.headSize||6);
 }
 return s+'</g>';
});
function rtWaveValues(kind,n=180,fc=9.5,fs=1.35){
 const a=[],env=[];const m=.65,fdev=2.28,beta=fdev/fs;
 for(let k=0;k<n;k++){
  const q=k/(n-1),ph=2*Math.PI*fc*q,sph=2*Math.PI*fs*q,sig=Math.cos(sph);
  let v;
  if(kind==='signal')v=sig;
  else if(kind==='am')v=(1+m*sig)/(1+m)*Math.sin(ph);
  else if(kind==='fm')v=Math.sin(ph+beta*Math.sin(sph));
  else v=Math.sin(ph);
  a.push([q,v]);
  env.push([q,(1+m*sig)/(1+m)]);
 }
 return{pts:a,env};
}
registerType('rtWavePanel',(it,T,o,tp)=>{
 const x=it.x,y=it.y,w=it.w,h=it.h,left=it.left??26,right=it.right??12,top=it.top??18,bottom=it.bottom??20;
 const data=rtWaveValues(it.kind||'carrier',it.n||190,it.fc??9.5,it.fs??1.35);
 const ymin=-1.22,ymax=1.22,X=f=>x+left+f*(w-left-right),Y=v=>y+top+(ymax-v)/(ymax-ymin)*(h-top-bottom),zero=Y(0);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>`;
 s+=rtLine(X(0),zero,X(1),zero,RT_GRAY,1.1,true,.75)+rtLine(X(0),y+h-bottom,X(0),y+top,RT_GRAY,1.2)+rtHead(X(1),zero,0,RT_GRAY,5)+rtHead(X(0),y+top,-Math.PI/2,RT_GRAY,5);
 if(it.kind==='am'&&it.envelope!==false){
  const up=data.env.map(p=>[X(p[0]),Y(p[1])]),dn=data.env.map(p=>[X(p[0]),Y(-p[1])]);
  s+=rtPoly(up,RT_PINK,1.8,true,.9)+rtPoly(dn,RT_PINK,1.8,true,.9);
 }
 const pts=data.pts.map(p=>[X(p[0]),Y(Math.max(ymin,Math.min(ymax,p[1])))]);
 s+=rtPoly(pts,it.color||(it.kind==='signal'?RT_PINK:RT_CYAN),it.width||2.5,false,1);
 if(it.scan!=null){const sx=X(clamp(it.scan));s+=rtLine(sx,y+top,sx,y+h-bottom,RT_ORANGE,1.8,true,.9)+rtHead(sx,y+top,-Math.PI/2,RT_ORANGE,5)}
 const label=it.label!==undefined?it.label:({carrier:'载波',signal:'信号',am:'调幅波 AM',fm:'调频波 FM'}[it.kind||'carrier']);
 s+=T(x+left,y+10,label,'tm','start');
 if(it.note)s+=T(x+w-right,y+10,it.note,'tiny','end');
 if(it.caption)s+=T(x+w/2,y+h-8,it.caption,'tiny');
 return s+'</g>';
});
/* 由闭合 LC 到开放电路、天线地线。 */
registerType('rtOpenCircuit',(it,T,o,tp)=>{
 const x=it.x,y=it.y,sc=it.scale||1,mode=it.mode||'closed';
 let s=`<g${o}${tp}>`;
 function coil(cx,cy,w=74,color=RT_CYAN){
  const n=5,gap=w/n;let r='';
  for(let k=0;k<n;k++){const xx=cx-w/2+gap*k+gap/2;r+=`<path d="M${xx-gap*.38} ${cy} A${gap*.38} ${gap*.48} 0 0 1 ${xx+gap*.38} ${cy}" fill="none" stroke="${color}" stroke-width="${3*sc}" stroke-linecap="round"/>`}
  return r;
 }
 function ground(gx,gy){
  return rtLine(gx,gy,gx,gy+14*sc,RT_DARK,2.5*sc)+rtLine(gx-14*sc,gy+14*sc,gx+14*sc,gy+14*sc,RT_DARK,2.5*sc)+rtLine(gx-9*sc,gy+21*sc,gx+9*sc,gy+21*sc,RT_DARK,2.2*sc)+rtLine(gx-4*sc,gy+28*sc,gx+4*sc,gy+28*sc,RT_DARK,2*sc);
 }
 function radiation(cx,cy,maxr,color=RT_GREEN){
  let r='';
  for(let k=0;k<3;k++){const rr=(28+k*22)*sc,op=.35+.18*k;r+=`<path d="M${cx-rr*.72} ${cy-rr*.55} A${rr} ${rr} 0 0 1 ${cx+rr*.72} ${cy-rr*.55}" fill="none" stroke="${color}" stroke-width="${2.1*sc}" opacity="${op}" stroke-linecap="round"/>`}
  return r;
 }
 if(mode==='closed'){
  const L=x-82*sc,R=x+82*sc,YT=y-58*sc,YB=y+58*sc;
  s+=rtPoly([[L,YT],[R,YT],[R,YB],[x+34*sc,YB]],RT_DARK,3*sc,false,.95)+rtPoly([[x-34*sc,YB],[L,YB],[L,y+11*sc]],RT_DARK,3*sc,false,.95)+rtPoly([[L,y-11*sc],[L,YT]],RT_DARK,3*sc,false,.95);
  s+=rtLine(L-24*sc,y-11*sc,L+24*sc,y-11*sc,RT_PUR,4*sc)+rtLine(L-24*sc,y+11*sc,L+24*sc,y+11*sc,RT_PUR,4*sc);
  s+=T(L,y-32*sc,'C','th')+coil(x,YB,86*sc)+T(x,YB+27*sc,'L','th');
  s+=`<ellipse cx="${L}" cy="${y}" rx="${30*sc}" ry="${21*sc}" fill="none" stroke="${RT_PUR}" stroke-width="1.8" stroke-dasharray="4 4" opacity=".65"/><ellipse cx="${x}" cy="${YB}" rx="${48*sc}" ry="${18*sc}" fill="none" stroke="${RT_CYAN}" stroke-width="1.8" stroke-dasharray="4 4" opacity=".65"/>`;
  if(it.labels!==false)s+=T(x,y-92*sc,it.title||'普通 LC 振荡电路','th')+T(x,y+105*sc,'电场、磁场大多集中在元件附近','tiny');
 }else if(mode==='spread'){
  const top=y-48*sc,bot=y+52*sc;
  s+=rtPoly([[x-100*sc,top],[x+82*sc,top],[x+82*sc,bot],[x+30*sc,bot]],RT_DARK,3*sc,false,.95)+rtPoly([[x-30*sc,bot],[x-100*sc,bot],[x-100*sc,y+30*sc]],RT_DARK,3*sc,false,.95)+rtPoly([[x-100*sc,y-30*sc],[x-100*sc,top]],RT_DARK,3*sc,false,.95);
  s+=rtLine(x-122*sc,y-30*sc,x-78*sc,y-30*sc,RT_PUR,4*sc)+rtLine(x-122*sc,y+30*sc,x-78*sc,y+30*sc,RT_PUR,4*sc)+coil(x,bot,70*sc);
  s+=rtLine(x-100*sc,y-21*sc,x-100*sc,y+21*sc,RT_PUR,2*sc,true,.55)+rtHead(x-100*sc,y+24*sc,Math.PI/2,RT_PUR,5*sc)+rtHead(x-100*sc,y-24*sc,-Math.PI/2,RT_PUR,5*sc);
  s+=T(x,y-88*sc,it.title||'拉开极板：场扩展到外部','th')+T(x,y+102*sc,'增大极板距离，减小正对面积','tiny');
 }else if(mode==='wire'){
  const gy=y+70*sc;
  s+=rtLine(x,y-86*sc,x,gy,RT_DARK,4*sc)+radiation(x,y-50*sc,80*sc,RT_GREEN);
  s+=T(x,y-100*sc,'开放电路演化成导线','tm')+T(x,y+116*sc,'电荷沿导线振荡，场分布到更大空间','tiny');
 }else{
  const gy=y+68*sc,ax=x-34*sc;
  s+=rtLine(ax,y-92*sc,ax,gy-20*sc,RT_DARK,4*sc)+rtLine(ax,gy-20*sc,x+30*sc,gy-20*sc,RT_DARK,3*sc)+coil(x+64*sc,gy-20*sc,66*sc)+rtLine(x+98*sc,gy-20*sc,x+98*sc,gy+2*sc,RT_DARK,3*sc)+ground(x+98*sc,gy+2*sc);
  s+=rtHead(ax,y-92*sc,-Math.PI/2,RT_DARK,7*sc)+radiation(ax,y-70*sc,92*sc,RT_GREEN);
  s+=T(ax+13*sc,y-52*sc,'天线','tm','start')+T(x+128*sc,gy+20*sc,'地线','tm','start');
  if(it.labels!==false)s+=T(x,y-108*sc,it.title||'实际开放电路：天线 + 地线','th')+T(x,y+112*sc,'无线电波由开放电路有效发射出去','tiny');
 }
 return s+'</g>';
});
registerType('rtChain',(it,T,o,tp)=>{
 const labels=it.labels,gap=it.gap??12,bw=it.bw??92,bh=it.bh??54,x0=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 labels.forEach((lab,i)=>{
  const xx=x0+i*(bw+gap);
  s+=`<rect x="${xx}" y="${y-bh/2}" width="${bw}" height="${bh}" rx="10" fill="${i===it.hot?'var(--surface)':'var(--surface1)'}" stroke="${(it.colors&&it.colors[i])||RT_BLUE}" stroke-width="1.6"/>${T(xx+bw/2,y,lab,'tm')}`;
  if(i<labels.length-1){const x1=xx+bw+2,x2=xx+bw+gap-2;s+=rtLine(x1,y,x2,y,RT_GRAY,2)+rtHead(x2,y,0,RT_GRAY,5)}
 });
 if(it.title)s+=T(x0+(labels.length*bw+(labels.length-1)*gap)/2,y-bh/2-18,it.title,'th');
 return s+'</g>';
});
registerType('rtResonance',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,w=it.w,h=it.h,left=44,right=18,top=25,bottom=34;
 const fmin=.55,fmax=1.65,X=f=>x+left+(f-fmin)/(fmax-fmin)*(w-left-right),Y=v=>y+top+(1.08-v)/1.16*(h-top-bottom);
 const tune=it.tune??1.0,stations=it.stations||[.72,1.05,1.43];
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=rtLine(X(fmin),Y(0),X(fmax),Y(0),RT_GRAY,1.2)+rtLine(X(fmin),y+h-bottom,X(fmin),y+top,RT_GRAY,1.2)+rtHead(X(fmax),Y(0),0,RT_GRAY,5)+rtHead(X(fmin),y+top,-Math.PI/2,RT_GRAY,5);
 s+=T(x+w/2,y+12,it.title||'调谐回路的响应（示意）','th')+T(X(fmax)-2,Y(0)+15,'频率','tiny','end')+T(X(fmin)-6,y+top+3,'电流','tiny','end');
 stations.forEach((f,idx)=>{
  const pts=[];for(let k=0;k<=120;k++){const ff=fmin+(fmax-fmin)*k/120;const q=10;const resp=1/Math.sqrt(1+q*q*Math.pow(ff/f-f/ff,2));pts.push([X(ff),Y(Math.min(1.06,resp))])}
  s+=rtPoly(pts,[RT_BLUE,RT_ORANGE,RT_PUR][idx%3],2.2,false,.85);
  const here=1/Math.sqrt(1+100*Math.pow(tune/f-f/tune,2));
  const bx=X(f),bh=34*here+3;
  s+=`<rect x="${bx-8}" y="${y+h-bottom-bh}" width="16" height="${bh}" rx="3" fill="${[RT_BLUE,RT_ORANGE,RT_PUR][idx%3]}" opacity=".82"/>${T(bx,y+h-10,(idx+1)+'号台','tiny')}`;
 });
 const tx=X(tune);s+=rtLine(tx,y+top,tx,y+h-bottom,RT_RED,2,true,.95)+rtHead(tx,y+top,-Math.PI/2,RT_RED,6)+T(tx+7,y+top+9,'调谐频率','tiny','start');
 s+=T(x+w/2,y+h+14,it.note||'指针靠近哪个电台频率，哪个电台激起的振荡电流越强','tiny');
 return s+'</g>';
});
registerType('rtTunerCircuit',(it,T,o,tp)=>{
 const x=it.x,y=it.y,sc=it.scale||1;
 const Lx=x-78*sc,Rx=x+78*sc,YT=y-55*sc,YB=y+55*sc;
 let s=`<g${o}${tp}>`;
 s+=rtLine(x,y-120*sc,x,YT,RT_DARK,3.5*sc)+rtHead(x,y-120*sc,-Math.PI/2,RT_DARK,7*sc);
 const cy=y,lead=12*sc,gap=(YB-YT-2*lead)/5;
 /* 回路导线在元件处断开：右支路串联电感，左支路串联可变电容。 */
 s+=rtLine(x,YT,Rx,YT,RT_DARK,3*sc)+rtLine(Rx,YT,Rx,YT+lead,RT_DARK,3*sc);
 for(let k=0;k<5;k++){const yy=YT+lead+k*gap;s+=`<path d="M${Rx} ${yy} A${9*sc} ${gap/2} 0 0 1 ${Rx} ${yy+gap}" fill="none" stroke="${RT_CYAN}" stroke-width="${3*sc}" stroke-linecap="round"/>`}
 s+=rtLine(Rx,YB-lead,Rx,YB,RT_DARK,3*sc)+rtLine(Rx,YB,Lx,YB,RT_DARK,3*sc);
 s+=rtLine(Lx,YB,Lx,cy+10*sc,RT_DARK,3*sc)+rtLine(Lx,cy-10*sc,Lx,YT,RT_DARK,3*sc)+rtLine(Lx,YT,x,YT,RT_DARK,3*sc);
 /* 左侧可变电容：两极板加斜箭头 */
 s+=rtLine(Lx-24*sc,cy-10*sc,Lx+24*sc,cy-10*sc,RT_PUR,4*sc)+rtLine(Lx-24*sc,cy+10*sc,Lx+24*sc,cy+10*sc,RT_PUR,4*sc)+rtLine(Lx-20*sc,cy+22*sc,Lx+20*sc,cy-22*sc,RT_ORANGE,2.4*sc)+rtHead(Lx+20*sc,cy-22*sc,-Math.PI/4,RT_ORANGE,6*sc);
 s+=rtLine(x,YB,x,YB+22*sc,RT_DARK,2.8*sc)+rtLine(x-14*sc,YB+22*sc,x+14*sc,YB+22*sc,RT_DARK,2.4*sc)+rtLine(x-9*sc,YB+29*sc,x+9*sc,YB+29*sc,RT_DARK,2.2*sc)+rtLine(x-4*sc,YB+36*sc,x+4*sc,YB+36*sc,RT_DARK,2*sc);
 s+=T(x+15*sc,y-105*sc,'接收天线','tm','start')+T(Rx+15*sc,y,'L','th','start')+T(Lx-16*sc,y-38*sc,'可变 C','tm','end')+T(x,y+112*sc,'调节 C → 改变固有频率','tiny');
 return s+'</g>';
});
registerType('rtBandTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||34,group=it.group||null;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 let groupBox=null;
 if(group){
  const topB=y+19+group.start*rh-rh/2;
  const bottomB=group.end>=rows.length-1?y+it.h:y+19+(group.end+1)*rh-rh/2;
  groupBox={x:x+1,y:topB+1,w:cw[0]-2,h:bottomB-topB-2,cy:(topB+bottomB)/2};
  s+=`<rect x="${groupBox.x}" y="${groupBox.y}" width="${groupBox.w}" height="${groupBox.h}" fill="var(--surface)" opacity=".72"/>`;
 }
 function cellText(tx,yy,value,cls){
  const str=String(value);
  if(!str.includes('\n'))return T(tx,yy,str,cls);
  const parts=str.split('\n'),dy=parts.length>2?11:14;
  return `<text class="${cls}" x="${tx}" y="${yy-(parts.length-1)*dy/2}" text-anchor="middle" dominant-baseline="central">${parts.map((q,k)=>`<tspan x="${tx}" dy="${k?dy:0}">${esc(q)}</tspan>`).join('')}</text>`;
 }
 rows.forEach((r,i)=>{
  const yy=y+19+i*rh;
  if(i){
   const boundary=yy-rh/2,skipGroup=group&&i>group.start&&i<=group.end;
   s+=`<line x1="${skipGroup?x+cw[0]:x}" y1="${boundary}" x2="${x+it.w}" y2="${boundary}" stroke="var(--border)"/>`;
  }
  let cx=x;for(let j=0;j<r.length;j++){s+=cellText(cx+cw[j]/2,yy,r[j],i===0?'th':(it.small?'tiny':'tm'));cx+=cw[j]}
 });
 if(groupBox)s+=T(x+cw[0]/2,groupBox.cy,group.text,'tm');
 if(it.footnote)s+=T(x+it.w/2,y+it.h-12,it.footnote,'tiny');
 if(it.title)s+=T(it.x,y-11,it.title,'th');
 return s+'</g>';
});
function rtWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function rtPut(S,u,id,it,a=.18,b=.34){add(S,seg(u,a,b),id,it)}
function rtText(x,y,s,c='ts',tip,a='middle'){return{type:'text',x,y,s,c,tip,a}}
function rtCard(x,y,w,h,rows,tip,extra={}){return{type:'rtCard',x,y,w,h,rows,tip,...extra}}
function rtArrow(x1,y1,x2,y2,color,label,tip,extra={}){return{type:'rtArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function rtWave(x,y,w,h,kind,tip,extra={}){return{type:'rtWavePanel',x,y,w,h,kind,tip,...extra}}

chapter('1 · 发射：从闭合 LC 到开放电路');
step(13,'普通 LC 振荡电路中，电场主要集中在电容器极板之间，磁场主要集中在线圈内部；电磁振荡时电场能和磁场能大多在电路内部相互转化，辐射出去的能量很少。要有效发射电磁波，必须改造这个“关在场里面”的电路。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt1cir',{type:'rtOpenCircuit',x:235,y:238,scale:1.0,mode:'closed',tip:'教材图4.3-1甲前的普通 LC 振荡电路示意。'},.08,.3);
 rtPut(S,u,'rt1e',rtCard(520,150,250,96,['电场','主要集中在','电容器两极板之间','向外扩散很少'],'教材书页80“问题”。',{stroke:RT_PUR}),.34,.5);
 rtPut(S,u,'rt1b',rtCard(520,274,250,96,['磁场','主要集中在','线圈内部','向外扩散很少'],'教材书页80“问题”。',{stroke:RT_CYAN}),.46,.62);
 rtPut(S,u,'rt1loss',rtCard(340,455,600,86,['结果','电场能 ↔ 磁场能主要在电路内转化','辐射出去的能量很少','直接拿普通 LC 电路发射，效率很低'],'本节的出发点。',{stroke:RT_RED,fill:'var(--surface)'}),.66,.92);
});
step(14,'研究表明，要有效发射电磁波，振荡电路必须具有两个特点：第一，要有足够高的振荡频率，频率越高，发射电磁波的本领越大；第二，振荡电路的电场和磁场必须分散到尽可能大的空间，才能有效地把能量辐射出去。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt2a',rtCard(170,196,280,176,['特点 1：频率足够高','振荡器产生高频电磁振荡','振荡频率越高','辐射本领越大','电磁波频率 = 振荡频率'],'教材书页80。',{stroke:RT_ORANGE}),.1,.32);
 rtPut(S,u,'rt2b',rtCard(510,196,280,176,['特点 2：场分散到大空间','电场不能只管在极板间','磁场不能只管在线圈内','场扩展越大','越能有效辐射能量'],'教材书页80。',{stroke:RT_GREEN}),.22,.44);
 rtPut(S,u,'rt2eq',rtCard(340,397,600,90,['发射思路','高频振荡器  +  开放电路','一个解决“辐射本领弱”','一个解决“场被关住”'],'两条缺一不可。',{stroke:RT_BLUE,fill:'var(--surface)'}),.52,.78);
 rtPut(S,u,'rt2note',rtText(340,494,'后面所有发射机结构，本质上都在同时满足这两条','th'),.78,.96);
});
step(15,'改造方法是把电容器两个极板拉开，增大极板间距离，减小极板间正对面积，使电场和磁场扩展到电容器外部。这样的振荡电路叫作开放电路；继续演化，开放电路甚至可以成为一条导线，从而更有效地把电磁波发射出去。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt3a',{type:'rtOpenCircuit',x:115,y:205,scale:.55,mode:'closed',labels:false,tip:'甲：普通闭合 LC 电路。'},.08,.26);
 rtPut(S,u,'rt3b',{type:'rtOpenCircuit',x:340,y:205,scale:.62,mode:'spread',labels:false,tip:'乙：极板拉开，场扩展到外部。'},.2,.4);
 rtPut(S,u,'rt3c',{type:'rtOpenCircuit',x:555,y:205,scale:.62,mode:'wire',tip:'丙：开放电路进一步演化成导线。'},.34,.55);
 rtPut(S,u,'rt3lab1',rtText(115,338,'甲 闭合电路','tm'),.42,.56);
 rtPut(S,u,'rt3lab2',rtText(340,338,'乙 拉开极板','tm'),.5,.64);
 rtPut(S,u,'rt3lab3',rtText(555,338,'丙 一条导线','tm'),.58,.72);
 rtPut(S,u,'rt3arr1',rtArrow(190,205,250,205,RT_GRAY,'','演化方向。',{width:2.4}),.44,.6);
 rtPut(S,u,'rt3arr2',rtArrow(416,205,480,205,RT_GRAY,'','演化方向。',{width:2.4}),.52,.68);
 rtPut(S,u,'rt3sum',rtCard(340,455,600,86,['开放电路','不是“电路断开不通”','而是电场、磁场向外部空间开放','这样才能把能量辐射出去'],'名称易误解，特别强调。',{stroke:RT_RED,fill:'var(--surface)'}),.72,.94);
});
step(13,'实际应用中的开放电路，线圈一端用导线与大地相连，这条导线叫地线；另一端与高高架在空中的天线相连。无线电波就能由这样的开放电路有效发射出去。教材页边提醒：这种天线用于长波、中波、短波广播和通信；电视广播和微波通信的天线结构与原理不同。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt4ant',{type:'rtOpenCircuit',x:250,y:245,scale:1.05,mode:'antenna',tip:'教材图4.3-1丙后的实际开放电路示意。'},.08,.3);
 rtPut(S,u,'rt4a',rtCard(524,156,240,100,['天线','高高架在空中','连接线圈一端','向空间辐射电磁波'],'教材书页81。',{stroke:RT_GREEN}),.34,.52);
 rtPut(S,u,'rt4b',rtCard(524,282,240,100,['地线','用导线连接大地','连接线圈另一端','与天线共同组成开放电路'],'教材书页81。',{stroke:RT_ORANGE}),.48,.66);
 rtPut(S,u,'rt4note',rtCard(340,475,600,70,['适用范围','这里说的是长波、中波、短波广播和通信天线','电视广播和微波通信天线在结构和原理上不同'],'教材书页81页边说明。',{stroke:RT_BLUE,fill:'var(--surface)'}),.7,.94);
});

chapter('2 · 调制：让载波带上信号');
step(14,'高频电磁波适合发射，但声音、图像等要传递的信号通常频率较低，不能直接有效辐射。解决办法是让高频电磁波携带信号：这种用来携带信号的高频电磁波叫载波；使载波随各种信号而改变的技术叫调制。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt5sig',rtWave(35,85,285,150,'signal','低频信号示意。',{label:'要传递的信号（例如声音）',stroke:RT_PINK}),.08,.28);
 rtPut(S,u,'rt5car',rtWave(360,85,285,150,'carrier','高频载波示意。',{label:'高频载波',stroke:RT_CYAN}),.2,.4);
 rtPut(S,u,'rt5plus1',rtCard(177,330,285,92,['信号','包含要传的内容','频率较低','不适合直接有效辐射'],'教学化说明。',{stroke:RT_PINK}),.46,.62);
 rtPut(S,u,'rt5plus2',rtCard(502,330,285,92,['载波','本身不含这段声音','频率很高','适合经开放电路发射'],'教材书页81。',{stroke:RT_CYAN}),.54,.7);
 rtPut(S,u,'rt5sum',rtCard(340,475,600,72,['调制','让高频载波随信号而改变','相当于把信号“骑”到适合远传的载波上'],'“骑”是帮助理解的类比，严格说法是载波参数随信号改变。',{stroke:RT_RED,fill:'var(--surface)'}),.74,.94);
});
step(12,'调制有两类基本方式：调幅 AM 是使高频电磁波的振幅随信号强弱而变；调频 FM 是使高频电磁波的频率随信号强弱而变。注意判断对象：被改变的是载波的振幅或频率，信号本身只是控制变化的依据。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt6chain',{type:'rtChain',x:76,y:175,labels:['信号','调制器','已调高频波','开放电路发射'],bw:112,bh:58,gap:24,colors:[RT_PINK,RT_ORANGE,RT_CYAN,RT_GREEN],hot:1,title:'发射端的基本链条'},.08,.28);
 rtPut(S,u,'rt6am',rtCard(170,332,280,126,['调幅 AM','改变：振幅','谁控制：信号强弱','波形高低起伏','疏密基本不变'],'教材书页81定义。',{stroke:RT_PINK}),.42,.62);
 rtPut(S,u,'rt6fm',rtCard(510,332,280,126,['调频 FM','改变：频率','谁控制：信号强弱','波形疏密变化','高低基本不变'],'教材书页81定义。',{stroke:RT_BLUE}),.5,.7);
 rtPut(S,u,'rt6note',rtText(340,492,'下一步把载波、信号、已调波放到同一张图里看——这是本节灵魂画面','th'),.76,.96);
});
step(16,'灵魂画面第一半：调幅。上面是频率高而振幅不变的载波，中间是低频信号，下面是把信号“写”到载波振幅上的调幅波。信号强时载波振幅大，信号弱时载波振幅小；粉色虚线包络和信号形状一致，但载波峰与峰的时间间隔仍近似均匀——调幅变的是幅度，不是频率。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt7car',rtWave(58,50,564,112,'carrier','甲：载波。',{label:'甲 载波：高频、等幅',note:'峰距均匀'}),.06,.22);
 rtPut(S,u,'rt7sig',rtWave(58,172,564,112,'signal','乙：信号。',{label:'乙 信号：控制振幅变化',note:'低频'}),.18,.36);
 rtPut(S,u,'rt7am',rtWave(58,294,564,136,'am','丙：调幅波。',{label:'丙 调幅波 AM：振幅随信号变',note:'包络像信号',scan:seg(u,.45,.95),stroke:RT_PINK}),.3,.5);
 rtPut(S,u,'rt7mark',rtCard(118,489,190,78,['看峰高','有大有小','幅度在变'],'调幅判断。',{stroke:RT_PINK,fill:'var(--surface)'}),.66,.82);
 rtPut(S,u,'rt7mark2',rtCard(340,489,190,78,['看峰距','基本均匀','频率没变'],'灵魂辨析。',{stroke:RT_ORANGE,fill:'var(--surface)'}),.74,.88);
 rtPut(S,u,'rt7mark3',rtCard(562,489,190,78,['包络','随信号起伏','上下对称'],'教材练习答案。',{stroke:RT_GREEN,fill:'var(--surface)'}),.8,.96);
});
step(15,'调幅波可以写成“载波乘以一个随信号变化的正幅度”：信号强，乘法因子大；信号弱，乘法因子小。因此教材练习答案说，调幅波图像上下对称，以低频音频信号作为包络，高频载波被包含在包络中。这里画的是调制度小于 1 的正常情形，避免振幅被压成负值或过调制失真。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt8am',rtWave(55,72,570,230,'am','调幅波与包络。',{label:'调幅波 AM',note:'粉色虚线 = 包络',stroke:RT_PINK,scan:seg(u,.18,.86)}),.08,.28);
 rtPut(S,u,'rt8eq',rtCard(340,353,600,84,['教学化写法','AM ∝ [1 + m·信号] × 载波','m 表示调制度，本页取 0<m<1','括号必须保持为正'],'教材未要求公式，这里只为说清“幅度随信号变”。',{stroke:RT_PUR,fill:'var(--surface)'}),.46,.66);
 rtPut(S,u,'rt8a',rtCard(170,456,280,86,['包络是什么','连接各正峰的外轮廓','形状跟随低频信号','不是另一条真实载波'],'教材练习2答案。',{stroke:RT_PINK}),.68,.86);
 rtPut(S,u,'rt8b',rtCard(510,456,280,86,['易错','包络低时不是频率低','包络高时不是频率高','仍先看峰距是否均匀'],'本页核心提醒。',{stroke:RT_RED}),.74,.94);
});
step(16,'灵魂画面第二半：调频。调频波的振幅基本不变，改变的是瞬时频率：信号强时波形挤得更密，信号弱时波形变得较疏。不要把“挤密”看成振幅变大，也不要把“变疏”看成能量消失；判断调频要看峰与峰的间隔怎样随信号变化。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt9sig',rtWave(58,58,564,118,'signal','乙：信号。',{label:'信号：控制瞬时频率',note:'正值 → 更密'}),.06,.22);
 rtPut(S,u,'rt9fm',rtWave(58,194,564,150,'fm','丁：调频波。',{label:'调频波 FM：频率随信号变',note:'峰高基本不变',scan:seg(u,.3,.95),stroke:RT_BLUE}),.18,.38);
 rtPut(S,u,'rt9dense',rtArrow(474,282,474,246,RT_BLUE,'密','信号正峰附近瞬时频率最高。',{width:2.3,lx:12,ly:0}),.56,.72);
 rtPut(S,u,'rt9sparse',rtArrow(279,282,279,246,RT_ORANGE,'疏','信号负峰附近瞬时频率最低。',{width:2.3,lx:12,ly:0}),.64,.8);
 rtPut(S,u,'rt9cards',rtCard(170,452,280,90,['看峰高','基本一样高','振幅不变'],'调频判断。',{stroke:RT_GREEN,fill:'var(--surface)'}),.72,.86);
 rtPut(S,u,'rt9cards2',rtCard(510,452,280,90,['看峰距','时密时疏','频率在变'],'调频判断。',{stroke:RT_BLUE,fill:'var(--surface)'}),.78,.96);
});
step(13,'把两种方式并排比较：调幅 AM 的包络随信号起伏，峰距近似均匀；调频 FM 的峰距随信号变化，包络近似平直。考试中只要先问“峰高变不变，峰距变不变”，就不会把两种调制方式说反。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt10am',rtWave(38,72,285,205,'am','调幅波形。',{label:'AM 调幅波',note:'峰高变',stroke:RT_PINK}),.08,.28);
 rtPut(S,u,'rt10fm',rtWave(357,72,285,205,'fm','调频波形。',{label:'FM 调频波',note:'峰距变',stroke:RT_BLUE}),.16,.36);
 rtPut(S,u,'rt10tab',{type:'rtBandTable',x:340,y:386,w:600,h:174,title:'一表辨别 AM / FM',cols:[1,1.2,1.2,1.5],rows:[['','调幅 AM','调频 FM','共同目的'],['改变什么','振幅','频率','让载波携带信号'],['波形特征','包络随信号起伏','疏密随信号变化','都是高频已调波'],['不变什么','频率近似不变','振幅近似不变','载波仍是高频']],rh:39,small:true,tip:'教材图4.3-2和练习1归纳。'},.52,.76);
 rtPut(S,u,'rt10note',rtText(340,503,'口诀：先看“高矮”，再看“疏密”；AM 高矮变，FM 疏密变','th'),.8,.96);
});

chapter('3 · 接收：调谐选台与检波还原');
step(13,'电磁波传播时遇到导体，会使导体中产生感应电流，所以空中的导体可以用作接收天线。但周围同时有许多电台、电视台和通信设备发出的电磁波，如果不加选择地全部接收，得到的只是一片混乱信号。接收的第一步，是从许多信号中选出需要的那一个。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt11ant',{type:'rtTunerCircuit',x:190,y:235,scale:.82,tip:'接收天线会在许多频率的电磁波中感应出电流。'},.08,.28);
 const waves=[[420,125,RT_BLUE,'电台1'],[420,205,RT_ORANGE,'电台2'],[420,285,RT_PUR,'电台3']];
 waves.forEach((w,i)=>{
  rtPut(S,u,'rt11w'+i,{type:'rtWavePanel',x:w[0]-75,y:w[1]-30,w:150,h:60,kind:'carrier',fc:7+i*2.2,left:10,right:8,top:8,bottom:8,label:'',fill:'var(--surface)',stroke:w[2],width:2},.28+i*.08,.46+i*.08);
  rtPut(S,u,'rt11lab'+i,rtText(w[0]+92,w[1],w[3],'tm','不同电台载波频率不同。','start'),.36+i*.08,.54+i*.08);
  rtPut(S,u,'rt11arr'+i,rtArrow(w[0]-82,w[1],270,205+i*22,w[2],'','各种电磁波同时到达接收天线。',{width:1.8,lineOp:.7}),.32+i*.08,.55+i*.08);
 });
 rtPut(S,u,'rt11warn',rtCard(340,474,600,88,['如果全部混在一起','声音、图像、通信信号叠在一起','必然是一片混乱','所以接收第一件事是“选”'],'教材书页81。',{stroke:RT_RED,fill:'var(--surface)'}),.7,.94);
});
step(14,'无线电技术利用电谐振完成选择。当接收电路的固有频率跟收到的电磁波的频率相同时，接收电路中产生的振荡电流最强，这种现象叫电谐振；它相当于机械振动中的共振。使接收电路产生电谐振的过程叫调谐。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt12tun',{type:'rtTunerCircuit',x:198,y:235,scale:.9,tip:'教材图4.3-3调谐电路的展开示意：天线、地线、线圈和可变电容器组成接收回路。'},.08,.3);
 rtPut(S,u,'rt12eq',rtCard(515,152,250,104,['LC 接收回路','f₀ = 1/(2π√(LC))','改变 C → 改变 f₀','这是选台的定量依据'],'呼应上一节电磁振荡。',{stroke:RT_GREEN}),.34,.52);
 rtPut(S,u,'rt12res',rtCard(515,286,250,110,['电谐振','接收电路固有频率','= 收到电磁波频率','振荡电流最强'],'教材书页81。',{stroke:RT_ORANGE}),.48,.66);
 rtPut(S,u,'rt12ana',rtCard(340,470,600,86,['类比但不等同','机械共振：机械系统响应最强','电谐振：接收回路中的电磁振荡最强','不是天线杆在机械振动'],'本节易错类比边界。',{stroke:RT_PUR,fill:'var(--surface)'}),.7,.94);
});
step(15,'调节可调电容器的电容，就改变接收电路的固有频率。若固有频率跟某个电台载波频率相同，这个电磁波在调谐电路中激起的感应电流最强，于是就选出了这个电台；其他频率偏离谐振，响应较弱。由 f=1/(2π√(LC)) 可知：C 越小，固有频率越高；C 越大，固有频率越低。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt13res',{type:'rtResonance',x:340,y:245,w:590,h:310,tune:.72+(.71)*seg(u,.25,.9),stations:[.72,1.05,1.43],tip:'横轴是频率。红竖线是调谐回路固有频率；底部短柱高度表示三个电台在此时的相对响应。'},.08,.28);
 rtPut(S,u,'rt13a',rtCard(130,478,220,72,['C 调小','f₀ 变高','可收高频台'],'由 f=1/(2π√LC) 判断。',{stroke:RT_BLUE,fill:'var(--surface)'}),.62,.78);
 rtPut(S,u,'rt13b',rtCard(340,478,220,72,['C 调大','f₀ 变低','可收低频台'],'同一公式。',{stroke:RT_ORANGE,fill:'var(--surface)'}),.68,.84);
 rtPut(S,u,'rt13c',rtCard(550,478,220,72,['教材练习','要收最高频中波台','应减少线圈匝数使 L 变小'],'习题答案 PDF 第10页。',{stroke:RT_GREEN,fill:'var(--surface)'}),.74,.94);
});
step(14,'由调谐电路得到的感应电流，仍然是经过调制的高频电流，还不是我们需要的声音或图像信号。还必须把声音或图像信号从高频电流中还原出来，这个过程是调制的逆过程，叫解调；调幅波的解调也叫检波。解调后得到原来的信号，经放大就能在扬声器或显示器中重现。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt14chain',{type:'rtChain',x:43,y:145,labels:['天线','调谐选台','检波/解调','放大','扬声器或显示器'],bw:96,bh:58,gap:20,colors:[RT_GREEN,RT_ORANGE,RT_RED,RT_PUR,RT_BLUE],hot:2,title:'接收端链条：先选台，后还原'},.08,.28);
 rtPut(S,u,'rt14in',rtWave(54,238,260,128,'am','调谐后仍是高频已调电流。',{label:'调谐输出：AM 高频电流',caption:'仍是高频电流',stroke:RT_PINK}),.32,.5);
 rtPut(S,u,'rt14out',rtWave(366,238,260,128,'signal','检波后得到原信号。',{label:'检波输出：原信号',caption:'低频原信号',stroke:RT_GREEN}),.42,.6);
 rtPut(S,u,'rt14arr',rtArrow(315,303,365,303,RT_RED,'检波','调制的逆过程。',{width:3,lx:-6,ly:-22}),.56,.72);
 rtPut(S,u,'rt14warn',rtCard(340,459,600,86,['检波 ≠ 只说“滤波”','滤波只是按频率取舍','检波/解调要还原随时间变化的信号','功能上与调制互逆'],'考试表述易错点。',{stroke:RT_RED,fill:'var(--surface)'}),.72,.94);
});

chapter('4 · 应用与波段');
step(14,'电视广播信号也是一种无线电信号。现代电视发射系统先用摄像机把景物的光信号转变为电信号，再用载波把它调制成高频信号传播；接收端解调后，显示设备把电信号转为图像，伴音信号送扬声器。高频电视信号的传播方式主要有地面无线电传输、有线网络传输和卫星传输，不同方式使用不同频率范围和调制方式。',(S,u)=>{
 rtWipe(S,u);
 rtPut(S,u,'rt15tv1',{type:'rtChain',x:62,y:132,labels:['景物光信号','摄像机','电信号','调制到载波'],bw:112,bh:56,gap:22,colors:[RT_ORANGE,RT_BLUE,RT_PUR,RT_CYAN],hot:3,title:'电视发射'},.08,.28);
 rtPut(S,u,'rt15tv2',{type:'rtChain',x:92,y:270,labels:['接收高频信号','解调','显示设备/扬声器','图像和伴音'],bw:118,bh:56,gap:24,colors:[RT_CYAN,RT_RED,RT_GREEN,RT_ORANGE],hot:1,title:'电视接收'},.28,.5);
 rtPut(S,u,'rt15ways',rtCard(340,414,600,88,['三种主要传播方式','地面无线电传输　有线网络传输　卫星传输','不同方式：频率范围不同、调制方式不同','天线结构也不一定相同'],'教材书页82。',{stroke:RT_BLUE,fill:'var(--surface)'}),.58,.82);
 rtPut(S,u,'rt15note',rtText(340,497,'无论外观怎样变，核心仍是“调制发射 → 接收解调”','th'),.82,.96);
});
step(16,'无线电波按波长或频率划分波段。技术上把波长大于 1 mm（频率低于 300 GHz）的电磁波称作无线电波。教材表1列出：长波、中波主要用于广播导航；中短波、短波靠天波传播，用于调幅广播导航；教材表格把米波～毫米波列在“微波”母分组下；米波 VHF 近似直线传播，用于调频广播、电视、导航；分米波 UHF、厘米波、毫米波直线传播，可用于电视、雷达、移动通信、导航和射电天文。雷达利用电磁波反射定位，因微波方向性好而用微波；移动电话既是发射台也是接收台。',(S,u)=>{
 rtWipe(S,u);
rtPut(S,u,'rt16tab',{type:'rtBandTable',x:340,y:248,w:630,h:348,title:'无线电波波段划分（教材表1，频率单位 MHz）',cols:[.42,.78,1.0,1.05,.9,1.72],group:{start:5,end:8,text:'微波'},footnote:'教材表中米波～毫米波归入“微波”；分米/厘米/毫米波的传播方式和用途为合并单元格',rows:[['分组','波段','波长/m','频率/MHz','传播方式','主要用途'],['','长波','30000～3000','0.01～0.1','地波','广播、导航'],['','中波','3000～200','0.1～1.5','地波和天波','广播、导航'],['','中短波','200～50','1.5～6','天波','调幅（AM）\n广播、导航'],['','短波','50～10','6～30','天波','调幅（AM）\n广播、导航'],['','米波\nVHF','10～1','30～300','近似直线传播','调频（FM）广播\n电视、导航'],['','分米波\nUHF','1～0.1','300～3000','直线传播','电视、雷达、移动通信\n导航、射电天文'],['','厘米波','0.1～0.01','3000～30000','直线传播','电视、雷达、移动通信\n导航、射电天文'],['','毫米波','0.01～0.001','30000～300000','直线传播','电视、雷达、移动通信\n导航、射电天文']],rh:35,small:true,tip:'教材书页83～84表1。教材表格把米波到毫米波列在“微波”母分组下；分米波、厘米波、毫米波的直线传播方式和主要用途是合并单元格，这里为便于阅读在各行重复同一组用途。'},.08,.3);
 rtPut(S,u,'rt16radar',rtCard(150,470,240,66,['雷达','利用反射测定位置','用方向性好的微波'],'教材书页84。',{stroke:RT_GREEN,fill:'var(--surface)'}),.66,.82);
 rtPut(S,u,'rt16phone',rtCard(340,470,240,66,['移动电话','既发射高频信号','也接收空中电磁波'],'教材书页84。',{stroke:RT_BLUE,fill:'var(--surface)'}),.72,.88);
 rtPut(S,u,'rt16go',rtCard(530,470,240,66,['去实验台','同屏看四种波形','旋动电容扫台'],'任务卡引导探究。',{stroke:RT_RED,fill:'var(--surface)'}),.78,.96);
});
