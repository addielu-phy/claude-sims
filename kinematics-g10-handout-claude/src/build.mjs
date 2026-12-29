// 用法（在專案資料夾內，先 npm i katex@0.16.11）：node build.mjs src.html site single.html
// site/ 給 GitHub Pages；single.html 內嵌全部資源（底圖用 pages_single），給 artifact 與雲端
import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const req=createRequire(process.cwd()+'/x.js'),katex=req('katex');
const [,,src,dir,single]=process.argv;let html=fs.readFileSync(src,'utf8');
const parts=html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);let n=0;const errs=[];
const R=(t,d)=>{n++;t=t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');try{return katex.renderToString(t,{displayMode:d,throwOnError:true,strict:'ignore'})}catch(e){errs.push(t+' :: '+e.message);return t}};
for(let i=0;i<parts.length;i+=2)parts[i]=parts[i].replace(/\\\[([\s\S]+?)\\\]/g,(m,t)=>R(t,true)).replace(/\\\(([\s\S]+?)\\\)/g,(m,t)=>R(t,false));
html=parts.join('');const k=path.dirname(req.resolve('katex'));let css=fs.readFileSync(k+'/katex.min.css','utf8');
const keep=/^KaTeX_(AMS|Main|Math|Size[1-4])$/;const mk=f=>css.replace(/@font-face\{[^}]*\}/g,ff=>{const a=(ff.match(/font-family:"?(KaTeX_[A-Za-z0-9]+)/)||[])[1];if(!a||!keep.test(a))return'';return ff.replace(/src:[^;}]*/,s=>{const m=s.match(/url\((fonts\/[^)]+\.woff2)\)/);return f(m[1])})});
fs.mkdirSync(dir+'/fonts',{recursive:true});const multi=mk(f=>{fs.copyFileSync(k+'/'+f,dir+'/'+f);return`src:url(../${f}) format("woff2")`});fs.writeFileSync(dir+'/css/katex.css',multi);
fs.writeFileSync(dir+'/index.html',html.replace('<style>/*KATEX_CSS*/</style>','<link rel="stylesheet" href="css/katex.css">'));
const b64=f=>fs.readFileSync(f).toString('base64');let one=html.replace('/*KATEX_CSS*/',()=>mk(f=>`src:url(data:font/woff2;base64,${b64(k+'/'+f)}) format("woff2")`)).replace('<link rel="stylesheet" href="css/style.css">',()=>'<style>'+fs.readFileSync(dir+'/css/style.css','utf8')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(m,f)=>`<script>${fs.readFileSync(dir+'/'+f,'utf8')}</script>`);
// 單一檔：同一頁的多個切片共用一份圖，由腳本填入
const im={};one=one.replace(/src="(pages\/(p\d+)\.webp)"/g,(m,f,p)=>{im[p]=1;return`data-pg="${p}"`});const pg=Object.keys(im).map(p=>`${p}:"${b64('pages_single/'+p+'.webp')}"`).join(',');
one=one.replace('</main>',()=>`</main><script>(()=>{const I={${pg}},U={};document.querySelectorAll('img[data-pg]').forEach(e=>{const p=e.dataset.pg;U[p]=U[p]||'data:image/webp;base64,'+I[p];e.src=U[p]})})()</script>`);
fs.writeFileSync(single,one);console.log('math',n,'errors',errs.length,'multi',fs.statSync(dir+'/index.html').size>>10,'KB single',fs.statSync(single).size>>10,'KB');errs.forEach(e=>console.error(e));if(fs.statSync(single).size>7.3*1048576)console.log('注意：單一檔超過 7.3 MB，雲端連接器傳不上去；調低 project.json 的 single_px，刪掉 pages_single 後重建');if(errs.length)process.exit(1);
