import subprocess,os,tempfile,shutil
tmp=tempfile.TemporaryDirectory()
os.environ["PU_WALY_DATA"]=tmp.name
from playwright.sync_api import sync_playwright
def start():
 s=subprocess.Popen(['node','backend/local.mjs'],stdout=subprocess.PIPE,text=True)
 base=s.stdout.readline().strip().split('/network')[0];s.stdout.readline()
 return s,base,s.stdout.readline().strip().split()[-1]
s,base,key=start()
st=subprocess.Popen(['python','serve13.py','--no-browser'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
  p=b.new_page(viewport={'width':320,'height':700})
  p.set_default_timeout(5000)
  p.goto('http://127.0.0.1:8766/network.html#lost');print('static',p.inner_text('.desk133'))
  p.goto(base+'/network.html#lost');p.click('.desk133 summary')
  p.fill('[name=title]','Test keys')
  p.click('#board8 a[href="#group"]');p.click('#board8 a[href="#lost"]');p.wait_for_selector('.desk133 summary')
  assert p.input_value('[name=title]')=='Test keys'
  for k,v in dict(title='Test keys',body='Blue ring',place='Lahore',date='2026-12-01',contact='private@example.org').items():p.fill('.desk133 [name='+k+']',v)
  p.check('.desk133 [name=consent]');p.click('.desk133 form button');p.wait_for_selector('text=Received privately')
  a=b.new_page(viewport={'width':1440,'height':900});a.goto(base+'/network.html#moderate');a.fill('.desk133 input',key);a.click('.desk133 form button')
  a.on('dialog',lambda d:d.accept());a.click('button:text-is("approve")');a.wait_for_selector('text=lost · approved')
  p.bring_to_front();p.click('.refresh134');p.wait_for_selector('.matches summary');p.fill('.desk133 input[type=search]','keys');print('after approval',p.inner_text('.matches'))
  p.reload();p.wait_for_selector('.matches summary');print('after refresh',p.inner_text('.matches'))
  p.click('.matches summary');p.fill('.matches textarea','Private proof');p.fill('.matches input[type=email]','claim@example.org')
  p.fill('.desk133 input[type=search]','key');assert p.input_value('.matches textarea')=='Private proof'
  p.check('.matches [type=checkbox]');p.click('.matches button');p.wait_for_selector('.matches output:text-matches("Received")')
  s.terminate();s.wait();s,base,key=start();p.reload();p.wait_for_selector('.matches');p.wait_for_selector('.matches summary');assert 'Test keys' in p.inner_text('.matches')
  url=base+'/.netlify/functions/community'
  queue=p.request.post(url,headers={'Authorization':'Bearer '+key},data={'action':'list'}).json()['rows']
  assert len(queue)==2 and any(r['body']=='Private proof' for r in queue)
  assert 'Private proof' not in p.request.get(url).text()
  print('PASS drafts, live refresh, restart, private claim persistence')
finally:s.terminate();st.terminate()
