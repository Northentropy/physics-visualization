/* 电磁波谱 · 分步导览。重点：完整序列、c=λf、各波段特性应用、太阳辐射分布与常见误区。 */
const SP_RED='#dc2626',SP_ORANGE='#f97316',SP_YELLOW='#eab308',SP_GREEN='#059669',SP_CYAN='#0891b2',SP_BLUE='#2563eb',SP_PUR='#7c3aed',SP_VIOLET='#8b5cf6',SP_GRAY='#64748b',SP_DARK='#334155';
function spHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function spArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-Math.min(11,len*.45)*ux,by=y2-Math.min(11,len*.45)*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${spHead(x2,y2,Math.atan2(dy,dx),color,7.5)}`;
}
registerType('spArrow',(it,T,o,tp)=>{
 return `<g${o}${tp}>${spArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3.1,it.dash)}${it.label?T(it.x2+(it.lx??10),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`;
});
registerType('spLines',(it,T,o,tp)=>{
 let s=`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color||SP_GRAY}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round" opacity="${it.lineOp??1}"${it.dash?' stroke-dasharray="7 5"':''}/>`).join('')}`;
 for(const p of it.lines)for(const f of it.arrowFracs||[]){
  if(p.length<2)continue;
  const pos=Math.max(0,Math.min(p.length-1.001,f*(p.length-1))),k=Math.floor(pos),r=pos-k,a=p[k],b=Math.min(p.length-1,k+1)===k?a:p[Math.min(p.length-1,k+1)];
  const x=a[0]+(b[0]-a[0])*r,y=a[1]+(b[1]-a[1])*r;
  s+=spHead(x,y,Math.atan2(b[1]-a[1],b[0]-a[0]),it.color||SP_GRAY,it.headSize||6);
 }
 return s+'</g>';
});
registerType('spCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}"/>${rows.map((s,i)=>T(it.x+(it.align==='start'?-it.w/2+16:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('spTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||34;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+22+i*rh;if(i)s+=`<line x1="${x}" y1="${yy-rh/2}" x2="${x+it.w}" y2="${yy-rh/2}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){const cell=r[j],cls=i===0?'th':(j===0?'tm':'ts');if(Array.isArray(cell)){const off=(cell.length-1)*8;cell.forEach((part,k)=>{s+=T(cx+cw[j]/2,yy-off+k*16,part,cls)})}else{s+=T(cx+cw[j]/2,yy,cell,cls)}cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-10,it.title,'th');
 return s+'</g>';
});
function spSup(n){const m={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};return String(n).split('').map(ch=>m[ch]||ch).join('')}
const SP_BANDS=[
 {key:'radio',name:'无线电波',a:4,b:-3,color:SP_GRAY,app:'通信 · 广播 · 雷达',range:'λ > 1 mm'},
 {key:'ir',name:'红外线',a:-3,b:-6.119,color:SP_ORANGE,app:'热效应 · 遥感',range:'约760 nm～1 mm'},
 {key:'visible',name:'可见光',a:-6.119,b:-6.398,color:SP_YELLOW,app:'视觉',range:'400～760 nm'},
 {key:'uv',name:'紫外线',a:-6.432,b:-8.301,color:SP_VIOLET,app:'杀菌 · 荧光',range:'5～370 nm'},
 {key:'xray',name:'X射线',a:-8.301,b:-11,color:SP_CYAN,app:'透视成像 · 安检',range:'比紫外线更短'},
 {key:'gamma',name:'γ射线',a:-11,b:-13,color:SP_RED,app:'治疗 · 探伤',range:'最短波段'}
];
registerType('spSpectrum',(it,T,o,tp)=>{
 const x0=it.x,y0=it.y,w=it.w||580,pmax=it.pmax??4,pmin=it.pmin??-13;
 const xp=p=>x0+(pmax-p)/(pmax-pmin)*w;
 let s=`<g${o}${tp}>`;
 const ta=xp(-6.398),tb=xp(-6.432),txx=Math.min(ta,tb),tww=Math.abs(tb-ta);
 s+=`<rect x="${txx}" y="${y0}" width="${Math.max(2.5,tww)}" height="42" fill="${SP_VIOLET}" opacity=".1" stroke="${SP_VIOLET}" stroke-width="1.2" stroke-dasharray="2 2" data-tip="400～370 nm 附近按可见光/紫外线边界过渡处理；教材紫外线从 370 nm 起算，实际波段边界有交叠。"/>`;
 SP_BANDS.forEach((bd,i)=>{
  const xa=xp(Math.min(pmax,bd.a)),xb=xp(Math.max(pmin,bd.b)),xx=Math.min(xa,xb),ww=Math.abs(xb-xa);
  const active=it.highlight==null||it.highlight===bd.key;
  const op=active?1:.26;
  s+=`<rect x="${xx}" y="${y0}" width="${Math.max(4,ww)}" height="42" rx="4" fill="${bd.color}" opacity="${(.24*op).toFixed(2)}" stroke="${bd.color}" stroke-width="${active?2:1}" data-tip="${bd.name}：${bd.range}；${bd.app}"/>`;
  const cxm=xx+ww/2;
  if(bd.key==='visible'){
   const cols=['#dc2626','#f97316','#eab308','#22c55e','#0891b2','#2563eb','#7c3aed'];
   for(let k=0;k<cols.length;k++)s+=`<rect x="${xx+ww*k/cols.length}" y="${y0+2}" width="${ww/cols.length+1}" height="38" fill="${cols[k]}" opacity="${active?.9:.25}"/>`;
   s+=`<line x1="${cxm}" y1="${y0+42}" x2="${cxm}" y2="${y0+55}" stroke="${bd.color}" stroke-width="1.5" opacity="${op}"/>`+T(cxm,y0+67,'可见光','tiny');
  }else{
   s+=T(cxm,y0+(it.apps?13:21),bd.name,active?'ts':'tiny');
  }
  if(it.apps&&ww>38)s+=T(cxm,y0+33,bd.app,'tiny');
 });
 s+=`<line x1="${x0}" y1="${y0+82}" x2="${x0+w}" y2="${y0+82}" stroke="var(--border-strong)" stroke-width="1.5"/>${spHead(x0+w,y0+82,0,SP_GRAY,7)}`;
 for(let p=pmax;p>=pmin;p--){
  const x=xp(p),major=p%2===0;
  s+=`<line x1="${x}" y1="${y0+82}" x2="${x}" y2="${y0+(major?94:89)}" stroke="var(--border-strong)" stroke-width="${major?1.4:.8}"/>`;
  if(major)s+=T(x,y0+108,`10${spSup(p)}`,'tiny');
 }
 s+=T(x0,y0+70,'波长/m','tiny','start')+T(x0+w-2,y0+70,'波长变短 · 频率变高','tiny','end');
 if(it.orderText!==false)s+=T(x0+w/2,y0+130,'无线电波 → 红外线 → 可见光 → 紫外线 → X射线 → γ射线','tm');
 if(it.note)s+=T(x0+w/2,y0+160,it.note,'tiny');
 return s+'</g>';
});
registerType('spWaveTrain',(it,T,o,tp)=>{
 const x0=it.x-it.w/2,n=110,ph=it.phase||0;
 let pts=[];
 for(let i=0;i<=n;i++){
  const q=i/n,x=x0+it.w*q,y=it.y-(it.amp||24)*Math.sin(2*Math.PI*q*(it.cycles||2)-ph);
  pts.push([x,y]);
 }
 let s=`<g${o}${tp}><line x1="${x0-12}" y1="${it.y}" x2="${x0+it.w+16}" y2="${it.y}" stroke="var(--border-strong)" stroke-width="1.1" opacity=".65"/>${spHead(x0+it.w+16,it.y,0,SP_GRAY,6)}<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${it.color||SP_BLUE}" stroke-width="3" stroke-linecap="round"/>`;
 if(it.bracket){
  const lp=it.w/(it.cycles||2),xa=x0+lp*.15,xb=xa+lp;
  s+=`<line x1="${xa}" y1="${it.y+34}" x2="${xa}" y2="${it.y+46}" stroke="${SP_PUR}" stroke-width="1.8"/><line x1="${xb}" y1="${it.y+34}" x2="${xb}" y2="${it.y+46}" stroke="${SP_PUR}" stroke-width="1.8"/><line x1="${xa}" y1="${it.y+40}" x2="${xb}" y2="${it.y+40}" stroke="${SP_PUR}" stroke-width="1.8"/>`+T((xa+xb)/2,it.y+58,'λ','th');
 }
 if(it.label)s+=T(x0-18,it.y,it.label,'tm','end');
 if(it.note)s+=T(x0+it.w+22,it.y+24,it.note,'tiny','start');
 return s+'</g>';
});
registerType('spVisibleStrip',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y,h=54;
 const parts=[
  ['红',760,630,'#dc2626'],['橙',630,600,'#f97316'],['黄',600,570,'#eab308'],['绿',570,500,'#22c55e'],['青',500,450,'#0891b2'],['蓝',450,430,'#2563eb'],['紫',430,400,'#7c3aed']
 ];
 const xv=lam=>x+(760-lam)/(760-400)*it.w;
 let s=`<g${o}${tp}>`;
 parts.forEach(p=>{
  const xa=xv(p[1]),xb=xv(p[2]),xx=Math.min(xa,xb),ww=Math.abs(xb-xa);
  s+=`<rect x="${xx}" y="${y}" width="${ww+1}" height="${h}" fill="${p[3]}" opacity=".88"/>`+T(xx+ww/2,y+h/2,p[0],ww>28?'th':'tiny');
 });
 s+=`<rect x="${x}" y="${y}" width="${it.w}" height="${h}" fill="none" stroke="var(--border-strong)"/>`;
 for(const lam of [760,630,600,570,500,450,430,400]){
  const xx=xv(lam);s+=`<line x1="${xx}" y1="${y+h}" x2="${xx}" y2="${y+h+8}" stroke="var(--border-strong)"/>`+T(xx,y+h+23,String(lam),'tiny');
 }
 s+=T(x,y-16,'760 nm','tiny','start')+T(x+it.w,y-16,'400 nm','tiny','end')+T(x+it.w/2,y+h+47,'各色光在真空中的波长边界（教材表2，单位 nm）','ts');
 return s+'</g>';
});
registerType('spSunIcon',(it,T,o,tp)=>{
 const x=it.x,y=it.y,r=it.r||58,uv=it.kind==='uv';
 let s=`<g${o}${tp}>`;
 if(!uv){
  for(let k=0;k<12;k++){
   const a=2*Math.PI*k/12,x1=x+Math.cos(a)*(r+8),y1=y+Math.sin(a)*(r+8),x2=x+Math.cos(a)*(r+25),y2=y+Math.sin(a)*(r+25);
   s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${SP_YELLOW}" stroke-width="3" stroke-linecap="round" opacity=".82"/>`;
  }
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${SP_YELLOW}" opacity=".9"/><circle cx="${x-r*.22}" cy="${y-r*.18}" r="${r*.58}" fill="#fde68a" opacity=".75"/><circle cx="${x+r*.23}" cy="${y+r*.12}" r="${r*.14}" fill="#d97706" opacity=".35"/><circle cx="${x-r*.15}" cy="${y+r*.26}" r="${r*.09}" fill="#d97706" opacity=".28"/>`;
 }else{
  for(let k=0;k<5;k++){
   const rr=r+9+k*8;
   s+=`<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="${k%2?SP_CYAN:SP_VIOLET}" stroke-width="${4-k*.45}" opacity="${(.34-k*.045).toFixed(2)}" stroke-dasharray="${18+k*7} ${10+k*4}"/>`;
  }
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${SP_VIOLET}" opacity=".92"/><path d="M${x-r*.7} ${y+4} Q${x-r*.2} ${y-r*.55} ${x+r*.55} ${y-r*.25}" fill="none" stroke="#67e8f9" stroke-width="6" opacity=".65" stroke-linecap="round"/><path d="M${x-r*.55} ${y+r*.35} Q${x} ${y+r*.08} ${x+r*.62} ${y+r*.32}" fill="none" stroke="#c4b5fd" stroke-width="5" opacity=".8" stroke-linecap="round"/><circle cx="${x-r*.18}" cy="${y-r*.08}" r="${r*.16}" fill="#312e81" opacity=".45"/>`;
 }
 s+=T(x,y+r+40,it.title,'th')+T(x,y+r+62,it.sub,'tiny');
 return s+'</g>';
});
registerType('spRadarScene',(it,T,o,tp)=>{
 const p=it.progress??1,rx=it.x,ry=it.y;
 let s=`<g${o}${tp}>`;
 s+=`<path d="M${rx-55} ${ry+92} L${rx+55} ${ry+92} L${rx+28} ${ry+36} L${rx-28} ${ry+36} Z" fill="var(--surface1)" stroke="${SP_GRAY}" stroke-width="2"/>`;
 s+=`<path d="M${rx-42} ${ry+34} Q${rx} ${ry-28} ${rx+42} ${ry+34}" fill="none" stroke="${SP_CYAN}" stroke-width="5" stroke-linecap="round"/>`;
 s+=`<line x1="${rx}" y1="${ry+34}" x2="${rx}" y2="${ry+72}" stroke="${SP_GRAY}" stroke-width="4"/>`+T(rx,ry+116,'雷达天线','th');
 const ax=rx+165,ay=ry-42;
 s+=`<path d="M${ax-30} ${ay} L${ax+30} ${ay-8} L${ax+15} ${ay+8} L${ax-12} ${ay+7} Z" fill="${SP_ORANGE}" opacity=".9"/>`+T(ax,ay+31,'飞机','tm');
 const reach=105+60*p;
 s+=`<line x1="${rx+12}" y1="${ry+4}" x2="${rx+reach}" y2="${ry-28}" stroke="${SP_GREEN}" stroke-width="2.8" stroke-dasharray="8 6"/>${spHead(rx+reach,ry-28,-.16,SP_GREEN,6)}`;
 s+=`<line x1="${ax-8}" y1="${ay+6}" x2="${rx+44}" y2="${ry+22}" stroke="${SP_PUR}" stroke-width="2.4" stroke-dasharray="5 6" opacity="${(.25+.65*p).toFixed(2)}"/>${spHead(rx+44,ry+22,2.78,SP_PUR,6)}`;
 s+=T(rx+132,ry-62,'发出微波脉冲','ts')+T(rx+132,ry+56,'接收反射波','ts')+T(rx+132,ry+82,'方向性好，利于定位','tiny');
 return s+'</g>';
});
registerType('spIRScene',(it,T,o,tp)=>{
 const hot=it.hot??.75,x=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-115}" y="${y-78}" width="230" height="176" rx="14" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 s+=T(x,y-58,'较冷背景','tm');
 s+=`<circle cx="${x-8}" cy="${y-18}" r="20" fill="var(--surface)" stroke="${SP_ORANGE}" stroke-width="2.4"/><path d="M${x-8} ${y+4} C${x-38} ${y+20} ${x-34} ${y+70} ${x-8} ${y+78} C${x+18} ${y+70} ${x+22} ${y+20} ${x-8} ${y+4}" fill="var(--surface)" stroke="${SP_ORANGE}" stroke-width="2.4"/>`;
 for(let i=0;i<5;i++){
  const r=32+i*13,op=(.15+.55*hot)*(1-i*.12);
  s+=`<path d="M${x+24+i*3} ${y-24+i*2} q${r*.45} ${-10-i*2} ${r} 0" fill="none" stroke="${SP_RED}" stroke-width="${3.2-i*.28}" opacity="${op.toFixed(2)}" stroke-linecap="round"/>`;
 }
 s+=T(x-2,y+102,'较热物体辐射更强','th')+T(x-2,y+126,'所有物体都发射红外线','ts');
 const tx=x+174,ty=y+22;
 s+=`<rect x="${tx-28}" y="${ty-62}" width="56" height="90" rx="12" fill="var(--surface1)" stroke="${SP_CYAN}" stroke-width="2"/><circle cx="${tx}" cy="${ty-34}" r="11" fill="var(--surface)" stroke="${SP_CYAN}" stroke-width="2"/>${T(tx,ty+8,'红外','tm')}${T(tx,ty+30,'体温计','tm')}`;
 s+=`<line x1="${x+54}" y1="${y-24}" x2="${tx-42}" y2="${ty-36}" stroke="${SP_RED}" stroke-width="2.2" stroke-dasharray="6 5"/>${spHead(tx-42,ty-36,0,SP_RED,6)}`;
 s+=T(tx,ty+54,'不接触也能测温','ts');
 return s+'</g>';
});
registerType('spSunCurve',(it,T,o,tp)=>{
 const x0=it.x-it.w/2,x1=it.x+it.w/2,ybase=it.y+82,top=it.y-68;
 const xv=l=>x0+(1000-l)/900*it.w;
 let pts=[];
 for(let i=0;i<=120;i++){
  const lam=100+900*i/120;
  const peak=Math.exp(-Math.pow((lam-540)/210,2));
  const tail=Math.exp(-Math.max(0,lam-540)/780)*.18;
  const uv=lam<540?Math.exp((lam-540)/260):1;
  const val=(peak*uv+tail)/1.18;
  pts.push([xv(lam),ybase-(ybase-top)*val]);
 }
 const path='M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${xv(760)}" y="${top-4}" width="${xv(400)-xv(760)}" height="${ybase-top+4}" fill="${SP_YELLOW}" opacity=".16"/>`;
 const cols=['#dc2626','#f97316','#eab308','#22c55e','#0891b2','#2563eb','#7c3aed'];
 for(let i=0;i<cols.length;i++)s+=`<rect x="${xv(760)+(xv(400)-xv(760))*i/cols.length}" y="${ybase+8}" width="${(xv(400)-xv(760))/cols.length+1}" height="8" fill="${cols[i]}"/>`;
 s+=`<path d="${path}" fill="none" stroke="${SP_ORANGE}" stroke-width="4" stroke-linecap="round"/>`;
 s+=`<line x1="${x0}" y1="${ybase}" x2="${x1+12}" y2="${ybase}" stroke="var(--border-strong)" stroke-width="1.5"/>${spHead(x1+12,ybase,0,SP_GRAY,7)}`;
 s+=`<line x1="${x0}" y1="${ybase}" x2="${x0}" y2="${top-12}" stroke="var(--border-strong)" stroke-width="1.5"/>${spHead(x0,top-12,-Math.PI/2,SP_GRAY,7)}`;
 s+=T(x0-12,top-20,'辐射强弱','tiny','end')+T((x0+x1)/2,ybase+38,'波长变短 →','tiny')+T((xv(760)+xv(400))/2,top+4,'可见光','th')+T(xv(100),ybase+22,'紫外侧','tiny')+T(xv(1000),ybase+22,'红外侧','tiny');
 s+=T(it.x,top-28,'太阳辐射最强范围在可见光附近（定性示意）','th');
 return s+'</g>';
});
function spWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function spPut(S,u,id,it,a=.12,b=.32){add(S,seg(u,a,b),id,it)}
function spText(x,y,s,c='ts',tip='',a='middle'){return{type:'text',x,y,s,c,tip,a}}
function spCard(x,y,w,h,rows,tip='',extra={}){return{type:'spCard',x,y,w,h,rows,tip,...extra}}
function spArrow(x1,y1,x2,y2,color,label,tip='',extra={}){return{type:'spArrow',x1,y1,x2,y2,color,label,tip,...extra}}
function spTable(x,y,w,h,cols,rows,tip='',extra={}){return{type:'spTable',x,y,w,h,cols,rows,tip,...extra}}
function spSpectrum(x,y,w,opts={}){return{type:'spSpectrum',x,y,w,highlight:opts.highlight,apps:!!opts.apps,note:opts.note,orderText:opts.orderText!==false,tip:opts.tip||'横轴是波长的十进制对数坐标。向左波长变长，向右波长变短、频率变高。'}}

chapter('1 · 同一家族，按波长排队');
step(13,'太阳动力学观测台在紫外线波段看到的太阳，与肉眼看到的太阳很不一样：可见光画面中被模糊或遮挡的日冕等活动，会在紫外图像中显出来。太阳并不只发出看得见的光。必修三已经认识过电磁波大家族，本节把它按教材要求展开：顺序、数量级、特性和应用都要弄清。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'sunvis',{type:'spSunIcon',x:170,y:158,r:52,kind:'visible',title:'可见光太阳',sub:'肉眼熟悉的明亮圆面',tip:'可见光只是太阳辐射中很窄的一段。'},.08,.3);
 spPut(S,u,'sunuv',{type:'spSunIcon',x:510,y:158,r:52,kind:'uv',title:'211 nm 紫外线图像',sub:'可观察日冕等太阳活动',tip:'教材本节“问题”使用太阳动力学观测台紫外太阳图像引入；这里是示意画法，不是照片。'},.22,.44);
 spPut(S,u,'sunq',spText(340,292,'同一个太阳，为什么“看起来”完全不同？','th','不同波段的电磁波与物质相互作用不同，携带的信息也不同。'),.5,.66);
 spPut(S,u,'sunfam',spCard(340,392,600,108,['太阳能发出的不只是可见光','无线电波、红外线、可见光、紫外线、X射线、γ射线','本节任务：排队、换算、认识特性和应用'],'教材书页83问题与本节主线。',{stroke:SP_CYAN}),.62,.9);
});
step(14,'先守住底线：按波长从长到短排列，顺序是无线电波、红外线、可见光、紫外线、X射线、γ射线；按频率看则正好相反。横轴采用对数坐标，每隔一个数量级距离相同。可见光在这段长谱中窄得几乎像一条缝——这正是本节的第一个关键直觉。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'spec2',spSpectrum(50,120,580,{apps:false,note:'对数坐标：横轴每一大格相差 100 倍；可见光窄，但不是“不存在宽度”',tip:'波段排列：向左波长变长，向右波长变短。'}),.06,.24);
 spPut(S,u,'seq2a',spCard(165,420,270,78,['按波长：从长到短','无线电波 → 红外线 → 可见光','紫外线 → X射线 → γ射线'],'这是必须记住的完整顺序。',{stroke:SP_ORANGE}),.5,.68);
 spPut(S,u,'seq2b',spCard(510,420,280,78,['按频率：从低到高','顺序正好反过来','c 固定时 λ 与 f 此消彼长'],'频率顺序和波长顺序不能混用。',{stroke:SP_BLUE}),.62,.8);
 spPut(S,u,'seq2c',spText(340,510,'可见光只是极窄一段；红外、紫外也是看不见的电磁波','th','本节后面会逐个展开。'),.82,.96);
});
step(13,'描述同一段电磁波，可以用波长 λ，也可以用频率 f。真空中的电磁波速度都是 c，满足 c = λf。波长变短多少倍，频率就变高同样的倍数：例如 λ = 1 m 时 f = 3×10⁸ Hz；λ = 600 nm 时 f = 5×10¹⁴ Hz。无线电波习惯用频率，其他波段习惯用波长。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'wave3a',{type:'spWaveTrain',x:250,y:142,w:270,cycles:1.4,amp:24,color:SP_GRAY,bracket:true,label:'长 λ',note:'低 f',tip:'同一图中只比较波长和频率的相对趋势，不表示振幅属于波段性质。'},.08,.28);
 spPut(S,u,'wave3b',{type:'spWaveTrain',x:250,y:250,w:270,cycles:3.4,amp:24,color:SP_ORANGE,bracket:true,label:'较短 λ',note:'较高 f',tip:'波长变短，相同长度内能容纳更多完整波形。'},.24,.44);
 spPut(S,u,'wave3c',{type:'spWaveTrain',x:250,y:358,w:270,cycles:6.2,amp:24,color:SP_VIOLET,bracket:true,label:'更短 λ',note:'更高 f',tip:'频率体现每秒振动次数；这里只画空间波形做类比。'},.4,.6);
 spPut(S,u,'form3',spCard(540,250,205,164,['c = λf','λ 变短 ⇅ f 变高','1 m ↔ 3×10⁸ Hz','600 nm ↔ 5×10¹⁴ Hz'],'采用教材常用 c=3×10⁸ m/s。换算时单位必须先统一成米和赫兹。',{stroke:SP_PUR,fill:'var(--surface)',gap:27}),.58,.82);
 spPut(S,u,'note3',spText(340,510,'“波长长的频率低，波长短的频率高”——不是两种无关的波','th','它们满足同一个真空波速关系。'),.84,.96);
});

chapter('2 · 逐个认识：从无线电波到可见光');
step(14,'技术上把波长大于 1 mm、频率低于 300 GHz 的电磁波称作无线电波。它广泛用于通信、广播和其他信号传输；雷达利用无线电波遇障碍物反射来测定位置。波长短的微波衍射不明显、方向性好，所以雷达使用微波。移动电话和射电天文也都离不开无线电波。',(S,u)=>{
 spWipe(S,u);
 const p=seg(u,.35,.9);
 spPut(S,u,'radar4',{type:'spRadarScene',x:160,y:170,progress:p,tip:'雷达发出微波脉冲，接收障碍物反射回来的波。图中不按真实比例。'},.08,.28);
 spPut(S,u,'radio4a',spCard(515,128,235,82,['通信与广播','广播电台、电视台','移动电话发射/接收高频信号'],'教材书页84。',{stroke:SP_BLUE}),.34,.52);
 spPut(S,u,'radio4b',spCard(515,246,235,82,['雷达定位','利用反射','微波方向性好'],'波长短的电磁波衍射不明显，传播方向性好。',{stroke:SP_GREEN}),.48,.66);
 spPut(S,u,'radio4c',spCard(515,364,235,82,['射电天文','许多自然过程辐射无线电波','射电望远镜接收天体信号'],'教材图4.4-2。',{stroke:SP_PUR}),.62,.8);
 spPut(S,u,'radio4d',spText(340,510,'无线电波不是“只有一种”：内部还要再分若干波段','th','下一步看教材表1的划分。'),.84,.96);
});
step(14,'无线电波还要细分。教材表1按波长和频率列出长波、中波、中短波、短波，以及微波中的米波、分米波、厘米波、毫米波；传播方式从地波、天波逐渐到近似直线传播或直线传播，用途也随之不同。这里先记住结构，完整数值可在实验台点开核对。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'rtab5',spTable(340,260,625,330,[1.2,1.35,1.25,1.35,1.55],[['波段组','波长','频率','传播方式','典型用途'],['长波','30 000～3 000 m','0.01～0.1 MHz','地波','广播、导航'],['中波/中短波','3 000～50 m','0.1～6 MHz','地波和天波/天波','调幅广播、导航'],['短波','50～10 m','6～30 MHz','天波','广播、通信'],[['微波','米波～毫米波'],'10 m～1 mm','30 MHz～300 GHz','近似直线/直线',['电视、雷达、移动通信','导航、射电天文']]],'教材表1的分组压缩版；实验台给出中波、中短波和微波内部各小段的完整数值。',{title:'无线电波内部再分段（教材表1压缩）',rh:59}),.08,.34);
 spPut(S,u,'rnote5a',spCard(170,474,280,62,['记法提醒','微波仍属于无线电波','“微波”不是热学意义上的热波'],'名称来自波长较短，不是因为它本身等于热量。',{stroke:SP_ORANGE}),.58,.76);
 spPut(S,u,'rnote5b',spCard(510,474,280,62,['为什么雷达用微波','衍射不明显、方向性好','有利于定位'],'教材书页84。',{stroke:SP_GREEN}),.7,.9);
});
step(14,'红外线的波长比无线电波短、比可见光长。关键事实不是所有红外线都来自“很热的火焰”：所有物体都发射红外线，热物体的红外辐射比冷物体强。红外探测器能在较冷背景上找出较热物体，这支撑夜视、红外摄影、红外遥感和非接触测温。',(S,u)=>{
 spWipe(S,u);
 const hot=.55+.45*seg(u,.3,.85);
 spPut(S,u,'ir6',{type:'spIRScene',x:190,y:185,hot,tip:'红色弧线表示红外辐射强弱的示意，不是可见光，也不表示红外线沿固定弧线传播。'},.08,.28);
 spPut(S,u,'ir6a',spCard(530,130,230,78,['热效应基础','所有物体都发射红外线','热物体比冷物体辐射强'],'教材书页84～85。',{stroke:SP_RED}),.38,.56);
 spPut(S,u,'ir6b',spCard(530,242,230,78,['夜视与摄影','在较冷背景中探测较热物体','红外触发相机可拍动物'],'教材图4.4-4。',{stroke:SP_ORANGE}),.52,.7);
 spPut(S,u,'ir6c',spCard(530,354,230,96,['遥感与测温','可得形状、温度、湿度等参数','勘测地热、水源、火情、风暴','体温越高红外辐射越强'],'红外遥感与红外体温计。',{stroke:SP_CYAN,gap:21}),.66,.9);
});
step(13,'能使人的眼睛产生视觉效应的电磁波叫可见光。教材给出的真空波长范围是 400～760 nm。不同波长范围表现为不同颜色：红、橙、黄、绿、青、蓝、紫连续过渡；阳光由各种色光组成。人眼正是通过这一窄波段获得外部世界的大量信息。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'vstrip7',{type:'spVisibleStrip',x:340,y:150,w:590,tip:'教材表2：红760～630 nm、橙630～600、黄600～570、绿570～500、青500～450、蓝450～430、紫430～400 nm。'},.08,.3);
 spPut(S,u,'vis7a',spCard(165,385,270,94,['定义','能引起人的视觉效应','真空波长 400～760 nm'],'教材书页85。',{stroke:SP_YELLOW}),.48,.66);
 spPut(S,u,'vis7b',spCard(510,385,280,94,['颜色不是额外贴上去的','不同波长范围表现为不同颜色','阳光由各种色光组成'],'教材书页85及图4.4-5。',{stroke:SP_CYAN}),.6,.82);
 spPut(S,u,'vis7c',spText(340,506,'400～760 nm 在整条电磁波谱中只是很窄的一段','th','但太阳辐射最强范围恰好落在附近，后面会看到。'),.82,.96);
});

chapter('3 · 短波端：紫外线、X射线、γ射线');
step(13,'人眼看不到比紫光波长更短的电磁波。教材给出紫外线波长范围为 5～370 nm，它具有较高的能量，足以破坏细胞核中的物质，因此可灭菌消毒；许多物质受紫外线照射会发出荧光，可用于防伪。适量的紫外线能促进钙的吸收，过强则会伤害眼睛和皮肤——“有益”与“有害”要看剂量和部位。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'uvlamp8',spCard(160,142,190,90,['紫外线消毒灯','破坏细胞核中的物质','用于灭菌消毒'],'教材图4.4-6情境的简化。',{stroke:SP_VIOLET}),.08,.3);
 for(let i=0;i<4;i++)spPut(S,u,'uvray8'+i,spArrow(210,142,285+i*26,102+i*22,SP_VIOLET,'','紫色箭头表示不可见紫外线的示意，不表示肉眼能看见紫色光束。',{width:2.5,dash:true}),.28+i*.04,.46+i*.04);
 spPut(S,u,'uvfluor8',spCard(520,142,210,90,['荧光防伪','紫外线照射','某些物质发出荧光'],'教材书页86。',{stroke:SP_CYAN}),.34,.52);
 spPut(S,u,'uvsun8',spCard(170,372,230,100,['适量','太阳光中的紫外线','促进钙的吸收','改善身体健康状况'],'教材表述，不等于鼓励暴晒。',{stroke:SP_YELLOW}),.56,.74);
 spPut(S,u,'uvharm8',spCard(510,372,230,100,['过强','伤害眼睛和皮肤','防晒霜、遮阳、护目','关键是控制照射量'],'教材书页86。',{stroke:SP_RED}),.68,.9);
});
step(14,'波长比紫外线更短的是 X 射线和 γ 射线。X 射线可由 X 射线管产生，穿透本领很强：医学影像、工业探伤、机场安检都利用这一点；但它对生命物质也有较强作用，过量辐射会引起病变。γ射线波长最短、能量很高、穿透能力很强，能摧毁病变细胞用于治疗某些癌症，也可探测金属构件内部缺陷。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'xray9a',spCard(145,150,190,112,['X射线：医学影像','强穿透','检查人体内部器官','过量会引起病变'],'教材图4.4-7情境。',{stroke:SP_CYAN}),.08,.3);
 spPut(S,u,'xray9b',spCard(340,150,180,112,['X射线：安检/工业','探测箱内物品','检查金属构件内部缺陷'],'教材书页86。',{stroke:SP_BLUE}),.22,.42);
 spPut(S,u,'gamma9',spCard(535,150,200,112,['γ射线','波长最短、能量很高','穿透能力很强','摧毁病变细胞、探伤'],'教材书页86。',{stroke:SP_RED}),.36,.56);
 spPut(S,u,'pen9',spArrow(120,340,560,340,SP_PUR,'穿透本领总体增强','短波端与物质作用更强。箭头表示本节的总体趋势，不是严格线性刻度。',{width:5,lx:-2,ly:18}),.58,.76);
 spPut(S,u,'xlab9',spText(140,314,'X射线','tm'),.6,.72);
 spPut(S,u,'glab9',spText(535,314,'γ射线','tm'),.68,.82);
 spPut(S,u,'safe9',spCard(340,446,600,74,['利用与防护是一体两面','穿透强可用于成像、探伤、治疗','也可能伤害生命物质，必须控制剂量和屏蔽'],'教材事实的教学化归纳。',{stroke:SP_RED,fill:'var(--surface)'}),.76,.94);
});
step(13,'把整条谱连起来看：向右波长越来越短、频率越来越高，教材对紫外线的表述是“较高的能量”，对 γ射线的表述是“很高的能量”。因此总体趋势是短波端单个光子的能量更高、与生命物质的作用更强。精确的 E = hf 关系属于后面量子部分；这里只建立递变趋势，不把每个波段简单贴成“有害”或“无害”。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'spec10',spSpectrum(50,108,580,{orderText:false,tip:'谱轴只用于展示方向趋势。'}),.06,.24);
 const xs=[105,210,315,420,525,630],cols=[SP_GRAY,SP_ORANGE,SP_YELLOW,SP_VIOLET,SP_CYAN,SP_RED],labs=['无线电波','红外线','可见光','紫外线','X射线','γ射线'];
 for(let i=0;i<6;i++){
  const yy=430-i*26;
  spPut(S,u,'estep'+i,{type:'spLines',lines:[[[xs[i]-30,yy],[xs[i]+30,yy]]],color:cols[i],width:12,tip:'横向位置表示波段次序，竖向高度表示能量递变趋势的定性示意，不是定量坐标。'},.34+i*.055,.48+i*.055);
  spPut(S,u,'elabel'+i,spText(xs[i],yy-16,labs[i],'tiny'),.42+i*.055,.58+i*.055);
 }
 spPut(S,u,'trend10v',spArrow(72,452,72,286,SP_RED,'能量趋势（定性）','总体趋势：波长越短、频率越高，单个光子的能量越高；精确关系 E=hf 后续学习。',{width:3.4,lx:8,ly:0}),.56,.74);
 spPut(S,u,'trend10h',spArrow(100,462,650,462,SP_GRAY,'向右：波长更短、频率更高','横轴是波段次序，不是定量波长坐标。',{width:2.8,lx:-8,ly:14,la:'end'}),.66,.82);
 spPut(S,u,'warn10',spText(340,508,'趋势 ≠ 标签：无线电波有用，紫外线适量也有益；短波高能辐射更要防护','th','应用价值和安全风险要结合剂量、方式与对象判断。'),.8,.96);
});

chapter('4 · 太阳辐射、看不见的“光”与整体回顾');
step(13,'教材练习指出：能引起视觉的只是电磁波谱中很窄的一部分，而这部分正处于太阳辐射最强的范围内。教材没有给出定量分布曲线，这里画的是定性示意：太阳辐射强弱随波长连续变化，峰值落在可见光附近，向红外和紫外两侧降低。这是不是巧合？教材把它留作猜想，不能直接当成已证明结论。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'sun11',{type:'spSunCurve',x:340,y:245,w:550,tip:'定性示意，不是教材原图，也不用于读数。教材只要求思考“可见光正处于太阳辐射最强范围”这一现象。'},.08,.3);
 spPut(S,u,'sun11a',spCard(170,445,260,88,['确定的事实','可见光范围很窄','它处在太阳辐射最强范围内'],'教材书页87练习第5题。',{stroke:SP_YELLOW}),.55,.73);
 spPut(S,u,'sun11b',spCard(510,445,270,88,['开放的问题','为什么会这样？','可以猜想，但不能把猜想当结论'],'教材要求“说出你的猜想”，并未在本节给唯一答案。',{stroke:SP_PUR}),.67,.9);
});
step(13,'红外线和紫外线也是电磁波家族中的“光”，只是人眼看不见。不要把红外线理解成一根看得见的红线，也不要把紫外线灯外溢的紫色可见光当成紫外线本身。各波段本质上是同一类电磁波，差别在波长、频率、产生方式、与物质相互作用的强弱和用途；教材本节只举例说明自然过程会辐射无线电波、X射线可由X射线管产生，并没有系统展开更深产生机理。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'eye12a',spCard(170,145,210,100,['人眼可见','只有 400～760 nm','红橙黄绿青蓝紫'],'可见光定义。',{stroke:SP_YELLOW}),.08,.28);
 spPut(S,u,'eye12b',spCard(510,145,220,100,['人眼不可见','无线电波、红外线','紫外线、X射线、γ射线','仍是电磁波'],'“看不见”不等于“不是光/不是电磁波”。',{stroke:SP_VIOLET}),.22,.42);
 spPut(S,u,'eye12c',spArrow(282,145,393,145,SP_GRAY,'同一家族','它们都是电磁场振动传播形成的电磁波。',{width:3,lx:-55,ly:-14,la:'middle'}),.4,.55);
 spPut(S,u,'mech12a',spCard(170,360,250,100,['产生方式的例子','振荡电路可发射无线电波','许多自然过程也辐射无线电波'],'教材书页84及电磁振荡知识的衔接。',{stroke:SP_BLUE}),.56,.74);
 spPut(S,u,'mech12b',spCard(510,360,250,100,['X射线的例子','用 X射线管产生','γ射线波长最短、能量很高','更深机理后续再学'],'严格限定在教材本节范围，不把原子核机理提前展开。',{stroke:SP_CYAN}),.68,.88);
 spPut(S,u,'mech12note',spText(340,508,'误区：紫外线灯发出的紫色可见光不是紫外线本身；波段边界也不是处处截然分开','th','可见紫光是伴随现象，真正起杀菌、荧光作用的是不可见紫外线。'),.82,.98);
});
step(14,'回顾本节：完整顺序按波长从长到短是无线电波、红外线、可见光、紫外线、X射线、γ射线；c = λf 把波长和频率连在一起；无线电波支撑通信广播和雷达，红外线利用热效应、遥感和测温，可见光支撑视觉，紫外线可杀菌和产生荧光但要防过量，X射线和γ射线穿透强，用于影像、安检、探伤和治疗，同时必须防护。到实验台亲手换算并点开各波段卡片核对。',(S,u)=>{
 spWipe(S,u);
 spPut(S,u,'spec13',spSpectrum(50,104,580,{orderText:false,tip:'最终复习：从左到右波长变短、频率变高。'}),.06,.24);
 spPut(S,u,'sum13',spTable(340,352,620,220,[1.15,1.75,1.65],[['波段','关键特性','典型应用/注意'],['无线电波','λ>1 mm；反射、传播方式因波段而异','通信、广播、雷达、射电天文'],['红外线','一切物体都辐射；热物体更强','夜视、遥感、非接触测温'],['可见光','400～760 nm','视觉，人眼获取大量信息'],['紫外线','5～370 nm；较高能量','杀菌、荧光；适量有益，过强伤害'],['X射线/γ射线','波长短、穿透强、能量高','影像、安检、探伤、治疗；注意防护']],'本节结论汇总。',{title:'一张表带走本节',rh:38}),.34,.62);
 spPut(S,u,'end13',spText(340,510,'顺序记牢 · c=λf 会算 · 特性与应用对号入座','th','下一步到实验台动手换算。'),.76,.96);
});
