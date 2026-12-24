/* Walkthrough on the Tools and context tab: Claude asks for a tool and the shop's code runs it, four rules for a good
   tool, MCP's host, clients and servers, and who decides each of the three kinds. Then the support assistant's context
   window, drawn as a tray of 100 units for the sale kettle question, packed three ways. Numbers are the pack-the-window
   simulation's. */
(window.WALKS = window.WALKS || {})["claude-ctools"] = (function () {
  const claude = { type: "chip", x: -10, y: 2, label: "Claude", glyph: "Claude", tint: "violet", s: 1.3 };
  const app = { type: "device", x: 3, y: 3, label: "Support desk app", screen: "blue", s: 1.1 };
  const orders = { type: "db", x: 2, y: -10, label: "Order records", tint: "green", s: 1.1 };
  const tag = (e, text, tone, more) => Object.assign({}, e, { tags: [{ text, tone }].concat(more || []) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* the context window for the kettle question: 100 slots, coloured by what fills them */
  const parts = (list) => { const f = []; for (const [n, t] of list) for (let i = 0; i < n && f.length < 100; i++) f.push(t); while (f.length < 100) f.push(null); return f; };
  const win = (list) => ({ type: "cells", x: 0, y: 0, n: 100, cols: 10, s: 0.85, label: "The window", fill: parts(list) });
  const FIX = [9, "violet"], POL = [6, "amber"], CAT = [48, "blue"], CHAT = [26, "teal"], ORD = [30, "green"];
  const policy = { type: "doc", x: -10, y: 4, lines: 4, label: "Returns policy", tint: "amber", s: 1.15 };
  const catalogue = { type: "db", x: -9, y: -7, label: "Catalogue", tint: "blue", s: 1.1 };
  const chats = { type: "doc", x: -4, y: 12, pile: 3, lines: 3, label: "Old chats", tint: "teal", s: 1.1 };
  const today = { type: "db", x: 0, y: -12, label: "Today's orders", tint: "green", s: 1.1 };
  const cust = { type: "person", x: 15, y: 5, label: "A customer", tint: "sand", s: 1.2 };
  const asks = { type: "chip", x: 11, y: -3, label: "Claude", glyph: "Claude", tint: "violet", s: 1.1 };
  return {
    title: "Tools to act, and a window to see",
    summary: "Claude asks for a tool and the shop's code runs it. MCP connects tools once for every app. Then the context window is packed three ways. Load everything and it does not fit; fetch just in time and all three answers come back right.",
    plain: "a model alone can only write. Tools let it act, and the model never runs one: it reads the tool's description, asks for it, and your code does the work. MCP is the standard way to offer tools, data and templates to any AI app. Then comes the other half, what the model can see. Everything shares one context window, and this walk packs the support assistant's window three ways.",
    reallife: "A new colleague's desk. The phone and the till are things they use when they judge it right. The folder of policies is something they are handed to read, and the pad of ready-made forms is something a supervisor picks from. And a rucksack for a day's walk: pack the whole house and you cannot find the map.",
    startby: "Press Next to watch Claude ask for its first tool. From step 5, watch the tray marked The window: each slot is one hundredth of it. Arrow keys work too.",
    terms: [
      ["Claude", "an AI model made by Anthropic that reads and writes text and can use tools it is given"],
      ["tool", "a function the model may ask the shop's software to run, such as looking up an order; its description is always in the window"],
      ["description", "the words that tell the model what a tool does, when to use it, what goes in and what comes back"],
      ["record", "everything stored about one order"],
      ["MCP", "Model Context Protocol, an open standard for connecting AI apps to outside tools and data"],
      ["host", "the app a person uses, with the model inside it"],
      ["client", "the part inside the host that keeps one connection to one server"],
      ["server", "a program that offers tools, resources and prompts to any AI app that speaks MCP"],
      ["stdio", "the standard name for connecting to a server that runs on your own machine, started by the host"],
      ["Streamable HTTP", "the standard name for connecting to a server somewhere remote, over the network"],
      ["resource", "data the app can load into the model's view, such as a document or a file"],
      ["prompt", "in MCP, a ready-made template a person picks from a menu; elsewhere the word means whatever you send a model"],
      ["support assistant", "the shop's own program that answers customers' questions, with Claude doing the reading and writing inside it"],
      ["context window", "everything the model can see at once when it answers; it has a fixed size, and every question pays for all of it"],
      ["unit", "the measure used here: one unit is one hundredth of the context window"],
      ["instructions", "the standing text that tells the assistant who it is and how to behave"],
      ["catalogue", "the list of everything the shop sells, with a description of each product"],
      ["up front", "loaded into the window before every question, whether or not that question needs it"],
      ["fetch", "get one item with a tool at the moment a question needs it, such as one order or one product"],
      ["note", "a short summary kept in a file outside the window and loaded in place of the long thing it summarises"],
      ["compact", "swap the old turns of a conversation for a short summary of them"],
      ["subagent", "a helper with a window of its own that does heavy reading and hands back a summary"],
      ["MCP server", "a program that offers tools to agents over MCP, the shared standard for connecting tools"],
    ],
    metrics: [{ k: "right", label: "Questions answered right" }, { k: "full", label: "Kettle question's window" }, { k: "avg", label: "Window, on average" }],
    legend: [{ kind: "req", label: "a request for a tool, or a question" }, { kind: "res", label: "what comes back" }, { kind: "ping", label: "a lookup" }, { kind: "bad", label: "a wrong answer" }],
    goals: [
      { text: "Who runs a tool, and why its description matters", step: 1 },
      { text: "Four rules for a good tool", step: 2 },
      { text: "MCP's host, client and server, and the three things a server offers", step: 4 },
      { text: "Why a fuller window is read less carefully", step: 6 },
      { text: "How fetching just in time packs a window light", step: 7 },
    ],
    steps: [
      {
        short: "Ask, not run", chapter: "concept", title: "Claude asks for a tool, and the shop's code runs it",
        body: ["A model alone can only write. <b>Tools</b> let it act: look up an order, search the catalogue, issue a refund.", "Claude never runs a tool. It reads the tool's <b>name and description</b>, decides to ask for it, and the shop's code does the work."],
        callout: { kind: "idea", text: "So the description is the whole of the model's understanding. A vague one gets the tool used at the wrong moment, or not at all." },
        metrics: { right: null, full: null, avg: null },
        scene: { ents: { claude: tag(claude, "reads the description", "violet"), app: tag(app, "runs the tool", "blue"), orders },
          links: { q: L("claude", "app", { heads: "both", label: "look_up_order", labelAt: 0.5 }), r: L("app", "orders", { heads: "both" }) },
          flows: [{ route: ["q"], kind: "req", label: "asks", rate: 0.35 }, { route: ["r"], kind: "ping", back: "res", bounce: true, rate: 0.35 }] },
      },
      {
        short: "Good tools", chapter: "technique", title: "Four rules for a good tool",
        body: ["<b>Few</b>: four tools that each do a whole job beat forty that mirror every function you own.", "<b>Clearly named</b> and <b>described for a stranger</b>: what it does, when to use it, what goes in and what comes back. And <b>small results</b>: what the model needs to answer, not the whole record."],
        table: { head: ["Rule", "Not this", "This"], rows: [["Few", "forty small tools", "four whole jobs"], ["Named", "get_data_2", "look_up_order"], ["Described", "for its author", "for a stranger"], ["Small results", "the whole record", "what it needs"]] },
        changes: ["+ Four tools on offer, each a whole job", "+ A small result: where the order is, when it is due"],
        metrics: { right: null, full: null, avg: null },
        focus: ["claude", "app", "orders", "tools", "result"],
        scene: (p) => { p.ents.claude = Object.assign({}, claude); p.ents.app = Object.assign({}, app);
          p.ents.tools = { type: "stack", x: -5, y: 11, n: 4, max: 4, tint: "violet", label: "Tools on offer", s: 1.1, tags: [{ text: "4, not 40", tone: "green" }] };
          p.ents.result = { type: "doc", x: 10, y: 2, lines: 2, label: "What comes back", tint: "green", s: 1.05, tags: [{ text: "small: due Thursday", tone: "green" }] };
          p.links.s = L("orders", "result", { style: "dashed" }); p.flows = [{ route: ["q"], kind: "req", label: "look_up_order", rate: 0.3 }, { route: ["s"], kind: "res", rate: 0.35 }]; return p; },
      },
      {
        short: "MCP", chapter: "how", title: "MCP: build the connection once",
        body: ["Every AI app once needed its own hand-built connection to every tool. <b>MCP</b>, the Model Context Protocol, is an open standard that ends that.", "Build the connection once, as an MCP <b>server</b>, and any app that speaks MCP can use it."],
        table: { head: ["Role", "What it is"], rows: [["Host", "the app a person uses"], ["Client", "one inside the host for each connection"], ["Server", "a program that offers things"]] },
        callout: { kind: "tip", text: "A server can run on your own machine, started by the host, or somewhere remote, over the network. The standard names for those two ways are stdio and Streamable HTTP." },
        metrics: { right: null, full: null, avg: null },
        focus: ["hostzone", "app", "claude", "c1", "c2", "local", "remote"],
        scene: (p) => { for (const k of ["tools", "result", "orders"]) delete p.ents[k];
          p.ents.hostzone = { type: "zone", x: -15, y: -3, w: 21, d: 15, label: "Host: the support desk app", labelAt: "back", tint: "blue" };
          p.ents.claude = Object.assign({}, claude, { x: -10, y: 0 }); p.ents.app = Object.assign({}, app, { x: -9, y: 7, label: "Support desk" });
          p.ents.c1 = { type: "block", x: 1, y: -1, label: "Client", glyph: "client", tint: "slate", s: 0.6 }; p.ents.c2 = { type: "block", x: 1, y: 7, label: "Client", glyph: "client", tint: "slate", s: 0.6 };
          p.ents.local = { type: "rack", x: 12, y: -6, n: 3, label: "Server, this machine", tint: "teal", s: 1.1 }; p.ents.remote = { type: "rack", x: 14, y: 8, n: 3, label: "Server, remote", tint: "orange", s: 1.1 };
          p.links = { k1: L("c1", "local", { heads: "both", label: "stdio" }), k2: L("c2", "remote", { heads: "both", label: "Streamable HTTP" }) };
          p.flows = [{ route: ["k1"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["k2"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Who decides", chapter: "technique", title: "Tools, resources, prompts: ask who decides",
        body: ["A server offers three kinds of thing. <b>Tools</b> are actions, and the model decides when to call one. <b>Resources</b> are data the app loads for the model to read.", "<b>Prompts</b> are ready-made templates that a person picks from a menu. The quick test is who decides: the model, the app or a person."],
        table: { head: ["Kind", "Who decides", "For the shop"], rows: [["Tools", "the model", "look up an order"], ["Resources", "the app or a person", "the returns policy"], ["Prompts", "a person, from a menu", "draft a refund apology"]] },
        metrics: { right: null, full: null, avg: null },
        focus: ["claude", "app", "staff", "local"],
        scene: (p) => { for (const k of ["c1", "c2", "remote", "hostzone"]) delete p.ents[k];
          p.ents.claude = Object.assign({}, claude, { x: -9, y: -3 }); p.ents.app = Object.assign({}, app, { x: -4, y: 6, label: "Support desk app" });
          p.ents.staff = { type: "person", x: 7, y: 13, label: "Support team", tint: "sand", s: 1.2 };
          p.ents.local = { type: "rack", x: 5, y: -5, n: 3, label: "The shop's MCP server", tint: "teal", s: 1.25, lit: ["ok", "ok", "ok"] };
          p.links = { t: L("claude", "local", { label: "calls a tool", labelAt: 0.55 }), r: L("app", "local", { label: "loads a resource", labelAt: 0.55 }), m: L("staff", "app", { label: "picks a prompt", labelAt: 0.35 }) };
          p.flows = [{ route: ["t"], kind: "req", rate: 0.3 }, { route: ["r"], kind: "ping", rate: 0.3 }, { route: ["m"], kind: "req", rate: 0.25 }]; return p; },
      },
      {
        short: "Everything", chapter: "problem", title: "Load everything, to be safe: it does not fit",
        body: ["Now what the assistant can <b>see</b>. A customer asks about returning a sale kettle. The instructions and four tool descriptions already fill <b>9 units</b> of the window's 100.", "Load the returns policy, the whole catalogue, two years of old chats and all of today's orders too, and it comes to <b>119</b>. The request is turned away before the model reads a word."],
        table: { head: ["Loaded up front", "Units"], rows: [["instructions, 4 tools", "9"], ["returns policy", "6"], ["catalogue, 2,000 products", "48"], ["old chats, two years", "26"], ["today's orders, all 300", "30"]] },
        metrics: { right: { v: "0 of 3", tone: "red" }, full: { v: "119", tone: "red" }, avg: { v: "119%", tone: "red" } },
        focus: ["win", "policy", "catalogue", "chats", "today"],
        scene: (p) => { p.ents = { win: tag(win([FIX, POL, CAT, CHAT, ORD]), "needs 119 of 100", "red", [{ text: "turned away", tone: "red" }]),
            policy: tag(policy, "up front: 6", "muted"), catalogue: tag(catalogue, "up front: 48", "amber"), chats: tag(chats, "up front: 26", "amber"), today: tag(today, "up front: 30", "amber"),
            asks, cust };
          p.links = { a: L("policy", "win"), b: L("catalogue", "win"), c: L("chats", "win"), d: L("today", "win"), w: L("win", "asks", { style: "dashed" }), u: L("cust", "asks") };
          p.flows = [{ route: ["a"], kind: "heavy", rate: 0.3 }, { route: ["b"], kind: "heavy", rate: 0.5 }, { route: ["c"], kind: "heavy", rate: 0.4 }, { route: ["d"], kind: "heavy", rate: 0.45 }, { route: ["u"], kind: "bad", label: "sale kettle?", fail: 0.85, rate: 0.3 }]; return p; },
      },
      {
        short: "Still missed", chapter: "problem", title: "Fetch the catalogue, and a rule still gets missed",
        body: ["The catalogue is 48 units, and each question needs one product at most. <b>Fetch</b> it when needed, and the windows come to 71 to 73 units. It fits, and two of three answers are right.", "The kettle question fails. The one line that mattered, that sale items are exchange only, sat among thousands that did not. A fuller window is read <b>less carefully</b>."],
        pair: [{ title: "The customer asks", text: "Can I return the kettle? I bought it in the sale." }, { title: "The assistant says", text: "Yes, you can have a refund within 30 days.", tone: "red" }],
        callout: { kind: "warn", text: "Long before a window runs out, it is read less carefully: one rule on page 3 of 60 gets missed. Loading more made the answer worse." },
        changes: ["~ Catalogue: up front 48 → fetched when needed", "~ Kettle question's window: 119 → 71 units"],
        metrics: { right: { v: "2 of 3", tone: "amber" }, full: { v: "71", tone: "amber" }, avg: "72%" },
        focus: ["win", "asks", "cust", "catalogue"],
        scene: (p) => { p.ents.win = tag(win([FIX, POL, CHAT, ORD]), "71 of 100", "amber"); p.ents.catalogue = tag(catalogue, "fetched: 1 product", "green");
          p.ents.asks = tag(asks, "a refund within 30 days", "red"); p.links.b = L("catalogue", "win", { style: "dashed" });
          p.flows = [{ route: ["c"], kind: "heavy", rate: 0.4 }, { route: ["d"], kind: "heavy", rate: 0.45 }, { route: ["u"], kind: "req", label: "sale kettle?", back: "bad", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Just in time", chapter: "solution", title: "Fetch just in time: a light pack",
        body: ["Do the same for the rest. The old chats become a <b>short note</b> about this customer, and today's orders become <b>one order</b>, fetched when a question needs it.", "The kettle question's window is now 15 units, and all three answers are right at about 17 units a question. Less to read, a smaller bill, and nowhere for the rule to hide."],
        table: { head: ["Four remedies", "Here"], rows: [["Fetch just in time", "one order, one product"], ["Keep notes in files", "a note on this customer"], ["Compact", "old turns become a summary"], ["Use subagents", "for heavy reading"]] },
        changes: ["~ Old chats: 26 → a note of 3", "~ Today's orders: 30 → one order, 2", "~ Kettle question's window: 71 → 15 units"],
        metrics: { right: { v: "3 of 3", tone: "green" }, full: { v: "15", tone: "green" }, avg: { v: "17%", tone: "green" } },
        focus: ["win", "asks", "chats", "today", "policy"],
        scene: (p) => { p.ents.win = tag(win([FIX, POL]), "15 of 100", "green"); p.ents.chats = tag(chats, "a note: 3", "green"); p.ents.today = tag(today, "one order: 2", "green");
          p.ents.asks = tag(asks, "exchange, not refund", "green"); p.links.c = L("chats", "win", { style: "dashed" }); p.links.d = L("today", "win", { style: "dashed" });
          p.flows = [{ route: ["a"], kind: "req", rate: 0.3 }, { route: ["u"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Left out", chapter: "tradeoff", title: "Leave the policy out, and it guesses",
        body: ["Go one step too far and leave the returns policy out. The kettle question's window drops to 9 units, and the answer is wrong again.", "\"Yes, most shops give refunds within 14 days.\" A model that lacks a fact does not always say so. It may answer with <b>what shops usually do</b>."],
        pair: [{ title: "In the window, missed", text: "the fact was there, among too much else" }, { title: "Left out, guessed", text: "the fact was never given", tone: "red" }],
        callout: { kind: "tip", text: "Carry what every question needs. Fetch the rest at the moment a question needs it." },
        changes: ["- The returns policy, left out", "~ Kettle question's window: 15 → 9 units"],
        metrics: { right: { v: "2 of 3", tone: "amber" }, full: "9", avg: "11%" },
        focus: ["win", "asks", "policy"],
        scene: (p) => { p.ents.win = tag(win([FIX]), "9 of 100", "muted"); p.ents.policy = tag(policy, "left out", "red"); p.ents.asks = tag(asks, "most shops: 14 days", "red");
          p.links.a = L("policy", "win", { style: "off" }); p.flows = [{ route: ["u"], kind: "req", back: "bad", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Claude <b>asks</b> for a tool and the shop's code <b>runs</b> it, so the description is all the model knows.", "Good tools are <b>few</b>, clearly named, described for a stranger, and return <b>small results</b>.", "<b>MCP</b>: a host with a client for each connection, and servers that offer tools (the model decides), resources (the app) and prompts (a person).", "Load everything and the window needs <b>119 of 100</b>. Even when it fits, a fuller window is read less carefully.", "<b>Fetch just in time</b>: all three right at about 17 units a question. Leave out what is needed, and it guesses."],
        callout: { kind: "next", text: "Below, sort ten things into tools, resources and prompts, then pack the window yourself." },
        metrics: { right: "3 of 3", full: "15", avg: "17%" },
        frame: "all",
        scene: (p) => { p.ents.win = tag(win([FIX, POL]), "15 of 100", "green"); p.ents.policy = tag(policy, "up front: 6", "muted"); p.ents.asks = tag(asks, "exchange, not refund", "green");
          p.links.a = L("policy", "win"); p.flows = [{ route: ["u"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
    ],
  };
})();
