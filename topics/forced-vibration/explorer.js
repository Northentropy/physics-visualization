/* 受迫振动与共振实验台：稳定受迫振动 + 共振曲线扫频。 */
let fvT=0,fvPhase=0,fvPlaying=true,fvLastTs=null,fvSweep=false,fvSweepT=0,fvData=[],fvMax=null;
const FVG='#64748b',FVB='#0284c7',FVA='#d97706',FVO='#ea580c',FVGR='#059669',FVP='#7c3aed',FVC='#0891b2',FVR='#dc2626';
const FVF0=1,FVFMIN=.25,FVFMAX=1.8;
const fvZeta=()=>+$('inZeta').value/100;
const fvQ=z=>1/(2*z);
/* 恒力幅简谐驱动力下黏性阻尼振子的稳态位移振幅：
   A(r)∝1/sqrt((1-r²)²+(r/Q)²)，r=f/f₀。 */
const fvCurveAmp=(f,z)=>{const q=fvQ(z),r=Math.max(.01,f/FVF0);return 1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(r/q,2))};
const fvPeakR=z=>{const q=fvQ(z);return Math.sqrt(Math.max(0,1-1/(2*q*q)))};
const fvPeakFreq=z=>FVF0*fvPeakR(z);
const FVNORM=fvCurveAmp(FVF0*fvPeakR(.03),.03);
const fvRel=(f,z)=>fvCurveAmp(f,z)/FVNORM;
const fvPhaseLag=(f,z)=>Math.atan2(2*z*(f/FVF0),1-Math.pow(f/FVF0,2));
function fvMetric(k,v,tip){return `<div class="metric" data-tip="${esc(tip)}"><div class="k">${k}</div><div class="v">${v}</div></div>`}
function fvSpringV(x,y1,y2,tip){const pts=[[x,y1],[x,y1+10]],len=Math.max(18,y2-y1-20);for(let i=0;i<=56;i++){const q=i/56;pts.push([x+Math.sin(q*12*Math.PI)*10,y1+10+len*q])}pts.push([x,y2-10],[x,y2]);return `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${FVG}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-tip="${esc(tip)}"/>`}
function fvCircleRing(cx,cy,r,stroke,width,tip){const p=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)].join(','))}return `<polyline points="${p.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" data-tip="${esc(tip)}"/>`}
function fvGraphPoint(f,a){const gx=345,gy=356,gw=290,gh=238;return[gx+gw*(f-FVFMIN)/(FVFMAX-FVFMIN),gy-gh*a]}
function fvCurvePoints(z){const pts=[];for(let i=0;i<=120;i++){const f=FVFMIN+(FVFMAX-FVFMIN)*i/120;pts.push(fvGraphPoint(f,fvRel(f,z)))}return pts}
function fvPath(pts){return pts.map(p=>p.join(',')).join(' ')}
function fvDrawGraph(z,f){
 const gx=345,gy=356,gw=290,gh=238;let s='';
 s+=xText(490,30,'共振曲线：稳定振幅随 f驱 变化','th','middle','横轴为驱动力频率，纵轴为相对振幅。');
 s+=`<line x1="${gx}" y1="${gy}" x2="${gx+gw}" y2="${gy}" stroke="${FVG}" stroke-width="2" data-tip="横轴：驱动力频率 f，单位 Hz。"/><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy-gh}" stroke="${FVG}" stroke-width="2" data-tip="纵轴：相对振幅。"/>`;
 s+=xText(gx+gw+2,gy+22,'f/Hz','ts','start','横轴刻度单位是 Hz。');
 s+=xText(gx-18,gy-gh+4,'A','ts','middle','纵轴表示相对振幅。');
 [.5,1,1.5].forEach(v=>{const x=gx+gw*(v-FVFMIN)/(FVFMAX-FVFMIN);s+=`<line x1="${x}" y1="${gy-4}" x2="${x}" y2="${gy+4}" stroke="${FVG}" stroke-width="1.6"/>`+xText(x,gy+22,xf(v),'tiny','middle',`f=${xf(v)} Hz 刻度。`)});
 const x0=gx+gw*(FVF0-FVFMIN)/(FVFMAX-FVFMIN);
 s+=`<line x1="${x0}" y1="${gy}" x2="${x0}" y2="${gy-gh}" stroke="${FVGR}" stroke-width="2" stroke-dasharray="7 6" data-tip="绿色虚线：固有频率 f₀=1 Hz。"/>`;
 s+=xText(x0+9,gy-gh+18,'f₀=1 Hz','tm','start','振子的固有频率固定为 1 Hz。');
 /* 阻尼 8% 的浅灰参考曲线，便于比较滑块造成的变化 */
 const rp=fvCurvePoints(.08).map(p=>p.join(',')).join(' ');
 s+=`<polyline points="${rp}" fill="none" stroke="${FVG}" stroke-width="2" stroke-dasharray="5 6" opacity=".45" data-tip="灰色虚线：阻尼 8% 的参考共振曲线。"/>`;
 const cp=fvCurvePoints(z).map(p=>p.join(',')).join(' ');
 s+=`<polyline points="${cp}" fill="none" stroke="${FVB}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" data-tip="蓝色实线：当前阻尼下的共振曲线。阻尼越小峰越高越尖，越大峰越低越宽。"/>`;
 fvData.forEach(d=>{const p=fvGraphPoint(d.f,d.a);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="${FVC}" data-tip="扫频记录点：f=${xf(d.f)} Hz，相对振幅=${xf(d.a)}。"/>`});
 if(fvMax){const p=fvGraphPoint(fvMax.f,fvMax.a);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="none" stroke="${FVO}" stroke-width="3" data-tip="本次扫频最大值：f=${xf(fvMax.f)} Hz，相对振幅=${xf(fvMax.a)}。"/>`}
 const cur=fvGraphPoint(f,fvRel(f,z));
 s+=`<circle cx="${cur[0]}" cy="${cur[1]}" r="7" fill="${FVGR}" stroke="var(--surface)" stroke-width="2" data-tip="绿色点：当前驱动力频率下的稳定振幅。"/>`;
 s+=xText(gx+5,gy+45,'灰虚线：阻尼 8% 参考','tiny','start','用于比较阻尼滑块改变后的峰形。');
 return s;
}
function fvDrawOsc(z,f){
 const x=160,eqY=276,rel=fvRel(f,z),visAmp=60*rel,lag=fvPhaseLag(f,z);
 const drive=10*Math.sin(fvPhase),resp=visAmp*Math.sin(fvPhase-lag);
 const wheelY=70,topY=126+drive,ballY=eqY+resp,r=16;
 const px=x+25*Math.cos(fvPhase),py=wheelY+25*Math.sin(fvPhase);
 let s='';
 s+=xText(160,30,'受迫振子（稳态）','th','middle','振子固有频率固定为 1 Hz；画面显示达到稳定后的受迫振动。');
 s+=fvCircleRing(x,wheelY,38,FVG,3,'电动机带动的转轮。角速度对应驱动力频率。');
 s+=`<line x1="${x}" y1="${wheelY}" x2="${px}" y2="${py}" stroke="${FVO}" stroke-width="4" stroke-linecap="round" data-tip="橙色半径随转轮转动。"/><circle cx="${px}" cy="${py}" r="5" fill="${FVO}" data-tip="小圆柱把转动转换为周期性驱动。"/>`;
 s+=`<line x1="${px}" y1="${py}" x2="${x}" y2="${topY}" stroke="${FVO}" stroke-width="2.5" stroke-linecap="round" data-tip="传动杆示意：把转轮的周期性运动传给弹簧上端。"/>`;
 s+=`<line x1="${x-43}" y1="${topY}" x2="${x+43}" y2="${topY}" stroke="${FVG}" stroke-width="4" stroke-linecap="round" data-tip="弹簧上端的驱动点，按驱动力频率上下运动。"/>`;
 s+=`<line x1="${x}" y1="${topY}" x2="${x}" y2="${topY+18}" stroke="${FVO}" stroke-width="4" data-tip="驱动端。"/>`;
 s+=fvSpringV(x,topY+18,ballY-r,'弹簧两端始终连接驱动端和小球。');
 s+=`<circle cx="${x}" cy="${ballY}" r="${r}" fill="${FVA}" stroke="var(--surface)" stroke-width="1.5" data-tip="振子小球。稳定后按驱动力频率振动，振幅由共振曲线决定。"/>`;
 s+=`<line x1="${x-67}" y1="${eqY}" x2="${x+67}" y2="${eqY}" stroke="${FVB}" stroke-width="1.7" stroke-dasharray="7 6" data-tip="蓝色虚线：平衡位置。"/>`;
 s+=xText(x+75,eqY,'O','tiny','start','平衡位置。');
 s+=`<line x1="${x-visAmp}" y1="382" x2="${x+visAmp}" y2="382" stroke="${FVGR}" stroke-width="5" stroke-linecap="round" data-tip="绿色线段表示当前稳定振幅范围：长度随相对振幅变化。"/>`;
 s+=xText(x,404,`稳定振幅范围：${xf(rel)}（相对）`,'ts','middle','相对振幅以最小阻尼共振峰为 1；不是以厘米为单位的实际位移。');
 s+=xText(268,70,`f驱=${xf(f)} Hz`,'tm','middle','驱动端频率。振子稳定后的频率与它相同。');
 return s;
}
function fvRender(){
 if(!$('xscene'))return;
 const f=+$('inFreq').value,z=fvZeta();
 $('ofreq').textContent=fmt(f,'Hz');
 $('ozeta').textContent=xf(z*100)+'%';
 const rel=fvRel(f,z),diff=Math.abs(f-FVF0);
 $('xscene').innerHTML=fvDrawOsc(z,f)+fvDrawGraph(z,f);
 let relation,rtip;
 if(diff<.015){relation='等于 f₀ · 共振';rtip='驱动力频率等于固有频率，稳定振幅达到最大。'}
 else if(diff<.18){relation='接近 f₀';rtip='驱动力频率接近固有频率，振幅较大。'}
 else{relation='远离 f₀';rtip='驱动力频率与固有频率相差较多，振幅较小。'}
 $('readout').innerHTML=[
  fvMetric('固有频率 f₀',fmt(FVF0,'Hz'),'由振动系统自身性质决定；本实验台固定为 1 Hz。'),
  fvMetric('稳定振动频率',fmt(f,'Hz'),'受迫振动达到稳定后，频率等于驱动力频率，与固有频率无关。'),
  fvMetric('频率关系',relation,rtip),
  fvMetric('相对振幅',xf(rel),'以最小阻尼 3% 时的共振峰为 1。小数值保留三位有效数字，不四舍五入成 0。'),
  fvMetric('阻尼比 ζ',xf(z*100)+'%','理想黏性阻尼模型中的阻尼比。阻尼越小，共振峰越高越尖；阻尼越大，峰越低越宽。'),
  fvMetric('扫频最大值',fvMax?`${xf(fvMax.f)} Hz · A=${xf(fvMax.a)}`:'尚未扫频',fvMax?'本次扫频记录中相对振幅最大的点；在 3%–12% 轻阻尼范围内应接近固有频率 1 Hz。':'点“扫频”后自动记录。')
 ].join('');
}
function fvSetFreq(f){$('inFreq').value=f;$('inFreq').dispatchEvent(new Event('input',{bubbles:true}))}
function fvStopSweep(){fvSweep=false;if($('xsweep')){$('xsweep').textContent='▶ 扫频';$('xsweep').classList.remove('on')}}
function fvReset(){fvT=0;fvPhase=0;fvData=[];fvMax=null;fvStopSweep();fvRender()}
function initExplorer(){
 if(!$('inFreq'))return;
 $('inFreq').addEventListener('input',()=>{if(fvSweep)fvStopSweep();fvRender()});
 $('inZeta').addEventListener('input',()=>{fvData=[];fvMax=null;fvRender()});
 document.querySelectorAll('[data-fvf]').forEach(btn=>btn.onclick=()=>{fvStopSweep();fvSetFreq(+btn.dataset.fvf)});
 $('xplay').onclick=()=>{fvPlaying=!fvPlaying;$('xplay').textContent=fvPlaying?'❚❚ 暂停':'▶ 继续';$('xplay').classList.toggle('on',fvPlaying)};
 $('xreset').onclick=fvReset;
 $('xsweep').onclick=()=>{
  if(fvSweep){fvStopSweep();return}
  fvSetFreq(FVFMIN);fvSweep=true;fvSweepT=0;fvData=[];fvMax=null;
  $('xsweep').textContent='扫频中…再点停止';$('xsweep').classList.add('on');
 };
 fvRender();
 const loop=ts=>{
  if(fvLastTs==null)fvLastTs=ts;
  const dt=Math.min(.05,(ts-fvLastTs)/1000);fvLastTs=ts;
  if(fvPlaying&&!document.hidden){
   const f=+$('inFreq').value;
   fvT+=dt;fvPhase=(fvPhase+2*Math.PI*f*dt)%(Math.PI*2*10000);
   if(fvSweep){
    fvSweepT+=dt;
    const nf=FVFMIN+(FVFMAX-FVFMIN)*Math.min(1,fvSweepT/12);
    $('inFreq').value=nf;
    const z=fvZeta(),a=fvRel(nf,z);
    if(!fvData.length||nf-fvData[fvData.length-1].f>.015)fvData.push({f:nf,a});
    if(fvSweepT>=12){
     fvSweep=false;$('xsweep').textContent='↺ 重新扫频';$('xsweep').classList.remove('on');
     fvMax=fvData.reduce((m,d)=>!m||d.a>m.a?d:m,null);
    }
   }
  }
  fvRender();
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);
}
