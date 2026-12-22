"""What full coverage would cost under design H with the review's corrections: clips, minutes, MB at 32 kb/s, measured on this
prototype's own clips (duration per syllable, MP3 bytes per second). Recording time comes from step_batch50.py. Writes proto/cost.json."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec
P = lib.PROTO; MV = lib.MV
C = json.load(open(P + '/results-clips.json'))
W = json.load(open(P + '/results-whole.json'))
inv = json.load(open(MV + '/hebrew-numbers.json'))['inventory']
frags = json.load(open(MV + '/design/fragments-est.json'))
syl = lambda ipa: len(lib.SY.VOWELS.findall(re.sub(r'<[^>]*>', '', ipa)))
rate = lib.sr()

# 1. measured: finished clip length (60 ms pads) and pack MP3 bytes, per kind
rows = []
for k, c in C.items():
    a, r = sf.read(f'{P}/clips/{c["file"]}', dtype='float32')
    b = len(lib.to_pack_mp3(f'{P}/clips/{c["file"]}', 32))
    kind = 'frag' if k.startswith('x|') else ('M' if k.endswith('|M') else 'F')
    rows.append({'k': k, 'kind': kind, 'syl': syl(c['ipa']), 'dur': len(a) / r, 'bytes': b, 'recipe': c['recipe'], 'tries': len(c['tries'])})
for k, w in W.items():
    if k.startswith('sent|'):
        a, r = sf.read(f'{P}/whole/{w["file"]}', dtype='float32')
        b = len(lib.to_pack_mp3(f'{P}/whole/{w["file"]}', 32))
        rows.append({'k': k, 'kind': 'sentence', 'syl': syl(w['ipa']), 'dur': len(a) / r, 'bytes': b, 'letters': len(re.findall(r'[א-ת]', k))})
fit = {}
for kind in ('M', 'F', 'frag', 'sentence'):
    xs = np.array([r['syl'] for r in rows if r['kind'] == kind], float); ys = np.array([r['dur'] for r in rows if r['kind'] == kind])
    A = np.vstack([np.ones_like(xs), xs]).T
    a0, a1 = np.linalg.lstsq(A, ys, rcond=None)[0]
    fit[kind] = {'n': len(xs), 'a': round(float(a0), 3), 'b': round(float(a1), 3), 'resid_sd': round(float(np.std(ys - (a0 + a1 * xs))), 3)}
dd = np.array([r['dur'] for r in rows]); bb = np.array([r['bytes'] for r in rows])
b1, b0 = np.polyfit(dd, bb, 1)
byt = lambda d: b0 + b1 * d
dur = lambda kind, s: fit[kind]['a'] + fit[kind]['b'] * s

# 2. the inventory under the design with the review's corrections
SIGN = {'w:ועוד', 'w:פחות', 'w:כפול', 'w:חלקי', 'w:שווה', 'w:כמה', 'w:נקודה', 'w:גדול', 'w:קטן', 'w:בערך', 'w:פי'}
num_clips = []
dropped = {'pv1 (duplicates pv:*:1)': 0, 'w: unit words (they are fragments)': 0}
for e in inv:
    if e['id'].startswith('pv1:'):
        dropped['pv1 (duplicates pv:*:1)'] += len(e['variants']); continue
    if e['id'].startswith('w:') and e['id'] not in SIGN:
        dropped['w: unit words (they are fragments)'] += len(e['variants']); continue
    for v in e['variants']:
        num_clips.append((e['id'], v, e['syl']))
# added by the review: ומ-12 (g2.dur hint), Q takes for yes/no questions ("האם 345 מתחלק ב-3?": ב-2..10)
num_clips.append(('p.ומ:12', 'M', 4))
for n in range(2, 11):
    num_clips.append((f'p.ב:{n}', 'Q', next(e['syl'] for e in inv if e['id'] == f'p.ב:{n}')))
# place-value phrases (§2.4 as the review trims it): מאות 1-9, עשרות 0-10, ו + אחדות 0-9 (d1); שלמים 2-6 (d2), M and F each
pv = [('pv:מאות:%d' % n, 3) for n in range(1, 10)] + [('pv:עשרות:%d' % n, 4) for n in range(0, 11)] + [('pv.u:אחדות:%d' % n, 5) for n in range(0, 10)] + \
     [('pv:שלמים:%d' % n, 4) for n in range(2, 7)]
for i, s in pv:
    num_clips += [(i, 'M', s), (i, 'F', s)]
v = lib.voice()
fr_syl = [syl(lib.ipa_of(f['spoken'], spec.SHAVE)) for f in frags]
whole_fixed = (132, 7.0 * 60)
whole_free = (218, 8.5 * 60)
tot = {}
def add(name, n, secs, b):
    tot[name] = {'clips': n, 'minutes': round(secs / 60, 1), 'MB': round(b / 1e6, 2)}
ns = [dur('F' if v_ in 'FQ' else 'M', s) for _, v_, s in num_clips]
add('number clips (hebrew-numbers.json, review-trimmed, + ומ-12 and 9 Q takes)', len([c for c in num_clips if not c[0].startswith('pv')]),
    sum(d for d, c in zip(ns, num_clips) if not c[0].startswith('pv')), sum(byt(d) for d, c in zip(ns, num_clips) if not c[0].startswith('pv')))
add('place-value phrases', len([c for c in num_clips if c[0].startswith('pv')]), sum(d for d, c in zip(ns, num_clips) if c[0].startswith('pv')),
    sum(byt(d) for d, c in zip(ns, num_clips) if c[0].startswith('pv')))
fd = [dur('frag', s) for s in fr_syl]
add('fragments (design estimate, 564)', len(frags), sum(fd), sum(byt(d) for d in fd))
# whole sentences: the design's minutes (0.101 s a letter + 60 ms pads), bytes at the measured rate
add('fixed digit sentences, whole', whole_fixed[0], whole_fixed[1], whole_fixed[0] * b0 + b1 * whole_fixed[1])
add('digit-free sentences of digit lines, whole (lower bound)', whole_free[0], whole_free[1], whole_free[0] * b0 + b1 * whole_free[1])
total = {'clips': sum(t['clips'] for t in tot.values()), 'minutes': round(sum(t['minutes'] for t in tot.values()), 1), 'MB': round(sum(t['MB'] for t in tot.values()), 2)}
out = {'fit_seconds': fit, 'bytes': {'per_second': round(float(b1)), 'per_clip': round(float(b0))}, 'dropped': dropped, 'parts': tot, 'total': total,
       'measured_clips': rows, 'fragment_syllables_mean': round(float(np.mean(fr_syl)), 2)}
json.dump(out, open(P + '/cost.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: out[k] for k in ('fit_seconds', 'bytes', 'dropped', 'parts', 'total', 'fragment_syllables_mean')}, ensure_ascii=False, indent=1))
