// Runs learner code for real: Python and SQL through Pyodide, JavaScript natively.
// Everything runs in background workers, so a program that never ends can be stopped.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
// The last TypeScript release whose compiler is written in JavaScript. Version 7 can't run in a browser.
const TYPESCRIPT_URL = 'https://cdn.jsdelivr.net/npm/typescript@6.0.3/lib/';
// Descriptions of what's built into JavaScript, so TypeScript knows about arrays, maps and the rest.
const TYPESCRIPT_LIBS = ['es5', 'decorators', 'decorators.legacy', 'es2015.core', 'es2015.collection', 'es2015.generator', 'es2015.iterable', 'es2015.promise',
  'es2015.symbol', 'es2015.symbol.wellknown', 'es2016.array.include', 'es2017.object', 'es2017.string', 'es2019.array', 'es2019.object', 'es2019.string',
  'es2021.string', 'es2022.array', 'es2022.error', 'es2022.object', 'es2022.string', 'es2023.array'];
const RUN_LIMIT_MS = 5000;
const CHECK_LIMIT_MS = 20000;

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

// Checks types with the real TypeScript compiler, then hands back JavaScript to run.
// This function's source becomes a worker script, so it can only use its arguments.
function typescriptWorker(base, libNames) {
  const libs = new Map();
  let options;
  const ready = (async () => {
    importScripts(base + 'typescript.js');
    options = {
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, strict: true, sourceMap: true, types: [],
      lib: libNames.map(name => 'lib.' + name + '.d.ts')
    };
    const texts = await Promise.all(options.lib.map(async file => {
      const response = await fetch(base + file);
      if (!response.ok) throw new Error(file + ' did not load');
      return ['/' + file, await response.text()];
    }));
    texts.push(['/page.d.ts', 'interface Console { log(...values: any[]): void }\ndeclare var console: Console;']);
    for (const [name, text] of texts) libs.set(name, ts.createSourceFile(name, text, options.target));
    // The first check is the slowest, so do one before the learner needs it.
    compile('const warm: number = 1;');
  })();
  ready.then(() => postMessage({ ready: true }), error => postMessage({ failed: String(error) }));

  function compile(source) {
    const file = ts.createSourceFile('/score.ts', source, options.target, true);
    const written = {};
    const program = ts.createProgram(['/page.d.ts', '/score.ts'], options, {
      getSourceFile: name => name === '/score.ts' ? file : libs.get(name),
      fileExists: name => name === '/score.ts' || libs.has(name),
      readFile: () => undefined,
      writeFile: (name, text) => { written[name.endsWith('.map') ? 'map' : 'js'] = text; },
      getDefaultLibFileName: () => '/lib.es5.d.ts',
      getDefaultLibLocation: () => '/',
      getCurrentDirectory: () => '/',
      getCanonicalFileName: name => name,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n'
    });
    let problems = program.getSyntacticDiagnostics(file);
    if (!problems.length) problems = program.getSemanticDiagnostics(file);
    if (problems.length) {
      const lineOf = problem => file.getLineAndCharacterOfPosition(problem.start ?? 0);
      const text = problems.slice(0, 3).map(problem => {
        const { line, character } = lineOf(problem);
        return 'score.ts(' + (line + 1) + ',' + (character + 1) + '): error TS' + problem.code + ': ' + ts.flattenDiagnosticMessageText(problem.messageText, '\n');
      });
      return { error: { type: 'TypeScript', text: text.join('\n'), line: lineOf(problems[0]).line + 1 } };
    }
    // The type of each top-level name, for lessons to check.
    const checker = program.getTypeChecker();
    const types = {};
    for (const statement of file.statements) {
      for (const node of statement.declarationList?.declarations ?? [statement]) {
        if (node.name && ts.isIdentifier(node.name)) types[node.name.text] = checker.typeToString(checker.getTypeAtLocation(node.name));
      }
    }
    program.emit(file);
    // Which line of TypeScript each line of JavaScript came from.
    const lines = [];
    for (const { generatedLine, sourceLine } of ts.decodeMappings(JSON.parse(written.map).mappings)) {
      if (sourceLine !== undefined) lines[generatedLine] ??= sourceLine + 1;
    }
    return { js: written.js, types, lines };
  }
  onmessage = async ({ data }) => {
    await ready;
    postMessage({ result: compile(JSON.parse(data).source) });
  };
}
const typescriptWorkerSource = '(' + typescriptWorker + ')(' + JSON.stringify(TYPESCRIPT_URL) + ',' + JSON.stringify(TYPESCRIPT_LIBS) + ')';

// A worker that downloads a language once and then answers one job at a time.
function createEngine(source, options) {
  let worker = null;
  let ready = null;
  let loaded = false;

  function reset() {
    worker?.terminate();
    worker = null;
    ready = null;
    loaded = false;
  }
  // Starts the download. Safe to call more than once.
  function warm() {
    ready ??= new Promise((resolve, reject) => {
      worker = startWorker(source, options);
      worker.onmessage = ({ data }) => data.ready ? resolve() : reject(new Error(data.failed));
      worker.onerror = event => reject(new Error(event.message || 'The worker could not start.'));
    }).then(() => { loaded = true; }, error => { reset(); throw error; });
    return ready;
  }
  // Resolves with the worker's result, or null if it took too long.
  async function ask(job, limit) {
    await warm();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { reset(); resolve(null); }, limit);
      worker.onmessage = ({ data }) => { clearTimeout(timer); resolve(data.result); };
      worker.onerror = event => { clearTimeout(timer); reset(); reject(new Error(event.message)); };
      worker.postMessage(JSON.stringify(job));
    });
  }
  return { warm, ask, get loaded() { return loaded; } };
}

const runner = (() => {
  const python = { name: 'Python', size: '6 MB', engine: createEngine(pythonWorkerSource, { type: 'module' }) };
  const typescript = { name: 'TypeScript', size: '2 MB', engine: createEngine(typescriptWorkerSource) };
  const downloads = { python, sql: python, typescript };

  async function runInPython(job) {
    return await python.engine.ask(job, RUN_LIMIT_MS) ?? { timedOut: true };
  }

  async function runInTypeScript({ source, probes, watch }) {
    const compiled = await typescript.engine.ask({ source }, CHECK_LIMIT_MS);
    if (!compiled) throw new Error('The type check did not finish.');
    if (compiled.error) return { error: compiled.error, output: '', values: {}, probes: {} };
    const result = await runInJavaScript({ source: compiled.js, setup: '', probes, watch });
    if (result.error?.line) result.error.line = compiled.lines[result.error.line - 1] ?? null;
    return { ...result, types: compiled.types };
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

  // Resolves with the result, or {timedOut: true}. Rejects only if a download fails.
  function run({ lang, source, setup = '', probes = [], watch = [] }) {
    if (lang === 'javascript') return runInJavaScript({ source, setup, probes, watch });
    if (lang === 'typescript') return runInTypeScript({ source, probes, watch });
    return runInPython({ lang, source, setup, probes });
  }

  return {
    run,
    // Starts a language's download early. JavaScript is built into the browser, so it needs none.
    warm: async lang => { await downloads[lang]?.engine.warm(); },
    download: lang => downloads[lang],
    needsDownload: lang => Boolean(downloads[lang]) && !downloads[lang].engine.loaded
  };
})();
