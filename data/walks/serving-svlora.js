/* Walkthrough on the Multi-LoRA tab: fifty customers each want their own tuned model. Merging each adapter
   makes fifty full copies and eleven cards; keeping one base model and fifty small adapters fits on one.
   Mixed customers share one pass; the cost is scheduler work; merging still wins for one very busy
   customer; and rank is the dial that sets an adapter's size. */
(window.WALKS = window.WALKS || {})["serving-svlora"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const crowd = at(-24, -4, { type: "crowd", n: 5, s: 1.1, label: "50 customers" });
  const base = at(-2, -11, { type: "db", s: 1.6, label: "Base model: 14 GB", tint: "violet" });
  const one = at(-2, 6, { type: "cells", n: 1, cols: 1, s: 1.4, tint: "teal", label: "One adapter: 17 MB" });
  const adapters = (fill, tags) => at(0, 8, { type: "cells", n: 50, cols: 10, s: 0.85, fill: fill == null ? 50 : fill, tint: "teal", label: "50 adapters, 17 MB each", tags });
  const copies = at(0, 8, { type: "cells", n: 50, cols: 10, s: 1.4, tint: "violet", label: "50 full copies, 14 GB each", tags: [{ text: "700 GB", tone: "red" }] });
  const cards = (n, tone) => at(21, -5, { type: "stack", n, max: 11, s: 1.3, tint: tone === "red" ? "rose" : "green", label: "80 GB cards needed", tags: [{ text: n + (n === 1 ? " card" : " cards"), tone }] });
  const grow = (id, v) => at(id === "gm" ? 15 : 22, id === "gm" ? 12 : 16, { type: "bar", v, max: 44, h: 50, w: 1.5, ghost: id === "gs", tint: id === "gm" ? "rose" : "green", label: id === "gm" ? "Merged" : "Kept separate", tags: [{ text: v + (v === 1 ? " card" : " cards"), tone: id === "gm" ? "red" : "green" }] });
  const mix = ["teal", "amber", "violet", "blue", "teal", "rose", "amber", "green"];
  const batch = (fill, label, tags) => at(1, 9, { type: "cells", n: 8, cols: 8, s: 1.6, fill, label, tags });
  const big = at(-20, 13, { type: "person", s: 1.6, tint: "amber", label: "One very busy customer", tags: [{ text: "keeps a card busy alone", tone: "amber" }] });
  const ownCard = at(-6, 20, { type: "chip", glyph: "merged", s: 1.2, tint: "amber", label: "Their own merged copy" });
  const size = (v, text) => at(20, 9, { type: "bar", v, max: 70, h: 46, w: 1.5, ghost: true, tint: "teal", label: "One adapter's size", tags: [{ text, tone: "green" }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const ask = (label, rate) => ({ route: ["cb"], kind: "req", label, rate, speed: 45 });
  return {
    title: "Fifty customers, fifty tunes, one copy of the model",
    summary: "Fifty customers each want their own tuned model. Merge each tune into a full copy and you need eleven cards; keep one shared model and fifty small adapters and it fits on one. See how mixed customers share a pass, what that costs, and when merging still wins.",
    plain: "LoRA is a cheap way to tune a model for one customer: a small adapter that sits beside the model's weights and nudges what they produce, while the model itself stays untouched. Each customer's tune is tens of megabytes instead of tens of gigabytes. Folding every adapter into its own full copy throws that saving away. Serving many adapters on one shared copy keeps it, so the fiftieth customer costs megabytes rather than a whole card.",
    reallife: "A tailor keeps one set of standard patterns and a small envelope of adjustments for each client, instead of a complete separate pattern for every client. Only a client who orders every single day gets patterns of their own.",
    startby: "Press Next to merge fifty tunes into fifty copies and watch the stack of cards, then keep them separate and watch it fall to one. Arrow keys work too.",
    terms: [
      ["LoRA", "low-rank adaptation: a cheap way to tune a model, by training a small adapter beside its frozen weights"],
      ["adapter", "a small pair of number grids placed beside a large grid of weights, nudging its output"],
      ["number grid", "a table of numbers, called a matrix; a model's weights are stored as grids like this"],
      ["weights", "the model's numbers, learned in training; here 14 GB of them"],
      ["fine-tuning", "extra training on one customer's own examples"],
      ["frozen", "left unchanged during fine-tuning; only the adapter learns"],
      ["base model", "the shared weights that every customer's requests run through"],
      ["merge", "fold an adapter permanently into a copy of the base weights"],
      ["multi-LoRA", "serving many customers' adapters from one copy of the base model"],
      ["tenant", "one customer with their own tuned variant"],
      ["GB", "gigabyte: about a thousand megabytes"],
      ["MB", "megabyte: about a thousandth of a gigabyte"],
      ["card", "a graphics card that runs the model; each here has 80 GB of memory"],
      ["batch", "a group of requests the card runs together in one pass"],
      ["pass", "one run of the model over a batch, reading the base weights once"],
      ["scheduler", "the part of the engine that decides which requests run together"],
      ["kernel", "one small program the graphics card runs; a step of the model is hundreds of them"],
      ["rank", "how big an adapter is: higher means more capacity to learn, and more memory"],
      ["prompt", "the written instructions and question the model reads before answering"],
    ],
    metrics: [{ k: "mem", label: "Memory for 50 customers" }, { k: "cards", label: "80 GB cards needed" }],
    legend: [{ kind: "req", label: "a customer's request" }, { kind: "heavy", label: "one pass over the base weights" }],
    goals: [
      { text: "What a LoRA adapter is, and why it is small", step: 1 },
      { text: "Why merging every adapter needs a card per few customers", step: 2 },
      { text: "How mixed customers share one pass over one model", step: 4 },
      { text: "What it costs, and when merging is still right", step: 7 },
    ],
    steps: [
      {
        short: "One tune", chapter: "concept", title: "A tune is a small adapter beside a big model",
        body: ["<b>LoRA</b>, short for low-rank adaptation, tunes a model cheaply. A small <b>adapter</b>, a pair of number grids, sits beside the model's big grid of weights and nudges its output.", "Fine-tuning trains only the adapter; the base model stays frozen. So a customer's variant is <b>17 MB</b> against <b>14 GB</b> of shared weights. Fifty customers each want one."],
        table: { head: ["What", "Size"], rows: [["Base model weights", "14 GB"], ["One customer's adapter", "17 MB"]] },
        metrics: { mem: "–", cards: "–" },
        focus: ["base", "one", "crowd"],
        scene: { ents: { crowd, base, one }, links: { ob: L("one", "base", { style: "dashed", label: "nudges", labelAt: 0.3 }) }, flows: [] },
      },
      {
        short: "Merge", chapter: "problem", title: "Merge each tune into its own copy: eleven cards",
        body: ["The obvious way: <b>merge</b> each adapter into the base weights. Correct, simple, and it produces a complete separate model per customer: <b>50 copies of 14 GB</b>.", "That is 700 GB, and <b>11 cards</b> of 80 GB. The base weights, identical in every copy, are almost all of it."],
        callout: { kind: "warn", text: "You have taken a shared cost and made it a per-customer one. Hardware now grows with your customer count." },
        changes: ["+ 50 full copies of the model", "+ 11 cards"],
        metrics: { mem: { v: "700 GB", tone: "red" }, cards: { v: "11", tone: "red" } },
        focus: ["copies", "cards"],
        scene: (p) => { delete p.ents.one; p.links = {}; p.ents.copies = copies; p.ents.cards = cards(11, "red"); return p; },
      },
      {
        short: "Separate", chapter: "solution", title: "Keep them separate: one card",
        body: ["The serving answer: keep <b>one</b> copy of the base model, and keep the 50 adapters separate. That is 14 GB plus 50 times 17 MB: <b>14.8 GB in all</b>.", "It fits on <b>one card</b>. Next to the base model the adapters are noise: 839 MB for all fifty together."],
        table: { head: ["50 customers", "Merged", "Kept separate"], rows: [["Base weights", "14 GB × 50", "14 GB, shared"], ["Adapters", "folded in", "839 MB"], ["Total", "700 GB", "14.8 GB"], ["80 GB cards", "11", "1"]] },
        changes: ["- 49 copies of the base model", "+ 50 adapters of 17 MB", "~ Cards: 11 → 1"],
        metrics: { mem: { v: "14.8 GB", tone: "green" }, cards: { v: "1", tone: "green" } },
        focus: ["base", "adapters", "cards"],
        scene: (p) => { delete p.ents.copies; p.ents.adapters = adapters(); p.ents.cards = cards(1, "green"); p.links.ab = L("adapters", "base", { style: "dashed" }); return p; },
      },
      {
        short: "One batch", chapter: "how", title: "Different customers, one pass over the base model",
        body: ["Requests for different customers sit <b>in the same batch</b> and share one pass over the base weights. As each request passes through, <b>its own adapter</b> is applied.", "So customer 7, customer 23 and customer 41 are served together, each with their own tune, by one copy of the model."],
        changes: ["+ Three customers in one batch", "+ Each adapter applied on the way through"],
        metrics: { mem: { v: "14.8 GB", tone: "green" }, cards: { v: "1", tone: "green" } },
        focus: ["crowd", "base", "adapters"],
        scene: (p) => { const f = Array.from({ length: 50 }, (_, i) => ([6, 22, 40].includes(i) ? { t: "teal", state: "lit" } : { t: "teal", state: "dim" }));
          p.ents.adapters = adapters(f, [{ text: "lit: the three in this batch", tone: "green" }]); p.links.cb = L("crowd", "base");
          p.flows = [ask("customer 7", 0.35), ask("customer 23", 0.3), ask("customer 41", 0.25), { route: ["ab"], kind: "write", rate: 0.6, speed: 45 }]; return p; },
      },
      {
        short: "Growth", chapter: "insight", title: "The hundredth customer costs next to nothing",
        body: ["Merged, the cards grow in a straight line with customers: <b>44 cards for 200</b>. Kept separate, 200 adapters add 3.4 GB to the shared 14 GB, and it is still <b>one card</b>.", "That is the difference between one customer per card and hundreds."],
        table: { head: ["Customers", "Cards, merged", "Cards, separate"], rows: [["1", "1", "1"], ["10", "3", "1"], ["50", "11", "1"], ["100", "22", "1"], ["200", "44", "1"]] },
        metrics: { mem: "17.4 GB for 200", cards: { v: "1, against 44", tone: "green" } },
        focus: ["gm", "gs"],
        scene: (p) => { p.flows = []; delete p.links.cb; delete p.ents.cards; p.ents.gm = grow("gm", 44); p.ents.gs = grow("gs", 1); return p; },
      },
      {
        short: "The cost", chapter: "tradeoff", title: "What you pay instead: scheduler work",
        body: ["Applying adapters costs <b>a little arithmetic per token</b>. The bigger cost is in the scheduler, which now has to batch across adapters and swap them in and out of memory.", "It can <b>group requests by adapter</b>: simpler, worse batching. Or <b>mix adapters in one batch</b>: better batching, more intricate kernels. This is where multi-LoRA implementations differ from each other."],
        pair: [{ title: "Group by adapter", text: "One customer's requests at a time. Simpler, and the batches are smaller." }, { title: "Mix in one batch", text: "Several customers per pass. Fuller batches, harder kernels.", tone: "green" }],
        metrics: { mem: { v: "14.8 GB", tone: "green" }, cards: { v: "1", tone: "green" } },
        focus: ["batch", "adapters"],
        scene: (p) => { delete p.ents.gm; delete p.ents.gs; p.ents.batch = batch(mix, "One batch, mixed customers", [{ text: "colour: whose adapter", tone: "muted" }]);
          p.ents.adapters = Object.assign(adapters(), { x: at(-14, 18).x, y: at(-14, 18).y }); p.links = { ab2: L("adapters", "batch", { label: "swap in and out" }) };
          p.flows = [{ route: ["ab2"], kind: "write", rate: 0.6, speed: 40 }]; return p; },
      },
      {
        short: "When to merge", chapter: "insight", title: "When merging is still right, and the honest baseline",
        body: ["Merging is still right in one case: <b>a single very busy customer</b> who keeps a card full on their own. Merged, there is no runtime overhead at all, and nobody to share with.", "And before building any of this, price <b>no tuning at all</b>. It is the cheapest by far, and quite often a good prompt gets most of the benefit."],
        callout: { kind: "tip", text: "The mistake is not merging. It is merging as the default." },
        metrics: { mem: "14 GB for that customer", cards: "1 of their own" },
        focus: ["big", "ownCard"],
        scene: (p) => { delete p.ents.batch; delete p.ents.adapters; p.links = { bo: L("big", "ownCard") }; p.ents.big = big; p.ents.ownCard = ownCard;
          p.flows = [{ route: ["bo"], kind: "req", label: "all day", rate: 1.2, speed: 45 }]; return p; },
      },
      {
        short: "Rank", chapter: "how", title: "Rank is the dial that sets an adapter's size",
        body: ["<b>Rank</b> sets how big an adapter is. Higher rank means more capacity to learn, and a larger adapter to store and load: 4 MB at rank 4, <b>17 MB</b> at rank 16, 67 MB at rank 64.", "Most production adapters are small. The point is <b>a nudge</b> to a very capable model, not a retraining of it."],
        table: { head: ["Rank", "One adapter"], rows: [["4", "4 MB"], ["16", "17 MB"], ["64", "67 MB"]] },
        changes: ["~ Rank: 16 → 64", "~ One adapter: 17 → 67 MB"],
        metrics: { mem: "17 to 67 MB each", cards: { v: "still 1", tone: "green" } },
        focus: ["size", "one"],
        scene: (p) => { delete p.ents.big; delete p.ents.ownCard; p.links = {}; p.flows = []; p.ents.one = Object.assign({}, one, { s: 2.2, label: "One adapter at rank 64" }); p.ents.size = size(67, "67 MB at rank 64"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>LoRA adapter</b> is a small pair of number grids beside frozen weights: 17 MB against 14 GB.", "<b>Merging</b> each one makes a full copy per customer: 700 GB and 11 cards for fifty.", "<b>Keeping them separate</b>: one 14 GB base, 50 adapters, 14.8 GB, one card. Mixed customers share each pass.", "The cost is <b>scheduler work</b>: grouping or mixing adapters, and swapping them in and out.", "Merge only for one <b>very busy customer</b>; price <b>no tuning</b> first; keep <b>rank</b> small."],
        metrics: { mem: "14.8 GB, not 700", cards: "1, not 11" },
        frame: "all",
        scene: (p) => { p.ents = { crowd, base, adapters: adapters(), cards: cards(1, "green") }; p.links = { cb: L("crowd", "base"), ab: L("adapters", "base", { style: "dashed" }) };
          p.flows = [ask("customer 7", 0.35), ask("customer 23", 0.3)]; return p; },
      },
    ],
  };
})();
