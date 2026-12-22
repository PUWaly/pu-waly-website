import assert from 'node:assert/strict'
import {handle} from '../netlify/functions/community.mjs'
const key='x'.repeat(40),rows=new Map()
const db={insert:r=>rows.set(r.id,r),list:async()=>[...rows.values()],get:id=>structuredClone(rows.get(id)),change(id,item,rev,attachment){if(rows.get(id)?.item.rev!==rev)throw Error("conflict");if(item){rows.get(id).item=item;if(attachment!==undefined)rows.get(id).attachment=attachment}else rows.delete(id)}}
const call=(x,owner=false)=>handle(new Request('http://localhost/',x?{method:'POST',headers:{'Content-Type':'application/json',Authorization:owner?'Bearer '+key:''},body:JSON.stringify(x)}:{}),db,key)
const x={action:'submit',consent:true,kind:'review',body:'example',title:'Course'}
assert.equal((await call({...x,consent:false})).status,400)
const pdf=n=>({type:'application/pdf',data:Buffer.from('%PDF-'.padEnd(n,'x')).toString('base64')})
assert.equal((await call({...x,attachment:pdf(2000001)})).status,400)
assert.equal((await call({...x,attachment:pdf(2000000)})).status,201)
const [id]=rows.keys()
assert.equal((await call({action:'file',id,rev:1})).status,403)
assert.equal((await call({action:'approve',id,rev:1,title:'Course',body:'Edited'},true)).status,422)
assert.equal((await call({action:'scan-clean',id,rev:1,scanner:'Microsoft Defender',confirmed:true})).status,403)
assert.equal((await call({action:'scan-clean',id,rev:1,scanner:'Microsoft Defender',confirmed:false},true)).status,400)
assert.equal((await call({action:'file',id,rev:1},true)).status,200)
assert.equal(rows.get(id).item.attachmentScan.status,'quarantined')
assert.equal((await call({action:'scan-clean',id,rev:1,scanner:'Microsoft Defender',confirmed:true},true)).status,200)
assert.equal(rows.get(id).item.attachmentScan.status,'owner-attested-clean')
assert.equal(rows.get(id).item.attachmentScan.sha256.length,64)
assert.equal((await call({action:'approve',id,rev:2,title:'Course',body:'Edited'},true)).status,200)
assert.deepEqual((await (await call()).json()).rows,[{kind:'review',id,title:'Course',body:'Edited',advice:'',nickname:''}])
assert.equal((await call({action:'delete',id,rev:1},true)).status,409)
assert.equal((await call({action:'discard-file',id,rev:3},true)).status,200)
assert.equal(rows.get(id).attachment,null)
assert.equal(rows.get(id).item.hasFile,false)
assert.equal((await call({action:'file',id,rev:4},true)).status,404)
await call({action:'delete',id,rev:4},true)
assert.equal(rows.size,0)
const item={kind:'found',title:'Book',date:'2026-01-01',body:'Test',place:'Campus',category:'Books',contact:'a@example.org'}
await call({...item,action:'submit',consent:true})
const found=[...rows.keys()][0]
await call({...item,action:'approve',id:found,rev:1},true)
assert.equal((await (await call()).json()).rows.length,1)
rows.get(found).item.expires=Date.now()-1
assert.equal((await (await call()).json()).rows.length,0)
console.log('PASS consent, 2 MB limit, quarantine, scan attestation gate, owner-only access, discard, no public file, revisions, deletion, expiry')
