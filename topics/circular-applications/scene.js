/* 生活中的圆周运动 · 分步导览。所有受力箭头都从车、航天员或物体本身出发。 */
registerType('solid',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="${it.fill}"/>${it.inlabel?T(it.x,it.y,it.inlabel,'tm'):''}${it.label?T(it.x,it.y+it.r+16,it.label,'ts'):''}</g>`,{centered:true});
registerType('lines',(it,T,o,tp)=>`<g${o}${tp}>${it.lines.map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${it.color}" stroke-width="${it.width||2.5}" stroke-linecap="round" stroke-linejoin="round"${it.dash?' stroke-dasharray="7 6"':''}/>`).join('')}</g>`);
registerType('circleline',(it,T,o,tp)=>`<g${o}${tp}><circle cx="${it.x}" cy="${it.y}" r="${it.r}" fill="none" stroke="${it.color||'#94a3b8'}" stroke-width="${it.width||2}"${it.dash?' stroke-dasharray="7 6"':''}/></g>`);
registerType('bigtext',(it,T,o,tp)=>`<g${o}${tp}><text x="${it.x}" y="${it.y}" text-anchor="middle" dominant-baseline="central" font-size="${it.size||26}" font-weight="700" fill="var(--text)">${esc(it.s)}</text></g>`,{centered:true});
registerType('farrow',(it,T,o,tp)=>{
 const x2=it.x+it.len*Math.cos(it.a),y2=it.y+it.len*Math.sin(it.a);
 const ux=Math.cos(it.a),uy=Math.sin(it.a),px=-uy,py=ux,hl=12,hw=5.5;
 const bx=x2-hl*ux,by=y2-hl*uy;
 const dash=it.dash?' stroke-dasharray="6 5"':'';
 const label=it.label?T(it.lx??((it.x+x2)/2+px*18),it.ly??((it.y+y2)/2+py*18),it.label,it.lc||'tm',it.la||'middle'):'';
 return `<g${o}${tp}><line x1="${it.x}" y1="${it.y}" x2="${bx}" y2="${by}" stroke="${it.color}" stroke-width="${it.width||3.5}" stroke-linecap="round"${dash}/><path d="M${x2} ${y2} L${bx+px*hw} ${by+py*hw} L${bx-px*hw} ${by-py*hw} Z" fill="${it.color}"/>${label}</g>`;
});
registerType('trainCross',(it,T,o,tp)=>`<g${o}${tp} transform="translate(${it.x} ${it.y}) rotate(${it.rot||0})"><rect x="-50" y="-34" width="100" height="39" rx="8" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.5"/><rect x="-39" y="-27" width="18" height="13" rx="2" fill="#bfdbfe"/><rect x="-14" y="-27" width="18" height="13" rx="2" fill="#bfdbfe"/><rect x="11" y="-27" width="18" height="13" rx="2" fill="#bfdbfe"/><circle cx="-30" cy="10" r="9" fill="#334155"/><circle cx="30" cy="10" r="9" fill="#334155"/><circle cx="-30" cy="10" r="3.5" fill="#94a3b8"/><circle cx="30" cy="10" r="3.5" fill="#94a3b8"/>${it.label?T(0,35,it.label,'ts'):''}</g>`,{centered:true});
registerType('carSide',(it,T,o,tp)=>`<g${o}${tp} transform="translate(${it.x} ${it.y}) rotate(${it.rot||0})"><path d="M-35 3 L-29 -15 L-6 -22 L20 -20 L34 -4 L35 3 Z" fill="${it.fill||'#f97316'}" stroke="#9a3412" stroke-width="1.4"/><rect x="-39" y="-5" width="78" height="15" rx="7" fill="${it.fill||'#f97316'}" stroke="#9a3412" stroke-width="1.4"/><path d="M-20 -14 L-6 -18 L8 -17 L15 -7 L-22 -7 Z" fill="#bae6fd" opacity=".9"/><circle cx="-23" cy="10" r="8" fill="#1f2937"/><circle cx="23" cy="10" r="8" fill="#1f2937"/><circle cx="-23" cy="10" r="3" fill="#cbd5e1"/><circle cx="23" cy="10" r="3" fill="#cbd5e1"/>${it.label?T(0,33,it.label,'ts'):''}</g>`,{centered:true});
registerType('burst',(it,T,o,tp)=>{const R=it.r||15;let rays='';for(let k=0;k<8;k++){const a=k*Math.PI/4,x1=it.x+Math.cos(a)*R*.35,y1=it.y+Math.sin(a)*R*.35,x2=it.x+Math.cos(a)*R,y2=it.y+Math.sin(a)*R;rays+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${it.color||'#f97316'}" stroke-width="2.5" stroke-linecap="round"/>`}return `<g${o}${tp}>${rays}</g>`},{centered:true});
registerType('bar',(it,T,o,tp)=>`<g${o}${tp}><rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.h/2}" fill="${it.fill}"/>${it.label?T(it.x+it.w/2,it.y+it.h/2,it.label,'tiny'):''}</g>`);
registerType('rocket',(it,T,o,tp)=>`<g${o}${tp} transform="translate(${it.x} ${it.y}) rotate(${it.rot||0})"><rect x="-28" y="-13" width="56" height="26" rx="13" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><path d="M28 -13 L45 0 L28 13 Z" fill="#94a3b8"/><circle cx="-10" cy="0" r="5" fill="#60a5fa"/><circle cx="7" cy="0" r="5" fill="#60a5fa"/>${it.label?T(0,29,it.label,'ts'):''}</g>`,{centered:true});
const RED='#dc2626',GREEN='#059669',BLUE='#0284c7',AMBER='#d97706',PURPLE='#7c3aed',GRAYC='#64748b',DARK='#334155',ORANGE='#f97316',INK='var(--text)';
const FA=(x,y,a,len,color,label,tip,more={})=>({type:'farrow',x,y,a,len,color,label,tip,...more});
const CL=(x,y,r,color='#94a3b8',dash=true,tip)=>({type:'circleline',x,y,r,color,dash,tip});
const LN=(lines,color,width=2.5,dash=false,tip)=>({type:'lines',lines:(Array.isArray(lines[0])&&typeof lines[0][0]==='number')?[lines]:lines,color,width,dash,tip});
const clearAll=(S,u,a=0,b=.24)=>Object.keys(S).forEach(id=>del(S,seg(u,a,b),id));
const arcPts=(cx,cy,r,a1,a2,n=48)=>{const p=[];for(let i=0;i<=n;i++){const a=a1+(a2-a1)*i/n;p.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return p};
const levelScene=(S,u,p)=>{
 add(S,u,p+'rail',{type:'lines',lines:[[[205,330],[455,330]]],color:GRAYC,width:7,tip:'水平放置的内外钢轨截面示意。'});
 add(S,u,p+'railin',{type:'lines',lines:[[[350,330],[430,330]]],color:DARK,width:10,tip:'内轨：靠近圆心的一侧。'});
 add(S,u,p+'railout',{type:'lines',lines:[[[225,330],[305,330]]],color:DARK,width:10,tip:'外轨：远离圆心的一侧。'});
 add(S,u,p+'train',{type:'trainCross',x:315,y:300,rot:0,tip:'沿弯道半径方向看去的火车截面，车身和车轮作为一个整体研究。'});
 add(S,u,p+'centerline',LN([[455,286],[585,286]],'#94a3b8',2,true,'圆心在弯道内侧，图中用虚线表示指向圆心的方向。'));
 add(S,u,p+'center',{type:'solid',x:590,y:286,r:6,fill:DARK,label:'圆心方向',tip:'圆周运动的圆心在弯道内侧。'});
};
const bankScene=(S,u,p,trainY=294)=>{
 const track=[[205,287],[455,350]];
 add(S,u,p+'rail',{type:'lines',lines:[track],color:GRAYC,width:7,tip:'外轨高于内轨的弯道截面；倾角为便于观察作了夸大。'});
 add(S,u,p+'outer',{type:'lines',lines:[[[218,289],[296,304]]],color:DARK,width:10,tip:'外轨较高。'});
 add(S,u,p+'inner',{type:'lines',lines:[[[355,333],[433,348]]],color:DARK,width:10,tip:'内轨较低。'});
 add(S,u,p+'train',{type:'trainCross',x:325,y:trainY,rot:15,tip:'火车沿倾斜轨道转弯。'});
 add(S,u,p+'cl',LN([[455,300],[588,300]],'#94a3b8',2,true,'圆心在右侧，即较低的内轨一侧。'));
 add(S,u,p+'center',{type:'solid',x:594,y:300,r:6,fill:DARK,label:'圆心方向',tip:'向心方向沿水平指向圆心，不沿斜面方向。'});
};
const archRoad=(S,u,p)=>{
 add(S,u,p+'road',LN([arcPts(340,500,260,-Math.PI*5/6,-Math.PI/6)],GRAYC,10,false,'圆弧形拱形桥面。'));
 add(S,u,p+'roadin',LN([arcPts(340,500,247,-Math.PI*5/6,-Math.PI/6)],'var(--surface)',5,false,'桥面内侧边线。'));
 add(S,u,p+'radial',LN([[340,237],[340,496]],'#94a3b8',2,true,'最高点处，圆心在车的正下方。'));
 add(S,u,p+'center',{type:'solid',x:340,y:497,r:5,fill:DARK,label:'圆心',tip:'拱形桥圆弧的圆心。'});
};
const valleyRoad=(S,u,p)=>{
 add(S,u,p+'road',LN([arcPts(340,70,260,Math.PI/6,Math.PI*5/6)],GRAYC,10,false,'圆弧形凹形路面。'));
 add(S,u,p+'roadin',LN([arcPts(340,70,247,Math.PI/6,Math.PI*5/6)],'var(--surface)',5,false,'路面内侧边线。'));
 add(S,u,p+'radial',LN([[340,323],[340,74]],'#94a3b8',2,true,'最低点处，圆心在车的正上方。'));
 add(S,u,p+'center',{type:'solid',x:340,y:74,r:5,fill:DARK,label:'圆心',tip:'凹形路面圆弧的圆心。'});
};

chapter('1 · 火车转弯');
step(12,'火车转弯实际是在做圆周运动。若内外轨一样高，外轨对轮缘的弹力成为向心力的主要来源；火车质量很大，轮缘和外轨容易受损，甚至可能侧翻。',(S,u)=>{
 clearAll(S,u);
 levelScene(S,u,'s1');
 add(S,seg(u,.12,.35),'t11',text(340,50,'内外轨一样高：靠什么转弯？','th','先观察车轮与钢轨的相互作用。'));
 add(S,seg(u,.25,.5),'burst1',{type:'burst',x:282,y:318,r:18,color:ORANGE,tip:'外侧车轮的轮缘挤压外轨。'});
 add(S,seg(u,.34,.58),'flevel',FA(286,309,0,112,RED,'外轨弹力 F','外轨对轮缘的弹力从车轮处出发，指向圆心，是水平轨道时向心力的主要来源。',{lx:430,ly:268}));
 add(S,seg(u,.58,.82),'warn1',text(515,145,'轮缘与外轨挤压过大','th','火车质量大，靠挤压得到向心力很危险。'));
 add(S,seg(u,.66,.9),'warn2',text(515,188,'铁轨和车轮易受损','tm','还可能使火车侧翻。'));
 add(S,seg(u,.78,1),'note1',text(340,485,'向心力是效果力，不是额外的新力','tm','教材强调：不能说物体另外还受一个“向心力”。'));
});
step(13,'把外轨修得略高于内轨，支持力不再竖直，而是斜向弯道内侧。重力 G 与支持力 FN 的合力指向圆心，减轻轮缘与外轨间的挤压。',(S,u)=>{
 clearAll(S,u);
 bankScene(S,u,'s2');
 add(S,seg(u,.08,.28),'t21',text(340,48,'外轨高于内轨（倾角已夸大）','th','圆心在右侧。'));
 const x=325,y=286;
 add(S,seg(u,.25,.45),'g2',FA(x,y,Math.PI/2,72,INK,'重力 G','重力从火车整体出发，竖直向下。',{lx:285,ly:338}));
 add(S,seg(u,.35,.58),'n2',FA(x,y,-Math.PI/2+Math.atan2(63,250),80,BLUE,'支持力 Fₙ','铁轨对火车的支持力垂直于轨道面，斜向弯道内侧。',{lx:404,ly:221}));
 add(S,seg(u,.58,.82),'r2',FA(x,y,0,42,RED,'合力 F','重力与支持力的合力水平指向圆心，提供向心力。',{lx:383,ly:264,width:4}));
 add(S,seg(u,.7,.9),'note2',text(525,155,'力都从火车出发','tm','受力分析的对象是火车。'));
 add(S,seg(u,.78,1),'note3',text(525,198,'合力指向圆心','th','这就是火车转弯所需的向心力。'));
});
step(13,'修铁路时按弯道半径 r 和规定速度 v 选择高度差。理想情况下 tanθ=v²/(rg)；速度偏离规定值时，轮缘与轨道间的挤压又会明显增大。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'t31',text(340,48,'速度与倾角要匹配','th','θ 是轨道面与水平面的夹角。'));
 add(S,seg(u,.12,.34),'f31',{type:'bigtext',x:340,y:103,s:'tanθ = v²/(rg)',size:26,tip:'由水平方向 Nsinθ=mv²/r、竖直方向 Ncosθ=mg 联立得到。'});
 const mini=(cx,lab,sub,col,tip)=>{
  add(S,seg(u,.25,.48),'p'+cx,box(cx-88,174,176,220,'frame','',tip));
  add(S,seg(u,.32,.52),'tr'+cx,LN([[cx-58,310],[cx+58,339]],GRAYC,5,false,'倾斜轨道示意。'));
  add(S,seg(u,.38,.58),'tm'+cx,{type:'trainCross',x:cx,y:299,rot:13,tip:'火车截面。'});
  add(S,seg(u,.5,.72),'lb'+cx,text(cx,418,lab,'th',tip));
  add(S,seg(u,.58,.82),'sb'+cx,text(cx,448,sub,'tm',tip));
  if(col)add(S,seg(u,.65,.9),'bb'+cx,{type:'burst',x:cx+(lab==='太快'?-46:46),y:326,r:14,color:col,tip:'速度不合适时轮缘与钢轨挤压增大。'});
 };
 mini(155,'太慢','内轨受挤压',ORANGE,'速度小于规定值时，火车有向低处内侧滑的趋势，内轨受挤压。');
 mini(340,'合适 v₀','几乎不挤压',null,'按规定速度行驶时，所需向心力几乎完全由重力与支持力的合力提供。');
 mini(525,'太快','外轨受挤压',ORANGE,'速度大于规定值时，需要更大的向心力，外侧轮缘挤压外轨。');
 add(S,seg(u,.78,1),'n31',text(340,500,'轮缘挤压只应很小，不能把它当成正常设计方案','tm','这正是要合理选择内外轨高度差的原因。'));
});

chapter('2 · 汽车过拱形桥和凹形路面');
step(12,'汽车过拱形桥也可看作圆周运动。在最高点，圆心在车的正下方；重力向下，桥面支持力向上，它们的合力向下，提供向心力。',(S,u)=>{
 clearAll(S,u);
 archRoad(S,u,'s4');
 add(S,seg(u,.08,.28),'t41',text(340,48,'拱形桥最高点','th','把汽车看作质点，分析竖直方向受力。'));
 add(S,seg(u,.15,.4),'car4',{type:'carSide',x:340,y:224,rot:0,tip:'汽车通过拱形桥最高点。'});
 add(S,seg(u,.28,.5),'v4',FA(372,205,0,62,GREEN,'速度 v','最高点的速度沿切线方向，近似水平。',{lx:424,ly:193}));
 add(S,seg(u,.42,.62),'g4',FA(330,214,Math.PI/2,84,INK,'G=mg','重力从汽车出发，竖直向下。',{lx:292,ly:282}));
 add(S,seg(u,.52,.72),'n4',FA(346,214,-Math.PI/2,56,BLUE,'Fₙ','桥面对汽车的支持力从汽车出发，竖直向上。',{lx:390,ly:166}));
 add(S,seg(u,.72,.92),'c4',FA(362,214,Math.PI/2,45,RED,'合力','mg 与 Fₙ 的合力向下，指向圆心。',{lx:408,ly:256,width:4}));
 add(S,seg(u,.82,1),'e4',text(520,120,'mg − Fₙ = mv²/r','th','最高点向心方向竖直向下。'));
});
step(13,'速度越大，需要的向心力越大，桥面对车的支持力越小，汽车对桥的压力也越小。教材练习：m=800 kg、r=50 m、v=5 m/s 时，压力为 7600 N。',(S,u)=>{
 clearAll(S,u);
 archRoad(S,u,'s5');
 add(S,seg(u,.08,.28),'t51',text(340,48,'速度增大，压力减小','th','压力与支持力是一对作用力和反作用力，大小相等。'));
 add(S,seg(u,.12,.35),'car5',{type:'carSide',x:340,y:224,rot:0,tip:'教材练习中的小汽车：m=800 kg。'});
 add(S,seg(u,.35,.58),'g5',FA(330,214,Math.PI/2,84,INK,'mg=8000 N','m=800 kg，g 取 10 m/s²，所以 mg=8000 N。',{lx:262,ly:284}));
 add(S,seg(u,.46,.68),'n5',FA(350,214,-Math.PI/2,76,BLUE,'Fₙ=7600 N','v=5 m/s、r=50 m 时，桥面对车的支持力为7600 N。',{lx:422,ly:158}));
 add(S,seg(u,.62,.82),'calc5a',text(525,116,'m = 800 kg','tm','教材练习数值。'));
 add(S,seg(u,.68,.86),'calc5b',text(525,156,'r = 50 m，v = 5 m/s','tm','教材练习数值。'));
 add(S,seg(u,.74,.92),'calc5c',text(525,198,'mv²/r = 400 N','tm','800×5²÷50=400。'));
 add(S,seg(u,.82,1),'calc5d',text(525,240,'Fₙ′ = 8000−400 = 7600 N','th','汽车对桥的压力大小等于桥面对车的支持力。'));
 add(S,seg(u,.88,1),'calc5e',text(570,286,'比重力小 400 N','tm','所以车中人会有“变轻”的感觉。'));
});
step(13,'若速度继续增大，到达 v=√(gr) 时支持力恰好为 0；再快，重力不足以让汽车沿桥面圆弧转弯，汽车会离开桥面。r=50 m、g=10 m/s² 时临界速度约 22.4 m/s。',(S,u)=>{
 clearAll(S,u);
 archRoad(S,u,'s6');
 add(S,seg(u,.08,.28),'t61',text(340,48,'什么时候会腾空？','th','临界状态：桥面对车的支持力 Fₙ=0。'));
 const q=clamp((u-.3)/.55),xx=340+95*q,yy=224+8*q*q;
 const slope=16*q/95,rot=Math.atan(slope)*180/Math.PI;
 const fly=[];for(let k=0;k<=30;k++){const f=k/30,dx=95*f;fly.push([340+dx,224+8*f*f])}
 add(S,seg(u,.16,.42),'path6',LN([fly],PURPLE,3,true,'离开桥面后的理想抛体路线示意；相对桥面向上分离。'));
 add(S,seg(u,.16,.45),'car6',{type:'carSide',x:xx,y:yy,rot,tip:'速度过大时，汽车离开桥面；路线为理想化示意。'});
 add(S,seg(u,.35,.58),'g6',FA(xx,yy,Math.PI/2,74,INK,'mg','临界时仍受重力，重力指向圆心。',{lx:xx-48,ly:yy+48}));
 add(S,seg(u,.5,.72),'zero6',text(565,125,'Fₙ = 0','th','桥面对车没有支持力。'));
 add(S,seg(u,.6,.82),'eq6',{type:'bigtext',x:565,y:178,s:'v = √(gr)',size:24,tip:'由 mg=mv²/r 得到。'});
 add(S,seg(u,.72,.94),'num6',text(565,224,'√(10×50) ≈ 22.4 m/s','tm','教材练习中 r=50 m。'));
 add(S,seg(u,.82,1),'warn6',text(565,282,'更快就会离开桥面','th','不能把桥面当成能向下拉住车的约束。'));
});
step(12,'汽车通过凹形路面最低点时，圆心在车的正上方。支持力向上且大于重力，满足 FN−mg=mv²/r，所以车对地面的压力比车的重力大。',(S,u)=>{
 clearAll(S,u);
 valleyRoad(S,u,'s7');
 add(S,seg(u,.08,.28),'t71',text(340,48,'凹形路面最低点','th','圆心方向变为竖直向上。'));
 add(S,seg(u,.16,.38),'car7',{type:'carSide',x:340,y:310,rot:0,tip:'汽车通过凹形路面最低点。'});
 add(S,seg(u,.32,.52),'v7',FA(372,290,0,62,GREEN,'v','最低点速度沿切线方向，近似水平。',{lx:438,ly:282}));
 add(S,seg(u,.44,.64),'g7',FA(330,300,Math.PI/2,60,INK,'mg','重力从汽车出发，竖直向下。',{lx:294,ly:310}));
 add(S,seg(u,.54,.76),'n7',FA(346,300,-Math.PI/2,100,BLUE,'Fₙ','支持力从汽车出发，竖直向上，且大于重力。',{lx:411,ly:179,width:4}));
 add(S,seg(u,.74,.92),'c7',FA(362,300,-Math.PI/2,38,RED,'合力','向上的合力指向圆心，提供向心力。',{lx:446,ly:221}));
 add(S,seg(u,.82,1),'eq7',text(515,130,'Fₙ − mg = mv²/r','th','所以 Fₙ 大于 mg。'));
 add(S,seg(u,.88,1),'note7',text(515,176,'压力比重大','tm','车对地面的压力也大于车的重力。'));
});

chapter('3 · 航天器中的失重');
step(13,'以绕地球做匀速圆周运动的飞船舱内航天员为研究对象。近地轨道高度为 100～200 km 时，轨道半径近似等于地球半径 R，航天员的受力可写成 mg−FN=mv²/R。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'t81',text(340,48,'航天器为什么也会“像过拱桥”？','th','仍用圆周运动的受力分析。'));
 const cx=225,cy=285,R=92,orb=155,aa=-Math.PI/2+u*Math.PI*1.1;
 add(S,seg(u,.1,.32),'earth8',{type:'solid',x:cx,y:cy,r:R,fill:'#2563eb',tip:'地球。蓝色圆盘是示意，不按真实比例。'});
 add(S,seg(u,.16,.38),'orbit8',CL(cx,cy,orb,'#94a3b8',true,'飞船绕地球做圆周运动的轨道。'));
 const x=cx+orb*Math.cos(aa),y=cy+orb*Math.sin(aa),rot=(aa+Math.PI/2)*180/Math.PI;
 add(S,seg(u,.28,.52),'ship8',{type:'rocket',x,y,rot,tip:'绕地球做匀速圆周运动的宇宙飞船。'});
 add(S,seg(u,.36,.54),'ast8',{type:'solid',x,y,r:6,fill:PURPLE,tip:'舱内航天员。方程的研究对象是航天员。'});
 add(S,seg(u,.45,.66),'g8',FA(x,y,aa+Math.PI,52,RED,null,'地球引力从航天员出发，指向地心，也指向圆心。',{width:4}));
 add(S,seg(u,.58,.8),'eq8a',text(520,135,'mg − Fₙ = mv²/R','th','对舱内航天员列向心方向方程。'));
 add(S,seg(u,.68,.88),'eq8b',text(520,184,'Fₙ = m(g − v²/R)','tm','整理后可见：速度越大，支持力越小。'));
 add(S,seg(u,.78,1),'note8',text(520,250,'高度 100～200 km 时','tm','轨道半径近似等于地球半径 R。'));
 add(S,seg(u,.86,1),'note8b',text(520,292,'引力近似仍为 mg','th','并没有“摆脱地球引力”。'));
 add(S,seg(u,.88,1),'legend8',text(225,492,'蓝色圆盘：地球；小舱内紫点：航天员','ts','图中尺寸不按真实比例。'));
});
step(12,'当 v=√(Rg) 时，座舱对航天员的支持力 FN=0，航天员处于完全失重状态。地球引力仍然存在，只是恰好全部用来提供圆周运动所需的向心力。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'t91',text(340,48,'完全失重：不是“没有重力”','th','教材特别强调这是错误说法。'));
 add(S,seg(u,.1,.3),'cabin9',box(185,120,310,270,'frame','','飞船座舱内部示意。'));
 add(S,seg(u,.16,.34),'cabwall',LN([[205,370],[475,370]],GRAYC,5,false,'座舱地板。完全失重时，航天员不压地板。'));
 const bob=8*Math.sin(u*Math.PI*2);
 add(S,seg(u,.3,.52),'ast9',{type:'solid',x:310,y:245+bob,r:22,fill:PURPLE,inlabel:'人',tip:'航天员漂浮在座舱中，不与座椅或地板挤压。'});
 add(S,seg(u,.38,.58),'pen9',{type:'solid',x:410,y:210-bob,r:7,fill:AMBER,label:'笔',tip:'松开手的笔也漂浮。'});
 add(S,seg(u,.48,.68),'zero9',{type:'bigtext',x:585,y:145,s:'Fₙ = 0',size:26,tip:'座舱对航天员的支持力为 0。'});
 add(S,seg(u,.58,.78),'eq9',text(585,198,'v = √(Rg)','th','由 mg=mv²/R 得到。'));
 add(S,seg(u,.68,.86),'grav9',FA(310,245+bob,Math.PI/2,58,RED,'mg','地球引力仍然存在，方向指向地心。',{lx:267,ly:293+bob}));
 add(S,seg(u,.78,1),'note9',text(340,470,'引力全部提供向心力，人和飞船一起下落般地绕地球运动','tm','任何关闭发动机且不受阻力的飞行器内部都可看作完全失重环境。'));
});

chapter('4 · 离心运动');
step(13,'做圆周运动的物体由于惯性总有沿切线飞出去的倾向。若向心力突然消失，物体沿切线运动；若合力不足以提供所需向心力，物体会逐渐远离圆心，这就是离心运动。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'t101',text(340,48,'合力消失或不足：分成两种情况','th','两种情况有一个共同点：脱离瞬间速度都不能突变，轨迹必须与原来的圆相切。'));
 add(S,seg(u,.08,.3),'panel10a',box(55,100,260,330,'frame','','第一种情况：向心力突然消失。'));
 add(S,seg(u,.08,.3),'panel10b',box(355,100,260,330,'frame','','第二种情况：合力不足以提供所需向心力。'));
 add(S,seg(u,.18,.4),'head10a',text(185,128,'① 向心力突然消失','th','此时不再存在指向圆心的拉力或摩擦力。'));
 add(S,seg(u,.18,.4),'head10b',text(495,128,'② 合力不足','th','仍有指向圆心的合力，但小于所需向心力。'));
 const cy=285,R=72,aa=-Math.PI/2;
 const cx1=185,cx2=495,x1=cx1,y1=cy-R,x2=cx2,y2=cy-R;
 add(S,seg(u,.16,.36),'orbit10a',CL(cx1,cy,R,'#94a3b8',true,'原来的圆周轨道。'));
 add(S,seg(u,.16,.36),'orbit10b',CL(cx2,cy,R,'#94a3b8',true,'原来的圆周轨道。'));
 add(S,seg(u,.2,.38),'cen10a',{type:'solid',x:cx1,y:cy,r:5,fill:DARK,tip:'圆心。'});
 add(S,seg(u,.2,.38),'cen10b',{type:'solid',x:cx2,y:cy,r:5,fill:DARK,tip:'圆心。'});
 add(S,seg(u,.24,.44),'obj10a',{type:'solid',x:x1,y:y1,r:13,fill:AMBER,tip:'原来做圆周运动的物体。'});
 add(S,seg(u,.24,.44),'obj10b',{type:'solid',x:x2,y:y2,r:13,fill:AMBER,tip:'原来做圆周运动的物体。'});
 /* 左：力消失后保持脱离瞬间的切向速度，沿直线运动。 */
 add(S,seg(u,.38,.58),'vt10a',FA(x1,y1,0,62,GREEN,'v','脱离瞬间速度沿原圆切线，方向不能突变。',{lx:x1+35,ly:y1-18}));
 add(S,seg(u,.48,.68),'tan10a',LN([[[x1+18,y1],[x1+112,y1]]],GREEN,3,true,'向心力消失后，物体沿切线做直线运动。'));
 add(S,seg(u,.68,.86),'lab10a',text(185,386,'沿切线直线飞出','tm','绿色轨迹在脱离点与原圆相切。'));
 /* 右：合力仍指向圆心但不足，轨迹从同一切线开始，弯曲程度比原圆小，于是逐渐远离圆心。 */
 add(S,seg(u,.42,.62),'vt10b',FA(x2,y2,0,56,GREEN,'v','脱离瞬间速度仍沿原圆切线。',{lx:x2+32,ly:y2-18}));
 add(S,seg(u,.48,.68),'fin10b',FA(x2,y2,Math.PI/2,44,RED,'F < mω²r','实际合力从物体出发、指向圆心，但大小不够。',{lx:x2-66,ly:y2+32}));
 const spiral=[];for(let k=0;k<=30;k++){const f=k/30,a=aa+f*1.1,rr=R+45*f*f;spiral.push([cx2+rr*Math.cos(a),cy+rr*Math.sin(a)])}
 add(S,seg(u,.58,.82),'sp10b',LN([spiral],PURPLE,3,true,'半径随转角逐渐增大；在起点半径变化率为 0，因此轨迹与原圆相切。'));
 add(S,seg(u,.72,.9),'lab10b',text(495,386,'从同一切线开始，逐渐远离圆心','tm','紫色轨迹在脱离点也与原圆相切。'));
 add(S,seg(u,.82,1),'note10',text(340,475,'这不是多受一个“离心力”，而是原有的向心作用消失或不足','tm','惯性使物体保持脱离瞬间的速度；速度不能突然改变方向。'));
});
step(13,'离心运动有很多应用：洗衣机脱水时，水所需向心力不足，就从漏水孔被甩出；离心机可分离血浆和红细胞；工业上还可用离心制管技术制造钢管和水泥管。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'t111',text(340,48,'离心运动的应用','th','关键都是“附着或约束提供的向心力不足”。'));
 const cx=205,cy=285,R=102;
 add(S,seg(u,.1,.32),'drumout',CL(cx,cy,R,GRAYC,false,'洗衣机脱水筒筒壁，上面有许多漏水孔。'));
 add(S,seg(u,.12,.34),'drumin',CL(cx,cy,R-15,'#94a3b8',true,'衣服贴近筒壁做圆周运动。'));
 for(let k=0;k<10;k++){const a=k*Math.PI/5+.18,hx=cx+R*Math.cos(a),hy=cy+R*Math.sin(a);
  add(S,seg(u,.2,.42),'hole'+k,{type:'solid',x:hx,y:hy,r:3,fill:DARK,tip:'筒壁上的漏水孔。'});
 }
 for(let k=0;k<5;k++){const a=k*Math.PI*2/5+.18,hole=[cx+R*Math.cos(a),cy+R*Math.sin(a)],ta=a+Math.PI/2;
  const path=[];
  for(let j=0;j<=10;j++){const q=j/10,aa=a-.38*(1-q),rr=R-(R-68)*(1-q)*(1-q);path.push([cx+rr*Math.cos(aa),cy+rr*Math.sin(aa)])}
  path.push([hole[0]+86*Math.cos(ta),hole[1]+86*Math.sin(ta)]);
  const f=clamp((u-.35)/.55),pt=pointOnPath(path,Math.min(f,.999));
  add(S,seg(u,.34,.88),'wp'+k,LN([path],BLUE,1.8,true,'水滴路线示意：在筒内逐渐远离圆心，到达漏水孔时速度沿切线；出孔后沿切线飞出。'));
  add(S,seg(u,.35,.9),'drop'+k,{type:'solid',x:pt[0],y:pt[1],r:4.5,fill:BLUE,tip:'水滴从对准的漏水孔飞出。出孔瞬间速度沿切线，不是被沿半径的“离心力”推出。'});
 }
 add(S,seg(u,.5,.78),'tanglab11',text(205,470,'水滴出孔后沿切线飞出','tm','不是沿半径被“离心力”推出去。'));
 const sa=Math.PI*1.15,sx=cx+R*Math.cos(sa),sy=cy+R*Math.sin(sa);
 add(S,seg(u,.34,.55),'spin11',FA(sx,sy,sa+Math.PI/2,48,AMBER,'转动方向','切向箭头表示脱水筒转动方向。',{lx:cx,ly:cy+5}));
 add(S,seg(u,.55,.75),'app11a',text(520,135,'洗衣机脱水','th','水从漏水孔甩出。'));
 add(S,seg(u,.64,.82),'app11b',text(520,185,'医用离心机','th','分离血浆和红细胞。'));
 add(S,seg(u,.73,.9),'app11c',text(520,235,'离心制管','th','制造无缝钢管、水泥管。'));
 add(S,seg(u,.82,1),'app11d',text(520,300,'不是水被“离心力”推出','tm','是原有约束不足以维持圆周运动。'));
});
step(13,'离心运动也会带来危害。教材练习：汽车质量 2000 kg，弯道半径 50 m，车速 72 km/h 即 20 m/s，需要向心力 16000 N，大于最大静摩擦力 14000 N，所以会侧滑。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.25),'t121',text(340,48,'弯道侧滑：合力不够','th','水平路面上，静摩擦力提供向心力。'));
 const cx=215,cy=282,R=112,aa=-Math.PI/2+.2,x=cx+R*Math.cos(aa),y=cy+R*Math.sin(aa);
 add(S,seg(u,.1,.3),'curve12',CL(cx,cy,R,'#94a3b8',true,'汽车原打算通过的圆形弯道，俯视示意。'));
 add(S,seg(u,.14,.34),'cen12',{type:'solid',x:cx,y:cy,r:5,fill:DARK,label:'圆心',tip:'弯道圆心。'});
 add(S,seg(u,.24,.44),'car12',{type:'solid',x,y,r:15,fill:ORANGE,tip:'汽车，俯视示意。'});
 add(S,seg(u,.38,.58),'fri12',FA(x,y,aa+Math.PI,57,BLUE,'最大静摩擦','静摩擦力从汽车出发，指向圆心；它有最大值。',{lx:x-70,ly:y-35}));
 add(S,seg(u,.48,.68),'v12',FA(x,y,aa+Math.PI/2,65,GREEN,'v=20 m/s','72 km/h 换算为 20 m/s。',{lx:x+72,ly:y+20}));
 const skid=[];for(let k=0;k<=24;k++){const f=k/24,a=aa+f*.75,rr=R+92*f*f;skid.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)])}
 add(S,seg(u,.58,.8),'skid12',LN([skid],RED,4,true,'所需向心力超过最大静摩擦力，汽车做离心运动而侧滑。'));
 add(S,seg(u,.64,.84),'calc12a',text(520,122,'需要 mv²/r','tm','m=2000 kg，r=50 m。'));
 add(S,seg(u,.7,.88),'calc12b',text(520,168,'2000×20²÷50 = 16000 N','th','所需向心力。'));
 add(S,seg(u,.78,.96),'calc12c',text(520,222,'最大静摩擦力 14000 N','tm','教材练习数值。'));
 add(S,seg(u,.86,1),'calc12d',text(520,278,'16000 > 14000：会侧滑','th','因此弯道必须限速；高速砂轮、飞轮也不能超过允许转速。'));
});
step(14,'回顾：转弯或过桥时，先看圆心在哪里，再分析真实的重力、支持力、摩擦力或引力；它们的合力提供向心力。支持力减小可能带来失重感，合力消失或不足则会出现离心运动。',(S,u)=>{
 clearAll(S,u);
 add(S,seg(u,0,.22),'t131',text(340,52,'生活中的圆周运动：抓住“圆心”和“合力”','th','这是本节所有情境的共同方法。'));
 const card=(x,y,w,h,title,body,tip,k)=>{
  add(S,seg(u,k,k+.18),'cp'+x+y,box(x-w/2,y-h/2,w,h,'fill-gray','',tip));
  add(S,seg(u,k+.06,k+.24),'ct'+x+y,text(x,y-16,title,'th',tip));
  add(S,seg(u,k+.12,k+.3),'cb'+x+y,text(x,y+15,body,'tm',tip));
 };
 card(170,150,270,82,'火车转弯','tanθ = v²/(rg)','外轨高于内轨，重力与支持力的合力提供向心力。',.12);
 card(500,150,270,82,'拱桥最高点','mg − Fₙ = mv²/r','速度越大，支持力和压力越小；临界时 Fₙ=0。',.26);
 card(170,275,270,82,'凹形最低点','Fₙ − mg = mv²/r','支持力大于重力，车对地面的压力也更大。',.4);
 card(500,275,270,82,'航天器失重','Fₙ = 0，引力仍存在','引力全部提供向心力，并非离地球太远而没有引力。',.54);
 add(S,seg(u,.66,.84),'sum13',text(340,390,'离心运动：向心力消失，或合力不足以提供 mv²/r','th','应用它，也要防止它造成事故。'));
 add(S,seg(u,.78,1),'go13',text(340,470,'到下面的实验台调速度，亲眼看着支持力变小、归零、汽车飞离桥面','tm','也可以切换凹形路面，比较最低点压力变化。'));
});
