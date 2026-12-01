/* 普朗克黑体辐射实验台：温度滑块驱动辐射曲线、峰值波长、总辐射功率与经典理论对比。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout');
 if(!scene||!readout)return;
 const ORANGE='#f97316',GREEN='#059669',PURPLE='#7c3aed',CYAN='#0891b2',GRAY='#64748b',RED='#dc2626';
 const WIEN=2.898e-3,C2=0.01438776877;
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
 const val=id=>+($(id)?.value||0);
 function txt(x,y,s,c='ts',a='middle',tip=''){return`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`}
 function metric(k,v){return`<div class="metric"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`}
 function head(x,y,ang,color,size=7){
  const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;
  return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`;
 }
 function line(x1,y1,x2,y2,color,width=2,dash=false,op=1,tip=''){
  return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`;
 }
 function planckPeakNorm(lam,T){
  const xm=4.9651142317,x=C2/(lam*T);
  return Math.pow(x/xm,5)*(Math.exp(xm)-1)/(Math.exp(x)-1);
 }
 function rayleighScaled(lam,T){
  const xm=4.9651142317,x=C2/(lam*T);
  return Math.pow(x,4)*(Math.exp(xm)-1)/Math.pow(xm,5);
 }
 function wienScaled(lam,T){
  const x=C2/(lam*T);
  return Math.pow(x/5,5)*Math.exp(5-x);
 }
 function heatColor(T){
  const stops=[[1200,'#8f1d12'],[2200,'#d53c16'],[3200,'#f97316'],[4500,'#f6bd45'],[6000,'#f4f7ff']];
  if(T<=stops[0][0])return stops[0][1];
  for(let i=0;i<stops.length-1;i++){
   if(T<=stops[i+1][0]){
    const f=(T-stops[i][0])/(stops[i+1][0]-stops[i][0]);
    const pa=[1,3,5].map(k=>parseInt(stops[i][1].slice(k,k+2),16)),pb=[1,3,5].map(k=>parseInt(stops[i+1][1].slice(k,k+2),16));
    return'#'+pa.map((v,k)=>Math.round(v+(pb[k]-v)*f).toString(16).padStart(2,'0')).join('');
   }
  }
  return stops[stops.length-1][1];
 }
 function bandOf(lamUm){
  if(lamUm<.38)return'峰值在紫外附近';
  if(lamUm<=.78)return'峰值在可见光范围';
  return'峰值在红外范围';
 }
 function draw(){
  const T=Math.round(val('bbT')),showRJ=$('bbRJ')?.checked,showWien=$('bbWien')?.checked;
  const x=86,y=336,w=470,h=230,xmin=.3,xmax=3.1;
  const X=lam=>x+(lam-xmin)/(xmax-xmin)*w,Y=v=>y-v*(h-20);
  let s=txt(340,24,'黑体辐射曲线：温度改变峰的位置与总功率；紫色/绿色为两条经典理论曲线','th','middle','曲线按普朗克公式计算；纵轴为相对强度，峰值归一为 1。');
  s+=line(x,y,x,y-h,GRAY,1.4)+line(x,y,x+w,y,GRAY,1.4)+head(x,y-h,-Math.PI/2,GRAY,7)+head(x+w,y,0,GRAY,7);
  s+=txt(x+w/2,y+36,'波长 λ / μm（向右为长波）','ts');
  s+=`<text class="ts" x="0" y="0" transform="translate(${x-40} ${y-h/2}) rotate(-90)" text-anchor="middle" dominant-baseline="central" data-tip="${esc('纵轴是相对强度，当前曲线峰值归一为 1。')}">相对强度（峰值归一）</text>`;
  for(const z of [.25,.5,.75,1])s+=line(x,Y(z),x+w,Y(z),GRAY,.7,true,.35);
  for(const lam of [.5,1,1.5,2,2.5,3]){
   const xx=X(lam);s+=line(xx,y,xx,y+5,GRAY,1)+txt(xx,y+17,String(lam),'tiny');
  }
  const pathFor=fn=>{
   const pts=[];
   for(let i=0;i<=200;i++){
    const lum=xmin+(xmax-xmin)*i/200,v=Math.min(1.05,fn(lum*1e-6,T));
    pts.push([X(lum),Y(Math.max(0,v))]);
   }
   return`M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L')}`;
  };
  if(showRJ)s+=`<path d="${pathFor(rayleighScaled)}" fill="none" stroke="${PURPLE}" stroke-width="3" stroke-dasharray="8 6" data-tip="${esc('瑞利—金斯公式：长波端与实验一致，短波端发散、顶到图上沿被截断。归一化只比较形状。')}"/>`;
  if(showWien)s+=`<path d="${pathFor(wienScaled)}" fill="none" stroke="${GREEN}" stroke-width="2.8" stroke-dasharray="2 5" data-tip="${esc('维恩公式：短波端与实验接近，长波端偏离。归一化只比较形状。')}"/>`;
  s+=`<path d="${pathFor(planckPeakNorm)}" fill="none" stroke="${ORANGE}" stroke-width="3.6" stroke-linecap="round" data-tip="${esc('实验与普朗克公式相符的黑体辐射曲线。')}"/>`;
  const lp=WIEN/T*1e6;
  if(lp<=xmax){
   const xx=X(lp);
   s+=line(xx,y,xx,y-h,GREEN,2,true,.95,'绿色竖线标出峰值波长 λmax。');
   s+=txt(clampN(xx+8,x+30,x+w-60),y-h+14,'峰值 λmax','th','start','温度升高时这条线向左（短波）移动。');
  }
  s+=`<rect x="${x+w-178}" y="${y-h+10}" width="172" height="${showRJ||showWien?64:44}" rx="9" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  s+=line(x+w-162,y-h+26,x+w-130,y-h+26,ORANGE,3)+txt(x+w-122,y-h+26,'实验/普朗克','tiny','start');
  if(showRJ)s+=line(x+w-162,y-h+45,x+w-130,y-h+45,PURPLE,3,true)+txt(x+w-122,y-h+45,'瑞利—金斯','tiny','start');
  if(showWien)s+=line(x+w-162,y-h+64,x+w-130,y-h+64,GREEN,2.8,true)+txt(x+w-122,y-h+64,'维恩公式','tiny','start');
  s+=`<circle cx="52" cy="66" r="24" fill="${heatColor(T)}" stroke="var(--border-strong)" data-tip="${esc('黑体颜色只是定性示意。')}"/>`;
  s+=txt(88,66,'黑体颜色示意','ts','start','真实颜色还受亮度、人眼响应等影响。');
  if(showRJ)s+=txt(x+8,y+56,'紫色虚线在短波端冲出顶部 = 紫外灾难','tiny','start','对数信息被线性纵轴压缩，发散表现为顶到图上沿被截断。');
  scene.innerHTML=s;
  const powerRatio=Math.pow(T/1000,4);
  readout.innerHTML=metric('温度 T',T+' K')+metric('峰值波长 λmax=b/T',lp.toFixed(3)+' μm')+metric('峰值所在波段',bandOf(lp))+metric('相对总辐射功率（对 1000 K）',powerRatio>=100?Math.round(powerRatio).toLocaleString('en-US')+' 倍':powerRatio.toFixed(1)+' 倍')+metric('瑞利—金斯短波端',showRJ?'发散，不符合实验':'已关闭')+metric('维恩公式长波端',showWien?'与实验偏离':'已关闭')+metric('温度升高时','峰值向短波移动，总功率增大');
 }
 $('bbOT').textContent=Math.round(val('bbT'))+' K';
 $('bbORJ').textContent=$('bbRJ')?.checked?'显示':'关闭';
 $('bbOWien').textContent=$('bbWien')?.checked?'显示':'关闭';
 draw();
 document.querySelectorAll('.explorer input').forEach(el=>el.addEventListener('input',()=>{$('bbOT').textContent=Math.round(val('bbT'))+' K';$('bbORJ').textContent=$('bbRJ')?.checked?'显示':'关闭';$('bbOWien').textContent=$('bbWien')?.checked?'显示':'关闭';draw()}));
}
