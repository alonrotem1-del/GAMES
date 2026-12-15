"""Listens to every recorded Hebrew sentence with a Hebrew speech recogniser and retakes the ones it hears wrong.

    python -I tools/voice/he/check-he.py --models MODELS --rec REC --asr TURBO_DIR --asr2 LARGE_DIR [--only KEY ...]

TURBO_DIR is ivrit-ai/whisper-large-v3-turbo-ct2 and LARGE_DIR ivrit-ai/whisper-large-v3-ct2 (faster-whisper, CPU int8). Each take
(REC/wav, from synth-he.py) is transcribed by the turbo model with every digit token banned, so a number comes back as the words that
were said. The text is compared with what the voice was asked to read (vowel marks, punctuation, hyphens and final letters ignored; an
English word may come back in Hebrew letters). A spelling-only difference (ו/י/א inside a word, not at its ends) counts as right. When
turbo disagrees, large-v3 gives a second opinion; when both hear something else, the sentence is made again with other seeds (takes 1-4),
each is heard, and the best take is kept: it goes to fixes-he.json ({"take": n}) and lines.json, so synth-he.py makes the same one again.

The sound is checked too: clipping, a take that starts or ends in the middle of a sound (cut off), and an odd pace (seconds per letter,
syllables per second against the median). Writes REC/check-he.json and prints what is still doubtful (fix those in fixes-he.json with
plene spelling, a different wording or the IPA, then run synth-he.py and this again). A take chosen by ear ({"ear": "why"} in
fixes-he.json: English letters inside Hebrew, or a word the recogniser writes as another spelling that sounds the same) is heard and
reported ("by ear") but never retaken.
"""
import argparse, importlib.util, json, os, re, subprocess, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('synth_he', os.path.join(HERE, 'synth-he.py'))
SY = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(SY)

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
    def __init__(self, path):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(path, device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models', required=True); ap.add_argument('--rec', required=True)
    ap.add_argument('--asr', required=True, help='ivrit-ai/whisper-large-v3-turbo-ct2'); ap.add_argument('--asr2', required=True, help='ivrit-ai/whisper-large-v3-ct2')
    ap.add_argument('--fixes', default=os.path.join(HERE, 'fixes-he.json'))
    ap.add_argument('--takes', type=int, default=4, help='retakes with other seeds')
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--voice', default=SY.VOICE); ap.add_argument('--speed', type=float, default=SY.SPEED)
    a = ap.parse_args()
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

    def save():
        json.dump(report, open(rep_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        json.dump(lines, open(os.path.join(a.rec, 'lines.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        head = {k: fixes[k] for k in ('_doc', '_words') if k in fixes}
        with open(a.fixes, 'w', encoding='utf-8') as f:
            json.dump(dict(head, **dict(sorted((k, v) for k, v in fixes.items() if k not in head))), f, ensure_ascii=False, indent=1)
            f.write('\n')

    t0, n = time.time(), 0
    for k in keys:
        row = lines[k]
        old = report.get(k)
        if old and old.get('f') == row['f'] and old.get('status') in ('ok', 'retaken', 'by ear'):
            continue                                   # this very take was heard already (a doubtful one is heard again)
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
            fx = fixes.get(k)
            fx = {'input': fx} if isinstance(fx, str) else dict(fx or {})
            if row['take']:
                fx['take'] = row['take']
            else:
                fx.pop('take', None)
            if fx:
                fixes[k] = fx
            else:
                fixes.pop(k, None)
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
