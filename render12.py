"""Regenerate program pages and optional production SEO files. Standard Python 3."""
import os, json, re, sys
from html import escape as e
from pathlib import Path
from urllib.parse import urlsplit
os.chdir(Path(__file__).resolve().parent)
base=(sys.argv[1] if len(sys.argv)>1 else os.getenv('SITE_URL') or os.getenv('URL','')).rstrip('/')
if base:
 u=urlsplit(base)
 if u.scheme!='https' or not u.hostname or u.query or u.fragment or u.username: raise ValueError('Specify an HTTPS site URL')
ps=json.loads(Path('programs-data.js').read_text(encoding='utf8').split(' = ',1)[1].strip().rstrip(';'))
from editor import validate,read,require,official,pkt,validdate,same,today
require(isinstance(ps,list) and ps,'Empty or invalid catalogue')
codes=set()
ids=set()
for row in ps:
 require(isinstance(row,dict),'Invalid program record')
 for key in 'id code name faculty department category campus degreeLevel officialLevel catalogueCampus guidance source departmentUrl rules'.split():
  require(isinstance(row.get(key),str) and row[key].strip(),'Invalid program field '+key)
 for key in ('modes','campuses'):
  require(isinstance(row.get(key),list) and row[key] and all(isinstance(v,str) and v.strip() for v in row[key]),'Invalid '+key)
 require(isinstance(row.get('aliases'),str),'Invalid aliases')
 validdate(row['lastVerified'])
 code=row['code']
 require(re.fullmatch('[0-9]+',code),'Invalid program code')
 require(code not in codes,'Duplicate program code')
 require(row['id'] not in ids,'Duplicate program ID')
 codes.add(code)
 ids.add(row['id'])
 for key in ('source','departmentUrl','rules'):
  official(row[key])
  require(urlsplit(row[key]).hostname=='pu.edu.pk','Expected PU catalogue source')
 require(row['source'].startswith('https://pu.edu.pk/program/show/'+code+'/'),'Code/source mismatch')
baseline=read(Path('catalogue-baseline.json'))
if len(ps)!=baseline['count']:
 print(f"WARNING: catalogue coverage {len(ps)} differs from {baseline['release']} ({baseline['count']})",file=sys.stderr)
from layout10 import apply
apply()
directory_file=Path('directory.html')
directory_template=directory_file.read_text(encoding='utf8')
sections={k:[] for k in ('work12','services12','apply12','papers12')}
seen_urls=set()
for row in read(Path('directory.json')):
 key=row['section']
 require(key in sections and row['title'].strip() and row['scope'].strip(),'Bad directory record')
 official(row['url'])
 require(row['url'] not in seen_urls,'Duplicate directory URL')
 seen_urls.add(row['url'])
 validdate(row['checked'])
 if row['published']:validdate(row['published'])
 opt=''
 if row['deadline']:
  validdate(row['deadline'])
  opt=' data-close12="'+row['deadline']+'" hidden'
 stamp=__import__('datetime').date.fromisoformat(row['checked']).strftime('%d %b %Y')
 sections[key].append('<a'+opt+' data-key="'+dict(work12='jobs internships career',services12='campus exam wifi',apply12='admission fees',papers12='past papers')[key]+'" href="'+e(row['url'])+'">'+e(row['title'])+' ↗<small>'+e(row['scope'])+'</small><small>Checked '+stamp+'</small></a>')
for key,cards in sections.items():
 directory_template=directory_template.replace('<!--'+key+'-->',''.join(cards))
directory_file.write_text(directory_template,encoding='utf8')
prefix=urlsplit(base).path.rstrip('/')+'/'
if not re.fullmatch(r'/[a-zA-Z0-9_./%-]*',prefix) or prefix.startswith('//'): raise ValueError('Invalid base path')
p404=Path('404.html')
p404.write_text(p404.read_text(encoding='utf8').replace('href="/"','href="'+prefix+'"'),encoding='utf8')
# Bundle common styles once, preserving the cascade. No writes outside staging.
styles='styles.css planner.css student.css personal.css community.css network.css v9.css v10.css community12.css'.split()
bundle=[]
for name in styles:
 css=Path(name).read_text(encoding='utf8')
 css=re.sub(r'font-size:\s*(?:[789]|1[01])(?:\.\d+)?px','font-size:12px',css)
 bundle.append('/* '+name+' */\n'+css)
Path('pu-waly.css').write_text('\n'.join(bundle),encoding='utf8')
for path in Path('.').glob('*.html'):
 if path.name in ('desk.html','404.html','sitemap.html'):continue
 html=path.read_text(encoding='utf8')
 if 'community12.css' not in html:continue
 for name in styles:html=html.replace('<link rel="stylesheet" href="'+name+'">','')
 path.write_text(html.replace('</head>','<link rel="stylesheet" href="pu-waly.css"></head>'),encoding='utf8')
template=Path('program.html').read_text(encoding='utf8')
directory=Path('programs')
directory.mkdir(exist_ok=True)
for page in directory.glob('*.html'):
 if page.stem.isdigit() and page.stem not in codes and '<main id="programDetail" data-id=' in page.read_text(encoding='utf8'):
  page.unlink()
if not base and 'Sitemap: ' in Path('robots.txt').read_text(encoding='utf8'):
 Path('sitemap.xml').unlink(missing_ok=True)
 Path('robots.txt').write_text('User-agent: *\nAllow: /\n',encoding='utf8')
 for html in Path('.').glob('*.html'):
  html.write_text(re.sub(r'<link rel="canonical"[^>]*><meta property="og:url"[^>]*>','',html.read_text(encoding='utf8')),encoding='utf8')
paths=[x for x in sorted(Path('.').glob('*.html')) if x.name not in ('desk.html','404.html','program.html','sitemap.html')]
for p in ps:
 code=p['code']
 assert code.isdigit()
 path=directory/(code+'.html')
 title=e(p['name']+' · '+p['campus']+' · '+code+' | PU Waly')
 desc=e(p['department']+' · '+p['campus']+' · '+', '.join(p['modes'])+'. '+p['guidance'])
 related=[x for x in ps if x['departmentUrl']==p['departmentUrl'] and x['id']!=p['id']][:6]
 faculty=[x for x in ps if x['faculty']==p['faculty'] and x['campus']==p['campus'] and x['id']!=p['id'] and x not in related][:6]
 embedded=json.dumps([p,*related,*faculty],ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
 page=template.replace('<script src="programs-data.js"></script>','<script>const PU_WALY_PROGRAMS = '+embedded+';</script>').replace('<head>','<head>\n  <base href="../">').replace('<title>Program - PU Waly</title>',f'<title>{title}</title>\n  <meta property="og:title" content="{title}">\n  <meta property="og:description" content="{desc}">')
 page=re.sub('<meta name="description"[^>]*>',f'<meta name="description" content="{desc}">',page)
 page=page.replace('href="#programDetail"','href="programs/'+code+'.html#programDetail"',1)
 page=page.replace('<main id="programDetail"></main>',f'''<main id="programDetail" data-id="{e(p['id'])}"><section class="detail-hero"><div class="container"><h1>{e(p['name'])}</h1><p>{desc}</p><a class="btn primary" href="{e(p['source'])}">PU program page ↗</a></div></section></main>''')
 path.write_text(page,encoding='utf8')
 paths.append(path)
links=['' if x.name=='index.html' else x.as_posix() for x in paths]
Path('sitemap.html').write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>All programs | PU Waly</title><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="planner.css"></head><body><main class="container section"><a class="btn secondary" href="programs.html">Program Explorer</a><h1>All programs</h1><ul class="bullet-list">'+''.join('<li><a href="programs/'+p['code']+'.html">'+e(p['name']+' · '+p['catalogueCampus']+' · '+p['department'])+'</a></li>' for p in ps)+'</ul></main></body></html>',encoding='utf8')
if base:
 for path,link in zip(paths,links):
  text=re.sub(r'<link rel="canonical"[^>]*>|<meta property="og:url"[^>]*>','',path.read_text(encoding='utf8'))
  url=e(base+'/'+link)
  text=re.sub(r'<meta property="og:image" content="(share-[a-z]+\.png)">',lambda m:f'<meta property="og:image" content="{e(base)}/{m.group(1)}">',text)
  path.write_text(text.replace('</head>',f'<link rel="canonical" href="{url}"><meta property="og:url" content="{url}"></head>'),encoding='utf8')
 Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+e(base+'/'+l)+'</loc></url>\n' for l in links)+'</urlset>',encoding='utf8')
 Path('robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n',encoding='utf8')
print(len(ps),'programs built.',len(paths) if base else 0,'production sitemap URLs.')

# Validate editorial data and invalidate the offline cache on content changes.
from datetime import date
import hashlib
notices=json.loads(Path('notices.json').read_text(encoding='utf8'))
if not isinstance(notices,list):raise ValueError('Expected an array of notices')
refs=read(Path('references.json'));feed=read(Path('published.json'))
require(refs['version']==9,'Wrong schema')
validdate(refs['checked'])
for u in [*refs['sources'].values(),*read(Path('sources.json'))['discovery']]:official(u)
for i,r in enumerate(feed):
 validate(r)
 require(not any(x['id']==r['id'] or same(x,r) for x in feed[:i]),'Duplicate publication')
for f in refs['formulas']:
 require(len(f)==8 and (f[5],f[6]) in [(75,25),(67,33)] and isinstance(f[7],int),'Check official weights and page')
keys=set()
for x in refs['cutoffs']:
 key=tuple(x[k] for k in ('program','level','campus','shift','session','category','round'))
 require(all(key) and key not in keys and 0<=x['score']<=100,'Ambiguous cutoff')
 keys.add(key)
 if x['url'] in refs.get('facultyListSources',[]):
  require(re.fullmatch(r'https://pucit\.edu\.pk/wp-content/uploads/[0-9]{4}/[0-9]{2}/[A-Za-z0-9-]+\.pdf',x['url']),'Verify faculty PDF URL')
 else:
  official(x['url'])
 validdate(x['checked'])
 if 'listedCount' in x:require(type(x['listedCount']) is int and x['listedCount']>0,'Invalid exact list count')

require(sum(bool(r.get('priority')) for r in notices)<=1,'One priority only')
for x in feed:
 if x['kind']=='official':
  notices.append(dict(x,id='edit-'+x['id'],date=(x['deadline'] or x['expires'])[:10],category='Campus',en=x['title']+' · '+x['body'],ur=x['title']+' · '+x['body'],url=x['source']))
seen=set()
for r in notices:
 require(r['id'] not in seen and re.fullmatch('[A-Za-z0-9_-]+',r['id']),'Duplicate notice')
 seen.add(r['id']);official(r['url']);validdate(r['checked']);validdate(r['date']);pkt(r['expires'])
 require(r['kind']=='official' and r['category'] in ['Admissions','Fees','Exams','Scholarships','Results','Transport','Campus'] and all(r[k].strip() for k in ('en','ur','session','campus')),'Missing scope')
 require(r['status'] in ['published','changed','cancelled','expired'],'Unsupported status')
 if r['published']:validdate(r['published'])
 if r.get('starts'):
  validdate(r['starts'])
  require(r['starts']<=r['date']<=r['expires'][:10],'Invalid notice interval')
def js(name,const,obj):Path(name).write_text('const '+const+' = '+json.dumps(obj,ensure_ascii=False)+';\n',encoding='utf8')
hubs=read(Path('launch-content.json'))
require(set(hubs)=={'sources','scholarships','corrections'},'Invalid launch content groups')
for key,rows in hubs.items():
 require(isinstance(rows,list),'Invalid launch list')
 require(len({r['title'] for r in rows})==len(rows),'Duplicate guidance title')
 for row in rows:
  require(all(isinstance(row.get(k),str) and row[k].strip() for k in ('title','scope','kind','url','checked')),'Incomplete guide reference')
  if row['url']!='https://www.pulibrary.edu.pk/':official(row['url'])
  validdate(row['checked'])
  if key=='scholarships':
   require(row.get('eligibility') in ('Undergraduate','Graduate','Unspecified'),'Invalid scholarship level')
   if row.get('deadline'):validdate(row['deadline'])
   else:require(row.get('status') in ('Deadline not verified','Reference only'),'Unknown deadline cannot be open')
  if key=='corrections':validdate(row['date'])
js('hub-data.js','HUB10',hubs)
js('approved.js','DATA9',dict(refs=refs,posts=feed))
fields=('code','name','campus','campuses','modes','aliases','department','faculty','departmentUrl','degreeLevel')
js('search-index.js','PU_WALY_PROGRAMS',[{k:x[k] for k in fields} for x in ps])
js('notices.js','PU_NOTICES',[r for r in notices if r['status']=='published'])
assets=[x for x in read(Path('public-files.json')) if x not in styles[2:] or x=='community.css']+['pu-waly.css']
require(all(re.fullmatch(r'[a-zA-Z0-9.-]+\.(?:js|css|webmanifest|html|svg|png|woff2|ttf)',n) and not Path(n).is_symlink() for n in assets),'Unsafe asset')

sw=Path('worker.template').read_text(encoding='utf8')
digest=hashlib.sha256(sw.encode())
for path in assets:
 digest.update(path.encode());digest.update(Path(path).read_bytes())
Path('sw.js').write_text(sw.replace('__FILES__',json.dumps([n for n in assets if not n.startswith('share-')])).replace('__BUILD__',digest.hexdigest()[:16]),encoding='utf8')
print('Offline assets',len([n for n in assets if not n.startswith('share-')]),'Notices',len(notices))
import shutil
out=Path('dist')
if out.exists():
 if not (out/'.generated').exists():raise ValueError('Use an empty build location')
 shutil.rmtree(out)
(out/'programs').mkdir(parents=True)
(out/'.generated').touch()
for f in assets+['sw.js','robots.txt','_headers','dm-sans-OFL.txt','space-grotesk-OFL.txt']+(['sitemap.xml'] if base else []):shutil.copyfile(f,out/f)
for p in ps:
 f=Path('programs',p['code']+'.html')
 shutil.copyfile(f,out/f)
