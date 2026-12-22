from playwright.sync_api import sync_playwright
import subprocess,os,shutil
import tempfile
tmp=tempfile.TemporaryDirectory()
os.environ['PU_WALY_DATA']=tmp.name
s=subprocess.Popen(['node','backend/local.mjs'],stdout=subprocess.PIPE,text=True)
try:
 base=s.stdout.readline().strip().split('/network')[0]
 s.stdout.readline();key=s.stdout.readline().strip().split()[-1]
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
  p=b.new_page(viewport={'width':320,'height':760},service_workers='block')
  p.set_default_timeout(4000)
  p.goto(base+'/network.html#lost')
  p.click('.desk133 summary')
  for k,v in dict(title='Test keys',body='Blue ring',place='Lahore',date='2026-12-01',contact='private@example.org').items():p.fill('.desk133 [name='+k+']',v)
  p.check('.desk133 [name=consent]');p.click('.desk133 form button')
  p.wait_for_selector('text=Received privately')
  url=base+'/.netlify/functions/community'
  def post(action,auth=True,**kw):return p.request.post(url,data=dict(action=action,**kw),headers={'authorization':'Bearer '+key} if auth else {})
  def rows():return post('list').json()['rows']
  assert not p.request.get(url).json()['rows'] and post('list',False).status==403
  r=rows()[0]
  p.goto(base+'/network.html#moderate');p.fill('.desk133 input',key);p.click('.desk133 form button')
  p.on('dialog',lambda x:x.accept())
  p.click('button:text-is("approve")');p.wait_for_selector('text=lost · approved')
  assert 'private@example' not in p.request.get(url).text()
  p.goto(base+'/network.html#lost');p.click('.matches summary')
  p.fill('.matches textarea','Hidden mark');p.fill('.matches input[type=email]','claim@example.org');p.check('.matches [type=checkbox]');p.click('.matches button')
  p.wait_for_selector('text=Received privately')
  assert 'Hidden mark' not in p.request.get(url).text()
  assert post('resolve',id=r['id'],rev=2).ok and not p.request.get(url).json()['rows']
  p.goto(base+'/network.html#experience')
  p.fill('#xp9 textarea','A useful lecture');p.click('#board8 a[href="#group"]');p.click('#board8 a[href="#experience"]')
  assert p.input_value('#xp9 textarea')=='A useful lecture'
  p.check('#review-consent13');p.click('#xp9 [type=submit]');p.wait_for_selector('text=Received privately')
  assert not p.request.get(url).json()['rows']
  p.goto(base+'/');p.click('#open-search')
  for q,link in [('lost and found','#lost'),('groups','#group'),('WhatsApp','#group'),('GPA','#gpa'),('student experiences','#experience'),('BSCS fees','guidance.html')]:
   p.fill('#global-query',q)
   assert p.locator('#global-results a[href*="'+link+'"]').count() and 'No matching' not in p.inner_text('#global-results'),q
  print('PASS on-site reports, private claims, approval, resolution, drafts, pending reviews, search')
finally:s.terminate();s.wait()
