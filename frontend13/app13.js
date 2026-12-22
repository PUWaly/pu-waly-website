(() => {
 'use strict';
 const legacy={journey:'admission-guide.html',community:'guidance.html#community',library:'guidance.html#library',updates:'updates.html',admissions:'guidance.html#admissions',tools:'guidance.html#tools',campus:'campus.html',careers:'guidance.html#careers'};
 function routeLegacy(){if(document.body.dataset.page==='home'&&Object.hasOwn(legacy,location.hash.slice(1))){location.replace(legacy[location.hash.slice(1)]);return true}return false}
 if(routeLegacy())return;addEventListener('hashchange',routeLegacy);

 const $ = id => document.getElementById(id);
 const el = (tag, className, text) => { const n=document.createElement(tag); if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
 const link = (title,href,cls='text-link')=>{const n=el('a',cls,title);n.href=href;return n;};
 const norm = (v='')=>String(v).toLocaleLowerCase('en').normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const translations={'گمشدہ':'lost','گمشدہ سامان':'lost','واٹس ایپ':'whatsapp','تجربات':'experiences','گروپس':'groups','ہاسٹل':'hostel','بی ایس سی ایس':'bscs','کمپیوٹر سائنس':'computer science','پرانے پرچے':'past papers','داخلہ':'admission','میرٹ':'merit','فیس':'fees','نوکری':'jobs'};
 const translate=s=>translations[s.trim()]||s;
 const cleanQ=s=>norm(translate(s));
 const programs=typeof CATALOGUE13==='undefined'?[]:CATALOGUE13;
 const resources=typeof RESOURCES13==='undefined'?[]:RESOURCES13;
 const categories={papers12:'Past papers',services12:'Student services',apply12:'Admissions',work12:'Careers & scholarships'};
 const aliases={bscs:'computer science',bsse:'software engineering',bsit:'information technology',bsai:'artificial intelligence',bsds:'data science',pucit:'computer science',fcit:'computer science'};
 function rankPrograms(q){
  const raw=cleanQ(q);if(!raw)return [...programs].sort((a,b)=>a.name.localeCompare(b.name));
  const terms=raw.split(' '), words=terms.join(' '), expanded=terms.map(x=>aliases[x]||x).join(' '), ew=expanded.split(' ');
  const exact=(p)=>{const name=norm(p.name);const pa=norm(p.aliases).split(' ');return name===raw?100:pa.includes(raw)?85:name.startsWith(raw)?75:0};
  return programs.map((p,i)=>{
    const name=norm(p.name),full=norm([p.name,p.campus,p.department,p.faculty,p.aliases,p.code,...p.modes].join(' ')),alias=exact(p);
    let s=alias;
    if(terms.every(t=>full.includes(t)))s=Math.max(s,40+(terms.every(t=>name.includes(t))?15:0));
    if(ew.every(t=>full.includes(t)))s=Math.max(s,35+(ew.every(t=>name.includes(t))?15:0));
    if(aliases[terms[0]]&&name.startsWith('bs '+aliases[terms[0]])&&ew.every(t=>full.includes(t)))s+=45;
    if(/\b5th\b|\bfifth\b/.test(name)&&!terms.some(t=>/5th|fifth/.test(t)))s-=10;
    return {p,s,i};
  }).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.i-b.i).map(x=>x.p);
 }
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date());
 const liveResources=()=>resources.filter(r=>!r.deadline||r.deadline>=today());
 const matchesResource=(r,q)=>{const needle=cleanQ(q);return !needle||needle.split(' ').every(w=>norm([r.title,r.scope,categories[r.section]].join(' ')).includes(w));};
 const niceDate=s=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Karachi'}).format(new Date(s+'T00:00:00Z'));
 const contextURL=(p,campus='',shift='')=>{
  const m={'Quaid-e-Azam Campus':'New Campus','Allama-Iqbal Campus':'Old Campus','Gujranwala Campus':'Gujranwala','Jhelum Campus':'Jhelum'};
  const url='programs/'+encodeURIComponent(p.code)+'.html';
  const params=new URLSearchParams();
  if(campus&&p.campuses.includes(campus))params.set('campus',m[campus]||campus);
  if(shift&&p.modes.includes(shift)&&['Morning','Self-Supporting','Replica','Evening'].includes(shift))params.set('shift',shift==='Self-Supporting'?'Self-supporting':shift);
  return url+(params.size?'?'+params:'');
 };
 let connectionCheck=0
 const offline=async()=>{
  const check=++connectionCheck
  let online=navigator.onLine
  if(online&&navigator.serviceWorker?.controller){
   try{online=(await fetch(new URL('robots.txt',document.baseURI),{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(5000)})).ok}
   catch{online=false}
  }
  if(check===connectionCheck)$('offline10').hidden=online
 }
 offline();addEventListener('online',offline);addEventListener('offline',offline);
 const lang=$('lang6'), profileKey='puwaly.community.7';
 if(typeof PU_APP==='undefined'&&lang){
   let profile={};try{profile=JSON.parse(localStorage.getItem(profileKey)||'{}')||{}}catch{}
   const ur=profile.lang==='ur';document.documentElement.lang=ur?'ur':'en';
   if(ur){lang.textContent='English';lang.lang='en';document.querySelector('main').lang='en';}
   lang.onclick=()=>{try{profile.lang=ur?'en':'ur';localStorage.setItem(profileKey,JSON.stringify(profile));location.reload()}catch{alert('Enable browser storage to change language.')}};
 }
 document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();document.querySelector('main').focus();document.querySelector('main').scrollIntoView({block:'start'})});
 const theme=$('theme-toggle'), media=matchMedia('(prefers-color-scheme: dark)');
 const themePaths={auto:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',dark:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>'};
 let mode=document.documentElement.dataset.theme||'auto';
 function applyTheme(){
  if(mode==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=mode;
  document.documentElement.classList.toggle('dim8', mode==='dark'||mode==='auto'&&media.matches);
  const next=mode==='auto'?(media.matches?'light':'dark'):mode==='dark'?(media.matches?'auto':'light'):(media.matches?'dark':'auto');
  const label='Theme: '+mode+'. Switch to '+next+'.';
  theme.title=label;theme.setAttribute('aria-label',label);theme.querySelector('svg').innerHTML=themePaths[mode];
 }
 theme.addEventListener('click',()=>{mode=mode==='auto'?(media.matches?'light':'dark'):mode==='dark'?(media.matches?'auto':'light'):(media.matches?'dark':'auto');try{localStorage.setItem('puwaly.theme13',mode)}catch{}applyTheme()});
 media.addEventListener?.('change',applyTheme);applyTheme();

 // Mobile drawer: hidden navigation cannot be reached with Tab when closed.
 const side=$('sidebar'),scrim=$('scrim'),openers=[$('open-menu'),$('bottom-menu')],mq=matchMedia('(max-width: 820px)');let drawer=false,previousFocus=null;
 function setDrawer(value,restore=true){
  drawer=value&&mq.matches;side.classList.toggle('open',drawer);scrim.hidden=!drawer;document.body.classList.toggle('drawer-open',drawer);
  side.inert=mq.matches&&!drawer;document.querySelector('.workspace').inert=drawer;document.querySelector('.bottom-nav').inert=drawer;
  for(const b of openers)b.setAttribute('aria-expanded',String(drawer));
  if(drawer){side.setAttribute('role','dialog');side.setAttribute('aria-modal','true');$('close-menu').focus();}
  else {side.removeAttribute('role');side.removeAttribute('aria-modal');if(restore&&previousFocus?.isConnected)previousFocus.focus();}
 }
 openers.forEach(b=>b.addEventListener('click',()=>{previousFocus=b;setDrawer(true)}));$('close-menu').onclick=()=>setDrawer(false);scrim.onclick=()=>setDrawer(false);
 mq.addEventListener?.('change',()=>setDrawer(false,false));setDrawer(false,false);
 document.addEventListener('keydown',e=>{
  if(drawer&&e.key==='Escape'){e.preventDefault();setDrawer(false)}
  if(drawer&&e.key==='Tab'){const nodes=[...side.querySelectorAll('a[href],button')].filter(n=>n.getClientRects().length);const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 });
 side.addEventListener('click',e=>{if(e.target.closest('a')&&drawer)setDrawer(false,false)});

 // Unified, local search across catalogue, resources and guidance.
 const dialog=$('search-dialog'),globalQuery=$('global-query'),globalResults=$('global-results');
 const guides=[
 ['Lost and Found','Lost & found items, gumshuda saman, khoya hua mila report claim','network.html#lost'],
 ['Student Experiences','Reviews feedback tajurba','network.html#experience'],
 ['Groups · WhatsApp channel','WhatsApp community groups','network.html#group'],
 ['GPA and CGPA calculator','Grade point average marks','student.html#gpa'],
 ['Opportunities','Scholarship jobs internships','opportunities.html'],
 ['Past papers','Purane paper exams','student.html#papers'],
 ['Transport','Bus routes','student.html#bus'],
 ['Admission planner','Deadlines calendar dates','planner.html#calendar'],
 ['Hostels','Hostel charges accommodation','student.html#hostels'],
 ['Admission guide','Application steps, dates, eligibility, apply','admission-guide.html'],['Merit calculator','Merit estimate, historical comparison, selected programs','calculator.html'],['Entry test','Admission test preparation','entry-test.html'],['Fees and eligibility','Program requirements and tuition data','planner.html#fees'],['Campus life','Hostels, transport and departments','campus.html'],['Student community','Events and corrections','network.html'],['Resource library','Papers, services, opportunities','library13.html'],['Published updates','Admissions, dates and notices','updates.html'],['Directory','Departments and contacts','contacts.html']];
 function globalRow(title,desc,url,type){
  const a=link('',url,'');const text=el('span');text.append(el('strong','',title),el('small','',desc));a.append(text,el('span','result-kind',type));return a;
 }
 function renderGlobal(){
  const raw=globalQuery.value, q=cleanQ(raw);globalResults.replaceChildren();$('advanced-search').href='guidance.html'+(raw.trim()?'?q='+encodeURIComponent(raw):'');
  if(!q){globalResults.append(el('p','','Try searching for BSCS, past papers, merit or fees.'));return}
  const g=guides.filter(x=>q.split(' ').every(w=>norm(x.slice(0,2).join(' ')).includes(w))).slice(0,4);
  const p=rankPrograms(raw).slice(0,5),r=liveResources().filter(x=>matchesResource(x,raw)).slice(0,4);
  if(/fee|merit|eligib|apply|admis|فیس|میرٹ|داخلہ/i.test(raw))globalResults.append(globalRow('Find scoped guidance', 'Check program, campus, shift and session before acting.','guidance.html?q='+encodeURIComponent(raw),'Guide'));
  g.forEach(x=>globalResults.append(globalRow(x[0],x[1],x[2],'Guide')));
  p.forEach(x=>globalResults.append(globalRow(x.name,x.campus,contextURL(x),'Program')));
  r.forEach(x=>{const a=globalRow(x.title,x.scope,x.url,'PU source');a.target='_blank';a.rel='noopener';globalResults.append(a)});
  if(p.length)globalResults.append(globalRow('Browse matching programs','See all results and filters','explore13.html?q='+encodeURIComponent(raw),'Explore'));
  if(r.length)globalResults.append(globalRow('Browse matching resources','Use the library filters','library13.html?q='+encodeURIComponent(raw),'Library'));
  if(!globalResults.childElementCount)globalResults.append(el('p','','No matching content. Try a subject, department or another search term.'));
 }
 function openSearch(){if(drawer)setDrawer(false,false);if(!dialog.open){dialog.showModal();globalQuery.focus();renderGlobal()}}
 $('hero-form')?.addEventListener('submit',ev=>{
 const q=$('hero-query').value
 if(/fee|merit|eligib|apply|admis|فیس|میرٹ|داخلہ/i.test(q)||(!rankPrograms(q).length&&q.trim())){ev.preventDefault();globalQuery.value=q;openSearch();renderGlobal()}
 })
 $('open-search').onclick=openSearch;$('close-search').onclick=()=>dialog.close();globalQuery.oninput=renderGlobal;
 dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
 const slot=$('notice-slot13');
 if(slot){
   const updateNotice=()=>{
     const n=(typeof PU_NOTICES==='undefined'?[]:PU_NOTICES).find(n=>n.priority&&n.status==='published'&&n.checked<=today()&&(!n.starts||n.starts<=today())&&Date.now()<=Date.parse(n.expires));
     slot.replaceChildren();slot.hidden=!n;if(!n)return;
     const row=el('div','priority13');row.id='priority9';row.dataset.end=n.expires;
     const text=el('span');const a=link(n.en,n.url,'');const until=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Karachi'}).format(new Date(n.expires));
     text.append(a,el('small','',n.session+' · checked '+niceDate(n.checked)+' · until '+until+' PKT'));row.append(el('b','','PU notice'),text);slot.append(row)
   };updateNotice();setInterval(updateNotice,30000);addEventListener('pageshow',updateNotice);
 }
 const journeyButtons=[...document.querySelectorAll('[data-journey]')];
 journeyButtons.forEach(b=>b.onclick=()=>{
  for(const n of journeyButtons)n.setAttribute('aria-pressed',String(n===b));$('applicant-cards').hidden=b.dataset.journey!=='applicant';$('student-cards').hidden=b.dataset.journey!=='student';
  const panel=b.dataset.journey==='student'?$('student-cards'):$('applicant-cards');panel.classList.remove('entering');requestAnimationFrame(()=>panel.classList.add('entering'));
 });
 if(typeof PU_APP==='undefined'&&window.isSecureContext&&'serviceWorker' in navigator){navigator.serviceWorker.register(new URL('sw.js',document.baseURI)).catch(()=>{})}
 const params=new URLSearchParams(location.search);
 if($('program-grid')){
  const query=$('program-query'),campus=$('campus-filter'),level=$('level-filter'),shift=$('shift-filter'),grid=$('program-grid'),pages=$('program-pagination');
  const opts=(select,items)=>[...new Set(items)].filter(Boolean).sort().forEach(v=>{const o=el('option','',v);o.value=v;select.append(o)});
  opts(campus,programs.flatMap(p=>p.campuses));opts(level,programs.map(p=>p.degreeLevel));opts(shift,programs.flatMap(p=>p.modes));query.value=params.get('q')||'';
  for(const [n,k] of [[campus,'campus'],[level,'level'],[shift,'shift']])if([...n.options].some(o=>o.value===params.get(k)))n.value=params.get(k);
  let page=0;const pageSize=12;
  function programCard(p){
   const c=el('article','result-card'),k=el('div','card-kicker');k.append(el('span','',p.degreeLevel),el('span','','#'+p.code));
   const title=el('h3','');title.append(link(p.name,contextURL(p,campus.value,shift.value),''));const tags=el('div','tags');p.modes.forEach(m=>tags.append(el('span','',m)));
   const f=el('div','card-foot');f.append(link('View details →',contextURL(p,campus.value,shift.value)),link('PU department ↗',p.departmentUrl));
   c.append(k,title,el('p','',p.department),el('p','',p.campus),tags,f);return c;
  }
  function renderPrograms(){
   const found=rankPrograms(query.value).filter(p=>(!campus.value||p.campuses.includes(campus.value))&&(!level.value||p.degreeLevel===level.value)&&(!shift.value||p.modes.includes(shift.value)));
   const count=Math.ceil(found.length/pageSize);page=Math.min(page,Math.max(0,count-1));$('program-count').textContent=found.length+' matching program'+(found.length===1?'':'s');
   const url=new URL(location.href);for(const [k,v] of [['q',query.value],['campus',campus.value],['level',level.value],['shift',shift.value]])v?url.searchParams.set(k,v):url.searchParams.delete(k);history.replaceState(null,'',url);
   grid.replaceChildren(...found.slice(page*pageSize,(page+1)*pageSize).map(programCard));pages.replaceChildren();
   if(!found.length){const box=el('div','no-results');box.append(el('h3','','No matching programs'),el('p','','Try a different query or clear one of the filters.'));if(query.value.trim())box.append(link("Search all guidance →","guidance.html?q="+encodeURIComponent(query.value)));grid.append(box);return}
   if(count>1){const prev=el('button','outline-button','← Previous'),next=el('button','outline-button','Next →');prev.disabled=page===0;next.disabled=page===count-1;
    const change=n=>{page=n;renderPrograms();$('program-count').scrollIntoView({block:'center'});(n===0?pages.lastElementChild:pages.firstElementChild).focus({preventScroll:true})};
    prev.onclick=()=>change(page-1);next.onclick=()=>change(page+1);pages.append(prev,el('p','','Page '+(page+1)+' of '+count),next)}

  }
  const reset=()=>{page=0;renderPrograms()};query.oninput=reset;[campus,level,shift].forEach(n=>n.onchange=reset);$('reset-programs').onclick=()=>{query.value=campus.value=level.value=shift.value='';reset();query.focus()};renderPrograms();
 }
 if($('resource-grid')){
  const query=$('resource-query'),grid=$('resource-grid'),chips=$('resource-filters');query.value=params.get('q')||'';
  let selected=Object.hasOwn(categories,params.get('category'))?params.get('category'):'';
  for(const [k,v] of [['','All resources'],...Object.entries(categories)]){const b=el('button','',v);b.type='button';b.dataset.category=k;b.setAttribute('aria-pressed',String(k===selected));b.onclick=()=>{selected=k;renderLibrary()};chips.append(b)}
  function renderLibrary(){
   for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.category===selected));
   const rows=liveResources().filter(r=>(!selected||r.section===selected)&&matchesResource(r,query.value));$('resource-count').textContent=rows.length+' matching resource'+(rows.length===1?'':'s');grid.replaceChildren();
   for(const r of rows){const c=el('article','result-card'),k=el('div','card-kicker'),f=el('div','card-foot');k.append(el('span','',categories[r.section]),el('span','','Official PU'));
    const a=link('Open source ↗',r.url);a.target='_blank';a.rel='noopener';f.append(a,el('span','muted','Checked '+niceDate(r.checked)));c.append(k,el('h3','',r.title),el('p','',r.scope),f);grid.append(c)}
   if(!rows.length){const n=el('div','no-results');n.append(el('h3','','No matching resources'),el('p','','Try a subject name or choose another category.'));grid.append(n)}
   const url=new URL(location.href);query.value?url.searchParams.set('q',query.value):url.searchParams.delete('q');selected?url.searchParams.set('category',selected):url.searchParams.delete('category');history.replaceState(null,'',url)
  }
  query.oninput=renderLibrary;renderLibrary();let lastDay=today();const refreshDay=()=>{if(today()!==lastDay){lastDay=today();renderLibrary()}};setInterval(refreshDay,30000);addEventListener('pageshow',refreshDay);
 }
})();
