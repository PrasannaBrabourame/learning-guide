/* Walkthrough on the Agent identity tab: ten mortgage agents share one static key, an attacker copies
   it and nobody can tell which agent did what. Each deployment then gets its own short-lived
   certificate, the same theft is contained to one agent, and a condition plus the worst-case question
   shrink what each identity can reach. */
(window.WALKS = window.WALKS || {})["govern-identity"] = (function () {
  const orange10 = Array.from({ length: 10 }, () => ({ t: "orange" }));
  const named = (bad) => Array.from({ length: 10 }, (_, i) => ({ t: i + 1 === bad ? "red" : "green", g: String(i + 1), state: i + 1 === bad ? "bad" : undefined }));
  const fleet = { type: "cells", x: -5, y: -5, n: 10, cols: 5, s: 1.3, fill: orange10, tint: "orange", label: "Ten agent deployments" };
  const key = { type: "doc", x: -11, y: 1, s: 1.2, lines: 4, tint: "amber", label: "Static key, in a config file" };
  const platform = { type: "block", x: -11, y: 1, glyph: "pass", tint: "teal", s: 1.15, label: "Platform" };
  const log = { type: "doc", x: 1.5, y: -11.5, s: 1.1, pile: 2, lines: 6, label: "Audit log" };
  const attacker = { type: "person", x: -2, y: 10, s: 1.25, tint: "rose", label: "Attacker" };
  const dbs = { type: "cells", x: 10, y: -2, n: 8, cols: 4, s: 1.2, fill: 8, tint: "violet", label: "Company databases" };
  const life = { type: "timeline", x: 9.5, y: 9.5, unit: 0.85, s: 1.1, label: "How long a stolen pass works", segs: [{ w: 12, tint: "red", text: "two years and counting" }] };
  const hours = { type: "timeline", x: 9.5, y: 9.5, unit: 0.42, s: 1.1, label: "Allowed hours, London time", tags: [{ text: "3 am: declined", tone: "red" }],
    segs: [{ w: 3, tint: "slate" }, { w: 1, tint: "red" }, { w: 4, tint: "slate" }, { w: 12, tint: "green", text: "08:00 to 20:00" }, { w: 4, tint: "slate" }] };
  const tools = { type: "cells", x: -2, y: 10, n: 6, cols: 3, s: 1.3, tint: "blue", fill: [{ t: "green" }, { t: "green" }, { t: "green" }, null, null, null], label: "Tools it may use" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["fd"], kind: "req", back: "res", bounce: true, rate: 0.3 };
  const write = { route: ["fl"], kind: "write", label: "log line", rate: 0.35 };
  const shared = { who: { v: "the shared account", tone: "red" }, life: { v: "never expires", tone: "red" }, revoke: { v: "all ten agents", tone: "red" } };
  const own = { who: { v: "one named agent", tone: "green" }, life: { v: "hours", tone: "green" }, revoke: { v: "one agent", tone: "green" } };
  return {
    title: "Ten agents, one key, and what a stolen pass is worth",
    summary: "Ten mortgage agents share one static key; an attacker copies it and nobody can tell which agent did what. Each deployment then gets its own short-lived certificate, the same theft is contained to one agent, and a condition plus the worst-case question shrink what each identity can reach.",
    plain: "the old way to let a program act is a key in a config file. It never expires, gets copied, and names the service rather than the agent that ran. This walk lets an attacker steal that key, then gives each agent deployment its own short-lived certificate and runs the same theft again. Last, it narrows what each identity may touch.",
    reallife: "One office swipe card shared by a whole team, taped under a desk. It never expires and the door records just say “the team”. Give each person their own card that stops working at the end of the day, and a lost card is worth an evening, not a year.",
    startby: "Press Next to meet the ten agents and their shared key. Watch the key copy itself, the strip that shows how long a stolen pass works, and the trays of what they can reach. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it, such as calling a tool"],
      ["deployment", "one running copy of an agent, released and managed as a unit"],
      ["static key", "a long secret string in a file that never expires"],
      ["config file", "a settings file that a program reads when it starts"],
      ["own identity", "a login that belongs to one agent deployment alone, not shared with any other"],
      ["repository", "the shared store where a team keeps its code, and every past version of it"],
      ["service account", "a login used by a program rather than a person"],
      ["credential", "whatever a program shows to prove who it is: a key or a certificate"],
      ["certificate", "a digital pass that expires on its own and is issued and replaced automatically"],
      ["platform", "the cloud service that runs the agents and issues their certificates"],
      ["audit log", "a record of who did what, complete enough to reconstruct a decision afterwards"],
      ["revoke", "cancel a credential so it stops working"],
      ["rotate", "replace a credential with a new one, so the old one stops working"],
      ["least privilege", "giving an identity only the narrowest access its job needs"],
      ["role", "a ready-made bundle of permissions, usually broader than one agent needs"],
      ["condition", "an extra rule attached to a permission that narrows when and where it applies"],
      ["CEL", "Common Expression Language: the small language the condition is written in"],
      ["tool", "something the agent can call to act on the world; read-only tools can look but not change"],
    ],
    metrics: [{ k: "who", label: "The log names" }, { k: "life", label: "A stolen pass works for" }, { k: "revoke", label: "Revoking it stops" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "the attacker" }, { kind: "write", label: "a log line or a new pass" }],
    goals: [
      { text: "What is wrong with a shared static key", step: 4 },
      { text: "What a per-deployment certificate changes", step: 5 },
      { text: "The five questions to ask of any machine credential", step: 6 },
      { text: "How a condition narrows a permission", step: 7 },
      { text: "The worst-case question for scoping an agent", step: 8 },
    ],
    steps: [
      {
        short: "One key", chapter: "problem", title: "Ten agents, one key",
        body: ["The usual way to let a program act: give it a <b>key</b>, a long string in a config file that says <em>whoever holds this is the mortgage service</em>. It works.", "Now deploy ten mortgage agents. They share one <b>service account</b> and one key, so every line in the audit log names the same account."],
        table: { head: ["The static key", ""], rows: [["Lives", "in a config file"], ["Expires", "never"], ["Names", "the service, not the agent that ran"]] },
        metrics: shared,
        focus: ["fleet", "key", "log"],
        scene: { ents: { key: Object.assign({}, key, { tags: [{ text: "never expires", tone: "red" }] }), fleet, log: Object.assign({}, log, { tags: [{ text: "every line: the same account", tone: "amber" }] }), dbs },
          links: { kf: L("key", "fleet", { style: "dashed" }), fd: L("fleet", "dbs"), fl: L("fleet", "log", { style: "dashed" }) },
          flows: [ask, write] },
      },
      {
        short: "Copied", chapter: "problem", title: "A key in a file gets copied",
        body: ["A key in a file never stays in one file. It ends up in <b>three places</b>: a repository, a laptop and a backup. Any one of them is enough.", "An attacker finds one copy. Nothing about the key knows it has been taken."],
        changes: ["+ Two more copies of the key", "+ An attacker holding one of them"],
        metrics: shared,
        focus: ["key", "attacker", "fleet"],
        scene: (p) => { p.ents.key = Object.assign({}, key, { pile: 3, tags: [{ text: "a backup", tone: "amber" }, { text: "a laptop", tone: "amber" }, { text: "a repository", tone: "amber" }] });
          p.ents.attacker = attacker; p.links.ka = L("key", "attacker", { style: "red" });
          p.flows = [{ route: ["ka"], kind: "bad", label: "copy", rate: 0.35 }]; return p; },
      },
      {
        short: "Works anywhere", chapter: "problem", title: "It works today, from anywhere",
        body: ["The key was made two years ago and is as valid today as the day it was issued. <b>Nothing expires.</b>", "It also has no idea where it is used from. The attacker's machine is as acceptable as your data centre, so every database the account can read, the attacker can read."],
        changes: ["+ The attacker, reading the company's databases", "~ Stolen window: two years and counting"],
        metrics: Object.assign({}, shared, { life: { v: "two years and counting", tone: "red" } }),
        focus: ["key", "attacker", "dbs", "life"],
        scene: (p) => { p.ents.key = Object.assign({}, key, { pile: 3 }); p.ents.life = life;
          p.ents.dbs = Object.assign({}, dbs, { tags: [{ text: "8 of 8 readable", tone: "red" }] });
          p.links.ad = L("attacker", "dbs", { style: "red" });
          p.flows = [{ route: ["ad"], kind: "bad", label: "stolen key", back: "bad", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Which one?", chapter: "problem", title: "Which of the ten did it?",
        body: ["The audit log records the account, and ten agents share it. You can see <b>that</b> something happened, not <b>which</b> agent did it.", "And rotating the key takes all ten agents down at once. That is why, in practice, it is never rotated. The breach is not the interesting part. The time it stays open is."],
        changes: ["~ Ten agents, one name in the log", "~ Revoking the key stops all ten"],
        metrics: Object.assign({}, shared, { who: { v: "one of ten, but which?", tone: "red" }, life: { v: "two years and counting", tone: "red" } }),
        focus: ["fleet", "log", "key"],
        scene: (p) => { p.ents.log = Object.assign({}, log, { tags: [{ text: "which of the ten?", tone: "red" }] });
          p.ents.fleet = Object.assign({}, fleet, { tags: [{ text: "rotate the key: all ten stop", tone: "red" }] });
          p.ents.dbs = dbs; p.flows = [ask, write, { route: ["ad"], kind: "bad", rate: 0.25 }]; return p; },
      },
      {
        short: "Own identity", chapter: "solution", title: "One identity per deployment",
        body: ["Give each agent deployment <b>its own identity</b>, backed by a short-lived <b>certificate</b>: a digital pass the platform issues and replaces automatically.", "It is tied to the life of that deployment: when the deployment goes, its identity goes with it. There is no string in a file left to copy."],
        changes: ["- The static key", "+ A certificate per deployment, replaced automatically", "~ Each agent now has its own name"],
        metrics: own,
        focus: ["platform", "fleet", "log"],
        scene: (p) => { delete p.ents.key; delete p.links.kf; delete p.links.ka; delete p.links.ad;
          p.ents.platform = Object.assign({}, platform, { tags: [{ text: "issues and replaces", tone: "green" }] });
          p.ents.fleet = Object.assign({}, fleet, { fill: named(0) }); p.ents.log = Object.assign({}, log, { tags: [{ text: "every line names one agent", tone: "green" }] });
          p.ents.life = Object.assign({}, life, { segs: [{ w: 2, tint: "green", text: "hours" }, { w: 2, tint: "green" }, { w: 2, tint: "green" }, { w: 2, tint: "green" }, { w: 2, tint: "green" }, { w: 2, tint: "green" }] });
          p.links.pf = L("platform", "fleet", { style: "dashed" });
          p.flows = [{ route: ["pf"], kind: "write", label: "new certificate", rate: 0.3 }, ask, write]; return p; },
      },
      {
        short: "Same theft", chapter: "solution", title: "The same theft, now worth hours",
        body: ["Run the breach again. The attacker grabs agent 4's certificate. It works for <b>hours</b>, not years, then expires on its own, and it is bound to that one deployment.", "The log names agent 4, so you know which one acted. Revoking it stops one agent, not ten, so you can act without an outage, which means you actually will."],
        table: { head: ["Ask of the pass", "Static key", "Certificate"], rows: [["In a file?", "yes", "no"], ["Expires?", "never", "within hours"], ["Works from?", "anywhere", "that deployment"], ["Names?", "the shared account", "one agent"], ["Revoke it?", "all ten stop", "one stops"]] },
        callout: { kind: "idea", text: "What changed is not whether it can be stolen, but what a stolen one is worth." },
        metrics: { who: { v: "agent 4", tone: "green" }, life: { v: "hours, then nothing", tone: "green" }, revoke: { v: "agent 4 only", tone: "green" } },
        focus: ["attacker", "fleet", "log", "life"],
        scene: (p) => { p.ents.fleet = Object.assign({}, fleet, { fill: named(4), tags: [{ text: "agent 4 revoked, nine still working", tone: "green" }] });
          p.ents.log = Object.assign({}, log, { tags: [{ text: "agent 4 did it", tone: "blue" }] });
          p.ents.life = Object.assign({}, life, { segs: [{ w: 2, tint: "red", text: "hours" }, { w: 10, tint: null }] });
          p.links.af = L("fleet", "attacker", { style: "red" }); p.links.ad = L("attacker", "dbs", { style: "dashed" });
          p.flows = [{ route: ["af"], kind: "bad", label: "agent 4's pass", rate: 0.3 }, { route: ["ad"], kind: "bad", label: "expired", fail: 0.45, rate: 0.3 }]; return p; },
      },
      {
        short: "Read only", chapter: "technique", title: "Narrow what each identity may do",
        body: ["An identity is half the job. The other half is <b>least privilege</b>. Standard roles are too broad: the one that lets an agent read a mailbox usually lets it delete from one too.", "So attach a <b>condition</b>, written in CEL: read-only tools, and only between 8:00 and 20:00 London time. At three in the morning the permission itself declines."],
        table: { head: ["The condition says", "Meaning"], rows: [["<code>startsWith('tools/read-')</code>", "only tools whose name starts with read-"], ["<code>getHours(...) >= 8</code>", "from eight in the morning"], ["<code>getHours(...) < 20</code>", "until eight in the evening"]] },
        changes: ["+ A condition on the permission", "- Tools that write or delete", "~ Allowed only from 8:00 to 20:00"],
        metrics: own,
        focus: ["tools", "fleet", "life"],
        scene: (p) => { delete p.ents.attacker; delete p.links.af; delete p.links.ad;
          p.ents.fleet = Object.assign({}, fleet, { fill: named(0) }); p.ents.log = log;
          p.ents.tools = Object.assign({}, tools, { tags: [{ text: "read-only: 3 of 6", tone: "green" }] }); p.ents.life = hours;
          p.links.ft = L("fleet", "tools");
          p.flows = [{ route: ["ft"], kind: "req", label: "read, 10:00", back: "res", bounce: true, rate: 0.3 }, { route: ["ft"], kind: "bad", label: "delete, 3 am", fail: 0.8, rate: 0.25 }]; return p; },
      },
      {
        short: "Worst case", chapter: "insight", title: "Ask the worst-case question",
        body: ["Do not scope an agent by asking what it needs to do its job: that answer always grows. Ask <b>what is the worst thing it could do if it got confused?</b>", "Then make that answer survivable. An agent that can read every database because it occasionally needs one is a single bad afternoon away from being the incident."],
        pair: [{ title: "What does it need?", text: "Always grows. One more edge case, one more permission.", tone: "red" }, { title: "What is the worst it could do?", text: "Design the permission so the answer is survivable.", tone: "green" }],
        changes: ["~ Databases it can read: 8 down to 1"],
        metrics: own,
        focus: ["fleet", "dbs", "tools"],
        scene: (p) => { p.ents.dbs = Object.assign({}, dbs, { fill: 1, tags: [{ text: "only the one it needs", tone: "green" }] });
          p.flows = [ask, { route: ["ft"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>static key</b> never expires, gets copied, works from anywhere and names a shared account.", "Give each <b>deployment</b> its own short-lived <b>certificate</b>, issued and replaced by the platform.", "Then the log names <b>one agent</b>, a stolen pass lasts hours, and revoking it stops one agent.", "<b>Least privilege</b>: a <b>condition</b> in CEL narrows a role to read-only tools in working hours.", "Scope by the <b>worst thing it could do</b> if confused, not by what it needs."],
        metrics: own,
        frame: "all",
        scene: (p) => { p.ents.platform = platform; p.ents.fleet = Object.assign({}, fleet, { fill: named(0) });
          p.ents.log = log; p.ents.tools = tools; p.ents.dbs = Object.assign({}, dbs, { fill: 1 });
          p.flows = [{ route: ["pf"], kind: "write", rate: 0.25 }, ask, write, { route: ["ft"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
    ],
  };
})();
