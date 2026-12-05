"""Runs every library example and practice answer in real Python.
Usage (from an empty temp folder, because file examples create files):
  node /path/scripts/dump-functions.mjs | python3 /path/scripts/verify_functions.py"""
import json, sys, subprocess, io, contextlib
fns = json.load(sys.stdin); bad = n = 0
def out_of(code):
    b = io.StringIO()
    with contextlib.redirect_stdout(b): exec(code, {})
    return b.getvalue().strip()
for f in fns:
    if 'input(' not in f['code']:
        n += 1; r = subprocess.run(['python3', '-c', f['code']], capture_output=True, text=True)
        if r.stdout.strip() != f['out'].strip(): bad += 1; print('EXAMPLE MISMATCH', f['name'], repr(r.stdout.strip()), '!=', repr(f['out']), r.stderr[-100:])
    if 'q' not in f: continue
    q, ans, exp = f['q'][:3]; pre = f['q'][3] if len(f['q']) > 3 else ''
    if exp == 'skip': continue
    n += 1
    try:
        if exp.startswith('out:'): ok = out_of(pre + '\n' + ans) == exp[4:]
        else: ns = {}; exec(pre, ns); ok = eval(ans, ns) == eval(exp, ns)
    except Exception as e: ok = False; print(e)
    if not ok: bad += 1; print('PRACTICE MISMATCH', f['name'], ans)
print(f'{len(fns)} entries, {n} checks run in real Python ({sys.version.split()[0]}), {bad} mismatches')
