"""Seam tuning runs: render the 8 lines for one variant (a part set + a join table), measure them, and hear them with both ears.

    python -I tune_run.py metrics NAME...       render + measure (fast), TUNE/variants/NAME.json
    python -I tune_run.py ears NAME...          also both ears on the 8 lines, and the turbo ear on every part alone as trimmed
    python -I tune_run.py ears2 NAME...         the same with both ears on every part alone too
    python -I tune_run.py table                 one row per measured variant

A variant is a dict in VARIANTS: parts = 'old' (the prototype's clips) or '<tag>:first' (the first take heard right in
TUNE/parts-<tag>.json, from tune_parts.py; with --order cost that is the take choice) or '<tag>:choice' (choose() among all takes heard right), J = the join table, tempo = an atempo factor for every part (time compression),
kinds = 'proto' (the prototype's join marks) or 'literal' (as a runtime sees the clip ids)."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import lib, spec, tune, hejoin

VD = tune.TUNE + '/variants'; os.makedirs(VD, exist_ok=True)
L0 = hejoin.LEGACY


def J(**k):
    d = dict(L0); d.update(k); return d


def choose(key, r, n=4):
    """the take choice: among the first n takes the ear heard right, the one whose join edges are nearest the typical boundary F0"""
    cs = r['cands'][:max(1, n)]
    return min(cs, key=lambda c: (tune.edge_cost(key, c.get('f0')), c['take']))


def clipset(parts):
    if parts == 'old':
        return tune.old_clipset()
    tag, how = parts.split(':')[:2]
    n = int(parts.split(':')[2]) if len(parts.split(':')) > 2 else 4
    P = json.load(open(f'{tune.TUNE}/parts-{tag}.json'))
    out = {}
    for k, r in P.items():
        if not r['cands']:
            raise SystemExit(f'{k}: no take heard right in parts-{tag}.json')
        out[k] = (r['cands'][0] if how == 'first' else choose(k, r, n))['file']
    return out


VARIANTS = {
    'legacy': {'parts': 'old', 'J': L0},
}
for g, db in [((15, 25), -45), ((10, 15), -45), ((8, 15), -45), ((5, 10), -45), ((15, 25), -40), ((8, 15), -40), ((5, 10), -40)]:
    for w, n in [(0, 0), (0, -10), (-10, -20), (-20, -30), (-30, -30)]:
        VARIANTS[f'g{g[0]}-{g[1]}db{-db}w{w}n{n}'] = {'parts': 'old', 'J': J(guard=list(g), db=db, word=w, num=n, comma=100)}
for t in (1.05, 1.10, 1.15, 1.20):
    VARIANTS[f'atempo{t:.2f}'] = {'parts': 'old', 'J': J(word=-20, num=-30, comma=100), 'tempo': t}
    VARIANTS[f'rb{t:.2f}'] = {'parts': 'old', 'J': J(word=-20, num=-30, comma=100), 'tempo': f'rb:{t:.2f}'}
for n, x in ((1.15, 1.05), (1.15, 1.08), (1.20, 1.10), (1.12, 1.05)):
    VARIANTS[f'atempo-n{n:.2f}-x{x:.2f}'] = {'parts': 'old', 'J': J(word=-20, num=-30, comma=100), 'tempo': {'n': n, 'x': x}}
VARIANTS['rb-n1.15-x1.05'] = {'parts': 'old', 'J': J(word=-20, num=-30, comma=100), 'tempo': {'n': 'rb:1.15', 'x': 'rb:1.05'}}
for sp in ('0.90', '0.95', '1.00'):
    VARIANTS[f'sp{sp}'] = {'parts': f'{sp}:first', 'J': J(word=-20, num=-30, comma=100)}
    VARIANTS[f'sp{sp}-choice'] = {'parts': f'{sp}:choice', 'J': J(word=-20, num=-30, comma=100)}
# the take choice (tune_parts.py --order cost --first 4): 0.85-c4 heard the raw cut, 0.85-c4-t1.15-1.08 heard each take as played
for pt in ('0.85-c4', '0.85-c4-t1.15-1.08'):
    p = 'c4' if pt == '0.85-c4' else 'c4t'
    if pt == '0.85-c4':
        VARIANTS['c4'] = {'parts': f'{pt}:first', 'J': J(word=-20, num=-30, comma=100)}
        VARIANTS['c4-legacyJ'] = {'parts': f'{pt}:first', 'J': L0}
        VARIANTS['c4-at-n1.20-x1.10'] = {'parts': f'{pt}:first', 'J': J(word=-20, num=-30, comma=100), 'tempo': {'n': 1.20, 'x': 1.10}}
    for w, n, sfx in ((-20, -30, ''), (-25, -35, '-w25n35')):
        for kinds in ('proto', 'literal'):
            VARIANTS[f'{p}-at-n1.15-x1.08{sfx}' + ('-literal' if kinds == 'literal' else '')] = {
                'parts': f'{pt}:first', 'J': J(word=w, num=n, comma=100), 'tempo': {'n': 1.15, 'x': 1.08}, 'kinds': kinds}
EXTRA = tune.TUNE + '/variants-extra.json'      # more variants, written by hand while tuning: {name: {parts, J, tempo?, kinds?}}
if os.path.exists(EXTRA):
    for k, v in json.load(open(EXTRA)).items():
        v['J'] = J(**v['J']); VARIANTS[k] = v


def run(name, ears=False, part_ears=('turbo',)):
    v = VARIANTS[name]
    cs = clipset(v['parts'])
    t = v.get('tempo')
    tempo = {k: (t.get(k[0], 1.0) if isinstance(t, dict) else t) for k in cs} if t else None
    rend = tune.render(cs, v['J'], v.get('kinds', 'proto'), tempo)
    m = tune.measure(rend)
    s = tune.summary(m)
    out = {'name': name, 'variant': v, 'summary': s, 'joins': m['joins'], 'lines': m['lines'], 'units': m['units'], 'clips': cs}
    out['lost_sound'] = {k: tune.lost_sound(tune.decoded(cs[k], tempo and tempo[k]), v['J'], k[0]) for k in cs}
    p = f'{VD}/{name}.json'
    if os.path.exists(p):
        old = json.load(open(p))
        for k in ('ears', 'parts_ear', 'sents_ear'):
            if k in old and old.get('clips') == cs and old['variant'] == v:
                out[k] = old[k]
    if ears:
        out['ears'] = {str(k): x for k, x in tune.hear_lines(rend).items()}
        out['sents_ear'] = tune.hear_sents(rend)
        out['parts_ear'] = tune.hear_parts(cs, v['J'], ears=part_ears, tempo=tempo)
    tune.write_line_wavs(rend, f'{VD}/{name}')
    json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1, default=float)
    print(name, json.dumps(s), flush=True)
    if 'ears' in out:
        bad = [(n, w, x) for n, e in out['ears'].items() for w, x in e.items() if x[1] >= 2]
        badp = [(k, w, x) for k, e in out['parts_ear'].items() for w, x in e.items() if x[1] >= 2]
        print('   lines misheard:', bad or 'none', '| parts misheard:', badp or 'none', flush=True)
        bads = [(k, w, e[w], e.get('whole_' + w)) for k, e in out.get('sents_ear', {}).items() for w in ('turbo', 'large') if e[w][1] >= 2]
        print('   stitched sentences misheard (with WHOLE at the same place):', bads or 'none', flush=True)
    return out


def table():
    rows = []
    for f in sorted(os.listdir(VD)):
        if not f.endswith('.json'): continue
        o = json.load(open(f'{VD}/{f}'))
        s = o['summary']
        ears = ''
        if 'ears' in o:
            nb = sum(x[1] >= 2 for e in o['ears'].values() for x in e.values())
            npb = sum(x[1] >= 2 for e in o['parts_ear'].values() for x in e.values())
            ears = f'lines bad {nb}, parts bad {npb}'
            if 'sents_ear' in o:
                se = o['sents_ear']
                ns = sum(e[w][1] >= 2 for e in se.values() for w in ('turbo', 'large'))
                nw = sum(e[w][1] >= 2 and e['whole_' + w][1] >= 2 for e in se.values() for w in ('turbo', 'large'))
                ears += f', sentences bad {ns} (WHOLE bad there too: {nw})'
        rows.append(f"{o['name']:28s} word {s['word_sil']:5} num {s['num_sil']:5} comma {s['comma_sil']:5} | pitch {s['pitch_mean']:.2f} >3st {s['pitch_over3']:2} | "
                    f"dur {s['dur_pct']:+5.1f}% sents {s['sents_pct']:+5.1f}% n {s['num_len_ratio']:.3f} x {s['frag_len_ratio']:.3f} | lost {sum(l[0] for l in o['lost_sound'].values())} ms | {ears}")
    print('\n'.join(rows))


if __name__ == '__main__':
    cmd, names = sys.argv[1], sys.argv[2:]
    if cmd == 'table':
        table()
    else:
        for n in names:
            run(n, ears=cmd in ('ears', 'ears2'), part_ears=('turbo', 'large') if cmd == 'ears2' else ('turbo',))
