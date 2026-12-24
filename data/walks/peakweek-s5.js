/* Walkthrough on the S5 tab: publishing is a registration, not a deploy. Three callers reach the same
   agent; the CLI and the console playground send bare session ids and work, the portal sends a full
   resource path and every chat fails until the S2 wrapper trims it. */
(window.WALKS = window.WALKS || {})["peakweek-s5"] = (function () {
  const runtime = { type: "rack", x: 1.5, y: -5.5, n: 3, s: 1.35, tint: "teal", label: "Agent Runtime", lit: ["ok", "ok", "ok"] };
  const portal = { type: "device", x: -3, y: 11, screen: "blue", label: "Gemini Enterprise" };
  const people = { type: "crowd", x: 3, y: 15, n: 3, s: 0.85, label: "Business users" };
  const registry = { type: "doc", x: -7, y: -7, lines: 4, s: 1.1, tint: "violet", label: "Registry entry" };
  const cli = { type: "device", x: -13, y: 1, screen: "slate", label: "The CLI" };
  const play = { type: "device", x: -10, y: 8, screen: "teal", label: "Console playground" };
  const stub = { type: "doc", x: -1, y: 3, lines: 5, s: 1.15, tint: "rose", label: "The generated stub" };
  const wrapper = Object.assign({}, stub, { tint: "green", label: "The tested wrapper" });
  const mem = { type: "cells", x: 9, y: -3, n: 3, cols: 3, s: 1.3, fill: ["blue", "green", "amber"], label: "Memories, per person" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const PATH = "projects/…/sessions/9f31c0";
  const bare = [{ route: ["ce", "er"], kind: "req", label: "a4f21c88", back: "res", backLabel: "answer", bounce: true, rate: 0.22, speed: 40 },
    { route: ["pce", "er"], kind: "req", label: "7c9012ab", back: "res", backLabel: "answer", bounce: true, rate: 0.22, speed: 40 }];
  return {
    title: "Publish the agent you already have",
    summary: "The agent running since S2 is registered with Gemini Enterprise, not deployed again. The CLI and the console playground get answers; the portal gets nothing, because it sends the session id as a full path. The wrapper from S2 Step 1 trims it, and every chat works.",
    plain: "S5 hands the agent to people who will never open a terminal. Nothing is redeployed: you register the running agent so it shows up in a list. The catch is that the portal names each conversation in a longer form than the tools you tested with. Only a fix made three stages earlier copes with it.",
    reallife: "A post room sorts internal mail by desk number. Outside mail arrives with the full address written out, building, floor and desk, and the sorter jams on it. A clerk who copies only the desk number onto each envelope fixes it, and nobody else has to change anything.",
    startby: "Press Next to register the agent, then send chats from three places. Watch the portal's packet die at the runtime, then get through once the wrapper is in. Arrow keys work too.",
    terms: [
      ["publishing", "here, registering an agent that is already running so colleagues can find it; nothing new is deployed"],
      ["deploy", "putting a new version of the code onto the cloud service"],
      ["Gemini Enterprise", "the workplace app where colleagues find agents in a list and chat with them"],
      ["business user", "a colleague who uses the agent through the portal and never sees code"],
      ["portal", "the Gemini Enterprise chat a business user sees"],
      ["registration", "an entry that points the enterprise app at the running agent, under a display name"],
      ["registry entry", "the record of that registration: which agent, where it runs, what it is called"],
      ["enterprise app", "the app inside Gemini Enterprise that agents are registered against"],
      ["display name", "the name colleagues see for the agent in the list"],
      ["Agent Runtime", "the managed cloud service that has run the agent since S2"],
      ["runtime", "short for Agent Runtime, the service the agent runs on"],
      ["endpoint", "the address where a service listens for requests"],
      ["CLI", "commands you type rather than buttons you click"],
      ["console playground", "a test chat page in the cloud console that talks to the deployed agent"],
      ["session id", "the handle that identifies one conversation"],
      ["bare id", "a session id on its own, such as a4f21c88, with no path in front"],
      ["resource path", "a full identifier like projects/…/sessions/9f31c0, naming the project, region and agent too"],
      ["ADK", "the Agent Development Kit, the framework the agent is built with"],
      ["session service", "the part of ADK that opens and keeps conversations; it rejects an id containing /"],
      ["REMOTE_AGENT_FAILURE", "the error the portal shows when the agent behind it fails"],
      ["stream closed cleanly", "the other symptom: the reply ends with no answer and no error"],
      ["entry point", "the file the cloud service starts first; every call comes in through it"],
      ["generated stub", "the entry point the scaffold writes, which uses the session id exactly as received"],
      ["scaffold", "the tool that generates a project's starting files"],
      ["tested wrapper", "the entry point pasted in at S2 Step 1 in place of the stub"],
      ["_normalize_session_id", "the wrapper's function that strips the path and keeps the last part, here 9f31c0"],
      ["normalise", "convert an input into the shape the rest of the code expects"],
      ["per-user identity", "the agent runs as each person, so what it remembers about someone stays with them"],
      ["smoke test", "a quick run that proves the thing starts and answers once"],
      ["grep", "a command that searches files for a word or phrase"],
      ["TESTED REFERENCE", "a marker line in the tested wrapper, there so you can check it was not replaced"],
      ["scaffold enhance", "a scaffold command that regenerates files; re-running it overwrites the wrapper with the broken stub"],
    ],
    metrics: [{ k: "callers", label: "Callers that get an answer" }],
    legend: [{ kind: "req", label: "a question, with its session id" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "a rejected id" }, { kind: "ping", label: "a check" }, { kind: "write", label: "a memory" }],
    goals: [
      { text: "Why publishing is a registration, not a second deploy", step: 2 },
      { text: "Why the portal fails while every check is green", step: 5 },
      { text: "What the S2 wrapper does to the session id", step: 6 },
      { text: "What per-user identity keeps apart", step: 7 },
      { text: "How to guard a fix that no test sees", step: 8 },
    ],
    steps: [
      {
        short: "Not a deploy", chapter: "concept", title: "Publishing is not deploying",
        body: ["The agent has run in the cloud since S2. S5 makes it findable: <b>registered with Gemini Enterprise</b>, so a colleague can pick it from a list and chat with it.", "There is <b>no second deploy</b>. The thing being published is the deployment you already have."],
        pair: [{ title: "Deploying", text: "Puts new code on the runtime and starts it." }, { title: "Publishing, here", text: "Points a listing at the code that is already running.", tone: "green" }],
        changes: ["+ Gemini Enterprise, where colleagues look", "+ Business users"],
        metrics: { callers: "–" },
        focus: ["runtime", "portal", "people"],
        scene: { ents: { runtime: Object.assign({}, runtime, { tags: [{ text: "running since S2", tone: "green" }] }), portal, people }, links: { up: L("people", "portal") }, flows: [] },
      },
      {
        short: "Register", chapter: "how", title: "Register it, then confirm from the CLI",
        body: ["Publishing here is a <b>registration</b>. Create or find the enterprise app, then register the existing runtime against it with a <b>display name</b>.", "Confirm it from the <b>CLI</b>, the command line, not by looking in a browser. The agent's logic does not change and its endpoint does not move."],
        changes: ["+ A registry entry with a display name", "+ Confirmed from the CLI"],
        metrics: { callers: "–" },
        focus: ["registry", "runtime", "cli", "portal"],
        scene: (s) => { s.ents.runtime = Object.assign({}, runtime, { tags: [{ text: "same endpoint", tone: "muted" }] });
          s.ents.registry = Object.assign({}, registry, { tags: [{ text: "display name", tone: "violet" }] }); s.ents.cli = cli;
          s.links.lst = L("portal", "registry", { style: "dashed", label: "lists it" }); s.links.pt = L("registry", "runtime", { style: "dashed" }); s.links.conf = L("cli", "registry");
          s.flows = [{ route: ["conf"], kind: "ping", label: "confirm", back: "res", backLabel: "registered", bounce: true, rate: 0.25, speed: 36 }]; return s; },
      },
      {
        short: "Two callers", chapter: "how", title: "The CLI and the playground both get answers",
        body: ["Every caller comes in through the <b>entry point</b>. Here it is still the scaffold's generated stub, which uses the session id exactly as received.", "The CLI sends a plain session id, a4f21c88. The console playground sends another, 7c9012ab. Both are <b>bare ids</b>, so both chats work, stub or not."],
        changes: ["+ The entry point: the generated stub", "+ Two bare ids: a4f21c88 and 7c9012ab"],
        metrics: { callers: "2 of 3" },
        focus: ["cli", "play", "stub", "runtime"],
        scene: (s) => { delete s.ents.runtime.tags; delete s.ents.registry.tags; delete s.links.lst.label;
          s.ents.play = play; s.ents.stub = stub;
          s.links.ce = L("cli", "stub"); s.links.pce = L("play", "stub"); s.links.er = L("stub", "runtime");
          s.flows = bare.slice(); return s; },
      },
      {
        short: "The portal", chapter: "problem", title: "The portal sends another shape, and every chat fails",
        body: ["A business user opens the agent in the portal. Gemini Enterprise passes the session id as a <b>full resource path</b>, projects/482913/…/sessions/9f31c0.", "The stub passes it straight through. ADK's session service <b>rejects an id containing /</b>, so the conversation never starts. The user sees REMOTE_AGENT_FAILURE, or stream closed cleanly with no answer."],
        changes: ["+ A full resource path as the session id", "+ REMOTE_AGENT_FAILURE in the portal"],
        metrics: { callers: { v: "2 of 3", tone: "red" } },
        focus: ["people", "portal", "stub", "runtime"],
        scene: (s) => { s.links.pe = L("portal", "stub");
          s.ents.runtime = Object.assign({}, runtime, { tags: [{ text: "rejects /", tone: "red" }] });
          s.ents.portal = Object.assign({}, portal, { tags: [{ text: "no answer", tone: "red" }] });
          s.flows = [{ route: ["up"], kind: "req", label: "question", rate: 0.25, speed: 36 }, { route: ["pe", "er"], kind: "bad", label: PATH, fail: 0.93, rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "All green", chapter: "insight", title: "Everything you would check looks fine",
        body: ["The agent is healthy, the endpoint is up and the registration is correct. Every check you would think to run comes back green.", "The one caller that fails is <b>the only one that matters</b> to the person you built this for. It fails on <b>one character</b> in an identifier."],
        table: { head: ["What you check", "What it shows"], rows: [["The deploy", "green"], ["The registry entry", "present"], ["The endpoint", "answers the CLI"], ["A chat in the portal", "nothing"]] },
        changes: ["+ Three checks, all green", "~ The portal: still no answer"],
        metrics: { callers: { v: "2 of 3", tone: "red" } },
        focus: ["registry", "runtime", "cli", "portal"],
        scene: (s) => { s.ents.runtime = Object.assign({}, runtime, { tags: [{ text: "deploy: green", tone: "green" }] });
          s.ents.registry = Object.assign({}, registry, { tags: [{ text: "entry: present", tone: "green" }] });
          s.ents.cli = Object.assign({}, cli, { tags: [{ text: "answers", tone: "green" }] });
          s.flows = [bare[0], { route: ["pe", "er"], kind: "bad", label: "/", fail: 0.93, rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "The wrapper", chapter: "solution", title: "The S2 wrapper strips the path",
        body: ["Swap the stub for the <b>tested wrapper</b> from S2 Step 1. Its _normalize_session_id keeps only the last part of the path: <b>9f31c0</b>.", "Now the session service gets a bare id. The question reaches the agent, the tools run, and the answer comes back with <b>an alternative route</b>."],
        pair: [{ title: "The generated stub", text: "Uses the session id as received. Bare ids work; a full path fails." }, { title: "The tested wrapper", text: "Strips the path first, so all three callers work.", tone: "green" }],
        changes: ["~ Entry point: stub → tested wrapper", "~ Session id: full path → 9f31c0"],
        metrics: { callers: { v: "3 of 3", tone: "green" } },
        focus: ["portal", "stub", "runtime"],
        scene: (s) => { delete s.ents.runtime.tags; delete s.ents.registry.tags; delete s.ents.cli.tags; delete s.ents.portal.tags;
          s.ents.stub = Object.assign({}, wrapper, { tags: [{ text: "_normalize_session_id", tone: "green" }] });
          s.flows = [{ route: ["pe"], kind: "req", label: PATH, rate: 0.25, speed: 34 }, { route: ["er"], kind: "req", label: "9f31c0", rate: 0.25, speed: 34 },
            { route: ["pe", "er"], kind: "res", label: "alternative route", reverse: true, rate: 0.2, speed: 34 }]; return s; },
      },
      {
        short: "Per person", chapter: "concept", title: "What one person tells it stays with them",
        body: ["The other thing set up at S2: the agent was deployed with a <b>per-user identity</b>.", "So what it remembers about one person <b>stays with that person</b>, instead of leaking to everyone who opens it in the portal."],
        changes: ["+ Memories, kept per person"],
        metrics: { callers: { v: "3 of 3", tone: "green" } },
        focus: ["people", "runtime", "mem"],
        scene: (s) => { delete s.ents.stub.tags; s.ents.mem = mem; s.links.mm = L("runtime", "mem");
          s.flows = [{ route: ["up", "pe", "er"], kind: "req", label: "question", rate: 0.25, speed: 40 }, { route: ["mm"], kind: "write", label: "per person", rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "No feedback", chapter: "insight", title: "A fix with no feedback until three stages later",
        body: ["The paste at S2 Step 1 had <b>no visible effect</b> at the time. The smoke test passed either way, the deploy succeeded either way, the CLI worked either way.", "Its whole purpose was this moment. Write such links down: whoever hits the failure has <b>no reason to look three stages back</b> for the cause."],
        callout: { kind: "warn", text: "Before every deploy, search the wrapper for its TESTED REFERENCE marker with grep. Re-running scaffold enhance silently overwrites it with the broken version." },
        changes: ["+ A TESTED REFERENCE marker, checked with grep", "+ The command that can undo the fix"],
        metrics: { callers: { v: "3 of 3", tone: "green" } },
        focus: ["stub", "cli", "runtime"],
        scene: (s) => { s.ents.stub = Object.assign({}, wrapper, { tags: [{ text: "TESTED REFERENCE", tone: "green" }] });
          s.links.enh = L([7, 6], "stub", { style: "red", label: "scaffold enhance", labelAt: 0.35, labelTone: "red" });
          s.flows = [{ route: ["ce"], kind: "ping", label: "grep", back: "res", backLabel: "found", bounce: true, rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Publishing is not deploying</b>: register the running agent with a display name and confirm it from the CLI.", "The CLI and the playground send <b>bare ids</b>, so they work with or without the wrapper.", "The portal sends a <b>full resource path</b>; with the stub every chat fails while every check is green.", "The <b>tested wrapper</b> trims the id to 9f31c0, and <b>per-user identity</b> keeps each person's memories theirs.", "Both were set up three stages earlier with no feedback, so <b>grep for the marker</b> before you deploy."],
        metrics: { callers: { v: "3 of 3", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.stub.tags; delete s.links.enh;
          s.flows = bare.concat([{ route: ["up", "pe", "er"], kind: "req", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.22, speed: 40 }]); return s; },
      },
    ],
  };
})();
