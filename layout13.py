"""Shared V13 public layout and build integration. Legacy feature markup is preserved."""
import html, json, shutil, re, hashlib, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "frontend13"

ICONS = {
 "home": '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 "compass": '<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
 "graduate": '<path d="m2 10 10-6 10 6-10 6-10-6zM6 12v6c3 3 9 3 12 0v-6M22 10v7"/>',
 "calc": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1m6 0h1m-8 4h1m6 0h1"/>',
 "book": '<path d="M4 5c3-1 5-.5 8 2 3-2.5 5-3 8-2v14c-3-1-5-.5-8 2-3-2.5-5-3-8-2zM12 7v14"/>',
 "campus": '<path d="m3 8 9-5 9 5v2H3zM5 13v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
 "bell": '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
 "users": '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m2-15a3 3 0 0 1 0 6m0 3a5 5 0 0 1 4 5v1"/>',
 "briefcase": '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>',
 "bookmark": '<path d="M6 3h12v18l-6-4-6 4z"/>',
 "search": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 "arrow": '<path d="M4 12h15m-6-6 6 6-6 6"/>',
 "external": '<path d="M14 3h7v7m0-7-9 9m8 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5"/>',
 "menu": '<path d="M4 6h16M4 12h16M4 18h16"/>',
 "close": '<path d="m6 6 12 12M18 6 6 18"/>',
 "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 "moon": '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
 "monitor": '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
 "help": '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1.5-1 2.5m0 2.5h.01"/>',
 "check": '<path d="m5 12 4 4L19 6"/>',
 "chevron": '<path d="m9 18 6-6-6-6"/>',
 "pin": '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
 "file": '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h6"/>',
 "shield": '<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/>',
 "filter": '<path d="M4 7h16M7 12h10m-7 5h4"/><circle cx="8" cy="7" r="1.5" fill="currentColor"/>'
}
def icon(name):
 return f'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>'
def nav(label,link,key,active):
 return f'<a class="nav-item{" is-active" if key==active else ""}" {"aria-current=page" if key==active else ""} href="{link}">{icon(key)}<span>{label}</span></a>'
GROUPS=[
 ("Explore", [("Home","index.html","home"),("Find a program","explore13.html","compass"),("Admission guide","admission-guide.html","graduate"),("Merit calculator","calculator.html","calc"),("Admission planner","planner.html","file")]),
 ("Student life", [("Resource library","library13.html","book"),("Student tools","student.html","filter"),("Campus life","campus.html","campus"),("Opportunities","opportunities.html","briefcase"),("Updates","updates.html","bell")]),
 ("Community", [("Student community","network.html","users"),("Saved guidance","me.html","bookmark"),("Guidance centre","hubs.html","help")])
]
def shell(page,title,body,*,head=None,main=None,attrs="",extra="",base="",canonical="",credit=False,skip_target=""):
 groups="".join(f'<div class="nav-group"><p>{label}</p>{"".join(nav(*x,page) for x in links)}</div>' for label,links in GROUPS)
 bottom="".join(f'<a {"aria-current=page" if key==page else ""} href="{href}">{icon(key)}<span>{label}</span></a>' for label,href,key in [("Home","index.html","home"),("Programs","explore13.html","compass"),("Merit","calculator.html","calc"),("Community","network.html","users")])
 if head is None:
  head=f'<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Independent student guidance for Punjab University."><title>{html.escape(title)} | PU Waly</title><link rel="icon" href="icon.svg"><link rel="manifest" href="manifest.webmanifest"><script src="notices.js" defer></script>'
  if not base:head+='<meta name="robots" content="noindex,nofollow">'
  if canonical:head+=f'<link rel="canonical" href="{html.escape(canonical,quote=True)}">'
  main=f'<main id="main" tabindex="-1">{body}</main>'
  attrs='class="v13"'
 else:
  attrs=attrs.strip()
  attrs=re.sub(r'class="([^"]*)"',lambda m:'class="'+m[1]+' v13"',attrs) if 'class="' in attrs else attrs+' class="v13 layout10"'
  head=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>', '', head, flags=re.I)
  head+='<link rel="stylesheet" href="pu-waly.css">'
  main=re.sub(r'<main\b([^>]*)>',lambda m:'<main'+m[1]+('' if 'tabindex=' in m[1] else ' tabindex="-1"')+('' if 'id=' in m[1] else ' id="main"')+'>',main,count=1)
  head+='<link rel="stylesheet" href="tools13.css">'
 main_id=re.search(r'<main\b[^>]*?\sid="([^"]+)"',main).group(1)
 head=head.replace('<script src="theme13.js"></script>','')
 head+='<script src="theme13.js"></script><link rel="stylesheet" href="ui13.css"><script defer src="catalogue13-data.js"></script><script defer src="resources13-data.js"></script><script defer src="app13.js"></script>'
 return f'''<!doctype html>
<html lang="en"><head>{head}</head>
<body {attrs} data-page="{page}"><a href="{skip_target}#{main_id}" class="skip">Skip to content</a><div class="scrim" id="scrim" hidden></div>
<aside class="sidebar" id="sidebar" aria-label="Platform navigation">
 <div class="side-brand"><a class="brand" href="index.html"><img class="logo132" src="logo.png" alt="PU Waly" width="116" height="61"></a><button class="iconbtn side-close" id="close-menu" aria-label="Close menu">{icon("close")}</button></div>
 <nav class="main-nav" aria-label="Main navigation">{groups}</nav>
 <div class="side-bottom"><span class="sr-only" lang="ur">آزاد طلبہ کمیونٹی</span><button id="lang6" class="language-toggle" type="button" lang="ur">اردو · جزوی</button><div class="side-help">{icon("help")}<div><b>Need a hand?</b><p>Find guidance &amp; official next steps.</p><a href="me.html#ask">Ask PU Waly {icon("arrow")}</a></div></div><a class="official" href="https://pu.edu.pk/" target="_blank" rel="noopener">Official PU website {icon("external")}</a></div>
</aside>
<div class="workspace">
<header class="topbar"><div class="top-left"><button class="iconbtn mobile-menu" id="open-menu" aria-label="Open navigation" aria-controls="sidebar" aria-expanded="false">{icon("menu")}</button><a class="mobile-brand brand" href="index.html" aria-label="PU Waly"><img class="logo132" src="icon.svg" alt="PU Waly" width="44" height="44"></a><span class="breadcrumb">PU Waly <span>/</span> {html.escape(title)}</span></div>
<div class="top-actions"><button class="top-search" id="open-search" aria-label="Search PU Waly">{icon("search")}<span>Search anywhere...</span><kbd><span class="ctrl-key">Ctrl</span> K</kbd></button>
<button class="iconbtn" id="theme-toggle" aria-label="Change color theme" title="Change color theme">{icon("monitor")}</button><a class="iconbtn top-alert" href="updates.html" aria-label="Updates">{icon("bell")}<span id="counter6" class="alert-count"></span></a><a class="help-btn" id="ask9" href="me.html#ask" aria-label="Ask PU Waly">{icon("help")} <span>Ask PU Waly</span></a></div></header>
<div id="offline10" class="offline13" role="status" hidden>Offline · saved information may be outdated. Reconnect to verify the original PU source.</div><div class="page-content"> {main}
<footer class="footer"><div class="footer-main"><div><a class="brand footer-brand" href="index.html"><img class="logo132" src="logo.png" alt="PU Waly" width="116" height="61"></a><p>Free guidance for the PU student community.</p></div><div class="foot-links"><a href="about.html">About</a><a href="hubs.html#sources">Sources</a><a href="hubs.html#privacy">Privacy</a><a href="network.html#report">Corrections</a><a href="network.html#rules">Terms &amp; safety</a><a href="https://www.instagram.com/pu_waly/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://wa.me/923452147567" target="_blank" rel="noopener noreferrer">WhatsApp · shares your number</a></div></div><div class="footer-small"><span>Free, independent student guidance. Unaffiliated with Punjab University. Confirm changing requirements and deadlines with PU.</span><span>© 2026 PU Waly</span></div>{("<p class=photo-credit>Campus photo: <a href=https://commons.wikimedia.org/wiki/File:PU_Old_Campus.jpg>Hafizabadi</a> · <a href=https://creativecommons.org/licenses/by-sa/4.0/>CC BY-SA 4.0</a> · cropped and adjusted for display.</p>" if credit else "")}</footer>
</div>
</div>
<nav class="bottom-nav" aria-label="Quick navigation">{bottom}<button id="bottom-menu" aria-controls="sidebar" aria-expanded="false">{icon("menu")}<span>More</span></button></nav>
<a class="whatsapp13" href="https://wa.me/923452147567" target="_blank" rel="noopener noreferrer" aria-label="Contact PU Waly on WhatsApp for free guidance" title="WhatsApp · free guidance"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.9 7.4L3 20.5l1.4-4.4A8.5 8.5 0 1 1 20.5 11.7Z"/><path d="M8 7.5Q6 9 9 13T16 16L17 14L14 12.5L13 13.5Q11 12.5 10 10.5L11 9.5L9.5 7Z"/></svg><span>WhatsApp</span></a>
<dialog id="search-dialog" class="search-dialog" aria-labelledby="search-title"><div class="dialog-head"><h2 id="search-title">Search PU Waly</h2><button class="iconbtn" id="close-search" aria-label="Close search">{icon("close")}</button></div><label class="dialog-input">{icon("search")}<input id="global-query" placeholder="Search programs, papers or guides…" aria-label="Search programs, papers or guides" autocomplete="off"></label><div id="global-results" class="search-results" aria-live="polite"></div><div class="dialog-hint"><a class="text-link" id="advanced-search" href="guidance.html">Detailed guidance search (fees, eligibility &amp; merit) →</a></div></dialog>
{extra}</body></html>'''
def feature(icon_name,title,desc,href,tag=""):
 return f'<a class="feature" href="{href}"><div class="feature-top"><span class="feature-icon {icon_name}">{icon(icon_name)}</span>{icon("arrow")}</div><div><h3>{title}</h3><p>{desc}</p></div>{f"<span class=feature-tag>{tag}</span>" if tag else ""}</a>'
def home():
 return f'''
<span id="journey" hidden></span><span id="admissions" hidden></span><span id="community" hidden></span><span id="library" hidden></span><span id="updates" hidden></span><span id="tools" hidden></span><span id="campus" hidden></span><span id="careers" hidden></span><noscript><p class="noscript13">Enable JavaScript for search and calculators. <a href="sitemap.html">Browse programmes</a> · <a href="https://pu.edu.pk/home/admission_notices">Official admissions notices</a>.</p></noscript><div id="notice-slot13" hidden></div><section class="hero reveal"><div class="hero-copy"><div class="hero-label"><span></span> Guiding Applicants. Connecting Students.</div><h1>Your PU journey.<br> <em>Made simpler.</em></h1><p>Free, independent guidance for admissions, programs and campus life.</p><form class="hero-search" id="hero-form" action="explore13.html"><label class="hero-field">{icon("search")}<input name="q" id="hero-query" aria-label="Search for a program" placeholder="Try BSCS, BBA or Psychology" autocomplete="off"></label><button type="submit">Find programs {icon("arrow")}</button></form><div class="suggestions"><span>Popular</span><a href="explore13.html?q=BSCS">BSCS</a><a href="explore13.html?q=BBA">BBA</a><a href="explore13.html?q=Psychology">Psychology</a></div></div><div class="hero-photo"><img src="campus.jpg" width="960" height="720" alt="Historic Arts College building and gardens, Allama Iqbal Campus, Lahore"><div class="photo-caption">{icon("pin")} Allama Iqbal Campus <a aria-label="Photo credit and license" href="https://commons.wikimedia.org/wiki/File:PU_Old_Campus.jpg" title="Photo by Hafizabadi, CC BY-SA 4.0">↗</a></div></div></section>
<section class="journey reveal"><div class="section-head"><div><h2>What brings you here?</h2></div><div class="segmented" role="group" aria-label="Student journey"><button type="button" data-journey="applicant" aria-pressed="true">I’m applying</button><button type="button" data-journey="student" aria-pressed="false">I’m a student</button></div></div>
<div class="feature-grid" id="applicant-cards">
{feature("graduate","Admission guide","Understand eligibility, tests and next steps.","admission-guide.html")}
{feature("calc","Check my merit","Estimate merit for selected programs and compare past lists.","calculator.html")}
{feature("compass","Program explorer","Find courses by campus, level and shift.","explore13.html")}
</div><div class="feature-grid" id="student-cards" hidden>
{feature("book","Past papers","Browse official subject archives and resources.","library13.html?category=papers12")}
{feature("campus","Campus life","Find facilities, transport and student services.","campus.html")}
{feature("briefcase","Opportunities","Find career guidance and published schemes.","opportunities.html")}
</div></section>
<section class="lower-grid reveal"><div class="panel"><div class="panel-head"><div><h2>Student essentials</h2></div><a class="text-link" href="library13.html">Browse library {icon("arrow")}</a></div>
<div class="essentials">
{''.join(f'<a href="{href}"><span class="mini-icon {ic}">{icon(ic)}</span><span>{label}<small>{desc}</small></span>{icon("chevron")}</a>' for ic,label,desc,href in [('book','Past papers','Official archives','library13.html?category=papers12'),('graduate','Entry test','Preparation and official guidance','entry-test.html'),('file','Fees & eligibility','Check published information','planner.html#fees'),('campus','Campus directory','Departments and contacts','contacts.html')])}
</div></div><div class="panel update-panel"><div class="panel-head"><div><h2>Stay in the loop</h2><p>Check dates and changes at the source.</p></div><span class="mini-icon bell">{icon("bell")}</span></div><div class="update-note">{icon("shield")}<div><b>Guidance you can trace</b><p>Admissions and deadlines can change. Always confirm on the official PU notice.</p></div></div><a class="outline-button" href="updates.html">View published updates {icon("arrow")}</a><a class="text-link official-link" href="https://pu.edu.pk/home/admission_notices" target="_blank" rel="noopener">Official admission notices {icon("external")}</a></div></section>'''
def programs():
 return f'''<section class="directory-intro reveal"><a class="text-link" href="index.html">Home {icon("chevron")}</a><h1>Find a program.</h1><p>Browse the Punjab University catalogue by campus, degree level and shift. Confirm intake and requirements with PU.</p></section>
<section class="directory-tools reveal"><label class="directory-query">{icon("search")}<input id="program-query" placeholder="Try BSCS, LLB, or a department…" aria-label="Search programs"></label><div class="filters"><label>Campus<select id="campus-filter"><option value="">All campuses</option></select></label><label>Degree level<select id="level-filter"><option value="">All levels</option></select></label><label>Shift<select id="shift-filter"><option value="">All shifts</option></select></label><button id="reset-programs" class="outline-button" type="button">Clear filters</button></div></section>
<div class="results-head"><p id="program-count" aria-live="polite">Loading catalogue…</p><a class="text-link" href="programs.html">Advanced filters {icon("arrow")}</a></div><div id="program-grid" class="result-grid"></div><div class="pagination" id="program-pagination"></div><noscript><p><a href="sitemap.html">Browse all program pages without JavaScript.</a></p></noscript>'''
def library():
 return f'''<section class="directory-intro reveal"><a class="text-link" href="index.html">Home {icon("chevron")}</a><h1>Your resource library.</h1><p>Find official archives, student services and practical guidance in one place.</p></section><section class="directory-tools reveal"><label class="directory-query">{icon("search")}<input id="resource-query" placeholder="Search past papers, scholarships, transport…" aria-label="Search resources"></label><div class="filter-chips" id="resource-filters" aria-label="Resource category"></div></section><div class="results-head"><p id="resource-count" aria-live="polite">Loading resources…</p><a class="text-link" href="directory.html">Full source directory {icon("arrow")}</a></div><div id="resource-grid" class="result-grid"></div><p class="muted library-note">Archive links can contain multiple papers or sessions. Check the official source for availability, eligibility and changes.</p><noscript><p><a href="directory.html">Browse the official source directory.</a></p></noscript>'''
PAGES={
 "admission-guide.html":("graduate","Admission guide"),
 "admissions.html":("graduate","Admission notices"),
 "calculator.html":("calc","Merit calculator"),
 "campus.html":("campus","Campus life"),
 "contacts.html":("campus","Department contacts"),
 "entry-test.html":("graduate","Entry test"),
 "hubs.html":("help","Guidance centre"),
 "me.html":("bookmark","My PU Waly"),
 "network.html":("users","Student community"),
 "opportunities.html":("briefcase","Opportunities"),
 "planner.html":("file","Admission planner"),
 "program.html":("compass","Program details"),
 "programs.html":("compass","Advanced program filters"),
 "resources.html":("book","University documents"),
 "directory.html":("book","Official resource directory"),
 "student.html":("filter","Student tools"),
 "updates.html":("bell","University updates"),
 "about.html":("users","About PU Waly"),
 "guidance.html":("help","Detailed guidance search"),
 "sitemap.html":("compass","All programs"),
 "404.html":("","Page not found")
}

def migrate(path,from_html):
    src=from_html
    head_match=re.search(r'<head>(.*?)</head>',src,re.S|re.I)
    body_match=re.search(r'<body\b([^>]*)>(.*?)</body>',src,re.S|re.I)
    if not head_match or not body_match:raise ValueError("Missing document shell in "+str(path))
    head=head_match[1]; attrs=body_match[1]; content=body_match[2]
    main_match=re.search(r'<main\b[^>]*>.*?</main>',content,re.S|re.I)
    if not main_match:raise ValueError("Missing main content in "+str(path))
    main=main_match[0]
    # Preserve the anchor placeholders and feature scripts, in source order.
    before=content[:main_match.start()];after=content[main_match.end():]
    tails="".join(re.findall(r'<script\b[^>]*>.*?</script>',before+after,re.S|re.I))
    # Anchor IDs outside main originally acted as routes. Keep only the explicit empty placeholders.
    anchors="".join(re.findall(r'<span\b[^>]*\bhidden\b[^>]*\bid="[^"]+"[^>]*>\s*</span>',before+after,re.S|re.I))
    # The dashboard shell provides a single navbar, help link and consistent footer.
    page,title=PAGES.get(path.name,("compass","Program details"))
    if path.parent.name=="programs":page,title="compass","Program details"
    if anchors: main=main.replace('>', '>'+anchors,1)
    # Legacy fragment IDs must remain available. SVG markup stays untouched.
    return shell(page,title,"",head=head,main=main,attrs=attrs,extra=tails,skip_target=("programs/"+path.name if path.parent.name=="programs" else ""))

def apply(out,base="",community_enabled=False):
    out=Path(out)
    prior=(out/"index.html").read_text(encoding="utf8")
    # The advanced contextual search remains available; the V13 homepage is the default route.
    (out/"guidance.html").write_text(prior,encoding="utf8")
    for path in sorted(out.rglob("*.html")):
        if path.name=="index.html":continue
        src=path.read_text(encoding="utf8")
        if path.name=="guidance.html":
            if base:
                src=re.sub(r'<link rel="canonical" href="[^"]+">',f'<link rel="canonical" href="{html.escape(base+"/guidance.html",quote=True)}">',src)
            src=src.replace('<title>PU Waly · Independent Punjab University community</title>','<title>Detailed guidance search | PU Waly</title>')
        path.write_text(migrate(path,src),encoding="utf8")
    for filename,page,title,body in [("index.html","home","Home",home()),("explore13.html","compass","Programs",programs()),("library13.html","book","Resource library",library())]:
        canonical=base+("/" if filename=="index.html" else "/"+filename) if base else ""
        (out/filename).write_text(shell(page,title,body,base=base,canonical=canonical,credit=filename=="index.html"),encoding="utf8")
    for file in ("campus.jpg","ui13.css","tools13.css","app13.js","theme13.js"):
        shutil.copyfile(SRC/file,out/file)
    # Keep the original validated catalogue and share a separate compact global search index.
    text=(out/"search-index.js").read_text(encoding="utf8").replace("const PU_WALY_PROGRAMS =", "const CATALOGUE13 =",1)
    (out/"catalogue13-data.js").write_text(text,encoding="utf8")
    directory=json.loads((out.parent/"directory.json").read_text(encoding="utf8"))
    (out/"resources13-data.js").write_text("const RESOURCES13 = "+json.dumps(directory,ensure_ascii=False)+";\n",encoding="utf8")
    if base:
        for path in out.rglob("*.html"):
            s=path.read_text(encoding="utf8")
            url=html.escape(base+"/" + ("" if path.name=="index.html" else path.relative_to(out).as_posix()))
            s=re.sub('<meta property="og:url"[^>]*>', '',s)
            extra=f'<meta property="og:url" content="{url}">'
            if 'property="og:image"' not in s:extra+=f'<meta property="og:image" content="{html.escape(base)}/share-card.png">'
            if 'property="og:title"' not in s:extra+='<meta property="og:title" content="'+re.search(r"<title>(.*?)</title>",s,re.S)[1]+'">'
            path.write_text(s.replace('</head>',extra+'</head>'),encoding="utf8")
    legacy_css=out/"pu-waly.css"
    legacy_css.write_text("@layer legacy {\n"+legacy_css.read_text(encoding="utf8")+"\n}\n",encoding="utf8")
    # Add the three new routes to the production sitemap and cache only public output.
    if base and (out/"sitemap.xml").is_file():
        f=out/"sitemap.xml"
        xml=f.read_text(encoding="utf8")
        f.write_text(xml.replace("</urlset>","".join('<url><loc>'+html.escape(base+"/"+x)+'</loc></url>\n' for x in ["guidance.html","explore13.html","library13.html"])+"</urlset>"),encoding="utf8")
    # Apply the runtime feature marker before deriving the cache version.
    if community_enabled:
        page=out/"network.html"
        page.write_text(page.read_text(encoding="utf8").replace("</head>",'<meta name="community-api" content="enabled"></head>'),encoding="utf8")
    # Keep scope visible in the card copy. Animate only the selected segment.
    with (out/"ui13.css").open("a",encoding="utf8") as css:
        css.write("""
.journey .segmented{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));background:var(--line);border-radius:28px;padding:4px;isolation:isolate;max-width:100%}
.journey .segmented button{position:relative;min-height:44px;border-radius:24px;color:var(--text);background:transparent;padding:6px 12px}
.journey .segmented button[aria-pressed=true]{color:#102344;background:#ffda74}
.journey .segmented button:focus-visible{outline:3px solid var(--text);outline-offset:2px}
@supports selector(:has(*)){
.journey .segmented::before{content:"";position:absolute;inset-block:4px;inset-inline-start:4px;width:calc(50% - 4px);background:#ffda74;border-radius:24px;transition:inset-inline-start .22s ease}
.journey .segmented:has(button:last-child[aria-pressed=true])::before{inset-inline-start:50%}
.journey .segmented button[aria-pressed=true]{background:transparent}
}
@media(prefers-reduced-motion:reduce){.journey .segmented::before,.journey .segmented button{transition:none}}
""")
    if base=="https://puwaly.netlify.app":
        descriptions={
          "index":"Explore Punjab University Lahore programs, admission steps, merit estimates and campus resources with PU Waly, a free independent student community.",
          "explore13":"Find Punjab University programs by campus, qualification and shift. Check entry requirements and follow links to official PU sources.",
          "library13":"Browse Punjab University past papers, course outlines and study resources by subject and session."
        }
        descriptions.update({
            "404":"This PU Waly page could not be found. Return to the homepage or browse Punjab University programs.",
            "sitemap":"Browse the full PU Waly directory of Punjab University programs and open individual program guides.",
            "network":"Find lost items, share a student experience and browse moderated Punjab University community resources.",
            "student":"Use the GPA calculator and find PU date sheets, calendars, bus routes and student resources.",
            "calculator":"Estimate your Punjab University admission aggregate for supported programs and compare available historical merit lists.",
            "guidance":"Search independent PU Waly guidance on eligibility, program fees, merit and official Punjab University resources."
        })
        titles={"student":"Student Tools, GPA Calculator and Date Sheets | PU Waly","calculator":"Punjab University Merit Calculator | PU Waly","about":"About PU Waly | Independent Student Community"}
        script=out/"script.js"
        js=script.read_text(encoding="utf8")
        script.write_text(js.replace("function setProgramMeta(program){","function setProgramMeta(program){\n  if(document.getElementById('programDetail')?.dataset.id)return;"),encoding="utf8")
        for path in out.rglob("*.html"):
            page=path.read_text(encoding="utf8")
            if path.parent==out and path.stem in descriptions:
                page=page.replace("Independent student guidance for Punjab University.",descriptions[path.stem])
            if path.parent==out and path.stem in titles:
                page=re.sub(r"<title>.*?</title>",lambda m:"<title>"+titles[path.stem]+"</title>",page)
            if path.parent==out and path.stem in ("network","program"):
                fallback="Student community" if path.stem=="network" else "Program details"
                page=re.sub(r"<main\b[^>]*>",lambda m:m[0]+"<h1>"+fallback+"</h1>",page,count=1)
            desc=descriptions.get(path.stem)
            if path.parent.name=="programs":
                label=html.unescape(re.search(r"<title>(.*?)</title>",page)[1]).split(" | PU Waly")[0]
                desc=label+". Check Punjab University program details and confirm current requirements with PU."
            if desc:
                page=re.sub(r'<meta (?:name="description"|property="og:description")[^>]*>',"",page)
                value=html.escape(desc,quote=True)
                page=page.replace("</head>",f'<meta name="description" content="{value}"><meta property="og:description" content="{value}"></head>')
            if path==out/"index.html":
                page=page.replace("<title>Home | PU Waly</title>","<title>PU Waly | Punjab University Lahore Admissions, Merit &amp; Programs</title>")
                page=page.replace('property="og:title" content="Home | PU Waly"', 'property="og:title" content="PU Waly | Punjab University Lahore Admissions, Merit &amp; Programs"')
                page=page.replace("</head>",'<meta name="google-site-verification" content="n0r4Is9FRAOl0RGDcwexhOfcr7iBgNOi-5ZHd8axsvo"></head>')
            page=re.sub(r'(<(?:link rel="canonical" href|meta property="og:url" content)="https://puwaly[.]netlify[.]app/[^"]+)[.]html"',r'\1"',page)
            page=re.sub(r'<meta property="og:title"[^>]*>',"",page)
            title=re.search(r"<title>(.*?)</title>",page)[1]
            page=page.replace("</head>",f'<meta property="og:title" content="{title}"></head>')
            path.write_text(page,encoding="utf8")
        sitemap=out/"sitemap.xml"
        sitemap.write_text(sitemap.read_text(encoding="utf8").replace(".html</loc>","</loc>"),encoding="utf8")
    worker=(out.parent/"worker.template").read_text(encoding="utf8")
    assets=sorted(p.name for p in out.iterdir() if p.is_file() and p.suffix in {".html",".js",".css",".ttf",".png",".svg",".jpg",".webmanifest"} and p.name!="sw.js")
    digest=hashlib.sha256(worker.encode())
    for name in assets:
        digest.update(name.encode());digest.update((out/name).read_bytes())
    worker=worker.replace("'hub-data.js'].includes(path)","'hub-data.js','resources13-data.js'].includes(path)")
    (out/"sw.js").write_text(worker.replace("__FILES__",json.dumps([x for x in assets if not x.startswith("share-")])).replace("__BUILD__",digest.hexdigest()[:16]),encoding="utf8")
    print("V13 layout applied to",len(list(out.rglob("*.html"))),"public pages.")
