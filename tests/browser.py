"""Run after python build.py. Requires Playwright and Chromium for developer tests only."""
import os,shutil,sys,subprocess,tempfile,json
from pathlib import Path
from datetime import datetime, timezone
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
  p=b.new_page(viewport=dict(width=360,height=780),reduced_motion='reduce')
  p.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
  p.set_default_timeout(4800);p.route('https://**/*',lambda r:r.abort())
  errors=[];p.on('pageerror',lambda x:errors.append(str(x)))
  def go(path):
   p.goto(base+path);p.wait_for_timeout(160)
   assert not errors,(path,errors)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
  go('guidance.html')
  assert p.locator('#priority9').count()<=1 and p.locator('#sidebar a[href="me.html#ask"]').count()
  assert p.locator('.routes9 a').count()==3
  for loc in p.locator('.routes9 a').all():
   assert loc.bounding_box()['height']>=44
  p.focus('#open-menu');p.keyboard.press('Enter');assert p.locator('#sidebar').evaluate('x=>!x.inert && x.classList.contains("open")')
  p.keyboard.press('Escape');assert p.locator('#sidebar').evaluate('x=>x.inert')
  p.focus('#search7');p.keyboard.press('Tab')
  assert p.evaluate("document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle!='none'")
  if os.getenv('SNAPS'):p.screenshot(path='/tmp/view9.png')
  for s in ['BSCS Lahore','BSCS morning','BSCS Jhelum','BSCS self supporting']:
   p.fill('#search7',s);v=p.locator('#result7 .tiles7 strong').first.inner_text();assert v.startswith('BS Computer Science'),(s,v)
  for s in ['ہاسٹل','merit list kab lage gi','داخلہ کب ہوگا','BSCS merit 2025']:
   p.fill('#search7',s);assert p.locator('#result7 .tiles7 a').count(),s
  p.fill('#search7','obscurexyz');assert '0 matches' in p.inner_text('#result7')
  go('index.html#journey');assert p.locator('.steps9 li').count()==6
  go('index.html#admissions');p.fill('#interest8','BSCS');p.select_option('#campus8',label='Jhelum Campus');p.fill('#budget8','200000')
  assert 'Fee not verified (2)' in p.inner_text('#find8')
  print('PASS mobile, keyboard, search, journey, budget')
  for text,expect,mode in [('self supporting','132,500',2),('morning','55,000',1)]:
   go('me.html#ask')
   p.fill('#query6','BSCS Old Campus '+text+' fees 2026-27');p.press('#query6','Enter')
   assert expect in p.inner_text('#replies6'),p.inner_text('#replies6')
   p.locator('#replies6 a').last.click();p.wait_for_selector('#mode4')
   assert p.eval_on_selector('#mode4','x=>x.selectedIndex')==mode and expect in p.inner_text('#amount4')
   assert '2026–27' in p.inner_text('#area4') and p.locator('#area4 a[href*="Dues-Fee"]').count()
  go('me.html#ask')
  for query,msg in [('BSCS self supporting fees','Which degree'),('unknownxyz','can’t verify'),('BSCS Jhelum fees 2026','can’t verify')]:
   p.fill('#query6',query);p.press('#query6','Enter');assert msg in p.locator('#replies6 .talk6').first.inner_text()
  print('PASS both fee routes, sources, no-answer')
  go('calculator.html')
  for prefix,session in [('m','2026–27'),('h','2023')]:
   for k,v in zip(['program','level','campus','shift','category','session'],['BS Computer Science','First semester','New Campus','Morning','Open merit',session]):
    p.select_option('#'+prefix+k,label=v)
  for k in ['mat','int','test']:
   p.fill('#'+k+'Obt','80');p.fill('#'+k+'Tot','100')
  p.click('#calcBtn');assert '80.00%' in p.inner_text('#resultValue')
  p.select_option('#mshift',label='Self-supporting');assert p.is_disabled('#calcBtn') and '80.00' not in p.inner_text('#resultValue')
  p.select_option('#hround',label='List 1');assert p.is_disabled('#same9');p.check('#confirm9');p.fill('#same9','90');assert '2.37 percentage points below' in p.inner_text('#gap9')
  for field in ['round','program','campus','category','shift','level','session']:
   sel='#h'+field;prior=p.input_value(sel);p.select_option(sel,index=0);assert 'Choose ' in p.inner_text('#gap9') and p.is_disabled('#same9');p.select_option(sel,value=prior)
  print('PASS scoped merit, reset, cutoff gap, missing dimensions')
  go('me.html#alerts');p.select_option('#subject8',index=next(i for i,x in enumerate(p.locator('#subject8 option').all_text_contents()) if x.startswith('Geography')))
  p.wait_for_timeout(400)
  for path in ['index.html#updates','network.html#notice']:
   go(path);assert 'Geography · MS' in p.inner_text('body') and 'General graduate' in p.inner_text('body'),p.inner_text('body')[:700]
  assert p.evaluate("['cancelled','changed','expired'].every(status=>!V9.live({status}))&&!V9.live({status:'published',expires:'2000-01-01T00:00:00+05:00'})")
  go('network.html#experience');p.wait_for_selector('#xp9 button[type=submit]:enabled')
  for f in p.locator('#xp9 textarea').all():f.fill('PRIVATE_TEST_ONLY')
  p.check('#review-consent13');p.click('#xp9 button[type=submit]');p.wait_for_selector('text=Saved privately')
  assert len(list(Path(tmp).glob('*.json')))==1
  assert all(b'PRIVATE_TEST_ONLY' not in f.read_bytes() for f in Path('dist').rglob('*') if f.is_file())
  assert not p.request.get(base+'published.json').ok
  print('PASS schedule scope, expiry, private intake isolation')
  for w in [320,390,768,1440]:
   p.set_viewport_size(dict(width=w,height=840))
   for path in ['index.html','index.html#campus','index.html#admissions','calculator.html','planner.html#fees','network.html#event','me.html#ask','programs/900097.html']:
    go(path)
    if os.getenv('SNAPS') and path=='index.html' and w==1440:p.screenshot(path='/tmp/wide9.png')
  for page in ['entry-test.html','resources.html','programs.html','opportunities.html','admissions.html','contacts.html','student.html#gpa','planner.html#eligibility','planner.html#compare','planner.html#merit','planner.html#calendar','planner.html#documents','index.html#community','index.html#library','index.html#careers','index.html#tools']:go(page)
  p.context.set_offline(True);go('programs/900196.html');assert 'Computer Science' in p.inner_text('body')
  print('PASS layouts, legacy tools, offline programme')
  private=b.new_page(service_workers='block')
  private.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
  private.route('https://**/*',lambda r:r.abort())
  def fixture(route):
   # Browser-only event. Never written to the project or real public data.
   data=dict(kind='event',status='published',title='Fixture society meetup',organizer='Fixture club',venue='Example hall',at='2098-12-21T15:00:00+05:00',expires='2098-12-21T17:00:00+05:00',source='https://example.org/test/123',checked='2026-12-21')
   private_js=Path('dist/approved.js').read_text(encoding='utf-8')+'\nDATA9.posts.push('+json.dumps(data)+');'
   route.fulfill(content_type='application/javascript',body=private_js)
  private.route('**/approved.js',fixture)
  private.goto(base+'network.html#event')
  assert 'Student-organized · Source: organizer' in private.inner_text('body')
  assert '15:00 PKT' in private.inner_text('body')
  private.goto(base+'network.html#notice')
  assert 'Institutional source' in private.inner_text('body') and 'Fixture society' not in private.inner_text('body')
  private.goto(base+'guidance.html')
  def luminance(css):
   import re
   rgb=[int(x)/255 for x in re.findall(r'\d+',css)[:3]]
   return sum((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4)*w for x,w in zip(rgb,[.2126,.7152,.0722]))
  for selector in ['.routes9 a:first-child','.routes9 a:last-child','.nav-item.is-active','#ask9']:
   fg,bg=private.eval_on_selector(selector,'x=>[getComputedStyle(x).color,getComputedStyle(x).backgroundColor]')
   lo,hi=sorted([luminance(fg),luminance(bg)])
   assert (hi+.05)/(lo+.05)>=4.5,selector
  private.goto(base+'planner.html#calendar')
  private.select_option('#dept4',index=next(i for i,x in enumerate(private.locator('#dept4 option').all_text_contents()) if x.startswith('Geography')))
  assert '22 Dec 2026' in private.inner_text('#events4') and 'General interview window' in private.inner_text('#events4')
  print('PASS event provenance, selected contrast pairs and department planner')

 finally:srv.terminate();srv.wait()
