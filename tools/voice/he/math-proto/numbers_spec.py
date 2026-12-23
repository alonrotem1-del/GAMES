"""Reference implementation of the spoken-number spec for Robi's maths lines, and the clip inventory it needs.

    python -I numbers_spec.py --models BLUE_DIR --out hebrew-numbers.json      (G2P IPA of every clip; no audio)
    python -I numbers_spec.py --out hebrew-numbers.json                         (no G2P: inventory and examples only)

Every function returns a list of clips: (clip id, text). The spoken text is the clips' texts joined with spaces. The composer may only
use clips that are in the inventory (INV): build_inventory() makes it, check_coverage() proves every integer 0..1,100,000 and every
prefixed/counted form the game uses can be said from it.
"""
import argparse, json, os, re, sys

# ---------------------------------------------------------------- the words
F = {0: 'אפס', 1: 'אחת', 2: 'שתיים', 3: 'שלוש', 4: 'ארבע', 5: 'חמש', 6: 'שש', 7: 'שבע', 8: 'שמונה', 9: 'תשע', 10: 'עשר',
     11: 'אחת עשרה', 12: 'שתים עשרה', 13: 'שלוש עשרה', 14: 'ארבע עשרה', 15: 'חמש עשרה', 16: 'שש עשרה', 17: 'שבע עשרה',
     18: 'שמונה עשרה', 19: 'תשע עשרה'}
M = {1: 'אחד', 2: 'שניים', 3: 'שלושה', 4: 'ארבעה', 5: 'חמישה', 6: 'שישה', 7: 'שבעה', 8: 'שמונה', 9: 'תשעה', 10: 'עשרה',
     11: 'אחד עשר', 12: 'שנים עשר', 13: 'שלושה עשר', 14: 'ארבעה עשר', 15: 'חמישה עשר', 16: 'שישה עשר', 17: 'שבעה עשר',
     18: 'שמונה עשר', 19: 'תשעה עשר'}
TENS = {2: 'עשרים', 3: 'שלושים', 4: 'ארבעים', 5: 'חמישים', 6: 'שישים', 7: 'שבעים', 8: 'שמונים', 9: 'תשעים'}
H = {1: 'מאה', 2: 'מאתיים', 3: 'שלוש מאות', 4: 'ארבע מאות', 5: 'חמש מאות', 6: 'שש מאות', 7: 'שבע מאות', 8: 'שמונה מאות', 9: 'תשע מאות'}
K = {1: 'אלף', 2: 'אלפיים', 3: 'שלושת אלפים', 4: 'ארבעת אלפים', 5: 'חמשת אלפים', 6: 'ששת אלפים', 7: 'שבעת אלפים',
     8: 'שמונת אלפים', 9: 'תשעת אלפים', 10: 'עשרת אלפים'}
FRAC1 = {2: 'חצי', 3: 'שליש', 4: 'רבע', 5: 'חמישית', 6: 'שישית', 7: 'שביעית', 8: 'שמינית', 9: 'תשיעית', 10: 'עשירית'}
FRACN = {2: 'חצאים', 3: 'שלישים', 4: 'רבעים', 5: 'חמישיות', 6: 'שישיות', 7: 'שביעיות', 8: 'שמיניות', 9: 'תשיעיות', 10: 'עשיריות'}
FRACG = {2: 'm', 3: 'm', 4: 'm', 5: 'f', 6: 'f', 7: 'f', 8: 'f', 9: 'f', 10: 'f'}
PREFIXES = ['ב', 'ל', 'מ']

# Where the G2P (RenikudPlus in BlueV3) is known or likely to read a clip wrongly, the clip is made from this IPA (stress mark before the
# stressed vowel, as in fixes-he.json). Found by the probe of 2026-12-22 (logs/probe.log, logs/g2p-isolated.log) or by the rules below.
IPA = {
    'f:8': 'ʃmonˈe', 'm:8': 'ʃmonˈa', 'f:18': 'ʃmonˈe ʔesʁˈe', 'm:18': 'ʃmonˈa ʔasˈaʁ',
    'k:9': 'tiʃʔˈat ʔalafˈim', 'k:4': 'ʔaʁbˈaʔat ʔalafˈim',
    'p.מ:10': 'meʔˈeseʁ',                      # the G2P reads מעשר as "maʔasˈeʁ" (a tithe)
    'w:שווה': 'ʃavˈe',                          # read "ʃavˈa" after "נקודה חמש" in the probe (p11)
    'w:חלקי': 'χelkˈej',
    # found when every clip was read alone by the G2P (logs/inv-review.txt): homographs and lost context
    'c:שני': 'ʃnˈej',                          # read "ʃanˈi" (my year)
    'pi:8': 'pˈi ʃmonˈa',                      # masculine after פי
    'p.מ:k1': 'meʔˈelef',                      # read "meʔalˈef" (a trainer)
    'p.מ:k7': 'miʃivʔˈat ʔalafˈim', 'k.u:9': 'vetiʃʔˈat ʔalafˈim', 'p.ב:k9': 'betiʃʔˈat ʔalafˈim',
    'p.ל:k9': 'letiʃʔˈat ʔalafˈim', 'p.מ:k9': 'mitiʃʔˈat ʔalafˈim',
    'fr.u:2': 'vaχˈetsi',                      # וָחֵצִי, as the voice said it inside "שבע וחצי" (probe p13)
}
# Owner decision D2 (ו and the prefixes before a shva or ב/מ/פ): 'norm' = the Academy's rule (וּשְׁתַּיִם, בִּשְׁתַּיִם), 'colloquial' = ve/be/le
# everywhere. The clip texts are the same; only the IPA given to the voice differs. Listed so the choice is one switch.
NORM_IPA = {
    'f.u:2': ('uʃtˈajim', 'veʃtˈajim'), 'f.u:8': ('uʃmonˈe', 'veʃmonˈe'), 'f.u:12': ('uʃtˈem ʔesʁˈe', 'veʃtˈem ʔesʁˈe'),
    'f.u:18': ('uʃmonˈe ʔesʁˈe', 'veʃmonˈe ʔesʁˈe'), 'f.u:30': ('uʃloʃˈim', 'veʃloʃˈim'), 'f.u:80': ('uʃmonˈim', 'veʃmonˈim'),
    'm.u:2': ('uʃnˈajim', 'veʃnˈajim'), 'm.u:3': ('uʃloʃˈa', 'veʃloʃˈa'), 'm.u:8': ('uʃmonˈa', 'veʃmonˈa'),
    'm.u:12': ('uʃnˈem ʔasˈaʁ', 'veʃnˈem ʔasˈaʁ'), 'm.u:13': ('uʃloʃˈa ʔasˈaʁ', 'veʃloʃˈa ʔasˈaʁ'), 'm.u:18': ('uʃmonˈa ʔasˈaʁ', 'veʃmonˈa ʔasˈaʁ'),
    'h.u:1': ('umˈeʔa', 'vemˈeʔa'), 'h.u:2': ('umatˈajim', 'vematˈajim'), 'h.u:3': ('uʃlˈoʃ meʔˈot', 'veʃlˈoʃ meʔˈot'),
    'h.u:8': ('uʃmonˈe meʔˈot', 'veʃmonˈe meʔˈot'), 'k.u:3': ('uʃlˈoʃet ʔalafˈim', 'veʃlˈoʃet ʔalafˈim'),
    'k.u:8': ('uʃmonˈat ʔalafˈim', 'veʃmonˈat ʔalafˈim'), 'mil.u': ('umiljˈon', 'vemiljˈon'),
    'c.u:שני': ('uʃnˈej', 'veʃnˈej'), 'c.u:שתי': ('uʃtˈej', 'veʃtˈej'),
    'p.ב:2': ('biʃtˈajim', 'beʃtˈajim'), 'p.ל:2': ('liʃtˈajim', 'leʃtˈajim'), 'p.ב:8': ('biʃmonˈe', 'beʃmonˈe'),
    'p.ל:8': ('liʃmonˈe', 'leʃmonˈe'), 'p.ב:12': ('biʃtˈem ʔesʁˈe', 'beʃtˈem ʔesʁˈe'), 'p.ל:12': ('liʃtˈem ʔesʁˈe', 'leʃtˈem ʔesʁˈe'),
    'p.ב:30': ('biʃloʃˈim', 'beʃloʃˈim'), 'p.ל:30': ('liʃloʃˈim', 'leʃloʃˈim'), 'p.ב:80': ('biʃmonˈim', 'beʃmonˈim'),
    'p.ל:80': ('liʃmonˈim', 'leʃmonˈim'), 'p.ב.m:3': ('biʃloʃˈa', 'beʃloʃˈa'), 'p.ל.m:3': ('liʃloʃˈa', 'leʃloʃˈa'),
    'p.ב.m:8': ('biʃmonˈa', 'beʃmonˈa'), 'p.ל.m:8': ('liʃmonˈa', 'leʃmonˈa'), 'p.ב.m:2': ('biʃnˈej', 'beʃnˈej'), 'p.ל.m:2': ('liʃnˈej', 'leʃnˈej'),
    'p.ב.f:2': ('biʃtˈej', 'beʃtˈej'), 'p.ל.f:2': ('liʃtˈej', 'leʃtˈej'),
    'p.מ:2': ('miʃtˈajim', 'meʃtˈajim'), 'p.מ:3': ('miʃalˈoʃ', 'meʃalˈoʃ'), 'p.מ:6': ('miʃˈeʃ', 'meʃˈeʃ'), 'p.מ:7': ('miʃˈeva', 'meʃˈeva'),
    'p.מ:8': ('miʃmonˈe', 'meʃmonˈe'), 'p.מ:9': ('mitˈeʃa', 'metˈeʃa'), 'p.מ:h1': ('mimˈeʔa', 'memˈeʔa'),
    # feminine 8 before מאות and feminine 18 (shmone, the Ministry deck's "18 המתעתע"): the G2P said shmona after a prefix
    'p.ב:h8': ('biʃmonˈe meʔˈot', 'beʃmonˈe meʔˈot'), 'p.ל:h8': ('liʃmonˈe meʔˈot', 'leʃmonˈe meʔˈot'), 'p.מ:h8': ('miʃmonˈe meʔˈot', 'meʃmonˈe meʔˈot'),
    'p.ב:18': ('biʃmonˈe ʔesʁˈe', 'beʃmonˈe ʔesʁˈe'), 'p.ל:18': ('liʃmonˈe ʔesʁˈe', 'leʃmonˈe ʔesʁˈe'), 'p.מ:18': ('miʃmonˈe ʔesʁˈe', 'meʃmonˈe ʔesʁˈe'),
}


def ipa_for(cid, style='norm'):
    if cid in NORM_IPA:
        return NORM_IPA[cid][0 if style == 'norm' else 1]
    return IPA.get(cid)


# ---------------------------------------------------------------- composition
def two_digit(n, g, lead):
    """1..99 -> clips. g 'f' (abstract or a feminine noun) or 'm'. lead: '' | 'ו' | a prefix letter: what the first word carries."""
    if n < 20:
        if lead == '':
            return [(f'{g}:{n}', (F if g == 'f' else M)[n])]
        if lead == 'ו':
            return [(f'{g}.u:{n}', 'ו' + (F if g == 'f' else M)[n])]
        if lead == 'ה':
            return [(f'p.ה:{n}', 'ה' + F[n])]
        return [(f'p.{lead}:{n}' if g == 'f' else f'p.{lead}.m:{n}', lead + (F if g == 'f' else M)[n])]
    t, u = divmod(n, 10)
    tens = TENS[t]
    if u == 0:
        if lead == '':
            return [(f'f:{n}', tens)]
        return [(f'f.u:{n}', 'ו' + tens)] if lead == 'ו' else [(f'p.{lead}:{n}', lead + tens)]
    if lead == '' and g == 'f':
        return [(f'f:{n}', f'{tens} ו{F[u]}')]                   # 21..99 feminine: one whole clip (the commonest numbers)
    first = (f'f:{t * 10}', tens) if lead == '' else (f'f.u:{t * 10}', 'ו' + tens) if lead == 'ו' else (f'p.{lead}:{t * 10}', lead + tens)
    return [first, (f'{g}.u:{u}', 'ו' + (F if g == 'f' else M)[u])]


def group(n, g):
    """1..999 -> its elements, each a (kind, value, gender) with no ו yet. 21..99 is one element (it has its own inner ו)."""
    els = []
    h, r = divmod(n, 100)
    if h:
        els.append(('h', h, g))
    if r:
        els.append(('r', r, g))
    return els


def render(els, lead):
    """elements -> clips. The ו goes before the last element (Academy: 'לפני האיבר האחרון'); lead is the prefix of the first element."""
    out = []
    for i, (kind, v, g) in enumerate(els):
        last, first = i == len(els) - 1, i == 0
        ld = lead if first else ''
        compound = kind == 'r' and v > 20 and v % 10
        if last and not first and not compound:
            ld = 'ו'
        if kind == 'r':
            out += two_digit(v, g, ld)
        elif kind == 'h':
            out.append((f'h:{v}', H[v]) if ld == '' else (f'h.u:{v}', 'ו' + H[v]) if ld == 'ו' else (f'p.{ld}:h{v}', ld + H[v]))
        elif kind == 'k':
            out.append((f'k:{v}', K[v]) if ld == '' else (f'k.u:{v}', 'ו' + K[v]) if ld == 'ו' else (f'p.{ld}:k{v}', ld + K[v]))
        elif kind == 'kx':                        # 11..999 thousand: the count is masculine (אלף is masculine), then the word אלף
            out += render(group(v, 'm'), ld) + [('k:1', 'אלף')]
        elif kind == 'mil':
            out.append(('mil', 'מיליון') if ld == '' else ('mil.u', 'ומיליון') if ld == 'ו' else (f'p.{ld}:mil', ld + 'מיליון'))
    return out


def number(n, g='f', lead=''):
    """an integer 0..1,999,999 said as a number: g 'f' abstract (or a feminine noun after it), 'm' a masculine noun after it.
    lead: '' | 'ו' | 'ב' 'ל' 'מ' (the first word carries it) | 'ה' (0..9 only)."""
    if n == 0:
        return [('f:0', 'אפס')] if lead == '' else [(f'p.{lead}:0', lead + 'אפס')]
    mil, rest = divmod(n, 10 ** 6)
    T, R = divmod(rest, 1000)
    els = []
    if mil:
        assert mil == 1, 'the game stays under 2,000,000'
        els.append(('mil', 1, 'm'))
    if T:
        els.append(('k', T, 'm') if T <= 10 else ('kx', T, 'm'))
    els += group(R, g) if R else []
    return render(els, lead)


def counted(n, g, pl, sg=None, dual=None, sg_from_11=False, lead=''):
    """n things: 1 -> noun first then אחד/אחת; 2 -> a dual word or שני/שתי; 3+ -> the number then the noun (plural; singular from 11 up
    for the few nouns said so: אחוז, גרם). The noun itself is ordinary recorded text (a 'w:' clip here)."""
    if n == 1:
        return [(f'w:{sg}', (lead if lead else '') + sg), (f'{g}:1', M[1] if g == 'm' else F[1])]
    if n == 2:
        if dual:
            return [(f'w:{dual}', (lead or '') + dual)]
        w = 'שני' if g == 'm' else 'שתי'
        c = (f'c:{w}', w) if lead == '' else (f'c.u:{w}', 'ו' + w) if lead == 'ו' else (f'p.{lead}.{g}:2', lead + w)
        return [c, (f'w:{pl}', pl)]
    noun = sg if (sg_from_11 and n >= 11) else pl
    return number(n, g, lead) + [(f'w:{noun}', noun)]


def frac(a, b, lead=''):
    """a/b. Denominators 2..10 by name (חצי, שליש... שלושה רבעים, חמש שמיניות); above 10 'a חלקי b' (both feminine)."""
    if b <= 10:
        if a == 1:
            return [(f'fr:{b}', FRAC1[b]) if lead == '' else (f'fr.u:{b}', 'ו' + FRAC1[b])]
        if (a, b) in ((2, 3), (3, 4)):
            w = 'שני שלישים' if b == 3 else 'שלושה רבעים'
            return [(f'fr:{a}/{b}', w) if lead == '' else (f'fr.u:{a}/{b}', 'ו' + w)]
        g = FRACG[b]
        if a == 2:
            w = 'שני' if g == 'm' else 'שתי'
            return [(f'c:{w}', w) if lead == '' else (f'c.u:{w}', 'ו' + w), (f'frn:{b}', FRACN[b])]
        return number(a, g, lead) + [(f'frn:{b}', FRACN[b])]
    if b in (100, 1000):                       # 25/100 -> עשרים וחמש מאיות (the place-value name; 1/100 -> מאית אחת)
        u = 'מאיות' if b == 100 else 'אלפיות'
        return place(a, u) if lead == '' else two_digit(a, 'f', 'ו') + [(f'w:{u}', u)] if a < 100 else number(a, 'f', lead) + [(f'w:{u}', u)]
    return number(a, 'f', lead) + [('w:חלקי', 'חלקי')] + number(b, 'f')


def mixed(w, a, b):
    return number(w, 'f') + frac(a, b, 'ו')


def decimal(s):
    """'3.36' -> שלוש נקודה שלוש שש (D3 default: the digits after the point one by one)."""
    i, d = s.split('.')
    return number(int(i.replace(',', '')), 'f') + [('w:נקודה', 'נקודה')] + [(f'f:{int(c)}', F[int(c)]) for c in d]


def clock(h, m):
    """a time as Robi says it to a child: 4:00 ארבע, 4:15 ארבע ורבע, 4:30 ארבע וחצי, 4:45 רבע לחמש (12-hour faces only),
    4:05 ארבע וחמש דקות, 4:01 ארבע ודקה אחת, 16:45 שש עשרה וארבעים וחמש דקות"""
    out = number(h, 'f')
    if m == 0:
        return out
    if m == 15:
        return out + [('fr.u:4', 'ורבע')]
    if m == 30:
        return out + [('fr.u:2', 'וחצי')]
    if m == 45 and h <= 12:
        return [('fr:4', 'רבע')] + number(h % 12 + 1, 'f', 'ל')
    if m == 1:
        return out + [('w:ודקה', 'ודקה'), ('f:1', 'אחת')]
    return out + two_digit(m, 'f', 'ו') + [('w:דקות', 'דקות')]


def place(n, unit):
    """a place-value count, written with its digit and always plural ('1 עשרות', the owner's rule). Said: 1 -> עשרת אחת / מאה אחת /
    עשירית אחת / מאית אחת (D1); 2 -> שתי עשרות; 3+ -> שלוש עשרות. שלמים is masculine: שלם אחד, שני שלמים, שלושה שלמים."""
    one = {'עשרות': 'עשרת אחת', 'מאות': 'מאה אחת', 'עשיריות': 'עשירית אחת', 'מאיות': 'מאית אחת', 'אלפיות': 'אלפית אחת',
           'שלמים': 'שלם אחד', 'אחדות': 'אחדה אחת'}
    g = 'm' if unit == 'שלמים' else 'f'
    if n == 1:
        return [(f'pv1:{unit}', one[unit])]
    if n == 2:
        w = 'שני' if g == 'm' else 'שתי'
        return [(f'c:{w}', w), (f'w:{unit}', unit)]
    return number(n, g) + [(f'w:{unit}', unit)]


def times_word(n):
    """'פי n': the number after פי is masculine (Academy; Ministry deck): פי שניים, פי שלושה ... פי עשרה, פי מאה, פי אלף"""
    if n in (2, 3, 4, 5, 6, 7, 8, 9, 10, 100, 1000):
        return [(f'pi:{n}', 'פי ' + (M[n] if n <= 10 else 'מאה' if n == 100 else 'אלף'))]
    return [('w:פי', 'פי')] + number(n, 'm')


def money(s, lead=''):
    """'12.30' ₪ -> שנים עשר שקלים ושלושים אגורות; '10.08' -> עשרה שקלים ושמונה אגורות; '0.50' -> חמישים אגורות; '20.00' -> עשרים שקלים"""
    i, _, d = s.replace(',', '').partition('.')
    sh, ag = int(i), int((d + '00')[:2]) if d else 0
    out = shekels(sh, lead) if sh else []
    if ag:
        if not sh:
            return counted(ag, 'f', 'אגורות', sg='אגורה', lead=lead)
        out += ([('w:ואגורה', 'ואגורה'), ('f:1', 'אחת')] if ag == 1 else [('c.u:שתי', 'ושתי'), ('w:אגורות', 'אגורות')] if ag == 2
                else two_digit(ag, 'f', 'ו') + [('w:אגורות', 'אגורות')])
    return out


def percent(n):
    return counted(n, 'm', 'אחוזים', sg='אחוז', sg_from_11=True)


def shekels(n, lead=''):
    return counted(n, 'm', 'שקלים', sg='שקל', lead=lead)


def date(d, month_with_b):
    """dates are masculine cardinals (Academy; Ministry deck: 'תשעה באב', 'שמונה עשר ביולי'), never ordinals, never with ה"""
    return number(d, 'm') + [(f'w:{month_with_b}', month_with_b)]


def ratio(a, b):
    return number(a, 'f') + number(b, 'f', 'ל')


def say(clips):
    return ' '.join(t for _, t in clips)


# ---------------------------------------------------------------- the inventory
def build_inventory():
    inv = {}

    def add(cid, text, sets, variants='MF', note=''):
        inv[cid] = {'id': cid, 'text': text, 'set': sets, 'variants': variants, 'note': note}

    for n in range(100):
        add(f'f:{n}', say(number(n, 'f')), 'F0-99 abstract/feminine, whole')
    for n in list(range(1, 20)) + list(range(20, 100, 10)):
        add(f'f.u:{n}', say(two_digit(n, 'f', 'ו')), 'F-u: ו + a one-word feminine number')
    for n in range(1, 20):
        add(f'm:{n}', M[n], 'M1-19 masculine', note='אחד comes after its noun (שקל אחד)' if n == 1 else '')
        add(f'm.u:{n}', 'ו' + M[n], 'M-u: ו + masculine 1-19')
    for w in ('שני', 'שתי'):
        add(f'c:{w}', w, 'construct 2 (before a noun)', 'M')
        add(f'c.u:{w}', 'ו' + w, 'construct 2 with ו', 'M')
    for h in range(1, 10):
        add(f'h:{h}', H[h], 'hundreds')
        add(f'h.u:{h}', 'ו' + H[h], 'hundreds with ו')
    for k in range(1, 11):
        add(f'k:{k}', K[k], 'thousands 1000-10000 (and אלף after a count)')
        add(f'k.u:{k}', 'ו' + K[k], 'thousands with ו')
    add('mil', 'מיליון', 'million'); add('mil.u', 'ומיליון', 'million with ו')
    firsts = [(str(n), F[n]) for n in range(20)] + [(str(n), TENS[n // 10]) for n in range(20, 100, 10)] + \
             [(f'h{h}', H[h]) for h in range(1, 10)] + [(f'k{k}', K[k]) for k in range(1, 11)] + [('mil', 'מיליון')]
    for p in PREFIXES:
        for key, w in firsts:
            add(f'p.{p}:{key}', p + w, f'prefix {p}- + first word of a number')
        if p in 'בל':
            for n in range(3, 20):
                add(f'p.{p}.m:{n}', p + M[n], f'prefix {p}- + masculine count (ב-8 ₪, ל-10 ילדים)', 'M')
            add(f'p.{p}.m:2', p + 'שני', f'prefix {p}- + שני', 'M'); add(f'p.{p}.f:2', p + 'שתי', f'prefix {p}- + שתי', 'M')
        else:
            for n in range(11, 20):
                add(f'p.{p}.m:{n}', p + M[n], 'prefix מ- + masculine teen (מ-15,000: מחמישה עשר אלף)', 'M')
    for n in range(10):
        add(f'p.ה:{n}', 'ה' + F[n], 'ה + digit (ה-0 נהיה 9, ה-4 שהעברנו)', 'M')
    for b in range(2, 11):
        add(f'fr:{b}', FRAC1[b], 'fraction names'); add(f'fr.u:{b}', 'ו' + FRAC1[b], 'fraction names with ו (וחצי, ורבע: also times)')
        add(f'frn:{b}', FRACN[b], 'fraction plural nouns')
    for a, b, w in ((2, 3, 'שני שלישים'), (3, 4, 'שלושה רבעים')):
        add(f'fr:{a}/{b}', w, 'common fractions, whole'); add(f'fr.u:{a}/{b}', 'ו' + w, 'common fractions with ו')
    for n in (2, 3, 4, 5, 6, 7, 8, 9, 10, 100, 1000):
        add(f'pi:{n}', say(times_word(n)), 'פי + masculine number')
    for u, w in (('עשרות', 'עשרת אחת'), ('מאות', 'מאה אחת'), ('עשיריות', 'עשירית אחת'), ('מאיות', 'מאית אחת'), ('אלפיות', 'אלפית אחת'),
                 ('שלמים', 'שלם אחד')):
        add(f'pv1:{u}', w, 'place-value count of 1 (the screen shows "1 עשרות")')
    words = ['ועוד', 'פחות', 'כפול', 'חלקי', 'שווה', 'כמה', 'נקודה', 'גדול', 'קטן', 'בערך', 'פי', 'דקות', 'ודקה', 'אחוזים', 'אחוז', 'שקלים',
             'שקל', 'אגורות', 'אגורה', 'ואגורה', 'מעלות', 'מעלה', 'עשרות', 'מאות', 'אחדות', 'עשיריות', 'מאיות', 'אלפיות', 'שלמים']
    for w in words:
        add(f'w:{w}', w, 'sign and number words (also part of the text fragments)', 'MF' if w in ('כמה', 'דקות', 'אחוזים', 'אחוז', 'שקלים', 'אגורות', 'מעלות', 'עשרות', 'מאות', 'אחדות', 'עשיריות', 'מאיות', 'שלמים') else 'M')
    return inv


def check_coverage(inv):
    missing = {}

    def need(clips, what):
        for cid, _ in clips:
            if cid not in inv and not cid.startswith('w:'):
                missing.setdefault(cid, what)
    for n in range(0, 1_100_001):
        need(number(n, 'f'), n)
        if n <= 999 or n % 1000 == 0:
            need(number(n, 'm'), f'm {n}')
    for n in list(range(0, 1000)) + list(range(1000, 1_100_001, 1000)) + [553632, 999610, 10000, 316629]:
        for p in PREFIXES:
            need(number(n, 'f', p), f'{p}-{n}')
    for n in range(10):
        need(number(n, 'f', 'ה'), f'ה-{n}')
    for n in range(1, 100):
        need(number(n, 'f', 'ו'), f'ו-{n}'); need(number(n, 'm', 'ו'), f'ו-{n} m')
        for p in 'בל':
            need(counted(n, 'm', 'שקלים', sg='שקל', lead=p), f'{p}-{n} masculine count')
    for h in range(1, 24):
        for m in range(60):
            need(clock(h, m), f'{h}:{m:02d}')
    for b in range(2, 13):
        for a in range(1, 3 * b):
            need(frac(a, b), f'{a}/{b}'); need(mixed(2, a, b), f'2 {a}/{b}')
    return missing


EXAMPLES = [
    ('3 + 4 = ?', lambda: number(3) + [('w:ועוד', 'ועוד')] + number(4) + [('w:שווה', 'שווה'), ('w:כמה', 'כמה')]),
    ('22 + 8 = 30', lambda: number(22) + [('w:ועוד', 'ועוד')] + number(8) + [('w:שווה', 'שווה')] + number(30)),
    ('123', lambda: number(123)), ('105', lambda: number(105)), ('110', lambda: number(110)), ('1,100', lambda: number(1100)),
    ('2,500', lambda: number(2500)), ('3,700', lambda: number(3700)), ('1,025', lambda: number(1025)), ('15,735 (abstract)', lambda: number(15735)),
    ('120,000', lambda: number(120000)), ('316,629', lambda: number(316629)), ('300,500', lambda: number(300500)),
    ('990,000', lambda: number(990000)), ('1,010,000', lambda: number(1010000)), ('1,020,000', lambda: number(1020000)),
    ('ל-10', lambda: number(10, 'f', 'ל')), ('מ-1', lambda: number(1, 'f', 'מ')), ('ב-2', lambda: number(2, 'f', 'ב')),
    ('ה-5', lambda: number(5, 'f', 'ה')), ('ו-2 (abstract)', lambda: number(2, 'f', 'ו')), ('ו-8', lambda: number(8, 'f', 'ו')),
    ('מ-553,632', lambda: number(553632, 'f', 'מ')), ('ב-1,000', lambda: number(1000, 'f', 'ב')), ('ל-25', lambda: number(25, 'f', 'ל')),
    ('1 עשרות', lambda: place(1, 'עשרות')), ('2 עשרות ו-3 אחדות', lambda: place(2, 'עשרות') + two_digit(3, 'f', 'ו') + [('w:אחדות', 'אחדות')]),
    ('6 מאות, 1 עשרות ו-8 אחדות', lambda: place(6, 'מאות') + place(1, 'עשרות') + two_digit(8, 'f', 'ו') + [('w:אחדות', 'אחדות')]),
    ('3.16 = 3 שלמים, 1 עשיריות, 6 מאיות', lambda: decimal('3.16') + [('w:שווה', 'שווה')] + place(3, 'שלמים') + place(1, 'עשיריות') + place(6, 'מאיות')),
    ('2.5', lambda: decimal('2.5')), ('0.021', lambda: decimal('0.021')), ('47.5', lambda: decimal('47.5')),
    ('1/2', lambda: frac(1, 2)), ('3/4', lambda: frac(3, 4)), ('5/8', lambda: frac(5, 8)), ('2/6', lambda: frac(2, 6)), ('7/4', lambda: frac(7, 4)),
    ('5/12', lambda: frac(5, 12)), ('2 3/4', lambda: mixed(2, 3, 4)), ('1 1/3', lambda: mixed(1, 1, 3)), ('3 2/5', lambda: mixed(3, 2, 5)),
    ('4:00', lambda: clock(4, 0)), ('4:05', lambda: clock(4, 5)), ('7:30', lambda: clock(7, 30)), ('9:15', lambda: clock(9, 15)),
    ('10:45', lambda: clock(10, 45)), ('12:45', lambda: clock(12, 45)), ('2:55', lambda: clock(2, 55)), ('14:35', lambda: clock(14, 35)), ('18:00', lambda: clock(18, 0)),
    ('8 ₪', lambda: shekels(8)), ('1 ₪', lambda: shekels(1)), ('2 ₪', lambda: shekels(2)), ('ב-8 ₪', lambda: shekels(8, 'ב')), ('20 ₪', lambda: shekels(20)),
    ('12.30 ₪', lambda: money('12.30')), ('10.08 ₪', lambda: money('10.08')), ('19.99 ₪', lambda: money('19.99')), ('ב-12.30 ₪', lambda: money('12.30', 'ב')),
    ('25/100', lambda: frac(25, 100)), ('1/100', lambda: frac(1, 100)), ('20.00 (not money)', lambda: decimal('20.00')),
    ('10%', lambda: percent(10)), ('25%', lambda: percent(25)), ('50%', lambda: percent(50)), ('1%', lambda: percent(1)),
    ('פי 2', lambda: times_word(2)), ('פי 10', lambda: times_word(10)), ('פי 1,000', lambda: times_word(1000)),
    ('5 ס״מ', lambda: counted(5, 'm', 'סנטימטרים', sg='סנטימטר')), ('1 ס״מ', lambda: counted(1, 'm', 'סנטימטרים', sg='סנטימטר')),
    ('4,750 ס״מ', lambda: counted(4750, 'm', 'סנטימטרים', sg='סנטימטר')), ('1,000 גרם', lambda: counted(1000, 'm', 'גרמים', sg='גרם', sg_from_11=True)),
    ('2 דקות', lambda: counted(2, 'f', 'דקות', sg='דקה')), ('1 דקות→דקה אחת', lambda: counted(1, 'f', 'דקות', sg='דקה')), ('5 דקות', lambda: counted(5, 'f', 'דקות', sg='דקה')),
    ('2 שעות', lambda: counted(2, 'f', 'שעות', sg='שעה', dual='שעתיים')), ('3 ימים', lambda: counted(3, 'm', 'ימים', sg='יום', dual='יומיים')),
    ('22 ימים', lambda: counted(22, 'm', 'ימים', sg='יום')), ('2 פעמים', lambda: counted(2, 'f', 'פעמים', sg='פעם', dual='פעמיים')),
    ('ל-2 ילדים', lambda: counted(2, 'm', 'ילדים', sg='ילד', lead='ל')), ('ל-10 ילדים', lambda: counted(10, 'm', 'ילדים', sg='ילד', lead='ל')),
    ('25,000 דירות (Ministry deck)', lambda: number(25000, 'f') + [('w:דירות', 'דירות')]),
    ('27 ביוני', lambda: date(27, 'ביוני')), ('1 בינואר', lambda: date(1, 'בינואר')),
    ('90°', lambda: counted(90, 'f', 'מעלות', sg='מעלה')), ('1:3 (ratio)', lambda: ratio(1, 3)),
    ('5 > 1', lambda: number(5) + [('w:גדול', 'גדול')] + number(1, 'f', 'מ')), ('9 < 10', lambda: number(9) + [('w:קטן', 'קטן')] + number(10, 'f', 'מ')),
    ('113 ≈ 110', lambda: number(113) + [('w:שווה', 'שווה'), ('w:בערך', 'בערך')] + number(110, 'f', 'ל')),
    ('"לעומר היו 19 כדורים. הוא נתן לחברים 13." (13 counts כדורים: masculine)', lambda: number(13, 'm')),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models'); ap.add_argument('--out', required=True); ap.add_argument('--style', default='norm'); ap.add_argument('--rules')
    a = ap.parse_args()
    inv = build_inventory()
    miss = check_coverage(inv)
    print('inventory entries', len(inv), 'missing clips', len(miss), list(miss.items())[:20], flush=True)
    g2p = None
    if a.models:
        import importlib.util
        spec = importlib.util.spec_from_file_location('synth_he', '/home/user/GAMES/tools/voice/he/synth-he.py')
        SY = importlib.util.module_from_spec(spec); spec.loader.exec_module(SY)
        v = SY.Voice(a.models)
        _, table = SY.fixes_of('/home/user/GAMES/tools/voice/he/fixes-he.json')
        g2p = lambda t: SY.set_words(t, v.ipa(t), table)[0]
    vowels = re.compile(r'[aeiouəɛɪɔʊæɑʌ]+')
    clips, secs = 0, 0.0
    for cid, row in inv.items():
        want = ipa_for(cid, a.style)
        if g2p:
            got = re.sub(r'^<he>|\.?</he>$', '', g2p(row['text']))
            row['ipa_g2p'] = got
            if want and want != got:
                row['ipa'] = want
        elif want:
            row['ipa'] = want
        syl = len(vowels.findall(row.get('ipa') or row.get('ipa_g2p') or row['text']))
        row['syl'] = syl
        row['est_s'] = round(0.45 + 0.2 * syl, 2)           # fitted to the probe's single-word takes (0.79-1.45 s, pads included)
        clips += len(row['variants']); secs += len(row['variants']) * row['est_s']
    ex = [{'written': w, 'said': say(f()), 'clips': [c for c, _ in f()]} for w, f in EXAMPLES]
    sets = {}
    for row in inv.values():
        s = sets.setdefault(row['set'], {'entries': 0, 'clips': 0, 'seconds': 0.0})
        s['entries'] += 1; s['clips'] += len(row['variants']); s['seconds'] = round(s['seconds'] + len(row['variants']) * row['est_s'], 1)
    rules = json.load(open(a.rules, encoding='utf-8')) if a.rules else {}
    out = dict(rules, **{'entries': len(inv), 'clips': clips, 'est_minutes': round(secs / 60, 1), 'by_set': sets, 'missing': miss,
           'inventory': list(inv.values()), 'examples': ex})
    with open(a.out, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f'entries {len(inv)}, clips {clips}, est {secs / 60:.1f} min')
    for k, s in sets.items():
        print(f"  {s['entries']:4d} entries {s['clips']:4d} clips {s['seconds'] / 60:5.1f} min  {k}")
    for e in ex:
        print(f"{e['written']:<45} {e['said']}")


if __name__ == '__main__':
    main()
