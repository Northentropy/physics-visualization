/* 传感器实验台：特性曲线 + 光控灯。 */
function initExplorer(){
const scene=$('xscene'),readout=$('readout'),panel=$('snPanel');
const st={mode:'photo',light:1,temp:25,r1:10};
const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',GRAY='#64748b';
const ptsPhoto=[[.2,75],[.4,40],[.6,28],[.8,23],[1,20],[1.2,18]];
function xsnPhotoR(lx){
 if(lx<=ptsPhoto[0][0])return ptsPhoto[0][1];
 for(let i=0;i<ptsPhoto.length-1;i++){const a=ptsPhoto[i],b=ptsPhoto[i+1];if(lx<=b[0]+1e-9)return a[1]+(b[1]-a[1])*(lx-a[0])/(b[0]-a[0])}
 return ptsPhoto[ptsPhoto.length-1][1];
}
function xsnNtc(t){return Math.exp(3500*(1/(t+273.15)-1/298.15))}
function xsnMetal(t){return(1+.00385*t)/(1+.00385*25)}
function xsnU(){const rg=xsnPhotoR(st.light);return 3*rg/(st.r1+rg)}
function xsnOn(){return xsnU()>=2-1e-9}
function xsnHead(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
function xsnLine(x1,y1,x2,y2,color=GRAY,width=1.5,dash=false,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
function xsnTxt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
function xsnMetric(k,v,tip=''){return`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
function xsnSig(v){return String(+v.toPrecision(3))}
function xsnRes(cx,y0,y1,label,col,value=''){
 const mid=(y0+y1)/2,pts=[[cx,y0],[cx,y0+10],[cx-10,y0+19],[cx+10,y0+31],[cx-10,y0+43],[cx+10,y0+55],[cx,y0+64],[cx,y1]];
 return`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-tip="${esc(label+(value?'：'+value:''))}"/>`+xsnTxt(cx+24,mid-7,label,'tm','start')+(value?xsnTxt(cx+24,mid+13,value,'ts','start'):'');
}
function xsnPhotoIcon(x,y,light){
 let s=`<rect x="${x-75}" y="${y-44}" width="150" height="88" rx="14" fill="#fde68a" stroke="${ORANGE}" stroke-width="2" opacity="${(.42+.32*light).toFixed(2)}"/>`;
 for(const side of [-1,1]){
  const x0=x+side*55;
  s+=xsnLine(x0,y-30,x0,y+30,GRAY,3.5);
  for(let k=-2;k<=2;k++)s+=xsnLine(x0,y+k*12,x0-side*30,y+k*12,GRAY,2.6);
 }
 for(let k=0;k<5;k++){const xx=x-74+k*37,op=.16+.72*light;s+=`<line x1="${xx}" y1="${y-87}" x2="${xx+12}" y2="${y-51}" stroke="${YELLOW}" stroke-width="3" opacity="${op.toFixed(2)}" stroke-linecap="round"/>`+xsnHead(xx+12,y-51,.95,YELLOW,5)}
 s+=xsnTxt(x,y+65,'光敏电阻 RG','th')+xsnTxt(x,y+87,'光照越强 → 电阻越小','ts');
 return s;
}
function xsnPhotoGraph(cx,cy,w,h,showData=true){
 const x0=cx-w/2,yb=cy+h/2,yt=cy-h/2,xx=lx=>x0+w*(lx-.2),yy=r=>yb-h*r/82;
 let s=`<rect x="${x0}" y="${yt-30}" width="${w}" height="${h+62}" rx="10" fill="var(--surface1)" opacity=".4"/>`;
 s+=xsnLine(x0,yb,x0+w+10,yb,GRAY,1.4)+xsnHead(x0+w+10,yb,0,GRAY,6)+xsnLine(x0,yb,x0,yt-10,GRAY,1.4)+xsnHead(x0,yt-10,-Math.PI/2,GRAY,6);
 for(const v of [20,40,60,80]){s+=xsnLine(x0,yy(v),x0+w,yy(v),GRAY,.6,true)+xsnTxt(x0-7,yy(v),String(v),'tiny','end')}
 for(const p of ptsPhoto)s+=xsnTxt(xx(p[0]),yb+18,p[0].toFixed(1),'tiny');
 let pts=[];for(let i=0;i<=100;i++){const lx=.2+i/100;pts.push([xx(lx),yy(xsnPhotoR(lx))])}
 s+=`<path d="M${pts.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round" data-tip="教材数据点之间直线插值；方向是光照增强、电阻减小。"/>`;
 ptsPhoto.forEach(p=>{s+=`<circle cx="${xx(p[0])}" cy="${yy(p[1])}" r="3.5" fill="${ORANGE}"/>`});
 const rg=xsnPhotoR(st.light),mx=xx(st.light),my=yy(rg);
 s+=`<circle cx="${mx}" cy="${my}" r="7" fill="${RED}" stroke="var(--surface)" stroke-width="2" data-tip="当前点：${st.light.toFixed(2)} lx，${rg.toFixed(1)} kΩ"/>`+xsnLine(mx,my,mx,yb,RED,1.2,true);
 s+=xsnTxt(x0-7,yt-8,'R/kΩ','tiny','end')+xsnTxt(cx,yb+40,'照度/lx','ts');
 if(showData)s+=xsnTxt(cx,yt-14,'光照越强，电阻越小','th');
 return s;
}
function xsnTempGraph(){
 const cx=340,cy=220,w=500,h=250,x0=cx-w/2,yb=cy+h/2,yt=cy-h/2;
 const x1=x0+w,xx=t=>x0+w*t/100,ym=v=>yb-h*clamp((Math.log10(v)+1.4)/2,0,1);
 let s=`<rect x="${x0}" y="${yt-28}" width="${w}" height="${h+62}" rx="10" fill="var(--surface1)" opacity=".4"/>`;
 s+=xsnLine(x0,yb,x0+w+10,yb,GRAY,1.4)+xsnHead(x0+w+10,yb,0,GRAY,6)+xsnLine(x0,yb,x0,yt-10,GRAY,1.4)+xsnHead(x0,yt-10,-Math.PI/2,GRAY,6);
 for(const v of [.1,1]){s+=xsnLine(x0,ym(v),x0+w,ym(v),GRAY,.7,true)+xsnTxt(x0-8,ym(v),v+'×','tiny','end')}
 const path=get=>{let pts=[];for(let i=0;i<=100;i++)pts.push([xx(i),ym(get(i))]);return'M'+pts.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join(' L')};
 s+=`<path d="${path(xsnMetal)}" fill="none" stroke="${BLUE}" stroke-width="3.5" data-tip="金属热电阻：温度升高，电阻近似线性增大。"/><path d="${path(xsnNtc)}" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round" data-tip="负温度系数热敏电阻：温度升高，电阻明显非线性减小。"/>`;
 const t=st.temp;
 s+=`<circle cx="${xx(t)}" cy="${ym(xsnMetal(t))}" r="6.5" fill="${BLUE}" stroke="var(--surface)" stroke-width="2"/><circle cx="${xx(t)}" cy="${ym(xsnNtc(t))}" r="7" fill="${RED}" stroke="var(--surface)" stroke-width="2"/>`;
 s+=xsnLine(xx(t),yb,xx(t),yt,GRAY,1,true);
 for(const tt of [0,25,50,75,100])s+=xsnTxt(xx(tt),yb+19,String(tt),'tiny');
 s+=xsnTxt(cx,yb+42,'温度/℃','ts')+xsnTxt(x0-8,yt-8,'R/R₂₅','tiny','end');
 s+=xsnLine(x1-196,yt+18,x1-172,yt+18,BLUE,3)+xsnTxt(x1-164,yt+18,'金属热电阻：升温增大','tm','start');
 s+=xsnLine(x1-196,yt+42,x1-172,yt+42,RED,4)+xsnTxt(x1-164,yt+42,'负温度系数热敏电阻','tm','start');
 s+=xsnTxt((x0+x1)/2,yb-12,'25℃相交只因各自归一化，不代表实际阻值相同','tiny');
 return s;
}
function xsnCircuit(xl=325,xr=652,top=72,bot=355){
 const on=xsnOn(),rg=xsnPhotoR(st.light),u=xsnU();
 const bx=xl+(xr-xl)*.211,tx=xl+(xr-xl)*.667,xb=xl+(xr-xl)*.523;
 const Y=f=>top+(bot-top)*f;
 const y92=Y(.071),y140=Y(.240),ly=Y(.332),y172=Y(.353),ny=Y(.445),y211=Y(.491),y228=Y(.551),y238=Y(.587),y255=Y(.646),y272=Y(.706),y326=Y(.897),y224=y255-31,y231=y255-24,y242=y255-13,y250=y255-5,y258=y255+3,y277=y255+22;
 let s='';
 s+=xsnLine(xl,top,xr,top,'var(--wire)',4)+xsnLine(xl,bot,xr,bot,'var(--wire)',4)+xsnTxt(xl-8,top,'+3 V','th','end')+xsnTxt(xl-8,bot,'0 V','th','end');
 s+=xsnLine(bx,top,bx,y92,'var(--wire)',4)+xsnRes(bx,y92,y172,'R1',GRAY,st.r1+' kΩ')+xsnLine(bx,y172,bx,ny,'var(--wire)',4)+xsnRes(bx,ny,y326,'RG',ORANGE,rg.toFixed(1)+' kΩ')+xsnLine(bx,y326,bx,bot,'var(--wire)',4);
 s+=`<circle cx="${bx}" cy="${ny}" r="5" fill="${RED}"/>`+xsnLine(bx,ny,xb,y228,'var(--wire)',3)+xsnTxt(bx-9,ny-15,'控制电压 U','tiny','end');
 s+=xsnLine(tx,top,tx,y92,'var(--wire)',4)+xsnRes(tx,y92,y140,'R2',GRAY,'限流');
 s+=`<line data-sngeom="led-upper-lead" x1="${tx}" y1="${y140}" x2="${tx}" y2="${ly-8}" stroke="var(--wire)" stroke-width="4" stroke-linecap="round"/>`+`<path data-sngeom="led-symbol" d="M${tx-12} ${ly-8} L${tx+12} ${ly-8} L${tx} ${ly+17} Z" fill="${on?RED:'var(--surface1)'}" stroke="${RED}" stroke-width="2" data-tip="发光二极管模仿路灯"/>`+xsnLine(tx-14,ly+19,tx+14,ly+19,RED,2)+xsnLine(tx,ly+19,tx,y211,'var(--wire)',4);
 if(on)for(let k=0;k<8;k++){const a=2*Math.PI*k/8;s+=`<line x1="${tx+Math.cos(a)*24}" y1="${ly+Math.sin(a)*24}" x2="${tx+Math.cos(a)*34}" y2="${ly+Math.sin(a)*34}" stroke="${YELLOW}" stroke-width="2.4" stroke-linecap="round"/>`}
 s+=`<circle cx="${tx}" cy="${y255}" r="44" fill="var(--surface1)" stroke="${PUR}" stroke-width="2"/>`;
 s+=xsnLine(tx,y211,tx,y238,'var(--wire)',3)+xsnLine(tx,y272,tx,bot,'var(--wire)',3)+xsnLine(xb,y228,tx-17,y242,'var(--wire)',3);
 s+=`<line x1="${tx-17}" y1="${y242}" x2="${tx}" y2="${y258}" stroke="${PUR}" stroke-width="3"/><line x1="${tx-17}" y1="${y242}" x2="${tx}" y2="${y224}" stroke="${PUR}" stroke-width="3"/>`+xsnHead(tx+2,y272,Math.PI/2,PUR,6);
 s+=xsnTxt(tx+24,y231,'c','tiny','start')+xsnTxt(tx+24,y277,'e','tiny','start')+xsnTxt(tx-49,y250,'b','tiny','end')+xsnTxt(tx,bot-42,on?'电子开关接通':'电子开关断开','tm');
 s+=xsnTxt(tx+46,ly,'LED','tm','start')+xsnTxt(tx+46,ly+22,on?'亮':'灭','th','start');
 s+=xsnTxt((xl+xr)/2,bot+42,on?'U ≥ 2 V：照明系统启动':'U < 2 V：照明系统未启动','th');
 return s;
}
function renderPhoto(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const rg=xsnPhotoR(st.light);
 let s=xsnTxt(340,25,'光敏电阻：光照强弱 → 电阻','th');
 s+=xsnPhotoIcon(155,190,st.light/1.2);
 s+=xsnPhotoGraph(465,205,330,230);
 s+=xsnTxt(155,326,'当前照度 '+st.light.toFixed(2)+' lx','tm')+xsnTxt(155,350,'RG = '+rg.toFixed(1)+' kΩ','th');
 scene.innerHTML=s;
 readout.innerHTML=xsnMetric('照度',st.light.toFixed(2)+' lx','教材表格范围：0.20～1.20 lx。')+xsnMetric('光敏电阻 RG',rg.toFixed(1)+' kΩ','照度增强时，载流子增多，导电性变好。')+xsnMetric('变化方向','光照越强，电阻越小','方向是本知识点的底线。')+xsnMetric('教材数据核对','0.2 lx→75 kΩ；1.0 lx→20 kΩ','相邻数据点之间为本实验台插值。');
 panel.innerHTML='<h3>怎样读这条曲线？</h3>横轴向右表示照度增大，曲线向右下方走，表示电阻减小。它不是温度曲线，也不是“光越强电阻越大”。教材解释是：硫化镉等半导体受到更强光照时载流子增多，导电性能变好。流水线上的光电计数正是利用遮挡前后阻值和信号电压的变化。';
}
function renderTemp(){
 $('xsvg').setAttribute('viewBox','0 0 680 430');
 const n=xsnNtc(st.temp),m=xsnMetal(st.temp);
 let s=xsnTxt(340,25,'温度特性对比：方向相反，线型也不同','th');
 s+=xsnTempGraph();
 scene.innerHTML=s;
 readout.innerHTML=xsnMetric('温度',st.temp+' ℃','相对阻值以各自 25 ℃ 阻值为 1。')+xsnMetric('金属热电阻',xsnSig(m)+' × R₂₅','定性趋势：随温度升高近似线性增大。')+xsnMetric('负温度系数热敏电阻',xsnSig(n)+' × R₂₅','定性趋势：随温度升高明显非线性减小。')+xsnMetric('教材对比','热敏灵敏；金属稳定、范围大','教材还指出金属热电阻灵敏度较差。');
 panel.innerHTML='<h3>为什么要同时看两条曲线？</h3>两者都把温度转换成电阻，但不能互换着背。金属热电阻随温度升高而增大，近似线性；这里使用负温度系数热敏电阻，随温度升高而减小，变化非常明显且非线性。两条曲线在 25 ℃ 相交只是因为都以各自 25 ℃ 阻值为 1，不表示两种元件实际阻值相同。纵轴使用相对阻值和形象教学模型，只用于比较方向与线型，不作为某种具体产品的数据手册。';
}
function renderLight(){
 const rg=xsnPhotoR(st.light),u=xsnU(),need=2*st.r1,on=xsnOn();
 const narrow=window.innerWidth<560;
 $('xsvg').setAttribute('viewBox',narrow?'0 0 680 700':'0 0 680 430');
 let s=xsnTxt(340,25,'光控灯：照度 → RG → 分压 → 控制灯','th');
 const gc=narrow?{x:340,y:165,w:520,h:200}:{x:170,y:205,w:245,h:205};
 s+=xsnPhotoGraph(gc.x,gc.y,gc.w,gc.h,false);
 const x0=gc.x-gc.w/2,yb=gc.y+gc.h/2;
 if(need<=82){
  const yy=yb-gc.h*need/82;
  s+=xsnLine(x0,yy,x0+gc.w,yy,RED,1.5,true)+xsnTxt(gc.x,gc.y-gc.h/2-14,'启动所需 RG = '+need+' kΩ','tiny');
 }
 s+=narrow?xsnCircuit(90,640,350,640):xsnCircuit();
 scene.innerHTML=s;
 readout.innerHTML=xsnMetric('照度',st.light.toFixed(2)+' lx','照度越低，光敏电阻越大。')+xsnMetric('RG',rg.toFixed(1)+' kΩ','来自教材数据插值。')+xsnMetric('R1',st.r1+' kΩ','可调电阻用来设定启动亮度。')+xsnMetric('控制电压 U',u.toFixed(2)+' V','U = 3V × RG/(R1+RG)。')+xsnMetric('启动条件','U ≥ 2.00 V','教材复习题的理想控制模型。')+xsnMetric('灯的状态',on?'亮':'灭',on?'控制端达到启动电压。':'控制端还没达到启动电压。');
 panel.innerHTML='<h3>为什么 R1 越大，需要天越暗？</h3>RG 接在分压下端时，U = 3V × RG/(R1+RG)。启动条件 U = 2V 可化为 RG = 2R1。R1 = 10 kΩ 时需要 RG = 20 kΩ，对应教材表中的 1.0 lx；R1 = 20 kΩ 时需要 RG = 40 kΩ，对应 0.4 lx；R1 = 40 kΩ 时需要 RG = 80 kΩ，已比表中 0.2 lx 的 75 kΩ还大，所以本数据范围内不会启动。真实三极管不是理想阶跃开关，这里突出分压和自动控制原理。';
}
function sync(){
 $('snOLight').textContent=st.light.toFixed(2)+' lx';
 $('snOTemp').textContent=st.temp+' ℃';
 $('snOR1').textContent=st.r1+' kΩ';
 $('snLightBox').classList.toggle('hidden',st.mode==='temp');
 $('snTempBox').classList.toggle('hidden',st.mode!=='temp');
 $('snR1Box').classList.toggle('hidden',st.mode!=='light');
 document.querySelectorAll('[data-snmode]').forEach(q=>q.classList.toggle('on',q.dataset.snmode===st.mode));
 if(st.mode==='photo')renderPhoto();else if(st.mode==='temp')renderTemp();else renderLight();
}
document.querySelectorAll('[data-snmode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.snmode;sync()});
$('snLight').addEventListener('input',()=>{st.light=+$('snLight').value;sync()});
$('snTemp').addEventListener('input',()=>{st.temp=+$('snTemp').value;sync()});
$('snR1').addEventListener('input',()=>{st.r1=+$('snR1').value;sync()});
window.addEventListener('resize',()=>{if(st.mode==='light')renderLight()});
window.sensorsData=function(){
 const rg=xsnPhotoR(st.light),u=xsnU();
 return{mode:st.mode,light:st.light,temp:st.temp,r1:st.r1,photoR:rg,controlVoltage:u,lampOn:xsnOn(),photoDirection:xsnPhotoR(.2)>xsnPhotoR(1.2),ntcDirection:xsnNtc(0)>xsnNtc(100),metalDirection:xsnMetal(100)>xsnMetal(0),table:[[.2,75],[.4,40],[.6,28],[.8,23],[1,20],[1.2,18]],controlModel:{supply:3,threshold:2,formula:'U=3*RG/(R1+RG)'}};
};
sync();
}
