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
/* ================= 歷屆試題模擬設定（Claude 製作） ================= */
const DV=v=>ff(v,3),CM={s:'cm',mm:10},MM={s:'mm',mm:1};
const sLam=(v=500,l='波長 <i>λ</i>',k='L',st=5)=>({k,l,min:400,max:700,st,v,u:' nm'});
const okS=s=>`　<span class="ok">✓ ${s}</span>`,noS=s=>`　<span class="no">✗ ${s}</span>`;
/* 頁首：單／雙狹縫對照 */
SIM.hero=el=>pat(el,{unit:CM,span:3.6,sl:[sLam(600),{k:'w',l:'<i>b</i> ＝ <i>d</i>',min:.05,max:.2,st:.005,v:.08,u:' mm'}],make:p=>{const A={t:'s',lam:p.L,b:p.w,r:2,nm:'單狹縫 b',ns:'單縫'},B={t:'d',lam:p.L,d:p.w,r:2,nm:'雙狹縫 d',ns:'雙縫'},d=dyOf(A)/10;return{rows:[A,B],act:0,gap:250*p.w,marks:[{y:d,s:'單縫暗紋 1'},{y:d/2,s:'雙縫暗紋 1',c:'neg',j:1}]}},
 out:(p,M)=>{const d=dyOf(M.rows[0])/10;return`Δ<i>y</i> = ${DV(d)} cm：單縫中央亮帶寬 2Δ<i>y</i> = <b>${DV(2*d)} cm</b>，雙縫每條亮紋寬 Δ<i>y</i> = <b>${DV(d)} cm</b>（屏距 2 m）`}});
const B1={L:500,b:.1,r:1};
SIM.q1=el=>pat(el,{unit:MM,span:11,sy:{r:'L'},p0:{...B1},pre:[['波長變短',{...B1,L:420}],['狹縫變寬',{...B1,b:.15}],['屏距變長',{...B1,r:1.5}]],sl:[sLam(500),{k:'b',l:'縫寬',min:.06,max:.2,st:.01,v:.1,u:' mm'},{k:'r',l:'屏距 <i>L</i>',min:.5,max:1.5,st:.1,v:1,u:' m'}],
 make:p=>{const A={t:'s',lam:500,b:.1,r:1,nm:'原來'},B={t:'s',lam:p.L,b:p.b,r:p.r,nm:'改變後',ns:'改變後'};return{rows:[A,B],gap:220*p.b,rf:p.r/1.5,marks:[{y:5,s:'原 Δy₁',c:'mute',j:0},{y:dyOf(B),s:'新 Δy₁',j:1}]}},
 out:(p,M)=>{const d=dyOf(M.rows[1]);return`Δ<i>y</i>₁：5 mm → <b>${DV(d)} mm</b>　${d>5.001?'變大':d<4.999?'變小':'不變'}`+(p.L<500&&p.b===.1&&p.r===1?okS('波長變短，Δy₁ 變小，答 (B)'):'')}});
SIM.q2=el=>zones(el,{q:1.5,pre:[['λ',{q:1}],['3λ/2',{q:1.5}],['5λ/2',{q:2.5}],['3λ',{q:3}]],out:q=>okIf(near(q,1.5),'第一亮紋中線，答 (D)')});
SIM.q3=el=>pat(el,{unit:CM,span:4,sy:{d:'d'},pre:[['找到答案',{L:600}]],sl:[sLam(450)],make:p=>{const R={t:'d',lam:p.L,d:.05,r:2,nm:'雙狹縫條紋'},d=dyOf(R)/10;return{rows:[R],gap:22,marks:[{y:d/2,s:'第一暗紋'},{y:1.2,s:'量得 1.2',c:'neg'}]}},
 out:(p,M)=>`中央亮紋到第一暗紋 ½Δ<i>y</i> = <b>${DV(dyOf(M.rows[0])/20)} cm</b>`+okIf(p.L===600,'λ = 600 nm，答 (C)')});
SIM.q4=el=>pat(el,{unit:CM,span:1,pre:[['找到答案',{b:.048,r:40}]],sl:[{k:'b',l:'縫寬 <i>b</i>',min:.03,max:.08,st:.001,v:.06,f:v=>ff(v*100,1)+'×10⁻³ cm'},{k:'r',l:'原屏距 <i>r</i>',min:20,max:60,st:1,v:30,u:' cm'}],
 make:p=>{const A={t:'s',lam:600,b:p.b,r:p.r/100,nm:'屏距 r'},B={...A,r:(p.r+20)/100,nm:'屏距 r + 20 cm',ns:'r＋20'};return{rows:[A,B],gap:400*p.b,rf:(p.r+20)/80,marks:[{y:.5,s:'量得 1.0 寬',c:'neg',j:0},{y:-.5,c:'neg',j:0},{y:.75,s:'量得 1.5 寬',j:1},{y:-.75,j:1}]}},
 out:(p,M)=>{const[a,b]=M.rows.map(R=>2*dyOf(R)/10);return`中央亮帶寬：<b>${DV(a)} cm</b>（量得 1.0）、<b>${DV(b)} cm</b>（量得 1.5）`+okIf(near(a,1,2e-3)&&near(b,1.5,2e-3),'b = 4.8×10⁻³ cm、r = 40 cm，答 (C)')}});
SIM.q5=el=>pat(el,{unit:CM,span:3.6,p0:{m:0,a:700,c:350},lw:[104,60],pre:[['看亮紋',{m:0,a:700,c:350}],['看暗紋',{m:1,a:700,c:350}],['若波長 3 倍：看暗紋',{m:2,a:1050,c:350}]],make:p=>{const R={t:'d',d:.05,r:2},D=2*p.c*1e-9/5e-5*100;return{rows:[{...R,lam:p.a,nm:p.a+' nm',ns:String(p.a)},{...R,lam:p.c,nm:p.c+' nm',ns:String(p.c)},{...R,lam:p.a,lams:[p.a,p.c],nm:'兩色疊加',ns:'疊加'}],gap:22,marks:p.m===0?[-2.8,0,2.8].map(y=>({y,s:'重疊亮紋'})).concat([-1.4,1.4].map(y=>({y,s:'只有 350',c:'neg'}))):p.m===1?[-2.1,-.7,.7,2.1].map(y=>({y,s:'350 暗紋',c:'neg'})).concat([-1.4,1.4].map(y=>({y,s:'700 暗紋'}))):[-2.1,2.1].map(y=>({y,s:'重疊暗紋'})).concat([-.7,.7,-3.5,3.5].map(y=>({y,s:'只有 350',c:'neg'})))}},
 out:p=>['亮紋：粗（重疊）、細（只有 350 nm）交替，間隔 1.4 cm，和圖 17 完全一樣。<span class="ok">✓ 圖 17 對應的是亮紋，答 (C)</span>','暗紋：350 nm 在 ±0.7、±2.1 cm，700 nm 在 ±1.4 cm，兩者從不重疊。<span class="no">✗ 和題目的「重疊暗紋」不合</span>','波長 3 倍時暗紋才會重疊，但每兩條粗線之間有 2 條細線，也和圖 17 不同。'][p.m]});
/* 電風扇與閃光燈 */
SIM.q6=el=>{const c=cvs(el),out=$('.out',el),cfg={pre:[['題目 60 次/秒',{f:60}],['30 次/秒',{f:30}],['90 次/秒',{f:90}],['120 次/秒',{f:120}]],sl:[{k:'f',l:'閃光頻率',min:20,max:120,st:1,v:60,u:' 次/秒'}]},p=init(cfg);let t=0;
 const ps=()=>{const s=new Set();for(let i=0;i<120;i++)for(let k=0;k<3;k++)s.add(Math.round(((i*3600/p.f+120*k)%360)*100)/100%360);return[...s]};let P=ps();
 function blade(g,x,y,R,a,col,al){g.save();g.translate(x,y);g.rotate(rad(a));g.globalAlpha=al;g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(R*.28,-R*.45,R*.1,-R);g.quadraticCurveTo(-R*.2,-R*.95,-R*.12,-R*.5);g.closePath();g.fill();g.restore()}
 function draw(){const{g,w,h}=c,R=Math.min(w/4-12,h/2-30),y=h/2+10,x1=w*.25,x2=w*.75;g.clearRect(0,0,w,h);txt(g,'真實轉動（慢 40 倍）',x1,18,{al:'center',b:1,size:w<520?12:13});txt(g,'閃光下看到的',x2,18,{al:'center',b:1});
  const T=t/40,a=T*3600,n=Math.floor(T*p.f);[x1,x2].forEach(x=>circ(g,x,y,R+5,C.mute,1.2));for(let k=0;k<3;k++)blade(g,x1,y,R,a+120*k,k?C.neg:C.pos,.85);
  if(P.length<=24){P.forEach(q=>blade(g,x2,y,R,q,C.mute,.45));for(let k=0;k<3;k++)blade(g,x2,y,R,n*3600/p.f+120*k,k?C.neg:C.pos,(T*p.f)%1<.35?.9:0)}else{g.save();g.globalAlpha=.3;circ(g,x2,y,R,null,0,null,C.mute);g.restore()}[x1,x2].forEach(x=>dot(g,x,y,7,C.ink))}
 function upd(){P=ps();out.innerHTML=`每次閃光間轉 3600° ÷ ${ff(p.f,0)} = <b>${ff(3600/p.f,1)}°</b> → `+(P.length<=24?`看到 <b>${P.length} 片</b>似乎靜止的扇葉`:'每次位置都不同，看不到固定的扇葉')+okIf(p.f===60,'6 片，答 (B)')}
 controls(el,cfg,p,()=>{upd();draw()});upd();const s={c,draw};mkAnim(s,el,dt=>{t+=dt;if(vis(s))draw()});return s};
/* 光碟凹點 */
SIM.q7=el=>{const c=cvs(el),out=$('.out',el),cfg={pre:[['λ/4',{d:.25}],['λ/2',{d:.5}],['3λ/4',{d:.75}],['λ',{d:1}]],sl:[{k:'d',l:'凹點深度 ÷ <i>λ</i>',min:0,max:1,st:.01,v:.25,f:v=>ff(v,2)}]},p=init(cfg);let ph=0;
 function draw(){const{g,w,h}=c,nar=w<520,W0=nar?w:w*.5,y0=h*(nar?.46:.72),lam=Math.min(64,h*.17),dp=p.d*lam,x3=W0*.36,x4=W0*.72;g.clearRect(0,0,w,h);
  g.fillStyle=C.line;g.beginPath();g.moveTo(6,y0+dp+30);g.lineTo(6,y0);g.lineTo(W0*.2,y0);g.lineTo(W0*.2,y0+dp);g.lineTo(W0*.52,y0+dp);g.lineTo(W0*.52,y0);g.lineTo(W0-6,y0);g.lineTo(W0-6,y0+dp+30);g.fill();
  const wave=(x,yb,ex,col,up)=>{g.save();g.strokeStyle=col;g.lineWidth=2;g.beginPath();for(let y=14;y<=yb;y++){const s=up?ph-(yb-y+ex)/lam:ph+(yb-y)/lam;const X=x+11*Math.sin(2*PI*s);y===14?g.moveTo(X,y):g.lineTo(X,y)}g.stroke();g.restore()};
  [[x3,y0+dp,'丙'],[x4,y0,'丁']].forEach(([x,yb,n],i)=>{wave(x-15,yb,0,C.mute,false);wave(x+15,yb,0,i?C.neg:C.pos,true);txt(g,n,x,12,{al:'center',b:1});arrow(g,x+32,yb-20,x+32,yb-52,i?C.neg:C.pos,2,8)});
  if(dp>6){arrow(g,W0*.56,y0+dp/2,W0*.56,y0,C.u,1.6,5);arrow(g,W0*.56,y0+dp/2,W0*.56,y0+dp,C.u,1.6,5);txt(g,'d',W0*.56+7,y0+dp/2+5,{col:C.u,b:1,font:'italic 600 15px Literata,serif'})}line(g,W0*.2,y0,W0*.56,y0,C.u,1.2,[4,3]);txt(g,'碟片',W0-12,y0+20,{al:'right',size:12,col:C.mute,halo:false});
  const bx=nar?14:W0+26,bw=w-bx-14,by=nar?y0+dp+66:34,bh=h-by-14,cy=by+bh/2,am=Math.min(34,bh/4);[[0,C.neg,1.6],[2*p.d,C.pos,1.6],[null,C.ink,3]].forEach(([s,col,lw])=>{g.save();g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let x=0;x<=bw;x++){const u=x/90-ph,v=s===null?Math.sin(2*PI*u)+Math.sin(2*PI*(u-2*p.d)):Math.sin(2*PI*(u-s));x?g.lineTo(bx+x,cy-am*v):g.moveTo(bx,cy-am*v)}g.stroke();g.restore()});txt(g,'反射後疊加（黑線為合成）',bx,by-6,{size:12.5,b:1})}
 const upd=()=>{const I=Math.cos(2*PI*p.d)**2;out.innerHTML=`來回多走 2<i>d</i> = <b>${ff(2*p.d,2)} λ</b>，合成強度為最大值的 ${ff(100*I,0)}%`+(I<1e-9?okIf(1,near(p.d,.25)?'相差 λ/2，完全相消，答 (E)':'相差 3λ/2，也是完全相消（選項沒有這一個）'):I>.9999?noS('完全相長'):'')};
 controls(el,cfg,p,()=>{upd();draw()});upd();const s={c,draw};mkAnim(s,el,dt=>{ph=(ph+dt*.45)%1;if(vis(s))draw()});return s};
SIM.q8=el=>zones(el,{q:2,pts:['甲','乙'],pre:[['λ/2',{q:.5}],['λ',{q:1}],['3λ/2',{q:1.5}],['2λ',{q:2}],['5λ/2',{q:2.5}]],out:q=>okIf(near(q,2),'切成 4 個半波帶，是第二暗紋，答 (D)')});
const B9={r:1.2,d:1,L:532,s:1,e:1};
SIM.q9=el=>pat(el,{unit:CM,span:1.9,p0:{...B9},pre:[['(A) 光源移近',{...B9,s:.5}],['(B) 紙屏移近',{...B9,r:.96}],['(C) 縫距 0.8 倍',{...B9,d:.8}],['(D) 縫寬 0.8 倍',{...B9,e:.8}],['(E) 改紅光',{...B9,L:650}]],make:p=>{const d0=1.2*532e-6/6*1000,A={t:'d',lam:532,d:d0,r:1.2,nm:'原來'},B={t:'d',lam:p.L,d:d0*p.d,r:p.r,nm:'改變後',ns:'改變後'};return{rows:[A,B],gap:24*p.d,rf:p.r/1.2,marks:[{y:1.2,s:'1.2 cm',c:'neg'},{y:2.5*dyOf(B)/10,s:'新暗紋 3',j:1}]}},
 out:(p,M)=>{const y=2.5*dyOf(M.rows[1])/10;return`第三暗紋在 <b>${DV(y)} cm</b>（目標 1.2 cm）`+(near(y,1.2)?okIf(1,'屏距由 120 cm 移近到 96 cm，答 (B)'):(p.s<1?'：平行光照射時，光源遠近不影響條紋':p.e<1?'：縫寬只影響繞射的範圍與亮度，不影響干涉條紋間距':y>1.501?'：反而變遠':'')+noS('不符'))}});
const tri=(el,ls,txts)=>pat(el,{unit:MM,span:17,lw:[86,52],make:p=>({rows:ls.map(([l,n,s])=>({t:'d',lam:l,d:.1,r:1,nm:n,ns:s})),gap:24,marks:ls.map(([l,n,s,c],j)=>({y:l/100,s:ff(l/100,1)+' mm',c,j}))}),out:()=>txts});
SIM.q10=el=>tri(el,[[650,'紅光 650','紅','pos'],[530,'綠光 530','綠','ok'],[460,'藍光 460','藍','neg']],'取 <i>d</i> = 0.1 mm、<i>r</i> = 1 m，條紋間距 6.5、5.3、4.6 mm。'+okS('紅 ＞ 綠 ＞ 藍，答 (B)'));
SIM.q11=el=>pat(el,{unit:MM,span:15,sy:{d:'d'},pre:[['Hα 656 nm',{L:656}],['Hβ 486 nm',{L:486}],['Hγ 434 nm',{L:434}]],sl:[{k:'L',l:'濾光鏡通過的波長',min:400,max:700,st:1,v:486,u:' nm'}],make:p=>{const R={t:'d',lam:p.L,d:.1,r:1,nm:'雙狹縫條紋'},d=dyOf(R);return{rows:[R],gap:22,marks:[{y:d/2,s:'暗紋'},{y:d/2+6.56,s:'量得位置',c:'neg'},{y:1.5*d,s:'下一暗紋'}]}},
 out:(p,M)=>`相鄰暗紋距離 = <b>${DV(dyOf(M.rows[0]))} mm</b>（量得 6.56 mm）`+([656,486,434].includes(p.L)?'':'；這個波長不在氫原子的可見光譜線上')+okIf(p.L===656,'656 nm 是氫原子的紅色譜線，濾光鏡應為紅色')});
SIM.q12=el=>pat(el,{unit:{s:'a',mm:6},span:3.6,sl:[{k:'n',l:'第幾暗紋',min:1,max:4,st:1,v:3,f:v=>'第 '+v+' 暗紋'}],make:p=>({rows:[{t:'d',lam:600,d:.1,r:1,nm:'雙狹縫條紋'}],gap:24,probe:p.n-.5,pn:'暗 '+p.n,marks:[{y:.5,s:'中央亮紋'},{y:-.5,s:'寬 a'}]}),
 out:p=>`第 ${p.n} 暗紋在 (${p.n} − ½)<i>a</i> = <b>${ff(p.n-.5,1)} a</b>`+okIf(p.n===3,'5a/2，答 (C)')});
SIM.q13=el=>pat(el,{unit:CM,span:.4,pre:[['題目條件',{d:.1}]],sl:[{k:'d',l:'縫距 <i>d</i>',min:.05,max:.3,st:.01,v:.1,f:v=>ff(v/10,3)+' cm'}],make:p=>{const R={t:'d',lam:550,d:p.d,r:.2,nm:'綠光 5500 Å',ns:'5500Å'},d=dyOf(R)/10;return{rows:[R],gap:220*p.d,marks:[{y:d,s:'亮紋 1'},{y:2*d,s:'亮紋 2',c:'neg'}]}},
 out:(p,M)=>`相鄰亮紋距離 Δ<i>y</i> = <b>${DV(dyOf(M.rows[0])/10)} cm</b>`+okIf(near(p.d,.1),'0.11 cm，答 (B)')});
const meas=(L,ans)=>el=>pat(el,{unit:MM,span:16,sy:{b:'d',r:'L₂'},sl:[{k:'s',l:'光源到狹縫的距離',min:.2,max:2,st:.1,v:1,u:' m'},{k:'r',l:'狹縫到屏壁的距離',min:.6,max:2,st:.1,v:1,u:' m'}],make:p=>{const R={t:'s',lam:L,b:.12,r:p.r,nm:'單狹縫條紋'},d=dyOf(R);return{rows:[R],gap:24,rf:p.r/2,marks:[{y:d,s:'暗紋 1'},{y:2*d,s:'暗紋 2'}]}},
 out:(p,M)=>{const y=dyOf(M.rows[0]);return`暗紋間距 <i>y</i> = <b>${DV(y)} mm</b>；<i>λ</i> = <i>d·y</i>/狹縫到屏距離 = 0.12 × ${DV(y)} ÷ ${ff(p.r*1000,0)} = <b>${ff(.12*y/p.r/1000*1e6,0)} nm</b><br>光源距離怎麼改，條紋都不變；屏壁距離一改，條紋就變。`+okS(ans)}});
SIM.q14=meas(532,'需要 y 和 L₂，答 (E)');SIM.q17=meas(450,'需要 (乙) 和 (丁)，答 (E)');
SIM.q15=el=>pat(el,{unit:CM,span:13,sy:{d:'d'},pre:[['空皿 n = 1',{n:1}],['液體 n = 1.3',{n:1.3}]],sl:[{k:'n',l:'液體折射率',min:1,max:1.6,st:.01,v:1.3,f:v=>ff(v,2)}],make:p=>{const A={t:'d',lam:650,d:.02,r:2,nm:'空皿'},B={...A,n:p.n,nm:'注滿液體',ns:'液體'},d=dyOf(B)/10;return{rows:[A,B],gap:22,marks:[{y:6.5,s:'6.5 cm',c:'mute',j:0},{y:d,s:'亮紋 1',j:1},{y:2*d,s:'亮紋 2',j:1}]}},
 out:(p,M)=>`液體中波長 ${ff(650/p.n,1)} nm，亮紋間距 <b>${DV(dyOf(M.rows[1])/10)} cm</b>`+okIf(near(p.n,1.3),'5.0 cm（空皿時是 6.5 cm）')});
SIM.q16=el=>tri(el,[[650,'甲：間距大','甲','pos'],[550,'乙：間距中','乙','ok'],[440,'丙：間距小','丙','neg']],'以 650、550、440 nm 代表甲、乙、丙：間距 6.5、5.5、4.4 mm，頻率 4.6、5.5、6.8 ×10¹⁴ Hz。'+okS('丙光頻率最高，答 (C)'));
SIM.q18=el=>field(el,{sl:[{k:'n',l:'第幾暗紋',min:1,max:9,st:1,v:5,f:v=>'第 '+v+' 暗紋'}],set:(p,w,h)=>{const lam=w<520?8:13;return{lam,dbl:9*lam,slit:0,xb:.12,cs:w<520?1.6:2.2}},
 over:(g,w,h,xb,S,p)=>{const draw=(n,col,lw)=>{const s=(n-.5)/9;if(s>=1)return;const t=Math.asin(s),L=Math.min((w-xb-6)/Math.cos(t),(h/2-18)/Math.sin(t));[1,-1].forEach(k=>line(g,xb,h/2,xb+L*Math.cos(t),h/2-k*L*Math.sin(t),col,lw,[7,5]));return[xb+L*Math.cos(t),h/2-L*Math.sin(t),t]};const e=draw(p.n,C.pos,2.4);line(g,xb,h/2,w,h/2,C.mute,1,[4,4]);if(e)txt(g,`${ff(e[2]*180/PI,1)}°`,Math.min(w-6,e[0]),Math.max(16,e[1]-6),{al:'right',b:1,col:C.pos,size:15});txt(g,'兩縫相距 d = 9λ',xb+10,h-10,{b:1})},
 out:p=>`sin<i>θ</i> = (${p.n} − ½)/9 = <b>${ff((p.n-.5)/9,3)}</b>，<i>θ</i> = <b>${ff(Math.asin((p.n-.5)/9)*180/PI,1)}°</b>`+okIf(p.n===5,'30°，答 (A)')+'<br>紅色虛線是遠處的方向；靠近狹縫的地方，波的節線是雙曲線，越遠越貼近虛線。'});
const B19={b:.1,c:1,I:1};
SIM.q19=el=>pat(el,{unit:MM,span:9,sy:{b:'d',r:''},p0:{...B19},pre:[['看得到暗紋',{...B19}],['(A) d ≫ λ',{...B19,b:2.4}],['(B) d sinθm ＜ λ',{...B19,b:.016}],['(C) 光很亮',{...B19,I:2}],['(D) 不同調',{...B19,c:0}]],make:p=>{const R={t:p.c?'s':'u',lam:600,b:p.b,r:.3,amp:p.I,nm:'屏幕上看到的',ns:'屏幕'};return{rows:[R],gap:Math.min(60,220*p.b),noy1:!p.c,marks:[{y:9,s:'Q 屏緣',c:'u'}]}},
 out:(p,M)=>{const d=dyOf(M.rows[0]),n=Math.floor(9/d);return !p.c?'入射光相位忽快忽慢、沒有固定關係，抵消的位置一直變，看到的是均勻的亮。'+okS('(D) 可能'):p.b>2?`暗紋間隔只有 ${DV(d)} mm，全擠在中央，肉眼分不開。`+okS('(A) 可能'):p.b<.03?`第一暗紋要到 ${DV(d)} mm，屏幕邊緣只到 9 mm，整個屏都在中央亮帶裡。`+okS('(B) 可能'):p.I>1?'變亮只是整體放大，暗紋還在原位。'+noS('(C) 不是原因'):`暗紋間隔 ${DV(d)} mm，屏幕一側看得到 ${n} 條暗紋。單色光更清楚。`+noS('(E) 不是原因')}});
SIM.q20=el=>pat(el,{unit:CM,span:8,pre:[['找到答案',{b:.16}]],sl:[{k:'b',l:'單縫寬',min:.12,max:.5,st:.01,v:.32,u:' mm'}],make:p=>{const A={t:'d',lam:600,d:1.6,r:16,nm:'雙狹縫 1.6 mm',ns:'雙縫'},B={t:'s',lam:600,b:p.b,r:16,nm:'單狹縫',ns:'單縫'},d=dyOf(B)/10;return{rows:[A,B],gap:130*p.b,marks:[{y:d,s:'暗紋 1',j:1},{y:6,s:'目標 6.0',c:'neg',j:1},{y:-.3,s:'雙縫 0.60',c:'ok',j:0},{y:.3,c:'ok',j:0}]}},
 out:(p,M)=>`單狹縫相鄰暗紋 <b>${DV(dyOf(M.rows[1])/10)} cm</b>（量得 6.0 cm）`+okIf(near(p.b,.16),'0.16 mm，答 (A)')});
/* 微粒說與波動說 */
SIM.q21=el=>{const c=cvs(el),out=$('.out',el),cfg={p0:{m:0},pre:[['(E) 微粒說的折射',{m:0}],['(E) 實際（波動說）',{m:1}],['(B) 肥皂膜的顏色',{m:2}]],sl:[{k:'a',l:'入射角',min:10,max:75,st:1,v:50,u:'°'}]},p=init(cfg);let t=0;const n=1.5;
 function draw(){const{g,w,h}=c;g.clearRect(0,0,w,h);if(p.m===2){const x0=50,W=w-70,y0=54,H=h*.42;for(let x=0;x<W;x++){const th=x/W*900;let r=0,gg=0,b=0;WL.forEach(l=>{const I=Math.sin(2*PI*1.33*th/l)**2,q=rgbL(l);r+=I*q[0];gg+=I*q[1];b+=I*q[2]});r/=WS[0];gg/=WS[1];b/=WS[2];const f=v=>Math.round(255*Math.pow(Math.min(1,v),.6));g.fillStyle=`rgb(${f(r)},${f(gg)},${f(b)})`;g.fillRect(x0+x,y0,1.5,H)}
    txt(g,'薄膜反射白光的顏色（橫軸：膜厚 nm）',x0-30,30,{b:1});[0,200,400,600,800].forEach(v=>{const X=x0+v/900*W;line(g,X,y0+H,X,y0+H+5,C.mute,1);txt(g,String(v),X,y0+H+19,{al:'center',size:11.5,col:C.mute})});
    const y=y0+H+58;if(h-y>40){line(g,x0,y,x0+W*.6,y,C.neg,2);line(g,x0,y+22,x0+W*.6,y+22,C.neg,2);const a=x0+W*.12;arrow(g,a-24,y-26,a,y,C.ink,1.8,7);arrow(g,a,y,a+24,y-26,C.pos,1.8,7);line(g,a,y,a+14,y+22,C.ink,1.4);line(g,a+14,y+22,a+28,y,C.ink,1.4);arrow(g,a+28,y,a+52,y-26,C.u,1.8,7);txt(g,w<520?'兩道反射光干涉':'膜前、膜後兩道反射光互相干涉',a+64,y-8,{size:12.5,b:1})}return}
  const xm=w*.5,ym=h*.5,i=rad(p.a),r=Math.asin(Math.sin(i)/n),R=Math.min(h*.46,w*.42),v1=1,v2=p.m?1/n:n;g.fillStyle=`rgba(${hex(C.neg).join()},.13)`;g.fillRect(0,ym,w,h-ym);line(g,0,ym,w,ym,C.ink,1.5);line(g,xm,8,xm,h-8,C.mute,1.2,[5,4]);txt(g,'空氣',10,ym-10,{b:1});txt(g,'玻璃 n = 1.5',10,ym+22,{b:1});
  const P1=[xm-R*Math.sin(i),ym-R*Math.cos(i)],P2=[xm+R*Math.sin(r),ym+R*Math.cos(r)];line(g,...P1,xm,ym,C.k,1.6);line(g,xm,ym,...P2,C.k,1.6);
  const s0=44,per=s0/v1;for(let k=-8;k<16;k++){const tt=((t*55)%per)+k*per;let d=tt*v1,x,y;if(tt<0){x=xm+d*Math.sin(i);y=ym+d*Math.cos(i);if(-d>R)continue}else{d=tt*v2;if(d>R)continue;x=xm+d*Math.sin(r);y=ym+d*Math.cos(r)}
   if(p.m){const a=tt<0?i:r;line(g,x-34*Math.cos(a),y+34*Math.sin(a),x+34*Math.cos(a),y-34*Math.sin(a),C.neg,2)}else dot(g,x,y,5.5,C.pos)}
  txt(g,ff(p.a,0)+'°',xm-16,ym-46,{al:'right',b:1});txt(g,ff(r*180/PI,1)+'°',xm+12,ym+64,{b:1});const V=`玻璃中速率 ${p.m?'變慢 c/1.5':'變快 1.5c'}`;txt(g,V,w-10,h-14,{al:'right',b:1,col:p.m?C.ok:C.pos})}
 const upd=()=>out.innerHTML=['微粒說：玻璃吸引微粒，垂直界面的分速度變大，所以偏向法線，但速率會<b>變快</b>。這和實驗相反。<br><span class="ok">✓「變慢且偏向法線」無法用微粒說解釋，(E) 入選</span>','波動說：波前先碰到玻璃的一側先變慢，波前轉向，所以變慢和偏向法線同時成立，與實驗相符。','薄膜前後兩面反射的光互相干涉，膜厚不同，加強的顏色就不同。<br><span class="ok">✓ 干涉是波的性質，(B) 入選</span>'][p.m];
 controls(el,cfg,p,()=>{upd();draw()});upd();const s={c,draw};mkAnim(s,el,dt=>{t+=dt;if(vis(s)&&p.m<2)draw()});return s};
const med=(u,an)=>el=>pat(el,{unit:MM,span:17,pre:[['空氣 n = 1',{n:1}],['水 n = 4/3',{n:4/3}]],sl:[{k:'n',l:'折射率',min:1,max:1.6,st:.01,v:4/3,f:v=>ff(v,3)}],make:p=>{const A={t:'d',lam:532,d:.1,r:1,nm:'空氣中'},B={...A,n:p.n,nm:'介質中'},a=dyOf(A),b=dyOf(B);return{rows:[A,B],gap:24,marks:u?[{y:a/2,s:'ΔY₁',c:'neg',j:0},{y:-a/2,c:'neg',j:0},{y:b/2,s:'ΔY₂',j:1},{y:-b/2,j:1}]:[{y:a,s:'x₁',c:'neg',j:0},{y:b,s:'x₂',j:1}]}},
 out:(p,M)=>{const a=dyOf(M.rows[0]),b=dyOf(M.rows[1]);return`波長 532 → ${ff(532/p.n,0)} nm；間距 ${DV(a)} → <b>${DV(b)} mm</b>，比值 <b>${DV(b/a)}</b>`+okIf(near(p.n,4/3,2e-3),an)}});
SIM.q22=med(1,'水中波長變短，ΔY₂ ＜ ΔY₁，答 (D)');SIM.q25=med(0,'x₂/x₁ = 3/4，答 (D)');
SIM.q23=el=>pat(el,{unit:{s:'Δy',mm:6},span:5,pre:[['找到答案',{k:.25}]],sl:[{k:'k',l:'縫寬 <i>b</i> ÷ 縫距 <i>d</i>',min:.2,max:1,st:.01,v:.5,f:v=>ff(v,2)}],make:p=>{const A={t:'d',lam:600,d:.1,r:1,nm:'雙狹縫'},B={t:'s',lam:600,b:.1*p.k,r:1,nm:'單狹縫'},d=dyOf(B)/6;return{rows:[A,B],gap:50*p.k,marks:[{y:4,s:'8 倍寬',c:'neg'},{y:-4,s:'的邊界',c:'neg'},{y:d,s:'單縫暗紋',j:1}]}},
 out:p=>`單狹縫中央亮帶寬 = 2<i>d</i>/<i>b</i> = <b>${ff(2/p.k,2)}</b> 倍雙狹縫亮帶`+okIf(near(p.k,.25),'8 倍時 b = d/4，答 (E)')});
SIM.q24=el=>field(el,{pre:[['短波長',{l:9}],['中',{l:18}],['長波長',{l:34}]],sl:[{k:'l',l:'波長（相對）',min:9,max:40,st:1,v:18,f:v=>ff(v/9,1)+' 倍'}],set:(p,w,h)=>({lam:p.l*(w<520?.8:1),half:1,slit:0,xb:.24}),
 over:(g,w,h,xb,S)=>{const A=S.A,xN=w-(w<520?62:110);g.fillStyle=C.bg;g.fillRect(xN,0,w-xN,h);line(g,xN,0,xN,h,C.ink,4);line(g,xb,h/2,xN,h/2,C.pos,1.6,[6,5]);txt(g,'M',xb,h-12,{al:'center',b:1,col:C.ink});txt(g,'N',xN+8,16,{b:1});txt(g,'y = 0',xN-8,h/2-8,{al:'right',b:1,col:C.pos});
  const i=Math.min(A.gw-1,Math.floor((xN-6)/A.cs));g.save();g.strokeStyle=C.neg;g.lineWidth=2.4;g.beginPath();let y5=null;for(let j=0;j<A.gh;j++){const o=j*A.gw+i,I=A.re[o]**2+A.ii[o]**2,y=(j+.5)*A.cs;if(y>h/2&&y5===null&&I<.05)y5=y;const X=xN+4+Math.min(1.5,I)*(w-xN-8)/1.5;j?g.lineTo(X,y):g.moveTo(X,y)}g.stroke();g.restore();if(y5){const a=Math.atan((y5-h/2)/(xN-xb))*180/PI;line(g,xb,h/2,xN,y5,C.k,2,[4,4]);txt(g,ff(a,1)+'°',xN-8,y5+16,{al:'right',b:1,col:C.k});S.ang=a;const el2=el.querySelector('[data-ang]');if(el2&&el2.textContent!==ff(a,1))el2.textContent=ff(a,1)}},
 out:()=>'右側曲線是牆 N 上的亮度。擋板後方 <i>y</i> ＜ 0 仍有光；亮度降到入射光 5% 的方向，往下偏 <b data-ang></b>°。<br>波長越長，角度越大。'+okS('(A)(C)')});
SIM.q26=el=>pat(el,{unit:CM,span:4.7,pre:[['題目的 P 點',{q:3}]],sl:[{k:'q',l:'兩邊緣光程差 ÷ <i>λ</i>',min:0,max:4,st:.1,v:3,f:v=>ff(v,1)}],make:p=>({rows:[{t:'s',lam:640,b:.06,r:1,nm:'640 nm 繞射條紋',ns:'640 nm'}],gap:24,probe:p.q*3.2/3,marks:[1,2,3].map(n=>({y:n*3.2/3,s:'暗紋 '+n,c:'mute'}))}),
 out:p=>`P 離中央線 <b>${DV(p.q*3.2/3)} cm</b>`+okIf(near(p.q,3),'第三暗紋，3.2 cm，答 (C)')});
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
