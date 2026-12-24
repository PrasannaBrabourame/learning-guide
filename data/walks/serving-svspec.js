/* Walkthrough on the Speculative decoding tab: the card idles during decode, so a small draft model guesses
   four tokens and the real model checks them all in one pass. The sums at 70% acceptance, the compounding
   that makes far guesses rarely survive, the point where guessing further makes it slower, and the two
   cases where it does not pay: a poorly matched draft, and a card that is already busy. */
(window.WALKS = window.WALKS || {})["serving-svspec"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const weights = at(-5, -18, { type: "db", s: 1.2, label: "The real model's weights", tint: "violet" });
  const real = at(2, -4, { type: "chip", glyph: "real", s: 1.6, label: "The real model", tint: "violet" });
  const draft = at(-19, 4, { type: "chip", glyph: "draft", s: 1.05, label: "Draft model", tint: "teal" });
  const nums = (n) => Array.from({ length: n }, (_, i) => String(i + 1));
  const guesses = (fill, n, tags) => at(-4, 12, { type: "cells", n: n || 4, cols: n || 4, s: 1.6, fill, glyphs: nums(n || 4), tint: "violet", label: "Guesses this round", tags });
  const ok = "green", no = { t: "rose", state: "bad" }, gone = { t: "slate", state: "dim" };
  const t = (i) => ({ w: 1, tint: "blue", text: "t" + i }), k = (i) => ({ w: 1, tint: "green", text: "t" + i });
  const answer = (segs, tags) => at(17, 7, { type: "timeline", unit: 1.3, segs, label: "The answer so far", tags });
  const speed = (v, text, tone) => at(23, -10, { type: "bar", v, max: 3, h: 46, w: 1.5, ghost: true, tint: tone === "red" ? "rose" : "green", label: "Speedup", tags: [{ text, tone }] });
  const surv = (i, v) => at(-14 + i * 6, 11 + i * 2, { type: "bar", v, max: 100, h: 40, w: 1.3, s: 1.15, ghost: true, tint: v >= 50 ? "green" : v >= 30 ? "amber" : "rose", tags: [{ text: "guess " + (i + 1) + ": " + v + "%", tone: v >= 50 ? "green" : v >= 30 ? "amber" : "red" }] });
  const prose = at(-22, 15, { type: "doc", s: 1.4, lines: 6, label: "Open-ended prose", tags: [{ text: "accepts poorly", tone: "red" }] });
  const code = at(-10, 22, { type: "doc", s: 1.4, lines: 4, label: "Code and formatted output", tint: "paper", tags: [{ text: "accepts well", tone: "green" }] });
  const batch = (fill, label, tags) => at(16, 8, { type: "cells", n: 16, cols: 8, s: 1.35, fill, tint: "blue", label, tags });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const links = { w: L("weights", "real"), out: L("real", "answer") };
  const pass = { route: ["w"], kind: "heavy", rate: 0.5, speed: 55 };
  return {
    title: "Guess a few tokens cheaply, then check them all in one pass",
    summary: "The card idles while decode reads the weights. A small draft model guesses four tokens and the real model checks them in one pass. Work out the speedup, watch far guesses rarely survive, find where guessing further makes it slower, and see the two cases where it does not pay.",
    plain: "writing each token means one full read of the model's weights, and during that read most of the card's arithmetic sits idle. So checking several tokens costs about the same as writing one. Speculative decoding lets a small, cheap draft model guess the next few tokens, then the real model checks all the guesses in one pass and keeps the ones that were right. The answer is exactly what the real model would have written. What you risk is guesses thrown away.",
    reallife: "Finishing someone's sentence. Get it right and you have both saved time. Get it wrong and they stop, correct you and carry on, and the guessing was wasted. The further ahead you guess, the less likely every word of it is right.",
    startby: "Press Next to let the draft guess, then watch the real model keep the green guesses and throw out the red ones, and the speedup bar rise and fall. Arrow keys work too.",
    terms: [
      ["speculative decoding", "letting something cheap guess the next few tokens and having the real model check the guesses in one pass"],
      ["draft model", "a small, fast model that proposes the next few tokens"],
      ["real model", "the large model whose answer you want; it checks the guesses, also called the target model"],
      ["token", "a word or a piece of one; models read and write text in tokens"],
      ["decode", "writing the answer one token at a time, with one full read of the weights for each"],
      ["weights", "the model's numbers, tens of gigabytes of them, read in full on every pass"],
      ["pass", "one run of the whole model, reading every weight once"],
      ["card", "the graphics card the model runs on"],
      ["verify", "one pass of the real model checking all the guesses at once"],
      ["acceptance rate", "how often a guessed token is kept"],
      ["rejection", "throwing away a wrong guess and every guess after it"],
      ["speedup", "how many times faster than ordinary decoding, one token per pass; below 1 means slower"],
      ["batch", "the group of requests the card processes together in one pass"],
      ["latency", "how long one user waits for their answer"],
      ["throughput", "how much the card produces per second, across all users"],
      ["endpoint", "the address where a service listens for requests"],
      ["batch size", "how many requests the card works on together in one pass"],
    ],
    metrics: [{ k: "per", label: "Tokens per round" }, { k: "cost", label: "Cost per round, in real passes" }, { k: "sp", label: "Speedup" }],
    legend: [{ kind: "heavy", label: "one full read of the weights" }, { kind: "msg", label: "guesses going to be checked" }, { kind: "res", label: "a token kept" }],
    goals: [
      { text: "Why checking several tokens costs about the same as writing one", step: 1 },
      { text: "How guesses are drafted, checked and kept", step: 3 },
      { text: "Why each further guess is less likely to survive", step: 5 },
      { text: "When it makes things slower instead of faster", step: 8 },
    ],
    steps: [
      {
        short: "Idle card", chapter: "problem", title: "Decode leaves most of the card idle",
        body: ["Ordinary decode writes <b>one token per pass</b>, and every pass reads all the real model's weights. That read is the limit, not the arithmetic, so most of the card sits idle while it happens.", "Which means <b>checking</b> several candidate tokens in one pass would cost almost the same as producing one."],
        callout: { kind: "idea", text: "The arithmetic is spare capacity. Speculative decoding puts it to work." },
        metrics: { per: "1", cost: "1", sp: "1×" },
        focus: ["weights", "real", "answer"],
        scene: { ents: { weights, real: Object.assign({}, real, { tags: [{ text: "arithmetic mostly idle", tone: "amber" }] }), answer: answer([t(1), t(2), t(3)], [{ text: "one pass, one token", tone: "muted" }]) }, links,
          flows: [pass, { route: ["out"], kind: "res", label: "token", rate: 0.5, speed: 50 }] },
      },
      {
        short: "Draft", chapter: "technique", title: "A small draft model guesses ahead",
        body: ["Add a <b>draft model</b>: small and fast. It proposes the next four tokens, one after another, before the real model has written any of them.", "Each guess costs a fraction of a real pass, <b>18%</b> here. Four guesses cost 0.72 of a pass."],
        changes: ["+ A draft model", "+ Four guessed tokens"],
        metrics: { per: "–", cost: "0.72 so far", sp: "–" },
        focus: ["draft", "guesses", "real"],
        scene: (p) => { p.ents.real = real; p.ents.draft = draft; p.ents.guesses = guesses("violet", 4, [{ text: "not checked yet", tone: "violet" }]); p.links.dg = L("draft", "guesses");
          p.flows = [{ route: ["dg"], kind: "msg", label: "guess", rate: 0.9, speed: 45 }]; return p; },
      },
      {
        short: "Verify", chapter: "how", title: "One pass checks all four guesses",
        body: ["The real model <b>checks all four in a single pass</b>. A simple rule keeps the longest run of correct guesses from the start, and rejects everything from the first wrong one onwards.", "Here guesses 1 and 2 were right, so two tokens join the answer from one pass. Guess 3 was wrong, so 3 and 4 are thrown away. <b>Everything kept was free.</b>"],
        callout: { kind: "tip", text: "Not an approximation: with the standard rule the answer follows exactly the same odds as ordinary decoding. You trade nothing in quality; you risk wasted guesses." },
        changes: ["+ Guesses 1 and 2 kept", "- Guesses 3 and 4 thrown away", "~ Two tokens from one real pass"],
        metrics: { per: "2 this round", cost: "1.72", sp: "–" },
        focus: ["guesses", "real", "answer"],
        scene: (p) => { p.ents.guesses = guesses([ok, ok, no, gone], 4, [{ text: "kept 2, threw away 2", tone: "green" }]);
          p.ents.answer = answer([t(1), t(2), t(3), k(4), k(5)], [{ text: "green: two from one pass", tone: "green" }]); p.links.gr = L("guesses", "real", { label: "check all 4", labelAt: 0.5 });
          p.flows = [{ route: ["gr"], kind: "msg", label: "4 guesses", rate: 0.4, speed: 40 }, pass, { route: ["out"], kind: "res", label: "2 tokens", rate: 0.4, speed: 45 }]; return p; },
      },
      {
        short: "The sums", chapter: "how", title: "The sums at 70% acceptance",
        body: ["Say the draft is right <b>70% of the time</b>. With four guesses a round you expect 2.77 tokens per round, for a cost of 1 real pass plus 4 guesses at 18%: 1.72 passes.", "2.77 tokens for 1.72 passes is <b>1.61 times faster</b> than one token per pass."],
        table: { head: ["70% acceptance, 4 guesses", "Per round"], rows: [["Tokens you expect", "2.77"], ["Cost, in real passes", "1.72"], ["Speedup", "1.61×"], ["Best number of guesses here", "3 (1.64×)"]] },
        metrics: { per: "2.77", cost: "1.72", sp: { v: "1.61×", tone: "green" } },
        focus: ["speed", "answer", "real"],
        scene: (p) => { p.ents.speed = speed(1.61, "1.61×", "green"); p.flows = [pass, { route: ["out"], kind: "res", label: "token", rate: 1.0, speed: 55 }]; return p; },
      },
      {
        short: "Compounding", chapter: "insight", title: "Each guess needs every guess before it",
        body: ["Guess 2 only counts if guess 1 was right; guess 4 only if 1, 2 and 3 all were. So the chances <b>multiply</b>: 70%, then 49%, then 34%, then 24%.", "The fourth guess survives one round in four, and you paid for it every time. Returns diminish quickly <b>however good the draft is</b>."],
        changes: ["+ The chance each guess survives"],
        metrics: { per: "2.77", cost: "1.72", sp: { v: "1.61×", tone: "green" } },
        focus: ["g0", "g1", "g2", "g3"],
        scene: (p) => { delete p.ents.guesses; delete p.links.gr; delete p.links.dg; p.flows = [];
          [70, 49, 34, 24].forEach((v, i) => { p.ents["g" + i] = surv(i, v); }); return p; },
      },
      {
        short: "Too far", chapter: "tradeoff", title: "Guess too far ahead and it gets slower",
        body: ["Now a draft that is right only <b>half the time</b>. Two guesses a round gives 1.29 times faster, the best here. Four gives 1.13. <b>Eight gives 0.82: slower than not bothering.</b>", "The speedup rises, then falls. Where it turns is the whole design question."],
        table: { head: ["50% acceptance", "Speedup"], rows: [["1 guess a round", "1.27×"], ["2 guesses", "1.29×, the best"], ["4 guesses", "1.13×"], ["8 guesses", "0.82×"]] },
        changes: ["~ Acceptance: 70% → 50%", "~ Guesses a round: 4 → 8", "~ Speedup: 1.61× → 0.82×"],
        metrics: { per: "2.00", cost: "2.44", sp: { v: "0.82×", tone: "red" } },
        focus: ["guesses", "speed", "draft"],
        scene: (p) => { for (const i of [0, 1, 2, 3]) delete p.ents["g" + i];
          p.ents.guesses = guesses([ok, no, gone, gone, gone, gone, gone, gone], 8, [{ text: "1 kept, 7 thrown away", tone: "red" }]); p.links.dg = L("draft", "guesses");
          p.ents.speed = speed(0.82, "0.82×", "red"); p.flows = [{ route: ["dg"], kind: "msg", label: "guess", rate: 1.2, speed: 50 }]; return p; },
      },
      {
        short: "Bad draft", chapter: "problem", title: "The acceptance rate comes from your traffic",
        body: ["Below roughly <b>40% acceptance</b> the sums rarely work. Usually the draft is too small, or trained on different text from the real model; matching them matters more than making the draft fast.", "And it depends on <b>your</b> traffic. Code, formatted output and repetitive structure accept well. Open-ended prose accepts poorly."],
        callout: { kind: "tip", text: "Acceptance is a property of your workload, not of the technique. Measure it on your own requests." },
        metrics: { per: "–", cost: "–", sp: "depends on your traffic" },
        focus: ["draft", "prose", "code"],
        scene: (p) => { p.ents.guesses = guesses("violet", 4); p.ents.prose = prose; p.ents.code = code;
          p.ents.draft = Object.assign({}, draft, { tags: [{ text: "too small, or trained on other text?", tone: "amber" }] });
          p.links.pd = L("prose", "draft", { style: "dashed" }); p.links.cd = L("code", "draft", { style: "dashed" });
          p.flows = [{ route: ["cd"], kind: "req", label: "code", rate: 0.4, speed: 40 }, { route: ["pd"], kind: "req", label: "prose", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Busy card", chapter: "tradeoff", title: "It helps least when you need it most",
        body: ["The spare capacity being used only exists at <b>small batch sizes</b>. Under heavy load the batch is already full and there is nothing free to check guesses with.", "So speculative decoding improves <b>latency</b> for a lightly loaded endpoint, and can reduce <b>throughput</b> on a busy one."],
        pair: [{ title: "Lightly loaded", text: "Room in every pass. Checking guesses is nearly free, so each user waits less.", tone: "green" }, { title: "Busy", text: "Every seat in the pass is taken. Guesses crowd out real requests." }],
        changes: ["~ The batch: 2 of 16 seats → all 16 taken"],
        metrics: { per: "–", cost: "–", sp: { v: "can fall below 1×", tone: "red" } },
        focus: ["batch", "real", "weights"],
        scene: (p) => { for (const k of ["prose", "code", "guesses", "draft", "answer", "speed"]) delete p.ents[k]; p.links = { w: links.w, rb: L("real", "batch", { heads: "both" }) };
          p.ents.real = Object.assign({}, real, { tags: [{ text: "no spare room to check guesses", tone: "red" }] });
          p.ents.batch = batch(16, "The batch in each pass", [{ text: "full", tone: "red" }]); p.flows = [pass, { route: ["rb"], kind: "write", bounce: true, rate: 0.8 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Decode is limited by <b>reading the weights</b>, so checking several tokens costs about as much as writing one.", "A <b>draft model</b> guesses ahead; the real model <b>checks every guess in one pass</b> and keeps the longest correct run.", "The answer is exactly what ordinary decoding would give. The risk is <b>wasted guesses</b>.", "Each guess needs all those before it to be right, so <b>far guesses rarely survive</b>; guess too far and it gets slower.", "It pays with a <b>well-matched draft</b> on a <b>lightly loaded</b> card."],
        metrics: { per: "2.77 at 70%", cost: "1.72", sp: "1.61×" },
        frame: "all",
        scene: (p) => { p.ents = { weights, real, draft, guesses: guesses([ok, ok, no, gone], 4), answer: answer([t(1), t(2), t(3), k(4), k(5)]), speed: speed(1.61, "1.61×", "green") };
          p.links = { w: links.w, out: links.out, dg: L("draft", "guesses"), gr: L("guesses", "real") };
          p.flows = [{ route: ["dg"], kind: "msg", rate: 0.6 }, pass, { route: ["out"], kind: "res", rate: 0.6 }]; return p; },
      },
    ],
  };
})();
