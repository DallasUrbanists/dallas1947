"""Verify the compiled street review, archived hull and source partition."""
import csv
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path
import shapely as sh
from freeways import ROOT, geometry, classify

folder=Path(sys.argv[1])
raw=(ROOT/'phase0.json').read_bytes()
data=json.loads((ROOT/'road-review.json').read_bytes())
assert hashlib.sha256(raw).hexdigest()==data['baseSHA256']
base=json.loads(raw)['roads']
extra=data['extra']
rows=base+extra
ids={r[0] for r in rows}
assert len(rows)==len({(r[0],r[5]) for r in rows})==41796
assert len(ids)==len({r[1] for r in rows})==41599
assert Counter((r[7],r[5]) for r in extra)=={(0,0):1486,(0,1):75,(1,0):8955,(1,1):425}
removed=set(map(int,data['removed']))
pending=set(data['pending'])
assert removed<=ids and pending<=ids and not pending & removed
assert len(removed)==3805 and len(pending)==880
assert {r[0] for r in extra if r[7]==0}<=removed
assert {34532,39877,40575,152411}<=removed
assert not {90829,90046,55975} & removed
# A crossing or vertically separated road cannot seed a connector chain.
def sample(oid,name,kind,code):
    return [oid,oid,name,kind,code,0,[[0,0,1,1]]]
pair=[sample(1,'I 45 EXPY NB','HIGHWAY','A15'),sample(2,'UNNAMED STREET','RAMP','A60')]
for grade in [0,1]:
    decisions,_=classify(pair,{(1,(0,0)):(10,20,0),(2,(0,0)):(10,20,grade)})
    assert (2 in decisions)==(grade==0)
# Use even-odd composition, as rendered by the SVG.
mask=sh.Polygon()
for flat in data['hull']:
    assert flat[:2]==flat[-2:]
    p=sh.Polygon(list(zip(flat[::2],flat[1::2])))
    assert p.is_valid and p.area>0
    mask=mask.symmetric_difference(p)
assert mask.is_valid
sh.prepare(mask)
assert all(mask.covers(geometry(r)) for r in rows if r[0] in removed)
archive=json.loads((folder/'freeway-review.geojson').read_bytes())
assert sh.geometry.shape(archive['geometry']).is_valid
with (folder/'street-review.csv').open(encoding='utf8') as f:
    audit=list(csv.DictReader(f))
assert len(audit)==len(rows)
assert {int(r['object']) for r in audit if r['decision']=='remove'}==removed
print('Checked all 41,796 fragments, unique source IDs, grade separation, review ledger and hull coverage.')
