/* Revision notes for the architecture diagrams lab: the printable PDF is built
   from this file (print.html?lab=design). Everything the lab teaches, written to
   be learned and revised: one idea per chapter, then points, steps, words. */
(window.NOTES = window.NOTES || {}).design = {
  lab: 'Architecture diagrams',
  title: 'A diagram is an argument, not a picture',
  why: 'Almost every architecture diagram is drawn for the person who drew it: everything they were thinking about, every level of detail at once, true on one day. Then four different audiences each need a different picture, a reviewer cannot get answers to their first five questions, and at three in the morning an on-call engineer finds it is eleven months out of date. This lab is about drawing the other kind. It is offered as practice that tends to work, to be argued with, not as certified fact.',
  picture: 'Giving directions to your house. What you tell a <b>taxi driver</b>, a <b>delivery van</b>, a <b>friend walking from the station</b> and a <b>plumber looking for the stopcock</b> are four different sets of facts about the same house. A diagram is the same: change the reader and you should draw a different picture.',
  onepage: [
    '<b>Ask who reads it and what they must decide</b> before drawing a box. One diagram serving four audiences becomes sixty boxes that answer nobody.',
    '<b>Write the question the diagram answers at the top</b>, not a title. Then anything that does not help answer it can come off the page.',
    '<b>One page, one level of zoom:</b> context, containers, sometimes components, almost never code, plus a separate deployment view for where it runs.',
    '<b>The small print makes it trustworthy:</b> owner, date, where it lives, a legend, boundaries, and what is deliberately not shown.',
    '<b>Give arrows one meaning:</b> the direction of the request, labelled with protocol and payload; solid for synchronous, dashed for asynchronous.',
    '<b>Boring by default:</b> the most boring managed service that meets the need. Anything exotic needs a written reason.',
    '<b>Draw the failure paths</b>, not just the happy path, and answer the questions behind the design (recovery time, data loss, latency, cost, residency) first.',
    '<b>In a review, volunteer the weakest decision.</b> Keep diagrams true by keeping them as text next to the code, with a review date; delete what you cannot maintain.'
  ],
  chapters: [
    {
      title: 'Who is it for',
      idea: 'A diagram is not a description of a system. It is an argument aimed at somebody. Change the somebody and you should be drawing a different picture.',
      picture: 'A house: the buyer wants the house, the street and the garden; the builder wants rooms and walls; the electrician wants one room’s wiring; the council wants where it sits on the plot. Same house, four drawings.',
      tables: [{
        title: 'Four readers of the same payments platform',
        head: ['Reader', 'Wants', 'The diagram'],
        rows: [
          ['The sponsor (signs it off)', 'what it does, what it costs, the risk', 'one box, the platform, with customers, the card network, the fraud service and core banking around it'],
          ['The reviewer', 'boundaries, failure modes, trade-offs', 'the parts and where they can fail'],
          ['The engineer', 'exact services, the settings that matter', 'the box opened: web app, payments API, database, event queue, settlement worker'],
          ['On call at 3am', 'what talks to what, where to look first', 'where it runs: a cluster in region A, a standby in region B, the database replicated live']
        ]
      }],
      points: [
        'Four diagrams of the same system are not duplication: they are <b>four different arguments</b>.',
        'The cheapest improvement to any diagram is a <b>question at the top</b>. "Payments Platform, Architecture" names a subject; "How does a card payment reach the ledger, and what happens when the ledger is down?" gives the drawing a job.',
        'With a question on the page, "what should I leave out?" stops being unanswerable: everything that does not serve the question goes.',
        'For the team that owns one part, <b>zoom, do not redraw</b>: keep the edge boxes named as on the engineers’ drawing, so the two pictures agree.'
      ],
      traps: [
        ['Draw me the architecture.', 'There is no single one. Ask who will read it and what they are deciding.'],
        ['A title is enough.', 'A title tells the subject; only a question tells the reader what to conclude.']
      ],
      terms: [
        ['audience', 'who is going to look at this and what they need to decide'],
        ['trust boundary', 'a point where something has to prove who it is'],
        ['dependency', 'something your system needs in order to work'],
        ['managed service', 'one the cloud provider runs, patches and gets paged for']
      ],
      remember: 'No reader in mind pleases nobody: one page, one reader, one question.'
    },
    {
      title: 'One diagram, one level of zoom',
      idea: 'A world map, a road atlas and a street plan describe one planet and nobody combines them. One diagram gets one level of zoom; anything a level deeper belongs on another page.',
      picture: 'Maps: continents, motorway junctions and front doors on one page is unreadable, and nobody has to be told. Architecture diagrams do it constantly: a browser, a load balancer, a cluster and a Java class side by side.',
      tables: [{
        title: 'The four levels, and the separate deployment view',
        head: ['Level', 'What is a box', 'Draw it?'],
        rows: [
          ['1 · Context', 'your whole system is one box; everything else is a user or an outside system', 'always: ten minutes, settles scope, the only diagram most stakeholders need'],
          ['2 · Container', 'each separately deployable thing: web app, API, worker, database, queue', 'always: the workhorse, what people mean by "the architecture diagram"'],
          ['3 · Component', 'the pieces inside one container', 'sometimes: for the one or two genuinely complicated containers'],
          ['4 · Code', 'classes and functions', 'almost never: out of date the day after, and the code is right there'],
          ['Deployment (a view, not a fifth level)', 'where containers run: regions, zones, networks, managed services', 'always, for production: this is where cloud service names belong']
        ]
      }],
      points: [
        'A container diagram says "the API talks to the order database". A deployment diagram says "the API runs on a managed container service in three zones and reaches a managed Postgres database through a private endpoint". Both true; one page each.',
        'Keeping deployment separate is what stops level 2 filling up with vendor icons.',
        'If you cannot say which level a box is at, it is on the wrong drawing. A box from another level means you are drawing for yourself.'
      ],
      terms: [
        ['context', 'your whole system as one box, and everything outside it'],
        ['endpoint', 'the address where a service listens for requests'],
        ['load balancer', 'the receptionist in front of a service, deciding which server takes a request'],
        ['private endpoint', 'a private door to a cloud service, so you never go via the internet'],
        ['private link', 'a hatch exposing one service, instead of joining two networks'],
        ['zone', 'one of several separate data centres in a cloud region; three survive losing one'],
        ['idempotency', 'making sure a payment sent twice is only charged once'],
        ['Postgres', 'a widely used open-source database']
      ],
      remember: 'Context always, containers always, components sometimes, code almost never, deployment separately.'
    },
    {
      title: 'Anatomy: seven things every diagram needs',
      idea: 'Most of what makes a diagram trustworthy is not the drawing but the small print around it. It takes about two minutes and almost nobody does it, which is why almost no diagram is trusted.',
      picture: 'Proofreading somebody else’s document: the spelling and facts are fine; what is missing is a date, a name, and any sign of what it is for.',
      tables: [{
        title: 'The seven parts',
        head: ['Part', 'Why it matters', 'Missing it costs you'],
        rows: [
          ['The question', 'says what to conclude, settles what can be left out', 'every reader invents a purpose; half are disappointed'],
          ['Owner and contact', 'somebody to ask when it does not match reality', 'a stale diagram nobody corrects, because correcting others feels rude'],
          ['Date and version', 'lets a reader judge how much to trust it', 'the biggest cause of diagrams being ignored: undated is treated as fiction'],
          ['Where it lives', 'a link to the source, so the next person edits rather than redraws', 'four versions in four documents, quietly disagreeing'],
          ['The legend', 'what a line, colour and shape mean on this page', 'every reader guesses, most wrongly, none say so'],
          ['Boundaries', 'account, network, region, trust: the crossings hold the questions', 'a reviewer cannot tell what is inside what'],
          ['What is not shown', 'an explicit list of deliberate omissions', 'twenty minutes of every review spent establishing scope']
        ]
      }],
      points: [
        'Only one of the seven is the drawing itself; six are free.',
        'Typical deliberate omissions to list: monitoring, the release pipeline, the admin console.'
      ],
      terms: [
        ['legend', 'the key saying what a line, colour or shape means'],
        ['boundary', 'a box drawn around other boxes: an account, a network, a region'],
        ['scope note', 'one line saying what you deliberately left out'],
        ['failure path', 'what happens when something does not answer'],
        ['dead-letter path', 'where messages go when they keep failing, kept for a person'],
        ['CI', 'the pipeline that runs checks on every code change; CI/CD adds the release'],
        ['HTTP', 'the protocol browsers and services use to ask for and send data']
      ],
      remember: 'Question, owner, date, home, legend, boundaries, and what is not shown.'
    },
    {
      title: 'Lines and boxes',
      idea: 'An arrow is the most overloaded symbol in engineering: calls, depends on, data flows to, deploys to. Pick one meaning, the direction of the request, and write it down.',
      picture: 'An arrow on a whiteboard meant "sends an order to" to the person who drew it and "cannot start without" to the person reading it on Monday. Both are reasonable readings; only one is true.',
      points: [
        'A database read is a call from the app to the database and a flow of data back: same two boxes, opposite arrows, both correct. That is why the meaning must be stated.',
        'Arrow points the way the <b>request</b> goes; the <b>label</b> says what is carried, so data direction is readable too.',
        '<b>Solid against dashed</b> is the one to adopt first: it shows which failures cascade immediately and which a queue absorbs, the question behind most incidents.'
      ],
      tables: [{
        title: 'Conventions worth adopting',
        head: ['Convention', 'What it buys'],
        rows: [
          ['Arrow direction = the request', 'one unambiguous meaning; data direction comes from the label'],
          ['Solid = synchronous, dashed = asynchronous', 'which failures cascade and which a queue absorbs, at a glance'],
          ['Label every edge: protocol and payload', '"HTTPS · payment intent" says what carries it, what is on it, how tight the coupling is'],
          ['Boxes for what you build, another shape for what you buy', 'what you control against what you merely depend on'],
          ['Boundaries as containers, not colours', 'nesting is unambiguous and survives a greyscale print'],
          ['Colour for one thing only', 'sensitivity, ownership or environment: two meanings means none'],
          ['Numbered steps on the critical path', 'turns the picture into a story the reader follows 1, 2, 3'],
          ['Vendor icons as decoration, never information', 'the label is the information; icons are noise to most readers and die in print']
        ]
      }],
      terms: [
        ['synchronous', 'the caller waits for it to finish'],
        ['asynchronous', 'the caller hands the work off and carries on'],
        ['coupling', 'how much one thing has to know about another'],
        ['back pressure', 'a slow consumer pushing the delay back up the chain'],
        ['edge', 'a line between two boxes'],
        ['protocol', 'the agreed way two things talk: HTTPS, gRPC, SQL, SFTP'],
        ['payload', 'the content carried inside a request or message']
      ],
      remember: 'Arrows follow the request, labels say what rides on them, dashes mean nobody waits.'
    },
    {
      title: 'What goes in the boxes: boring by default',
      idea: 'Every box is something a team will operate at three in the morning for years. The default is the most boring managed service that meets the requirement, run by the fewest people, doing one job.',
      picture: 'Choosing a van for a business: a sensible one everyone can drive and the garage knows, and a fascinating one. The second needs a reason written down.',
      tables: [{
        title: 'Managed or self-run',
        head: ['', 'Reach for it when', 'The trade'],
        rows: [
          ['Managed', 'by default, unless a stated reason says otherwise', 'less control, a pricing model you did not design, a limit you will one day discover; someone else patches, scales and is paged'],
          ['Self-run', 'the managed version cannot do something you need, or portability is a written requirement', 'you own patching, scaling, backups, upgrades and the pager; the page needs a sentence saying which requirement forced it']
        ]
      }],
      steps: {
        title: 'Five questions that actually pick the service',
        items: [
          ['Does the team already run one of these?', 'the strongest argument and the most often left out: a slightly worse tool your people know beats a slightly better one they do not'],
          ['What is the failure behaviour, and can we live with it?', 'not the uptime figure: what users see during the failure, and for how long'],
          ['What does it cost at ten times this volume?', 'some services are cheap until a threshold'],
          ['How would we get off it?', '"rewrite six services" and "change a connection string" are very different bets'],
          ['Who gets paged, and do they know?', 'a box nobody agreed to own is a wish, not a design']
        ]
      },
      points: [
        'Only one of the five questions is about the technology. Most selection arguments are really about <b>operational capacity</b>, and go better named as such.',
        'Every extra technology costs a body of expertise, an upgrade path, unseen failure modes, and one more thing to check in an incident.'
      ],
      terms: [
        ['self-run', 'one you install, patch, scale and carry the pager for'],
        ['operational load', 'the ongoing human cost of keeping something alive'],
        ['CDN', 'copies of your content kept near users'],
        ['object storage', 'a service that holds files, addressed by name'],
        ['vector database', 'a store that finds items of similar meaning by comparing number fingerprints'],
        ['service mesh', 'a layer beside every service handling traffic, retries and security'],
        ['DAG', 'a map of jobs with arrows showing which must finish first'],
        ['rotate', 'replace a password or key with a new one'],
        ['instance', 'one running copy of the application']
      ],
      remember: 'Boring, managed, few people, one job; exotic needs a sentence.'
    },
    {
      title: 'What people leave out: the failure paths',
      idea: 'Nobody opens a diagram at three in the morning to learn how the system works when it works. They open it to find out what happens when one box is not answering, which is exactly what most pages do not say.',
      picture: 'A fire drill: the plan showing where the rooms are is not the plan showing where to go when the alarm sounds, and only one is used under pressure.',
      tables: [{
        title: 'Seven things missing from most diagrams, costliest first',
        head: ['Missing', 'The question it answers', 'How to show it'],
        rows: [
          ['Failure behaviour', 'what happens when this dependency is down or slow?', 'annotate critical-path edges: retries, timeout, what happens when exhausted'],
          ['Synchronous or not', 'does this failure reach the user immediately?', 'solid and dashed lines'],
          ['Trust boundaries', 'where must something prove who it is?', 'boundaries as containers; mark the crossings'],
          ['Data classification', 'which lines carry personal or regulated data?', 'one colour, one meaning'],
          ['Ownership', 'whose box is it when it breaks?', 'team name in the corner of each box'],
          ['Volume and latency on the hot path', 'which route matters?', 'requests per second and a latency budget per hop'],
          ['What is not shown', 'forgotten, or left out on purpose?', 'one line at the bottom']
        ]
      }],
      points: [
        'You do not need all seven on one page; that leads back to sixty boxes. Pick the ones that serve the question at the top.',
        'Typical failure choices to draw: a timeout and one retry on a fraud check, a queue’s retention, failover to a standby, a check that <b>fails open</b> and flags for review, and daily <b>reconciliation</b>.'
      ],
      terms: [
        ['timeout', 'how long you wait before giving up'],
        ['retry', 'trying again after a failure'],
        ['retention', 'how long a queue can hold messages before dropping them'],
        ['blast radius', 'the most damage something can do if it goes wrong'],
        ['failover', 'switching to the standby copy when the main one fails'],
        ['fail open', 'when a check cannot answer, let the payment through and flag it'],
        ['consumer', 'the program taking messages off a queue'],
        ['reconciliation', 'the daily check that money moved matches money recorded']
      ],
      remember: 'Draw what happens when a box does not answer: that is the page people open.'
    },
    {
      title: 'The questions behind it',
      idea: 'An architecture is a set of answers to questions about availability, speed, data loss, cost and location. Draw before answering them and you have guessed, invisibly.',
      picture: 'Specifying a house before it is built: how many bedrooms is cheap to answer; whether it must survive a flood is expensive, and both are answered by somebody who is not the architect.',
      points: [
        'Most questions have a <b>cheap answer and an expensive one</b>, and the difference is usually one sentence from somebody in the business who was never asked.',
        'Typical questions: how long may it be down (RTO), how much recent data may be lost (RPO), how fast for the slowest 1% (p99), what may it cost, which country may the data live in.',
        'The answers live <b>next to the diagram</b>, in a short table in the same file: numbers clutter a picture and change on a different schedule.',
        'Exception: put the two or three answers that shaped the drawing on it. If the recovery objective forced a second region, write it beside that region.',
        'Record what you were told, not what you assumed: "four hours, agreed with the payments product owner, March" survives being questioned eighteen months later; "four hours" does not.'
      ],
      traps: [
        ['Draw first, infer the requirements later.', 'Guessing the expensive answer builds twice what was needed; guessing the cheap one is found during an incident.']
      ],
      terms: [
        ['RTO', 'recovery time objective: how long it can be down before it really hurts'],
        ['RPO', 'recovery point objective: how much recent data you can afford to lose'],
        ['residency', 'rules about which country the data may live in'],
        ['p99', 'the slowest 1%: one request in a hundred is worse than this'],
        ['autoscaling', 'adding and removing capacity as demand moves'],
        ['replication', 'copying every change to a second database; synchronous means each write waits'],
        ['tokenisation', 'swapping card numbers for stand-in codes kept in one locked place'],
        ['runbook', 'written steps for handling a known failure']
      ],
      remember: 'Every box is an answer: write the question and who answered it.'
    },
    {
      title: 'Surviving the review',
      idea: 'A review exists to find the thing you did not think of, cheaply, while it is still a drawing. The best outcome is somebody finding a problem; defending everything wastes the meeting.',
      picture: 'A viva: you are not tested on whether the work is perfect, but on whether you know which part is weakest and will say so.',
      steps: {
        title: 'What to bring, and say in the first minute',
        items: [
          ['The question the diagram answers, out loud', 'thirty seconds; stops three people reviewing three different things'],
          ['The constraints, and who gave them', 'recovery objectives, budget, residency, who runs it; half of disagreements are really about the requirement'],
          ['What you left out, and why', 'turns "you forgot X" into "you considered X"'],
          ['The decision you are least sure about', 'say it before they find it, and get help where you need it'],
          ['The alternative you rejected, and why', 'every reviewer arrives with a favourite; naming it first saves twenty minutes']
        ]
      },
      points: [
        'Do not bring a diagram you have not read since you drew it. Walk the critical path out loud the day before and you will find two things wrong. Better you than the room.'
      ],
      terms: [
        ['review', 'a meeting where people try to find the problem before it is built'],
        ['bottleneck', 'the part that limits everything else'],
        ['canary', 'releasing a change to a small slice of traffic first'],
        ['rollback', 'going back to the previous version'],
        ['scales horizontally', 'copes with more load by adding copies rather than a bigger server'],
        ['shard', 'split the data across several databases, each holding one slice'],
        ['serverless', 'the cloud runs your code only when a request arrives; pay per request']
      ],
      remember: 'Say the weakest decision first; the room is there to help with it.'
    },
    {
      title: 'Keeping it true',
      idea: 'Every diagram starts lying on a schedule: true on the day it is drawn, less true every week. A stale diagram is worse than none, because it sends someone confidently to a service decommissioned in March.',
      picture: 'A recipe book in the kitchen against one in a drawer upstairs. Both start correct; only the one in the kitchen gets a note when the sauce changes.',
      tables: [{
        title: 'Diagrams as code: what it actually buys',
        head: ['What it buys', 'Why it matters'],
        rows: [
          ['It sits next to the code', 'the person changing the system is looking at the file, the only moment they will update it'],
          ['It changes in the same pull request', '"you added a service and did not update the picture" becomes a review comment'],
          ['It has a history', 'you can see the architecture at the time of an incident'],
          ['Anybody can edit it', 'no licence, no proprietary file, no "only one person has the source"'],
          ['It is diffable', 'a reviewer sees three lines changed, not a new image and a guess']
        ]
      }],
      points: [
        'After about a year the gap is wide enough that people stop trusting it, and then nobody updates it either.',
        'The honest limit: automatic layout is worse than hand drawing. Use a drawing tool for the two or three pictures that must be beautiful, such as an executive context diagram; use text for the ones that must be true.',
        'Put a <b>review date</b> on it regardless: "last reviewed August 2026" lets a reader calibrate how much to believe.',
        'A text diagram can carry the small print as comments: what is not shown, the owner, the last review.'
      ],
      traps: [
        ['A stale diagram is better than nothing.', 'It is worse: it is acted upon. Delete what you cannot maintain.']
      ],
      terms: [
        ['drift', 'the growing gap between the diagram and the real system'],
        ['diagrams as code', 'writing the picture as text so it is rendered automatically'],
        ['repository', 'where the code lives and changes are reviewed'],
        ['pull request', 'a proposed change somebody reviews before it lands'],
        ['stale', 'no longer matching the real system']
      ],
      remember: 'Text next to the code, changed in the same pull request, with a date on it.'
    },
    {
      title: 'Do’s, don’ts, and how diagrams fail',
      idea: 'Everything in the lab as a checklist, each rule there because ignoring it costs something specific.',
      tables: [{
        title: 'Do, don’t, because',
        head: ['Do', 'Don’t', 'Because'],
        rows: [
          ['Write the question at the top', 'use a subject as the title', 'without a question you cannot decide what to leave out'],
          ['One diagram per audience', 'make one serve four', 'sixty boxes answer nobody; four small ones are less work'],
          ['One level of zoom per page', 'put a class name beside a load balancer', 'no zoom makes both the right detail'],
          ['Keep deployment separate', 'fill the container diagram with vendor icons', 'they change on different schedules'],
          ['Date, owner, where it lives', 'ship it undated', 'undated is treated as fiction'],
          ['Include a legend', 'assume dashed means what you meant', 'there is no standard; readers guess'],
          ['Solid sync, dashed async', 'draw every edge the same', 'the highest-value distinction, and free'],
          ['Label every edge', 'leave bare arrows', 'a bare arrow can mean four things'],
          ['Show failure paths', 'draw only the happy path', 'nobody opens it to see how it works when it works'],
          ['Boundaries as containers', 'imply them with colour', 'colour disappears in print'],
          ['Mark who owns each box', 'work it out during an incident', 'a box is a future on-call entry'],
          ['State what is not shown', 'let readers guess', 'one line saves twenty minutes per review'],
          ['Annotate the hot path', 'treat every route as equal', 'one path matters, twelve do not'],
          ['Prefer the boring managed service', 'add exotic tech without a reason', 'each technology is expertise and a pager'],
          ['Answer the non-functional questions first', 'infer requirements from the picture', 'every box is an answer to a question'],
          ['Keep it as text next to the code', 'keep the only source on one laptop', 'diagrams are updated when the file is in front of you'],
          ['Volunteer the weakest decision', 'defend everything equally', 'you get help where you need it'],
          ['Delete diagrams you cannot maintain', 'keep a stale one', 'it sends someone to a dead service']
        ]
      }, {
        title: 'Five ways a diagram fails, and the tell',
        head: ['Failure', 'The tell'],
        rows: [
          ['Beautiful and nobody uses it', 'it lives in a slide deck'],
          ['Complete and unreadable', 'it has a scroll bar, or was printed on A3'],
          ['Accurate and useless', 'it shows only the happy path'],
          ['Out of date and trusted (the costliest)', 'no date on it'],
          ['Right and unreviewed', 'one author, no comments, no history: the first test is production']
        ]
      }],
      terms: [
        ['critical path', 'the route through the system that actually matters'],
        ['sync', 'synchronous: the caller waits for the answer']
      ],
      remember: 'Every rule has a cost on the other side: learn the cost and the rule sticks.'
    },
    {
      title: 'The whiteboard: drawing under time pressure',
      idea: 'A whiteboard design session tests whether you ask before you draw, name your trade-offs, and can be wrong gracefully, which is exactly what the job needs.',
      picture: 'A doctor’s appointment: ten minutes, and the ones who ask three questions before reaching for the prescription pad are not being slow.',
      steps: {
        title: 'The first ten minutes, in order',
        items: [
          ['Restate the problem', 'thirty seconds; catches a misunderstanding now rather than in minute thirty'],
          ['Ask the scale question', 'users, data, how much is reads: it changes the design more than any technology'],
          ['Ask what must not fail, and what may be slow', 'most systems have one thing that must be correct and much that can be eventually consistent'],
          ['Say what you are excluding', '"I am not designing the admin console": shows scoping'],
          ['Draw the context diagram', 'one box and who talks to it; two minutes, almost never wrong'],
          ['Then the containers', 'now you are answering a question, not drawing an imagined system']
        ]
      },
      tables: [{
        title: 'What is actually being assessed',
        head: ['Watching for', 'When you have it', 'When you do not'],
        rows: [
          ['Asking before building', 'three or four questions before the pen moves', 'boxes in minute one, then thirty minutes defending them'],
          ['Naming a trade-off', '"faster, and we can lose the last few seconds of writes"', 'every choice presented as simply correct'],
          ['Knowing where it breaks', 'pointing at your own bottleneck first', '"it scales horizontally", never true all the way'],
          ['Being wrong well', '"good point, that does not work, here is the change"', 'defending a broken idea past the moment it broke'],
          ['Knowing what you do not know', '"here is what I would measure first"', 'confident specifics nobody could know'],
          ['Being useful in a room', 'thinking out loud, letting them steer', 'silence, then a finished answer']
        ]
      }],
      points: [
        'The most useful sentence: "<b>the thing I am least sure about here is…</b>". It works in a real review for the same reason.',
        'Starting to draw in the first minute looks decisive and is the opposite: you have committed to a design for requirements you do not know.'
      ],
      terms: [
        ['containers', 'each separately deployable piece'],
        ['scope', 'what you are deliberately not covering'],
        ['eventually consistent', 'correct a little later rather than instantly']
      ],
      remember: 'Ask, scope, context, containers: then say what you are least sure about.'
    }
  ],
  check: [
    ['What is the first question to ask before drawing?', 'Who will read it and what decision they are trying to make.'],
    ['Why not one diagram for everyone?', 'Serving four audiences gives sixty boxes that answer nobody; four small diagrams are four different arguments.'],
    ['What should go at the top of every diagram?', 'The question it answers, not a subject title. It decides what can be left out.'],
    ['Name the four zoom levels and how often to draw each.', 'Context (always), container (always), component (sometimes), code (almost never), plus a separate deployment view for production.'],
    ['Where do cloud service names belong?', 'On the deployment view, not the container diagram.'],
    ['List the seven parts of a trustworthy diagram.', 'The question, owner and contact, date and version, where it lives, a legend, boundaries, what is deliberately not shown.'],
    ['What is the commonest reason a correct diagram is ignored?', 'It is undated, and undated is treated as fiction.'],
    ['What should an arrow mean?', 'The direction of the request, with a label giving protocol and payload.'],
    ['Which line convention should you adopt first?', 'Solid for synchronous, dashed for asynchronous: it shows which failures cascade.'],
    ['Why boundaries as containers rather than colours?', 'Nesting is unambiguous; colour needs a legend and disappears in greyscale.'],
    ['What is the default choice of service?', 'The most boring managed service that meets the requirement; anything exotic needs a written reason.'],
    ['Which question most often picks a service, and is left out?', 'Whether the team already runs one of these.'],
    ['What do most diagrams leave out that on-call needs?', 'Failure behaviour: what happens when a dependency is down or slow.'],
    ['What are RTO and RPO?', 'How long it may be down, and how much recent data may be lost.'],
    ['Where do the answers to the non-functional questions live?', 'In a short table next to the diagram; only the two or three that shaped it go on it.'],
    ['What is the strongest move in a review?', 'Volunteering the decision you are least sure about, and what you left out on purpose.'],
    ['Why keep diagrams as code?', 'They sit next to the code, change in the same pull request, have history, are editable by anyone, and are diffable.'],
    ['Is a stale diagram better than nothing?', 'No: it is acted upon. Delete what you cannot maintain.'],
    ['What are the first steps at a whiteboard?', 'Restate, ask scale, ask what must not fail, say what you exclude, draw context, then containers.']
  ]
};
