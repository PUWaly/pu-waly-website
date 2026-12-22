"""Shared, server-free HTML shell. Build before preview; original content stays in page templates."""
from pathlib import Path
import re
from html import escape
NAV=[('index.html','Home','صفحۂ اول'),('admission-guide.html','Admissions','داخلے'),('programs.html','Programmes','پروگرام'),('campus.html','Campus Life','کیمپس'),('updates.html','Updates','اطلاعات'),('network.html','Community','کمیونٹی')]
def nav():return ''.join(f'<a href="{u}" data-ur="{ur}">{name}</a>' for u,name,ur in NAV)
header='''<a class="skip10" href="#main-content" data-ur="مرکزی مواد پر جائیں">Skip to content</a>
<div class="utility6"><div class="container"><span class="uName">Free, independent guidance</span><div><a href="me.html#today" data-ui="me">My PU Waly</a><a href="me.html#alerts" id="bell6"><span data-ui="alerts">Alerts</span> <b id="counter6"></b></a><button id="lang6" type="button" lang="ur">اردو (جزوی)</button></div></div></div>
<header class="site-header"><div class="container nav"><a class="brand" href="index.html"><span class="brand-mark">PU</span><span><strong>PU Waly</strong><small data-ur="آزاد طلبہ کمیونٹی">Independent community</small></span></a><button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false">☰</button><nav aria-label="Main navigation">'''+nav()+'''<a href="hubs.html" data-ur="رہنمائی">Guides</a><button id="more11" type="button" aria-expanded="false" aria-controls="links11" data-ur="مزید">More ▾</button></nav><div hidden id="links11"><a href="me.html#today">My PU Waly</a><a href="me.html#alerts">Alerts</a><a href="planner.html#saved">Saved programmes</a><a href="calculator.html">Merit calculator</a><a href="calculator.html#compare9">Previous merit</a><a href="planner.html#fees">Fee guide</a><a href="entry-test.html">Entry test</a><a href="student.html#papers">Past papers</a><a href="contacts.html">Contacts</a><a href="network.html#experience">Student Experiences</a><a href="directory.html">PU resources</a><a href="about.html">About PU Waly</a></div></div></header>
<div class="trust8">Independent · Free guidance only · Unaffiliated with PU. <a href="https://pu.edu.pk/home/admission_notices">Official PU notices ↗</a> · <a href="network.html#report">Corrections</a></div>'''
footer='''<footer class="footer92 footer10"><div class="container footer-line92"><div class="footer-brand10"><strong>PU Waly</strong><p data-ur="مفت اور آزاد طلبہ رہنمائی۔ پنجاب یونیورسٹی سے وابستہ نہیں۔">Free, independent student guidance. Not affiliated with Punjab University.</p><div class="foot-essentials10"><a href="directory.html">PU resources</a><a href="about.html">About us</a><a href="hubs.html#sources" data-ur="ذرائع">Sources</a><a href="hubs.html#privacy" data-ur="رازداری">Privacy</a><a href="network.html#report" data-ur="تصحیح">Corrections</a></div></div><details><summary data-ur="وسائل اور رابطہ">Resources &amp; contact</summary><div class="footer-links92"><div><strong>Admissions</strong><a href="programs.html">Programmes</a><a href="calculator.html">Merit calculator</a><a href="planner.html#fees">Fee guide</a></div><div><strong>Campus &amp; community</strong><a href="campus.html">Campus life</a><a href="hubs.html#freshers">Freshers' guide</a><a href="network.html#experience">Student Experiences</a></div><div><strong>Information</strong><a href="resources.html">Resources</a><a href="contacts.html">PU directory</a><a href="https://pu.edu.pk/">Official PU ↗</a><a href="index.html#community">Community help</a></div></div></details></div><div class="container foot-copy10">© 2026 PU Waly · Community guidance only</div></footer>'''
def apply():
    original=Path('index.html').read_text(encoding='utf-8')
    for key,route,name in [('admission-guide','journey','Admission Guide'),('updates','updates','University updates'),('campus','campus','Campus life'),('about','about','About PU Waly')]:
        page=re.sub(r'<title>.*?</title>', '<title>'+name+' | PU Waly</title>',original,flags=re.S)
        page=page.replace('<body ',f'<body data-page11="{route}" ',1)
        page=re.sub(r'<meta name="description"[^>]*>',f'<meta name="description" content="{name} · Independent guidance from PU Waly.">',page)
        intro,links={
            'about':('Students helping students understand PU rules for free. We have no university affiliation and never take payments.',[('Official directory','https://pu.edu.pk/'),('Our sources','hubs.html#sources')]),
            'journey':('Check eligibility, test requirements and the programme application separately. Only PU accepts applications and publishes selections.',[('Admission notices','https://pu.edu.pk/home/admission_notices'),('Merit lists','https://pu.edu.pk/home/merit_lists')]),
            'campus':('Plan a campus visit, check transport and find study resources.',[('New Campus map','https://pu.edu.pk/document/fstudents/5AFC382Bd01.pdf'),('Bus routes','https://pu.edu.pk/page/show/PU-Routes-Buses.html'),('Library','https://www.pulibrary.edu.pk/')]),
            'updates':('Check the relevant university publication before acting on a date.',[('Admissions','https://pu.edu.pk/home/admission_notices'),('Exam dates','https://pu.edu.pk/home/datesheets/'),('Results','https://pu.edu.pk/home/results/')])
        }[route]
        section='<main id="community7"><article class="container section"><h1>'+name+'</h1><p>'+intro+'</p>'+''.join('<p><a href="'+url+'">'+title+' ↗</a></p>' for title,url in links)+'</article></main>'
        page=re.sub('<main id="community7">.*?</main>',lambda _:section,page,flags=re.S)
        page=re.sub('<meta property="og:title"[^>]*>',f'<meta property="og:title" content="{name} | PU Waly">',page)
        Path(key+'.html').write_text(page,encoding='utf-8')
    for path in Path('.').glob('*.html'):
        if path.name in ('desk.html','sitemap.html','404.html'):continue
        s=path.read_text(encoding='utf8')
        if '<header class="site-header">' not in s:continue
        s=re.sub(r'<a class="skip10".*?</a>\s*','',s,count=1,flags=re.S)
        s,n=re.subn(r'<div class="utility6">.*?</header>\s*<div class="trust8">.*?</div>',lambda _:header,s,count=1,flags=re.S)
        if not n:raise ValueError('No shared shell target in '+path.name)
        s=re.sub(r'<footer(?:\s[^>]*)?>.*?</footer>',lambda _:footer,s,count=1,flags=re.S)
        s=re.sub(r'<body(.*?)>',lambda m:'<body'+(m.group(1).replace(' class="pu-compact92"','') if 'pu-compact92' in m.group(1) else m.group(1))+ (' class="pu-compact92 layout10"' if 'class=' not in m.group(1).replace(' class="pu-compact92"','') else '')+'>',s,count=1)
        s=re.sub(r'<link rel="stylesheet" href="v10.css">|<script defer src="ui10.js"></script>','',s)
        s=re.sub(r'<meta property="og:image"[^>]*>','',s)
        image={'admissions.html':'admissions','calculator.html':'admissions','planner.html':'admissions','entry-test.html':'admissions','program.html':'programmes','programs.html':'programmes','contacts.html':'campus','student.html':'campus','network.html':'community','hubs.html':'guides','resources.html':'guides','opportunities.html':'guides','me.html':'guides'}.get(path.name,'card')
        s=s.replace('</head>',f'<link rel="stylesheet" href="v10.css"><script defer src="ui10.js"></script><meta property="og:image" content="share-{image}.png"></head>') if 'property="og:image"' not in s else s.replace('</head>','<link rel="stylesheet" href="v10.css"><script defer src="ui10.js"></script></head>')
        # Preserve the main IDs used by existing modules and use an in-main skip anchor.
        s=re.sub(r'<span id="main-content" tabindex="-1"></span>','',s)
        main=re.search(r'<main\b[^>]*>',s)
        if main:
            idmatch=re.search(r'\bid="([^"]+)"',main.group())
            if idmatch:s=s.replace('href="#main-content" data-ur=',f'href="#{idmatch.group(1)}" data-ur=',1)
            else:s=s[:main.start()]+main.group()[:-1]+' id="main-content" tabindex="-1">'+s[main.end():]
        # The program template's empty main is required by build.py. JS attaches a focus target instead.
        if path.name=='program.html':s=s.replace('<span id="main-content" tabindex="-1"></span>','')
        s=s.replace('</head>','<link rel="stylesheet" href="community12.css"><script defer src="community12.js"></script></head>')
        path.write_text(s,encoding='utf8')
