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
    p.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    def go(path):
        p.goto(base+path);p.locator('main').wait_for()
        assert not errors,(path,errors)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
    # Confirmed V9.3 defects: scope preserved and explicit incompatible query warning.
    go('programs.html');p.fill('#programSearch','BSCS New Campus morning 2026-27')
    link=p.locator('#programGrid .card-link').first
    assert 'campus=New+Campus' in link.get_attribute('href') and 'session=2026%E2%80%9327' in link.get_attribute('href')
    link.click();assert 'campus=New+Campus' in p.locator('.source8 a[href^="calculator.html?"]').first.get_attribute('href')
    p.locator('.source8 a[href^="calculator.html?"]').first.click()
    assert p.input_value('#mcampus')=='New Campus' and p.input_value('#msession')=='2026–27'
    go('programs/900097.html?campus=Jhelum&shift=Self-supporting&session=2025')
    assert p.is_visible('.scope-warning10') and 'scopeWarning=1' in p.locator('.source8 a[href^="calculator.html?"]').first.get_attribute('href')
    go('me.html#ask');p.fill('#query6','BSCS Old Campus morning 2026-27 merit calculator');p.press('#query6','Enter')
    assert 'campus=Old+Campus' in p.locator('#replies6 a[href^="calculator.html?"]').first.get_attribute('href')
    p.clock.set_fixed_time(datetime(2026,12,28,9,tzinfo=timezone.utc))
    for pg in ['index.html#updates','network.html#notice','me.html#alerts']:
        go(pg)
        if pg=='index.html#updates':p.select_option('#noticeSession93',label='2026–27')
        card=p.get_by_text('Winter recess starts',exact=False).first.locator('..')
        assert 'Ongoing / today' in card.inner_text(),(pg,card.inner_text())
    print('PASS programme/assistant scope, conflicting scope warning, one status across three views')
    # Shared design, keyboard, locale, no-filter dark palette and phone/tablet/desktop overflow checks.
    expected=['Home','Find a program','Admission guide','Merit calculator','Admission planner','Resource library','Student tools','Campus life','Opportunities','Updates','Student community','Saved guidance','Guidance centre']
    for w,h in [(320,680),(390,844),(768,910),(1366,900)]:
        p.set_viewport_size({'width':w,'height':h})
        for pg in ['index.html','calculator.html','programs/900097.html','contacts.html','hubs.html#share','network.html#event']:
            go(pg);assert p.locator('.main-nav a').all_text_contents()==expected
            assert p.locator('.main-nav a[aria-current=page]').count()==1
            assert p.locator('.footer').count()==1
    go('index.html');p.keyboard.press('Tab');assert p.evaluate('document.activeElement.classList.contains("skip")')
    p.keyboard.press('Enter');assert p.evaluate('document.activeElement.tagName==="MAIN"')
    p.locator('#theme-toggle').click()
    assert p.evaluate('getComputedStyle(document.documentElement).filter==="none"')
    assert p.locator('html').get_attribute('data-theme')=='dark'
    assert p.eval_on_selector('body','x=>getComputedStyle(x).backgroundColor')=='rgb(12, 21, 40)'
    go('guidance.html')
    p.locator('#lang6').click();p.wait_for_function("document.documentElement.lang==='ur' && document.querySelector('#community7')?.dir==='rtl'")
    assert p.locator('html').get_attribute('lang')=='ur' and p.locator('#community7').get_attribute('dir')=='rtl'
    p.locator('#lang6').click();p.wait_for_function("document.documentElement.lang==='en'");p.locator('#theme-toggle').click()
    print('PASS consistent navigation/footer, keyboard skip, RTL metadata and dedicated dark palette')
    # Progressive lists, old resources still reachable.
    p.set_viewport_size({'width':390,'height':844});go('contacts.html')
    assert p.locator('#contactDirectory article').count()==12
    p.get_by_role('button',name='Show 12 more contacts').click();assert p.locator('#contactDirectory article').count()==24
    p.fill('#contactSearch','computer science');assert 0<p.locator('#contactDirectory article').count()<=12
    go('resources.html');assert p.locator('.more-programs').is_visible()
    go('hubs.html#sources');assert p.locator('#sources10 article').count()==12
    p.select_option('#sourceKind10','Fees');assert p.locator('#sources10 article').count()==1
    p.fill('#sourceQuery10','nonexistent');assert 'No matching' in p.inner_text('#sources10')
    p.select_option('#hubTopic10','scholarships');assert p.is_visible('#scholarships') and not p.is_visible('#sources')
    p.select_option('#scholarStatus10','current');assert 'No matching verified scholarship deadline' in p.inner_text('#scholarships10')
    p.select_option('#scholarStatus10','archive');assert '2024-10-15' in p.inner_text('#scholarships10')
    go('hubs.html#events');assert 'No reviewed' in p.inner_text('#events10')
    go('hubs.html#experiences');assert '0 approved experiences' in p.inner_text('#experienceCount10')
    go('hubs.html#corrections');assert p.locator('#corrections10 article').count()==2
    go('hubs.html#share');p.select_option('#shareSource10','3')
    assert p.locator('#saveCard10').get_attribute('href').startswith('data:image/png;base64,')
    assert 'pu.edu.pk' in p.locator('#waShare10').get_attribute('href')
    with p.expect_download() as info:p.click('#saveCard10')
    assert info.value.suggested_filename=='PU-Waly-guidance.png'
    go('index.html#community');assert not p.locator('#contact7').count() and 'Check a correction' in p.inner_text('main')
    go('hubs.html#privacy');p.evaluate("localStorage.setItem('puwaly.checklist.93|test','[]');localStorage.setItem('recent8','[]');sessionStorage.setItem('pu.ask.once','fixture')")
    p.once('dialog',lambda d:d.accept());p.click('#clear10');p.wait_for_function("localStorage.getItem('recent8')===null")
    assert p.evaluate("localStorage.getItem('puwaly.checklist.93|test')===null && localStorage.getItem('recent8')===null && sessionStorage.getItem('pu.ask.once')===null")
    print('PASS progressive lists, source/level/deadline filters, empty boards, correction history, share download and local reset')
    nojs=b.new_page(java_script_enabled=False,viewport={'width':390,'height':844})
    nojs.goto(base+'index.html');assert 'Independent' in nojs.locator('footer').inner_text() or 'independent' in nojs.locator('footer').inner_text()
    assert 'Enable JavaScript' in nojs.locator('main').inner_text()
    assert nojs.locator('main a[href="https://pu.edu.pk/home/admission_notices"]').first.is_visible()
    nojs.close()
    assert not (root/'dist/desk.html').exists() and not (root/'dist/launch-content.json').exists()
    assert (root/'dist/_headers').is_file()
    print('PASS static fallback, public allowlist, headers file')
    # Separate temporary server and real service-worker controlled reload.
    with tempfile.TemporaryDirectory() as td:
        d=Path(td)/'dist';shutil.copytree(root/'dist',d);sv,url=serve(d)
        try:
            c=b.new_page();c.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
            c.route('https://**/*',lambda r:r.abort());c.goto(url+'index.html')
            c.wait_for_function('navigator.serviceWorker.controller!==null',timeout=20000)
            assert 'General graduate interview' in c.inner_text('#priority9')
            f=d/'notices.js';f.write_text(f.read_text(encoding='utf-8').replace('General graduate interview window','Disposable test correction'),encoding='utf-8')
            c.reload();assert 'Disposable test correction' in c.inner_text('#priority9')
            c.context.set_offline(True);c.reload()
            c.wait_for_selector('#offline10',timeout=6500)
            assert 'Disposable test correction' in c.inner_text('#priority9') and c.is_visible('#offline10')
            c.close()
        finally:sv.shutdown()
    print('PASS network-first corrected notice and labelled offline fallback')
    b.close()
finally:server.shutdown()
