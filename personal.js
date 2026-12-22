(()=>{
'use strict';
const A=PU_APP,{state:S,ur,tr:t,today,now,read,dayGap}=A, $=id=>document.getElementById(id),e=escPU,box=$('panel6');
const pu='https://pu.edu.pk/',external=(u,n=t('PU source','جامعہ کا حوالہ'))=>`<a class="source6" href="${e(u)}" target="_blank" rel="noopener noreferrer">${e(n)} ↗</a>`;
const cat=k=>t(k,({Admissions:'داخلے',Fees:'فیس',Exams:'امتحانات',Scholarships:'وظائف',Results:'نتائج',Transport:'ٹرانسپورٹ',Campus:'کیمپس',})[k]);
const active=()=>Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'today';
const tabs={today:t('Overview','جائزہ'),ask:t('Ask PU Waly','سوال پوچھیں'),alerts:t('Reminders','یاد دہانیاں'),settings:t('Preferences','ترجیحات')};
const names={today:t('My PU Waly','میرا پی یو'),ask:tabs.ask,alerts:tabs.alerts,settings:tabs.settings,};
const roles=['Student','Applicant','Both'],roleLabel=n=>t(n,({Student:'طالب علم',Applicant:'درخواست گزار',Both:'دونوں'})[n]);
const plan=()=>read('puwaly.plan.4',{saved:[],done:[]});
const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString(ur?'ur-PK':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const btn=(title,attr='',kind='ghost6')=>`<button type="button" class="${kind}" ${attr}>${e(title)}</button>`;
const link=(url,label)=>`<a class="go6" href="${e(url)}">${e(label)} ↗</a>`;
const card=(title,body,end='')=>`<section class="card6"><div class="row6"><h2>${title}</h2>${end}</div>${body}</section>`;
const empty=s=>`<p class="empty6">${s}</p>`;
const item=(name,meta,action='')=>`<div class="item6"><div><strong dir="auto">${e(name)}</strong><small>${e(meta)}</small></div><div class="tools6">${action}</div></div>`;
const input=(id,label,v='',attr='')=>`<label>${label}<input id="${id}" value="${e(v)}" ${attr}></label>`;
const select=(id,label,values,v,format=x=>x)=>`<label>${label}<select id="${id}">${values.map(x=>`<option value="${e(x)}" ${x===v?'selected':''}>${e(format(x))}</option>`).join('')}</select></label>`;
const submit=n=>`<button type="submit" class="solid6">${n}</button>`;
const val=id=>$(id).value.trim();
const download=(name,data,type='application/json')=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
let timer;
function message(s){$('status6').hidden=false;$('status6').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('status6').hidden=true,4200)}
function persist(){A.save();A.count();if(!A.stored())message(t('Browser storage unavailable. Changes are temporary.','براؤزر میں تبدیلیاں محفوظ نہیں ہو سکیں۔'))}
const arr=x=>Array.isArray(x)?x:[];
const codes=()=>arr(plan().saved).map(id=>PU_WALY_PROGRAMS.find(p=>p.code===id)).filter(Boolean);
function notice(r,actions=false){
 const status=V9.status(r)+' · '+date(r.date);
 const dest=r.checked?external(r.url):r.url?link(r.url,t('View','دیکھیں')):'';
 const read=S.read.includes(r.id);
 return item(r[ur?'ur':'en'],cat(r.category)+' · '+status+(r.time?' · '+r.time:'')+(r.checked?' · '+t('Checked ','تصدیق ')+date(r.checked):''),dest+(actions?btn(read?t('Undo','واپس'):t('Dismiss','ہٹائیں'),'data-dismiss="'+e(r.id)+'"'):''))
}
function overview(){
 const saved=codes();
 const metrics=[
 [saved.length,t('Saved degrees','محفوظ پروگرام'),'planner.html#saved'],
 [S.stars.length,t('Favourites','پسندیدہ'),'opportunities.html'],
 [A.due().length,t('Alerts','اطلاعات'),'me.html#alerts'],
 [PU_WALY_PROGRAMS.length,t('Programmes','پروگرام'),'programs.html']
 ];
 const programs=card(t('Saved guides','محفوظ رہنمائی'),saved.map(p=>item(p.name,p.campus,link('programs/'+p.code+'.html',t('Details','تفصیل')))).join('')||link('programs.html',t('Browse programs','پروگرام دیکھیں')),link('planner.html#compare',t('Compare','موازنہ')));
 const fav=PU_WALY_OPPORTUNITIES.filter(x=>S.stars.includes(x.id));
 const suggestions=PU_WALY_PROGRAMS.filter(p=>(S.campus||S.focus)&&(!S.campus||p.campuses.includes(S.campus))&&(!S.focus||normalizePU(p.name+' '+p.aliases+' '+p.department).includes(normalizePU(S.focus)))&&!saved.includes(p)).slice(0,4);
 box.innerHTML=(!S.configured?`<div class="tip6">${t('Tailor your dashboard by campus, subject and reminder topics.','کیمپس، مضمون اور یاد دہانیوں کے مطابق ڈیش بورڈ ترتیب دیں۔')} ${link('#settings',t('Set preferences','ترجیحات منتخب کریں'))}</div>`:'')+
 `<div class="metrics6">${metrics.map(([n,title,url])=>`<a href="${url}"><span>${title}</span><b>${n}</b><i>↗</i></a>`).join('')}</div>
 <div class="grid6"><div>${programs}</div><div>`+
 card(t('Coming up','آنے والے کام'),A.list().filter(r=>!S.read.includes(r.id)).slice(0,4).map(r=>notice(r)).join('')||empty(t('No upcoming items for your selected topics.','منتخب موضوعات پر کوئی نئی اطلاع نہیں۔')),link('#alerts',tabs.alerts))+
 card(t('Ask a question','سوال پوچھیں'),`<form id="quick6">${input('q6',t('English, Urdu or Roman Urdu','انگریزی، اردو یا رومن اردو'),'','required maxlength="260" dir="auto" placeholder="GPA kaise nikalein?"')}${submit(t('Ask','پوچھیں'))}</form>`)+
 (S.campus||S.focus?card(t('Based on your preferences','آپ کی ترجیحات کے مطابق'),suggestions.map(p=>item(p.name,p.campus,link('programs/'+p.code+'.html',t('Explore','دیکھیں')))).join('')||empty(t('No more matching catalogue titles.','مزید پروگرام نہیں ملے۔'))):'')+
 card(t('Bookmarked notices','محفوظ اعلانات'),A.list().concat(PU_NOTICES).filter((r,i,a)=>a.findIndex(x=>x.id===r.id)===i&&A.read('book8',[]).includes(r.id)).map(r=>item(r[ur?'ur':'en'],date(r.date),external(r.url))).join('')||link('index.html#updates',t('Explore notices','اعلانات دیکھیں')))+
 card(t('Favourite opportunities','پسندیدہ مواقع'),fav.map(x=>item(x.title,x.category,external(x.officialSource))).join('')||empty(t('Save a reference from Opportunities to keep it here.','مواقع کے صفحے سے پسندیدہ معلومات محفوظ کریں۔')),link('opportunities.html',t('Browse','مواقع')))+
 '</div></div>';
 $('quick6').onsubmit=ev=>{ev.preventDefault();question=val('q6');location.hash='ask'}
}
function settings(){
 const campus=[...new Set(PU_WALY_PROGRAMS.flatMap(p=>p.campuses))];
 box.innerHTML='<div class="grid6"><div>'+card(t('Profile on this device','اس آلے پر پروفائل'),`<form id="profile6" class="form6">${input('name6',t('Display name · optional','نام · اختیاری'),S.name,'maxlength="45" dir="auto"') }${select('role6',t('I am a','میرا کردار'),roles,S.role,roleLabel)}${select('campus6',t('Campus','کیمپس'),['',...campus],S.campus,x=>x||t('All campuses','تمام کیمپس'))}${input('focus6',t('Subject or abbreviation · English','مضمون کا انگریزی نام'),S.focus,'maxlength="65" placeholder="Computer Science, BSCS…"')}${select('language6',t('Dashboard language','زبان'),['en','ur'],S.lang,k=>k==='ur'?'اردو':'English')}${submit(t('Save preferences','محفوظ کریں'))}</form>`)+
 card(t('Privacy','رازداری'),empty(t('Stored in this browser only. Use a private device. Reset removes this profile, favourites, and notice preferences. Your admission planner and resource bookmarks have separate storage.','صرف اس براؤزر میں محفوظ ہے۔ ری سیٹ کرنے سے یہ پروفائل، پسندیدہ مواقع، مسودے اور یاد دہانیاں ختم ہوں گی۔ داخلہ پلانر اور طلبہ مرکز کے ریکارڈ الگ ہیں۔'))+btn(t('Reset profile','پروفائل صاف کریں'),'id="reset6"'))+'</div><div>'+
 card(t('Offline & install','آف لائن اور انسٹالیشن'),`<p id="offline6">${t('Checking offline support…','آف لائن دستیابی کی جانچ جاری ہے…')}</p>`+empty(t('Open once over HTTPS or localhost. The catalogue, calculators, saved content and assistant work offline after setup. External PU documents need internet.','پہلے HTTPS یا لوکل ہوسٹ پر کھولیں۔ پروگرام، کیلکولیٹر اور معاون بعد میں آف لائن کام کرتے ہیں۔ جامعہ کی ویب سائٹ کے لیے انٹرنیٹ چاہیے۔'))+btn(t('Install or view instructions','انسٹالیشن کی ہدایات'),'id="install6"','solid6'))+
 card(t('Sources & language','ذرائع اور زبان'),empty(t('The personalised dashboard and assistant support English and Urdu. Original PU titles, reference documents and older tools retain their source language. Data snapshot · 21 December 2026.','ذاتی ڈیش بورڈ اور معاون اردو اور انگریزی میں ہیں۔ اصل عنوانات، دستاویزات اور پرانے ٹولز اپنی زبان میں ہیں۔ معلومات 21 دسمبر 2026 تک کی ہیں۔'))+external(pu+'program')+' · '+link('#alerts',tabs.alerts))+'</div></div>';
 $('profile6').onsubmit=ev=>{
  ev.preventDefault();Object.assign(S,{name:val('name6'),role:val('role6'),campus:val('campus6'),focus:val('focus6'),lang:val('language6'),configured:true});
  persist();if(!A.stored())return;
  location.hash='today';if(S.lang!==(ur?'ur':'en'))location.reload()
 };
 $('reset6').onclick=()=>{if(confirm(t('Remove your local profile and preferences?','پروفائل اور مسودے حذف کریں؟'))){localStorage.removeItem(A.key);localStorage.removeItem('puwaly.sent.8');localStorage.removeItem('recent8');localStorage.removeItem('book8');location.reload()}};
 $('install6').onclick=A.install;
 A.worker.then(reg=>{if($('offline6'))$('offline6').textContent=reg?t('Offline files ready on this device.','آف لائن فائلیں تیار ہیں۔'):t('Offline installation unavailable here. Use the included local preview server or HTTPS.','یہاں انسٹالیشن دستیاب نہیں۔ مقامی سرور یا HTTPS استعمال کریں۔')})
}
function alerts(){
 const list=A.list(),fresh=A.due();
 box.innerHTML='<div class="grid6"><div>'+card(t('Your reminders','آپ کی یاد دہانیاں'),empty(t('Pakistan time. Graduate dates follow notice 726. Exam dates apply only to the programmes in schedule 399. This feed uses dated snapshots, without live monitoring.','پاکستانی وقت۔ گریجویٹ تاریخیں اشتہار 726 اور امتحانات شیڈول 399 کے متعلقہ پروگراموں کے لیے ہیں۔ یہ براہ راست اپ ڈیٹ نہیں ہوتا۔'))+
 (list.filter(r=>!S.read.includes(r.id)).map(r=>notice(r,true)).join('')||empty(t('No active reminders. Choose notice topics.','کوئی یاد دہانی نہیں۔ موضوع منتخب کریں۔')))+
 `<details><summary>${t('Dismissed','ہٹائی گئی اطلاعات')}</summary>${list.filter(r=>S.read.includes(r.id)).map(r=>notice(r,true)).join('')}</details>`,btn(t('Calendar file','کیلنڈر فائل'),'id="ics6"'))+'</div><div>'+
 card(t('Reminder topics','یاد دہانی کے موضوعات'),`<form id="topics6"><div class="topics6">${A.categories.map(k=>`<label><input type="checkbox" value="${k}" ${S.interests.includes(k)?'checked':''}>${cat(k)}</label>`).join('')}</div>${select('lead6',t('Alert window','کتنے دن پہلے'),[0,1,3,7,14],S.lead,v=>v+' '+t('days','دن'))}${submit(t('Update topics','محفوظ کریں'))}</form>`+
 empty(t('Alerts work while a tab is open. Export dates for calendar reminders.','براؤزر میں ویب سائٹ کھلی رکھیں۔'))+
 btn(S.browser?t('Turn off browser alerts','براؤزر اطلاعات بند کریں'):t('Enable browser alerts','براؤزر اطلاعات فعال کریں'),'id="notify6"'))+
 '</div></div>';
 $('topics6').onsubmit=ev=>{ev.preventDefault();S.interests=[...box.querySelectorAll('input:checked')].map(x=>x.value);S.lead=+val('lead6');persist();alerts();A.check()};
 box.onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const id=b.dataset.dismiss;
  if(id){S.read=S.read.includes(id)?S.read.filter(v=>v!==id):S.read.concat(id);persist();alerts()}
 };
 $('notify6').onclick=async()=>{
  if(S.browser){S.browser=false;persist();alerts();return}
  if(!A.secure||!('Notification'in window)||!('serviceWorker'in navigator))return message(t('Use a supported browser over HTTPS or localhost.','HTTPS یا لوکل ہوسٹ پر معاون براؤزر استعمال کریں۔'));
  try{
   if(await Notification.requestPermission()!=='granted'||!await A.worker)throw Error();
   S.browser=true;persist();alerts();A.check()
  }catch{message(t('Notifications are unavailable or blocked by your browser.','براؤزر نے اطلاع کی اجازت نہیں دی۔'))}
 };
 $('ics6').onclick=()=>{
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PU Waly//Personal//EN'];
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const ics=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
  for(const r of list.filter(x=>!S.read.includes(x.id)&&dayGap(x.date)>=0)){
   const start=new Date(r.date+'T'+(r.time||'09:00')+':00+05:00');
   let hash=0;for(const c of r.id)hash=(hash*31+c.charCodeAt(0))>>>0;
   rows.push('BEGIN:VEVENT','UID:'+hash+'@puwaly.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'SUMMARY:'+ics(r[ur?'ur':'en']),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:PU Waly','TRIGGER:'+(r.time?'PT0M':'-P'+S.lead+'D'),'END:VALARM','END:VEVENT')
  }
  if(rows.length===3)return message(t('No upcoming reminders.','کوئی آئندہ اطلاع نہیں۔'));
  rows.push('END:VCALENDAR','');
  const fold=line=>{let s='',v='';for(const c of line){if(new TextEncoder().encode(s+c).length>72){v+=s+'\r\n ';s=''}s+=c}return v+s};
  download('PU-Waly-reminders.ics',rows.map(fold).join('\r\n'),'text/calendar')
 }
}

// TF-IDF nearest-neighbour intent classification. The returned text is editorial, never generated.
const tokens=s=>(s.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!('the a i my how to in for of do what can is an when are and pu university Punjab ki ka k ko ke ha hai hain se kya main mein kab kitna chahiye kar liye hun ga gi hai ho hai کیسے کا کی کے ہے میں سے اور پر کیا ہیں کب کتنی'.toLowerCase().split(' ').includes(w)));
const samples=ANSWERS6.flatMap((r,i)=>r[2].split('|').map(s=>[i,tokens(s)]));
const freq=new Map();
for(const [,ws] of samples)for(const w of new Set(ws))freq.set(w,(freq.get(w)||0)+1);
function vector(ws){
 const map=new Map();
 for(const w of ws)if(freq.has(w))map.set(w,Math.log(1+samples.length/freq.get(w)));
 const size=Math.hypot(...map.values())||1;
 for(const [k,v] of map)map.set(k,v/size);
 return map
}
const model=samples.map(([i,ws])=>[i,vector(ws)]);
function answer(q){return V9.answer(q)}
let question='',history=[];
try{question=sessionStorage.getItem('pu.ask.once')||'';sessionStorage.removeItem('pu.ask.once')}catch{}
function ask(){
 const samples=ur?['حاضری کتنی ضروری ہے؟','ہاسٹل کیسے ملے گا؟','پرانے پرچے','بس پاس','جی پی اے']:['How much attendance is required?','BSCS after pre-medical?','Bus pass kaise banay ga?','Hostel eligibility','Spring 2027 interviews'];
 box.innerHTML='<div class="grid6"><div>'+card(t('Ask about Punjab University','پنجاب یونیورسٹی کے بارے میں پوچھیں'),`<p>${t('English, Urdu and Roman Urdu. This local search assistant matches your question to reviewed answers and programme records. Ask one topic at a time.','اردو، رومن اردو یا انگریزی میں ایک وقت میں ایک سوال پوچھیں۔ معاون آپ کے سوال کو محفوظ جوابات اور پروگراموں سے ملاتا ہے۔')}</p><form id="ask6" class="inline6"><input id="query6" dir="auto" aria-label="${tabs.ask}" maxlength="260" required placeholder="${t('Ask about merit, fees, transport…','داخلہ، فیس، ٹرانسپورٹ…')}">${submit(t('Ask','پوچھیں'))}</form><div class="chips6">${samples.map(n=>btn(n,'data-ask="'+e(n)+'"')).join('')}</div><div id="replies6" aria-live="polite">${history.join('')}</div>`,btn(t('Clear','صاف کریں'),'id="clear6"'))+'</div><div>'+
 card(t('Browse topics','موضوعات'),`<div class="topics6">${ANSWERS6.map(r=>btn(r[ur?1:0],'data-ask="'+e(r[2].split('|')[ur?2:0])+'"')).join('')}</div>`)+empty(t('Source snapshot · 21 Dec 2026. No live status, personal results or admission predictions. Questions stay on your device.','معلومات 21 دسمبر 2026 تک۔ ذاتی نتائج، براہ راست معلومات اور پیش گوئی دستیاب نہیں۔ سوالات آلے پر رہتے ہیں۔'))+'</div></div>';
 let pending='';
 const submitQ=q=>{if(!q.trim())return;
 if(pending&&/^(old campus|new campus|morning|self-supporting|2026–27)$/i.test(q))q=pending+' '+q;
 const response=answer(q);
 pending=/BSCS|computer science|کمپیوٹر سائنس/i.test(q)&&/fee|fees|merit|فیس|میرٹ/i.test(q)&&!/free guidance only|password|otp|@|\d{7}/i.test(q+response)?q:'';
 const choices=pending?(!/old campus|new campus/i.test(q)?['Old Campus','New Campus']:!/morning|self-supporting/i.test(q)?['Morning','Self-supporting']:!/20[0-9]{2}/.test(q)?['2026–27']:[]):[];
 history=[response,...history].slice(0,6);$('replies6').innerHTML=(choices.length?'<div class="topics6">'+choices.map(x=>btn(x,'data-ask="'+x+'"')).join('')+'</div>':'')+history.join('');$('query6').value=''};
 $('ask6').onsubmit=ev=>{ev.preventDefault();submitQ(val('query6'))};
 box.onclick=ev=>{const b=ev.target.closest('[data-ask]');if(b)submitQ(b.dataset.ask)};
 $('clear6').onclick=()=>{pending='';history=[];$('replies6').innerHTML=''};
 if(question){submitQ(question);question=''}
}
function render(){
 const k=active();
 $('my6').dir=ur?'rtl':'ltr';$('my6').lang=ur?'ur':'en';
 $('context6').textContent='PU WALY   /   '+roleLabel(S.role);
 $('heading6').textContent=names[k];document.title=names[k]+' | PU Waly';
 $('hello6').textContent=(S.name?t('Welcome, ','خوش آمدید، ')+S.name+' · ':'')+(S.campus||t('All campuses','تمام کیمپس'))+(S.focus?' · '+S.focus:'');
 $('day6').textContent=new Date(today()).toLocaleDateString(ur?'ur-PK':'en-GB',{weekday:'long'});$('date6').textContent=date(today());
 $('tabs6').innerHTML=Object.entries(tabs).map(([id,n])=>`<a href="#${id}" ${id===k?'aria-current="page"':''}>${n}</a>`).join('');
 box.onclick=null;({today:overview,ask,alerts,settings})[k]()
}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
window.addEventListener('pageshow',ev=>{if(ev.persisted)render()});
window.addEventListener('storage',()=>{if(active()==='today')overview()});
render()
})();
