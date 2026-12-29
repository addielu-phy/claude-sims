/* 頁面控制（Claude 製作）：講義圖動畫、放大操作、詳解展開 */
(function(){'use strict';
const{SC,Gfx,init,auto}=OP,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const sub=h=>h.replace(/([nhS])_([A-Za-z0-9])/g,'$1<sub>$2</sub>');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let paused=calm,orig=false,last=0;const views=new Set(),opened=new Set();
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target._v;v.vis=e.isIntersecting;if(v.vis)v.dirty=1;}),{rootMargin:'120px'});
class View{constructor(cv,id,o={}){this.cv=cv;this.id=id;this.s=SC[id];this.W=o.W||this.s.W;this.H=o.H||this.s.H;this.o=o;this.P=Object.assign(init(this.s),o.P||{});this.t=o.t||0;this.auto=o.auto!==false;this.g=new Gfx(cv,this.W,this.H);cv._v=this;views.add(this);io.observe(cv);}
 get open(){return this.o.ex?opened.has(this.o.ex):true;}
 draw(){const r=this.cv.getBoundingClientRect();if(r.width<8)return;const k=Math.min(3,Math.max(1.5,devicePixelRatio||1)),w=Math.round(r.width*k),h=Math.round(r.width*k*this.H/this.W);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h;}
  const P=this.P;if(this.auto&&this.open)auto(this.s,P,this.t);this.g.t=this.t;this.g.open=this.open;this.g.ts=this.W>300&&this.o.big?Math.min(1.4,Math.max(1,.86*this.W/r.width)):1;this.g.begin();this.s.d(this.g,P);if(this.after)this.after();}
 kill(){io.unobserve(this.cv);views.delete(this);}}
function frame(now){const dt=Math.min(.1,(now-last)/1000);if(dt>=.03){last=now;views.forEach(v=>{if(!v.vis)return;if(orig&&!v.o.big)return;if(!paused||v.dirty||v.o.big){if(!paused||v.o.big)v.t+=dt*(calm&&!v.o.big?0:1);try{v.draw();}catch(e){console.error(v.id,e);}v.dirty=0;}});}requestAnimationFrame(frame);}
/* 操作面板 */
function panel(box,id,o={}){const s=SC[id],W=o.W||s.W,H=o.H||s.H;box.innerHTML='';const cv=document.createElement('canvas');cv.style.aspectRatio=W+'/'+H;const mh=o.mh||360;cv.style.maxWidth=Math.min(o.mw||720,mh*W/H)+'px';cv.setAttribute('role','img');cv.setAttribute('aria-label',s.c);box.append(cv);
 const v=new View(cv,id,{W,H,P:o.P,auto:!!o.auto,big:1}),ctl=document.createElement('div');ctl.className='ctl';const keys=Object.keys(s.p),inp={};
 keys.forEach(k=>{const d=s.p[k],l=document.createElement('label');if(d.opt){l.className='seg';l.innerHTML=`<span>${d.l}</span>`;const w=document.createElement('span');w.className='btns';d.opt.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>{v.P[k]=i;if(!(s.keep&&s.keep.includes(k))){setA(false);v.t=0;}v.dirty=1;};w.append(b);});l.append(w);inp[k]=()=>[...w.children].forEach((b,i)=>b.classList.toggle('on',i===v.P[k]));}
  else{const[a,b,,st,n,u]=d;l.innerHTML=`<span>${n}</span><input type="range" min="${a}" max="${b}" step="${st}" aria-label="${n.replace(/<[^>]*>/g,'')}"><output></output>`;const r=$('input',l),t=$('output',l);r.oninput=()=>{v.P[k]=+r.value;if(!(s.keep&&s.keep.includes(k)))setA(false);v.dirty=1;};const nd=Math.min(3,Math.max(0,(String(st).split('.')[1]||'').length));inp[k]=()=>{if(document.activeElement!==r||v.auto)r.value=v.P[k];t.textContent=d[6]?d[6](v.P):v.P[k].toFixed(nd)+(u||'');};}ctl.append(l);});
 let ab=null;const setA=x=>{v.auto=x;if(ab){ab.classList.toggle('on',x);ab.textContent=s.play?(x?'⏸ 暫停':'▶ 播放'):x?'⏸ 停止自動變化':'▶ 自動變化';}};if(s.o){ab=document.createElement('button');ab.type='button';ab.className='auto';ab.onclick=()=>{v.t=!v.auto&&s.t0?s.t0(v.P):0;setA(!v.auto);};ctl.append(ab);setA(v.auto);}
 if(ctl.children.length)box.append(ctl);const out=document.createElement('div');out.className='out';if(s.r)box.append(out);let pr='';v.after=()=>{for(const k in inp)inp[k]();if(s.r){const h=s.r(v.P);if(h!==pr){out.innerHTML=sub(h);pr=h;}}};v.vis=true;return v;}
/* 講義圖 */
$$('canvas.fig').forEach((c,i)=>{const id=c.dataset.f,v=new View(c,id,{W:+c.dataset.w,H:+c.dataset.h,ex:c.dataset.ex||null,t:0});const go=()=>zoom(v);c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','動態圖：'+SC[id].c+'（按下放大操作）');c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}};});
const dlg=$('#zoom');let zv=null;function zoom(v){const s=v.s,ok=v.open;$('#zc').innerHTML=ok?sub(s.c):'這張圖屬於例題，先想想看。按題目旁的「顯示詳解」後，圖會動起來並可以操作。';const b=$('#zb');if(ok){zv=panel(b,v.id,{W:v.W,H:v.H,auto:true,mw:860,mh:Math.max(220,innerHeight*.5)});}else{b.innerHTML='';const cv=document.createElement('canvas');cv.style.aspectRatio=v.W+'/'+v.H;cv.style.maxWidth=Math.min(860,innerHeight*.5*v.W/v.H)+'px';b.append(cv);zv=new View(cv,v.id,{W:v.W,H:v.H,big:1,ex:v.o.ex});zv.vis=true;}dlg.showModal();}
dlg.addEventListener('close',()=>{if(zv)zv.kill();zv=null;$('#zb').innerHTML='';});dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});$('#zx').onclick=()=>dlg.close();
/* 詳解 */
const sims={};function setOpen(id,on,scroll){const sol=$('#sol-'+id);if(!sol||sol.hidden!==on)return;sol.hidden=!on;$$(`[data-m="${id}"]`).forEach(e=>e.hidden=on);$$(`[data-r="${id}"]`).forEach(e=>e.hidden=!on);const b=$(`.show[data-id="${id}"]`);b.hidden=on;b.setAttribute('aria-expanded',on);on?opened.add(id):opened.delete(id);$$(`canvas.fig[data-ex="${id}"]`).forEach(c=>{c._v.t=0;c._v.P=init(c._v.s);c._v.dirty=1;});
 if(on)sims[id]=$$('.sim',sol).map(e=>panel($('.sb',e),e.dataset.s,{P:JSON.parse(e.dataset.p||'{}'),W:+e.dataset.w||0,H:+e.dataset.h||0,auto:!!SC[e.dataset.s].play&&!calm}));else{(sims[id]||[]).forEach(v=>v.kill());delete sims[id];if(scroll)b.scrollIntoView({block:'center'});}cnt();}
$$('.show').forEach(b=>b.onclick=()=>{setOpen(b.dataset.id,true);$('#sol-'+b.dataset.id+' .hide').focus({preventScroll:true});});$$('.hide').forEach(b=>b.onclick=()=>{setOpen(b.dataset.id,false,true);});
const bAll=$('#bAll');function cnt(){bAll.textContent=opened.size?'收合詳解':'展開全部詳解';}bAll.onclick=()=>{const on=!opened.size;$$('.show').forEach(b=>setOpen(b.dataset.id,on));};
$('#bPlay').onclick=e=>{paused=!paused;e.target.textContent=paused?'▶ 播放':'⏸ 暫停';};if(paused)$('#bPlay').textContent='▶ 播放';
$('#bOrig').onclick=e=>{orig=!orig;document.body.classList.toggle('orig',orig);e.target.textContent=orig?'看動態圖':'看原圖';views.forEach(v=>v.dirty=1);};
$('#toc').onchange=e=>{const t=document.getElementById(e.target.value);if(t)t.scrollIntoView();e.target.selectedIndex=0;};
addEventListener('resize',()=>views.forEach(v=>v.dirty=1));if(location.hash.startsWith('#sol-'))setOpen(location.hash.slice(5),true);
window.HANDOUT={views,setOpen,opened};requestAnimationFrame(frame);})();
