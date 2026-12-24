/* Walkthrough on The lamp and the shadow tab: forty columns nobody can look at, the class flattened onto
   one line, the lamp turned until the shadow keeps the most spread, then a class where the brightest
   shadow hides the two groups and a dimmer one shows them. */
(window.WALKS = window.WALKS || {})["classic-cpca"] = (function () {
  /* the floor is the tab's chart (minutes 0 to 60 a day, comprehension 20 to 100). Both classes are the
     tab's 30 learners, nudged apart; the spread each shadow keeps is the tab's own figure */
  const ONE = [[-9.8, 3.76], [5.9, -4.99], [-4.28, 1.98], [-8.59, 2.57], [6.39, -6.59], [1.43, -0.67], [2.92, -4.97], [-5.43, 1.06], [-6.47, 1.26], [5.56, -4], [8.68, -8.46], [-1.21, -1.38], [1.02, -1.68], [-6.18, 2.56], [-8.06, 3.48],
    [3.26, -3.09], [4.96, -5.46], [0.64, -2.98], [-0.78, -3.06], [1.36, -4.14], [-9.6, 2.08], [7.87, -6.72], [-2.55, 0.3], [-8.87, 4.26], [0.03, -1.33], [-8.68, 1.52], [4.61, -4.46], [-3.01, -0.65], [1.61, -2.57], [1.88, -5.05]];
  const ONE_TEAL = "010011100110100111110100101011";
  const TRAP = [[-0.04, 2.54], [5.03, 2.28], [-2.03, 1.55], [7.4, 2.69], [-3.1, 2.41], [4.04, 1.45], [-5.36, 1.73], [-2.16, 3.61], [0.99, 2.77], [1.59, 3.63], [1.74, 1.02], [2.84, 2.36], [7.89, 1.36], [0.79, 1.74], [2.59, 3.97],
    [-9.12, -3.1], [-10.46, -4], [-2.23, -5.55], [-1.43, -2.92], [-10.23, -5.09], [3.24, -3.27], [-7.92, -3.65], [11.17, -4.31], [-2.31, -3.49], [-4.7, -4.59], [3.51, -5.23], [-5.04, -3.58], [-3.47, -2.37], [4.63, -3.65], [2.32, -3.79]];
  const TRAP_TEAL = "0".repeat(15) + "1".repeat(15);
  const K = 0.07, X0 = -14, X1 = 14, Y0 = -10.15, Y1 = 6.09;
  /* floor <-> the tab's own scale (minutes / 60, comprehension / 100), where the shadow is worked out */
  const toData = ([X, Y]) => [(X / K + 200) / 400, (145 - Y / K) / 290];
  const toFloor = ([u, v]) => [+((400 * u - 200) * K).toFixed(2), +((145 - 290 * v) * K).toFixed(2)];
  const chart = { type: "zone", x: X0, y: Y0, w: X1 - X0, d: Y1 - Y0, label: "The class chart", labelAt: "back", tint: "slate" };
  const axes = {
    mins: { from: [X0, Y1 + 0.6], to: [X1, Y1 + 0.6], label: "more minutes a day", labelAt: 0.75, style: "dashed" },
    comp: { from: [X0 - 0.6, Y1], to: [X0 - 0.6, Y0], label: "higher comprehension", labelAt: 0.8, style: "dashed" },
  };
  const wipe = (sc, prefixes) => { for (const bag of [sc.ents, sc.links]) for (const id in bag) if (prefixes.some((p) => id.startsWith(p))) delete bag[id]; return sc; };
  const learners = (sc, pts, teal) => { wipe(sc, ["l"]); pts.forEach(([x, y], i) => { sc.ents["l" + i] = { type: "person", x, y, s: 0.75, tint: teal[i] === "1" ? "teal" : "red" }; }); return sc; };
  /* turn the lamp: every learner's shadow lands on one line through the middle of the class */
  const shadow = (sc, pts, teal, deg, strip) => {
    wipe(sc, ["sh", "pj", "wall", "strip"]);
    const D = pts.map(toData), mx = D.reduce((s, p) => s + p[0], 0) / D.length, my = D.reduce((s, p) => s + p[1], 0) / D.length;
    const a = Math.cos(deg * Math.PI / 180), b = Math.sin(deg * Math.PI / 180);
    D.forEach(([u, v], i) => {
      const t = a * (u - mx) + b * (v - my), [x, y] = toFloor([mx + a * t, my + b * t]), tint = teal[i] === "1" ? "teal" : "red";
      sc.ents["sh" + i] = { type: "block", x, y, s: 0.36, h: 6, tint };
      sc.links["pj" + i] = { from: "l" + i, to: "sh" + i, heads: "none", style: "off" };
    });
    /* the line itself, trimmed to the chart */
    let lo = -9, hi = 9;
    const trim = (c, m, low, high) => { if (Math.abs(c) < 1e-9) return; const t1 = (low - m) / c, t2 = (high - m) / c; lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2)); };
    trim(a, mx, 0, 1); trim(b, my, 0.2, 1);
    sc.links.wall = { from: toFloor([mx + a * lo, my + b * lo]), to: toFloor([mx + a * hi, my + b * hi]), heads: "none", label: "the shadow's line", labelAt: 0.94, labelTone: "violet" };
    /* the same shadow laid out as a strip, so the order of its colours is easy to read */
    if (strip) sc.ents.strip = { type: "timeline", x: -6, y: -13.5, s: 1, unit: 0.55, tags: [{ text: "the shadow, end to end", tone: "violet" }],
      segs: D.map(([u, v], i) => [a * (u - mx) + b * (v - my), teal[i]]).sort((p, q) => p[0] - q[0]).map(([, c]) => ({ w: 1, tint: c === "1" ? "teal" : "red" })) };
    return sc;
  };
  const kept = (v) => ({ type: "bar", x: 6, y: -14.5, s: 1.1, v, max: 100, ghost: true, tint: v > 75 ? "green" : v > 45 ? "amber" : "red", label: "Spread kept", tags: [{ text: v + "%", tone: v > 75 ? "green" : v > 45 ? "amber" : "red" }] });
  const cols = (fill, label, tag, tone) => ({ type: "cells", x: -9, y: -17, s: 0.85, n: 40, cols: 10, fill, tint: "blue", label, tags: [{ text: tag, tone }] });
  return {
    title: "Turn the lamp, read the shadow",
    summary: "You cannot look at forty columns, but you can look at a shadow. Flatten the class onto one line, turn the lamp until the shadow keeps the most spread, then catch the brightest shadow hiding exactly the groups you cared about.",
    plain: "this machine squeezes many columns of numbers into a few you can look at. It flattens the class onto one line, like a shadow, and turns the lamp until that shadow keeps as much of the class's spread as possible. This walk finds the brightest angle, then shows a class where the brightest shadow mixes the two groups and a dimmer one keeps them apart.",
    reallife: "A shadow puppet. Hold your hand one way and the wall shows a clear rabbit; turn it edge-on and the wall shows a thin line. Your hand never changed, only how much of it reached the wall.",
    startby: "Press Next to drop the class's shadow onto a line, then watch the spread-kept bar as the lamp turns. Arrow keys work too.",
    terms: [
      ["comprehension", "how well a learner understands what they read, as a score"],
      ["column", "one number recorded for every learner, like minutes read"],
      ["dimension", "one column of the data; this chart has two, real data has hundreds"],
      ["shadow", "the class flattened onto one line, as a lamp would flatten it onto a wall"],
      ["projection", "flattening the points onto one line: the shadow"],
      ["lamp angle", "which way the shadow's line points, from 0° to 180°"],
      ["spread", "how much the points differ from each other: what the shadow can keep or lose"],
      ["spread kept", "the share of the original spread surviving in the shadow"],
      ["brightest angle", "our nickname for the angle whose shadow keeps the most spread"],
      ["principal component", "the brightest angle: the one the machine picks on its own"],
      ["red and teal", "two groups of learners; the machine never sees the colours"],
      ["clean run", "a stretch of the shadow holding only one colour"],
      ["LLM", "large language model: the AI text engine of the kind that powers chatbots"],
    ],
    metrics: [{ k: "angle", label: "Lamp angle" }, { k: "kept", label: "Spread kept" }, { k: "groups", label: "Red and teal in the shadow" }],
    legend: [],
    goals: [
      { text: "Why a shadow is something you can look at", step: 2 },
      { text: "How turning the lamp changes the spread kept", step: 3 },
      { text: "What the brightest angle, the principal component, is", step: 4 },
      { text: "Why the brightest shadow can hide what you care about", step: 5 },
      { text: "Why checking the meaning stays your job", step: 7 },
    ],
    steps: [
      {
        short: "Forty columns", chapter: "concept", title: "Forty columns nobody can look at",
        body: ["A real learner record might hold <b>forty columns</b> of numbers. Nobody can look at forty columns at once.", "This chart shows just two <b>dimensions</b>: minutes read a day and comprehension. Red and teal mark two groups. Even forty columns can be flattened into something you can see: a <b>shadow</b>."],
        callout: { kind: "idea", text: "You cannot look at forty columns, but you can look at a shadow." },
        metrics: { angle: "–", kept: "–", groups: "–" },
        scene: (() => { const sc = learners({ ents: { chart }, links: Object.assign({}, axes), flows: [] }, ONE, ONE_TEAL);
          sc.ents.cols = cols(40, "One learner: forty columns", "too many to look at", "red"); return sc; })(),
      },
      {
        short: "A shadow", chapter: "how", title: "Drop the class's shadow onto one line",
        body: ["Shine a lamp so every learner's shadow falls on one line. That flattening is a <b>projection</b>. At 0° the shadow keeps only the minutes read.", "How stretched out the shadow is shows what survived. It keeps <b>58%</b> of the class's <b>spread</b>: how much the learners differ from each other."],
        changes: ["+ The shadow's line, at 0°", "+ One shadow per learner on it", "+ Spread kept: 58%"],
        metrics: { angle: "0°", kept: { v: "58%", tone: "amber" }, groups: "–" },
        scene: (p) => { delete p.ents.cols; shadow(p, ONE, ONE_TEAL, 0); p.ents.kept = kept(58); return p; },
      },
      {
        short: "Turn it", chapter: "how", title: "Turn the lamp, and the shadow changes",
        body: ["Turn the lamp to <b>130°</b>. The learners never move: only the lamp does.", "Now the shadows pile up in a blob, and only <b>2%</b> of the spread survives. Same class, almost nothing left to see."],
        changes: ["~ Lamp angle: 0° → 130°", "~ Spread kept: 58% → 2%"],
        metrics: { angle: "130°", kept: { v: "2%", tone: "red" }, groups: "–" },
        scene: (p) => { shadow(p, ONE, ONE_TEAL, 130); p.ents.kept = kept(2); return p; },
      },
      {
        short: "Brightest", chapter: "technique", title: "The brightest angle keeps almost everything",
        body: ["Ask for the <b>brightest angle</b>: about 40°, keeping <b>98%</b> of the spread in one line. The machine's favourite angle is called the <b>principal component</b>.", "Minutes and comprehension mostly tell one story here, so one shadow carries nearly all of it. That is the whole trade: hundreds of columns, one or two shadows, most of the spread kept."],
        table: { head: ["Lamp angle", "Spread kept"], rows: [["0°", "58%"], ["40°, the brightest", "98%"], ["90°", "42%"], ["130°", "2%"]] },
        metrics: { angle: "40°", kept: { v: "98%", tone: "green" }, groups: "–" },
        scene: (p) => { shadow(p, ONE, ONE_TEAL, 40); p.ents.kept = kept(98); p.ents.cols = cols(2, "Forty columns, two shadows", "most of the spread kept", "green"); return p; },
      },
      {
        short: "The trap", chapter: "problem", title: "A class where the brightest shadow lies",
        body: ["Now a nastier class. Minutes vary wildly, but the two groups differ in <b>comprehension</b>. The machine picks its favourite angle: 149°, keeping 68%.", "Look at the shadow: red and teal are <b>shuffled together</b>. The brightest shadow flattened away the thing you cared about: <b>two distinct groups</b>."],
        callout: { kind: "warn", text: "The brightest shadow on offer, and it hides exactly what mattered." },
        metrics: { angle: "149°", kept: { v: "68%", tone: "amber" }, groups: { v: "shuffled", tone: "red" } },
        scene: (p) => { delete p.ents.cols; learners(p, TRAP, TRAP_TEAL); shadow(p, TRAP, TRAP_TEAL, 149, true); p.ents.kept = kept(68); return p; },
      },
      {
        short: "90°", chapter: "solution", title: "A dimmer shadow tells the truth",
        body: ["Turn the lamp to <b>90°</b>. Only <b>42%</b> of the spread survives, so this shadow is dimmer.", "Yet red and teal now sit in <b>two clean runs</b>, because the meaning lived in the comprehension column all along."],
        table: { head: ["Shadow", "Spread kept", "Red and teal"], rows: [["149°, the brightest", "68%", "shuffled together"], ["90°", "42%", "two clean runs"]] },
        metrics: { angle: "90°", kept: { v: "42%", tone: "red" }, groups: { v: "two clean runs", tone: "green" } },
        scene: (p) => { shadow(p, TRAP, TRAP_TEAL, 90, true); p.ents.kept = kept(42); return p; },
      },
      {
        short: "Your job", chapter: "insight", title: "The machine keeps spread; meaning is your job",
        body: ["The machine keeps <b>spread</b>, because spread is all it can see. Whether the spread carries the <b>meaning</b> is your job: colour the shadow by something you care about before trusting it.", "An <b>LLM</b> stores each word as thousands of numbers. Every flat two-axis chart of those words is a shadow too."],
        callout: { kind: "tip", text: "Before trusting a shadow, colour it by what you care about and look." },
        metrics: { angle: "90°", kept: { v: "42%", tone: "red" }, groups: { v: "two clean runs", tone: "green" } },
        scene: (p) => { delete p.ents.strip; p.ents.cols = cols(40, "One word in an LLM", "thousands of numbers", "violet");
          p.ents.cols.tags.unshift({ text: "drawn flat, it is a shadow", tone: "violet" });
          p.links.flat = { from: "cols", to: [-3, -6], style: "dashed" };
          p.ents.you = { type: "person", x: -7, y: 10.5, s: 1.3, tint: "sand", label: "You", tags: [{ text: "colour it, then trust it", tone: "green" }] }; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Forty columns are unreadable; a <b>shadow</b> on one line is not.", "Turning the lamp changes the <b>spread kept</b>: 58% at 0°, 2% at 130°.", "The <b>brightest angle</b>, the principal component, kept 98%: one shadow told nearly the whole story.", "In the trap the brightest shadow <b>shuffled</b> the groups; the dimmer 90° shadow kept them apart.", "The machine keeps spread; checking the <b>meaning</b> is your job, for charts of LLM words too."],
        metrics: { angle: "90°", kept: { v: "42%", tone: "red" }, groups: { v: "two clean runs", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
