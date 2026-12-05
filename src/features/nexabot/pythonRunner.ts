export interface PythonRunResult {
  output: string;
  error: string | null;
}

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, value: unknown) => void;
    delete: (name: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (options?: { indexURL?: string }) => Promise<PyodideInterface>;
    __codenexaPyodidePromise?: Promise<PyodideInterface>;
  }
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

function loadPyodideScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Python runner is only available in the browser.'));
  }
  if (typeof window.loadPyodide === 'function') {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-codenexa-pyodide="true"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Python runtime from CDN.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = `${PYODIDE_INDEX_URL}pyodide.js`;
    script.async = true;
    script.dataset.codenexaPyodide = 'true';
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('Could not load Python runtime. Check your internet connection.'));
    document.head.appendChild(script);
  });
}

async function getPyodide(): Promise<PyodideInterface> {
  if (typeof window === 'undefined') {
    throw new Error('Python runner is only available in the browser.');
  }

  if (!window.__codenexaPyodidePromise) {
    window.__codenexaPyodidePromise = loadPyodideScript().then(async () => {
      if (typeof window.loadPyodide !== 'function') {
        throw new Error('Pyodide failed to initialize.');
      }
      return window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
    });
  }

  try {
    return await window.__codenexaPyodidePromise;
  } catch (err) {
    // Allow retry on next click if loading failed.
    window.__codenexaPyodidePromise = undefined;
    throw err;
  }
}

/**
 * Execute beginner Python code safely in the browser via Pyodide and capture stdout/stderr.
 */
export async function runPythonInBrowser(code: string): Promise<PythonRunResult> {
  try {
    const pyodide = await getPyodide();
    pyodide.globals.set('__codenexa_user_code', code);

    const rawResult = await pyodide.runPythonAsync(`
import io, sys, traceback

_stdout = io.StringIO()
_stderr = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _stdout, _stderr
_err_msg = None

try:
    exec(compile(__codenexa_user_code, "<codenexa>", "exec"), {})
except Exception:
    _err_msg = traceback.format_exc()
finally:
    sys.stdout, sys.stderr = _old_out, _old_err

(_stdout.getvalue(), _stderr.getvalue(), _err_msg)
`);

    pyodide.globals.delete('__codenexa_user_code');

    const [stdoutVal, stderrVal, errMsg] = Array.isArray(rawResult)
      ? rawResult
      : typeof (rawResult as { toJs?: () => unknown })?.toJs === 'function'
      ? ((rawResult as { toJs: () => unknown[] }).toJs() as [string, string, string | null])
      : ['', '', null];

    const combinedOutput = [stdoutVal, stderrVal].filter(Boolean).join('\n').trim();
    return {
      output: combinedOutput,
      error: errMsg ? String(errMsg).trim() : null,
    };
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Unable to run Python code right now.',
    };
  }
}
