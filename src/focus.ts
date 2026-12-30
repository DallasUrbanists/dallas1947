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
