"""The listening files of the seam tuning: for each of the 8 lines WHOLE, then OLD STITCHED (the prototype), then NEW STITCHED (the tuned
variant), 1 s between versions and 2 s between lines (tuned.mp3); and the NEW STITCHED lines alone, 2 s apart (tuned-only.mp3).

    python -I tune_out.py NEW_VARIANT [OLD_VARIANT=legacy]

24 kHz mono MP3 at 64 kb/s in TUNE/. Prints where each line starts."""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
import lib, spec, tune

new = sys.argv[1]; old = sys.argv[2] if len(sys.argv) > 2 else 'legacy'
R = tune.R


def line(var, n):
    a, r = sf.read(f'{tune.TUNE}/variants/{var}/line{n}.wav', dtype='float32')
    assert r == R
    return a


def mp3(a, path):
    p = f'{tune.TUNE}/tmp/out.wav'
    lib.write(p, a, R)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k', path], check=True)


def z(s):
    return np.zeros(int(s * R), np.float32)


both, only, marks, t, t2 = [], [], [], 0.0, 0.0
for i, L in enumerate(spec.LINES):
    n = L['n']
    w, o, x = tune.whole_line(L), line(old, n), line(new, n)
    m = {'line': n, 'whole': round(t, 1), 'old': round(t + (len(w) / R + 1), 1), 'new': round(t + (len(w) + len(o)) / R + 2, 1), 'only': round(t2, 1)}
    marks.append(m)
    both += [w, z(1), o, z(1), x] + ([z(2)] if i < len(spec.LINES) - 1 else [])
    only += [x] + ([z(2)] if i < len(spec.LINES) - 1 else [])
    t += (len(w) + len(o) + len(x)) / R + 2 + (2 if i < len(spec.LINES) - 1 else 0)
    t2 += len(x) / R + (2 if i < len(spec.LINES) - 1 else 0)
mp3(np.concatenate(both), f'{tune.TUNE}/tuned.mp3')
mp3(np.concatenate(only), f'{tune.TUNE}/tuned-only.mp3')
json.dump(marks, open(f'{tune.TUNE}/tuned-marks.json', 'w'), indent=1)


def mmss(s):
    return f'{int(s // 60)}:{s % 60:04.1f}'


for m in marks:
    print(f"line {m['line']}: whole {mmss(m['whole'])}, old {mmss(m['old'])}, new {mmss(m['new'])} | tuned-only {mmss(m['only'])}")
print('tuned.mp3', mmss(t), '| tuned-only.mp3', mmss(t2))
