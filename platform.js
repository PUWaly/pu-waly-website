const PU_APP=(()=>{
'use strict';
const $=s=>document.getElementById(s),key='puwaly.community.7';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date());
const now=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
const dayGap=d=>Math.round((Date.parse(d)-Date.parse(today()))/86400000);
const categories=['Admissions','Fees','Exams','Scholarships','Results','Transport','Campus'];
const defaults={name:'',role:'Student',campus:'',focus:'',interests:['Admissions','Exams','Campus'],lead:3,stars:[],read:[],browser:false,lang:'en'};
const state=Object.assign({},defaults,read(key,{}));if('tracking' in state){delete state.tracking;try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
let canStore=true;
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));canStore=true}catch{canStore=false}
}
const ur=state.lang==='ur',tr=(en,u)=>ur?u:en;
function source(u){
 try{const p=new URL(u);return /^https:\/\/(?:[a-z0-9-]+\.)*pu\.edu\.pk\/[^\s\\]*$/i.test(u)&&!p.username&&!p.password}catch{return false}
}
const list=()=>{
 return Guide8.dates(state).filter(r=>state.interests.includes(r.category)&&V9.live(r)&&!(state.dept8&&r.id==='pu-0'&&PU_DATES8.some(d=>d[0]===state.dept8))).sort((a,b)=>a.date.localeCompare(b.date))
};
const due=()=>list().filter(r=>dayGap(r.date)<=state.lead&&!state.read.includes(r.id));
const labels={me:'میرا پی یو',ask:'پی یو سے پوچھیں',alerts:'یاد دہانیاں',search:'جواب تلاش کریں'};
const langButton=$('lang6');
if(langButton)langButton.onclick=()=>{state.lang=ur?'en':'ur';save();if(canStore)location.reload();else alert('Enable browser storage to change language.')};
if(ur){
 document.querySelectorAll('[data-ui]').forEach(el=>{el.textContent=labels[el.dataset.ui];el.lang='ur';el.dir='rtl'});
 if(langButton){langButton.lang='en';langButton.textContent='English'}
 const menu={'Community':'کمیونٹی','Updates':'اطلاعات','Campus life':'کیمپس','Academics':'تعلیم','Tools':'اوزار','Home':'صفحۂ اول','Resources':'وسائل','Programs':'پروگرام','Contacts':'رابطے','Admissions':'داخلے','Entry Test':'داخلہ ٹیسٹ','Calculator':'کیلکولیٹر','Opportunities':'مواقع','Admissions planner':'داخلہ پلانر','Student hub':'طلبہ مرکز'};
 document.querySelectorAll('.site-header nav a').forEach(a=>{if(menu[a.textContent.trim()]){a.textContent=menu[a.textContent.trim()];a.lang='ur'}});
}
if($('askHome6'))$('askHome6').onsubmit=ev=>{
 ev.preventDefault();
 try{sessionStorage.setItem('pu.ask.once',$('question6').value)}catch{}
 location.href='me.html#ask'
};
const local=location.protocol==='file:',secure=!local&&window.isSecureContext;
let offer=null;
window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();offer=ev});
async function install(){
 if(offer){const event=offer;offer=null;await event.prompt();return}
 alert(tr('Open the hosted site in a supported browser and choose Install app or Share → Add to Home Screen. Local ZIP previews require the included preview server.','ویب سائٹ کھول کر براؤزر میں ایپ انسٹال کریں یا ہوم اسکرین پر شامل کریں۔ مقامی پیش منظر کے لیے سرور چلائیں۔'))
}
const worker=secure&&'serviceWorker' in navigator?navigator.serviceWorker.register(new URL('sw.js',document.baseURI)).then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null);
function count(){if($('counter6'))$('counter6').textContent=due().length||''}
async function check(){
 count();
 if(!state.browser||!secure||!('Notification'in window)||Notification.permission!=='granted')return;
 const reg=await worker;if(!reg)return;
 const notified=read('puwaly.sent.8',[]);
 const fresh=due().filter(r=>!notified.includes(r.id));
 if(!fresh.length)return;
 try{
  await reg.showNotification('PU Waly',{body:tr(fresh.length+' reminders ready. Open your dashboard to review.',fresh.length+' یاد دہانیاں موجود ہیں۔ تفصیل کے لیے ڈیش بورڈ کھولیں۔'),icon:new URL('icon-192.png',document.baseURI).href,tag:'puwaly-upcoming'});
  localStorage.setItem('puwaly.sent.8',JSON.stringify(notified.concat(fresh.map(r=>r.id)).slice(-500)))
 }catch{}
}
window.addEventListener('storage',ev=>{if(ev.key===key)Object.assign(state,defaults,read(key,{}));count()});
window.addEventListener('pageshow',()=>{Object.assign(state,read(key,{}));count()});
setInterval(check,60000);check();
return {state,read,save,source,ur,tr,today,now,list,due,count,dayGap,categories,check,worker,secure,install,key,stored:()=>canStore};
})();
(()=>{
const {state,tr}=PU_APP;
const update=()=>document.querySelectorAll('[data-fav]').forEach(b=>{
 const on=state.stars.includes(b.dataset.fav);b.setAttribute('aria-pressed',String(on));b.textContent=on?tr('★ Saved','★ محفوظ'):tr('☆ Save','☆ محفوظ کریں')
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-fav]');if(!b)return;const id=b.dataset.fav;
 state.stars=state.stars.includes(id)?state.stars.filter(v=>v!==id):[...state.stars,id];PU_APP.save();update()
});
const grid=document.getElementById('opportunityGrid');if(grid)new MutationObserver(update).observe(grid,{childList:true});update();
window.addEventListener('pageshow',update)
})();
