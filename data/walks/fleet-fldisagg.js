/* Walkthrough on the fleet lab's Disaggregated fleet tab: twelve machines split into a prefill pool
   and a decode pool. Chat traffic on the tab's starting split of 4 and 8 drowns decode; 1 and 11 fits;
   document analysis arrives and drowns prefill; 11 and 1 fits; one shared pool needs no ratio but pays
   in interference. Every figure is the tab's own simulation. */
(window.WALKS = window.WALKS || {})["fleet-fldisagg"] = (function () {
  const users = (tags) => ({ type: "crowd", x: -7, y: 12, n: 4, label: "Users", tags });
  const screens = { type: "device", x: 9, y: -11.5, s: 0.9, screen: "teal", label: "Their screens" };
  /* a pool: one cell per machine, busy ones filled; a saturated pool goes red */
  const pool = (id, n, busy, hot) => {
    const tint = id === "pp" ? "blue" : "teal";
    const fill = Array.from({ length: n }, (_, i) => (hot ? { t: "red", state: "bad" } : i < busy ? tint : null));
    return { type: "cells", x: id === "pp" ? -4.5 : 2.5, y: id === "pp" ? 1.5 : -5.5, n, cols: 4, s: 1.1, fill, tint,
      label: (id === "pp" ? "Prefill pool: " : "Decode pool: ") + n + (n === 1 ? " machine" : " machines") };
  };
  const used = (id, pct) => ({ type: "bar", x: id === "pp" ? -10 : -3, y: id === "pp" ? -4 : -11, v: Math.min(100, pct), max: 100, ghost: true, w: 1.4, h: 40,
    tint: pct > 95 ? "red" : pct > 80 ? "amber" : "green", label: id === "pp" ? "Prefill pool used" : "Decode pool used",
    tags: [{ text: pct + "%", tone: pct > 95 ? "red" : pct > 80 ? "amber" : "green" }] });
  /* the work in one request of this traffic, split between the two jobs */
  const work = (pre, label) => ({ type: "timeline", x: 7.5, y: 7.5, unit: 1.0, label,
    segs: [{ w: pre / 10, tint: "blue", text: pre >= 30 ? "prefill " + pre + "%" : "" }, { w: (100 - pre) / 10, tint: "teal", text: 100 - pre >= 30 ? "decode " + (100 - pre) + "%" : "" }] });
  const waitAt = (id, n) => (id === "pp" ? { type: "queue", x: -6.5, y: 7, n, dir: [0, 1], s: 0.8, tint: "red" } : { type: "queue", x: -1, y: -1, n, dir: [1, 0], s: 0.8, tint: "red" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { in: L("users", "pp"), mid: L("pp", "dp"), out: L("dp", "screens") };
  const flowing = (r) => [{ route: ["in"], kind: "req", label: "prompt", rate: r[0] }, { route: ["mid"], kind: "msg", label: "read", rate: r[1] }, { route: ["out"], kind: "res", label: "answer", rate: r[2] }];
  return {
    title: "Two pools, and a ratio the traffic sets",
    summary: "Twelve machines split into a pool that reads prompts and a pool that writes answers. Chat drowns the writing pool, a resize fixes it, then document analysis arrives and drowns the reading pool. Finally, one shared pool: no ratio to get wrong, and a price on every long prompt.",
    plain: "a model does two different jobs for every request: prefill reads the whole prompt, decode writes the answer one token at a time. They want different things from the machine and get in each other's way when they share one. A big fleet can split them into two pools. Then someone has to choose how many machines go in each, and the right answer comes from the traffic, not from taste. This walk sizes the two pools for chat, then watches the traffic change.",
    reallife: "A sandwich bar with twelve staff: some take orders, some make sandwiches. On a day of long, fussy orders the order-takers are swamped while the makers wait. On a day of simple orders that each take ages to make, it is the other way round. Split the staff for today's customers, and rearrange when the customers change.",
    startby: "Press Next to meet the two pools, then watch the trays of machines, the two bars and the strip of work as the traffic changes. Arrow keys work too.",
    terms: [
      ["prefill", "the model reading the whole prompt in one pass before it writes anything"],
      ["decode", "the model writing its answer, one token at a time"],
      ["token", "a word piece; prompts and answers are counted in tokens"],
      ["GPU", "the graphics chip a model runs on"],
      ["pool", "a group of machines doing only one of the two jobs"],
      ["disaggregated", "split into separate pools, one per job"],
      ["aggregated", "the alternative: one shared pool where every machine does both jobs"],
      ["interference", "one job slowing the other down because they share a machine"],
      ["utilisation", "the share of a pool's capacity in use; past 95% the queue takes over"],
      ["memory bandwidth", "how fast a chip can read its own memory, which decode leans on"],
      ["first token", "time to first token: how long until the answer starts to appear"],
      ["each next token", "time per output token: the gap between words as the answer streams"],
      ["requests a second", "how many new requests arrive each second"],
      ["document analysis", "long documents in, short answers out"],
      ["retrieval-augmented", "documents fetched for each question are added to the prompt, so prompts are long"],
      ["agent loop", "the model is asked again and again, with a tool's result fed back each time"],
    ],
    metrics: [{ k: "split", label: "Prefill / decode machines" }, { k: "ttft", label: "First token" }, { k: "tpot", label: "Each next token" }],
    legend: [{ kind: "req", label: "a prompt arriving" }, { kind: "msg", label: "a prompt read, handed on" }, { kind: "res", label: "answer tokens" }],
    goals: [
      { text: "Why prefill and decode get separate pools", step: 1 },
      { text: "How the traffic sets the ratio between them", step: 2 },
      { text: "Why a fixed ratio is a bet on the traffic", step: 6 },
      { text: "What one shared pool saves, and what it costs", step: 8 },
    ],
    steps: [
      {
        short: "Two jobs", chapter: "concept", title: "Two jobs that get in each other's way",
        body: ["Every request needs two jobs. <b>Prefill</b> reads the whole prompt in one pass; <b>decode</b> writes the answer one token at a time. They want different things, and slow each other down when they share a GPU.", "So a big fleet can split its twelve machines into <b>two pools</b>. This one starts with 4 on prefill and 8 on decode. Is that right?"],
        table: { head: ["Job", "What it does", "Tune its pool for"], rows: [["Prefill", "reads the prompt", "more compute"], ["Decode", "writes the answer", "memory bandwidth and capacity"]] },
        metrics: { split: "4 / 8", ttft: null, tpot: null },
        focus: ["pp", "dp", "users", "screens"],
        scene: { ents: { users: users(), pp: pool("pp", 4, 0), dp: pool("dp", 8, 0), screens }, links, flows: [] },
      },
      {
        short: "The traffic", chapter: "how", title: "The traffic sets the ratio, not taste",
        body: ["Chat traffic: about <b>400 tokens in and 600 out</b>, 1.8 requests a second. Short prompts, long answers.", "Count the work in one request and <b>7%</b> of it is prefill, 93% is decode. On twelve machines that points to <b>1 on prefill and 11 on decode</b>."],
        table: { head: ["Chat traffic", "Figure"], rows: [["Tokens in", "400"], ["Tokens out", "600"], ["Work that is prefill", "7%"], ["Split it implies", "1 prefill, 11 decode"]] },
        metrics: { split: "4 / 8", ttft: null, tpot: null },
        focus: ["users", "work", "pp", "dp"],
        scene: (p) => { p.ents.users = users([{ text: "400 in, 600 out", tone: "violet" }]); p.ents.work = work(7, "Chat: 7% of the work is prefill");
          p.flows = flowing([0.5, 0.3, 0.3]); return p; },
      },
      {
        short: "Decode drowns", chapter: "problem", title: "On 4 and 8, the decode pool drowns",
        body: ["Leave the split at 4 and 8. The decode pool is at <b>101%</b>: more work than it can do, so a queue grows and each next token takes 57.8 ms.", "Meanwhile the prefill pool sits at <b>16%</b>. Because the pools are separate, those idle machines <b>cannot help</b>."],
        callout: { kind: "warn", text: "One pool queues while the other idles. That is the price of separating them." },
        changes: ["+ Decode pool: 101% used, a queue grows", "~ Prefill pool: 16% used, mostly idle"],
        metrics: { split: "4 / 8", ttft: { v: "78 ms", tone: "green" }, tpot: { v: "57.8 ms", tone: "red" } },
        focus: ["pp", "dp", "pu", "du", "qd"],
        scene: (p) => { p.ents.pp = pool("pp", 4, 1); p.ents.dp = pool("dp", 8, 8, true); p.ents.pu = used("pp", 16); p.ents.du = used("dp", 101); p.ents.qd = waitAt("dp", 6);
          p.flows = flowing([0.5, 0.6, 0.15]); return p; },
      },
      {
        short: "Resize", chapter: "solution", title: "Size it to the traffic: 1 and 11",
        body: ["Move three machines to decode: <b>1 on prefill, 11 on decode</b>, the split the traffic pointed to.", "Prefill is 65% used, decode 74%. Both pools are comfortable, the queue is gone, and each next token takes <b>15.9 ms</b>."],
        changes: ["~ Prefill pool: 4 machines → 1", "~ Decode pool: 8 machines → 11", "- The queue"],
        metrics: { split: { v: "1 / 11", tone: "green" }, ttft: { v: "144 ms", tone: "green" }, tpot: { v: "15.9 ms", tone: "green" } },
        focus: ["pp", "dp", "pu", "du"],
        scene: (p) => { delete p.ents.qd; p.ents.pp = pool("pp", 1, 1); p.ents.dp = pool("dp", 11, 8); p.ents.pu = used("pp", 65); p.ents.du = used("dp", 74);
          p.flows = flowing([0.5, 0.5, 0.5]); return p; },
      },
      {
        short: "New traffic", chapter: "how", title: "The product changes, and so does the work",
        body: ["A new feature launches: <b>document analysis</b>, about 12,000 tokens in and 180 out, 0.65 requests a second. Long prompts, short answers.", "Now <b>89%</b> of the work is prefill. This traffic points to <b>11 on prefill and 1 on decode</b>, but the fleet is still split 1 and 11."],
        table: { head: ["Document analysis", "Figure"], rows: [["Tokens in", "12,000"], ["Tokens out", "180"], ["Work that is prefill", "89%"], ["Split it implies", "11 prefill, 1 decode"]] },
        changes: ["~ Traffic: 400 in, 600 out → 12,000 in, 180 out", "~ Work that is prefill: 7% → 89%"],
        metrics: { split: "1 / 11", ttft: null, tpot: null },
        focus: ["users", "work", "pp", "dp"],
        scene: (p) => { p.ents.users = users([{ text: "12,000 in, 180 out", tone: "red" }]); p.ents.work = work(89, "Documents: 89% of the work is prefill");
          p.flows = flowing([0.7, 0.2, 0.2]); return p; },
      },
      {
        short: "Prefill drowns", chapter: "problem", title: "Still on 1 and 11, now the prefill pool drowns",
        body: ["The lone prefill machine is asked for <b>702%</b> of what it can do. A queue grows, and the first token takes <b>2,697 ms</b>.", "The decode pool sits at 8%, and it cannot help. The bottleneck has <b>moved</b>, and the split that suited chat is wrong now."],
        callout: { kind: "warn", text: "A fixed ratio is a bet on the traffic, and the bet is re-run every time the product changes." },
        changes: ["+ Prefill pool: 702% used, a queue grows", "~ Decode pool: 74% → 8% used"],
        metrics: { split: "1 / 11", ttft: { v: "2,697 ms", tone: "red" }, tpot: { v: "14.1 ms", tone: "green" } },
        focus: ["pp", "qp", "pu", "dp", "du"],
        scene: (p) => { p.ents.pp = pool("pp", 1, 1, true); p.ents.dp = pool("dp", 11, 1); p.ents.pu = used("pp", 702); p.ents.du = used("dp", 8); p.ents.qp = waitAt("pp", 7);
          p.flows = flowing([0.7, 0.12, 0.12]); return p; },
      },
      {
        short: "Resize again", chapter: "solution", title: "Re-size for the new traffic: 11 and 1",
        body: ["Move ten machines across: <b>11 on prefill, 1 on decode</b>. Prefill is 64% used, decode 88%, and the first token is back to <b>141 ms</b>.", "Each traffic shape points to its own split. <b>Measure</b> your own tokens in and out, then size to that."],
        table: { head: ["Traffic, tokens in and out", "Prefill / decode"], rows: [["Chat, 400 in, 600 out", "1 / 11"], ["Retrieval-augmented, 6,000 in, 400 out", "8 / 4"], ["Agent loop, 2,500 in, 120 out", "9 / 3"], ["Document analysis, 12,000 in, 180 out", "11 / 1"]] },
        changes: ["~ Prefill pool: 1 machine → 11", "~ Decode pool: 11 machines → 1", "- The queue"],
        metrics: { split: { v: "11 / 1", tone: "green" }, ttft: { v: "141 ms", tone: "green" }, tpot: { v: "18.8 ms", tone: "green" } },
        focus: ["pp", "dp", "pu", "du"],
        scene: (p) => { delete p.ents.qp; p.ents.pp = pool("pp", 11, 7); p.ents.dp = pool("dp", 1, 1); p.ents.pu = used("pp", 64); p.ents.du = used("dp", 88);
          p.flows = flowing([0.6, 0.45, 0.3]); return p; },
      },
      {
        short: "One pool", chapter: "tradeoff", title: "Or one shared pool: no ratio, and a pause",
        body: ["The alternative: one <b>shared pool</b> where every machine does both jobs. There is no ratio to get wrong, so a change in traffic costs nothing.", "The price is <b>interference</b>. For chat it runs at 86%; every long prompt puts a pause in somebody else's stream. The first token takes 319 ms against 144, each next token 22.0 ms against 15.9."],
        pair: [{ title: "Two pools", text: "No interference; you must predict the mix.", tone: "green" }, { title: "One shared pool", text: "No ratio to get wrong; prefill pauses decode." }],
        changes: ["- The two pools", "+ One pool of 12, both jobs", "~ Traffic: back to chat"],
        metrics: { split: { v: "12, shared", tone: "amber" }, ttft: { v: "319 ms", tone: "amber" }, tpot: { v: "22.0 ms", tone: "amber" } },
        focus: ["shared", "su", "users", "screens"],
        scene: (p) => { for (const k of ["pp", "dp", "pu", "du", "work"]) delete p.ents[k]; p.links = {};
          p.ents.users = users([{ text: "400 in, 600 out", tone: "violet" }]);
          p.ents.shared = { type: "cells", x: -1, y: -2, n: 12, cols: 4, s: 1.1, label: "One shared pool: 12 machines", fill: Array.from({ length: 12 }, (_, i) => (i < 10 ? (i % 2 ? "teal" : "blue") : null)) };
          p.ents.su = { type: "bar", x: -7, y: -8, v: 86, max: 100, ghost: true, w: 1.4, h: 40, tint: "amber", label: "Shared pool used", tags: [{ text: "86%", tone: "amber" }] };
          p.links.in = L("users", "shared"); p.links.out = L("shared", "screens");
          p.flows = [{ route: ["in"], kind: "req", label: "prompt", rate: 0.5 }, { route: ["out"], kind: "res", label: "answer", rate: 0.45 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Prefill</b> reads the prompt, <b>decode</b> writes the answer; sharing a machine, they interfere.", "Split into <b>two pools</b> and the traffic sets the ratio: chat needs decode, long documents need prefill.", "A wrong ratio leaves one pool queueing while the other idles, and it <b>cannot help</b>.", "A fixed ratio is a <b>bet on the mix</b>; re-size when the traffic changes.", "<b>One shared pool</b> never has the wrong ratio, and pays in interference on every long prompt."],
        metrics: { split: { v: "1 / 11 for chat", tone: "green" }, ttft: { v: "144 ms", tone: "green" }, tpot: { v: "15.9 ms", tone: "green" } },
        frame: "all",
        scene: (p) => { delete p.ents.shared; delete p.ents.su;
          p.ents.pp = pool("pp", 1, 1); p.ents.dp = pool("dp", 11, 8); p.ents.pu = used("pp", 65); p.ents.du = used("dp", 74); p.ents.work = work(7, "Chat: 7% of the work is prefill");
          p.links = Object.assign({}, links); p.flows = flowing([0.5, 0.5, 0.5]); return p; },
      },
    ],
  };
})();
