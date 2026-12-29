# Learn2Day! Learning Lab

A fundamentals-first learning workspace by Daniel Vincent. Students practice software engineering, IT, and cybersecurity through 33 short interactive lessons. Python, JavaScript, TypeScript, and SQL lessons run real code in the browser and check the result. Students can also download starter programs for VS Code.

## Try the app

Open dist/index.html, or serve the project on Windows with the following command from its folder and visit http://localhost:8000.

~~~powershell
py -m http.server 8000 --directory dist
~~~

The first Python or SQL lesson needs an internet connection to download Python for the browser, about 6 MB. The TypeScript lesson downloads its compiler, about 2 MB. JavaScript lessons and the reading exercises work offline.

## Portfolio walkthrough

1. Start the Python lesson from the dashboard. Step through the example, predict the output, then change and run a real program. Misspell a name to see how the robot explains the error.
2. Open Learning paths and choose the first IT lesson. Try an incorrect answer to see targeted feedback.
3. Write a note during a lesson, finish it, and choose the review reminder. Find the topic in Progress and the note in Notes & snippets. Reload to check persistence.
4. Add your own topic in the Topic library, then edit or delete it.
5. Open About Learn2Day! to inspect storage details and clear saved work.

## Implementation

The static interface uses HTML, CSS, and JavaScript with no build step.

- curriculum.js defines the topics and course roadmap.
- lessons-code.js, lessons-systems.js, and lessons-courses.js hold the lesson content as data.
- lesson.js plays a lesson: worked examples, predictions, choices, sorting, ordering, and code.
- runner.js runs student code in a web worker and stops it after five seconds. Python and SQL use Pyodide and its SQLite module. TypeScript is checked by the TypeScript 6.0.3 compiler, then runs as JavaScript in its own worker. Version 7 of the compiler does not run in a browser.
- app.js handles pages, links, notes, and progress. practice.js handles practice for topics that students add.
- style.css styles the app. lesson.css styles lessons and the robot.

Java, C#, and C++ do not run in the browser, so their lessons use reading and prediction. Each language's downloadable file can run in its own development environment.

Local storage keeps study sessions on this browser and device. The app has no account database or cross-device sync. Fonts come from the operating system. The mascot uses CSS, and the dashboard illustration is bundled locally.

## Put your copy on GitHub

Extract the source archive. In GitHub Desktop choose File > Add local repository and select the extracted folder containing this README. If prompted, choose the option to create a repository there. Confirm README.md and dist are at the repository root. Commit the files if Desktop shows pending changes. Choose Publish repository, select your account and repository name, and review the visibility before publishing. Copy the repository URL to your portfolio.

To regenerate the optional source download, run python package_source.py from the project root.
