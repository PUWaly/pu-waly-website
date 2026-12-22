"""Offline editorial desk. Private records live outside the source and public directories."""
from pathlib import Path
from datetime import datetime,date,timedelta,timezone
from urllib.parse import urlsplit
import json,re,os,hashlib,secrets,sys
ROOT=Path(__file__).resolve().parent
PRIVATE=Path(os.environ.get('PUWALY_PRIVATE',Path.home()/'.pu-waly-private-v9')).resolve()
if PRIVATE.is_relative_to(ROOT):raise ValueError('Use a private folder outside this project')
PKT=timezone(timedelta(hours=5))
def today():return datetime.now(PKT).date().isoformat()
def require(ok,why):
 if not ok:raise ValueError(why)
def read(p):return json.loads(p.read_text(encoding='utf8'))
def write(p,obj):
 tmp=p.with_suffix('.new')
 tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 tmp.replace(p)
def url(u):
 require(isinstance(u,str) and re.fullmatch(r'https://[A-Za-z0-9.-]+/[^\s\\]*',u),'Use an exact public HTTPS URL')
 return urlsplit(u).hostname
def official(u):
 host=url(u)
 require(host=='pu.edu.pk' or host.endswith('.pu.edu.pk') or host in read(ROOT/'sources.json')['agency_hosts'],'Source host not approved')
def validdate(d):
 require(type(d)==str and date.fromisoformat(d).isoformat()==d,'Use YYYY-MM-DD')
def pkt(d):
 v=datetime.fromisoformat(d)
 require(d.endswith('+05:00') and 'T' in d and v.utcoffset()==timedelta(hours=5),'Include PKT offset +05:00')
 return v
def safe(s):
 return isinstance(s,str) and 0<len(s.strip())<=650 and not re.search(r'@|https?://|www\.|(?:\d[\s-]*){8}|cnic|roll\s*(?:no|number)|password|\bOTP\b|[<>]',s,re.I)
experience=['program','helped','difficult','advice']
review_fields=['program','review']
def content_fields(kind,values):
 return review_fields if kind=='experience' and 'review' in values else fields[kind]
fields={'experience':experience,'event':['title','organizer','source','at','venue','registration','eligibility','cost','published','expires'],'official':['title','body','source','published','session','campus','deadline','expires']}
def validate(r):
 kind=r['kind']
 require(kind in fields and set(r)==set(content_fields(kind,r)+['id','kind','checked','status']),'Unexpected or missing public fields')
 require(re.fullmatch('[a-f0-9]{16}',r['id']) and r['status']=='published','Only approved public content')
 validdate(r['checked']);require(r['checked']<=today(),'Future review date')
 for k in content_fields(kind,r):
  if k in ('registration','source','at','published','deadline','expires'):continue
  if k=='venue' and str(r[k]).startswith('https://'):
   url(r[k]);continue
  if k in ('published','deadline','eligibility','cost') and r[k] is None:continue
  require(safe(r[k]),'Check private or missing field '+k)
 if kind=='experience':return
 if r['published']:
  validdate(r['published']);require(r['published']<=r['checked'],'Review predates publication')
 end=pkt(r['expires'])
 if kind=='event':
  url(r['source']);require(urlsplit(r['source']).path.strip('/'),'Link to the exact public post')
  require(pkt(r['at'])<=end,'Event expires before it starts')
  if r['registration'] is not None:url(r['registration'])
 else:
  official(r['source'])
  if r['deadline']:require(pkt(r['deadline'])<=end,'Expiry precedes deadline')
def fingerprint(r):
 return hashlib.sha256(json.dumps(r,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def same(x,y):
 if x['kind']!=y['kind']:return False
 if x['kind']=='experience':
  k=content_fields('experience',x);return k==content_fields('experience',y) and all(x[i]==y[i] for i in k)
 key=lambda s:re.sub(r'\W','',s.casefold())
 if x['kind']=='official':return x['source']==y['source'] and key(x['title'])==key(y['title'])
 def post(u):
  p=urlsplit(u);return (p.hostname,p.path.rstrip('/'),p.query if p.path.endswith('.php') else '')
 return post(x['source'])==post(y['source']) or (key(x['organizer'])==key(y['organizer']) and key(x['title'])==key(y['title']) and x['at']==y['at'])
def folder():
 PRIVATE.mkdir(mode=0o700,parents=True,exist_ok=True)
 return PRIVATE
def save(kind,values,attachment=None):
 require(kind in fields,'Unknown board')
 r={k:values.get(k) for k in content_fields(kind,values)}
 r.update(kind=kind,id=secrets.token_hex(8),checked=today(),status='pending')
 if kind=='experience':validate(dict(r,status='published'))
 if kind!='experience':url(r['source'])
 for x in [read(p)['card'] for p in folder().glob('*.json')]+read(ROOT/'published.json'):
  if same(x,r):raise ValueError('Duplicate or changed item. Review existing candidate '+x['id'])
 candidate={'stage':'pending','card':r,'identityEvidence':'','reviewNotes':''}
 path=None
 if attachment:
  require(kind=='experience','Attachments only for private experiences')
  mime,raw=attachment
  require(type(raw)==bytes and 0<len(raw)<=2000000,'Attachment too large')
  signatures={'image/jpeg':raw.startswith(b'\xff\xd8\xff'),'image/png':raw.startswith(b'\x89PNG\r\n\x1a\n'),'image/webp':raw[:4]==b'RIFF' and raw[8:12]==b'WEBP','application/pdf':raw.startswith(b'%PDF-')}
  require(signatures.get(mime,False),'Unsupported attachment signature')
  attachments=folder()/'attachments';attachments.mkdir(mode=0o700,exist_ok=True)
  path=attachments/(r['id']+'.bin')
  with path.open('xb') as f:f.write(raw)
  candidate['attachment']={'file':path.name,'type':mime,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}
 try:write(folder()/(r['id']+'.json'),candidate)
 except BaseException:
  if path:path.unlink(missing_ok=True)
  raise
 return r['id']
def act(op,i):
 require(re.fullmatch('[a-f0-9]{16}',i),'Invalid item ID')
 p=folder()/(i+'.json');x=read(p);r=x['card'];require(r['id']==i,'ID mismatch')
 public=ROOT/'published.json';feed=[z for z in read(public) if z['id']!=i]
 if op in ['changed','cancel','expire','reject']:
  write(public,feed);x.update(stage=op,stamp=None)
 else:
  r=dict(r,status='published');validate(r)
  if r['kind']=='event':url(x['identityEvidence']);require(x['identityEvidence']!=r['source'],'Add independent identity evidence')
  require(bool(x['reviewNotes'].strip()),'Document verification and privacy review')
  stamp=fingerprint([r,x['identityEvidence'],x['reviewNotes']])
  if op=='verify':
   require(x['stage'] in ['pending','changed'],'Withdraw before correcting');x.update(stage='verified',stamp=stamp)
  else:
   require(x.get('stamp')==stamp,'Content changed since verification')
   if op=='approve':
    require(x['stage']=='verified','Verify first');x['stage']='approved'
   elif op=='publish':
    require(x['stage']=='approved','Approve first')
    require('expires' not in r or pkt(r['expires'])>datetime.now(PKT),'Expired')
    require(not any(same(r,z) for z in feed),'Duplicate item')
    write(public,feed+[r]);x['stage']='published'
   else:raise ValueError('Unknown action')
 write(p,x)
def cli(args):
 op=args[0] if args else 'list'
 if op=='sources':
  print(json.dumps(read(ROOT/'sources.json'),indent=2))
 elif op=='list':
  for p in folder().glob('*.json'):
   x=read(p);r=x['card'];stamp=fingerprint([r,x['identityEvidence'],x['reviewNotes']])
   flag='CHANGED — review required' if x.get('stamp') and x['stamp']!=stamp else 'EXPIRED' if r.get('expires') and pkt(r['expires'])<=datetime.now(PKT) else ''
   print(r['id'],x['stage'],r.get('title',r['kind']),r.get('expires',''),flag)
 elif op=='new':
  kind=args[1];data={k:input(k+' > ').strip() or None for k in fields[kind]}
  print(folder()/(save(kind,data)+'.json'))
 else:act(op,args[1])
if __name__=='__main__':cli(sys.argv[1:])
