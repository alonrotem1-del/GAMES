"""heJoin: the join of one stitched sentence, as the game plays it (the contract between the seam tuning, the runtime in core.js and the
offline renderers of the pipeline). Pure numpy; a port of the runtime's rule, so an offline render is exactly what plays.

    he_join(clips, joins, J, rate, kinds=None) -> np.float32 array
    layout(clips, joins, J, rate, kinds=None) -> (the same array, where each span starts, each span's length)
    span(clip, rate, J, kind=None) -> (start, end) samples
    join_kinds(u, text_of, kind_of) -> (clip ids, join kinds) for a Say's u list
    python -I hejoin.py          writes hejoin-vectors.json
    python -I hejoin.py --js     checks every vector against the runtime's heJoin in robi/core.js (through tools/voice/he/hejoin.js)

Inputs: clips = mono float PCM at one rate (each part decoded on its own); joins[i] is the kind of the join between clip i and i+1:
'num' (inside one number), 'word' (number <-> fragment, noun or sign word), 'comma' (a ',' marker in the Say's u), each with an
optional '+same' ('num+same', 'word+same', 'comma+same') when the last letter of the left unit's words equals the first letter of the
right unit's words (final letters folded: ם = מ). J is he.js join.

The rule, exactly:
round(x) below is floor(x + 0.5), as JavaScript's Math.round (not Python's round(), which goes to even).
1. Speech span of a clip: windows of w = round(rate / 100) samples from sample 0 (only whole windows); a window's level is
   20 log10(sqrt(mean(x^2) + 1e-12)) dBFS; take the first and the last window with level >= J.db; the span runs from the first one's
   start minus round(pre * rate / 1000) to the last one's end plus round(post * rate / 1000), clamped to the clip. [pre, post] is
   J.guard, or J.guards[kind] when J has a guards table and the clip's kind ('n' a number unit, 'x' a fragment) is in it. A clip with no
   window over J.db keeps all its samples.
2. Gap g (ms) after clip i = J[kind] + (J.same when '+same'). G = round(g * rate / 1000) samples.
3. G >= 0: G samples of silence between the two spans, and a raised-cosine fade of F = min(round(J.fade * rate / 1000), floor(n / 2))
   samples at that edge of each span (fade-in gain 0.5 - 0.5 cos(pi (k + 0.5) / F), k = 0..F-1; fade-out the same reversed). The first
   span's start and the last span's end are faded the same way.
4. G < 0: the spans overlap by O = min(-G, floor(nL / 2), floor(nR / 2)) samples; over the overlap the left span is multiplied by
   cos(pi/2 (k + 0.5) / O) and the right span by sin(pi/2 (k + 0.5) / O), k = 0..O-1 (an equal-power crossfade), and summed. No other
   fade at that join.
5. Output: the spans laid one after the other with those gaps and overlaps, summed, as one float32 buffer (played by one source node).
"""
import math
import re
import numpy as np

# he.js join as the prototype played it (plan.md §4.3), and the tuned table (docs/math-voice/prototype.md, "Seam tuning")
LEGACY = {'num': 0, 'word': 30, 'comma': 140, 'same': 30, 'guard': [15, 25], 'fade': 4, 'db': -45}
TUNED = {'num': -35, 'word': -25, 'comma': 100, 'same': 30, 'guard': [15, 25], 'fade': 4, 'db': -45}


def rnd(x):
    """round half up, as JavaScript's Math.round (Python's round() goes to even: at 44.1 kHz 25 ms is 1103 samples here, 1102 there)"""
    return int(math.floor(x + 0.5))


def span(a, rate, J, kind=None):
    w = rnd(rate / 100)
    k = len(a) // w
    if k == 0:
        return 0, len(a)
    x = np.asarray(a[:k * w], np.float64).reshape(k, w)
    lev = 20 * np.log10(np.sqrt((x * x).mean(1) + 1e-12))
    on = np.where(lev >= J['db'])[0]
    if not len(on):
        return 0, len(a)
    g = (J.get('guards') or {}).get(kind) or J['guard']
    s = max(0, int(on[0]) * w - rnd(g[0] * rate / 1000))
    e = min(len(a), (int(on[-1]) + 1) * w + rnd(g[1] * rate / 1000))
    return s, e


def gap_ms(J, kind):
    base, _, same = kind.partition('+')
    return J[base] + (J['same'] if same == 'same' else 0)


def _fade(n, F):
    F = min(F, n // 2)
    if F < 1:
        return np.ones(0), 0
    k = np.arange(F)
    return 0.5 - 0.5 * np.cos(np.pi * (k + 0.5) / F), F


def he_join(clips, joins, J, rate, kinds=None):
    """one buffer for one sentence (the rule above). clips: list of 1-D arrays; joins: len(clips) - 1 kinds; kinds: 'n' / 'x' per clip"""
    return layout(clips, joins, J, rate, kinds)[0]


def layout(clips, joins, J, rate, kinds=None):
    assert len(joins) == len(clips) - 1
    sp = [np.asarray(c[slice(*span(c, rate, J, kinds[i] if kinds else None))], np.float64) for i, c in enumerate(clips)]
    G = [rnd(gap_ms(J, k) * rate / 1000) for k in joins]
    F0 = rnd(J['fade'] * rate / 1000)
    # overlaps first (they fix where each span goes), then the gain of each span's two edges
    O = [min(-g, len(sp[i]) // 2, len(sp[i + 1]) // 2) if g < 0 else 0 for i, g in enumerate(G)]
    pos, p = [], 0
    for i, s in enumerate(sp):
        pos.append(p)
        if i < len(sp) - 1:
            p += len(s) + (G[i] if G[i] >= 0 else -O[i])
    out = np.zeros(pos[-1] + len(sp[-1]), np.float64)
    for i, s in enumerate(sp):
        s = s.copy(); n = len(s)
        # left edge
        if i > 0 and G[i - 1] < 0 and O[i - 1] > 0:
            o = O[i - 1]; s[:o] *= np.sin(np.pi / 2 * (np.arange(o) + 0.5) / o)
        else:
            r, F = _fade(n, F0)
            if F: s[:F] *= r
        # right edge
        if i < len(sp) - 1 and G[i] < 0 and O[i] > 0:
            o = O[i]; s[n - o:] *= np.cos(np.pi / 2 * (np.arange(o) + 0.5) / o)
        else:
            r, F = _fade(n, F0)
            if F: s[n - F:] *= r[::-1]
        out[pos[i]:pos[i] + n] += s
    return out.astype(np.float32), pos, [len(s) for s in sp]


FINAL = str.maketrans('ךםןףץ', 'כמנפצ')


def letters(t):
    return re.sub(r'[^\u05d0-\u05ea]', '', t).translate(FINAL)


def same_letter(left, right):
    a, b = letters(left), letters(right)
    return bool(a) and bool(b) and a[-1] == b[0]


def join_kinds(u, text_of, kind_of):
    """a Say's u ('n|..', 'x|..', ',') -> (clip ids, join kinds). text_of(id) = the unit's words; kind_of(a, b) = 'num' or 'word' for two
    neighbouring clip ids (that choice is the runtime's: inside one number or not)"""
    ids, joins, comma = [], [], False
    for x in u:
        if x == ',':
            comma = True; continue
        if ids:
            k = 'comma' if comma else kind_of(ids[-1], x)
            joins.append(k + ('+same' if same_letter(text_of(ids[-1]), text_of(x)) else ''))
        ids.append(x); comma = False
    return ids, joins


# ---------- test vectors: the same cases must give the same numbers in the runtime's heJoin (python -I hejoin.py writes them) ----------
def _clip(rate, parts):
    """a test clip: (ms of silence | (ms, Hz, amplitude) of a sine burst), deterministic"""
    out = []
    for p in parts:
        if isinstance(p, (int, float)):
            out.append(np.zeros(rnd(p * rate / 1000)))
        else:
            ms, hz, amp = p
            n = rnd(ms * rate / 1000)
            out.append(amp * np.sin(2 * np.pi * hz * np.arange(n) / rate))
    return np.concatenate(out).astype(np.float32)


def vectors():
    cases = []
    for rate in (24000, 44100, 48000):
        A = _clip(rate, [60, (5, 200, 0.004), (200, 220, 0.3), (8, 220, 0.003), 60])
        B = _clip(rate, [57, (300, 180, 0.25), 63])
        Cc = _clip(rate, [40, (3, 300, 0.002), (120, 300, 0.2), 40])
        for J, joins in ((LEGACY, ['word', 'num+same']), (TUNED, ['word', 'num']), (TUNED, ['comma', 'word+same']),
                         (dict(TUNED, guards={'x': [5, 10]}), ['num', 'word'])):
            out, pos, lens = layout([A, B, Cc], joins, J, rate, ['n', 'x', 'n'])
            cases.append({'rate': rate, 'J': J, 'joins': joins, 'kinds': ['n', 'x', 'n'],
                          'spans': [list(span(c, rate, J, k)) for c, k in zip([A, B, Cc], ['n', 'x', 'n'])],
                          'pos': pos, 'lens': lens, 'length': len(out), 'sum': round(float(np.sum(out, dtype=np.float64)), 6),
                          'sumsq': round(float(np.sum(out.astype(np.float64) ** 2)), 6),
                          'at': {str(i): round(float(out[i]), 7) for i in sorted({0, len(out) // 3, len(out) // 2, pos[1], pos[2], pos[1] + 5, len(out) - 1})}})
    return {'doc': 'heJoin test vectors (tools/voice/he/math-proto/hejoin.py). Clips are made by _clip(): silence and sine bursts; '
                   'A = [60 ms, 5 ms 200 Hz 0.004, 200 ms 220 Hz 0.3, 8 ms 220 Hz 0.003, 60 ms], B = [57 ms, 300 ms 180 Hz 0.25, 63 ms], '
                   'C = [40 ms, 3 ms 300 Hz 0.002, 120 ms 300 Hz 0.2, 40 ms], sin(2 pi f k / rate) from k = 0 in each burst, float32; '
                   'a piece of m ms is floor(m * rate / 1000 + 0.5) samples. '
                   'A port must give the same spans, positions and length, and sum / sumsq / samples within 1e-4.', 'cases': cases}


def check_js():
    """run every vector through the runtime's own heJoin (tools/voice/he/hejoin.js loads it from robi/core.js) and compare sample by
    sample; returns the number of cases that differ"""
    import json, os, subprocess, tempfile
    js = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hejoin.js')
    bad = 0
    with tempfile.TemporaryDirectory() as d:
        for i, c in enumerate(vectors()['cases']):
            rate = c['rate']
            clips = [_clip(rate, [60, (5, 200, 0.004), (200, 220, 0.3), (8, 220, 0.003), 60]), _clip(rate, [57, (300, 180, 0.25), 63]),
                     _clip(rate, [40, (3, 300, 0.002), (120, 300, 0.2), 40])]
            files = []
            for k, x in enumerate(clips):
                files.append(os.path.join(d, f'{i}-{k}.f32')); x.astype('<f4').tofile(files[-1])
            job = os.path.join(d, f'{i}.json')
            json.dump({'rate': rate, 'join': c['J'], 'clips': files, 'joins': c['joins'], 'kinds': c['kinds']}, open(job, 'w'))
            r = subprocess.run(['node', js, job, os.path.join(d, f'{i}.out')], capture_output=True, text=True)
            if r.returncode:
                print(r.stderr.strip()); bad += 1; continue
            got = np.fromfile(os.path.join(d, f'{i}.out'), '<f4')
            py = he_join(clips, c['joins'], c['J'], rate, c['kinds'])
            same = json.loads(r.stdout)['spans'] == c['spans'] and len(got) == len(py) and float(np.max(np.abs(got - py))) <= 1e-6
            bad += not same
            print(rate, c['joins'], 'same' if same else 'DIFFERENT')
    return bad


if __name__ == '__main__':
    import json, os, sys
    if sys.argv[1:] == ['--js']:
        sys.exit(1 if check_js() else 0)
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hejoin-vectors.json')
    json.dump(vectors(), open(p, 'w'), indent=1)
    print('wrote', p)
