"""Recording time on this machine: 50 number clips from the inventory (not used in the prototype), made with the full recipe chain
(reference take, carrier takes, cut, turbo ear, large-v3 on a miss, seed retakes, fallbacks) from an empty cache; then 15 fragments
(stand-in template "<fragment> תשע.") and the 6 new whole sentences, also from an empty cache. Writes proto/results-batch50.json."""
import sys, os, json, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import lib, spec, clipmaker
lib.CACHE = lib.PROTO + '/cache-batch50'; os.makedirs(lib.CACHE, exist_ok=True)
inv = json.load(open(lib.MV + '/hebrew-numbers.json'))['inventory']
used = {u[1] for L in spec.LINES for s in L['sents'] for u in s.get('units', []) if u[0] == 'n'}
SIGN = {'w:ועוד', 'w:פחות', 'w:כפול', 'w:חלקי', 'w:שווה', 'w:כמה', 'w:נקודה', 'w:גדול', 'w:קטן', 'w:בערך', 'w:פי'}
pool = [e for e in inv if e['id'] not in used and not e['id'].startswith('pv1:') and (not e['id'].startswith('w:') or e['id'] in SIGN)]
rnd = random.Random(20261222)
pick = rnd.sample(pool, 50)
lib.voice(); lib.ear('turbo'); lib.ear('large')        # loaded before the clock starts (once per run)
res = {'numbers': [], 'fragments': [], 'sentences': []}
t_all = time.time()
for e in pick:
    mf = rnd.choice(list(e['variants'])) if len(e['variants']) > 1 else e['variants']
    uipa = e.get('ipa') or e['ipa_g2p']
    t = time.time()
    x, recipe, tk, asr, stats = clipmaker.make_number_clip(e['id'], mf, e['text'], uipa)
    dt = time.time() - t
    res['numbers'].append({'id': e['id'], 'mf': mf, 'text': e['text'], 'recipe': recipe, 'take': tk, 'asr': asr, 'secs': round(dt, 2), **{k: round(v, 2) for k, v in stats.items()}})
    print(f'{e["id"]} {mf} "{e["text"]}": {recipe} take {tk} "{asr}" {dt:.1f} s ({stats["synths"]} synths, {stats["hears"]} hears)', flush=True)
    json.dump(res, open(lib.PROTO + '/results-batch50.json', 'w'), ensure_ascii=False, indent=1)
t_num = time.time() - t_all
frs = json.load(open(lib.MV + '/design/fragments-est.json'))
fpick = rnd.sample([f for f in frs if not f['spoken'].endswith(('.', '?', '!'))], 15)
rate = lib.sr()
t0f = time.time()
for f in fpick:
    text = f['spoken']; car = text + ' תשע.'; n = len(text.split())
    t = time.time(); st = {'synths': 0, 'hears': 0}
    ref, _, _ = lib.synth(lib.ipa_of(text + ',', spec.SHAVE), 0); st['synths'] += 1
    uipa = lib.ipa_of(text, spec.SHAVE); ok = None
    for tk in range(3):
        a, tid, _ = lib.synth(lib.ipa_of(car, spec.SHAVE), tk); st['synths'] += 1
        r0, r1, how = lib.region_of(a, rate, car, 0, n); seg = a[int(r0 * rate):int(r1 * rate)]
        t0_, t1_, c = lib.locate(ref, seg, rate)
        x, s, e_, h = lib.cut3(a, rate, t0_ + r0, t1_ + r0, uipa, left=False, right=True)
        hr = lib.listen(text, x, rate); st['hears'] += 2 + ('asr2' in hr)          # + the word-times pass
        if 'asr2' not in hr and hr['rank'] < 2:
            ok = (tk, hr['asr']); break
    dt = time.time() - t
    res['fragments'].append({'text': text, 'ok': ok, 'secs': round(dt, 2), **st})
    print(f'frag "{text}": {ok} {dt:.1f} s', flush=True)
    json.dump(res, open(lib.PROTO + '/results-batch50.json', 'w'), ensure_ascii=False, indent=1)
t_frag = time.time() - t0f
W = json.load(open(lib.PROTO + '/results-whole.json'))
t0s = time.time()
for k, w in W.items():
    if not k.startswith('sent|'): continue
    t = time.time()
    a, r = lib.best_take(w['text'], w['ipa'])
    res['sentences'].append({'text': w['text'], 'take': r['take'], 'secs': round(time.time() - t, 2)})
    print(f'sentence "{w["text"]}": take {r["take"]} {time.time() - t:.1f} s', flush=True)
t_sent = time.time() - t0s
res['totals'] = {'numbers_s': round(t_num, 1), 'fragments_s': round(t_frag, 1), 'sentences_s': round(t_sent, 1),
                 'per_number_clip_s': round(t_num / 50, 2), 'per_fragment_s': round(t_frag / len(fpick), 2), 'per_sentence_s': round(t_sent / len(res['sentences']), 2)}
json.dump(res, open(lib.PROTO + '/results-batch50.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res['totals']), flush=True)
