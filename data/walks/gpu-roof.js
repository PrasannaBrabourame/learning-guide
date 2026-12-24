/* Walkthrough on the GPU lab's roofline tab: the card's two speeds give one number, 156 sums per byte. Real
   jobs land against it as bars whose ghost is the card's full speed: most are slivers, batching lifts one,
   a big matrix multiply fills its bar, and fusion lifts attention. Then a card that is 8% busy, and how the
   profiler's symptoms pick one of four causes. */
(window.WALKS = window.WALKS || {})["gpu-roof"] = (function () {
  /* positions: u runs across the screen, v down it; the card on top, the jobs in a row, the card's time below */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const units = Object.assign({ type: "chip", glyph: "math", label: "Arithmetic units", tint: "orange", s: 1.3, pins: 6, tags: [{ text: "312 TFLOP/s", tone: "amber" }] }, at(0, -24));
  const hbm = Object.assign({ type: "db", label: "HBM", tint: "amber", s: 1.1, tags: [{ text: "2.0 TB/s", tone: "amber" }] }, at(22, -24));
  const cpu = Object.assign({ type: "chip", glyph: "CPU", label: "The CPU", tint: "slate", s: 1.0, pins: 4 }, at(-22, -24));
  const bar = (label, v, tag, tone, tint, pos) => Object.assign({ type: "bar", v, max: 312, ghost: true, w: 1.3, tint, label, tags: [{ text: tag, tone }] }, pos);
  const add = bar("Adding", 0.5, "0.25 per byte", "red", "rose", at(-18, 10));
  const b1 = bar("Batch of 1", 2.0, "1 per byte", "red", "rose", at(-6, 10));
  const attn = bar("Attention", 5.0, "2.5 per byte", "red", "rose", at(6, 10));
  const mm = bar("Matmul", 312, "170 per byte", "green", "green", at(18, 10));
  const time = Object.assign({ type: "timeline", unit: 0.16, label: "The card's time", segs: [{ w: 8, tint: "green", text: "busy" }, { w: 92, tint: "slate", text: "idle" }] }, at(0, 32));
  const bytes = { route: ["f"], kind: "msg", label: "bytes", rate: 0.45, speed: 36 };
  return {
    title: "The roofline: which half of the card are you wasting?",
    summary: "Two speeds on one card give one number: 156 sums for every byte fetched. Put real jobs against it and most use a sliver of the card. See how batching and fusion lift them, which fixes help on each side, and how to tell why a card is only 8% busy.",
    plain: "every job does some sums and fetches some bytes. Divide the sums by the bytes and compare the answer with the card's own number, 156. Below it, the job waits for memory and faster maths changes nothing. Above it, the maths is the limit and faster arithmetic finally pays.",
    reallife: "A juice bar with a blender that never tires, fed by one porter carrying fruit from the store. If each trip brings fruit for one glass, the blender waits on the porter, and a faster blender changes nothing. Bring fruit for thirty glasses a trip and the blender finally gets busy.",
    startby: "Press Next to see where the card's number, 156, comes from, then watch real jobs land against it. Arrow keys work too.",
    terms: [
      ["arithmetic units", "the parts of the chip that do the sums; thousands of them work at once"],
      ["TFLOP/s", "trillions of sums a second, where one sum is one multiply or one add"],
      ["TB/s", "trillions of bytes a second"],
      ["HBM", "high-bandwidth memory: the card's main memory, stacked right beside the chip"],
      ["bandwidth", "how many bytes a second can flow"],
      ["ridge", "the card's balance point: 156 sums per byte on the A100, also called the ridge point"],
      ["roofline", "a picture of a card's two limits: what its memory allows and what its arithmetic allows"],
      ["per byte", "how many sums a job does for each byte it fetches"],
      ["arithmetic intensity", "the sums a job does for each byte it fetches"],
      ["memory-bound", "waiting for data, so the arithmetic units sit idle between loads"],
      ["memory bound", "the same as memory-bound: the job waits on fetching, not on sums"],
      ["compute-bound", "the arithmetic is the limit, and memory is keeping up"],
      ["vectors", "lists of numbers"],
      ["LayerNorm", "a step that rescales each row of numbers so they stay in a steady range"],
      ["matrix", "a grid of numbers, such as a layer's weights"],
      ["matrix multiply", "multiplying two grids of numbers: the main work inside a model"],
      ["matmul", "short for matrix multiply"],
      ["batch", "several requests handled together, in one pass over the weights"],
      ["weights", "the numbers a model has learnt, read from HBM on every pass"],
      ["multiply-add", "one multiply followed by one add: the basic step of matrix sums"],
      ["attention", "the step where each word in a sentence looks at every other word"],
      ["unfused", "run as separate steps, each writing its result back to HBM"],
      ["fuse", "do several steps in one kernel, so in-between results never go back to HBM"],
      ["tiling", "loading a small square of numbers once and reusing it many times"],
      ["FlashAttention", "attention worked out in tiles, so its big in-between table never goes to HBM"],
      ["shared memory", "the fast scratch space the threads of one block share"],
      ["continuous batching", "adding and removing requests between steps, so the batch stays full"],
      ["tensor cores", "special units for matrix sums, covered in their own tab"],
      ["precision", "how many digits a number keeps"],
      ["bits", "the 0s and 1s a number is stored in; 16 bits take half the room of 32"],
      ["CPU", "the computer's general-purpose processor, which tells the card what to do"],
      ["host", "the CPU side, which decides what the card is asked to do"],
      ["kernel", "a function that runs on the GPU"],
      ["launch", "the CPU telling the card to start one kernel"],
      ["CUDA", "the toolkit and language for writing programs that run on the GPU"],
      ["CUDA graphs", "recorded runs of many launches, each replayed as one call"],
      ["kernel launch", "the CPU telling the card to start one kernel"],
      ["occupancy", "how much work each SM is holding at once"],
      ["SM", "streaming multiprocessor: one of the card's independent engines"],
      ["registers", "each thread's own tiny, fastest store"],
      ["thread", "one lane of work, running the kernel on its own data"],
      ["profiler", "a tool that records where a program's time goes"],
      ["dashboard", "a screen of live charts, such as how busy the card is"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
      ["A100", "the graphics card this lab takes its figures from"],
      ["memory bandwidth", "how fast a chip can read its own memory, which decode leans on"],
    ],
    metrics: [{ k: "ai", label: "Sums per byte" }, { k: "share", label: "Share of the card" }, { k: "limit", label: "Limited by" }],
    legend: [{ kind: "msg", label: "bytes arriving from HBM" }, { kind: "req", label: "a kernel launch from the CPU" }],
    goals: [
      { text: "Where the card's number, 156, comes from", step: 1 },
      { text: "Why most real jobs use a sliver of the card", step: 3 },
      { text: "How batching lifts a job without faster maths", step: 4 },
      { text: "Which fixes help on each side of the ridge", step: 6 },
      { text: "How to tell four causes of an idle card apart", step: 8 },
    ],
    steps: [
      {
        short: "Two speeds", chapter: "concept", title: "Two speeds on one card",
        body: ["The arithmetic units can do <b>312 trillion sums a second</b>. HBM can deliver <b>2.0 trillion bytes a second</b>.", "Divide one by the other and the card is balanced at about <b>156 sums for every byte</b>. That balance point is the ridge."],
        table: { head: ["The A100", ""], rows: [["Arithmetic, with tensor cores", "312 TFLOP/s"], ["Memory bandwidth", "2.0 TB/s"], ["The ridge: 312 ÷ 2.0", "about 156 sums per byte"]] },
        callout: { kind: "idea", text: "A job that does fewer than 156 sums per byte fetched cannot keep the arithmetic busy, however good the code is. The data cannot arrive fast enough." },
        metrics: { ai: { v: "156 at the ridge", tone: "violet" }, share: "up to 100%", limit: "depends on the job" },
        focus: ["units", "hbm"],
        scene: { ents: { units, hbm }, links: { f: { from: "hbm", to: "units", label: "156 sums per byte", labelTone: "violet" } }, flows: [bytes] },
      },
      {
        short: "Adding", chapter: "how", title: "Your job's number: sums per byte",
        body: ["Adding two vectors reads two values and writes one, all for <b>a single addition</b>. That is about <b>0.25 sums per byte</b>.", "Its speed is the smaller of two limits: 312, or <b>0.25 × 2.0 = 0.5 TFLOP/s</b>. That is 0.2% of the card."],
        callout: { kind: "tip", text: "The rule in one line: speed reached = the smaller of the card's peak, or sums per byte × bandwidth. The bar's empty ghost is the part of the card you are not using." },
        changes: ["+ Adding vectors: 0.25 sums per byte", "+ Its speed: 0.5 of 312 TFLOP/s"],
        metrics: { ai: { v: "0.25", tone: "red" }, share: { v: "0.2%", tone: "red" }, limit: { v: "memory", tone: "red" } },
        focus: ["add", "units", "hbm"],
        scene: (p) => { p.ents.add = add; return p; },
      },
      {
        short: "Slivers", chapter: "problem", title: "Nearly every everyday job sits low",
        body: ["Most real operations fetch a lot and sum a little. Each lands far <b>below the ridge</b>, using a sliver of the card.", "Here a faster maths routine <b>changes nothing</b>, and people spend weeks on that. Only fewer bytes, or more use of each one, helps."],
        table: { head: ["Operation", "Per byte", "Share"], rows: [["Adding vectors", "0.25", "0.2%"], ["LayerNorm", "0.5", "0.3%"], ["Batch of 1", "1.0", "0.6%"], ["Attention, unfused", "2.5", "1.6%"]] },
        changes: ["+ Batch of 1: every weight read for one multiply-add", "+ Attention, unfused: three round trips to HBM"],
        metrics: { ai: { v: "0.25 to 2.5", tone: "red" }, share: { v: "under 2%", tone: "red" }, limit: { v: "memory", tone: "red" } },
        focus: ["add", "b1", "attn"],
        scene: (p) => { Object.assign(p.ents, { b1, attn }); return p; },
      },
      {
        short: "Batching", chapter: "technique", title: "Batching: the same fetch counts for more",
        body: ["With a batch of 1, every weight is read once and used for <b>one multiply-add</b>. With a batch of 32, the same weights serve <b>32 outputs</b>.", "Batching did not make the maths faster. It made <b>each fetch count for more</b>: 1 sum per byte became 29."],
        pair: [{ title: "Batch of 1", text: "1 sum per byte. 2.0 TFLOP/s: 0.6% of the card.", tone: "red" }, { title: "Batch of 32", text: "29 sums per byte. 58 TFLOP/s: 18.6% of the card.", tone: "green" }],
        callout: { kind: "idea", text: "This is the whole economic case for continuous batching, and it is a roofline argument. Serving engines work hard to keep a batch full." },
        changes: ["~ Batch of 1 becomes a batch of 32", "~ Its bar climbs from 0.6% to 18.6%"],
        metrics: { ai: { v: "1 → 29", tone: "amber" }, share: { v: "0.6% → 18.6%", tone: "amber" }, limit: { v: "still memory", tone: "amber" } },
        focus: ["b1", "units", "hbm"],
        scene: (p) => { p.ents.b1 = bar("Batch of 32", 58, "29 per byte", "amber", "amber", at(-6, 10)); p.flows = [Object.assign({}, bytes, { label: "1 fetch, 32 uses" })]; return p; },
      },
      {
        short: "Past the ridge", chapter: "insight", title: "Past the ridge, the maths is the limit",
        body: ["Once tiled, a big matrix multiply uses each number in thousands of sums: <b>170 sums per byte</b>, past the ridge.", "Its bar reaches the roof: <b>312 TFLOP/s</b>, the whole card. Here, and essentially only here, faster arithmetic buys you anything."],
        changes: ["+ Matrix multiply, 4096 each side: 170 sums per byte", "+ The first bar to reach the roof"],
        metrics: { ai: { v: "170", tone: "green" }, share: { v: "100%", tone: "green" }, limit: { v: "maths", tone: "green" } },
        focus: ["mm", "b1", "units"],
        scene: (p) => { p.ents.mm = mm; p.flows = [bytes]; return p; },
      },
      {
        short: "Fixes", chapter: "solution", title: "Pick the fix by the side you are on",
        body: ["Attention is low only because of its <b>round trips</b>, not its maths. Fuse the three steps and keep the tile in shared memory, as FlashAttention does.", "The same sums become <b>compute-bound</b>. Its bar climbs to the roof."],
        pair: [{ title: "Below 156: memory-bound", text: "Move fewer bytes: 16 or 8 bits instead of 32. Get more from each byte: batching, tiling, fusion. Faster maths: no help.", tone: "red" }, { title: "Above 156: compute-bound", text: "Better arithmetic, tensor cores and lower precision all pay off, because the data arrives fast enough.", tone: "green" }],
        changes: ["~ Attention, fused: the round trips are gone", "~ Its bar reaches the roof"],
        metrics: { ai: { v: "past 156", tone: "green" }, share: { v: "compute-bound", tone: "green" }, limit: { v: "maths", tone: "green" } },
        focus: ["attn", "mm", "units"],
        scene: (p) => { p.ents.attn = bar("Attention", 312, "fused: past 156", "green", "green", at(6, 10)); return p; },
      },
      {
        short: "8% busy", chapter: "problem", title: "The card is 8% busy, and nobody knows why",
        body: ["A dashboard says the card is <b>8% busy</b>. Four different causes look exactly like this, and each has its own fix.", "None of them is a shortage of arithmetic. So <b>a bigger card fixes none of them</b>."],
        table: { head: ["Cause", "You see", "Fix"], rows: [["Memory bound", "near the bandwidth limit; few sums per byte", "fuse, or tile"], ["Launch-bound", "tiny launches; CPU busy", "CUDA graphs; fewer kernels"], ["Starved by the host", "CPU busy", "overlap copies; more CPU threads"], ["Low occupancy", "none of the others", "fewer registers per thread"]] },
        changes: ["+ The card's time: 8% busy, 92% idle", "+ The CPU, sending launches", "+ Four suspects"],
        metrics: { ai: "unknown", share: { v: "8% busy", tone: "red" }, limit: "one of four causes" },
        focus: ["time", "units", "cpu", "hbm"],
        scene: (p) => {
          p.ents.time = time;
          p.ents.cpu = Object.assign({}, cpu, { tags: [{ text: "launch-bound? starved?", tone: "muted" }] });
          p.ents.units = Object.assign({}, units, { tags: [{ text: "8% busy", tone: "red" }, { text: "low occupancy?", tone: "muted" }] });
          p.ents.hbm = Object.assign({}, hbm, { tags: [{ text: "memory bound?", tone: "muted" }] });
          delete p.links.f.label;
          p.links.c = { from: "cpu", to: "units" };
          p.flows = [bytes, { route: ["c"], kind: "req", label: "launch", rate: 0.8, speed: 55 }];
          return p;
        },
      },
      {
        short: "Diagnose", chapter: "technique", title: "Tick what the profiler shows",
        body: ["The profiler shows <b>memory traffic near the bandwidth limit</b> and <b>very few sums per byte</b>. The CPU is not busy.", "That is memory bound: the card is working, but fetching instead of summing. The fix is to fetch less, not to compute faster."],
        callout: { kind: "tip", text: "If the CPU were busy too, the suspects would be launch-bound or starved by the host instead. Utilisation on its own can never tell these four apart." },
        changes: ["~ HBM: near its limit", "- The CPU and occupancy suspects", "~ The idle time: waiting on memory"],
        metrics: { ai: { v: "very few", tone: "red" }, share: { v: "8% busy", tone: "red" }, limit: { v: "memory", tone: "red" } },
        focus: ["time", "units", "hbm"],
        scene: (p) => {
          p.ents.time = Object.assign({}, time, { segs: [{ w: 8, tint: "green", text: "busy" }, { w: 92, tint: "amber", text: "waiting on memory" }] });
          p.ents.cpu = Object.assign({}, cpu, { state: "dim" });
          p.ents.units = Object.assign({}, units, { tags: [{ text: "8% busy", tone: "red" }] });
          p.ents.hbm = Object.assign({}, hbm, { tags: [{ text: "memory bound: near its limit", tone: "red" }] });
          p.flows = [Object.assign({}, bytes, { kind: "heavy", rate: 1.2, speed: 30, label: "bytes, flat out" })];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The card's own number: <b>312 TFLOP/s ÷ 2.0 TB/s ≈ 156</b> sums per byte, the ridge.", "Below it a job is <b>memory-bound</b>: adding, LayerNorm, a batch of 1 and unfused attention all use under 2% of the card.", "<b>Batching</b> and <b>fusion</b> lift a job by making each byte do more, not by faster maths.", "Above the ridge, and only there, faster arithmetic pays: the big matrix multiply reaches the full 312.", "An <b>8% busy</b> card has four possible causes; read the symptoms, because a bigger card fixes none of them."],
        metrics: { ai: { v: "156 is the line", tone: "violet" }, share: "read the symptoms", limit: "memory, mostly" },
        frame: "all",
        scene: (p) => { ["add", "b1", "attn", "mm"].forEach((id) => { p.ents[id].tags = []; }); return p; },
      },
    ],
  };
})();
