/* Revision notes for the classic machine learning lab: the printable PDF is
   built from this file (print.html?lab=classic). Everything the lab teaches,
   written to be learned and revised: one idea per chapter, then points,
   steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).classic = {
  lab: 'Before the network',
  title: 'Four little machines that still run the world',
  why: 'Most real decisions are still made by small, fast, explainable machines, not neural networks. These notes cover the four classics, nearest neighbours, the decision tree, k-means clustering and the perceptron line with its modern logistic upgrade, plus the shadow trick (PCA), and the one question that picks between them: what do you actually have?',
  picture: 'A <b>new kid joins the class</b>. You could ask the nearest neighbours what they needed. You could play twenty questions with a flowchart. You could notice the class already sorts itself into groups, like crowds forming round <b>food trucks</b>. Or you could draw one line across a chart and nudge it each time you guess wrong. Four machines, one picture each.',
  onepage: [
    '<b>First ask what you have:</b> labels (learn a rule), no labels (find structure), or memories (compare to the most similar past cases).',
    '<b>Nearest neighbours</b> stores every example and lets the k closest vote. No training, but every answer measures distance to everything.',
    '<b>A decision tree</b> asks greedy yes/no questions. It is the one machine a teacher can read aloud, and one learner can rebuild it.',
    '<b>k-means</b> parks trucks, assigns each learner to the nearest, moves each truck to the middle, and repeats. It always settles, not always well.',
    '<b>The perceptron</b> tilts a line away from each mistake and stops when none are left. The widest margin is safest; logistic regression adds a confidence.',
    '<b>PCA</b> flattens many columns into a shadow that keeps the most spread. Spread is not meaning: colour it and check.',
    '<b>Pick by what you need:</b> a verdict today (neighbours), a reason (tree), groups (k-means), a cheap calibrated confidence (logistic line), features learned from raw signal (a network).'
  ],
  chapters: [
    {
      title: 'Three moves, and the question that picks the machine',
      idea: 'The first machine-learning question is never "which algorithm". It is "what do you actually have": labels, structure, or memories.',
      picture: 'A new colleague asks how to decide something. Sometimes you hand them the policy manual (a rule). Sometimes you say "look how the folders are already organised" (structure). Sometimes "find the most similar past case and do what we did then" (memory).',
      tables: [{
        title: 'The three moves',
        head: ['Move', 'Needs', 'Machines'],
        rows: [
          ['Learn a rule (supervised)', 'labelled examples', 'trees, lines, networks'],
          ['Find structure (unsupervised)', 'no labels at all', 'food trucks (k-means), the shadow trick (PCA)'],
          ['Compare to memory (lazy)', 'labels, but no training step', 'nearest neighbours']
        ]
      }, {
        title: 'What do you actually have?',
        head: ['Job', 'Move', 'Why'],
        rows: [
          ['Predict who needs support next term from last year\'s outcomes', 'learn a rule', 'last year\'s outcomes are labels'],
          ['Split this year\'s intake into reading groups before any assessment', 'find structure', 'no labels exist yet'],
          ['A learner joins mid-term: which group fits best, today?', 'compare to memory', 'one case, decided now, against remembered examples'],
          ['Flag sessions like those tutors marked for review', 'learn a rule', '"previously marked" means labelled'],
          ['Sort parent messages by theme before anyone reads them', 'find structure', 'clustering; a person names the groups after'],
          ['Find the five most similar past learners and what helped them', 'compare to memory', 'the question is "who is most similar"']
        ]
      }],
      steps: {
        title: 'The new kid through four machines (the walkthrough)',
        items: [
          ['Nearest neighbours', '22 minutes of reading a day, comprehension 47. Of 31 past learners, the five closest all needed support: needs support.'],
          ['Twenty questions', 'the tree\'s first question, comprehension under 55? The kid scores 47: flag for support. A learner on 60 would face "fewer than 15 minutes a day?"'],
          ['Food trucks', 'sixty unlabelled learners; three trucks settle into three reading groups: few minutes and low scores, middling, many minutes and top scores. The kid joins the first.'],
          ['The 1958 line', 'starts with 17 of 24 labelled learners on the wrong side; each mistake tilts it; after 7 nudges no mistakes are left. The kid lands on the support side.'],
          ['Pick the machine', 'labels: neighbours, tree or line; none: the trucks. Need a verdict today: neighbours; a reason read aloud: tree; a fast confidence: line; unnamed groups: trucks.']
        ]
      },
      traps: [
        ['Start by choosing the best algorithm.', 'Start with what you have; the wrong move wastes more projects than the wrong machine.']
      ],
      terms: [
        ['label', 'the recorded right answer for one example, written by a person'],
        ['supervised', 'learning a rule from labelled examples'],
        ['unsupervised', 'finding structure in data nobody labelled'],
        ['lazy learning', 'no rule and no training: store the examples, compare at question time'],
        ['clustering', 'finding groups in unlabelled data']
      ],
      remember: 'Labels, structure or memories: what you have picks the move.'
    },
    {
      title: 'Nearest neighbours: a filing cabinet and a tape measure',
      idea: 'No training at all: keep every labelled example, and let the k closest vote on each new case.',
      picture: 'Moving to a new town and asking where to buy bread. Ask one neighbour and you inherit their mistakes. Ask seven and one crank cannot mislead you. Ask the whole town and you get the average answer to a question about your street.',
      points: [
        'The simplest machine is often good enough, and always worth running first.',
        '<b>k = 1</b> lets one wrongly recorded learner decide: a learner landing next to that one corrupted memory gets its wrong verdict. With <b>k = 7</b> the same record is outvoted six to one.',
        'Small k trusts few voices and draws twitchy borders; big k is calm but blurs real local pockets. <b>k = 31</b> just returns the class majority.',
        'Pick an odd k so votes cannot tie, keep it modest (5 to 15), and tune it on held-out data.',
        'The cost nobody mentions: every answer measures distance to <b>everything</b>, every time. Thirty-one learners is free; thirty-one million needs an approximate-neighbour index, which is why vector databases exist.',
        'Distance treats every column\'s units as comparable: put columns on comparable scales first, or income in dollars drowns age in years.'
      ],
      traps: [
        ['k = 1 gives maximum sensitivity.', 'It gives one mislabelled record a region of the map forever.'],
        ['99% in the demo means ready for production.', 'Lazy learning pays at question time; at millions of rows it is unusably slow without an index.']
      ],
      terms: [
        ['nearest neighbours', 'answer by finding the k most similar stored examples and taking a vote'],
        ['k', 'how many neighbours vote'],
        ['lazy learner', 'no training step: all the work happens when a question arrives'],
        ['decision regions', 'the map of which verdict each spot on the chart would get'],
        ['vector database', 'a store built to find the most similar saved examples quickly, even among millions'],
        ['approximate-neighbour index', 'a shortcut that finds near-enough neighbours without measuring every row']
      ],
      remember: 'Store everything, vote with k, scale the columns, and pay at question time.'
    },
    {
      title: 'Twenty questions: the decision tree',
      idea: 'A tree learns a flowchart of yes/no questions, each chosen greedily to make the groups as one-sided as possible. It is the one machine that turns into a sentence.',
      picture: 'A triage nurse\'s flowchart. "Fever above 38?" is a good first question because each branch is more decided than the waiting room was. "Born on a Tuesday?" splits the room and decides nothing.',
      points: [
        'Each candidate question buys some <b>purity</b>, from 0 (decides nothing) to 0.50 (one question sorts the whole room). The best first question here is worth roughly triple the worst.',
        '<b>Greedy:</b> every question is the best split now, with no looking ahead. That is why trees are fast, and why a bad early question can never be fixed later.',
        'Grown deep enough, it carves a rectangle around every learner: perfect on the class it studied, worse on the twelve held-out learners. That is <b>overfitting</b>; cap the depth or prune.',
        '<b>Unstable:</b> move one learner by a few minutes a day and boundaries shift across the whole chart, because one early choice cascades. Forests of many voting trees fix it, at the cost of readability.',
        'Why it is forgiven: "comprehension under 55, or fewer than 15 minutes a day, so flag" can be read aloud and defended. That sentence is worth several points of accuracy.'
      ],
      traps: [
        ['Let the tree grow until it is perfect on training data.', 'It memorises noise. Judge only on data it never saw.'],
        ['A tree that changed after one week of data is broken.', 'That is what trees do; average many (a forest) if stability matters.']
      ],
      terms: [
        ['decision tree', 'a flowchart of yes/no questions learned from labelled examples'],
        ['split', 'one yes/no question that divides the learners in two'],
        ['purity', 'how one-sided a group is: all one label is pure'],
        ['greedy', 'always taking the best next question, never looking ahead'],
        ['depth', 'how many questions deep the tree may go'],
        ['overfitting', 'fitting the training class so closely it does worse on new learners'],
        ['held-out learners', 'learners kept aside to test on people it never saw'],
        ['unstable', 'a small change in the data rebuilding the whole tree'],
        ['forest', 'many trees that vote, steadier than one']
      ],
      remember: 'A tree is its own explanation, and one learner can rebuild it.'
    },
    {
      title: 'The food trucks: k-means clustering',
      idea: 'With no labels at all, park k trucks, let everyone walk to the nearest, move each truck to the middle of its crowd, and repeat until nothing moves.',
      picture: 'Food trucks at a festival. Park anywhere, watch where queues form, move to the middle of your queue, repeat. Nobody labels the crowds; the trucks find them, unless two trucks start in the same corner and split one crowd forever.',
      steps: {
        title: 'The rhythm',
        items: [
          ['Park', 'put k trucks somewhere on the chart'],
          ['Assign', 'every learner joins their nearest truck\'s group'],
          ['Update', 'every truck moves to the centre of its group'],
          ['Repeat', 'until nothing moves: each beat can only shrink total walking distance, so it always settles'],
          ['Check and name', 'naming the groups, and checking they are real, is a person\'s job']
        ]
      },
      points: [
        'It settles in the <b>nearest valley</b>, not the best. One bad starting parking settles about 78% worse than the best, two trucks splitting one crowd, and no amount of stepping escapes.',
        'Restart from several parkings and keep the best; treat any single run as one opinion.',
        '<b>Choosing k is your job.</b> More trucks always reduce walking distance, so never pick k by that number alone. Look for where one more truck stops buying much, then eyeball the groups.',
        'Clustering always finds groups, even in random noise. Check a group means something before acting on it.'
      ],
      numbers: [
        ['60', 'unlabelled learners sorted into three reading groups'],
        ['~78%', 'worse: a bad starting parking, trapped for good']
      ],
      traps: [
        ['A better score means better clusters.', 'Four trucks can split a real crowd and still lower the distance.'],
        ['One run of k-means is the answer.', 'Restart from several parkings.']
      ],
      terms: [
        ['k-means', 'clustering by alternating assign and update steps around k centres'],
        ['assign', 'every learner joins the nearest truck\'s group'],
        ['update', 'every truck moves to the centre of its own group'],
        ['total distance', 'everyone\'s walk added up: what each step shrinks'],
        ['local trap', 'a parking the two moves cannot escape though a better one exists'],
        ['unlabelled', 'nobody wrote answers: groups come from the data alone']
      ],
      remember: 'Assign, update, repeat; restart a few times, and you choose k.'
    },
    {
      title: 'The 1958 machine: one line, three eras',
      idea: 'The perceptron tilts a straight line away from each mistake and never moves after a success. Modern versions pick the safest line and turn distance into confidence.',
      picture: 'Learning to park by nudging: every time you clip the kerb you turn a little away, and you never adjust after a clean park. It works, it is crude, and it stops improving the moment it stops failing.',
      tables: [{
        title: 'Three eras of the same line',
        head: ['Era', 'Idea', 'What it gives'],
        rows: [
          ['1958: learn by mistakes', 'find a learner on the wrong side, tilt the line away', 'a perfect line, if one exists; it then stops for good'],
          ['All perfect: which line?', 'among lines with zero mistakes, prefer the widest margin', 'the most room for next term\'s slightly different learners'],
          ['Today: confidence (logistic regression)', 'distance from the line squashed into a probability', '51% treated differently from 99%; the first model any sensible team tries']
        ]
      }],
      points: [
        'It started with 17 of 24 learners on the wrong side and needed 7 nudges to reach zero mistakes.',
        'It only <b>converges</b> when a perfect straight line exists. If the classes overlap, mistakes never run out and it lurches forever: use the logistic line or a bendier machine.',
        'Three perfect lines can differ almost <b>tenfold</b> in margin. Correctness is a pass mark; margin is the safety rating.',
        'The logistic line multiplies each column by its own number, adds them up and squashes the total into 0 to 1: a calibrated confidence (a stated 70% comes true about 70 times in 100), fast and cheap to retrain.'
      ],
      numbers: [
        ['17 of 24', 'learners on the wrong side at the start'],
        ['7', 'nudges to zero mistakes'],
        ['~10×', 'difference in margin between perfect lines']
      ],
      traps: [
        ['Two models at 100% on training data are interchangeable.', 'The wider margin is safer on new data.'],
        ['A perceptron that never settles needs more patience.', 'The classes overlap; no perfect line exists.']
      ],
      terms: [
        ['perceptron', 'the 1958 line that tilts away from each mistake'],
        ['converged', 'no mistakes left, so it stops forever'],
        ['margin', 'the gap between the line and the nearest learner on either side'],
        ['logistic regression', 'the line with distance turned into a probability'],
        ['confidence', 'how far a learner sits from the line, as a probability'],
        ['calibrated', 'a stated 70% coming true about 70 times in 100']
      ],
      remember: 'Nudge on mistakes, prefer the widest margin, and report a confidence.'
    },
    {
      title: 'The lamp and the shadow: PCA',
      idea: 'Flatten many columns into one or two by choosing the angle whose shadow keeps the most spread. The machine sees spread, not meaning.',
      picture: 'Holding an object up to a lamp. Some angles throw a shadow that keeps the shape recognisable; some flatten it to a blob. The object never changes, only how much survives the flattening.',
      points: [
        'When columns tell one story, one angle near the diagonal keeps almost all the spread in a single line: <b>dimensionality reduction</b>, hundreds of columns down to one or two.',
        'When the brightest shadow lies: on a second set, the favourite angle keeps the most spread because minutes vary wildly, yet the two groups are shuffled together in it. The dimmer shadow at 90 degrees shows them in two clean runs.',
        'Colour the shadow with something you care about, and try more than one angle, before trusting it.',
        'Flatten first, look second: a shadow shows clusters, outliers and nonsense before any model is chosen. The flat charts of word embeddings are shadows too.'
      ],
      traps: [
        ['The 2D plot is one blob, so there are no groups.', 'Groups separated along a low-spread direction flatten into the blob.']
      ],
      terms: [
        ['projection', 'flattening the points onto one line: the shadow'],
        ['spread', 'how much the points differ from each other'],
        ['spread kept', 'the share of the original spread surviving in the shadow'],
        ['principal component', 'the angle that keeps the most spread'],
        ['dimension', 'one column of the data'],
        ['PCA', 'principal component analysis: the lamp-and-shadow trick']
      ],
      remember: 'Shadows keep spread, not meaning: colour them before you believe them.'
    },
    {
      title: 'Which machine for which job',
      idea: 'Ask what the job\'s awkward constraint is. The network wins only where nobody can write the columns down.',
      picture: 'Nobody carries one tool. The electrician asks what this job\'s awkward constraint is: the space, the material, the deadline.',
      tables: [{
        title: 'Six jobs, six machines',
        head: ['Job', 'Machine', 'Why'],
        rows: [
          ['Every flag explainable in one sentence a teacher can defend', 'decision tree', 'a tree is its explanation'],
          ['No assessments yet; find natural reading groups', 'k-means', 'the one purely unsupervised job'],
          ['Forty columns per learner; see the data\'s shape first', 'a shadow first (PCA)', 'flatten, then look, colouring to check'],
          ['Thirty learners, odd pockets of need, a decision today', 'nearest neighbours', 'no training step; local voting handles odd pockets'],
          ['A per-learner probability in microseconds, retrained nightly', 'the confidence line (logistic)', 'calibrated, fast, cheap: the boring choice, deliberately'],
          ['Flag struggling readers from raw audio', 'a neural network', 'the features must be learned from raw signal']
        ]
      }],
      points: [
        'Everything else went to a machine that is smaller, faster, cheaper to run and easier to defend in a meeting.',
        'Scale columns before anything that measures distance: neighbours and k-means.'
      ],
      traps: [
        ['A neural network is the modern default.', 'It won one job of six: the one with no ready-made columns.']
      ],
      terms: [
        ['explainable', 'a person can read the rule aloud and defend it'],
        ['features', 'the columns each learner is described by'],
        ['probability', 'a confidence between 0 and 1, not just yes or no'],
        ['retrain', 'rebuild the machine on fresh data'],
        ['neural network', 'layers that learn their own features from raw data']
      ],
      remember: 'The network earns its cost only when nobody can write the columns.'
    }
  ],
  check: [
    ['What is the first question in machine learning?', 'What do you actually have: labels (learn a rule), no labels (find structure), or memories (compare to similar cases)?'],
    ['How does nearest neighbours decide?', 'It stores every labelled example and lets the k closest vote; there is no training step.'],
    ['Should k be 1 for maximum sensitivity?', 'No: one mislabelled record then owns a region. Use a modest odd k (5 to 15), tuned on held-out data.'],
    ['A nearest-neighbour model is perfect in the demo and slow in production. Why?', 'It measures distance to every stored example at question time; at millions of rows it needs an approximate-neighbour index.'],
    ['Adding income in dollars next to age made a distance model worse. Why?', 'The biggest-ranged column decides who is near. Scale the columns first.'],
    ['How does a decision tree choose its questions?', 'Greedily: the question that makes the groups most one-sided now, never looking ahead.'],
    ['Why not grow the tree until it is perfect on training data?', 'It memorises noise, one rectangle per learner, and does worse on held-out learners. Cap depth or prune.'],
    ['The tree changed completely after a week of new data. Broken?', 'No: one different early split cascades. A forest of voting trees is the cure, at the cost of readability.'],
    ['Describe the k-means rhythm.', 'Assign each point to the nearest centre, move each centre to the middle of its group, repeat until nothing moves.'],
    ['k-means split an obvious group and the score improved. Why?', 'It settles in the nearest valley; a bad start can be about 78% worse. Restart several times and keep the best.'],
    ['How do you choose k for k-means?', 'The machine cannot: more clusters always lower distance. Find where one more stops helping, then check the groups yourself.'],
    ['The perceptron never settled. Why?', 'It converges only if a perfect straight line exists; overlapping classes need the logistic line or a bendier machine.'],
    ['Two lines are both 100% on training data. Interchangeable?', 'No: the widest margin leaves the most room for new data.'],
    ['What does logistic regression add to the line?', 'Distance from the line turned into a calibrated probability, fast and cheap to retrain.'],
    ['A 2D projection showed one blob. Are there no groups?', 'Not necessarily: PCA keeps spread, not meaning. Colour the shadow and try other angles.'],
    ['Why use a 1950s line instead of a neural network?', 'Ready-made columns, a calibrated probability, nightly retraining and audits: the line ships faster, runs cheaper and explains itself.']
  ]
};
