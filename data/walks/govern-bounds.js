/* Walkthrough on the Boundaries & controls tab: a claims agent collects four capabilities because each
   edge case adds one, and a single persuasive prompt gets all four. Splitting it into three agents
   halves what one compromise gets, and the notification agent cannot refund because it never could.
   The four controls are ranked by how solid they are, and a before-tool check in plain code refuses a
   forty-thousand-pound refund however convinced the model is. */
(window.WALKS = window.WALKS || {})["govern-bounds"] = (function () {
  const agent = { type: "block", x: 0, y: 0, s: 1.4, tint: "violet", label: "Claims agent" };
  const records = { type: "db", x: -18, y: 2, s: 1.1, tint: "blue", label: "Customer records" };
  const refunds = { type: "block", x: -13, y: -13, s: 1.1, tint: "amber", glyph: "£", label: "Refunds" };
  const email = { type: "block", x: -4, y: -14, s: 1.1, tint: "sand", glyph: "@", label: "Customer email" };
  const orders = { type: "db", x: 8, y: -16, s: 1.1, tint: "teal", label: "Order status" };
  const lookup = { type: "block", x: -7, y: 7, s: 1.15, tint: "blue", label: "Lookup agent" };
  const payer = { type: "block", x: 0, y: 0, s: 1.15, tint: "amber", label: "Refund agent" };
  const notify = { type: "block", x: 8, y: -4, s: 1.15, tint: "teal", label: "Notification agent" };
  const check = { type: "block", x: -10.5, y: -2.5, s: 1, tint: "green", glyph: "if", label: "Before-tool check" };
  const attacker = { type: "person", x: 3, y: 11, s: 1.2, tint: "rose", label: "Attacker" };
  const tally = { type: "stack", x: -6, y: 16, n: 4, max: 4, s: 1.2, tint: "red", label: "One compromise gets" };
  const controls = { type: "layers", x: 1, y: 21, s: 0.9, label: "Four controls", items: [
    { text: "model scope: requested", tint: "rose" }, { text: "human in the loop: enforced", tint: "amber" },
    { text: "network perimeter: enforced", tint: "teal" }, { text: "agent capability: enforced", tint: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (e, tags) => Object.assign({}, e, { tags });
  const rr = (link) => ({ route: [link], kind: "req", back: "res", bounce: true, rate: 0.25 });
  const split = { worst: { v: "2 of 4", tone: "green" }, agents: "3", limit: { v: "any amount", tone: "red" } };
  const gated = { worst: { v: "2 of 4", tone: "green" }, agents: "3", limit: { v: "£500", tone: "green" } };
  return {
    title: "One claims agent, the worst it could do, and how to shrink it",
    summary: "A claims agent collects four capabilities because every edge case adds one, and a single persuasive prompt gets all four. Split into three agents, one compromise gets two, and the notification agent cannot refund because it never could. The four controls are ranked by how solid they are, and a check in plain code refuses a forty-thousand-pound refund however convinced the model is.",
    plain: "the usual way to scope an agent is to ask what it needs, and that list only grows. The safer question is the worst thing it could do if it got confused. This walk splits one agent into three to shrink that answer, ranks four controls by how hard they are to argue with, and adds a check in plain code that no text can talk round.",
    reallife: "A shop where one cashier can open the till, approve refunds and sign for deliveries. A con artist only has to fool one person. Give each job to a different person, and set the till to refuse any refund over a limit without a manager's key.",
    startby: "Press Next and watch the claims agent's links: each one is a capability. Then watch the pile of what one compromise gets shrink, and the red packets stop at the check. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it"],
      ["model", "the AI inside the agent, which reads text and decides what to do"],
      ["scope", "decide how far an agent's permissions reach"],
      ["permission", "something an agent is allowed to do, such as read customer records"],
      ["edge case", "an unusual situation the agent was not first built for"],
      ["capability", "something the agent is actually able to do; all of them together are its capabilities"],
      ["compromise", "an attacker gaining control of something"],
      ["worst case", "the most damage the agent could do if it got confused or persuaded"],
      ["regulator", "the official body that can investigate and fine a company"],
      ["capability control", "an ability the agent was never given, so there is nothing to argue with"],
      ["network perimeter", "a boundary the traffic cannot cross, enforced by the network"],
      ["human in the loop", "a person approving before the action happens"],
      ["model scope", "an instruction in the system prompt saying what not to do"],
      ["system prompt", "the standing instructions the model is given"],
      ["enforced", "made to hold by code or infrastructure, whatever the model believes"],
      ["requested", "asked of the model in words, which it may not follow"],
      ["tool", "something the agent can call to act, such as issuing a refund"],
      ["tool call", "the moment the agent asks a tool to act"],
      ["callback", "a piece of your own code that runs at a set moment, here just before a tool call"],
      ["before-tool check", "a callback that runs before every tool call and can refuse it"],
      ["arguments", "the values the model filled in for a tool call, such as the refund amount"],
      ["order id", "the reference code of an order, which has a fixed format"],
      ["deterministic", "the same input always gets the same answer"],
      ["if statement", "a line of code that does one thing or another depending on a test"],
      ["checkable shape", "a rule a value can be tested against: a limit, a format, a range or a list"],
      ["validation", "checking that a value has the right shape before using it"],
    ],
    metrics: [{ k: "worst", label: "What one compromise gets" }, { k: "agents", label: "Agents" }, { k: "limit", label: "Largest refund without a human" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "an attack, or a refused call" }],
    goals: [
      { text: "Why asking what the agent needs is the wrong question", step: 1 },
      { text: "How splitting an agent shrinks the worst case", step: 3 },
      { text: "Which controls are enforced, and which are only requested", step: 5 },
      { text: "What a check in plain code does that a prompt cannot", step: 7 },
      { text: "Where checks in plain code belong", step: 8 },
    ],
    steps: [
      {
        short: "What it needs", chapter: "problem", title: "Ask what it needs, and the answer only grows",
        body: ["The usual question when scoping an agent: <b>what does it need?</b> Every edge case adds one more permission. Nobody ever removes one.", "After six months, this <b>claims agent</b> can read customer records, issue refunds, email customers and update order status."],
        metrics: { worst: "4 of 4", agents: "1", limit: "any amount" },
        scene: {
          ents: { agent: T(agent, [{ text: "one more permission per edge case", tone: "amber" }]), records, refunds, email, orders },
          links: { ar: L("agent", "records"), af: L("agent", "refunds"), ae: L("agent", "email"), ao: L("agent", "orders") },
          flows: [rr("ar"), rr("af"), rr("ae"), rr("ao")],
        },
      },
      {
        short: "Worst case", chapter: "problem", title: "Ask instead: what is the worst it could do?",
        body: ["The agent will sometimes be wrong, and sometimes be persuaded. Both are <b>certainties</b>. So ask: what is the worst thing it could do if it got confused?", "Here, one compromise gets <b>all four</b>, in one go, with one prompt. Whether that costs an apology or a regulator was decided in advance, by how much you gave it."],
        changes: ["+ An attacker with one persuasive prompt", "+ A pile of what one compromise gets: all four"],
        metrics: { worst: { v: "4 of 4", tone: "red" }, agents: "1", limit: { v: "any amount", tone: "red" } },
        scene: (p) => {
          p.ents.agent = T(agent, [{ text: "persuaded", tone: "red" }]);
          p.ents.attacker = attacker; p.ents.tally = tally;
          p.links.at = L("attacker", "agent", { style: "red" });
          for (const k of ["ar", "af", "ae", "ao"]) p.links[k].style = "red";
          p.flows = [{ route: ["at"], kind: "bad", label: "one prompt", rate: 0.3 }].concat(["ar", "af", "ae", "ao"].map((k) => ({ route: [k], kind: "bad", rate: 0.3 })));
          return p;
        },
      },
      {
        short: "Split", chapter: "solution", title: "Three agents, one job each",
        body: ["Split the same four capabilities across three agents: a <b>lookup agent</b>, a <b>refund agent</b>, and a <b>notification agent</b> that emails customers and updates orders.", "Each has one job and one narrow permission. Now the worst a single compromise gets is two."],
        changes: ["- The one claims agent", "+ Three agents, one job each", "~ One compromise now gets two of the four"],
        metrics: split,
        scene: (p) => {
          for (const k of ["agent"]) delete p.ents[k];
          for (const k of ["ar", "af", "ae", "ao", "at"]) delete p.links[k];
          p.ents.lookup = lookup; p.ents.payer = payer; p.ents.notify = T(notify, [{ text: "persuaded", tone: "red" }]);
          p.ents.tally = Object.assign({}, tally, { n: 2 });
          p.links.lr = L("lookup", "records"); p.links.pf = L("payer", "refunds");
          p.links.ne = L("notify", "email", { style: "red" }); p.links.no = L("notify", "orders", { style: "red" });
          p.links.an = L("attacker", "notify", { style: "red" });
          p.flows = [{ route: ["an"], kind: "bad", label: "one prompt", rate: 0.3 }, { route: ["ne"], kind: "bad", rate: 0.3 }, { route: ["no"], kind: "bad", rate: 0.3 }, rr("lr"), rr("pf")];
          return p;
        },
      },
      {
        short: "Never able", chapter: "insight", title: "The notification agent cannot refund. It never could.",
        body: ["Talk the notification agent into anything you like. Ask it for a refund: it cannot issue one, because it was <b>never given the ability</b>.", "That is a <b>capability control</b>. There is no permission to argue with, so no argument works."],
        callout: { kind: "idea", text: "A capability the agent does not have is the strongest control you own." },
        changes: ["+ A refund attempt from the notification agent, with no way through"],
        metrics: split,
        focus: ["attacker", "notify", "refunds"],
        scene: (p) => {
          p.ents.notify = T(notify, [{ text: "no refund ability at all", tone: "green" }]);
          p.links.nr = L("notify", "refunds", { style: "off" });
          p.flows = [{ route: ["an"], kind: "bad", label: "issue a refund", rate: 0.3 }, { route: ["nr"], kind: "bad", label: "refund", fail: 0.3, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Four controls", chapter: "concept", title: "Three controls enforced, one only requested",
        body: ["Not all controls are equally solid. A network perimeter, a missing capability and a human approval are <b>enforced</b>: the agent cannot be talked out of them.", "<b>Model scope</b> is words in the system prompt, such as never touch the shipping system. It is only <b>requested</b>, and competes with every other instruction the model reads, including any in a document."],
        table: { head: ["Control", "Can the agent be talked out of it?"], rows: [["Network perimeter", "no: the packet does not leave"], ["Agent capability", "no: it cannot call what it does not have"], ["Human in the loop", "no, but only where a person can realistically be asked"], ["Model scope", "yes: it is one instruction among many"]] },
        callout: { kind: "tip", text: "If it must not happen, remove the capability. If it merely should not, an instruction is a cheap way to say so." },
        changes: ["- The attacker", "+ The four controls, the most solid at the base"],
        metrics: split,
        focus: ["controls", "tally", "lookup", "payer"],
        scene: (p) => {
          delete p.ents.attacker; delete p.links.an; delete p.links.nr;
          p.ents.notify = notify; p.ents.controls = controls;
          for (const k of ["ne", "no"]) delete p.links[k].style;
          p.flows = [rr("lr"), rr("pf"), rr("ne"), rr("no")];
          return p;
        },
      },
      {
        short: "Before the tool", chapter: "technique", title: "A check in plain code, before every tool call",
        body: ["One more control sits between the model and the tool: a <b>callback</b> that runs before every tool call. It is ordinary code, not a prompt.", "It reads the <b>arguments</b> the model filled in. A refund over £500? Refused: it needs a human. An order id in the wrong format? Refused."],
        table: { head: ["The check sees", "It answers"], rows: [["an amount over 500", "over the automatic limit, needs a human"], ["a malformed order id", "refused"], ["anything else", "carry on"]] },
        changes: ["+ A before-tool check between the refund agent and refunds", "~ A £40,000 refund is refused"],
        metrics: gated,
        focus: ["payer", "check", "refunds"],
        scene: (p) => {
          delete p.links.pf;
          p.ents.check = T(check, [{ text: "over the limit: needs a human", tone: "green" }]);
          p.links.pc = L("payer", "check"); p.links.cr = L("check", "refunds");
          p.flows = [{ route: ["pc", "cr"], kind: "bad", label: "£40,000", fail: 0.45, rate: 0.3 }, rr("lr"), rr("ne")];
          return p;
        },
      },
      {
        short: "No arguing", chapter: "insight", title: "However convinced the agent is",
        body: ["The agent may be sure this refund should be <b>forty thousand pounds</b>. The function compares a number to a number, and declines.", "It is <b>deterministic</b>: the same input always gets the same answer. It runs apart from the model's reasoning, so no clever text in a document changes what an if statement does."],
        changes: ["~ The refund agent is convinced", "~ The same £40,000, refused again", "+ A £120 refund, through"],
        metrics: gated,
        focus: ["payer", "check", "refunds"],
        scene: (p) => {
          p.ents.payer = T(payer, [{ text: "convinced: £40,000", tone: "red" }]);
          p.flows = [{ route: ["pc", "cr"], kind: "bad", label: "£40,000", fail: 0.45, rate: 0.25 }, { route: ["pc", "cr"], kind: "req", label: "£120", back: "res", bounce: true, rate: 0.2 }];
          return p;
        },
      },
      {
        short: "Shapes", chapter: "technique", title: "Use it wherever the answer has a checkable shape",
        body: ["Put such checks on anything with a <b>checkable shape</b>: amounts within a limit, identifiers matching a format, dates in a plausible range, destinations on a list.", "That is a <b>validation</b> problem, and validation problems should never be handed to a model."],
        table: { head: ["Shape", "Checked in code"], rows: [["An amount", "within a limit"], ["An identifier", "matches a format"], ["A date", "in a plausible range"], ["A destination", "on a list"]] },
        changes: ["~ The check now tests every shape it can", "+ An order id in the wrong format, refused"],
        metrics: gated,
        focus: ["payer", "check", "refunds"],
        scene: (p) => {
          p.ents.payer = payer;
          p.ents.check = T(check, [{ text: "amounts, ids, dates, destinations", tone: "green" }]);
          p.flows = [{ route: ["pc", "cr"], kind: "bad", label: "order id: wrong format", fail: 0.45, rate: 0.25 }, { route: ["pc", "cr"], kind: "req", label: "£120", back: "res", bounce: true, rate: 0.2 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: [
          "Do not scope by <b>what it needs</b>: that list only grows.",
          "Scope by the <b>worst thing it could do</b> if confused, and make that survivable.",
          "Split one agent into several: one compromise then gets <b>two</b>, not four.",
          "Perimeter, capability and human approval are <b>enforced</b>. Model scope is only requested.",
          "A <b>before-tool check</b> in plain code refuses wrong-shaped arguments, however convinced the model is.",
        ],
        metrics: gated,
        frame: "all",
        scene: (p) => {
          p.ents.check = check;
          p.flows = [{ route: ["pc", "cr"], kind: "bad", fail: 0.45, rate: 0.2 }, rr("lr"), rr("ne"), rr("no")];
          return p;
        },
      },
    ],
  };
})();
