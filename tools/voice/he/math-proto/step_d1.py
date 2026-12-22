"""Decision D1 by ear (review): line 2 said with "עשרת אחת" (the design's default) and with "אחת עשרות" (the screen's word order).
Whole takes, the same settings. Writes proto/d1-choice.mp3 (A, 1.2 s, B) and proto/results-d1.json."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import lib, spec
R = 24000
w = dict(spec.word_ipa('pv:מאות:6', 'pv:עשרות:1', 'pv.u:אחדות:6'), **{'עשרות': 'ʔasaʁˈot'})
res, outs = {}, []
for tag, text in (('A', 'שש מאות, עשרת אחת ושש אחדות.'), ('B', 'שש מאות, אחת עשרות ושש אחדות.')):
    ipa = lib.ipa_of(text, w)
    a, r = lib.best_take(text, ipa)
    p = f'{lib.PROTO}/tmp/d1-{tag}.wav'; lib.write(p, a, lib.sr())
    x = lib.decode_mp3(lib.to_pack_mp3(p, 32), R)
    outs.append(x)
    res[tag] = {'text': text, 'ipa': ipa, 'take': r['take'], 'asr': r['asr'], 'rank': r['rank']}
    print(tag, text, ipa, r['take'], r['asr'], r['rank'], flush=True)
lib.mp3_out(np.concatenate([outs[0], np.zeros(int(1.2 * R), np.float32), outs[1]]), R, lib.PROTO + '/d1-choice.mp3')
json.dump(res, open(lib.PROTO + '/results-d1.json', 'w'), ensure_ascii=False, indent=1)
