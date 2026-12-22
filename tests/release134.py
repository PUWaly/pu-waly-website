from pathlib import Path
from tempfile import TemporaryDirectory
import os,shutil,subprocess,sys,json,re
from xml.etree import ElementTree
root=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as t:
 p=Path(t)/'release'
 shutil.copytree(root,p,ignore=shutil.ignore_patterns('dist','__pycache__','.git','desk.html'))
 prod='https://example.org'
 subprocess.run([sys.executable,'build.py',prod],cwd=p,check=True,env={**os.environ,'COMMUNITY_ENABLED':'1'})
 d=p/'dist'
 assert 'name="community-api"' in (d/'network.html').read_text(encoding='utf8')
 assert not any((d/k).exists() for k in ['audit-420.json','desk.html','netlify','backend','.env','tests'])
 urls={n.text for n in ElementTree.parse(d/'sitemap.xml').iterfind('.//{*}loc')}
 for f in d.rglob('*.html'):
  if f.name=='404.html':continue
  s=f.read_text(encoding='utf8')
  assert 'noindex' not in s and s.count('property="og:url"')==1 and 'property="og:image"' in s,f
  assert 'SUPABASE_SECRET' not in s and 'MODERATOR_TOKEN' not in s
 assert prod+'/network.html' in urls and prod+'/guidance.html' in urls
 assert len(json.loads((p/'audit-420.json').read_text(encoding='utf8')))==420
 print('PASS clean source build, API marker, SEO, admin isolation, source review ledger')
