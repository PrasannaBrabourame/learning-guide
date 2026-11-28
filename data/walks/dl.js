/* Walkthrough on the Start here tab: one product photo, a table that cannot hold it, and a line of three inspectors that can.
   Steps 2 and 3 quote the nudge simulation below the walk (37 of 75 against 75 of 75; the tallies 19, 60, 72 and so on).
   Step 6 ends on the answer 0.7, which is where the blame walkthrough on the next-but-one tab begins. */
(window.WALKS = window.WALKS || {}).dl = (function () {
  const team = { type: "person", x: -21, y: 10, label: "The team of three", tint: "sand" };
  const pile = { type: "db", x: -22, y: 0, label: "4,000 photos", tint: "slate" };
  const table = { type: "block", x: -4, y: 0, label: "A table model", glyph: "rows", tint: "amber" };
  const i1 = { type: "block", x: -9, y: 0, label: "Inspector 1", glyph: "edge", tint: "teal", s: 0.9 };
  const i2 = { type: "block", x: 3, y: 0, label: "Inspector 2", glyph: "part", tint: "blue", s: 0.9 };
  const i3 = { type: "block", x: 15, y: 0, label: "Inspector 3", glyph: "name", tint: "violet", s: 0.9 };
  const ans = { type: "device", x: 27, y: 0, label: "The answer", screen: "green" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone, dy: e === i2 || e === i3 ? -22 : 0 }] });
  const note = (lines, title) => ({ type: "panel", x: 3, y: 0, dx: -70, dy: -196, title: title || "the notes", lines });
  const a = L("pile", "i1"), b = L("i1", "i2", { label: "edge notes" }), c = L("i2", "i3", { label: "shape notes" }), d = L("i3", "ans");
  const line = (t1, t2, t3, ta, lines, title, flows) => ({
    ents: { team, pile, i1: t1 ? tag(i1, t1[0], t1[1]) : i1, i2: t2 ? tag(i2, t2[0], t2[1]) : i2, i3: t3 ? tag(i3, t3[0], t3[1]) : i3, ans: ta ? tag(ans, ta[0], ta[1]) : ans, note: note(lines, title) },
    links: { a, b, c, d },
    flows: flows || [{ route: ["a", "b", "c", "d"], rate: 0.5, speed: 70 }],
  });
  return {
    title: "One photo down the line of inspectors",
    summary: "The shop's photos will not fit in a table, and nobody can write the columns by hand. Follow one photo down a line of three inspectors that work the columns out for themselves.",
    plain: "the shop has four thousand product photos and nobody to label them. A model that learns from a table is tried first and fails, because a photo moved two squares sideways is a different row. Hand-made columns fix that, but only for drawings this simple. This walk then sends one photo down a line of three inspectors, each reading the notes of the one before, and shows what each one writes down.",
    reallife: "A factory line that checks parcels. The first worker only feels for corners. The second reads those notes and decides box, tube or bag. The third reads that and writes the product name. No worker sees the whole job, and nobody gave them a rule book: they learned their part by being corrected.",
    startby: "Press Next to follow one photo from the pile to an answer. Arrow keys work too.",
    terms: [
      ["pixel", "one small square of a photo; these photos are 10 squares by 10, each inked or blank"],
      ["row", "one line of a table: one example, with a value in every column"],
      ["feature", "a measured property that helps to tell examples apart, such as how many edges a photo has"],
      ["edge", "a place where an inked square sits next to a blank one"],
      ["layer", "one inspector: a row of small adding machines that all read the same notes"],
      ["neural network", "the whole line of layers, each passing its notes to the next"],
      ["weight", "one adjustable number inside a layer; an inspector's habits are its weights"],
      ["deep", "having many layers one after another"],
      ["labelled example", "a photo together with the right answer for it"],
      ["GPU", "graphics processing unit: a chip that does thousands of small sums at once"],
    ],
    metrics: [{ k: "cols", label: "Who chooses what to look at" }, { k: "nudge", label: "Right on 75 nudged photos" }, { k: "ans", label: "The line's answer" }],
    legend: [{ kind: "req", label: "a photo and its notes moving forward" }, { kind: "bad", label: "a wrong match" }, { kind: "write", label: "a hand-made column" }],
    goals: [
      { text: "Why a photo will not fit in a table", step: 2 },
      { text: "What a feature is, and why hand-made ones run out", step: 3 },
      { text: "What each layer in the line writes down", step: 6 },
      { text: "What learning its own features costs", step: 8 },
    ],
    steps: [
      {
        short: "The pile", chapter: "problem", title: "Four thousand photos and three people",
        body: ["The shop sells shoes, shirts and bags. Suppliers and customers send photos faster than the team of three can sort them, and four thousand are waiting without a label.", "The team already has a model that learns from tables of orders. The obvious first move is to give it the photos."],
        metrics: { cols: "nobody yet", nudge: "not tried", ans: null },
        scene: { ents: { team, pile: tag(pile, "no labels", "amber") }, links: { t: L("team", "pile", { style: "dashed", label: "sort by hand?" }) }, flows: [] },
      },
      {
        short: "As a table", chapter: "problem", title: "A photo as a row in a table",
        body: ["A photo of 10 squares by 10 becomes a row with 100 columns, one per square. The model stores one tidy photo of each product and names a new photo after the stored one it agrees with on most squares.", "Now the shirt arrives two squares to the right. It agrees with the stored shoe on 77 squares and with the stored shirt on only 72, so the model calls a shirt a shoe. Across 75 nudged photos it is right on 37."],
        callout: { kind: "warn", text: "To a table, the same shirt two squares to the right is a different row. Position is not what a product is." },
        changes: ["+ 100 columns, one per square", "- Right on only 37 of 75 nudged photos"],
        metrics: { cols: "nobody: raw squares", nudge: { v: "37 of 75", tone: "red" }, ans: { v: "shirt called a shoe", tone: "red" } },
        scene: { ents: { team, pile, table: tag(table, "100 columns", "amber"), ans: tag(ans, "shoe (it was a shirt)", "red"), note: note(["nudged shirt against:", "stored shoe    77 of 100", "stored shirt   72 of 100", "stored bag     74 of 100", "= it says shoe"], "squares that agree") }, links: { a: L("pile", "table"), d: L("table", "ans") }, flows: [{ route: ["a", "d"], kind: "bad", rate: 0.5, speed: 70 }] },
      },
      {
        short: "By hand", chapter: "technique", title: "Columns made by hand",
        body: ["Someone on the team invents three better columns: how much ink, how many upright edges, how many flat edges. Those are features. The shoe scores 19, 60 and 72, the shirt 28, 84 and 72, the bag 30, 72 and 72.", "The tallies do not change when the product moves, so the same model is now right on 75 of 75. But a person had to think of them, and they only work because these drawings are so simple."],
        callout: { kind: "idea", text: "Good features make the problem easy. For real photos, speech and text, nobody knows how to write them down." },
        changes: ["+ Three hand-made features", "~ Right on nudged photos: 37 to 75 of 75", "- A person has to invent every feature"],
        metrics: { cols: { v: "a person, by hand", tone: "amber" }, nudge: { v: "75 of 75", tone: "green" }, ans: "shirt" },
        scene: { ents: { team, pile, table: tag(table, "3 columns", "green"), ans: tag(ans, "shirt", "green"), note: note(["         ink  upright  flat", "shoe      19     60     72", "shirt     28     84     72", "bag       30     72     72"], "three tallies") }, links: { t: L("team", "table", { style: "dashed", label: "invents the columns" }), a: L("pile", "table"), d: L("table", "ans") }, flows: [{ route: ["t"], kind: "write", rate: 0.3 }, { route: ["a", "d"], rate: 0.5, speed: 70 }] },
      },
      {
        short: "Edges", chapter: "technique", title: "The first inspector notices edges",
        body: ["Replace the person with a line of inspectors. The first slides a small window across the photo and asks one question at every position: is there an edge here, a dark square beside a light one?", "It writes its answers as a new picture the same shape as the photo. For the shoe, the upright edges add up to 60 and the flat ones to 72: the same tallies the person invented, found by sliding one small pattern."],
        changes: ["+ Inspector 1: a small window slid across the photo"],
        metrics: { cols: "the first layer", nudge: "75 of 75", ans: null },
        scene: line(["edges found", "green"], null, null, null, ["# the shoe", "upright edges   60", "flat edges      72"], "inspector 1 writes", [{ route: ["a"], rate: 0.5, speed: 70 }]),
      },
      {
        short: "Shapes", chapter: "technique", title: "The second inspector reads the edge notes",
        body: ["The second inspector never sees the photo. It reads only the edge notes and looks for combinations: two long flat edges close together make a sole, two upright edges with a gap make a strap.", "This is the whole reason for depth. Each layer works on something simpler than the raw photo, because the layer before has already tidied it."],
        callout: { kind: "idea", text: "A deep network does not solve one hard problem. It solves several easy ones in a row." },
        changes: ["+ Inspector 2: reads edge notes, writes shape notes"],
        metrics: { cols: "the first two layers", nudge: "75 of 75", ans: null },
        scene: line(["edges", "muted"], ["shapes found", "green"], null, null, ["two flat edges, close    a sole", "upright pair, a gap      a strap", "wide top, narrow body    a collar"], "inspector 2 writes", [{ route: ["a", "b"], rate: 0.5, speed: 70 }]),
      },
      {
        short: "A name", chapter: "solution", title: "The last inspector names the product",
        body: ["The third inspector reads the shape notes and gives one number between 0 and 1 for each product. For this photo it says shoe, 0.7, where a perfect answer would be 1.", "That gap of 0.3 is not a failure. It is the signal the line learns from, and the Blame flows backward tab follows it back down the line sum by sum."],
        changes: ["+ Inspector 3: shape notes in, a name out", "~ Answer 0.7 where 1 was wanted"],
        metrics: { cols: "all three layers", nudge: "75 of 75", ans: { v: "shoe, 0.7 sure", tone: "amber" } },
        scene: line(["edges", "muted"], ["shapes", "muted"], ["a name", "green"], ["shoe · 0.7", "amber"], ["a sole: yes", "a strap: no", "a collar: no", "= shoe, 0.7"], "inspector 3 reads"),
      },
      {
        short: "No rule book", chapter: "insight", title: "Nobody told them what to look for",
        body: ["Nobody programmed the first inspector to find edges. Every inspector starts with random habits, and thousands of corrected answers shape them.", "Train a network on real photos and the first layer nearly always becomes edge and colour detectors, the middle layers textures and parts, the last ones whole objects. The features are learned, which is what the lab's title means."],
        callout: { kind: "tip", text: "Machine learning learns the answer from features. Deep learning learns the features too." },
        metrics: { cols: { v: "the line itself", tone: "green" }, nudge: "75 of 75", ans: "shoe, 0.7 sure" },
        scene: line(["learned: edges", "violet"], ["learned: parts", "violet"], ["learned: names", "violet"], ["shoe · 0.7", "amber"], ["layer 1   edges, colour changes", "layer 2   textures, parts", "layer 3   whole objects", "= nobody wrote these down"], "what real networks learn"),
      },
      {
        short: "The price", chapter: "tradeoff", title: "What learning your own features costs",
        body: ["A line that works out its own features needs far more corrected examples than three hand-made tallies did: thousands of labelled photos, not dozens.", "It needs a graphics chip, a GPU, to do the sums in reasonable time. And it cannot explain itself: the tallies were three numbers a person could read, the line is millions of weights."],
        callout: { kind: "warn", text: "If the data already has good columns, as a table of orders does, a simpler model is usually cheaper and just as good." },
        changes: ["- Thousands of labelled examples", "- Hours on a graphics chip", "- Hard to say why it answered"],
        metrics: { cols: "the line itself", nudge: "75 of 75", ans: "shoe, 0.7 sure" },
        scene: line(null, null, null, null, ["labelled photos   thousands", "computer          a graphics chip", "explanation       hard", "= worth it for photos and text"], "the bill", []),
      },
      {
        short: "Recap", chapter: "recap", title: "What to keep",
        body: ["The tabs that follow open the line up: why it needs more than one inspector, how the blame travels back, and what the inspectors built for photos and for sentences do."],
        metrics: { cols: { v: "the line itself", tone: "green" }, nudge: { v: "75 of 75", tone: "green" }, ans: "shoe, 0.7 sure" },
        recap: ["A photo as raw squares fails the moment the product moves: <b>37 of 75</b>.", "Features fix it: <b>75 of 75</b>. Somebody has to supply them.", "A deep network is a <b>line of layers</b>, each reading the notes of the one before.", "The layers <b>learn their own features</b>: edges, then parts, then things.", "The price is <b>data, computing and explanation</b>."],
        scene: line(["edges", "green"], ["parts", "green"], ["names", "green"], ["shoe · 0.7", "amber"], ["raw squares       37 of 75", "hand-made         75 of 75", "learned           75 of 75"], "who chooses the features"),
      },
    ],
  };
})();
