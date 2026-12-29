"""Independent checks for the Phase 0 handoff. No automatic snapping or joining."""
import csv
from collections import Counter
import shapely as sh

def audit(directory,lines,areas,cells,structures,footprints,identifiers,geo,review):
    names=list(lines)
    shapes=list(lines.values())
    index=sh.STRtree(shapes)
    ends=Counter()
    near_duplicates=[]
    # Topological screen only. No grade/interchange inference from ink.
    with (directory/'street-ends.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(['street','end','east_ft','south_ft','proximity','nearby','nearest_ft','cells'])
        for i,g in enumerate(shapes):
            for k in (0,-1):
                p=sh.Point(g.coords[k])
                nearby=sorted((p.distance(shapes[j]),names[j]) for j in index.query(p,predicate='dwithin',distance=80) if i!=j)
                touch=[(a,n) for a,n in nearby if a<=1]
                category='contact' if touch else 'near' if nearby else 'open'
                ends[category]+=1
                hits=areas.query(p,predicate='intersects')
                if not touch:
                    for h in hits:cells[h]['ends']+=1
                w.writerow([names[i],'first' if not k else 'last',round(p.x,1),round(p.y,1),category,
                            ' '.join(n for a,n in (touch or nearby[:2])),round(nearby[0][0],2) if nearby else '',
                            ' '.join(sorted(cells[h]['id'] for h in hits))])
            for j in sorted(index.query(g,predicate='dwithin',distance=8)):
                if i>=j:continue
                shorter,longer=sorted((g,shapes[j]),key=lambda p:p.length)
                shared=shorter.intersection(longer.buffer(8)).length
                if shared>40 and shared>.8*shorter.length:
                    near_duplicates.append((names[i],names[j],round(shared)))
    with (directory/'line-overlaps.csv').open('w',newline='',encoding='utf8') as f:
        w=csv.writer(f);w.writerow(['a','b','within_8_ft']);w.writerows(near_duplicates)
    tree=sh.STRtree(footprints)
    overlaps=[]
    rails=[]
    for i,g in enumerate(footprints):
        for j in sorted(tree.query(g,predicate='intersects')):
            if j<=i:continue
            area=g.intersection(footprints[j]).area
            if area>10:overlaps.append((identifiers[i],identifiers[j],round(area,1)))
    for r in geo:
        if r['kind']!='rail' or r['shape']!='line':continue
        g=sh.LineString(r['points'])
        for j in sorted(tree.query(g,predicate='intersects')):
            length=g.intersection(footprints[j]).length
            if length>1:rails.append((r['id'],identifiers[j],round(length,1)))
    for file,header,records in [('footprint-overlaps','a b overlap_sqft',overlaps),('rail-conflicts','rail section length_ft',rails)]:
        with (directory/(file+'.csv')).open('w',newline='',encoding='utf8') as f:
            w=csv.writer(f);w.writerow(header.split());w.writerows(records)
    # The keys are independent required checks. No percentage inferred from
    # number of traces, their total length, or a non-empty image tile.
    requirements=['sources','streets','passages','freeways','rail','nature','buildings','validation']
    accepted=Counter()
    assert set(review['cells'])<={c['id'] for c in cells}
    for c in cells:
        signed=review['cells'].get(c['id'],{})
        assert set(signed)<=set(requirements)
        for layer,entry in signed.items():
            assert entry['reviewer'] and entry['date'] and entry['sources'] and entry['scope']
        c['reviewed']=list(signed)
        street=all(k in signed for k in requirements[:4])
        network=street and all(k in signed for k in requirements[4:6])
        if street:assert c['held']==0 and not c['connectors']
        if 'validation' in signed:
            assert network and 'buildings' in signed and not c['warnings']
            c['status']='verified'
        elif network:c['status']='network'
        elif street:c['status']='street'
        elif 'buildings' in signed:c['status']='builtSurvey'
        for k,ok in [('streets',street),('network',network),('buildings','buildings' in signed),('validated','validation' in signed)]:
            if ok:accepted[k]+=c['area']
    total=sum(c['area'] for c in cells)
    pct={k+'Pct':round(100*accepted[k]/total,3) for k in ['streets','network','buildings','validated']}
    return dict(**pct,openEnds=ends['open'],nearEnds=ends['near'],touches=ends['contact'],similar=len(near_duplicates),
                overlaps=len(overlaps),railConflicts=len(rails),aerials=len(structures.get('additional',[])))

