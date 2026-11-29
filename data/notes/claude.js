/* Revision notes for the Claude lab: the printable PDF is built from this file
   (print.html?lab=claude). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).claude = {
  lab: 'Claude',
  title: 'A brilliant new colleague, and how to work with one',
  why: 'Claude is an AI model that reads, writes and uses the tools you hand it. People meet it three ways: a chat app, Claude Code inside a software project, and the API that programmers build into their own products. Whichever door you use, four habits decide whether it goes well. One small shop’s team of three uses all three doors in one month.',
  picture: 'A brilliant new colleague on their first day: fast, well read and willing, with <b>no memory</b> of your company, your customers or what you agreed yesterday. What you get back depends on three things you control: the <b>brief</b> you give, the <b>tools and keys</b> you hand over, and whether somebody <b>checks the work</b> before it goes out. Most disappointments with AI are one of those three, not the model.',
  onepage: [
    '<b>Four habits (the 4D framework):</b> delegation, description, discernment, diligence. Decide who does what, say what you want, judge what comes back, own what you send.',
    '<b>Description</b> has three parts (product, process, performance), and nothing replaces the facts the model was never given.',
    '<b>Discernment</b> judges the product, the process and the performance. A confident tone is not evidence.',
    '<b>Claude Code</b> works inside a project in a loop: gather context, take action, check the result. Everything lands in one context window, so look after it.',
    'A memory-file line is a <b>request</b>; a hook or a permission rule is a <b>guarantee</b>.',
    'The <b>API remembers nothing</b>: your code resends the whole conversation each call. Caching the unchanging start cuts the bill without forgetting anything.',
    'With tools, <b>Claude asks and your code runs</b>: read the stop reason first (tool_use, then tool_result, then end_turn).',
    '<b>Start with one good call.</b> Use a workflow when you can draw the steps beforehand, an agent when the next step depends on what the last one found.',
    'Context is a <b>budget</b>; MCP connects tools, resources and prompts once for every app.',
    'Trust comes from an <b>evaluation set</b>, limits written in code, and a person at every irreversible step.'
  ],
  chapters: [
    {
      title: 'One model, three doors, four habits',
      idea: 'The same model sits behind a chat app, a coding agent and an API. The habits you bring decide the result more than the door you choose.',
      tables: [{
        title: 'The three doors',
        head: ['Door', 'What it is', 'Used here for', 'What you bring'],
        rows: [
          ['Chat app', 'a conversation in a browser or on a phone: type, attach files, read the reply', 'the team lead writing the returns policy page', 'a clear brief and a careful read'],
          ['Claude Code', 'an agent inside a software project: reads code, edits files, runs commands, asking as it goes', 'the developer adding a discount code box', 'project notes, permissions and a review of every change'],
          ['The API', 'your own software sends a request and gets a reply, with no chat window', 'the architect building a support assistant that may refund up to $50 with approval', 'instructions, tools, limits and tests']
        ]
      }],
      steps: {
        title: 'One returns page through the four habits (the walkthrough)',
        items: [
          ['The job', 'about 250 words for customers under four headings. Claude has never heard of this shop.'],
          ['Delegation', 'Claude drafts and tidies; the team lead supplies the four rules and decides what is fair.'],
          ['A bare request', '"Write a returns policy page" gives seven faults: an invented 14-day window, free returns on everything, 900 words of legal language. 8 rounds, about 32 minutes.'],
          ['The facts first', 'Returns within 30 days of delivery; refunds within 5 working days; sale items exchanged, not refunded; return postage paid only if faulty. Faults 7 to 5.'],
          ['Product, process, performance', 'the page, use only the rules and list assumptions, be brief and flag clashes, plus a line to match for voice. Nine minutes of briefing: 1 fault, 2 rounds, 17 minutes.'],
          ['Discernment', 'Read all nine lines: four on the page, two in Claude’s note, three from the conversation. Six faults: two product, two process, two performance.'],
          ['Diligence', 'Lines fixed, every sentence checked, and the page goes live with the team lead’s name on it.']
        ]
      },
      numbers: [
        ['7 → 1', 'first-draft faults, bare request against full brief'],
        ['8 → 2', 'rounds of correction'],
        ['32 → 17', 'minutes to a page that looks right'],
        ['9 min', 'of briefing that saved six rounds'],
        ['6 of 6', 'faults that go out if nobody reads closely']
      ],
      traps: [
        ['A good enough brief prevents every fault.', 'One survives every brief: "5 days" for "5 working days". Only reading finds it.'],
        ['The model will tell you what it assumed.', 'Its note claimed it assumed nothing and checked the live site, which a chat cannot open.']
      ],
      terms: [
        ['Claude Code', 'Claude working inside a software project: reads the code, edits files, runs commands'],
        ['API', 'a way for one program to ask another to do something'],
        ['automation', 'AI carries out a task you specified, and you check it'],
        ['augmentation', 'you and AI think a problem through together'],
        ['agency', 'AI acting for you later, inside instructions, tools and limits chosen in advance'],
        ['rework', 'rounds spent correcting a draft a better brief would have got right']
      ],
      remember: 'Brief it, hand it the right keys, and read the work before it goes out.'
    },
    {
      title: 'The four habits, three parts each',
      idea: 'The 4D framework is what a good manager does with any capable new colleague, written down for a colleague who happens to be software.',
      picture: 'Signing a letter your assistant drafted. You chose the assistant, you do not pretend you typed it, and once your signature is on it, a mistake in it is your mistake.',
      tables: [{
        title: 'The 4D framework',
        head: ['Habit', 'The question', 'Its three parts'],
        rows: [
          ['Delegation', 'who should do which part?', 'know your goal; know the tool, what it can and cannot do; split the work sensibly'],
          ['Description', 'have I said what I want?', 'the product (what the result is); the process (how to go about it); the performance (how the AI should behave with you)'],
          ['Discernment', 'is what came back any good?', 'the product (accurate, fitting, complete?); the process (sound reasoning, no skipped step?); the performance (useful to work with?)'],
          ['Diligence', 'am I prepared to own this?', 'creation (choose tools and ways of working with care); transparency (be honest about AI’s part); deployment (check and vouch for what carries your name)']
        ]
      }],
      points: [
        'Choosing between <b>automation, augmentation and agency</b>, or choosing none, is delegation.',
        'Description and discernment are a <b>loop</b>: describe, judge, describe better. The first draft tells you what your brief left out. A good second message is usually worth more than a perfect first one.',
        'Delegation comes before the loop and diligence after it, which is why both are easy to forget.',
        'A <b>product fault</b> is fixed in the work; a <b>process or performance fault</b> is fixed in the brief, or the next piece goes wrong the same way.',
        'When something goes wrong it is usually one of four: the wrong job, a vague brief, nobody read the work, or nobody owned it once it went out.'
      ],
      traps: [
        ['A confident draft is a correct draft.', 'A confident tone is not evidence. Check it against what you know.'],
        ['The tool is answerable for its output.', 'A tool cannot be answerable. Whoever sends the work out vouches for it.']
      ],
      terms: [
        ['delegation', 'deciding what you do, what you do together, and what you hand over'],
        ['description', 'saying what you want: product, process and performance'],
        ['discernment', 'judging what comes back: product, process and performance'],
        ['diligence', 'owning the result: creation, transparency, deployment']
      ],
      remember: 'Delegate, then describe and discern in a loop, then put your name on it.'
    },
    {
      title: 'Claude Code: an agent where the code lives',
      idea: 'A chat app can tell you how to change your code; Claude Code makes the change, in a loop of gather context, take action, check the result, asking permission before anything that changes the project.',
      picture: 'A new colleague working at one desk. Every file opened, every printout and every side question lands on the desk and stays. By late morning the note that mattered is under the pile; the sticky note on the monitor is never swept away.',
      tables: [{
        title: 'The parts, each named by the problem it solves',
        head: ['Part', 'Problem it solves', 'Example'],
        rows: [
          ['Memory file, CLAUDE.md', 'every session starts knowing nothing; this is loaded at the start of every session', '"A discount applies once, before postage. Money is whole cents."'],
          ['Permissions and settings', 'asking before everything is slow: rules for what it may do, must ask about, may never do', 'may run the tests freely; may never read the file of payment keys'],
          ['Plan mode', 'a wrong start wastes an hour: it reads and proposes, changing nothing until you agree', 'the plan lists the two files it will touch'],
          ['Slash commands and skills', 'a routine explained every week: a skill is a packaged routine loaded only when relevant', 'the twelve-step release routine as one command'],
          ['Subagents', 'a big search fills the window: a helper with its own window returns a summary', '"find every place a total is worked out" comes back as six lines'],
          ['Hooks', 'some things must happen every time: your own script at a fixed moment', 'the formatter after every edit'],
          ['MCP servers', 'the work needs something outside the project', 'reading the bug report from the issue tracker'],
          ['Running with no person', 'jobs nobody watches: a prompt on the command line, a result, a stop', 'reviewing each pull request overnight'],
          ['/clear and /compact', 'the window fills: clear empties it, compact swaps it for a summary', 'clear after a side question; compact once a long test log is not needed']
        ]
      }],
      steps: {
        title: 'One morning in one context window (the walkthrough)',
        items: [
          ['Start-up: 12%', 'its own instructions, tool descriptions and CLAUDE.md load first.'],
          ['A side question: 28%', 'why is the footer out of line? 16% that stays, though finished.'],
          ['Gather context: 50%', 'a search through forty files adds 22%.'],
          ['Read and plan: 59%', 'the checkout and cart files, in plan mode.'],
          ['Take action: 65%', 'it asks first, edits, and a hook runs the formatter.'],
          ['Check: 83%', '313 tests run (an allow rule, so no question); one fails, 90.00 expected, 81.00 got. The log adds 18%.'],
          ['A full window', 'the once-only rule is lost; the first fix is wrong; at 90% the session compacts itself (78% to 16%). Ends at 38%, the hard way.'],
          ['The same morning, looked after', '/clear after the footer question (28% to 12%), the search given to a subagent (2%, not 22%). Peak 57%, the fix right first time.']
        ]
      },
      points: [
        'A line in the memory file or a prompt is a <b>request</b>: nearly always followed, and in a long session it can slip.',
        'A <b>hook</b> or a <b>permission rule</b> is a guarantee, enforced by the program. Preferences go in the memory file; what must always happen in a hook; what must never happen in a deny rule.',
        'Plan for big changes: moving a line on paper is free, moving a wall is not. A dripping tap needs no drawing.'
      ],
      numbers: [
        ['12%', 'of the window in use before you type'],
        ['90% vs 57%', 'fullest point, careless against looked-after'],
        ['2 vs 1', 'tries at the same fix'],
        ['22% → 2%', 'the search, done by a subagent']
      ],
      traps: [
        ['A finished side question is gone.', 'Nothing leaves the window by itself until you clear it.'],
        ['Write the critical rule in CLAUDE.md.', 'That is a request. Make it a hook or a deny rule.']
      ],
      terms: [
        ['memory file', 'CLAUDE.md: project notes loaded at the start of every session'],
        ['context window', 'everything the model can see at once'],
        ['plan mode', 'reads and proposes, changing nothing until you agree'],
        ['skill', 'a packaged routine loaded only when the task calls for it'],
        ['subagent', 'a helper with its own context window that returns a summary'],
        ['hook', 'your own script run at a fixed moment, every time'],
        ['allow rule', 'a setting that saves a permission question'],
        ['deny rule', 'a setting that is a wall'],
        ['MCP', 'Model Context Protocol: an open standard connecting AI apps to outside tools and data'],
        ['commit', 'a saved, named change in the project’s history']
      ],
      remember: 'Clear between jobs, give heavy reading to a subagent, and make the must-dos code.'
    },
    {
      title: 'The API: Claude inside your own software',
      idea: 'Your software sends a request and gets a reply. The API remembers nothing between calls: your code keeps the conversation and sends all of it every time.',
      picture: 'A help line where a different person answers every time and nobody keeps notes. You read out the whole story before each question, so the call gets longer each time; if the opening never changes, the line can keep a recording and charge less to hear it again.',
      tables: [{
        title: 'Seven ideas',
        head: ['Idea', 'What it is', 'Why it matters'],
        rows: [
          ['Blocks and stop reason', 'a reply is a list of blocks (text, or a tool request) plus one word saying why it stopped', 'read the stop reason first: it says what to do next'],
          ['Tools', 'you describe functions; Claude asks; your code runs them and sends results back', 'the model never touches your systems, so your code holds the limits'],
          ['Structured output', 'a schema, the exact shape you want back', 'another program can read it without guessing'],
          ['Streaming', 'the reply arrives piece by piece', 'people see words at once; long replies do not time out'],
          ['Prompt caching', 'mark the unchanging start with cache_control', 'repeats within minutes cost about a tenth; one changed character early on breaks it'],
          ['Batches', 'non-urgent work as one lot, answered within a day', 'about half the price; wrong for a waiting customer'],
          ['Thinking', 'room to reason before answering, billed as output', 'worth it for hard problems, wasted on sorting emails']
        ]
      }],
      steps: {
        title: '"Where is order 4417?" (the walkthrough)',
        items: [
          ['The request', 'model, max_tokens 500, system prompt, tools, messages: 1,820 tokens, of which only 20 are the question.'],
          ['The reply asks', '"Let me look that up" plus a tool_use block for look_up_order; stop reason tool_use; 1,820 in, 46 out.'],
          ['Your code runs it', 'the real lookup; the result goes back as a tool_result block.'],
          ['The answer', '"It left the warehouse on Tuesday and is due on Thursday"; stop reason end_turn.'],
          ['Four more turns', 'the customer typed 105 tokens; the code sent 11,315, mostly the same 1,800-token start five times.'],
          ['Send less?', 'only the new message: 9,105 tokens, and 3 of 5 answers fail ("Which order do you mean?").'],
          ['Cache instead', 'the 1,800-token start written once at a quarter extra, then read at about a tenth: billed as 5,285, 53% off, nothing forgotten.'],
          ['The $50 cap', 'a talked-into $400 refund is refused inside the refund tool’s own code; a person approves any refund that is allowed.']
        ]
      },
      points: [
        'Stop reasons to know: <b>tool_use</b> (run the tool), <b>end_turn</b> (finished), <b>max_tokens</b> (cut off mid-reply), <b>stop_sequence</b> (hit your marker), <b>refusal</b> (declined).',
        'The commonest bug in a first assistant is treating every reply as a finished answer.',
        'What your code trims is what Claude no longer knows: keep the facts later turns lean on, or a short note of them.'
      ],
      numbers: [
        ['1,820', 'tokens in one request; 1,800 never change'],
        ['105 vs 11,315', 'tokens typed against tokens sent over five turns'],
        ['53%', 'off the bill with caching'],
        ['~1/10', 'price of a cached read'],
        ['~1/2', 'price of a batch'],
        ['$50', 'refund cap, inside the tool']
      ],
      traps: [
        ['"Never refund more than $50" in the system prompt is enough.', 'It is a request. The same limit inside the tool is a wall.'],
        ['Send only the new message to save money.', 'Claude then forgets which order the customer meant. Cache instead.']
      ],
      terms: [
        ['Messages API', 'the API that takes a request and returns a reply'],
        ['system', 'the request line holding standing instructions'],
        ['messages', 'the request line holding the conversation so far'],
        ['tools', 'the request line listing functions Claude may ask your code to run'],
        ['max_tokens', 'the limit on the reply’s length'],
        ['stop reason', 'the word saying why a reply ended'],
        ['tool_result', 'the block your code sends back with what a tool returned'],
        ['schema', 'a description of the exact shape you want back'],
        ['cache_control', 'the marker that says everything up to here is the same as last time'],
        ['token', 'the unit text is counted and billed in'],
        ['loop', 'your code that keeps sending requests until Claude has finished']
      ],
      remember: 'Your code remembers, your code runs the tools, your code holds the limits.'
    },
    {
      title: 'Patterns: start with one good call',
      idea: 'Workflows are steps your code fixes in advance; agents choose their own next step. Start with one good call and add structure only when you can measure that it helps.',
      picture: 'Organising office work: one person at a desk, a line of desks, a receptionist sending visitors to rooms, several people at once, a manager handing out parts, a writer and an editor. You would not convene a committee to post a letter.',
      tables: [{
        title: 'The shapes',
        head: ['Shape', 'What it is', 'Example', 'The catch'],
        rows: [
          ['One call', 'a single request with a good prompt', 'product notes into a three-line description', 'none: begin here'],
          ['Prompt chaining', 'fixed steps in a row, a check between', 'write the returns page, check it, translate it', 'slower; an early mistake is carried forward'],
          ['Routing', 'a first call sorts; each kind gets its own instructions', 'order questions, refunds, supplier invoices', 'a wrong sort, the wrong specialist'],
          ['Parallelisation', 'independent pieces at once, or one job run several times and compared', 'five checks on one listing at once', 'several calls’ cost for one answer'],
          ['Orchestrator and workers', 'a lead splits the job as it goes and joins the results', '"make gift wrapping an option"', 'the split can be wrong; cost hard to predict'],
          ['Evaluator and optimiser', 'one writes, a second judges against criteria, repeat', 'a welcome email polished to five standards', 'needs real criteria, or they just agree'],
          ['An agent', 'plans, uses tools, reads results, decides the next step in a loop', '"where is 4417, and can I change the address?"', 'least predictable: needs limits, tests and a stopping rule']
        ]
      }],
      points: [
        '<b>The test:</b> could you draw the steps on a whiteboard before the job starts? Then it is a workflow and your code holds the steps. Does the next step depend on what the last found? Then it needs an agent.',
        'Many good systems are a <b>workflow with one agent step</b> in the middle.',
        '<b>Several agents</b> earn their cost when the work is broad, splits into independent parts and would overflow one window. Each worker loads its own background, so it costs several times the tokens; for small jobs or parts that must agree, use one agent.',
        'Most features built as a team of agents would have worked as <b>one call with a better brief</b>.'
      ],
      terms: [
        ['workflow', 'steps your code fixes in advance'],
        ['agent', 'a model choosing its own next step, in a loop, with tools'],
        ['chaining', 'fixed steps, each working on the last one’s output'],
        ['routing', 'a first call sorts the input to the right instructions'],
        ['parallelisation', 'pieces run at once, or one job run several times and compared'],
        ['orchestrator', 'a lead model that splits a job and joins the results'],
        ['evaluator', 'the judge in the evaluator and optimiser shape'],
        ['worker', 'an agent with one part of the job and a fresh window'],
        ['overflow', 'more to read than one window holds']
      ],
      remember: 'One good call first; a workflow if you can draw it; an agent only if you cannot.'
    },
    {
      title: 'Tools and context: what it can do, what it can see',
      idea: 'The model never runs a tool: it reads the name and description and asks. The description is its whole understanding, and the context window is a budget everything shares.',
      picture: 'Packing a rucksack for a day’s walk. Pack the whole house "to be safe" and you cannot lift it or find the map; pack nothing and you are stuck at the first stream. Carry the map, and know where the shop is for the rest.',
      tables: [{
        title: 'What an MCP server offers',
        head: ['Offers', 'What it is', 'Who decides to use it', 'Example'],
        rows: [
          ['Tools', 'actions the model may call', 'the model, while it works', 'look up an order; issue a refund'],
          ['Resources', 'data the app loads for the model to read', 'the app, or the person', 'the returns policy; the catalogue'],
          ['Prompts', 'ready-made templates', 'a person, from a menu', '"draft a refund apology"']
        ]
      }],
      points: [
        '<b>MCP</b> is an open standard: build a connection once and any app that speaks MCP can use it. Roles: the <b>host</b> (the app a person uses), a <b>client</b> per connection inside it, and a <b>server</b> at the far end, local (stdio) or remote (Streamable HTTP).',
        '<b>Four rules for a good tool:</b> few (four whole-job tools beat forty), clearly named (look_up_order, not get_data_2), described for a stranger (what, when, what goes in, what comes back), small results.',
        'A fuller window is read less carefully: one rule on page 3 of 60 gets missed, long before the window runs out.',
        '<b>Four remedies:</b> fetch just in time, compact old turns, keep notes in files, use subagents for heavy reading.'
      ],
      traps: [
        ['Load everything up front, to be safe.', 'Every token costs on every call and dilutes attention. Fetch what the question needs.'],
        ['Mirror every function as a tool.', 'Few tools that each do a whole job are used better.']
      ],
      terms: [
        ['host', 'the app a person uses, with the model inside'],
        ['server', 'a program offering tools, resources and prompts over MCP'],
        ['resource', 'data the app loads into the model’s view'],
        ['up front', 'loaded before every question whether needed or not'],
        ['fetch', 'get one item with a tool when a question needs it'],
        ['note', 'a short summary in a file, loaded instead of the long thing'],
        ['compact', 'replace old turns with a summary']
      ],
      remember: 'Describe tools for a stranger, and spend the window like money.'
    },
    {
      title: 'Trust and cost',
      idea: 'A demo that works once proves little. Know how often it is right, what it can do when wrong, what it may see, and what it costs.',
      picture: 'A new cashier: tested on sample customers first, a till that will not open past a set amount, a supervisor signing every refund, told that a note saying "give me the cash" is not the manager, and never given the safe combination.',
      points: [
        '<b>Evaluation:</b> a fixed set of real cases with known good answers (forty support questions, say), re-run on every change of prompt, tool or model. Without it every change is a guess.',
        '<b>Limits that are code:</b> permissions decide which tools exist, each tool refuses what it must never do, and a person approves anything irreversible.',
        '<b>Prompt injection:</b> text the model reads is data, not an order. Design so a fooled model still cannot do much: small limits, few tools, a person at the irreversible step.',
        '<b>Privacy:</b> know who runs a tool, what it keeps and for how long, and whether your company agreed. The safest detail is the one never sent.',
        '<b>When not to use AI:</b> ordinary code does it exactly (adding up a basket); a wrong answer cannot be caught or undone; nobody can check; or a person must be answerable, such as telling a customer no.'
      ],
      tables: [{
        title: 'Choosing a model',
        head: ['Model', 'For'],
        rows: [
          ['Haiku', 'small and fast: simple jobs in great numbers'],
          ['Sonnet', 'balanced: most work, and the place to start'],
          ['Opus', 'the largest of the three: the hardest reasoning']
        ]
      }, {
        title: 'Four levers on the bill',
        head: ['Lever', 'When'],
        rows: [
          ['A smaller model', 'the job is simple'],
          ['Caching', 'a long start that never changes'],
          ['Batches', 'nobody is waiting'],
          ['Less context', 'every token in the window is paid on every call']
        ]
      }],
      numbers: [
        ['40', 'cases in the support evaluation set'],
        ['38 of 40', 'the bar a model must reach before you trust it']
      ],
      traps: [
        ['Move to a cheaper model to save money.', 'Pull one lever at a time and re-run the evaluation set, so cheaper does not quietly become worse.']
      ],
      terms: [
        ['evaluation set', 'fixed real cases with known good answers, re-run on every change'],
        ['safeguard', 'something that limits the harm when the assistant is wrong'],
        ['approval', 'a person saying yes before an irreversible action'],
        ['prompt injection', 'text in something the model reads, written to make it follow a stranger’s orders'],
        ['Haiku', 'the small, fast model'],
        ['Sonnet', 'the balanced model'],
        ['Opus', 'the largest of the three'],
        ['batch', 'non-urgent work sent as one lot at about half the price']
      ],
      remember: 'Measure it, cap it in code, keep a person at the point of no return.'
    }
  ],
  check: [
    ['What is the 4D framework?', 'Four habits for working with AI: delegation, description, discernment and diligence. Decide who does what, say what you want, judge what comes back, own what you send.'],
    ['Automation, augmentation or agency?', 'AI doing a task you specify; thinking it through together; AI set up to act for you later. The more it acts without you, the more its limits must be code.'],
    ['Your prompt gives poor results. What do you change first?', 'Describe the product, the process and the performance, give it the facts it cannot know, and treat the first draft as feedback on the brief.'],
    ['How do you check what an AI hands back?', 'Judge the product, the process and the performance. A confident tone is not evidence.'],
    ['What is Claude Code, and what is its loop?', 'An agent inside a software project that reads, edits, runs commands and tests, asking permission. Gather context, take action, check the result.'],
    ['Where do you put a rule Claude Code must always follow?', 'In a hook or a permission rule. A memory-file line is a request; a hook always runs and a deny rule cannot be argued with.'],
    ['The session is long and losing the thread. What now?', 'Clear between unrelated tasks, compact when you need the thread not the detail, hand big searches to a subagent. The memory file reloads after each.'],
    ['Does the API remember your conversation?', 'No. Your code resends it every time, so long chats cost more per turn, and caching the unchanging start pays off almost at once.'],
    ['How does tool use work?', 'You describe functions, Claude asks for one (stop reason tool_use), your code runs it and sends a tool_result back, and the loop ends at end_turn.'],
    ['How do you get output a program can read?', 'Ask for a fixed shape with a schema and check the stop reason first. A reply cut off at max_tokens fits no shape; a refusal is not data.'],
    ['Workflow or agent?', 'A workflow is steps your code fixes; an agent chooses its next step. Start with one good call; prefer a workflow whenever you can draw the steps.'],
    ['Name the common workflow shapes.', 'Prompt chaining, routing, parallelisation, orchestrator with workers, evaluator with optimiser.'],
    ['When are several agents worth it?', 'When work is broad, splits into independent parts and would overflow one window. Not for small jobs or parts that must agree.'],
    ['What makes a good tool?', 'A clear name, a description written for a stranger, a small result; few tools that each do a whole job.'],
    ['What is MCP?', 'An open standard plugging tools and data into AI apps once for all apps. A server offers tools the model calls, resources the app loads and prompts a person picks.'],
    ['How do you manage context?', 'As a budget: load as little as the question needs, fetch just in time, compact, keep notes in files, use subagents.'],
    ['How do you make an AI feature safe?', 'Limits in code: permissions, a cap inside the tool, approval before anything irreversible. Assume it can be fooled and make that survivable.'],
    ['Which model, and how do you cut the bill?', 'Start balanced (Sonnet) and move on evaluation evidence. Levers: smaller model, caching, batches, less context, one at a time with the set re-run.']
  ]
};
