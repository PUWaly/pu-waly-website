import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,resolve,sep} from 'node:path'
export function localStore(){
 const folder=resolve(process.env.PU_WALY_DATA||join(process.env.LOCALAPPDATA||homedir(),'.pu-waly'))
 if((folder+sep).toLowerCase().startsWith((process.cwd()+sep).toLowerCase()))throw Error('Choose a private storage directory outside the project')
 process.umask(0o077)
 mkdirSync(folder,{recursive:true,mode:0o700})
 const db=new DatabaseSync(join(folder,'community.sqlite'))
 db.exec('PRAGMA busy_timeout=3000; PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,item TEXT NOT NULL, attachment TEXT)')
 const parse=r=>r&&({id:r.id,item:JSON.parse(r.item),attachment:r.attachment?JSON.parse(r.attachment):null})
 return {
 list:()=>db.prepare('SELECT id,item FROM records ORDER BY rowid').all().map(parse),
 get:id=>parse(db.prepare('SELECT * FROM records WHERE id=?').get(id)),
 insert:r=>db.prepare('INSERT INTO records VALUES(?,?,?)').run(r.id,JSON.stringify(r.item),JSON.stringify(r.attachment)),
 change(id,item,rev,attachment){
 const where=" WHERE id=? AND json_extract(item,'$.rev')=?"
 const op=item?(attachment!==undefined?db.prepare('UPDATE records SET item=?,attachment=?'+where).run(JSON.stringify(item),JSON.stringify(attachment),id,rev):db.prepare('UPDATE records SET item=?'+where).run(JSON.stringify(item),id,rev)):db.prepare('DELETE FROM records'+where).run(id,rev)
 if(!op.changes)throw Error('conflict')
 }}
}
