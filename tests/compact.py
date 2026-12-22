"""Navigation, compact page structure and viewport checks. Requires Playwright."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
baseline = os.environ.get('PUWALY_BASELINE_DIST')
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def run_server(path):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(path)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

servers = [run_server(root/'dist')]
if baseline:
    servers.append(run_server(baseline))
urls = ['http://127.0.0.1:%d/' % s.server_port for s in servers]
try:
    with sync_playwright() as pw:
        opts = dict(executable_path=os.environ.get('CHROMIUM')) if os.environ.get('CHROMIUM') else {}
        browser = pw.chromium.launch(args=['--no-sandbox'], **opts)
        context = browser.new_context(service_workers='block', reduced_motion='reduce')
        context.route('https://**/*', lambda route: route.abort())
        page = context.new_page()
        page.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
        page.set_default_timeout(3500)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        def visit(path):
            page.goto(urls[0]+path)
            page.locator('#community7 h1').wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), path
        for w,h in [(320,680),(390,844),(768,910),(1366,900)]:
            page.set_viewport_size(dict(width=w, height=h))
            visit('guidance.html')
            assert page.locator('.routes9 a').count()==3
            assert page.locator('#search7').is_visible()
            assert page.locator('.more92').is_hidden()
            assert page.locator('.footer').count()==1
            assert page.locator('.routes9 a').last.bounding_box()['height']>=44, w
            new_home=page.evaluate('document.documentElement.scrollHeight')
            page.locator('.browse92 summary').click()
            assert page.get_by_role('link', name='Find my program').is_visible()
            if os.environ.get('PUWALY_SNAP') and w in (390,1366):
                page.locator('.browse92 summary').click()
                page.screenshot(path='/tmp/puwaly92-%d.png'%w, full_page=True)
            page.fill('#search7','BSCS Lahore')
            assert page.locator('#start92').is_hidden()
            assert page.locator('#result7 .tiles7 strong').first.inner_text().startswith('BS Computer Science')
            assert page.locator('#result7 .tiles7 a:visible').count()<=7
            page.fill('#search7','')
            assert page.locator('#start92').is_visible()
            visit('index.html#admissions')
            assert 'Choose an interest' in page.inner_text('#find8')
            page.fill('#interest8','BSCS')
            page.select_option('#campus8',label='Jhelum Campus')
            page.fill('#budget8','200000')
            assert 'Fee not verified (2)' in page.inner_text('#find8')
            visit('index.html#campus')
            assert page.locator('#place7').is_visible()
            campus_before=page.evaluate('document.documentElement.scrollHeight')
            assert page.locator('#dept7').is_disabled()
            page.select_option('#place7',label='Quaid-e-Azam Campus')
            page.select_option('#dept7',index=1)
            assert page.get_by_role('link',name='PU department page ↗').is_visible()
            assert page.get_by_text('Clubs · French Department').is_hidden()
            page.get_by_text('More campus life').click()
            assert page.get_by_text('Clubs · French Department').is_visible()
            visit('index.html#updates')
            assert page.locator('#filter7').is_visible()
            page.get_by_text('Browse archived notices').click()
            assert page.locator('#archive8').is_visible()
            visit('index.html#library')
            page.locator('summary').filter(has_text='Application templates').click()
            assert page.get_by_role('textbox',name='Editable draft').is_visible()
            if baseline:
                page.goto(urls[1]+'index.html')
                page.locator('#community7 h1').wait_for()
                old_home=page.evaluate('document.documentElement.scrollHeight')
                page.goto(urls[1]+'index.html#campus')
                page.locator('#guide7').wait_for()
                old_campus=page.evaluate('document.documentElement.scrollHeight')
                print(f'{w}x{h} homepage {old_home}→{new_home}px; Campus Life {old_campus}→{campus_before}px')
                assert new_home<=old_home+48 and campus_before<=old_campus+48
        page.set_viewport_size(dict(width=390,height=844))
        visit('guidance.html')
        page.evaluate("localStorage.setItem('puwaly.community.7',JSON.stringify({lang:'ur'}))")
        page.reload(); page.locator('#community7[dir=rtl] h1').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        assert not errors, errors
        print('PASS mobile/desktop routes, compact search and admission filters, expandable sections, Urdu layout')
finally:
    for server in servers:
        server.shutdown()
