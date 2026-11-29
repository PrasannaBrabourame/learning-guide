/* Revision notes for the AgentCore lab: the printable PDF is built from this
   file (print.html?lab=agentcore). Everything the lab teaches, written to be
   learned and revised: one idea per chapter, then points, steps, numbers,
   traps, words. */
(window.NOTES = window.NOTES || {}).agentcore = {
  lab: 'Amazon Bedrock AgentCore',
  title: 'Getting an agent you can trust, one concern at a time',
  why: 'A demo agent is a weekend. One you would let near a customer has to run somewhere isolated, prove who it is, reach your systems without holding your passwords, remember the last conversation, show what it did, prove each change made it better, and obey rules it cannot talk its way past. AgentCore sells those concerns as managed pieces, so you assemble rather than build. These notes cover each piece, its settings and the trade-off it decides.',
  picture: 'A food stall that works at one market becomes a restaurant. The cooking is the same. What you add is a kitchen that passes inspection, a booking book, one supplier entrance, staff badges, a till that records every sale, and a separate prep room for the dangerous jobs.',
  onepage: [
    '<b>The model and code barely change between demo and production;</b> everything around them does. A demo needs two columns of concerns, production needs all six.',
    '<b>Runtime</b> gives every session its own microVM, started on demand and thrown away. You choose protocol, network posture, filesystem and session timers, not a server size.',
    '<b>Identity asks two questions:</b> inbound (may this user call this agent?) and outbound (may this agent touch this resource for that user?). Conflating them gives agents more access than any user.',
    '<b>Gateway is one door to every tool,</b> holding the credentials so the agent never does; tool search sends the model a handful of tools instead of hundreds.',
    '<b>Memory has two shelves:</b> short-term (this conversation, as events) and long-term (insights extracted by a strategy). Isolation comes from actorId, namespaces and IAM.',
    '<b>Observability shows what it did; evaluation proves it was good.</b> A 200 OK says the request finished, not that the answer was right.',
    '<b>Multi-agent is a cost per hop.</b> Pick the pattern by what you care about, pass JSON between agents, keep the router thin.',
    '<b>Policy is enforced before the tool runs;</b> a prompt instruction is only advice. Keep a human on anything irreversible.'
  ],
  chapters: [
    {
      title: 'The gap between a demo and production',
      idea: 'Getting an agent to work once is easy. Production adds six columns of concerns: environment, harness, context, tools, optimisation and control. Your job is the concern and its trade-off; a coding agent can write the settings.',
      picture: 'A prototype car that drives beautifully round a car park. Selling it means brakes, seatbelts, a number plate and a roadworthiness test, none of which made it go faster.',
      tables: [{
        title: 'The six columns',
        head: ['Column', 'Pieces'],
        rows: [
          ['Environment', 'Runtime: serverless and isolated'],
          ['Harness', 'a managed loop, or any framework'],
          ['Context', 'Memory, Knowledge Base'],
          ['Tools', 'Gateway, Browser, Code Interpreter, web search'],
          ['Optimisation', 'Observability, Evaluations, Insights'],
          ['Control', 'Identity, Policy, Guardrails']
        ]
      }],
      steps: {
        title: 'From laptop demo to customer-ready (the walkthrough)',
        items: [
          ['It works on the laptop', 'for one person, holding every password in a text file. Three hundred customers cannot talk to a laptop.'],
          ['Two customers, one memory', 'on a shared server, customer B is shown customer A’s order. Nothing was hacked: one notepad for everyone.'],
          ['A runtime', 'one sealed box per session; you pick how long a session may live, not a server size.'],
          ['Memory, two shelves', 'short-term for this chat, dying with the session; long-term for this person, stored on purpose.'],
          ['A gateway', 'one door to customer records and orders; it holds the passwords, so the agent cannot leak one.'],
          ['Identity', 'a short-lived token per request: this agent, acting for customer A, for a few minutes.'],
          ['A trace', 'every step recorded, so a disputed refund promise can be replayed.'],
          ['A sandbox', 'code the model writes and browsing run in their own sealed box and return only the result.']
        ]
      },
      traps: [
        ['Production means a bigger model.', 'It means everything around the model: isolation, identity, memory, tools, traces, control.'],
        ['Remember everything about a customer.', 'A delivery address is helpful; a card number is a breach. Decide long-term memory on purpose.'],
        ['Model-written code is the agent’s own code.', 'It is untrusted: treat it like a script a stranger emailed you.']
      ],
      terms: [
        ['prototype', 'something that works on one machine, for one person'],
        ['production', 'something a company can rely on, with everything that implies'],
        ['isolation', 'keeping one customer’s work away from another’s'],
        ['serverless', 'the cloud runs your code on machines you never manage, starting it when a request arrives'],
        ['API key', 'a fixed secret string; whoever copies it can use it too'],
        ['drift', 'answers slowly getting worse in real use though nobody changed the agent']
      ],
      remember: 'Same cooking, new kitchen: add one concern at a time.'
    },
    {
      title: 'Runtime: the sealed box',
      idea: 'Each session runs in its own microVM, deleted when the session ends. Four choices make most of the design: protocol, network posture, what survives, and session timers.',
      picture: 'A hotel room. You pay for the room every hour you hold it, but for room service only when you order it. Checking out ends the bill; if you simply leave, housekeeping clears the room after a set quiet time.',
      tables: [{
        title: 'Protocols',
        head: ['Protocol', 'Port and paths', 'Use it for'],
        rows: [
          ['HTTP', '8080: /invocations (POST), /ping (GET, alive and busy?), /ws (WebSocket streaming)', 'the default: a user or app calls and waits'],
          ['MCP', '8000: /mcp, streamable HTTP; messages pass through unread', 'you wrote an MCP tool server'],
          ['A2A', '9000: / and /.well-known/agent-card.json for discovery', 'another team’s agent calls yours'],
          ['AG-UI', '8080, same paths as HTTP', 'agent-to-user screens: word-by-word answers, live tool calls, approval pauses']
        ]
      }, {
        title: 'Network posture',
        head: ['Posture', 'In', 'Out', 'Use when', 'Watch for'],
        rows: [
          ['Public (default)', 'OAuth token or SigV4 on a public address', 'the internet', 'SaaS agents, public assistants', 'the endpoint is discoverable: configure the authoriser'],
          ['VPC-connected egress', 'still public', 'into your VPC through an ENI, plus internet', 'reaching a private database or API', 'data out through the ENI is billed at EC2 rates'],
          ['Fully private', 'a VPC endpoint only', 'your VPC only', 'regulated work, residency rules', 'you build any way out yourself, via NAT or a proxy']
        ]
      }, {
        title: 'What survives the session',
        head: ['Option', 'Behaviour', 'VPC', 'Use for'],
        rows: [
          ['No persistence', 'filesystem dies with the session', 'no', 'stateless request-response'],
          ['Managed session storage', 'per session, survives stop and resume, expires after 14 idle days', 'no', 'a long task that pauses and continues'],
          ['S3 files', 'shared across sessions, synced both ways on close and open', 'yes', 'reports, screenshots, datasets several runs use'],
          ['Amazon EFS', 'a shared ordinary disk, many readers and writers at once', 'yes', 'agents working on the same files at the same time']
        ]
      }],
      points: [
        'You are billed for <b>memory for the whole life of the session</b>, but <b>CPU only while the agent is working</b>: not while it waits on the model.',
        'Session timers: an <b>idle timeout</b> (900 seconds by default) clears a quiet session; a <b>maximum lifetime</b> of up to 28,800 seconds (8 hours) caps any session.',
        'A run that needs GPUs or many hours uses <b>runtime instances</b>: managed EC2 for up to 14 days.',
        'A fresh session pays a <b>cold start</b> while its microVM starts.'
      ],
      numbers: [
        ['8 h', 'maximum serverless session'],
        ['900 s', 'default idle timeout'],
        ['14 days', 'managed session storage after idling; also runtime instances'],
        ['8080 · 8000 · 9000', 'HTTP and AG-UI · MCP · A2A ports']
      ],
      traps: [
        ['Public ingress means the agent cannot reach private data.', 'Ingress and egress are separate; VPC-connected egress reaches the database while staying public.'],
        ['Idle sessions cost nothing.', 'Memory is billed for the whole life of the session.']
      ],
      terms: [
        ['microVM', 'a tiny separate virtual machine, one per session'],
        ['VPC', 'your own private network in the cloud'],
        ['ENI', 'a network card connecting the runtime into your VPC'],
        ['idle timeout', 'how long it sits doing nothing before being cleared up'],
        ['session id', 'the handle identifying one conversation'],
        ['cold start', 'the extra wait while a fresh sealed machine starts'],
        ['endpoint', 'the address where a service listens for requests']
      ],
      remember: 'Pick protocol, posture, persistence and timers; the box is sized for you.'
    },
    {
      title: 'Identity: two doors, two locks',
      idea: 'Inbound asks whether this user may call this agent. Outbound asks whether this agent may touch this resource on that user’s behalf. Different questions, different answers.',
      picture: 'A building pass that names both the contractor and the client they are working for today, and a key cabinet that hands out a key for one room, for one hour, without the contractor ever seeing the master key.',
      steps: {
        title: 'One request, five steps',
        items: [
          ['Inbound', 'the caller presents a JWT from your identity provider (Cognito, Entra, Okta) or a SigV4-signed request. No authoriser configured means IAM. 401: no or invalid token; 403: valid token without the scope.'],
          ['Identity capture', 'a Workload Access Token names the agent (calendar-agent) and the user it acts for (alice@corp.com).'],
          ['The agent runs', 'holding that badge; the identity travels with the session, so the audit trail says who authorised it, not only which service.'],
          ['Outbound', 'the agent asks the token vault (Secrets Manager plus KMS); a server-side broker does the OAuth exchange and returns a ready token. The client secret never reaches agent code or the model.'],
          ['The tool call', 'made with a borrowed, scoped, short-lived key; the trail shows agent and user.']
        ]
      },
      tables: [{
        title: 'Inside a JWT',
        head: ['Claim', 'Means'],
        rows: [
          ['sub', 'who the token is about'],
          ['iss', 'who issued it'],
          ['aud', 'who it is for'],
          ['exp', 'when it expires'],
          ['scope', 'what it permits'],
          ['client_id', 'which app asked'],
          ['signature', 'header and payload signed with a private key; anyone with the public key can verify it']
        ]
      }, {
        title: 'Three shapes of outbound auth',
        head: ['Shape', 'Means', 'Example'],
        rows: [
          ['2LO (machine to machine)', 'the agent acts as itself with its own credentials', 'an internal knowledge base, a weather API'],
          ['3LO', 'the agent acts for a user, who consented', 'reading that user’s calendar or chat'],
          ['SigV4', 'a signed AWS request, no token exchange', 'reading an S3 bucket, invoking a runtime']
        ]
      }],
      points: [
        'Identity replaces what you would otherwise hand-build: a secret store kept out of the model, the OAuth exchange and refresh per provider, a callback endpoint, per-user token caching, and session binding for browser consent.',
        'A password opens a door for whoever holds it. A token names the holder, who they act for, and when it expires.'
      ],
      traps: [
        ['One question covers both doors.', 'Conflating inbound and outbound is how agents hold more access than any of their users.'],
        ['Store a key in an environment variable.', 'Use OIDC into a role and the token vault for outbound: nothing long-lived to steal.']
      ],
      terms: [
        ['JWT', 'a signed token carrying who you are, which the receiver can verify'],
        ['identity provider', 'the sign-in service that issues tokens'],
        ['SigV4', 'a request signed with AWS credentials'],
        ['workload token', 'the short-lived pass naming the agent and the user it is acting for'],
        ['token vault', 'where credentials live, so the agent never holds them'],
        ['OAuth', 'the standard sign-in handshake between services'],
        ['IAM', 'AWS’s own permission system']
      ],
      remember: 'Inbound checks the caller; outbound borrows a key; the secret never leaves the vault.'
    },
    {
      title: 'Gateway, tools and the other building blocks',
      idea: 'Without a gateway every agent is wired to every tool by hand. Gateway is one door: agents speak MCP to it, and it converts, authorises per tool and records what happened, holding every downstream credential.',
      picture: 'Ten offices buying from thirty suppliers. If each office keeps its own account with every supplier, that is three hundred accounts. One purchasing desk holding each supplier account once means forty.',
      points: [
        'Ten agents and thirty tools wired directly is <b>300 integrations</b>, each with its own auth; through a gateway it is <b>40</b>.',
        'Targets behind the gateway: Lambda functions, OpenAPI or Smithy APIs, existing MCP servers, knowledge bases.',
        '<b>Tool search:</b> three targets with 250, 100 and 10 tools would hand the model 360 descriptions on every request; search sends the top handful (search tool x-amz-bedrock-agentcore-search). Better accuracy, less context, lower cost.',
        '<b>Runtime or Gateway?</b> You wrote the MCP server: Runtime. The APIs already exist: Gateway, with no server. Both together is normal, so your server also gets search, policy and guardrails.'
      ],
      steps: {
        title: 'The four authorisation steps',
        items: [
          ['Get the workload identity', 'the calling agent’s registered identity'],
          ['Authorise inbound', 'the caller’s OAuth token'],
          ['Exchange', 'workload identity plus inbound JWT for a workload access token'],
          ['Exchange again', 'for the outbound token the target accepts']
        ]
      },
      tables: [{
        title: 'Interceptors: where awkward requirements go',
        head: ['Use it for', 'Why here'],
        rows: [
          ['Fine-grained access', 'external customers and internal admins get different tools from one target'],
          ['Schema translation', 'show the model a different shape from the API'],
          ['Header propagation', 'trace and tenant headers survive the hop'],
          ['Per-tool authorisation', 'read allowed, write not, decided centrally'],
          ['Tenant isolation', 'enforced outside the model’s reach'],
          ['Data sanitisation', 'strip what should never reach a prompt']
        ]
      }, {
        title: 'The other building blocks',
        head: ['Block', 'In plain words', 'What matters'],
        rows: [
          ['Policy', 'a rulebook checked before a tool runs', 'natural language or Cedar; milliseconds; allow or deny; every decision observable'],
          ['Agent Registry', 'a catalogue of your agents and tools', 'answers how many agents you have and who owns them'],
          ['Browser', 'a real cloud browser the agent drives', 'managed headless Chromium returning screenshots'],
          ['Code Interpreter', 'a sandbox with code, shell and files', 'generated code runs where it cannot hurt you'],
          ['Web search', 'grounding in current information', 'queries stay inside AWS'],
          ['Knowledge Base', 'your documents, made answerable', 'six permission-aware connectors, a vector store, keyword plus meaning search'],
          ['Payments', 'letting an agent pay', 'explicit user authorisation and spending limits enforced in code'],
          ['Runtime instances', 'managed EC2 for agents, GPUs included, up to 14 days', 'hibernate and resume, shared disks, your own account']
        ]
      }],
      traps: [
        ['List every tool to the model so it has options.', 'Hundreds of descriptions cost accuracy as well as tokens. Use tool search.'],
        ['Browser and Code Interpreter overlap with Gateway.', 'Browser drives web pages, Code Interpreter runs generated code, Gateway fronts existing APIs. The wrong one works once, badly.'],
        ['A prompt rule stops forbidden actions.', 'A prompt is advice. Policy is enforced before the tool call.']
      ],
      terms: [
        ['gateway', 'the one door every tool call passes through, where it is checked, allowed or stopped'],
        ['integration', 'one wired-up connection between an agent and a tool'],
        ['credential', 'the secret needed to use a tool'],
        ['MCP', 'Model Context Protocol: a standard way for an agent to reach tools'],
        ['Lambda', 'Amazon’s service that runs a small piece of code each time it is called'],
        ['primitive', 'one of the managed building blocks the platform gives you'],
        ['Cedar', 'a small language for writing permission rules']
      ],
      remember: 'One door, one protocol, credentials behind it, and search instead of a wall of tools.'
    },
    {
      title: 'Memory: what it keeps and where',
      idea: 'Short-term memory is the raw conversation, stored as events and listed straight back. Long-term memory is insights extracted in the background by a strategy and searched by meaning. Asking for one when you meant the other is the usual mistake.',
      picture: 'Four people taking notes in the same meeting: one writes the facts, one what each person likes, one a three-line summary, one how the problem got solved and what to try first next time.',
      tables: [{
        title: 'Four built-in long-term strategies (the headphone conversation)',
        head: ['Strategy', 'Stores', 'Example', 'Reach for it when'],
        rows: [
          ['Semantic', 'facts', 'bought QuietComfort Ultra on 15 January for $349.99; returnable until 15 February', 'you need what is true, by similarity'],
          ['User preferences', 'likes and settings', 'likes Bose, white, open-ear; 25% corporate discount', 'personalising across sessions'],
          ['Summary', 'a condensed session', 'replacing headphones, comfort is the problem', 'cutting tokens but keeping the thread'],
          ['Episodic', 'whole experiences plus a lesson', 'name a specific complaint, lead with two or three options', 'the agent learning how it solved something']
        ]
      }, {
        title: 'What an event carries',
        head: ['Field', 'For'],
        rows: [
          ['memoryId', 'which memory resource'],
          ['actorId', 'the user, agent or both: decides isolation'],
          ['sessionId', 'groups events into one conversation'],
          ['payload', 'turns or any JSON'],
          ['timestamp', 'order'],
          ['branch', 'edits, what-if forks, parallel streams'],
          ['metadata', 'key-value context for filtering']
        ]
      }, {
        title: 'Namespaces, narrowest first',
        head: ['Namespace', 'Path', 'Typical use'],
        rows: [
          ['Strategy + actor + session', '/strategy/{strategyId}/actor/{actorId}/session/{sessionId}', 'one support ticket; fastest, nothing bleeds'],
          ['Strategy + actor', '/strategy/{strategyId}/actor/{actorId}', 'a tutor tracking one student'],
          ['Strategy only', '/strategy/{strategyId}', 'the agent’s shared domain knowledge; dangerous for personal data'],
          ['Global', '/', 'rules for everyone; almost never for user data']
        ]
      }],
      points: [
        'The debugging session shows why episodic exists: facts alone do not stop the agent walking the same dead end; the ordered method does (“always check connection pools first; profile before guessing”).',
        'Beyond the built-ins: <b>override</b> keeps the managed pipeline with your own extraction prompt and model; <b>self-managed</b> fires triggers to SNS with the payload in S3 and you run extraction, deduplication and conflicts yourself.',
        '<b>Three security layers:</b> event scoping (memoryId, actorId, sessionId, branch); namespaces (what a query can search); IAM policies with condition keys on actorId, sessionId, namespace and strategyId. The exam likes the third.'
      ],
      traps: [
        ['Use short-term memory for personalisation.', 'It dies with the session. Use long-term memory with the user-preferences strategy.'],
        ['Isolation is the application’s job.', 'Enforce it in IAM with condition keys, not by trusting code.']
      ],
      terms: [
        ['short-term memory', 'the raw conversation, stored as events'],
        ['long-term memory', 'what the agent should remember about a person across conversations'],
        ['strategy', 'the rule that extracts long-term insights from events'],
        ['namespace', 'a hierarchical path controlling what a memory query may search'],
        ['extraction', 'pulling out particular facts and keeping only those'],
        ['connection pool', 'a fixed set of open database connections a program reuses'],
        ['heap', 'the part of a program’s memory that fills up as it creates things']
      ],
      remember: 'Short-term lists, long-term searches; semantic is what is true, episodic is how it got done.'
    },
    {
      title: 'Observe and prove',
      idea: 'Observability answers what it actually did; evaluation answers whether that was any good and getting better. A non-deterministic system without both is one you can only apologise for.',
      picture: 'A courier marks a parcel “delivered, 200 OK” and the tracking page turns green. It never mentions the parcel was left at the wrong door. Fast and delivered is not the same as right.',
      tables: [{
        title: 'The words of tracing',
        head: ['Concept', 'Means'],
        rows: [
          ['Session', 'the whole conversation'],
          ['Trace', 'one request end to end'],
          ['Span', 'one step: a model call, a tool call, a retrieval'],
          ['How it flows', 'the framework emits OpenTelemetry spans; ADOT collects; CloudWatch stores; Evaluations scores']
        ]
      }, {
        title: 'Evaluators by what they can see',
        head: ['Level', 'Evaluators', 'Type', 'Needs'],
        rows: [
          ['Session', 'goal success rate', 'model judge', 'assertions'],
          ['Trace', 'correctness', 'model judge', 'expected_response'],
          ['Trace', 'helpfulness, faithfulness, relevance, instruction following, harmfulness and more', 'model judge', 'nothing'],
          ['Tool', 'tool and parameter selection accuracy', 'model judge', 'nothing'],
          ['Tool', 'trajectory match: exact, in order, any order', 'programmatic', 'expected_trajectory'],
          ['Any', 'your own code in a Lambda', 'code', 'n/a']
        ]
      }, {
        title: 'Online or on-demand: you want both',
        head: ['', 'Online', 'On-demand'],
        rows: [
          ['Where', 'production, sampling live traffic', 'development and CI/CD, on a dataset'],
          ['Catches', 'silent failures, drift after a deploy', 'regressions before they ship'],
          ['Acts as', 'a chart you alert on', 'a gate that fails the build']
        ]
      }],
      steps: {
        title: 'Ground truth gets stronger at each stage',
        items: [
          ['Prototype', 'inspect a handful of sessions by hand'],
          ['Test suite', '20 to 100 scenarios with assertions and trajectories'],
          ['CI/CD gate', 'batch evaluation; fail the build below threshold'],
          ['Pre-production', 'a shadow run beside real traffic'],
          ['Production', 'continuous sampling, alert on drift, feed new cases back']
        ]
      },
      points: [
        'Three ways to say what right means: <b>assertions</b> (facts the answer must satisfy: tone, compliance), <b>expected_response</b> (the answer itself: FAQs, maths, regressions), <b>expected_trajectory</b> (the ordered tools: proving warranty was checked before the return was created).',
        'Traces need <b>context propagation</b>: the traceparent header carried through every service. Without it you get orphan fragments; with the collector down nothing is stored; head sampling at 1% may drop the trace you need.',
        'A metric is cheap and always on but blind to a single wrong answer; an evaluator span scores quality inside the trace.',
        'Leaderboards are static, single-shot question answering with no actions or recovery. Only your own dataset, built from your traffic, measures your agent.'
      ],
      traps: [
        ['Green dashboards mean the agent is fine.', 'A 1.12-second 200 OK can still be a stale document answered wrong.'],
        ['Online evaluation replaces the build gate.', 'It is the production counterpart, not a substitute.']
      ],
      terms: [
        ['trace', 'the recorded chain of every step the agent took in one request'],
        ['span', 'one step inside it, with its own start and end time'],
        ['OpenTelemetry', 'a vendor-neutral standard for emitting traces'],
        ['traceparent', 'the header that carries the trace id downstream'],
        ['orphan fragment', 'a span with no parent trace to attach to'],
        ['sampling', 'keeping a fraction of traces; head decides before the request ends, tail after'],
        ['ground truth', 'the known-correct answer you score against'],
        ['faithfulness', 'sticking to the facts the agent was given'],
        ['regression', 'something that used to work and now works less well'],
        ['gate', 'the rule that decides whether a change may ship']
      ],
      remember: 'See it with traces, prove it with evaluations, and never trust a 200 on its own.'
    },
    {
      title: 'Multi-agent: four patterns and six anti-patterns',
      idea: 'Splitting a monolithic agent fixes wrong tools and inconsistent answers, but every hop is a cost. Split only when the work genuinely divides, and pick the pattern by what you care about most.',
      picture: 'Organising a team. A manager hands each job to the right specialist; a group passes work around one group chat; a company has directors, managers and staff; or one job goes to four people and their answers are merged.',
      tables: [{
        title: 'Four patterns',
        head: ['Pattern', 'Shape', 'Fits when', 'Watch out'],
        rows: [
          ['Orchestrator / router', 'a hub dispatches to specialists', 'intent is classifiable, specialists independent: support desks, HR, intake', 'a single point of failure; cross-domain tasks need several dispatches'],
          ['Swarm', 'peers hand off, no hub', 'exploratory or creative work: research, red team, critique loops', 'hard to debug and cost-control; loops and duplication'],
          ['Hierarchical', 'executive, managers, workers', 'many nested sub-domains: code migration, deep research', 'every level is another call; usually over-engineered'],
          ['Supervisor + parallel merge', 'fan out, then merge', 'queries that split into independent parts: reviews, underwriting', 'costliest; the merge is hard; results can clash']
        ]
      }, {
        title: 'If you care most about',
        head: ['Priority', 'Best fit', 'Avoid'],
        rows: [
          ['Debuggability and ownership', 'orchestrator', 'swarm'],
          ['Resilience on open-ended tasks', 'swarm', 'orchestrator'],
          ['Many nested sub-domains', 'hierarchical', 'a flat single agent'],
          ['Speed on decomposable queries', 'supervisor + merge', 'a deep hierarchy'],
          ['Lowest cost per request', 'orchestrator', 'supervisor + merge']
        ]
      }],
      steps: {
        title: 'Six anti-patterns and their fixes',
        items: [
          ['Natural language between agents', 'prose loses fields and costs tokens. Prose at the user boundary only; JSON between agents, with status success, error, needs_input or async.'],
          ['Everyone formats', 'specialists format for the router. Specialists return data; the router is the only presenter.'],
          ['Prompt bloat', 'prompts of 3 to 5k tokens full of DO NOT. Steer positively; treat bloat as a sign of a confused prompt or the model’s ceiling.'],
          ['The router knows too much', 'every domain leaks into it. Thin router (small, fast model), smart specialists (capable model).'],
          ['The overloaded specialist', '30+ tools loaded every call. Split, load tools by intent, or use gateway search; 5 to 8 tools is manageable.'],
          ['The double model tax', 'a UI button with a known order ID still goes through classification: 5 to 10 seconds wasted. Send known intents straight to the specialist.']
        ]
      },
      numbers: [
        ['5 to 8', 'tools per agent that stay manageable'],
        ['30+', 'tools where every request pays real cost'],
        ['5 to 10 s', 'wasted classifying an already-known intent']
      ],
      traps: [
        ['More agents means better answers.', 'It buys precision only where there was precision to gain; otherwise it is cost per hop.'],
        ['Fix each bug with a new NEVER line.', 'Negative rules can prime the behaviour they forbid.']
      ],
      terms: [
        ['multi-agent', 'several agents working on one job between them'],
        ['router', 'the agent that reads a request, classifies it and hands it to the right specialist'],
        ['specialist', 'an agent that handles one kind of request'],
        ['supervisor', 'one agent handing work to others and collecting the results'],
        ['hand-off', 'passing work to another agent with what it needs'],
        ['intent', 'what the user is trying to do'],
        ['decomposable', 'a question that splits into parts answered separately'],
        ['frontier model', 'the largest, most capable and most expensive kind of model'],
        ['anti-pattern', 'a common way of building something that quietly costs you']
      ],
      remember: 'JSON between agents, one presenter, a thin router, and no router at all for a known intent.'
    },
    {
      title: 'A worked case: UI testing as a closed loop',
      idea: 'One agent clicks through the web app and reports what looks wrong; a second reads the findings and pushes a patch to the pull request, which re-runs the loop, capped at three rounds before a human is asked.',
      picture: 'A dishwasher that reloads itself: fine until it decides the plates are not clean and starts again, and nothing tells it to stop. So you fit a counter and a person who checks.',
      tables: [{
        title: 'The design decisions',
        head: ['Decision', 'Reason'],
        rows: [
          ['Two agents, not one', 'a tester that also patches quietly fixes what it should report'],
          ['Credentials from Secrets Manager at run time', 'never in code, logs or the prompt; read-only role'],
          ['Exploratory, not scripted', 'finds real data problems instead of replaying brittle scripts'],
          ['Evidence to S3', 'screenshots and a JSON report linked from the PR comment'],
          ['A bounded loop', 'a round counter caps retries at three, then escalates'],
          ['OIDC, no long-lived keys', 'the workflow borrows an AWS role for the run'],
          ['A human gate', 'bot commits pause CI until a person approves']
        ]
      }],
      points: [
        'What it found is the point: a view dropping an untagged bucket holding about 95% of the spend; a governance page showing zero while the cost page showed hundreds; a million tokens at zero cost from a missing price; duplicate rows inflating a count. Data-integrity and cross-page bugs a checklist misses.',
        'Two configuration facts: the allowed-tools list takes <b>no wildcards</b> (name each tool), and memory needs a <b>third IAM grant</b> for the data itself, or every session fails with an error that does not mention IAM.'
      ],
      numbers: [
        ['3', 'rounds before a human is asked'],
        ['~95%', 'of spend hidden in a dropped untagged bucket']
      ],
      terms: [
        ['pull request', 'a proposed code change somebody reviews before it lands'],
        ['pipeline', 'the automation that runs when code changes'],
        ['round', 'one full pass of test, report, fix, re-test'],
        ['root cause', 'the underlying reason a fault happens'],
        ['OIDC', 'a standard sign-in handshake that lets a workflow borrow a role']
      ],
      remember: 'A tester that only finds, a fixer that only patches, a counter, and a human at the gate.'
    },
    {
      title: 'The judgement the exam is testing',
      idea: 'Questions rarely ask what a feature is called. They put you in a situation and test whether you reach for the managed control or hand-build it.',
      tables: [{
        title: 'Principles to answer with',
        head: ['Principle', 'In an answer'],
        rows: [
          ['Use plain code where you can', 'deterministic, cheaper, cannot hallucinate: passing today’s date as an attribute took three model calls and nine seconds instead of four and twelve'],
          ['Enforce sequences, do not request them', 'an orchestrator guarantees the check runs before the action'],
          ['Do not aim for full autonomy by default', 'higher on the gradient is dearer and harder to trust'],
          ['Context is a budget', 'attention is U-shaped, quality drops before the limit, irrelevant context hurts'],
          ['Keep a human on anything irreversible', 'review plans, approve tool execution, be the fallback'],
          ['Instrument from day one', 'retrofitting observability onto a live non-deterministic system is far harder']
        ]
      }],
      remember: 'Reach for the managed control, enforce in code, and keep a human on the irreversible.'
    }
  ],
  check: [
    ['Agent sessions must not read each other’s files.', 'Runtime session isolation: each session gets its own microVM.'],
    ['The agent must reach a private database.', 'VPC-connected egress: public ingress is fine; egress needs the ENI into your VPC.'],
    ['Nothing may cross the internet, regulated industry.', 'Fully private: VPC endpoint ingress, VPC-only egress.'],
    ['No long-lived credentials anywhere.', 'OIDC federation into a role, and Identity’s token vault for outbound. A stored key in an environment variable is the distractor.'],
    ['The agent must act for a user against a third party.', 'Three-legged OAuth via Identity: the user consents, the agent never holds the secret, tokens are cached per user.'],
    ['Dozens of existing APIs, no time to write servers.', 'Gateway with OpenAPI or Lambda targets.'],
    ['Hundreds of tools and the model picks badly.', 'Gateway tool search.'],
    ['Personalisation across sessions.', 'Long-term memory with the user-preferences strategy; short-term dies with the session.'],
    ['Strict per-user memory isolation.', 'Namespaces plus IAM condition keys on actorId: event scoping, namespace, then policy.'],
    ['Prove the agent called checks in the right order.', 'Trajectory evaluators with expected_trajectory: programmatic, not a judge.'],
    ['Catch regressions before deploying.', 'On-demand evaluation as a CI/CD gate.'],
    ['The agent must never take a forbidden action.', 'Policy, evaluated before the tool call; a prompt instruction is advisory.'],
    ['Cost is unpredictable when idle.', 'Scale to zero; CPU is billed only while working, memory for the session’s life.'],
    ['A run needs GPUs or many hours.', 'Runtime instances (managed EC2, up to 14 days); serverless caps at 8 hours.'],
    ['What is the difference between semantic and episodic memory?', 'Semantic stores what is true, fetched by similarity; episodic stores how the job got done plus a lesson, fetched per task.'],
    ['Why pass JSON between agents rather than prose?', 'Prose is vague, drops fields and costs more tokens; prose belongs only at the user boundary.'],
    ['Inbound versus outbound identity?', 'Inbound: may this user call this agent. Outbound: may this agent touch this resource for that user.']
  ]
};
