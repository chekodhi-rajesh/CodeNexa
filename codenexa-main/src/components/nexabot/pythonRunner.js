import { api } from '../../api/client.js'

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/'

function loadPyodideScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Python runner is only available in the browser.'))
  }
  if (typeof window.loadPyodide === 'function') {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-codenexa-pyodide="true"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load browser Python runtime.')),
        { once: true }
      )
      return
    }

    const script = document.createElement('script')
    script.src = `${PYODIDE_INDEX_URL}pyodide.js`
    script.async = true
    script.dataset.codenexaPyodide = 'true'
    script.onload = () => resolve()
    script.onerror = () =>
      reject(new Error('Could not load browser Python runtime. Check your connection or CSP settings.'))
    document.head.appendChild(script)
  })
}

async function getPyodide() {
  if (typeof window === 'undefined') {
    throw new Error('Python runner is only available in the browser.')
  }

  if (!window.__codenexaPyodidePromise) {
    window.__codenexaPyodidePromise = loadPyodideScript().then(async () => {
      if (typeof window.loadPyodide !== 'function') {
        throw new Error('Pyodide failed to initialize.')
      }
      return window.loadPyodide({ indexURL: PYODIDE_INDEX_URL })
    })
  }

  try {
    return await window.__codenexaPyodidePromise
  } catch (err) {
    window.__codenexaPyodidePromise = undefined
    throw err
  }
}

/**
 * Execute beginner Python code cleanly:
 * 1) Try CodeNexa's fast backend sandbox (/api/nexabot/run) first.
 * 2) Fall back to in-browser Pyodide if the backend runner isn't available.
 */
export async function runPythonInBrowser(code, stdin = '') {
  if (typeof code !== 'string' || !code.trim()) {
    return {
      output: '',
      error: 'Write some Python code first before running.',
      engine: null,
      durationMs: 0,
    }
  }

  const safeStdin = typeof stdin === 'string' ? stdin : String(stdin ?? '')
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const elapsed = () =>
    Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt))

  try {
    const serverRes = await api('/nexabot/run', {
      method: 'POST',
      body: { code, stdin: safeStdin },
    })
    return {
      output: serverRes.output || '',
      error: serverRes.error || null,
      engine: 'sandbox',
      durationMs: elapsed(),
    }
  } catch (serverErr) {
    // Only fall back to Pyodide when the server runner is unavailable/unconfigured.
    if (serverErr?.status && serverErr.status < 500 && serverErr.code !== 'SANDBOX_PENDING') {
      return { output: '', error: serverErr.message, engine: 'sandbox', durationMs: elapsed() }
    }
  }

  try {
    const pyodide = await getPyodide()
    pyodide.globals.set('__codenexa_user_code', code)
    pyodide.globals.set('__codenexa_user_stdin', safeStdin)

    const rawResult = await pyodide.runPythonAsync(`
import io, sys, traceback

_stdout = io.StringIO()
_stderr = io.StringIO()
_stdin = io.StringIO(__codenexa_user_stdin)
_old_out, _old_err, _old_in = sys.stdout, sys.stderr, sys.stdin
sys.stdout, sys.stderr, sys.stdin = _stdout, _stderr, _stdin
_err_msg = None

try:
    exec(compile(__codenexa_user_code, "<codenexa>", "exec"), {"__name__": "__main__"})
except Exception:
    _err_msg = traceback.format_exc()
finally:
    sys.stdout, sys.stderr, sys.stdin = _old_out, _old_err, _old_in

(_stdout.getvalue(), _stderr.getvalue(), _err_msg)
`)

    pyodide.globals.delete('__codenexa_user_code')
    pyodide.globals.delete('__codenexa_user_stdin')

    const [stdoutVal, stderrVal, errMsg] = Array.isArray(rawResult)
      ? rawResult
      : typeof rawResult?.toJs === 'function'
      ? rawResult.toJs()
      : ['', '', null]

    const combinedOutput = [stdoutVal, stderrVal].filter(Boolean).join('\n').trim()
    return {
      output: combinedOutput,
      error: errMsg ? String(errMsg).trim() : null,
      engine: 'pyodide',
      durationMs: elapsed(),
    }
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Unable to run Python code right now.',
      engine: 'pyodide',
      durationMs: elapsed(),
    }
  }
}
