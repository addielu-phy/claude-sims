"""組出 src.html 與每頁底圖：python3 build.py（在專案資料夾內），接著跑 build.mjs"""
import html,re
from common import *
from figs import B
from sols import S
SZ={}
for folder,px in (('site/pages',CFG['page_px']),('pages_single',CFG['single_px'])):
    os.makedirs(folder,exist_ok=True); n=0
    for i,p in enumerate(DOC,1):
        fn=f'{folder}/p{i:02d}.webp'
        if not os.path.exists(fn): crop(i,None,px/p.rect.width).save(fn,quality=CFG['webp_q'],method=5)
        if folder=='site/pages': SZ[i]=Image.open(fn).size
        n+=os.path.getsize(fn)
    print(folder,n//1024,'KB')
exf={f:s['id'] for s in S for f in s['figs']}
esc=html.escape
plain=lambda t:re.sub(r'\\\((.*?)\\\)',lambda m:re.sub(r'\\[a-zA-Z]+|[{}\\]','',m[1]),t)  # 屬性裡不能有公式
out=[]
for i,p in enumerate(DOC,1):
    W,H=p.rect.width,p.rect.height; px,py=SZ[i]
    sol=sorted([s for s in S if s['pg']==i],key=lambda s:s['cut']); cuts=[0]+[s['cut'] for s in sol]+[H]
    out.append(f'<section class="page" id="p{i}" aria-label="{CFG['page_label'].format(n=i)}">')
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
        o=[f'<div class="band" style="aspect-ratio:{W}/{h:.3f}"><div class="clip"><img src="pages/p{i:02d}.webp" alt="" loading="{"eager" if i<3 else "lazy"}" decoding="async" width="{px}" height="{py}" style="top:{pc(-y0/h)}"></div>']
        ms=[(s,m) for s in sol for m in s['mask']]+[(s,m) for s in S for m in s.get('xm',{}).get(i,[])]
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
        for k,b in figs:  # 圖歸中心點所在的一段；跨過切線的部分直接溢出，詳解展開時面板留白讓位
            w,hh=b[2]-b[0],b[3]-b[1]; mid=(b[1]+b[3])/2
            if y0<=mid<y1:
                cr=b[3]>y1+.6 or b[1]<y0-.6
                if cr: print('圖跨過切線（已自動處理）：',k,b,y0,y1)
                ex=f' data-ex="{exf[k]}"' if k in exf else ''
                o.append(f'<canvas class="fig{" cross" if cr else ""}" data-f="{k}" data-w="{w}" data-h="{hh}"{ex} style="left:{pc(b[0]/W)};top:{pc((b[1]-y0)/h)};width:{pc(w/W)};height:{pc(hh/h)}"></canvas>')
            elif b[1]<y1-.6 and b[3]>y0+.6:  # 殘留在鄰段底圖上的部分，展開時用白塊蓋掉
                rid=sol[a]['id'] if mid>=y1 else sol[a-1]['id']; r0,r1=max(b[1],y0),min(b[3],y1)
                o.append(f'<div class="mask" data-r="{rid}" hidden style="left:{pc(b[0]/W)};top:{pc((r0-y0)/h)};width:{pc(w/W)};height:{pc((r1-r0)/h)}"></div>')
        for s in sol:
            if y0<=s['btn'][1]<y1:
                o.append(f'<button class="show" type="button" data-id="{s["id"]}" aria-expanded="false" aria-controls="sol-{s["id"]}" aria-label="{esc(plain(s["title"]))} 顯示詳解" style="left:{pc(s["btn"][0]/W)};top:{pc((s["btn"][1]-y0)/h)}">顯示詳解</button>')
        o.append('</div>'); out.append(''.join(o))
        if a<len(sol):
            s=sol[a]; sm=''
            for sc,P,note in s['sims']:
                wh=''
                if sc in B: b=B[sc]; wh=f' data-w="{b[2]-b[0]}" data-h="{b[3]-b[1]}"'
                sm+=f'<div class="sim" data-s="{sc}" data-p=\'{json.dumps(P)}\'{wh}><p><b>動手試：</b>{note}</p><div class="sb"></div></div>'
            pt=max([b[3]-y1 for k,b in figs if (b[1]+b[3])/2<y1<b[3]-.6]+[0]); pb=max([y1-b[1] for k,b in figs if (b[1]+b[3])/2>=y1>b[1]+.6]+[0])
            pad=(f'padding-top:calc({pt/W*100:.2f}cqw + 14px);' if pt else '')+(f'padding-bottom:calc({pb/W*100:.2f}cqw + 18px);' if pb else ''); pad=f' style="{pad}"' if pad else ''
            out.append(f'<div class="sol" id="sol-{s["id"]}"{pad} hidden><header><h2>{s["title"]}</h2><button class="hide" type="button" data-id="{s["id"]}">隱藏詳解</button></header><p class="ans"><b>答案：</b>{s["ans"]}</p>{s["body"]}{sm}</div>')
    out.append('</section>')
opt=''.join(f'<option value="p{k}">{v}</option>' for k,v in CFG['sections'].items())
open('site/js/scenes00.js','w').write('window.FIGB='+json.dumps({k:[int(k.split('_')[0]),*b,round(DOC[0].rect.width,2)] for k,b in B.items()},separators=(',',':'))+';')
js=['engine.js']+[os.path.basename(f) for f in sorted(glob.glob('site/js/scenes*.js'))]+['app.js']
page=f'''<!DOCTYPE html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(CFG['title'])}</title>
<meta name="claude:search" content="{esc(CFG['search'])}">
<meta name="description" content="{esc(CFG['search'])}">
<style>/*KATEX_CSS*/</style>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22%3E%3Ccircle cx=%228%22 cy=%228%22 r=%227%22 fill=%22%238f1022%22/%3E%3C/svg%3E"><link rel="stylesheet" href="css/style.css"></head><body>
<div class="top"><b>動態講義｜Claude 製作</b>　原講義：{esc(CFG['source'])}。圖點一下可放大操作；例題按「顯示詳解」看解說與模擬。</div>
<main class="book">
{chr(10).join(out)}
</main>
<p class="ft">原講義內容：{esc(CFG['source'])}。動畫、詳解與模擬由 Claude 製作（{CFG['date']}）。</p>
<div class="bar"><span class="by">Claude 版</span><select id="toc" aria-label="跳到章節"><option>跳到…</option>{opt}</select><button id="bPlay" type="button">⏸ 暫停</button><button id="bOrig" type="button">看原圖</button><button id="bAll" type="button">展開全部詳解</button></div>
<dialog id="zoom" aria-labelledby="zc"><div class="zh"><span id="zc"></span><button id="zx" type="button">關閉</button></div><div id="zb"></div></dialog>
{chr(10).join(f'<script src="js/{f}"></script>' for f in js)}
</body></html>'''
open('src.html','w').write(page)
print(len(B),'figs',len(S),'sols',len(page)//1024,'KB')
