/* Walkthrough on the Grounding tab: a colleague asks an agent four kinds of question. With no source
   the model answers anyway, fluently. Then each question goes to the place that really knows: your
   database through a function tool, the public web, your own documents. Then the quiet failure,
   tools borrowed over MCP, the filter that keeps three of forty, and the trap at deployment. */
(window.WALKS = window.WALKS || {})["adk-ground"] = (function () {
  const colleague = { type: "person", x: -11, y: 11, label: "A colleague", tint: "sand" };
  const agent = { type: "block", x: -5, y: 5, label: "Agent", tint: "orange", s: 1.25 };
  const model = { type: "chip", x: -14, y: -6, label: "The model", glyph: "AI", tint: "violet", s: 1 };
  const web = { type: "block", x: -8, y: -12, label: "The public web", tint: "teal", s: 1 };
  const docs = { type: "db", x: 5, y: -9, label: "Your documents", tint: "violet" };
  const data = { type: "db", x: 8, y: 10, label: "Orders database", tint: "blue" };
  const rack = { type: "rack", x: 14, y: 6, n: 4, lit: 4, label: "Their MCP server", s: 0.9 };
  const forty = (keep) => Array.from({ length: 40 }, (_, i) => (keep ? ([3, 17, 30].includes(i) ? "green" : null) : "slate"));
  const tray = { type: "cells", x: 13, y: -5, n: 40, cols: 8, s: 0.7, fill: forty(false), label: "Their 40 tools" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "muted" });
  const W = (base, extra) => Object.assign({}, base, extra);
  const ask = (label, back, backLabel) => ({ route: ["q", "a"], kind: "req", label, rate: 0.25, speed: 40, bounce: true, back: back || "res", backLabel });
  const look = (id, label, back, backLabel) => ({ route: [id], kind: "req", label, rate: 0.3, speed: 40, bounce: true, back: back || "res", backLabel });
  const base = { q: L("colleague", "agent"), a: L("agent", "model", { heads: "both" }) };
  return {
    title: "Four questions, and where each answer should come from",
    summary: "A colleague asks an agent about an order, an exchange rate and a leave policy. With no source the model answers anyway. Then each question goes to the place that really knows, the one failure that makes no noise, tools borrowed from another team, and a trap that only springs at deployment.",
    plain: "ask a model something it was never told and it will not say it does not know. It gives the most plausible-sounding sentence, in the same confident voice. Grounding ties the answer to something real: the live web, your documents, your database. This walk sends each question to the right place, then shows the wrong-but-fluent answer that grounding can still hide.",
    reallife: "A pub quiz team allowed one phone call, today’s paper and the rule book. Each question needs the right one of the three. The danger is the teammate who answers from memory, sounding just as sure when they are guessing.",
    startby: "Press Next to send the first question. Watch which store the agent reaches for, and the tag on whatever answered. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, and then does it"],
      ["model", "the AI model that writes the answer; with no source it answers from memory"],
      ["training data", "the text a model learned from, frozen on some past date"],
      ["grounding", "tying the answer to a real source instead of the model's memory"],
      ["hallucination", "a made-up answer, delivered as if it were true"],
      ["tool", "an ordinary function the model can choose to call"],
      ["function tool", "a function of yours that looks something up in your own systems"],
      ["tool call", "the model asking for a function to be run, with arguments"],
      ["structured data", "rows and columns, where there is one right answer"],
      ["unstructured data", "documents and prose, where the wrong one can look right"],
      ["column", "one named field in a table, such as an order's status"],
      ["query", "a request for rows from a database"],
      ["retrieval", "fetching the documents that might contain the answer"],
      ["google_search", "the ready-made tool that searches the public web"],
      ["VertexAiSearchTool", "the tool that searches a datastore built from your own documents"],
      ["Vertex AI", "Google Cloud's AI platform"],
      ["datastore", "your documents, loaded and indexed so they can be searched by meaning"],
      ["resource ID", "the full name that points the tool at one datastore"],
      ["GOOGLE_GENAI_USE_VERTEXAI=TRUE", "a setting the agent reads when it starts, so it uses Vertex AI"],
      ["API key", "a password-like string that lets a program call a service"],
      ["ECB", "the European Central Bank, whose published exchange rate the web search cites here"],
      ["cited", "with the source named, so you can check it"],
      ["MCP", "the Model Context Protocol: a standard socket for sharing tools between agents"],
      ["server", "a program that waits for requests and answers them"],
      ["StdioConnectionParams", "plugs in by starting the server as a small program on your own machine"],
      ["StreamableHTTPConnectionParams", "plugs in to a server running somewhere else, over the web"],
      ["HTTP", "the way programs talk to each other over the web"],
      ["tool_filter", "the list of a server's tools your agent accepts; the rest stay hidden"],
      ["least privilege", "give each part only the access it needs"],
      ["McpToolset", "the ADK piece that connects an agent to an MCP server's tools"],
      ["ADK", "the Agent Development Kit: the Python framework the agent is built with"],
      ["agent.py", "the file where the agent is defined"],
      ["async", "a function that pauses to wait for something, such as the network"],
      ["synchronously", "built directly, ready the moment the file loads"],
      ["promise", "a placeholder for something that will exist later, but does not yet"],
      ["deployment", "putting the agent on a server so other people can use it"],
      ["stdio", "the standard name for connecting to a server that runs on your own machine, started by the host"],
      ["Streamable HTTP", "the standard name for connecting to a server somewhere remote, over the network"],
    ],
    legend: [{ kind: "req", label: "a question, or a lookup" }, { kind: "res", label: "a grounded answer" }, { kind: "bad", label: "a fluent guess" }],
    goals: [
      { text: "Why an ungrounded answer is never blank", step: 1 },
      { text: "Which of three sources grounds which question", step: 4 },
      { text: "Why the documents case fails silently", step: 5 },
      { text: "How tool_filter turns forty borrowed tools into three", step: 7 },
      { text: "Why an async McpToolset fails only at deployment", step: 8 },
    ],
    steps: [
      {
        short: "A fluent guess", chapter: "problem", title: "No source, and it answers anyway",
        body: ["A colleague asks: <b>Where is order A-4417?</b> The agent has no source to check, so the model answers from memory.", "It says: <em>It shipped on Tuesday and should arrive within two days.</em> That is <b>entirely made up</b>, in the same confident voice it uses for true things. This is the answer that ends in a complaint."],
        callout: { kind: "idea", text: "Ungrounded answers are never blank. They are fluent, and that is what makes them dangerous." },
        focus: ["colleague", "agent", "model"],
        scene: {
          ents: { colleague, agent: W(agent, { tags: [T("no sources", "red")] }), model: W(model, { state: "hot", tags: [T("shipped on Tuesday?", "red")] }) },
          links: base,
          flows: [{ route: ["q"], kind: "req", label: "A-4417?", rate: 0.25, speed: 40, bounce: true, back: "bad", backLabel: "shipped Tuesday" }, { route: ["a"], kind: "req", rate: 0.3, bounce: true, back: "bad" }],
        },
      },
      {
        short: "Your systems", chapter: "solution", title: "An order is a row: ask your database",
        body: ["<b>Grounding</b> ties the answer to something real. An order's status lives in your own systems, so give the agent a <b>function tool</b> that looks it up.", "A live lookup returns <b>the real row</b>: structured and current. If the ID does not exist, the tool says so rather than guessing."],
        callout: { kind: "tip", text: "Why did umbrella sales fall last quarter? Even that resolves to structured data: query the sales table, then the inventory table. Several tool calls, not one clever prompt." },
        changes: ["+ A function tool on the orders database"],
        focus: ["colleague", "agent", "data"],
        scene: (s) => { s.ents.agent = W(agent); s.ents.model = W(model); s.ents.data = W(data, { tags: [T("A-4417: the real row", "green")] }); s.links.d = L("agent", "data", { label: "function tool" });
          s.flows = [{ route: ["q"], kind: "req", label: "A-4417?", rate: 0.25, speed: 40, bounce: true, back: "res", backLabel: "the real status" }, look("d", "A-4417")]; return s; },
      },
      {
        short: "The web", chapter: "technique", title: "Today's rate: search the public web",
        body: ["Next question: <b>the euro to sterling rate, right now</b>. From memory the model says <em>Around 0.86</em>, a number from training data that was true on some day nobody can identify.", "Add <b>google_search</b>: add the tool, and that is all. The answer comes back live, public and cited."],
        pair: [{ title: "From memory", text: "Around 0.86. No date, no source.", tone: "red" }, { title: "google_search", text: "0.8412 as of 14:20 today, per the ECB reference rate.", tone: "green" }],
        changes: ["+ google_search, for the public web"],
        focus: ["agent", "web", "model"],
        scene: (s) => { delete s.links.d.label; s.ents.data = W(data); s.ents.model = W(model, { tags: [T("around 0.86", "red")] }); s.ents.web = W(web, { tags: [T("0.8412, 14:20 today", "green")] }); s.links.w = L("agent", "web", { label: "google_search" });
          s.flows = [{ route: ["q"], kind: "req", label: "euro rate?", rate: 0.25, speed: 40, bounce: true, back: "res", backLabel: "0.8412, cited" }, look("w", "euro rate")]; return s; },
      },
      {
        short: "Your documents", chapter: "technique", title: "A policy is prose: search your documents",
        body: ["Third question: <b>how many days of parental leave do I get?</b> The answer is in the HR handbook: private, and unstructured.", "<b>VertexAiSearchTool</b> searches a datastore you built from your documents. Build the datastore first, then pass the tool its full resource ID. It is a Vertex AI service, so it needs <b>GOOGLE_GENAI_USE_VERTEXAI=TRUE</b>; a plain API key cannot reach it."],
        table: { head: ["Question", "Ground it with"], rows: [["order A-4417", "a function tool"], ["euro rate", "google_search"], ["parental leave", "VertexAiSearchTool"]] },
        changes: ["+ VertexAiSearchTool, for your documents"],
        focus: ["agent", "docs", "colleague"],
        scene: (s) => { delete s.links.w.label; s.ents.model = W(model); s.ents.web = W(web); s.ents.docs = W(docs, { tags: [T("handbook section, linked", "green")] }); s.links.v = L("agent", "docs", { label: "VertexAiSearchTool", labelAt: 0.55 });
          s.flows = [{ route: ["q"], kind: "req", label: "parental leave?", rate: 0.25, speed: 40, bounce: true, back: "res", backLabel: "the policy, linked" }, look("v", "parental leave")]; return s; },
      },
      {
        short: "Nearly right", chapter: "problem", title: "The failure that makes no noise",
        body: ["The search matches by meaning, and the <b>unpaid leave</b> section looks almost identical to the parental leave one. It comes back instead.", "The agent answers accurately, <b>about the wrong policy</b>. Nothing errors. Nothing is logged as a problem. Someone acts on it."],
        pair: [{ title: "Structured: loud", text: "The model invents a column, the query errors, and you see it.", tone: "green" }, { title: "Unstructured: silent", text: "A nearby document comes back. The answer reads perfectly, and is wrong.", tone: "red" }],
        callout: { kind: "warn", text: "Grounding does not stop the model making things up. It changes where a made-up answer can hide. Test the documents case against known answers, not a quick check that it runs." },
        focus: ["agent", "docs", "data"],
        scene: (s) => { delete s.links.v.label; s.ents.docs = W(docs, { state: "hot", tags: [T("unpaid leave, not parental", "red")] }); s.ents.data = W(data, { tags: [T("made-up column: error", "amber")] });
          s.flows = [{ route: ["q"], kind: "req", label: "parental leave?", rate: 0.25, speed: 40, bounce: true, back: "bad", backLabel: "reads perfectly" }, look("v", "parental leave", "bad", "unpaid leave"), look("d", "", "bad", "error")]; return s; },
      },
      {
        short: "MCP", chapter: "concept", title: "MCP: plug in to tools another team runs",
        body: ["The <b>Model Context Protocol</b> is a standard socket. If another team runs a server that speaks it, your agent can plug in and use their tools <b>without rebuilding them</b>.", "Two ways to plug in: <b>StdioConnectionParams</b> or <b>StreamableHTTPConnectionParams</b>."],
        pair: [{ title: "On your machine", text: "Stdio starts the server as a small program beside the agent." }, { title: "Somewhere else", text: "Streamable HTTP talks to a server running elsewhere, over the web." }],
        changes: ["+ Another team's MCP server, with 40 tools"],
        focus: ["agent", "rack", "tray"],
        scene: (s) => { s.ents.docs = W(docs, { state: "dim" }); s.ents.data = W(data, { state: "dim" }); s.ents.web = W(web, { state: "dim" }); s.ents.model = W(model, { state: "dim" });
          s.ents.rack = rack; s.ents.tray = W(tray, { tags: [T("all 40 visible", "amber")] }); s.links.m = L("agent", "rack", { label: "MCP", heads: "both" }); s.links.t = L("rack", "tray", { style: "dashed" });
          s.flows = [look("m", "list tools", "res", "40 tools")]; return s; },
      },
      {
        short: "tool_filter", chapter: "technique", title: "Accept three tools out of forty",
        body: ["An MCP server might offer <b>forty tools</b>. <b>tool_filter</b> lets you accept three; the rest stay hidden from the agent.", "This is <b>least privilege</b> at its most literal: a tool the agent cannot see is a tool it cannot be talked into calling. A short list also helps the model choose well."],
        callout: { kind: "warn", text: "Forty near-identical labels is how wrong-tool selection starts." },
        changes: ["+ tool_filter: 3 of 40", "- 37 tools: hidden from the agent"],
        focus: ["agent", "rack", "tray"],
        scene: (s) => { s.ents.tray = W(tray, { fill: forty(true), tags: [T("tool_filter: 3 of 40", "green")] }); s.links.m.label = "3 tools";
          s.flows = [look("m", "a tool call", "res", "a result")]; return s; },
      },
      {
        short: "Deployment", chapter: "problem", title: "Fine on your laptop, broken at deployment",
        body: ["An agent using <b>McpToolset</b> must be built <b>synchronously</b> in agent.py: built directly, ready the moment the file loads.", "Build it inside an <b>async</b> function instead and it runs perfectly on your laptop. It feels natural, since connecting means waiting on the network. Then it fails at deployment: that step loads the file and looks for a ready agent, not a promise of one."],
        pair: [{ title: "Built directly", text: "A ready agent the moment the file loads. Works on your laptop and when deployed.", tone: "green" }, { title: "Built in async", text: "A promise of an agent. Works on your laptop, then fails at deployment.", tone: "red" }],
        changes: ["+ agent.py, with McpToolset inside an async function", "+ The deployment step: finds no ready agent"],
        focus: ["file", "laptop", "deploy"],
        scene: {
          ents: {
            agent: W(agent, { state: "dim" }), rack: W(rack, { state: "dim" }), tray: W(tray, { fill: forty(true), state: "dim" }),
            file: { type: "doc", x: -9, y: -2, label: "agent.py", lines: 5, s: 1.2, tags: [T("McpToolset in async", "red")] },
            laptop: { type: "device", x: -15, y: 9, label: "Your laptop", tags: [T("works", "green")] },
            deploy: { type: "block", x: -4, y: -13, label: "The deployment step", tint: "rose", state: "hot", tags: [T("no ready agent", "red")] },
          },
          links: { m: L("agent", "rack", { heads: "both" }), t: L("rack", "tray", { style: "dashed" }), f1: L("file", "laptop"), f2: L("file", "deploy", { style: "red" }) },
          flows: [{ route: ["f1"], kind: "res", label: "runs", rate: 0.3, speed: 40 }, { route: ["f2"], kind: "bad", label: "a promise", fail: 0.75, rate: 0.3, speed: 40 }],
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A model with no source is a <b>fluent guess</b>, never a blank.", "Your systems through a <b>function tool</b>; the public web through <b>google_search</b>; your documents through <b>VertexAiSearchTool</b>.", "Structured sources fail loudly; documents fail <b>silently</b>, so test them against known answers.", "<b>MCP</b> borrows another team's tools; <b>tool_filter</b> keeps only the few you need.", "Build McpToolset <b>synchronously</b> in agent.py, or it fails at deployment."],
        frame: "all",
        scene: {
          ents: { colleague, agent, model, web, docs, data, rack, tray: W(tray, { fill: forty(true) }) },
          links: { q: L("colleague", "agent"), a: L("agent", "model", { heads: "both" }), d: L("agent", "data"), w: L("agent", "web"), v: L("agent", "docs"), m: L("agent", "rack", { heads: "both" }), t: L("rack", "tray", { style: "dashed" }) },
          flows: [ask("a question"), look("d"), look("w"), look("v"), look("m")],
        },
      },
    ],
  };
})();
