# Robi maths lines: WHOLE vs STITCHED, a listening sample

Made 2026-12-22 for the design in `mathvoice/design.md` (hybrid H), with the review's corrections to the sample lines. Voice: BlueV3 "maya", speed 0.85, 8 flow steps, CFG 4, int8, the `_words` table of fixes-he.json (אחדות = ʔaχadˈot), every take trimmed with 60 ms pads at -16 LUFS (synth-he.py's own code). Both versions go through the game's pack codec (each take its own MP3, 24 kHz, 32 kb/s) before they are joined; the files here are then 24 kHz mono 48 kb/s.

- **WHOLE**: the full spoken line recorded as one take (what approach A would sound like: the ceiling).
- **STITCHED**: the line assembled the way the runtime of the design would play it (§4.2-4.3): each clip decoded on its own, trimmed at -45 dBFS with 15/25 ms guards, joined into one buffer per sentence with 0 ms (`+`, inside one number), 30 ms (`~`, word join) or 140 ms (`,`) added, a 4 ms fade at every clip edge; sentences one after another with 250 ms (350 ms after ":"). Sentences with no number are whole takes: «רמז:» and «התשובה:» come from the real packs (he.js), the others are new takes.

How the clips were made (the review's T3, chosen after a pitch test, see the end): a number in mid-sentence is cut out of «כפול X כפול.» (when the cut is misheard, other seeds, then «כפול X אחת.» for a unit that ends in a vowel, then «X כפול.», then X alone with ","); a number that ends a sentence is cut from «כפול, X.»; a fragment is cut from its template sentence said once with another number («לדני היו תשעה תפוחים.» gives «לדני היו» and «תפוחים.»). Cut points: the template is aligned with the clip said alone (DTW on MFCCs, whisper word times to find the right occurrence), then the cut goes to the stop closure, the voicing offset or the quietest 8 ms nearby. A cut is kept only when the turbo ear alone hears exactly its words.

Files: `whole.mp3` (0:56.8), `stitched.mp3` (1:03.0), the 8 lines in this order with 1.2 s between lines; `compare.mp3` (1:58.3): each line WHOLE, 0.6 s, STITCHED, then 1.5 s. Single lines: `lines/line<n>-whole.wav`, `lines/line<n>-stitched.wav`.

## Corrections applied to the sample lines

- The 8 lines are design.md §9's, fixed as the review asks: line 6's hint shows "=", so שווה is the number-word clip `n|w:שווה|M` (ʃavˈe), not a fragment; line 8 uses d = 2r, so «קוטר המעגל 6 ס״מ … התשובה: 18.84 ס״מ», the decimal read as an abstract number and the plural noun (שמונה עשרה נקודה שמונה ארבע סנטימטרים) with its parts joined as one number (`+`); «התשובה:» is the m1 recording and «רמז:» the c recording; in line 4 the hour and the minutes are two numbers (שבע `~` וחמישים `+` וחמש); in line 7 the middle «שקלים» is its own fragment.
- D2: `p.ב.m:12` is read biʃnˈem ʔasˈaʁ. hebrew-numbers.json has no fix for it, and 24 more prefixed entries have the same gap (be-/le-/ve- before a shva where D2 says bi-/li-/u-: p.ב:13, p.ב:17, p.ב:h3, p.ב:h7, p.ב:k3, p.ב.m:13, p.ב.m:18, the same with ל, f.u:13, f.u:17, h.u:7 …). Fix them before recording.
- G2P: «המעגל» is read hamaʔɡˈal (the G2P says hamaʔaɡˈal, also in «מה היקף המעגל?», a sentence the design would record whole) and «השלמים» haʃlemˈim (the G2P says haʃlamˈim when «מוצאים קודם את השלמים.» is read alone). Both belong in the `_words` table of fixes-he.json before recording. The `_words` table itself is applied everywhere (אחדות = ʔaχadˈot).
- Line 2 uses D1's default «עשרת אחת»; `d1-choice.mp3` has both readings. Line 1's «חמישה» assumes the `N(b,'תפוחים')` tag.

## ASR (ivrit-ai whisper-large-v3-turbo, digits banned; rank 0 = exact, 1 = spelling or punctuation only, 2 = a word differs)

| # | WHOLE heard | rank | STITCHED heard | rank |
|---|---|---|---|---|
| 1 | לדני היו שלושה עשר תפוחים. הוא נתן לחברים חמישה. כמה תפוחים נשארו לו? | 0 | לדני היו שלושה עשר תפוחים, הוא נתן לחברים חמישה. כמה תפוחים נשארו לו? | 0 |
| 2 | שש מאות, עשרת אחת ושש אחדות. איזה מספר זה? | 0 | שש מאות עשרת אחת ושש אחדות. איזה מספר זה? | 0 |
| 3 | התשובה, שש מאות ושש עשרה. | 0 | התשובה, שש מאות ושש עשרה. | 0 |
| 4 | השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה? | 0 | השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה? | 0 |
| 5 | מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע. | 0 | מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע. | 0 |
| 6 | רמז, שלושה חצאים שווה אחת וחצי, מוצאים קודם את השלמים. | 0 | רמז. שלושה חצאים שווה אחת וחצי. מוצאים קודם את השלמים. | 0 |
| 7 | קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל? | 0 | קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל? | 0 |
| 8 | קוטר המעגל שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה, שמונה עשרה נקודה שמונה ארבע סנטימטרים. | 0 | קוטר המעגל, שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה, שמונה עשרה נקודה שמונה ארבע סנטימטרים. | 0 |

## The joins in numbers (all 8 lines, 32 joins)

| measure | STITCHED | WHOLE at the same word boundary |
|---|---:|---:|
| silence at a word join `~` | 74 ms (n=21) | 5 ms (n=21) |
| silence inside a number `+` | 46 ms (n=10) | 4 ms (n=10) |
| silence at a comma `,` | 190 ms (n=1) | 140 ms (n=1) |
| pitch step across a join, mean of the size | 2.4 st | 1.4 st |
| joins with a pitch step over 3 st | 10 of 32 | 3 of 30 |
| loudness step between neighbouring clips, largest | 0.9 dB | - |
| speech, all 8 lines (first sound to last) | 54.0 s | 47.0 s |

Pitch is measured over the last / first 100 ms of voicing on each side; silence is the run under -45 dBFS. A pitch step is not wrong in itself (speech moves at word boundaries); what differs is how often and in which direction: in the WHOLE takes the pitch mostly glides on or down across a boundary, in the STITCHED lines the next clip often restarts higher or lower.

## Notes (from the ear model and measurements: I cannot listen to audio)

- **Words**: both versions of all 8 lines are heard word for word by the turbo ear, and every clip was heard right on its own.
- **Seams**: the clearest difference. In WHOLE the words run together (no silence at most boundaries); in STITCHED every join has a gap, 70-80 ms between words and 40-50 ms inside a number. Expect STITCHED to sound a little word-by-word, most in line 5 (a six-digit number in five clips: שלוש מאות | ושישה עשר | אלף | שש מאות | עשרים ותשע) and line 7 (seven clips).
- **Melody**: pitch jumps at the joins are bigger and more frequent than at the same places in WHOLE (WHOLE in brackets): line 6 שלושה → חצאים +6.5 st (+0.6), line 7 בשנים עשר → שקלים −4.9 (−1.8) and עשרים → שקלים. −4.8 (+0.5), line 5 ושישה עשר + אלף +4.6 (+0.8), line 4 וחמישים + וחמש −4.4 (+0.8) inside one number, line 5 במספר → שלוש מאות −4.5 (WHOLE resets there too, +3.4). Expect STITCHED to sound less like one sentence: WHOLE mostly glides down through a phrase, STITCHED goes up and down clip by clip.
- **Speed**: STITCHED lasts 15 % longer for the same words (54.0 s against 47.0 s over the 8 lines, first sound to last). Counting only the 10 ms frames with sound, the words take 44.3 s against 37.8 s (+17 %), while the silence is about the same (9.4 s against 8.5 s: STITCHED has its small gaps at every join, WHOLE pauses longer at its own full stops and after ":", 0.46-0.61 s). So the clips themselves are said more slowly than the same words inside a sentence, likely because each was made in a short carrier and keeps the lengthening of a phrase edge. Lines 6 and 8 differ most (35 % and 25 % longer), line 5 least (5 %).
- **Loudness**: neighbouring clips are within 0.9 dB of each other. Line 3 STITCHED is 1.8 LU louder than WHOLE.
- **WHOLE is not flawless either**: the first take of line 5 doubled «שלוש» and had to be retaken (take 1 is used).
- **Making the clips**: 30 of 41 clips passed on their first take. A unit that ends in a vowel cannot be cut cleanly before «כפול»: the ear hears a k even when the cut is before it (the vowel already moves toward the k), so «שבע» and «שווה» came from «כפול X אחת.» and «שישה», «ארבע», «עשרים» needed other seeds. «אגורות ושילמת» could not be cut from its template (the fixed «עשרים» after it starts with a glottal stop, so there is no clean edge) and is recorded alone with a comma.
- **Where to listen in compare.mp3**: line 2 at 0:15.8 (the place-value phrases, «אחדות»), line 5 at 0:47.8 (the long number), line 6 at 1:02.7 (the jump into «חצאים»), line 7 at 1:17.0 (money, seven clips).

## 1. g1.word L2, question (math.js:284; elliptic count tagged N(b,"תפוחים"))

- Screen: לדני היו 13 תפוחים. הוא נתן לחברים 5. כמה תפוחים נשארו לו?
- Said: **לדני היו שלושה עשר תפוחים. הוא נתן לחברים חמישה. כמה תפוחים נשארו לו?**
- In the files: whole.mp3 at 0:00.0, stitched.mp3 at 0:00.0, compare.mp3 at 0:00.0 (stitched at 0:07.2)
- WHOLE take 0: 6.47 s of speech, -16.5 LUFS. ASR: "לדני היו שלושה עשר תפוחים. הוא נתן לחברים חמישה. כמה תפוחים נשארו לו?" (rank 0)
- STITCHED: 6.99 s, -16.6 LUFS. ASR: "לדני היו שלושה עשר תפוחים, הוא נתן לחברים חמישה. כמה תפוחים נשארו לו?" (rank 0)

  Clip sequence (‖ = next sentence):

  - `x|לדני היו` [template sentence «לדני היו תשעה תפוחים.», take 0] ~ `n|m:13|M` [T3 both-side carrier «כפול שלושה עשר כפול.», take 0] ~ `x|תפוחים.` [template sentence «לדני היו תשעה תפוחים.», take 0]
  - `x|הוא נתן לחברים` [template sentence «הוא נתן לחברים תשעה.», take 0] ~ `n|m:5|F` [T3cF carrier before, comma «כפול, חמישה.», take 0]
  - «כמה תפוחים נשארו לו?» whole take (new, m1)

  Joins in «לדני היו שלושה עשר תפוחים.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|לדני היו` ~ `n\|m:13\|M` | 30 ms | 75 / 0 ms | 210 → 191 Hz | -1.7 / -1.9 st | +0.0 dB |
  | `n\|m:13\|M` ~ `x\|תפוחים.` | 30 ms | 75 / 35 ms | 192 → 201 Hz | +0.8 / -0.6 st | -0.1 dB |

  Joins in «הוא נתן לחברים חמישה.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|הוא נתן לחברים` ~ `n\|m:5\|F` | 30 ms | 70 / 0 ms | 206 → 184 Hz | -2.0 / -0.6 st | +0.1 dB |

## 2. g2.place L1, question (math.js:334), D1 default "עשרת אחת"

- Screen: 6 מאות, 1 עשרות ו-6 אחדות. איזה מספר זה?
- Said: **שש מאות, עשרת אחת ושש אחדות. איזה מספר זה?**
- In the files: whole.mp3 at 0:07.8, stitched.mp3 at 0:08.3, compare.mp3 at 0:15.8 (stitched at 0:20.8)
- WHOLE take 0: 4.22 s of speech, -16.7 LUFS. ASR: "שש מאות, עשרת אחת ושש אחדות. איזה מספר זה?" (rank 0)
- STITCHED: 4.4 s, -16.2 LUFS. ASR: "שש מאות עשרת אחת ושש אחדות. איזה מספר זה?" (rank 0)

  Clip sequence (‖ = next sentence):

  - `n|pv:מאות:6|M` [T3 both-side carrier «כפול שש מאות כפול.», take 0] , `n|pv:עשרות:1|M` [T3 both-side carrier «כפול עשרת אחת כפול.», take 0] ~ `n|pv.u:אחדות:6|F` [T3cF carrier before, comma «כפול, ושש אחדות.», take 0]
  - «איזה מספר זה?» whole take (new, m1)

  Joins in «שש מאות, עשרת אחת ושש אחדות.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `n\|pv:מאות:6\|M` , `n\|pv:עשרות:1\|M` | 140 ms | 190 / 140 ms | 205 → 240 Hz | +2.7 / n/a st | -0.7 dB |
  | `n\|pv:עשרות:1\|M` ~ `n\|pv.u:אחדות:6\|F` | 30 ms | 65 / 20 ms | 202 → 183 Hz | -1.7 / -0.4 st | +0.5 dB |

## 3. g2.place L1, the answer of line 2 after the 2nd miss (math.js:1275)

- Screen: התשובה: 616
- Said: **התשובה: שש מאות ושש עשרה**
- In the files: whole.mp3 at 0:13.5, stitched.mp3 at 0:14.0, compare.mp3 at 0:26.8 (stitched at 0:30.1)
- WHOLE take 0: 2.52 s of speech, -16.5 LUFS. ASR: "התשובה, שש מאות ושש עשרה." (rank 0)
- STITCHED: 3.11 s, -14.7 LUFS. ASR: "התשובה, שש מאות ושש עשרה." (rank 0)

  Clip sequence (‖ = next sentence):

  - «התשובה:» whole take (already in the pack, m1)
  - `n|h:6|M` [T3 both-side carrier «כפול שש מאות כפול.», take 0] + `n|f.u:16|F` [T3cF carrier before, comma «כפול, ושש עשרה.», take 0]

  Joins in «שש מאות ושש עשרה» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `n\|h:6\|M` + `n\|f.u:16\|F` | 0 ms | 45 / 0 ms | 205 → 170 Hz | -3.3 / +1.2 st | -0.2 dB |

## 4. g3.dur L1, question (math.js:646)

- Screen: השעה 7:55. כמה דקות נשארו עד 8:00?
- Said: **השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה?**
- In the files: whole.mp3 at 0:17.4, stitched.mp3 at 0:18.4, compare.mp3 at 0:34.9 (stitched at 0:40.8)
- WHOLE take 0: 5.15 s of speech, -16.3 LUFS. ASR: "השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה?" (rank 0)
- STITCHED: 5.51 s, -16.0 LUFS. ASR: "השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה?" (rank 0)

  Clip sequence (‖ = next sentence):

  - `x|השעה` [template sentence «השעה תשע ועשרים דקות.», take 0] ~ `n|f:7|M` [T3a both-side carrier, אחת after «כפול שבע אחת.», take 0] ~ `n|f.u:50|M` [T3 both-side carrier «כפול וחמישים כפול.», take 0] + `n|f.u:5|M` [T3 both-side carrier «כפול וחמש כפול.», take 1] ~ `x|דקות.` [template sentence «השעה תשע ועשרים דקות.», take 0]
  - `x|כמה דקות נשארו עד` [template sentence «כמה דקות נשארו עד תשע?», take 0] ~ `n|f:8|F` [T3cF carrier before, comma «כפול, שמונה.», take 0]

  Joins in «השעה שבע וחמישים וחמש דקות.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|השעה` ~ `n\|f:7\|M` | 30 ms | 75 / 0 ms | 245 → 202 Hz | -3.4 / +1.3 st | -0.1 dB |
  | `n\|f:7\|M` ~ `n\|f.u:50\|M` | 30 ms | 70 / 0 ms | 169 → 179 Hz | +1.0 / -5.9 st | +0.2 dB |
  | `n\|f.u:50\|M` + `n\|f.u:5\|M` | 0 ms | 50 / 0 ms | 261 → 202 Hz | -4.4 / +0.8 st | -0.2 dB |
  | `n\|f.u:5\|M` ~ `x\|דקות.` | 30 ms | 75 / 30 ms | 197 → 194 Hz | -0.3 / +0.1 st | -0.9 dB |

  Joins in «כמה דקות נשארו עד שמונה?» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|כמה דקות נשארו עד` ~ `n\|f:8\|F` | 30 ms | 70 / 10 ms | 176 → 210 Hz | +3.0 / -0.9 st | +0.1 dB |

## 5. g4.big L1, question (math.js:658)

- Screen: מהי ספרת הרבבות במספר 316,629?
- Said: **מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע?**
- In the files: whole.mp3 at 0:23.9, stitched.mp3 at 0:25.1, compare.mp3 at 0:47.8 (stitched at 0:54.8)
- WHOLE take 1: 6.15 s of speech, -16.6 LUFS. ASR: "מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע." (rank 0)
- STITCHED: 6.42 s, -15.7 LUFS. ASR: "מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע." (rank 0)

  Clip sequence (‖ = next sentence):

  - `x|מהי ספרת הרבבות במספר` [template sentence «מהי ספרת הרבבות במספר תשעים אלף?», take 0] ~ `n|h:3|M` [T3 both-side carrier «כפול שלוש מאות כפול.», take 0] + `n|m.u:16|M` [T3 both-side carrier «כפול ושישה עשר כפול.», take 0] + `n|k:1|M` [T3 both-side carrier «כפול אלף כפול.», take 0] + `n|h:6|M` [T3 both-side carrier «כפול שש מאות כפול.», take 0] + `n|f:29|F` [T3cF carrier before, comma «כפול, עשרים ותשע.», take 0]

  Joins in «מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע?» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|מהי ספרת הרבבות במספר` ~ `n\|h:3\|M` | 30 ms | 75 / 0 ms | 273 → 210 Hz | -4.5 / +3.4 st | +0.1 dB |
  | `n\|h:3\|M` + `n\|m.u:16\|M` | 0 ms | 45 / 20 ms | 197 → 188 Hz | -0.8 / +0.0 st | +0.1 dB |
  | `n\|m.u:16\|M` + `n\|k:1\|M` | 0 ms | 45 / 0 ms | 172 → 224 Hz | +4.6 / +0.8 st | -0.2 dB |
  | `n\|k:1\|M` + `n\|h:6\|M` | 0 ms | 45 / 0 ms | 246 → 268 Hz | +1.5 / n/a st | +0.4 dB |
  | `n\|h:6\|M` + `n\|f:29\|F` | 0 ms | 45 / 0 ms | 205 → 231 Hz | +2.1 / -1.3 st | -0.6 dB |

## 6. g5.fracNL L3, hint (math.js:772): the screen shows "=", so שווה is the w: clip

- Screen: רמז: 3/2 = 1 1/2. מוצאים קודם את השלמים.
- Said: **רמז: שלושה חצאים שווה אחת וחצי. מוצאים קודם את השלמים.**
- In the files: whole.mp3 at 0:31.4, stitched.mp3 at 0:32.8, compare.mp3 at 1:02.7 (stitched at 1:08.5)
- WHOLE take 0: 5.03 s of speech, -16.3 LUFS. ASR: "רמז, שלושה חצאים שווה אחת וחצי, מוצאים קודם את השלמים." (rank 0)
- STITCHED: 6.8 s, -16.9 LUFS. ASR: "רמז. שלושה חצאים שווה אחת וחצי. מוצאים קודם את השלמים." (rank 0)

  Clip sequence (‖ = next sentence):

  - «רמז:» whole take (already in the pack, c)
  - `n|m:3|M` [T3 both-side carrier «כפול שלושה כפול.», take 0] ~ `n|frn:2|M` [T3 both-side carrier «כפול חצאים כפול.», take 3] ~ `n|w:שווה|M` [T3a both-side carrier, אחת after «כפול שווה אחת.», take 0] ~ `n|f:1|M` [T3 both-side carrier «כפול אחת כפול.», take 1] + `n|fr.u:2|F` [T3cF carrier before, comma «כפול, וחצי.», take 0]
  - «מוצאים קודם את השלמים.» whole take (new, m5)

  Joins in «שלושה חצאים שווה אחת וחצי.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `n\|m:3\|M` ~ `n\|frn:2\|M` | 30 ms | 70 / 0 ms | 181 → 263 Hz | +6.5 / +0.6 st | -0.2 dB |
  | `n\|frn:2\|M` ~ `n\|w:שווה\|M` | 30 ms | 80 / 0 ms | 216 → 209 Hz | -0.6 / -2.1 st | +0.1 dB |
  | `n\|w:שווה\|M` ~ `n\|f:1\|M` | 30 ms | 75 / 0 ms | 183 → 219 Hz | +3.1 / -1.3 st | -0.2 dB |
  | `n\|f:1\|M` + `n\|fr.u:2\|F` | 0 ms | 40 / 0 ms | 223 → 183 Hz | -3.4 / -0.1 st | -0.2 dB |

## 7. g5.decAS L3, question (math.js:824)

- Screen: קנית משהו ב-12.30 ₪ ושילמת 20 ₪. כמה עודף תקבל?
- Said: **קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל?**
- In the files: whole.mp3 at 0:37.8, stitched.mp3 at 0:41.0, compare.mp3 at 1:17.0 (stitched at 1:24.7)
- WHOLE take 0: 6.96 s of speech, -16.3 LUFS. ASR: "קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל?" (rank 0)
- STITCHED: 7.6 s, -16.3 LUFS. ASR: "קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל?" (rank 0)

  Clip sequence (‖ = next sentence):

  - `x|קנית משהו` [template sentence «קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.», take 3] ~ `n|p.ב.m:12|M` [T3 both-side carrier «כפול בשנים עשר כפול.», take 1] ~ `x|שקלים` [template sentence «קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.», take 0] ~ `n|f.u:30|M` [T3 both-side carrier «כפול ושלושים כפול.», take 0] ~ `x|אגורות ושילמת` [alone, take 0] ~ `n|f:20|M` [T3 both-side carrier «כפול עשרים כפול.», take 2] ~ `x|שקלים.` [template sentence «קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.», take 0]
  - «כמה עודף תקבל?» whole take (new, m5)

  Joins in «קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|קנית משהו` ~ `n\|p.ב.m:12\|M` | 30 ms | 75 / 0 ms | 196 → 234 Hz | +3.0 / -1.3 st | -0.2 dB |
  | `n\|p.ב.m:12\|M` ~ `x\|שקלים` | 30 ms | 80 / 0 ms | 223 → 169 Hz | -4.9 / -1.8 st | +0.1 dB |
  | `x\|שקלים` ~ `n\|f.u:30\|M` | 30 ms | 70 / 0 ms | 167 → 196 Hz | +2.8 / -1.9 st | +0.1 dB |
  | `n\|f.u:30\|M` ~ `x\|אגורות ושילמת` | 30 ms | 70 / 0 ms | 190 → 192 Hz | +0.2 / -1.9 st | -0.1 dB |
  | `x\|אגורות ושילמת` ~ `n\|f:20\|M` | 30 ms | 80 / 0 ms | 170 → 196 Hz | +2.5 / -1.7 st | -0.8 dB |
  | `n\|f:20\|M` ~ `x\|שקלים.` | 30 ms | 75 / 0 ms | 203 → 154 Hz | -4.8 / +0.5 st | +0.7 dB |

## 8. g6.circle L3, worked example (math.js:948, 1222): d = 2r, so 6 ס״מ and 18.84

- Screen: קוטר המעגל 6 ס״מ. מה ההיקף? (π ≈ 3.14) התשובה: 18.84 ס״מ
- Said: **קוטר המעגל שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה: שמונה עשרה נקודה שמונה ארבע סנטימטרים.**
- In the files: whole.mp3 at 0:46.2, stitched.mp3 at 0:49.9, compare.mp3 at 1:33.9 (stitched at 1:45.2)
- WHOLE take 0: 10.5 s of speech, -16.4 LUFS. ASR: "קוטר המעגל שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה, שמונה עשרה נקודה שמונה ארבע סנטימטרים." (rank 0)
- STITCHED: 13.13 s, -16.3 LUFS. ASR: "קוטר המעגל, שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה, שמונה עשרה נקודה שמונה ארבע סנטימטרים." (rank 0)

  Clip sequence (‖ = next sentence):

  - `x|קוטר המעגל` [template sentence «קוטר המעגל תשעה סנטימטרים.», take 0] ~ `n|m:6|M` [T3 both-side carrier «כפול שישה כפול.», take 2] ~ `x|סנטימטרים.` [template sentence «קוטר המעגל תשעה סנטימטרים.», take 0]
  - «מה ההיקף?» whole take (new, m6)
  - «פאי שווה בערך לשלוש נקודה אחת ארבע.» whole take (new, m6)
  - «התשובה:» whole take (already in the pack, m1)
  - `n|f:18|M` [T3 both-side carrier «כפול שמונה עשרה כפול.», take 0] + `n|w:נקודה|M` [T3 both-side carrier «כפול נקודה כפול.», take 0] + `n|f:8|M` [T3 both-side carrier «כפול שמונה כפול.», take 0] + `n|f:4|M` [T3 both-side carrier «כפול ארבע כפול.», take 1] ~ `x|סנטימטרים.` [template sentence «קוטר המעגל תשעה סנטימטרים.», take 0]

  Joins in «קוטר המעגל שישה סנטימטרים.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `x\|קוטר המעגל` ~ `n\|m:6\|M` | 30 ms | 70 / 0 ms | 182 → 199 Hz | +1.6 / -0.4 st | +0.3 dB |
  | `n\|m:6\|M` ~ `x\|סנטימטרים.` | 30 ms | 75 / 0 ms | 195 → 198 Hz | +0.2 / +0.4 st | -0.6 dB |

  Joins in «שמונה עשרה נקודה שמונה ארבע סנטימטרים.» (STITCHED, and the WHOLE take at the same word boundary):

  | join | added | silence: stitched / whole | pitch end → next start (stitched) | pitch step: stitched / whole | loudness step |
  |---|---:|---:|---|---:|---:|
  | `n\|f:18\|M` + `n\|w:נקודה\|M` | 0 ms | 45 / 0 ms | 173 → 195 Hz | +2.1 / -2.6 st | +0.1 dB |
  | `n\|w:נקודה\|M` + `n\|f:8\|M` | 0 ms | 45 / 0 ms | 183 → 193 Hz | +0.9 / -0.7 st | +0.2 dB |
  | `n\|f:8\|M` + `n\|f:4\|M` | 0 ms | 50 / 15 ms | 194 → 183 Hz | -1.0 / -2.5 st | -0.2 dB |
  | `n\|f:4\|M` ~ `x\|סנטימטרים.` | 30 ms | 80 / 0 ms | 200 → 198 Hz | -0.2 / -3.5 st | -0.2 dB |

## How the recipe was chosen (pitch test, before the clips were made)

For 10 units of these lines, the unit inside the WHOLE take (found by DTW) against the same unit made each way; the mean size of the difference in semitones over the onset, median and end pitch (lower is closer to the real sentence). A cut the ear heard wrong is marked ✗.

| unit (line) | alone "X," / "X." | T2 «X כפול.» | T3 «כפול X כפול.» | T3c «כפול, X כפול.» | T3F «כפול X.» | T3cF «כפול, X.» |
|---|---:|---:|---:|---:|---:|---:|
| m:13 (1) | 0.4 | 1.1 | 0.6 | 1.6 |  |  |
| pv:עשרות:1 (2) | 2.5 | 2.3 | 0.9 | 1.7 |  |  |
| f:7 (4) | 2.4 | 2.8 ✗ | 1.7 ✗ | 0.6 ✗ |  |  |
| h:3 (5) | 0.7 | 1.6 | 1.2 | 3.4 ✗ |  |  |
| p.ב.m:12 (7) | 2.4 | 0.6 | 1.3 ✗ | 0.6 |  |  |
| m:6 (8) | 1.7 | 3.1 ✗ | 1.0 ✗ | 1.5 |  |  |
| m:3 (6) | 2.8 | 2.6 | 3.5 | 3.4 |  |  |
| m:5 (1) | 2.3 |  |  |  | 1.7 | 1.4 |
| f:29 (5) | 3.4 |  |  |  | 2.8 | 1.9 |
| pv.u:אחדות:6 (2) | 0.3 |  |  |  | 2.1 | 0.3 |

T3 was closest for mid-sentence numbers when its cut was clean, T3cF for numbers that end a sentence; no recipe matched every context (a number right after «רמז:» starts high in the WHOLE take, and every recipe missed it by 2.6-3.5 st).

## D1 by ear: `d1-choice.mp3`

Line 2 twice as whole takes, 1.2 s apart: A «שש מאות, עשרת אחת ושש אחדות.» (the design's default), then B «שש מאות, אחת עשרות ושש אחדות.» (the screen's order). The ear heard A as "‫שש מאות, עשרת אחת ושש אחדות." and B as "‫שש מאות, אחת עשרות ושש אחדות.". Only pv:עשרות:1, pv:מאות:1 and their device text depend on this choice.

## What full coverage would cost (design H with the review's corrections)

Clip lengths are measured on this prototype's own clips (60 ms pads, as the review asks): a number clip lasts 0.33 + 0.159 s a syllable (M), 0.27 + 0.193 s (F); a fragment 0.34 + 0.158 s a syllable. MP3 at 32 kb/s: 3999 bytes a second + 237 bytes a clip (measured). No usage trimming is credited (the review: the vocabulary closure records everything).

| part | clips | minutes | MB at 32 kb/s |
|---|---:|---:|---:|
| number clips (hebrew-numbers.json, review-trimmed, + ומ-12 and 9 Q takes) | 865 | 14.4 | 3.66 |
| place-value phrases | 70 | 1.2 | 0.3 |
| fragments (design estimate, 564) | 564 | 12.4 | 3.1 |
| fixed digit sentences, whole | 132 | 7.0 | 1.71 |
| digit-free sentences of digit lines, whole (lower bound) | 218 | 8.5 | 2.09 |
| **total new** | **1849** | **43.5** | **10.86** |

Dropped from the numbers spec: pv1 (duplicates pv:*:1): 12 clips, w: unit words (they are fragments): 30 clips. The Hebrew packs are 6.91 MB today, so about 17.8 MB after.

**Recording time on this machine** (4 cores, CPU only), measured on a batch of 50 number clips not used above, from an empty cache, with the full chain (reference take, carrier takes, cut, turbo ear, large-v3 on a miss, up to 4 seed retakes, then the fallback recipes): 1088 s, 21.8 s a clip (median 6.4 s, worst 112 s). 35 of 50 passed on the first take; 6 fell back to T2 or T1. A take costs 0.42 s to make, but a hearing about 5.5 s (whisper encodes a 30 s window for every clip), so the ear is 90 % of the time. 15 fragments (stand-in template «<fragment> תשע.»): 19.4 s each, 13 of 15 cut cleanly. Whole sentences: 5.6 s each.

Extrapolated: 935 number and place-value clips × 21.8 s + 564 fragments × 19.4 s + 350 sentences × 5.6 s = **about 9.2 hours** of machine time, unattended. Hearing several clips in one 30 s window would cut most of it (not tried).

## Every clip

| clip | made from | take | ear (turbo) | tries |
|---|---|---:|---|---:|
| `x\|לדני היו` | template sentence: «לדני היו תשעה תפוחים.» | 0 | לדני היו... | 1 |
| `n\|m:13\|M` | T3 both-side carrier: «כפול שלושה עשר כפול.» | 0 | שלושה עשר | 1 |
| `x\|תפוחים.` | template sentence: «לדני היו תשעה תפוחים.» | 0 | תפוחים | 1 |
| `x\|הוא נתן לחברים` | template sentence: «הוא נתן לחברים תשעה.» | 0 | הוא נתן לחברים | 1 |
| `n\|m:5\|F` | T3cF carrier before, comma: «כפול, חמישה.» | 0 | חמישה. | 1 |
| `n\|pv:מאות:6\|M` | T3 both-side carrier: «כפול שש מאות כפול.» | 0 | ‫שש מאות. | 1 |
| `n\|pv:עשרות:1\|M` | T3 both-side carrier: «כפול עשרת אחת כפול.» | 0 | עשרת אחת. | 1 |
| `n\|pv.u:אחדות:6\|F` | T3cF carrier before, comma: «כפול, ושש אחדות.» | 0 | ושש אחדות. | 1 |
| `n\|h:6\|M` | T3 both-side carrier: «כפול שש מאות כפול.» | 0 | ‫שש מאות. | 1 |
| `n\|f.u:16\|F` | T3cF carrier before, comma: «כפול, ושש עשרה.» | 0 | ו-שש עשרה. | 1 |
| `x\|השעה` | template sentence: «השעה תשע ועשרים דקות.» | 0 | השעה | 1 |
| `n\|f.u:50\|M` | T3 both-side carrier: «כפול וחמישים כפול.» | 0 | וחמישים. | 1 |
| `n\|f.u:5\|M` | T3 both-side carrier: «כפול וחמש כפול.» | 1 | וחמש. | 2 |
| `x\|דקות.` | template sentence: «השעה תשע ועשרים דקות.» | 0 | דקות. | 1 |
| `x\|כמה דקות נשארו עד` | template sentence: «כמה דקות נשארו עד תשע?» | 0 | כמה דקות נשארו עד | 1 |
| `n\|f:8\|F` | T3cF carrier before, comma: «כפול, שמונה.» | 0 | שמונה. | 1 |
| `x\|מהי ספרת הרבבות במספר` | template sentence: «מהי ספרת הרבבות במספר תשעים אלף?» | 0 | מהי ספרת הרבבות במספר? | 1 |
| `n\|h:3\|M` | T3 both-side carrier: «כפול שלוש מאות כפול.» | 0 | שלוש מאות. | 1 |
| `n\|f:7\|M` | T3a both-side carrier, אחת after: «כפול שבע אחת.» | 0 | שבע. | 6 |
| `n\|m.u:16\|M` | T3 both-side carrier: «כפול ושישה עשר כפול.» | 0 | ושישה עשר. | 1 |
| `n\|k:1\|M` | T3 both-side carrier: «כפול אלף כפול.» | 0 | אלף | 1 |
| `n\|f:29\|F` | T3cF carrier before, comma: «כפול, עשרים ותשע.» | 0 | עשרים ותשע. | 1 |
| `n\|m:3\|M` | T3 both-side carrier: «כפול שלושה כפול.» | 0 | שלושה | 1 |
| `n\|frn:2\|M` | T3 both-side carrier: «כפול חצאים כפול.» | 3 | ‫חצאים. | 4 |
| `n\|w:שווה\|M` | T3a both-side carrier, אחת after: «כפול שווה אחת.» | 0 | שווה. | 6 |
| `n\|f:1\|M` | T3 both-side carrier: «כפול אחת כפול.» | 1 | אחת. | 2 |
| `n\|fr.u:2\|F` | T3cF carrier before, comma: «כפול, וחצי.» | 0 | וחצי. | 1 |
| `x\|קנית משהו` | template sentence: «קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.» | 3 | קנית משהו? | 4 |
| `n\|p.ב.m:12\|M` | T3 both-side carrier: «כפול בשנים עשר כפול.» | 1 | בשנים עשר | 2 |
| `x\|שקלים` | template sentence: «קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.» | 0 | שקלים | 1 |
| `n\|f.u:30\|M` | T3 both-side carrier: «כפול ושלושים כפול.» | 0 | ושלושים. | 1 |
| `x\|אגורות ושילמת` | alone: «אגורות ושילמת,» | 0 | אגורות ושילמת. | 6 |
| `n\|f:20\|M` | T3 both-side carrier: «כפול עשרים כפול.» | 2 | עשרים. | 3 |
| `x\|שקלים.` | template sentence: «קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.» | 0 | שקלים | 1 |
| `x\|קוטר המעגל` | template sentence: «קוטר המעגל תשעה סנטימטרים.» | 0 | קוטר המעגל | 1 |
| `n\|m:6\|M` | T3 both-side carrier: «כפול שישה כפול.» | 2 | שישה | 3 |
| `x\|סנטימטרים.` | template sentence: «קוטר המעגל תשעה סנטימטרים.» | 0 | סנטימטרים | 1 |
| `n\|f:18\|M` | T3 both-side carrier: «כפול שמונה עשרה כפול.» | 0 | שמונה עשרה. | 1 |
| `n\|w:נקודה\|M` | T3 both-side carrier: «כפול נקודה כפול.» | 0 | נקודה. | 1 |
| `n\|f:8\|M` | T3 both-side carrier: «כפול שמונה כפול.» | 0 | שמונה | 1 |
| `n\|f:4\|M` | T3 both-side carrier: «כפול ארבע כפול.» | 1 | ארבע. | 2 |

## Seam tuning (2026-12-23)

Goal: make the stitched lines sound as close to WHOLE as the measures allow, before the full recording run. The same 8 lines, the same WHOLE takes and the same measures as above: silence = the run of 5 ms frames under -45 dBFS at the join; pitch step = last 100 ms of voicing of one span to the first 100 ms of the next; duration = first sound to last, summed over the 8 lines. Scripts: `tools/voice/he/math-proto/hejoin.py`, `tune.py`, `tune_parts.py`, `tune_run.py`, `tune_out.py`. Data: `mathvoice-b/tune/` in the scratchpad (`variants/<name>.json` holds every number below).

The first render reproduces the prototype: word joins 73.8 ms, inside a number 45.5 ms, comma 190 ms, pitch step 2.36 st with 10 of 32 over 3 st, 53.96 s against 47.0 s (+14.8 %).

### The join rule (heJoin, `hejoin.py`)

- Speech span of a decoded part: windows of round(rate / 100) samples from sample 0; the first and the last window with RMS >= `db` dBFS; then `guard` [pre, post] ms more, clamped to the clip. An optional `guards: {n: [..], x: [..]}` gives number units (`n`) and fragments (`x`) their own guards (not used in the chosen table).
- Gap after a part: `join[kind]` ms, kind = `num` (inside one number), `word` (a number next to a fragment, noun or sign word), `comma` (a `,` in the Say's u), plus `same` when the last letter of the left unit equals the first letter of the right one (final letters folded, ם = מ).
- Gap >= 0: that much silence, and a `fade` ms raised-cosine fade at both span edges (gain 0.5 - 0.5 cos(pi (k + 0.5) / F)).
- Gap < 0: the spans overlap by that much (at most half of either span), with an equal-power crossfade: the left span times cos(pi/2 (k + 0.5) / O), the right span times sin(pi/2 (k + 0.5) / O). No other fade there.
- One float32 buffer per sentence. Sample counts round half up (JavaScript's Math.round). `python -I hejoin.py` writes `hejoin-vectors.json`: 12 cases (24, 44.1 and 48 kHz, four tables) with the spans, positions, length, sums and samples; `python -I hejoin.py --js` runs them through the runtime's heJoin in core.js (via `tools/voice/he/hejoin.js`) and finds no difference.

### Variants (parts "old" = the prototype's clips; "seams -20/-30" = word -20, num -30, comma 100, guard 15/25, -45 dB)

The join kinds are the prototype's marks, except in the last two rows (see "Join kinds" below).

| variant | word / num / comma silence (ms) | pitch step, mean (st) | joins > 3 st | duration vs WHOLE | number / fragment length vs WHOLE | notes |
|---|---:|---:|---:|---:|---:|---|
| WHOLE | 4.5 / 3.5 / 140 | 1.42 | 3 of 30 | - | 1 / 1 | |
| prototype (old parts, word 30, num 0, comma 140) | 73.8 / 45.5 / 190 | 2.36 | 10 | +14.8 % | 1.24 / 1.09 | |
| (a) guards 10/15, word -10, num -20 | 18.8 / 10.5 / 135 | 2.34 | 11 | +11.3 % | 1.24 / 1.09 | 420 ms of sound over -60 dBFS cut away (prototype 260) |
| (a) guards 8/15, word -10, num -20 | 16.7 / 8.0 / 130 | 2.37 | 11 | +11.1 % | 1.24 / 1.09 | 440 ms cut away |
| (a) guards 5/10, word 0, num -10 | 18.8 / 10.5 / 125 | 2.32 | 9 | +11.2 % | 1.24 / 1.09 | 585 ms cut away |
| (a) guards 8/15 at -40 dB, word 0, num -10 | 23.1 / 13.5 / 130 | | | +11.2 % | | 650 ms cut away |
| (b) guards 15/25, word -20, num -30, comma 100 | 23.8 / 15.5 / 150 | 2.36 | 10 | +11.9 % | 1.24 / 1.09 | 260 ms cut away (as the prototype) |
| (c) synth speed 0.90, seams -20/-30 | 24.5 / 15.0 / 145 | 2.12 | 8 | +8.5 % | 1.17 / 1.05 | cuts: 33 of 41 first take, 2 fell back to the unit alone |
| (c) synth speed 0.95, seams -20/-30 | 25.2 / 16.5 / 150 | 2.02 | 8 | +8.1 % | 1.19 / 1.00 | 28 of 41 first take, 7 fallbacks (2 to the unit alone) |
| (c) synth speed 1.00, seams -20/-30 | 23.8 / 14.0 / 150 | 2.09 | 8 | +6.4 % | 1.13 / 1.03 | 29 of 41 first take, 7 fallbacks (2 to the unit alone, 3 fragments alone) |
| (c) atempo 1.10 on every part, seams -20/-30 | 20.7 / 11.5 / 135 | 2.30 | 11 | +6.8 % | 1.15 / 1.01 | |
| (c) atempo 1.15 on every part | 21.7 / 10.5 / 140 | 2.37 | 11 | +3.8 % | 1.10 / 0.97 | fragments now faster than WHOLE |
| (c) atempo 1.15 numbers, 1.08 fragments | 22.1 / 10.5 / 140 | 2.35 | 11 | +5.5 % | 1.10 / 1.03 | the ear alone missed one part (עשרת אחת → הסרט אחת) |
| (c) ffmpeg rubberband 1.10 / 1.15 | 25-36 / 27-39 | 2.4-2.6 | 9 | +7.5-10.6 % | | it smears sound into the silences and changes loudness (3.1 dB steps): dropped |
| (d) take choice, seams -20/-30 | 25.2 / 16.5 / 150 | 1.32 | 3 | +12.5 % | 1.24 / 1.11 | |
| (d) + atempo 1.15 / 1.08 | 21.9 / 11.5 / 140 | 1.24 | 2 | +6.1 % | 1.10 / 1.05 | 6 parts alone misheard as played: the choice was heard before the trim and the atempo |
| (d) take choice heard as played + atempo 1.15 / 1.08, seams -20/-30 | 22.9 / 10.0 / 135 | 1.21 | 3 | +6.6 % | 1.10 / 1.07 | 230 ms cut away |
| the same with word -25, num -35 | 18.1 / 5.5 / 135 | 1.21 | 3 | +6.3 % | 1.10 / 1.07 | 230 ms cut away |
| the same parts, seams -20/-30, join kinds by the runtime's heJoinKinds | 21.4 / 12.0 / 135 | 1.21 | 3 | +6.6 % | 1.10 / 1.07 | |
| **chosen**: word -25, num -35, join kinds by heJoinKinds | **16.7 / 7.0 / 135** | **1.21** | **3** | **+6.2 %** | **1.10 / 1.07** | 230 ms cut away; what the game will play |

Loudness steps between neighbouring parts stay at 1 dB or less in every variant except rubberband.

What the measures say:

- **Seams.** Small guards and overlaps give the same silences, but small guards cut away the soft ends of the parts that are not cut from a carrier (a sentence-final F take, a fragment said alone): 420-650 ms of sound over -60 dBFS over the 41 parts, against 260 ms with the 15/25 guards. A cut part has 60 ms of digital silence at each cut edge (after a 5 ms fade), so there the guards hold only silence and the fade, and an overlap of 20-35 ms takes out mostly that. So the guards stay at 15/25 ms and -45 dB, and the joins overlap: word -25, num -35. At a word join the 25 ms overlap is the left part's post guard, so it reaches only 10 ms into the next part's sound (lowered by 1.8 dB at most there). Inside a number the 35 ms overlap reaches 20 ms into the next part (4.1 dB at most) and 10 ms into the end of the last one (0.9 dB at most). No sound is removed. word -20 / num -30 (5 ms less overlap) also passes every check; it leaves 21 / 12 ms of silence instead of 17 / 7.
- **Speed.** A faster voice shortens the parts less than its number says (the parts at 1.00 are still 13 % longer than in WHOLE) and makes the carrier cuts fail more often: at 0.95 and 1.00 the voice runs the unit into «כפול», and 7 of 41 parts fell back to a weaker recipe (3 at 0.85). Time compression of the finished part keeps the cut, so it is the better tool: numbers 1.15, fragments 1.08 (fragments come from sentence templates and are only 9 % slower than WHOLE; numbers come from short carriers and are 24 % slower).
- **Take choice.** It is what fixes the melody: from 2.36 st to 1.21-1.32 st, below WHOLE's 1.42, and from 10 to 2-3 joins over 3 st. The joins still over 3 st are השעה → שבע (-3.4), עשרים → שקלים. (-4.2) and חצאים → שווה (-3.2); every take of «חצאים» starts high (as it does inside WHOLE, where the pitch already rises on «שלושה»).
- **Duration.** The chosen variant is 6.2 % longer than WHOLE over the 8 lines, and its stitched sentences alone 6.7 % longer (the prototype: 14.8 % and 20.2 %). Lines 1, 2, 4, 5 and 7 are within 3.5 % of WHOLE. Lines 3, 6 and 8 stay 15-20 % longer, mostly outside the stitched sentences: the game's own 250 / 350 ms gaps between sentences and the whole-sentence clips. The longest stitched units are «אחת» in line 6 (1.5 times its WHOLE length) and «שישה» in line 8 (1.33 times).

### Ears

- The turbo ear hears all 8 stitched lines, all 11 stitched sentences alone and all 41 parts alone (trimmed and compressed as they play) right in the chosen variant, and in the other three variants with these parts too.
- The large-v3 ear misses lines 3 and 5 in every variant, the prototype's render included. Line 5: it drops the six-digit number, and it drops it from the WHOLE take too. Line 3: it stops after «התשובה» at the game's 350 ms gap after ":", but it hears the stitched sentence «שש מאות ושש עשרה» alone right (and misses it in WHOLE). With the digits banned, large-v3 tends to end a segment where it wants to write a number; it is also not repeatable on these lines (probably its fallback to sampling at a higher temperature): the prototype's line 7 was heard right in one run and as «ב---רבע שקלים» in another. So the large-v3 test is: every stitched sentence alone heard right, unless WHOLE is missed at the same place. The chosen variant passes it: 10 of 11 sentences right, and the 11th (line 5) is missed in WHOLE too.
- Parts alone with large-v3: 40 of 41 right; it hears «אחת» (0.3 s, the n|f:1 part) as «פחת». Turbo hears it right, and both ears hear «אחת וחצי» right in line 6.
- The `same` extra (`חמש שמיניות.`, `שש שישיות.`, a new pair of parts each): both ears hear the same words with `same` 0, 15, 30 or 45 ms; turbo hears «שש קשישיות» at every value, so that is the part, not the join. `same` stays 30 ms (at a ש\|ש join inside a number it leaves about 35 ms of heard silence instead of 5).

### Chosen

- **he.js join:** `{num: -35, word: -25, comma: 100, same: 30, guard: [15, 25], fade: 4, db: -45}` (`hejoin.TUNED`). Heard: about 17 ms at a word join, 7 ms inside a number, 135 ms at a comma (WHOLE: 4.5, 3.5, 140). `hejoin.py` and the runtime's heJoin give the same samples.
- **Join kinds:** as the runtime's `heJoinKinds` in core.js gives them (a `,` = `comma`; two number units = `num`; a fragment or a sign word on either side = `word`). The prototype marked them by the number instead; 5 of the 32 joins differ. On 3 of them the runtime's rule is closer to WHOLE (the hour and the minutes «שבע וחמישים», «שלושה חצאים», «עשרת אחת ושש אחדות»: `num` there, as WHOLE runs them on), on 2 it is farther (around «נקודה» in 18.84: `word`, 10-15 ms where WHOLE has none). No change is needed.
- **Synth speed:** 0.85 for everything, carriers and templates included (unchanged).
- **Time compression:** ffmpeg `atempo=1.15` for number units, `atempo=1.08` for fragments, on the finished part (cut, normalised) before it is packed.
- **Take choice:** make takes 0-3 of the part's first recipe and cut each. Measure the F0 of the cut as the game decodes it (YIN, the median of the first and of the last 100 ms of voicing). Cost in semitones: |st(start, 184 Hz)| when the left edge is a cut, plus |st(end, 191 Hz)| when the right edge is a cut, plus max(0, st(end, 162 Hz)) for a sentence-final end (an F take, a fragment that ends the template). Hear the takes in order of cost, each as it will play (compressed, packed, decoded, trimmed by heJoin), and keep the first one turbo alone hears right. If none of the four is, go on with the prototype's chain (takes 4, then the fallback recipes). 184 / 191 / 162 Hz are the medians of this voice's WHOLE takes at the start and the end of a word inside a sentence and at a full stop; measure them again if the voice or the speed changes.
- **Carriers:** unchanged (T3 «כפול X כפול.», T3a «כפול X אחת.», T2, T1 for M; T3cF «כפול, X.», T3F, T1F for F; fragments cut from their template sentence, or said alone).
- **Cost:** 73 hearings for the 41 parts (the prototype: 70), 30 passed on the first hearing. Takes 0-3 are made and cut for every part, so about 3 more syntheses per part than the prototype. Fallbacks: 4 of 41 (f:7 and שווה to T3a, חצאים to T2, «אגורות ושילמת» alone).

### What the pipeline must do differently from plan.md §5.2

1. Use the prototype's carriers (T3 / T3a / T2 / T1 for M takes, T3cF / T3F / T1F for F takes, template sentences for fragments) and its cut rules (`lib.cut3`), not T2 as the default.
2. Keep speed 0.85 for parts. Then `atempo` 1.15 (numbers) / 1.08 (fragments) on the finished part WAV, before packing. Put the factor in the take id, so cached WAVs never mix.
3. Choose the take by edge F0 as above, and hear each part as it will play (compressed, packed, decoded, trimmed and faded by heJoin with he.js `join`), not the raw cut: 6 cuts that turbo heard right with 60 ms of silence around them were misheard as played (a sound of the carrier at the edge: «השעת», «משקלים», «תחת»).
4. Write `lines.json` rows with the recipe, take and atempo factor, so synth-he.py makes the same part again.
5. The stitched check (§5.3) renders with `hejoin.py` or `tools/voice/he/hejoin.js` (the same rule; `hejoin.py --js` checks it). Judge large-v3 per stitched sentence, and excuse a miss only where large-v3 also misses WHOLE; it is not a reliable ear for number words on whole lines.
6. Silence limits for that check with the tuned table: a word join should hear about 5-25 ms, a number join 0-15 ms (35-40 ms with `same`); flag anything over 60 ms that is not a comma or a sentence gap.
7. pack-he.py must write the tuned table as he.js `join`. Without it core.js plays with HE_JOIN0, the old table (or HE_JOIN0 takes the tuned values too).

### Listening files

- `mathvoice-b/tune/tuned.mp3` (3:03.7): each line WHOLE, 1 s, OLD STITCHED (the prototype), 1 s, NEW STITCHED (the chosen variant), then 2 s. Line starts: 1 at 0:00.0 (new at 0:15.7), 2 at 0:24.5 (0:35.4), 3 at 0:41.6 (0:49.6), 4 at 0:54.6 (1:07.4), 5 at 1:14.5 (1:29.2), 6 at 1:37.3 (1:51.5), 7 at 1:59.7 (2:16.5), 8 at 2:25.3 (2:51.2).
- `mathvoice-b/tune/tuned-only.mp3` (1:04.6): the NEW STITCHED lines alone, 2 s apart.
- 24 kHz mono MP3 at 64 kb/s. Line 2 still says «עשרת אחת» (the prototype's wording, so it can be compared with its WHOLE take); the game says «אחת עשרות» now.
