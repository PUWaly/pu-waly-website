import {handle} from '../netlify/functions/community.mjs'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {localStore} from './sqlite.mjs'
import {spawn} from 'node:child_process'
const db=localStore(),key=randomBytes(32).toString('hex')
let origin=''
const root=resolve('dist')
const server=createServer(async(req,res)=>{
 try{
 if('http://'+req.headers.host!==origin||req.headers.origin&&req.headers.origin!==origin)throw Error()
 const path=new URL(req.url,origin).pathname
 if(path==='/.netlify/functions/community'){
  let body=''
  for await(const part of req.setEncoding('utf8')){body+=part;if(body.length>2700000)throw Error()}
  const r=await handle(new Request(origin+path,{method:req.method,headers:req.headers,body:body||undefined}),db,key)
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());return
 }
 const file=resolve(root,'.'+(path==='/'?'/index.html':path))
 if(!file.startsWith(root+sep))throw Error()
 const data=await readFile(file)
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'})[extname(file)]||'application/octet-stream')
 res.end(path==="/network.html"?data.toString().replace("</head>",'<meta name="community-api" content="local"></head>'):data)
 }catch{res.writeHead(404);res.end()}
})
let port=8773
server.on('error',err=>{
 if(err.code==='EADDRINUSE'&&port){port=0;server.listen(0,'127.0.0.1')}
 else throw err
})
server.on('listening',()=>{
 origin='http://127.0.0.1:'+server.address().port
 console.log(origin+'/network.html#lost\n'+origin+'/network.html#moderate\nTemporary moderator token:',key)
 console.log('PU Waly V13.4',origin,'Local data persists. Keep this window open.')
 if(process.argv.includes('--open')&&process.platform==='win32')spawn('explorer.exe',[origin],{stdio:'ignore'}).on('error',()=>console.log('Open the displayed URL in Chrome.'))
})
server.listen(port,'127.0.0.1')
