/* Walkthrough on the Reading a spec sheet tab: a new model's five headline numbers, read one at a time against a
   library. Total is every book (memory), active is the few books opened per token (work), the window is the desk,
   the output limit is the notebook, and the speed is how fast the librarian writes. */
(window.WALKS = window.WALKS || {})["llm-lmspec"] = (function () {
  /* the model as 100 squares, each 1%: the spec sheet model lights 5 (5.0% active), a dense one lights all 100 */
  const ACTIVE = [13, 36, 52, 68, 87];
  const lib = (mode, label) => ({ type: "cells", x: -9, y: 1, n: 100, cols: 10, cell: 4, s: 1.2,
    fill: Array.from({ length: 100 }, (_, i) => (mode === "dense" || (mode === "active" && ACTIVE.includes(i)) ? { t: "amber", state: "lit" } : "sand")),
    label });
  const LIB_SHEET = "1.1T parameters: a square is 1%";
  const router = (state) => Object.assign({ type: "chip", x: -1, y: 5.5, s: 0.9, glyph: "pick", tint: "violet", label: "Router" }, state ? { state } : {});
  const work = (v, tone) => ({ type: "bar", x: -5, y: -7, s: 1, v, max: 810, h: 44, ghost: true, tint: "amber", label: "Work per token",
    tags: [{ text: v + " billion sums", tone }] });
  const sheet = (tag) => ({ type: "doc", x: 2, y: 1, s: 1.1, pile: 1, tint: "sand", label: "Spec sheet", tags: [{ text: tag, tone: "muted" }] });
  /* the desk: the 1M token window as 100 squares of 10K tokens each */
  const desk = (mode, tag, tone) => {
    const fill = Array(100).fill(null);
    const docs = mode === "pages" ? 67 : 3;
    for (let i = 0; i < docs; i++) fill[i] = "blue";
    fill[docs] = "teal";
    if (mode === "notebook") { for (let i = 4; i < 16; i++) fill[i] = "amber"; fill[16] = { t: "red", state: "bad" }; }
    return { type: "cells", x: 10, y: 1, n: 100, cols: 10, cell: 4, s: 1.2, fill, label: "1M token desk: a square is 10K",
      tags: [{ text: tag, tone, dy: -40 }] };
  };
  const mix = { type: "cells", x: 6, y: 7, n: 3, cols: 3, cell: 4, s: 1.2, fill: [0, 1, 2].map(() => ({ t: "red", state: "bad" })),
    label: "A 32K desk: 647K over" };
  /* the wait as two lanes of time: 335 seconds is 10 grid units, left edges lined up */
  const S = 1.2, UNIT = 10 / (335 * S), LEFT = -2;
  const lane = (y, segs, tag, tone, dx, dy) => {
    const len = segs.reduce((a, g) => a + g.w, 0) * UNIT * S;
    return { type: "timeline", x: LEFT + len / 2, y, s: S, unit: UNIT, segs, tags: [{ text: tag, tone, dx, dy }] };
  };
  const blocks = (each, a, b, text) => [0, 1, 2, 3].map((i) => Object.assign({ w: each, tint: i % 2 ? b : a }, text ? { text } : {}));
  const longest = () => ({ L1: lane(-11, [{ w: 320, tint: "blue", text: "5.3 min" }], "standard: 5.3 min", "muted", 60, -30),
    L2: lane(-8.8, [{ w: 58.2, tint: "amber", text: "58 s" }], "turbo: 58 s", "amber", 25, 50) });
  const agent = () => ({ L1: lane(-11, blocks(83.75, "blue", "teal", "5 calls"), "standard: 5.6 min", "muted", 60, -30),
    L2: lane(-8.8, blocks(15.23, "amber", "orange"), "turbo: 61 s", "amber", 25, 50) });
  const tokenFlow = [{ route: ["rt"], kind: "msg", label: "token", rate: 0.45, speed: 30 }];
  return {
    title: "Five numbers on one sheet",
    summary: "A new model is announced with five numbers. Read them one at a time against a library: every book it holds, the few it opens per token, the desk, the notebook and the writing speed.",
    plain: "when a model is announced, the headline is a handful of numbers: total parameters, active parameters per token, the context window, the maximum output and the speed. Each answers a different practical question, and none of them says how clever it is. This walk reads them one by one, with a library and its librarian as the picture.",
    reallife: "A huge library with a sharp librarian. The building holds every book, but one question only needs a few opened. Everything to be read must fit on the desk, the reply goes in a notebook with a fixed number of pages, and the librarian writes at a set pace.",
    startby: "Press Next and read the sheet one number at a time. Arrow keys work too.",
    terms: [
      ["spec sheet", "the short list of headline numbers published with a model"],
      ["parameter", "one learned number inside the model; training sets billions of them"],
      ["total parameters", "every learned number in the model, used or not on a given token"],
      ["active parameters", "the ones that actually work on one token"],
      ["T", "trillion: a million million"],
      ["B", "billion: a thousand million"],
      ["M", "million, as in 1M tokens"],
      ["K", "thousand, as in 128K tokens"],
      ["GB", "gigabyte, a thousand million bytes of memory"],
      ["token", "a piece of text about three quarters of a word"],
      ["expert", "one specialist part of a model"],
      ["router", "the small part that picks which experts handle each token"],
      ["pick", "the router's job: choosing the experts for this token"],
      ["mixture of experts", "a model built from many experts where only a few work on each token"],
      ["dense", "a model with no experts, where every parameter works on every token"],
      ["small sums", "the multiply-and-add steps that make up the work: about 2 per active parameter"],
      ["context window", "the most tokens the model can see at once: instructions, documents, chat and the reply so far"],
      ["desk", "this walk's picture of the context window"],
      ["instructions", "the standing text sent before every request, telling the model how to behave"],
      ["turn", "one message in the conversation"],
      ["output limit", "the most tokens one reply may contain, set by whoever runs the model"],
      ["maximum output", "another name for the output limit"],
      ["notebook", "this walk's picture of the output limit"],
      ["cut off", "stopped before the end, also called truncated"],
      ["output speed", "how fast the reply streams out for one conversation once it has started, in tokens a second"],
      ["standard", "the usual hardware: 400 tokens a second here"],
      ["turbo", "the same model run on faster hardware: 2,200 tokens a second here"],
      ["agent", "a program that calls the model many times in a row, using each answer to decide the next step"],
      ["call", "one request to the model and its reply"],
      ["first token", "the moment the reply starts; reading your input comes before it"],
      ["s", "seconds, as in 1.0 s"],
      ["min", "minutes, as in 5.6 min"],
      ["ms", "milliseconds: thousandths of a second"],
    ],
    metrics: [{ k: "mem", label: "Memory to hold it" }, { k: "work", label: "Work per token" }, { k: "desk", label: "On the desk" }, { k: "wait", label: "Wait for the reply" }],
    legend: [{ kind: "msg", label: "a token on its way to its experts" }],
    goals: [
      { text: "What total and active parameters each decide", step: 3 },
      { text: "What has to fit in the context window", step: 4 },
      { text: "Why the output limit is a separate ceiling", step: 6 },
      { text: "When faster output speed really matters", step: 8 },
    ],
    steps: [
      {
        short: "Total", chapter: "problem", title: "Five numbers, five questions",
        body: ["A new model's <b>spec sheet</b> gives five numbers. Each answers a different question, and none of them is how clever it is.", "The first, <b>1.1T total parameters</b>, is every learned number: every book in the library. At one byte each, holding them takes <b>1,100 GB</b> of memory."],
        table: { head: ["Number", "On the sheet", "It answers"], rows: [["total parameters", "1.1T", "memory needed"], ["active per token", "55B", "work per token"], ["context window", "1M tokens", "what fits"], ["maximum output", "128K tokens", "longest reply"], ["output speed", "400+ a second", "how long you wait"]] },
        metrics: { mem: "1,100 GB", work: "–", desk: "–", wait: "–" },
        focus: ["sheet", "lib"],
        scene: { ents: { sheet: sheet("1.1T total"), lib: lib("all", LIB_SHEET) }, links: {}, flows: [] },
      },
      {
        short: "Active", chapter: "concept", title: "Only a few experts work on each token",
        body: ["A small <b>router</b> picks a few specialist parts, the <b>experts</b>, for each token. Here 55B of the 1.1T do the work: <b>5.0%</b>, about 110 billion small sums.", "The next token lights a different few. This design is called a <b>mixture of experts</b>."],
        metrics: { mem: "1,100 GB", work: { v: "110 billion sums", tone: "green" }, desk: "–", wait: "–" },
        focus: ["router", "lib", "K"],
        scene: (s) => { s.ents.sheet = sheet("55B active"); s.ents.lib = lib("active", LIB_SHEET); s.ents.router = router(); s.ents.K = work(110, "amber");
          s.links = { rt: { from: "router", to: "lib" } }; s.flows = tokenFlow; return s; },
      },
      {
        short: "Dense", chapter: "insight", title: "Big to hold, light to run",
        body: ["A <b>dense</b> model has no experts, so every parameter works on every token. Llama 3.1 405B holds 405 GB and does about 810 billion sums a token.", "The 1.1T model holds nearly three times as much, yet does about <b>7.4 times less</b> work per token. <b>Total</b> sets the memory bill; <b>active</b> sets the speed and price."],
        table: { head: ["Model", "Total", "Active share"], rows: [["the spec sheet", "1.1T", "5.0%"], ["DeepSeek-V3", "671B", "5.5%"], ["Mixtral 8x7B", "47B", "28%"], ["Llama 3.1 405B", "405B", "100%, dense"]] },
        metrics: { mem: "405 GB", work: { v: "810 billion sums", tone: "red" }, desk: "–", wait: "–" },
        focus: ["lib", "K"],
        scene: (s) => { s.ents.sheet = sheet("dense: 100% active"); s.ents.lib = lib("dense", "Llama 3.1 405B: every square works"); s.ents.router = router("dead"); s.ents.K = work(810, "red");
          s.flows = []; return s; },
      },
      {
        short: "The desk", chapter: "concept", title: "The context window is the desk",
        body: ["The <b>context window</b> is everything the model sees at once: instructions, documents, the conversation and the reply. 1M tokens is about 750,000 words, roughly ten novels.", "50 pages, 20 turns and a 1,500-word reply come to <b>44K tokens</b>. That is 4% of the desk, with <b>957K</b> to spare."],
        table: { head: ["On the desk", "Tokens"], rows: [["instructions", "2K"], ["50 pages of documents", "34K"], ["20 turns of conversation", "6K"], ["a 1,500-word reply", "2K"]] },
        metrics: { mem: "1,100 GB", work: "110 billion sums", desk: { v: "44K, 4%", tone: "green" }, wait: "–" },
        focus: ["desk", "sheet"],
        scene: (s) => { s.ents.sheet = sheet("1M window"); s.ents.lib = lib("active", LIB_SHEET); s.ents.router = router(); s.ents.K = work(110, "amber");
          s.ents.desk = desk("default", "44K on the desk: 4%", "green"); s.flows = tokenFlow; return s; },
      },
      {
        short: "1,000 pages", chapter: "problem", title: "Will a thousand pages fit?",
        body: ["Pile on <b>1,000 pages</b> and the desk holds about 680K tokens: 68% of the 1M window. It still fits, with 320K to spare.", "A <b>32K window</b> like Mixtral's is three squares. The same pile is 647K tokens over, so the request is refused or the oldest part is <b>cut</b>."],
        metrics: { mem: "1,100 GB", work: "110 billion sums", desk: { v: "680K, 68%", tone: "amber" }, wait: "–" },
        focus: ["desk", "mix"],
        scene: (s) => { s.ents.desk = desk("pages", "1,000 pages: 680K, still fits", "green"); s.ents.mix = mix; return s; },
      },
      {
        short: "Notebook", chapter: "tradeoff", title: "The reply has its own ceiling",
        body: ["The <b>output limit</b> is the longest single reply: 128K tokens, about 96,000 words, one long novel. It sits <b>inside</b> the window, not on top of it.", "Ask for a 200-page manual in one reply, about 130,000 tokens, and it is <b>cut off</b> near the end. The desk has room; the notebook does not."],
        metrics: { mem: "1,100 GB", work: "110 billion sums", desk: { v: "170K, 17%", tone: "amber" }, wait: "–" },
        focus: ["desk", "sheet"],
        scene: (s) => { delete s.ents.mix; s.ents.sheet = sheet("128K max output"); s.ents.desk = desk("notebook", "reply stops at 128K: the end is cut", "red"); return s; },
      },
      {
        short: "Speed", chapter: "how", title: "Seconds for a chat, minutes for a book",
        body: ["<b>Output speed</b> is how fast one reply streams once it starts: 400 tokens a second, or 2,200 on <b>turbo</b>, the same model on faster hardware.", "A 400-token chat answer takes 1.0 s or 182 ms, and you need 80 s to read it. The longest reply, 128K tokens, takes <b>5.3 min</b> against 58 s."],
        table: { head: ["Reply", "Standard", "Turbo"], rows: [["chat answer, 400 tokens", "1.0 s", "182 ms"], ["10-page report", "17 s", "3.0 s"], ["longest reply, 128K", "5.3 min", "58 s"]] },
        metrics: { mem: "1,100 GB", work: "110 billion sums", desk: "44K, 4%", wait: { v: "5.3 min vs 58 s", tone: "amber" } },
        focus: ["L1", "L2"],
        scene: (s) => { s.ents.sheet = sheet("400+ a second"); s.ents.desk = desk("default", "44K on the desk: 4%", "green"); Object.assign(s.ents, longest()); return s; },
      },
      {
        short: "Agents", chapter: "insight", title: "Agents feel every second",
        body: ["An <b>agent</b> calls the model again and again, one call after another. Twenty 10-page reports in a row take <b>5.6 min</b> at standard speed and 61 s on turbo.", "The wait for the <b>first token</b>, while the model reads your input, comes before all this. It is a separate number."],
        metrics: { mem: "1,100 GB", work: "110 billion sums", desk: "44K, 4%", wait: { v: "5.6 min vs 61 s", tone: "amber" } },
        focus: ["L1", "L2"],
        scene: (s) => { Object.assign(s.ents, agent()); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Total</b> parameters set the memory the servers need.", "<b>Active</b> parameters set the work, so the time and price per token.", "The <b>context window</b> decides what fits on the desk, the reply included.", "The <b>output limit</b> caps one reply, inside that window.", "<b>Speed</b> decides the wait; it shows on long replies and agents."],
        metrics: { mem: "1,100 GB", work: "110 billion sums", desk: "44K, 4%", wait: "5.6 min vs 61 s" },
        frame: "all",
        scene: (s) => { s.ents.sheet = sheet("five numbers"); return s; },
      },
    ],
  };
})();
