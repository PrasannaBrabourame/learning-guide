/* Walkthrough on the Open and closed tab: a model is a big file of learned numbers; a closed model answers
   over the internet while the file stays at its maker, an open-weights file is downloaded and run in-house;
   112 of the 310 offered today are open; a small shop and a hospital answer the tab's five questions and get
   different verdicts. Counts and verdicts are the tab's own (data/models.json, as of 17 December 2026). */
(window.WALKS = window.WALKS || {})["models-mopen"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const yours = { type: "zone", x: -12, y: 2, w: 10, d: 10, label: "Your building", labelAt: "back", tint: "sand" };
  const maker = { type: "zone", x: 2, y: -12, w: 10, d: 10, label: "The maker's computers", labelAt: "back", tint: "slate" };
  const personBase = at(-19, -2, { type: "person", s: 1.25, label: "You", tint: "sand" });
  const person = (label, tag, tone) => Object.assign({}, personBase, { label }, tag ? { tags: [{ text: tag, tone: tone || "muted" }] } : {});
  const rackBase = at(-9, 3, { type: "rack", n: 3, s: 1.2, label: "Your computers", tint: "slate", lit: ["off", "off", "off"] });
  const rack = (on, tag, tone) => Object.assign({}, rackBase, on ? { lit: ["ok", "ok", "busy"] } : {}, tag ? { tags: [{ text: tag, tone: tone || "green" }] } : {});
  const weights = at(10, -5, { type: "doc", pile: 4, lines: 5, s: 1.3, label: "The weights", tint: "violet" });
  const copy = at(-13, -7, { type: "doc", pile: 2, lines: 5, s: 1.1, label: "Your copy", tint: "violet" });
  const modelBase = at(16, 3, { type: "chip", glyph: "model", label: "Closed model", tint: "blue", s: 1.25 });
  const model = (tag, tone) => Object.assign({}, modelBase, tag ? { tags: [{ text: tag, tone: tone || "blue" }] } : {});
  /* the five questions, numbered as on the tab; a lit slot is a yes */
  const asks = (yes, tint, tag) => at(0, 17, { type: "cells", n: 5, cols: 5, s: 1.5, glyphs: ["1", "2", "3", "4", "5"], tint: tint || "green",
    fill: [1, 2, 3, 4, 5].map((i) => (yes.includes(i) ? tint || "green" : null)), label: "Five questions, lit is yes", tags: tag ? [{ text: tag, tone: tint === "amber" ? "amber" : "green" }] : [] });
  const share = (a, d, o, n, label) => at(a, d, { type: "bar", v: o, max: n, h: 44, ghost: true, w: 1.3, tint: "violet", label, tags: [{ text: o + " of " + n + " open", tone: "violet" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const viaNet = { route: ["net"], kind: "req", label: "your text", back: "res", backLabel: "answer", bounce: true, rate: 0.3, speed: 50, max: 2 };
  const atHome = { route: ["own"], kind: "req", label: "your text", back: "res", backLabel: "answer", bounce: true, rate: 0.3, speed: 30, max: 2 };
  return {
    title: "A shop and a hospital choose: rent or own",
    summary: "A model is a big file of learned numbers. Watch a closed model answer over the internet while its file stays at the maker, and an open-weights file get downloaded and run in-house. Then count how many of today's models are open, and see a small shop and a hospital answer the same five questions and choose differently.",
    plain: "underneath, every model is a very large file of learned numbers called its weights. A closed model keeps that file at its maker: you send your text over the internet and get the answer back. An open-weights model lets you download the file and run it on your own computers. This walk shows both, counts how many of the models offered today are open, and lets a small shop and a hospital each answer five questions.",
    reallife: "Bread. You can buy a loaf from the baker every day, or get the recipe and bake at home. Buying needs nothing but money. Baking needs an oven, a baker and time, but the dough never leaves your kitchen and nobody can stop you making it.",
    startby: "Press Next to send your text to a closed model, then download an open one. Watch where the packets go, and what stays inside your building. Arrow keys work too.",
    terms: [
      ["weights", "the very large file of learned numbers that makes up a model"],
      ["closed model", "one whose weights stay with its maker; you use it over the internet"],
      ["open weights", "the model's file can be downloaded and run on your own computers or any cloud"],
      ["maker", "the company that builds the model"],
      ["your computers", "servers you run yourself, with graphics chips; each light shows one is working"],
      ["graphics chip", "the kind of processor models run fastest on; also called a GPU"],
      ["GPU", "graphics processing unit: a chip built for doing many sums at once"],
      ["pay per use", "paying for each request, so the bill grows with traffic"],
      ["train further", "teach a model more from your own examples; also called fine-tuning"],
      ["cloud", "renting computers from a large company over the internet"],
      ["region", "the country or area where a cloud's computers stand, and so where data is processed"],
      ["offered today", "current or in preview on 17 December 2026"],
      ["setting", "one value in your code that names the model, so changing model is one edit"],
    ],
    metrics: [{ k: "data", label: "Your data goes" }, { k: "runs", label: "Who runs it" }, { k: "fit", label: "Best fit" }],
    legend: [{ kind: "req", label: "your text" }, { kind: "res", label: "the answer" }, { kind: "write", label: "the weights, downloaded" }],
    goals: [
      { text: "What open and closed mean, as a file", step: 3 },
      { text: "The trade between them, question by question", step: 4 },
      { text: "How many models are open, and who sells both", step: 5 },
      { text: "Which answers point to renting, and which to owning", step: 7 },
    ],
    steps: [
      {
        short: "The file", chapter: "concept", title: "Every model is a big file of learned numbers",
        body: ["Underneath, every model is a very large file of learned numbers called its <b>weights</b>. Whoever holds the file can run the model.", "A <b>closed</b> model's maker keeps the file on its own computers. An <b>open-weights</b> model's maker lets anyone download it."],
        pair: [{ title: "Closed", text: "The file stays with the maker. You use the model over the internet." }, { title: "Open weights", text: "Anyone can download the file and run it, at home or on any cloud." }],
        metrics: { data: null, runs: null, fit: null },
        focus: ["weights", "model", "maker"],
        scene: { ents: { yours, maker, you: person("You"), rack: rack(false), weights, model: model() }, links: {}, flows: [] },
      },
      {
        short: "Closed", chapter: "how", title: "Closed: your text travels, the file stays put",
        body: ["With a closed model, <b>you send your text</b> to the maker over the internet, and the answer comes back. You never see the file.", "There are no servers to look after, and you <b>pay per use</b>. But your data goes to the maker's computers, under the maker's terms."],
        callout: { kind: "warn", text: "The maker sets the shutdown date. A closed model can be taken away." },
        changes: ["+ Your text: over the internet to the maker", "+ The answer: back the same way"],
        metrics: { data: { v: "to the maker", tone: "amber" }, runs: "the maker", fit: null },
        focus: ["you", "model", "weights"],
        scene: (p) => { p.links.net = L("you", "model", { label: "the internet", labelAt: 0.5 }); p.flows = [viaNet]; p.ents.model = model("pay per use"); return p; },
      },
      {
        short: "Open", chapter: "how", title: "Open weights: download the file, run it yourself",
        body: ["With open weights, you <b>download the file</b> once and run it on <b>your own computers</b>. Your text never leaves the building.", "Now you keep it running: computers with graphics chips, updates and monitoring. And nobody can switch your copy off."],
        changes: ["+ A copy of the weights, downloaded", "+ Your computers, switched on", "~ Your text: stays inside"],
        metrics: { data: { v: "stays inside", tone: "green" }, runs: "you", fit: null },
        focus: ["you", "rack", "copy", "weights"],
        scene: (p) => { p.ents.copy = copy; p.ents.rack = rack(true, "you run it"); p.links.dl = L("weights", "copy", { style: "dashed", label: "download", labelAt: 0.5 }); p.links.own = L("you", "rack");
          delete p.links.net; p.ents.model = model(); p.flows = [{ route: ["dl"], kind: "write", label: "weights", rate: 0.25, speed: 40, max: 1 }, atHome]; return p; },
      },
      {
        short: "The trade", chapter: "tradeoff", title: "Neither is better: they trade",
        body: ["A closed model is cheap to start and grows with traffic. Your own computers cost the same busy or idle, so they are cheaper only at <b>large, steady volume</b>.", "Only open weights can be <b>trained further</b> on your own examples. With a closed model you change only the settings the maker offers."],
        table: { head: ["", "Closed", "Open weights"], rows: [["Your data goes", "to the maker", "nowhere you do not choose"], ["Who runs it", "the maker", "you"], ["Cost", "pay per use", "the computers, busy or idle"], ["Top quality", "usually the strongest", "close behind"], ["Taken away?", "yes, on the maker's date", "no, your copy keeps working"]] },
        metrics: { data: "to the maker, or inside", runs: "the maker, or you", fit: "it depends" },
        focus: ["you", "rack", "copy", "model", "weights"],
        scene: (p) => { p.links.net = L("you", "model", { label: "the internet", labelAt: 0.5 }); delete p.links.dl; p.ents.model = model("pay per use", "amber"); p.ents.rack = rack(true, "pay busy or idle", "amber");
          p.flows = [viaNet, atHome]; return p; },
      },
      {
        short: "112 open", chapter: "insight", title: "112 of the 310 offered today are open",
        body: ["Of the 310 models offered today, <b>112</b> have open weights. <b>Several makers sell both</b>: Google offers 14 open models out of 57.", "The share changes a lot by kind: 21 of the 44 chat models are open, and 14 of the 31 embedding models."],
        table: { head: ["Provider", "Open", "Offered today"], rows: [["Google", "14", "57"], ["OpenAI", "4", "26"], ["Cohere", "17", "22"], ["NVIDIA", "10", "10"], ["Anthropic", "0", "5"]] },
        callout: { kind: "idea", text: "Open and closed is a choice per job, not per company: several providers sell both." },
        metrics: { data: null, runs: null, fit: "112 of 310 open" },
        focus: ["g", "o", "c", "n", "an"],
        scene: (p) => { p.flows = []; p.ents.g = share(-18, 16, 14, 57, "Google"); p.ents.o = share(-9, 19, 4, 26, "OpenAI"); p.ents.c = share(0, 22, 17, 22, "Cohere");
          p.ents.n = share(9, 25, 10, 10, "NVIDIA"); p.ents.an = share(18, 28, 0, 5, "Anthropic"); return p; },
      },
      {
        short: "A shop", chapter: "solution", title: "A small shop answers five questions: rent",
        body: ["A small online shop answers the five questions. Must the data stay inside? <b>No</b>. Engineers to run servers? <b>No</b>. The very strongest model, training on its own examples, large steady use? No to all three.", "Best fit: <b>a closed model through its maker</b>. Nothing to run, pay only for use, and the strongest models are usually there."],
        table: { head: ["Question", "The shop"], rows: [["1 · Data must stay inside?", "no"], ["2 · Engineers to run servers?", "no"], ["3 · Need the very strongest?", "no"], ["4 · Train it on our examples?", "no"], ["5 · Large, steady use?", "no"]] },
        changes: ["- Five noes: every slot dark", "+ Best fit: closed, through its maker"],
        metrics: { data: "to the maker", runs: "the maker", fit: { v: "closed, through its maker", tone: "green" } },
        focus: ["you", "model", "asks"],
        scene: (p) => { for (const k of ["g", "o", "c", "n", "an"]) delete p.ents[k]; p.ents.you = person("A small shop", "rent", "green"); p.ents.asks = asks([], "green", "all no");
          p.ents.rack = rack(false); p.ents.model = model("best fit", "green"); delete p.links.own; p.flows = [viaNet]; return p; },
      },
      {
        short: "A hospital", chapter: "solution", title: "A hospital: the records cannot leave",
        body: ["A hospital answers <b>yes</b> to question 1: patient records cannot leave the building. It answers yes to question 2 as well: it has engineers to run servers.", "Best fit: <b>open weights, on its own computers</b>. The data never leaves its control, and it has the people to run it."],
        pair: [{ title: "With engineers", text: "Open weights, on your own computers.", tone: "green" }, { title: "Without engineers", text: "Open weights on a cloud you choose, or a closed model in your own region." }],
        changes: ["+ Yes to 1: data must stay inside", "+ Yes to 2: engineers to run servers", "+ Best fit: open weights, in-house"],
        metrics: { data: { v: "stays inside", tone: "green" }, runs: "the hospital", fit: { v: "open weights, in-house", tone: "green" } },
        focus: ["you", "rack", "copy", "asks"],
        scene: (p) => { p.ents.you = person("A hospital", "own", "green"); p.ents.asks = asks([1, 2], "green", "yes to 1 and 2"); p.ents.rack = rack(true, "best fit");
          p.ents.model = model(); delete p.links.net; p.links.own = L("you", "rack"); p.flows = [atHome]; return p; },
      },
      {
        short: "Reasons", chapter: "insight", title: "Rent until you have a reason to own",
        body: ["The rule of thumb: <b>rent until you have a reason to own</b>. There are three reasons: data that must stay put, training you need, or volume that pays for the computers.", "Either way, keep the model a <b>setting</b> in your code, so you can change your mind later."],
        callout: { kind: "tip", text: "Need the very strongest model? The top ones are usually closed, so check whether an open one is good enough on your own examples." },
        changes: ["+ Lit: questions 1, 4 and 5, the reasons to own"],
        metrics: { data: "your choice", runs: "your choice", fit: "rent, until a reason" },
        focus: ["asks", "you", "rack", "model"],
        scene: (p) => { p.ents.you = person("You", "a setting picks", "muted"); p.ents.asks = asks([1, 4, 5], "amber", "reasons to own"); p.ents.rack = rack(true);
          p.links.net = L("you", "model", { style: "dashed", label: "the internet", labelAt: 0.5 }); p.links.own = L("you", "rack", { style: "dashed" }); p.flows = [viaNet]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A model is a big file of learned numbers: its <b>weights</b>.", "<b>Closed</b>: your text goes to the maker and the answer comes back; nothing to run, pay per use, and the maker can switch it off.", "<b>Open weights</b>: download the file and run it yourself; the data stays inside, but you run the computers.", "<b>112</b> of the 310 offered today are open, and several makers sell both.", "<b>Rent until you have a reason to own</b>: data that must stay put, training you need, or steady volume."],
        callout: { kind: "next", text: "Below: the open share provider by provider and kind by kind, and the five questions to answer for your own case." },
        metrics: { data: "your choice", runs: "your choice", fit: "rent, until a reason" },
        frame: "all",
      },
    ],
  };
})();
