/* Walkthrough on the Side by side tab: an engineering firm ticks its needs one at a time in "find me a
   model" (115 text-writing models offered today → reads images 78 → window of 1M 34 → open weights 10 →
   reply of 128K 4), adds one need too many (reads PDF files: 0), reads the four side by side, and tests them on
   its own examples. Every count, name and number is the tab's own (data/models.json, as of 17 December 2026). */
(window.WALKS = window.WALKS || {})["models-mcmp"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  /* the tray: one slot per text-writing model offered today; each need keeps a subset of the last one lit */
  const N = 115, ORDER = []; for (let i = 0; i < N; i++) ORDER.push((i * 47) % N);
  const keep = (k, tint) => { const f = new Array(N).fill(null); ORDER.slice(0, k).forEach((i) => { f[i] = tint || "blue"; }); return f; };
  const trayBase = at(-3, -6, { type: "cells", n: N, cols: 12, s: 0.9, tint: "blue", label: "115 text-writing models, offered today" });
  const tray = (k, tag, tone, tint) => Object.assign({}, trayBase, { fill: keep(k, tint), tags: [{ text: tag, tone: tone || "amber" }] });
  const firm = at(-21, -4, { type: "person", s: 1.25, label: "The firm", tint: "sand" });
  const needsBase = at(13, -11, { type: "stack", tint: "violet", s: 1.3, label: "Needs ticked" });
  const needs = (n, tint, tag, tone) => Object.assign({}, needsBase, { n }, tint ? { tint } : {}, { tags: [{ text: tag || n + " ticked", tone: tone || "violet" }] });
  const chip = (a, d, glyph, label) => at(a, d, { type: "chip", glyph, label, tint: "green", s: 1.15 });
  const CHIPS = { kimi: chip(-15, 12, "K3.1", "Kimi K3.1 Pro"), m4: chip(-5, 17, "M4", "MiniMax-M4"), m31: chip(5, 22, "M3.1", "MiniMax-M3.1-Flash"), ds: chip(15, 27, "V4.1", "DeepSeek-V4.1-Flash") };
  const bar = (a, d, v, text) => at(a, d, { type: "bar", v, max: 512, h: 46, ghost: true, w: 1.3, tint: "blue", tags: [{ text, tone: "blue" }] });
  const BARS = { bkimi: bar(-9, 7, 262, "262K out"), bm4: bar(1, 12, 256, "256K out"), bm31: bar(11, 17, 512, "512K out"), bds: bar(21, 22, 384, "384K out") };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tick = (label) => [{ route: ["ask"], kind: "msg", label, rate: 0.35, speed: 40, max: 2 }];
  return {
    title: "Four needs, a shortlist of four",
    summary: "An engineering firm wants a model that reads long manuals with diagrams, runs on its own computers and writes long reports. Tick one need at a time and watch 115 text-writing models shrink to 4, see one need too many empty the list, read the four side by side, and let real examples pick the winner.",
    plain: "115 text-writing models are offered today, and every spec sheet looks impressive. This walk follows one engineering firm as it ticks its needs one at a time in the find-me-a-model tool. Each need knocks models out until four are left: a shortlist. The firm then reads the four side by side and tests them on its own examples, because a spec sheet cannot say which one does the job best.",
    reallife: "Booking a hotel for a work trip: near the office, with a desk, under the budget. Each tick empties the list a little. You compare the last few side by side, and the first night decides.",
    startby: "Press Next to tick the firm's needs one by one. Watch the tray of 115 go dark while the pile of needs grows. Arrow keys work too.",
    terms: [
      ["text-writing model", "a model whose answer is text: the chat, reasoning, vision, code and small kinds"],
      ["need", "one thing the job must have, ticked in the find-me-a-model tool"],
      ["spec sheet", "the published facts about a model, such as how much it reads and writes at once"],
      ["context window", "the most text the model can read at once, counted in tokens, the reply included"],
      ["token", "a piece of text about three quarters of a word"],
      ["M, K", "million and thousand, as in 1M tokens or 128K tokens"],
      ["open weights", "the model's learned numbers can be downloaded and run on your own computers"],
      ["reply", "the longest single answer a model will write, also called its max output"],
      ["out", "on a tag, how long a reply the model can write, such as 512K out"],
      ["shortlist", "the few models that meet every need, before any testing"],
      ["side by side", "the tool that sets up to three models in columns, one line per fact, to read across"],
      ["PDF", "a document file that keeps its page layout"],
    ],
    metrics: [{ k: "fit", label: "Still fit" }, { k: "needs", label: "Needs ticked" }, { k: "page", label: "The page says" }],
    legend: [{ kind: "msg", label: "a need, ticked" }, { kind: "req", label: "a real example, tested" }],
    goals: [
      { text: "How each need shrinks the list", step: 4 },
      { text: "When a list is short enough to test", step: 5 },
      { text: "What to do when nothing is left", step: 6 },
      { text: "How to read models side by side", step: 7 },
      { text: "Why your own examples pick the winner", step: 8 },
    ],
    steps: [
      {
        short: "115 fit", chapter: "problem", title: "115 models could write the answers",
        body: ["An engineering firm wants an assistant for its manuals. The <b>find me a model</b> tool starts with every <b>text-writing</b> model offered today: <b>115</b>.", "Every spec sheet looks impressive. So the firm writes down what the job really needs, and ticks the <b>needs</b> one at a time."],
        table: { head: ["The job", "The need to tick"], rows: [["Manuals full of diagrams", "reads images"], ["A whole manual at once", "window of 1M"], ["Manuals stay in-house", "open weights"], ["Long reports back", "reply of 128K"]] },
        metrics: { fit: "115", needs: "0", page: "115 still fit" },
        focus: ["firm", "tray", "needs"],
        scene: { ents: { firm, tray: tray(N, "115 fit", "muted"), needs: needs(0, null, "none yet", "muted") }, links: { ask: L("firm", "tray", { style: "dashed" }) }, flows: [] },
      },
      {
        short: "Images", chapter: "how", title: "Need 1, reads images: 78 left",
        body: ["Tick <b>reads images</b>, for the diagrams. Models that read only text drop out, and <b>78</b> are left.", "One tick, and about a third of the tray goes dark."],
        changes: ["+ Need: reads images", "~ Still fit: 115 → 78"],
        metrics: { fit: { v: "78", tone: "amber" }, needs: "1", page: "78 still fit" },
        focus: ["firm", "tray", "needs"],
        scene: (p) => { p.ents.tray = tray(78, "78 fit"); p.ents.needs = needs(1); p.flows = tick("reads images"); return p; },
      },
      {
        short: "1M window", chapter: "how", title: "Need 2, a window of 1M: 34 left",
        body: ["Set the <b>context window</b> to at least <b>1M</b> tokens, so a whole manual fits in one read. <b>34</b> are left.", "The window is the most text a model can read at once; a token is about three quarters of a word."],
        changes: ["+ Need: window of 1M", "~ Still fit: 78 → 34"],
        metrics: { fit: { v: "34", tone: "amber" }, needs: "2", page: "34 still fit" },
        focus: ["firm", "tray", "needs"],
        scene: (p) => { p.ents.tray = tray(34, "34 fit"); p.ents.needs = needs(2); p.flows = tick("window of 1M"); return p; },
      },
      {
        short: "Open", chapter: "how", title: "Need 3, open weights: 10 left",
        body: ["The manuals must not leave the building, so tick <b>open weights</b>: models the firm can download and run on its own computers. <b>10</b> are left.", "The page says 10 still fit, and asks for the need that matters most next."],
        callout: { kind: "tip", text: "Add the need that matters most to your job until the list is short enough to test." },
        changes: ["+ Need: open weights", "~ Still fit: 34 → 10"],
        metrics: { fit: { v: "10", tone: "amber" }, needs: "3", page: "10 still fit" },
        focus: ["firm", "tray", "needs"],
        scene: (p) => { p.ents.tray = tray(10, "10 fit"); p.ents.needs = needs(3); p.flows = tick("open weights"); return p; },
      },
      {
        short: "Shortlist", chapter: "technique", title: "Need 4, a reply of 128K: a shortlist of 4",
        body: ["Reports run long, so set the <b>reply</b> to at least <b>128K</b> tokens. Four models are left: a <b>shortlist</b>.", "Kimi K3.1 Pro, MiniMax-M4, MiniMax-M3.1-Flash and DeepSeek-V4.1-Flash. Four is small enough to test each one on twenty of the firm's own examples."],
        callout: { kind: "idea", text: "A shortlist, not a ranking: none of the four has won anything yet." },
        changes: ["+ Need: reply of 128K", "~ Still fit: 10 → 4", "+ The shortlist: four models"],
        metrics: { fit: { v: "4", tone: "green" }, needs: "4", page: { v: "a shortlist of 4", tone: "green" } },
        focus: ["firm", "tray", "kimi", "m4", "m31", "ds"],
        scene: (p) => { p.ents.tray = tray(4, "4 fit", "green", "green"); p.ents.needs = needs(4); p.flows = tick("reply of 128K"); Object.assign(p.ents, CHIPS); return p; },
      },
      {
        short: "Too many", chapter: "tradeoff", title: "One need too many: nothing left",
        body: ["Someone adds <b>reads PDF files</b>. The tray goes dark: <b>no model</b> offered today meets all five needs.", "The page's advice: drop the least important need, or split the job between two models. The firm drops the PDF need and keeps its four."],
        callout: { kind: "warn", text: "No model meets every need? Drop the least important one, or split the job between two models." },
        changes: ["+ Need: reads PDF files", "~ Still fit: 4 → 0"],
        metrics: { fit: { v: "0", tone: "red" }, needs: { v: "5", tone: "red" }, page: { v: "no model meets every need", tone: "red" } },
        focus: ["firm", "tray", "needs", "kimi", "m4", "m31", "ds"],
        scene: (p) => { p.ents.tray = tray(0, "0 fit", "red"); p.ents.needs = needs(5, "red", "one too many", "red"); p.flows = tick("reads PDF files");
          for (const k of Object.keys(CHIPS)) p.ents[k] = Object.assign({}, CHIPS[k], { state: "dead" }); return p; },
      },
      {
        short: "Side by side", chapter: "how", title: "Read them side by side, across not down",
        body: ["Back to four. Set them <b>side by side</b>, three at a time, and read each line across. All four read about 1M tokens at once, so that line no longer separates them.", "The <b>reply</b> line does: from 256K for MiniMax-M4 to 512K for MiniMax-M3.1-Flash. No model wins every line; the job decides which line matters."],
        table: { head: ["Model", "Reads at once", "Writes up to"], rows: [["Kimi K3.1 Pro", "1.05M", "262K"], ["MiniMax-M4", "1M", "256K"], ["MiniMax-M3.1-Flash", "1M", "512K"], ["DeepSeek-V4.1-Flash", "1M", "384K"]] },
        changes: ["- Need: reads PDF files", "~ Still fit: 0 → 4", "+ A bar for each reply"],
        metrics: { fit: { v: "4", tone: "green" }, needs: "4", page: "a shortlist of 4" },
        focus: ["kimi", "m4", "m31", "ds", "bkimi", "bm4", "bm31", "bds"],
        scene: (p) => { p.ents.tray = tray(4, "4 fit", "green", "green"); p.ents.needs = needs(4); p.flows = []; Object.assign(p.ents, CHIPS, BARS); return p; },
      },
      {
        short: "Test", chapter: "insight", title: "Real examples pick the winner",
        body: ["A spec sheet says what a model can take, not how well it does the job. The firm runs <b>twenty of its own real examples</b> through each of the four.", "Whichever answers them best wins. <b>Filters make the shortlist; your own examples pick the winner.</b>"],
        callout: { kind: "idea", text: "A spec sheet tells you what a model can take; only a test on your own examples tells you how well it does the job." },
        changes: ["+ Twenty real examples, run through all four"],
        metrics: { fit: "4", needs: "4", page: "test the four" },
        focus: ["ex", "kimi", "m4", "m31", "ds"],
        scene: (p) => { for (const k of Object.keys(BARS)) delete p.ents[k];
          p.ents.ex = at(-26, 19, { type: "doc", pile: 3, lines: 5, s: 1.3, label: "20 real examples", tint: "amber" });
          p.links = { e1: L("ex", "kimi"), e2: L("ex", "m4"), e3: L("ex", "m31"), e4: L("ex", "ds") };
          p.flows = ["e1", "e2", "e3", "e4"].map((r) => ({ route: [r], kind: "req", label: "example", rate: 0.3, speed: 45, max: 1 })); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The find tool starts with <b>115</b> text-writing models offered today.", "Each <b>need</b> knocks models out: 78, then 34, then 10, then a <b>shortlist</b> of 4.", "One need too many leaves <b>none</b>: drop the least important need, or split the job.", "Read the shortlist <b>side by side</b>, across not down: no model wins every line.", "<b>Your own examples</b> pick the winner, not the spec sheet."],
        callout: { kind: "next", text: "Tick the same four needs in the find tool below, then set three of the four side by side in the comparison above." },
        metrics: { fit: "4", needs: "4", page: "test the four" },
        frame: "all",
      },
    ],
  };
})();
