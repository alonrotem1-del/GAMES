import sys; sys.path.insert(0, '/tmp/claude-0/s/597170894939/scratchpad/mathvoice/proto/src')
import lib, spec
print('pack-check', [k for k in ('p.ב.m:17','f:90','f.u:90','f.u:20','f:9','m:9') if k not in spec.NUMS])
for L in spec.LINES:
    w = spec.line_words(L)
    print(L['n'], lib.ipa_of(L['said'], w))
    for s in L['sents']:
        if s.get('whole') and s['src'] == 'new':
            print('   whole:', s['text'], '->', lib.ipa_of(s['text'], dict(spec.SHAVE, **s.get('words', {}))))
seen=set()
for f,(c,a,b) in spec.FRAGS.items():
    if c in seen: continue
    seen.add(c); print('frag carrier:', c, '->', lib.ipa_of(c, spec.CARRIER_WORDS))
for u in ['m:13','pv:עשרות:1','pv.u:אחדות:6','p.ב.m:12','f:8','f:18','fr.u:2','f.u:30']:
    t, ipa = spec.unit(u); print('unit', u, t, ipa, '| carrier:', lib.ipa_of('כפול ' + t + ' כפול.', spec.word_ipa(u)))
