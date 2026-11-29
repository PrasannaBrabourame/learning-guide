/* Revision notes for the FDE bootcamp, day one: the printable PDF is built from
   this file (print.html?lab=fde1). Everything the lab teaches, written to be
   learned and revised: one idea per chapter, then points, steps, numbers,
   traps and words. */
(window.NOTES = window.NOTES || {}).fde1 = {
  lab: 'The FDE bootcamp, day one',
  title: 'Build an enterprise agent',
  why: 'A demo agent and an enterprise agent can run the identical model. Everything that makes the second one safe to put in front of a bank is the machinery around it. Day one takes an agent apart into its parts, steps through one turn of its runtime and crashes it, wires specialists together with two open protocols, builds a production-error researcher from five agents on three runtimes, gives each an identity nobody can borrow, and ends with a discovery engine that evolves code against a scorer.',
  picture: 'A surgeon is one person, but a hospital is not one surgeon. There is the theatre, the instruments, the patient notes, the colleagues they hand over to, the checklists before every operation, and the badge that says who they are. Safety lives in all of it, not in the surgeon’s good intentions. The model is the surgeon; the enterprise agent is the hospital.',
  onepage: [
    '<b>Same model, different body.</b> Identity, isolation, egress control, resuming after a crash and audit are properties of the parts around the model, not of the model.',
    '<b>An agent has seven parts:</b> reasoning core, capabilities, context plane, runtime, orchestration, control plane, identity boundary. Each is a place to attach a control.',
    '<b>The session is the log.</b> A state change rides on an event and only becomes real when the event is appended, which buys audit, resuming and consistency.',
    '<b>Five ways to compose agents:</b> transfer, agent as a tool, graph workflow, dynamic workflow, and the old templates. Choosing one is choosing who keeps control and what the other agent sees.',
    '<b>MCP inside agents, A2A between agents.</b> A capability is MCP; delegating to something that thinks for itself is A2A, found through its public agent card.',
    '<b>The build:</b> one root fans out to specialists in different frameworks on three runtimes, joins their results and writes one cited answer.',
    '<b>Zero trust:</b> verify every request, least privilege, assume breach. Agents carry short-lived, audience-bound, delegated tokens and never pass a token through.',
    '<b>A discovery engine</b> keeps proposing and scoring candidates for an optimisation problem; the person writes the objective, the evaluator and the bounds.'
  ],
  chapters: [
    {
      title: 'Same model, different body: the seven parts',
      idea: 'An enterprise agent has five extra duties, and none of them lives in the model. Each lives in one part of the body around it, and each part is a place to bolt on a control.',
      picture: 'A hospital. The surgeon is the reasoning core; the instruments are capabilities; the patient notes are the context plane; the theatre with its backup power is the runtime; the rota is orchestration; the checklists and the person with the clipboard are the control plane; the ID badges and the locked drug cabinet are the identity boundary.',
      points: [
        'The five extra duties: prove <b>which identity</b> read which data and for whom; keep one user’s data <b>invisible</b> to another; <b>block</b> a tool call that would leak data; <b>resume</b> after a crash without repeating an effect; leave a <b>trail</b> of who did what through which agent.',
        'Judge an agent by its body, not its model: the weekend demo and the bank’s assistant may run the same file.',
        'Set the tool boundary by the <b>worst</b> action a wrong step could cause, not the average one. Remove tools the job never needs.',
        'Checks set once for the whole app stay the same everywhere and can be audited; rules written into each agent’s code drift apart.',
        'The identity boundary is drawn around everything, and nothing inside may widen it: reading a record the user may not see becomes impossible, not merely unlikely.'
      ],
      tables: [{
        title: 'The seven parts and the control each one carries',
        head: ['Part', 'What it is', 'The control it carries'],
        rows: [
          ['Reasoning core', 'the model: reads the situation and picks the next step; holds no passwords, no memory', 'nothing of its own: every other part gives it something safe to work with'],
          ['Capabilities', 'the tools it may call, such as search and read a bug report', 'least privilege: fewer tools, smaller worst day'],
          ['Context plane', 'what it sees: the chat, fetched documents, memory', 'what may enter its view, and per-user separation'],
          ['Runtime', 'where it runs: starts, scales, runs each turn as logged steps', 'the step log, so a crashed turn resumes instead of redoing'],
          ['Orchestration', 'the hand-over to specialists, such as the GitHub agent', 'which agents may talk, and what they may pass'],
          ['Control plane', 'checks before and after every step, set once for the app', 'allow, screen and record; change a rule once and every agent follows'],
          ['Identity boundary', 'who the agent is acting as', 'every read carries the user, so data returned is only what they may see']
        ]
      }, {
        title: 'The course map: four days, five chapters',
        head: ['Day', 'Chapter', 'Parts it covers'],
        rows: [
          ['1', 'Build: the anatomy, agent-to-agent, zero-trust identity, a discovery engine, then build an enterprise agent', 'reasoning core, capabilities, orchestration, identity boundary'],
          ['2', 'Govern: skills and the skills registry, governance, production agents at scale', 'runtime, context plane, control plane'],
          ['3', 'Optimise: more reliable autoraters, coding agents, cost and tokens', 'reasoning core (quality), runtime (cost)'],
          ['4', 'Architect, then set up: identity, connectors, network, sensitive data, wrap-up', 'the data boundary and the front door']
        ]
      }],
      traps: [
        ['A better prompt makes a demo enterprise-ready.', 'None of the five duties lives in the model; each lives in a part around it.'],
        ['Give the agent every tool it might one day need.', 'The toolset sets the worst day. A search-and-read agent can read the wrong record but cannot post it anywhere.']
      ],
      terms: [
        ['organ', 'one of seven parts of an agent that owns one kind of property'],
        ['reasoning core', 'the model: the part that reads the situation and picks the next step'],
        ['capabilities', 'the tools an agent may call'],
        ['context plane', 'everything the agent sees when it decides, kept apart for each user'],
        ['runtime', 'the managed place an agent runs, logging every step'],
        ['orchestration', 'how one agent hands work to another and collects the result'],
        ['control plane', 'the checks before and after every step, set once for the whole app'],
        ['identity boundary', 'who the agent acts as, and so which data it may touch'],
        ['callback', 'a hook that runs before or after a model or tool call and can stop it'],
        ['least privilege', 'only the access the job needs, and nothing more']
      ],
      remember: 'Judge the body, not the model: seven parts, seven places for a control.'
    },
    {
      title: 'One turn, dissected: the session is the log',
      idea: 'A turn is not one model call. It is a loop that produces a stream of events, and a state change only becomes real when its event is appended to the session log.',
      picture: 'A bank teller writes every action into a ledger before moving on. If the power cuts, whatever is in the ledger stands and whatever was still in their head is gone. Resuming means reading the ledger, not redoing the morning.',
      steps: {
        title: 'What runs between pressing enter and the answer',
        items: [
          ['Runner wraps the app', 'the always-on runner wraps the root agent and its plugins into an app, and builds a context for this user and session'],
          ['Request processors', 'small steps prepare the request: instructions, identity, history, compaction, caching, planning'],
          ['One model call', 'then response processors run'],
          ['Tool, then round again', 'if the model asked for a tool, the tool runs and the loop goes round, until the model marks a final response'],
          ['Events out', 'every step produces an event you can watch, store and replay']
        ]
      },
      points: [
        'A plain agent takes the short path. Add sub-agents or a graph and you are on the <b>workflow runtime</b>, which schedules each step and pushes every event through a queue before handing it on. Both meet at the same loop.',
        'A tool writing <code>last_bug = BUG-1001</code> does not change state directly: it adds a <b>delta</b> to the event, committed only when the event is <b>appended</b>.',
        'That one rule buys <b>auditability</b> (every change is an event), <b>resumability</b> (replay the log) and <b>consistency</b> (nothing half-applied).',
        'The dangerous moment: an effect has happened but its delta is not yet appended. Crash there and the session knows nothing about it, so tools must be <b>idempotent</b>: safe to run twice.'
      ],
      tables: [{
        title: 'Four scopes of state',
        head: ['Prefix', 'Lives for', 'Use it for'],
        rows: [
          ['none (plain key)', 'this session', 'values for this conversation'],
          ['user:', 'this user, across sessions', 'a person’s own settings'],
          ['app:', 'everyone using the app', 'shared values'],
          ['temp:', 'this turn only, never written to storage', 'a secret, such as an OAuth token fetched for one call']
        ]
      }],
      traps: [
        ['Write state to a variable directly; it is quicker.', 'You lose audit, resuming and consistency. Changes ride on events.'],
        ['Keep the fetched token in a plain key.', 'That writes the secret into the session store. Use temp:.']
      ],
      terms: [
        ['turn', 'one message from the user and the agent’s whole reply to it'],
        ['runner', 'the always-on process that executes a turn for an app'],
        ['app', 'the governed unit: the root agent plus its plugins'],
        ['event', 'one recorded thing that happened in a turn, with any state changes attached'],
        ['state delta', 'the changes carried on an event, applied only when it is appended'],
        ['append', 'writing the event to the session log, the moment its effects become real'],
        ['processor', 'one small step that prepares a request or handles a response'],
        ['idempotent', 'safe to run twice with the same result'],
        ['final response', 'the flag the model sets that ends the loop'],
        ['scope', 'who a stored value belongs to and how long it lives']
      ],
      remember: 'Nothing is real until it is in the ledger: the session is the log.'
    },
    {
      title: 'The orchestrator: five ways to compose agents',
      idea: 'Choosing how agents call each other is choosing who keeps control and what the other agent gets to see.',
      picture: 'Delegating at work: hand the whole customer to a colleague (transfer), ask a colleague a quick question and carry on (agent as a tool), follow the written procedure step by step (graph), or improvise with a checklist and a loop (dynamic).',
      tables: [{
        title: 'The five shapes',
        head: ['Shape', 'What happens', 'Use it when'],
        rows: [
          ['Sub-agent transfer', 'the model decides who takes over; control moves to that agent', 'a judgement call should route the conversation'],
          ['Agent as a tool', 'you ask another agent and control comes straight back with its answer', 'the caller must stay in control and see only the result'],
          ['Graph workflow', 'steps and links drawn in advance: deterministic and auditable', 'the flow must be the same every time and provable afterwards'],
          ['Dynamic workflow', 'ordinary code with loops and awaits calls agents as it likes', 'the flow needs real logic'],
          ['Template workflows', 'sequential, parallel, loop', 'old fixed shapes; graphs have replaced them']
        ]
      }],
      steps: {
        title: 'Transfer under the hood',
        items: [
          ['A processor works out the valid targets', 'and registers a transfer tool'],
          ['The tool takes a name from a fixed list', 'so the model cannot invent a target'],
          ['Calling it sets one field on the event', ''],
          ['The runner reads the field', 'and picks who runs next']
        ]
      },
      points: [
        'Guardrails: forbid transfers to <b>peers</b> to keep the coordinator in charge; forbid transfers to the <b>parent</b> so a specialist cannot hand back mid-task; a <b>ceiling on calls</b> makes loops end.',
        'What the other agent sees: a transferred agent joins the <b>whole shared history</b> (bigger blast radius); an agent used as a tool returns <b>only its result</b>; a task runs in an <b>isolation scope</b> and hands back an answer in an agreed shape.',
        'Fan out, then join: start several branches at once, then a <b>join node</b> waits for every branch before the synthesiser runs. A plain node fires once per incoming branch.',
        'A <b>remote agent has no output key</b>: its reply only reaches shared state if an after-agent callback copies it there.'
      ],
      traps: [
        ['The synthesiser can follow the specialists with a plain node.', 'A plain node fires as each branch arrives; use a join node.'],
        ['The remote specialist’s answer is in shared state.', 'Not without an after-agent callback; otherwise its branch is empty at the join.']
      ],
      terms: [
        ['sub-agent transfer', 'the model hands the conversation to a specialist, which then owns it'],
        ['agent as a tool', 'another agent is called like a function and returns its result'],
        ['graph workflow', 'nodes and edges drawn in advance; deterministic and auditable'],
        ['dynamic workflow', 'plain code with loops and awaits that calls agents as it goes'],
        ['join node', 'a barrier that waits for every incoming branch before the next node runs'],
        ['fan-out', 'starting several branches at once'],
        ['synthesiser', 'the last agent, which turns all findings into one cited answer'],
        ['output key', 'the field a local agent uses to save its reply into shared state'],
        ['after-agent callback', 'a hook when an agent finishes; here it copies the reply into state'],
        ['isolation scope', 'a fenced run whose history does not join the caller’s'],
        ['blast radius', 'how much damage a mistake or attack can reach'],
        ['coordinator', 'the top agent that fans out to sub-agents and writes the final answer']
      ],
      remember: 'Transfer to hand over, a tool to stay in charge, a graph to prove it.'
    },
    {
      title: 'Two protocols, two edges: MCP and A2A',
      idea: 'MCP inside agents, A2A between agents. Giving an agent a capability is MCP; delegating to something that reasons for itself, with its own owner and cloud, is A2A.',
      picture: 'Plugging a printer into your laptop versus phoning a colleague in another department. The printer does exactly what it is told; the colleague thinks, may ask you a question back, and works for someone else.',
      tables: [{
        title: 'What the agent card says',
        head: ['Section', 'Contents'],
        rows: [
          ['Who', 'name, description, version, provider'],
          ['What it can do', 'skills with tags, input and output modes'],
          ['What it supports', 'streaming, push notifications, an extended card for authenticated callers'],
          ['How to reach it', 'interfaces, each with a transport and a protocol version; the first is preferred'],
          ['Security', 'which security schemes it accepts (the token itself travels in headers)'],
          ['Signature', 'in the newer spec, so a consumer can detect tampering']
        ]
      }, {
        title: 'A task’s life (A2A)',
        head: ['Kind', 'States'],
        rows: [
          ['Moving', 'submitted, working'],
          ['Interrupted (pauses until resumed)', 'input required, authorisation required'],
          ['Terminal (ends)', 'completed, failed, cancelled, rejected'],
          ['How to follow it', 'poll (ask again and again), stream (keep a connection open), push (a webhook calls you back)']
        ]
      }],
      points: [
        'The card is a small JSON file at a <b>well-known path</b>. It is <b>public</b>: never a place for identity or a secret. Credentials ride in transport headers, never in the message body.',
        'Version reality: the protocol reached a stable <b>1.0</b> while enterprise tooling still speaks <b>0.3</b>. A card carries a version per interface, so one agent can advertise both. A version mismatch is the most common reason two agents fail to talk.',
        'MCP has three roles (host app, one client per server, the server exposing tools, resources and prompts over JSON-RPC) and three transports: a local subprocess for development, streamable HTTP for production, and the older event-stream transport being retired.',
        'MCP’s trust rule: a tool server is an external boundary. Its results, and even its tool descriptions, are <b>untrusted input</b>.',
        'Two caveats to say out loud: the enterprise app consumes 0.3, so a 1.0-only agent will not register; and an agent added through the console’s custom-agent flow does <b>not</b> route through the agent gateway.'
      ],
      traps: [
        ['Put the token in the card so callers know how to authenticate.', 'The card is public. It names the scheme; the token travels in headers.'],
        ['A tool server’s descriptions are trustworthy.', 'They re-enter the reasoning loop as untrusted input.']
      ],
      terms: [
        ['MCP', 'Model Context Protocol: a standard way for an agent to call tools and data'],
        ['A2A', 'agent-to-agent protocol: an agent talking to another autonomous agent'],
        ['agent card', 'the public manifest that describes an agent and how to reach it'],
        ['well-known path', 'the fixed URL where any client looks for the card'],
        ['interface', 'one way to call the agent: a URL, a transport and a protocol version'],
        ['transport', 'the wire format: JSON-RPC over HTTP, gRPC or plain REST'],
        ['task', 'a unit of work another agent tracks, pauses and completes'],
        ['terminal state', 'completed, failed, cancelled or rejected'],
        ['interrupted state', 'input required or authorisation required'],
        ['signed card', 'a card carrying a signature so tampering can be detected'],
        ['extended card', 'a fuller card shown only to authenticated callers'],
        ['tool server', 'a program that advertises functions an agent may call']
      ],
      remember: 'Printer or colleague: MCP for capabilities, A2A for delegation.'
    },
    {
      title: 'The build: one researcher, five specialists, three runtimes',
      idea: 'A mixed system works as one because every specialist is just an agent card at a URL. The root fans out to all of them, joins the results and writes one cited answer.',
      picture: 'Four doors in one building. One is always locked and takes a staff pass (the managed runtime). One is propped open (a public service). One takes a visitor pass for that door only (a private service). One is the loading bay with no door at all (a public load balancer). A pass for the wrong door gets a blank look.',
      steps: {
        title: 'Build order: from the most ready-made to the most hand-made',
        items: [
          ['Deploy a kit-built agent', 'one command'],
          ['Prove any framework works', 'a LangGraph agent on Cloud Run, speaking the agent protocol'],
          ['Generate a specialist', 'a coding agent writes a vector-search specialist from a specification; deploy it to Kubernetes'],
          ['Compose and test locally', 'everything in a graph'],
          ['Deploy the root', 'and register it in the enterprise app'],
          ['Extend it live', 'add a CRM specialist with long-term memory']
        ]
      },
      tables: [{
        title: 'The specialists',
        head: ['Specialist', 'Built with', 'Runs on', 'How the root reaches it'],
        rows: [
          ['GitHub', 'the kit plus a hosted tool server, filtered', 'the managed runtime', 'always authenticated: an OAuth access token plus an IAM grant'],
          ['Public Q&A site', 'LangGraph; no model, deterministic search', 'Cloud Run, public', 'no token; the card advertises 1.0 and 0.3'],
          ['Bug database', 'generated by a coding agent: vector search over past incidents', 'Kubernetes, public load balancer', 'no token; its workload identity needs two read-only data roles'],
          ['Handbook and docs', 'a local tool: an enterprise search datastore plus a skill from a registry', 'inside the root', 'the root’s service account needs search-viewer and platform-user roles'],
          ['CRM documents', 'the kit plus two-legged OAuth, with long-term memory', 'Cloud Run, public', 'no token; redeploying resets the public-access binding']
        ]
      }],
      points: [
        '<b>401</b> means no usable credential. <b>403</b> means a known identity without permission. 403 in production and 200 locally means the <b>credential</b> changed, not the code.',
        'Most of the day’s faults are one of two lessons: <b>not yet authorised</b> (401, 403, a missing grant, a reset binding) or <b>not where the packager or protocol expects it</b> (wrong endpoint, wrong version, wrong file in the package).'
      ],
      traps: [
        ['It worked in the playground, so the deployed root will work.', 'Locally it calls as you; deployed it calls as the service account, which authenticates (no 401) but is not authorised (403) until granted.'],
        ['Package the local virtual environment with the agent.', 'Its interpreter is a symbolic link outside the project; delete it. Dependencies are rebuilt on the server.'],
        ['Embed queries with any embedding model.', 'Use the model that made the stored 768-number vectors, or every distance is meaningless.'],
        ['Long-term memory remembers questions straight away.', 'It is regional, per user, stores facts not questions, and writes in the background after a short delay.'],
        ['Create the enterprise app through the API.', 'Create it in the console; the API skips a setup step and the later publish fails.'],
        ['A datastore import returning 403 right after creation is a permissions problem.', 'It is still provisioning: wait.']
      ],
      numbers: [
        ['5', 'specialists behind one root'],
        ['3', 'runtimes: managed runtime, Cloud Run, Kubernetes'],
        ['768', 'numbers in each stored embedding vector'],
        ['12', 'symptoms in the troubleshooting drill, two lessons underneath']
      ],
      terms: [
        ['401', 'unauthenticated: no usable credential was presented'],
        ['403', 'forbidden: the identity is known but lacks permission'],
        ['access token', 'an OAuth token proving a Google identity, used by the managed runtime'],
        ['identity token', 'a signed token naming an audience; a private Cloud Run service wants one for its own URL'],
        ['invoker role', 'the IAM grant that lets an identity call a private service'],
        ['default credentials', 'the identity a process picks up: you on your machine, the service account when deployed'],
        ['service agent', 'a service account the platform creates for itself; you grant roles to it'],
        ['regional endpoint', 'an API address tied to one region'],
        ['long-term memory', 'what the agent remembers about a person across conversations'],
        ['remote agent', 'a specialist reached over the network through its agent card']
      ],
      remember: 'Before touching code, ask: is it identity, or is it placement?'
    },
    {
      title: 'Zero trust: proving who acts, for whom',
      idea: 'Verify every request, give the least authority for the shortest time, and design as if the attacker is already in. Agents make it urgent because they act on input an attacker can write.',
      picture: 'Checking a visitor pass: is it for today, does it name who signed them in, is it for this building, which floor? A pass for every building, forever, with no sponsor, is not a pass; it is a master key.',
      points: [
        'Three habits: <b>verify explicitly</b>, <b>least privilege</b>, <b>assume breach</b>. A decision point is the rulebook; an enforcement point is the guard who consults it.',
        'Every request raises three questions: <b>authentication</b> (who is asking?), <b>authorisation</b> (may they do this, now?), <b>attribution</b> (afterwards, who did what, through which agent?).',
        'The <b>confused deputy</b>: a privileged program tricked by a weaker party into misusing its authority. The <b>lethal trifecta</b> is private data plus untrusted content plus a way out; remove any one and the con fails.',
        'An agent’s own identity is a cryptographic <b>workload identity</b>: an id that is a URI, a short-lived proof (an X.509 certificate for mutual TLS or a signed JWT), and a trust domain that vouches for it. Outside your cloud, <b>federate</b> instead of copying a long-lived key.',
        'To act for a person without her password: <b>three-legged OAuth</b> (she consents on the resource’s own page), then a token exchange for one target.',
        'Identity rides in <b>transport headers</b>, never in the payload or the card. Audience binding stops a token for tool A working on tool B; <b>no passthrough</b> means each hop mints its own.',
        'Authorise at two levels: <b>hop level</b> at the gateway (may this agent reach that one?) and <b>data level</b> at the source (may this user see these rows?). The gateway is necessary, not sufficient.'
      ],
      tables: [{
        title: 'Own authority or on behalf of?',
        head: ['Mode', 'Example', 'Rule'],
        rows: [
          ['Own authority', 'a nightly reconciliation job reading a dataset it owns', 'least privilege at the grant; per-user separation by partitioning or policy'],
          ['On behalf of a user', 'the assistant reading her data because she asked', 'a scoped, short-lived delegation; never hand an own-authority agent a user’s broad token']
        ]
      }, {
        title: 'Reading a token',
        head: ['Claim', 'Says'],
        rows: [
          ['sub', 'who the token is for, usually the human'],
          ['act', 'who is acting for them; missing in impersonation'],
          ['aud', 'the one service it may be presented to'],
          ['scope', 'what it may do'],
          ['exp', 'when it stops working']
        ]
      }],
      steps: {
        title: 'The design checklist for agent identity',
        items: [
          ['Authority mode', 'own or on behalf of, and explicit'],
          ['Identity', 'verifiable per agent, not a shared key, rotated'],
          ['Lifetime', 'short-lived and auto-rotated; long-lived keys designed out'],
          ['Constraint', 'high-value tokens bound to their sender and one audience'],
          ['Scope', 'least privilege at the token and at the resource'],
          ['Propagation', 'headers not payload, audience-bound, never passed through'],
          ['Data authorisation', 'the acting user’s authority reaches the rows and columns'],
          ['Enforcement', 'a checkpoint on every request, attribution, fast revocation, offboarding']
        ]
      },
      traps: [
        ['Impersonation and delegation are the same.', 'Delegation names both, user in sub and agent in act; impersonation erases the agent from the record. Prefer delegation.'],
        ['The gateway checked it, so the data is safe.', 'A gateway cannot see inside a query; rows and columns are enforced where the data lives.'],
        ['A long-lived API key is fine for an agent.', 'It is a spare key under the mat; a delegated credential is a day pass for one room.']
      ],
      terms: [
        ['confused deputy', 'a privileged program tricked by a weaker party into misusing its authority'],
        ['prompt injection', 'instructions hidden in content the agent reads'],
        ['egress', 'any action that sends data out: a comment, an email, a file upload'],
        ['workload identity', 'the agent’s own cryptographic identity, with its own least-privilege roles'],
        ['three-legged OAuth', 'the user consents on the resource’s own page; the agent never sees the password'],
        ['two-legged OAuth', 'an application authenticates as itself; no user involved'],
        ['impersonation', 'a token naming only the user, so the agent is invisible'],
        ['audience-bound', 'a token that works only for the service it was minted for'],
        ['passthrough', 'passing a token on unchanged instead of minting your own'],
        ['row-level security', 'a policy on a table that decides which rows each user may read'],
        ['SPIFFE', 'an open standard for naming and proving a workload’s identity'],
        ['human in the loop', 'a person approving an action before it happens']
      ],
      remember: 'Short-lived, one audience, actor named, never passed through.'
    },
    {
      title: 'The discovery engine: code that evolves against a scorer',
      idea: 'A coding assistant writes code once. A discovery engine keeps proposing, scoring and improving candidates for hours or weeks, while the person stays the decision maker.',
      picture: 'Finding the lowest point in a foggy valley. One walker only steps downhill and stops in the first hollow. A team spread across the valley, each remembering the lowest point they found and sometimes taking a big jump, finds the real bottom.',
      points: [
        'You write the <b>objective</b>, the <b>evaluator</b> that scores a candidate, and the <b>bounds</b> of the search. The engine, backed by a team of models, does the rest.',
        'It keeps the best candidate in each region of the space (a <b>map of elites</b>), changes them a little at a time, and backs out of dead ends.',
        'It has shortened data-centre scheduling, chip layout, matrix multiplication and the training time of large models.',
        'Right for a problem that is really an <b>optimisation in disguise</b>: too large for a person, hundreds of parameters, a cost you can compute. Think operations research, kernels and schedules. Not for everyday development.',
        'The trap every optimiser knows: a <b>local minimum</b>, a dip that looks like the bottom until something jumps out of it. A greedy hill climb gets stuck there; a population with elites does not.'
      ],
      steps: {
        title: 'The method',
        items: [
          ['Find a real search problem', ''],
          ['Bring the domain expert', 'the hard part is turning the business into an objective with bounds'],
          ['Write the evaluator', 'tests that return a score'],
          ['Let the engine experiment', 'from a command line or by hand'],
          ['Watch for local minima', '']
        ]
      },
      numbers: [
        ['12,000', 'units a year: the demand in the order-quantity example'],
        ['180', 'the ordering cost paid on every order'],
        ['6', 'the cost of holding one unit for a year'],
        ['50 to 3,000', 'the bounds the search may try']
      ],
      traps: [
        ['Use a discovery engine for everyday coding.', 'It is for optimisation problems with a scorer you can write.'],
        ['The first dip you reach is the answer.', 'It may be a local minimum; keep a population and allow big jumps.']
      ],
      terms: [
        ['evaluator', 'the scorer: here, total annual cost for a candidate order quantity'],
        ['objective', 'what to minimise or maximise'],
        ['bounds', 'the smallest and largest value the search may try'],
        ['candidate', 'one proposed answer'],
        ['greedy hill climb', 'change the candidate a little and keep it only if it scored better'],
        ['population', 'many candidates evolving at once'],
        ['mutation step', 'how far a candidate may jump in one generation'],
        ['map of elites', 'the best candidate found so far in each region of the space'],
        ['local minimum', 'a dip lower than its surroundings but not the lowest overall'],
        ['ordering cost', 'a fixed cost paid every time an order is placed'],
        ['holding cost', 'the cost of keeping one unit in stock for a year']
      ],
      remember: 'You write the score; the engine searches; elites escape the first hollow.'
    }
  ],
  check: [
    ['A demo agent and an enterprise agent: what is the difference?', 'The same model in a different body. Identity, isolation, egress control, resumability and audit are properties of the parts around the reasoning core, each a place to attach a control.'],
    ['Name the seven parts of an agent.', 'Reasoning core, capabilities, context plane, runtime, orchestration, control plane, identity boundary.'],
    ['How does state change in an event-sourced runtime?', 'A tool’s write becomes a delta on the event, committed only when the event is appended to the session log: auditability, resumability and consistency.'],
    ['Where do you keep an OAuth token fetched for one call?', 'In the temp: scope, which lives for the turn and is never persisted.'],
    ['The synthesiser ran before the slow specialists returned. Why?', 'The fan-in target was a plain node, which fires once per branch. Use a join node.'],
    ['A remote specialist’s branch is empty at the join. Why?', 'A remote agent has no output key; add an after-agent callback that copies its reply into shared state.'],
    ['Transfer, agent as a tool, or a workflow?', 'Transfer when a judgement call should route and the specialist then owns it; agent as a tool when the caller must stay in control; a graph when the flow must be the same every time and provable.'],
    ['MCP or A2A?', 'MCP inside agents, for tools and data; A2A between agents that reason for themselves and are owned by someone else.'],
    ['Where does identity go in an agent-to-agent call?', 'In transport headers, never in the message body or the card. The card names the scheme.'],
    ['The orchestrator cannot parse a specialist’s agent card.', 'A version mismatch: the client is pinned to 0.3 and the specialist runs 1.x. Advertise a 0.3-compatible interface too.'],
    ['The deployed root gets 403 from a specialist that worked in the playground.', 'Locally it ran as you; deployed it runs as the service account, which authenticates but has no role yet.'],
    ['Public versus private service on Cloud Run?', 'Public needs no token; private needs an identity token whose audience is the service URL plus the invoker role. Redeploying resets that binding.'],
    ['Define the confused deputy and the lethal trifecta.', 'A privileged program tricked into misusing its authority. The trifecta is private data, untrusted content and a way out; remove one and the attack fails.'],
    ['Delegation or impersonation?', 'Delegation names both parties (user in sub, agent in act) so the actor is visible; impersonation erases attribution. Prefer delegation.'],
    ['What makes a token safe?', 'Short-lived, delegated with the actor visible, bound to its holder, one audience, narrow scope, and never passed through.'],
    ['Own authority or on behalf of a user?', 'Own authority with a least-privilege workload identity for jobs that belong to the agent; a scoped short-lived delegation when the action belongs to a person.'],
    ['When is a discovery engine the right tool?', 'When the problem is an optimisation with a scorer you can write, many parameters and a space too large for a person.']
  ]
};
