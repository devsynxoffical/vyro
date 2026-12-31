// Booking: a cinema hall. Tap a seat, see the screen from it, book it.
// From the Fanous Cinema demo, set in VYRO colours and fitted into the page.
window.Play = window.Play || {};
Play.cinema = {
  title: 'Book a cinema seat',
  async start(stage, ui) {
    await LIB(THREE_URL);
const T=THREE,PI=Math.PI,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,st={m:'hall',seat:null,v:'eye'};
const ren=new T.WebGLRenderer({antialias:true,alpha:true}),cv=ren.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','3D cinema hall. Tap a seat to see its view. Arrow keys move between seats.');
const tipEl=document.createElement('div');tipEl.className='tip';tipEl.hidden=true;stage.append(cv,tipEl);
const CZ=-36,rows=[],seats=[];
for(let i=0;i<10;i++){const vip=i>7,z=vip?-6+8*1.15+.35+(i-8)*1.75:-6+i*1.15,y=i*.34,r=z-CZ,sp=vip?1.12:.62,bl=vip?[2,4,2]:[4,8,4],tot=bl.reduce((a,b)=>a+b)*sp+2.2;
  rows.push({r,y,z,vip});let x=-tot/2,k=1;bl.forEach((c,b)=>{for(let j=0;j<c;j++){const a=(x+sp/2)/r;seats.push({row:i,L:'ABCDEFGHJK'[i],k:k,id:'ABCDEFGHJK'[i]+k,b,vip,a,x:r*Math.sin(a),y,z:CZ+r*Math.cos(a),edge:(b===0&&j===c-1)||(b===1&&(j===0||j===c-1))||(b===2&&j===0)});x+=sp;k++}x+=1.1})}
for(const s of seats){const d=Math.hypot(s.x,s.z+15),off=Math.abs(Math.atan2(s.x,s.z+15));s.dist=d;
  s.view=Math.max(18,Math.min(99,99-Math.max(0,12.5-d)*7-Math.max(0,d-16)*2.4-off*62));
  s.sound=Math.max(30,97-Math.abs(d-14.5)*3.4-Math.abs(s.x)*3.2);s.exit=Math.min(98,22+s.row*7+(s.edge?14:0));}
function fill(){let sd=29;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)rnd();
  let run=false;for(const s of seats){const p=.1+s.view/100*.38;run=rnd()<(run?p+.12:p*.42);s.busy=run}}
const price=s=>s.vip?'OMR 5':s.row<2?'OMR 2.5':'OMR 3';
const by=id=>seats.find(s=>s.id===id);
let world=null;
/* the words and buttons under the hall */
function show(){const s=by(st.seat),done=st.m==='done';
  if(st.m==='hall'||!s){ui.say('Tap any free seat to see the film from it.');ui.controls('<button class="line" data-s="best">Find me the best view</button>');return}
  ui.say(done?'Seat {id} is yours. Enjoy the film. This is a demo, so nothing was really booked.':s.vip?'VIP seat {id}, {p}. Drag to look around.':'Seat {id}, {p}. Drag to look around.',{id:s.id,p:price(s)});
  ui.controls(`<div class="bars">${[['View',s.view],['Sound',s.sound],['Easy exit',s.exit]].map(([a,v])=>`<div>${a}<i style="--v:${Math.round(v)}%" role="img" aria-label="${Math.round(v)} / 100"></i></div>`).join('')}</div>${done?'':'<button class="btn" data-s="ok">Book this seat</button>'}<button class="line" data-s="back">${done?'Book another':'All seats'}</button>`)}
function go(m){st.m=m;tipEl.hidden=true;show();world&&world.move()}
function sit(s){if(!s||s.busy)return;st.seat=s.id;Sound.string(.2+s.row/14,.6);go('seat')}
ui.root.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;if(k==='back')go('hall');if(k==='ok'){Sound.chord();go('done')}if(k==='best')sit(seats.filter(s=>!s.busy).sort((a,b)=>b.view+b.sound-a.view-a.sound)[0])};
function step(d){const s=by(st.seat)||by('F8'),c=seats.filter(q=>q!==s&&!q.busy&&(d==='r'?q.row===s.row&&q.x>s.x:d==='l'?q.row===s.row&&q.x<s.x:d==='f'?q.row<s.row:q.row>s.row)).sort((a,b)=>Math.abs(a.row-s.row)*9+Math.abs(a.x-s.x)-Math.abs(b.row-s.row)*9-Math.abs(b.x-s.x))[0];sit(c)}
fill();
ren.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<820?1.6:2));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const sc=new T.Scene();const cam=new T.PerspectiveCamera(45,1,.08,200);
const C=c=>new T.Color(c),V=(x,y,z)=>new T.Vector3(x,y,z),mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o}),glowM=(color,o={})=>new T.MeshBasicMaterial({color,...o});
const add=(g,m,p=sc,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function soft(g){if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=g.attributes.normal,m={},o=new Float32Array(n.array.length),K=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2000)).join();
  for(let i=0;i<p.count;i++)(m[K(i)]??=[]).push(i);for(const k in m)for(const i of m[k]){const a=V(n.getX(i),n.getY(i),n.getZ(i)),s=V(0,0,0),seen=[];for(const j of m[k]){const b=V(n.getX(j),n.getY(j),n.getZ(j));if(a.dot(b)>.55&&!seen.some(q=>q.dot(b)>.999)){seen.push(b);s.add(b)}}s.normalize();o.set([s.x,s.y,s.z],i*3)}
  g.setAttribute('normal',new T.BufferAttribute(o,3));return g}
function rb(w,h,d,r=.04){const b=Math.min(r,w/2.2,h/2.2,d/2.2),W=w-2*b,H=h-2*b,q=Math.min(b,.05),s=new T.Shape(),x=-W/2,y=-H/2;s.moveTo(x+q,y);s.lineTo(x+W-q,y);s.quadraticCurveTo(x+W,y,x+W,y+q);s.lineTo(x+W,y+H-q);s.quadraticCurveTo(x+W,y+H,x+W-q,y+H);s.lineTo(x+q,y+H);s.quadraticCurveTo(x,y+H,x,y+H-q);s.lineTo(x,y+q);s.quadraticCurveTo(x,y,x+q,y);
  return soft(new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:4}).translate(0,0,-(d-2*b)/2))}
function merge(L){const P=[],N=[],K=[];for(let[g,c]of L){if(g.index)g=g.toNonIndexed();const k=C(c);for(const v of g.attributes.position.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(let i=0;i<g.attributes.position.count;i++)K.push(k.r,k.g,k.b)}
  const o=new T.BufferGeometry();[['position',P],['normal',N],['color',K]].forEach(([n,a])=>o.setAttribute(n,new T.Float32BufferAttribute(a,3)));return o}

/* القاعة */
const HW=8.4,HT=9.6,BK=9.4;
const carpet=mat('#2a1252',{roughness:.95}),wallC=mat('#3b2568'),slat=mat('#533689');
add(new T.BoxGeometry(HW*2,.1,30),carpet,sc,0,-.05,-5);
const arc=(r0,r1,h)=>{const A=.27,n=30,p=[];for(let i=0;i<=n;i++){const a=-A+2*A*i/n;p.push(new T.Vector2(r0*Math.sin(a),-(CZ+r0*Math.cos(a))))}for(let i=n;i>=0;i--){const a=-A+2*A*i/n;p.push(new T.Vector2(r1*Math.sin(a),-(CZ+r1*Math.cos(a))))}return new T.ExtrudeGeometry(new T.Shape(p),{depth:h,bevelEnabled:false}).rotateX(-PI/2)};
const strip=glowM('#b67cc4');
rows.forEach((q,i)=>{if(!i)return;const f=q.r-(q.vip?1.12:.62);add(arc(f,BK+3-CZ,q.y),carpet);add(arc(f-.012,f+.03,.025),strip,sc,0,q.y-.012,0,false)});
const sides=new T.Group();sc.add(sides);
for(const s of[-1,1]){add(new T.BoxGeometry(.2,HT,30),wallC,sides,s*(HW+.1),HT/2,-5);
  const g=new T.BoxGeometry(.16,HT-2.4,.16),n=74,im=new T.InstancedMesh(g,slat,n);for(let i=0;i<n;i++)im.setMatrixAt(i,new T.Matrix4().makeTranslation(s*(HW-.06),HT/2+.6,-13.5+i*.31));sides.add(im);
  for(let i=0;i<5;i++){const z=-9+i*4;add(rb(.14,1.5,.34,.06),glowM('#eec4ea'),sides,s*(HW-.2),4.2,z,false);const l=new T.PointLight('#e59be0',5,7,1.4);l.position.set(s*(HW-1),4.2,z);if(i%2===0){sides.add(l);(sides.userData.l??=[]).push(l)}}}
const shell=new T.Group();sc.add(shell);
add(new T.BoxGeometry(HW*2,HT,.2),wallC,shell,0,HT/2,BK+1.8);add(new T.BoxGeometry(HW*2,.2,32),mat('#1f1440'),shell,0,HT,-4,false);
{const im=new T.InstancedMesh(new T.CircleGeometry(.045,10).rotateX(PI/2),glowM('#ffe2c4'),120);for(let i=0;i<120;i++)im.setMatrixAt(i,new T.Matrix4().makeTranslation(Math.sin(i*12.9)*7.6,HT-.12,-9+((i*7.31)%19)));shell.add(im);add(rb(1.2,.6,.5,.08),mat('#17102e'),shell,0,7.9,BK+1.4)}
/* المسرح والستارة */
add(new T.BoxGeometry(HW*2,.9,5.6),mat('#3a1a78',{roughness:.35}),sc,0,.45,-13);add(new T.BoxGeometry(HW*2,.05,.05),strip,sc,0,.9,-10.18,false);
add(new T.BoxGeometry(HW*2,HT,.2),mat('#150c2b'),sc,0,HT/2,-15.9);
const drape=(w,h,f)=>{const g=new T.PlaneGeometry(w,h,Math.round(w*22),1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*f)*.16+Math.sin(p.getX(i)*f*.37)*.07);g.computeVertexNormals();return g};
const velvet=mat('#6c2168',{side:T.DoubleSide,roughness:.7}),dr=[-1,1].map(s=>add(drape(3,7.6,11),velvet,sc,s*8.2,4.7,-10.9)),val=add(drape(HW*2,1.5,8),velvet,sc,0,8.9,-10.8);
/* الشاشة */
const SW=1024,SH=436,scC=document.createElement('canvas');scC.width=SW;scC.height=SH;const sx=scC.getContext('2d'),scT=new T.CanvasTexture(scC);scT.colorSpace=T.SRGBColorSpace;
const screen=add(new T.PlaneGeometry(13.4,5.7),glowM('#fff',{map:scT}),sc,0,4.9,-15.2,false),frameS=add(new T.BoxGeometry(13.8,6.1,.1),mat('#08050f'),sc,0,4.9,-15.3,false);
const R=(i,k=1)=>{const v=Math.sin(i*127.1*k)*43758.5;return v-Math.floor(v)};
function film(t){const c=sx,g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,'#0c1c4a');g.addColorStop(.6,'#2f4f8f');g.addColorStop(1,'#f0a27c');c.fillStyle=g;c.fillRect(0,0,SW,SH);
  c.fillStyle='#fff';for(let i=0;i<70;i++){c.globalAlpha=.35+.5*Math.abs(Math.sin(t+i));c.fillRect(R(i)*SW,R(i,2)*170,2.2,2.2)}c.globalAlpha=1;
  const m=c.createRadialGradient(700,130,10,700,130,190);m.addColorStop(0,'#ffeecb88');m.addColorStop(1,'#ffeecb00');c.fillStyle=m;c.fillRect(480,0,440,330);c.fillStyle='#fff1d2';c.beginPath();c.arc(700,130,58,0,7);c.fill();
  c.fillStyle='#283a72';c.beginPath();c.moveTo(0,270);[[90,205],[180,238],[290,180],[400,246],[520,270]].forEach(p=>c.lineTo(...p));c.fill();
  const w=c.createLinearGradient(0,268,0,SH);w.addColorStop(0,'#d98f7c');w.addColorStop(.2,'#3c5b98');w.addColorStop(1,'#0b1a40');c.fillStyle=w;c.fillRect(0,268,SW,SH);
  for(let i=0;i<34;i++){const y=274+i*4.8,l=28+R(i)*70+i*2;c.fillStyle=`rgba(255,238,203,${.5-i*.012})`;c.fillRect(700-l/2+Math.sin(t*1.4+i)*9,y,l,2.4)}
  const bx=((t*13)%1300)-130,by=296+Math.sin(t*1.1)*4;c.save();c.translate(bx,by);c.rotate(Math.sin(t*.9)*.025);c.scale(1.35,1.35);c.fillStyle='#1b1030';c.beginPath();c.moveTo(-88,-14);c.quadraticCurveTo(-50,26,30,22);c.quadraticCurveTo(80,18,112,-26);c.quadraticCurveTo(40,-4,-88,-14);c.fill();
  c.fillRect(6,-150,4,150);c.fillStyle='#fbe3c6';c.beginPath();c.moveTo(-62,-34);c.quadraticCurveTo(-10,-60,62,-176);c.quadraticCurveTo(74,-90,48,-26);c.quadraticCurveTo(0,-14,-62,-34);c.fill();c.fillStyle='#f3b98f';c.beginPath();c.moveTo(62,-176);c.quadraticCurveTo(74,-90,48,-26);c.quadraticCurveTo(40,-90,62,-176);c.fill();c.fillStyle='#ffc65c';c.beginPath();c.arc(-70,-22,5,0,7);c.fill();c.restore();
  c.fillStyle='#0b1a40';c.beginPath();c.moveTo(0,SH);for(let x=0;x<=SW;x+=16)c.lineTo(x,404+Math.sin(x*.018+t*1.5)*9);c.lineTo(SW,SH);c.fill()}
/* شخصيات المسرح */
const vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
/* الكراسي والجمهور */
const CO='#a9479f',CD='#6f2c7c',DK='#1d0b38',tl=(g,y,z,a=.16)=>g.rotateX(a).translate(0,y,z);
const std=merge([[rb(.5,.16,.5,.06).translate(0,.45,0),CO],[tl(rb(.52,.74,.14,.065),.86,.28),CD],[tl(rb(.44,.6,.07,.03).translate(0,0,-.07),.86,.28),CO],[rb(.07,.07,.46,.025).translate(-.295,.64,.02),DK],[rb(.07,.07,.46,.025).translate(.295,.64,.02),DK],[rb(.05,.6,.3,.02).translate(-.295,.31,.06),DK],[rb(.05,.6,.3,.02).translate(.295,.31,.06),DK]]);
const TE='#6f5cc4',TD='#43358f';
const vip=merge([[rb(.72,.24,.72,.09).translate(0,.42,0),TE],[tl(rb(.76,.86,.2,.09),.88,.42,.24),TD],[tl(rb(.62,.4,.1,.045).translate(0,-.1,-.11),.88,.42,.24),TE],[tl(rb(.6,.24,.12,.05).translate(0,.28,-.11),.88,.42,.24),'#fff0d6'],[rb(.68,.14,.5,.06).rotateX(-.28).translate(0,.33,-.58),TE],[rb(.17,.56,.86,.06).translate(-.47,.33,.04),TD],[rb(.17,.56,.86,.06).translate(.47,.33,.04),TD],[new T.CylinderGeometry(.07,.07,.03,20).translate(.47,.62,-.2),DK]]);
const at4=(s,k=1)=>new T.Matrix4().compose(V(s.x,s.y,s.z),new T.Quaternion().setFromAxisAngle(V(0,1,0),s.a),V(k,k,k));
const sets=[[std,false],[vip,true]].map(([g,v])=>{const L=seats.filter(s=>s.vip===v),im=new T.InstancedMesh(g,vm,L.length);L.forEach((s,i)=>{im.setMatrixAt(i,at4(s));im.setColorAt(i,C('#fff'))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;sc.add(im);return[im,L]});
const bodyG=merge([[rb(.37,.52,.24,.1).translate(0,.8,.09),'#fff'],[rb(.32,.16,.44,.07).translate(0,.6,-.12),'#c9c4d8'],[rb(.29,.44,.13,.05).translate(0,.34,-.34),'#c9c4d8']]),headG=merge([[new T.SphereGeometry(.12,18,14).translate(0,1.2,.08),'#fff'],[new T.SphereGeometry(.13,18,12,0,PI*2,0,PI/2).rotateX(.5).translate(0,1.21,.09),'#33242a']]);
const N=seats.length,B=new T.InstancedMesh(bodyG,vm,N),H=new T.InstancedMesh(headG,vm,N),bc=['#8fc6d8','#f4e9da','#c9a7e8','#f0c25e','#7fb7a5','#e8a0a0'],sk=['#e6b898','#c98f6b','#8a5a3f','#d9a27d'];
seats.forEach((s,i)=>{B.setColorAt(i,C(bc[i*7%6]));H.setColorAt(i,C(sk[i*5%4]))});for(const o of[B,H]){o.castShadow=true;o.frustumCulled=false;sc.add(o)}
let shadow=true;
function crowd(){const on=st.m==='seat'&&st.v!=='eye',me=by(st.seat);seats.forEach((s,i)=>{const h=!s.busy||(on&&me&&Math.hypot(s.x-me.x,s.z-me.z)<2.3),m=at4(s,h?0:1);if(!h&&s.vip)m.multiply(new T.Matrix4().makeTranslation(0,.05,.12));B.setMatrixAt(i,m);H.setMatrixAt(i,m);});
  for(const[im,L]of sets){L.forEach((s,i)=>im.setColorAt(i,C(s.busy?'#6d6680':'#ffffff')));im.instanceColor.needsUpdate=true}
  B.instanceMatrix.needsUpdate=H.instanceMatrix.needsUpdate=true;shadow=true}
const pins=[],pm=glowM('#8fe3ff');for(let i=0;i<1;i++){const g=new T.Group();add(new T.SphereGeometry(.11,24,18),pm,g,0,.2,0,false);add(new T.ConeGeometry(.092,.22,24).rotateX(PI),pm,g,0,.06,0,false);g.visible=false;sc.add(g);pins.push(g)}
const mark=ids=>pins.forEach((p,i)=>{const s=by(ids[i]);p.visible=!!s;if(s){p.position.set(s.x,s.y+1.36,s.z+.12);p.scale.setScalar(st.m==='seat'?.65:1.3)}});

/* الإضاءة */
const hemi=new T.HemisphereLight('#f6e6ff','#5b3f9f',1.5);sc.add(hemi);
const top=new T.DirectionalLight('#fff0ff',1.6);top.position.set(5,16,6);top.target.position.set(0,0,-3);top.castShadow=true;top.shadow.mapSize.set(2048,2048);Object.assign(top.shadow.camera,{left:-13,right:13,top:15,bottom:-15,near:1,far:45});top.shadow.bias=-.0006;top.shadow.normalBias=.03;sc.add(top,top.target);
const glow=new T.PointLight('#86a4ff',20,34,1);glow.position.set(0,4.6,-11.5);sc.add(glow);
/* الكاميرا */
let W,Hh,zm=1,px=0,pz=0,sway=0,yaw=0,pit=0,house=1,ft=-1;
const cur={p:V(0,7.5,12),l:V(0,4,-14),f:50,ox:0,oy:0},G={p:V(0,0,0),l:V(0,0,0),f:45,ox:0,oy:0};
const size=()=>{W=stage.clientWidth;Hh=stage.clientHeight;if(!W||!Hh)return;ren.setSize(W,Hh,false);cam.aspect=W/Hh};
function goal(){const s=by(st.seat),asp=W/Hh;G.ox=0;G.oy=st.m==='hall'?-Hh*(W>Hh?.1:.03):0;
  if(st.m==='hall'||!s){G.f=36;const t=2*Math.tan(18*PI/180),h=Math.max(14.2/(t*asp),15.4/t)/zm;G.l.set(px,1.6,-3.6+pz);G.p.set(px,1.6+h*.7,-3.6+pz+h*.72)}
  else{G.f=asp<1?86:58;G.p.set(s.x,s.y+1.24,s.z+(s.vip?.12:.02));const d=V(0,4.5,-14.5).sub(G.p),a=Math.atan2(d.x,-d.z)+yaw,e=Math.asin(d.y/d.length())+pit;G.l.copy(G.p).add(V(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)).multiplyScalar(3))}}
world={zoom(k){zm=Math.max(1,Math.min(3.2,zm*k));pan(0,0)},
 move(){yaw=pit=0;if(st.m!=='hall'){zm=1;px=pz=0}crowd();mark(st.m==='hall'&&st.seat?[st.seat]:[])}};
function pan(dx,dz){const l=(zm-1)*3.2;px=Math.max(-l,Math.min(l,px+dx));pz=Math.max(-l*1.2,Math.min(l*1.2,pz+dz))}
const ray=new T.Raycaster(),q2=new T.Vector3();
function hitAt(e,tol){ray.setFromCamera(new T.Vector2(e.offsetX/W*2-1,1-e.offsetY/Hh*2),cam);let b=null,bd=tol;for(const s of seats){q2.set(s.x,s.y+.6,s.z);const d=ray.ray.distanceToPoint(q2);if(d<bd*(s.vip?1.5:1)){bd=d/(s.vip?1.5:1);b=s}}return b}
function tip(s,x,y){const t=tipEl;t.hidden=!s;if(st.m==='hall')mark(s&&!s.busy?[s.id]:st.seat?[st.seat]:[]);if(!s)return;t.innerHTML=`<b>${s.id}</b>${s.busy?'Taken':(s.vip?'VIP ':'')+price(s)}`;t.style.transform=`translate(${Math.max(8,Math.min(W-t.offsetWidth-8,x+14))}px,${Math.max(70,y-54)}px)`}
const pts=new Map();let far=0,pin0=0;
cv.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);if(pts.size===1)far=0;pin0=0};
cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p){if(st.m==='hall'){const s=hitAt(e,.34);tip(s,e.offsetX,e.offsetY);cv.classList.toggle('pick',!!s&&!s.busy)}return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;far+=Math.abs(dx)+Math.abs(dy);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin0&&st.m==='hall')world.zoom(d/pin0);pin0=d;far=99;return}
  if(st.m==='hall'){if(far>8)tip(null)}else{yaw-=dx*.0035;pit=Math.max(-.6,Math.min(.7,pit+dy*.003))}};
cv.onpointerup=e=>{pts.delete(e.pointerId);pin0=0;if(far<8&&st.m==='hall'){const s=hitAt(e,.5);if(s)sit(s)}};cv.onpointercancel=e=>pts.delete(e.pointerId);cv.onpointerleave=()=>{if(!pts.size)tip(null)};
cv.onkeydown=e=>{const d={ArrowRight:'r',ArrowLeft:'l',ArrowUp:'f',ArrowDown:'b'}[e.key];if(!d)return;e.preventDefault();if(st.m!=='done')step(d)};

const pace=Pace(ren,()=>size());const loop=Loop((dt,t)=>{pace(dt);const ms=t*1000;if(!calm)sway+=dt;goal();
  const k=calm?1:1-Math.exp(-dt*2.8);cur.p.lerp(G.p,k);cur.l.lerp(G.l,k);for(const n of['f','ox','oy'])cur[n]+=(G[n]-cur[n])*k;
  cam.position.copy(cur.p);cam.fov=cur.f;cam.setViewOffset(W,Hh,cur.ox,cur.oy,W,Hh);cam.lookAt(cur.l);
  shell.visible=cam.position.y<HT-.3&&cam.position.z<BK+1.5;
  house+=((st.m==='hall'?1:.22)-house)*(calm?1:1-Math.exp(-dt*2));const h=house;
  hemi.intensity=.28+h*1.35;top.intensity=.05+h*1.5;for(const l of sides.userData.l)l.intensity=.6+h*5;
  glow.intensity=13*(1.25-h*.45);if(ft<0||(!calm&&ms-ft>45)){film(calm?42:t+34);scT.needsUpdate=true;ft=ms}
  if(shadow){ren.shadowMap.needsUpdate=true;shadow=false}
  ren.render(sc,cam)});
new ResizeObserver(size).observe(stage);size();show();world.move();return loop;
  }
};
