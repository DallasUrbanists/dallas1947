const assert=require('node:assert/strict')
module.exports=state=>{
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
