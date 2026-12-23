"""Listens to every recorded Hebrew sentence with a Hebrew speech recogniser and retakes the ones it hears wrong.

    python -I tools/voice/he/check-he.py --models MODELS --rec REC --asr TURBO_DIR --asr2 LARGE_DIR [--only KEY ...]

TURBO_DIR is ivrit-ai/whisper-large-v3-turbo-ct2 and LARGE_DIR ivrit-ai/whisper-large-v3-ct2 (faster-whisper, CPU int8). Each take
(REC/wav, from synth-he.py) is transcribed by the turbo model with every digit token banned, so a number comes back as the words that
were said. The text is compared with what the voice was asked to read (vowel marks, punctuation, hyphens and final letters ignored; an
English word may come back in Hebrew letters). A spelling-only difference (ו/י/א inside a word, not at its ends) counts as right. When
turbo disagrees, large-v3 gives a second opinion; when both hear something else, the sentence is made again with other seeds (takes 1-4),
each is heard, and the best take is kept: it goes to fixes-he.json ({"take": n}) and lines.json, so synth-he.py makes the same one again
(only the takes are written, into the file as it is then, so a hand edit made while this runs is kept; commit the file after a run).

The sound is checked too: clipping, a take that starts or ends in the middle of a sound (cut off), and an odd pace (seconds per letter,
syllables per second against the median). Writes REC/check-he.json and prints what is still doubtful (fix those in fixes-he.json with
plene spelling, a different wording or the IPA, then run synth-he.py and this again). A take chosen by ear ({"ear": "why"} in
fixes-he.json: English letters inside Hebrew, or a word the recogniser writes as another spelling that sounds the same) is heard and
reported ("by ear") but never retaken.
"""
import argparse, hashlib, importlib.util, json, os, re, subprocess, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('synth_he', os.path.join(HERE, 'synth-he.py'))
SY = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(SY)
_spec = importlib.util.spec_from_file_location('pack_he', os.path.join(HERE, 'pack-he.py'))
PK = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(PK)

LATIN = {'yes': 'יס', 'no': 'נו'}
FINAL = str.maketrans('ךםןףץ', 'כמנפצ')


def words(t):
    t = re.sub(r'<[^>]*>', ' ', t)
    t = re.sub(r'[֑-ׇ‎‏‪-‮⁦-⁩]', lambda m: '' if m.group() != '־' else ' ', t)
    t = t.replace('׳', '').replace('״', '').replace('"', '').replace("'", '')
    t = re.sub(r'[^\w\s]', ' ', t.lower()).replace('_', ' ')
    return [LATIN.get(w, w).translate(FINAL) for w in t.split()]


def skel(w):
    """a word without the vowel letters inside it (plene or defective spelling); its first and last letters stay (בוא / בואו differ)"""
    return w if len(w) < 3 else w[0] + re.sub('[ויא]', '', w[1:-1]) + w[-1]


SOUND = str.maketrans('טקעח', 'תכאכ')


def sound(w):
    """a word as it sounds: letters read alike made one (ט/ת, ק/כ, ע/א, ח/כ), a silent final ה/א dropped, ו/י inside dropped
    (טרפז / תרפז, מצולע / מצולה, אם / עם, מאונכים / מאונחים are the same; מאונכים / מונחים are not)"""
    w = w.translate(SOUND)
    w = w[:-1] if len(w) > 2 and w[-1] in 'הא' else w
    return w if len(w) < 3 else w[0] + re.sub('[וי]', '', w[1:-1]) + w[-1]


def lev(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)]


def judge(ref, hyp):
    """(rank, distance): 0 same words, 1 same words but spelling or the same sounds, 2 wrong (distance in letters of the skeletons)"""
    r, h = words(ref), words(hyp)
    if r == h:
        return 0, 0
    rs, hs = [skel(w) for w in r], [skel(w) for w in h]
    if rs == hs or ''.join(rs) == ''.join(hs):      # spelling, or a word split differently ("בכל" / "ב כל")
        return 1, 0
    rz, hz = [sound(w) for w in r], [sound(w) for w in h]
    if rz == hz or ''.join(rz) == ''.join(hz):      # a homophone: the recogniser wrote other letters for the same sounds
        return 1, 0
    return 2, lev(''.join(rs), ''.join(hs))


class Ear:
    def __init__(self, path, threads=None):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(path, device='cpu', compute_type='int8', cpu_threads=threads or os.cpu_count() or 4)
        tok, vocab = self.m.hf_tokenizer, self.m.hf_tokenizer.get_vocab()
        self.ban = [-1] + sorted(i for t, i in vocab.items() if not t.startswith('<|') and re.search(r'[0-9]', tok.decode([i])))

    def hear(self, wav):
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        segs, _ = self.m.transcribe(np.frombuffer(pcm, np.float32), language='he', beam_size=5, vad_filter=False,
                                    condition_on_previous_text=False, word_timestamps=True, suppress_tokens=self.ban)
        segs = list(segs)
        ws = [x for s in segs for x in (s.words or [])]
        return ' '.join(s.text.strip() for s in segs).strip(), round(min([x.probability for x in ws] or [0]), 3)


def signal(wav, row):
    import soundfile as sf
    a, sr = sf.read(wav, dtype='float32')
    out = []
    if np.abs(a).max() >= 0.99:
        out.append('clips')
    fr = int(0.01 * sr)
    e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2) + 1e-12) for i in range(0, len(a) - fr + 1, fr)])
    db = 20 * np.log10(e)
    on = np.where(db > db.max() - 42)[0]
    if len(on):
        # the sound at the edge of the speech (just inside the fades) is loud: the take was cut in the middle of a sound
        if db[on[-1]] > db.max() - 12:
            out.append('cut at the end')
        if db[on[0]] > db.max() - 6:
            out.append('cut at the start')
    letters = len(re.findall(r'[א-תA-Za-z]', re.sub(r'<[^>]*>', '', row['input'])))
    if letters >= 6 and not 0.04 <= row['speech'] / letters <= 0.25:      # (a short word or a list with pauses is slower a letter)
        out.append(f'{row["speech"] / letters:.3f} s a letter')
    return out


def ipa_words(ipa):
    return [re.sub(r'[^\w\u02c8\u02cc\u0294\u0281\u0283\u03c7\u0261]', '', t) for t in re.sub(r'<[^>]*>', ' ', ipa).split() if re.search(r'[^\W\d_]', t)]


def homographs(fixes, phrases):
    """{word: [(word before, word after, IPA, sentence)]}: the words a sentence fixes for itself ({"words"}, a homograph such as שווה,
    ʃvˈe in "במשולש שווה צלעות ..."), with the words next to them there"""
    out = {}
    for k, f in fixes.items():
        if k.startswith(('n|', 'x|')) or not f.get('words'):
            continue
        sw = [w.strip('\'"׳״') for w in SY.HE_WORD.findall(f.get('input') or (phrases.get(k) or {}).get('input') or k)]
        for i, w in enumerate(sw):
            if w in f['words']:
                out.setdefault(w, []).append((sw[i - 1] if i else None, sw[i + 1] if i + 1 < len(sw) else None, f['words'][w], k))
    return out


def check_parts(a):
    """the parts' report: each one's status (heard right by turbo alone / by large-v3 on an uncut take / doubtful), and the IPA guard: a
    number unit's words in its carrier take are the IPA of numbers-he.json, a fragment's words that the _words table (or its own
    words) fixes are read so in its template take, and a word that a sentence fixes for itself (a homograph) is read as there when its
    template has the same word next to it (give the fragment the same words: the recognisers cannot hear a homograph)"""
    parts = SY.load_json(os.path.join(a.rec, 'parts.json'), {}) or {}
    phrases = SY.load_json(os.path.join(HERE, 'phrases-he.json'))
    fixes, W = SY.fixes_of(a.fixes)
    HG = homographs(fixes, phrases)
    norm = lambda x: re.sub(r'[^\w\u02c8\u02cc\u0294\u0281\u0283\u03c7\u0261]', '', x)
    rep, st, guard = {}, {}, []
    for k, p in parts.items():
        st[p['status']] = st.get(p['status'], 0) + 1
        if p['status'] == 'error':
            continue
        row = phrases.get(k, {})
        iw = ipa_words(p['ipa'])
        if k.startswith('n|'):
            want = (row.get('ipa') or '').split()
            if not want or not any(iw[i:i + len(want)] == want for i in range(len(iw))):
                guard.append(f'{k}: the take reads {" ".join(iw)}, numbers-he.json says {" ".join(want)}')
        else:
            tab = dict(W, **fixes.get(k, {}).get('words', {}))
            src = [w.strip('\'"׳״') for w in SY.HE_WORD.findall(p['carrier'])]
            if len(src) == len(iw):
                for j, (w, x) in enumerate(zip(src, iw)):
                    if w in tab:
                        if x != norm(tab[w]):
                            guard.append(f'{k}: "{w}" read {x}, the table says {tab[w]}')
                        continue
                    for b, f, ipa, s in HG.get(w, []):
                        if ((b and j and src[j - 1] == b) or (f and j + 1 < len(src) and src[j + 1] == f)) and x != norm(ipa):
                            guard.append(f'{k}: "{w}" read {x}, but "{s}" reads it {ipa} (a homograph: give the part its own words)'); break
            else:
                guard.append(f'{k}: {len(src)} words but {len(iw)} in the IPA of its template')
        rep[k] = {x: p.get(x) for x in ('status', 'area', 'recipe', 'take', 'asr', 'rank', 'asr2', 'cost')}
    missing = [k for k, r in phrases.items() if r.get('kind') in ('num', 'frag') and k not in parts]
    json.dump({'status': st, 'ipa_guard': guard, 'missing': missing, 'parts': rep}, open(os.path.join(a.rec, 'check-parts.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(f'parts: {len(parts)} of {len(parts) + len(missing)}: ' + ', '.join(f'{x} {n}' for x, n in sorted(st.items())) + f'; IPA guard: {len(guard)} problems')
    for g in guard[:40]:
        print('  IPA', g)
    for k, p in parts.items():
        if p['status'] in ('doubtful', 'error'):
            print(f'  {p["status"].upper()} [{p["area"]}] {k}: ' + (p.get('error') or f'heard "{p.get("asr")}"'))


def check_stitch(a):
    """the stitched check: each sampled maths line as the game plays it (a sentence's whole take, else its parts joined by the runtime's
    own heJoin in node with the join table pack-he.py writes; 250 ms between sentences, 350 after a long one), heard per stitched
    sentence by both ears against its words. large-v3 judges; a miss is excused only when large-v3 also misses the WHOLE take of that
    sentence (the same words read as one sentence: then it is the ear, not the seam). Measures the silence heard at each join (5 ms frames
    under -45 dBFS; over 60 ms at a join that is not a comma is flagged) and the loudness step between parts (voiced RMS of their spans).
    Writes REC/stitch-check.json, REC/stitch/lines/*.wav and REC/stitch-worst.m3u (the 50 worst lines). What an ear heard is kept in
    REC/stitch/heard/ by the sound's hash, so a check started again hears only the sentences whose sound changed (a part retaken)."""
    import soundfile as sf
    sys.path.insert(0, HERE)
    import parts_he as PH
    R = PH.R24
    rec = a.rec
    S = os.path.join(rec, 'stitch'); [os.makedirs(os.path.join(S, d), exist_ok=True) for d in ('clips', 'sents', 'lines', 'whole', 'heard')]
    samples = json.load(open(a.stitch, encoding='utf-8'))
    parts = SY.load_json(os.path.join(rec, 'parts.json'), {}) or {}
    lines = SY.load_json(os.path.join(rec, 'lines.json'), {}) or {}
    fixes, W = SY.fixes_of(a.fixes)
    J = PH.JOIN
    def decoded_mp3(path, cache):
        p = os.path.join(S, 'clips', cache + '.f32')
        if not os.path.exists(p):
            PH.PC.decode_mp3(open(path, 'rb').read(), R).astype('<f4').tofile(p)
        return p
    def whole_clip(k):
        f = lines[k]['f']; p = os.path.join(S, 'clips', 'w-' + f + '.f32')
        if not os.path.exists(p):
            PH.PC.decode_mp3(PK.mp3(os.path.join(rec, 'wav', f + '.wav'), 32), R).astype('<f4').tofile(p)
        return p
    jobs, plan = [], []
    for li, L in enumerate(samples):
        ps = []
        for si, x in enumerate(L['sents']):
            t, u = x['t'], x.get('u')
            r = lines.get(t)
            if r:                       # a whole take wins, as in the game's hePlan (no row here carries a sig)
                ps.append({'t': t, 'whole': whole_clip(t)}); continue
            if not u:
                ps.append({'t': t, 'missing': 'no take'}); continue
            keys = [k for k in u if k != ',']
            lack = [k for k in keys if k not in parts or parts[k].get('status') == 'error']
            if lack:
                ps.append({'t': t, 'missing': ', '.join(lack)}); continue
            out = os.path.join('sents', f'{li}-{si}.f32')
            clips = [os.path.relpath(decoded_mp3(os.path.join(rec, parts[k]['mp3']), parts[k]['pid']), S) for k in keys]
            jobs.append({'clips': clips, 'u': u, 'out': out})
            ps.append({'t': t, 'u': u, 'keys': keys, 'out': os.path.join(S, out), 'job': len(jobs) - 1})
        plan.append(ps)
    bj = os.path.join(S, 'batch.json')
    json.dump({'rate': R, 'join': J, 'jobs': jobs}, open(bj, 'w', encoding='utf-8'), ensure_ascii=False)
    res = subprocess.run(['node', os.path.join(HERE, 'hejoin.js'), bj], capture_output=True, text=True, check=True).stdout.strip().split('\n')
    lay = [json.loads(x) for x in res if x.strip()]
    ears, voice = {}, None
    def heard_as(which, key, wav):
        """what an ear (t: turbo, l: large-v3) hears, kept in REC/stitch/heard/<key>.<ear>.json; wav() makes the file to hear"""
        model = os.path.basename(os.path.normpath(a.asr if which == 't' else a.asr2))
        p = os.path.join(S, 'heard', f'{key}.{which}.json')
        r = SY.load_json(p)
        if r and r.get('model') == model:
            return r['asr']
        if which not in ears:
            ears[which] = Ear(a.asr if which == 't' else a.asr2)
        t = ears[which].hear(wav())[0]
        PH.atomic_write(p, json.dumps({'asr': t, 'model': model}, ensure_ascii=False), 'w')
        return t
    def hear_buf(which, buf):
        """a rendered sentence, with 100 ms of silence each side, heard (or its hearing found by the hash of its samples)"""
        def wav():
            p = os.path.join(S, 'tmp-' + which + '.wav')
            z = np.zeros(R // 10, np.float32)
            sf.write(p, np.concatenate([z, buf, z]), R, subtype='PCM_16')
            return p
        return heard_as(which, hashlib.sha1(np.ascontiguousarray(buf, '<f4').tobytes()).hexdigest()[:20], wav)
    out, worst = [], []
    for li, (L, ps) in enumerate(zip(samples, plan)):
        bufs, row = [], {'id': L['id'], 'level': L['level'], 'gender': L['gender'], 'kind': L['kind'], 'screen': L['screen'], 'text': L['text'], 'sents': []}
        for x in ps:
            if 'missing' in x:
                row['sents'].append({'t': x['t'], 'missing': x['missing']}); continue
            if 'whole' in x:
                bufs.append((np.fromfile(x['whole'], '<f4'), x['t'])); row['sents'].append({'t': x['t'], 'whole': True}); continue
            buf = np.fromfile(x['out'], '<f4'); lo = lay[x['job']]
            sp = lo['spans']; n = [b - a_ for a_, b in sp]
            G = [PH.HJ.rnd(PH.HJ.gap_ms(J, k) * R / 1000) for k in lo['joins']]
            pos, p_, joins = [], 0, []
            for i in range(len(n)):
                pos.append(p_)
                if i < len(n) - 1:
                    O = min(-G[i], n[i] // 2, n[i + 1] // 2) if G[i] < 0 else 0
                    p_ += n[i] + (G[i] if G[i] >= 0 else -O)
            clips = [np.fromfile(os.path.join(S, c), '<f4') for c in jobs[x['job']]['clips']]
            lev = [20 * np.log10(PH.PC.voiced_rms(c[a_:b], R)) for c, (a_, b) in zip(clips, sp)]
            for i, k in enumerate(lo['joins']):
                c = pos[i] + n[i] + G[i] // 2 if G[i] >= 0 else pos[i + 1] + min(-G[i], n[i] // 2, n[i + 1] // 2) // 2
                joins.append({'a': x['keys'][i], 'b': x['keys'][i + 1], 'kind': k, 'silence_ms': silence_at(buf, c, R), 'loud_db': round(float(lev[i + 1] - lev[i]), 2)})
            h1, h2 = hear_buf('t', buf), hear_buf('l', buf)
            r1, r2 = judge(x['t'], h1)[0], judge(x['t'], h2)[0]
            e = {'t': x['t'], 'turbo': h1, 'rank': r1, 'large': h2, 'rank2': r2, 'joins': joins}
            if r2 == 2:      # large-v3 misses it: the WHOLE take of the same words, heard by large-v3, tells the ear from the seam
                voice = voice or SY.Voice(a.models, a.voice, a.speed)
                ipa, _ = SY.set_words(x['t'], voice.ipa(x['t']), W)
                wrow, _ = SY.make(voice, x['t'], x['t'], ipa, 0, os.path.join(S, 'whole'))
                wh = heard_as('l', 'whole-' + wrow['f'], lambda: os.path.join(S, 'whole', wrow['f'] + '.wav'))
                e.update(whole_large=wh, excused=judge(x['t'], wh)[0] == 2)
            row['sents'].append(e); bufs.append((buf, x['t']))
        st_ = [e for e in row['sents'] if 'joins' in e]
        row['ok'] = all(e['rank2'] < 2 or e.get('excused') for e in st_) and not any('missing' in e for e in row['sents'])
        row['max_silence_ms'] = max([j['silence_ms'] for e in st_ for j in e['joins'] if not j['kind'].startswith('comma')] or [0])
        row['max_loud_db'] = max([abs(j['loud_db']) for e in st_ for j in e['joins']] or [0])
        if bufs:
            seq = []
            for i, (b, t) in enumerate(bufs):
                seq.append(b)
                if i < len(bufs) - 1:
                    seq.append(np.zeros(int((0.35 if re.search(r'[…:]$', t) else 0.25) * R), np.float32))
            row['wav'] = os.path.join(S, 'lines', f'{li:04d}.wav')
            sf.write(row['wav'], np.concatenate(seq), R, subtype='PCM_16')
        out.append(row)
        if (li + 1) % 25 == 0:
            print(f'stitched check: {li + 1}/{len(samples)} lines', flush=True)
    st_all = [e for r in out for e in r['sents'] if 'joins' in e]
    J_all = [j for e in st_all for j in e['joins']]
    def pct(xs, q): return round(float(np.percentile(xs, q)), 1) if xs else None
    word = [j['silence_ms'] for j in J_all if j['kind'].startswith('word')]; num = [j['silence_ms'] for j in J_all if j['kind'].startswith('num')]
    summ = {'lines': len(out), 'lines_ok': sum(r['ok'] for r in out), 'stitched_sentences': len(st_all),
            'turbo_right': sum(e['rank'] < 2 for e in st_all), 'large_right': sum(e['rank2'] < 2 for e in st_all),
            'large_miss_excused': sum(bool(e.get('excused')) for e in st_all), 'large_miss_seam': sum(e['rank2'] == 2 and not e.get('excused') for e in st_all),
            'missing': sum('missing' in e for r in out for e in r['sents']),
            'joins': len(J_all), 'word_silence_ms': {'median': pct(word, 50), 'p95': pct(word, 95), 'max': max(word or [0])},
            'num_silence_ms': {'median': pct(num, 50), 'p95': pct(num, 95), 'max': max(num or [0])},
            'flagged_joins_over_60ms': sum(j['silence_ms'] > 60 and not j['kind'].startswith('comma') for j in J_all),
            'loud_step_db': {'median': pct([abs(j['loud_db']) for j in J_all], 50), 'p95': pct([abs(j['loud_db']) for j in J_all], 95),
                             'max': round(max([abs(j['loud_db']) for j in J_all] or [0]), 1)}}
    json.dump({'summary': summ, 'join': J, 'lines': out}, open(os.path.join(rec, 'stitch-check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    bad = sorted(out, key=lambda r: (r['ok'], -sum(e.get('rank2', 0) for e in r['sents']), -r['max_silence_ms'], -r['max_loud_db']))[:50]
    with open(os.path.join(rec, 'stitch-worst.m3u'), 'w', encoding='utf-8') as f:
        f.write('#EXTM3U\n' + ''.join(f'#EXTINF:-1,{r["id"]} L{r["level"]} {r["kind"]}: {r["text"]}\n{r["wav"]}\n' for r in bad if r.get('wav')))
    print('stitched check: ' + json.dumps(summ, ensure_ascii=False))


def silence_at(buf, pos, R, thr=-45.0):
    """ms of the run of 5 ms frames under thr dBFS that holds sample pos (0 when pos is in sound; a quiet run within 10 ms counts)"""
    n = R // 200; k = len(buf) // n
    if k == 0:
        return 0
    e = 20 * np.log10(np.sqrt((buf[:k * n].astype(np.float64).reshape(k, n) ** 2).mean(1) + 1e-12)) < thr
    i = min(k - 1, pos // n)
    if not e[i]:
        c = [j for j in range(max(0, i - 2), min(k, i + 3)) if e[j]]
        if not c:
            return 0
        i = min(c, key=lambda j: abs(j - i))
    a_ = b = i
    while a_ > 0 and e[a_ - 1]:
        a_ -= 1
    while b < k - 1 and e[b + 1]:
        b += 1
    return (b - a_ + 1) * 5


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models', required=True); ap.add_argument('--rec', required=True)
    ap.add_argument('--asr', required=True, help='ivrit-ai/whisper-large-v3-turbo-ct2'); ap.add_argument('--asr2', required=True, help='ivrit-ai/whisper-large-v3-ct2')
    ap.add_argument('--fixes', default=os.path.join(HERE, 'fixes-he.json'))
    ap.add_argument('--takes', type=int, default=4, help='retakes with other seeds')
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--voice', default=SY.VOICE); ap.add_argument('--speed', type=float, default=SY.SPEED)
    ap.add_argument('--shipped', help='the shipped he.js: a sentence whose take packs to its very bytes there is not heard again (status shipped)')
    ap.add_argument('--no-sentences', action='store_true', help='skip the sentences (only --parts / --stitch)')
    ap.add_argument('--parts', action='store_true', help='report on the parts (REC/parts.json): how each was heard, and the IPA guard')
    ap.add_argument('--stitch', help='a file of maths lines (collect-he.js --lines): render each stitched sentence with heJoin, hear it with both ears')
    a = ap.parse_args()
    if a.parts:
        check_parts(a)
    if a.stitch:
        check_stitch(a)
    if a.no_sentences:
        return
    lines = SY.load_json(os.path.join(a.rec, 'lines.json'))
    wavdir = os.path.join(a.rec, 'wav')
    rep_path = os.path.join(a.rec, 'check-he.json')
    report = SY.load_json(rep_path, {}) or {}
    keys = [k for k in lines if not a.only or k in a.only]
    ear, ear2, voice = Ear(a.asr), None, None
    rates = [r['syl'] / r['speech'] for r in lines.values() if r['speech'] > 0.6 and r['syl'] >= 4]
    med = float(np.median(rates)) if rates else 4.5

    def listen(row, second):
        nonlocal ear2
        w = os.path.join(wavdir, row['f'] + '.wav')
        t, p = ear.hear(w)
        j = judge(row['input'], t)
        res = {'asr': t, 'p': p, 'rank': j[0], 'dist': j[1]}
        if j[0] == 2 and second:
            ear2 = ear2 or Ear(a.asr2)
            t2, p2 = ear2.hear(w)
            j2 = judge(row['input'], t2)
            res.update(asr2=t2, rank2=j2[0])
            if j2[0] < 2:
                res['rank'], res['dist'] = 1, 0         # large-v3 heard it right: turbo's slip
        res['sig'] = signal(w, row)
        rate = row['syl'] / row['speech'] if row['speech'] > 0 else 0
        if row['syl'] >= 4 and row['speech'] > 0.6 and not 0.6 * med <= rate <= 1.5 * med:
            res['sig'].append(f'pace {rate:.1f} syllables/s')
        return res

    fixes = SY.load_json(a.fixes, {}) or {}
    takes = {}                                         # the take this run chose for each sentence it retook

    def save():
        json.dump(report, open(rep_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        json.dump(lines, open(os.path.join(a.rec, 'lines.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        if not takes:
            return
        # only the takes go into fixes-he.json, read again as it is now: a hand edit made while this runs is kept
        cur = SY.load_json(a.fixes, {}) or {}
        for k, tk in takes.items():
            fx = cur.get(k)
            fx = {'input': fx} if isinstance(fx, str) else dict(fx or {})
            if tk:
                fx['take'] = tk
            else:
                fx.pop('take', None)
            if list(fx) == ['input']:
                cur[k] = fx['input']
            elif fx:
                cur[k] = fx
            else:
                cur.pop(k, None)
        head = {k: cur[k] for k in ('_doc', '_words') if k in cur}
        tmp = a.fixes + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(dict(head, **dict(sorted((k, v) for k, v in cur.items() if k not in head))), f, ensure_ascii=False, indent=1)
            f.write('\n')
        os.replace(tmp, a.fixes)

    ship = None
    if a.shipped:
        H = json.loads(re.search(r'window\.VOICE_HE = (\{.*\});', open(a.shipped, encoding='utf-8').read(), re.S).group(1))
        B = {x: open(os.path.join(os.path.dirname(a.shipped), f), 'rb').read() for x, f in H['files'].items()}
        x, off, ln = next(iter(H['lines'].values()))
        kb = int(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=bit_rate', '-of', 'csv=p=0', '-f', 'mp3', '-'], input=B[x][off:off + ln],
                                capture_output=True, check=True).stdout.decode().split()[0]) // 1000
        ship = (H, B, kb)
    t0, n = time.time(), 0
    for k in keys:
        row = lines[k]
        old = report.get(k)
        if old and old.get('f') == row['f'] and old.get('status') in ('ok', 'retaken', 'by ear'):
            continue                                   # this very take was heard already (a doubtful one is heard again)
        if ship and k in ship[0]['lines']:
            x, off, ln = ship[0]['lines'][k]
            if PK.mp3(os.path.join(wavdir, row['f'] + '.wav'), ship[2]) == ship[1][x][off:off + ln]:
                report[k] = {'f': row['f'], 'input': row['input'], 'take': row['take'], 'status': 'shipped', 'area': row['area']}
                continue                               # the very take the game plays today, heard when it was made: never retaken
        res = listen(row, True)
        status = 'ok' if res['rank'] < 2 and not res['sig'] else None
        if not status and isinstance(fixes.get(k), dict) and fixes[k].get('ear'):
            # a take chosen by ear (fixes-he.json "ear": why): the recogniser cannot judge its words (English letters, a word that sounds
            # like another spelling), so it is kept as it is, never retaken; a fault in the sound still makes it doubtful
            status = 'by ear' if not res['sig'] else 'doubtful'
        if not status:
            # other seeds: hear each, keep the best (right words first, then clean sound, then the fewest wrong letters)
            voice = voice or SY.Voice(a.models, a.voice, a.speed)
            cands = [(row, res)]
            for tk in range(1, a.takes + 1):
                r2, _ = SY.make(voice, k, row['input'], row['ipa'], tk, wavdir)
                r2 = dict(r2, area=row['area'])
                x = listen(r2, True)
                cands.append((r2, x))
                if x['rank'] < 2 and not x['sig']:
                    break
            best = min(cands, key=lambda c: (c[1]['rank'] == 2, len(c[1]['sig']), c[1]['dist'], c[0]['take']))
            tries = [[c[0]['take'], c[1]['asr'], c[1]['rank'], c[1]['sig']] for c in cands]
            row, res = best
            res = dict(res, tries=tries)
            lines[k] = row
            ok = res['rank'] < 2 and not res['sig']
            status = 'retaken' if ok else 'doubtful'
            takes[k] = row['take']
        report[k] = dict(res, f=row['f'], input=row['input'], take=row['take'], status=status, area=row['area'])
        n += 1
        if n % 25 == 0:
            print(f'{n} heard ({time.time() - t0:.0f} s)', flush=True)
            save()                                     # a stopped run keeps what it heard and the takes it chose
    report = {k: report[k] for k in lines if k in report}
    save()
    st = {}
    for r in report.values():
        st[r['status']] = st.get(r['status'], 0) + 1
    print(f'heard {len(report)}: ' + ', '.join(f'{k} {v}' for k, v in sorted(st.items())))
    for k, r in report.items():
        if r['status'] == 'by ear':
            print(f'  by ear [{r["area"]}] {k}  (heard: {r["asr"]})')
    for k, r in report.items():
        if r['status'] == 'doubtful':
            print(f'  DOUBTFUL [{r["area"]}] {k}\n      asr: {r["asr"]}' + (f'\n      large-v3: {r["asr2"]}' if 'asr2' in r else '') + (f'\n      sound: {", ".join(r["sig"])}' if r['sig'] else ''))


if __name__ == '__main__':
    main()
