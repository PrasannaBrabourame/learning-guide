/* Revision notes for the agent frameworks lab: the printable PDF is built from this
   file (print.html?lab=frames). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).frames = {
  lab: 'Pick your frame',
  title: 'Eight ways to build an agent',
  why: 'Under every agent framework is the same small loop: show the model the situation, let it think, maybe call a tool, feed the result back, repeat. You could write it in an afternoon. What a framework really sells is an opinion about who owns the next step, plus the surroundings you would otherwise rebuild. These notes sort eight frameworks by that question, add a second question (what one action is), untangle the Lang family of names, and explain the five building blocks inside LangChain.',
  picture: 'Five builders quote for the same extension. One brings blueprints, one a crew with job titles, one says "let the site foreman decide day by day", one brings a portable cabin of kit and inspectors, and one proposes a robot that redesigns itself mid-build. Same wall at the end; very different weeks.',
  onepage: [
    '<b>Same loop everywhere:</b> situation → model → tool → back. You choose who steers it.',
    '<b>Graph-first (LangGraph):</b> you draw the flow; typed shared state and checkpoints make runs testable and resumable.',
    '<b>Crew-first (CrewAI):</b> prose roles and tasks, sequential or under a manager; readable by non-engineers, least control over the meeting.',
    '<b>Model-first (Strands Agents):</b> model, prompt, tools; least code, least predictable; needs a step and spend budget.',
    '<b>Kit-first (ADK):</b> parts plus sessions, memory, evals and a deploy path, with opinions and some lock-in.',
    '<b>Self-editing (Hermes-style):</b> rewrites its own skills and memory; review-then-release breaks.',
    '<b>What is an action?</b> A code snippet (Smolagents), a message (AG2), a typed flow (GenKit).',
    '<b>Lang names</b> are layers, not rivals; <b>LangChain</b> is Runnables with one socket joined by pipes, and five bricks.'
  ],
  chapters: [
    {
      title: 'Start here: the product is who owns the next step',
      idea: 'Every framework wraps the same loop. When you choose one you are not choosing a loop; you are choosing who steers it.',
      picture: 'Five taxi firms with identical cars. One drives a fixed route map, one has a dispatcher assigning roles, one lets the driver choose, one hands you parts and a manual, one lets the driver rewrite the rulebook mid-shift.',
      steps: {
        title: 'One support ticket ("invoice 4417 charged me twice"), docked into five frames',
        items: [
          ['The bare loop', 'The model sees the ticket, calls the invoice lookup, reads the result, answers. That is the whole engine.'],
          ['A graph you drew', 'Classify, look up, draft, then a policy gate. The graph picks the next step; the model works inside each box. Every ticket walks the same drawing.'],
          ['The graph saves its place', 'State is saved after every step: crash after the lookup and it resumes at the draft. A person can pause, approve, continue.'],
          ['A crew you cast', 'Researcher pulls the invoice, analyst weighs it against policy, writer drafts. A manager model can route differently on two runs.'],
          ['The model steers', 'It reads, looks up, drafts the refund and stops: three turns, least code, but routes vary.'],
          ['A kit you wire', 'Agents, tools, hooks before and after each step, a session store, hand-offs; built for production.'],
          ['An agent that rewrites its rules', 'It edits its own playbook; yesterday’s rules are not today’s, and nobody signed off.']
        ]
      },
      points: [
        'Choose by who needs to steer: a regulated process waiting days for sign-off wants the <b>graph</b>; an open task a strong model can plan is fine with the <b>model</b>; a product run for years wants the <b>kit</b>.',
        'A loop the model steers needs a <b>budget</b>: a cap on steps and spend.'
      ],
      traps: [['A framework gives you a better loop.', 'The loop is identical; you buy steering and surroundings.']],
      terms: [
        ['framework', 'a library that runs the agent loop for you and adds structure around it'],
        ['agent', 'an AI system that answers in steps, calling tools along the way'],
        ['tool', 'a helper the agent can call mid-task: a search box, a database, an API'],
        ['orchestration', 'deciding and sequencing the steps: what the frames disagree about'],
        ['control flow', 'the path a run takes: who branches, loops and stops'],
        ['graph', 'steps drawn as boxes and arrows the run must follow'],
        ['crew', 'several agents with roles and tasks working one brief'],
        ['kit', 'a framework that also ships evaluation, sessions and a deploy path'],
        ['self-editing agent', 'an agent allowed to change its own instructions, memory or skills'],
        ['evals', 'scoring an agent’s answers against test cases to see if a change helped']
      ],
      remember: 'Same loop, different steering wheel: ask who decides the next step.'
    },
    {
      title: 'The map you drew: LangGraph',
      idea: 'You draw the process as nodes and edges; one shared state object flows through, and a checkpoint after every round lets a crashed or paused run resume mid-process.',
      picture: 'A mortgage folder moving desk to desk along printed arrows. Each clerk adds pages to the one folder; it is photocopied after every desk, so when a clerk goes home ill, tomorrow’s clerk starts from the last photocopy.',
      points: [
        'A <b>node</b> is a step that reads the state and returns only the fields it changed; an <b>edge</b> says what may follow; a <b>conditional edge</b> forks on data, such as the ticket’s category.',
        'The framework merges updates between rounds (<b>super-steps</b>) and writes a <b>checkpoint</b> each round.',
        'A crashed run resumes from the last completed super-step; a multi-day human approval is just a long gap between checkpoints.',
        'Two nodes in the same round may run in parallel, until they write the same field. With no merge rule the framework <b>raises</b> rather than silently dropping one update. The fix is a <b>reducer</b> on that field (append to a list, add messages): a data-model decision.'
      ],
      traps: [
        ['Avoid parallel nodes because they collide.', 'Add a reducer to the shared field; parallelism is fine.'],
        ['A graph suits every job.', 'For simple jobs it is verbose; you draw and maintain the map.']
      ],
      terms: [
        ['node', 'one box: a step that reads the state and returns the fields it changed'],
        ['conditional edge', 'a fork chosen by looking at the data'],
        ['state', 'the one shared folder of fields the whole run reads and writes'],
        ['super-step', 'one round: the nodes due now run, then their updates merge'],
        ['checkpoint', 'the saved state after each round, so a run can resume'],
        ['reducer', 'the merge rule for one field when several updates hit it'],
        ['parallel nodes', 'two nodes in the same round, legal until they write the same field'],
        ['KB', 'knowledge base: the company’s own policies and past answers the agent can search']
      ],
      remember: 'One folder, printed arrows, a photocopy after every desk.'
    },
    {
      title: 'The cast you hired: CrewAI',
      idea: 'You design roles in plain prose, each with a task, and choose a process. The prose is the interface; the bill is control over the meeting between agents.',
      picture: 'A small agency job. Sequential is three freelancers passing a folder down the line. Hierarchical hires a project manager too: the work improves a little, meetings appear, and the invoice grows a line called "coordination".',
      tables: [{
        title: 'Two processes',
        head: ['Process', 'How it runs', 'Cost'],
        rows: [
          ['Sequential', 'each task’s output feeds the next, in the order listed', 'cheapest, predictable'],
          ['Hierarchical', 'a manager agent plans, delegates and reviews', 'more tokens: the manager’s turns are billed too, and it is one more model with opinions']
        ]
      }],
      points: [
        'Non-engineers can read a crew definition, because roles and tasks are written in words.',
        'When most of the process is fixed, use <b>Flows</b>: write the fixed steps as ordinary code and fence the crew into the genuinely fuzzy middle.'
      ],
      traps: [['A manager always improves the crew.', 'It improves the work a little and adds coordination cost and variability.']],
      terms: [
        ['role', 'an agent’s job described in plain prose'],
        ['task', 'the piece of work a role owns, with an expected output'],
        ['process', 'how the crew runs: in order, or under a manager'],
        ['sequential', 'each task’s output feeds the next'],
        ['hierarchical', 'a manager agent plans, delegates and reviews'],
        ['delegation', 'the manager handing a task to a crew member'],
        ['tokens', 'the currency every step is billed in, manager turns included'],
        ['Flows', 'CrewAI’s deterministic layer: fixed steps in code, the crew fenced into the fuzzy part']
      ],
      remember: 'Prose roles are readable; the meeting is the part you control least.'
    },
    {
      title: 'The model drives: Strands Agents',
      idea: 'Supply a model, a prompt and a bag of tools; on every turn the model decides what to do next. Least code, least predictability, so tracing and evaluation are the part you still own.',
      picture: 'A bus against a taxi. The bus route was planned in advance: cheap, predictable, and it does not reach the new hospital until someone repaints the map. The taxi just goes, anywhere, for more money, by a route you learn afterwards.',
      tables: [{
        title: 'Map against driver',
        head: ['', 'Graph (drawn flow)', 'Model-driven'],
        rows: [
          ['Who plans', 'the code, beforehand', 'the model, every turn'],
          ['A case nobody drew', 'needs a redraw', 'handled today'],
          ['Run-to-run variance', 'low', 'higher in route, latency and cost'],
          ['Code to write', 'more', 'least']
        ]
      }],
      points: ['The loop stays visible: every decision, tool call and result can be traced, which is how you check a model-driven run.'],
      traps: [['Model-first means no work for you.', 'You pay predictability back in tracing, evaluation gates and a budget.']],
      terms: [
        ['model-driven', 'the model decides every next step at run time'],
        ['workflow', 'the flow drawn in code beforehand, which the run must follow'],
        ['turn', 'one round of the loop: the model reads the situation and picks the next move'],
        ['trace', 'the recorded list of decisions, tool calls and results'],
        ['consistency', 'how similar two runs of the same input are'],
        ['latency', 'how long a run takes to answer']
      ],
      remember: 'The taxi goes anywhere; budget it and trace it.'
    },
    {
      title: 'The self-editor: the thing you deployed is not what runs next month',
      idea: 'A Hermes-style agent writes its own skills, curates its own memory and refines its own instructions. Valuable for one person’s long-running assistant, it breaks review-then-release.',
      picture: 'An assistant who updates their own procedures binder weekly. Mostly it improves. One week a caller dictates a "new supplier address" into it, and every parcel goes astray until someone reads the binder’s change log.',
      points: [
        'The operator’s job changes from reviewing code to <b>continuous evaluation</b> against a pinned set, <b>versioned history</b> of every self-change, and a working <b>rollback</b>.',
        '<b>Memory poisoning</b> is sharper: a false fact in memory is a durable bad answer, repeating until removed. <b>Provenance</b> on each memory or skill catches it.',
        'Skills are code it will later run with real permissions.',
        'Give the loop autonomy in proportion to its <b>blast radius</b>.'
      ],
      traps: [['Test it once at release.', 'It changes without a deploy; evaluate continuously.']],
      terms: [
        ['skill', 'reusable code the agent wrote for itself and will run later'],
        ['memory', 'facts the agent saved for future runs'],
        ['memory poisoning', 'planting a false fact in that memory, an attack that persists'],
        ['eval gate', 'a pinned test set every self-change must pass'],
        ['version history', 'the log of every self-change, when, and its score'],
        ['rollback', 'removing one landed change and returning to the version before'],
        ['provenance', 'where a memory or skill came from']
      ],
      remember: 'If it edits itself, you evaluate forever and keep the change log.'
    },
    {
      title: 'Which frame: eight frames and the honest ninth',
      idea: 'Names change yearly; the axes do not. Pick by the constraint, and remember the ninth option: no framework at all.',
      picture: 'Choosing a vehicle for a job: a daily fixed route, a bus; anywhere today, a taxi; a piano, a van. Nobody argues buses against taxis in the abstract.',
      tables: [{
        title: 'The comparison',
        head: ['Frame', 'Owns the next step', 'Reach for it when', 'The bill'],
        rows: [
          ['LangGraph', 'the graph you drew', 'the process is knowable and long, regulated or human-paced', 'you draw and maintain the map'],
          ['CrewAI', 'roles, or a manager', 'work maps to job titles and non-engineers must read it', 'the inter-agent meeting'],
          ['Strands Agents', 'the model, every turn', 'open-ended task, strong model', 'predictability; tracing and eval gates'],
          ['ADK', 'you, inside a full kit', 'you want the runway to production', 'opinions and some lock-in'],
          ['Hermes-style', 'the agent, over time', 'one person’s assistant, high trust, low blast radius', 'review-then-release breaks'],
          ['Smolagents', 'the model, as code', 'data-shaped work, fewest round-trips', 'a mandatory sandbox'],
          ['AG2 / AutoGen', 'a manager picking the speaker', 'specialists critique in a loop, a human can step in', 'without a stop rule it argues and bills forever'],
          ['GenKit', 'you, inside a typed flow', 'one typed, inspectable AI feature', 'not built for multi-agent orchestration'],
          ['No framework', 'you, in plain code', 'one or two tools, a short loop, owning every line', 'you rebuild sessions, retries and eval as you grow']
        ]
      }],
      points: ['A framework that cannot say who owns the next step in one sentence is selling a brand, not a philosophy.', 'Every dependency is a security review you now own.'],
      terms: [
        ['frame', 'a framework, chosen by who owns the next step'],
        ['deciding constraint', 'the one requirement that eliminates most options'],
        ['durable execution', 'a process that survives crashes and long waits'],
        ['blast radius', 'how much damage a wrong action can do'],
        ['lock-in', 'how hard it is to leave later'],
        ['API', 'a doorway one program offers so others can ask it for data or actions']
      ],
      remember: 'The trip picks the vehicle, and sometimes you just walk.'
    },
    {
      title: 'Three more shapes: what one action is',
      idea: 'Smolagents, AG2 and GenKit differ in what an action is: a code snippet, a message to another agent, or a typed flow call.',
      picture: 'Sending a runner to the shop with a list, against phoning them after every item. A meeting with a chair who picks the next speaker. A form with a bouncer at both doors.',
      tables: [{
        title: 'The three',
        head: ['Frame', 'An action is', 'Signature', 'Nearest cousin'],
        rows: [
          ['Smolagents', 'a snippet of Python', 'one snippet calls several tools, loops and branches; runs in a sandboxed executor; a tiny library', 'Strands, but code-as-action'],
          ['AG2 / AutoGen', 'a message to another agent', 'group chat; a manager selects the speaker; a user proxy runs code or relays a human', 'CrewAI, but conversation-first and code-heavy'],
          ['GenKit', 'a typed flow call', 'input and output schemas checked at the door; a dev UI trace; deploys as a cloud function', 'ADK or LangChain, but app flows, not agents']
        ]
      }],
      points: [
        '<b>Code actions</b> mean fewer model round-trips, but you run model-written code: a locked-down sandbox is mandatory, and a hostile tool result inside that code is a way in.',
        '<b>AG2:</b> design when it stops. A termination condition (a keyword, tests passing) plus a max-round cap, or two agents correct each other forever.',
        '<b>GenKit:</b> bad input is rejected before a token is spent; output that misses the schema is caught before a user sees it.',
        'Answer both questions, who owns the next step and what an action is, and any new framework lands on the map.'
      ],
      traps: [
        ['A sandbox is optional for code agents.', 'It is mandatory: the model writes the code.'],
        ['A group chat ends when the work is done.', 'Only if you defined a termination condition and a round cap.']
      ],
      terms: [
        ['JSON tool calling', 'the model emits one tool call as structured data, waits, then emits the next'],
        ['code action', 'the model writes a Python snippet that calls the tools itself'],
        ['round-trip', 'one there-and-back to the model, paid in tokens and latency'],
        ['executor', 'the sandbox that runs the model’s code and returns the result'],
        ['sandbox', 'a locked-down place to run untrusted code'],
        ['group chat', 'several agents sharing one conversation about one task'],
        ['speaker selection', 'the manager picks the best fit (auto) or a fixed ring (round-robin)'],
        ['user proxy', 'the agent that runs code or relays a human’s reply'],
        ['termination condition', 'the rule that ends the chat'],
        ['flow', 'a GenKit function with declared input and output shapes'],
        ['schema', 'a written-down shape data must match'],
        ['dev UI', 'GenKit’s local inspector for running a flow and reading its trace'],
        ['cloud function', 'code put online to run on demand, with no server to manage']
      ],
      remember: 'Who steers, and what is one action: answer both.'
    },
    {
      title: 'The Lang family: layers, not rivals',
      idea: 'Five products start with "Lang" and sit on different layers of the stack; two are not even made by the LangChain company.',
      picture: 'A kitchen: a recipe framework, a wiring diagram for a multi-course dinner, a dashboard of every pan, a drag-and-drop menu designer, and a second dashboard from another supplier. Rhyming names, four jobs.',
      tables: [{
        title: 'Sort by layer',
        head: ['Product', 'Layer', 'Maker'],
        rows: [
          ['LangChain', 'builds: the library you import', 'the LangChain company'],
          ['LangGraph', 'orchestrates: stateful graphs', 'the LangChain company'],
          ['LangSmith', 'observes: tracing and evaluation', 'the LangChain company'],
          ['Langflow', 'draws: a low-code canvas', 'a separate project'],
          ['Langfuse', 'observes: tracing and evaluation', 'an independent open-source competitor to LangSmith']
        ]
      }],
      traps: [['LangChain, LangSmith, Langflow and Langfuse compete.', 'Different layers; only LangSmith and Langfuse do the same job.']],
      terms: [
        ['library', 'code you import to build with'],
        ['observability', 'tracing and evaluating a running app: watching, not building'],
        ['low-code', 'building by dragging boxes instead of writing code'],
        ['chain', 'a fixed sequence of steps wired together: LangChain’s original block']
      ],
      remember: 'The suffix tells you nothing; the layer tells you everything.'
    },
    {
      title: 'The five bricks: what makes LangChain a framework',
      idea: 'Every piece is a Runnable with the same three sockets, so any brick snaps onto any other, and the pipe joins them. Five bricks differ only in what they do to the data.',
      picture: 'A prep line where every gadget clips onto the same rail: peeler, grater, a splitter that sends one carrot down two chutes, a hand-chopping station. Same fitting, so you rearrange the line freely.',
      tables: [{
        title: 'The five bricks',
        head: ['Brick', 'Does to the data'],
        rows: [
          ['RunnableSequence (the pipe |)', 'feeds A’s output into B; A | B is sugar for RunnableSequence(A, B)'],
          ['RunnableParallel', 'runs every branch on the same input and returns a labelled bundle of all outputs'],
          ['RunnablePassthrough', 'carries the input through untouched, alongside other work'],
          ['RunnableLambda', 'wraps a plain function of your own as a brick'],
          ['RunnableBranch', 'runs exactly one branch: the first whose condition matches, or a default']
        ]
      }],
      points: [
        'The three sockets: <b>invoke</b> (one input), <b>batch</b> (a list), <b>stream</b> (the reply piece by piece); async versions come free.',
        'A chain of pipes is <b>LCEL</b>; streaming, batching and parallelism come from the composition, not hand wiring.',
        'The result of a pipe is itself a Runnable, so pipes nest into bigger pipes.',
        '<b>The RAG trap:</b> the retriever consumes the question and returns documents, so the question is gone when the prompt is built. Use RunnableParallel to run the retriever (context) and a Passthrough (the untouched question) side by side. Drop the Passthrough and {question} arrives empty.'
      ],
      traps: [
        ['A custom step means leaving LCEL.', 'Wrap the function in RunnableLambda and pipe it in.'],
        ['Parallel and Branch are similar.', 'Parallel does all branches; Branch does whichever one fits.']
      ],
      terms: [
        ['Runnable', 'any piece wrapped with the standard sockets, so it pipes to any other'],
        ['invoke / batch / stream', 'one input, a list at once, the reply piece by piece'],
        ['LCEL', 'LangChain Expression Language: chains as bricks joined by pipes'],
        ['dict', 'a labelled bundle of values, the shape most bricks pass around'],
        ['prompt template', 'turns a dict into the text sent to the model'],
        ['output parser', 'turns the model’s raw reply into clean text or labelled fields'],
        ['RAG', 'retrieval-augmented generation: fetch documents, then answer from them'],
        ['retriever', 'the brick that fetches documents for the question'],
        ['slot', 'a blank in the template, like {question}, filled by the matching label']
      ],
      remember: 'Same socket, five bricks, and keep the question with a Passthrough.'
    }
  ],
  check: [
    ['Why use a framework at all? Is it not a while-loop?', 'It is a while-loop, and for one or two tools you should write it. A framework sells who owns the next step plus sessions, retries, streaming, human-in-the-loop and evaluation; adopt one when hand-rolling those costs more.'],
    ['LangGraph or CrewAI?', 'Ask who should own the flow: a knowable process surviving crashes and long waits wants LangGraph; work mapping to job titles that non-engineers read wants CrewAI.'],
    ['What does model-first give up?', 'Predictability in path, latency and cost; its partners are tracing and evaluation gates.'],
    ['A LangGraph run crashed mid-process. What survives?', 'The checkpointed state after the last completed super-step; it resumes from there.'],
    ['Two parallel LangGraph nodes wrote the same key and it errored. Why, and the fix?', 'With no merge rule it refuses to guess; add a reducer on that key.'],
    ['When is no framework the right answer?', 'A short loop, one or two tools, a team that owns every line, and dependencies that each need a security review.'],
    ['What breaks with a self-improving agent?', 'Review-then-release: evaluation must be continuous, debugging reads version history, and memory poisoning becomes durable.'],
    ['CrewAI: sequential or hierarchical?', 'Sequential passes work in order cheaply; hierarchical adds a manager that plans and reviews, at extra token cost.'],
    ['What are CrewAI Flows for?', 'Writing the fixed steps as code and fencing the crew into the fuzzy middle.'],
    ['Why must a code-action agent run in a sandbox?', 'It executes code the model wrote, and hostile tool output can reach that code.'],
    ['What must you design in an AG2 group chat?', 'When it stops: a termination condition and a max-round cap.'],
    ['What does GenKit check at the door?', 'Input against its schema before any tokens are spent, and output against its schema before a user sees it.'],
    ['Correct: LangChain, LangSmith, Langflow and Langfuse are competitors.', 'Different layers: build, observe, draw, observe. Langflow and Langfuse are not the LangChain company.'],
    ['What is a Runnable, and why does LCEL exist?', 'A piece with invoke, batch and stream; LCEL joins them by pipes so streaming, batching and parallelism come free.'],
    ['What does the pipe operator do?', 'Builds a RunnableSequence feeding left output into right input; the result is itself a Runnable.'],
    ['Why does a RAG chain need RunnablePassthrough?', 'Retrieval consumes the question; a Passthrough carries it alongside the context so the {question} slot is filled.'],
    ['RunnableParallel or RunnableBranch?', 'Parallel runs all branches; Branch runs the first that matches.'],
    ['Need a custom transformation mid-chain?', 'Wrap the function in RunnableLambda.']
  ]
};
