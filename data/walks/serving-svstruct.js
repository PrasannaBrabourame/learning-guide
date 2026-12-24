/* Walkthrough on the Structured output tab: asking for JSON works almost every time; constrained decoding masks
   every illegal token to zero at each position of {"city":"Bristol"}; the grammar fixes the shape, never the
   content; it costs a mask per token and a state machine per schema; and a streamed tool call is safe to act
   on only once the object has closed. */
(window.WALKS = window.WALKS || {})["serving-svstruct"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const model = at(-14, 0, { type: "model", s: 1.2, tint: "violet", label: "The model" });
  const grammar = (state) => at(-14, 12, { type: "chip", glyph: "{ }", s: 1.1, tint: "teal", label: "The grammar, as a state machine", tags: [{ text: "state: " + state, tone: "blue" }] });
  /* the candidates at this position, in a column between the model and the output */
  const cand = (i, tok, ok) => at(-4, -8 + 8 * i, { type: "block", s: 0.9, h: 14, glyph: tok, tint: ok ? "green" : "rose", state: ok ? undefined : "dead", label: tok + (ok ? " → allowed" : " → masked to zero") });
  /* what has been emitted: [text, width, kind] with kind old | new | bad */
  const seg = ([text, w, kind]) => ({ text, w, tint: kind === "bad" ? "red" : kind === "new" ? "green" : "teal", state: kind === "bad" ? "bad" : kind === "new" ? "lit" : undefined });
  const out = (toks) => at(10, -4, { type: "timeline", unit: 1.1, label: "Emitted so far", segs: toks.map(seg) });
  const OBJ = [["{", 1], ['"', 1], ["city", 2], ['"', 1], [":", 1], ['"', 1], ["Bristol", 2.8], ['"', 1], ["}", 1]];
  const upTo = (n) => OBJ.slice(0, n).map((t, i) => [t[0], t[1], i === n - 1 ? "new" : "old"]);
  const prog = (text, tone) => at(18, 8, { type: "device", s: 1, label: "Your program", tags: text ? [{ text, tone }] : undefined });
  const schemas = at(-4, 22, { type: "doc", pile: 4, s: 1.2, label: "Hundreds of one-off schemas" });
  const draft = at(-16, -14, { type: "chip", glyph: "draft", s: 1, tint: "sand", label: "Draft model" });
  const TOOL = [["thinking", 2.8, "violet"], ["issue_refund", 4, "teal"], ["order 4471", 3.4, "teal"], ["amount:", 2.5, "teal"], ["250", 1.2, "teal"], ["}}", 1, "green"]];
  const tool = (n, tag) => at(2, 6, { type: "timeline", unit: 1, label: "The tool call, as it arrives", tags: tag ? [tag] : undefined,
    segs: TOOL.slice(0, n).map(([text, w, tint], i) => ({ text, w, tint, state: i === n - 1 ? "lit" : undefined })) });
  const pay = (tags) => at(19, -6, { type: "db", s: 1.2, glyph: "£", tint: "amber", label: "Payments system", tags });
  const parser = at(11, -3, { type: "chip", glyph: "parse", s: 1, tint: "blue", label: "Tool parser", tags: [{ text: "waits for the closing brace", tone: "green" }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const red = (to) => L("grammar", to, { style: "red", heads: "end" });
  /* the JSON scene at one position: which candidate is allowed, which are masked */
  const position = (p, state, cands, n, progTag) => {
    p.ents.grammar = grammar(state); delete p.ents.c2;
    cands.forEach(([tok, ok], i) => { p.ents["c" + i] = cand(i, tok, ok); });
    p.ents.out = out(upTo(n));
    if (progTag) p.ents.prog = prog(progTag[0], progTag[1]);
    const chosen = cands.findIndex(([, ok]) => ok);
    p.links = { co: L("c" + chosen, "out"), op: L("out", "prog") };
    cands.forEach(([, ok], i) => { if (!ok) p.links["g" + i] = red("c" + i); });
    p.flows = [{ route: ["co"], kind: "res", rate: 0.6, speed: 40 }];
    return p;
  };
  return {
    title: "Asking for JSON, or guaranteeing it",
    summary: "Ask a model for JSON and you get it almost every time. Watch the engine mask every illegal token to zero, one position at a time, see what that costs, and learn when software may act on a tool call that is still arriving.",
    plain: "structured output means an answer in a fixed shape a program can read, most often JSON. Asking for it in the prompt works almost every time, and the failures turn up in production. Constrained decoding removes the possibility instead: before each token, the engine forbids every token that would break the shape. The model still chooses the words; it just cannot break the format.",
    reallife: "Asking wedding guests to reply by letter, against a reply card with two boxes to tick. Most letters say yes or no clearly. A few say “probably, if the babysitter turns up”, and only the card makes that impossible.",
    startby: "Press Next to see a model asked politely for JSON, then watch the grammar take over one position at a time. Arrow keys work too.",
    terms: [
      ["structured output", "an answer in a fixed shape that a program can read"],
      ["JSON", "plain text in braces and quotes with named fields; the most common fixed shape"],
      ["schema", "the exact shape you want back, also called a JSON schema"],
      ["prompt", "the instructions and question the model reads before answering"],
      ["token", "a word, a piece of a word, or a symbol such as a brace"],
      ["production", "the live system that real users and programs depend on"],
      ["trailing comma", "a comma after the last field, which breaks JSON"],
      ["brace", "the { and } marks that open and close a JSON object"],
      ["key", "the name of a field in a JSON object, such as city"],
      ["value", "what a field holds, such as a piece of text or a number"],
      ["string", "a piece of text inside quotes"],
      ["constrained decoding", "allowing, at each step, only the tokens the grammar permits; also called guided decoding"],
      ["grammar", "the set of strings that count as valid here"],
      ["state machine", "what the schema compiles into: where you are, and what may come next"],
      ["compile", "turn a description into a form a machine can check quickly"],
      ["mask", "forcing chosen tokens to zero probability before sampling"],
      ["probability", "how likely the model is to pick a given token"],
      ["sampling", "picking the next token at random, weighted by those probabilities"],
      ["unconstrained", "ordinary sampling with nothing forbidden"],
      ["emitted", "written out by the model so far"],
      ["parse", "read text into a structure a program can use"],
      ["cached", "kept after it is first built, so it can be reused"],
      ["speculation", "speeding up decoding by letting a small draft model guess tokens for the real model to check"],
      ["draft model", "a small, fast model that guesses the next few tokens"],
      ["acceptance rate", "the share of the draft model's guesses that are kept"],
      ["tool call", "the model asking for a function to be run, with arguments"],
      ["arguments", "the values a tool call passes on, such as an order number"],
      ["reasoning trace", "thinking the model emits that is not part of the answer"],
      ["tool parser", "the code turning generated text into a call your software can make"],
      ["reasoning parser", "the equivalent for separating thinking from the answer"],
      ["partial", "a fragment that is not yet a complete value"],
      ["idempotent", "safe to repeat, so a retry cannot double the effect"],
      ["retry", "sending the same request again after something failed"],
    ],
    metrics: [{ k: "pos", label: "Position in the object" }, { k: "legal", label: "Legal next tokens" }, { k: "safe", label: "Safe to act on" }],
    legend: [{ kind: "res", label: "a token emitted" }, { kind: "bad", label: "a token or action that should not happen" }],
    goals: [
      { text: "Why asking for JSON is not a guarantee", step: 1 },
      { text: "How masking makes invalid output impossible", step: 2 },
      { text: "Why the grammar fixes the shape, never the content", step: 4 },
      { text: "When software may act on a streamed tool call", step: 7 },
    ],
    steps: [
      {
        short: "Just ask", chapter: "problem", title: "Ask for JSON: it works almost every time",
        body: ["<b>Structured output</b> is an answer in a fixed shape a program can read, most often <b>JSON</b>. The exact shape you want back is the <b>schema</b>.", "Ask for JSON in the prompt and you get it almost every time. Almost. The failures come at whatever rate they come, and you find out in production."],
        table: { head: ["Failure", "What it looks like"], rows: [["An explanation first", "Sure, here: {…}"], ["A trailing comma", "{\"city\": \"Bristol\",}"], ["A missing brace", "{\"city\": \"Bristol\""], ["A made-up field", "a key the schema never declared"]] },
        metrics: { pos: "–", legal: "every token", safe: "–" },
        focus: ["model", "out", "prog"],
        scene: { ents: { model, out: out([["Sure, here:", 4, "bad"], ["{", 1], ['"city"', 2.4], [":", 1], ['"Bristol"', 3.4], [",", 1, "bad"], ["}", 1]]), prog: prog("cannot parse", "red") },
          links: { mo: L("model", "out"), op: L("out", "prog") }, flows: [{ route: ["mo"], kind: "res", rate: 0.6, speed: 40 }, { route: ["op"], kind: "bad", rate: 0.4, speed: 30 }] },
      },
      {
        short: "Mask", chapter: "concept", title: "Constrained decoding: illegal tokens get zero",
        body: ["Before each token, the engine works out which tokens could <b>legally</b> come next, given the <b>grammar</b> and what has been emitted so far.", "Every other token is <b>masked</b> to zero probability. At position 1 only { is legal. The model was about to write a sentence."],
        callout: { kind: "idea", text: "The model still chooses. It just cannot choose something that breaks the schema." },
        changes: ["+ The grammar, as a state machine", "+ Three candidates, two masked to zero", "~ Emitted so far: {"],
        metrics: { pos: "1 of 9", legal: "1", safe: "–" },
        focus: ["grammar", "c0", "c1", "c2"],
        scene: (p) => position(p, "start of object", [["Sure", false], ["{", true], ["Here", false]], 1, ["", ""]),
      },
      {
        short: "Tight spots", chapter: "how", title: "After a key: exactly one legal token",
        body: ["Position 5 comes straight after a key. Exactly one token is legal: the <b>colon</b>. The unconstrained model was about to write prose.", "This is where hand-written prompts most often produce <b>broken JSON</b>. Here nothing else can be represented."],
        changes: ["~ Emitted so far: {\"city\":", "~ Candidates: one allowed, two masked"],
        metrics: { pos: "5 of 9", legal: "1", safe: "–" },
        focus: ["c0", "c1", "c2", "out"],
        scene: (p) => position(p, "after a key", [[":", true], ["is", false], ["=", false]], 5),
      },
      {
        short: "Free spots", chapter: "insight", title: "Inside a string, the model chooses freely",
        body: ["At position 7, inside a value, almost anything is legal. <b>Bristol</b> or London: the model chooses, and the grammar is not doing the thinking.", "So constraining the shape never constrains the <b>content</b>. A perfectly valid object can hold a wrong number."],
        callout: { kind: "warn", text: "Valid against the schema is not the same as correct." },
        changes: ["~ Candidates: both allowed", "~ Emitted so far: {\"city\":\"Bristol"],
        metrics: { pos: "7 of 9", legal: "any string text", safe: "–" },
        focus: ["c0", "c1", "grammar"],
        scene: (p) => position(p, "inside a value", [["Bristol", true], ["London", true]], 7),
      },
      {
        short: "Last trap", chapter: "solution", title: "The last trap: nowhere to put an explanation",
        body: ["At the end, an unconstrained model very often adds an explanation after the object. Here the grammar has <b>nowhere to put one</b>.", "So invalid output is not unlikely. It is <b>unrepresentable</b>, and your program can parse the answer every time."],
        changes: ["~ Emitted so far: the whole object", "~ Your program: cannot parse → parses"],
        metrics: { pos: "9 of 9", legal: "2", safe: "–" },
        focus: ["c2", "out", "prog"],
        scene: (p) => { position(p, "object may close", [["}", true], [",", true], ["Hope", false]], 9, ["parses, every time", "green"]);
          p.flows.push({ route: ["op"], kind: "res", rate: 0.4, speed: 30 }); return p; },
      },
      {
        short: "The cost", chapter: "tradeoff", title: "What it costs",
        body: ["The mask is computed <b>for every token</b>: real work. And each schema compiles into a <b>state machine</b> that has to be built and cached.", "That is paid once per distinct schema, so hundreds of one-off schemas behave very differently from one reused one. It also hurts <b>speculation</b>."],
        pair: [{ title: "One reused schema", text: "Built once, cached, then cheap." }, { title: "Hundreds of one-off schemas", text: "A new build for each one.", tone: "amber" }],
        callout: { kind: "warn", text: "A draft model's forbidden guesses are rejected, so acceptance rates fall on heavily constrained output. Two good features that partly cancel." },
        changes: ["+ Hundreds of schemas, each compiled", "+ A draft model whose guess is masked"],
        metrics: { pos: "9 of 9", legal: "2", safe: "–" },
        focus: ["schemas", "grammar", "draft", "c2"],
        scene: (p) => { p.ents.schemas = schemas; p.ents.draft = draft; p.links.sg = L("schemas", "grammar", { label: "compiled, then cached" }); p.links.dc = L("draft", "c2");
          p.flows = [{ route: ["dc"], kind: "bad", label: "rejected", rate: 0.5, speed: 30 }, { route: ["sg"], kind: "write", rate: 0.5, speed: 30 }]; return p; },
      },
      {
        short: "Too early", chapter: "problem", title: "A streamed tool call: do not act early",
        body: ["Now the answer is a <b>tool call</b>, a refund, arriving in pieces. While the model is still in its <b>reasoning trace</b>, acting is acting on a thought.", "Once \"amount\" has arrived but not its number, acting issues a refund with whatever came: <b>possibly £2, possibly £25</b>."],
        changes: ["- The JSON example", "+ A refund tool call, still arriving", "+ An action taken too early"],
        metrics: { pos: "–", legal: "–", safe: { v: "no", tone: "red" } },
        focus: ["tool", "pay"],
        scene: (p) => { p.ents = { model, tool: tool(4, { text: "the number has not arrived", tone: "red" }), pay: pay([{ text: "a refund with no amount", tone: "red" }]) };
          p.links = { mt: L("model", "tool"), tp: L("tool", "pay", { label: "act on it now" }) };
          p.flows = [{ route: ["mt"], kind: "res", rate: 0.6, speed: 40 }, { route: ["tp"], kind: "bad", label: "£2? £25?", rate: 0.4, speed: 30 }]; return p; },
      },
      {
        short: "Wait", chapter: "solution", title: "Act only on the closed object",
        body: ["Software must wait for a <b>complete, parsed</b> object. At the closing brace it is safe: a refund of £250 on order 4471, correct.", "Build in two more things. Make the refund <b>idempotent</b>, so a retry cannot pay twice. And separate the reasoning in your parser, not by markers a user can type."],
        callout: { kind: "idea", text: "Streaming is for showing a human progress. Software has to wait for the whole structure." },
        changes: ["~ The tool call: closed", "+ A tool parser that waits for it", "~ Safe to act on: no → yes"],
        metrics: { pos: "–", legal: "–", safe: { v: "yes", tone: "green" } },
        focus: ["tool", "parser", "pay"],
        scene: (p) => { p.ents.tool = tool(6, { text: "closed: safe to act", tone: "green" }); p.ents.parser = parser; p.ents.pay = pay([{ text: "issued once, even on a retry", tone: "green" }]);
          p.links = { mt: L("model", "tool"), tq: L("tool", "parser"), qp: L("parser", "pay") };
          p.flows = [{ route: ["mt"], kind: "res", rate: 0.6, speed: 40 }, { route: ["tq", "qp"], kind: "res", label: "£250, order 4471", rate: 0.35, speed: 30 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Asking for <b>JSON</b> in the prompt works almost every time. The failures show up in production.", "<b>Constrained decoding</b> masks every illegal token to zero, so invalid output cannot be represented.", "Braces and colons often allow one token. Inside a string the model chooses freely: the grammar fixes the shape, never the <b>content</b>.", "It costs a <b>mask</b> per token and a <b>state machine</b> per schema, and it lowers speculation's acceptance rate.", "Act on a streamed <b>tool call</b> only once the object closes, and make the action idempotent."],
        metrics: { pos: "9 of 9", legal: "2", safe: "only once it closes" },
        frame: "all",
        scene: (p) => { p.ents = { model }; return position(p, "object may close", [["}", true], [",", true], ["Hope", false]], 9, ["parses, every time", "green"]); },
      },
    ],
  };
})();
