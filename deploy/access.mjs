const page=(title,content)=>`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Dallas 1947</title>
<style>
*{box-sizing:border-box}body{background:#192423;color:#fff3d6;font:16px/1.55 "Segoe UI",sans-serif;margin:0}
main{width:min(90%,440px);margin:12vh auto;padding:28px;border:1px solid #887857;border-radius:8px}
h1{font:36px Georgia;margin:12px 0}small{letter-spacing:.14em;text-transform:uppercase;color:#e2c282}
button,input{font:inherit;padding:10px;border-radius:5px;border:1px solid #c9b484;width:100%;margin:6px 0}
button{cursor:pointer;background:#efc381;color:#192423;font-weight:600}a{color:#f4dba6}p[role=alert]{color:#ffac88}
</style><main><small>Dallas 1947 · Closed beta</small><h1>${title}</h1>${content}</main></html>`

export function login(sites,failed=false){
 return page('Play Dallas 1947',`${failed?'<p role="alert">The invitation code was not recognized.</p>':''}
 <form method="post" action="/sign-in"><label>Invitation code<input type="password" name="code" autocomplete="current-password" required maxlength="128"></label>
 <button>Sign in and play</button></form>
 <p>Use a personal device. Access lasts up to 24 hours.</p>
 <a href="${sites.project}/#beta">Request an invitation</a> · <a href="${sites.atlas}/">Explore the Atlas</a>
 <script>document.forms[0].action='/sign-in'+location.hash</script>`)
}

export function account(until){
 return page('Offline play',`<p>Save the game only on a private device. Anyone using this browser profile can play offline until <time datetime="${new Date(until).toISOString()}"></time>. Sign out online to remove the copy sooner.</p>
 <button id="save">Save for offline play</button><p role="status"></p>
 <form method="post" action="/sign-out"><button>Sign out and remove copy</button></form>
 <p><a href="/">Return to the game</a></p>
 <script>
 const time=document.querySelector('time'),save=document.querySelector('#save'),statusLine=document.querySelector('[role=status]')
 time.textContent=new Date(time.dateTime).toLocaleString()
 save.onclick=async()=>{
  save.disabled=true
  statusLine.textContent='Saving Dallas…'
  try{
   await navigator.serviceWorker.register('/sw.js')
   const ready=await navigator.serviceWorker.ready
   const channel=new MessageChannel()
   const saved=new Promise(resolve=>channel.port1.onmessage=e=>resolve(e.data))
   ready.active.postMessage('save',[channel.port2])
   if(!await saved)throw Error()
   statusLine.textContent='Ready for offline play. Open Play in this browser.'
  }catch{statusLine.textContent='Could not save. Check your connection, session and available storage.'}
  finally{save.disabled=false}
 }
 </script>`)
}
