/* Walkthrough on the publish tab: version 1.5, with a bug the tests missed, shipped four ways. Its numbers are the ship simulation's. */
(window.WALKS = window.WALKS || {})["devops-ship"] = (function () {
  const users = { type: "crowd", x: -18, y: 6, label: "Customers", tint: "sand", n: 4 };
  const door = { type: "block", x: -6, y: -2, label: "Front door", glyph: "door", tint: "teal", s: 0.85 };
  /* each set of servers is a rack, one slot per server: ok serves 1.4, bad has the bug, busy is restarting, off is idle */
  const lights = (spec) => spec.flatMap(([n, st]) => Array.from({ length: n }, () => st));
  const old = { type: "rack", x: 8, y: -12, n: 10, label: "On 1.4", tint: "blue", s: 0.75, lit: lights([[10, "ok"]]) };
  const nw = { type: "rack", x: 14, y: 6, n: 10, label: "On 1.5", tint: "orange", s: 0.75, lit: lights([[10, "bad"]]) };
  const alarm = { type: "block", x: 23, y: -4, label: "The alert", glyph: "watch", tint: "amber", s: 0.8 };
  /* how many customers met trouble, out of the worst case of 5,000 */
  const hit = (v, tone) => ({ type: "bar", x: -20, y: -8, v, max: 5000, ghost: true, w: 1.6, tint: tone, label: "Customers hit", tags: [{ text: v.toLocaleString("en-GB"), tone }] });
  /* the four ways side by side, same bug, same alert */
  const way = (x, y, label, v, tone, extra) => ({ type: "bar", x, y, v, max: 5000, ghost: true, w: 1.6, tint: tone, label, tags: [{ text: v.toLocaleString("en-GB"), tone }].concat(extra || []) });
  const ways = (notes) => ({ w1: way(5, 3, "All at once", 5000, "red", notes && notes[0]), w2: way(10, -2, "Rolling", 2400, "amber", notes && notes[1]), w3: way(15, -7, "Blue-green", 3000, "amber", notes && notes[2]), w4: way(20, -12, "Canary", 100, "green", notes && notes[3]) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const c = L("users", "door"), a = L("door", "old"), b = L("door", "nw"), w1 = L("old", "alarm", { style: "dashed" }), w2 = L("nw", "alarm", { style: "dashed" });
  return {
    title: "Shipping 1.5: four ways to put a version in front of customers",
    summary: "Version 1.5 of the shop has a bug the tests missed. Ship it all at once, rolling, blue-green and as a canary, and count how many customers meet the bug each way.",
    plain: "the package is tested and on the shelf. The question is how to swap it in for the old one while customers are using the shop. This walk ships one version four ways: all at once, a few servers at a time, a second set with a switch, one server first. The version has a bug the tests missed. So each way shows what it really buys: how many customers meet a mistake, and how fast you can take it back.",
    reallife: "A bakery chain launching a new loaf with a fault nobody has spotted. Put it in every branch on the same morning and every customer gets it. Go branch by branch and it spreads until someone complains. Sell it in one branch first, read the complaints book, and only that branch's customers ever taste it.",
    startby: "Press Next to ship version 1.5 four ways. Each slot on a rack is one server, and the bar counts the customers who hit trouble. Arrow keys work too.",
    terms: [
      ["version", "the number on a package, such as 1.5, so everyone means the same one"],
      ["server", "one computer running a copy of the shop"],
      ["front door", "the part that shares arriving customers out across the servers; engineers call it a load balancer"],
      ["error page", "what a customer sees when no server can answer"],
      ["health check", "a small automatic test a server must pass before customers are sent to it"],
      ["alert", "an alarm that fires when a number, such as the share of failed payments, crosses a line"],
      ["rolling", "swapping servers to the new version a few at a time"],
      ["blue-green", "two full sets of servers, the old one (blue) and the new one (green), with a switch between them"],
      ["canary", "the first server to get a new version, with a small share of customers; named after the bird miners carried to warn them of gas"],
      ["feature flag", "an on-off switch inside the software, so code can be on the servers but hidden from customers"],
      ["deployment", "putting a version of the software onto the servers"],
    ],
    metrics: [{ k: "hit", label: "Customers hit trouble" }, { k: "mins", label: "Minutes of trouble" }, { k: "extra", label: "Extra servers" }, { k: "back", label: "The way back" }],
    legend: [{ kind: "req", label: "customers served by 1.4" }, { kind: "bad", label: "customers meeting trouble" }, { kind: "ping", label: "numbers reaching the alert" }],
    goals: [
      { text: "Why all at once hurts even when nothing is wrong", step: 1 },
      { text: "How rolling limits the spread", step: 3 },
      { text: "What blue-green and a canary each buy", step: 5 },
      { text: "Why deploying is not the same as releasing", step: 7 },
    ],
    steps: [
      {
        short: "All at once", chapter: "problem", title: "All at once: stop, swap, start",
        body: ["Version 1.5 of the shop is ready. Ten servers, about a thousand customers a minute. The simplest way to ship it: <b>stop all ten, swap the version, start them again</b>.", "For that minute nobody is answering. A thousand customers get an error page, and there was nothing wrong with 1.5."],
        metrics: { hit: { v: "1,000", tone: "amber" }, mins: 1, extra: 0, back: "another outage" },
        focus: ["users", "door", "old", "hit"],
        scene: { ents: { users, door, old: tag(Object.assign({}, old, { label: "All ten", lit: lights([[10, "busy"]]) }), "restarting", "amber"), hit: hit(1000, "amber") }, links: { c, a: L("door", "old", { style: "red" }) }, flows: [{ route: ["c", "a"], kind: "bad", rate: 0.7, fail: true }] },
      },
      {
        short: "With a bug", chapter: "problem", title: "All at once, and 1.5 has a bug",
        body: ["Now suppose <b>1.5 breaks checkout</b> and the tests missed it. A minute of error pages going in. Three minutes of broken checkout for every customer, until failed payments trip the alert. Another minute of error pages putting 1.4 back.", "Five thousand customers hit trouble in five minutes."],
        callout: { kind: "warn", text: "With all at once, the only way back is the way you came: stop everything again." },
        table: { head: ["Minute", "Every customer sees"], rows: [["1", "error pages, going in"], ["2 to 4", "a broken checkout"], ["5", "error pages, going back"]] },
        changes: ["~ 1.5 breaks checkout", "~ Everyone gets it at once"],
        metrics: { hit: { v: "5,000", tone: "red" }, mins: { v: 5, tone: "red" }, extra: 0, back: "another outage" },
        focus: ["door", "nw", "alarm", "hit"],
        scene: { ents: { users, door, nw: tag(Object.assign({}, nw, { label: "All ten" }), "checkout broken", "red"), alarm: tag(alarm, "fires after 3 min", "amber"), hit: hit(5000, "red") }, links: { c, b: L("door", "nw", { style: "red" }), w2 }, flows: [{ route: ["c", "b"], kind: "bad", rate: 0.7 }, { route: ["w2"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Rolling", chapter: "technique", title: "Rolling: two at a time",
        body: ["Rolling starts <b>two extra servers</b> on 1.5 and waits for them to pass a <b>health check</b>. Then they take customers, two old servers are stopped, and it repeats. Nobody sees an error page, and a version that will not start never gets a customer.", "This bug passes the health check, so it spreads two servers a minute. The alert fires with six in ten on 1.5, and going back takes as long as going forward: 2,400 customers, six minutes."],
        changes: ["+ Two servers at a time, checked first", "~ The bug reaches six servers in ten"],
        metrics: { hit: { v: "2,400", tone: "amber" }, mins: 6, extra: 2, back: "3 minutes" },
        focus: ["old", "nw", "alarm", "hit"],
        scene: { ents: { users, door, old: tag(Object.assign({}, old, { lit: lights([[4, "ok"], [6, "off"]]) }), "4 servers", "green"), nw: tag(Object.assign({}, nw, { lit: lights([[6, "bad"], [4, "off"]]) }), "6 servers · bug", "red"), alarm: tag(alarm, "fires after 3 min", "amber"), hit: hit(2400, "amber") }, links: { c, a, b: L("door", "nw", { style: "red" }), w1, w2 }, flows: [{ route: ["c", "a"], rate: 0.35 }, { route: ["c", "b"], kind: "bad", rate: 0.5 }, { route: ["w2"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Blue-green", chapter: "technique", title: "Blue-green: a second full set, and a switch",
        body: ["Start <b>ten new servers</b> on 1.5 beside the ten old ones, and check them while they take no customers. Then <b>point the front door at the new set</b> in one move. If it is wrong, point it back: seconds.", "The bug still reaches everyone, because the switch moves everyone at once. But only for the three minutes until the alert: 3,000 customers. The price is double the servers while both sets run."],
        changes: ["+ A second full set of ten", "+ One switch at the front door"],
        metrics: { hit: { v: "3,000", tone: "amber" }, mins: 3, extra: { v: 10, tone: "amber" }, back: { v: "seconds", tone: "green" } },
        focus: ["door", "old", "nw", "hit"],
        scene: { ents: { users, door: tag(door, "the switch", "blue"), old: tag(Object.assign({}, old, { label: "Blue set", lit: lights([[10, "off"]]) }), "10 servers · idle", "muted"), nw: tag(Object.assign({}, nw, { label: "Green set" }), "10 servers · bug", "red"), alarm, hit: hit(3000, "amber") }, links: { c, a: L("door", "old", { style: "dashed" }), b: L("door", "nw", { style: "red" }), w2 }, flows: [{ route: ["c", "b"], kind: "bad", rate: 0.7 }, { route: ["w2"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Canary", chapter: "technique", title: "Canary: a few customers first",
        body: ["Start one extra server on 1.5, <b>the canary</b>, and send it <b>5 customers in every 100</b>. Put its failures on a chart beside the other ten servers.", "With the checkout bug the gap is plain within two minutes, sooner than a general alert, because the two groups sit side by side. The canary is taken out. A hundred customers met the bug, not thousands."],
        callout: { kind: "idea", text: "A canary does not find the bug for you. It decides how few customers find it." },
        changes: ["+ One extra server, 5 customers in 100", "+ Its numbers compared with the rest"],
        metrics: { hit: { v: "100", tone: "green" }, mins: { v: 2, tone: "green" }, extra: 1, back: { v: "seconds", tone: "green" } },
        focus: ["old", "nw", "alarm", "hit"],
        scene: { ents: { users, door, old: tag(old, "10 servers · 95 in 100", "green"), nw: tag(Object.assign({}, nw, { label: "The canary", n: 1, lit: ["bad"] }), "1 server · 5 in 100", "amber"), alarm: tag(Object.assign({}, alarm, { label: "Side by side" }), "gap seen in 2 min", "amber"), hit: hit(100, "green") }, links: { c, a, b, w1, w2 }, flows: [{ route: ["c", "a"], rate: 0.7 }, { route: ["c", "b"], kind: "bad", rate: 0.12 }, { route: ["w1"], kind: "ping", rate: 0.3 }, { route: ["w2"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Compare", chapter: "insight", title: "Same bug, same alert, four outcomes",
        body: ["All at once exposes everyone and has no way back but another outage. Rolling limits <b>how far</b> the bug spreads. Blue-green makes the way back <b>instant</b>. A canary limits <b>who meets the bug</b> at all.", "None of them found the bug. Each decided how many customers found it for you, and what that protection costs in servers and time."],
        table: { head: ["Way", "Customers hit", "Way back"], rows: [["All at once", "5,000", "another outage"], ["Rolling", "2,400", "3 minutes"], ["Blue-green", "3,000", "seconds"], ["Canary", "100", "seconds"]] },
        metrics: { hit: "100 to 5,000", mins: "2 to 6", extra: "0 to 10", back: "seconds to minutes" },
        focus: ["w1", "w2", "w3", "w4"],
        scene: { ents: Object.assign({ users, door }, ways()), links: { c }, flows: [{ route: ["c"], rate: 0.6 }] },
      },
      {
        short: "The flag", chapter: "technique", title: "Deploying is not releasing: the flag",
        body: ["A fifth way moves no servers. Ship the new checkout inside 1.5 but switched off, behind a <b>feature flag</b>. Turn it on for the team, then for 5 customers in 100, then for everyone.", "Turning it off again takes seconds and needs no deployment. Deploying moves code; releasing lets customers see it."],
        pair: [{ title: "Deploying", text: "moves the new code onto the servers", tone: "blue" }, { title: "Releasing", text: "lets customers see it, a few or all", tone: "green" }],
        changes: ["+ A switch inside the software"],
        metrics: { hit: "who you choose", mins: "seconds", extra: 0, back: { v: "flip the flag", tone: "green" } },
        focus: ["users", "door", "nw", "flag"],
        scene: { ents: { users, door, nw: tag(Object.assign({}, nw, { label: "All ten on 1.5", lit: lights([[10, "ok"]]) }), "new checkout: off", "muted"), flag: { type: "block", x: 20, y: 12, label: "Feature flag", glyph: "off", tint: "amber", s: 0.6 }, alarm }, links: { c, b, w2, f: L("flag", "nw", { style: "dashed" }) }, flows: [{ route: ["c", "b"], rate: 0.6 }] },
      },
      {
        short: "Choose", chapter: "solution", title: "Pick by what a mistake costs",
        body: ["The shop's ordinary weekly release goes out <b>rolling</b>. A switch to a new card-payment company goes <b>blue-green</b>, or behind a flag. A rewritten search page gets a <b>canary</b>.", "Nobody uses all at once on anything customers are watching."],
        table: { head: ["Release", "Goes out"], rows: [["The weekly one", "rolling"], ["New card-payment company", "blue-green, or a flag"], ["Rewritten search page", "a canary"], ["Anything customers watch", "never all at once"]] },
        metrics: { hit: "100 to 5,000", mins: "2 to 6", extra: "0 to 10", back: "seconds to minutes" },
        focus: ["w1", "w2", "w3", "w4"],
        scene: { ents: Object.assign({ users, door }, ways([{ text: "never on live", tone: "red" }, { text: "everyday", tone: "blue" }, { text: "must undo fast", tone: "blue" }, { text: "unsure", tone: "blue" }])), links: { c }, flows: [{ route: ["c"], rate: 0.6 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>All at once</b>: an outage on every release, and everyone meets a bad version.", "<b>Rolling</b>: a few servers at a time, each checked first; the everyday default.", "<b>Blue-green</b>: a second full set and one switch; an instant way back, at double the servers.", "A <b>canary</b>: a few customers first, compared with the rest.", "A <b>feature flag</b> separates deploying code from releasing it."],
        callout: { kind: "next", text: "The simulation below runs the same four ways with a version that is fine and one that will not start at all." },
        metrics: { hit: "100 to 5,000", mins: "2 to 6", extra: "0 to 10", back: "seconds to minutes" },
        frame: "all",
        scene: { ents: Object.assign({ users, door }, ways()), links: { c }, flows: [{ route: ["c"], rate: 0.6 }] },
      },
    ],
    page: "devops", pane: "dship",
  };
})();
