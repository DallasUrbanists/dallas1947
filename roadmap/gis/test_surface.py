"""Regression checks on the derivative outputs, no GIS credentials or downloads."""
import sys,csv,math
import shapely as sh
from pathlib import Path
from surface import get,project
from fit_survey import audit
from collections import Counter

folder=Path(sys.argv[1])
prev=get('road-review')
study=get('surface')
roads=get('phase0')['roads']+prev['extra']
active=[r for r in roads if str(r[0]) not in prev['removed']]
keys={str(r[0])+('/park' if r[5] else '') for r in active}
assert len(keys)==len(active)==37960
assert len({r[0] for r in active})==37794
assert keys==study['screen'].keys()
assert sum(study['summary'].values())==len(keys)
assert set(study['anchors']).issubset(keys)
assert not prev['removed'].keys()&study['later'].keys()
assert Counter(study['later'].values())==dict(D460=26,D461=7,D462=29,D463=5,D464=16,D205=7,D301=42)
assert get('changes').keys()==set(study['later'].values())
assert all(str(r[0]) not in study['later'] for r in active if r[2] in ('HOUSTON ST VIADUCT','MARTIN LUTHER KING JR BLVD','N GOOD LATIMER EXPY'))
source={r['id'] for r in get('downtown')+get('regional')}
assert all(set(refs)<=source for refs in study['anchors'].values())
with (folder/'surface-audit.csv').open(encoding='utf8') as f:
    rows=list(csv.DictReader(f))
assert len(rows)==len(keys)
for r in rows:
    key=r['object']+('/park' if int(r['park']) else '')
    code,page=map(int,study['screen'][key].split('.'))
    assert ('coverage','ambiguous','short','weak','parallel')[code]==r['print_screen']
    assert page==int(r['plate']) and 0<=page<=17
    assert study['later'].get(r['object'],'')==r['set_aside_reference']
assert len({r['object'] for r in rows if r['step4_connector']=='True'})==880

traces=get('recovery')
assert len(traces)==len({r['id'] for r in traces})==23
assert all(r['earlier'] and r['detail'] and sh.LineString(r['points']).is_simple for r in traces)
hull=sh.Polygon()
for h in prev['hull']:
    hull=hull.symmetric_difference(sh.Polygon(list(zip(h[::2],h[1::2]))))
lengths=[sh.LineString(r['points']).intersection(hull).length for r in traces]
assert sum(x>0 for x in lengths)==12
print('Inside freeway corridors',round(sum(lengths)),'ft across',sum(x>0 for x in lengths),'traces')
primary=get('survey')['buildings']
parts=get('accessories')
assert len(primary)==862 and len(parts)==371 and sum(r['shelter'] for r in parts)==24
assert len({b['id'] for b in primary+parts})==len(primary+parts)
assert len(get('blocks'))==82 and all(b['block'] in get('blocks') for b in primary+parts)
assert not any(r['id'].startswith('D6E-') for r in parts)
stored=get('recovery-fit')
audit(folder,parts,check=True)
assert get('recovery-fit')==stored
with (folder/'sanborn-fit.csv').open(encoding='utf8') as f: fits=list(csv.DictReader(f))
assert all(float(r['centerline_inside_ft'])==0 for r in fits)
assert len(fits)==1922 and sum(r['review_width']=='True' for r in fits)==40
assert sum(bool(v[-1]) for v in stored.values())==18
print('Street screen, restoration geometry, source coverage and accessory footprint checks passed')
