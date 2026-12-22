(()=>{
 const short=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',year:'numeric'});
 function refresh(){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date());
 for(const n of document.querySelectorAll('[data-close12]'))n.hidden=n.dataset.close12<today;
 const empty=document.querySelector('#noJobs12');if(empty)empty.hidden=!!document.querySelector('[data-close12]:not([hidden])');
 document.querySelector("#find12")?.oninput?.();
 const box=document.querySelector('#active12');if(!box)return;
 const upcoming=PU_NOTICES.filter(x=>['Admissions','Fees'].includes(x.category)&&V9.live(x)&&x.checked<=today).sort((a,b)=>a.expires.localeCompare(b.expires));
 box.replaceChildren();
 if(!upcoming.length)box.textContent='No upcoming dates in this guide. Check PU for new notices.';
 for(const n of upcoming.slice(0,3)){
 const item=document.createElement('p'),a=document.createElement('a'),meta=document.createElement('small');
 a.href=n.url;a.textContent=n.en+' ↗';meta.textContent=n.session+' · '+short.format(new Date(n.date))+' · Checked '+short.format(new Date(n.checked));item.append(a,document.createElement('br'),meta);box.append(item)
 }}
 refresh();addEventListener('pageshow',refresh);setInterval(refresh,30000);
 const search=document.querySelector('#find12');
 if(search)search.oninput=()=>{
 let matches=0;
 const raw=search.value.trim().toLowerCase(),term=({'پرانے پرچے':'papers','نوکری':'career','فیس':'fees','داخلہ':'admission','hostel ki maloomat':'hostel'})[raw]||raw;
 for(const card of document.querySelectorAll('.grid12 a')){
 const show=(card.textContent+' '+card.dataset.key).toLowerCase().includes(term)&&(!card.dataset.close12||card.dataset.close12>=PU_APP.today());
 card.hidden=!show;if(show)matches++}
 document.querySelector('#matches12').textContent=matches?matches+' resources':'No matching resources. Try a subject or clear the search.';
 };
})();
