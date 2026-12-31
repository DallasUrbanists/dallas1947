const assert=require('node:assert/strict')
module.exports=state=>{
 const board=state(`(()=>{
  $("contents").innerHTML='<summary id="changeTitle"></summary><button id="changeTrip0"></button><button id="changeTrip1"></button>'
  let focused='',prevented=0
  const section={open:true,querySelector:s=>s==='summary'?title:first}
  function item(id,call=''){
   return Object.assign($(id),{id,focus(){focused=id},getAttribute:()=>call,closest:()=>section})
  }
  const title=item('changeTitle'),first=item('changeTrip0','new'),saved=item('changeTrip1','chosen')
  const contents=$('contents'),previous=contents.querySelectorAll
  contents.querySelectorAll=()=>[first,saved]
  function key(target,key,options={}){
   return boardKeys({target,key,preventDefault(){prevented++},...options})?focused:'native'
  }
  const values=[key(title,'ArrowDown'),key(first,'ArrowUp'),key(title,'ArrowDown',{altKey:true}),
    key(first,'Escape',{isComposing:true}),key(first,'Escape'),section.open,key(title,'ArrowDown'),prevented]
  focusAfterRefresh('changeTrip0','chosen')
  values.push(focused)
  focusAfterRefresh('changeTrip0','departed')
  values.push(focused)
  contents.querySelectorAll=previous
  return values
 })()`)
 assert.deepEqual(Array.from(board),['changeTrip0','changeTitle','native','native','changeTitle',false,'native',3,'changeTrip1','changeTitle'])
 console.log('Transfer disclosure keyboard controls, reordered departure and expired focus passed')
 const result=state(`(()=>{
  let focused='',prevented=0
  const list=$('serviceList'),input=$('serviceSearch')
  const item=id=>({id,focus(){focused=id},closest(s){return s==='[hidden]'?null:list}})
  list.id='serviceList'
  Object.assign(input,item('serviceSearch'))
  const rows=['a','b','c'].map(item)
  list.querySelectorAll=()=>rows
  function check(target,key,options={}){
   const handled=listKeys({key,target,preventDefault(){prevented++},...options})
   return handled?focused:'native'
  }
  return [check(input,'ArrowDown'),check(rows[0],'ArrowDown'),check(rows[1],'End'),
    check(rows[2],'Home'),check(rows[0],'ArrowUp'),check(input,'Home'),
    check(input,'ArrowDown',{isComposing:true}),check(rows[1],'ArrowDown',{altKey:true}),
    check(rows[1],'Tab'),prevented]
 })()`)
 assert.deepEqual(Array.from(result),['a','b','c','a','serviceSearch','native','native','native','native',5])
 console.log('Player Experience 09 · search focus, arrow keys, Home, End, native Tab, composition and modifiers passed')
}
