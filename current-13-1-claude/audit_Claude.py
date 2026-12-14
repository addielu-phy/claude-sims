import asyncio, sys
from playwright.async_api import async_playwright
URL='file:///home/claude/w/build/dist/index.html'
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
            await els.nth(i).screenshot(path=f'/home/claude/w/shots/{tag}_{i:02d}.png')
        await pg.screenshot(path=f'/home/claude/w/shots/{tag}_top.png')
        # toggle test
        await pg.click('#closeAll');await pg.wait_for_timeout(300);await pg.click('#openAll');await pg.wait_for_timeout(500)
        await pg.click('#ex1 [data-a=pause]');await pg.click('#ex2 [data-a=play]');await pg.wait_for_timeout(4500)
        print(tag,'after toggles errors',errs)
        print(tag,'ex2 out',await pg.locator('#ex2 .out').inner_text())
        await b.close()
async def main():
    await run('light',1100,'L');await run('dark',1100,'D');await run('light',390,'M')
asyncio.run(main())
