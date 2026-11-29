/* Revision notes for the evaluation lab: the printable PDF is built from this file
   (print.html?lab=evals). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).evals = {
  lab: 'How do you know it got better?',
  title: 'Measuring agents, and improving them on purpose',
  why: 'A test either passes or fails. An agent gives a different answer every time, so "it works" stops being something you assert and becomes something you measure. These notes cover how to score an agent, which cases to score it on, how to check the scorer, and the disciplined loop that turns scores into improvement: diagnose, change one thing, measure, keep it or throw it away.',
  picture: 'Ordinary software is a vending machine: press B4, get the same crisps every time, so a test is true or false. An agent is a competent colleague: ask twice and you get two different sentences, both fine; ask a hundred times and a few are poor. The question becomes how good, how often, and is it better than last week.',
  onepage: [
    '<b>Quality is a spread,</b> so you need four things: a way to score, a set of cases, a check that scores match people, and a loop that turns scores into changes.',
    '<b>One run proves nothing.</b> Run each case several times, average, and look at the spread.',
    '<b>Three scorers:</b> code for anything checkable, people to set the standard, a calibrated judge model to apply it at volume. Humans first.',
    '<b>The rubric is where "good" lives.</b> Noisy numbers mean suspect the rubric first, not the agent.',
    '<b>Grade the trajectory,</b> not just the answer, and grade whole sessions for failures that compound across turns.',
    '<b>Offline</b> asks whether a change helped on cases you chose; <b>online</b> asks whether real traffic is still fine. Neither replaces the other.',
    '<b>Hill climbing:</b> metric, baseline, diagnose, pick the layer, change one thing, re-run the same suite, compare every metric, keep or revert.',
    '<b>Quality, cost, latency:</b> pick deliberately, measure p99, cap agent steps. A model upgrade is a big hill-climbing step. Tie every metric to money.'
  ],
  chapters: [
    {
      title: 'Start here: from pass or fail to how good, how often',
      idea: 'An agent has no single correct output to compare against, so evaluation is a measurement of a spread, inside a loop that only pays off when it goes round more than once.',
      picture: 'Deciding whether a new recipe is better by cooking it once tells you about that evening. Cook both five times for the same panel and you learn about the recipes.',
      points: [
        'Run the identical question many times and the answers vary around a <b>true mean</b>; one run is one sample, like one coin toss.',
        'The <b>Quality Flywheel</b>: Evaluate, Analyse (find out why), Optimise (change something), evaluate again. Skipping Analyse is the commonest way to make confident changes that do nothing.',
        'Public benchmarks mislead: <b>data leakage</b> (the answers were likely in the training data) and they <b>test the wrong thing</b> (nobody’s benchmark has your tone, policies or edge cases).',
        'So the first real deliverable is a <b>set of your own cases</b>, which outlives several model replacements.'
      ],
      steps: {
        title: 'Is the new version better? (the walkthrough)',
        items: [
          ['A fixed ruler', 'Twenty test cases with known good answers; run the baseline and the candidate.'],
          ['A judge with a rubric', 'A judge model scores each answer 1 to 5; a 5 answers the question, cites the policy and says nothing untrue.'],
          ['One run misleads', 'Old 0.70, new 0.58. It looks worse, but one run is one noisy sample.'],
          ['Check the judge', 'It agrees with a person on 27 of 30 already-scored answers, so its scores mean something.'],
          ['Five runs each', 'Old 0.71, new 0.78, and the gap holds from run three onwards. Run one was the outlier.'],
          ['Close the loop', 'The new version becomes the baseline: read its worst cases, change one thing, run five times, keep or drop.'],
          ['The test set is not the world', 'The baseline scores 0.78 on test cases, 0.74 on live traffic. Add surprising live questions to the set.']
        ]
      },
      numbers: [['27 / 30', 'judge agreement with a person'], ['0.71 → 0.78', 'old against new after five runs each'], ['0.78 vs 0.74', 'test set against live conversations']],
      traps: [
        ['One run says the new prompt is worse, so drop it.', 'One run is a coin toss; average several and the improvement appears.'],
        ['The model tops the leaderboard, so it suits us.', 'It is good at the leaderboard; build your own cases.'],
        ['A good average means no problems.', 'Look at the spread: 0.78 on average with 0.3 on one case is a failure to read.']
      ],
      terms: [
        ['baseline', 'the current version you compare against'],
        ['candidate', 'the changed version being tested'],
        ['spread', 'how much answers to the same question differ; usually measured as standard deviation'],
        ['true mean', 'the score the system would average if run forever'],
        ['Quality Flywheel', 'the loop evaluate, analyse, optimise, evaluate again'],
        ['data leakage', 'benchmark answers present in the training data, so scores mislead']
      ],
      remember: 'One run is a coin toss: fixed cases, a checked judge, several runs, then loop.'
    },
    {
      title: 'Metrics and methods: three ways to score',
      idea: 'Score with a ruler (code), with people, or with a model. People set the standard, the judge model applies it at scale once proved, and code catches what is objectively broken.',
      picture: 'Marking an essay by counting words shared with the marking guide: a pupil who says the same thing in their own words scores badly, and one who copies your vocabulary into gibberish scores well.',
      tables: [{
        title: 'Three scorers',
        head: ['', 'Deterministic metrics', 'Human raters', 'Autoraters (judge model)'],
        rows: [
          ['What', 'code: exact match, valid JSON, latency, cost, a regex', 'people scoring against a rubric', 'a model scoring against the same rubric'],
          ['Cost', 'free, instant', 'expensive, slow: the binding constraint', 'cheap enough for thousands of cases'],
          ['Good at', 'anything with one right answer', 'judgement, tone, satisfaction', 'applying a standard people agreed, at volume'],
          ['Fails at', 'open-ended text', 'scale, consistency without a rubric', 'anything never calibrated: confident and wrong'],
          ['Use for', 'guardrails and regressions', 'setting the standard, re-checking the judge', 'everyday running of the suite']
        ]
      }, {
        title: 'Absolute or side-by-side',
        head: ['', 'Absolute (score 1 to 5)', 'Side-by-side (which is better)'],
        rows: [
          ['Measures', 'inherent quality of one output', 'preference between two'],
          ['Data', 'reusable next month: tracking, calibration, training', 'expires when either changes'],
          ['Use when', '"is this good enough to ship?"', '"did this change help?"'],
          ['Costs', 'a rubric two people agree on', 'the absolute reading']
        ]
      }, {
        title: 'Behaviour signals from traces',
        head: ['Signal', 'A spike means'],
        rows: [
          ['Tool invocations per trajectory', 'the loop detector: the same tool called over and over without progress'],
          ['Time to first token', 'perceived responsiveness, nearly independent of total time'],
          ['Total turns per session', 'the agent talking rather than resolving'],
          ['Token usage per trajectory', 'cost, and context bloat as the prompt grows each step'],
          ['Modality distribution', 'real usage drifting away from your eval set']
        ]
      }],
      points: ['Reaching for the judge first, without the human step, gives a number that is stable, plausible and not measuring what you think.'],
      traps: [
        ['BLEU or ROUGE will score open-ended answers.', 'They punish valid paraphrase and reward nonsense reusing the reference words: the single ground truth trap.'],
        ['An uncalibrated judge is fine because its scores are consistent.', 'Consistent is not correct; check it against people.'],
        ['Use scores out of ten everywhere.', 'Careful markers hide on seven; side-by-side is easier to answer honestly.']
      ],
      terms: [
        ['deterministic metric', 'code that computes a score; the same answer always gets the same score'],
        ['autorater', 'a model doing the scoring; also LLM-as-a-judge'],
        ['ground truth', 'the answer written down in advance as correct'],
        ['BLEU / ROUGE', 'standard measures of word and phrase overlap between texts'],
        ['win rate', 'how often one version is preferred over the other'],
        ['central tendency', 'the habit of putting everything near the middle of the scale'],
        ['trace', 'the step-by-step record an agent writes as it works'],
        ['trajectory', 'the steps one request took'],
        ['token', 'roughly a word; the unit models count and bill in']
      ],
      remember: 'People define good, the judge applies it, code guards the objective.'
    },
    {
      title: 'Rubrics: where your definition of good lives',
      idea: 'A rubric is the standard written down, with what each score means. When numbers are noisy or confusing, suspect the rubric before the agent.',
      picture: 'Bringing in a new marker: you hand over the marking scheme and papers you already marked and check their marks match yours. If the scheme says "5 if it is good", they never will.',
      tables: [{
        title: 'Vague against specific',
        head: ['Rubric', 'Example', 'Result'],
        rows: [
          ['Vague', '5 excellent, 3 acceptable, 1 poor', 'every score is a private opinion; more raters do not remove the noise'],
          ['Specific', '5 resolves the request, cites the policy, needs no follow-up; 3 correct but omits the policy or needs one clarifying exchange; 1 incorrect or refers the user somewhere useless', 'each level is an observable fact; disagreement points to a fixable ambiguity']
        ]
      }],
      points: [
        'Calibrate a judge on answers a person already marked and measure agreement; its ceiling is set by how clear the rubric is.',
        'An <b>adaptive rubric</b> is generated per query ("for this question, what must a good answer contain?"), which suits open-ended assistants.',
        'Who checks a generated rubric? A fixed <b>meta-rubric</b>, a rubric for grading rubrics, so scores cannot stay green while the rubric quietly stops asking for what matters.'
      ],
      traps: [['Noisy scores mean the agent is inconsistent.', 'Usually the rubric is vague; fix the instrument first.']],
      terms: [
        ['rubric', 'the written standard: what each score means, with examples'],
        ['calibration set', 'answers a person already marked, used to check the judge'],
        ['agreement', 'how often the judge gives the mark a person would'],
        ['adaptive rubric', 'a rubric generated for each query'],
        ['meta-rubric', 'a fixed rubric that grades generated rubrics']
      ],
      remember: 'If it is not written down, two people are already measuring different things.'
    },
    {
      title: 'Trajectories: the working, not just the answer',
      idea: 'The answer tells you what happened; the trajectory tells you why. An agent produces a sequence of decisions, and most interesting failures live in the sequence.',
      picture: 'A doctor who decides in the first minute it is a chest infection. Everything afterwards is competent treatment of the wrong illness, and every step looks correct.',
      tables: [{
        title: 'What to evaluate, layer by layer',
        head: ['Layer', 'Question', 'How to check'],
        rows: [
          ['Tool selection', 'did it reach for the right tool?', 'compare calls with what a correct solution needs; a wrong tool is usually a description problem'],
          ['Tool arguments', 'did it fill the parameters correctly?', 'deterministic: the schema was satisfied or not'],
          ['Trajectory shape', 'did it get there without wandering?', 'step and call counts against a ceiling; right after thirty calls is still a failure'],
          ['Sub-agent handoff', 'did the right specialist get the work and the context?', 'check the delegation and what was passed'],
          ['Final response', 'was the answer good?', 'a rubric, by people or a calibrated judge'],
          ['Task success', 'did the user get what they came for?', 'graded across the whole session']
        ]
      }],
      points: [
        'The middle rows are objective and cheap: check them on every commit. The outer rows need judgement. Teams over-invest in one half.',
        'Each turn can look fine while the conversation ends wrong: a wrong assumption in turn one compounds. Only <b>session-level</b> task success catches it.',
        '<b>Golden paths</b> (one exact expected route) invent false negatives whenever several routes are valid. Keep exact matching for tool schemas and argument parsing.'
      ],
      traps: [
        ['Make exact-match golden paths the core strategy.', 'They mark valid alternative routes wrong; use them narrowly.'],
        ['Grade the final answer only.', 'You learn it failed, not where; the fix lives in the trajectory.']
      ],
      terms: [
        ['trajectory', 'the steps taken along the way, not just the answer'],
        ['task success', 'did the conversation get the person what they came for'],
        ['golden path', 'one exact expected route of tool calls'],
        ['regression test', 'a check that something which used to work still does'],
        ['tool schema', 'the name, description and parameters the model sees for a tool']
      ],
      remember: 'Grade the working, and grade the whole conversation.'
    },
    {
      title: 'Offline and online: cases you chose, and the world',
      idea: 'Offline evaluation asks whether this build beats the last on cases you control. Online monitoring asks whether what serves real people is still good. The difference is who chose the inputs.',
      picture: 'Rehearsing an awkward phone call with a colleague playing the customer: how useful it is depends entirely on how well you briefed them.',
      tables: [{
        title: 'Offline against online',
        head: ['', 'Offline evaluation', 'Online monitoring'],
        rows: [
          ['Inputs', 'a curated set: captured traces, hand-written cases, simulated sessions', 'whatever real users sent'],
          ['Runs', 'on demand, or on a schedule as a regression gate', 'continuously, on a sample of live traffic'],
          ['Answers', 'did this change help on cases I care about?', 'is quality holding on cases I never imagined?'],
          ['Blind to', 'everything the set lacks, where drift lives', 'what has not happened yet, and why'],
          ['Main cost', 'building and maintaining the set', 'grading volume: every scored trace is a paid model call']
        ]
      }, {
        title: 'Four sources of cases',
        head: ['Source', 'Gives you', 'The catch'],
        rows: [
          ['Captured production traces', 'real inputs, real messiness', 'needs a live system; only what already happened'],
          ['Hand-written cases', 'exactly the edge cases you fear', 'slow, biased to what you thought of'],
          ['Scenario generation', 'volume from a few seeds', 'variations of your seeds, not of reality'],
          ['User simulation', 'whole multi-turn conversations', 'a vague persona tests nothing in particular']
        ]
      }],
      points: [
        'A <b>user simulator</b> gets a persona and a plan and holds a real conversation with your agent until it succeeds or hits a turn limit, before launch.',
        'A suite made only of generated cases drifts from reality and reports excellent scores all the way.',
        'A <b>trace</b> is one turn; a <b>session</b> is the whole conversation. A wrong tool call is a trace problem; an assumption that ruins turn five is a session problem.',
        '<b>No data, no evaluation:</b> traces record that a tool was called, not what was said, unless content capture is on (OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true). Without it, evaluation returns empty results, not an error.',
        'Multimodal content blows past span size limits: offload inputs and outputs to object storage and keep references in the span.'
      ],
      traps: [
        ['Turn content capture off to keep spans small.', 'That removes what evaluation reads; offload to storage instead.'],
        ['Base64 images into the span, or drop them.', 'Same limit hit sooner, or blind to the hardest inputs.']
      ],
      terms: [
        ['offline evaluation', 'scoring a set of cases you chose'],
        ['online monitoring', 'scoring a sample of what really happened'],
        ['regression gate', 'an automatic check that blocks a change if scores drop'],
        ['user simulator', 'a model playing a user from a persona and a plan'],
        ['persona', 'the brief given to the pretend customer'],
        ['session', 'the whole conversation a set of traces belongs to'],
        ['telemetry', 'the record a running system writes about itself'],
        ['span', 'one timed step inside a trace, such as one tool call'],
        ['OpenTelemetry (OTEL)', 'the common standard for that record']
      ],
      remember: 'You chose the inputs, or the world did: run both, and capture the content.'
    },
    {
      title: 'The platform: metrics, sampling, clusters and alerts',
      idea: 'A managed platform runs the same quality definitions offline and online. Choose the right kind of metric, sample to control cost, triage by cluster, and make sure alerts are actually delivered.',
      picture: 'Forty-seven customer complaints read one at a time are forty-seven problems. Sorted into piles they are four, and one pile has nineteen letters about the same thing.',
      tables: [{
        title: 'The metric shelf',
        head: ['Kind', 'Examples', 'Reach for it when'],
        rows: [
          ['Adaptive rubric (per case)', 'final response quality; tool use quality', 'the right answer depends on the question'],
          ['Static rubric (same test every time)', 'safety; hallucination (grounded in what tools returned)', 'the standard never varies'],
          ['Multi-turn (graded on the session)', 'task success; trajectory quality', 'the failure only appears across turns'],
          ['Custom', 'judge-based "stayed calm"; code-based "valid structured output"', 'judge if a person could disagree, code if it is checkable']
        ]
      }],
      points: [
        '<b>Register once, use everywhere:</b> one metric definition for experiments and monitors, or the two drift apart unnoticed.',
        'Keep monitoring affordable with a <b>sampling percentage</b> (the proportion) and <b>max samples per run</b> (the ceiling).',
        '<b>Failure clusters</b> group recurring failures by meaning, so you fix one root cause instead of triaging fifty cases.',
        'An alert policy with "use notification channel" left unchecked records every incident and pages nobody. Attach more than one channel.',
        '<b>Empty results are a plumbing problem</b> (telemetry not arriving, content missing, a filter matching nothing), never evidence of quality.'
      ],
      traps: [
        ['No scores means the agent is doing well.', 'Nothing was graded. Check telemetry and the filter.'],
        ['The alert fired, so someone knows.', 'Without a notification channel, nobody was told.']
      ],
      terms: [
        ['metric registry', 'one shared definition of each quality metric'],
        ['sampling rate', 'what fraction of live traffic you score'],
        ['max samples', 'a hard ceiling so a busy day cannot produce a huge bill'],
        ['failure cluster', 'a group of failures sharing one underlying cause'],
        ['root cause', 'the single thing producing many symptoms'],
        ['page', 'an alert sent to the phone of whoever is on call']
      ],
      remember: 'Empty is plumbing, low is quality, and an alert without a channel is silence.'
    },
    {
      title: 'ADK build-time evaluation',
      idea: 'Agent tests come in two file types sharing one schema: a fast test file you run constantly, and a thorough evalset you run before merging, mirroring unit and integration tests.',
      picture: 'Marking an exam where the pupil wrote only the final answer: you can mark whether it is right, not the working, because there is none.',
      tables: [{
        title: 'Two file types',
        head: ['', 'Test file (*.test.json)', 'Evalset (*.evalset.json)'],
        rows: [
          ['Holds', 'one short session', 'many multi-turn sessions'],
          ['Cadence', 'unit-test: constantly while coding', 'integration: before merging'],
          ['Cost', 'local, free', 'slower, billed']
        ]
      }, {
        title: 'The fields of a case',
        head: ['Field', 'Plain terms', 'Without it you cannot score'],
        rows: [
          ['user_content', 'what the user said', 'anything'],
          ['intermediate_data.tool_uses', 'the tools called, in order', 'the tool trajectory'],
          ['intermediate_responses', 'what a sub-agent produced (optional)', 'which specialist got it wrong'],
          ['final_response', 'the agreed reference answer', 'response match (judge metrics still work)']
        ]
      }],
      points: [
        'One schema (EvalCase → Invocation) means a case can be promoted from the fast set to the thorough set unchanged.',
        'Three entry points, one engine: the browser, the CLI in a pipeline, pytest. Thresholds live in a file, which makes it a gate.',
        'Standard criteria: <b>tool trajectory score</b> and <b>response match score</b>, both deterministic: ideal regression gates, poor judges of prose.',
        'Add judge metrics at build time and you grade locally with the same instrument the managed platform uses after deployment.'
      ],
      terms: [
        ['ADK', 'Agent Development Kit, a toolkit for building agents'],
        ['test file', 'one short session, run locally and free'],
        ['evalset', 'many multi-turn sessions, run before merging and billed'],
        ['schema', 'the agreed layout of the file'],
        ['reference answer', 'the answer somebody agreed was correct']
      ],
      remember: 'Fast file while coding, evalset before merging, thresholds in a file.'
    },
    {
      title: 'Hill climbing: improving on purpose',
      idea: 'In fog you cannot see the summit, but you can take one step, feel whether the ground rose, and keep or undo it. The discipline is keeping only what helped.',
      picture: 'Adjusting a recipe: change one thing, taste, keep it or undo it. Change three at once and you never know which helped.',
      steps: {
        title: 'The eight steps',
        items: [
          ['Choose the metric', 'what does better mean?'],
          ['Measure a baseline', 'you cannot improve on nothing'],
          ['Diagnose', 'look at what actually went wrong; the step people skip'],
          ['Pick the layer', 'where does this really live?'],
          ['Change one thing', 'so you can attribute the result'],
          ['Re-run the same suite', 'every lap'],
          ['Compare all metrics', 'not just the one you aimed at'],
          ['Keep or revert', 'reverting is a result too; then go round again']
        ]
      },
      tables: [{
        title: 'Six layers, in the order to suspect them',
        head: ['Layer', 'Symptoms', 'Cost to change'],
        rows: [
          ['Prompt', 'ignores a rule, wrong format or tone, stops halfway', 'minutes: try first'],
          ['Tools and skills', 'wrong tool, bad arguments, two tools it cannot tell apart', 'hours'],
          ['Context and state', 'forgets earlier turns, a sub-agent told nothing, context nearly full', 'hours to days'],
          ['Model', 'reasoning beyond it, or paying big for easy work', 'minutes to swap, changes cost and latency forever'],
          ['System and user experience', 'agent right, users still fail; no correction or progress', 'days; often the highest value'],
          ['Architecture', 'needless sequence, one agent doing four jobs, no verification', 'weeks; not the first answer']
        ]
      }, {
        title: 'Redesign patterns',
        head: ['Pattern', 'Solves', 'Costs'],
        rows: [
          ['Parallelisation', 'independent work run one after another', 'more concurrent calls; latency falls to the slowest branch'],
          ['Step decomposition', 'one prompt doing too much', 'more calls, more latency'],
          ['Supervisor and worker', 'one agent juggling specialisms', 'delegation overhead, explicit context passing'],
          ['Verification', 'plausible but wrong output reaching users', 'roughly doubles the checked step']
        ]
      }],
      points: [
        'Wrong tool chosen → the <b>tool and skill layer</b> first: usually two descriptions a careful reader could not tell apart.',
        '<b>D.U.M.B.</b> tool design, led by Basic: one tool, one purpose, no overlap. Prefer get_customer, update_customer_email, delete_customer over manage_customer(action, ...).',
        'A tool is a capability; a skill is a method. Able to do everything and still doing the job badly means a missing skill.',
        'Automate turning the handle, not the judgement of what good means: an optimiser pointed at a flawed rubric overfits to it efficiently.'
      ],
      traps: [
        ['Numbers are noisy, so try another change.', 'Fix the rubric or dataset first; you are measuring your measurement.'],
        ['The eval score rose, so production improved.', 'Possibly overfitting; keep a genuinely held-out set.'],
        ['Every small change makes it worse, so we are done.', 'A local peak; leave it with a deliberately larger move.'],
        ['One metric improved, ship it.', '+4 quality and +9 seconds of p99 is not an improvement.']
      ],
      terms: [
        ['hill climbing', 'make one change, measure, keep it only if it helped'],
        ['lap', 'one full cycle of change, measure, keep or undo'],
        ['held-out set', 'questions never tuned against, kept aside to stay honest'],
        ['overfitting', 'tuning to the eval set so scores rise without real gain'],
        ['local peak', 'a point where every small step is worse'],
        ['skill', 'a method telling the agent how to approach a class of work']
      ],
      remember: 'Diagnose, change one thing, compare everything, and dare to revert.'
    },
    {
      title: 'Latency and cost: pick two, on purpose',
      idea: 'Almost every quality gain costs time or money. That is a budget to spend deliberately; the failure is spending it by accident, and agent fan-out makes cost follow difficulty, not traffic.',
      picture: 'A taxi fare: the rate per mile matters far less than how many detours the driver takes, and an agent decides its own detours.',
      points: [
        'Measure latency at <b>p99</b>: a p50 of three seconds with a p99 of fourteen is unusable for a real slice of users.',
        'A Pro-class request above about <b>200k input tokens</b> re-prices entirely at the higher rate, input and output: a cliff, not a slope.',
        '<b>Agent fan-out:</b> one request becomes an unpredictable chain of calls, so cost follows how confused the agent gets. The step cap restores an upper bound.'
      ],
      tables: [{
        title: 'Four billing shapes',
        head: ['Metering', 'You pay for', 'Typical of'],
        rows: [
          ['Token-based', 'text in and out per million tokens; input, cached input and output priced differently', 'model inference'],
          ['Resource-based', 'vCPU-hours and GiB-hours, regardless of tokens', 'the agent runtime'],
          ['Provisioned', 'reserved throughput, used or not', 'provisioned throughput units'],
          ['Seat-based', 'a fixed fee per user per month', 'packaged end-user products']
        ]
      }, {
        title: 'Cost levers',
        head: ['Lever', 'What it does', 'What it costs'],
        rows: [
          ['Cap the agent’s steps', 'a confused agent loops and every lap bills; the most effective guardrail', 'nothing until a long task hits it; alert on it'],
          ['Explicit caching', 'large static context read at a discount', 'a write cost and storage; pays only on reuse'],
          ['Right-size the model per step', 'small model for easy steps', 'more moving parts to evaluate'],
          ['Batch or flex tiers', 'much cheaper asynchronous work', 'no latency guarantee; never interactive'],
          ['Tune retrieval top-k', 'fewer snippets, fewer input tokens', 'recall: the missing document is a quality loss posing as a saving'],
          ['Quotas and rate limits', 'a ceiling on bugs and attacks', 'legitimate traffic can hit it'],
          ['Labels on everything', 'slice the bill by team and use', 'discipline from day one']
        ]
      }],
      numbers: [['p99', 'the latency that matters: the slowest one in a hundred'], ['~200k', 'input tokens where a Pro-class request re-prices']],
      traps: [
        ['Estimate cost as tokens times price.', 'The runtime bills by the hour and reservations bill unused.'],
        ['Average latency is fine.', 'The average hides the users who suffer.'],
        ['Dynamic tool loading is free.', 'Changing the toolset per request breaks the prompt prefix cache.']
      ],
      terms: [
        ['latency', 'the time a user waits'],
        ['p50 / p99', 'the middle request / the slowest in a hundred'],
        ['context caching', 're-using text already sent, at a discount'],
        ['fan-out', 'one request turning into a chain of many calls'],
        ['provisioned throughput', 'capacity paid in advance, used or not'],
        ['pay-as-you-go', 'billed only for use, at a higher rate'],
        ['spillover', 'traffic above a reservation, billed pay-as-you-go']
      ],
      remember: 'Spend quality, cost and latency on purpose: p99, a step cap, and the billing shape.'
    },
    {
      title: 'Model upgrades: replacing a colleague',
      idea: 'A new model is not a library upgrade. Your prompts were tuned around the old one’s quirks, so a better model can score worse on your suite until the workarounds come out.',
      picture: 'Sticky notes on an old machine saying which button jams. Replace the machine and the notes describe a fault that no longer exists.',
      steps: {
        title: 'The safe order',
        items: [
          ['Freeze the instrument', 'do not change rubric, eval set or metrics in the same change'],
          ['Run the suite unchanged', 'the honest baseline; it will look worse than expected'],
          ['Compare every metric', 'quality, tool use, trajectory, latency, cost'],
          ['Remove accommodations, re-tune', 'strip old workarounds; re-tune sampling settings, do not copy them'],
          ['Check the held-out set', 'it is easy to tune onto the eval set and gain nothing'],
          ['Go online gradually', 'a small percentage, watch monitors, widen slowly'],
          ['Keep the old model routable', 'until a full traffic cycle passes; rollback is a config change']
        ]
      },
      tables: [{
        title: 'Why agents are harder to upgrade',
        head: ['What changes', 'Why it bites'],
        rows: [
          ['Tool selection', 'tool descriptions are read differently; shows as worse answers, not tool errors'],
          ['Trajectory shape', 'fewer or more steps break caps, timeouts and forecasts'],
          ['Instruction adherence', 'years of "you MUST" are followed literally'],
          ['Latency profile', 'reasoning models can worsen time to first token while total time improves'],
          ['Cost per step', 'multiplied by the step count of the agent']
        ]
      }],
      points: ['No new machinery is needed: an upgrade is one hill-climbing lap with a large step.'],
      traps: [['Copy temperature and prompts across.', 'They were fitted to the old model; re-tune.']],
      terms: [
        ['accommodation', 'something added to work around a fault the old model had'],
        ['few-shot examples', 'examples in the prompt showing the model what you want'],
        ['sampling settings', 'dials like temperature that change how varied the output is'],
        ['temperature', 'the dial that sets how varied the output is']
      ],
      remember: 'Freeze the ruler, run unchanged, strip the sticky notes, roll out slowly.'
    },
    {
      title: 'The plan: tie it to money',
      idea: 'A methodologically flawless evaluation plan can still be worthless if nothing says what a five-point improvement is worth to the business.',
      picture: 'The full loop in one picture: build and test, deploy, watch production, turn what you see into new cases, score them, find failures, fix them, and go round again.',
      tables: [{
        title: 'What a plan must contain',
        head: ['Part', 'Why'],
        rows: [
          ['The link to organisational goals', 'what moving the metric does to retention, cost to serve, handle time; decides funding'],
          ['What good means, written down', 'the rubric'],
          ['The cases and where they come from', 'traces, hand-written, generated, simulated, and who maintains them'],
          ['The metrics and who grades', 'deterministic, human or calibrated judge, and re-check cadence'],
          ['The held-out set', 'to tell improvement from overfitting'],
          ['The thresholds and the gate', 'in a file, agreed before pressure to ship'],
          ['The online half', 'monitors, sampling rate, alerts, and the channel'],
          ['The loop', 'who looks at failures, how often, and what happens next']
        ]
      }],
      traps: [['A thorough plan will be funded.', 'Without a link to KPIs, evaluation is the first thing cut.']],
      terms: [['KPI', 'a number the business tracks, such as cost to serve']],
      remember: 'No price on a point of quality, no budget for measuring it.'
    }
  ],
  check: [
    ['Why does traditional testing fail on generative systems?', 'They are non-deterministic, so a pass/fail assertion has nothing stable to assert against.'],
    ['Why not just use public benchmark scores?', 'Data leakage into training sets, and they over-weight tasks unlike yours.'],
    ['What is the risk of an autorater without human calibration?', 'Confident, consistent ratings that do not match human judgement, invisible in the numbers.'],
    ['Why are BLEU or ROUGE poor for open-ended text?', 'They penalise valid paraphrase and reward nonsense reusing the reference vocabulary.'],
    ['What does a meta-rubric do?', 'A fixed rubric that grades generated rubrics.'],
    ['Absolute ratings or side-by-side?', 'Absolute for "good enough to ship" and reusable data; side-by-side for "did this change help".'],
    ['Why inspect the trajectory, not just the output?', 'The outcome says it failed; the trajectory says where and why.'],
    ['Each turn looks fine and the conversation ends wrong. What do you evaluate?', 'Multi-turn task success at session level.'],
    ['Which signal reveals an agent stuck in a loop?', 'Tool invocations per trajectory.'],
    ['Trace spans hit size limits on a multimodal agent. Fix?', 'Offload inputs and outputs to storage and keep references; never turn off content capture.'],
    ['The online monitor returns no scores. What do you check?', 'Telemetry arriving and the filter; empty is plumbing, not quality.'],
    ['Alert incidents are recorded and nobody is paged. Why?', 'No notification channel is attached to the policy.'],
    ['How do you keep monitoring affordable at high traffic?', 'A sampling percentage plus a max samples per run cap.'],
    ['The agent picked the wrong tool. Which layer first?', 'Tools and skills: usually ambiguous descriptions.'],
    ['Experiments give noisy, contradictory numbers. What now?', 'Fix the rubric or dataset before another experiment.'],
    ['Scores rose on the eval set and production fell. Why?', 'Overfitting or a local peak; that is why a held-out set exists.'],
    ['Why measure p99 rather than average latency?', 'The average hides the slowest one per cent, who notice.'],
    ['How do you stop a confused agent running up a bill?', 'A hard cap on steps, then alert when it is hit.'],
    ['Predictable baseline with occasional spikes: how to buy capacity?', 'Reserved throughput for the baseline, pay-as-you-go for spillover.'],
    ['A thorough evaluation plan is still criticised. Why?', 'It has no link to the KPIs the business tracks.']
  ]
};
