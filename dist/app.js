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
    for (const key of ['points','bonus','prediction','draft','step0','step1','step2','step3']) {
      if (typeof entry.practice?.[key] === 'string') topic.practice[key] = entry.practice[key];
    }
    byId.set(id, topic);
  }
  for (const topic of [...starterTopics, ...curriculumTopics]) {
    if (!byId.has(topic.id)) byId.set(topic.id, {...topic, status:0, notes:'', code:''});
  }
  return Array.from(byId.values());
}
let topics = loadTopics();
const pages=['Dashboard','Learning paths','Topic library','Notes & snippets','Project portfolio','Progress'],navIcons=['grid','path','book','note','case','chart'],areaIcons=['code','shield','screen'];
const icons={grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',path:'M5 5h10a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h10',book:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15',note:'M5 3h14v18H5z M8 8h8 M8 12h8',case:'M3 7h18v13H3z M8 7V4h8v3 M3 12q9 5 18 0',chart:'M4 20V14 M10 20V9 M16 20V4',code:'m8 7-5 5 5 5 m8-10 5 5-5 5 m-3-13-3 20',shield:'m12 2 8 3v6q0 6-8 11-8-5-8-11V5z',screen:'M2 4h20v13H2z M12 17v4 M7 21h10'};
const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>',esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),persist=()=>localStorage.setItem('l2d-topics',JSON.stringify(topics));
let page=0,area='',kind='',status='';const app=document.querySelector('#app'),dlg=document.querySelector('dialog');
function go(p,a='',s=''){page=p;area=a;kind='';status=s;render();window.scrollTo(0,0)}
function row(t){return '<button class="row" data-study="'+t.id+'"><span class="badge tone'+t.a+'">'+icon(areaIcons[t.a])+'</span><span><strong>'+esc(t.title)+'</strong><span class="meta">'+types[t.t]+' · '+levels[t.level]+'</span></span><span class="right meta">'+states[t.status]+'</span></button>'}
function cards(){return '<div class="grid">'+areas.map((name,i)=>{let ts=topics.filter(t=>t.a===i),n=ts.filter(t=>t.status===3).length;return '<button class="tile" data-page="2" data-area="'+i+'"><span class="badge tone'+i+'">'+icon(areaIcons[i])+'</span><h3>'+name+'</h3><div class="line meta"><span>'+ts.length+' topics</span><span>'+n+'/'+ts.length+' understood</span></div><div class="track"><b style="width:'+100*n/(ts.length||1)+'%"></b></div></button>'}).join('')+'</div>'}
function progress(){let done=topics.filter(t=>t.status===3).length,p=Math.round(100*done/(topics.length||1));return '<div class="panel progress"><small>OVERALL MASTERY</small><strong>'+p+'%</strong><div class="track"><b style="width:'+p+'%"></b></div>'+levels.map((l,i)=>{let ts=topics.filter(t=>t.level===i);return '<div class="line"><span>'+l+'</span><span>'+ts.filter(t=>t.status===3).length+' / '+ts.length+'</span></div>'}).join('')+'</div>'}
function opts(arr,val){return arr.map((v,i)=>'<option value="'+i+'" '+(String(i)===String(val)?'selected':'')+'>'+v+'</option>').join('')}
function render(){document.querySelector('aside').dataset.room=String(page);document.querySelector('nav').innerHTML=pages.map((n,i)=>'<button class="'+(i===page?'active':'')+'" data-page="'+i+'">'+icon(navIcons[i])+n+'</button>').join('');current.textContent=pages[page];let titles=['Learning dashboard','Learning paths','Topic library','Notes & snippets','Project portfolio','Learning progress'],subs=['Choose a lab, test a prediction, or return to a topic you saved.','Choose a skill area to explore its topics.','Explore concepts, practice skills, and update your learning path.','Revisit the notes and code saved during your sessions.','Build and document projects that demonstrate your skills.','Track your understanding from beginner to intermediate.'];let html='<div class="heading"><div><h1>'+titles[page]+'</h1><p>'+subs[page]+'</p></div><button class="btn outline" data-edit>＋ Add topic</button></div>';let t=topics.find(t=>t.status===1)||topics.find(t=>t.status!==3)||topics[0];
if(page===0){html+='<div class="hero"><h2>'+esc(t.title)+'</h2><p>'+areas[t.a]+' &nbsp;·&nbsp; '+levels[t.level]+'</p><button class="btn" data-study="'+t.id+'">'+(t.status?'Resume topic':'Start learning')+'</button></div><div class="bar"><h2>Learning paths</h2><button class="link" data-page="1">View paths</button></div>'+cards()+'<div class="lower"><div><div class="bar"><h2>Practice queue</h2><button class="link" data-page="2">View library</button></div><div class="panel">'+(topics.filter(t=>t.t>0&&t.status!==3).slice(0,3).map(row).join('')||'<p>All practice complete.</p>')+'</div></div><div><div class="bar"><h2>Your progress</h2></div>'+progress()+'</div></div>'}
if(page===0)html='<div>'+html.replace('<div class="bar"><h2>Learning paths', '<div class="bar"><h2>Course roadmap</h2><button class="btn outline" data-page="1">Explore languages &amp; courses</button></div><p>Start with Programming I and choose your first language.</p><div class="bar"><h2>Learning paths')+'</div>';
if(page===1)html+=roadmap()+cards();if(page===5)html+=progress()+'<div class="bar"><h2>Needs review</h2></div>'+(topics.filter(t=>t.status===2).map(row).join('')||'<p>No topics flagged for review.</p>');
if([2,3,4].includes(page)){html+='<div class="filters">'+[['Skill area',areas,area,'area'],...(page===2?[['Content type',types,kind,'kind']]:[]),['Status',states,status,'status']].map(([label,arr,val,key])=>'<select aria-label="'+label+'" data-filter="'+key+'"><option value="">All '+label.toLowerCase()+'s</option>'+opts(arr,val)+'</select>').join('')+'</div>';let ts=topics.filter(t=>(area===''||t.a==area)&&(kind===''||t.t==kind)&&(status===''||t.status==status)&&(page!==4||t.t===4)&&(page!==3||t.notes||t.code));html+=ts.map(t=>row(t)+(page===3?'<div class="detail"><p>'+esc(t.notes)+'</p><pre style="white-space:pre-wrap">'+esc(t.code)+'</pre></div>':'')).join('')||(page===3?'<p class="empty">Open a topic and save a note or code example to start your notebook.</p>':'<p class="empty">No matching topics.</p>')}app.innerHTML=html}
function modal(body){dlg.innerHTML=body;if(!dlg.open)dlg.showModal()}
function topbar(title){return '<div class="line"><h2>'+esc(title)+'</h2><button aria-label="Close" class="close" data-close>×</button></div>'}
function study(id){let t=topics.find(t=>t.id===id);modal(topbar(t.title)+'<p>'+areas[t.a]+' · '+types[t.t]+'</p><div class="detail"><small>CONCEPT</small><p>'+esc(t.concept)+'</p></div>'+practicePanel(t)+optionalEditor(t)+'<div class="detail"><small>TRY IT YOURSELF</small><p>'+esc(t.task)+'</p></div><details><summary>Show a hint</summary><p>'+esc(t.hint)+'</p></details><form id="session"><label>Notes & reflection<textarea name="notes" placeholder="What did you try? What changed?">'+esc(t.notes)+'</textarea></label><label>Code example<textarea name="code" spellcheck="false" placeholder="Save a snippet or lab output">'+esc(t.code)+'</textarea></label><label>Understanding<select name="status">'+opts(states,t.status)+'</select></label><div class="actions"><button class="btn">Save session</button><button type="button" class="outline btn" id="editTopic">Edit topic</button></div></form>');function save(){let f=new FormData(session);Object.assign(t,{notes:f.get('notes'),code:f.get('code'),status:+f.get('status')});persist();render()}session.onsubmit=e=>{e.preventDefault();save();dlg.close()};editTopic.onclick=()=>{save();edit(t)}}
function edit(t){const entry=t||{a:+area||0,t:page===4?4:0,level:0};modal(topbar(t?'Edit topic':'Add topic')+'<form id="editor"><label>Topic title<input required maxlength="100" name="title" value="'+esc(entry.title)+'"></label>'+[['Skill area','a',areas],['Content type','t',types],['Level','level',levels]].map(([l,k,arr])=>'<label>'+l+'<select name="'+k+'">'+opts(arr,entry[k])+'</select></label>').join('')+[['Concept','concept'],['Practice prompt','task'],['Hint','hint']].map(([l,k])=>'<label>'+l+'<textarea required name="'+k+'">'+esc(entry[k])+'</textarea></label>').join('')+'<button class="btn">Save topic</button></form>');editor.onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(editor));for(let k of ['a','t','level'])f[k]=+f[k];if(t)Object.assign(t,f);else topics.push({...f,id:Date.now(),status:0,notes:'',code:''});persist();dlg.close();go(2,f.a)}}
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
 return '<section class="workshop"><small>GUIDED WORKSHOP</small><h3>'+esc((l||w)[0])+'</h3>'+(l?'<label>Practice language<select data-language-topic="'+t.id+'" >'+['Python','JavaScript'].map(v=>'<option '+(v===lang?'selected':'')+'>'+v+'</option>').join('')+'</select></label>':'')+'<p>'+esc((l||w)[1])+'</p><ol>'+steps.map((s,i)=>'<li>'+esc(s)+(i===(l?1:0)?'<pre><code>'+esc(l?l[js?3:2]:w[2])+'</code></pre>':'')+'</li>').join('')+'</ol></section>';
}

function roadmap(){
 const link=id=>row(topics.find(t=>t.id===id));
 return '<div class="path-actions actions"><a class="btn" href="#programming-i">Programming I</a><button class="btn outline" data-study="5">Cybersecurity first lab</button><button class="btn outline" data-study="9">IT first lab</button></div><h2>Course roadmap</h2><p>Pick one language for your first pass. The sequence draws on the TV Show Database, Gathering Manager, sorting experiments, Rust statistics exercise, and Maintenance Buddy coursework.</p><div class="bar" id="programming-i"><h2>1 · Programming I</h2><small>CSCI 1010 / 1011</small></div>'+languages.map((_,i)=>link(100+i)).join('')+
 [2,3,4].map(stage=>'<div class="bar"><h2>'+stage+' · '+['Build fluency','Apply foundations','Advanced practice'][stage-2]+'</h2></div>'+courses.map(([rank,num,name],i)=>rank===stage?'<p>'+esc(num+' · '+name)+'</p>'+link(200+i):'').join('')).join('')+'<div class="bar"><h2>Browse by skill area</h2></div>';
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if ('page' in data) go(Number(data.page), data.area ?? '');
  if ('study' in data) study(Number(data.study));
  if ('edit' in data) edit();
  if ('close' in data) dlg.close();
  if ('score' in data) scoreCheck(button);
  if ('trace' in data) traceCheck(button);
});
document.addEventListener('change', ({target}) => {
  if (target.hasAttribute('data-language-topic')) {
    localStorage.setItem('l2d-language', target.value);
    const topic = topics.find(item => item.id === Number(target.dataset.languageTopic));
    target.closest('section').outerHTML = guide(topic);
  }
  if (!target.hasAttribute('data-filter')) return;
  switch (target.dataset.filter) {
    case 'area': area = target.value; break;
    case 'kind': kind = target.value; break;
    case 'status': status = target.value; break;
  }
  render();
});
document.addEventListener('input', ({target}) => {
  const panel = target.closest('section.practice');
  if (!panel || !target.name) return;
  savePractice(Number(panel.dataset.topic), target.name, target.value);
  panel.querySelector('output').textContent = '';
});
render();
