// Loopback-only Pages preview. ?measure adds a local-only timing probe.
import http from 'node:http'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {extname} from 'node:path'
const root='dist/web/',probe=fs.readFileSync('tools/loading-probe.js','utf8')
const cache=new Map()
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.bin':'application/octet-stream'}
function serve(req,res){
 try{
  const url=new URL(req.url,'http://localhost'),page=url.pathname.replace(/\/$/,'/index.html').slice(1)
  if(!/^(?:index\.html|baseline\.html|(?:project|atlas|roadmap)\/index\.html|roadmap\/tiles\/[\w.-]+|assets\/[\w.-]+)$/.test(page))throw Error()
  // 19480 deliberately fails only the map for the recovery check.
  if(req.socket.localPort===19480&&page.startsWith('assets/map-'))throw Error()
  const file=page==='baseline.html'?'dist/index.html':root+page
  const stat=fs.statSync(file),type=types[extname(file)]
  const measure=url.searchParams.has('measure')&&/^(index|baseline)\.html$/.test(page)
  const gzip=/gzip/.test(req.headers['accept-encoding'])&&!type.startsWith('image/')
  const key=[file,measure,gzip].join(':')
  let hit=cache.get(key)
  if(!hit||hit.time!==stat.mtimeMs){
   let data=fs.readFileSync(file)
   if(measure)data=Buffer.from(data.toString().replace('</head>',()=>'<script>'+probe+'</script></head>'))
   hit={time:stat.mtimeMs,body:gzip?gzipSync(data):data}
   cache.set(key,hit)
  }
  const b=hit.body
  res.writeHead(200,{'Content-Type':type,'Content-Length':b.length,'Cache-Control':page.startsWith('assets/')?'public,max-age=31536000,immutable':'no-cache','Vary':'Accept-Encoding',...(gzip?{'Content-Encoding':'gzip'}:{})})
  if(req.method==='HEAD')return res.end()
  if([19479,19481].includes(req.socket.localPort))queue.push({b,res,pos:0})
  else res.end(b)
 }catch{res.writeHead(404);res.end('Unavailable')}
}
// 10 megabits/s shared among this origin's requests. No latency emulation.
const queue=[]
let last=performance.now()
setInterval(()=>{
 const now=performance.now()
 let budget=Math.min(125000,Math.floor((now-last)*1250))
 last=now
 while(queue.length&&budget>0){
  const q=queue.shift()
  if(q.res.destroyed)continue
  const end=Math.min(q.pos+budget,q.pos+8192,q.b.length)
  q.res.write(q.b.subarray(q.pos,end))
  budget-=end-q.pos;q.pos=end
  if(end===q.b.length)q.res.end()
  else queue.push(q)
 }
},20).unref()
for(const port of [19477,19478,19479,19480,19481])http.createServer(serve).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/?measure'))
