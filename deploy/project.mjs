const start=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">`
// Fragments never reach the HTTP server. Keep the destination origin fixed.
function redirect(sites,old=false){
 return `<script>
const fragment=location.hash.slice(1)
if(${old}||/^atlas(?:\\/|$)/.test(fragment)){
 const key=fragment.replace(/^atlas\\/?/,'')
 location.replace('${sites.atlas}/'+(key?'#'+key:''))
}
</script>`
}
export function legacy(sites){
 return start+'<title>Dallas Atlas</title>'+redirect(sites,true)+`<a href="${sites.atlas}/">Open the Dallas Atlas</a></html>`
}
export function brochure(sites,publicGame=false){
 const home=publicGame?'/project/':'/'
 return start+`<title>Dallas 1947 · A Dallas Urbanists project</title>
${redirect(sites)}
<style>
*{box-sizing:border-box}
:root{--paper:#f8f4e9;--ink:#142e2b;--accent:#9c381e;--line:#ccc4af;--bar:#103f36;--link:#176451}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 "Segoe UI",sans-serif}
a{color:var(--link);text-underline-offset:4px}
header,nav{display:flex;align-items:center;gap:8px;height:62px}
header{position:sticky;top:0;z-index:1;background:var(--bar);border-bottom:2px solid #b49b64;padding:0 2vw}
header a{color:#fff6df;text-decoration:none;white-space:nowrap}
header>a{font:26px Georgia;letter-spacing:-1px;margin-right:3vw}
header i,header span{color:#e2c282}
nav a{display:grid;place-items:center;height:100%;border-bottom:3px solid transparent;padding:3px 14px 0;font-size:15px}
nav a[aria-current],nav a:hover{color:#f6cf83;border-color:currentColor}
main,footer{width:min(1160px,90%);margin:auto}
section{padding:clamp(32px,5vw,76px) 0;border-bottom:1px solid var(--line);scroll-margin-top:62px}
section:first-child{display:grid;grid-template-columns:1fr 1.25fr;align-items:center;gap:5%}
h1,h2,h3{font:normal 40px/1.12 Georgia,serif;letter-spacing:-.035em;margin:0}
h1{font-size:clamp(56px,7vw,100px);line-height:1}
h3{font-size:27px}
small{display:block;color:var(--accent);font:bold 12px/1.5 "Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:14px}
p{max-width:62ch;margin:14px 0 22px}
figure{margin:0;padding:7px;border:1px solid var(--line);min-width:0}
img{display:block;width:100%;background:#ede8d8}
figcaption{font-size:14px;padding:9px 6px 2px}
.action{display:inline-block;padding:10px 18px;margin:0 16px 8px 0;background:var(--bar);color:#fff6df;border:1px solid #b49b64;border-radius:5px;text-decoration:none}
.action:hover{background:#186651}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:5%;margin-top:35px}
article{border-top:2px solid var(--ink);padding-top:16px}
footer{padding:22px 0;font-size:15px}
@media(max-width:800px){
 section:first-child,.steps{grid-template-columns:1fr;gap:18px}
 header,nav{gap:0}header>a{font-size:20px;margin-right:auto}nav a{padding:0 1.8vw;font-size:14px}
 h2{font-size:32px}
}
@media(prefers-color-scheme:dark){:root{--paper:#1b1d20;--bar:#141619;--ink:#fff6df;--line:#494c50;--link:#99dfc2;--accent:#f4ac83}}
</style>
<header><a href="${home}"><span>✯</span> Dallas <i>1947</i></a>
<nav aria-label="Dallas 1947"><a href="${home}" aria-current="page">Project</a><a href="${sites.atlas}/">Atlas</a><a href="${sites.play}/">Play ↗</a></nav></header>
<main>
<section><div><small>A Dallas Urbanists project</small><h1>Dallas 1947</h1>
<p>Step off a streetcar on Main Street, walk to Union Terminal and catch the Sunbeam. Explore one weekend in Dallas through a browser game and an illustrated atlas.</p>
<a class="action" href="${sites.atlas}/">Explore the Atlas →</a><a href="#beta">${publicGame?'Play in your browser':'Closed beta'}</a></div>
<figure><a href="${sites.atlas}/routes/sp-sunbeam"><img src="/sunbeam.png" alt="Southern Pacific’s orange and red Sunbeam"></a>
<figcaption><a href="${sites.atlas}/routes/sp-sunbeam">The Sunbeam ↗</a> · Southern Pacific</figcaption></figure></section>
<section id="roadmap"><h2>Development roadmap</h2><div class="steps">
<article><small>Open to everyone</small><h3>Explore the city</h3><p>Browse <a href="${sites.atlas}/streets/RD-001">Main Street</a> block by block. Find the buildings along it and trace the streetcar lines on the <a href="${sites.atlas}/world-map">World Map</a>.</p></article>
<article><small>${publicGame?'Browser game':'Closed beta'}</small><h3>Travel through Dallas</h3><p>Test the walk from a street corner to a station platform. Try a transfer, follow a timetable and tell us where the journey gets confusing.</p></article>
<article><small>Next</small><h3>Extend the map</h3><p>Connect more neighborhoods and refine street layouts and building entrances as new evidence comes to light. <a href="${sites.atlas}/guide/read">Learn how to read the Atlas</a>.</p></article>
</div></section>
<section id="beta"><small>Play Dallas 1947</small>${publicGame?
 '<h2>Start exploring</h2><p>Choose a starting point on the title screen. Press M to open the city map or R to consult the Atlas during your trip.</p>':
 '<h2>Joining the closed beta</h2><p>To request an invitation, contact <a href="https://dallasurbanists.org/">Dallas Urbanists</a> and mention Dallas 1947 and the device you plan to use. If you already have an invitation, open Play and enter your code. You can save the game for offline play on a personal device.</p>'}
<a class="action" href="${sites.play}/">Open Play ↗</a></section></main>
<footer><a href="https://dallasurbanists.org/">Dallas Urbanists</a> · Dallas 1947</footer></html>`
}
