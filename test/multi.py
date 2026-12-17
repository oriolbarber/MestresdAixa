import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)  # None = Chromium de Playwright
import asyncio, sys, json
from playwright.async_api import async_playwright
JOC=os.environ.get('JOC','grymbel')  # p. ex. JOC=mestres-daixa
URL='file://'+ROOT+'/dist/'+JOC+'.html?test'
async def main():
    steps = json.load(open(sys.argv[1]))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        logs=[]
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}') if m.type in ('error','warning') and 'GL Driver' not in m.text else None)
        pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.goto(URL)
        await pg.wait_for_function('window.VM && document.getElementById("load").hidden', timeout=180000)
        for name, js in steps:
            try:
                r = await pg.evaluate(js)
                if r is not None: print(name, 'RESULT:', json.dumps(r)[:1500])
            except Exception as e: print(name, 'EXC', str(e)[:500])
            if name and not name.startswith('x'): await pg.screenshot(path=ROOT+f'/test/{name}.png', timeout=90000)
        for l in logs[:40]: print(l)
        await b.close()
asyncio.run(main())
