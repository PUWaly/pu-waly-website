// Only this adapter knows PostgREST. No browser access to the DB.
export function postgres(url,key){
 url=typeof url==='string'?url.trim().replace(/\/+$/,''):''
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key)return null
 async function call(method,path,body){
  const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'}
  if(key.startsWith('ey'))headers.Authorization='Bearer '+key
  let r
  try{r=await fetch(url+'/rest/v1/community133'+path,{method,headers,body:JSON.stringify(body)})}
  catch{console.warn('PUWALY_COMMUNITY_STORAGE: connection-failed');throw Error('storage')}
  if(!r.ok){console.warn('PUWALY_COMMUNITY_STORAGE: HTTP '+r.status);throw Error('storage')}
  try{return await r.json()}catch{console.warn('PUWALY_COMMUNITY_STORAGE: invalid-response');throw Error('storage')}
 }
 const where=id=>'?id=eq.'+id
 return {
  async list(){
   const rows=[]
   for(;;){
    const batch=await call('GET','?select=id,item&order=id&limit=100&offset='+rows.length)
    if(!batch.length)return rows
    rows.push(...batch)
   }
  },
  async get(id){return (await call('GET',where(id)))[0]},
  insert:r=>call('POST','',r),
  async change(id,item,rev,attachment){
   const rows=await call(item?'PATCH':'DELETE',where(id)+'&item->>rev=eq.'+rev,item?{item,...(attachment!==undefined?{attachment}:{})}:undefined)
   if(!rows.length)throw Error('conflict')
  }
 }
}
