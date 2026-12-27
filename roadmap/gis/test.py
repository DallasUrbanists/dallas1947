"""Run after build.py with the frozen Prototype 13 snapshot directory."""
import sys
from build import *

def event(kind, date, x0, x1):
    return [kind,0,date,None,None,None,[[[x0,0],[x1,0],[x1,10],[x0,10],[x0,0]]]]

# Inclusion by effective day, withdrawal, later return and future annexation.
fixture = [event("add","1919-01-01",0,20),event("remove","1947-03-01",5,10),
           event("add","1947-03-02",8,9),event("add","1947-03-03",20,30)]
mask, log = limits(fixture)
assert mask.area==160 and len(log)==3
assert [line.length for line in paths(mask.intersection(LineString([(-5,4),(25,4)])))] == [5,1,10]
try:
    limits(fixture+[event("remove",None,1,2)])
except ValueError:
    pass
else:
    raise AssertionError("Affecting undated withdrawal must block reconstruction")

folder = Path(sys.argv[1])
events = json.loads(gzip.decompress((folder/'events.json.gz').read_bytes()))
assert len(events)==865 and len(set(tuple(r[:2]) for r in events))==865
city, log = limits(events)
assert city.equals(sh.from_wkb((folder/'limits.wkb').read_bytes()))
assert len(log)==439 and log[-1][1:3]==[487,'1946-12-23']
assert min(r[2] for r in events if r[2] and r[2]>TARGET)=='1947-03-31'
assert round(city.area/SQMI,6)==92.074283
roads = json.loads(gzip.decompress((folder/'streets.json.gz').read_bytes()))
assert len(set(r[0] for r in roads))==len(roads)==161212
# Compare with an independent selection. A point contact is not a street.
sh.prepare(city)
ids=set()
for r in roads:
    for coords in r[-1]:
        if len(coords)<2:
            continue
        line=LineString(coords)
        if sh.intersects(city,line) and not sh.touches(city,line):
            ids.add(r[0])
        elif sh.intersects(city,line) and line.intersection(city).length:
            ids.add(r[0])
assert len(ids)==29294,len(ids)
src=Path(__file__).resolve().parents[1]/'phase0.json'
audit=json.loads((folder/'audit.json').read_text())
assert hashlib.sha256(src.read_bytes()).hexdigest()==audit["sha256"]
data=json.loads(src.read_bytes())
shown={r[0] for r in data["roads"] if not r[5]}
assert shown<=ids and len(ids-shown)==141
print("Passed chronology, exclusion gaps, undated guard, snapshot, independent clipping count and display audit.")
