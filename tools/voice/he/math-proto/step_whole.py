"""WHOLE: each line's spoken form as one take; and the new whole sentences the stitched lines use. Writes proto/whole/*.wav and proto/results-whole.json"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, spec
OUT = lib.PROTO + '/whole'; os.makedirs(OUT, exist_ok=True)
RES = lib.PROTO + '/results-whole.json'
res = json.load(open(RES)) if os.path.exists(RES) else {}
def log(m): print(m, flush=True)
t0 = time.time()
for L in spec.LINES:
    k = f'line{L["n"]}'
    if k in res: continue
    ipa = lib.ipa_of(L['said'], spec.line_words(L))
    log(f'line {L["n"]}: {L["said"]}')
    a, r = lib.best_take(L['said'], ipa, log=log)
    lib.write(f'{OUT}/{k}.wav', a, lib.sr())
    res[k] = dict(r, text=L['said'], ipa=ipa)
    json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1)
for L in spec.LINES:
    for s in L['sents']:
        if not (s.get('whole') and s['src'] == 'new'): continue
        k = 'sent|' + s['text']
        if k in res: continue
        ipa = lib.ipa_of(s['text'], dict(spec.SHAVE, **s.get('words', {})))
        log(f'sentence: {s["text"]}')
        a, r = lib.best_take(s['text'], ipa, log=log)
        lib.write(f'{OUT}/s-{r["tid"]}.wav', a, lib.sr())
        res[k] = dict(r, text=s['text'], ipa=ipa, file=f's-{r["tid"]}.wav')
        json.dump(res, open(RES, 'w'), ensure_ascii=False, indent=1)
log(f'done in {time.time()-t0:.0f} s')
