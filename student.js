(() => {
'use strict';
const $=id=>document.getElementById(id), E=escPU, box=$('workspace5'), key='puwaly.resources.7';
const pu='https://pu.edu.pk/', rules='images/file/BS-4years/Semester%20Rules%20and%20Regulations%20for%20Undergraduate%20Studies.pdf', calendar='page/detail/calendar-2026-27-semester-system-exams.html', routes='page/show/PU-Routes-Buses.html';
const ref=(url,name)=>`<a class="ref4" target="_blank" rel="noopener noreferrer" href="${E(url.startsWith('https:')?url:pu+url)}">${E(name)} ↗</a>`;
const jump=(id,n)=>`<a class="ref4" href="#${id}">${E(n)} →</a>`;
const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date());
const catalog={
 gpa:['GPA & CGPA','Calculate credit-weighted grades and plan your target.'],
 calendar:['Academic calendar','Semester system exams · Notification 399 / Cond. D.S.'],
 papers:['Past papers','Search past exams by programme, semester or session.'],
 courses:['Course outlines','Find syllabi and subject collections. Match your admission year and teaching institution.'],
 study:['Study resources','Bookmark official materials and return to them here.'],
 sheets:['Date sheets','Check the latest official exam notice before travelling.'],
 results:['Results','Find the correct exam and open the university result page.'],
 bus:['Bus finder','Search selected Lahore routes and published return times.'],
 map:['Campus map','Quaid-e-Azam Campus · Lahore'],
 hostels:['Hostel guide','Check the published conditions before planning accommodation.'],
 services:['Student services','Find forms, procedures and relevant offices.']
};
const active=()=>Object.hasOwn(catalog,location.hash.slice(1))?location.hash.slice(1):'papers';
const db={gpa:[],profile:[],stars:[]};
let temp=false;
try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved)for(const k of ['stars'])if(saved[k])db[k]=saved[k]}catch{temp=true}
let timer;
function say(s){$('message5').hidden=false;$('message5').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('message5').hidden=true,3200)}
function save(){try{localStorage.setItem(key,JSON.stringify({stars:db.stars}))}catch{temp=true;say('Storage unavailable. Export a backup before leaving.')} }
const panel=(h,body,action='')=>`<section class="panel5"><div class="top5"><h2>${h}</h2>${action}</div>${body}</section>`;
const note=s=>`<div class="note5">${s}</div>`, empty=s=>`<p class="empty5">${s}</p>`;
const button=(n,a='',c='action5')=>`<button type="button" class="${c}" ${a}>${E(n)}</button>`;
const input=(id,n,type='text',extra='',v='')=>`<label>${n}<input id="${id}" type="${type}" value="${E(v)}" ${extra}></label>`;
const select=(id,n,options,v)=>`<label>${n}<select id="${id}">${options.map(o=>`<option ${o===v?'selected':''}>${E(o)}</option>`).join('')}</select></label>`;
const val=id=>$(id).value.trim(), num=id=>Number(val(id));
const form=(fields,submit)=>`<form class="form5" id="edit5">${fields}<button class="action5" type="submit">${submit}</button></form>`;
const row=(a,b,c='')=>`<div class="line5"><div><strong>${a}</strong><small>${b}</small></div><div class="tools5">${c}</div></div>`;
const metric=(n,v,x='')=>`<div class="metric5"><small>${n}</small><b>${v}</b><small>${x}</small></div>`;
const ctl=i=>button('Edit',`data-edit="${i}"`,'lite5')+button('Remove',`data-remove="${i}"`,'lite5');
const textField=(n,v)=>input('name5',n,'text','required maxlength="90" pattern=".*\\S.*"',v);
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function edit(k,i){
 const r=db[k][i]||{},newItem=i===undefined;
 let fields='';
 if(k==='gpa')fields=textField('Course',r.name)+input('credits5','Credits','number','required min="1" max="30"',r.credits||3)+select('status5','Result',['Marks','W','FW','I'],r.status)+input('marks5','Marks out of 100','number','required min="0" max="100" step="any"',r.marks);
 const names={gpa:'course'};
 $('editor5').innerHTML=panel((newItem?'Add ':'Edit ')+names[k],form(fields,newItem?'Add '+names[k]:'Save changes'),newItem?'':button('Cancel','id="cancel5"','lite5'));
 if(!newItem){$('cancel5').onclick=()=>edit(k);$('name5').focus()}
 if(k==='gpa'){const toggle=()=>{$('marks5').disabled=val('status5')!=='Marks'};$('status5').onchange=toggle;toggle()}
 $('edit5').onsubmit=ev=>{
  ev.preventDefault();const x={name:val('name5')};if(!x.name)return say('Enter a name.');
  if(k==='gpa')Object.assign(x,{credits:num('credits5'),status:val('status5'),marks:$('marks5').disabled?0:num('marks5')});
  if(newItem)db[k].push(x);else db[k][i]=x;
  save();render()
 }
}
const grades=[[85,'A',4],[80,'A−',3.7],[75,'B+',3.3],[70,'B',3],[65,'B−',2.7],[61,'C+',2.3],[58,'C',2],[55,'C−',1.7],[50,'D',1],[0,'F',0]];
function gpa(){
 let points=0,credits=0;
 const list=db.gpa.map((x,i)=>{
  const count=x.status==='Marks',g=grades.find(t=>Math.ceil(x.marks)>=t[0]);
  if(count){points+=x.credits*g[2];credits+=x.credits}
  return row(E(x.name),x.credits+' credits · '+(count?x.marks+' marks · '+g[1]+' · '+g[2].toFixed(2)+' points':x.status+' · excluded from estimate'),ctl(i))
 }).join('');
 const names=['Prior credits','Prior CGPA','Credits remaining after this term','Target CGPA'];
 box.innerHTML=note('Undergraduate semester rules effective Fall 2023. Fractional marks round up. F counts as zero. W and FW are excluded. I is pending and omitted from this estimate. Check your cohort’s repeat policy. '+ref(rules+'#page=9','Grading table'))+
 '<div id="editor5"></div>'+panel('This semester',list||empty('Add the courses you are taking this term.'))+
 panel('CGPA calculator','<div class="form5">'+names.map((s,i)=>input('g'+i,s,'number',i%2?'min="0" max="4" step="any"':'min="0" max="1000"',db.profile[i]??[0,0,0,3][i])).join('')+'</div><div id="metrics5" aria-live="polite"></div><p>Using a rounded prior CGPA produces an approximation. Use credits included in your previous CGPA. Replacing a prior grade requires excluding the old attempt from the starting totals when applicable.</p>')+
 panel('Grade improvement',credits?select('improve5','What if this course improved?',db.gpa.map((x,i)=>(i+1)+' · '+x.name))+input('better5','New marks','number','min="0" max="100" step="any"')+'<p id="scenario5"></p>':empty('Add a marked course for a what-if calculation.'));
 edit('gpa');
 function show(){
  const a=names.map((_,i)=>$('g'+i));
  if(a.some(t=>!t.checkValidity()||t.value==='')){$('metrics5').textContent='Check credits and CGPA (0–4).';if($('scenario5'))$('scenario5').textContent='';return}
  db.profile=a.map(t=>+t.value);save();
  const [old,avg,left,target]=db.profile,all=old+credits,total=old*avg+points,need=left?(target*(left+all)-total)/left:0;
  $('metrics5').innerHTML='<div class="stats5">'+metric('Term GPA',credits?(points/credits).toFixed(2):'—',credits+' credits')+metric('Estimated CGPA',all?(total/all).toFixed(2):'—',all+' credits')+metric('Required future GPA',left?(need>4+1e-9?'Above 4':Math.max(0,Math.ceil(need*100-1e-8)/100).toFixed(2)):'—',left?'Target '+target:'Enter remaining credits')+'</div>';
  if(credits){
   const x=db.gpa[$('improve5').selectedIndex],score=num('better5');
   const diff=(grades.find(t=>Math.ceil(score)>=t[0])?.[2]-grades.find(t=>Math.ceil(x.marks)>=t[0])[2])*x.credits;
   $('scenario5').textContent=x.status!=='Marks'?'Choose a marked course.':!val('better5')||!$('better5').checkValidity()?'Enter 0–100 to preview a replacement.':'Revised term GPA '+((points+diff)/credits).toFixed(2)+' · revised CGPA '+((total+diff)/all).toFixed(2)
  }
 }
 box.querySelectorAll('input,select').forEach(el=>{if(!el.closest('#edit5'))el.oninput=show});show()
}
const libraries={
 papers:['page/show/Past-Papers.html','BSFY and ADBT bundles follow PU’s labels. Check the subject code and session inside the PDF.'],
 courses:['page/show/course_outline.html','These links include older syllabi. Affiliated college subject pages are separate from campus curricula.'],
 results:['home/results/','Selected PU lookup links mentioning 2025 or 2026. Enter any roll number on PU’s own site only.'],
 sheets:['home/datesheets','Selected archived 2026 notices. The calendar gives exam start dates only. Check PU’s latest date sheet for individual papers.'],
 study:['page/facility/library.html','Use your institution’s access for restricted databases. Bookmarks stay in this browser.']
};
PU_STUDY.study=[
 ['Library','Punjab University Library · catalogue and collections','https://www.pulibrary.edu.pk/'],
 ['Library','PU Research Repository','https://www.pulibrary.edu.pk/purepository.php'],
 ['Research','HEC online databases',pu+'page/show/hecdatabase.htm'],
 ['Research','PU research journals',pu+'home/journals'],
 ['Study guides','Semester system resources',pu+'page/show/Semester-System.html'],
 ['Study guides','BS and Associate Degree semester papers',pu+'page/show/pastpapers-bs4y-adp.html']
];
const sources=Object.values(PU_STUDY).flat();
function library(k){
 const [url,desc]=libraries[k];
 const items=PU_STUDY[k];
 const extra=k==='results'?ref('splash/resultcard','Result cards'):k==='sheets'?ref('splash/allied','Roll slips')+' · '+ref('home/exam_news','Exam news')+' · '+jump('calendar','Calendar'):k==='papers'?'<a href="directory.html#papers12">Browse PU subject archives ↗</a> · '+ref('page/show/pastpapers-bs4y-adp.html','BS / AD papers'):'';
 box.innerHTML=note('<span>Archive links reviewed 22 Dec 2026. Confirm the applicable cohort and latest revisions. '+desc+'</span><div class="note-links13">'+ref(url,'PU directory')+extra.replaceAll(' · ','')+'</div>')+panel(k==='study'?'Reading list':catalog[k][0],
 `<div class="form5">${input('search5','Search','search','placeholder="Subject, degree or keyword"') }${select('filter5','Collection',['All',...new Set(items.map(x=>x[0])),'Bookmarked'])}<button type="button" id="clear5" class="lite5">Clear</button></div><p id="count5" aria-live="polite"></p><div id="matches5"></div><div class="tools5">${button('Previous','id="prev5"','lite5')}${button('Next','id="next5"','lite5')}</div>`);
 let offset=0;
 function list(){
  const f=val('filter5'),terms=val('search5').toLowerCase().split(/\s+/);
  const a=(k==='study'&&f==='Bookmarked'?sources:items).filter(([g,n,u])=>(f==='All'||g===f||f==='Bookmarked'&&db.stars.includes(u))&&terms.every(w=>(n+' '+g).toLowerCase().includes(w)));
  if(offset>=a.length)offset=Math.max(0,offset-12);
  $('count5').textContent=a.length?`${offset+1}–${Math.min(offset+12,a.length)} of ${a.length} links`:'No matches. Try a different collection or keyword.';
  $('matches5').innerHTML=a.slice(offset,offset+12).map(([g,n,u])=>row(u.includes('Approval-of-Senate-regarding-')?ref('page/show/course_outline.html',n+' · use PU directory (PDF unavailable)'):ref(u,n),E(g)+(u.toLowerCase().endsWith('.pdf')?' · PDF':''),button(db.stars.includes(u)?'★ Saved':'☆ Save',`data-star="${sources.findIndex(x=>x[2]===u)}"`,'lite5'))).join('');
  $('prev5').disabled=!offset;$('next5').disabled=offset+12>=a.length
 }
 $('search5').oninput=$('filter5').onchange=()=>{offset=0;list()};
 $('clear5').onclick=()=>{$('search5').value='';$('filter5').selectedIndex=0;offset=0;list()};
 for(const [id,n] of [['prev5',-12],['next5',12]])$(id).onclick=()=>{offset+=n;list();$('search5').focus()};
 $('matches5').onclick=ev=>{const b=ev.target.closest('[data-star]');if(!b)return;const u=sources[+b.dataset.star][2];db.stars=db.stars.includes(u)?db.stars.filter(x=>x!==u):db.stars.concat(u);save();list()};
 if(k==='study'&&db.stars.length)$('filter5').value='Bookmarked';list()
}
function academic(){
 const programmes=['BS 4-year','B.S.Ed. 4-year','Associate Degree 2-year','AD Commerce','B.Ed. 1.5-year','BBA 4-year','BSCS 4-year','AD Tourism & Hospitality','BS after AD'];
 const events=[['2026-10-05','Fall classes start'],['2026-11-30','Fall midterm'],['2026-12-25','Winter recess','2027-01-01'],['2027-02-01','Fall examinations start'],['2027-03-01','Spring classes start'],['2027-04-26','Spring midterm'],['2027-06-28','Spring examinations start']];
 box.innerHTML=note('Applies to the semester groups in the exam notification dated 15 September 2026. Confirm that your teaching unit follows this calendar. '+ref(calendar,'PU notification'))+
 panel('Fall 2026 & Spring 2027',select('programme5','Programme',programmes)+'<p id="terms5"></p>'+events.map(([d,n,end])=>row(n,date(d)+(end?' to '+date(end):''),'<span class="tag">'+((end||d)<today()?'Past':d<=today()?'Current':'Upcoming')+'</span>')).join(''),button('Export .ics','id="ical5"','lite5'))+jump('sheets','View date sheets');
 $('programme5').onchange=()=>{
  const i=$('programme5').selectedIndex;
  const terms=({1:['7','8'],2:['1, 3','2, 4'],3:['1, 3','2, 4'],4:['1, 3','2'],7:['1, 3','2, 4'],8:['5, 7','6, 8']})[i]||['1, 3, 5, 7','2, 4, 6, 8'];
  $('terms5').textContent='Fall semesters '+terms[0]+' · Spring semesters '+terms[1]
 };$('programme5').onchange();
 $('ical5').onclick=()=>{
  const ymd=d=>d.replaceAll('-',''),stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  download('PU-semester-2026-27.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PU Waly//Semester//EN',...events.flatMap(([d,n,end])=>['BEGIN:VEVENT','UID:puwaly-399-'+d+'@puwaly.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+ymd(d),'DTEND;VALUE=DATE:'+ymd(new Date(Date.parse(end||d)+86400000).toISOString().slice(0,10)),'SUMMARY:PU - '+n,'END:VEVENT']),'END:VCALENDAR',''].join('\r\n'),'text/calendar')
 }
}
const buses=[
 ['Barki','برکی','6:40','4:05','Burki, Joray Pul, Saddar, Dharampura'],
 ['Kasur','قصور','6:20','4:10','Kahna, Ferozepur Road'],
 ['Muridke','مریدکے','6:30','2:00, 4:10','Mureedke, Rana Town, Shahdara, Old Campus'],
 ['Shahdara Ferozewala','شاہدرہ فیروزوالا','7:00','4:10','Ferozwala, Shahdara Chowk, Old Campus'],
 ['Shahdara Station','شاہدرہ اسٹیشن','7:00, 10:50','2:00, 4:10','Azadi Chowk, Old Campus'],
 ['Kot Abdul Malik','کوٹ عبدالمالک','7:00','', 'Batti Chowk, Truck Adda, Old Campus'],
 ['Sheikhupura','شیخوپورہ','6:30','4:10','Batti Chowk, Old Campus'],
 ['Mandi Faizabad','منڈی فیض آباد','6:30','4:10','Sharaqpur, Sherakot'],
 ['Sharaqpur Sharif','شرقپور شریف','6:30','4:10','Sharqpur, Sherakot, Old Campus'],
 ['Raiwind','رائے ونڈ','7:00','4:10','Adda Plot, Thokar Niaz Baig'],
 ['Daroghawala','داروغہ والا','7:00','1:30, 4:10','Shalimar, Mughalpura, Dharampura'],
 ['Jallo Mor','جلو موڑ','6:40','4:10','Ghurki, Canal Road'],
 ['Shadbagh','شادباغ','7:00','4:10','Shad Bagh, Garhi Shahu'],
 ['Railway Station','ریلوے اسٹیشن','7:15','1:30, 4:10','Shimla Pahari, Mall Road'],
 ['Defence Walton','ڈیفنس والٹن','7:00','4:05','DHA, Cavalry Ground, Firdous Market'],
 ['Maraka Chung','مراکہ چوہنگ','6:45','4:10','Chuhng, Mohlanwal, Thokar'],
 ['R A Bazaar','آر اے بازار','7:00','4:05','RA Bazar, Cavalry, Defence'],
 ['Islampura','اسلام پورہ','7:10','4:05','MAO College, Sanda, Bund Road'],
 ['Kahna','کاہنہ','7:00','4:10','Kahana, Chungi Amar Sidhu, Ferozepur Road'],
 ['Samnabad','سمن آباد','7:10','4:05','Samanabad, Gulshan Ravi'],
 ['Shalimar','شالامار','6:55, 10:50','1:30, 4:10, 5:35','Shalamar, Engineering University, Garhi Shahu'],
 ['Town II','', '7:00','2:30, 4:10','Raiwind Road, Thokar'],
 ['Wapda Town','واپڈا ٹاؤن','6:40','3:00','Rehmat Chowk, Wapda Colony, College Road'],
 ['Multan Road','ملتان روڈ','7:10, 12 noon','1:30, 4:05','Yateem Khana, Scheme Mor, Old Campus'],
 ['Awan Town','اعوان ٹاؤن','7:25','4:05','Karim Block, Awan Town'],
 ['Kot Lakhpat','کوٹ لکھپت','6:45','4:10','Green Town, Township, Akbar Chowk']
];
const stopRefs={
 'Sheikhupura':[1],'Muridke':[2],'Mandi Faizabad':[3,'6:00 am'],'Sharaqpur Sharif':[4],'Kasur':[5,'6:30 am'],'Jallo Mor':[7,'6:50 am'],'Maraka Chung':[12,'7:10 am'],'Shahdara Station':[13],'Kahna':[14],'Defence Walton':[16,'4:10 pm'],'Kot Abdul Malik':[17,'4:10 pm return'],'Raiwind':[19],'Wapda Town':[20,'6:50 am'],'Shalimar':[21,'7:00 am'],'Shadbagh':[22],'Barki':[23,'6:45 am and 4:10 pm'],'Samnabad':[24,'7:00 am and 4:10 pm'],'Awan Town':[25,'7:20 am'],'Multan Road':[27,'7:30 am and other departures']
};
function stopLink(a){
 const [page,alt]=stopRefs[a]||[];
 return page?'<br>'+ref('images/image/List%20of%20Designated%20Bus%20Stops.pdf#page='+page,'Stop list · p. '+page)+(alt?'<br><b class="warning5">Check before travel. The stops PDF lists '+alt+'.</b>':''):''
}
function bus(){
 box.innerHTML=note('Selected regular route departures in Pakistan time. Times follow the PU route charts, not individual stops. PU’s separate stops PDF shows different times for some routes, including Kasur, Barki and Wapda Town. Some runs serve different groups or roads. PU does not date these charts. Confirm the exact stop, direction and service before travel.')+
 panel('Find an area',`<div class="form5">${input('bus5','Route, area or stop','search','placeholder="Shahdara or شاہدرہ"') }${select('direction5','Direction',['Both','To campus','Return'])}</div><p>${ref('page/show/Routes-of-PU-Buses.html','PU route charts')} · ${ref('images/image/List%20of%20Designated%20Bus%20Stops.pdf','Stops & zones')} · ${ref('page/show/Bus-Shuttle-Service.html','Shuttle')}</p><div id="routes5"></div>`)+
 panel('Bus pass',`<p>Use PU’s transport procedure to check your registration, select a zone and pay the published challan. Collect the pass at the Transport Office near Sheikh Zayed Islamic Centre. PU lists the fifth of each month as the deadline. Confirm current charges with the office.</p>${ref('page/show/route-buses-students.html','Pass instructions')} · ${ref(routes,'Seasonal changes')}`);
 const time=(s,h)=>s?s.split(', ').map(t=>t.includes('noon')?t:t+' '+h).join(', '):'Check chart';
 function show(){
  const dir=$('direction5').selectedIndex,word=val('bus5').toLowerCase().replaceAll(' ','');
  const found=buses.filter(([a,b,c,d,f])=>(a+b+f).toLowerCase().replaceAll(' ','').includes(word));
  $('routes5').innerHTML=found.map(([a,b,c,d,f])=>row(E(a)+' <span lang="ur">'+E(b)+'</span>',E(f)+stopLink(a),'<div class="times5"><small>Route chart</small>'+(dir!==2?'To PU · '+time(c,'am')+'<br>':'')+(dir!==1?'Return · '+time(d,'pm'):'')+'</div>')).join('')||empty('No indexed match. Check PU’s complete stops PDF above.')
 }
 $('bus5').oninput=$('direction5').onchange=show;show()
}


// Original schematic. Percent positions follow the orientation of the official guide.
const places=[
 ['Gate 1',6,82,'Access'],['Gate 2',6,59,'Access'],['Gate 3',7,31,'Access'],
 ['Main Library',52,44,'Facilities'],['Health Centre',19,17,'Facilities'],['Student Teacher Centre',70,17,'Facilities'],
 ['Administration Block',17,78,'Facilities'],['Examination Branch',32,57,'Facilities'],['Transport Office',86,39,'Facilities'],
 ['Central mosque',58,39,'Facilities'],['Hailey College of Commerce',65,39,'Academic'],['Law College',65,57,'Academic'],
 ['IBA',80,39,'Academic'],['Applied Psychology',73,44,'Academic'],['Clinical Psychology',73,54,'Academic'],
 ['Geography',25,43,'Academic'],['Mathematics',31,43,'Academic'],['Chemistry',43,46,'Academic'],['Zoology',39,47,'Academic'],
 ['Botany',35,50,'Academic'],['Chemical Engineering',46,52,'Academic'],['Special Education',14,16,'Academic'],
 ['Sheikh Zayed Islamic Centre',90,53,'Academic'],['Hostel area near Health Centre',25,17,'Hostels'],['Hostel area near Transport Office',87,17,'Hostels']
];
function map(){
 box.innerHTML=note('Schematic based on PU’s older New Campus guide. North points left. Locations are approximate. Check current entrances on site. '+ref('document/fstudents/5AFC382Bd01.pdf','Official map'))+
 panel('Locate a building',`<div class="form5">${input('loc5','Place','search','placeholder="Library, gate, IBA…"') }${select('kind5','Category',['All',...new Set(places.map(r=>r[3]))])}</div>
 <p>Scroll across the map or choose a place below.</p><div class="scrollMap" tabindex="0"><div class="camp5"><svg viewBox="0 0 820 400" preserveAspectRatio="none" aria-hidden="true"><rect width="820" height="400" fill="#e6eee5"/><path d="M0 99H820" stroke="#9dcddd" stroke-width="20"/><path d="M0 120H820 M54 120V380 M51 245H445V120 M445 245V330 M511 120V330 M53 330H820 M80 206H380 M575 120V275 M624 120V290" fill="none" stroke="#fff" stroke-width="12"/><circle cx="445" cy="245" r="12" fill="#a2c29e" stroke="white" stroke-width="6"/><path d="M85 134h70v53H85z M169 137h92v46h-92z M86 272h125v43H86z M255 269h94v40h-94z M343 152h47v46h-47z M395 138h34v78h-34z M529 143h30v99h-30z M640 145h26v86h-26z M673 145h58v35h-58z" fill="#c3d6ce"/></svg><span class="north5">← N</span><span class="canal5">Canal Bank</span>${places.map(([name,x,y],i)=>`<button type="button" title="${name}" aria-label="${name}" data-pin="${i}" style="left:${x}%;top:${y}%">${i+1}</button>`).join('')}</div></div><div id="pin5" aria-live="polite"></div><div class="place5" id="place5"></div>`);
 function locate(i){
  const p=places[i];if(p){const viewport=box.querySelector('.scrollMap');viewport.scrollLeft=viewport.scrollWidth*p[1]/100-viewport.clientWidth/2}$('pin5').innerHTML=p?`<b>${i+1}. ${p[0]}</b> · ${p[3]} · <a class="ref4" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p[0]+', University of the Punjab Quaid e Azam Campus Lahore Pakistan')}">Search Google Maps ↗</a>`:'No matches. Clear the filters.';
  box.querySelectorAll('[data-pin]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pin===i)))
 }
 function update(){
  const match=places.map(([name,x,y,k],i)=>({i,name,k})).filter(p=>(!$('kind5').selectedIndex||p.k===val('kind5'))&&p.name.toLowerCase().includes(val('loc5').toLowerCase()));
  box.querySelectorAll('.camp5 button').forEach(b=>b.hidden=!match.some(p=>p.i===+b.dataset.pin));
  $('place5').innerHTML=match.map(p=>button((p.i+1)+'. '+p.name,`data-pin="${p.i}"`,'lite5')).join('');
  locate(match[0]?.i)
 }
 $('loc5').oninput=$('kind5').onchange=update;update();
 box.onclick=ev=>{const b=ev.target.closest('[data-pin]');if(b){locate(+b.dataset.pin);if(b.closest('#place5'))box.querySelector('.camp5 [aria-pressed=true]').scrollIntoView({block:'center',inline:'center'})}}
}
function hostel(){
 box.innerHTML=note('Allocation is handled by the Hall Council. A qualifying study mode never guarantees a room. '+ref('page/facility/hostels.html','PU hostel overview'))+
 panel('Check the published conditions',`<div class="form5">${select('home5','Residence',['Select residence','Lahore','Outside Lahore'])}${select('mode5','Study mode',['Select mode','Regular morning','Self-supporting / replica','Other'])}</div><p class="note5" id="housing5" aria-live="polite"></p>${ref('faq/ans/14','Outstation FAQ')} · ${ref('faq/ans/15','Lahore FAQ')} · ${ref('downloads/Admission-Regulations-Book.pdf#page=13','Regulation 25')}`)+
 panel('Before you move',row('Boys’ and girls’ accommodation','Ask your department about the current Hall Council application, residence evidence, required documents and allotment list. Confirm your assigned hostel and warden before travelling.')+row('Fees and mess','Ask for a current official challan and separate mess, deposit and refund terms. No verified current price or vacancy count was available from these pages.')+row('After allotment','For room or maintenance issues, contact the hostel warden or superintendent. Ask how freezing a semester affects facilities.',ref('page/show/contact-us.html','PU contact directory')))
 function show(){
  const a=$('home5').selectedIndex,b=$('mode5').selectedIndex;
  $('housing5').textContent=!a||!b?'Choose both fields to review the published guidance.':a===1?'PU’s FAQ excludes Lahore residents from hostel accommodation.':b===1?'Outstation regular morning students may enquire about accommodation. Confirm current allocation and deadlines.':b===2?'Regulation 25 excludes self-supporting or replica BS, Pharm-D, BS fifth-semester and MPhil students. Ask PU about other degrees.':'This combination needs confirmation from PU.'
 }
 $('home5').onchange=$('mode5').onchange=show;show()
}
const services=[
 ['Degree issuance, DMC or verification','Choose the relevant application, check the current fee and required enclosures, and keep the receipt. Confirm any delivery instructions before submission.','page/downloads/veri-form.html'],
 ['Result rechecking','PU lists a 30-day window from declaration of results on this form. Confirm that your examination uses this process, then submit the prescribed form and challan.','page/downloads/recheck-form.html'],
 ['Migration or NOC','Review the normal and urgent options and supporting documents. PU directs out-of-city submissions to the Registration Branch.','page/downloads/noc-form.html'],
 ['Examination fee refund','Check the listed grounds and proof before submitting the refund form. Tuition refunds follow separate admission rules.','page/downloads/fee_refund-form.html'],
 ['Tuition refund','Check the applicable time window and regular or self-supporting refund rules. Submit your request through the department.','downloads/Admission-Regulations-Book.pdf#page=15'],
 ['Freeze a semester','Discuss a valid reason with your department head. Undergraduate rules allow up to two semesters with permission. First-semester exceptions need special review. University facilities are suspended during the freeze.',rules+'#page=8'],
 ['Roll number slip','Select the correct exam session. Enter identifiers only on the university portal.','splash/allied'],
 ['Result card','Use the university result-card service for the relevant examination.','splash/resultcard'],
 ['Bus pass','Check your zone, generate a challan through PU and follow the Transport Office collection instructions.','page/show/route-buses-students.html'],
 ['Student ID replacement, corrections or character certificate','Start with your teaching department. Confirm the relevant office, form, evidence and fee before paying. This directory does not establish a uniform procedure.','page/show/contact-us.html'],
 ['Department contacts','Find the relevant teaching unit and confirm the office handling your application.','program'],
 ['Student forms and downloads','Locate the current form by title and follow its instructions.','page/downloads']
];
function service(){
 box.innerHTML=panel('How can we help?',input('find5','Search services','search','placeholder="Transcript, migration, refund…"')+'<div id="help5"></div>',jump('hostels','Hostel guide'));
 const show=()=>{
 const q=val('find5').toLowerCase().replace('transcript','dmc');
 $('help5').innerHTML=services.filter(r=>r.slice(0,2).join(' ').toLowerCase().includes(q)).map(([n,p,u])=>row(n,p,ref(u,'PU source'))).join('')||empty('Try a different keyword.');
 };$('find5').oninput=show;show()
}
box.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const k=active();
 if(b.hasAttribute('data-edit'))edit(k,+b.dataset.edit);
 if(b.hasAttribute('data-remove')&&confirm('Remove this record?')){db[k].splice(+b.dataset.remove,1);save();render()}
 if(b.hasAttribute('data-print'))window.print()
});
function render(){
 const k=active(),[name,desc]=catalog[k];box.onclick=null;
 document.title=name+' | PU Waly';$('head5').textContent=name;$('caption5').textContent=desc;$('today5').textContent=date(today())+' · PKT';
 $('rail5').innerHTML=Object.entries(catalog).map(([id,[title]],i)=>([0,1,7].includes(i)?'<strong>'+({0:'Calculator',1:'Academic resources',7:'Campus life'})[i]+'</strong>':'')+`<a href="#${id}" ${k===id?'aria-current="page"':''}>${title}</a>`).join('');
 const shortcut=$('mobile5');shortcut.innerHTML=Object.entries(catalog).map(([id,[name]])=>'<option value="'+id+'">'+name+'</option>').join('');shortcut.value=k;shortcut.onchange=()=>location.hash=shortcut.value;
 const rail=$('rail5'),current=rail.querySelector('[aria-current]');rail.scrollLeft=Math.max(0,current.offsetLeft-rail.offsetLeft-18);if(libraries[k])library(k);else ({gpa,calendar:academic,bus,map,hostels:hostel,services:service})[k]();
 if(temp)box.insertAdjacentHTML('afterbegin',note('Storage unavailable. Changes are temporary.'));
}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});render()
})();
