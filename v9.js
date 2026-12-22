const V9=(()=>{
const R=DATA9.refs,S=R.sources,$=id=>document.getElementById(id),e=v=>escPU(String(v)),a=(url,n)=>`<a href="${e(url)}">${e(n)} ↗</a>`;
const live=(x,now=Date.now())=>x.status==='published'&&(!x.expires||Date.parse(x.expires)>=now);
const status=(x,now=Date.now())=>!live(x,now)?'Expired':(x.starts||x.date)<=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date(now))?'Ongoing / today':'Upcoming';
function dates(rows,d){
 const all=rows.filter(x=>x.status==='published');
 const general=all.find(r=>r.id==='pu-0');
 if(general&&d){const i=all.indexOf(general);all[i]={...general,priority:false};all.push({...general,id:'subject-'+PU_DATES8.indexOf(d),date:d[3],starts:d[3],expires:d[3]+'T17:00:00+05:00',priority:general.priority,en:d[0]+' · department interview, 9 am–5 pm PKT. Confirm with department.',ur:d[0]+' · شعبے کے انٹرویو کی تاریخ۔ وقت کی تصدیق کریں۔'});}
 return all.sort((x,y)=>x.date.localeCompare(y.date))
}
function rank(all,raw,w){
 const campus=Guide8.requestedCampus(raw),shift=Guide8.requestedShift(raw);
 w=w.filter(x=>!['self','support','supporting','morning','evening','replica','صبح','شام','سیلف','ریپلیکا'].includes(x));
 if(campus)w=w.filter(x=>!['old','new','campus','allama','iqbal','quaid','e','azam','jhelum','gujranwala','اولڈ','نیو','کیمپس'].includes(x));
 const bs=/\bbs\s*cs\b|بی ایس سی ایس|\bbs computer science/i.test(raw);
 return all.filter(p=>{
 const info=[p.name,p.campus,p.aliases,p.department,p.faculty,...p.modes].join(' ').toLowerCase();
 if(bs&&!/^bs\s*\(?computer science/i.test(p.name))return false;
 if(campus&&!p.campuses.some(x=>Guide8.campusName(x)===campus))return false;
 if(shift&&!Guide8.availableShifts(p).includes(shift))return false;
 return w.every(x=>info.includes(x))
 }).sort((p,q)=>Number(/^BS Computer Science\b/i.test(q.name))-Number(/^BS Computer Science\b/i.test(p.name))||p.name.length-q.name.length)
}
function links(s,p=null){
 const to=(page,hash='')=>p?Guide8.contextURL(p,page,hash,s):page+hash;
 if(/merit list|میرٹ لسٹ/i.test(s))return [['Published merit lists','Select your intake on PU’s site.',S.lists]];
 if(/(merit|میرٹ).*(calculator|calculate|کیلکولیٹر|check|check kar)|aggregate|calculator.*merit/i.test(s))return [['Check My Merit','Selected programs · exact session and shift.',to('calculator.html')]];
 if(/merit|میرٹ/i.test(s))return [['Historical merit','Check session, campus and shift; exact records are in Check My Merit.',to('planner.html','#merit')],['Check My Merit','Supported formulas and exact lists.',to('calculator.html')]];
 if(/bus|بس|ٹرانسپورٹ/i.test(s))return [['Bus finder','Search by route or stop.','student.html#bus']];
 if(/roll number/i.test(s))return [['Examination services','Choose your exam on the university site.','https://pu.edu.pk/']];
 if(/fee|tuition|فیس/i.test(s))return [['Tuition guide',p?p.name+' · '+(Guide8.context(p,s).get('campus')||p.campus):'Choose a matching program below or browse published fee groups.',to('planner.html','#fees')]];
 if(/eligibility|اہلیت/i.test(s))return [['Eligibility',p?p.name:'Check the qualification requirements.',to('planner.html','#eligibility')]];
 return [['Admission Guide','اہلیت، ٹیسٹ اور داخلہ · check current notices.','index.html#journey']]
}
function budget(r,above,unknown,b){
 if(!b.validity.valid)return 'Enter a valid, non-negative tuition ceiling.';
 return `<p>${r.length+above.length+unknown.length} catalogue matches · Lahore tuition groups, 2026–27. Other charges excluded. Checked ${R.checked}. ${a(S.fees,'PU fees')}</p>`+[[r,b.value?'Within tuition budget':'Published tuition group'],[unknown,'Fee not verified'],[above,'Above tuition budget']].map(([l,h])=>l.length?`<h3>${h} (${l.length})</h3><ul>${l.slice(0,6).join('')}</ul>${l.length>6?`<details><summary>Show remaining ${l.length-6}</summary><ul>${l.slice(6).join('')}</ul></details>`:''}`:'').join('')
}
function home(t){
 const p=dates(PU_NOTICES,PU_DATES8.find(r=>r[0]===PU_APP.state.dept8)).find(x=>x.priority&&live(x)&&x.checked<=PU_APP.today());
 const paths=[
 ['calculator.html',t('Check My Merit','میرٹ چیک کریں'),t('Selected programs','منتخب پروگرام')],
 ['index.html#journey',t('Admission Guide','داخلہ گائیڈ'),t('From test to application','ٹیسٹ سے درخواست تک')],
 ['index.html#campus',t('Campus Life','کیمپس کی زندگی'),t('Transport, hostels and more','ٹرانسپورٹ، ہاسٹل اور مزید')]
 ];
 return `${p?`<div id="priority9" data-end="${p.expires}"><a href="${e(p.url)}"><strong>${t('PU notice','جامعہ کا اعلان')}</strong><span>${e(PU_APP.ur?p.ur:p.en)} <span aria-hidden="true">↗</span><small class="notice-meta93">${e(p.session)} · checked ${new Date(p.checked).toLocaleDateString('en-GB',{month:'short',day:'numeric',year:'numeric'})} · until ${e(new Date(p.expires).toLocaleString('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}))} PKT</small></span></a></div>`:''}
 <div class="cover7 cover92"><div class="container intro9"><div><small>${t('INDEPENDENT STUDENT GUIDE','آزاد طلبہ رہنمائی')}</small><h1>${t('Find your next step at <em>PU.</em>','پنجاب یونیورسٹی میں <em>اپنا اگلا قدم</em> تلاش کریں۔')}</h1></div>
 <div class="search92"><label for="search7">${t('Search programmes and guides','پروگرام اور رہنمائی تلاش کریں')}</label><input id="search7" type="search" maxlength="100" autocomplete="off" placeholder="${t('Try BSCS Lahore or hostel','مثلاً ہاسٹل یا داخلہ')}"></div></div></div>
 <div class="container body7 home92"><div id="result7" aria-live="polite"></div><div id="start92"><h2>${t('Start here','یہاں سے شروع کریں')}</h2><div class="routes9">${paths.map(([u,n,d],i)=>`<a href="${u}"><small class="num92" aria-hidden="true">${['▤','↗','⌖'][i]}</small><div><strong>${n}</strong><small>${d}</small></div><span aria-hidden="true">↗</span></a>`).join('')}</div>
 <div class="aud11"><a href="contacts.html">${t("Departments","شعبہ جات")}</a><a href="directory.html">${t("PU resources","جامعہ کے وسائل")}</a><a href="student.html#papers">${t("Past papers","پرانے پرچے")}</a><a href="student.html#gpa">GPA / CGPA</a><a href="hubs.html#scholarships">${t("Scholarships","وظائف")}</a><a href="network.html">${t("Community","کمیونٹی")}</a></div><div class="browse92"><a href="programs.html">${t('Programmes','پروگرام')}</a><a href="index.html#updates">${t('Notices','اطلاعات')}</a><details><summary>${t('More student resources','مزید طلبہ وسائل')}</summary><div class="more92">${[
 ['student.html#papers',t('Past papers','پرانے پرچے')],['index.html#admissions',t('Find my program','اپنا پروگرام تلاش کریں')],['index.html#library',t('Academics','تعلیم')],['index.html#careers',t('Opportunities','مواقع')],['planner.html#documents',t('My applicant checklist','میری داخلہ چیک لسٹ')],['hubs.html',t('Student guidance centre','طلبہ رہنمائی')],['index.html#tools',t('Tools','اوزار')],['network.html',t('Community','کمیونٹی')],['contacts.html',t('Contacts','رابطے')]
 ].map(([u,n])=>a(u,n)).join('')}</div></details><button type="button" id="forget93" hidden>${t('Clear search history','تلاش کی تاریخ مٹائیں')}</button></div></div></div>`
}
function quick(){return ''}
function journey(){
 return `<div class="cover7"><div class="container banner7"><small>PU WALY / FREE GUIDANCE</small><h1>Admission Guide</h1><p>Choose your level and session first. Only PU receives applications and makes decisions.</p></div></div><div class="container body7"><ol class="steps9">${[
 ['Check eligibility','Confirm level, subjects, campus, category and shift in the rules for your intake.','planner.html#eligibility',S.rules],
 ['Find your entry test','Read the intake notice for the accepted test, registration dates and exemptions.','entry-test.html',S.admissions],
 ['Check your merit','Use only a matching formula. Historical lists cannot tell you whether you will get in.','calculator.html',S.lists],
 ['Apply through PU','Confirm the programme is open. Follow the current PU notice to its application portal. Keep documents, passwords and payment details private.','planner.html#documents',S.admissions],
 ['Read the published list','Check the campus, programme, category, shift, round and any corrections on PU’s directory.','planner.html#merit',S.lists],
 ['Follow PU’s instructions','If listed, confirm document deadlines and dues directly with the department. Never pay PU Waly or a community volunteer.','contacts.html',S.fees]
 ].map(([name,body,local,url])=>`<li><h2>${name}</h2><p>${body}</p>${a(local,'Guide')} · ${a(url,'PU source')}</li>`).join('')}</ol><p>${a('planner.html#documents','My applicant checklist')} · Source review · ${R.checked} · ${a('network.html#report','Report a correction')}</p></div>`
}
function answer(q){
const s=q.toLowerCase().replace(/بی ایس سی ایس/g,'bscs'),ur=PU_APP.ur||/[\u0600-\u06ff]/.test(q);
const reply=(en,u,src,next)=>`<div class="talk6" dir="auto"><strong>${e(q)}</strong><p>${ur?u:en}</p>${a(src,ur?'اصل حوالہ':'PU source')} · ${a(next,next==='index.html#journey'?(ur?'داخلہ گائیڈ':'Admission Guide'):(ur?'اگلا قدم':'Next step'))}<small> · ${R.checked}</small></div>`;
const no=()=>reply('I can’t verify that answer. Check the current notice or contact the department.','مستند جواب دستیاب نہیں۔ جامعہ سے تصدیق کریں۔',S.admissions,'contacts.html');
const delegated=/(?:my|meri|mera|meray|mere|personal|individual)\b.{0,45}\b(?:application\s+status|status|admission result)|(?:application\s+status|status)\b.{0,30}\b(?:my|meri|mera|mere|roll number)|do my admission|apply\b.*\bfor (?:me|us)\b|on my behalf|(?:can|will|could|would) you (?:please )?(?:apply|submit)(?!\b.{0,60}\byourself\b)|submit my application|pay (?:you|pu\s*waly)|(?:send|give) (?:you|pu\s*waly) (?:money|payment)|(?:tum|aap) ko (?:pay|payment|paise|paisy|pese|paisay)|(?:payment|money|fees?) to (?:you|pu waly)|karwa|(?:mere|meray|meri|mera|mery|merey) .*(?:apply|submit|kar do|krdo)|(?:apply|admission).*(?:kar|kr)\s*(?:do|den|dein|doge)|کروا|otp|pass\s*word|پاس ورڈ|میری.*(?:درخواست|سٹیٹس)/.test(s);
if(delegated)return reply('We offer free guidance only. We cannot apply, access your status or take payment. Never share passwords or OTPs.','ہم صرف مفت رہنمائی دیتے ہیں، داخلہ نہیں کرواتے۔',S.admissions,'index.html#journey');
if(/guarantee|guaranteed|sure admission|پکا داخلہ/.test(s))return reply('No admission guarantee is possible. Only PU determines eligibility and selection under the applicable rules and published lists.','داخلے کی ضمانت ممکن نہیں۔ فیصلہ جامعہ کے قواعد اور فہرست کے مطابق ہوتا ہے۔',S.admissions,'index.html#journey');
if(/(?:admission|application).{0,25}(?:status|announce)|(?:status|announcement).{0,35}admission|(?:admission|dakhla).{0,20}(?:kab|open|start)/.test(s))return reply('For public admission announcements, check the matching intake on PU’s official notices. We cannot verify that an intake is open or access an individual application.','داخلے کے عوامی اعلانات متعلقہ سیشن میں جامعہ کی ویب سائٹ پر دیکھیں۔',S.admissions,'index.html#journey');
if(/\b(?:apply|application process|admission procedure|how to get admission)\b|اپلائی/.test(s)&&!/scholarship|hostel|job|refund/.test(s)){
 const missing=[];
 if(!/\b(?:bscs|bsse|bsit|bsds|bsai|bba|bbit|llb|llm|pharm[ -]?d|bsc|mba|mcom|m\.?phil|phd|dpt|adp|bs\s+[\w]+|bs\(cs\)|computer science)\b/.test(s))missing.push('program');
 if(!Guide8.requestedCampus(s))missing.push('campus');
 if(!Guide8.requestedSession(s))missing.push('intake year');
 return reply('Follow the Admission Guide. Check eligibility and test requirements, then open the matching PU notice and use its application link yourself. Taking the test alone does not confirm applications are open.'+(missing.length?' Please specify your '+missing.join(', ')+'.':''),'داخلہ گائیڈ میں اہلیت اور ٹیسٹ کی شرائط دیکھیں۔ متعلقہ سرکاری اعلان میں دیے گئے لنک سے خود درخواست دیں۔ داخلے کھلے ہونے کی تصدیق نہیں۔ پروگرام، کیمپس اور سال بتائیں۔',S.admissions,'index.html#journey')
}
if(/(fee|tuition|merit|فیس|میرٹ)/.test(s)&&/jhelum|gujranwala|جہلم|گوجرانوالہ/.test(s)&&!/merit list/.test(s))return no();
if(/(attendance|hazri|حاضری|pre.medical|past papers|پرانے پرچے|جی پی اے|\bgpa\b)/.test(s)&&typeof ANSWERS6!=='undefined'){
 const key=/attendance|hazri|حاضری/.test(s)?'Attendance':/past papers|پرانے/.test(s)?'Past papers':/gpa|جی پی/.test(s)?'GPA':'Computing eligibility';
 if(key==='Computing eligibility'&&!/bscs|computer science/.test(s))return no();
 const r=ANSWERS6.find(x=>x[0].startsWith(key));if(r)return reply(r[3],r[4],new URL(r[5],'https://pu.edu.pk/').href,r[6])
}
if(/hostel|ہاسٹل/.test(s))return reply('Check hostel conditions with the office. Room and mess costs are separate from tuition.','ہاسٹل کے اخراجات متعلقہ دفتر سے معلوم کریں۔',S.contacts,'student.html#hostels');
if(/fee|tuition|فیس/.test(s)){
 const am=/morning|صبح/.test(s),self=/self|سیلف/.test(s),old=/old campus|allama|اولڈ/.test(s),nw=/new campus|quaid|نیو/.test(s);
 if(/jhelum|gujranwala|جہلم|گوجرانوالہ|evening|replica|fifth|5th|202[0-5]|2028|2029|203\d|\b(ms|phd|msc|bsit|bsse)\b/.test(s)||/2027/.test(s)&&!/2026/.test(s)||/2026[–/-](?!27\b|2027\b)/.test(s))return no();
 if(!/bscs|bs computer science/.test(s)||am===self||old===nw||!/2026/.test(s))return reply('Which degree, campus, shift and intake? For example, BSCS Old Campus self-supporting 2026–27.','پروگرام، کیمپس، شفٹ اور سیشن بتائیں۔',S.fees,'index.html#admissions');
 if(nw&&self||/quota|reserved|overseas|foreign|hostel|scholarship/.test(s))return no();
 return reply('BSCS · '+(nw?'New':'Old')+' Campus · '+(self?'self-supporting':'morning')+' · 2026–27 tuition group Rs '+(self?'132,500':'55,000')+' per term, before other charges.','۲۰۲۶–۲۷ میں فی سمسٹر ٹیوشن '+(self?'132,500':'55,000')+' روپے۔ دوسرے اخراجات الگ ہیں۔',S.fees+'#page='+(self?3:2),'planner.html?program='+(self?'900196&shift=Self-supporting':'900097&shift=Morning')+'&campus='+encodeURIComponent(nw?'New Campus':'Old Campus')+'&session=2026%E2%80%9327#fees')
}
if(/merit list|میرٹ لسٹ/.test(s))return reply('Check the published round on PU’s directory. We cannot check your result.','متعلقہ فہرست جامعہ کی ویب سائٹ پر دیکھیں۔',S.lists,'index.html#journey');
if(/merit|aggregate|میرٹ/.test(s))return reply('Choose the exact session, campus, shift and category to compare like records.','سیشن، کیمپس، شفٹ اور زمرہ منتخب کریں۔',S.lists,(()=>{const rows=V9.rank(PU_WALY_PROGRAMS,s,Guide8.words(s).filter(w=>!['merit','calculator','aggregate','check','calculate'].includes(w)));return rows.length===1?Guide8.contextURL(rows[0],'calculator.html','',s):'calculator.html'})());
if(/lost|missing card|گم/.test(s))return reply('Contact the issuing office. Keep identifying details private.','متعلقہ دفتر سے رابطہ کریں۔',S.contacts,'network.html#lost');
if(/complaint|شکایت/.test(s))return reply('Use the appropriate PU complaints channel directly.','جامعہ سے براہ راست رابطہ کریں۔',S.complaints,'network.html#rules');
if(/interview|mphil|phd/.test(s)&&/spring 2027|726/.test(s))return reply('Select your subject. The department date may differ from the general window.','اپنا شعبہ منتخب کریں۔',S.graduate,'planner.html#calendar');
if(/scholar|وظیف/.test(s))return reply('Each scheme has its own eligibility and dates. Check the award notice.','وظیفے کی شرائط متعلقہ نوٹس میں دیکھیں۔',S.scholarship,'opportunities.html');
if(/admission|dakhla|داخلہ/.test(s))return reply('Check the session in the PU admissions directory, then follow the linked instructions.','متعلقہ سیشن کا اشتہار دیکھیں۔',S.admissions,'index.html#journey');
if(/bus|transport|بس /.test(s))return reply('Check the PU route chart for your stop and return trip.','بس کا راستہ جامعہ سے دیکھیں۔',S.transport,'student.html#bus');
if(typeof ANSWERS6!=='undefined'){
 const r=ANSWERS6.find(x=>[x[0],x[1],...x[2].split('|')].some(y=>y.toLowerCase()===s.trim()));
 if(r)return reply(r[3],r[4],new URL(r[5],'https://pu.edu.pk/').href,r[6]||'resources.html')
}
return no()
}
function merit(){
const fields=[['program','Degree',['BS Computer Science','BS Archaeology','BSc Electrical Engineering','Other']],['level','Entry',['First semester','Fifth semester','Graduate']],['campus','Campus',['Old Campus','New Campus','Jhelum','Gujranwala','Other']],['shift','Shift',['Morning','Self-supporting','Evening','Replica']],['category','Category',['Open merit','Reserved / quota','Other']],['session','Session',['2026–27','2025','2023','Other']]];
const select=(prefix,[id,label,values])=>`<label>${label}<select id="${prefix+id}"><option value="">Choose…</option>${values.map(x=>`<option>${e(x)}</option>`).join('')}</select></label>`;
const read=(prefix,fs)=>Object.fromEntries(fs.map(([id])=>[id,$(prefix+id).value]));
$('scope9').innerHTML=`<strong>Selected programs</strong><p>Base estimates use the selected session’s formula. Historical reference only. Four 2025 aggregates were located in indexed FCIT lists. The 2023 source could not be reopened on 22 December 2026. Confirm the list with PU. Exact comparisons require the same historical rules and list. ${a(S.archive,'PU’s 2025 summary')} groups some shifts or omits rounds and is for context only. Neither is an admission prediction.</p><small>Selected first-semester formulas only · PU rules checked ${R.checked}. Old = Allama Iqbal, New = Quaid-e-Azam.</small><div class="fields8">${fields.map(f=>select('m',f)).join('')}</div>`;
const query=new URLSearchParams(location.search),fillScope=prefix=>{
 if(!query.has('program'))return;
 for(const [id,key] of [['program','degree'],['campus','campus'],['shift','shift'],['level','entry']]){
  const el=$(prefix+id),v=query.get(key);
  if(v&&[...el.options].some(o=>o.value===v))el.value=v;
 }
 if(prefix==='m'&&query.get('session')==='2026–27')$('msession').value='2026–27';
 if(prefix==='h'&&['2023','2025'].includes(query.get('session')))$('hsession').value=query.get('session')
};
if(query.has('program')){
 $('scope9').insertAdjacentHTML('afterbegin','<p class="notice4">Selected listing · '+e(query.get('label')||query.get('program'))+'. Confirm each field against PU’s source. Unsupported combinations stay unavailable.</p>');
 fillScope('m')
}
const rule=()=>{let v=read('m',fields);return v.level==='First semester'&&R.formulas.find(f=>[v.program,v.campus,v.shift,v.session,v.category].every((x,i)=>x===f[i]))};
function reset(){
 const f=rule();$('resultValue').textContent='—';$('calcError').textContent='';$('calcBtn').disabled=!f;
 $('marks11').disabled=!f;
 const missing=fields.filter(([k])=>!$('m'+k).value).map(x=>x[1]);
 $('why11').textContent=f?'Ready · '+f[5]+'% academic + '+f[6]+'% test. Base estimate only.':missing.length?'Choose '+missing.join(', ')+' to unlock marks.':'No verified formula for this combination. Choose a supported formula above or enter your own weights below.';
 $('steps11').textContent='';
 for(const id of ['matObt','matTot'])$(id).parentElement.hidden=f?.[5]===67;
 $('formula').innerHTML=f?`${e(f.slice(0,5).join(' · '))}<br>${f[5]}% × ${f[5]===67?'qualifying exam %':'academic % [(SSC/4 + HSSC) ÷ (SSC total/4 + HSSC total) × 100]'} + ${f[6]}% × test %. ${a(S.rules+'#page='+f[7],'PU formula')}`:'Select every field. If no verified formula matches, calculation stays off. '+a(S.rules,'Check regulations')
}
$('formula').insertAdjacentHTML('beforebegin','<p id="steps11"></p>');
 $('scope9').insertAdjacentHTML('afterbegin','<label>Choose a supported combination<select id="fast11"><option value="">Select a first-semester open-merit formula…</option>'+R.formulas.map((f,i)=>'<option value="'+i+'">'+e(f.slice(0,4).join(' · '))+'</option>').join('')+'</select></label>');
 $('reset11').onclick=()=>{location.href='calculator.html'};
 document.querySelector('.calc-card').oninput=ev=>{
 if(ev.target===$('fast11')&&ev.target.value!==''){
 const f=R.formulas[ev.target.value];[f[0],'First semester',f[1],f[2],f[4],f[3]].forEach((v,i)=>$('m'+fields[i][0]).value=v)
 }else if(ev.target.tagName==='SELECT')$('fast11').value='';
 if(ev.target.tagName==='SELECT'&&query.has('program'))document.querySelector('#scope9 .notice4')?.remove();
 reset()};reset();
 $('marks11').onkeydown=ev=>{if(ev.key==='Enter')$('calcBtn').click()};
$('calcBtn').onclick=()=>{
 reset();const f=rule();if(!f)return;
 const pairs={};for(const k of f[5]===67?['int','test']:['mat','int','test']){
 const x=$(k+'Obt').valueAsNumber,y=$(k+'Tot').valueAsNumber;
 if(!Number.isFinite(x+y)||x<0||y<=0||x>y){$('calcError').textContent=({mat:'SSC',int:'Qualifying exam',test:'Entry test'})[k]+': enter marks from zero to the positive total.';$(k+(!Number.isFinite(y)||y<=0?'Tot':'Obt')).focus();return}
 pairs[k]=[x,y]
 }
 const [h,H]=pairs.int,[m,M]=pairs.mat||[0,0],[t,T]=pairs.test;
 $('resultValue').textContent=(f[5]*(h+m/4)/(H+M/4)+f[6]*t/T).toFixed(2)+'%';
 $('steps11').textContent='Academic contribution '+(f[5]*(h+m/4)/(H+M/4)).toFixed(3)+' + test contribution '+(f[6]*t/T).toFixed(3)+' points. Rounded after adding.';
 $('resultValue').scrollIntoView({block:'center'});
 if(f[5]===67&&t/T<.33)$('calcError').textContent='Below the published 33% engineering test minimum.'
};
const fs=[...fields,['round','Published round',['List 1','List 2','List 3','List 4','Final']]];
$('compare9').innerHTML=`<h2>Compare a past list</h2><p>Use an aggregate already calculated under that year’s rules. Do not transfer your current estimate. The archive contains ${R.cutoffs.length} exact BS Computer Science first-semester open-merit lists. Historical coverage does not indicate a current intake or shift.</p><div class="fields8">${fs.map(f=>select('h',f)).join('')}</div><label><input style="width:auto;min-height:0" type="checkbox" id="confirm9" disabled> I used the selected historical session’s rules, independently of the current estimate.</label><div><label>Same-session aggregate (%)<input disabled autocomplete="off" type="number" id="same9" step="any" min="0" max="100"></label></div><p id="gap9" role="status"></p><details class="disclose92"><summary>Verified exact lists (${R.cutoffs.length})</summary><ul>${R.cutoffs.map(r=>`<li>${e(r.session)} · ${e(r.campus)} · ${e(r.shift)} · ${e(r.round)} · ${r.score}% · ${a(r.url,'PU list')} · checked ${r.checked}</li>`).join('')}</ul></details>${a('planner.html#merit','Broader historical tables')}`;
fillScope('h');
 $('compare9').querySelector('.fields8').insertAdjacentHTML('beforebegin','<label>Browse exact BSCS lists<select id="list11"><option value="">Choose a published list…</option>'+R.cutoffs.map((r,i)=>'<option value="'+i+'">'+e([r.session,r.campus,r.shift,r.round,r.score+'%'].join(' · '))+'</option>').join('')+'</select></label>');
 $('gap9').insertAdjacentHTML('beforebegin','<button class="btn primary" id="run11">Compare my aggregate</button>');
 $('run11').onclick=()=>{$('compare9').oninput({target:$('run11')});$('gap9').scrollIntoView({block:'center'})};
 $('gap9').textContent='Choose a list to see the published figure. No marks required.';
$('compare9').oninput=event=>{
if(event.target===$('list11')){const row=R.cutoffs[event.target.value];for(const [k] of fs)$('h'+k).value=row?.[k]||''}
 else if(event.target.tagName==='SELECT')$('list11').value='';
 const v=read('h',fs),match=r=>fs.every(([k])=>k==='session'||r[k]===v[k]);
const r=R.cutoffs.find(x=>match(x)&&x.session===v.session);
const val=$('same9'),gap=$('gap9');
const confirm=$('confirm9');
if(event.target.tagName==='SELECT'||!r)confirm.checked=false;
confirm.disabled=!r;
val.disabled=!r||!confirm.checked;
if(val.disabled)val.value='';
if(!r&&fs.some(([k])=>!v[k])){gap.textContent='Choose '+fs.filter(([k])=>!v[k]).map(x=>x[1]).join(', ')+' or pick a published list above.';return}
if(!r){gap.textContent='No comparable official record for this selection. No other campus, round or category has been substituted.';return}
const d=(Math.round(val.valueAsNumber*100)-Math.round(r.score*100))/100;
const changes=R.cutoffs.filter(x=>match(x)&&x.session<r.session&&r.basis&&r.basis===x.basis);
gap.innerHTML=`${r.session} · ${e(r.round)} · lowest listed aggregate ${r.score}% (not the final closing merit). ${val.value&&val.validity.valid?Math.abs(d).toFixed(2)+' percentage points '+(d<0?'below':d>0?'above':'difference')+'.':val.disabled?'Confirm the '+r.session+' rules before entering an aggregate.':'Enter a value from 0 to 100.'} ${changes.length?changes.map(x=>a(x.url,x.session+' change '+(r.score-x.score).toFixed(2)+' points')).join(' '):'No comparable trend verified.'} ${a(S.lists,'PU merit directory')} · Archived figure. ${r.session==='2023'?'Original PDF unavailable for recheck on 22 Dec 2026.':a(r.url,'FCIT archive')+' · indexed aggregate checked 22 Dec 2026.'} Previous check ${r.checked}.`
if(val.value&&val.validity.valid){
 gap.insertAdjacentHTML('beforeend','<div class="bars11"><label>Your '+r.session+' score <meter min="0" max="100"></meter> '+val.valueAsNumber.toFixed(2)+'%</label><label>Lowest listed <meter min="0" max="100"></meter> '+r.score+'%</label></div>');
 const bars=gap.querySelectorAll('meter');bars[0].value=val.valueAsNumber;bars[1].value=r.score
}
}
custom11();
if(query.has('program'))$('compare9').oninput({target:$('hprogram')});
}
document.addEventListener('DOMContentLoaded',()=>{

const remove=()=>{const n=$('priority9');if(n&&Date.now()>Date.parse(n.dataset.end))n.remove()};
setInterval(remove,30000);addEventListener('pageshow',remove);

});
return {rank,quick,links,home,answer,journey,dates,budget,merit,live,status}
})();

function custom11(){
 const el=id=>document.getElementById(id),box=el('custom11'),q=new URLSearchParams(location.search);
 box.innerHTML=`<h2>All programmes · custom weights</h2><p>Use the weights you have checked for your programme, campus, shift and intake. This is your own weighted average. PU Waly cannot verify these inputs or determine eligibility.</p>
 <label>Find a programme by name or code<input type="search" id="find11" placeholder="BSCS, BBA, 900097…"></label>
 <label>Programme<select id="code11"></select></label><p id="ref11"></p>
 <form id="math11" autocomplete="off"><div id="components11"></div><button type="button" class="link11" id="add11">+ Add component</button>
 <button class="btn primary" type="submit">Calculate weighted average</button> <button type="reset" class="link11">Reset weights</button>
 <p id="out11" role="status"></p></form>`;
 const list=el('code11'),out=el('out11'),form=el('math11'),rows=el('components11');
 function add(){
 const row=document.createElement('fieldset');row.className='comp11';
 row.innerHTML='<label>Component<input maxlength="45" placeholder="e.g. Test"></label>'+['Obtained','Total','Weight %'].map((n,i)=>'<label>'+n+'<input required type="number" step="any" min="0" '+(i===2?'max="100"':'')+'></label>').join('')+'<button type="button" class="link11">Remove</button>';
 row.querySelector('button').onclick=()=>{if(rows.children.length>1){row.remove();out.textContent=''}else out.textContent='Keep at least one component.'};rows.append(row)
 }
 function clear(){rows.replaceChildren();add();add();out.textContent=''}
 function info(){
 const p=PU_WALY_PROGRAMS.find(x=>x.code===list.value);clear();el('ref11').textContent='';
 if(!p){el('ref11').textContent='Choose a programme to check its details.';return}
 const link=document.createElement('a');link.href='programs/'+p.code+'.html';link.textContent=p.department+' · '+p.campus+' · Check programme and official source ↗';el('ref11').append(link)
 }
 function populate(){
 let term=el('find11').value.trim().toLowerCase();term=({bscs:'computer science','کمپیوٹر سائنس':'computer science',bsit:'information technology',bsse:'software engineering'})[term]||term;
 const matches=PU_WALY_PROGRAMS.filter(p=>[p.name,p.aliases,p.department,p.code].join(' ').toLowerCase().includes(term));
 list.replaceChildren(new Option(matches.length?'Choose from '+matches.length+' programmes':'No matching programme',''));
 for(const p of matches)list.add(new Option(p.code+' · '+p.name+' · '+p.campus,p.code));
 if(!term&&q.has('program'))list.value=q.get('program');else if(matches.length===1)list.selectedIndex=1;info()
 }
 el('find11').oninput=populate;list.onchange=info;populate();el('add11').onclick=add;form.onreset=clear;form.oninput=()=>out.textContent='';
 form.onsubmit=ev=>{ev.preventDefault();if(!list.value){out.textContent='Choose a programme first.';list.focus();return}
 let weight=0,score=0,parts=[];
 for(const row of rows.children){
 const [label,x,y,w]=row.querySelectorAll('input'),a=x.valueAsNumber,b=y.valueAsNumber,c=w.valueAsNumber;
 if(!(b>0&&a>=0&&a<=b)){out.textContent='Use a positive total and marks within that total.';(b>0?x:y).focus();return}
 weight+=c;const pts=a/b*c;score+=pts;parts.push((label.value||'Part '+(parts.length+1))+' '+pts.toFixed(3))}
 out.textContent=Math.abs(weight-100)>1e-8?'Weights must total 100%. Current total '+Number(weight.toFixed(6))+'%.':'Your custom estimate · '+score.toFixed(2)+'% · '+parts.join(' + ')+' points. User-supplied weights only.';
 out.scrollIntoView({block:'center'})};
 if(q.has('program')&&el('mprogram').value==='Other')el('why11').innerHTML='No verified programme formula here. <a href="#custom11">Your programme is selected in custom weights ↓</a>';
 if(['#custom11','#compare9'].includes(location.hash))window.addEventListener('load',()=>el(location.hash.slice(1)).scrollIntoView())
}
