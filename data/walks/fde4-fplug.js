/* Walkthrough on day four's Plug it in tab: a company portal that calls the app's API, a federated connector
   the portal cannot authorise, the five parts and eleven steps of the authorisation flow, the two calls that
   finish it, a tool server registered by URL, and the takeaway-or-kitchen choice. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde4-fplug"] = (function () {
  const K = 0.85, at = (sx, sy) => ({ x: K * (sy + sx / 2), y: K * (sy - sx / 2) }); /* place by screen position: across, down */
  const zone = (cx, label) => ({ type: "zone", x: cx - 5, y: -5, w: 10, d: 10, label, labelAt: "back" }); /* three plots in a row */
  const zYou = Object.assign(zone(-11, "Your domain"), { tint: "sand", labelAt: "front" });
  const zPro = Object.assign(zone(0, "The provider"), { tint: "blue", labelAt: "right" });
  const zThird = Object.assign(zone(11, "The third party"), { tint: "rose", labelAt: "front" });
  const staff = Object.assign({ type: "person", label: "Staff member", tint: "sand", s: 1.3 }, at(-22, -6));
  const portal = Object.assign({ type: "device", label: "Your portal", screen: "orange", s: 1.0 }, at(-14.5, -7));
  const back = Object.assign({ type: "block", label: "Your backend", glyph: "BACK", tint: "sand", s: 1.0 }, at(-8, -6));
  const api = Object.assign({ type: "block", label: "Enterprise API", glyph: "API", tint: "blue", s: 1.15 }, at(-1, -2.5));
  const hand = Object.assign({ type: "doc", lines: 3, s: 1.2, label: "Redirect handler page", tint: "paper" }, at(1.5, 4.5));
  const toks = Object.assign({ type: "db", label: "Token store", tint: "violet", s: 0.95 }, at(5.5, -2.5));
  const auth = Object.assign({ type: "block", label: "Tracker's sign-in", glyph: "AUTH", tint: "rose", s: 1.05 }, at(10, 6));
  const tracker = Object.assign({ type: "db", label: "Ticket tracker", tint: "rose", s: 1.05 }, at(17.5, 8));
  const tool = Object.assign({ type: "block", label: "Your own tool server", glyph: "TOOL", tint: "teal", s: 1.1 }, at(-11, 6));
  const legacy = Object.assign({ type: "db", label: "Legacy database", tint: "slate", s: 1.0 }, at(-19, 9));
  const form = Object.assign({ type: "doc", lines: 6, s: 1.3, label: "Registration form", tint: "paper" }, at(-3, 10));
  const ready = Object.assign({ type: "block", label: "Ready-made connector", glyph: "LINK", tint: "blue", s: 0.95 }, at(11, -5));
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const ask = { route: ["p", "b"], kind: "req", label: "question", rate: 0.3 };
  const stream = { route: ["p", "b"], kind: "req", back: "res", backLabel: "streamed answer", bounce: true, rate: 0.45 };
  return {
    title: "Plug it in: the app inside your own portal, and connectors of your own",
    summary: "Staff want the assistant inside the portal they already use. Watch the portal call the app's API, hit a connector it cannot authorise, then pass a sign-in through five parts and eleven steps, finish it with two calls, and choose between a ready-made connector and your own tool server.",
    plain: "everything the app does is also an API your own code can call. The streaming assist method is the conversation; the search method is a results list. The catch is a federated connector: it works only for a user who has signed in to the source and agreed. A new flow lets your portal run that sign-in, with the provider's handler catching the reply, so your code never holds the third party's tokens.",
    reallife: "Signing a visitor in for a partner company. Your reception (the portal) asks your back office, which asks the building's registry which partners the visitor is cleared with. The partner's own security desk checks the visitor. A porter employed by the building carries the signed slip back to your reception, and the registry files it.",
    startby: "Press Next and follow the packets between the three coloured plots: yours, the provider's and the third party's. Arrow keys work too.",
    terms: [
      ["API", "a defined way for one program to ask another for something"],
      ["Discovery Engine API", "the app's programming interface: the backbone of the whole product"],
      ["Enterprise API", "the same API, seen from the sign-in flow: it makes sign-in links, swaps codes for tokens and stores them"],
      ["client library", "ready-made code that makes calling an API easier from one programming language"],
      ["REST", "calling an API with plain web requests"],
      ["licence", "the paid right for one person to use the app; each user who calls the API needs one"],
      ["streaming assist", "the recommended API method: a multi-turn conversation whose answer streams as it is written"],
      ["multi-turn", "a conversation that remembers earlier questions and answers"],
      ["search method", "the API method that returns a results list from the indexed content"],
      ["indexed content", "the searchable copy made of a source's documents"],
      ["streaming summary", "an older method, now deprecated for enterprise apps"],
      ["deprecated", "still working for now, but on its way out; move off it"],
      ["portal", "the company's own web page where staff already work"],
      ["backend", "the part of a system that runs on servers, out of sight of the user"],
      ["federated connector", "a connector that asks the source live, with the user's own token; nothing is copied"],
      ["authorise", "sign in to the source and agree that the app may read it for you"],
      ["unauthorised", "not yet authorised by this user, so the connector returns nothing for them"],
      ["consent", "the user's yes to the app reading the source for them"],
      ["widget configuration", "the API's per-user view of connectors and whether each is authorised"],
      ["private preview", "an early release open only to customers who are invited"],
      ["cloud token", "the user's pass for calling the provider's cloud, captured at login"],
      ["authorisation URL", "the link that starts a connector's sign-in for one user"],
      ["redirect handler", "a page the provider hosts that receives the third party's reply after sign-in"],
      ["third party", "the company that runs the source, here the ticket tracker"],
      ["authorisation server", "the source's own sign-in service, which checks who the person is and asks for consent"],
      ["pop-up", "a small browser window opened over the page"],
      ["authorisation code", "a short-lived code the third party returns after consent, swapped for tokens"],
      ["state", "a value that ties the reply to the request that started it"],
      ["parent window", "the portal page that opened the pop-up"],
      ["access token", "a short-lived pass that lets the app read the source for the user"],
      ["refresh token", "a long-lived pass the API uses to fetch new access tokens"],
      ["token store", "where the provider keeps those tokens, out of the customer's code"],
      ["acquire-and-store", "the API call that swaps the code for tokens and stores them"],
      ["engine user data", "the per-user record that marks a connector authorised"],
      ["ingestion connector", "a connector that copies a source's data and access lists into the app"],
      ["tool server", "a server that offers an agent tools over the open tool protocol"],
      ["tool protocol", "an open standard way for agents to reach tools and data"],
      ["legacy", "an old system still in use, often with no ready-made connector"],
      ["offline access", "a sign-in setting that makes the third party issue a refresh token"],
      ["consent prompt", "a sign-in setting that always asks the user to agree"],
      ["token URL", "the address where the code is swapped for tokens"],
      ["client id and secret", "the name and password the app uses to identify itself to the sign-in service"],
      ["scopes", "the list of what the app may do with the token"],
      ["PKCE", "an extra proof step in the sign-in exchange, recommended where supported"],
      ["data store", "the app's unit of connected data; one connector, one store"],
      ["no-code agent", "an agent built in the app's designer without writing code"],
      ["org policy", "a rule set by head office and inherited by every project beneath"],
      ["perimeter", "a boundary round the project that controls what may come in and what may leave"],
      ["egress list", "the web addresses that connectors and tool servers inside a perimeter may reach"],
      ["integration connectors", "the agent kit's managed adapters to company applications"],
      ["agent kit", "the provider's toolkit for building agents in code"],
      ["CRM", "customer relationship management: where a company keeps its customers and deals"],
      ["HR", "human resources: the team that looks after staff records"],
    ],
    metrics: [{ k: "done", label: "Steps of the sign-in flow done" }, { k: "state", label: "Tracker connector" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "an answer or a result" }, { kind: "msg", label: "a sign-in message" }, { kind: "bad", label: "nothing comes back" }],
    goals: [
      { text: "The two API methods, and which one a portal wants", step: 1 },
      { text: "Why a federated connector needs each user's sign-in", step: 2 },
      { text: "The five parts and who runs each", step: 3 },
      { text: "The two calls that finish the sign-in", step: 6 },
      { text: "Ready-made connector or your own tool server", step: 8 },
    ],
    steps: [
      {
        short: "The API", chapter: "concept", title: "The goods entrance: the app's own API",
        body: ["Staff want the assistant inside the <b>portal</b> they already use. Everything the app does goes through the <b>Discovery Engine API</b>, with client libraries and REST, and a licence for each user who calls it.", "The <b>streaming assist</b> method is the one to use: a multi-turn conversation that streams in real time, exactly what the app's own front end uses."],
        table: { head: ["Method", "Gives you"], rows: [["Streaming assist", "a conversation, streamed live: recommended"], ["Search", "a results list from indexed content"], ["Streaming summary", "deprecated: move to assist"]] },
        metrics: { done: "–", state: "–" },
        focus: ["staff", "portal", "back", "api"],
        scene: {
          ents: { staff, portal, back, api },
          links: { s: L("staff", "portal"), p: L("portal", "back", { heads: "both" }), b: L("back", "api", { heads: "both" }) },
          flows: [{ route: ["s"], kind: "req", rate: 0.3 }, stream],
        },
      },
      {
        short: "Unauthorised", chapter: "problem", title: "The connector this user never signed in to",
        body: ["A <b>federated connector</b> to the ticket tracker works only for a user who has <b>authorised</b> it: signed in to the tracker and agreed. Until now that sign-in lived only in the app's own interface.", "Your portal could read each connector's state from the <b>widget configuration</b>, but not the link to fix it. So the question about tickets comes back without them."],
        callout: { kind: "warn", text: "Your own page could not post the token back either: only the provider's own pages and the app may." },
        metrics: { done: "0 of 11", state: { v: "unauthorised", tone: "red" } },
        focus: ["portal", "api", "tracker"],
        scene: (s) => {
          s.ents.tracker = tag(tracker, "not authorised by her", "red");
          s.ents.portal = tag(portal, "unauthorised, no link", "amber");
          s.links.t = L("api", "tracker");
          s.flows = [ask, { route: ["t"], kind: "bad", label: "tickets?", rate: 0.3, fail: 0.85 }];
          return s;
        },
      },
      {
        short: "Five parts", chapter: "concept", title: "Five parts on three plots of land",
        body: ["The <b>authorisation flow</b>, in private preview, lets a custom portal run the sign-in. It has five parts. Your <b>portal</b> and your <b>backend</b> sit on your domain; the backend holds the user's cloud token.", "The <b>Enterprise API</b> and a <b>redirect handler</b> page belong to the provider. The tracker's own <b>sign-in server</b> belongs to the third party. Ready-made actions are out of scope for now."],
        table: { head: ["Part", "Runs on"], rows: [["Your portal", "your domain"], ["Your backend", "your domain"], ["Enterprise API", "the provider"], ["Redirect handler page", "the provider"], ["Tracker's sign-in", "the third party"]] },
        metrics: { done: "0 of 11", state: { v: "unauthorised", tone: "red" } },
        frame: "all",
        scene: (s) => {
          s.ents.zYou = zYou; s.ents.zPro = zPro; s.ents.zThird = zThird; s.ents.hand = hand; s.ents.auth = auth;
          s.ents.tracker = tracker; s.ents.portal = portal;
          s.links.a = L("auth", "tracker", { style: "dashed", heads: "none" });
          s.flows = [];
          return s;
        },
      },
      {
        short: "Ask", chapter: "how", title: "Steps 1 to 4: ask, and show a button",
        body: ["The portal loads from your backend. The backend asks the API for the app's connectors. The API returns them, with an <b>authorisation URL</b> for each one this user has not authorised.", "Wherever a URL came back, the portal shows an <b>Authorise</b> button. No URL means already authorised."],
        changes: ["+ An authorisation URL for the tracker", "+ An Authorise button"],
        metrics: { done: "4 of 11", state: { v: "unauthorised", tone: "red" } },
        focus: ["portal", "back", "api"],
        scene: (s) => {
          s.ents.portal = tag(portal, "Authorise", "amber");
          s.flows = [{ route: ["p", "b"], kind: "req", label: "connectors?", back: "res", backLabel: "+ URL", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Consent", chapter: "how", title: "Steps 5 to 8: the pop-up and the porter",
        body: ["She clicks, and a <b>pop-up</b> opens the tracker's own sign-in. She logs in and agrees. The tracker sends its reply, with a short-lived <b>code</b>, to the provider's <b>redirect handler</b>.", "The handler posts the code and a <b>state</b> value back to the window that opened the pop-up: your portal. The portal hands both to your backend."],
        callout: { kind: "idea", text: "Catching the reply is the one job a custom page was never allowed to do itself. The provider's handler does it." },
        metrics: { done: "8 of 11", state: { v: "consented", tone: "amber" } },
        focus: ["staff", "portal", "auth", "hand"],
        scene: (s) => {
          s.ents.portal = portal; s.ents.auth = tag(auth, "log in, agree", "green");
          s.links.u = L("portal", "auth", { style: "dashed" }); s.links.r = L("auth", "hand"); s.links.h = L("hand", "portal");
          s.flows = [{ route: ["s"], kind: "req", label: "click", rate: 0.3 }, { route: ["u"], kind: "msg", label: "pop-up", rate: 0.3 }, { route: ["r"], kind: "msg", label: "code", rate: 0.3 }, { route: ["h"], kind: "msg", label: "code + state", rate: 0.3 }, { route: ["p"], kind: "req", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Two calls", chapter: "solution", title: "Steps 9 to 11: two calls finish it",
        body: ["Your backend calls <b>acquire-and-store</b> with the code. The API swaps it at the tracker for a long-lived <b>refresh token</b> and a short-lived <b>access token</b>, and keeps both.", "Then the backend updates the <b>engine user data</b> to mark the connector authorised. The portal swaps the button for <em>Unauthorise</em>. Your code never holds a tracker token."],
        callout: { kind: "warn", text: "Store the tokens but skip the user-data update, and the portal still says unauthorised and keeps offering the button." },
        changes: ["+ Refresh and access tokens, in the provider's store", "~ The connector: authorised"],
        metrics: { done: "11 of 11", state: { v: "authorised", tone: "green" } },
        focus: ["back", "api", "toks", "auth"],
        scene: (s) => {
          for (const k of ["u", "r", "h"]) delete s.links[k];
          s.ents.auth = auth; s.ents.toks = tag(toks, "refresh + access", "green"); s.ents.portal = tag(portal, "Unauthorise", "green");
          s.ents.tracker = tag(tracker, "authorised", "green");
          s.links.x = L("api", "auth", { heads: "both" }); s.links.k = L("api", "toks");
          s.flows = [{ route: ["b"], kind: "req", label: "acquire + store", rate: 0.3 }, { route: ["x"], kind: "msg", label: "code", back: "msg", backLabel: "tokens", bounce: true, rate: 0.3 }, { route: ["k"], kind: "write", rate: 0.3 }, { route: ["b"], kind: "req", label: "update user data", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Your server", chapter: "technique", title: "No ready-made connector? Register your own tool server",
        body: ["For a <b>legacy database</b> no connector reaches, host a <b>tool server</b> and register it by its public URL with its sign-in details. It then behaves like any data store, usable by a no-code agent for answers and actions.", "Ask for <b>offline access</b> and a consent prompt, or no refresh token is issued and every user signs in again each session."],
        table: { head: ["Registration needs", "Skip it and"], rows: [["Offline access, consent prompt", "users sign in every session"], ["Token URL", "the code is never swapped"], ["Scopes", "the server refuses the token"], ["The org policy switched off", "registration is refused"]] },
        callout: { kind: "tip", text: "Inside a perimeter, the server's address must also be on the egress list." },
        metrics: { done: "11 of 11", state: { v: "authorised", tone: "green" } },
        focus: ["tool", "legacy", "form", "api"],
        scene: (s) => {
          s.ents.toks = toks; s.ents.portal = portal; s.ents.tracker = tracker;
          s.ents.tool = tool; s.ents.legacy = legacy; s.ents.form = tag(form, "offline access, consent prompt", "green");
          s.links.l = L("tool", "legacy", { heads: "both" }); s.links.g = L("tool", "api", { style: "dashed" }); s.links.f = L("form", "api", { style: "dashed", heads: "none" });
          s.flows = [{ route: ["g"], kind: "msg", label: "register by URL", rate: 0.3 }, { route: ["l"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Takeaway", chapter: "tradeoff", title: "A takeaway meal or a commercial kitchen",
        body: ["A <b>ready-made connector</b> is a takeaway meal: instant, and the dishes are what they are. Your own <b>tool server</b> is a fully stocked commercial kitchen: it cooks anything, if you like cooking.", "The fourth question comes first: do you need a connector at all? A career-coach agent over HR profiles and job postings is a tool server plus the no-code designer."],
        table: { head: ["", "Ready-made", "Your own server"], rows: [["Speed to value", "instant", "slower: you build it"], ["Data scope", "curated, narrow", "deep, boundless"], ["Maintenance", "the provider", "you"]] },
        callout: { kind: "next", text: "With nobody to host a server, an agent built with the agent kit and its integration connectors is the third option." },
        metrics: { done: "11 of 11", state: { v: "authorised", tone: "green" } },
        focus: ["ready", "tool", "tracker", "legacy"],
        scene: (s) => {
          s.ents.form = form; delete s.links.f; delete s.links.g;
          s.ents.ready = tag(ready, "instant, provider-run", "blue"); s.ents.tool = tag(tool, "anything, you run it", "teal");
          s.links.y = L("ready", "tracker", { heads: "both" });
          s.flows = [{ route: ["y"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["l"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Your code reaches the app through its <b>API</b>: streaming assist for conversations, search for a results list.", "A <b>federated connector</b> works only once each user has signed in to the source and agreed.", "Five parts: your <b>portal</b> and <b>backend</b>, the provider's <b>API</b> and <b>redirect handler</b>, and the third party's sign-in.", "Finish with two calls: <b>acquire-and-store</b>, then update the <b>engine user data</b>. Your code never holds the tracker's tokens.", "No ready-made connector? Register your own <b>tool server</b>, with offline access. But ask first whether you need a connector at all."],
        metrics: { done: "11 of 11", state: { v: "authorised", tone: "green" } },
        frame: "all",
        scene: (s) => {
          s.ents.ready = ready; s.ents.tool = tool; delete s.ents.form;
          s.ents.portal = tag(portal, "Unauthorise", "green");
          s.links.x = L("api", "auth", { heads: "both" });
          s.flows = [ask, stream, { route: ["x"], kind: "msg", rate: 0.3 }, { route: ["k"], kind: "write", rate: 0.25 }, { route: ["l"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
    ],
  };
})();
