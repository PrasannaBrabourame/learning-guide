/* Revision notes for the model atlas: the printable PDF is built from this file
   (print.html?lab=models). Numbers are from data/models.json, as of 17 December 2026,
   as published by each provider; the full catalogue stays in the lab. */
(window.NOTES = window.NOTES || {}).models = {
  lab: 'The model atlas',
  title: 'Every AI model, what it is for, and when it retires',
  why: 'Behind every chat window, photo tool, voice line and search box sits a model: a program that learned one kind of job from examples. There are hundreds, from dozens of companies, and they arrive and retire every month. These notes are how to read that shelf: the kinds of model, how to compare and shortlist them, how they are retired, and when to rent a closed model or run an open one. Figures are as of 17 December 2026.',
  picture: 'A high street of specialist workers. A <b>chat model</b> writes, a <b>vision model</b> reads pictures, an <b>image model</b> draws, a <b>speech</b> model listens or talks, an <b>embedding</b> model files everything by meaning. Some shops sell all of them; most specialise. Every worker also has a <b>contract end date</b>.',
  onepage: [
    '<b>A model has one trade.</b> Pick the kind by what goes in and what must come out; then pick the model.',
    '<b>The shelf is big:</b> 737 models from 34 providers in the atlas, 310 offered today, as published by each provider.',
    '<b>LLM and VLM:</b> a large language model reads and writes text; a vision-language model also reads pictures. Most flagship chat models are both.',
    '<b>Embeddings write nothing.</b> They turn meaning into numbers so search can find it, and they sit under most systems that answer from your own documents.',
    '<b>Compare across, not down.</b> Context window, max output, inputs and outputs, where it is sold. No model wins every line; the job decides.',
    '<b>Filters make the shortlist; your own examples pick the winner.</b>',
    '<b>Models retire.</b> Legacy, then deprecated with a date, then retired: requests fail. A shutdown date is a deadline for testing, not for switching.',
    '<b>Open weights</b> can be downloaded and run anywhere; closed models are used through their maker. Rent until you have a reason to own.',
    '<b>Families come in sizes.</b> Start with the smallest that does the job; move up only where it falls short.'
  ],
  chapters: [
    {
      title: 'What a model is, and the kinds',
      idea: 'A model is a program that learned its job from a huge number of examples. Each one has a trade, and a single business often uses five or six.',
      picture: 'A bakery with six jobs: answering messages, typing up delivery notes, making product photos, writing down phone orders, a voice for the phone line, and finding old recipes. Six jobs, six kinds of model.',
      tables: [{
        title: 'The kinds, by what goes in and what comes out (offered today)',
        head: ['Kind', 'In', 'Out', 'Today', 'What it does'],
        rows: [
          ['Chat', 'text, often pictures', 'text', '44', 'Writes and answers in text: the everyday assistant'],
          ['Reasoning', 'text, often pictures', 'text', '30', 'Thinks in steps before answering; for maths, code and hard problems'],
          ['Vision (VLM)', 'pictures, documents', 'text', '12', 'Reads pictures, screenshots, charts and scans'],
          ['Image', 'text, pictures', 'picture', '35', 'Draws or edits pictures from a description'],
          ['Video', 'text, a picture', 'video', '22', 'Turns words or a still into a short clip'],
          ['Speech to text', 'sound', 'text', '35', 'Writes down what was said'],
          ['Text to speech', 'text', 'sound', '19', 'Reads text aloud in a natural voice'],
          ['Live voice', 'sound', 'sound', '19', 'Holds a spoken conversation in real time'],
          ['Music', 'text', 'sound', '12', 'Writes songs or music from a description'],
          ['Embeddings', 'text, pictures', 'numbers', '31', 'Turns meaning into numbers for search'],
          ['Rerankers', 'a question and results', 'an order', '9', 'Puts the most relevant results first'],
          ['Code', 'text', 'text', '5', 'Built mainly for writing and fixing software'],
          ['Small, on-device', 'text', 'text', '24', 'Runs cheaply or on a phone or laptop'],
          ['Moderation', 'text, pictures', 'a flag', '13', 'Checks content for harm']
        ]
      }],
      steps: {
        title: 'The bakery walkthrough, one job each',
        items: [
          ['Messages: text in, text out', 'a chat model, such as Claude Sonnet 5.5 (1M tokens in, 128K out)'],
          ['Delivery notes: picture in, text out', 'a vision model, such as OCR 4.1 from Mistral AI'],
          ['Product photos: words in, picture out', 'an image model, such as GPT-Image-2.6 Sunburst'],
          ['Phone orders: sound in, text out', 'speech to text, such as Scribe v3 from ElevenLabs'],
          ['Phone voice: text in, sound out', 'text to speech, such as Eleven v4'],
          ['Old recipes: documents in, numbers out', 'embeddings, such as Gemini Embedding 2'],
          ['A guard on top', 'moderation, such as omni-moderation, free from OpenAI']
        ]
      },
      traps: [
        ['One AI model can do every job.', 'Each has a trade. Big chat models are still paired with speech, image, search and safety models.'],
        ['A chat model can make my product photos.', 'It can describe a picture; drawing one is an image model’s trade.'],
        ['An embedding model answers questions.', 'It writes nothing; it finds. A chat model writes the answer from what it finds.']
      ],
      terms: [
        ['model', 'a program that learned its job from examples'],
        ['LLM', 'large language model: reads and writes text'],
        ['VLM', 'vision-language model: understands pictures and words'],
        ['reasoning model', 'thinks in steps before answering'],
        ['embedding', 'a list of numbers standing for meaning'],
        ['reranker', 're-orders search results so the best come first'],
        ['multimodal', 'taking more than one kind of input'],
        ['moderation', 'checking content for harm'],
        ['OCR', 'reading the text inside a picture or scan']
      ],
      remember: 'Name the kind before the model: what goes in, what comes out.'
    },
    {
      title: 'The shelf: who makes what',
      idea: 'A few providers make almost every kind of model; most specialise in one or two. Real systems usually mix both.',
      picture: 'A high street: a department store sells a bit of everything, while the bakery, the optician and the record shop each do one thing well.',
      points: [
        'The atlas holds <b>737 models from 34 providers</b>: 281 current, 29 preview, 145 legacy, 80 deprecated and 202 retired, as published by each provider.',
        'Six providers offer eight or more kinds today: <b>Cohere, Google, Meta, Microsoft, OpenAI and Qwen</b>.',
        'Specialists lead in their trade: voice (ElevenLabs, Deepgram, AssemblyAI, Cartesia), pictures and video (Black Forest Labs, Runway, Luma AI, Midjourney, Ideogram), music (Suno), search (Voyage AI, Jina AI).',
        'Every entry records what it is for, what goes in and comes out, the context window and max output when published, where it is sold, its release month, and its shutdown date or replacement.',
        'The same model is often sold in several places: its maker’s own API, Amazon Bedrock, Google’s Vertex and Microsoft’s Azure, or as an open download.'
      ],
      numbers: [
        ['737', 'models in the atlas'],
        ['34', 'providers'],
        ['310', 'offered today'],
        ['112', 'of those with open weights'],
        ['6', 'providers offering eight or more kinds'],
        ['14', 'kinds of model']
      ],
      traps: [
        ['A one-stop provider is always best.', 'It is simpler to buy from; a specialist is often better at its one trade.'],
        ['Not published means zero.', 'Many providers do not publish every number; the atlas says "not published" rather than guess.']
      ],
      terms: [
        ['provider', 'the company that makes or sells the model'],
        ['API', 'how a program sends requests to a model over the internet'],
        ['Bedrock', 'Amazon’s cloud service for other companies’ models'],
        ['Vertex', 'Google Cloud’s service for using models'],
        ['Azure', 'Microsoft’s cloud, which also sells other companies’ models'],
        ['model id', 'the exact name a program uses to ask for a model']
      ],
      remember: 'Department store or specialist: choose per job, not per company.'
    },
    {
      title: 'Comparing and shortlisting',
      idea: 'Read models across, not down: no model wins every line, and the job decides which line matters. Filters make the shortlist; your own examples pick the winner.',
      picture: 'Comparing three cars on a dealer’s sheet: boot size, fuel use, top speed. Then a test drive.',
      tables: [{
        title: 'What to read on each model',
        head: ['Line', 'Means', 'Matters when'],
        rows: [
          ['Inputs and outputs', 'what you give it and what comes back', 'always: it decides the kind'],
          ['Context window', 'the most it can read at once, the reply included, in tokens', 'you send long documents or long chats'],
          ['Max output', 'the longest single reply', 'you need long reports or code'],
          ['Open or closed', 'can the weights be downloaded', 'data must stay put, or you need to train it further'],
          ['Where', 'its maker’s API, Bedrock, Vertex, Azure, open download', 'you are tied to one cloud'],
          ['Status and dates', 'current, preview, legacy, deprecated, retired', 'anything customers rely on']
        ]
      }],
      steps: {
        title: 'From hundreds to a winner',
        items: [
          ['Name the kind', 'what goes in, what comes out'],
          ['Filter by needs', 'reads images, hears audio, window size, reply length, open weights, which cloud'],
          ['Stop at a handful', 'small enough to test each one'],
          ['Test on your own examples', 'twenty or more real cases; the AI evaluation lab shows how'],
          ['Pick, and keep the model a setting', 'so the next change is one line']
        ]
      },
      numbers: [
        ['115', 'text-writing models offered today'],
        ['78', 'of those that also read images'],
        ['34', 'that also read 1M tokens at once'],
        ['10', 'that also have open weights']
      ],
      traps: [
        ['The biggest context window wins.', 'It matters only if you send long inputs; for short questions every model has room to spare.'],
        ['The spec sheet says which model is best.', 'It says what a model can take. Only a test says how well it does your job.']
      ],
      terms: [
        ['context window', 'the most text a model reads at once, reply included'],
        ['token', 'a piece of text about three quarters of a word'],
        ['max output', 'the longest single reply'],
        ['shortlist', 'the few that meet every need, before testing'],
        ['test set', 'real questions with known good answers, for comparing models']
      ],
      remember: 'Filters make the shortlist; your own examples pick the winner.'
    },
    {
      title: 'Lifecycle: born, replaced, switched off',
      idea: 'Models are not kept forever. Once a better one is out, the old one becomes legacy, then gets a shutdown date, then is switched off, and every request to it fails.',
      picture: 'A supplier writing to say an ingredient is discontinued next month, and suggesting another. A good kitchen bakes a test batch before swapping.',
      tables: [{
        title: 'The five statuses',
        head: ['Status', 'Means', 'In the atlas', 'Do'],
        rows: [
          ['Current', 'offered and recommended today', '281', 'Use it'],
          ['Preview', 'available to try, not final; may change', '29', 'Try it; do not build on it for customers'],
          ['Legacy', 'still works, a newer model replaced it', '145', 'Plan a move when convenient'],
          ['Deprecated', 'a shutdown date is announced', '80', 'Plan the move now, with a date'],
          ['Retired', 'switched off; requests fail', '202', 'Move at once']
        ]
      }],
      steps: {
        title: 'The help desk walkthrough: GPT-4o to GPT-6 Luna',
        items: [
          ['The notice', 'in October 2026 OpenAI set GPT-4o’s API shutdown for 14 January 2027 and named GPT-6 Luna; on 17 December, 28 days were left'],
          ['Find every use', 'the help desk, a nightly script, two test files; move the model name into one setting'],
          ['Read the numbers', 'GPT-4o: 128K in, 16,384 out. GPT-6 Luna: 1,050,000 in, 128,000 out'],
          ['Run the test set', 'real questions with approved answers; some replies longer, a few reordered'],
          ['Fix and re-test', 'small prompt changes; the second run is clean'],
          ['Switch a few first', 'one customer in ten, then everyone, with a way back'],
          ['The day', 'requests naming GPT-4o fail; the help desk moved two weeks earlier']
        ]
      },
      points: [
        'Since January 2024 the atlas logs <b>448 launches, 155 shutdown notices, 174 switch-offs</b>, 27 updates and 3 renames.',
        'The same model can have a <b>different shutdown date on a cloud</b> that hosts it: check the date where you actually call it.',
        'A <b>preview</b> can change or be withdrawn without a deprecation’s notice.'
      ],
      traps: [
        ['We will switch on the shutdown day.', 'The date is a deadline for testing, not for switching.'],
        ['The replacement is a drop-in swap.', 'It behaves a little differently even when better; only a test finds where.'],
        ['A recent-sounding name is still alive.', 'Only the provider’s list says so; check on a timetable.']
      ],
      terms: [
        ['legacy', 'still works, replaced by a newer model'],
        ['deprecated', 'a shutdown date has been announced'],
        ['retired', 'switched off; requests fail'],
        ['replacement', 'the model the provider suggests moving to'],
        ['preview', 'offered to try before it is final']
      ],
      remember: 'A shutdown date is a deadline for testing, not for switching.'
    },
    {
      title: 'Open weights and closed models',
      idea: 'A model is a large file of learned numbers, its weights. Closed models keep the file private and you use them through the maker; open-weights models can be downloaded and run anywhere.',
      picture: 'Renting a van against buying one. Renting is simple today; buying pays off if you drive every day and can keep and service it.',
      tables: [{
        title: 'Rent or own',
        head: ['Question', 'Closed, through its maker', 'Open weights, run yourself'],
        rows: [
          ['Where does my data go?', 'to the maker, under their terms', 'nowhere you do not choose'],
          ['Who keeps it running?', 'the maker', 'you: graphics chips, updates, monitoring'],
          ['Cost', 'pay per use; grows with traffic', 'pay for computers busy or idle; cheaper only at large, steady volume'],
          ['Top quality', 'usually where the strongest models are', 'close behind, often enough'],
          ['Can I change it?', 'only through offered settings', 'fully: train it further'],
          ['Can it be taken away?', 'yes, on the maker’s date', 'no: your copy keeps working']
        ]
      }],
      points: [
        'Of the 310 models offered today, <b>112 have open weights</b>.',
        'Several providers sell both: the flagship closed, smaller or specialist models open.',
        'Choose open when data must stay in your control, when you need further training, when volume is large and steady, or when you cannot accept a shutdown date.'
      ],
      traps: [
        ['Open weights means free.', 'The download is free; the computers and the people to run them are not.'],
        ['Open models are always weaker.', 'They trail the very top, and are often good enough for the job.']
      ],
      terms: [
        ['weights', 'the learned numbers that make up a model'],
        ['open weights', 'the weights can be downloaded and run anywhere'],
        ['self-host', 'run a model on computers you control'],
        ['GPU', 'the chip models run fastest on'],
        ['fine-tune', 'train a model further on your own examples']
      ],
      remember: 'Rent until you have a reason to own.'
    },
    {
      title: 'Families and sizes',
      idea: 'Most providers sell a family in sizes: a big one for hard work, a middle one for everyday work, a small one (mini, nano, flash, lite, haiku) for cheap, fast, high-volume work.',
      picture: 'Coffee sizes: same coffee, small, medium and large. You do not order a large to see if you like it.',
      points: [
        'The atlas has 81 families with two or more members offered today.',
        'Members of one family share habits; size sets the price, the speed and how much hard work it can carry.',
        'Size codes in names say how big a model is: A4B means about 4 billion parameters active per token; E2B about 2 billion in effect, small enough for a phone.'
      ],
      traps: [
        ['Always use the biggest.', 'The small sibling often does everyday work as well, faster and cheaper.'],
        ['Small means worse at everything.', 'It is weaker on hard problems, not on simple ones.']
      ],
      terms: [
        ['family', 'models sold under one line name, in sizes or versions'],
        ['mini, nano, flash, lite', 'providers’ words for smaller, cheaper sizes'],
        ['parameters', 'the learned numbers inside a model']
      ],
      remember: 'Start with the smallest that does the job.'
    }
  ],
  check: [
    ['Which AI model should we use?', 'First ask what goes in and what must come out, which names the kind. Then shortlist by the job’s needs and test the shortlist on your own examples.'],
    ['What is the difference between an LLM and a VLM?', 'An LLM reads and writes text; a VLM also reads pictures, screenshots and documents. Most current flagship chat models are both.'],
    ['Is a reasoning model always better?', 'No. It thinks in steps first, which helps hard problems and costs more time and money; for short everyday replies a chat model is faster and cheaper.'],
    ['What does an embedding model do if it writes nothing?', 'It turns text into numbers so similar meanings get similar numbers. That powers search by meaning, the first half of answering from your own documents.'],
    ['What is a reranker for?', 'After a quick search returns many passages, it reads each against the question and puts the best few first.'],
    ['Name three kinds of model that are not chat models.', 'Any three of: vision, image, video, speech to text, text to speech, live voice, music, embeddings, rerankers, moderation.'],
    ['What do legacy, deprecated and retired mean?', 'Legacy still works but is replaced; deprecated has a shutdown date; retired is switched off and requests fail.'],
    ['Our provider sent a deprecation notice. What now?', 'Note the date and replacement, find every use, run your test set on the replacement, fix what differs, switch a few first with a way back, and finish well before the date.'],
    ['When did GPT-4o’s API shutdown fall, and what did OpenAI point to?', '14 January 2027, pointing to GPT-6 Luna; on 17 December 2026 that left 28 days.'],
    ['The same model shows a different shutdown date on our cloud. Which is right?', 'Both can be: a hosting cloud sets its own date. Check where you actually call it.'],
    ['Why choose an open-weights model?', 'Data must stay in your control, you need further training, volume is large and steady, or you cannot accept a shutdown date.'],
    ['Does open weights mean free to run?', 'No: the computers with graphics chips, and the people to run them, cost money.'],
    ['Why not always use the biggest model in a family?', 'The small sibling often does everyday work as well, faster and cheaper. Move up only where results need it.'],
    ['Do we need a 1M-token context window?', 'Only if you send long documents or long conversations; otherwise every model has room to spare.'],
    ['Is a preview model safe to build on?', 'For trying out, yes. For anything customers rely on, treat it as temporary: it can change without a deprecation’s notice.'],
    ['How do we keep track of all this?', 'Keep a list of every model you use and where, check providers’ deprecation pages on a timetable, and keep a test set so any switch can be checked in a day.']
  ]
};
