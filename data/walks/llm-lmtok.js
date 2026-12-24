/* Walkthrough on the Tokenisation tab: a sentence is chopped into pieces by a fixed rule book, the rule book is
   learnt once and then only applied in order, the pieces are what you pay for, the size of the vocabulary is a trade,
   some famous model failures are really chopping, and one more step (the chat template) happens before the chop. */
(window.WALKS = window.WALKS || {})["llm-lmtok"] = (function () {
  const seg = (text, w, i) => ({ w, text, tint: i % 2 ? "teal" : "blue" });
  /* every strip starts at the same left end, under the tokeniser */
  const strip = (segs, unit, label, tags) => ({ type: "timeline", x: -4 + segs.reduce((a, g) => a + g[1], 0) * unit * 1.4 / 2, y: -4, s: 1.4, unit, segs: segs.map((g, i) => seg(g[0], g[1], i)), label, tags });
  const english = strip([["The", 3], ["·quick", 6], ["·brown", 6], ["·fox", 4], ["·jumps", 6], ["·over", 5], ["·the", 4], ["·lazy", 5], ["·dog", 4], [".", 1]], 0.34, "44 characters, 10 tokens", []);
  const chars = strip("the·theatre".split("").map((c) => [c, 1]), 0.95, "11 characters, 11 pieces", [{ text: "before any rule", tone: "muted", dy: -14 }]);
  const merged = strip([["the", 3], ["·", 1], ["the", 3], ["at", 2], ["re", 2]], 0.95, "5 tokens", [{ text: "4 rules fired, 0 pairs counted", tone: "green", dy: -14 }]);
  const straw = strip([["str", 3], ["aw", 2], ["berry", 5]], 1.05, "What the model receives", [{ text: "3 chunks, not 10 letters", tone: "amber", dy: -16 }]);
  const text = { type: "doc", x: -13, y: -4, pile: 1, lines: 4, s: 1.3, label: "Your text" };
  const tok = { type: "block", x: -10, y: -7, s: 1.3, glyph: "cut", tint: "amber", label: "Tokeniser" };
  const rule = (on) => ["1  t + h", "2  th + e", "3  i + n", "4  e + r", "5  a + t", "6  the + a", "7  o + n", "8  r + e"].map((l, i) => (on && [0, 1, 4, 7].includes(i) ? "= " + l + "   fired" : "# " + l));
  const rules = (on) => ({ type: "panel", x: -10, y: -7, dx: -40, dy: -205, title: "The rule book, in order", lines: rule(on) });
  const en = { type: "stack", x: -4, y: -10, n: 10, max: 19, s: 1.2, tint: "blue", label: "English: 10 tokens" };
  const ja = { type: "stack", x: 2, y: -11, n: 19, max: 19, s: 1.2, tint: "rose", label: "Japanese: 19 tokens", tags: [{ text: "same meaning", tone: "muted" }] };
  const vocab = (pile, t) => ({ type: "doc", x: -5, y: -3, pile, lines: 5, s: 1.4, tint: "violet", label: "The vocabulary", tags: [{ text: t, tone: "violet" }] });
  const tamil = (v) => ({ type: "bar", x: -4, y: -10, v, max: 96, h: 60, ghost: true, w: 1.4, tint: "rose", label: "Tamil, two words", tags: [{ text: v + " tokens", tone: v > 40 ? "red" : "green" }] });
  const memory = (v) => ({ type: "bar", x: 2, y: -11, v, max: 4.2, h: 60, ghost: true, w: 1.4, tint: "slate", label: "Table held in memory", tags: [{ text: v + " GB", tone: v > 2 ? "amber" : "muted" }] });
  const msgs = { type: "doc", x: -19, y: 1, pile: 2, lines: 3, s: 1.2, label: "Your messages" };
  const tpl = { type: "block", x: -13, y: -4, s: 1.2, glyph: "<|>", tint: "violet", label: "Chat template", tags: [{ text: "the model's own", tone: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const base = { text, tok, strip: english };
  const links = { a: L("text", "tok"), b: L("tok", [-3.5, -4]) };
  return {
    title: "Chopped into pieces, and you pay by the piece",
    summary: "A sentence goes in as letters and comes out as pieces called tokens. Watch the rule book that does the chopping get applied in order, see the same meaning cost more in another language, weigh a bigger vocabulary against the memory it takes, and meet the step before the chop.",
    plain: "a model never sees letters or whole words. A tokeniser chops your text into pieces from a fixed list, using an ordered rule book that was learnt once and is only ever applied afterwards. Common words are one piece, rare words several. The pieces are what you are billed for and what fills the context window, so the same meaning can cost more in one language than another. This walk chops a sentence, watches the rules fire, prices the result, and shows the step before the chop.",
    reallife: "A phrasebook with common phrases printed in it. Anything in the book is one quick lookup. Anything missing has to be spelled out bit by bit, which takes longer to say and costs more if you are paying by the word.",
    startby: "Press Next and watch the strip of pieces come out of the tokeniser. Arrow keys work too.",
    terms: [
      ["token", "one piece of text from the model's fixed list, often a whole common word or part of a rare one"],
      ["tokeniser", "the part that chops your text into tokens before the model sees it"],
      ["·", "marks a space at the front of a piece; the space belongs to that piece"],
      ["vocabulary", "the fixed list of pieces a model knows, somewhere between 30,000 and 250,000 of them"],
      ["byte", "the smallest unit of stored text; there are exactly 256 of them, so any text can be spelled from them"],
      ["byte-pair encoding", "the way the list is built: start from bytes and keep joining the pair that appears together most often"],
      ["rule book", "the ordered list of joins that building the vocabulary produces; also called the merge table"],
      ["training", "learning from a huge body of text; for the tokeniser it happens once"],
      ["context window", "the most tokens the model can be handed at once"],
      ["embedding table", "the table that turns each token into a row of numbers; one row per vocabulary entry"],
      ["output layer", "the last part of the model, which scores every vocabulary entry for each new token"],
      ["parameter", "one stored number the model learned"],
      ["GB", "gigabyte: a thousand million bytes of memory"],
      ["chat template", "the rule that turns a list of messages into one marked-up string the model was trained on"],
      ["special token", "a marker such as the start of a turn, added outside the rule book so typed text cannot fake it"],
    ],
    metrics: [{ k: "tok", label: "Tokens" }, { k: "per", label: "Characters per token" }, { k: "vocab", label: "Vocabulary" }],
    legend: [{ kind: "req", label: "text going in" }, { kind: "write", label: "pieces coming out" }, { kind: "msg", label: "messages" }],
    goals: [
      { text: "Text becomes pieces, and common words are one piece", step: 1 },
      { text: "The rule book is learnt once, then applied in order", step: 3 },
      { text: "Why the same meaning costs more in some languages", step: 4 },
      { text: "What a bigger vocabulary buys and what it costs", step: 6 },
      { text: "Model failures that are really chopping, and the step before it", step: 8 },
    ],
    steps: [
      {
        short: "Chop", chapter: "concept", title: "A sentence becomes ten pieces",
        body: ["You send <em>The quick brown fox jumps over the lazy dog.</em> The <b>tokeniser</b> chops it into pieces from a fixed list. Every word here is common, so each is <b>one token</b>.", "The space in front of a word belongs to that word's piece, shown as a dot: <b>·quick</b>. That is why <em>·the</em> and <em>the</em> are different tokens."],
        table: { head: ["Characters", "Tokens", "Characters per token"], rows: [["44", "10", "4.4"]] },
        callout: { kind: "idea", text: "About four characters a token is the figure most cost estimates assume." },
        metrics: { tok: "10", per: "4.4", vocab: "fixed list" },
        focus: ["tok", "strip"],
        scene: { ents: Object.assign({}, base), links: Object.assign({}, links), flows: [{ route: ["a"], kind: "req", label: "text", rate: 0.4, speed: 40 }, { route: ["b"], kind: "write", rate: 0.9, speed: 50 }] },
      },
      {
        short: "Rule book", chapter: "how", title: "The rule book was learnt once",
        body: ["Where do the pieces come from? Long before your request, a huge body of text was counted once. Start from the 256 <b>bytes</b>, join whichever neighbouring pair appears most often, and repeat until the list is the size wanted. That is <b>byte-pair encoding</b>.", "What comes out is an <b>ordered rule book</b> of joins. Here is the start of one, and a short text before any rule touches it: eleven characters, eleven pieces."],
        changes: ["+ The rule book: eight joins, in the order they were learnt", "~ New text: the theatre, one piece per character"],
        metrics: { tok: "11", per: "1.0", vocab: "fixed list" },
        focus: ["tok", "rules", "strip"],
        scene: (p) => { p.ents.rules = rules(false); p.ents.strip = chars; p.flows = [{ route: ["b"], kind: "write", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "Applied", chapter: "how", title: "Applied in order, nothing counted",
        body: ["Now the rules run over <em>the theatre</em>, first to last. Rule 1 joins t and h, and only then can rule 2 make <b>the</b>. Rules 5 and 8 make <em>at</em> and <em>re</em>. Eleven pieces become <b>5 tokens</b>.", "Nothing is counted here. That is why chopping is fast and why the same text always gives the same tokens. Shuffle the rule book and the same text would come out differently."],
        changes: ["~ 11 pieces → 5 tokens", "+ Rules 1, 2, 5 and 8 fired"],
        callout: { kind: "tip", text: "Counting happens once, when the rule book is built. Every request after that only applies it." },
        metrics: { tok: { v: "5", tone: "green" }, per: "2.2", vocab: "fixed list" },
        focus: ["rules", "strip"],
        scene: (p) => { p.ents.rules = rules(true); p.ents.strip = merged; return p; },
      },
      {
        short: "The bill", chapter: "problem", title: "You pay by the piece",
        body: ["You are billed per token, the context window is measured in tokens, and the time to answer grows with them. So the <b>characters per token</b> matter.", "The same sentence in Japanese comes out as <b>19 tokens</b>, close to one per character, because the list was built mostly from English. Code runs closer to three characters a token. Same meaning, a bigger bill and a fuller window."],
        table: { head: ["Text", "Characters", "Tokens"], rows: [["Ordinary English", "44", "10"], ["A line of code", "37", "13"], ["The same sentence in Japanese", "20", "19"]] },
        metrics: { tok: { v: "10 against 19", tone: "red" }, per: "4.4 against 1.05", vocab: "fixed list" },
        focus: ["strip", "en", "ja"],
        scene: (p) => { delete p.ents.rules; p.ents.strip = english; p.ents.en = en; p.ents.ja = ja; p.flows = []; return p; },
      },
      {
        short: "Small list", chapter: "tradeoff", title: "A small vocabulary: cheap to hold, costly to use",
        body: ["How long the list is gets decided once, before the model is trained. With about <b>32,000</b> entries, two words of Tamil fragment into <b>96 tokens</b>.", "The list is cheap to hold, though. The embedding table and the output layer each need one row per entry: 32,000 × 4,096 × 2 is about 262 million parameters, <b>0.5 GB</b> at two bytes each."],
        metrics: { tok: { v: "Tamil: 96", tone: "red" }, per: "–", vocab: "32,000" },
        focus: ["vocab", "tam", "mem"],
        scene: (p) => { delete p.ents.strip; delete p.links.b; delete p.ents.en; delete p.ents.ja; p.ents.vocab = vocab(1, "32,000 entries"); p.ents.tam = tamil(96); p.ents.mem = memory(0.5); return p; },
      },
      {
        short: "Big list", chapter: "tradeoff", title: "A big vocabulary: cheap to use, costly to hold",
        body: ["At <b>256,000</b> entries the same two words take <b>24 tokens</b>: a longer effective window and a smaller bill.", "But the two tables now hold about 2.1 billion parameters, <b>4.2 GB</b>, in memory for every request whether anyone sends Tamil or not. There is no setting that makes both good."],
        changes: ["~ Vocabulary: 32,000 → 256,000 entries", "~ Tamil: 96 → 24 tokens", "~ Tables: 0.5 → 4.2 GB"],
        callout: { kind: "warn", text: "Whatever the list under-represents fragments for ever. No prompt fixes it, which is a large part of why vocabularies grew." },
        metrics: { tok: { v: "Tamil: 24", tone: "green" }, per: "–", vocab: { v: "256,000", tone: "amber" } },
        focus: ["vocab", "tam", "mem"],
        scene: (p) => { p.ents.vocab = vocab(4, "256,000 entries"); p.ents.tam = tamil(24); p.ents.mem = memory(4.2); return p; },
      },
      {
        short: "Strawberry", chapter: "insight", title: "The letters were never there",
        body: ["Ask how many times r appears in <em>strawberry</em>. The model receives <b>three chunks</b>: str, aw, berry. It never saw ten letters, so it can only remember the answer, not look.", "Long numbers arrive the same way: 4827 comes in as 48 and 27, which is why arithmetic on long numbers goes wrong."],
        table: { head: ["You ask about", "The model receives"], rows: [["the letters in strawberry", "str · aw · berry"], ["4827 + 1195", "48 · 27 · + · 11 · 95"], ["hello against HELLO", "hello against HE · LL · O"]] },
        callout: { kind: "tip", text: "Need character-level work, or sums? Do it in code, or give the model a calculator tool." },
        metrics: { tok: "3", per: "–", vocab: "–" },
        focus: ["strip"],
        scene: (p) => { delete p.ents.vocab; delete p.ents.tam; delete p.ents.mem; p.ents.strip = straw; p.links.b = L("tok", [-3.5, -4]); p.flows = [{ route: ["b"], kind: "write", rate: 0.6, speed: 45 }]; return p; },
      },
      {
        short: "Template", chapter: "how", title: "Before the chop: one marked-up string",
        body: ["You send a list of messages; the model receives <b>one string</b>. The <b>chat template</b> that came with the model wraps each message in markers, then adds one saying it is the assistant's turn.", "The markers are <b>special tokens</b>, added outside the rule book, so a user typing the same characters cannot fake a turn. Use the wrong template and nothing errors. The answers just get worse."],
        table: { head: ["What the model gets", "Tokens", "Knows whose turn"], rows: [["Its own template", "41", "yes"], ["No template, messages joined", "26", "no"], ["No closing your-turn marker", "38", "no"], ["Another model's template", "44", "no"]] },
        metrics: { tok: "41", per: "–", vocab: "–" },
        focus: ["msgs", "tpl", "tok"],
        scene: (p) => { delete p.ents.text; delete p.links.a; p.ents.strip = english; p.ents.msgs = msgs; p.ents.tpl = tpl;
          p.links.m = L("msgs", "tpl"); p.links.t = L("tpl", "tok");
          p.flows = [{ route: ["m"], kind: "msg", label: "2 messages", rate: 0.35, speed: 40 }, { route: ["t"], kind: "req", label: "one string", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Text becomes <b>tokens</b>: common words are one piece, rare ones several.", "The <b>rule book</b> is learnt once and only ever applied, in order.", "You pay, and fill the window, <b>by the token</b>, so other languages and code cost more.", "A <b>bigger vocabulary</b> means fewer tokens and more memory, decided once.", "Odd failures like counting letters are often <b>chopping</b>, not stupidity.", "The <b>chat template</b> marks whose turn it is, before the chop."],
        metrics: { tok: "–", per: "about 4", vocab: "–" },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["m"], kind: "msg", rate: 0.3, speed: 40 }, { route: ["t"], kind: "req", rate: 0.3, speed: 40 }, { route: ["b"], kind: "write", rate: 0.6, speed: 50 }]; return p; },
      },
    ],
  };
})();
