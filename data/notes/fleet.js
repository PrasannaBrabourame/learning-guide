/* Revision notes for the fleet lab: the printable PDF is built from this file
   (print.html?lab=fleet). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).fleet = {
  lab: 'Twenty engines, one endpoint',
  title: 'The layer that decides which of them gets your request',
  why: 'One inference engine decides what to run next on its own chip, and it cannot see any other copy. The moment you run twenty copies behind one address, new questions appear that no engine can answer: which copy gets this request, who already holds its opening, whether to move cached state or redo the work, how many machines of each kind, and what the user sees when one dies. This layer, usually called a router, gateway or orchestrator, decides whether the fleet is affordable.',
  picture: 'Four tellers at a bank. One already has your file open from last time. Send everyone to the shortest queue and your file is fetched again. Send everyone to the teller with their file and her queue runs out of the door. A good manager weighs both: that is the router.',
  onepage: [
    '<b>An engine knows only its own memory.</b> Anything that needs a view across copies is a separate job: routing, discovery, transfer, scaling, failure policy.',
    '<b>Discovery:</b> workers register themselves on a lease and the router watches the registry. Ready is not the same as alive.',
    '<b>KV-aware routing</b> sends a request to the copy that already holds its prefix, weighed against queue length. Both extremes are misconfigurations.',
    '<b>Move or recompute</b> cached state is arithmetic: bytes over the link against prefill time. The link and the model shape decide.',
    '<b>Separate prefill and decode pools</b> remove interference but make you bet on a traffic mix.',
    '<b>Autoscaling</b> is a control loop with a lag of minutes. React too fast and it oscillates; scale on queue depth or first-token time, never GPU utilisation.',
    '<b>When a worker dies,</b> retry freely before the first token; once tokens have been sent, be explicit.',
    '<b>Size for peak plus one spare,</b> leave headroom because latency chooses your utilisation, and measure capacity on your own traffic.'
  ],
  chapters: [
    {
      title: 'Start here: one address, many copies',
      idea: 'The engine decides what to run next on one chip. The router decides which chip. Everything in this lab exists because there is more than one copy and none of them can see the others.',
      picture: 'One shop with one till needs no queue policy. Twenty tills need someone deciding who goes where, and that person is not a cashier: it is a different job with a different view of the room.',
      points: [
        'A running copy of the engine, on its own GPU with its own memory, is a <b>replica</b> or <b>worker</b>. All of them together are the <b>fleet</b>; clients talk to one <b>frontend</b> address.',
        'Each copy keeps a <b>KV cache</b>: its stored memory of the tokens it has already read. A request whose opening is already cached skips that part of the prefill.',
        'Count what a fleet needs: a frontend, a router, discovery, a KV index, a transfer path, separate pools, a planner and a failure policy. Not one is a model. This is distributed systems work, and the model is the payload.',
        'Add each piece only once its question has appeared. One replica needs none of this, and KV-aware routing across replicas that share no prefixes is cost with no return.',
        'Inference is not stateless: a dead worker takes its cache and its in-flight conversations with it.'
      ],
      steps: {
        title: 'Four copies, one router (the walkthrough: 12 requests a second)',
        items: [
          ['The set-up', 'A copy serves 3 a second if it must re-read the shared opening, about 9 if it remembers it. Copy 3 holds the opening.'],
          ['Round robin', 'Load 3/3/3/3, perfectly even, but only 3 of 12 hit the memory. Three copies work flat out re-reading.'],
          ['Route by memory only', 'All 12 go to copy 3: 12 of 12 hits, but it can serve only 9. Its queue grows while three copies idle.'],
          ['Weigh both', 'Memory first, queue length second: load 2/2/7/1, 7 of 12 hits, nobody drowning, and spilled requests warm the other copies.'],
          ['Copy 3 dies', 'Requests vanish until the health check fails twice. Its memory dies too: 4 a second each on three cold copies, one more than each can serve.'],
          ['Add a copy, warm it', 'Autoscaling starts a fifth copy (loading takes a minute), gives it a small share until it remembers the opening, then a full share: 12 of 12 hits.']
        ]
      },
      numbers: [
        ['3 vs 9', 'requests a second per copy, without and with the opening cached'],
        ['3 of 12', 'cache hits under round robin'],
        ['7 of 12', 'hits when memory is weighed against queue length'],
        ['~1 min', 'to load the model into a new copy']
      ],
      traps: [
        ['More cache hits is always better.', 'Hits while one copy drowns are worse than no memory at all. Served requests are the goal.'],
        ['Put orchestration in front of every deployment.', 'One replica does not need it. Each piece answers a question; add it when the question appears.'],
        ['A new copy can take a full share at once.', 'A cold copy makes everyone wait. Warm it with real traffic first.']
      ],
      terms: [
        ['replica', 'one running copy of the engine, with its own GPU and memory; also called a worker'],
        ['fleet', 'all the replicas serving one model, taken together'],
        ['frontend', 'the single address clients talk to'],
        ['router', 'the component choosing which replica handles a request'],
        ['inference engine', 'the program that runs a model for many users at once on one machine'],
        ['KV cache', 'the stored keys and values for every token so far, so they are not recomputed'],
        ['prefill', 'the model reading the whole prompt in one parallel pass before it writes anything'],
        ['prefix', 'the long shared opening of many prompts, such as system instructions, that a copy can keep in memory'],
        ['round robin', 'the simplest routing rule: each request to the next replica in turn'],
        ['orchestration', 'the layer that coordinates many replicas: routing, discovery and scaling'],
        ['control loop', 'measure, compare to a target, act, repeat'],
        ['payload', 'the thing all the machinery exists to carry; here, the model']
      ],
      remember: 'The engine picks what to run; the router picks where. Weigh memory against the queue.'
    },
    {
      title: 'Discovery: knowing who is alive',
      idea: 'A list of workers is wrong the moment you write it down, so workers announce themselves on a lease and the router watches the registry.',
      picture: 'A taxi rank board showing which cars are free, updated by the drivers. A driver who breaks down without telling anyone stays on the board until the entry times out, and the next passenger is sent to an empty space.',
      points: [
        'Workers are not stable: they are rescheduled, restart after running out of memory, take a long time loading tens of gigabytes of weights, and vanish when a machine is retired.',
        'On start-up each worker <b>registers</b> what it is (model, role, addresses) and refreshes the entry with a <b>heartbeat</b>. Stop refreshing and the <b>lease</b> expires.',
        'The router is <b>confidently wrong</b> for one lease interval after a worker dies without warning. Shortening the lease costs registry traffic: that window is a trade, not a bug.',
        '<b>Ready is not alive.</b> A worker still loading weights will accept a request and sit on it; a worker with a full KV cache should not get more work. Health is not one bit.',
        '<b>Draining</b> is the graceful case: finish what is in flight, accept nothing new. Without it a routine deployment kills conversations mid-sentence.',
        'Better than polling: a worker that is shutting down announces it, instead of waiting to be found out.',
        'It is worse than for web services: a dead inference worker takes its cache, so the retry re-runs the whole prefill elsewhere.'
      ],
      traps: [
        ['A config file of worker addresses is fine.', 'It is a snapshot of a moment already past. Use a registry with leases.'],
        ['Registered means routable.', 'Separate liveness (it is running) from readiness (it can serve).'],
        ['Requests to a dead worker are a bug to fix.', 'Discovery is eventually consistent; you choose the window by choosing the lease.']
      ],
      terms: [
        ['service discovery', 'how the router learns which workers exist right now'],
        ['registry', 'the shared list workers write themselves into'],
        ['lease', 'a registration that expires unless refreshed'],
        ['heartbeat', 'the refresh that keeps a lease alive'],
        ['ready', 'loaded, warm and able to serve, not merely running'],
        ['drain', 'stop sending new work but let current work finish'],
        ['stale', 'correct when it was written, wrong now'],
        ['health check', 'a regular small request to each worker to find out whether it is alive']
      ],
      remember: 'Workers announce themselves on a lease; ready beats alive; drain before you stop.'
    },
    {
      title: 'KV-aware routing: cache against load',
      idea: 'Routing to whoever is least busy throws away the most valuable thing you have, the cached prefix. Routing only on the cache builds a hot spot. Every real router scores both.',
      picture: 'A hospital sending you to the doctor who already has your notes, or to whoever is free soonest. Her notes save twenty minutes, but if everybody insists on her, her waiting room is the bottleneck.',
      steps: {
        title: 'How the router knows who holds what',
        items: [
          ['Blocks', 'The cache is stored in fixed chunks of tokens called blocks.'],
          ['Fingerprints', 'Each worker hashes its blocks and announces every block it adds or evicts (KV events).'],
          ['Index', 'The router keeps an index from fingerprint to worker.'],
          ['Match', 'A new request is hashed the same way: "worker 3 already holds 14 of its 16 leading blocks" is its overlap score.'],
          ['Score', 'The router weighs overlap against each worker’s load and picks the best balance.']
        ]
      },
      points: [
        'Pure cache locality piles every request sharing a system prompt onto one machine while nineteen sit idle.',
        'Pure load balancing leaves the cache to luck: a shared prompt is re-read wherever there happens to be room.',
        'Sweep the weighting and time to first token falls from both ends to a minimum in the middle. The middle is not a compromise; it is <b>strictly better</b> than either end.',
        'It works only because workers publish events. A stale index sends requests to a worker that evicted the prefix ten seconds ago.'
      ],
      traps: [
        ['Locality or load is a mode to pick.', 'It is a weighting; both ends are misconfigurations.'],
        ['We added replicas, so hit rate will hold.', 'Without routing on prefix, round robin re-prefills shared prompts on machines that never held them.']
      ],
      terms: [
        ['block hash', 'a fingerprint of a fixed chunk of tokens, used to match prefixes'],
        ['KV event', 'a worker announcing that it gained or lost a cached block'],
        ['overlap score', 'how many of a request’s leading blocks a worker already holds'],
        ['hot spot', 'one worker attracting far more work than the others'],
        ['cache hit', 'a request lands on a worker that already holds its prefix'],
        ['hit rate', 'the share of requests that land on a worker already holding their prefix'],
        ['TTFT', 'time to first token, what the user feels as responsiveness'],
        ['tenant', 'one customer or app sharing the fleet, each with its own system prompt'],
        ['system prompt', 'the fixed instructions at the start of every request from one app']
      ],
      remember: 'Follow the cache until it builds a queue: the best routing sits in the middle.'
    },
    {
      title: 'Moving KV: move the state, or do the work again',
      idea: 'When the worker holding your prefix is busy, either copy its cached state to a free worker or recompute the prefill there. Which wins is arithmetic, decided by the link and the model shape.',
      picture: 'Posting a colleague your notes versus asking them to sit through the meeting again. If the post is fast the notes win; if you are sending them by mule, they should just attend.',
      points: [
        'Both costs grow in a straight line with prefix length: <b>recompute</b> costs prefill time, <b>transfer</b> costs bytes over bandwidth. Different slopes, so one always wins for given hardware. Work it out once.',
        'A long prefix is hundreds of megabytes of cache, so the link matters.',
        'Inside one rack (RDMA or NVLink) moving usually wins easily. Over ordinary datacentre Ethernet it is a close call that the model shape can flip.',
        'A model <b>without grouped-query attention</b> has four times the KV bytes per token: four times the transfer, the same recomputation. The decision flips on a property of the model, not the fleet.',
        'There is a third option: wait for the worker that holds it, paying in queueing. Routing and transfer are the same decision seen from two sides.'
      ],
      tables: [{
        title: 'The three options',
        head: ['Option', 'You pay in', 'Wins when'],
        rows: [
          ['Wait for the holder', 'queueing time', 'its queue is short'],
          ['Transfer the cache', 'bytes over the interconnect', 'the link is fast, such as RDMA inside a rack, and the model has a small cache'],
          ['Recompute elsewhere', 'prefill time on another GPU', 'the link is slow or the cache is large, such as no grouped-query attention']
        ]
      }],
      numbers: [['4×', 'KV bytes per token without grouped-query attention']],
      traps: [
        ['Copying the cache over the network is obviously silly.', 'Modern links move bytes very fast; on a fast fabric it usually beats recomputing.'],
        ['Transfer always wins on good hardware.', 'The model shape can flip it: no grouped-query attention means four times the bytes.']
      ],
      terms: [
        ['KV transfer', 'copying cached attention state from one worker to another'],
        ['recompute', 'discarding the state and doing the prefill again'],
        ['interconnect', 'whatever the machines are wired together with'],
        ['bandwidth', 'how many bytes per second can flow'],
        ['RDMA', 'a network that writes straight into the other machine’s memory'],
        ['NVLink', 'a very fast direct link between GPUs in one machine'],
        ['NIC', 'network interface card: the part of a machine that plugs into the network'],
        ['GQA', 'grouped-query attention: several query heads sharing one KV head, so the cache is smaller'],
        ['KV head', 'a head that stores keys and values; fewer means a smaller cache'],
        ['availability zone', 'one physically separate data centre in a region']
      ],
      remember: 'Bytes over the link against prefill time: two straight lines, and the hardware picks the winner.'
    },
    {
      title: 'Disaggregated fleet: two pools, one ratio',
      idea: 'Prefill and decode want opposite things and interfere on one GPU. Separate pools remove the interference, but you must size them to your traffic, and a fixed ratio is a bet on the mix.',
      picture: 'A restaurant deciding how many chefs and how many waiters. Get it wrong either way and half the staff stand still while the other half drown, and a waiter cannot cook.',
      tables: [{
        title: 'Aggregated or disaggregated',
        head: ['', 'Aggregated (one pool)', 'Disaggregated (two pools)'],
        rows: [
          ['Who does what', 'every machine does both phases', 'separate prefill and decode pools'],
          ['Interference', 'long prompts pause other people’s streams', 'gone'],
          ['Ratio', 'nothing to get wrong; traffic shifts cost nothing', 'must match the traffic; the idle pool cannot help the busy one'],
          ['Tuning', 'one shape for both', 'more compute for prefill, more memory bandwidth and capacity for decode']
        ]
      }, {
        title: 'Traffic decides the split',
        head: ['Traffic', 'Needs'],
        rows: [
          ['Long prompts, short answers (such as retrieval-augmented)', 'mostly prefill capacity'],
          ['Short prompts, long answers (chat)', 'mostly decode capacity']
        ]
      }],
      points: [
        'Compute the work split from your own input and output lengths and size to that.',
        'Change the traffic without changing the split and one pool saturates while the other idles. The bet is re-run every time the product changes.'
      ],
      traps: [['Split the machines one to one.', 'The right ratio comes from your traffic shape, not from taste.']],
      terms: [
        ['pool', 'a group of machines doing only one of the two phases'],
        ['aggregated', 'every machine does both phases'],
        ['decode', 'the model writing its answer, one token at a time'],
        ['input length', 'how many tokens arrive in the prompt'],
        ['output length', 'how many tokens get generated'],
        ['utilisation', 'the share of a pool’s capacity actually in use'],
        ['retrieval-augmented', 'documents fetched for each question are added to the prompt, so prompts are long'],
        ['agent loop', 'read the situation, ask the model, call a tool, feed the result back, repeat']
      ],
      remember: 'Chefs and waiters: size each pool to the traffic, and re-check when the traffic changes.'
    },
    {
      title: 'Planner and autoscaling: a loop with a long pipe',
      idea: 'Autoscaling is a feedback loop acting on old information, and new capacity takes minutes to arrive. A loop that reacts too fast is worse than none.',
      picture: 'A shower with a long pipe. Turn the tap when the water is cold, wait, it is scalding, turn it back, wait, freezing. The delay does the damage, not the tap.',
      steps: { title: 'The loop', items: [['Measure', 'a signal, such as queue depth'], ['Compare', 'with a target'], ['Act', 'add or remove capacity'], ['Wait', 'minutes, while a worker gets a machine, downloads software and loads weights'], ['Repeat', 'with a cooldown before acting again']] },
      points: [
        'React hard to a spike and machines keep arriving after it has passed, then leave just as the next arrives: <b>oscillation</b>, which costs more than the over-provisioning it was meant to avoid.',
        '<b>Signal matters more than speed.</b> GPU utilisation reads high whenever work is loaded, which a memory-bound decode loop keeps true while doing little. It saturates early, is noisy and does not fall when the queue drains, so the fleet keeps growing after the spike.',
        'Scale on <b>queue depth or time to first token</b>: things a user would recognise.',
        'The lag cannot be tuned away, so keep <b>headroom</b> and pre-warm ahead of known peaks. The loop is for drift, not spikes.'
      ],
      traps: [
        ['Scale on GPU utilisation.', 'It saturates and stays high; scale on queue depth or first-token latency.'],
        ['Faster reactions catch spikes.', 'With minutes of lag they cause oscillation. Lower the gain, add a cooldown, keep headroom.']
      ],
      terms: [
        ['lag', 'the delay between deciding to add capacity and it serving traffic'],
        ['cooldown', 'a minimum wait before acting again'],
        ['oscillation', 'repeatedly over-correcting in both directions'],
        ['headroom', 'spare capacity kept for the load that has not arrived yet'],
        ['memory bound', 'waiting on memory rather than on arithmetic'],
        ['autoscaling', 'adding copies when the queue grows and removing them when it shrinks']
      ],
      remember: 'Long pipe, gentle hand: scale on the queue, keep headroom, pre-warm for peaks.'
    },
    {
      title: 'When a worker dies: what has the user seen?',
      idea: 'The question is not whether to retry but what the user has already seen. Recovery is cheap before the first token and expensive after it.',
      picture: 'A phone call dropping. Before it connects, redial and nobody knows. Halfway through a sentence, you can call back but you cannot un-say the half they heard.',
      tables: [{
        title: 'Three policies after tokens have been sent',
        head: ['Policy', 'What the client gets', 'Verdict'],
        rows: [
          ['Retry silently', 'the answer starts again from the beginning, after the tokens already shown', 'not silent; reads as a fault, breaks parsers'],
          ['Replay and continue', 'a small stutter, then one coherent answer', 'usually right early in the stream; costs a re-run'],
          ['Fail explicitly', 'a clear error after N tokens', 'honest, often right for long streams; the client knows the truth']
        ]
      }],
      points: [
        'Before the first token, a retry on another worker is <b>invisible</b>. It is the only free recovery and the most common case, so build for it.',
        'A stream that stops mid-sentence looks like a refusal or crash. Saying so explicitly nearly always beats trailing off.',
        'Whoever knows whether a partial answer is dangerous should own the decision.',
        'Cache-affinity routing concentrates traffic, and so concentrates <b>blast radius</b>. Cap the share any one worker may hold, deliberately giving up some hit rate.'
      ],
      traps: [
        ['Always retry silently.', 'Once tokens are sent the client sees the answer restart.'],
        ['A partial answer beats none.', 'In most products a truncated answer is worse; be explicit.']
      ],
      terms: [
        ['in-flight', 'a request that has started but not finished'],
        ['idempotent', 'safe to repeat: doing it twice is the same as once'],
        ['replay', 're-sending tokens the client has already been shown'],
        ['fail fast', 'stop immediately and say so rather than trying to recover'],
        ['blast radius', 'how many requests one failure takes with it']
      ],
      remember: 'Retry freely before the first token; be explicit after it.'
    },
    {
      title: 'Capacity acceptance: how many machines',
      idea: 'Sizing needs four numbers: traffic shape, the latency you promised, the headroom you keep, and what one machine really does on your traffic. The last is where estimates go wrong.',
      picture: 'Booking a venue. You size for the busiest night, not the average, and leave room by the door: too big costs money, too small leaves people outside in the rain.',
      points: [
        'Size for the <b>peak</b>, not the average.',
        'A published throughput figure assumes fixed prompt lengths, no cancellations, no cache pressure and a machine kept full. Measure capacity <b>on your own request mix</b>; it is the only input that is measured rather than chosen.',
        '<b>Utilisation is a latency decision.</b> Past roughly 90%, queueing delay grows faster than load. A tight latency target caps utilisation whatever you do.',
        '<b>N+1:</b> machines fail, are drained for maintenance and replaced during deploys; each is the same arithmetic as a failure. Size so the fleet meets the target with one machine gone.'
      ],
      numbers: [['~90%', 'utilisation beyond which queueing delay grows faster than load'], ['N+1', 'enough spare that losing one machine changes nothing']],
      traps: [
        ['Run a latency-sensitive fleet at 95% to save money.', 'That is planning to miss the target. Spare capacity buys the latency you promised.'],
        ['Sized for peak is enough.', 'It is sized for the day nothing goes wrong; a routine deploy is the same as losing a machine.'],
        ['Use the benchmark figure per machine.', 'It is optimistic against real traffic; twelve on paper can mean twenty in practice.']
      ],
      terms: [
        ['peak', 'the busiest period you must serve, not the average'],
        ['N+1', 'enough spare that losing one machine changes nothing'],
        ['goodput', 'requests per second that met their latency target']
      ],
      remember: 'Peak, plus one spare, plus headroom, measured on your own traffic.'
    }
  ],
  check: [
    ['We added replicas and our cache hit rate collapsed. Why?', 'The cache lives inside each replica and round robin ignores it, re-prefilling shared prefixes on machines that never held them. Route on prefix locality as well as load, with workers publishing what they hold.'],
    ['We routed purely on cache locality and latency got worse. Why?', 'A hot spot: everything sharing a system prompt piles onto one worker. It is a weighting between locality and load, not a mode.'],
    ['Move the KV cache to a free worker, or recompute there?', 'Arithmetic: bytes over the interconnect against prefill time. In-rack RDMA usually favours moving; ordinary Ethernet is close, and loses without grouped-query attention.'],
    ['Requests keep going to a worker that died seconds ago. Why?', 'Its lease has not expired. Discovery is eventually consistent; a shorter lease costs registry traffic.'],
    ['New workers get traffic before they can serve it. Fix?', 'Separate liveness from readiness; advertise as routable only once loaded and able to serve.'],
    ['What is draining, and why does it matter?', 'Finishing in-flight work while accepting nothing new, so a deployment does not kill conversations mid-sentence.'],
    ['How does the router know which worker holds a prefix?', 'Workers hash fixed blocks of cache and publish KV events as they add or evict; the router indexes fingerprint to worker and computes an overlap score per request.'],
    ['Our prefill pool is saturated while decode idles. Why?', 'The split does not match the traffic. Size from your own input and output lengths; a fixed ratio is a bet on the mix.'],
    ['Our autoscaler adds and removes machines all day. Fix?', 'It is oscillating because new capacity takes minutes. Lower the gain, add a cooldown, scale on queue depth or first-token latency.'],
    ['Why is GPU utilisation a bad autoscaling signal?', 'A memory-bound decode loop keeps it high while doing little; it saturates early, is noisy and does not fall when the queue drains.'],
    ['A worker died mid-stream. Retry?', 'Before the first token, yes, invisibly. After hundreds of tokens a silent retry restarts the answer in view; an explicit error is usually honest.'],
    ['One worker failing took a big share of traffic. Why?', 'Cache-affinity routing concentrated it. Cap the share any one worker may hold.'],
    ['We sized for peak and had an incident during a deploy. Why?', 'No headroom: draining a machine is the same as losing one. Size for peak with one machine gone.'],
    ['Our capacity model said twelve machines and we needed twenty. Why?', 'The per-machine figure came from a benchmark. Measure on your own request mix.'],
    ['Why not run the fleet at 95% utilisation?', 'Past about 90% queueing delay grows faster than load; the latency promise chooses utilisation.']
  ]
};
