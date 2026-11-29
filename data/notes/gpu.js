/* Revision notes for the GPU lab: the printable PDF is built from this file
   (print.html?lab=gpu). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).gpu = {
  lab: 'The machine underneath',
  title: 'What a GPU is actually doing while your model runs',
  why: 'Why does inference get cheaper per request when you batch it? Why does the expensive card sit idle most of the time? Why does a model that fits in 40 GB not fit? They are one question with one answer: a GPU is enormously fast at arithmetic and comparatively slow at fetching the numbers to do arithmetic on. The numbers here use one reference card, an A100 80 GB: 108 streaming multiprocessors, 2.0 TB/s of memory bandwidth, 19.5 TFLOP/s of ordinary FP32 arithmetic and 312 TFLOP/s on its tensor cores.',
  picture: 'A chef with a chopping board within reach, a shelf behind, a fridge across the kitchen, a storeroom down the corridor and a wholesaler across town. The <b>knife work</b> is the same speed everywhere. What decides the night is <b>how often the chef has to walk</b>.',
  onepage: [
    '<b>A CPU makes one job fast; a GPU finishes enormous numbers of jobs per second</b>, hiding slow memory by always having other work to switch to.',
    '<b>About 150 operations per byte:</b> 312 TFLOP/s divided by 2.0 TB/s. Do less arithmetic per byte fetched and the arithmetic units wait.',
    '<b>The warp is everything:</b> 32 threads move in lockstep. A branch can halve speed; 33 threads cost the same as 64.',
    '<b>Five rungs of memory</b> from about 1 cycle to about 10,000. All optimisation is: move data up a rung and use it more times while it is there.',
    '<b>The roofline</b> says before you write code whether you are limited by fetching or by maths. If memory-bound, faster maths changes nothing.',
    '<b>Memory moves in 32-byte sectors.</b> Neighbouring threads must read neighbouring addresses, or the same work costs up to 8× the traffic.',
    '<b>Tiling and fusion</b> cut trips to slow memory; FlashAttention never writes the N by N attention matrix at all.',
    '<b>Tensor cores</b> give the headline speed only for matrix work at low precision with aligned shapes.',
    '<b>Start with torch.compile,</b> descend to Triton for the kernel a profile says matters, and hand-write CUDA almost never.'
  ],
  chapters: [
    {
      title: 'Two machines built for opposite jobs',
      idea: 'A CPU is built to finish one thing as fast as possible. A GPU is built to finish an enormous number of things per second and does not much care how long any one takes.',
      picture: 'One fast courier on a motorbike against a fleet of two thousand cyclists. For one urgent envelope the motorbike wins. For a leaflet to every house in the city it is not close.',
      points: [
        'A CPU spends its silicon making one instruction stream fast: predicting the next instruction, reordering work, deep caches, high clock speeds. All of it hides slow memory.',
        'A GPU spends its silicon on <b>arithmetic units</b>, and hides slow memory by having so much work queued that it switches whenever one piece stalls.',
        'The consequence: a GPU has far more arithmetic than it can feed. On the A100, 312 TFLOP/s against 2.0 TB/s is about <b>150 operations for every byte fetched</b>.',
        'The chip is rarely limited by how fast it adds. It is limited by how fast it is fed.'
      ],
      tables: [{
        title: 'The vocabulary, once',
        head: ['Word', 'What it is', 'Scale on the A100'],
        rows: [
          ['Thread', 'one lane of work running the same program as its neighbours on its own data', 'millions launched; almost free'],
          ['Warp', '32 threads in lockstep: the real unit of execution', 'always 32'],
          ['Block', 'a group of threads that can share fast memory and wait for each other', 'up to 1,024; usually 128 to 512'],
          ['SM', 'one physical sub-processor with its own shared memory and registers', '108'],
          ['Kernel', 'the function you launch onto the GPU', 'a few microseconds of launch overhead'],
          ['HBM', 'the card’s main memory', '80 GB at about 2.0 TB/s']
        ]
      }],
      numbers: [
        ['312', 'TFLOP/s on tensor cores (FP16)'],
        ['19.5', 'TFLOP/s of ordinary FP32'],
        ['2.0 TB/s', 'memory bandwidth'],
        ['~150', 'operations needed per byte to keep the arithmetic busy'],
        ['108', 'streaming multiprocessors'],
        ['80 GB', 'of HBM']
      ],
      terms: [
        ['latency', 'how long one job takes end to end'],
        ['throughput', 'how many jobs finish per second'],
        ['parallel', 'pieces that can be done at the same time without waiting on each other'],
        ['serial', 'each step needs the answer from the one before'],
        ['FLOP', 'one floating-point operation, such as one multiply or one add'],
        ['memory bound', 'waiting on memory rather than on arithmetic']
      ],
      remember: 'A GPU is fed, not fast: count the bytes.'
    },
    {
      title: 'Threads and warps',
      idea: 'You write code as if each thread runs alone. It does not: the hardware moves 32 threads at a time, all running the same instruction, and cannot move fewer.',
      picture: 'A rowing eight. They go fast because everyone pulls together. Ask half to row and half to steer and you get one job, then the other.',
      points: [
        'One instruction is fetched per warp and applied to all 32 lanes, so a block of 128 threads costs four instruction issues, not 128. That shared cost is what frees silicon for arithmetic.',
        '<b>Divergence:</b> if threads in one warp take different branches, the hardware runs one path with the other lanes switched off, then the other. Two paths, half the throughput.',
        'Asking for 33 threads costs the same as 64: you cannot have one and a bit warps.',
        '<b>Occupancy</b> is how many warps an SM holds at once. While one warp waits hundreds of cycles for memory, the SM runs another. Few resident warps means nothing to switch to.',
        'Each block takes registers and shared memory, like bench space in a kitchen. Huge workspaces mean only a few blocks fit.'
      ],
      traps: [
        ['Delete the branch that halved throughput.', 'Reorder the data instead, so all threads in a warp want the same branch.'],
        ['Higher occupancy is always faster.', 'It only hides memory waits. From 30% to 90% buys nothing if the kernel is already limited by bandwidth or arithmetic.']
      ],
      terms: [
        ['warp', '32 threads the hardware moves in lockstep'],
        ['divergence', 'threads in one warp needing different code paths'],
        ['occupancy', 'how many warps are resident, as a share of the maximum'],
        ['register', 'the fastest storage there is, private to one thread'],
        ['latency hiding', 'switching to other work while one warp waits for memory']
      ],
      remember: 'Thirty-two lanes, one instruction: keep the warp rowing together.'
    },
    {
      title: 'The memory ladder',
      idea: 'A GPU has a ladder of five memories, about ten thousand times apart from top to bottom. Almost all optimisation is getting data one rung higher and using it more times while it is there.',
      picture: 'What is in your hand, on your desk, on the shelf behind you, in the stockroom and in a warehouse across town. Same object, wildly different cost to reach.',
      tables: [{
        title: 'The five rungs (A100; latencies approximate, ratios hold)',
        head: ['Rung', 'Time to fetch', 'Size', 'Who sees it'],
        rows: [
          ['Registers', '~1 cycle', '256 KB per SM', 'one thread'],
          ['Shared memory / L1', '~30 cycles', '164 KB per SM', 'one block'],
          ['L2 cache', '~200 cycles', '40 MB on the card', 'the whole chip'],
          ['HBM, the card’s main memory', '~450 cycles', '80 GB at 2 TB/s', 'everybody; where the weights live'],
          ['Host RAM over PCIe', '~10,000 cycles', 'about 64 GB/s', 'the computer’s own memory']
        ]
      }],
      steps: {
        title: 'What fast code does',
        items: [
          ['Cut the work into tiles', 'small enough to sit on the upper rungs'],
          ['Fetch a tile once', 'from main memory, in one piece'],
          ['Do every sum that needs it', 'from shared memory and registers'],
          ['Then fetch the next', 'with 32-wide tiles, each number comes up 32 times less often']
        ]
      },
      points: [
        'Leaving the card at all costs roughly twenty times what reaching its own memory does. A loop that fetches from host memory is slow in a way no clever arithmetic can fix.',
        'The KV cache is the same instinct: keep the keys and values for every token so far rather than recomputing them.'
      ],
      traps: [
        ['Faster arithmetic makes the kernel faster.', 'Count fetches, not sums.'],
        ['Data on the computer is close enough.', 'Over PCIe it is about ten thousand cycles away.']
      ],
      terms: [
        ['HBM', 'high-bandwidth memory: the card’s main memory'],
        ['cache', 'copies of recently used data kept near the arithmetic units'],
        ['PCIe', 'the slot and link that connects a graphics card to the computer'],
        ['host memory', 'the computer’s own memory, outside the card'],
        ['KV cache', 'the stored keys and values for every token so far']
      ],
      remember: 'Move data up a rung and use it more times while it is there.'
    },
    {
      title: 'The roofline, and why the card looks idle',
      idea: 'Divide the arithmetic a piece of work does by the bytes it moves: that is its arithmetic intensity. Compare it with the machine’s ridge point and you know which half of the card you are wasting.',
      picture: 'A kitchen with one enormous oven and one small door. Whether you cook faster depends on whether you are oven-limited or door-limited, and no extra oven helps if the ingredients cannot get in.',
      points: [
        '<code>attainable = min(peak FLOP/s, intensity × bandwidth)</code>. The ridge point is 312e12 ÷ 2.0e12 ≈ <b>156 FLOP per byte</b>.',
        'Below the ridge you are <b>memory-bound</b>: move fewer bytes (smaller number formats) or reuse each byte more (batching, tiling, fusion). A faster maths routine changes nothing.',
        'Above the ridge you are <b>compute-bound</b>, and only there do better arithmetic, tensor cores and lower precision pay off.',
        'GPU "utilisation" means a kernel was resident, not that the maths was busy. A memory-bound kernel reports 100% while the arithmetic idles.',
        'Decoding at batch 1 reads every weight to make one token: about one operation per byte. Batching reuses each fetched weight across every sequence, so intensity rises with batch size while traffic stays flat.'
      ],
      tables: [{
        title: 'The card is 8% busy: four causes, none fixed by a bigger card',
        head: ['Cause', 'What is happening', 'The tell', 'Fix'],
        rows: [
          ['Memory bound', 'busy fetching, arithmetic idle between loads', 'intensity below the ridge; traffic near the bandwidth limit', 'fuse the chain, tile for reuse'],
          ['Launch-bound', 'kernels so small that starting them costs more than running them', 'gaps between kernels; busy time far below wall-clock', 'CUDA graphs, fewer larger kernels'],
          ['Starved by the host', 'the CPU cannot prepare work fast enough', 'CPU pinned, long empty GPU stretches', 'move preparation off the critical path, overlap copies'],
          ['Low occupancy', 'each SM holds far less work than it could', 'occupancy well under half with no other symptom', 'fewer registers per thread, different tile size']
        ]
      }],
      traps: [
        ['100% utilisation means the arithmetic is busy.', 'It means a kernel was resident. Measure intensity and achieved bandwidth.'],
        ['A slow model needs a bigger card.', 'None of the four idle causes is a shortage of arithmetic.']
      ],
      terms: [
        ['arithmetic intensity', 'operations done per byte fetched'],
        ['ridge point', 'the intensity at which memory and arithmetic are exactly balanced'],
        ['memory-bound', 'waiting for data; the arithmetic units are idle'],
        ['compute-bound', 'the arithmetic units are the limit'],
        ['kernel launch', 'the CPU telling the GPU to start one kernel'],
        ['launch overhead', 'the fixed cost of starting a kernel at all'],
        ['CUDA graph', 'a recorded sequence of launches replayed as one call'],
        ['host', 'the CPU side, which decides what the GPU is asked to do']
      ],
      remember: 'Below the ridge, move fewer bytes; above it, do faster maths.'
    },
    {
      title: 'Access patterns, tiling and tensor cores',
      idea: 'Memory arrives in blocks, so who reads what matters; fast-memory tiles turn a thousand fetches into one; tensor cores are fast only for aligned, low-precision matrix work.',
      picture: 'A delivery van that only carries full pallets. Thirty-two items on four pallets is four trips. The same items on thirty-two pallets is thirty-two trips, mostly air.',
      points: [
        'HBM moves <b>32-byte sectors</b>. If a warp’s 32 four-byte reads sit side by side, four sectors serve them: <b>coalesced</b>. Scattered, up to 32 sectors deliver the same 128 useful bytes: up to <b>8× the traffic</b>.',
        'Coalescing usually costs nothing: swap which index each thread varies over, or stage a tile through shared memory, read once, then pick from the fast copy.',
        'Naive matrix multiply re-reads the same row for every output. <b>Tiling</b> loads one square of each matrix into shared memory for the whole block: same arithmetic, traffic divided by the tile width.',
        'One level of tiling lifts matmul from under 1 to about <b>30 operations per byte</b>; real libraries tile again inside registers to pass the ridge.',
        'Wider tiles mean more reuse but more shared memory per block, so fewer blocks fit: a trade between traffic and latency hiding.',
        '<b>Tensor cores</b> only multiply small matrices and accumulate: 312 TFLOP/s against 19.5, useless for anything else. Inputs are 16 bits or fewer; the running total stays higher precision.',
        'Shapes must line up: dimensions that are not multiples of 8 or 16 force padding or a slower fallback. Round a hidden dimension up to 64 or 128.'
      ],
      tables: [{
        title: 'Number formats',
        head: ['Format', 'Size', 'Spends its bits on', 'Use'],
        rows: [
          ['FP32', '32 bits', 'both', 'the ordinary format; no tensor-core headline'],
          ['FP16', '16 bits', 'precision; about five decades of range', 'small gradients underflow, large values overflow unless loss scaling'],
          ['BF16', '16 bits', 'range: keeps FP32’s range', 'the usual choice for large-model training'],
          ['FP8', '8 bits', 'a quarter of FP32, much less precision', 'where the accuracy loss is acceptable']
        ]
      }],
      numbers: [
        ['32 bytes', 'one memory sector'],
        ['8×', 'traffic from uncoalesced reads'],
        ['<1 → ~30', 'operations per byte, naive matmul to one level of tiling'],
        ['8 or 16', 'multiples tensor cores want; round up to 64 or 128']
      ],
      traps: [
        ['Halving precision made training diverge, so FP16 is too imprecise.', 'It is range: use loss scaling or BF16.'],
        ['The datasheet says 312, we measure 15, so something is broken.', '312 is tensor cores at low precision on matrix work; FP32 peaks at 19.5, and memory-bound work goes lower.'],
        ['4095 × 4095 is close enough to a round shape.', 'Unaligned shapes fall back to slower paths.']
      ],
      terms: [
        ['coalesced', 'the warp’s reads fall into as few sectors as possible'],
        ['sector', 'the 32-byte unit memory is actually moved in'],
        ['stride', 'the gap between the addresses successive threads read'],
        ['row-major', 'a matrix stored one whole row after another'],
        ['tile', 'a small square of a matrix, small enough to hold in fast memory'],
        ['reuse', 'how many times each fetched value is used before being discarded'],
        ['tensor core', 'dedicated hardware that only multiplies small matrices'],
        ['mixed precision', 'low-precision inputs with a higher-precision running total'],
        ['precision', 'how finely a number can be represented'],
        ['range', 'the largest and smallest magnitudes a format can hold'],
        ['overflow', 'a value too large for the format, which becomes infinity']
      ],
      remember: 'Neighbours read neighbours, tiles get reused, tensor cores want 16-bit and round shapes.'
    },
    {
      title: 'Fusion and FlashAttention',
      idea: 'Every separate operation is a round trip to slow memory. Fusion keeps intermediates on the chip; FlashAttention never writes the attention matrix at all.',
      picture: 'Making a sandwich by fetching the bread, putting it back, fetching the butter, putting it back. Or getting everything out once and assembling it on the counter.',
      points: [
        'Four operations usually mean four kernels, each reading its input from HBM and writing its output back for the next to read. For cheap operations the traffic is the cost.',
        'Fusing them into one kernel keeps intermediates in registers or shared memory. The arithmetic is identical; you stop paying four times.',
        'In a typical chain only the matmul does real arithmetic; the elementwise steps are pure traffic.',
        'Attention builds an <b>N by N score matrix</b> that grows quadratically with sequence length and is written to HBM only to be read straight back. Long context runs out of memory here first.',
        '<b>FlashAttention</b> tiles and fuses attention with an <b>online softmax</b>, a running maximum and running total, so the matrix is never written. Same arithmetic, no out-of-memory.'
      ],
      traps: [
        ['A long chain of small operations is cheap because each is simple.', 'Each is a launch plus a full read and write: fuse the chain.'],
        ['Long-context attention fails because of the weights.', 'The intermediate N by N matrix runs out first.']
      ],
      terms: [
        ['fusion', 'doing several operations inside one kernel'],
        ['intermediate', 'a value produced by one step purely to feed the next'],
        ['score matrix', 'every token’s relevance to every other token, N by N'],
        ['online softmax', 'computing the softmax with a running total, without seeing all scores at once'],
        ['quadratic', 'doubling the input makes the work four times bigger']
      ],
      remember: 'Pay for the trip once: fuse the chain, never write the matrix.'
    },
    {
      title: 'Triton and torch.compile: who writes the kernel',
      idea: 'Tiling, coalescing and fusion are real work. Let a compiler do it by default, write tiles yourself for the kernel that matters, and write raw CUDA almost never.',
      picture: 'Building a wall brick by brick, ordering prefabricated panels, or buying the shed ready-made. The expensive mistake is laying bricks for something you could have bought.',
      tables: [{
        title: 'The same kernel at three levels',
        head: ['Level', 'Size', 'You decide', 'Someone else decides', 'When'],
        rows: [
          ['Raw CUDA C++', '~60 lines', 'thread indexing, bounds, block and grid sizes, shared memory, precision, launch', 'nothing', 'almost never: an instruction nothing higher can express, or writing the library'],
          ['Triton', '~15 lines', 'the tile size, which tiles exist, what each loads and stores', 'threads within a tile, coalescing, shared-memory staging, autotuning', 'a fused kernel you need that the compiler will not produce'],
          ['torch.compile', '1 line', 'the model in ordinary PyTorch, what to compile, stable shapes', 'fusable regions, Triton kernels, tile sizes, the tail, backends', 'by default, for essentially everything']
        ]
      }],
      steps: {
        title: 'The honest ordering',
        items: [
          ['Start at the top', 'torch.compile'],
          ['Profile', 'find the one or two kernels worth more'],
          ['Descend only for those', 'Triton first, hand-written CUDA last']
        ]
      },
      points: [
        'A <b>graph break</b> is where the compiler gives up and falls back to ordinary PyTorch: typically a leftover <code>.item()</code>, a print, or a branch on tensor contents.',
        'A graph break never errors and the answer is right, so a 5% speedup instead of 40% is the only symptom. Only the logs tell you.'
      ],
      traps: [
        ['Hand-write CUDA to speed up the training loop.', 'Ask for the profile first. A compiler now often beats hand-written CUDA, which is a maintenance liability.'],
        ['The compiled model is slower than expected, so compile does not work.', 'Look for graph breaks.']
      ],
      terms: [
        ['CUDA', 'the toolkit and language for writing programs that run on the GPU'],
        ['Triton', 'a language where you write per tile, not per thread'],
        ['torch.compile', 'a compiler that fuses ordinary PyTorch automatically'],
        ['autotuning', 'trying several configurations and keeping the fastest'],
        ['graph break', 'a point where the compiler gives up and falls back'],
        ['eager', 'ordinary PyTorch, each operation run as it is reached'],
        ['recompile', 'building a new version because something changed shape or type'],
        ['guard', 'a check that decides whether the compiled version is still valid']
      ],
      remember: 'Compile first, profile, then descend for the one kernel that matters.'
    }
  ],
  check: [
    ['Why does a GPU need about 150 operations per byte on the A100?', '312 TFLOP/s divided by 2.0 TB/s. Fewer operations per byte and the arithmetic units wait for data.'],
    ['The GPU shows 100% utilisation and inference is slow. Where do you look?', 'Not at the arithmetic: utilisation means a kernel was resident. Measure arithmetic intensity and achieved bandwidth.'],
    ['Why does batching make decoding cheaper per request?', 'Batch 1 reads every weight for one token, about one operation per byte. Batching reuses each weight across sequences, so intensity rises while traffic stays flat.'],
    ['What is a warp and why does it matter?', '32 threads in lockstep, the real unit of execution. It explains divergence, why 33 threads cost 64, and coalescing.'],
    ['An if statement halved throughput. Remove it?', 'Usually not: reorder the data so threads in a warp want the same branch.'],
    ['Occupancy went from 30% to 90% and nothing got faster. Why?', 'Occupancy only hides memory latency; the kernel was already limited by bandwidth or arithmetic.'],
    ['Name the five rungs of the memory ladder with rough cycle counts.', 'Registers ~1, shared memory ~30, L2 ~200, HBM ~450, host memory over PCIe ~10,000.'],
    ['What is the roofline ridge point on the A100, and what does it tell you?', 'About 156 FLOP per byte. Below it you are memory-bound and faster maths does nothing; above it arithmetic is the limit.'],
    ['The card is 8% busy. What are the four usual causes?', 'Memory bound, launch-bound, starved by the host, low occupancy. Whether the CPU is busy while the card waits splits them in half.'],
    ['A kernel got 8× slower after changing which index each thread varies over. Why?', 'Uncoalesced access: neighbouring threads land far apart, so each warp needs many sectors instead of four.'],
    ['What does tiling change, and what does it not?', 'It cuts traffic by the tile width; the arithmetic is exactly the same.'],
    ['We halved precision to FP16 and training diverged. Fix?', 'It is range: apply loss scaling or use BF16, which keeps FP32’s range.'],
    ['The datasheet says 312 TFLOP/s, we measure 15. Why?', '312 is tensor cores at low precision on matrix work. FP32 peaks at 19.5, and memory-bound work goes lower still.'],
    ['Why is a 4095 × 4095 matmul slow?', 'Tensor cores need multiples of 8 or 16; round a dimension up to 64 or 128.'],
    ['Long-context attention runs out of memory before the weights. Why, and the fix?', 'The N by N score matrix grows quadratically. FlashAttention tiles and fuses it with an online softmax so it is never written.'],
    ['A chain of small elementwise operations leaves the GPU idle. Fix?', 'Fuse the chain; use CUDA graphs if launches still dominate.'],
    ['A colleague wants to hand-write CUDA. What do you ask?', 'For the profile. torch.compile first, Triton for the kernel that matters, CUDA last.'],
    ['torch.compile gave 5% instead of 40%. Why?', 'Graph breaks: a .item(), a print or a branch on tensor contents. They never error; check the logs.']
  ]
};
