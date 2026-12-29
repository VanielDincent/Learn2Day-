// Lessons that follow the university course roadmap.
const showTables = [
  { caption: 'Show', table: [['id', 'title'], ['1', 'Night Signal'], ['2', 'Kitchen Rivals'], ['3', 'Paper Moons']] },
  { caption: 'Genre', table: [['id', 'name'], ['1', 'Drama'], ['2', 'Comedy'], ['3', 'Mystery']] },
  { caption: 'ShowGenre', table: [['show_id', 'genre_id'], ['1', '1'], ['1', '3'], ['2', '2'], ['3', '1'], ['3', '2']] }
];
const showSetup = "CREATE TABLE Show (id INTEGER PRIMARY KEY, title TEXT); CREATE TABLE Genre (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE ShowGenre (show_id INTEGER, genre_id INTEGER);" +
  "INSERT INTO Show VALUES (1, 'Night Signal'), (2, 'Kitchen Rivals'), (3, 'Paper Moons'); INSERT INTO Genre VALUES (1, 'Drama'), (2, 'Comedy'), (3, 'Mystery');" +
  "INSERT INTO ShowGenre VALUES (1, 1), (1, 3), (2, 2), (3, 1), (3, 2);";
const showCheck = "SELECT Show.title, Genre.name FROM Show JOIN ShowGenre ON ShowGenre.show_id = Show.id JOIN Genre ON Genre.id = ShowGenre.genre_id WHERE Show.title = 'Tide Lines'";
const queueCheck = '[tickets.clear(), add("A"), add("B"), serve(), add("C"), serve(), serve(), serve()]';
const registerCheck = '[register("Ana", "ana@example.com"), register("Ann", "ANA@example.com"), register("Bo", "bo@example.com"), people.filter(p => p.email.toLowerCase() === "ana@example.com").length]';
const fileSetup = 'with open("notes.txt", "w") as f:\n    f.write("Buy tape\\nCall Sam\\nShip order 12\\n")\nwith open("empty.txt", "w") as f:\n    f.write("")\ndel f';

Object.assign(lessonPlans, {
  200: {
    goal: 'Write a function that survives bad input',
    done: 'You can write a reliable function',
    learned: [['`sum(scores)`', 'adds up a list'], ['`len(scores)`', 'counts its items'], ['`if not scores:`', 'catches an empty list before it causes trouble']],
    steps: [
      {
        kind: 'walk', lang: 'python', title: 'A function that finds the mean', text: 'The mean is the total divided by the count. Python has a helper for each half.',
        code: 'def mean(scores):\n    total = sum(scores)\n    return total / len(scores)\n\nprint(mean([3, 5]))',
        intro: 'Python reads the function first, then runs the last line.', begin: 'Start',
        stages: [
          [1, 'The function is stored for later.'],
          [5, 'The last line calls it with a list of two scores.', { scores: '[3, 5]' }],
          [2, '`sum` adds the list: 3 plus 5.', { scores: '[3, 5]', total: 8 }],
          [3, '`len` counts 2 items, so this returns 8 / 2.', { scores: '[3, 5]', total: 8 }],
          [5, 'It prints 4.0. Dividing with `/` always gives a decimal number.', {}, '4.0']
        ],
        win: 'Total divided by count.'
      },
      {
        kind: 'ask', title: 'Your turn to be Python', text: 'Use the same function with a longer list.',
        show: { lang: 'python', code: 'def mean(scores):\n    total = sum(scores)\n    return total / len(scores)\n\nprint(mean([2, 4, 6]))' },
        accept: ['4.0', '4'], hints: [[/^12(\.0)?$/, 'That’s the total. Now divide by how many scores there are.'], [/^6(\.0)?$/, 'Divide by the number of scores, which is 3.']],
        miss: 'Add the three scores, then divide by 3.', win: 'Yes. 12 divided by 3 is 4, and Python shows it as 4.0.'
      },
      {
        kind: 'code', lang: 'python', title: 'The empty class', text: 'Nobody has taken the quiz yet, so the list is empty and the program crashes. Make `mean` return `None` when there are no scores.',
        start: 'def mean(scores):\n    total = sum(scores)\n    return total / len(scores)\n\nprint(mean([2, 4, 6]))\nprint(mean([]))',
        solution: 'def mean(scores):\n    if not scores:\n        return None\n    total = sum(scores)\n    return total / len(scores)\n\nprint(mean([2, 4, 6]))\nprint(mean([]))',
        probes: ['mean([2, 4, 6])', 'mean([7])', 'mean([])'],
        checks: [
          { text: '`mean([2, 4, 6])` is still 4', ok: r => r.gives('mean([2, 4, 6])', 4), tip: 'mean([2, 4, 6]) should still be 4.0.' },
          { text: 'It works for a single score', ok: r => r.gives('mean([7])', 7), tip: 'mean([7]) should be 7.0.' },
          { text: '`mean([])` gives `None`', ok: r => r.gives('mean([])', null), tip: 'mean([]) should return None. Handle the empty list inside the function.' }
        ],
        hints: ['Check for the empty list first: `if not scores:`', 'Inside that, `return None` leaves the function before it divides.'],
        win: 'It handles full lists, short lists and empty ones.'
      },
      {
        kind: 'code', lang: 'python', title: 'Build on it', text: '`mean` is ready to use here. Write `above_average` so it returns the scores that are higher than the mean.',
        setup: 'def mean(scores):\n    return sum(scores) / len(scores) if scores else None',
        start: 'def above_average(scores):\n    return scores\n\nprint(above_average([2, 4, 9]))',
        solution: 'def above_average(scores):\n    average = mean(scores)\n    return [score for score in scores if score > average]\n\nprint(above_average([2, 4, 9]))',
        probes: ['above_average([2, 4, 9])', 'above_average([1, 2, 8, 9])', 'above_average([5, 5])', 'above_average([])'],
        checks: [
          { text: '`[2, 4, 9]` gives `[9]`', ok: r => r.gives('above_average([2, 4, 9])', [9]), tip: 'The mean of 2, 4 and 9 is 5, so only 9 should come back, inside a list.' },
          { text: 'It works for a list I haven’t shown you', ok: r => r.gives('above_average([1, 2, 8, 9])', [8, 9]), tip: 'I tried [1, 2, 8, 9] and expected [8, 9].' },
          { text: 'Equal scores and empty lists give `[]`', ok: r => r.gives('above_average([5, 5])', []) && r.gives('above_average([])', []), tip: r => r.gives('above_average([5, 5])', []) ? 'I tried an empty list and expected an empty list back.' : 'With [5, 5] nobody is above the mean, so the answer should be [].' }
        ],
        hints: ['Work out the mean once: `average = mean(scores)`', 'Keep the higher ones: `[score for score in scores if score > average]`'],
        win: 'You used one function to build another. That’s how big programs are made.'
      }
    ]
  },

  201: {
    goal: 'Draw a network and predict where it breaks',
    done: 'You can read a network diagram',
    learned: [['a router', 'passes traffic between networks'], ['a DNS server', 'answers “what’s the address for this name?”'], ['a web server', 'stores a site and answers requests for it']],
    steps: [
      {
        kind: 'sort', title: 'Who does what?', text: 'A simple diagram has four boxes. Match each job to the box that does it.',
        groups: ['Laptop', 'Router', 'DNS server', 'Web server'],
        items: [
          ['Shows the finished page to a person', 0, 'The browser runs on the laptop.'],
          ['Passes traffic between the home network and the internet', 1, 'The router sits between the two networks.'],
          ['Turns example.com into an IP address', 2, 'Name lookups are what DNS is for.'],
          ['Stores the site and answers requests for pages', 3, 'That’s what serving a website means.'],
          ['Sends the first question when you press Enter', 0, 'Everything starts at the laptop.']
        ],
        win: 'Four boxes, four jobs. That’s most of the diagram.'
      },
      {
        kind: 'order', title: 'Draw the arrows', text: 'Now connect the boxes. Put these arrows in the order they happen for a site you haven’t visited before.',
        items: [['Laptop to DNS server: where is example.com?', 'The laptop only has a name, so it has to ask about that first.'], ['DNS server to laptop: 192.0.2.10', 'The question needs an answer.'], ['Laptop to web server: please send the page', 'Now the laptop has an address to send its request to.'], ['Web server to laptop: here’s the page', 'The reply comes last.']],
        win: 'Two round trips: one for the address, one for the page.'
      },
      {
        kind: 'pick', title: 'Break it on purpose', text: 'A good diagram lets you predict what fails. Remember that all traffic leaving the house goes through the router.',
        rounds: [
          { q: 'The DNS server stops answering. What fails first when you visit a new site?', options: [['The name lookup', 'Right. Without an address, the laptop has nowhere to send its request.', true], ['The page request', 'It never gets that far.'], ['The laptop’s screen', 'The laptop itself is fine.']] },
          { q: 'The router is unplugged. What can the laptop still do?', options: [['Look up new names', 'Those questions have to go through the router.'], ['Open files already saved on it', 'Yes. Local files don’t need the network.', true], ['Load a site by its IP address', 'The request still has to leave the house.']] },
          { q: 'The page loads for your neighbour but not for you. Which box is probably fine?', options: [['Your router', 'It’s one of the suspects, because only you use it.'], ['The web server', 'Correct. It’s answering someone else right now.', true], ['Your laptop', 'It’s one of the suspects too.']] }
        ]
      }
    ]
  },

  202: {
    goal: 'Collect less, and protect people better',
    done: 'You can design for privacy',
    learned: [['purpose', 'every field needs a reason you could explain'], ['data minimisation', 'ask for the least that does the job'], ['retention', 'decide when data gets deleted']],
    steps: [
      {
        kind: 'sort', title: 'Do you really need that?', text: 'You’re designing a form for a computer help desk. Its only purpose is to fix problems. Decide what belongs on it.',
        groups: ['Collect', 'Leave out'],
        items: [
          ['An email address to reply to', 0, 'You can’t help someone you can’t answer.'],
          ['What went wrong', 0, 'That’s the reason the form exists.'],
          ['Date of birth', 1, 'Fixing a laptop doesn’t depend on someone’s age.'],
          ['The device and software version', 0, 'The fix often depends on it.'],
          ['Home address', 1, 'You reply by email, so it has no job to do.'],
          ['Account password', 1, 'Support never needs it, and asking teaches people to hand it over.']
        ],
        win: 'Data you never collect can’t be leaked.'
      },
      {
        kind: 'pick', title: 'Make the call', text: 'Privacy by design means settling these questions before anyone fills in the form.',
        rounds: [
          { q: 'You need to know whether someone is over 18. What’s the least you can ask?', options: [['Their date of birth', 'That tells you far more than you need.'], ['A yes or no: are you 18 or over?', 'Right. It answers the question and nothing else.', true], ['A photo of their ID', 'That collects a name, an address and an ID number too.']] },
          { q: 'The team wants to keep every ticket forever, just in case. What’s better?', options: [['Keep them. Storage is cheap', 'The cost isn’t storage. It’s what a leak would expose.'], ['Set a date to delete them, based on how long they’re useful', 'Yes. Old data brings risk without bringing value.', true]] },
          { q: 'Marketing asks for the help desk’s email list. What do you say?', options: [['Send it, since we already have the addresses', 'People gave them to get help, not adverts.'], ['No, unless those people agree to it', 'Correct. A new purpose needs a new yes.', true], ['Send it without the names', 'An email address still identifies someone.']] }
        ]
      },
      {
        kind: 'sort', title: 'Defend your choices', text: 'Someone asks why each field is on the form. Which reasons would hold up?',
        groups: ['Good reason', 'Weak reason'],
        items: [
          ['We ask for the device so we can send the right instructions', 0, 'It links the field to the task.'],
          ['We might find a use for it later', 1, 'If there’s no use today, don’t collect it today.'],
          ['We ask for an email so we can reply', 0, 'It’s simple and true.'],
          ['Every other form has it', 1, 'Their purpose may be different from yours.'],
          ['It’s only one more box', 1, 'Each box is one more thing to protect.']
        ],
        win: 'If you can’t explain a field in one sentence, drop it.'
      }
    ]
  },

  203: {
    goal: 'Run a help desk with a queue',
    done: 'You can build a queue',
    learned: [['a queue', 'first in, first out'], ['`append`', 'joins the back of the line'], ['`popleft`', 'serves the front of the line']],
    steps: [
      {
        kind: 'walk', lang: 'python', title: 'First come, first served', text: 'A queue works like a line at a counter. Python’s version is called `deque`, said like “deck”.',
        code: 'from collections import deque\nline = deque()\nline.append("A")\nline.append("B")\nserved = line.popleft()\nline.append("C")\nprint(list(line))',
        intro: 'Keep an eye on who’s at the front.',
        stages: [
          [1, 'Bring in `deque` from Python’s own library.'],
          [2, 'The line starts empty.', { line: 'empty' }],
          [3, 'Ticket A joins the back. It’s also at the front, because it’s alone.', { line: 'A' }],
          [4, 'B joins behind A.', { line: 'A, B' }],
          [5, '`popleft` serves whoever is at the front, so A leaves.', { line: 'B', served: 'A' }],
          [6, 'C joins the back, behind B.', { line: 'B, C', served: 'A' }],
          [7, 'B has waited longest, so B is next.', { line: 'B, C', served: 'A' }, "['B', 'C']"]
        ],
        win: 'Join at the back, leave from the front.'
      },
      {
        kind: 'ask', title: 'Who’s next?', text: '`line[0]` is the person at the front.',
        show: { lang: 'python', code: 'line = deque()\nline.append("Kim")\nline.append("Lee")\nline.popleft()\nline.append("Max")\nline.popleft()\nprint(line[0])' },
        accept: ['Max'], hints: [[/^lee$/, 'Lee was at the front, but then the second popleft served Lee.'], [/^kim$/, 'Kim was served first.']],
        miss: 'Write the line down and cross off the front name at each popleft.', win: 'Yes. Kim and Lee have been served, so only Max is left.'
      },
      {
        kind: 'code', lang: 'python', title: 'Open the help desk', text: 'Finish both functions. `add` puts a ticket at the back. `serve` removes and returns the oldest one, or returns `None` if nobody is waiting.',
        start: 'from collections import deque\n\ntickets = deque()\n\ndef add(ticket):\n    pass\n\ndef serve():\n    pass\n\nadd("Printer jam")\nadd("Lost password")\nprint(serve())',
        solution: 'from collections import deque\n\ntickets = deque()\n\ndef add(ticket):\n    tickets.append(ticket)\n\ndef serve():\n    if not tickets:\n        return None\n    return tickets.popleft()\n\nadd("Printer jam")\nadd("Lost password")\nprint(serve())',
        probes: [queueCheck],
        checks: [
          { text: 'The oldest ticket is served first', ok: r => r.probes[queueCheck]?.[3] === 'A' || r.prints('Printer jam'), tip: r => r.prints('Lost password') ? 'That served the newest ticket. The one that has waited longest goes first.' : 'serve() should remove the front ticket and return it.' },
          { text: 'The order holds as tickets come and go', ok: r => ['A', 'B', 'C'].every((ticket, i) => r.probes[queueCheck]?.[[3, 5, 6][i]] === ticket), tip: r => r.probes[queueCheck]?.error === 'IndexError' ? 'serve() crashed when nobody was waiting. Check for an empty queue first.' : 'I added A and B, served one, added C, then served the rest. I expected A, B, C.' },
          { text: 'An empty queue gives `None`', ok: r => Array.isArray(r.probes[queueCheck]) && r.probes[queueCheck][7] === null, tip: 'When nobody is waiting, serve() should return None.' }
        ],
        hints: ['`tickets.append(ticket)` adds to the back.', '`tickets.popleft()` takes from the front, but crashes on an empty queue.', 'Check first: `if not tickets:` then `return None`'],
        win: 'Everyone gets served, in the order they arrived.'
      },
      {
        kind: 'pick', title: 'Queue or stack?', text: 'A stack is the opposite of a queue: the last thing in is the first thing out. Choose the right one for each job.',
        rounds: [
          { q: 'The Undo button in a text editor', options: [['Queue', 'That would undo the first thing you ever typed.'], ['Stack', 'Right. Undo reverses your latest change first.', true]] },
          { q: 'Documents waiting for a shared printer', options: [['Queue', 'Yes. Whoever sent theirs first gets it first.', true], ['Stack', 'The first person might wait all day while new jobs jump ahead.']] },
          { q: 'The Back button in a browser', options: [['Queue', 'You’d jump back to the first page you opened.'], ['Stack', 'Correct. Back takes you to the page you just left.', true]] }
        ]
      }
    ]
  },

  204: {
    goal: 'Design a TV show database',
    done: 'You can link tables together',
    learned: [['many to many', 'a show has several genres, and a genre has several shows'], ['a linking table', 'one row for each pair'], ['`JOIN ... ON`', 'matches rows that belong together']],
    steps: [
      {
        kind: 'pick', title: 'Where do the genres go?', text: 'You’re building a catalogue. A show can have several genres, and each genre covers many shows.',
        rounds: [
          { q: 'How do you store that a show is both Drama and Mystery?', options: [['One text column holding "Drama, Mystery"', 'Finding every Drama would mean searching inside text, and typos would hide shows.'], ['Columns named genre1, genre2 and genre3', 'What about a fourth genre? And every search has to look in three places.'], ['A separate table with one row for each pair of show and genre', 'Yes. It’s called a linking table, and it handles any number of genres.', true]] },
          { q: 'The linking table stores ids instead of names. Why?', options: [['Ids stay the same when a title is corrected', 'Right. Change the title once and every link still works.', true], ['Ids are more secure', 'They aren’t secret. The benefit is that they don’t change.']] }
        ]
      },
      {
        kind: 'ask', title: 'Read the links', text: 'Follow the ids. `ShowGenre` connects the other two tables.',
        show: [...showTables, { lang: 'sql', code: 'SELECT COUNT(*)\nFROM ShowGenre\nWHERE show_id = 3;' }],
        label: 'The answer is', accept: ['2', 'two'], hints: [[/^1$/, 'Look down the show_id column of ShowGenre. How many 3s are there?'], [/^3$/, 'That’s the id you’re looking for. How many rows have it?']],
        miss: 'Count the rows in ShowGenre where show_id is 3.', win: 'Yes. Paper Moons has two genres: Drama and Comedy.'
      },
      {
        kind: 'code', lang: 'sql', title: 'Find the dramas', text: 'The two joins are written for you. Run the query to see every pair, then keep only the Drama shows.',
        show: showTables, setup: showSetup,
        start: 'SELECT Show.title, Genre.name\nFROM Show\nJOIN ShowGenre ON ShowGenre.show_id = Show.id\nJOIN Genre ON Genre.id = ShowGenre.genre_id;',
        solution: "SELECT Show.title, Genre.name\nFROM Show\nJOIN ShowGenre ON ShowGenre.show_id = Show.id\nJOIN Genre ON Genre.id = ShowGenre.genre_id\nWHERE Genre.name = 'Drama';",
        checks: [
          { text: 'Show Night Signal and Paper Moons, and nothing else', ok: r => JSON.stringify(r.rows.map(row => row[0]).sort()) === '["Night Signal","Paper Moons"]', tip: r => r.rows.length === 5 ? 'That’s all five pairs. Add a WHERE line to keep only Drama.' : 'I expected two shows: Night Signal and Paper Moons.' },
          { text: 'Choose by genre, using `WHERE`', ok: r => /\bwhere\b[\s\S]*(drama|genre)/i.test(r.source), tip: 'Pick them by genre, so new dramas show up by themselves.' }
        ],
        hints: ['Move the semicolon to the end of a new last line.', 'The new line is `WHERE Genre.name = \'Drama\';`'],
        win: 'Three tables, one answer.'
      },
      {
        kind: 'code', lang: 'sql', title: 'Add a new show', text: 'Tide Lines has just been released, and it’s a Mystery. Add the show with id 4, then link it to its genre.',
        show: showTables, setup: showSetup, probes: ['SELECT COUNT(*) FROM Show WHERE title = \'Tide Lines\'', showCheck],
        start: '-- 1. Add the show\n\n-- 2. Link it to Mystery\n',
        solution: "-- 1. Add the show\nINSERT INTO Show (id, title) VALUES (4, 'Tide Lines');\n-- 2. Link it to Mystery\nINSERT INTO ShowGenre (show_id, genre_id) VALUES (4, 3);",
        checks: [
          { text: 'Tide Lines is in the `Show` table', ok: r => r.gives("SELECT COUNT(*) FROM Show WHERE title = 'Tide Lines'", [[1]]), tip: 'Insert one row into Show, with the id 4 and the title \'Tide Lines\'.' },
          { text: 'It’s linked to Mystery', ok: r => r.gives(showCheck, [['Tide Lines', 'Mystery']]), tip: 'The show is there. Now add a row to ShowGenre that pairs show 4 with the id for Mystery.' }
        ],
        hints: ['`INSERT INTO Show (id, title) VALUES (4, \'Tide Lines\');`', 'Look up Mystery’s id in the Genre table.', '`INSERT INTO ShowGenre (show_id, genre_id) VALUES (4, 3);`'],
        win: 'One row for the show, one row for the link. No table had to change shape.'
      }
    ]
  },

  205: {
    goal: 'Build a form that helps people get it right',
    done: 'You can design a form with clear states',
    learned: [['empty', 'nothing typed yet, so don’t complain'], ['invalid', 'say what’s wrong and how to fix it'], ['`/^\\d+$/`', 'matches text made only of digits']],
    steps: [
      {
        kind: 'sort', title: 'Three states of one box', text: 'A garage form asks for a vehicle’s mileage as a whole number. Before drawing it, decide how the form should treat each entry.',
        groups: ['Empty', 'Invalid', 'Ready to save'],
        items: [
          ['Nothing typed yet', 0, 'The person hasn’t started, so there’s nothing to correct.'],
          ['`45210`', 2, 'It’s a whole number and a believable mileage.'],
          ['`-20`', 1, 'A vehicle can’t have driven less than zero miles.'],
          ['`about 45k`', 1, 'A person understands it, but the form needs a number.'],
          ['`0`', 2, 'A brand new vehicle can really have 0 miles.']
        ],
        win: 'Zero is the one people forget. It’s a real answer, not a missing one.'
      },
      {
        kind: 'pick', title: 'Say it kindly', text: 'The words and the timing matter as much as the check itself.',
        rounds: [
          { q: 'Someone types “about 45k”. Which message helps most?', options: [['Invalid input', 'It says something’s wrong, but not what.'], ['Enter the mileage as a whole number, such as 45210', 'Yes. It says what to do and shows an example.', true], ['Error 422: validation failed', 'That’s written for the programmer.']] },
          { q: 'When should the message appear?', options: [['As soon as the page opens', 'They haven’t done anything yet.'], ['After they leave the box or try to save', 'Right. Let people finish typing first.', true]] }
        ]
      },
      {
        kind: 'code', lang: 'javascript', title: 'Teach the form', text: 'Finish `checkMileage`. It should return `"empty"` for nothing or only spaces, `"ready"` for a whole number of 0 or more, and `"invalid"` for anything else.',
        start: 'function checkMileage(text) {\n  if (text === "") {\n    return "empty";\n  }\n  return "ready";\n}\n\nconsole.log(checkMileage("about 45k"));',
        solution: 'function checkMileage(text) {\n  if (text.trim() === "") {\n    return "empty";\n  }\n  if (/^\\d+$/.test(text)) {\n    return "ready";\n  }\n  return "invalid";\n}\n\nconsole.log(checkMileage("about 45k"));',
        probes: ['checkMileage("")', 'checkMileage("   ")', 'checkMileage("45210")', 'checkMileage("0")', 'checkMileage("about 45k")', 'checkMileage("-20")', 'checkMileage("12.5")'],
        checks: [
          { text: 'Nothing, or only spaces, is `"empty"`', ok: r => r.gives('checkMileage("")', 'empty') && r.gives('checkMileage("   ")', 'empty'), tip: r => r.gives('checkMileage("")', 'empty') ? 'I typed three spaces. That should count as empty too.' : 'checkMileage("") should return "empty".' },
          { text: '45210 and 0 are `"ready"`', ok: r => r.gives('checkMileage("45210")', 'ready') && r.gives('checkMileage("0")', 'ready'), tip: r => r.gives('checkMileage("45210")', 'ready') ? '0 is a real mileage. It should be ready.' : 'checkMileage("45210") should return "ready".' },
          { text: 'about 45k, -20 and 12.5 are `"invalid"`', ok: r => ['about 45k', '-20', '12.5'].every(text => r.gives('checkMileage("' + text + '")', 'invalid')), tip: r => { const missed = ['about 45k', '-20', '12.5'].find(text => !r.gives('checkMileage("' + text + '")', 'invalid')); return 'I typed ' + missed + ' and it wasn’t marked invalid.'; } }
        ],
        hints: ['`text.trim()` removes spaces from both ends.', '`/^\\d+$/.test(text)` is true when the text is made only of digits.', 'Return `"invalid"` on the last line, for whatever is left over.'],
        win: 'Seven entries checked, seven right answers.'
      }
    ]
  },

  206: {
    goal: 'Count the way a computer does',
    done: 'You can read and write binary',
    learned: [['a bit', 'a single 0 or 1'], ['place values', '128, 64, 32, 16, 8, 4, 2, 1'], ['a byte', 'eight bits, enough for 0 to 255']],
    steps: [
      {
        kind: 'bits', title: 'Eight switches', text: 'A computer stores numbers with switches that are on or off. Each switch has a value, and the number is the sum of the ones that are on.',
        targets: [13, 14, 65], says: 'Press the switches until they add up to 13.',
        win: '65 it is. That’s also the number computers use for the letter A.'
      },
      {
        kind: 'ask', title: 'Now read one', text: 'Going from left to right, the places are worth 128, 64, 32, 16, 8, 4, 2 and 1.',
        show: { text: '128  64  32  16   8   4   2   1\n  0   0   0   0   1   0   1   0' }, label: 'This number is',
        accept: ['10', 'ten'], hints: [[/^0*1010$/, 'Those are the bits themselves. Add up the values above the 1s.'], [/^2$/, 'Two bits are on. What are they worth together?'], [/^5$/, 'Check the places. The bits that are on sit under 8 and 2.']],
        miss: 'Find the 1s, then add the values above them.', win: 'Yes. 8 plus 2 is 10.'
      },
      {
        kind: 'ask', title: 'How high can it go?', text: 'Imagine all eight switches are on.',
        show: { text: '128  64  32  16   8   4   2   1\n  1   1   1   1   1   1   1   1' }, label: 'The biggest number eight bits can hold is',
        accept: ['255'], hints: [[/^256$/, 'That’s how many different numbers there are. They start at 0, so the biggest is one less.'], [/^128$/, 'That’s just the first switch. Add the rest.']],
        miss: 'Add 128, 64, 32, 16, 8, 4, 2 and 1.', win: 'Right. Eight bits hold 256 different numbers, from 0 to 255.'
      },
      {
        kind: 'code', lang: 'python', title: 'Teach Python the trick', text: 'Finish `to_bits` so it turns a number into eight bits. Work through the places from the biggest to the smallest.',
        start: 'def to_bits(number):\n    bits = ""\n    for place in [128, 64, 32, 16, 8, 4, 2, 1]:\n        bits = bits + "0"\n    return bits\n\nprint(to_bits(13))',
        solution: 'def to_bits(number):\n    bits = ""\n    for place in [128, 64, 32, 16, 8, 4, 2, 1]:\n        if number >= place:\n            bits = bits + "1"\n            number = number - place\n        else:\n            bits = bits + "0"\n    return bits\n\nprint(to_bits(13))',
        probes: ['to_bits(13)', 'to_bits(0)', 'to_bits(200)', 'to_bits(255)'],
        checks: [
          { text: '13 becomes 00001101', ok: r => r.gives('to_bits(13)', '00001101'), tip: r => r.gives('to_bits(13)', '00000000') ? 'Every bit is 0. When the number is at least as big as the place, add a "1".' : r.gives('to_bits(13)', '00001111') ? 'After you use a place, take its value away from number.' : 'to_bits(13) should give the text 00001101.' },
          { text: '0 becomes eight zeros', ok: r => r.gives('to_bits(0)', '00000000'), tip: 'to_bits(0) should still have eight digits.' },
          { text: '200 and 255 work too', ok: r => r.gives('to_bits(200)', '11001000') && r.gives('to_bits(255)', '11111111'), tip: 'I tried 200 and expected 11001000, then 255 and expected 11111111.' }
        ],
        hints: ['Ask at each place: `if number >= place:`', 'If so, add `"1"` and take the place away: `number = number - place`', 'Otherwise, add `"0"`.'],
        win: 'You wrote the same conversion you did by hand.'
      }
    ]
  },

  207: {
    goal: 'Review who still has access, and why',
    done: 'You can run an access review',
    learned: [['an access review', 'a regular check that access still matches the job'], ['an active flag', 'shows whether someone still works there'], ['one yes, one no', 'test what should work and what shouldn’t']],
    steps: [
      {
        kind: 'sort', title: 'Keep it or remove it?', text: 'You’re reviewing a made-up service desk. Agents answer tickets, managers read reports, and students see their own tickets.',
        groups: ['Keep', 'Remove'],
        items: [
          ['Agents can edit open tickets', 0, 'That’s their job.'],
          ['Students can edit other students’ tickets', 1, 'Students should only see their own.'],
          ['Managers can view reports', 0, 'It matches the role.'],
          ['Last summer’s intern still has agent access', 1, 'They’ve left, so the access should have left with them.'],
          ['Students can view their own tickets', 0, 'It’s exactly what the role allows.'],
          ['The shared “front desk” login can change roles', 1, 'With a shared login, you could never tell who did it.']
        ],
        win: 'Three to remove. Most reviews turn up something like this.'
      },
      {
        kind: 'code', lang: 'python', title: 'Find the leavers', text: 'Finish `to_remove`. It should return the names of accounts whose owner is no longer active.',
        start: 'accounts = [\n    {"name": "Ana", "role": "agent", "active": True},\n    {"name": "Ben", "role": "agent", "active": False},\n    {"name": "Cam", "role": "admin", "active": True},\n    {"name": "Dee", "role": "admin", "active": False},\n]\n\ndef to_remove(accounts):\n    return []\n\nprint(to_remove(accounts))',
        solution: 'accounts = [\n    {"name": "Ana", "role": "agent", "active": True},\n    {"name": "Ben", "role": "agent", "active": False},\n    {"name": "Cam", "role": "admin", "active": True},\n    {"name": "Dee", "role": "admin", "active": False},\n]\n\ndef to_remove(accounts):\n    return [a["name"] for a in accounts if not a["active"]]\n\nprint(to_remove(accounts))',
        probes: ['to_remove(accounts)', 'to_remove([{"name": "Eli", "role": "agent", "active": False}])', 'to_remove([{"name": "Fay", "role": "admin", "active": True}])'],
        checks: [
          { text: 'Find Ben and Dee', ok: r => r.gives('to_remove(accounts)', ['Ben', 'Dee']), tip: r => r.gives('to_remove(accounts)', ['Ana', 'Cam']) ? 'Those two still work here. You want the ones who aren’t active.' : 'to_remove(accounts) should return ["Ben", "Dee"], just the names.' },
          { text: 'It works for a different list', ok: r => r.gives('to_remove([{"name": "Eli", "role": "agent", "active": False}])', ['Eli']) && r.gives('to_remove([{"name": "Fay", "role": "admin", "active": True}])', []), tip: 'I tried a different list of people. Work from the accounts passed in, not from the names you can see.' }
        ],
        hints: ['Loop through the accounts and look at `a["active"]`.', '`[a["name"] for a in accounts if not a["active"]]` does it in one line.'],
        win: 'Run it every month and nobody gets forgotten.'
      },
      {
        kind: 'pick', title: 'Prove the change worked', text: 'You removed the students’ right to edit each other’s tickets. Now check it.',
        rounds: [
          { q: 'Which pair of tests is best?', options: [['A student views their own ticket, and a student edits someone else’s', 'Yes. The first should work and the second should be refused.', true], ['Two different students view their own tickets', 'Both should work, so you’d never see a refusal.'], ['An admin edits a ticket, twice', 'You didn’t change anything for admins.']] },
          { q: 'Dee is inactive and has the admin role. Why deal with that account first?', options: [['Admin accounts can do the most damage', 'Right. Start where the risk is highest.', true], ['D comes early in the alphabet', 'Order by risk, not by name.']] }
        ]
      }
    ]
  },

  208: {
    goal: 'Handle messy input in two languages',
    done: 'You can compare how languages behave',
    learned: [['`float("abc")`', 'Python stops with a ValueError'], ['`Number("abc")`', 'JavaScript carries on with NaN'], ['a finite number', 'one that isn’t infinity or “not a number”']],
    steps: [
      {
        kind: 'ask', title: 'A JavaScript surprise', text: 'Someone presses Enter without typing anything. JavaScript tries to turn that empty text into a number.',
        show: { lang: 'javascript', code: 'console.log(Number(""));' },
        accept: ['0'], hints: [[/nan|error|undefined|null|nothing/, 'That would make sense, but JavaScript picks an actual number here.']],
        miss: 'It’s a number, and a dangerous one, because it looks like a real score.', win: 'Yes. Empty text becomes 0, so a blank answer could count as a score of zero.'
      },
      {
        kind: 'pick', title: 'What does Python do?', text: 'Same problem, different language, different choices.',
        rounds: [
          { q: 'What happens with `float("")` in Python?', options: [['It gives 0.0', 'That’s closer to what JavaScript does.'], ['It stops with a ValueError', 'Right. Python refuses to guess.', true], ['It gives None', 'Python would rather raise an error than quietly return nothing.']] },
          { q: 'And `float("nan")`?', options: [['It stops with a ValueError', 'Surprisingly, it doesn’t.'], ['It works, and gives a value that isn’t a usable number', 'Yes. So converting isn’t enough. You also have to check the result is finite.', true]] }
        ]
      },
      {
        kind: 'code', lang: 'python', title: 'Clean it up in Python', text: 'Make `read_scores` skip anything that isn’t a normal number, instead of crashing.',
        start: 'import math\n\ndef read_scores(texts):\n    scores = []\n    for text in texts:\n        scores.append(float(text))\n    return scores\n\nprint(read_scores(["8", "", "abc", "9.5"]))',
        solution: 'import math\n\ndef read_scores(texts):\n    scores = []\n    for text in texts:\n        try:\n            score = float(text)\n        except ValueError:\n            continue\n        if math.isfinite(score):\n            scores.append(score)\n    return scores\n\nprint(read_scores(["8", "", "abc", "9.5"]))',
        probes: ['read_scores(["8", "", "abc", "9.5"])', 'read_scores(["nan", "inf", "4"])', 'read_scores([])'],
        checks: [
          { text: 'Keep 8 and 9.5, and skip blank and abc', ok: r => r.gives('read_scores(["8", "", "abc", "9.5"])', [8, 9.5]), tip: 'I expected [8.0, 9.5].' },
          { text: 'Skip `nan` and `inf` as well', ok: r => r.gives('read_scores(["nan", "inf", "4"])', [4]), tip: 'I tried "nan", "inf" and "4" and expected only 4.0. math.isfinite can tell them apart.' },
          { text: 'An empty list gives an empty list', ok: r => r.gives('read_scores([])', []), tip: 'read_scores([]) should return [].' }
        ],
        hints: ['Put the conversion inside `try:` and add `except ValueError:` below it.', '`continue` skips to the next item.', 'Before saving a score, check `if math.isfinite(score):`'],
        win: 'Bad input goes in, and only good numbers come out.'
      },
      {
        kind: 'code', lang: 'javascript', title: 'Now in JavaScript', text: 'Same job, different traps. Nothing crashes here, but look at what comes out.',
        start: 'function readScores(texts) {\n  return texts.map(Number);\n}\n\nconsole.log(readScores(["8", "", "abc", "9.5"]));',
        solution: 'function readScores(texts) {\n  return texts\n    .filter(text => text.trim() !== "")\n    .map(Number)\n    .filter(Number.isFinite);\n}\n\nconsole.log(readScores(["8", "", "abc", "9.5"]));',
        probes: ['readScores(["8", "", "abc", "9.5"])', 'readScores(["Infinity", "  ", "4"])', 'readScores(["0"])'],
        checks: [
          { text: 'Keep 8 and 9.5, and skip blank and abc', ok: r => r.gives('readScores(["8", "", "abc", "9.5"])', [8, 9.5]), tip: r => r.gives('readScores(["8", "", "abc", "9.5"])', [8, 0, 9.5]) ? 'The blank became 0. Take blanks out before converting.' : 'I expected [8, 9.5].' },
          { text: 'Skip Infinity and spaces', ok: r => r.gives('readScores(["Infinity", "  ", "4"])', [4]), tip: 'I tried "Infinity", two spaces and "4", and expected only 4.' },
          { text: 'Keep a real score of 0', ok: r => r.gives('readScores(["0"])', [0]), tip: 'Someone really can score 0. Make sure "0" is kept.' }
        ],
        hints: ['Remove blanks first: `texts.filter(text => text.trim() !== "")`', 'After converting, `.filter(Number.isFinite)` drops NaN and Infinity.'],
        win: 'Same result, two languages. Now you know where each one bites.'
      }
    ]
  },

  209: {
    goal: 'See how sorting really works',
    done: 'You can explain two sorting methods',
    learned: [['merge sort', 'splits the list, sorts the halves and zips them together'], ['quicksort', 'picks a pivot and puts smaller values to its left'], ['a fair test', 'gives both methods a copy of the same list']],
    steps: [
      {
        kind: 'walk', lang: 'text', title: 'Merging two sorted piles', text: 'Merge sort relies on one simple idea: two sorted piles are easy to combine. Compare the front cards and take the smaller one.',
        code: 'Compare 2 and 3, take 2\nCompare 7 and 3, take 3\nCompare 7 and 5, take 5\nOnly 7 is left, take it', says: 'Left pile: 2, 7. Right pile: 3, 5.',
        intro: 'You only ever look at the front of each pile.', begin: 'Take the first card', next: 'Next card',
        stages: [
          [1, '2 is smaller, so it goes first.', { left: '7', right: '3, 5', merged: '2' }],
          [2, '3 beats 7.', { left: '7', right: '5', merged: '2, 3' }],
          [3, '5 beats 7 as well. The right pile is now empty.', { left: '7', right: 'empty', merged: '2, 3, 5' }],
          [4, 'With one pile empty, the rest of the other goes straight on the end.', { left: 'empty', right: 'empty', merged: '2, 3, 5, 7' }, '[2, 3, 5, 7]']
        ],
        win: 'Four cards, three comparisons, perfectly sorted.'
      },
      {
        kind: 'ask', title: 'Quicksort’s first move', text: 'Quicksort picks one value, called the pivot. Everything smaller moves to its left and everything bigger to its right.',
        show: { text: 'Pivot: 4\nOther values: 6, 2, 9, 1' }, label: 'How many values go to the left of the pivot?',
        accept: ['2', 'two'], hints: [[/^4$/, 'Only the ones smaller than 4 go to the left.']],
        miss: 'Count the values that are smaller than 4.', win: 'Yes. 2 and 1 go left, 6 and 9 go right. Then each side is sorted the same way.'
      },
      {
        kind: 'code', lang: 'python', title: 'Fix the merge', text: 'This merge loses a card. Run it, spot what’s missing, and make sure leftovers are kept.',
        start: 'def merge(left, right):\n    merged = []\n    while left and right:\n        if left[0] <= right[0]:\n            merged.append(left.pop(0))\n        else:\n            merged.append(right.pop(0))\n    return merged\n\nprint(merge([2, 7], [3, 5]))',
        solution: 'def merge(left, right):\n    merged = []\n    while left and right:\n        if left[0] <= right[0]:\n            merged.append(left.pop(0))\n        else:\n            merged.append(right.pop(0))\n    return merged + left + right\n\nprint(merge([2, 7], [3, 5]))',
        probes: ['merge([2, 7], [3, 5])', 'merge([], [1, 2])', 'merge([1, 4, 8, 9], [2])', 'merge([], [])'],
        checks: [
          { text: '`[2, 7]` and `[3, 5]` make `[2, 3, 5, 7]`', ok: r => r.gives('merge([2, 7], [3, 5])', [2, 3, 5, 7]), tip: r => r.gives('merge([2, 7], [3, 5])', [2, 3, 5]) ? 'The 7 is gone. The loop stops when one pile is empty, but the other may still have cards.' : 'I expected [2, 3, 5, 7].' },
          { text: 'It works when one pile starts empty', ok: r => r.gives('merge([], [1, 2])', [1, 2]) && r.gives('merge([], [])', []), tip: 'I tried an empty pile with [1, 2] and expected [1, 2].' },
          { text: 'It keeps several leftovers in order', ok: r => r.gives('merge([1, 4, 8, 9], [2])', [1, 2, 4, 8, 9]), tip: 'I tried [1, 4, 8, 9] with [2] and expected [1, 2, 4, 8, 9].' }
        ],
        hints: ['When the loop ends, one of the piles might not be empty.', 'Lists can be joined with +, and adding an empty list changes nothing: `merged + left + right`'],
        win: 'No card left behind.'
      },
      {
        kind: 'pick', title: 'Race them fairly', text: 'Now you want to know which method is faster. Set up a fair test.',
        rounds: [
          { q: 'Some sorts change the list you give them. What do you do between runs?', options: [['Use the same list again', 'After the first run it’s already sorted, so the second method gets an easier job.'], ['Give each run a fresh copy of the original', 'Yes. Both methods face exactly the same work.', true]] },
          { q: 'One run takes 3 milliseconds and the next takes 5. What do you do?', options: [['Report the 3, because it’s faster', 'You’d be choosing the answer you like.'], ['Repeat it many times and compare typical results', 'Right. Other programs on the computer make single runs unreliable.', true]] },
          { q: 'Quicksort always uses the first value as its pivot. Which list slows it down most?', options: [['A shuffled list', 'That usually splits into two decent halves.'], ['A list that’s already sorted', 'Correct. Nothing is smaller than the first value, so each step removes only one item.', true]] }
        ]
      }
    ]
  },

  210: {
    goal: 'Read files without damaging them',
    done: 'You can work with files safely',
    learned: [['`with open(...) as file:`', 'opens a file and closes it for you'], ['`"w"` mode', 'empties an existing file straight away'], ['`print(text, end="")`', 'prints without adding an extra line']],
    steps: [
      {
        kind: 'walk', lang: 'python', title: 'A file is a stream', text: 'Reading a file is like following text with your finger. Each read carries on from where the last one stopped.',
        code: 'with open("notes.txt") as file:\n    first = file.readline()\n    rest = file.read()\nprint(rest)', says: 'notes.txt has three lines: Buy tape, Call Sam, Ship order 12.',
        intro: 'Watch what’s left for `rest` after `first` has been read.',
        stages: [
          [1, 'Open the file for reading. Your finger is on the first letter.', {}],
          [2, '`readline` reads up to the end of the first line.', { first: 'Buy tape' }],
          [3, '`read` takes everything that’s left. The first line is already behind you.', { first: 'Buy tape', rest: 'Call Sam, Ship order 12' }],
          [4, 'The file was closed when the `with` block ended. Now print the rest.', { first: 'Buy tape', rest: 'Call Sam, Ship order 12' }, 'Call Sam\nShip order 12']
        ],
        win: 'Reading moves you forward. It doesn’t start again by itself.'
      },
      {
        kind: 'pick', title: 'One letter can hurt', text: 'The second thing you give `open` is the mode. Leaving it out means read.',
        rounds: [
          { q: 'notes.txt holds a week of work. What does `open("notes.txt", "w")` do to it?', options: [['Nothing, until you write something', 'It happens sooner than that.'], ['Empties it immediately', 'Yes. "w" starts a fresh file, even if you never write a word.', true], ['Adds to the end of it', 'That’s "a", for append.']] },
          { q: 'You only want to show the file on screen. Which mode is safest?', options: [['`"r"`, for read', 'Right. In read mode, a mistake can’t change the file.', true], ['`"w"`, in case you need to edit it', 'You’d lose the contents before you saw them.']] }
        ]
      },
      {
        kind: 'code', lang: 'python', title: 'Show the whole file', text: 'There’s a real `notes.txt` in this lesson. The program prints only its first line. Make it print the whole file, exactly as it is.',
        setup: fileSetup, probes: ['open("notes.txt").read()'],
        start: 'with open("notes.txt") as file:\n    print(file.readline())', solution: 'with open("notes.txt") as file:\n    print(file.read(), end="")',
        checks: [
          { text: 'Print all three lines', ok: r => ['Buy tape', 'Call Sam', 'Ship order 12'].every(line => r.lines.includes(line)), tip: 'I expected three lines: Buy tape, Call Sam and Ship order 12.' },
          { text: 'Add no blank lines between them', ok: r => r.output === 'Buy tape\nCall Sam\nShip order 12', tip: 'There are extra blank lines. Each line in the file already ends with a line break, and print adds another.' },
          { text: 'Leave the file unchanged', ok: r => r.gives('open("notes.txt").read()', 'Buy tape\nCall Sam\nShip order 12\n'), tip: 'notes.txt has changed. Open it without "w".' }
        ],
        hints: ['`file.read()` gives you everything at once.', 'If you loop over the lines, use `print(line, end="")` so print doesn’t add its own line break.'],
        win: 'It matches the original, line for line.'
      },
      {
        kind: 'code', lang: 'python', title: 'Count the lines', text: 'This function says notes.txt has 4 lines and empty.txt has 1. The right answers are 3 and 0. Fix it.',
        setup: fileSetup, probes: ['line_count("notes.txt")', 'line_count("empty.txt")'],
        start: 'def line_count(path):\n    with open(path) as file:\n        return len(file.read().split("\\n"))\n\nprint(line_count("notes.txt"))\nprint(line_count("empty.txt"))',
        solution: 'def line_count(path):\n    with open(path) as file:\n        return len(file.readlines())\n\nprint(line_count("notes.txt"))\nprint(line_count("empty.txt"))',
        checks: [
          { text: 'notes.txt has 3 lines', ok: r => r.gives('line_count("notes.txt")', 3), tip: 'It should say 3. The file ends with a line break, and split counts the empty piece after it.' },
          { text: 'empty.txt has 0 lines', ok: r => r.gives('line_count("empty.txt")', 0), tip: 'An empty file should give 0. Taking 1 away might fix one file and break another.' }
        ],
        hints: ['Python can split a file into lines for you.', '`file.readlines()` gives a list of lines, and an empty list for an empty file.'],
        win: 'Right for a full file, and right for an empty one.'
      }
    ]
  },

  211: {
    goal: 'Model people, events and who’s coming',
    done: 'You can model a real situation',
    learned: [['an entity', 'a thing you keep facts about, like a person'], ['a relationship', 'how two things connect, like attending'], ['a unique key', 'one value that no two records share']],
    steps: [
      {
        kind: 'sort', title: 'Three kinds of record', text: 'You’re building an app for planning get-togethers. Decide which record each fact belongs to.',
        groups: ['Person', 'Gathering', 'Attendance'],
        items: [
          ['Email address', 0, 'It describes the person, whichever events they go to.'],
          ['Start time', 1, 'It’s the same for everyone who comes.'],
          ['Whether Sam is coming on Friday', 2, 'It needs both a person and a gathering.'],
          ['Location', 1, 'It describes the event.'],
          ['When Sam signed up for Friday', 2, 'Sam could sign up for another event at a different time.']
        ],
        win: 'If a fact needs both a person and an event, it belongs to the link between them.'
      },
      {
        kind: 'code', lang: 'javascript', title: 'No duplicate people', text: 'Sam registers twice with the same email in different capitals, and ends up in the list twice. `register` should add new people and return `true`, or return `false` if the email is taken.',
        start: 'const people = [];\n\nfunction register(name, email) {\n  people.push({ name, email });\n  return true;\n}\n\nregister("Sam", "sam@example.com");\nregister("Samuel", "SAM@example.com");\nconsole.log(people.length);',
        solution: 'const people = [];\n\nfunction register(name, email) {\n  const key = email.toLowerCase();\n  if (people.some(person => person.email === key)) {\n    return false;\n  }\n  people.push({ name, email: key });\n  return true;\n}\n\nregister("Sam", "sam@example.com");\nregister("Samuel", "SAM@example.com");\nconsole.log(people.length);',
        probes: [registerCheck],
        checks: [
          { text: 'Sam is only in the list once', ok: r => r.output === '1', tip: 'It should print 1. Compare emails without caring about capitals.' },
          { text: 'New people are added, and get `true`', ok: r => r.probes[registerCheck]?.[0] === true && r.probes[registerCheck]?.[2] === true, tip: 'Someone with a new email should be added, and register should return true.' },
          { text: 'A taken email gets `false`', ok: r => r.probes[registerCheck]?.[1] === false && r.probes[registerCheck]?.[3] === 1, tip: 'I registered ana@example.com and then ANA@example.com. The second should return false and add nobody.' }
        ],
        hints: ['`email.toLowerCase()` makes capitals irrelevant.', '`people.some(person => ...)` tells you whether anyone matches.', 'Check first and `return false`. Only push when nobody matched.'],
        win: 'One person, one record, however they type their email.'
      },
      {
        kind: 'code', lang: 'javascript', title: 'Who’s coming?', text: 'Attendance stores emails, but people want to see names. Return the names of everyone going to a gathering.',
        start: 'const people = [\n  { name: "Ana", email: "ana@example.com" },\n  { name: "Bo", email: "bo@example.com" },\n];\nconst attendance = [\n  { email: "ana@example.com", gathering: "Game night" },\n  { email: "bo@example.com", gathering: "Game night" },\n  { email: "bo@example.com", gathering: "Book club" },\n];\n\nfunction whoIsGoing(gathering) {\n  return [];\n}\n\nconsole.log(whoIsGoing("Game night"));',
        solution: 'const people = [\n  { name: "Ana", email: "ana@example.com" },\n  { name: "Bo", email: "bo@example.com" },\n];\nconst attendance = [\n  { email: "ana@example.com", gathering: "Game night" },\n  { email: "bo@example.com", gathering: "Game night" },\n  { email: "bo@example.com", gathering: "Book club" },\n];\n\nfunction whoIsGoing(gathering) {\n  return attendance\n    .filter(entry => entry.gathering === gathering)\n    .map(entry => people.find(person => person.email === entry.email).name);\n}\n\nconsole.log(whoIsGoing("Game night"));',
        probes: ['whoIsGoing("Game night").slice().sort()', 'whoIsGoing("Book club")', 'whoIsGoing("Picnic")'],
        checks: [
          { text: 'Game night has Ana and Bo', ok: r => r.gives('whoIsGoing("Game night").slice().sort()', ['Ana', 'Bo']), tip: 'whoIsGoing("Game night") should return the names Ana and Bo, not their emails.' },
          { text: 'Book club has only Bo', ok: r => r.gives('whoIsGoing("Book club")', ['Bo']), tip: 'Only Bo signed up for Book club.' },
          { text: 'An event nobody joined gives `[]`', ok: r => r.gives('whoIsGoing("Picnic")', []), tip: 'whoIsGoing("Picnic") should give an empty list.' }
        ],
        hints: ['Start with the right rows: `attendance.filter(entry => entry.gathering === gathering)`', 'Then turn each row into a name with `.map(...)`', '`people.find(person => person.email === entry.email).name` looks up one name.'],
        win: 'You just did a database join by hand.'
      }
    ]
  },

  212: {
    goal: 'Choose tests that leave bugs nowhere to hide',
    done: 'You can design tests at the edges',
    learned: [['a boundary', 'the last value that counts, and the first that doesn’t'], ['a branch', 'one of the paths through an if'], ['a strong test set', 'small, and it fails for every bug you can think of']],
    steps: [
      {
        kind: 'sort', title: 'Know the rule first', text: 'A vehicle app accepts any whole number of miles from 0 to 300,000, including both ends. What should happen to each entry?',
        groups: ['Accept', 'Reject'],
        items: [
          ['0', 0, 'The range includes 0.'],
          ['-1', 1, 'It’s just below the range.'],
          ['300,000', 0, 'The range includes both ends.'],
          ['300,001', 1, 'It’s one past the end.'],
          ['150,000', 0, 'It’s safely in the middle.']
        ],
        win: 'Four of those five sit right at the edges. That’s where bugs live.'
      },
      {
        kind: 'code', lang: 'python', title: 'Catch four bugs', text: 'I have four broken versions of that check, each with one small mistake. List the mileages to test in `cases`. A bug is caught when one of your numbers gets the wrong answer.',
        setup: 'def _valid(miles):\n    return 0 <= miles <= 300000\n_bugs = [\n    lambda miles: 0 < miles <= 300000,\n    lambda miles: -1 <= miles <= 300000,\n    lambda miles: 0 <= miles < 300000,\n    lambda miles: 0 <= miles <= 300001,\n]',
        start: 'cases = [150000]\nprint(cases)', solution: 'cases = [-1, 0, 300000, 300001]\nprint(cases)',
        probes: ['[any(bug(c) != _valid(c) for c in cases) for bug in _bugs]', 'len(cases)'],
        checks: [
          { text: 'Catch the version that’s too strict at the bottom', ok: r => r.probes['[any(bug(c) != _valid(c) for c in cases) for bug in _bugs]']?.[0] === true, tip: '150,000 works in every version, so it catches nothing. Try the lowest mileage that should be accepted.' },
          { text: 'Catch the version that’s too loose at the bottom', ok: r => r.probes['[any(bug(c) != _valid(c) for c in cases) for bug in _bugs]']?.[1] === true, tip: 'One version accepts something just below the range. Which number would show that?' },
          { text: 'Catch the version that’s too strict at the top', ok: r => r.probes['[any(bug(c) != _valid(c) for c in cases) for bug in _bugs]']?.[2] === true, tip: 'One version turns away the highest mileage that should be accepted.' },
          { text: 'Catch the version that’s too loose at the top', ok: r => r.probes['[any(bug(c) != _valid(c) for c in cases) for bug in _bugs]']?.[3] === true, tip: 'One version goes a single mile too far.' },
          { text: 'Use six numbers or fewer', ok: r => r.probes['len(cases)'] <= 6, tip: 'You caught them all. Now drop the numbers that aren’t doing any work.' }
        ],
        hints: ['Numbers in the middle work in every version. Look at the ends of the range.', 'At each end, test the last number that counts and the first one that doesn’t.'],
        win: 'All four caught. Those numbers are called boundary values.'
      },
      {
        kind: 'pick', title: 'Have you been everywhere?', text: 'Each `if` splits a program into paths, called branches. Good tests walk down every one.',
        rounds: [
          { q: 'You’ve tested -5 and 100. Which branch hasn’t run?', show: { lang: 'python', code: 'def check(miles):\n    if miles < 0:\n        return "too low"\n    if miles > 300000:\n        return "too high"\n    return "ok"' }, options: [['The one that returns "too low"', '-5 went there.'], ['The one that returns "too high"', 'Right. You need a number above 300,000.', true], ['The one that returns "ok"', '100 went there.']] },
          { q: 'Every branch has run and every test passes. Is the program free of bugs?', options: [['Yes, everything has been covered', 'A branch can run and still get other values wrong.'], ['Not necessarily', 'Correct. With only -5, 100 and 400,000, you’d miss all four bugs from the last step.', true]] }
        ]
      }
    ]
  },

  213: {
    goal: 'Plan a project you can actually finish',
    done: 'You can plan a project',
    learned: [['a user need', 'what someone is trying to do'], ['an acceptance check', 'how you’ll know it’s done'], ['a dependency', 'something that has to exist first']],
    steps: [
      {
        kind: 'sort', title: 'Need, deliverable or check?', text: 'You’re planning an app that tracks car maintenance. A plan links what people need to what you’ll build and how you’ll know it works.',
        groups: ['User need', 'Deliverable', 'Acceptance check'],
        items: [
          ['Drivers want to know when the oil was last changed', 0, 'It’s about a person and their problem.'],
          ['A page that lists past services', 1, 'It’s something you can build.'],
          ['After saving an oil change, it appears at the top of the list', 2, 'Anyone can try it and say yes or no.'],
          ['A form for adding a service', 1, 'It’s another thing you’ll build.'],
          ['Owners want to prove the car was looked after when they sell it', 0, 'It’s a reason someone would use the app.'],
          ['Saving without a date shows a message and stores nothing', 2, 'It describes a result you can see.']
        ],
        win: 'Every deliverable should trace back to a need, and forward to a check.'
      },
      {
        kind: 'order', title: 'What has to come first?', text: 'Some tasks can’t start until others are finished. Put these in an order that works.',
        items: [['Decide what a service record contains', 'You can’t store or show a record until you know what’s in it.'], ['Build the form that saves a record', 'You need some saved records before there’s anything to list.'], ['Show the saved records in a list', 'You can’t search a list that doesn’t exist.'], ['Let people search the list', 'Build search before you test it with people.'], ['Watch three people use the search', 'Testing with people comes after there’s something to try.']],
        win: 'Each task uses the one before it. That’s a dependency chain.'
      },
      {
        kind: 'pick', title: 'The deadline moves', text: 'You’ve just lost a week. Every project manager faces this sooner or later.',
        rounds: [
          { q: 'What do you change?', options: [['Keep every feature and work faster', 'That’s a hope, not a plan.'], ['Drop search, and finish saving and listing properly', 'Yes. People can use the app without search, but not without saving.', true], ['Skip testing', 'You’d find the same bugs later, in front of users.']] },
          { q: 'How do you tell your client?', options: [['Wait and see if you catch up', 'They lose the chance to plan around it.'], ['Say now what will be ready, what won’t, and why', 'Right. Early news leaves people with options.', true]] }
        ]
      }
    ]
  }
});
