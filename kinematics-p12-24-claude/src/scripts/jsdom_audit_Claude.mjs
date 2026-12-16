// 執行期檢查（Claude 製作）：無瀏覽器時用 jsdom＋假 canvas，展開全部、按每個按鈕、拉每個滑桿，收集錯誤與讀數
import fs from 'fs'; import {JSDOM} from 'jsdom';
const html=fs.readFileSync(process.argv[2],'utf8');
const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  w.addEventListener('error',e=>errs.push('ERR '+(e.error&&e.error.stack||e.message)));
  w.console.error=(...a)=>errs.push('CONSOLE '+a.join(' '));
  const st={texts:[]};w.__st=st;
  w.HTMLCanvasElement.prototype.getContext=function(){const c=this;const base={canvas:c,measureText:s=>({width:String(s).length*7}),
    getImageData:()=>({data:new Uint8ClampedArray(4)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    fillText:(t,x,y)=>{ if(!isFinite(x)||!isFinite(y)) errs.push('NaN text '+t); (c.__t||(c.__t=[])).push([String(t),x,y]);},
    setLineDash(){},getLineDash:()=>[]};
    return new Proxy(base,{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&/^[a-z]/.test(k)&&!['font','fillStyle','strokeStyle','lineWidth','globalAlpha','textAlign','textBaseline','lineCap','lineJoin'].includes(k)?(...a)=>{for(const v of a)if(typeof v==='number'&&!isFinite(v)){errs.push('NaN arg '+k);break}}:o[k]),set:(o,k,v)=>{o[k]=v;return true}})};
  // 給元素尺寸
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return this.closest&&this.closest('[hidden]')?0:(+process.env.W||760)}});
  Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){if(this.closest&&this.closest('[hidden]'))return 0;const h=parseInt(this.style&&this.style.height);return h||300}});
  w.HTMLElement.prototype.getBoundingClientRect=function(){const W=this.clientWidth,H=this.clientHeight;return {width:W,height:H,left:0,top:0,right:W,bottom:H,x:0,y:0}};
  w.ResizeObserver=class{constructor(f){this.f=f}observe(){}disconnect(){}unobserve(){}};
  w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){}});
}});
const w=dom.window,d=w.document;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await sleep(300);
const before=d.querySelectorAll('.sol:not([hidden])').length;
d.getElementById('openAll').click();await sleep(800);
const sims=[...d.querySelectorAll('.sim')];
console.log('sols visible before click',before,'sims',sims.length,'inited',sims.filter(s=>s._s).length);
for(const s of sims){
  for(const b of s.querySelectorAll('button')){b.click();await sleep(5)}
  for(const i of s.querySelectorAll('input[type=range]')){for(const v of [i.min,i.max,(+i.min+ +i.max)/2]){i.value=v;i.dispatchEvent(new w.Event('input'))}}
}
await sleep(1500);
// 最後再按每個模擬的最後一個跳轉鈕，讀出讀數
for(const s of sims){const j=s.querySelectorAll('[data-j]');if(j.length)j[j.length-1].click()}
await sleep(400);
for(const s of sims){const c=s.querySelector('canvas');const out=(s.querySelector('.out')||{}).textContent||'';
  const t=(c&&c.__t)||[];const W=+process.env.W||760;const H=parseInt(s.querySelector('.fig').style.height)||300;
  const off=t.filter(([s,x,y])=>x<-2||x>W+2||y<4||y>H+2).map(a=>a[0]+'@'+Math.round(a[1])+','+Math.round(a[2]));
  console.log('OUT',s.dataset.sim,'|',out.replace(/\s+/g,' ').slice(0,260), off.length?' OFF:'+[...new Set(off)].slice(0,6).join(' '):'');}
d.getElementById('closeAll').click();await sleep(200);d.getElementById('openAll').click();await sleep(500);
console.log('errors',errs.length);[...new Set(errs)].slice(0,30).forEach(e=>console.log(e.slice(0,400)));
process.exit(0);
