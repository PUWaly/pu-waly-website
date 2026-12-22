"""Production-style builds in an isolated tree. Remove and re-add a genuine PU row."""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path
from xml.etree import ElementTree

with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)/'copy'
 shutil.copytree(Path(__file__).resolve().parents[1],root,ignore=shutil.ignore_patterns('dist','.git','__pycache__','private'))
 data=root/'programs-data.js'
 original=data.read_bytes()
 templates={p:p.read_bytes() for p in root.glob('*.html')}
 prefix,body=original.decode().split(' = ',1)
 rows=json.loads(body.strip().rstrip(';'))
 path='programs/'+rows[-1]['code']+'.html'
 def build(items=None,error=None,preview=False):
  data.write_bytes(original if items is None else (prefix+' = '+json.dumps(items)+';\n').encode())
  result=subprocess.run([sys.executable,'build.py']+([''] if preview else ['https://example.org']),cwd=root,capture_output=True,text=True)
  if error:
   assert result.returncode and error in result.stderr,result.stderr
   return
  assert result.returncode==0,result.stderr
  if items is not None and len(items)!=len(rows):assert 'WARNING' in result.stderr
  expected={'programs/'+x['code']+'.html' for x in (items or rows)}
  for folder in [root/'dist']:
   assert {f'programs/{x.name}' for x in (folder/'programs').glob('*.html')}==expected
   assert (path in (folder/'sitemap.html').read_text(encoding='utf8'))==(path in expected)
   if preview:
    assert not (folder/'sitemap.xml').exists()
   else:
    urls={x.text for x in ElementTree.parse(folder/'sitemap.xml').iterfind('.//{*}loc')}
    assert {u.split('example.org/')[1] for u in urls if '/programs/' in u}==expected
 build()
 build(rows[:-1])
 build() # legitimate addition of previously removed program
 build(rows+[rows[-1]],'Duplicate program code')
 build(rows[:-1]+[dict(rows[-1],name='')],'Invalid program field')
 build(rows[:-1]+[dict(rows[-1],source='https://example.org/')],'Source host not approved')
 build(rows[:-1],preview=True)
 build()
 assert data.read_bytes()==original and all(p.read_bytes()==v for p,v in templates.items())
 print('PASS production, removal, re-addition, duplicate, invalid fields/source, HTML/XML cleanup and preview')

