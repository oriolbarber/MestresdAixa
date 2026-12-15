import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)  # None = Chromium de Playwright
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg = await b.new_page(viewport={'width':960,'height':540}); logs=[]
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}') if m.type=='error' else None)
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.goto('file://'+ROOT+'/dist/grymbel.html')
        await pg.wait_for_function('window.VM && document.getElementById("load").hidden', timeout=180000)
        await pg.evaluate("document.getElementById('mNew').click()"); await asyncio.sleep(2)
        print('mode', await pg.evaluate('VM.mode'))
        for cls in ['arcont','cabdill','guardiana','bruixa_v','emperador','mago','caballero']:
            await pg.evaluate(f"VM.selPick('{cls}')"); await asyncio.sleep(.6)
        await pg.evaluate("document.getElementById('selGo').click()"); await asyncio.sleep(2.5)
        print('mode', await pg.evaluate('[VM.mode, VM.P && VM.P.cls]'))
        for cls in ['arcont','cabdill','guardiana','bruixa_v','emperador']:
            await pg.evaluate(f"""(()=>{{VM.SEL.cls='{cls}'; VM.startGame(null); for(let i=0;i<12;i++)VM.advDlg(); VM.P.lvl=8; VM.P.x=VM.ASH.x+14; VM.P.z=VM.ASH.z+8; for(const t of ['golem','asesino','murcielago','nigromante','esqueleto_escudo']){{const e=VM.spawnE(t,VM.P.x+5,VM.P.z+3,1); e.aggro=1;}} }})()""")
            for k in range(6):
                await pg.evaluate("(()=>{VM.P.mp=999; VM.P.hp=Math.max(VM.P.hp,50); VM.attack(false); if(Math.random()<.4)VM.attack(true); VM.P.skcd=0; VM.skill(); VM.P.ulcd=0; VM.ultimate();})()")
                await asyncio.sleep(.7)
            print(cls, await pg.evaluate("[VM.mode, VM.E.length, VM.ALLY.length, VM.FIELDS.length, Math.round(VM.P.hp)]"))
        await pg.evaluate("(()=>{VM.P.x=VM.CRYPT.x+6; VM.P.z=VM.CRYPT.z+6;})()"); await asyncio.sleep(6)
        print('crypt', await pg.evaluate("[VM.mode, VM.BOSS.e && VM.BOSS.e.t]"))
        await pg.screenshot(path=''+ROOT+'/test/live.png')
        for l in logs[:30]: print(l)
        print('errors', len(logs))
        await b.close()
asyncio.run(main())
