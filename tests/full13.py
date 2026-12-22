"""V13 full-release smoke checks and feature actions across all public modules."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
import os, shutil, threading, json

root=Path(__file__).resolve().parents[1]/'dist'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
  p=browser.new_page(viewport={'width':1440,'height':950},service_workers='block',reduced_motion='reduce')
  p.route('https://**/*',lambda r:r.abort());p.set_default_timeout(6000)
  p.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
  errors=[];fail=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:fail.append(r.url+':'+str(r.status)) if r.url.startswith(base) and r.status>=400 and not r.url.endswith('/local-only') else None)
  def go(name):
   p.goto(base+name)
   assert p.locator('main').count()==p.locator('#sidebar').count()==p.locator('.footer').count()==1,name
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
   assert not errors,(name,errors)
  # All 24 top-level routes and representative catalogue pages across real viewport sizes.
  pages=sorted(x.name for x in root.glob('*.html'))
  for w in [320,390,820,1024,1440]:
   p.set_viewport_size({'width':w,'height':850})
   for name in pages+['programs/900097.html','programs/900196.html','programs/900381.html']:
    go(name)
    assert p.locator('.main-nav a').count()==13
    assert p.locator('h1').count()>=1,name
   print('PASS all top-level pages + 3 program details at',w)
  # Actual student calculations. 3 credits at 85 (4.0) and 3 at 75 (3.3) = 3.65.
  go('student.html#gpa')
  for course,marks in [('Test Course A',85),('Test Course B',75)]:
   p.fill('#name5',course);p.fill('#credits5','3');p.fill('#marks5',str(marks));p.click('#edit5 button[type=submit]')
  assert '3.65' in p.inner_text('#metrics5')
  p.fill('#g0','6');p.fill('#g1','3.35');assert '3.50' in p.inner_text('#metrics5')
  p.fill('#better5','95');assert 'Revised term GPA' in p.inner_text('#scenario5')
  p.locator('[data-edit]').first.click();p.fill('#marks5','80');p.click('#edit5 button[type=submit]')
  assert '3.50' in p.inner_text('#metrics5')
  p.once('dialog',lambda d:d.accept());p.locator('[data-remove]').last.click();assert 'Test Course B' not in p.inner_text('#workspace5')
  # Libraries: filters, zero results, bookmarks, date map and source handoff.
  for page in ['papers','courses','study','sheets','results']:
   go('student.html#'+page);assert p.locator('#matches5 .line5').count()>0,page
   p.fill('#search5','zznonexistentzz');assert 'No matches' in p.inner_text('#count5')
   p.click('#clear5');assert p.locator('#matches5 .line5').count()>0
  go('student.html#papers');p.locator('#matches5 [data-star]').first.click();assert 'Saved' in p.locator('#matches5 [data-star]').first.inner_text()
  go('student.html#study');p.select_option('#filter5','Bookmarked');assert p.locator('#matches5 .line5').count()>0
  go('student.html#calendar');p.select_option('#programme5','Associate Degree 2-year');assert '1, 3' in p.inner_text('#terms5')
  with p.expect_download() as dl:p.click('#ical5')
  assert dl.value.suggested_filename.endswith('.ics')
  go('student.html#bus');p.fill('#bus5','Shahdara');assert 'Shahdara' in p.inner_text('#routes5')
  p.select_option('#direction5','Return');assert 'Return' in p.inner_text('#routes5') and 'To PU' not in p.inner_text('#routes5')
  go('student.html#map');p.fill('#loc5','Library');assert 'Main Library' in p.inner_text('#pin5');assert p.locator('#place5 button').count()==1
  go('student.html#hostels');p.select_option('#home5','Lahore');p.select_option('#mode5','Regular morning');assert 'excludes Lahore residents' in p.inner_text('#housing5')
  go('student.html#services');p.fill('#find5','migration');assert 'Migration or NOC' in p.inner_text('#help5');assert p.locator('#help5 a[href*="noc-form"]').count()
  print('PASS GPA/CGPA, edit/remove, papers, course outlines, official result/date sheet links, bookmarks, calendar export, bus, map, hostels, services')
  # Existing planner saves and comparison actions.
  go('planner.html#saved');p.fill('#find4','BS Computer Science')
  p.locator('#found4 [data-pick=saved]').first.click();assert 'Saved' in p.locator('#found4 [data-pick=saved]').first.inner_text() or p.locator('#found4 [data-pick=saved]').first.get_attribute('aria-pressed')=='true'
  go('planner.html#compare');p.fill('#find4','BS Computer Science');p.locator('#found4 [data-pick=compare]').first.click();p.fill('#find4','BS Computer Science');p.locator('#found4 [data-pick=compare]').nth(1).click()
  assert p.locator('table').count()>0 or 'Compare' in p.inner_text('#area4')
  go('opportunities.html');p.fill('#opportunitySearch','zznonexistentzz');assert p.locator('#opportunityNoResults').is_visible()
  p.click('#clearOpportunityFilters');assert p.locator('#opportunityGrid article').count()>0
  go('resources.html');p.fill('#resourceSearch','zznonexistentzz');assert p.locator('#resourceGrid .resource-card:visible').count()==0
  go('contacts.html');p.fill('#contactSearch','computer science');assert p.locator('#contactDirectory article').count()>0
  print('PASS saved program/compare, opportunities, resource search, contact search')
  # Shared theme and active module controls, across real screens and navigation.
  go('student.html#gpa')
  assert p.locator('#rail5 a[aria-current]').evaluate("x=>getComputedStyle(x).color")=='rgb(255, 255, 255)'
  p.click('#theme-toggle')
  assert p.locator('html').get_attribute('data-theme')=='dark'
  for page in ['student.html#gpa','me.html#ask','calculator.html','planner.html#fees','programs/900097.html','network.html#event','library13.html','index.html']:
   go(page);assert p.locator('html').get_attribute('data-theme')=='dark'
   assert p.locator('#sidebar').count()==1
  go('me.html#ask');assert p.locator('#tabs6 [aria-current]').evaluate("x=>getComputedStyle(x).color")=='rgb(255, 255, 255)'
  p.set_viewport_size({'width':390,'height':844});go('index.html')
  p.click('#bottom-menu');assert p.locator('#sidebar').evaluate('x=>!x.inert')
  p.locator('#sidebar a[href="calculator.html"]').click();assert p.url.endswith('calculator.html')
  p.click('#open-search');p.fill('#global-query','BSCS Old Campus self supporting fees')
  p.locator('#global-results a[href^="guidance.html"]').first.click()
  assert 'BSCS Old Campus self supporting fees' in p.input_value('#search7')
  assert not errors,errors
  assert not fail,fail
  print('PASS shared shell and theme persistence, mobile navigation, scoped global search; no exceptions or failed local responses')
  browser.close()
finally:server.shutdown()
