/* Walkthrough on the State tab: one support conversation files four notes, and the prefix on each key
   picks the drawer it lands in: how long it lasts and who can read it. Drawers are trays of slots; a
   filled slot is a note; a link is who can reach the drawer. */
(window.WALKS = window.WALKS || {})["adk-state"] = (function () {
  const tray = (x, y, label, tint) => ({ type: "cells", x, y, n: 3, cols: 3, fill: 0, tint, label, s: 1.3 });
  const tTemp = tray(-15, 2.5, "temp: this turn", "rose");
  const tSess = tray(-9, -3.5, "no prefix: this chat", "amber");
  const tUser = tray(-3, -9.5, "user: every visit", "violet");
  const tApp = tray(3, -15.5, "app: everyone", "teal");
  const ana = { type: "person", x: -5, y: 15, label: "Ana", tint: "sand", s: 1.2 };
  const writer = { type: "block", x: 0, y: 10, label: "Agent", glyph: "agent", tint: "orange", s: 1.2 };
  const reviewer = { type: "block", x: 6, y: 6, label: "Reviewer agent", glyph: "agent", tint: "rose", s: 1.1 };
  const ben = { type: "person", x: 13.5, y: -1.5, label: "Ben, another customer", tint: "teal", s: 1.2 };
  const events = { type: "doc", x: -10, y: 8, label: "Event log", pile: 3, lines: 5 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "muted" });
  const with_ = (base, extra) => Object.assign({}, base, extra);
  const reach = () => ({ k1: L("writer", "tTemp"), k2: L("writer", "tSess"), k3: L("writer", "tUser"), k4: L("writer", "tApp"), kb: L("ben", "tApp"), a: L("ana", "writer", { heads: "both" }) });
  return {
    title: "Four drawers, one notebook",
    summary: "Ana's conversation files four notes: her language, a draft, the VAT rate and a loop count. The start of each key picks one of four drawers. Watch one note leak to another customer, one vanish on a restart, and one renamed key leave the reviewer reading nothing.",
    plain: "a session is one conversation, and state is the notebook attached to it that every agent and tool in that conversation can read and write. Each note is filed under a key, and the first few characters of the key pick its drawer: how long the note lasts and who can read it. This walk files four real notes and shows what each wrong drawer costs.",
    reallife: "Where you put a note at work. A sticky note is binned when the call ends; the folder for this job goes when the job does. Your own diary stays with you, and everybody reads the noticeboard. A customer's home address on the noticeboard is not a filing error. It is an incident.",
    startby: "Press Next to file the first note. Watch which drawer each note lands in, who has a line to that drawer, and which drawers are empty when Ana comes back. Arrow keys work too.",
    terms: [
      ["session", "one conversation, from start to finish"],
      ["state", "the shared notebook that every agent and tool in a conversation can read and write"],
      ["session state", "that notebook for one conversation, written session.state in code; set it directly and nothing is saved"],
      ["key", "the name a note is filed under in state, such as research_summary"],
      ["drawer", "where a note is kept; the prefix on its key picks one of four"],
      ["prefix", "the few characters at the start of a key that decide who can read the note and how long it lasts"],
      ["no prefix", "a key with nothing in front: the note lasts for this conversation only"],
      ["temp:", "the prefix for scratch notes: kept for this one turn, never saved to disk"],
      ["user:", "the prefix for notes about one person, kept across all of their conversations"],
      ["app:", "the prefix for notes shared by every user and every conversation"],
      ["turn", "one message from the user and the agent's reply to it"],
      ["agent", "a program that uses an AI model to decide what to do next, and then does it"],
      ["reviewer agent", "a second agent that checks the first agent's draft a step later"],
      ["VAT", "value added tax: the sales tax added to prices, the same rate for every customer"],
      ["loop count", "a number that counts how many times a repeated step has gone round"],
      ["data breach", "private data about one person shown to people who should never see it"],
      ["event", "a recorded step that ADK saves; every change to state should travel as one"],
      ["event log", "the saved list of events, which is what makes state last and lets it be replayed"],
      ["ADK", "the Agent Development Kit: the Python framework the agents are built with"],
      ["trace", "the step-by-step record of a run, used to see what happened"],
      ["output_key", "an agent setting that saves its final reply into state under a name"],
      ["tool_context.state", "state as a tool reaches it; a write here is saved as an event"],
      ["callback_context.state", "state as a callback reaches it; a write here is saved as an event"],
      ["callback", "code of yours that runs at a fixed point in the agent's loop"],
      ["session.state", "the conversation's state reached directly; writing here skips the events, so nothing is saved"],
      ["customer_id", "the key the customer's ID is filed under in this story"],
      ["research_summary", "the key the agent saves its summary under, and the reviewer reads"],
    ],
    legend: [{ kind: "write", label: "a note filed" }, { kind: "res", label: "a note read" }, { kind: "bad", label: "a note that leaks or is missing" }, { kind: "req", label: "Ana's message" }],
    goals: [
      { text: "What session state is, and who can read it", step: 1 },
      { text: "The four drawers and the prefix that picks each one", step: 2 },
      { text: "How the wrong drawer leaks one person's data to everyone", step: 4 },
      { text: "Why every write should travel as an event", step: 7 },
      { text: "Why a renamed key breaks the next agent without an error", step: 8 },
    ],
    steps: [
      {
        short: "One notebook", chapter: "concept", title: "One conversation, one shared notebook",
        body: ["A <b>session</b> is one conversation: here, Ana asking an agent for help with a letter. Attached to it is <b>state</b>, a notebook every agent and tool in the conversation can read and write.", "Each note is filed under a <b>key</b>, its name. For every note, one decision matters: how long should it last, and who may read it?"],
        callout: { kind: "idea", text: "ADK answers both questions with the first few characters of the key." },
        focus: ["ana", "writer", "tSess"],
        scene: { ents: { tSess: with_(tSess, { label: "state", fill: ["amber", null, null], tags: [T("draft")] }), ana, writer }, links: { a: L("ana", "writer", { heads: "both" }), k2: L("writer", "tSess") }, flows: [{ route: ["a"], kind: "req", label: "help with my letter", rate: 0.3, speed: 40 }, { route: ["k2"], kind: "write", label: "draft", rate: 0.3, speed: 35 }] },
      },
      {
        short: "Four drawers", chapter: "concept", title: "Four drawers, picked by the start of the key",
        body: ["ADK files each note in one of <b>four drawers</b>, picked by its <b>prefix</b>: no prefix, <b>user:</b>, <b>app:</b> or <b>temp:</b>.", "Ana's agent can reach all four. Ben, another customer, can reach only <b>app:</b>. So pick the <b>narrowest drawer</b> a note can live in and still be useful."],
        table: { head: ["Prefix", "Who reads it, for how long"], rows: [["temp:", "this one turn; never saved"], ["no prefix", "this conversation only"], ["user:", "one person, every conversation"], ["app:", "every user, every conversation"]] },
        focus: ["tTemp", "tSess", "tUser", "tApp", "ben", "writer"],
        scene: (s) => { s.ents = { tTemp, tSess: with_(tSess, { fill: ["amber", null, null], tags: [T("draft")] }), tUser, tApp, ana, writer, ben }; s.links = reach(); s.flows = []; return s; },
      },
      {
        short: "user:", chapter: "how", title: "Ana's language goes in user:",
        body: ["Ana picks French. That note belongs to her, in every conversation she will ever have, so its key starts <b>user:</b>.", "She closes the tab. The draft and the scratch notes go with the conversation. Next week she comes back, and the agent greets her in <b>French</b>. Ben cannot reach it."],
        pair: [{ title: "No prefix", text: "forgotten when she closes the tab; next week she is greeted in English again", tone: "red" }, { title: "user:", text: "follows her into every conversation, and only hers", tone: "green" }],
        changes: ["+ user:language = French", "- draft: gone with the old conversation"],
        focus: ["tUser", "writer", "ana", "tSess"],
        scene: (s) => { s.ents.tSess = with_(tSess); s.ents.tUser = with_(tUser, { fill: ["violet", null, null], tags: [T("language: French", "violet")] }); s.ents.ana = with_(ana, { tags: [T("next week: French", "green")] });
          s.flows = [{ route: ["k3"], kind: "res", label: "French", reverse: true, rate: 0.35, speed: 40 }]; return s; },
      },
      {
        short: "The leak", chapter: "problem", title: "File it in app:, and everyone gets it",
        body: ["File the same note under <b>app:</b> instead. That drawer is read by <b>every user</b>, so Ben, a different customer, is suddenly greeted in French too.", "One person's preference has become everyone's. Swap <em>language</em> for <em>home address</em> and this is a <b>data breach</b>."],
        callout: { kind: "warn", text: "The wide drawers are where privacy incidents come from. Start from the narrowest drawer that works." },
        changes: ["~ language moved: user: → app:", "+ Ben can now read it"],
        focus: ["tApp", "ben", "tUser", "writer"],
        scene: (s) => { s.ents.tUser = with_(tUser); s.ents.tApp = with_(tApp, { fill: [{ t: "red", state: "bad" }, null, null], tags: [T("language: French", "red")] }); s.ents.ana = with_(ana);
          s.ents.ben = with_(ben, { tags: [T("why French?", "red")] }); s.links.kb = L("ben", "tApp", { style: "red" });
          s.flows = [{ route: ["kb"], kind: "bad", label: "French", reverse: true, rate: 0.35, speed: 40 }, { route: ["k4"], kind: "res", reverse: true, rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "The draft", chapter: "how", title: "The draft lives in this conversation",
        body: ["Back in its own drawer, the language stays with Ana. Now two agents work: the <b>writer</b> drafts a reply and the <b>reviewer</b> reads it a step later.", "The draft belongs to this conversation and should end with it: <b>no prefix</b>. Filed under temp:, it is gone before the reviewer runs, and the second agent seems to ignore the first."],
        pair: [{ title: "No prefix", text: "the reviewer reads the draft; it ends with the conversation", tone: "green" }, { title: "temp:", text: "gone before the reviewer runs, so it finds nothing", tone: "red" }],
        changes: ["~ language back in user:", "+ draft, with no prefix", "+ A reviewer agent"],
        focus: ["writer", "tSess", "reviewer"],
        scene: (s) => { s.ents.tApp = with_(tApp); s.links.kb = L("ben", "tApp"); s.ents.ben = with_(ben); s.ents.tUser = with_(tUser, { fill: ["violet", null, null], tags: [T("language: French", "violet")] });
          s.ents.tSess = with_(tSess, { fill: ["amber", null, null], tags: [T("draft")] }); s.ents.writer = with_(writer, { label: "Writer agent" }); s.ents.reviewer = reviewer; s.links.r = L("tSess", "reviewer");
          s.flows = [{ route: ["k2"], kind: "write", label: "draft", rate: 0.3, speed: 35 }, { route: ["r"], kind: "res", label: "draft", rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "app:, temp:", chapter: "technique", title: "The VAT rate in app:, the loop count in temp:",
        body: ["The company-wide <b>VAT rate</b> is one number for every user. In <b>app:</b> it is fetched once and read by everyone, Ana's agent and Ben alike.", "A <b>loop count</b> is bookkeeping inside one turn. In <b>temp:</b> it is scratch paper, thrown away when the turn ends, so it can never go stale."],
        table: { head: ["Note", "Right drawer"], rows: [["preferred language", "user:"], ["half-finished draft", "no prefix"], ["VAT rate", "app:"], ["loop count", "temp:"]] },
        changes: ["+ app:VAT rate, read by everyone", "+ temp:loop count, gone after this turn"],
        focus: ["tApp", "tTemp", "ben", "writer"],
        scene: (s) => { s.ents.tApp = with_(tApp, { fill: ["teal", null, null], tags: [T("VAT rate")] }); s.ents.tTemp = with_(tTemp, { fill: ["rose", null, null], tags: [T("loop count")] });
          s.flows = [{ route: ["kb"], kind: "res", label: "VAT", reverse: true, rate: 0.3, speed: 40 }, { route: ["k4"], kind: "res", label: "VAT", reverse: true, rate: 0.3, speed: 40 }, { route: ["k1"], kind: "write", label: "+1", rate: 0.6, speed: 40 }]; return s; },
      },
      {
        short: "Through events", chapter: "problem", title: "Write around the events, and the note vanishes",
        body: ["Every change to state should travel as an <b>event</b>: a recorded step that ADK saves, can replay and shows in the trace. Three ways do that: output_key, tool_context.state and callback_context.state.", "Set <b>session.state</b> directly and the value exists in memory only. Nothing is saved, so after a restart, or on another machine days later, the agent has <b>forgotten</b>."],
        pair: [{ title: "Through an event", text: "saved, replayable, and shown in the trace", tone: "green" }, { title: "Set directly", text: "works for now, in memory only; lost on the next restart", tone: "red" }],
        focus: ["writer", "events", "tSess"],
        scene: (s) => { s.ents.events = events; s.ents.tSess = with_(tSess, { fill: ["amber", { t: "red", state: "bad" }, null], tags: [T("customer_id: gone after a restart", "red"), T("draft: saved", "green")] });
          s.links.e1 = L("writer", "events"); s.links.e2 = L("events", "tSess"); s.links.k2 = L("writer", "tSess", { style: "red" });
          s.flows = [{ route: ["e1", "e2"], kind: "write", label: "saved as an event", rate: 0.25, speed: 35 }, { route: ["k2"], kind: "bad", label: "set directly", rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "Key names", chapter: "problem", title: "Rename a key, and the reviewer reads nothing",
        body: ["A key is the <b>contract</b> between two agents. The writer saves <em>research_summary</em>; the reviewer reads <em>research_summary</em>. Nothing checks that the names still match.", "Rename it in the writer only and nothing crashes. The reviewer reads an empty value, and its model politely writes something plausible from thin air."],
        callout: { kind: "tip", text: "Write the key names down in one place before you build. When the second agent seems to ignore the first, check the spelling before touching a prompt." },
        changes: ["~ The writer's key: research_summary → summary", "- The reviewer's input: now empty"],
        focus: ["writer", "tSess", "reviewer"],
        scene: (s) => { s.ents.events = with_(events); s.links.k2 = L("writer", "tSess");
          s.ents.tSess = with_(tSess, { fill: ["amber", null, null], tags: [T("summary: renamed", "amber")] });
          s.ents.reviewer = with_(reviewer, { tags: [T("research_summary: empty", "red")] }); s.links.r = L("tSess", "reviewer", { style: "dashed" });
          s.flows = [{ route: ["e1", "e2"], kind: "write", label: "summary", rate: 0.3, speed: 35 }, { route: ["r"], kind: "bad", fail: 0.5, rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>session</b> is one conversation; <b>state</b> is its shared notebook.", "The <b>prefix</b> on a key picks the drawer: temp:, no prefix, user: or app:.", "Pick the <b>narrowest drawer</b> that works: app: shows a note to everyone.", "Write through <b>events</b> (output_key, tool_context.state), never straight into session.state.", "A key name is a <b>contract</b>: rename it in one place and the other agent reads nothing."],
        frame: "all",
        scene: (s) => { s.ents.tSess = with_(tSess, { fill: ["amber", null, null], tags: [T("research_summary")] }); s.ents.tUser = with_(tUser, { fill: ["violet", null, null], tags: [T("language")] }); s.ents.tApp = with_(tApp, { fill: ["teal", null, null], tags: [T("VAT rate")] }); s.ents.tTemp = with_(tTemp, { fill: ["rose", null, null], tags: [T("loop count")] });
          s.ents.reviewer = with_(reviewer); s.links.r = L("tSess", "reviewer");
          s.flows = [{ route: ["e1", "e2"], kind: "write", rate: 0.3, speed: 35 }, { route: ["r"], kind: "res", rate: 0.3, speed: 35 }, { route: ["kb"], kind: "res", reverse: true, rate: 0.25 }]; return s; },
      },
    ],
  };
})();
