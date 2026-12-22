const Guide8=(()=>{
const E=s=>escPU(String(s)),base='https://pu.edu.pk/',T=(a,b)=>PU_APP.tr(a,b);
function dates(s){
 const d=PU_DATES8.find(r=>r[0]===s.dept8);
 return V9.dates(PU_NOTICES,d);
}
function exact(p,m){
 const campus={'New Campus':'Quaid-e-Azam Campus','Old Campus':'Allama-Iqbal Campus','Gujranwala':'Gujranwala Campus','Jhelum':'Jhelum Campus'}[m.campus];
 return p.campuses.length===1&&p.campuses[0]===campus&&m.mode==='Morning'&&p.modes.length===1&&p.modes[0]==='Morning'&&!/5th|fifth/i.test(p.name)
}
const aliases={bscs:'computer science',bsse:'software engineering',bsit:'information technology',bsai:'artificial intelligence',bsds:'data science',pucit:'computer science',fcit:'computer science',buses:'bus',hostal:'hostel',hostls:'hostel',scholorship:'scholarship',admisson:'admission',admisions:'admission',dakhla:'admission',dakhlay:'admission',fees:'fee',feesain:'fee',meritt:'merit','ہاسٹل':'hostel','ہاسٹلز':'hostel','داخلہ':'admission','داخلے':'admission','میرٹ':'merit','فہرست':'list','فیس':'fee','بس':'bus','روٹس':'routes','ٹرانسپورٹ':'bus','لاہور':'lahore','جہلم':'jhelum','گوجرانوالہ':'gujranwala','وظائف':'scholarship','نتائج':'results','لائبریری':'library','پیپرز':'papers','پرانے':'past','کیلکولیٹر':'calculator'};
const words=s=>s.toLowerCase().replace(/بی ایس سی ایس/g,'bscs').replace(/کمپیوٹر سائنس/g,'computer science').replace(/\b20\d{2}\s*[-–/]\s*(?:20)?\d{2}\b/g,' ').replace(/\b20\d{2}\b/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(' ').filter(w=>w&&!['pu','ki','ka','ke','kab','lage','gi','ayegi','hai','kitni','kitna','kitne','kese','kaise','mein','me','main','kya','karun','karna','ho','hoga','will','the','of','for','کب','کی','کا','ہے','ہوگا','کیسے','کتنی','کتنا','میں'].includes(w)).map(w=>aliases[w]||w).join(' ').split(' ').filter(Boolean);
const campusMap={'Old Campus':'Allama-Iqbal Campus','New Campus':'Quaid-e-Azam Campus','Jhelum':'Jhelum Campus','Gujranwala':'Gujranwala Campus'};
const campusName=x=>Object.keys(campusMap).find(k=>campusMap[k]===x)||x;
function requestedCampus(raw){
 const names=[[/old campus|allama[ -]iqbal|اولڈ کیمپس/i,'Old Campus'],[/new campus|quaid[ -]e[ -]azam|نیو کیمپس/i,'New Campus'],[/jhelum|جہلم/i,'Jhelum'],[/gujranwala|گوجرانوالہ/i,'Gujranwala']];
 const match=names.filter(([r])=>r.test(raw));return match.length===1?match[0][1]:'';
}
function requestedShift(raw){
 const matches=[[/morning|صبح/i,'Morning'],[/self[ -]?support(?:ing)?|سیلف/i,'Self-supporting'],[/replica|ریپلیکا/i,'Replica'],[/evening|شام/i,'Evening']].filter(([r])=>r.test(raw));
 return matches.length===1?matches[0][1]:'';
}
function requestedSession(raw){
 if(/\b2026\s*[-–/]\s*(?:27|2027)\b/i.test(raw))return '2026–27';
 if(/spring\s+2027/i.test(raw))return 'Spring 2027';
 const ys=[...new Set(raw.match(/\b20\d{2}\b/g)||[])];return ys.length===1?ys[0]:'';
}
function availableShifts(p){
 return [...new Set(p.modes.map(m=>m==='Morning'?'Morning':m==='Self-Supporting'?'Self-supporting':m==='Replica'||m==='Evening'?m:''))].filter(Boolean)
}
function context(p,raw='',params=null){
 const s=new URLSearchParams({program:p.code});
 const campus=params?.get('campus')||requestedCampus(raw)||(p.campuses.length===1?campusName(p.campuses[0]):'');
 const shift=params?.get('shift')||requestedShift(raw)||(availableShifts(p).length===1?availableShifts(p)[0]:'');
 const session=params?.get('session')||requestedSession(raw);
 if(p.campuses.some(x=>campusName(x)===campus))s.set('campus',campus);else if(campus)s.set('scopeWarning','1');
 if(availableShifts(p).includes(shift))s.set('shift',shift);else if(shift)s.set('scopeWarning','1');
 if(params?.has('scopeWarning'))s.set('scopeWarning','1');
 if(/^(?:20\d{2}(?:–\d{2})?|Spring 20\d{2})$/.test(session))s.set('session',session);
 return s
}
function degree(p){
 if(['900097','900196','900377','900378','900521','900092'].includes(p.code))return 'BS Computer Science';
 if(p.code==='900505')return 'BS Archaeology';
 if(p.code==='670008')return 'BSc Electrical Engineering';
 return 'Other';
}
function contextURL(p,page,hash='',raw='',params=null){
 const s=context(p,raw,params);
 if(page==='calculator.html'){
  // Only mapped exact calculator categories get a supported degree label.
  s.set('degree',degree(p));s.set('label',p.name);
  if(p.degreeLevel!=='Undergraduate')s.set('entry','Graduate');
  else if(/5th|fifth/i.test(p.name))s.set('entry','Fifth semester');
  else if(['900097','900196','900505','670008','900377','900378','900521','900092'].includes(p.code))s.set('entry','First semester')
 }
 return page+'?'+s.toString()+hash
}
function contextLinks(p,raw='',params=null){
 return [['Eligibility',contextURL(p,'planner.html','#eligibility',raw,params)],['Fees',contextURL(p,'planner.html','#fees',raw,params)],['Check My Merit',contextURL(p,'calculator.html','',raw,params)],['My applicant checklist',contextURL(p,'planner.html','#documents',raw,params)]]
}
function answer(q){return V9.answer(q)}
function search(input,out,groups,grid,tiles,title){
const raw=input.value.trim(),w=words(raw);
const recent=()=>PU_APP.read('recent8',[]);
function remember(){if(raw&&raw.length<48&&!/[\d@]|password|otp|cnic|roll number|پاس ورڈ/i.test(raw))try{localStorage.setItem('recent8',JSON.stringify([raw,...recent().filter(a=>a!==raw)].slice(0,4)))}catch{}}
input.onkeydown=ev=>{if(ev.key==='Enter')remember()};
out.onclick=ev=>{if(ev.target.closest('a'))remember();if(ev.target.dataset.query){input.value=ev.target.dataset.query;input.oninput();input.focus()}if(ev.target.id==='forget8'){try{localStorage.removeItem('recent8')}catch{}input.oninput()}};
const suggestions=`<div class="tags8">${[...new Set([...recent(),'BSCS Lahore','Merit list','ہاسٹل','Past papers'])].map(s=>`<button data-query="${E(s)}">${E(s)}</button>`).join('')}${recent().length?'<button id="forget8">Clear history</button>':''}</div>`;
if(!raw){out.innerHTML='';return}
const extra=[['PU resources','Subject past papers, jobs, careers and exam services','directory.html'],['Merit lists','Open the published merit directory.',base+'home/merit_lists'],['Historical merit','Subject archive · 2023 and 2025','planner.html#merit'],['Report a correction','Broken links, outdated information or private reports','network.html#report'],['Bus routes','Transport and stops','student.html#bus'],['Lost and found','Community board','network.html#lost'],['Library','Research and study','student.html#study']];
const fits=s=>w.length&&w.every(x=>s.toLowerCase().includes(x));
const links=[...extra,...Object.values(groups).flatMap(g=>g[1])].filter(a=>fits(a[0]+' '+a[1]));
const subject=w.filter(x=>!['fee','fees','merit','eligibility','admission','morning','self','supporting','evening','replica','calculator','calculate','check','apply','application','historical','history','past','list','lists','aggregate','structure','per','term','session'].includes(x)&&!/^20[0-9]{2}$/.test(x));
const matches=subject.length?V9.rank(PU_WALY_PROGRAMS,raw,subject):[];
const programs=matches.map(p=>{
 const ctx=context(p,raw),scope=[ctx.get('campus'),ctx.get('shift'),ctx.get('session')].filter(Boolean);
 // Preserve explicit student choices. An unqualified search still opens the ordinary detail URL.
 const u='programs/'+p.code+'.html'+(requestedCampus(raw)||requestedShift(raw)&&availableShifts(p).length>1||requestedSession(raw)?'?'+ctx.toString():'');
 return [p.name,p.department+' · '+p.campus+(scope.length?' · '+scope.join(' / '):''),u]
});
if(/merit|fee|tuition|admission|apply|eligibility|bus|roll number|داخلہ|فیس|میرٹ/i.test(raw)||w.includes('merit')||w.includes('fee')||w.includes('admission')){
 const unique=matches.length===1?matches[0]:null;
 links.unshift(...V9.links(raw,unique))
}

const seen=new Set(),uniqueLinks=links.filter(l=>!seen.has(l[2])&&seen.add(l[2]));
const more=(rows,label,limit)=>tiles(rows.slice(0,limit))+(rows.length>limit?'<details class="disclose92"><summary>'+E(label)+' ('+(rows.length-limit)+')</summary>'+tiles(rows.slice(limit))+'</details>':'');
out.innerHTML=title((uniqueLinks.length+programs.length)+' '+T('matches','نتائج'),'programs.html',T('All programs','تمام پروگرام'))+(uniqueLinks.length?more(uniqueLinks,T('More guides','مزید رہنمائی'),3):'')+(programs.length?title(T('Programmes','پروگرام'))+more(programs.slice(0,24),T('More matching programmes','مزید متعلقہ پروگرام'),4):'')+(programs.length>24?'<p>Showing the first 24. Use All programs or narrow by department or campus.</p>':'')+(!uniqueLinks.length&&!programs.length?'<a href="me.html#ask">Try another term or ask PU Waly ↗</a>':'')+(recent().length||!uniqueLinks.length&&!programs.length?suggestions:'')
}
function mount(k,root,tiles,title){
const top=root.querySelector('#top7'),end=root.querySelector('#extra7');
if(k==='admissions'){
top.innerHTML=title('Find my program','planner.html#eligibility','Check requirements')+`<section><div class="fields8"><label>Interest or career field<input id="interest8" placeholder="BSCS, design, commerce…"></label><label>Campus<select id="campus8"><option value="">Any campus</option>${[...new Set(PU_WALY_PROGRAMS.flatMap(p=>p.campuses))].sort().map(v=>'<option>'+E(v)+'</option>').join('')}</select></label><label>Mode<select id="shift8"><option value="">Any mode</option><option>Morning</option><option>Self-supporting</option><option>Replica</option><option>Evening</option></select></label><label>Tuition ceiling per term (PKR)<input type="number" min="0" id="budget8"></label></div><div id="find8" aria-live="polite"></div></section>`;
const by=id=>document.getElementById(id+'8');
top.oninput=()=>{
 const w=words(by('interest').value),c=by('campus').value,m=by('shift').value,b=by('budget'),r=[];
 if(!w.length&&!c&&!m&&!b.value){by('find').innerHTML='<p>Choose an interest, campus, mode, or tuition ceiling to see matching programmes. <a href="programs.html">Browse the full catalogue ↗</a></p>';return;}
 const unknown=[],above=[];for(const p of V9.rank(PU_WALY_PROGRAMS,by('interest').value,w)){
 if(c&&!p.campuses.includes(c))continue;
 const shifts=availableShifts(p),self=shifts.includes('Self-supporting')||shifts.includes('Replica')||shifts.includes('Evening')&&/evening/i.test(p.name),morning=shifts.includes('Morning');
 if(m&&!shifts.includes(m))continue;
 const band=PU4.bands.find(a=>a.codes.includes(p.code)),rates=band?[morning&&(!m||m==='Morning')&&band.regular,self&&(!m||m!=='Morning')&&band.self].filter(Boolean):[];
 if(!b.validity.valid)continue;
 (!rates.length?unknown:b.value&&Math.min(...rates)>+b.value?above:r).push(`<li><a href="${E(contextURL(p,'programs/'+p.code+'.html','','',new URLSearchParams({campus:campusName(c),shift:m})))}">${E(p.name)} · ${E(p.campus)}</a> — ${rates.length?'subject group from Rs '+Math.min(...rates).toLocaleString('en-US'):'tuition unconfirmed'} · <a href="${E(contextURL(p,'planner.html','#eligibility','',new URLSearchParams({campus:campusName(c),shift:m})))}">Check qualification & marks ↗</a></li>`)
 }
 by('find').innerHTML=V9.budget(r,above,unknown,b);
};top.oninput()
}
if(k==='campus')top.innerHTML=tiles([['Scholarships and schemes','Check eligibility and deadlines.','opportunities.html'],['Library','Find research and study resources.','student.html#study'],['Student Experiences','Moderated, anonymous accounts.','network.html#experience'],['Events','Organizer announcements.','network.html#event']]);if(k==='community')top.innerHTML=title('Student network','network.html','Browse & contribute')+tiles([['Groups','Public community channels','network.html#group'],['Questions & answers','Submit a question for editorial review','network.html#question'],['Lost & found','Protect private details','network.html#lost']]);
if(k==='library')top.innerHTML=tiles([['Student resources','Contribute links you have permission to share.','network.html#resource'],['Report a broken link','Include the source and affected page.','network.html#report']]);
if(k==='careers')top.innerHTML=tiles([['Opportunities board','Filter by topic, campus, eligibility or deadline.','network.html#opportunity'],['Alumni network','Volunteer guidance and graduate perspectives.','network.html#alumni'],['Student benefits','Check licence and offer conditions.','network.html#benefit']]);
if(k==='updates'){
end.innerHTML=title('Notice archive','network.html#notice','Community news')+'<section id="archive8"></section>';
const el=end.firstElementChild.nextElementSibling,draw=()=>{
const saved=PU_APP.read('book8',[]);
el.innerHTML=dates(PU_APP.state).sort((a,b)=>a.date.localeCompare(b.date)).map(r=>`<div class="bullet8"><small>${E(V9.status(r))} · ${E(r.session||'Session not stated')} · ${E(r.date)} · checked ${E(r.checked)}</small><br><a href="${E(r.url)}">${E(PU_APP.ur?r.ur:r.en)} ↗</a> <button data-pin="${r.id}">${saved.includes(r.id)?'★ Saved':'☆ Save'}</button> <a rel="noreferrer" href="https://wa.me/?text=${encodeURIComponent(r.date+' '+r.en+' '+r.url)}">Share ↗</a></div>`).join('')
};draw();el.onclick=ev=>{let id=ev.target.dataset.pin;if(id){let s=PU_APP.read('book8',[]);localStorage.setItem('book8',JSON.stringify(s.includes(id)?s.filter(x=>x!==id):[...s,id]));draw()}}
}
}
function finish(root,k){
const input=root.querySelector('#search7');if(input){document.title='PU Waly · Student Community Network';input.value=new URLSearchParams(location.search).get('q')||'';input.oninput()}
}
return {words,answer,search,dates,exact,mount,finish,context,contextURL,contextLinks,campusName,campusMap,requestedCampus,requestedShift,requestedSession,availableShifts,degree}
})();
