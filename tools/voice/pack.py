"""Packs the recorded sentences for the game.

    python pack.py --normal DIR --slow DIR --out ../../robi/voice --name af_heart

DIR is a synth.py output (WAVs + lines.json). Each sentence becomes its own small MP3, and the MP3s of one
speed are joined into one file (n-<hash>.mp3 normal, s-<hash>.mp3 slow), so the game fetches one file and decodes only the
sentence it needs. index.js tells the game where each sentence sits: {sentence: [n offset, n length, s offset, s length]}.
"""
import argparse, glob, hashlib, json, os, subprocess


def mp3(wav):
    return subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame',
                           '-b:a', '40k', '-id3v2_version', '0', '-write_id3v1', '0', '-f', 'mp3', '-'],
                          capture_output=True, check=True).stdout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--normal', required=True); ap.add_argument('--slow', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--name', required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    ln = json.load(open(os.path.join(a.normal, 'lines.json')))
    ls = json.load(open(os.path.join(a.slow, 'lines.json')))
    assert set(ln) == set(ls), 'the two speeds have different sentences'
    index, packs = {}, {'n': bytearray(), 's': bytearray()}
    for text in sorted(ln):
        row = []
        for sp, d, lines in (('n', a.normal, ln), ('s', a.slow, ls)):
            b = mp3(os.path.join(d, lines[text]['f'] + '.wav'))
            row += [len(packs[sp]), len(b)]
            packs[sp] += b
        index[text] = row
    for old in glob.glob(os.path.join(a.out, '[ns]-*.mp3')): os.remove(old)
    files = {}
    for sp, b in packs.items():      # the name carries the content, so a saved copy is never stale
        files[sp] = f'{sp}-{hashlib.sha1(b).hexdigest()[:8]}.mp3'
        open(os.path.join(a.out, files[sp]), 'wb').write(b)
    with open(os.path.join(a.out, 'index.js'), 'w') as f:
        f.write('/* Recorded English voice: where each sentence sits in the normal (n) and slow (s) files.\n'
                '   Made by tools/voice (Kokoro voice model, Apache-2.0). Do not edit by hand. */\n')
        f.write('window.VOICE_INDEX = ' + json.dumps({'v': a.name, 'files': files, 'lines': index}, ensure_ascii=False,
                                                     separators=(',', ':')) + ';\n')
    print(len(index), 'sentences;', ', '.join(f'{sp}.mp3 {len(b) / 1e6:.2f} MB' for sp, b in packs.items()))


if __name__ == '__main__':
    main()
