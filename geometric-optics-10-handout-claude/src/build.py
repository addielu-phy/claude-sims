import fitz,json,os,html,io,re,sys
from PIL import Image
from figs import B
from sols import S
W,H=516.0,728.64
d=fitz.open('../pdf/ch10.pdf'); os.makedirs('site/pages',exist_ok=True)
Z=1548/W; sz=0
for i,p in enumerate(d,1):
    fn=f'site/pages/p{i:02d}.webp'
    if not os.path.exists(fn):
        pm=p.get_pixmap(matrix=fitz.Matrix(Z,Z)); Image.frombytes('RGB',(pm.width,pm.height),pm.samples).save(fn,quality=78,method=5)
    sz+=os.path.getsize(fn)
print('pages KB',sz//1024)
exf={f:s['id'] for s in S for f in s['figs']}
esc=html.escape
SEC={1:'§10-1 光的折射定律及司乃耳定律',12:'§10-2 色散現象',16:'10-1～10-2 測驗練習',21:'10-1～10-2 答案與解析',23:'§10-3 薄透鏡',31:'10-3 測驗練習',33:'近年學測及指考題',40:'學測及指考題解析'}
out=[]
for i,p in enumerate(d,1):
    sol=sorted([s for s in S if s['pg']==i],key=lambda s:s['cut']); cuts=[0]+[s['cut'] for s in sol]+[H]
    out.append(f'<section class="page" id="p{i}" aria-label="第 10-{i} 頁">')
    lines=[]
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for sp in l['spans']:
                t=sp['text']
                if t.strip(): lines.append((sp['bbox'],t))
    figs=[(k,b) for k,b in B.items() if int(k.split('_')[0])==i]
    for a in range(len(cuts)-1):
        y0,y1=cuts[a],cuts[a+1]; h=y1-y0
        if h<.5: continue
        pc=lambda x:f'{x*100:.3f}%'
        o=[f'<div class="band" style="aspect-ratio:{W}/{h:.3f}"><img src="pages/p{i:02d}.webp" alt="" loading="{"eager" if i<3 else "lazy"}" decoding="async" width="1548" height="2186" style="top:{pc(-y0/h)}">']
        ms=[(s,m) for s in sol for m in s['mask']]
        o.append('<div class="tx">')
        for bb,t in lines:
            cx,cy=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2
            if not(y0<=cy<y1): continue
            if any(m[0]<=cx<=m[2] and m[1]<=cy<=m[3] for s,m in ms): continue
            o.append(f'<span style="left:{pc(bb[0]/W)};top:{pc((bb[1]-y0)/h)};font-size:{(bb[3]-bb[1])/W*82:.2f}cqw">{esc(t)}</span>')
        o.append('</div>')
        for s,m in ms:
            if y0<=m[1]<y1:
                assert m[3]<=y1+3,(s['id'],m,y1)
                o.append(f'<div class="mask" data-m="{s["id"]}" style="left:{pc(m[0]/W)};top:{pc((m[1]-y0)/h)};width:{pc((m[2]-m[0])/W)};height:{pc((min(m[3],y1)-m[1])/h)}"></div>')
        for k,b in figs:
            if y0<=b[1]<y1:
                assert b[3]<=y1+.6,(k,b,y1)
                w,hh=b[2]-b[0],b[3]-b[1]; ex=f' data-ex="{exf[k]}"' if k in exf else ''
                o.append(f'<canvas class="fig" data-f="{k}" data-w="{w}" data-h="{hh}"{ex} style="left:{pc(b[0]/W)};top:{pc((b[1]-y0)/h)};width:{pc(w/W)};height:{pc(hh/h)}"></canvas>')
        for s in sol:
            if y0<=s['btn'][1]<y1:
                o.append(f'<button class="show" type="button" data-id="{s["id"]}" aria-expanded="false" aria-controls="sol-{s["id"]}" aria-label="{esc(s["title"])} 顯示詳解" style="left:{pc(s["btn"][0]/W)};top:{pc((s["btn"][1]-y0)/h)}">顯示詳解</button>')
        o.append('</div>'); out.append(''.join(o))
        if a<len(sol):
            s=sol[a]; sm=''
            for sc,P,note in s['sims']:
                wh=''
                if sc in B: b=B[sc]; wh=f' data-w="{b[2]-b[0]}" data-h="{b[3]-b[1]}"'
                sm+=f'<div class="sim" data-s="{sc}" data-p=\'{json.dumps(P)}\'{wh}><p><b>動手試：</b>{note}</p><div class="sb"></div></div>'
            out.append(f'<div class="sol" id="sol-{s["id"]}" hidden><header><h2>{s["title"]}</h2><button class="hide" type="button" data-id="{s["id"]}">隱藏詳解</button></header><p class="ans"><b>答案：</b>{s["ans"]}</p>{s["body"]}{sm}</div>')
    out.append('</section>')
opt=''.join(f'<option value="p{k}">{v}</option>' for k,v in SEC.items())
page=f'''<!DOCTYPE html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>第十章 幾何光學：動態講義（Claude 製作）</title>
<meta name="claude:search" content="高中選修物理第十章幾何光學的動態講義，版面與張峻輔老師原講義相同，共 43 頁。講義中的圖改成可放大操作的動畫，包含折射、全反射、色散、虹與霓、薄透鏡成像。34 題範例、例題與類題附可展開的詳解與互動模擬。">
<meta name="description" content="第十章幾何光學動態講義：版面與原講義相同，圖都會動，34 題例題與類題附可展開的詳解與模擬。Claude 製作。">
<style>/*KATEX_CSS*/</style>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22%3E%3Ccircle cx=%228%22 cy=%228%22 r=%227%22 fill=%22%238f1022%22/%3E%3C/svg%3E"><link rel="stylesheet" href="css/style.css"></head><body>
<div class="top"><b>動態講義｜Claude 製作</b>　原講義：張峻輔老師《第十章 幾何光學》（111）。圖點一下可放大操作；例題按「顯示詳解」看解說與模擬。</div>
<main class="book">
{chr(10).join(out)}
</main>
<p class="ft">原講義內容：張峻輔老師。動畫、詳解與模擬由 Claude 製作（2026-12-23）。</p>
<div class="bar"><span class="by">Claude 版</span><select id="toc" aria-label="跳到章節"><option>跳到…</option>{opt}</select><button id="bPlay" type="button">⏸ 暫停</button><button id="bOrig" type="button">看原圖</button><button id="bAll" type="button">展開全部詳解</button></div>
<dialog id="zoom" aria-labelledby="zc"><div class="zh"><span id="zc"></span><button id="zx" type="button">關閉</button></div><div id="zb"></div></dialog>
<script src="js/engine.js"></script>
<script src="js/scenes1.js"></script>
<script src="js/scenes2.js"></script>
<script src="js/scenes3.js"></script>
<script src="js/app.js"></script>
</body></html>'''
open('src.html','w').write(page)
print(len(B),'figs',len(S),'sols',len(page)//1024,'KB')
