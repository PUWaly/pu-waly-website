(()=>{
const root=document.getElementById('community7'),{tr:t,ur,today}=PU_APP,e=escPU,pu='https://pu.edu.pk/',q=s=>root.querySelector(s);
const groups={
admissions:[t('Admissions','داخلے'),[
['Check My Merit','Select a formula and compare only exact past lists.','calculator.html'],
['Program explorer','Browse '+PU_WALY_PROGRAMS.length+' catalogue entries by campus and faculty.','programs.html'],
['Eligibility','Check requirements against the admission regulations.','planner.html#eligibility'],
['Entry test','Test categories, patterns and preparation resources.','entry-test.html'],
['Historical merit','Review 2023 and 2025 reports. Some shifts are grouped.','planner.html#merit'],
['Morning or self-supporting?','Compare published tuition and additional charges by mode.','planner.html#fees'],
['Compare programs','Place up to four programs side by side.','planner.html#compare'],
['Dates & interviews','Spring graduate schedule and department exceptions.','planner.html#calendar'],
['Application documents','Check the requirements for your application.','planner.html#documents'],
['Admission Guide','From entry test to published lists.','#journey']]],
library:[t('Academic resources','تعلیمی وسائل'),[
['Past papers','Find papers by session or semester, then match the subject code inside.','student.html#papers'],
['Course outlines','Look up your programme and check the curriculum year.','student.html#courses'],
['Library & bookmarks','Journals, study resources and saved links.','student.html#study'],
['Forms & services','Degree, migration, rechecking and result card procedures.','student.html#services'],
['Semester rules','Undergraduate assessment, attendance and grading regulations.',pu+'images/file/BS-4years/Semester%20Rules%20and%20Regulations%20for%20Undergraduate%20Studies.pdf'],
['Reading list · Sociology II','PU’s affiliated-college SOC 104 outline lists Ken Brown’s Sociology and Sociology the Essentials. Check your own course outline.',pu+'downloads/BS-4Years/Sociology/C_SOC%E2%80%90104.pdf'],
['Study collections','Community resources and university links.','resources.html'],
['GPA & CGPA','Calculate an estimate using credits and marks.','student.html#gpa'],
['Semester calendar','Check which exam schedule applies to your degree.','student.html#calendar']]],
campus:[t('Campus life','کیمپس کی زندگی'),[
['Interactive campus map','Locate selected destinations on the New Campus guide.','student.html#map'],
['Bus routes','Find a stop and check published return times.','student.html#bus'],
['Hostels','Review eligibility and accommodation guidance.','student.html#hostels'],
['Department directory','Browse programmes by department and faculty.','programs.html'],
['University contacts','Find an office before travelling to campus.','contacts.html'],
['Societies · Pioneers Media Society','Read about the student organisers of Media Fest 2.0. Ask the department about joining.',pu+'home/section/press/17673'],
['Clubs · French Department','PU’s archive lists debating, welfare and sports groups. Confirm current activity with the department.',pu+'home/section/exam/5692'],
['Cafeteria & book shops','Hailey College of Commerce lists these among its campus facilities.',pu+'page/show/HCC-Campus-Facilities.htm'],
['Events · guest lecture','Geography lecture at the Institute of Mathematics, 3 December 2026. Archive.',pu+'home/section/press/17570']]],
careers:[t('Opportunities','مواقع'),[
['Scholarships & financial aid','Look up funding sources, eligibility and deadlines.','opportunities.html'],
['Student internships','Software Engineering students can review DSE’s internship policy and process.',pu+'dse-internships/'],
['Jobs at PU','Review current recruitment notices and qualification requirements.',pu+'careers/'],
['Career counselling','Explore guidance and placement services through the CCPC.',pu+'ccpc/'],
['Free learning licences','PU’s DLSEI notice covers HEC Coursera licences. Check current availability and certificate coverage before enrolling.',pu+'page/detail/dlsei.html'],
['Workshops & seminars','Quantitative research methodology workshop from CSAS. Archive.',pu+'home/section/exam/17655']]],
updates:[t('Updates','اطلاعات'),[
['Admissions notices','Check opening dates, deadlines and revisions on PU’s list.',pu+'home/admission_notices'],
['Examination dates','Check revised date sheets for your exam.',pu+'home/datesheets'],
['Results','Look up the declaration for your programme on PU.',pu+'home/results/'],
['Scholarship calls','Check eligibility and the deadline in each source.','opportunities.html'],
['Campus news','Media Fest 2.0 concluded · 18 December 2026.',pu+'home/section/press/17673'],
['News & circulars','Check the university homepage for newer announcements.',pu]]],
tools:[t('Tools','اوزار'),[
['Check My Merit','Estimate your admission aggregate.','calculator.html'],
['Historical merit','Explore published reports by subject and year.','planner.html#merit'],
['GPA & CGPA','Try grade scenarios without saving a transcript.','student.html#gpa'],
['Fee calculator','Compare morning and self-supporting tuition.','planner.html#fees'],
['Bookmarks','Return to shortlisted programmes.','planner.html#saved'],
['Ask PU Waly','Search answers in English, Urdu or Roman Urdu.','me.html#ask']]],
community:[t('Community','کمیونٹی'),[
['Community updates','Browse source-linked updates.','index.html#updates'],['Ask PU Waly','Find source-linked answers instantly.','me.html#ask'],['University contacts','For official decisions, contact the relevant PU office.','contacts.html']]]};
const shortened=(items,label,limit=4)=>tiles(items.slice(0,limit))+(items.length>limit?`<details class="disclose92"><summary>${e(label)} (${items.length-limit})</summary>${tiles(items.slice(limit))}</details>`:'');
const date=d=>new Date(d+'T12:00Z').toLocaleDateString(ur?'ur-PK':'en-GB',{day:'numeric',month:'short',year:'numeric'});
const tiles=rows=>'<div class="tiles7">'+rows.map(([a,b,u])=>`<a href="${e(u)}" ${u.startsWith('https:')?'target="_blank" rel="noopener"':''}><i>↗</i><strong>${e(a)}</strong><span>${e(b)}</span></a>`).join('')+'</div>';
const notices=Guide8.dates({}).slice().sort((a,b)=>a.date.localeCompare(b.date));
const events=rows=>rows.map(r=>`<a class="event7" href="${e(r.url)}" target="_blank" rel="noopener"><small>${date(r.date)}</small><b>${e(r[ur?'ur':'en'])}<br><small>${e(r.session)} · ${e(r.campus)} · ${V9.status(r)} · checked ${e(r.checked)} · ends ${e(r.expires.slice(0,16).replace('T',' '))} PKT</small></b>↗</a>`).join('')||t('No dates in this selection. Check PU for changes.','نئی تاریخیں جامعہ کی ویب سائٹ پر دیکھیں۔');
const title=(a,u='',b='')=>`<div class="head7"><h2>${a}</h2>${u?`<a href="${u}">${b} ↗</a>`:''}</div>`;
const grid=Object.entries(groups).map(([k,[a,r]])=>[a,t(r.slice(0,3).map(x=>x[0]).join(' · '),'مزید دیکھیں'),'#'+k]);
function home(){
root.innerHTML=V9.home(t);
const search=q('#search7'),out=q('#result7');
const clear=q('#forget93');
search.oninput=()=>{q('#start92').hidden=!!search.value.trim();Guide8.search(search,out,groups,grid,tiles,title);clear.hidden=!PU_APP.read('recent8',[]).length};
clear.onclick=()=>{try{localStorage.removeItem('recent8')}catch{}search.oninput()};search.value=new URLSearchParams(location.search).get('q')||'';search.oninput()
}
const seats=[
['Archaeology',38,25,8,25,8],['English',39,80,16,80,4],['History',42,30,8],['Pakistan Studies',42,null,null,30,8],['Philosophy',44,36,8,35,2],['Physical Education',45,50,8],['Architecture',46,24,10],['Sculpture',49,15,10,28,2],['Graphic Arts',49,15,10,28,2]];
function admissions(){
q('#extra7').innerHTML=title('Selected seats · 2026–27','planner.html#fees','Compare fees')+`<section>First semester · merit + reserved = total. A dash means no figure is shown here. Open a subject to check its department and conditions in PU’s regulations.<div class="seat7"><b>Subject</b><b>Morning</b><b>Self / replica</b></div>${seats.map(([n,p,a,b,c,d])=>`<a class="seat7" href="${PU4.regulations}#page=${p}" target="_blank" rel="noopener"><strong>${n} ↗</strong><span>${a?a+' + '+b+' = '+(a+b):'—'}</span><span>${c?c+' + '+d+' = '+(c+d):'—'}</span></a>`).join('')}</section>`;
}
function connect(){
q('#extra7').innerHTML='<section><h2>Check a correction</h2><p>Compare the information with the original PU notice. For a decision about your case, contact the relevant department directly.</p><a href="hubs.html#corrections">Corrections history</a> · <a href="contacts.html">Department contacts</a><p>For free community guidance or to suggest a correction, <a href="https://wa.me/923452147567" target="_blank" rel="noopener noreferrer">contact PU Waly on WhatsApp ↗</a>. Never share private documents, passwords, marksheets or payments.</p></section>'
}
function fold(nodes,label){
 const children=[...nodes];if(!children.length)return;
 const details=document.createElement('details'),summary=document.createElement('summary');
 details.className='disclose92';summary.textContent=label;children[0].before(details);details.append(summary,...children);
}
let refreshNotices=null;setInterval(()=>refreshNotices?.(),30000);addEventListener('pageshow',()=>refreshNotices?.());
function draw(){
refreshNotices=null;let k=location.hash.slice(1)||document.body.dataset.page11||'';
document.body.dataset.puRoute=k==='journey'||Object.hasOwn(groups,k)?k:'home';
document.querySelectorAll('.site-header nav a').forEach(link=>{
 const url=new URL(link.href);const selected=url.pathname.endsWith('/index.html')&&url.hash===location.hash;
 if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
});
root.lang=ur?'ur':'en';root.dir=ur?'rtl':'ltr';if(k==='about'){root.innerHTML=`<article class="container section about11"><h1>About PU Waly</h1><p>We started PU Waly because finding a Punjab University notice was often easier than working out which dates, fees or rules applied to us.</p><h2>Students helping students</h2><p>We explain public information for applicants and enrolled students for free. We have no university affiliation or access to applications. Never give anyone here money, passwords or identity documents.</p><h2>How we check information</h2><p>University publications control academic decisions. Check the linked original before acting. We review student events separately against organizer announcements and moderate anonymous experiences before publication.</p><a href="hubs.html#sources">Browse sources</a> · <a href="network.html#report">Check corrections</a> · <a href="hubs.html#privacy">Privacy</a></article>`;return}if(k==='journey'){root.innerHTML=V9.journey();document.title='Admission Guide | PU Waly';window.scrollTo({top:0,behavior:"instant"});return}root.lang=ur?'ur':'en';root.dir=ur?'rtl':'ltr';
if(!Object.hasOwn(groups,k)){home()}else{
let [name,items]=groups[k];document.title=name+' | PU Waly';
root.innerHTML=`<div class="cover7"><div class="container banner7"><a href="index.html">← PU Waly</a><h1>${name}</h1><p>${t('Source review · 21 December 2026. Check PU for revisions.','۲۱ دسمبر ۲۰۲۶ تک کی معلومات۔ تازہ ترین تفصیلات جامعہ سے دیکھیں۔')}</p></div></div><div class="container body7"><div id="top7"></div>${shortened(items,t("More "+name.toLowerCase(),"مزید وسائل"))}<div id="extra7" dir="ltr" lang="en"></div></div>`;
if(k==='admissions'){admissions();fold(q('#extra7').children,t('Selected seats and official references','نشستوں کی تفصیل'))}
if(k==='community')connect();Guide8.mount(k,root,tiles,title);
if(k==='updates'){
const opts=rows=>rows.map(c=>'<option value="'+e(c)+'">'+e(c)+'</option>').join('');
q('#top7').innerHTML=title('University notices','me.html#alerts','Choose alerts')+`<section><div class="fields8"><label>Show<select id="filter7"><option>Upcoming</option><option>All dates</option>${opts([...new Set(notices.map(r=>r.category))])}</select></label><label>Academic session<select id="noticeSession93"><option value="">All sessions</option>${opts([...new Set(notices.map(r=>r.session))])}</select></label><label>Graduate interview department<select id="noticeDept93"><option value="">General window</option>${opts(PU_DATES8.map(r=>r[0]))}</select></label></div><p class="small4">Upcoming includes ongoing notices. Department selection applies to the graduate interview window only. Other notices may apply to different groups.</p><div id="dates7" aria-live="polite"></div><p>Graduate admissions follow notice 726. Semester dates apply to the groups in notification 399. Check individual schedules for exceptions.</p></section>`+title('Official channels');
const filter=q('#filter7'),session=q('#noticeSession93'),dept=q('#noticeDept93');
const prefs=PU_APP.read('notice.filters.93',{});
if([...filter.options].some(o=>o.value===prefs.category))filter.value=prefs.category;
if([...session.options].some(o=>o.value===prefs.session))session.value=prefs.session;
if([...dept.options].some(o=>o.value===PU_APP.state.dept8))dept.value=PU_APP.state.dept8;
const draw=()=>{
 const all=V9.dates(PU_NOTICES,PU_DATES8.find(d=>d[0]===dept.value)).filter(r=>!(dept.value&&r.id==='pu-0'));
 const general=notices.find(r=>r.id==='pu-0');
 const context=dept.value&&general&&(!session.value||session.value===general.session)&&(filter.selectedIndex<=1||filter.value==='Admissions')?'<p class="small4">'+e(general.en)+' · general published window. Your selected department’s applicable date is listed separately below. <a href="'+e(general.url)+'">PU notice ↗</a></p>':'';
 q('#dates7').innerHTML=context+events(all.filter(r=>(!session.value||r.session===session.value)&&(filter.selectedIndex===0?V9.live(r):filter.selectedIndex===1||r.category===filter.value)));
};
const update=()=>{
 PU_APP.state.dept8=dept.value;PU_APP.save();PU_APP.count();
 try{localStorage.setItem('notice.filters.93',JSON.stringify({category:filter.value,session:session.value}))}catch{}
 draw()
};
for(const input of [filter,session,dept])input.onchange=update;
refreshNotices=draw;draw();fold(q('#extra7').children,t('Browse archived notices','پرانے اعلانات'))
}
if(k==='campus')q('#extra7').innerHTML=title('Your first campus visit','hubs.html#freshers','Freshers guide')+`<section><ol><li>Confirm your teaching campus on the department page. Check whether your offer is morning or self-supporting.</li><li>Save the office phone number and ask which building and entrance to use.</li><li>Check both the outward stop and return bus. Leave time to locate your department.</li><li>Bring the documents named in your offer. Keep copies and fee receipts secure.</li><li>Ask the department about society registration and open events before joining a group.</li></ol></section>`;
if(k==='campus'){
fold(q('#extra7').children,t('Checklist for your first campus visit','پہلی بار کیمپس جانے کی رہنمائی'));
q('#extra7').insertAdjacentHTML('afterbegin',title('Find your department')+'<section><label>Campus<select id="place7"></select></label><label>Department<select id="dept7"></select></label><div id="guide7"></div></section>');
const place=q('#place7'),dept=q('#dept7'),catalog=PU_WALY_PROGRAMS;
const options=a=>[...new Set(a)].sort().map(v=>'<option>'+e(v)+'</option>').join('');
const campusPrompt='Choose a campus',deptPrompt='Choose a department';
const placeholder=label=>'<option value="">'+e(label)+'</option>';
place.innerHTML=placeholder(campusPrompt)+options(catalog.flatMap(p=>p.campuses));
const result=q('#guide7'),list=()=>catalog.filter(p=>p.campuses.includes(place.value));
dept.onchange=()=>{
 const rows=dept.value?list().filter(p=>p.department===dept.value):[],r=rows[0];
 if(!r){result.textContent=place.value?'Choose a department to see its programmes and official links.':'Choose your campus to start.';return}
 const row=p=>'<li><a href="'+e(Guide8.contextURL(p,'programs/'+p.code+'.html','','',new URLSearchParams({campus:Guide8.campusName(place.value)})))+'">'+e(p.name)+'</a></li>';
 result.innerHTML='<p>'+e(r.faculty)+' · '+rows.length+' catalogue entries</p><a href="'+e(r.departmentUrl)+'" target="_blank" rel="noopener">PU department page ↗</a> · <a href="contacts.html">Contact directory</a>'+(place.value==='Quaid-e-Azam Campus'?' · <a href="student.html#map">New Campus map</a>':'')+'<p>Confirm your teaching campus and shift with the department.</p><ul>'+rows.slice(0,5).map(row).join('')+'</ul>'+(rows.length>5?'<details><summary>More programmes ('+(rows.length-5)+')</summary><ul>'+rows.slice(5).map(row).join('')+'</ul></details>':'');
};
place.onchange=()=>{dept.disabled=!place.value;dept.innerHTML=placeholder(deptPrompt)+(place.value?options(list().map(p=>p.department)):'');dept.onchange()};place.onchange()
}
if(k==='library'){
q('#extra7').innerHTML=title('Application templates')+`<section><label>Community writing aid<select><option>Request a bonafide certificate</option><option>Request a fee clarification</option><option>Request document collection guidance</option></select></label><textarea rows="9" aria-label="Editable draft"></textarea><button>Download text</button><p>Use the prescribed PU form wherever required. Changes here stay in this page.</p></section>`;
let select=q('select'),area=q('textarea');select.onchange=()=>area.value='To the department office\nSubject: '+select.value+'\n\nDear Sir or Madam,\nI am [name] from [programme and session]. '+['Please issue a bonafide certificate for [purpose].','Please clarify the charge [item] on my [semester] fee challan.','Please confirm the collection process and required identification for [document].'][select.selectedIndex]+'\nPlease advise on any required forms and the next steps.\n\nThank you,\n[name]';select.onchange();
q('button').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([area.value],{type:'text/plain'}));a.download='application.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};q('#extra7 .head7').remove();fold(q('#extra7').children,t('Application templates','درخواست کے نمونے'))
}
}
Guide8.finish(root,k);if(Object.hasOwn(groups,k))root.insertAdjacentHTML('beforeend',`<div class="container foot7">${t('Independent student community · Updated 21 Dec 2026 · Confirm dates with PU.','آزاد طلبہ کمیونٹی · ۲۱ دسمبر ۲۰۲۶')} &nbsp; <a href="network.html">Community boards ↗</a></div>`);window.scrollTo({top:0,behavior:"instant"})
}
addEventListener('hashchange',draw);draw()
})();
