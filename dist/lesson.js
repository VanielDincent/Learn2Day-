// The lesson player. Lessons are plain data (see lessons-*.js), each a list of steps:
//   walk   step through a program or process one line at a time
//   ask    type an answer, with feedback on common mistakes
//   pick   choose the best answer, one question at a time
//   sort   put each item in the right group
//   order  arrange items in sequence
//   bits   switch bits on and off to build a number
//   code   write a program that really runs, checked by what it does
// The player adds a finishing step, saves progress, and marks the topic understood.
const stepNames = { walk: 'Watch', ask: 'Predict', pick: 'Decide', sort: 'Sort', order: 'Arrange', bits: 'Build', code: 'Code', finish: 'Finish' };
const languageNames = { python: 'Python', javascript: 'JavaScript', sql: 'SQL', typescript: 'TypeScript', java: 'Java', csharp: 'C#', cpp: 'C++' };
const errorHelp = {
  NameError: 'Python doesn’t know that name. Check the spelling, and that the line creating it comes first.',
  ReferenceError: 'JavaScript doesn’t know that name. Check the spelling, and that the line creating it comes first.',
  SyntaxError: 'It couldn’t be read. Look for a missing bracket, quote, colon or equals sign.',
  IndentationError: 'Check the spaces at the start. Lines in the same block line up, and a block sits 4 spaces in.',
  TypeError: 'Those values can’t be used together like that. Check whether each one is text or a number.',
  IndexError: 'It asked for a position the list doesn’t have. An empty list has no first item.',
  KeyError: 'That key isn’t in the dictionary. Decide what should happen when it’s missing.',
  ValueError: 'A value has the right type but can’t be converted. Text such as "abc" isn’t a number.',
  ZeroDivisionError: 'It divided by zero. Check for an empty list before dividing by its length.',
  UnboundLocalError: 'A name is used before it has a value inside the function. Give it a starting value first.',
  OSError: 'This page can’t ask for typed input. Store the value under a name instead.',
  EOFError: 'This page can’t ask for typed input. Store the value under a name instead.',
  TypeScript: 'TypeScript found a problem, so it didn’t run the program. Compare the types in its message.',
  SQL: 'The database couldn’t follow that. Check the table and column names, and the order of the clauses.'
};

// Some messages deserve a more specific explanation than their error type gives.
const errorPhrases = [
  [/constant variable|because it is a constant/, 'A const can’t be given a new value. Use let for a value that changes.'],
  [/is not a function|is not callable/, 'Something is being called that isn’t a function. Check the name before the brackets.'],
  [/NoneType/, 'One of those values is None. A function without return gives None.'],
  [/implicitly has an 'any' type/, 'TypeScript doesn’t know what that can hold. Add a colon and a type after the name, like n: number.'],
  [/^score.*Cannot find name/, 'TypeScript doesn’t know that name. Check the spelling, and that the line creating it comes first.'],
  [/does not exist on type/, 'That value has nothing by that name. Check the spelling after the dot.'],
  [/Property '.*' is missing/, 'The object is missing something its type asks for.'],
  [/Expected \d.* arguments?/, 'The function was given too many or too few values. Count what its brackets ask for.'],
  [/^score.*Argument of type/, 'The function was given the wrong type of value. Check what its brackets ask for.'],
  [/^score.*must return a value|lacks ending return/, 'The function promised to give something back. Check that it returns a value.'],
  [/is not assignable to type/, 'The value doesn’t match the type that was promised. Change whichever one is wrong.'],
  [/^score.* expected\./, 'It couldn’t be read. Look for a missing bracket, quote, colon or equals sign.'],
  [/Unterminated string/, 'Some text is missing its closing quote.'],
  [/of (undefined|null)\b/, 'Something there has no value yet, so it can’t be used. Check what the name before the dot holds.'],
  [/too much text/, 'It printed thousands of characters. Look for a loop that repeats too often.']
];
const explainError = ({ type, text }) => (errorPhrases.find(([pattern]) => pattern.test(text)) || [])[1] || errorHelp[type] || 'The message on my screen says what went wrong.';

let lesson = 0;
let step = 0;
let runTicket = 0;

const lessonTopic = () => topics.find(topic => topic.id === lesson);
const lessonPlan = () => lessonPlans[lesson];
const lessonStepsOf = id => [...lessonPlans[id].steps, { kind: 'finish' }];
const savedAnswer = key => lessonTopic().practice?.[key] ?? '';
function furthestStep(id = lesson) {
  const saved = Number.parseInt(topics.find(topic => topic.id === id).practice?.lessonStep, 10) || 0;
  return Math.min(lessonPlans[id].steps.length, Math.max(0, saved));
}
// Lesson text marks code with backticks.
const prose = text => esc(text).replace(/`([^`]+)`/g, '<code>$1</code>');
const speech = text => String(text).replace(/`/g, '');
const plainAnswer = text => String(text).trim().replace(/^(["'])(.*)\1$/, '$2').replace(/\s+/g, ' ').toLowerCase();
// A fixed shuffle that never leaves the items in their original order.
const shuffled = items => [...items.keys()].sort((a, b) => (b % 2) - (a % 2) || a - b);

/* Code display */

const tokenKinds = ['comment', 'string', 'number', 'keyword', 'builtin'];
const keywords = {
  python: 'False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with',
  sql: 'SELECT|FROM|WHERE|AS|WITH|VALUES|JOIN|ON|INSERT|INTO|CREATE|TABLE|ORDER|BY|GROUP|AND|OR|NOT|NULL|LIMIT|DESC|ASC|DISTINCT|PRIMARY|KEY|HAVING',
  other: 'async|await|bool|break|case|catch|class|const|continue|do|double|else|false|for|function|if|in|include|int|let|new|null|of|public|return|static|std|string|String|switch|throw|true|try|typeof|using|var|void|while|number|boolean'
};
const builtins = 'print|sum|len|range|int|str|float|sorted|open|deque|append|popleft|console|log|Number|SUM|COUNT|AVG|MAX|MIN|System|out|println|Console|WriteLine|cout|endl|main';
function tokenPattern(lang) {
  const comment = lang === 'python' ? '#.*' : lang === 'sql' ? '--.*' : '\\/\\/.*';
  return new RegExp('(' + comment + ')|("(?:\\\\.|[^"\\\\])*"?|\'(?:\\\\.|[^\'\\\\])*\'?|`[^`]*`?)|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(' + (keywords[lang] || keywords.other) + ')\\b|\\b(' + builtins + ')\\b', lang === 'sql' ? 'gi' : 'g');
}
function highlight(text, lang) {
  if (lang === 'text') return esc(text);
  let html = '';
  let last = 0;
  for (const match of text.matchAll(tokenPattern(lang))) {
    const kind = tokenKinds[match.slice(1).findIndex(group => group !== undefined)];
    html += esc(text.slice(last, match.index)) + '<span class="tok-' + kind + '">' + esc(match[0]) + '</span>';
    last = match.index + match[0].length;
  }
  return html + esc(text.slice(last));
}
function codeLines(source, lang, marked = 0, tone = 'now') {
  return source.split('\n').map((text, i) =>
    '<span class="code-line' + (i + 1 === marked ? ' marked-' + tone : '') + '">' + (highlight(text, lang) || '&#8203;') + '</span>').join('');
}
function codeBlock(source, lang, marked) {
  return '<div class="code"><pre class="code-view" tabindex="0" aria-label="' + (languageNames[lang] ? languageNames[lang] + ' code' : 'Text') + '"><code>' + codeLines(source, lang, marked) + '</code></pre></div>';
}
function tableBlock(rows, caption) {
  return '<div class="table"><table>' + (caption ? '<caption>' + prose(caption) + '</caption>' : '') + '<thead><tr>' + rows[0].map(cell => '<th scope="col">' + prose(cell) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.slice(1).map(row => '<tr>' + row.map(cell => '<td>' + prose(cell) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function exhibit(show) {
  if (!show) return '';
  return [show].flat().map(item => item.table ? tableBlock(item.table, item.caption) : codeBlock(item.code ?? item.text, item.code ? item.lang : 'text')).join('');
}

/* Robot: its body is the screen where program output appears */

function robot({ says = '', shows = '', mood = 'idle', extra = '', decorative = false } = {}) {
  return '<div class="robot ' + extra + '" data-mood="' + mood + '"' + (decorative ? ' aria-hidden="true"' : '') + '><div class="robot-top"><div class="robot-head" aria-hidden="true"><b class="robot-antenna"></b><div class="robot-face"><i></i><i></i><em></em></div></div>' +
    (decorative ? '' : '<p class="robot-says" role="status">' + esc(speech(says)) + '</p>') +
    '</div><div class="robot-body"><pre class="robot-screen"' + (decorative ? '' : ' aria-label="Program output" tabindex="0"') + '>' + shows + '</pre></div><div class="robot-feet" aria-hidden="true"><i></i><i></i></div></div>';
}
function robotSays(text, mood) {
  app.querySelector('.robot-says').textContent = speech(text);
  app.querySelector('.robot').dataset.mood = mood;
  if (mood !== 'idle') showRobot();
}
// Scrolls just far enough to see the robot react, without losing the explanation being read.
function showRobot() {
  requestAnimationFrame(() => {
    const bot = app.querySelector('.lesson-desk .robot');
    if (!bot) return;
    const bar = app.querySelector('.lesson-go');
    const stacked = getComputedStyle(bar).position === 'sticky';
    if (stacked && app.querySelector('.rounds')) return; // These show their reasons next to each answer.
    const { top, bottom } = bot.getBoundingClientRect();
    const hidden = bottom + 12 - (innerHeight - (stacked ? bar.offsetHeight : 0));
    const keep = (app.querySelector('.explain') || bot).getBoundingClientRect().top - 12;
    const distance = top < 0 ? top - 12 : Math.min(hidden, keep);
    if (distance < 0 ? top < 0 : distance > 0) window.scrollBy({ top: distance, behavior: calm() ? 'auto' : 'smooth' });
  });
}
function robotScreen(text, tone = '') {
  const screen = app.querySelector('.robot-screen');
  screen.textContent = text;
  screen.dataset.tone = tone;
}
function celebrate() {
  const burst = document.createElement('div');
  burst.className = 'burst';
  burst.innerHTML = Array.from({ length: 28 }, (_, i) => {
    const angle = Math.PI * (1.08 + 0.84 * (i / 27));
    const reach = 90 + (i * 47) % 120;
    return '<i class="tone' + i % 3 + '" style="--x:' + Math.round(Math.cos(angle) * reach) + 'px;--y:' + Math.round(Math.sin(angle) * reach) + 'px;--wait:' + (i * 31) % 140 + 'ms"></i>';
  }).join('');
  app.querySelector('.robot-head').append(burst);
}

/* Progress */

function passStep(message, mood = 'happy') {
  const topic = lessonTopic();
  const next = step + 1;
  if (next > furthestStep()) savePractice(lesson, 'lessonStep', String(next));
  if (next === lessonPlan().steps.length) topic.status = 3;
  else if (topic.status === 0) topic.status = 1;
  persist();
  robotSays(message, mood);
  drawSteps();
  app.querySelector('[data-next]').hidden = false;
}
function drawSteps() {
  const furthest = furthestStep();
  app.querySelector('.steps').innerHTML = lessonStepsOf(lesson).map(({ kind }, i) =>
    '<li><button type="button" data-step="' + i + '"' + (i === step ? ' aria-current="step"' : '') + (i > furthest ? ' disabled' : '') + (i < furthest ? ' class="done"' : '') + '>' + stepNames[kind] + '</button></li>').join('');
}

/* Step kinds. Each returns its activity HTML from desk() and wires it up in start(). */

const stepKinds = {
  walk: {
    text: () => '<p class="explain" role="status"></p>',
    desk: item => '<div data-walk-code></div><div class="memory"></div>' + robot({ says: item.says || 'I’ll show what it prints on my screen.' }) ,
    start(item) {
      let stage = 0;
      const names = [...new Set(item.stages.flatMap(entry => Object.keys(entry[2] || {})))];
      const box = app.querySelector('.activity');
      box.innerHTML = '<button class="btn big" type="button" data-forward></button><button class="btn outline big" type="button" data-rewind hidden>Watch again</button>';
      const forward = box.querySelector('[data-forward]');
      const rewind = box.querySelector('[data-rewind]');
      const draw = () => {
        const [line, note, memory = {}, screen = ''] = stage ? item.stages[stage - 1] : [0, item.intro];
        const finished = stage === item.stages.length;
        app.querySelector('[data-walk-code]').innerHTML = codeBlock(item.code, item.lang, line);
        app.querySelector('.explain').innerHTML = prose(note);
        app.querySelector('.memory').innerHTML = names.map(name => {
          const full = name in memory;
          return '<div class="box' + (full ? ' full' : '') + '"><span>' + esc(name) + '</span><b>' + (full ? esc(memory[name]) : '') + '</b></div>';
        }).join('');
        robotScreen(screen);
        if (screen) showRobot();
        forward.textContent = stage ? item.next || 'Next line' : item.begin || 'Run the first line';
        forward.hidden = finished;
        rewind.hidden = !finished;
        if (finished) passStep(item.win || 'That’s the whole program. Now try predicting one.');
      };
      forward.onclick = () => { stage += 1; draw(); if (forward.hidden) app.querySelector('[data-next]').focus(); };
      rewind.onclick = () => { stage = 0; draw(); robotSays('From the top.', 'idle'); forward.focus(); };
      draw();
    }
  },

  ask: {
    text: () => '',
    desk: item => exhibit(item.show) + robot({ says: item.says || 'Take your time. A wrong guess still teaches you something.' }),
    start(item) {
      let misses = 0;
      const key = 'answer' + step;
      const box = app.querySelector('.activity');
      box.innerHTML = '<form class="guess"><label for="guess">' + prose(item.label || 'It will print') + '</label><div><input id="guess" name="guess" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" value="' + esc(savedAnswer(key)) + '"><button class="btn big">Check answer</button></div></form>';
      box.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const typed = event.target.guess.value.trim();
        savePractice(lesson, key, typed);
        if (!typed) { robotSays('Type your answer first, then check it.', 'idle'); return; }
        const answer = plainAnswer(typed);
        if (item.accept.some(option => plainAnswer(option) === answer)) {
          robotScreen(item.reveal ?? item.accept[0]);
          passStep(item.win);
          return;
        }
        misses += 1;
        const hint = (item.hints || []).find(([pattern]) => pattern.test(answer));
        robotScreen('');
        if (misses < 3) { robotSays(hint ? hint[1] : item.miss, 'oops'); return; }
        robotScreen(item.reveal ?? item.accept[0]);
        passStep('It’s ' + item.accept[0] + '. ' + item.win.replace(/^(Yes|Right|Correct|Exactly)[.!,]?\s*/, ''), 'think');
      };
    }
  },

  pick: {
    text: () => '',
    desk: item => exhibit(item.show) + '<div class="rounds"></div>' + robot({ says: item.says || 'Pick the answer you’d defend out loud.' }),
    start(item) {
      const rounds = app.querySelector('.rounds');
      const addRound = index => {
        const round = item.rounds[index];
        const field = document.createElement('fieldset');
        field.className = 'round';
        field.innerHTML = '<legend>' + prose(round.q) + '</legend>' + (round.show ? exhibit(round.show) : '') + round.options.map((option, i) =>
          '<button type="button" class="option" data-option="' + i + '"><span class="mark" aria-hidden="true"></span><span>' + prose(option[0]) + '</span></button>').join('');
        rounds.append(field);
        field.onclick = event => {
          const button = event.target.closest('[data-option]');
          if (!button || button.disabled) return;
          const [, why, right] = round.options[Number(button.dataset.option)];
          button.classList.add(right ? 'right' : 'wrong');
          button.lastChild.insertAdjacentHTML('beforeend', '<span class="reason">' + prose(why) + '</span>');
          if (!right) { button.disabled = true; robotSays(why, 'oops'); return; }
          field.querySelectorAll('button').forEach(other => { other.disabled = true; });
          button.setAttribute('aria-label', 'Correct answer: ' + button.innerText);
          if (index + 1 < item.rounds.length) {
            robotSays(why, 'happy');
            addRound(index + 1).querySelector('button').focus({ preventScroll: true });
            rounds.lastChild.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
          } else {
            passStep(why);
          }
        };
        return field;
      };
      addRound(0);
    }
  },

  sort: {
    text: () => '',
    desk: item => exhibit(item.show) + '<form class="sorter">' + shuffled(item.items).map(i =>
      '<fieldset class="sort-row" data-item="' + i + '"><legend>' + prose(item.items[i][0]) + '</legend><div class="choices">' + item.groups.map((group, g) =>
        '<label><input type="radio" name="item' + i + '" value="' + g + '"><span>' + esc(group) + '</span></label>').join('') + '</div><p class="why" hidden></p></fieldset>').join('') +
      '<button class="btn big">Check my answers</button></form>' + robot({ says: item.says || 'Sort every line, then check them together.' }),
    start(item) {
      const form = app.querySelector('.sorter');
      form.onchange = ({ target }) => {
        const row = target.closest('.sort-row');
        row.classList.remove('right', 'wrong');
        row.querySelector('.why').hidden = true;
      };
      form.onsubmit = event => {
        event.preventDefault();
        let blank = 0;
        let wrong = 0;
        form.querySelectorAll('.sort-row').forEach(row => {
          const [, group, why] = item.items[Number(row.dataset.item)];
          const chosen = row.querySelector('input:checked');
          if (!chosen) { blank += 1; return; }
          const right = Number(chosen.value) === group;
          if (!right) wrong += 1;
          row.classList.toggle('right', right);
          row.classList.toggle('wrong', !right);
          const note = row.querySelector('.why');
          note.hidden = false;
          note.innerHTML = '<b>' + (right ? 'Right.' : 'Look again.') + '</b> ' + prose(why);
        });
        if (blank) robotSays('Choose an answer for every line. ' + (blank === 1 ? 'One is' : blank + ' are') + ' still empty.', 'think');
        else if (wrong) robotSays((wrong === 1 ? 'One needs' : wrong + ' need') + ' another look. I’ve marked ' + (wrong === 1 ? 'it' : 'them') + ' and said why.', 'oops');
        else passStep(item.win);
      };
    }
  },

  order: {
    text: () => '',
    desk: item => exhibit(item.show) + '<ol class="orderer' + (item.lang ? ' is-code' : '') + '"></ol><button class="btn big" type="button" data-check-order>Check the order</button>' + robot({ says: item.says || 'Use the arrows to move each line into place.' }),
    start(item) {
      const list = app.querySelector('.orderer');
      const textOf = entry => Array.isArray(entry) ? entry[0] : entry;
      let current = shuffled(item.items);
      const draw = firstWrong => {
        list.innerHTML = current.map((id, place) => '<li class="' + (firstWrong === undefined ? '' : place < firstWrong ? 'right' : place === firstWrong ? 'wrong' : '') + '"><span class="order-text">' + (item.lang ? '<code>' + highlight(textOf(item.items[id]), item.lang) + '</code>' : prose(textOf(item.items[id]))) + '</span><span class="movers">' +
          '<button type="button" data-move="-1" data-place="' + place + '" aria-label="Move up: ' + esc(speech(textOf(item.items[id])).trim()) + '"' + (place === 0 ? ' disabled' : '') + '>' + icon('up') + '</button>' +
          '<button type="button" data-move="1" data-place="' + place + '" aria-label="Move down: ' + esc(speech(textOf(item.items[id])).trim()) + '"' + (place === current.length - 1 ? ' disabled' : '') + '>' + icon('down') + '</button></span></li>').join('');
      };
      list.onclick = event => {
        const button = event.target.closest('[data-move]');
        if (!button) return;
        const place = Number(button.dataset.place);
        const move = Number(button.dataset.move);
        const target = place + move;
        [current[place], current[target]] = [current[target], current[place]];
        draw();
        const again = list.querySelector('[data-move="' + move + '"][data-place="' + target + '"]');
        (again.disabled ? list.querySelector('[data-move="' + -move + '"][data-place="' + target + '"]') : again).focus();
      };
      app.querySelector('[data-check-order]').onclick = () => {
        // Lines with identical text are interchangeable.
        const firstWrong = current.findIndex((id, place) => textOf(item.items[id]) !== textOf(item.items[place]));
        draw(firstWrong === -1 ? current.length : firstWrong);
        if (firstWrong === -1) { robotScreen(item.reveal || ''); passStep(item.win); return; }
        const expected = item.items[firstWrong];
        robotSays((firstWrong ? 'The first ' + (firstWrong === 1 ? 'line is' : firstWrong + ' are') + ' right. ' : '') + 'Look at number ' + (firstWrong + 1) + '. ' + (Array.isArray(expected) ? expected[1] : item.miss), 'oops');
      };
      draw();
    }
  },

  bits: {
    text: () => '',
    desk: item => '<div class="bits" role="group" aria-label="Eight bits"></div><p class="bit-sum" role="status"></p>' + robot({ says: item.says }),
    start(item) {
      let target = 0;
      let bits = Array(8).fill(0);
      const draw = () => {
        const lit = bits.map((bit, i) => bit ? 2 ** (7 - i) : 0).filter(Boolean);
        const sum = lit.reduce((total, value) => total + value, 0);
        app.querySelector('.bits').innerHTML = bits.map((bit, i) => '<button type="button" data-bit="' + i + '" aria-pressed="' + Boolean(bit) + '" aria-label="' + 2 ** (7 - i) + '"><small>' + 2 ** (7 - i) + '</small><b>' + bit + '</b></button>').join('');
        app.querySelector('.bit-sum').innerHTML = 'Make <b>' + item.targets[target] + '</b>. ' + (lit.length ? lit.join(' + ') + (lit.length > 1 ? ' = ' + sum : '') : 'All bits are off, so this is 0.');
        return sum;
      };
      app.querySelector('.bits').onclick = event => {
        const button = event.target.closest('[data-bit]');
        if (!button) return;
        const index = Number(button.dataset.bit);
        bits[index] = 1 - bits[index];
        const sum = draw();
        app.querySelector('[data-bit="' + index + '"]').focus();
        const goal = item.targets[target];
        if (sum !== goal) { robotSays(sum > goal ? sum + ' is too big. Switch something off.' : sum + ' so far. You need ' + (goal - sum) + ' more.', 'think'); return; }
        robotScreen(goal + ' = ' + bits.join(''));
        if (target + 1 === item.targets.length) { passStep(item.win); return; }
        target += 1;
        robotSays('That’s ' + goal + '. Now change as few bits as you can to make ' + item.targets[target] + '.', 'happy');
        draw();
        app.querySelector('[data-bit="' + index + '"]').focus();
      };
      draw();
    }
  },

  code: {
    text: item => '<ul class="checks">' + item.checks.map(({ text }, i) => '<li data-check="' + i + '"><span class="tick">' + icon('check') + '</span><span>' + prose(text) + '</span><span class="sr" data-state>Not done yet</span></li>').join('') + '</ul>',
    desk: item => exhibit(item.show) + '<div class="code editable"><div class="code-stack"><pre class="code-view" aria-hidden="true"><code></code></pre>' +
      '<textarea id="editor-code" aria-label="Your ' + languageNames[item.lang] + ' program" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div>' +
      '<div class="code-actions"><button class="link" type="button" data-reset>Start over</button><span class="keys">Ctrl + Enter runs it</span><button class="btn" type="button" data-run>Run program</button></div></div>' + robot({ says: item.says || 'Ready when you are.' }),
    start(item) {
      const key = 'code' + step;
      const input = app.querySelector('#editor-code');
      const view = app.querySelector('.editable .code-view');
      const button = app.querySelector('[data-run]');
      const label = item.lang === 'sql' ? 'Run query' : 'Run program';
      const draw = (line = 0) => {
        view.firstChild.innerHTML = codeLines(input.value, item.lang, line, 'error');
        input.style.height = view.firstChild.offsetHeight + 40 + 'px';
      };
      const save = () => savePractice(lesson, key, input.value);
      input.value = savedAnswer(key) || item.start;
      input.addEventListener('input', () => { draw(); save(); });
      input.addEventListener('scroll', () => { view.scrollLeft = input.scrollLeft; });
      input.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) { execute(); return; }
        // Keep the indentation of the current line, one level deeper after an opening.
        const before = input.value.slice(0, input.selectionStart).split('\n').at(-1);
        const deeper = (item.lang === 'python' && /:\s*(#.*)?$/.test(before)) || /[{[(]$/.test(before.trimEnd());
        input.setRangeText('\n' + /^\s*/.exec(before)[0] + (deeper ? (item.lang === 'python' ? '    ' : '  ') : ''), input.selectionStart, input.selectionEnd, 'end');
        draw();
        save();
      });
      button.textContent = label;
      button.onclick = execute;
      app.querySelector('[data-reset]').onclick = () => {
        input.value = item.start;
        draw();
        save();
        robotScreen('');
        robotSays('Back to the starting code.', 'idle');
        input.focus();
      };
      wireHints(item);
      draw();

      async function execute() {
        if (button.disabled) return;
        const ticket = ++runTicket;
        const source = input.value;
        const fetching = runner.needsDownload(item.lang) && runner.download(item.lang);
        button.disabled = true;
        button.textContent = fetching ? 'Loading ' + fetching.name : 'Running';
        draw();
        robotScreen('');
        robotSays(fetching ? 'Fetching ' + fetching.name + ' for you. It’s a one-time download of about ' + fetching.size + '.' : 'Running it now.', 'think');
        let result;
        try {
          result = await runner.run({ ...item, source });
        } catch {
          result = { unavailable: true };
        }
        if (ticket !== runTicket || !input.isConnected) return;
        button.disabled = false;
        button.textContent = label;
        report(result, source);
      }
      function report(result, source) {
        if (result.unavailable) {
          robotSays(runner.download(item.lang).name + ' didn’t load. Check your internet connection, then press ' + label + ' again.', 'oops');
          return;
        }
        if (result.timedOut) {
          robotSays('I stopped it because it ran for 5 seconds without finishing. Look for a loop that never ends.', 'oops');
          return;
        }
        if (result.error) {
          const { text, line } = result.error;
          draw(line);
          robotScreen(result.output + text, 'error');
          robotSays((line ? 'Take a look at line ' + line + '. ' : '') + explainError(result.error), 'oops');
          return;
        }
        robotScreen(result.output || (item.lang === 'sql' ? 'It ran. There are no rows to show.' : ''));
        const facts = lessonFacts(result, source);
        const outcomes = item.checks.map(check => Boolean(check.ok(facts)));
        outcomes.forEach((done, i) => {
          const row = app.querySelector('[data-check="' + i + '"]');
          row.classList.toggle('done', done);
          row.querySelector('[data-state]').textContent = done ? 'Done' : 'Not done yet';
        });
        const failed = outcomes.indexOf(false);
        if (failed !== -1) {
          const { tip } = item.checks[failed];
          robotSays(typeof tip === 'function' ? tip(facts) : tip, 'think');
          return;
        }
        const topic = lessonTopic();
        // Keep the program in Notes & snippets without replacing code the learner saved there.
        if (!topic.code || topic.code === savedAnswer('lessonPassed')) topic.code = source;
        savePractice(lesson, 'lessonPassed', source);
        passStep(item.win, 'party');
        celebrate();
      }
    }
  },

  finish: {
    text: () => {
      const topic = lessonTopic();
      const next = nextLesson();
      const ownComputer = guide(topic);
      return '<dl class="recap">' + lessonPlan().learned.map(([term, meaning]) => '<div><dt>' + prose(term) + '</dt><dd>' + prose(meaning) + '</dd></div>').join('') + '</dl>' +
        '<div class="actions">' + (next ? '<button class="btn big" type="button" data-study="' + next.id + '">Next: ' + esc(next.title) + '</button>' : '') + '<button class="btn outline big" type="button" data-page="0">Back to dashboard</button></div>' +
        '<label class="tickbox"><input type="checkbox" name="lesson-review"' + (topic.status === 2 ? ' checked' : '') + '> Remind me to review this topic</label>' +
        (lesson >= 100 && lesson < 200 ? '' : '<details><summary>Take it further</summary><p>' + esc(topic.task) + '</p><p>' + esc(topic.hint) + '</p></details>') +
        (ownComputer ? '<details><summary>Try it on your own computer</summary>' + ownComputer + '</details>' : '');
    },
    desk: () => {
      const passed = savedAnswer('lessonPassed');
      const last = lessonPlan().steps.findLast(({ kind }) => kind === 'code');
      return (passed && last ? codeBlock(passed.trimEnd(), last.lang) : '') + robot({ says: lessonPlan().bye || 'That’s another one understood.', shows: esc(lessonTopic().title) + '\nunderstood', mood: 'happy' });
    },
    start() {
      app.querySelector('[name="lesson-review"]').onchange = ({ target }) => { lessonTopic().status = target.checked ? 2 : 3; persist(); };
    }
  }
};

// Facts about one run, with small helpers so lesson checks stay readable.
function lessonFacts(result, source) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const output = result.output.trim();
  return {
    ...result,
    source,
    output,
    lines: output.split('\n').map(line => line.trim()),
    prints: text => output.split('\n').some(line => line.trim() === String(text)),
    gives: (probe, expected) => probe in result.probes && same(result.probes[probe], expected),
    has: (name, expected) => same(result.values?.[name], expected)
  };
}
function wireHints(item) {
  let shown = 0;
  const box = app.querySelector('.activity');
  box.innerHTML = '<div class="hints" role="status"></div><button class="btn outline big" type="button" data-hint>Show a hint</button>';
  const button = box.querySelector('[data-hint]');
  button.onclick = () => {
    if (shown < item.hints.length) {
      box.querySelector('.hints').insertAdjacentHTML('beforeend', '<p>' + prose(item.hints[shown]) + '</p>');
    } else {
      box.querySelector('.hints').insertAdjacentHTML('beforeend', '<p>Here’s one way to do it. Type it in yourself, it sticks better.</p>' + codeBlock(item.solution, item.lang));
      button.hidden = true;
    }
    shown += 1;
    button.textContent = shown < item.hints.length ? 'Show another hint' : 'Show a solution';
  };
}
function nextLesson() {
  const open = topics.filter(topic => lessonPlans[topic.id] && topic.id !== lesson && topic.status !== 3);
  const here = lessonTopic();
  return open.find(topic => topic.a === here.a && topic.id > lesson) || open.find(topic => topic.a === here.a) || open[0];
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function showStep(next, moveFocus = true) {
  step = next;
  runTicket += 1;
  const item = lessonStepsOf(lesson)[step];
  const kind = stepKinds[item.kind];
  const finishing = item.kind === 'finish';
  const title = finishing ? lessonPlan().done : item.title;
  const lead = finishing ? 'This topic now counts as understood.' + (savedAnswer('lessonPassed') ? ' Your program is saved in Notes & snippets.' : '') : item.text;
  const last = step === lessonPlan().steps.length - 1;
  app.innerHTML = '<div class="lesson"><div class="lesson-bar"><button class="link" type="button" data-leave>' + icon('back') + 'Leave lesson</button><p class="lesson-name">' + esc(lessonTopic().title) + '</p><ol class="steps" aria-label="Lesson steps"></ol></div>' +
    '<div class="lesson-text"><h1 tabindex="-1">' + prose(title) + '</h1><p class="lead">' + prose(lead) + '</p>' + kind.text(item) + '</div>' +
    '<div class="lesson-desk">' + kind.desk(item) + '</div>' +
    '<div class="lesson-go"><div class="activity"></div>' + (finishing ? '' : '<button class="btn big" type="button" data-next' + (furthestStep() > step ? '' : ' hidden') + '>' + (last ? 'Finish lesson' : 'Continue') + '</button>') + '</div>' +
    '<details class="lesson-notes"' + (finishing ? ' open' : '') + '><summary>My notes</summary><textarea aria-label="Notes for this topic" placeholder="' + (finishing ? 'What would you tell a friend about this?' : 'Anything worth remembering') + '">' + esc(lessonTopic().notes) + '</textarea></details></div>';
  drawSteps();
  kind.start(item);
  app.querySelector('.lesson-notes textarea').oninput = ({ target }) => { lessonTopic().notes = target.value; persist(); };
  app.querySelector('.steps').onclick = event => {
    const button = event.target.closest('[data-step]');
    if (button && !button.disabled) showStep(Number(button.dataset.step));
  };
  const advance = app.querySelector('[data-next]');
  if (advance) advance.onclick = () => showStep(step + 1);
  window.scrollTo(0, 0);
  if (moveFocus) app.querySelector('h1').focus({ preventScroll: true });
}
function openLesson() {
  // Start fetching the language early so it is usually ready by the first coding step.
  const code = lessonPlan().steps.find(({ kind }) => kind === 'code');
  if (code) runner.warm(code.lang).catch(() => {});
  showStep(furthestStep());
}
