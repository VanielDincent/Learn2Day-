// Runs learner code for real: Python and SQL through Pyodide, JavaScript natively.
// Everything runs in background workers, so a program that never ends can be stopped.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const RUN_LIMIT_MS = 5000;

// Each run returns output, an error if there was one, and facts that lessons can check.
const pythonHarness = `
import ast, contextlib, io, json, math, sqlite3, traceback

class Screen(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 4000:
            raise RuntimeError("the program printed too much text")
        return super().write(text)

def plain(value, depth=0):
    if value is None or type(value) in (str, bool):
        return value
    if type(value) is int:
        return value if abs(value) < 2 ** 53 else str(value)[:40]
    if type(value) is float:
        return value if math.isfinite(value) else repr(value)
    if depth < 5:
        if isinstance(value, dict):
            return {str(k): plain(v, depth + 1) for k, v in value.items()}
        if isinstance(value, (set, frozenset)):
            return sorted((plain(v, depth + 1) for v in value), key=str)
        try:
            if isinstance(value, (list, tuple)) or hasattr(value, "popleft"):
                return [plain(v, depth + 1) for v in value]
        except Exception:
            pass
    return "<" + type(value).__name__ + ">"

def names_used(tree):
    found = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            targets = node.targets
        elif isinstance(node, (ast.AugAssign, ast.AnnAssign)) and node.value:
            targets = [node.target]
        else:
            continue
        names = {n.id for n in ast.walk(node.value) if isinstance(n, ast.Name)}
        for target in targets:
            if isinstance(target, ast.Name):
                found.setdefault(target.id, set()).update(names)
    return {name: sorted(names) for name, names in found.items()}

def describe(error):
    line = error.lineno if isinstance(error, SyntaxError) else None
    for frame in traceback.extract_tb(error.__traceback__):
        if frame.filename == "lesson.py":
            line = frame.lineno
    text = list(traceback.TracebackException.from_exception(error).format_exception_only())[-1]
    return {"type": type(error).__name__, "text": text.strip(), "line": line}

def run_python(source, setup, probes):
    screen = Screen()
    space = {"__name__": "__main__"}
    result = {"error": None, "uses": {}, "nodes": [], "probes": {}}
    exec(compile(setup, "setup.py", "exec"), space)
    given = set(space)
    try:
        tree = ast.parse(source, "lesson.py")
        result["uses"] = names_used(tree)
        result["nodes"] = sorted({type(node).__name__ for node in ast.walk(tree)})
        with contextlib.redirect_stdout(screen):
            exec(compile(tree, "lesson.py", "exec"), space)
    except BaseException as error:
        result["error"] = describe(error)
    result["values"] = {k: plain(v) for k, v in space.items() if k not in given and not k.startswith("_")}
    if not result["error"]:
        for probe in probes:
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    result["probes"][probe] = plain(eval(probe, space))
            except BaseException as error:
                result["probes"][probe] = {"error": type(error).__name__}
    result["output"] = screen.getvalue()
    return json.dumps(result)

def as_table(columns, rows):
    cells = [[str(c) for c in columns]] + [["NULL" if v is None else str(v) for v in row] for row in rows]
    widths = [max(len(row[i]) for row in cells) for i in range(len(columns))]
    lines = ["  ".join(v.ljust(w) for v, w in zip(row, widths)).rstrip() for row in cells]
    lines.insert(1, "  ".join("-" * w for w in widths))
    return "\\n".join(lines)

def run_sql(source, setup, probes):
    result = {"error": None, "columns": [], "rows": [], "output": "", "probes": {}}
    database = sqlite3.connect(":memory:")
    database.executescript(setup)
    try:
        pending = ""
        for piece in source.split(";"):
            pending += piece + ";"
            if not sqlite3.complete_statement(pending):
                continue
            cursor = database.execute(pending)
            if cursor.description:
                result["columns"] = [column[0] for column in cursor.description]
                result["rows"] = [list(row) for row in cursor.fetchmany(200)]
                result["output"] = as_table(result["columns"], result["rows"])
            pending = ""
        for probe in probes:
            result["probes"][probe] = [list(row) for row in database.execute(probe).fetchall()]
    except sqlite3.Error as error:
        result["error"] = {"type": "SQL", "text": str(error), "line": None}
    database.close()
    return json.dumps(result)

def run_lesson(request):
    job = json.loads(request)
    runner = run_sql if job["lang"] == "sql" else run_python
    return runner(job["source"], job["setup"], job["probes"])
`;

const pythonWorkerSource = `
async function start() {
  const { loadPyodide } = await import(${JSON.stringify(PYODIDE_URL + 'pyodide.mjs')});
  const runtime = await loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_URL)} });
  runtime.setStdin({ error: true });
  runtime.runPython(${JSON.stringify(pythonHarness)});
  return runtime.globals.get('run_lesson');
}
start().then(run => {
  onmessage = ({ data }) => postMessage({ result: JSON.parse(run(data)) });
  postMessage({ ready: true });
}, error => postMessage({ failed: String(error) }));
`;

function startWorker(source, options) {
  // Browsers refuse module workers from blob URLs when the page was opened straight from a file.
  const url = location.protocol === 'file:'
    ? 'data:text/javascript;charset=utf-8,' + encodeURIComponent(source)
    : URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  const worker = new Worker(url, options);
  worker.addEventListener('message', () => URL.revokeObjectURL(url), { once: true });
  return worker;
}

const runner = (() => {
  let worker = null;
  let ready = null;
  let loaded = false;

  function reset() {
    worker?.terminate();
    worker = null;
    ready = null;
    loaded = false;
  }

  // Starts downloading Python. Safe to call more than once.
  function warm() {
    ready ??= new Promise((resolve, reject) => {
      worker = startWorker(pythonWorkerSource, { type: 'module' });
      worker.onmessage = ({ data }) => data.ready ? resolve() : reject(new Error(data.failed));
      worker.onerror = event => reject(new Error(event.message || 'The Python worker could not start.'));
    }).then(() => { loaded = true; }, error => { reset(); throw error; });
    return ready;
  }

  async function runInPython(job) {
    await warm();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { reset(); resolve({ timedOut: true }); }, RUN_LIMIT_MS);
      worker.onmessage = ({ data }) => { clearTimeout(timer); resolve(data.result); };
      worker.onerror = event => { clearTimeout(timer); reset(); reject(new Error(event.message)); };
      worker.postMessage(JSON.stringify(job));
    });
  }

  // The learner's code becomes the worker's own script, so the page never needs eval.
  // It starts on line 1, which keeps the line numbers in error messages correct.
  function runInJavaScript({ source, setup, probes, watch }) {
    const before = '"use strict";const l2dShow=v=>typeof v==="string"?v:v===undefined?"undefined":typeof v==="function"?"[function]":typeof v==="number"||typeof v==="bigint"?String(v):JSON.stringify(v);' +
      'let l2dOut="";console.log=(...a)=>{l2dOut+=a.map(l2dShow).join(" ")+"\\n";if(l2dOut.length>4000)throw new Error("the program printed too much text")};' +
      'self.addEventListener("error",()=>postMessage({output:l2dOut}));{' + setup.replace(/\s*\n\s*/g, ' ');
    const plain = 'v=>v===undefined?null:JSON.parse(JSON.stringify(v))';
    const after = '\n;const l2dPlain=' + plain + ',l2dValues={},l2dProbes={},l2dFinal=l2dOut;' +
      watch.map(name => 'try{l2dValues[' + JSON.stringify(name) + ']=l2dPlain(' + name + ')}catch{}').join(';') + ';' +
      probes.map(probe => 'try{l2dProbes[' + JSON.stringify(probe) + ']=l2dPlain(' + probe + ')}catch(e){l2dProbes[' + JSON.stringify(probe) + ']={error:e.name}}').join(';') +
      ';postMessage({done:true,output:l2dFinal,values:l2dValues,probes:l2dProbes})}';
    return new Promise(resolve => {
      const js = startWorker(before + source + after);
      let output = '';
      const finish = result => { clearTimeout(timer); js.terminate(); resolve(result); };
      const timer = setTimeout(() => finish({ timedOut: true }), RUN_LIMIT_MS);
      js.onmessage = ({ data }) => {
        output = data.output;
        if (data.done) finish({ error: null, ...data });
      };
      js.onerror = event => {
        event.preventDefault();
        const text = (event.message || 'SyntaxError: the program could not be read').replace(/^Uncaught /, '');
        const line = event.lineno ? Math.min(event.lineno, source.split('\n').length) : null;
        // The worker reports what it printed before the error in a separate message.
        setTimeout(() => finish({ error: { type: /^\w+/.exec(text)?.[0] ?? 'Error', text, line }, output, values: {}, probes: {} }), 30);
      };
    });
  }

  // Resolves with the result, or {timedOut: true}. Rejects only if Python cannot be downloaded.
  function run({ lang, source, setup = '', probes = [], watch = [] }) {
    return lang === 'javascript'
      ? runInJavaScript({ source, setup, probes, watch })
      : runInPython({ lang, source, setup, probes });
  }

  return { warm, run, get loaded() { return loaded; } };
})();
