import asyncio, sys
from playwright.async_api import async_playwright
CLICKS=['#ex7 [data-m=b]','#ex7 [data-k=cur]','#ex9 [data-m="1"]','#ex8 [data-k=term]']
SHOTS=['#ex7 .sim','#ex9 .sim','#ex8 .sim']
URL='file:///home/claude/w2/build/dist/index.html'
async def run(theme,width,tag):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':width,'height':900},color_scheme=theme)
        errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto(URL);await pg.wait_for_timeout(800)
        await pg.click('#openAll');await pg.wait_for_timeout(7000)
        print(tag,'errors',errs,'err-els',await pg.locator('.err').count())
        for i,o in enumerate(await pg.locator('.sim .out').all_inner_texts()):print(tag,'out',i,o[:300])
        blank=await pg.evaluate("""[...document.querySelectorAll('canvas')].map(c=>{const g=c.getContext('2d');const d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4*50)if(d[i])n++;return n})""")
        print(tag,'canvas nonblank',blank)
        els=pg.locator('.sim, .qfig, .svgd')
        for i in range(await els.count()):
            await els.nth(i).screenshot(path=f'/home/claude/w2/shots/{tag}_{i:02d}.png')
        await pg.screenshot(path=f'/home/claude/w2/shots/{tag}_top.png')
        # toggle test
        await pg.click('#closeAll');await pg.wait_for_timeout(300);await pg.click('#openAll');await pg.wait_for_timeout(500)
        for sel in CLICKS:
            await pg.click(sel);await pg.wait_for_timeout(600)
        await pg.wait_for_timeout(1500)
        for sel in SHOTS:
            await pg.locator(sel).screenshot(path=f'/home/claude/w2/shots/{tag}_after_{sel.replace("#","").replace(" ","_")}.png')
        print(tag,'after toggles errors',errs)
        for i,o in enumerate(await pg.locator('.sim .out').all_inner_texts()):print(tag,'after',i,o[:300])
        await b.close()
async def main():
    await run('light',1100,'L');await run('dark',1100,'D');await run('light',390,'M')
asyncio.run(main())
