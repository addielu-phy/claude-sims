"""原圖與場景並排：python3 compare.py [時間秒=0] [圖號,圖號或前綴*] → view/cmp*.png
時間 0＝未展開詳解的起始畫面；大於 0＝動起來且詳解已展開。s_ 開頭的詳解大圖只畫場景"""
import asyncio,io,base64
from common import *
from figs import B
from playwright.async_api import async_playwright
T=float(sys.argv[1]) if len(sys.argv)>1 else 0;only=sys.argv[2].split(',') if len(sys.argv)>2 else None
JS="""([k,w,h,z,t])=>{const c=document.getElementById('c');c.width=w*z;c.height=h*z;const g=new OP.Gfx(c,w,h),s=OP.SC[k],P=OP.init(s);if(t>0)OP.auto(s,P,t);g.t=t;g.open=t>0;g.begin();s.d(g,P);const r=s.r?s.r(P):'';if(/NaN|undefined/.test(r))throw Error('讀數 '+r);return c.toDataURL()}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox']);pg=await b.new_page()
        pg.on('pageerror',lambda e:print('錯誤',e));await pg.set_content('<canvas id=c></canvas>')
        for f in ['site/js/engine.js']+sorted(glob.glob('site/js/scenes*.js')):await pg.add_script_tag(path=f)
        await pg.evaluate("window.FIMG={}")
        for k in B:
            bf=io.BytesIO();crop(int(k.split('_')[0]),B[k],2.6).save(bf,'PNG')
            await pg.evaluate("([k,u])=>new Promise(r=>{const m=new Image();m.onload=()=>{FIMG[k]=m;r()};m.src=u})",[k,'data:image/png;base64,'+base64.b64encode(bf.getvalue()).decode()])
        ids=await pg.evaluate('Object.keys(OP.SC)');out=[]
        miss=[k for k in B if k not in ids]
        if miss:print('還沒有場景的圖：',miss)
        print('沒有圖框也不是 s_ 開頭的場景：',[k for k in ids if k not in B and not k.startswith('s_')])
        for k in ids:
            if only and not any(k==o or(o.endswith('*') and k.startswith(o[:-1])) for o in only):continue
            if k in B:w,h=B[k][2]-B[k][0],B[k][3]-B[k][1];z=2.3
            else:
                w,h=await pg.evaluate(f"[OP.SC['{k}'].W,OP.SC['{k}'].H]");z=1.3
                if not w:continue
            try:u=await pg.evaluate(JS,[k,w,h,z,T])
            except Exception as e:print(k,str(e)[:200]);continue
            ims=[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')]
            if k in B:ims.insert(0,crop(int(k.split('_')[0]),B[k],z))
            o=Image.new('RGB',(sum(i.width for i in ims)+4*len(ims)+4,max(i.height for i in ims)+18),(70,90,110));x=4
            for i in ims:o.paste(i,(x,16));x+=i.width+4
            ImageDraw.Draw(o).text((3,1),k,fill='yellow',font=FT(13));out.append(o)
        pack(out,'view/cmp');await b.close()
asyncio.run(main())
