// Temporal deltas wrap in 16 bits. Group low and high bytes per frame.
// The browser gets the exact same signed coordinate stream as the offline bake.
export function decodePoses(samples){
 let previous
 return samples.map(sample=>{
  const bytes=atob(sample),n=bytes.length/2
  if(!Number.isInteger(n)||!n||(previous&&previous.length!==n))throw Error('Invalid pose length')
  const result=new Int16Array(n)
  for(let i=0;i<n;i++){
   const delta=bytes.charCodeAt(i)|(bytes.charCodeAt(i+n)<<8)
   result[i]=delta+(previous?previous[i]:0)
  }
  previous=result
  return result
 })
}

export function encodePoses(samples){
 let previous
 const encoded=samples.map(s=>{
  const b=Buffer.from(s,'base64'),n=b.length/2,d=Buffer.alloc(b.length)
  for(let i=0;i<n;i++){
   const delta=b.readInt16LE(i*2)-(previous?previous.readInt16LE(i*2):0)
   d[i]=delta;d[i+n]=delta>>8
  }
  previous=b
  return d.toString('base64')
 })
 decodePoses(encoded).forEach((value,i)=>{
  if(Buffer.from(value.buffer).toString('base64')!==samples[i])throw Error('Animation byte mismatch')
 })
 return encoded
}
