// Lamaa, the VYRO character. Shapes are the approved artwork; a pose is a handful of numbers on top of it.
(function(g){
const K={ink:'#2A1458',mag:'#EE43F8',blu:'#1FADFD',vio:'#7B38FC',vioD:'#5F25D6',lil:'#B9B2FF',cr:'#FFF4E3',saf:'#FF9A3D',pk:'#FF8FB8',cy:'#8DF0FF',cyD:'#4FD3F2'};
const f=n=>Math.round(n*10)/10;let uid=0;
const el=(x,y,a,b,c,e='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${e}></ellipse>`;
const pa=(d,c,e='')=>`<path d="${d}" fill="${c}" ${e}></path>`;
const ln=(d,w,c=K.ink,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${e}></path>`;
const BASE={y:0,rot:0,sq:1,hx:0,hy:0,ht:0,look:[0,0],hl:0,eL:1,eR:1,es:1,happy:0,lid:0,m:[1,1,0],cheek:.75,aL:[-52,-178,0,0],aR:[52,-178,0,0],fL:[0,0],fR:[0,0],ant:[24,-380,1],glasses:0,glow:0,shadow:1};
// aL/aR = hands [x, y, turn, stretch]; ant = the light on her antenna [x, y, size]
const P={
 neutral:{},
 wave:{ht:4,look:[.2,-.1],aR:[150,-292,20,1],ant:[34,-378,1]},
 curious:{ht:9,hx:8,look:[.9,-.1],es:1.05,m:[.8,.8,0],ant:[52,-372,1.1],rot:3,fL:[-10,6],aR:[78,-196,10,.2]},
 shy:{hy:34,look:[0,0],hl:-6,m:[1,.55,0],cheek:1,aL:[-84,-190,0,0],aR:[84,-190,0,0]},
 joy:{y:34,hy:-16,happy:1,eL:0,eR:0,m:[1.67,0,1],aL:[-128,-196,-50,1],aR:[128,-196,50,1],fL:[20,0],fR:[-20,0]},
 think:{ht:-6,look:[-.6,-.8],eL:.72,lid:-3,m:[.7,-.25,0],ant:[-26,-374,1],aR:[30,-172,0,0]},
 wow:{y:6,hy:-12,es:1.16,look:[0,-.15],m:[.62,0,.8],ant:[2,-396,1.3],glow:1,aL:[-112,-190,-30,.7],aR:[112,-190,30,.7],sq:1.03},
 love:{happy:1,eL:0,eR:0,ht:-5,cheek:1,m:[1.2,1.1,0],aL:[-24,-168,10,0],aR:[24,-168,-10,0],ant:[-22,-382,1.1]},
 proud:{ht:-3,hy:-6,look:[.25,-.2],eL:.8,eR:.8,m:[1.4,.9,0],aL:[-112,-150,-20,.3],aR:[112,-150,20,.3],ant:[20,-390,1.1],sq:1.03},
 wink:{ht:6,eR:0,happy:1,look:[.15,0],m:[1.3,1.1,0],aR:[140,-268,30,1],ant:[44,-376,1]},
 touch:{ht:6,hx:8,rot:4,look:[.9,.1],m:[1,.8,0],aR:[188,-206,72,1],ant:[54,-370,1.35],glow:1,fL:[-14,8]},
 sad:{hy:12,ht:5,look:[-.15,.75],eL:.82,eR:.82,lid:7,m:[.9,-.9,0],cheek:.45,ant:[74,-344,.85],sq:.97},
 sleepy:{hy:20,ht:8,eL:0,eR:0,m:[.6,.3,.2],ant:[80,-346,.85],sq:.96},
 glasses:{glasses:1},
 peek:{hy:26,look:[.5,0],m:[.8,.6,0],aL:[-84,-190,0,0],aR:[84,-190,0,0]},
};
const full=p=>({...BASE,...p});
const mix=(a,b,t)=>{const o={};for(const k in BASE){const x=a[k],y=b[k];o[k]=Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*t):x+(y-x)*t}
return o};
const eyes=(p,id,x,y,gap,rx,ry,h1,h2,js,jy)=>[[-1,p.eL,'a'],[1,p.eR,'b']].map(([d,op,n])=>{const ex=x+d*gap,s=p.es;
 if(op<.14){const u=p.happy>.5;return ln(u?`M${f(ex-17*js)} ${f(y+jy[0])}Q${f(ex)} ${f(y+jy[1])} ${f(ex+17*js)} ${f(y+jy[0])}`:`M${f(ex-16)} ${f(y+2)}Q${f(ex)} ${f(y+18)} ${f(ex+16)} ${f(y+2)}`,8*js)}
 const o=Math.min(1,op),top=-ry*s-3+(1-o)*2*ry*s,dn=(1-o)*20,lx=p.look[0]*4,ly=p.look[1]*4;
 const body=el(ex,y,rx*s,ry*s,K.ink)+el(ex+h1[0]+lx+p.hl,y+h1[1]*s+ly+dn+(p.hl?4:0),h1[2]*s,h1[3]*s,'#fff')+el(ex+h2[0]+lx*.6+p.hl,y+h2[1]*s+ly*.6,h2[2],h2[2],'#fff');
 return o>.985?body:`<clipPath id="${id}${n}"><path d="M${f(ex-50)} ${f(y+top-d*p.lid)}L${f(ex+50)} ${f(y+top+d*p.lid)}V${f(y+70)}H${f(ex-50)}Z"></path></clipPath><g clip-path="url(#${id}${n})">${body}</g>`}).join('');
const gl=(p,x,y,gap,r)=>p.glasses<.03?'':`<g transform="translate(0 ${f(-90*(1-p.glasses))})" opacity="${f(Math.min(1,p.glasses*1.5)*100)/100}">`+[-1,1].map(d=>`<circle cx="${x+d*gap}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".22" stroke="${K.saf}" stroke-width="9"></circle>`).join('')+ln(`M${x-gap+r} ${y-4}Q${x} ${y-14} ${x+gap-r} ${y-4}`,9,K.saf)+'</g>';
const open=p=>`<g transform="translate(0 ${f(-p.y)}) rotate(${f(p.rot)}) scale(${Math.round((2-p.sq)*1e3)/1e3} ${Math.round(p.sq*1e3)/1e3})">`;
const shade=(p,w)=>p.shadow>.02?el(0,2,Math.max(20,w-p.y*.1),10,K.ink,`opacity="${f(1.6*p.shadow)/10}"`):'';
function lamaa(q){const p=full(q),id='q'+(++uid);let o=shade(p,74)+open(p);
 const foot=(x,v)=>el(x,-8-v[1],24,15,K.saf,v[0]?`transform="rotate(${f(v[0]*.9)} ${x} -8)"`:'');
 o+=foot(-27,p.fL)+foot(27,p.fR)+pa('M-150 -250C-160 -270 -148 -284 -128 -282L-88 -280C-60 -276 -50 -260 -34 -230L34 -230C50 -260 60 -276 88 -280L128 -282C148 -284 160 -270 150 -250L60 -60H-60Z',K.vioD);
 const [ax,ay,as]=p.ant;
 o+=`<g transform="translate(${f(p.hx)} ${f(p.hy)}) rotate(${f(p.ht)} 0 -170)">`+ln(`M0 -330C-2 -352 ${f(ax-18)} ${f(ay+14)} ${f(ax-6)} ${f(ay+6)}`,9,K.cyD)+(p.glow>.03?`<circle cx="${f(ax)}" cy="${f(ay)}" r="${f(15*as+14*p.glow)}" fill="${K.saf}" opacity="${f(3*p.glow)/10}"></circle>`:'')+el(ax,ay,15*as,15*as,K.saf)+el(ax-4*as,ay-5*as,5*as,5*as,K.cr);
 o+=pa('M0 -336C62 -336 102 -296 102 -240C102 -180 62 -140 0 -140C-62 -140 -102 -180 -102 -240C-102 -296 -62 -336 0 -336Z',K.cy)+pa('M70 -312C92 -294 102 -270 102 -240C102 -180 62 -140 0 -140C-22 -140 -42 -145 -58 -154C40 -150 96 -210 70 -312Z',K.cyD,'opacity=".45"');
 o+=`<g transform="translate(${f(p.look[0]*9)} ${f(p.look[1]*6)})">`;
 const x=-2,y=-246,[w,c,op]=p.m,W=9.45*w,my=y+(op>.4?21:23.1),b=my+11.55*c,mm=(my+b)/2,e=mm+op*27.3,k=.5+.43*Math.min(1,op*1.2);
 o+=[-1,1].map(d=>el(x+d*66.55,y+26.25,15.75,9.45,K.pk,`opacity="${f(p.cheek*100)/100}"`)).join('');
 o+=eyes(p,id,x,y,34,18.9,24.15,[5.25,-9.45,7.9,8.9],[-6.3,9.45,3.8],1.05,[6.3,-23.1]);
 o+=`<path d="M${f(x-W)} ${f(my)}Q${x} ${f(b)} ${f(x+W)} ${f(my)}Q${f(x+W*k)} ${f(e)} ${x} ${f(e)}Q${f(x-W*k)} ${f(e)} ${f(x-W)} ${f(my)}Z" fill="${op>.03?K.ink:'none'}" stroke="${K.ink}" stroke-width="${op>.4?5:6.3}" stroke-linecap="round" stroke-linejoin="round"></path>`+(op>.75&&w>1?el(x,my+22,9.45,5.25,K.pk):'');
 o+=gl(p,-2,-247,38,31)+'</g></g>';
 o+=pa('M-150 -250C-120 -190 -60 -164 0 -164C60 -164 120 -190 150 -250L56 -44C38 -10 -38 -10 -56 -44Z',K.vio)+pa('M-150 -250C-120 -190 -60 -164 0 -164C-10 -120 -60 -110 -96 -132Z',K.mag)+pa('M150 -250C120 -190 60 -164 0 -164C10 -120 60 -110 96 -132Z',K.blu)+pa('M-30 -104H30V-84Q30 -56 0 -56Q-30 -56 -30 -84Z',K.vioD)+ln('M-30 -102H30',8,K.saf);
 for(const [d,h] of[[-1,p.aL],[1,p.aR]]){const [hx,hy,r,s]=h,sx=d*112,sy=-192,L=Math.hypot(hx-sx,hy-sy);if(Math.abs(hx)>112&&L>30)o+=ln(`M${sx} ${sy}Q${f((sx+hx)/2+d*10)} ${f((sy+hy)/2+12)} ${hx.toFixed(1)} ${hy.toFixed(1)}`,27,K.cy);o+=el(hx,hy,18-s,16+9*s,K.cy,`transform="rotate(${f(r)} ${f(hx)} ${f(hy)})"`)}
 return o+'</g>'}
const back=t=>{const c=1.3,u=t-1;return 1+(c+1)*u*u*u+c*u*u},smooth=t=>t*t*(3-2*t),cl=t=>t<0?0:t>1?1:t;
const fixp=q=>{for(const k of['eL','eR','happy','cheek','glow','glasses'])q[k]=Math.max(0,q[k]);q.happy=Math.min(1,q.happy);q.cheek=Math.min(1,q.cheek);q.m=[q.m[0],q.m[1],Math.max(0,q.m[2])];q.ant=[q.ant[0],q.ant[1],Math.max(.5,q.ant[2])];return q};
// keys: [time, pose, duration]. The body leads; antenna and ears follow a beat later.
function seq(keys,t){let i=0;while(i<keys.length-1&&keys[i+1][0]<=t)i++;const k=keys[i],pv=keys[i-1]||k,d=k[2]||.5,e=t-k[0],A=full(pv[1]),B=full(k[1]),q=mix(A,B,back(cl(e/d))),L=mix(A,B,back(cl((e-.08)/(d*1.25))));
 q.ant=L.ant;const S=mix(A,B,smooth(cl(e/Math.min(d,.22))));for(const z of['look','eL','eR','happy','cheek','glow'])q[z]=S[z];
 q.ant=[q.ant[0]+Math.sin(t*2.6)*3,q.ant[1]+Math.cos(t*2.1)*2,q.ant[2]];q.sq*=1+Math.sin(t*2.8)*.008;return fixp(q)}
g.Lamaa={draw:lamaa,P,K,BASE,full,mix,seq,fixp};
})(typeof window!=='undefined'?window:globalThis);

// One living Lam'a. She blinks, looks at the pointer, and changes mood when asked. Rests when off screen.
window.Lama = (box, o = {}) => {
  const { P, draw, full, fixp } = Lamaa, NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  svg.setAttribute('viewBox', o.view || '-172 -424 344 436'); svg.setAttribute('aria-hidden', 'true'); svg.style.overflow = 'visible'; box.append(svg);
  let base = o.mood || 'neutral', mood = base, until = 0, cur = full(P[mood]), vel = {}, blink = 1.5 + Math.random() * 2, acc = 0, on = false, box0 = null;
  const spr = (g, dt) => { for (const i in g) { if (Array.isArray(g[i])) { vel[i] ||= []; cur[i] = [...cur[i]]; const s = i === 'ant' ? .5 : 1; g[i].forEach((a, j) => { vel[i][j] = (vel[i][j] || 0) + ((a - cur[i][j]) * 190 * s - (vel[i][j] || 0) * 18 * (s < 1 ? .74 : 1)) * dt; cur[i][j] += vel[i][j] * dt; }); } else { vel[i] = (vel[i] || 0) + ((g[i] - cur[i]) * 190 - (vel[i] || 0) * 18) * dt; cur[i] += vel[i] * dt; } } };
  // a still target for presses, since the drawing itself is replaced on every frame
  const art = document.createElementNS(NS, 'g'); if (o.manual) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'hit'); c.setAttribute('cy', -250); c.setAttribute('r', 175); c.setAttribute('fill', 'transparent'); svg.append(art, c); } else svg.append(art); art.style.pointerEvents = 'none';
  const paint = () => art.innerHTML = draw(cur);
  const step = (dt, t) => {
    acc += dt; if (acc < 1 / 32) return; const d = Math.min(.05, acc); acc = 0; if (until && t > until) { until = 0; mood = base; }
    const g = structuredClone(full(P[mood])), p = Lama.ptr;
    if (p && box0 && ['neutral', 'peek', 'wink', 'curious', 'wave'].includes(mood)) { const dx = p[0] - box0.left - box0.width / 2, dy = p[1] - box0.top - box0.height * .42, m = Math.max(170, Math.hypot(dx, dy)); g.look = [dx / m, dy / m]; if (mood === 'neutral') { g.ht = dx / m * 6; g.ant = [24 + dx / m * 26, -380 + dy / m * 6, 1]; } }
    if (mood === 'joy') g.y = 14 + Math.abs(Math.sin(t * 5)) * 34; if (mood === 'wave') g.aR = [150 + Math.sin(t * 9) * 12, -292, 20 + Math.sin(t * 9) * 14, 1];
    if (t > blink && g.eL > .3 && g.eR > .3) { g.eL = g.eR = 0; if (t > blink + .13) blink = t + 2.4 + Math.random() * 3; }
    g.ant = [g.ant[0] + Math.sin(t * 2.4) * 4, g.ant[1] + Math.cos(t * 1.9) * 2, g.ant[2]]; g.sq *= 1 + Math.sin(t * 2.4) * .007;
    spr(g, d / 2); spr(g, d / 2); cur = fixp({ ...cur }); cur.y = Math.max(0, cur.y); box0 = svg.getBoundingClientRect(); paint();
  };
  const loop = Loop(step), api = { svg, set(m, s) { mood = m; until = s ? performance.now() / 1000 + s : 0; if (!s) base = m; if (calm.matches) { cur = full(P[m]); paint(); } }, run(v) { on = v; loop.run(v && !calm.matches); } };
  paint(); if (!o.manual) new IntersectionObserver(e => api.run(e[0].isIntersecting)).observe(box); return api;
};
addEventListener('pointermove', e => Lama.ptr = [e.clientX, e.clientY], { passive: true });
