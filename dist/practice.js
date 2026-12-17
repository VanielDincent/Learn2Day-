// Each checkpoint gives the learner observable evidence to compare with their work.
const checkpoints = {
  1: ['Predict the two results of 2 + 3 and "2" + "3".', '5 and "23". Addition combines numbers, while string concatenation joins text.'],
  2: ['Trace i from 0 while i < 3. Write the value at each pass.', '0, 1, 2. When i becomes 3, the condition is false.'],
  3: ['Design tests for a total function using [], [7], and [2, 3].', 'The expected totals are 0, 7, and 5.'],
  4: ['Draft two service records for one vehicle and a rule for listing them.', 'Both records should point to the same vehicle and retain their own date and mileage.'],
  5: ['Create a permissions table for a student and an instructor. Who may edit a grade?', 'Give the instructor edit permission. A student may view their own grade.'],
  6: ['Count failures for Alex in this log. Add a success and recount.\n09:00 Alex failed\n09:01 Sam succeeded\n09:02 Alex failed', 'Alex has two failures before and after the added success.'],
  7: ['Make a role-by-action table for visitors, students, and agents handling tickets.', 'Check that a student cannot close another student’s ticket. Explain the visitor permissions.'],
  8: ['Write two changes to your permissions table and name the person responsible for each.', 'Each change should identify the permission, the affected role, and an owner.'],
  10: ['A second laptop prints successfully. The first has a different printer selected. Write the next check and your closing test.', 'Select the intended printer on the first laptop and confirm that a test page physically prints.'],
  11: ['A workstation has 8 GB of RAM and 256 GB of storage with 32 GB free. Record the inventory and calculate used storage.', '224 GB of storage is used. Record the 8 GB of RAM separately.'],
  12: ['Write a printer runbook with a branch for whether another laptop can print.', 'Include a check of the first laptop if the second works and a shared-printer check if both fail. Finish with a test page.']
};
const courseChecks = [
 'For [2, 4, 6], the sum is 12 and the mean is 4. Specify what happens with an empty collection.',
 '', 'Each retained field should support a specific help-desk task. Explain one field you removed.',
 'Serving A leaves B, then C joins behind B.', 'Joining through ShowGenre should return both shows for their shared genre.',
 'An invalid mileage entry should show a correction and leave the record unsaved.',
 '13 is 00001101. Changing it to 14 gives 00001110.',
 'Compare one allowed request and one denied request against your revised matrix.',
 'Blank input and invalid text should leave the count and sum unchanged.',
 'The algorithms should return identical sorted sequences for the same input. Record repeated timings.',
 'Compare the text and line breaks with your input. An empty file produces no text.',
 'After registering the same email twice, one person record should exist for that address.',
 'Choose a minimum valid mileage. Test just below, exactly at, and just above that boundary.',
 'Trace each of your three needs to one deliverable and one observable acceptance check.'
];
function optionalEditor(t) {
  if (!guide(t)) return '';
  return '<details class="external"><summary>Optional · Practice in VS Code</summary>'+guide(t)+'</details>';
}
function savePractice(id, key, value) {
  const topic = topics.find(item => item.id === id);
  topic.practice = {...topic.practice, [key]:value};
  persist();
}
function practicePanel(t) {
  const saved = t.practice || {};
  let activity;
  if (t.id >= 100 && t.id < 100 + languages.length) {
    const [name,,,source] = languages[t.id - 100];
    const parts = source.split(/\b(8|2)\b/);
    const fields = parts.map((part,index) => {
      if (index !== 1 && index !== 3) return esc(part);
      const key = index === 1 ? 'points' : 'bonus';
      return '<input class="operand" type="number" step="1" aria-label="'+key+'" name="'+key+'" value="'+esc(saved[key] ?? part)+'">';
    });
    activity = '<h3>Build a score calculator</h3><p>Read the '+esc(name)+' example. Change either whole number, predict their sum, then run the calculation.</p><pre><code>'+fields.join('')+'</code></pre><label>Your predicted output<input type="number" step="1" name="prediction" value="'+esc(saved.prediction ?? '')+'"></label><button class="btn" type="button" data-score>Run calculation</button>';
  } else if (t.id === 9 || t.id === 201) {
    const steps = ['Look up the domain with DNS','Receive the server IP address','Send the web request','Receive the server response'];
    activity = '<h3>Trace a web request</h3><p>You enter a domain in your browser. Assume the address is uncached. Arrange these events in order.</p>'+steps.map((_,i)=>'<label>Step '+(i+1)+'<select name="step'+i+'"><option value="">Choose an event</option>'+[2,0,3,1].map(n=>'<option value="'+n+'" '+(saved['step'+i]===String(n)?'selected':'')+'>'+steps[n]+'</option>').join('')+'</select></label>').join('')+'<button type="button" class="btn" data-trace>Check sequence</button>';
  } else {
    const [prompt,check] = checkpoints[t.id] || [t.task,courseChecks[t.id-200] || t.hint];
    activity = '<h3>Work through the exercise</h3><p class="scenario">'+esc(prompt)+'</p><label>Your workspace<textarea name="draft" placeholder="Write your steps, code, table, or test cases here.">'+esc(saved.draft||'')+'</textarea></label><details><summary>Compare your work</summary><p>'+esc(check)+'</p></details>';
  }
  return '<section class="workshop practice" data-topic="'+t.id+'"><small>PRACTICE IN LEARN2DAY!</small>'+activity+'<output aria-live="polite"></output><p class="meta">Practice saves in this browser as you work.</p></section>';
}
function scoreCheck(button) {
  const box = button.closest('section');
  const values = Array.from(box.querySelectorAll('input'),input=>input.valueAsNumber);
  const out = box.querySelector('output');
  const [points,bonus,prediction] = values;
  if (!values.every(Number.isSafeInteger) || !Number.isSafeInteger(points+bonus)) {
    out.textContent = 'Enter small whole numbers in both code fields and the prediction field.';
    return;
  }
  const sum = points + bonus;
  out.textContent = 'Output: '+sum+'. '+(sum===prediction?'Your prediction matches. Try a different bonus.':'Trace the addition: '+points+' + '+bonus+' = '+sum+'. Change your prediction and check again.');
}
function traceCheck(button) {
  const box = button.closest('section');
  const index = Array.from(box.querySelectorAll('select')).findIndex((s,i)=>s.value!==String(i));
  const tips = ['Start by resolving the domain name.','What does DNS return to the browser?','The address is ready. What does the browser send?','What comes back from the web server?'];
  box.querySelector('output').textContent = index===-1?'Correct. DNS supplied the address, then the browser sent its request and received the response.':'Revisit step '+(index+1)+'. '+tips[index];
}
