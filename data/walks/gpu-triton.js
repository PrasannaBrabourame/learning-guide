/* Walkthrough on the GPU lab's Triton and compile tab: the same small operation, add a bias then GeLU, at
   three levels drawn as a pyramid. Raw CUDA at the bottom (about 60 lines, every detail yours), Triton in
   the middle (about 15, you describe tiles), torch.compile on top (one line). Stacks count what you decide
   and what is decided for you; then the honest ordering, and the graph breaks that quietly undo it. */
(window.WALKS = window.WALKS || {})["gpu-triton"] = (function () {
  /* positions: u runs across the screen, v down it; the pyramid on the left, its counts on the right */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const LV = [
    { text: "torch.compile: 1 line", tint: "green" },
    { text: "Triton: ~15 lines", tint: "amber" },
    { text: "Raw CUDA: ~60 lines", tint: "rose" },
  ];
  /* the pyramid with one level lit and the others greyed */
  const pyr = (cur, items) => Object.assign({ type: "layers", s: 1.3, size: 62, h: 8,
    items: (items || LV).map((it, i) => (cur === null || cur === i ? Object.assign({ tone: cur === i ? (i === 0 ? "green" : i === 1 ? "amber" : "red") : "" }, it) : { text: it.text, tint: "slate" })) }, at(-12, -16));
  const lines = (v, tone, tint) => Object.assign({ type: "bar", v, max: 60, w: 1.5, ghost: true, tint, label: "Lines you write", tags: [{ text: (v === 1 ? "1 line" : "~" + v + " lines"), tone }] }, at(-18, 14));
  const yours = (n) => Object.assign({ type: "stack", n, max: 5, s: 1.3, tint: "violet", label: "You decide", tags: [{ text: String(n), tone: "violet" }] }, at(-4, 16));
  const theirs = (n) => Object.assign({ type: "stack", n, max: 5, s: 1.3, tint: "teal", label: "Decided for you", tags: [{ text: String(n), tone: n ? "green" : "muted" }] }, at(10, 16));
  const tl = (segs, tag, tone) => Object.assign({ type: "timeline", unit: 1.5, label: "What the compiler runs", segs, tags: tag ? [{ text: tag, tone, dx: 70, dy: -34 }] : [] }, at(0, 34));
  const BROKEN = [{ w: 3, tint: "green", text: "graph 1" }, { w: 1.2, tint: "red", text: "BREAK" }, { w: 2, tint: "slate", text: "eager" }, { w: 1.2, tint: "red", text: "BREAK" }, { w: 3, tint: "green", text: "graph 2" }];
  const RECOMPILE = [{ w: 3, tint: "amber", text: "compile, 512" }, { w: 3, tint: "amber", text: "compile, 384" }, { w: 3, tint: "amber", text: "compile, 601" }, { w: 1.4, tint: "slate", text: "…" }];
  const WHOLE = [{ w: 10.4, tint: "green", text: "one graph, one fused kernel" }];
  return {
    title: "Triton and compile: who does the tiling, and when it quietly stops",
    summary: "Tiling, coalescing and fusion are real work; the question is who does it. See the same small operation written in raw CUDA, in Triton and with torch.compile, count what you decide at each level, learn the honest order to use them in, and catch the graph breaks that silently undo the compiler's work.",
    plain: "there are three ways to get a fast kernel. Write CUDA by hand and decide every detail; write Triton and describe tiles while the compiler handles threads; or write ordinary PyTorch and let torch.compile find the fusions. Start at the top and stay there for nearly everything, drop down only for the kernels a profile says matter, and check that the compiler has not quietly given up.",
    reallife: "Getting a cake for a party. Bake it from scratch and weigh every ingredient; use a boxed mix and just add eggs; or buy one from the bakery. The bakery is right for most parties; the mix is for the cake the bakery does not sell; from scratch is for the competition entry.",
    startby: "Press Next to walk down the pyramid from raw CUDA to one line, and watch the two stacks trade places. Arrow keys work too.",
    terms: [
      ["kernel", "one function launched onto the GPU"],
      ["CUDA", "the toolkit and language for writing programs that run on the GPU, thread by thread"],
      ["Triton", "a language where you write what one tile does, not what each thread does"],
      ["torch.compile", "a compiler that fuses ordinary PyTorch automatically"],
      ["PyTorch", "a popular toolkit for building and training AI models"],
      ["compiler", "a program that turns code into instructions the chip can run"],
      ["tile", "a small block of the data, worked on as one piece"],
      ["thread", "one lane of work, running the kernel on its own data"],
      ["lanes", "the threads that run side by side in a warp"],
      ["tail", "the leftover values at the end that do not fill a whole block"],
      ["precision", "how many digits a number keeps; converting it by hand is easy to get wrong"],
      ["bookkeeping", "code that keeps track of positions and sizes rather than doing the actual work"],
      ["launch configuration", "how many blocks and threads to start the kernel with"],
      ["shared memory", "the fast scratch space a block's threads share"],
      ["coalescing", "arranging reads so neighbouring threads fetch neighbouring values"],
      ["staging", "copying data into shared memory first, so threads can reuse it"],
      ["vectorisation", "loading or storing several values in one instruction"],
      ["autotune", "try several settings, such as tile sizes, and keep the fastest"],
      ["autotuning", "trying several configurations and keeping the fastest"],
      ["quantisation", "storing numbers in fewer bits to save memory and time"],
      ["operators", "the building-block operations a model is made of"],
      ["attention", "the step where each token looks at every other token"],
      ["fusable", "able to be fused: done together in one kernel"],
      ["backends", "the parts of a compiler that turn its plan into real GPU code"],
      ["profile", "measure where a program's time actually goes"],
      ["bias", "a fixed number added to each value"],
      ["GeLU", "an activation: a smooth rule applied to each value on its own"],
      ["graph", "the sequence of operations the compiler can see all at once"],
      ["graph break", "a point where the compiler must stop, run normally, and start again"],
      ["BREAK", "on the strip, a graph break"],
      ["eager", "ordinary PyTorch, where each operation runs as it is reached"],
      ["Python", "the programming language PyTorch code is written in"],
      [".item()", "a call that pulls one number off the card back into Python"],
      ["syncs", "makes the CPU wait until the GPU has finished everything so far"],
      ["flag", "a setting that turns a piece of code on or off"],
      ["production", "the live system real users rely on"],
      ["NumPy", "a Python library for number arrays that runs on the CPU"],
      ["PCIe", "the slot and link that connects a graphics card to the rest of the computer"],
      ["tensor", "a block of numbers, such as a layer's activations"],
      ["clamp", "cap values at a limit, with no if needed"],
      ["recompile", "build a new version because something changed shape or type"],
      ["buckets", "a few fixed lengths that inputs are padded up to"],
      ["dynamic", "marked as allowed to vary, so one compiled version covers a range of sizes"],
      ["TORCH_LOGS", "a setting that makes PyTorch report what its compiler did, including graph breaks"],
      ["speed-up", "how much faster the compiled version runs"],
      ["CPU", "the computer's general-purpose processor"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
    ],
    metrics: [{ k: "level", label: "Level" }, { k: "lines", label: "Lines you write" }, { k: "sees", label: "The compiler sees" }],
    legend: [],
    goals: [
      { text: "What you decide at each of the three levels", step: 4 },
      { text: "The honest order to use them in", step: 5 },
      { text: "What a graph break is, and its most common cause", step: 6 },
      { text: "How to find breaks the tests will never catch", step: 8 },
    ],
    steps: [
      {
        short: "Three levels", chapter: "concept", title: "Three ways to get a kernel",
        body: ["Tiling, coalescing and fusion are real work, and somebody has to do it. The question is <b>who</b>.", "Write <b>CUDA</b> by hand and control every detail; write <b>Triton</b> and reason in tiles; or write ordinary PyTorch and let <b>torch.compile</b> find the fusions."],
        table: { head: ["Level", "Lines", "You decide"], rows: [["torch.compile", "1", "the model"], ["Triton", "~15", "the tiles"], ["Raw CUDA", "~60", "everything"]] },
        callout: { kind: "idea", text: "One small operation runs through every step: add a bias, then GeLU. The lines count is for that one operation." },
        metrics: { level: "pick one", lines: "1 to ~60", sees: "depends on the level" },
        focus: ["pyr"],
        scene: { ents: { pyr: pyr(null) }, links: {}, flows: [] },
      },
      {
        short: "Raw CUDA", chapter: "how", title: "Raw CUDA: every detail is yours",
        body: ["About <b>60 lines</b> for add bias then GeLU. You work out each thread's index, handle the tail, and convert precision by hand.", "Most of it is <b>bookkeeping</b>, and any line can give wrong numbers rather than an error. Reach for it <b>almost never</b>."],
        pair: [{ title: "You decide", text: "Thread indexing and bounds, block and grid sizes, shared-memory layout, precision conversions, the launch configuration." }, { title: "Decided for you", text: "Nothing. It is all yours." }],
        callout: { kind: "tip", text: "When to be here: you need an instruction the higher levels cannot express, or you are writing the library everyone else uses." },
        changes: ["+ Raw CUDA: ~60 lines", "+ 5 things you decide, 0 decided for you"],
        metrics: { level: { v: "raw CUDA", tone: "red" }, lines: { v: "~60", tone: "red" }, sees: "nothing: it is all yours" },
        focus: ["pyr", "lines", "yours", "theirs"],
        scene: (p) => { Object.assign(p.ents, { pyr: pyr(2), lines: lines(60, "red", "rose"), yours: yours(5), theirs: theirs(0) }); return p; },
      },
      {
        short: "Triton", chapter: "how", title: "Triton: describe what one tile does",
        body: ["About <b>15 lines</b>. You stop thinking about threads and describe <b>one tile</b>: its size, which tiles exist, what each loads and stores.", "The compiler assigns lanes, coalesces the loads, stages shared memory and can <b>autotune</b> the tile size."],
        pair: [{ title: "You decide", text: "The tile size, which tiles exist, what each tile loads and stores." }, { title: "Decided for you", text: "Thread assignment, coalescing, shared-memory staging, vectorisation, autotuning." }],
        callout: { kind: "tip", text: "When to be here: a fused kernel you need does not exist and the compiler will not make it. Custom attention, unusual quantisation, novel operators." },
        changes: ["~ Lines: ~60 → ~15", "~ You decide 3 things; 5 are decided for you"],
        metrics: { level: { v: "Triton", tone: "amber" }, lines: { v: "~15", tone: "amber" }, sees: "your tiles" },
        focus: ["pyr", "lines", "yours", "theirs"],
        scene: (p) => { Object.assign(p.ents, { pyr: pyr(1), lines: lines(15, "amber", "amber"), yours: yours(3), theirs: theirs(5) }); return p; },
      },
      {
        short: "torch.compile", chapter: "solution", title: "torch.compile: one line",
        body: ["<b>One line</b>: model = torch.compile(model). Then you write ordinary PyTorch, and the compiler <b>generates Triton for you</b>.", "For most work it is the fastest thing to write, and faster at run time than anything hand-written under time pressure."],
        pair: [{ title: "You decide", text: "The model in ordinary PyTorch, what to compile, and keeping shapes stable enough not to recompile." }, { title: "Decided for you", text: "Finding fusable regions, generating Triton kernels, choosing tile sizes, handling the tail, picking backends." }],
        changes: ["~ Lines: ~15 → 1", "~ What you decide is now about the model, not the chip"],
        metrics: { level: { v: "torch.compile", tone: "green" }, lines: { v: "1", tone: "green" }, sees: "the whole model" },
        focus: ["pyr", "lines", "yours", "theirs"],
        scene: (p) => { Object.assign(p.ents, { pyr: pyr(0), lines: lines(1, "green", "green"), yours: yours(3), theirs: theirs(5) }); return p; },
      },
      {
        short: "The order", chapter: "insight", title: "The honest order: start at the top",
        body: ["Start at the top, <b>profile</b>, and only descend for the one or two kernels a profile says are worth it.", "Descending on instinct is how teams end up <b>maintaining hand-written CUDA</b> that a compiler now beats."],
        callout: { kind: "idea", text: "The useful skill is knowing which level a problem belongs at, and noticing when the automatic one has quietly given up." },
        changes: ["~ torch.compile: almost all of the time", "~ Triton: the handful of kernels that matter", "~ Raw CUDA: roughly never"],
        metrics: { level: { v: "the top, mostly", tone: "green" }, lines: { v: "1", tone: "green" }, sees: "the whole model" },
        focus: ["pyr"],
        scene: (p) => {
          p.ents.pyr = Object.assign(pyr(null), { items: [
            { text: "torch.compile: almost always", tint: "green", tone: "green" },
            { text: "Triton: the kernels that matter", tint: "amber", tone: "amber" },
            { text: "Raw CUDA: roughly never", tint: "rose", tone: "red" }] });
          return p;
        },
      },
      {
        short: "A break", chapter: "problem", title: "A graph break: the debugging line left in",
        body: ["torch.compile fuses whatever it can see as <b>one graph</b>. A leftover <b>print(x.mean().item())</b> pulls a value back into Python.", "So it stops, syncs the GPU, runs <b>eagerly</b>, then starts a new graph. The most common cause: remove the line, or put it behind a flag."],
        changes: ["+ One debugging line, left in", "~ One graph becomes two, with eager code between"],
        metrics: { level: "torch.compile", lines: "1", sees: { v: "two graphs, broken", tone: "red" } },
        focus: ["tl"],
        scene: (p) => { ["lines", "yours", "theirs"].forEach((id) => delete p.ents[id]); p.ents.pyr = pyr(0); p.ents.tl = tl(BROKEN, "print(x.mean().item())", "red"); return p; },
      },
      {
        short: "Other breaks", chapter: "tradeoff", title: "Other breaks, and a recompile that looks like one",
        body: ["Branching on a tensor's contents breaks the graph too; so does stepping out to NumPy, which costs <b>two breaks and two trips over PCIe</b>.", "A length that changes every batch is not a break but a <b>recompile</b>: a fresh compile for each new shape, so it never settles."],
        table: { head: ["The line", "What happens", "The fix"], rows: [["if x.max() &gt; threshold", "a break", "clamp, with no if"], ["x.cpu().numpy()", "two breaks, two PCIe trips", "do it in torch"], ["length 512, then 384, then 601", "a recompile per shape", "pad to buckets, or mark it dynamic"]] },
        changes: ["~ A new sequence length every batch", "~ A compile for each new shape"],
        metrics: { level: "torch.compile", lines: "1", sees: { v: "a new graph per shape", tone: "amber" } },
        focus: ["tl"],
        scene: (p) => { p.ents.tl = tl(RECOMPILE, "a new shape every batch", "amber"); return p; },
      },
      {
        short: "Find them", chapter: "insight", title: "Not an error, so go looking",
        body: ["A graph break is <b>not an error</b>. Nothing fails, nothing is logged by default, and the answer is exactly right, just without most of the speed-up.", "Run with <b>TORCH_LOGS=graph_breaks</b> and it tells you where and why. Do it once after any change to a compiled model."],
        callout: { kind: "warn", text: "Testing cannot catch it: the numbers are right, and only the speed is missing." },
        changes: ["+ The log: where it broke, and why", "~ Fixed: one graph, one fused kernel"],
        metrics: { level: "torch.compile", lines: "1", sees: { v: "one graph again", tone: "green" } },
        focus: ["tl", "log"],
        scene: (p) => {
          p.ents.tl = tl(WHOLE, "", "");
          p.ents.log = Object.assign({ type: "doc", lines: 4, tint: "paper", s: 1.1, label: "The compiler's log", tags: [{ text: "TORCH_LOGS=graph_breaks", tone: "violet" }] }, at(20, 32));
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Three levels: <b>raw CUDA</b> (~60 lines, every detail yours), <b>Triton</b> (~15 lines, you describe tiles), <b>torch.compile</b> (1 line).", "Going up, the compiler takes over threads, coalescing, shared memory, tile sizes and fusion.", "The honest order: start at the top, <b>profile</b>, descend only for the kernels that matter.", "A <b>graph break</b> splits the compiled region, often from a leftover debugging line; a changing shape causes <b>recompiles</b>.", "Breaks are silent, so check with <b>TORCH_LOGS=graph_breaks</b> after any change."],
        metrics: { level: { v: "the top, mostly", tone: "green" }, lines: { v: "1", tone: "green" }, sees: { v: "one graph again", tone: "green" } },
        frame: "all",
        scene: (p) => { Object.assign(p.ents, { lines: lines(1, "green", "green"), yours: yours(3), theirs: theirs(5) }); return p; },
      },
    ],
  };
})();
