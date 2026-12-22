from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
import os,shutil
root=Path(__file__).resolve().parents[1]/'dist'
s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for w in (320,390,1366):
  p=b.new_page(viewport={'width':w,'height':850},color_scheme='dark',service_workers='block',reduced_motion='reduce')
  p.set_default_timeout(3000)
  p.goto(f'http://127.0.0.1:{s.server_port}/network.html')
  assert p.locator('.major132 a').count()==2 and p.locator('#board8>.pills8 a').count()==4
  assert p.evaluate("Array.from(document.querySelectorAll('.logo132')).every(i=>i.naturalWidth>0)")
  for k in ('lost','experience','group','question','event','notice'):
   p.locator('#board8 a[href="#'+k+'"]').first.click()
   p.wait_for_selector('#board8 a[aria-current][href="#'+k+'"]')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,k)
   if k=='lost':assert p.locator('.desk133 h2').inner_text()=='Lost & Found' and not p.locator('.desk133 a[href*="wa.me"]').count()
   if k=='experience':assert p.locator('#xp9 textarea').is_visible()
   if k=='group':assert p.locator('.focus132 a').get_attribute('href')=='https://www.whatsapp.com/channel/0029VbDtERz4IBhCY9yrRJ1m'
  print('PASS',w,flush=True)
 b.close()
s.shutdown()
