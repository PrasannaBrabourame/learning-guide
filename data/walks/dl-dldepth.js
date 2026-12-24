/* Walkthrough on the Why depth tab: the first inspector's edge question given to one neuron (3 of 4 at best, out of
   15,625 dial settings), then to two layers (4 of 4); a stack of six layers with the bend off (one straight line,
   70 dials) and on (16 straight pieces); and four bends compared by how much blame their slope lets back.
   Every number comes from the tab's own simulations with their starting weights. */
(window.WALKS = window.WALKS || {})["dl-dldepth"] = (function () {
  /* the four cases as a 2 by 2 tray: left square down the side, right square across; green says edge */
  const EDGE = [null, true, true, null];
  const cases = (wrong) => EDGE.map((e, i) => (i === wrong ? "red" : e ? "green" : "slate"));
  const tray = { type: "cells", x: -13.4, y: 16.3, n: 4, cols: 2, s: 2, label: "Four cases", fill: cases(-1) };
  const out = { type: "chip", x: -2.1, y: 4.9, label: "One neuron", glyph: "out", tint: "violet", s: 1.3 };
  const A = { type: "chip", x: -14.8, y: 3.5, label: "Hidden neuron A", glyph: "A", tint: "blue", s: 1.1 };
  const B = { type: "chip", x: -0.7, y: 17.7, label: "Hidden neuron B", glyph: "B", tint: "blue", s: 1.1 };
  const stack = { type: "stack", x: -2.8, y: -8.5, n: 6, max: 6, label: "Six layers", tint: "teal", s: 1.2 };
  const pieces = (n) => Array.from({ length: n }, (_, i) => ({ w: 16 / n, tint: i % 2 ? "blue" : "teal" }));
  const line = { type: "timeline", x: 12, y: 4.9, segs: pieces(1), unit: 0.55, s: 1.2, label: "What comes out: one line" };
  /* the four bends, side by side; height is the slope: how much of the blame gets back through */
  const bar = (x, label, tint) => ({ type: "bar", x, y: -18.4, v: 0, max: 1, h: 40, ghost: true, label, tint });
  const bends = { step: bar(-1.4, "Step", "slate"), scurve: bar(4.6, "S-curve", "violet"), tanh: bar(10.6, "tanh", "blue"), ramp: bar(16.6, "Ramp", "teal") };
  const slopes = (p, v, t) => { ["step", "scurve", "tanh", "ramp"].forEach((k, i) => { p.ents[k] = Object.assign({}, bends[k], { v: v[i], tags: [{ text: t[i], tone: v[i] >= 0.99 ? "green" : v[i] > 0.1 ? "amber" : "red" }] }); }); };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  return {
    title: "Why depth: one neuron, two layers, and the bend between them",
    summary: "The first inspector must say whether two squares make an edge. One neuron scores 3 of 4 at best; a first layer of two neurons scores 4 of 4. Six layers with no bend are worth one straight line; with the ramp they make 16 straight pieces. Then four bends are compared by how much blame they let back.",
    plain: "a single neuron multiplies, adds and decides, which amounts to drawing one straight line. Some questions, such as whether two squares make an edge, cannot be answered with one line. A first layer redraws the question so the next layer can answer it. Layers only add power when each neuron bends its total, and the bend you choose decides how much blame can flow back while the network learns.",
    reallife: "Separating red and blue counters on a board with one straight stick. If the reds sit in opposite corners, no position of the stick works. Fold the board along its middle first, the reds land together, and one stick does it.",
    startby: "Press Next to give the edge question to one neuron, then to two layers, then to a stack of six. Arrow keys work too.",
    terms: [
      ["edge", "one square dark and the other light, either way round"],
      ["case", "one of the four pairs of squares the neuron is asked about"],
      ["XOR", "“exclusive or”: yes when exactly one of two things is true, which is what an edge is"],
      ["neuron", "one small adding machine: it multiplies each input by a weight, adds the results and a bias, then decides"],
      ["weight", "the dial on one input: how much that input counts, and in which direction"],
      ["bias", "a fixed amount added to the total before the decision, which moves the line without turning it"],
      ["dial", "one adjustable number: a weight or a bias"],
      ["total", "the sum the neuron works out before deciding; here it says yes when the total is above zero"],
      ["straight line", "all a single neuron can draw: yes on one side, no on the other"],
      ["layer", "one row of neurons, all reading the same input and passing their results on"],
      ["hidden layer", "a layer between the input and the answer; its notes are read only by the next layer"],
      ["hidden neuron", "one neuron in a hidden layer; here A and B each watch for one kind of edge"],
      ["output neuron", "the neuron that gives the final answer"],
      ["linear", "built only from multiplying and adding, so its picture is a straight line"],
      ["bend", "this lab's everyday word for the activation function"],
      ["activation function", "the bend a neuron applies to its total before passing it on"],
      ["straight piece", "a stretch where the output is a plain line; the ramp builds shapes from many of them"],
      ["fold", "a point where the output line changes direction"],
      ["ramp", "the commonest bend, written ReLU: totals below zero become zero, the rest pass unchanged"],
      ["ReLU", "rectified linear unit, the ramp: zero for anything negative, unchanged otherwise"],
      ["S-curve", "a smooth bend, written sigmoid, that squeezes any total into the range 0 to 1"],
      ["sigmoid", "the usual written name for the S-curve"],
      ["tanh", "like the S-curve but running from −1 to 1, so its output is centred on zero"],
      ["step", "the oldest bend: 0 below zero, 1 above, with nothing in between"],
      ["slope", "how much the output moves when the total moves a little; zero means no change gets through"],
      ["blame", "how much one number is to blame for a wrong answer, worked out backwards from the answer; the next tab follows it"],
      ["saturated", "sitting on a flat part of the curve, where the slope is nearly zero and learning stalls"],
    ],
    metrics: [{ k: "right", label: "Cases right" }, { k: "layers", label: "Layers" }, { k: "pieces", label: "Straight pieces" }, { k: "back", label: "S-curve passes back" }],
    legend: [{ kind: "res", label: "green: the case should say edge" }, { kind: "bad", label: "red: the neuron gets it wrong" }, { kind: "req", label: "a case or a number passing through" }],
    goals: [
      { text: "Why one neuron cannot answer the edge question", step: 2 },
      { text: "What a first layer does for the next one", step: 3 },
      { text: "Why layers without a bend add nothing", step: 4 },
      { text: "Why the ramp became the usual bend", step: 7 },
    ],
    steps: [
      {
        short: "The question", chapter: "problem", title: "Is there an edge between two squares?",
        body: ["The first inspector's whole job: is there an <b>edge</b> between two squares? Yes when one is dark and the other light, either way round.", "That gives <b>four cases</b>. The two that say edge sit on <b>opposite corners</b> of the tray. The question has a name, XOR: yes when exactly one of two things is true."],
        table: { head: ["Left square", "Right square", "Edge?"], rows: [["light", "light", "no"], ["light", "dark", "yes"], ["dark", "light", "yes"], ["dark", "dark", "no"]] },
        metrics: { right: "not tried yet", layers: "–", pieces: "–", back: "–" },
        scene: { ents: { tray }, links: {}, flows: [] },
      },
      {
        short: "One neuron", chapter: "insight", title: "One neuron draws one straight line, and that is not enough",
        body: ["A <b>neuron</b> multiplies each square by a weight, adds a bias, and says yes when the total is above zero. Its three dials can draw <b>one straight line</b>: yes on one side, no on the other.", "Try all 15,625 settings of the dials, in steps of 0.25. The best any of them scores is <b>3 of 4</b>. No straight line puts two opposite corners on one side and the other two outside."],
        table: { head: ["One neuron", "Value"], rows: [["Dials", "2 weights and a bias"], ["Settings tried", "15,625"], ["Best score", "3 of 4"]] },
        callout: { kind: "idea", text: "Three is the ceiling for one neuron. Whichever case you fix, another one flips." },
        changes: ["+ One neuron, three dials", "- Dark, dark: wrongly called an edge"],
        metrics: { right: { v: "3 of 4", tone: "amber" }, layers: "1 neuron", pieces: "–", back: "–" },
        focus: ["tray", "out"],
        scene: (p) => { p.ents.out = tag(out, "best of 15,625 settings: 3 of 4", "amber"); p.ents.tray.fill = cases(3);
          p.links.to = L("tray", "out"); p.flows = [{ route: ["to"], kind: "req", rate: 0.6, speed: 50 }]; return p; },
      },
      {
        short: "Two layers", chapter: "technique", title: "A first layer redraws the problem",
        body: ["Put a <b>first layer</b> of two neurons in front. Hidden neuron A says 1 only for dark then light; B says 1 only for light then dark.", "In their notes, both no-edge cases land on the same corner, 0 and 0. One straight line now separates them, and the same kind of neuron scores <b>4 of 4</b>. A first layer <b>redraws the problem</b> so the next layer finds it easy."],
        table: { head: ["Case", "A and B write", "Answer"], rows: [["light, light", "0 and 0", "no edge"], ["light, dark", "0 and 1", "edge"], ["dark, light", "1 and 0", "edge"], ["dark, dark", "0 and 0", "no edge"]] },
        changes: ["+ Hidden neurons A and B", "~ Cases right: 3 to 4"],
        metrics: { right: { v: "4 of 4", tone: "green" }, layers: "2", pieces: "–", back: "–" },
        focus: ["A", "B", "out", "tray"],
        scene: (p) => { p.ents.A = tag(A, "dark, then light", "blue"); p.ents.B = tag(B, "light, then dark", "blue");
          p.ents.out = Object.assign({}, out, { label: "Output neuron", tags: [{ text: "4 of 4", tone: "green" }] }); p.ents.tray.fill = cases(-1);
          delete p.links.to; p.links.ta = L("tray", "A"); p.links.tb = L("tray", "B"); p.links.ao = L("A", "out"); p.links.bo = L("B", "out");
          p.flows = [{ route: ["ta", "ao"], kind: "req", rate: 0.5, speed: 50 }, { route: ["tb", "bo"], kind: "req", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "No bend", chapter: "concept", title: "Six layers with no bend are worth one",
        body: ["Now stack <b>six layers</b> and feed one number through them. With the bend off, every layer only multiplies and adds.", "Six layers of multiplying and adding equal a single <b>straight line</b> with two numbers in it: out = −1.38 × in + 0.69. The other 68 of its <b>70 dials</b> bought nothing."],
        table: { head: ["Six layers, no bend", "Value"], rows: [["Dials", "70"], ["Straight pieces", "1"], ["The whole stack equals", "out = −1.38 × in + 0.69"]] },
        callout: { kind: "tip", text: "Pounds to euros, euros to dollars, dollars to yen: three desks, but one combined rate would have done the same job." },
        changes: ["+ A stack of six layers, 70 dials", "~ Bend: off"],
        metrics: { right: { v: "4 of 4", tone: "green" }, layers: "6", pieces: { v: "1", tone: "red" }, back: "–" },
        focus: ["stack", "line"],
        scene: (p) => { p.ents.A = A; p.ents.B = B; p.ents.out = Object.assign({}, out, { label: "Output neuron" });
          p.ents.stack = tag(stack, "70 dials, no bend", "red"); p.ents.line = tag(line, "out = −1.38 × in + 0.69", "red");
          p.links.sl = L("stack", "line"); p.flows = [{ route: ["sl"], kind: "req", label: "one number", rate: 0.4, speed: 45 }]; return p; },
      },
      {
        short: "The ramp", chapter: "technique", title: "Switch on the ramp, and every layer folds the line again",
        body: ["Switch on the <b>ramp</b>: totals below zero become zero, the rest pass unchanged. Each ramp neuron can put one <b>fold</b> in the line, and each new layer folds what the layer before already folded.", "One layer of three neurons can make at most 4 pieces. These six layers make <b>16</b>, which no single layer of that width could."],
        table: { head: ["Stack", "Straight pieces"], rows: [["Six layers, no bend", "1"], ["One layer of three, ramp", "at most 4"], ["Six layers, ramp", "16"]] },
        callout: { kind: "tip", text: "Add a desk that refuses anything under ten, and no single rate can copy the chain any more." },
        changes: ["~ Bend: the ramp", "~ Straight pieces: 1 to 16"],
        metrics: { right: { v: "4 of 4", tone: "green" }, layers: "6", pieces: { v: "16", tone: "green" }, back: "–" },
        focus: ["stack", "line"],
        scene: (p) => { p.ents.stack = tag(stack, "70 dials, a ramp in each", "green");
          p.ents.line = Object.assign({}, line, { segs: pieces(16), label: "What comes out: 16 pieces", tags: [{ text: "16 straight pieces", tone: "green" }] }); return p; },
      },
      {
        short: "Four bends", chapter: "concept", title: "Four bends, one total: the slope decides the blame",
        body: ["Which bend? Feed the same <b>total</b>, 1, to the four bends in common use and read each one's <b>slope</b>: how much the output moves when the total moves a little.", "The slope is how much of the <b>blame</b> can pass back through that neuron while it learns. The step has no slope anywhere, so nothing built from steps can be trained this way."],
        table: { head: ["Bend", "Slope at a total of 1", "Blame passed back"], rows: [["Step", "0", "blocked"], ["S-curve", "0.197", "cut to 20%"], ["tanh", "0.42", "cut to 42%"], ["Ramp", "1", "passed whole"]] },
        metrics: { right: { v: "4 of 4", tone: "green" }, layers: "6", pieces: { v: "16", tone: "green" }, back: { v: "20%", tone: "amber" } },
        focus: ["step", "scurve", "tanh", "ramp"],
        scene: (p) => { p.flows = []; slopes(p, [0, 0.197, 0.42, 1], ["blocked", "20%", "42%", "100%"]); return p; },
      },
      {
        short: "Saturated", chapter: "tradeoff", title: "Push the total to 4, and the smooth bends go flat",
        body: ["At a total of 4, both smooth bends are <b>saturated</b>: the S-curve passes back only 2% of the blame and tanh almost none. A neuron parked out here barely learns.", "The <b>ramp</b> passes all of it, however large the total. That one property is why it became the usual choice. Below zero it passes none: at −4 the neuron is silent and learns nothing from that input."],
        table: { head: ["Bend", "Total of 4", "Total of −4"], rows: [["S-curve", "2%", "2%"], ["tanh", "almost none", "almost none"], ["Ramp", "all", "none"], ["Step", "none", "none"]] },
        callout: { kind: "warn", text: "The S-curve never passes back more than a quarter of the blame, and that best case is at a total of exactly 0." },
        changes: ["~ Total: 1 to 4", "- S-curve: 20% to 2%", "- tanh: 42% to almost none"],
        metrics: { right: { v: "4 of 4", tone: "green" }, layers: "6", pieces: { v: "16", tone: "green" }, back: { v: "2%", tone: "red" } },
        focus: ["step", "scurve", "tanh", "ramp"],
        scene: (p) => { slopes(p, [0, 0.018, 0.001, 1], ["blocked", "2%", "almost none", "100%"]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One <b>neuron</b> draws one straight line: 3 of 4 on the edge question, whatever its dials.", "A <b>first layer</b> redraws the problem so one line works: 4 of 4.", "Without a <b>bend</b>, six layers equal one line; with the <b>ramp</b>, each layer folds it again.", "The <b>slope</b> of the bend decides how much blame gets back. The ramp passes all of it above zero."],
        callout: { kind: "next", text: "The next tab, Blame flows backward, follows that blame from the answer down to every dial." },
        metrics: { right: { v: "4 of 4", tone: "green" }, layers: "6", pieces: { v: "16", tone: "green" }, back: { v: "2%", tone: "red" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["ta", "ao"], kind: "req", rate: 0.4, speed: 50 }, { route: ["tb", "bo"], kind: "req", rate: 0.4, speed: 50 }, { route: ["sl"], kind: "req", rate: 0.3, speed: 45 }]; return p; },
      },
    ],
  };
})();
