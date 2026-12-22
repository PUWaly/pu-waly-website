import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {localStore} from '../backend/sqlite.mjs'
const t=mkdtempSync(join(tmpdir(),'test-puwaly-'))
process.env.PU_WALY_DATA=join(t,'a')
const db=localStore()
const r={id:'4f35668d-32c3-4973-8e30-bd9621fa6c65',item:{kind:'claim',body:'test',rev:1},attachment:null}
db.insert(r)
const transfer=(op)=>execFileSync(process.execPath,['backend/transfer.mjs',op,join(t,'backup.jsonl'),'--local'])
transfer('export')
process.env.PU_WALY_DATA=join(t,'b')
transfer('import')
assert.deepEqual(localStore().get(r.id),r)
assert.throws(()=>db.change(r.id,null,2))
db.change(r.id,{...r.item,rev:2},1,null)
assert.equal(db.get(r.id).attachment,null)
assert.equal(db.get(r.id).item.rev,2)
assert.throws(()=>db.change(r.id,null,1))
db.change(r.id,null,2)
assert.equal(db.list().length,0)
console.log('PASS SQLite export, restore, stale revision handling and deletion')
if(process.platform!=='win32')rmSync(t,{recursive:true})
