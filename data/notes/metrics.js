/* Revision notes for the metrics lab: the printable PDF is built from this file
   (print.html?lab=metrics). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).metrics = {
  lab: 'The number to trust',
  title: 'Evaluation metrics when a miss costs more than a false alarm',
  why: 'A chain of learning centres uses an AI screener that reads teachers’ notes and flags which learners need reading support. Miss a learner and they lose a term of help; flag the wrong one and a teacher loses twenty minutes. Every metric choice falls out of that one asymmetry. These notes cover which number answers which question, and the traps between them, using the same class of twenty throughout.',
  picture: 'A smoke alarm’s sensitivity dial. Turn it up and it catches every fire and every slice of toast. Turn it down and breakfast is peaceful, and one real fire goes unnoticed. The right setting depends on what a missed fire costs compared with a false alarm.',
  onepage: [
    '<b>Sample size first.</b> On eight learners a score of 0.82 means "somewhere between half and perfect". Small sets find bugs; they do not measure quality.',
    '<b>Recall</b> asks "did we find them?"; <b>precision</b> asks "when we flagged, were we right?". Moving the line trades one for the other, and the costs pick the line.',
    '<b>F1 hides the asymmetry:</b> two screeners with the same F1 can miss twice as many learners. Track the pair; F2 if one number is wanted.',
    '<b>The curve belongs to the model, the cut belongs to you:</b> evaluate the score underneath any label, and choose your own threshold.',
    '<b>On ordered bands</b>, one big miss is not two small ones: report mean absolute error and a quadratic weighting.',
    '<b>Same metric, two directions:</b> overlap is good between two runs on the same learner and bad between two different learners.',
    '<b>Retrieval is the ceiling:</b> if the right passage is not fetched, every later check passes on the wrong evidence.',
    '<b>Deterministic gates</b> never flake and need no labels; grade the judge before trusting it; watch drift; never leave a metric unsplit.'
  ],
  chapters: [
    {
      title: 'Start here: sample size, then found against flagged',
      idea: 'Before any metric, ask what your sample size lets you say. Then remember that the screener scores, and the line that turns scores into flags is your decision.',
      picture: 'Judging a whole school by chatting to eight students picked at random at the gate. They might be the keen ones or the lost ones: you have not met the school yet.',
      points: [
        'A pilot score of 0.82 against a ship line of 0.80 looks done. On eight learners the <b>margin of error</b> at 95% confidence is about 35 points either way. The score does not move with sample size; only what it can promise does.',
        'A <b>deterministic check</b> (exactly right or wrong on one document) has no sample-size problem. Spend scarce labelling time where no labels are needed.',
        'The screener gives every learner a score from 0 to 1. Of twenty learners, four need support: Mira 0.91, Ben 0.88, Lena 0.79, Noor only 0.44. Kai, who is fine, scores 0.86.'
      ],
      steps: {
        title: 'Walk the line (the walkthrough)',
        items: [
          ['Line at 0.70 (the default)', '5 flagged: Mira, Ben, Lena right; Kai and Tara false alarms; Noor missed. Recall 3 of 4 = 0.75, precision 3 of 5 = 0.60.'],
          ['Lower it to 0.40', '12 flagged: all four found, eight false alarms. Recall 1.00, precision 0.33. Eight false alarms × 20 minutes = 160 teacher minutes.'],
          ['Raise it to 0.87', 'Only Mira and Ben: precision 1.00, recall 0.50. Forty minutes saved, and Lena loses a term of help.'],
          ['Let the costs pick', 'A term of help is worth far more than twenty minutes, so the line goes to about 0.40 to reach Noor.']
        ]
      },
      tables: [{
        title: 'The two fractions',
        head: ['Metric', 'Question it answers', 'At the default line'],
        rows: [
          ['Recall', 'Of the learners who needed support, how many did we find?', '3 of 4 = 0.75'],
          ['Precision', 'Of the learners we flagged, how many needed it?', '3 of 5 = 0.60']
        ]
      }],
      numbers: [
        ['±35 pts', 'margin of error on eight learners'],
        ['4 of 20', 'learners who genuinely need support'],
        ['0.75 / 0.60', 'recall and precision at the 0.70 default'],
        ['160 min', 'teacher time for eight false alarms at the 0.40 line']
      ],
      traps: [
        ['0.82 beat the 0.80 bar, ship it.', 'On eight learners the truth could be anywhere from about half to perfect.'],
        ['There is a setting that maximises both precision and recall.', 'Moving the line always trades one for the other.'],
        ['High precision means a good screener.', 'One that misses half the learners can look excellent in a demo and be useless in a classroom. Ask what a miss costs.'],
        ['The same line suits every decision.', 'If a flag moved a learner out of class for a term, a false alarm would cost more, and the line would go higher.']
      ],
      terms: [
        ['sample size', 'how many learners the score was measured on'],
        ['margin of error', 'how far the true value could sit from the measured one'],
        ['confidence interval', 'the range the truth plausibly lives in, drawn around the score'],
        ['deterministic check', 'a mechanical rule, exactly right or wrong on one document'],
        ['threshold', 'the score above which a learner is flagged'],
        ['recall', 'of those who needed support, the share found'],
        ['precision', 'of those flagged, the share who needed it'],
        ['false alarm', 'a learner flagged who did not need support (false positive)'],
        ['miss', 'a learner who needed support and was not flagged (false negative)']
      ],
      remember: 'Did we find them, and were we right when we flagged? The cost of a miss sets the line.'
    },
    {
      title: 'What just happened: the first check for each moment',
      idea: 'No one asks which metric is best. Ask what just happened, then look at the one check that event calls for first. Re-running overall accuracy is never the first check.',
      picture: 'The triage chart on a clinic wall. No nurse asks which instrument is best; they ask what happened to the patient, and the chart says what to check first.',
      tables: [{
        title: 'The routing table',
        head: ['What happened', 'First check', 'Why'],
        rows: [
          ['Someone reworded the prompt last night', 'golden-set diff', 'prompt edits are frequent and hard to review: diff scores on a fixed set, not the prose'],
          ['The underlying model is swapped next month', 'paired run, judge pinned', 'vary one thing; if the judge moves too you measured two changes'],
          ['A teacher bounced a report back with a note', 'rejection reasons, coded', 'a qualified educator labelled it unfit, free: code it and count it'],
          ['A quiet week, nothing changed on your side', 'drift check against baseline', 'the cohort, upstream model or evidence can move without you'],
          ['Passages re-split, search index rebuilt', 'Recall@k, then groundedness', 'if the right passage stops coming back, everything after is grounded in the wrong evidence'],
          ['A new field added to the output format', 'enum validity and required fields', 'deterministic, blocking, cheap: caught in milliseconds'],
          ['Tomorrow this batch reaches parents', 'the four deterministic gates', 'parents have no professional filter in between']
        ]
      }],
      terms: [
        ['golden set', 'a fixed set of cases re-run so two versions can be compared line by line'],
        ['paired run', 'the same inputs through both candidates, scored by one judge'],
        ['judge', 'a model asked to score another model’s output'],
        ['pinned', 'held at a fixed version so it cannot move mid-comparison'],
        ['coded rejections', 'rejection reasons sorted into a fixed list so they can be counted'],
        ['drift', 'this week’s inputs no longer looking like the baseline’s'],
        ['Recall@k', 'was the right passage anywhere in the top k fetched'],
        ['groundedness', 'is every claim traceable to a fetched passage'],
        ['enum', 'a field only allowed to hold values from a fixed list']
      ],
      remember: 'Name the event, then pick the check. Overall accuracy is never first.'
    },
    {
      title: 'Found against flagged: why F1 hides the cost',
      idea: 'F1 averages precision and recall with equal weight, so it hides exactly the asymmetry that matters here. Track the pair.',
      picture: 'A false smoke alarm costs two minutes of waving a tea towel; a missed fire costs the house. No sane person averages those two costs into one number, yet F1 does.',
      tables: [{
        title: 'Two screeners, one identical F1',
        head: ['Screener', 'Precision', 'Recall', 'What it means'],
        rows: [
          ['v1', '0.60', '0.75', 'Noor gets no help; two of five follow-ups unnecessary'],
          ['v2 (tuned to stop false flags)', '1.00', '0.50', 'misses twice as many learners']
        ]
      }],
      points: [
        'Both give the same F1 to three decimal places.',
        'If one number is demanded, <b>F2</b> counts a miss four times a false alarm, and the pair still goes underneath.',
        'On lopsided classes, <b>accuracy</b> mostly measures the size of the bigger group: with 16 of 20 needing nothing, "nobody needs help" scores 80% and finds no one.'
      ],
      traps: [
        ['F1 held steady, so nothing regressed.', 'The same F1 can hide twice the misses. Use a composite to raise an eyebrow, never to set policy.'],
        ['94% accuracy is great.', 'On lopsided data accuracy rewards ignoring the small group. Ask how many who needed help were found.']
      ],
      terms: [
        ['positive', 'the model says this learner needs high support'],
        ['F1', 'one number averaging precision and recall, weighting both mistakes equally'],
        ['F2', 'the same idea, but a miss counts four times a false alarm'],
        ['accuracy', 'the share of all calls that were right; misleading when one group is small']
      ],
      remember: 'Same F1, twice the misses: report the pair.'
    },
    {
      title: 'The ranked list: the curve and the cut',
      idea: 'Underneath its low, med and high labels the model gives a score, so it has a ranking. The precision-recall curve belongs to the model; where you cut it is your policy.',
      picture: 'A lifeguard walking down a line of swimmers the binoculars ranked by worry. The binoculars did their job by ordering the line; how far down to walk is the lifeguard’s call.',
      points: [
        'The banding is only a <b>default threshold</b> somebody else picked, not a fact about the world.',
        'The default line gives precision 0.60 and recall 0.75; reaching Noor means accepting more false alarms.',
        'Through every move of the line the <b>average precision stays at 0.77</b>: the curve is how you compare one model with another; the point on it is your choice.'
      ],
      numbers: [['0.77', 'average precision, unchanged wherever you cut']],
      traps: [['Evaluate the labels the model outputs.', 'Ask for the score underneath, draw the curve, choose your own operating point.']],
      terms: [
        ['banding', 'the default thresholds that turned scores into low, med or high'],
        ['precision-recall curve', 'every possible threshold’s precision and recall, drawn as one line'],
        ['average precision', 'the area under that curve: one threshold-free number for comparing models'],
        ['operating point', 'the threshold you choose on the curve']
      ],
      remember: 'The curve belongs to the model; the cut belongs to the committee.'
    },
    {
      title: 'How wrong, how often: ordered bands',
      idea: 'Bands are ordered, so one band out is a small miss and two bands out is a catastrophe. An average that treats them alike hides the catastrophe.',
      picture: 'A pharmacy error log. Five tiny rounding slips are not one patient given a tenth of their dose, even if the average error is identical.',
      tables: [{
        title: 'Same average, different damage',
        head: ['Case', 'Mean absolute error', 'Quadratic penalty'],
        rows: [
          ['Two learners each one band out', '0.40', '2'],
          ['One learner two bands out', '0.40', '4 (squaring makes a two-band miss cost four)']
        ]
      }],
      points: [
        '<b>Mean absolute error</b> is the sentence for a committee: "we are on average 0.4 of a band out".',
        'The <b>quadratic weighting</b> is the number to decide with, because one catastrophe is not two slips.',
        'Report both, and look at which learners sit in the corner of the error table.'
      ],
      traps: [['Same average error means equally good.', 'Not on an ordinal scale; check the quadratic weighting or the full table.']],
      terms: [
        ['ordinal', 'categories with an order, where distance between them means something'],
        ['band', 'low, med or high support, scored 0, 1, 2 because the order matters'],
        ['MAE', 'mean absolute error: the average number of bands the model is out by'],
        ['quadratic weighting', 'errors squared before averaging, so a two-band miss costs four']
      ],
      remember: 'Tell the committee the MAE; decide with the squared penalty.'
    },
    {
      title: 'Same words twice: one computation, two directions',
      idea: 'The same overlap score is a reward when a learner is compared with themselves and a penalty when compared with a classmate. A metric is good or bad only for a direction of comparison.',
      picture: 'Two witnesses describing one event in different words are agreeing. Two reports that share whole sentences about two different people are not personal reports at all.',
      tables: [{
        title: 'Two questions that sound alike',
        head: ['Question', 'Should overlap be', 'Why'],
        rows: [
          ['Same learner, same notes, generated twice', 'high (in meaning)', 'a run you can trust says the same thing again'],
          ['Two different learners', 'low', 'high overlap means a template wearing different names']
        ]
      }],
      points: [
        '<b>Exact match</b> is useless for both: no model repeats itself word for word, so every healthy re-run "fails" and rephrasing cannot be told from contradiction.',
        'Phrase overlap measures shared word sequences; meaning similarity asks whether the two texts make the same claim, however worded.'
      ],
      terms: [
        ['re-run', 'the same learner, same notes, generated twice'],
        ['exact match', 'are the two texts character-for-character identical'],
        ['n-gram overlap', 'how many short word sequences two texts share'],
        ['semantic similarity', 'do two texts make the same claim, however worded'],
        ['template', 'one text wearing different names'],
        ['consistency', 'whether a single run can be trusted to represent the model']
      ],
      remember: 'Overlap with yourself is good; overlap with a classmate is a template.'
    },
    {
      title: 'The retrieval ceiling',
      idea: 'Before the model writes, a search step fetches evidence. If the right passage is not in what was fetched, every later check still passes, on the wrong evidence. Retrieval caps everything after it.',
      picture: 'A clerk fetches three files for a case worker. If the right file is fourth in the pile, the assessment is written beautifully from the wrong files, and the case worker cannot see it.',
      points: [
        'The right passage at rank four with a window of three: the prose is fluent, consistent with what it was given, and the judge scores what it was given. <b>No judge can see evidence never fetched.</b>',
        'Two numbers catch it: <b>Recall@k</b> on about fifty real profiles, each with the passage a specialist marks correct (one afternoon of expert time), and <b>chunk health</b>, which needs no labels and counts fetched chunks that are page furniture rather than content.'
      ],
      traps: [['The reports read well, so retrieval is fine.', 'Fluency is not grounding. Measure Recall@k.']],
      terms: [
        ['retrieval', 'the search step that fetches evidence before the model writes'],
        ['ranked recall', 'credit for ranking the right passage near the top, not just finding it'],
        ['chunk', 'one fetched piece of a document'],
        ['chunk health', 'the share of fetched chunks that are real content'],
        ['context window', 'the fixed amount of text the model can be handed at once']
      ],
      remember: 'What was not fetched cannot be judged: measure retrieval first.'
    },
    {
      title: 'Gates that never flake',
      idea: 'Four plain mechanical rules stand between a draft report and a parent: no model, no labels, no sample-size problem, the same verdict every run. Model graders come after this door, never instead of it.',
      picture: 'Airport security. The metal detector does not sample five percent of passengers, has no opinion, and beeps the same way every time. You still want detectives, just not for belt buckles.',
      tables: [{
        title: 'The four gates (Ben’s report)',
        head: ['Gate', 'Rule', 'What it caught'],
        rows: [
          ['Internal-code scan', 'a regex over the text', '"L3.2": curriculum codes mean nothing to a parent'],
          ['Roster cross-check', 'the class list minus Ben', '"Kai" in Ben’s report: a privacy incident, not a quality issue'],
          ['Enum validity', 'band must be low, med or high', '"medium" is not allowed; a strict reader would show a blank'],
          ['Score-band consistency', 'a score of 0.70 or more must carry band "high"', '0.88 labelled "low": the number and the label contradict']
        ]
      }],
      points: [
        'Each is a rule a first-year programmer could write in an afternoon, and together they catch the worst failures.',
        'A boundary with no tolerance measures noise: Kai and Lena differ by 0.0007 and land in opposite columns. A <b>deadband</b>, a small zone around zero treated as no change, stops a decimal flipping the label.'
      ],
      traps: [['Use a model grader for everything.', 'Exact rules first; they are cheap, blocking and never flake.']],
      terms: [
        ['deterministic', 'the same input always gives the same verdict'],
        ['blocking gate', 'a check that stops publication when it trips, rather than scoring'],
        ['roster', 'the class list, used to spot other learners’ names in a report'],
        ['deadband', 'a small zone around zero treated as no change'],
        ['flaky', 'passes and fails on different runs of the same thing'],
        ['regex', 'a text pattern a program searches for, such as a letter, digit, dot, digit']
      ],
      remember: 'Locks before detectives: exact gates first, with a deadband.'
    },
    {
      title: 'Watching the watchers: the judge, drift and slices',
      idea: 'Most scores come from an AI judge, so grade the judge first. Then watch for drift without labels, and split every metric by group.',
      picture: 'Before a new marker touches real scripts, the head teacher hands them fifty already-marked ones and compares. A city’s average ambulance time can look fine while one district waits twice as long.',
      points: [
        'Run the judge over a labelled sample (fifty sentences here) and measure agreement. This is the one place a plain <b>F1 is exactly right</b>, because both judge errors cost the same.',
        'Below an F1 of about <b>0.6</b> against humans, every rubric score inherits the judge’s noise. Watch <b>position bias</b> and <b>self-preference</b>, pin the judge’s version, never let the generator judge itself.',
        '<b>Drift needs no labels.</b> The share of high-support calls can triple with no edit of yours. A population-stability check against a frozen baseline says the mix moved and by how much, not why.',
        '<b>Never leave a metric unsplit.</b> Overall recall 0.62 (eight of thirteen found) splits by centre into 0.75, 0.75 and 0.40: at the third centre a learner is half as likely to be found.'
      ],
      numbers: [['50', 'labelled sentences to grade the judge'], ['~0.6', 'judge F1 below which scores inherit its noise'], ['0.62 → 0.40', 'overall recall, and the worst centre']],
      traps: [
        ['Nothing changed, so skip the checks.', 'The cohort, model or evidence can move underneath you.'],
        ['Overall recall is defensible.', 'Slice it; the gap between best and worst group is the fairness check.']
      ],
      terms: [
        ['hallucination', 'a claim the notes do not back: a fabrication'],
        ['rubric', 'the scoring checklist a judge applies'],
        ['agreement', 'how often the judge and the educator label a sentence the same way'],
        ['position bias', 'judges favour whichever answer they read first'],
        ['self-preference', 'judges favour text written by their own model family'],
        ['baseline', 'a frozen snapshot of what the inputs used to look like'],
        ['PSI', 'population stability index: one number for how far the mix has moved'],
        ['slice', 'the same metric computed separately per group'],
        ['equal-opportunity difference', 'the gap between the best and worst group’s recall']
      ],
      remember: 'Grade the judge, watch the mix, split the number.'
    },
    {
      title: 'The toolbox and the gate that must not flake',
      idea: 'Every framework implements the same metric families; the requirement picks the tool. And a judge-scored build gate is only trustworthy if the same commit gets the same verdict twice.',
      picture: 'A hardware shop: eight fasteners, eight drivers. Every driver turns every screw a little, which is why people strip threads. Match the head, and read past what every box shares.',
      tables: [{
        title: 'Eight jobs, the give-away, the tool',
        head: ['Job', 'The give-away', 'Tool'],
        rows: [
          ['Golden set as a unit-test suite in CI', 'fails the build like a broken test', 'DeepEval'],
          ['Trace production with no labels and spot changing inputs', 'inputs stop looking like the baseline', 'Arize Phoenix'],
          ['Faithfulness and context precision, in Python, no model answers', 'reference-free metrics on the retrieval pipeline', 'RAGAS'],
          ['Managed evaluation inheriting AWS permissions and audit', 'the estate runs on AWS', 'the cloud’s own service'],
          ['Two prompts across two models with assertions and probes', 'declared in a YAML file, no app code', 'Promptfoo'],
          ['Score the final answer and the tool order, pairwise, in Google Cloud', 'the right tools in the right order', 'Vertex AI evaluation'],
          ['Scores attached to each step of a traced run', 'blamed on the exact step', 'TruLens'],
          ['Team datasets, experiments and one shared screen', 'results in one shared UI', 'LangSmith']
        ]
      }, {
        title: 'The build that fails politely (judge noise about ±0.04)',
        head: ['Threshold', 'Nearest case scores', 'Verdict'],
        rows: [
          ['0.70', '0.64 and 0.78', 'stable: the gap is wider than the noise'],
          ['0.75', 'one case 0.03 away', 'flips sometimes; the median of three or five calls rescues it'],
          ['0.80', '0.79 and 0.81', 'flips; no number of re-judgings fixes a line parked on the scores']
        ]
      }],
      points: [
        'The deterministic gates stay yours: a regex over your own roster is not worth a framework.',
        'A gate that flips on the same commit is worse than none, because teams learn to override it. The test for flakiness is always <b>a second run</b>.'
      ],
      traps: [['Pick the most popular framework.', 'Name the job first; governance can override tool choice.']],
      terms: [
        ['framework', 'an off-the-shelf package that implements evaluation metrics'],
        ['reference-free', 'scored without a written ideal answer to compare against'],
        ['pairwise', 'judging "is A better than B" instead of scoring A alone'],
        ['trajectory', 'the route an agent took: which tools it called, in what order'],
        ['faithfulness', 'does the answer stick to what was fetched (also groundedness)'],
        ['context precision', 'of the passages fetched, how many were useful, with credit for ranking them first'],
        ['judge noise', 'the same answer getting slightly different scores on different calls'],
        ['median of n', 'call the judge several times and keep the middle score'],
        ['flaky gate', 'a gate that flips verdicts on the same commit']
      ],
      remember: 'The job picks the tool, and a gate is only a gate if it agrees with itself.'
    }
  ],
  check: [
    ['Our screening model has 94% accuracy. Good?', 'Not necessarily: with 16 of 20 needing nothing, "nobody needs help" scores 80% and finds no one. Ask how many of the small group were found.'],
    ['Which is worse, a false positive or a false negative?', 'First ask what each costs. Here a miss loses a term of help and a false flag costs twenty minutes, so report both and let recall lead.'],
    ['Define recall and precision.', 'Recall: of those who needed support, the share found. Precision: of those flagged, the share who needed it.'],
    ['Leadership wants one number. Which?', 'Not F1. Offer F2 with the pair underneath; for non-technical readers, MAE in bands.'],
    ['F1 held steady across a prompt change. Did anything regress?', 'Maybe: 0.60/0.75 and 1.00/0.50 have the same F1, and the second misses twice as many.'],
    ['The model outputs low, med or high. How do you evaluate it?', 'Ask for the score underneath, draw a precision-recall curve and choose your own operating point.'],
    ['Two systems have the same average error. Equally good?', 'Not on ordered bands: two one-band slips and one two-band miss share an MAE of 0.40 but quadratic penalties of 2 and 4.'],
    ['How do you know the judge can be trusted?', 'Measure agreement with humans on a labelled sample first; below an F1 of about 0.6, scores inherit its noise. Pin it; never let the generator judge itself.'],
    ['The reports read well, so retrieval is fine?', 'Fluency is not grounding. If the right passage sits below the window cut-off, nothing downstream can see it. Measure Recall@k.'],
    ['Nothing changed this week. Run anything?', 'Yes: a drift check against a frozen baseline. It needs no labels.'],
    ['Overall recall is 0.62. Defensible?', 'Split it: by centre 0.75, 0.75 and 0.40. Slices are the fairness check you already have data for.'],
    ['We have eight labelled examples. What can we conclude?', 'The margin of error is about ±35 points; use the set to find bugs, not measure quality.'],
    ['Name the four deterministic gates.', 'Internal-code scan, roster cross-check, enum validity, score-band consistency.'],
    ['What is a deadband for?', 'A small zone around zero treated as no change, so 0.0007 cannot flip a label.'],
    ['A judge-scored build gate flips on the same commit. Fix?', 'Move the threshold off the cluster of case scores, or take the median of several calls; test with a second run.'],
    ['Which evaluation framework should we adopt?', 'Name the job first; every framework implements the same families, and staying inside your cloud can override tool choice.']
  ]
};
