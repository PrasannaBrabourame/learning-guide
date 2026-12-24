/* Walkthrough on the Prefill vs decode tab: one request is two jobs. Prefill reads the whole prompt in one
   pass; decode writes the answer one token at a time, one full read of the weights for each. A pasted
   document flips the shape, and its long prefill stalls everybody else's answer on the same card. */
(window.WALKS = window.WALKS || {})["serving-svphase"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const weights = at(-9, -16, { type: "db", s: 1.3, label: "The model's weights", tint: "violet" });
  const card = at(0, 0, { type: "chip", s: 1.7, glyph: "GPU", label: "The card", tint: "slate" });
  const prompt = (tint) => at(-17, 4, { type: "cells", n: 16, cols: 8, s: 1.15, tint, label: "Your 1,024-token prompt" });
  const doc = at(-17, 4, { type: "doc", pile: 4, s: 1.8, lines: 6, label: "A 16,384-token document" });
  const tok = (i) => ({ w: 1, tint: "teal", text: "t" + i });
  const pre = (w, text) => ({ w, tint: "blue", text });
  const strip = (segs, unit, tags) => at(13, 12, { type: "timeline", unit: unit || 1.2, segs, label: "This request, in time", tags });
  const eight = [1, 2, 3, 4, 5, 6, 7, 8].map(tok);
  const share = (id, v, tint, text) => at(id === "pre" ? 16 : 23, id === "pre" ? -10 : -6, { type: "bar", v, max: 100, h: 44, w: 1.4, ghost: true, tint, label: id === "pre" ? "Time in prefill" : "Time in decode", tags: [{ text, tone: tint === "blue" ? "blue" : "green" }] });
  const others = at(-19, 18, { type: "crowd", n: 3, label: "Others mid-answer" });
  const theirs = (segs) => at(2, 22, { type: "timeline", unit: 1.0, segs, label: "Their answers, in time" });
  const g = () => ({ w: 1, tint: "teal", text: "" });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const links = { in: L("prompt", "card"), w: L("weights", "card"), out: L("card", "strip") };
  const base = { ents: { weights, card: Object.assign({}, card), prompt: prompt("slate") }, links: { in: links.in, w: links.w }, flows: [] };
  const prefillFlows = (label) => [{ route: ["in"], kind: "req", label, rate: 0.35, speed: 42 }, { route: ["w"], kind: "heavy", rate: 0.3, speed: 45 }];
  const decodeFlows = [{ route: ["w"], kind: "heavy", rate: 1.3, speed: 85 }, { route: ["out"], kind: "res", label: "token", rate: 1.1, speed: 60 }];
  return {
    title: "Prefill reads, decode writes: one request, two jobs",
    summary: "Follow one request through the card: the whole prompt read in one pass, then the answer written one token at a time, each token a full read of the weights. Then a pasted document flips the shape and stalls everybody else's answer.",
    plain: "every request is two jobs. Prefill reads your whole prompt in one pass, every token at once, and it is limited by arithmetic. Decode then writes the answer one token at a time, and every token means reading all the model's weights again, so it is limited by memory. In a chat answer nearly all the time is decode. A long pasted document flips that, and when the two share one card, its prefill makes everyone else's answer stall.",
    reallife: "A takeaway order. Reading the whole order slip takes a glance. Cooking it is one dish at a time, and every dish means another trip to the cold store. Most of the wait is the cooking, but a very long slip holds up everyone behind it.",
    startby: "Press Next to read the prompt, then watch the answer appear one token at a time and the two bars split the time. Arrow keys work too.",
    terms: [
      ["prefill", "the model reading the whole prompt in one pass, every token at once, before it writes anything"],
      ["decode", "writing the answer one token at a time, with one full read of the weights for each token"],
      ["token", "a word or a piece of one; models read and write text in tokens"],
      ["prompt", "the text sent to the model: the instructions and the question"],
      ["weights", "the model's numbers, tens of gigabytes of them, read in full on every pass"],
      ["GPU", "graphics processing unit: the chip on the graphics card that runs the model; the card here"],
      ["pass", "one run of the whole model over its input, reading every weight once"],
      ["compute-bound", "limited by how fast the chip can do arithmetic"],
      ["memory-bound", "limited by how fast the weights can be read from memory, not by arithmetic"],
      ["TTFT", "time to first token: how long before anything appears; here it is the prefill"],
      ["TPOT", "time per output token: how fast the answer streams once it starts"],
      ["end to end", "the whole wait, from sending the request to the last token"],
      ["tail latency", "the long waits the unluckiest users see, rather than the typical wait"],
      ["chunked prefill", "cutting a long prompt into pieces and running them between decode steps"],
      ["disaggregation", "running prefill and decode on separate machines"],
      ["stutter", "a visible pause in an answer that is streaming"],
    ],
    metrics: [{ k: "ttft", label: "Time to first token" }, { k: "tpot", label: "Each token after" }, { k: "dec", label: "Share of time in decode" }],
    legend: [{ kind: "req", label: "the prompt going in" }, { kind: "heavy", label: "one full read of the weights" }, { kind: "res", label: "a token coming out" }],
    goals: [
      { text: "The two phases of every request, and what limits each", step: 3 },
      { text: "Why decode is where a chat answer's time goes", step: 4 },
      { text: "Which work is prefill-heavy, and what it wants", step: 5 },
      { text: "How one long prompt stalls everyone else's answer", step: 6 },
    ],
    steps: [
      {
        short: "Two jobs", chapter: "concept", title: "One request, two jobs",
        body: ["A request arrives: a <b>prompt</b> of 1,024 tokens, wanting an answer of 256 tokens. A token is a word or a piece of one.", "Answering it takes two jobs with almost nothing in common. <b>Prefill</b> reads the prompt. <b>Decode</b> writes the answer. They want opposite things from the card."],
        callout: { kind: "idea", text: "Every request is two different workloads glued together. Most systems run both on the same card at the same time." },
        metrics: { ttft: "–", tpot: "–", dec: "–" },
        focus: ["prompt", "card", "weights"],
        scene: base,
      },
      {
        short: "Prefill", chapter: "how", title: "Prefill: the whole prompt in one pass",
        body: ["The card reads all 1,024 prompt tokens <b>at once, in parallel</b>, in one pass over the weights. There is plenty of arithmetic for every byte it fetches.", "So prefill is <b>compute-bound</b>: limited by arithmetic, not by reading. It finishes fast, 56 milliseconds here, and that is the wait before the first token appears."],
        table: { head: ["Prefill", "This request"], rows: [["Prompt tokens", "1,024"], ["Passes over the weights", "1"], ["Limited by", "arithmetic"], ["Time to first token", "56 ms"]] },
        changes: ["+ All 1,024 prompt tokens read together", "+ One pass over the weights: 56 ms"],
        metrics: { ttft: { v: "56 ms", tone: "green" }, tpot: "–", dec: "–" },
        focus: ["prompt", "card", "weights", "strip"],
        scene: (p) => { p.ents.prompt = prompt("blue"); p.ents.card.tags = [{ text: "busy with arithmetic", tone: "blue" }];
          p.ents.strip = strip([pre(3.1, "prefill")]); p.links.out = links.out; p.flows = prefillFlows("1,024 tokens"); return p; },
      },
      {
        short: "Decode", chapter: "how", title: "Decode: one token, one full read",
        body: ["Now the answer, <b>one token at a time</b>. Each step reads every weight in the model to write a single token. Eight tokens, eight full passes.", "The arithmetic for one token is tiny, so the card mostly waits for the weights to arrive. Decode is <b>memory-bound</b>: limited by how fast the weights can be read. 18 milliseconds a token here."],
        callout: { kind: "tip", text: "Each slice costs one full read of the weights. Prefill shares that read across the whole prompt; decode pays it again for every single token." },
        changes: ["+ Eight decode steps, one token each", "~ The card: busy with arithmetic → waiting on memory"],
        metrics: { ttft: { v: "56 ms", tone: "green" }, tpot: "18 ms", dec: "–" },
        focus: ["card", "weights", "strip"],
        scene: (p) => { p.ents.card.tags = [{ text: "waiting on memory", tone: "amber" }];
          p.ents.weights = Object.assign({}, weights, { tags: [{ text: "read in full, every token", tone: "violet" }] });
          p.ents.strip = strip([pre(3.1, "prefill")].concat(eight)); p.flows = decodeFlows; return p; },
      },
      {
        short: "Chat answer", chapter: "insight", title: "A chat answer: nearly all the time is decode",
        body: ["The full answer is 256 tokens at 18 milliseconds each: 4,608 milliseconds of decode against 56 of prefill. <b>99% of the time is decode.</b>", "This is the usual shape for chat. The first token is a small part of the wait; nearly all of it is the <b>serial grind</b> of one token after another."],
        table: { head: ["One chat request", "Time"], rows: [["Prefill, 1,024 tokens", "56 ms"], ["Decode, 256 tokens", "4,608 ms"], ["End to end", "4.66 s"], ["Share in decode", "99%"]] },
        callout: { kind: "tip", text: "The timings are illustrative, for a mid-sized model on one modern card. The ratio between the two phases is the part that transfers." },
        metrics: { ttft: { v: "56 ms", tone: "green" }, tpot: "18 ms", dec: { v: "99%", tone: "amber" } },
        focus: ["pre", "dec", "strip"],
        scene: (p) => { p.ents.weights = weights; p.ents.strip = strip([pre(3.1, "prefill")].concat(eight), 1.2, [{ text: "8 of 256 tokens shown", tone: "muted" }]);
          p.ents.pre = share("pre", 1, "blue", "56 ms"); p.ents.dec = share("dec", 99, "teal", "4,608 ms"); return p; },
      },
      {
        short: "Long prompt", chapter: "tradeoff", title: "A long document flips the shape",
        body: ["Now someone pastes a <b>16,384-token document</b> and wants a 16-token answer: a label, or a short extract. Prefill takes 901 milliseconds; decode takes 288. <b>Prefill dominates.</b>", "Classification, extraction and retrieval-heavy work look like this. The user waits for the first token, and then it is over almost at once."],
        pair: [{ title: "Prefill-heavy work wants", text: "bigger, better-used blocks of arithmetic. It is compute-bound." }, { title: "Decode-heavy work wants", text: "more requests at once and fewer bytes per weight. It is memory-bound." }],
        changes: ["~ Prompt: 1,024 → 16,384 tokens", "~ Answer: 256 → 16 tokens", "~ Time in decode: 99% → 24%"],
        metrics: { ttft: { v: "901 ms", tone: "amber" }, tpot: "18 ms", dec: "24%" },
        focus: ["prompt", "card", "pre", "dec"],
        scene: (p) => { p.ents.prompt = doc; p.ents.card.tags = [{ text: "busy with arithmetic", tone: "blue" }];
          p.ents.strip = strip([pre(9, "prefill: 901 ms"), { w: 2.9, tint: "teal", text: "16 tokens" }]);
          p.ents.pre = share("pre", 76, "blue", "901 ms"); p.ents.dec = share("dec", 24, "teal", "288 ms"); p.flows = prefillFlows("16,384 tokens"); return p; },
      },
      {
        short: "The stall", chapter: "problem", title: "One long prefill stalls everyone else",
        body: ["Other users are mid-answer on the same card when the document arrives. Its prefill holds the card for <b>901 milliseconds in one go</b>.", "During it, every other stream gets <b>no tokens at all</b>. One person pasting a long document puts a visible stutter into everybody else's answer, and that is the root of a great deal of tail latency."],
        callout: { kind: "warn", text: "This is the interference problem. It is a scheduling question, not a model question." },
        changes: ["+ Other users streaming on the same card", "+ A 901 ms gap in every one of their answers"],
        metrics: { ttft: { v: "901 ms", tone: "amber" }, tpot: { v: "stalled", tone: "red" }, dec: "24%" },
        focus: ["others", "theirs", "card", "prompt"],
        scene: (p) => { p.ents.others = others; p.ents.theirs = theirs([g(), g(), g(), { w: 6, tint: "red", text: "no tokens: 901 ms" }, g(), g()]); p.ents.theirs.tags = [{ text: "901 ms with no tokens", tone: "red" }];
          p.links.os = L("card", "others", { style: "red", label: "no tokens", labelTone: "red", labelAt: 0.5 }); p.flows = prefillFlows("16,384 tokens"); return p; },
      },
      {
        short: "The fixes", chapter: "solution", title: "Break the long prompt up, or move it away",
        body: ["<b>Chunked prefill</b> cuts the long prompt into pieces and runs them between decode steps. Other streams keep getting tokens; one long stall becomes short pauses.", "<b>Disaggregation</b> goes further: prefill and decode run on separate machines. Both exist to attack exactly this stall, and each has its own tab in this lab."],
        changes: ["~ One 901 ms stall → small chunks between tokens", "~ Their answers keep streaming"],
        metrics: { ttft: { v: "901 ms", tone: "amber" }, tpot: { v: "streaming", tone: "green" }, dec: "24%" },
        focus: ["others", "theirs", "card"],
        scene: (p) => { const c = () => ({ w: 0.8, tint: "blue", text: "" });
          p.ents.theirs = theirs([g(), c(), g(), c(), g(), c(), g(), c(), g(), c(), g(), c()]); p.ents.theirs.tags = [{ text: "blue: a chunk of the long prompt", tone: "blue" }];
          p.links.os = L("card", "others", { style: "green" });
          p.flows = [{ route: ["in"], kind: "req", label: "one chunk", rate: 0.5, speed: 42 }, { route: ["os"], kind: "res", label: "token", rate: 0.9, speed: 55 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every request is two jobs: <b>prefill</b> reads the whole prompt in one pass, <b>decode</b> writes the answer one token at a time.", "Prefill is <b>compute-bound</b> and quick; its time is the wait for the first token.", "Decode is <b>memory-bound</b>: every token is a full read of the weights, and it is nearly all of a chat answer's time.", "Long prompts with short answers flip the shape, and the two shapes want different things from the hardware.", "On a shared card, one long prefill <b>stalls everyone else</b>. Chunked prefill and disaggregation attack that."],
        metrics: { ttft: "56 to 901 ms", tpot: "18 ms", dec: "24% to 99%" },
        frame: "all",
      },
    ],
  };
})();
