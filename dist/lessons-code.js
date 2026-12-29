// Lessons for programming basics and the seven starter languages.
// Every code step carries a solution, so each one can be checked by running it.
const lessonPlans = {
  1: {
    goal: 'Tell a number from text that looks like one',
    done: 'You can spot a type problem',
    learned: [['`20`', 'a number you can do maths with'], ['`"20"`', 'text that happens to contain digits'], ['`Number("20")`', 'turns that text into a number']],
    steps: [
      {
        kind: 'walk', lang: 'javascript', title: 'Same digit, different type',
        text: 'Every value has a type, and the type decides what `+` does with it. Watch this JavaScript program treat two 2s differently.',
        code: 'const count = 2;\nconst label = "2";\nconsole.log(count + 3);\nconsole.log(label + "3");',
        intro: 'Look for the quotes before you start. They’re the only difference between the first two lines.',
        stages: [
          [1, 'No quotes, so `count` holds a number.', { count: '2' }],
          [2, 'Quotes make this text. Programmers call it a string.', { count: '2', label: '"2"' }],
          [3, 'Two numbers, so `+` adds them.', { count: '2', label: '"2"' }, '5'],
          [4, 'Two strings, so `+` joins them end to end.', { count: '2', label: '"2"' }, '5\n23']
        ],
        win: 'Numbers add. Strings join. Now you try one.'
      },
      {
        kind: 'ask', title: 'What will it print?', text: 'Check the quotes first, then decide what `+` will do.',
        show: { lang: 'javascript', code: 'const a = "4";\nconst b = "1";\nconsole.log(a + b);' },
        accept: ['41'], hints: [[/^5$/, 'Look at the quotes. Both values are text, so + doesn’t add them.']],
        miss: 'Both values are strings. What do you get when you join them end to end?',
        win: 'Right. Two strings are joined, so you get 41.'
      },
      {
        kind: 'pick', title: 'Choose a type', text: 'Good programs store each fact as the type that fits how it’s used.',
        rounds: [
          { q: 'How would you store a house number such as 12B?', options: [['As a number', 'A number can’t hold the letter B.'], ['As text', 'Right. It can contain letters, and you’d never add two house numbers together.', true], ['As true or false', 'That type only has two values.']] },
          { q: 'How would you store whether someone is signed in?', options: [['As the text "yes"', 'It works until someone types "Yes" or "y". There’s a type made for this.'], ['As the number 1', 'Readers would have to guess what 1 means.'], ['As true or false', 'Yes. It’s called a boolean, and it can’t hold anything else.', true]] },
          { q: 'You add up the prices in a basket. What type should each price be?', options: [['Text, because prices show a $ sign', 'Add the $ when you display it. Text would join instead of adding.'], ['A number', 'Correct. You need to do maths with it.', true]] }
        ]
      },
      {
        kind: 'code', lang: 'javascript', title: 'Fix the birthday bug',
        text: 'A form gives you someone’s age as text. This program should say how old they’ll be next year, but it says 201. Run it, then fix it.',
        start: 'const typed = "20";\nconst next = typed + 1;\nconsole.log(next);',
        solution: 'const typed = "20";\nconst next = Number(typed) + 1;\nconsole.log(next);',
        watch: ['typed', 'next'],
        checks: [
          { text: 'Leave `typed` as the text "20"', ok: r => r.has('typed', '20'), tip: 'Forms always give you text, so leave typed as "20" and convert it afterwards.' },
          { text: 'Work out `next` from `typed`, as a number', ok: r => r.has('next', 21) && /next\s*=[^;\n]*typed/.test(r.source), tip: r => r.has('next', '201') ? 'It joined "20" and 1 to make 201. Turn typed into a number before adding.' : r.has('next', 21) ? 'That’s 21, but it won’t work for the next person. Use typed in the sum.' : 'next should be the number 21.' },
          { text: 'Print 21', ok: r => r.prints(21), tip: 'Print next so the answer appears.' }
        ],
        hints: ['`Number("20")` gives you the number 20.', 'Convert first, then add: `Number(typed) + 1`'],
        win: '21. You turned text into a number before doing the maths.'
      }
    ]
  },

  2: {
    goal: 'Follow a loop one pass at a time',
    done: 'You can trace and fix a loop',
    learned: [['`range(3)`', 'gives 0, 1 and 2, and stops before 3'], ['the indented lines', 'run once for each pass'], ['`total = total + n`', 'builds up a result as the loop goes round']],
    steps: [
      {
        kind: 'walk', lang: 'python', title: 'Round and round',
        text: 'A loop repeats its indented lines. One trip through is called a pass.',
        code: 'for i in range(3):\n    print(i)',
        intro: 'Two lines of code, but they’ll run seven times in total. Watch `i` change.',
        stages: [
          [1, '`range(3)` hands out 0, 1 and 2. The first pass sets `i` to 0.', { i: 0 }],
          [2, 'The indented line runs.', { i: 0 }, '0'],
          [1, 'Back to the top. `i` becomes 1.', { i: 1 }, '0'],
          [2, 'Same line, new value.', { i: 1 }, '0\n1'],
          [1, '`i` becomes 2.', { i: 2 }, '0\n1'],
          [2, 'That’s the third pass.', { i: 2 }, '0\n1\n2'],
          [1, 'No numbers are left, so the loop ends. It never reaches 3.', { i: 2 }, '0\n1\n2']
        ],
        win: 'Three passes: 0, 1 and 2. Now try one in your head.'
      },
      {
        kind: 'ask', title: 'Where does it stop?', text: 'Write down `i` for each pass before you answer.',
        show: { lang: 'python', code: 'for i in range(4):\n    print(i * 2)' }, label: 'The last number it prints is',
        accept: ['6'], reveal: '0\n2\n4\n6',
        hints: [[/^8$/, 'range(4) stops before 4, so i never gets that far.'], [/^3$/, 'That’s the last value of i. The program prints i times 2.'], [/^4$/, 'Count the passes from 0: i is 0, 1, 2 and then 3.']],
        miss: 'The passes are i = 0, 1, 2 and 3. Which number does the last one print?',
        win: 'Yes. The last pass has i = 3, and 3 times 2 is 6.'
      },
      {
        kind: 'code', lang: 'python', title: 'It stops too soon',
        text: 'This loop should count from 1 to 5. Run it, see what’s missing, and change one number.',
        start: 'for n in range(1, 5):\n    print(n)', solution: 'for n in range(1, 6):\n    print(n)',
        checks: [
          { text: 'Print 1, 2, 3, 4 and 5 on separate lines', ok: r => r.lines.join() === '1,2,3,4,5', tip: r => r.lines.join() === '1,2,3,4' ? 'It stops at 4. The second number in range is where it stops, and that number isn’t included.' : 'Aim for exactly 1, 2, 3, 4, 5, one per line.' },
          { text: 'Use a loop to do it', ok: r => r.nodes.includes('For') || r.nodes.includes('While'), tip: 'The numbers are right. Now let a loop print them.' }
        ],
        hints: ['`range(1, 5)` stops before 5.', 'To include 5, the stop number has to be one higher.'],
        win: 'Fixed. Being one out is among the most common bugs there is.'
      },
      {
        kind: 'code', lang: 'python', title: 'Add as you go',
        text: 'Use a loop to add every number from 1 to 10. Keep the running result in `total`.',
        start: 'total = 0\n# Add each number from 1 to 10 to total\n\nprint(total)', solution: 'total = 0\nfor n in range(1, 11):\n    total = total + n\n\nprint(total)',
        checks: [
          { text: 'Loop through the numbers', ok: r => r.nodes.includes('For') || r.nodes.includes('While'), tip: 'Start with a loop: for n in range(...). There are quicker ways, but this one is for practice.' },
          { text: 'Finish with 55 in `total`', ok: r => r.has('total', 55), tip: r => r.has('total', 45) ? '45 means it stopped at 9. Where does range need to stop to include 10?' : r.has('total', 10) ? 'total is 10, so it’s being replaced on each pass. Add to the old total instead.' : 'total should end up as 55.' },
          { text: 'Print it once, after the loop', ok: r => r.output === '55', tip: 'Print total once. If it prints on every pass, move print back to the left edge.' }
        ],
        hints: ['The loop is `for n in range(1, 11):`', 'Inside the loop, indented: `total = total + n`'],
        win: '55. You’ll use this pattern in almost every program you write.'
      }
    ]
  },

  3: {
    goal: 'Write tests that catch a real bug',
    done: 'You can test a function',
    learned: [['`def total(values):`', 'names a block of code you can reuse'], ['`return result`', 'sends the answer back to the caller'], ['`total([])`', 'a test for the empty case, where bugs like to hide']],
    steps: [
      {
        kind: 'walk', lang: 'python', title: 'Inside a function',
        text: 'A function is a named set of instructions. It takes something in and sends something back.',
        code: 'def total(values):\n    result = 0\n    for value in values:\n        result = result + value\n    return result\n\nprint(total([2, 3]))',
        intro: 'Watch the order. Python reads the function first, but doesn’t run it until it’s called.',
        stages: [
          [1, '`def` saves these instructions under the name `total`. Nothing inside runs yet.'],
          [7, 'Now the program calls `total` and hands it a list.', { values: '[2, 3]' }],
          [2, '`result` starts at 0.', { values: '[2, 3]', result: 0 }],
          [3, 'First pass: `value` is 2.', { values: '[2, 3]', result: 0, value: 2 }],
          [4, '0 plus 2 is 2.', { values: '[2, 3]', result: 2, value: 2 }],
          [3, 'Second pass: `value` is 3.', { values: '[2, 3]', result: 2, value: 3 }],
          [4, '2 plus 3 is 5.', { values: '[2, 3]', result: 5, value: 3 }],
          [5, '`return` sends 5 back to the line that asked.', { values: '[2, 3]', result: 5, value: 3 }],
          [7, 'And `print` shows it.', {}, '5']
        ],
        win: 'In goes a list, out comes a number.'
      },
      {
        kind: 'ask', title: 'What about an empty list?', text: 'Good testers try the awkward cases. Trace this one before you answer.',
        show: { lang: 'python', code: 'def total(values):\n    result = 0\n    for value in values:\n        result = result + value\n    return result\n\nprint(total([]))' },
        accept: ['0'], hints: [[/error|crash|none|nothing|blank|empty/, 'It still runs. result is set before the loop, and the loop has nothing to do.']],
        miss: 'The loop runs zero times. What was result set to before it?',
        win: 'Yes. The loop never runs, so result is still 0.'
      },
      {
        kind: 'code', lang: 'python', title: 'One test fails',
        text: 'Someone rewrote `total`. It works for some lists and crashes for another. Run it, find out which, and fix the function.',
        start: 'def total(values):\n    result = values[0]\n    for value in values[1:]:\n        result = result + value\n    return result\n\nprint(total([2, 3]))\nprint(total([7]))\nprint(total([]))',
        solution: 'def total(values):\n    result = 0\n    for value in values:\n        result = result + value\n    return result\n\nprint(total([2, 3]))\nprint(total([7]))\nprint(total([]))',
        probes: ['total([2, 3])', 'total([7])', 'total([])', 'total([1, -1, 4])'],
        checks: [
          { text: '`total([2, 3])` gives 5', ok: r => r.gives('total([2, 3])', 5), tip: 'total([2, 3]) should give 5.' },
          { text: '`total([7])` gives 7', ok: r => r.gives('total([7])', 7), tip: 'total([7]) should give 7.' },
          { text: '`total([])` gives 0', ok: r => r.gives('total([])', 0), tip: 'An empty list should total 0. Make sure the function handles it, not just the print line.' },
          { text: 'It works for lists I haven’t shown you', ok: r => r.gives('total([1, -1, 4])', 4), tip: 'I tried total([1, -1, 4]) and expected 4.' }
        ],
        hints: ['`values[0]` asks for the first item. An empty list doesn’t have one.', 'Start `result` at 0 and loop over all of `values`.'],
        win: 'All four tests pass, including the one that crashed.'
      },
      {
        kind: 'pick', title: 'Pick the test that earns its place', text: 'A test is only useful if it can fail.',
        rounds: [
          { q: 'A faulty `total` skips the last value in the list. Which test exposes it?', options: [['`total([5, 0])` should be 5', 'Skipping the 0 still gives 5, so this test passes and the bug stays hidden.'], ['`total([])` should be 0', 'There’s no last value to skip, so nothing goes wrong here.'], ['`total([1, 9])` should be 10', 'Yes. The faulty version gives 1, so this test fails and shows you the bug.', true]] },
          { q: 'When should you decide what the answer ought to be?', options: [['Before running the test', 'Right. If you look first, it’s easy to accept whatever appears.', true], ['After seeing the output', 'Then you’d be checking that the program does what it does.']] }
        ]
      }
    ]
  },

  4: {
    goal: 'Build a service log for a garage',
    done: 'You built a working service log',
    learned: [['a record', 'keeps the facts about one event together'], ['`log.append(record)`', 'adds it to the list'], ['`r["vehicle"]`', 'reads one fact back out of a record']],
    steps: [
      {
        kind: 'sort', title: 'What belongs where?', text: 'A garage tracks vehicles and the work done on them. Before writing code, decide what each fact describes.',
        groups: ['Vehicle', 'Service record'],
        items: [
          ['Make and model', 0, 'It stays the same however many times the vehicle is serviced.'],
          ['Date of the work', 1, 'Each visit has its own date.'],
          ['Mileage on the day', 1, 'Mileage keeps changing, so each record keeps its own reading.'],
          ['Licence plate', 0, 'It identifies the vehicle itself.'],
          ['Oil and filter changed', 1, 'It describes one visit.']
        ],
        win: 'That split is your data model: one vehicle, many service records.'
      },
      {
        kind: 'pick', title: 'Connect the two', text: 'One truck comes in twice, so there are two records for the same vehicle.',
        rounds: [
          { q: 'How should each record point to its truck?', options: [['Copy every detail of the truck into each record', 'If the owner repaints the truck, you’d have to correct every old record.'], ['Store something that identifies the truck, such as its plate', 'Yes. The details live in one place and each record points to them.', true], ['Keep one long note per truck', 'You couldn’t sort by date or compare mileage without reading every note.']] }
        ]
      },
      {
        kind: 'code', lang: 'python', title: 'Save a record', text: 'Finish `add_service` so it stores a dictionary with the keys `vehicle`, `date`, `miles` and `work`.',
        start: 'log = []\n\ndef add_service(vehicle, date, miles, work):\n    # Add one record to log\n    pass\n\nadd_service("Truck", "2026-01-10", 42000, "Oil change")\nadd_service("Van", "2026-02-02", 18000, "New tires")\nprint(len(log))',
        solution: 'log = []\n\ndef add_service(vehicle, date, miles, work):\n    log.append({"vehicle": vehicle, "date": date, "miles": miles, "work": work})\n\nadd_service("Truck", "2026-01-10", 42000, "Oil change")\nadd_service("Van", "2026-02-02", 18000, "New tires")\nprint(len(log))',
        probes: ['log[0]["vehicle"]', 'log[0]["miles"]', 'log[1]["date"]', 'log[1]["work"]'],
        checks: [
          { text: 'Two calls leave two records in `log`', ok: r => r.values.log?.length === 2, tip: 'log should hold 2 records. Use log.append(...) inside the function.' },
          { text: 'Each record has all four facts', ok: r => r.gives('log[0]["vehicle"]', 'Truck') && r.gives('log[0]["miles"]', 42000) && r.gives('log[1]["date"]', '2026-02-02') && r.gives('log[1]["work"]', 'New tires'), tip: 'Each record should be a dictionary with vehicle, date, miles and work, spelled exactly like that.' }
        ],
        hints: ['A dictionary looks like `{"vehicle": vehicle, "date": date}`', 'Build it with all four keys, then pass it to `log.append(...)`'],
        win: 'Two visits, two complete records.'
      },
      {
        kind: 'code', lang: 'python', title: 'Look up a vehicle', text: 'A customer asks what’s been done to their truck. Return that vehicle’s records, newest first.',
        start: 'log = [\n    {"vehicle": "Truck", "date": "2026-01-10", "work": "Oil change"},\n    {"vehicle": "Van", "date": "2026-02-02", "work": "New tires"},\n    {"vehicle": "Truck", "date": "2026-03-15", "work": "Brake pads"},\n]\n\ndef services_for(vehicle):\n    return log\n\nfor record in services_for("Truck"):\n    print(record["date"], record["work"])',
        solution: 'log = [\n    {"vehicle": "Truck", "date": "2026-01-10", "work": "Oil change"},\n    {"vehicle": "Van", "date": "2026-02-02", "work": "New tires"},\n    {"vehicle": "Truck", "date": "2026-03-15", "work": "Brake pads"},\n]\n\ndef services_for(vehicle):\n    found = [r for r in log if r["vehicle"] == vehicle]\n    return sorted(found, key=lambda r: r["date"], reverse=True)\n\nfor record in services_for("Truck"):\n    print(record["date"], record["work"])',
        probes: ['sorted(r["date"] for r in services_for("Truck"))', '[r["date"] for r in services_for("Truck")]', 'list(services_for("Bus"))'],
        checks: [
          { text: 'Only the truck’s records come back', ok: r => r.gives('sorted(r["date"] for r in services_for("Truck"))', ['2026-01-10', '2026-03-15']), tip: 'services_for("Truck") should return the truck’s two records and leave out the van.' },
          { text: 'The newest is first', ok: r => r.gives('[r["date"] for r in services_for("Truck")]', ['2026-03-15', '2026-01-10']), tip: 'The right records, in the wrong order. March should come before January.' },
          { text: 'A vehicle with no visits gives an empty list', ok: r => r.gives('list(services_for("Bus"))', []), tip: 'services_for("Bus") should return an empty list.' }
        ],
        hints: ['Keep the matching ones: `[r for r in log if r["vehicle"] == vehicle]`', 'Dates written year first sort correctly as text: `sorted(found, key=lambda r: r["date"], reverse=True)`'],
        win: 'That’s a feature a real garage would use.'
      }
    ]
  },

  100: {
    goal: 'Write your first Python program',
    done: 'You wrote a Python program',
    bye: 'That’s a real program, and you wrote it.',
    learned: [['`quiz1 = 8`', 'stores a value under a name'], ['`quiz1 + quiz2`', 'works out a new value'], ['`print(total)`', 'shows it on screen']],
    steps: [
      {
        kind: 'walk', lang: 'python', title: 'Names hold values', text: 'Before you write a program, watch one run. This one counts the lives in a game.',
        code: 'lives = 3\nextra = 1\nprint(lives + extra)',
        intro: 'A program runs from top to bottom, one line at a time.',
        stages: [
          [1, 'The equals sign stores a value under a name. From now on, `lives` means 3.', { lives: 3 }],
          [2, 'Here’s a second name. Python remembers both.', { lives: 3, extra: 1 }],
          [3, 'Python swaps each name for its value, adds them, and `print` shows the result.', { lives: 3, extra: 1 }, '4']
        ],
        win: '3 plus 1 is 4, so 4 is what appears.'
      },
      {
        kind: 'ask', title: 'What will it print?', text: 'Work it out before Python does. A wrong guess is still useful.',
        show: { lang: 'python', code: 'points = 8\nbonus = 2\nprint(points + bonus)' }, says: 'No peeking. My screen stays blank until you’ve answered.',
        accept: ['10'], hints: [[/^82$/, 'That joins 8 and 2 like text. These are numbers, so + adds them.'], [/[a-z]/, 'print shows the value, not the names. Swap points and bonus for their numbers.'], [/^16$/, 'That’s 8 times 2. The + sign adds.']],
        miss: 'Not quite. points is 8 and bonus is 2. What do they add up to?',
        win: 'Right. 8 plus 2 is 10. Next, run it for real.'
      },
      {
        kind: 'code', lang: 'python', title: 'Run it, then change it', text: 'This is real Python. Run the program as it is, then change one number to get a new result.',
        start: 'points = 8\nbonus = 2\nprint(points + bonus)', solution: 'points = 8\nbonus = 5\nprint(points + bonus)',
        checks: [
          { text: 'Run the program', ok: () => true, tip: '' },
          { text: 'Change `bonus` so it prints 13', ok: r => r.output === '13' && r.has('points', 8) && r.has('bonus', 5), tip: r => r.output === '10' ? 'Python says 10. Now make it print 13 by changing the bonus.' : r.output === '13' ? 'It prints 13, but not from the bonus. Keep points at 8 and change only the bonus.' : r.output ? 'It ran. You’re aiming for 13, so what bonus takes 8 to 13?' : 'It ran, but nothing was printed. Bring back the print line.' }
        ],
        hints: ['Only the number after `bonus =` needs to change.', '13 is 8 plus something. That something is your new bonus.'],
        win: '13. You changed one value and the whole result followed.'
      },
      {
        kind: 'code', lang: 'python', title: 'Add up three quiz scores', text: 'A student scored 8, 9 and 4. Write a program that adds the scores and prints the total.',
        start: '# Quiz scores: 8, 9 and 4\n', solution: '# Quiz scores: 8, 9 and 4\nquiz1 = 8\nquiz2 = 9\nquiz3 = 4\ntotal = quiz1 + quiz2 + quiz3\nprint(total)',
        says: 'This one is all yours. I’ll check it each time you run it.',
        checks: [
          { text: 'Store each score under its own name', ok: r => { const scores = Object.entries(r.values).filter(([name]) => name !== 'total').map(([, value]) => value); return [8, 9, 4].every(score => scores.includes(score)); }, tip: 'Give 8, 9 and 4 a name each, so there are three names before the total.' },
          { text: 'Add them into a name called `total`', ok: r => r.has('total', 21) && (r.uses.total || []).some(name => name !== 'total' && name in r.values), tip: r => r.has('total', 21) ? 'total is 21, but you did the sum. Let Python add your three names.' : 'The scores are stored. Now add all three into a name called total.' },
          { text: 'Print the total', ok: r => /(^|\D)21(\D|$)/.test(r.output), tip: 'total is right. Print it so I can show it.' }
        ],
        hints: ['Give each score a name, one per line. The first could be `quiz1 = 8`', 'Make one more name for the sum: `total = quiz1 + quiz2 + quiz3`', 'Finish by showing it: `print(total)`'],
        win: '21! You named the values, combined them and printed the answer.'
      }
    ]
  },

  101: {
    goal: 'Write your first JavaScript program',
    done: 'You wrote a JavaScript program',
    learned: [['`const price = 40;`', 'names a value that won’t change'], ['`let lives = 3;`', 'names a value that will'], ['`console.log(...)`', 'prints to the screen']],
    steps: [
      {
        kind: 'walk', lang: 'javascript', title: 'The language of the web', text: 'JavaScript runs in every web browser, including the one you’re using now.',
        code: 'const price = 40;\nconst tip = 8;\nconsole.log(price + tip);',
        intro: 'Each line ends with a semicolon, a bit like a full stop.',
        stages: [
          [1, '`const` creates a name whose value stays put.', { price: 40 }],
          [2, 'A second name, for the tip.', { price: 40, tip: 8 }],
          [3, '`console.log` prints whatever is in its brackets.', { price: 40, tip: 8 }, '48']
        ],
        win: '40 plus 8 is 48.'
      },
      {
        kind: 'ask', title: 'Follow the changes', text: '`let` creates a name whose value can change. Take it one line at a time.',
        show: { lang: 'javascript', code: 'let score = 5;\nscore = score + 2;\nscore = score * 2;\nconsole.log(score);' },
        accept: ['14'], hints: [[/^9$/, 'Do each line on its own. After line 2, score is already 7.'], [/^7$/, 'That’s right after line 2. There’s one more change.'], [/^10$/, 'You skipped line 2, which adds 2 first.']],
        miss: 'After line 2, score is 7. What does line 3 do to it?', win: 'Right. 5 becomes 7, and 7 doubles to 14.'
      },
      {
        kind: 'code', lang: 'javascript', title: 'A value that needs to change', text: 'The player loses a life, but the program crashes. Run it, read the message, and change one word.',
        start: 'const lives = 3;\nlives = lives - 1;\nconsole.log(lives);', solution: 'let lives = 3;\nlives = lives - 1;\nconsole.log(lives);', watch: ['lives'],
        checks: [
          { text: 'Take one life away from 3', ok: r => r.has('lives', 2) && /lives\s*(=\s*lives\s*-\s*1|-=\s*1|--)|--\s*lives/.test(r.source), tip: 'Start lives at 3 and keep the line that takes one away.' },
          { text: 'Print 2', ok: r => r.output === '2', tip: 'It should print 2.' }
        ],
        hints: ['`const` means the value is constant, so it can’t be replaced.', 'Use `let` for a value that changes.'],
        win: 'Use const until something has to change, then use let.'
      },
      {
        kind: 'code', lang: 'javascript', title: 'Build a message', text: 'Print `Ada has 8 points` using the two names, so the message still works when the score changes.',
        start: 'const player = "Ada";\nconst points = 8;\n', solution: 'const player = "Ada";\nconst points = 8;\nconsole.log(`${player} has ${points} points`);', watch: ['player', 'points'],
        checks: [
          { text: 'Print exactly: Ada has 8 points', ok: r => r.output === 'Ada has 8 points', tip: r => r.output.replace(/\s/g, '') === 'Adahas8points' ? 'So close. Check the spaces between the words.' : 'I’m looking for this exact line: Ada has 8 points' },
          { text: 'Use both `player` and `points` in it', ok: r => ['player', 'points'].every(name => r.source.replace(/(["'])(?:(?!\1).)*\1/g, '').match(new RegExp('\\b' + name + '\\b', 'g'))?.length > 1), tip: 'The message is right, but it’s typed in. Build it from player and points.' }
        ],
        hints: ['Write the message between two backticks, and drop a name in with a dollar sign and curly brackets: ${player}', 'You can also join pieces: `player + " has " + points + " points"`'],
        win: 'Change the score and the message updates itself.'
      }
    ]
  },

  102: {
    goal: 'Write your first TypeScript program',
    done: 'You wrote a TypeScript program',
    learned: [['`: number`', 'says what a name is allowed to hold'], ['`(n: number): number`', 'says what a function takes and what it gives back'], ['type error', 'a broken promise, found before the program runs']],
    steps: [
      {
        kind: 'walk', lang: 'typescript', title: 'JavaScript with labels', text: 'TypeScript is JavaScript plus types. The types catch mistakes before anyone runs the program.',
        code: 'const points: number = 8;\nconst bonus: number = 2;\nconsole.log(points + bonus);', says: 'Watch this one, then you’ll write your own.',
        intro: 'Look at the part after each colon.',
        stages: [
          [1, '`: number` is a promise. `points` will only ever hold a number.', { points: 8 }],
          [2, 'The same promise for `bonus`.', { points: 8, bonus: 2 }],
          [3, 'Both are numbers, so adding them is safe.', { points: 8, bonus: 2 }, '10']
        ],
        win: 'The types don’t change the answer. They stop you breaking it later.'
      },
      {
        kind: 'pick', title: 'Would TypeScript accept it?', text: 'You’re the type checker. Compare what each name promises with what it’s given.',
        rounds: [
          { q: 'Does this pass?', show: { lang: 'typescript', code: 'const points: number = "8";' }, options: [['Yes, 8 is a number', 'Look at the quotes. "8" is text.'], ['No, TypeScript reports an error', 'Right. "8" is a string, and points promised to be a number.', true]] },
          { q: 'And this one?', show: { lang: 'typescript', code: 'const player: string = "Ada";' }, options: [['Yes, it’s fine', 'Correct. A string was promised and a string arrived.', true], ['No, it reports an error', 'Text in quotes is exactly what string means.']] },
          { q: 'There’s no type written here. Does it pass?', show: { lang: 'typescript', code: 'let score = 5;\nscore = "five";' }, options: [['Yes, no type was promised', 'TypeScript works out the type from the first value.'], ['No, it reports an error', 'Exactly. The 5 tells TypeScript that score is a number, so "five" isn’t allowed.', true]] }
        ]
      },
      {
        kind: 'code', lang: 'typescript', title: 'Let TypeScript catch it', text: 'The bonus is in quotes. JavaScript would join them and print 82. Run it to see what TypeScript does instead, then fix the bonus.',
        start: 'const points: number = 8;\nconst bonus: number = "2";\nconsole.log(points + bonus);', solution: 'const points: number = 8;\nconst bonus: number = 2;\nconsole.log(points + bonus);',
        checks: [
          { text: 'Keep `: number` on both names', ok: r => r.types.points === 'number' && r.types.bonus === 'number', tip: 'Keep points and bonus, both with : number. That’s the promise TypeScript checks.' },
          { text: 'Print 10', ok: r => r.output === '10', tip: 'It should print 10, which is 8 plus 2.' }
        ],
        hints: ['The message says a string was given where a number was promised. Which value on line 2 is a string?', 'Quotes make it text. Take them away and 2 is a number.'],
        win: 'It stopped the mistake before a single line ran. That’s the point of types.'
      },
      {
        kind: 'ask', title: 'What will it print?', text: 'This function promises to take a number and give a number back.',
        show: { lang: 'typescript', code: 'function double(n: number): number {\n  return n * 2;\n}\n\nconsole.log(double(4) + 1);' },
        accept: ['9'], hints: [[/^10$/, 'The 1 is added after double has finished, not before.'], [/^8$/, 'That’s double(4). There’s one more thing to add.'], [/^81$/, 'double gives back a number, so + adds.']],
        miss: 'Work out double(4) first, then add 1.', win: 'Yes. double(4) is 8, plus 1 is 9.'
      },
      {
        kind: 'code', lang: 'typescript', title: 'Add the promises', text: 'This function works in JavaScript, but TypeScript wants to know what it takes. Run it, then add the types, including the one it gives back.',
        start: 'function addBonus(points, bonus) {\n  return points + bonus;\n}\n\nconsole.log(addBonus(8, 5));', solution: 'function addBonus(points: number, bonus: number): number {\n  return points + bonus;\n}\n\nconsole.log(addBonus(8, 5));',
        probes: ['addBonus(2, 3)'],
        checks: [
          { text: 'Take two numbers', ok: r => /^\(\w+: number, \w+: number\) =>/.test(r.types.addBonus), tip: 'addBonus should take two values, each marked : number.' },
          { text: 'Promise to give back a number', ok: r => /\)\s*:\s*number\s*(\{|=>)/.test(r.source), tip: 'One promise left. The type of the result goes after the closing bracket.' },
          { text: 'Print 13', ok: r => r.output === '13' && r.gives('addBonus(2, 3)', 5), tip: 'Return points plus bonus, so 8 and 5 print 13.' }
        ],
        hints: ['Inside the brackets, types go after each name, just like `const points: number`.', 'The result’s type goes between the closing bracket and the curly one: `function double(n: number): number {`'],
        win: 'Now nobody can hand it text by mistake. TypeScript would stop them first.'
      }
    ]
  },

  103: {
    goal: 'Read and build a Java program',
    done: 'You can read a Java program',
    learned: [['`main`', 'where every Java program starts'], ['`int points = 8;`', 'a whole number, with its type written first'], ['`"Total: " + 8`', 'joining text to a number gives text']],
    steps: [
      {
        kind: 'walk', lang: 'java', title: 'Every program has a front door', text: 'Java wraps code in a class and starts at a method called `main`.',
        code: 'class Score {\n  public static void main(String[] args) {\n    int points = 8;\n    int bonus = 2;\n    System.out.println(points + bonus);\n  }\n}', says: 'I can’t run Java in a browser, so I’ll play its part while you read.',
        intro: 'Seven lines, but only three of them do the work.', begin: 'Start at main',
        stages: [
          [2, 'Java looks for `main` and starts there.'],
          [3, '`int` means a whole number. The type comes before the name.', { points: 8 }],
          [4, 'Another whole number.', { points: 8, bonus: 2 }],
          [5, '`System.out.println` prints a line.', { points: 8, bonus: 2 }, '10']
        ],
        win: 'The rest is packaging. You’ll soon stop noticing it.'
      },
      {
        kind: 'ask', title: 'A famous surprise', text: 'Java works through `+` from left to right. That matters here.',
        show: { lang: 'java', code: 'int points = 8;\nint bonus = 2;\nSystem.out.println("Total: " + points + bonus);' },
        accept: ['Total: 82', 'Total:82', '82'], reveal: 'Total: 82', hints: [[/10$/, 'Go left to right. "Total: " + points comes first, and that makes text.']],
        miss: 'Start with "Total: " + points. Is the result text or a number? Then add bonus to that.',
        win: 'Yes. Text plus 8 is text, so the 2 is joined on as well. Brackets around points + bonus would give 10.'
      },
      {
        kind: 'pick', title: 'Why won’t it compile?', text: 'Java checks the whole program before running it. Find what it would object to.',
        rounds: [
          { q: 'What’s wrong here?', show: { lang: 'java', code: 'int points = 8\nint bonus = 2;' }, options: [['`points` needs quotes', 'Names never take quotes.'], ['The first line has no semicolon', 'Right. Each statement ends with one.', true], ['Two ints aren’t allowed', 'You can have as many as you like.']] },
          { q: 'And here?', show: { lang: 'java', code: 'int half = 2.5;' }, options: [['An `int` can’t hold 2.5', 'Yes. int is for whole numbers. double holds decimals.', true], ['`half` is a reserved word', 'It’s a perfectly good name.']] },
          { q: 'One more.', show: { lang: 'java', code: 'String name = \'Ada\';' }, options: [['`String` should be lowercase', 'String really does start with a capital in Java.'], ['Text needs double quotes', 'Correct. Single quotes are only for one character, like \'A\'.', true]] }
        ]
      },
      {
        kind: 'order', lang: 'java', title: 'Rebuild the program', text: 'These lines got shuffled. Put them back so the program prints a greeting.',
        items: [['class Greeting {', 'Everything in Java lives inside a class, so that opens first.'], ['  public static void main(String[] args) {', 'Inside the class, open the method where the program starts.'], ['    String name = "Ada";', 'The name has to exist before it’s used.'], ['    System.out.println("Hi " + name);', 'Now print the greeting.'], ['  }', 'Close main before you close the class. The spaces are a clue.'], ['}', 'The last bracket closes the class.']],
        reveal: 'Hi Ada', win: 'It compiles. Class, main, work, close, close.'
      }
    ]
  },

  104: {
    goal: 'Read and build a C# program',
    done: 'You can read a C# program',
    learned: [['`int / int`', 'drops the fraction, so 7 / 2 is 3'], ['`double`', 'holds decimals'], ['`$"Hi {name}"`', 'drops a value into text']],
    steps: [
      {
        kind: 'walk', lang: 'csharp', title: 'Straight to the point', text: 'Modern C# lets a small program start on the first line. It’s used for Windows apps, websites and Unity games.',
        code: 'int points = 8;\nint bonus = 2;\nSystem.Console.WriteLine(points + bonus);', says: 'I can’t run C# in a browser, so I’ll play its part while you read.',
        intro: 'Three statements, each ending in a semicolon.',
        stages: [
          [1, '`int` says that `points` is a whole number.', { points: 8 }],
          [2, 'And so is `bonus`.', { points: 8, bonus: 2 }],
          [3, 'The sum is worked out first, then `WriteLine` prints it.', { points: 8, bonus: 2 }, '10']
        ],
        win: 'Type, name, value. Then print.'
      },
      {
        kind: 'ask', title: 'Share the pizza', text: 'Both numbers here are whole numbers. That changes how division behaves.',
        show: { lang: 'csharp', code: 'int slices = 7;\nint people = 2;\nSystem.Console.WriteLine(slices / people);' },
        accept: ['3'], hints: [[/^3[.,]5$/, 'On paper, yes. But both values are int, so the answer has to be a whole number too.'], [/^4$/, 'C# doesn’t round here. It drops everything after the decimal point.']],
        miss: '7 divided by 2 is 3.5. What’s left if only a whole number is allowed?', win: 'Right. Whole number division drops the .5 and keeps 3.'
      },
      {
        kind: 'pick', title: 'Fix it on paper', text: 'Choose the change that does what’s asked.',
        rounds: [
          { q: 'How do you make that division print 3.5?', options: [['`int slices = 7.0;`', 'That won’t compile. 7.0 is a double, and int can’t take it.'], ['`double slices = 7;`', 'Yes. When one side is a double, the answer keeps its decimals.', true], ['`WriteLine("slices / people")`', 'Quotes make it text, so it prints the words themselves.']] },
          { q: 'With `name` set to "Ada", which one prints Hi Ada?', options: [['`"Hi {name}"`', 'Without the $ it prints the curly brackets as they are.'], ['`$"Hi {name}"`', 'Right. The $ tells C# to fill in the value.', true], ['`"Hi " name`', 'Two pieces side by side need a + between them.']] }
        ]
      },
      {
        kind: 'order', lang: 'csharp', title: 'Rebuild the program', text: 'This program adds 1, 2 and 3. Put its lines back in order.',
        items: [['int total = 0;', 'The total needs a starting value before the loop.'], ['for (int i = 1; i <= 3; i++)', 'Next comes the line that sets up the loop.'], ['{', 'Open the loop’s block.'], ['    total += i;', 'The indented line is the one that repeats.'], ['}', 'Close the block when the repeated work is done.'], ['System.Console.WriteLine(total);', 'Print once, after the loop has finished.']],
        reveal: '6', win: '1 plus 2 plus 3 is 6. The loop does the adding.'
      }
    ]
  },

  105: {
    goal: 'Ask a database your first question',
    done: 'You can query a database',
    learned: [['`FROM scores`', 'chooses the table'], ['`WHERE points >= 5`', 'keeps only the rows that match'], ['`SUM(points)`', 'boils many rows down to one number']],
    steps: [
      {
        kind: 'walk', lang: 'sql', title: 'Describe what you want', text: 'SQL doesn’t give step by step orders. You describe the rows you want and the database finds them. Here’s a table called `scores` with four rows: Ada 8, Sam 3, Lin 12 and Ada 5.',
        code: 'SELECT player, points\nFROM scores\nWHERE points > 5;',
        intro: 'The database doesn’t start at the top line. Watch where it goes first.', begin: 'Start the query', next: 'Next part',
        stages: [
          [2, 'First it finds the table. All four rows are in play.', { rows: 4 }],
          [3, 'Then it keeps the rows where `points` is more than 5.', { rows: 2 }],
          [1, 'Last, it picks the columns to show.', { rows: 2 }, 'player  points\n------  ------\nAda     8\nLin     12']
        ],
        win: 'FROM, then WHERE, then SELECT. That’s the order it thinks in.'
      },
      {
        kind: 'ask', title: 'Count the matches', text: '`COUNT(*)` gives the number of rows left after `WHERE`.',
        show: [{ caption: 'scores', table: [['player', 'points'], ['Ada', '8'], ['Sam', '3'], ['Lin', '12'], ['Ada', '5']] }, { lang: 'sql', code: 'SELECT COUNT(*)\nFROM scores\nWHERE points < 10;' }],
        label: 'The answer is', accept: ['3'], hints: [[/^2$/, 'Ada has two rows, and each one counts.'], [/^16$/, 'That adds the points. COUNT counts rows.'], [/^4$/, 'One row has 10 or more.']],
        miss: 'Go down the table and count the rows with fewer than 10 points.', win: 'Yes. 8, 3 and 5 are below 10, so three rows match.'
      },
      {
        kind: 'code', lang: 'sql', title: 'Widen the search', text: 'This is a real database. Change the query so a score of exactly 5 is included too.',
        show: { caption: 'scores', table: [['player', 'points'], ['Ada', '8'], ['Sam', '3'], ['Lin', '12'], ['Ada', '5']] },
        setup: "CREATE TABLE scores (player TEXT, points INTEGER); INSERT INTO scores VALUES ('Ada', 8), ('Sam', 3), ('Lin', 12), ('Ada', 5);",
        start: 'SELECT player, points\nFROM scores\nWHERE points > 5;', solution: 'SELECT player, points\nFROM scores\nWHERE points >= 5;',
        checks: [
          { text: 'Show the three scores of 5 or more', ok: r => JSON.stringify(r.rows.map(row => row.join()).sort()) === '["Ada,5","Ada,8","Lin,12"]', tip: r => r.rows.length === 2 ? 'The 5 is still missing. How do you write "greater than or equal to"?' : r.rows.length === 4 ? 'Now Sam’s 3 is in there too. Keep only 5 and above.' : 'I expected three rows, showing player and points: Ada 8, Lin 12 and Ada 5.' },
          { text: 'Choose them with `WHERE`', ok: r => /\bwhere\b/i.test(r.source), tip: 'Use WHERE to do the choosing.' }
        ],
        hints: ['`>` leaves out the number itself.', '`>=` means greater than or equal to.'],
        win: 'Three rows. One extra character changed who made the list.'
      },
      {
        kind: 'code', lang: 'sql', title: 'Add up Ada’s points', text: 'Write a query that adds all of Ada’s points and calls the answer `total`.',
        show: { caption: 'scores', table: [['player', 'points'], ['Ada', '8'], ['Sam', '3'], ['Lin', '12'], ['Ada', '5']] },
        setup: "CREATE TABLE scores (player TEXT, points INTEGER); INSERT INTO scores VALUES ('Ada', 8), ('Sam', 3), ('Lin', 12), ('Ada', 5);",
        start: '-- Add up Ada\'s points\n', solution: "-- Add up Ada's points\nSELECT SUM(points) AS total\nFROM scores\nWHERE player = 'Ada';",
        checks: [
          { text: 'Add the points with `SUM`', ok: r => /\bsum\s*\(\s*(scores\.)?points\s*\)/i.test(r.source), tip: 'Use SUM(points) after SELECT.' },
          { text: 'Get 13 for Ada', ok: r => r.rows.length === 1 && r.rows[0].at(-1) === 13, tip: r => r.rows[0]?.at(-1) === 28 ? '28 is everyone’s points. Use WHERE to keep only Ada.' : 'Ada scored 8 and 5, so the answer should be one row with 13.' },
          { text: 'Name the column `total`', ok: r => r.columns.at(-1)?.toLowerCase() === 'total', tip: 'The number is right. Add AS total so the column has a clear name.' }
        ],
        hints: ['Start with `SELECT SUM(points) AS total`', 'Then `FROM scores`', 'Text goes in single quotes: `WHERE player = \'Ada\'`'],
        win: '13. You asked a real database a real question.'
      }
    ]
  },

  106: {
    goal: 'Read and build a C++ program',
    done: 'You can read a C++ program',
    learned: [['`#include <iostream>`', 'brings in the tools for printing'], ['`std::cout <<`', 'sends a value to the screen'], ['`std::endl`', 'ends the line']],
    steps: [
      {
        kind: 'walk', lang: 'cpp', title: 'Close to the machine', text: 'C++ powers game engines, browsers and operating systems. Its programs are translated into machine code before they run.',
        code: '#include <iostream>\nint main() {\n  int points = 8;\n  int bonus = 2;\n  std::cout << points + bonus << std::endl;\n}', says: 'I can’t run C++ in a browser, so I’ll play its part while you read.',
        intro: 'The arrows on line 5 show which way the data flows.', begin: 'Start at the top',
        stages: [
          [1, 'This brings in the tools for input and output.'],
          [2, 'The program starts running at `main`.'],
          [3, '`int` holds a whole number.', { points: 8 }],
          [4, 'And another.', { points: 8, bonus: 2 }],
          [5, '`<<` sends the sum to `std::cout`, the screen. `std::endl` ends the line.', { points: 8, bonus: 2 }, '10']
        ],
        win: 'Follow the arrows and you can read any line of output.'
      },
      {
        kind: 'ask', title: 'Follow the arrows', text: 'Each `<<` sends one more thing to the screen.',
        show: { lang: 'cpp', code: 'std::cout << 8 << 2 << std::endl;' },
        accept: ['82'], hints: [[/^10$/, 'There’s no + here. Each << prints one thing.'], [/^8 2$/, 'Nothing prints a space between them.']],
        miss: 'It prints 8, then it prints 2, with nothing in between.', win: 'Right. It prints 8, then 2 straight after it.'
      },
      {
        kind: 'pick', title: 'What would the compiler say?', text: 'C++ is checked before it runs. Find the cause of each complaint.',
        rounds: [
          { q: 'The compiler says `cout` was not declared. The line is `cout << 8;` What’s missing?', options: [['`std::` in front of cout', 'Yes. cout belongs to the standard library, and its full name is std::cout.', true], ['Quotes around 8', '8 is a number and prints fine without quotes.'], ['A second `<<`', 'One << is enough to print one thing.']] },
          { q: 'Now it says `std::cout` isn’t a member of `std`. The line itself is right. What’s missing?', options: [['The `main` function', 'That would give a different complaint, at the end of the build.'], ['`#include <iostream>` at the top', 'Correct. Without it, C++ has never heard of std::cout.', true]] },
          { q: 'What does `int half = 5 / 2;` store?', options: [['2.5', 'An int can’t hold a decimal.'], ['2', 'Right. Dividing two whole numbers drops the fraction.', true], ['3', 'C++ doesn’t round here. It drops the fraction.']] }
        ]
      },
      {
        kind: 'order', lang: 'cpp', title: 'Rebuild the program', text: 'This program takes one life away and prints what’s left. Put its lines in order.',
        items: [['#include <iostream>', 'Bring in the printing tools before anything else.'], ['int main() {', 'Open the function where the program starts.'], ['  int lives = 3;', 'The value has to exist before you can change it.'], ['  lives = lives - 1;', 'Change it before printing it.'], ['  std::cout << lives << std::endl;', 'Now print the result.'], ['}', 'The closing bracket goes last.']],
        reveal: '2', win: 'It compiles, runs, and prints 2.'
      }
    ]
  }
};
