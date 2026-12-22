from playwright.sync_api import sync_playwright
from pathlib import Path
import json,collections
d=Path('dist').resolve()
rows=json.loads(Path('programs-data.js').read_text().split(' = ')[1].strip().rstrip(';'))
print([(p['code'],p['name'],p['campus'],p['modes']) for p in rows if 'BS Computer Science' in p['name']][:10])
print(sum('Morning' in p['name'] and 'Evening' in p['modes'] for p in rows))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':320,'height':700},reduced_motion='reduce',service_workers='block')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 for i,r in enumerate(rows):
  p.goto((d/'programs'/(r['code']+'.html')).as_uri(),wait_until='domcontentloaded')
  result=p.evaluate("""()=>[document.documentElement.scrollWidth,document.querySelector('main h1')?.innerText,document.querySelectorAll('main a').length]""")
  if result[0]>321 or not result[1] or not result[2]:print('issue',r['code'],result)
  if i%100==0:print(i,result,len(errors),errors[:1])
 print('finished',len(rows),len(errors))
