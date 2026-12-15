"""Packs the recorded Hebrew sentences for the game: robi/voice/he.js and one MP3 file per area.

    python -I tools/voice/he/pack-he.py --rec REC --out robi/voice [--kbps auto|32|40]

REC is the synth-he.py folder (wav/ + lines.json). Each sentence becomes its own small MP3 (24 kHz mono, constant bit rate, no tags and
no Xing frame), and the sentences of one area are joined into one file: ht-<hash>.mp3 (the tour, tips and gift), hc-<hash>.mp3 (every
other fixed line) and hm1..hm6-<hash>.mp3 (the maths of each grade). The hash is sha1 of the file's bytes, so a saved copy is never stale.
he.js tells the game where each sentence sits: window.VOICE_HE = {v, files:{t, c, m1..m6}, lines:{"<sentence>": ["<area>", offset, length]}}.
Two sentences that read the same (a skill name with and without its final dot) point at the same bytes. --kbps auto (the default) uses
40 kb/s like the English voice, or 32 kb/s when 40 would make the Hebrew files larger than 7 MB in all. Old h*-*.mp3 files are removed.
The output depends only on the recordings, so packing twice gives the same files.
"""
import argparse, hashlib, json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
AREAS = ['t', 'c', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6']
OLD = re.compile(r'^h(t|c|m[1-6])-[0-9a-f]{8}\.mp3$')


def mp3(wav, kbps):
    return subprocess.run(['ffmpeg', '-v', 'error', '-bitexact', '-i', wav, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k',
                           '-id3v2_version', '0', '-write_id3v1', '0', '-write_xing', '0', '-f', 'mp3', '-'],
                          capture_output=True, check=True).stdout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--rec', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--phrases', default=os.path.join(HERE, 'phrases-he.json'))
    ap.add_argument('--kbps', default='auto')
    ap.add_argument('--budget', type=float, default=7.0, help='MB: over it at 40 kb/s, auto uses 32')
    a = ap.parse_args()
    phrases = json.load(open(a.phrases, encoding='utf-8'))
    lines = json.load(open(os.path.join(a.rec, 'lines.json'), encoding='utf-8'))
    missing = [k for k in phrases if k not in lines]
    assert not missing, f'{len(missing)} sentences are not recorded yet (run synth-he.py): ' + ', '.join(missing[:5])
    dur = {lines[k]['f']: lines[k]['dur'] for k in phrases}
    if a.kbps == 'auto':
        secs = sum(dur.values())
        kbps = 40 if secs * 40000 / 8 / 1e6 <= a.budget else 32
    else:
        kbps = int(a.kbps)
    voice = json.load(open(os.path.join(a.rec, 'voice.json'), encoding='utf-8')) if os.path.exists(os.path.join(a.rec, 'voice.json')) else {}
    vid = voice.get('id') or 'blue-maya'
    packs, index, enc = {x: bytearray() for x in AREAS}, {}, {}
    for area in AREAS:
        keys = sorted(k for k, v in phrases.items() if v['area'] == area)
        at = {}                              # take -> (offset, length) in this pack
        for k in keys:
            f = lines[k]['f']
            if f not in at:
                b = enc.get(f) or mp3(os.path.join(a.rec, 'wav', f + '.wav'), kbps)
                enc[f] = b
                at[f] = (len(packs[area]), len(b))
                packs[area] += b
            index[k] = [area, *at[f]]
    os.makedirs(a.out, exist_ok=True)
    for old in os.listdir(a.out):
        if OLD.match(old):
            os.remove(os.path.join(a.out, old))
    files = {}
    for area in AREAS:
        b = bytes(packs[area])
        if not b:
            continue
        files[area] = f'h{area}-{hashlib.sha1(b).hexdigest()[:8]}.mp3'
        with open(os.path.join(a.out, files[area]), 'wb') as f:
            f.write(b)
    order = {x: i for i, x in enumerate(AREAS)}
    index = dict(sorted(index.items(), key=lambda kv: (order[kv[1][0]], kv[0])))
    with open(os.path.join(a.out, 'he.js'), 'w', encoding='utf-8') as f:
        f.write('/* Recorded Hebrew voice: where each sentence sits in the area files (t tour and tips, c the other fixed lines, m1-m6 maths by grade).\n'
                '   Keys are the sentences as heParts() in core.js cuts a line. Made by tools/voice/he (BlueV3 voice model, MIT). Do not edit by hand. */\n')
        f.write('window.VOICE_HE = ' + json.dumps({'v': vid, 'files': files, 'lines': index}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    total = sum(len(b) for b in packs.values())
    print(f'{len(index)} sentences ({len(enc)} takes), {kbps} kb/s, {total / 1e6:.2f} MB: ' +
          ', '.join(f'{x} {len([1 for v in index.values() if v[0] == x])} / {len(packs[x]) / 1e6:.2f} MB' for x in AREAS))


if __name__ == '__main__':
    main()
