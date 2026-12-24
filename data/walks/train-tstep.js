/* Walkthrough on The step size tab: one valley that never changes, one ball, and four step sizes.
   The numbers are the tab's own valley: loss = half the squared distance from the bottom, the ball
   dropped at a loss of 15.1. Each bar of the valley is 1.1 dial units from the next, so the bar
   heights are 0.6 times the bar number squared: 15.1 at the drop, 5.4 two bars on, 0.6 one bar from
   the bottom. Hops land where the tab's simulation lands them; the ball's tag sits on the nearest bar. */
(window.WALKS = window.WALKS || {})["train-tstep"] = (function () {
  const A = 1.2;                                  /* grid units per bar along each axis: 1.7 along the row */
  const at = (k, f) => [k * A + (f || 0), -k * A + (f || 0)];   /* bar k of the valley, f toward the viewer */
  const height = (k) => 0.605 * k * k;
  const id = (k) => "v" + k;
  const valley = {};
  for (let k = -6; k <= 6; k++) {
    const [x, y] = at(k);
    valley[id(k)] = { type: "bar", x, y, v: height(k), max: 46, h: 96, w: 0.55, tint: k === 0 ? "green" : "slate" };
  }
  valley[id(0)].label = "The bottom";
  valley[id(-5)].label = "Drop here";
  /* where the ball is: its bar turns amber and carries the loss */
  const ballOn = (sc, k, text, tone, tint) => {
    for (let j = -6; j <= 6; j++) { const e = sc.ents[id(j)]; e.tint = j === 0 ? "green" : "slate"; delete e.tags; delete e.state; }
    if (k == null) return sc;
    const e = sc.ents[typeof k === "string" ? k : id(k)]; e.tint = tint || "amber"; e.tags = [{ text, tone: tone || "amber" }];
    return sc;
  };
  /* the ball's path, drawn on the floor in front of the bars: a dip for every hop, so long hops show long */
  /* crossing runs also step toward the viewer on each hop, so their zigzag narrows (or widens) down the floor */
  const F0 = 1.3;
  const path = (ks, style, shift) => {
    const via = [], sh = shift || 0;
    for (let i = 1; i < ks.length; i++) {
      const a = ks[i - 1], b = ks[i], dip = Math.min(3, 0.35 + 0.3 * Math.abs(b - a));
      via.push(at((a + b) / 2, F0 + (i - 0.5) * sh + dip));
      via.push(at(b, F0 + i * sh));
    }
    return { from: id(Math.round(ks[0])), to: via.pop(), via, heads: "end", style: style || "solid" };
  };
  const run = (sc, ks, speed, style, kind, shift) => { sc.links.hop = path(ks, style, shift); sc.flows = [{ route: ["hop"], kind: kind || "msg", label: "ball", rate: 0.22, speed, max: 1 }]; return sc; };
  /* the comparison: hops each step size needed, one bar per run, well in front of the valley */
  const need = (k, v, tint, label, text, tone, extra) => { const [x, y] = at(k, 9); return Object.assign({ type: "bar", x, y, v, max: 81, h: 44, w: 1, ghost: true, tint, label, tags: [{ text, tone }] }, extra || {}); };
  const base = () => ({ ents: JSON.parse(JSON.stringify(valley)), links: {}, flows: [] });
  return {
    title: "One valley, four step sizes",
    summary: "The loss is a valley and training walks the ball downhill in hops of one fixed size. Drop it at 0.05, 0.8, 1.9 and 2.2 and watch it crawl, settle, twitch and explode, then let a schedule shrink the hops as it nears the bottom.",
    plain: "training walks downhill on the loss in hops of one fixed size, the learning rate. The valley in this walk never changes: only the size of the hop does. Too small and the ball crawls. About right and it settles in three hops. Bigger, and it jumps over the bottom every time but still lands lower. A little bigger again, and every hop lands higher, until the numbers are nonsense.",
    reallife: "Going down into a foggy valley in strides you must choose before you feel the ground. Short strides take all night. Good strides get you there quickly. Huge strides vault you over the stream at the bottom and up the far bank, and a little longer than that, higher up the bank each time.",
    startby: "Press Next to drop the ball with the first step size. Watch the amber bar: that is where the ball is, and its tag is the loss there. Arrow keys work too.",
    terms: [
      ["loss", "one number for how wrong the model is; lower is better"],
      ["valley", "the loss drawn for every setting of the dial: each bar here is one setting, and its height is the loss there"],
      ["dial", "the number training is adjusting; this valley has one, a real model has billions"],
      ["the bottom", "the dial setting with the lowest loss, where training wants to end up"],
      ["step size", "how far the ball moves on each hop; also called the learning rate, the most important number in training"],
      ["learning rate", "another name for the step size"],
      ["hop", "one training step: look which way is downhill, then move one step size that way"],
      ["converge", "settle at the bottom and stop improving, because there is nowhere lower"],
      ["overshoot", "jump past the bottom and land on the far slope"],
      ["oscillate", "hop back and forth across the bottom, landing lower each time"],
      ["diverge", "hop back and forth landing higher each time, until the loss is nonsense"],
      ["schedule", "starting with big steps and shrinking them as you get close to the bottom"],
    ],
    metrics: [{ k: "step", label: "Step size" }, { k: "loss", label: "Loss now" }, { k: "hops", label: "Hops" }],
    legend: [{ kind: "msg", label: "the ball, hopping" }, { kind: "res", label: "the ball, settling" }, { kind: "bad", label: "the ball, climbing out" }],
    goals: [
      { text: "Why the loss is a valley, and what one hop is", step: 1 },
      { text: "The four personalities: crawl, settle, twitch, explode", step: 5 },
      { text: "Why a slightly bigger step can fail completely", step: 6 },
      { text: "What a schedule is, and why everyone uses one", step: 7 },
    ],
    steps: [
      {
        short: "The valley", chapter: "concept", title: "One valley, one ball",
        body: ["Each bar is how wrong the model is at one setting of its dial: tall is very wrong, and the green plate in the middle is <b>the bottom</b>. Training drops a ball on the left slope, where the <b>loss</b> is 15.1, and walks it downhill.", "It walks in <b>hops</b> of one fixed size, the step size. The valley never changes in this walk. Everything that differs between the runs is the size of the hop."],
        callout: { kind: "idea", text: "Exactly four things can happen, and every training run you will ever babysit is one of them." },
        metrics: { step: "not set", loss: "15.1", hops: "0" },
        scene: ballOn(base(), -5, "ball: 15.1"),
      },
      {
        short: "0.05", chapter: "problem", title: "0.05, timid: it crawls",
        body: ["Set the step size to <b>0.05</b>. Every hop is tiny. After ten hops the loss is still <b>5.4</b>, and the ball needs <b>81 hops</b> to reach a bottom that 0.8 reaches in three.", "Nothing is wrong, except your afternoon is gone. On a model with a billion dials, this is the difference between days and months of computer time."],
        table: { head: ["Hop", "Loss"], rows: [["0", "15.1"], ["1", "13.7"], ["2", "12.3"], ["10", "5.4"], ["81", "0.004, the bottom"]] },
        metrics: { step: { v: "0.05", tone: "amber" }, loss: { v: "5.4", tone: "amber" }, hops: "10 of 81" },
        focus: [id(-5), id(-3), id(0)],
        scene: (p) => { ballOn(p, -3, "after 10 hops: 5.4");
          const ks = [-5]; for (let n = 1; n <= 10; n++) ks.push(-5 * Math.pow(0.95, n));
          return run(p, ks, 12); },
      },
      {
        short: "0.8", chapter: "solution", title: "0.8, confident: it converges",
        body: ["Set it to <b>0.8</b>. The first hop lands just short of the bottom and the next two tidy up: the loss goes <b>15.1, 0.61, 0.02, 0.001</b>. Three hops, and it has <b>converged</b>: settled where there is nowhere lower.", "This is close to the ideal for this valley. Real valleys are not this tidy, so nobody can work out the ideal in advance: people <b>find it by trying</b>."],
        table: { head: ["Hop", "Loss"], rows: [["0", "15.1"], ["1", "0.61"], ["2", "0.02"], ["3", "0.001, the bottom"]] },
        metrics: { step: { v: "0.8", tone: "green" }, loss: { v: "0.001", tone: "green" }, hops: "3" },
        focus: [id(-5), id(-1), id(0)],
        scene: (p) => { ballOn(p, 0, "after 3 hops: 0.001", "green", "green");
          return run(p, [-5, -1, -0.2, -0.04], 40, "green", "res"); },
      },
      {
        short: "1.9", chapter: "tradeoff", title: "1.9, reckless: it hops across",
        body: ["Set it to <b>1.9</b>. Every hop <b>overshoots</b> the bottom and lands on the far slope, but each landing is a little <b>lower</b> than the last. It <b>oscillates</b> its way down, and the counter reads 40 when it settles.", "This is the edge people actually train at: fast but twitchy. In a real run it shows up as a loss curve that falls while visibly <b>vibrating</b>."],
        table: { head: ["Hop", "Loss"], rows: [["0", "15.1"], ["1", "12.3"], ["2", "9.9"], ["3", "8.0"], ["40", "0.003, the bottom"]] },
        metrics: { step: { v: "1.9", tone: "amber" }, loss: { v: "8.0", tone: "amber" }, hops: "3 of 40" },
        focus: [id(-5), id(4), id(0)],
        scene: (p) => { ballOn(p, 4, "after 3 hops: 8.0");
          return run(p, [-5, 4.5, -4.05, 3.645], 70, "solid", "msg", 0.6); },
      },
      {
        short: "2.2", chapter: "problem", title: "2.2, doomed: it explodes",
        body: ["Set it to <b>2.2</b>, only a little bigger. Now each hop lands <b>1.2 times further</b> from the bottom than the last, so the loss climbs: 15.1, 21.8, 31.4, 45.2. By hop 18 it is over ten thousand.", "This is what <b>diverge</b> means: back and forth, higher each time, until the loss is nonsense."],
        table: { head: ["Hop", "Loss"], rows: [["0", "15.1"], ["1", "21.8"], ["2", "31.4"], ["3", "45.2"], ["18", "over 10,000"]] },
        callout: { kind: "warn", text: "No amount of patience helps. Nothing recovers from this except a smaller step." },
        metrics: { step: { v: "2.2", tone: "red" }, loss: { v: "45.2, rising", tone: "red" }, hops: "never settles" },
        focus: [id(-5), id(6), "offL", "off"],
        scene: (p) => { ballOn(p, null);
          const outside = (k, v, label, text) => { const [x, y] = at(k); return { type: "bar", x, y, v, max: 46, h: 96, w: 0.55, tint: "red", state: "hot", label, tags: [{ text, tone: "red" }] }; };
          p.ents.offL = outside(-7.2, 31.4, "", "hop 2: 31.4"); delete p.ents.offL.label;
          p.ents.off = outside(8.6, 45.2, "Off the chart", "hop 3: 45.2");
          p.ents[id(6)].tint = "rose"; p.ents[id(6)].tags = [{ text: "hop 1: 21.8", tone: "red" }];
          return run(p, [-5, 6, -7.2, 8.6], 95, "red", "bad", 0.6); },
      },
      {
        short: "Compare", chapter: "insight", title: "Same valley, four endings",
        body: ["Put the four runs side by side. The valley was identical every time: the <b>step size</b> alone decided whether training crawled, settled, twitched or exploded.", "Look at 1.9 and 2.2. The difference is small, and it is the difference between <b>finishing and failing</b>."],
        table: { head: ["Step size", "What happens", "Hops"], rows: [["0.05, timid", "crawls", "81"], ["0.8, confident", "settles", "3"], ["1.9, reckless", "hops across, lower each time", "40"], ["2.2, doomed", "lands higher every time", "never"]] },
        metrics: { step: "four tried", loss: "see the table", hops: "81, 3, 40, never" },
        focus: ["n1", "n2", "n3", "n4"],
        scene: (p) => { delete p.ents.off; delete p.ents.offL; ballOn(p, null); delete p.links.hop; p.flows = [];
          p.ents.n1 = need(-4.5, 81, "amber", "Step 0.05", "81 hops", "amber");
          p.ents.n2 = need(-1.5, 3, "green", "Step 0.8", "3 hops", "green");
          p.ents.n3 = need(1.5, 40, "amber", "Step 1.9", "40 hops", "amber");
          p.ents.n4 = need(4.5, 81, "red", "Step 2.2", "never", "red", { state: "hot" }); return p; },
      },
      {
        short: "Schedule", chapter: "technique", title: "Big hops early, small hops late",
        body: ["So everyone uses a <b>schedule</b>. Take big steps early, when the ball is far from the bottom and direction is all that matters. Take small steps late, when <b>precision</b> is.", "Start at 0.8 and shrink towards 0.05. You get the best of both: the fast fall of the big step and the careful finish of the small one."],
        callout: { kind: "idea", text: "Big steps buy speed, small steps buy precision. A schedule buys both." },
        metrics: { step: { v: "0.8 down to 0.05", tone: "green" }, loss: { v: "near 0", tone: "green" }, hops: "big, then small" },
        focus: [id(-5), id(0), "s0", "s4"],
        scene: (p) => { for (const k of ["n1", "n2", "n3", "n4"]) delete p.ents[k];
          [0.8, 0.55, 0.35, 0.18, 0.05].forEach((v, i) => { const [x, y] = at(-4.5 + i * 2.25, 9); p.ents["s" + i] = { type: "bar", x, y, v, max: 0.8, h: 40, w: 1, tint: i === 0 ? "orange" : i === 4 ? "blue" : "sand" }; });
          p.ents.s0.label = "Start: 0.8"; p.ents.s4.label = "End: 0.05"; p.ents.s0.tags = [{ text: "big hops" }]; p.ents.s4.tags = [{ text: "small hops" }];
          ballOn(p, 0, "settled", "green", "green");
          return run(p, [-5, -1, -0.5, -0.2, 0], 40, "green", "res"); },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The loss is a <b>valley</b>; training walks downhill in hops of one fixed size.", "<b>0.05</b> crawls: 81 hops. <b>0.8</b> settles: 3 hops.", "<b>1.9</b> overshoots every time but lands lower, so it gets there, vibrating.", "<b>2.2</b> lands higher every time: the loss explodes and only a smaller step helps.", "A <b>schedule</b> takes big steps early and small steps late."],
        metrics: { step: "0.8 down to 0.05", loss: { v: "near 0", tone: "green" }, hops: "a few" },
        frame: "all",
      },
    ],
  };
})();
