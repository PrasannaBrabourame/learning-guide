/* Walkthrough: watch a model become less wrong. Guess, measure, nudge, repeat.
   Steps 2 to 4 use the numbers the step size tab's valley produces (start loss 15.1; rates 0.05, 2.2, 0.8).
   Steps 5 and 6 use the seeded run on the When to stop tab (held-back minimum at epoch 30).
   The loss bar is scaled to the valley (15.1) in steps 1 to 4, and to the epoch losses (1.3) from step 5. */
(window.WALKS = window.WALKS || {}).train = (function () {
  const P = (u, v) => [(u + v) * 0.7071, (v - u) * 0.7071];   /* u: right across the screen, v: toward you */
  const at = (u, v) => { const [x, y] = P(u, v); return { x, y }; };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const lossBar = (v, max, label, tag, tone, tint, state) => Object.assign({ type: "bar", v, max, h: 64, w: 1.2, s: 1.2, ghost: true, tint, label, tags: [{ text: tag, tone }] }, state ? { state } : {}, at(5, -4));
  const stepBar = (v, tag, tone, tint, state) => Object.assign({ type: "bar", v, max: 2.2, h: 48, w: 1.1, ghost: true, tint, label: "Step size", tags: [{ text: tag, tone }] }, state ? { state } : {}, at(0.5, 6.5));
  const heldBar = (v, tag, tone, tint, state) => Object.assign({ type: "bar", v, max: 1.3, h: 64, w: 1.2, s: 1.2, ghost: true, tint, label: "Loss, held-back", tags: [{ text: tag, tone }] }, state ? { state } : {}, at(10, -1.5));
  const loopFlows = (rate, kind) => [{ route: ["d", "l"], rate, speed: 70 }, { route: ["n", "b"], rate, kind: kind || "write", speed: 70 }];
  const setStep = (lossV, lossTag, lossTone, lossTint, stepV, stepTag, stepTone, stepTint, rate, hot) => (p) => {
    p.ents.loss = lossBar(lossV, 15.1, "How wrong: the loss", lossTag, lossTone, lossTint, hot ? "hot" : "");
    p.ents.step = stepBar(stepV, stepTag, stepTone, stepTint, hot ? "hot" : "");
    p.ents.model.state = hot ? "hot" : "";
    p.flows = hot ? [{ route: ["d", "l"], rate, speed: 70 }, { route: ["n", "b"], rate, kind: "bad", speed: 90 }] : loopFlows(rate);
    return p;
  };
  const first = {
    ents: {
      data: Object.assign({ type: "db", label: "Labelled examples", tint: "violet" }, at(-11, -1.5)),
      model: Object.assign({ type: "model", s: 1.3, label: "The model", tint: "violet" }, at(-3, 0)),
      loss: lossBar(15.1, 15.1, "How wrong: the loss", "15.1", "red", "rose"),
      step: stepBar(0, "not set", "muted", "orange"),
    },
    links: { d: L("data", "model", { heads: "end" }), l: L("model", "loss", { heads: "end" }), n: L("loss", "step", { heads: "end" }), b: L("step", "model", { heads: "end" }) },
    flows: loopFlows(0.5),
  };
  return {
    title: "Watch a model become less wrong",
    summary: "Training is three moves on repeat: guess, measure how wrong the guess was as one number, nudge every setting a little downhill. Run the loop, pick the step size, and know when to stop.",
    plain: "a model is a guess with dials on it. Training is: make the guess, measure how wrong it was as one number, turn every dial a little in the direction that makes the number smaller, repeat. The size of the turn is the step size, and it is the setting that matters most. This walk runs the loop, tries three step sizes, catches the model memorising instead of learning, and stops at the right moment.",
    reallife: "Tuning a radio by ear. Turn the dial, listen to the static, turn it a little the way that helped. Tiny turns take all night. Huge turns overshoot the station every time. And once it is clear, more turning only makes it worse.",
    startby: "Press Next to run the loop, change the step size, and watch the number fall or blow up. Arrow keys work too.",
    terms: [
      ["loss", "the one number that says how wrong the model's guesses were on a batch of examples; training tries to make it smaller"],
      ["batch", "a small group of examples the model guesses on together"],
      ["dial", "one adjustable number inside the model; training turns all of them a little at every step"],
      ["step size", "how far every dial turns on each nudge; also called the learning rate"],
      ["gradient", "for each dial, which way to turn it to make the loss smaller, and by how much"],
      ["valley", "the shape the loss makes as a dial turns; the bottom is the best setting"],
      ["not a number", "what the computer prints when a value has grown too big to store"],
      ["epoch", "one pass through all the training examples"],
      ["held-back examples", "examples kept out of training and used only to check whether the model learned or merely memorised"],
      ["validation set", "the When to stop tab's name for the held-back examples"],
      ["memorising", "learning the exact training examples instead of the pattern behind them"],
      ["checkpoint", "a saved copy of all the dials at a moment in training, so you can go back to it"],
      ["overfitting", "the model getting better on the examples it trained on while getting worse on new ones"],
      ["graphics chip", "a GPU: a chip that does thousands of multiplications at once"],
    ],
    metrics: [{ k: "step", label: "Step size" }, { k: "loss", label: "Loss, training" }, { k: "held", label: "Loss, held-back" }],
    legend: [{ kind: "req", label: "a batch of examples" }, { kind: "write", label: "a nudge to the dials" }, { kind: "bad", label: "a blow-up" }, { kind: "ping", label: "a check on held-back examples" }],
    goals: [
      { text: "The loop: guess, measure, nudge", step: 1 },
      { text: "Why the step size decides whether training crawls, settles or explodes", step: 4 },
      { text: "Held-back examples and how to spot memorising", step: 5 },
      { text: "When to stop, and what to keep", step: 6 },
    ],
    steps: [
      {
        short: "The loop", chapter: "technique", title: "Guess, measure, nudge, repeat",
        body: ["A batch of labelled examples goes in and the model guesses. The <b>loss</b> measures how wrong the guesses were as one number: 15.1 to start.", "From that number, each dial learns which way to turn, and all of them turn a little. Then the next batch. That is all <b>training</b> is."],
        callout: { kind: "idea", text: "Nothing in the loop knows what the examples mean. It only knows one number went down or up." },
        metrics: { step: "not set", loss: "15.1", held: null },
        focus: ["data", "model", "loss", "step"],
        scene: first,
      },
      {
        short: "Too small", chapter: "problem", title: "Step size too small: it crawls",
        body: ["Set the <b>step size</b> to 0.05, the timid button on the step size tab. Every nudge closes only 5% of the gap to the bottom. After ten steps the loss is still 5.4.", "It gets there in the end, after <b>81 steps</b>. The right step size needs three, and the chip is billed by the hour."],
        table: { head: ["Step", "Loss"], rows: [["0", "15.1"], ["1", "13.7"], ["2", "12.3"], ["10", "5.4"], ["81", "0.004"]] },
        changes: ["+ Step size 0.05", "~ Loss 15.1 to 5.4 in 10 steps"],
        metrics: { step: { v: "0.05", tone: "amber" }, loss: { v: "5.4 after 10 steps", tone: "amber" }, held: null },
        focus: ["step", "loss"],
        scene: setStep(5.4, "5.4 after 10 steps", "amber", "amber", 0.05, "0.05: timid", "amber", "amber", 0.3),
      },
      {
        short: "Too big", chapter: "problem", title: "Step size too big: it explodes",
        body: ["Set it to 2.2. The first nudge overshoots the bottom of the valley and lands higher up the far side; the next overshoots further back.", "Each hop lands 1.2 times further from the bottom, so the loss grows. By step 18 it is <b>over ten thousand</b>. On a real network it grows until the computer prints <em>not a number</em>."],
        table: { head: ["Step", "Loss"], rows: [["0", "15.1"], ["1", "21.8"], ["2", "31.4"], ["6", "135"], ["18", "over 10,000"]] },
        callout: { kind: "warn", text: "A loss that goes up and up, then <em>not a number</em>, is almost always a step size that is too big. Cut it by ten and start again from the last good checkpoint." },
        changes: ["+ Step size 2.2", "- Everything: loss blew up"],
        metrics: { step: { v: "2.2", tone: "red" }, loss: { v: "over 10,000", tone: "red" }, held: null },
        focus: ["step", "loss", "model"],
        scene: setStep(15.1, "over 10,000", "red", "red", 2.2, "2.2: doomed", "red", "red", 0.6, true),
      },
      {
        short: "About right", chapter: "solution", title: "Step size about right: it settles",
        body: ["Set it in between: <b>0.8</b>. The loss drops fast, 15.1 to 0.61 in one step and 0.02 in two. At step three it sits at the bottom.", "The first few steps tell you most of what you need: a quick fall that slows is the shape you want."],
        table: { head: ["Step", "Loss"], rows: [["0", "15.1"], ["1", "0.61"], ["2", "0.02"], ["3", "0.001"]] },
        changes: ["+ Step size 0.8", "~ Loss 15.1 to 0.001 in 3 steps"],
        metrics: { step: { v: "0.8", tone: "green" }, loss: { v: "0.001 after 3", tone: "green" }, held: null },
        focus: ["step", "loss"],
        scene: setStep(0.001, "0.001 after 3 steps", "green", "green", 0.8, "0.8: about right", "green", "green", 0.5),
      },
      {
        short: "Memorising", chapter: "problem", title: "It is memorising, not learning",
        body: ["A real network is not one tidy valley: its training loss keeps falling for a long time. On the When to stop tab's run it reaches 0.28 by epoch 60.", "Now check it on examples it has never seen, the <b>held-back</b> set (that tab calls it the validation set). That loss bottomed out at 0.44 at epoch 30 and climbed to <b>1.21</b> by epoch 60. It looks better and is getting worse."],
        table: { head: ["Epoch", "Training", "Held-back"], rows: [["20", "0.50", "0.57"], ["30", "0.36", "0.44"], ["60", "0.28", "1.21"]] },
        callout: { kind: "idea", text: "Never judge a model on the examples it trained on. The held-back loss is the only one that predicts how it will do tomorrow." },
        changes: ["+ Held-back examples checked after every epoch", "~ Held-back loss rising since epoch 30"],
        metrics: { step: "about right", loss: { v: "0.28, still falling", tone: "amber" }, held: { v: "1.21, rising", tone: "red" } },
        focus: ["held", "loss", "lossHeld"],
        scene: (p) => { p.ents.loss = lossBar(0.28, 1.3, "Loss, training", "0.28, still falling", "amber", "violet");
          p.ents.lossHeld = heldBar(1.21, "1.21, rising", "red", "red", "hot");
          p.ents.held = Object.assign({ type: "db", label: "Held-back examples", tint: "amber" }, at(-11, 6));
          p.links.h = L("held", "model", { heads: "end", style: "dashed" });
          p.flows = loopFlows(0.4).concat([{ route: ["h"], kind: "ping", rate: 0.3 }]); return p; },
      },
      {
        short: "Stop", chapter: "solution", title: "Stop at the best held-back loss, keep that checkpoint",
        body: ["Save the dials after every epoch. When the held-back loss has not improved for a while, stop.", "Keep the <b>checkpoint</b> from its lowest point: <b>epoch 30</b>, not the last one. Training further would only make the saved model worse at the job."],
        changes: ["+ A checkpoint saved every epoch", "~ Stopped; kept the checkpoint from epoch 30"],
        metrics: { step: "about right", loss: "0.36 at the kept checkpoint", held: { v: "0.44, the best", tone: "green" } },
        focus: ["ckpt", "lossHeld", "model"],
        scene: (p) => { p.ents.loss = lossBar(0.36, 1.3, "Loss, training", "0.36 at epoch 30", "violet", "violet");
          p.ents.lossHeld = heldBar(0.44, "0.44, the best", "green", "green");
          p.ents.ckpt = Object.assign({ type: "cells", n: 60, cols: 10, s: 0.5, fill: Array.from({ length: 60 }, (_, i) => (i === 29 ? { t: "green", state: "good" } : i < 34 ? "slate" : null)), label: "Saved checkpoints", tags: [{ text: "keep epoch 30", tone: "green" }] }, at(10.5, 8));
          p.links.c = L("model", "ckpt", { heads: "end" });
          p.flows = [{ route: ["c"], kind: "write", rate: 0.3 }, { route: ["h"], kind: "ping", rate: 0.3 }]; return p; },
      },
      {
        short: "The chip", chapter: "tradeoff", title: "Why the chip cares",
        body: ["Each step multiplies big tables of numbers: the batch against every dial. A <b>graphics chip</b> does those multiplications thousands at a time.", "That is the only reason a training run takes hours rather than years. The chip is billed by the hour, so a good step size and an early stop are the two biggest savings there are."],
        metrics: { step: "about right", loss: "0.36", held: { v: "0.44", tone: "green" } },
        focus: ["gpu", "model"],
        scene: (p) => { p.ents.gpu = Object.assign({ type: "chip", s: 1.1, label: "The graphics chip", tags: [{ text: "thousands at once", tone: "green" }] }, at(-6, 11));
          p.links.g = L("model", "gpu", { heads: "both", style: "dashed" }); p.flows.push({ route: ["g"], bounce: true, kind: "heavy", rate: 0.4 }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Training is <b>guess, measure, nudge</b>, on repeat.", "The <b>step size</b> decides whether the loss crawls, settles or explodes; a quick fall that slows is the shape you want.", "Judge on <b>held-back examples</b>; a rising held-back loss means memorising.", "<b>Stop</b> when the held-back loss stops improving and keep the best <b>checkpoint</b>.", "The chip is billed by the hour; the step size and the stop are the big savings."],
        callout: { kind: "next", text: "The rest of this lab trains a real network, catches fitting too well, decides when to stop, makes a model yours, and shows why the chip cares." },
        metrics: { step: "about right", loss: "0.36", held: { v: "0.44", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
