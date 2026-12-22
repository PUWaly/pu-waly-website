// Run from a trusted operator machine only. Export outside the project.
import {postgres} from './store.mjs'
import {open,readFile} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
const db=process.argv.includes('--local')?(await import('./sqlite.mjs')).localStore():postgres(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET)
const [op,file]=process.argv.slice(2)
if(!db||!file||resolve(file).startsWith(process.cwd()+sep))throw Error('Supply DB configuration and a private path outside the project')
if(op==='export'){
 const out=await open(file,'wx',0o600)
 try{for(const row of await db.list())await out.writeFile(JSON.stringify(await db.get(row.id))+'\n')}
 finally{await out.close()}
}else if(op==='import'){
 if((await db.list()).length)throw Error('Use an empty destination')
 for(const line of (await readFile(file,'utf8')).split('\n').filter(Boolean))await db.insert(JSON.parse(line))
}else throw Error('Choose export or import')
