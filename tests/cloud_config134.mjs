import assert from 'node:assert/strict'
import handler from '../netlify/functions/community.mjs'
const env=process.env
const warn=console.warn,originalFetch=globalThis.fetch,logs=[]
const url='https://fixture.supabase.co/',secret='sb_secret_fixture_not_a_real_key',token='test'.repeat(10)
const req=new Request('https://example.org/.netlify/functions/community')
try{
 console.warn=(...args)=>logs.push(args.join(' '))
 Object.assign(env,{COMMUNITY_ENABLED:'0',SUPABASE_URL:url,SUPABASE_SECRET:secret,MODERATOR_TOKEN:token})
 globalThis.fetch=()=>{throw Error('network should not be called')}
 assert.equal((await handler(req)).status,503);assert.equal(logs.pop(),'PUWALY_COMMUNITY_CONFIG: switch-disabled')
 env.COMMUNITY_ENABLED='1';delete env.SUPABASE_SECRET
 assert.equal((await handler(req)).status,503);assert.equal(logs.pop(),'PUWALY_COMMUNITY_CONFIG: secret-missing')
 env.SUPABASE_SECRET=secret;env.SUPABASE_URL='https://not-supabase.example.org'
 assert.equal((await handler(req)).status,503);assert.equal(logs.pop(),'PUWALY_COMMUNITY_CONFIG: url-invalid')
 env.SUPABASE_URL=url;env.MODERATOR_TOKEN='short'
 assert.equal((await handler(req)).status,503);assert.equal(logs.pop(),'PUWALY_COMMUNITY_CONFIG: moderator-token-missing-or-short')
 env.MODERATOR_TOKEN=token
 globalThis.fetch=async(u,opts)=>{assert.equal(u,'https://fixture.supabase.co/rest/v1/community133?select=id,item&order=id&limit=100&offset=0');assert.equal(opts.headers.apikey,secret);return Response.json([])}
 assert.deepEqual(await (await handler(req)).json(),{open:true,rows:[]})
 globalThis.fetch=async()=>new Response('sensitive error body must not be logged',{status:401})
 assert.equal((await handler(req)).status,503);assert.equal(logs.pop(),'PUWALY_COMMUNITY_STORAGE: HTTP 401')
 globalThis.fetch=async()=>{throw Error('sensitive error body must not be logged')}
 assert.equal((await handler(req)).status,503);assert.equal(logs.pop(),'PUWALY_COMMUNITY_STORAGE: connection-failed')
 assert.deepEqual(logs,[])
 console.log('PASS runtime configuration, URL normalization, missing/invalid variables, REST response, sanitized operational logs')
}finally{console.warn=warn;globalThis.fetch=originalFetch}
