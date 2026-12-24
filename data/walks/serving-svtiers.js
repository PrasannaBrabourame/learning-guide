/* Walkthrough on the Cache tiers tab: GPU memory fills, and a returning user's long prefix is thrown away and
   recomputed. Pushing it down to host memory turns a 225 ms prefill into a 22 ms copy; the disk still pays at
   4,096 tokens but loses to recomputing at 1,024; the rule is fetch time against recreate time. */
(window.WALKS = window.WALKS || {})["serving-svtiers"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const A = { gpu: -14, host: -5, disk: 4 }, D = { gpu: -10, host: 0, disk: 10 };
  const gpu = (tags, state) => at(A.gpu, D.gpu, { type: "db", s: 1.1, tint: "green", label: "GPU memory: 40 GB", tags, state });
  const host = (tags) => at(A.host, D.host, { type: "db", s: 1.4, tint: "blue", label: "Host memory: 400 GB", tags });
  const disk = (tags, state) => at(A.disk, D.disk, { type: "db", s: 1.7, tint: "slate", label: "Local disk: 4,000 GB", tags, state });
  /* one conversation's saved numbers, sitting beside whichever tier holds them */
  const blocks = (where, n, tags, state) => at(A[where] + 10, D[where] - 5, { type: "cells", n, cols: 4, s: 1.3, tint: "amber", label: "One conversation's prefix", tags, state });
  const older = at(A.disk + 10, D.disk - 5, { type: "cells", n: 8, cols: 4, s: 1.3, tint: "sand", label: "An older conversation" });
  const user = at(-23, -12, { type: "person", s: 1.4, tint: "sand", label: "Returning user" });
  const bar = (k, v, tone, label) => at(k === "rc" ? 10 : k === "hf" ? 14 : 18, k === "rc" ? -16 : k === "hf" ? -13 : -10,
    { type: "bar", v, max: 225, h: 44, w: 1.5, tint: k === "rc" ? "rose" : k === "hf" ? "blue" : tone === "red" ? "red" : "slate", label, tags: [{ text: v + " ms", tone }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const links = () => ({ ug: L("user", "gpu"), gh: L("gpu", "host", { heads: "both", label: "PCIe: 25 GB/s" }), hd: L("host", "disk", { heads: "both", label: "5 GB/s" }) });
  return {
    title: "Evicted does not have to mean gone",
    summary: "The card's memory fills, and a user who comes back pays for their whole prompt again. Push the cache down to bigger, slower memory instead, see which tiers pay, and find where the disk starts making the service slower.",
    plain: "the KV cache, the numbers a model saves for every token so far, lives in the graphics card's own memory, which is fast and small. When it fills, the usual answer is to throw a conversation's cache away and redo the work if the user returns. But the computer has bigger, slower memory too: its main memory, and a disk. Pushing the cache down a level pays only while fetching it back is quicker than redoing it.",
    reallife: "Leftovers. On the counter they are ready now, in the fridge in a minute, and in the freezer in ten. Reheating still beats cooking the whole meal again from scratch, unless the freezer is in another building.",
    startby: "Press Next to fill the card's memory and watch a returning user pay for their whole prompt again. Arrow keys work too.",
    terms: [
      ["KV cache", "the numbers saved for every token so far, so the model need not work them out again"],
      ["token", "a word or a piece of a word"],
      ["prefix", "the start of a conversation that is the same as last time, so its cache can be reused"],
      ["prefill", "the model reading the whole prompt in one parallel pass before it writes anything"],
      ["GPU", "graphics processing unit: the graphics card that runs the model; its own memory is the fastest tier"],
      ["GPU memory", "the graphics card's own memory: fast, and small"],
      ["working set", "how much cached state is actively being reused"],
      ["evict", "throw a conversation's cache away to make room"],
      ["recompute", "run the prefill again to rebuild a cache that was thrown away"],
      ["host memory", "the computer's main memory, outside the graphics card: bigger, and slower to reach"],
      ["RAM", "random access memory: the computer's main working memory"],
      ["local disk", "storage inside the same computer, here a fast solid-state drive"],
      ["NVMe", "the fast kind of solid-state storage, plugged straight into the computer's bus"],
      ["PCIe", "the slot and link that connects a graphics card to the rest of the computer"],
      ["GB/s", "gigabytes per second: how fast data can flow"],
      ["tier", "one level of storage, slower and larger than the one above"],
      ["hit rate", "the share of requests that find their prefix somewhere"],
      ["proxy", "a number you watch in place of the thing you really care about"],
      ["offload", "moving cache off the graphics card rather than throwing it away"],
      ["KV offload", "the usual engine name for keeping cache in a lower tier"],
      ["hierarchical KV storage", "another name for the same idea: cache kept in tiers"],
      ["CPU", "the computer's main processor; its memory is host memory"],
      ["CPU offload", "moving cache into host memory"],
      ["weights", "the model's learned numbers, which also travel over PCIe"],
      ["activations", "the in-between numbers the model works out as it runs"],
      ["block", "one fixed-size piece of the cache"],
    ],
    metrics: [{ k: "hit", label: "Requests finding their prefix" }, { k: "eff", label: "Average prefill cost" }, { k: "size", label: "Typical prefix" }],
    legend: [{ kind: "req", label: "a user coming back" }, { kind: "write", label: "cache pushed down a tier" }, { kind: "res", label: "cache copied back up" }],
    goals: [
      { text: "Why evicting means paying for the prefill again", step: 2 },
      { text: "What the tiers are: GPU memory, host memory, disk", step: 3 },
      { text: "Why host memory nearly always pays", step: 4 },
      { text: "Why the disk can make the service slower, and the rule that decides", step: 6 },
    ],
    steps: [
      {
        short: "On the card", chapter: "concept", title: "The cache lives on the graphics card",
        body: ["The <b>KV cache</b> lives in <b>GPU memory</b>, on the graphics card: fast, and small, 40 GB here.", "The working set, the cached state actively being reused, is <b>larger than that</b>. So only <b>9%</b> of requests find their prefix still there."],
        metrics: { hit: "9%", eff: "204 ms", size: "4,096 tokens" },
        focus: ["gpu", "blocks"],
        scene: { ents: { gpu: gpu([{ text: "full", tone: "amber" }]), blocks: blocks("gpu", 8, [{ text: "4,096 tokens: 537 MB", tone: "amber" }]) }, links: {}, flows: [] },
      },
      {
        short: "Evict", chapter: "problem", title: "When it fills: throw it away, then redo it",
        body: ["When GPU memory fills, the usual answer is to <b>evict</b>: throw a conversation's cache away, and <b>recompute</b> it if the user comes back.", "A user who returns after two minutes is extremely common, and their prefix is long. Rebuilding 4,096 tokens costs <b>225 ms</b> of prefill, all over again."],
        changes: ["- One conversation's cache, thrown away", "+ The user comes back", "+ Recompute: 225 ms"],
        metrics: { hit: "9%", eff: "204 ms", size: "4,096 tokens" },
        focus: ["blocks", "user", "rc"],
        scene: (p) => { p.ents.blocks = blocks("gpu", 8, [{ text: "evicted", tone: "red" }], "dead"); p.ents.user = Object.assign({}, user, { tags: [{ text: "back after two minutes", tone: "muted" }] }); p.ents.rc = bar("rc", 225, "red", "Recompute");
          p.links = { ug: links().ug }; p.flows = [{ route: ["ug"], kind: "req", rate: 0.5, speed: 40 }]; return p; },
      },
      {
        short: "Tiers", chapter: "concept", title: "The card's memory is not the only memory",
        body: ["<b>Host memory</b>, the computer's main RAM, is roughly ten times larger and much slower. A <b>local disk</b> is larger again, and slower again.", "Each level is a <b>tier</b>. The card reaches host memory over PCIe, and the disk beyond that."],
        table: { head: ["Tier", "Size", "Speed"], rows: [["GPU memory", "40 GB", "2,000 GB/s"], ["Host memory", "400 GB", "25 GB/s"], ["Local disk", "4,000 GB", "5 GB/s"]] },
        changes: ["+ Host memory: 400 GB", "+ Local disk: 4,000 GB"],
        metrics: { hit: "9%", eff: "204 ms", size: "4,096 tokens" },
        focus: ["gpu", "host", "disk"],
        scene: (p) => { p.ents.gpu = gpu([{ text: "2,000 GB/s", tone: "green" }]); p.ents.host = host([{ text: "about 10× larger", tone: "blue" }]); p.ents.disk = disk([{ text: "larger, slower again", tone: "muted" }]);
          p.links = links(); delete p.links.ug; p.flows = []; return p; },
      },
      {
        short: "Push down", chapter: "how", title: "Push it down a tier, not into the bin",
        body: ["Instead of throwing the cache away, <b>push it down</b> to host memory. When the user comes back, <b>copy it back</b>: 22 ms for 537 MB.", "Against 225 ms to recompute. A full prefill becomes a copy, on exactly the requests where the prefix is largest."],
        changes: ["~ The cache: thrown away → kept in host memory", "+ Fetch from host: 22 ms", "~ Requests finding their prefix: 9% → 66%"],
        metrics: { hit: { v: "66%", tone: "green" }, eff: { v: "89 ms", tone: "green" }, size: "4,096 tokens" },
        focus: ["host", "blocks", "hf", "rc"],
        scene: (p) => { p.ents.blocks = blocks("host", 8, [{ text: "kept, not thrown away", tone: "green" }]); p.ents.hf = bar("hf", 22, "green", "Fetch from host");
          p.links = links(); p.flows = [{ route: ["ug"], kind: "req", rate: 0.4, speed: 40 }, { route: ["gh"], kind: "write", rate: 0.5, speed: 30 }, { route: ["gh"], kind: "res", reverse: true, rate: 0.5, speed: 30 }]; return p; },
      },
      {
        short: "Add disk", chapter: "technique", title: "Add the disk: every request finds its prefix",
        body: ["Turn on the disk as a third tier. Now <b>every request</b> finds its prefix somewhere: host memory serves 57%, the disk 34%.", "A disk fetch takes <b>142 ms</b>, still less than recomputing. At this prefix length all three tiers pay: the average drops to <b>61 ms</b>."],
        table: { head: ["Found in", "Share of requests", "Fetch time"], rows: [["GPU memory", "9%", "0.05 ms"], ["Host memory", "57%", "22 ms"], ["Local disk", "34%", "142 ms"]] },
        changes: ["+ An older conversation, on the disk", "+ Fetch from disk: 142 ms", "~ Requests finding their prefix: 66% → 100%"],
        metrics: { hit: { v: "100%", tone: "green" }, eff: { v: "61 ms", tone: "green" }, size: "4,096 tokens" },
        focus: ["disk", "older", "df", "rc"],
        scene: (p) => { p.ents.older = older; p.ents.df = bar("df", 142, "muted", "Fetch from disk");
          p.flows = [{ route: ["ug"], kind: "req", rate: 0.4, speed: 40 }, { route: ["gh"], kind: "res", reverse: true, rate: 0.5, speed: 30 }, { route: ["hd"], kind: "res", reverse: true, rate: 0.4, speed: 24 }]; return p; },
      },
      {
        short: "Short prefix", chapter: "problem", title: "Short prefixes: the disk becomes slower than redoing",
        body: ["Now make the typical prefix <b>1,024 tokens</b>: 134 MB. Recomputing it costs 56 ms; host memory, 6 ms; the disk, <b>62 ms</b>.", "The disk is now <b>slower than recomputing</b>. It raises the hit rate and makes the service slower: 24 ms a request, against 22 ms without it."],
        callout: { kind: "warn", text: "Every request the disk 'saves' is a request made slower." },
        changes: ["~ Typical prefix: 4,096 → 1,024 tokens", "~ Recompute: 225 → 56 ms", "~ Fetch from disk: 142 → 62 ms, now the slowest"],
        metrics: { hit: "100%", eff: { v: "24 ms", tone: "red" }, size: "1,024 tokens" },
        focus: ["blocks", "rc", "hf", "df"],
        scene: (p) => { p.ents.blocks = blocks("host", 2, [{ text: "1,024 tokens: 134 MB", tone: "amber" }]); p.ents.older = Object.assign({}, older, { n: 2, cols: 2 });
          p.ents.rc = bar("rc", 56, "amber", "Recompute"); p.ents.hf = bar("hf", 6, "green", "Fetch from host"); p.ents.df = bar("df", 62, "red", "Fetch from disk"); return p; },
      },
      {
        short: "The rule", chapter: "insight", title: "The rule: fetch time against recreate time",
        body: ["A tier is worth adding when <b>fetching</b> from it is quicker than <b>recreating</b> what it holds. Here, turn the disk off: back to 22 ms.", "Beware: with the disk on, the dashboard showed a win, because the hit rate went up. Hit rate is a <b>proxy</b>, and here it points the wrong way."],
        callout: { kind: "idea", text: "The same comparison decides GPU to host, host to disk, and whether to move a cache between machines or recompute it." },
        changes: ["- The disk tier, for short prefixes", "~ Average prefill cost: 24 → 22 ms"],
        metrics: { hit: "66%", eff: { v: "22 ms", tone: "green" }, size: "1,024 tokens" },
        focus: ["disk", "df", "rc"],
        scene: (p) => { delete p.ents.older; p.ents.disk = disk([{ text: "off: slower than recomputing", tone: "red" }], "dim");
          p.flows = [{ route: ["ug"], kind: "req", rate: 0.4, speed: 40 }, { route: ["gh"], kind: "res", reverse: true, rate: 0.5, speed: 30 }]; return p; },
      },
      {
        short: "Hidden costs", chapter: "tradeoff", title: "Two costs the sums leave out",
        body: ["Moving blocks down a tier uses the <b>same PCIe link</b> as the model's weights and activations. Offloading under load competes with serving.", "And a hit still has to <b>land somewhere</b>. If GPU memory has no free blocks to receive it, the fetch waits."],
        pair: [{ title: "A shared link", text: "Cache traffic and model traffic queue on the same PCIe link." }, { title: "Nowhere to land", text: "No free blocks on the card: the fetch waits.", tone: "amber" }],
        callout: { kind: "next", text: "Names you will meet: KV offload, or hierarchical KV storage. The host memory tier is usually called CPU offload." },
        metrics: { hit: "66%", eff: "22 ms", size: "1,024 tokens" },
        focus: ["gpu", "host", "blocks"],
        scene: (p) => { p.ents.gpu = gpu([{ text: "no free blocks: the fetch waits", tone: "red" }]);
          p.flows = [{ route: ["gh"], kind: "heavy", label: "weights", rate: 0.6, speed: 26 }, { route: ["gh"], kind: "write", rate: 0.5, speed: 26 }, { route: ["gh"], kind: "res", reverse: true, rate: 0.3, speed: 26 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>KV cache</b> lives in GPU memory. When it fills, evicting means the user's prefill runs again: 225 ms for 4,096 tokens.", "<b>Host memory</b> is about ten times larger and much slower. Fetching from it, 22 ms, beats recomputing by far.", "The <b>disk</b> pays for long prefixes (142 ms against 225) and loses for short ones (62 ms against 56).", "The rule: a tier pays only while <b>fetching beats recreating</b>. A rising hit rate alone proves nothing.", "Watch the <b>shared PCIe link</b>, and leave room on the card for fetches to land."],
        metrics: { hit: "9% → 66% → 100%", eff: "204 → 89 → 61 ms", size: "4,096 tokens" },
        frame: "all",
        scene: (p) => { p.ents = { gpu: gpu(), host: host(), disk: disk(), user: Object.assign({}, user), blocks: blocks("host", 8), older,
            rc: bar("rc", 225, "red", "Recompute"), hf: bar("hf", 22, "green", "Fetch from host"), df: bar("df", 142, "muted", "Fetch from disk") };
          p.links = links(); p.flows = [{ route: ["ug"], kind: "req", rate: 0.4, speed: 40 }, { route: ["gh"], kind: "res", reverse: true, rate: 0.5, speed: 30 }, { route: ["hd"], kind: "res", reverse: true, rate: 0.4, speed: 24 }]; return p; },
      },
    ],
  };
})();
