/* 实验台：竖直弹簧挂钩码，观察理想弹簧在弹性限度内的正比关系。 */
let gePoints=[],geLastK=50;
const GE_G=9.8,GE_XMAX=.20,GE_FMAX=5,GE_LIMIT=.10,GE_L0=54,GE_SCALE=420;

function geArrow(x1,y1,x2,y2,color,width,tipText,dash){
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy);
 if(l<2)return'';
 const ux=dx/l,uy=dy/l,ah=10,aw=6,bx=x2-ux*ah,by=y2-uy*ah,px=-uy,py=ux;
 return `<g data-tip="${esc(tipText)}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash?' stroke-dasharray="6 5"':''}/><polygon points="${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}" fill="${color}"/></g>`;
}
function geSpring(x,y,len,coils,amp,color,width,tipText){
 const lead=8,n=coils*2,inner=Math.max(8,len-lead*2);
 let pts=[[x,y],[x,y+lead]];
 for(let i=1;i<n;i++){const f=i/n,off=(i%2?amp:-amp);pts.push([x+off,y+lead+inner*f])}
 pts.push([x,y+lead+inner],[x,y+len]);
 return `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" data-tip="${esc(tipText)}"/>`;
}
function geValues(){
 const mg=+$('inMass').value,k=+$('inK').value,m=mg/1000,G=m*GE_G,xIdeal=G/k;
 const within=xIdeal<=GE_LIMIT+1e-12,xSim=within?xIdeal:GE_LIMIT;
 return{mg,m,k,G,xIdeal,xSim,within};
}
function geRender(){
 const v=geValues();
 $('omass').textContent=fmt(v.mg,'g');
 $('ok').textContent=fmt(v.k,'N/m');
 $('opoints').textContent=v.within?'已记 '+gePoints.length+' 点':'超限不可记';
 $('btnAdd').disabled=!v.within;
 $('btnAdd').setAttribute('data-tip',v.within?'把当前这组理想模型的弹力 F 和伸长量 x 描到右侧图像上。':'超过弹性限度后，本模拟不能给出真实伸长量，禁止把这组状态记为有效实验点。');
 const top=52,cx=145,springLen=GE_L0+v.xSim*GE_SCALE,bottom=top+springLen,naturalBottom=top+GE_L0;
 const springColor=v.within?'#0284c7':'#dc2626';
 let g='';
 g+=xText(155,22,'理想弹簧伸长演示（静止平衡）','th','这是理想模型演示，不能替代真实实验验证。');
 g+=xText(505,22,'F-x 图像：观察正比关系','th','横轴是伸长量 x，纵轴是弹力 F。');
 /* 左：铁架台与弹簧 */
 g+=`<g data-tip="铁架台和横杆，用来固定弹簧上端。"><line x1="48" y1="45" x2="250" y2="45" stroke="var(--text2)" stroke-width="6" stroke-linecap="round"/><line x1="55" y1="45" x2="55" y2="282" stroke="var(--text2)" stroke-width="5"/><line x1="30" y1="282" x2="280" y2="282" stroke="var(--text2)" stroke-width="5" stroke-linecap="round"/></g>`;
 g+=`<line x1="${cx}" y1="45" x2="${cx}" y2="${top}" stroke="var(--text2)" stroke-width="3" data-tip="弹簧上端固定。"/>`;
 g+=geSpring(cx,top,springLen,7,12,springColor,4,v.within?'蓝色螺旋线表示理想弹簧。长度随钩码质量实时改变。':'红色弹簧表示已经超过弹性限度；画面只显示到模拟边界，不表示真实伸长量。');
 g+=`<line x1="${cx+28}" y1="${top}" x2="${cx+28}" y2="${naturalBottom}" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4" data-tip="灰虚线标出不挂钩码时的原长 L₀。"/>`;
 g+=xText(cx+54,(top+naturalBottom)/2,'原长 L₀','ts','start','弹簧自由下垂、不挂钩码时的长度。');
 g+=`<line x1="${cx-38}" y1="${naturalBottom}" x2="${cx+58}" y2="${naturalBottom}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4" data-tip="这条水平虚线是原长时下端的位置。"/>`;
 if(v.xSim>.0005){
  const y1=naturalBottom,y2=bottom;
  g+=geArrow(cx+78,y1,cx+78,y2,'#dc2626',3.5,v.within?'红色双向跨度表示伸长量 x：现在下端位置减原长。':'红色跨度只到弹性限度边界；超过后真实伸长量无法由本模拟确定。');
  g+=geArrow(cx+78,y2,cx+78,y1,'#dc2626',3.5,v.within?'红色双向跨度表示伸长量 x：现在下端位置减原长。':'红色跨度只到弹性限度边界；超过后真实伸长量无法由本模拟确定。');
  g+=xText(cx+88,(y1+y2)/2,v.within?'x':'x 未知','tm','start',v.within?'伸长量 x，单位换算成米后用于 F=kx。':'超过弹性限度后，F=kx 不再可靠，真实伸长量无法由本模拟确定。');
 }else{
  g+=xText(cx+88,naturalBottom+12,'x = 0','tm','start','没有钩码时，伸长量为 0。');
 }
 if(v.mg>0){
  const wy=bottom+5,wh=34;
  g+=`<g data-tip="橙色方块表示钩码。质量由左侧滑杆控制。"><rect x="${cx-32}" y="${wy}" width="64" height="${wh}" rx="7" fill="#d97706"/><text class="tm" x="${cx}" y="${wy+wh/2}" text-anchor="middle" dominant-baseline="central" fill="white">${xf(v.mg)} g</text></g>`;
  const alen=Math.min(58,22+v.G*9),cy=wy+wh/2;
  g+=geArrow(cx-20,cy,cx-20,cy+alen,'#dc2626',4,'红色向下箭头从钩码上画出，表示钩码所受重力 G=mg。');
  g+=geArrow(cx+20,cy+alen*.55,cx+20,cy+alen*.55-alen,'#059669',4,'绿色向上箭头从钩码上画出，表示弹簧对钩码的拉力。静止平衡时，它与重力大小相等。');
  g+=xText(cx-47,cy+alen+8,'G','ts','middle','重力，单位 N。');
  g+=xText(cx+47,cy+7,'F','ts','middle','弹簧弹力，单位 N。');
 }else{
  g+=`<path d="M${cx} ${bottom} q0 12 10 12" fill="none" stroke="var(--text2)" stroke-width="3" data-tip="现在没有挂钩码，只剩弹簧下端的弯钩。"/>`;
 }
 if(!v.within)g+=xText(155,262,'超限：真实伸长量无法确定','th','超过弹性限度后，本模拟不能给出真实伸长量；左侧弹簧只显示到模拟边界。');
 g+=xText(155,304,'左图长度按弹簧形变放大绘制，只表示相对大小','ts','实验装置为示意，弹簧自身重力和摆动被忽略。');

 /* 右：F-x 图像 */
 const gx0=378,gy0=266,gw=260,gh=198,gxt=x=>gx0+x/GE_XMAX*gw,gyf=F=>gy0-F/GE_FMAX*gh;
 g+=`<g data-tip="直角坐标系：横轴是弹簧伸长量 x，单位 m；纵轴是弹力 F，单位 N。"><line x1="${gx0}" y1="${gy0}" x2="${gx0+gw+12}" y2="${gy0}" stroke="var(--text2)" stroke-width="2"/><path d="M${gx0+gw+18} ${gy0}L${gx0+gw+6} ${gy0-5}L${gx0+gw+6} ${gy0+5}Z" fill="var(--text2)"/><line x1="${gx0}" y1="${gy0}" x2="${gx0}" y2="${gy0-gh-8}" stroke="var(--text2)" stroke-width="2"/><path d="M${gx0} ${gy0-gh-14}L${gx0-5} ${gy0-gh-2}L${gx0+5} ${gy0-gh-2}Z" fill="var(--text2)"/></g>`;
 for(const xv of [0,.05,.10,.15,.20]){const xx=gxt(xv);g+=`<line x1="${xx}" y1="${gy0}" x2="${xx}" y2="${gy0-gh}" stroke="var(--border)" stroke-width="1"/>${xText(xx,gy0+18,xf(xv),'ts')}`}
 for(const F of [0,1,2,3,4,5]){const yy=gyf(F);g+=`<line x1="${gx0}" y1="${yy}" x2="${gx0+gw}" y2="${yy}" stroke="var(--border)" stroke-width="1"/>${xText(gx0-15,yy,String(F),'ts')}`}
 g+=xText(gx0+gw-2,gy0+40,'x/m','ts','end','横轴：伸长量，单位米。');
 g+=xText(gx0-28,gy0-gh-12,'F/N','ts','middle','纵轴：弹力，单位牛顿。');
 const xlimx=gxt(GE_LIMIT);
 g+=`<line x1="${xlimx}" y1="${gy0}" x2="${xlimx}" y2="${gy0-gh}" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 5" data-tip="红色虚线是本实验台设定的弹性限度：x=0.10 m。超过它，胡克定律不再可靠。"/>`;
 g+=xText(xlimx-6,gy0-gh+28,'弹性限度','ts','end','超过这条竖直虚线，弹簧可能不能完全恢复原状。');
 const xPlotEnd=Math.min(GE_XMAX,GE_FMAX/v.k),xSolidEnd=Math.min(GE_LIMIT,xPlotEnd);
 g+=`<line x1="${gx0}" y1="${gy0}" x2="${gxt(xSolidEnd)}" y2="${gyf(v.k*xSolidEnd)}" stroke="#dc2626" stroke-width="2.5" opacity=".45" data-tip="实线部分是弹性限度内的理想关系 F=kx。斜率就是劲度系数 k。"/>`;
 if(xPlotEnd>GE_LIMIT+1e-9){
  g+=`<line x1="${gxt(GE_LIMIT)}" y1="${gyf(v.k*GE_LIMIT)}" x2="${gxt(xPlotEnd)}" y2="${gyf(v.k*xPlotEnd)}" stroke="#dc2626" stroke-width="2.5" opacity=".22" stroke-dasharray="7 6" data-tip="虚线部分已经超出弹性限度，只是数学延长线，不代表真实弹簧仍遵守 F=kx。"/>`;
 }
 for(const p of gePoints){
  if(p.x<=GE_XMAX&&p.F<=GE_FMAX)g+=`<circle cx="${gxt(p.x)}" cy="${gyf(p.F)}" r="5" fill="#0284c7" stroke="var(--surface)" stroke-width="1.5" data-tip="蓝色点是手动记录的理想模型数据，不含真实实验误差。"/>`;
 }
 if(v.within&&v.xIdeal<=GE_XMAX&&v.G<=GE_FMAX){
  g+=`<circle cx="${gxt(v.xIdeal)}" cy="${gyf(v.G)}" r="7" fill="none" stroke="#d97706" stroke-width="3" data-tip="橙色圈表示当前钩码在理想模型中的位置。"/>`;
 }
 if(!v.within){
  g+=xText(505,238,'超限：当前状态不能描点','tm','超过弹性限度后，本模拟不能给出真实伸长量，因此禁止记录为有效实验点。');
 }
 g+=`<g data-tip="实线只表示弹性限度内的理想关系；虚线延长不代表真实规律。"><rect x="${gx0+14}" y="49" width="10" height="4" rx="2" fill="#dc2626" opacity=".55"/><text class="ts" x="${gx0+30}" y="53" text-anchor="start" dominant-baseline="central">理想直线 F=kx</text></g>`;
 g+=`<g data-tip="蓝色点是理想模型数据，不含真实实验误差。"><circle cx="${gx0+150}" cy="51" r="4" fill="#0284c7"/><text class="ts" x="${gx0+160}" y="53" text-anchor="start" dominant-baseline="central">理想点</text></g>`;
 $('xscene').innerHTML=g;
 const cards=[
  ['钩码质量 m',fmt(v.mg,'g'),'滑杆读数。换算成千克后代入 G=mg。'],
  ['钩码重力 G',fmt(v.G,'N'),'G=mg，g 取 9.8 N/kg。'],
  ['伸长量 x',v.within?fmt(v.xIdeal*100,'cm'):'无法确定',v.within?'x 是现在长度减原长；卡片中用 cm 显示，图像横轴用 m。':'超过弹性限度后，本模拟不能给出真实伸长量，不能只靠 F=kx 推算。'],
  ['弹力大小 F',fmt(v.G,'N'),'钩码静止平衡时，弹簧拉力大小等于钩码重力。'],
  ['劲度系数 k',fmt(v.k,'N/m'),'在弹性限度内的理想模型中，F-x 图线斜率就是 k。'],
  ['状态',v.within?'弹性限度内':'超过弹性限度',v.within?'可用理想关系 F=kx 观察这组数据；这只是模型演示，不是真实实验验证。':'形变过大，弹簧可能不能完全恢复；当前状态不能作为有效实验点。']
 ];
 $('readout').innerHTML=cards.map(([k2,val,tip])=>`<div class="metric" data-tip="${esc(tip)}"><div class="k">${k2}</div><div class="v">${val}</div></div>`).join('');
}
function initExplorer(){
 $('inMass').addEventListener('input',geRender);
 $('inK').addEventListener('input',()=>{
  const nk=+$('inK').value;
  if(nk!==geLastK){gePoints=[];geLastK=nk}
  geRender();
 });
 $('btnAdd').onclick=()=>{const v=geValues();if(!v.within)return;gePoints.push({x:v.xIdeal,F:v.G});geRender()};
 $('btnClear').onclick=()=>{gePoints=[];geRender()};
 geRender();
}
