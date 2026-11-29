/* Revision notes for the LLM internals lab: the printable PDF is built from this
   file (print.html?lab=llm). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).llm = {
  lab: 'One token at a time',
  title: 'What actually happens between your prompt and the answer',
  why: 'A language model does exactly one thing: given some text, it produces a probability for every possible next token. Reasoning, refusing, remembering what you said four messages ago: all of it is that one operation run in a loop with its own output fed back in. These notes open the loop and keep asking the question behind every production trade-off: where does the memory go?',
  picture: 'Predictive text on a phone, taken seriously. It suggests the next word from everything typed so far; tap one and it suggests again. A whole message is <b>tapping suggestions one at a time</b>, with the suggestions getting cleverer the more of the message they can see.',
  onepage: [
    '<b>One operation in a loop:</b> score every next token, pick one, append it, run again on everything. The model never plans a sentence.',
    '<b>Everything is tokens:</b> you are billed, limited and slowed in tokens, and the tokens-per-character ratio varies hugely by language.',
    '<b>Embeddings give meaning, position gives order:</b> without a position signal, "the dog bit the man" and "the man bit the dog" are the same input.',
    '<b>Attention:</b> each token’s query is matched against every earlier token’s key, and their values are blended in. The N by N grid is why long context is costly.',
    '<b>A model is one block stacked:</b> attention mixes tokens, the feed-forward part thinks per token and holds about two thirds of the weights; residuals and normalisation make depth trainable.',
    '<b>You pick the word, not the model:</b> temperature, top-k and top-p are sampler settings in your code. Temperature 0 is predictable, not correct.',
    '<b>Tools:</b> the model writes a structured request and runs nothing; your code validates, runs and feeds back.',
    '<b>The KV cache</b> turns generation from quadratic to linear by trading arithmetic for memory, and can outgrow the weights.',
    '<b>Quantisation and batching:</b> fewer bits per weight cut latency because decoding is memory-bound; continuous batching and paged attention keep the card full.'
  ],
  chapters: [
    {
      title: 'The whole thing is one operation in a loop',
      idea: 'The model returns a score for every token in its vocabulary. Picking one, appending it and running again happens outside the model, in code you control.',
      picture: 'Someone completing your sentence, then reading the whole sentence again including their own word, then completing it again. Every time, from the beginning.',
      steps: {
        title: 'One pass of the loop',
        items: [
          ['Tokenise', '"The capital of France is" becomes five tokens; the model never sees letters'],
          ['Score', 'one forward pass gives every token a score: Paris 0.82, the 0.06, a 0.04, and a long tail'],
          ['Sample', 'the sampler picks one, usually the top; Paris is stamped on the reply'],
          ['Append and repeat', 'six tokens go back in; now a comma 0.41, a full stop 0.33. A 200-word reply is this step 200-odd times']
        ]
      },
      points: [
        'The model re-reads the whole conversation on every token, which is why long chats get slower and dearer, and why the KV cache exists.',
        'Temperature is the dial: at 0 it always takes the top choice; turned up, lower-scored tokens win more often. Facts and code want it low; brainstorming higher.',
        'A tool call is just tokens in a recognised shape, such as <code>get_weather(city="Paris")</code>; your code runs it and puts the result back as text.',
        'The <b>context window</b> is everything the model can read at once: prompt, documents, tool results and the reply so far. Outside it, nothing exists.'
      ],
      traps: [
        ['The model is too random.', 'That is usually the sampler settings, which you control.'],
        ['The model remembers earlier messages.', 'Only what is inside the window right now counts.']
      ],
      terms: [
        ['token', 'a chunk of text, roughly a word, often part of one'],
        ['context', 'everything the model can currently see'],
        ['logits', 'the raw scores the model gives every possible next token'],
        ['distribution', 'those scores turned into probabilities that add to one'],
        ['autoregressive', 'each output becomes part of the next input'],
        ['context window', 'the fixed number of tokens the model can read at once']
      ],
      remember: 'Score, pick, append, repeat: the model only ever picks the next piece.'
    },
    {
      title: 'Shapes, and where the weights live',
      idea: 'Almost every value inside a transformer has the shape [batch, sequence, hidden]: three numbers you control, and every memory calculation is a product of some of them.',
      picture: 'Following a parcel through a depot by its label. Same parcel throughout; the label is rewritten at each stage to say what it now is.',
      points: [
        '<b>Batch</b> is how many conversations share a pass over the weights; <b>sequence</b> is what the context window limits; <b>hidden</b> is fixed by the model.',
        'Inside attention the hidden axis is split across heads: [batch, heads, sequence, head_dim], then folded back. The head axis moves in front of sequence so each head’s data sits together in memory.',
        'A <b>reshape</b> and a <b>transpose</b> can give the same shape with different numbers in each place: a valid, wrong transformation that raises no error. A shape check proves the axes are the right size, not that the right numbers are in them.',
        'Weights dwarf activations. One more user barely touches memory next to the weights, which is why batching is nearly free, until many long conversations pile up their KV caches.',
        'As models grow, the parts that scale with width squared (attention and MLP) pull away from the parts that scale with width alone (the tables).'
      ],
      traps: [
        ['The shapes match, so the code is right.', 'Dealing round the table and dealing in blocks both give four hands of thirteen: completely different games.']
      ],
      terms: [
        ['tensor', 'an array of numbers with one or more axes'],
        ['shape', 'the size of each axis, written as a list'],
        ['reshape', 'reinterpret the same numbers with different axis sizes'],
        ['transpose', 'swap two axes, actually moving which number sits where'],
        ['contiguous', 'whether the numbers sit in memory in the order the axes imply'],
        ['silent failure', 'wrong output with no error anywhere'],
        ['parameter', 'one stored number the model learned'],
        ['embedding table', 'one row of numbers per vocabulary entry'],
        ['MLP', 'each block’s feed-forward part, widening each token four times then narrowing it'],
        ['tied', 'the output layer reusing the embedding table instead of owning a copy'],
        ['activations', 'the working values for one request, tiny next to the weights']
      ],
      remember: 'Batch, sequence, hidden: right shape is not right numbers.'
    },
    {
      title: 'Tokenisation',
      idea: 'Text is chopped into sub-word pieces from a fixed vocabulary of 30,000 to 250,000 entries. You are billed, limited and slowed in these pieces.',
      picture: 'A phrasebook with ten thousand common phrases. Anything in the book is one lookup. Anything not in it has to be spelled out syllable by syllable.',
      points: [
        'Common words are one token, rare words several. A leading space is usually part of the next token, so " the" and "the" differ.',
        'Words would need millions of entries and still meet unknowns; letters make sequences enormously long. Sub-words are the compromise.',
        '<b>Byte-pair encoding</b> starts from single bytes and repeatedly merges the most frequent adjacent pair. The merge table is built once (training) and only applied after (inference), deterministically, in order.',
        'Starting from <b>256 bytes</b> means nothing is unrepresentable: rare text becomes long, not unknown.',
        'Merges never cross word boundaries. <b>Special tokens</b> for turns and end of text are injected outside the merges, so text cannot forge a turn boundary.',
        'A <b>chat template</b> turns a list of messages with roles into one marked-up string before tokenising. Template bugs still produce text, return success and quietly make the model worse.',
        'Many "model" quirks are tokenisation: counting letters badly, splitting numbers oddly, treating upper and lower case as different tokens.'
      ],
      tables: [{
        title: 'Vocabulary size is chosen before training and fixed after',
        head: ['Roughly', 'Vocabulary', 'What it buys'],
        rows: [
          ['An older open model', '~32,000', 'a small embedding table; fragments badly on non-English text and code'],
          ['A mid-generation model', '~100,000', 'noticeably better compression, especially on code'],
          ['A later model', '~200,000', 'better again on non-English scripts; narrows the gap without closing it']
        ]
      }],
      numbers: [
        ['30k to 250k', 'typical vocabulary sizes'],
        ['256', 'bytes: a complete base vocabulary'],
        ['~4 letters', 'a typical token'],
        ['4×', 'tokens per character gap means 4× cost, context use and latency']
      ],
      traps: [
        ['A bigger vocabulary is free.', 'It compresses better but enlarges the embedding table and output layer, paid on every forward pass.'],
        ['Cost tripled in a new market, so something broke.', 'Under-represented scripts fragment into more tokens. Measure tokens per character on real traffic.']
      ],
      terms: [
        ['sub-word', 'a piece smaller than a word but bigger than a letter'],
        ['BPE', 'byte-pair encoding, the merging algorithm that builds the vocabulary'],
        ['merge table', 'the ordered list of merge rules training produces'],
        ['special token', 'a marker the tokeniser knows, injected outside the merge rules'],
        ['chat template', 'the rule turning a list of messages into one marked-up string'],
        ['role', 'whether a message is the system, the user or the assistant'],
        ['base model', 'one trained only to continue text, with no notion of turns'],
        ['vocabulary', 'every token the model could possibly emit'],
        ['prefix caching', 'keeping the processed start of a prompt so the next request that begins the same way skips it']
      ],
      remember: 'Rare text gets long, not unknown, and long costs money.'
    },
    {
      title: 'Embeddings and position',
      idea: 'A token id is a name; an embedding is a description. Its position in a space of a few thousand dimensions encodes meaning, and order must be added separately.',
      picture: 'Seating a party by what people have in common. Nobody writes the rule down; the people who get on end up at the same end of the table.',
      points: [
        'An integer id carries no meaning, so each id is looked up in a learned table and replaced by a vector, for example 4,096 numbers.',
        'Nothing tells the table that king and queen are related; putting them close makes predictions better, so training pushes them together. Directions come to mean something.',
        'Attention treats its input as a set. Without position, word order is lost: a bag of fridge magnets holds every word and not the sentence.',
        'Older models add a fixed position pattern. Most current ones use <b>RoPE</b>, rotating query and key by an angle set by position, which makes attention depend on relative distance.'
      ],
      terms: [
        ['embedding', 'the vector a token id is replaced by'],
        ['dimension', 'one of the numbers in that vector'],
        ['cosine similarity', 'how closely two vectors point the same way'],
        ['positional encoding', 'information about where a token sits, added to it'],
        ['RoPE', 'rotary encoding: rotates the vector by an angle set by position'],
        ['relative position', 'how far apart two tokens are, rather than where each is']
      ],
      remember: 'Embeddings say what; position says where.'
    },
    {
      title: 'Attention',
      idea: 'Every token asks every earlier token a question. Its query is matched against their keys, and their values are blended in by how well they match.',
      picture: 'A library desk. The query is your request slip, the keys are the spine labels, the values are the books. You take a blend of the books weighted by how well each spine matched.',
      points: [
        '<code>attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V</code>: score every query against every key, scale so scores do not grow with vector size, turn into weights that add to one, blend the values.',
        'The scores form an <b>N by N grid</b>: the source of the quadratic cost of long context.',
        'A <b>mask</b> stops each token seeing anything after it; otherwise predicting the next token would be trivial.',
        '<b>Multi-head:</b> several attentions run side by side and settle into different jobs, like proof-readers checking grammar, names and figures. 32 heads by 32 layers is about a thousand heads, few of them interpretable.',
        'Many heads park surplus weight on the first token or two: the <b>attention sink</b>. Trim context from just after them, never the first tokens.'
      ],
      traps: [
        ['The model swapped two names in a long document, so it forgot.', 'Everything is still in the window; attention must pick the right token out of thousands. Shorten the distance with retrieval or restructuring.']
      ],
      terms: [
        ['query', 'what this token is looking for'],
        ['key', 'what a token advertises about itself'],
        ['value', 'what it contributes when attended to'],
        ['mask', 'the rule stopping a token from seeing the future'],
        ['multi-head', 'several attentions in parallel, then combined'],
        ['attention sink', 'the first tokens many heads park spare attention on']
      ],
      remember: 'Query asks, keys answer, values arrive: N by N every time.'
    },
    {
      title: 'The block, stacked dozens of times',
      idea: 'A model is one block repeated: 32 times in a 7-billion-parameter model, 80 or more in the largest. Each block mixes tokens with attention, then thinks per token with a feed-forward network.',
      picture: 'Taking parts out of a bicycle. Losing the bell is a nuisance; losing the chain is not a worse bicycle, it is not a bicycle.',
      steps: {
        title: 'Inside one block',
        items: [
          ['Normalise, then attention', 'rescale the signal, then let tokens exchange information'],
          ['Add the input back', 'the residual connection'],
          ['Normalise, then feed-forward', 'each token processed alone'],
          ['Add the input back', 'and pass up to the next block']
        ]
      },
      points: [
        'About <b>two thirds of the parameters</b> sit in the feed-forward networks, not in attention.',
        'The <b>residual connection</b> lets information travel straight up and gradients travel straight down. <b>Normalisation</b> keeps numbers in range, like a "speak at normal volume" rule in a forty-person whisper chain.',
        'Remove either from a deep stack and it does not get worse: it stops training, because gradients vanish or magnitudes explode.'
      ],
      terms: [
        ['residual', 'adding a layer’s input to its output, so the original survives'],
        ['normalisation', 'rescaling numbers to keep them in a workable range'],
        ['feed-forward', 'the per-token part, where most parameters live']
      ],
      remember: 'Mix, then think, dozens of times; residuals and normalisation hold it up.'
    },
    {
      title: 'Generation: the model does not choose the word, you do',
      idea: 'Turning a distribution into one token is ordinary code with settings you control. Most complaints about repetition, wildness or inconsistency are about this step.',
      picture: 'Choosing from a menu. Always order your usual; order from the top three; or order from however many dishes make up most of what people actually order tonight.',
      tables: [{
        title: 'The sampler settings',
        head: ['Setting', 'What it does', 'Reach for it when'],
        rows: [
          ['Greedy', 'always the highest-probability token; fully deterministic', 'reproducibility, extraction, classification'],
          ['Temperature', 'divides the scores: below 1 sharpens, above 1 flattens', 'the first dial: 0 for determinism, 0.7 to 1.0 for prose'],
          ['Top-k', 'keep only the k most likely, then sample', 'a blunt rail; k is fixed however certain the model is'],
          ['Top-p (nucleus)', 'keep the smallest set covering probability p, then sample', 'usually better: the set adapts to confidence'],
          ['Repetition penalty', 'lowers tokens already used', 'loops; sparingly, since names legitimately recur']
        ]
      }],
      points: [
        'The model’s certainty varies enormously token to token, so a sampler setting interacts with each distribution; it is not a property of your application.',
        'Top-p walks down the sorted list adding probabilities and stops the first time the total crosses p; the kept set is renormalised and sampled. With k generous, top-k keeps junk from the tail.'
      ],
      traps: [
        ['Temperature 0 means the model is careful.', 'It is predictable: a systematic error arrives identically every time.'],
        ['Pick one top-k for everything.', 'k is fixed whether the model is sure or not; top-p adapts.']
      ],
      terms: [
        ['temperature', 'divides the scores before they become probabilities'],
        ['top-k', 'keep the k most likely tokens, then sample'],
        ['top-p / nucleus', 'keep the smallest group covering probability p, then sample'],
        ['cumulative probability', 'the running total walking down the sorted list'],
        ['renormalise', 'stretch the kept probabilities to add to one again'],
        ['the tail', 'the long list of barely likely tokens at the bottom']
      ],
      remember: 'Temperature sets variety, not truth.'
    },
    {
      title: 'Calling tools: the model proposes, your code disposes',
      idea: 'Given a catalogue of tools, the model can reply with a structured request instead of prose. It executes nothing; your application validates it, runs the real tool and feeds the result back.',
      picture: 'A dispatcher and a driver. The dispatcher radios "collect from 14 Elm Street" and never drives. The driver checks the address is real and allowed, makes the trip, and radios back. Handing the dispatcher the keys is the mistake.',
      steps: {
        title: 'The tool loop',
        items: [
          ['Catalogue', 'the app hands the model each tool’s name, description and argument schema'],
          ['Structured call', 'the model emits a name and arguments, with a call id, instead of prose'],
          ['Validate', 'your code checks the call is well formed, permitted and safe'],
          ['Run', 'your code executes the real tool'],
          ['Feed back', 'the result, paired by call id, goes back so the model can finish']
        ]
      },
      points: [
        '<b>Function calling and tool calling are the same mechanism</b>: function calling is the older API name, a function is one kind of tool.',
        'Independent calls can be emitted together and run in parallel, so latency is the slowest call, not the sum. Dependent calls stay sequential.',
        'Structure is not truth: a well-formed call can carry a wrong or hostile argument because the model’s context may be poisoned. Validate schema, identity, authorisation and values on every call.',
        'If an action must never happen, remove the tool rather than instructing against it.'
      ],
      traps: [
        ['The model runs the tool.', 'It only writes the request; your code runs it.'],
        ['A valid tool call is safe to run.', 'Treat the model as untrusted input and check the actual values.'],
        ['Five weather lookups must be slow.', 'Emit them in one turn and run them concurrently.']
      ],
      terms: [
        ['tool', 'something the model can ask to run but never runs itself'],
        ['function calling', 'the older name for the same mechanism'],
        ['tool catalogue', 'the list of tools handed to the model each turn'],
        ['argument schema', 'the shape the arguments must take'],
        ['structured call', 'the model’s output when it wants a tool: a name and arguments'],
        ['call id', 'a tag pairing each result with its call'],
        ['parallel calls', 'several independent tool requests in one turn'],
        ['validation', 'your code checking the call before running it']
      ],
      remember: 'The model writes the order; your code checks it and does the work.'
    },
    {
      title: 'The KV cache',
      idea: 'Keys and values for past tokens never change, so keep them. Each step computes K and V for one new token only: generation goes from quadratic to linear, and the cost moves into memory.',
      picture: 'Adding a column of figures. Re-add the whole column each time a number arrives, or keep a running total and add one. Same answer; one takes all afternoon.',
      points: [
        '<b>Prefill</b> processes the whole prompt in one parallel pass; <b>decode</b> writes the answer one token at a time.',
        'Cache size = <code>2 × layers × kv_heads × head_dim × context × batch × bytes</code>. At long context with real concurrency it routinely exceeds the weights.',
        'Levers: <b>grouped-query attention</b> (several query heads share one KV head), an 8-bit cache, and paged allocation.',
        'Long conversations get slower because each token attends over more history and the cache keeps growing: the expected shape, not degradation.'
      ],
      traps: [
        ['The cache is bigger than the model, so it is misconfigured.', 'That is normal at long context and real batch sizes.'],
        ['The model is degrading in long chats.', 'Attention is quadratic in context and the cache grows linearly. Trim context, cache prefixes, or shorten the window.']
      ],
      terms: [
        ['KV cache', 'the stored keys and values for every token so far'],
        ['prefill', 'processing the whole prompt in one parallel pass'],
        ['decode', 'generating the answer one token at a time'],
        ['KV head', 'a head that stores keys and values; fewer means a smaller cache'],
        ['GQA', 'grouped-query attention: several query heads sharing one KV head']
      ],
      remember: 'The cache trades arithmetic for memory, and the memory is the bill.'
    },
    {
      title: 'Quantisation: same weights, fewer bits',
      idea: 'Store each weight in fewer bits: 8 halves the model, 4 quarters it. Because decoding is memory-bound, halving the bytes roughly halves the time per token.',
      picture: 'Compressing a photograph. The first big saving is invisible. Keep going and you get a usable picture at a fraction of the size. Further still, it is blocks.',
      tables: [{
        title: 'How the methods decide what to round',
        head: ['Method', 'How', 'Where you meet it'],
        rows: [
          ['Round-to-nearest', 'naively, per tensor; noticeably lossy below 8 bits', 'the baseline'],
          ['GPTQ', 'layer by layer with a small calibration set, nudging not-yet-rounded weights to compensate', 'the common 4-bit route for GPU serving'],
          ['AWQ', 'protects the weights that matter most to activations by scaling', '4-bit, often better at very low bit widths'],
          ['GGUF k-quants', 'a file format with different bit widths for different tensors', 'CPU and laptop inference']
        ]
      }],
      points: [
        'Not all weights matter equally: a few outliers have outsized influence. Good methods spend extra bits on those; naive rounding fails at 4 bits because it does not know which they are.',
        'Two 4-bit models of the same size can behave completely differently: bit width is not the method.',
        'Quality falls off sharply below about 3 bits; a well-quantised smaller model usually beats a huge model at 2 bits. Measure on your own evaluation.'
      ],
      traps: [
        ['Quantisation only saves disk space.', 'It is a latency optimisation, because decoding is limited by reading weights.'],
        ['A 70B model at 2-bit beats a smaller model at 4-bit.', 'Almost always the reverse; test both.']
      ],
      terms: [
        ['quantisation', 'storing each weight in fewer bits'],
        ['calibration', 'a small data sample used to decide how to round'],
        ['outlier', 'a weight or activation far larger than the rest, which rounding damages'],
        ['perplexity', 'a standard quality measure; lower is better'],
        ['memory-bound', 'limited by reading bytes, not by arithmetic'],
        ['GPTQ', 'a 4-bit method that rounds layer by layer and compensates'],
        ['AWQ', 'a method that protects the weights that matter most']
      ],
      remember: 'Fewer bits, faster tokens, if the method knows which weights to spare.'
    },
    {
      title: 'Batching and paging',
      idea: 'Reading the weights for one token costs the same for one request or forty, so keep as many conversations in flight as possible, and manage their caches like an operating system manages memory.',
      picture: 'A minibus that will not leave until every seat is full and will not stop until everyone has arrived, against one that picks up and drops off continuously.',
      tables: [{
        title: 'Two batching schemes, three ways to allocate the cache',
        head: ['Approach', 'What happens', 'Problem or gain'],
        rows: [
          ['Static batching', 'fix a batch, run it to completion', 'the batch waits for its longest request; finished slots idle'],
          ['Continuous batching', 'add and remove requests between every decode step', 'a freed slot is refilled at once'],
          ['Reserve the maximum', 'every conversation gets the longest possible cache', 'most of the card wasted'],
          ['Contiguous, growing', 'reserve a block and grow it', 'fragmentation: free memory in unusable shapes'],
          ['Paged attention', 'small fixed blocks, a block table per conversation', 'no waste; shared prefixes with copy-on-write']
        ]
      }],
      points: [
        'Continuous batching schedules at the level of the iteration, not the request: that is why a serving engine is more than a queue in front of a model.',
        'Once blocks go through a table, conversations that start with the same system prompt can point at the same blocks: <b>prefix caching</b>.',
        'At 100% utilisation and only 30 tokens a second, decode is memory-bound at small batch: raise concurrency, not the card.'
      ],
      traps: [
        ['Requests are rejected, so memory is full.', 'Fragmentation leaves free space in shapes nobody can use; paged attention fixes it.'],
        ['Every request must reprocess the same 2,000-token system prompt.', 'Prefix caching shares those cache blocks, which needs paged allocation.']
      ],
      terms: [
        ['static batching', 'fix the batch, run it to completion, then start again'],
        ['continuous batching', 'add and remove requests between decode steps'],
        ['slot', 'one place in the batch, held by one conversation'],
        ['tail latency', 'how slow the unlucky requests are'],
        ['fragmentation', 'free memory that exists but is unusable because of its shape'],
        ['block table', 'the map from a conversation’s positions to physical blocks'],
        ['copy-on-write', 'sharing blocks until someone writes, then copying'],
        ['system prompt', 'the fixed instructions sent ahead of every user message']
      ],
      remember: 'Fill every seat every step, and keep the cache in pages.'
    }
  ],
  check: [
    ['What is the only thing a language model does?', 'Given text, it scores every possible next token. Sampling, appending and looping happen outside it.'],
    ['Per-token cost tripled when launching in Japan. Why?', 'Tokenisation: an English-heavy vocabulary spends more tokens per character on other scripts. Measure tokens per character first.'],
    ['How does byte-pair encoding build a vocabulary?', 'Start from bytes and repeatedly merge the most frequent adjacent pair until the vocabulary is the chosen size; then only apply the table, in order.'],
    ['Why must position be added to embeddings?', 'Attention treats input as a set; without position, word order is lost.'],
    ['Write the attention formula and explain each part.', 'softmax(QKᵀ / √d) V: score queries against keys, scale, turn into weights, blend values.'],
    ['Where do most of a model’s parameters live?', 'About two thirds in the feed-forward networks, not attention.'],
    ['What happens if you remove residual connections from a deep stack?', 'It stops training: information and gradients lose their straight path.'],
    ['Temperature 0 still gives confidently wrong answers. Why?', 'Temperature controls variability, not correctness; 0 makes a systematic error perfectly reproducible.'],
    ['Why is top-p usually better than top-k?', 'Its kept set adapts to how confident the model is; k is fixed.'],
    ['Who runs a tool in tool calling?', 'Your code. The model emits a structured call; your app validates, runs and feeds the result back.'],
    ['A valid tool call did damage. What went wrong?', 'Structure is not truth: validate schema, identity, authorisation and values; remove tools for actions that must never happen.'],
    ['The agent made five independent calls slowly. Fix?', 'Emit them in one turn and run them in parallel; latency becomes the slowest call.'],
    ['Why does the KV cache make generation linear?', 'Past keys and values never change, so each step computes them for one new token only.'],
    ['Our KV cache is larger than the model. Misconfigured?', 'Probably not: 2 × layers × kv_heads × head_dim × context × batch × bytes. Use GQA, an 8-bit cache and paging.'],
    ['Why does quantisation speed up decoding?', 'Decoding is memory-bound; fewer bytes per weight means less to read per token.'],
    ['Two 4-bit quantisations behave differently. Why?', 'Bit width is not the method: naive rounding is wrecked by outliers; GPTQ compensates and AWQ protects important weights.'],
    ['Throughput is poor and the batch is half empty. Why?', 'Static batching waits for the longest request; continuous batching refills slots every step.'],
    ['Requests are rejected despite free GPU memory. Why?', 'Fragmentation; paged attention removes the need for contiguous blocks.'],
    ['We trimmed the oldest tokens and quality fell. Why?', 'You removed the attention sink; keep the first few tokens and trim after them.']
  ]
};
