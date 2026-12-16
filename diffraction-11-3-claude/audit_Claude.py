# 用法：python3 audit_Claude.py <index.html> <截圖資料夾> [要依序點的 CSS 選擇器 ...]
import asyncio, sys, os
from playwright.async_api import async_playwright
HTML=os.path.abspath(sys.argv[1]);OUT=sys.argv[2];CLICKS=sys.argv[3:];os.makedirs(OUT,exist_ok=True)
async def run(theme,width,tag):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':width,'height':900},color_scheme=theme)
        errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto('file://'+HTML);await pg.wait_for_timeout(800);await pg.click('#openAll');await pg.wait_for_timeout(4000)
        print(tag,'errors',errs,'err-els',await pg.locator('.err').count())
        if tag=='L':
            for i,o in enumerate(await pg.locator('.sim .out').all_inner_texts()):print(tag,'out',i,o[:260])
        els=pg.locator('.sim, .qfig, .svgd')
        for i in range(await els.count()):await els.nth(i).screenshot(path=f'{OUT}/{tag}_{i:02d}.png')
        await pg.click('#closeAll');await pg.wait_for_timeout(300);await pg.click('#openAll');await pg.wait_for_timeout(500)
        for k,sel in enumerate(CLICKS):
            await pg.click(sel);await pg.wait_for_timeout(700)
            sim=pg.locator(sel).locator('xpath=ancestor::div[contains(@class,"sim")]')
            await sim.screenshot(path=f'{OUT}/{tag}_click{k}.png')
            if tag=='L':print(tag,'click',sel,'→',(await sim.locator('.out').inner_text())[:260])
        print(tag,'after clicks errors',errs)
        await b.close()
async def main():
    for th,w,t in [('light',1100,'L'),('dark',1100,'D'),('light',390,'M')]:await run(th,w,t)
asyncio.run(main())
