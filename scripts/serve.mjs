import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
const mime={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',woff2:'font/woff2',txt:'text/plain',xml:'application/xml'}
export const server=createServer(async(req,res)=>{
 try{
  let name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  if(!/^[a-zA-Z0-9_./-]+$/.test(name)||name.includes('..'))throw Error()
  const data=await readFile(path.join('dist',name))
  res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'application/octet-stream'})
  res.end(data)
 }catch{res.writeHead(404);res.end('Not found')}
})
if(import.meta.main)server.listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
