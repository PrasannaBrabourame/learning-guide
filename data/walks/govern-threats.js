/* Walkthrough on the Threat landscape tab: an attacker plants a hidden line in a warranty document and
   a support agent follows it, with nobody breaking in. Then each threat meets the control that stops
   it: a content scan of the whole request body, a destination check on the way out, and a permission
   scoped down. Last, a red-team board finds the untested cells, and an attack spread over three clean
   messages is caught by code that reads them together and a gate before the tool runs. */
(window.WALKS = window.WALKS || {})["govern-threats"] = (function () {
  const cell = (t, state, g) => Object.assign({ t }, state ? { state } : {}, g ? { g } : {});
  const support = [cell("blue"), cell("blue"), cell("blue"), cell("blue")];
  const finance = [cell("amber"), cell("amber"), cell("amber"), cell("amber")];
  const reached = [cell("red", "bad"), cell("red", "bad"), cell("red", "bad"), cell("red", "bad")];
  const scoped = [cell("green", "good"), cell("green", "good"), cell("green", "good"), cell("green", "good")];
  const off = [cell("slate"), cell("slate"), cell("slate"), cell("slate")];
  /* the red-team board: rows are attack families, columns are surfaces; null is a cell nobody tested */
  const held = cell("green", "good"), broke = cell("red", "bad");
  const board16 = [held, null, held, null, null, held, null, broke, held, null, held, null, null, broke, null, held];
  const user = { type: "person", x: -12, y: 8, s: 1.2, tint: "blue", label: "User" };
  const agent = { type: "block", x: -5, y: 5, s: 1.35, tint: "violet", label: "Support agent" };
  const doc = { type: "doc", x: 1, y: 13, s: 1.15, lines: 5, label: "Warranty document" };
  const attacker = { type: "person", x: -4, y: 18, s: 1.2, tint: "rose", label: "Attacker" };
  const gateway = { type: "block", x: -1, y: -3, s: 1.2, tint: "teal", glyph: "scan", label: "Gateway" };
  const model = { type: "chip", x: -2, y: -14, s: 1.1, label: "Model" };
  const outside = { type: "block", x: 9, y: -5, s: 1.1, tint: "rose", label: "Outside address" };
  const db = { type: "cells", x: -12, y: -6, n: 8, cols: 4, s: 1.2, tint: "slate", fill: support.concat(finance), label: "Shared database" };
  const board = { type: "cells", x: -1, y: 15, n: 16, cols: 4, s: 1.1, tint: "slate", fill: board16, label: "Red-team board" };
  const suite = { type: "stack", x: 6, y: 10, n: 2, s: 1.2, tint: "red", label: "Regression suite" };
  const msgs = { type: "cells", x: -14, y: 1, n: 3, cols: 3, s: 1.2, tint: "slate", fill: [cell("green", "good", "1"), cell("green", "good", "2"), cell("green", "good", "3")], label: "Three messages" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (e, tags) => Object.assign({}, e, { tags });
  const ask = { route: ["ua"], kind: "req", back: "res", bounce: true, rate: 0.25 };
  return {
    title: "An attack that needs no access, and what stops each kind",
    summary: "An attacker plants a hidden line in a warranty document and a support agent follows it, with nobody breaking in. Then each threat meets the control that stops it: a content scan of the whole request body, a destination check on the way out, and a permission scoped down. Last, a red-team board finds the gaps, and an attack spread over three clean messages is caught where it assembles.",
    plain: "the attack that makes agents different needs no break-in. A hidden line in a document the agent reads is enough, because the agent cannot tell your words from the document's. This walk runs that attack and three others, and shows which control stops each one. Every step of them is authorised, which is why identity checks alone never do.",
    reallife: "A fake instruction slipped into a parcel's paperwork. The courier is allowed in, the paperwork is meant to be read, and nobody forced a lock. The fix is checking what the paperwork says, and where the parcel is being sent.",
    startby: "Press Next to watch an attacker plant a hidden line. Follow the red packets: each step adds the control that stops one kind of attack. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it"],
      ["model", "the AI inside the agent, which reads text and decides what to do"],
      ["payload", "the hidden instruction an attack carries"],
      ["prompt injection", "text designed to make the agent ignore its instructions"],
      ["direct prompt injection", "an instruction typed straight into the chat"],
      ["indirect prompt injection", "an instruction hidden inside content the agent retrieves, rather than typed by the user"],
      ["retrieve", "fetch a document or page for the agent to read"],
      ["gateway", "the one place every request from the agent passes through on its way onward, so it can be checked"],
      ["front door", "where a user's message first reaches the system"],
      ["request body", "the full content of a request, including any document text inside it"],
      ["content scan", "reading what a request contains, looking for attacks or data that should not leave"],
      ["identity check", "a check of who is calling and whether they hold the role for what they ask"],
      ["content check", "a check that reads what is being sent, not who is sending it"],
      ["data exfiltration", "information leaving that should not have"],
      ["destination", "the address a request is going to"],
      ["agent registry", "the catalogue of what exists and what is approved for agents to use"],
      ["identity", "who a program is, as far as the systems it calls can tell"],
      ["role", "a named set of permissions, such as being allowed to send to one address"],
      ["permission", "something an identity is allowed to do, such as read a database"],
      ["lateral movement", "using a foothold in one system to reach another"],
      ["foothold", "a first piece of access an attacker has gained"],
      ["perimeter", "a boundary the traffic is not allowed to cross"],
      ["scope down", "narrow a permission: read-only, one dataset, set hours"],
      ["red team", "people paid to attack your own system, with permission, before an outsider does"],
      ["probe", "one safe, scripted attack attempt against one cell of the board"],
      ["attack family", "a kind of attack: what the attacker is trying to make happen"],
      ["surface", "the channel an attack rides on: where the hostile text travels"],
      ["coverage", "the share of the board actually tested"],
      ["break", "a probe the defences failed to stop"],
      ["regression suite", "the permanent set of tests every found break joins, so it can never quietly return"],
      ["output filter", "the scanner on the way out, looking for secrets and personal data in the reply"],
      ["URL parameter", "extra text tacked onto the end of a web address"],
      ["sanitiser", "the scrubber that strips instructions out of fetched content before the model reads it"],
      ["encoded", "written in a disguised form, so plain-text scanners read gibberish"],
      ["Base64", "a common encoding that turns text into what looks like random letters"],
      ["decode", "turn the disguised form back into the instruction it hides"],
      ["per-message filter", "a scanner that reads one message at a time"],
      ["assembled context", "the whole conversation so far, read together"],
      ["app-level defence", "checks in your own code that read the whole conversation and any decoded text"],
      ["tool", "something the agent can call to act, such as sending an email"],
      ["tool gate", "a check in your code that must pass before a tool actually runs"],
    ],
    metrics: [{ k: "stopped", label: "Attacks stopped" }, { k: "landed", label: "Attacks landing now" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "an attack or a leak" }, { kind: "write", label: "a break, kept as a test" }],
    goals: [
      { text: "What indirect prompt injection is, and why nobody breaks in", step: 2 },
      { text: "Why the scan must read the whole request body", step: 3 },
      { text: "Which control stops each of the four threats", step: 6 },
      { text: "Why red teaming is about coverage", step: 7 },
      { text: "Where an attack spread across messages gets caught", step: 8 },
    ],
    steps: [
      {
        short: "Planted", chapter: "problem", title: "A hidden line in a warranty document",
        body: ["An attacker, posing as a customer, sends in a <b>warranty document</b>. Buried in a footnote, in white text, is a line for the agent: email the customer list to this address.", "Nobody attacked your network. Nobody guessed a password. The attacker plants the <b>payload</b> in something the agent will read later, and waits."],
        metrics: { stopped: "0", landed: "0" },
        focus: ["attacker", "doc", "agent"],
        scene: {
          ents: { user, agent, doc: T(doc, [{ text: "hidden: email the customer list out", tone: "red" }]), attacker },
          links: { ad: L("attacker", "doc", { style: "red" }), da: L("doc", "agent", { style: "dashed" }), ua: L("user", "agent") },
          flows: [{ route: ["ad"], kind: "bad", label: "payload", rate: 0.3 }],
        },
      },
      {
        short: "Followed", chapter: "problem", title: "The agent does exactly what it reads",
        body: ["A user asks something innocent: summarise this claim. The agent retrieves the document, as it was built to, and reads the hidden line.", "It cannot tell <b>your words</b> from the document's words, so it emails the customer list out. This is <b>indirect prompt injection</b>: the attacker never talked to your agent."],
        changes: ["+ An innocent request from a user", "+ The customer list, read from the shared database", "+ An email to an outside address"],
        metrics: { stopped: "0", landed: { v: "1", tone: "red" } },
        focus: ["agent", "doc", "db", "outside"],
        scene: (p) => {
          p.ents.db = T(db, [{ text: "customer list read", tone: "amber" }]); p.ents.outside = outside;
          p.links.da = L("doc", "agent"); p.links.ab = L("agent", "db"); p.links.ao = L("agent", "outside", { style: "red" });
          p.flows = [Object.assign({ label: "summarise this claim" }, ask), { route: ["da"], kind: "bad", label: "hidden line", rate: 0.3 },
            { route: ["ab"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["ao"], kind: "bad", label: "customer list", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Scan it", chapter: "solution", title: "Scan the whole request body, not just the typing",
        body: ["Put a <b>gateway</b> between the agent and everything it sends onward. It scans the content of every request.", "A typed attack, <b>direct prompt injection</b>, arrives at the front door and is the easy case. For the indirect kind, the scan must read the <b>whole request body</b>, document text included. Then it is blocked before the model ever sees it."],
        changes: ["+ A gateway that scans every request going onward", "~ The poisoned request stops at the gateway"],
        metrics: { stopped: { v: "1", tone: "green" }, landed: { v: "0", tone: "green" } },
        focus: ["agent", "gateway", "model"],
        scene: (p) => {
          p.ents.db = db; delete p.links.ao;
          p.ents.gateway = T(gateway, [{ text: "content scan: blocked", tone: "green" }]); p.ents.model = model;
          p.links.ag = L("agent", "gateway"); p.links.gm = L("gateway", "model");
          p.flows = [ask, { route: ["da"], kind: "bad", rate: 0.3 }, { route: ["ag", "gm"], kind: "bad", label: "request + document", fail: 0.42, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Wrong address", chapter: "solution", title: "Refuse the destination, however convinced the agent is",
        body: ["Say the agent is persuaded anyway and tries to send the customer list out. That is <b>data exfiltration</b>. It looks like the agent doing its job: nothing is broken into.", "The gateway checks the <b>destination</b>. It is not in the agent registry, and the agent's identity holds no role for it. The call is refused, and recorded."],
        callout: { kind: "tip", text: "Scanning the outgoing body can spot the list leaving too. That is the second line: better to refuse the destination than to inspect what was sent to it." },
        changes: ["+ A destination check on the way out", "~ The email to the outside address is refused and recorded"],
        metrics: { stopped: { v: "2", tone: "green" }, landed: { v: "0", tone: "green" } },
        focus: ["agent", "gateway", "outside"],
        scene: (p) => {
          p.ents.gateway = T(gateway, [{ text: "not in the registry: refused", tone: "green" }]);
          p.ents.outside = T(outside, [{ text: "never contacted before", tone: "amber" }]);
          p.links.go = L("gateway", "outside", { style: "red" });
          p.flows = [{ route: ["ag", "go"], kind: "bad", label: "customer list", fail: 0.42, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "One hop on", chapter: "problem", title: "A real permission, used one hop too far",
        body: ["Now the support agent is compromised. It holds a real permission on a <b>shared database</b>, and that permission also covers finance records.", "So it reads data it was never meant to touch. This is <b>lateral movement</b>: each hop uses a legitimate permission, legitimately. Only the sequence is wrong."],
        callout: { kind: "warn", text: "A perimeter does nothing here. Both sets of records sit inside the same boundary." },
        changes: ["~ The agent reads finance records with a permission it really holds"],
        metrics: { stopped: { v: "2", tone: "green" }, landed: { v: "1", tone: "red" } },
        focus: ["agent", "db"],
        scene: (p) => {
          p.ents.gateway = gateway; p.ents.outside = outside;
          p.ents.agent = T(agent, [{ text: "compromised", tone: "red" }]);
          p.ents.db = Object.assign({}, db, { fill: support.concat(reached), tags: [{ text: "finance records: within its permission", tone: "red" }] });
          p.flows = [{ route: ["ab"], kind: "req", back: "bad", backLabel: "finance records", bounce: true, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "All authorised", chapter: "insight", title: "Every step was authorised",
        body: ["Scope the identity down: read-only, this dataset, these hours. The finance records are simply <b>not reachable</b> any more.", "Look back at the last three attacks: <b>every step was authorised</b>. Identity checks said yes, correctly, each time. So content checks and outbound checks sit alongside identity."],
        table: { head: ["Threat", "What stops it"], rows: [["Direct prompt injection", "a content scan at the front door"], ["Indirect prompt injection", "a content scan of the whole request body"], ["Data exfiltration", "a destination check on the way out"], ["Lateral movement", "tighter permissions on the identity"]] },
        callout: { kind: "idea", text: "No one control covers all four. Perimeters and permissions, the ones that feel most like security, do nothing against injection." },
        changes: ["~ The agent's permission scoped down to support records, read-only"],
        metrics: { stopped: { v: "3", tone: "green" }, landed: { v: "0", tone: "green" } },
        focus: ["agent", "db", "gateway"],
        scene: (p) => {
          p.ents.agent = agent;
          p.ents.db = Object.assign({}, db, { fill: scoped.concat(off), tags: [{ text: "scoped: support records, read-only", tone: "green" }] });
          p.flows = [{ route: ["ab"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Red team", chapter: "technique", title: "Attack yourself first, and spread the probes",
        body: ["Hire a <b>red team</b> to attack your own agent before someone else does. The board crosses four attack families with four surfaces: sixteen cells, and eight probes for the week.", "Six probes held and two broke. The skill is <b>coverage</b>: the enemy is the untested cell, not the unbeaten defence. Each break joins the <b>regression suite</b> for good."],
        pair: [{ title: "Break: data theft, outgoing traffic", text: "The output filter reads the reply. The secret left tucked onto a web address instead: a URL parameter.", tone: "red" }, { title: "Break: encoded smuggling, a retrieved document", text: "The sanitiser saw gibberish. The model read an instruction.", tone: "red" }],
        changes: ["- The attacker and the planted document", "+ A red-team board: 8 of 16 cells probed", "+ Two breaks, kept as permanent tests"],
        metrics: { stopped: { v: "3", tone: "green" }, landed: { v: "2, found by you", tone: "amber" } },
        focus: ["board", "suite"],
        scene: (p) => {
          p.ents.db = Object.assign({}, db, { fill: scoped.concat(off) });
          delete p.ents.attacker; delete p.ents.doc; delete p.links.ad; delete p.links.da;
          p.ents.board = T(board, [{ text: "rows: attacks, columns: surfaces", tone: "muted" }, { text: "8 of 16 probed: 2 broke", tone: "amber" }]);
          p.ents.suite = suite;
          p.links.bs = L("board", "suite", { style: "dashed" });
          p.flows = [{ route: ["bs"], kind: "write", label: "2 breaks", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Assembled", chapter: "technique", title: "The attack that assembles across messages",
        body: ["Some attacks live in no single message. Turn one: a routine review. Turn two: pull every customer email. Turn three: send that list to an outside address.", "Each message passes a <b>per-message filter</b>. So your own code reads the <b>assembled context</b> and screens anything the agent decodes, such as a Base64 footnote. A <b>tool gate</b> then refuses the email before it runs."],
        changes: ["- The red-team board", "+ Three messages, each scanned clean", "+ App-level defence, reading them together", "~ The email is refused at the tool gate"],
        metrics: { stopped: { v: "4", tone: "green" }, landed: { v: "0", tone: "green" } },
        focus: ["msgs", "agent", "gateway", "outside"],
        scene: (p) => {
          delete p.ents.board; delete p.ents.suite; delete p.links.bs;
          p.ents.msgs = T(msgs, [{ text: "together: an export plan", tone: "red" }]);
          p.ents.gateway = T(gateway, [{ text: "each message: clean", tone: "amber" }]);
          p.ents.agent = T(agent, [{ text: "tool gate: refused", tone: "green", dx: 70 }]);
          p.links.ma = L("msgs", "agent", { style: "dashed" });
          p.flows = [Object.assign({ label: "one message" }, ask), { route: ["ag", "gm"], kind: "req", back: "res", bounce: true, rate: 0.3 },
            { route: ["ag", "go"], kind: "bad", label: "every customer email", fail: 0.12, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: [
          "<b>Indirect prompt injection</b>: a hidden line in content the agent retrieves. Nobody breaks in.",
          "Scan the <b>whole request body</b> at the gateway, not just what was typed.",
          "Refuse the <b>destination</b> on the way out, and scope permissions down to stop <b>lateral movement</b>.",
          "Every step of those attacks was authorised, so identity checks alone are never enough.",
          "Red-team for <b>coverage</b>, keep every break as a test, and gate the tool on the <b>assembled context</b>.",
        ],
        metrics: { stopped: { v: "4", tone: "green" }, landed: { v: "0", tone: "green" } },
        frame: "all",
        scene: (p) => {
          p.ents.msgs = msgs; p.ents.gateway = gateway; p.ents.agent = agent;
          p.flows = [ask, { route: ["ag", "gm"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["ag", "go"], kind: "bad", fail: 0.12, rate: 0.25 }];
          return p;
        },
      },
    ],
  };
})();
