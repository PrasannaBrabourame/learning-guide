/* Walkthrough on the Perimeters tab: someone grants a support agent far too much. A principal access
   boundary still refuses the HR database, and a service perimeter still blocks a copy to an outside
   bucket. A forty-thousand-pound refund passes both, so semantic governance reads what is being asked.
   Last, zero-trust routing checks every hop inside the line, and each person's memory is kept apart. */
(window.WALKS = window.WALKS || {})["govern-perimeter"] = (function () {
  const sp = { type: "zone", x: -12, y: -12, w: 20, d: 20, tint: "teal", label: "Service perimeter", labelAt: "back" };
  const pab = { type: "zone", x: 0, y: -12, w: 8, d: 10, tint: "violet", label: "Principal access boundary", labelAt: "back" };
  const agent = { type: "block", x: -8, y: 2, s: 1.35, tint: "violet", label: "Support agent" };
  const policy = { type: "doc", x: -16, y: 4, s: 1.1, lines: 5, tint: "amber", label: "IAM policy" };
  const customers = { type: "db", x: 2, y: -6, s: 1.1, tint: "blue", label: "Customer records" };
  const refunds = { type: "block", x: 7, y: -8, s: 1.1, tint: "amber", glyph: "£", label: "Refunds" };
  const hr = { type: "db", x: -8, y: -8, s: 1.1, tint: "sand", label: "HR database" };
  const bucket = { type: "db", x: 12, y: 2, s: 1.1, tint: "rose", label: "Outside bucket" };
  const semantic = { type: "block", x: 4, y: 2, s: 1.1, tint: "green", glyph: "meaning", label: "Semantic governance" };
  const memory = { type: "cells", x: -8, y: -8, n: 4, cols: 2, s: 1.3, tint: "slate", label: "Agent memory",
    fill: [{ t: "blue" }, { t: "blue" }, { t: "amber" }, { t: "amber" }] };
  const asha = { type: "person", x: -8, y: 10, s: 1.15, tint: "blue", label: "Asha" };
  const ben = { type: "person", x: 0, y: 10, s: 1.15, tint: "amber", label: "Ben" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (e, tags) => Object.assign({}, e, { tags });
  const rr = (route, label) => Object.assign({ route, kind: "req", back: "res", bounce: true, rate: 0.25 }, label ? { label } : {});
  const both = { stopped: { v: "2 of 3", tone: "amber" }, ceil: "2" };
  const all3 = { stopped: { v: "3 of 3", tone: "green" }, ceil: "2" };
  return {
    title: "A grant that is wrong, and the two ceilings above it",
    summary: "Someone grants a support agent far too much. A principal access boundary still refuses the HR database, and a service perimeter still blocks a copy to an outside bucket. A forty-thousand-pound refund passes both, so semantic governance reads what is being asked. Zero-trust routing checks every hop inside the line, and each person's memory is kept apart.",
    plain: "permissions are set by people, and people get them wrong. So two limits sit above every permission and keep working when a grant is a mistake: one on where data may go, one on what an identity may ever reach. This walk breaks a permission on purpose and shows what each limit still stops, and what neither can see.",
    reallife: "A new starter is handed a master key by mistake. The safe still needs its own code, and nothing leaves the loading bay without a guard's check. Neither depends on the manager getting the key right.",
    startby: "Press Next to see the wrong grant. Then watch the two outlines appear, and the red packets stop at each one. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it"],
      ["permission", "something an identity is allowed to do, such as read a database"],
      ["role", "a named set of permissions, granted in one go"],
      ["IAM", "the permissions system: who and what may do which things"],
      ["IAM policy", "the written rules in that system, saying who may do what"],
      ["HR", "human resources: staff records, pay and the like"],
      ["identity", "who a program or person is, as far as the systems it calls can tell"],
      ["principal", "an identity: a person, a program or an agent"],
      ["resource", "anything an identity might use, such as a database or a bucket"],
      ["backstop", "a second limit that applies even when the first one is wrong"],
      ["ceiling", "a limit that sits above the permissions, which no grant can raise"],
      ["principal access boundary", "a backstop on which resources an identity can reach at all, whatever any policy says"],
      ["perimeter", "a boundary the traffic is not allowed to cross"],
      ["service perimeter", "a boundary around your services that blocks calls moving data outside it"],
      ["call", "a request from one system to another"],
      ["bucket", "a cloud store for files and data"],
      ["misconfigured", "set up wrongly"],
      ["well formed", "correctly shaped, with nothing malformed in it"],
      ["intent", "what a request is actually trying to achieve"],
      ["semantic governance", "a policy that understands meaning, so it can refuse a request that is allowed but against business policy"],
      ["business policy", "the company's own rules about what should happen, such as how large a refund may be"],
      ["deterministic", "the same input always gives the same output"],
      ["tool", "something the agent can call to act, such as issuing a refund"],
      ["zero-trust routing", "treating every request as untrusted until it is checked, wherever it comes from"],
      ["hop", "one step a request takes, from one system to the next"],
      ["authenticated", "proved to be who it says it is"],
      ["authorised", "allowed to do this particular thing"],
      ["hard shell, soft centre", "the old design: a strong outer wall, and trust for anything already inside it"],
      ["session", "one person's conversation with the agent"],
      ["session and memory isolation", "keeping what the agent remembers from one person's session out of reach of anyone else's"],
      ["shared state", "data that many sessions read and write in common"],
    ],
    metrics: [{ k: "stopped", label: "Wrong actions stopped" }, { k: "ceil", label: "Ceilings switched on" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a wrong action" }],
    goals: [
      { text: "What a principal access boundary stops", step: 2 },
      { text: "What a service perimeter stops", step: 3 },
      { text: "Why you want both ceilings", step: 4 },
      { text: "What neither ceiling can see, and what can", step: 6 },
      { text: "Why memory must be kept per person", step: 8 },
    ],
    steps: [
      {
        short: "Wrong grant", chapter: "problem", title: "Somebody grants far too much",
        body: ["Permissions are set by people, and people get them wrong. Someone granted the support agent a role far broader than it needed. The <b>IAM policy</b> is wrong, and nobody has noticed.", "The agent reads the customer record it needs. The same grant would also let it read the <b>HR database</b>, copy data out, and issue any refund."],
        metrics: { stopped: { v: "0 of 3", tone: "red" }, ceil: "0" },
        scene: {
          ents: { policy: T(policy, [{ text: "far too broad", tone: "red" }]), agent, customers, refunds, hr, bucket },
          links: { pa: L("policy", "agent", { style: "dashed" }), ac: L("agent", "customers"), ah: L("agent", "hr", { style: "red" }),
            cb: L("customers", "bucket", { style: "red" }), ar: L("agent", "refunds", { style: "red" }) },
          flows: [rr(["ac"], "a record it needs")],
        },
      },
      {
        short: "Ceiling 1", chapter: "solution", title: "A ceiling on what this identity may ever reach",
        body: ["Add a <b>principal access boundary</b>: a backstop on which resources this identity can reach at all, whatever any policy says.", "The agent tries to read the whole HR database. The grant allows it. The boundary <b>refuses</b> anyway, because HR is outside what this identity may ever reach."],
        changes: ["+ A principal access boundary around what the agent may reach", "~ Reading the HR database is refused"],
        metrics: { stopped: { v: "1 of 3", tone: "amber" }, ceil: "1" },
        focus: ["agent", "hr", "pab"],
        scene: (p) => {
          p.ents.pab = pab; p.ents.policy = policy;
          p.ents.hr = T(hr, [{ text: "outside the boundary: refused", tone: "green" }]);
          p.flows = [rr(["ac"]), { route: ["ah"], kind: "bad", label: "all of HR", fail: 0.55, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Ceiling 2", chapter: "solution", title: "A perimeter: data may not cross the line",
        body: ["Add a <b>service perimeter</b> around your services. It blocks any call that would move data outside it.", "The agent copies customer data to a bucket outside. It holds read and write permission, both genuinely. The perimeter <b>blocks the call</b> anyway."],
        changes: ["+ A service perimeter around your services", "~ The copy to the outside bucket is blocked"],
        metrics: both,
        focus: ["sp", "customers", "bucket"],
        scene: (p) => {
          p.ents.sp = sp; p.ents.hr = hr;
          p.ents.bucket = T(bucket, [{ text: "outside the perimeter", tone: "amber" }]);
          p.flows = [{ route: ["ah"], kind: "bad", fail: 0.55, rate: 0.25 }, { route: ["cb"], kind: "bad", label: "customer data", fail: 0.5, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Why two", chapter: "concept", title: "Two ceilings, two different blind spots",
        body: ["They fail in different directions. The perimeter stops data crossing the line, but not the agent reading the wrong thing inside it. The boundary limits what the identity touches, but not where the answer goes.", "Together they <b>cover each other</b>, and both keep working when a permission is wrong. That is the case they exist for."],
        table: { head: ["", "Service perimeter", "Principal access boundary"], rows: [["Saves you from", "data leaving, even by an identity allowed to read it", "a misconfigured IAM policy that grants too much"], ["Enforced at", "the network and service layer", "the identity layer"], ["Does not", "read content, or care what a request meant", "replace IAM: it is a limit on top"]] },
        changes: ["~ Both refusals at once, with the grant still wrong"],
        metrics: both,
        scene: (p) => {
          p.ents.bucket = bucket; p.ents.policy = T(policy, [{ text: "still wrong", tone: "red" }]);
          p.flows = [{ route: ["ah"], kind: "bad", fail: 0.55, rate: 0.25 }, { route: ["cb"], kind: "bad", fail: 0.5, rate: 0.25 }, rr(["ac"])];
          return p;
        },
      },
      {
        short: "Intent", chapter: "problem", title: "A refund that both ceilings allow",
        body: ["Now the agent issues a refund of <b>£40,000</b> to a valid account. The identity may issue refunds, the money never leaves the perimeter, and the request is well formed.", "Neither ceiling stops it, and both are working correctly. Perimeters and permissions <b>cannot see intent</b>."],
        changes: ["+ A £40,000 refund, allowed by every rule so far"],
        metrics: { stopped: { v: "2 of 3", tone: "red" }, ceil: "2" },
        focus: ["agent", "refunds", "customers"],
        scene: (p) => {
          p.ents.policy = policy;
          p.ents.refunds = T(refunds, [{ text: "allowed, yet against policy", tone: "red" }]);
          p.flows = [{ route: ["ar"], kind: "bad", label: "£40,000 refund", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Meaning", chapter: "solution", title: "Semantic governance reads what is being asked",
        body: ["Above both sits <b>semantic governance</b>: a policy that understands meaning. It can refuse a request that is authorised and well formed, yet against business policy.", "Every network rule permits this refund, and every permission allows it. Only something reading the meaning can tell. A <b>deterministic</b> check before the tool runs helps too."],
        changes: ["+ Semantic governance on the way to refunds", "~ The £40,000 refund is refused"],
        metrics: all3,
        focus: ["agent", "semantic", "refunds"],
        scene: (p) => {
          delete p.links.ar;
          p.ents.refunds = refunds;
          p.ents.semantic = T(semantic, [{ text: "reads the meaning: refused", tone: "green" }]);
          p.links.as = L("agent", "semantic"); p.links.sr = L("semantic", "refunds");
          p.flows = [{ route: ["as", "sr"], kind: "bad", label: "£40,000 refund", fail: 0.45, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Zero trust", chapter: "technique", title: "Being inside the line earns no trust",
        body: ["<b>Zero-trust routing</b>: nothing is trusted because of where it came from. An agent inside your network gets no more benefit of the doubt than one outside.", "Every hop is <b>authenticated and authorised</b> on its own terms. The old model, a hard shell with a soft centre, was never built for an agent that reads attacker-supplied text."],
        changes: ["~ Every hop inside the perimeter is checked on its own terms"],
        metrics: all3,
        focus: ["agent", "customers", "semantic"],
        scene: (p) => {
          p.ents.semantic = semantic;
          p.ents.agent = T(agent, [{ text: "inside, and still checked", tone: "green" }]);
          p.links.ac = L("agent", "customers", { label: "checked" }); p.links.as = L("agent", "semantic", { label: "checked" });
          p.flows = [rr(["ac"]), rr(["as", "sr"])];
          return p;
        },
      },
      {
        short: "Memory", chapter: "technique", title: "One person's memory, out of another's reach",
        body: ["An agent remembers. What it keeps from Asha's conversation must be <b>unreachable</b> from Ben's. That is <b>session and memory isolation</b>.", "It is easy to get wrong, because shared state is the natural way to build memory. The failure is quiet: an agent oddly well informed about someone else's account."],
        changes: ["- The HR database, the outside bucket and the IAM policy", "+ Two people, and the agent's memory kept per person", "~ Ben's session cannot read Asha's notes"],
        metrics: all3,
        focus: ["memory", "agent", "asha", "ben"],
        scene: (p) => {
          for (const k of ["hr", "bucket", "policy"]) delete p.ents[k];
          for (const k of ["ah", "cb", "pa"]) delete p.links[k];
          p.ents.agent = agent;
          p.links.ac = L("agent", "customers"); p.links.as = L("agent", "semantic");
          p.ents.memory = T(memory, [{ text: "one compartment per person", tone: "green" }]);
          p.ents.asha = asha; p.ents.ben = ben;
          p.links.xa = L("asha", "agent"); p.links.xb = L("ben", "agent"); p.links.am = L("agent", "memory");
          p.flows = [rr(["xb"], "Ben's question"), { route: ["am"], kind: "bad", label: "Asha's notes?", fail: 0.55, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: [
          "Permissions are set by people and will sometimes be wrong. <b>Ceilings</b> keep working when they are.",
          "A <b>principal access boundary</b> limits what an identity may ever reach.",
          "A <b>service perimeter</b> stops data crossing the line, even by an identity allowed to read it.",
          "Neither sees intent: <b>semantic governance</b> reads the meaning of a request.",
          "Check every hop, even inside, and keep each person's <b>memory</b> apart.",
        ],
        metrics: all3,
        frame: "all",
        scene: (p) => {
          p.ents.memory = memory;
          p.flows = [rr(["xa"]), rr(["ac"]), rr(["as", "sr"])];
          return p;
        },
      },
    ],
  };
})();
