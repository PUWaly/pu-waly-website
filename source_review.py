"""Local source-review dashboard. Reads public data only, never contacts PU or posts anything."""
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from html import escape
from urllib.parse import urlsplit
import argparse, json, webbrowser, re

ROOT=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--as-of',type=date.fromisoformat,default=datetime.now(timezone(timedelta(hours=5))).date())
parser.add_argument('--open',action='store_true',help='Open the locally generated dashboard in your browser')
args=parser.parse_args()
now=args.as_of
def read(name):return json.loads((ROOT/name).read_text(encoding='utf8'))
catalogue=json.loads((ROOT/'programs-data.js').read_text(encoding='utf8').split(' = ',1)[1].strip().rstrip(';'))
refs=read('references.json')
notices=read('notices.json')
posts=read('published.json')
audit={(x['source'],x['name']):x for x in read('audit-420.json')} if (ROOT/'audit-420.json').exists() else {}
rows=[]
def record(kind,name,url,checked,scope,limit,expiry=None,publication=None,state='published'):
    flags=[]
    proof=audit.get((url,name))
    if proof and kind in ('Resource / fee review','Indexed resource'):
        if proof['result'].startswith('Directory only'):flags.append('Use directory · PDF unavailable')
        else:checked=proof['attempted']
    try:
        age=(now-date.fromisoformat(checked)).days
        if age<0:flags.append('Future review date')
        elif age>limit:flags.append('Review due')
    except (ValueError,TypeError):
        flags.append('Checked date missing')
    try:
        u=urlsplit(url or '')
        if u.scheme!='https' or not u.hostname:flags.append('Source missing / invalid')
    except ValueError:
        flags.append('Source missing / invalid')
    if not scope:flags.append('Scope missing')
    if state!='published':flags.append(state.capitalize()+' · withheld')
    if expiry:
        try:
            if date.fromisoformat(expiry[:10])<now:flags.append('Expired / archive')
        except ValueError:flags.append('Expiry invalid')
    if kind in ('Notice','Exact list','Editorial listing') and not publication:flags.append('Publication date unrecorded')
    rows.append(dict(kind=kind,name=name,url=url,checked=checked,scope=scope or 'Unspecified',expiry=expiry or '—',flags=flags))
for r in read('directory.json'):
    record('PU resources',r['title'],r['url'],r['checked'],r['scope'],7 if r['deadline'] else 30,r['deadline'])
for p in catalogue:
    record('Programme',p['name']+' · '+p['code'],p.get('source'),p.get('lastVerified'),
          p.get('campus','')+' · '+', '.join(p.get('modes',[])),30)
for k,u in refs['sources'].items():
    record('Reference',k,u,refs.get('checked'),'Reference directory / publication; check applicable session',30)
for f in refs['formulas']:
    record('Formula',f[0],refs['sources']['rules']+'#page='+str(f[7]),refs.get('checked'),
           ' · '.join(str(x) for x in f[:5]),30)
for x in refs['cutoffs']:
    record('Exact list',x['program']+' · '+str(x['score'])+'%',x.get('url'),x.get('checked'),
           ' · '.join(x.get(k,'') for k in ['session','level','campus','shift','category','round']),180,publication=x.get('published'))
for n in notices:
    record('Notice',n['en'],n.get('url'),n.get('checked'),(n.get('session') or '')+' · '+(n.get('campus') or ''),7,n.get('expires'),n.get('published'),n.get('status','unknown'))
for p in posts:
    if p.get('kind')=='experience':continue
    record('Editorial listing',p.get('title','Untitled'),p.get('source'),p.get('checked'),
           ' · '.join(str(p.get(k) or '') for k in ['kind','session','campus','organizer']),7,p.get('expires'),p.get('published'),p.get('status','unknown'))
def jsrows(name):
    p=ROOT/name
    if not p.exists():return []
    return json.loads(p.read_text(encoding='utf8').split(' = ',1)[1].strip().rstrip(';'))
for c in jsrows('contacts-data.js'):
    record('Contact',c['department'],c.get('sourceUrl'),c.get('verifiedDate') or c.get('lastVerified'),c.get('faculty') or 'PU contact',30)
for c in jsrows('opportunities-data.js'):
    record('Opportunity',c['title'],c.get('officialSource'),c.get('lastVerified'),c.get('category'),7)
if (ROOT/'launch-content.json').exists():
    h=read('launch-content.json')
    for c in h['sources']+h['scholarships']+h['corrections']:
        record('Guide reference',c['title'],c['url'],c['checked'],c['scope'],30,c.get('deadline'))
# Source-level review, not sufficient to validate each individual amount or resource.
for name,url,scope in [
 ('Fee groups','https://pu.edu.pk/downloads/Dues-Fee-Schedule-for-the-Year-2026-27.pdf','2026–27 selected Lahore undergraduate fee groups'),
 ('Past papers','https://pu.edu.pk/page/show/Past-Papers.html','Directory; individual links require manual review'),
 ('Course outlines','https://pu.edu.pk/page/show/course_outline.html','Directory; confirm cohort and institution'),
 ('Results archive','https://pu.edu.pk/home/results/','Directory; never collect individual results'),
 ('Date sheets','https://pu.edu.pk/home/datesheets','Directory; confirm revised notices')]:
    record('Resource / fee review',name,url,None,scope,7)
study=jsrows('student-data.js')
if isinstance(study,dict):
    for kind,items in study.items():
        for scope,title,url in items:
            record('Indexed resource',title,url,None,kind+' · '+scope,30)
fee_file=ROOT/'planner-data.js'
if fee_file.exists():
    for name in re.findall(r"^\s*band\('([^']+)'",fee_file.read_text(encoding='utf8'),re.M):
        record('Fee band',name,'https://pu.edu.pk/downloads/Dues-Fee-Schedule-for-the-Year-2026-27.pdf','2026-12-22','2026–27 · confirm cohort, programme, campus and shift',30)
def e(x):return escape(str(x or ''),quote=True)
def table(r):
    try:
        u=urlsplit(r['url'] or '')
        anchor='<a href="'+e(r['url'])+'" target="_blank" rel="noopener noreferrer">Open public source ↗</a>' if u.scheme=='https' and u.hostname else 'Missing source'
    except ValueError:anchor='Invalid source'
    return '<tr data-kind="'+e(r['kind'])+'" data-flag="'+('yes' if r['flags'] else 'no')+'"><td>'+e(r['kind'])+'</td><td>'+e(r['name'])+'<br>'+anchor+'</td><td>'+e(r['scope'])+'</td><td>'+e(r['checked'] or 'Missing')+'</td><td>'+e(r['expiry'])+'</td><td>'+e(' · '.join(r['flags']) or 'Within suggested review window')+'</td></tr>'
count=sum(bool(r['flags']) for r in rows)
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PU Waly · Local source review</title><style>
body{margin:0;background:#f3f6fa;color:#10264e;font:15px/1.5 system-ui,sans-serif}header{background:#0a2048;color:white;padding:24px max(16px,5vw)}main{max-width:1200px;margin:auto;padding:20px}h1{margin:6px 0}section{background:white;padding:18px;margin:14px 0;border:1px solid #dbe4ef;border-radius:12px}label{display:block;margin:8px 0}input,select{font:inherit;padding:8px;max-width:100%}table{border-collapse:collapse;width:100%;min-width:850px}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #dbe4ef;padding:10px}a{color:#174f92}tr[data-flag=yes] td:last-child{color:#8d4c0a}.scroll{overflow:auto}button{font:inherit}*:focus-visible{outline:3px solid #c28400;outline-offset:2px}</style></head><body>
<header><strong>PU WALY / V13.4</strong><h1>Local source review</h1><p>Owner working dashboard · manual decisions only</p></header><main>'''
page+=f'<section><h2>{len(rows)} review records · {count} with review flags</h2><p>As of {now} PKT. Suggested review intervals: notices and listings 7 days, catalogue and rules 30 days, historical exact lists 180 days. Flags are review prompts. An unrecorded publication date may simply be unavailable, and an expired historical notice may be correctly archived.</p><p>See audit-420.json for URL checks. A retrieval date does not certify every document or its applicability. All dashboard checks use bundled metadata. This dashboard has no network probe, automatic verification or publishing. Open the source, confirm its date, scope and revisions, and update the public data only after review.</p><ol><li>Check official links and correct disputed fields.</li><li>For a revised or cancelled listing, use the local editorial pipeline.</li><li>Update checked dates only after evidence review. Rebuild and test.</li></ol></section>'
page+='<section><label for="term">Find source or programme</label><input id="term" type="search"><label for="kind">Record type</label><select id="kind"><option value="">All types</option>'+''.join('<option>'+e(k)+'</option>' for k in sorted({r['kind'] for r in rows}))+'</select><label><input id="flag" type="checkbox"> Review flags only</label><p id="current" role="status"></p><div class="scroll"><table><thead><tr><th>Type</th><th>Record / source</th><th>Scope</th><th>Checked</th><th>Expiry</th><th>Review flag</th></tr></thead><tbody>'+''.join(table(r) for r in rows)+'</tbody></table></div></section>'
page+='<p>Local only. Never publish this file or the private editor queue. Public data is the allowlisted dist folder.</p></main><script>const term=document.getElementById("term"),kind=document.getElementById("kind"),flag=document.getElementById("flag");function draw(){let n=0;document.querySelectorAll("tbody tr").forEach(r=>{r.hidden=!!(kind.value&&r.dataset.kind!==kind.value||flag.checked&&r.dataset.flag!=="yes"||!r.innerText.toLowerCase().includes(term.value.toLowerCase()));if(!r.hidden)n++});document.getElementById("current").textContent=n+" matching records"}[term,kind,flag].forEach(x=>x.addEventListener("input",draw));draw()</script></body></html>'
out=ROOT/'desk.html'
out.write_text(page,encoding='utf8')
print(f'{len(rows)} records, {count} flagged. Local dashboard: {out}')
if args.open:webbrowser.open(out.as_uri())

