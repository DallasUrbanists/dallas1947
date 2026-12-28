"""Replay reviewed repairs from the unmodified estimate, measuring marginal reach in feet."""
from collections import defaultdict
import csv
import math
import shapely as sh
from street_graph import compile_graph, pieces


def reachable(graph, restricted):
    """Trace from Pacific at Houston. Keep split portions of one source independent."""
    origin = graph['links']['return-houston'][0][0]
    adj = defaultdict(list)
    for key, edges in graph['links'].items():
        if key in restricted:
            continue
        for a, b, _ in edges:
            adj[a].append(b)
            adj[b].append(a)
    found, queue = {origin}, [origin]
    for a in queue:
        for b in adj[a]:
            if b not in found:
                found.add(b)
                queue.append(b)
    lengths = {}
    for key, edges in graph['links'].items():
        if key not in restricted:
            lengths[key] = sum(d for a, b, d in edges if a in found)
    total = sum(d for k, edges in graph['links'].items() if k not in restricted for _, _, d in edges)
    return lengths, total, found


def unlocked(lines, graph, mask, before, after, found):
    """Highlight reachable streets only inside Dallas. Handle clips independently."""
    ids, clips = [], []
    for key, distance in after.items():
        if distance <= 0 or abs(before[key] - distance) < .01:
            continue
        line = lines[key]
        if mask.covers(line):
            if before[key] == 0:
                ids.append(key)
            continue
        # A single source can have several disconnected fragments across a limit.
        # Never color a whole multipart source when only one part is newly reached.
        anchors = [graph['nodes'][a] for a,b,d in graph['links'][key] if a in found]
        if not before[key]:
            for part in pieces(line.intersection(mask)):
                if any(math.dist(part.coords[0], p) <= 1.01 for p in anchors):
                    clips.append([key,list(part.coords)])
    return dict(ids=ids, clips=clips)


def apply_change(points, change):
    old, new = change['before'], change['after']
    if change['side'] == 'head':
        assert points[:len(old)] == old and new[-1] == old[-1]
        return new + points[len(old):]
    if change['side'] == 'tail':
        assert points[-len(old):] == old and new[0] == old[0]
        return points[:-len(old)] + new
    assert change['side'] == 'all' and points == old
    return new


def replay(lines, rows, mask, obstacles, edits, plan, out):
    """Keep the pre-repair source and immutable IDs. Count a linked group only once.

    Replay whole corridors together when one approach is a prerequisite for
    the other. Rebuild intersections each time, including municipal clips and
    grade holds. This runs offline only, never on a player's device.
    """
    blocked = sh.STRtree(obstacles)
    graph = compile_graph(lines, mask, edits, None)
    modes = {'drive': set(plan['restricted']), 'walk': set()}
    assert modes['drive'] <= graph['links'].keys()
    previous = {m: reachable(graph, skip) for m, skip in modes.items()}
    baseline = {m: round(sum(values[0].values()), 3) for m, values in previous.items()}
    results, log, used = [], [], set()
    for job in plan['repairs']:
        key = job['key']
        changed = set()
        runs = []
        for change in job['changes']:
            k = change['id']
            if k in used or k not in rows or k in edits['overpasses']:
                raise ValueError(f'Invalid or repeated repair on {k}')
            used.add(k)
            changed.add(k)
            row = rows[k]
            span = sh.LineString(change['after'])
            if not mask.covers(span) or len(blocked.query(span, predicate='dwithin', distance=row[2]/2)):
                raise ValueError(f'Check limits or obstacles near {k}')
            row[5] = apply_change(row[5], change)
            lines[k] = sh.LineString(row[5])
            assert lines[k].is_simple and not row[1] and span.length > 0
            runs.append(change['after'])
        graph = compile_graph(lines, mask, edits, None)
        item = {k: job[k] for k in ['key','name','source','note']}
        item.update(ids=sorted(changed), runs=runs)
        for mode, skip in modes.items():
            before, prior_total, _ = previous[mode]
            after, total, found = reachable(graph, skip)
            # A small change of length is expected on a moved feature. No other
            # street may lose reach. Sub-foot rounding can split adjacent edges.
            lost = [k for k in before if k not in changed and before[k] - after.get(k,0) > .01]
            if lost:
                raise ValueError(f'{key} would strand {mode} links {lost}')
            gain = sum(after.values()) - sum(before.values())
            if gain <= 0 or any(not after.get(k) for k in changed - skip):
                raise ValueError(f'Check access after {key} for {mode}')
            previous[mode] = after, total, found
            gained = unlocked(lines, graph, mask, before, after, found)
            if 'gained' not in item:
                item['gained'] = gained
            elif item['gained'] != gained:
                item['walking'] = gained
            item[mode] = round(gain, 3)
            log.append([key, mode, round(sum(before.values()),3), item[mode], round(sum(after.values()),3),
                        round(total-prior_total,3), round(gain-(total-prior_total),3)])
        results.append(item)
        print('Reach', key, item['drive'], item['walk'], flush=True)
    if any(a['drive'] < b['drive'] for a,b in zip(results,results[1:])):
        raise ValueError('Recheck repair priority and dependencies after a change in reach')
    for job in results:
        if any(k not in graph['links'] for k in job['ids']):
            raise ValueError('Missing repair segment '+job['key'])
    with (out/'mileage.csv').open('w',newline='') as f:
        writer = csv.writer(f)
        writer.writerow('repair mode before_ft net_gain_ft after_ft geometry_change_ft disconnected_ft_recovered'.split())
        writer.writerows(log)
    return dict(baseline=baseline, repairs=results, restricted=plan['restricted'])
