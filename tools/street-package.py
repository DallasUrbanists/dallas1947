"""Package one offline street edition from the project root, after coverage review."""
import argparse
import csv
import json
import re
import shutil
import subprocess
import zipfile
from collections import Counter
from pathlib import Path


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def verify(folder, slug, title):
    street = title + ' 1947'
    lines = load(folder / (street + ' - centerline.geojson'))['features']
    strips = load(folder / (street + ' - pavement and walks.geojson'))['features']
    catalog = load(Path('atlas/street-register.json'))
    road = next(r for r in catalog['streets'] if title in r.get('aliases', []))
    with (folder / (street + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    ids = [s['id'] for s in road['segments']]
    assert ids == [s['id'] for s in lines] == [s['id'] for s in rows]
    counts = Counter()
    prior = None
    by_piece = {}
    for s in strips:
        p = s['properties']
        ring = s['geometry']['coordinates'][0]
        assert ring[0] == ring[-1] and len(ring) >= 5
        key = (p['id'], p['part'], p['kind'])
        assert key not in by_piece and p['id'] in ids
        by_piece[key] = (p, ring)
        counts[p['kind']] += 1
    for i, line in enumerate(lines):
        p = line['properties']
        pts = line['geometry']['coordinates']
        assert p['end_ft'] > p['start_ft'] == (lines[i-1]['properties']['end_ft'] if i else 0)
        if i:
            gap = road['segments'][i-1]['to'] != road['segments'][i]['from']
            assert (pts[0] != lines[i-1]['geometry']['coordinates'][-1]) == gap
            if gap:
                prior = None
        for part in range(1, p.get('sections', 1) + 1):
            pieces = {}
            for kind in ('pavement', 'north walk', 'south walk'):
                key = (line['id'], part, kind)
                if key not in by_piece:
                    assert kind != 'pavement'
                    continue
                attrs, ring = by_piece[key]
                half = (len(ring) - 1) // 2
                # Compare signed offsets, not just total width. Akard has a half-foot shift.
                for offset, first, last in [('low_offset_ft', 0, half-1), ('high_offset_ft', -2, half)]:
                    value = attrs[offset]
                    if prior and value in prior:
                        assert prior[value] == ring[first], (key, value, 'open boundary')
                    if value in pieces:
                        assert pieces[value] == ring[last], (key, value, 'walk seam')
                    pieces[value] = ring[last]
            prior = pieces
    page = folder / (road['name'] + ' Atlas.html')
    assert "location.hash='streets/" + road['id'] + "'" in page.read_text(encoding='utf-8')
    model = Path('atlas') / (slug + '-model.json')
    if model.exists():
        assert set(load(model)['decisions']) == set(ids)
        assert set(load(folder / 'block-matches.json')) == set(ids)
        for key in ['dallas', 'osm', 'model', 'history', 'queries']:
            name = slug + '-' + key + '.json'
            assert (folder / name).read_bytes() == (Path('atlas') / name).read_bytes()
    print(len(lines), 'sections,', p['end_ft'], 'ft,', dict(counts))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('slug')
    parser.add_argument('--out', type=Path, default=Path('reports'))
    args = parser.parse_args()
    slug = args.slug
    if not re.fullmatch('[a-z][a-z0-9-]*', slug):
        parser.error('Use the lowercase street slug')
    title = slug.title()
    subprocess.run(['node', 'tools/main-export.mjs', '--street', slug], check=True)
    folder = Path('reports') / (slug + '-street')
    verify(folder, slug, title)
    args.out.mkdir(parents=True, exist_ok=True)
    name = next(r['name'] for r in load(Path('atlas/street-register.json'))['streets'] if title in r.get('aliases', []))
    base = name + ' 1947'
    for src, suffix in [(name + ' Atlas.html', ' - Atlas.html'), (title + ' 1947.csv', '.csv')]:
        dest = args.out / (base + suffix)
        shutil.copyfile(folder / src, dest)
        assert dest.read_bytes() == (folder / src).read_bytes()
    dest = args.out / (base + ' - GIS and Atlas.zip')
    # Only package files written by this exporter. Never include the raw cache.
    names = [line for line in load(folder / 'edition-files.json')]
    with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        for name in names:
            assert Path(name).name == name
            z.write(folder / name, name)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None and set(z.namelist()) == set(names)
        for name in names:
            assert z.read(name) == (folder / name).read_bytes()
    print('Verified', len(names), 'files in', dest)


if __name__ == '__main__':
    main()
