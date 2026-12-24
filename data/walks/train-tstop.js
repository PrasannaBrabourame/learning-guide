/* Walkthrough on the When to stop tab: the tab's own run of 60 epochs, replayed. Training loss falls the
   whole way; validation loss bottoms out at epoch 30 (0.437) and ends 178% above that. One tray slot per
   epoch holds that epoch's checkpoint. The verdict bands are the tab's own: within two epochs of the
   minimum, up to six either side, and further out. Bars are capped at 1.3, so the two starting losses
   (above 2) stand at full height. The four amber slots after epoch 30 stand for the rule's k quiet epochs. */
(window.WALKS = window.WALKS || {})["train-tstop"] = (function () {
  const P = (u, v) => [(u + v) * 0.7071, (v - u) * 0.7071];   /* u: right across the screen, v: toward you */
  const at = (u, v) => { const [x, y] = P(u, v); return { x, y }; };
  const RUN = { 0: [2.177, 2.233], 10: [0.924, 0.983], 20: [0.497, 0.573], 30: [0.359, 0.437], 40: [0.309, 0.580], 60: [0.280, 1.214] };
  const BEST = 30, MAX = 1.3;
  const slots = (upTo, best, also) => Array.from({ length: 60 }, (_, i) => {
    const e = i + 1, x = also ? also(e) : undefined;
    if (x !== undefined) return x;
    if (e > upTo) return null;
    if (e === best) return { t: "green", state: "good" };
    return e > BEST ? "rose" : "slate";
  });
  const tray = (fill, tags) => Object.assign({ type: "cells", n: 60, cols: 10, s: 0.7, fill, label: "Checkpoints: one per epoch", tags: tags || [] }, at(-1, 4.2));
  const verdicts = slots(60, 0, (e) => (e < 24 ? "amber" : e < 28 ? "teal" : e <= 32 ? { t: "green", state: "good" } : e <= 36 ? "teal" : "red"));
  const lossBars = (p, e, o) => {
    const [tr, va] = RUN[e], q = o || {};
    p.ents.trBar = Object.assign({ type: "bar", v: tr, max: MAX, h: 60, w: 1.2, s: 1.2, ghost: true, tint: "violet", label: "Training loss", tags: [{ text: q.tr || tr.toFixed(3), tone: "violet" }] }, at(1.5, -3.5));
    p.ents.vaBar = Object.assign({ type: "bar", v: va, max: MAX, h: 60, w: 1.2, s: 1.2, ghost: true, tint: "amber", label: "Validation loss", tags: [{ text: q.va || va.toFixed(3), tone: q.vaTone || "amber" }] }, at(6, -2));
    if (q.vaHot) p.ents.vaBar.state = "hot";
    if (q.gap) p.ents.gapBar = Object.assign({ type: "bar", v: va - tr, max: MAX, h: 60, w: 1.2, s: 1.2, ghost: true, tint: "rose", label: "The gap", tags: [{ text: q.gap[0], tone: q.gap[1] }] }, at(10.5, -0.5));
    return p;
  };
  const kept = (text, lit) => Object.assign({ type: "doc", label: "Kept copy", tags: [{ text, tone: "green" }] }, lit ? { state: "lit" } : {}, at(7, 5.4));
  const measuring = [
    { route: ["mTr"], kind: "ping", rate: 0.4, speed: 45 },
    { route: ["mVa"], kind: "ping", rate: 0.4, speed: 45 },
    { route: ["save"], kind: "write", label: "copy", rate: 0.4, speed: 40 },
  ];
  const keeping = { route: ["keep"], kind: "res", label: "best", rate: 0.3, speed: 40 };
  const first = lossBars({
    ents: {
      run: Object.assign({ type: "chip", s: 1.1, label: "Training run", tags: [{ text: "epoch 0" }] }, at(-9, 0)),
      tray: tray(slots(0)),
    },
    links: { mTr: { from: "run", to: "trBar" }, mVa: { from: "run", to: "vaBar" }, save: { from: "run", to: "tray" } },
    flows: measuring,
  }, 0);
  return {
    title: "Stop where the validation loss turns",
    summary: "One training run of 60 epochs, replayed. Training loss falls the whole way. Validation loss bottoms out at epoch 30, then climbs to 178% above its minimum. Stop near the bottom, keep the best saved copy, and meet the rule that does it for you.",
    plain: "a model in training gets checked twice after every pass through the data: on the examples it learns from, and on examples it never trains on. The first score improves forever. The second improves, bottoms out, then gets worse, because the model has started learning the noise. Stop at that bottom, and keep the copy saved there.",
    reallife: "Rehearsing a speech for a friend's wedding. Alone at the mirror it sounds smoother every night. Each evening you also try it on a friend who has not heard it yet. After a week the friend says it now sounds learned by heart, stiffer than before. You stop rehearsing, and give the version from the best evening.",
    startby: "Press Next to run the epochs forward. Watch the amber bar: it is the one that turns. The violet one keeps falling whatever happens. Arrow keys work too.",
    terms: [
      ["epoch", "one full pass through the training data"],
      ["loss", "one number for how wrong the model is; lower is better"],
      ["training loss", "the loss on the examples the model learns from"],
      ["validation set", "examples kept out of training and checked after every epoch to catch the turn"],
      ["validation loss", "the loss on the validation set: the one to watch"],
      ["the turn", "the epoch where validation loss stops falling and starts to climb"],
      ["the gap", "the distance between the two losses: overfitting made visible"],
      ["overfitting", "training loss still falling while validation loss climbs"],
      ["checkpoint", "a saved copy of the model's weights at one epoch, so you can keep the best one rather than the last"],
      ["weights", "the model's dials, which training sets"],
      ["minimum", "the lowest point the validation loss reaches"],
      ["early stopping", "ending training at the validation minimum instead of running every planned epoch"],
      ["k", "how many epochs with no improvement the rule waits before it stops the run"],
      ["compute", "machine time, which every epoch of a training run spends"],
      ["regularisation", "anything that stops a model spending its bendiness on noise"],
      ["capacity", "how bendy the model is allowed to be"],
      ["noise", "the random wobble in the data, which is not part of the idea"],
      ["the U", "the shape test error makes as bendiness rises: down, then up"],
    ],
    metrics: [{ k: "ep", label: "Epoch" }, { k: "tr", label: "Training loss" }, { k: "va", label: "Validation loss" }],
    legend: [{ kind: "ping", label: "a loss measured after an epoch" }, { kind: "write", label: "a checkpoint being saved" }, { kind: "res", label: "the best copy, kept" }, { kind: "bad", label: "the last copy" }],
    goals: [
      { text: "Where to stop: the bottom of the validation loss", step: 3 },
      { text: "Why the training loss is the wrong one to watch", step: 4 },
      { text: "What stopping too early or too late costs", step: 6 },
      { text: "The rule: k epochs with no improvement, keep the best", step: 7 },
      { text: "Why early stopping is free regularisation", step: 8 },
    ],
    steps: [
      {
        short: "Two losses", chapter: "concept", title: "One run, measured two ways",
        body: ["A training run, replayed <b>epoch</b> by epoch. After each epoch the loss is measured twice: on the training data, and on a <b>validation set</b> the model never trains on.", "At epoch 0 both are high and close: 2.177 and 2.233. Your job is to stop where the <b>validation loss</b> bottoms out."],
        metrics: { ep: "0 of 60", tr: "2.177", va: "2.233" },
        focus: ["run", "trBar", "vaBar"],
        scene: first,
      },
      {
        short: "Both fall", chapter: "how", title: "Both fall, and every epoch is saved",
        body: ["Twenty epochs in, both losses have fallen: training to 0.497, validation to 0.573.", "After each epoch the run saves a <b>checkpoint</b>, a copy of the model's weights. The one with the lowest validation loss so far is the <b>kept copy</b>."],
        table: { head: ["Epoch", "Training", "Validation"], rows: [["0", "2.177", "2.233"], ["10", "0.924", "0.983"], ["20", "0.497", "0.573"]] },
        changes: ["+ 20 checkpoints, one per epoch", "+ Kept copy: the best so far, epoch 20"],
        metrics: { ep: "20 of 60", tr: "0.497", va: { v: "0.573", tone: "green" } },
        focus: ["trBar", "vaBar", "tray", "kept"],
        scene: (p) => { lossBars(p, 20); p.ents.run.tags = [{ text: "epoch 20" }]; p.ents.tray = tray(slots(20, 20));
          p.ents.kept = kept("epoch 20: 0.573"); p.links.keep = { from: "tray", to: "kept", style: "green" }; p.flows = measuring.concat([keeping]); return p; },
      },
      {
        short: "The bottom", chapter: "insight", title: "The bottom, at epoch 30",
        body: ["At <b>epoch 30</b> the validation loss reaches its lowest point in the whole run: <b>0.437</b>. Training loss is 0.359, and still falling.", "The catch: you only ever see the past. Standing at epoch 30, you cannot tell yet that this is the bottom."],
        table: { head: ["Epoch", "Training", "Validation"], rows: [["20", "0.497", "0.573"], ["30", "0.359", "0.437, the lowest"]] },
        metrics: { ep: "30 of 60", tr: "0.359", va: { v: "0.437", tone: "green" } },
        focus: ["vaBar", "tray", "kept"],
        scene: (p) => { lossBars(p, 30, { va: "0.437, the lowest", vaTone: "green" }); p.ents.run.tags = [{ text: "epoch 30" }];
          p.ents.tray = tray(slots(30, 30), [{ text: "best: epoch 30", tone: "green" }]); p.ents.kept = kept("epoch 30: 0.437", true); return p; },
      },
      {
        short: "The turn", chapter: "problem", title: "The turn: one falls, one climbs",
        body: ["By <b>epoch 40</b>, training loss is still falling, to 0.309. Validation loss has <b>turned</b>, and climbed to 0.580.", "The widening distance between them is <b>the gap</b>: overfitting made visible."],
        callout: { kind: "warn", text: "Watch the amber bar. The violet one is a salesman: training loss keeps falling, whatever is happening to the model." },
        changes: ["~ Training loss: 0.359 to 0.309, still falling", "~ Validation loss: 0.437 to 0.580, climbing", "+ The gap"],
        metrics: { ep: "40 of 60", tr: "0.309", va: { v: "0.580", tone: "amber" } },
        focus: ["trBar", "vaBar", "gapBar"],
        scene: (p) => { lossBars(p, 40, { gap: ["widening", "amber"] }); p.ents.run.tags = [{ text: "epoch 40" }];
          p.ents.tray = tray(slots(40, 30), [{ text: "best: epoch 30", tone: "green" }]); p.ents.kept.state = ""; return p; },
      },
      {
        short: "Too late", chapter: "problem", title: "Run every planned epoch, and it ends worse",
        body: ["Let it run all <b>60 epochs</b>. Training loss ends at 0.280. Validation loss ends at <b>1.214</b>, 178% above its own minimum.", "Every epoch after 30 made the model worse, while the training curve kept promising progress. The <b>last copy</b> is measurably worse than one the run had already made."],
        table: { head: ["Copy", "Epoch", "Validation loss"], rows: [["the best", "30", "0.437"], ["the last", "60", "1.214"]] },
        callout: { kind: "warn", text: "In a real run, everything after the turn is compute spent making the model worse." },
        metrics: { ep: "60 of 60", tr: "0.280", va: { v: "1.214", tone: "red" } },
        focus: ["vaBar", "gapBar", "kept", "last"],
        scene: (p) => { lossBars(p, 60, { va: "1.214, the end", vaTone: "red", vaHot: true, gap: ["wide", "red"] }); p.ents.run.tags = [{ text: "epoch 60, the end" }];
          p.ents.tray = tray(slots(60, 30), [{ text: "best: epoch 30", tone: "green" }]); p.ents.kept = kept("epoch 30: 0.437", true);
          p.ents.last = Object.assign({ type: "doc", label: "Last copy", state: "hot", tags: [{ text: "epoch 60: 1.214", tone: "red" }] }, at(12, 7.6));
          p.links.lastL = { from: "tray", to: "last", style: "red" }; p.flows = [keeping, { route: ["lastL"], kind: "bad", label: "last", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Verdict", chapter: "tradeoff", title: "Where you stop, and what it costs",
        body: ["Stop within <b>two epochs</b> of 30 and it is as good as it gets. Up to six either side is defensible, or no real harm.", "Further out, it costs you. <b>Too early</b> leaves accuracy on the table out of caution. <b>Too late</b> spends compute making the model worse."],
        table: { head: ["You stop at epoch", "Verdict"], rows: [["before 24", "too early: it was still improving"], ["24 to 27", "slightly early, defensible"], ["28 to 32", "as good as it gets"], ["33 to 36", "slightly late, no real harm"], ["after 36", "too late"]] },
        focus: ["tray", "kept"],
        scene: (p) => { delete p.ents.last; delete p.links.lastL; p.flows = [];
          p.ents.tray = tray(verdicts, [{ text: "each slot: your verdict if you stop there" }]); return p; },
      },
      {
        short: "The rule", chapter: "solution", title: "The rule that stops for you",
        body: ["The practical version is automatic: <b>stop after k epochs with no improvement</b>, then <b>keep the best checkpoint</b>, not the last.", "Here it sees no gain after epoch 30, waits its k epochs, stops, and hands back the copy from epoch 30. Patience plus a rule beats nerves."],
        changes: ["+ The rule", "~ Training run: stopped after k epochs with no gain", "~ Kept copy: epoch 30, 0.437"],
        metrics: { ep: "stopped", tr: "0.359", va: { v: "0.437, kept", tone: "green" } },
        focus: ["rule", "run", "tray", "kept"],
        scene: (p) => { lossBars(p, 30, { tr: "kept: 0.359", va: "kept: 0.437", vaTone: "green", gap: ["small", "green"] });
          p.ents.run.state = "dim"; p.ents.run.tags = [{ text: "stopped" }];
          p.ents.rule = Object.assign({ type: "doc", label: "The rule", tags: [{ text: "k epochs, no gain: stop" }, { text: "keep the best copy", tone: "green" }] }, at(-12.5, -3));
          p.links.ruleL = { from: "rule", to: "run", style: "dashed" };
          p.ents.tray = tray(slots(34, 30, (e) => (e > 30 && e <= 34 ? "amber" : undefined)), [{ text: "k epochs, no gain", tone: "amber" }]);
          p.ents.kept = kept("epoch 30: 0.437", true); p.flows = [keeping]; return p; },
      },
      {
        short: "Free", chapter: "insight", title: "Regularisation, for free",
        body: ["Early stopping is <b>free regularisation</b>: no extra maths, and no change to the model.", "It simply refuses the part of training where <b>capacity</b> starts being spent on noise. It is the fitting-too-well tab's U, lived left to right."],
        changes: ["+ The planned run: the part spent on noise, refused"],
        focus: ["plan", "rule", "tray"],
        scene: (p) => { p.ents.plan = Object.assign({ type: "timeline", label: "60 planned epochs", unit: 1.5, segs: [{ w: 3, tint: "green", text: "learning" }, { w: 0.4, tint: "amber" }, { w: 2.6, tint: "rose", state: "bad", text: "refused" }] }, at(-6, 9.5));
          p.ents.tray.tags = [{ text: "nothing saved after the stop" }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Watch the <b>validation loss</b>, not the training loss: the training loss falls forever.", "Validation loss bottoms out, here at <b>epoch 30</b>, then turns and climbs.", "<b>Too early</b> leaves accuracy on the table; <b>too late</b> spends compute making the model worse.", "The rule: <b>stop after k epochs with no improvement</b>, keep the best checkpoint.", "Early stopping is <b>free regularisation</b>: no change to the model."],
        metrics: { ep: "stopped", tr: "0.359", va: { v: "0.437", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
