// 用真實 canvas 繪圖引擎（@napi-rs/canvas）在 jsdom 中把每個模擬畫成 PNG，檢查文字重疊與裁切（Claude 製作）
import fs from 'fs'; import {JSDOM} from 'jsdom'; import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc','Noto Sans TC');
const [,,file,outdir,Wstr,dark]=process.argv;const W=+Wstr;fs.mkdirSync(outdir,{recursive:true});
const html=fs.readFileSync(file,'utf8');const errs=[];
const VARS=dark?'--bg:#14161c;--paper:#1c1f27;--ink:#e8eaf0;--mute:#9aa1b2;--line:#3a3f4c;--grid:#262a34;--pos:#ff5c8a;--neg:#6cb6ff;--u:#c39bff;--k:#f0a040;--hl:#3a3420;--ok:#5ad08f':'--bg:#ffffff;--paper:#f4f5f8;--ink:#10131a;--mute:#5a6070;--line:#d7dae1;--grid:#e9ebf0;--pos:#c1121f;--neg:#0b4f8a;--u:#6a3d9a;--k:#a35d00;--hl:#fff3c4;--ok:#1c7c4a';
const texts=new Map();
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  w.addEventListener('error',e=>errs.push('ERR '+(e.error&&e.error.stack||e.message)));
  w.console.error=(...a)=>errs.push('CONSOLE '+a.join(' '));
  const P=w.HTMLCanvasElement.prototype;
  Object.defineProperty(P,'width',{get(){return this.__w||300},set(v){this.__w=v;this.__nc=null}});
  Object.defineProperty(P,'height',{get(){return this.__h||150},set(v){this.__h=v;this.__nc=null}});
  P.getContext=function(){const el=this;
    return new Proxy({},{get(_,k){if(!el.__nc){el.__nc=createCanvas(el.width,el.height);el.__g=el.__nc.getContext('2d');el.__tx=[]}
      const g=el.__g;
      if(k==='canvas')return el;
      if(k==='fillText')return (t,x,y,m)=>{const tr=g.getTransform();const mw=g.measureText(String(t));let x0=x;if(g.textAlign==='center')x0-=mw.width/2;else if(g.textAlign==='right'||g.textAlign==='end')x0-=mw.width;el.__tx.push({t:String(t),x0:x0*tr.a+tr.e,x1:(x0+mw.width)*tr.a+tr.e,y:y*tr.d+tr.f});return g.fillText(t,x,y,m)};
      const v=g[k];return typeof v==='function'?v.bind(g):v},
      set(_,k,v){if(!el.__nc){el.__nc=createCanvas(el.width,el.height);el.__g=el.__nc.getContext('2d');el.__tx=[]}el.__g[k]=v;return true}})};
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return this.closest('[hidden]')?0:W}});
  Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){if(this.closest('[hidden]'))return 0;return parseInt(this.style.height)||300}});
  w.HTMLElement.prototype.getBoundingClientRect=function(){const a=this.clientWidth,b=this.clientHeight;return {width:a,height:b,left:0,top:0,right:a,bottom:b,x:0,y:0}};
  w.ResizeObserver=class{observe(){}disconnect(){}unobserve(){}};
  w.matchMedia=q=>({matches:!!dark&&/dark/.test(q),addEventListener(){},removeEventListener(){},addListener(){}});
  w.devicePixelRatio=1.5;
  const gcs=w.getComputedStyle;w.getComputedStyle=(e,p)=>{const s=gcs(e,p);if(e===w.document.documentElement){const m=Object.fromEntries(VARS.split(';').map(x=>x.split(':')));return new Proxy(s,{get(o,k){if(k==='getPropertyValue')return n=>m[n]??o.getPropertyValue(n);const v=o[k];return typeof v==='function'?v.bind(o):v}})}return s};
}});
const w=dom.window,d=w.document;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await sleep(300);d.getElementById('openAll').click();await sleep(600);
const sims=[...d.querySelectorAll('.sim')];
const clicks=JSON.parse(process.env.CLICKS||'{}');
for(const s of sims){const sel=clicks[s.dataset.sim];
  if(sel)for(const q of sel){const b=s.querySelector(q);if(b){b.click();await sleep(60)}}
  else{const j=s.querySelectorAll('[data-j]');if(j.length){j[j.length-1].click()}}}
await sleep(400);
let i=0;const rep=[];
for(const s of sims){const c=s.querySelector('canvas');i++;if(!c.__nc){rep.push(s.dataset.sim+' NO CANVAS');continue}
  // 重新觸發一次繪製，取最後一幀的文字
  c.__tx=[];const st=s._s;if(st&&st.draw)st.draw();
  fs.writeFileSync(`${outdir}/${String(i).padStart(2,'0')}_${s.dataset.sim}.png`,c.__nc.toBuffer('image/png'));
  const T=c.__tx,Wc=c.width,Hc=c.height,bad=[];
  for(const a of T){if(a.x0<-1||a.x1>Wc+1||a.y<8||a.y>Hc+2)bad.push('CUT '+a.t)}
  for(let p=0;p<T.length;p++)for(let q=p+1;q<T.length;q++){const a=T[p],b=T[q];if(!a.t.trim()||!b.t.trim())continue;if(Math.abs(a.y-b.y)<13*1.5&&a.x0<b.x1-2&&b.x0<a.x1-2)bad.push('OVL '+a.t+' / '+b.t)}
  if(bad.length)rep.push(s.dataset.sim+': '+[...new Set(bad)].slice(0,8).join(' | '))}
console.log('errors',errs.length);errs.slice(0,10).forEach(e=>console.log(e.slice(0,300)));rep.forEach(r=>console.log(r));process.exit(0);
