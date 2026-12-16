/* ================= 單／雙狹縫光學模擬引擎（Claude 製作） =================
   pat()   ：平行光 → 狹縫 → 光屏，右側並列一到三組條紋與強度曲線，同一條縱軸對齊
   zones() ：把狹縫切成半波帶，配對抵消＋相位向量相加
   field() ：點波源疊加的二維波動畫面                                        */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI=Math.PI,rad=d=>d*PI/180;
const ff=(x,d=2)=>{if(!isFinite(x))return'—';let s=x.toFixed(d);if(d>0)s=s.replace(/\.?0+$/,'');if(s==='-0')s='0';return s.replace('-','−')};
const okIf=(c,s)=>c?`<br><span class="ok">✓ ${s}</span>`:'';
const near=(a,b,t=1e-3)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(b));
const sinc2=x=>{const u=PI*x;return Math.abs(u)<1e-6?1:(Math.sin(u)/u)**2};
/* 波長(nm) → 線性 RGB（近似） */
function rgbL(l){l=Math.max(385,Math.min(745,l));let r=0,g=0,b=0;
 if(l<440){r=(440-l)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=(510-l)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=Math.pow((645-l)/65,2.2)}else r=1;
 const f=l<420?.45+.55*(l-380)/40:l>700?.45+.55*(745-l)/45:1;return[r*f,g*f,b*f]}
const isDark=()=>{const c=hex(C.bg);return c[0]+c[1]+c[2]<380};
function lc(l,a=1){const k=isDark()?1:.74,c=rgbL(l).map(v=>Math.round(255*Math.pow(v,.8)*k));if(isDark()&&l<460){c[0]=Math.max(c[0],120);c[1]=Math.max(c[1],110)}return`rgba(${c[0]},${c[1]},${c[2]},${a})`}
const WL=[];for(let l=400;l<=700;l+=10)WL.push(l);
const WS=WL.reduce((s,l)=>{const c=rgbL(l);return[s[0]+c[0],s[1]+c[1],s[2]+c[2]]},[0,0,0]);
/* 一列圖樣的強度：R={t:'s'|'d'|'f', lam(nm), b(mm) 或 d(mm), r(m), n, al(度), amp}；y 用 mm */
const dyOf=(R,lam=R.lam)=>R.r*lam*1e-3/(R.n||1)/((R.t==='d'?R.d:R.b)*Math.cos(rad(R.al||0)));   // 暗紋間隔 mm
function inten(R,y,lam){if(R.t==='u')return .45;const s=y/Math.hypot(y,R.r*1000)*R.r*1000,q=s/dyOf(R,lam);return(R.t==='d'?Math.cos(PI*q)**2:sinc2(q))*(R.amp||1)}
/* 近場（菲涅耳）數值積分 */
function fresnelCol(R,ys){const N=240,k=PI/(R.lam*1e-6*R.r*1000);const I=ys.map(y=>{let a=0,b=0;for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*R.b,p=k*(x-y)**2;a+=Math.cos(p);b+=Math.sin(p)}return a*a+b*b});const m=Math.max(...I);return I.map(v=>v/m)}

function mkAnim(s,el,step){const lp=loop(step);let vis0=false,paused=false;
 const io=new IntersectionObserver(es=>{vis0=es[es.length-1].isIntersecting;vis0&&!paused&&!RM?lp.start():lp.stop()});io.observe(el);
 s.stop=()=>lp.stop();const b=$('[data-pause]',el);if(b)b.addEventListener('click',()=>{paused=!paused;b.textContent=paused?'▶ 動畫':'❚❚ 動畫';b.setAttribute('aria-pressed',String(paused));paused?lp.stop():lp.start()});return lp}
/* 控制列：滑桿與預設鈕 */
function controls(el,cfg,p,upd){const ctl=el.querySelector('.ctl');
 ctl.innerHTML=(cfg.pre||[]).map((q,i)=>`<button class="sm" data-pre="${i}">${q[0]}</button>`).join('')+
 (cfg.sl||[]).map(s=>`<label><span>${s.l}</span><input type="range" min="${s.min}" max="${s.max}" step="${s.st}" value="${p[s.k]}" data-k="${s.k}" aria-label="${s.l.replace(/<[^>]+>/g,'')}"><b data-kv="${s.k}"></b></label>`).join('')+(cfg.noanim||RM?'':'<button class="sm" data-pause aria-pressed="false">❚❚ 動畫</button>');
 const show=()=>{(cfg.sl||[]).forEach(s=>{const i=$(`[data-k="${s.k}"]`,ctl);i.value=p[s.k];$(`[data-kv="${s.k}"]`,ctl).textContent=s.f?s.f(p[s.k]):ff(p[s.k],3)+(s.u||'')});
  $$('[data-pre]',ctl).forEach((b,i)=>b.classList.toggle('on',Object.entries(cfg.pre[i][1]).every(([k,v])=>typeof v==='number'?near(p[k],v,1e-4):p[k]===v)))};
 $$('input',ctl).forEach(i=>i.addEventListener('input',()=>{p[i.dataset.k]=+i.value;show();upd()}));
 $$('[data-pre]',ctl).forEach(b=>b.addEventListener('click',()=>{Object.assign(p,cfg.pre[+b.dataset.pre][1]);show();upd()}));show()}
const init=cfg=>{const p={};(cfg.sl||[]).forEach(s=>p[s.k]=s.v);Object.assign(p,cfg.p0||{});return p};

/* ---------- 光屏圖樣 ---------- */
function pat(el,cfg){
 const c=cvs(el),out=$('.out',el),p=init(cfg);let ph=0,M=null,buf=document.createElement('canvas'),G=null;
 const U=cfg.unit||{s:'mm',mm:1};
 function build(){M=cfg.make(p);M.span=M.span||cfg.span;out.innerHTML=cfg.out?cfg.out(p,M):''}
 function geo(){const w=c.w,h=c.h,N=M.rows.length,nar=w<560,LW=cfg.lw?(nar?cfg.lw[1]:cfg.lw[0]):(nar?58:92),AW=nar?25:34;
  const SW=N>=3?(nar?w*.25:w*.34):(nar?w*.34:w*.42),cw=(w-SW-AW-LW)/N,st=Math.min(cw-5,nar?(cw>64?28:cw-5):44),cv=cw-st-8;
  return{w,h,N,nar,LW,AW,SW,cw,st,cv,top:24,bot:22,H:h-46,cy:24+(h-46)/2,Y:y=>24+(h-46)/2-y/(M.span*U.mm)*(h-46)/2}}
 function stat(){G=geo();const{w,h,N,nar,AW,SW,cw,st,cv,top,H,Y,LW}=G,d=window.devicePixelRatio||1;buf.width=c.cv.width;buf.height=c.cv.height;const g=buf.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  const X0=SW+AW,n=Math.round(H),ys=[];for(let i=0;i<n;i++)ys.push((.5-(i+.5)/n)*2*M.span*U.mm);
  const S=M.span,stp=[.05,.1,.2,.25,.5,1,2,5,10,20].find(s=>S/s<=(H>300?5.2:3.6))||50;
  for(let k=-Math.floor(S/stp+1e-9);k<=Math.floor(S/stp+1e-9);k++){const yy=Y(k*stp*U.mm);line(g,X0-4,yy,X0,yy,C.mute,1);txt(g,ff(Math.abs(k*stp),2),X0-6,yy+4,{al:'right',col:C.mute,size:11,halo:false})}
  txt(g,U.s,X0-2,top+H+16,{al:'right',col:C.mute,size:11,halo:false});
  M.rows.forEach((R,j)=>{const x=X0+j*cw+2,img=g.createImageData(1,n),Ls=R.white?WL:(R.lams||[R.lam]);
   const fr=R.t==='f'?fresnelCol(R,ys):null,tot=[];
   for(let i=0;i<n;i++){let r=0,gg=0,b=0,s=0;Ls.forEach(l=>{const v=fr?fr[i]:inten(R,ys[i],l),q=rgbL(l);r+=v*q[0];gg+=v*q[1];b+=v*q[2];s+=v});
    if(R.white){r/=WS[0];gg/=WS[1];b/=WS[2]}tot.push(s/Ls.length);
    const mx=Math.max(r,gg,b,1e-9),br=Math.pow(Math.min(1,mx),.45),gm=v=>255*Math.pow(v/mx,.8)*br;img.data.set([gm(r),gm(gg),gm(b),255],i*4)}
   const t=document.createElement('canvas');t.width=1;t.height=n;t.getContext('2d').putImageData(img,0,0);g.drawImage(t,x,top,st,H);g.strokeStyle=C.mute;g.lineWidth=.8;g.strokeRect(x,top,st,H);
   txt(g,nar&&R.ns?R.ns:R.nm||'',x,top-8,{size:nar?11.5:13,b:1,col:C.ink});
   if(cv>18){const x1=x+st+3;line(g,x1,top,x1,top+H,C.line,1);const cu=(f,col,lw,al)=>{g.save();g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=al;g.beginPath();let pen=false;for(let i=0;i<n;i++){const v=f(i);if(v==null){pen=false;continue}const px=x1+Math.min(1,v)*(cv-4),py=top+i+.5;pen?g.lineTo(px,py):g.moveTo(px,py);pen=true}g.stroke();g.restore()};
    if(R.white)[460,540,640].forEach(l=>cu(i=>inten(R,ys[i],l),lc(l),1.6,1));
    else if(R.lams)R.lams.forEach(l=>cu(i=>inten(R,ys[i],l),lc(l),1.6,1));
    else{const col=lc(R.lam);if(R.t==='s'){const y1=dyOf(R);cu(i=>Math.abs(ys[i])>y1?10*tot[i]/(R.amp||1):null,col,1.1,.75)}cu(i=>tot[i],col,2.2,1)}}});
  /* 標記線 */
  const xE=X0+N*cw;let ms=(M.marks||[]).filter(m=>Math.abs(m.y)<=S*1.001).map(m=>({...m,py:Y(m.y*U.mm)})).sort((a,b)=>a.py-b.py);
  ms.forEach(m=>{const a=m.j!=null?X0+m.j*cw+2:X0,b=m.j!=null&&m.j<N-1&&!m.full?X0+(m.j+1)*cw-4:xE;line(g,m.j!=null?a:X0,m.py,b,m.py,C[m.c]||C.pos,1.4,[5,3])});
  const gap=nar?14:16;let L=ms.filter(m=>m.s).map(m=>({...m,ly:m.py}));for(let k=0;k<60;k++)for(let i=1;i<L.length;i++){const q=gap*((L[i-1].s.split('\n').length))-(L[i].ly-L[i-1].ly);if(q>0){L[i].ly+=q/2;L[i-1].ly-=q/2}}
  L.forEach(m=>m.s.split('\n').forEach((s,i)=>txt(g,s,xE+3,m.ly+4+i*gap*.9,{size:nar?11:12.5,b:1,col:C[m.c]||C.pos})));
 }
 function scene(){const g=c.g,{SW,AW,H,cy,top,Y,nar}=G,R=M.rows[M.act??M.rows.length-1],Ls=R.white?[460,540,640]:(R.lams||[R.lam]),sy=Object.assign({b:'b',r:'r'},cfg.sy);
  const xb=SW*.34,xs=xb+Math.max(.22,Math.min(1,M.rf??1))*(SW-10-xb),al=rad(R.al||0),gp=Math.max(5,Math.min(60,M.gap??18)),hb=Math.max(gp/2+6,Math.min(H/2-8,120,al?(Math.min(xb,xs-xb)-5)/Math.sin(al):1e9));
  const dbl2=R.t==='d',y1=dyOf(R,Ls[Ls.length-1]);
  g.save();g.beginPath();g.rect(0,top-4,SW+2,H+8);g.clip();
  /* 中央亮帶光錐 */
  if(!dbl2)Ls.forEach(l=>{const q=dyOf(R,l),a=Y(q),b=Y(-q),e=gp/2*Math.cos(al);g.fillStyle=lc(l,Ls.length>1?.1:.16);g.beginPath();g.moveTo(xb,cy-e);g.lineTo(xs,a);g.lineTo(xs,b);g.lineTo(xb,cy+e);g.fill()});
  /* 波前 */
  Ls.forEach((l,li)=>{const L=(l/(R.n||1))/550*(nar?8.5:13),bh=Math.min(54,hb-6),sw=Ls.length>1?1:1.4;
   for(let x=xb-((1-ph)%1)*L;x>3;x-=L)line(g,x,cy-bh,x,cy+bh,lc(l,.55),sw);
   const src=dbl2?[-gp/2,gp/2]:[0];src.forEach(o=>{for(let k=0;k<40;k++){const rr=(k+ph)*L;if(rr>SW*1.5)break;if(rr<3)continue;const m=26;for(let i=0;i<m;i++){const t0=(-1+2*i/m)*1.25,t1=(-1+2*(i+1)/m)*1.25,tm=(t0+t1)/2,x=xb+rr*Math.cos(tm);if(x>xs)continue;
     const yv=Math.tan(tm)*(xs-xb)/(H/2)*M.span*U.mm,I=dbl2?.16:Math.sqrt(inten(R,yv,l));if(I<.05)continue;g.strokeStyle=lc(l,Math.min(.9,I*.85));g.lineWidth=sw;g.beginPath();g.arc(xb,cy+o,rr,t0,t1);g.stroke()}}})});
  g.restore();
  /* 狹縫板 */
  g.save();g.translate(xb,cy);g.rotate(-al);g.fillStyle=C.ink;
  if(dbl2){const s=3;g.fillRect(-2.5,-hb,5,hb-gp/2-s);g.fillRect(-2.5,-gp/2+s,5,gp-2*s);g.fillRect(-2.5,gp/2+s,5,hb-gp/2-s)}else{g.fillRect(-2.5,-hb,5,hb-gp/2);g.fillRect(-2.5,gp/2,5,hb-gp/2)}g.restore();
  if(al){const e=gp/2;line(g,xb-30,cy-e*Math.cos(al),xb+8,cy-e*Math.cos(al),C.k,1.2,[3,3]);line(g,xb-30,cy+e*Math.cos(al),xb+8,cy+e*Math.cos(al),C.k,1.2,[3,3])}
  line(g,xs,top,xs,top+H,C.ink,2.4);line(g,3,cy,SW+AW-2,cy,C.mute,1,[4,4]);
  if(!dbl2&&!M.noy1){const l=Ls[Ls.length-1],q=dyOf(R,l);if(q<M.span*U.mm)[q,-q].forEach(v=>line(g,xs,Y(v),SW+AW-2,Y(v),lc(l,.6),1,[2,3]))}
  if(M.probe!=null){const py=Y(M.probe*U.mm),e=gp/2*Math.cos(al);line(g,xb,cy-e,xs,py,C.u,1.6);line(g,xb,cy+e,xs,py,C.u,1.6);dot(g,xs,py,4.5,C.u);txt(g,M.pn||'P',xs-8,py-7,{b:1,col:C.u,al:'right'});line(g,xs,py,G.w-G.LW,py,C.u,1.4)}
  txt(g,dbl2?(sy.d||'d'):sy.b,xb-9,cy-gp/2-5,{al:'right',b:1,font:'italic 600 15px Literata,serif'});
  const yb=top+H+12;if(sy.r){arrow(g,(xb+xs)/2,yb,xb,yb,C.mute,1.3,6);arrow(g,(xb+xs)/2,yb,xs,yb,C.mute,1.3,6);txt(g,sy.r,(xb+xs)/2,yb+4,{al:'center',font:'italic 600 14px Literata,serif'})}
 }
 function draw(){if(!G)return;const g=c.g;g.clearRect(0,0,c.w,c.h);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(buf,0,0);g.restore();scene()}
 const rebuild=()=>{build();stat()};
 controls(el,cfg,p,()=>{rebuild();draw()});rebuild();
 const s={c,draw,rebuild};mkAnim(s,el,dt=>{ph=(ph+dt*.8)%1;if(vis(s))draw()});return s}

/* ---------- 半波帶與相位向量 ---------- */
function zones(el,cfg){
 cfg=Object.assign({noanim:true},cfg);cfg.sl=cfg.sl||[{k:'q',l:'光程差 <i>b</i> sin<i>θ</i> ÷ <i>λ</i>',min:0,max:4,st:.01,v:cfg.q??1,f:v=>ff(v,2)}];
 const c=cvs(el),out=$('.out',el),p=init(cfg),N=48;let W=4;
 const name=q=>{const r=Math.round(q);if(q<.02)return'中央亮帶中線（所有光線同相）';if(near(q,r,.004)&&r>0)return`第${'一二三四'[r-1]}暗紋：切成 ${2*r} 個半波帶，兩兩抵消`;if(q<1)return'仍在中央亮帶內：不能完全配對抵消';const m=Math.floor(q);return Math.abs(q-m-.5)<.004?`第${'一二三四'[m-1]}亮帶中線：切成 ${2*m+1} 等份，${2*m} 份抵消，剩 1 份`:`第${'一二三四'[m-1]}亮帶內`};
 function draw(){const{g,w,h}=c,q=p.q,nar=w<520;g.clearRect(0,0,w,h);const H1=h*.66,x0=nar?38:70,yA=34,yB=H1-26,Hs=yB-yA,th=rad(Math.min(30,q*8.5)),lw=nar?w*.56:w*.58;
  const sn=Math.sin(th),cs=Math.cos(th),mm=2*Math.floor(q+1e-6);
  const zc=i=>{const z=Math.floor((i+.5)/N*2*q);return z>=mm?C.k:(z%2?C.neg:C.pos)};
  /* 光線與垂線 */
  g.save();g.beginPath();g.rect(0,0,lw-4,H1);g.clip();
  for(let i=0;i<N;i+=2){const y=yA+(i+.5)/N*Hs,z=Math.floor((i+.5)/N*2*q);line(g,x0,y,x0+lw,y-lw*Math.tan(th),zc(i),1.1);}
  const t=Hs*sn,ex=x0+t*cs,ey=yB-t*sn;if(q>.05){line(g,x0,yA,ex,ey,C.ink,1.5,[5,3]);line(g,x0,yB,ex,ey,C.u,4);}
  g.restore();
  line(g,x0,6,x0,yA,C.ink,5);line(g,x0,yB,x0,H1-4,C.ink,5);
  for(let i=0;i<N;i++){g.fillStyle=zc(i);g.fillRect(x0-5,yA+i/N*Hs,6,Hs/N+.6)}
  const pts=cfg.pts||['A','B'];pts.forEach((s,i)=>{const y=yA+i/(pts.length-1)*Hs;line(g,x0-9,y,x0+2,y,C.ink,1.2);txt(g,s,x0-13,y+5,{al:'right',b:1})});
  if(q>.05)txt(g,`${ff(q,2)} λ`,Math.min(ex+8,lw-50),ey+18,{b:1,col:C.u,size:14});
  if(q>.15&&!(nar&&cfg.pts)){txt(g,'往 P 點',lw-10,16,{al:'right',col:C.mute,size:12})}
  if(cfg.pts&&cfg.pts.length===7&&q>.05){const y=yA+Hs/6;txt(g,`${pts[0]}、${pts[1]} 差 ${ff(q/6,3)} λ`,x0+14,yA-12,{size:12.5,b:1,col:C.u})}
  /* 相位向量 */
  const bx=lw+6,bw=w-bx-10,cyv=H1*.5,sc=bw*.96*(1+1.1*Math.min(1,q/1.5));let xs=[],minx=0,maxx=0,miny=0,maxy=0,X=0,Yy=0;
  for(let i=0;i<N;i++){const a=2*PI*q*((i+.5)/N-.5);const nx=X+Math.cos(a)/N,ny=Yy+Math.sin(a)/N;xs.push([X,Yy,nx,ny,i]);X=nx;Yy=ny;minx=Math.min(minx,X);maxx=Math.max(maxx,X);miny=Math.min(miny,Yy);maxy=Math.max(maxy,Yy)}
  const ox=bx+bw/2-(minx+maxx)/2*sc,oy=cyv-(miny+maxy)/2*sc;
  txt(g,'各段波相加',bx+bw/2,18,{al:'center',b:1});xs.forEach(v=>line(g,ox+v[0]*sc,oy+v[1]*sc,ox+v[2]*sc,oy+v[3]*sc,zc(v[4]),3));
  if(Math.hypot(X,Yy)*sc>3)arrow(g,ox,oy,ox+X*sc,oy+Yy*sc,C.ink,3,11);else dot(g,ox,oy,5,C.ink);
  txt(g,`合振幅 ${ff(Math.abs(X),3)}`,bx+bw/2,H1-10,{al:'center',size:13});
  /* 強度曲線 */
  const b={x:nar?30:44,y:H1+22,w:w-(nar?44:64),h:h-H1-44};const P=panel(g,b,[0,W],[0,1.05],{xl:'b sinθ／λ',yl:'',xt:[[.5,'½'],[1,'1'],[1.5,'1½'],[2,'2'],[2.5,'2½'],[3,'3']]});
  curve(g,P,v=>v>=1?10*sinc2(v):NaN,C.mute,1.2,{from:1});curve(g,P,sinc2,C.ink,2.2);
  txt(g,'強度（細線：側邊放大 10 倍）',b.x+b.w,b.y+2,{al:'right',size:12,col:C.mute});const pk=q>=1?Math.min(1,10*sinc2(q)):sinc2(q);line(g,P.X(q),b.y,P.X(q),b.y+b.h,C.u,1.2,[3,3]);dot(g,P.X(q),P.Y(pk),5,C.u);
  out.innerHTML=`<b>${name(q)}</b>，相對強度 ${ff(sinc2(q)*100,1)}%`+(cfg.out?cfg.out(q):'');}
 controls(el,cfg,p,()=>draw());return{c,draw}}

/* ---------- 二維波動場：點波源疊加 ---------- */
function field(el,cfg){
 const c=cvs(el),out=$('.out',el),p=init(cfg);let ph=0,A=null,off=document.createElement('canvas'),im=null;
 function build(){const w=c.w,h=c.h,S=cfg.set(p,w,h);const cs=S.cs||2.5,gw=Math.ceil(w/cs),gh=Math.ceil(h/cs),xb=w*(S.xb||.26);off.width=gw;off.height=gh;im=off.getContext('2d').createImageData(gw,gh);
  const re=new Float32Array(gw*gh),ii=new Float32Array(gw*gh),k=2*PI/S.lam,M=S.geo?0:Math.max(1,Math.ceil(S.slit/S.lam*7)),src=[],wt=[];if(S.half){const dy=S.lam/6;for(let y=h/2-dy/2,q=0;y>-h*2.2;y-=dy,q++){src.push(y);const u=(h/2-y)/(h*2.7);wt.push(u<.5?1:Math.cos((u-.5)*PI)**2)}}else if(S.dbl){src.push(h/2-S.dbl/2,h/2+S.dbl/2);wt.push(1,1)}else for(let i=0;i<M;i++){src.push(h/2+((i+.5)/M-.5)*S.slit);wt.push(1)}
  const nm=S.geo?1:S.half?Math.sqrt(1/S.lam)*S.lam/6:S.dbl?3.2:Math.sqrt(S.lam)/M*Math.max(1,S.slit/S.lam);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=(i+.5)*cs,y=(j+.5)*cs,o=j*gw+i;if(x<xb&&S.geo){re[o]=2;continue}if(x<xb){re[o]=.8*Math.cos(k*(x-xb));ii[o]=.8*Math.sin(k*(x-xb));continue}
   if(S.geo){if(Math.abs(y-h/2)<S.slit/2)re[o]=2;continue}
   let a=0,b=0;for(let z=0;z<src.length;z++){const q=src[z],r=Math.hypot(x-xb,y-q)+.5,f=wt[z]*(1+(x-xb)/r)/2/Math.sqrt(r),t=k*r;a+=f*Math.cos(t);b+=f*Math.sin(t)}re[o]=a*nm;ii[o]=b*nm}
  A={re,ii,gw,gh,xb,S,cs};S.A=A;out.innerHTML=cfg.out(p,S)}
 function draw(){if(!A)return;const{g,w,h}=c,{re,ii,gw,gh,xb,S}=A,co=Math.cos(2*PI*ph),si=Math.sin(2*PI*ph),bg=hex(C.bg),a1=hex(S.col?C[S.col]:C.neg),D=im.data;
  for(let o=0;o<gw*gh;o++){let v=re[o]*co+ii[o]*si;if(S.geo)v=re[o]?.7:0;else v=v>0?Math.min(1,v):0;for(let q=0;q<3;q++)D[o*4+q]=bg[q]+(a1[q]-bg[q])*v*.85;D[o*4+3]=255}
  off.getContext('2d').putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(off,0,0,gw*A.cs,gh*A.cs);
  g.fillStyle=C.ink;if(S.half)g.fillRect(xb-7,h/2,14,h/2);else if(S.dbl){const e=S.dbl/2;g.fillRect(xb-3,0,6,h/2-e-3);g.fillRect(xb-3,h/2-e+3,6,2*e-6);g.fillRect(xb-3,h/2+e+3,6,h)}else{g.fillRect(xb-3,0,6,h/2-S.slit/2);g.fillRect(xb-3,h/2+S.slit/2,6,h/2-S.slit/2)}cfg.over&&cfg.over(g,w,h,xb,S,p)}
 const rebuild=()=>build();controls(el,cfg,p,()=>{build();draw()});build();const s={c,draw,rebuild};mkAnim(s,el,dt=>{ph=(ph+dt*.7)%1;if(vis(s))draw()});return s}
/* 第一暗紋方向線 */
function darkLines(g,w,h,xb,S,lab=true){const q=S.lam/S.slit;if(q>=1)return;const t=Math.asin(q),L=Math.min((w-xb-6)/Math.cos(t),(h/2-16)/Math.sin(t)||1e9);[1,-1].forEach(s=>line(g,xb,h/2,xb+L*Math.cos(t),h/2-s*L*Math.sin(t),C.pos,2,[7,5]));if(lab)txt(g,'第一暗紋 '+ff(t*180/PI,1)+'°',Math.min(w-8,xb+L*Math.cos(t)),Math.max(16,h/2-L*Math.sin(t)-6),{al:'right',b:1,col:C.pos})}
