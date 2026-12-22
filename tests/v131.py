"""V13.1 screenshots regression, private review attachments and contact link."""
import base64, functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, urllib.request, urllib.error
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR5sAAAAASUVORK5CYII=')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT/'dist')))
threading.Thread(target=s.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{s.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for scheme in ['light','dark']:
  for width in [320,390,820,1440]:
   p=b.new_page(viewport={'width':width,'height':850},color_scheme=scheme,reduced_motion='reduce',service_workers='block')
   p.set_default_timeout(6000)
   errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('https://**/*',lambda r:r.abort())
   def contrast(selector):
    e=p.locator(selector).first
    assert e.is_visible(),(scheme,width,selector)
    ratio=e.evaluate("""el=>{const rgb=s=>s.match(/[\\d.]+/g).map(Number),L=c=>c.slice(0,3).map(x=>{x/=255;return x<=0.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);let fg=rgb(getComputedStyle(el).color),bg;for(let x=el;x;x=x.parentElement){let c=rgb(getComputedStyle(x).backgroundColor);if(c.length===3||c[3]>=.95){bg=c;break}}if(!bg)return 0;return (Math.max(L(fg),L(bg))+.05)/(Math.min(L(fg),L(bg))+.05)}""")
    assert ratio>=4.5,(scheme,width,selector,ratio)
   def go(path):
    p.goto(url+path)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(scheme,width,path)
    wa=p.locator('.whatsapp13')
    assert wa.get_attribute('href')=='https://wa.me/923452147567'
    if width<=820:
     assert not wa.is_visible() and p.locator('.bottom-nav a[href="network.html"]').is_visible()
     assert p.locator('.footer a[href^="https://wa.me"]').count()
    else:
     a=wa.bounding_box();n=p.locator('.page-content main').bounding_box()
     assert a['x']>=n['x']+n['width']-1,(a,n)
   go('admission-guide.html')
   for sel in ['.steps9 li h2','.steps9 li p','.steps9 li a']:contrast(sel)
   go('planner.html#eligibility')
   for sel in ['#tabs4 a[aria-current]','#tabs4 a:not([aria-current])','.tools4 button','.tiles4 a.ref4']:contrast(sel)
   p.locator('.tools4 button[data-pick=saved]').first.click()
   contrast('.tools4 button[data-pick=saved]')
   p.locator('.tools4 button[data-pick=compare]').first.click()
   contrast('.tools4 button[data-pick=compare]')
   go('planner.html#merit')
   contrast('.scroll4 th');contrast('.scroll4 td')
   go('calculator.html')
   assert p.locator('.section.light').evaluate("e=>parseFloat(getComputedStyle(e).paddingLeft)>=15")
   contrast('.section.light h2');contrast('#formula');contrast('#formula a');contrast('.calc-layout .result-card p:last-of-type')
   go('student.html#papers')
   contrast('.note5 a');contrast('.line5 a');contrast('.line5 .lite5')
   assert p.locator('.note-links13').count()==1
   assert p.locator('.line5 a.ref4').first.evaluate("e=>getComputedStyle(e).borderTopWidth==='0px'")
   go('student.html#map');contrast('.camp5 button[aria-pressed=true]');contrast('.camp5 button[aria-pressed=false]')
   go('network.html#experience')
   assert p.locator('#xp9 textarea').is_visible() and p.locator('#xp9 textarea').count()==1
   assert p.locator('#xp9').evaluate("e=>!e.closest('details')")
   assert p.locator('#xp9 [type=submit]').is_disabled()
   p.locator('#review-body13').fill('Helpful anonymous review')
   assert '24 / 650' in p.inner_text('#review-count13')
   p.locator('#review-file13').set_input_files({'name':'example.png','mimeType':'image/png','buffer':PNG})
   assert 'example.png' in p.inner_text('#review-filename13')
   assert p.locator('#review-remove13').is_visible()
   p.click('#review-remove13')
   assert not p.locator('#review-remove13').is_visible()
   p.locator('#review-file13').set_input_files({'name':'too-big.png','mimeType':'image/png','buffer':b'x'*2000001})
   assert 'no larger than 2 MB' in p.inner_text('#xp9 [role=status]')
   assert not p.locator('#review-file13').evaluate('e=>e.files.length')
   assert not errors,errors
   p.close()
   print('PASS screenshot routes, readable text/buttons, citation links, contact placement, review and file picker',scheme,width,flush=True)
 b.close()
s.shutdown()
with tempfile.TemporaryDirectory(prefix='PU Waly V131 review tests ') as td:
 temp=Path(td);site=temp/'site';private=temp/'private'
 shutil.copytree(ROOT,site,ignore=shutil.ignore_patterns('dist','__pycache__','*.pyc'))
 env={**os.environ,'PUWALY_PRIVATE':str(private)}
 srv=subprocess.Popen([sys.executable,'-X','utf8','serve.py','--no-browser'],cwd=site,env=env,stdout=subprocess.PIPE,text=True)
 try:
  for line in srv.stdout:
   if line.startswith('http://'):base=line.strip();break
  else:raise AssertionError('Local intake server did not start')
  def post(data,expected):
   req=urllib.request.Request(base+'/private-experience',data=json.dumps(data).encode(),headers={'Content-Type':'application/json','Origin':base},method='POST')
   try:
    with urllib.request.urlopen(req,timeout=8) as r:status=r.status
   except urllib.error.HTTPError as e:status=e.code
   assert status==expected,(status,expected)
  def data(review,raw=PNG,mime='image/png',consent=True):
   return {'program':'Fixture programme','review':review,'consent':consent,'attachment':{'type':mime,'data':base64.b64encode(raw).decode()}}
  post(data('Fixture consent missing',consent=False),400)
  post(data('Fixture invalid signature',raw=b'not an image'),400)
  post(data('Fixture too large',raw=PNG+b'x'*(2000001-len(PNG))),400)
  post(data('Fixture unsupported file',mime='text/html'),400)
  post(data('Fixture valid attachment'),201)
  post(data('Fixture valid attachment'),400)
  post(data('Fixture exact size boundary',raw=PNG+b'x'*(2000000-len(PNG))),201)
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
   p=b.new_page(service_workers='block');p.goto(base+'/network.html#experience')
   p.wait_for_selector('#xp9 [type=submit]:enabled')
   p.fill('#review-body13','Fixture browser review')
   p.locator('#review-file13').set_input_files({'name':'fixture.png','mimeType':'image/png','buffer':PNG})
   p.check('#review-consent13');p.click('#xp9 [type=submit]');p.wait_for_selector('text=Saved privately on this computer')
   assert not p.locator('#review-body13').input_value()
   b.close()
  files=list(private.glob('*.json'));assert len(files)==3
  for f in files:
   r=json.loads(f.read_text(encoding='utf8'));assert r['stage']=='pending'
   a=r['attachment'];assert a['bytes']<=2000000 and (private/'attachments'/a['file']).stat().st_size==a['bytes']
   assert 'attachment' not in r['card']
   assert not (site/'dist'/'attachments').exists()
   req=urllib.request.Request(base+'/attachments/'+a['file'])
   try:urllib.request.urlopen(req,timeout=5);raise AssertionError('Private attachment served')
   except urllib.error.HTTPError as e:assert e.code==404
  original=json.loads((site/'published.json').read_text(encoding='utf8'))
  f=files[0];r=json.loads(f.read_text(encoding='utf8'));i=r['card']['id'];r['reviewNotes']='Fixture only, manually checked no private details.';f.write_text(json.dumps(r),encoding='utf8')
  for action in ('verify','approve','publish'):
   subprocess.run([sys.executable,'editor.py',action,i],cwd=site,env=env,check=True)
  latest=json.loads((site/'published.json').read_text(encoding='utf8'))
  item=next(x for x in latest if x['id']==i);assert 'review' in item and 'attachment' not in item and 'consent' not in item
  assert len(latest)==len(original)+1
  subprocess.run([sys.executable,'build.py'],cwd=site,env=env,check=True)
  assert not (site/'dist'/'attachments').exists()
  assert not any((i+'.bin').encode() in f.read_bytes() for f in (site/'dist').rglob('*') if f.is_file())
  print('PASS private local review, consent, duplicate, type/signature checks, exact limit, size rejection, moderation, public attachment isolation')
 finally:
  srv.terminate();srv.wait(timeout=10)
