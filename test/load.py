import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)  # None = Chromium de Playwright
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); logs=[]
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}') if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.goto('file://'+ROOT+'/dist/'+os.environ.get('JOC','grymbel')+'.html?test')  # JOC=mestres-daixa per provar un altre joc
        for i in range(40):
            await asyncio.sleep(3)
            st = await pg.evaluate('[document.getElementById("ltx").textContent, document.getElementById("load").hidden, !!window.VM]')
            if st[1] or 'Error' in st[0] or logs: break
        print(st); [print(l) for l in logs[:20]]
        await b.close()
asyncio.run(main())
