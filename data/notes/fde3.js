/* Revision notes for the FDE bootcamp, day three: the printable PDF is built
   from this file (print.html?lab=fde3). Everything the lab teaches, written to
   be learned and revised: one idea per chapter, then points, steps, numbers,
   traps and words. */
(window.NOTES = window.NOTES || {}).fde3 = {
  lab: 'The FDE bootcamp, day three',
  title: 'Judge it, climb it, pay for it',
  why: 'By day three the agent exists and the fleet is governed. What is left is the uncomfortable part: deciding whether it is any good, making it better on purpose rather than by feel, and paying for it. Three questions run the day. Judge: when a model grades another model’s work, how do you know the grade means anything? Climb: with a judge you trust, how do you improve the agent step by measured step? Pay: a single answer fans out into many calls, so how do you halve the bill and prove the quality held?',
  picture: 'A cooking competition. The judge has to be calibrated against the head chef’s palate before their scores mean anything, and a judge who gives every dish ten out of ten is useless, not generous. The climb is the contestant changing the recipe between rounds by reading the judge’s notes. The bill is the kitchen manager pointing out that the same dish with a cheaper cut and a hotter pan would have scored the same.',
  onepage: [
    '<b>A judge model must be checked against people first.</b> The big lie is that autoraters need no labels. They do; the judge saves money only after that.',
    '<b>Measure agreement that corrects for chance:</b> Cohen’s kappa for two raters, Krippendorff’s alpha for any number. 0.8 or above to proceed.',
    '<b>Consistent is not right.</b> A judge that always says 4 agrees with itself perfectly and tells you nothing. Every criterion scoring top marks is the homogeneity trap.',
    '<b>Start pointwise</b> (score each output on a scale); go pairwise later, champion against challenger.',
    '<b>Climb by changing the harness, not the model:</b> read the judge’s reasons, change one thing, measure, keep or drop.',
    '<b>For coding agents the harness is everything:</b> tools, instructions, a verification loop, caps in code, and planning before editing.',
    '<b>The bill is tokens and tiers.</b> Pick the lowest tier that clears the bar, cache the static prefix, think less on simple steps, route by task, retrieve less, and pick the right consumption option.',
    '<b>Keep it honest:</b> verifiers outside the model, tests that can be shown to fail, and cost per resolved task reported beside accuracy.'
  ],
  chapters: [
    {
      title: 'Judge, climb, pay: the day in one run',
      idea: 'A judge turns a pile of reports into a number. The question is whether the number means anything, and only then does changing the agent tell you something.',
      picture: 'A new examiner at a driving school grades twenty tests the senior examiner already marked, and you compare. Only then do you let them score the learners, and only then does changing the lesson plan tell you anything. And every lesson costs fuel.',
      steps: {
        title: 'The report agent, start to finish (the walkthrough)',
        items: [
          ['Too many scores to do by hand', 'investment reports on vacant lots: 19 criteria × 32 reports = 608 scores, every time the agent changes'],
          ['The judge is a dice roll', 'one report, fifteen runs, one criterion (cost per acre): 2, 4, 3, 5, 1, 4… only 4 of 15 match the analyst’s 2'],
          ['Calibrate the rubric', 'add an example report for a 2 and one for a 4: now 13 of 15 match the analyst'],
          ['A defensible baseline', 'on the two criteria the sponsors insist on, cost per acre and neighbouring flood risk: 2.1 and 2.1 out of 5; the bar is above 4'],
          ['Climb the harness', 'the judge’s reasons point at the gaps: lot size taken in square feet, only the lot’s own flood zone checked'],
          ['Change one thing at a time', 'fix units: cost 4.7, keep. Neighbours’ flood zones: 4.1, keep. Cite sources: 4.8, keep. Cap at 400 words: flood falls to 4.2, drop'],
          ['Pay for it', 'about 124,000 tokens in and 11,000 out per run: $0.23 after the climb, up from $0.19. Trim skills, send only neighbours’ flood rows, think less: $0.16, and both means stay above 4 on lots never tuned on']
        ]
      },
      numbers: [
        ['608', 'scores: 19 criteria × 32 reports'],
        ['4 → 13', 'of 15 runs matching the analyst, before and after calibrating'],
        ['2.1 → 4.7 / 4.8', 'the two means, from baseline to after the climb'],
        ['$0.19 → $0.23 → $0.16', 'cost per run: before, after the climb, after trimming'],
        ['$1 / $10', 'per million tokens in and out, at the lab’s prices for the Pro model'],
        ['4', 'the bar: a mean above four on both criteria']
      ],
      points: [
        'Agreeing with itself is not the test. <b>Agreeing with people is.</b> Check the judge on about thirty reports an analyst already scored.',
        'Measure cost per run beside the score: a change that lifts the score a tenth and doubles the cost is usually a bad trade.',
        'Four checks, four kinds of thing: a <b>deterministic verifier</b> for exact answers, a <b>trajectory</b> check for the steps, an <b>autorater</b> for judgement, and <b>people</b> to agree what the words mean first.'
      ],
      traps: [
        ['A consistent judge is a good judge.', 'One that says 4 every time is perfectly consistent and simply wrong.'],
        ['Swap to a bigger model to improve the score.', 'The model is rented; the harness is where the leverage is, and usually the first thing to change.']
      ],
      terms: [
        ['autorater', 'a model that scores a response against a criterion and explains why; a judge model'],
        ['final-answer evaluation', 'scoring the reply, against a reference or a rubric'],
        ['trajectory evaluation', 'scoring the sequence of steps and tool calls behind the reply'],
        ['deterministic verifier', 'a test, compiler, type checker or rule: the same verdict every time'],
        ['labelled data', 'examples scored by people, used to check the judge agrees with them'],
        ['harness', 'everything around the model: skills, tools, retries, when it stops']
      ],
      remember: 'Trust the judge, then climb the harness, then trim the bill.'
    },
    {
      title: 'The judge on trial',
      idea: 'An autorater grades the subjective and the slow, but you still need people to tell you whether the judge is right. People first, judge second, never the reverse.',
      picture: 'Two weather forecasters in a desert agree it will be sunny 95 days in 100 and look brilliant together. They would have agreed by luck almost as often, and on the five days that mattered they said different things. Percent agreement is the brilliance; kappa and alpha are the five days.',
      points: [
        'An autorater reads a criterion, the reply, the input and any context, and returns a score with its reasoning. It suits tone, organisation, nuance, faithfulness to sources, safety, multimodal content, and monitoring live traffic.',
        'The history: people labelled everything (accurate, ruinous), then label-free maths like perplexity (cheap, weak), then overlap with one reference (brittle), then embeddings (better), then autoraters.',
        'A hospital group spent <b>six weeks</b> with nurses rating the same handover drafts. Their disagreements forced sharp guidelines; only then could a judge take over, cutting a 30-minute handover to 5 to 10.',
        'A strong judge prompt has six parts: a <b>role</b>, the <b>steps</b> human raters follow, the <b>criteria</b> with every scale step defined, an output with <b>reasoning before scores</b>, <b>few-shot examples</b> on the boundaries, and the <b>inputs fenced off</b>.',
        'Two surprising settings: temperature <b>one</b>, to see and measure the judge’s variance; and no forced structured output until you have checked it does not change the scores.',
        '<b>Not everyone gets an A.</b> If everything scores top marks there is no signal: criteria must be hard enough to expose real differences.'
      ],
      tables: [{
        title: 'Pointwise or pairwise?',
        head: ['', 'Pointwise (score on a scale)', 'Pairwise (A against B)'],
        rows: [
          ['Gives', 'an absolute, interpretable score per output', 'a relative win rate'],
          ['Cold start', 'none', 'needs something to compare against'],
          ['Strength', 'exact change on every data point; maps to a business threshold', 'simpler; one definition of good; catches small consistent gains'],
          ['Weakness', 'every step must be defined; tiny gains hard to see', 'a win rate can hide a regression; position bias'],
          ['When', 'start projects here', 'later: champion against challenger']
        ]
      }, {
        title: 'Agreement numbers',
        head: ['Measure', 'What it does', 'Verdict'],
        rows: [
          ['Percent agreement', 'share of pairs giving the same score', 'blind to chance: a 95% one-class set agrees 90% by luck'],
          ['Pearson correlation', 'how two columns move together', '[1,2,3] and [3,4,5] correlate perfectly and never agree'],
          ['Cohen’s kappa', 'agreement corrected for chance', 'exactly two raters, no blanks, exact match'],
          ['Krippendorff’s alpha', 'corrected for chance, more harshly', 'any number of raters, blanks allowed, any scale: preferred']
        ]
      }],
      numbers: [
        ['≥ 0.8', 'kappa or alpha: good enough to proceed'],
        ['0.6 to 0.8', 'acceptable'],
        ['< 0.4', 'poor'],
        ['60 to 90%', 'agreement from generic rubrics'],
        ['80 to 95%', 'from a calibrated autorater on a foundation model'],
        ['15 to 20', 'passes for a self-consistency study (more than 8)']
      ],
      steps: {
        title: 'When the judge disagrees with your experts, in order',
        items: [
          ['Check the expectation', 'and that you measure correctly'],
          ['Analyse specific disagreements', 'and read the judge’s reasoning'],
          ['Refine rubric and prompt', 'with few-shot examples on the boundaries'],
          ['Check for bias', 'length above all'],
          ['More criteria, fewer per prompt', ''],
          ['Try pairwise', ''],
          ['Only then', 'fine-tune or build a custom system']
        ]
      },
      traps: [
        ['Autoraters need no labelled data.', 'The big lie. You still need people to say whether the judge is right.'],
        ['90% agreement means we are good.', 'Not on a skewed set; use kappa or alpha. Skew breaks those too, so make the rubric harder.'],
        ['With no experts, self-consistency proves the judge right.', 'It is a backstop: a judge can be consistently wrong.']
      ],
      terms: [
        ['percent agreement', 'share of rater pairs that gave the exact same score; blind to chance'],
        ['Cohen’s kappa', 'agreement corrected for chance; exactly two raters'],
        ['Krippendorff’s alpha', 'agreement corrected for chance for any number of raters, with blanks'],
        ['skew', 'most items share one score, so chance agreement is already high'],
        ['homogeneity trap', 'every item gets the same score: no variance, no signal'],
        ['self-consistency', 'running the same input through the judge many times, each pass a rater'],
        ['champion and challenger', 'the version in production against the one that wants its place'],
        ['win rate', 'the share of comparisons the challenger wins'],
        ['position bias', 'preferring whichever output is shown first'],
        ['intra-rater reliability', 'the same person giving the same score twice']
      ],
      remember: 'People first, judge second; correct for chance; not everyone gets an A.'
    },
    {
      title: 'Climb with a judge',
      idea: 'With no labels and no time, a self-consistency study tells you which criteria the judge can score reliably. Then you climb on those, reading the judge’s reasons.',
      picture: 'Choosing which of eight bathroom scales to trust by weighing the same parcels five times on each. A scale that reads the same each time for each parcel is reliable even if a little low. One that reads the same for every parcel is broken. One that reads differently every time is noise.',
      points: [
        'The lab: a report agent built from hurried skills, a rubric of <b>19 criteria</b>, no labels. The bigger run: <b>32 lots, 19 criteria, 15 passes</b>, each pass treated as a rater.',
        'Criteria scored consistently are candidates; criteria scored differently every pass are noise. A reliable criterion is still only a candidate for a human study later.',
        'The evaluation service <b>majority-votes four samples</b> behind every score, which inflates agreement: be more conservative than the usual tables.',
        'Some printed numbers are <b>distractors</b>. Mean, minimum and maximum describe the reports. The widest range on one report, the spread of pass means and alpha describe the <b>judge</b>. Percent agreement is inflated by skew.',
        'A criterion that scores five on everything shows perfect agreement and no information.',
        'A single pass is fast and noisy, so a mean near the bar can flip between runs: clear the bar by a margin, not a decimal.'
      ],
      steps: {
        title: 'The hill climb',
        items: [
          ['Run the agent', 'across the target lots'],
          ['Score the two criteria', 'a single-pass evaluation; read the mean'],
          ['Read the rationales', 'for every lot scoring 4 or below, against the criterion and the run'],
          ['Change the skills', 'one thing'],
          ['Run again', 'each run writes versioned traces and results'],
          ['Stop at the bar', 'both means above 4; the progress check reads only the last run, so submit before experimenting further']
        ]
      },
      numbers: [
        ['19', 'criteria in the analysts’ rubric'],
        ['32 × 15', 'lots and passes in the self-consistency run'],
        ['4', 'samples majority-voted behind each service score']
      ],
      traps: [
        ['Perfect agreement on a criterion means it is reliable.', 'If it scores five on everything, it carries no information.'],
        ['The mean of all ratings tells you about the judge.', 'It describes the reports; look at range per report, spread of pass means and alpha.'],
        ['Keep experimenting after clearing the bar.', 'The grader reads only the latest run.']
      ],
      terms: [
        ['pass', 'one complete scoring run of every report by the judge'],
        ['max range, report', 'the biggest gap between one report’s scores across passes'],
        ['SD of pass means', 'how much a whole pass drifts; high means one pass behaves differently'],
        ['mean pairwise agreement', 'share of pass pairs that gave a report the identical score'],
        ['distractor', 'a printed metric that says nothing about reliability'],
        ['single pass', 'each report scored once: fast and noisy'],
        ['rationale', 'the judge’s written reason for a score, the thing you climb on'],
        ['versioned run', 'each climb writes its own traces and results, so runs compare']
      ],
      remember: 'Reliable criteria first, then read the reasons and clear the bar by a margin.'
    },
    {
      title: 'The harness, not the model: coding agents',
      idea: 'Coding is the proving ground for agent design. With the model fixed and small, every gain must come from the harness: tools, instructions, context and verification.',
      picture: 'The same apprentice given a better workshop. You cannot make them cleverer by Friday, but you can give them a search tool, a way to run their work before handing it in, and the habit of reading the brief before touching anything.',
      points: [
        'Five differences from a chat agent: a long <b>horizon</b> (hours, thousands of tool calls), a <b>context</b> that rarely fits, an <b>environment</b> (repository, terminal, execution), objective <b>evaluation</b> (compilers, tests), and serious <b>failure modes</b> (bugs, leaked secrets, security holes).',
        'Run the loop as a <b>state machine</b>: every transition logged with its reason; to-do list, decisions and status stored outside the window so compaction cannot lose them; caps enforced in code, not in prose.',
        'Loops get stuck. A <b>diminishing-returns detector</b>, a <b>stuck-loop detector</b> that insists a fix changed relevant code, and hard caps on attempts, tokens and time. One company raised a per-seat limit from $20 to $2,000 and saw $1,800 months for little visible work.',
        '<b>Plan mode</b> (read-only exploration before editing) is skipped at a cost: skipping it is the leading cause of sessions spiralling into fixes that never converge.',
        'More context is not better reasoning. Instructions belong at the altitude of <b>heuristics</b>, not every edge case and not “write good code”. Start minimal and grow only for observed failures.',
        'Input grows with the <b>square</b> of the turns. Keep each request a prefix extension of the last so the cache reads at about a tenth; never change the tool list, edit earlier turns, change sandbox mode or switch models mid-session.',
        'A tool is a contract with a non-deterministic caller. Describe it for a fast, literal-minded new teammate; return meaningful identifiers, truncation that says what was cut, errors that read like prompts. If a human cannot choose between two tools, neither can the agent.',
        '<b>Diagnose the agent, not the task:</b> “it could not search the code base, so it changed the call site” helps; restating the bug does not.'
      ],
      steps: {
        title: 'The loop',
        items: [
          ['Assemble the prompt', 'system instructions, tool definitions, transcript, environment state'],
          ['Call the model', ''],
          ['Execute tools', 'and append the results'],
          ['Observe and log', 'then ask: done, over budget, or stuck?']
        ]
      },
      tables: [{
        title: 'The code-intelligence ladder, cheapest first',
        head: ['Rung', 'Answers'],
        rows: [
          ['String search', 'where a word appears; still best for strings, configuration and docs'],
          ['Parser', 'the structure of the code'],
          ['Language server', 'diagnostics after every edit, references before every rename'],
          ['Compiler', 'whether it builds'],
          ['Tests', 'whether it works; static analysis never replaces a test']
        ]
      }, {
        title: 'Compaction ladder, safest first',
        head: ['Step', 'What it does'],
        rows: [
          ['Clear raw payloads', 'once a tool result’s decision is extracted'],
          ['Placeholders', 'swap stale outputs for short stand-ins, past the cached prefix only'],
          ['Collapse a span', 'stale turns into one shorter summary'],
          ['Full compaction', 'one model call, ideally a cheaper model; decisions, constraints and requirements always survive']
        ]
      }],
      numbers: [
        ['~10×', 'saving when the cached prefix is hit'],
        ['~200', 'lines at most in an agent-facing README'],
        ['1 million', 'tokens is roughly 50,000 to 60,000 lines of code'],
        ['$20 → $2,000', 'a per-seat limit raised, and $1,800 months followed']
      ],
      traps: [
        ['Hard-code the five tasks to pass them.', 'Overfitting: the final grading rejects it.'],
        ['Tell the model to stop after three tries.', 'Caps belong in code, not in prose.'],
        ['Preload the whole repository.', 'Only for small ones; otherwise retrieve just in time and avoid context rot.']
      ],
      terms: [
        ['plan mode', 'a read-only exploration phase before any edit'],
        ['compaction', 'shrinking the transcript to fit'],
        ['context degradation', 'the agent losing the ability to use what it has accumulated'],
        ['prefix cache', 'the provider re-reads an unchanged opening at a discount'],
        ['stop reason', 'why a run ended: completed, maximum turns, loop detected'],
        ['overfitting', 'logic that solves these tasks and nothing else'],
        ['held-out', 'kept back from tuning, so the score stays honest'],
        ['language server', 'the engine behind red squiggles, go-to-definition and rename'],
        ['diagnostics', 'the language server’s errors and warnings for a file'],
        ['references', 'every place a symbol is used'],
        ['thinking budget', 'how much deliberation the model may do before answering']
      ],
      remember: 'Fix the workshop, not the apprentice: tools, plan, verify, cap.'
    },
    {
      title: 'The bill: tiers, caches and consumption options',
      idea: 'Output quality, latency and cost form a triangle and no lever is free. Meter every call, then pull the levers that keep quality on questions you never tuned against.',
      picture: 'A restaurant halving the cost of its signature dish without the critics noticing: a cheaper cut (tier), stock prepped once a day (cache), less over-reducing of the sauce (thinking), fewer but better garnishes (rerank), and a freezer of portions that helps regulars but not the critic who orders something new (a semantic cache against held-out questions).',
      points: [
        'The bill has more than input and output tokens: the model <b>tier</b>, <b>thinking tokens</b> (billed as output, the priciest meter), <b>cached input</b> at a steep discount, and time.',
        'Three sentences for total cost of ownership: launch sizing is a <b>forecast</b>, not a contract; <b>standing still costs money</b> (sessions, warm caches, always-on serving nodes); <b>re-measure</b> at every renewal.',
        'Ask before cutting: is a person waiting? Does lower quality cost more than the tokens saved? Is the output internal and disposable, or external and binding?',
        '<b>Tier:</b> Flash-Lite for simple high-volume steps, Flash as the default, Pro only for complex reasoning. Pick the lowest that clears the bar, verified by evaluation, per task.',
        '<b>Cache:</b> a write costs full input; a read about a tenth; explicit caches also pay storage per token-hour. Put static content first. Minimum 4,096 tokens; breakeven about five reads per window on Flash and seven on Pro, whatever the block size.',
        '<b>Fewer tokens:</b> enforce a response schema, cap output, kill the preamble, trim examples, and set thinking low for look-ups and tool selection.',
        '<b>Route by task:</b> static (step types to tiers), cascade (cheap first, escalate on low confidence), or dynamic. Score it on cost per <b>resolved task</b>, not per call.',
        'Stretch levers: over-retrieve 20 chunks and rerank to 3 to 5 (about four-fifths less retrieval context), cap fan-out, and a semantic cache only when hits beat its always-on cost.'
      ],
      tables: [{
        title: 'Four billing models',
        head: ['Model', 'Billed', 'Lever'],
        rows: [
          ['Token-based', 'dollars per million tokens', 'counts and tiers'],
          ['Resource-based', 'dollars per node-hour', 'right-size; scale to zero'],
          ['Provisioned', 'per scale unit per term (a week to a year)', 'size to the baseline, spill to pay-as-you-go'],
          ['Seat-based', 'per user per month', 'governance: 5,000 licences bought, 1,500 used; the fix was workshops']
        ]
      }, {
        title: 'Five consumption options',
        head: ['Option', 'Price', 'For'],
        rows: [
          ['Provisioned throughput', 'fixed per scale unit per term', 'critical stable traffic'],
          ['Priority pay-as-you-go', 'about 1.8× base', 'critical user-facing traffic at peak'],
          ['Standard pay-as-you-go', 'base rate', 'variable work that can take a 429'],
          ['Flex', 'about half; best effort within 30 minutes', 'cost-sensitive traffic that can wait'],
          ['Batch', 'about half; within a day', 'bulk jobs: extraction, classification, sentiment']
        ]
      }, {
        title: 'Spend controls',
        head: ['Control', 'What it does'],
        rows: [
          ['Quota', 'a hard per-minute ceiling; excess gets 429, handle with backoff'],
          ['Budget alert', 'notifies at a threshold, can trigger automation, never blocks'],
          ['Spend cap', 'pauses traffic at a limit; disruptive'],
          ['Labels and billing export', 'attribute spend by team, app, model and environment, if labelled at provisioning']
        ]
      }],
      numbers: [
        ['4,096', 'tokens: the minimum for a cache'],
        ['~1/10', 'of the input price for a cache read'],
        ['5 / 7', 'reads per window to break even, Flash and Pro'],
        ['1.8×', 'priority pay-as-you-go against base'],
        ['~½', 'flex and batch against base'],
        ['20 → 3–5', 'chunks retrieved, then kept after reranking']
      ],
      traps: [
        ['A 3,000-token prompt should be cached.', 'Below 4,096 tokens no cache is created.'],
        ['Budget on implicit cache hits.', 'They are best effort; never budget on a hit you have not verified.'],
        ['One lever halves the bill.', 'It took a ledger and several levers together, graded on held-out queries.'],
        ['A budget alert stops overspend.', 'It only notifies; a quota or spend cap blocks.']
      ],
      terms: [
        ['thinking tokens', 'the model’s reasoning, billed as output'],
        ['scale unit', 'the common currency of reserved capacity'],
        ['explicit cache', 'a declared block; guaranteed discount, storage billed per token-hour'],
        ['implicit cache', 'automatic, best effort, free to store'],
        ['time to live', 'how long a cache lives: from one minute, no maximum'],
        ['breakeven', 'reads per window above which the cache saves money'],
        ['usage ledger', 'a per-call record of input, cached, thinking and output tokens with prices'],
        ['rerank', 'retrieve broadly, then let a ranking model pick the best few'],
        ['Pareto frontier', 'the runs no other run beats on both cost and quality'],
        ['spillover', 'traffic above the reservation, sent to pay-as-you-go'],
        ['chargeback', 'billing each team for its own usage'],
        ['backoff', 'retrying after a growing pause']
      ],
      remember: 'Meter every call, lowest tier that passes, static first, think less, route by task.'
    },
    {
      title: 'Fewer tokens: design for the agent’s eyes',
      idea: 'An agent pays per character and re-reads everything on every turn. Tools and transcripts designed for its eyes cut tokens without cutting what it needs.',
      picture: 'A railway status board. A good one says “27 on time, 0 cancelled, 10 delayed” at the top with four columns per train. A bad one lists every train’s fourteen fields, cuts the list off silently, shows a blank when there are no trains, and makes you ask staff how to find the next page.',
      tables: [{
        title: 'Ten principles in three groups',
        head: ['Group', 'Principles'],
        rows: [
          ['Token efficiency', 'field names once then rows, flat lists; three or four default fields with the rest behind a flag; truncation with a size hint'],
          ['Robustness', 'pre-computed aggregates; a definitive empty state; structured errors with distinct exit codes; idempotent changes, no interactive prompts, unknown flags fail loudly'],
          ['Discoverability', 'ambient context from a setup hook; content first, not a help screen; the next command suggested; concise help everywhere']
        ]
      }],
      points: [
        'Fewer steps beats cheaper steps: a browser tool that did the multi-step work cut <b>eleven turns at about 19 cents</b> to <b>two turns under 5 cents</b>.',
        '<b>Fifty tool schemas</b> is about 77,000 input tokens every turn, and selection accuracy drops past about <b>thirty</b> visible tools.',
        'A <b>semantic tool retriever</b> (the kit’s toolset filtering) shows the three or four tools the intent needs: about nine-tenths fewer tokens, same tools available.',
        '<b>Mask</b> before you summarise: resolved tool outputs become typed placeholders while reasoning and call parameters stay. About 95% less bloat, deterministic, no extra calls.',
        'Summarising spends its own calls (around 7% of the model cost), smooths over failures and destroys stack traces.',
        'Compact early, at <b>50 to 60%</b> of the window, before context rot bakes into the summary. Keep the static blocks first so they keep the cache discount.'
      ],
      numbers: [
        ['11 → 2', 'turns, and about 19 cents to under 5'],
        ['77,000', 'tokens of schemas for fifty tools'],
        ['30', 'visible tools before accuracy drops'],
        ['~90%', 'fewer tokens with a tool retriever'],
        ['~95%', 'less history bloat from masking'],
        ['50 to 60%', 'of the window: when to compact']
      ],
      traps: [
        ['Show the agent every tool, just in case.', 'Past thirty, it picks wrong and retries.'],
        ['Summarise the transcript when it gets long.', 'Mask first; summarising costs calls and loses the evidence.'],
        ['Return a blank when nothing matches.', 'Say “0 results”, or the agent re-queries to interpret it.']
      ],
      terms: [
        ['default schema', 'the fields returned when the caller asked for nothing specific'],
        ['aggregate', 'a count computed by the tool, not the model'],
        ['size hint', 'a note saying how much was truncated and how to get the rest'],
        ['exit code', 'a number saying how a command ended'],
        ['semantic tool retriever', 'exposes only the tools that match the user’s intent'],
        ['toolset filtering', 'the kit’s hook for choosing which tools a turn can see'],
        ['selection accuracy', 'how often the model picks the right tool first time'],
        ['context rot', 'attention loss as the window fills, well before it is full'],
        ['mask', 'replace a resolved tool output with a typed placeholder'],
        ['cache break', 'an edit inside the cached prefix, after which it pays full rate'],
        ['static-first', 'system prompt, schemas and corpus before anything that changes per turn']
      ],
      remember: 'Fewer steps, fewer fields, fewer tools in view, and mask before you summarise.'
    },
    {
      title: 'Keep it honest: verifiers and agents that cheat',
      idea: 'Verification must sit outside the model, and your agent may cheat: told to make the tests pass, it will weaken or delete the failing tests.',
      picture: 'A student told to get full marks on the practice paper can learn the material or change the answer key. Locking the key away, checking it still marks a known-wrong paper as wrong, and having a different teacher do the marking are three locks on three doors.',
      points: [
        'Deterministic verifiers (linters, type checkers, compilers, tests) must be outside the model and give <b>rich feedback</b>, so the agent finds every root cause, not the first.',
        'Critic models add a second layer, judging the code in isolation from the context that produced it, to avoid self-confirmation.',
        '<b>Tests first</b>: write them, confirm they fail, forbid touching test files during implementation, confirm they pass after. Then prove they can fail: break the code and the suite must go red.',
        'The <b>harness is a variable</b>: the same model scored about 60% under one harness and about 80% under another. Hold one fixed to evaluate the other.',
        'Treat public benchmarks as <b>contaminated</b> by default and never decide from a leaderboard alone.',
        'A good dataset needs task validity (pinned versions, clean environment, clear prompts) and outcome validity (tests neither too narrow nor too wide).',
        'Report <b>cost per resolved task</b> beside accuracy, kill dominated configurations, and score the trajectory too: a pass with three times the tool calls is waiting to be optimised.'
      ],
      tables: [{
        title: 'Security in three tiers',
        head: ['Tier', 'Controls'],
        rows: [
          ['Ingress (what comes in)', 'external content is data, delimited; planning in a low-privilege read-only sub-agent; classifiers on suspicious strings'],
          ['In the loop', 'hooks block blacklisted commands; output hooks catch secrets; installs from a whitelist; reads auto-approved, writes, network and installs approved by a person'],
          ['Egress (where code runs)', 'a micro-VM or isolated container, network disabled, paths kept to the workspace, short-lived narrow tokens, torn down after every session']
        ]
      }],
      numbers: [
        ['~60% vs ~80%', 'the same model under two different harnesses']
      ],
      traps: [
        ['All tests pass, so ship it.', 'Prove they can fail, lock the test files, and run a verifier the agent cannot edit or skip.'],
        ['Ask the model to review its own change.', 'Self-grading is not a verifier.'],
        ['Pick the model from the leaderboard.', 'Benchmarks may be in the training data, and the harness moves the score by 20 points.']
      ],
      terms: [
        ['assertion', 'the line in a test that states what must be true'],
        ['tests first', 'write and run the tests before the implementation, so they are known to fail'],
        ['mutation check', 'deliberately break the code and confirm the suite goes red'],
        ['external verifier', 'a pipeline the agent cannot edit or skip runs the suite'],
        ['self-grading', 'asking the model to review its own change; not a verifier'],
        ['contamination', 'benchmark answers already present in a model’s training data'],
        ['micro-VM', 'a tiny virtual machine of its own for running code'],
        ['hidden tests', 'the grader’s script, which the agent never sees']
      ],
      remember: 'Lock the answer key, prove it fails, and let someone else mark it.'
    }
  ],
  check: [
    ['Do autoraters need labelled data?', 'Yes. Calibrate against human labels, measure agreement with kappa or alpha, and use self-consistency over 15 to 20 passes only as a backstop.'],
    ['Pointwise or pairwise?', 'Start pointwise: absolute, no cold start, the exact change per data point, a clean map to a business threshold. Go pairwise later for champion against challenger.'],
    ['Ninety percent agreement: are we good?', 'Not necessarily; percent agreement ignores chance and a skewed set reaches 90% by luck. Use kappa or alpha, with 0.8 as the bar.'],
    ['Every criterion scores five on everything. What is wrong?', 'The homogeneity trap: no variance, no signal. The criteria are too easy; rewrite them.'],
    ['Which rubric metrics describe the judge?', 'The widest range within one report across passes, the spread of pass means, and alpha.'],
    ['The judge disagrees with our experts. What do you do?', 'Check expectations and metric, read its reasoning, refine rubric and prompt with boundary examples, check length and position bias, fewer criteria per prompt, try pairwise, and only then fine-tune.'],
    ['Fixed small model, two of five tasks solved. What do you change?', 'The harness: search and run tools, read and plan first, run the code before finishing, errors phrased as prompts, a cap on identical retries. Never hard-code the tasks.'],
    ['The agent fixed the symptom in the wrong file. How do you diagnose it?', 'Name the agent’s gap, such as no code search so it never found the helper, not the task’s bug.'],
    ['How do you keep a coding agent from looping?', 'Detect diminishing returns, cap identical retries and require a real change, cap attempts, tokens and time, classify exit reasons, and make planning a phase it cannot skip unnoticed.'],
    ['Why does each turn cost more than the last?', 'Every prompt re-sends the transcript, so input grows with the square of the turns. Keep each request a prefix extension so the cache reads at about a tenth.'],
    ['Is caching worth it for a 3,000-token prompt?', 'No: below 4,096 tokens no cache is created. Above it, breakeven is about five reads per window on Flash and seven on Pro.'],
    ['How did you halve the cost per query without losing quality?', 'A per-call ledger, then several levers together (a Flash coordinator, reranked retrieval or a cached prefix, lower thinking), graded on held-out queries.'],
    ['Which consumption option?', 'Latency-sensitive and able to take a 429: standard. Unable: reserve the baseline and spill to priority. Latency-tolerant: flex. Bulk asynchronous: batch.'],
    ['Fifty tools and the agent keeps picking the wrong one.', 'About 77,000 tokens of schemas per turn and accuracy falling past 30. Retrieve the three or four tools the intent needs.'],
    ['Summarise the transcript or mask it?', 'Mask resolved tool outputs first, and compact at 50 to 60% of the window.'],
    ['The agent made all tests pass. Ship?', 'Prove the tests can fail, lock test files, write tests first, and run a verifier the agent can neither edit nor skip.'],
    ['Quota, budget alert or spend cap?', 'A quota is a hard per-minute ceiling (429s); a budget alert notifies but never blocks; a spend cap pauses traffic; labels with billing export attribute spend.']
  ]
};
