import {postgres} from '../../backend/store.mjs'
import {randomUUID,timingSafeEqual,createHash} from 'node:crypto'
const hash=s=>createHash('sha256').update(s).digest()
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)
const show=i=>i.state==='approved'&&i.kind!=='claim'&&(!i.expires||i.expires>Date.now())
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
function clean(s,n,required=false){
 if(s==null)s=''
 if(typeof s!=='string'||s.length>n||(required&&!s.trim()))throw Error()
 return s.trim()
}
function fields(x,kind){
 const title=clean(x.title,100,true),body=clean(x.body,650,true)
 if(kind==='review')return {title,body,nickname:clean(x.nickname,40),advice:clean(x.advice,250)}
 if(kind==='claim')return {title,body}
 const date=clean(x.date,10,true)
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)>Date.now()+18000000)throw Error()
 return {title,body,date,category:clean(x.category,50,true),place:clean(x.place,100,true)}
}
function attachment(a,kind){
 if(!a)return null
 const b=Buffer.from(a.data,'base64'),hex=b.toString('hex',0,12)
 if(!b.length||b.length>2000000||b.toString('base64')!==a.data||kind==='claim')throw Error()
 const ok={'image/png':hex.startsWith('89504e470d0a1a0a'),'image/jpeg':hex.startsWith('ffd8ff'),'image/webp':/^52494646........57454250/.test(hex),'application/pdf':kind==='review'&&hex.startsWith('255044462d')}
 if(!Object.hasOwn(ok,a.type)||!ok[a.type])throw Error()
 return {type:a.type,data:a.data}
}
export async function handle(req,db,key){
 if(!db||!key||key.length<32)return reply({open:false},503)
 try{
 if(req.method==='GET')return reply({open:true,rows:(await db.list()).filter(r=>show(r.item)).map(({id,item:i})=>({id,kind:i.kind,...fields(i,i.kind)}))})
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},415)
 const raw=await req.text()
 if(raw.length>2700000)return reply({},413)
 const x=JSON.parse(raw),{action,id,kind}=x
 if(action==='submit'){
  if(x.consent!==true||!['lost','found','review','claim'].includes(kind)||x.trap)throw Error()
  const contact=kind==='review'?'':clean(x.contact,160,true)
  if(contact&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))throw Error()
  let parent=null
  if(kind==='claim'){
   const p=validId(x.parent)&&await db.get(x.parent)
   if(!p||!show(p.item)||!['lost','found'].includes(p.item.kind))throw Error()
   parent=p.id
  }
  const item={kind,...fields(x,kind),contact,parent,created:Date.now(),state:'pending',rev:1}
  const row={id:randomUUID(),item,attachment:attachment(x.attachment,kind)}
  item.hasFile=!!row.attachment
  if(row.attachment)item.attachmentScan={status:'quarantined',sha256:hash(Buffer.from(row.attachment.data,'base64')).toString('hex')}
  await db.insert(row)
  return reply({pending:true},201)
 }
 if(!timingSafeEqual(hash(req.headers.get('authorization')||''),hash('Bearer '+key)))return reply({},403)
 if(action==='list')return reply({rows:(await db.list()).map(({id,item})=>({id,...item}))})
 if(!validId(id)||!Number.isSafeInteger(x.rev))throw Error()
 const row=await db.get(id)
 if(!row||row.item.rev!==x.rev)return reply({},409)
 const i=row.item
 if(action==='file'){
  if(!row.attachment)return reply({},404)
  return reply({attachment:row.attachment}) // Owner-only raw data; never render or publish.
 }
 if(action==='discard-file'){
  if(!row.attachment)throw Error()
  i.hasFile=false;delete i.attachmentScan;i.rev++
  await db.change(id,i,x.rev,null)
  return reply({ok:true})
 }
 if(action==='scan-clean'){
  if(!row.attachment||x.confirmed!==true||!['Microsoft Defender','ClamAV','Other updated antivirus'].includes(x.scanner))throw Error()
  const digest=hash(Buffer.from(row.attachment.data,'base64')).toString('hex')
  i.attachmentScan={status:'owner-attested-clean',sha256:digest,scanner:x.scanner,checkedAt:Date.now()};i.rev++
  await db.change(id,i,x.rev)
  return reply({ok:true})
 }
 if(action==='delete'){await db.change(id,null,x.rev);return reply({ok:true})}
 if(['approve','edit'].includes(action)&&i.kind!=='claim'&&Object.values(fields(x,i.kind)).some(v=>/[^\s@]+@[^\s@]+\.[^\s@]+|\b\d{5}-?\d{7}-?\d\b|(?:\+92|0)3\d{2}[ -]?\d{7}\b/.test(v)))return reply({error:'private details'},422)
 if(action==='approve'&&i.kind!=='claim'){
  if(row.attachment&&(i.attachmentScan?.status!=='owner-attested-clean'||i.attachmentScan.sha256!==hash(Buffer.from(row.attachment.data,'base64')).toString('hex')))return reply({error:'attachment must be scanned or discarded'},422)
  Object.assign(i,fields(x,i.kind))
  if(i.kind!=='review')i.expires??=Date.now()+60*86400000
  i.state='approved'
 }else if(action==='edit'){Object.assign(i,fields(x,i.kind));if(i.state==='approved')i.state='pending'}
 else if(['reject','resolve'].includes(action))i.state=action==='reject'?'rejected':'resolved'
 else throw Error()
 i.rev++
 await db.change(id,i,x.rev)
 return reply({ok:true})
 }catch(err){return reply({},err.message==='storage'?503:err.message==='conflict'?409:400)}
}
export default req=>{
 const {COMMUNITY_ENABLED,SUPABASE_URL,SUPABASE_SECRET,MODERATOR_TOKEN}=process.env
 const db=postgres(SUPABASE_URL,SUPABASE_SECRET)
 // Categorical operational logs only. Never log credentials, URLs, or user content.
 const reason=COMMUNITY_ENABLED!=='1'?'switch-disabled':!SUPABASE_URL?'url-missing':!SUPABASE_SECRET?'secret-missing':!db?'url-invalid':!MODERATOR_TOKEN||MODERATOR_TOKEN.length<32?'moderator-token-missing-or-short':null
 if(reason){console.warn('PUWALY_COMMUNITY_CONFIG: '+reason);return reply({open:false},503)}
 return handle(req,db,MODERATOR_TOKEN)
}
export const config={rateLimit:{windowLimit:15,windowSize:60,aggregateBy:['ip']}}
