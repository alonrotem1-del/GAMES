"""Packs the recorded Hebrew voice for the game: robi/voice/he.js and one MP3 file per area.

    python -I tools/voice/he/pack-he.py --rec REC --out robi/voice [--kbps auto|32|40] [--verify robi/voice/he.js]

REC is the synth-he.py folder (wav/ + lines.json, and parts.json + parts/ for the maths parts). Each sentence becomes its own small MP3
(24 kHz mono, constant bit rate, no tags and no Xing frame), and the sentences of one area are joined into one file: ht-<hash>.mp3 (the
tour, tips and gift), hc-<hash>.mp3 (every other fixed line) and hm1..hm6-<hash>.mp3 (the maths of each grade). The parts of the stitched
maths voice (parts.json: number units and fragments, each already its own 32 kb/s MP3) go after the sentences of their area: a fragment in
hm1..hm6 (the grade that first says it), a number unit in hd1 (first said in grades 1-2) or hd2 (grades 3-6, or not said yet: every unit
the speller can make). The hash is sha1 of the file's bytes, so a saved copy is never stale. he.js tells the game where each piece sits:
window.VOICE_HE = {v, files:{t, c, m1..m6, d1, d2}, lines:{"<sentence>": ["<area>", offset, length]}, parts:{"<clip id>": [...]},
join:{...}} (join: the gaps of a stitched sentence, docs/math-voice/plan.md §4.3; the tuned values of docs/math-voice/prototype.md).
Two sentences that read the same (a skill name with and without its final dot) point at the same bytes. --kbps auto (the default) uses
40 kb/s like the English voice, or 32 kb/s when 40 would make the Hebrew sentences larger than 7 MB in all (with --verify: the shipped
voice's bit rate). Old h*-*.mp3 files are
removed. The output depends only on the recordings, so packing twice gives the same files.
--verify <he.js>: every sentence of that (shipped) voice that is packed again must have the very same MP3 bytes, and each of its area
files that should not change is said to be the same or not; any sentence whose bytes differ stops the pack (exit 1, nothing written).
"""
import argparse, hashlib, json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
AREAS = ['t', 'c', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'd1', 'd2']
OLD = re.compile(r'^h(t|c|m[1-6]|d[12])-[0-9a-f]{8}\.mp3$')
JOIN = {'num': -35, 'word': -25, 'comma': 100, 'same': 30, 'guard': [15, 25], 'fade': 4, 'db': -45}      # parts_he.JOIN


def mp3(wav, kbps):
    return subprocess.run(['ffmpeg', '-v', 'error', '-bitexact', '-i', wav, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k',
                           '-id3v2_version', '0', '-write_id3v1', '0', '-write_xing', '0', '-f', 'mp3', '-'],
                          capture_output=True, check=True).stdout


def shipped(hejs):
    H = json.loads(re.search(r'window\.VOICE_HE = (\{.*\});', open(hejs, encoding='utf-8').read(), re.S).group(1))
    d = os.path.dirname(hejs)
    return H, {x: open(os.path.join(d, f), 'rb').read() for x, f in H['files'].items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--rec', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--phrases', default=os.path.join(HERE, 'phrases-he.json'))
    ap.add_argument('--kbps', default='auto')
    ap.add_argument('--budget', type=float, default=7.0, help='MB: over it at 40 kb/s, auto uses 32')
    ap.add_argument('--verify', help='the shipped he.js: its sentences must keep their bytes')
    ap.add_argument('--no-parts', action='store_true', help='sentences only (no parts table: the voice before the maths parts)')
    ap.add_argument('--partial', action='store_true', help='pack what is recorded and leave the rest out (a dry run; never for robi/voice)')
    a = ap.parse_args()
    phrases = json.load(open(a.phrases, encoding='utf-8'))
    lines = json.load(open(os.path.join(a.rec, 'lines.json'), encoding='utf-8'))
    if a.partial:
        pj = os.path.join(a.rec, 'parts.json')
        pr = json.load(open(pj, encoding='utf-8')) if os.path.exists(pj) else {}
        phrases = {k: v for k, v in phrases.items() if (k in lines if v.get('kind', 'sentence') == 'sentence' else k in pr and pr[k].get('status') != 'error')}
    sents = {k: v for k, v in phrases.items() if v.get('kind', 'sentence') == 'sentence'}
    missing = [k for k in sents if k not in lines]
    assert not missing, f'{len(missing)} sentences are not recorded yet (run synth-he.py): ' + ', '.join(missing[:5])
    pk = {k: v for k, v in phrases.items() if v.get('kind') in ('num', 'frag')}
    parts = {}
    if pk and not a.no_parts:
        pj = os.path.join(a.rec, 'parts.json')
        parts = json.load(open(pj, encoding='utf-8')) if os.path.exists(pj) else {}
        bad = [k for k in pk if k not in parts or parts[k].get('status') == 'error']
        assert not bad, f'{len(bad)} parts are not recorded (run synth-he.py --parts): ' + ', '.join(bad[:5])
    dur = {lines[k]['f']: lines[k]['dur'] for k in sents}
    if a.kbps == 'auto' and a.verify:          # the shipped sentences keep their bytes only at the shipped bit rate
        H, B = shipped(a.verify)
        x, off, ln = next(iter(H['lines'].values()))
        kbps = int(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=bit_rate', '-of', 'csv=p=0', '-f', 'mp3', '-'], input=B[x][off:off + ln],
                                  capture_output=True, check=True).stdout.decode().split()[0]) // 1000
    elif a.kbps == 'auto':
        secs = sum(dur.values())
        kbps = 40 if secs * 40000 / 8 / 1e6 <= a.budget else 32
    else:
        kbps = int(a.kbps)
    voice = json.load(open(os.path.join(a.rec, 'voice.json'), encoding='utf-8')) if os.path.exists(os.path.join(a.rec, 'voice.json')) else {}
    vid = voice.get('id') or 'blue-maya'
    packs, index, pindex, enc = {x: bytearray() for x in AREAS}, {}, {}, {}
    for area in AREAS:
        keys = sorted(k for k, v in sents.items() if v['area'] == area)
        at = {}                              # take -> (offset, length) in this pack
        for k in keys:
            f = lines[k]['f']
            if f not in at:
                b = enc.get(f) or mp3(os.path.join(a.rec, 'wav', f + '.wav'), kbps)
                enc[f] = b
                at[f] = (len(packs[area]), len(b))
                packs[area] += b
            index[k] = [area, *at[f]]
        for k in sorted(k for k in pk if pk[k]['area'] == area and k in parts):
            b = open(os.path.join(a.rec, parts[k]['mp3']), 'rb').read()      # a part's own MP3, made at 32 kb/s by parts_he.py
            pindex[k] = [area, len(packs[area]), len(b)]
            packs[area] += b
    files = {}
    for area in AREAS:
        b = bytes(packs[area])
        if b:
            files[area] = f'h{area}-{hashlib.sha1(b).hexdigest()[:8]}.mp3'
    if a.verify:
        H, B = shipped(a.verify)
        same, diff = 0, []
        for k, (x, off, ln) in H['lines'].items():
            if k not in index:
                continue
            y, o2, l2 = index[k]
            if B[x][off:off + ln] == bytes(packs[y][o2:o2 + l2]):
                same += 1
            else:
                diff.append(k)
        gone = [k for k in H['lines'] if k not in index]
        print(f'verify: {same}/{same + len(diff)} shipped sentences keep their bytes' + (f'; {len(gone)} shipped sentences the game no longer says: ' + ', '.join(gone) if gone else ''))
        for x, f in H['files'].items():
            print(f'  {f} -> {files.get(x)}: ' + ('the same file' if files.get(x) == f else 'changed'))
        if diff:
            print('sentences whose bytes would change (nothing written):\n  ' + '\n  '.join(diff[:50]))
            raise SystemExit(1)
    os.makedirs(a.out, exist_ok=True)
    for old in os.listdir(a.out):
        if OLD.match(old):
            os.remove(os.path.join(a.out, old))
    for area, f in files.items():
        with open(os.path.join(a.out, f), 'wb') as fh:
            fh.write(bytes(packs[area]))
    order = {x: i for i, x in enumerate(AREAS)}
    index = dict(sorted(index.items(), key=lambda kv: (order[kv[1][0]], kv[0])))
    pindex = dict(sorted(pindex.items(), key=lambda kv: (order[kv[1][0]], kv[0])))
    body = {'v': vid, 'files': files, 'lines': index}
    if pindex:
        body.update(parts=pindex, join=JOIN)
    with open(os.path.join(a.out, 'he.js'), 'w', encoding='utf-8') as f:
        f.write('/* Recorded Hebrew voice: where each sentence sits in the area files (t tour and tips, c the other fixed lines, m1-m6 maths by grade)'
                + (', and each part of a stitched maths sentence (d1, d2 the number units).\n' if pindex else '.\n') +
                '   Keys are the sentences as heParts() in core.js cuts a line. Made by tools/voice/he (BlueV3 voice model, MIT). Do not edit by hand. */\n')
        f.write('window.VOICE_HE = ' + json.dumps(body, ensure_ascii=False, separators=(',', ':')) + ';\n')
    total = sum(len(b) for b in packs.values())
    print(f'{len(index)} sentences ({len(enc)} takes), {len(pindex)} parts, {kbps} kb/s, {total / 1e6:.2f} MB: ' +
          ', '.join(f'{x} {len([1 for v in index.values() if v[0] == x]) + len([1 for v in pindex.values() if v[0] == x])} / {len(packs[x]) / 1e6:.2f} MB'
                    for x in AREAS if packs[x]))


if __name__ == '__main__':
    main()
