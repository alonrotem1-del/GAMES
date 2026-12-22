"""The 8 sample lines of design.md §9, corrected per the review (critique.json), and the recipes for their clips."""
import json

NUMS = {e['id']: e for e in json.load(open('/tmp/claude-0/s/597170894939/scratchpad/mathvoice/hebrew-numbers.json'))['inventory']}

# IPA of a number unit: the table's hand-fixed ipa, else its G2P ipa. One correction: p.ב.m:12 has no fix in the table but D2 (the
# Academy's bi- before a shva, as the table itself does for p.ב:12 biʃtˈem and p.ב.m:3 biʃloʃˈa) makes it biʃnˈem.
IPA_FIX = {'p.ב.m:12': 'biʃnˈem ʔasˈaʁ'}
# place-value phrases (design §2.4; not in the table as pv:, built from the table's words)
EXTRA = {
    'pv:מאות:6': ('שש מאות', 'ʃˈeʃ meʔˈot'),
    'pv:עשרות:1': ('עשרת אחת', 'ʔasˈeʁet ʔaχˈat'),          # = the table's pv1:עשרות (D1 default)
    'pv.u:אחדות:6': ('ושש אחדות', 'veʃˈeʃ ʔaχadˈot'),        # אחדות from fixes-he.json _words
}


def unit(uid):
    if uid in EXTRA:
        return EXTRA[uid]
    e = NUMS[uid]
    return e['text'], IPA_FIX.get(uid) or e.get('ipa') or e['ipa_g2p']


# the word IPA used in every take that has these words (units' words, the carriers' numbers, שווה = equals)
def word_ipa(*uids):
    d = {}
    for u in uids:
        t, ipa = unit(u)
        tw, iw = t.split(), ipa.split()
        assert len(tw) == len(iw), (u, t, ipa)
        d.update(zip(tw, iw))
    return d


# שווה = equals (ʃavˈe, not ʃavˈa); השלמים = the wholes (the G2P says haʃlamˈim alone); המעגל (the G2P adds a vowel: hamaʔaɡˈal)
SHAVE = {'שווה': 'ʃavˈe', 'השלמים': 'haʃlemˈim', 'המעגל': 'hamaʔɡˈal'}

# Lines. A sentence is {'whole': key, 'area', 'src': 'pack'|'new'} or {'units': [...], 'joins': [...]} where a unit is
# ('n', id, 'M'|'F') or ('x', fragment text, role) and joins[i] is between units i and i+1: '+' (0 ms), '~' (30 ms), ',' (140 ms).
LINES = [
    {'n': 1, 'where': 'g1.word L2, question (math.js:284; elliptic count tagged N(b,"תפוחים"))',
     'screen': 'לדני היו 13 תפוחים. הוא נתן לחברים 5. כמה תפוחים נשארו לו?',
     'said': 'לדני היו שלושה עשר תפוחים. הוא נתן לחברים חמישה. כמה תפוחים נשארו לו?',
     'sents': [
         {'text': 'לדני היו שלושה עשר תפוחים.', 'units': [('x', 'לדני היו'), ('n', 'm:13', 'M'), ('x', 'תפוחים.')], 'joins': ['~', '~']},
         {'text': 'הוא נתן לחברים חמישה.', 'units': [('x', 'הוא נתן לחברים'), ('n', 'm:5', 'F')], 'joins': ['~']},
         {'text': 'כמה תפוחים נשארו לו?', 'whole': True, 'area': 'm1', 'src': 'new'}]},
    {'n': 2, 'where': 'g2.place L1, question (math.js:334), D1 default "עשרת אחת"',
     'screen': '6 מאות, 1 עשרות ו-6 אחדות. איזה מספר זה?',
     'said': 'שש מאות, עשרת אחת ושש אחדות. איזה מספר זה?',
     'sents': [
         {'text': 'שש מאות, עשרת אחת ושש אחדות.', 'units': [('n', 'pv:מאות:6', 'M'), ('n', 'pv:עשרות:1', 'M'), ('n', 'pv.u:אחדות:6', 'F')], 'joins': [',', '~']},
         {'text': 'איזה מספר זה?', 'whole': True, 'area': 'm1', 'src': 'new'}]},
    {'n': 3, 'where': 'g2.place L1, the answer of line 2 after the 2nd miss (math.js:1275)',
     'screen': 'התשובה: 616',
     'said': 'התשובה: שש מאות ושש עשרה',
     'sents': [
         {'text': 'התשובה:', 'whole': True, 'area': 'm1', 'src': 'pack'},
         {'text': 'שש מאות ושש עשרה', 'units': [('n', 'h:6', 'M'), ('n', 'f.u:16', 'F')], 'joins': ['+']}]},
    {'n': 4, 'where': 'g3.dur L1, question (math.js:646)',
     'screen': 'השעה 7:55. כמה דקות נשארו עד 8:00?',
     'said': 'השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה?',
     'sents': [
         {'text': 'השעה שבע וחמישים וחמש דקות.', 'units': [('x', 'השעה'), ('n', 'f:7', 'M'), ('n', 'f.u:50', 'M'), ('n', 'f.u:5', 'M'), ('x', 'דקות.')],
          'joins': ['~', '~', '+', '~']},
         {'text': 'כמה דקות נשארו עד שמונה?', 'units': [('x', 'כמה דקות נשארו עד'), ('n', 'f:8', 'F')], 'joins': ['~']}]},
    {'n': 5, 'where': 'g4.big L1, question (math.js:658)',
     'screen': 'מהי ספרת הרבבות במספר 316,629?',
     'said': 'מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע?',
     'sents': [
         {'text': 'מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע?',
          'units': [('x', 'מהי ספרת הרבבות במספר'), ('n', 'h:3', 'M'), ('n', 'm.u:16', 'M'), ('n', 'k:1', 'M'), ('n', 'h:6', 'M'), ('n', 'f:29', 'F')],
          'joins': ['~', '+', '+', '+', '+']}]},
    {'n': 6, 'where': 'g5.fracNL L3, hint (math.js:772): the screen shows "=", so שווה is the w: clip',
     'screen': 'רמז: 3/2 = 1 1/2. מוצאים קודם את השלמים.',
     'said': 'רמז: שלושה חצאים שווה אחת וחצי. מוצאים קודם את השלמים.',
     'sents': [
         {'text': 'רמז:', 'whole': True, 'area': 'c', 'src': 'pack'},
         {'text': 'שלושה חצאים שווה אחת וחצי.', 'units': [('n', 'm:3', 'M'), ('n', 'frn:2', 'M'), ('n', 'w:שווה', 'M'), ('n', 'f:1', 'M'), ('n', 'fr.u:2', 'F')],
          'joins': ['~', '~', '~', '+']},
         {'text': 'מוצאים קודם את השלמים.', 'whole': True, 'area': 'm5', 'src': 'new'}]},
    {'n': 7, 'where': 'g5.decAS L3, question (math.js:824)',
     'screen': 'קנית משהו ב-12.30 ₪ ושילמת 20 ₪. כמה עודף תקבל?',
     'said': 'קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל?',
     'sents': [
         {'text': 'קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים.',
          'units': [('x', 'קנית משהו'), ('n', 'p.ב.m:12', 'M'), ('x', 'שקלים'), ('n', 'f.u:30', 'M'), ('x', 'אגורות ושילמת'), ('n', 'f:20', 'M'), ('x', 'שקלים.')],
          'joins': ['~'] * 6},
         {'text': 'כמה עודף תקבל?', 'whole': True, 'area': 'm5', 'src': 'new'}]},
    {'n': 8, 'where': 'g6.circle L3, worked example (math.js:948, 1222): d = 2r, so 6 ס״מ and 18.84',
     'screen': 'קוטר המעגל 6 ס״מ. מה ההיקף? (π ≈ 3.14) התשובה: 18.84 ס״מ',
     'said': 'קוטר המעגל שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה: שמונה עשרה נקודה שמונה ארבע סנטימטרים.',
     'sents': [
         {'text': 'קוטר המעגל שישה סנטימטרים.', 'units': [('x', 'קוטר המעגל'), ('n', 'm:6', 'M'), ('x', 'סנטימטרים.')], 'joins': ['~', '~']},
         {'text': 'מה ההיקף?', 'whole': True, 'area': 'm6', 'src': 'new'},
         {'text': 'פאי שווה בערך לשלוש נקודה אחת ארבע.', 'whole': True, 'area': 'm6', 'src': 'new',
          'words': dict(word_ipa('p.ל:3', 'w:נקודה', 'f:1', 'f:4'), **SHAVE)},
         {'text': 'התשובה:', 'whole': True, 'area': 'm1', 'src': 'pack'},
         {'text': 'שמונה עשרה נקודה שמונה ארבע סנטימטרים.', 'units': [('n', 'f:18', 'M'), ('n', 'w:נקודה', 'M'), ('n', 'f:8', 'M'), ('n', 'f:4', 'M'), ('x', 'סנטימטרים.')],
          'joins': ['+', '+', '+', '~']}]},
]

# Fragments: each is cut from its template sentence said once with a typical number (review fix for §5.2): (carrier text, first word, last word
# index exclusive). The carrier numbers start with ת or ב where they follow a fragment, so a stop closure marks the cut.
FRAGS = {
    'לדני היו': ('לדני היו תשעה תפוחים.', 0, 2),
    'תפוחים.': ('לדני היו תשעה תפוחים.', 3, 4),
    'הוא נתן לחברים': ('הוא נתן לחברים תשעה.', 0, 3),
    'השעה': ('השעה תשע ועשרים דקות.', 0, 1),
    'דקות.': ('השעה תשע ועשרים דקות.', 3, 4),
    'כמה דקות נשארו עד': ('כמה דקות נשארו עד תשע?', 0, 4),
    'מהי ספרת הרבבות במספר': ('מהי ספרת הרבבות במספר תשעים אלף?', 0, 4),
    'קנית משהו': ('קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.', 0, 2),
    'שקלים': ('קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.', 4, 5),
    'אגורות ושילמת': ('קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.', 6, 8),
    'שקלים.': ('קנית משהו בשבעה עשר שקלים ותשעים אגורות ושילמת עשרים שקלים.', 9, 10),
    'קוטר המעגל': ('קוטר המעגל תשעה סנטימטרים.', 0, 2),
    'סנטימטרים.': ('קוטר המעגל תשעה סנטימטרים.', 3, 4),
}
CARRIER_WORDS = dict(SHAVE, **word_ipa('m:9', 'f:9', 'f.u:20', 'f:90', 'k:1', 'p.ב.m:17', 'f.u:90', 'f:20'))


def line_words(L):
    """the per-word IPA for the whole-line take: every number unit's words, the carrier sentence words, שווה = equals"""
    d = dict(SHAVE)
    for s in L['sents']:
        d.update(s.get('words', {}))
        for u in s.get('units', []):
            if u[0] == 'n':
                d.update(word_ipa(u[1]))
    return d
