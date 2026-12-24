"""The parts of the stitched maths voice (docs/math-voice/plan.md §5): every number unit (n|<id>|M/F/Q) and every fragment (x|<words>) of
phrases-he.json, each recorded once and cut out of a carrier take. Run through synth-he.py --parts (it hears its takes too, so it needs the
recogniser). The rules are the ones the listening prototype and the seam tuning settled (docs/math-voice/prototype.md):

- A number unit is read inside a carrier sentence and cut out of it, so it has the run of speech of a sentence, not of a lone word:
  M (inside a sentence) "כפול X כפול." (T3; "כפול X אחת." T3a when X ends in a vowel), then "X כפול." (T2), then "X," (T1);
  F (ends a statement) "כפול, X." (T3cF), "כפול X." (T3F), "X." (T1F); Q (ends a question) the same with "?". The unit's words get the
  IPA of numbers-he.json in the carrier (synth-he.py set_words). A fragment is cut out of its template sentence (phrases-he.json tpl:
  its real sentence with each number said as a carrier word, תשע / תשעה with the number's prefix letter), else read alone.
  Around the unit כפול itself the carrier word is תשע ("תשע כפול תשע.", as a times table says it): in "כפול כפול כפול." DTW
  finds the unit at the take's last word, said with a statement's end.
- Where: MFCC subsequence DTW of a take of the unit alone (take 0) inside the carrier take (for a fragment, within its words' share of
  the take by letters, so a word said twice is not taken for the other one); the cut rules of partcut.cut3 (a voicing offset, a stop
  closure or the quietest point), 5 ms fades, PART_PAD of silence at a cut edge (and at an uncut edge the take's own 60 ms are cut to it).
  A take whose right cut before a voiceless stop (כפול, תשע) is loud on both sides (partcut.mid_sound: it sits after that stop's release,
  which the part keeps) is not heard, and it is not the fallback of a doubtful part when another take is there.
  fixes-he.json can give a part its own carrier word ("carrier") or keep only some recipes ("recipes": ["T2", "T1"]).
- Then: loudness (partcut.norm_part: its voiced span to the median speech RMS of the sentences, -1 dBFS limit), time compression with
  ffmpeg atempo (TEMPO: 1.15 a number, 1.08 a fragment; the voice stays at 0.85 for every take), then its own MP3 (pack-he.py mp3, 32 kb/s).
- The take: takes 0-3 of the first recipe are made and cut; their join edges' F0 (YIN on the decoded MP3, median of the first and last
  100 ms of voicing) are scored against the speaker's typical boundary F0 (edge_cost) and the takes are heard in that order, each as it will
  play (the MP3 decoded alone, trimmed and faded by heJoin with the he.js join table, 100 ms of silence each side). The first one the
  turbo recogniser alone hears right is kept (a cut take is never saved by the second recogniser). None: take 4, then the fallback recipes
  (takes 0-2 each, heard in the same order). An uncut take that turbo hears wrong gets large-v3's second opinion at the end. None at all:
  the lowest-cost take of the first recipe, marked doubtful.

Files, under REC/parts/: host/<take id>.wav (the carrier takes, as synth-he.py finishes a sentence), cand/<part take>.json + wav/ (the
finished part, 44.1 kHz), mp3/ (its pack MP3), hear/ (as played, 24 kHz), heard/<part take>.<ear>.json (what an ear heard); REC/parts.json
(the choice: {key: {kind, area, text, recipe, take, pid, ...}}). A part take id (pid) is a hash of the kind, key, recipe, take, IPA, pad,
method, speed, tempo and loudness target: change any of them and the part is made again; every step is kept, so a stopped run goes on
where it was. Work runs in parallel processes (--workers; one thread each), the voice model and the recogniser never at the same time.
"""
import hashlib, importlib.util, json, os, re, subprocess, sys, time
import multiprocessing as mp
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def _load(name, path):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); sys.modules[name] = m; spec.loader.exec_module(m)
    return m


SY = _load('synth_he', os.path.join(HERE, 'synth-he.py'))
PC = _load('partcut', os.path.join(HERE, 'partcut.py')); PC.SY = SY
HJ = _load('hejoin_py', os.path.join(HERE, 'math-proto', 'hejoin.py'))
PK = _load('pack_he', os.path.join(HERE, 'pack-he.py'))

PART_PAD = 0.02                                   # s of silence at a part's edges (the runtime keeps 15 / 25 ms of guard)
TEMPO = {'num': 1.15, 'frag': 1.08}               # ffmpeg atempo on the finished part (docs/math-voice/prototype.md, seam tuning)
T_ON, T_END, T_FIN = 184.0, 191.0, 162.0          # Hz: the voice's typical F0 at a word's start and end inside a sentence, at a statement's end
JOIN = {'num': -35, 'word': -25, 'comma': 100, 'same': 30, 'guard': [15, 25], 'fade': 4, 'db': -45}   # he.js join (pack-he.py writes it)
METHOD = 'cut3-dtw-1'
FIRST, MORE, FALLBACK_TAKES = 4, 1, 3
R24 = 24000
CARRIERS = {}                                      # the template's carrier words: תשע / תשעה with a prefix letter (D2: bi-, li-, mi-, u-)
for lead, (f, m) in {'': ('tˈeʃa', 'tiʃʔˈa'), 'ב': ('betˈeʃa', 'betiʃʔˈa'), 'ל': ('letˈeʃa', 'letiʃʔˈa'), 'מ': ('mitˈeʃa', 'mitiʃʔˈa'),
                     'ה': ('hatˈeʃa', 'hatiʃʔˈa'), 'ו': ('vetˈeʃa', 'vetiʃʔˈa'), 'ומ': ('umitˈeʃa', 'umitiʃʔˈa')}.items():
    CARRIERS[lead + 'תשע'] = f; CARRIERS[lead + 'תשעה'] = m
CARRIERS.update({'כפול': 'kafˈul', 'אחת': 'ʔaχˈat'})


def log(m):
    print(time.strftime('%H:%M:%S ') + m, flush=True)


def atomic_write(path, data, mode='wb'):
    tmp = f'{path}.{os.getpid()}.tmp'
    with open(tmp, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f:
        f.write(data)
    os.replace(tmp, path)


def write_wav(path, a, rate):
    import soundfile as sf
    tmp = f'{path}.{os.getpid()}.tmp.wav'
    sf.write(tmp, np.asarray(a, np.float32), rate, subtype='PCM_16'); os.replace(tmp, path)


def read_wav(path):
    import soundfile as sf
    a, r = sf.read(path, dtype='float32')
    return a, r


def st(a, b):
    return 12 * np.log2(a / b)


# ---------- what each part is made from (needs the G2P: run in a voice worker) ----------
def part_spec(key, row, fixes, words, v):
    """{key, kind, text, uipa, ref, chain: [{name, car, ipa, L, R, reg}], final, tempo} or {'error': why}"""
    fx = fixes.get(key, {})
    if row['kind'] == 'num':
        _, uid, tk = key.split('|')
        text, uipa = row['input'], row.get('ipa')
        if not uipa:
            return {'key': key, 'error': 'no IPA in numbers-he.json'}
        tw, iw = text.split(), uipa.split()
        if len(tw) != len(iw):
            return {'key': key, 'error': f'{len(tw)} words but {len(iw)} in its IPA'}
        tab = {**words, **CARRIERS, **dict(zip(tw, iw)), **fx.get('words', {})}
        end = {'M': ',', 'F': '.', 'Q': '?'}[tk]
        # the carrier word: כפול, but תשע around the unit כפול itself (in «כפול כפול כפול.» DTW finds the unit at the take's last word,
        # said with a statement's end), or the part's own in fixes-he.json ("carrier")
        K = fx.get('carrier') or ('תשע' if 'כפול' in tw else 'כפול')
        if tk == 'M':
            chain = [('T3', f'{K} {text} {K}.', True, True)] + ([('T3a', f'{K} {text} אחת.', True, True)] if PC.last_sound(uipa) in PC.VOWELS_IPA else []) \
                + [('T2', f'{text} {K}.', False, True), ('T1', f'{text},', False, False)]
        else:
            chain = [(f'T3c{tk}', f'{K}, {text}{end}', True, False), (f'T3{tk}', f'{K} {text}{end}', True, False), (f'T1{tk}', f'{text}{end}', False, False)]
        if fx.get('recipes'):       # the part's own recipes (fixes-he.json), in the chain's order
            chain = [x for x in chain if x[0] in fx['recipes']] or chain
        chain = [dict(name=n, car=c, L=L, R=R, reg=None) for n, c, L, R in chain]
        ref, final, tempo = text + end, tk == 'F', TEMPO['num']
    else:
        text, tpl = key[2:], row['tpl']
        tab = {**words, **CARRIERS, **fx.get('words', {})}
        cw = tpl['text'].split(' ')
        alone = text if text[-1] in '.?!:;…' else text + ','
        chain = [dict(name='template', car=tpl['text'], L=tpl['i0'] > 0, R=tpl['i1'] < len(cw), reg=[tpl['i0'], tpl['i1']]),
                 dict(name='alone', car=alone, L=False, R=False, reg=None)]
        ref, final, tempo = alone, tpl['i1'] >= len(cw) and tpl['text'].rstrip()[-1:] in '.!', TEMPO['frag']
        uipa = None
    out = {'key': key, 'kind': row['kind'], 'area': row['area'], 'text': text, 'final': final, 'tempo': tempo}
    for c in chain:
        ipa, why = SY.set_words(c['car'], v.ipa(c['car']), tab)
        if why:
            return {'key': key, 'error': f'"{c["car"]}": {why[0]}'}
        c['ipa'] = ipa
    rip, why = SY.set_words(ref, v.ipa(ref), tab)
    if why:
        return {'key': key, 'error': f'"{ref}": {why[0]}'}
    if uipa is None:
        uipa = re.sub(r'^<he>|</he>$', '', rip.strip())
    out.update(uipa=uipa, ref=rip, chain=chain)
    return out


# ---------- the voice workers ----------
V, CFG = None, {}


def _voice_init(models, voice, speed, cfg):
    global V, CFG
    os.environ['ORT_NUM_THREADS'] = str(cfg.get('threads', 1))
    V = SY.Voice(models, voice, speed)
    CFG = cfg


def _spec_job(args):
    key, row = args
    try:
        return part_spec(key, row, CFG['fixes'], CFG['words'], V)
    except Exception as e:      # reported, the run goes on
        return {'key': key, 'error': f'{type(e).__name__}: {e}'}


def host_take(ipa, take, d):
    """a carrier take, finished like a sentence (synth-he.py finish: trimmed, 60 ms pads, -16 LUFS), kept in d by its take id"""
    tid = SY.take_id(V.voice, V.speed, ipa, take)
    p = os.path.join(d, tid + '.wav')
    if not os.path.exists(p):
        a, _ = SY.finish(V.take(ipa, SY.seed_of(ipa, take)), V.sr)
        write_wav(p, a, V.sr)
    a, _ = read_wav(p)
    return a, tid


def pid_of(sp, c, take, target):
    s = f"{sp['kind']}|{sp['key']}|{c['name']}|{take}|{c['ipa']}|{sp['ref']}|pad{PART_PAD}|{METHOD}|{V.voice}|{V.speed}|{SY.STEPS}|{SY.CFG}|" \
        f"tempo{sp['tempo']}|rms{target:.6f}"
    return hashlib.sha1(s.encode()).hexdigest()[:12]


def atempo(a, f, rate):
    if abs(f - 1) < 1e-9:
        return a
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-filter:a', f'atempo={f:.4f}', '-f', 'f32le', '-'],
                         input=np.asarray(a, np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()


def core(a, db=-45.0):
    w = R24 // 100; k = len(a) // w
    lev = 20 * np.log10(np.sqrt((a[:k * w].astype(np.float64).reshape(k, w) ** 2).mean(1) + 1e-12))
    on = np.where(lev >= db)[0]
    return (int(on[0]) * w, (int(on[-1]) + 1) * w) if len(on) else (0, len(a))


def edge_cost(f, L, R, final):
    """semitones from the voice's typical boundary F0 at each join edge (a cut edge), and a statement end that does not fall (an uncut
    end of an F take or of a fragment that ends its template); no F0: 9"""
    if not f:
        return 9.0
    c = 0.0
    if L:
        c += abs(st(f['on'], T_ON))
    if R:
        c += abs(st(f['end'], T_END))
    elif final:
        c += max(0.0, st(f['end'], T_FIN))
    return round(float(c), 2)


def region(host, rate, car, i0, i1, pad=0.35):
    """the share of the take where words i0..i1-1 are, by letters (with pad s each side)"""
    cw = car.split(' ')
    n = [max(1, len(re.sub(r'[^\u05d0-\u05eaA-Za-z]', '', w))) for w in cw]
    s0, e0 = SY.speech_span(host, rate)
    d = (e0 - s0) / rate
    t0 = s0 / rate + d * sum(n[:i0]) / sum(n); t1 = s0 / rate + d * sum(n[:i1]) / sum(n)
    return max(0.0, t0 - pad), min(len(host) / rate, t1 + pad)


def make_cand(args):
    """make_cand_ with its failure kept as an error (the run goes on; the part is reported)"""
    try:
        return make_cand_(args)
    except Exception as e:
        sp, ci, take = args[:3]
        return {'key': sp['key'], 'ci': ci, 'take': take, 'error': f'{type(e).__name__}: {e}'}


def make_cand_(args):
    """one take of one recipe of one part, made, cut, finished, packed and laid out as it will play; kept by its part take id"""
    sp, ci, take, rec, target = args
    c = sp['chain'][ci]
    pid = pid_of(sp, c, take, target)
    P = os.path.join(rec, 'parts')
    meta_p = os.path.join(P, 'cand', pid + '.json')
    if os.path.exists(meta_p):
        return SY.load_json(meta_p)
    t_0 = time.time()
    rate = V.sr
    host, tid = host_take(c['ipa'], take, os.path.join(P, 'host'))
    how, cut, dtw = '', None, None
    if c['L'] or c['R']:
        ref, _ = host_take(sp['ref'], 0, os.path.join(P, 'host'))
        if c['reg']:
            r0, r1 = region(host, rate, c['car'], *c['reg'])
            seg = host[int(r0 * rate):int(r1 * rate)]
            t0, t1, dtw = PC.locate(ref, seg, rate); t0 += r0; t1 += r0
        else:
            t0, t1, dtw = PC.locate(ref, host, rate)
        x, s, e, how = PC.cut3(host, rate, t0, t1, sp['uipa'], left=c['L'], right=c['R'], pad=PART_PAD)
        cut = [round(s, 3), round(e, 3)]
    else:
        x = host
    trim = int(round((SY.PAD - PART_PAD) * rate))      # an uncut edge: the take's own pad, cut down to PART_PAD
    if not c['L']:
        x = x[trim:]
    if not c['R']:
        x = x[:len(x) - trim]
    x = PC.norm_part(np.asarray(x, np.float32), rate, target)
    y = atempo(x, sp['tempo'], rate)
    wav = os.path.join(P, 'wav', pid + '.wav'); write_wav(wav, y, rate)
    b = PK.mp3(wav, 32)
    atomic_write(os.path.join(P, 'mp3', pid + '.mp3'), b)
    dec = PC.decode_mp3(b, R24)
    c0, c1 = core(dec)
    f0 = PC.f0_stats(dec[c0:c1], R24)
    alone = HJ.he_join([dec], [], JOIN, R24, ['n' if sp['kind'] == 'num' else 'x'])
    z = np.zeros(R24 // 10, np.float32)
    write_wav(os.path.join(P, 'hear', pid + '.wav'), np.concatenate([z, alone, z]), R24)
    meta = {'pid': pid, 'key': sp['key'], 'recipe': c['name'], 'ci': ci, 'take': take, 'tid': tid, 'cut': cut, 'how': how,
            'dtw': None if dtw is None else round(float(dtw), 3), 'f0': f0, 'cost': edge_cost(f0, c['L'], c['R'], sp['final']),
            'isCut': bool(c['L'] or c['R']), 'dur': round(len(dec) / R24, 3), 'play_s': round(len(alone) / R24, 3), 'mp3': len(b),
            'secs': round(time.time() - t_0, 2)}
    atomic_write(meta_p, json.dumps(meta, ensure_ascii=False), 'w')
    return meta


# ---------- the ear workers ----------
EAR, CHM = None, None


def _ear_init(model, threads):
    global EAR, CHM
    CHM = _load('check_he', os.path.join(HERE, 'check-he.py'))
    EAR = CHM.Ear(model, threads)


def heard(rec, pid, which, ear=None):
    p = os.path.join(rec, 'parts', 'heard', f'{pid}.{which}.json')
    if os.path.exists(p):
        return SY.load_json(p)
    if ear is None:
        return None
    t, pr = ear.hear(os.path.join(rec, 'parts', 'hear', pid + '.wav'))
    r = {'asr': t, 'p': pr}
    atomic_write(p, json.dumps(r, ensure_ascii=False), 'w')
    return r


def _hear_job(args):
    """hear a part's takes in order until one is heard right; returns (key, [(pid, asr, rank)], chosen pid or None)"""
    key, text, pids, rec, which = args
    out = []
    for pid in pids:
        h = heard(rec, pid, which, EAR)
        rank = CHM.judge(text, h['asr'])[0]
        out.append((pid, h['asr'], rank))
        if rank < 2:
            return key, out, pid
    return key, out, None


STOPS0 = 'כקתטפ'                                     # a word that starts with a voiceless stop: its closure is silent


def next_word(sp, ci):
    """the carrier's word right after the part (a number unit's carrier ends with it; a fragment's is the template's word i1), or ''"""
    c = sp['chain'][ci]
    cw = c['car'].split(' ')
    if c['reg']:
        return cw[c['reg'][1]] if c['reg'][1] < len(cw) else ''
    return cw[-1].strip('.,?!:;') if c['R'] else ''


def mid_cut(rec, m, sp):
    """a take whose right cut, before a word starting with a voiceless stop, fell in a dip after that stop's release (partcut.mid_sound):
    it is not heard, so the next take is"""
    if not m.get('isCut') or 'R:closure' not in (m.get('how') or '') or next_word(sp, m['ci'])[:1] not in STOPS0:
        return False
    if 'mid' not in m:
        host, rate = read_wav(os.path.join(rec, 'parts', 'host', m['tid'] + '.wav'))
        m['mid'] = bool(PC.mid_sound(host, rate, m['cut'][1]))
    return m['mid']


# ---------- the run ----------
def pool_map(fn, jobs, workers, init, initargs, what):
    """fn over jobs in `workers` processes (spawned, one model each); progress with counts and ETA; results in order of completion"""
    out, t0, last = [], time.time(), 0.0
    if not jobs:
        return out
    ctx = mp.get_context('spawn')
    with ctx.Pool(workers, initializer=init, initargs=initargs, maxtasksperchild=400) as pool:
        for i, r in enumerate(pool.imap_unordered(fn, jobs, chunksize=1)):
            out.append(r)
            now = time.time()
            if now - last > 60 or i + 1 == len(jobs):
                last = now
                rate = (i + 1) / max(1e-6, now - t0)
                log(f'  {what}: {i + 1}/{len(jobs)} ({rate * 60:.1f}/min, ETA {(len(jobs) - i - 1) / rate / 60:.0f} min)')
    return out


def speech_target(rec, hejs):
    """the loudness of a part: the median voiced RMS of the recorded sentences (the shipped pack, decoded), kept in REC/parts/target.json"""
    p = os.path.join(rec, 'parts', 'target.json')
    if os.path.exists(p):
        return SY.load_json(p)['rms']
    H = json.loads(re.search(r'window\.VOICE_HE = (\{.*\});', open(hejs, encoding='utf-8').read(), re.S).group(1))
    d = os.path.dirname(hejs)
    files = {a: open(os.path.join(d, f), 'rb').read() for a, f in H['files'].items()}
    seen, vals = set(), []
    for k, (area, off, ln) in H['lines'].items():
        if (area, off) in seen:
            continue
        seen.add((area, off))
        vals.append(PC.voiced_rms(PC.decode_mp3(files[area][off:off + ln], R24), R24))
    rms = float(np.median(vals))
    atomic_write(p, json.dumps({'rms': rms, 'from': os.path.basename(hejs), 'sentences': len(vals)}), 'w')
    return rms


def run(a, phrases, fixes, words):
    rec = a.out
    P = os.path.join(rec, 'parts')
    for d in ('host', 'cand', 'wav', 'mp3', 'hear', 'heard'):
        os.makedirs(os.path.join(P, d), exist_ok=True)
    keys = [k for k, r in phrases.items() if r.get('kind') in ('num', 'frag') and (not a.only or k in a.only)]
    W = max(1, a.workers)
    t_start = time.time()
    target = speech_target(rec, a.hejs)
    log(f'parts: {len(keys)} ({sum(phrases[k]["kind"] == "num" for k in keys)} number units, {sum(phrases[k]["kind"] == "frag" for k in keys)} '
        f'fragments); loudness target {20 * np.log10(target):.2f} dBFS voiced RMS; {W} workers')
    vinit, vargs = _voice_init, (a.models, a.voice, a.speed, {'fixes': fixes, 'words': words, 'threads': 1})
    specs, errors = {}, {}
    for s in pool_map(_spec_job, [(k, phrases[k]) for k in keys], W, vinit, vargs, 'IPA of the carriers'):
        (errors if 'error' in s else specs)[s['key']] = s
    for k, e in errors.items():
        log(f'  !! {k}: {e["error"]}')
    state = {k: {'tries': [], 'chosen': None, 'next': 0} for k in specs}
    # the rounds: (recipe, takes) to make for each part still without a take heard right
    rounds = [(0, list(range(FIRST)))] + [(0, [FIRST + i]) for i in range(MORE)]
    nmax = max(len(s['chain']) for s in specs.values()) if specs else 0
    rounds += [(ci, list(range(FALLBACK_TAKES))) for ci in range(1, nmax)]
    metas = {}
    for ri, (ci, takes) in enumerate(rounds):
        todo = [k for k in specs if not state[k]['chosen'] and ci < len(specs[k]['chain'])]
        if not todo:
            continue
        jobs = [(specs[k], ci, tk, rec, target) for k in todo for tk in takes]
        log(f'round {ri + 1}/{len(rounds)}: recipe {ci + 1}, takes {takes[0]}-{takes[-1]}: {len(todo)} parts, {len(jobs)} takes to make')
        made = pool_map(make_cand, jobs, W, vinit, vargs, 'takes made')
        by = {}
        for m in made:
            if 'error' in m:
                log(f"  !! {m['key']} recipe {m['ci'] + 1} take {m['take']}: {m['error']}"); continue
            by.setdefault(m['key'], []).append(m); metas[m['pid']] = m
        hj = []
        for k in todo:
            cs = sorted(by.get(k, []), key=lambda m: (m['cost'], m['take']))
            state[k]['tries'] += [m['pid'] for m in cs]
            cs = [m for m in cs if not mid_cut(rec, m, specs[k])]      # set aside, not heard: a cut that kept the next stop's release
            if cs:
                hj.append((k, specs[k]['text'], [m['pid'] for m in cs], rec, 'turbo'))
        res = pool_map(_hear_job, hj, W, _ear_init, (a.asr, max(1, (os.cpu_count() or 4) // W)), 'parts heard')
        for k, out, chosen in res:
            for pid, asr, rank in out:
                metas[pid].update(asr=asr, rank=rank)
            if chosen:
                state[k]['chosen'] = (chosen, 'turbo')
        n_ok = sum(1 for k in specs if state[k]['chosen'])
        log(f'  {n_ok}/{len(specs)} parts have a take heard right ({time.time() - t_start:.0f} s so far)')
    # large-v3's second opinion: an uncut take turbo heard wrong (a cut take is never saved by it)
    left = [k for k in specs if not state[k]['chosen']]
    second = [(k, specs[k]['text'], [p for p in state[k]['tries'] if not metas[p]['isCut']], rec, 'large') for k in left]
    second = [j for j in second if j[2]]
    if second:
        log(f'large-v3 for {len(second)} parts with no take turbo heard right')
        for k, out, chosen in pool_map(_hear_job, second, 1, _ear_init, (a.asr2, os.cpu_count() or 4), 'second opinions'):
            for pid, asr, rank in out:
                metas[pid].update(asr2=asr, rank2=rank)
            if chosen:
                state[k]['chosen'] = (chosen, 'large')
    # the choice
    out = {}
    for k, sp in specs.items():
        ch = state[k]['chosen']
        if ch:
            pid, ear = ch; status = 'ok' if ear == 'turbo' else 'by large'
        elif not state[k]['tries']:
            out[k] = {'kind': sp['kind'], 'area': sp['area'], 'text': sp['text'], 'status': 'error', 'error': 'no take could be made'}
            continue
        else:
            pool = [p for p in state[k]['tries'] if not metas[p].get('mid')] or state[k]['tries']      # never a set-aside take if any other
            first = [p for p in pool if metas[p]['ci'] == 0]
            pid = min(first or pool, key=lambda p: (metas[p]['cost'], metas[p]['take'])); ear, status = None, 'doubtful'
        m = metas[pid]
        out[k] = {'kind': sp['kind'], 'area': sp['area'], 'text': sp['text'], 'recipe': m['recipe'], 'take': m['take'], 'pid': pid,
                  'tempo': sp['tempo'], 'ipa': sp['chain'][m['ci']]['ipa'], 'uipa': sp['uipa'], 'carrier': sp['chain'][m['ci']]['car'],
                  'cut': m['cut'], 'how': m['how'], 'f0': m['f0'], 'cost': m['cost'], 'asr': m.get('asr'), 'rank': m.get('rank'),
                  'asr2': m.get('asr2'), 'status': status, 'mp3': f'parts/mp3/{pid}.mp3', 'wav': f'parts/wav/{pid}.wav', 'play_s': m['play_s'],
                  'tries': [[metas[p]['recipe'], metas[p]['take'], metas[p]['cost'], metas[p].get('asr'), metas[p].get('rank')] for p in state[k]['tries']]}
    for k, e in errors.items():
        out[k] = {'kind': phrases[k]['kind'], 'area': phrases[k]['area'], 'text': phrases[k]['input'] if phrases[k]['kind'] == 'num' else k[2:],
                  'status': 'error', 'error': e['error']}
    path = os.path.join(rec, 'parts.json')
    old = SY.load_json(path, {}) or {}
    if a.only:
        old.update(out); out = old
    else:
        out = {k: out[k] for k in phrases if k in out}
    atomic_write(path, json.dumps(out, ensure_ascii=False, indent=1), 'w')
    stt = {}
    for k in keys:
        if k in out:
            stt[out[k]['status']] = stt.get(out[k]['status'], 0) + 1
    tries = [len(out[k].get('tries', [])) for k in keys if k in out]
    log(f'parts done in {time.time() - t_start:.0f} s: ' + ', '.join(f'{s} {n}' for s, n in sorted(stt.items())) +
        (f'; takes made a part: median {np.median(tries):.0f}, max {max(tries)}' if tries else ''))
    for k in keys:
        if k in out and out[k]['status'] in ('doubtful', 'error'):
            log(f'  {out[k]["status"].upper()} [{out[k]["area"]}] {k}: ' + (out[k].get('error') or f'heard "{out[k]["asr"]}"'))
    return out
