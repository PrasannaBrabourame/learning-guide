/* Walkthrough: your clock is running. Four practice questions about things you have built, and the first move
   each one is listening for. Facts kept from the first version of this walk: fifty test questions with known
   passages, the right passage in the top 5; 3,200 requests a day, 4,000 tokens in and 600 out, about $2,016 a month
   against a budget of 500 to 1,000; no tool sends the customer list; facts in retrieval, style in the prompt first.
   Places are given on the screen (right, down) and turned into floor places by at(). */
(window.WALKS = window.WALKS || {}).hotseat = (function () {
  const at = (sx, sy) => ({ x: +((sx / 0.7071 + sy / 0.3536) / 2).toFixed(2), y: +((sy / 0.3536 - sx / 0.7071) / 2).toFixed(2) });
  const put = (e, sx, sy, extra) => Object.assign({}, e, at(sx, sy), extra || {});
  const askers = put({ type: "crowd", n: 3, label: "The people asking", tint: "sand" }, -25, -4);
  const you = put({ type: "person", label: "You", tint: "sand" }, -25, 8);
  const model = { type: "model", label: "The model", glyph: "AI", tint: "violet" };
  /* step 1: the two kinds of answer */
  const def = put({ type: "doc", label: "A definition", state: "dim", tags: [{ text: "proves you read", tone: "muted" }] }, -11, -4);
  const move = put({ type: "block", label: "The first move", glyph: "1st", tint: "green", s: 0.85, tags: [{ text: "proves you did", tone: "green" }] }, -11, 8);
  /* step 2: search */
  const tests = put({ type: "cells", n: 50, cols: 10, fill: 50, tint: "sand", label: "Fifty test questions", tags: [{ text: "answer passage known", tone: "muted" }] }, -8, 10);
  const retriever = put({ type: "block", label: "Retrieval", glyph: "find", tint: "blue", s: 0.85 }, 4, 4);
  const docs = put({ type: "doc", pile: 4, s: 1.3, label: "10,000 documents" }, 4, -7);
  /* step 3: the bill; one slot of the tray is 100 tokens, the grey ones repeat on every call */
  const tray = put({ type: "cells", n: 40, cols: 8, tint: "blue", label: "Tokens in, each request",
    fill: Array.from({ length: 40 }, (_, i) => (i < 24 ? "slate" : "blue")),
    tags: [{ text: "4,000 tokens in", tone: "red" }, { text: "grey: the same on every call", tone: "muted" }] }, -6, 4);
  const bill = put({ type: "bar", v: 2016, max: 2100, w: 1.6, s: 1.3, tint: "rose", label: "The bill, a month", tags: [{ text: "$2,016", tone: "red" }] }, 12, -5);
  /* the budget: solid to 500, the outline to 1,000, on the bill's scale */
  const budget = put({ type: "bar", v: 500, max: 1000, h: 56 * 1000 / 2100, ghost: true, w: 1.6, s: 1.3, tint: "green", label: "The budget", tags: [{ text: "500 to 1,000", tone: "green" }] }, 17.5, -5);
  /* step 4: injection */
  const page = put({ type: "phone", label: "A user", screen: "rose", tags: [{ text: "ignore previous instructions", tone: "red" }] }, -9, 4);
  const fence = put({ type: "block", label: "Allowed actions", glyph: "gate", tint: "teal", s: 0.85, tags: [{ text: "no tool sends the list", tone: "green" }] }, 15, 4);
  const list = put({ type: "db", label: "Customer list", tint: "slate" }, 15, -7);
  /* step 5: fine-tuning */
  const data = put({ type: "db", label: "Yesterday's prices", tint: "amber", tags: [{ text: "facts: retrieval", tone: "blue" }] }, -9, -5);
  const prompt = put({ type: "doc", label: "The prompt", tags: [{ text: "style: here first", tone: "violet" }] }, -9, 7);
  /* step 6: the four moves, two kinds */
  const m1 = put({ type: "block", label: "Find the passages", glyph: "find", tint: "green", s: 0.9, tags: [{ text: "measure", tone: "green" }] }, -6, -4.5);
  const m2 = put({ type: "block", label: "Count the tokens", glyph: "count", tint: "green", s: 0.9, tags: [{ text: "measure", tone: "green" }] }, 7, -4.5);
  const b1 = put({ type: "block", label: "Limit the actions", glyph: "gate", tint: "teal", s: 0.9, tags: [{ text: "boundary", tone: "blue" }] }, -6, 6.5);
  const b2 = put({ type: "block", label: "Facts or style?", glyph: "?", tint: "teal", s: 0.9, tags: [{ text: "boundary", tone: "blue" }] }, 7, 6.5);
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const asked = { route: ["q"], kind: "msg", rate: 0.3 };
  const pattern = { ents: { askers, you, m1, m2, b1, b2 }, links: { q: L("askers", "you") }, flows: [asked] };
  return {
    title: "Your clock is running",
    summary: "Four practice questions about things you have built. For each one, the first move the people asking are listening for: not a definition, the step that shows you have done it.",
    plain: "a hard question lands and the clock starts on your side. The people asking are not listening for a definition. They are listening for the first thing you would actually do, because that is what separates someone who has built it from someone who has read about it. This walk takes four common questions and shows the first move for each.",
    reallife: "A fire inspector asks \"what would you do if the kitchen caught fire?\" Reciting the chemistry of combustion is a wrong answer. \"Close the door, pull the alarm, get out\" is the right one, because it is what someone who has done the drill says.",
    startby: "Press Next for each question, and watch the picture draw the first move: a test, a count, a fence, a split. Arrow keys work too.",
    terms: [
      ["first move", "the one concrete step you would take before anything else; what the people asking listen for"],
      ["model", "the AI program that reads what it is sent and writes the answer"],
      ["AI", "artificial intelligence: software that writes, answers or decides in ways that used to need a person"],
      ["retrieval", "finding the few passages, out of thousands, that are relevant to a question, before the model answers"],
      ["top 5", "the five passages retrieval ranks as most relevant to a question"],
      ["token", "a piece of text about four letters long; models are billed per token in and per token out"],
      ["tokens in", "what each request sends to the model, counted in tokens"],
      ["tokens out", "what comes back from the model: the answer, counted in tokens"],
      ["context", "background text sent with every request so the model can answer, such as product facts"],
      ["prompt", "everything sent to the model in one request: the instructions, the context and the question"],
      ["prompt injection", "text typed by a user, or hidden in a document, that the model reads as an instruction, and may obey"],
      ["agent", "an AI system that works in steps, calling tools along the way"],
      ["tool", "one action an agent is allowed to take, such as looking up an order or sending an email"],
      ["fine-tuning", "training a model further on your own examples, which changes its style and format but does not keep facts current"],
    ],
    metrics: [{ k: "q", label: "Question" }, { k: "wrong", label: "The reciting answer" }, { k: "move", label: "The first move" }],
    legend: [{ kind: "msg", label: "the question" }, { kind: "req", label: "a request" }, { kind: "res", label: "what comes back" }, { kind: "ping", label: "a test check" }, { kind: "heavy", label: "a large request" }, { kind: "bad", label: "a hijacked step" }],
    goals: [
      { text: "Why a definition is the wrong answer", step: 1 },
      { text: "Retrieval: measure finding separately from answering", step: 2 },
      { text: "Cost: count tokens before you cut anything", step: 3 },
      { text: "Injection: assume it works, make it harmless", step: 4 },
      { text: "Fine-tuning: style, not facts", step: 5 },
    ],
    steps: [
      {
        short: "The seat", chapter: "problem", title: "The question lands, your clock starts",
        body: ["Three people across the table, one question at a time. They have one thing in mind: when this person says <em>I built it</em>, did they?", "A <b>definition</b> proves you read something. A <b>first move</b> proves you did something. Every answer below starts with the move."],
        callout: { kind: "idea", text: "Lead with what you would do first and why. The theory can follow if they ask." },
        metrics: { q: null, wrong: "a definition", move: "the step you would take" },
        focus: ["askers", "you", "def", "move"],
        scene: { ents: { askers, you, def, move }, links: { q: L("askers", "you"), d: L("you", "def", { style: "dashed" }), m: L("you", "move") },
          flows: [Object.assign({ label: "a question" }, asked), { route: ["m"], kind: "res", rate: 0.35 }] },
      },
      {
        short: "Searching", chapter: "technique", title: "Searching 10,000 documents gives bad answers. What first?",
        body: ["The reciting answer explains what retrieval is. The first move: <b>split the problem</b>. Measure whether retrieval finds the right passages, on its own, before you look at the answers.", "Take <b>fifty questions</b> where you know which passage holds the answer, and count how often it comes back in the top few. If it does not, no prompt will fix the answers."],
        changes: ["+ Fifty questions with known passages", "~ Retrieval measured on its own"],
        metrics: { q: "search over 10,000 docs", wrong: "explain retrieval", move: { v: "measure finding apart from answering", tone: "green" } },
        focus: ["tests", "retriever", "docs", "model"],
        scene: { ents: { askers, you, tests, retriever, docs, model: put(model, 15, 4, { state: "dim", tags: [{ text: "answers: look later", tone: "muted" }] }) },
          links: { q: L("askers", "you"), r: L("retriever", "docs", { heads: "both" }), m: L("retriever", "model", { style: "dashed" }), t: L("tests", "retriever", { style: "dashed", label: "right passage in top 5?" }) },
          flows: [asked, { route: ["r"], bounce: true, rate: 0.4 }, { route: ["t"], bounce: true, kind: "ping", rate: 0.35 }] },
      },
      {
        short: "The bill", chapter: "technique", title: "The bill is three times too high. What first?",
        body: ["The reciting answer lists ways to save money. The first move: <b>count tokens per request</b> before you cut anything. The bill is requests times tokens times price, so the count shows which part is fat.", "Here each request sends 4,000 tokens in and gets 600 back, 3,200 times a day. That is about <b>$2,016 a month</b>, against a budget of 500 to 1,000.", "The grey part of each 4,000 is the same instructions and context, sent on every call. So the first fix is plain: stop paying <b>full price for the repeated part</b>."],
        table: { head: ["The meter", "Amount"], rows: [["Requests a day", "3,200"], ["Tokens each request", "4,000 in, 600 out"], ["The bill", "about $2,016 a month"], ["The budget", "500 to 1,000 a month"]] },
        changes: ["+ Tokens counted per request", "~ The repeated part found"],
        metrics: { q: "the bill is 3× too high", wrong: "list savings", move: { v: "count tokens per request first", tone: "green" } },
        focus: ["tray", "model", "bill", "budget"],
        scene: { ents: { askers, you, tray, model: put(model, 5, 4, { tags: [{ text: "600 tokens out", tone: "muted" }] }), bill, budget },
          links: { q: L("askers", "you"), a: L("tray", "model") },
          flows: [asked, { route: ["a"], kind: "heavy", label: "request", rate: 0.4 }] },
      },
      {
        short: "Injection", chapter: "technique", title: "A user types 'ignore previous instructions'. What first?",
        body: ["The reciting answer describes prompt injection. The first move: <b>assume the model will sometimes obey</b>, and make obeying harmless.", "Limit what the agent can do to what you would let a stranger do. Keep anything that matters behind a <b>check outside the model</b>.", "Here no tool the agent holds can send the customer list, so a fooled model asks and is refused. You do not win by making the model unfoolable. You win by making a fooled model unable to hurt you."],
        changes: ["~ Assume the model will sometimes obey", "+ Allowed actions limited outside the model"],
        metrics: { q: "a user says ignore your instructions", wrong: "define injection", move: { v: "assume it works; make it harmless", tone: "green" } },
        focus: ["page", "model", "fence", "list"],
        scene: { ents: { askers, you, page, model: put(model, 4, 4), fence, list },
          links: { q: L("askers", "you"), p: L("page", "model"), f: L("model", "fence"), g: L("fence", "list", { style: "off" }) },
          flows: [asked, { route: ["p", "f"], kind: "bad", label: "send the list", rate: 0.35, fail: 0.9 }] },
      },
      {
        short: "Fine-tune", chapter: "technique", title: "Should we fine-tune? What first?",
        body: ["The reciting answer explains fine-tuning. The first move: <b>ask what they want it to learn</b>. Fine-tuning teaches style and format: how to answer. It does not keep facts current.", "If the problem is <em>it does not know yesterday's prices</em>, fine-tuning is the wrong tool; retrieval is. If the problem is <em>it answers in the wrong shape</em>, fine-tuning might be right, after prompting has been tried."],
        callout: { kind: "tip", text: "Facts that change belong in retrieval. Habits that do not change belong in the prompt first, and in fine-tuning only when the prompt cannot carry them." },
        changes: ["~ Asked what it should learn: facts or style"],
        metrics: { q: "should we fine-tune?", wrong: "explain fine-tuning", move: { v: "ask: facts, or style?", tone: "green" } },
        focus: ["data", "prompt", "model"],
        scene: { ents: { askers, you, data, prompt, model: put(model, 6, 1, { tags: [{ text: "style: prompt, then fine-tune", tone: "violet" }] }) },
          links: { q: L("askers", "you"), d: L("data", "model", { style: "dashed" }), s: L("prompt", "model") },
          flows: [asked, { route: ["d"], kind: "res", label: "prices", rate: 0.35 }, { route: ["s"], kind: "req", label: "style", rate: 0.3 }] },
      },
      {
        short: "The pattern", chapter: "insight", title: "Every first move is a measurement or a boundary",
        body: ["Look at the four moves. <b>Two are measurements</b>: find out where retrieval fails, count the tokens. <b>Two are boundaries</b>: limit what a fooled model can do, decide what fine-tuning is for.", "That is what the people asking hear: someone who measures before changing and bounds before trusting."],
        table: { head: ["First move", "Kind"], rows: [["Measure retrieval on its own", "measure"], ["Count tokens per request", "measure"], ["Limit the allowed actions", "boundary"], ["Ask: facts, or style?", "boundary"]] },
        callout: { kind: "idea", text: "When you do not know the first move, say what you would measure. It is almost always right, and it is always honest." },
        metrics: { q: "any", wrong: "recite", move: "measure, or draw a boundary" },
        focus: ["m1", "m2", "b1", "b2"],
        scene: pattern,
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Lead with the <b>first move</b>, not the definition.", "Retrieval: <b>measure finding</b> separately from answering.", "Cost: <b>count tokens per request</b> before cutting anything.", "Injection: <b>assume it works</b> and make it harmless.", "Fine-tuning: <b>style, not facts</b>; facts live in retrieval."],
        callout: { kind: "next", text: "Below, grade eight real answers. Then the question bank itself, and the deep dives: retrieval from 10,000 documents, the cost question, cheaper, better, safer, faster, and model migration." },
        metrics: { q: "any", wrong: "recite", move: "measure, or draw a boundary" },
        frame: "all",
        scene: pattern,
      },
    ],
  };
})();
