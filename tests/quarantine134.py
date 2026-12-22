"""Local QA only; a simulated clean attestation is not an actual antivirus scan."""
import os, subprocess, tempfile, shutil, base64
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as tmp:
    env={**os.environ,'PU_WALY_DATA':tmp}
    server=subprocess.Popen(['node','backend/local.mjs'],stdout=subprocess.PIPE,text=True,env=env)
    try:
        base=server.stdout.readline().strip().split('/network')[0]
        server.stdout.readline()
        key=server.stdout.readline().strip().split()[-1]
        png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X6MsAAAAASUVORK5CYII=')
        with sync_playwright() as w:
            b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
            p=b.new_page(viewport={'width':390,'height':844},service_workers='block')
            p.set_default_timeout(6000)
            p.goto(base+'/network.html#experience')
            p.fill('#xp9 textarea','Fictional local QA review')
            p.locator('#review-file13').set_input_files({'name':'fixture.png','mimeType':'image/png','buffer':png})
            p.check('#review-consent13');p.click('#xp9 [type=submit]');p.wait_for_selector('text=Received privately')
            url=base+'/.netlify/functions/community'
            auth={'Authorization':'Bearer '+key}
            assert p.request.get(url).json()['rows']==[]
            row=p.request.post(url,headers=auth,data={'action':'list'}).json()['rows'][0]
            assert row['attachmentScan']['status']=='quarantined' and row['hasFile']
            assert p.request.post(url,data={'action':'file','id':row['id'],'rev':1}).status==403
            p.set_viewport_size({'width':1440,'height':900})
            p.goto(base+'/network.html#moderate');p.fill('.desk133 input',key);p.click('.desk133 form button')
            p.wait_for_selector('text=Attachment: quarantined.')
            assert p.get_by_role('button',name='approve',exact=True).is_disabled()
            p.once('dialog',lambda d:d.accept())
            p.get_by_role('button',name='Discard attachment').click()
            p.wait_for_selector('button:text-is("approve"):enabled')
            row=p.request.post(url,headers=auth,data={'action':'list'}).json()['rows'][0]
            assert not row['hasFile'] and 'attachmentScan' not in row
            assert p.request.post(url,headers=auth,data={'action':'file','id':row['id'],'rev':2}).status==404
            p.once('dialog',lambda d:d.accept());p.get_by_role('button',name='approve',exact=True).click()
            p.wait_for_selector('text=review · approved')
            public=p.request.get(url).json()['rows'][0]
            assert public['body']=='Fictional local QA review' and not {'hasFile','attachment','attachmentScan','contact'}&public.keys()
            p.get_by_role('button',name='Sign out').click()
            assert p.get_by_role('button',name='Open queue').is_visible()
            print('PASS 390px review attachment intake, private quarantine, 1440px moderation, blocked approval, discard, public text-only projection, sign-out')
    finally:
        server.terminate();server.wait()
