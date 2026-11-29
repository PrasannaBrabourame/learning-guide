/* Revision notes for the LLM serving lab: the printable PDF is built from this
   file (print.html?lab=serving). Everything the lab teaches, written to be
   learned and revised: one idea per chapter, then points, steps, numbers, traps. */
(window.NOTES = window.NOTES || {}).serving = {
  lab: 'The engine, not the model',
  title: 'Why serving is a systems problem wearing a machine-learning hat',
  why: 'You can run a model in about four lines of Python. Nobody serves one that way. The gap between those four lines and a production endpoint is systems work: deciding what runs each step, what stays in memory, what gets thrown away, what to gamble on, and which users wait. The running argument: the number your users feel is not the number your dashboard shows.',
  picture: 'Cooking dinner for one, then for a restaurant. The <b>recipe is unchanged</b>. Everything else, ordering, timing, holding, plating, who waits and how long, is a new job, and it is the whole job.',
  onepage: [
    '<b>One token costs one full read of the weights.</b> Batching reads them once for many users: most of an engine’s value.',
    '<b>Prefill and decode are opposite workloads:</b> prefill is compute-bound and quick, decode is memory-bound and takes nearly all the time.',
    '<b>The scheduler decides every step, not every request,</b> and memory, not compute, is its constraint. Preemption lands on one unlucky user.',
    '<b>Prefix caching</b> computes a shared beginning once; anything variable at the front destroys it.',
    '<b>Speculative decoding</b> spends idle capacity guessing ahead, at identical output quality, and hurts a busy endpoint.',
    '<b>CUDA graphs, multi-LoRA, disaggregation and cache tiers</b> each fix one waste: launch overhead, a card per tenant, long prompts stalling streams, recomputing a returning user.',
    '<b>Constrained decoding</b> makes invalid JSON impossible, not unlikely; valid is still not correct.',
    '<b>Cancellation must reach the scheduler,</b> or the GPU keeps writing for people who left.',
    '<b>Measure TTFT and TPOT at percentiles, and lead with goodput:</b> the requests that met their target.'
  ],
  chapters: [
    {
      title: 'What the engine does that the model does not',
      idea: 'An inference engine is a scheduler, a memory allocator, a cache and an admission controller. Serving is a systems problem; the model is the workload, not the subject.',
      picture: 'A pizza oven. One pizza takes twelve minutes and heats the whole oven; eight at once take thirteen. Firing one at a time serves nobody.',
      steps: {
        title: 'From one user to a thousand (the walkthrough)',
        items: [
          ['One user', 'each token reads every weight once: about 20 ms a pass, 50 tokens a second, the chip mostly waiting on memory'],
          ['Eight users, one at a time', 'each waits for the other seven; reading the weights eight times for eight tokens is the waste'],
          ['Batch of eight', 'one pass of 23 ms writes eight tokens: about 350 tokens a second from the same chip'],
          ['Batch of 64', '40 ms a pass, about 1,600 tokens a second, but every user now waits 40 ms per token instead of 20'],
          ['The cache', 'keeps every token’s trace so token 500 does not re-read 499; it eats memory and caps the batch'],
          ['The scheduler', 'fills every pass from a queue of a thousand: who joins, who waited longest, is there cache room']
        ]
      },
      numbers: [
        ['20 ms', 'one pass for one user: 50 tokens a second'],
        ['23 ms', 'one pass for eight users: about 350 tokens a second'],
        ['40 ms', 'one pass for 64 users: about 1,600 tokens a second'],
        ['×8 tokens', 'for +3 ms: why batching is most of the value']
      ],
      points: [
        'Writing a token is limited by reading the weights, not by arithmetic, and they are read whole every time.',
        'Bigger batches raise total throughput and each user’s wait per token together: choose the batch by the wait you can accept.',
        'The model is the same file whoever runs it. Scheduling is where one provider is fast and cheap and another is not.'
      ],
      terms: [
        ['token', 'a word or a piece of one; models read and write one at a time'],
        ['inference engine', 'the code that serves a model to many users at once'],
        ['batching', 'running several requests through one pass of the weights'],
        ['KV cache', 'the keys and values saved for every token so far'],
        ['tail latency', 'how slow the unlucky requests are, not the average'],
        ['throughput', 'tokens per second across all requests']
      ],
      remember: 'One read, many tokens: batch until the wait per token is as long as you can accept.'
    },
    {
      title: 'Prefill and decode: one request, two workloads',
      idea: 'Prefill processes the whole prompt in one parallel pass and is compute-bound. Decode writes one token per full read of the model and is memory-bound. Running both on one card causes much of the tail.',
      picture: 'Reading a letter, then writing a reply by hand. Reading is quick however long it is. Writing is slow and gets slower the more you have to say.',
      tables: [{
        title: 'The two phases',
        head: ['Phase', 'Work', 'Limited by', 'Drives'],
        rows: [
          ['Prefill', 'every prompt token at once, much arithmetic per byte', 'arithmetic (compute-bound)', 'TTFT: the pause before anything appears'],
          ['Decode', 'one pass of the whole model per output token', 'reading weights (memory-bound)', 'TPOT: how fast text streams; nearly all the time of a long answer']
        ]
      }],
      traps: [
        ['A long prompt is what makes answers slow.', 'Prefill is fast; long answers are slow because every token is a full read.'],
        ['Prefill and decode want the same hardware.', 'They want opposite things, which is why they interfere.']
      ],
      terms: [
        ['prefill', 'processing the whole prompt in one parallel pass'],
        ['decode', 'generating the answer one token at a time'],
        ['TTFT', 'time to first token: how long before anything appears'],
        ['TPOT', 'time per output token: how fast it then streams'],
        ['compute-bound', 'limited by arithmetic, not by fetching'],
        ['memory-bound', 'limited by how fast weights can be read']
      ],
      remember: 'Prefill reads fast, decode writes slow, and they fight over one card.'
    },
    {
      title: 'The scheduler: a decision every step',
      idea: 'Thousands of times a second the scheduler decides what the next step runs: admit, continue, or throw a request out. Its constraint is memory, because each cache grows with every token and nobody knows how long a reply will be.',
      picture: 'A hospital with a fixed number of beds. When they are full you can turn people away at the door or move somebody out of a bed. There is no third option, and both decide who suffers.',
      tables: [{
        title: 'Two ways to make room when memory runs out',
        head: ['Way', 'What happens', 'Cost'],
        rows: [
          ['Recompute', 'drop the request’s cache and redo its prefill when it resumes', 'cheap in memory; pays the prefill twice'],
          ['Swap', 'copy the cache out to host memory and back', 'no recomputation; crosses PCIe, the slowest link, twice']
        ]
      }],
      points: [
        'A batch that fitted ten steps ago may not fit now: decisions happen mid-flight.',
        'Ordering is a trade nobody wins: strict queueing is fairest and puts a short request behind thirty-nine long prompts; shortcuts speed short requests and slow the rest.',
        'A <b>ragged batch</b> padded to its longest member carries wasted bytes, like identical boxes for parcels of wildly different sizes.',
        'Good engines choose recompute or swap per request by cache size rather than one fixed policy.'
      ],
      traps: [
        ['Some long requests never finish, so the model hangs.', 'Starvation: eviction keeps picking the same request. Add ageing or priority; it only shows under sustained load.'],
        ['Swapping is always cheaper than recomputing.', 'For a large cache, two PCIe crossings can exceed the prefill.']
      ],
      terms: [
        ['scheduler', 'the part of the engine that decides what runs next'],
        ['admission control', 'deciding who may start'],
        ['preemption', 'throwing a running request out to make room'],
        ['recompute', 'dropping a cache and redoing its prefill later'],
        ['swap', 'copying a cache to host memory and back'],
        ['starvation', 'a request that never gets to finish'],
        ['SLO', 'service level objective: the latency target you committed to']
      ],
      remember: 'Memory decides, and every eviction is a decision about who waits.'
    },
    {
      title: 'Prefix caching',
      idea: 'Keys and values for a token depend only on it and the tokens before it, so identical beginnings produce identical cache entries. Compute the shared beginning once and let requests point at it.',
      picture: 'A print shop asked for a hundred copies of the same twenty-page contract with a different last page. You typeset the twenty pages once.',
      points: [
        'Production prompts share enormous beginnings: system prompts, tool descriptions, worked examples, a document everyone asks about.',
        'A new request hashes its leading blocks, finds those already stored, and starts prefill where the match ends. Often the single largest win, at no quality cost: the numbers are bit-identical.',
        'When conversations branch, a <b>prefix tree</b> stores each distinct beginning once, matching the longest shared path and evicting least-recently-used leaves (RadixAttention in one engine).'
      ],
      traps: [
        ['Hit rate is near zero, so caching is broken.', 'Something variable sits at the front: a timestamp, request id or user name. Put stable text first and variable text last, and assemble prompts deterministically.']
      ],
      terms: [
        ['prefix', 'the beginning of a prompt'],
        ['prefix caching', 'computing a shared beginning once and reusing it'],
        ['block', 'a fixed-size chunk of cache, matched by content hash'],
        ['hash', 'a fingerprint of the block’s contents'],
        ['deterministic', 'the same input always produces the same bytes in the same order']
      ],
      remember: 'Stable first, variable last, and the preamble is free.'
    },
    {
      title: 'Speculative decoding: guess ahead, check in one pass',
      idea: 'Decoding leaves most of the card idle, so checking several candidate tokens costs almost the same as producing one. A cheap draft guesses; the real model verifies and keeps the longest correct prefix.',
      picture: 'Finishing someone’s sentence. Right, and you both saved time. Wrong, and they stop, correct you and start again, and your guess was wasted work.',
      steps: {
        title: 'One speculative step',
        items: [
          ['Draft', 'a small fast model proposes the next few tokens'],
          ['Verify', 'the real model checks all of them in a single pass'],
          ['Accept', 'the longest correct prefix is kept; the rest is rejected'],
          ['Repeat', 'everything accepted was free']
        ]
      },
      points: [
        'With the standard acceptance rule the output follows exactly the same odds as ordinary decoding: no quality is traded.',
        'The risk is wasted work: a draft that is usually wrong is paid for and thrown away. Below roughly 40% acceptance on real traffic the arithmetic does not work.',
        'It exploits spare capacity, so it helps a lightly loaded, latency-sensitive service and can cut throughput on a saturated one.'
      ],
      numbers: [['~40%', 'acceptance rate below which speculation stops paying']],
      traps: [
        ['Speculative decoding approximates the output.', 'With the standard rule the output distribution is identical.'],
        ['Turn it on everywhere.', 'A busy endpoint has no spare capacity to exploit.']
      ],
      terms: [
        ['speculative decoding', 'letting a cheap model guess tokens for the real model to verify'],
        ['draft model', 'the small fast model that proposes candidates'],
        ['target model', 'the real model that verifies them'],
        ['acceptance rate', 'the share of drafted tokens kept']
      ],
      remember: 'Guess with the idle part of the card, never with the busy part.'
    },
    {
      title: 'CUDA graphs: when the paperwork costs more than the work',
      idea: 'Every operation is a separate launch from the CPU with a fixed overhead of a few microseconds. A decode step launches hundreds, and at small batch the overhead dominates; a CUDA graph replays the whole sequence as one call.',
      picture: 'A form signed for every item fetched from a warehouse. Fetching pallets, the paperwork is nothing. Fetching single screws, you spend the day signing forms.',
      points: [
        'The graph moves launches into the driver, so per-launch cost largely disappears.',
        'The price is rigidity: same operations, shapes and memory addresses. Engines capture graphs for batch-size buckets and pad up to the nearest bucket; the padding is wasted work.'
      ],
      traps: [['Fast at batch 64 but terrible for one user means a model problem.', 'It is launch overhead, invisible at large batch and dominant at batch 1. CUDA graphs fix it.']],
      terms: [
        ['kernel', 'one small program the graphics card runs; a decode step launches hundreds'],
        ['launch overhead', 'the fixed cost of sending a kernel, whatever the work'],
        ['CUDA graph', 'a recorded sequence of launches replayed as one call'],
        ['bucket', 'a captured batch size that real batches are padded up to']
      ],
      remember: 'Record the paperwork once, replay it in one call.'
    },
    {
      title: 'Multi-LoRA: fifty fine-tunes, one set of weights',
      idea: 'A LoRA adapter is a small pair of matrices beside the frozen base weights, tens of megabytes rather than tens of gigabytes. Keep adapters separate and apply each request’s on the way through, so many tenants share one batch.',
      picture: 'A tailor keeping one set of standard patterns and a small envelope of adjustments per client, rather than a complete pattern for each.',
      tables: [{
        title: 'Two ways to serve per-tenant fine-tunes',
        head: ['Way', 'Result', 'When'],
        rows: [
          ['Merge each adapter into the base', 'a complete separate model per tenant: one card each', 'a single tenant with enough volume to fill a card alone'],
          ['Keep adapters separate, apply at runtime', 'hundreds of tenants share one base and one batch', 'almost always']
        ]
      }],
      points: ['The cost is a little arithmetic per token and a scheduler that batches across adapters and swaps them in and out of memory.'],
      traps: [['Fifty fine-tuned customers need fifty cards.', 'Only if you merge. Apply adapters at runtime over shared base weights.']],
      terms: [
        ['LoRA', 'low-rank adaptation: a small pair of matrices that nudges a large weight matrix'],
        ['adapter', 'the small trained add-on; the base stays frozen'],
        ['rank', 'how large the adapter is: more capacity, more memory'],
        ['tenant', 'one customer sharing the service']
      ],
      remember: 'One base, many envelopes: never merge for a crowd.'
    },
    {
      title: 'Disaggregation and cache tiers',
      idea: 'Stop prefill and decode sharing a card when long prompts stall streams, and stop discarding evicted caches when a slower tier can hand them back faster than recomputing.',
      picture: 'One till serving weekly shops and people buying a newspaper: interleave, or open a second till for trolleys. And papers on the desk, in the drawer and in the basement archive: the basement still beats redoing the work, until it is far enough away.',
      tables: [{
        title: 'Three ways to stop long prompts hurting everyone',
        head: ['Way', 'How', 'Cost'],
        rows: [
          ['Do nothing', 'a long prefill occupies the card in one burst', 'every streaming user pauses'],
          ['Chunked prefill', 'break the prefill into pieces interleaved with decode steps', 'the prefill slows a little; usually fixes it outright'],
          ['Disaggregation', 'separate prefill and decode pools, each sized and hardware-matched', 'a real KV transfer at handover and a much more complex system']
        ]
      }, {
        title: 'Cache tiers',
        head: ['Tier', 'Size and speed', 'Pays when'],
        rows: [
          ['GPU memory', 'small and fast', 'always the first home of the cache'],
          ['Host RAM', 'about ten times larger, much slower', 'a returning user’s long prefix: a copy instead of a full prefill'],
          ['Local disk (NVMe)', 'larger and slower again', 'often does not beat recomputing']
        ]
      }],
      points: [
        'The pause from prefill interference is invisible in an average and very visible to the person watching text stop.',
        'A tier earns its place only if reading from it beats redoing the prefill: the same transfer-versus-recompute question as across a fleet, one level down.',
        'Users returning after two minutes are common and their prefixes are long, which is exactly where offloading pays.'
      ],
      traps: [
        ['Everyone’s answer stutters when one user pastes a long document: buy more cards.', 'Prefill interference: chunk the prefill first; separate pools later.'],
        ['Evicted means gone.', 'Offload to host memory if fetching beats recomputing.']
      ],
      terms: [
        ['interference', 'one request’s work delaying another’s'],
        ['chunked prefill', 'splitting a long prefill to interleave with decode'],
        ['disaggregation', 'running prefill and decode on separate machines'],
        ['KV transfer', 'shipping a request’s cache from one pool to the other'],
        ['tier', 'one level of storage, slower and larger than the one above'],
        ['offload', 'moving cache off the GPU instead of throwing it away'],
        ['NVMe', 'fast solid-state storage plugged straight into the computer’s bus']
      ],
      remember: 'Chunk before you split; keep before you recompute, if the shelf is near enough.'
    },
    {
      title: 'Structured output: asking for JSON versus guaranteeing it',
      idea: 'Asking in the prompt gets JSON almost every time. Constrained decoding zeroes every token the grammar forbids at each step, so invalid output becomes unrepresentable.',
      picture: 'A form where the date field only accepts digits. You still choose the number; you cannot type "probably Tuesday".',
      points: [
        'The usual failures are a trailing comma, a missing brace, a preamble before the object, or a made-up field, at whatever rate you discover in production.',
        'A schema compiles into a state machine that is built and cached; the per-token mask is real work.',
        'Constraint controls shape, not content: a perfectly valid object can hold a wrong number.',
        'Acting on a stream: "Cancel the…" is not yet an instruction. Act only on complete, valid calls, and make actions idempotent so a retry cannot double the effect.'
      ],
      traps: [
        ['Prompting for JSON is enough.', 'It reduces the probability; constrained decoding removes the possibility.'],
        ['Valid JSON means a correct answer.', 'Validate the values too.']
      ],
      terms: [
        ['structured output', 'an answer in a fixed shape a program can read'],
        ['schema', 'the exact shape you want back'],
        ['constrained decoding', 'masking every token that would break the grammar'],
        ['grammar', 'the rules for valid output'],
        ['state machine', 'what the schema compiles into: where you are and what may come next'],
        ['idempotent', 'safe to repeat, so a retry cannot double the effect']
      ],
      remember: 'Constrain the shape, check the content.'
    },
    {
      title: 'Request lifecycle, and honest benchmarks',
      idea: 'One endpoint has four paths: streaming, waiting for the whole answer, a client hanging up halfway, and invalid input. Only the first is usually built and tested.',
      picture: 'A kitchen that keeps cooking a table’s order after they have walked out. The food is perfect, nobody eats it, and the hob was unavailable to anyone else.',
      points: [
        '<b>Cancellation costs money:</b> a closed tab does not stop the GPU. Unless the disconnect reaches the scheduler, the engine keeps generating and holding cache memory for nobody.',
        'Streaming versus not changes which latency matters, whether partial results are visible, whether cancellation is detectable, and what a mid-way failure looks like.',
        'Benchmark so someone else could repeat it: state the warm-up, the traffic shape and the conditions. Timing a warm car on a dry road and calling it the car’s performance is not a benchmark.'
      ],
      traps: [['The user left, so the work stopped.', 'Only if the disconnect propagates into the scheduler.']],
      terms: [
        ['lifecycle', 'the path a request takes from arriving to finishing'],
        ['endpoint', 'the address requests are sent to'],
        ['cancellation', 'a client hanging up before the answer finishes'],
        ['streaming', 'sending tokens as they are generated']
      ],
      remember: 'Build all four paths; make a hang-up reach the GPU.'
    },
    {
      title: 'Metrics and SLOs: what users feel',
      idea: 'Streaming latency is two delays, how long until something appears and how fast it then arrives, produced by different parts of the system and moving in opposite directions when you tune.',
      picture: 'A restaurant reporting an average wait of twenty minutes. Most tables wait ten. A few wait ninety, and they write the reviews.',
      tables: [{
        title: 'The metrics',
        head: ['Metric', 'Measures', 'What the user feels'],
        rows: [
          ['TTFT', 'queueing plus prefill', '"Did it hear me?" Where abandonment lives'],
          ['TPOT', 'time per token once streaming', 'under ~30 ms reads fluent, over ~80 ms laboured'],
          ['End to end', 'TTFT + TPOT × tokens', 'what matters for anything not streamed to a person'],
          ['Throughput', 'tokens per second across all requests', 'nothing; it is what you are billed against'],
          ['Goodput', 'requests per second that met their target', 'the honest one; it cannot be gamed']
        ]
      }],
      points: [
        'Report <b>percentiles, not means</b>. A 400 ms mean fits everyone at 400 ms and also 90% at 200 ms with 10% at 2.2 seconds: different products.',
        'The tail is not an outlier: on a busy system it is a systematic result of queueing and preemption.',
        'Past roughly <b>90% utilisation</b> queueing delay grows faster than load. For a latency-sensitive service, headroom is the product.'
      ],
      numbers: [
        ['~30 ms', 'TPOT that reads as fluent'],
        ['~80 ms', 'TPOT that reads as laboured'],
        ['~90%', 'utilisation past which the tail deteriorates sharply']
      ],
      traps: [
        ['Mean latency is inside the SLO, so users are happy.', 'Look at P99 and split TTFT from TPOT.'],
        ['95% utilisation is a success.', 'The tail is paying for it.'],
        ['Lead the dashboard with throughput.', 'Lead with goodput.']
      ],
      terms: [
        ['SLO', 'service level objective: the target you promise'],
        ['P50', 'the median: half of requests are faster'],
        ['P90', 'the wait 90 in 100 beat'],
        ['P99', 'the slowest 1% are worse than this'],
        ['goodput', 'requests per second that met their latency target']
      ],
      remember: 'Two delays, three percentiles, one honest number: goodput.'
    }
  ],
  check: [
    ['Why does batching raise throughput so much?', 'Each token costs a full read of the weights; a batch reads them once for many users. Eight users took 23 ms instead of 20.'],
    ['Why do prefill and decode interfere?', 'Prefill is compute-bound and bursty; decode is memory-bound and steady. A long prefill pauses every streaming user.'],
    ['Mean latency is inside the SLO but users say it is slow. What do you check?', 'P99, and TTFT separately from TPOT, at P50, P90 and P99.'],
    ['Everyone stutters when one customer pastes a long document. Fix?', 'Chunked prefill first; separate prefill and decode pools later.'],
    ['We raised the batch size and users complained. Why?', 'Throughput rose and so did every decode step’s length. Pick one goal deliberately.'],
    ['Recompute or swap an evicted request?', 'Compare per request: recompute pays the prefill again; swap crosses PCIe twice.'],
    ['Some long requests never finish under load. Why?', 'Starvation from the preemption policy; add ageing or priority.'],
    ['Prefix cache hit rate is near zero. Why?', 'Something variable sits at the front of the prompt. Stable first, variable last.'],
    ['Does speculative decoding lower quality?', 'No: with the standard acceptance rule the output distribution is identical. It risks wasted work.'],
    ['Speculative decoding made a busy endpoint slower. Why?', 'It needs spare capacity; a saturated batch has none. Check acceptance, which needs to be above about 40%.'],
    ['Latency is fine at batch 64 and terrible for one user. Why?', 'Kernel launch overhead; CUDA graphs replay the sequence as one call.'],
    ['Fifty fine-tuned customers, a card each. Better way?', 'Keep LoRA adapters separate and apply them at runtime over one base.'],
    ['Requests are rejected while the GPU shows free memory. Why?', 'Fragmentation or worst-case reservation; paged allocation with a block table.'],
    ['When does a host-memory cache tier pay?', 'When fetching beats recomputing, especially for users returning to long conversations.'],
    ['How does constrained decoding guarantee JSON?', 'It zeroes every token the grammar forbids at each step. Shape is guaranteed, content is not.'],
    ['A user closed the tab. Did the GPU stop?', 'Only if cancellation propagates into the scheduler.'],
    ['Which metric should lead a serving dashboard?', 'Goodput: requests per second that met their latency target.'],
    ['Utilisation is 95%. Good?', 'Past about 90% queueing delay grows faster than load and the tail suffers; headroom is the product.']
  ]
};
