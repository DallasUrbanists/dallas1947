"""Normalize municipal sources for review. State Plane feet, original feature IDs.
No game geometry or historical dates are inferred in this step.
"""
import base64
import gzip
import hashlib
import json
from pathlib import Path
import sys
from datetime import datetime, timezone

def date(ms):
    return None if ms is None else datetime.fromtimestamp(ms/1000,timezone.utc).date().isoformat()

def features(root,layer):
    folder = root/layer
    ids = json.loads((folder/'source.json').read_text())['ids']
    seen = []
    for p in sorted(folder.glob('*.json.gz')):
        with gzip.open(p,'rt') as f:
            for feature in json.load(f):
                attrs=feature['attributes']
                seen.append(attrs['OBJECTID'])
                yield attrs,feature.get('geometry') or {}
    assert sorted(seen)==ids

def normalize(root,kind):
    if kind=='events':
        for layer in ('add','remove'):
            for a,g in features(root,layer):
                yield [layer,a['OBJECTID'],date(a.get('DATE_EFFECTIVE')),a.get('YEAR_EFFECTIVE'),date(a.get('DATE_PASSED')),
                       a.get('ORDINANCE_NUM'),a.get('ENTITY_FROM'),a.get('NOTES'),a.get('BY_MAP'),a.get('BY_LEGAL'),
                       [[[round(x,2),round(y,2)] for x,y,*_ in ring] for ring in g.get('rings',[])]]
    else:
        for a,g in features(root,'streets'):
            name=a['FULLSTREETNAME'] or ' '.join(filter(None,[a.get(k) for k in ['PREFIX','NAME','TYPE','SUFFIX']]))
            yield [a['OBJECTID'],a['SEGMENT_ID'],name,a['CLASS'],a['FCC'],a['CITY_L'],a['CITY_R'],a['F_ZLEV'],a['T_ZLEV'],a['HWY_NUM'],
                   [[[round(x),round(y)] for x,y,*_ in path] for path in g.get('paths',[])]]

if __name__=='__main__':
    kind=sys.argv[2]
    raw=json.dumps(list(normalize(Path(sys.argv[1]),kind)),separators=(',',':')).encode()
    packed=gzip.compress(raw,compresslevel=6,mtime=0)
    Path(kind+'.json.gz').write_bytes(packed)
    print(kind,len(raw),len(packed),hashlib.sha256(packed).hexdigest())
    # Optional portable report for reviewers who only have the log reader.
    if '--report' in sys.argv:
        for i in range(0,len(packed),6000):
            print('GIS',kind,i,base64.b64encode(packed[i:i+6000]).decode())
