import http from 'node:http'
import fs from 'node:fs'
import {createHash,randomBytes} from 'node:crypto'
import {root,sites,ports,preview,lifetime} from './sites.mjs'
import {account,login} from './access.mjs'

const release=JSON.parse(fs.readFileSync(root+'/release.json','utf8'))
if(JSON.stringify(release.sites)!==JSON.stringify(sites))throw Error('Mismatched deployment origins')
const digest=value=>createHash('sha256').update(value).digest('hex')
const nonce=()=>randomBytes(32).toString('base64url')
const invites=new Set((process.env.DALLAS_INVITE_HASHES||'').split(',').filter(Boolean))
if(!invites.size&&sites===preview&&process.argv.includes('--invite')){
 const code=nonce()
 console.log('Local preview code:',code)
 invites.add(digest(code))
}
if([...invites].some(key=>!/^[a-f0-9]{64}$/.test(key)))throw Error('Expected invitation SHA-256 digests')
const sessions=new Map()
const local=sites===preview
const cookie=local?'dallasPlay':'__Host-dallasPlay'
const cookieFor=(id,age)=>cookie+'='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age+(local?'':'; Secure')
const types={html:'text/html; charset=utf-8',js:'text/javascript',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'}
const gameFiles=new Map([['/','index.html'],['/index.html','index.html'],['/manifest.webmanifest','manifest.webmanifest'],['/sw.js','sw.js'],['/icon.svg','icon.svg']])
const publicPath=/^\/(?:(?:home|world-map|game-map|map|project|coverage|street-priorities|search|physical|systems|guide|places|ways|transport|photos|railroads|stations|yards|terrain|bridges|buildings|streets|intersections|alleys|routes)(?:\/[A-Za-z0-9-]+){0,6}(?::\d+)?\/?)?$/
async function handle(site,req,res){
 const origin=sites[site],privateSite=site==='play'
 const send=(code,body='',type=types.html,headers={})=>{
  res.writeHead(code,{'Content-Type':type,...headers})
  res.end(req.method==='HEAD'?'':body)
 }
 const redirect=(url,status=303)=>send(status,'',types.html,{Location:url})
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
 res.setHeader('X-Frame-Options',privateSite?'SAMEORIGIN':'DENY')
 res.setHeader('Cache-Control',privateSite?'private, no-store':'no-cache')
 if(req.headers.host!==new URL(origin).host||!/^\/(?!\/)/.test(req.url))return send(400)
 const path=new URL(req.url,origin).pathname
 const get=['HEAD','GET'].includes(req.method)
 const file=name=>{
  // Only the named artifact for this host. Never resolve a URL as a file path.
  const filename=root+'/'+site+'/'+name
  const stream=fs.createReadStream(filename)
  stream.on('error',()=>res.headersSent?res.destroy():send(500))
  stream.on('open',()=>{
   res.writeHead(200,{'Content-Type':types[name.split('.').at(-1)],'Content-Length':fs.fstatSync(stream.fd).size})
   if(req.method==='HEAD'){stream.destroy();res.end()}
   else stream.pipe(res)
  })
  res.on('close',()=>stream.destroy())
 }
 if(!privateSite){
  if(!get)return send(405)
  if(site==='project'){
   if(/^\/atlas(?:\/index\.html|\/)?$/.test(path))return file('atlas/index.html')
   if(path.startsWith('/atlas/')&&publicPath.test(path.slice(6)))return redirect(sites.atlas+path.slice(6),308)
   if(/^\/roadmap(?:\/index\.html|\/)?$/.test(path))return redirect('/#roadmap',308)
   if(path==='/sunbeam.png')return file('sunbeam.png')
   if(path==='/'||path==='/index.html')return file('index.html')
  }else{
   if(/^\/(?:index\.html|atlas(?:\/index\.html|\/)?)$/.test(path))return redirect('/',308)
   if(publicPath.test(path))return file('index.html')
  }
  return send(404)
 }
 const now=Date.now()
 for(const [id,until] of sessions)if(now>=until)sessions.delete(id)
 const token=(req.headers.cookie||'').split(/;\s*/).find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1)
 if(req.method==='POST'){
  if(req.headers.origin!==origin)return send(403)
  if(path==='/sign-out'){
   sessions.delete(token)
   res.setHeader('Set-Cookie',cookieFor('',0))
   return send(200,'<!doctype html><title>Dallas 1947</title><p>Signed out.</p><a href="/">Sign in</a><script>caches.delete("dallas-play-v1")</script>')
  }
  if(path!=='/sign-in'||req.headers['content-type']!=='application/x-www-form-urlencoded')return send(400)
  let body=''
  for await(const chunk of req){
   body+=chunk
   if(body.length>512)return send(413)
  }
  const code=new URLSearchParams(body).get('code')?.trim()
  if(!code||!invites.has(digest(code)))return send(401,login(sites,true))
  sessions.delete(token)
  const id=nonce()
  sessions.set(id,now+lifetime)
  res.setHeader('Set-Cookie',cookieFor(id,lifetime/1000))
  return redirect('/')
 }
 if(!get)return send(405)
 const until=sessions.get(token)
 if(!until)return send(401,['/','/index.html','/account','/sign-in'].includes(path)?login(sites):'')
 res.setHeader('X-Play-Until',String(until))
 if(path==='/account')return send(200,account(until))
 if(gameFiles.has(path))return file(gameFiles.get(path))
 return send(404)
}
for(const [site,port] of Object.entries(ports)){
 http.createServer((req,res)=>handle(site,req,res).catch(()=>res.headersSent?res.destroy():res.writeHead(500).end()))
  .listen(port,'127.0.0.1',()=>console.log(sites[site],'listening on',port))
}
