/* Revision notes for the AI lab: the printable PDF is built from this file
   (print.html?lab=ai). Everything the lab teaches, written to be learned and
   revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).ai = {
  lab: 'AI',
  title: 'From hand-written rules to machines that write',
  why: 'Artificial intelligence sounds like one invention. It is a family name, given to any machine that does a job which would take thinking if a person did it. Some follow rules a person wrote down, some try thousands of possibilities and keep the best, some work a rule out from examples, and the newest write and draw. Knowing which kind is inside a product tells you what it is good at, how it fails, and who has to keep an eye on it.',
  picture: 'One workshop, four workers. The <b>clerk</b> follows a rulebook to the letter and can always say which rule was used. The <b>navigator</b> has a map and tries routes until one works. The <b>apprentice</b> was given no rules, only a logbook of what happened before, and worked out a rule of thumb from it. The <b>writer</b> has read a whole library and can continue any sentence, whether or not the result is true. Almost every product sold as AI has one of these four inside it.',
  onepage: [
    '<b>AI is a family</b>, not one machine: any machine doing a job that would take thinking if a person did it.',
    '<b>Ask one question first:</b> who put the know-how in, and how? A person wrote it, the machine searched for it, or the machine worked it out from examples.',
    '<b>Rules</b> are exact, cheap and explain every answer, but know only what somebody thought to write. Ten yes-or-no facts already make 1,024 situations.',
    '<b>Search</b> needs a clear goal, the legal moves and time to try them. All the cleverness is in the order of trying.',
    '<b>Machine learning</b> turns past examples into a rule nobody wrote. Mark it on cases it has never seen; its own examples flatter it.',
    '<b>Deep learning</b> is the same idea with millions of numbers in layers: photos, sound and language come within reach, and nobody can read the rule.',
    '<b>Generative AI</b> writes what is likely to come next, which is not always what is true, in the same confident voice.',
    '<b>Use it well:</b> arithmetic stays ordinary software, a learner copies the unfairness in its examples, and a person answers for every machine decision.'
  ],
  chapters: [
    {
      title: 'What counts as AI: four jobs, four kinds',
      idea: 'AI is a family name. What separates the members is where the know-how comes from: written down by a person, found by searching, worked out from examples, or produced by continuing what was read.',
      picture: 'A workshop taking on four workers for four jobs. You would not ask the one who follows a rulebook to write the adverts, or the one who writes adverts to decide refunds. Knowing which worker suits which job is most of what there is to know about AI.',
      points: [
        'The shop owner says "add AI". Nobody can say what that means, because AI is not one thing. So the team lists four jobs that eat their week.',
        'Each family member sits inside the one before: <b>AI</b> contains <b>machine learning</b> (learns from examples), which contains <b>deep learning</b> (many layers), which contains <b>generative AI</b> (produces new text or pictures).',
        'Rules and search are AI too, but neither is machine learning: nothing is learned from examples.',
        'Ordinary software, such as adding VAT, is not AI at all: it does exactly the arithmetic it was given, with no judgement.'
      ],
      tables: [{
        title: 'The four jobs at the shop, and the worker for each',
        head: ['Job', 'Worker', 'Kind of AI', 'What happened'],
        rows: [
          ['Deciding returns', 'the clerk', 'rules', 'six rules got 9 of 12 right, each naming its rule; three exception rules made it 12 of 12'],
          ['Planning the van\'s route', 'the navigator', 'search', 'on the estate, steps so far plus steps left looked at 43 squares and found the 18-step route'],
          ['Warning of late orders', 'the apprentice', 'machine learning', 'a line learned from 50 past orders, at 42 km, was right on 880 of 1,000 new orders against 787 for the manager\'s guess'],
          ['Writing product descriptions', 'the writer', 'generative AI', '9 of 20 sentences were on no shelf, one saying the steel kettle boils in 4 minutes when the shelf says 3']
        ]
      }, {
        title: 'Which worker is inside? Ask what the machine was given',
        head: ['Product', 'Kind', 'Why'],
        rows: [
          ['A sat-nav finding the quickest way home', 'search', 'it has a map and tries routes; no rule or example of your journey'],
          ['Junk mail moved out of your inbox', 'learning', 'shown many emails marked junk or not'],
          ['A tax website working out what you owe', 'rules', 'tax law is written rules; it can show which line produced each figure'],
          ['A chatbot drafting a complaint reply', 'generation', 'a new reply, written one word at a time'],
          ['A bank flagging an unusual card payment', 'learning', 'your usual spending was learned from your past payments'],
          ['A puzzle app solving a sudoku', 'search', 'tries numbers, backs out when one breaks the rules'],
          ['A phone turning speech into text', 'learning (deep)', 'learned from hours of speech with the words alongside'],
          ['An app drawing a mug from a description', 'generation', 'a new picture, produced piece by piece'],
          ['An airline checking your bag allowance', 'rules', 'a written rule, checked the same way every time'],
          ['A music app suggesting songs', 'learning', 'a prediction from what you and people like you played']
        ]
      }],
      traps: [
        ['Everything sold as AI works like a chatbot.', 'Calling everything by the newest name hides that a sat-nav searches and a tax site follows rules.'],
        ['Old rule-based programs do not count as AI.', 'They were the first kind of AI to earn its keep, and still run tax, insurance and safety checks.']
      ],
      terms: [
        ['AI', 'any machine doing a job that would take thinking if a person did it; a family name'],
        ['ordinary software', 'a program that does exactly the arithmetic or steps it was given, with no judgement'],
        ['machine learning', 'the part of AI that works a rule out from examples'],
        ['deep learning', 'machine learning built from many layers, with millions of learned numbers'],
        ['generative AI', 'AI that produces something new, such as text or pictures, instead of a label or a number'],
        ['sat-nav', 'the map app in a car or phone that works out a route']
      ],
      remember: 'For anything sold as AI, ask who put the know-how in, and how.'
    },
    {
      title: 'Rules: the clerk',
      idea: 'The oldest kind of AI: ask an expert how they decide, write each answer down as "if this, then that", and have a machine work down the list.',
      picture: 'A new member of staff on their first day with a laminated card of the returns policy. Fast and fair on everything the card covers. The first customer with a story the card does not mention gets the wrong answer, delivered politely and with total confidence.',
      points: [
        'The clerk reads down the list and uses the <b>first rule that fits</b>, never reading the ones below. Order matters: putting the sale rule first changed the result from 9 to 8 right.',
        'It is the only kind that can <b>always say exactly why</b>: it points at the line that decided. That is why tax, insurance, bank payment checks and phone menus are rulebooks.',
        'It needs <b>no past data</b> and works on day one, costs almost nothing to run, and gives the same answer every time.',
        'It never says "I do not know". A case nobody thought about gets a confident answer, right or wrong.',
        'Every new yes-or-no fact <b>doubles</b> the situations. Rules run out, and for seeing or hearing nobody can put the know-how into words at all.'
      ],
      tables: [{
        title: 'You get, you pay',
        head: ['You get', 'You pay'],
        rows: [
          ['An answer you can trace to one written line', 'A person has to write, and keep up to date, every line'],
          ['The same answer for the same case, every time', 'A case nobody thought of gets a confident wrong answer, or none'],
          ['No past data needed: it works on day one', 'No good where nobody can put the know-how into words, like recognising a face']
        ]
      }, {
        title: 'The returns rulebook, in the order the clerk reads it',
        head: ['Rule', 'Decides', 'Written'],
        rows: [
          ['The item is faulty', 'full refund', 'manager\'s six'],
          ['The shop made the mistake', 'full refund', 'exception'],
          ['A hygiene item has been opened', 'refuse', 'manager\'s six'],
          ['It was bought in the sale', 'refuse', 'manager\'s six'],
          ['A gift, unopened, within 60 days', 'full refund', 'exception'],
          ['Unopened, and the customer asked within 30 days', 'full refund', 'exception'],
          ['More than 30 days have passed', 'refuse', 'manager\'s six'],
          ['The item is unopened', 'full refund', 'manager\'s six'],
          ['The item has been opened', 'store credit', 'manager\'s six']
        ]
      }],
      steps: {
        title: 'The three returns the six rules got wrong',
        items: [
          ['A Christmas present, day 38, unopened', 'should be a refund; the rules refused it. Fixed by the gift rule.'],
          ['Shoes in the wrong size, sent by the shop', 'should be a refund; the rules gave store credit. Fixed by "the shop made the mistake".'],
          ['A kettle, day 31: the customer wrote on day 28 and got no reply', 'should be a refund; the rules refused. Fixed by "asked within 30 days".']
        ]
      },
      numbers: [
        ['9 of 12', 'returns right with the manager\'s six rules'],
        ['12 of 12', 'with three exception rules added'],
        ['32', 'situations from five yes-or-no facts'],
        ['1,024', 'situations from ten facts; about 3 in 100 thought through'],
        ['784', 'dots in a tiny 28 by 28 photo'],
        ['237 digits', 'to count the situations for even a small photo']
      ],
      traps: [
        ['Add rules until it is complete.', 'Customers keep arriving with one more fact. The list never ends.'],
        ['A rulebook knows when it is out of its depth.', 'It gives a confident answer in situations nobody chose, by accident.']
      ],
      terms: [
        ['rule-based system', 'a program that works down if-then rules written by people'],
        ['first match', 'the clerk stops at the first rule that fits and never reads the ones below'],
        ['exception', 'a case the general rule gets wrong, which needs a rule of its own'],
        ['fact', 'one yes-or-no thing about a case, such as "was it opened?"'],
        ['situation', 'one particular combination of answers to all the facts'],
        ['store credit', 'a voucher to spend at the shop, not money back'],
        ['hygiene item', 'something worn against the body that cannot be resold once opened'],
        ['pixel', 'one dot of a picture']
      ],
      remember: 'A rulebook is exact and explainable, and wrong in every case nobody wrote down.'
    },
    {
      title: 'Search: the navigator',
      idea: 'Some jobs have no rule for the answer but a way to check one. Search lists what could be done next, tries it, and keeps going; the cleverness is in the order of trying.',
      picture: 'Three people looking for a car park exit. One checks every row in order: sure, but slow. One walks straight at the exit sign and gets stuck behind a wall. One watches both how far they have walked and how far the sign still is, and wastes the fewest steps.',
      points: [
        'Search needs <b>no examples and no rulebook</b>: a clear goal, the legal moves, and time to try them.',
        'Met everywhere: phone routes, school timetables, warehouse robots, and every program that plays a board game.',
        'An <b>estimate</b> of distance left (a heuristic) tells search where to look first. A good one saves enormous work; trusting it alone can mislead.',
        'Looking ahead in a game means imagining my move, every reply, and every reply to those. <b>Minimax</b> assumes the opponent picks the reply worst for you, and chooses the move whose worst case is best.',
        'Looking ahead never misses a win that exists, and cannot create one that does not. Chess has more possible games than atoms in the universe, so a chess program looks some moves ahead and estimates the rest.'
      ],
      tables: [{
        title: 'Three ways to find the van\'s route: squares looked at, and route length',
        head: ['Method', 'How it chooses', 'Open streets', 'The river', 'The estate', 'Verdict'],
        rows: [
          ['Try everywhere (breadth-first)', 'everything one step away, then two, outwards', '85 · 15 steps', '87 · 17', '51 · 18', 'always shortest, slowest'],
          ['Head straight for it (greedy)', 'the square that looks closest', '20 · 15', '32 · 17', '31 · 26', 'quick; a dead end fools it, 8 steps too long'],
          ['Steps so far plus steps left (A*)', 'smallest taken plus estimated', '26 · 15', '46 · 17', '43 · 18', 'shortest, with fewer looks: inside most route planners']
        ]
      }],
      steps: {
        title: 'The counter game the machine plays',
        items: [
          ['The game', 'a pile of 10, 12, 13 or 21 counters; take 1, 2 or 3 in turn; whoever takes the last counter wins'],
          ['What the machine does', 'looks ahead at every way the game can go, then picks the move that forces a win if one exists'],
          ['The pattern it finds by brute force', 'leave the other player 4, 8, 12, 16 or 20, and whatever they take, take the rest of the four'],
          ['When you win', 'only when the start lets you: leave it a multiple of four every time and every move it has loses']
        ]
      },
      numbers: [
        ['43', 'squares A* looked at on the estate to find the 18-step route'],
        ['51', 'squares trying everywhere looked at for the same route'],
        ['+8', 'steps too long: greedy search on the estate'],
        ['4', 'the counter game\'s magic number: leave multiples of four']
      ],
      traps: [
        ['The cleverest-looking shortcut is best.', 'Greedy search is fast and a dead end fools it. Count steps taken as well as steps left.'],
        ['A game-playing program could plan routes too.', 'It knows its game and nothing else. Its method can be reused by a programmer; the program cannot carry anything across.']
      ],
      terms: [
        ['search', 'finding an answer by trying possibilities in a sensible order and checking each'],
        ['breadth-first search', 'trying everything one step away, then two, outwards; always finds a shortest route'],
        ['greedy search', 'always moving to the square that looks closest to the goal'],
        ['A*', 'said "A star": choosing the square where steps taken plus estimated steps left is smallest'],
        ['heuristic', 'a quick estimate of the distance left, such as ignoring blocked squares'],
        ['look ahead', 'playing the game forward in imagination: my move, every reply, every reply to those'],
        ['minimax', 'assume the opponent picks the reply worst for you; choose the move whose worst case is best'],
        ['forced win', 'a way of playing that wins whatever the other player does']
      ],
      remember: 'Goal, moves, and a good order of trying: no examples needed.'
    },
    {
      title: 'Learning: the apprentice',
      idea: 'When nobody can write the rule but there is a logbook of past cases, machine learning turns the logbook into a rule. People choose what to measure and predict; the machine finds the numbers that fit the past.',
      picture: 'A new driver asking how early to leave for the airport. A colleague guesses. The driver with a year of trip notes finds the leaving time that would have worked most often. Next month\'s trips show whether the notes beat the guess.',
      steps: {
        title: 'From a guess to a rule the logbook wrote (the walkthrough)',
        items: [
          ['The question', 'when an order is placed, will it arrive late? The one thing known is distance from the depot.'],
          ['A hunch', 'the manager writes "late beyond 25 km": right on 787 of 1,000 new orders, wrong on 213.'],
          ['Examples', 'the apprentice gets 50 past orders, each with a distance and a label: late or on time.'],
          ['Training', 'it tries a line at every km from 1 to 80 and keeps the one with the fewest mistakes: 42 km, 46 of 50 right. That one number is the model.'],
          ['Honest marking', 'on the same 1,000 new orders it is right on 880, 93 more than the guess. Its own logbook said 92 in 100; new orders say 88.'],
          ['Too few examples', 'with only 5 orders, one short late trip pulls the line to 17 km: 685 right, worse than the guess. With 10 orders: 38 km and 880.'],
          ['The ceiling', 'with 400 orders the line stays at 42 km and 880. The best line possible scores 885: more rows stop helping, more columns (day, weather) are needed.'],
          ['No reason stored', 'it found a number, not why. Open a second depot and it keeps saying 42 until trained again.']
        ]
      },
      tables: [{
        title: 'Three kinds of learning, by what the examples come with',
        head: ['Kind', 'Given', 'At the shop', 'Other examples'],
        rows: [
          ['With answers (supervised)', 'examples with the right answer attached', 'past orders marked late or on time', 'junk mail filter, scans with a doctor\'s finding, house prices'],
          ['Without answers (unsupervised)', 'examples only; it finds groups and odd ones out', 'customers sorted into types by basket', 'grouping news articles, unusual card payments'],
          ['By reward (reinforcement)', 'a chance to act and a score afterwards', 'trying delivery slots and keeping what sells', 'a game played against itself, a robot arm, a thermostat']
        ]
      }],
      points: [
        'Training is <b>trial and counting</b>: there is no insight, the machine keeps whatever scored best on the examples.',
        'Always quote the score on <b>new orders</b>. The score on its own examples flatters it, because the rule was chosen to fit them.',
        'With too few examples it learns their accidents: <b>overfitting</b>.',
        '<b>Deep learning</b> is the same idea when the clue is a whole photo or sentence: layers of simple sums, millions of learned numbers, a rule too large to read, so it is checked by testing its answers.',
        'A learned rule describes the world its examples came from. When the world changes it goes out of date and gives no warning.'
      ],
      numbers: [
        ['787', 'of 1,000 right: the manager\'s 25 km guess'],
        ['880', 'of 1,000 right: the line learned from 50 orders'],
        ['42 km', 'the learned line: the whole model'],
        ['685', 'of 1,000: a line learned from only 5 orders'],
        ['885', 'the best any distance line can score'],
        ['92 vs 88', 'in 100: logbook score against new-order score']
      ],
      traps: [
        ['A high score on its own examples proves it works.', 'Only cases held back show whether it found a real pattern.'],
        ['More of the same data always helps.', 'After a point, it needs more to look at, not more rows of the same.'],
        ['The model understands why orders are late.', 'It stores a number, not a reason.']
      ],
      terms: [
        ['example', 'a past case with its answer attached'],
        ['label', 'the answer attached to an example, such as late or on time'],
        ['training', 'trying many rules on the examples and keeping the one with the fewest mistakes'],
        ['model', 'what training leaves behind: here, one number, 42'],
        ['threshold', 'the line above which the rule says "late"'],
        ['overfitting', 'fitting a few examples so closely the rule learns their accidents'],
        ['supervised learning', 'learning from examples with the answers attached'],
        ['unsupervised learning', 'finding groups in examples without answers'],
        ['reinforcement learning', 'acting, getting a score, and keeping what scored well']
      ],
      remember: 'Examples in, a rule out, marked on cases it has never seen.'
    },
    {
      title: 'Generation: the writer',
      idea: 'The first three workers give an answer; the fourth makes something new. It is a learner trained on one task repeated billions of times: given the words so far, which word comes next?',
      picture: 'The suggestion bar above a phone keyboard. Keep tapping the middle suggestion and you get a sentence that sounds like you and says something you never said.',
      points: [
        'It was trained to produce what is <b>likely</b>, not what is <b>true</b>. Usually they agree, which is why it is useful. When not, it writes the likely thing in the same confident voice.',
        'The tiny writer in the lab has read ten product sentences on three shelves. It picks a likely next word, again and again, until a full stop.',
        'With two words of memory, 11 of 20 sentences were copies and 9 were new; one said the steel kettle boils in 4 minutes, when the shelf says 3. The 4 came from the glass kettle sentence.',
        'More memory makes the writing more fluent, not more true, and a fluent mistake is harder to spot.',
        'A real language model reads far more, looks back over thousands of words and uses deep learning instead of a table of counts. It is still doing the same thing.',
        'The cure: give it the facts, and check what it says.'
      ],
      tables: [{
        title: 'True, or a myth?',
        head: ['Statement', 'Verdict', 'Why'],
        rows: [
          ['Every AI in use today is built for a limited range of jobs', 'true', 'that is narrow AI; general AI does not exist'],
          ['A fluent chatbot must understand like a person', 'myth', 'fluency proves nothing; check its answers'],
          ['A language model can state a falsehood confidently', 'true', 'one voice for everything; nothing marks the made-up parts'],
          ['A learner is no fairer than its examples unless someone steps in', 'true', 'it copies their patterns, unfair ones included'],
          ['AI keeps getting cleverer by itself with use', 'myth', 'most are trained once and used unchanged'],
          ['AI means robots', 'myth', 'most AI has no body; many robots have no AI'],
          ['More data always makes a learner better', 'myth', 'more of the same mistake teaches it more firmly'],
          ['Hand-written rule programs still count as AI', 'true', 'AI is the family, not only its newest member'],
          ['A computer\'s answer is objective', 'myth', 'people chose the examples, measures and goals'],
          ['A chess champion program could plan routes', 'myth', 'it knows chess and nothing else']
        ]
      }],
      numbers: [
        ['10', 'sentences the tiny writer has read'],
        ['9 of 20', 'sentences on no shelf, with two words of memory'],
        ['4 vs 3', 'minutes: the made-up kettle fact against the real one']
      ],
      traps: [
        ['It sounds sure, so it is right.', 'It has one voice for what it read and what it made up.'],
        ['A longer memory fixes made-up facts.', 'It makes them more fluent, and harder to catch.']
      ],
      terms: [
        ['language model', 'a program that predicts the next word from the words so far'],
        ['context', 'how many of the latest words the writer looks at when choosing'],
        ['hallucination', 'a made-up statement delivered as if it were fact'],
        ['narrow AI', 'built or trained for one kind of job; every AI in use today'],
        ['general AI', 'a machine that could learn any job a person can; it does not exist yet'],
        ['bias', 'a machine treating some people unfairly because its examples did'],
        ['chatbot', 'a program you type to and that types back']
      ],
      remember: 'Likely is not the same as true: give it the facts and check.'
    },
    {
      title: 'Using it well: choosing the worker, staying in charge',
      idea: '"Add AI" was never the task. Ask what you would ask of any new worker: who taught it, can it say why, what happens the day it is wrong, and who notices.',
      picture: 'Deciding what to give a new trainee. Sorting the post: yes. Adding up the till: the till already does that perfectly. Telling someone they have lost their job: that stays with the manager, whoever drafts the letter.',
      tables: [{
        title: 'The four kinds side by side',
        head: ['', 'Rules', 'Search', 'Learning', 'Generation'],
        rows: [
          ['Know-how from', 'a person writes it', 'a person gives the map or game rules', 'past examples', 'a very large amount of reading'],
          ['Can it say why?', 'yes: the line that fired', 'yes: the routes it compared', 'partly: the pattern, not a reason', 'not reliably'],
          ['Goes wrong when', 'a case nobody wrote a rule for', 'the map is too big to try', 'the world stops looking like the examples', 'the likely thing is not the true thing'],
          ['Good for', 'policies, checks, anything the law wants explained', 'routes, timetables, games, packing', 'predicting and sorting from records', 'drafts, summaries, plain-language answers']
        ]
      }, {
        title: 'Should this be AI at all?',
        head: ['Job', 'Answer'],
        rows: [
          ['Add VAT; check a discount code has not expired; postage from a price table', 'ordinary software: exact, nothing to judge'],
          ['Sort customer emails; draft 400 product descriptions for an editor; flag unusual card payments for review', 'AI fits: messy input, mistakes cheap, someone checks'],
          ['Who loses their job; closing an accused customer\'s account for good; rejecting applicants unread', 'a person decides: it changes a life and someone must answer for it']
        ]
      }],
      points: [
        '<b>A learner copies the clerk, unfairness included.</b> If the clerk approved 75 in 100 north-side customers and 30 in 100 south-side, the learner does exactly the same, refusing 50 in 100 south-side customers who would have paid. In both halves 80 in 100 pay on time.',
        '<b>Hiding the sensitive column does not fix it.</b> With the postcode hidden it approved 32 in 100: the delivery depot matches the postcode 95 times in 100 and gave it away. That is a stand-in.',
        '<b>Train on what really happened</b> (who paid) and both halves are approved 80 in 100. Catch: the shop must first approve a fair sample to learn the outcome.',
        'A learner adds no unfairness of its own. It is faithful to its examples.',
        '<b>How sure must it be to act alone?</b> Let the machine answer the emails it is sure of and send the doubtful ones to a person. Where the line goes depends on what a wrong reply costs.',
        'A machine cannot be held to account, so a named person owns each decision, sees its mistakes and can overrule it. The more a mistake costs, the closer that person stands.'
      ],
      numbers: [
        ['164', 'wrong replies with no line at all, out of 1,000 (one in six)'],
        ['496 · 23', 'answered alone, and wrong, with the line at 85 sure'],
        ['201 · 1', 'answered alone, and wrong, at 95 sure'],
        ['50 h', 'of people\'s time with no machine, at three minutes an email'],
        ['95 in 100', 'how often the depot gives away the postcode'],
        ['80 in 100', 'customers who pay on time, in both halves of town']
      ],
      traps: [
        ['Delete the sensitive column and the model is fair.', 'Another column gives it away. Train on real outcomes and measure each group.'],
        ['A computer-made decision is neutral.', 'People chose the examples and what counts as success.'],
        ['Use AI everywhere it could fit.', 'Arithmetic and fixed checks belong to ordinary software.']
      ],
      terms: [
        ['stand-in', 'another column that gives away the hidden one; engineers call it a proxy'],
        ['confidence', 'the machine\'s own score for an answer, from 50 (a coin toss) to 100 (certain)'],
        ['human in the loop', 'a person who sees the doubtful cases before anything reaches the customer'],
        ['AI fits', 'judgement on messy input, a few mistakes affordable, someone checks'],
        ['a person decides', 'a machine may gather facts or draft; a named person decides and answers for it']
      ],
      remember: 'Pick the worker for the job, check its work, and keep a person answerable.'
    }
  ],
  check: [
    ['What is AI, in one sentence?', 'Any machine doing a job that would take thinking if a person did it: a family covering written rules, search, learning from examples, and generation.'],
    ['How do AI, machine learning, deep learning and generative AI relate?', 'Each sits inside the one before: machine learning learns from examples, deep learning is the many-layered kind, generative AI is the part that produces new text or pictures.'],
    ['When is a rule-based system still the right choice?', 'When the policy can be written out, every answer must be explained, and there is no past data: tax, eligibility, safety checks.'],
    ['Why did hand-written rules run out?', 'Every new fact doubles the situations; ten facts already make 1,024. For seeing or hearing nobody can put the know-how into words.'],
    ['What does search mean in AI?', 'Trying possibilities in a sensible order and checking each, given the map or the rules of a game. Nothing is learned from examples.'],
    ['What is a heuristic, and its danger?', 'A quick estimate of distance left that tells search where to look first. Trusted alone, as greedy search does, it can give a worse answer.'],
    ['What does minimax assume?', 'That the opponent always picks the reply worst for you; choose the move whose worst case is best.'],
    ['What is machine learning without the jargon?', 'People choose what to measure and predict and collect past examples; the machine tries settings until its rule fits them. The result is a model nobody wrote.'],
    ['Supervised, unsupervised, reinforcement: the difference?', 'What the machine is given: examples with answers, examples without answers, or a score after acting.'],
    ['Why test on examples the machine has not seen?', 'A rule always looks good on the examples it was made from. In the lab: 92 in 100 on its logbook, 88 on new orders.'],
    ['What is overfitting?', 'Fitting a few examples so closely the rule learns their accidents. Five orders put the line at 17 km and scored 685, worse than the guess.'],
    ['Why does a language model make things up?', 'It writes what is likely to come next, not what is true. Give it the facts and check.'],
    ['Narrow AI or general AI?', 'Every system in use today is narrow. General AI would learn any job a person can; it does not exist.'],
    ['Where does bias come from, and why is hiding the column not enough?', 'From the examples. Another column, such as the depot, gives the hidden one away. Train on real outcomes and measure each group.'],
    ['When should a person stay in the loop?', 'When a mistake is costly or hard to undo, or the decision is about a person\'s life. The machine handles what it is sure of; doubtful cases go to a person.'],
    ['When should you not use AI?', 'For arithmetic or fixed checks, when there are no examples to learn from, or when nobody would notice the machine being wrong.']
  ]
};
