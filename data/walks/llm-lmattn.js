/* Walkthrough on the Attention tab: the word "it" sends a query back over every earlier word, the matches become
   weights that add up to one, and it takes a blend of the values. One adjective flips where it looks, the mask hides
   later words, every token at once makes a square grid of scores, and many heads each learn their own job. */
(window.WALKS = window.WALKS || {})["llm-lmattn"] = (function () {
  const S1 = ["The", "trophy", "would", "not", "fit", "in", "the", "suitcase", "because", "it", "was", "too", "big"];
  const S2 = ["When", "Maria", "opened", "the", "shop", "she", "found", "the", "ledger", "missing"];
  const W1 = [4, 7, 6, 4, 4, 3, 4, 9, 8, 3, 4, 4, 6], W2 = S2.map((w) => w.length + 1);
  const UNIT = 0.27, SS = 1.3, K = UNIT * SS;
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  const cx = (ws, i) => (sum(ws.slice(0, i)) + ws[i] / 2 - sum(ws) / 2) * K;
  /* the sentence as a strip: the token doing the looking is violet, the ones it leans on are coloured, hidden ones are blank */
  const strip = (words, ws, look, tints, maskAfter, y) => ({
    type: "timeline", x: 0, y: y || 0, s: SS, unit: UNIT,
    segs: words.map((w, i) => Object.assign({ w: ws[i], text: w, tint: i === look ? "violet" : maskAfter != null && i > maskAfter ? "paper" : tints[i] || "slate" }, i === look ? { state: "lit" } : {})),
  });
  const T_IT = { 1: "green", 7: "amber", 4: "sand", 8: "sand" }, T_BIG = { 1: "green", 7: "amber", 9: "teal", 11: "sand" };
  const big = S1, small = S1.slice(0, 12).concat(["small"]);
  const bar = (i, v, tint, extra) => Object.assign({ type: "bar", x: cx(W1, i), y: -3.2, s: 0.9, v, max: 60, h: 50, tint }, extra || {});
  const pct = (t, tone) => [{ text: t, tone: tone || "" }];
  const query = (i, who) => ({ type: "doc", x: cx(W1, i), y: 4.4, s: 1, label: "Query from " + who });
  const sweep = (i) => ({ from: "q", to: [cx(W1, 0) - 0.6, 1.9], via: [[cx(W1, i), 1.9]], style: "dashed" });
  const parts = (list) => list.flatMap(([n, t]) => Array(n).fill(t));
  const blend = (who, list) => ({ type: "cells", x: -3.5, y: 6.5, n: 20, cols: 5, cell: 6, fill: parts(list), label: who + ", after attention", tags: [{ text: "a blend of the values", tone: "muted" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* the grid of every token against every token: blank above the diagonal, the row for "it" picked out */
  const gridFill = [];
  for (let r = 0; r < 13; r++) for (let c = 0; c < 13; c++) gridFill.push(c > r ? null : r === 9 && c === 1 ? { t: "green", state: "lit" } : r === 9 && c === 7 ? { t: "amber", state: "lit" } : r === 9 ? "violet" : "blue");
  /* four heads on the Maria sentence: strong pulls lit, the rest pale, the future blank */
  const HEADS = {
    h1: { x: -10.5, label: "Previous-token head", tag: "one word back, 86%", fn: (r) => ({ [Math.max(0, r - 1)]: r ? 0.86 : 0.09 }) },
    h2: { x: -3.5, label: "Coreference head", tag: "she → Maria, 71%", fn: (r) => (r === 5 ? { 1: 0.71, 4: 0.11, 0: 0.05 } : r === 8 ? { 4: 0.38, 2: 0.19, 1: 0.12 } : { [Math.max(0, r - 1)]: 0.3 }) },
    h3: { x: 3.5, label: "Verb-argument head", tag: "opened → Maria, 52%", fn: (r) => (r === 2 ? { 1: 0.52 } : r === 6 ? { 5: 0.44 } : { [Math.max(0, r - 1)]: 0.25 }) },
    h4: { x: 10.5, label: "Attention-sink head", tag: "first token, 74%", fn: (r) => ({ 0: 0.74 }) },
  };
  const head = (h) => {
    const fill = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { if (c > r) { fill.push(null); continue; } const w = h.fn(r)[c] || 0; fill.push(w >= 0.35 ? { t: "violet", state: "lit" } : "paper"); }
    return { type: "cells", x: h.x, y: 7, n: 100, cols: 10, cell: 4, fill, label: h.label, tags: [{ text: h.tag, tone: "violet", dx: 60, dy: -38 }] };
  };
  return {
    title: "Watch one word work out what it refers to",
    summary: "Follow the word it as it sends a query back over every earlier word, turns the matches into weights and takes a blend. Then change one adjective and watch the answer flip, see why later words are hidden, why long text costs so much, and meet four heads with four different jobs.",
    plain: "every token makes three things from its list of numbers: a request slip, a label for others to match, and something to hand over. It compares its slip with the label on every earlier word, turns the matches into shares that add up to one, and mixes in that much of each word. What comes out is the same token, rewritten in the light of the words it found relevant. This walk follows the word it in one sentence, swaps a single adjective, and then shows the costs and the many copies that run side by side.",
    reallife: "Joining a conversation halfway and hearing \"she said no\". You scan back over what was said, settle mostly on the one name that fits, and fold what you know about that person into the sentence. Nobody told you the rule; you just weigh the earlier words.",
    startby: "Press Next and watch where the word it looks. Arrow keys work too.",
    terms: [
      ["token", "one piece of text from the model's fixed list; here, one word"],
      ["query", "what a token is looking for: its request slip"],
      ["key", "what a token advertises about itself: its spine label"],
      ["value", "what a token hands over when another token matches it: the book"],
      ["score", "how well one token's query matches another token's key"],
      ["softmax", "turns raw scores into weights that add up to one"],
      ["attention weight", "the share of each value that gets mixed in, shown as a percentage"],
      ["blend", "the values mixed together by their weights: the token, rewritten"],
      ["mask", "the rule that stops a token seeing any word after it"],
      ["context", "all the text the model has in front of it at once"],
      ["quadratic", "growing with the square: twice the text, four times the scores"],
      ["head", "one of many attention runs side by side, each with its own smaller query, key and value"],
      ["previous-token head", "a head that nearly always looks one word back"],
      ["coreference", "working out which earlier thing a word refers to"],
      ["verb-argument head", "a head that links a verb to who did the thing"],
      ["attention sink", "a head parking spare weight on the first token, because the weights must add up to one"],
      ["layer", "one of the repeated stages stacked inside the model"],
      ["training", "the long process that set every number in the model by making it predict the next token"],
      ["KV cache", "the stored keys and values for every token so far, so they are not worked out again"],
      ["grouped-query attention", "letting several heads share one set of keys and values, so the KV cache shrinks"],
    ],
    metrics: [{ k: "who", label: "Token looking" }, { k: "pull", label: "Strongest pull" }, { k: "n", label: "Scores worked out" }],
    legend: [{ kind: "req", label: "a query" }, { kind: "msg", label: "a value being mixed in" }],
    goals: [
      { text: "What a query, a key and a value are", step: 1 },
      { text: "How scores become weights, and weights a blend", step: 3 },
      { text: "How one word changes where attention goes", step: 5 },
      { text: "Why later words are hidden and long text is costly", step: 7 },
      { text: "Why a model runs many heads at once", step: 8 },
    ],
    steps: [
      {
        short: "Three things", chapter: "concept", title: "Every token makes a slip, a label and a book",
        body: ["Each token turns its list of numbers into three things. A <b>query</b> is the request it sends out. A <b>key</b> is the label it puts up for others to match.", "A <b>value</b> is what it hands over when matched. Picture a library desk: request slip, spine labels, books."],
        table: { head: ["Part", "At the library desk", "Its job"], rows: [["query", "your request slip", "what this token is looking for"], ["key", "a spine label", "what a token advertises"], ["value", "the book itself", "what it hands over"]] },
        metrics: { who: "it", pull: "–", n: "–" },
        focus: ["sent", "q"],
        scene: { ents: { sent: strip(big, W1, 9, {}), q: query(9, "it") }, links: { qi: L("q", [cx(W1, 9), 1.6]) }, flows: [] },
      },
      {
        short: "Score", chapter: "how", title: "it scores every word before it",
        body: ["The query from <b>it</b> is compared with the key of every earlier word. A close match gives a high score.", "<b>Softmax</b> turns the scores into weights that add up to one. The words after it are blank: it cannot see them yet."],
        table: { head: ["Word", "Weight at it"], rows: [["trophy", "38%"], ["suitcase", "33%"], ["fit", "7%"], ["because", "5%"]] },
        callout: { kind: "idea", text: "At it, the word that decides has not arrived yet. So attention splits between trophy and suitcase." },
        metrics: { who: "it", pull: "trophy, 38%", n: "10" },
        focus: ["sent", "q", "wTro", "wSui"],
        scene: (p) => { p.ents.sent = strip(big, W1, 9, T_IT, 9); delete p.links.qi;
          Object.assign(p.ents, { wTro: bar(1, 38, "green", { ghost: true, tags: pct("38%", "green") }), wSui: bar(7, 33, "amber", { ghost: true, tags: pct("33%", "amber") }), wFit: bar(4, 7, "sand"), wBec: bar(8, 5, "sand") });
          p.links.qs = sweep(9); p.flows = [{ route: ["qs"], kind: "req", label: "query", rate: 0.4, speed: 45 }]; return p; },
      },
      {
        short: "Blend", chapter: "how", title: "Mix in the values by their weights",
        body: ["Each word's <b>value</b> is mixed in by its weight: 38 parts trophy, 33 parts suitcase, a little of the rest.", "The result is <b>it, rewritten</b> by the words it found relevant. That is the whole recipe, below in four moves."],
        table: { head: ["Move", "What it does"], rows: [["score", "compare the query with every key"], ["scale", "divide by the square root of the list length, so scores do not grow with size"], ["softmax", "turn the scores into weights that add up to one"], ["blend", "mix the values by those weights"]] },
        metrics: { who: "it", pull: "trophy, 38%", n: "10" },
        focus: ["sent", "blend", "wTro", "wSui"],
        scene: (p) => { p.ents.blend = blend("it", [[8, "green"], [7, "amber"], [2, "sand"], [3, "paper"]]);
          p.links.vT = L([cx(W1, 1), 1.9], "blend"); p.links.vS = L([cx(W1, 7), 1.9], "blend");
          p.flows = [{ route: ["vT"], kind: "msg", label: "38%", rate: 0.35, speed: 35 }, { route: ["vS"], kind: "msg", label: "33%", rate: 0.35, speed: 35 }]; return p; },
      },
      {
        short: "Big", chapter: "insight", title: "At big, the weights lean on trophy",
        body: ["Now the last word, <b>big</b>, does the looking. Nothing is hidden, and the strongest pull is <b>trophy</b> at 31%.", "Big is a property of the thing that does not fit, so it reaches back to trophy. No rule about trophies or pronouns exists anywhere in the model."],
        table: { head: ["Word", "Weight at big"], rows: [["trophy", "31%"], ["suitcase", "19%"], ["it", "17%"], ["too", "9%"]] },
        metrics: { who: "big", pull: "trophy, 31%", n: "13" },
        focus: ["sent", "q", "wTro", "wSui"],
        scene: (p) => { p.ents.sent = strip(big, W1, 12, T_BIG); delete p.ents.wFit; delete p.ents.wBec;
          p.ents.q = query(12, "big"); p.links.qs = sweep(12);
          p.ents.wTro = bar(1, 31, "green", { ghost: true, tags: pct("31%", "green") }); p.ents.wSui = bar(7, 19, "amber", { ghost: true, tags: pct("19%", "amber") });
          p.ents.wIt = bar(9, 17, "teal"); p.ents.wToo = bar(11, 9, "sand");
          p.ents.blend = blend("big", [[6, "green"], [4, "amber"], [3, "teal"], [2, "sand"], [5, "paper"]]);
          p.flows = [{ route: ["qs"], kind: "req", label: "query", rate: 0.4, speed: 45 }, { route: ["vT"], kind: "msg", label: "31%", rate: 0.35, speed: 35 }, { route: ["vS"], kind: "msg", label: "19%", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Small", chapter: "insight", title: "Change one word and the answer flips",
        body: ["Swap big for <b>small</b>. Now the weights lean on <b>suitcase</b>, at 34%, and trophy drops to 18%.", "The two sentences differ by one adjective, and that adjective looks back at the opposite noun. That is where the model settles what it meant."],
        pair: [{ title: "…too big", text: "trophy 31%, suitcase 19%" }, { title: "…too small", text: "suitcase 34%, trophy 18%", tone: "green" }],
        callout: { kind: "tip", text: "These weights are illustrative. A real model spreads attention over dozens of heads and layers, and no single head is this tidy." },
        metrics: { who: "small", pull: { v: "suitcase, 34%", tone: "amber" }, n: "13" },
        focus: ["sent", "q", "wTro", "wSui"],
        scene: (p) => { p.ents.sent = strip(small, W1, 12, T_BIG); p.ents.q = query(12, "small");
          p.ents.wTro = bar(1, 18, "green", { ghost: true, tags: pct("18%", "green") }); p.ents.wSui = bar(7, 34, "amber", { ghost: true, tags: pct("34%", "amber") });
          p.ents.wIt = bar(9, 16, "teal"); p.ents.wToo = bar(11, 8, "sand");
          p.ents.blend = blend("small", [[4, "green"], [7, "amber"], [3, "teal"], [2, "sand"], [4, "paper"]]);
          p.flows = [{ route: ["qs"], kind: "req", label: "query", rate: 0.4, speed: 45 }, { route: ["vT"], kind: "msg", label: "18%", rate: 0.3, speed: 35 }, { route: ["vS"], kind: "msg", label: "34%", rate: 0.35, speed: 35 }]; return p; },
      },
      {
        short: "Mask", chapter: "concept", title: "No peeking at later words",
        body: ["Go back to <b>trophy</b>, the second word. It can weigh only The and itself: 44% and 56%.", "Every later word is hidden by the <b>mask</b>. Without it, guessing the next word would be trivial, because the answer would be right there in the input."],
        table: { head: ["Word", "Weight at trophy"], rows: [["trophy", "56%"], ["The", "44%"], ["every later word", "hidden"]] },
        metrics: { who: "trophy", pull: "trophy, 56%", n: "2" },
        focus: ["sent", "q", "wThe", "wTro"],
        scene: (p) => { p.ents.sent = strip(big, W1, 1, { 0: "blue" }, 1); p.ents.q = query(1, "trophy"); p.links.qs = sweep(1);
          for (const k of ["wSui", "wIt", "wToo"]) delete p.ents[k]; delete p.links.vS;
          p.ents.wThe = bar(0, 44, "blue", { tags: pct("44%", "blue") }); p.ents.wTro = bar(1, 56, "green", { ghost: true, tags: [{ text: "56%", tone: "green", dx: 14 }] });
          p.ents.blend = blend("trophy", [[11, "green"], [9, "blue"]]);
          p.flows = [{ route: ["qs"], kind: "req", label: "query", rate: 0.4, speed: 30 }, { route: ["vT"], kind: "msg", label: "56%", rate: 0.35, speed: 35 }]; return p; },
      },
      {
        short: "The grid", chapter: "tradeoff", title: "Every word at once makes a square",
        body: ["The model does this for <b>every token at the same time</b>. Thirteen tokens, each scored against thirteen, make a grid of <b>169 scores</b>.", "The mask blanks the half above the diagonal. Double the text and the grid holds four times the scores: the <b>quadratic</b> cost of long context."],
        table: { head: ["Tokens", "Scores in the grid"], rows: [["13", "13 × 13 = 169"], ["26", "26 × 26 = 676, four times as many"]] },
        callout: { kind: "idea", text: "The violet row is it, with trophy and suitcase picked out. Every other row is another word doing the same thing." },
        metrics: { who: "all 13 at once", pull: "–", n: "169" },
        focus: ["sent", "grid"],
        scene: (p) => { p.ents.sent = strip(big, W1, -1, {}); for (const k of ["q", "wThe", "wTro", "blend"]) delete p.ents[k]; p.links = {}; p.flows = [];
          p.ents.grid = { type: "cells", x: -3.5, y: 7.5, n: 169, cols: 13, cell: 4.5, fill: gridFill, label: "Every token scored against every token", tags: [{ text: "13 × 13 = 169 scores", tone: "violet", dy: -54 }] }; return p; },
      },
      {
        short: "Heads", chapter: "technique", title: "Many heads, each with its own job",
        body: ["Attention runs many times side by side. Each copy is a <b>head</b>, with its own smaller query, key and value. Here four heads read <em>When Maria opened the shop she found the ledger missing</em>.", "Nobody assigns the jobs; training does. A model with 32 heads in each of 32 layers has around a thousand. Each keeps its own keys and values, which is why the <b>KV cache</b> grows with heads."],
        table: { head: ["Head", "What it does", "Here"], rows: [["previous-token", "looks one word back", "86% on the word before"], ["coreference", "finds what a word refers to", "she → Maria, 71%"], ["verb-argument", "links a verb to who did it", "opened → Maria, 52%"], ["attention sink", "parks spare weight on the first token", "74% on When"]] },
        callout: { kind: "warn", text: "Trimming old text to fit? Keep the first few tokens. Many heads park spare weight there, and quality falls further than the text removed would explain." },
        metrics: { who: "10 tokens, 4 heads", pull: "–", n: "100 per head" },
        focus: ["h1", "h2", "h3", "h4"],
        scene: (p) => { delete p.ents.grid; p.ents.sent = strip(S2, W2, -1, {}, null, -2.5);
          for (const k in HEADS) p.ents[k] = head(HEADS[k]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Each token makes a <b>query</b>, a <b>key</b> and a <b>value</b>: a slip, a label, a book.", "The query is scored against every earlier key, and <b>softmax</b> turns the scores into weights that add up to one.", "The output is a <b>blend</b> of the values: the token, rewritten by what it found relevant.", "One adjective flips where the weights go: big leans on trophy, small on suitcase.", "The <b>mask</b> hides later words, and the square grid of scores is why long text costs so much.", "Many <b>heads</b> run side by side, each with its own job. Keep the first token when trimming."],
        metrics: { who: "big", pull: "trophy, 31%", n: "13" },
        frame: "all",
        scene: (p) => { for (const k in HEADS) delete p.ents[k];
          p.ents.sent = strip(big, W1, 12, T_BIG); p.ents.q = query(12, "big");
          p.ents.wTro = bar(1, 31, "green", { ghost: true, tags: pct("31%", "green") }); p.ents.wSui = bar(7, 19, "amber", { ghost: true, tags: pct("19%", "amber") });
          p.ents.wIt = bar(9, 17, "teal"); p.ents.wToo = bar(11, 9, "sand");
          p.ents.blend = blend("big", [[6, "green"], [4, "amber"], [3, "teal"], [2, "sand"], [5, "paper"]]);
          p.links = { qs: sweep(12), vT: L([cx(W1, 1), 1.9], "blend"), vS: L([cx(W1, 7), 1.9], "blend") };
          p.flows = [{ route: ["qs"], kind: "req", label: "query", rate: 0.3, speed: 45 }, { route: ["vT"], kind: "msg", rate: 0.3, speed: 35 }, { route: ["vS"], kind: "msg", rate: 0.25, speed: 35 }]; return p; },
      },
    ],
  };
})();
