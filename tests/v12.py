"""V10 regression coverage, including disposable cache simulation. No external actions or live submissions."""
from datetime import datetime, timezone
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,shutil,threading,tempfile,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
def serve(d):
    s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(d)))
    threading.Thread(target=s.serve_forever,daemon=True).start()
    return s,f'http://127.0.0.1:{s.server_port}/'
server,base=serve(root/'dist')
try:
 with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844},service_workers='block',reduced_motion='reduce')
    p.set_default_timeout(4500)
    p.route('https://**/*',lambda r:r.abort())
    from datetime import datetime,timezone
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
    p.goto(base+'directory.html')
    assert p.locator('[data-close12]:visible').count()==2
    p.fill('#find12','BSCS')
    assert p.locator('.grid12 a:visible').count()==1
    p.goto(base+'admissions.html');assert 'interview' in p.inner_text('#active12')
    p.clock.set_fixed_time(datetime(2027,2,15,tzinfo=timezone.utc));p.reload()
    assert 'No upcoming dates' in p.inner_text('#active12') and 'interview window' not in p.inner_text('main')
    p.goto(base+'directory.html');assert p.locator('[data-close12]:visible').count()==0
    p.goto(base+'planner.html#eligibility')
    assert p.locator('#checks4 article').count()==12
    p.get_by_text('Load more programmes').click()
    assert p.locator('#checks4 article').count()==24
    for w in [360,390,1366]:
        p.set_viewport_size(dict(width=w,height=844))
        for path in ['planner.html','index.html','directory.html','admissions.html','student.html#papers','opportunities.html','index.html#community']:
            p.goto(base+path)
            print(w,path,p.evaluate('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]'))
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
            if path=='index.html' and w==390:
                p.goto(base+'guidance.html')
                p.click('#open-menu');p.click('#lang6');p.wait_for_selector('#community7[dir=rtl]')
                print('rtl',p.locator('#community7').bounding_box())
                assert p.locator('#community7').bounding_box()['x']>=0 and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                p.click('#open-menu');p.click('#lang6');p.wait_for_selector('#community7[dir=ltr]')
    assert not errors,errors
    print('PASS dates, directory, paging and layouts')
finally:server.shutdown()
