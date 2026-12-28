"""Verify an assembled study. Run after coverage.py with its private output directory."""
from pathlib import Path
import sys,csv
from collections import Counter
from surface import get

root=Path(sys.argv[1])
def rows(name):
    with (root/(name+'.csv')).open(encoding='utf8') as f:
        return list(csv.DictReader(f))

data=get('coverage')
s=data['summary']
grid=data['cells']
roads=get('phase0')['roads']+get('road-review')['extra']
assert data['asOf']=='1947-03-02' and data['size']==2640
assert len(grid)==len(set(c['id'] for c in grid))==495
assert len(data['districts'])==16
assert abs(sum(c['area'] for c in grid)/5280**2-get('phase0')['stats']['sqmi'])<.00001
assert s['decided']+s['held']==s['objects']==41599
assert s['covered']==len(data['links'])
assert s['setAside']==3937
assert s['intrusions']==s['overlaps']==s['railConflicts']==s['similar']==0
assert s['complete']==0 and not any(c['reviewed'] for c in grid)
assert len(data['clusters'])==s['groups']
connectors=[oid for g in data['clusters'].values() for oid in g]
assert len(connectors)==len(set(connectors))==872
assert not set(connectors)&set(map(int,data['links']))
for t in ('intrusions','rail-conflicts','footprint-overlaps','line-overlaps'):
    assert not rows(t)
studied=rows('street-decisions')
assert len(studied)==len(roads)==len(set(r['fragment'] for r in studied))
assert len(set(r['object'] for r in studied))==s['objects']
for i,r in enumerate(studied):
    assert str(roads[i][0])==r['object']
    assert r['decision'] in ['held','removed','matched']
    assert bool(r['alternate_lines'])==(r['decision']=='matched')
    assert not (r['scope']=='Park Cities' and r['cells'])
for c in grid:
    assert 0<=c['print']<=100 and c['area']>0
    assert c['ids']==len(c.get('roadRows',[]))==c['matched']+c['held']+c['removed']
    assert all(c['id'] in studied[i]['cells'].split() for i in c.get('roadRows',[]))
    assert len(c.get('printChecks',[]))==c['windows']
assert sum(c['windows'] for c in grid)==len(rows('municipal-print'))==s['windows']
assert len(rows('street-ends'))==2*s['streets']
recovery=get('trace-recovery')
assert len({r['id'] for r in recovery})==len(rows('corridor-checks'))==75
assert Counter(r['group'] for r in recovery)==dict(east=32,north=21,south=22)
assert all(r['sheet'] and r['detail'] for r in recovery)
assert len({r['id'] for r in data['pilots']})==len(data['pilots'])==58
assert all(r['sources'] and r['note'] for r in data['pilots'])
assert len(get('geo-study')['features'])==54
b=get('structure-study')
assert len(b['additional'])==22 and len(b['aerialHolds'])==4
assert all(r['source'] in ['D01','D104'] and not r['block'] for r in b['additional'])
assert len(b['widths'])==18 and sum(len(r['sections']) for r in b['widths'].values())==40
print('Validated 495 cells, 41,599 source objects, 872 connectors, print windows, 75 restorations, 58 area runs, 54 features and 22 estimated structures.')

