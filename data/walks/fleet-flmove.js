/* Walkthrough on the fleet lab's Moving KV tab: worker A holds the cached start of a prompt but is
   overloaded; worker B is free. Copy the cached state across or recompute it on B? The two costs as
   bars, over four kinds of wire and two model shapes, with the tab's own figures for 4,096 tokens. */
(window.WALKS = window.WALKS || {})["fleet-flmove"] = (function () {
  const router = { type: "block", x: -3, y: 17, glyph: "route", tint: "orange", s: 1.1, label: "The router" };
  const wa = { type: "rack", x: -4, y: 4, n: 2, s: 1.3, tint: "violet", label: "Worker A", lit: ["bad", "busy"], state: "hot" };
  const wb = { type: "rack", x: 5.5, y: -5.5, n: 2, s: 1.3, tint: "teal", label: "Worker B", lit: ["ok", "off"] };
  const queue = (n) => ({ type: "queue", x: -3.5, y: 10.5, n, dir: [0, 1], tint: "violet", s: 0.9 });
  /* the cached start of the prompt, as a tray; empty on B until it is copied or recomputed */
  const kv = (id, fill, tags) => ({ type: "cells", x: id === "A" ? -13.5 : 6, y: id === "A" ? 3.5 : -13, n: 8, cols: 4, s: 1.1, fill, tint: "violet", label: id === "A" ? "A's cached start" : "B's cache", tags });
  const perTok = (n, text) => ({ type: "stack", x: -15, y: -3.5, n, max: 4, s: 0.9, tint: "violet", label: "KV per token", tags: [{ text, tone: n > 1 ? "red" : "violet" }] });
  /* the two costs, in milliseconds, on one scale */
  const cost = (id, v, tint, text, tone) => ({ type: "bar", x: id === "copy" ? -11 : -7.5, y: id === "copy" ? -7.5 : -11, v, max: 720, ghost: true, w: 1.5, h: 46, tint, label: id === "copy" ? "Copy across" : "Recompute on B", tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const wire = (label, style) => L("wa", "wb", { label, labelAt: 0.5, style: style || "solid", heads: "end" });
  const links = { toA: L("router", "wa"), toB: L("router", "wb", { via: [[4, 12]] }) };
  const kvFlow = (speed, rate) => ({ route: ["w"], kind: "heavy", label: "KV", speed, rate });
  const waiting = { route: ["toA"], kind: "req", rate: 0.5 };
  return {
    title: "Move the memory, or read it again?",
    summary: "Worker A holds the cached start of a prompt but is overloaded; worker B is free. Copy the 537 MB across, or recompute it on B? Try it over four kinds of wire and two model shapes, and see why the answer is arithmetic, not taste.",
    plain: "a worker's KV cache is its memory of what it has read. When the worker holding your prompt's start is too busy, there are three ways out. Wait for it, have a free worker read the start again (recompute), or copy that memory across the network to the free worker. Copying is just moving bytes, a lot of them. Whether it beats reading again depends on the wire between the two machines, and on the model's shape. This walk works it out.",
    reallife: "A cook has made the sauce, but her station is swamped. The next cook can make it again from scratch in ten minutes, or the pot can be carried over. Carried across the kitchen it arrives in seconds, so carry it. Sent across town by courier, making it again is quicker.",
    startby: "Press Next to meet the two workers and the cached start, then watch the two bars as the wire between them changes. Arrow keys work too.",
    terms: [
      ["worker", "one machine running one copy of the model"],
      ["router", "the piece that decides which worker gets each request"],
      ["KV cache", "a worker's stored memory of what it has already read, kept on its GPU (graphics chip)"],
      ["KV", "key-value: the pairs the model stores for every token it has read"],
      ["token", "a word piece; models read and write text as tokens"],
      ["prefill", "the model reading the whole prompt before it writes anything"],
      ["recompute", "throw the state away and do the prefill again on the free worker"],
      ["copy across", "move the cached state over the network to the free worker (a KV transfer)"],
      ["KB, MB, GB", "kilobyte, megabyte, gigabyte: a thousand, a million and a billion bytes"],
      ["GB/s", "gigabytes a second: how fast a wire moves bytes, its bandwidth"],
      ["ms", "millisecond, a thousandth of a second"],
      ["rack", "a cabinet of machines standing side by side, wired closely together"],
      ["NVLink", "a very fast direct link between the graphics chips inside one machine"],
      ["RDMA", "a network that writes straight into the other machine's memory, used inside a rack"],
      ["Ethernet", "the ordinary data-centre network, where every byte passes through the operating system"],
      ["availability zone", "one physically separate data centre in the same region; zones are joined by slower, shared links"],
      ["8B, 7B", "models with 8 or 7 billion learned numbers"],
      ["KV head", "a part of the model that stores keys and values; fewer of them means a smaller cache"],
      ["grouped-query attention", "GQA: several of the model's attention heads share one KV head, so the cache is smaller"],
      ["queue", "requests waiting their turn for a busy worker"],
    ],
    metrics: [{ k: "wire", label: "Wired with" }, { k: "copy", label: "Copy across" }, { k: "redo", label: "Recompute" }, { k: "win", label: "Do this" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "heavy", label: "cached state being copied" }, { kind: "slow", label: "a prompt read again" }],
    goals: [
      { text: "The three ways out when the right worker is busy", step: 1 },
      { text: "Why copying is arithmetic: bytes over a wire against prefill time", step: 3 },
      { text: "How the wire and the model's shape flip the answer", step: 5 },
      { text: "Why where a request goes and whether its state moves are one decision", step: 7 },
    ],
    steps: [
      {
        short: "Three ways", chapter: "problem", title: "The worker holding your prompt is busy",
        body: ["Worker A holds the <b>cached start</b> of your prompt, 4,096 tokens of it, but five requests are already waiting for it. Worker B is free, with an empty cache.", "The router has three choices and no fourth: wait for A, have B <b>recompute</b> the start, or <b>copy</b> the cached state across to B."],
        table: { head: ["Choice", "What it costs"], rows: [["Wait for A", "time in A's queue"], ["Recompute on B", "prefill time on B"], ["Copy to B", "bytes over the wire"]] },
        metrics: { wire: "not chosen", copy: null, redo: null, win: null },
        focus: ["wa", "queue", "wb", "kvA"],
        scene: { ents: { router, wa: Object.assign({}, wa, { tags: [{ text: "holds the start, busy", tone: "red" }] }), wb: Object.assign({}, wb, { tags: [{ text: "free", tone: "green" }] }), queue: queue(5), kvA: kv("A", null), kvB: kv("B", 0) },
          links, flows: [waiting] },
      },
      {
        short: "Just bytes", chapter: "concept", title: "The cache is only bytes, but a lot of them",
        body: ["The KV cache is <b>just bytes</b>. This model, an 8B with 8 KV heads, keeps <b>128 KB for every token</b>, so a 4,096-token start is 537 MB.", "Wires between machines move bytes very fast. But hundreds of megabytes is a real amount, and whether copying beats reading again depends entirely on the wire."],
        table: { head: ["Measure", "This prompt"], rows: [["KV per token", "128 KB"], ["Tokens in the start", "4,096"], ["To copy", "537 MB"]] },
        metrics: { wire: "not chosen", copy: null, redo: null, win: null },
        focus: ["kvA", "perTok", "wa"],
        scene: (p) => { delete p.ents.wa.tags; delete p.ents.wb.tags; p.ents.perTok = perTok(1, "128 KB"); p.ents.kvA = kv("A", null, [{ text: "537 MB", tone: "violet" }]); return p; },
      },
      {
        short: "Same rack", chapter: "technique", title: "In the same rack: copy it",
        body: ["Machines in one rack are joined by an <b>RDMA</b> fabric at 50 GB/s, which writes straight into the other machine's memory. The copy takes 12 ms; recomputing takes 225 ms.", "Copy it: <b>18.9 times faster</b>. A longer start makes both costs grow together, so the winner stays the same."],
        table: { head: ["Start of prompt", "Copy over RDMA", "Recompute"], rows: [["1,024 tokens", "4 ms", "56 ms"], ["4,096 tokens", "12 ms", "225 ms"], ["16,384 tokens", "44 ms", "901 ms"]] },
        callout: { kind: "idea", text: "Both costs are straight lines through zero. One is always cheaper, and the wire decides which." },
        changes: ["+ Wire: RDMA, 50 GB/s", "+ The two costs, as bars", "~ B's cache filled by the copy"],
        metrics: { wire: "RDMA, same rack", copy: { v: "12 ms", tone: "green" }, redo: "225 ms", win: { v: "copy, 18.9×", tone: "green" } },
        focus: ["wa", "wb", "copy", "redo"],
        scene: (p) => { p.links.w = wire("RDMA, 50 GB/s"); p.ents.kvB = kv("B", null, [{ text: "copied", tone: "green" }]);
          p.ents.copy = cost("copy", 12, "teal", "12 ms", "green"); p.ents.redo = cost("redo", 225, "amber", "225 ms", "");
          p.flows = [waiting, kvFlow(110, 0.9), { route: ["toB"], kind: "req", rate: 0.3 }]; return p; },
      },
      {
        short: "Ethernet", chapter: "tradeoff", title: "Ordinary Ethernet: a close call",
        body: ["Across ordinary data-centre <b>Ethernet</b> the wire carries 3 GB/s, and every byte passes through the operating system. The copy now takes 180 ms against 225 ms.", "Copying still wins, but only <b>1.3 times</b> faster. A change in the model could tip it the other way."],
        changes: ["~ Wire: Ethernet, 3 GB/s", "~ Copy: 12 ms → 180 ms", "~ Recompute: unchanged, 225 ms"],
        metrics: { wire: "Ethernet", copy: { v: "180 ms", tone: "amber" }, redo: "225 ms", win: { v: "copy, 1.3×", tone: "amber" } },
        focus: ["wa", "wb", "copy", "redo"],
        scene: (p) => { p.links.w = wire("Ethernet, 3 GB/s"); p.ents.kvB = kv("B", 5, [{ text: "copying", tone: "amber" }]);
          p.ents.copy = cost("copy", 180, "teal", "180 ms", "amber");
          p.flows = [waiting, kvFlow(28, 0.45), { route: ["toB"], kind: "req", rate: 0.2 }]; return p; },
      },
      {
        short: "No GQA", chapter: "problem", title: "A model without grouped-query attention flips it",
        body: ["Change the model. Without <b>grouped-query attention</b> it has 32 KV heads instead of 8. So it keeps <b>512 KB per token</b>: four times the bytes, 2.15 GB to copy.", "Recomputing still costs 225 ms; the copy now takes 717 ms. <b>Recompute</b>: copying would be 3.2 times slower."],
        pair: [{ title: "8 KV heads", text: "128 KB a token, 537 MB to copy. Copy wins." }, { title: "32 KV heads", text: "512 KB a token, 2.15 GB to copy. Recompute wins.", tone: "green" }],
        callout: { kind: "tip", text: "The same choice that shrinks the cache also makes moving it worth doing." },
        metrics: { wire: "Ethernet", copy: { v: "717 ms", tone: "red" }, redo: { v: "225 ms", tone: "green" }, win: { v: "recompute, 3.2×", tone: "amber" } },
        focus: ["perTok", "kvA", "copy", "redo"],
        scene: (p) => { p.ents.perTok = perTok(4, "512 KB"); p.ents.kvA = kv("A", null, [{ text: "2.15 GB", tone: "red" }]);
          p.ents.kvB = kv("B", null, [{ text: "recomputed", tone: "amber" }]); p.links.w = wire("Ethernet, 3 GB/s", "off");
          p.ents.copy = cost("copy", 717, "red", "717 ms", "red"); p.ents.redo = cost("redo", 225, "green", "225 ms", "green");
          p.flows = [waiting, { route: ["toB"], kind: "slow", label: "read again", rate: 0.4 }]; return p; },
      },
      {
        short: "The wire", chapter: "insight", title: "The wire decides, from almost free to not worth it",
        body: ["Back to the model with 8 KV heads. Inside one machine, <b>NVLink</b> at 400 GB/s copies the 537 MB in 3 ms, almost free. Across <b>availability zones</b> at 1.2 GB/s it takes 449 ms, so recompute.", "Work the crossover out once, for your own wire and model shape, rather than arguing about it."],
        table: { head: ["Wire", "Copy takes", "Do this"], rows: [["NVLink, same machine", "3 ms", "copy, 88.6× faster"], ["RDMA, same rack", "12 ms", "copy, 18.9× faster"], ["Ethernet", "180 ms", "copy, 1.3× faster"], ["Across zones", "449 ms", "recompute, 2.0×"]] },
        changes: ["~ Model: back to 8 KV heads", "~ Wire: across availability zones, 1.2 GB/s", "~ Copy: 449 ms against 225 ms"],
        metrics: { wire: "across zones", copy: { v: "449 ms", tone: "red" }, redo: { v: "225 ms", tone: "green" }, win: { v: "recompute, 2.0×", tone: "amber" } },
        focus: ["wa", "wb", "copy", "redo"],
        scene: (p) => { p.ents.perTok = perTok(1, "128 KB"); p.ents.kvA = kv("A", null, [{ text: "537 MB", tone: "violet" }]);
          p.links.w = wire("across zones, 1.2 GB/s", "red"); p.ents.kvB = kv("B", 2, [{ text: "copy too slow", tone: "red" }]);
          p.ents.copy = cost("copy", 449, "red", "449 ms", "red");
          p.flows = [waiting, kvFlow(14, 0.3), { route: ["toB"], kind: "slow", rate: 0.3 }]; return p; },
      },
      {
        short: "Or wait", chapter: "insight", title: "And the third way: wait for A",
        body: ["One choice is missing from the bars: <b>wait</b> for worker A, which already holds the start. That costs time in its queue, not bandwidth or compute.", "A good router weighs all three. Where a request goes and whether its state moves are <b>one decision</b>, seen from two sides."],
        pair: [{ title: "Wait", text: "Costs queueing time at A." }, { title: "Copy or recompute", text: "Costs the wire, or prefill on B." }],
        changes: ["~ A works through its queue: 5 waiting → 2", "+ The request joins A's queue"],
        metrics: { wire: "none needed", copy: null, redo: null, win: { v: "weigh all three", tone: "green" } },
        focus: ["router", "queue", "wa", "wb"],
        scene: (p) => { p.ents.queue = queue(2); p.ents.wa = Object.assign({}, wa, { lit: ["busy", "ok"], state: null, tags: [{ text: "2 to go", tone: "amber" }] }); p.links.w = wire("not needed", "off");
          p.ents.kvB = kv("B", 0);
          p.flows = [{ route: ["toA"], kind: "req", label: "wait for A", rate: 0.4 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["When the worker holding the cache is busy: <b>wait</b>, <b>recompute</b> elsewhere, or <b>copy</b> the state across.", "Copying is <b>bytes over a wire</b>; recomputing is prefill time. Both grow with the prompt, so length never changes the winner.", "The <b>wire</b> decides: NVLink and RDMA copy easily, Ethernet is close, across zones recompute.", "A model <b>without grouped-query attention</b> has four times the bytes, and can flip the answer.", "Routing and moving state are <b>one decision</b>."],
        metrics: { wire: "work it out once", copy: null, redo: null, win: { v: "weigh all three", tone: "green" } },
        frame: "all",
        scene: (p) => { p.links.w = wire("RDMA, 50 GB/s"); p.ents.kvB = kv("B", null); p.ents.copy = cost("copy", 12, "teal", "12 ms", "green"); p.ents.redo = cost("redo", 225, "amber", "225 ms", "");
          p.flows = [{ route: ["toA"], kind: "req", rate: 0.4 }, kvFlow(110, 0.8)]; return p; },
      },
    ],
  };
})();
