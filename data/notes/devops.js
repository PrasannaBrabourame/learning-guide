/* Revision notes for the DevOps lab: the printable PDF is built from this file
   (print.html?lab=devops). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).devops = {
  lab: 'DevOps',
  title: 'From release night to a change that ships itself',
  why: 'Writing software is half the job. The other half is getting every change to customers safely: building it, checking it, packaging it, putting it on servers and noticing when it misbehaves. DevOps is the habit of doing that in small steps, many times a day, with a machine doing the repetitive parts and one team owning the code from the keyboard to the customer.',
  picture: 'A bakery chain. The <b>recipe book</b> with every edit written down is the code and its history. The <b>test kitchen</b> bakes and tastes every changed recipe. A loaf that passes is <b>boxed, numbered and shelved</b>. The <b>van</b> takes that same box to the branches, one branch first if the recipe is new. Every branch is built from the same <b>floor plan</b>. Somebody reads the <b>complaints book</b> every morning. Dev is the bakers, ops runs the shops, DevOps is the two as one team.',
  onepage: [
    '<b>Small changes win.</b> One change at a time means one suspect when something breaks. Forty changes on release night means forty suspects.',
    '<b>A pipeline does the path.</b> Every saved change is built, tested, scanned and packaged by a machine, and stops at the first failure.',
    '<b>Build once.</b> The package that passed the tests is the exact one that goes to staging and then to customers. Only settings differ.',
    '<b>Rehearse honestly.</b> Staging must be built like production, which is why the servers themselves come from a file.',
    '<b>Choose how to ship by what a mistake costs.</b> Rolling for everyday, blue-green for an instant way back, canary to limit who meets a bug, flags to separate deploying from releasing.',
    '<b>Infrastructure as code:</b> write what should exist; plan shows the difference; a person reviews; apply makes it so. The same file rebuilds staging, or everything after a disaster.',
    '<b>Watch it live</b> with metrics, logs and traces, put the last good version back first, and learn without blame.',
    '<b>Four numbers</b> say how a team is doing: how often you ship, how long a change takes, how often a release goes wrong, how long recovery takes. Good teams win on all four at once.'
  ],
  chapters: [
    {
      title: 'Release night, and why small changes win',
      idea: 'Big, rare, hand-made releases break because they are big, rare and made by hand. Nothing got cleverer in DevOps: the changes got smaller and the path got automatic.',
      picture: 'A baker changes forty recipes and bakes them all for the first time on the same morning. Something tastes wrong and there are forty recipes to suspect. Change one recipe, bake, taste, and the suspect is obvious.',
      points: [
        'The old way: once a month, <b>forty changes</b> bundled together, <b>fourteen steps by hand</b> from a checklist, three hours after midnight.',
        'When it breaks there are forty suspects, and customers have waited up to a month for work finished weeks ago.',
        'The new way: each change travels alone, minutes after it is written. If it breaks something, there is <b>one suspect</b>.',
        'The number of bugs does not change. Small releases make each bug cheap: found in minutes, undone alone.',
        'Developers were paid to change things and operations to keep things stable, with a wall between them. The fix was not a tool but <b>one team</b> owning the change end to end.'
      ],
      steps: {
        title: 'One change, from a laptop to live (the walkthrough)',
        items: [
          ['Save and push', 'A discount code box, about forty lines, pushed to the repository as change 212.'],
          ['Build', 'The push starts the pipeline. A clean machine builds it in two minutes. Checklist: 14 steps by hand become 11.'],
          ['Test', '313 automated tests run. One fails: a 10% code gives 81.00 instead of 90.00, the discount applied twice. The developer knows in six minutes. Checklist: 11 to 7.'],
          ['Package', 'The fix passes check, build, test and scan. The result is sealed as shop:1.4 and put in the registry. Checklist: 7 to 5.'],
          ['Rehearse, then go live', 'shop:1.4 goes to staging, is checked, then the same package goes to production. Checklist: 5 to 0. Twelve minutes from push to live.'],
          ['Servers from a file', 'Staging and production are both built from one file, so the rehearsal means something.'],
          ['Watch, keep the way back', 'A dashboard shows 0.2% of requests failing, as before. 1.3 is still on the shelf: putting it back is one command and two minutes.']
        ]
      },
      numbers: [
        ['40', 'changes bundled on a release night'],
        ['14 → 0', 'hand-made checklist steps, once the pipeline does them'],
        ['313', 'automated tests on every change'],
        ['6 min', 'until the developer hears about a failed test'],
        ['12 min', 'from push to live'],
        ['2 min', 'to put the previous version back']
      ],
      traps: [
        ['Releasing more often is riskier.', 'The bugs are the same either way. A monthly bundle almost certainly holds one, hidden among forty suspects.'],
        ['The release failed because someone was careless.', 'It failed because it was big, rare and done by hand. Make it small, frequent and automatic.'],
        ['DevOps is a tool, or a job title.', 'It is a way of working. The tools only make the habit cheap.']
      ],
      terms: [
        ['release', 'putting a new version of the software in front of customers'],
        ['change', 'one small edit to the code, saved with a note saying what it does'],
        ['bug', 'a mistake in the code that makes the software do the wrong thing'],
        ['suspect', 'a change that might be the cause when a release breaks'],
        ['roll back', 'put the previous version back in place of the new one']
      ],
      remember: 'Make the change small and the path automatic, and a broken release has one suspect.'
    },
    {
      title: 'The parts, each named by the problem it solves',
      idea: 'Nobody needs the whole toolbox on day one. Each part exists because something went wrong often enough to be worth fixing for good: read the list as a list of scars.',
      picture: 'Learning a bakery by watching one morning: the recipe book, the test kitchen routine, the boxed loaf, the storeroom shelf, the trial counter, the floor plan, the key cabinet and the complaints book.',
      tables: [{
        title: 'The parts at a glance',
        head: ['Part', 'The problem it solves', 'In the bakery'],
        rows: [
          ['Repository', 'Everyone’s changes in one place, each with who, when and why, so any earlier version can come back.', 'The recipe book'],
          ['Branch and pull request', 'A change is worked on apart, then shown to a colleague before it joins the main copy.', 'A new recipe card, tasted by a second baker'],
          ['Pipeline', 'The steps from saved change to running software happen the same way every time, started by the save.', 'The test kitchen routine'],
          ['Build', 'Code becomes something a computer can run, on a clean machine, not a laptop.', 'Baking the loaf'],
          ['Automated tests', 'Small programs check the software still works, in minutes, on every change.', 'Tasting every batch'],
          ['Package (artifact)', 'One sealed, numbered result of the build: what was tested is what ships.', 'The boxed, numbered loaf'],
          ['Registry', 'A shelf of packages by version, so any server fetches exactly the one that passed.', 'The storeroom shelf'],
          ['Environments', 'Separate copies: one to try things, one to rehearse, the one customers use.', 'Test kitchen, trial counter, shops'],
          ['Deployment', 'Putting a chosen package onto an environment, and being able to put the old one back.', 'The van, both ways'],
          ['Infrastructure as code', 'Servers, networks and databases described in a file and built the same way every time.', 'The floor plan'],
          ['Secrets store', 'Passwords and keys kept locked and handed over at run time, never written in the code.', 'The key cabinet'],
          ['Monitoring', 'Numbers, records and alarms that show problems in minutes.', 'The till and the complaints book']
        ]
      }, {
        title: 'Three abbreviations',
        head: ['Short', 'Means', 'In one line'],
        rows: [
          ['CI', 'Continuous integration', 'Everyone merges small changes daily; a machine builds and tests each one.'],
          ['CD', 'Continuous delivery', 'Every passing change is packaged and ready to release at the press of a button.'],
          ['', 'Continuous deployment', 'One step further: no button. Passing the checks is the approval.'],
          ['IaC', 'Infrastructure as code', 'The servers come from a file.']
        ]
      }],
      points: [
        'Tool names change; the jobs do not. Ask what a tool is <b>for</b>: keeping the code, running the pipeline, packing the app, storing packages, describing servers, watching.',
        'Today the usual package is a <b>container image</b>: the app boxed with everything it needs, so it runs the same on any computer. Docker builds and runs them on one machine; Kubernetes runs them across many.'
      ],
      traps: [
        ['A package is rebuilt for each environment.', 'Build once. Rebuilding for production ships something nobody tested.'],
        ['Passwords can live in the pipeline file if the repository is private.', 'The repository keeps everything for good. A pasted password must be changed, not just deleted.']
      ],
      terms: [
        ['repository', 'the shared store of the code and every change ever made to it, with who, when and why'],
        ['pull request', 'a change shown to a colleague for review before it joins the main copy of the code'],
        ['pipeline', 'the automatic path a change travels: check, build, test, scan, package, put on the servers'],
        ['package', 'the sealed, numbered result of a build; also called an artifact'],
        ['registry', 'the shelf packages are kept on by version'],
        ['environment', 'one complete copy of the system: to try things, to rehearse, or the real one'],
        ['container', 'an app packed in a box with everything it needs, so it runs the same on any computer'],
        ['image', 'the sealed, unchanging copy of an app that a container runs from'],
        ['secret', 'a password or key the software needs; it belongs in a locked store'],
        ['version', 'the number on a package, such as 1.4, so everyone means the same one']
      ],
      remember: 'Every part is a scar: learn the problem first and the tool name follows.'
    },
    {
      title: 'Build and test: every change checked within minutes',
      idea: 'Continuous integration is two habits: merge small changes into the main copy every day, and let a machine build and test every change the moment it is saved.',
      picture: 'The test kitchen routine for a changed recipe: read it, bake it, taste it, check the ingredients against the recall list, box it. Salt where the sugar should be never reaches the box, and the baker hears before lunch.',
      points: [
        'A change that fails goes no further, and its author hears <b>while they still remember writing it</b>.',
        'The pipeline starts from an <b>empty, clean machine</b> every time. A laptop collects years of tools and experiments, so software that builds there may build nowhere else.',
        'Stages run in order and each must pass before the next: check, build, test, scan, package.',
        'A <b>scan</b> compares every library the app uses against a public list of known security holes.',
        'A <b>flaky</b> test fails when nothing is wrong, usually because of timing. People learn to ignore it, which is how real failures slip through. Fix or remove flaky tests.'
      ],
      tables: [{
        title: 'Six ideas in every pipeline file',
        head: ['Word', 'What it does'],
        rows: [
          ['on', 'what starts the pipeline, for example every push'],
          ['job', 'a group of steps on one clean machine'],
          ['step', 'one command inside a job'],
          ['needs', 'which job must pass before this one starts'],
          ['secrets', 'hands over a password without writing it in the file'],
          ['environment', 'where it deploys, and who must approve']
        ]
      }, {
        title: 'Three kinds of test, and the pyramid',
        head: ['Test', 'Checks', 'Speed', 'Catches'],
        rows: [
          ['Unit', 'one small piece of code alone', 'a fraction of a second; hundreds a minute', 'logic bugs, such as a wrong sum'],
          ['Integration', 'two or three pieces together, such as code and database', 'a second or two', 'wiring bugs: pieces that work alone but do not fit'],
          ['End-to-end', 'the whole system, the way a customer uses it, through a real browser', 'about half a minute', 'journey bugs, such as a button hidden on a phone']
        ]
      }],
      traps: [
        ['More end-to-end tests make the pipeline safer.', 'They are slow and flaky. Aim for the pyramid: many unit tests, some integration tests, a few end-to-end tests.'],
        ['The pipeline slows the team down.', 'It tells you in minutes what release night told you in weeks.'],
        ['It built on my laptop, so it builds.', 'Only the clean machine counts.']
      ],
      terms: [
        ['CI', 'continuous integration: a machine builds and tests every change as soon as it is saved'],
        ['stage', 'one step of the pipeline; the next starts only when this one passes'],
        ['build', 'turn the code people write into something a computer can run'],
        ['library', 'ready-made code written by somebody else that the app builds on'],
        ['unit test', 'a check on one small piece of code by itself'],
        ['integration test', 'a check that two or three pieces work together'],
        ['end-to-end test', 'a check that drives the whole system the way a customer would'],
        ['flaky', 'a test that sometimes fails when nothing is wrong'],
        ['test pyramid', 'many fast small tests at the bottom, fewer in the middle, a handful of slow ones on top'],
        ['scan', 'compare every library the app uses against a public list of known security holes']
      ],
      remember: 'Clean machine, every change, minutes: and the pyramid keeps it fast.'
    },
    {
      title: 'Publish: one package, a rehearsal, then customers',
      idea: 'Build once, rehearse on a copy built like the real thing, then pick a way to reach customers that keeps a bad version cheap.',
      picture: 'A bakery chain launching a new loaf with a fault nobody spotted. Every branch on the same morning, and every customer gets it. Branch by branch, and it spreads until someone complains. One branch first, read the complaints book, and only that branch tastes it.',
      points: [
        'The package that passed the tests goes to the rehearsal copy and then to customers <b>unchanged</b>. Only settings differ, such as which database to use.',
        '<b>Continuous delivery:</b> every passing change is ready and a person presses the button. <b>Continuous deployment:</b> no button.',
        'The usual three environments: <b>test</b> (the pipeline tries it first), <b>staging</b> (the dress rehearsal, built like production, used by nobody outside the team), <b>production</b> (the real one). A package moves forward only after passing in the place before.',
        'None of the ways to ship finds a bug. Each decides <b>how many customers find it for you</b>, and what that protection costs.',
        '<b>Deploying is not releasing.</b> A feature flag ships code switched off, then turns it on for the team, then 5 customers in 100, then everyone. Off again in seconds, no deployment.'
      ],
      tables: [{
        title: 'Four ways to ship (10 servers, about 1,000 customers a minute, version 1.5 has a checkout bug)',
        head: ['Way', 'How', 'Customers hit', 'Good for', 'The catch'],
        rows: [
          ['All at once', 'stop, swap and start every server together', '5,000 in five minutes', 'a tiny site that forgives a blink', 'a minute of errors every release; the only way back is another outage'],
          ['Rolling', 'two servers at a time, each passing a health check first', '2,400; the bug reached six servers in ten', 'the everyday default', 'a bug that passes health checks spreads; going back is as slow as going forward'],
          ['Blue-green', 'a second full set, checked, then one switch at the front door', '3,000, until the alert', 'releases that must be undone in seconds', 'double the servers while both sets run'],
          ['Canary', 'one extra server takes 5 customers in 100; its numbers compared with the rest', 'about 100', 'risky changes, large audiences', 'slower, and needs good monitoring']
        ]
      }],
      steps: {
        title: 'Pick by what a mistake costs',
        items: [
          ['The ordinary weekly release', 'rolling'],
          ['Switching to a new card-payment company', 'blue-green, or behind a feature flag'],
          ['A rewritten search page', 'a canary'],
          ['Anything customers are watching', 'never all at once']
        ]
      },
      numbers: [
        ['5,000', 'customers hit by all at once'],
        ['2,400', 'customers hit by rolling'],
        ['3,000', 'customers hit by blue-green'],
        ['~100', 'customers hit by a canary'],
        ['5 in 100', 'customers sent to the canary or a new flag'],
        ['2×', 'servers while blue-green runs both sets']
      ],
      traps: [
        ['A canary finds the bug.', 'It decides how few customers find it.'],
        ['Blue-green protects everyone.', 'The switch moves everyone at once; it only makes the way back instant.'],
        ['Rebuild the package for production to be safe.', 'Then production runs something nobody tested.']
      ],
      terms: [
        ['deploy', 'put a version of the software onto the servers customers use'],
        ['staging', 'a rehearsal copy of the real system that no customer can reach'],
        ['production', 'the real system, the one customers use'],
        ['health check', 'a small automatic test a server must pass before customers are sent to it'],
        ['rolling', 'swapping servers to the new version a few at a time'],
        ['blue-green', 'two full sets of servers, old (blue) and new (green), with a switch between them'],
        ['canary', 'the first server to get a new version, with a small share of customers; named after the bird miners carried to warn of gas'],
        ['feature flag', 'an on-off switch inside the software, so code can be live but hidden']
      ],
      remember: 'Build once, rehearse honestly, and let the cost of a mistake choose the way you ship.'
    },
    {
      title: 'Infrastructure as code: the servers come from a file',
      idea: 'Write down what should exist: three web servers, one database with backups, one front door. A tool compares the file with reality, shows the difference, and makes it so.',
      picture: 'A bakery built by a builder who has retired, with no drawings. Nobody can open a matching branch or knows which wall holds the roof up. Draw the floor plan once and every branch can be built from it, checked against it, and rebuilt after a fire.',
      points: [
        'Infrastructure is everything the software runs on: servers, networks, databases, the front door, permissions.',
        'Built by clicking, it cannot be <b>reviewed, copied or rebuilt</b>. "It worked in staging" fails in production because one setting, chosen by hand months ago, differs.',
        'A file kept in the repository gives every server change an <b>author, a reason and a review</b>. It is also documentation that cannot go out of date, because it is what built the thing.',
        'The same file builds staging and production, so a pass on staging finally means something. A rebuild after a disaster is one more apply.',
        'Two kinds of tool: one <b>creates</b> servers and networks (Terraform, OpenTofu, CloudFormation, Bicep, Pulumi); one <b>sets up the inside</b> of a machine (Ansible, Chef, Puppet). Containers have taken over much of the second job.'
      ],
      steps: {
        title: 'The loop you actually run',
        items: [
          ['Write', 'change the file, for example web servers 3 → 5'],
          ['Plan', 'a dry run: the tool lists what it would add, change or destroy, and touches nothing'],
          ['Review', 'a colleague reads the plan like a code change, in a pull request'],
          ['Apply', 'the tool makes the changes and records them in its state'],
          ['Apply again', 'nothing happens, because reality already matches the file: safe to run any time']
        ]
      },
      tables: [{
        title: 'Five words that carry it',
        head: ['Word', 'What it means', 'Why it matters'],
        rows: [
          ['Declarative', 'describe the end result; the tool works out the steps', 'run it twice and you still have three servers, not six'],
          ['Plan', 'a dry run listing every change before anything is touched', 'the moment to notice a rename will delete the database'],
          ['State', 'the tool’s record of what it built and which real thing matches which line', 'lose it and the tool no longer knows what is its own'],
          ['Drift', 'reality no longer matches the file because someone changed it by hand', 'the next plan shows it; until then nobody knows'],
          ['Module', 'a reusable block, such as a standard web service, written once', 'twenty teams build the same safe shape without copying text']
        ]
      }],
      numbers: [
        ['0 · 1 · 0', 'the first plan: add, change, destroy. Backups had never been switched on'],
        ['8 min', 'to rebuild staging from the same file'],
        ['2 · 1 · 0', 'the plan for 3 → 5 servers: two added, the front door changed'],
        ['20 min', 'to rebuild everything in another region after a region failed']
      ],
      traps: [
        ['A rehearsal copy that is nearly the same is good enough.', 'Nearly the same is a different system. Build both from one file.'],
        ['Only run a plan when you change something.', 'Run it on a timetable: it is the only thing that notices drift, like remote login opened to the whole internet at 2am.'],
        ['Fix drift by applying, always.', 'Apply puts the file back in charge. If the hand change was right, write it into the file instead.'],
        ['A change is in place, so data is safe.', 'Read the plan: a replace destroys the old resource, and for a database that means its data.']
      ],
      terms: [
        ['infrastructure', 'everything the software runs on: servers, networks, databases, the front door, permissions'],
        ['infrastructure as code', 'describing servers and networks in a file so a tool builds them the same way every time'],
        ['resource', 'one thing the file describes: a server, a database, a front door'],
        ['plan', 'a dry run: the tool lists every change it would make and touches nothing'],
        ['apply', 'the tool makes the changes in the plan, for real'],
        ['state', 'the tool’s own record of what it built'],
        ['drift', 'the real system no longer matching the file'],
        ['declarative', 'describing the end result and letting the tool work out the steps'],
        ['imperative', 'spelling out the steps yourself, in order'],
        ['idempotent', 'safe to run again: the second run changes nothing'],
        ['in place', 'changed without being replaced, so what it holds survives'],
        ['replace', 'destroy the old one and create a new one'],
        ['region', 'one of the places in the world where a cloud provider keeps its computers']
      ],
      remember: 'Plan is the question, apply is the answer, and a person reads the question first.'
    },
    {
      title: 'Run and watch: the half that makes it a loop',
      idea: 'Shipping is not the end. Once a version is live the question is whether it is behaving, and what the team learns becomes the next small change.',
      picture: 'A shop’s till roll, its diary and a parcel tracker. The till roll says takings are down today. The diary says what happened at ten past two. The tracker shows which depot one parcel sat in. And the burglar alarm rings by itself.',
      tables: [{
        title: 'Three kinds of evidence, and the alarm',
        head: ['Evidence', 'What it is', 'Answers'],
        rows: [
          ['Metrics', 'numbers measured every few seconds: requests, failures, time taken', 'is something wrong, and how much?'],
          ['Logs', 'the software’s diary: one line per thing that happened, with the time', 'what exactly happened, and when?'],
          ['Traces', 'one customer’s request followed through every part of the system, with time in each', 'where did this request get slow or fail?'],
          ['Alert', 'a rule on a metric that phones whoever is on call when a line is crossed', 'wake someone up now']
        ]
      }, {
        title: 'The four numbers (DORA)',
        head: ['Number', 'Measures', 'Kind'],
        rows: [
          ['Deployment frequency', 'how often a new version reaches customers', 'speed'],
          ['Lead time', 'how long a change takes from saved to live', 'speed'],
          ['Change failure rate', 'the share of releases that go wrong', 'stability'],
          ['Time to restore', 'how long recovery takes after a bad release', 'stability']
        ]
      }],
      points: [
        'When it breaks: <b>put the last good version back first, investigate second</b>. The pipeline made going back a two-minute job on purpose.',
        'Afterwards, write down what happened and what would have caught it sooner, <b>without blame</b>. People punished for mistakes hide them, and hidden mistakes are the expensive kind.',
        'The surprise from the research: good teams are better at <b>all four numbers at once</b>. Speed and stability improve together when changes are small.',
        '<b>You build it, you run it:</b> the team that writes the software carries the phone for it. People woken by their own software write software that does not wake people. It only works with small changes, a fast way back and numbers everyone can see.'
      ],
      traps: [
        ['Find the cause before touching anything.', 'Customers first: roll back, then investigate as long as needed.'],
        ['Speed and stability are a trade-off.', 'Small changes improve both.'],
        ['A post-mortem names who caused it.', 'It names what would have caught it sooner.']
      ],
      terms: [
        ['monitoring', 'numbers, records and alarms that say how the running software is behaving'],
        ['metric', 'a number measured every few seconds and drawn as a chart'],
        ['log', 'the software’s diary: one line for each thing that happened'],
        ['trace', 'one request followed through every part of the system it touched'],
        ['alert', 'an alarm that phones somebody when a number crosses a line'],
        ['dashboard', 'a screen of charts showing how the system is behaving now'],
        ['error rate', 'the share of requests that fail, such as 2 in every 100'],
        ['on call', 'being the person who is phoned when the system breaks out of hours'],
        ['DORA', 'DevOps Research and Assessment, the research programme behind the four numbers']
      ],
      remember: 'Roll back first, learn without blame, and watch four numbers that rise together.'
    }
  ],
  check: [
    ['What is DevOps, in one sentence?', 'A way of working where the people who build software and the people who run it are one team, changes are small, and a machine does the path from saved change to live. Not a tool or a job title.'],
    ['What is the difference between CI and CD?', 'CI merges small changes daily and has a machine build and test each one. Continuous delivery makes every passing change ready to release at a button; continuous deployment removes the button.'],
    ['Why release more often? Surely that is riskier.', 'The bugs are the same either way. Small releases make each one cheap: one suspect, found in minutes, undone alone.'],
    ['What is a pipeline?', 'The automatic path a saved change travels: check, build, test, scan, package, deploy. It stops at the first failure and tells the author within minutes.'],
    ['Why build once?', 'The package that passed the tests must be the one customers get. Rebuild for production and you ship something nobody tested; only settings should differ.'],
    ['What is an artifact, and where does it live?', 'The sealed, numbered result of a build, usually a container image, kept in a registry by version, which is also what makes putting an old version back possible.'],
    ['Name the three kinds of test and the shape to aim for.', 'Unit (one piece, fast), integration (pieces together), end-to-end (the whole journey, slow). Many unit, some integration, a few end-to-end: the pyramid.'],
    ['Rolling, blue-green or canary?', 'Rolling swaps a few servers at a time, the everyday default. Blue-green runs a second full set and switches in one move: an instant way back at double the cost. Canary gives a few customers the new version first and compares the numbers.'],
    ['Deploy or release?', 'Deploying moves code onto servers; releasing lets customers see it. A feature flag separates them.'],
    ['What is infrastructure as code, and what does it give you?', 'Servers, networks and databases described in files kept with the code, built the same way every time: review, history, true copies of production and a rebuild after a disaster.'],
    ['Declarative or imperative?', 'Declarative says what should exist and the tool works out the steps, so running it twice changes nothing. Imperative is a list of steps that assumes where you start.'],
    ['What does plan do before apply?', 'It compares the file with reality and lists every addition, change and destruction without touching anything. Reading it catches a rename that would delete a database.'],
    ['What is drift, and what do you do about it?', 'Reality no longer matches the file because someone changed it by hand. The next plan shows it; apply to put the file back in charge, or write the change into the file if it was right.'],
    ['A release just broke production. What first?', 'Put the last good version back, then investigate. The old package is still on the shelf; going back takes two minutes.'],
    ['How do you know whether the team is doing well?', 'Four numbers: deployment frequency, lead time, change failure rate, time to restore. Small changes improve all four together.'],
    ['Where do passwords go?', 'In a secrets store, handed to the software when it runs. Never in the code or pipeline file: the repository keeps everything for good.']
  ]
};
