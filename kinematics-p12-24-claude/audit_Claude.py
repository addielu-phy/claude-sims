# 檢查腳本（Claude 製作）：三種狀態截圖、錯誤數、canvas 是否空白、讀數
# 用法：python3 audit_Claude.py <index.html> <截圖資料夾>
import asyncio, sys, os
from playwright.async_api import async_playwright
HTML=os.path.abspath(sys.argv[1]);OUT=sys.argv[2];os.makedirs(OUT,exist_ok=True)
JUMP='''()=>{document.querySelectorAll('.sol .sim').forEach(s=>{const j=s.querySelectorAll('[data-j]');if(j.length)j[j.length-1].click();else{const r=s.querySelector('input[data-t]');if(r){r.value=r.max;r.dispatchEvent(new Event('input'))}}})}'''
BLANK='''()=>[...document.querySelectorAll('.sim canvas')].map(c=>{const g=c.getContext('2d');if(!c.width)return -1;const d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>0)n++;return n})'''
async def run(theme,width,tag):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':width,'height':900},color_scheme=theme)
        errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto('file://'+HTML);await pg.wait_for_timeout(800)
        hidden=await pg.locator('.sol:not([hidden])').count();print(tag,'open before click',hidden)
        await pg.click('#openAll');await pg.wait_for_timeout(1500)
        await pg.evaluate(JUMP);await pg.wait_for_timeout(800)
        print(tag,'errors',errs,'err-els',await pg.locator('.err').count())
        bl=await pg.evaluate(BLANK);print(tag,'blank canvases',[i for i,n in enumerate(bl) if n<50])
        if tag=='L':
            ids=await pg.evaluate("()=>[...document.querySelectorAll('.sim')].map(s=>s.dataset.sim)")
            for i,o in enumerate(await pg.locator('.sim .out').all_inner_texts()):print('OUT',ids[i],'|',o.replace('\n',' ')[:300])
        els=pg.locator('.sim, .qfig')
        for i in range(await els.count()):
            try:await els.nth(i).screenshot(path=f'{OUT}/{tag}_{i:03d}.png',timeout=5000)
            except Exception as e:print('shotfail',i,e)
        # 播放、模式切換、收合再展開
        await pg.evaluate("()=>{document.querySelectorAll('.sol .sim [data-a=play]').forEach(b=>b.click());document.querySelectorAll('.sol .sim [data-m=v]').forEach(b=>b.click())}");await pg.wait_for_timeout(2500)
        await pg.click('#closeAll');await pg.wait_for_timeout(300);await pg.click('#openAll');await pg.wait_for_timeout(800)
        sl=await pg.evaluate("()=>{let n=0;document.querySelectorAll('.sim input[data-k]').forEach(i=>{i.value=i.min;i.dispatchEvent(new Event('input'));i.value=i.max;i.dispatchEvent(new Event('input'));n++});return n}")
        await pg.wait_for_timeout(500);print(tag,'sliders moved',sl,'after interactions errors',errs)
        await b.close()
async def main():
    for th,w,t in [('light',1100,'L'),('dark',1100,'D'),('light',390,'M')]:await run(th,w,t)
asyncio.run(main())
