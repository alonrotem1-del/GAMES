"""Remake the 41 parts of the 8 lines with the prototype's recipes (T3 carriers, template sentences for fragments, the same cut rules and
ear rule as step_clips.py), at another synth speed.

    python -I tune_parts.py --speed 0.95                      the prototype's rule: the first take the ear hears right
    python -I tune_parts.py --speed 0.85 --first 4 --order cost   the take choice
    python -I tune_parts.py --speed 0.85 --first 4 --order cost --tempo 1.15 1.08   the same, each take heard as it will play

--order cost: the first recipe's takes 0..first-1 are made and cut without hearing, ranked by how far their join edges are from the
speaker's typical boundary F0 (tune.edge_cost), and heard in that order; the first one the turbo ear alone hears right is kept (the
same take as hearing all of them and keeping the best one heard right, for about one hearing a part). With none heard right, the
prototype's chain goes on (the first recipe's later takes, then the fallback recipes). Writes TUNE/parts-<tag>/*.wav (normalised as
step_clips.py, not compressed) and TUNE/parts-<tag>.json {key: {cands: [...], tries: [...]}}, tag = <speed>[-c<first>][-t<num>-<frag>]."""
import sys, os, json, time, hashlib, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec, tune, hejoin

ap = argparse.ArgumentParser()
ap.add_argument('--speed', type=float, required=True)
ap.add_argument('--first', type=int, default=1, help='takes of the first recipe always made and heard (1 = the prototype)')
ap.add_argument('--more', type=int, default=None, help='further takes of the first recipe when none was heard right (default: up to 5 in all)')
ap.add_argument('--only', nargs='*')
ap.add_argument('--tempo', nargs=2, type=float, metavar=('NUM', 'FRAG'), help='hear each take as it will play: time-compressed by these '
                'atempo factors (numbers, fragments), packed, decoded and trimmed by hejoin.span with --join')
ap.add_argument('--join', default='TUNED', help='the hejoin table for --tempo (a name in hejoin.py)')
ap.add_argument('--order', default='seed', help="'cost': the take choice (rank the first takes by edge F0, hear them in that order)")
ap.add_argument('--extra', nargs='*', default=[], help='number keys outside the 8 lines (n|<id>|M or F)')
a = ap.parse_args()
if a.more is None:
    a.more = max(1, 5 - a.first)
rate = lib.sr()
SP = a.speed
TAG = f'{SP:.2f}' + (f'-c{a.first}' if a.order == 'cost' else '') + (f'-t{a.tempo[0]:.2f}-{a.tempo[1]:.2f}' if a.tempo else '')
OUT = f'{tune.TUNE}/parts-{TAG}'; os.makedirs(OUT, exist_ok=True)
RES = f'{tune.TUNE}/parts-{TAG}.json'
res = json.load(open(RES)) if os.path.exists(RES) else {}
W = tune.W
TARGET = float(np.median([lib.voiced_rms(sf.read(f'{lib.PROTO}/whole/' + (f'line{k[4:]}.wav' if k.startswith('line') else r['file']), dtype='float32')[0], rate)
                          for k, r in W.items()]))


def log(m): print(m, flush=True)


need = []
for L in spec.LINES:
    for s in L['sents']:
        for u in s.get('units', []):
            k = tune.clip_key(u)
            if k not in need and (not a.only or k in a.only):
                need.append(k)
need += [k for k in a.extra if k not in need]


def make_cut(ref, carrier_text, words, left, right, uipa, wr, tk):
    ipa = lib.ipa_of(carrier_text, words)
    host, tid, meta = tune.synth(ipa, tk, SP)
    how, span, c = '', None, 0.0
    if left or right:
        if wr:
            r0, r1, _ = lib.region_of(host, rate, carrier_text, *wr)
            seg = host[int(r0 * rate):int(r1 * rate)]
            t0, t1, c = lib.locate(ref, seg, rate); t0 += r0; t1 += r0
        else:
            t0, t1, c = lib.locate(ref, host, rate)
        x, s, e, how = lib.cut3(host, rate, t0, t1, uipa, left=left, right=right)
        span = [round(s, 3), round(e, 3)]
    else:
        x = host
    return x, {'take': tk, 'carrier': carrier_text, 'tid': tid, 'cut': span, 'how': how, 'dtw': round(c, 3)}


def as_played(t, key):
    """the part exactly as the game will play it: time-compressed (on the finished WAV), packed, decoded, trimmed and faded by heJoin"""
    f = a.tempo[0] if key.startswith('n|') else a.tempo[1]
    y = tune.part_alone(tune.decoded(t['file'], f), getattr(hejoin, a.join), key[0])
    z = np.zeros(tune.R // 10, np.float32)
    return np.concatenate([z, y, z]), tune.R


def hear_cut(x, t, ear_text, cut, key=None):
    if a.tempo and key and t.get('file'):
        y, r = as_played(t, key)
        h = lib.listen(ear_text, y, r)
        t['heard'] = 'as played'
    else:
        h = lib.listen(ear_text, x, rate)
    if cut and 'asr2' in h:      # a cut is kept only when turbo alone hears it right
        h['rank'] = 2 if lib.CH.judge(ear_text, h['asr'])[0] == 2 else h['rank']
    t.update(asr=h['asr'], asr2=h.get('asr2'), rank=h['rank'])
    return t


def finished(key, x, ci, tk):
    """the part as step_clips.py keeps it (normalised), its file, and its F0 as the game decodes it"""
    xn = lib.norm_part(x, rate, TARGET)
    fn = f'{hashlib.sha1(key.encode()).hexdigest()[:10]}-{ci}{tk}.wav'
    lib.write(f'{OUT}/{fn}', xn, rate)
    dec = tune.packed(f'{OUT}/{fn}')
    c0, c1 = tune.core(dec)
    return {'file': f'{OUT}/{fn}', 'f0': lib.f0_stats(dec[c0:c1], tune.R), 'core_s': round((c1 - c0) / tune.R, 3)}


for key in need:
    if key in res:
        continue
    t_start = time.time()
    if key.startswith('n|'):
        _, uid, mf = key.split('|')
        text, uipa = spec.unit(uid)
        words = dict(spec.word_ipa(uid), **{'אחת': 'ʔaχˈat'})
        ref, _, _ = tune.synth(lib.ipa_of(text + (',' if mf == 'M' else '.'), words), 0, SP)
        chain = ([('T3 both-side carrier', 'כפול ' + text + ' כפול.', True, True, None)] +
                 ([('T3a both-side carrier, אחת after', 'כפול ' + text + ' אחת.', True, True, None)] if lib.last_sound(uipa) in lib.VOWELS_IPA else []) +
                 [('T2 carrier after', text + ' כפול.', False, True, None), ('T1 alone with a comma', text + ',', False, False, None)] if mf == 'M' else
                 [('T3cF carrier before, comma', 'כפול, ' + text + '.', True, False, None), ('T3F carrier before', 'כפול ' + text + '.', True, False, None),
                  ('T1F alone with a period', text + '.', False, False, None)])
    else:
        text = key[2:]
        car, i0, i1 = spec.FRAGS[text]
        cw = car.split()
        words = spec.CARRIER_WORDS
        end = text[-1] in '.?!'
        ref, _, _ = tune.synth(lib.ipa_of(text if end else text + ',', words), 0, SP)
        uipa = lib.ipa_of(text, words)
        chain = [('template sentence', car, i0 > 0, i1 < len(cw), (i0, i1)), ('alone', text if end else text + ',', False, False, None)]
    log(key)
    cands, tries = [], []
    start = 0
    if a.order == 'cost':
        # the take choice, cheaply: make and cut the first recipe's takes 0..first-1, rank them by their edge F0 (tune.edge_cost), and hear
        # them in that order; the first one heard right is the choice (the same take as hearing all and keeping the best one heard right)
        name, car, L, R, wr = chain[0]
        made = []
        for tk in range(a.first):
            x, t = make_cut(ref, car, words, L, R, uipa, wr, tk)
            t.update(recipe=name, **finished(key, x, 0, tk)); t['cost'] = round(tune.edge_cost(key, t['f0']), 2)
            made.append((x, t))
        for x, t in sorted(made, key=lambda m: (m[1]['cost'], m[1]['take'])):
            hear_cut(x, t, text, L or R, key)
            tries.append(t)
            log(f'    {name} take {t["take"]} (edge cost {t["cost"]}): rank {t["rank"]} "{t["asr"]}"' + (f' | large "{t["asr2"]}"' if t['asr2'] else ''))
            if t['rank'] < 2:
                cands.append(t); break
        start = a.first
    plan = [(0, tk) for tk in range(start if a.order == 'cost' else 0, a.first + a.more)] + \
           [(ci, tk) for ci in range(1, len(chain)) for tk in range(3)]
    for ci, tk in plan:
        if cands and (a.order == 'cost' or ci > 0 or tk >= a.first):
            break
        name, car, L, R, wr = chain[ci]
        x, t = make_cut(ref, car, words, L, R, uipa, wr, tk)
        if a.tempo:
            t.update(finished(key, x, ci, tk))
        hear_cut(x, t, text, L or R, key)
        t['recipe'] = name
        tries.append(t)
        log(f'    {name} take {tk}: rank {t["rank"]} "{t["asr"]}"' + (f' | large "{t["asr2"]}"' if t['asr2'] else ''))
        if t['rank'] < 2:
            if not a.tempo:
                t.update(finished(key, x, ci, tk))
            cands.append(t)
    if not cands:
        log('    !! no take heard right')
    res[key] = {'text': text, 'ipa': uipa, 'cands': cands, 'tries': tries, 'secs': round(time.time() - t_start, 1)}
    json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1)
log('done')
