"""Which recording recipe gives a number unit the pitch it has inside a real sentence? For units of the sample lines: the unit inside
the WHOLE line take (located by DTW against its isolated take) against the unit made 4 ways. Writes proto/results-recipe.json."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec
W = json.load(open(lib.PROTO + '/results-whole.json'))
rate = lib.sr()
whole = {L['n']: sf.read(f'{lib.PROTO}/whole/line{L["n"]}.wav', dtype='float32')[0] for L in spec.LINES}
allf = np.concatenate([ (lambda f: f[f > 0])(lib.yin_f0(a, rate)) for a in whole.values()])
voice_med = float(np.median(allf))
print('voice median F0', round(voice_med, 1), flush=True)
TESTS = [(1, 'm:13', 'M'), (2, 'pv:עשרות:1', 'M'), (4, 'f:7', 'M'), (5, 'h:3', 'M'), (7, 'p.ב.m:12', 'M'), (8, 'm:6', 'M'), (6, 'm:3', 'M'),
         (1, 'm:5', 'F'), (5, 'f:29', 'F'), (2, 'pv.u:אחדות:6', 'F')]
res = {'voice_med': voice_med, 'units': {}}
for ln, uid, mf in TESTS:
    text, ipa0 = spec.unit(uid)
    w = spec.word_ipa(uid)
    alone, _, _ = lib.synth(lib.ipa_of(text + (',' if mf == 'M' else '.'), w), 0)
    t0, t1, c = lib.locate(alone, whole[ln], rate)
    ctx = whole[ln][int(t0 * rate):int(t1 * rate)]
    r = {'ctx': lib.f0_stats(ctx, rate), 'ctx_span': [round(t0, 3), round(t1, 3), round(c, 3)], 'alone': lib.f0_stats(lib.speech_only(alone, rate), rate)}
    recipes = {'T2 "X כפול."': (text + ' כפול.', False, True), 'T3 "כפול X כפול."': ('כפול ' + text + ' כפול.', True, True),
               'T3c "כפול, X כפול."': ('כפול, ' + text + ' כפול.', True, True)}
    if mf == 'F':
        recipes = {'T3F "כפול X."': ('כפול ' + text + '.', True, False), 'T3cF "כפול, X."': ('כפול, ' + text + '.', True, False)}
    for name, (car, L, R) in recipes.items():
        a, tid, _ = lib.synth(lib.ipa_of(car, w), 0)
        u0, u1, c = lib.locate(alone, a, rate)
        x, s, e = lib.cut(a, rate, u0, u1, left=L, right=R)
        lib.write(f'{lib.TMP}/rec-{uid}-{name.split()[0]}.wav', x, rate)
        h = lib.listen(text, x, rate)
        r[name] = {'f0': lib.f0_stats(lib.speech_only(x, rate), rate), 'heard': h['asr'], 'rank': h['rank'], 'cut': [round(s, 3), round(e, 3)], 'dtw': round(c, 3)}
    res['units'][f'{ln}|{uid}|{mf}'] = r
    def d(f):
        if not f or not r['ctx']: return 'n/a'
        return ' '.join(f'{k} {lib.st(f[k], r["ctx"][k]):+.1f}' for k in ('on', 'med', 'end'))
    print(f'line {ln} {uid} {mf} "{text}" ctx {r["ctx"]} (vs voice {lib.st(r["ctx"]["med"], voice_med):+.1f} st)', flush=True)
    print(f'   alone: {d(r["alone"])}', flush=True)
    for name in recipes:
        print(f'   {name}: {d(r[name]["f0"])}  heard "{r[name]["heard"]}" rank {r[name]["rank"]}', flush=True)
    json.dump(res, open(lib.PROTO + '/results-recipe.json', 'w'), ensure_ascii=False, indent=1)
