/* Walkthrough on the GPU lab's access-patterns tab: one value brings a whole 32-byte sector, so what matters
   is how many sectors a warp's 32 values spread across. The same 128 bytes wanted, read side by side, two
   apart, down a column and all from one address, with a close-up of one sector showing what is used and
   what is thrown away; then the free fix, staging the tile through shared memory. */
(window.WALKS = window.WALKS || {})["gpu-coal"] = (function () {
  /* positions: u runs across the screen, v down it; HBM on the left, the warp on the right */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const G = "green", BAD = { t: "rose", state: "bad" };
  const row = (used, n) => Array.from({ length: 32 }, (_, i) => (i < n ? used : null));
  const warp = Object.assign({ type: "cells", n: 32, cols: 8, tint: "violet", s: 1.1, fill: 1, label: "One warp: 32 threads" }, at(16, -14));
  const sectors = Object.assign({ type: "cells", n: 32, cols: 8, tint: "amber", s: 1.1, fill: row("amber", 1), label: "HBM, in 32-byte sectors" }, at(-16, -14));
  const zoom = Object.assign({ type: "cells", n: 8, cols: 8, tint: "green", s: 1.3, label: "Inside one sector: 8 values" }, at(-14, 10));
  const wanted = Object.assign({ type: "bar", v: 128, max: 1024, w: 1.4, tint: "violet", ghost: true, label: "Bytes wanted", tags: [{ text: "128 B", tone: "violet" }] }, at(4, 22));
  const moved = (v, tone, tint) => Object.assign({ type: "bar", v, max: 1024, w: 1.4, tint, ghost: true, label: "Bytes moved", tags: [{ text: v.toLocaleString("en-GB") + " B", tone }] }, at(20, 24));
  const reads = (line) => Object.assign({}, warp, { fill: 32, tags: [{ text: line, tone: "violet" }] });
  const fetch = (kind, rate, label) => [Object.assign({ route: ["f"], kind, rate, speed: 46 }, label ? { label } : {})];
  return {
    title: "Access patterns: same data wanted, up to eight times the traffic",
    summary: "HBM moves memory in 32-byte sectors, never less. Watch one warp's 32 threads ask for the same 128 bytes four different ways, see how many sectors each way drags in and how much of each is thrown away, then fix the worst case for free.",
    plain: "memory arrives in fixed blocks of 32 bytes, whether you wanted all of it or not. When the 32 values a warp wants sit side by side, four blocks carry them all. When they are spread out, each value drags in its own block and most of every block is thrown away. Same data wanted, same sums, up to eight times the traffic.",
    reallife: "Buying eggs that only come in boxes of eight. If the recipe needs eight eggs from one box, you carry one box. If it needs one egg from each of eight boxes, you carry eight boxes home and use one egg from each.",
    startby: "Press Next to see one value bring a whole sector, then watch the same warp read its 128 bytes four ways. Arrow keys work too.",
    terms: [
      ["HBM", "high-bandwidth memory: the card's main memory"],
      ["sector", "the 32-byte block HBM actually moves; you cannot ask for less"],
      ["byte", "the basic unit of memory; one value here takes 4 bytes"],
      ["B", "short for bytes"],
      ["value", "one number, 4 bytes long here"],
      ["cache line", "a 128-byte group of four sectors, the next size up"],
      ["warp", "32 threads that the hardware moves in lockstep"],
      ["thread", "one lane of work, running the kernel on its own data"],
      ["lane", "one thread's place in a warp"],
      ["coalesced", "a warp's reads fall into as few sectors as possible"],
      ["stride", "the gap between the addresses that neighbouring threads read"],
      ["element", "one entry in a list or a matrix"],
      ["matrix", "a grid of numbers"],
      ["row-major", "a matrix stored one whole row after another"],
      ["column", "one vertical line of a matrix; in row-major order its entries sit a whole row apart"],
      ["address", "where a value sits in memory"],
      ["broadcast", "one value fetched once and handed to every lane"],
      ["gather", "reading values from places listed in an index list"],
      ["index list", "a list of positions saying where each thread should read"],
      ["sparse work", "maths on data that is mostly zeros, so only scattered entries are read"],
      ["embedding lookups", "fetching the stored numbers for each word, wherever they sit"],
      ["mixture-of-experts routing", "sending each piece of data to one of several sub-networks"],
      ["shared memory", "the fast scratch space the threads of one block share"],
      ["tile", "a small square of the data, loaded once and reused while it sits on a fast rung"],
      ["tiling", "loading a tile once and letting many threads work from the fast copy; the next tab"],
      ["traffic", "the bytes that cross from HBM to the chip"],
      ["tid", "in the code, the thread's number within its group"],
      ["val", "in the code, the value a thread reads"],
      ["kernel", "a function that runs on the GPU"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
    ],
    metrics: [{ k: "sec", label: "Sectors fetched" }, { k: "moved", label: "Bytes moved" }, { k: "used", label: "Bytes used" }],
    legend: [{ kind: "res", label: "a sector, fully used" }, { kind: "write", label: "a sector, half wasted" }, { kind: "bad", label: "a sector, mostly wasted" }],
    goals: [
      { text: "Why one value brings a whole 32-byte sector", step: 1 },
      { text: "What coalesced reads look like, and why they cost nothing", step: 2 },
      { text: "Why reading down a column moves eight times the bytes", step: 4 },
      { text: "The free fix: stage the tile through shared memory", step: 6 },
    ],
    steps: [
      {
        short: "One value", chapter: "concept", title: "Ask for 4 bytes, get 32",
        body: ["One thread asks for <b>one 4-byte value</b>. HBM cannot hand over 4 bytes; the smallest thing it moves is a <b>32-byte sector</b>.", "So a whole sector arrives, eight values, and only one is wanted. On current cards that is a hardware fact, with a <b>128-byte cache line</b> above it."],
        table: { head: ["Unit", "Size"], rows: [["One value", "4 bytes"], ["One sector", "32 bytes: 8 values"], ["One cache line", "128 bytes: 4 sectors"]] },
        callout: { kind: "idea", text: "You cannot ask for less. The only lever is making sure the bytes that arrive beside yours are ones another thread also wanted." },
        metrics: { sec: "1", moved: "32 B", used: { v: "4 of 32 B", tone: "red" } },
        focus: ["sectors", "zoom", "warp"],
        scene: { ents: { sectors, warp, zoom: Object.assign({}, zoom, { fill: [G, BAD, BAD, BAD, BAD, BAD, BAD, BAD] }) },
          links: { f: { from: "sectors", to: "warp" } }, flows: fetch("bad", 0.35, "1 sector") },
      },
      {
        short: "Side by side", chapter: "how", title: "A whole warp, side by side: four sectors",
        body: ["Now all <b>32 threads</b> want one value each: <b>128 bytes</b>. Thread i reads element i, so the values sit side by side.", "Four sectors carry them all, and every byte fetched is used. The word for this is <b>coalesced</b>."],
        changes: ["+ All 32 threads, one value each", "+ 4 sectors fetched, every byte used"],
        metrics: { sec: { v: "4", tone: "green" }, moved: { v: "128 B", tone: "green" }, used: { v: "100%", tone: "green" } },
        focus: ["sectors", "warp", "zoom", "moved"],
        scene: (p) => {
          Object.assign(p.ents, { wanted, moved: moved(128, "green", "green") });
          p.ents.warp = reads("val = data[base + tid]");
          p.ents.sectors = Object.assign({}, sectors, { fill: row(G, 4) });
          p.ents.zoom = Object.assign({}, zoom, { fill: 8 });
          p.flows = fetch("res", 0.5, "full sector"); return p;
        },
      },
      {
        short: "Stride 2", chapter: "problem", title: "Every other element: half of each sector thrown away",
        body: ["Each thread now skips one: <b>stride 2</b>. The same 32 values spread across <b>eight sectors</b>, and half of every sector is wasted.", "Nothing in the code looks wrong. You have simply <b>doubled your memory traffic</b>."],
        changes: ["~ Stride 2: 8 sectors, half of each unused", "~ Bytes moved: 128 → 256"],
        metrics: { sec: { v: "8", tone: "amber" }, moved: { v: "256 B", tone: "amber" }, used: { v: "50%", tone: "amber" } },
        focus: ["sectors", "warp", "zoom", "moved"],
        scene: (p) => {
          p.ents.warp = reads("val = data[base + tid * 2]");
          p.ents.sectors = Object.assign({}, sectors, { fill: row("amber", 8) });
          p.ents.zoom = Object.assign({}, zoom, { fill: [G, BAD, G, BAD, G, BAD, G, BAD] });
          p.ents.moved = moved(256, "amber", "amber");
          p.flows = fetch("write", 0.9); return p;
        },
      },
      {
        short: "A column", chapter: "problem", title: "Down a column: every thread its own sector",
        body: ["In a <b>row-major</b> matrix, threads reading down a column land a whole row apart. Each pulls <b>its own sector</b> and uses 4 of its 32 bytes.", "The same 128 bytes wanted, <b>1,024 bytes moved</b>: eight times the traffic. The classic mistake, and it looks completely reasonable."],
        callout: { kind: "warn", text: "A gather through an index list costs the same. In sparse work, embedding lookups and mixture-of-experts routing it is forced. Know the cost, and spend effort where it was an accident." },
        changes: ["~ Stride 32: 32 sectors, 4 bytes used in each", "~ Bytes moved: 256 → 1,024"],
        metrics: { sec: { v: "32", tone: "red" }, moved: { v: "1,024 B", tone: "red" }, used: { v: "13%", tone: "red" } },
        focus: ["sectors", "warp", "zoom", "moved"],
        scene: (p) => {
          p.ents.warp = reads("val = matrix[tid * ncols + col]");
          p.ents.sectors = Object.assign({}, sectors, { fill: row(BAD, 32) });
          p.ents.zoom = Object.assign({}, zoom, { fill: [G, BAD, BAD, BAD, BAD, BAD, BAD, BAD] });
          p.ents.moved = moved(1024, "red", "rose");
          p.flows = fetch("bad", 2.2); return p;
        },
      },
      {
        short: "One address", chapter: "insight", title: "The same address is cheap; nearly the same is not",
        body: ["If all 32 threads read <b>the same address</b>, the hardware fetches one sector and broadcasts the value to every lane.", "Every pattern wanted the same 128 bytes and did the same sums. Only <b>which thread read which element</b> changed, and traffic moved up to eight times."],
        table: { head: ["Pattern", "Sectors", "Bytes moved"], rows: [["Side by side", "4", "128"], ["Stride 2", "8", "256"], ["Down a column", "32", "1,024"], ["Scattered gather", "32", "1,024"], ["All one address", "1", "32"]] },
        changes: ["~ Broadcast: 1 sector serves all 32 lanes"],
        metrics: { sec: { v: "1", tone: "green" }, moved: { v: "32 B", tone: "green" }, used: { v: "shared by all", tone: "green" } },
        focus: ["sectors", "warp", "moved"],
        scene: (p) => {
          p.ents.warp = reads("val = data[0]");
          p.ents.sectors = Object.assign({}, sectors, { fill: row(G, 1) });
          p.ents.zoom = Object.assign({}, zoom, { fill: [G, null, null, null, null, null, null, null] });
          p.ents.moved = moved(32, "green", "green");
          p.flows = fetch("res", 0.35, "1 value, 32 lanes"); return p;
        },
      },
      {
        short: "The fix", chapter: "solution", title: "The fix is usually free: stage it through shared memory",
        body: ["Either swap which index each thread varies over, or <b>stage the tile through shared memory</b>: read it coalesced, once.", "Then threads pick whatever they need from the <b>fast copy</b>, in any order. That second move is exactly tiling, the next tab."],
        callout: { kind: "next", text: "It is a choice about which thread reads which element, not about the algorithm. That is why getting it right usually costs nothing." },
        changes: ["+ Shared memory: the tile, read once", "~ Back to 4 sectors, every byte used"],
        metrics: { sec: { v: "4", tone: "green" }, moved: { v: "128 B", tone: "green" }, used: { v: "100%", tone: "green" } },
        focus: ["sectors", "smem", "warp", "moved"],
        scene: (p) => {
          p.ents.warp = Object.assign({}, warp, { fill: 32, tags: [{ text: "pick from the fast copy", tone: "violet" }] });
          p.ents.smem = Object.assign({ type: "cells", n: 16, cols: 4, tint: "teal", s: 1.1, fill: 16, label: "Shared memory", tags: [{ text: "read once, side by side", tone: "green" }] }, at(0, -12));
          p.ents.sectors = Object.assign({}, sectors, { fill: row(G, 4) });
          p.ents.zoom = Object.assign({}, zoom, { fill: 8 });
          p.ents.moved = moved(128, "green", "green");
          p.links = { f: { from: "sectors", to: "smem" }, g: { from: "smem", to: "warp" } };
          p.flows = [{ route: ["f"], kind: "res", rate: 0.5, speed: 40, label: "once" }, { route: ["g"], kind: "msg", rate: 1.6, speed: 90, label: "any order" }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["HBM moves <b>32-byte sectors</b>, never less, with a 128-byte cache line above.", "What counts is <b>how many sectors</b> a warp's 32 values spread across, not how much data it wants.", "Side by side: 4 sectors, all used. Stride 2: 8. <b>Down a column</b>: 32, eight times the traffic.", "The same address is cheap: one sector, broadcast to every lane.", "The fix is usually free: swap the index, or <b>stage the tile through shared memory</b>."],
        metrics: { sec: { v: "4", tone: "green" }, moved: { v: "128 B", tone: "green" }, used: { v: "100%", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
