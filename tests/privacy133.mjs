import assert from 'node:assert/strict'
import {handle} from '../netlify/functions/community.mjs'
const key='x'.repeat(40),rows=new Map()
const db={insert:r=>rows.set(r.id,r),list:async()=>[...rows.values()],get:id=>structuredClone(rows.get(id)),change(id,item){if(item)rows.get(id).item=item;else rows.delete(id)}}
const call=(x,owner=false)=>handle(new Request('http://localhost/',x?{method:'POST',headers:{'Content-Type':'application/json',Authorization:owner?'Bearer '+key:''},body:JSON.stringify(x)}:{}),db,key)
const x={action:'submit',consent:true,kind:'review',body:'example',title:'Course'}
assert.equal((await call({...x,consent:false})).status,400)
const pdf=n=>({type:'application/pdf',data:Buffer.from('%PDF-'.padEnd(n,'x')).toString('base64')})
assert.equal((await call({...x,attachment:pdf(2000001)})).status,400)
assert.equal((await call({...x,attachment:pdf(2000000)})).status,201)
const [id]=rows.keys()
assert.equal((await call({action:'file',id,rev:1})).status,403)
assert.equal((await call({action:'approve',id,rev:1,title:'Course',body:'Edited'},true)).status,200)
assert.deepEqual((await (await call()).json()).rows,[{kind:'review',id,title:'Course',body:'Edited',advice:'',nickname:''}])
assert.equal((await call({action:'delete',id,rev:1},true)).status,409)
await call({action:'delete',id,rev:2},true)
assert.equal(rows.size,0)
const item={kind:'found',title:'Book',date:'2026-01-01',body:'Test',place:'Campus',category:'Books',contact:'a@example.org'}
await call({...item,action:'submit',consent:true})
const found=[...rows.keys()][0]
await call({...item,action:'approve',id:found,rev:1},true)
assert.equal((await (await call()).json()).rows.length,1)
rows.get(found).item.expires=Date.now()-1
assert.equal((await (await call()).json()).rows.length,0)
console.log('PASS consent, private file limit, public projection, revisions, deletion, expiry')
