"""STITCHED clips: every number unit and fragment the 8 lines use, each made the way the pipeline would make it, heard by the ear,
retaken with other seeds when misheard, with a fallback recipe. Writes proto/clips/<n>.wav + proto/results-clips.json."""
import sys, os, json, time, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec
CH_rank = lambda ref, hyp: lib.CH.judge(ref, hyp)[0]
OUT = lib.PROTO + '/clips'; os.makedirs(OUT, exist_ok=True)
RES = lib.PROTO + '/results-clips.json'
res = json.load(open(RES)) if os.path.exists(RES) and '--fresh' not in sys.argv else {}
rate = lib.sr()
W = json.load(open(lib.PROTO + '/results-whole.json'))
# the parts' loudness target: the median speech RMS of the whole takes (all at -16 LUFS)
TARGET = float(np.median([lib.voiced_rms(sf.read(f'{lib.PROTO}/whole/' + (f'line{k[4:]}.wav' if k.startswith('line') else r['file']), dtype='float32')[0], rate)
                          for k, r in W.items()]))
def log(m): print(m, flush=True)
TAKES = 4

need = []
for L in spec.LINES:
    for s in L['sents']:
        for u in s.get('units', []):
            key = f'n|{u[1]}|{u[2]}' if u[0] == 'n' else f'x|{u[1]}'
            if key not in need:
                need.append(key)
log(f'{len(need)} clips; loudness target {20*np.log10(TARGET):.1f} dBFS speech RMS')

def try_recipe(text, ref, carrier_text, words, left, right, ear_text, uipa, wr=None, n_takes=TAKES):
    """seeds 0..TAKES of one carrier; returns the accepted cut or None, and every try. A cut is accepted only when the turbo ear
    alone hears it right (no rescue by large-v3: a rescued cut often keeps a sound of the carrier); a whole take as check-he.py does"""
    ipa = lib.ipa_of(carrier_text, words)
    tries = []
    for tk in range(n_takes + 1):
        a, tid, meta = lib.synth(ipa, tk)
        how = ''
        if left or right:
            if wr:
                r0, r1, rhow = lib.region_of(a, rate, carrier_text, *wr)
                seg = a[int(r0 * rate):int(r1 * rate)]
                t0, t1, c = lib.locate(ref, seg, rate); t0 += r0; t1 += r0
            else:
                t0, t1, c = lib.locate(ref, a, rate)
            x, s, e, how = lib.cut3(a, rate, t0, t1, uipa, left=left, right=right)
            span = [round(s, 3), round(e, 3)]
        else:
            x, span, c = a, None, 0.0
        h = lib.listen(ear_text, x, rate)
        if (left or right) and 'asr2' in h:
            h['rank'] = 2 if CH_rank(ear_text, h['asr']) == 2 else h['rank']
        tries.append({'take': tk, 'carrier': carrier_text, 'tid': tid, 'asr': h['asr'], 'asr2': h.get('asr2'), 'rank': h['rank'], 'cut': span, 'how': how,
                      'dtw': round(c, 3), 'synth_s': meta['secs'], 'x': x})
        log(f'    {carrier_text} take {tk}: rank {h["rank"]} "{h["asr"]}"' + (f' | large "{h.get("asr2")}"' if 'asr2' in h else ''))
        if h['rank'] < 2:
            return tries[-1], tries
    return None, tries

for key in need:
    if key in res:
        continue
    t_start = time.time()
    if key.startswith('n|'):
        _, uid, mf = key.split('|')
        text, uipa = spec.unit(uid)
        words = dict(spec.word_ipa(uid), **{'אחת': 'ʔaχˈat'})
        ref, _, _ = lib.synth(lib.ipa_of(text + (',' if mf == 'M' else '.'), words), 0)
        chain = ([('T3 both-side carrier', 'כפול ' + text + ' כפול.', True, True)] +
                 ([('T3a both-side carrier, אחת after (a unit ending in a vowel: "כפול" puts a k into its last vowel)', 'כפול ' + text + ' אחת.', True, True)]
                  if lib.last_sound(uipa) in lib.VOWELS_IPA else []) +
                 [('T2 carrier after', text + ' כפול.', False, True), ('T1 alone with a comma', text + ',', False, False)] if mf == 'M' else
                 [('T3cF carrier before, comma', 'כפול, ' + text + '.', True, False), ('T3F carrier before', 'כפול ' + text + '.', True, False),
                  ('T1F alone with a period', text + '.', False, False)])
    else:
        text = key[2:]
        car, i0, i1 = spec.FRAGS[text]
        cw = car.split()
        words = spec.CARRIER_WORDS
        end = text[-1] in '.?!'
        ref, _, _ = lib.synth(lib.ipa_of(text if end else text + ',', words), 0)
        uipa = lib.ipa_of(text, words)
        chain = [('template sentence', car, i0 > 0, i1 < len(cw), (i0, i1)), ('alone', text if end else text + ',', False, False)]
    log(f'{key}')
    got, all_tries = None, []
    for ci, item in enumerate(chain):
        name, car, L, R = item[:4]
        g, tries = try_recipe(text, ref, car, words, L, R, text, uipa, item[4] if len(item) > 4 else None, TAKES if ci == 0 else 2)
        all_tries += [dict({k: v for k, v in t.items() if k != 'x'}, recipe=name) for t in tries]
        if g:
            got = dict(g, recipe=name); break
    if not got:       # nothing heard right: the last recipe (the unit alone) take 0, flagged
        log('    !! no take heard right; keeping the unit alone, take 0')
        name, car = chain[-1][0], chain[-1][1]
        a0, tid0, _ = lib.synth(lib.ipa_of(car, words), 0)
        got = {'x': a0, 'recipe': name + ' (misheard)', 'take': 0, 'carrier': car, 'asr': all_tries[-1]['asr'] if all_tries else '', 'rank': 2, 'cut': None}
    x = got['x']
    xn = lib.norm_part(x, rate, TARGET)
    fn = hashlib.sha1(key.encode()).hexdigest()[:10]
    lib.write(f'{OUT}/{fn}.wav', xn, rate)
    res[key] = {'file': fn + '.wav', 'text': text, 'recipe': got['recipe'], 'take': got['take'], 'carrier': got['carrier'], 'asr': got['asr'],
                'rank': got['rank'], 'cut': got['cut'], 'how': got.get('how', ''), 'ipa': uipa, 'tries': all_tries, 'secs': round(time.time() - t_start, 1),
                'f0': lib.f0_stats(lib.speech_only(xn, rate), rate)}
    json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1)
log('done')
