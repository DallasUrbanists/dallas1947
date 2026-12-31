// Run from repository root. Independent offline review, outside Pages.
import fs from 'node:fs'
import {stripTypeScriptTypes as strip} from 'node:module'
const read=p=>fs.readFileSync(p,'utf8')
const src=n=>strip(read('src/'+n+'.ts'))
const motion=src('motion'),world=src('world'),cast=strip(read('people/original.ts'))
const cut=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<i)throw Error(a);return s.slice(i,j)}
const base=motion.slice(0,motion.indexOf('function sample'))+cut(motion,'function world','\n')+'\n'
const sections=JSON.parse(read('model/sections.json')).B11.filter(r=>/^B11-(P16|X03)$/.test(r.id))
const facade=Function('STREET','entries',base+src('metric').split('function findAxis')[0]+src('landmark-mesh')+src('main-street')+`
 const g=buildMainStreetLandmark('Carson',entries,2)
 let a=g.next();while(!a.done)a=g.next()
 const {p,c}=a.value, [A,B]=entries[0].p.map(([x,z])=>metres({x,z}))
 const angle=Math.atan2(B.z-A.z,B.x-A.x),points=[],colors=[]
 for(let i=0;i<p.length;i+=9){
  const q=[]
  for(let j=i;j<i+9;j+=3){
   const x=p[j]-(A.x+B.x)/2,z=p[j+2]-(A.z+B.z)/2
   q.push(-x*cos(angle)-z*sin(angle),p[j+1]-.12,x*sin(angle)-z*cos(angle))
  }
  if(Math.min(q[1],q[4],q[7])>5||Math.max(q[2],q[5],q[8])< -3)continue
  points.push(...q.map(v=>+v.toFixed(4)));colors.push(...Array.from(c.slice(i,i+9),v=>+v.toFixed(3)))
 }
 return {p:points,c:colors}
`)(JSON.parse(read('transport/streets/street.json')),sections)
const pcc=Function('fs',cut(read('build.mjs'),'const glb=','const files=')+'return model')(fs)
const data={MH:JSON.parse(read("dist/mh.json")),PEOPLE:JSON.parse(read('model/people.cache')),PCC:pcc,facade}
const reviewFile=n=>read('people/'+n).trimEnd()+'\n\r\n'
const script='const {MH,PEOPLE,PCC,facade}='+JSON.stringify(data)+';\n'+base+world.split('function town')[0]+world.slice(world.indexOf('function sedan'))+'\n'+cast.split('// Window seats')[0]+'\n'+reviewFile('motion.js')+'\n'+reviewFile('figures.js')+'\n'+reviewFile('stage.js')
new Function(script)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/People_05.html',read('people/frame.html').trimEnd().concat('\r\n').replace('/*REVIEW*/',()=>script))
console.log('Carson facade triangles',facade.p.length/9)
