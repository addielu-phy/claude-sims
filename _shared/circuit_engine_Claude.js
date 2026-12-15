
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

