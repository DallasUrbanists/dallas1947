"""D301 pilot, coordinates picked on print_study's 6-foot mosaic.
Run from repo root with the private mosaic directory. Each control is a
printed junction or bend, NOT a modern street selected for its existence.
"""
import json, math, sys, statistics
from pathlib import Path
import numpy as np
from shapely.geometry import LineString, Point, box
from east_dallas import RUNS

ROOT=Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((ROOT/(name+'.json')).read_bytes())

# Source positions in pixels relative to the three inspection windows.
# Explicit shared vertices preserve the printed street topology.
DT={
 'Elm':[(170,300),(262,279),(382,253),(525,221),(587,208),(660,192),(745,173),(830,155)],
 'Main':[(178,352),(276,330),(403,301),(535,271),(606,255),(675,240),(759,222),(837,204)],
 'Commerce':[(179,408),(295,381),(418,353),(487,338),(547,325),(621,308),(692,292),(775,273),(840,259)],
 'Block 49 frontage':[(242,220),(262,279),(276,330),(295,381),(318,408)],
 'Crowdus':[(513,176),(525,221),(535,271),(547,325),(560,375),(576,435)],
 'Walton':[(649,149),(660,192),(675,240),(692,292),(706,343)],
 'Bopp':[(732,131),(745,173),(759,222),(775,273),(787,325)],
 'Indiana':[(435,195),(513,176),(576,163),(649,149),(732,131)],
 'Henry':[(487,338),(499,387),(515,451)],
 'Canton':[(318,408),(379,409),(426,407),(499,387),(560,375),(632,359),(706,343),(787,325)],
 'Taylor':[(515,451),(576,435),(650,420),(722,404)],
 'Monument':[(382,253),(435,195)]
}
# Central Dallas. D301 sheets 4 and 8. The seam follows the rail alignment.
# Leave unresolved approaches on either side of blank paper separate.
CE={
 'Fitzhugh':[(206,289),(251,307),(306,325),(371,349),(445,377),(522,406),(622,425),(674,436),(753,516)],
 'Cole':[(415,247),(371,349),(318,474),(260,604),(220,702)],
 'McKinney':[(488,275),(445,377),(392,500),(335,634),(282,753)],
 'Travis':[(348,225),(306,325),(251,450),(196,579),(151,670)],
 'Buena Vista':[(291,205),(251,307),(198,432),(145,560),(100,650)],
 'Elizabeth':[(198,432),(251,450),(318,474),(392,500),(450,520)],
 'Cambrick':[(88,540),(145,560),(196,579),(260,604),(335,634),(406,663)],
 'Haskell':[(34,624),(100,650),(151,670),(220,702),(282,753),(333,798),(475,966),(524,1008),(596,1082),(724,1205)],
 'Blackburn':[(32,641),(93,700),(173,749),(258,835),(320,889)],
 'Peak':[(518,849),(550,880),(596,924),(657,976),(737,1058)],
 'Capitol':[(380,1122),(475,1052),(524,1008),(596,924),(682,844),(787,746)],
 'Thomas':[(138,1469),(248,1368),(300,1311),(337,1277)],
 'Hall':[(127,1139),(189,1197),(248,1254),(300,1311),(345,1357),(461,1459),(510,1506),(616,1608),(718,1710)],
 'Munger':[(165,1700),(233,1639),(310,1577),(354,1540)],
 'Ross west':[(147,1944),(235,1854),(313,1780),(372,1730)],
 'Ross east':[(395,1711),(437,1670),(510,1601),(602,1516),(711,1410)],
 'San Jacinto west':[(260,1970),(309,1922),(376,1851)],
 'San Jacinto east':[(404,1823),(447,1784),(534,1701),(616,1620),(698,1545)],
 'Central Track':[(522,406),(477,506),(406,663),(333,834),(320,889),(319,983),(327,1053),(337,1277),(345,1357),(365,1535),(382,1723),(390,1840)]
}
# D301/4. Crossings indexed along each printed face, matched to independent
# D444 controls from the prior East Dallas study only after tracing.
JE={
 'Gaston':[(91,374),(197,271),(279,195),(359,114),(428,49)],
 'Junius':[(79,482),(177,390),(248,320),(332,245),(416,166),(490,94)],
 'Worth':[(118,525),(218,433),(291,363),(372,285),(456,206)],
 'Tremont':[(260,475),(333,406),(414,328),(497,248)],
 'Victor':[(377,449),(457,371),(540,291)],
 'Fitzhugh':[(135,210),(197,271),(248,320),(291,363),(333,406),(377,449),(444,518)],
 'Collett':[(225,141),(279,195),(332,245),(372,285),(414,328),(457,371),(520,434)],
 'Munger':[(300,58),(359,114),(416,166),(456,206),(497,248),(540,291)],
 'Prairie':[(177,390),(218,433),(260,475)]
}

# Manually paired controls from D104 / D444 / D457. Translate the paper
# locally before comparing. Never displace the atlas or the survey.
def ties():
    r={i['name']:i['points'] for i in read('trace-recovery') if i['group']=='east'}
    dt={DT[n][i]:r[n][j] for n in ['Elm','Main','Commerce']
        for i,j in [(DT[n].index(p),r[n].index(q)) for k in ['Crowdus','Walton','Bopp']
                    for p in set(DT[k])&set(DT[n]) for q in r[k] if q in r[n]]}
    je={next(iter(set(JE[n])&set(JE[k]))):list(q)
        for n in ['Gaston','Junius','Worth','Tremont','Victor']
        for k in ['Fitzhugh','Collett','Munger']
        for q in set(RUNS[n][1])&set(RUNS[k][1])}
    # Northwest side of the railway, outside the interchange.
    ce={(371,349):[2264,-14173],(445,377):[2707,-14042],(306,325):[1859,-14393],
        (260,604):[1593,-12666],(335,634):[2008,-12474],(300,1311):[1852,-7947],
        (251,307):[1520,-14493],(198,432):[1222,-13768],(251,450):[1534,-13626],
        (318,474):[1936,-13443],(392,500):[2357,-13255],(145,560):[868,-12994],
        (196,579):[1186,-12849],(100,650):[619,-12327],(151,670):[897,-12201],
        (220,702):[1296,-12023],(524,1008):[3020,-9922],(248,1254):[1597,-8196]}
    return dt,je,ce

def lines():
    from collections import defaultdict
    index=defaultdict(list)
    for oid,_,name,kind,_,_,parts,*rest in read('phase0')['roads']+read('road-review')['extra']:
        words=name.split()
        if not words or kind=='HIGHWAY' or set(words)&{'RAMP','SERV','ACRD','CONN','EXPY','FWY'}:continue
        if words[0] in ('N','S','E','W'):words=words[1:]
        for f in parts:
            if len(f)<4 or not (-1000<f[0]<15000 and -18000<f[1]<500):continue
            index[' '.join(words[:-1])].append((oid,LineString(zip(f[::2],f[1::2]))))
    return index

def local(q,controls,skip=None):
    # Interpolate observed registration offsets, never distant street positions.
    near=sorted((math.dist(p,q),p) for p in controls if p!=skip)[:4]
    weights=[1/max(1,d)**2 for d,p in near]
    return [round(q[k]+sum((controls[p][k]-p[k])*w for w,(d,p) in zip(weights,near))/sum(weights)) for k in (0,1)]

def generate(directory):
    ink=np.load(directory/'ink.npy',mmap_mode='r')
    sheet=np.load(directory/'sheet.npy',mmap_mode='r')
    roads=lines()
    groups=[]
    for title,(x,y,w,h),runs,tie in zip(['Downtown to Deep Ellum','Junius Heights','Central Expressway'],
            [(1800,-3900,5100,3300),(8100,-9900,5100,3600),(0,-15900,4800,12000)],
            [DT,JE,CE],ties()):
        def world(p):return (x+6*p[0],y+6*p[1])
        controls={world(p):v for p,v in tie.items()}
        # Central has a physical sheet break. Do not warp the southern
        # approach by the north sheet offset.
        def adjust(q,skip=None):
            if runs is CE and q[1]>-7500:return list(q)
            return local(q,controls,skip)
        def rms(fn):
            return round(math.sqrt(statistics.mean(math.dist(fn(p),v)**2 for p,v in controls.items())))
        rows=[]
        from collections import Counter
        shared=Counter(world(p) for ps in runs.values() for p in ps)
        for name,ps in runs.items():
            raw=[world(p) for p in ps]
            corrected=[adjust(q) for q in raw]
            ids=set()
            # Match each vertex only along an already read, same-name run.
            # Keep intersections shared and reject displaced/angled candidates.
            for i,q in enumerate(raw):
                if shared[q]>1 or name.startswith(('Ross','San Jacinto')):continue
                a,b=corrected[max(0,i-1)],corrected[min(i+1,len(ps)-1)]
                dx,dy=b[0]-a[0],b[1]-a[1]
                pt=Point(corrected[i])
                hits=[]
                for oid,line in roads[name.upper()]:
                    if line.distance(pt)>45:continue
                    l=line.project(pt)
                    c,d=line.interpolate(max(0,l-8)),line.interpolate(min(line.length,l+8))
                    if abs(dx*(d.x-c.x)+dy*(d.y-c.y))<.95*math.hypot(dx,dy)*c.distance(d):continue
                    hit=line.interpolate(l)
                    hits.append((pt.distance(hit),oid,[round(hit.x),round(hit.y)]))
                if hits:
                    _,oid,corrected[i]=min(hits)
                    ids.add(oid)
            # Reuse earlier two-date study runs only within their traced reach.
            final=corrected
            prior='D301 presumption'
            if runs is DT and name in ('Elm','Main','Commerce','Crowdus','Walton','Bopp','Indiana','Henry','Taylor','Monument'):
                pts=next(i['points'] for i in read('trace-recovery') if i['group']=='east' and i['name']==name)
                prior='D290 / D301 with prior East approach controls'
                if name in ('Elm','Main','Commerce'):
                    pts=corrected[:2]+[p for p in pts if p[0]<=corrected[-1][0]-60]+[corrected[-1]]
                if name=='Crowdus':pts=pts+[[5126,-1863],[5180,-1560]]
                final=pts
            if runs is DT and name=='Canton':
                prior='D290 / D301 southern frontage'
                final=next(i['points'] for i in read('trace-recovery') if i['group']=='east' and i['name']==name)
                final=[corrected[0]]+final[1:-1]
            if runs is DT and name=='Monument':
                final=pts[:-1]
            if runs is JE:
                prior='D290 / D301 with residential controls'
                # Keep the unpaired printed extensions as provisional.
                fit={world(point):anchor for point,anchor in [((177,390),[9265,-7475]),((218,433),[9497,-7232]),((260,475),[9750,-6965])]}
                final=[fit.get(q,v) for q,v in zip(raw,corrected)]
            if runs is CE and name.startswith(('Ross','San Jacinto')):
                prior='D301 approach only. Blank seam left open'

            rail=name=='Central Track'
            if rail:
                prior="D290 / D104 alignment and D43 removal chronology"
                path=next(i for i in read('geo-study')['features'] if i['id']=='geo-central-track')
                final=[list(map(round,p)) for p in LineString(path['points']).intersection(
                     box(0,-13464,4800,-4860)).coords]
            # Sample along each print path. Paired dark edges are a screening
            # diagnostic only. Text and enumeration lines also give responses.
            line=LineString(raw)
            samples=[]
            plates=set()
            for t in range(12,int(line.length)-12,24):
                p=line.interpolate(t)
                a,b=line.interpolate(t-9),line.interpolate(t+9)
                u,v=round((p.x+36000)/6),round((p.y+48000)/6)
                plates.add(int(sheet[v,u]))
                def edge(sign):
                    return min(ink[round(v+(b.x-a.x)*sign*i/18),round(u-(b.y-a.y)*sign*i/18)] for i in range(3,17))<140
                samples.append(edge(-1) and edge(1))
            paired=round(100*sum(samples)/len(samples))
            rows.append(dict(prior=prior,name=name,raw=raw,fit=corrected,final=final,rail=rail,
                             gis=sorted(ids),ties=sum(q in controls for q in raw),edges=paired,
                             plates=sorted(plates-{0})))
        groups.append(dict(title=title,box=[x,y,w,h],runs=rows,controls=len(controls),
                          before=rms(lambda q:q),after=rms(lambda q:adjust(q,q)),
                          evidence=[[q,v] for q,v in controls.items()]))
    return groups

if __name__=='__main__':
    data=generate(Path(sys.argv[1]))
    for g in data:
        print(g['title'],len(g['runs']),g['controls'],g['before'],g['after'],
              [(r['name'],len(r['gis'])) for r in g['runs']])
    (ROOT/'census-pilot.json').write_bytes((json.dumps(data,separators=(',',':'))+'\n').encode())

