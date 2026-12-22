"""Regression checks for the V13 home, program explorer and resource library."""
from datetime import datetime, timezone
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os, shutil, threading, subprocess, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,'preview13.py'],cwd=root,check=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
  errors=[];bad=[]
  def new(w,h,scheme='light'):
   p=b.new_page(viewport={'width':w,'height':h},color_scheme=scheme,reduced_motion='reduce',service_workers='block')
   p.set_default_timeout(5000);p.route('https://**/*',lambda r:r.abort())
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('response',lambda r:bad.append(r.url+' '+str(r.status)) if r.url.startswith(base) and r.status>=400 else None)
   p.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
   return p
  for w,h in [(320,780),(390,844),(820,900),(1024,900),(1440,1000)]:
   p=new(w,h)
   for path in ['','explore13.html?q=BSCS','library13.html?category=papers12']:
    p.goto(base+path)
    assert p.evaluate('document.documentElement.scrollWidth')<=w,(w,path)
    assert p.locator('h1').count()==1
    if not path:assert p.locator('.hero-photo img').evaluate('x=>x.complete && x.naturalWidth>0')
   p.goto(base)
   if w<=820:
    assert p.locator('#sidebar').evaluate('x=>x.inert')
    p.click('#open-menu')
    assert p.locator('#sidebar').evaluate('x=>x.classList.contains("open") && !x.inert')
    assert p.locator('#close-menu').evaluate('x=>x===document.activeElement')
    p.keyboard.press('Escape');assert p.locator('#open-menu').evaluate('x=>x===document.activeElement')
    p.click('#bottom-menu');p.click('#sidebar a[href="library13.html"]');assert p.url.endswith('library13.html')
    assert p.locator('#sidebar').evaluate('x=>x.inert')
   else:assert not p.locator('#sidebar').evaluate('x=>x.inert')
   print('PASS viewport',w)
   p.close()
  p=new(1440,1000)
  p.goto(base);p.fill('#hero-query','BSCS');p.locator('#hero-form button').click()
  assert 'explore13.html?q=BSCS' in p.url
  assert 'BS Computer Science' in p.locator('.result-card h3').first.inner_text()
  p.select_option('#campus-filter','Allama-Iqbal Campus')
  p.select_option('#shift-filter','Self-Supporting')
  assert p.locator('.result-card').count()>0
  assert all('Allama-Iqbal' in t and 'Self-Supporting' in t for t in p.locator('.result-card').all_inner_texts())
  assert 'campus=Old+Campus' in p.locator('.result-card h3 a').first.get_attribute('href')
  p.fill('#program-query','nonesuchzz');assert p.locator('.no-results').is_visible()
  assert 'nonesuchzz' in p.url
  p.click('#reset-programs');assert p.locator('#program-count').inner_text()=='605 matching programs'
  assert p.locator('.result-card').count()==12
  p.click('#program-pagination button:last-child');assert 'Page 2 of' in p.locator('#program-pagination').inner_text()
  p.goto(base);p.click('[data-journey=student]');assert p.locator('#student-cards').is_visible() and not p.locator('#applicant-cards').is_visible()
  p.locator('#student-cards a').first.click();assert p.locator('#resource-count').inner_text()=='17 matching resources'
  p.fill('#resource-query','BSCS');assert p.locator('#resource-count').inner_text()=='1 matching resource'
  assert p.locator('.result-card .card-foot a').get_attribute('href').startswith('https://pu.edu.pk/')
  p.fill('#resource-query','');p.click('[data-category=work12]')
  assert 'part-time demonstrators' in p.locator('#resource-grid').inner_text()
  p.clock.set_fixed_time(datetime(2027,2,15,9,tzinfo=timezone.utc));p.reload()
  assert 'part-time demonstrators' not in p.locator('#resource-grid').inner_text()
  assert 'Visiting faculty' not in p.locator('#resource-grid').inner_text()
  p.click('#open-search');p.fill('#global-query','BSCS')
  assert p.locator('#global-results a').count()>0
  p.fill('#global-query','میرٹ');assert 'Merit calculator' in p.locator('#global-results').inner_text()
  p.fill('#global-query','qzzqzz');assert 'No matching content' in p.locator('#global-results').inner_text()
  p.keyboard.press('Escape');assert not p.locator('#search-dialog').is_visible()
  p.click('#theme-toggle');assert p.locator('html').get_attribute('data-theme')=='dark'
  p.goto(base+'explore13.html');assert p.locator('html').get_attribute('data-theme')=='dark'
  p.click('#theme-toggle');assert p.locator('html').get_attribute('data-theme')=='light'
  p.click('#theme-toggle');assert p.locator('html').get_attribute('data-theme') is None
  p.goto(base);p.keyboard.press('Control+k');assert p.locator('#search-dialog').is_visible()
  p.keyboard.press('Escape');p.keyboard.press('Tab')
  p.close()
  p=new(390,844,'dark');p.goto(base);assert p.locator('html').evaluate("x=>getComputedStyle(x).colorScheme")=='dark'
  p.click('#theme-toggle');assert p.locator('html').get_attribute('data-theme')=='light'
  # Existing program detail and merit UI remain reachable.
  p.goto(base+'explore13.html?q=BSCS');p.locator('.result-card h3 a').first.click();assert '/programs/' in p.url
  p.goto(base+'calculator.html');assert p.locator('main').is_visible()
  p.goto(base+'index.html#updates');p.wait_for_url('**/updates.html')
  p.close()
  # Ordinary browser settings must not install the V12 service worker in the preview.
  p=b.new_page(viewport={'width':1000,'height':900},service_workers='allow')
  p.route('https://**/*',lambda r:r.abort());p.goto(base+'calculator.html')
  p.wait_for_function("typeof PU_APP !== 'undefined'")
  p.wait_for_function("navigator.serviceWorker.controller!==null",timeout=20000)
  assert p.evaluate("navigator.serviceWorker.getRegistrations().then(x=>x.length)") >= 1
  p.close()
  assert not errors,errors
  assert not bad,bad
  b.close()
 print('PASS search, program scopes, pagination, student routes, resource expiry, dark mode, drawer and old tools; no exceptions or failed local responses')
finally:server.shutdown()
