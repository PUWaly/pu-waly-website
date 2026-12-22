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
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    for w in [320,390,1024,1366]:
        p.set_viewport_size(dict(width=w,height=750))
        for path,heading in [('admission-guide','Admission Guide'),('campus','Campus life'),('updates','Updates'),('about','About PU Waly'),('calculator','Check My Merit')]:
            p.goto(base+path+'.html')
            assert heading in p.inner_text('h1'),p.inner_text('h1')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,path)
        p.click('main a[href="#compare9"]')
        assert p.url.endswith('#compare9')
        p.select_option('#list11',index=2);p.check('#confirm9');p.fill('#same9','90');p.click('#run11')
        assert '1.19 percentage points above' in p.inner_text('#gap9')
        p.select_option('#fast11',index=3)
        for k,x,y in [('mat',950,1100),('int',980,1100),('test',85,100)]:
            p.fill('#'+k+'Obt',str(x));p.fill('#'+k+'Tot',str(y))
        p.click('#calcBtn');assert p.inner_text('#resultValue')==f'{75*(980+950/4)/1375+21.25:.2f}%'
        p.select_option('#mshift',label='Self-supporting')
        assert 'No verified formula' in p.inner_text('#why11') and not p.is_visible('#calcBtn')
        assert p.locator('#code11 option').count()==p.evaluate('PU_WALY_PROGRAMS.length+1')
        p.select_option('#code11',index=1)
        for el,v in zip(p.locator('#components11 input[type=number]').all(),[80,100,60,95,100,40]):el.fill(str(v))
        p.click('#math11 [type=submit]');assert '86.00%' in p.inner_text('#out11')
        p.locator('#components11 input').last.fill('30');p.click('#math11 [type=submit]');assert '100%' in p.inner_text('#out11')
        print('PASS navigation, programme, custom and comparison',w,flush=True)
    p.goto(base+'me.html#ask');p.fill('#query6','BSCS ki fee?');p.press('#query6','Enter')
    for x in ['Old Campus','Morning','2026–27']:p.click('#replies6 [data-ask="'+x+'"]')
    assert '55,000' in p.locator('#replies6 .talk6').first.inner_text()
    assert not errors,errors
    print('PASS follow-up guide and no page exceptions')
finally:server.shutdown()
