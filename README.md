# Learn2Day! Learning Lab

A fundamentals-first learning workspace by Daniel Vincent. Students practice software engineering, IT, and cybersecurity in a browser and can download starter programs for VS Code.

## Try the app

Open dist/index.html, or serve the project on Windows with the following command from its folder and visit http://localhost:8000.

~~~powershell
py -m http.server 8000 --directory dist
~~~

## Portfolio walkthrough

1. Open Learning paths and choose a Programming I language. Change the bonus, predict the sum, and run the calculation. The seven examples share one guided calculator.
2. Open the IT first lab. Put DNS resolution and the HTTP exchange in order. Try an incorrect order to see targeted feedback.
3. Save a reflection, mark a topic for review, and find it in Progress. Reload to check persistence.
4. Open About Learn2Day! to inspect storage details and clear saved work.

## Implementation

The static interface uses HTML, CSS, and JavaScript. curriculum.js defines the course roadmap. practice.js renders exercises and checks answers. app.js handles navigation, notes, and progress. The calculator models the displayed arithmetic. Each language's downloadable file can also run in its own development environment.

Local storage keeps study sessions on this browser and device. The app has no account database or cross-device sync. Fonts come from the operating system. The mascot uses CSS, and the dashboard illustration is bundled locally.

## Put your copy on GitHub

Extract the source archive. In GitHub Desktop choose File > Add local repository and select the extracted folder containing this README. If prompted, choose the option to create a repository there. Confirm README.md and dist are at the repository root. Commit the files if Desktop shows pending changes. Choose Publish repository, select your account and repository name, and review the visibility before publishing. Copy the repository URL to your portfolio.

To regenerate the optional source download, run python package_source.py from the project root.
