/* Revision notes for the training lab: the printable PDF is built from this file
   (print.html?lab=train). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).train = {
  lab: 'Wrong, then less wrong',
  title: 'Watch a model learn',
  why: 'Every other lab in this track starts after training is finished. This is the step before all of them: a model starts wrong, measures exactly how wrong as one number, and nudges every number it owns slightly in the direction that makes it less wrong, millions of times. The same loop sets three dials or a trillion.',
  picture: 'Tuning a radio by ear. Turn the dial, listen to the static, turn it a little the way that helped. <b>Tiny turns</b> take all night. <b>Huge turns</b> overshoot the station every time. And once it is clear, <b>more turning only makes it worse</b>.',
  onepage: [
    '<b>Training is three moves on repeat:</b> guess, measure how wrong as one number (the loss), nudge every dial a little downhill.',
    '<b>The step size decides everything:</b> too small crawls, about right settles, a little too big oscillates, too big explodes into not a number.',
    '<b>Depth is votes about votes.</b> A neuron draws one straight line; a committee of them, weighed by another layer, bends lines into curves and spirals.',
    '<b>Never judge a model on what it trained on.</b> Training error is a rehearsal mark; only held-out data predicts tomorrow.',
    '<b>Stop at the turn.</b> When the held-back loss stops falling, stop and keep the checkpoint from its lowest point.',
    '<b>You almost never train from scratch.</b> Brief it (prompt), hand it the book (RAG), or teach it (fine-tune, usually the efficient kind).',
    '<b>Fine-tune safely:</b> LoRA trains tiny add-ons; replay old data so specialising does not erase general skill; distil a big teacher into a small student.',
    '<b>Batches exist because of the chip:</b> each weight fetched from memory does more work when many examples share it.'
  ],
  chapters: [
    {
      title: 'The loop: guess, measure, nudge',
      idea: 'A model is a guess with dials on it. Training makes the guess, measures exactly how wrong it was as one number, and turns every dial a tiny amount in whichever direction shrinks that number.',
      picture: 'Adjusting a shower with two taps by feel. You cannot see the plumbing; you only feel warmer or colder after each turn, and that is enough to get it right.',
      steps: {
        title: 'One training step',
        items: [
          ['Guess', 'run the model as it is on a batch of labelled examples'],
          ['Measure', 'the loss: how wrong the guesses were, as one number'],
          ['Nudge', 'the gradient says which way each dial should turn; all of them turn a little'],
          ['Repeat', 'thousands to billions of times; nothing about the mechanism changes between three dials and a trillion']
        ]
      },
      points: [
        'Each point’s gap to the line is its <b>residual</b>. The loss is the average <b>squared</b> gap, which is why one far-off point shouts louder than three near ones.',
        'The gradient never sees the picture. Each step it asks every point whether a slightly different line would make its residual bigger or smaller, adds up the answers, and turns the dials.',
        'Nothing in the loop knows what the examples mean. It only knows one number went down or up.',
        'When two directions are differently steep, equal steps zig-zag. That mismatch is <b>conditioning</b>, and it is why normalising the inputs can make training suddenly fast.'
      ],
      traps: [
        ['Training needs to understand the data.', 'It only follows one number downhill.'],
        ['A big error on one point counts the same as a small one.', 'Squaring makes far-off points shout louder.']
      ],
      terms: [
        ['loss', 'how wrong the current guess is, as one number; lower is better'],
        ['residual', 'one point’s gap between the guess and the truth'],
        ['gradient', 'which direction each dial should turn to reduce the loss'],
        ['gradient descent', 'turning every dial slightly downhill, again and again'],
        ['weights', 'all the dials, set only by training, never by hand'],
        ['conditioning', 'how differently steep the directions are; normalising the inputs evens it out']
      ],
      remember: 'Guess, measure, nudge, repeat: everything else is more dials.'
    },
    {
      title: 'The step size: one dial, four personalities',
      idea: 'The step size, or learning rate, is the most important number in training: it decides whether the loss crawls, settles, oscillates or explodes.',
      picture: 'Walking down a dark hill in steps you commit to before you feel the ground. Tiny steps get you there next week. Confident steps get you there fast. Huge steps carry you across the valley floor and up the other side.',
      tables: [{
        title: 'Four step sizes on the same valley (loss starts at 15.1)',
        head: ['Step size', 'What happens'],
        rows: [
          ['0.05, timid', 'crawls: still 5.4 after ten steps; 81 steps to reach the bottom'],
          ['0.8, confident', 'settles fast: 0.61 after one step, 0.02 after two, the bottom at three'],
          ['1.9, reckless', 'overshoots every step but each hop lands lower, so it still gets there'],
          ['2.2, doomed', 'each hop lands 1.2 times further away: 21.8, 31.4, over ten thousand by step 18, then not a number']
        ]
      }],
      points: [
        'The first few steps tell you most of what you need: a <b>quick fall that slows</b> is the shape you want.',
        'Everyone uses a <b>schedule</b>: big steps early, when direction is all that matters; small steps late, when precision is. Start at 0.8 and decay towards 0.05.',
        'A loss that climbs and then prints <b>NaN</b> (not a number) is almost always a step size that is too big.',
        'The chip is billed by the hour, so a good step size is one of the two biggest savings there are.'
      ],
      numbers: [
        ['81 vs 3', 'steps to the bottom at 0.05 and at 0.8'],
        ['1.2×', 'how much further each hop lands at 2.2'],
        ['÷ 10', 'what to do to the step size after a NaN']
      ],
      traps: [
        ['A NaN means the code is broken.', 'It usually means the step size is too big. Divide it by ten and restart from the last good checkpoint.'],
        ['A vibrating loss curve means it is not learning.', 'It is converging at the reckless edge; a schedule that decays late buys back precision.']
      ],
      terms: [
        ['learning rate', 'the step size, the most important number in training'],
        ['converge', 'settle at the bottom because there is nowhere lower'],
        ['oscillate', 'hop back and forth across the bottom, landing lower each time'],
        ['diverge', 'hop back and forth landing higher each time, until the loss is nonsense'],
        ['schedule', 'starting with big steps and shrinking them as you get close'],
        ['checkpoint', 'a saved copy of all the dials at a moment in training']
      ],
      remember: 'Too small crawls, too big explodes; start big and shrink.'
    },
    {
      title: 'A real network: votes about votes',
      idea: 'A neuron is a weighted vote and a squash; a layer is a committee of them. Stack committees and straight lines combine into curves, islands and spirals.',
      picture: 'Watching someone learn to sort mushrooms. At first one crude rule (big means safe). Marked wrong a few hundred times, the rules multiply and sharpen, and the final judgement is a weighted vote over all of them. Nobody wrote the rules down; the marking did.',
      steps: {
        title: 'Inside the small network',
        items: [
          ['2 inputs', 'one point: x and y'],
          ['Hidden layer', 'each neuron weighs the inputs, sums them and squashes the total to a soft yes or no about one straight line'],
          ['Second hidden layer', 'votes about the first layer’s votes'],
          ['2 scores', 'red or teal, turned into probabilities']
        ]
      },
      points: [
        'One neuron alone can only split the plane in two with a straight line.',
        'Two blobs need one line; a ring, opposite corners or two spiral arms cannot be split by any single line. A bigger committee can bend further: that is <b>capacity</b>.',
        'Before training the colour wash is the random opinion the weights were born with; the loss falls fastest exactly while the boundary is visibly moving.',
        'Every arrow is a bundle of weights, and training touches all of them on every step.'
      ],
      traps: [
        ['Depth adds new kinds of maths.', 'Nothing else is added: depth is just votes about votes.'],
        ['A two-neuron committee will learn the spiral with more time.', 'It cannot bend enough. Patience does not fix missing capacity.']
      ],
      terms: [
        ['hidden neuron', 'one committee member: a weighted sum squashed to plus or minus one'],
        ['decision boundary', 'the line where the model’s opinion flips from one answer to the other'],
        ['capacity', 'how bendy the boundary can get, set by committee size'],
        ['step', 'one loop of guess, measure, nudge on a small batch'],
        ['accuracy', 'the share of points currently on the right side']
      ],
      remember: 'One neuron, one line; a committee of lines, any shape.'
    },
    {
      title: 'Fitting too well, and when to stop',
      idea: 'Training error keeps falling long after the model has stopped learning the pattern and started memorising the noise. Only held-out data shows the turn.',
      picture: 'Two students before an exam. One learns the idea behind the past papers; one memorises the past papers. On the past papers the memoriser scores higher. On the exam, new questions from the same idea, the memoriser is lost.',
      tables: [{
        title: 'The three regions of the U',
        head: ['Region', 'Training error', 'Test error', 'Fix'],
        rows: [
          ['Underfit', 'high', 'high, close to training', 'more capacity or better features; more training does not help'],
          ['About right', 'low', 'near its minimum: the bottom of the U', 'keep this model'],
          ['Memorised', 'near zero', 'climbing, worst of all at the extreme', 'more data, a smaller or regularised model, early stopping']
        ]
      }],
      steps: {
        title: 'Early stopping',
        items: [
          ['Save every epoch', 'keep a checkpoint of the dials after each pass through the data'],
          ['Watch validation', 'check the held-back loss after every epoch'],
          ['Spot the turn', 'training loss keeps falling, validation bottoms out and climbs'],
          ['Stop and keep the best', 'keep the checkpoint from the validation minimum, not the last one']
        ]
      },
      numbers: [
        ['0.44', 'held-back loss at its lowest, epoch 30'],
        ['1.21', 'held-back loss by epoch 60, while training loss fell to 0.28'],
        ['epoch 30', 'the checkpoint to keep']
      ],
      points: [
        'Training error is a rehearsal mark: it cannot reveal memorisation because it is measured on the memorised material.',
        'Early stopping is <b>free regularisation</b>: no extra maths, no change to the model, it just refuses the part of training spent on noise.',
        'Use <b>three splits</b>: train to fit, validation to choose, test touched once at the end. Tuning settings by the test score trains on the test one decision at a time.'
      ],
      traps: [
        ['99% training accuracy means a good model.', 'With 62% live it means memorising. Retraining longer makes it worse.'],
        ['Keep the last checkpoint; it trained longest.', 'Keep the one from the validation minimum.'],
        ['Tuning on the test set is fine if you only peek.', 'Its score stops being a forecast.']
      ],
      terms: [
        ['training error', 'how wrong the model is on the points it learned from'],
        ['test error', 'how wrong it is on points it has never seen; the one that matters'],
        ['overfitting', 'better on the training examples while getting worse on new ones'],
        ['underfitting', 'both errors high because the model cannot bend enough'],
        ['generalise', 'be right about data you were not shown'],
        ['held-out', 'kept out of training, so the score stays honest'],
        ['validation set', 'examples checked after every epoch to catch the turn'],
        ['early stopping', 'ending training at the validation minimum'],
        ['regularisation', 'anything that stops a model spending its bendiness on noise'],
        ['epoch', 'one pass through all the training examples'],
        ['hyperparameters', 'the settings you choose by hand, such as the step size']
      ],
      remember: 'Every honest claim about a model is a claim about held-out data.'
    },
    {
      title: 'Make it yours: three doors',
      idea: 'You almost never train from scratch. Start from a foundation model and close the gap with one of three doors: brief it, hand it the book, or teach it.',
      picture: 'A new hire from a good general school. Brief them at their desk, hand them the current price list, or send them on a six-week specialist course. Nobody re-runs their entire education because the price list changed.',
      tables: [{
        title: 'Where each kind of gap lives',
        head: ['Door', 'What changes', 'Holds'],
        rows: [
          ['Brief it (prompt engineering)', 'nothing in the model', 'instructions'],
          ['Hand it the book (RAG)', 'nothing; facts stay outside', 'facts, especially ones that change or must be cited'],
          ['Teach it (fine-tune, usually PEFT)', 'the weights', 'skills, style, format, vocabulary and register']
        ]
      }, {
        title: 'Six gaps and the right door',
        head: ['Gap', 'Door', 'Why'],
        rows: [
          ['Specialist medical vocabulary: reads MI as Michigan', 'PEFT fine-tune', 'reading lives in the weights; a vocabulary gap is a weight gap'],
          ['Prices change daily and must be cited', 'RAG', 'an index refreshed each morning, citable line by line; weights are undated and unquotable'],
          ['House voice and format, 12,000 gold replies', 'PEFT fine-tune, plus a code gate', 'behaviour lives in weights; weights make a refund promise rare, a gate makes it never'],
          ['Demo on Friday, no data, behaviour close', 'Prompt', 'a good brief with two examples is the only thing that ships by Friday'],
          ['One narrow task, two million labels, cost ceiling', 'Full fine-tune of a small model', 'a small specialist clears the cost ceiling; forgetting general skills is acceptable'],
          ['Confidential contracts per client, weekly', 'RAG, one index per client', 'isolation you can audit; weights are shared by every caller and leak']
        ]
      }],
      points: [
        'Real systems often need both: a fine-tuned reader over a fresh index.',
        'A prompt is a strong average with weak guarantees, and it rides on every request’s bill.',
        'Retrieval feeds documents to the same general reader, so it cannot fix how the model reads.'
      ],
      traps: [
        ['Fine-tune in the new prices.', 'Facts that change belong outside the model, in retrieval.'],
        ['RAG will teach it the jargon.', 'It hands textbook pages to a reader that misreads them too.'],
        ['Fine-tune per client for privacy.', 'Weights keep no record of whose fact is whose; client B can quote client A.']
      ],
      terms: [
        ['foundation model', 'a big general model someone else already trained'],
        ['prompt engineering', 'changing only the written brief the model reads before answering'],
        ['RAG', 'retrieval-augmented generation: fetch the relevant documents at question time'],
        ['fine-tuning', 'continuing training on your own examples, so the weights change'],
        ['PEFT', 'parameter-efficient fine-tuning: freeze the model, train a small add-on'],
        ['full fine-tune', 'updating every weight in the model'],
        ['register', 'the tone and word choices a profession writes in'],
        ['labelled examples', 'input and right-answer pairs, the food fine-tuning eats'],
        ['deterministic gate', 'a plain code check that blocks an output whatever the model thinks']
      ],
      remember: 'Weights hold skills, the prompt holds instructions, retrieval holds facts.'
    },
    {
      title: 'Fine-tuning without breaking it',
      idea: 'Fine-tune cheaply with small add-ons, defend the old skills with replay, and when data is scarce let a big teacher label it for a small student.',
      picture: 'Sticky notes in a 1,000-page textbook you may not reprint: tiny, removable, and the book reads differently with them in.',
      points: [
        '<b>LoRA</b> freezes each big weight matrix and trains two thin strips whose product is the correction.',
        'Small ranks are enough: ranks of 1 to 4 on q and v matched full fine-tuning on several benchmarks. Past 8 to 16 the gains are usually small.',
        '<b>QLoRA</b> also squeezes the frozen base to 4-bit numbers, so the book itself shrinks.',
        '<b>Catastrophic forgetting:</b> training on specialist cases alone redraws the whole map, down to worse than guessing on the old caseload. Freezing layers does not save it.',
        '<b>Replay</b> mixes a slice of old general data into every batch, so the loss defends the old skill. Keep the learning rate low and gate the release on a general test suite too.',
        '<b>Distillation:</b> 14 labelled cases cannot pin down a spiral. A small student trained on 1,500 points labelled by a big teacher, with its confidence, learns the shape. It inherits the teacher’s mistakes, so test it on held-out data.'
      ],
      tables: [{
        title: 'Memory to fine-tune a 7B model',
        head: ['Method', 'Training memory', 'Trains'],
        rows: [
          ['Full fine-tune', 'about 108 GB of weights, gradients and optimiser state, before activations', 'every weight'],
          ['LoRA, rank 8 on q and v', 'about 13.5 GB', 'about 4.2 million numbers, 0.06% of the model'],
          ['QLoRA', 'about 3.8 GB: one desktop GPU', 'the same adapters over a 4-bit base']
        ]
      }],
      numbers: [
        ['0.06%', 'of a 7B model trained by LoRA rank 8 on q and v'],
        ['~8×', 'the model size a full fine-tune needs, because of optimiser state'],
        ['14 vs 1,500', 'labelled cases against teacher-labelled points for the student'],
        ['74 vs 354', 'dials in the student and the teacher']
      ],
      traps: [
        ['Freezing all but the last layer prevents forgetting.', 'Freezing limits where change happens, not what the loss cares about. The fix is in the data mix.'],
        ['A distilled student is as good as its teacher by definition.', 'It copies the teacher’s mistakes too; check it on held-out data.'],
        ['Rank must keep growing for quality.', 'If it does, the gap may need a full fine-tune.']
      ],
      terms: [
        ['LoRA', 'low-rank adaptation: freeze the big matrix, train two thin strips whose product is the correction'],
        ['rank (r)', 'the width of the strips: how rich a correction they can express'],
        ['adapter', 'the small trained add-on; the base stays as it was'],
        ['q and v', 'two of attention’s four matrices, where the original LoRA recipe put its notes'],
        ['optimiser state', 'the extra bookkeeping per trainable weight: a running average, a spread and a precise copy'],
        ['QLoRA', 'LoRA with the frozen base squeezed to 4-bit numbers'],
        ['VRAM', 'the GPU’s own memory, the scarce resource'],
        ['catastrophic forgetting', 'new training overwriting old skill, because nothing in the new data defends it'],
        ['replay', 'mixing a slice of old general data into the specialist training'],
        ['distillation', 'training a small student to imitate a big teacher’s answers'],
        ['soft labels', 'the teacher’s confidence, such as 93% sure, not just its verdict'],
        ['synthetic data', 'examples labelled by the teacher rather than a person']
      ],
      remember: 'Sticky notes, not a reprint; replay the old, and let the teacher label for the student.'
    },
    {
      title: 'Why the GPU cares about batches',
      idea: 'Nobody trains one example at a time: in a batch, every weight fetched from memory is reused for every example, and the chip stops waiting on memory.',
      picture: 'Marking exam scripts one at a time means re-reading the mark scheme for every script. Marking a stack of forty against question 1, then question 2, reads it once per question.',
      points: [
        'Batch of one: every weight is fetched, used twice and thrown away. The GPU spends its life <b>waiting on memory</b>.',
        'Batch of B: each fetched weight does <b>2B operations</b>. Same memory traffic, B times the arithmetic. That is a property of the hardware, not of the learning.',
        'The learning pushes back: very large batches average away the gradient’s useful noise, so the learning rate must be rescaled, often with a short warmup. Every batch size is a negotiation between the two.'
      ],
      traps: [
        ['Bigger batches only make training faster.', 'Going from 8 to 1,024 can drop quality unless the learning rate is rescaled.'],
        ['Different runs giving different models is a bug.', 'Different random starts land in different minima. Fix the seed for reproducibility, or average runs (an ensemble).'],
        ['If accuracy is flat, training has stalled.', 'Loss is continuous and moves first; accuracy is a threshold that flips later.']
      ],
      terms: [
        ['batch', 'the group of examples pushed through the network together'],
        ['uses per fetch', 'how many times a weight is used each time it is read from memory'],
        ['memory bound', 'waiting on memory rather than on arithmetic'],
        ['warmup', 'a short stretch of small steps before the full learning rate'],
        ['seed', 'the starting point of the random numbers']
      ],
      remember: 'Batching is for the chip; the learning rate pays for it.'
    }
  ],
  check: [
    ['What are the three moves of training?', 'Guess, measure how wrong as one number (the loss), nudge every dial a little downhill. Repeat.'],
    ['Ten steps in, the loss went to NaN. Why, and what do you do?', 'The learning rate is too high: each step lands further away until the values overflow. Divide it by ten and restart from the last good checkpoint.'],
    ['What are the four behaviours of the step size?', 'Too small crawls, about right settles, a little too big oscillates but converges, too big diverges.'],
    ['Why does everyone use a learning-rate schedule?', 'Big steps early when direction matters, small steps late when precision does.'],
    ['Why can one neuron not separate a ring from its centre?', 'One neuron draws one straight line. A committee in a second layer combines lines into curves.'],
    ['Training accuracy is 99%, live accuracy is 62%. What is happening?', 'Overfitting: memorising. More data, a smaller or regularised model and early stopping attack it; training longer makes it worse.'],
    ['Training and validation are both bad and more epochs did nothing. What now?', 'Underfitting: give the model more capacity or better features.'],
    ['Validation loss rises while training loss falls. What do you do?', 'Stop, and keep the checkpoint from the validation minimum.'],
    ['Why three data splits?', 'Train to fit, validation to choose settings, test touched once at the end. Tuning on the test leaks it.'],
    ['Why does normalising inputs speed training up?', 'Conditioning: features on different scales stretch the valley; normalising rounds it so one step size suits every direction.'],
    ['Which door for a domain whose vocabulary the model cannot read?', 'Parameter-efficient fine-tuning: vocabulary and register live in the weights.'],
    ['Fine-tune or RAG?', 'Facts that change or must be cited go to retrieval; skills, style, format and jargon go into the weights. Often both.'],
    ['After specialising, the model got worse at everything else. Fix?', 'Replay general data in the fine-tune, lower the learning rate, and gate on a general test suite. Freezing alone does not save you.'],
    ['How do you fine-tune a 7B model on one 24 GB card?', 'LoRA or QLoRA: freeze the base and train small adapters, well under one percent of the parameters.'],
    ['When does distillation help?', 'When labels are scarce: a big teacher labels many fresh points, with confidence, for a small student.'],
    ['Why do batches exist?', 'Each weight fetched from memory does 2B operations in a batch of B, so the chip stops waiting on memory.'],
    ['The loss falls but accuracy has not moved for an hour. Problem?', 'No: the loss is continuous and moves first; accuracy only changes when a top answer flips.']
  ]
};
