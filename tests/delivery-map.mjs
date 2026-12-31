import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
// Isolate first-open races without simulating the iframe's renderer.
const js=readFileSync('delivery/map.js','utf8').replace('/* map URL */','"/map"')
let calls=0,resolve,delay,tray
const env=vm.createContext({
 fetch:()=>{calls++;return new Promise(r=>{resolve=r})},
 AbortController,clearTimeout,setTimeout(fn,ms){if(ms===2400)delay=fn},
 queueMicrotask,gamePage:'game-map',mode:'foot',navigator:{connection:{saveData:true}},
 document:{createElement(){return {style:{},firstElementChild:{},querySelector:()=>({focus(){}}),append(b){this.retry=b},remove(){this.removed=true},focus(){}}}},
 atlasFrame:{srcdoc:''},atlasDialog:{open:true,setAttribute(k,v){this[k]=v},append(t){tray=t},addEventListener(){}}
})
vm.runInContext(js,env)
const valid={ok:true,text:async()=>'atlas:ready</html>'}
env.warmMap()
assert.equal(delay,undefined)
env.navigator.connection.saveData=false
env.warmMap()
delay()
let attempt=env.attachMap()
await env.attachMap()
assert.equal(calls,1)
env.atlasDialog.open=false
resolve(valid)
await attempt
assert.equal(env.atlasFrame.srcdoc,'')
env.atlasDialog.open=true
await env.attachMap()
assert.equal(calls,1)
assert.equal(env.atlasFrame.srcdoc,await valid.text())
await env.attachMap()
assert.equal(calls,1)
assert.equal(env.atlasDialog['aria-busy'],'true')
vm.runInContext('mapAttached=false;atlasFrame.srcdoc=""',env)
attempt=env.attachMap()
resolve({ok:false})
await attempt
assert.match(tray.firstElementChild.textContent,/unavailable/)
assert.equal(tray.retry.textContent,'Retry')
assert.equal(env.atlasFrame.srcdoc,'')
attempt=env.attachMap()
resolve({ok:true,text:async()=>'atlas:ready'})
await attempt
assert.equal(env.atlasFrame.srcdoc,'')
attempt=env.attachMap()
resolve(valid)
await attempt
assert.equal(env.atlasFrame.srcdoc,await valid.text())
console.log('Deferred map, data saver, shared fetch, early close, reopen, failure and retry passed')
