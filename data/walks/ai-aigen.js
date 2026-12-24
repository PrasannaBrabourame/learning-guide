/* Walkthrough on the Generation tab: a writer that has read ten sentences on three shelves writes one word at a time.
   With one word of memory it muddles (3 of 20 copied, 17 made up); with two it is fluent (11 copied, 9 made up) and
   still writes "the steel kettle boils in 4 minutes". The shelves, chances and sentences are the tab's own writer, run as it runs. */
(window.WALKS = window.WALKS || {})["ai-aigen"] = (function () {
  /* the page: one block per word, as wide as the word, its left end held still while it grows */
  const UNIT = 1.3, LEFT = 2, ROW = 6;
  const wid = (t) => 0.5 + 0.26 * t.length;
  function page(words, tints) {
    const segs = words.map((t, i) => ({ w: wid(t), tint: (tints && tints[i]) || "blue", text: t }));
    const len = segs.reduce((a, g) => a + g.w, 0) * UNIT;
    return { type: "timeline", x: LEFT + len / 2, y: ROW, unit: UNIT, segs, label: "The page" };
  }
  /* tints for a sentence: the words it is looking at in amber, a wrong word in red, a copied ending in green */
  const paint = (n, marks) => { const t = new Array(n).fill("blue"); for (const k in marks) for (const i of marks[k]) t[i] = k; return t; };
  const writer = { type: "model", x: -3, y: 0, s: 1.4, label: "The writer", tint: "violet" };
  const shelf = (x, y, pile, label, n) => ({ type: "doc", x, y, s: 1.1, pile, lines: 4, label, tint: "sand", tags: [{ text: n + " sentences", tone: "muted" }] });
  const mugs = shelf(-15, -2, 3, "Mugs shelf", 3), kettles = shelf(-13, -8, 4, "Kettles shelf", 4), lamps = shelf(-11, -14, 3, "Lamps shelf", 3);
  /* a next word it could pick: the bar is its chance, out of 100 */
  const cand = (x, word, pct, tint) => ({ type: "bar", x, y: -4, v: pct, max: 100, h: 40, ghost: true, w: 1.2, tint: tint || "amber", label: word, tags: [{ text: pct + "%", tone: "amber" }] });
  /* twenty sentences, checked against the shelves: green copied, red made up */
  const checked = (copied, label) => ({ type: "cells", x: -7, y: 9, n: 20, cols: 5, s: 1.0, label: "Twenty sentences, checked",
    fill: Array.from({ length: 20 }, (_, i) => (i < copied ? "green" : "red")), tags: [{ text: label, tone: copied > 5 ? "green" : "red", dy: -14 }] });
  /* ten things people say about AI: 4 true, 6 myths */
  const myths = { type: "cells", x: 7, y: -5, n: 10, cols: 5, s: 1.2, label: "Ten things people say", fill: ["green", "green", "green", "green", "red", "red", "red", "red", "red", "red"], tags: [{ text: "4 true, 6 myths", tone: "violet", dy: -14 }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const S1 = ["the", "blue", "mug", "holds"];
  const S3 = ["the", "steel", "kettle", "holds"];
  const S4 = ["the", "steel", "kettle", "holds", "300", "ml", "."];
  const S5 = ["the", "steel", "kettle", "holds", "2", "litres", "."];
  const S6 = ["the", "steel", "kettle", "boils", "in", "4", "minutes", "."];
  const endOf = (words) => [LEFT + words.reduce((a, t) => a + wid(t), 0) * UNIT + 0.6, ROW];
  const write = (words, label) => ({ route: ["w"], kind: "write", label: label || "next word", rate: 0.35, speed: 55, max: 1 });
  const nextTo = (words) => L("writer", endOf(words));
  return {
    title: "A writer that has read ten sentences",
    summary: "The machine that writes is trained on one small task: given the words so far, which word comes next? Watch a writer whose whole library is ten sentences build product notes, and see why fluent and true are not the same thing.",
    plain: "the writer makes something that did not exist before, one word at a time. This one has read ten short product notes on three shelves and counted which word follows which. With one word of memory it writes a muddle. With two it writes notes that sound right, and some of them are false. A real language model works the same way at a far bigger size.",
    reallife: "The suggestion bar above a phone keyboard offers the next word from what you typed before. Keep tapping the middle suggestion and you get a sentence that sounds like you and says something you never said.",
    startby: "Press Next to fill the shelves and start a sentence, watching the words on the page and the bars of chance. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence: any machine doing a job that would take thinking if a person did it"],
      ["the writer", "the fourth kind of AI in this lab: it makes something new, such as a product description, a reply or a picture"],
      ["shelf", "one group of sentences the writer has read"],
      ["sentence", "one product note, such as “the blue mug holds 300 ml.”"],
      ["next word", "the word the writer adds, chosen from the words that followed the same words in its reading"],
      ["memory", "how many of the latest words the writer looks at when choosing; engineers call it the context"],
      ["chance", "how often that word followed, out of all the times those words appeared on the shelves"],
      ["copied", "the finished sentence is on a shelf, word for word"],
      ["made up", "no shelf contains the sentence; the writer built it from pieces that each looked likely"],
      ["ran on", "lost the thread and never reached a full stop"],
      ["hallucination", "the engineers' word for a made-up statement delivered as if it were fact"],
      ["language model", "a program that predicts the next word from the words so far"],
      ["deep learning", "machine learning built from many layers of simple sums, used for photos, sound and language"],
      ["chatbot", "a program you type to and that types back"],
      ["narrow AI", "a machine built or trained for one kind of job; every AI in use today is narrow"],
      ["myth", "something many people believe that is not true"],
      ["ml", "millilitres, a measure of how much a mug holds"],
    ],
    metrics: [{ k: "mem", label: "Memory" }, { k: "copied", label: "Copied" }, { k: "made", label: "Made up" }],
    legend: [{ kind: "write", label: "a word going onto the page" }, { kind: "msg", label: "reading the shelves" }],
    goals: [
      { text: "How a writer builds a sentence, one likely word at a time", step: 3 },
      { text: "Why more memory made it fluent, and not more true", step: 6 },
      { text: "What a real language model has that this one lacks, and what it shares", step: 7 },
      { text: "Why fluent answers lead people into myths about AI", step: 8 },
    ],
    steps: [
      {
        short: "Something new", chapter: "problem", title: "The fourth worker makes something new",
        body: ["The first three workers give an answer: refund or refuse, this route, late or on time. The fourth, <b>the writer</b>, makes something that did not exist before: a product description, a reply to a customer, a picture.", "Underneath, it is trained on one small task repeated billions of times: given the words so far, <b>which word comes next?</b>"],
        callout: { kind: "idea", text: "Do that well enough, on enough text, and what comes out reads like writing." },
        metrics: { mem: null, copied: null, made: null },
        focus: ["writer", "page"],
        scene: { ents: { writer, page: page(S1) }, links: { w: nextTo(S1) }, flows: [write(S1)] },
      },
      {
        short: "Ten sentences", chapter: "concept", title: "Its whole library: ten sentences on three shelves",
        body: ["This writer has read the shop's product notes: <b>ten short sentences</b> on three shelves. Every one of them starts with “the”.", "It <b>counted which word follows which</b>. That table of counts is all it knows."],
        table: { head: ["Shelf", "Sentences", "One of them"], rows: [["Mugs", "3", "the blue mug holds 300 ml."], ["Kettles", "4", "the steel kettle boils in 3 minutes."], ["Lamps", "3", "the desk lamp holds one bulb."]] },
        changes: ["+ Three shelves: 3, 4 and 3 sentences"],
        metrics: { mem: null, copied: null, made: null },
        focus: ["mugs", "kettles", "lamps", "writer"],
        scene: (p) => { Object.assign(p.ents, { mugs, kettles, lamps }); Object.assign(p.links, { a: L("mugs", "writer"), b: L("kettles", "writer"), c: L("lamps", "writer") });
          p.flows = ["a", "b", "c"].map((r) => ({ route: [r], kind: "msg", label: "reading", rate: 0.25, speed: 45, max: 1 })); return p; },
      },
      {
        short: "Next word", chapter: "how", title: "One word of memory: four words could come next",
        body: ["It writes by looking at the <b>last word</b> and picking a word that followed it in its reading.", "After “holds” came 300, 2, 450 and one, once each. So each has a <b>25% chance</b>. It does not know the sentence is about a kettle."],
        table: { head: ["Next word", "Followed “holds” in", "Chance"], rows: [["300", "the blue mug", "25%"], ["2", "the steel kettle", "25%"], ["450", "the tall mug", "25%"], ["one", "the desk lamp", "25%"]] },
        changes: ["+ Four possible next words, 25% each"],
        metrics: { mem: "the last word", copied: null, made: null },
        focus: ["page", "c1", "c2", "c3", "c4"],
        scene: (p) => { p.ents.page = page(S3, paint(4, { amber: [3] })); p.links = { w: nextTo(S3) };
          Object.assign(p.ents, { c1: cand(8, "300", 25), c2: cand(12, "2", 25), c3: cand(16, "450", 25), c4: cand(20, "one", 25) }); p.flows = []; return p; },
      },
      {
        short: "A muddle", chapter: "problem", title: "Twenty sentences with one word of memory: a muddle",
        body: ["It picked 300, and wrote “the steel kettle holds 300 ml.” The shelf says 2 litres. It forgot <b>what it was describing</b> halfway through.", "Twenty sentences: <b>3 copied, 17 made up</b>. Five said only “the dishwasher.” One ran on and never reached a full stop."],
        table: { head: ["It wrote", "Checked"], rows: [["the steel kettle holds 2 litres.", "copied"], ["the dishwasher.", "made up"], ["the steel kettle holds 300 ml.", "made up"]] },
        callout: { kind: "tip", text: "Each pair of neighbouring words is from its reading. The sentence as a whole is not." },
        changes: ["+ 300 ml: from the blue mug", "+ 20 sentences checked: 3 copied"],
        metrics: { mem: "the last word", copied: "3 of 20", made: { v: "17 of 20", tone: "red" } },
        focus: ["writer", "page", "tray"],
        scene: (p) => { p.ents.page = page(S4, paint(7, { red: [4, 5] })); delete p.ents.c1; delete p.ents.c2; delete p.ents.c3; delete p.ents.c4;
          p.ents.tray = checked(3, "3 copied, 17 made up"); p.links = { w: nextTo(S4) }; p.flows = [write(S4, "300")]; return p; },
      },
      {
        short: "Two words", chapter: "solution", title: "Two words of memory: the muddle goes",
        body: ["Now it looks at the <b>last two words</b>. After “kettle holds” only one word ever came: 2. So it writes “the steel kettle holds 2 litres.”, word for word from the shelf.", "Twenty sentences: <b>11 copied, 9 made up</b>. Every one now reads like a real product note."],
        changes: ["~ Memory: one word, then two", "~ Copied: 3, then 11 of 20"],
        metrics: { mem: "the last two words", copied: { v: "11 of 20", tone: "green" }, made: "9 of 20" },
        focus: ["writer", "page", "c2", "tray"],
        scene: (p) => { p.ents.page = page(S5, paint(7, { amber: [2, 3], green: [4, 5, 6] })); p.ents.c2 = cand(12, "2", 100, "green");
          p.ents.c2.tags = [{ text: "100%", tone: "green" }]; p.ents.tray = checked(11, "11 copied, 9 made up"); p.links = { w: nextTo(S5) }; p.flows = [write(S5, "2")]; return p; },
      },
      {
        short: "Fluent, false", chapter: "insight", title: "Fluent, and false",
        body: ["One of the nine made up: “the steel kettle boils in 4 minutes.” The shelf says 3. The 4 belongs to the <b>glass kettle</b>.", "After “boils in”, 3 and 4 each followed once: a 50% chance of the wrong time. More memory made the writing <b>more fluent</b>. It did not make it more true."],
        pair: [{ title: "On the shelf", text: "the steel kettle boils in 3 minutes.", tone: "green" }, { title: "It wrote", text: "the steel kettle boils in 4 minutes.", tone: "red" }],
        callout: { kind: "warn", text: "A fluent mistake is the harder kind to spot. Engineers call a made-up statement delivered as fact a hallucination." },
        changes: ["+ A wrong time, in a sentence that sounds right"],
        metrics: { mem: "the last two words", copied: "11 of 20", made: { v: "9 of 20", tone: "red" } },
        focus: ["writer", "page", "c1", "c2"],
        scene: (p) => { p.ents.page = page(S6, paint(8, { amber: [3, 4], red: [5] })); p.ents.c1 = cand(8, "3", 50, "green"); p.ents.c2 = cand(12, "4", 50, "red");
          p.ents.c2.tags = [{ text: "50%", tone: "red" }]; p.ents.c1.tags = [{ text: "50%", tone: "green" }]; p.links = { w: nextTo(S6) }; p.flows = [write(S6, "4")]; return p; },
      },
      {
        short: "A real one", chapter: "technique", title: "From ten sentences to a real language model",
        body: ["A real <b>language model</b> reads far more than any person could. It looks back over thousands of words, not one or two. It uses <b>deep learning</b> in place of a table of counts.", "Those differences are why it can write an essay. They do not change what it is doing: it writes <b>what is likely</b> to come next, not what is true."],
        table: { head: ["", "This writer", "A real one"], rows: [["Reads", "ten sentences", "far more than any person could"], ["Looks back", "one or two words", "thousands of words"], ["Keeps", "a table of counts", "deep learning"]] },
        callout: { kind: "idea", text: "Most of the time the likely thing is also the true thing, which is why these machines are useful. When it is not, it writes the likely thing in the same confident voice." },
        changes: ["~ Memory: the whole page and far beyond", "~ The shelves: far more reading"],
        metrics: { mem: "thousands of words", copied: null, made: null },
        focus: ["mugs", "lamps", "writer", "page"],
        scene: (p) => { p.ents.page = page(S6, paint(8, { amber: [0, 1, 2, 3, 4, 5, 6, 7] })); delete p.ents.c1; delete p.ents.c2;
          for (const k of ["mugs", "kettles", "lamps"]) { p.ents[k].pile = 4; p.ents[k].tags = [{ text: "far more", tone: "muted" }]; }
          p.ents.writer = Object.assign({}, writer, { s: 1.6 }); p.flows = ["a", "b", "c"].map((r) => ({ route: [r], kind: "msg", label: "reading", rate: 0.25, speed: 45, max: 1 })).concat([write(S6)]); return p; },
      },
      {
        short: "Myths", chapter: "insight", title: "True, or a myth?",
        body: ["Ten things people say about today's AI: <b>4 are true and 6 are myths</b>.", "Most of the myths come from one mistake: hearing <b>fluent sentences</b> and assuming a person-like mind is behind them."],
        table: { head: ["People say", "Verdict"], rows: [["A fluent chatbot must understand, like a person", "myth"], ["It can say something false in the same confident voice", "true"], ["It gets cleverer by itself the more people use it", "myth"], ["Every AI in use today is narrow", "true"]] },
        callout: { kind: "tip", text: "Judge it by checking what it produces, not by how it sounds." },
        changes: ["+ Ten statements: 4 true, 6 myths"],
        metrics: { mem: null, copied: null, made: null },
        focus: ["myths", "writer"],
        scene: (p) => { p.ents.myths = myths; p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The writer is trained on one task: given the words so far, <b>which word comes next</b>.", "This one read <b>ten sentences</b> and counted which word follows which.", "One word of memory: a muddle, <b>3 of 20</b> copied. Two words: fluent, <b>11 of 20</b> copied, and some made-up notes still false.", "A real language model reads far more and looks back thousands of words. It still writes <b>what is likely</b>, not what is true.", "Judge it by <b>checking</b> what it produces, not by how it sounds."],
        callout: { kind: "next", text: "Below, build a sentence one word at a time, then write twenty and check them against the shelves." },
        metrics: { mem: "one, two, then thousands of words", copied: "3, then 11 of 20", made: "17, then 9 of 20" },
        frame: "all",
        scene: (p) => { p.flows = [write(S6)]; return p; },
      },
    ],
  };
})();
