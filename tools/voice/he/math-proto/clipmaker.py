"""The clip recipe chain of step_clips.py as a function (for the 50-clip timing batch)."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, spec
TAKES = 4


def try_recipe(ref, carrier_text, words, left, right, ear_text, uipa, n_takes, stats):
    rate = lib.sr()
    ipa = lib.ipa_of(carrier_text, words)
    for tk in range(n_takes + 1):
        t = time.time(); a, tid, meta = lib.synth(ipa, tk); stats['synth_s'] += time.time() - t; stats['synths'] += 1
        if left or right:
            t = time.time()
            t0, t1, c = lib.locate(ref, a, rate)
            x, s, e, how = lib.cut3(a, rate, t0, t1, uipa, left=left, right=right)
            stats['cut_s'] += time.time() - t
        else:
            x = a
        t = time.time(); h = lib.listen(ear_text, x, rate); stats['ear_s'] += time.time() - t; stats['hears'] += 1 + ('asr2' in h)
        if (left or right) and 'asr2' in h:
            h['rank'] = 2
        if h['rank'] < 2:
            return x, h, tk
    return None, None, None


def make_number_clip(uid, mf, text, uipa):
    """returns (audio, recipe, take, asr, stats) for one number clip, made as the prototype makes it"""
    stats = {'synth_s': 0.0, 'cut_s': 0.0, 'ear_s': 0.0, 'synths': 0, 'hears': 0}
    words = dict(zip(text.split(), uipa.split())); words['אחת'] = 'ʔaχˈat'
    t = time.time(); ref, _, _ = lib.synth(lib.ipa_of(text + (',' if mf == 'M' else '.'), words), 0); stats['synth_s'] += time.time() - t; stats['synths'] += 1
    if mf == 'M':
        chain = [('T3', 'כפול ' + text + ' כפול.', True, True)] + ([('T3a', 'כפול ' + text + ' אחת.', True, True)] if lib.last_sound(uipa) in lib.VOWELS_IPA else []) + \
                [('T2', text + ' כפול.', False, True), ('T1', text + ',', False, False)]
    else:
        chain = [('T3cF', 'כפול, ' + text + '.', True, False), ('T3F', 'כפול ' + text + '.', True, False), ('T1F', text + '.', False, False)]
    for ci, (name, car, L, R) in enumerate(chain):
        x, h, tk = try_recipe(ref, car, words, L, R, text, uipa, TAKES if ci == 0 else 2, stats)
        if x is not None:
            return x, name, tk, h['asr'], stats
    return ref, 'none heard right', 0, '', stats
