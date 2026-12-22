"""Smoke-test the final extracted ZIP, no deployment or browser dependency."""
import http.server
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import urllib.request
import xml.etree.ElementTree as ET
from zipfile import ZipFile

archive=Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory(prefix='PU Waly clean extraction ') as td:
    with ZipFile(archive) as z:
        assert z.testzip() is None
        z.extractall(td)
    root=Path(td)/'PU-Waly-V13.4'
    dist=root/'dist'
    assert (root/'Start-Windows.cmd').is_file() and len(list(root.glob('*.cmd')))==1
    assert len(list(dist.rglob('*.html')))==629
    assert len(list((dist/'programs').glob('*.html')))==605
    assert not (dist/'desk.html').exists() and not (dist/'published.json').exists()
    def launch():
        p=subprocess.Popen(['node','backend/local.mjs'],env={**os.environ,'PU_WALY_DATA':str(Path(td)/'private')},cwd=root,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
        try:
            for line in p.stdout:
                m=re.search(r'(http://127\.0\.0\.1:(\d+)/)',line)
                if m:break
            else: raise AssertionError('Launcher failed')
            base,port=m.group(1),int(m.group(2))
            checks={'':'PU Waly','calculator.html':'Merit','library13.html':'resource library','guidance.html':'PU Waly','ui13.css':'--gold','programs/'+next((dist/'programs').glob('*.html')).name:'PU Waly'}
            for path,phrase in checks.items():
                with urllib.request.urlopen(base+path,timeout=5) as r:
                    assert r.status==200 and phrase in r.read().decode('utf-8'),path
            with urllib.request.urlopen(base+'campus.jpg',timeout=5) as r:
                assert r.status==200 and r.read(2)==b'\xff\xd8'
            with urllib.request.urlopen(base+'.netlify/functions/community') as r:
                assert b'"open":true' in r.read()
            return port
        finally:
            p.terminate()
            p.wait(timeout=10)
    port=launch()
    assert port==8773,port
    print('PASS fresh ZIP extraction and default launcher (prebuilt dist, 8773)')
    with http.server.ThreadingHTTPServer(('127.0.0.1',8773),http.server.SimpleHTTPRequestHandler):
        assert launch()!=8773
    print('PASS occupied-port fallback and returned local pages')
    site='https://example.org/guide'
    subprocess.run([sys.executable,'-X','utf8','build.py',site],cwd=root,check=True)
    assert len(list(dist.rglob('*.html')))==629
    urls={e.text for e in ET.parse(dist/'sitemap.xml').iterfind('.//{*}loc')}
    for path in ('/','/explore13.html','/library13.html','/guidance.html'):
        assert site+path in urls,path
    assert len([u for u in urls if '/programs/' in u])==605
    assert '<base href="/guide/">' in (dist/'404.html').read_text(encoding='utf-8')
    print('PASS production-style subdirectory build, sitemap and 404 base')
    subprocess.run([sys.executable,'-X','utf8','build.py',''],cwd=root,check=True)
    assert not (dist/'sitemap.xml').exists()
    assert 'noindex' in (dist/'index.html').read_text(encoding='utf-8')
    print('PASS reverted disposable extraction to nonproduction build')
