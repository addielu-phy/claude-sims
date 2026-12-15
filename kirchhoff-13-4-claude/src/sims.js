{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const C={};
const readC=()=>{const s=getComputedStyle(document.documentElement);for(const n of ['bg','paper','ink','mute','line','grid','pos','neg','u','k','hl','ok'])C[n]=s.getPropertyValue('--'+n).trim()||'#888';};
readC();
const live=new Set();
const vis=s=>s.c&&s.c.fig.clientWidth>=40&&s.c.fig.clientHeight>=40;
const redraw=()=>{readC();live.forEach(s=>{if(!vis(s))return;try{s.rebuild&&s.rebuild();s.draw()}catch(e){console.error(e)}})};
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw)}catch(e){}

/* ---------- drawing helpers ---------- */
const FONT='"Noto Sans TC",system-ui,sans-serif';
const hex=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
function cvs(el){const fig=el.querySelector('.fig')||el;const cv=fig.querySelector('canvas');const g=cv.getContext('2d');
 const o={fig,cv,g,w:300,h:200,fit(){const d=window.devicePixelRatio||1;const r=fig.getBoundingClientRect();o.w=Math.max(10,r.width);o.h=Math.max(10,r.height);cv.width=Math.round(o.w*d);cv.height=Math.round(o.h*d);g.setTransform(d,0,0,d,0,0)}};o.fit();return o}
function line(g,x1,y1,x2,y2,col,lw=1.5,dash){g.save();g.strokeStyle=col;g.lineWidth=lw;if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore()}
function arrow(g,x1,y1,x2,y2,col,lw=2.4,hd=10){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,hl=Math.min(hd,L*0.7);g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2-ux*hl*0.7,y2-uy*hl*0.7);g.stroke();g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-ux*hl-uy*hl*0.42,y2-uy*hl+ux*hl*0.42);g.lineTo(x2-ux*hl+uy*hl*0.42,y2-uy*hl-ux*hl*0.42);g.closePath();g.fill();g.restore()}
function dbl(g,x1,y1,x2,y2,col){arrow(g,(x1+x2)/2,(y1+y2)/2,x1,y1,col,2,8);arrow(g,(x1+x2)/2,(y1+y2)/2,x2,y2,col,2,8)}
function txt(g,s,x,y,o={}){g.save();g.fillStyle=o.col||C.ink;g.font=o.font||((o.b?'700 ':'500 ')+(o.size||13)+'px '+FONT);g.textAlign=o.al||'left';g.textBaseline=o.bl||'alphabetic';if(o.halo!==false){g.lineWidth=4;g.lineJoin='round';g.strokeStyle=o.halo||C.bg;g.strokeText(s,x,y)}g.fillText(s,x,y);g.restore()}
function circ(g,x,y,r,col,lw=1.5,dash,fill){if(r<=0)return;g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(col){g.strokeStyle=col;g.lineWidth=lw;if(dash)g.setLineDash(dash);g.stroke()}g.restore()}
function dot(g,x,y,r,col){g.save();g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.restore()}
function charge(g,x,y,r,sign,alpha=1){g.save();g.globalAlpha=alpha;g.fillStyle=sign>0?C.pos:sign<0?C.neg:C.mute;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(r>=5){g.strokeStyle='#fff';g.lineWidth=Math.max(1.4,r/5);g.lineCap='round';g.beginPath();g.moveTo(x-r*.48,y);g.lineTo(x+r*.48,y);if(sign>0){g.moveTo(x,y-r*.48);g.lineTo(x,y+r*.48)}g.stroke()}g.restore()}
function sym(g,x,y,sign,s=4){g.save();g.strokeStyle=sign>0?C.pos:C.neg;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(x-s,y);g.lineTo(x+s,y);if(sign>0){g.moveTo(x,y-s);g.lineTo(x,y+s)}g.stroke();g.restore()}
function panel(g,b,xr,yr,o={}){
 const X=v=>b.x+(v-xr[0])/(xr[1]-xr[0])*b.w, Y=v=>b.y+b.h-(v-yr[0])/(yr[1]-yr[0])*b.h;
 const y0=(yr[0]<=0&&yr[1]>=0)?Y(0):b.y+b.h, x0=(xr[0]<=0&&xr[1]>=0)?X(0):b.x;
 line(g,b.x,y0,b.x+b.w,y0,C.mute,1);line(g,x0,b.y,x0,b.y+b.h,C.mute,1);
 const atBot=Math.abs(y0-(b.y+b.h))<3;let xlw=0;
 if(o.xl){g.save();g.font='500 12px '+FONT;xlw=g.measureText(o.xl).width;g.restore();txt(g,o.xl,b.x+b.w,atBot?y0+15:b.y+b.h+13,{al:'right',col:C.mute,size:12})}
 if(o.yl)txt(g,o.yl,o.ylAt!=null?X(o.ylAt):x0+6,b.y+11,{col:o.ycol||C.mute,size:12});
 (o.xt||[]).forEach(([v,s])=>{line(g,X(v),y0-3,X(v),y0+3,C.mute,1);if(!(atBot&&X(v)>b.x+b.w-xlw-16))txt(g,s,X(v),y0+15,{al:'center',col:C.mute,size:11})});
 return{X,Y,b,xr,yr};
}
function curve(g,P,f,col,lw=2.2,o={}){const{X,Y,b,xr,yr}=P;const span=yr[1]-yr[0];g.save();g.beginPath();g.rect(b.x-1,b.y-4,b.w+2,b.h+8);g.clip();g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=o.alpha??1;if(o.dash)g.setLineDash(o.dash);g.beginPath();let pen=false;const n=o.n||500,a=o.from??xr[0],c=o.to??xr[1];
 for(let i=0;i<=n;i++){const x=a+(c-a)*i/n;let y=f(x);if(!isFinite(y)){pen=false;continue}y=Math.max(yr[0]-span,Math.min(yr[1]+span,y));const px=X(x),py=Y(y);if(pen)g.lineTo(px,py);else{g.moveTo(px,py);pen=true}}g.stroke();g.restore()}
function loop(step){let id=0,last=0;const f=t=>{const dt=last?Math.min(0.05,(t-last)/1000):1/60;last=t;let r;try{r=step(dt)}catch(e){console.error(e);r=false}if(r===false){id=0;last=0;return}id=requestAnimationFrame(f)};
 return{start(){if(!id){last=0;id=requestAnimationFrame(f)}},stop(){if(id)cancelAnimationFrame(id);id=0;last=0},get on(){return id!==0}}}
const f2=(x,d=2)=>{const v=Math.abs(x)<0.5*10**-d?0:x;return v.toFixed(d).replace('-','−')};
const sci=(x,d=1)=>{if(x===0)return'0';const e=Math.floor(Math.log10(Math.abs(x)));return f2(x/10**e,d)+'×10<sup>'+String(e).replace('-','−')+'</sup>'};
const btns=(el,attr,fn)=>{const bs=$$('['+attr+']',el);bs.forEach(b=>b.addEventListener('click',()=>{if(b.closest('.ctl')&&attr==='data-m')bs.forEach(x=>x.classList.toggle('on',x===b));fn(b.getAttribute(attr),b)}));return bs};

const SIM={};

/* ================= 13-2 模擬（Claude 製作） ================= */

/* ---------- 共用電路引擎：節點分析＋電位著色＋電流流動點 ----------
   pts: {名稱:[x,y]}（任意單位，會自動縮放）
   els: [{a,b,t:'R'|'W'|'E',v,lab,lo:[dx,dy],show}]
        'W' 導線（視為 1e-6 Ω）；'E' 電池，b 為正極，v 為電動勢
   回傳 {V:{節點:電位}, I:[各元件由 a 到 b 的電流]} */
function solveCircuit(pts,els){
 const names=Object.keys(pts),id={};names.forEach((n,i)=>id[n]=i);
 const n=names.length,src=[];els.forEach((e,i)=>{if(e.t==='E')src.push(i)});
 const N=n-1+src.length,A=Array.from({length:N},()=>new Float64Array(N+1));
 const G=(a,b,g)=>{if(a>0)A[a-1][a-1]+=g;if(b>0)A[b-1][b-1]+=g;if(a>0&&b>0){A[a-1][b-1]-=g;A[b-1][a-1]-=g}};
 for(let k=1;k<n;k++)A[k-1][k-1]+=1e-12;
 els.forEach(e=>{if(e.t!=='E')G(id[e.a],id[e.b],1/(e.t==='W'?1e-6:e.v))});
 src.forEach((ei,k)=>{const e=els[ei],a=id[e.a],b=id[e.b],r=n-1+k;if(a>0){A[a-1][r]+=1;A[r][a-1]-=1}if(b>0){A[b-1][r]-=1;A[r][b-1]+=1}A[r][N]=e.v});
 for(let c=0;c<N;c++){let p=c;for(let r=c+1;r<N;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c]||1e-30;
  for(let r=0;r<N;r++){if(r===c)continue;const f=A[r][c]/d;if(f)for(let k=c;k<=N;k++)A[r][k]-=f*A[c][k]}}
 const x=A.map((row,i)=>row[N]/(row[i]||1e-30));
 const V={};names.forEach((nm,i)=>V[nm]=i?x[i-1]:0);
 const I=els.map((e,i)=>e.t==='E'?x[n-1+src.indexOf(i)]:(V[e.a]-V[e.b])/(e.t==='W'?1e-6:e.v));
 return{V,I};
}
const mixC=(c1,c2,t)=>{const a=hex(c1),b=hex(c2);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`};
function drawCircuit(g,box,cfg,sol,st){
 const P=cfg.pts,xs=Object.values(P).map(p=>p[0]),ys=Object.values(P).map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const pad=cfg.pad??(box.w<520?46:34),s=Math.min((box.w-2*pad)/Math.max(1,x1-x0),(box.h-2*pad)/Math.max(1,y1-y0),cfg.maxS??999);
 const ox=box.x+(box.w-(x1-x0)*s)/2-x0*s,oy=box.y+(box.h-(y1-y0)*s)/2-y0*s;const X=p=>[ox+P[p][0]*s,oy+P[p][1]*s];
 const Vs=Object.values(sol.V),vmin=Math.min(...Vs),vmax=Math.max(...Vs),span=Math.max(1e-9,vmax-vmin);
 const col=v=>mixC(C.neg,C.pos,(v-vmin)/span);
 const Imax=Math.max(1e-9,...sol.I.map(Math.abs));
 cfg.els.forEach((e,i)=>{const[ax,ay]=X(e.a),[bx,by]=X(e.b);const L=Math.hypot(bx-ax,by-ay);if(L<1)return;const ux=(bx-ax)/L,uy=(by-ay)/L,px=-uy,py=ux;
  const ca=col(sol.V[e.a]),cb=col(sol.V[e.b]);g.save();g.lineCap='round';g.lineJoin='round';g.lineWidth=3;
  if(e.t==='W'){g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke()}
  else if(e.d){const mx=(ax+bx)/2,my=(ay+by)/2,rr=e.d==='M'?16:12;g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(mx-ux*rr,my-uy*rr);g.stroke();g.strokeStyle=cb;g.beginPath();g.moveTo(mx+ux*rr,my+uy*rr);g.lineTo(bx,by);g.stroke();
   g.fillStyle=C.bg;g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();if(e.d==='M')g.roundRect(mx-18,my-14,36,28,8);else g.arc(mx,my,rr,0,Math.PI*2);g.fill();g.stroke();
   txt(g,e.d,mx,my+5,{al:'center',b:1,size:14,halo:false})}
  else if(e.t==='R'){const zl=Math.min(38,L*0.62),s0=(L-zl)/2,amp=6,nz=6;g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+ux*s0,ay+uy*s0);g.stroke();
   g.strokeStyle=cb;g.beginPath();g.moveTo(ax+ux*(s0+zl),ay+uy*(s0+zl));g.lineTo(bx,by);g.stroke();
   const gr=g.createLinearGradient(ax+ux*s0,ay+uy*s0,ax+ux*(s0+zl),ay+uy*(s0+zl));gr.addColorStop(0,ca);gr.addColorStop(1,cb);g.strokeStyle=gr;g.lineWidth=2.4;g.beginPath();g.moveTo(ax+ux*s0,ay+uy*s0);
   for(let k=0;k<nz;k++){const t=s0+zl*(k+.5)/nz,sg=k%2?-amp:amp;g.lineTo(ax+ux*t+px*sg,ay+uy*t+py*sg)}g.lineTo(ax+ux*(s0+zl),ay+uy*(s0+zl));g.stroke()}
  else if(e.t==='E'){const m=L/2,gp=5;g.strokeStyle=ca;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+ux*(m-gp),ay+uy*(m-gp));g.stroke();g.strokeStyle=cb;g.beginPath();g.moveTo(ax+ux*(m+gp),ay+uy*(m+gp));g.lineTo(bx,by);g.stroke();
   g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();const sx=ax+ux*(m-gp),sy=ay+uy*(m-gp);g.moveTo(sx-px*8,sy-py*8);g.lineTo(sx+px*8,sy+py*8);g.stroke();
   g.lineWidth=2;g.beginPath();const lx=ax+ux*(m+gp),ly=ay+uy*(m+gp);g.moveTo(lx-px*15,ly-py*15);g.lineTo(lx+px*15,ly+py*15);g.stroke()}
  g.restore();
  // 電流點（傳統電流方向）
  const I=sol.I[i];if(Math.abs(I)>Imax*1e-4){e._o=e._o||0;const sp=18,dir=Math.sign(I);const o=((e._o%sp)+sp)%sp;
   for(let d=o;d<L;d+=sp){const t=dir>0?d:L-d;dot(g,ax+ux*t,ay+uy*t,2.6,C.k)}}
  // 標籤
  if(e.lab){const mx=(ax+bx)/2,my=(ay+by)/2;const hz=Math.abs(uy)<0.5;const lo=e.lo||(hz?[0,-14]:[14,4]);txt(g,e.lab,mx+lo[0],my+lo[1],{al:e.al||(hz?'center':(lo[0]<0?'right':'left')),size:13,b:1});
   if(st&&st.cur&&e.t==='R'){const lo2=hz?[lo[0],lo[1]<0?lo[1]+34:lo[1]+16]:[lo[0],lo[1]+16];txt(g,f2(Math.abs(I),2)+' A',mx+lo2[0],my+lo2[1],{al:hz?'center':(lo[0]<0?'right':'left'),size:12,col:C.k,b:1})}}
 });
 (cfg.marks||[]).forEach(([p,t,dx,dy,al])=>{const[x,y]=X(p);dot(g,x,y,4,C.ink);txt(g,t,x+(dx??-10),y+(dy??-8),{b:1,size:14,al:al||'center'})});
 return{X,s};
}
function stepDots(cfg,sol,dt){const Imax=Math.max(1e-9,...sol.I.map(Math.abs));cfg.els.forEach((e,i)=>{e._o=(e._o||0)+60*Math.abs(sol.I[i])/Imax*dt})}
/* 建立一個電路模擬：build(state) 回傳 {pts,els,marks}；extra(g,box,sol,state) 可另外畫圖表；out(sol,state) 回傳讀數 HTML */
function circuitSim(el,o){
 const c=cvs(el),out=el.querySelector('.out');const st=o.state||{};let cfg=null,sol=null,key='';
 const rebuildC=()=>{const k=JSON.stringify(st);if(k===key&&cfg)return;key=k;const old=cfg;cfg=o.build(st);if(old)cfg.els.forEach((e,i)=>{if(old.els[i])e._o=old.els[i]._o});sol=solveCircuit(cfg.pts,cfg.els)};
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);rebuildC();const box=o.box?o.box(w,h):{x:0,y:0,w,h};drawCircuit(g,box,cfg,sol,st);if(o.extra)o.extra(g,w,h,sol,st,box);if(out&&o.out)out.innerHTML=o.out(sol,st)}
 const lp=loop(dt=>{rebuildC();stepDots(cfg,sol,dt);draw()});
 if(o.bind)o.bind(el,st,draw);
 return{c,draw,stop:lp.stop,start:lp.start,auto:true};
}
const legC=()=>{};


/* ================= 13-4 模擬（Claude 製作） ================= */
/* hero：單一迴路，沿迴路一圈的電位 */
SIM.hero=el=>{const sl=el.querySelector('input');
 return circuitSim(el,{state:{e2:4},
 box:(w,h)=>({x:0,y:0,w,h:h*0.5}),
 build:st=>({pts:{P:[0,110],TL:[0,0],TR:[200,0],BR:[200,110]},
  els:[{a:'P',b:'TL',t:'E',v:12,lab:'ε₁ = 12 V',lo:[-16,4]},{a:'TL',b:'TR',t:'R',v:2,lab:'R₁ = 2Ω'},{a:'BR',b:'TR',t:'E',v:st.e2,lab:'ε₂ = '+f2(st.e2,1)+' V',lo:[16,4]},{a:'BR',b:'P',t:'R',v:4,lab:'R₂ = 4Ω',lo:[0,22]}],
  marks:[['P','P',-12,16],['TL','Q',-12,-8],['TR','S',12,-8],['BR','T',12,16]],maxS:1.4}),
 extra:(g,w,h,sol,st)=>{const I=(12-st.e2)/6;const pts=[['P',0],['Q',12],['S',12-2*I],['T',12-2*I-st.e2],['P',0]];
  const P=panel(g,{x:52,y:h*0.52+16,w:w-80,h:h*0.48-46},[0,4.3],[-2,14],{xl:'沿迴路的位置',yl:'電位（V）',xt:pts.map((p,i)=>[i,p[0]])});
  [0,6,12].forEach(v=>txt(g,String(v),P.X(0)-6,P.Y(v)+4,{al:'right',col:C.mute,size:11}));
  // 電池為跳躍，電阻為斜線
  const seg=[[0,0,0,12,'E'],[0,12,1,12,'W'],[1,12,2,12-2*I,'R'],[2,12-2*I,2,12-2*I-st.e2,'E'],[2,12-2*I-st.e2,3,12-2*I-st.e2,'W'],[3,12-2*I-st.e2,4,0,'R']];
  const xs=[0,0.25,1.25,1.5,2.5,3.5,4];
  const path=[[0,0],[0.25,12],[1.25,12-2*I],[1.5,12-2*I-st.e2],[2.5,0]];
  g.save();g.strokeStyle=C.u;g.lineWidth=2.6;g.beginPath();g.moveTo(P.X(0),P.Y(0));g.lineTo(P.X(0.0),P.Y(12));g.lineTo(P.X(1),P.Y(12));g.lineTo(P.X(2),P.Y(12-2*I));g.lineTo(P.X(2),P.Y(12-2*I-st.e2));g.lineTo(P.X(3),P.Y(12-2*I-st.e2));g.lineTo(P.X(4),P.Y(0));g.stroke();g.restore();
  txt(g,'+ε₁',P.X(0)+6,P.Y(6),{col:C.u,b:1,size:12});txt(g,'−IR₁',P.X(1.5),P.Y(12-I)-8,{col:C.u,b:1,size:12,al:'center'});
  if(st.e2>0.5)txt(g,'−ε₂',P.X(2)+6,P.Y(12-2*I-st.e2/2),{col:C.u,b:1,size:12});txt(g,'−IR₂',P.X(3.5)+4,P.Y((12-2*I-st.e2)/2)-6,{col:C.u,b:1,size:12})},
 bind:(el,st,draw)=>sl.addEventListener('input',()=>{st.e2=+sl.value;draw()}),
 out:(sol,st)=>{const I=(12-st.e2)/6;return`<i>I</i> = (ε₁ − ε₂)/(<i>R</i>₁ + <i>R</i>₂) = ${f2(I,2)} A　一圈：+12 − ${f2(2*I,2)} − ${f2(st.e2,1)} − ${f2(4*I,2)} = <b>${f2(12-6*I-st.e2,2)} V</b>　<span class="ok">回到起點，總和為零</span>`}
});};

/* 例題13：三個電池支路並聯 */
SIM.ex13=el=>{const sl=el.querySelector('input[type=range]'),cb=el.querySelector('[data-k=cur]');
 const Es=st=>[1.5,3.6,st.e3],Rs=[3,3,6];
 return circuitSim(el,{state:{e3:9,cur:true},
 box:(w,h)=>({x:0,y:0,w,h:h*0.6}),
 build:st=>{const pts={B0:[0,140],B1:[110,140],B2:[220,140],B:[280,140],T0:[0,0],T1:[110,0],T2:[220,0],A:[280,0],M0:[0,60],M1:[110,60],M2:[220,60]};const E=Es(st);
  const els=[];[0,1,2].forEach(k=>{els.push({a:'T'+k,b:'M'+k,t:'R',v:Rs[k],lab:Rs[k]+'Ω',lo:[12,4]},{a:'B'+k,b:'M'+k,t:'E',v:E[k],lab:f2(E[k],1)+' V',lo:[20,4]})});
  els.push({a:'T0',b:'T1',t:'W'},{a:'T1',b:'T2',t:'W'},{a:'T2',b:'A',t:'W'},{a:'B0',b:'B1',t:'W'},{a:'B1',b:'B2',t:'W'},{a:'B2',b:'B',t:'W'});
  return{pts,els,marks:[['A','A',12,4,'left'],['B','B',12,4,'left']],maxS:1.6}},
 extra:(g,w,h,sol,st)=>{const E=Es(st),V=sol.V.A-sol.V.B;const P=panel(g,{x:52,y:h*0.62+14,w:w-80,h:h*0.38-40},[0,3.6],[0,12.5],{yl:'電動勢（V）',xt:[[0.6,'1.5 V 支路'],[1.8,'3.6 V 支路'],[3,'第三支路']]});
  [3,6,9,12].forEach(v=>txt(g,String(v),P.X(0)-6,P.Y(v)+4,{al:'right',col:C.mute,size:11}));
  E.forEach((e,k)=>{const x=P.X(0.6+1.2*k);g.save();g.fillStyle=e>V?C.pos:C.neg;g.globalAlpha=.75;g.fillRect(x-22,P.Y(e),44,P.Y(0)-P.Y(e));g.restore();txt(g,e>V?'放電':'充電',x,P.Y(e)-6,{al:'center',size:12,b:1,col:e>V?C.pos:C.neg})});
  line(g,P.X(0),P.Y(V),P.X(3.6),P.Y(V),C.u,2.4);txt(g,'A、B 電壓 '+f2(V,2)+' V',P.X(0)+6,P.Y(V)+16,{col:C.u,b:1,size:12})},
 bind:(el,st,draw)=>{sl.addEventListener('input',()=>{st.e3=+sl.value;draw()});cb.addEventListener('change',()=>{st.cur=cb.checked;draw()})},
 out:(sol,st)=>{const V=sol.V.A-sol.V.B;const I=[0,1,2].map(k=>sol.I[2*k]);
  return`<b><i>V</i><sub>A</sub> − <i>V</i><sub>B</sub> = ${f2(V,3)} V</b>　向上的支路電流：${I.map(x=>f2(-x,2)).join('、')} A（和 = ${f2(-I.reduce((a,b)=>a+b,0),3)}）${Math.abs(st.e3-9)<1e-6?'　<span class="ok">題目條件：3.84 V</span>':''}`}
});};
/* ---------- 開關詳解、初始化 ---------- */
function initSims(root){$$('.sim[data-sim]',root).forEach(el=>{if(el._s){if(el._s.auto&&el._s.start)el._s.start();return}const f=SIM[el.dataset.sim];if(!f)return;
 try{const s=f(el);el._s=s;live.add(s);const ro=new ResizeObserver(()=>{if(!vis(s))return;s.c.fit();s.rebuild&&s.rebuild();s.draw()});ro.observe(s.c.fig);if(vis(s))s.draw();if(s.auto&&s.start)s.start()}
 catch(e){console.error(e);(el.querySelector('.fig')||el).insertAdjacentHTML('beforeend','<p class="err">模擬載入失敗：'+String(e.message).replace(/[<>&]/g,'')+'</p>')}})}
function setOpen(b,show){const sol=document.getElementById(b.getAttribute('aria-controls'));if(!sol)return;sol.hidden=!show;b.setAttribute('aria-expanded',String(show));b.textContent=show?'隱藏詳解':'顯示詳解';
 if(show)requestAnimationFrame(()=>initSims(sol));else $$('.sim',sol).forEach(e=>e._s&&e._s.stop&&e._s.stop())}
const revs=$$('button.reveal');revs.forEach(b=>b.addEventListener('click',()=>setOpen(b,b.getAttribute('aria-expanded')!=='true')));
$('#openAll').addEventListener('click',()=>revs.forEach(b=>setOpen(b,true)));
$('#closeAll').addEventListener('click',()=>revs.forEach(b=>setOpen(b,false)));
initSims($('.top'));
}
