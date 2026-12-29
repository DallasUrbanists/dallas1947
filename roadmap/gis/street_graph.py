"""Phase 0 city street graph. Coordinates and lengths use local feet.

Compile after survey adjustments. Preserve curves and source IDs in the map.
Edges record chainage along those exact curves, never chords between junctions.
"""
from collections import defaultdict
import csv
import math
import shapely as sh
from network import exact
from surface import get

def review(rows, token, edits):
    """Apply reviewed changes to derived copies. Keep original feature keys."""
    seen = set()
    for name, park, width, plates, ids, pts, gap in rows:
        key = token('estimate', [name, park, pts])
        seen.add(key)
        if key in edits['retire'] or key in edits['substitute']:
            continue
        if key in edits['trim']:
            change = edits['trim'][key]
            if 'startAt' in change:
                pts = pts[pts.index(change['startAt']):]
            else:
                pts = pts[:pts.index(change['endAt'])+1]
            assert len(pts) > 1 and not park
            width = 32  # Match the retained inferred reach, pending curb evidence.
        if key in edits['corrections']:
            edit = edits['corrections'][key]
            if 'first' in edit:
                assert pts[0] == edit['first'], key
                pts = edit['head'] + pts[edit.get('replaceStart',0):]
            if 'last' in edit:
                assert pts[-1] == edit['last'], key
                pts = pts[:len(pts)-edit.get('replaceEnd',0)] + edit['tail']
            width = edit.get('width',width)
            assert sh.LineString(pts).is_simple and not park, key
        yield key, [name, park, width, plates, ids, pts, gap]
    missing = (edits['retire'].keys() | edits['trim'].keys() | edits['corrections'].keys() | edits['substitute'].keys()) - seen
    if missing:
        raise ValueError(f'Review stale street edits {missing}')

def inventory(plan, coverage, held, repairs, repair_ids):
    """Mirror game-map.js source precedence and its sub-foot survey join."""
    restored = get('recovery') + get('trace-recovery')
    by_id = {r['id']: r for r in restored}
    for r in restored:
        if 'replacePoints' in r:
            change = r['replacePoints']
            by_id[change['id']].update(change)
    survey = get('downtown')
    anchors = [exact(p) for r in survey for p in r['points']]
    def join(p):
        return next((q for q in anchors if math.dist(p, q) < 1), p)
    skip = set(coverage['holds']) | set(held) | {k for r in restored for k in r.get('supersedes', [])}
    lines = {r['id']: sh.LineString(list(map(exact, r['points'])))
             for r in survey + get('regional') if r['id'] not in skip}
    for r in restored:
        r.update(plan['updates'].get(r['id'], {}))
        lines[r['id']] = sh.LineString(list(map(join, r['points'])))
    for r in coverage['pilots']:
        lines[r['id']] = sh.LineString(r['points'])
    for i, row in enumerate(plan['extras']):
        lines['plan-street-'+str(i)] = sh.LineString(row[1])
    for key, row in zip(repair_ids, repairs, strict=True):
        lines[key] = sh.LineString(row[1])
    return lines

def pieces(g):
    if g.geom_type == 'LineString':
        if g.length > 1e-6:
            yield g
    elif hasattr(g, 'geoms'):
        for child in g.geoms:
            yield from pieces(child)

def contacts(g):
    if g.geom_type == 'Point':
        yield g
    elif g.geom_type == 'LineString':
        yield sh.Point(g.coords[0])
        yield sh.Point(g.coords[-1])
    elif hasattr(g, 'geoms'):
        for child in g.geoms:
            yield from contacts(child)

def compile_graph(lines, mask, edits, out):
    # Clip before indexing. An outside continuation cannot join two city pieces.
    keys, roads = [], []
    sh.prepare(mask)
    for key, g in sorted(lines.items()):
        for part in pieces(g if mask.covers(g) else g.intersection(mask)):
            keys.append(key)
            roads.append(part)
    tree = sh.STRtree(roads)
    nodes, cuts, parent = [], [dict() for g in roads], []

    def station(i, p):
        d = round(roads[i].project(p), 5)
        if d not in cuts[i]:
            cuts[i][d] = len(nodes)
            parent.append(len(nodes))
            nodes.append([round(p.x, 3), round(p.y, 3)])
        return cuts[i][d]

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def join(a, b):
        a, b = find(a), find(b)
        parent[max(a, b)] = min(a, b)

    ends = []
    for i, g in enumerate(roads):
        for p in (sh.Point(g.coords[0]), sh.Point(g.coords[-1])):
            ends.append(p)
            station(i, p)

    # Geometric reach is deliberately optimistic. Also compile a stricter
    # turn graph which withholds interior connections on grade-sensitive spans.
    elevated = set(edits['overpasses'])
    withheld = set()
    def link(i, j, p, q):
        a, b = station(i, p), station(j, q)
        for k, pt in ((i,p),(j,q)):
            if keys[k] in elevated and lines[keys[k]].boundary.distance(pt) > 1:
                withheld.add((min(a,b),max(a,b)))
                return
        join(a,b)

    for i,j in zip(*tree.query(roads,predicate='intersects')):
        if i < j:
            for p in contacts(roads[i].intersection(roads[j])):
                link(i,j,p,p)
    for end,j in zip(*tree.query(ends,predicate='dwithin',distance=1)):
        i = end//2
        if i != j:
            p = ends[end]
            link(i,j,p,roads[j].interpolate(roads[j].project(p)))

    # Merge only true contacts and sub-foot end rounding, never adjacent lanes.
    for locations in cuts:
        stations = sorted(locations.items())
        for (d,a),(e,b) in zip(stations,stations[1:]):
            if e-d < .01:
                join(a,b)
    roots = sorted(set(map(find, range(len(nodes)))))
    ref = {v:i for i,v in enumerate(roots)}
    links = defaultdict(list)
    lengths = []
    for i, by_distance in enumerate(cuts):
        ordered = sorted(by_distance.items())
        for (d,a),(e,b) in zip(ordered,ordered[1:]):
            u,v = ref[find(a)],ref[find(b)]
            if u == v and e-d <= 1:
                continue
            assert e > d and round(e-d,3) > 0
            links[keys[i]].append([u,v,round(e-d, 3)])
            lengths.append((a,b,e-d))
    pending = sorted({tuple(sorted((ref[find(a)],ref[find(b)]))) for a,b in withheld if find(a)!=find(b)})
    points = [nodes[i] for i in roots]
    for a,b,_ in lengths:
        join(a,b)
    def groups():
        dist = defaultdict(float)
        for a,_,d in lengths:
            dist[find(a)] += d
        return sorted(dist.values(), reverse=True)
    conservative = groups()
    for a,b in withheld:
        join(a,b)
    optimistic = groups()
    total = sum(optimistic)
    stats = dict(nodes=len(points), edges=len(lengths), withheld=len(pending),
                 groups=len(conservative), largestMi=round(conservative[0]/5280,2),
                 geometricGroups=len(optimistic), geometricPct=round(100*optimistic[0]/total,2))
    if out is not None:
        with (out/'street-groups.csv').open('w',newline='') as f:
            w = csv.writer(f)
            w.writerow(['rank','provisional_miles','all_crossings_miles'])
            for i,d in enumerate(conservative):
                w.writerow([i+1,round(d/5280,4),round(optimistic[i]/5280,4) if i<len(optimistic) else ''])
    return dict(nodes=points, links=links, withheld=pending, stats=stats)

def local_joins(lines, mask, obstacles, candidates, report):
    """Re-screen the fixed audit candidates against today's geometry.

    No named road can be joined just for having the same name. Recheck both
    approach vectors and reject a changed end, a competing crossing, a grade
    hold, insufficient clearance, or a connection already covered by a source.
    """
    names=list(lines)
    roads=sh.STRtree(list(lines.values()))
    avoid=sh.STRtree(obstacles)
    accepted=[]

    def heading(g,p,target):
        d=math.dist(p,target)
        anchor=g.interpolate(min(45,g.length) if p==g.coords[0] else max(0,g.length-45))
        return ((p[0]-anchor.x)*(target[0]-p[0])+(p[1]-anchor.y)*(target[1]-p[1])) >= math.cos(math.radians(20))*d*anchor.distance(sh.Point(p))
    for r in candidates:
        a,b=r['ids']
        if a not in lines or b not in lines:
            raise ValueError(f'Review obsolete street join {a} / {b}')
        left,right=lines[a],lines[b]
        p=min([left.coords[0],left.coords[-1]],key=lambda pt: math.dist(pt,r['from']))
        start=sh.Point(p)
        if r['type']=='short-T':
            q=right.interpolate(right.project(start)).coords[0]
        else:
            q=min([right.coords[0],right.coords[-1]],key=lambda pt: math.dist(pt,r['to']))
        g=sh.LineString([p,q])
        reason=None
        if math.dist(p,r['from'])>.02 or math.dist(q,r['to'])>.02:
            reason='changed endpoint'
        elif not (1<g.length<=(40 if r['type']=='short-T' else 80)):
            reason='length'
        elif not heading(left,p,q) or (r['type']!='short-T' and not heading(right,q,p)):
            reason='direction'
        elif not mask.covers(g) or len(avoid.query(g,predicate='dwithin',distance=r['width']/2)):
            reason='boundary or obstacle'
        elif any(names[i] not in [a,b] for i in roads.query(g,predicate='dwithin',distance=1)):
            reason='third road'
        elif any(g.intersects(prev) for prev in accepted):
            reason='competing join'
        report.append([a,b,round(g.length,2),reason or 'inferred'])
        if not reason:
            accepted.append(g)
            yield r,g

