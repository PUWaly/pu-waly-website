(() => {
'use strict';
const $=id=>document.getElementById(id), area=$('area4'), get=()=>typeof PU_WALY_PROGRAMS==='undefined'?[]:PU_WALY_PROGRAMS;
const all=get(), by=id=>all.find(p=>p.code===id), D=typeof PU4==='undefined'?{}:PU4;
const e=escPU, key='puwaly.plan.4', local=location.protocol==='file:';
const link=(url,title)=>'<a class="ref4" href="'+e(url)+'" target="_blank" rel="noopener">'+e(title)+' ↗</a>';
const money=n=>'Rs '+n.toLocaleString('en-US'), options=a=>a.map(x=>'<option>'+e(x)+'</option>').join('');
const tabs={eligibility:'Eligibility',compare:'Compare',merit:'Merit',fees:'Fees',calendar:'Deadlines',documents:'Documents',saved:'Saved'};
const q=new URLSearchParams(location.search), selected=by(q.get('program'));
let state={saved:[],compare:[],time:0},memoryOnly=false;
function load(){
 try{
  const a=JSON.parse(localStorage.getItem(key)||'null');
  if(a&&a.time>=state.time){state=a;delete state.done}
 }catch{memoryOnly=true}
 if(local&&Number(q.get('v'))>state.time){
  for(const k of ['saved','compare'])state[k]=(q.get(k)||'').split(',').filter(x=>/^\d{1,10}$/.test(x));
  state.time=Number(q.get('v'));
 }
}
load();
function store(){
 state.time=Date.now();
 try{localStorage.setItem(key,JSON.stringify(state))}catch{memoryOnly=true}
}
if(local)document.addEventListener('click',ev=>{
 const a=ev.target.closest('a[href]');if(!a||!state.time||a.getAttribute('href')?.startsWith('#'))return;
 const u=new URL(a.href);if(u.protocol!=='file:'||!u.pathname.endsWith('.html'))return;
 for(const k of ['saved','compare'])u.searchParams.set(k,state[k].join(','));
 u.searchParams.set('v',state.time);a.href=u.href;
},true);
const toast=document.createElement('div');toast.className='toast4';toast.setAttribute('role','status');toast.hidden=true;document.body.append(toast);
let timer;
function say(t){toast.textContent=t;toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2900)}
function controls(p){return '<div class="tools4">'+['saved','compare'].map(k=>'<button type="button" data-pick="'+k+'" data-code="'+p.code+'"></button>').join('')+'</div>'}
function sync(){
 document.querySelectorAll('[data-pick]').forEach(b=>{
  const k=b.dataset.pick,on=state[k].includes(b.dataset.code);
  b.textContent=k==='saved'?(on?'★ Saved':'☆ Save'):(on?'✓ Comparing':'+ Compare');
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',b.textContent+' · '+by(b.dataset.code)?.name)
 });
 document.querySelectorAll('[data-count]').forEach(a=>{const k=a.dataset.count;a.textContent=tabs[k]+' ('+state[k].length+')'});
}
function hydrate(){
 document.querySelectorAll('[data-tools]:empty').forEach(el=>{
  const p=by(el.dataset.tools);if(!p)return;
  el.innerHTML=controls(p)+(el.hasAttribute('data-detail')?'<div class="bar4"><a href="'+e(Guide8.contextURL(p,'planner.html','#merit','',new URLSearchParams(location.search)))+'">Historical merit summary</a><a href="planner.html#compare" data-count="compare">Compare</a></div>':'')
 });sync()
}
hydrate();
if($('programGrid'))new MutationObserver(hydrate).observe($('programGrid'),{childList:true});
const tab=()=>Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'eligibility';
function pick(k,id){
 if(!by(id))return;
 const a=state[k],i=a.indexOf(id);
 if(i>=0)a.splice(i,1);
 else if(k==='compare'&&a.length>=4)return say('Four selected. Remove one in Compare first.');
 else a.push(id);
 store();say((i>=0?'Removed from ':'Added to ')+tabs[k]+(memoryOnly?' · Temporary session':''));
 if(area&&['compare','saved'].includes(tab()))drawLists();
 sync()
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-pick]');if(b)pick(b.dataset.pick,b.dataset.code)
});
window.addEventListener('pageshow',()=>{load();sync();if(area&&['saved','compare'].includes(tab()))drawLists()});
window.addEventListener('storage',ev=>{if(ev.key===key){load();if(area)render();sync()}});
if(!area)return;
const title=(a,b)=>'<div class="intro4"><h2>'+a+'</h2><p>'+b+'</p></div>';
const field=(name,html)=>'<label class="field4">'+name+html+'</label>';
const sel=(id,items)=>'<select id="'+id+'">'+options(items)+'</select>';
const info=p=>'<a class="ref4" href="programs/'+p.code+'.html">'+e(p.name)+' ↗</a>';
const source=r=>link(D.regulations+'#page='+r.page,'PU rules · p. '+r.page);
const band=p=>D.bands.find(t=>t.codes.includes(p.code));
const feeModes=p=>{
 const m=Guide8.availableShifts(p);
 return [m.includes('Morning')?'regular':'',m.includes('Self-supporting')||m.includes('Replica')||m.includes('Evening')&&/evening/i.test(p.name)?'self':''].filter(Boolean)
};
const rec=p=>D.merit.filter(m=>m.codes.includes(p.code)&&m.year===2025&&m.semester==='First'&&Guide8.exact(p,m));
function finder(k){
 return '<div class="box4">'+field('Find any catalogue listing','<input type="search" autocomplete="off" id="find4" placeholder="Search a degree, campus or department">')+'<div id="found4"></div></div>'
}
function wireFind(k){
 $('find4').oninput=()=>{
  const words=normalizePU($('find4').value).split(' ');
  const matches=all.filter(p=>words.every(w=>normalizePU([p.name,p.campus,p.department,p.aliases,p.code].join(' ')).includes(w)));
  $('found4').innerHTML=!words[0]?'':matches.length?matches.slice(0,15).map(p=>'<div class="found4"><div>'+info(p)+'<small>'+e(p.campus)+' · '+e(p.department)+'</small></div><button data-pick="'+k+'" data-code="'+p.code+'"></button></div>').join('')+(matches.length>15?'<p>Showing 15 of '+matches.length+'. Type more to narrow the list.</p>':''):'<p>No matching programs.</p>';sync()
 }
}
function lists(){
 const k=tab();area.innerHTML=title(k==='saved'?'Saved programs':'Compare up to four programs',k==='saved'?'Keep programs here while you research. Select Compare to review them side by side.':'Review the same fields side by side. Fee bands and historical merit refer to the subject, and may cover other shifts.')+finder(k)+'<div id="list4"></div>';wireFind(k);drawLists()
}
function drawLists(){
 const k=tab(),ps=state[k].map(by).filter(Boolean);
 if(!$('list4'))return;
 const html=ps.map(p=>'<article class="box4">'+info(p)+'<p>'+e(p.campus)+' · '+e(p.degreeLevel)+'</p>'+controls(p)+'</article>').join('');
 const rows=[
 ['Program',p=>info(p)+controls(p)],['Department',p=>e(p.department)],['Campus',p=>e(p.campus)],['Level',p=>e(p.degreeLevel)],['Mode',p=>e(p.modes.join(', '))],
 ['Entry requirements',p=>D.rules[p.code]?e(D.criteria[D.rules[p.code].type])+' '+source(D.rules[p.code]):'Check manually · '+link(p.rules,'PU guidance')],
 ['2026–27 tuition per term · mapped shifts',p=>{const b=band(p);return b&&p.campuses.length===1&&['Old Campus','New Campus'].includes(Guide8.campusName(p.campuses[0]))?feeModes(p).map(k=>b[k]?(k==='regular'?'Regular ':'Self ')+money(b[k]):'').filter(Boolean).join('<br>')+'<br><a class="ref4" href="planner.html?program='+p.code+'#fees">Calculate dues</a>':'Confirm campus and shift · <a class="ref4" href="planner.html?program='+p.code+'#fees">Fee guide</a> · '+link(D.fees,'Check schedule')}],
 ['2025 summary · round/category unspecified',p=>rec(p).map(m=>e(m.campus)+' · '+e(m.mode)+' '+m.score+'%').join('<br>')+(rec(p).length?'<br><a class="ref4" href="planner.html?program='+p.code+'#merit">See records</a>':'No mapped campus and mode summary')],
 ['Official sources',p=>link(p.source,'Program')+' · '+link(p.departmentUrl,'Department')]];
 $('list4').innerHTML=!ps.length?'<div class="box4 empty4">No programs selected. Search above or <a class="ref4" href="programs.html">open the catalogue →</a></div>':k==='saved'?'<div class="tiles4">'+html+'</div>':'<div class="scroll4" tabindex="0"><table>'+rows.map(([name,fn],i)=>'<tr><th scope="row">'+name+'</th>'+ps.map(p=>i?'<td>'+fn(p)+'</td>':'<th scope="col">'+fn(p)+'</th>').join('')+'</tr>').join('')+'</table></div>';
 sync()
}
function eligibility(){
 const list=all.filter(p=>D.rules[p.code]);
 area.innerHTML=title('Check your academic background','First-semester screening for '+list.length+' catalogue listings. This checks published subject and mark requirements only. Verify age, tests, seat category and intake before applying.')+
 '<div class="box4"><div class="fields4">'+field('Qualification status',sel('pass8',['Select status','Passed','Awaiting results']))+field('Qualification',sel('qual4',['Choose qualification','ICS','FSc Pre-Engineering','FSc Pre-Medical','FA / ICom','Intermediate with Maths + Physics, CS or Statistics','Relevant DAE','A Level / other equivalent']))+
 field('HSSC or equivalent percentage','<input id="percent4" type="number" min="0" max="100" step="any" placeholder="e.g. 78.5">')+field('Age on closing date','<input id="age4" type="number" min="1" max="110" placeholder="Optional">')+
 field('HEC LAT for law',sel('lat4',['Not confirmed','Valid score of 50% or more','Below 50% or expired']))+
 field('Campus',sel('camp4',['All campuses',...new Set(all.flatMap(p=>p.campuses))]))+
 field('Program search','<input id="course4" placeholder="Try BSCS, law or economics">')+'</div><p>'+link(D.regulations+'#page=9','General age rules')+' · '+link(D.regulations,'All admission rules')+'</p></div><div id="checks4" aria-live="polite"></div>';
 const match=p=>{
  const r=D.rules[p.code],t=r.type,n=$('percent4').valueAsNumber,q=$('qual4').selectedIndex,age=$('age4').valueAsNumber;if(n<=0||$('pass8').value!=='Passed')return ['Insufficient information','Confirm a passed qualification and a positive percentage.'];
  const cutoff=t==='tech'&&q===6||['engineering','pharm'].includes(t)?60:['cs','tech'].includes(t)?50:0;
  if(n<cutoff)return ['Below minimum','Requires at least '+cutoff+'%.'];
  if(t==='law'&&$('lat4').selectedIndex===2)return ['LAT needed','A valid score of at least 50% is required.'];
  if(['bio','pharm'].includes(t)&&q!==3)return ['Review','Verify Pre-Medical equivalence.'];
  if(t==='math'&&![1,2].includes(q))return ['Review','Confirm mathematics and qualification equivalence.'];
  if(t==='tech'&&![1,2,3,5,6].includes(q))return ['Review','Check your subject combination.'];
  if(t==='cs'&&![1,2,5].includes(q))return ['Additional requirements','Check mathematics deficiency or equivalence requirements.']; if(['engineering','law'].includes(t)||q>=6||age>=24)return ['Official verification required','Check the full rules, subject combination, tests and exemptions.']; if(!cutoff)return ['Official verification required','No numeric cutoff is encoded here. Check PU’s full criteria.'];return ['Published marks threshold met','Marks only. PU decides eligibility and selection.'];
 };
 let limit12=12;function update(more){if(more!==true)limit12=12;
  const ready=$('qual4').selectedIndex&&$('percent4').value!==''&&$('percent4').validity.valid&&$('age4').validity.valid;
  const term=normalizePU($('course4').value),camp=$('camp4');
  const filtered=list.filter(p=>(!selected||$('course4').value!==selected.name||p.code===selected.code)&&(!camp.selectedIndex||p.campuses.includes(camp.value))&&normalizePU(p.name+' '+p.aliases+' '+p.department).includes(term));
  const data=filtered.map(p=>[p,...(ready?match(p):['Requirements',''])]);
  data.sort((a,b)=>a[1].localeCompare(b[1]));
  $('checks4').innerHTML=(!ready?'<p class="notice4">Select a qualification and enter a percentage from 0 to 100. If entered, age must be a whole number from 1 to 110.</p>':'')+'<p>'+data.length+' listings'+(ready?' · '+data.filter(x=>x[1]==='Published marks threshold met').length+' meet a configured marks threshold only':'')+' · <a class="ref4" href="programs.html">Browse all '+all.length+' programs →</a></p><div class="tiles4">'+data.slice(0,limit12).map(([p,s,n])=>'<article class="box4"><span class="chip4 '+(s==='Published marks threshold met'?'yes4':'')+'">'+s+'</span>'+info(p)+'<small>'+e(p.campus)+'</small><p>'+D.criteria[D.rules[p.code].type]+'</p><small>'+n+'</small>'+source(D.rules[p.code])+controls(p)+'</article>').join('')+'</div>';sync();if(data.length>limit12){const b=document.createElement('button');b.className='btn secondary';b.textContent='Load more programmes';b.onclick=()=>{limit12+=12;update(true);$('checks4').querySelectorAll('article')[limit12-12]?.querySelector('a')?.focus()};$('checks4').append(b)}
 }
 if(selected){const camp=Guide8.campusMap[q.get('campus')]||q.get('campus');if(camp&&[...$('camp4').options].some(o=>o.value===camp))$('camp4').value=camp;if(D.rules[selected.code])$('course4').value=selected.name;else $('checks4').before(Object.assign(document.createElement('p'),{className:'notice4',textContent:selected.name+' requires a manual review. The cards below cover other programs.'}))}
 area.querySelectorAll('input,select').forEach(c=>c.oninput=update);update()
}
function merit(){
 const url=y=>D.docs+'Merit-of-Last-Year-'+y+'.pdf';
 const filters=[['year','Year'],['campus','Location'],['semester','Semester'],['mode','Mode']];
 area.innerHTML=title('Historical merit','Reports checked 21 Dec 2026. Category and list round unspecified. Grouped shifts are for reference only. Search '+D.merit.length+' selected percentages. Lahore means the table does not split Old and New campuses. Evening, replica and self-supporting share a column in PU reports. These figures do not predict admission.')+
 '<div class="box4">'+field('Program','<input id="meritSearch" type="search" placeholder="Search Computer science, BBA, Pharm-D…">')+'<div class="fields4">'+filters.map(([k,n])=>field(n,sel(k,['All',...new Set(D.merit.map(m=>m[k]))]))).join('')+field('Order',sel('order4',['Latest first','Highest percentage','Lowest percentage']))+'<button class="reset4" id="clear4">Clear filters</button></div><p>Complete PU reports · '+[2025,2023].map(y=>link(url(y),y)).join(' · ')+'</p></div><div id="history4"></div>';
 const m=selected&&D.merit.find(x=>x.codes.includes(selected.code));
 if(m){$('meritSearch').value=m.name;$('history4').before(Object.assign(document.createElement('p'),{className:'notice4',textContent:'Subject history across campuses and shifts. Check each row independently.'}))}
 if(selected&&!m)$('history4').before(Object.assign(document.createElement('p'),{className:'notice4',textContent:'No mapped figure for '+selected.name+'. Showing the full selection.'}));
 let cap12=12;function draw(more){if(more!==true)cap12=12;
  const raw=normalizePU($('meritSearch').value),s=({bscs:'computer science',bsit:'information technology',bsse:'software engineering',bsds:'data science',llb:'law',pharmd:'pharm d'})[raw]||raw;
  const a=D.merit.filter(r=>normalizePU(r.name).includes(s)&&filters.every(([k])=>!$(k).selectedIndex||$(k).value===String(r[k])));
  a.sort((a,b)=>[b.year-a.year||a.name.localeCompare(b.name),b.score-a.score,a.score-b.score][$('order4').selectedIndex]);
  const changes=[];
  $('history4').innerHTML=(changes.length?'<div class="changes4">'+changes.join('')+'</div><small>Matched report labels only. Admission rules and available seats may differ between years.</small>':'')+'<p aria-live="polite">'+a.length+' records · Percentages only. For marks-based scores or missing entries, use the reports above.</p>'+(a.length?'<div class="scroll4 merit4" tabindex="0"><table><thead><tr><th>Program</th><th>Location</th><th>Semester</th><th>Mode</th><th>Merit</th><th>PU report</th></tr></thead><tbody>'+a.slice(0,cap12).map(r=>'<tr><td>'+e(r.name)+'</td><td>'+e(r.campus)+'</td><td>'+r.semester+'</td><td>'+r.mode+'</td><td><b>'+r.score+'%</b><meter min="0" max="100" value="'+r.score+'"></meter></td><td>'+link(url(r.year)+'#page='+r.page,r.year+' · p. '+r.page)+'</td></tr>').join('')+'</tbody></table></div>':'<p>No matching records. Try removing a filter.</p>');if(a.length>cap12){const b=document.createElement('button');b.className='btn secondary';b.textContent='Load more records';b.onclick=()=>{cap12+=12;draw(true)};$('history4').append(b)}
 }
 area.querySelectorAll('input,select').forEach(x=>x.oninput=draw);$('clear4').onclick=()=>{area.querySelectorAll('select').forEach(x=>x.selectedIndex=0);$('meritSearch').value='';draw()};draw()
}
function fees(){
 const b=selected&&band(selected),scoped=q.has('program');
 const modes=selected?feeModes(selected):['regular','self'];
 const campusList=selected?selected.campuses.map(Guide8.campusName):[];
 const currentSession=!q.has('session')||['2026','2026–27'].includes(q.get('session'));
 const requestedCampus=q.get('campus'),requestedShift=q.get('shift')||({'self':'Self-supporting','morning':'Morning'}[q.get('mode')]);
 area.innerHTML=title('Semester fee calculator','Schedule checked 22 Dec 2026 · Confirm individual subject mappings in the PU PDF before budgeting. Undergraduate intake 2026–27 · Lahore · Fall 2026 and Spring 2027. Totals include only the charges listed below.')+
 (scoped?'<div class="notice4">'+(selected?e(selected.name)+' · '+e(selected.campus)+(b?' · Published subject band for the applicable shift.':' · Fee not verified for this listing.'):'Selected catalogue listing is unavailable.')+' <a href="planner.html#fees">Browse fee groups separately</a></div>':'')+
 (!currentSession?'<p class="notice4">No mapped tuition for the requested session '+e(q.get('session'))+'. <a href="planner.html#fees">Open the 2026–27 general guide</a> or '+link(D.fees,'check PU')+'.</p>':'')+
 '<div class="feegrid4"><div class="box4">'+(selected?field('Teaching campus','<select id="feeCampus93"><option value="">Choose campus</option>'+options(campusList)+'</select>'):'')+field('Program or fee group',sel('band4',['Choose a fee group',...D.bands.map(x=>x.name)]))+field('Study mode','<select id="mode4"><option value="">Choose a shift</option><option value="regular">Regular / morning</option><option value="self">Self-supporting / replica</option></select>')+
 '<h3>Applicable charges</h3>'+['Already registered with PU','Mandatory fieldwork','Accreditation fee applies','Air-conditioned classrooms in spring'].map((s,i)=>'<label class="tick4"><input type="checkbox" id="extra'+i+'">'+s+'</label>').join('')+
 '<p>'+link(D.fees+'#page=2','Morning schedule')+' · '+link(D.fees+'#page=3','Self-support schedule')+'</p><small>Excludes hostel, travel and foreign or overseas seat supplements. Only select extra charges confirmed by the department. A fee group does not guarantee an open shift. Use the published schedule for graduate programs or other cohorts.</small></div><div class="total4" id="amount4" aria-live="polite"></div></div>';
 const mode=$('mode4'),group=$('band4'),camp=$('feeCampus93');
 if(scoped){
  group.disabled=true;
  if(b)group.selectedIndex=D.bands.indexOf(b)+1;
  for(const o of mode.options)if(o.value)o.disabled=!(modes.includes(o.value)&&b?.[o.value]);
  mode.disabled=!b||!currentSession||!modes.some(m=>b[m]);
  if(camp){
   if(requestedCampus&&campusList.includes(requestedCampus))camp.value=requestedCampus;
   else if(!requestedCampus&&campusList.length===1)camp.value=campusList[0];
   if(campusList.length===1&&camp.value)camp.disabled=true;
  }
  const desired=requestedShift==='Morning'?'regular':requestedShift==='Self-supporting'||requestedShift==='Replica'||requestedShift==='Evening'?'self':'';
  if(desired&&Guide8.availableShifts(selected||{modes:[]}).includes(requestedShift)&&modes.includes(desired)&&b?.[desired])mode.value=desired;
  else if(!requestedShift&&modes.length===1&&b?.[modes[0]])mode.value=modes[0];
 }
 function calc(){
  const x=D.bands[group.selectedIndex-1],self=mode.value==='self',fee=mode.value&&x?.[mode.value];
  if(!currentSession||scoped&&(!selected||!b||x!==b||mode.value&&!modes.includes(mode.value))){
   $('amount4').innerHTML='<h3>Fee not verified</h3><p>Check the official schedule and department for the exact program, intake and shift. A general fee band cannot be applied here.</p>';return
  }
  if(scoped&&(!camp?.value||!campusList.includes(camp.value)||!['Old Campus','New Campus'].includes(camp.value))){
   $('amount4').innerHTML='<h3>'+(!camp?.value?'Choose the teaching campus':'Fee not verified for this campus')+'</h3><p>Only the mapped Lahore tuition groups are calculated.</p>';return
  }
  if(!mode.value){$('amount4').textContent='Choose a shift to see the estimate.';return}
  if(!fee){$('amount4').innerHTML='<h3>'+(x?'No verified rate for that mode':'Choose a program to begin')+'</h3><p>Check the PU schedule for the applicable fee band.</p>';return}
  const arr=[['Tuition',fee,fee],['Service charges',8500,8500],['Examination',self?x.selfExam:x.exam,self?x.selfExam:x.exam],['Sports & mosque',950,0],['Development fund',500,0],['Refundable library security',5000,0]];
  if(!$('extra0').checked)arr.push(['Registration',9000,0]);
  if(x.name==='LLB')arr.push(['Bar Council',3000,0]);
  if($('extra1').checked)arr.push(['Fieldwork',2500,2500]);
  if($('extra2').checked)arr.push(['Accreditation',2000,2000]);
  if($('extra3').checked)arr.push(['Classroom AC',0,3500]);
  const sum=i=>arr.reduce((s,r)=>s+r[i],0);
  $('amount4').innerHTML='<span class="eyebrow">ESTIMATED FIRST YEAR</span><h2>'+money(sum(1)+sum(2))+'</h2><p>'+e(scoped?camp.value:'General Lahore fee group')+' · '+(self?'Self-supporting / replica':'Regular / morning')+' · 2026–27 · checked 21 Dec 2026. '+link(D.fees+'#page='+(self?3:2),'PU source')+'</p><p>Includes refundable security. Admission charges are counted once.</p><table><thead><tr><th>PKR</th><th>Fall</th><th>Spring</th></tr></thead><tbody>'+[...arr,['Total',sum(1),sum(2)]].map(([n,a,b])=>'<tr><td>'+e(n)+'</td><td>'+a.toLocaleString('en-US')+'</td><td>'+b.toLocaleString('en-US')+'</td></tr>').join('')+'</tbody></table><small>Planning estimate only. Use the university challan for payment.</small>'
 }
 area.querySelectorAll('input,select').forEach(x=>x.onchange=()=>{
  if(scoped&&selected&&b&&currentSession&&(x===camp||x===mode)){
   if(camp?.value)q.set('campus',camp.value);else q.delete('campus');
   const actual=Guide8.availableShifts(selected).filter(m=>mode.value==='regular'?m==='Morning':m!=='Morning');
   if(mode.value&&actual.length===1)q.set('shift',actual[0]);else q.delete('shift');
   q.delete('mode');try{history.replaceState(null,'',location.pathname+'?'+q.toString()+location.hash)}catch{}
   renderContextNav()
  }
  calc()
 });calc()
}
function dates(){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date());
 const label=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const next=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10).replaceAll('-','');
 area.innerHTML=title('Spring 2027 deadlines','General schedule checked 22 Dec 2026 · MS, MPhil, MSc (Engineering / Hons) and PhD · PU notice 726 only. Confirm the test venue and any revisions with your department.')+
 '<div class="box4">'+field('Department schedule',sel('dept4',['General schedule',...D.timetables.map(r=>r[0])]))+'<p id="deptnote4"></p><div class="row4">'+sel('when4',['All dates','Upcoming and current','Past'])+'<button class="reset4" id="ics4">Download calendar (.ics)</button></div><p>Pakistan date · '+label(today)+' · '+link(D.notice,'Official schedule')+' · '+link('https://pu.edu.pk/home/admission_notices','Other intakes')+'</p><div id="events4"></div></div>';
 $('events4').insertAdjacentHTML('beforebegin','<label>Search dates and past deadlines<input id="filter133" type="search" placeholder="Interview, fee or date"></label>');
 $('filter133').oninput=draw;
 function active(){
  const section=D.timetables[$('dept4').selectedIndex-1];
  const intake=PU_NOTICES.filter(r=>r.url===D.notice);
  const timeline=D.events.slice(0,3);
  for(const n of intake)timeline.push(n.id==='pu-0'?['2026-12-21','General interview window · check departmental exceptions',n.date]:[n.date,n.en]);
  if(section&&intake.some(r=>r.id==='pu-0')){
   const [name,test,time,interview]=section;
   if(intake.some(r=>r.id==='pu-0'))timeline.splice(3,0,[interview,'Interview · 9 am – 5 pm · '+name]);
   timeline.splice(2,0,[test,'Written test · '+time+' · '+name]);
  }
  return timeline.filter(row=>row.join(' ').toLowerCase().includes($('filter133').value.toLowerCase().trim())).filter(([a,t,b])=>!$('when4').selectedIndex||((b||a)<today?2:1)===$('when4').selectedIndex)}
 function draw(){
  $('events4').innerHTML=active().map(([a,t,b])=>{
   const status=(b||a)<today?'Past':a<=today?'Current':'In '+Math.round((Date.parse(a)-Date.parse(today))/86400000)+' days';
   return '<div class="event4"><strong>'+label(a)+(b?' – '+label(b):'')+'</strong><span>'+e(t)+'</span><b class="chip4 '+(status==='Current'?'yes4':'')+'">'+status+'</b></div>'
  }).join('')||'<p>No dates in this view.</p>';
  $('ics4').disabled=!active().length
 }
 const userPrefs=(()=>{try{return JSON.parse(localStorage.getItem('puwaly.community.7'))||{}}catch{return {}}})();
 $('dept4').selectedIndex=1+D.timetables.findIndex(row=>row[0]===userPrefs.dept8);
 $('when4').onchange=draw;$('dept4').onchange=()=>{
 if(typeof PU_APP!=='undefined'){PU_APP.state.dept8=$('dept4').selectedIndex?$('dept4').value:'';PU_APP.save();PU_APP.count()}
  $('deptnote4').textContent=$('dept4').selectedIndex?'Test and interview windows are shown in Pakistan time. Calendar entries are all-day reminders. Verify your individual time with the department.':'';
  draw()
 };draw();
 $('ics4').onclick=()=>{
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PU Waly//Admissions 4//EN'];
  for(const [a,t,b] of active())rows.push('BEGIN:VEVENT','UID:puwaly-726-'+a+'-'+(t.startsWith('Interview')?'dept':'general')+'@puwaly.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+a.replaceAll('-',''),'DTEND;VALUE=DATE:'+next(b||a),'SUMMARY:PU Spring 2027 - '+t.replaceAll(',', '\\,'),'URL:'+D.notice,'END:VEVENT');
  rows.push('END:VCALENDAR','');
  const fold=line=>{
   let part='',out='';
   for(const letter of line){
    if(new TextEncoder().encode(part+letter).length>72){out+=part+'\r\n ';part=''}
    part+=letter;
   }
   return out+part
  };
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(fold).join('\r\n')],{type:'text/calendar'}));a.download='PU-Spring-2027.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
function checklist(){
 const sets=[
 ['Undergraduate',['Confirm the program, campus and seat category','Prepare academic certificates and marks sheets','Check identity document and photograph requirements','Check admission test details and result','Prepare IBCC equivalence if applicable','For LLB, check valid HEC LAT and IBCC documentation','If claiming Hafiz marks, prepare the authenticated certificate','Review the submitted form and retain the fee receipt']],
 ['Graduate · Spring 2027',['Read departmental eligibility and prerequisites','Prepare scanned academic certificates','Confirm the online form was submitted before the deadline','Check the written test result and interview arrangements','Check the relevant merit list','Retain the paid fee challan if selected']]];
 area.innerHTML=title('Document guide','Use the current PU notice for the final list. Never send documents to PU Waly.')+sets.map(([n,rows],i)=>'<section class="box4"><h3>'+e(n)+'</h3><ul>'+rows.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>'+link(i?D.notice:D.regulations,'Read PU requirements')+'</section>').join('')+'<button onclick="window.print()">Print guide</button>';applicantChecklist();}

function applicantChecklist(){
 const steps=[
 ['eligibility','Confirm programme, campus, shift, category and eligibility',D.regulations,'PU regulations'],
 ['test','Read the current test notice and check the accepted test', 'https://pu.edu.pk/home/admission_notices','PU notices'],
 ['application','Read the matching intake notice and follow PU’s own application link', 'https://pu.edu.pk/home/admission_notices','PU notices'],
 ['documents','Check required documents and deadlines before submitting to PU','https://pu.edu.pk/home/admission_notices','PU instructions'],
 ['lists','Find the matching published list and any revisions','https://pu.edu.pk/home/merit_lists','PU merit lists'],
 ['next','If listed, confirm fees and original-document steps directly with PU',D.fees,'PU dues schedule']
 ];
 const host=document.createElement('section');host.className='box4';host.id='applicant93';
 host.innerHTML='<h2>My applicant checklist</h2><p>Private preparation notes on this device. Tick what you have reviewed. PU Waly cannot check or update an application.</p><p>'+ (selected?e(selected.name)+' · '+e(q.get('campus')||selected.campus)+' · '+e(q.get('shift')||'confirm shift'):'General guidance · choose a listing in the <a href="programs.html">program explorer</a> for a scoped checklist.')+'</p>'+field('Intake',sel('intake93',['Choose intake / current notice','2026–27','Spring 2027','Other intake']))+'<p id="progress93" role="status"></p><div id="tasks93"></div><button type="button" id="resetApplicant93">Clear this checklist</button><p class="small4">No marks, names, credentials or documents are stored. Checkbox state is not an official application status.</p>';
 area.querySelector('.intro4').after(host);
 const input=$('intake93'),container=$('tasks93');
 if(['2026–27','Spring 2027'].includes(q.get('session')))input.value=q.get('session');
 else if(q.get('session')==='2026')input.value='2026–27';
 const key=()=>['puwaly.checklist.93',selected?.code||'general',q.get('campus')||'confirm',q.get('shift')||'confirm',input.value].join('|');
 let memory={};
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(v)?v.filter(x=>steps.some(t=>t[0]===x)):[]}catch{return memory[key()]||[]}};
 const save=v=>{memory[key()]=v;try{localStorage.setItem(key(),JSON.stringify(v))}catch{}};
 const draw=()=>{
  const saved=input.selectedIndex?read():[];
  $('progress93').textContent=input.selectedIndex?saved.length+' of '+steps.length+' guidance steps checked.':'Choose your intake to begin.';
  container.innerHTML=steps.map(([id,label,url,name])=>'<div class="task93"><label class="tick4"><input type="checkbox" data-step93="'+id+'" '+(saved.includes(id)?'checked ':'')+(input.selectedIndex?'':'disabled')+'>'+e(label)+'</label>'+link(url,name)+'</div>').join('');
  $('resetApplicant93').disabled=!input.selectedIndex
 };
 input.onchange=draw;container.onchange=ev=>{const id=ev.target.dataset.step93;if(!id||!input.selectedIndex)return;const items=read().filter(v=>v!==id);if(ev.target.checked)items.push(id);save(items);$('progress93').textContent=items.length+' of '+steps.length+' guidance steps checked.'};
 $('resetApplicant93').onclick=()=>{if(input.selectedIndex){save([]);draw()}};
 draw()
}
function renderContextNav(){
 if(!selected||!['eligibility','fees','merit','documents'].includes(tab()))return;
 const ctx=Guide8.context(selected,'',q);
 const nav=area.querySelector('.context93')||document.createElement('div');
 nav.className='bar4 context93';
 nav.innerHTML='<strong>'+e(selected.name)+'</strong> · '+e(ctx.get('campus')||'Confirm campus')+' · '+e(ctx.get('shift')||'Confirm shift')+' '+Guide8.contextLinks(selected,'',q).map(([n,u])=>'<a href="'+e(u)+'">'+e(n)+'</a>').join('');
 if(!nav.parentNode)area.prepend(nav)
}
function render(){
 $('tabs4').innerHTML=Object.entries(tabs).map(([k,n])=>'<a href="#'+k+'" '+(k===tab()?'aria-current="page"':'')+(['saved','compare'].includes(k)?' data-count="'+k+'"':'')+'>'+n+'</a>').join('');
 document.title=tabs[tab()]+' | PU Waly planner';
 ({eligibility,compare:lists,merit,fees,calendar:dates,documents:checklist,saved:lists})[tab()]();
 renderContextNav();
 sync();
 if(memoryOnly)$('privacy4').textContent='Browser storage is unavailable. Changes are temporary.';
 else if(local)$('privacy4').textContent='Offline preview. Use the links within this site to carry your choices between pages. Browser storage for local files varies. Marks are not saved.'
}
window.addEventListener('hashchange',render);render()
})();
