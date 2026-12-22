(()=>{
const $=s=>document.querySelector(s),e=escPU,T=PU_APP.tr;
function alerts(){
const f=$('#topics6');if(!f||$('#subject8'))return;
f.insertAdjacentHTML('afterbegin',`<label>${T('Spring 2027 graduate interview · choose your subject','گریجویٹ انٹرویو کا شعبہ')}<select id="subject8"><option value="">${T('General window','عمومی تاریخیں')}</option>${PU_DATES8.map(d=>`<option ${PU_APP.state.dept8===d[0]?'selected':''}>${e(d[0])}</option>`).join('')}</select></label>`);
$('#subject8').onchange=ev=>{PU_APP.state.dept8=ev.target.value;PU_APP.save();location.reload()}
}
if($('#panel6'))new MutationObserver(alerts).observe($('#panel6'),{childList:true,subtree:true});
const p=$('#programDetail');
if(p&&typeof PU4!=='undefined'){
 const row=PU_WALY_PROGRAMS.find(x=>x.id===p.dataset.id||x.code===p.dataset.code||x.id===new URLSearchParams(location.search).get('id'));
 if(row){
 const rule=PU4.rules[row.code],fees=PU4.bands.find(x=>x.codes.includes(row.code)),history=PU4.merit.filter(x=>x.codes.includes(row.code)&&Guide8.exact(row,x));
 p.querySelector('.detail-hero')?.insertAdjacentHTML('afterend',`<section class="container source8"><h2>What PU publishes</h2><div class="bar4 context93">${Guide8.contextLinks(row,'',new URLSearchParams(location.search)).map(([n,u])=>`<a class="btn secondary" href="${e(u)}">${n}${n==='Check My Merit'?' · Selected programs':''}</a>`).join('')}</div><p>${rule?e(PU4.criteria[rule.type]):'Check the specific entry route directly with the department.'} <a href="${PU4.regulations}${rule?'#page='+rule.page:''}">Regulations ↗</a></p><p>${fees?'Related fee group · '+e(fees.name):'Fee group unconfirmed'} · <a href="${PU4.fees}">PU dues schedule ↗</a></p><p>${history.length?'Historical morning figures · '+history.map(r=>r.year+' · '+r.score+'%').join(' / '):'No unambiguous campus and shift figure mapped.'} <a href="${e(Guide8.contextURL(row,'planner.html','#merit','',new URLSearchParams(location.search)))}">Review history</a></p><small>Catalogue checked ${e(row.lastVerified)}. Confirm current intake, seats, duration, test and shift with <a href="${e(row.departmentUrl)}">the department ↗</a>.</small></section>`)
 }
}
})();
