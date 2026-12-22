"""Render each line two ways, exactly as the game would play them: WHOLE (the line's one take) and STITCHED (design §4: every clip packed
as its own MP3 at 24 kHz / 32 kb/s, decoded, trimmed at -45 dBFS with 15/25 ms guards, joined with fixed gaps and 4 ms fades into one
buffer per sentence; sentences played one after another with 250 ms, or 350 ms after ':'; recorded sentences from the real he.js packs).
Then hear both, and measure the joins. Writes proto/lines/*.wav and proto/results-render.json."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec
R = 24000
VOICE = '/home/user/GAMES/robi/voice'
H = json.loads(re.search(r'window\.VOICE_HE = (\{.*\});', open(VOICE + '/he.js', encoding='utf-8').read(), re.S).group(1))
W = json.load(open(lib.PROTO + '/results-whole.json'))
C = json.load(open(lib.PROTO + '/results-clips.json'))
OUT = lib.PROTO + '/lines'; os.makedirs(OUT, exist_ok=True)
GAP = {'+': 0, '~': 30, ',': 140}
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


def consonant(ch):
    return ch and ch not in lib.VOWELS_IPA


def stitched_sentence(s):
    keys = [clip_key(u) for u in s['units']]
    chans, gaps, info = [], [], []
    for i, k in enumerate(keys):
        a = packed(f'{lib.PROTO}/clips/{C[k]["file"]}')
        b0, b1 = lib.runtime_span(a, R)
        chans.append(a[b0:b1])
        if i < len(keys) - 1:
            g = GAP[s['joins'][i]]
            l1, f2 = lib.last_sound(C[k]['ipa']), lib.first_sound(C[keys[i + 1]]['ipa'])
            same = consonant(l1) and l1 == f2
            gaps.append(g + (30 if same else 0))
            info.append({'join': s['joins'][i], 'gap_ms': g + (30 if same else 0), 'same_consonant': bool(same)})
    return lib.he_join(chans, gaps, R), chans, gaps, info, keys


def silence_at(buf, pos, rate):
    """length (ms) of the run of 5 ms frames under -45 dBFS around sample pos"""
    n = int(0.005 * rate)
    k = len(buf) // n
    e = 20 * np.log10(np.sqrt((buf[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12)) < -45
    i = min(k - 1, pos // n)
    if not e[i]:
        return 0
    a = i
    while a > 0 and e[a - 1]: a -= 1
    b = i
    while b < k - 1 and e[b + 1]: b += 1
    return (b - a + 1) * 5


res = {'voice_med': None, 'lines': {}}
allf = []
for L in spec.LINES:
    whole = packed(f'{lib.PROTO}/whole/line{L["n"]}.wav')
    parts, sents = [], []
    for si, s in enumerate(L['sents']):
        if s.get('whole'):
            a = pack_sentence(s['text']) if s['src'] == 'pack' else packed(f'{lib.PROTO}/whole/{W["sent|" + s["text"]]["file"]}')
            sents.append({'text': s['text'], 'how': 'whole take ' + ('(already in the pack, ' + H['lines'][s['text']][0] + ')' if s['src'] == 'pack' else '(new, ' + s['area'] + ')')})
            parts.append(a)
        else:
            buf, chans, gaps, info, keys = stitched_sentence(s)
            # measures at each join: silence heard, pitch step (end of one clip to the start of the next), loudness step
            pos = 0
            for i in range(len(chans) - 1):
                pos += len(chans[i])
                f1, f2 = lib.f0_stats(chans[i], R), lib.f0_stats(chans[i + 1], R)
                l1, l2 = 20 * np.log10(lib.voiced_rms(chans[i], R)), 20 * np.log10(lib.voiced_rms(chans[i + 1], R))
                info[i].update(a=keys[i], b=keys[i + 1], heard_silence_ms=silence_at(buf, pos + int(gaps[i] / 2000 * R), R),
                               f0_end=f1 and f1['end'], f0_next_on=f2 and f2['on'],
                               pitch_step_st=round(float(lib.st(f2['on'], f1['end'])), 1) if f1 and f2 else None, loud_step_db=round(float(l2 - l1), 1))
                pos += int(round(gaps[i] / 1000 * R))
            units = [{'key': k, 'f0': lib.f0_stats(c, R), 'dur': round(len(c) / R, 3)} for k, c in zip(keys, chans)]
            sents.append({'text': s['text'], 'how': 'stitched', 'joins': info, 'units': units})
            parts.append(buf)
    out = []
    for i, a in enumerate(parts):
        out.append(a)
        if i < len(parts) - 1:
            out.append(np.zeros(int((0.35 if re.search(r'[…:]$', L['sents'][i]['text']) else 0.25) * R), np.float32))
    st = np.concatenate(out).astype(np.float32)
    lib.write(f'{OUT}/line{L["n"]}-whole.wav', whole, R)
    lib.write(f'{OUT}/line{L["n"]}-stitched.wav', st, R)
    hw = lib.listen(L['said'], whole, R)
    hs = lib.listen(L['said'], st, R)
    for a in (whole, st):
        f = lib.yin_f0(a, R); allf.append(f[f > 0])
    syl = W[f'line{L["n"]}']['ipa']
    nsyl = len(lib.SY.VOWELS.findall(re.sub(r'<[^>]*>', '', syl)))
    def sp(a):
        s0, e0 = lib.SY.speech_span(a, R)
        return round((e0 - s0) / R, 2)
    res['lines'][str(L['n'])] = {'screen': L['screen'], 'said': L['said'], 'where': L['where'], 'sents': sents,
                                 'whole': {'asr': hw['asr'], 'rank': hw['rank'], 'asr2': hw.get('asr2'), 'dur': sp(whole), 'lufs': round(lib.lufs(whole, R), 1), 'take': W[f'line{L["n"]}']['take']},
                                 'stitched': {'asr': hs['asr'], 'rank': hs['rank'], 'asr2': hs.get('asr2'), 'dur': sp(st), 'lufs': round(lib.lufs(st, R), 1)},
                                 'syllables': nsyl}
    print(L['n'], 'whole', hw['rank'], hw['asr'], '|| stitched', hs['rank'], hs['asr'], flush=True)
    json.dump(res, open(lib.PROTO + '/results-render.json', 'w'), ensure_ascii=False, indent=1)
res['voice_med'] = round(float(np.median(np.concatenate(allf))), 1)
json.dump(res, open(lib.PROTO + '/results-render.json', 'w'), ensure_ascii=False, indent=1)
