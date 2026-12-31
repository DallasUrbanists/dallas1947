"""Validate and deliver a reviewed Dallas Atlas street without interactive steps.

Use --replay to check the entire frozen query set against a local raw cache.
Never automatically promote a changed candidate to the historical edition.
"""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def run(*args):
    print('Running', *args, flush=True)
    subprocess.run(args, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('slug')
    parser.add_argument('--replay', action='store_true')
    parser.add_argument('--out', type=Path, help='Output relative to the caller. Default is reports in this checkout.')
    args = parser.parse_args()
    output = args.out.resolve() if args.out else Path('reports')
    os.chdir(Path(__file__).resolve().parents[1])
    slug = args.slug
    if not re.fullmatch('[a-z][a-z0-9-]*', slug) or not Path('atlas', slug+'-model.json').is_file():
        parser.error('Choose a street with a decision register')
    model = read('atlas/'+slug+'-model.json')
    road = next(r for r in read('atlas/street-register.json')['streets'] if r['id'] == model['street'])
    candidate = Path('atlas')
    if args.replay:
        candidate = Path('reports', slug+'-review')
        run(sys.executable, 'tools/main-reference.py', '--street', slug, 'reports/'+slug+'-raw')
        for name in ['dallas', 'osm', 'queries']:
            src = candidate / ('queries.json' if name == 'queries' else slug+'-'+name+'.json')
            if read(src) != read('atlas/'+slug+'-'+name+'.json'):
                raise ValueError('Reconcile candidate before delivery: '+str(src))
    run('node', 'tools/street-preflight.mjs', slug, str(candidate), road['id'])
    report = read('reports/'+slug+'-review.json')
    if report['missingRoadIDs'] or report.get('reviewBlocks'):
        raise ValueError('Inspect street preflight before delivery')
    if 'unmatched' in model and model['unmatched'] != report['unmatched'] and slug in ('young', 'pacific'):
        raise ValueError('Review changes to excluded records before delivery')
    run('node', 'tests/street-register.mjs')
    run('node', 'tests/coverage.mjs')
    # Validate the compiled edition before replacing any user-facing file.
    page = Path('dist/atlas/index.html').read_text(encoding='utf-8')
    atlas, _ = json.JSONDecoder().raw_decode(page.split('const city=', 1)[1])
    built = next(r for r in atlas['streetRegister']['streets'] if r['id'] == road['id'])
    matches = {s['id']: s['modern'] for s in built['segments']}
    if matches != report['matches']:
        raise ValueError('Rebuild Atlas and review the block matches')
    history = read('atlas/'+slug+'-history.json')
    events, _ = json.JSONDecoder().raw_decode(page.split('const '+slug+'History=', 1)[1])
    if history['events'] != events:
        raise ValueError('Rebuild Atlas with the current event ledger')
    for block in built['segments']:
        decision = model['decisions'][block['id']]
        if slug in ('young', 'pacific'):
            # A valid block match can survive a stale bend, changed offset or lost break.
            source = next(s for s in road['segments'] if s['id'] == block['id'])
            section = block['block']
            if 'trace' in source:
                line = atlas['objects'][int(block['object'])]['paths'][0]
                if line != decision['controls'] or line != source['trace']:
                    raise ValueError('Stale extension geometry for '+block['id'])
            else:
                keys = ('from', 'to', 'curbs', 'walks', 'lanes', 'use')
                parts = [{k: part[k] for k in keys} for part in section['parts']]
                if parts != decision['pieces'] or section['alignment']['ties'] != decision['controls']:
                    raise ValueError('Stale grid section for '+block['id'])
            if (source['from'], source['to']) != (block['from'], block['to']):
                raise ValueError('Stale junctions for '+block['id'])
        if block['claims'] != decision['claims'] or block['flow'] != model['profiles'][decision['profile']]['flow']:
            raise ValueError('Stale decision for '+block['id'])
    run(sys.executable, 'tools/street-package.py', slug, '--out', output)
    bundled = Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
    if (bundled/'playwright').is_dir():
        os.environ['NODE_PATH'] = os.pathsep.join(filter(None, [os.getenv('NODE_PATH'), str(bundled)]))
    run('node', 'tools/street-smoke.cjs', slug, output/(road['name']+' 1947 - Atlas.html'), '--all')
    print(road['name'], 'verified', len(matches), 'blocks', flush=True)


if __name__ == '__main__':
    main()
