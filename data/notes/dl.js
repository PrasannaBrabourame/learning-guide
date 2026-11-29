/* Revision notes for the deep learning lab: the printable PDF is built from
   this file (print.html?lab=dl). Everything the lab teaches, written to be
   learned and revised: one idea per chapter, then points, steps, numbers,
   traps, words. */
(window.NOTES = window.NOTES || {}).dl = {
  lab: 'Deep learning',
  title: 'Layers that learn their own features',
  why: 'A model that learns from a table needs someone to choose the columns. Nobody can write the columns for a photo or a paragraph. Deep learning stacks simple layers and lets each layer learn what the next one needs to know. These notes cover why depth works, how a wrong answer travels back to fix every layer, the layers built for pictures and for sentences, and what keeps a tall stack learning.',
  picture: 'A <b>line of inspectors passing notes</b>. The first looks at the photo and notices only edges. The next reads those notes and spots shapes: a sole, a strap, a collar. The last reads the shape notes and names the product. Nobody tells them what to look for. When the name is wrong, the <b>blame is passed back</b> down the line and every inspector adjusts a little. Each inspector is a layer, their habits are the weights, and that walk back is how the line learns.',
  onepage: [
    '<b>A photo will not fit in a table:</b> as raw squares, the same shirt two squares to the right is a different row. Good features fix it, but someone has to invent them.',
    '<b>Deep learning learns the features:</b> early layers find edges, middle layers parts, late layers whole things.',
    '<b>Depth needs a bend.</b> One neuron draws one straight line; without an activation function, any number of layers collapses into one.',
    '<b>Backpropagation is blame passed backward:</b> one number for how wrong (the loss), shared out layer by layer, every weight moved a little.',
    '<b>A tall stack of S-curves loses the blame</b> (vanishing gradient); the ramp (ReLU), skip connections and normalisation keep it.',
    '<b>Pictures:</b> a small filter slid across the photo, reused everywhere, then pooling so exact position stops mattering.',
    '<b>Sentences:</b> a running note fades over a long text; attention reads every word directly, which is why transformers won.',
    '<b>Keep it honest</b> with dropout and augmentation, and use deep learning where the data has no good columns. On a table, trees usually win.'
  ],
  chapters: [
    {
      title: 'A photo will not fit in a table',
      idea: 'A table model needs good columns. For photos, speech and text nobody knows how to write them down, so deep learning lets layers learn them.',
      picture: 'Recognising a friend by laying a tracing of their photo over a new one. If they stand one step to the left, nothing lines up, though it is plainly the same person. You recognise them by features instead: the nose, the glasses, the haircut.',
      steps: {
        title: 'One photo down the line of inspectors (the walkthrough)',
        items: [
          ['The problem', 'a shop sells shoes, shirts and bags; four thousand photos wait without a label.'],
          ['Photo as a row', 'a 10 by 10 photo becomes 100 columns. The shirt moved two squares right agrees with the stored shoe on 77 squares and the stored shirt on 72, so it is called a shoe. Right on 37 of 75 nudged photos.'],
          ['Columns by hand', 'three features: how much ink, upright edges, flat edges. Shoe 19, 60, 72; shirt 28, 84, 72; bag 30, 72, 72. The tallies do not move with the product: 75 of 75. But a person had to think of them.'],
          ['Inspector 1', 'slides a small window across the photo asking "is there an edge here?" and finds the same tallies, 60 and 72 for the shoe.'],
          ['Inspector 2', 'never sees the photo; reads edge notes and spots combinations: two flat edges close together make a sole.'],
          ['Inspector 3', 'reads shape notes and gives a number from 0 to 1 per product: shoe, 0.7, where 1 was wanted. The gap is the signal it learns from.'],
          ['Nobody told them', 'every inspector starts random; thousands of corrected answers shape them into edge, part and object detectors.'],
          ['The cost', 'thousands of labelled photos, hours on a graphics chip (GPU), and millions of weights nobody can read.']
        ]
      },
      points: [
        'A deep network does not solve one hard problem. It solves <b>several easy ones in a row</b>, each layer working on something simpler because the layer before tidied it.',
        'Machine learning learns the answer from features. Deep learning learns the features too.',
        'If the data already has good columns, like a table of orders, a simpler model is usually cheaper and just as good.'
      ],
      tables: [{
        title: 'True, or a myth?',
        head: ['Statement', 'Verdict', 'Why'],
        rows: [
          ['A neural network works like a brain', 'myth', 'layers of small sums: multiply, add, bend, pass on'],
          ['Deep means many layers, and nothing more', 'true', 'two or three is shallow; dozens or hundreds is deep'],
          ['Enough layers means little data is needed', 'myth', 'more layers mean more weights, which need more examples'],
          ['Nobody tells the first layer to find edges', 'true', 'edge detectors appear because edges are useful'],
          ['Deep learning is best for any data, spreadsheets included', 'myth', 'trees match or beat it on tables and train in seconds'],
          ['Layers with no bend are no better than one', 'true', 'multiply-and-add twice is still multiply-and-add'],
          ['Deeper is always more accurate', 'myth', 'for years more layers made it worse, until new tricks'],
          ['You can adapt someone else\'s trained network with a few hundred photos', 'true', 'a pre-trained network already knows edges and textures'],
          ['A trained network can say why it answered', 'myth', 'its reasons are millions of weights; highlights are hints'],
          ['Training is one small sum repeated billions of times', 'true', 'which is why it runs on a GPU']
        ]
      }],
      numbers: [
        ['37 of 75', 'nudged photos right, as raw squares'],
        ['75 of 75', 'with three hand-made tallies'],
        ['77 vs 72', 'squares the moved shirt shares with the shoe and the shirt'],
        ['0.7', 'how sure the line was; 1 was wanted']
      ],
      traps: [
        ['Squares of colour are good enough columns.', 'Position is not what a product is; one nudge breaks it.'],
        ['Deep learning is always the upgrade.', 'It costs data, computing and explanation; on tables it rarely pays.']
      ],
      terms: [
        ['feature', 'a measured property that helps tell examples apart'],
        ['tally', 'a count over the whole photo, so it does not depend on where things sit'],
        ['layer', 'one inspector: reads the notes of the one before, writes notes for the next'],
        ['weight', 'one learned number inside a layer; an inspector\'s habit'],
        ['GPU', 'a graphics chip that does thousands of small sums at once'],
        ['tabular data', 'data already in rows and columns, like a spreadsheet'],
        ['pre-trained', 'already trained by someone else on a huge pile of examples, ready to adapt']
      ],
      remember: 'Machine learning learns the answer; deep learning learns the features too.'
    },
    {
      title: 'Why depth: one line, two layers, and the bend',
      idea: 'One neuron can only draw a straight line. Two layers can bend the problem until a line works, but only if each layer applies a bend to its total.',
      picture: 'Currency exchange: pounds to euros, euros to dollars, dollars to yen. Three desks, but one combined rate would do the same. Add a desk that refuses anything under ten, and no single rate can copy the chain any more.',
      points: [
        'A <b>neuron</b> multiplies each input by a weight, adds them and a bias, then decides: yes on one side of a straight line, no on the other.',
        'An edge is <b>XOR</b>: yes when exactly one of two neighbouring squares is dark. Its two yes cases sit on opposite corners, so no straight line separates them.',
        'One neuron gets an edge right in <b>3 of 4</b> cases at best: every one of 15,625 dial settings was tried, and none did better. All dials at zero gets 2 of 4.',
        'Two layers reach <b>4 of 4</b>: hidden neurons A and B each watch for one kind of edge, then the answer neuron combines them.',
        'Without a bend, layers collapse: two layers became one line (−2.11x + 0.38); six layers with 70 dials were still one line.',
        'With the ramp, one layer made 3 straight pieces and six layers made 16: the ramp builds shapes from many straight pieces.'
      ],
      tables: [{
        title: 'Four bends',
        head: ['Bend', 'Shape', 'Slope (what lets learning through)'],
        rows: [
          ['Step', '0 below zero, 1 above, nothing between', 'zero almost everywhere: the oldest, unusable for learning'],
          ['S-curve (sigmoid)', 'squeezes any total into 0 to 1', 'at most a quarter; at total 1 the output is 0.731 and the slope 0.197'],
          ['tanh', 'like the S-curve, running −1 to 1, centred on zero', 'flat at both ends'],
          ['Ramp (ReLU)', 'zero below zero, unchanged above', 'exactly 1 wherever active, 0 when blocked']
        ]
      }],
      numbers: [
        ['3 of 4', 'the best one neuron can do on an edge'],
        ['15,625', 'dial settings tried for one neuron'],
        ['4 of 4', 'with two layers'],
        ['70 dials', 'six layers with no bend: still one straight line'],
        ['16', 'straight pieces from six ramp layers'],
        ['¼', 'the S-curve\'s largest slope']
      ],
      traps: [
        ['More layers always add power.', 'Not without a bend: any stack of multiply-and-add is one multiply-and-add.'],
        ['Smooth bends are always better.', 'They saturate: at totals like −4 or 4 the slope is nearly zero and learning stalls.']
      ],
      terms: [
        ['neuron', 'a small adding machine: multiply each input by a weight, add, add a bias, decide'],
        ['bias', 'a fixed amount added before the decision; moves the line without turning it'],
        ['hidden layer', 'a layer between input and answer, read only by the next layer'],
        ['XOR', 'yes when exactly one of two things is true: what an edge is'],
        ['activation function', 'the bend a neuron applies to its total'],
        ['ReLU', 'the ramp: zero for anything negative, unchanged otherwise'],
        ['sigmoid', 'the S-curve: squeezes any total into 0 to 1'],
        ['tanh', 'an S-curve from −1 to 1'],
        ['linear', 'built only from multiplying and adding'],
        ['saturated', 'on a flat part of the curve, where the slope is nearly zero'],
        ['dial', 'one adjustable number: a weight or a bias']
      ],
      remember: 'A line needs a hidden layer, and a stack needs a bend.'
    },
    {
      title: 'Blame flows backward: backpropagation',
      idea: 'Turn the mistake into one number, share the blame back layer by layer in proportion to what each part contributed, and move every weight a little against its blame.',
      picture: 'A wrong restaurant bill traced backward. The total is three pounds out. The waiter who added it is asked first, then the two cooks whose slips he added, each in proportion to how much their slip counted. Everybody corrects a little, and the next bill is closer.',
      steps: {
        title: 'One round of learning, by hand (the walkthrough)',
        items: [
          ['Forward', 'input 2. A has weight 0.5 and passes on 1; B has 0.25 and passes on 0.5. The answer counts A at 0.6 and B at 0.2: 0.6 × 1 + 0.2 × 0.5 = 0.7. Wanted: 1.'],
          ['How wrong', 'error −0.3; squared, the loss is 0.09. Squaring makes too high and too low both count, and big misses count far more.'],
          ['Blame at the answer', 'twice the error: −0.6. Each answer weight gets that times what came down its wire: −0.6 for A\'s, −0.3 for B\'s.'],
          ['Passed back', 'each hidden neuron gets the answer\'s blame times its wire weight: A −0.36, B −0.12. A spoke three times as loudly, so it takes three times the blame. Their own weights get that times the input 2: −0.72 and −0.24.'],
          ['Move every weight', 'against its blame by a tenth (step size 0.1): 0.6 → 0.66, 0.2 → 0.23, 0.5 → 0.572, 0.25 → 0.274. The answer becomes 0.88; the loss falls from 0.09 to 0.014.'],
          ['Round after round', '0.88, 0.97, 0.99; after six rounds 0.99995. A real network does exactly this with millions of weights.'],
          ['Too big a step', 'step 0.5 overshoots to 1.81, then swings both hidden totals below zero. Ramp neurons there pass 0 with slope 0: no blame reaches them, answer 0, loss 1, for good. A dead ReLU.'],
          ['A long line', 'with S-curves the blame shrinks at every layer; the ramp and skip connections keep it.']
        ]
      },
      tables: [{
        title: 'How much blame reaches the first layer',
        head: ['Stack', 'Arrives'],
        rows: [
          ['S-curve, 10 layers', '1 part in 4.4 million'],
          ['S-curve, 30 layers', '1 part in 56 million trillion'],
          ['Ramp, 10 layers', 'about whole (about 1.9 times)'],
          ['Side roads (skip connections), 10 layers', 'about whole (about 1.1 times); still about all of it at 30']
        ]
      }],
      points: [
        'Training has one aim: <b>make the loss smaller</b>. Everything else is working out which way to turn each weight.',
        'Backpropagation is the same small sum repeated at every layer, each reusing the result of the one after it: the chain rule.',
        'Step size matters: 0.05 is slow (0.964 after five rounds), 0.3 bounces, 0.5 can kill neurons.',
        'The first layers learn edges. If no blame reaches them, the whole line is built on random notes.',
        'The opposite fault is the <b>exploding gradient</b>: blame growing at every layer until the numbers overflow.'
      ],
      numbers: [
        ['0.09 → 0.014', 'the loss after one round'],
        ['0.7 → 0.88', 'the answer after one round'],
        ['−0.36 / −0.12', 'blame on A and B'],
        ['0.1', 'the step size that worked'],
        ['1 in 4.4 m', 'blame reaching layer 1 of 10 S-curves']
      ],
      traps: [
        ['Only the last layer is to blame.', 'Every weight gets its share, in proportion to its contribution.'],
        ['A bigger step learns faster.', 'It overshoots, and can leave ramp neurons silent forever.']
      ],
      terms: [
        ['error', 'the answer minus the right answer'],
        ['loss', 'one number for how wrong: here the error squared'],
        ['gradient', 'a weight\'s share of the blame'],
        ['backpropagation', 'working the blame back from the loss, layer by layer'],
        ['forward pass', 'running the input through the layers to an answer'],
        ['backward pass', 'one run of backpropagation, last layer to first'],
        ['step size', 'how far each weight moves along its blame; also called the learning rate'],
        ['chain rule', 'the rule for the slope of one sum fed into another'],
        ['dead ReLU', 'a ramp neuron stuck below zero for every input, receiving no blame'],
        ['vanishing gradient', 'blame shrinking at every layer until the first layers barely learn'],
        ['exploding gradient', 'blame growing at every layer until the numbers overflow'],
        ['skip connection', 'a side road around a layer for the signal and the blame'],
        ['residual network', 'a stack built with skip connections']
      ],
      remember: 'One loss, blame shared backward, every weight a small step.'
    },
    {
      title: 'Seeing: filters and pooling',
      idea: 'A layer for pictures slides one small window across the photo and asks the same question at every position. The answers make a new picture, which the next layer reads the same way.',
      picture: 'Running a small stencil over a page, one position at a time, writing down how well the page matches at each stop: a big number where it fits, small elsewhere.',
      points: [
        'The small window of numbers is a <b>filter</b>; the picture of answers is a <b>feature map</b>. A network of these is a convolutional neural network (CNN).',
        'The shoe\'s upright edges add up to 60 and flat edges to 72; the shirt\'s upright edges to 84. A blur filter (nine ones) counts nearby ink, 0 to 9; a sharpen filter makes outlines stand out.',
        'In a trained network nobody draws the filters: they start random and the blame shapes them, and the first layer nearly always becomes edge detectors.',
        '<b>Weight sharing:</b> the same filter is reused at every position, so the count of dials stays small and a pattern is found wherever it sits.',
        '<b>Pooling</b> keeps one number per block. Larger blocks make a nudge matter less, and tell you less about where things are.'
      ],
      tables: [{
        title: 'Pooling: how much of the notes survive a one-square nudge',
        head: ['Block size', 'Overlap before and after the nudge', 'Knows where'],
        rows: [
          ['no pooling', '46%', 'the exact square'],
          ['2 by 2 (max)', '71% (average pooling: 60%)', 'which block of 4'],
          ['4 by 4', '88%', 'which block of 16'],
          ['whole map (global)', '100%', 'only whether it was there']
        ]
      }, {
        title: 'Count the dials',
        head: ['Photo, neurons or filters', 'Fully connected', 'Convolutional'],
        rows: [
          ['28 squares, grey, 64', '50,240', '640'],
          ['224 squares, grey, 64', '3,211,328', '640'],
          ['224 squares, colour, 256', '38,535,424', '7,168']
        ]
      }],
      numbers: [
        ['640', 'dials for 64 filters of 3 by 3, whatever the photo size'],
        ['3,211,328', 'dials to wire a 224-square photo to 64 neurons'],
        ['46% → 100%', 'overlap after a nudge, from no pooling to global pooling']
      ],
      traps: [
        ['Every pixel needs its own weight.', 'A filter reused everywhere needs a handful.'],
        ['More pooling is always better.', 'Each summary knows less about where things are.']
      ],
      terms: [
        ['convolution', 'sliding a small filter over a picture and writing one sum per position'],
        ['filter', 'the small square of numbers being slid; a kernel'],
        ['feature map', 'the picture of sums a filter leaves'],
        ['CNN', 'convolutional neural network, built from sliding-filter layers'],
        ['pooling', 'shrinking a feature map by keeping one number per block'],
        ['max pooling', 'keeping the largest number in each block'],
        ['average pooling', 'keeping the mean of each block'],
        ['global pooling', 'one block the size of the whole map'],
        ['weight sharing', 'using the same filter weights at every position'],
        ['parameter', 'a weight or a bias: one learned number'],
        ['fully connected layer', 'every neuron reads every input, with its own weight'],
        ['channel', 'one layer of colour: grey has one, colour has three']
      ],
      remember: 'Slide one small filter everywhere, then pool so position stops mattering.'
    },
    {
      title: 'Sequences: a running note, or attention',
      idea: 'Text and time series come in order. A recurrent layer carries a running note word by word; attention reads every word directly, and won.',
      picture: 'Listening to a long voicemail while holding one sticky note, rewriting it after each sentence. Write lightly and the start is gone by the end. Press too hard and the first thing you wrote can never be changed.',
      points: [
        'The <b>carry</b> decides how much of the old note survives. At 0.5 the early complaint in a review was forgotten (3 of 4 reviews right). At 1.5 all 4 were right. At 2 the note locked onto the first word.',
        'Only a middle band of carries gets every review right: the vanishing blame of the last chapter, laid sideways along a sentence.',
        'Looking back at every word directly also got 4 of 4, with no carry to tune.',
        'Attention also lets a chip work on all the words at once, which is why transformers replaced recurrent networks.'
      ],
      tables: [{
        title: 'Three ways to read in order',
        head: ['Layer', 'How it reads', 'What goes wrong', 'Still used for'],
        rows: [
          ['Plain recurrent', 'one word at a time, one running note', 'forgets early words, or gets stuck on them', 'teaching the idea; very small devices'],
          ['Gated recurrent (LSTM)', 'one word at a time, with valves that learn what to keep', 'still one after another, slow on long text', 'sensor readings, short series, small models'],
          ['Attention (transformer)', 'every word looks at every other word directly', 'work grows with the square of the length', 'nearly all language models, many vision models']
        ]
      }],
      traps: [
        ['A longer memory in a recurrent layer is simply better.', 'Too strong a carry locks onto the first word; too weak forgets it.']
      ],
      terms: [
        ['sequence', 'data where order matters and length varies'],
        ['recurrent network (RNN)', 'reads one item at a time, carrying a running note forward'],
        ['hidden state', 'the running note'],
        ['carry', 'how much of the old note survives into the new one'],
        ['LSTM', 'long short-term memory: a recurrent layer with gates that learn what to keep'],
        ['attention', 'reading the answer off every word directly, each with its own weight'],
        ['transformer', 'a network built from attention layers; what large language models are made of']
      ],
      remember: 'A note carried word by word fades; attention looks at every word.'
    },
    {
      title: 'Making it train, and choosing the tool',
      idea: 'A deep model can learn a shortcut that only exists in its training photos. Dropout and augmentation keep it honest, and the shape of the data decides which network, if any, to use.',
      picture: 'A quiz team that always lets one member answer wins every practice, then loses on the night that member is ill. A coach who benches a random player each practice ends up with a team where everyone can answer.',
      tables: [{
        title: 'Dropout against a shortcut (120 studio photos, 400 new customer photos)',
        head: ['Dropout', 'New photos right', 'Leaning on the shortcut'],
        rows: [
          ['none', '261 of 400', '37%'],
          ['50%', '334 of 400', '27%'],
          ['80%', '303 of 400', 'too much']
        ]
      }, {
        title: 'More photos from the ones you have (150 customer photos)',
        head: ['Training set', 'Right', 'Stored photos'],
        rows: [
          ['originals only', '73', ''],
          ['mirrored copies only', '70', ''],
          ['shifted copies', '124', '27'],
          ['shifted and mirrored', '126', '54']
        ]
      }, {
        title: 'Habits that keep a deep model trainable',
        head: ['Habit', 'What it does', 'Prevents'],
        rows: [
          ['Ramp as the bend', 'slope of exactly 1 where active', 'blame shrinking to nothing'],
          ['Skip connections', 'a side road around each layer', 'the same, in stacks of 100+ layers'],
          ['Careful starting weights', 'random but sized so signals neither swell nor fade', 'a stack dead or overflowing before round one'],
          ['Normalisation layers', 'rescale each layer\'s notes to a steady range', 'later layers chasing shifting inputs'],
          ['Dropout', 'blank a random share of notes each round', 'leaning on one shortcut note'],
          ['Augmentation', 'shifted, mirrored, cropped, recoloured copies', 'learning where the product sat instead of what it is']
        ]
      }, {
        title: 'Which kind of network for which job?',
        head: ['Data', 'Choice', 'Examples'],
        rows: [
          ['A grid (photos)', 'convolutional network', '20,000 labelled product photos; cracked soles on the packing line'],
          ['An ordered run (text, sound, series)', 'sequence model, usually pre-trained', 'review sentiment, voicemail to text, product descriptions'],
          ['A short list of numbers', 'a plain fully connected stack', '64 numbers from a photo network turned into a return score'],
          ['A table', 'no deep learning: gradient-boosted trees', 'customers who will not order again, fraud from amount and country'],
          ['Little labelled data', 'a pre-trained network, fine-tuned', '40 product types from only 300 photos']
        ]
      }],
      points: [
        'Dropout switches off a random share of notes on each training round, and <b>none</b> when the model is used.',
        'Augmentation teaches which differences do not matter. Shifted copies lifted the score from 73 to 124; mirrored copies alone did not help (70); both together reached 126.',
        'Overfitting: perfect on training examples, poor on new ones, often from a shortcut such as a grey table in studio photos.',
        'With little labelled data, start from a <b>pre-trained</b> network: its early layers already know edges and textures, so your photos only teach the last layers.',
        'A time series of about a thousand days is a sequence, but trees fed columns like the weekday often do as well for far less effort.'
      ],
      numbers: [
        ['261 → 334', 'of 400 new photos, with 50% dropout'],
        ['73 → 126', 'of 150, with shifted and mirrored copies'],
        ['300', 'photos enough when you fine-tune a pre-trained network']
      ],
      traps: [
        ['More dropout is safer.', 'At 80% the model got worse again: 303 against 334.'],
        ['Deep learning for every dataset.', 'On tables, gradient-boosted trees match or beat it, train in seconds and explain better.'],
        ['500 labelled photos is too few.', 'Fine-tune a pre-trained network.']
      ],
      terms: [
        ['dropout', 'switching off a random share of a layer\'s notes each training round'],
        ['shortcut', 'a clue that predicts the answer in training for a reason that will not hold elsewhere'],
        ['overfitting', 'good on training examples, worse on new ones, because the wrong thing was learned'],
        ['regularisation', 'any measure that makes a model less able to memorise'],
        ['augmentation', 'extra training examples made by altering existing ones, keeping the label true'],
        ['normalisation layer', 'a layer that rescales the notes passing through it; batch normalisation is best known'],
        ['initialisation', 'the random starting weights'],
        ['fine-tuning', 'continuing to train a pre-trained network on your own smaller set'],
        ['gradient-boosted trees', 'many small decision trees built one after another; the usual winner on tables'],
        ['time series', 'one number measured again and again in order']
      ],
      remember: 'Break the shortcut, multiply the photos, and let the data\'s shape pick the network.'
    }
  ],
  check: [
    ['What is deep learning, in one sentence?', 'Machine learning with many stacked layers, each learning the features the next one needs instead of a person designing them.'],
    ['Why does a photo fail as a row of a table?', 'Each square is a column, so the same product two squares to the right is a different row: 37 of 75 nudged photos right.'],
    ['Why does a network need activation functions?', 'Without a bend, any number of layers collapses into one straight-line sum. The usual choice is the ramp, ReLU.'],
    ['Why can one neuron not learn XOR?', 'It draws one straight line and XOR\'s yes cases sit on opposite corners; the best is 3 of 4. A hidden layer makes 4 of 4 possible.'],
    ['What is backpropagation?', 'Working out every weight\'s share of the blame for one wrong answer, from the loss back to the input, reusing each layer\'s result for the one before.'],
    ['What did one round do in the lab?', 'The answer went from 0.7 to 0.88 and the loss from 0.09 to 0.014, with step size 0.1.'],
    ['What is a dead ReLU, and what causes it?', 'A ramp neuron below zero for every input: output 0, slope 0, no blame, never recovers. Too large a step size is the usual cause.'],
    ['What is the vanishing gradient problem?', 'Blame is multiplied by a small slope at every layer; with S-curves, 1 part in 4.4 million reaches layer 1 of 10.'],
    ['How did networks get past a few layers deep?', 'The ramp activation, skip connections, normalisation layers and careful starting weights.'],
    ['Why use convolution for images?', 'One small filter reused everywhere: 640 dials against 3,211,328 for a fully connected layer, and it finds a pattern wherever it sits.'],
    ['What does pooling do?', 'Keeps one number per block, so later layers have less to process and small shifts matter less, at the cost of knowing where.'],
    ['What do the layers of a vision network learn?', 'Edges and colour changes early, textures and parts in the middle, whole objects late. Nobody programs that order.'],
    ['Why did transformers replace recurrent networks?', 'A running note fades and runs word by word; attention reads every word directly and lets a chip work on all words at once.'],
    ['What is dropout?', 'Switching off a random share of outputs each training round, none at prediction time. 50% lifted new photos from 261 to 334 of 400.'],
    ['What is data augmentation?', 'Extra examples from altering existing ones while keeping the label true; shifted and mirrored copies lifted 73 to 126 of 150.'],
    ['Only 500 labelled photos: is deep learning out?', 'No: fine-tune a pre-trained network; your photos only teach the last layers.'],
    ['The data is a table of customers. Deep learning?', 'Usually not: gradient-boosted trees match or beat it, train in seconds and are easier to explain.'],
    ['Training loss is perfect and real results are poor. What happened?', 'Overfitting, often a shortcut in the training data. Test on data like real use; add dropout, augmentation or varied examples.']
  ]
};
