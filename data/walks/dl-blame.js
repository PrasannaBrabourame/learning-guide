/* Walkthrough on the Blame flows backward tab: one wrong answer, and the blame passed back down the line.
   Every number is the one the by-hand simulation under the walk computes (input 2, weights 0.5, 0.25, 0.6, 0.2, target 1, step size 0.1).
   Step 8 quotes the tall-line simulation at its opening weights: 10 and 30 layers, S-curve, then the ramp and the side roads. */
(window.WALKS = window.WALKS || {})["dl-blame"] = (function () {
  const inp = { type: "device", x: -12, y: 12, label: "The input: 2", screen: "violet" };
  const A = { type: "block", x: -13.4, y: -3.5, label: "Neuron A", glyph: "A", tint: "teal", s: 0.9 };
  const B = { type: "block", x: 3.5, y: 13.4, label: "Neuron B", glyph: "B", tint: "blue", s: 0.9 };
  const out = { type: "block", x: 2.8, y: -2.8, label: "The answer neuron", glyph: "sum", tint: "violet", s: 0.9 };
  /* the answer as an amount: the ghost above it is the gap to the wanted 1 */
  const ans = { type: "bar", x: 9.2, y: -9.2, v: 0.7, max: 1, h: 56, ghost: true, label: "The answer (wanted: 1)", tint: "violet" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const wires = (w) => ({ ia: L("inp", "A", { label: "× " + w[0] }), ib: L("inp", "B", { label: "× " + w[1] }), ao: L("A", "out", { label: "× " + w[2] }), bo: L("B", "out", { label: "× " + w[3] }), ow: L("out", "ans") });
  const W0 = ["0.5", "0.25", "0.6", "0.2"], W1 = ["0.572", "0.274", "0.66", "0.23"];
  const fwd = [{ route: ["ia", "ao", "ow"], rate: 0.5, speed: 70 }, { route: ["ib", "bo", "ow"], rate: 0.5, speed: 70 }];
  /* only the wires a step talks about keep their weight label, so a close-up never cuts a label in half */
  const net = (w, ents, flows, keep) => { const links = wires(w); if (keep) Object.keys(links).forEach((k) => { if (!keep.includes(k)) delete links[k].label; }); return { ents: Object.assign({ inp, A, B, out, ans }, ents), links, flows }; };
  /* the long line, for step 8: blame sets out from layer 10 and is multiplied by a slope at every layer on its way to layer 1 */
  const bar = (x, y, v, label, text, tone, tint) => ({ type: "bar", x, y, v, max: 2, h: 56, ghost: true, label, tint, tags: [{ text, tone }] });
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
        body: ["The <b>input is 2</b>. Neuron A multiplies it by its weight, 0.5, and passes on 1. Neuron B multiplies it by 0.25 and passes on 0.5.", "The answer neuron counts A at 0.6 and B at 0.2: 0.6 × 1 + 0.2 × 0.5 = <b>0.7</b>. The right answer was <b>1</b>."],
        table: { head: ["Neuron", "Sum", "Passes on"], rows: [["A", "2 × 0.5", "1"], ["B", "2 × 0.25", "0.5"], ["The answer", "0.6 × 1 + 0.2 × 0.5", "0.7"]] },
        metrics: { ans: { v: "0.7", tone: "amber" }, loss: null, blame: null },
        scene: net(W0, { A: tag(A, "passes on 1", "muted"), B: tag(B, "passes on 0.5", "muted"), ans: tag(ans, "0.7", "amber") }, fwd),
      },
      {
        short: "How wrong", chapter: "technique", title: "One number for how wrong",
        body: ["The answer is 0.3 too low, so the <b>error</b> is −0.3. Multiply the error by itself and you have the <b>loss</b>: 0.09.", "Squaring does two jobs. Too high and too low both count as wrong, and a big miss counts for much more than a small one."],
        table: { head: ["Measure", "Sum", "Result"], rows: [["Error", "0.7 − 1", "−0.3"], ["Loss", "−0.3 × −0.3", "0.09"]] },
        callout: { kind: "idea", text: "Training has one aim: make the loss smaller. Everything else is working out which way to turn each weight." },
        changes: ["+ Error −0.3", "+ Loss 0.09"],
        metrics: { ans: "0.7", loss: { v: "0.09", tone: "amber" }, blame: null },
        focus: ["out", "ans"],
        scene: net(W0, { out: tag(out, "loss 0.09", "amber"), ans: tag(ans, "0.3 short", "red") }, [], []),
      },
      {
        short: "Last layer", chapter: "technique", title: "Blame at the answer",
        body: ["How much would the loss change if the answer rose a little? Twice the error: <b>−0.6</b>. Negative means raising the answer lowers the loss.", "Each of the answer's two weights gets that blame multiplied by what came down its wire. A sent 1, so its weight gets <b>−0.6</b>. B sent 0.5, so its weight gets <b>−0.3</b>."],
        table: { head: ["Blame on", "Sum", "Blame"], rows: [["The answer", "2 × −0.3", "−0.6"], ["Weight 0.6", "−0.6 × 1", "−0.6"], ["Weight 0.2", "−0.6 × 0.5", "−0.3"]] },
        changes: ["+ Blame on the answer −0.6", "+ On weight 0.6: −0.6", "+ On weight 0.2: −0.3"],
        metrics: { ans: "0.7", loss: "0.09", blame: { v: "not there yet", tone: "muted" } },
        focus: ["A", "B", "out", "ans"],
        scene: net(W0, { out: tag(out, "blame −0.6", "red"), ans: tag(ans, "0.3 short", "red") }, [{ route: ["ow"], kind: "bad", label: "−0.6", rate: 0.5, speed: 60, reverse: true }], ["ao", "bo"]),
      },
      {
        short: "Pass it back", chapter: "technique", title: "The blame is passed back",
        body: ["Now the hidden neurons. Each gets the answer's blame multiplied by the weight on its wire. A is counted at 0.6, so it takes −0.6 × 0.6 = <b>−0.36</b>. B is counted at 0.2 and takes <b>−0.12</b>.", "A spoke three times as loudly, so A takes <b>three times the blame</b>. Their own weights then get that blame times the input, 2: −0.72 for A and −0.24 for B."],
        table: { head: ["Blame on", "Sum", "Blame"], rows: [["Neuron A", "−0.6 × 0.6", "−0.36"], ["Neuron B", "−0.6 × 0.2", "−0.12"], ["Weight 0.5", "−0.36 × 2", "−0.72"], ["Weight 0.25", "−0.12 × 2", "−0.24"]] },
        callout: { kind: "idea", text: "That is all backpropagation is: the same small sum repeated at every layer, each layer reusing the result of the one after it." },
        changes: ["+ Blame on A −0.36", "+ Blame on B −0.12"],
        metrics: { ans: "0.7", loss: "0.09", blame: { v: "−0.36 and −0.12", tone: "green" } },
        focus: ["inp", "A", "B", "out"],
        scene: net(W0, { A: tag(A, "blame −0.36", "red"), B: tag(B, "blame −0.12", "red"), out: tag(out, "blame −0.6", "red") },
          [{ route: ["ia", "ao"], kind: "bad", label: "−0.36", rate: 0.6, speed: 60, reverse: true }, { route: ["ib", "bo"], kind: "bad", label: "−0.12", rate: 0.2, speed: 60, reverse: true }]),
      },
      {
        short: "Adjust", chapter: "solution", title: "Every weight moves a little",
        body: ["Each weight moves against its blame by a tenth of it: the <b>step size</b> is 0.1. So 0.6 becomes 0.66, 0.2 becomes 0.23, 0.5 becomes 0.572 and 0.25 becomes 0.274.", "Run the input through again and the answer is <b>0.88</b>. The loss has fallen from 0.09 to <b>0.014</b> in one round."],
        table: { head: ["Weight", "Sum", "Now"], rows: [["0.6", "0.6 + 0.1 × 0.6", "0.66"], ["0.2", "0.2 + 0.1 × 0.3", "0.23"], ["0.5", "0.5 + 0.1 × 0.72", "0.572"], ["0.25", "0.25 + 0.1 × 0.24", "0.274"]] },
        changes: ["~ Weights 0.6, 0.2, 0.5, 0.25 to 0.66, 0.23, 0.572, 0.274", "~ Answer 0.7 to 0.88", "~ Loss 0.09 to 0.014"],
        metrics: { ans: { v: "0.88", tone: "green" }, loss: { v: "0.014", tone: "green" }, blame: "−0.36 and −0.12" },
        scene: net(W1, { A: tag(A, "passes on 1.14", "muted"), B: tag(B, "passes on 0.55", "muted"), out: tag(out, "loss 0.014", "green"), ans: tag(Object.assign({}, ans, { v: 0.88 }), "0.88", "green") },
          [{ route: ["ia", "ao"], kind: "write", rate: 0.5, speed: 60, reverse: true }, { route: ["ib", "bo"], kind: "write", rate: 0.5, speed: 60, reverse: true }, { route: ["ia", "ao", "ow"], rate: 0.3, speed: 70 }]),
      },
      {
        short: "Repeat", chapter: "insight", title: "Round after round",
        body: ["Do the same again and the answer goes 0.88, then 0.97, then <b>0.99</b>. The loss after three rounds is <b>0.00005</b>.", "A real network does exactly this with <b>millions of weights</b> and thousands of photos, round after round. The sums are the same size; there are just more of them, which is why it needs a graphics chip."],
        table: { head: ["Round", "Answer", "Loss"], rows: [["0", "0.7", "0.09"], ["1", "0.88", "0.014"], ["2", "0.97", "0.001"], ["3", "0.99", "0.00005"]] },
        changes: ["~ Answer 0.88, 0.97, 0.99"],
        metrics: { ans: { v: "0.99 after 3 rounds", tone: "green" }, loss: { v: "0.00005", tone: "green" }, blame: "arrives every round" },
        focus: ["out", "ans"],
        scene: net(W1, { out: tag(out, "loss 0.00005", "green"), ans: tag(Object.assign({}, ans, { v: 0.99 }), "0.99: nearly there", "green") }, fwd, []),
      },
      {
        short: "Too big", chapter: "problem", title: "Too big a step, and the neurons go silent",
        body: ["Start again with a step size of <b>0.5</b> instead of 0.1. The first round overshoots to 1.81. The second round swings so far back that both hidden neurons' totals go below zero.", "A ramp neuron below zero passes on 0 and has a slope of 0, so <b>no blame reaches it</b>. The answer is 0, the loss is 1, and it stays that way however many rounds you run."],
        table: { head: ["Round", "Answer", "What happens"], rows: [["0", "0.7", "the start"], ["1", "1.81", "overshoot"], ["2", "0", "both neurons silent"], ["3", "0", "no blame arrives"]] },
        callout: { kind: "warn", text: "A neuron stuck at zero for every input is called a dead ReLU. A smaller step size is the usual cure." },
        changes: ["+ Step size 0.5", "- Answer 1.81, then 0 for good"],
        metrics: { ans: { v: "0, stuck", tone: "red" }, loss: { v: "1", tone: "red" }, blame: { v: "none: slope is 0", tone: "red" } },
        focus: ["A", "B", "ans"],
        scene: (() => { const s = net(["?", "?", "?", "?"], { A: Object.assign(tag(A, "silent", "red"), { state: "hot" }), B: Object.assign(tag(B, "silent", "red"), { state: "hot" }), out: tag(out, "loss 1", "red"),
          ans: tag(Object.assign({}, ans, { v: 0 }), "1.81, then 0 for good", "red") }, [{ route: ["ia"], rate: 0.5, speed: 60, fail: 0.92 }, { route: ["ib"], rate: 0.5, speed: 60, fail: 0.92 }]);
          ["ia", "ib", "ao", "bo"].forEach((k) => delete s.links[k].label); return s; })(),
      },
      {
        short: "A long line", chapter: "tradeoff", title: "A long line loses the message",
        body: ["On the way back the blame is multiplied by a slope at every layer. With the old <b>S-curve</b> bend that slope is at most a quarter. Ten layers down, about <b>1 part in 4.4 million</b> arrives; thirty layers down, about 1 part in 56 million trillion.", "Two repairs made tall stacks trainable. The <b>ramp</b> has a slope of exactly 1 where it is active. A <b>skip connection</b> gives the blame a side road around each layer. With either, the blame arrives at roughly the size it set out."],
        table: { head: ["Bend, layers", "Blame reaching layer 1"], rows: [["S-curve, 10", "1 part in 4.4 million"], ["S-curve, 30", "1 in 56 million trillion"], ["Ramp, 10", "1.9 times what set out"], ["Side roads, 10", "1.1 times what set out"]] },
        callout: { kind: "tip", text: "The first layers are the ones that learn edges. If no blame reaches them, the whole line is built on random notes." },
        changes: ["- S-curve, 10 layers: 1 part in 4.4 million arrives", "+ Ramp, or side roads: it arrives about whole"],
        metrics: { ans: null, loss: null, blame: { v: "1 in 4.4 million at 10 layers", tone: "red" } },
        scene: {
          ents: {
            l10: { type: "block", x: 8, y: -8, label: "Layer 10", glyph: "10", tint: "violet", s: 0.8, tags: [{ text: "blame sets out", tone: "amber" }] },
            q: { type: "queue", x: -4, y: -8, n: 8, dir: [1, 0], label: "eight more layers", tint: "slate" },
            l1: { type: "block", x: -16, y: -8, label: "Layer 1", glyph: "1", tint: "teal", s: 0.8 },
            sc: bar(-11.3, 16.9, 0, "S-curve", "1 in 4.4 million", "red", "rose"),
            rp: bar(-6.4, 12, 1.9, "Ramp", "1.9 times", "green", "teal"),
            sr: bar(-1.4, 7, 1.1, "Side roads", "1.1 times", "green", "blue"),
          },
          links: { a: L("l10", "q"), b: L("q", "l1"), c1: L("l1", "sc", { style: "dashed" }), c2: L("l1", "rp", { style: "dashed" }), c3: L("l1", "sr", { style: "dashed" }) },
          flows: [{ route: ["a"], kind: "bad", rate: 0.6, speed: 70 }, { route: ["b"], kind: "bad", rate: 0.08, speed: 50 }],
        },
      },
      {
        short: "Recap", chapter: "recap", title: "What to keep",
        body: ["The simulation under this walk lets you press through every one of these sums yourself, and the one after it lets you lengthen the line."],
        metrics: { ans: { v: "0.7 to 0.88 in one round", tone: "green" }, loss: { v: "0.09 to 0.014", tone: "green" }, blame: "shared by contribution" },
        recap: ["The mistake becomes <b>one number</b>, the loss: 0.09.", "Blame is shared out <b>backward</b>, in proportion to what each neuron contributed: −0.36 and −0.12.", "Every weight moves <b>a little</b>: one round took the answer from 0.7 to 0.88.", "Too big a step can leave ramp neurons <b>silent for good</b>.", "A long line of S-curves <b>loses the blame</b>; the ramp and skip connections keep it."],
        frame: "all",
        scene: net(W1, { A: tag(A, "blame −0.36", "muted"), B: tag(B, "blame −0.12", "muted"), out: tag(out, "loss 0.014", "green"), ans: tag(Object.assign({}, ans, { v: 0.88 }), "0.88", "green") }, fwd),
      },
    ],
  };
})();
