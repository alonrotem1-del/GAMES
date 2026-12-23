#!/bin/bash
# The whole recording of the maths voice, in the background (tools/voice/he/README.md, "Making the voice", steps 2-6), into a work folder:
#   the sentences (synth-he.py; the shipped ones come out the same), their check (check-he.py, retakes; the shipped takes are skipped),
#   the parts (synth-he.py --parts-only: number units and fragments, chosen by ear), the parts' report and the stitched check (check-he.py
#   --parts --stitch on 600 sampled maths lines), a pack into REC/pack with --verify (the shipped sentences must keep their bytes), and
#   collect-he.js --check on that pack (every sentence and part recorded, every maths line the walk met can play).
#   It never writes robi/voice: pack there by hand after listening (README step 6).
# Every step keeps what it made, so starting it again goes on where it stopped. The log's last line is "RUN DONE <status>".
#   setsid nohup bash tools/voice/he/run-math-voice.sh > $REC/run.log 2>&1 < /dev/null &
# Settings (environment): REC (work folder), MODELS (the three model folders), PY (python 3.12 of the voice venv), WORKERS (default 4).
set -u
G="$(cd "$(dirname "$0")/../../.." && pwd)"; T="$G/tools/voice/he"
SCR=/tmp/claude-0/s/597170894939/scratchpad
REC="${REC:-$SCR/he-rec}"; MODELS="${MODELS:-$SCR/he-voice/models}"; PY="${PY:-$SCR/he-voice/venv-he/bin/python}"; WORKERS="${WORKERS:-4}"
BLUE="$MODELS/notmax123__BlueV3-onnx"; ASR=(--asr "$MODELS/ivrit-ai__whisper-large-v3-turbo-ct2" --asr2 "$MODELS/ivrit-ai__whisper-large-v3-ct2")
mkdir -p "$REC"; cd "$G"
step(){ echo; echo "=== $(date '+%F %T') $1"; }
fail(){ echo "RUN DONE failed: $1 ($(date '+%F %T'))"; exit 1; }
quiet(){ grep --line-buffered -v -e '^Using ONNX Runtime' -e 'resource_tracker'; }
t0=$(date +%s)
step "1/5 sentences (synth-he.py)"
"$PY" -I "$T/synth-he.py" --models "$BLUE" --out "$REC" 2>&1 | quiet; [ "${PIPESTATUS[0]}" = 0 ] || fail "synth-he.py (sentences)"
step "2/5 sentences heard (check-he.py; the shipped takes are skipped)"
"$PY" -I "$T/check-he.py" --models "$BLUE" --rec "$REC" "${ASR[@]}" --shipped "$G/robi/voice/he.js" 2>&1 | quiet; [ "${PIPESTATUS[0]}" = 0 ] || fail "check-he.py (sentences)"
step "3/5 parts (synth-he.py --parts-only, $WORKERS workers)"
"$PY" -I "$T/synth-he.py" --models "$BLUE" --out "$REC" --parts-only "${ASR[@]}" --workers "$WORKERS" 2>&1 | quiet; [ "${PIPESTATUS[0]}" = 0 ] || fail "synth-he.py --parts-only"
step "4/5 parts report and stitched check (check-he.py --parts --stitch)"
if [ ! -s "$REC/stitch-lines.json" ]; then (cd "$G/tests" && node ../tools/voice/he/collect-he.js --lines "$REC/stitch-lines.json" --nlines 600) || fail "collect-he.js --lines"; fi
"$PY" -I "$T/check-he.py" --models "$BLUE" --rec "$REC" "${ASR[@]}" --no-sentences --parts --stitch "$REC/stitch-lines.json" 2>&1 | quiet; [ "${PIPESTATUS[0]}" = 0 ] || fail "check-he.py --parts --stitch"
step "5/5 pack into $REC/pack (--verify against the shipped voice)"
"$PY" -I "$T/pack-he.py" --rec "$REC" --out "$REC/pack" --verify "$G/robi/voice/he.js" 2>&1 | quiet; [ "${PIPESTATUS[0]}" = 0 ] || fail "pack-he.py (a shipped sentence's bytes would change, or something is not recorded)"
step "check: every sentence and part the game says is in the packed he.js, and every maths line it met can play (collect-he.js --check)"
(cd "$G/tests" && node ../tools/voice/he/collect-he.js --check "$REC/pack/he.js") > "$REC/collect-check.log" 2>&1; ck=$?
grep -v '^  ' "$REC/collect-check.log"; [ $ck = 0 ] || fail "collect-he.js --check $REC/pack/he.js (see $REC/collect-check.log)"
echo; echo "took $(( ($(date +%s) - t0) / 60 )) min"
echo "RUN DONE ok ($(date '+%F %T'))"
