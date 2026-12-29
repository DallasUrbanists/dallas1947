"""Build the provisional outer stop register from rendered streets and test paths.
Python 3, shapely 2 and numpy. See docs/game-map.md for the export sequence.
"""
import sys, json, re
from pathlib import Path
import shapely as sh
import numpy as np
from shapely import LineString as L

P=Path(sys.argv[1])
def obj(f):return json.loads(f.read_bytes())
st={f['id']:f for f in obj(P/'rendered.json') if f['type']=='street'}
streets={k:L(f['paths'][0]) for k,f in st.items()}
routes={r['line']:r for f in ['runs.json','buses.json'] for r in obj(P/f)['routes']}
names=list(streets)
tree=sh.STRtree(list(streets.values()))
def clean(s):
 if s=='South Blvd':return 'South Boulevard'
 s=re.sub('^(Street near |[NSEW] |East |West |South |North )','',s)
 s=re.sub(' (Street|St|Avenue|Ave|Blvd|Rd|Dr|Pkwy|Ln|Ct|Road|Pl|Way)$','',s)
 return {'Mckee':'McKee','Mckinney':'McKinney','Mcmillan':'McMillan','2nd':'Second','7th':'Seventh','5th':'Fifth','Mccommas':'McCommas','Malcolm X':'Oakland'}.get(s,s)
def valid(s):
 return not re.search('Unnamed|approach|Unknown|Street near|Viaduct|Unidentified|[Ff]reeway|Exp[wy]|Rail|Street [0-9]|Martin Luther|Cesar|Malcolm X|Chavez| I-|[Rr]amp|IH [0-9]|R L Thornton|^Road|^Alley|[Ss]erv( |$)|Mlk |Robert B Cullum|John West|[Ff]wy|[Tt]ollway|DART|[Tt]rail|[Pp]arking|[Ll]ot |Trinity Groves|Klyde Warren|Harry Hines',s)
protected={'R11-051','bus-west-1','bus-south-13',*[k for k,f in st.items() if 'Viaduct' in f['name']]}
def candidates(r):
 out=[]
 for l in r['links']:
  if l.get('core') or l.get('rail') or 'Viaduct' in l['street'] or l['id'] in ('R11-051','bus-west-1','bus-south-13') or not valid(l['street']):continue
  g=L(l['points']);on=clean(l['street'])
  for j in tree.query(g,predicate='intersects'):
   key=names[j];cross=st[key]['name'];h=streets[key]
   if key in protected:continue
   # D35 shows a northward jog west of Edgefield. Keep its approach
   # descriptive until the connecting street name is established.
   if key=='bus-west-16' and on=='Walmsley':cross='western bend'
   if not valid(cross) or clean(cross).lower()==on.lower() or key==l['id'] or h.length<100:continue
   pt=g.intersection(h)
   if pt.geom_type!='Point':continue
   def tangent(line):
    t=line.project(pt)
    return np.subtract(line.interpolate(min(line.length,t+40)).coords[0],line.interpolate(max(0,t-40)).coords[0])
   a,b=tangent(g),tangent(h)
   if abs(np.dot(a,b))>.84*np.linalg.norm(a)*np.linalg.norm(b):continue
   m=g.project(pt)+l['start']
   if min(abs(m-p['centerlineFt']) for p in r['stops'])<380 or m<400 or m>r['links'][-1]['end']-400:continue
   out.append((round(m),on,clean(cross),l['id'],key))
 return sorted(set(out))

# D35 lists feeder transfer instructions, not exact pole locations. Match
# the named corridors to our route arms, independent of destination signs.
def evidence(a,b):
 pair={a,b}
 if 'Fitzhugh' in pair and pair.intersection({'Cole','Capitol','Ross','Bryan','Gaston','Columbia','Lindsley','Haskell','Second'}):
  return '43'
 if pair=={'Bishop','Seventh'}:return '42'
 if pair=={'Marlborough','Jefferson'}:return '45'
 if pair=={'Abrams','Gaston'}:return '50'
 if pair=={'Abrams','Llano'}:return '51'
 if pair=={'Fairview','Lindsley'} or pair=={'Fairview','Grand'}:return '46/55'
 return ''

def stop_rows(k,r):
 points=np.array(r['track'])
 track=L(points[:,:2])
 def station(m):
  l=next(l for l in r['links'] if l['start']<=m<=l['end'])
  g=L(l['points'])
  p=g.interpolate(max(0,m-l['start']))
  d=track.project(p)
  return l,round(d,2),track.interpolate(d)
 def weight(row):
  m,a,b,on,cross=row
  return (bool(evidence(a,b)),b in major,b in corridors and a in corridors,
          b in corridors,round(min(streets[cross].length,5000)/1000),b,a,cross)
 # Select stronger transfer candidates first, then the best remaining
 # intersections at least 520 ft apart. Never interpolate across a gap.
 chosen=[]
 for row in sorted(candidates(r),key=weight,reverse=True):
  m,a,b,on,cross=row
  if any(abs(m-i[0])<520 or (set((a,b))==set(i[1:3]) and abs(m-i[0])<1800) for i in chosen):continue
  link,d,p=station(m-65)
  if link.get('rail') or link['id'] in protected or link.get('core'):continue
  street=clean(link['street'])
  if street not in [a,b] or not valid(link['street']):continue
  if street==b:a,b=b,a
  chosen.append((m,a,b,d,link['id'],on,cross,p))
 rows=[]
 for m,a,b,d,link,on,cross,p in sorted(chosen):
  # Position-based keys stay independent of display names and list order.
  key='p%d_%d'%(round(p.x),round(p.y))
  rows.append([key,a+(' · ' if b=='western bend' else ' & ')+b,d,link,on,cross,evidence(a,b)])
 return rows

major=set('Mockingbird Knox Fitzhugh Hall Haskell Peak Henderson Ross Gaston Abrams Bishop Jefferson Beckley Zang Colorado Commerce Elm Grand Davis Hampton Fairview Tyler Edgefield Seventh Illinois Sylvan Latimer Corinth'.split())
corridors={clean(l['street']) for r in routes.values() for l in r['links'] if not l.get('core')}
register={k:dict(feet=round(r['feet'],2),rows=stop_rows(k,r)) for k,r in routes.items()}
# Independent visits keep their line identifiers even at shared platforms.
for k,row in register.items():
 assert row['rows'] and len({s[0] for s in row['rows']})==len(row['rows'])
 assert all(j[2]-i[2]>350 for i,j in zip(row['rows'],row['rows'][1:]))
print(len(register),'lines',sum(len(v['rows']) for v in register.values()),'outer visits')
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('roadmap/route-stops.json')
out.write_bytes(('{\n'+',\n'.join('  '+json.dumps(k)+': '+json.dumps(v,ensure_ascii=False) for k,v in register.items())+'\n}\n').encode())
