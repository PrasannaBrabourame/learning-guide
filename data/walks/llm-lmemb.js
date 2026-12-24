/* Walkthrough on the Embeddings & position tab: a token id is only a name; the embedding table turns it into a
   list of numbers, a point in a space where nearness means similar meaning and directions mean something. One point
   per word blurs words like bank, and without position the order of a sentence disappears. */
(window.WALKS = window.WALKS || {})["llm-lmemb"] = (function () {
  const id = { type: "block", x: -17, y: -5, s: 1.15, glyph: "4823", tint: "slate", label: "Token id", tags: [{ text: "just a name", tone: "muted" }] };
  const rowLit = Array.from({ length: 24 }, (_, i) => (i >= 12 && i < 16 ? "green" : "violet"));
  const table = { type: "cells", x: -12, y: -12, n: 24, cols: 4, fill: rowLit, label: "Embedding table", tags: [{ text: "one row per token", tone: "muted" }] };
  const vec = { type: "stack", x: -3, y: -2, n: 8, max: 8, s: 1.2, tint: "teal", label: "4,096 numbers", tags: [{ text: "a description", tone: "green" }] };
  const space = { type: "zone", x: 0, y: -20, w: 16, d: 20, label: "Meaning space", labelAt: "back", tint: "violet" };
  const word = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, s: 0.5, h: 14, tint, label }, extra || {});
  const W = {
    king: word(4, -12, "king", "violet"), queen: word(10, -12, "queen", "violet"),
    prince: word(4, -17, "prince", "violet"), monarch: word(10, -17, "monarch", "violet"),
    man: word(4, -5, "man", "teal"), woman: word(10, -5, "woman", "teal"),
  };
  const river = word(3, -7, "river", "blue"), bank = word(8, -12, "bank", "amber", { s: 0.6 }), money = word(13, -17, "financial", "green");
  const sent = (y, words, pos, tags) => ({ type: "timeline", x: -9, y, s: 1.3, unit: 1.25, segs: words.map((w, i) => ({ w: 1, text: w, tint: pos ? ["blue", "teal", "violet", "amber", "green"][i] : "slate" })), label: words.join(" "), tags });
  const A = ["the", "dog", "bit", "the", "man"], B = ["the", "man", "bit", "the", "dog"];
  const bag = [{ text: "attention sees: bit, dog, man, the, the", tone: "red", dy: -14 }];
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "From a name to a place, and why order has to be added",
    summary: "A token id is only a name. Watch the embedding table turn it into a list of numbers, a point where nearby means similar. See a direction carry meaning, one point blur two senses of bank, and a sentence lose its order until position is added.",
    plain: "after chopping, every token is just a number, and numbers next to each other mean nothing. So the model looks each one up in a table and gets back a long list of numbers instead, a point in a space where words used alike sit close together. Nobody arranges that space; training does. This walk looks a word up, visits its neighbours, follows a direction that means something, finds where one point per word falls short, and shows why the order of words has to be added on top.",
    reallife: "Seating guests at a long table by what they have in common. Nobody writes the rule down, but the people who get on end up together, and where someone sits tells you about them. A guest with two very different circles of friends ends up stuck halfway between both.",
    startby: "Press Next and follow the token from its id to its place in meaning space. Arrow keys work too.",
    terms: [
      ["token", "one piece of text from the model's fixed list"],
      ["token id", "a token's number in that list: a name, with no meaning of its own"],
      ["embedding", "the list of numbers that stands for one token's meaning"],
      ["embedding table", "the table the model looks each token id up in; one row per token, learnt in training"],
      ["meaning space", "a way to picture those lists of numbers as points, where nearby points mean similar words"],
      ["similarity", "how closely two words' lists of numbers point the same way, from 0 to 1"],
      ["training", "the long process that set every number in the model by making it predict the next token"],
      ["attention", "the step where every token looks at the others; on its own it ignores their order"],
      ["position", "where a token sits in the text: first, second, third"],
      ["rotation by position", "turning a token's numbers by an angle set by where it sits, the way most current models add position"],
      ["context window", "the most tokens the model can be handed at once"],
    ],
    metrics: [{ k: "what", label: "What the model holds" }, { k: "near", label: "Nearest word" }, { k: "order", label: "Order visible?" }],
    legend: [{ kind: "req", label: "a lookup" }, { kind: "msg", label: "a direction in meaning" }],
    goals: [
      { text: "Why a token id is looked up, not used as it is", step: 1 },
      { text: "What nearby and a direction mean in meaning space", step: 3 },
      { text: "Where one point per word falls short", step: 4 },
      { text: "Why order disappears, and how position brings it back", step: 6 },
    ],
    steps: [
      {
        short: "A name", chapter: "concept", title: "A token id is a name, not a meaning",
        body: ["After chopping, <em>king</em> is token <b>4823</b>. That number is only a name: 4823 is no more like 4824 than like 90.", "So the model looks it up in the <b>embedding table</b> and gets back a <b>list of numbers</b>, a few thousand long. That list is a description, and where it points is what carries meaning."],
        callout: { kind: "idea", text: "The table is learnt, not designed. Nobody typed in what king means." },
        metrics: { what: "a list of 4,096 numbers", near: "–", order: "–" },
        focus: ["id", "table", "vec"],
        scene: { ents: { id, table, vec }, links: { a: L("id", "table"), b: L("table", "vec") }, flows: [{ route: ["a", "b"], kind: "req", label: "4823", rate: 0.35, speed: 40 }] },
      },
      {
        short: "Neighbours", chapter: "how", title: "Words used alike end up close together",
        body: ["Picture each list of numbers as a point. <b>king</b> lands near <b>queen</b>, monarch and prince, because they turn up in similar sentences.", "Nothing put them there on purpose. Training only ever asked for a better guess at the next token, and placing these words close together made that easier."],
        table: { head: ["Nearest to king", "Similarity"], rows: [["queen", "0.72"], ["monarch", "0.69"], ["prince", "0.66"], ["throne", "0.61"]] },
        metrics: { what: "a point in meaning space", near: "queen, 0.72", order: "–" },
        focus: ["king", "queen", "prince", "monarch"],
        scene: (p) => { p.ents.space = space; Object.assign(p.ents, { king: W.king, queen: W.queen, prince: W.prince, monarch: W.monarch });
          p.links.c = L("vec", "king", { style: "dashed" }); p.flows = [{ route: ["c"], kind: "req", label: "king", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Directions", chapter: "insight", title: "A direction can carry a meaning",
        body: ["The step from <b>man</b> to <b>woman</b> turns out to be roughly the same move as the step from <b>king</b> to <b>queen</b>. The two arrows point the same way.", "So you can travel it on purpose: start at king, take away man, add woman, and the nearest point is queen. Capital-of works the same way."],
        table: { head: ["Start, minus, plus", "Lands nearest", "Similarity"], rows: [["king − man + woman", "queen", "0.68"], ["Paris − France + Japan", "Tokyo", "0.66"]] },
        metrics: { what: "a point in meaning space", near: "queen, 0.68", order: "–" },
        focus: ["king", "queen", "man", "woman"],
        scene: (p) => { p.ents.man = W.man; p.ents.woman = W.woman;
          p.links.kq = L("king", "queen", { style: "green" }); p.links.mw = L("man", "woman", { style: "green" });
          p.flows = [{ route: ["mw"], kind: "msg", label: "+ woman", rate: 0.3, speed: 30 }, { route: ["kq"], kind: "msg", label: "+ woman", rate: 0.3, speed: 30 }]; return p; },
      },
      {
        short: "Bank", chapter: "problem", title: "One point per word blurs two meanings",
        body: ["The table has exactly <b>one row</b> for <em>bank</em>. So the riverbank and the high-street bank are averaged into a single point, stranded between <b>river</b> and <b>financial</b>.", "The table on its own cannot fix that. The attention layers above do, by reshaping each token in the light of its neighbours, until a river bank and a loans bank no longer sit together."],
        table: { head: ["Nearest to bank", "Similarity"], rows: [["river", "0.58"], ["financial", "0.57"], ["shore", "0.54"], ["account", "0.53"]] },
        metrics: { what: "one point, two meanings", near: { v: "river 0.58, financial 0.57", tone: "amber" }, order: "–" },
        focus: ["river", "bank", "money"],
        scene: (p) => { for (const k of ["kq", "mw", "c"]) delete p.links[k]; for (const k of ["king", "queen", "prince", "monarch", "man", "woman"]) delete p.ents[k];
          p.ents.river = river; p.ents.bank = bank; p.ents.money = money;
          p.links.r = L("bank", "river", { style: "dashed", label: "0.58", labelAt: 0.5 }); p.links.f = L("bank", "money", { style: "dashed", label: "0.57", labelAt: 0.5 });
          p.flows = []; return p; },
      },
      {
        short: "Order lost", chapter: "problem", title: "Without position, a sentence is a bag of words",
        body: ["Attention, which comes next, compares every token with every other. Nothing in that sum says <b>which came first</b>.", "So <em>the dog bit the man</em> and <em>the man bit the dog</em> arrive as the <b>same bag</b> of five tokens, and the model cannot prefer either reading."],
        table: { head: ["Pair", "Without position"], rows: [["the dog bit the man / the man bit the dog", "identical"], ["profit before tax / tax before profit", "identical"], ["only she told him / she told him only", "identical"], ["the cat sat / the cat slept", "different words, still different"]] },
        metrics: { what: "a bag of tokens", near: "–", order: { v: "no", tone: "red" } },
        focus: ["s1", "s2"],
        scene: (p) => { for (const k of ["id", "table", "vec"]) delete p.ents[k]; delete p.links.a; delete p.links.b; delete p.links.r; delete p.links.f;
          for (const k of ["river", "bank", "money"]) p.ents[k].state = "dim";
          p.ents.s1 = sent(-12, A, false, bag); p.ents.s2 = sent(-3, B, false, bag); return p; },
      },
      {
        short: "Position", chapter: "solution", title: "Add where each token sits",
        body: ["The fix is to give every token its <b>position</b>. Older models added a fixed pattern to each embedding. Most current ones <b>rotate</b> each token's numbers by an angle set by where it sits.", "Now the two sentences are different inputs. And because rotation makes attention depend on the <b>gap</b> between two tokens, not their exact places, context windows can be stretched after training."],
        changes: ["+ A position for every token", "~ The two sentences: identical → different"],
        callout: { kind: "tip", text: "Position does not teach the model grammar. It is the minimum needed for order to be visible at all." },
        metrics: { what: "a point plus a position", near: "–", order: { v: "yes", tone: "green" } },
        focus: ["s1", "s2"],
        scene: (p) => { p.ents.s1 = sent(-12, A, true, [{ text: "1 the, 2 dog, 3 bit, 4 the, 5 man", tone: "green", dy: -14 }]); p.ents.s2 = sent(-3, B, true, [{ text: "1 the, 2 man, 3 bit, 4 the, 5 dog", tone: "green", dy: -14 }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A token id is a <b>name</b>; the embedding table turns it into a <b>description</b>.", "Words used alike sit <b>close together</b>, and the table learnt that by itself.", "<b>Directions</b> carry meaning: king − man + woman lands near queen.", "One point per word <b>blurs</b> words like bank; attention fixes it later.", "Without <b>position</b> a sentence is a bag; rotation by position brings the order back."],
        metrics: { what: "a point plus a position", near: "–", order: "yes" },
        frame: "all",
        scene: (p) => { for (const k of ["river", "bank", "money"]) delete p.ents[k]; Object.assign(p.ents, W);
          p.links.kq = L("king", "queen", { style: "green" }); p.links.mw = L("man", "woman", { style: "green" });
          p.ents.s1 = Object.assign({}, p.ents.s1, { tags: [] }); p.ents.s2 = Object.assign({}, p.ents.s2, { tags: [] }); return p; },
      },
    ],
  };
})();
