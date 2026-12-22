"""V9.3 regression tests. Run after build.py; development-only Playwright/Chromium."""
import json, os, shutil, subprocess, sys, tempfile, threading
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
os.chdir(root)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'dist')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/'
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
        p=browser.new_page(viewport={'width':1366,'height':900},service_workers='block',reduced_motion='reduce')
        p.clock.set_fixed_time(datetime(2026,12,22,9,tzinfo=timezone.utc))
        p.set_default_timeout(4500)
        p.route('https://**/*',lambda r:r.abort())
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        def go(path):
            p.goto(base+path)
            p.wait_for_timeout(100)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
            assert not errors,errors
        def search(q):
            p.fill('#search7',q)
            return p.locator('#result7 .tiles7 a')
        def result():
            return p.locator('#amount4').inner_text()
        def force(sel,value):
            p.eval_on_selector(sel,'(x,v)=>{x.value=v;x.dispatchEvent(new Event("change",{bubbles:true}))}',value)

        # Home keyboard navigation, compact disclosure, desktop guide collision.
        go('guidance.html');assert p.is_visible('#ask9')
        assert 'Spring 2027' in p.inner_text('#priority9') and 'checked' in p.inner_text('#priority9') and 'PKT' in p.inner_text('#priority9')
        assert p.eval_on_selector('#ask9',"x=>getComputedStyle(x).position==='static' && !!x.closest('.topbar')")
        p.locator('#ask9').scroll_into_view_if_needed()
        if p.is_visible('#ask9'):
            assert p.eval_on_selector('#ask9','x=>{const r=x.getBoundingClientRect();return x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}')
        assert search('merit calculator').first.get_attribute('href')=='calculator.html'
        assert search('BS Computer Science 2026-27 fees').filter(has_text='BS Computer Science').count()>=2
        assert search('بی ایس سی ایس فیس').count()>1
        qs='BSCS old campus self supporting fees kitni hai 2026-27'
        href=search(qs).first.get_attribute('href')
        assert 'program=900196' in href and 'campus=Old+Campus' in href and 'shift=Self-supporting' in href,href
        p.locator('#result7 .tiles7 a').first.click()
        assert p.input_value('#feeCampus93')=='Old Campus'
        assert p.is_disabled('#band4') and p.locator('#mode4 option[value=regular]').evaluate('x=>x.disabled')
        assert '309,450' in result() and '132,500' in result()
        force('#mode4','regular')
        assert 'Fee not verified' in result() and '154,450' not in result()
        go('planner.html?program=900097&campus=New+Campus&shift=Morning&session=2026%E2%80%9327#fees')
        assert '154,450' in result() and p.locator('#mode4 option[value=self]').evaluate('x=>x.disabled')
        force('#mode4','self')
        assert 'Fee not verified' in result() and '309,450' not in result()
        for query in ['program=900097&campus=Jhelum','program=900097&campus=New+Campus&session=2025','program=900521&campus=Jhelum','program=999999']:
            go('planner.html?'+query+'#fees')
            assert 'ESTIMATED FIRST YEAR' not in result(),query
            if query.startswith('program=900521'):
                assert p.is_disabled('#band4')
                p.eval_on_selector('#band4','x=>{x.selectedIndex=1;x.dispatchEvent(new Event("change"))}')
                force('#mode4','regular')
                assert 'Fee not verified' in result()
        go('planner.html?program=900097#fees')
        assert 'Choose the teaching campus' in result()
        p.select_option('#feeCampus93',label='New Campus')
        assert 'New Campus' in result() and '154,450' in result()
        assert 'campus=New+Campus' in p.url
        assert all('campus=New+Campus' in a.get_attribute('href') for a in p.locator('.context93 a').all())
        assert 'New Campus' in p.inner_text('.context93')
        print('PASS scoped fees, invalid shift/campus/group/session, search context')

        go('guidance.html')
        search('BSCS');p.press('#search7','Enter');p.fill('#search7','')
        assert p.is_visible('#forget93')
        p.click('#forget93')
        assert not p.is_visible('#forget93') and p.evaluate("localStorage.getItem('recent8')") is None
        href=search('BSCS New Campus morning 2026-27 merit calculator').first.get_attribute('href')
        assert href.startswith('calculator.html?') and 'program=900097' in href,href
        p.locator('#result7 .tiles7 a').first.click()
        for key,val in [('program','BS Computer Science'),('campus','New Campus'),('shift','Morning'),('level','First semester'),('session','2026–27')]:
            assert p.input_value('#m'+key)==val,(key,p.input_value('#m'+key))
        assert p.input_value('#mcategory')=='' and p.is_disabled('#calcBtn')
        for key,val in [('program','BS Computer Science'),('level','First semester'),('category','Open merit'),('session','2025')]:
            p.select_option('#h'+key,label=val)
        for camp,shift,round,score in [('Old Campus','Morning','List 3','88.52'),('Old Campus','Morning','List 4','88.11'),('New Campus','Self-supporting','List 2','86.96')]:
            for key,val in [('campus',camp),('shift',shift),('round',round)]:p.select_option('#h'+key,label=val)
            assert score+'%' in p.inner_text('#gap9') and p.is_disabled('#same9')
            p.check('#confirm9');p.fill('#same9','90')
            assert 'percentage points above' in p.inner_text('#gap9')
        # Never repurpose the historical self-supporting list as a current formula.
        p.select_option('#mshift',label='Self-supporting');p.select_option('#mcategory',label='Open merit')
        assert p.is_disabled('#calcBtn')
        p.select_option('#hsession',label='2026–27')
        assert 'No comparable' in p.inner_text('#gap9') and p.is_disabled('#same9') and not p.input_value('#same9')
        print('PASS search history removal, context-prefilled merit, three additional exact lists, historical isolation')

        go('me.html#ask')
        for query,expect in [('When will the status of admissions for BSCS be announced?','public admission announcements'),('How do I apply for BBA Old Campus 2026?','Follow the Admission Guide'),('Check my application status','free guidance only'),('Mere liye apply kar do','free guidance only'),('Can I pay PU Waly?','free guidance only'),('Is admission guaranteed?','No admission guarantee')]:
            p.fill('#query6',query);p.press('#query6','Enter')
            a=p.locator('#replies6 .talk6').first
            assert expect in a.inner_text(),(query,a.inner_text())
            if query.startswith('How do I apply for BBA'):assert 'Please specify' not in a.inner_text()
        print('PASS assistant public announcements, BBA intent and private-action guardrails')

        ctx='planner.html?program=900196&campus=Old+Campus&shift=Self-supporting&session=2026%E2%80%9327#documents'
        go(ctx);assert p.input_value('#intake93')=='2026–27'
        p.check('[data-step93=eligibility]');assert '1 of 6' in p.inner_text('#progress93')
        p.reload();assert p.is_checked('[data-step93=eligibility]')
        p.select_option('#intake93',label='Other intake');assert not p.is_checked('[data-step93=eligibility]')
        p.select_option('#intake93',label='2026–27');assert p.is_checked('[data-step93=eligibility]')
        stored=p.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('puwaly.checklist.93'))")
        assert len(stored)==1 and json.loads(stored[0][1])==['eligibility'],stored
        p.click('#resetApplicant93');assert '0 of 6' in p.inner_text('#progress93')
        print('PASS private checklist persistence, session isolation and reset')

        go('index.html#updates')
        p.select_option('#noticeSession93',label='Spring 2027 graduate')
        geography=next(x for x in p.locator('#noticeDept93 option').all_text_contents() if x.startswith('Geography'))
        p.select_option('#noticeDept93',label=geography)
        assert 'Geography · MS' in p.inner_text('#dates7') and 'General graduate interview window' in p.inner_text('#dates7')
        p.reload();assert p.input_value('#noticeDept93')==geography
        assert p.input_value('#noticeSession93')=='Spring 2027 graduate'
        p.clock.set_fixed_time(datetime(2026,12,28,9,tzinfo=timezone.utc))
        go('index.html');assert not p.locator('#priority9').count()
        go('index.html#updates')
        p.select_option('#noticeSession93',label='2026–27')
        p.select_option('#filter7',label='Upcoming')
        assert 'Winter recess' in p.inner_text('#dates7') and 'Ongoing / today' in p.inner_text('#dates7')
        assert 'Quaid-e-Azam Day' not in p.inner_text('#dates7')
        p.select_option('#filter7',label='All dates')
        assert 'Expired' in p.inner_text('#dates7')
        print('PASS persistent notice filters, separate department window, ongoing and expired status')

        # Public moderation boundary and optimized assets with service workers disabled.
        go('network.html#experience')
        assert p.is_disabled('#xp9 button[type=submit]')
        p.context.clear_cookies()
        for w,h in [(320,680),(390,844),(768,910),(1366,900)]:
            p.set_viewport_size({'width':w,'height':h})
            go('index.html')
            assert p.locator('#sidebar a[href="me.html#ask"]').count()==1
            assert p.locator('#applicant-cards a').count()==3
            assert p.evaluate("!performance.getEntriesByType('resource').some(x=>x.name.endsWith('/programs-data.js'))")
        go('programs/900097.html')
        assert 'BS Computer Science' in p.inner_text('h1')
        assert p.locator('.related-card').count()>0 and p.locator('[data-pick=saved]').count()>0
        assert p.evaluate("!performance.getEntriesByType('resource').some(x=>x.name.endsWith('/programs-data.js'))")
        assert p.locator('.source8 a[href^="calculator.html?"]').count()
        assert not errors,errors
        print('PASS mobile/desktop, lightweight home and embedded related programs, public intake disabled')
        # A real browser checks the local-only dashboard, including due-for-review flags.
        with tempfile.TemporaryDirectory() as td:
            t=Path(td)
            for f in ['source_review.py','directory.json','programs-data.js','references.json','notices.json','published.json','launch-content.json','contacts-data.js','opportunities-data.js','student-data.js','planner-data.js']:shutil.copyfile(root/f,t/f)
            subprocess.run([sys.executable,str(t/'source_review.py'),'--as-of','2027-02-01'],check=True,capture_output=True)
            p.goto((t/'desk.html').as_uri())
            assert p.locator('tbody tr').count()==1190+sum(line.strip().startswith('band(') for line in (t/'planner-data.js').read_text(encoding='utf8').splitlines())+len(json.loads((t/'directory.json').read_text(encoding='utf8')))
            p.select_option('#kind',label='Exact list');assert '5 matching records' in p.inner_text('#current')
            p.select_option('#kind',label='Programme');p.check('#flag');assert '605 matching records' in p.inner_text('#current')
        assert not (root/'dist/desk.html').exists() and not (root/'dist/source_review.py').exists()
        print('PASS local source dashboard review flags and public exclusion')
        browser.close()
finally:
    srv.shutdown()
