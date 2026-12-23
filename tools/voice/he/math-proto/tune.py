"""Seam tuning for stitched maths lines (docs/math-voice/prototype.md, "Seam tuning"): render the prototype's 8 lines from a set of
part clips with a join table (hejoin.py, the runtime's rule), measure them against the WHOLE takes, and hear them with both ears.
Run with the voice venv's python and -I. Scratch only under mathvoice-b/tune/ (TUNE); the prototype's data (lib.PROTO) is only read."""
import sys, os, json, re, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec, hejoin

R = 24000
TUNE = lib.ROOT + '/mathvoice-b/tune'
os.makedirs(TUNE + '/tmp', exist_ok=True); os.makedirs(TUNE + '/cache', exist_ok=True)
lib.TMP = TUNE + '/tmp'
VOICE = '/home/user/GAMES/robi/voice'
H = json.loads(re.search(r'window\.VOICE_HE = (\{.*\});', open(VOICE + '/he.js', encoding='utf-8').read(), re.S).group(1))
W = json.load(open(lib.PROTO + '/results-whole.json'))
C0 = json.load(open(lib.PROTO + '/results-clips.json'))          # the prototype's parts (the OLD clip set)
RR0 = json.load(open(lib.PROTO + '/results-render.json'))        # the prototype's render, with the WHOLE measures at each join
JOIN_SYM = {'+': 'num', '~': 'word', ',': 'comma'}


# ---------- synthesis at any speed (the cache key has the speed; the prototype's cache is read too) ----------
def synth(ipa, take=0, speed=0.85):
    v = lib.voice()
    tid = lib.SY.take_id(v.voice, speed, ipa, take)
    for d in (TUNE + '/cache', lib.CACHE):
        p = f'{d}/{tid}.wav'
        if os.path.exists(p) and os.path.exists(p + '.json'):
            a, _ = sf.read(p, dtype='float32')
            return a, tid, json.load(open(p + '.json'))
    old = v.speed; v.speed = speed
    try:
        raw = v.take(ipa, lib.SY.seed_of(ipa, take))
    finally:
        v.speed = old
    a, speech = lib.SY.finish(raw, v.sr)
    p = f'{TUNE}/cache/{tid}.wav'
    sf.write(p, a, v.sr, subtype='PCM_16')
    a, _ = sf.read(p, dtype='float32')
    meta = {'ipa': ipa, 'take': take, 'speed': speed, 'seed': lib.SY.seed_of(ipa, take), 'speech': round(speech, 3), 'dur': round(len(a) / v.sr, 3)}
    json.dump(meta, open(p + '.json', 'w'), ensure_ascii=False)
    return a, tid, meta


# ---------- the game's decode of one take ----------
_mp3 = {}


def packed(wav):
    """a take as the game gets it: its own MP3 in the pack (24 kHz, 32 kb/s CBR), decoded"""
    if wav not in _mp3:
        _mp3[wav] = lib.decode_mp3(lib.to_pack_mp3(wav, 32), R)
    return _mp3[wav]


def pack_sentence(key):
    area, off, ln = H['lines'][key]
    b = open(f'{VOICE}/{H["files"][area]}', 'rb').read()[off:off + ln]
    return lib.decode_mp3(b, R)


def clip_key(u):
    return f'n|{u[1]}|{u[2]}' if u[0] == 'n' else f'x|{u[1]}'


def unit_text(key):
    return spec.unit(key.split('|')[1])[0] if key.startswith('n|') else key[2:]


def whole_sentence(s):
    return pack_sentence(s['text']) if s['src'] == 'pack' else packed(f'{lib.PROTO}/whole/{W["sent|" + s["text"]]["file"]}')


def whole_line(L):
    return packed(f'{lib.PROTO}/whole/line{L["n"]}.wav')


# ---------- join kinds ----------
def kinds_proto(s):
    """the prototype's own marks: '+' inside one number, '~' a word join, ',' a comma"""
    return [JOIN_SYM[j] for j in s['joins']]


def kinds_literal(s):
    """as a runtime would see them from the clip ids alone: two number units of one screen number -> num, a sign word (w:) or fragment
    next to anything -> word, the comma marker -> comma (in these 8 lines the comma is the only ','). The 'same letter' extra is added."""
    keys = [clip_key(u) for u in s['units']]
    out = []
    for i, j in enumerate(s['joins']):
        a, b = keys[i], keys[i + 1]
        if j == ',':
            k = 'comma'
        elif a.startswith('x|') or b.startswith('x|') or a.startswith('n|w:') or b.startswith('n|w:'):
            k = 'word'
        else:
            k = 'num'
        out.append(k)
    return out


def with_same(s, kinds):
    keys = [clip_key(u) for u in s['units']]
    return [k + ('+same' if hejoin.same_letter(unit_text(keys[i]), unit_text(keys[i + 1])) else '') for i, k in enumerate(kinds)]


# ---------- render ----------
def core(a, db=-45.0):
    """first and last 10 ms window at or over db (the speech without guards), samples"""
    w = R // 100; k = len(a) // w
    lev = 20 * np.log10(np.sqrt((a[:k * w].astype(np.float64).reshape(k, w) ** 2).mean(1) + 1e-12))
    on = np.where(lev >= db)[0]
    return (int(on[0]) * w, (int(on[-1]) + 1) * w) if len(on) else (0, len(a))


def render(clipset, J, kinds='proto', tempo=None):
    """the 8 lines rendered as the game would play them. clipset: {clip key: wav path}. tempo: optional {clip key: factor} applied to the
    decoded clip (ffmpeg atempo, a time compression of the part). Returns {n: {'audio', 'sents': [...]}}"""
    out = {}
    for L in spec.LINES:
        parts, sents = [], []
        for si, s in enumerate(L['sents']):
            if s.get('whole'):
                a = whole_sentence(s); parts.append(a); sents.append({'whole': True, 'len': len(a)}); continue
            keys = [clip_key(u) for u in s['units']]
            clips = [decoded(clipset[k], tempo and tempo.get(k)) for k in keys]
            ks = with_same(s, kinds_proto(s) if kinds == 'proto' else kinds_literal(s))
            nx = [k[0] for k in keys]
            buf, pos, lens = hejoin.layout(clips, ks, J, R, nx)
            spans = [hejoin.span(c, R, J, nx[i]) for i, c in enumerate(clips)]
            chans = [c[a:b] for c, (a, b) in zip(clips, spans)]
            cores = []
            for c, (a, b), p in zip(clips, spans, pos):
                c0, c1 = core(c)
                cores.append((p + max(0, c0 - a), p + min(b, c1) - a))
            joins = []
            for i in range(len(keys) - 1):
                end_l, start_r = pos[i] + lens[i], pos[i + 1]
                joins.append({'a': keys[i], 'b': keys[i + 1], 'kind': ks[i], 'sym': s['joins'][i], 'gap_ms': hejoin.gap_ms(J, ks[i]),
                              'center': (end_l + start_r) // 2})
            parts.append(buf)
            sents.append({'text': s['text'], 'keys': keys, 'buf': buf, 'chans': chans, 'pos': pos, 'lens': lens, 'cores': cores, 'joins': joins,
                          'len': len(buf)})
        a, t = [], 0
        for i, p in enumerate(parts):
            sents[i]['t0'] = t
            a.append(p); t += len(p)
            if i < len(parts) - 1:
                g = int((0.35 if re.search(r'[…:]$', L['sents'][i]['text']) else 0.25) * R)
                a.append(np.zeros(g, np.float32)); t += g
        out[L['n']] = {'audio': np.concatenate(a).astype(np.float32), 'sents': sents}
    return out


_dec = {}


def decoded(wav, tempo=None):
    """a part as the game decodes it; with tempo, time-compressed the way the pipeline would do it: on the finished WAV, before packing"""
    k = (wav, tempo)
    if k not in _dec:
        if tempo and tempo not in (1, 1.0, 'rb:1'):
            x, r = sf.read(wav, dtype='float32')
            y = atempo(x, tempo, r)
            p = f'{TUNE}/tmp/tempo/{os.path.basename(wav)[:-4]}-{tempo}.wav'
            os.makedirs(os.path.dirname(p), exist_ok=True)
            lib.write(p, y, r)
            wav = p
        _dec[k] = packed(wav)
    return _dec[k]


def atempo(a, f, rate=R):
    """time compression of a part by f (> 1 is faster): a float uses ffmpeg's atempo, 'rb:<f>' its rubberband filter (pitch kept)"""
    import subprocess
    if isinstance(f, str) and f.startswith('rb:'):
        flt = f'rubberband=tempo={float(f[3:]):.4f}:transients=smooth:detector=soft:phase=laminar:window=standard:smoothing=on:formant=preserved:pitchq=quality'
    else:
        flt = f'atempo={float(f):.4f}'
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-filter:a', flt, '-f', 'f32le', '-'],
                         input=np.asarray(a, np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()


# ---------- measures ----------
def silence_at(buf, pos, thr=-45.0):
    """length (ms) of the run of 5 ms frames under thr dBFS that holds sample pos (0 when pos is in sound)"""
    n = R // 200; k = len(buf) // n
    e = 20 * np.log10(np.sqrt((buf[:k * n].astype(np.float64).reshape(k, n) ** 2).mean(1) + 1e-12)) < thr
    i = min(k - 1, pos // n)
    if not e[i]:
        # the nearest quiet run within 10 ms (the centre can fall on a frame edge)
        c = [j for j in range(max(0, i - 2), min(k, i + 3)) if e[j]]
        if not c:
            return 0
        i = min(c, key=lambda j: abs(j - i))
    a = b = i
    while a > 0 and e[a - 1]: a -= 1
    while b < k - 1 and e[b + 1]: b += 1
    return (b - a + 1) * 5


def speech_len(a):
    s, e = lib.SY.speech_span(a, R)
    return (e - s) / R


def voiced_s(a):
    """seconds of 10 ms frames with sound (within 30 dB of the loudest)"""
    db = lib.frames_db(a, R)
    return float((db > db.max() - 30).sum() * 0.01)


_whole_map = None


def whole_map():
    """for each stitched sentence of the prototype render: where its units sit in the WHOLE take (DTW of the OLD render onto WHOLE), so
    each unit's length inside the real sentence is known; computed once and saved"""
    global _whole_map
    p = TUNE + '/whole-map.json'
    if _whole_map is None and os.path.exists(p):
        _whole_map = json.load(open(p))
    if _whole_map is not None:
        return _whole_map
    old = render({k: f'{lib.PROTO}/clips/{v["file"]}' for k, v in C0.items()}, hejoin.LEGACY)
    m = {}
    HOP = 0.01
    for L in spec.LINES:
        whole = whole_line(L)
        Qw, _ = lib.mfcc(whole, R, hop=HOP)
        for si, s in enumerate(old[L['n']]['sents']):
            if s.get('whole'): continue
            Rs, _ = lib.mfcc(s['buf'], R, hop=HOP)
            path = lib.subseq_dtw_path(Rs, Qw)
            def tw(sample):
                fi = min(len(Rs) - 1, int(sample / R / HOP))
                return path.get(fi, path[max(k for k in path if k <= fi)]) * HOP
            units = [{'key': k, 'whole_s': round(tw(c1) - tw(c0), 3), 'stitched_s': round((c1 - c0) / R, 3), 'w0': round(tw(c0), 3), 'w1': round(tw(c1), 3)}
                     for k, (c0, c1) in zip(s['keys'], s['cores'])]
            c0, c1 = s['cores'][0][0], s['cores'][-1][1]
            m[f'{L["n"]}.{si}'] = {'units': units, 'whole_s': round(tw(c1) - tw(c0), 3), 'joins_t': [round(tw(j['center']), 3) for j in s['joins']]}
    json.dump(m, open(p, 'w'), indent=1)
    _whole_map = m
    return m


def whole_joins():
    """the WHOLE take's silence and pitch step at each join (step_compare.py's measure, from the prototype's results)"""
    out = {}
    for n, L in RR0['lines'].items():
        for si, s in enumerate(L['sents']):
            for i, j in enumerate(s.get('joins', [])):
                out[f'{n}.{si}.{i}'] = j['whole_at']
    return out


def measure(rend):
    """per join: silence heard, pitch step (last 100 ms of voicing of one span -> first 100 ms of the next), loudness step; per line and
    over all: speech length (first sound to last) and voiced seconds against WHOLE; per unit: length against its length inside WHOLE"""
    WJ, WM = whole_joins(), whole_map()
    res = {'joins': [], 'lines': {}, 'units': []}
    for L in spec.LINES:
        r = rend[L['n']]
        whole = whole_line(L)
        st_s = 0.0; wh_s = 0.0
        for si, s in enumerate(r['sents']):
            if s.get('whole'): continue
            f0 = [lib.f0_stats(c, R) for c in s['chans']]
            for i, j in enumerate(s['joins']):
                f1, f2 = f0[i], f0[i + 1]
                l1, l2 = 20 * np.log10(lib.voiced_rms(s['chans'][i], R)), 20 * np.log10(lib.voiced_rms(s['chans'][i + 1], R))
                w = WJ[f'{L["n"]}.{si}.{i}']
                res['joins'].append({'line': L['n'], 'a': j['a'], 'b': j['b'], 'kind': j['kind'], 'sym': j['sym'], 'gap_ms': j['gap_ms'],
                                     'silence_ms': silence_at(s['buf'], j['center']), 'whole_silence_ms': w['silence_ms'],
                                     'f0_end': f1 and f1['end'], 'f0_on': f2 and f2['on'],
                                     'pitch_st': round(float(lib.st(f2['on'], f1['end'])), 2) if f1 and f2 else None, 'whole_pitch_st': w['pitch_step_st'],
                                     'loud_db': round(float(l2 - l1), 2)})
            wm = WM[f'{L["n"]}.{si}']
            for u, (c0, c1) in zip(wm['units'], s['cores']):
                res['units'].append({'line': L['n'], 'key': u['key'], 'kind': u['key'][0], 'stitched_s': round((c1 - c0) / R, 3), 'whole_s': u['whole_s']})
            c0, c1 = s['cores'][0][0], s['cores'][-1][1]
            st_s += (c1 - c0) / R; wh_s += wm['whole_s']
        res['lines'][L['n']] = {'speech_s': round(speech_len(r['audio']), 3), 'whole_speech_s': round(speech_len(whole), 3),
                                'voiced_s': round(voiced_s(r['audio']), 2), 'whole_voiced_s': round(voiced_s(whole), 2),
                                'stitched_sents_s': round(st_s, 3), 'whole_sents_s': round(wh_s, 3)}
    return res


def summary(m):
    J = m['joins']
    def mean(xs): return round(float(np.mean(xs)), 1) if xs else None
    word = [j for j in J if j['sym'] == '~']; num = [j for j in J if j['sym'] == '+']; com = [j for j in J if j['sym'] == ',']
    ps = [abs(j['pitch_st']) for j in J if j['pitch_st'] is not None]
    wps = [abs(j['whole_pitch_st']) for j in J if j['whole_pitch_st'] is not None]
    Ls = m['lines'].values()
    sp, wsp = sum(l['speech_s'] for l in Ls), sum(l['whole_speech_s'] for l in Ls)
    ss, ws = sum(l['stitched_sents_s'] for l in Ls), sum(l['whole_sents_s'] for l in Ls)
    U = m['units']
    def ratio(kind):
        u = [x for x in U if x['kind'] == kind]
        return round(sum(x['stitched_s'] for x in u) / sum(x['whole_s'] for x in u), 3)
    return {'word_sil': mean([j['silence_ms'] for j in word]), 'num_sil': mean([j['silence_ms'] for j in num]),
            'comma_sil': mean([j['silence_ms'] for j in com]),
            'whole_word_sil': mean([j['whole_silence_ms'] for j in word]), 'whole_num_sil': mean([j['whole_silence_ms'] for j in num]),
            'pitch_mean': round(float(np.mean(ps)), 2), 'pitch_over3': sum(round(p, 1) > 3 for p in ps), 'n_pitch': len(ps),
            'whole_pitch_mean': round(float(np.mean(wps)), 2), 'whole_over3': sum(round(p, 1) > 3 for p in wps),
            'loud_max': round(max(abs(j['loud_db']) for j in J), 1),
            'speech_s': round(sp, 2), 'whole_speech_s': round(wsp, 2), 'dur_pct': round(100 * (sp / wsp - 1), 1),
            'sents_s': round(ss, 2), 'whole_sents_s': round(ws, 2), 'sents_pct': round(100 * (ss / ws - 1), 1),
            'num_len_ratio': ratio('n'), 'frag_len_ratio': ratio('x')}


# the speaker's typical F0 at a word boundary inside a sentence, from the WHOLE takes (the end of the word before / the start of the word
# after, at the 32 join places; step_compare.py's measure), and at the end of a sentence (the last 100 ms of voicing before a full stop)
T_END, T_ON, T_FIN = 191.0, 184.0, 162.0      # Hz: medians of 31, 30 and 9 places in the 8 WHOLE takes


def edge_cost(key, f):
    """how far a take's join edges are from the speaker's typical boundary F0 (semitones; lower is better). A cut edge is a join edge;
    an uncut edge is the sentence's own start or end (an F take's end should fall at least to T_FIN)"""
    if not f:
        return 9.0
    left = right = True
    if key.startswith('x|'):
        car, i0, i1 = spec.FRAGS[key[2:]]
        left, right = i0 > 0, i1 < len(car.split())
    elif key.endswith('|F'):
        right = False
    cost = 0.0
    if left:
        cost += abs(lib.st(f['on'], T_ON))
    if right:
        cost += abs(lib.st(f['end'], T_END))
    elif key.endswith('|F') or key.endswith('.'):
        cost += max(0.0, lib.st(f['end'], T_FIN))
    return float(cost)



# ---------- ears ----------
def hear2(ref, a):
    """both ears on their own (no rescue): {turbo: [text, rank], large: [text, rank]}"""
    out = {}
    for w in ('turbo', 'large'):
        t, _ = lib.hear(a, R, w)
        out[w] = [t, lib.CH.judge(ref, t)[0]]
    return out


def hear_lines(rend, ears=('turbo', 'large')):
    out = {}
    for L in spec.LINES:
        a = rend[L['n']]['audio']
        out[L['n']] = {}
        for w in ears:
            t, pr = lib.hear(a, R, w)
            out[L['n']][w] = [t, lib.CH.judge(L['said'], t)[0], pr]
    return out


def hear_sents(rend, ears=('turbo', 'large')):
    """each stitched sentence alone (its one buffer, 100 ms of silence each side), heard by both ears against its own words; and the same
    stretch of the WHOLE take (cut where the DTW map puts the sentence, with 120 ms either side), so a miss that is the ear's own (it
    also misses WHOLE) can be told from a miss at the seams"""
    WM = whole_map()
    z = np.zeros(R // 10, np.float32)
    out = {}
    p = TUNE + '/whole-sents-heard.json'
    wmemo = json.load(open(p)) if os.path.exists(p) else {}
    for L in spec.LINES:
        whole = whole_line(L)
        for si, s in enumerate(rend[L['n']]['sents']):
            if s.get('whole'): continue
            key = f'{L["n"]}.{si}'
            ref = L['sents'][si]['text']
            a = np.concatenate([z, s['buf'], z])
            out[key] = {'text': ref}
            for w in ears:
                t, pr = lib.hear(a, R, w)
                out[key][w] = [t, lib.CH.judge(ref, t)[0], pr]
                if f'{key}|{w}' not in wmemo:
                    u = WM[key]['units']
                    b = whole[max(0, int((u[0]['w0'] - 0.12) * R)):int((u[-1]['w1'] + 0.12) * R)]
                    t2, p2 = lib.hear(np.concatenate([z, b, z]), R, w)
                    wmemo[f'{key}|{w}'] = [t2, lib.CH.judge(ref, t2)[0], p2]
                    json.dump(wmemo, open(p, 'w'), ensure_ascii=False, indent=0)
                out[key]['whole_' + w] = wmemo[f'{key}|{w}']
    return out


def part_alone(clip, J, kind):
    """one part as the runtime trims it, alone (its span, faded at both edges)"""
    return hejoin.he_join([clip], [], J, R, [kind])


def hear_parts(clipset, J, keys=None, ears=('turbo',), tempo=None):
    """each part alone as the runtime trims it (100 ms of silence each side), heard; kept in TUNE/parts-heard.json by what it depends on"""
    p = TUNE + '/parts-heard.json'
    memo = json.load(open(p)) if os.path.exists(p) else {}
    out = {}
    for k in keys or clipset:
        t_ = tempo and tempo.get(k)
        sig = f"{clipset[k]}|{t_}|{J['guard']}|{(J.get('guards') or {}).get(k[0])}|{J['db']}|{J['fade']}"
        a = None
        out[k] = {}
        for w in ears:
            if f'{sig}|{w}' not in memo:
                if a is None:
                    a = np.concatenate([np.zeros(R // 10, np.float32), part_alone(decoded(clipset[k], t_), J, k[0]), np.zeros(R // 10, np.float32)])
                t, pr = lib.hear(a, R, w)
                memo[f'{sig}|{w}'] = [t, lib.CH.judge(unit_text(k), t)[0], pr]
                json.dump(memo, open(p, 'w'), ensure_ascii=False, indent=0)
            out[k][w] = memo[f'{sig}|{w}']
    return out


def lost_sound(clip, J, kind, floor=-60.0):
    """what the trim throws away that is still sound: ms of 5 ms frames over `floor` dBFS outside the span, and the loudest of them"""
    s, e = hejoin.span(clip, R, J, kind)
    n = R // 200
    def frames(x):
        k = len(x) // n
        return 20 * np.log10(np.sqrt((x[:k * n].astype(np.float64).reshape(k, n) ** 2).mean(1) + 1e-12)) if k else np.array([])
    a, b = frames(clip[:s][::-1]), frames(clip[e:])
    ms = 5 * (int((a > floor).sum()) + int((b > floor).sum()))
    mx = max([float(x.max()) for x in (a, b) if len(x)] or [-120.0])
    return ms, round(mx, 1)


def old_clipset():
    return {k: f'{lib.PROTO}/clips/{v["file"]}' for k, v in C0.items()}


def write_line_wavs(rend, d):
    os.makedirs(d, exist_ok=True)
    for n, r in rend.items():
        lib.write(f'{d}/line{n}.wav', r['audio'], R)
