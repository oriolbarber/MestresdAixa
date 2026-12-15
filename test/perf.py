import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)  # None = Chromium de Playwright
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); logs=[]
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}') if m.type=='error' else None)
        await pg.goto('file://'+ROOT+'/dist/grymbel.html')
        await pg.wait_for_function('window.VM && document.getElementById("load").hidden', timeout=180000)
        print('opt', await pg.evaluate('({q:VM.OPT.q,res:VM.OPT.res,shd:VM.OPT.shd,bloom:VM.OPT.bloom})'))
        await pg.evaluate("(()=>{VM.applyPreset('max'); VM.SEL.cls='arcont'; VM.startGame(null); for(let i=0;i<12;i++)VM.advDlg();})()")
        await asyncio.sleep(40)
        print('mode', await pg.evaluate('[VM.mode, VM.PERF]')); print('after', await pg.evaluate('({q:VM.OPT.q,res:VM.OPT.res,shd:VM.OPT.shd,bloom:VM.OPT.bloom, msg:document.getElementById("msg").textContent})'))
        await pg.evaluate("(()=>{VM.pause(); VM.openPanel('set');})()"); await asyncio.sleep(1.5)
        await pg.screenshot(path=''+ROOT+'/test/perfset.png')
        print(logs[:10]); await b.close()
asyncio.run(main())
