/* 传感器及其应用 · 分步导览。重点：非电学量到电学量、五类敏感元件、霍尔效应、自动控制电路。 */
const SN_RED='#dc2626',SN_ORANGE='#f97316',SN_YELLOW='#eab308',SN_GREEN='#059669',SN_CYAN='#0891b2',SN_BLUE='#2563eb',SN_PUR='#7c3aed',SN_GRAY='#64748b',SN_DARK='#334155';
function snHead(x,y,ang,color,size=7){
 const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
 return `<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
}
function snArrowSvg(x1,y1,x2,y2,color,width=3,dash=false){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
 if(len<4)return`<circle cx="${x1}" cy="${y1}" r="3" fill="${color}"/>`;
 const ux=dx/len,uy=dy/len,bx=x2-Math.min(10,len*.45)*ux,by=y2-Math.min(10,len*.45)*uy;
 return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="7 5"':''}/>${snHead(x2,y2,Math.atan2(dy,dx),color,7)}`;
}
function snSubTxt(x,y,base,sub,c='th',a='start'){
 return `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central">${base}<tspan baseline-shift="sub" font-size="68%">${sub}</tspan></text>`;
}
function snPartsTxt(x,y,parts,c='th',a='middle'){
 return `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central">${parts.map(v=>Array.isArray(v)?`<tspan baseline-shift="sub" font-size="68%">${v[0]}</tspan>`:v).join('')}</text>`;
}
function snAutoSubTxt(x,y,str,c='th',a='middle'){
 str=String(str);const i=str.indexOf('U_');
 if(i<0||i+2>=str.length)return `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central">${esc(str)}</text>`;
 return `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central">${esc(str.slice(0,i+1))}<tspan baseline-shift="sub" font-size="68%">${esc(str[i+2])}</tspan>${esc(str.slice(i+3))}</text>`;
}
registerType('snArrow',(it,T,o,tp)=>`<g${o}${tp}>${snArrowSvg(it.x1,it.y1,it.x2,it.y2,it.color,it.width||3,it.dash)}${it.label?T(it.x2+(it.lx??9),it.y2+(it.ly??0),it.label,it.lc||'tm',it.la||'start'):''}</g>`);
registerType('snCard',(it,T,o,tp)=>{
 const rows=it.rows||[it.s].filter(Boolean),n=rows.length,gap=it.gap||23,first=it.y-(n-1)*gap/2;
 return `<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="12" fill="${it.fill||'var(--surface1)'}" stroke="${it.stroke||'var(--border-strong)'}" stroke-width="${it.bold?2:1}"/>${rows.map((s,i)=>snAutoSubTxt(it.x+(it.align==='start'?-it.w/2+15:0),first+i*gap,s,i===0?(it.firstClass||'th'):'tm',it.align||'middle')).join('')}</g>`;
});
registerType('snTable',(it,T,o,tp)=>{
 const x=it.x-it.w/2,y=it.y-it.h/2,cols=it.cols,rows=it.rows,rh=it.rh||31;
 const total=cols.reduce((a,b)=>a+b,0),cw=cols.map(c=>c/total*it.w);
 let s=`<g${o}${tp}><rect x="${x}" y="${y}" width="${it.w}" height="${it.h}" rx="10" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
 let xx=x;
 for(let j=0;j<cols.length;j++){if(j)s+=`<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y+it.h}" stroke="var(--border)"/>`;xx+=cw[j]}
 rows.forEach((r,i)=>{const yy=y+20+i*rh;if(i)s+=`<line x1="${x}" y1="${yy-rh/2}" x2="${x+it.w}" y2="${yy-rh/2}" stroke="var(--border)"/>`;let cx=x;for(let j=0;j<r.length;j++){s+=T(cx+cw[j]/2,yy,r[j],i===0?'th':(j===0?'tm':'ts'));cx+=cw[j]}});
 if(it.title)s+=T(it.x,y-13,it.title,'th');
 return s+'</g>';
});
registerType('snChain',(it,T,o,tp)=>{
 const n=it.items.length,gap=it.gap||12,w=(it.w-gap*(n-1))/n,x0=it.x-it.w/2;
 let s=`<g${o}${tp}>`;
 it.items.forEach((b,i)=>{
  const x=x0+i*(w+gap),col=b.color||SN_GRAY;
  s+=`<rect x="${x}" y="${it.y-it.h/2}" width="${w}" height="${it.h}" rx="12" fill="var(--surface1)" stroke="${col}" stroke-width="${it.active==null||it.active===i?2:1}" opacity="${it.active==null||it.active===i?1:.48}"/>`;
  s+=T(x+w/2,it.y-(b.sub?10:0),b.label,'th')+(b.sub?T(x+w/2,it.y+17,b.sub,'tiny'):'');
  if(i<n-1){const ax=x+w+2,ay=it.y;s+=snArrowSvg(ax,ay,ax+gap-3,ay,it.arrowColor||SN_GRAY,2.2)}
 });
 if(it.note)s+=T(it.x,it.y+it.h/2+27,it.note,'ts');
 return s+'</g>';
});
registerType('snReed',(it,T,o,tp)=>{
 const on=it.on??1,x=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-180}" y="${y-78}" width="150" height="146" rx="17" fill="var(--surface1)" stroke="var(--border-strong)"/>`+T(x-105,y-55,'小盒子 A','th');
 s+=`<rect x="${x-159}" y="${y-16}" width="108" height="32" rx="16" fill="#dbeafe" stroke="${SN_BLUE}" stroke-width="2" opacity=".9"/>`;
 s+=`<line x1="${x-174}" y1="${y}" x2="${x-145}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x-145}" y1="${y}" x2="${x-145}" y2="${y-7}" stroke="var(--wire)" stroke-width="3" stroke-linecap="round"/><line x1="${x-65}" y1="${y}" x2="${x-34}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x-65}" y1="${y}" x2="${x-65}" y2="${y+7}" stroke="var(--wire)" stroke-width="3" stroke-linecap="round"/>`;
 const gap=on?0:11;
 s+=`<line x1="${x-145}" y1="${y-7}" x2="${x-105-gap}" y2="${y-7}" stroke="${SN_DARK}" stroke-width="4" stroke-linecap="round"/><line x1="${x-65}" y1="${y+7}" x2="${x-105+gap}" y2="${y+7}" stroke="${SN_DARK}" stroke-width="4" stroke-linecap="round"/>`;
 s+=T(x-105,y+35,'干簧管','tm')+T(x-105,y+55,on?'簧片磁化相吸：接通':'离开磁场：断开','ts');
 const mx=x-105,my=y-116;
 if(on){
  s+=`<rect x="${mx-38}" y="${my-15}" width="76" height="30" rx="5" fill="${SN_RED}"/><rect x="${mx}" y="${my-15}" width="38" height="30" rx="5" fill="${SN_BLUE}"/>`+T(mx-19,my,'S','th')+T(mx+19,my,'N','th')+T(mx,my+31,'磁体靠近','tiny');
 }
 const bx=x+110,by=y-8;
 s+=`<circle cx="${bx}" cy="${by}" r="35" fill="${on?SN_YELLOW:'var(--surface1)'}" opacity="${on?.95:.7}" stroke="${on?SN_ORANGE:'var(--border-strong)'}" stroke-width="2.4"/>`;
 if(on)for(let k=0;k<10;k++){const a=2*Math.PI*k/10;s+=`<line x1="${bx+Math.cos(a)*45}" y1="${by+Math.sin(a)*45}" x2="${bx+Math.cos(a)*59}" y2="${by+Math.sin(a)*59}" stroke="${SN_YELLOW}" stroke-width="3" stroke-linecap="round"/>`}
 s+=T(bx,by+60,on?'灯泡发光':'灯泡熄灭','th');
 s+=snArrowSvg(x-30,y,x+55,y,SN_GREEN,3)+T(x+12,y-19,'电路通断','tiny');
 return s+'</g>';
});
registerType('snPhotoResistor',(it,T,o,tp)=>{
 const x=it.x,y=it.y,light=it.light??.5;
 let s=`<g${o}${tp}><rect x="${x-82}" y="${y-48}" width="164" height="96" rx="14" fill="#fde68a" stroke="${SN_ORANGE}" stroke-width="2" opacity="${(.42+.35*light).toFixed(2)}"/>`;
 for(const side of [-1,1]){
  const x0=x+side*62;
  s+=`<line x1="${x0}" y1="${y-34}" x2="${x0}" y2="${y+34}" stroke="${SN_GRAY}" stroke-width="4" stroke-linecap="round"/>`;
  for(let k=-2;k<=2;k++)s+=`<line x1="${x0}" y1="${y+k*14}" x2="${x0-side*35}" y2="${y+k*14}" stroke="${SN_GRAY}" stroke-width="3" stroke-linecap="round"/>`;
 }
 s+=`<line x1="${x-116}" y1="${y}" x2="${x-62}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${x+62}" y1="${y}" x2="${x+116}" y2="${y}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>`;
 s+=T(x,y+67,'硫化镉光敏电阻（梳状电极示意）','tm');
 for(let k=0;k<5;k++){
  const xx=x-88+k*44,op=.15+.75*light;
  s+=`<line x1="${xx}" y1="${y-103}" x2="${xx+15}" y2="${y-60}" stroke="${SN_YELLOW}" stroke-width="3" opacity="${op.toFixed(2)}" stroke-linecap="round"/>`+snHead(xx+15,y-60,.96,SN_YELLOW,5.5);
 }
 s+=T(x,y-116,'光照','tm');
 return s+'</g>';
});
function snPhotoR(lx){
 const ps=[[.2,75],[.4,40],[.6,28],[.8,23],[1,20],[1.2,18]];
 if(lx<=ps[0][0])return ps[0][1];
 for(let i=0;i<ps.length-1;i++){const a=ps[i],b=ps[i+1];if(lx<=b[0])return a[1]+(b[1]-a[1])*(lx-a[0])/(b[0]-a[0])}
 return ps[ps.length-1][1];
}
registerType('snCurve',(it,T,o,tp)=>{
 const x0=it.x-it.w/2,x1=it.x+it.w/2,yb=it.y+it.h/2,yt=it.y-it.h/2;
 const xx=f=>x0+it.w*f,yy=f=>yb-it.h*f;
 let s=`<g${o}${tp}><rect x="${x0}" y="${yt}" width="${it.w}" height="${it.h}" fill="var(--surface1)" opacity=".45" rx="8"/>`;
 s+=`<line x1="${x0}" y1="${yb}" x2="${x1+12}" y2="${yb}" stroke="var(--border-strong)" stroke-width="1.5"/>${snHead(x1+12,yb,0,SN_GRAY,6)}<line x1="${x0}" y1="${yb}" x2="${x0}" y2="${yt-12}" stroke="var(--border-strong)" stroke-width="1.5"/>${snHead(x0,yt-12,-Math.PI/2,SN_GRAY,6)}`;
 const path=pts=>'M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
 if(it.kind==='photo'){
  let pts=[];for(let i=0;i<=100;i++){const lx=.2+i/100,rr=snPhotoR(lx);pts.push([xx((lx-.2)),yy(rr/80)])}
  s+=`<path d="${path(pts)}" fill="none" stroke="${SN_ORANGE}" stroke-width="4" stroke-linecap="round"/>`;
  [[.2,75],[.4,40],[.6,28],[.8,23],[1,20],[1.2,18]].forEach(p=>{const px=xx(p[0]-.2),py=yy(p[1]/80);s+=`<circle cx="${px}" cy="${py}" r="3.5" fill="${SN_ORANGE}"/>`});
  for(const v of [.2,.6,1,1.2])s+=T(xx(v-.2),yb+22,v.toFixed(1),'tiny');
  s+=T(x0-10,yt+4,'R/kΩ','tiny','end')+T((x0+x1)/2,yb+43,'照度/lx','ts')+T(x1-8,yt+18,'光照越强，电阻越小','th','end')+T(x1-8,yt+41,'数据点取自教材，中间连线为插值示意','tiny','end');
 }else if(it.kind==='temp'){
  let pm=[],pt=[];
  for(let i=0;i<=100;i++){
   const tc=i,tk=tc+273.15;
   const ntc=Math.exp(3500*(1/tk-1/298.15));
   const met=(1+.00385*tc)/(1+.00385*25);
   const ymap=v=>clamp((Math.log10(v)+1.4)/2,0,1);
   pt.push([xx(tc/100),yy(ymap(ntc))]);pm.push([xx(tc/100),yy(ymap(met))]);
  }
  s+=`<path d="${path(pm)}" fill="none" stroke="${SN_BLUE}" stroke-width="3.4"/><path d="${path(pt)}" fill="none" stroke="${SN_RED}" stroke-width="4" stroke-linecap="round"/>`;
  s+=`<line x1="${x1-184}" y1="${yt+18}" x2="${x1-164}" y2="${yt+18}" stroke="${SN_BLUE}" stroke-width="3"/>`+T(x1-156,yt+18,'金属热电阻','tm','start');
  s+=`<line x1="${x1-184}" y1="${yt+42}" x2="${x1-164}" y2="${yt+42}" stroke="${SN_RED}" stroke-width="4"/>`+T(x1-156,yt+42,'负温度系数热敏电阻','tm','start');
  s+=T(x0+5,yt-18,'R/R₂₅（对数示意）','tiny','start')+T((x0+x1)/2,yb+43,'温度 T','ts')+T(x1-8,yb-8,'100 ℃','tiny','end')+T(x0+5,yb-8,'0 ℃','tiny','start');
  s+=T((x0+x1)/2,yb-12,'25℃相交只因各自归一化，不代表实际阻值相同','tiny');
 }else if(it.kind==='hall'){
  s+=`<line x1="${x0}" y1="${yy(.5)}" x2="${x1}" y2="${yy(.5)}" stroke="var(--border)" stroke-dasharray="5 5"/><line x1="${xx(.5)}" y1="${yb}" x2="${xx(.5)}" y2="${yt}" stroke="var(--border)" stroke-dasharray="5 5"/>`;
  s+=`<line x1="${xx(.5)}" y1="${yy(.5)}" x2="${x1-12}" y2="${yt+22}" stroke="${SN_PUR}" stroke-width="4" stroke-linecap="round"/><line x1="${xx(.5)}" y1="${yy(.5)}" x2="${x0+12}" y2="${yb-22}" stroke="${SN_PUR}" stroke-width="4" stroke-linecap="round"/>`;
  s+=snSubTxt(x0-10,yt+4,'U','H','tiny','end')+T(x1-4,yb+22,'B','tiny','end')+T(xx(.5)+8,yy(.5)+18,'0','tiny','start')+snPartsTxt((x0+x1)/2,yt-16,['U',['H'],' 与 B 成线性关系'],'th')+T((x0+x1)/2,yb+39,'正负方向也跟 B 的方向有关','tiny');
 }
 return s+'</g>';
});
registerType('snBeam',(it,T,o,tp)=>{
 const x=it.x,y=it.y,bend=it.bend??.6;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x+142}" y="${y-82}" width="34" height="154" rx="4" fill="var(--surface1)" stroke="var(--border-strong)"/>`+T(x+159,y+92,'固定端','tiny');
 const pts=[];for(let i=0;i<=30;i++){const q=i/30,xx=x-150+292*q,yy=y+48*bend*(1-q)*(1-q);pts.push([xx,yy])}
 s+=`<path data-sngeom="beam-centerline" d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${SN_GRAY}" stroke-width="18" stroke-linecap="round"/>`;
 const fy=y+48*bend-9;
 s+=`<line data-sngeom="force-arrow" x1="${x-150}" y1="${fy-66}" x2="${x-150}" y2="${fy}" stroke="${SN_RED}" stroke-width="4" stroke-linecap="round"/>`+snHead(x-150,fy,Math.PI/2,SN_RED,7)+T(x-170,fy-38,'F','th','end');
 const gx=x-89,gq=(gx-(x-150))/292,gy=y+48*bend*(1-gq)*(1-gq),slope=-96*bend*(1-gq)/292,ang=Math.atan(slope)*180/Math.PI;
 const gt=gy-13,gb=gy+13;
 s+=`<rect data-sngeom="strain-top" x="${gx-27}" y="${(gt-4).toFixed(1)}" width="54" height="8" rx="2.5" fill="${SN_RED}" opacity=".9" transform="rotate(${ang.toFixed(2)} ${gx} ${gt.toFixed(1)})"/><rect data-sngeom="strain-bottom" x="${gx-27}" y="${(gb-4).toFixed(1)}" width="54" height="8" rx="2.5" fill="${SN_BLUE}" opacity=".9" transform="rotate(${ang.toFixed(2)} ${gx} ${gb.toFixed(1)})"/>`;
 s+=T(x+5,y-34,'上表面拉伸：R变大','ts','start')+T(x+5,y+72,'下表面压缩：R变小','ts','start');
 s+=T(x,y+105,'恒流下：上片电压变大，下片电压变小；输出两电压差','tm')+T(x,y+130,'力越大，形变越大，电压差越大','th');
 return s+'</g>';
});
registerType('snCapSensor',(it,T,o,tp)=>{
 const x=it.x,y=it.y,shift=it.shift??0;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-125}" y="${y-66}" width="250" height="18" rx="3" fill="var(--surface1)" stroke="${SN_BLUE}" stroke-width="2"/><rect x="${x-125}" y="${y+48}" width="250" height="18" rx="3" fill="var(--surface1)" stroke="${SN_BLUE}" stroke-width="2"/>`;
 s+=T(x,y-82,'上极板','tiny')+T(x,y+84,'下极板','tiny');
 s+=`<rect x="${x-72+shift}" y="${y-31}" width="122" height="62" rx="6" fill="${SN_GREEN}" opacity=".35" stroke="${SN_GREEN}" stroke-width="2"/>`+T(x-11+shift,y,'电介质板','tm');
 s+=snArrowSvg(x-112,y,x-72+shift,y,SN_ORANGE,3)+T(x-112,y-22,'位移 x','tm','start');
 s+=T(x,y+122,'插入程度改变 → 电容 C 改变 → 测出位置变化','th')+T(x,y+146,'电容还受正对面积 S、极板间距 d、电介质影响','ts');
 return s+'</g>';
});
registerType('snHall',(it,T,o,tp)=>{
 const x=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-130}" y="${y-55}" width="220" height="110" rx="10" fill="var(--surface1)" stroke="${SN_PUR}" stroke-width="2.2"/>`;
 s+=snArrowSvg(x-117,y,x+77,y,SN_ORANGE,3.4)+T(x+80,y-13,'I','th','start');
 for(let k=0;k<4;k++)for(let j=0;j<2;j++){
  const cx=x-100+k*45,cy=y-28+j*56;
  s+=`<circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="${SN_BLUE}" stroke-width="1.7"/><line x1="${cx-4}" y1="${cy-4}" x2="${cx+4}" y2="${cy+4}" stroke="${SN_BLUE}" stroke-width="1.6"/><line x1="${cx+4}" y1="${cy-4}" x2="${cx-4}" y2="${cy+4}" stroke="${SN_BLUE}" stroke-width="1.6"/>`;
 }
 s+=snArrowSvg(x+55,y+20,x+55,y-34,SN_GREEN,3);
 s+=`<circle cx="${x-130}" cy="${y}" r="4" fill="var(--text)"/><circle cx="${x+90}" cy="${y}" r="4" fill="var(--text)"/>`;
 s+=T(x-142,y-13,'E 电极','tiny','end')+T(x+102,y-13,'F 电极','tiny','start');
 s+=`<circle cx="${x-48}" cy="${y-55}" r="4.2" fill="${SN_PUR}"/><circle cx="${x-48}" cy="${y+55}" r="4.2" fill="${SN_PUR}"/>`;
 s+=T(x-39,y-48,'M','tm','start')+T(x-39,y+48,'N','tm','start');
 s+=`<polyline points="${x-48},${y-55} ${x-48},${y-76} ${x-158},${y-76}" fill="none" stroke="${SN_PUR}" stroke-width="1.8"/><polyline points="${x-48},${y+55} ${x-48},${y+76} ${x-158},${y+76}" fill="none" stroke="${SN_PUR}" stroke-width="1.8"/>`;
 s+=`<line x1="${x-158}" y1="${y-76}" x2="${x-158}" y2="${y+76}" stroke="${SN_PUR}" stroke-width="2.4"/>`+snHead(x-158,y-76,-Math.PI/2,SN_PUR,6)+snHead(x-158,y+76,Math.PI/2,SN_PUR,6)+snSubTxt(x-168,y,'U','H','th','end');
 s+=T(x,y+76,'矩形半导体薄片','tm');
 s+=T(x,y+98,'×：B 垂直薄片向里；绿色箭头：载流子偏转（均为图示取向）','ts');
 s+=T(x,y+126,'I 恒定、B 垂直薄片时，M、N 间出现霍尔电压','tm');
 return s+'</g>';
});
registerType('snApps',(it,T,o,tp)=>{
 const items=it.items,cols=3,gap=12,w=(it.w-gap*(cols-1))/cols,h=it.h||82,x0=it.x-it.w/2,y0=it.y;
 let s=`<g${o}${tp}>`;
 items.forEach((a,i)=>{
  const x=x0+(i%cols)*(w+gap),y=y0+Math.floor(i/cols)*(h+gap);
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="var(--surface1)" stroke="${a[2]||SN_GRAY}" stroke-width="${it.active===i?2.5:1.2}"/><circle cx="${x+24}" cy="${y+24}" r="9" fill="${a[2]||SN_GRAY}" opacity=".85"/>`+T(x+43,y+24,a[0],'th','start')+T(x+w/2,y+55,a[1],'ts');
 });
 return s+'</g>';
});
registerType('snRelayAlarm',(it,T,o,tp)=>{
 const closed=it.closed??true,x=it.x,y=it.y;
 let s=`<g${o}${tp}>`;
 s+=`<rect x="${x-275}" y="${y-112}" width="120" height="90" rx="12" fill="var(--surface1)" stroke="${SN_BLUE}" stroke-width="2"/>`+T(x-215,y-84,'门框','th')+T(x-215,y-55,closed?'磁体靠近':'磁体离开','tm')+T(x-215,y-29,closed?'干簧管接通':'干簧管断开','ts');
 s+=snArrowSvg(x-150,y-68,x-92,y-68,SN_BLUE,3);
 s+=`<rect x="${x-90}" y="${y-108}" width="110" height="82" rx="12" fill="var(--surface1)" stroke="${SN_PUR}" stroke-width="2"/>`+T(x-35,y-82,'继电器线圈 K','th')+T(x-35,y-55,closed?'通电吸合':'断电释放','tm');
 s+=snArrowSvg(x+23,y-68,x+78,y-68,SN_PUR,3);
 const cx=x+108,cy=y-67,ay=y-112,by=y-25;
 s+=`<circle cx="${cx}" cy="${cy}" r="5" fill="var(--text)"/><circle cx="${cx+68}" cy="${ay}" r="5" fill="var(--text)"/><circle cx="${cx+68}" cy="${by}" r="5" fill="var(--text)"/>`;
 const ty=closed?ay:by;
 s+=`<line x1="${cx}" y1="${cy}" x2="${cx+63}" y2="${ty+3}" stroke="${SN_DARK}" stroke-width="5" stroke-linecap="round"/>`;
 s+=T(cx-8,cy+22,'动触点 c','tiny','end')+T(cx+84,ay-13,'a 常开','tiny','start')+T(cx+84,by+18,'b 常闭','tiny','start');
 s+=`<rect x="${x+180}" y="${y-138}" width="124" height="58" rx="12" fill="${closed?'#ecfdf5':'var(--surface1)'}" stroke="${SN_GREEN}" stroke-width="2"/>`+T(x+242,y-109,closed?'LED亮：正常':'LED灭','th');
 s+=`<rect x="${x+180}" y="${y-51}" width="124" height="58" rx="12" fill="${!closed?'#fef2f2':'var(--surface1)'}" stroke="${SN_RED}" stroke-width="2"/>`+T(x+242,y-22,!closed?'蜂鸣器响':'蜂鸣器不响','th');
 s+=T(x,y+76,closed?'门窗紧闭：c 与 a 接通，绿色 LED 指示布防正常':'门窗打开：c 与 b 接通，蜂鸣器报警','th');
 return s+'</g>';
});
registerType('snLightCtrl',(it,T,o,tp)=>{
 const x=it.x,y=it.y,light=it.light??.5,on=it.on??(light<.5);
 const xl=x-215,xr=x+205,top=y-155,bot=y+145;
 let s=`<g${o}${tp}>`;
 s+=`<line x1="${xl}" y1="${top}" x2="${xr}" y2="${top}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/><line x1="${xl}" y1="${bot}" x2="${xr}" y2="${bot}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>`;
 s+=T(xl-8,top,'+V','th','end')+T(xl-8,bot,'0 V','th','end');
 const bx=x-155;
 function vres(cx,y0,y1,label,col){
  const mid=(y0+y1)/2,pts=[[cx,y0],[cx,y0+12],[cx-11,y0+22],[cx+11,y0+36],[cx-11,y0+50],[cx+11,y0+64],[cx,y0+74],[cx,y1]];
  return`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`+T(cx+27,mid,label,'tm','start');
 }
 s+=`<line x1="${bx}" y1="${top}" x2="${bx}" y2="${top+22}" stroke="var(--wire)" stroke-width="4"/>`+vres(bx,top+22,y-30,'R1 可调',SN_GRAY)+`<line x1="${bx}" y1="${y-30}" x2="${bx}" y2="${y+12}" stroke="var(--wire)" stroke-width="4"/>`+vres(bx,y+12,bot-22,'RG 光敏',SN_ORANGE)+`<line x1="${bx}" y1="${bot-22}" x2="${bx}" y2="${bot}" stroke="var(--wire)" stroke-width="4"/>`;
 const nx=bx,ny=y-30;
 s+=`<circle cx="${nx}" cy="${ny}" r="5" fill="${SN_ORANGE}"/><line data-sngeom="base-wire" x1="${nx}" y1="${ny}" x2="${x+7}" y2="${ny}" stroke="var(--wire)" stroke-width="3"/>`+snSubTxt(nx-8,ny-17,'基极电压 U','B','tiny','end');
 const tx=x+55,ty=y+25;
 s+=`<circle cx="${tx}" cy="${ty}" r="48" fill="var(--surface1)" stroke="${SN_PUR}" stroke-width="2"/><line data-sngeom="base-transistor" x1="${tx-48}" y1="${ny}" x2="${tx-20}" y2="${ty-8}" stroke="var(--wire)" stroke-width="3"/><line x1="${tx}" y1="${ty-48}" x2="${tx}" y2="${ty-14}" stroke="var(--wire)" stroke-width="3"/><line x1="${tx}" y1="${ty+48}" x2="${tx}" y2="${ty+14}" stroke="var(--wire)" stroke-width="3"/><line x1="${tx-18}" y1="${ty-8}" x2="${tx}" y2="${ty+12}" stroke="${SN_PUR}" stroke-width="3"/><line x1="${tx-18}" y1="${ty-8}" x2="${tx}" y2="${ty-28}" stroke="${SN_PUR}" stroke-width="3"/>${snHead(tx+2,ty+44,Math.PI/2,SN_PUR,6)}`;
 s+=T(tx-57,ty+22,'b','tiny','end')+T(tx+15,ty-38,'c','tiny','start')+T(tx+16,ty+40,'e','tiny','start')+T(tx,ty+70,on?'三极管导通':'三极管截止','tm');
 const lx=x+55;
 s+=`<line x1="${lx}" y1="${top}" x2="${lx}" y2="${top+35}" stroke="var(--wire)" stroke-width="4"/>`+vres(lx,top+35,top+82,'R2 限流',SN_GRAY);
 const ly=top+113;
 s+=`<line data-sngeom="led-upper-lead" x1="${lx}" y1="${top+82}" x2="${lx}" y2="${ly-11}" stroke="var(--wire)" stroke-width="4"/><path data-sngeom="led-symbol" d="M${lx-13} ${ly-11} L${lx+13} ${ly-11} L${lx} ${ly+15} Z" fill="${on?SN_RED:'var(--surface1)'}" stroke="${SN_RED}" stroke-width="2"/><line x1="${lx-15}" y1="${ly+17}" x2="${lx+15}" y2="${ly+17}" stroke="${SN_RED}" stroke-width="2"/><line x1="${lx}" y1="${ly+17}" x2="${lx}" y2="${ty-48}" stroke="var(--wire)" stroke-width="4"/>`;
 if(on)for(let k=0;k<8;k++){const a=2*Math.PI*k/8;s+=`<line x1="${lx+Math.cos(a)*23}" y1="${ly+Math.sin(a)*23}" x2="${lx+Math.cos(a)*34}" y2="${ly+Math.sin(a)*34}" stroke="${SN_YELLOW}" stroke-width="2.4" stroke-linecap="round"/>`}
 s+=T(x+124,ly,'LED','tm','start')+T(x+124,ly+22,on?'亮':'灭','th','start');
 s+=`<line x1="${tx}" y1="${ty+48}" x2="${tx}" y2="${bot}" stroke="var(--wire)" stroke-width="4"/>`;
 s+=snAutoSubTxt(x,y+184,light>.5?'强光：RG小 → U_B低 → 三极管截止 → 灯灭':'弱光：RG大 → U_B高 → 三极管导通 → 灯亮','th');
 return s+'</g>';
});
function snWipe(S,u){Object.keys(S).forEach(k=>del(S,seg(u,0,.16),k))}
function snPut(S,u,id,it,a=.12,b=.34){add(S,seg(u,a,b),id,it)}
function snText(x,y,s,c='ts',tip='',a='middle'){return{type:'text',x,y,s,c,tip,a}}
function snCard(x,y,w,h,rows,tip='',extra={}){return{type:'snCard',x,y,w,h,rows,tip,...extra}}
function snArrow(x1,y1,x2,y2,color,label='',tip='',extra={}){return{type:'snArrow',x1,y1,x2,y2,color,label,tip,...extra}}

chapter('1 · 传感器是什么');
step(13,'先用教材开篇的小盒子建立直觉：磁体靠近，盒子里的干簧管簧片被磁化相吸，电路接通，灯泡亮；磁体移走，簧片分开，灯泡灭。干簧管把“磁场是否存在”这个非电学信息变成了电路通断，所以它是一种能感知磁场的传感器。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'reed1',{type:'snReed',x:340,y:220,on:1,tip:'磁体靠近时两簧片磁化相吸。'},.06,.32);
 snPut(S,u,'r1c',snCard(340,442,560,84,['磁场这只看不见的“手”操纵开关','输入：磁场有无　→　输出：电路通断','干簧管是能感知磁场的传感器'],'教材第1节“问题”中的装置。',{stroke:SN_BLUE}),.58,.86);
});
step(13,'生活里的自动行为常靠传感器完成：声控—光控楼道灯要同时判断“够暗”和“有声音”；自动门检测人体辐射的红外线；酒精检测仪用乙醇传感器感知酒精浓度。传感器像机器的“五官”，还能在高温、高压、辐射等环境或微弱磁、电、射线信息面前超过人的感官。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'apps2',{type:'snApps',x:340,y:112,w:600,h:104,items:[['声光楼道灯','亮度低 + 声强高才接通',SN_YELLOW],['自动门','检测人体红外线',SN_ORANGE],['酒精检测仪','感知乙醇浓度',SN_GREEN],['电子体温计','温度 → 电信号',SN_RED],['手机','声音/图像/压力/磁场/加速度',SN_BLUE],['机器人','在恶劣环境中感知',SN_PUR]],tip:'例子均按教材第1节。'},.08,.34);
 snPut(S,u,'sense2',snCard(340,414,590,102,['人的感觉器官：获取外界信息','传感器：机器的“五官”','有些传感器还能检测人眼耳鼻舌身无法感知的信息'],'类比只帮助理解功能，不表示内部结构相同。',{stroke:SN_CYAN}),.56,.88);
});
step(14,'教材定义：传感器能够感受力、温度、光、声、化学成分等被测量，并把它们按一定规律转换为便于传送和处理的可用信号输出。通常转换成电压、电流等电学量，或转换成电路通断。把非电学量变成电学量，测量、传输、处理和控制都更方便。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'in3',snCard(140,146,205,108,['被测非电学量','力 · 温度 · 光','声 · 化学成分'],'输入不是必须是“五种”之一，关键是通常不是电量。',{stroke:SN_ORANGE}),.08,.3);
 snPut(S,u,'sensor3',snCard(340,146,150,108,['传感器','按一定规律转换','有确定对应关系'],'传感器不是简单“感觉到”，还要转换成可用输出。',{stroke:SN_PUR,bold:true}),.26,.48);
 snPut(S,u,'out3',snCard(540,146,205,108,['可用信号输出','电压 · 电流','电阻变化 · 电路通断'],'教材说“通常”是电压、电流或通断；电阻变化也常被后续电路测量。',{stroke:SN_GREEN}),.44,.66);
 snPut(S,u,'ar3a',snArrow(243,146,265,146,SN_GRAY,'','',{width:3.5}),.22,.38);
 snPut(S,u,'ar3b',snArrow(417,146,439,146,SN_GRAY,'','',{width:3.5}),.4,.56);
 snPut(S,u,'use3',{type:'snChain',x:340,y:354,w:600,h:76,items:[{label:'测量',sub:'读出数值',color:SN_BLUE},{label:'传输',sub:'送向远处',color:SN_CYAN},{label:'处理',sub:'放大/计算',color:SN_PUR},{label:'控制',sub:'驱动动作',color:SN_RED}],note:'非电学量一旦转成电学量，就能接入熟悉的电路和计算机。'},.66,.92);
});
step(14,'传感器的基本部分一般由敏感元件和转换元件组成：敏感元件直接感受或响应外界被测非电学量，转换元件把敏感元件的输出直接转换成电信号。二者并不总能明显分开，热电偶、压电晶体这类敏感元件直接输出电学量时，就同时兼任转换元件。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'chain4',{type:'snChain',x:340,y:168,w:600,h:88,gap:14,items:[{label:'被测量',sub:'非电学量',color:SN_ORANGE},{label:'敏感元件',sub:'直接感受/响应',color:SN_RED},{label:'转换元件',sub:'转成电信号',color:SN_PUR},{label:'电信号',sub:'便于处理',color:SN_GREEN}],note:'基本部分：敏感元件 + 转换元件'},.08,.42);
 snPut(S,u,'ex4a',snCard(180,370,250,108,['电容式话筒','膜片：敏感元件','膜片+固定电极：转换元件','声音 → 电容变化 → 电压信号'],'教材思考与讨论。',{stroke:SN_CYAN}),.55,.78);
 snPut(S,u,'ex4b',snCard(500,370,250,108,['热电偶 / 压电晶体','敏感元件直接输出电学量','同时兼作转换元件','不是所有传感器都能明显拆分'],'教材特别指出的例外。',{stroke:SN_ORANGE}),.66,.9);
});
step(13,'传感器输出的电信号往往很微弱，不能直接带动执行机构，所以还要经过信号调整与转换电路放大；需要远距离传送时，还要换成抗干扰的电信号。应用的一般模式是：被测量进入传感器基本部分，随后到信号调整与转换电路，最后分给执行机构、计算机系统或显示器。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'chain5',{type:'snChain',x:340,y:190,w:620,h:86,gap:10,items:[{label:'被测量',sub:'外界信息',color:SN_ORANGE},{label:'敏感元件',sub:'感受',color:SN_RED},{label:'转换元件',sub:'转换',color:SN_PUR},{label:'调整转换电路',sub:'放大/抗干扰',color:SN_BLUE}],note:'传感器的工作离不开其他电子元件'},.08,.4);
 snPut(S,u,'br5a',snArrow(340,240,185,318,SN_BLUE,'','',{width:2.7}),.42,.58);
 snPut(S,u,'br5b',snArrow(340,240,340,318,SN_BLUE,'','',{width:2.7}),.48,.64);
 snPut(S,u,'br5c',snArrow(340,240,495,318,SN_BLUE,'','',{width:2.7}),.54,.7);
 snPut(S,u,'out5a',snCard(185,386,170,72,['执行机构','继电器 · 电动机 · 阀门'],'输出用来控制。',{stroke:SN_RED}),.62,.8);
 snPut(S,u,'out5b',snCard(340,386,150,72,['计算机系统','处理并发指令'],'输出用来计算。',{stroke:SN_PUR}),.68,.84);
 snPut(S,u,'out5c',snCard(495,386,170,72,['显示器','指针电表 · 数字屏'],'输出用来测量显示。',{stroke:SN_GREEN}),.74,.9);
});

chapter('2 · 常见传感器怎样工作');
step(14,'光敏电阻常用硫化镉等半导体制作。无光照时载流子极少，导电性能差；光照增强，载流子增多，导电性变好，所以光照越强，电阻越小。它把光照强弱这个光学量转换为电阻这个电学量。曲线用教材复习题的数据点画出，中间连线只是插值示意，但方向绝不能反。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'photo6',{type:'snPhotoResistor',x:165,y:190,light:.82,tip:'梳状电极增大受光导电区域；图形是结构示意。'},.08,.34);
 snPut(S,u,'curve6',{type:'snCurve',kind:'photo',x:470,y:222,w:330,h:220,tip:'教材复习题给出：0.2 lx 时75 kΩ，1.0 lx 时20 kΩ，1.2 lx 时18 kΩ。'},.36,.66);
 snPut(S,u,'why6',snCard(165,407,250,96,['为什么变？','光照增强 → 载流子增多','导电性变好 → 电阻变小'],'半导体光敏电阻的因果链。',{stroke:SN_ORANGE}),.68,.9);
});
step(14,'金属热电阻和热敏电阻都感知温度，但温度特性方向相反：金属电阻率随温度升高而增大，金属热电阻的阻值近似线性增大；这里按教材常用的负温度系数热敏电阻，许多半导体温度上升时导电能力增强，热敏电阻的阻值明显、非线性地减小。图中两线以各自 25 ℃ 阻值为 1，交点不表示二者实际阻值相同。热敏电阻灵敏，金属热电阻化学稳定性好、测温范围大但灵敏度较差。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'curve7',{type:'snCurve',kind:'temp',x:340,y:220,w:490,h:265,tip:'定性曲线。负温度系数热敏电阻下降不是直线，金属热电阻上升也不是无限快。'},.08,.42);
 snPut(S,u,'cmp7',{type:'snTable',x:340,y:470,w:590,h:96,cols:[1.2,1.7,1.7],rows:[['元件','升温时阻值','特点'],['金属热电阻','增大，近似线性','稳定、范围大、灵敏度较差'],['负温度系数热敏电阻','减小，明显非线性','变化非常明显、灵敏']],tip:'两者都能把温度转换成电阻。'},.58,.9);
});
step(13,'电阻应变片利用金属的电阻应变效应：金属丝受拉时长度变长、横截面积变小，电阻变大；受压时相反。把两片应变片贴在弹簧钢梁上下表面，自由端受力弯曲时，上片拉伸电阻变大、下片压缩电阻变小。恒流下两片电压一增一减，输出电压差；力越大，电压差越大。电子秤常用这种应变式力传感器。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'beam8',{type:'snBeam',x:340,y:230,bend:.72,tip:'梁的弯曲程度在图中夸大，便于看出拉伸和压缩。'},.08,.48);
 snPut(S,u,'chain8',{type:'snChain',x:340,y:445,w:590,h:70,items:[{label:'力 F',sub:'力学量',color:SN_RED},{label:'形变',sub:'拉伸/压缩',color:SN_ORANGE},{label:'电阻变化',sub:'两片相反',color:SN_BLUE},{label:'电压差',sub:'电学输出',color:SN_GREEN}],note:'电子秤测重力；也可测牵引力等其他力'},.58,.9);
});
step(12,'电容器的电容 C 由极板正对面积 S、极板间距离 d 和电介质共同决定。电容式位移传感器让被测物体带动电介质板在极板间移动：位置变化引起电容变化，测出电容就能知道位移。电容式话筒也是同一思路：声波使膜片振动，膜片与固定电极间距变化，电容变化，再经电路转成电压信号。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'cap9',{type:'snCapSensor',x:340,y:192,shift:36,tip:'电介质插入越深，电容越改变；这里只画一维位移。'},.08,.42);
 snPut(S,u,'mic9',snCard(340,436,570,94,['电容式话筒','声波 → 膜片振动 → 极板间距变化','电容变化 → 充放电电流 → 电阻 R 两端电压信号'],'教材第1节思考与讨论。',{stroke:SN_CYAN}),.58,.9);
});
step(15,'霍尔元件根据霍尔效应工作：载流导体或半导体放在匀强磁场中，磁场方向与电流方向垂直时，可自由移动的带电粒子受洛伦兹力，沿与电流、磁场都垂直的方向偏转，于是该方向出现电势差，即霍尔电压。半导体的霍尔效应比导体强。E、F间通恒定电流，B垂直薄片时，M、N间出现 U_H；教材给出 U_H 与 B 有线性关系，因此可测磁感应强度的大小和方向。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'hall10',{type:'snHall',x:275,y:213,tip:'B 的叉号表示垂直纸面向里；载流子偏转方向只是按图中取向的一种示意，实际符号取决于载流子种类和方向。'},.08,.45);
 snPut(S,u,'hc10',{type:'snCurve',kind:'hall',x:565,y:225,w:165,h:178,tip:'线性关系不是说过原点就没有方向；B反向后霍尔电压极性也反向。'},.45,.72);
 snPut(S,u,'hn10',snCard(340,466,590,74,['磁感应强度 B（磁学量） → 霍尔电压 U_H（电学量）','可检测磁场及变化；也可借助磁场分布测微小位移'],'教材第2节霍尔元件。',{stroke:SN_PUR}),.74,.92);
});

chapter('3 · 从测量到自动控制');
step(13,'传感器的应用不只有“测一个数”。电子秤用应变式力传感器；电饭锅利用感温铁氧体在约103 ℃居里点附近失去铁磁性来断电；电熨斗用双金属片热膨胀不同而弯曲；烟雾火灾报警器利用烟雾散射 LED 的光，使光电三极管电阻变小；话筒把声音变成电信号。它们共同构成自动检测和控制系统。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'apps11',{type:'snApps',x:340,y:105,w:610,h:112,items:[['电子秤','应变片：力 → 电阻/电压差',SN_RED],['电容式话筒','声音 → 电容 → 电压',SN_CYAN],['电饭锅','感温铁氧体约103℃失磁',SN_ORANGE],['电熨斗','双金属片弯曲张合触点',SN_YELLOW],['火灾报警器','烟雾散射光 → 光电三极管',SN_PUR],['光控开关','光照 → 电阻 → 控制灯',SN_GREEN]],tip:'应用均取自教材正文或练习。'},.08,.48);
 snPut(S,u,'sum11',snCard(340,472,580,72,['传感器不是只测量，还能控制','测量结果可驱动继电器、电动机、阀门或报警器'],'本章第3节的自动控制正是利用这一点。',{stroke:SN_GREEN,bold:true}),.62,.9);
});
step(14,'门窗防盗报警装置把“门与门框的相对位置”变成电路通断。门窗紧闭时，磁体靠近干簧管，干簧管接通继电器线圈；继电器动触点 c 与常开触点 a 接通，绿色 LED 发光表示正常。门窗打开时，磁体离开，干簧管断开，继电器断电；c 与常闭触点 b 接通，蜂鸣器报警。这里干簧管兼作传感器和控制开关，继电器相当于自动双向开关。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'relay12a',{type:'snRelayAlarm',x:340,y:225,closed:true,tip:'上半部分是门窗关闭状态。'},.08,.42);
 snPut(S,u,'relay12b',snCard(340,472,590,70,['下一刻门窗被打开：磁体离开 → 干簧管断开','继电器释放 → c 改接 b → 蜂鸣器响、LED灭'],'注意“常开/常闭”是相对于继电器未吸合状态命名。',{stroke:SN_RED}),.58,.82);
 if(u>.82){del(S,seg(u,.82,.9),'relay12a');add(S,seg(u,.82,.98),'relay12c',{type:'snRelayAlarm',x:340,y:225,closed:false,tip:'门窗打开后的报警状态。'})}
});
step(15,'光控开关的核心是分压加电子开关。可调电阻 R1 与光敏电阻 RG 串联分压，把 RG 随光照发生的电阻变化转换为三极管基极电压变化。强光时 RG 很小，基极电压低，三极管不导通，灯灭；弱光时 RG 变大，基极电压升高到一定程度，三极管导通，点亮发光二极管或驱动继电器点亮小灯泡。把 R1 调大，同样光照下基极电压更低，就要天更暗、RG 更大时才点亮。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'ctrl13',{type:'snLightCtrl',x:340,y:235,light:.22,on:true,tip:'教学化画法：三极管开关特性被理想化，实际导通有渐进过程并受基极电流影响。'},.08,.52);
 snPut(S,u,'c13a',snCard(150,491,230,70,['强光','RG小 → U_B低','三极管截止，灯灭'],'方向不能反。',{stroke:SN_YELLOW}),.58,.78);
 snPut(S,u,'c13b',snCard(530,491,230,70,['弱光','RG大 → U_B高','三极管导通，灯亮'],'教材第3节实验2。',{stroke:SN_PUR}),.66,.88);
 snPut(S,u,'c13c',snText(340,548,'R1 越大 → 需要更暗才亮','th','R1改变分压比例，用来设定亮度阈值。'),.82,.96);
});
step(14,'教材复习题给出一个可定量核对的设计：电源 3 V，控制端电压升至 2 V 时启动照明；光敏电阻在 1.0 lx 时为 20 kΩ。按图中 RG 接在下端的分压关系 U = 3V × RG/(R1+RG)，要在 1.0 lx 恰好启动，需 2 = 3×20/(R1+20)，所以 R1 = 10 kΩ。若换更大的 R1，同一照度下 U 更低，就必须等到更暗、RG 更大时才能达到 2 V。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'calc14',snCard(340,142,590,116,['定量设计：照度降至 1.0 lx 启动照明','E = 3 V，启动电压 2 V；1.0 lx 时 RG = 20 kΩ','U = E·RG/(R1+RG)'],'这是教材复习与提高B组题的教学化控制模型。',{stroke:SN_BLUE,bold:true}),.08,.38);
 snPut(S,u,'eq14',snCard(340,306,450,92,['2 = 3 × 20/(R1+20)','2(R1+20)=60','R1 = 10 kΩ'],'单位都用 kΩ，比例不变。',{stroke:SN_GREEN,gap:27}),.45,.74);
 snPut(S,u,'note14',snCard(340,455,560,72,['R1调大：同一光照下 U 更低','必须更暗、RG更大，才会达到启动电压','这就是“天更暗才点亮路灯”的定量原因'],'可马上到实验台拖动照度和R1验证。',{stroke:SN_ORANGE}),.76,.94);
});

chapter('4 · 总结与易错点');
step(14,'本章主线只有一句话：传感器把非电学量按确定规律转换成电学量，再经电路测量、传输、处理和控制。光敏电阻把光照变电阻，热敏电阻和金属热电阻把温度变电阻，电阻应变片把形变/力变电阻，电容式位移传感器把位移变电容，霍尔元件把磁感应强度变电压。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'tbl15',{type:'snTable',x:340,y:238,w:620,h:246,cols:[1.35,1.25,1.25],rows:[['传感器/元件','输入非电学量','输出电学量'],['光敏电阻','光照强弱','电阻'],['热敏/金属热电阻','温度','电阻'],['电阻应变片','形变、力','电阻'],['电容式位移传感器','位移','电容'],['霍尔元件','磁感应强度','霍尔电压']],title:'五类常见转换',tip:'表中“输出电阻/电容”通常还要接入转换电路，进一步变成电压或电流信号。'},.08,.58);
 snPut(S,u,'flow15',{type:'snChain',x:340,y:458,w:590,h:70,items:[{label:'感知',sub:'敏感元件',color:SN_ORANGE},{label:'转换',sub:'电学量',color:SN_PUR},{label:'处理',sub:'放大/判断',color:SN_BLUE},{label:'测量或控制',sub:'显示/执行',color:SN_GREEN}],note:'测量与控制共享同一条信号链'},.66,.92);
});
step(13,'最后盯住三个最常见的坑。第一，热敏电阻与金属热电阻随温度变化的阻值方向相反：教材这类负温度系数热敏电阻升温阻值减小，金属热电阻升温阻值增大。第二，传感器不是只能测量，它更是自动控制系统的必要环节。第三，霍尔电压既有大小也有方向；B反向或电流方向改变时，M、N间电压极性要结合洛伦兹力判断，不能只背一个正负号。',(S,u)=>{
 snWipe(S,u);
 snPut(S,u,'pit16a',snCard(180,145,270,110,['坑1：温度方向','负温度系数热敏电阻：升温 R 减小','金属热电阻：升温 R 增大','方向相反，不能混'],'本次讲解的底线。',{stroke:SN_RED,bold:true}),.08,.34);
 snPut(S,u,'pit16b',snCard(500,145,270,110,['坑2：只会测量','传感器输出可驱动继电器','也能报警、开灯、断电','测量与控制是同一信号链'],'第3节的核心。',{stroke:SN_GREEN,bold:true}),.28,.54);
 snPut(S,u,'pit16c',snCard(340,338,570,116,['坑3：霍尔电压方向','U_H的大小与B线性相关；方向取决于B、I和载流子偏转方向','判断方向要回到洛伦兹力，不能离开图中外加方向乱背正负号'],'教材要求能测磁感应强度的大小和方向。',{stroke:SN_PUR,bold:true}),.58,.86);
 snPut(S,u,'end16',snText(340,484,'先判断“输入什么、输出什么”，再沿着信号链判断“显示还是控制”','th','这是分析所有传感器应用题的入口。'),.86,.97);
});
