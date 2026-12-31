// A list index may now belong to another departure. Restore the scheduled
// call or its heading instead of moving focus onto an unrelated action.
function focusedCall(){
 return document.activeElement?.getAttribute?.('data-call')||''
}
function focusAfterRefresh(id,call){
 if(!id)return
 let target=$(id)
 if(call&&target?.getAttribute?.('data-call')!==call){
  target=Array.from($('contents').querySelectorAll?.('[data-call]')||[])
   .find((b:any)=>b.getAttribute('data-call')===call)
  if(!target)target=$(id.startsWith('placeTrip')?'placeBoardTitle':id.startsWith('directTrip')?'directTitle':id.startsWith('changeTrip')?'changeTitle':'close')
 }
 if(target&&!target.disabled&&target!==document.activeElement){
  target.focus({preventScroll:true})
  if(call)target.scrollIntoView?.({block:'nearest',inline:'nearest'})
 }
}
function boardKeys(e){
 if(e.defaultPrevented||e.isComposing||!e.target?.closest||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return false
 const section=e.target.closest('details.placeBoard')
 if(!section?.open)return false
 const title=section.querySelector('summary')
 const first=section.querySelector('button')
 if(e.key==='Escape'){section.open=false;title.focus()}
 else if(e.key==='ArrowDown'&&e.target===title&&first)first.focus()
 else if(e.key==='ArrowUp'&&e.target===first)title.focus()
 else return false
 e.preventDefault()
 return true
}

// Supplement native Tab order without taking arrow keys from editable controls.
function listKeys(e){
 if(e.isComposing||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return false
 const target=e.target
 const keys=['ArrowDown','ArrowUp','Home','End']
 if(!keys.includes(e.key)||!target?.closest)return false
 const search=target.id==='serviceSearch'||target.id==='searchCity'
 const container=search?$(target.id==='serviceSearch'?'serviceList':'cityResults'):
  target.closest('#serviceList,#cityResults,#serviceTimes,.navList,.experienceGrid,.nextCalls')
 if(!container||container.hidden)return false
 if(search&&e.key!=='ArrowDown')return false
 const rows=[...container.querySelectorAll('button:not([disabled])')].filter(b=>!b.closest('[hidden]'))
 if(!rows.length)return false
 const i=rows.indexOf(target)
 if(!search&&i===-1)return false
 const up=e.key==='ArrowUp'
 const first=container.id==='serviceList'?$('serviceSearch'):container.id==='cityResults'?$('searchCity'):null
 const button=up&&i===0&&first?first:rows[e.key==='Home'?0:e.key==='End'?rows.length-1:clamp(i+(up?-1:1),0,rows.length-1)]
 e.preventDefault()
 button.focus({preventScroll:true})
 button.scrollIntoView?.({block:'nearest',inline:'nearest'})
 return true
}
