// Public projection of the Transportation 01 street register, 26 Dec 2026.
// Each reviewed interior key carries name, D08 sheets, flags and the *estimated*
// paving / left walk / right walk in feet. The game supplies the built widths.
// Flags: i inferred, u unknown, g later S-ROW group, n narrower-street estimate,
// o no opposing fronts, e envelope gap, a axis offset, x overlapping controls,
// t provisional transit envelope, s setback. These readings cannot certify a match.
const reviewed = new Map(`H/-1/-3,Young,47,igo,52,14,14
H/-1/-2,Wood,47,iga,52,14,14
H/-1/-1,Jackson,1 47,ig,52,14,14
H/-1/0,Commerce,1,ig,52,15,13
H/-1/1,Main,1,ig,52,15,13
H/-1/2,Elm,1,ig,52,14,14
H/-1/3,Pacific,1,igo,52,14,14
H/0/-3,Young,48,igo,52,14,14
H/0/-2,Wood,48,iga,52,14,14
H/0/-1,Jackson,2 48,ig,52,14,14
H/0/0,Commerce,2,ig,52,15,13
H/0/1,Main,2,ig,52,14,14
H/0/2,Elm,2,ig,52,14,14
H/0/3,Pacific,2,igo,52,14,14
H/1/-3,Young,48,igo,52,14,14
H/1/-2,Wood,48,iga,52,14,14
H/1/-1,Jackson,2 48,ig,52,14,14
H/1/0,Commerce,2,ig,52,15,13
H/1/1,Main,2,ig,52,15,13
H/1/2,Elm,2,ig,52,15,13
H/1/3,Pacific,2,igo,52,14,14
H/2/-3,Young,48,igo,52,14,14
H/2/-2,Wood,48,iga,52,14,14
H/2/-1,Jackson,2 48,ig,52,14,14
H/2/0,Commerce,2,ig,52,14.5,13.5
H/2/1,Main,2,ig,52,15,13
H/2/2,Elm,2,ig,52,14.5,13.5
H/2/3,Pacific,2,igo,52,14,14
H/3/-3,Young,49,uno,42,9,9
H/3/-2,Wood,49,inea,36,7,7
H/3/-1,Jackson,3 49,ine,36,6,8
H/3/0,Commerce,3,ig,52,15,13
H/3/1,Main,3,ig,52,15,13
H/3/2,Elm,3,ig,52,15,13
H/3/3,Pacific,3,igo,52,14,14
H/4/-3,Young,49 51,uno,42,8.75,9.25
H/4/-2,Wood,7 49 51,in,36,8,6
H/4/-1,Jackson,3 7 49,in,36,8,6
H/4/0,Commerce,3 7,ig,52,14.75,13.25
H/4/1,Main,3,ig,52,14.5,13.5
H/4/2,Elm,3,ig,52,15,13
H/4/3,Pacific,3,igo,52,14,14
H/5/-3,Young,49 51,uno,42,8.75,9.25
H/5/-2,Wood,7 49 51,in,36,8,6
H/5/-1,Jackson,3 7 49,in,36,8,6
H/5/0,Commerce,3 7,ig,52,13.75,14.25
H/5/1,Main,3,ig,52,14,14
H/5/2,Elm,3,ig,52,15,13
H/5/3,Pacific,3,igo,52,14,14
H/6/-3,Young,49 51,uno,42,8.75,9.25
H/6/-2,Wood,7 49 51,in,36,8,6
H/6/-1,Jackson,7 49,in,36,8.25,5.75
H/6/0,Commerce,7,ig,52,13,15
H/6/1,Main,4 7,ig,52,13,15
H/6/2,Elm,4,ig,52,13,15
H/6/3,Pacific,4,igo,52,14,14
H/7/-3,Young,51,uno,42,9,9
H/7/-2,Wood,7 51,in,36,8,6
H/7/-1,Jackson,7,in,36,7.5,6.5
H/7/0,Commerce,7,ig,52,13.5,14.5
H/7/1,Main,4 7,ig,52,12.5,15.5
H/7/2,Elm,4,ig,52,13,15
H/7/3,Pacific,4,igo,52,14,14
H/8/-3,Young,52,uno,42,9,9
H/8/-2,Wood,52,in,36,6,8
H/8/-1,Jackson,8 52,ine,36,6.5,7.5
H/8/0,Commerce,8,ig,52,13,15
H/8/1,Main,8,ig,52,13,15
H/8/2,Elm,8 9,ig,52,13,15
H/8/3,Pacific,9,igo,52,14,14
H/9/-3,Young,52,uno,42,9,9
H/9/-2,Wood,52,in,36,8,6
H/9/-1,Jackson,8 52,ine,36,7.5,6.5
H/9/0,Commerce,8,ig,52,13.5,14.5
H/9/1,Main,8,ig,52,13,15
H/9/2,Elm,8 9,ig,52,12.5,15.5
H/9/3,Pacific,9,igo,52,14,14
H/10/-3,Young,60,uno,42,9,9
H/10/-2,Wood,11 60,ine,36,7,7
H/10/-1,Jackson,11,ine,36,8,6
H/10/0,Commerce,11,ig,52,13,15
H/10/1,Main,11,ig,52,13,15
H/10/2,Elm,10 11,ige,52,14,14
H/10/3,Pacific,10,igo,52,14,14
H/11/-3,Young,15 60,uno,42,9,9
H/11/-2,Wood,11 15 60,ine,36,8,6
H/11/-1,Jackson,11,in,36,6,8
H/11/0,Commerce,11,ig,52,13.5,14.5
H/11/1,Main,11,ig,52,15,13
H/11/2,Elm,10 11,ige,52,14,14
H/11/3,Pacific,10,igo,52,14,14
H/12/-3,Young,15,uno,42,9,9
H/12/-2,Wood,15,inax,36,7,7
H/12/-1,Jackson,15,ine,36,7,7
H/12/0,Commerce,12 15,ig,52,14,14
H/12/1,Main,12,ig,52,12.5,15.5
H/12/2,Elm,12,ige,52,14,14
H/12/3,Pacific,12,igo,52,14,14
V/-1/-3,Houston,47,igo,52,14,14
V/-1/-2,Houston,47,igo,52,14,14
V/-1/-1,Houston,1,igo,52,14,14
V/-1/0,Houston,1,igo,52,14,14
V/-1/1,Houston,1,igo,52,14,14
V/-1/2,Houston,1,igo,52,14,14
V/-1/3,Houston,,igo,52,14,14
V/0/-3,Record,47 48,ige,52,15,13
V/0/-2,Record,47 48,ige,52,15,13
V/0/-1,Record,1 2,ig,52,13,15
V/0/0,Record,1 2,ig,52,13,15
V/0/1,Record,1 2,ig,52,15,13
V/0/2,Record,1 2,ig,52,14,14
V/0/3,Record,,igo,52,14,14
V/1/-3,Market,48,ig,52,13,15
V/1/-2,Market,48,ig,52,14,14
V/1/-1,Market,2,ig,52,13,15
V/1/0,Market,2,ig,52,15,13
V/1/1,Market,2,ig,52,15,13
V/1/2,Market,2,ig,52,14,14
V/1/3,Market,,igo,52,14,14
V/2/-3,Austin,48,ig,48,15,17
V/2/-2,Austin,48,ig,48,15,17
V/2/-1,Austin,2,ig,48,15,17
V/2/0,Austin,2,ig,48,16,16
V/2/1,Austin,2,ig,48,16.5,15.5
V/2/2,Austin,2,ig,48,16,16
V/2/3,Austin,,igo,48,16,16
V/3/-3,Lamar,48 49,in,52,15,13
V/3/-2,Lamar,48 49,in,52,15,13
V/3/-1,Lamar,2 3,in,52,13,15
V/3/0,Lamar,2 3,in,52,13,15
V/3/1,Lamar,2 3,ine,52,13.5,14.5
V/3/2,Lamar,2 3,ines,52,14,14
V/3/3,Lamar,,uno,52,14,14
V/4/-3,Poydras,49 51,in,32,6.75,6.25
V/4/-2,Poydras,7 49,in,32,5.75,7.25
V/4/-1,Poydras,3 7,in,32,7.75,5.25
V/4/0,Poydras,3,ine,32,7,6
V/4/1,Poydras,3,in,32,5.5,7.5
V/4/2,Poydras,3,in,32,5.5,7.5
V/4/3,Poydras,,uno,32,6.5,6.5
V/5/0,Martin,3,in,32,7.5,5.5
V/5/3,Martin,,uno,32,6.5,6.5
V/6/-1,Kendall,3 7,ina,21,4.25,4.75
V/6/0,Murphy,3 7,in,36,7.5,6.5
V/6/1,Murphy,3 4,in,36,7.5,6.5
V/6/2,Murphy,3 4,ina,36,7,7
V/6/3,Murphy,,uno,36,7,7
V/7/-3,Field,49 51,inea,36,6.75,7.25
V/7/-2,Field,7 49,ine,36,7.25,6.75
V/7/-1,Field,7,in,36,7,7
V/7/0,Field,7,in,36,7.5,6.5
V/7/1,Field,4,in,36,7,7
V/7/2,Field,4,ine,36,7,7
V/7/3,Field,,uno,36,7,7
V/8/-3,Akard,51 52,inea,36,7,7
V/8/-2,Akard,7 52,ina,42,9,9
V/8/-1,Akard,7 8,ina,42,8.5,9.5
V/8/0,Akard,7 8,ina,36,7,7
V/8/1,Akard,4 8,ina,36,6.5,7.5
V/8/2,Akard,4 9,ina,36,7,7
V/8/3,Akard,,uno,36,7,7
V/9/-3,Browder,52,inea,32,6.5,6.5
V/9/-2,Browder,52,ina,32,6,7
V/9/-1,Browder,8,ina,32,7,6
V/9/1,Stone,8,ina,28,6,6
V/9/3,Browder,,uno,32,6.5,6.5
V/10/-3,Ervay,52 60,ina,42,9,9
V/10/-2,Ervay,11 52,inat,40,8,7
V/10/-1,Ervay,8 11,int,40,6.5,8.5
V/10/0,Ervay,8 11,int,40,8,7
V/10/1,Ervay,8 11,in,42,9.5,8.5
V/10/2,Ervay,9 10,inet,40,7.5,7.5
V/10/3,Ervay,,unot,40,7.5,7.5
V/11/-3,St. Paul,60,inat,40,7.5,7.5
V/11/-2,St. Paul,11,int,40,8.5,6.5
V/11/-1,St. Paul,11,int,40,7.5,7.5
V/11/0,St. Paul,11,int,40,7,8
V/11/1,St. Paul,11,int,40,7,8
V/11/2,St. Paul,10,in,42,9,9
V/11/3,St. Paul,,unot,40,7.5,7.5
V/12/-3,Harwood,15,inax,42,9,9
V/12/-2,Harwood,11 15,inea,42,9,9
V/12/-1,Harwood,11 15,ina,40,7.5,7.5
V/12/0,Harwood,11 12,in,42,8,10
V/12/1,Harwood,11 12,in,42,8.5,9.5
V/12/2,Harwood,10 12,in,42,8,10
V/12/3,Harwood,,uno,42,9,9
V/13/-3,Pearl,15,uno,38,8.5,8.5
V/13/-2,Pearl,15,uno,38,8.5,8.5
V/13/-1,Pearl,15,uno,38,8.5,8.5
V/13/0,Pearl,12,uno,38,9,8
V/13/1,Pearl,12,uno,38,8.5,8.5
V/13/2,Pearl,12,uno,38,8.5,8.5
V/13/3,Pearl,,uno,38,8.5,8.5`.split('\n').map(line => {
  const [id,name,sheets,flags,paving,left,right] = line.split(',')
  return [id,{name,sheets,flags,paving:+paving,left:+left,right:+right}]
}))

// Keyed survey frame, in metres. Detect a shifted street even when widths survive.
const originalX = [ -85.5,0,85.5,171,257.5,337.5,425,501,580,707,814,948,1091,1236,1398 ]
const originalZ = [ -341,-264,-154,-81,0,85,170,255,340 ]
const feet = m => Math.round(m / .3048 * 100) / 100
const positive = v => Number.isFinite(v) && v > 0
const group = (name,children=[]) => ({name,children})
const status = (a,b) => a && b ? 'Built' : a || b ? 'Partly built' : 'Not started'
const streetName = name => name === 'Pacific' ? 'Pacific Avenue' :
  name === 'Stone' ? 'Stone Place' : name+' Street'

// Only use open intersecting approaches in a label. A closed crossing does not
// create a street. Combine adjoining pieces under the nearest real endpoints.
function span(segments,h,x,z){
  const segment = (i,j) => h ? segments['H/'+i+'/'+j] : segments['V/'+i+'/'+j]
  const axis = h ? x : z, strip = h ? z : x
  const crossing = i => {
    const names = [strip,strip-1].map(j => h ? segments['V/'+i+'/'+j] : segments['H/'+j+'/'+i])
      .filter(s=>s?.active).map(s=>s.name)
    return [...new Set(names)].join(' / ')
  }
  let a=axis, b=axis+1
  while(!crossing(a) && segment(a-1,strip)?.active)a--
  while(!crossing(b) && segment(b,strip)?.active)b++
  const label = (crossing(a)||'Grid '+a)+' to '+(crossing(b)||'grid '+b)
  return label+(b-a>1?' · part '+(axis-a+1)+' of '+(b-a):'')
}

function registration(flags){
  if(flags.includes('x'))return 'The projected building fronts overlap, so the street position is disputed.'
  if(flags.includes('o'))return 'The survey lacks paired building fronts here.'
  if(flags.includes('s'))return 'The corner setback alone cannot establish widening.'
  const issues=[]
  if(flags.includes('a'))issues.push('the centerline discrepancy exceeds roughly 16 ft')
  if(flags.includes('e'))issues.push('the width discrepancy exceeds roughly 10 ft')
  return issues.length ? 'Compared with surveyed frontages, '+issues.join(' and ')+'.' :
    'Frontages guide this position. The precise 1947 centerline remains open.'
}

// The reviewed list fixes the denominator when a previously tracked section
// disappears. New active interior IDs start unverified. Synthetic perimeter ties
// (both outer horizontal axes and the southern links) are outside this scope.
export function streets(read,observations){
  const {x:xs,z:zs,segments}=JSON.parse(read('transport/streets/street.json'))
  const ids=new Set(reviewed.keys())
  for(const [id,s] of Object.entries(segments)){
    const [dir,,z]=id.split('/')
    if(s.active && z!=='-4' && !(dir==='H' && z==='4'))ids.add(id)
  }
  const roads=new Map(), index=new Map()
  for(const r of observations)for(const id of r.segments){
    if(!ids.has(id))throw Error('Unknown model link '+id+' on '+r.id)
    if(!index.has(id))index.set(id,[])
    index.get(id).push(r)
  }
  for(const id of ids){
    const [dir,sx,sz]=id.split('/')
    const x=+sx, z=+sz, h=dir==='H', s=segments[id], ref=reviewed.get(id)
    const name=s?.name||ref.name
    if(!roads.has(name))roads.set(name,group(streetName(name),
      ['Existence','Alignment','Right-of-way width','Pavement width','Sidewalk width'].map(t=>group(t))))
    const [existence,alignment,row,pavement,walks]=roads.get(name).children
    const label=span(segments,h,x,z)
    const traces=(index.get(id)||[]).filter(t=>!s||s.name===ref?.name)
    const add=(parent,kind,evidence,build,detail,goal,source,value=null,review='pending')=>{
      const reading=known&&confidence==='Inferred'?(kind==='paving'?ref.paving:kind==='walks'?[ref.left,ref.right]:null):null
      parent.children.push({name:label,key:'street/'+kind+'/'+id,evidence,build,review,reading,links:traces.map(t=>t.id),value,
        phase:2,goal,record:[source+' · '+id,detail]})
    }

    const x1=x+Number(h), z1=z+Number(!h)
    const length=h?xs[x1]-xs[x]:zs[z1]-zs[z]
    const positioned=!!s?.active && [xs[x],xs[x1],zs[z],zs[z1]].every(Number.isFinite) && positive(length)
    const known=ref && (!s || s.name===ref.name) && xs[x]===originalX[x+1] && xs[x1]===originalX[x1+1]
      && zs[z]===originalZ[z+4] && zs[z1]===originalZ[z1+4]
    const flags=known?ref.flags:''
    const sheets=known && ref.sheets ? 'D08 · '+(ref.sheets.includes(' ')?'sheets ':'sheet ')+ref.sheets.replaceAll(' ',', ') : ''
    const location=sheets||'Game grid'
    const source=known?(sheets?sheets+' · ':'')+'D288, p. 26 · S-ROW':'Game grid'
    const confidence=flags.includes('i')?'Inferred':'Unknown'
    const stale='The segment changed or lacks a reviewed estimate.'
    const basis=flags.includes('g')?'The estimate uses the wider street pattern.':'The estimate uses the narrower street pattern.'
    const cl=positioned && positive(s.cl), cr=positioned && positive(s.cr)
    const paved=cl && cr ? feet(s.cl+s.cr) : null
    const left=cl && Number.isFinite(s.pl) && s.pl>s.cl ? feet(s.pl-s.cl) : null
    const right=cr && Number.isFinite(s.pr) && s.pr>s.cr ? feet(s.pr-s.cr) : null
    // Legal right-of-way and curb positions are independent claims.
    const rowLeft=positioned&&positive(s.pl),rowRight=positioned&&positive(s.pr)
    const total=rowLeft&&rowRight?feet(s.pl+s.pr):null
    const sameTotal=known&&total===ref.paving+ref.left+ref.right
    const samePaving=known && (!paved || paved===ref.paving)
    const sameWalks=known && (!left || left===ref.left) && (!right || right===ref.right)
    const side=(name,width)=>name+' '+(width?width+' ft':'unbuilt')

    const witnesses=traces.map(t=>t.note).join(' ')
    const support=traces.length?(traces.some(t=>t.evidence==='Unknown')?'Unknown':traces.every(t=>t.evidence==='Probable')?'Probable':'Inferred'):'Unknown'
    const citations=traces.length?'D08 · sheets '+[...new Set(traces.flatMap(t=>t.sheets))].join(', ')+' · survey '+traces.map(t=>t.id).join(', '):location
    add(existence,'existence',support,positioned?'Built':'Not started',
      (witnesses||'This modeled stretch has no matching surveyed street observation yet.')+' '+(positioned?'The game includes this segment.':'The model omits this segment.'),
      'Review the street name, endpoints and period of public use independently of its width.',citations,null,
      known&&positioned&&support==='Probable'?'match':'pending')
    add(row,'row',sameTotal?confidence:'Unknown',status(rowLeft,rowRight),
      (total?'The modeled street envelope spans '+total+' ft. ':'The full modeled envelope is unavailable. ')+
      'A space between building fronts cannot establish the legal right of way.',
      'Check the dedication plat and subsequent widening or vacation ordinances for both property lines.',source,total?total+' ft':null)
    add(pavement,'paving',samePaving?confidence:'Unknown',status(cl,cr),
      (paved?'The game models '+paved+' ft curb to curb.':'No full paving width is built.')+' '+
      (samePaving?basis+' The 1962 study cannot verify 1947 curb lines.':stale),
      'Check curb ordinances, widening dates and the D14 paving plans for this stretch.',source,paved?paved+' ft':null)
    add(walks,'walks',sameWalks?confidence:'Unknown',status(left,right),
      'Modeled widths are '+side(h?'north':'west',left)+' and '+side(h?'south':'east',right)+'. '+
      (sameWalks?'These are full sidewalk widths. The 1947 curb positions remain unverified.':stale),
      'Locate both curb lines in a dated survey and compare each side with the building fronts.',source,left&&right?left+' / '+right+' ft':null)
    add(alignment,'alignment',known&&flags.includes('x')?'Disputed':traces.length?'Inferred':'Unknown',
      positioned?'Built':'Not started',
      (positioned?'This straightened game segment runs '+Math.round(length/.3048)+' ft. ':'This segment is absent from the active grid. ')+
      (known?registration(flags):stale)+(traces.length?' The map line locates a street between blocks. It has no measured centerline or width.':''),
      flags.includes('x')?'Resolve the conflicting block positions before adjusting the centerline.':
        flags.includes('t')?'Verify the provisional transit alignment and curb line with a dated city survey.':
        'Check the game alignment against dated survey ties and a 1947 street plan.',citations)
  }
  return group('Streets & sidewalks',[...roads.values()].sort((a,b)=>a.name.localeCompare(b.name,'en')))
}
