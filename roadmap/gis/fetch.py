"""Snapshot City of Dallas public GIS, with complete object ID reconciliation.
Usage: python fetch.py DIRECTORY. Keep downloaded files out of the game tree.
"""
import concurrent.futures
import gzip
import json
from pathlib import Path
import sys
import time
import urllib.parse
import urllib.request

EVENTS = "https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/Annexations/FeatureServer/"
ROADS = "https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/2"
FIELDS = {
    "streets": "OBJECTID,SEGMENT_ID,PREFIX,NAME,TYPE,SUFFIX,FULLSTREETNAME,CLASS,FCC,CITY_L,CITY_R,F_ZLEV,T_ZLEV,HWY_NUM",
    "add": "OBJECTID,DATE_PASSED,DATE_EFFECTIVE,YEAR_EFFECTIVE,ORDINANCE_NUM,NOTES,ENTITY_FROM,BY_MAP,BY_LEGAL",
    "remove": "OBJECTID,DATE_PASSED,DATE_EFFECTIVE,YEAR_EFFECTIVE,ORDINANCE_NUM,NOTES"
}

for layer in ('highways', 'major'):
    FIELDS[layer] = FIELDS['streets']

def get(url, **params):
    for attempt in range(4):
        try:
            data = urllib.parse.urlencode(dict(f="json", **params))
            req = urllib.request.Request(url + "?" + data, headers={"Accept-Encoding":"gzip"})
            with urllib.request.urlopen(req, timeout=65) as response:
                raw = response.read()
                if raw[:2] == b"\x1f\x8b":
                    raw = gzip.decompress(raw)
                result = json.loads(raw)
            if "error" in result:
                raise ValueError(result["error"])
            return result
        except Exception as exc:
            print(url, str(exc)[:240])
            if attempt == 3:
                raise
            time.sleep(2**attempt)

def collect(url, layer, root):
    meta = get(url)
    fields = {f["name"].upper():f["name"] for f in meta["fields"]}
    names = [fields[k] for k in FIELDS[layer].split(",") if k in fields]
    query = url + "/query"
    ids = sorted(get(query, where="1=1", returnIdsOnly="true")["objectIds"])
    assert ids and len(ids) == len(set(ids))
    print(layer, len(ids), names)
    size = min(meta["maxRecordCount"], 1500 if layer in ("streets","highways","major") else 100)
    out = root / layer
    out.mkdir(exist_ok=True, parents=True)
    (out/"source.json").write_text(json.dumps(dict(url=url, fields=names, ids=ids, edited=meta.get("editingInfo"))))
    def batch(i):
        wanted = ids[i:i+size]
        path = out / ("%06d.json.gz" % i)
        response = get(query, where="OBJECTID BETWEEN %d AND %d" % (wanted[0],wanted[-1]),
                       outFields=",".join(names), outSR=2276, returnGeometry="true")
        rows = response["features"]
        assert not response.get("exceededTransferLimit") and sorted(r["attributes"][fields["OBJECTID"]] for r in rows)==wanted
        sr=response["spatialReference"]
        assert sr.get("latestWkid",sr.get("wkid")) in (2276,102738)
        with gzip.open(path,"wt",encoding="utf8") as dest:
            json.dump(rows,dest,separators=(",",":"))
        if i==0 or i%15000==0:
            print(layer, i, rows[0]["attributes"])
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        list(pool.map(batch,range(0,len(ids),size)))

if __name__ == "__main__":
    folder = Path(sys.argv[1])
    failed=[]
    for layer,url in [("add",EVENTS+"0"),("remove",EVENTS+"1"),("streets",ROADS),
                      ("highways",ROADS[:-1]+"0"),("major",ROADS[:-1]+"1")]:
        try:
            collect(url,layer,folder)
        except Exception as exc:
            print(layer, repr(exc))
            failed.append(layer)
    if failed:
        sys.exit("Incomplete: "+str(failed))
