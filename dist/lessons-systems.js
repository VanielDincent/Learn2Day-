// Lessons for cybersecurity and IT fundamentals.
Object.assign(lessonPlans, {
  5: {
    goal: 'Decide who is allowed to do what',
    done: 'You can write an access rule',
    learned: [['authentication', 'proves who you are'], ['authorization', 'decides what you may do'], ['deny by default', 'if no rule says yes, the answer is no']],
    steps: [
      {
        kind: 'pick', title: 'Two different questions', text: 'Signing in answers “who are you?”. Permissions answer “what may you do?”. They have similar names and people mix them up all the time.',
        rounds: [
          { q: 'You type your password and the site knows it’s you. What is that?', options: [['Authentication', 'Right. It proves who you are.', true], ['Authorization', 'That comes next. It decides what you may do.']] },
          { q: 'A student is signed in, but the grade editor refuses to open. Which one is at work?', options: [['Authentication', 'The site already knows who they are.'], ['Authorization', 'Yes. It knows the student, and students may not edit grades.', true]] }
        ]
      },
      {
        kind: 'sort', title: 'Allow or deny?', text: 'Here are the rules for a course website. Apply them to each request, exactly as written.',
        show: { caption: 'Rules', table: [['Role', 'May do'], ['Student', 'View their own grade'], ['Instructor', 'View and edit grades in their own course']] },
        groups: ['Allow', 'Deny'],
        items: [
          ['A student opens their own grade', 0, 'The student rule says so.'],
          ['A student changes their own grade', 1, 'Students may view, not edit.'],
          ['An instructor fixes a grade in their course', 0, 'Instructors may edit grades in their own course.'],
          ['An instructor edits a grade in someone else’s course', 1, 'The rule only covers their own course.'],
          ['Someone who isn’t signed in opens a grade', 1, 'No rule mentions them, so the answer is no.']
        ],
        win: 'The last one matters most. No rule means no access.'
      },
      {
        kind: 'code', lang: 'python', title: 'Write the rule', text: 'Right now `can` says yes to everyone. Make it check the permissions, and refuse roles it has never heard of.',
        start: 'permissions = {\n    "student": ["view_grade"],\n    "instructor": ["view_grade", "edit_grade"],\n}\n\ndef can(role, action):\n    return True\n\nprint(can("student", "edit_grade"))',
        solution: 'permissions = {\n    "student": ["view_grade"],\n    "instructor": ["view_grade", "edit_grade"],\n}\n\ndef can(role, action):\n    return action in permissions.get(role, [])\n\nprint(can("student", "edit_grade"))',
        probes: ['can("student", "view_grade")', 'can("student", "edit_grade")', 'can("instructor", "edit_grade")', 'can("visitor", "view_grade")'],
        checks: [
          { text: 'A student can view but not edit', ok: r => r.gives('can("student", "view_grade")', true) && r.gives('can("student", "edit_grade")', false), tip: 'A student should get True for view_grade and False for edit_grade.' },
          { text: 'An instructor can edit', ok: r => r.gives('can("instructor", "edit_grade")', true), tip: 'can("instructor", "edit_grade") should be True.' },
          { text: 'An unknown role gets False, not an error', ok: r => r.gives('can("visitor", "view_grade")', false), tip: r => r.probes['can("visitor", "view_grade")']?.error ? 'I tried a visitor and the function crashed. A missing role should simply get False.' : 'I tried a visitor. The answer should be False.' }
        ],
        hints: ['`action in some_list` is True when the list contains it.', '`permissions.get(role, [])` gives an empty list when the role doesn’t exist.'],
        win: 'You wrote a rule that says no unless it has a reason to say yes.'
      }
    ]
  },

  6: {
    goal: 'Read a sign-in log like an analyst',
    done: 'You can read an audit log',
    learned: [['an event', 'one line: when, who and what happened'], ['a fact', 'something the log actually shows'], ['`failures.get(user, 0) + 1`', 'counts, even the first time you see a name']],
    steps: [
      {
        kind: 'ask', title: 'Count what’s there', text: 'An audit log records what happened, line by line. This one is made up for practice.',
        show: { caption: 'Sign-in log', table: [['Time', 'User', 'Result'], ['09:00', 'alex', 'failed'], ['09:01', 'sam', 'success'], ['09:02', 'alex', 'failed'], ['09:03', 'alex', 'success']] },
        label: 'Number of failed sign-ins for alex', accept: ['2', 'two'], hints: [[/^3$|^three$/, 'alex appears three times, but one of those was a success.']],
        miss: 'Look for rows where the user is alex and the result is failed.', win: 'Yes. Two failures, then a success.'
      },
      {
        kind: 'sort', title: 'Fact or guess?', text: 'Analysts keep what the log shows apart from what they think it means. Use the same log.',
        show: { caption: 'Sign-in log', table: [['Time', 'User', 'Result'], ['09:00', 'alex', 'failed'], ['09:01', 'sam', 'success'], ['09:02', 'alex', 'failed'], ['09:03', 'alex', 'success']] },
        groups: ['Fact', 'Guess'],
        items: [
          ['The alex account failed to sign in at 09:00', 0, 'It’s right there in the first row.'],
          ['Someone is trying to steal the alex account', 1, 'Possible, but the log can’t show intent.'],
          ['The alex account signed in at 09:03', 0, 'The last row shows it.'],
          ['Alex mistyped the password', 1, 'Likely, but the log doesn’t say why it failed.'],
          ['sam had no failures in this log', 0, 'You can check every row and confirm it.']
        ],
        win: 'Guesses are fine, as long as you label them and go looking for evidence.'
      },
      {
        kind: 'code', lang: 'python', title: 'Let Python count', text: 'Real logs have millions of lines. Fix this program so it counts the failures for each user.',
        start: 'events = [\n    ("alex", "failed"),\n    ("sam", "success"),\n    ("alex", "failed"),\n    ("lin", "failed"),\n    ("alex", "success"),\n]\n\nfailures = {}\nfor user, result in events:\n    failures[user] = 1\n\nprint(failures)',
        solution: 'events = [\n    ("alex", "failed"),\n    ("sam", "success"),\n    ("alex", "failed"),\n    ("lin", "failed"),\n    ("alex", "success"),\n]\n\nfailures = {}\nfor user, result in events:\n    if result == "failed":\n        failures[user] = failures.get(user, 0) + 1\n\nprint(failures)',
        checks: [
          { text: 'Leave out sign-ins that worked', ok: r => r.values.failures && !r.values.failures.sam, tip: 'sam never failed, so sam shouldn’t be counted. Check the result before counting.' },
          { text: 'Count 2 for alex and 1 for lin', ok: r => r.values.failures?.alex === 2 && r.values.failures?.lin === 1, tip: r => r.values.failures?.alex === 3 ? 'alex has 3, so a success is being counted too.' : 'alex should have 2. Add to the old count instead of replacing it.' },
          { text: 'Work it out from `events`', ok: r => r.nodes.some(node => ['For', 'GeneratorExp', 'ListComp', 'DictComp'].includes(node)) && r.values.events?.length === 5, tip: 'Leave the five events as they are and loop through them.' }
        ],
        hints: ['Inside the loop, start with `if result == "failed":`', '`failures.get(user, 0)` gives the count so far, or 0 for a new name.'],
        win: 'The same few lines would work on a million events.'
      }
    ]
  },

  7: {
    goal: 'Give people only the access they need',
    done: 'You can apply least privilege',
    learned: [['least privilege', 'each role gets what its job needs, and nothing more'], ['a permissions matrix', 'a table of roles and actions'], ['`granted - needed`', 'finds access that nobody needs']],
    steps: [
      {
        kind: 'pick', title: 'How much is enough?', text: 'The principle of least privilege says each person gets the access their job needs, and no more.',
        rounds: [
          { q: 'A new help desk worker starts today. What access do you give them?', options: [['Full admin, so nothing blocks them', 'One stolen password would then expose everything.'], ['What their tasks need, with more added when a task calls for it', 'Yes. Mistakes and stolen accounts do less damage.', true], ['The same as whoever sits next to them', 'That person may have collected extra access over the years.']] },
          { q: 'They need admin rights for one job on Friday. What’s best?', options: [['Give them the rights for Friday, then take them away', 'Right. The access lasts as long as the need.', true], ['Make them an admin, just in case', 'Access given “just in case” is rarely taken back.'], ['Lend them your password', 'Then the log would show you doing their work.']] }
        ]
      },
      {
        kind: 'sort', title: 'Build the role', text: 'This role answers help desk tickets. Decide which permissions the job really needs.',
        groups: ['Needs it', 'Doesn’t need it'],
        items: [
          ['Read open tickets', 0, 'They can’t help without seeing the problem.'],
          ['Reply to a ticket', 0, 'That’s the heart of the job.'],
          ['Close a ticket they solved', 0, 'It finishes the work they do.'],
          ['Delete ticket history', 1, 'Nothing in the job calls for it, and it could hide mistakes.'],
          ['Change other people’s roles', 1, 'That belongs to whoever manages accounts.'],
          ['Read every student’s grades', 1, 'Grades have nothing to do with tickets.']
        ],
        win: 'Three permissions out of six. That’s the whole role.'
      },
      {
        kind: 'code', lang: 'python', title: 'Find the extra access', text: 'Compare what the role needs with what it was given. Put the leftovers in `extra`.',
        start: 'needed = {"read_ticket", "reply", "close_ticket"}\ngranted = {"read_ticket", "reply", "close_ticket", "delete_history", "edit_roles"}\n\nextra = set()\nprint(sorted(extra))',
        solution: 'needed = {"read_ticket", "reply", "close_ticket"}\ngranted = {"read_ticket", "reply", "close_ticket", "delete_history", "edit_roles"}\n\nextra = granted - needed\nprint(sorted(extra))',
        probes: ['sorted(extra)'],
        checks: [
          { text: 'Find both permissions nobody needs', ok: r => r.gives('sorted(extra)', ['delete_history', 'edit_roles']), tip: r => r.gives('sorted(extra)', []) ? 'extra is empty. If you’re subtracting, check which set comes first.' : 'extra should hold everything granted that isn’t needed.' },
          { text: 'Work it out instead of typing the names', ok: r => r.source.split('delete_history').length === 2 && r.source.split('edit_roles').length === 2, tip: 'Those are the right names, but let Python find them, so it works for any role.' }
        ],
        hints: ['Curly brackets make a set, and sets can be subtracted.', '`a - b` keeps what’s in a but not in b.'],
        win: 'One subtraction, and you’ve reviewed a role.'
      }
    ]
  },

  8: {
    goal: 'Write a security review people act on',
    done: 'You can write a useful finding',
    learned: [['an observation', 'what you saw, with nothing added'], ['a risk', 'what could happen because of it'], ['a fix', 'one action, with an owner and a date']],
    steps: [
      {
        kind: 'sort', title: 'Three parts of a finding', text: 'A useful finding says what you saw, why it matters and what to do. Label each sentence from this practice report.',
        groups: ['Observation', 'Risk', 'Fix'],
        items: [
          ['Twelve former employees can still sign in.', 0, 'It’s something you counted.'],
          ['One of them could read customer records.', 1, 'It says what could happen.'],
          ['Close each account on the person’s last day.', 2, 'It tells someone what to do.'],
          ['The shared admin password hasn’t changed since 2023.', 0, 'It’s something you checked.'],
          ['Nobody could tell which person made a change.', 1, 'It explains why a shared login matters.'],
          ['Give each admin their own account.', 2, 'It’s an action.']
        ],
        win: 'Two complete findings, each with an observation, a risk and a fix.'
      },
      {
        kind: 'order', title: 'Lay out the report', text: 'Your reader is busy and wasn’t there. Put the sections in the order that makes sense to them.',
        items: [['What you reviewed, and what you left out', 'Start with the scope, so readers know what the report covers.'], ['What you observed', 'Next come the facts, before any opinion.'], ['Why it matters', 'Once they know the facts, explain the risk.'], ['What to change', 'Now they’re ready to hear the fix.'], ['Who will do it, and by when', 'End with the commitment, or nothing will happen.']],
        win: 'Scope, facts, risk, fix, owner. A reader can stop at any point and still follow.'
      },
      {
        kind: 'pick', title: 'Choose the wording', text: 'Small changes in wording decide whether anything happens.',
        rounds: [
          { q: 'Which improvement is most likely to get done?', options: [['Improve password security', 'Who should do what? Nobody can tick this off.'], ['The IT lead turns on two-step sign-in for all admins by March 1', 'Yes. It has a person, an action and a date.', true], ['Users should be more careful', 'It isn’t something anyone can finish.']] },
          { q: 'Which observation is the fairest?', options: [['The old accounts were ignored out of laziness', 'You saw the accounts. You didn’t see why.'], ['Twelve accounts belong to people who have left', 'Right. It’s specific, and anyone can check it.', true], ['Account management is terrible', 'That’s a judgement, and it will start an argument.']] }
        ]
      }
    ]
  },

  9: {
    goal: 'Follow a web request from start to finish',
    done: 'You can explain how a page loads',
    learned: [['DNS', 'turns a name into an address'], ['an IP address', 'says where to send the request'], ['a server', 'receives the request and sends the page back']],
    steps: [
      {
        kind: 'walk', lang: 'text', title: 'What happens when you press Enter?', text: 'You type example.com. Your browser needs an address before it can ask for the page.',
        code: 'Browser asks DNS: where is example.com?\nDNS answers: 192.0.2.10\nBrowser asks 192.0.2.10 for the page\nServer sends the page back', says: 'All of this usually takes less than a second.',
        intro: 'Think of DNS as a contacts list. You know the name, and it knows the number.', begin: 'Press Enter', next: 'Next step',
        stages: [
          [1, 'People remember names. Computers need an IP address, so the first step is to look it up.', { address: 'unknown' }],
          [2, 'DNS has the answer. The browser now knows where to go.', { address: '192.0.2.10' }],
          [3, 'Only now can the browser contact the web server.', { address: '192.0.2.10' }],
          [4, 'The server replies, and you see a page.', { address: '192.0.2.10', page: 'loaded' }, 'Example Domain']
        ],
        win: 'Look up, get the address, ask, receive.'
      },
      {
        kind: 'order', title: 'Now you do it', text: 'You enter a domain your computer hasn’t visited before. Arrange what happens.',
        items: [['Look up the domain with DNS', 'Start by finding out where that name lives.'], ['Receive the server’s IP address', 'What does DNS send back?'], ['Send the web request', 'The address is ready. What does the browser do with it?'], ['Receive the server’s response', 'What comes back at the end?']],
        win: 'DNS supplied the address, then the browser asked and the server answered.'
      },
      {
        kind: 'sort', title: 'Name or address?', text: 'Names are for people. Addresses are for machines, and they come in a shorter form called IPv4 and a longer one called IPv6.',
        groups: ['Name', 'IP address'],
        items: [
          ['example.com', 0, 'It’s a domain name, so DNS has to look it up.'],
          ['192.0.2.10', 1, 'Four numbers from 0 to 255 make an IPv4 address.'],
          ['mail.example.org', 0, 'Still a name. The first part points to a particular service.'],
          ['2001:db8::5', 1, 'Colons and hexadecimal digits mean IPv6.'],
          ['10.0.0.7', 1, 'This is an IPv4 address from a range kept for private networks.']
        ],
        win: 'If it’s easy to remember, it’s probably a name.'
      },
      {
        kind: 'pick', title: 'Find the broken step', text: 'Knowing the order tells you where to look when something fails.',
        rounds: [
          { q: 'No website opens by name, but opening a test server by its IP address works. What’s the likely problem?', options: [['The Wi-Fi is off', 'Then the IP address wouldn’t work either.'], ['DNS', 'Yes. The connection is fine. Only the name lookup is failing.', true], ['Every web server is down at once', 'The one you opened by address answered.']] },
          { q: 'DNS returns an address, but that one page never loads. Other sites are fine. Where do you look next?', options: [['DNS again', 'It did its job. You have an address.'], ['That web server, or the path to it', 'Right. The lookup worked, so the trouble is further along.', true]] }
        ]
      }
    ]
  },

  10: {
    goal: 'Track down a printer problem',
    done: 'You can troubleshoot step by step',
    learned: [['a symptom', 'what the person actually sees'], ['a possible cause', 'an idea you can test'], ['one change at a time', 'so you know what fixed it']],
    steps: [
      {
        kind: 'pick', title: 'Cut the problem in half', text: 'One laptop can’t print. Good troubleshooting starts with a question that rules out as much as possible.',
        rounds: [
          { q: 'What do you check first?', options: [['Reinstall Windows', 'That’s hours of work before you know what’s wrong.'], ['Whether another laptop can print to the same printer', 'Yes. One quick test tells you which side the problem is on.', true], ['Replace the ink', 'You’d be guessing, and only about the printer.']] },
          { q: 'The other laptop prints fine. What have you learned?', options: [['The printer works, so look at the first laptop', 'Right. You just ruled out the printer.', true], ['The printer is broken', 'It printed a page a moment ago.']] },
          { q: 'What if neither laptop could print?', options: [['Fix both laptops, one after the other', 'Two laptops failing in the same way on the same day is unlikely.'], ['Look at what they share: the printer and its connection', 'Yes. Check what they have in common.', true]] }
        ]
      },
      {
        kind: 'sort', title: 'Symptom, cause or proof?', text: 'A good ticket keeps these apart. Sort the lines from this one.',
        groups: ['Symptom', 'Possible cause', 'Proof it’s fixed'],
        items: [
          ['Nothing comes out when I press Print', 0, 'It’s what the person sees.'],
          ['The laptop may have the wrong printer selected', 1, '“May” is the giveaway. It’s an idea to test.'],
          ['A test page printed from that same laptop', 2, 'It shows that the original problem is gone.'],
          ['The job sits in the queue marked “waiting”', 0, 'It’s something you can see on the screen.'],
          ['The printer’s network address might have changed', 1, 'It’s worth testing, but you don’t know yet.']
        ],
        win: 'Anyone could pick up that ticket and know where things stand.'
      },
      {
        kind: 'order', title: 'Work the ticket', text: 'The second laptop prints. The first one turns out to have a different printer selected. Put the work in order.',
        items: [['Write down exactly what happens', 'Start with the symptom, before you touch anything.'], ['Check whether another laptop can print', 'Find out which side the problem is on.'], ['Compare the selected printer on both laptops', 'You know it’s the laptop. Now look for a difference.'], ['Select the right printer on the first laptop', 'You found the difference, so change that one thing.'], ['Print a test page from the first laptop', 'Finish by proving that it works.']],
        win: 'Describe, isolate, compare, change, confirm.'
      }
    ]
  },

  11: {
    goal: 'Read a computer’s specs and find its weak spot',
    done: 'You can size up a workstation',
    learned: [['RAM', 'holds what’s open right now, and is cleared at shutdown'], ['storage', 'keeps files when the power is off'], ['a bottleneck', 'the part that holds everything else back']],
    steps: [
      {
        kind: 'sort', title: 'RAM or storage?', text: 'Both are measured in gigabytes, so they’re easy to mix up. RAM is your desk. Storage is your filing cabinet.',
        groups: ['RAM', 'Storage'],
        items: [
          ['Holds the programs you have open', 0, 'Open programs are on the desk.'],
          ['Keeps your photos when the computer is off', 1, 'The filing cabinet doesn’t need power.'],
          ['Is cleared when you shut down', 0, 'The desk is wiped clean each time.'],
          ['When it’s full, you can’t save new files', 1, 'There’s no room left in the cabinet.'],
          ['Running short makes switching between apps slow', 0, 'A small desk means constantly putting things away.']
        ],
        win: 'You’ll never mix those up again.'
      },
      {
        kind: 'ask', title: 'How much is used?', text: 'Support teams record capacity and free space, then work out the rest.',
        show: { caption: 'Workstation 14', table: [['Item', 'Amount'], ['RAM', '8 GB'], ['Storage capacity', '256 GB'], ['Free storage', '32 GB']] },
        label: 'Used storage, in GB', accept: ['224', '224 gb', '224gb'], hints: [[/^288/, 'You added them. Used space is capacity minus free space.'], [/^248/, 'You took away the RAM. That’s a separate thing.']],
        miss: 'Take the free space away from the capacity.', win: 'Yes. 256 minus 32 is 224 GB used.'
      },
      {
        kind: 'ask', title: 'How much is left?', text: 'Percentages make different computers easy to compare. This is the same workstation.',
        show: { caption: 'Workstation 14', table: [['Item', 'Amount'], ['Storage capacity', '256 GB'], ['Free storage', '32 GB']] },
        label: 'Free storage, as a percentage', accept: ['12.5', '12.5%', '12.5 %', '12,5'], reveal: '12.5%', hints: [[/^8\b/, 'That’s 256 divided by 32. Turn it round: 32 divided by 256, then times 100.'], [/^87\.5/, 'That’s how much is used. How much is free?'], [/^0?\.125$/, 'Nearly. Multiply by 100 to make it a percentage.'], [/^1[23]$/, 'Very close. Give me the decimal too.']],
        miss: 'Divide 32 by 256, then multiply by 100.', win: 'Right. One eighth, or 12.5%. Time to plan a clean-up.'
      },
      {
        kind: 'pick', title: 'Find the bottleneck', text: 'A bottleneck is the one part that slows everything else down. Upgrading anything else wastes money.',
        rounds: [
          { q: 'This computer crawls when several apps are open. What’s holding it back?', show: { caption: 'While it’s slow', table: [['Part', 'In use'], ['Processor', '20%'], ['RAM', '7.7 of 8 GB'], ['Storage', '110 of 256 GB']] }, options: [['The processor', 'It’s only 20% busy, so it’s waiting for something else.'], ['RAM', 'Yes. It’s nearly full, so the computer keeps shuffling data to storage.', true], ['Storage space', 'More than half of it is free.']] },
          { q: 'What’s a sensible first step?', options: [['Close apps that aren’t needed and see if it speeds up', 'Right. It’s free, and it tests your theory before you buy anything.', true], ['Buy a bigger storage drive', 'Storage has plenty of room. It wouldn’t change much.']] }
        ]
      }
    ]
  },

  12: {
    goal: 'Write instructions a stranger could follow',
    done: 'You can write a runbook',
    learned: [['a clear step', 'one action, and what you should see afterwards'], ['a decision point', 'if this, go here, and if not, go there'], ['a final check', 'proof that the job is done']],
    steps: [
      {
        kind: 'sort', title: 'Clear or vague?', text: 'A runbook is a set of steps for a task that comes up again and again. Imagine following it at 3 a.m., in your first week.',
        groups: ['Clear', 'Vague'],
        items: [
          ['Open Settings, then Printers. “Library 2” should be listed.', 0, 'It gives one action and says what you’ll see.'],
          ['Make sure the printer is OK.', 1, 'What does OK look like?'],
          ['Print a test page. It should come out within a minute.', 0, 'You’ll know whether it worked.'],
          ['Fix any network problems.', 1, 'That could be a week of work.'],
          ['If the light is red, open tray 1 and add paper.', 0, 'It says when to act and exactly what to do.']
        ],
        win: 'Clear steps tell you what to do and what should happen.'
      },
      {
        kind: 'order', title: 'Put the runbook together', text: 'These steps are for when one laptop can’t print. Arrange them so nobody has to jump around.',
        items: [['Use this when: one laptop can’t print', 'Say when to use the runbook, so people know they have the right one.'], ['Check whether another laptop can print', 'Begin with the check that splits the problem in two.'], ['If it can, carry on. If not, go to “Shared printer is down”', 'The answer to that check decides where to go.'], ['Select “Library 2” as the printer on this laptop', 'Now make the change.'], ['Print a test page and collect it', 'Prove that it worked.'], ['Write what fixed it in the ticket', 'Leave a note for next time.']],
        win: 'It has a purpose, a check, a decision, a fix, proof and a record.'
      },
      {
        kind: 'pick', title: 'Polish it', text: 'Two last decisions before you share it.',
        rounds: [
          { q: 'Which is the best final step?', options: [['Tell the user it should be fine now', '“Should be” isn’t proof.'], ['Watch the user print their own document', 'Yes. The task they needed now works.', true], ['Restart everything', 'It might hide the problem without showing that it’s fixed.']] },
          { q: 'How do you find out if the runbook is any good?', options: [['Read it again yourself', 'You already know what you meant, so you’ll miss the gaps.'], ['Ask someone who’s never done it to follow it while you watch', 'Right. Every time they hesitate, you’ve found a step to improve.', true]] }
        ]
      }
    ]
  }
});
