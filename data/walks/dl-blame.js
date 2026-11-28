/* Walkthrough on the Blame flows backward tab: one wrong answer, and the blame passed back down the line.
   Every number is the one the by-hand simulation under the walk computes (input 2, weights 0.5, 0.25, 0.6, 0.2, target 1, step size 0.1).
   Step 8 quotes the tall-line simulation at its opening weights: 10 and 30 layers, S-curve, then the ramp and the side roads. */
(window.WALKS = window.WALKS || {})["dl-blame"] = (function () {
  const inp = { type: "device", x: -22, y: 0, label: "The input: 2", screen: "violet" };
  const A = { type: "block", x: -7, y: -8, label: "Neuron A", glyph: "A", tint: "teal", s: 0.9 };
  const B = { type: "block", x: -7, y: 8, label: "Neuron B", glyph: "B", tint: "blue", s: 0.9 };
  const out = { type: "block", x: 8, y: 0, label: "The answer", glyph: "sum", tint: "violet", s: 0.9 };
  const want = { type: "device", x: 22, y: 0, label: "Wanted: 1", screen: "green" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const sums = (lines, title) => ({ type: "panel", x: 8, y: 0, dx: -2, dy: -206, title: title || "the sums", lines });
  const net = (w, ta, tb, to, tw, lines, title, flows) => ({
    ents: { inp, A: ta ? tag(A, ta[0], ta[1]) : A, B: tb ? tag(B, tb[0], tb[1]) : B, out: to ? tag(out, to[0], to[1]) : out, want: tw ? tag(want, tw[0], tw[1]) : want, sums: sums(lines, title) },
    links: { ia: L("inp", "A", { label: "× " + w[0] }), ib: L("inp", "B", { label: "× " + w[1] }), ao: L("A", "out", { label: "× " + w[2] }), bo: L("B", "out", { label: "× " + w[3] }), ow: L("out", "want", { style: "dashed" }) },
    flows: flows,
  });
  const W0 = ["0.5", "0.25", "0.6", "0.2"], W1 = ["0.572", "0.274", "0.66", "0.23"];
  const fwd = [{ route: ["ia", "ao"], rate: 0.5, speed: 70 }, { route: ["ib", "bo"], rate: 0.5, speed: 70 }];
  const back = [{ route: ["ao", "ia"], kind: "bad", rate: 0.5, speed: 70, reverse: true }, { route: ["bo", "ib"], kind: "bad", rate: 0.3, speed: 70, reverse: true }];
  const upd = [{ route: ["ao", "ia"], kind: "write", rate: 0.5, speed: 70, reverse: true }, { route: ["bo", "ib"], kind: "write", rate: 0.5, speed: 70, reverse: true }];
  return {
    title: "The blame comes back down the line",
    summary: "The line answered 0.7 where 1 was wanted. Work out how wrong that is as one number, pass the blame back layer by layer, move every weight a little, and see what a long line does to the message.",
    plain: "the line of inspectors said 0.7 and the right answer was 1. This walk follows what happens next on the smallest line that still has a middle: one number in, two neurons, one answer. The mistake becomes one number, the blame for it is shared out backward in proportion to how much each neuron contributed, and every weight moves a little. Then the same message is sent down a line thirty inspectors long.",
    reallife: "A wrong restaurant bill traced backward. The total is three pounds out. The waiter who added it up is asked first, then the two cooks whose slips he added, each in proportion to how much their slip counted. Everybody corrects a little, and the next bill is closer.",
    startby: "Press Next to follow the blame from the answer back to the first weights. Arrow keys work too.",
    terms: [
      ["neuron", "one small adding machine: it multiplies each input by a weight, adds the results and bends the total"],
      ["weight", "the number on one connection: how much that input counts"],
      ["forward pass", "running the input through the layers, first to last, to get an answer"],
      ["loss", "one number for how wrong the answer was; here the gap multiplied by itself"],
      ["blame", "this lab's word for the gradient: how much the loss changes if one number is nudged"],
      ["gradient", "for one weight, how much the loss would change if that weight moved a little"],
      ["backpropagation", "working the blame out layer by layer, from the answer back to the input"],
      ["step size", "how far each weight moves along its blame in one round; also called the learning rate"],
      ["ramp", "the bend used here, written ReLU: totals below zero become zero, the rest pass unchanged"],
      ["S-curve", "an older bend, written sigmoid, whose slope is never more than a quarter"],
      ["skip connection", "a side road that carries a layer's input around it, so blame has a direct route back"],
      ["vanishing gradient", "the blame shrinking at every layer on the way back until the first layers get almost none"],
    ],
    metrics: [{ k: "ans", label: "The answer (wanted 1)" }, { k: "loss", label: "Loss" }, { k: "blame", label: "Blame reaching the first layer" }],
    legend: [{ kind: "req", label: "numbers moving forward" }, { kind: "bad", label: "blame moving back" }, { kind: "write", label: "weights being adjusted" }],
    goals: [
      { text: "How a wrong answer becomes one number", step: 2 },
      { text: "How the blame is shared out backward", step: 4 },
      { text: "What one round of adjusting achieves", step: 5 },
      { text: "Why a long line loses the message, and the repairs", step: 8 },
    ],
    steps: [
      {
        short: "Forward", chapter: "problem", title: "0.7 where 1 was wanted",
        body: ["The input is 2. Neuron A multiplies it by its weight, 0.5, and passes on 1. Neuron B multiplies it by 0.25 and passes on 0.5.", "The answer neuron counts A at 0.6 and B at 0.2: 0.6 × 1 + 0.2 × 0.5 = 0.7. The right answer was 1."],
        metrics: { ans: { v: "0.7", tone: "amber" }, loss: null, blame: null },
        scene: net(W0, ["passes on 1", "muted"], ["passes on 0.5", "muted"], ["0.7", "amber"], null, ["A:  2 × 0.5   = 1", "B:  2 × 0.25  = 0.5", "0.6 × 1 + 0.2 × 0.5", "= 0.7"], "the forward pass", fwd),
      },
      {
        short: "How wrong", chapter: "technique", title: "One number for how wrong",
        body: ["The answer is 0.3 too low, so the error is −0.3. Multiply the error by itself and you have the loss: 0.09.", "Squaring does two jobs. Too high and too low both count as wrong, and a big miss counts for much more than a small one."],
        callout: { kind: "idea", text: "Training has one aim: make the loss smaller. Everything else is working out which way to turn each weight." },
        changes: ["+ Error −0.3", "+ Loss 0.09"],
        metrics: { ans: "0.7", loss: { v: "0.09", tone: "amber" }, blame: null },
        scene: net(W0, null, null, ["0.7", "amber"], ["0.3 short", "red"], ["error  0.7 − 1    = −0.3", "loss   −0.3 × −0.3 = 0.09"], "how wrong", []),
      },
      {
        short: "Last layer", chapter: "technique", title: "Blame at the answer",
        body: ["How much would the loss change if the answer rose a little? Twice the error: −0.6. Negative means raising the answer lowers the loss.", "Each of the answer's two weights gets that blame multiplied by what came down its wire. A sent 1, so its weight gets −0.6. B sent 0.5, so its weight gets −0.3."],
        changes: ["+ Blame on the answer −0.6", "+ On weight 0.6: −0.6", "+ On weight 0.2: −0.3"],
        metrics: { ans: "0.7", loss: "0.09", blame: { v: "not there yet", tone: "muted" } },
        scene: net(W0, null, null, ["blame −0.6", "red"], null, ["answer   2 × −0.3  = −0.6", "weight 0.6:  −0.6 × 1    = −0.6", "weight 0.2:  −0.6 × 0.5  = −0.3"], "blame at the last layer", [{ route: ["ow"], kind: "bad", rate: 0.5, speed: 70, reverse: true }]),
      },
      {
        short: "Pass it back", chapter: "technique", title: "The blame is passed back",
        body: ["Now the hidden neurons. Each gets the answer's blame multiplied by the weight on its wire. A is counted at 0.6, so it takes −0.6 × 0.6 = −0.36. B is counted at 0.2 and takes −0.12.", "A spoke three times as loudly, so A takes three times the blame. Their own weights then get that blame times the input, 2: −0.72 for A and −0.24 for B."],
        callout: { kind: "idea", text: "That is all backpropagation is: the same small sum repeated at every layer, each layer reusing the result of the one after it." },
        changes: ["+ Blame on A −0.36", "+ Blame on B −0.12"],
        metrics: { ans: "0.7", loss: "0.09", blame: { v: "−0.36 and −0.12", tone: "green" } },
        scene: net(W0, ["blame −0.36", "red"], ["blame −0.12", "red"], ["blame −0.6", "red"], null, ["A:  −0.6 × 0.6  = −0.36", "B:  −0.6 × 0.2  = −0.12", "weight 0.5:   −0.36 × 2 = −0.72", "weight 0.25:  −0.12 × 2 = −0.24"], "blame at the first layer", back),
      },
      {
        short: "Adjust", chapter: "solution", title: "Every weight moves a little",
        body: ["Each weight moves against its blame by a tenth of it: the step size is 0.1. So 0.6 becomes 0.66, 0.2 becomes 0.23, 0.5 becomes 0.572 and 0.25 becomes 0.274.", "Run the input through again and the answer is 0.88. The loss has fallen from 0.09 to 0.014 in one round."],
        changes: ["~ Weights 0.6, 0.2, 0.5, 0.25 to 0.66, 0.23, 0.572, 0.274", "~ Answer 0.7 to 0.88", "~ Loss 0.09 to 0.014"],
        metrics: { ans: { v: "0.88", tone: "green" }, loss: { v: "0.014", tone: "green" }, blame: "−0.36 and −0.12" },
        scene: net(W1, ["passes on 1.14", "muted"], ["passes on 0.55", "muted"], ["0.88", "green"], null, ["0.6   + 0.1 × 0.6   = 0.66", "0.2   + 0.1 × 0.3   = 0.23", "0.5   + 0.1 × 0.72  = 0.572", "0.25  + 0.1 × 0.24  = 0.274", "= answer 0.88"], "one round later", upd),
      },
      {
        short: "Repeat", chapter: "insight", title: "Round after round",
        body: ["Do the same again and the answer goes 0.88, then 0.97, then 0.99. The loss after three rounds is 0.00005.", "A real network does exactly this with millions of weights and thousands of photos, round after round. The sums are the same size; there are just more of them, which is why it needs a graphics chip."],
        changes: ["~ Answer 0.88, 0.97, 0.99"],
        metrics: { ans: { v: "0.99 after 3 rounds", tone: "green" }, loss: { v: "0.00005", tone: "green" }, blame: "arrives every round" },
        scene: net(W1, null, null, ["0.99", "green"], ["nearly there", "green"], ["round 0   0.7     loss 0.09", "round 1   0.88    loss 0.014", "round 2   0.97    loss 0.001", "round 3   0.99    loss 0.00005"], "the answer, round by round", fwd),
      },
      {
        short: "Too big", chapter: "problem", title: "Too big a step, and the neurons go silent",
        body: ["Start again with a step size of 0.5 instead of 0.1. The first round overshoots to 1.81. The second round swings so far back that both hidden neurons' totals go below zero.", "A ramp neuron below zero passes on 0 and has a slope of 0, so no blame reaches it. The answer is 0, the loss is 1, and it stays that way however many rounds you run."],
        callout: { kind: "warn", text: "A neuron stuck at zero for every input is called a dead ReLU. A smaller step size is the usual cure." },
        changes: ["+ Step size 0.5", "- Answer 1.81, then 0 for good"],
        metrics: { ans: { v: "0, stuck", tone: "red" }, loss: { v: "1", tone: "red" }, blame: { v: "none: slope is 0", tone: "red" } },
        scene: (() => { const s = net(["−", "−", "−", "−"], ["silent", "red"], ["silent", "red"], ["0", "red"], null, ["round 0   0.7", "round 1   1.81   overshoot", "round 2   0      both silent", "round 3   0      no blame arrives"], "step size 0.5", []); s.ents.A = Object.assign({}, s.ents.A, { state: "hot" }); s.ents.B = Object.assign({}, s.ents.B, { state: "hot" }); return s; })(),
      },
      {
        short: "A long line", chapter: "tradeoff", title: "A long line loses the message",
        body: ["On the way back the blame is multiplied by a slope at every layer. With the old S-curve bend that slope is at most a quarter. Ten layers down, about 1 part in 4.4 million arrives; thirty layers down, about 1 part in 56 million trillion.", "Two repairs made tall stacks trainable. The ramp has a slope of exactly 1 where it is active. A skip connection gives the blame a side road around each layer. With either, the blame arrives at roughly the size it set out: about 1.9 times with the ramp and 1.1 times with side roads, at ten layers."],
        callout: { kind: "tip", text: "The first layers are the ones that learn edges. If no blame reaches them, the whole line is built on random notes." },
        changes: ["- S-curve, 10 layers: 1 part in 4.4 million arrives", "+ Ramp, or side roads: it arrives about whole"],
        metrics: { ans: null, loss: null, blame: { v: "1 in 4.4 million at 10 layers", tone: "red" } },
        scene: { ents: { l1: { type: "block", x: -20, y: 0, label: "Layer 1", glyph: "1", tint: "teal", s: 0.8, tags: [{ text: "hears almost nothing", tone: "red" }] }, q: { type: "queue", x: -6, y: 0, n: 8, dir: [1, 0], label: "eight more layers", tint: "slate" }, l10: { type: "block", x: 10, y: 0, label: "Layer 10", glyph: "10", tint: "violet", s: 0.8, tags: [{ text: "blame sets out", tone: "amber" }] }, want, sums: { type: "panel", x: -6, y: 0, dx: -80, dy: -190, title: "blame reaching layer 1", lines: ["S-curve, 10 layers   1 in 4.4 million", "S-curve, 30 layers   1 in 56 million trillion", "ramp, 10 layers      1.9 times what set out", "side roads, 10       1.1 times what set out"] } }, links: { a: L("l10", "q"), b: L("q", "l1"), w: L("want", "l10", { style: "dashed" }) }, flows: [{ route: ["a"], kind: "bad", rate: 0.6, speed: 70 }, { route: ["b"], kind: "bad", rate: 0.08, speed: 50 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "What to keep",
        body: ["The simulation under this walk lets you press through every one of these sums yourself, and the one after it lets you lengthen the line."],
        metrics: { ans: { v: "0.7 to 0.88 in one round", tone: "green" }, loss: { v: "0.09 to 0.014", tone: "green" }, blame: "shared by contribution" },
        recap: ["The mistake becomes <b>one number</b>, the loss: 0.09.", "Blame is shared out <b>backward</b>, in proportion to what each neuron contributed: −0.36 and −0.12.", "Every weight moves <b>a little</b>: one round took the answer from 0.7 to 0.88.", "Too big a step can leave ramp neurons <b>silent for good</b>.", "A long line of S-curves <b>loses the blame</b>; the ramp and skip connections keep it."],
        scene: net(W1, ["blame −0.36", "muted"], ["blame −0.12", "muted"], ["0.88", "green"], null, ["forward     an answer", "loss        how wrong, one number", "backward    each weight's blame", "adjust      a small step", "= repeat"], "one round", fwd),
      },
    ],
  };
})();
