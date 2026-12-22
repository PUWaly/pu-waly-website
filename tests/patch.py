"""Run after python build.py. Requires Playwright and Chromium for developer tests only."""
import os,shutil,sys,subprocess,tempfile,json
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as a:
 srv=subprocess.Popen([sys.executable,'serve.py','--no-browser'],stdout=subprocess.PIPE,text=True,env={**os.environ,'PUWALY_PRIVATE':tmp})
 try:
  while True:
   line=srv.stdout.readline()
   assert line,'Preview exited'
   if line.startswith('http'):break
  base=line.strip()+'/'
  b=a.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
  for width,height in [(320,680),(1366,900)]:
   p=b.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce',service_workers='block')
   p.set_default_timeout(4000)
   errors=[]
   p.on('pageerror',lambda error:errors.append(str(error)))
   def reach(selector):
    loc=p.locator(selector).first
    loc.focus()
    loc.evaluate("x=>x.scrollIntoView({block:'center'})")
    p.wait_for_function("x=>{const r=x.getBoundingClientRect();return x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}",arg=loc.element_handle())
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),p.url
    assert loc.evaluate("""x=>{
     const r=x.getBoundingClientRect(),a=document.querySelector('#ask9').getBoundingClientRect()
     return x===document.activeElement && x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      && (a.width===0||r.right<=a.left||r.bottom<=a.top||r.top>=a.bottom||r.left>=a.right)
    }"""),selector
    p.keyboard.press('Enter')
   p.goto(base+'guidance.html')
   assert 'Selected programs' in p.inner_text('.routes9 a:first-child')
   p.fill('#search7','BSCS morning')
   reach('#result7 a[href="programs/900097.html"]')
   reach('.source8 a[href^="calculator.html?"]')
   assert 'Selected programs' in p.inner_text('#scope9')
   assert not p.is_visible('#matObt') and p.is_visible('#why11')
   for prefix,year in [('m','2026–27'),('h','2025')]:
    for field,label in zip('program level campus shift category session'.split(),['BS Computer Science','First semester','New Campus','Morning','Open merit',year]):
     p.select_option('#'+prefix+field,label=label)
   assert p.evaluate("document.querySelector('#scope9').getBoundingClientRect().bottom<=document.querySelector('#matObt').getBoundingClientRect().top")
   for key in ['mat','int','test']:
    p.fill('#'+key+'Obt','90')
    p.fill('#'+key+'Tot','100')
   reach('#calcBtn')
   assert '90.00%' in p.inner_text('#resultValue')
   p.select_option('#hround',label='List 1')
   assert 'No comparable' in p.inner_text('#gap9') and p.is_disabled('#same9')
   p.select_option('#hround',label='List 4')
   assert '88.81%' in p.inner_text('#gap9') and 'percentage points' not in p.inner_text('#gap9')
   assert p.is_disabled('#same9') and not p.input_value('#same9')
   p.check('#confirm9')
   p.fill('#same9','90')
   assert '1.19 percentage points above' in p.inner_text('#gap9')
   p.select_option('#hshift',label='Self-supporting')
   assert 'No comparable' in p.inner_text('#gap9') and not p.input_value('#same9')
   p.select_option('#hshift',label='Morning')
   assert p.is_disabled('#same9') and not p.is_checked('#confirm9')
   p.select_option('#hsession',label='2026–27')
   assert 'No comparable' in p.inner_text('#gap9')
   dest='https://pu.edu.pk/home/merit_lists'
   p.route('https://**/*',lambda r:r.fulfill(body='External destination intercepted'))
   with p.expect_request(dest):
    reach('.result-card a[href*="merit_lists"]')
   p.wait_for_url(dest,wait_until='load')
   p.goto(base+'me.html#ask')
   for query in ['How do I apply for BSCS after the entry test?','How do I apply?','Test de diya, ab BSCS ke liye apply kaise karun?','How do I apply for BSCS New Campus 2026?']:
    p.fill('#query6',query)
    p.press('#query6','Enter')
    reply=p.locator('#replies6 .talk6').first
    assert 'Admission Guide' in reply.inner_text(),reply.inner_text()
    assert ('Please specify' in reply.inner_text())==('2026' not in query)
    assert reply.locator('a[href="index.html#journey"]').count() and reply.locator('a[href="https://pu.edu.pk/home/admission_notices"]').count()
   for query in ['Can you apply for me?','Check my application status','Can I pay PU Waly?','Can I share my password?','Mere liye apply kar do','Mera status check karo','Aap ko paise de doon?','Password bhej dun?']:
    p.fill('#query6',query)
    p.press('#query6','Enter')
    assert 'free guidance only' in p.locator('#replies6 .talk6').first.inner_text(),query
   assert not errors,errors
   print('PASS admissions, historical isolation, keyboard, overlap, destination',width,height)
   p.close()
 finally:
  srv.terminate()
  srv.wait()

