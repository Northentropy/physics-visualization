/* 电磁波谱实验台：交互谱条 + 波段特性卡 + 严格 c=λf 换算。 */
function initExplorer(){
 const scene=$('xscene'),readout=$('readout'),panel=$('spPanel');
 if(!scene||!readout||!panel)return;
 const RED='#dc2626',ORANGE='#f97316',YELLOW='#eab308',GREEN='#059669',CYAN='#0891b2',BLUE='#2563eb',PUR='#7c3aed',VIOLET='#8b5cf6',GRAY='#64748b';
 const C=3e8,LOGC=Math.log10(C);
 const st={mode:'overview',lambda:600e-9};
 const bands={
  radio:{name:'无线电波',color:GRAY,rep:1,range:'λ > 1 mm；f < 300 GHz（教材定义）',position:'波长最长、频率最低的一端',feature:'传播特点随波段不同而不同；遇障碍物会反射，微波衍射不明显、方向性好。',use:'通信、广播、电视、雷达、移动通信、导航、射电天文。',note:'微波仍属于无线电波；“微波”不是热学意义上的热波。'},
  ir:{name:'红外线',color:ORANGE,rep:10e-6,range:'教材定性：比无线电波短、比可见光长；教学近似约 760 nm～1 mm',position:'无线电波与可见光之间',feature:'所有物体都发射红外线；热物体的红外辐射比冷物体强。',use:'夜视、红外摄影、红外遥感、非接触测温；可勘测地热、水源、森林火情、风暴寒潮。',note:'红外线本身不可见；红色弧线或红色画面只是教学示意。'},
  visible:{name:'可见光',color:YELLOW,rep:600e-9,range:'400～760 nm（教材明确数据）',position:'整条电磁波谱中很窄的一段',feature:'能引起人的视觉效应；不同波长范围表现为红、橙、黄、绿、青、蓝、紫。',use:'人眼通过这一波段获得外部世界的大量信息；阳光由各种色光组成。',note:'可见光不是“光的全部”，只是能引起视觉的一段电磁波。'},
  uv:{name:'紫外线',color:VIOLET,rep:100e-9,range:'5～370 nm（教材明确数据）',position:'比紫光波长更短，人眼不可见',feature:'具有较高的能量，足以破坏细胞核中的物质；可使许多物质发出荧光。',use:'灭菌消毒、防伪；适量阳光中的紫外线促进钙的吸收。',note:'过强紫外线会伤害眼睛和皮肤；紫外线灯的紫色可见光不是紫外线本身。'},
  xray:{name:'X射线',color:CYAN,rep:1e-10,range:'比紫外线更短；教材未给固定数值边界',position:'紫外线以外的短波端',feature:'穿透本领很强，对生命物质有较强作用；过量辐射会引起生物体病变。',use:'医学影像、机场安检、工业金属构件内部缺陷检查。',note:'教材说明可用X射线管产生；应用时必须控制剂量和防护。'},
  gamma:{name:'γ射线',color:RED,rep:1e-12,range:'波长最短；教材未给固定数值边界',position:'电磁波谱最短波长、最高频率一端',feature:'具有很高的能量，能破坏生命物质；穿透能力很强。',use:'医学上摧毁病变细胞、治疗某些癌症；工业上探测金属构件内部缺陷。',note:'“治疗作用”不等于安全无害，关键是受控照射病变组织并保护正常组织。'}
 };
 const bandOrder=['radio','ir','visible','uv','xray','gamma'];
 function sup(n){const m={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};return String(n).split('').map(ch=>m[ch]||ch).join('')}
 function sci(v,unit='',digits=3){
  if(!Number.isFinite(v)||v<=0)return'—';
  const e=Math.floor(Math.log10(v)),m=v/Math.pow(10,e);
  return`${xf(+m.toPrecision(digits))}×10${sup(e)}${unit?' '+unit:''}`;
 }
 function lambdaText(l){
  if(l>=1)return`${xf(l)} m`;
  if(l>=1e-2)return`${xf(l*100)} cm`;
  if(l>=1e-3)return`${xf(l*1e3)} mm`;
  if(l>=1e-6)return`${xf(l*1e6)} μm`;
  if(l>=1e-9)return`${xf(l*1e9)} nm`;
  if(l>=1e-12)return`${xf(l*1e12)} pm`;
  return sci(l,'m');
 }
 function freqText(f){
  if(f>=1e15)return sci(f,'Hz');
  if(f>=1e12)return`${xf(f/1e12)} THz`;
  if(f>=1e9)return`${xf(f/1e9)} GHz`;
  if(f>=1e6)return`${xf(f/1e6)} MHz`;
  if(f>=1e3)return`${xf(f/1e3)} kHz`;
  return`${xf(f)} Hz`;
 }
 const txt=(x,y,s,c='ts',a='middle',tip='')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="central"${tip?` data-tip="${esc(tip)}"`:''}>${esc(s)}</text>`;
 const metric=(k,v,tip='')=>`<div class="metric"${tip?` data-tip="${esc(tip)}"`:''}><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`;
 function head(x,y,ang,color,size=7){const ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux;return`<path d="M${x} ${y} L${x-size*ux+size*.62*px} ${y-size*uy+size*.62*py} L${x-size*ux-size*.62*px} ${y-size*uy-size*.62*py} Z" fill="${color}"/>`}
 function line(x1,y1,x2,y2,color,width=1.5,dash=false,tip=''){return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}${tip?` data-tip="${esc(tip)}"`:''}/>`}
 function classify(lam){
  const near=(a,b)=>Math.abs(a-b)/b<1e-9;
  if(near(lam,1e-3))return{name:'无线电波/红外线边界附近',key:'ir',exact:false,boundary:true};
  if(lam>1e-3)return{name:'无线电波',key:'radio',exact:true};
  if(near(lam,760e-9))return{name:'红外线/可见光边界附近',key:'visible',exact:false,boundary:true};
  if(lam>760e-9)return{name:'红外线（教学近似）',key:'ir',exact:false};
  if(near(lam,400e-9))return{name:'可见光/紫外线边界附近',key:'uv',exact:false,boundary:true};
  if(lam>400e-9)return{name:'可见光',key:'visible',exact:true};
  if(lam>=370e-9)return{name:'可见光/紫外线边界附近',key:'uv',exact:false,boundary:true};
  if(lam>=5e-9)return{name:'紫外线',key:'uv',exact:true};
  if(near(lam,1e-11))return{name:'X射线/γ射线边界附近',key:'xray',exact:false,boundary:true};
  if(lam>1e-11)return{name:'X射线（教学近似）',key:'xray',exact:false};
  return{name:'γ射线（教学近似）',key:'gamma',exact:false};
 }
 function values(){return{lambda:st.lambda,freq:C/st.lambda,log:Math.log10(st.lambda)}}
 function syncInputs(kind='lambda'){
  const v=values();
  $('spLogLam').value=Math.max(-13,Math.min(4,v.log)).toFixed(2);
  $('spOLog').textContent=v.log.toFixed(2);
  $('spOLam').textContent=lambdaText(v.lambda);
  $('spOFreq').textContent=freqText(v.freq);
  if(kind==='lambda'){
   const unit=+$('spFreqUnit').value;
   $('spFreqVal').value=(+((v.freq/unit).toPrecision(6)));
  }else if(kind==='freq'){
   const unit=+$('spLamUnit').value;
   $('spLamVal').value=(+((v.lambda/unit).toPrecision(6)));
  }else{
   let lu=1;
   if(v.lambda>=1)lu=1;else if(v.lambda>=.01)lu=.01;else if(v.lambda>=.001)lu=.001;else if(v.lambda>=1e-6)lu=1e-6;else if(v.lambda>=1e-9)lu=1e-9;else lu=1e-12;
   let fu=1;
   if(v.freq>=1e18)fu=1e18;else if(v.freq>=1e15)fu=1e15;else if(v.freq>=1e12)fu=1e12;else if(v.freq>=1e9)fu=1e9;else if(v.freq>=1e6)fu=1e6;else if(v.freq>=1e3)fu=1e3;
   const luText=lu===1e-9?'0.000000001':lu===1e-12?'0.000000000001':String(lu);
   $('spLamUnit').value=luText;$('spFreqUnit').value=String(fu);
   $('spLamVal').value=(+((v.lambda/lu).toPrecision(6)));$('spFreqVal').value=(+((v.freq/fu).toPrecision(6)));
  }
 }
 function drawSpectrum(v){
  const x0=45,x1=635,w=x1-x0,pmax=4,pmin=-13,y=78;
  const xp=p=>x0+(pmax-p)/(pmax-pmin)*w;
  const specs=[
   ['radio',4,-3],['ir',-3,-6.119],['visible',-6.119,-6.398],['uv',-6.432,-8.301],['xray',-8.301,-11],['gamma',-11,-13]
  ];
  let s='';
  const ta=xp(-6.398),tb=xp(-6.432),txx=Math.min(ta,tb),tww=Math.abs(tb-ta);
  s+=`<rect x="${txx}" y="${y}" width="${Math.max(2.5,tww)}" height="42" fill="${VIOLET}" opacity=".12" stroke="${VIOLET}" stroke-width="1.2" stroke-dasharray="2 2" data-tip="${esc('400～370 nm 附近按可见光/紫外线边界过渡处理；教材紫外线从 370 nm 起算，实际波段边界有交叠。')}"/>`;
  specs.forEach((sp,i)=>{
   const bd=bands[sp[0]],xa=xp(sp[1]),xb=xp(sp[2]),xx=Math.min(xa,xb),ww=Math.abs(xb-xa),active=st.mode===sp[0]||st.mode==='overview';
   s+=`<g data-spband="${sp[0]}" data-tip="${esc('点击展开'+bd.name+'特性卡')}"><rect x="${xx}" y="${y}" width="${Math.max(4,ww)}" height="42" rx="4" fill="${bd.color}" opacity="${active?.34:.12}" stroke="${bd.color}" stroke-width="${st.mode===sp[0]?2.6:1.2}"/>`;
   const cx=xx+ww/2;
   if(sp[0]==='visible'){
    const cols=['#dc2626','#f97316','#eab308','#22c55e','#0891b2','#2563eb','#7c3aed'];
    for(let k=0;k<cols.length;k++)s+=`<rect x="${xx+ww*k/cols.length}" y="${y+2}" width="${ww/cols.length+1}" height="38" fill="${cols[k]}" opacity="${active?.95:.25}"/>`;
    s+=line(cx,y+42,cx,y+54,bd.color,1.3)+txt(cx,y+66,'可见光','tiny');
   }else{
    s+=txt(cx,y+21,bd.name,'tiny','middle',bd.name);
   }
   s+='</g>';
  });
  s+=line(x0,y+82,x1,y+82,GRAY,1.4)+`<path d="M${x1} ${y+82} L${x1-8} ${y+78} L${x1-8} ${y+86} Z" fill="${GRAY}"/>`;
  for(let p=pmax;p>=pmin;p--){
   const x=xp(p),major=p%2===0;
   s+=line(x,y+82,x,y+(major?94:89),GRAY,major?1.4:.8);
   if(major)s+=txt(x,y+108,'10'+sup(p),'tiny');
  }
  s+=txt(x0,y+69,'波长/m','tiny','start')+txt(x1,y+69,'向右：λ短 f高','tiny','end');
  const mx=xp(Math.max(pmin,Math.min(pmax,v.log)));
  const cls=classify(v.lambda),mc=(bands[cls.key]||bands.visible).color;
  s+=`<path d="M${mx-8} ${y-26} L${mx+8} ${y-26} L${mx} ${y-11} Z" fill="${mc}" data-tip="${esc('当前换算位置')}"/>`+line(mx,y-11,mx,y+52,mc,2.2,false,'当前波长位置')+line(mx,cls.key==='visible'?y+74:y+52,mx,y+95,mc,2.2,false,'当前波长位置');
  return s;
 }
 function waveMini(v){
  const x0=95,x1=585,w=x1-x0,cy=285,amp=30;
  const normalized=(v.log+13)/17;
  const cycles=1+11*(1-normalized);
  let pts=[];
  for(let i=0;i<=150;i++){
   const q=i/150,x=x0+w*q,y=cy-amp*Math.sin(2*Math.PI*q*cycles);
   pts.push([x,y]);
  }
  const col=(bands[classify(v.lambda).key]||bands.visible).color;
  let s=line(x0,cy,x1,cy,GRAY,1.1,true);
  s+=`<path d="M${pts.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" data-tip="${esc('示意波形：相同传播速度下，波长越短，相同距离内波形越密。')}"/>`;
  s+=txt(x0-16,cy,'λ','th','end')+txt(x1+14,cy,'空间','tiny','start');
  return s;
 }
 function draw(){
  const v=values(),cls=classify(v.lambda),bd=bands[cls.key]||bands.visible;
  let s=txt(340,22,'点击谱段展开特性卡；谱标随输入实时移动','th','middle','横轴采用对数坐标，波段边界为教学近似，实际存在交叠。');
  s+=drawSpectrum(v);
  s+=`<rect x="52" y="206" width="576" height="44" rx="12" fill="var(--surface1)" stroke="${bd.color}" stroke-width="1.7"/>`;
  s+=txt(340,228,`c = λf：${lambdaText(v.lambda)} × ${freqText(v.freq)} = 3.00×10⁸ m/s`,'th','middle','每次换算都严格满足 c=λf；单位已统一为米和赫兹。');
  s+=waveMini(v);
  s+=txt(340,342,'同一速度下：波长越短，波形越密，频率越高','tm');
  s+=`<rect x="82" y="366" width="516" height="15" rx="7" fill="var(--surface1)" stroke="var(--border-strong)"/>`;
  const pos=(4-v.log)/17;
  s+=`<rect x="82" y="366" width="${(516*pos).toFixed(1)}" height="15" rx="7" fill="${ORANGE}" opacity=".28"/>`;
  s+=txt(82,402,'长波低频','tiny','start')+txt(598,402,'短波高频','tiny','end')+txt(340,402,'定性趋势','tiny');
  scene.innerHTML=s;
  readout.innerHTML=metric('波长 λ',lambdaText(v.lambda)+`（${sci(v.lambda,'m')}）`)+metric('频率 f',freqText(v.freq)+`（${sci(v.freq,'Hz')}）`)+metric('谱区定位',cls.name,cls.exact?'教材明确范围。':'教学近似定位；教材本节未给完整数值边界，实际边界有交叠。')+metric('c=λf 核对',sci(v.lambda,'m')+' × '+sci(v.freq,'Hz')+' = 3.00×10⁸ m/s')+metric('当前顺序位置',cls.boundary?'边界过渡区':(bandOrder.indexOf(cls.key)>=0?`${bandOrder.indexOf(cls.key)+1} / 6（按波长从长到短）`:'边界过渡区'))+metric('能量趋势',v.log<-6?'较高频端：总体更强':'较低频端：总体较弱','定性趋势：波长越短、频率越高，短波端单个光子的能量总体更高。');
 }
 function panelHtml(){
  if(st.mode==='overview'){
   return`<h3>总览：六个波段怎样排队？</h3><div class="sp-range">按波长从长到短：无线电波 → 红外线 → 可见光 → 紫外线 → X射线 → γ射线；按频率从低到高则顺序相反。</div><div class="sp-bandgrid"><div class="sp-mini"><b>无线电波</b>通信、广播、雷达、射电天文</div><div class="sp-mini"><b>红外线</b>热效应、夜视、遥感、测温</div><div class="sp-mini"><b>可见光</b>400～760 nm，引起视觉</div><div class="sp-mini"><b>紫外线</b>杀菌、荧光；适量有益，过强有害</div><div class="sp-mini"><b>X射线</b>医学影像、安检、工业探伤</div><div class="sp-mini"><b>γ射线</b>治疗某些癌症、探伤；高能强穿透</div></div>`;
  }
  const b=bands[st.mode];
  let extra='';
  if(st.mode==='radio'){
   extra=`<div class="sp-bandgrid" style="margin-top:9px"><div class="sp-mini"><b>长波</b>30 000～3 000 m；0.01～0.1 MHz；地波；广播、导航</div><div class="sp-mini"><b>中波</b>3 000～200 m；0.1～1.5 MHz；地波和天波；广播、导航</div><div class="sp-mini"><b>中短波</b>200～50 m；1.5～6 MHz；天波；调幅（AM）广播、导航</div><div class="sp-mini"><b>短波</b>50～10 m；6～30 MHz；天波；调幅（AM）广播、导航</div><div class="sp-mini"><b>米波 VHF</b>10～1 m；30～300 MHz；近似直线；调频（FM）广播、电视、导航</div><div class="sp-mini"><b>分米波 UHF</b>1～0.1 m；300～3 000 MHz；直线；电视、雷达、移动通信、导航、射电天文</div><div class="sp-mini"><b>厘米波</b>0.1～0.01 m；3 000～30 000 MHz；直线；电视、雷达、移动通信、导航、射电天文</div><div class="sp-mini"><b>毫米波</b>0.01～0.001 m；30 000～300 000 MHz；直线；电视、雷达、移动通信、导航、射电天文</div></div>`;
  }
  if(st.mode==='visible'){
   extra=`<div class="sp-bandgrid" style="margin-top:9px"><div class="sp-mini"><b>红</b>760～630 nm；3.9～4.8×10¹⁴ Hz</div><div class="sp-mini"><b>橙</b>630～600 nm；4.8～5.0×10¹⁴ Hz</div><div class="sp-mini"><b>黄</b>600～570 nm；5.0～5.3×10¹⁴ Hz</div><div class="sp-mini"><b>绿</b>570～500 nm；5.3～6.0×10¹⁴ Hz</div><div class="sp-mini"><b>青/蓝</b>500～450 / 450～430 nm；6.0～6.7 / 6.7～7.0×10¹⁴ Hz</div><div class="sp-mini"><b>紫</b>430～400 nm；7.0～7.5×10¹⁴ Hz</div></div>`;
  }
  return`<h3>${esc(b.name)}</h3><div class="sp-range">${esc(b.range)}　｜　${esc(b.position)}</div><div class="sp-bandgrid"><div class="sp-mini"><b>关键特性</b>${esc(b.feature)}</div><div class="sp-mini"><b>典型应用</b>${esc(b.use)}</div><div class="sp-mini"><b>易错/安全</b>${esc(b.note)}</div></div>${extra}`;
 }
 function render(){
  draw();
  panel.innerHTML=panelHtml();
  document.querySelectorAll('[data-spmode]').forEach(q=>q.classList.toggle('on',q.dataset.spmode===st.mode));
 }
 function setMode(mode){
  st.mode=mode;
  if(bands[mode])st.lambda=bands[mode].rep;
  syncInputs('auto');
  render();
 }
 document.querySelectorAll('[data-spmode]').forEach(b=>b.onclick=()=>setMode(b.dataset.spmode));
 scene.addEventListener('click',e=>{
  const g=e.target.closest&&e.target.closest('[data-spband]');
  if(g)setMode(g.dataset.spband);
 });
 $('spLogLam').addEventListener('input',()=>{
  st.lambda=Math.pow(10,+$('spLogLam').value);
  syncInputs('auto');render();
 });
 $('spLamVal').addEventListener('input',()=>{
  const x=+$('spLamVal').value,u=+$('spLamUnit').value;
  if(x>0){st.lambda=x*u;syncInputs('lambda');render()}
 });
 $('spLamUnit').addEventListener('change',()=>{
  const v=values(),u=+$('spLamUnit').value;
  $('spLamVal').value=(+((v.lambda/u).toPrecision(6)));
  render();
 });
 $('spFreqVal').addEventListener('input',()=>{
  const x=+$('spFreqVal').value,u=+$('spFreqUnit').value;
  if(x>0){st.lambda=C/(x*u);syncInputs('freq');render()}
 });
 $('spFreqUnit').addEventListener('change',()=>{
  const v=values(),u=+$('spFreqUnit').value;
  $('spFreqVal').value=(+((v.freq/u).toPrecision(6)));
  render();
 });
 window.emSpectrumData=function(){
  const v=values(),cls=classify(v.lambda);
  return{lambda:v.lambda,freq:v.freq,logLambda:v.log,c:C,product:v.lambda*v.freq,mode:st.mode,className:cls.name,classKey:cls.key,exact:cls.exact,boundary:!!cls.boundary,trendPos:(4-v.log)/17,order:['无线电波','红外线','可见光','紫外线','X射线','γ射线'],visibleRangeNm:[400,760],uvRangeNm:[5,370],radioLongerThanM:.001,radioLowerThanHz:300e9,allObjectsEmitIR:true,hotterStrongerIR:true,gammaShortest:true,boundariesOverlap:true,exactCUsed:true};
 };
 syncInputs('auto');
 render();
}
