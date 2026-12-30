// Exercise the actual search functions in a packaged build, independent of
// DOM layout and GPU timing. Include empty, broad and narrow matches.
module.exports=state=>{
 const run=state(`()=>{
  let count=0
  for(const q of ['','m','ma','main','fair park','skillerns','magnolia','union terminal']){
   count+=placeMatch(q).length+transitMatches('',q).length
  }
  return count
 }`)
 for(let i=0;i<10;i++)run()
 const samples=[]
 let count=0
 for(let i=0;i<100;i++){
  const start=performance.now()
  count=run()
  samples.push(performance.now()-start)
 }
 samples.sort((a,b)=>a-b)
 console.log('Eight paired place and service queries per batch · 100 warm batches · matches',count,'median ms',samples[49].toFixed(2),'p95 ms',samples[94].toFixed(2))
}
