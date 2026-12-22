"""Validate packaged page targets, excluding third-party sites."""
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
from pathlib import Path
from functools import lru_cache
root=Path(__file__).resolve().parents[1]/'dist'
class Parser(HTMLParser):
 def __init__(self):
  super().__init__()
  self.ids=set();self.links=[];self.base=''
 def handle_starttag(self,tag,pairs):
  data=dict(pairs)
  if 'id' in data:self.ids.add(data['id'])
  if tag=='base':self.base=data.get('href','')
  elif tag in ['a','script','link','img']:
   
   if data.get('src') or data.get('href'):self.links.append(data.get('src') or data.get('href'))
@lru_cache(None)
def parse(p):
 d=Parser();d.feed(p.read_text(encoding='utf8'));return d
n=0
for p in root.rglob('*.html'):
 d=parse(p)
 for link in d.links:
  u=urlsplit(urljoin(urljoin(p.as_uri(),d.base),link))
  if u.scheme!='file':continue
  f=Path(unquote(u.path))
  assert f.is_relative_to(root) and f.is_file(),(p,link)
  if u.fragment:assert u.fragment in parse(f).ids,(p,link)
  n+=1
import json
rows=json.loads((root/'programs-data.js').read_text(encoding='utf8').split(' = ',1)[1].strip().rstrip(';'))
assert {p.stem for p in (root/'programs').glob('*.html')}=={r['code'] for r in rows}
assert not any(p.suffix in {'.db','.sqlite','.py','.log'} for p in root.rglob('*'))
print(n,'local references OK')

