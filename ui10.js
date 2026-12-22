(()=>{
 const main=document.querySelector('main'),skip=document.querySelector('.skip10');
 if(main&&skip){main.tabIndex=-1;skip.addEventListener('click',ev=>{ev.preventDefault();main.focus();main.scrollIntoView({block:'start'})})}
 const translation=()=>{if(typeof PU_APP==='undefined')return;const ur=PU_APP.ur;
 document.documentElement.lang=ur?'ur':'en';
 // This is intentionally a mixed-language UI: preserve direction/language of un-translated content.
 document.documentElement.dir='ltr';
 document.querySelectorAll('[data-ur]').forEach(n=>{if(ur){n.textContent=n.dataset.ur;n.lang='ur';n.dir='rtl'}});
 document.querySelectorAll('main').forEach(n=>{if(n.id!=='community7'&&n.id!=='my6')n.lang='en'});
 };
 function nav(){
 const filename=location.pathname.split('/').pop()||'index.html',h=location.hash.slice(1);
 const group=({'campus.html':'Campus Life','updates.html':'Updates','admission-guide.html':'Admissions','about.html':'Community'})[filename]|| (filename==='index.html'?({journey:'Admissions',admissions:'Admissions',campus:'Campus Life',updates:'Updates',community:'Community',library:'Guides',tools:'Guides',careers:'Guides'}[h]||'Home'):['programs.html','program.html'].includes(filename)||/\/programs\/\d+\.html$/.test(location.pathname)?'Programmes':['calculator.html','planner.html','entry-test.html','admissions.html'].includes(filename)?'Admissions':filename==='network.html'?'Community':filename==='student.html'||filename==='contacts.html'?'Campus Life':'Guides');
 const labels=['Home','Admissions','Programmes','Campus Life','Updates','Community','Guides'];
 document.querySelectorAll('.site-header nav a').forEach((a,i)=>{if(labels[i]===group)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.querySelectorAll('.dock8 a').forEach(a=>{const u=new URL(a.href);const current=u.pathname===location.pathname&&u.hash===location.hash;a.toggleAttribute('data-current',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 }
 function warn(){
 const q=new URLSearchParams(location.search);let conflict=q.has('scopeWarning');
 if(typeof PU_WALY_PROGRAMS!=='undefined'){
  const p=PU_WALY_PROGRAMS.find(p=>p.code===q.get('program')||p.code===location.pathname.match(/\/(\d+)\.html$/)?.[1]);
  if(p)conflict=conflict||q.has('campus')&&!p.campuses.map(Guide8.campusName).includes(q.get('campus'))||q.has('shift')&&!Guide8.availableShifts(p).includes(q.get('shift'));
 }
 if(conflict&&main&&!document.querySelector('.scope-warning10')){const note=document.createElement('p');note.className='scope-warning10';note.role='status';note.textContent='The requested campus or shift does not match this catalogue listing. Reconfirm the scope before using a fee or merit estimate.';main.prepend(note)}
 }
 function offline(){let bar=document.querySelector('#offline10');if(!bar){bar=document.createElement('div');bar.id='offline10';bar.role='status';bar.textContent='Offline · saved information may be outdated. Reconnect and verify the original PU source.';document.querySelector('.site-header')?.after(bar)}bar.hidden=navigator.onLine}
 function ready(){translation();nav();warn();offline();window.addEventListener('hashchange',()=>setTimeout(()=>{nav();warn()},0));window.addEventListener('online',offline);window.addEventListener('offline',offline);
 document.querySelector('.menu-btn')?.addEventListener('click',()=>{const b=document.querySelector('.menu-btn');b.setAttribute('aria-label',b.getAttribute('aria-expanded')==='true'?'Close menu':'Open menu')});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape')document.querySelector('.menu-btn')?.setAttribute('aria-label','Open menu')});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
;(()=>{
 const more=document.getElementById('more11'),links=document.getElementById('links11');if(!more||!links)return;
 function show(open){links.hidden=!open;more.setAttribute('aria-expanded',String(open))}
 more.onclick=()=>{show(links.hidden);if(!links.hidden)links.querySelector('a').focus()};
 document.addEventListener('click',e=>{if(!more.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!links.hidden){show(false);more.focus();e.stopImmediatePropagation()}},true);
 document.addEventListener('focusin',e=>{if(!links.contains(e.target)&&e.target!==more)show(false)})
})();
