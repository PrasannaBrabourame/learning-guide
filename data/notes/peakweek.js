/* Revision notes for the Peak Week lab: the printable PDF is built from this
   file (print.html?lab=peakweek). Everything the lab teaches, written to be
   learned and revised: one idea per chapter, then points, steps, numbers,
   traps, words. */
(window.NOTES = window.NOTES || {}).peakweek = {
  lab: 'Peak Week',
  title: 'One agent, all the way through: the handoffs nobody shows you',
  why: 'A sorter has failed at the Coventry hub on the busiest night of the year and several hundred thousand parcels are on the wrong side of it. A chatbot cannot answer “is my parcel still going to arrive?” because it has no way to find out what is happening. This lab follows one agent from an empty console to something a colleague with no technical background can chat with, in six stages, S0 to S5. The interesting part is what one stage quietly sets up for a later one.',
  picture: 'Opening a cafe. Stock the shelves and write the plan. Cook one good dish in your own kitchen. Move into the real premises with a fridge that keeps things overnight. Change the locks and check who holds keys. Get a hygiene inspection with a score on the door. Then get on the map so people walk in. You can open without the locks or the inspection, and nothing looks wrong until a bad day.',
  onepage: [
    '<b>An agent is a language model with deterministic tools.</b> The model decides which to call and when; the functions supply facts. Without tools it answers warmly from memory, and wrongly.',
    '<b>S0 Groundwork:</b> a coding agent that reads current docs, a shared plan.md, tools checked, data downloaded. Twelve minutes that decide whether the next ninety work.',
    '<b>S1 Make it work:</b> scaffold, three tools, a five-rule instruction, the local playground. Rule three: never invent a detail a tool did not return.',
    '<b>S2 Make it survive:</b> every change first, test locally, deploy once. Deploying also quietly registers the agent and gives it an identity; the pasted wrapper is what makes S5 work.',
    '<b>S3 Make it safe:</b> mostly checking. Registration and identity are free; least privilege is not: the deploy granted six roles and the agent needs two.',
    '<b>S4 Make it good:</b> measure instead of reading. A reference-free grounding judge caught an invented loading bay.',
    '<b>S5 Make it theirs:</b> publishing registers the existing deployment in Gemini Enterprise. No second deploy.',
    '<b>S1 and S2 are load-bearing; S3 and S4 are not,</b> which is why they get skipped, and why a bad night needs them.'
  ],
  chapters: [
    {
      title: 'The night the sorter fails',
      idea: 'Answering “is my parcel still going to arrive?” needs four things a model does not have: what should be moving, what is moving, where they disagree, and another way through. Tools supply the facts; the model decides which to use.',
      picture: 'A very well-read friend who has read every routing plan ever printed and has not looked out of the window. They will still answer, warmly and in detail.',
      points: [
        'At 22:20 the main outbound sorter at Coventry fails; runs to Bristol, Rotterdam, Hamburg and Milan are cancelled or late; the contact centre hears one question a thousand ways.',
        'A model alone has a confident memory of how parcel networks generally work, which is how it promises next-day delivery on a run cancelled an hour ago.',
        'The stages are not about making the agent clever. They make it safe to hand to people who did not build it.'
      ],
      tables: [{
        title: 'The six stages and what each silently sets up',
        head: ['Stage', 'What you do', 'Sets up for later'],
        rows: [
          ['S0 Groundwork', 'current docs for the coding agent, a checklist, tools checked, data', 'nothing hidden'],
          ['S1 Make it work', 'scaffold with ADK: three tools, a system instruction, run locally', 'the project shape S2 deploys unchanged'],
          ['S2 Make it survive', 'deploy to Agent Runtime; Sessions, Memory Bank, a code sandbox', 'a catalogue entry and identity (checked at S3) and session id handling (needed at S5)'],
          ['S3 Make it safe', 'verify entry and identity, audit permissions, add Model Armor', 'nothing, which is why it gets skipped'],
          ['S4 Make it good', 'simulate the crisis, grade with a model judge', 'a reusable regression suite; nothing later needs it'],
          ['S5 Make it theirs', 'publish the S2 deployment to Gemini Enterprise', 'the finish line; no second deploy']
        ]
      }],
      numbers: [
        ['6', 'stages, S0 to S5'],
        ['~2 h', 'for the whole journey (12 + 25 + 30 + 15 + 18 + 10 minutes)'],
        ['~1 h 15', 'for the core path S0 → S1 → S2 → S5'],
        ['22:20', 'when the Coventry sorter fails']
      ],
      traps: [
        ['A clever enough chatbot can answer it.', 'Cleverness is not the gap; it has no way to find out what is happening.'],
        ['The core path is enough.', 'It publishes a working agent while skipping the checks for safety and quality: how demos become incidents.']
      ],
      terms: [
        ['tool', 'an ordinary function the model can choose to call'],
        ['deterministic', 'the same input always gives the same output'],
        ['hallucination', 'a fluent answer with nothing behind it'],
        ['grounded', 'every claim traceable to something a tool actually returned'],
        ['core path', 'the minimum sequence that still produces a published agent'],
        ['load-bearing', 'a step something later actually depends on']
      ],
      remember: 'Tools supply the facts, the model chooses the tools, and two of the six stages hold the rest up.'
    },
    {
      title: 'S0 · Groundwork',
      idea: 'S0 builds nothing. It puts five things in place, each stopping a specific failure later, and skipping any costs more than the twelve minutes it saves.',
      picture: 'The ten minutes before cooking for eight: reading the recipe, finding the oven dish, getting things out of the fridge. Skip it and at half past seven you discover something needed two hours.',
      tables: [{
        title: 'The five steps',
        head: ['Step', 'What it is', 'Prevents'],
        rows: [
          ['Developer Knowledge MCP', 'lets the coding agent read the cloud’s actual documentation', 'guessed commands and trial-and-error spirals'],
          ['Brief and plan.md', 'the scenario plus a checklist, each step tagged as the agent’s or yours', 'the agent running ahead to module four'],
          ['Verify the cockpit', 'agents-cli setup installs four skills: scaffold, deploy, eval, publish', 'finding a tool missing halfway through S2'],
          ['Download the data', 'the network plan files and a depot-status feed, with a mirror fallback', 'an agent with tools and nothing to read'],
          ['The before shot', 'two tabs on an empty console', 'nothing technical: so finishing means something']
        ]
      }],
      points: [
        'The documentation MCP looks skippable and is not: without it a coding agent writes plausible commands from training data, and on a new surface plausible and correct have drifted apart.',
        'The agent is an agent because of a <b>join</b>: the routing plan (what should happen) matched to the depot-status feed (what is happening), run by run on <b>leg_id</b>.',
        'Ownership tags plus “do one step only on an explicit prompt, update the file before replying” stop run-ahead.'
      ],
      traps: [
        ['Skip the data download, write the tools first.', 'You write a tool against a column that does not exist.'],
        ['A capable coding agent needs no checklist.', 'Capability without sequencing gets worse as the agent gets better: it does Thursday’s work on Monday.']
      ],
      terms: [
        ['plan.md', 'a plain-text checklist of the build, each step tagged as the agent’s or yours'],
        ['the network plan', 'the routing plan files: every depot, leg and route that should run tonight'],
        ['leg_id', 'the identifier for one scheduled run'],
        ['join', 'matching rows from two datasets by a shared key'],
        ['reconcile', 'deciding what is true when two sources disagree'],
        ['run-ahead', 'doing later steps before their inputs exist'],
        ['schema', 'the shape of the data: which fields exist, and their types']
      ],
      remember: 'Docs, plan, tools, data, before-shot: twelve minutes against a wasted afternoon.'
    },
    {
      title: 'S1 · Make it work',
      idea: 'Four prompts in plain English build the agent. Only one is a build step; the other three are decisions that get harder to reverse the longer you leave them.',
      picture: 'Watching someone at an information desk: which drawer they open, in what order, and whether they check the second thing before speaking.',
      tables: [{
        title: 'Four prompts',
        head: ['Prompt', 'What runs', 'What you are really deciding'],
        rows: [
          ['Scaffold', 'agents-cli scaffold: layout, agent, tools module, settings', 'a standard shape, so S2 deploys it unmodified'],
          ['Three tools', 'Python functions registered with ADK; docstrings become the descriptions', 'what the agent can find out, and so all it can honestly say'],
          ['System instruction', 'five rules in the instruction field', 'behaviour as a reviewable text S3 enforces and S4 measures'],
          ['Playground', 'adk web: a reasoning trace of each tool call and result', 'whether you can ever answer “why did it say that”']
        ]
      }],
      steps: {
        title: 'The five rules',
        items: [
          ['Stay calm and factual', ''],
          ['Check the routing plan against the depot-status feed before answering', ''],
          ['Never invent a run, a loading bay, a time or any detail a tool did not return', 'if you do not have it, say so. S4 catches this rule breaking.'],
          ['Work out a way round without being asked', 'whenever something is disrupted'],
          ['End every answer with one clear recommended action', '']
        ]
      },
      points: [
        'Three tools: one reads the routing plan, one reads the depot-status feed, one finds a way round.',
        'The way round is a <b>shortest path</b> through a graph of depots and services, with a <b>transfer buffer</b> so one late arrival does not break the change.',
        'The docstring is the interface: the model reads the label, not the code. A tool labelled “misc” is never reached for.',
        'Asked about the 23:05 to Bristol, it checks the plan, finds the run cancelled in the feed and works out another way through, on your laptop only.'
      ],
      traps: [
        ['“Do not invent” is a strong enough rule.', '“If you do not have it, say you do not have it” is stronger: it gives the model something to do instead.'],
        ['Tools without docstrings still get called.', 'Missing or vague docstrings and no type hints mean the tool effectively does not exist.']
      ],
      terms: [
        ['trace', 'the recorded list of what the agent called and got back'],
        ['reasoning trace', 'the playground’s step-by-step record of tool calls, inputs and results'],
        ['docstring', 'the description under a function, read by the model as the tool’s manual'],
        ['type hint', 'declaring what kind of value each argument takes'],
        ['signature', 'the function’s name and its arguments'],
        ['proactive', 'doing the next useful thing without being asked'],
        ['graph', 'depots as points, services as the links between them'],
        ['shortest path', 'the cheapest route through a graph, here the fastest'],
        ['transfer buffer', 'spare minutes so one late arrival does not break the change']
      ],
      remember: 'Three tools bound what it can know; five rules bound what it may say.'
    },
    {
      title: 'S2 · Make it survive',
      idea: 'Move the agent to a managed service and add memory within a chat, memory across chats, and a sandbox. Make every change first, prove it locally, then deploy once.',
      picture: 'A shop assistant who remembers what you said two minutes ago, versus one who remembers you from last month. The first needs no filing system; the second is the whole filing system.',
      tables: [{
        title: 'What S2 adds',
        head: ['Piece', 'What it is', 'Replaces'],
        rows: [
          ['Agent Runtime', 'runs the agent at a web address, scaling to none when idle', 'servers, load balancing, health checks, versioning'],
          ['Sessions', 'short-term state across turns in one conversation', 'passing the whole history back yourself'],
          ['Memory Bank', 'long-term recall keyed to a user, across sessions', 'a database plus retrieval logic'],
          ['Code execution', 'an isolated sandbox for model-written Python', 'running generated code on your host']
        ]
      }],
      points: [
        'The ordering is arithmetic: a deploy takes <b>5 to 10 minutes</b> and reports runtime bugs only afterwards; a local smoke test takes <b>10 seconds</b>. One deploy, not four.',
        'Replace the generated entry point with the <b>tested wrapper</b>, because the stub crashes on the deployed runtime. It pins session and memory services to a real region, copes when memory is unavailable, builds a fresh client per request, and normalises the session id Gemini Enterprise will send at S5.',
        'Deploying also, unasked, lists the agent in the company catalogue and gives it an identity. Nothing on screen says so.',
        'Cross-session memory needs a write side: an after_agent_callback that adds the session to Memory Bank.',
        'The sandbox handles arithmetic no tool was written for; it is ephemeral and keeps nothing.'
      ],
      numbers: [
        ['5 to 10 min', 'per deploy'],
        ['10 s', 'per local smoke test'],
        ['1', 'deploy for the whole stage'],
        ['3', 'handoffs start here: catalogue entry, identity, wrapper']
      ],
      traps: [
        ['Deploy after each change to see it work.', 'Each deploy costs minutes and hides bugs until afterwards. Smoke-test locally, deploy once.'],
        ['The generated entry point is fine.', 'It crashes on the deployed runtime, and skipping the wrapper makes S5 fail three modules later under another name.']
      ],
      terms: [
        ['session', 'one continuous conversation, with its own id'],
        ['session state', 'values kept for the length of one conversation'],
        ['Memory Bank', 'cloud memory that keeps facts about a user from one chat to the next'],
        ['callback', 'code the framework runs at a fixed moment, here after the agent replies'],
        ['entry point', 'the file the deployed container loads and calls'],
        ['wrapper', 'a small file of tested code around the agent that fixes what the generated version gets wrong'],
        ['smoke test', 'a quick run proving it starts and answers once'],
        ['region-pinned', 'tied to a real region rather than a global default'],
        ['event loop', 'the thing that runs asynchronous work; a closed one accepts nothing'],
        ['async', 'code that starts a task and carries on without waiting'],
        ['ephemeral', 'thrown away after the run, keeping nothing']
      ],
      remember: 'Every change first, a ten-second test, then one deploy, with the wrapper in place.'
    },
    {
      title: 'S3 · Make it safe',
      idea: 'Deploying gave you a catalogue entry and an identity for free. It did not give you least privilege: project templates grant wide defaults so first deploys work, and checking them is your job.',
      picture: 'A contractor handed the master key for the whole building because that is the key kept by the door. They only ever needed one room.',
      tables: [{
        title: 'Four layers',
        head: ['Layer', 'Mechanism', 'Answers'],
        rows: [
          ['Agent Registry', 'automatic catalogue of every deployed agent, its tools and identity', 'sprawl: nobody knows which agents exist'],
          ['Agent Identity', 'a machine identity proved by an auto-renewing certificate', 'token theft and impersonation'],
          ['Gateway + Model Armor', 'one policy on all agent traffic at the front door', 'prompt injection, jailbreaks, data leakage'],
          ['Semantic governance', 'a plain-English rule checked before each tool call', 'out-of-scope actions: may recommend routes, must never book, purchase or cancel']
        ]
      }],
      points: [
        'The audit: the deploy granted <b>six roles</b>; the agent needs <b>two</b>. Storage, BigQuery and Secret Manager admin go, and so does a publishing role only you need.',
        'Bundling the data inside the deployment removes a storage permission and a failure mode at once, so the identity ends with almost nothing bound to it.',
        'Model Armor asks <b>is this content dangerous?</b> Semantic governance asks <b>is this action within what the agent is for?</b> A polite request to cancel a collection passes the first and should fail the second.',
        'In the lab the shield blocks the “maintenance mode” jailbreak and a card number, and lets the polite cancellation through.'
      ],
      numbers: [
        ['6 → 2', 'roles granted versus needed'],
        ['4', 'roles the agent never used, removed']
      ],
      traps: [
        ['It is registered, so it is governed.', 'Registration and identity give discoverability and attribution; neither narrows what it may do.'],
        ['Model Armor is on, so we are filtered.', 'A template plus the sanitize API proves detection. Nothing is blocked on live traffic until it is attached to a gateway or enabled on the app.'],
        ['The filter missed a cancellation, so it is broken.', 'That is not an attack; it is a scope question for semantic governance.']
      ],
      terms: [
        ['least privilege', 'giving something only the access its job needs'],
        ['service account', 'a login used by a program rather than a person'],
        ['IAM role', 'a named bundle of permissions you grant'],
        ['blast radius', 'how much damage this identity could do if taken over'],
        ['Model Armor', 'the shield that screens prompts and answers for attacks and personal data'],
        ['prompt injection', 'instructions smuggled in as data to override the real ones'],
        ['jailbreak', 'talking a model out of its own rules'],
        ['sanitize', 'screen a prompt and return a verdict without changing anything'],
        ['semantic governance', 'a check on whether an action is within what the agent is for'],
        ['PII', 'personal data: card numbers, names, addresses']
      ],
      remember: 'Free registration is not least privilege, and detection is not enforcement.'
    },
    {
      title: 'S4 · Make it good',
      idea: 'Replace reading answers with measuring them: many scenarios, a score for each, and a look at where the score is low. All of it runs locally, so the loop actually gets run twice.',
      picture: 'Marking four essays against one rule: every claim must be supported. Three are clean. One contains a confident sentence with nothing behind it, and you underline that sentence rather than the essay.',
      steps: {
        title: 'The quality flywheel',
        items: [
          ['Evaluate', 'run many scenarios and score them'],
          ['Analyse', 'find the weakest case and why it failed'],
          ['Optimise', 'change the instruction or the tool'],
          ['Repeat', 'and compare to last time']
        ]
      },
      tables: [{
        title: 'Choosing the gate metric',
        head: ['Metric', 'Measures', 'Gate or not'],
        rows: [
          ['hallucinations_v1 (the gate)', 'share of sentences grounded in tool output, 0 to 1, model-judged', 'reference-free; measures exactly what rule three forbids'],
          ['final_response_match_v2', 'semantic match to a reference answer', 'a yes or no per case: cannot show small gains'],
          ['response_match_score', 'word overlap with a reference (ROUGE)', 'punishes phrasing, not error'],
          ['tool_trajectory_avg_score', 'right tools, right order, exact arguments', 'brittle when arguments legitimately vary']
        ]
      }],
      points: [
        'Ten simulated scenarios, then four graded cases against a pass mark of <b>0.80</b>.',
        'Three pass. The fourth scores <b>0.50</b>: asked about the 01:55 to Bristol, the agent named “loading bay 10”, which exists nowhere in the plan. Tightening rule three takes it to <b>1.00</b>.',
        'Choose a metric by what its failure mode is, not because it is the standard one.'
      ],
      numbers: [
        ['0.80', 'pass mark'],
        ['0.50 → 1.00', 'the loading bay case before and after the fix'],
        ['10', 'simulated scenarios'],
        ['4', 'graded test cases']
      ],
      traps: [
        ['The eval passed, so it does not hallucinate.', 'The delay case scored 0.92 and still held an unsupported sentence. A threshold is triage, not truth.'],
        ['Use the standard metrics.', 'Three of the four are real and wrong for this job.']
      ],
      terms: [
        ['evalset', 'a file of test cases with inputs and expected behaviour'],
        ['LLM-as-judge', 'a model scoring another model’s output against a rule'],
        ['judge', 'a second model marking each sentence as backed by a tool result or not'],
        ['threshold', 'the score below which a case fails'],
        ['reference-free', 'scored without a hand-written model answer'],
        ['grounding score', 'the share of sentences backed by something a tool returned'],
        ['regression suite', 'the permanent test set every found break joins'],
        ['503', 'the error a web service sends when it is down; here the live feed failing']
      ],
      remember: 'Gate on grounding, underline the sentence, and treat the threshold as triage.'
    },
    {
      title: 'S5 · Make it theirs',
      idea: 'Publishing is not deploying. It registers the deployment that has run since S2 with Gemini Enterprise, under a display name, so a colleague can find it and chat.',
      picture: 'A door everyone in the building can open, until visitors arrive with a different kind of pass. The door and lock are fine; the pass is the wrong shape.',
      steps: {
        title: 'What publishing is',
        items: [
          ['Create or find the enterprise app', ''],
          ['Register the existing runtime', 'with a display name; the logic and endpoint do not change'],
          ['Confirm from the CLI', 'rather than by looking in a browser']
        ]
      },
      points: [
        'Two things from S2 make it work: the per-user identity (what it remembers about one person stays with them) and the wrapper.',
        'The portal sends the session id as a full resource path (projects/.../sessions/123); the ADK session service rejects an id with a slash. Every other caller sends a bare id, so nothing else showed it.',
        'Without the wrapper the registration succeeds, the agent appears in the list, and every chat fails with REMOTE_AGENT_FAILURE.'
      ],
      traps: [
        ['Publish means deploy again.', 'There is no second deploy; it registers the one you have.'],
        ['It works from the CLI, so it works.', 'The one caller you did not test is the one your users are.']
      ],
      terms: [
        ['publish', 'list the existing deployment in the company chat app; no second copy'],
        ['portal', 'the Gemini Enterprise chat a business user sees'],
        ['resource path', 'a full identifier like projects/…/sessions/123'],
        ['normalise', 'convert an input into the shape the rest of the code expects'],
        ['session id', 'the label telling the agent which conversation a message belongs to']
      ],
      remember: 'Publishing registers; the S2 wrapper is what lets the first chat work.'
    },
    {
      title: 'Where it breaks',
      idea: 'Running the journey again and again teaches where people reliably fall over. Most of it is not specific to this cloud: it is what any system does when feedback arrives late.',
      tables: [{
        title: 'Symptoms, causes and lessons',
        head: ['Symptom', 'Actual cause', 'Lesson'],
        rows: [
          ['The agent never calls your tool', 'missing or vague docstring, no type hints', 'the model reads the label, not the code'],
          ['It invents run times', 'the instruction is not strict enough', '“say you do not have it” beats “do not invent”'],
          ['Tools return nothing', 'local data paths do not resolve in the container', 'resolve paths relative to the file; ship data in the bundle'],
          ['Deployed agent replies empty', 'an exception; the traceback is in Cloud Logging', 'know where the logs are before you need them'],
          ['Invalid Session resource name', 'session services left at the global default', 'defaults fine locally can be invalid remotely'],
          ['Event loop is closed', 'one async client reused; the first query works', 'bugs that spare the first request survive casual tests'],
          ['Memory works but the console is empty', 'recall came from conversation history', 'verify the mechanism, not the outcome'],
          ['REMOTE_AGENT_FAILURE in the portal', 'the wrapper is not normalising the session id', 'test the caller your users are'],
          ['Every MCP tool silently disabled', 'a 0-byte config file', 'an empty config can fail differently from a missing one'],
          ['Deploy fails on auth, intermittently', 'a known Cloud Shell issue', 'give a coding agent an explicit stop condition'],
          ['The agent ran ahead and did S4', 'no ownership tags, no one-step gate', 'capability without sequencing'],
          ['The tested wrapper vanished', 'scaffold enhance overwrote it', 'check for a marker in hand-fixed files']
        ]
      }],
      points: [
        'Pick the control from the right layer: a better lock after a fire is a category error.',
        'A cold sandbox can time out on the first code-execution request; re-send it. Warm-up latency is not a failure.',
        'Flagging every run as affected during a depot failure means reasoning from the depot, not reconciling per service on leg_id; false positives hold back parcels that would have gone on time.'
      ],
      terms: [
        ['control', 'a mechanism that prevents or detects a class of problem'],
        ['root cause', 'the thing that, if changed, would have stopped it'],
        ['category error', 'reaching for a control from the wrong layer'],
        ['traceback', 'the error report showing which line failed']
      ],
      remember: 'Verify the mechanism, test the real caller, and know where the logs live.'
    }
  ],
  check: [
    ['The agent gives good answers in testing and invents details in production. First thing to add?', 'A graded eval with a reference-free grounding judge; invented sentences read exactly like grounded ones.'],
    ['It works from the CLI and console but every portal chat fails.', 'The runtime is not normalising the session id: the portal sends a full resource path, and the session service rejects an id with a slash.'],
    ['A deployed agent returns an empty reply after some tool calls.', 'An exception inside it; pull the reasoning-engine logs from Cloud Logging. It is not a model problem.'],
    ['Deployed to the managed runtime, so it is governed. True?', 'Half: it is discoverable and attributable, but its permissions are whatever the deploy granted. Least privilege is still your audit.'],
    ['A polite cancellation request passes Model Armor. Is the filter broken?', 'No. It screens content; whether an action is allowed is semantic governance, before each tool call.'],
    ['It recalls a user’s home depot in a new session but Memory Bank is empty.', 'The recall came from conversation history; the session was not new, or the after_agent_callback write is missing.'],
    ['The second query always fails with “Event loop is closed”.', 'An async client created once and reused; create a fresh client per request.'],
    ['During a depot-wide failure it flags every run as affected.', 'It reasons from the depot instead of joining per service on leg_id.'],
    ['The coding agent did module one, then deployed and wrote evals unasked.', 'Missing sequencing: a checklist with per-step ownership and one step per explicit prompt.'],
    ['Which metric should gate an agent whose risk is making things up?', 'The grounding judge: reference-free and continuous.'],
    ['Why bundle the data in the deployment instead of a bucket?', 'It removes a permission and a failure mode at once.'],
    ['A tool call times out on the first request only.', 'A cold sandbox warming up; re-send it.'],
    ['Which stages are load-bearing, and why are the others skipped?', 'S1 and S2 leave what later stages need; S3 and S4 leave nothing later depends on, so they get skipped.'],
    ['Why make every change before the single deploy?', 'A deploy costs 5 to 10 minutes and shows runtime bugs only afterwards; a local smoke test takes seconds.'],
    ['What does publishing to Gemini Enterprise actually do?', 'Registers the existing S2 deployment under a display name; no second deploy.'],
    ['How many roles did the deploy grant and how many were needed?', 'Six granted, two needed: storage, BigQuery and Secret Manager admin and a publishing role were removed.']
  ]
};
