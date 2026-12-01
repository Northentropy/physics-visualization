/* 共点力的平衡 · 分步导览。力矢量按同一幅图内的比例绘制，角度以教材悬挂例题为准。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('fvec',(it,T,o,tp)=>{
 const x2=it.x+it.dx,y2=it.y+it.dy,len=Math.hypot(it.dx,it.dy)||1,ux=it.dx/len,uy=it.dy/len,ah=it.head||10,aw=it.headW||6;
 const bx=x2-ux*ah,by=y2-uy*ah,px=-uy,py=ux;
 const lab=it.label?`<text x="${x2+(it.lx??10)}" y="${y2+(it.ly??0)}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="650" style="fill:${it.lcolor||it.color}">${esc(it.label)}</text>`:'';
 return`<g${o}${tp}><line x1="${it.x}" y1="${it.y}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||4}" stroke-linecap="round"${it.dash?' stroke-dasharray="7 6"':''}/><polygon points="${x2},${y2} ${bx+px*aw},${by+py*aw} ${bx-px*aw},${by-py*aw}" fill="${it.color}"/>${lab}</g>`;
});
registerType('rbox',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x-it.w/2}" y="${it.y-it.h/2}" width="${it.w}" height="${it.h}" rx="7" fill="${it.fill}" stroke="rgba(15,23,42,.35)" stroke-width="1.2" transform="rotate(${it.ang||0} ${it.x} ${it.y})"/></g>`,{centered:true});

const RED='#dc2626',BLUE='#0284c7',GREEN='#059669',PURPLE='#7c3aed',AMBER='#d97706',GRAYC='#64748b',DARK='#334155',CYAN='#0891b2';
const clear=(S,u)=>delList(S,u,Object.keys(S),0,.24);
const F=(x,y,dx,dy,color,label,tip,more={})=>({type:'fvec',x,y,dx,dy,color,label,tip,...more});
const LN=(raw,color,width=2.5,dash=false,tip='')=>{
 const lines=typeof raw[0][0]==='number'?[raw]:raw;
 const pts=lines.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x||1,h=Math.max(...ys)-y||1;
 return{type:'lines',lines,color,width,dash,x,y,w,h,tip};
};
const arcPts=(cx,cy,r,a1,a2,n=12)=>{
 const out=[];for(let i=0;i<=n;i++){const a=(a1+(a2-a1)*i/n)*Math.PI/180;out.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return out;
};
const SOLID=(x,y,r,fill,tip,label)=>({type:'solid',x,y,r,fill,tip,label});

chapter('1 · 什么是平衡');
step(12,'桌上的书、屋顶的灯、随传送带匀速运送的物体、沿直线公路匀速前进的汽车，看起来有静有动，却有一个共同点：运动状态都不改变。',(S,u)=>{
 clear(S,u);
 add(S,seg(u,0,.3),'s1-table',{type:'lines',lines:[[[55,195],[260,195]]],color:GRAYC,width:4,x:55,y:195,w:205,h:2,tip:'桌面。'});
 add(S,seg(u,.05,.35),'s1-book',box(115,155,90,38,'gray','书','桌上的书保持静止。'));
 add(S,seg(u,.15,.45),'s1-ceiling',{type:'lines',lines:[[[355,70],[610,70]]],color:GRAYC,width:4,x:355,y:70,w:255,h:2,tip:'屋顶。'});
 add(S,seg(u,.2,.5),'s1-lamprope',LN([[482,70],[482,118]],GRAYC,2.5,false,'悬挂灯的绳。'));
 add(S,seg(u,.25,.55),'s1-lamp',box(438,118,88,52,'gray','灯','屋顶的灯保持静止。'));
 add(S,seg(u,.35,.62),'s1-belt',{type:'lines',lines:[[[60,360],[292,360]],[[75,378],[277,378]]],color:GRAYC,width:5,x:60,y:360,w:232,h:18,tip:'传送带匀速运动。'});
 const bx=95+42*seg(u,.45,1);
 add(S,seg(u,.42,.68),'s1-cargo',box(bx,318,78,42,'gray','货物','货物随传送带匀速直线运动。'));
 add(S,seg(u,.48,.75),'s1-beltv',F(198,295,68,0,GREEN,'v','匀速：速度的大小和方向都不变。',{width:3,lx:2,ly:-14}));
 const cx=390+55*seg(u,.55,1);
 add(S,seg(u,.55,.78),'s1-carbody',box(cx,323,125,45,'gray','汽车','沿直线公路匀速前进的汽车。'));
 add(S,seg(u,.62,.86),'s1-wheel1',SOLID(cx+28,373,9,DARK,'车轮。'));
 add(S,seg(u,.62,.86),'s1-wheel2',SOLID(cx+96,373,9,DARK,'车轮。'));
 add(S,seg(u,.68,.9),'s1-carv',F(cx+55,300,75,0,GREEN,'v','速度不变的直线运动。',{width:3,lx:0,ly:-14}));
 add(S,seg(u,.72,1),'s1-end',text(340,455,'静止 或 匀速直线运动：运动状态都不改变','th','这两类情况都属于平衡状态。'));
});

step(12,'物体受到几个力作用时，如果保持静止或匀速直线运动状态，就说它处于平衡状态。图中箭头表示力，长度对应大小；平衡不是“不受力”。',(S,u)=>{
 clear(S,u);
 add(S,seg(u,0,.25),'s2-line',{type:'lines',lines:[[[340,80],[340,455]]],color:'#94a3b8',width:1.8,dash:true,x:340,y:80,w:1,h:375,tip:'左边是静止，右边是匀速直线运动。'});
 add(S,seg(u,.05,.3),'s2-table',{type:'lines',lines:[[[65,315],[285,315]]],color:GRAYC,width:4,x:65,y:315,w:220,h:2,tip:'桌面。'});
 add(S,seg(u,.08,.35),'s2-book',box(125,265,100,48,'gray','','书仍然受到重力和支持力。'));
 add(S,seg(u,.12,.38),'s2-booklabel',text(248,289,'书','tm','书仍然受到重力和支持力。'));
 const ox=175,oy=265;
 add(S,seg(u,.3,.58),'s2-n',F(ox,oy,0,-86,BLUE,'支持力','支持力向上。箭头是力的矢量，长度对应大小。',{lx:-38,ly:-3}));
 add(S,seg(u,.36,.64),'s2-g',F(ox,oy,0,86,RED,'重力','重力向下，与支持力方向相反。',{lx:31,ly:2}));
 add(S,seg(u,.66,.9),'s2-rest',text(175,410,'静止','th','静止是平衡状态的一种。'));
 const cw=112,cx=410+42*seg(u,.25,.9),cy=292;
 add(S,seg(u,.12,.4),'s2-road',{type:'lines',lines:[[[370,342],[650,342]]],color:GRAYC,width:4,x:370,y:342,w:280,h:2,tip:'平直公路。'});
 add(S,seg(u,.16,.45),'s2-car',box(cx,cy,cw,48,'gray','汽车','汽车受到重力、支持力、牵引力和阻力。'));
 add(S,seg(u,.48,.75),'s2-v',F(cx+55,255,78,0,GREEN,'v 不变','匀速直线运动。',{width:3,lx:8,ly:-13}));
 add(S,seg(u,.68,.9),'s2-uniform',text(510,410,'匀速直线运动','th','速度不改变，也是平衡状态。'));
 add(S,seg(u,.72,1),'s2-key',text(340,485,'平衡状态 ≠ 不受力，而是运动状态不改变','th','这是本节最重要的前提。'));
});

step(12,'几个力作用在同一物体上，如果它们的作用线交于同一点，就叫共点力。左侧绳结受力是共点力；右侧木棒所受各力的作用线不相交于同一点，不是共点力。',(S,u)=>{
 clear(S,u);
 add(S,seg(u,0,.28),'s3-lefttitle',text(180,88,'共点力','th','作用线交于同一点。'));
 add(S,seg(u,0,.28),'s3-righttitle',text(505,88,'不是共点力','th','作用线不交于同一点。'));
 const ox=180,oy=250;
 add(S,seg(u,.08,.34),'s3-ring',SOLID(ox,oy,15,PURPLE,'绳结视为一个点。','O'));
 add(S,seg(u,.15,.42),'s3-f1',F(ox,oy,-75,-75,BLUE,'F₁','绳对结点的一个拉力。',{lx:-10,ly:-4}));
 add(S,seg(u,.2,.47),'s3-f2',F(ox,oy,92,-35,GREEN,'F₂','绳对结点的另一个拉力。',{lx:8,ly:-3}));
 add(S,seg(u,.25,.52),'s3-f3',F(ox,oy,18,92,RED,'F₃','第三条绳对结点的拉力。',{lx:12,ly:5}));
 add(S,seg(u,.42,.68),'s3-ext1',LN([[ox,oy],[ox-116,oy-116]],BLUE,1.5,true,'虚线是力的作用线。'));
 add(S,seg(u,.45,.7),'s3-ext2',LN([[ox,oy],[ox+132,oy-50]],GREEN,1.5,true,'虚线是力的作用线。'));
 add(S,seg(u,.48,.73),'s3-ext3',LN([[ox,oy],[ox+27,oy+134]],RED,1.5,true,'三条作用线都经过 O 点。'));
 add(S,seg(u,.64,.9),'s3-meet',text(180,402,'作用线都过 O 点','tm','这就是“共点”的几何含义。'));
 const x1=430,x2=600,yb=260;
 add(S,seg(u,.1,.36),'s3-rod',LN([[x1,yb],[x2,yb]],DARK,9,false,'一根木棒。'));
 add(S,seg(u,.25,.5),'s3-rf1',F(462,yb,-45,-70,BLUE,'F₁','作用线在棒的一端附近。',{lx:-6,ly:-3}));
 add(S,seg(u,.3,.55),'s3-rf2',F(555,yb,45,-70,GREEN,'F₂','另一个力的作用线方向不同。',{lx:8,ly:-4}));
 add(S,seg(u,.36,.62),'s3-rg',F(508,yb,0,82,RED,'G','重力作用线经过棒的中部。',{lx:13,ly:4}));
 add(S,seg(u,.52,.76),'s3-rext',LN([[[417,190],[462,260]],[[600,190],[555,260]],[[508,260],[508,342]]],'#94a3b8',1.3,true,'三条作用线没有共同交点。'));
 add(S,seg(u,.66,.92),'s3-nomeet',text(505,402,'作用线没有共同交点','tm','这种情况不能直接按共点力处理。'));
 add(S,seg(u,.76,1),'s3-note',text(340,487,'本节只研究同一平面内的共点力平衡','th','这是适用范围。'));
});

chapter('2 · 平衡条件');
step(12,'作用在同一物体上的两个力，如果大小相等、方向相反，并且在同一条直线上，这两个力平衡。二力平衡时，物体所受合力为 0，也就是矢量和为 0。',(S,u)=>{
 clear(S,u);
 add(S,seg(u,0,.25),'s4-ceiling',{type:'lines',lines:[[[185,75],[495,75]]],color:GRAYC,width:4,x:185,y:75,w:310,h:2,tip:'天花板。'});
 add(S,seg(u,.08,.3),'s4-rope',LN([[340,75],[340,190]],GRAYC,3,false,'悬绳。'));
 add(S,seg(u,.12,.35),'s4-lamp',box(292,190,96,58,'gray','','灯保持静止。'));
 add(S,seg(u,.16,.4),'s4-lamplabel',text(410,220,'灯','tm','灯保持静止。'));
 const ox=340,oy=190;
 add(S,seg(u,.3,.58),'s4-t',F(ox,oy,0,-98,BLUE,'拉力 T','绳对灯的拉力向上。',{width:5,lx:-36,ly:0}));
 add(S,seg(u,.38,.66),'s4-g',F(ox,oy,0,98,RED,'重力 G','灯受到的重力向下。',{width:5,lx:38,ly:2}));
 add(S,seg(u,.6,.86),'s4-sameline',LN([[340,92],[340,288]],'#94a3b8',1.6,true,'两个力在同一条竖直线上。'));
 add(S,seg(u,.68,.9),'s4-eq',text(340,385,'大小 T＝G，方向相反，且在同一直线上','th','这是二力平衡的三个条件。'));
 add(S,seg(u,.78,1),'s4-zero',text(340,445,'合力 F合 ＝ 0','th','不是力消失，而是矢量相加为 0。'));
});

step(12,'物体受到多个共点力时，可以逐步合成：先求其中两个力的合力，再继续与第三个力合成。若最终合力为 0，物体就处于平衡状态，这就是教材的判断思路。',(S,u)=>{
 clear(S,u);
 const ox=220,oy=280,sc=1.15;
 add(S,seg(u,0,.28),'s5-node',SOLID(ox,oy,13,PURPLE,'研究对象是一个结点。','O'));
 add(S,seg(u,.1,.35),'s5-f1',F(ox,oy,-48*sc,-69*sc,BLUE,'F₁','第一个拉力。',{lx:-8,ly:-3}));
 add(S,seg(u,.15,.4),'s5-f2',F(ox,oy,48*sc,0,GREEN,'F₂','第二个拉力。',{lx:4,ly:-11}));
 add(S,seg(u,.2,.45),'s5-f3',F(ox,oy,0,69*sc,RED,'F₃','第三个拉力向下。',{lx:12,ly:4}));
 del(S,seg(u,.42,.62),'s5-f1');del(S,seg(u,.45,.65),'s5-f2');
 add(S,seg(u,.48,.72),'s5-f12',F(ox,oy,0,-69*sc,PURPLE,'F₁₂','F₁ 与 F₂ 的合力。',{width:5,lx:-24,ly:-2}));
 add(S,seg(u,.58,.82),'s5-sum1',text(470,205,'第一步：F₁ ＋ F₂ ＝ F₁₂','th','用合力等效代替两个力。'));
 add(S,seg(u,.7,.94),'s5-sum2',text(470,280,'第二步：F₁₂ ＋ F₃ ＝ 0','th','F₁₂ 与 F₃ 等大反向。'));
 add(S,seg(u,.78,1),'s5-result',text(470,370,'所以：F₁ ＋ F₂ ＋ F₃ ＝ 0','th','多力平衡的最终判据仍是合力为 0。'));
});

step(12,'三力平衡时，把三个力矢量首尾相接，会回到起点，围成闭合三角形。也就是说，任意两个力的合力，都与第三个力大小相等、方向相反。',(S,u)=>{
 clear(S,u);
 const p0=[180,380],sc=1.6,f1=[-46*sc,-80*sc],f2=[46*sc,0],f3=[0,80*sc];
 const p1=[p0[0]+f1[0],p0[1]+f1[1]],p2=[p1[0]+f2[0],p1[1]+f2[1]];
 add(S,seg(u,.05,.32),'s6-a',F(p0[0],p0[1],f1[0],f1[1],BLUE,'F₁','先画第一个力。',{lx:-8,ly:-2}));
 add(S,seg(u,.28,.55),'s6-b',F(p1[0],p1[1],f2[0],f2[1],GREEN,'F₂','第二个力从第一个力的箭头末端接着画。',{lx:0,ly:-13}));
 add(S,seg(u,.5,.78),'s6-c',F(p2[0],p2[1],f3[0],f3[1],RED,'F₃','第三个力继续首尾相接。',{lx:15,ly:2}));
 add(S,seg(u,.68,.92),'s6-close',LN([[p0[0],p0[1]],[p1[0],p1[1]],[p2[0],p2[1]],[p0[0],p0[1]]],PURPLE,1.5,true,'三条边首尾相接后闭合。'));
 const path=[p0,p1,p2,p0],ff=seg(u,.62,1);
 if(ff>0){const q=pointOnPath(path,ff);add(S,ff,'s6-trace',{type:'dot',x:q[0],y:q[1],fill:AMBER,tip:'沿三个力矢量走一圈，最后回到起点。'})}
 add(S,seg(u,.68,.94),'s6-tri',text(470,220,'首尾相接，回到起点','th','矢量多边形闭合。'));
 add(S,seg(u,.78,1),'s6-con',text(470,305,'F₁ ＋ F₂ ＝ −F₃','th','任意两力的合力与第三力等大反向。'));
 add(S,seg(u,.86,1),'s6-zero',text(470,390,'闭合三角形 ⇔ 合力为 0','th','这是三力平衡最直观的几何图像。'));
});

chapter('3 · 教材例题');
step(13,'教材例题：悬吊物所受的重力为 G，O 点被水平绳 BO 牵引，使悬绳 AO 与竖直方向成 θ 角。O 点静止，受 F₁、F₂、F₃ 三个共点力，其中 F₃＝G。',(S,u)=>{
 clear(S,u);
 const ox=310,oy=260,th=35,rad=th*Math.PI/180,ay=105;
 const ax=ox-(oy-ay)*Math.tan(rad);
 add(S,seg(u,0,.22),'s7-ceiling',{type:'lines',lines:[[[135,105],[530,105]]],color:GRAYC,width:5,x:135,y:105,w:395,h:2,tip:'固定点 A 在上方。'});
 add(S,seg(u,.05,.3),'s7-wall',{type:'lines',lines:[[[530,105],[530,320]]],color:GRAYC,width:5,x:530,y:105,w:2,h:215,tip:'水平绳 BO 向右固定。'});
 add(S,seg(u,.08,.34),'s7-ropeao',LN([[ax,ay],[ox,oy]],DARK,3.2,false,'悬绳 AO。上端固定在 A 点。'));
 add(S,seg(u,.1,.36),'s7-anchor',SOLID(ax,ay,5,DARK,'A 点是悬绳的固定端。'));
 add(S,seg(u,.12,.38),'s7-ropebo',LN([[ox,oy],[530,oy]],DARK,3.2,false,'水平绳 BO。'));
 add(S,seg(u,.15,.42),'s7-ropedown',LN([[ox,oy],[ox,390]],DARK,3.2,false,'下方悬绳。'));
 add(S,seg(u,.18,.45),'s7-weight',box(272,390,76,54,'gray','重物','重物重力为 G。'));
 add(S,seg(u,.2,.48),'s7-o',SOLID(ox,oy,10,PURPLE,'选两根绳索连接的 O 点为研究对象。','O'));
 add(S,seg(u,.3,.56),'s7-f1',F(ox,oy,-56,-80,BLUE,'F₁','绳 AO 对 O 点的拉力，沿 AO 向上。',{lx:-9,ly:-4}));
 add(S,seg(u,.36,.62),'s7-f2',F(ox,oy,56,0,GREEN,'F₂','绳 BO 对 O 点的水平拉力。',{lx:0,ly:-12}));
 add(S,seg(u,.42,.68),'s7-f3',F(ox,oy,0,80,RED,'F₃','下方悬绳对 O 点的拉力，大小等于 G。',{lx:14,ly:2}));
 add(S,seg(u,.55,.78),'s7-vline',LN([[ox,oy-125],[ox,oy-25]],'#94a3b8',1.5,true,'竖直参考线。'));
 add(S,seg(u,.6,.84),'s7-arc',LN([arcPts(ox,oy,45,-90,-125)],AMBER,2.2,false,'θ 是 AO 与竖直方向的夹角。'));
 add(S,seg(u,.62,.86),'s7-theta',text(274,204,'θ','th','AO 与竖直方向的夹角。'));
 add(S,seg(u,.75,1),'s7-key',text(340,495,'O 点静止 → 三个共点力的合力为 0','th','接下来用两种方法求 F₁ 和 F₂。'));
});

step(13,'方法一：先求 F₁ 和 F₂ 的合力 F₄。平衡时 F₄ 与 F₃ 等大反向，所以 F₄＝G；由直角三角形可得 F₁＝G/cosθ，F₂＝Gtanθ。',(S,u)=>{
 clear(S,u);
 const ox=235,oy=290;
 add(S,seg(u,0,.25),'s8-ropeao',LN([[ox-82,oy-116],[ox,oy]],DARK,3,false,'绳 AO 的方向。'));
 add(S,seg(u,.03,.28),'s8-ropebo',LN([[ox,oy],[ox+145,oy]],DARK,3,false,'绳 BO 的方向。'));
 add(S,seg(u,.05,.3),'s8-o',SOLID(ox,oy,9,PURPLE,'O 点。','O'));
 add(S,seg(u,.12,.38),'s8-f1',F(ox,oy,-56,-80,BLUE,'F₁','沿 AO 的拉力。',{lx:-8,ly:-3}));
 add(S,seg(u,.18,.44),'s8-f2',F(ox,oy,56,0,GREEN,'F₂','水平拉力。',{lx:0,ly:-12}));
 add(S,seg(u,.24,.5),'s8-f3',F(ox,oy,0,80,RED,'F₃','大小等于 G。',{lx:14,ly:2}));
 add(S,seg(u,.46,.72),'s8-f4',F(ox,oy,0,-80,PURPLE,'F₄','F₁ 与 F₂ 的合力，和 F₃ 等大反向。',{width:5,lx:-23,ly:-2}));
 const q0=[445,360],q1=[389,280],q2=[445,280];
 add(S,seg(u,.15,.4),'s8-tf1',F(q0[0],q0[1],-56,-80,BLUE,'F₁','把 F₁ 平移到矢量三角形中，方向和大小不变。',{width:3.5,lx:-10,ly:-1}));
 add(S,seg(u,.32,.58),'s8-tf2',F(q1[0],q1[1],56,0,GREEN,'F₂','再接 F₂。',{width:3.5,lx:-12,ly:-18}));
 add(S,seg(u,.5,.76),'s8-tf4',F(q0[0],q0[1],0,-80,PURPLE,'F₄','从起点指向终点的合力。',{width:3.5,lx:25,ly:5}));
 add(S,seg(u,.55,.8),'s8-triangle',LN([[q0[0],q0[1]],[q1[0],q1[1]],[q2[0],q2[1]],[q0[0],q0[1]]],PURPLE,1.4,true,'这是一个直角三角形。'));
 add(S,seg(u,.62,.86),'s8-theta',text(424,333,'θ','th','F₁ 与竖直方向的夹角等于 θ。'));
 add(S,seg(u,.7,.92),'s8-eq1',text(510,205,'|F₄| ＝ |F₃| ＝ G','th','这里比较大小；方向上 F₄ 与 F₃ 相反。'));
 add(S,seg(u,.78,.96),'s8-eq2',text(510,445,'F₁ ＝ G/cosθ','th','cosθ 是竖直邻边 F₄ 与斜边 F₁ 的比。'));
 add(S,seg(u,.86,1),'s8-eq3',text(510,488,'F₂ ＝ Gtanθ','th','tanθ 是对边 F₂ 与邻边 F₄ 的比。'));
});

step(13,'方法二：正交分解。以 O 为原点，水平、竖直方向建坐标轴，把 F₁ 分解为 F₁sinθ 和 F₁cosθ；两个方向的合力分别等于 0。',(S,u)=>{
 clear(S,u);
 const ox=245,oy=285;
 add(S,seg(u,0,.26),'s9-o',SOLID(ox,oy,9,PURPLE,'以 O 点为原点。','O'));
 add(S,seg(u,.04,.3),'s9-ropes',LN([[ox-82,oy-116],[ox,oy],[ox+145,oy],[ox,oy],[ox,oy+110]],DARK,3,false,'三根绳的方向。'));
 add(S,seg(u,.1,.36),'s9-xaxis',F(ox,oy,160,0,GRAYC,'x','水平 x 轴。',{width:2,head:8,lx:2,ly:-11}));
 add(S,seg(u,.12,.38),'s9-yaxis',F(ox,oy,0,-145,GRAYC,'y','竖直 y 轴。',{width:2,head:8,lx:12,ly:0}));
 add(S,seg(u,.2,.46),'s9-f1',F(ox,oy,-56,-80,BLUE,'F₁','沿 AO 的拉力。',{lx:-8,ly:-2}));
 add(S,seg(u,.25,.52),'s9-f2',F(ox,oy,56,0,GREEN,'F₂','水平拉力。',{lx:0,ly:-12}));
 add(S,seg(u,.3,.56),'s9-f3',F(ox,oy,0,80,RED,'F₃ ＝ G','向下的拉力。',{lx:26,ly:3}));
 add(S,seg(u,.45,.7),'s9-f1x',F(ox,oy,-56,0,CYAN,'F₁sinθ','F₁ 的水平分力，方向向左。',{width:3,dash:true,lx:-8,ly:-12}));
 add(S,seg(u,.52,.76),'s9-f1y',F(ox,oy,0,-80,CYAN,'F₁cosθ','F₁ 的竖直分力，方向向上。',{width:3,dash:true,lx:26,ly:0}));
 add(S,seg(u,.58,.82),'s9-comp',LN([[ox-56,oy],[ox-56,oy-80],[ox,oy-80]],'#94a3b8',1.4,true,'分力与合力构成直角三角形。'));
 add(S,seg(u,.64,.88),'s9-theta',text(218,261,'θ','th','F₁ 与竖直方向的夹角是 θ。'));
 add(S,seg(u,.66,.9),'s9-eqx',text(500,210,'x 方向：F₂ − F₁sinθ ＝ 0','th','向右与向左的力相互抵消。'));
 add(S,seg(u,.76,.96),'s9-eqy',text(500,285,'y 方向：F₁cosθ − G ＝ 0','th','向上与向下的力相互抵消。'));
 add(S,seg(u,.86,1),'s9-result',text(500,390,'解得：F₁ ＝ G/cosθ，F₂ ＝ Gtanθ','th','与方法一的结果相同。'));
});

step(12,'代入一组数值验算：若 G＝40 N、θ＝30°，则 F₁≈46.2 N，F₂≈23.1 N。竖直分力 46.2cos30°≈40 N，正好托住重力。',(S,u)=>{
 clear(S,u);
 const ox=245,oy=290,sc=2;
 const G=40,th=30*Math.PI/180,F1=G/Math.cos(th),F2=G*Math.tan(th);
 const dx=-F1*Math.sin(th)*sc,dy=-F1*Math.cos(th)*sc;
 add(S,seg(u,0,.26),'s10-o',SOLID(ox,oy,9,PURPLE,'O 点。','O'));
 add(S,seg(u,.03,.28),'s10-ropes',LN([[ox-92,oy-160],[ox,oy],[ox+150,oy],[ox,oy],[ox,oy+112]],DARK,3,false,'三段绳。'));
 add(S,seg(u,.1,.36),'s10-f1',F(ox,oy,dx,dy,BLUE,'F₁','绳 AO 的拉力。',{lx:-10,ly:-2}));
 add(S,seg(u,.16,.42),'s10-f2',F(ox,oy,F2*sc,0,GREEN,'F₂','水平绳的拉力。',{lx:0,ly:-12}));
 add(S,seg(u,.22,.48),'s10-f3',F(ox,oy,0,G*sc,RED,'G','下方拉力，大小 40 N。',{lx:14,ly:2}));
 add(S,seg(u,.4,.66),'s10-vcomp',F(ox,oy,0,dy,CYAN,'40 N','F₁ 的竖直分力。',{width:3,dash:true,lx:20,ly:0}));
 add(S,seg(u,.48,.74),'s10-hcomp',F(ox,oy,dx,0,CYAN,'23.1 N','F₁ 的水平分力。',{width:3,dash:true,lx:-4,ly:-12}));
 add(S,seg(u,.55,.8),'s10-checkv',text(492,190,'竖直：46.2cos30° ≈ 40.0 N','th','向上的分力与 G 等大反向。'));
 add(S,seg(u,.66,.9),'s10-checkh',text(492,265,'水平：46.2sin30° ≈ 23.1 N','th','向左的分力与 F₂ 等大反向。'));
 add(S,seg(u,.74,.94),'s10-vals',text(492,355,'F₁ ≈ 46.2 N　F₂ ≈ 23.1 N','th','同一图中力矢量长度按 2 px/N 绘制。'));
 add(S,seg(u,.84,1),'s10-zero',text(492,445,'两个方向的合力都为 0','th','数值和图像一致。'));
});

step(13,'教材斜面例题：水平跨度 b＝6 m、μ＝0.4。小孩匀速滑下时受重力、支持力、摩擦力；分解重力并列平衡方程，可求滑梯至少高 h＝2.4 m。',(S,u)=>{
 clear(S,u);
 const A=[80,405],B=[430,235],ang=Math.atan2(A[1]-B[1],B[0]-A[0])*180/Math.PI;
 add(S,seg(u,0,.28),'s11-slope',LN([[A,B]],GRAYC,7,false,'斜面模型。'));
 add(S,seg(u,.04,.3),'s11-ground',LN([[55,430],[625,430]],GRAYC,3,false,'地面。'));
 add(S,seg(u,.16,.42),'s11-href',LN([[430,235],[365,235]],'#94a3b8',1.4,true,'水平参考线。'));
 add(S,seg(u,.2,.46),'s11-arc',LN([arcPts(430,235,45,154,180)],AMBER,2.1,false,'θ 是斜面倾角。'));
 add(S,seg(u,.22,.48),'s11-theta',text(398,244,'θ','th','斜面与水平面的夹角。'));
 const cx=270,cy=305;
 add(S,seg(u,.08,.35),'s11-child',{type:'rbox',x:cx,y:cy,w:56,h:34,ang:-ang,fill:'#94a3b8',tip:'把小孩抽象为斜面上的物体。'});
 add(S,seg(u,.12,.38),'s11-clabel',text(cx,cy,'小孩','tm','研究对象。'));
 const px0=365,py0=350,rx=px0-22,ry=py0+10;
 add(S,seg(u,.25,.48),'s11-free',SOLID(px0,py0,7,PURPLE,'受力分析点。力矢量平移到这里，大小和方向不变。'));
 add(S,seg(u,.24,.46),'s11-freetitle',text(px0+20,py0-58,'受力分析图','th','把小孩所受各力平移到这里分析，避免箭头穿过物体。'));
 add(S,seg(u,.3,.54),'s11-g',F(px0,py0,0,56,RED,'G','重力竖直向下。',{lx:15,ly:4}));
 add(S,seg(u,.36,.6),'s11-n',F(px0,py0,-22,-46,BLUE,'FN','斜面的支持力，垂直斜面向外。',{lx:-14,ly:-4}));
 add(S,seg(u,.42,.66),'s11-ff',F(px0,py0,22,-10,GREEN,'Ff','滑动摩擦力沿斜面向上，阻碍下滑。',{lx:11,ly:-13}));
 add(S,seg(u,.52,.76),'s11-gx',F(px0,py0,-22,10,AMBER,'Gx','重力沿斜面向下的分力。',{width:2.8,dash:true,lx:-18,ly:8}));
 add(S,seg(u,.58,.82),'s11-gy',F(rx,ry,22,46,AMBER,'Gy','重力垂直斜面的分力；Gx 与 Gy 合成 G。',{width:2.8,dash:true,lx:24,ly:-24}));
 add(S,seg(u,.62,.86),'s11-axisx',F(100,180,-81,39,GRAYC,'x','x 轴沿斜面向下。',{width:2,head:8,lx:-3,ly:14}));
 add(S,seg(u,.66,.9),'s11-axisy',F(100,180,39,81,GRAYC,'y','y 轴垂直斜面、指向斜面内。',{width:2,head:8,lx:12,ly:2}));
 add(S,seg(u,.18,.42),'s11-problem',text(535,128,'问题：滑梯至少要多高？','th','教材要求最小高度。'));
 add(S,seg(u,.24,.48),'s11-known',text(535,165,'已知：b＝6 m，μ＝0.4','tm','水平跨度和动摩擦因数。'));
 add(S,seg(u,.68,.88),'s11-eq1',text(535,205,'x：Gx − Ff ＝ 0','th','沿斜面方向平衡。'));
 add(S,seg(u,.72,.91),'s11-eq2',text(535,243,'y：Gy − FN ＝ 0','th','垂直斜面方向平衡。'));
 add(S,seg(u,.76,.94),'s11-eq3',text(535,286,'Gx＝Gsinθ，Gy＝Gcosθ，Ff＝μFN','tm','重力分解和滑动摩擦力公式。'));
 add(S,seg(u,.82,.97),'s11-eq4',text(535,334,'联立：Gsinθ＝μGcosθ → tanθ＝μ','tm','约去 G，得到倾角条件。'));
 add(S,seg(u,.88,1),'s11-eq5',text(535,384,'几何关系：h/b＝tanθ','tm','滑梯高度与水平跨度之比等于倾角正切。'));
 add(S,seg(u,.94,1),'s11-eq6',text(535,440,'h＝μb＝0.4×6 m＝2.4 m','th','所以滑梯至少要 2.4 m 高。'));
});

chapter('4 · 回顾');
step(14,'回顾：平衡状态包括静止和匀速直线运动；共点力平衡的条件是合力为 0，不是“不受力”。三力平衡会围成闭合三角形，解题可用合成法，也可用正交分解法。',(S,u)=>{
 clear(S,u);
 add(S,seg(u,0,.25),'s12-title',text(340,92,'共点力平衡 · 核心结论','th','四条结论可以互相推导。'));
 add(S,seg(u,.12,.38),'s12-k1',text(340,165,'① 平衡状态：静止，或匀速直线运动','th','速度不发生改变。'));
 add(S,seg(u,.28,.54),'s12-k2',text(340,240,'② 平衡条件：所有共点力的合力为 0','th','物体仍受力，只是矢量合起来抵消。'));
 const p0=[180,380],p1=[132,300],p2=[228,300];
 add(S,seg(u,.42,.66),'s12-t1',F(p0[0],p0[1],p1[0]-p0[0],p1[1]-p0[1],BLUE,'F₁','三力矢量首尾相接。',{width:3,lx:-8,ly:0}));
 add(S,seg(u,.48,.72),'s12-t2',F(p1[0],p1[1],p2[0]-p1[0],p2[1]-p1[1],GREEN,'F₂','第二条边。',{width:3,lx:0,ly:-12}));
 add(S,seg(u,.54,.78),'s12-t3',F(p2[0],p2[1],p0[0]-p2[0],p0[1]-p2[1],RED,'F₃','回到起点。',{width:3,lx:14,ly:2}));
 add(S,seg(u,.48,.76),'s12-k3',text(455,325,'③ 三力平衡：矢量三角形闭合','th','任意两力的合力与第三力等大反向。'));
 add(S,seg(u,.66,.9),'s12-k4',text(455,410,'④ 解题：合成法 / 正交分解法','th','正交分解时，x、y 两个方向分别列合力为 0。'));
 add(S,seg(u,.82,1),'s12-go',text(340,492,'到下面的实验台调一调角度和重物，看三角形怎样始终闭合','tm','读数会随你的操作实时更新。'));
});
