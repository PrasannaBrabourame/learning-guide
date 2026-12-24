/* Walkthrough on the Ship it tab: the first app goes live on the starter tier in one click; the starter tier has two
   places, in one region you do not choose; a third app, a chosen region or a team's app goes to your own cloud project
   with billing on; export keeps the code. Then six pre-flight checks before strangers get the link, money first. */
(window.WALKS = window.WALKS || {})["vibe-vship"] = (function () {
  const you = { type: "person", x: -9, y: 11, label: "You", s: 1.3 };
  const tool = { type: "block", x: -8, y: 2, label: "The build tool", glyph: "build", tint: "orange" };
  const region = { type: "zone", x: -8, y: -12, w: 8, d: 8, label: "One region, not your choice", labelAt: "right", tint: "slate" };
  /* each published app is one service on Cloud Run: one slot, one light */
  const starter = (lit, tag, tone) => ({ type: "rack", x: -4, y: -8, n: 2, s: 1.4, lit, tint: "blue", label: "Starter tier on Cloud Run", tags: tag ? [{ text: tag, tone: tone || "blue" }] : [] });
  const project = { type: "zone", x: 0, y: -4, w: 9, d: 8, label: "Your Google Cloud project", labelAt: "right", tint: "violet" };
  const own = { type: "rack", x: 3, y: 1, n: 1, s: 1.4, lit: ["ok"], tint: "violet", label: "App 3, on Cloud Run" };
  const billing = { type: "doc", x: 7, y: -1, s: 1.1, lines: 3, label: "Billing account", tint: "amber" };
  const github = { type: "db", x: -2, y: 12, label: "GitHub", tint: "slate", tags: [{ text: "your copy of the code", tone: "green" }] };
  /* part two: before strangers get the link */
  const strangers = { type: "crowd", x: -9, y: 11, n: 3, label: "Strangers with the link" };
  const browser = (tag, tone) => ({ type: "device", x: 1, y: 7, s: 1.3, label: "Your app, in their browser", screen: "teal", tags: tag ? [{ text: tag, tone: tone || "red" }] : [] });
  const server = (tag) => ({ type: "rack", x: -4, y: -8, n: 2, s: 1.4, lit: ["ok", "ok"], tint: "slate", label: "Server side", tags: tag ? [{ text: tag, tone: "green" }] : [] });
  const spend = (v, tone, tag) => ({ type: "bar", x: 8, y: -6, v, max: 10, ghost: true, w: 1.5, tint: tone === "red" ? "red" : "green", label: "Spending tonight", tags: [{ text: tag, tone }] });
  const checks = (fill) => ({ type: "cells", x: 8, y: 6, n: 6, cols: 6, s: 1.4, fill, glyphs: ["1", "2", "3", "4", "5", "6"], label: "Six pre-flight checks" });
  const ok = { t: "green", state: "lit" }, no = { t: "red", state: "bad" };
  const phone = { type: "phone", x: -3, y: 15, s: 1.2, screen: "teal", label: "Tried on a phone" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "From one click to a link you can safely share",
    summary: "Your first app goes live on the starter tier with one click. A third app, a chosen region or a team's app needs your own cloud project with billing. Export keeps the code. Then six pre-flight checks before strangers get the link, the two that cost money first.",
    plain: "publishing turns your app into a live web address on Cloud Run, Google's service that runs apps for you. The quick path, the starter tier, needs no setup but allows two apps in one region. Beyond that, a standard deployment uses your own Google Cloud project with billing on. Exporting copies the code to GitHub so you own it. And before you share the link, six checks stand between a demo and an embarrassment.",
    reallife: "Selling at a weekend fair. The organisers lend you a table for free, but each seller gets two, in the hall they choose. A shop of your own needs a lease and a bank account, and you pick the street. Before the doors open you lock the cash box and put a price on everything.",
    startby: "Press Next to publish the first app. Watch the starter tier's two slots fill, the billing step appear, and the six checks turn from red to green. Arrow keys work too.",
    terms: [
      ["publish", "put the app on the internet at a public address"],
      ["build tool", "the AI tool that turns a written description into a running app and keeps changing it as you talk"],
      ["Cloud Run", "Google Cloud's service that runs an app for you and gives it a web address"],
      ["service", "one running app on Cloud Run; each published app becomes one"],
      ["starter tier", "the no-setup path: publish a couple of apps, in a single region, with no cloud project or billing account of your own"],
      ["region", "the part of the world where the app's servers sit"],
      ["standard deployment", "publishing into your own Google Cloud project with billing turned on"],
      ["Google Cloud project", "your own container for cloud resources, with its own permissions and bill"],
      ["billing account", "the card or invoice account a cloud project charges to"],
      ["permissions", "who is allowed to see and change something"],
      ["export", "copy the project's code out of the tool"],
      ["GitHub", "a website where people store and share code"],
      ["Firebase", "Google's platform for hosting apps, with ready-made sign-in and databases"],
      ["code", "the written instructions that make an app work"],
      ["developer", "someone who can read and write code"],
      ["pre-flight check", "one thing to check before strangers get the link"],
      ["API key", "a secret string that lets an app use a paid service such as an AI model; anyone holding it can spend on your account"],
      ["browser code", "the part of the app that runs in the visitor's browser, where anyone can read it"],
      ["server side", "the part of an app that runs on the server, out of the visitor's sight"],
      ["spending cap", "a limit on how much the app may use or spend in a day"],
      ["quota", "how many requests or tokens may be used in a day"],
      ["bot", "a program that visits pages and presses buttons automatically, often very fast"],
      ["error message", "what the app shows when something fails"],
      ["personal data", "anything that identifies a real person: names, emails, photos"],
      ["link sharing", "who can open the link: only people you invite, or anyone who has it"],
    ],
    metrics: [{ k: "apps", label: "Starter-tier apps" }, { k: "setup", label: "Setup needed" }, { k: "checks", label: "Pre-flight checks done" }],
    legend: [{ kind: "write", label: "an app or code going out" }, { kind: "req", label: "a visitor's request" }, { kind: "bad", label: "a copied key, or a refusal" }],
    goals: [
      { text: "What the starter tier gives you, and its limits", step: 2 },
      { text: "When you need your own cloud project with billing", step: 4 },
      { text: "Why you export the code", step: 5 },
      { text: "The two checks that cost money if skipped", step: 7 },
      { text: "All six checks before you share the link", step: 8 },
    ],
    steps: [
      {
        short: "Publish", chapter: "concept", title: "One click to a web address",
        body: ["The app works, so you press <b>publish</b>. The build tool puts it on <b>Cloud Run</b>, Google's service that runs apps for you, and hands you a web address to share.", "This quick path is the <b>starter tier</b>: no cloud project, no billing account, no setup at all. Your app becomes one <b>service</b>, one lit slot here."],
        table: { head: ["Path", "What it is"], rows: [["Starter tier", "publish straight from the build tool, no setup"], ["Standard deployment", "your own Google Cloud project, with billing on"], ["Export", "copy the code to GitHub, or Firebase for hosting"]] },
        metrics: { apps: "1 of 2", setup: { v: "none", tone: "green" }, checks: "0 of 6" },
        scene: { ents: { you, tool, region, starter: starter(["ok", "off"], "1 of 2 used") }, links: { t: L("you", "tool"), s: L("tool", "starter") }, flows: [{ route: ["t"], kind: "req", label: "publish", rate: 0.3 }, { route: ["s"], kind: "write", label: "app 1", rate: 0.35 }] },
      },
      {
        short: "Two apps", chapter: "how", title: "Two apps, in one region",
        body: ["Publish a second app the same way. The starter tier allows <b>two apps</b>, in a <b>single region</b> that you do not choose.", "It is for trying things: a couple of apps, one region, no setup. Both slots are now lit."],
        changes: ["+ App 2 published", "~ Starter tier: 1 → 2 of 2 used"],
        metrics: { apps: { v: "2 of 2", tone: "amber" }, setup: { v: "none", tone: "green" }, checks: "0 of 6" },
        focus: ["tool", "region", "starter"],
        scene: (p) => { p.ents.starter = starter(["ok", "ok"], "2 of 2 used", "amber"); p.flows = [{ route: ["s"], kind: "write", label: "app 2", rate: 0.35 }]; return p; },
      },
      {
        short: "No room", chapter: "problem", title: "When the starter tier is not enough",
        body: ["A third app has <b>nowhere to go</b>: two is the starter tier's limit.", "Two other things also rule it out: wanting a <b>region you choose</b>, and an app for a <b>team or a company</b>, which should live in their own project."],
        table: { head: ["You want", "Why not the starter tier"], rows: [["A third app", "two apps is its limit"], ["A region you choose", "it publishes to one region you do not choose"], ["An app for a team", "it belongs in their project, under their permissions and their bill"]] },
        metrics: { apps: { v: "2 of 2", tone: "red" }, setup: "needed now", checks: "0 of 6" },
        focus: ["tool", "region", "starter"],
        scene: (p) => { p.ents.starter = starter(["ok", "ok"], "full", "red"); p.flows = [{ route: ["s"], kind: "bad", label: "app 3", fail: 0.8, rate: 0.35 }]; return p; },
      },
      {
        short: "Your project", chapter: "solution", title: "Your own cloud project, with billing on",
        body: ["A <b>standard deployment</b>: link a Google Cloud project to the build tool, and turn <b>billing</b> on in that project. Then publish as before. Each app is still one Cloud Run service.", "A <b>billing account</b> is the one real setup step. If you already have a project with billing on, it is a link and a click."],
        changes: ["+ Your own Google Cloud project", "+ A billing account, turned on", "+ App 3, published there"],
        metrics: { apps: { v: "2 of 2", tone: "amber" }, setup: { v: "billing, once", tone: "amber" }, checks: "0 of 6" },
        focus: ["project", "own", "billing"],
        scene: (p) => { p.ents.project = project; p.ents.own = own; p.ents.billing = billing; p.links.o = L("tool", "own"); p.links.b = L("billing", "own", { style: "dashed" }); p.flows = [{ route: ["o"], kind: "write", label: "app 3", rate: 0.35 }]; return p; },
      },
      {
        short: "Export", chapter: "technique", title: "Export, to own the code",
        body: ["Whichever path you publish on, you can <b>export</b> the code to <b>GitHub</b>, or to Firebase for hosting.", "The project then <b>outlives the tool</b>. It can be reviewed, and it can be handed to a developer."],
        changes: ["+ A copy of the code in GitHub"],
        metrics: { apps: { v: "2 of 2", tone: "amber" }, setup: { v: "billing, once", tone: "amber" }, checks: "0 of 6" },
        focus: ["tool", "github", "you"],
        scene: (p) => { p.ents.github = github; p.links.g = L("tool", "github"); p.flows = [{ route: ["g"], kind: "write", label: "the code", rate: 0.35 }]; return p; },
      },
      {
        short: "Two checks", chapter: "problem", title: "Before the link goes out: two checks cost money",
        body: ["A stranger with the link starts where the step guides end. <b>Six checks</b> stand between a demo and an embarrassment, and two of them cost money if skipped.", "If the <b>API key</b> sits in the browser code, anyone can read it, copy it and spend on your account. And with no <b>spending cap</b>, a popular link or a bot can run up a bill overnight."],
        changes: ["- Check 1: the key is in the browser code", "- Check 2: no spending cap"],
        metrics: { apps: "–", setup: "–", checks: { v: "0 of 6", tone: "red" } },
        focus: ["strangers", "browser", "spend", "checks"],
        scene: { ents: { strangers, browser: browser("API key in the page"), server: server(), spend: spend(10, "red", "no cap: the bill runs up"), checks: checks([no, no, null, null, null, null]) },
          links: { v: L("strangers", "browser"), k: L("browser", "strangers", { style: "red" }), a: L("browser", "server"), m: L("server", "spend", { style: "dashed" }) },
          flows: [{ route: ["v"], kind: "req", rate: 0.8 }, { route: ["k"], kind: "bad", label: "copied key", rate: 0.3 }, { route: ["a"], kind: "req", rate: 0.7 }, { route: ["m"], kind: "bad", rate: 0.6 }] },
      },
      {
        short: "Key and cap", chapter: "solution", title: "Key on the server side, a cap on the spending",
        body: ["Keep the <b>API key</b> on the server side, or let the platform hold it. The page no longer carries anything worth copying.", "Set a <b>spending cap</b> or a daily quota. A surprise invoice turns into a polite <b>try again tomorrow</b>. These two come first."],
        pair: [{ title: "The key", text: "On the server side, out of the visitor's sight.", tone: "green" }, { title: "The cap", text: "A limit per day. A bot meets \"try again tomorrow\", not your card.", tone: "green" }],
        metrics: { apps: "–", setup: "–", checks: { v: "2 of 6", tone: "amber" } },
        focus: ["browser", "server", "spend", "checks"],
        scene: (p) => { delete p.links.k; p.ents.browser = browser("no key in the page", "green"); p.ents.server = server("API key kept here"); p.ents.spend = spend(3, "green", "capped: try again tomorrow"); p.ents.checks = checks([ok, ok, null, null, null, null]);
          p.flows = [{ route: ["v"], kind: "req", rate: 0.8 }, { route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.5 }, { route: ["m"], kind: "write", rate: 0.3 }]; return p; },
      },
      {
        short: "Four more", chapter: "technique", title: "Four more checks, then share",
        body: ["Four checks cost no money but a stranger will notice them: a <b>friendly message</b> when the AI fails, a try on a <b>phone</b>, <b>made-up</b> sample data, and link sharing set <b>on purpose</b>.", "With all six done, a stranger meets a working app that cannot spend your money or show anyone's data."],
        table: { head: ["Check", "If skipped, a stranger meets"], rows: [["Friendly error", "a blank screen or raw error text"], ["Phone-sized", "a layout that only fits a laptop"], ["Made-up data", "real names, emails or photos"], ["Sharing on purpose", "a link that travels too far, or locks out the person you meant"]] },
        metrics: { apps: "–", setup: "–", checks: { v: "6 of 6", tone: "green" } },
        focus: ["strangers", "browser", "phone", "checks"],
        scene: (p) => { p.ents.checks = checks([ok, ok, ok, ok, ok, ok]); p.ents.phone = phone; p.ents.browser = browser("ready to share", "green"); p.links.ph = L("strangers", "phone"); p.flows = [{ route: ["v"], kind: "req", back: "res", bounce: true, rate: 0.5 }, { route: ["ph"], kind: "req", back: "res", bounce: true, rate: 0.4 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Publish</b> from the build tool: each app becomes one Cloud Run service with a web address.", "The <b>starter tier</b> is for trying things: two apps, one region, no setup.", "A third app, a chosen region or a team's app goes to a <b>standard deployment</b>: your own project, billing on.", "<b>Export</b> to GitHub whenever you want to own the code.", "Six <b>pre-flight checks</b> before sharing; the key and the cap come first."],
        callout: { kind: "next", text: "That completes the loop: think, pick a tool, build, add AI, ship. The last tab gathers the questions people ask about it." },
        metrics: { apps: "–", setup: "–", checks: { v: "6 of 6", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.spend = spend(3, "green", "capped"); return p; },
      },
    ],
  };
})();
