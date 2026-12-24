/* Walkthrough on the Prefix caching tab: a hundred requests open with the same 2,048 tokens. Cold, each one
   redoes them; the numbers for a shared beginning are identical, so a fingerprint finds them already made.
   Branching conversations make a tree; a timestamp at the front breaks it all; the fix is ordering. */
(window.WALKS = window.WALKS || {})["serving-svcache"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const crowd = at(-24, -6, { type: "crowd", n: 5, s: 1.1, label: "100 requests" });
  const card = at(10, -9, { type: "chip", glyph: "GPU", s: 1.4, label: "The card", tint: "slate" });
  /* one prompt: seven blocks of shared preamble, then the request's own question */
  const shared = (t, st) => Array.from({ length: 7 }, () => (st ? { t, state: st } : t));
  const prompt = (preamble, own, label, tags, first) => at(-7, 5, { type: "cells", n: 8, cols: 8, s: 1.5, fill: (first ? [first] : []).concat(shared(preamble).slice(first ? 1 : 0)).concat([own || "blue"]), label: label || "One request's prompt", tags });
  const other = at(-1, 17, { type: "cells", n: 8, cols: 8, s: 1.5, fill: shared("amber").concat(["violet"]), label: "Another request's prompt", tags: [{ text: "first 7 blocks: the same bytes", tone: "amber" }] });
  const store = (n) => at(17, 9, { type: "cells", n: 7, cols: 7, s: 1.3, fill: n, tint: "green", label: "Prefix cache" });
  const ttft = (v, text, tone) => at(25, -6, { type: "bar", v, max: 180, h: 46, w: 1.4, ghost: true, tint: tone === "green" ? "green" : "rose", label: "Time to first token", tags: [{ text, tone }] });
  const hit = (v) => at(31, -1, { type: "bar", v, max: 100, h: 46, w: 1.4, ghost: true, tint: v ? "green" : "rose", label: "Hit rate", tags: [{ text: v + "%", tone: v ? "green" : "red" }] });
  /* the tree: one shared trunk, branches per conversation, an old leaf waiting to be evicted */
  const trunk = at(-9, 3, { type: "cells", n: 4, cols: 4, s: 1.5, tint: "amber", label: "Shared preamble, stored once" });
  const branch = (a, d, tint, label, state) => at(a, d, { type: "cells", n: 3, cols: 3, s: 1.5, fill: state ? [{ t: tint, state }, { t: tint, state }, { t: tint, state }] : 3, tint, label });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const links = { in: L("crowd", "prompt"), pc: L("prompt", "card") };
  return {
    title: "Work out the shared beginning once, and let every request point at it",
    summary: "A hundred requests open with the same 2,048 tokens. Watch each one redo them, then see why their numbers are identical, how a fingerprint finds them already made, how branching conversations form a tree, and how one timestamp at the front breaks it all.",
    plain: "the cache keeps the numbers the model works out for each token, and they depend only on that token and the ones before it. So two requests that begin with the same text have identical numbers for that beginning. Prefix caching works them out once and lets every later request reuse them. This walk runs a hundred requests that share a 2,048-token opening, cold and then warm, branches them into a tree, and breaks it with a timestamp.",
    reallife: "A choir learning a hundred songs that all start with the same long introduction. Learn the introduction once and every song only needs its own ending. Change one word at the very start and the introduction has to be learned again.",
    startby: "Press Next to send the hundred requests cold, then watch the shared blocks turn green when the cache finds them, and red when a timestamp breaks the match. Arrow keys work too.",
    terms: [
      ["prefix", "the beginning of a prompt, the leading tokens two requests have in common"],
      ["prefix caching", "working out the cache for a shared beginning once and reusing it for every request that starts the same way"],
      ["prompt", "the text sent to the model: instructions, tools, examples, then the question"],
      ["preamble", "the fixed opening of every prompt: a system prompt, tool descriptions, worked examples"],
      ["system prompt", "standing instructions sent ahead of every user message, saying what the model is for"],
      ["token", "a word or a piece of one; models read and write text in tokens"],
      ["prefill", "the model reading the whole prompt in one pass before it writes anything"],
      ["cache", "the keys and values the model saves for each token, so they need not be worked out again"],
      ["keys and values", "the numbers the model saves for every token; they depend only on that token and the ones before it"],
      ["block", "a fixed-size chunk of the cache, matched by its content"],
      ["hash", "a short fingerprint worked out from content; the same content always gives the same fingerprint"],
      ["cache hit", "finding the blocks you need already worked out"],
      ["hit rate", "the share of requests that find their beginning already in the cache"],
      ["bit-identical", "exactly the same, down to the last binary digit"],
      ["GPU", "graphics processing unit: the chip on the graphics card that runs the model"],
      ["prefix tree", "a tree where each shared beginning is stored once and conversations branch off it; also called a radix tree"],
      ["RadixAttention", "SGLang's name for organising the prefix cache as a tree"],
      ["SGLang", "an open-source inference engine, a program that serves models to many users"],
      ["least recently used", "the rule of evicting whatever has gone longest without being used"],
      ["evict", "throw blocks out of the cache to make room"],
      ["deterministic", "the same input always produces the same bytes, in the same order"],
      ["dict", "a labelled bundle of values in code, which some languages may list in a varying order"],
      ["prompt engineering", "changing only the written brief the model reads before answering"],
      ["time to first token", "how long before the first word of the answer appears"],
    ],
    metrics: [{ k: "done", label: "Tokens prefilled per request" }, { k: "ttft", label: "Time to first token" }, { k: "hundred", label: "Prefill for 100 requests" }],
    legend: [{ kind: "req", label: "tokens to prefill" }, { kind: "msg", label: "a fingerprint lookup" }, { kind: "write", label: "blocks found or stored" }, { kind: "bad", label: "a lookup that misses" }],
    goals: [
      { text: "Why a shared beginning gives identical cache entries", step: 3 },
      { text: "How a fingerprint finds blocks already worked out", step: 4 },
      { text: "What the warm cache saves, and what it costs in quality", step: 5 },
      { text: "The two self-inflicted ways to break it, and the rule that avoids them", step: 8 },
    ],
    steps: [
      {
        short: "Same start", chapter: "problem", title: "Everybody sends the same first 2,048 tokens",
        body: ["A hundred requests arrive. Each prompt opens with the same <b>2,048-token preamble</b>: a system prompt, a description of the tools, some worked examples. Then comes its own 300-token question.", "In most production workloads that shared beginning is enormous, and usually nobody has counted it."],
        callout: { kind: "idea", text: "Amber blocks: the preamble every request shares. Blue: the part that is this request's own." },
        metrics: { done: "–", ttft: "–", hundred: "–" },
        focus: ["crowd", "prompt"],
        scene: { ents: { crowd, prompt: prompt("amber", "blue", "One request's prompt", [{ text: "2,048 shared + 300 own", tone: "muted" }]), card }, links, flows: [{ route: ["in"], kind: "req", rate: 0.6 }] },
      },
      {
        short: "Cold", chapter: "problem", title: "Cold: every request redoes the same work",
        body: ["With nothing cached, every request prefills all <b>2,348 tokens</b>: 164 milliseconds before its first token. The arithmetic for the preamble is identical every time.", "Across a hundred requests that is <b>16.4 seconds</b> of prefill, most of it repeating itself. It is a large share of what you are paying for."],
        table: { head: ["Cold cache", "Per request"], rows: [["Prompt tokens", "2,348"], ["Tokens prefilled", "2,348"], ["Time to first token", "164 ms"], ["For 100 requests", "16.4 s"]] },
        metrics: { done: { v: "2,348", tone: "red" }, ttft: { v: "164 ms", tone: "red" }, hundred: { v: "16.4 s", tone: "red" } },
        focus: ["prompt", "card", "ttft"],
        scene: (p) => { p.ents.ttft = ttft(164, "164 ms", "red"); p.flows = [{ route: ["pc"], kind: "heavy", label: "2,348 tokens", rate: 0.5, speed: 45 }]; return p; },
      },
      {
        short: "Identical", chapter: "concept", title: "Same beginning, same numbers, bit for bit",
        body: ["The cache holds <b>keys and values</b>, the numbers the model saves for each token. They depend only on that token and the tokens <b>before</b> it, never on anything after.", "So two requests that begin with exactly the same text have <b>identical</b> cache entries for that beginning. Working them out separately for each one is pure waste."],
        callout: { kind: "tip", text: "Nothing is approximated. The numbers for a shared beginning are bit-identical, so reusing them costs nothing in quality." },
        metrics: { done: "2,348", ttft: "164 ms", hundred: "16.4 s" },
        focus: ["prompt", "other"],
        scene: (p) => { p.ents.other = other; p.flows = []; return p; },
      },
      {
        short: "Fingerprint", chapter: "how", title: "Keep the blocks, and find them by fingerprint",
        body: ["Prefix caching keeps those blocks and lets requests point at them. A new request takes a <b>fingerprint</b> (a hash) of each of its leading blocks and looks them up.", "Here all 7 preamble blocks are found already made. Prefill starts from <b>wherever the match ran out</b>: just the request's own question."],
        changes: ["+ The prefix cache: 7 blocks, stored once", "~ Preamble blocks: recomputed → found"],
        metrics: { done: "2,348", ttft: "164 ms", hundred: "16.4 s" },
        focus: ["prompt", "store"],
        scene: (p) => { delete p.ents.other; p.ents.store = store(7); p.links.ps = L("prompt", "store", { label: "look up by hash", labelAt: 0.5 });
          p.flows = [{ route: ["ps"], kind: "msg", label: "hash", back: "write", backLabel: "7 found", bounce: true, rate: 0.45, speed: 45 }]; return p; },
      },
      {
        short: "Warm", chapter: "solution", title: "Warm: only the question is prefilled",
        body: ["With the preamble found, each request prefills only its own <b>300 tokens</b>. Time to first token falls from 164 to <b>52 milliseconds</b>, 69% less, and that is the number users feel as speed.", "A hundred requests now need 5.2 seconds of prefill instead of 16.4. On a long fixed preamble this is often the single largest win available."],
        table: { head: ["", "Cold", "Warm"], rows: [["Tokens prefilled", "2,348", "300"], ["Time to first token", "164 ms", "52 ms"], ["For 100 requests", "16.4 s", "5.2 s"]] },
        changes: ["~ Prefilled: 2,348 → 300 tokens", "~ First token: 164 → 52 ms"],
        metrics: { done: { v: "300", tone: "green" }, ttft: { v: "52 ms", tone: "green" }, hundred: { v: "5.2 s", tone: "green" } },
        focus: ["prompt", "store", "card", "ttft"],
        scene: (p) => { p.ents.prompt = prompt("green", "blue", "One request's prompt", [{ text: "green: found in the cache", tone: "green" }]); p.ents.ttft = ttft(52, "52 ms", "green");
          p.flows = [{ route: ["ps"], kind: "msg", label: "hash", back: "write", backLabel: "7 found", bounce: true, rate: 0.3, speed: 50 }, { route: ["pc"], kind: "req", label: "300 tokens", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "A tree", chapter: "technique", title: "Conversations branch, so the cache is a tree",
        body: ["Requests often share a preamble and then <b>diverge</b>. Stored as a tree, each distinct beginning is kept once: one trunk, a branch per conversation.", "A new request follows the <b>longest shared path</b>. When room runs short, the <b>least recently used</b> leaf is evicted first. SGLang calls this RadixAttention."],
        callout: { kind: "tip", text: "The idea is the same as any shared-prefix structure: store each distinct beginning once." },
        changes: ["+ One trunk, two live branches", "- The oldest leaf: next to be evicted"],
        metrics: { done: { v: "300", tone: "green" }, ttft: { v: "52 ms", tone: "green" }, hundred: { v: "5.2 s", tone: "green" } },
        focus: ["trunk", "brA", "brB", "brC"],
        scene: (p) => { p.ents = { crowd, card, trunk, brA: branch(4, -5, "teal", "Conversation A"), brB: branch(5, 10, "violet", "Conversation B"), brC: branch(16, -9, "slate", "Oldest leaf, evicted first", "dim") };
          p.links = { ta: L("trunk", "brA"), tb: L("trunk", "brB"), tc: L("brA", "brC", { style: "dashed" }) };
          p.flows = [{ route: ["tb"], kind: "msg", label: "longest match", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Broken", chapter: "problem", title: "One timestamp at the front breaks every match",
        body: ["Now someone puts the <b>time of the request</b> at the start of the prompt. The first block differs for every request, so every fingerprint after it differs too. The <b>hit rate collapses to zero</b>.", "Prompts built in a varying order break it the same way: tools listed in a different sequence, or a dict that lists its fields differently. The bytes differ even when the meaning does not."],
        callout: { kind: "warn", text: "Both ways of breaking it are self-inflicted, and neither shows up as an error. It just gets slow again." },
        changes: ["+ A timestamp in the first block", "~ Hit rate: 100% → 0%", "~ First token: 52 → 164 ms"],
        metrics: { done: { v: "2,348", tone: "red" }, ttft: { v: "164 ms", tone: "red" }, hundred: { v: "16.4 s", tone: "red" } },
        focus: ["prompt", "store", "hit", "ttft"],
        scene: (p) => { p.ents = { crowd, card, prompt: prompt("amber", "blue", "One request's prompt", [{ text: "first block: 14:02:07", tone: "red" }], { t: "rose", state: "bad" }), store: store(7), ttft: ttft(164, "164 ms", "red"), hit: hit(0) };
          p.links = { in: links.in, pc: links.pc, ps: L("prompt", "store", { style: "red", label: "no match", labelTone: "red" }) };
          p.flows = [{ route: ["ps"], kind: "msg", label: "hash", rate: 0.45, speed: 45, fail: 0.85 }, { route: ["pc"], kind: "heavy", label: "2,348 tokens", rate: 0.45, speed: 45 }]; return p; },
      },
      {
        short: "The rule", chapter: "solution", title: "Stable at the front, variable at the back",
        body: ["Move everything that changes, the timestamp, the request id, the user's name, to the <b>end</b>. Build the prompt in a <b>deterministic</b> order, so the same meaning always gives the same bytes.", "The preamble matches again, the hit rate returns, and the first token is back to 52 milliseconds. A <b>prompt-engineering</b> decision with a large infrastructure consequence."],
        changes: ["~ Timestamp: first block → last block", "~ Hit rate: 0% → 100%"],
        metrics: { done: { v: "300", tone: "green" }, ttft: { v: "52 ms", tone: "green" }, hundred: { v: "5.2 s", tone: "green" } },
        focus: ["prompt", "store", "hit", "ttft"],
        scene: (p) => { p.ents.prompt = prompt("green", { t: "rose", state: "good" }, "One request's prompt", [{ text: "last block: the timestamp", tone: "green" }]); p.ents.ttft = ttft(52, "52 ms", "green"); p.ents.hit = hit(100);
          p.links.ps = L("prompt", "store", { label: "look up by hash", labelAt: 0.5 });
          p.flows = [{ route: ["ps"], kind: "msg", label: "hash", back: "write", backLabel: "7 found", bounce: true, rate: 0.35, speed: 50 }, { route: ["pc"], kind: "req", label: "300 tokens", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The cache's <b>keys and values</b> depend only on a token and the ones before it, so a shared beginning gives identical numbers.", "<b>Prefix caching</b> works them out once; a <b>fingerprint</b> finds them; prefill starts where the match runs out.", "Here: 2,348 tokens prefilled became 300, and the first token came in <b>52 ms instead of 164</b>, with no cost in quality.", "Branching conversations make a <b>tree</b>: longest shared path first, least recently used leaf out first.", "Keep the prompt <b>stable at the front</b>, variable at the back, and built in a deterministic order."],
        metrics: { done: "300", ttft: "52 ms", hundred: "5.2 s" },
        frame: "all",
      },
    ],
  };
})();
