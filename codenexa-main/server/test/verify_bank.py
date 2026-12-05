"""Runs every example in the bank through real Python: node test/dump-bank.mjs | python3 test/verify_bank.py"""
import json, sys, subprocess, io, contextlib
bank = json.load(sys.stdin); bad = n = 0
def out_of(code):
    b = io.StringIO()
    with contextlib.redirect_stdout(b): exec(code, {})
    return b.getvalue().strip()
for day, lv in bank.items():
    for q in lv['easy']:
        if q['code']:
            n += 1; got = subprocess.run(['python3', '-c', q['code']], capture_output=True, text=True).stdout.strip()
            if got != q['c'][q['a']]: bad += 1; print('EASY MISMATCH day', day, repr(q['code']), got)
    for q in lv['medium']:
        for a in q['a']:
            v = q['v']
            if v == 'skip': continue
            n += 1
            try:
                if v.startswith('out:'): ok = out_of(q['pre'] + '\n' + a) == v[4:]
                elif v.startswith('var:'): ns = {}; exec(q['pre'] + '\n' + a, ns); ok = bool(eval(v[4:], ns))
                elif v.startswith('fn:'): ns = {}; exec(q['pre'], ns); arg, res = v[3:].split('='); ok = eval(a, ns)(eval(arg)) == eval(res)
                else: ns = {}; exec(q['pre'], ns); ok = eval(a, ns) == eval(v, ns)
            except Exception as e: ok = False; print(e)
            if not ok: bad += 1; print('MEDIUM MISMATCH day', day, a)
    for q in lv['difficult']:
        for stdin, exp in q['tests']:
            n += 1; got = subprocess.run(['python3', '-c', q['ref']], input=stdin, capture_output=True, text=True).stdout.strip()
            if got != exp: bad += 1; print('DIFFICULT MISMATCH day', day, q['title'], repr(got), repr(exp))
print(f'{n} bank checks run in real Python, {bad} mismatches')
