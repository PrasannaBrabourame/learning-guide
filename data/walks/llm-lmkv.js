/* Walkthrough on The KV cache tab: a 100-token prompt and 20 generated tokens, first recomputing every key and value
   at each step, then keeping them in the cache. Then the bill: the cache's size on one 80 GB card, the point where it
   overflows, and how sharing key-value heads cuts it to a quarter. */
(window.WALKS = window.WALKS || {})["llm-lmkv"] = (function () {
  const M = { type: "model", x: -10, y: -4, glyph: "AI", tint: "violet", label: "The model" };
  /* one slot per token: 100 prompt tokens, then the 20 the model writes; s is the decode step (1 to 20) */
  const kv = (mode, s) => ({ type: "cells", x: 0, y: 0, n: 120, cols: 20, cell: 4.5, label: "Keys and values, one per token",
    fill: Array.from({ length: 120 }, (_, i) => {
      if (mode === "prompt") return i < 100 ? "blue" : null;
      const have = 99 + s; /* tokens present at step s */
      if (i >= have) return null;
      if (mode === "naive") return { t: "amber", state: "lit" };
      return i === have - 1 ? { t: "amber", state: "lit" } : "green";
    }) });
  const bar = (id, x, y, v, max, label, tag, tone) => ({ type: "bar", x, y, s: 1, v, max, h: 56, ghost: true, tint: tone === "green" ? "green" : "amber", label, tags: [{ text: tag, tone: tone || "amber" }] });
  /* one 80 GB card: one square per GB */
  const card = (w, c, tag, tone, extra) => Object.assign({ type: "cells", x: -5, y: 9, n: 80, cols: 10, cell: 5, label: "One 80 GB card: a square is 1 GB",
    fill: Array.from({ length: 80 }, (_, i) => (i < w ? "violet" : i < w + c ? "amber" : null)), tags: [{ text: tag, tone, dx: -30, dy: -50 }] }, extra || {});
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Keep the keys and values; pay in memory",
    summary: "Generate twenty tokens after a 100-token prompt, first redoing every key and value at each step, then keeping them. Watch the work fall 110 times, then watch the bill arrive: a cache bigger than the model, a card that overflows, and the trick that cuts it to a quarter.",
    plain: "to write each new token, the model needs a key and a value for every token so far. Those never change once worked out, so redoing them at every step is pure waste. The KV cache keeps them and adds one new pair per step. That turns a cost that keeps growing into a flat one, but the stored pairs fill memory, and for long chats and many users they can outgrow the model itself. This walk shows both sides.",
    reallife: "Marking a long exam paper one answer at a time. You can re-read every earlier answer each time you mark a new one, or keep a notebook of what each answer said and read just the new one. The notebook saves the afternoon, but it fills up, and with a whole class it needs its own shelf.",
    startby: "Press Next and watch the work per step, then the memory. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence; here, the model"],
      ["token", "one word-sized piece of text"],
      ["prefix sharing", "conversations that start with the same text pointing at one stored copy of its cache"],
      ["key", "what a token advertises about itself to attention"],
      ["value", "what a token hands over when attention picks it"],
      ["KV cache", "the stored keys and values for every token so far, so they are not worked out again"],
      ["prefill", "reading the whole prompt in one parallel pass"],
      ["decode", "writing the answer one token at a time"],
      ["decode step", "one pass of the model that writes one more token"],
      ["token-pass", "working out one token's keys and values once"],
      ["quadratic", "doubling the length makes the total work about four times bigger"],
      ["linear", "doubling the length doubles the work"],
      ["layer", "one block of the model; each keeps its own cache"],
      ["KV head", "a head that stores keys and values; fewer means a smaller cache"],
      ["head size", "how many numbers each head's key or value holds: 128 here"],
      ["GQA", "grouped-query attention: several query heads sharing one KV head"],
      ["7B", "seven billion weights"],
      ["weights", "the model's learnt numbers; at two bytes each, 7 billion take 14 GB"],
      ["byte", "the basic unit of computer memory"],
      ["KB", "kilobyte: about a thousand bytes"],
      ["GB", "gigabyte: a billion bytes"],
      ["card", "the graphics card the model runs on; one card here holds 80 GB"],
      ["request", "one conversation being served"],
    ],
    metrics: [{ k: "work", label: "Tokens processed this step" }, { k: "cache", label: "KV cache" }, { k: "card", label: "One 80 GB card" }],
    legend: [{ kind: "msg", label: "keys and values being read" }],
    goals: [
      { text: "Why recomputing every step is waste", step: 2 },
      { text: "What the KV cache keeps, and what it saves", step: 3 },
      { text: "How big the cache gets, and when it overflows", step: 5 },
      { text: "How sharing heads makes it affordable", step: 6 },
    ],
    steps: [
      {
        short: "Every step", chapter: "concept", title: "Every new token needs every key and value",
        body: ["The prompt, 100 tokens here, is read in one parallel pass, called <b>prefill</b>. Then the answer is written one token at a time, called <b>decode</b>.", "To write each new token, attention needs a <b>key</b> and a <b>value</b> for every token so far."],
        table: { head: ["Phase", "What happens"], rows: [["prefill", "the whole 100-token prompt, read in one pass"], ["decode", "the answer, written one token at a time: 20 steps here"]] },
        metrics: { work: "–", cache: "–", card: "–" },
        focus: ["M", "kv"],
        scene: { ents: { M, kv: kv("prompt") }, links: { a: L("kv", "M") }, flows: [{ route: ["a"], kind: "msg", label: "keys, values", rate: 0.3, speed: 40 }] },
      },
      {
        short: "Redo it all", chapter: "problem", title: "Without a cache, every step starts again",
        body: ["The naive loop works out keys and values for the <b>whole context</b> at every step: 100 tokens at step 1, 119 at step 20.", "Each one comes out exactly as it did last time. That is <b>pure waste</b>, and it grows with every token written: 2,190 token-passes for 20 tokens."],
        table: { head: ["Decode step", "Tokens processed"], rows: [["1", "100"], ["2", "101"], ["20", "119"], ["all 20 steps", "2,190"]] },
        metrics: { work: { v: "119 tokens", tone: "amber" }, cache: "none", card: "–" },
        focus: ["kv", "W1", "W2"],
        scene: (p) => { p.ents.kv = kv("naive", 20); p.ents.W1 = bar("W1", 4, -7, 119, 119, "This step", "119 tokens"); p.ents.W2 = bar("W2", 7, -10, 2190, 2190, "All 20 steps", "2,190");
          p.flows = [{ route: ["a"], kind: "heavy", label: "all 119 again", rate: 0.6, speed: 35 }]; return p; },
      },
      {
        short: "Keep them", chapter: "solution", title: "Keep them: the KV cache",
        body: ["A key and a value depend only on the token and its <b>position</b>, never on what comes later. So once worked out, they never change.", "The <b>KV cache</b> keeps them. Each step adds one new token's pair and reads the rest: 20 token-passes instead of 2,190, <b>110 times less</b>."],
        callout: { kind: "idea", text: "Without the cache, a 4,000-token conversation costs forty times what a 100-token one does per new token. With it, the same: the work stops growing." },
        metrics: { work: { v: "1 token", tone: "green" }, cache: "kept", card: "–" },
        focus: ["kv", "W1", "W2"],
        scene: (p) => { p.ents.kv = kv("cache", 20); p.ents.W1 = bar("W1", 4, -7, 1, 119, "This step", "1 token", "green"); p.ents.W2 = bar("W2", 7, -10, 20, 2190, "All 20 steps", "20", "green");
          p.flows = [{ route: ["a"], kind: "msg", label: "1 new", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "The bill", chapter: "tradeoff", title: "The bill: the cache lives in memory",
        body: ["You traded arithmetic for <b>memory</b>. For a 7B model with no sharing, each token's cache is 2 × 32 layers × 32 heads × 128 numbers × 2 bytes: <b>512 KB</b>.", "At 4,096 tokens and 8 conversations, that is 17.18 GB, beside 14 GB of weights. The cache is <b>123%</b> of the model."],
        table: { head: ["On the card", "Size"], rows: [["KV cache per token", "512 KB"], ["× 4,096 tokens × 8 requests", "17.18 GB"], ["model weights", "14.00 GB"], ["total", "31.18 GB"]] },
        metrics: { work: "1 token", cache: { v: "17.18 GB", tone: "amber" }, card: "31.18 of 80 GB" },
        focus: ["kv", "card"],
        scene: (p) => { for (const k of ["W1", "W2"]) p.ents[k] = Object.assign({}, p.ents[k], { state: "dim" });
          p.ents.card = card(14, 17, "cache 123% of the weights", "amber"); p.links.b = L("kv", "card", { style: "dashed" }); p.flows = [{ route: ["b"], kind: "write", label: "512 KB a token", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Overflow", chapter: "problem", title: "More users, and the card overflows",
        body: ["Serve <b>32 conversations</b> at once instead of 8. The cache grows to 68.72 GB, and with the 14 GB of weights that is <b>82.72 GB</b>: more than one 80 GB card.", "You are no longer serving a model. You are serving a memory pool that happens to have a model in it."],
        table: { head: ["Requests", "KV cache", "With weights"], rows: [["8", "17.18 GB", "31.18 GB"], ["32", "68.72 GB", "82.72 GB"]] },
        metrics: { work: "1 token", cache: { v: "68.72 GB", tone: "red" }, card: { v: "82.72 GB: does not fit", tone: "red" } },
        focus: ["card", "kv"],
        scene: (p) => { p.ents.card = card(14, 66, "needs 82.72 GB: does not fit", "red", { state: "hot" });
          p.flows = [{ route: ["b"], kind: "bad", label: "68.72 GB", rate: 0.5, speed: 35 }]; return p; },
      },
      {
        short: "Share heads", chapter: "solution", title: "Share the keys and values between heads",
        body: ["<b>Grouped-query attention</b> lets 32 query heads share 8 KV heads. Same depth, same head size, a <b>quarter</b> of the cache, for a little quality.", "An 8B model built this way caches 128 KB a token: 17.18 GB for all 32 conversations, 33.18 GB with weights. An 8-bit cache halves it again."],
        table: { head: ["Model", "Per token", "Cache, 32 requests"], rows: [["7B", "512 KB", "68.72 GB"], ["8B, shared", "128 KB", "17.18 GB"], ["8B, shared, 8-bit", "64 KB", "8.59 GB"]] },
        callout: { kind: "tip", text: "Paging, eviction, prefix sharing, smaller cache numbers: nearly every serving trick is an attack on this one number." },
        metrics: { work: "1 token", cache: { v: "17.18 GB", tone: "green" }, card: { v: "33.18 of 80 GB", tone: "green" } },
        focus: ["card", "kv"],
        scene: (p) => { p.ents.card = card(16, 17, "fits: 33.18 of 80 GB", "green");
          p.flows = [{ route: ["b"], kind: "write", label: "128 KB a token", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Each new token needs a <b>key</b> and a <b>value</b> for every token so far.", "They never change, so recomputing them is waste; the <b>KV cache</b> keeps them.", "Work per step goes <b>flat</b>: 20 token-passes instead of 2,190 here.", "The price is <b>memory</b>: 512 KB a token on a 7B model, more than the weights at scale.", "<b>Sharing</b> KV heads cuts the cache to a quarter; an 8-bit cache halves it again."],
        metrics: { work: "1 token", cache: "17.18 GB", card: "33.18 of 80 GB" },
        frame: "all",
        scene: (p) => { p.ents.W1 = bar("W1", 4, -7, 1, 119, "This step", "1 token", "green"); p.ents.W2 = bar("W2", 7, -10, 20, 2190, "All 20 steps", "20", "green");
          p.flows = [{ route: ["a"], kind: "msg", label: "1 new", rate: 0.3, speed: 40 }, { route: ["b"], kind: "write", rate: 0.25, speed: 35 }]; return p; },
      },
    ],
  };
})();
