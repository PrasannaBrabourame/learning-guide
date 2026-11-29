/* Revision notes for the ADK lab: the printable PDF is built from this file
   (print.html?lab=adk). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).adk = {
  lab: 'The Agent Development Kit',
  title: 'Building an agent that behaves, end to end',
  why: 'ADK is the code-first way to build an agent: you write Python, it runs the loop. Most of what goes wrong is invisible in the code: a docstring that decides whether a tool is ever chosen, a state key renamed in one place, a callback that quietly cancels what it wraps, model-written code running where it can do damage. These notes cover each of those, part by part, from the first command to publishing the agent for the whole company.',
  picture: 'Hiring someone. You write a <b>job description</b> (the agent). They bring a <b>brain</b> (the model). You give them <b>logins</b> to the systems they need (the tools). And there is an <b>office</b> around them that hands them work, keeps their notes and files what they produce (the runner). ADK is the office: you supply the job description and the logins.',
  onepage: [
    '<b>An agent is four things:</b> the agent definition, the model, the tools and the runner. You write three; ADK gives you the loop. Almost every bug lands in one of the four boxes.',
    '<b>Use an agent only when the work branches.</b> One arrow from question to answer needs a single model call, not an agent.',
    '<b>instruction and description are read by different readers.</b> The instruction is this agent’s job description; the description is how other agents and Gemini Enterprise decide to send work here.',
    '<b>The model only sees a tool’s label:</b> name, docstring and type hints. A vague docstring means the tool is never chosen. Always return a status.',
    '<b>State has four drawers:</b> no prefix (this conversation), user: (one person), app: (everyone), temp: (this turn). Pick the narrowest that works, and write through events, never session.state directly.',
    '<b>Callbacks stand at six doorways.</b> Return None to carry on; return anything else and the thing you wrapped never runs. Plugins apply to every agent and run first.',
    '<b>Fixed order belongs in code:</b> sequential, parallel or loop agents, or a graph when the work branches. Parallel agents need separate output keys.',
    '<b>Ground answers</b> in the web, your documents or your systems. Unstructured retrieval fails quietly: the wrong document reads perfectly.',
    '<b>Model-written code runs in a sandbox,</b> never where the agent and its credentials live. Delete sandboxes yourself.',
    '<b>Skills load on demand;</b> deployment makes the description the routing signal for the whole company.'
  ],
  chapters: [
    {
      title: 'An agent is four things, and only one is clever',
      idea: 'You own the job description, the model choice and the tools. The runner, the loop that keeps the conversation and records every step, is ADK’s job, and the piece people forget exists.',
      picture: 'A new hire on the help desk. Day one: a phone and good judgement. Then labelled tools, a notepad for the current call, the policy binder, a specialist to call for refunds, and a desk in the building rather than the kitchen table.',
      tables: [{
        title: 'The four parts',
        head: ['Part', 'What it is', 'Who provides it'],
        rows: [
          ['Agent', 'the job description: name, instruction, description', 'you'],
          ['Model', 'the reasoning: decides what to say and which tool to call', 'you pick it'],
          ['Tools', 'plain Python functions: the only way it touches the real world', 'you'],
          ['Runner', 'runs the loop, holds the session, stores state, streams events, files artifacts', 'ADK']
        ]
      }, {
        title: 'Which box is the bug in?',
        head: ['Symptom', 'Look at'],
        rows: [
          ['Ignores your rule', 'the instruction'],
          ['Picks the wrong tool', 'the tool’s docstring'],
          ['Forgets what happened', 'state and the runner'],
          ['Says something confidently wrong', 'the model, or missing grounding']
        ]
      }],
      steps: {
        title: 'A support agent, built one part at a time (the walkthrough)',
        items: [
          ['A model alone can only talk', 'Asked where order A-4417 is, it writes a confident, useless reply about how orders usually ship.'],
          ['A loop with tools', 'Look up an order, start a refund, send an email. Read, ask the model, call the tool it names, feed the result back, repeat.'],
          ['Labels decide the pick', '“handle order” and “process order” make the model guess; “look up an order by number” and “start a refund for an order” do not.'],
          ['It forgets the last turn', '“And refund it” fails: refund what?'],
          ['Session state', 'The order number is written down on turn one and read back on turn two. Keep it per conversation and per user.'],
          ['Grounding', 'Asked about returning a sale item, it now fetches your policy page and quotes it instead of answering from memory.'],
          ['A specialist', 'Refunds go to a second agent with a narrow job, which can be tested alone.'],
          ['Somewhere safe', 'A managed runtime starts it, keeps each conversation apart, scales it and records every step.']
        ]
      },
      points: [
        '<b>Reach for ADK</b> when the job takes several dependent steps, something must be done rather than described, specialists handle different parts, you need an audit trail, or real credentials touch real systems.',
        '<b>Do not</b> when it is one prompt in and one answer out with no tool and no state: an agent only adds latency, cost and a new class of failure.',
        'The honest test: if the whole thing is one arrow, no agent. A decision diamond, a retry, or two boxes handing work to each other: an agent.',
        'The difference between a chatbot and an agent is not cleverness. It is whether it can call something and act on the result.'
      ],
      traps: [
        ['A model that sounds sure looked it up.', 'Without a tool it answers from what it already knows, confidently.'],
        ['One agent that does everything is simpler.', 'It is hard to test and easy to confuse. Several small agents, one job each, is how real systems are built.'],
        ['Share one notepad across conversations.', 'That is how customer A’s order gets refunded to customer B.']
      ],
      terms: [
        ['agent', 'something that takes several steps and decides what to do next'],
        ['agent loop', 'read the situation, ask the model, call a tool, feed the result back, repeat until there is an answer'],
        ['tool', 'an ordinary function the model can choose to call'],
        ['runner', 'the part that runs the loop, keeps the session and emits every step as an event'],
        ['sub-agent', 'a second agent with a narrower job, which the first hands work to'],
        ['runtime', 'the managed place an agent runs: it starts it, scales it and keeps each conversation apart']
      ],
      remember: 'Agent, model, tools, runner: find the box and you have found the bug.'
    },
    {
      title: 'Agent anatomy: six fields and four commands',
      idea: 'Defining an agent is filling in a form, and two fields that sound alike are read by different readers: instruction by this agent’s model, description by whoever routes work to it.',
      picture: 'A new starter’s paperwork. One box is what the job involves, read by the person doing it. The other is the one-line staff directory entry, read by colleagues deciding who to send work to.',
      tables: [{
        title: 'The six fields',
        head: ['Field', 'Plain meaning', 'Read by', 'Get it wrong and'],
        rows: [
          ['name', 'the agent’s identifier', 'ADK and agents delegating to it', 'nobody can hand work to it by name; logs are unreadable'],
          ['model', 'which model thinks', 'the runtime', 'wrong cost and speed; a cheap model on a hard task goes round in circles'],
          ['instruction', 'the job description and rules', 'this agent’s model, every turn', 'it ignores rules that were never in front of it'],
          ['description', 'one line on what it is good for', 'other agents and Gemini Enterprise routing', 'nobody routes work to it'],
          ['tools', 'what it may do', 'the model, choosing an action', 'it cannot act, or acts too widely'],
          ['output_key', 'saves the final reply into state under this name', 'the next agent', 'the next agent has nothing to read']
        ]
      }],
      steps: {
        title: 'From an empty folder to a running agent',
        items: [
          ['adk create', 'scaffolds the folder: agent.py and .env'],
          ['adk run', 'chat in the terminal, the fastest sanity check'],
          ['adk web', 'a browser debug view: every step, every tool call with its arguments, the state after each turn. Live here while developing.'],
          ['adk api_server', 'exposes the agent as a web service for integration']
        ]
      },
      points: [
        'ADK looks in agent.py for a variable named exactly <b>root_agent</b>. Call it my_agent and every command reports no agent found.',
        '<b>output_schema</b> (forcing one exact JSON shape) cannot be combined with tools or delegation. Need both? One agent acts, a second formats.',
        'The instruction is a contract, not a hint. “Be helpful” is a wish. Spell out: always call get_order before answering; if the ID is not found say so and ask again, never guess; transfer refunds to refund_agent; never quote a date the tool did not return.'
      ],
      traps: [
        ['A vague instruction is fine; the model will work it out.', 'It behaves differently every run and invents an order status rather than admit it cannot find one.'],
        ['The description is a comment for humans.', 'It is the routing signal. A weak one leaves a working agent unused.']
      ],
      terms: [
        ['instruction', 'the rules this agent follows, read by its own model every turn'],
        ['description', 'one line saying what it is good for, read by whatever routes work to it'],
        ['output_schema', 'forcing the answer into one exact JSON shape'],
        ['output_key', 'the name its answer is saved under for the next agent'],
        ['JSON', 'a plain-text format for structured data, in braces and quotes'],
        ['CLI', 'commands you type rather than buttons you click']
      ],
      remember: 'Instruction for the agent, description for the directory, and the variable is root_agent.'
    },
    {
      title: 'Tools and their labels',
      idea: 'A tool is a normal Python function, but the model never reads the code. It sees only a label ADK builds from the name, the docstring and the type hints, and it chooses by that label alone.',
      picture: 'A wall of light switches. The wiring behind each is perfect and nobody can see it. Whether the right one is flipped depends only on the label stuck on the front.',
      points: [
        'The <b>docstring is the specification</b> the model reasons over, not documentation for people. A function called process_data with no docstring is an unlabelled switch.',
        'Type hints say whether an input is a word or a number; without them the model may pass the wrong type and the call fails.',
        '<b>Return a status, always:</b> {"status": "error", "message": "no such order"} lets the model recover and ask a better question. Raising an error or returning None leaves it nothing to reason about, so it guesses.',
        'Write every label for a careful stranger: if a person could not tell two tools apart from their labels, the model cannot either.'
      ],
      tables: [{
        title: 'ToolContext: four powers a tool can ask for',
        head: ['Power', 'What it does', 'Example'],
        rows: [
          ['State', 'read and write the shared notebook across turns and agents', 'save the customer ID once so no later step asks again'],
          ['Actions', 'change the flow: transfer_to_agent, escalate out of a loop, skip_summarization', 'a validator ends the review loop'],
          ['Artifacts', 'save and load real files outside the conversation', 'a generated chart handed back as a download'],
          ['Auth', 'request and carry credentials', 'call a company system for the signed-in user without the key entering the prompt']
        ]
      }, {
        title: 'Four kinds of tool',
        head: ['Kind', 'What it is', 'Reach for it when'],
        rows: [
          ['Function tools', 'your own Python functions', 'the logic, database or rules are yours'],
          ['Built-in tools', 'google_search, code execution, Vertex AI Search', 'you want web grounding or a sandbox without building it'],
          ['MCP / third-party', 'tools served by another team’s server', 'someone already runs the capability'],
          ['Agents as tools', 'a whole agent wrapped so another can call it', 'the sub-job needs its own reasoning and the caller stays in charge']
        ]
      }],
      traps: [
        ['Improve the prompt when the wrong tool is picked.', 'Fix the docstring. The Python body never changes what the model sees.'],
        ['Let the model rewrite tool results.', 'By default it paraphrases into prose, rounding numbers and dropping fields. skip_summarization passes exact JSON straight through.'],
        ['ToolContext is something the model fills in.', 'ADK fills it and hides it from the model, which cannot see, pass or be talked into changing it. Each power still widens what a bug can reach.']
      ],
      terms: [
        ['docstring', 'the note written just under the code saying what it is for'],
        ['type hints', 'saying whether an input is a word or a number'],
        ['schema', 'the label the model is handed, built from the name, docstring and type hints'],
        ['dict', 'a labelled bundle of values, like {"status": "ok", "eta_days": 2}'],
        ['ToolContext', 'an extra parameter ADK fills in, which the model never sees'],
        ['artifact', 'a real file the agent saved or loaded'],
        ['escalate', 'break out of a loop and hand the decision upward'],
        ['credential', 'the secret that proves the agent may act as someone'],
        ['tool result', 'what your code sends back into the model’s context after running the tool']
      ],
      remember: 'The model reads the label, never the wiring: name, docstring, type hints, and always a status.'
    },
    {
      title: 'State: one notebook, four drawers',
      idea: 'Every note in state needs one decision: how long should it survive, and who may read it. A four-character prefix on the key answers both.',
      picture: 'Where to put a note: a sticky note you bin when the call ends, the folder for this job, your own diary, or the noticeboard at work. Putting someone’s home address on the noticeboard is not a filing error. It is an incident.',
      tables: [{
        title: 'The four drawers, widest first',
        head: ['Prefix', 'Lives for', 'Use for', 'Wrong drawer looks like'],
        rows: [
          ['app:', 'every user, every conversation', 'shared reference data', 'one person’s preference becomes everyone’s: a privacy breach'],
          ['user:', 'one person, all their conversations', 'preferences, profile', 'a preference stored here is right; per-turn counters here go stale'],
          ['(none)', 'this conversation only', 'the working draft', 'a draft put in user: leaks into their next, unrelated chat'],
          ['temp:', 'this single turn, never saved', 'scratch values', 'the only drawer guaranteed to be gone afterwards']
        ]
      }],
      points: [
        'Anything in an outer drawer is visible to everything inside it, which is why one user’s data in app: is shown to everyone.',
        '<b>Pick the narrowest drawer the data can live in and still be useful.</b> The wide drawers are where privacy incidents come from.',
        'Every change should travel as an <b>event</b>, which makes it saved, replayable and visible in a trace. Safe ways: output_key on the agent, tool_context.state[...] in a tool, callback_context.state[...] in a callback.',
        'Writing session.state[...] directly appears to work, is not saved, not tracked and invisible to the trace. It shows up days later as “it forgot” on another machine.',
        'A state key shared by two agents is the interface between them, and nothing checks it. Write the key names down before building and treat a rename like changing a format between two systems.'
      ],
      traps: [
        ['The second agent ignored the first, so fix its prompt.', 'Check the key spelling first: a renamed key makes it read nothing, and the model invents something plausible.'],
        ['session.state works, it passed the test.', 'It survives the next line and little else. Go through the event system.']
      ],
      terms: [
        ['session', 'one conversation, from start to finish'],
        ['state', 'a shared notebook that survives across turns'],
        ['session state', 'what has been said and decided so far in this conversation'],
        ['prefix', 'the few characters on the front of a name that decide who can read it'],
        ['temp:', 'scratch paper, guaranteed to be thrown away'],
        ['event', 'a recorded step that ADK saves, which is how state changes are persisted and traced'],
        ['tool call', 'the model asking for a function to be run, with arguments']
      ],
      remember: 'Narrowest drawer, through an event, and the key name is a contract.'
    },
    {
      title: 'Callbacks and plugins: six doorways',
      idea: 'A request walks a corridor: into the agent, to the model, to a tool, and out. A callback stands at a doorway. Return None and it walks on; return anything and it turns round, and the thing you stood in front of never runs.',
      picture: 'Standing in a corridor as someone walks past. Say nothing and they carry on. Hand them something and they turn round, and everyone further down never sees them.',
      tables: [{
        title: 'The six checkpoints and what they are really for',
        head: ['Checkpoint', 'Use it to'],
        rows: [
          ['before_agent', 'refuse outright (out of hours, over quota, wrong account) without spending a token'],
          ['before_model', 'strip card numbers from the prompt, or return a cached answer already paid for'],
          ['after_model', 'redact what slipped through and record what the reply cost'],
          ['before_tool', 'validate arguments and block dangerous ones: a £40,000 refund, a delete with no filter'],
          ['after_tool', 'trim a huge result (40,000 rows) before it fills the context, or mask fields'],
          ['after_agent', 'append a disclaimer, emit the audit record, close the trace']
        ]
      }, {
        title: 'Callback or plugin?',
        head: ['', 'Callback', 'Plugin'],
        rows: [
          ['Attached to', 'one agent', 'the runner: every agent'],
          ['Created', 'fresh context each run', 'once, shared by every request'],
          ['Runs', 'after plugins', 'first, before agent callbacks'],
          ['Use for', 'one agent’s own checks and formats', 'logging, metrics, global guardrails, cost tracking']
        ]
      }],
      points: [
        'They come in before and after pairs around the three things that happen: the agent runs, the model is called, a tool is called.',
        'A before_ callback that ends with an accidental return silently cancels the model call, and it looks as if the model went quiet.',
        'An after_model edit still costs: the model ran and was billed; the caller just sees the redacted version.',
        'Plugins run first, so a global guardrail says no before any agent callback can say yes.'
      ],
      traps: [
        ['Store request details on the plugin for convenience.', 'A plugin is shared by every request: two at once and user B sees part of user A’s request. Per-request data belongs in state.'],
        ['A logging callback can return its log line.', 'Returning anything short-circuits. Logging callbacks return None.']
      ],
      terms: [
        ['callback', 'code of yours that runs at a fixed point in the loop'],
        ['short-circuit', 'returning something, which cancels the step you were watching'],
        ['None', 'returning nothing, which means carry on as normal'],
        ['plugin', 'the same idea applied to every agent instead of one'],
        ['cache hit', 'finding the answer already stored, so no work is repeated'],
        ['token', 'a small piece of text; models read, write and bill by the token']
      ],
      remember: 'None means carry on; anything else means stop and use this instead.'
    },
    {
      title: 'Orchestration: who goes when',
      idea: 'Where the order is genuinely fixed, write it in code with no model deciding: one after another, all at once, or again until good enough. Save model-driven routing for where the next step really depends on what was found.',
      picture: 'Three people making tea, a sandwich and a phone call. One after another takes the sum of all three; at once takes as long as the slowest. If all three write on the same sticky note, only the last survives.',
      tables: [{
        title: 'Three shapes with no model inside',
        head: ['Agent', 'Shape', 'Time in the lab', 'Use when'],
        rows: [
          ['SequentialAgent', 'one after another', '5.0 s', 'each step needs the last one’s output'],
          ['ParallelAgent', 'all at once', '3.0 s: the slowest sets the clock', 'the steps do not need each other'],
          ['LoopAgent', 'again until exit_loop() or max_iterations', '7.2 s for three rounds', 'quality, not a count, is the exit condition']
        ]
      }, {
        title: 'Delegation, three ways',
        head: ['Mode', 'What happens', 'Use when'],
        rows: [
          ['chat', 'the specialist takes over the conversation', 'front desk hands the customer to billing'],
          ['task', 'the specialist does a job and reports back; the caller stays in charge', '“check inventory and tell me”'],
          ['single_turn', 'exactly one response, then control returns', 'a one-shot lookup or classification']
        ]
      }],
      points: [
        'All three shapes are deterministic: the order is code, the same every run.',
        'Parallel agents writing the same output_key overwrite each other; which survives depends on who finished last. Give each its own key (news_result, stocks_result, weather_result) and add a merge step.',
        'max_iterations is the safety net, not the plan: a critic never satisfied runs until the budget notices.',
        'When the process branches, ADK 2.0 defines it as a <b>graph</b>: nodes are agents, edges are routes, and an agent names its edge with Event(route=...). A <b>JoinNode</b> waits for every branch; without one, the workflow moves on when any branch finishes and the other’s work is lost.',
        'A graph beats a clever routing prompt: the routing is code, so it is testable, reviewable and the same every run.',
        'Delegation rules: only leaf nodes can delegate; every delegation gets its own branch in the trace; context is isolated both ways, so pass what the specialist needs or write it to state.'
      ],
      traps: [
        ['Let a model decide the order every time.', 'It costs tokens, adds delay and occasionally invents a new plan.'],
        ['It worked inline, so delegation will work.', 'Inline you were relying on context that delegation removes.']
      ],
      terms: [
        ['sequential', 'one after another, each waiting for the last'],
        ['parallel', 'all at once, because none needs the others'],
        ['graph', 'a workflow of agents (nodes) and routes (edges) for processes that branch'],
        ['JoinNode', 'a node that waits for every branch, then merges'],
        ['delegation', 'handing work to a specialist agent']
      ],
      remember: 'Needs the last answer: sequential. Does not: parallel. Quality is the exit: loop.'
    },
    {
      title: 'Grounding: a fact under the fluency',
      idea: 'A model never says “I do not know”; it says the most plausible sentence in the same confident voice. Grounding attaches the answer to something real: the web, your documents or your systems.',
      picture: 'Asking four people: one with a good memory, one with today’s paper, one with your company’s filing cabinet, one with the live system. Three of them will answer anyway.',
      tables: [{
        title: 'Three sources, and how each fails',
        head: ['Source', 'Tool', 'Good for', 'Fails as'],
        rows: [
          ['The public web', 'google_search', 'current, public facts: today’s exchange rate', 'stale or irrelevant results you can see'],
          ['Your documents', 'VertexAiSearchTool', 'private, unstructured: the HR policy', 'a nearby document answered perfectly and wrongly'],
          ['Your systems', 'a function tool', 'private, structured: order 4417’s status', 'an invented column: the query errors, loudly']
        ]
      }, {
        title: 'The two search tools',
        head: ['', 'google_search', 'VertexAiSearchTool'],
        rows: [
          ['Searches', 'the public web', 'a datastore built from your documents'],
          ['Setup', 'add the tool', 'build the datastore, pass its full resource ID'],
          ['Requires', 'nothing', 'GOOGLE_GENAI_USE_VERTEXAI=TRUE; a plain API key cannot reach it']
        ]
      }],
      points: [
        'Grounding does not stop made-up answers. It changes where they can hide, so unstructured retrieval needs testing against known answers.',
        'The failure to rehearse: a parental leave question retrieves the unpaid leave section, because the two look alike to a search that matches by meaning. Nothing errors and someone acts on it.',
        'An analysis question (why did sales dip?) still resolves to structured data and needs several tool calls, not one clever prompt.',
        '<b>MCP</b> is a standard socket for other teams’ tools: StdioConnectionParams starts a server locally, StreamableHTTPConnectionParams reaches one over the web.',
        '<b>tool_filter</b> accepts three of a server’s forty tools: least privilege, and a short list the model can choose from well.'
      ],
      traps: [
        ['It gave a sensible answer, so grounding works.', 'Ungrounded answers are never blank; they are fluent. Test against known answers.'],
        ['Build the MCP agent in an async function, since connecting means waiting.', 'It runs on a laptop and fails at deployment, which loads agent.py and wants a ready agent. Build McpToolset synchronously.']
      ],
      terms: [
        ['grounding', 'making the model answer from real sources rather than memory'],
        ['retrieval', 'fetching the documents that might contain the answer'],
        ['structured data', 'rows and columns, where there is one right answer'],
        ['unstructured data', 'documents and prose, where the wrong one can look right'],
        ['MCP', 'a standard way for a model to reach tools and documents another team runs'],
        ['least privilege', 'giving each part only the access it needs'],
        ['async', 'code that pauses to wait; calling it hands back a promise, not the result']
      ],
      remember: 'Structured fails loudly, unstructured fails politely: test the polite one.'
    },
    {
      title: 'Code execution: two rooms, on purpose',
      idea: 'Model-written code never runs where the agent runs. The Agent Runtime is trusted and runs code you wrote; the Agent Sandbox is isolated and runs code the model wrote.',
      picture: 'A locked workshop with good tools and no doors to the outside. You can build anything in there, fetch nothing from outside, and if you wreck it you are handed another.',
      tables: [{
        title: 'The two rooms',
        head: ['', 'Agent Runtime', 'Agent Sandbox'],
        rows: [
          ['Runs', 'your reviewed code', 'code the model just wrote'],
          ['Holds', 'credentials and network', 'no credentials, no network'],
          ['Scope', 'orchestrates everything', 'its own machine and files, one per user or session'],
          ['Worst case', 'must never be at risk', 'this box is ruined, and you throw it away']
        ]
      }, {
        title: 'Sandbox lifecycle',
        head: ['Stage', 'What happens', 'Worth knowing'],
        rows: [
          ['Create', 'starts in under a second', 'cheap enough for one per session; sharing is where isolation disappears'],
          ['Live', 'time-to-live up to 14 days; every execute_code resets it', 'an agent used daily keeps its sandbox forever'],
          ['Size', '2 vCPU and 1.5 GB by default; MACHINE_CONFIG_VCPU4_RAM4GIB for more', 'a large dataframe exhausts the default and looks like wrong code'],
          ['Delete', 'explicitly; force=True removes everything inside', 'wrap the work in try / finally; orphaned sandboxes are billed and invisible']
        ]
      }],
      points: [
        'Three properties: <b>containment</b> (generated code cannot reach the agent, credentials or the internet), <b>tenant isolation</b> (one customer per sandbox), <b>predictability</b> (a fixed package set, so results repeat and audits mean something).',
        'It is <b>stateful</b>: data loaded in one execute_code call is still there in the next, but one call must create it first.',
        'No network and no installs are by design. pandas is one of 125+ packages already there; external data is fetched by your tool in the trusted runtime and passed in.',
        'Files come back as a Chunk with a mime type and the filename in metadata; route them to the artifact service for a real download.',
        'Agent Sandbox runs in us-central1 only: if data may not leave a region, that decides the design first.',
        '<b>AgentEngineSandboxCodeExecutor</b> for enterprise work (stateful, sized, isolated, auditable); <b>BuiltInCodeExecutor</b> for a quick calculation or prototype.',
        'The runner holds three services: session, artifact and memory. InMemoryMemoryService forgets everything on restart; swap to VertexAiMemoryBankService for production.'
      ],
      numbers: [
        ['< 1 s', 'to create a sandbox'],
        ['14 days', 'maximum time-to-live, reset by every call'],
        ['2 vCPU · 1.5 GB', 'the default sandbox size'],
        ['125+', 'packages pre-installed'],
        ['1', 'region: us-central1']
      ],
      traps: [
        ['The TTL will clean up.', 'It only collects abandoned sandboxes. Cleanup is yours.'],
        ['It remembered perfectly in testing.', 'The in-memory service forgets on restart; make the one-line production swap.']
      ],
      terms: [
        ['sandbox', 'an isolated machine that runs code the model wrote'],
        ['stateful', 'it keeps what earlier calls left behind'],
        ['TTL', 'how long it lives before being cleaned up automatically'],
        ['blast radius', 'the most damage something can do if it goes wrong'],
        ['prompt injection', 'hostile instructions hidden in the input'],
        ['vCPU', 'one processor core as the cloud rents it'],
        ['metadata', 'data about data: labels, dates, who made it']
      ],
      remember: 'Trusted room for your code, disposable room for the model’s, and you delete the disposable one.'
    },
    {
      title: 'Skills: manuals opened only when needed',
      idea: 'A skill is a folder of expertise: a markdown method plus references and code. The agent reads the index every turn and opens a manual only when the work calls for it.',
      picture: 'A reference shelf. You read the spines every time you walk past and take a book down only when you need it. Photocopying all forty books and carrying them everywhere is the alternative.',
      steps: {
        title: 'Three levels of loading',
        items: [
          ['Level 1: the description', 'always in context: one line per skill, a few dozen tokens'],
          ['Level 2: SKILL.md', 'loaded when the work matches: a few hundred to a couple of thousand tokens'],
          ['Level 3: references', 'examples, checklists, templates, loaded only if the method calls for them']
        ]
      },
      tables: [{
        title: 'Three ways to define a skill',
        head: ['Approach', 'Looks like', 'Right when'],
        rows: [
          ['Inline', 'models.Skill with models.Frontmatter, handed to a SkillToolset', 'short and belongs to this agent'],
          ['File-based', 'skills/blog-writer/SKILL.md plus references/, loaded with load_skill_from_dir', 'long, or owned by a non-engineer'],
          ['Meta-skill', 'a skill-creator skill that writes new SKILL.md files to spec', 'the team should produce consistent skills']
        ]
      }],
      points: [
        'Forty skills cost one index every turn and one manual occasionally, not forty manuals always.',
        'Format rules: the name is kebab-case, at most 64 characters; the description at most 1024; SKILL.md under 500 lines, with anything longer in references/.',
        'The <b>folder name must match the name in the frontmatter</b>, or the skill silently does not load: no error, no warning.',
        'Write the description for a stranger. “Writing helper” loses to “research a topic, identify keywords, check competitors, and draft SEO-optimised long-form content”.',
        'The <b>Skills Registry</b> is a private store for the organisation: publish a zipped folder (method, examples and scripts together) and other agents pull the same tested behaviour. Its description does discovery and routing at once.'
      ],
      numbers: [
        ['64', 'characters, maximum skill name'],
        ['1024', 'characters, maximum description'],
        ['500', 'lines, maximum SKILL.md']
      ],
      traps: [
        ['Paste every manual into the instruction.', 'You pay for all of it every turn and the model has to sort it out.'],
        ['The skill is there, so it loaded.', 'A folder and frontmatter name mismatch fails silently.']
      ],
      terms: [
        ['skill', 'a written method the agent can pick up when the work calls for it'],
        ['context', 'everything the model has to read before it can answer'],
        ['progressive disclosure', 'only opening what you actually need'],
        ['frontmatter', 'the short header block at the top of SKILL.md'],
        ['kebab-case', 'lower-case words joined by hyphens']
      ],
      remember: 'Index always, manual sometimes, and the folder name matches the frontmatter.'
    },
    {
      title: 'Deploy: from laptop to company',
      idea: 'Deployment moves the agent to Agent Runtime, which scales it, keeps sessions and traces every step. Registering it with Gemini Enterprise makes the description you wrote on day one the production routing logic.',
      picture: 'Posting a parcel with four possible mistakes. No stamp is caught at the counter; too big for the van at the sorting office; wrong flat number at the door. A perfectly addressed parcel to someone who moved away is never caught by anyone.',
      steps: {
        title: 'The path',
        items: [
          ['Local', 'adk web or adk run: you are the only user'],
          ['adk deploy agent_engine', 'to Agent Runtime, a reasoningEngine resource: scaling, sessions, tracing'],
          ['Register', 'with Gemini Enterprise: discoverable to employees and routed to by description']
        ]
      },
      tables: [{
        title: 'What you hand the deployment',
        head: ['Setting', 'Does', 'Get it wrong and'],
        rows: [
          ['display_name', 'what people see in the console', 'nobody can tell three agents apart later'],
          ['description', 'the routing signal for Gemini Enterprise', 'questions go elsewhere, silently'],
          ['requirements', 'the Python packages it needs', 'it builds, then crashes on the first request with an import error'],
          ['extra_packages', 'your own local modules not on PyPI', 'a helper module is missing in the cloud only'],
          ['env_vars', 'configuration and keys', 'GOOGLE_GENAI_USE_VERTEXAI unset breaks Vertex-only tools in production only'],
          ['staging bucket', 'where the package is uploaded from', 'deployment fails outright: the loud, easy one'],
          ['region', 'where it runs', 'mismatched with datastore or sandbox: latency, cost and a compliance conversation']
        ]
      }],
      traps: [
        ['Healthy and deployed means it gets traffic.', 'A vague description routes nothing to it. Rewrite it before registering.'],
        ['It works locally, so it deploys.', 'Check root_agent, synchronous MCP, requirements, extra_packages and env_vars.']
      ],
      terms: [
        ['deploy', 'moving it from your laptop to somewhere the company can use it'],
        ['requirements', 'the list of code libraries it needs to be given'],
        ['Gemini Enterprise', 'the company-wide assistant that sends each question to the right agent'],
        ['HTTP', 'the protocol web browsers and services use to ask for and send data']
      ],
      remember: 'The silent failures are the description and the environment: check both before you register.'
    }
  ],
  check: [
    ['An agent picks the wrong tool although the right one is available. Why?', 'The docstring. The model chooses from generated labels, and a vague description makes two tools indistinguishable. Not a model or prompt problem.'],
    ['Users see another user’s preferences. What happened?', 'Per-user data was written to the app: scope instead of user:. The fix is a four-character prefix.'],
    ['Three parallel agents run but only one result appears downstream.', 'They share an output_key. Give each its own and add a merge step.'],
    ['State changes vanish after a restart.', 'Something wrote session.state directly instead of tool_context.state or output_key, so the change never became an event.'],
    ['The model call is skipped and nobody knows why.', 'A before_model_callback returns a value. Anything other than None short-circuits what it wraps.'],
    ['A logging plugin sometimes attributes one user’s request to another.', 'Per-request data is stored on the plugin, which is created once and shared by every request.'],
    ['Generated code must analyse sensitive data and security wants a boundary.', 'Agent Sandbox, one per session, no network, deleted in a finally block. The runtime keeps the credentials; the sandbox never sees them.'],
    ['Sandbox costs climb although sessions are short.', 'Nobody deletes them, and each execute_code resets a 14-day TTL. Expiry will not clean up an active agent.'],
    ['It works locally but deployment fails.', 'The variable is not called root_agent, or an MCP agent is built in an async factory instead of synchronously in agent.py.'],
    ['Deployed and healthy, but Gemini Enterprise sends it nothing.', 'Its description is too vague to route on.'],
    ['A new skill behaves as though it does not exist.', 'The folder name does not match the frontmatter name, so it never loaded. There is no error.'],
    ['Internal policy answers are fluent and subtly wrong.', 'Retrieval pulled a nearby document that answered a different question. Test against known answers.'],
    ['When is an agent the wrong tool?', 'One prompt in, one answer out, no tool, no state: one arrow. An agent only adds latency, cost and failure modes.'],
    ['Why can output_schema not be used with tools?', 'Calling tools and emitting exactly one JSON shape contradict each other. Split it: one agent acts, a second formats.'],
    ['Sequential, parallel or loop?', 'Sequential when a step needs the last answer, parallel when steps are independent, loop when quality is the exit condition.'],
    ['Why must a tool return a status?', 'An error status lets the model recover and ask better; an exception or None leaves it nothing, so it guesses.']
  ]
};
