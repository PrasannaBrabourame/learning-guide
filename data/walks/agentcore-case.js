/* Walkthrough on the AgentCore lab's Worked case tab: a pull request starts the pipeline, which signs in
   without a stored key; a test agent explores the app and posts four findings with evidence, a fix agent
   patches them, the push goes round again, and after three rounds the loop stops and asks a human. */
(window.WALKS = window.WALKS || {})["agentcore-case"] = (function () {
  const dev = { type: "person", x: -6.5, y: 14.5, s: 1.3, label: "A developer" };
  const pr = { type: "doc", x: -6, y: 6, s: 1.3, tint: "paper", lines: 4, label: "The pull request" };
  const ci = { type: "block", x: -10.5, y: -5.5, glyph: "CI", tint: "violet", s: 1.1, label: "The pipeline (CI/CD)" };
  const secrets = { type: "db", x: -17.5, y: -2.5, s: 0.95, tint: "slate", label: "Secrets Manager" };
  const tester = { type: "block", x: -4, y: -10, glyph: "test", tint: "teal", s: 1.25, label: "UI test agent" };
  const pages = { type: "cells", x: -2.5, y: -17.5, n: 5, cols: 5, s: 0.85, tint: "blue", fill: 5, label: "Five pages, in a real browser" };
  const s3 = { type: "db", x: 6.5, y: -12.5, tint: "amber", label: "Evidence in S3" };
  const findings = { type: "cells", x: 7.5, y: -3.5, n: 4, cols: 2, s: 1.1, tint: "red", fill: 4, label: "Findings on the pull request" };
  const fixer = { type: "block", x: 10, y: 8, glyph: "fix", tint: "green", s: 1.25, label: "Bug-fix agent" };
  const rounds = (k, last) => ({ type: "cells", x: -0.5, y: 0.5, n: 3, cols: 3, s: 1.1, tray: "slate", label: "Round counter: 3 at most",
    fill: [1, 2, 3].map((i) => (i <= k ? { t: i === 3 && last ? "red" : "amber", g: String(i) } : null)) });
  const human = { type: "person", x: 1.5, y: 16.5, s: 1.3, tint: "green", label: "A person decides" };
  const allowed = { type: "doc", x: -2.5, y: -17.5, s: 1.05, tint: "paper", lines: 5, label: "Allowed tools, each named", tags: [{ text: "no browser_*", tone: "red" }] };
  const memory = { type: "db", x: -15.5, y: -14.5, tint: "violet", label: "Agent memory", tags: [{ text: "its own IAM grant", tone: "amber" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const loop = { route: ["p", "t", "f", "x", "y"], kind: "req", rate: 0.22, speed: 1.3 };
  return {
    title: "A tester, a fixer, and a loop that knows when to stop",
    summary: "A developer opens a pull request. The pipeline signs in without a stored key, a test agent explores the app in a real browser and posts four findings with evidence, a fix agent patches them, and the push starts the loop again. After three rounds it stops and asks a person.",
    plain: "one agent logs into your web app like a person would, clicks through it, and writes down what looks wrong. A second agent reads those findings, works out the cause and pushes a fix. That push runs the whole thing again. It loops until the tests pass, or it gives up after three rounds and asks a person. This walk follows one change round the loop.",
    reallife: "A proofreader and a writer passing a page back and forth. The proofreader marks what is wrong, the writer fixes it and hands it back. After three rounds with marks still on it, the page goes to the editor instead of round again.",
    startby: "Press Next to push a change. Follow it round the loop, watch the round counter in the middle fill up, and see where the loop stops itself. Arrow keys work too.",
    terms: [
      ["pull request", "a proposed code change somebody reviews before it lands"],
      ["front end", "the part of an app people see and click"],
      ["pipeline", "the automation that runs when code changes"],
      ["CI/CD", "the build pipeline: the automation that tests and ships code whenever it changes"],
      ["CI", "short for the build pipeline, on its label here"],
      ["AWS", "Amazon's cloud, where the agents and their permissions live"],
      ["OIDC", "a standard sign-in handshake that lets the pipeline borrow a role without any stored key"],
      ["role", "a set of AWS permissions borrowed for one run, with credentials that expire soon after"],
      ["credentials", "login details or keys that prove who you are"],
      ["long-lived key", "a key that never expires; if it leaks from the code, anyone can use it"],
      ["repository", "the store that holds the project's code and its history"],
      ["Secrets Manager", "AWS's locked store for login details, read at runtime"],
      ["runtime", "while the job is running, rather than written into the code"],
      ["prompt", "the written instructions an agent's model works from"],
      ["agent", "a program that uses a model to decide what to do, and calls tools to do it"],
      ["UI", "user interface: the screens and buttons people use"],
      ["exploratory", "finding problems by exploring like a person, rather than replaying a fixed script"],
      ["scripted", "a recorded sequence of clicks that is replayed, and breaks when a page changes"],
      ["screenshot", "a picture of the screen, saved as evidence"],
      ["S3", "AWS's file store; here it keeps the screenshots and report from every run"],
      ["JSON", "a plain-text format for structured data that people and programs can both read"],
      ["evidence", "screenshots and a report a person can check without running anything"],
      ["finding", "a problem the test agent reports, with evidence"],
      ["data integrity", "numbers that are complete and correct"],
      ["bucket", "a group that costs are counted in"],
      ["untagged", "carrying no label, so a view that filters by label can drop it"],
      ["governance page", "a page in the app that reports spend for oversight"],
      ["tokens", "the pieces of text a model reads and writes; you pay per token"],
      ["pricing entry", "the line that says what a model costs per token"],
      ["root cause", "the underlying reason a fault happens, not just its symptom"],
      ["branch", "a separate line of changes in the code store, merged in only once approved"],
      ["patch", "a small code change that fixes a fault"],
      ["round", "one full pass of test, report, fix, re-test"],
      ["bot commit", "a code change saved by an agent rather than a person"],
      ["toil", "repetitive work that needs no judgement"],
      ["allowed-tools list", "the list of tools an agent may use"],
      ["wildcard", "a pattern such as browser_* meant to match many names at once; this list does not accept them"],
      ["IAM", "AWS's permission system"],
      ["grant", "one permission given in IAM"],
      ["memory", "data an agent reads and writes so it can remember between sessions"],
      ["session", "one run of an agent, from start to finish"],
    ],
    metrics: [{ k: "round", label: "Round" }, { k: "found", label: "Findings open" }],
    legend: [{ kind: "req", label: "a hand-off or a call" }, { kind: "res", label: "a reply" }, { kind: "write", label: "a push or a save" }, { kind: "msg", label: "login details" }, { kind: "bad", label: "a call that fails" }],
    goals: [
      { text: "How the pipeline signs in without a stored key", step: 2 },
      { text: "Why exploring like a person finds the bugs that matter", step: 4 },
      { text: "Why the tester and the fixer are two agents, not one", step: 5 },
      { text: "Why the loop is capped, and where a person decides", step: 6 },
      { text: "Two settings that fail quietly", step: 7 },
    ],
    steps: [
      {
        short: "The change", chapter: "problem", title: "A change nobody has looked at yet",
        body: ["A developer opens a <b>pull request</b> that touches the front end. Nobody has looked at it yet.", "Clicking through a checklist by hand catches broken buttons. It misses the bugs that matter: numbers that vanish, or that disagree between pages."],
        callout: { kind: "idea", text: "The plan: one agent tests the app like a person, a second fixes what it finds, and both run inside the build pipeline." },
        focus: ["dev", "pr"],
        scene: { ents: { dev, pr: Object.assign({}, pr, { tags: [{ text: "front end change", tone: "blue" }, { text: "not reviewed yet", tone: "muted" }] }) },
          links: { d: L("dev", "pr") }, flows: [{ route: ["d"], kind: "write", label: "push", rate: 0.35 }] },
      },
      {
        short: "Sign in", chapter: "how", title: "The pipeline signs in without a stored key",
        body: ["The push starts the <b>pipeline</b> and round 1. It signs in with <b>OIDC</b>, a standard sign-in handshake, and borrows an AWS role for this run only.", "The test agent's login details come from <b>Secrets Manager</b> at runtime. They are never in the code, the logs or the prompt."],
        table: { head: ["Decision", "Why"], rows: [["OIDC, no long-lived keys", "nothing in the repository to leak"], ["Login details from Secrets Manager", "never in code, logs or the prompt"], ["A role scoped to read only", "it can look, not change"]] },
        changes: ["+ The pipeline, on a borrowed role", "+ Login details, fetched at runtime", "+ Round counter: 1"],
        metrics: { round: "1 of 3" },
        focus: ["pr", "ci", "secrets", "rounds"],
        scene: (p) => { p.ents.pr = pr; p.ents.ci = Object.assign({}, ci, { tags: [{ text: "role for this run", tone: "violet" }] });
          p.ents.secrets = secrets; p.ents.rounds = rounds(1);
          p.links.p = L("pr", "ci"); p.links.k = L("secrets", "ci", { style: "dashed" });
          p.flows = [{ route: ["p"], kind: "req", label: "starts", rate: 0.3 }, { route: ["k"], kind: "msg", label: "login", rate: 0.3 }]; return p; },
      },
      {
        short: "Explore", chapter: "how", title: "A test agent explores the app like a person",
        body: ["The <b>UI test agent</b> logs in and drives a real browser across five pages, taking screenshots as it goes.", "It is <b>exploratory</b>, not scripted. It hunts for data that does not add up and rows that vanish, instead of replaying clicks that break when a page changes."],
        callout: { kind: "tip", text: "Every run saves screenshots and a JSON report to S3, linked from the pull request. Evidence a person can check, not a black box." },
        changes: ["+ UI test agent", "+ Five pages explored, with screenshots", "+ Evidence saved to S3"],
        metrics: { round: "1 of 3" },
        focus: ["ci", "tester", "pages", "s3"],
        scene: (p) => { p.ents.ci = ci; Object.assign(p.ents, { tester, pages, s3 });
          p.links.t = L("ci", "tester"); p.links.b = L("tester", "pages"); p.links.e = L("tester", "s3", { style: "dashed" });
          p.flows = [{ route: ["t"], kind: "req", rate: 0.3 }, { route: ["b"], kind: "req", label: "click", back: "res", bounce: true, rate: 0.4 }, { route: ["e"], kind: "write", label: "screenshots", rate: 0.3 }]; return p; },
      },
      {
        short: "Findings", chapter: "insight", title: "Four findings, and not one broken button",
        body: ["The tester posts <b>four findings</b> to the pull request, each with evidence. A person can read them without running anything.", "None is a broken button. They are <b>data-integrity</b> and cross-page bugs: exactly what a person clicking through a checklist misses, and what reaches production."],
        table: { head: ["What it found", "The kind of bug"], rows: [["A view dropped an untagged bucket holding about 95% of the spend", "data that vanishes"], ["The governance page showed zero spend; the cost page showed hundreds", "pages that disagree"], ["A model showed a million tokens at zero cost: a pricing entry was missing", "a number that does not add up"], ["Duplicate rows inflated a count", "a number that does not add up"]] },
        changes: ["+ 4 findings on the pull request, with evidence"],
        metrics: { round: "1 of 3", found: { v: "4", tone: "red" } },
        focus: ["tester", "findings", "s3", "rounds"],
        scene: (p) => { p.ents.findings = findings; p.links.f = L("tester", "findings");
          p.flows = [{ route: ["f"], kind: "write", label: "findings", rate: 0.35 }, { route: ["e"], kind: "write", rate: 0.25 }]; return p; },
      },
      {
        short: "Fix", chapter: "technique", title: "A second agent patches: two agents, not one",
        body: ["The <b>bug-fix agent</b> reads the findings, works out the root cause, and pushes a minimal change to the same branch.", "Why two agents? A tester that also patches will quietly fix what it should have reported. So the tester only finds, and the fixer only patches."],
        pair: [{ title: "UI test agent", text: "Only finds. Its own prompt, its own knowledge and its own limits." }, { title: "Bug-fix agent", text: "Only patches: the root cause, with a minimal change, on the same branch.", tone: "green" }],
        changes: ["+ Bug-fix agent", "+ A patch pushed to the pull request"],
        metrics: { round: "1 of 3", found: { v: "4, patched", tone: "amber" } },
        focus: ["findings", "fixer", "pr", "rounds"],
        scene: (p) => { p.ents.fixer = fixer; p.links.x = L("findings", "fixer"); p.links.y = L("fixer", "pr");
          p.ents.pr = Object.assign({}, pr, { tags: [{ text: "patch pushed", tone: "green" }] });
          p.flows = [{ route: ["x"], kind: "req", label: "findings", rate: 0.3 }, { route: ["y"], kind: "write", label: "patch", rate: 0.3 }]; return p; },
      },
      {
        short: "The cap", chapter: "tradeoff", title: "Three rounds, then a person",
        body: ["The push re-runs everything: round 2, then round 3. The tests still fail, so the loop <b>stops itself</b> and asks a person.", "Without the cap, nothing stops it. Every part works, and each round is a full browser run and a model working through the code, at three in the morning.", "And every <b>bot commit</b> pauses the pipeline until a person approves it. The agents do the toil; people keep the judgement."],
        callout: { kind: "warn", text: "A loop with no stopping condition is not automation, it is a bill. Its way out must not depend on the agent noticing it is stuck." },
        changes: ["~ Round counter: 1 to 3", "+ A person, asked after round 3"],
        metrics: { round: { v: "3 of 3, stopped", tone: "amber" }, found: { v: "still failing", tone: "red" } },
        focus: ["rounds", "human", "pr", "fixer"],
        scene: (p) => { p.ents.pr = Object.assign({}, pr, { tags: [{ text: "waits for a person", tone: "amber" }] });
          p.ents.rounds = rounds(3, true); p.ents.human = human; p.links.h = L("pr", "human", { style: "dashed" });
          p.flows = [loop, { route: ["h"], kind: "req", label: "please decide", rate: 0.3 }]; return p; },
      },
      {
        short: "Two settings", chapter: "insight", title: "Two settings that cost hours to learn",
        body: ["The <b>allowed-tools list</b> takes no wildcards. Write browser_* and hope, and the agent silently has fewer tools than you think. Name each one.", "<b>Memory</b> needs a third IAM step: a separate grant to read and write the memory data itself. Miss it and every session fails, with an error that does not point at IAM."],
        pair: [{ title: "Allowed-tools list", text: "No wildcards. Name each tool, or the agent quietly works with fewer." }, { title: "Memory", text: "Its own IAM grant for the memory data. Without it, every session fails.", tone: "amber" }],
        changes: ["- Five pages", "+ The allowed-tools list, each tool named", "+ Memory, behind its own IAM grant"],
        metrics: { round: { v: "3 of 3, stopped", tone: "amber" }, found: { v: "with a person", tone: "amber" } },
        focus: ["tester", "allowed", "memory"],
        scene: (p) => { delete p.ents.pages; delete p.links.b;
          p.ents.allowed = allowed; p.ents.memory = memory; p.links.m = L("tester", "memory");
          p.flows = [{ route: ["m"], kind: "bad", label: "no grant", fail: 0.75, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A pull request starts the <b>pipeline</b>, which signs in with OIDC and reads login details from Secrets Manager: no stored keys.", "The <b>test agent</b> explores like a person and posts findings with evidence. The <b>fix agent</b> patches the root cause.", "The findings that mattered were data bugs, not broken buttons.", "The loop is <b>capped at three rounds</b>, then a person is asked, and no bot commit merges without one.", "Name every allowed tool, and give memory its own IAM grant."],
        metrics: { round: { v: "3 of 3, stopped", tone: "amber" }, found: { v: "with a person", tone: "amber" } },
        frame: "all",
      },
    ],
  };
})();
