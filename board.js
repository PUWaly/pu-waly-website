(()=>{
const root=document.querySelector('#board8'),$=s=>root.querySelector(s),e=s=>escPU(String(s)),today=PU_APP.today(),pu='https://pu.edu.pk/';
const types={notice:'News',question:'Q&A',group:'Groups',opportunity:'Opportunities',lost:'Lost & found',experience:'Student experiences',event:'Events',benefit:'Benefits',alumni:'Alumni',resource:'Resources',report:'Report an issue',program:'Program notes',fee:'Fee notes',merit:'Merit notes'};
const seed=[
['opportunity','Software Engineering internships','DSE policy and process for undergraduates. Confirm requirements with the coordinator.',pu+'dse-internships/'],
['opportunity','Jobs and vacancies','Check each PU posting for role, qualifications and closing date.',pu+'careers/'],
['benefit','Digital library access','PU describes free access to research journals and e-books for students and faculty. Ask the library about sign-in and permitted use.',pu+'faq/ans/66'],
['opportunity','Scholarship directory','Look for the current session and published eligibility requirements.','https://scholarships.pu.edu.pk/'],
['opportunity','Career counselling','Find placement and career guidance through PU’s centre.',pu+'ccpc/'],
['benefit','HEC learning licences','Check DLSEI eligibility and current access before enrolling. Certificate coverage can vary.',pu+'page/detail/dlsei.html'],
['alumni','Placement and career advice','Explore counselling and career services through PU’s CCPC.',pu+'ccpc/'],
['resource','Past papers','Search the archive by year and degree, then match your subject code.',pu+'page/show/Past-Papers.html'],
['resource','Course outlines','Check the curriculum year and teaching institution.',pu+'page/show/course_outline.html'],
['question','Can PU Waly secure my admission?','No. We share free guidance. Only PU handles admissions and payments.',pu+'home/admission_notices'],
['question','Where should I check my result?','Enter your roll number only on PU’s own results service.',pu+'home/results/'],
['fee','Dues schedule · 2026–27','Check level, shift and applicable charges. Pay through PU channels only.',pu+'downloads/Dues-Fee-Schedule-for-the-Year-2026-27.pdf'],
['merit','2025 merit archive','Historical figures cannot guarantee future admission.',pu+'downloads/Merit-of-Last-Year-2025.pdf'],
['program','Programme directory','Check the current admission notice separately.',pu+'program']
].map(([kind,title,body,source])=>({kind,title,body,source,checked:'2026-12-21'}));
types.experience='Student Experiences';
const experienceFields={program:'Programme or department (self-reported)',helped:'What helped you?',difficult:'What was difficult?',advice:'What should the next student know?'};
function card(r){
 if(r.kind==='experience')return `<article><small>Moderated · student status not verified</small><h3>Anonymous · ${e(r.program)}</h3>${r.review!==undefined?'<p class="review-text13">'+e(r.review)+'</p>':['helped','difficult','advice'].map(k=>`<b>${experienceFields[k]}</b><p>${e(r[k])}</p>`).join('')}<a href="#report">Suggest a correction</a></article>`;
 const event=r.kind==='event';
 const label=event?'Student-organized · Source: organizer':r.kind==='group'?'PU Waly channel':r.kind==='notice'?'Institutional source · community summary':'Community guide';
 return `<article><small>${label}</small><h3>${e(r.title)}</h3><p>${e(r.body||'')}</p>${event?`<b>${e(r.organizer)}</b><p>${e(r.at.slice(0,16).replace('T',' '))} PKT · ${r.venue.startsWith('https://')?'<a rel="noreferrer" href="'+e(r.venue)+'">Online venue ↗</a>':e(r.venue)}</p><p>Eligibility · ${e(r.eligibility||'Not stated')}<br>Cost · ${e(r.cost||'Not stated')}</p>${r.registration?`<a href="${e(r.registration)}">Organizer registration ↗</a>`:'Registration not stated'}<p>Listing only. No endorsement by PU or PU Waly.</p>`:''}
 <p>${e(r.location||'')} ${e(r.end||'')}</p><a href="${e(r.source)}" rel="noreferrer">${event?'Original public post':'Source'} ↗</a><p><small>Checked ${e(r.checked)}</small></p><a href="#report">Report issue</a></article>`
}
const endpoint='/.netlify/functions/community'
async function api(data,key){
 if(!document.querySelector("meta[name=community-api]"))throw Error()
 const r=await fetch(endpoint,{cache:'no-store',...(data?{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(data)}:{})})
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error()
 return r.json()
}
const attachment133=file=>new Promise((ok,fail)=>{
 if(!file?.size)return ok(null)
 if(file.size>2000000)return fail()
 const reader=new FileReader()
 reader.onload=()=>ok({type:file.type,data:reader.result.split(',')[1]})
 reader.onerror=fail;reader.readAsDataURL(file)
})
let draft=null,reportDraft=null,stopRefresh=()=>{}
const claimDrafts=new Map()
function remember(form){
 if(!form)return
 const data=[...form.elements].filter(i=>i.name&&i.type!=='hidden').map(i=>[i.name,i.type==='file'?i.files[0]:i.type==='checkbox'?i.checked:i.value])
 return {data,open:form.closest('details').open}
}
function restore(form,state){
 if(!state)return
 form.closest('details').open=state.open
 for(const [name,value] of state.data){
 const i=form.elements[name]
 if(i.type==='file'){if(value){const dt=new DataTransfer();dt.items.add(value);i.files=dt.files}}
 else if(i.type==='checkbox')i.checked=value
 else i.value=value
 }
}
function saveReports(host){
 const report=host?.querySelector(':scope > details form')
 if(!report)return
 reportDraft=remember(report)
 for(const f of host.querySelectorAll('.matches form'))claimDrafts.set(f.elements.parent.value,remember(f))
}

function capture(){
 stopRefresh()
 saveReports($('.desk133'))

 const f=$('#xp9')
 if(f)draft={values:[...f.querySelectorAll('[name]')].map(i=>[i.name,i.value]),file:f.querySelector('[type=file]').files[0]}
}
const consent133='<label><input type="checkbox" required name="consent"> I agree to private moderation. My email stays private. Approved reports are public for up to 60 days. Claims stay private.</label>'
const contact133='<label>Private email<input type="email" name="contact" maxlength="160" required></label>'
function bindReport(form){
 form.onsubmit=async ev=>{
 ev.preventDefault()
 const b=form.querySelector('button'),msg=form.querySelector('output')
 b.disabled=true
 try{
 const x=Object.fromEntries(new FormData(form))
 if(x.photo?.size>2000000){msg.textContent='Choose a photo no larger than 2 MB.';return}x.attachment=await attachment133(x.photo);delete x.photo
 if(!(await api({...x,action:'submit',consent:x.consent==='on'})).pending)throw Error()
 if(x.parent)claimDrafts.delete(x.parent);else reportDraft=null
 form.reset();msg.textContent='Received privately for moderation. Nothing has been published.'
 }catch{msg.textContent='Could not submit. Check the date, email and image format (2 MB max), then try again.'}
 finally{b.disabled=false}
 }
}
async function items133(host){
 host.innerHTML='<h2>Lost &amp; Found</h2><p role="status">Checking listings…</p>'
 let rows
 try{rows=(await api()).rows.filter(i=>i.kind!=='review')}catch{host.querySelector('p').textContent='Listings unavailable. Reports and claims are closed until the community service is connected.';return}
 host.innerHTML=`<h2>Lost &amp; Found</h2><p>Keep one detail private to prove ownership. Leave out ID cards, names, precise addresses and phone numbers. Only meet in a safe public place.</p>
 <button type="button" class="refresh134">Refresh listings</button><p role="status" class="sync134"></p><label>Search approved reports<input type="search" placeholder="Item, category, campus or date"></label><div class="matches"></div>
 <details><summary>Report a lost or found item</summary><form>
 <p>Use a general description. Drafts stay in this tab while switching community sections. Refreshing the page clears drafts.</p><label>Report type<select name="kind"><option value="lost">Lost</option><option value="found">Found</option></select></label>
 <label>Item<input required name="title" maxlength="100"></label>
 <label>Category<select name="category"><option>Electronics</option><option>Books</option><option>Keys</option><option>Bags</option><option>Other</option></select></label>
 <label>Campus and approximate location<input required name="place" maxlength="100"></label>
 <label>Date<input type="date" required name="date" max="${new Date(Date.now()+18000000).toISOString().slice(0,10)}"></label>
 <label>Public description<textarea name="body" maxlength="650" required></textarea></label>
 <label>Quarantined photo for moderator only · up to 2 MB<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"></label>
 ${contact133+consent133}<button>Submit report for review</button><output role="status"></output></form></details>`
 if(!host.isConnected)return
 const report=host.querySelector('form')
 restore(report,reportDraft)
 bindReport(report)
 const search=host.querySelector('input'),list=host.querySelector('.matches')
 const filter=()=>{
 let count=0
 for(const card of list.querySelectorAll('article')){
 card.hidden=!card.textContent.toLowerCase().includes(search.value.trim().toLowerCase())
 if(!card.hidden)count++
 }
 list.querySelector('.empty134').hidden=!!count
 }
 function render(){
 list.innerHTML=rows.map(i=>`<article><small>${e(i.kind.toUpperCase())} · ${e(i.category)} · ${e(i.date)}</small><h3>${e(i.title)}</h3><p>${e(i.place)} · ${e(i.body)}</p><details><summary>${i.kind==='found'?'Claim this item':'Report a possible match'}</summary><form>
 <input type="hidden" name="kind" value="claim"><input type="hidden" name="parent" value="${e(i.id)}"><input type="hidden" name="title" value="Private match">
 <label>Private identifying detail for the moderator<textarea required maxlength="650" name="body"></textarea></label>${contact133+consent133}<button>Send privately</button><output role="status"></output></form></details></article>`).join('')+'<p class="empty134">No matching approved listings.</p>'
 list.querySelectorAll('form').forEach(f=>{restore(f,claimDrafts.get(f.elements.parent.value));bindReport(f)})
 filter()
 }
 search.oninput=filter;render()
 const msg=host.querySelector('.sync134')
 let busy=false
 async function refresh(){
 if(busy||!host.isConnected||document.hidden||list.querySelector('button:disabled'))return
 busy=true
 try{
 const next=(await api()).rows.filter(i=>i.kind!=='review')
 if(!host.isConnected)return
 if(JSON.stringify(next)!==JSON.stringify(rows)){
 saveReports(host);rows=next;render()
 }
 msg.textContent='Updated '+new Date().toLocaleTimeString()
 }catch{msg.textContent='Could not refresh. The listings below may be outdated.'}
 finally{busy=false}
 }
 const timer=setInterval(refresh,20000)
 host.querySelector('.refresh134').onclick=refresh
 window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh)
 stopRefresh=()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}

}
function admin133(host){
 host.innerHTML='<h2>Private moderation</h2><form><label>Owner token<input type="password" required autocomplete="off"></label><button>Open queue</button></form><button hidden class="reload134">Refresh queue</button> <button hidden class="out134">Sign out</button><p role="status"></p><div></div>'
 let token=''
 const queue=host.querySelector('div'),msg=host.querySelector('p')
 const fail=()=>{msg.textContent='Check access, remove identifying details and refresh the queue.'}
 async function load(){
 queue.replaceChildren()
 const {rows}=await api({action:'list'},token)
 host.querySelector('.reload134').hidden=host.querySelector('.out134').hidden=false
 msg.textContent=rows.length+' entries. Edits return published posts to review. Remove identifying details before approval. Files remain quarantined until scanned or discarded. Never open an unscanned file. Verify claims privately before resolving both records.'
 for(const r of rows.reverse()){
 const a=document.createElement('article')
 a.innerHTML=`<h3>${e(r.kind)} · ${e(r.state)}</h3><p>${e(r.id)} · ${e(new Date(r.created).toLocaleDateString())}</p><p>${e(r.contact)} ${r.parent?'Listing '+e(r.parent):''}</p>${['title','body','place','date','category','nickname','advice'].filter(k=>k in r).map(k=>'<label>'+k+'<textarea name="'+k+'">'+e(r[k])+'</textarea></label>').join('')}`
 if(r.hasFile){
 const status=document.createElement('p');status.textContent=r.attachmentScan?.status==='owner-attested-clean'?'Attachment: owner recorded clean scan ('+r.attachmentScan.scanner+'). Never public.':'Attachment: quarantined. Scan or discard before approving.';a.append(status)
 }
 for(const action of ['edit',...(r.kind==='claim'?[]:['approve']),'reject','resolve','delete',...(r.hasFile?['file','scan-clean','discard-file']:[])]){
 const b=document.createElement('button');b.textContent=({'file':'Download quarantined file for scanning','scan-clean':'Record clean antivirus scan','discard-file':'Discard attachment'})[action]||action
 if(action==='approve'&&r.hasFile&&r.attachmentScan?.status!=='owner-attested-clean'){b.disabled=true;b.title='Scan or discard the attachment first'}
 b.onclick=async()=>{
 if(['delete','approve'].includes(action)&&!confirm(action==='approve'?'Publish these reviewed fields publicly?':'Permanently delete this entry and attachment?'))return
 let scan={}
 if(action==='file'&&!confirm('Untrusted attachment. Save it without opening to a private folder, then scan it with an updated antivirus. Continue only if your scanner is ready.'))return
 if(action==='discard-file'&&!confirm('Permanently remove this attachment? The text will remain for moderation.'))return
 if(action==='scan-clean'){
  const scanner=prompt('Enter the antivirus used: Microsoft Defender, ClamAV, or Other updated antivirus');if(!['Microsoft Defender','ClamAV','Other updated antivirus'].includes(scanner))return
  if(!confirm('I scanned this exact downloaded file with current antivirus definitions and received a clean result. I understand this is my attestation, not an automated scan.'))return
  scan={scanner,confirmed:true}
 }
 try{
 const result=await api({action,id:r.id,rev:r.rev,...scan,...Object.fromEntries([...a.querySelectorAll('textarea')].map(t=>[t.name,t.value]))},token)
 if(action==='file'){
 const link=document.createElement('a')
 link.href='data:application/octet-stream;base64,'+result.attachment.data;link.download='private-'+r.id+'.bin';link.click()
 }else await load()
 }catch{fail()}
 }
 a.append(b)
 }
 queue.append(a)
 }
 }
 host.querySelector('.reload134').onclick=()=>load().catch(fail)
 host.querySelector('.out134').onclick=()=>{token='';admin133(host)}
 host.querySelector('form').onsubmit=ev=>{ev.preventDefault();token=host.querySelector('input').value;host.querySelector('input').value='';load().catch(fail)}
}

function board(){
 capture();
 let k=location.hash.slice(1);if(!Object.hasOwn(types,k)&&k!=='rules'&&k!=='moderate')k='';
 const section=({program:'question',merit:'question',fee:'question',resource:'question',benefit:'question',alumni:'question',opportunity:'question'})[k]||k;
 const tabs={notice:'Updates',event:'Events',group:'Groups',question:'Help & resources'};
 const channel='https://www.whatsapp.com/channel/0029VbDtERz4IBhCY9yrRJ1m';
 root.innerHTML=`<h1>Student community</h1>
 <div class="major132"><a href="#lost" ${k==='lost'?'aria-current="page"':''}><strong>Lost &amp; Found ↗</strong><span>Report an item or check for a match</span></a>
 <a href="#experience" ${k==='experience'?'aria-current="page"':''}><strong>Student Experiences ↗</strong><span>Read reviews or share yours</span></a></div>
 <div class="pills8">${Object.entries(tabs).map(([id,label])=>`<a href="#${id}" ${section===id?'aria-current="page"':''}>${label}</a>`).join('')}</div>
 ${['lost','moderate'].includes(k)?'<section class="focus132 desk133"></section>':''}
 ${k==='group'?`<section class="focus132"><h2>PU Waly WhatsApp Channel</h2><p>Follow our independent student community for free guidance and updates.</p><a href="${channel}" target="_blank" rel="noopener noreferrer">Open WhatsApp channel ↗</a></section>`:''}
 ${!k?`<p>Choose a topic above or <a href="opportunities.html">browse opportunities</a>.</p>`:''}
 <details ${['rules','report'].includes(k)?'open':''}><summary>Privacy, corrections & safety</summary><p>Use this free independent guide at your discretion. PU decides admissions. We do not process applications or payments. Only submit content you can share. Moderators may edit, decline or remove posts. Request removal or a correction via our contact links. Never include credentials or private documents.</p><p>Check the publication date and original notice with the relevant department. Never send private documents, IDs, passwords or money. For serious complaints use <a href="${DATA9.refs.sources.complaints}">PU’s Directorate of Students Affairs ↗</a> directly.</p><p>Both positive and negative accounts are welcome under the same rules. We exclude attacks, private identifying details, harassment, unsupported personal accusations and paid offers. Views belong to contributors. Nothing here verifies enrolment or implies endorsement.</p><a href="index.html#community">Check a correction ↗</a></details>
 ${k==='experience'?`<section class="review-composer13" aria-labelledby="review-title13"><h2 id="review-title13">Share your experience</h2><p>Help the next student with honest, constructive feedback. Share what helped, what was difficult, and your advice. All submissions require moderation and may appear anonymously or under a nickname. Attachments are quarantined, checked privately, and never published.</p><p class="availability">Preview only · submissions are closed. Drafts last only while this page stays open.</p>
 <form id="xp9" autocomplete="off"><label for="review-program13">Programme or department (optional)<input maxlength="100" id="review-program13" name="program" type="text" placeholder="e.g. BS Computer Science"></label>
 <label>Nickname (optional)<input maxlength="40" name="nickname"></label><label>Advice for the next student (optional)<input maxlength="250" name="advice"></label><label for="review-body13">Your review<textarea id="review-body13" name="review" maxlength="650" required placeholder="Write about your experience…"></textarea></label>
 <div class="review-meta13"><span>Do not include names, roll numbers, IDs, credentials or private allegations.</span><span id="review-count13">0 / 650</span></div>
 <div class="attach-row13"><input type="file" id="review-file13" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" aria-describedby="review-file-limit13"><label class="attach-label13" for="review-file13"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 12l6-6a4 4 0 0 1 6 6l-8 8a6 6 0 0 1-8-8l8-8M8 12a2 2 0 0 0 3 3l6-6"/></svg>Attach file</label><span id="review-file-limit13" class="attachment-name13">Optional · quarantined · max 2 MB · JPG, PNG, WebP or PDF</span><span id="review-filename13" class="attachment-name13" aria-live="polite"></span><button type="button" id="review-remove13" class="remove-attachment13" hidden>Remove</button></div>
 <label class="review-consent13"><input type="checkbox" id="review-consent13" required> I consent to private editorial review. I have removed identifying information, including from any attachment.</label>
 <button type="submit" class="review-submit13" disabled>Submissions not yet open</button><small id="review-mode13">Preview only. Nothing is uploaded or published. Do not attach personal documents.</small><p role="status" aria-live="polite"></p></form></section>`:''}
 <div class="fields8"><label>Search topic or department<input type="search" id="query8"></label><label>Event or deadline through<input type="date" id="by8"></label></div><div id="feed8" class="cards8"></div>`;
 const visible=['notice','event','experience','question'].includes(section);
 $('.fields8').hidden=$('#feed8').hidden=!visible;
 $('#by8').parentElement.hidden=!['notice','event'].includes(section);
 if(k==='lost')items133($('.desk133'))
 if(k==='moderate')admin133($('.desk133'))
 const f=$('#xp9');
 if(f){
 const file=f.querySelector('#review-file13'), name=f.querySelector('#review-filename13'), remove=f.querySelector('#review-remove13'), body=f.querySelector('#review-body13'), count=f.querySelector('#review-count13'), msg=f.querySelector('[role=status]'), consent=f.querySelector('#review-consent13'), submit=f.querySelector('[type=submit]'), mode=f.querySelector('#review-mode13');
 const LIMIT=2000000, allowed=new Set(['image/jpeg','image/png','image/webp','application/pdf']);
 let local=false, sending=false,remote=false;
 const availability=$('.availability')
 const published=document.createElement('div');published.className='desk133';f.parentElement.after(published)
 api().then(data=>{
 if(!data.open||!f.isConnected)return
 remote=local=true;submit.textContent='Submit for moderation';mode.textContent=availability.textContent='Private moderation is open. Only reviewed text can appear publicly.';refresh()
 const search=$('#query8')
 const display=()=>{published.innerHTML=data.rows.filter(i=>i.kind==='review'&&Object.values(i).join(' ').toLowerCase().includes(search.value.toLowerCase())).map(i=>'<article><small>Moderated · student status not verified</small><h3>'+e(i.nickname||'Anonymous')+' · '+e(i.title)+'</h3><p>'+e(i.body)+'</p><p>'+e(i.advice)+'</p></article>').join('');$('#feed8').hidden=!!published.innerHTML&&!!$('#feed8').querySelector(':scope > p:only-child')}
 search.addEventListener('input',()=>queueMicrotask(display));display()
 }).catch(()=>{})
 
 const clearFile=()=>{file.value='';name.textContent='';remove.hidden=true;file.setCustomValidity('')};
 const refresh=()=>{count.textContent=body.value.length+' / 650';submit.disabled=!local||sending};
 body.addEventListener('input',refresh);
 file.addEventListener('change',()=>{const item=file.files[0];msg.textContent='';if(!item){clearFile();return}if(item.size>LIMIT||!allowed.has(item.type)||!item.size){clearFile();msg.textContent='Choose a JPG, PNG, WebP or PDF file no larger than 2 MB.';return}name.textContent=item.name+' · '+Math.ceil(item.size/1024)+' KB';remove.hidden=false});
 remove.onclick=()=>{clearFile();msg.textContent='Attachment removed.';file.focus()};
 if(draft){for(const [key,value] of draft.values)f.elements[key].value=value
 if(draft.file){const transfer=new DataTransfer();transfer.items.add(draft.file);file.files=transfer.files;file.dispatchEvent(new Event('change'))}refresh()}
 const encode=item=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(item)});
 f.onsubmit=async ev=>{ev.preventDefault();if(!local||sending||!consent.checked||!f.reportValidity())return;const item=file.files[0];if(item&&(!allowed.has(item.type)||item.size>LIMIT||!item.size)){msg.textContent='Attachment exceeds 2 MB or is unsupported.';return}sending=true;refresh();try{const data={program:f.elements.program.value.trim()||'Not specified',review:body.value.trim(),consent:true};if(item)data.attachment={type:item.type,data:await encode(item)};if(remote){await api({action:'submit',kind:'review',title:data.program,body:data.review,nickname:f.elements.nickname.value,advice:f.elements.advice.value,consent:true,attachment:data.attachment});f.reset();draft=null;clearFile();msg.textContent='Received privately for moderation.';return}const res=await fetch('/private-experience',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!res.ok)throw Error();f.reset();clearFile();msg.textContent='Saved privately on this computer for review. Nothing was published or emailed.'}catch{msg.textContent='Not saved. Check the review, attachment size/type and identifying information, or try a different review.'}finally{sending=false;refresh()}};
 if(location.hostname==='127.0.0.1')fetch('/local-only',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{if(t==='local-v9'){availability.textContent='Local private test only. Use fictional data.';local=true;submit.textContent='Save privately for review';mode.textContent='Private editor preview. Attachments are stored locally, never served or published.';refresh()}}).catch(()=>{});
 }

 const filter=()=>{
 const v=$('#query8').value.toLowerCase(),by=$('#by8').value;
 const all=[...DATA9.posts.filter(r=>V9.live(r)&&r.kind!=='official').map(r=>({...r,end:r.at?.slice(0,10)})),...Guide8.dates(PU_APP.state).map(r=>({kind:'notice',title:PU_APP.ur?r.ur:r.en,body:r.session+' · '+r.campus+(r.published?' · published '+r.published:' · publication date unconfirmed')+' · '+V9.status(r),end:r.date,checked:r.checked,source:r.url})),...seed];
 const items=all.filter(r=>(section==='question'?['question','program','fee','merit','resource','benefit','alumni','opportunity'].includes(r.kind):k===r.kind)&&Object.values(r).join(' ').toLowerCase().includes(v)&&(!by||r.end&&r.end<=by));
 if(!visible)return;$('#feed8').innerHTML=items.map(card).join('')||'<p>No reviewed listings for this selection.</p>'
 };$('#query8').oninput=$('#by8').oninput=filter;filter();window.scrollTo(0,0)
}
addEventListener('hashchange',board);board()
})();
