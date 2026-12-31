import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
// Isolate first-open races without loading the native renderer.
const js=readFileSync('delivery/map.js','utf8').replace('/* map URL */','"/map.js"').replace('import(', 'loadModule(')
let calls=0,resolve,delay,tray
const env=vm.createContext({
 loadModule:()=>{calls++;return new Promise(r=>{resolve=r})},
 AbortController,clearTimeout,setTimeout(fn,ms){if(ms===2400)delay=fn},
 queueMicrotask,gamePage:'game-map',mode:'foot',navigator:{connection:{saveData:true}},
 document:{createElement(){return {style:{},firstElementChild:{},querySelector:()=>({focus(){}}),append(b){this.retry=b},remove(){this.removed=true},focus(){}}}},
 gameMap:null,mapHost:{},onGameAction(){},mountGameMap(){},console:{warn(){}}, mapDialog:{open:true,setAttribute(k,v){this[k]=v},append(t){tray=t},addEventListener(){}}
})
vm.runInContext(js,env)
const valid={createGameMap:()=>({update(){}})}
env.warmMap()
assert.equal(delay,undefined)
env.navigator.connection.saveData=false
env.warmMap()
delay()
let attempt=env.attachMap()
await env.attachMap()
assert.equal(calls,1)
env.mapDialog.open=false
resolve(valid)
await attempt
assert.equal(env.gameMap,null)
env.mapDialog.open=true
await env.attachMap()
assert.equal(calls,1)
assert.equal(typeof env.gameMap.update,'function')
await env.attachMap()
assert.equal(calls,1)
assert(tray.removed)
vm.runInContext('gameMap=null;mapFetch=null',env)
attempt=env.attachMap()
resolve({ok:false})
await attempt
assert.match(tray.firstElementChild.textContent,/unavailable/)
assert.equal(tray.retry.textContent,'Retry')
assert.equal(env.gameMap,null)
attempt=env.attachMap()
resolve({createGameMap:null})
await attempt
assert.equal(env.gameMap,null)
attempt=env.attachMap()
resolve(valid)
await attempt
assert.equal(typeof env.gameMap.update,'function')
console.log('Deferred map, data saver, shared fetch, early close, reopen, failure and retry passed')
