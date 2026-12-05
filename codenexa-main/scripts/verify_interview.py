"""Runs every interview example in real Python. Run from an empty folder:
   node /path/scripts/dump-interview.mjs | python3 /path/scripts/verify_interview.py"""
import json, sys, subprocess
qs = json.load(sys.stdin); bad = n = 0
for q in qs:
    if not q['code']: continue
    n += 1; r = subprocess.run(['python3', '-c', q['code']], capture_output=True, text=True)
    if r.stdout.strip() != q['out'].strip(): bad += 1; print('MISMATCH', q['id'], repr(r.stdout.strip()), '!=', repr(q['out']), r.stderr[-120:])
print(f"{len(qs)} questions, {n} code examples run in real Python ({sys.version.split()[0]}), {bad} mismatches")
