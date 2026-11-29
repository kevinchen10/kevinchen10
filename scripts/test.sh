#!/usr/bin/env bash
# Run the Python tests in four processes at once. Each process has its own database
# (gradeapp_test_s1 to _s4) and its own temp folder, so the tests do not meet.
# Group 4 is the demo seed test alone: it takes about 4 minutes.
# Group 3 is "everything not named in group 1, 2 or 4", so a new test file is always run.
# Extra arguments go to the plain pytest run: `scripts/test.sh -k name` runs one process.
set -uo pipefail
cd "$(dirname "$0")/../worker"
PYTEST=.venv/bin/pytest

if [ "$#" -gt 0 ]; then
  exec "$PYTEST" -q "$@"
fi

G1=(tests/api/test_key.py tests/api/test_batches.py tests/api/test_export.py)
G2=(tests/api/test_review.py tests/grading tests/test_retention.py tests/test_ingest.py tests/devtools/test_synth.py)
G4=(tests/devtools/test_demo.py)

IGN=()
for p in "${G1[@]}" "${G2[@]}" "${G4[@]}"; do IGN+=("--ignore=$p"); done

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

run() {  # name, then pytest arguments
  local name=$1; shift
  GRADEAPP_TEST_DB="gradeapp_test_$name" "$PYTEST" -q -p no:cacheprovider --basetemp="$tmp/$name" "$@" >"$tmp/$name.log" 2>&1
  echo $? >"$tmp/$name.rc"
}

run s1 "${G1[@]}" &
run s2 "${G2[@]}" &
run s3 "${IGN[@]}" &
run s4 "${G4[@]}" &
wait

status=0
for n in s1 s2 s3 s4; do
  echo "== group $n: $(tail -n 1 "$tmp/$n.log")"
  if [ "$(cat "$tmp/$n.rc")" != 0 ]; then
    status=1
    cat "$tmp/$n.log"
  fi
done
exit $status
