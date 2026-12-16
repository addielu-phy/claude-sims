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
function inten(R,y,lam){const s=y/Math.hypot(y,R.r*1000)*R.r*1000,q=s/dyOf(R,lam);return(R.t==='d'?Math.cos(PI*q)**2:sinc2(q))*(R.amp||1)}
/* 近場（菲涅耳）數值積分 */
function fresnelCol(R,ys){const N=240,k=PI/(R.lam*1e-6*R.r*1000);const I=ys.map(y=>{let a=0,b=0;for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*R.b,p=k*(x-y)**2;a+=Math.cos(p);b+=Math.sin(p)}return a*a+b*b});const m=Math.max(...I);return I.map(v=>v/m)}

function mkAnim(s,el,step){const lp=loop(step);let vis0=false,paused=false;
 const io=new IntersectionObserver(es=>{vis0=es[es.length-1].isIntersecting;vis0&&!paused&&!RM?lp.start():lp.stop()});io.observe(el);
 s.stop=()=>lp.stop();const b=$('[data-pause]',el);if(b)b.addEventListener('click',()=>{paused=!paused;b.textContent=paused?'▶ 波動動畫':'❚❚ 波動動畫';b.setAttribute('aria-pressed',String(paused));paused?lp.stop():lp.start()});return lp}
/* 控制列：滑桿與預設鈕 */
function controls(el,cfg,p,upd){const ctl=el.querySelector('.ctl');
 ctl.innerHTML=(cfg.pre||[]).map((q,i)=>`<button class="sm" data-pre="${i}">${q[0]}</button>`).join('')+
 (cfg.sl||[]).map(s=>`<label><span>${s.l}</span><input type="range" min="${s.min}" max="${s.max}" step="${s.st}" value="${p[s.k]}" data-k="${s.k}" aria-label="${s.l.replace(/<[^>]+>/g,'')}"><b data-kv="${s.k}"></b></label>`).join('')+(cfg.noanim||RM?'':'<button class="sm" data-pause aria-pressed="false">❚❚ 波動動畫</button>');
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
 function build(){const w=c.w,h=c.h,S=cfg.set(p,w,h);const cs=2.5,gw=Math.ceil(w/cs),gh=Math.ceil(h/cs),xb=w*(S.xb||.26);off.width=gw;off.height=gh;im=off.getContext('2d').createImageData(gw,gh);
  const re=new Float32Array(gw*gh),ii=new Float32Array(gw*gh),k=2*PI/S.lam,M=S.geo?0:Math.max(1,Math.ceil(S.slit/S.lam*7)),src=[];for(let i=0;i<M;i++)src.push(h/2+((i+.5)/M-.5)*S.slit);
  const nm=S.geo?1:Math.sqrt(S.lam)/M*Math.max(1,S.slit/S.lam);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=(i+.5)*cs,y=(j+.5)*cs,o=j*gw+i;if(x<xb&&S.geo){re[o]=2;continue}if(x<xb){re[o]=.8*Math.cos(k*(x-xb));ii[o]=.8*Math.sin(k*(x-xb));continue}
   if(S.geo){if(Math.abs(y-h/2)<S.slit/2)re[o]=2;continue}
   let a=0,b=0;for(const q of src){const r=Math.hypot(x-xb,y-q)+.5,f=(1+(x-xb)/r)/2/Math.sqrt(r),t=k*r;a+=f*Math.cos(t);b+=f*Math.sin(t)}re[o]=a*nm;ii[o]=b*nm}
  A={re,ii,gw,gh,xb,S,cs};out.innerHTML=cfg.out(p,S)}
 function draw(){if(!A)return;const{g,w,h}=c,{re,ii,gw,gh,xb,S}=A,co=Math.cos(2*PI*ph),si=Math.sin(2*PI*ph),bg=hex(C.bg),a1=hex(S.col?C[S.col]:C.neg),D=im.data;
  for(let o=0;o<gw*gh;o++){let v=re[o]*co+ii[o]*si;if(S.geo)v=re[o]?.7:0;else v=v>0?Math.min(1,v):0;for(let q=0;q<3;q++)D[o*4+q]=bg[q]+(a1[q]-bg[q])*v*.85;D[o*4+3]=255}
  off.getContext('2d').putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(off,0,0,gw*A.cs,gh*A.cs);
  g.fillStyle=C.ink;g.fillRect(xb-3,0,6,h/2-S.slit/2);g.fillRect(xb-3,h/2+S.slit/2,6,h/2-S.slit/2);cfg.over&&cfg.over(g,w,h,xb,S,p)}
 const rebuild=()=>build();controls(el,cfg,p,()=>{build();draw()});build();const s={c,draw,rebuild};mkAnim(s,el,dt=>{ph=(ph+dt*.7)%1;if(vis(s))draw()});return s}
/* 第一暗紋方向線 */
function darkLines(g,w,h,xb,S,lab=true){const q=S.lam/S.slit;if(q>=1)return;const t=Math.asin(q),L=Math.min((w-xb-6)/Math.cos(t),(h/2-16)/Math.sin(t)||1e9);[1,-1].forEach(s=>line(g,xb,h/2,xb+L*Math.cos(t),h/2-s*L*Math.sin(t),C.pos,2,[7,5]));if(lab)txt(g,'第一暗紋 '+ff(t*180/PI,1)+'°',Math.min(w-8,xb+L*Math.cos(t)),Math.max(16,h/2-L*Math.sin(t)-6),{al:'right',b:1,col:C.pos})}
/* ================= 各題模擬設定（Claude 製作） ================= */
const DV=v=>ff(v,3);
const sLam=(v=500,l='波長 <i>λ</i>',k='L')=>({k,l,min:400,max:700,st:5,v,u:' nm'});
const CM={s:'cm',mm:10},MM={s:'mm',mm:1};
const hb=f=>Math.max(5,Math.min(60,f));
SIM.hero=el=>field(el,{sl:[{k:'q',l:'縫寬 <i>b</i> ÷ 波長 <i>λ</i>',min:.5,max:8,st:.1,v:3,f:v=>ff(v,1)}],set:(p,w,h)=>{const lam=w<520?13:17;return{lam,slit:p.q*lam}},
 over:(g,w,h,xb,S)=>{darkLines(g,w,h,xb,S);txt(g,'平行光',10,20,{b:1});txt(g,'b',xb-12,h/2+5,{al:'right',font:'italic 600 17px Literata,serif'})},
 out:p=>p.q>1?`第一暗紋在 sin<i>θ</i> = <i>λ</i>/<i>b</i> = ${ff(1/p.q,3)}，<i>θ</i> = ${ff(Math.asin(1/p.q)*180/PI,1)}°，中央亮帶張角 ${ff(2*Math.asin(1/p.q)*180/PI,1)}°`:'縫寬不大於波長：沒有暗紋，波幾乎向四面八方散開'});
SIM.ex1=el=>zones(el,{q:1.5,pts:['a','b','c','d','e','f','g'],pre:[['(1) 第一亮帶中線',{q:1.5}],['(2) a、b 差 λ/3',{q:2}]],out:q=>`<br>a、g 光程差 ${ff(q,2)}λ；相鄰兩點差 ${ff(q/6,3)}λ`+okIf(near(q,1.5),'(1) a、g 差 3λ/2')+okIf(near(q,2),'(2) λ/3 × 6 = 2λ，第二暗紋，答 (B)')});
SIM.ex2=el=>pat(el,{unit:MM,span:10,pre:[['題目條件',{L:500,b:.6,r:2.4}]],sl:[sLam(500),{k:'b',l:'縫寬 <i>b</i>',min:.3,max:1.2,st:.05,v:.6,u:' mm'},{k:'r',l:'屏距 <i>r</i>',min:1,max:3,st:.1,v:2.4,u:' m'}],
 make:p=>{const R={t:'s',lam:p.L,b:p.b,r:p.r,nm:'繞射條紋'},d=dyOf(R);return{rows:[R],gap:26*p.b/.6,rf:p.r/3,marks:[{y:d,s:'第一暗紋'},{y:-d,s:'第一暗紋'},{y:4*d,s:'第四暗紋',c:'neg'}]}},
 out:(p,M)=>{const d=dyOf(M.rows[0]);return`中央亮紋寬 2Δ<i>y</i> = <b>${DV(2*d)} mm</b>，第四暗紋 4Δ<i>y</i> = <b>${DV(4*d)} mm</b>，sin<i>θ</i>₄ = ${ff(4*d/p.r/1000,5)}`+okIf(near(d,2)&&near(p.r,2.4),'4 mm、8 mm、sin⁻¹(1/300)')}});
SIM.ex3=el=>pat(el,{unit:MM,span:14,pre:[['兩者重合',{a:600,c:400}]],sl:[sLam(600,'<i>λ</i>₁','a'),sLam(500,'<i>λ</i>₂','c')],
 make:p=>{const A={t:'s',lam:p.a,b:.1,r:1,nm:'λ₁'},B={t:'s',lam:p.c,b:.1,r:1,nm:'λ₂'};return{rows:[A,B],act:0,marks:[{y:dyOf(A),s:'λ₁ 暗紋 1',c:'pos'},{y:1.5*dyOf(B),s:'λ₂ 亮帶 1',c:'neg'}]}},
 out:p=>`<i>λ</i>₁/<i>λ</i>₂ = <b>${ff(p.a/p.c,3)}</b>（<i>b</i> = 0.1 mm、<i>r</i> = 1 m）`+okIf(near(p.a/p.c,1.5,3e-3),'λ₁ 第一暗紋與 λ₂ 第一亮帶中線在同一高度，比值 3/2')});
SIM.p1=el=>field(el,{p0:{m:0},pre:[['聲波 340 Hz（1 m）',{m:0}],['聲波 1000 Hz（0.34 m）',{m:1}],['聲波 3400 Hz（0.1 m）',{m:2}],['可見光（5×10⁻⁷ m）',{m:3}]],
 set:(p,w,h)=>{const s=h*.24,l=[1,.34,.1,1][p.m];return{slit:s,lam:s*l/.9,geo:p.m===3,col:p.m===3?'k':'neg'}},over:(g,w,h,xb,S,p)=>{txt(g,'門寬 0.9 m',xb+10,h-12,{b:1});if(p.m<3)darkLines(g,w,h,xb,S,p.m>0)},
 out:p=>['波長 1 m ＞ 門寬 0.9 m：聲波繞到門後各處，躲在牆後也聽得到。','波長 0.34 m：中央亮帶張角仍有 44°，明顯散開。','波長 0.1 m：張角約 13°，高音的指向性較強。','波長只有門寬的 180 萬分之一：張角約 6×10⁻⁵ 度，看起來就是直進，牆後是暗的。<br><span class="ok">✓ 差別在波長，答 (A)</span>'][p.m]});
SIM.p2=el=>{const c=cvs(el),out=$('.out',el),cfg={noanim:true,p0:{m:0},pre:[['針孔',{m:0}],['凸透鏡 f = 6 cm',{m:1}],['凸透鏡 f = 12 cm',{m:2}],['凹透鏡 f = −6 cm',{m:3}],['孔縮到 1 μm',{m:4}]],sl:[{k:'l',l:'屏距 <i>ℓ</i>',min:4,max:25,st:.5,v:10,u:' cm'}]},p=init(cfg);
 function flame(g,x,y,s,up,a){g.save();g.globalAlpha=a;g.translate(x,y);g.scale(1,up?1:-1);g.fillStyle=C.k;g.beginPath();g.moveTo(0,-s);g.quadraticCurveTo(s*.28,-s*.6,0,-s*.5);g.quadraticCurveTo(-s*.28,-s*.6,0,-s);g.fill();g.fillStyle=C.neg;g.fillRect(-s*.07,-s*.5,s*.14,s*.5);g.restore()}
 function draw(){const{g,w,h}=c,k=(w-40)/37,xo=18,xh=xo+10*k,xs=xh+p.l*k,cy=h*.5,ho=2.6*k,hi=ho*p.l/10,f=[0,6,12,-6,0][p.m],D=p.m===0?.08:p.m===4?.0001:2.4;g.clearRect(0,0,w,h);line(g,4,cy,w-4,cy,C.line,1,[4,4]);
  flame(g,xo,cy,ho,true,1);line(g,xs,16,xs,h-26,C.ink,3);const ap=f?D/2*k:2.5;line(g,xh,16,xh,cy-ap,C.ink,4);line(g,xh,cy+ap,xh,h-26,C.ink,4);
  let li=f?1/(1/f-1/10):0,bl;if(f)bl=D*Math.abs(1-p.l/li);else bl=p.m===4?2*p.l*5e-5/D:D*(10+p.l)/10;const bp=bl*k;
  if(f){g.save();g.strokeStyle=C.u;g.fillStyle=C.u;g.globalAlpha=.35;g.beginPath();if(f>0){g.ellipse(xh,cy,5,ap,0,0,7)}else{g.moveTo(xh-6,cy-ap);g.quadraticCurveTo(xh,cy,xh-6,cy+ap);g.lineTo(xh+6,cy+ap);g.quadraticCurveTo(xh,cy,xh+6,cy-ap)}g.fill();g.restore()}
  [[1,C.pos],[0,C.neg]].forEach(([t,col])=>{const yo=cy-ho*t;[-1,1].forEach(s=>{const ya=cy+s*(f?ap:p.m===4?0:1.5),yi=cy+hi*t+(f?(ya-cy)*(1-p.l/li):s*bp/2);line(g,xo,yo,xh,ya,col,1.2);line(g,xh,ya,xs,yi,col,1.2)})});
  const n=13,al=bp<4?1:Math.max(.05,Math.min(.5,7/bp));if(bp<4)flame(g,xs+9,cy,hi,false,1);else for(let i=0;i<n;i++)flame(g,xs+9,cy+(i/(n-1)-.5)*bp,hi,false,al/2+.03);
  txt(g,'蠟燭',xo-8,h-8,{size:12.5});txt(g,f?'透鏡':'針孔',xh,h-8,{al:'center',size:12.5});txt(g,'屏幕',xs,h-8,{al:'center',size:12.5});
  const z=ff(p.l/10,2);out.innerHTML=[`倒立像，放大率 <i>ℓ</i>/10 = <b>${z}</b>：<i>ℓ</i> 越大像越大。<span class="ok">✓ (A)(B) 正確</span>`,`成像位置 1/(1/6 − 1/10) = 15 cm；現在屏在 ${ff(p.l,1)} cm，模糊約 ${ff(bl,2)} cm`+okIf(near(p.l,15),'屏在 15 cm 時成清晰倒立實像'),'f = 12 cm ＞ 物距 10 cm：只有虛像，移動屏也得不到清晰像。<span class="no">✗ (C)「任何」不成立</span>','凹透鏡對實物永遠只成虛像，屏上怎麼移都模糊。<span class="ok">✓ (D) 正確</span>',`孔徑 1 μm 只有波長的 2 倍，繞射光斑寬約 2<i>ℓλ</i>/<i>D</i> = ${ff(bl,1)} cm，比像還大，像糊掉。<span class="ok">✓ (E) 正確</span>`][p.m]}
 controls(el,cfg,p,draw);return{c,draw}};
SIM.p3=el=>{const c=cvs(el),out=$('.out',el),cfg={noanim:true,p0:{n:1,x:4},pre:[['(A)',{x:0,n:2,a:90}],['(B)',{x:1,n:2,a:0}],['(C)',{x:2,n:2,a:90}],['(D)',{x:3,n:1,a:90}],['(E)',{x:4,n:1,a:0}]],sl:[{k:'a',l:'狹縫轉角（0° 直立、90° 橫置）',min:0,max:90,st:1,v:0,u:'°'}]},p=init(cfg),O=[[0,1],[1,0],[0,0],[1,1],[0,0]];/* [鉛直?, 等寬?] */
 const T=document.createElement('canvas');T.width=T.height=180;
 function draw(){const{g,w,h}=c,s=Math.min((w-36)/3,h-50);let y0=30;const a=rad(p.a),im=T.getContext('2d').createImageData(180,180);g.clearRect(0,0,w,h);
  for(let j=0;j<180;j++)for(let i=0;i<180;i++){const x=(i-90)/90,y=(j-90)/90,u=x*Math.cos(a)+y*Math.sin(a),v=-x*Math.sin(a)+y*Math.cos(a);const I=(p.n===1?sinc2(u/.22):Math.cos(PI*u/.22)**2*sinc2(u/1.1))*Math.exp(-((v/.07)**2)),q=Math.pow(I,.4);im.data.set([255*q,50*q*q,40*q*q,255],(j*180+i)*4)}
  T.getContext('2d').putImageData(im,0,0);y0=Math.max(30,(h-s)/2);const bx=i=>(w-3*s-20)/2+i*(s+10);
  txt(g,'狹縫',bx(0)+s/2,y0-12,{al:'center',b:1});txt(g,'實際圖樣',bx(1)+s/2,y0-12,{al:'center',b:1});txt(g,'選項所畫',bx(2)+s/2,y0-12,{al:'center',b:1});
  g.fillStyle=C.ink;g.fillRect(bx(0),y0,s,s);g.save();g.translate(bx(0)+s/2,y0+s/2);g.rotate(a);g.fillStyle=C.bg;(p.n===1?[0]:[-s*.07,s*.07]).forEach(o=>g.fillRect(o-s*.018,-s*.2,s*.036,s*.4));g.restore();
  g.drawImage(T,bx(1),y0,s,s);g.strokeStyle=C.mute;g.strokeRect(bx(2),y0,s,s);const[vt,eq]=O[p.x],X=bx(2)+s/2,Yc=y0+s/2;g.fillStyle=C.ink;[-2,-1,0,1,2].forEach(i=>{const big=!eq&&i===0,o=eq?i*s*.15:Math.sign(i)*(s*.2+(Math.abs(i)-1)*s*.14),rl=big?s*.12:s*.066,rs=big?s*.06:s*.04;g.beginPath();g.ellipse(X+(vt?0:o),Yc+(vt?o:0),vt?rs:rl,vt?rl:rs,0,0,7);g.fill()});
  const gv=p.a>45,ge=p.n===2,okd=vt===(gv?1:0),okw=!!eq===ge,q='ABCDE'[p.x];
  out.innerHTML=`${p.n===1?'單狹縫：中央亮帶兩倍寬':'雙狹縫：條紋等寬'}；縫${p.a===0?'直立，條紋左右展開':p.a===90?'橫置，條紋上下展開':'斜放，條紋沿垂直於縫的方向展開'}。`+((p.a===0||p.a===90)?`<br>選項 (${q})：展開方向 ${okd?'<span class="ok">對</span>':'<span class="no">錯</span>'}、中央寬度 ${okw?'<span class="ok">對</span>':'<span class="no">錯</span>'}`+(okd&&okw?'　<span class="ok">✓ 答 (E)</span>':''):'')}
 controls(el,cfg,p,draw);return{c,draw}};
SIM.p4=el=>pat(el,{unit:MM,span:18,sl:[{k:'b',l:'縫寬 <i>b</i>',min:.06,max:.2,st:.01,v:.08,u:' mm'}],make:p=>{const R=o=>Object.assign({t:'s',b:p.b,r:1},o);const rows=[R({lam:450,nm:'藍 450',ns:'藍光'}),R({lam:650,nm:'紅 650',ns:'紅光'}),R({lam:550,white:true,nm:'白光'})];return{rows,gap:24*p.b/.1,noy1:true,marks:[{y:dyOf(rows[0]),s:'藍光\n第一暗紋',c:'neg'},{y:-dyOf(rows[1]),s:'紅光\n第一暗紋',c:'pos'}]}},
 out:(p,M)=>`藍光第一暗紋 ${DV(dyOf(M.rows[0]))} mm，紅光 ${DV(dyOf(M.rows[1]))} mm：最靠近中央的暗區先缺藍紫光，邊緣偏紅。<br>縫越寬，中央亮區越窄（(E) 錯）。`});
SIM.p5=el=>pat(el,{unit:MM,span:18,sl:[sLam(500)],make:p=>{const A={t:'s',lam:p.L,b:.1,r:1,nm:'單色光'},d=dyOf(A);return{rows:[A,{t:'s',lam:550,b:.1,r:1,white:true,nm:'白光'}],act:0,marks:[{y:d,s:'中央亮帶',j:0,full:1},{y:-d,s:'寬 2Δy',j:0,full:1},{y:2*d,s:'其他寬 Δy',c:'neg',j:0,full:1}]}},
 out:(p,M)=>{const d=dyOf(M.rows[0]);return`Δ<i>y</i> = ${DV(d)} mm：中央亮帶 ${DV(2*d)} mm、其他亮帶 ${DV(d)} mm，不等寬；第一亮帶只有中央的 4.7%，不等亮。`}});
SIM.p6=el=>pat(el,{unit:{s:'p',mm:10},span:2.6,pre:[['原來',{k:1,c:1}],['題目改變後',{k:2,c:.5}]],sl:[{k:'k',l:'屏距倍數',min:1,max:3,st:.1,v:2,u:' 倍'},{k:'c',l:'縫寬倍數',min:.5,max:1,st:.05,v:.5,u:' 倍'}],
 make:p=>{const A={t:'s',lam:500,b:.1,r:1,nm:'原來'},B={t:'s',lam:500,b:.1*p.c,r:p.k,nm:'改變後',ns:'改變後'},d=dyOf(B)/10;return{rows:[A,B],gap:32*p.c,rf:p.k/3,marks:[{y:d,s:'暗紋 1'},{y:2*d,s:'暗紋 2',c:'neg'},{y:.5,s:'原暗紋 1',c:'mute',j:0}].filter(m=>m.y<2.6&&(m.c!=='mute'||d>.6))}},
 out:(p,M)=>`Δ<i>y</i>′ = ${DV(p.k/p.c)} Δ<i>y</i> = <b>${DV(p.k/p.c/2)} p</b>（原來 Δ<i>y</i> = p/2）`+okIf(near(p.k,2)&&near(p.c,.5),'相鄰暗紋間距變為 2p，答 (D)')});
SIM.p7=el=>pat(el,{lw:[92,74],unit:CM,span:4.6,pre:[['找到答案',{L:600}]],sl:[sLam(480)],make:p=>{const R={t:'s',lam:p.L,b:.1,r:2,nm:'繞射條紋'},d=dyOf(R)/10;return{rows:[R],gap:20,marks:[{y:3*d,s:'第三暗紋'},{y:3.6,s:'量得 3.6 cm',c:'neg'}]}},
 out:(p,M)=>`第三暗紋位置 = <b>${DV(3*dyOf(M.rows[0])/10)} cm</b>`+okIf(p.L===600,'λ = 600 nm = 6000 Å')});
SIM.p8=el=>pat(el,{noanim:false,sy:{b:'a'},unit:{s:'mm',mm:1},span:.3,pre:[['題目條件 r = a²/2λ',{r:40}],['遠場 r = 4a²/λ',{r:320}]],sl:[{k:'r',l:'屏距 <i>r</i>',min:10,max:400,st:5,v:40,u:' mm'}],make:p=>{const A={t:'s',lam:500,b:.2,r:p.r/1000,nm:'遠場公式',ns:'遠場式'},B={t:'f',lam:500,b:.2,r:p.r/1000,nm:'實際（近場）',ns:'實際'};return{rows:[A,B],act:0,span:Math.max(.3,dyOf(A)*1.5),gap:30,rf:.3+.7*p.r/400,marks:[{y:.1,s:'縫的上緣',c:'k'},{y:-.1,s:'縫的下緣',c:'k'}]}},
 out:(p,M)=>{const D=2*dyOf(M.rows[0]);return`取 <i>a</i> = 0.2 mm、<i>λ</i> = 500 nm：公式中央亮帶寬 = <b>${DV(D)} mm</b>`+okIf(near(D,.2),'等於縫寬 a，r = a²/2λ = 40 mm')+(p.r<160?'<br>右欄是把近距離的光程差完整算進去的結果：這麼近時還沒有標準的繞射條紋。':'')}});
SIM.p9=el=>pat(el,{unit:MM,span:.42,pre:[['找到答案',{b:4}]],sl:[{k:'b',l:'縫寬 <i>b</i>',min:3,max:8,st:.1,v:6,u:' mm'}],make:p=>{const R={t:'s',lam:600,b:p.b,r:.4,nm:'繞射條紋'},d=dyOf(R);return{rows:[R],gap:24*p.b/4,marks:[{y:d,s:'第一暗紋'},{y:5*d,s:'第五暗紋',c:'neg'}]}},
 out:(p,M)=>`第一到第五暗紋 = 4Δ<i>y</i> = <b>${DV(4*dyOf(M.rows[0]))} mm</b>`+okIf(near(p.b,4),'間距 0.24 mm，縫寬 4 mm')});
SIM.p10=el=>field(el,{pre:[['題目 φ = 45°',{f:45}],['φ = 60°',{f:60}],['φ = 80°',{f:80}]],sl:[{k:'f',l:'遮闌張角 <i>φ</i>',min:15,max:80,st:1,v:45,u:'°'}],set:(p,w,h)=>{const lam=w<520?12:15;return{lam,slit:2*lam,xb:.14}},
 over:(g,w,h,xb,S,p)=>{darkLines(g,w,h,xb,S,false);const xB=Math.min(w-34,xb+(h/2-20)/Math.tan(rad(40))),xC=xB+16,t=(xB-xb)*Math.tan(rad(p.f/2));g.fillStyle=C.k;g.fillRect(xB-3,0,6,h/2-t);g.fillRect(xB-3,h/2+t,6,h/2-t);g.fillStyle=C.bg;g.fillRect(xB+3,0,w-xB,h);
  for(let y=0;y<h;y++){const a=Math.atan((y-h/2)/(xC-xb)),I=Math.abs(a)<rad(p.f/2)?sinc2(2*Math.sin(a)):0;g.fillStyle=`rgba(${hex(C.neg).join()},${Math.pow(I,.45)})`;g.fillRect(xC,y,10,1)}g.strokeStyle=C.ink;g.lineWidth=1.2;g.strokeRect(xC,1,10,h-2);
  [1,-1].forEach(s=>line(g,xb,h/2,xB,h/2+s*t,C.k,1.6));txt(g,'B',xB-8,16,{al:'right',b:1,col:C.k});txt(g,'C',xC-2,h-6,{al:'right',b:1});txt(g,'30°',xb+70,h/2-46,{b:1,col:C.pos});txt(g,'φ',xb+44,h/2+5,{b:1,col:C.k});if(w-xC>240){const b={x:xC+60,y:40,w:w-xC-90,h:h-90},P=panel(g,b,[-75,75],[0,1.05],{xl:'角度 θ',xt:[-60,-30,30,60].map(v=>[v,ff(v)+'°'])}),f=v=>sinc2(2*Math.sin(rad(v))),m=p.f/2;g.fillStyle=lc(600,.14);g.fillRect(P.X(-m),b.y,P.X(m)-P.X(-m),b.h);curve(g,P,f,C.mute,1.4,{dash:[4,3]});curve(g,P,f,C.neg,2.6,{from:-m,to:m});[-30,30].forEach(v=>line(g,P.X(v),b.y,P.X(v),b.y+b.h,C.pos,1.4,[5,4]));txt(g,'遮闌放行的範圍',P.X(0),24,{al:'center',b:1,col:C.k});txt(g,'強度',b.x,b.y-4,{col:C.mute,size:12})}},
 out:p=>`第一暗紋在 ±30°，中央亮帶張角 60°；遮闌放行 ${p.f}° → 屏上中央亮紋張角 <b>${Math.min(60,p.f)}°</b>`+(p.f>60?'（兩旁開始露出下一級亮帶）':'')+okIf(p.f===45,'亮紋被遮闌截成 45°，答 (C)')});
SIM.p11=el=>pat(el,{unit:CM,span:1.3,pre:[['空氣 n = 1',{n:1}],['水 n = 4/3',{n:4/3}]],sl:[{k:'n',l:'折射率 <i>n</i>',min:1,max:1.6,st:.01,v:4/3,f:v=>ff(v,3)}],make:p=>{const A={t:'s',lam:650,b:.26,r:2,nm:'空氣中'},B={...A,n:p.n,nm:'介質中'},d=dyOf(B)/10;return{rows:[A,B],gap:22,marks:[{y:2*d,s:'暗紋 2',full:1,j:1},{y:-2*d,s:'暗紋 2',full:1,j:1}]}},
 out:(p,M)=>`介質中波長 ${ff(650/p.n,1)} nm，左右第二暗紋相距 4Δ<i>y</i> = <b>${DV(4*dyOf(M.rows[1])/10)} cm</b>`+okIf(near(p.n,4/3,2e-3),'1.5 cm（空氣中是 2 cm）')});
SIM.p12=el=>pat(el,{unit:MM,span:2,pre:[['題目條件',{b:1,r:1}]],sl:[{k:'b',l:'縫寬 <i>b</i>',min:.5,max:2,st:.1,v:1,u:' mm'},{k:'r',l:'屏距 <i>r</i>',min:.5,max:2,st:.1,v:1,u:' m'}],make:p=>{const R={t:'s',lam:600,b:p.b,r:p.r,nm:'紅橙光 600 nm',ns:'600 nm'},d=dyOf(R);return{rows:[R],gap:24*p.b,rf:p.r/2,marks:[{y:d,s:'第一暗紋'},{y:-d,s:'第一暗紋'}]}},
 out:(p,M)=>{const d=dyOf(M.rows[0]);return`寬度 ${DV(2*d)} mm ÷ 屏距 ${ff(p.r*1000,0)} mm ＝ 視角 <b>${ff(2*d/p.r/1000,5)} rad</b>。改變屏距，視角不變。`+okIf(near(p.b,1),'0.0012 rad')}});
SIM.p13=el=>pat(el,{unit:CM,span:5,sy:{r:'r'},pre:[['找到答案',{b:.2}]],sl:[{k:'b',l:'單縫寬 <i>b</i>',min:.15,max:.7,st:.01,v:.35,u:' cm'}],make:p=>{const A={t:'d',lam:500,d:7,r:140,nm:'雙狹縫 d = 0.7',ns:'雙狹縫'},B={t:'s',lam:500,b:p.b*10,r:140,nm:'單狹縫'};return{rows:[A,B],gap:70*p.b,marks:[{y:3.5,s:'量得邊界',c:'neg'},{y:-3.5,s:'量得邊界',c:'neg'},{y:dyOf(B)/10,s:'算出邊界',c:'pos',j:1}]}},
 out:(p,M)=>`單狹縫中央亮區寬 = <b>${DV(2*dyOf(M.rows[1])/10)} cm</b>（題目量得 7.0 cm）`+okIf(near(p.b,.2),'b = 0.2 cm，答 (A)')});
const SD=(el,u)=>pat(el,{unit:{s:'Δy',mm:6},sy:{b:'a',d:'a'},span:3.4,p0:{m:0},pre:[['看 S 的暗紋',{m:0}],['看 S 的亮帶中線',{m:1}],['看中央亮帶寬',{m:2}]],make:p=>({rows:[{t:'s',lam:600,b:.1,r:1,nm:'S 單狹縫',ns:'S 單縫'},{t:'d',lam:600,d:.1,r:1,nm:'D 雙狹縫',ns:'D 雙縫'}],act:0,gap:24,marks:[[-3,-2,-1,1,2,3].map(y=>({y,s:'S 暗、D 亮'})),[-2.5,-1.5,0,1.5,2.5].map(y=>({y,s:y?'S 亮、D 暗':'S、D 都亮',c:y?'neg':'pos'})),[{y:1,s:'S：±1',c:'pos'},{y:-1,s:'寬 2Δy',c:'pos'},{y:.5,s:'D：±½',c:'neg',j:1},{y:-.5,s:'寬 Δy',c:'neg',j:1}]][p.m]}),
 out:p=>['S 的每一條暗紋都落在 D 的亮紋中線上。<span class="ok">✓ (B) 正確</span>','兩旁 S 的亮帶中線對到 D 的暗紋，但正中央兩者都是亮紋。<span class="no">✗ (C)「均為」不成立</span>','中央：S 寬 2Δ<i>y</i>、D 寬 Δ<i>y</i>；其他亮帶 S、D 都是 Δ<i>y</i>。<span class="no">✗ (A)(D) 都不成立</span>'][p.m]});
SIM.p14=el=>SD(el);SIM.p32=el=>SD(el);
SIM.p15=el=>pat(el,{unit:CM,span:4,pre:[['步驟 1：調 λ',{L:632.5,d:.25}],['步驟 2：調 d',{L:632.5,d:.158}]],sl:[{k:'L',l:'雷射波長 <i>λ</i>',min:500,max:700,st:.5,v:560,u:' nm'},{k:'d',l:'雙縫間距 <i>d</i>',min:.08,max:.32,st:.002,v:.25,u:' mm'}],make:p=>{const A={t:'s',lam:p.L,b:.032,r:1.5,nm:'單狹縫'},B={t:'d',lam:p.L,d:p.d,r:1.5,nm:'雙狹縫'};return{rows:[A,B],act:0,gap:18,marks:[{y:2.965,s:'量得邊界',c:'neg'},{y:-2.965,s:'5.93 cm',c:'neg'},{y:.3,s:'雙縫暗紋',c:'pos',j:1},{y:-.3,s:'0.60 cm',c:'pos',j:1}]}},
 out:(p,M)=>{const a=2*dyOf(M.rows[0])/10,b=dyOf(M.rows[1])/10;return`單縫中央亮帶 <b>${ff(a,2)} cm</b>（量得 5.93）；雙縫暗紋間距 <b>${ff(b,3)} cm</b>（量得 0.60）`+okIf(Math.abs(a-5.93)<.012&&Math.abs(b-.6)<.004,'λ ≈ 632.5 nm（氦氖雷射），d ≈ 0.158 mm，答 (A)')}});
const B16={b:.1,L:500,I:1,n:1,a:0};
SIM.p16=el=>pat(el,{unit:MM,span:17,p0:{...B16},pre:[['(A) 縫加寬',{...B16,b:.2}],['(B) 波長變長',{...B16,L:650}],['(C) 光加強',{...B16,I:1.6}],['(D) 移到水中',{...B16,n:4/3}],['(E) 斜向 50°',{...B16,a:50}]],make:p=>{const A={t:'s',lam:500,b:.1,r:1,nm:'原來',amp:.6},B={t:'s',lam:p.L,b:p.b,r:1,n:p.n,al:p.a,amp:.6*p.I,nm:'改變後',ns:'改變後'};return{rows:[A,B],gap:220*p.b,marks:[{y:dyOf(A),s:'原暗紋',c:'mute',j:0},{y:dyOf(B),s:'新暗紋',j:1}]}},
 out:(p,M)=>{const d=dyOf(M.rows[1]),k=d/5;return`條紋寬 Δ<i>y</i>：5 mm → <b>${DV(d)} mm</b>　`+(k>1.001?'<span class="ok">✓ 變寬</span>':k<.999?'<span class="no">✗ 變窄</span>':p.I>1?'<span class="no">✗ 只變亮，寬度不變</span>':'按上方按鈕比較五個選項')}});
SIM.p17=el=>pat(el,{unit:MM,span:16,pre:[['差 λ/2',{q:.5}],['差 3λ/2',{q:1.5}],['差 5λ/2',{q:2.5}],['差 2λ',{q:2}]],sl:[{k:'q',l:'兩端到 P 的距離差 ÷ <i>λ</i>',min:0,max:3,st:.05,v:.5,f:v=>ff(v,2)},sLam(500),{k:'a',l:'入射斜角 <i>α</i>',min:0,max:60,st:5,v:0,u:'°'}],make:p=>{const R={t:'s',lam:p.L,b:.1,r:1,al:p.a,nm:'繞射條紋'},d=dyOf(R);return{rows:[R],gap:26,probe:p.q*d,marks:[{y:d,s:'暗紋 1',c:'mute'},{y:2*d,s:'暗紋 2',c:'mute'}]}},
 out:(p,M)=>{const I=sinc2(p.q);return`Δ<i>y</i> = ${DV(dyOf(M.rows[0]))} mm；P 點強度為中央的 <b>${ff(I*100,1)}%</b>：`+(I<1e-6?'暗紋':p.q<1?'在中央亮帶內（亮區）':'在側邊亮帶內（亮區）')+okIf(Math.abs(p.q%1-.5)<1e-6,'半波長的奇數倍都是亮區，(E) 正確')}});
SIM.p18=el=>pat(el,{lw:[104,76],unit:CM,span:1.5,pre:[['屏距仍 40 cm',{r:40}],['第一暗紋移到 0.45 cm',{r:24}]],sl:[{k:'r',l:'換光後屏距 <i>r</i>′',min:20,max:50,st:1,v:40,u:' cm'}],make:p=>{const A={t:'s',lam:480,b:.032,r:.4,nm:'4800 Å',ns:'4800Å'},B={t:'s',lam:600,b:.032,r:p.r/100,nm:'6000 Å',ns:'6000Å'},d=dyOf(B)/10;return{rows:[A,B],gap:20,rf:p.r/50,marks:[{y:1.2,s:'暗紋 2：1.2',c:'neg',j:0},{y:d,s:'暗紋 1：'+ff(d,2),j:1},{y:-d,j:1}]}},
 out:(p,M)=>{const d=dyOf(M.rows[1])/10;return`第一暗紋 ${DV(d)} cm → 中央亮紋寬 <b>${DV(2*d)} cm</b>`+okIf(near(d,.45),'第一暗紋在 0.45 cm 時，中央亮紋寬必為 0.9 cm')}});
SIM.p19=el=>pat(el,{unit:CM,span:5,p0:{m:0},lw:[104,60],pre:[['(B) 共同暗紋',{m:0}],['(C)',{m:1}],['(D)',{m:2}]],make:p=>{const R={t:'s',b:.04,r:1};return{rows:[{...R,lam:400,nm:'紫 4000 Å',ns:'紫光'},{...R,lam:600,nm:'橙 6000 Å',ns:'橙光'},{...R,lam:400,lams:[400,600],nm:'混光'}],gap:18,noy1:true,marks:[[{y:3,s:'紫 3、橙 2\n都是暗紋'},{y:-3,s:'3 cm'}],[{y:1.5,s:'紫亮帶 1\n橙暗紋 1'}],[{y:4.5,s:'紫亮帶 4\n橙暗紋 3'}]][p.m]}},
 out:p=>['紫光暗紋 1、2、3… cm，橙光暗紋 1.5、3、4.5… cm → 每 3 cm 重疊一次，才出現全暗。<span class="ok">✓ (B)</span>','紫光第一亮帶中線 1.5 × 1 = 1.5 cm，橙光第一暗紋 1.5 cm。<span class="ok">✓ (C)</span>','橙光第三暗紋 4.5 cm，紫光第四亮帶中線 4.5 × 1 = 4.5 cm。<span class="ok">✓ (D)</span>'][p.m]});
SIM.p20=el=>zones(el,{q:1,pre:[['λ/2',{q:.5}],['λ',{q:1}],['3λ/2',{q:1.5}],['2λ',{q:2}],['5λ/2',{q:2.5}]],out:q=>okIf(near(q,1),'第一次完全抵消發生在光程差 1λ，答 (B)')});
SIM.p21=el=>pat(el,{unit:CM,span:4.2,pre:[['題目的 P 點',{q:3.5}]],sl:[{k:'q',l:'光程差 ÷ <i>λ</i>',min:0,max:4,st:.1,v:3.5,f:v=>ff(v,1)}],make:p=>({rows:[{t:'s',lam:500,b:.05,r:1,nm:'繞射條紋'}],gap:20,probe:p.q,marks:[{y:1,s:'暗紋 1'},{y:-1,s:'暗紋 1'},{y:2,s:'暗紋 2',c:'mute'},{y:3,s:'暗紋 3',c:'mute'}]}),
 out:p=>`P 在 ${ff(p.q,1)} cm；光程差 ${ff(p.q,1)}<i>λ</i> → 每 1<i>λ</i> 對應 1 cm，中央亮帶由 −1 到 +1 cm`+okIf(near(p.q,3.5),'中央亮帶寬 2 cm，答 (C)')});
SIM.p22=el=>zones(el,{q:2,pts:['A','E','F','O','G','H','B'],pre:[['(1) P：第二暗紋',{q:2}],['(2) Q：A、E 差 λ/4',{q:1.5}]],out:q=>`<br>A、E 光程差 ${ff(q/6,3)}λ；離中央線 ${ff(q/2,3)} <i>y</i>`+okIf(near(q,2),'(1) λ/3')+okIf(near(q,1.5),'(2) Q 在 3y/4')});
SIM.p23=el=>zones(el,{q:1,pre:[['(A) λ/w',{q:1}],['(B) 2λ/w',{q:2}],['(C) 3λ/2w',{q:1.5}]],out:q=>okIf(near(q,1)||near(q,2),'完全抵消，是暗紋條件')+(near(q,1.5)?'<br><span class="no">✗ 剩一份沒有抵消，是亮帶中線</span>':'')});
SIM.p24=el=>zones(el,{q:1.5,pre:[['(A) λ/W',{q:1}],['(B) 2λ/W',{q:2}],['(C) 3λ/2W',{q:1.5}],['λ/2W 呢？',{q:.5}]],out:q=>okIf(near(q,1.5),'剩一份沒有抵消，是第一亮帶中線，答 (C)')+(near(q,1)||near(q,2)?'<br><span class="no">✗ 完全抵消，是暗紋</span>':'')+(near(q,.5)?'<br>還在中央亮帶的斜坡上，不是任何亮帶的中線，所以公式從 <i>n</i> = 1 開始。':'')});
SIM.p25=el=>pat(el,{unit:{s:'θ',mm:3.8},span:5,pre:[['原來',{f:1,c:1}],['只減頻率',{f:.5,c:1}],['只減縫寬',{f:1,c:.5}],['兩者都減半',{f:.5,c:.5}]],sl:[{k:'f',l:'頻率倍數',min:.5,max:1,st:.05,v:.5,u:' 倍'},{k:'c',l:'縫寬倍數',min:.5,max:1,st:.05,v:.5,u:' 倍'}],make:p=>{const A={t:'s',lam:380,b:.1,r:1,nm:'原來'},B={t:'s',lam:380/p.f,b:.1*p.c,r:1,nm:'改變後',ns:'改變後'};return{rows:[A,B],gap:36*p.c,marks:[{y:1,s:'θ',c:'neg',j:0},{y:dyOf(B)/3.8,s:'新 θ',j:1}]}},
 out:p=>`<i>λ</i> 變 ${ff(1/p.f,2)} 倍、<i>b</i> 變 ${ff(p.c,2)} 倍 → <i>θ</i>′ = <b>${ff(1/p.f/p.c,2)} θ</b>`+okIf(near(p.f,.5)&&near(p.c,.5),'4 倍，答 (E)')});
SIM.p26=el=>pat(el,{unit:CM,span:1.8,sy:{b:'d'},sl:[{k:'d',l:'<i>d</i>（兩者相同）',min:.08,max:.2,st:.005,v:.1,u:' mm'}],make:p=>{const A={t:'d',lam:600,d:p.d,r:1,nm:'雙縫，間距 d',ns:'雙縫'},B={t:'s',lam:600,b:p.d,r:1,nm:'單縫，寬 d',ns:'單縫'},d=dyOf(A)/10;return{rows:[A,B],gap:240*p.d,marks:[{y:d/2,s:'雙縫暗紋',c:'neg',j:0},{y:-d/2,s:'間隔 Δx',c:'neg',j:0},{y:d,s:'單縫暗紋',j:1},{y:-d,s:'寬 2Δx',j:1}]}},
 out:(p,M)=>{const d=dyOf(M.rows[0])/10;return`Δ<i>x</i> = ${DV(d)} cm，單縫中央亮帶 = ${DV(2*d)} cm = <b>2Δx</b>；張角同樣是 2 倍。<span class="ok">✓ (1) C　(2) C</span>`}});
SIM.p27=el=>pat(el,{unit:{s:'度',mm:1000*PI/180},span:3,pre:[['找到答案',{b:.03056}]],sy:{b:'w'},sl:[{k:'b',l:'縫寬 <i>w</i>',min:.015,max:.06,st:.00001,v:.045,f:v=>ff(v/10*PI,5)+'/π cm'}],make:p=>{const R={t:'s',lam:600,b:p.b,r:1,nm:'繞射條紋'};return{rows:[R],gap:24*p.b/.0306,marks:[{y:dyOf(R)/17.4533,s:'第一暗紋'},{y:1.125,s:'1.125°',c:'neg'}]}},
 out:(p,M)=>`第一暗紋繞射角 = <b>${ff(600e-6/p.b*180/PI,3)}°</b>`+okIf(near(p.b,.030558,1e-4),'w = 0.0096/π cm ≈ 0.00306 cm，答 (E)')});
SIM.p28=el=>pat(el,{unit:{s:'度',mm:1000*PI/180},span:5,pre:[['找到答案 90/π',{k:90}]],sl:[{k:'k',l:'縫寬 <i>b</i> ÷ <i>λ</i>',min:45,max:120,st:1,v:60,f:v=>ff(v,0)+'/π = '+ff(v/PI,1)}],make:p=>{const R={t:'s',lam:600,b:p.k/PI*6e-4,r:1,nm:'繞射條紋'};const q=1.5/(p.k/PI)*180/PI;return{rows:[R],gap:24*p.k/90,marks:[{y:q,s:'亮帶 1'},{y:3,s:'3°',c:'neg'}]}},
 out:p=>`第一亮帶中線的繞射角 1.5<i>λ</i>/<i>b</i> = <b>${ff(1.5/(p.k/PI)*180/PI,3)}°</b>`+okIf(p.k===90,'b = (90/π)λ ≈ 28.6λ，答 (D)')});
const B29={b:1,L:600,r:1,a:0};
SIM.p29=el=>pat(el,{unit:{s:'y',mm:6},sy:{b:'a',r:'L'},span:4.5,p0:{...B29},pre:[['(A) 加寬成 3a/2',{...B29,b:1.5}],['(B) 遮成 a/2',{...B29,b:.5}],['(C) 改用 λ/4',{...B29,L:150}],['(D) 屏移到 L/2',{...B29,r:.5}],['(E) 轉 60°',{...B29,a:60}]],make:p=>{const A={t:'s',lam:600,b:.1,r:1,nm:'原來'},B={t:'s',lam:p.L,b:.1*p.b,r:p.r,al:p.a,nm:'改變後',ns:'改變後'},d=2*dyOf(B)/6;return{rows:[A,B],gap:26*p.b,rf:p.r,marks:[{y:1,s:'P 點',c:'u',full:1,j:0},{y:d,s:'新暗紋 2',j:1}]}},
 out:(p,M)=>{const d=2*dyOf(M.rows[1])/6;return`新的第二暗紋在 <b>${DV(d)} y</b>，P 在 1 y`+(p.L===150?'（150 nm 是紫外線，圖中用紫色代表）':'')+(near(d,1)?okIf(1,'剛好在 P 點，答 (D)'):near(d,2)?'：還沒有改變任何條件':'　<span class="no">✗ 不在 P 點</span>')}});
SIM.p30=el=>pat(el,{unit:MM,span:16,sl:[{k:'a',l:'夾角 <i>α</i>',min:0,max:70,st:1,v:40,u:'°'}],make:p=>{const A={t:'s',lam:500,b:.1,r:1,nm:'α = 0'},B={...A,al:p.a,nm:'斜向入射',ns:'斜射'};return{rows:[A,B],gap:44,marks:[{y:dyOf(B),s:'暗紋 1',j:1},{y:-dyOf(B),s:'m = 2',j:1}]}},
 out:p=>`有效縫寬 <i>b</i> cos<i>α</i> = <b>${DV(Math.cos(rad(p.a)))} b</b>，條紋間隔放大 ${DV(1/Math.cos(rad(p.a)))} 倍。<span class="ok">✓ <i>b</i> cos<i>α</i> sin<i>θ</i> = <i>mλ</i>/2，答 (E)</span>`});
SIM.p31=el=>pat(el,{unit:CM,span:2.2,pre:[['(1) 垂直入射',{a:90}],['(2) 縫面與光成 30°',{a:30}]],sl:[{k:'a',l:'縫面與入射光夾角',min:25,max:90,st:1,v:90,u:'°'}],make:p=>{const R={t:'s',lam:500,b:.2,r:2,al:90-p.a,nm:'綠光 5000 Å',ns:'5000Å'};const d=dyOf(R)/10;return{rows:[R],gap:44,marks:[{y:d,s:'第一暗紋'},{y:-d,s:'第一暗紋'}]}},
 out:(p,M)=>`法線與光夾 ${90-p.a}°，有效縫寬 ${DV(.2*Math.sin(rad(p.a)))} mm，中央亮區寬 <b>${DV(2*dyOf(M.rows[0])/10)} cm</b>`+okIf(p.a===90,'(1) 1.0 cm')+okIf(p.a===30,'(2) 2.0 cm')});
SIM.p33=el=>pat(el,{unit:CM,span:.7,lw:[104,60],sl:[{k:'a',l:'標示亮紋級數（4800 Å）',min:1,max:5,st:1,v:5,f:v=>'第 '+v+' 亮紋'}],make:p=>{const R={t:'d',d:.4,r:1};return{rows:[{...R,lam:480,nm:'4800 Å',ns:'4800Å'},{...R,lam:600,nm:'6000 Å',ns:'6000Å'},{...R,lam:480,lams:[480,600],nm:'同時照射',ns:'兩者'}],gap:22,marks:[{y:.12*p.a,s:`藍 第 ${p.a} 亮`,c:'neg'},...(p.a===5?[{y:-.6,s:'另一側'}]:[])]}},
 out:p=>{const y=.12*p.a,m=y/.15;return`藍光第 ${p.a} 亮紋在 ${ff(y,2)} cm；橙光亮紋在 0.15 的整數倍，${ff(y,2)} ÷ 0.15 = <b>${ff(m,2)}</b>`+(near(m,Math.round(m))?okIf(1,'整數！藍光第 5 亮紋＝橙光第 4 亮紋，0.6 cm'):'，不是整數，不重疊')}});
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
