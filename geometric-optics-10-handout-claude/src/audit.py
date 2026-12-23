# 用法：python3 audit.py site/index.html 輸出資料夾
import asyncio,sys,os
from playwright.async_api import async_playwright
HTML='file://'+os.path.abspath(sys.argv[1]);OUT=sys.argv[2];os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for w,t in[(900,'L'),(390,'M')]:
            pg=await b.new_page(viewport={'width':w,'height':1000});errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
            await pg.goto(HTML);await pg.wait_for_timeout(700)
            await pg.add_style_tag(content='.bar{display:none!important}')
            if t=='L':
                for i in range(1,44):
                    e=pg.locator(f'#p{i}');await e.scroll_into_view_if_needed();await pg.wait_for_timeout(130);await e.screenshot(path=f'{OUT}/P{i:02d}.jpg',type='jpeg',quality=80)
            print(t,'errors',errs,'hscroll',await pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'canvas',await pg.locator('canvas.fig').count())
            ids=await pg.eval_on_selector_all('.show','e=>e.map(x=>x.dataset.id)')
            for k,i in enumerate(ids):
                await pg.evaluate(f'HANDOUT.setOpen("{i}",true)');await pg.locator(f'#sol-{i}').scroll_into_view_if_needed();await pg.wait_for_timeout(250)
                await pg.locator(f'#sol-{i}').screenshot(path=f'{OUT}/{t}S{k:02d}.jpg',type='jpeg',quality=80)
                if t=='L':print(i,await pg.locator(f'#sol-{i} .out').all_inner_texts())
                ov=await pg.evaluate(f'[...document.querySelectorAll("#sol-{i} .katex-display")].filter(e=>e.scrollWidth>e.clientWidth+2).length')
                if ov:print(t,i,'公式需橫捲',ov)
                await pg.evaluate(f'HANDOUT.setOpen("{i}",false)')
            print(t,'after errors',errs)
        await b.close()
asyncio.run(main())
