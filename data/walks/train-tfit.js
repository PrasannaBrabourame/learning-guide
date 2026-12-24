/* Walkthrough on the Fitting too well tab: sixteen points to learn from, sixteen kept aside as the test,
   and the bendiness dial turned from a straight line to very bendy. The errors are the tab's own seeded
   fits (training and test error at degree 1, 3, 7 and 13), and the last row is its inset: test error at
   every degree from 0 to 13. Bars are capped at 1.2, as the tab's own bars are. */
(window.WALKS = window.WALKS || {})["train-tfit"] = (function () {
  const P = (u, v) => [(u + v) * 0.7071, (v - u) * 0.7071];   /* u: right across the screen, v: toward you */
  const [trx, trY] = P(-9, -3.2), [tsx, tsy] = P(-9, 3.6), [kx, ky] = P(-1.5, 0), [ex, ey] = P(5, -1.8), [fx, fy] = P(9.2, 1.4);
  const ERR = { 1: [0.307, 0.446], 3: [0.067, 0.132], 7: [0.017, 0.153], 13: [0.005, 2.341] };
  const U = [0.376, 0.446, 0.294, 0.132, 0.141, 0.158, 0.152, 0.153, 0.147, 0.147, 0.362, 0.410, 1.970, 2.341];
  const NAME = { 1: "a straight line", 3: "a gentle curve", 7: "quite bendy", 13: "very bendy" };
  const dial = (d) => ({ type: "stack", x: kx, y: ky, n: d, max: 13, s: 0.95, tint: d >= 7 ? (d === 13 ? "rose" : "amber") : d === 3 ? "green" : "blue", label: "Bendiness", tags: [{ text: "degree " + d + ": " + NAME[d], tone: d === 13 ? "red" : d === 7 ? "amber" : d === 3 ? "green" : "" }] });
  const fmt = (v) => v.toFixed(3);
  const bars = (sc, d, trTone, teTone) => {
    const [tr, te] = ERR[d];
    sc.ents.trErr = { type: "bar", x: ex, y: ey, v: tr, max: 1.2, h: 60, w: 1.3, ghost: true, tint: "violet", label: "Training error", tags: [{ text: fmt(tr), tone: trTone || "violet" }] };
    sc.ents.teErr = { type: "bar", x: fx, y: fy, v: te, max: 1.2, h: 60, w: 1.3, ghost: true, tint: te > 1.2 ? "red" : "amber", label: "Test error", tags: [{ text: fmt(te), tone: teTone || "amber" }] };
    if (te > 1.2) sc.ents.teErr.state = "hot";
    return sc;
  };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const base = {
    ents: {
      train: { type: "cells", x: trx, y: trY, n: 16, cols: 4, tint: "violet", label: "16 points to learn from" },
      test: { type: "cells", x: tsx, y: tsy, n: 16, cols: 4, tint: "amber", label: "16 test points, kept aside" },
    },
    links: {
      learn: L("train", "dial", { label: "learns from", labelAt: 0.45 }),
      check: L("dial", "test", { style: "dashed", label: "only checked", labelAt: 0.55 }),
    },
    flows: [],
  };
  const traffic = [{ route: ["learn"], kind: "req", label: "point", rate: 0.45, speed: 45 }, { route: ["check"], kind: "ping", rate: 0.35, speed: 40 }];
  const quiet = () => ({ learn: L("train", "dial"), check: L("dial", "test", { style: "dashed" }) });   /* labels only while both piles are framed */
  const setTo = (d, trTone, teTone) => (p) => { p.ents.dial = dial(d); bars(p, d, trTone, teTone); p.links = quiet(); p.flows = traffic; return p; };
  return {
    title: "Turn the dial until it memorises the noise",
    summary: "Sixteen noisy points to learn from and sixteen kept aside as the test. Turn the bendiness dial from a straight line to very bendy and watch training error only ever fall, while test error falls, then turns around.",
    plain: "a model can be allowed to bend a little or a lot. Too stiff and it misses the idea. About right and it follows the idea and ignores the noise. Too bendy and it starts to learn the noise itself. The only way to see that last one is to check it on points it never trained on: there, the error falls, then turns and climbs.",
    reallife: "Two people learning to forecast tomorrow's weather from last month's records. One learns the pattern: warm days follow warm days. The other remembers every single day exactly, down to the odd storm. On last month, the second scores perfectly. On next month, the second is lost.",
    startby: "Press Next to turn the dial one setting up. Watch the two bars: the violet one only ever falls; the amber one is the one that matters. Arrow keys work too.",
    terms: [
      ["training error", "how wrong the model is on the points it learned from"],
      ["test error", "how wrong it is on points it has never seen: the one that matters"],
      ["test points", "measurements kept out of training, so the score on them stays honest"],
      ["noise", "the random wobble in every measurement, which is not part of the idea"],
      ["bendiness", "how much the model's curve is allowed to bend; also called capacity"],
      ["capacity", "how bendy the model is allowed to be"],
      ["degree", "the bendiness setting: degree 1 is a straight line, and each step up lets the curve bend once more"],
      ["underfitting", "both errors high, because the model cannot bend enough"],
      ["overfitting", "training error still falling while test error rises"],
      ["memorise", "learn the exact points, noise and all, instead of the idea behind them"],
      ["generalise", "be right about data you were not shown"],
      ["held-out", "kept out of training, so the score stays honest"],
      ["epoch", "one pass through all the training points"],
    ],
    metrics: [{ k: "deg", label: "Bendiness" }, { k: "tr", label: "Training error" }, { k: "te", label: "Test error" }],
    legend: [{ kind: "req", label: "a point it learns from" }, { kind: "ping", label: "a check on a test point" }],
    goals: [
      { text: "Why test error, not training error, is the one that matters", step: 1 },
      { text: "What underfitting looks like", step: 2 },
      { text: "The turn: where test error starts climbing", step: 4 },
      { text: "The U, and why it is the most important shape in the lab", step: 6 },
    ],
    steps: [
      {
        short: "Two piles", chapter: "concept", title: "Points to learn from, points kept aside",
        body: ["Sixteen noisy measurements to <b>learn from</b>, and sixteen more from the same idea that the model <b>never sees</b>, kept aside as the test.", "<b>Training error</b> is how wrong the model is on the first pile. <b>Test error</b> is how wrong it is on the second, and that is the one that matters."],
        metrics: { deg: "not set", tr: "not yet", te: "not yet" },
        focus: ["train", "test", "dial"],
        scene: (() => { const sc = JSON.parse(JSON.stringify(base)); sc.ents.dial = Object.assign(dial(1), { n: 0, tags: [{ text: "not set yet" }] }); sc.flows = traffic; return sc; })(),
      },
      {
        short: "Straight", chapter: "problem", title: "A straight line: it cannot bend",
        body: ["Set the dial to <b>degree 1</b>, a straight line. It cannot bend, so <b>both errors are high</b> and close together: 0.307 and 0.446.", "This is <b>underfitting</b>. No amount of extra training fixes it: the model needs more capacity, not more epochs."],
        table: { head: ["Bendiness", "Training", "Test"], rows: [["degree 1, a straight line", "0.307", "0.446"]] },
        metrics: { deg: "degree 1", tr: { v: "0.307", tone: "amber" }, te: { v: "0.446", tone: "amber" } },
        focus: ["dial", "trErr", "teErr"],
        scene: setTo(1),
      },
      {
        short: "Gentle", chapter: "solution", title: "A gentle curve: about right",
        body: ["Turn it to <b>degree 3</b>. The curve follows the idea and shrugs at the noise. Training error drops to 0.067, and test error to <b>0.132</b>, near its lowest anywhere on the dial.", "This is the spot to be: the <b>bottom of the U</b> you will see in a moment."],
        table: { head: ["Bendiness", "Training", "Test"], rows: [["degree 1", "0.307", "0.446"], ["degree 3, a gentle curve", "0.067", "0.132"]] },
        metrics: { deg: "degree 3", tr: { v: "0.067", tone: "green" }, te: { v: "0.132", tone: "green" } },
        focus: ["dial", "trErr", "teErr"],
        scene: setTo(3, "violet", "green"),
      },
      {
        short: "Bendy", chapter: "problem", title: "Quite bendy: the turn has begun",
        body: ["Turn it to <b>degree 7</b>. Training error keeps falling, to 0.017. But test error has started <b>back up</b>, to 0.153.", "The extra bend is now being spent on <b>noise</b>, because noise is all that is left to learn."],
        table: { head: ["Bendiness", "Training", "Test"], rows: [["degree 3", "0.067", "0.132"], ["degree 7, quite bendy", "0.017", "0.153"]] },
        changes: ["~ Training error: 0.067 to 0.017, still falling", "~ Test error: 0.132 to 0.153, rising"],
        metrics: { deg: "degree 7", tr: { v: "0.017", tone: "green" }, te: { v: "0.153", tone: "amber" } },
        focus: ["dial", "trErr", "teErr"],
        scene: setTo(7),
      },
      {
        short: "Very bendy", chapter: "problem", title: "Very bendy: it has memorised",
        body: ["Turn it to <b>degree 13</b>. The curve visits nearly every training point and swings wildly between them. Training error is almost zero, <b>0.005</b>.", "Test error is <b>2.341</b>, the worst on the dial. The model has learned the measurement noise as if it were the idea: it has <b>memorised</b>."],
        table: { head: ["Bendiness", "Training", "Test"], rows: [["degree 7", "0.017", "0.153"], ["degree 13, very bendy", "0.005", "2.341"]] },
        callout: { kind: "warn", text: "Judged on its training points, this is the best model on the dial. Judged on new points, it is the worst." },
        metrics: { deg: "degree 13", tr: { v: "0.005", tone: "green" }, te: { v: "2.341", tone: "red" } },
        focus: ["dial", "trErr", "teErr", "test"],
        scene: setTo(13, "violet", "red"),
      },
      {
        short: "The U", chapter: "insight", title: "Every setting at once: a U shape",
        body: ["Plot test error at every setting, degree 0 to 13. It falls, sits low through the middle, then <b>turns and climbs</b>. Training error, meanwhile, only ever falls.", "That turn is the single most important shape in this lab. Everything left of it is <b>underfitting</b>; everything right of it is <b>overfitting</b>."],
        table: { head: ["Bendiness", "Training", "Test"], rows: [["degree 1", "0.307", "0.446"], ["degree 3", "0.067", "0.132"], ["degree 7", "0.017", "0.153"], ["degree 13", "0.005", "2.341"]] },
        metrics: { deg: "all 14 settings", tr: "only falls", te: { v: "falls, then climbs", tone: "amber" } },
        focus: U.map((v, d) => "u" + d),
        scene: (p) => { delete p.ents.trErr; delete p.ents.teErr; delete p.ents.dial; p.links = {}; p.flows = [];   /* the row replaces the dial and its two bars */
          U.forEach((v, d) => { const [x, y] = P(-6.6 + d * 1.25, 8.6); p.ents["u" + d] = { type: "bar", x, y, v, max: 1.2, h: 48, w: 0.75, tint: d === 3 ? "green" : v > 1.2 ? "red" : d === 1 || d === 7 || d === 13 ? "amber" : "slate" }; });
          p.ents.u0.label = "degree 0"; p.ents.u13.label = "degree 13"; p.ents.u3.tags = [{ text: "lowest: degree 3", tone: "green" }]; p.ents.u13.tags = [{ text: "2.341, off the top", tone: "red" }];
          return p; },
      },
      {
        short: "Honest", chapter: "insight", title: "A rehearsal mark, and an honest one",
        body: ["Training error cannot tell you about memorisation, because it is measured on the <b>memorised material</b>. It is a rehearsal mark.", "Every honest claim about a model is a claim about <b>held-out</b> data: points it was never shown."],
        callout: { kind: "idea", text: "If you only look at one number, look at the error on points the model never saw." },
        metrics: { deg: "degree 3, the bottom of the U", tr: "a rehearsal mark", te: { v: "the honest one", tone: "green" } },
        focus: ["test", "teErr", "train", "trErr"],
        scene: (p) => { for (let d = 0; d < 14; d++) delete p.ents["u" + d]; setTo(3, "violet", "green")(p);
          p.ents.trErr.tags = [{ text: "rehearsal mark", tone: "violet" }]; p.ents.teErr.tags = [{ text: "the honest mark", tone: "green" }]; p.ents.test.state = "lit"; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Keep <b>test points</b> aside; their error is the one that matters.", "<b>Too stiff</b>: both errors high and close. More training will not help.", "<b>About right</b>: test error near its lowest, degree 3 here.", "<b>Too bendy</b>: training error near zero, test error the worst. It has memorised the noise.", "Test error makes a <b>U</b>; the turn is where overfitting starts."],
        metrics: { deg: "degree 3", tr: "0.067", te: { v: "0.132", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
