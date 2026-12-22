const menu=document.querySelector('.menu-btn');
const nav=document.querySelector('nav');
if(menu && nav){
  nav.id=nav.id || 'siteNav';
  menu.setAttribute('aria-controls',nav.id);
  menu.setAttribute('aria-expanded','false');
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && nav.classList.contains("open")){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});
}
setMetaPU('name','theme-color','#071d49');

const footerLinks=[['index.html','Home'],['programs.html','Programs'],['resources.html','Resources'],['opportunities.html','Opportunities'],['contacts.html','Contacts'],['calculator.html','Calculator']];
document.querySelectorAll('.footer-grid').forEach(footer=>{
  const heading=[...footer.querySelectorAll('h4')].find(item=>item.textContent.trim()==='Quick links');
  if(!heading) return;
  const column=heading.parentElement;
  footerLinks.forEach(([href,label])=>{if(![...column.querySelectorAll('a')].some(link=>link.getAttribute('href')===href)){const link=document.createElement('a');link.href=href;link.textContent=label;column.appendChild(link);}});
});

const accessibleFields={programSearch:'Search programs',resourceSearch:'Search resources',contactSearch:'Search contacts',opportunitySearch:'Search opportunities'};
Object.entries(accessibleFields).forEach(([id,label])=>{const field=document.getElementById(id);if(field&&!field.getAttribute('aria-label'))field.setAttribute('aria-label',label);});

function setMetaPU(attribute,value,content){
  let meta=document.querySelector(`meta[${attribute}="${value}"]`);
  if(!meta){meta=document.createElement('meta');meta.setAttribute(attribute,value);document.head.appendChild(meta);}
  meta.setAttribute('content',content);
}

function setProgramMeta(program){
  const title=`${program.name} — Punjab University Program | PU Waly`;
  const description=`Explore ${program.name} at Punjab University, including ${program.faculty}, ${program.department}, ${program.modes.join(' / ')} study mode and the official program link.`;
  document.title=title;
  setMetaPU('name','description',description);
  setMetaPU('property','og:title',title);
  setMetaPU('property','og:description',description);
  setMetaPU('property','og:type','website');
  setMetaPU('property','og:site_name','PU Waly');
}

async function copyPUText(value){
  if(navigator.clipboard && window.isSecureContext){
    await navigator.clipboard.writeText(value);
    return true;
  }
  const helper=document.createElement('textarea');
  helper.value=value;helper.setAttribute('readonly','');helper.style.position='fixed';helper.style.opacity='0';
  document.body.appendChild(helper);helper.select();
  const copied=document.execCommand('copy');
  helper.remove();
  return copied;
}

const copyObserverTarget=document.getElementById('programDetail');
if(copyObserverTarget){
  const addCopyLink=()=>{
    const actions=copyObserverTarget.querySelector('.detail-actions');
    if(!actions || document.getElementById('copyProgramLink')) return;
    const copyButton=document.createElement('button');
    copyButton.type='button';copyButton.className='btn secondary';copyButton.id='copyProgramLink';copyButton.textContent='Copy Link';
    const feedback=document.createElement('span');feedback.className='copy-feedback';feedback.id='copyProgramFeedback';feedback.setAttribute('aria-live','polite');
    actions.append(copyButton,feedback);
    copyButton.addEventListener('click',async()=>{try{feedback.textContent=await copyPUText(window.location.href)?'Link copied':'Copy unavailable';}catch(error){feedback.textContent='Copy unavailable';}});
  };
  new MutationObserver(addCopyLink).observe(copyObserverTarget,{childList:true,subtree:true});
}

const resourceSearch=document.getElementById('resourceSearch');
const resourceFilters=[...document.querySelectorAll('[data-resource-filter]')];
let resourceCards=[...document.querySelectorAll('#resourceGrid .resource-card[data-category]')];
let currentResourceFilter='all';

function documentCategorySlug(documentItem){
  if(documentItem.category==='Entry Test') return documentItem.resourceType==='Past Papers Folder' ? 'past-papers' : 'entry-test-preparation';
  if(documentItem.category==='Test Preparation') return 'test-preparation';
  if(documentItem.category==='Postgraduate Preparation') return 'postgraduate-preparation';
  if(documentItem.category==='Historical Admission Reference') return 'historical-admission-reference';
  if(documentItem.category==='Admission Documents' || documentItem.category==='Admission / Student Forms') return 'admission-forms';
  return 'opportunities';
}

function documentActionLabel(documentItem){
  const labels={
    'Past Papers Folder':'Open Past Papers Folder ↗',
    'Guidelines Folder':'Open Guidelines Folder ↗',
    'PU Waly Guide':'Open PU Waly Entry Test Guide ↗',
    'Sample Tests Folder':'Open Entry Test Samples ↗',
    'Preparation Material Folder':'Open Preparation Material ↗',
    'Historical Merit Record':'View 2025 Merit Record ↗',
    'Fee Schedule':'View 2023–24 Fee Schedule ↗',
    'Form / Document':'Open Affidavit ↗',
    'Application Form':'Open Fee Concession Performa ↗'
  };
  return labels[documentItem.resourceType] || 'Open Preparation Notes ↗';
}

function documentCard(documentItem){
  const badge=documentItem.historical ? `HISTORICAL • ${escPU(documentItem.year)}` : documentItem.resourceType==='PU Waly Guide' ? 'PU WALY GUIDE' : documentItem.resourceType.toUpperCase();
  const note=documentItem.note ? `<p class="resource-warning">${escPU(documentItem.note)}</p>` : '';
  const meta=[documentItem.audience,documentItem.testCategory,documentItem.year,documentItem.sourceLabel].filter(Boolean).map(item=>`<span>${escPU(item)}</span>`).join('');
  return `<article class="resource-card document-card" data-category="${escPU(documentCategorySlug(documentItem))}" data-search="${escPU([documentItem.title,documentItem.category,documentItem.audience,documentItem.testCategory,documentItem.resourceType,documentItem.year,documentItem.sourceLabel,documentItem.note].filter(Boolean).join(' '))}"><span class="tag ${documentItem.historical?'tag-gold-muted':''}">${escPU(badge)}</span><h3>${escPU(documentItem.title)}</h3><p>${escPU(documentItem.resourceType)}${documentItem.sourceLabel ? ` · ${escPU(documentItem.sourceLabel)}` : ''}</p><div class="resource-meta">${meta}</div>${note}<a class="btn secondary" href="${escPU(documentItem.url)}" target="_blank" rel="noopener">${documentActionLabel(documentItem)}</a></article>`;
}

function renderDocumentCollection(containerId,items){
  const container=document.getElementById(containerId);
  if(container) container.innerHTML=items.map(documentCard).join('');
}

if(typeof PU_WALY_DOCUMENTS !== 'undefined'){
  renderDocumentCollection('entryUndergraduateDocuments',PU_WALY_DOCUMENTS.filter(item=>item.category==='Entry Test'&&item.audience==='Undergraduate'&&item.testCategory));
  renderDocumentCollection('entryGeneralDocuments',PU_WALY_DOCUMENTS.filter(item=>['Past Papers Folder','Guidelines Folder','PU Waly Guide'].includes(item.resourceType)));
  renderDocumentCollection('entryOtherDocuments',PU_WALY_DOCUMENTS.filter(item=>item.category==='Test Preparation'));
  renderDocumentCollection('entryPostgraduateDocuments',PU_WALY_DOCUMENTS.filter(item=>item.category==='Postgraduate Preparation'));
  renderDocumentCollection('admissionDocumentForms',PU_WALY_DOCUMENTS.filter(item=>['Admission Documents','Admission / Student Forms'].includes(item.category)));
  renderDocumentCollection('admissionHistoricalDocuments',PU_WALY_DOCUMENTS.filter(item=>item.historical));
  renderDocumentCollection('resourceDocuments',PU_WALY_DOCUMENTS);
  resourceCards=[...document.querySelectorAll('#resourceGrid .resource-card[data-category]'),...document.querySelectorAll('#resourceDocuments .document-card[data-category]')];
}

let resourceLimit=12;
const resourceMore=document.createElement('button');resourceMore.className='btn secondary more-programs';
const resourceRoot=document.getElementById('resourceDocuments')||document.getElementById('resourceGrid');
if(resourceRoot)resourceRoot.after(resourceMore);
resourceMore.onclick=()=>{resourceLimit+=12;applyResourceFilters(true)};
function applyResourceFilters(append){
  if(append!==true)resourceLimit=12;
  const q=(resourceSearch?.value||'').toLowerCase().trim();
  let visible=0;
  resourceCards.forEach(card=>{
    const matchesCategory=currentResourceFilter==='all'||card.dataset.category===currentResourceFilter;
    const matchesText=!q||((card.dataset.search||'')+' '+card.textContent).toLowerCase().includes(q);
    const show=matchesCategory&&matchesText;
    if(show) visible++;
    card.style.display=show&&visible<=resourceLimit?'block':'none';
  });
  const count=document.getElementById('resourceCount');
  resourceMore.hidden=visible<=resourceLimit;resourceMore.textContent='Show '+Math.min(12,Math.max(0,visible-resourceLimit))+' more resources';
  if(count) count.textContent=`Showing ${Math.min(visible,resourceLimit)} of ${visible} matches`;
  const noResults=document.getElementById('noResults');
  if(noResults) noResults.hidden=visible!==0;
}

resourceFilters.forEach(button=>{
  button.addEventListener('click',()=>{
    resourceFilters.forEach(item=>item.classList.remove('active'));
    button.classList.add('active');
    currentResourceFilter=button.dataset.filter || 'all';
    applyResourceFilters();
  });
});
if(resourceSearch) resourceSearch.addEventListener('input',applyResourceFilters);
applyResourceFilters();

const calcBtn=document.getElementById('calcBtn');
if(calcBtn){V9.merit();}

function escPU(value){
  return String(value ?? '').replace(/[&<>"']/g,match=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
  }[match]));
}

function normalizePU(value){
  return String(value || '').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
}

function contactPhones(contact){
  const phones=contact?.phones || (contact?.phone && contact.phone !== 'Not listed' ? [contact.phone] : []);
  return phones.flatMap(phone=>String(phone).split(/\s*\/\s*/).map(item=>item.trim()).filter(Boolean));
}

function contactEmails(contact){return contact?.emails || [];}

function formatVerifiedDate(value){
  if(!value) return '';
  const date=new Date(/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T12:00:00':value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
}

function findPUContact(program){
  if(typeof PU_WALY_CONTACTS === 'undefined') return null;
  const contact=PU_WALY_CONTACTS.find(c=>c.sourceUrl===program.departmentUrl);
  return contact?{contact,type:contact.contactType}:null;
}

function contactMarkup(match){
  if(!match) return '<div class="contact-box"><h3>Contact Department</h3><p>No verified contact is currently listed. Check the official PU website for the latest department details.</p><a href="contacts.html">Open contact directory</a></div>';
  const contact=match.contact;
  const phones=contactPhones(contact);
  const emails=contactEmails(contact);
  return `<div class="contact-box"><div class="contact-box-heading"><div><span class="eyebrow">CONTACT DEPARTMENT</span><h3>${escPU(contact.department)}</h3></div><span class="contact-type">${escPU(match.type)}</span></div><p class="contact-faculty">${escPU(contact.faculty)}</p><div class="contact-lines">${phones.length ? `<div><b>Phone</b>${phones.map(phone=>`<a href="tel:${escPU(phone.replace(/[^+\d]/g,''))}">${escPU(phone)}</a>`).join('')}</div>` : ''}${emails.length ? `<div><b>Email</b>${emails.map(email=>`<a class="break-email" href="mailto:${escPU(email)}">${escPU(email)}</a>`).join('')}</div>` : ''}</div><p class="contact-source">${escPU(contact.sourceLabel || contact.sourceType || 'Official PU source')} · <a href="${escPU(contact.sourceUrl || contact.officialSource || 'https://www.pu.edu.pk/') }" target="_blank" rel="noopener">Official source</a>${contact.verifiedDate || contact.lastVerified ? ` · Last verified by PU Waly: ${escPU(formatVerifiedDate(contact.verifiedDate || contact.lastVerified))}` : ''}</p><a class="btn secondary" href="contacts.html">View all contacts</a></div>`;
}

const contactDirectory=document.getElementById('contactDirectory');
const contactFacultyFilter=document.getElementById('contactFacultyFilter');
const contactSearch=document.getElementById('contactSearch');
const clearContactFilters=document.getElementById('clearContactFilters');

if(contactDirectory && typeof PU_WALY_CONTACTS !== 'undefined'){
  const faculties=['all', ...new Set(PU_WALY_CONTACTS.map(item=>item.faculty).filter(Boolean))];
  if(contactFacultyFilter){
    contactFacultyFilter.innerHTML = faculties.map(faculty => `<option value="${escPU(faculty === 'all' ? 'all' : faculty)}">${escPU(faculty === 'all' ? 'All faculties' : faculty)}</option>`).join('');
  }

  let contactLimit=12;
  const contactMore=document.createElement('button');contactMore.className='btn secondary more-programs';contactDirectory.after(contactMore);
  contactMore.onclick=()=>{const start=contactLimit;contactLimit+=12;renderContacts(true);contactDirectory.children[start]?.querySelector('a')?.focus()};
  function renderContacts(append){
    if(append!==true)contactLimit=12;
    const q=(contactSearch?.value || '').toLowerCase().trim();
    const selectedFaculty=(contactFacultyFilter?.value || 'all');
    const list = PU_WALY_CONTACTS.filter(contact => {
      const facultyMatch = selectedFaculty === 'all' || contact.faculty === selectedFaculty;
      const haystack = [contact.faculty, contact.department, contact.contactType, (contact.aliases || []).join(' '), contact.phone, (contact.phones || []).join(' '), (contact.emails || []).join(' ')].join(' ').toLowerCase();
      const textMatch = !q || haystack.includes(q);
      return facultyMatch && textMatch;
    });

    contactMore.hidden=list.length<=contactLimit;contactMore.textContent='Show '+Math.min(12,Math.max(0,list.length-contactLimit))+' more contacts';
    contactDirectory.innerHTML = list.slice(0,contactLimit).map(contact => `
      <article class="resource-card">
        <span class="tag">${escPU(contact.contactType || contact.department)}</span>
        <h3>${escPU(contact.department)}</h3>
        <p>${escPU(contact.faculty)}</p>
        <div class="program-meta">
          <span><b>Phone:</b> ${contactPhones(contact).map(escPU).join(', ') || 'Not listed'}</span>
          <span><b>Email:</b> <span class="break-email">${contactEmails(contact).map(escPU).join(', ') || 'Not listed'}</span></span>
          <span><b>Source:</b> ${escPU(contact.sourceLabel || contact.sourceType || 'Official PU source')}</span>
          ${contact.verifiedDate || contact.lastVerified ? `<span><b>Verified:</b> ${escPU(formatVerifiedDate(contact.verifiedDate || contact.lastVerified))}</span>` : ''}
        </div>
        <div class="detail-actions">
          ${contactPhones(contact).map(phone => `<a href="tel:${escPU(phone.replace(/[^+\d]/g, ''))}">Call</a>`).join('')}
          ${contactEmails(contact).map(email => `<a href="mailto:${escPU(email)}">Email</a>`).join('')}
          <a href="${escPU(contact.sourceUrl || 'https://www.pu.edu.pk/') }" target="_blank" rel="noopener">Official source</a>
        </div>
      </article>
    `).join('');

    const count=document.getElementById('contactCount');
    if(count) count.textContent=`Showing ${Math.min(contactLimit,list.length)} of ${list.length} matches · ${PU_WALY_CONTACTS.length} contacts`;
    const noResults=document.getElementById('contactNoResults');
    if(noResults) noResults.hidden=list.length !== 0;
  }

  if(contactSearch) contactSearch.addEventListener('input', renderContacts);
  if(contactFacultyFilter) contactFacultyFilter.addEventListener('change', renderContacts);
  if(clearContactFilters) clearContactFilters.addEventListener('click',()=>{
    if(contactSearch) contactSearch.value='';
    if(contactFacultyFilter) contactFacultyFilter.value='all';
    renderContacts();
  });
  renderContacts();
}

const pg=document.getElementById('programGrid');
const pf=document.getElementById('programFilters');
const programSearch=document.getElementById('programSearch');
const clearProgramFilters=document.getElementById('clearProgramFilters');
const programFacultyFilter=document.getElementById('programFacultyFilter');
const programDegreeFilter=document.getElementById('programDegreeFilter');
const programModeFilter=document.getElementById('programModeFilter');
const programSort=document.getElementById('programSort');

if(pg && pf && typeof PU_WALY_PROGRAMS !== 'undefined'){
  let activeCategory='All';
  const categories=['All',...new Set(PU_WALY_PROGRAMS.map(program=>program.category))];
  const faculties=['all',...new Set(PU_WALY_PROGRAMS.map(program=>program.faculty).filter(Boolean))];
  const degreeLevels=['all',...new Set(PU_WALY_PROGRAMS.map(program=>program.degreeLevel || 'Undergraduate').filter(Boolean))];
  const modes=['all',...new Set(PU_WALY_PROGRAMS.flatMap(program=>program.modes || []).filter(Boolean))];
  pf.innerHTML=categories.map(category=>`<button type="button" class="filter ${category === 'All' ? 'active' : ''}" data-program-category="${escPU(category)}">${escPU(category)}</button>`).join('');
  if(programFacultyFilter) programFacultyFilter.innerHTML=faculties.map(value=>`<option value="${escPU(value)}">${escPU(value==='all'?'All faculties':value)}</option>`).join('');
  if(programDegreeFilter) programDegreeFilter.innerHTML=degreeLevels.map(value=>`<option value="${escPU(value)}">${escPU(value==='all'?'All levels':value)}</option>`).join('');
  if(programModeFilter) programModeFilter.innerHTML=modes.map(value=>`<option value="${escPU(value)}">${escPU(value==='all'?'All modes':value)}</option>`).join('');

  const campus=document.getElementById('campus');
  for(const name of new Set(PU_WALY_PROGRAMS.flatMap(p=>p.campuses))){
    const suffix=name.startsWith('Quaid')?' · New, Lahore':name.startsWith('Allama')?' · Old, Lahore':'';
    campus.add(new Option(name+suffix,name));
  }
  let limit=12;
  const more=document.createElement('button');
  more.className='btn secondary more-programs';
  pg.after(more);
  more.addEventListener('click',()=>{const start=limit;limit+=12;renderPrograms(true);pg.children[start]?.querySelector('a')?.focus({preventScroll:true});});
  campus.addEventListener('change',renderPrograms);
  function renderPrograms(append){
    if(append!==true)limit=12;
    const q=(programSearch?.value || '').toLowerCase().trim();
    const faculty=programFacultyFilter?.value || 'all';
    const degree=programDegreeFilter?.value || 'all';
    const mode=programModeFilter?.value || 'all';
    const sort=programSort?.value || 'default';
    const list=(q?V9.rank(PU_WALY_PROGRAMS,q,Guide8.words(q)):PU_WALY_PROGRAMS).filter(program=>{
      const categoryMatch = activeCategory === 'All' || program.category === activeCategory;
      const facultyMatch = faculty === 'all' || program.faculty === faculty;
      const degreeMatch = degree === 'all' || (program.degreeLevel || 'Undergraduate') === degree;
      const modeMatch = mode === 'all' || (program.modes || []).includes(mode);
      const searchText=[program.aliases,program.name,program.department,program.faculty,program.campus,program.degreeLevel || '', program.modes.join(' '), program.category].join(' ').toLowerCase();
      const searchMatch = (!campus.value || program.campuses.includes(campus.value)) && (!q||Guide8.words(q).length>0);
      return categoryMatch && facultyMatch && degreeMatch && modeMatch && searchMatch;
    });
    if(sort !== 'default') list.sort((first,second)=>String(first[sort] || '').localeCompare(String(second[sort] || '')) || first.name.localeCompare(second.name));

    more.hidden=list.length<=limit;more.textContent="Show "+Math.min(12,Math.max(0,list.length-limit))+" more programs";
    pg.innerHTML=list.slice(0,limit).map(program => `
      <article class="resource-card program-card">
        <span class="tag">${escPU(program.category.toUpperCase())}</span>
        <h3>${escPU(program.name)}</h3>
        <p>${escPU(program.department)} • ${escPU(program.campus)}</p>
        <div class="program-meta">
          <span><b>Faculty:</b> ${escPU(program.faculty)}</span>
          <span><b>Degree level:</b> ${escPU(program.degreeLevel || 'Undergraduate')}</span>
          <span><b>Mode:</b> ${escPU(program.modes.join(' / '))}</span>
        </div>
        <a class="card-link" href="${escPU(Guide8.contextURL(program,'programs/'+program.code+'.html','',q,new URLSearchParams({campus:Guide8.campusName(campus.value),shift:mode==='all'?'':mode==='Self-Supporting'?'Self-supporting':mode}))) }">View program details</a><div data-tools="${program.code}"></div>
      </article>
    `).join('');

    const noResults=document.getElementById('programNoResults');
    const count=document.getElementById('programCount');
    if(noResults) noResults.hidden=list.length !== 0;
    if(count) count.textContent=`Showing ${Math.min(limit,list.length)} of ${list.length} matches`;
  }

  pf.addEventListener('click',event=>{
    const button=event.target.closest('[data-program-category]');
    if(!button) return;
    pf.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));
    button.classList.add('active');
    activeCategory=button.dataset.programCategory;
    renderPrograms();
  });

  if(programSearch) programSearch.addEventListener('input',renderPrograms);
  [programFacultyFilter,programDegreeFilter,programModeFilter,programSort].forEach(control=>control?.addEventListener('change',renderPrograms));
  if(clearProgramFilters){
    clearProgramFilters.addEventListener('click',()=>{
      programSearch.value='';campus.value='';
      activeCategory='All';
      if(programFacultyFilter) programFacultyFilter.value='all';
      if(programDegreeFilter) programDegreeFilter.value='all';
      if(programModeFilter) programModeFilter.value='all';
      if(programSort) programSort.value='default';
      pf.querySelectorAll('.filter').forEach(item=>item.classList.toggle('active', item.dataset.programCategory === 'All'));
      renderPrograms();
    });
  }

  renderPrograms();
}

const programDetail=document.getElementById('programDetail');
if(programDetail && typeof PU_WALY_PROGRAMS !== 'undefined'){
  const id=(programDetail.dataset.code ? PU_WALY_PROGRAMS.find(p=>p.code===programDetail.dataset.code)?.id : programDetail.dataset.id) || new URLSearchParams(window.location.search).get('id');
  const program=PU_WALY_PROGRAMS.find(item=>item.id===id);

  if(!program){
    setMetaPU('name','robots','noindex');
    document.title='Program not found — PU Waly';
    setMetaPU('name','description','The requested Punjab University program is not available in the current PU Waly database.');
    programDetail.innerHTML='<section class="section"><div class="container error-page"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="programs.html">Programs</a><span aria-hidden="true">/</span><span>Not found</span></nav><h1>Program not found</h1><p>The requested program is not available in the current PU Waly database.</p><div class="actions"><a class="btn primary" href="programs.html">Back to Program Explorer</a><a class="btn secondary" href="index.html">Home</a><a class="btn secondary" href="contacts.html">Contact Directory</a></div></div></section>';
  }
}

function opportunityStatusClass(status){
  return String(status || 'Information').toLowerCase().replace(/[^a-z]+/g,'-');
}

function opportunityCard(opportunity){
  const source=opportunity.officialSource ? `<a href="${escPU(opportunity.officialSource)}" target="_blank" rel="noopener">Official source ↗</a>` : '';
  const deadline=opportunity.deadline ? `<span><b>Deadline:</b> ${escPU(opportunity.deadline)}</span>` : '';
  const verified=opportunity.lastVerified ? `<span><b>Last verified:</b> ${escPU(formatVerifiedDate(opportunity.lastVerified))}</span>` : '';
  return `<article class="resource-card opportunity-card"><div class="opportunity-card-top"><span class="tag">${escPU(opportunity.category)}</span><span class="opportunity-status status-${escPU(opportunityStatusClass(opportunity.status))}">${escPU(opportunity.status)}</span></div><h3>${escPU(opportunity.title)}</h3><p>${escPU(opportunity.summary)}</p><div class="program-meta">${deadline}${verified}${opportunity.sourceName ? `<span><b>Source:</b> ${escPU(opportunity.sourceName)}</span>` : ''}</div><div class="detail-actions">${source}<button type="button" data-fav="${escPU(opportunity.id)}" class="text-action">☆ Save</button><button type="button" class="text-action opportunity-share" data-opportunity-id="${escPU(opportunity.id)}">Share</button></div></article>`;
}

const opportunityGrid=document.getElementById('opportunityGrid');
const opportunitySearch=document.getElementById('opportunitySearch');
const opportunityCategory=document.getElementById('opportunityCategory');
const opportunityStatus=document.getElementById('opportunityStatus');
const clearOpportunityFilters=document.getElementById('clearOpportunityFilters');
if(opportunityGrid && typeof PU_WALY_OPPORTUNITIES !== 'undefined'){
  const categories=['all',...new Set(PU_WALY_OPPORTUNITIES.map(item=>item.category))];
  const archived=item=>item.status==='Expired'||item.status==='Historical'||(item.deadline&&/^\d{4}-\d\d-\d\d$/.test(item.deadline)&&item.deadline<new Date(Date.now()+18000000).toISOString().slice(0,10))
  const statuses=['all',...new Set(PU_WALY_OPPORTUNITIES.map(item=>item.status)),'Archive'];
  if(opportunityCategory) opportunityCategory.innerHTML=categories.map(value=>`<option value="${escPU(value)}">${escPU(value==='all'?'All categories':value)}</option>`).join('');
  if(opportunityStatus) opportunityStatus.innerHTML=statuses.map(value=>`<option value="${escPU(value)}">${escPU(value==='all'?'All statuses':value)}</option>`).join('');
  const requestedCategory=new URLSearchParams(window.location.search).get('category');
  if(requestedCategory && categories.includes(requestedCategory) && opportunityCategory) opportunityCategory.value=requestedCategory;
  function renderOpportunities(){
    const q=(opportunitySearch?.value || '').toLowerCase().trim();
    const category=opportunityCategory?.value || 'all';
    const status=opportunityStatus?.value || 'all';
    const list=PU_WALY_OPPORTUNITIES.filter(item=>{
      if(!!archived(item)!==(status==='Archive'))return false;const text=[item.title,item.category,item.summary,item.sourceName,item.status].join(' ').toLowerCase();
      return (category==='all'||item.category===category)&&(status==='all'||status==='Archive'||item.status===status)&&(!q||text.includes(q));
    });
    opportunityGrid.innerHTML=list.map(opportunityCard).join('');
    const count=document.getElementById('opportunityCount');
    if(count) count.textContent=`Showing ${list.length} of ${PU_WALY_OPPORTUNITIES.length} opportunities`;
    const noResults=document.getElementById('opportunityNoResults');
    if(noResults) noResults.hidden=list.length!==0;
  }
  opportunitySearch?.addEventListener('input',renderOpportunities);
  opportunityCategory?.addEventListener('change',renderOpportunities);
  opportunityStatus?.addEventListener('change',renderOpportunities);
  clearOpportunityFilters?.addEventListener('click',()=>{if(opportunitySearch) opportunitySearch.value='';if(opportunityCategory) opportunityCategory.value='all';if(opportunityStatus) opportunityStatus.value='all';renderOpportunities();});
  renderOpportunities();
}
if(typeof PU_WALY_OPPORTUNITIES!=='undefined'){
  document.addEventListener('click',async event=>{
    const button=event.target.closest('.opportunity-share');
    if(!button) return;
    const item=PU_WALY_OPPORTUNITIES.find(opportunity=>opportunity.id===button.dataset.opportunityId);
    if(!item) return;
    const shareUrl=`https://wa.me/?text=${encodeURIComponent(`${item.title} - PU Waly ${item.officialSource}`)}`;
    window.open(shareUrl,'_blank','noopener');
  });
}

const featuredOpportunities=document.getElementById('featuredOpportunities');
if(featuredOpportunities && typeof PU_WALY_OPPORTUNITIES !== 'undefined'){
  const featured=PU_WALY_OPPORTUNITIES.filter(item=>item.featured).slice(0,4);
  featuredOpportunities.innerHTML=featured.length ? featured.map(opportunityCard).join('') : '<p class="no-results">No featured opportunities are currently listed.</p>';
}

if(programDetail && typeof PU_WALY_PROGRAMS !== 'undefined'){
  const currentId=(programDetail.dataset.code ? PU_WALY_PROGRAMS.find(p=>p.code===programDetail.dataset.code)?.id : programDetail.dataset.id) || new URLSearchParams(window.location.search).get('id');
  const currentProgram=PU_WALY_PROGRAMS.find(item=>item.id===currentId);
  if(currentProgram){
    const departmentPrograms=PU_WALY_PROGRAMS.filter(item=>item.departmentUrl===currentProgram.departmentUrl&&item.id!==currentProgram.id).slice(0,6);
    const facultyPrograms=PU_WALY_PROGRAMS.filter(item=>item.faculty===currentProgram.faculty&&item.campus===currentProgram.campus&&item.id!==currentProgram.id&&!departmentPrograms.some(other=>other.id===item.id)).slice(0,6);
    const relatedCard=item=>`<article class="resource-card related-card"><h3>${escPU(item.name)}</h3><p>${escPU(item.department)}</p><div class="program-meta"><span><b>Degree level:</b> ${escPU(item.degreeLevel || 'Undergraduate')}</span><span><b>Mode:</b> ${escPU((item.modes || []).join(' / '))}</span></div><a class="card-link" href="programs/${item.code}.html">Open details</a></article>`;
    const whatsappUrl=`https://wa.me/?text=${encodeURIComponent(`${currentProgram.name} - PU Waly ${window.location.href}`)}`;
    const contact=findPUContact(currentProgram);
    const detailSections=`${departmentPrograms.length ? `<section class="section light"><div class="container"><span class="eyebrow">KEEP EXPLORING</span><h2>Other programs in this department</h2><div class="resource-grid related-grid">${departmentPrograms.map(relatedCard).join('')}</div></div></section>` : ''}${facultyPrograms.length ? `<section class="section"><div class="container"><span class="eyebrow">MORE FROM THIS FACULTY</span><h2>Other programs in this faculty</h2><div class="resource-grid related-grid">${facultyPrograms.map(relatedCard).join('')}</div></div></section>` : ''}`;
    setProgramMeta(currentProgram);
    programDetail.innerHTML=`<section class="detail-hero"><div class="container"><nav class="breadcrumbs breadcrumbs-light" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="programs.html">Programs</a><span aria-hidden="true">/</span><span>${escPU(currentProgram.faculty)}</span><span aria-hidden="true">/</span><span aria-current="page">${escPU(currentProgram.name)}</span></nav><span class="eyebrow">${escPU(currentProgram.category.toUpperCase())} · PU CATALOGUE</span><h1>${escPU(currentProgram.name)}</h1><p>${escPU(currentProgram.department)} · ${escPU(currentProgram.faculty)}</p><div class="detail-badges">${(currentProgram.modes || []).map(mode=>`<span>${escPU(mode)}</span>`).join('')}<span>${escPU(currentProgram.campus || 'Campus not listed')}</span></div></div></section><section class="section"><div class="container detail-grid"><div><div class="info-card"><h2>Program information</h2><div class="info-list"><div><b>Department</b><span>${escPU(currentProgram.department)}</span></div><div><b>Faculty</b><span>${escPU(currentProgram.faculty)}</span></div><div><b>Category</b><span>${escPU(currentProgram.category)}</span></div><div><b>Campus</b><span>${escPU(currentProgram.campus || 'Not listed')}</span></div><div><b>Mode(s)</b><span>${escPU((currentProgram.modes || []).join(', '))}</span></div><div><b>Degree Level</b><span>${escPU(currentProgram.degreeLevel || 'Undergraduate')}</span></div></div><div class="detail-actions"><a class="btn primary" href="${escPU(currentProgram.source)}" target="_blank" rel="noopener">PU program page ↗</a><a class="btn secondary" href="${whatsappUrl}" target="_blank" rel="noopener">Share on WhatsApp</a></div></div><div data-tools="${currentProgram.code}" data-detail></div>${contactMarkup(contact)}</div><div><div class="source-box"><h3>Admission guidance</h3><p>${escPU(currentProgram.guidance)}</p><a href="${escPU(currentProgram.rules)}" target="_blank" rel="noopener">${currentProgram.degreeLevel==="Undergraduate"?"2026–27 regulations":"PU notices"} ↗</a><p>Catalogue checked 21 Dec 2026 · ${escPU(currentProgram.catalogueCampus)} · PU group ${escPU(currentProgram.officialLevel)}</p><a href="https://pu.edu.pk/program">Full PU catalogue ↗</a></div></div></div></section>${detailSections}`;
  }
}
