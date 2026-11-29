/* Revision notes for the machine learning lab: the printable PDF is built
   from this file (print.html?lab=ml). Everything the lab teaches, written to
   be learned and revised: one idea per chapter, then points, steps, numbers,
   traps, words. */
(window.NOTES = window.NOTES || {}).ml = {
  lab: 'Machine learning',
  title: 'From a logbook of past orders to a prediction you can trust',
  why: 'Machine learning means getting a computer to find a pattern in past examples instead of being told the rule. The learning itself is one line of code. The craft is everything around it: asking a question the data can answer, choosing what the computer may look at, testing it on examples it has never seen, and noticing when the world changes. These notes follow one shop that wants to warn customers when a delivery will be late, using a logbook of 1,000 past orders.',
  picture: 'An apprentice revising from <b>past papers</b>. The logbook is the stack of past papers with the answers written in. Studying them is <b>training</b>. The real exam is next month\'s orders, which nobody has seen. An apprentice who memorises the past papers scores full marks on them and fails the exam, so a sensible teacher locks some papers in a drawer and uses them, <b>once</b>, as a mock exam. Almost every rule here is a way of keeping that mock exam fair.',
  onepage: [
    '<b>Frame it first:</b> when the prediction is made, what is predicted, from which facts, and what happens next. Most projects fail on the question, not the method.',
    '<b>Only use columns known at prediction time.</b> A column written after the event gives the answer away: that is leakage.',
    '<b>Clean, encode, scale.</b> Fix wrong units, duplicates and blanks; turn names into yes-or-no columns, never 1, 2, 3; put columns on one scale before measuring distance.',
    '<b>Three piles:</b> learn from 600, compare settings on 200, open the last 200 once. Choosing on the test pile makes its score lie.',
    '<b>Beat the laziest answer.</b> Saying "on time" for everything scores 80%. A score means nothing without its baseline.',
    '<b>Set the warning line by what mistakes cost,</b> not at half-way by habit. Here the cheapest line is 23 in 100.',
    '<b>More data or better columns?</b> Read the learning curve: if it has gone flat, more rows will not help.',
    '<b>A model is a photograph of the past.</b> Score it every week against what happened, alert when it slips, retrain on recent data.'
  ],
  chapters: [
    {
      title: 'The whole project in one walk',
      idea: 'One model, from a logbook of 1,000 orders to a warning on the order page. Each step is a check that keeps the score honest.',
      picture: 'Most past papers are for studying, a few for practice tests along the way, and one sealed envelope is the mock exam, opened once at the end. The real exam is next month.',
      steps: {
        title: 'One model, from the logbook to a live warning',
        items: [
          ['The problem', '200 of the last 1,000 orders were late, and customers found out by waiting. Nobody can write the rule.'],
          ['Write the question down', 'one row is one order; the label is "late"; the facts allowed are the five known at order time; the use is a line on the order page.'],
          ['Shuffle, then deal three piles', '600 training, 200 validation, 200 test (sealed); each with the same mix: 120, 40 and 40 late.'],
          ['Set the score to beat', 'always saying "on time" gets 160 of 200 test orders right and catches no late order.'],
          ['Train', 'the model reads 600 orders with answers; it gets 547 of 600 right, a flattering number because it has seen them.'],
          ['Practise on validation', '180 of 200; used again and again to pick a winner, so it slowly flatters too.'],
          ['Open the test pile once', '184 of 200 on unseen orders: catches 29 of 40 lates, misses 11, sends 5 needless warnings.'],
          ['Choose the warning line', 'a missed late costs about ten minutes on the phone, a needless warning about two. At 23 in 100: 37 of 40 caught, 16 needless, 62 minutes lost instead of 120.'],
          ['Switch it on', 'next month: 166 of 200 lates warned, 104 worried for nothing, 862 right against 800 for the baseline. At the half-way line it would score 904 right but catch only 139, losing 680 minutes against 548.']
        ]
      },
      numbers: [
        ['160', 'of 200: the baseline, always "on time"'],
        ['547 of 600', 'on orders it learned from: flattering'],
        ['184', 'of 200 on the sealed test pile'],
        ['23 in 100', 'the cheapest warning line'],
        ['62 vs 120', 'minutes lost at 23 against at 50'],
        ['166 of 200', 'late orders warned next month']
      ],
      traps: [
        ['More right answers means a better result.', 'At the 23 line it is right three fewer times and saves 58 minutes: the shop is better off.'],
        ['Deal the piles by date.', 'Shuffle first, or all of December lands in one pile.']
      ],
      terms: [
        ['label', 'the answer to predict, here late or on time'],
        ['training pile', 'the 600 orders the model learns from'],
        ['validation pile', '200 orders for practice tests while choosing settings'],
        ['test pile', '200 orders locked away and used once'],
        ['baseline', 'the score of the laziest possible answer'],
        ['needless warning', 'a warning for an order that arrived on time; a false alarm']
      ],
      remember: 'Question first, three piles, beat the baseline, and price the mistakes.'
    },
    {
      title: 'Is machine learning the right tool?',
      idea: 'Use a model only when there is a pattern, past examples with answers, and room for some mistakes. If someone can simply write the rule, write the rule.',
      picture: 'A recipe card against an experienced cook. The recipe is perfect for exact steps; you need the cook when the dish depends on judging heat, flour and weather together.',
      points: [
        'A rule written by a person ("over 30 km is late") got 143 of 200, behind the baseline of 160. Adding "52 km or a storm" reached 167, still behind the model\'s 184. Tick every condition and it warns nearly everyone.',
        'A model finds which numbers go with late orders. It <b>knows nothing about roads or vans</b>, which is why it fails without warning when the world changes.',
        'Most of the work is preparing data; the training itself is often one line.',
        'A trained model is <b>frozen</b>: it learns again only when someone retrains it.',
        'It can only be as good as the answers written in its data: if late orders were recorded as on time, it learns that faithfully.'
      ],
      tables: [{
        title: 'Rule, model, or neither yet?',
        head: ['Job', 'Answer', 'Why'],
        rows: [
          ['Add 20% tax; refuse passwords under twelve characters; remind at thirty days overdue', 'a written rule', 'known exactly, must be right every time'],
          ['Damage in returned-item photos (40,000 judged); who will cancel; sort 5,000 emails a day; minutes per delivery', 'machine learning', 'a tangled pattern, labelled examples, mistakes affordable'],
          ['Sales of a brand-new kind of product; loans with no record of repayment', 'neither yet', 'no past examples, or no answers: start recording'],
          ['Next week\'s lottery numbers from ten years of draws', 'neither', 'plenty of data, no pattern to learn']
        ]
      }, {
        title: 'What kind of answer is asked for?',
        head: ['Kind', 'Output', 'Examples'],
        rows: [
          ['Regression', 'a number', 'minutes late, Saturday\'s order count (forecasting), a used bike\'s price'],
          ['Classification', 'one category from a fixed list', 'late or on time, fraud or genuine, which department gets an email'],
          ['Clustering', 'groups nobody has named', 'customer types, delivery areas for vans'],
          ['Ranking', 'a list in order', 'search results for "kettle", support requests by urgency']
        ]
      }],
      traps: [
        ['95% accurate is good.', 'Not if 95 orders in 100 are on time: saying "on time" every time also scores 95% and catches nothing.'],
        ['100% on its own training data means ready.', 'That is what memorising looks like.'],
        ['The cleverest algorithm matters most.', 'The question, the columns and an honest test matter more.']
      ],
      terms: [
        ['model', 'what learning produces: numbers that turn an order\'s facts into a chance of being late'],
        ['algorithm', 'the recipe a learner follows to find the pattern'],
        ['accuracy', 'the share of predictions that turned out right'],
        ['regression', 'predicting a number'],
        ['classification', 'predicting which category something belongs to'],
        ['clustering', 'finding groups when nobody has named them in advance'],
        ['ranking', 'putting a list in order, best first'],
        ['pattern', 'a regular link between the facts and the answer, steady enough to learn']
      ],
      remember: 'Pattern, labelled examples, affordable mistakes: otherwise write the rule.'
    },
    {
      title: 'Frame it: one sentence before any code',
      idea: 'Write one sentence: when the prediction is made, what is predicted, from which facts, and what happens next. Each part rules something out.',
      picture: 'A past paper with the answers printed in the margin. The apprentice scores full marks and has learned nothing, because the real exam has no margin.',
      tables: [{
        title: 'The framing sentence for the shop',
        head: ['Part', 'For the shop', 'Rules out'],
        rows: [
          ['When', 'the moment the order is placed', 'any fact that only exists later, like the signature time'],
          ['What', 'late or on time', 'vague goals such as "improve delivery"'],
          ['From which facts', 'distance, courier, weather forecast, weekday, weight', 'columns that only count rows, like the order number'],
          ['What happens next', 'a warning line on the order page', 'a prediction nobody acts on'],
          ['How it is scored', 'lates caught against needless warnings', 'arguing after launch about whether it worked']
        ]
      }, {
        title: 'Pick the columns: what each choice scored (test pile of 200, then 1,000 live orders)',
        head: ['Columns', 'Mock exam', 'Live', 'Lesson'],
        rows: [
          ['the five honest columns', '184', '904', 'the real model'],
          ['plus signed-for delay', '199', '803, catching 3 lates', 'leakage: perfect on paper, useless live'],
          ['the leak alone', '198', '800', 'it was all leak'],
          ['order number', '183', '899', 'a counting column adds nothing real'],
          ['no columns', '160', '', 'the baseline']
        ]
      }],
      points: [
        'The signed-for delay is written <b>after</b> the parcel arrives, so it will not exist when a real prediction is needed. The model leans on it completely.',
        'Remove every column that is filled in after the event.'
      ],
      traps: [
        ['A 99% test score means a great model.', 'Suspect leakage: a column that gives away the answer in the logbook but not in real use.']
      ],
      terms: [
        ['feature', 'a column the model is allowed to learn from'],
        ['leakage', 'a column that gives away the answer but will not exist at prediction time'],
        ['held-back pile', 'orders the model never learned from, used as a mock exam'],
        ['leans on', 'how much of the model\'s decision comes from a column']
      ],
      remember: 'If it is written after the event, it is not a feature.'
    },
    {
      title: 'Data and features: the model only sees numbers',
      idea: 'A model never reads "storm" or "Heron". Make the rows true, then turn every column into numbers without adding a meaning that is not there.',
      picture: 'Past papers with misprints: distances in the wrong unit, one question stapled in sixty times, the weather missing on stormy days. A diligent apprentice learns the misprints too.',
      tables: [{
        title: 'Clean the logbook (right answers on 1,000 live orders)',
        head: ['What was fixed', 'Live score'],
        rows: [
          ['nothing: 660 rows, with metres, duplicates and blanks', '743'],
          ['blanks only', '777'],
          ['metres converted to kilometres', '824'],
          ['metres and duplicates: 600 rows', '875'],
          ['all three', '904, the clean model']
        ]
      }, {
        title: 'Turn the courier\'s name into numbers',
        head: ['Encoding', 'Mock · live', 'What happened'],
        rows: [
          ['numbered alphabetically', '181 · 872', 'Kestrel learned as 19.5% late against a real 10.8%'],
          ['numbered by sign-up order', '184 · 904', 'right by luck only'],
          ['one yes-or-no column each (one-hot)', '184 · 904', 'matches the logbook, every time']
        ]
      }, {
        title: 'Put the columns on one scale (nearest neighbours, of 200)',
        head: ['Setup', 'Right'],
        rows: [
          ['kilometres, unscaled', '169'],
          ['metres, unscaled', '159, with different neighbours'],
          ['one scale', '174, in kilometres or metres alike']
        ]
      }],
      points: [
        'Each fault teaches something false: <b>wrong units</b> make some trips look a thousand times longer, <b>duplicates</b> count one order many times, <b>blanks</b> on stormy days hide the storm.',
        'Shirt numbers: nobody thinks number 3 is three times number 1, but arithmetic does. Give each name its own column.',
        'Scaling matters whenever a method measures distance or adds columns, as nearest neighbours does: a column in big units drowns the rest.',
        'Whatever is done to the logbook must be done, <b>identically</b>, to every live order.'
      ],
      traps: [
        ['Courier codes 1, 2, 3 are just labels.', 'The model treats them as amounts.'],
        ['Units do not matter to a model.', 'Change kilometres to metres and every nearest-neighbour answer changes.']
      ],
      terms: [
        ['duplicate', 'the same order saved more than once'],
        ['blank', 'a cell with nothing in it; a missing value'],
        ['unit', 'what a number is measured in'],
        ['category', 'a column whose values are names, not amounts'],
        ['encoding', 'the way a name is turned into numbers'],
        ['one-hot', 'one yes-or-no column per name'],
        ['nearest neighbours', 'a learner that finds the most similar past examples and takes a vote'],
        ['scaling', 'rewriting every column so a typical value is about the same size']
      ],
      remember: 'True rows, names as yes-or-no columns, one scale, same recipe live.'
    },
    {
      title: 'Test it honestly: three piles, one locked',
      idea: 'The only score that matters is on orders the model has never seen and nothing was chosen on.',
      picture: 'Sitting the mock exam forty times and reporting your best mark. Each sitting is honest. The best of forty is partly luck, and the real exam does not repeat the luck.',
      tables: [{
        title: 'Three piles',
        head: ['Pile', 'Used for', 'The apprentice\'s version'],
        rows: [
          ['Training, 600', 'the model adjusts itself to fit these', 'past papers, answers included'],
          ['Validation, 200', 'comparing settings, as often as you like', 'practice tests'],
          ['Test, 200', 'one final score after every choice', 'the sealed mock exam']
        ]
      }, {
        title: 'Peeking at the test pile: reported against real',
        head: ['Choice', 'Reported', 'Real'],
        rows: [
          ['one setting', '82.0%', '82.7%'],
          ['best of 5, chosen on the test pile', '90.5%', '87.9%'],
          ['best of 40, chosen on the test pile', '92.5%', '87.8%'],
          ['chosen on the validation pile', '89.5%', '90.1%']
        ]
      }, {
        title: 'Beat the laziest answer (baseline against model)',
        head: ['Late orders in 100', 'Baseline', 'Model', 'Lates caught'],
        rows: [
          ['20', '81.4%', '90.1%', '128 of 186'],
          ['2', '97.8%', '98.1%', '7 of 22'],
          ['50', '50.6%', '84.9%', '']
        ]
      }],
      points: [
        'When one answer is rare, accuracy hides everything: count the <b>lates caught</b> and the needless warnings instead.',
        '<b>Cross-validation:</b> with a small logbook, one split can be off by many points. Single splits ranged 85.0% to 97.5% around a real 88.3%. Five turns each, averaged, ranged only 88.5% to 89.5%.',
        'Once you change anything because of the test score, the test pile has become a practice pile.'
      ],
      numbers: [
        ['+4.7', 'points of flattery from choosing the best of 40 on the test pile'],
        ['97.8%', 'the baseline when only 2 in 100 are late'],
        ['85–97.5', 'the range of single-split scores'],
        ['88.5–89.5', 'the range with five-fold cross-validation']
      ],
      traps: [
        ['The best test score among many tries is the real score.', 'It is the best of many lucky draws, and the gap grows with every setting tried.'],
        ['One train-test split is enough.', 'On a small dataset it can mislead by many points.']
      ],
      terms: [
        ['setting', 'a choice made before learning, such as which columns; a hyperparameter'],
        ['peeking', 'using the test pile to make a choice'],
        ['reported score', 'the test-pile score of the model you kept'],
        ['real score', 'what that model gets on next month\'s orders'],
        ['imbalance', 'one answer far more common than the other'],
        ['recall', 'the share of real lates that were caught'],
        ['split', 'one way of dealing the logbook into learn and test parts'],
        ['fold', 'one of the equal parts, each taking a turn as the test'],
        ['cross-validation', 'testing on every fold in turn and averaging']
      ],
      remember: 'Practise on validation, open the test once, and always quote the baseline.'
    },
    {
      title: 'Judge it: two ways to be wrong',
      idea: 'The model gives each order a chance of being late. Where to draw the warning line depends on what each mistake costs: a business decision, not a technical one.',
      picture: 'A forecaster deciding when to say "take an umbrella". At a 10% chance of rain people carry umbrellas for nothing; wait for 90% and they get wet. The right line depends on how bad wet is.',
      tables: [{
        title: 'Moving the warning line (missed late about 10 minutes, needless warning about 2)',
        head: ['Line', 'Caught', 'Missed', 'Needless', 'Minutes lost'],
        rows: [
          ['80 in 100', '20', '20', '0', '200'],
          ['50 in 100', '29', '11', '5', '120'],
          ['23 in 100', '37', '3', '16', '62, the cheapest'],
          ['10 in 100', '39', '1', '37', '84']
        ]
      }, {
        title: 'More data, or better columns? (score on new orders)',
        head: ['Orders learned from', 'Distance only', 'Five columns'],
        rows: [
          ['10', '65.2%', '52.0%'],
          ['160', '80.9%', '88.9%'],
          ['2,560', '80.6%', '90.0%']
        ]
      }],
      points: [
        'Every order lands in one of <b>four boxes</b>: warned and late, warned and on time, not warned and late, not warned and on time.',
        'Lower the line: more lates caught, more needless warnings. Raise it: the opposite. If both mistakes cost the same, the line sits near half-way; costly warnings push it up.',
        'The distance-only model goes flat near 81% however much data it gets: <b>underfitting</b>. More of the same rows will not help; new columns will.',
        'Draw the learning curve: still climbing, collect more; flat, add columns.'
      ],
      traps: [
        ['The line belongs at 50 in 100.', 'That is habit. Read the cheapest line off the four boxes.'],
        ['More data always fixes a weak model.', 'Revising geography from a history book: more pages of history will not help.']
      ],
      terms: [
        ['chance', 'the model\'s estimate, from 0 to 100, that an order will be late'],
        ['threshold', 'the warning line: the chance above which a warning is sent'],
        ['false negative', 'a missed late: a late order that got no warning'],
        ['false positive', 'a needless warning'],
        ['confusion matrix', 'the four boxes: what was said against what happened'],
        ['learning curve', 'score against how many examples the model learned from'],
        ['plateau', 'the flat part of the curve'],
        ['underfitting', 'a model too simple to catch the pattern, however much data it gets']
      ],
      remember: 'The model gives chances; the shop chooses the line by what mistakes cost.'
    },
    {
      title: 'Ship and watch: a model is a photograph of the past',
      idea: 'A model can go wrong while nobody touches it, because the world moves and the model stands still. Launching is the middle of the job.',
      picture: 'A road map printed last year: exactly as accurate as the day it was printed. The roads changed, and the map cannot know.',
      steps: [{
        title: 'The loop after launch',
        items: [
          ['Predict', 'each new order gets a chance of being late, and a warning above the line'],
          ['Record', 'save the prediction and, once the parcel arrives, what happened'],
          ['Compare', 'every week, score last week\'s predictions against reality'],
          ['Retrain', 'when the score slips, learn again from recent orders'],
          ['Same recipe', 'prepare live orders with the same code as the logbook, or suffer training-serving skew']
        ]
      }, {
        title: 'Twelve weeks after launch (the drift walkthrough)',
        items: [
          ['Weeks 1 to 4', '250 orders a week; week 1 scores 90.0% (225 right) against a baseline of 79.6%; then 89.6% each week.'],
          ['Week 5', 'a fourth courier, Magpie, cheaper and slower (about half late), takes 28 orders. The model has never seen the name and treats it like Kestrel, the most reliable. Score 86.0%.'],
          ['Week 8', 'Magpie carries 96 orders; score 79.2%, catching 30 of 77 lates. Every software dashboard is green.'],
          ['Why no alarm', 'monitoring asked whether the software was running. Nobody asked whether the answers were right, which needs the real arrival times.'],
          ['An alert', 'two weeks running below 85%: weeks 6 and 7 scored 83.2% and 80.4%, so it would ring after week 7. The cause, a new name in the courier column, takes minutes to find.'],
          ['Retrain on weeks 5 to 8', '1,000 recent orders, 268 of them Magpie\'s: week 9 scores 90.4%. Weeks 9 to 12: 880 right against 771 frozen, 238 against 119 of 316 lates caught. Frozen, week 12 would be 75.6%.']
        ]
      }],
      numbers: [
        ['90.0% → 79.2%', 'weeks 1 to 8, with nobody touching the model'],
        ['75.6%', 'where the frozen model ends by week 12'],
        ['85%', 'the alert line, two weeks running'],
        ['880 vs 771', 'right answers after retraining, against frozen']
      ],
      points: [
        'Watch the <b>inputs</b> for surprises today, such as a courier name never seen in training, and the <b>weekly score</b> once the answers arrive.',
        'Retraining only helps once the new pattern is in the data: retrain before week 5 and nothing improves. In a steady world it changes little.'
      ],
      traps: [
        ['No errors in the logs means the model is fine.', 'A wrong prediction looks exactly like a right one until the parcel arrives.'],
        ['A model keeps learning from new orders by itself.', 'It is frozen until someone retrains it.']
      ],
      terms: [
        ['drift', 'the world changing after launch, so the learned pattern stops fitting'],
        ['weekly score', 'the share of last week\'s orders called correctly, counted once parcels arrive'],
        ['frozen', 'never retrained since launch'],
        ['retrain', 'let the model learn again from recent orders'],
        ['training-serving skew', 'preparing live data differently from training data']
      ],
      remember: 'Score it weekly against reality, alert on a slide, retrain on recent data.'
    }
  ],
  check: [
    ['What is machine learning, in one sentence?', 'Getting a program to work out a rule from past examples with known answers; the model is judged on examples it has never seen.'],
    ['When should we not use machine learning?', 'When a rule can be written down, when there are no past examples with answers, or when no mistake is acceptable.'],
    ['Classification or regression?', 'Classification predicts a category, such as late or on time; regression predicts a number, such as minutes late.'],
    ['What is a feature, and what is a label?', 'A feature is a column the model may learn from; the label is the answer column. Every feature must be known when the prediction is needed.'],
    ['The test score is 99% and live results are terrible. Why?', 'Leakage: a column that gave the answer away in the logbook does not exist at prediction time. The signed-for delay scored 199 of 200 and 803 live.'],
    ['Why three piles?', 'Learn from training, compare settings on validation as often as needed, open the test pile once so its score was not chosen for.'],
    ['What goes wrong if we tune on the test set?', 'The reported score becomes the best of many lucky draws: best of 40 reported 92.5%, real 87.8%.'],
    ['The model is 98% accurate. Is that good?', 'Ask the baseline first. If 98 in 100 are on time, always saying "on time" also scores 98%. Count the rare cases caught.'],
    ['Why not turn a category into 1, 2, 3?', 'Arithmetic treats the numbers as amounts. Use one yes-or-no column per name (one-hot).'],
    ['When does scaling matter?', 'Whenever the method measures distance or adds columns, as nearest neighbours does.'],
    ['How do you pick the threshold?', 'By what each mistake costs, read off the four boxes. For the shop, 23 in 100 lost 62 minutes against 120 at half-way.'],
    ['More data or better features?', 'Draw the learning curve: climbing, collect more; flat, add columns. Distance alone stalls near 81%; five columns reach 90%.'],
    ['What is cross-validation for?', 'A steadier score from a small dataset: test on each fold in turn and average. Single splits ranged 85.0% to 97.5%.'],
    ['The model was fine at launch and is worse now. Nobody changed it.', 'Drift. Score predictions against real outcomes weekly, alert on a fall, retrain on recent data.'],
    ['Why did no dashboard warn the shop?', 'Software monitoring checks the system is running, not that its answers are right; that needs real outcomes or a check on surprising inputs.'],
    ['What is training-serving skew?', 'Preparing live data differently from training data, such as training on kilometres and feeding metres.']
  ]
};
