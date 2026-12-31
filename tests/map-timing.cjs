// Local-only, opt-in timing overlay for the packaged game. No output HTML.
// node tests/map-timing.cjs, then enter the game at Main & Akard and open M.
const fs=require('node:fs'),http=require('node:http')
const {execFileSync}=require('node:child_process')
function timing(){
 const report=document.createElement('pre')
 report.style='position:fixed;left:6px;bottom:6px;max-width:95%;color:#fff;background:#082f32ef;padding:10px;font:13px monospace;z-index:99999;pointer-events:none;white-space:pre-wrap'
 document.body.append(report)
 report.innerText='Local timing · open game map'
 const median=list=>list.slice().sort((a,b)=>a-b)[Math.floor(list.length/2)].toFixed(1)
 let start=0,origin,n=0,section=0,rows=[],stamp=0,output=''
 function sample(){
  if(!guide.active||!scene||root.hidden||!W||!H||!scale)return requestAnimationFrame(sample)
  if(!start)start=performance.now()
  if(performance.now()-start<2800)return requestAnimationFrame(sample)
  if(!origin){
   origin=scene.center.slice()
   // Isolate map cost from recentering during artificial pans. Clock stays live.
   follow(false)
   output='Map timing · '+W+'×'+H+' · '+allRoutes.length+' routes\nMedian ms      redraw    interval    reuses    SVG chars\n'
  }
  const now=performance.now(),delta=now-stamp
  stamp=now
  const zoom=section%2===1,motion=section>=2&&section<=3
  scale=zoom ? .64*1.7**(n/17) : .28
  cx=origin[0]+(n-9)*4/scale;cy=origin[1]
  const t=performance.now()
  const preview=motion&&n>0&&n<17&&typeof previewView==='function'&&previewView()
  if(!preview)draw()
  if(n>=4)rows.push([performance.now()-t,delta,Number(preview)])
  if(++n===18){
   const size=Array.from(canvas.querySelectorAll('path')).reduce((sum,p)=>sum+(p.getAttribute('d')||'').length,0)
   output+=(zoom?'Zoom ':'Pan  ')+(motion?'motion':'redraw')+'     '+median(rows.map(v=>v[0])).padStart(5)+'     '+median(rows.map(v=>v[1])).padStart(5)+'       '+rows.filter(v=>v[2]).length+'/14     '+size+'\n'
   n=0;rows=[]
   report.innerText=output
   if(++section===6){report.innerText+='MapLibre '+!!modern+' · Complete';return}
  }
  requestAnimationFrame(sample)
 }
 requestAnimationFrame(sample)
}
const src=fs.readFileSync('dist/index.html','utf8')
const match=/const ATLAS_PAGE=(.*);\n/.exec(src)
const start='function openMap(inset=null,$=s=>document.querySelector(s)){'
const server=http.createServer((req,res)=>{
 if(!['/before','/after'].includes(req.url)){res.writeHead(404);return res.end()}
 try{
  const atlas=req.url==='/before'?execFileSync('git',['show','8d1a139:atlas/index.html'],{encoding:'utf8',maxBuffer:128*1024*1024}):JSON.parse(match[1])
  if(!atlas.includes(start))throw Error('Map entry point changed')
  const instrumented=atlas.replace(start,()=>start+'\n if(!inset)('+timing.toString()+')()\n')
  const html=src.slice(0,match.index)+'const ATLAS_PAGE='+JSON.stringify(instrumented).replaceAll('<','\\u003c')+';\n'+src.slice(match.index+match[0].length)
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(html)
 }catch(err){console.error(err.message);res.writeHead(500);res.end('Missing comparison build')}
})
server.listen(19480,'127.0.0.1',()=>console.log('http://127.0.0.1:19480/before http://127.0.0.1:19480/after'))
setTimeout(()=>server.close(),900000).unref()
