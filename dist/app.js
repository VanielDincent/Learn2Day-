const areas=['Software Engineering','Cybersecurity','IT Fundamentals'],types=['Foundational concept','Guided debugging','Hands-on lab','Practical exercise','Career project'],states=['Not started','Learning','Needs review','Understood'],levels=['Beginner','Intermediate'];
const seed=[
['Variables & data types',0,0,'A variable gives a value a name. Its type determines which operations make sense.','Predict the results of 2 + 3 and "2" + "3" in JavaScript. Explain the difference.','Inspect each operand with typeof before adding it.'],
['Trace a loop',0,1,'A loop repeats its body while its condition holds.','Trace i = 0 through i <= 3. Change the condition so the loop runs exactly three times.','List the value of i before each iteration.'],
['Test a small function',0,2,'A test compares observed behavior with an expectation.','Write a function that totals a list. Test an empty list, one value, and several values.','Write the expected totals before running your tests.'],
['Design a service log',0,4,'A service record links a vehicle, a date, mileage, and maintenance details.','Build a small service log with add and list operations. Document your data model and one test.','Start with one vehicle and two service records.'],
['Access control basics',1,0,'Authorization defines what an identified user may do.','Map read and edit permissions for a student and an instructor in a course portal.','Consider who should be allowed to change grades.'],
['Review sample audit logs',1,2,'Audit logs record events with a time, actor, and outcome.','Create five fictional login records. Group failures by account and explain what the data supports.','Separate observations from hypotheses.'],
['Build a permissions matrix',1,3,'Least privilege limits each role to the access it needs.','Create a role-by-action table for a student help desk. Explain one restricted action.','Distinguish viewing a ticket from closing it.'],
['Document a security review',1,4,'A review connects observations to practical improvements.','Review your sample permissions matrix and write a one-page report with two improvements.','Identify who owns each improvement.'],
['How networks connect',2,0,'Devices use IP addresses to identify destinations. DNS maps names to addresses.','Sketch the steps from entering a domain name to contacting a web server.','Start with the name lookup.'],
['Trace a support ticket',2,1,'Troubleshooting isolates a cause by changing one variable at a time.','A single laptop cannot print. Write three checks in order and describe what each result tells you.','First establish whether another device can print.'],
['Inventory a workstation',2,2,'An inventory records hardware, software, and configuration.','Record your OS, RAM, storage capacity, and free space. Identify one potential bottleneck.','Compare capacity with current use.'],
['Create a support runbook',2,4,'A runbook makes a repeatable task easier to verify.','Write a printer troubleshooting runbook with decision points and a final verification step.','Give each check an observable outcome.']];
const starterTopics=seed.map(([title,a,t,concept,task,hint],i)=>({id:i+1,title,a,t,concept,task,hint,level:t===4?1:0,status:0,notes:'',code:''}));
const curriculumTopics=[
 ...languages.map(([name,tool,file,code,run,syntax],i)=>({id:100+i,title:name+' first program',a:0,t:0,level:0,concept:syntax,task:'Change the bonus from 2 to 5. Predict the new total before running again. Then adapt the calculation to a subject you care about.',hint:'Read the two inputs separately before evaluating the sum.'})),
 ...courses.map(([stage,num,name,a,title,task,hint],i)=>({id:200+i,title,a,t:i===courses.length-1?4:3,level:stage===2?0:1,concept:num+' · '+name,task,hint}))
];
function loadTopics() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem('l2d-topics'));
  } catch {
    saved = [];
  }
  const byId = new Map();
  const inRange = (value, labels) => Number.isInteger(value) && value >= 0 && value < labels.length;
  for (const entry of Array.isArray(saved) ? saved : []) {
    if (!entry || !Number.isSafeInteger(entry.id) || entry.id <= 0 ||
        !inRange(entry.a, areas) || !inRange(entry.t, types) ||
        !inRange(entry.level, levels) || !inRange(entry.status, states)) continue;
    const {id, a, t, level, status} = entry;
    const topic = {id, a, t, level, status};
    for (const key of ['title', 'concept', 'task', 'hint', 'notes', 'code']) {
      topic[key] = typeof entry[key] === 'string' ? entry[key] : '';
    }
    topic.practice = {};
    for (const [key, value] of Object.entries(entry.practice || {})) {
      if (typeof value === 'string' && /^(draft|lessonStep|lessonPassed|(code|answer)\d)$/.test(key)) topic.practice[key] = value;
    }
    // Drafts written before the topic had a full lesson move into its notes.
    if (lessonPlans[id] && topic.practice.draft) {
      topic.notes = [topic.notes, topic.practice.draft].filter(Boolean).join('\n\n');
      delete topic.practice.draft;
    }
    byId.set(id, topic);
  }
  for (const topic of [...starterTopics, ...curriculumTopics]) {
    if (!byId.has(topic.id)) byId.set(topic.id, {...topic, status:0, notes:'', code:''});
  }
  return Array.from(byId.values());
}
let topics = loadTopics();
const pages = ['Dashboard', 'Learning paths', 'Topic library', 'Notes & snippets', 'Project portfolio', 'Progress'];
const shortNames = ['Home', 'Paths', 'Library', 'Notes', 'Projects', 'Progress'];
const routes = ['dashboard', 'paths', 'library', 'notes', 'portfolio', 'progress'];
const subtitles = ['', 'Start with one language, then work down the course roadmap.', 'Every topic in one place.', 'Notes and programs from your lessons are kept here.', 'Bigger pieces of work that show what you can do.', 'Each dot is a topic. It lights up when you understand it.'];
const pathNotes = ['Write programs, trace them and find the bugs.', 'Decide who gets in, and read what the logs say.', 'Work out why the network, laptop or printer won’t behave.'];
const navIcons = ['grid', 'path', 'book', 'note', 'case', 'chart'];
const areaIcons = ['code', 'shield', 'screen'];
const icons = {grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',path:'M5 5h10a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h10',book:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15',note:'M5 3h14v18H5z M8 8h8 M8 12h8',case:'M3 7h18v13H3z M8 7V4h8v3 M3 12q9 5 18 0',chart:'M4 20V14 M10 20V9 M16 20V4',code:'m8 7-5 5 5 5 m8-10 5 5-5 5 m-3-13-3 20',shield:'m12 2 8 3v6q0 6-8 11-8-5-8-11V5z',screen:'M2 4h20v13H2z M12 17v4 M7 21h10',check:'m5 12 5 5 9-11',back:'M19 12H5 m6-6-6 6 6 6',up:'M12 19V5 m-6 6 6-6 6 6',down:'M12 5v14 m-6-6 6 6 6-6'};
const icon = k => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + icons[k] + '"/></svg>';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const persist = () => localStorage.setItem('l2d-topics', JSON.stringify(topics));
const app = document.querySelector('#app');
const dlg = document.querySelector('dialog');

/* Where you are. The address records the page, filters and open lesson, so Back and refresh work. */

let page = 0;
let area = '';
let kind = '';
let status = '';
let openId = 0;
let opener = '';
const slugs = new Map([...starterTopics, ...curriculumTopics].map(topic =>
  [topic.id, topic.title.toLowerCase().replace('#', 'sharp').replace('++', 'plusplus').replace(/[^a-z0-9]+/g, '-')]));

function routeHash() {
  if (lesson) return '#/lesson/' + slugs.get(lesson);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ area, kind, status, topic: openId || '' })) {
    if (value !== '') params.set(key, value);
  }
  const query = params.toString();
  return '#/' + routes[page] + (query ? '?' + query : '');
}
function readRoute() {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const [name, slug] = path.split('/');
  const params = new URLSearchParams(query);
  const pick = (key, labels) => /^\d$/.test(params.get(key)) && labels[params.get(key)] ? params.get(key) : '';
  lesson = name === 'lesson' ? [...slugs.keys()].find(id => slugs.get(id) === slug) || 0 : 0;
  page = Math.max(0, routes.indexOf(name));
  area = pick('area', areas);
  kind = pick('kind', types);
  status = pick('status', states);
  openId = Number(params.get('topic')) || 0;
}
// Draws whatever the address says. Used on load and for the browser's Back and Forward buttons.
function showRoute() {
  readRoute();
  if (lesson) { if (dlg.open) dlg.close(); render(); return; }
  const topic = topics.find(t => t.id === openId && !lessonPlans[t.id]);
  if (!topic) openId = 0;
  render();
  if (topic) study(topic);
  else if (history.state?.dialog === 'add') edit();
  else {
    if (dlg.open) dlg.close();
    if (opener) app.querySelector(opener)?.focus({ preventScroll: true });
    opener = '';
  }
}
function go(p, a = '') {
  page = p; area = a; kind = ''; status = ''; openId = 0; lesson = 0; opener = '';
  visit(null);
  render();
  window.scrollTo(0, 0);
}
// Adds the current place to the browser history. A finished dialog is replaced, not kept.
function visit(state) {
  const hash = routeHash();
  if (history.state?.dialog && !state?.dialog) history.replaceState(state, '', hash);
  else if (hash !== location.hash || state?.dialog) history.pushState(state, '', hash);
}
function openTopic(id) {
  if (lessonPlans[id]) {
    // Moving on to the next lesson keeps one history entry, so Back still leaves the lessons.
    const fromLesson = Boolean(lesson);
    lesson = id; openId = 0; opener = '[data-study="' + id + '"]';
    if (fromLesson) history.replaceState(history.state, '', routeHash());
    else visit({ inApp: true });
    render();
    return;
  }
  openId = id;
  opener = '[data-study="' + id + '"]';
  visit({ dialog: 'topic' });
  study(topics.find(topic => topic.id === id));
}
function addTopic() {
  opener = '[data-edit]';
  visit({ dialog: 'add' });
  edit();
}

/* Pages */

const builtInTopic = id => id in lessonPlans;
const activeLesson = topic => topic.status === 1 && builtInTopic(topic.id);
const understood = list => list.filter(topic => topic.status === 3).length;
function lessonKind(id) {
  if (!builtInTopic(id)) return 'Your own topic';
  const code = lessonPlans[id].steps.find(item => item.kind === 'code');
  return code ? 'Write ' + languageNames[code.lang] : 'Interactive';
}
function row(t, note) {
  const total = builtInTopic(t.id) ? lessonPlans[t.id].steps.length : 0;
  const state = activeLesson(t) && furthestStep(t.id) ? 'Step ' + (furthestStep(t.id) + 1) + ' of ' + (total + 1) : states[t.status];
  return '<button class="row tone' + t.a + '" data-study="' + t.id + '"><span class="badge">' + icon(areaIcons[t.a]) + '</span><span class="row-text"><strong>' + esc(t.title) + '</strong><span class="meta"><span>' + esc(note || lessonKind(t.id)) + '</span><span>' + levels[t.level] + '</span></span></span><span class="state state' + t.status + '">' + state + '</span></button>';
}
function dots(list) {
  return '<span class="dots" aria-hidden="true">' + list.map(topic => '<i class="state' + topic.status + '"></i>').join('') + '</span>';
}
function cards() {
  return '<div class="paths">' + areas.map((name, i) => {
    const list = topics.filter(topic => topic.a === i);
    return '<button class="path tone' + i + '" data-page="2" data-area="' + i + '"><span class="badge">' + icon(areaIcons[i]) + '</span><strong>' + name + '</strong><span class="path-note">' + pathNotes[i] + '</span>' + dots(list) + '<span class="path-count">' + understood(list) + ' of ' + list.length + ' understood</span></button>';
  }).join('') + '</div>';
}
// Each tile shows how that language prints, which is the first thing you learn in it.
const printStyles = ['print(10)', 'console.log(10)', 'let x: number', 'println(10)', 'WriteLine(10)', 'SELECT 10', 'cout << 10'];
function languageTiles() {
  return '<div class="languages">' + languages.map(([name], i) => {
    const topic = topics.find(t => t.id === 100 + i);
    const real = lessonPlans[100 + i].steps.some(item => item.kind === 'code');
    return '<button class="language' + (real ? ' runs' : '') + '" data-study="' + (100 + i) + '"><code>' + esc(printStyles[i]) + '</code><strong>' + name + '</strong><span class="meta">' + (topic.status === 3 ? 'Understood' : topic.status === 1 ? 'In progress' : real ? 'Runs right here' : 'Read and predict') + '</span></button>';
  }).join('') + '</div>';
}
function progress() {
  const done = understood(topics);
  return '<div class="progress"><p class="big"><b>' + done + '</b> of ' + topics.length + ' topics understood</p>' +
    areas.map((name, i) => { const list = topics.filter(topic => topic.a === i); return '<div class="progress-row tone' + i + '"><strong>' + name + '</strong>' + dots(list) + '<span class="meta">' + understood(list) + ' of ' + list.length + '</span></div>'; }).join('') + '</div>';
}
function opts(arr, val) {
  return arr.map((v, i) => '<option value="' + i + '"' + (String(i) === String(val) ? ' selected' : '') + '>' + v + '</option>').join('');
}
function dashboard() {
  const python = topics.find(topic => topic.id === 100);
  const current = topics.find(activeLesson) || (python.status === 3 ? topics.find(topic => builtInTopic(topic.id) && topic.status !== 3) : python);
  const queue = topics.filter(topic => builtInTopic(topic.id) && topic.status !== 3 && topic !== current && topic.id < 100).slice(0, 4);
  let hero;
  if (current) {
    const at = furthestStep(current.id);
    const total = lessonPlans[current.id].steps.length + 1;
    hero = '<h1>' + esc(lessonPlans[current.id].goal) + '</h1><p>' + (current.status === 1 && at ? 'You’re on step ' + (at + 1) + ' of ' + total + ' in ' + esc(current.title) + '.' : lessonKind(current.id).startsWith('Write') ? 'Real code, running right here in your browser. There’s nothing to install.' : total + ' short steps, with feedback on every answer.') + '</p><button class="btn big" data-study="' + current.id + '">' + (current.status === 1 ? 'Continue lesson' : 'Start lesson') + '</button>';
  } else {
    hero = '<h1>You’ve understood every topic</h1><p>Go back to any lesson, or add a topic of your own.</p><button class="btn big" data-page="2">Open the library</button>';
  }
  return '<div class="hero"><div class="hero-text">' + hero + '</div>' + robot({ decorative: true, mood: 'happy', extra: greeted ? '' : 'greets', shows: '<span class="typed">print("hello, world")</span>\n<span class="answer">hello, world</span>' }) + '</div>' +
    '<div class="bar"><h2>Pick a language</h2><button class="link" data-page="1">See the full roadmap</button></div>' + languageTiles() +
    '<div class="bar"><h2>Learning paths</h2><button class="link" data-page="5">' + understood(topics) + ' of ' + topics.length + ' understood</button></div>' + cards() +
    (queue.length ? '<div class="bar"><h2>Up next</h2><button class="link" data-page="2">Open the library</button></div><div class="rows">' + queue.map(topic => row(topic)).join('') + '</div>' : '');
}
function listPage() {
  const filters = [['Skill area', areas, area, 'area', 'skill areas'], ...(page === 2 ? [['Content type', types, kind, 'kind', 'content types']] : []), ['Status', states, status, 'status', 'statuses']];
  const list = topics.filter(t => (area === '' || t.a == area) && (kind === '' || t.t == kind) && (status === '' || t.status == status) && (page !== 4 || t.t === 4) && (page !== 3 || t.notes || t.code));
  const empty = page === 3 && area === '' && status === '' ? 'Nothing here yet. Finish a coding lesson or write a note, and it will show up.' : 'No topics match those filters.';
  return '<div class="filters">' + filters.map(([label, labels, value, key, plural]) => '<select aria-label="' + label + '" data-filter="' + key + '"><option value="">All ' + plural + '</option>' + opts(labels, value) + '</select>').join('') + '</div><div class="rows">' +
    (list.map(t => row(t) + (page === 3 ? '<div class="saved">' + (t.notes ? '<p>' + esc(t.notes) + '</p>' : '') + (t.code ? '<pre>' + esc(t.code) + '</pre>' : '') + '</div>' : '')).join('') || '<p class="empty">' + empty + '</p>') + '</div>';
}
function roadmap() {
  const entry = (id, note) => row(topics.find(t => t.id === id), note);
  return '<div class="actions path-actions"><a class="btn outline" href="#programming-i">Programming I</a><button class="btn outline" data-study="5">First cybersecurity lesson</button><button class="btn outline" data-study="9">First IT lesson</button></div>' +
    '<div class="bar" id="programming-i"><h2>Programming I</h2><span class="meta">CSCI 1010 / 1011</span></div>' + languageTiles() +
    [2, 3, 4].map(stage => '<div class="bar"><h2>' + ['Build fluency', 'Apply foundations', 'Advanced practice'][stage - 2] + '</h2></div><div class="rows">' + courses.map(([rank, num, name], i) => rank === stage ? entry(200 + i, name + ', ' + num) : '').join('') + '</div>').join('') +
    '<div class="bar"><h2>Browse by skill area</h2></div>' + cards();
}
let greeted = false;
function render() {
  document.body.classList.toggle('in-lesson', Boolean(lesson));
  document.title = (lesson ? topics.find(t => t.id === lesson).title : pages[page]) + ' | Learn2Day!';
  if (lesson) { openLesson(); return; }
  document.querySelector('aside').dataset.room = String(page);
  document.querySelector('nav').innerHTML = pages.map((name, i) => '<button' + (i === page ? ' class="active" aria-current="page"' : '') + ' data-page="' + i + '">' + icon(navIcons[i]) + '<span class="long">' + name + '</span><span class="short">' + shortNames[i] + '</span></button>').join('');
  if (page === 0) {
    app.innerHTML = dashboard();
    greeted = true;
    return;
  }
  const review = topics.filter(t => t.status === 2);
  app.innerHTML = '<div class="heading"><div><h1>' + pages[page] + '</h1><p>' + subtitles[page] + '</p></div>' + (page === 2 || page === 4 ? '<button class="btn outline" data-edit>Add topic</button>' : '') + '</div>' +
    (page === 1 ? roadmap() : page === 5 ? progress() + '<div class="bar"><h2>To review</h2></div><div class="rows">' + (review.map(t => row(t)).join('') || '<p class="empty">Nothing to review. You can set a reminder at the end of any lesson.</p>') + '</div>' : listPage());
}

/* Topics that learners add themselves open in a dialog. */

function modal(body) {
  dlg.innerHTML = body;
  if (!dlg.open) dlg.showModal();
}
function topbar(title) {
  return '<div class="line"><h2>' + esc(title) + '</h2><button aria-label="Close" class="close" data-close>×</button></div>';
}
function study(t) {
  modal(topbar(t.title) + '<div class="detail"><p>' + esc(t.concept) + '</p></div>' + practicePanel(t) + '<form id="session"><label>Notes<textarea name="notes" placeholder="What did you try? What changed?">' + esc(t.notes) + '</textarea></label><label>Code<textarea name="code" spellcheck="false" placeholder="Keep a program or its output here">' + esc(t.code) + '</textarea></label><label>Understanding<select name="status">' + opts(states, t.status) + '</select></label><p class="meta">Everything here saves as you type.</p><div class="actions"><button class="btn">Done</button><button type="button" class="btn outline" id="editTopic">Edit topic</button><button type="button" class="btn outline" id="deleteTopic">Delete topic</button></div></form>');
  session.oninput = () => {
    const form = new FormData(session);
    Object.assign(t, { notes: form.get('notes'), code: form.get('code'), status: Number(form.get('status')) });
    persist();
  };
  session.onsubmit = event => { event.preventDefault(); dlg.close(); };
  editTopic.onclick = () => edit(t);
  deleteTopic.onclick = () => askToDelete(t);
}
function askToDelete(t) {
  modal(topbar('Delete this topic?') + '<p>“' + esc(t.title) + '” and its notes, code and practice will be removed from this browser. You can’t undo this.</p><div class="actions"><button class="btn" id="keepTopic">Keep topic</button><button class="btn outline" id="confirmDelete">Delete topic</button></div>');
  keepTopic.focus();
  keepTopic.onclick = () => study(t);
  confirmDelete.onclick = () => {
    topics = topics.filter(topic => topic !== t);
    persist();
    dlg.close();
  };
}
function edit(t) {
  const entry = t || { a: Number(area) || 0, t: page === 4 ? 4 : 0, level: 0 };
  modal(topbar(t ? 'Edit topic' : 'Add topic') + '<form id="editor"><label>Topic title<input required maxlength="100" name="title" value="' + esc(entry.title) + '"></label>' + [['Skill area', 'a', areas], ['Content type', 't', types], ['Level', 'level', levels]].map(([label, key, labels]) => '<label>' + label + '<select name="' + key + '">' + opts(labels, entry[key]) + '</select></label>').join('') + [['Concept', 'concept'], ['Practice prompt', 'task'], ['Hint', 'hint']].map(([label, key]) => '<label>' + label + '<textarea required name="' + key + '">' + esc(entry[key]) + '</textarea></label>').join('') + '<button class="btn">Save topic</button></form>');
  editor.onsubmit = event => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(editor));
    for (const key of ['a', 't', 'level']) form[key] = Number(form[key]);
    if (t) {
      Object.assign(t, form);
      persist();
      dlg.close();
      return;
    }
    topics.push({ ...form, id: Date.now(), status: 0, notes: '', code: '' });
    persist();
    dlg.close();
    go(2, String(form.a));
  };
}

/* Guides for practising in VS Code */

const workshop = {
  5:['Build an access table','Role = a group of users with shared responsibilities. Permission = an action a role is allowed to perform.','role,view_own_grade,edit_grade\nstudent,yes,no\ninstructor,yes,yes','Create permissions.csv in VS Code. Type the header row and the two sample rows below.','A comma separates columns. Read across the student row to decide whether that role can edit a grade.','Add a guest row. Set both permissions to no. Check that every row has three fields.'],
  6:['Read a fictional audit log','Event = one recorded action. Outcome = its result. A timestamp records when it occurred.','time,user,outcome\n09:00,alex,failed\n09:01,sam,success\n09:02,alex,failed','Create audit.csv and enter the sample events below. Each line after the header represents one event.','Read the outcome column. For each failed event, add one tally beside its user in your notes.','Check your count against the rows. Add a success for Alex. Explain why the failure count stays the same.'],
  7:['Map help desk permissions','Least privilege means giving a role only the access needed for its job. A matrix is a table of roles and actions.','role,view_own_ticket,close_any_ticket\nstudent,yes,no\nagent,yes,yes','Create helpdesk.csv and type the sample matrix. Match each comma-separated value to its header.','Walk through a student trying to close someone else’s ticket. Find the matching row and column.','Add a visitor role and justify each permission. Record which action you would deny.'],
  9:['Trace a web request','DNS resolves a name to an address. An IP address identifies a network destination. A server responds to a request.','browser → DNS lookup → IP address\nbrowser → web server → response','Create network.md in VS Code. Type the two lines below as a diagram. Each arrow means “next step.”','Annotate the first line with a question: Which address belongs to this name? Label the second line with the page being requested.','Cover the diagram and redraw it. Explain why knowing the address alone does not guarantee the page will load.'],
  10:['Write a printer support ticket','Symptom = what you observe. Hypothesis = a possible cause. Verification = a check that confirms the result.','Check | Observation | Next action\nOther laptop prints? | Yes | Check selected printer','Create ticket.md and type the sample table. A vertical bar separates the three fields.','Use this scenario: a second laptop prints, but the first selected a different printer. Add a row documenting the selected printer.','Add a row for selecting the intended printer and sending one test page. State what you must observe to close the ticket.'],
  11:['Record a workstation inventory','RAM holds active programs and data. Storage keeps files between sessions. Free space is unused storage capacity.','Item,Value,Unit\nRAM,8,GB\nStorage capacity,256,GB\nFree storage,32,GB','Create inventory.csv. Enter the example rows below. Keep quantities and units in separate columns.','Find memory and storage in your computer’s system settings. Replace the sample values with your own, keeping units consistent.','Subtract free space from capacity to estimate used space. Check that free space does not exceed capacity.']
};
const lessons=[
 ['Compare two types','A variable names a value. A string stores text. An integer represents a whole number.','count = 2\nlabel = "2"\nprint(count + 3)\nprint(label + "3")','const count = 2;\nconst label = "2";\nconsole.log(count + 3);\nconsole.log(label + "3");','Quotes make a string. Here + adds numbers or joins two strings.','Predict both lines, then run. Check for 5 and 23. Change both 3s to 4 and predict again.'],
 ['Trace three iterations','A loop repeats instructions. An iteration is one pass through its body.','for i in range(3):\n    print(i)','for (let i = 0; i < 3; i++) {\n  console.log(i);\n}','range(3) starts at zero and stops before three. The colon opens the loop body and indentation groups its statements.','The three loop clauses initialize i, check its limit, and increment it. Braces enclose the repeated statements.','Write the expected sequence first. Check for 0, 1, 2 on separate lines. Change the limit to four and rerun.'],
 ['Test a total function','A function is a named block of code. A parameter receives input. A return value is the result sent to the caller.','def total(values):\n    result = 0\n    for value in values:\n        result += value\n    return result\n\nprint(total([2, 3]))','function total(values) {\n  let result = 0;\n  for (const value of values) {\n    result += value;\n  }\n  return result;\n}\nconsole.log(total([2, 3]));','Square brackets group the input values. += adds each value to the running total. return sends that total back after the loop.','Check that the first run prints 5. Replace [2, 3] with [] and then [7]. Predict and record each result.']
];
function guide(t){
 if(t.id>=100&&t.id<100+languages.length){
 const [name,tool,file,code,run]=languages[t.id-100];
 const commands = {
   Python: 'Windows: py score.py\nmacOS / Linux: python3 score.py',
   'C++': 'Windows with g++: g++ score.cpp -o score.exe\n.\\score.exe\nmacOS / Linux: g++ score.cpp -o score\n./score',
   TypeScript: 'npx tsc score.ts\nnode score.js'
 };
 const setup = {
   'C#': 'Run dotnet new console first. Replace the contents of the generated Program.cs with the sample below.',
   TypeScript: 'In your practice folder, run npm init -y and then npm install --save-dev typescript.',
   SQL: 'Run sqlite3 to start an in-memory database. Enter .read score.sql at the SQLite prompt. Enter .quit to leave SQLite.'
 };
 const definitions = {
   Python: 'A variable is a name for a value. An integer is a whole number.',
   JavaScript: 'A binding associates a name with a value. An expression evaluates to a value.',
   TypeScript: 'A type describes which values a variable can hold. A compiler translates source code.',
   Java: 'A class groups related code. A method is a block of code declared in a class.',
   'C#': 'The .NET SDK contains tools to build and run projects. A console program writes text to a terminal.',
   SQL: 'A row is one record. A column is one named field within a result.',
   'C++': 'A compiler turns source code into a runnable program. An output stream sends data to a destination such as the terminal.'
 };
 return '<section class="workshop"><h3>Build a score calculator</h3><p>'+esc(definitions[name])+'</p><ol>'+
 '<li>Install '+esc(tool)+'. Open a practice folder in VS Code, then choose Terminal → New Terminal. '+esc(setup[name]||'')+'</li>'+
 '<li>Create <code>'+esc(file)+'</code>, type the example, and save.<pre><code>'+esc(code)+'</code></pre><a class="btn outline download" download href="labs/'+encodeURIComponent(name)+'/'+esc(file)+'">Download '+esc(file)+'</a></li>'+
 '<li>'+esc(t.concept)+'</li><li>Run the commands for your environment.<pre><code>'+esc(commands[name]||run)+'</code></pre></li>'+
 '<li>Verify that the output is <code>10</code>. Change the bonus to 5, predict the output, and rerun to check for <code>13</code>.</li></ol>'+
 '<details><summary>Troubleshoot your first run</summary><p>If the command is missing, check that the required tool is installed and reopen the terminal. If the file is missing, confirm the terminal is in the practice folder and check the filename and extension.</p></details></section>';
 }
 if(t.level!==0)return '';
 let w=workshop[t.id],l=t.a===0&&lessons[t.id-1];
 if(!w&&!l)return '';
 let js=localStorage.getItem('l2d-language')==='JavaScript',lang=js?'JavaScript':'Python',file=js?'practice.js':'practice.py';
 let steps=l?['Open a practice folder in VS Code. With '+(js?'Node.js':'Python 3')+' installed, create '+file+'.','Type the example in order and save the file. '+(js?'console.log(...) displays a value.':'print(...) displays a value.'),l.length===7?l[js?5:4]:l[4],'Open Terminal › New Terminal in the practice folder. Run '+(js?'node practice.js':'python practice.py (or python3 practice.py)')+'.',l.at(-1)]:w.slice(3);
 return '<section class="workshop"><h3>'+esc((l||w)[0])+'</h3>'+(l?'<label>Practice language<select data-language-topic="'+t.id+'" >'+['Python','JavaScript'].map(v=>'<option '+(v===lang?'selected':'')+'>'+v+'</option>').join('')+'</select></label>':'')+'<p>'+esc((l||w)[1])+'</p><ol>'+steps.map((s,i)=>'<li>'+esc(s)+(i===(l?1:0)?'<pre><code>'+esc(l?l[js?3:2]:w[2])+'</code></pre>':'')+'</li>').join('')+'</ol></section>';
}

document.addEventListener('click', event => {
  // Links within the page move focus without adding to the browser history.
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor) {
    event.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView();
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if ('page' in data) go(Number(data.page), data.area ?? '');
  if ('study' in data) openTopic(Number(data.study));
  if ('edit' in data) addTopic();
  if ('close' in data) dlg.close();
  if ('leave' in data) {
    if (history.state?.inApp) history.back();
    else go(0);
  }
});
document.addEventListener('change', ({ target }) => {
  if (target.hasAttribute('data-language-topic')) {
    localStorage.setItem('l2d-language', target.value);
    const topic = topics.find(item => item.id === Number(target.dataset.languageTopic));
    target.closest('section').outerHTML = guide(topic);
  }
  if (!target.hasAttribute('data-filter')) return;
  const key = target.dataset.filter;
  if (key === 'area') area = target.value;
  if (key === 'kind') kind = target.value;
  if (key === 'status') status = target.value;
  history.replaceState(history.state, '', routeHash());
  render();
  app.querySelector('[data-filter="' + key + '"]').focus();
});
document.addEventListener('input', ({ target }) => {
  const panel = target.closest('section.practice');
  if (panel && target.name) savePractice(Number(panel.dataset.topic), target.name, target.value);
});
// Closing a dialog steps back over the history entry that opened it.
dlg.addEventListener('close', () => {
  if (history.state?.dialog) history.back();
  else if (openId) { openId = 0; history.replaceState(null, '', routeHash()); showRoute(); }
});
window.addEventListener('popstate', showRoute);
showRoute();
history.replaceState(history.state, '', routeHash());
