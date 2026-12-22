"""The same measures in the WHOLE take, at the same word boundaries: each stitched sentence is aligned onto the whole line (DTW), each
join is mapped to the whole take, and the pitch step and the silence there are measured. Adds 'whole_at' to the joins of results-render.json."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec
R = 24000; HOP = 0.01
P = lib.PROTO
RR = json.load(open(P + '/results-render.json'))
GAP = {'+': 0, '~': 30, ',': 140}
def stats_before(a, t, w=0.25):
    seg = a[max(0, int((t - w) * R)):int(t * R)]; f = lib.yin_f0(seg, R); v = f[f > 0]
    return float(np.median(v[-10:])) if len(v) >= 4 else None
def stats_after(a, t, w=0.25):
    seg = a[int(t * R):int((t + w) * R)]; f = lib.yin_f0(seg, R); v = f[f > 0]
    return float(np.median(v[:10])) if len(v) >= 4 else None
def silence(a, t, w=0.12):
    n = int(0.005 * R); seg = a[max(0, int((t - w) * R)):int((t + w) * R)]; k = len(seg) // n
    e = 20 * np.log10(np.sqrt((seg[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12)) < -45
    i = k // 2
    if not e[i]:
        # nearest quiet run within 30 ms
        c = [j for j in range(max(0, i - 6), min(k, i + 7)) if e[j]]
        if not c: return 0
        i = min(c, key=lambda j: abs(j - k // 2))
    a_, b_ = i, i
    while a_ > 0 and e[a_ - 1]: a_ -= 1
    while b_ < k - 1 and e[b_ + 1]: b_ += 1
    return (b_ - a_ + 1) * 5
for L in spec.LINES:
    r = RR['lines'][str(L['n'])]
    whole, _ = sf.read(f'{P}/lines/line{L["n"]}-whole.wav', dtype='float32')
    st, _ = sf.read(f'{P}/lines/line{L["n"]}-stitched.wav', dtype='float32')
    Qw, _ = lib.mfcc(whole, R, hop=HOP)
    # positions of the sentences in the stitched render, to cut each stitched sentence back out
    t = 0.0
    import re
    C = json.load(open(P + '/results-clips.json'))
    for si, s in enumerate(L['sents']):
        rs = r['sents'][si]
        if s.get('whole'):
            # length of that whole sentence buffer: recompute as step_render did
            pass
    # simpler: align each stitched sentence by re-rendering its buffer
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import importlib
    for si, s in enumerate(L['sents']):
        if s.get('whole'): continue
        rs = r['sents'][si]
        # rebuild the sentence buffer and the join times exactly as step_render
        chans, joins_t, pos = [], [], 0
        for ui, u in enumerate(s['units']):
            k = f'n|{u[1]}|{u[2]}' if u[0] == 'n' else f'x|{u[1]}'
            a = lib.decode_mp3(lib.to_pack_mp3(f'{P}/clips/{C[k]["file"]}', 32), R)
            b0, b1 = lib.runtime_span(a, R); chans.append(a[b0:b1])
        gaps = [j['gap_ms'] for j in rs['joins']]
        buf = lib.he_join(chans, gaps, R)
        for i in range(len(chans) - 1):
            pos += len(chans[i]); joins_t.append((pos + gaps[i] / 2000 * R) / R); pos += int(round(gaps[i] / 1000 * R))
        Rs, _ = lib.mfcc(buf, R, hop=HOP)
        path = lib.subseq_dtw_path(Rs, Qw)
        for j, tj in zip(rs['joins'], joins_t):
            fi = min(len(Rs) - 1, int(tj / HOP)); tw = path.get(fi, path[max(k for k in path if k <= fi)]) * HOP
            fb, fa = stats_before(whole, tw), stats_after(whole, tw)
            j['whole_at'] = {'t': round(tw, 3), 'f0_end': fb and round(fb, 1), 'f0_next_on': fa and round(fa, 1),
                             'pitch_step_st': round(float(lib.st(fa, fb)), 1) if fb and fa else None, 'silence_ms': silence(whole, tw)}
            print(L['n'], j['a'], j['join'], j['b'], '| stitched', j['pitch_step_st'], 'st', j['heard_silence_ms'], 'ms | whole', j['whole_at']['pitch_step_st'], 'st', j['whole_at']['silence_ms'], 'ms', flush=True)
json.dump(RR, open(P + '/results-render.json', 'w'), ensure_ascii=False, indent=1)
