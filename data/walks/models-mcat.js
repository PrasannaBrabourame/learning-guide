/* Walkthrough on The catalogue tab: a shop that makes its product photos with GPT-Image-2 narrows the
   737 models to the 35 image makers offered today, switches on the deprecated status, opens the row
   (shuts down 10 February 2027, 55 days after 17 December 2026, replacement GPT-Image-2.6 Sunburst),
   searches the replacement and reads where it is sold, then reads the "who makes what" grid.
   Every name, date and count is the tab's own (data/models.json, as of 17 December 2026). */
(window.WALKS = window.WALKS || {})["models-mcat"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  /* the shelf: one slot per model, in blocks by status; a retired model is an empty slot */
  const BLOCKS = [["current", 281, "green"], ["preview", 29, "teal"], ["legacy", 145, "sand"], ["deprecated", 80, "orange"], ["retired", 202, null]];
  const TOTAL = 737;
  /* where the image makers sit: 34 current and 1 preview among the 310 offered today, 2 deprecated further on */
  const IMG = []; for (let k = 0; k < 34; k++) IMG.push(Math.round(4 + k * 8.1)); IMG.push(281 + 13);
  const SUN = IMG[21], NANO = 310 + 145 + 11, OLD = 310 + 145 + 46;
  const byStatus = (show) => { const f = []; for (const [st, n, t] of BLOCKS) for (let i = 0; i < n; i++) f.push(show.includes(st) ? t : null); return f; };
  const only = (cells) => { const f = new Array(TOTAL).fill(null); for (const [i, v] of cells) f[i] = v; return f; };
  const images = (withDep) => only(IMG.map((i) => [i, "orange"]).concat(withDep ? [[NANO, { t: "red", state: "bad" }], [OLD, { t: "red", state: "bad" }]] : []));
  const shelfBase = at(6, -11, { type: "cells", n: TOTAL, cols: 31, s: 0.42, tint: "green", label: "The catalogue: 737 models" });
  const shelf = (fill, tag, tone) => Object.assign({}, shelfBase, { fill }, tag ? { tags: [{ text: tag, tone: tone || "amber" }] } : {});
  const shop = at(-21, -13, { type: "person", s: 1.25, label: "The shop", tint: "sand" });
  const oldBase = at(-14, 1, { type: "model", glyph: "draw", label: "GPT-Image-2", tint: "orange", s: 1.25 });
  const old = (t, tone) => Object.assign({}, oldBase, t ? { tags: [{ text: t, tone: tone || "amber" }] } : {});
  const row = at(-27, 9, { type: "doc", lines: 6, s: 1.45, label: "GPT-Image-2's row" });
  const days = at(-6.5, 8.5, { type: "timeline", unit: 1.4, segs: [{ w: 5.5, tint: "amber", text: "55 days" }, { w: 1.6, tint: "red", text: "off" }], label: "17 Dec 2026 to 10 Feb 2027" });
  const neuBase = at(2, 17, { type: "model", glyph: "draw", label: "GPT-Image-2.6 Sunburst", tint: "green", s: 1.25 });
  const neu = (t, tone) => Object.assign({}, neuBase, t ? { tags: [{ text: t, tone: tone || "green" }] } : {});
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const using = { route: ["use"], kind: "req", label: "description", back: "res", backLabel: "photo", bounce: true, rate: 0.3, speed: 40, max: 2 };
  const maker = (a, d, v, label, kinds) => at(a, d, { type: "bar", v, max: 9, h: 50, ghost: true, w: 1.4, tint: kinds <= 2 ? "orange" : "blue", label, tags: [{ text: v + " today", tone: kinds <= 2 ? "amber" : "blue" }] });
  return {
    title: "Is our picture model safe to keep?",
    summary: "A shop makes its website photos with GPT-Image-2. Narrow the catalogue's 737 models to the 35 image makers offered today, switch on the deprecated sticker, open the row with its shutdown date and replacement, check where the replacement is sold, and see who else makes pictures.",
    plain: "the catalogue is the whole shelf: 737 models, each wearing a status sticker. This walk follows a shop that makes its product photos with GPT-Image-2 and wants to know whether that is safe. It narrows the shelf one filter at a time, opens one row, reads the shutdown date and the named replacement, and then looks at who else makes pictures.",
    reallife: "Checking the one jar you rely on in a full larder. You go to the right shelf, find the jar, read the date on its label and note what it says to buy instead. You never read every jar.",
    startby: "Press Next to narrow the shelf of 737 one filter at a time. Watch the slots go dark until the shop's model is found, then open its row. Arrow keys work too.",
    terms: [
      ["catalogue", "the tab's list of every model, one row each, with filters for kind, status and weights, and a search box"],
      ["provider", "the company that makes or sells the model"],
      ["status", "the sticker on every model: current, preview, legacy, deprecated or retired"],
      ["current", "offered and recommended today"],
      ["preview", "available to try, not final; it may change"],
      ["legacy", "still works, but a newer model has replaced it"],
      ["deprecated", "a shutdown date has been announced"],
      ["retired", "switched off; requests to it no longer work"],
      ["offered today", "current or preview: the models you can start using now"],
      ["row", "one model's line in the catalogue; click it to open its details"],
      ["model id", "the exact name a program uses to ask for the model"],
      ["API", "application programming interface: the way a program sends requests to a model over the internet"],
      ["own API", "sold directly by its maker over the internet"],
      ["Azure", "Microsoft's cloud, which also sells other companies' models"],
      ["weights", "the learned numbers that make up a model; closed means they stay with the maker"],
      ["replacement", "the model the provider names as the one to move to"],
      ["specialist", "a company that makes one or two kinds of model only"],
    ],
    metrics: [{ k: "show", label: "Models showing" }, { k: "filter", label: "Filters on" }, { k: "days", label: "Days to shutdown" }],
    legend: [{ kind: "req", label: "the shop's description" }, { kind: "res", label: "the photo that comes back" }],
    goals: [
      { text: "What the five status stickers mean", step: 1 },
      { text: "How filters narrow 737 models to a few", step: 4 },
      { text: "What a row tells you, shutdown date included", step: 6 },
      { text: "Why you read the replacement's row too", step: 7 },
      { text: "Which providers make everything, and which specialise", step: 8 },
    ],
    steps: [
      {
        short: "Is it safe?", chapter: "problem", title: "Our photos come from GPT-Image-2. Is that safe?",
        body: ["A small shop makes its website's product photos with <b>GPT-Image-2</b>. Someone asks: will it still be there next year?", "The <b>catalogue</b> knows. It holds <b>737</b> models from 34 providers, and each one wears a <b>status</b> sticker. The empty slots are models already switched off."],
        table: { head: ["Status", "Means", "Models"], rows: [["current", "offered and recommended", "281"], ["preview", "to try, not final", "29"], ["legacy", "works, but replaced", "145"], ["deprecated", "shutdown date set", "80"], ["retired", "switched off", "202"]] },
        metrics: { show: "737", filter: "none", days: null },
        focus: ["shelf", "shop", "old"],
        scene: { ents: { shelf: shelf(byStatus(["current", "preview", "legacy", "deprecated"])), shop, old: old("our photos", "muted") }, links: { use: L("shop", "old") }, flows: [using] },
      },
      {
        short: "Today", chapter: "how", title: "It opens on what you can use today: 310",
        body: ["The catalogue opens on the models <b>offered today</b>, current or preview, grouped by provider and newest first. That is <b>310</b> of the 737.", "Legacy, deprecated and retired models stay hidden until you switch their status on."],
        changes: ["~ Showing: 737 → 310", "- Legacy, deprecated and retired: hidden"],
        metrics: { show: { v: "310", tone: "amber" }, filter: "offered today", days: null },
        focus: ["shelf"],
        scene: (p) => { p.ents.shelf = shelf(byStatus(["current", "preview"]), "310 showing"); return p; },
      },
      {
        short: "Images", chapter: "how", title: "Pick a kind: Makes images leaves 35",
        body: ["Under <b>kind</b>, pick <b>Makes images</b>. 35 models offered today draw or edit pictures from a written description.", "The shop's own model is <b>not among them</b>. Something has happened to GPT-Image-2."],
        changes: ["+ Kind: Makes images", "~ Showing: 310 → 35"],
        metrics: { show: { v: "35", tone: "amber" }, filter: "today, images", days: null },
        focus: ["shelf", "old"],
        scene: (p) => { p.ents.shelf = shelf(images(false), "35 showing"); p.ents.old = old("not on the list", "amber"); return p; },
      },
      {
        short: "Deprecated", chapter: "technique", title: "Switch on the deprecated sticker: 2 more",
        body: ["Switch on the <b>deprecated</b> status as well. Two more image makers appear, both with a <b>shutdown date</b> set.", "One of them is <b>GPT-Image-2</b>. The other is Google's Nano Banana."],
        table: { head: ["Model", "Maker", "Shuts down"], rows: [["GPT-Image-2", "OpenAI", "10 February 2027"], ["Nano Banana", "Google", "15 March 2027"]] },
        changes: ["+ Status: deprecated", "~ Showing: 35 → 37"],
        metrics: { show: { v: "37", tone: "red" }, filter: "+ deprecated", days: null },
        focus: ["shelf", "old"],
        scene: (p) => { p.ents.shelf = shelf(images(true), "2 deprecated", "red"); p.ents.old = Object.assign(old("deprecated", "red"), { state: "hot" }); return p; },
      },
      {
        short: "Open the row", chapter: "how", title: "Open its row",
        body: ["Click the row to open it. The card says what the model is for, and what goes in and comes out. It also says when it came out, <b>where</b> you can get it, and whether its weights are open.", "GPT-Image-2 takes text and a picture and gives back a picture. It came out in April 2026, and it is sold through OpenAI's own API and on Azure."],
        table: { head: ["The row says", ""], rows: [["model id", "gpt-image-2"], ["goes in and out", "text + image → image"], ["released", "April 2026"], ["where", "own API, Azure"], ["weights", "closed"]] },
        changes: ["+ GPT-Image-2's row, open"],
        metrics: { show: "37", filter: "+ deprecated", days: null },
        focus: ["old", "row", "shop"],
        scene: (p) => { p.ents.row = row; p.links.open = L("old", "row", { style: "dashed" }); return p; },
      },
      {
        short: "55 days", chapter: "problem", title: "55 days left, and a named replacement",
        body: ["Further down the card: <b>shuts down 10 February 2027</b>, 55 days after 17 December 2026. On that day every request naming GPT-Image-2 fails.", "The card also names the <b>replacement</b>: GPT-Image-2.6 Sunburst."],
        table: { head: ["The row also says", ""], rows: [["status", "deprecated"], ["shuts down", "10 February 2027"], ["days left", "55"], ["replacement", "GPT-Image-2.6 Sunburst"]] },
        callout: { kind: "warn", text: "A model does not slow down before its shutdown date. On the day, requests simply fail." },
        changes: ["+ Shutdown date: 10 February 2027", "+ Replacement: GPT-Image-2.6 Sunburst"],
        metrics: { show: "37", filter: "+ deprecated", days: { v: "55", tone: "amber" } },
        focus: ["old", "row", "days", "neu"],
        scene: (p) => { p.ents.days = days; p.ents.neu = neu("replacement", "green"); p.ents.old = Object.assign(old("shuts down 10 Feb 2027", "red"), { state: "hot" }); return p; },
      },
      {
        short: "Where", chapter: "solution", title: "Search the replacement, and read where it is sold",
        body: ["Type <b>sunburst</b> in the search box and one row is left. GPT-Image-2.6 Sunburst is current, came out in November 2026, and makes and edits detailed pictures from a written description.", "One line matters most for this shop: <b>where</b>. It is sold through OpenAI's own API only, not on Azure. A shop that reaches GPT-Image-2 through Azure needs a new route as well as a new name."],
        pair: [{ title: "GPT-Image-2", text: "deprecated · own API, Azure" }, { title: "GPT-Image-2.6 Sunburst", text: "current · own API only", tone: "green" }],
        callout: { kind: "tip", text: "Read the replacement's row before planning the move: what goes in and out, and where you can get it." },
        changes: ["+ Search: sunburst", "~ Showing: 37 → 1"],
        metrics: { show: { v: "1", tone: "green" }, filter: "search: sunburst", days: "55" },
        focus: ["shelf", "neu", "old", "az"],
        scene: (p) => { p.ents.shelf = shelf(only([[SUN, { t: "green", state: "good" }]]), "1 showing", "green"); delete p.ents.row; delete p.ents.days; delete p.links.open; p.flows = [];
          p.ents.neu = neu("own API only", "amber"); p.ents.old = Object.assign(old("own API, Azure", "muted"), { state: "hot" });
          p.ents.az = at(-19, 25, { type: "block", glyph: "Azure", label: "Azure", tint: "blue", s: 0.95 });
          p.links.az1 = L("az", "old"); p.links.az2 = L("az", "neu", { style: "red", heads: "none", label: "not on Azure", labelTone: "red" }); return p; },
      },
      {
        short: "Who makes", chapter: "insight", title: "Who else makes pictures",
        body: ["The <b>who makes what</b> grid counts each provider's models offered today, kind by kind. Fourteen providers make pictures. <b>Black Forest Labs</b> has the most, 9, and makes only two kinds of model.", "Six providers make eight or more kinds: Google, Qwen, Cohere, Meta, Microsoft and OpenAI. The rest <b>specialise</b>."],
        table: { head: ["Provider", "Picture models", "Kinds it makes"], rows: [["Black Forest Labs", "9", "2"], ["Google", "4", "13"], ["Ideogram", "3", "1"], ["Recraft", "3", "1"], ["OpenAI", "2", "8"]] },
        callout: { kind: "idea", text: "A one-stop provider is simpler to buy from; a specialist is often better at its one trade. Most real systems mix both." },
        metrics: { show: "the grid", filter: "Makes images", days: "55" },
        focus: ["bfl", "goog", "ideo", "recr"],
        scene: (p) => { for (const k of ["row", "days", "old", "neu", "shop", "az"]) delete p.ents[k]; p.links = {}; p.flows = []; p.ents.shelf = shelf(images(false));
          p.ents.bfl = maker(-19, 8, 9, "Black Forest Labs", 2); p.ents.goog = maker(-8, 15, 4, "Google", 13);
          p.ents.ideo = maker(3, 22, 3, "Ideogram", 1); p.ents.recr = maker(14, 29, 3, "Recraft", 1); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The catalogue holds <b>737</b> models and opens on the <b>310</b> offered today.", "<b>Filters</b> narrow it: a kind, a status, open weights, or a name in the search box.", "A model you rely on can hide under <b>deprecated</b>: switch that status on to find it.", "Its row gives the <b>shutdown date</b>, the days left and the <b>replacement</b>. Read where the replacement is sold, too.", "A few providers make almost everything; most <b>specialise</b>."],
        callout: { kind: "next", text: "The Lifecycle tab plans the move itself: it counts the days for every model with a shutdown date." },
        metrics: { show: "37", filter: "today, images, deprecated", days: "55" },
        frame: "all",
        scene: (p) => { for (const k of ["bfl", "goog", "ideo", "recr"]) delete p.ents[k]; p.ents.shelf = shelf(images(true)); p.ents.shop = shop;
          p.ents.old = old("deprecated", "red"); p.ents.days = days; p.ents.neu = neu("current", "green"); p.links.use = L("shop", "old"); p.flows = []; return p; },
      },
    ],
  };
})();
