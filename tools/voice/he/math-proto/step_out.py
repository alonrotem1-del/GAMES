"""whole.mp3, stitched.mp3, compare.mp3 (24 kHz mono 48 kb/s) and lines.md from proto/lines/*.wav and the results files."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec
R = 24000
P = lib.PROTO
RR = json.load(open(P + '/results-render.json'))
C = json.load(open(P + '/results-clips.json'))
W = json.load(open(P + '/results-whole.json'))
z = lambda s: np.zeros(int(s * R), np.float32)
wh = [sf.read(f'{P}/lines/line{L["n"]}-whole.wav', dtype='float32')[0] for L in spec.LINES]
stt = [sf.read(f'{P}/lines/line{L["n"]}-stitched.wav', dtype='float32')[0] for L in spec.LINES]
def seq(xs, gap):
    out = []
    for i, x in enumerate(xs):
        out.append(x)
        if i < len(xs) - 1: out.append(z(gap))
    return np.concatenate(out)
lib.mp3_out(seq(wh, 1.2), R, P + '/whole.mp3')
lib.mp3_out(seq(stt, 1.2), R, P + '/stitched.mp3')
cmp_ = []
for i in range(len(wh)):
    cmp_ += [wh[i], z(0.6), stt[i]] + ([z(1.5)] if i < len(wh) - 1 else [])
lib.mp3_out(np.concatenate(cmp_), R, P + '/compare.mp3')
# where each line starts in each file (for lines.md)
def starts(xs, gap):
    t, out = 0.0, []
    for x in xs:
        out.append(t); t += len(x) / R + gap
    return out, t - gap
sw, tw = starts(wh, 1.2); ss, ts = starts(stt, 1.2)
sc, t = [], 0.0
for i in range(len(wh)):
    sc.append((t, t + len(wh[i]) / R + 0.6)); t += len(wh[i]) / R + 0.6 + len(stt[i]) / R + 1.5
mmss = lambda s: f'{int(s // 60)}:{s % 60:04.1f}'
JN = {'+': '+', '~': '~', ',': ','}
def clipdesc(k):
    c = C[k]
    rec = c['recipe'].split(' (')[0]
    car = f' «{c["carrier"]}»' if c.get('cut') else ''
    return f'`{k}` [{rec}{car}, take {c["take"]}]'
md = ['# Robi maths lines: WHOLE vs STITCHED, a listening sample', '',
      'Made 2026-12-22 for the design in `mathvoice/design.md` (hybrid H), with the review\'s corrections to the sample lines. '
      'Voice: BlueV3 "maya", speed 0.85, 8 flow steps, CFG 4, int8, the `_words` table of fixes-he.json (אחדות = ʔaχadˈot), '
      'every take trimmed with 60 ms pads at -16 LUFS (synth-he.py\'s own code). Both versions go through the game\'s pack codec '
      '(each take its own MP3, 24 kHz, 32 kb/s) before they are joined; the files here are then 24 kHz mono 48 kb/s.', '',
      '- **WHOLE**: the full spoken line recorded as one take (what approach A would sound like: the ceiling).',
      '- **STITCHED**: the line assembled the way the runtime of the design would play it (§4.2-4.3): each clip decoded on its own, '
      'trimmed at -45 dBFS with 15/25 ms guards, joined into one buffer per sentence with 0 ms (`+`, inside one number), 30 ms (`~`, '
      'word join) or 140 ms (`,`) added, a 4 ms fade at every clip edge; sentences one after another with 250 ms (350 ms after ":"). '
      'Sentences with no number are whole takes: «רמז:» and «התשובה:» come from the real packs (he.js), the others are new takes.', '',
      'How the clips were made (the review\'s T3, chosen after a pitch test, see the end): a number in mid-sentence is cut out of '
      '«כפול X כפול.» (when the cut is misheard, other seeds, then «כפול X אחת.» for a unit that ends in a vowel, then «X כפול.», then X alone with ","); '
      'a number that ends a sentence is cut from «כפול, X.»; a fragment is cut from its template sentence said once with another number '
      '(«לדני היו תשעה תפוחים.» gives «לדני היו» and «תפוחים.»). Cut points: the template is aligned with the clip said alone (DTW on MFCCs, '
      'whisper word times to find the right occurrence), then the cut goes to the stop closure, the voicing offset or the quietest 8 ms nearby. '
      'A cut is kept only when the turbo ear alone hears exactly its words.', '',
      f'Files: `whole.mp3` ({mmss(tw)}), `stitched.mp3` ({mmss(ts)}), the 8 lines in this order with 1.2 s between lines; `compare.mp3` '
      f'({mmss(t - 1.5)}): each line WHOLE, 0.6 s, STITCHED, then 1.5 s. Single lines: `lines/line<n>-whole.wav`, `lines/line<n>-stitched.wav`.', '']
md += ['## Corrections applied to the sample lines', '',
       '- The 8 lines are design.md §9\'s, fixed as the review asks: line 6\'s hint shows "=", so שווה is the number-word clip `n|w:שווה|M` (ʃavˈe), '
       'not a fragment; line 8 uses d = 2r, so «קוטר המעגל 6 ס״מ … התשובה: 18.84 ס״מ», the decimal read as an abstract number and the plural noun '
       '(שמונה עשרה נקודה שמונה ארבע סנטימטרים) with its parts joined as one number (`+`); «התשובה:» is the m1 recording and «רמז:» the c recording; '
       'in line 4 the hour and the minutes are two numbers (שבע `~` וחמישים `+` וחמש); in line 7 the middle «שקלים» is its own fragment.',
       '- D2: `p.ב.m:12` is read biʃnˈem ʔasˈaʁ. hebrew-numbers.json has no fix for it, and 24 more prefixed entries have the same gap '
       '(be-/le-/ve- before a shva where D2 says bi-/li-/u-: p.ב:13, p.ב:17, p.ב:h3, p.ב:h7, p.ב:k3, p.ב.m:13, p.ב.m:18, the same with ל, f.u:13, f.u:17, h.u:7 …). Fix them before recording.',
       '- G2P: «המעגל» is read hamaʔɡˈal (the G2P says hamaʔaɡˈal, also in «מה היקף המעגל?», a sentence the design would record whole) and «השלמים» '
       'haʃlemˈim (the G2P says haʃlamˈim when «מוצאים קודם את השלמים.» is read alone). Both belong in the `_words` table of fixes-he.json before recording. '
       'The `_words` table itself is applied everywhere (אחדות = ʔaχadˈot).',
       '- Line 2 uses D1\'s default «עשרת אחת»; `d1-choice.mp3` has both readings. Line 1\'s «חמישה» assumes the `N(b,\'תפוחים\')` tag.', '']
md += ['## ASR (ivrit-ai whisper-large-v3-turbo, digits banned; rank 0 = exact, 1 = spelling or punctuation only, 2 = a word differs)', '',
       '| # | WHOLE heard | rank | STITCHED heard | rank |', '|---|---|---|---|---|']
for L in spec.LINES:
    r = RR['lines'][str(L['n'])]
    md.append(f'| {L["n"]} | {r["whole"]["asr"]} | {r["whole"]["rank"]} | {r["stitched"]["asr"]} | {r["stitched"]["rank"]} |')
md.append('')
J = [j for L in spec.LINES for s_ in RR['lines'][str(L['n'])]['sents'] for j in s_.get('joins', [])]
ps = [abs(j['pitch_step_st']) for j in J if j['pitch_step_st'] is not None]
pw = [abs(j['whole_at']['pitch_step_st']) for j in J if j.get('whole_at', {}).get('pitch_step_st') is not None]
def sil(kind, w=False):
    v = [(j['whole_at']['silence_ms'] if w else j['heard_silence_ms']) for j in J if j['join'] == kind and (not w or 'whole_at' in j)]
    return f'{np.mean(v):.0f} ms (n={len(v)})' if v else 'n/a'
durw = sum(RR['lines'][str(L['n'])]['whole']['dur'] for L in spec.LINES); durs = sum(RR['lines'][str(L['n'])]['stitched']['dur'] for L in spec.LINES)
md += ['## The joins in numbers (all 8 lines, {} joins)'.format(len(J)), '',
       '| measure | STITCHED | WHOLE at the same word boundary |', '|---|---:|---:|',
       f'| silence at a word join `~` | {sil("~")} | {sil("~", True)} |',
       f'| silence inside a number `+` | {sil("+")} | {sil("+", True)} |',
       f'| silence at a comma `,` | {sil(",")} | {sil(",", True)} |',
       f'| pitch step across a join, mean of the size | {np.mean(ps):.1f} st | {np.mean(pw):.1f} st |',
       f'| joins with a pitch step over 3 st | {sum(x > 3 for x in ps)} of {len(ps)} | {sum(x > 3 for x in pw)} of {len(pw)} |',
       f'| loudness step between neighbouring clips, largest | {max(abs(j["loud_step_db"]) for j in J):.1f} dB | - |',
       f'| speech, all 8 lines (first sound to last) | {durs:.1f} s | {durw:.1f} s |', '',
       'Pitch is measured over the last / first 100 ms of voicing on each side; silence is the run under -45 dBFS. A pitch step is not '
       'wrong in itself (speech moves at word boundaries); what differs is how often and in which direction: in the WHOLE takes the pitch '
       'mostly glides on or down across a boundary, in the STITCHED lines the next clip often restarts higher or lower.', '']
md += ['## Notes (from the ear model and measurements: I cannot listen to audio)', '',
       '- **Words**: both versions of all 8 lines are heard word for word by the turbo ear, and every clip was heard right on its own.',
       '- **Seams**: the clearest difference. In WHOLE the words run together (no silence at most boundaries); in STITCHED every join has a gap, '
       '70-80 ms between words and 40-50 ms inside a number. Expect STITCHED to sound a little word-by-word, most in line 5 (a six-digit number in five '
       'clips: שלוש מאות | ושישה עשר | אלף | שש מאות | עשרים ותשע) and line 7 (seven clips).',
       '- **Melody**: pitch jumps at the joins are bigger and more frequent than at the same places in WHOLE (WHOLE in brackets): line 6 '
       'שלושה → חצאים +6.5 st (+0.6), line 7 בשנים עשר → שקלים −4.9 (−1.8) and עשרים → שקלים. −4.8 (+0.5), line 5 ושישה עשר + אלף +4.6 (+0.8), '
       'line 4 וחמישים + וחמש −4.4 (+0.8) inside one number, line 5 במספר → שלוש מאות −4.5 (WHOLE resets there too, +3.4). Expect STITCHED '
       'to sound less like one sentence: WHOLE mostly glides down through a phrase, STITCHED goes up and down clip by clip.',
       '- **Speed**: STITCHED lasts 15 % longer for the same words (54.0 s against 47.0 s over the 8 lines, first sound to last). Counting only '
       'the 10 ms frames with sound, the words take 44.3 s against 37.8 s (+17 %), while the silence is about the same (9.4 s against 8.5 s: '
       'STITCHED has its small gaps at every join, WHOLE pauses longer at its own full stops and after ":", 0.46-0.61 s). So the clips themselves '
       'are said more slowly than the same words inside a sentence, likely because each was made in a short carrier and keeps the lengthening '
       'of a phrase edge. Lines 6 and 8 differ most (35 % and 25 % longer), line 5 least (5 %).',
       '- **Loudness**: neighbouring clips are within 0.9 dB of each other. Line 3 STITCHED is 1.8 LU louder than WHOLE.',
       '- **WHOLE is not flawless either**: the first take of line 5 doubled «שלוש» and had to be retaken (take 1 is used).',
       '- **Making the clips**: 30 of 41 clips passed on their first take. A unit that ends in a vowel cannot be cut cleanly before «כפול»: the ear '
       'hears a k even when the cut is before it (the vowel already moves toward the k), so «שבע» and «שווה» came from «כפול X אחת.» and «שישה», '
       '«ארבע», «עשרים» needed other seeds. «אגורות ושילמת» could not be cut from its template (the fixed «עשרים» after it starts with a glottal '
       'stop, so there is no clean edge) and is recorded alone with a comma.',
       '- **Where to listen in compare.mp3**: line 2 at 0:15.8 (the place-value phrases, «אחדות»), line 5 at 0:47.8 (the long number), line 6 at '
       '1:02.7 (the jump into «חצאים»), line 7 at 1:17.0 (money, seven clips).', '']
for i, L in enumerate(spec.LINES):
    r = RR['lines'][str(L['n'])]
    md += [f'## {L["n"]}. {L["where"]}', '',
           f'- Screen: {L["screen"]}', f'- Said: **{L["said"]}**',
           f'- In the files: whole.mp3 at {mmss(sw[i])}, stitched.mp3 at {mmss(ss[i])}, compare.mp3 at {mmss(sc[i][0])} (stitched at {mmss(sc[i][1])})',
           f'- WHOLE take {W["line%d" % L["n"]]["take"]}: {r["whole"]["dur"]} s of speech, {r["whole"]["lufs"]} LUFS. ASR: "{r["whole"]["asr"]}" (rank {r["whole"]["rank"]})',
           f'- STITCHED: {r["stitched"]["dur"]} s, {r["stitched"]["lufs"]} LUFS. ASR: "{r["stitched"]["asr"]}" (rank {r["stitched"]["rank"]})'
           + (f'; large-v3: "{r["stitched"]["asr2"]}"' if r['stitched'].get('asr2') else ''), '', '  Clip sequence (‖ = next sentence):', '']
    for si, s in enumerate(L['sents']):
        rs = r['sents'][si]
        if s.get('whole'):
            md.append(f'  - «{s["text"]}» {rs["how"]}')
        else:
            parts = []
            for ui, u in enumerate(s['units']):
                k = f'n|{u[1]}|{u[2]}' if u[0] == 'n' else f'x|{u[1]}'
                parts.append(clipdesc(k))
                if ui < len(s['units']) - 1:
                    j = rs['joins'][ui]
                    parts.append(f' {j["join"]} ')
            md.append('  - ' + ''.join(parts))
    md.append('')
    for si, s in enumerate(L['sents']):
        rs = r['sents'][si]
        if s.get('whole'): continue
        md += [f'  Joins in «{s["text"]}» (STITCHED, and the WHOLE take at the same word boundary):', '',
               '  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |',
               '  |---|---:|---:|---|---:|---:|']
        for j in rs['joins']:
            ps = f'{j["f0_end"]:.0f} → {j["f0_next_on"]:.0f} Hz' if j['f0_end'] and j['f0_next_on'] else 'n/a'
            stp = f'{j["pitch_step_st"]:+.1f}' if j['pitch_step_st'] is not None else 'n/a'
            wa = j.get('whole_at', {})
            wst = f'{wa["pitch_step_st"]:+.1f}' if wa.get('pitch_step_st') is not None else 'n/a'
            md.append(f'  | `{j["a"].replace("|", chr(92) + "|")}` {j["join"]} `{j["b"].replace("|", chr(92) + "|")}` | {j["gap_ms"]} ms | {j["heard_silence_ms"]} / {wa.get("silence_ms", "n/a")} ms | {ps} | {stp} / {wst} st | {j["loud_step_db"]:+.1f} dB |')
        md.append('')
RC = json.load(open(P + '/results-recipe.json'))
md += ['## How the recipe was chosen (pitch test, before the clips were made)', '',
       'For 10 units of these lines, the unit inside the WHOLE take (found by DTW) against the same unit made each way; the mean size of the '
       'difference in semitones over the onset, median and end pitch (lower is closer to the real sentence). A cut the ear heard wrong is marked ✗.', '',
       '| unit (line) | alone "X," / "X." | T2 «X כפול.» | T3 «כפול X כפול.» | T3c «כפול, X כפול.» | T3F «כפול X.» | T3cF «כפול, X.» |', '|---|---:|---:|---:|---:|---:|---:|']
def dev(f, ctx):
    if not f or not ctx: return 'n/a'
    return f'{np.mean([abs(lib.st(f[k], ctx[k])) for k in ("on", "med", "end")]):.1f}'
for k, r in RC['units'].items():
    ln, uid, mf = k.split('|')
    cells = [dev(r['alone'], r['ctx'])]
    for name in ('T2 "X כפול."', 'T3 "כפול X כפול."', 'T3c "כפול, X כפול."', 'T3F "כפול X."', 'T3cF "כפול, X."'):
        cells.append(dev(r[name]['f0'], r['ctx']) + ('' if r[name]['rank'] < 2 else ' ✗') if name in r else '')
    md.append(f'| {uid} ({ln}) | ' + ' | '.join(cells) + ' |')
md += ['', 'T3 was closest for mid-sentence numbers when its cut was clean, T3cF for numbers that end a sentence; no recipe matched every '
       'context (a number right after «רמז:» starts high in the WHOLE take, and every recipe missed it by 2.6-3.5 st).', '']
D1 = json.load(open(P + '/results-d1.json'))
md += ['## D1 by ear: `d1-choice.mp3`', '',
       f'Line 2 twice as whole takes, 1.2 s apart: A «{D1["A"]["text"]}» (the design\'s default), then B «{D1["B"]["text"]}» (the screen\'s order). '
       f'The ear heard A as "{D1["A"]["asr"]}" and B as "{D1["B"]["asr"]}". Only pv:עשרות:1, pv:מאות:1 and their device text depend on this choice.', '']
CO = json.load(open(P + '/cost.json')); B5 = json.load(open(P + '/results-batch50.json'))
nn = CO['parts']; tot = CO['total']; T = B5['totals']
n_num = list(nn.values())[0]['clips'] + list(nn.values())[1]['clips']; n_fr = list(nn.values())[2]['clips']; n_se = list(nn.values())[3]['clips'] + list(nn.values())[4]['clips']
hrs = (n_num * T['per_number_clip_s'] + n_fr * T['per_fragment_s'] + n_se * T['per_sentence_s']) / 3600
nb = B5['numbers']
md += ['## What full coverage would cost (design H with the review\'s corrections)', '',
       'Clip lengths are measured on this prototype\'s own clips (60 ms pads, as the review asks): a number clip lasts '
       f'{CO["fit_seconds"]["M"]["a"]:.2f} + {CO["fit_seconds"]["M"]["b"]:.3f} s a syllable (M), {CO["fit_seconds"]["F"]["a"]:.2f} + {CO["fit_seconds"]["F"]["b"]:.3f} s (F); '
       f'a fragment {CO["fit_seconds"]["frag"]["a"]:.2f} + {CO["fit_seconds"]["frag"]["b"]:.3f} s a syllable. MP3 at 32 kb/s: {CO["bytes"]["per_second"]} bytes a second + {CO["bytes"]["per_clip"]} bytes a clip (measured). '
       'No usage trimming is credited (the review: the vocabulary closure records everything).', '',
       '| part | clips | minutes | MB at 32 kb/s |', '|---|---:|---:|---:|']
for k, v in nn.items():
    md.append(f'| {k} | {v["clips"]} | {v["minutes"]} | {v["MB"]} |')
md += [f'| **total new** | **{tot["clips"]}** | **{tot["minutes"]}** | **{tot["MB"]}** |', '',
       f'Dropped from the numbers spec: {", ".join(f"{k}: {v} clips" for k, v in CO["dropped"].items())}. The Hebrew packs are 6.91 MB today, so about {6.91 + tot["MB"]:.1f} MB after.', '',
       f'**Recording time on this machine** (4 cores, CPU only), measured on a batch of 50 number clips not used above, from an empty cache, with the '
       f'full chain (reference take, carrier takes, cut, turbo ear, large-v3 on a miss, up to 4 seed retakes, then the fallback recipes): '
       f'{T["numbers_s"]:.0f} s, {T["per_number_clip_s"]:.1f} s a clip (median {np.median([x["secs"] for x in nb]):.1f} s, worst {max(x["secs"] for x in nb):.0f} s). '
       f'{sum(1 for x in nb if x["take"] == 0 and x["recipe"] in ("T3", "T3cF"))} of 50 passed on the first take; '
       f'{sum(1 for x in nb if x["recipe"] in ("T2", "T1"))} fell back to T2 or T1. A take costs {sum(x["synth_s"] for x in nb) / sum(x["synths"] for x in nb):.2f} s to make, '
       f'but a hearing about {sum(x["ear_s"] for x in nb) / sum(x["hears"] for x in nb):.1f} s (whisper encodes a 30 s window for every clip), so the ear is 90 % of the time. '
       f'15 fragments (stand-in template «<fragment> תשע.»): {T["per_fragment_s"]:.1f} s each, 13 of 15 cut cleanly. Whole sentences: {T["per_sentence_s"]:.1f} s each.', '',
       f'Extrapolated: {n_num} number and place-value clips × {T["per_number_clip_s"]:.1f} s + {n_fr} fragments × {T["per_fragment_s"]:.1f} s + {n_se} sentences × {T["per_sentence_s"]:.1f} s '
       f'= **about {hrs:.1f} hours** of machine time, unattended. Hearing several clips in one 30 s window would cut most of it (not tried).', '']
md += ['## Every clip', '', '| clip | made from | take | ear (turbo) | tries |', '|---|---|---:|---|---:|']
for k, c in C.items():
    md.append(f'| `{k.replace("|", chr(92) + "|")}` | {c["recipe"].split(" (")[0]}: «{c["carrier"]}» | {c["take"]} | {c["asr"]} | {len(c["tries"])} |')
open(P + '/lines.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print('ok', mmss(tw), mmss(ts), mmss(t - 1.5))
