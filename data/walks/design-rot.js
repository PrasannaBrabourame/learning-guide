/* Walkthrough on the Keeping it true tab: a year of five ordinary changes to a payments system, with the
   diagram drawn in a drawing tool. A tray counts the changes the picture missed; the author leaves, the
   incident at 3am goes to a service that no longer exists, and a new joiner learns the old shape. Then the
   same year with the diagram kept as text beside the code, what that buys, and where a drawing tool still wins. */
(window.WALKS = window.WALKS || {})["design-rot"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const missed = (k, ok) => ({ type: "cells", x: 18, y: -4, n: 5, cols: 5, s: 1.3, label: ok ? "Changes it took in" : "Changes it missed",
    fill: [0, 1, 2, 3, 4].map((i) => (ok ? "green" : i < k ? "red" : null)), tags: [{ text: ok ? "5 of 5, none missed" : k + " of 5 missed", tone: ok ? "green" : k ? "red" : "" }] });
  const pic = (label, tags, tint, extra) => Object.assign({ type: "doc", x: 11, y: -15, s: 1.4, label, tint: tint || "paper", tags }, extra);
  const PROD = ["api", "fraud", "queue", "worker"];
  const steady = [{ route: ["f"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["q"], kind: "msg", rate: 0.4 }, { route: ["w"], kind: "msg", reverse: true, rate: 0.35 }];
  /* the year's changes, applied to the production boxes */
  const changed = (p) => {
    p.ents.cache = blk(-16, 12, "Cache, before the DB", "teal", { tags: [{ text: "month 1", tone: "muted" }] });
    p.ents.fraud = blk(-3, -9, "Fraud check, new provider", "slate", { tags: [{ text: "month 3", tone: "muted" }] });
    p.ents.region2 = { type: "rack", x: -18, y: -12, n: 3, lit: ["ok", "ok", "busy"], label: "Second region", tint: "blue", tags: [{ text: "month 4", tone: "muted" }] };
    p.ents.worker = { type: "rack", x: 4, y: 4, n: 2, lit: ["ok", "ok"], label: "Settlement worker, in two", tint: "violet", tags: [{ text: "month 6", tone: "muted" }] };
    p.links.c = { from: "api", to: "cache" }; p.links.r = { from: "api", to: "region2", style: "dashed" };
    return p;
  };
  return {
    title: "A year of changes, and a diagram that stayed behind",
    summary: "Twelve months of ordinary changes to a payments system. Drawn in a drawing tool, the diagram misses all five, the author leaves, and the two moments it was drawn for, a 3am incident and a new joiner, both land on a picture that is confidently wrong. The same year with the diagram kept as text beside the code misses none.",
    plain: "a diagram is true on the day it is drawn and gets less true every week, because the system changes and the picture does not. This walk runs a year of ordinary changes and counts the ones the picture missed. Then it runs the same year with the diagram kept as text next to the code, where it changes along with the work.",
    reallife: "The seating plan on a classroom door. Correct in September, and by Easter half the class has moved desks. A plan kept in the register, which is updated every lesson anyway, stays right.",
    startby: "Press Next and watch the tray of five slots on the right: one for each change to the system, red when the picture missed it. Arrow keys work too.",
    terms: [
      ["drift", "the growing gap between the diagram and the real system"],
      ["drawing tool", "a drawing program where you place each box and line by hand"],
      ["shared document", "a file in a shared folder, outside the code, that people are meant to keep up to date"],
      ["source file", "the editable file a picture is drawn from; without it you can only redraw"],
      ["repository", "where the code lives, and where changes are reviewed"],
      ["pull request", "a proposed code change somebody reviews before it lands"],
      ["diff", "the lines that changed between two versions, shown side by side"],
      ["diagrams as code", "writing the picture as text so it is rendered automatically"],
      ["rendered", "turned from text into a picture by a program"],
      ["history", "every past version of a file, with who changed it and when"],
      ["decommissioned", "switched off and removed for good"],
      ["new joiner", "someone who has just joined the team and is learning the system"],
      ["on call", "the person whose phone rings when something breaks, day or night"],
      ["incident", "a live problem that is hurting users and has people working on it"],
      ["cache", "a fast store of recent answers, kept in front of a slower one"],
      ["DB", "database: the store where an application keeps its records"],
      ["provider", "an outside company whose service you use"],
      ["second region", "a copy of the system in another geographic area, there to take over if the first fails"],
      ["settlement worker", "the program that sends approved payments on to the bank later"],
      ["event queue", "a waiting line of messages: one part drops a message in, another picks it up when it can"],
      ["managed", "run, patched and watched by the cloud provider rather than your own team"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["automatic layout", "the program decides where each box goes, rather than you"],
      ["level-1 context diagram", "the outermost picture: your system as one box, with the people and systems around it"],
      ["licence", "paid permission to use a piece of software"],
    ],
    metrics: [{ k: "month", label: "Month" }, { k: "missed", label: "Changes the diagram missed" }],
    goals: [
      { text: "Why a correct diagram goes stale without anyone being careless", step: 2 },
      { text: "Why a stale diagram is worse than none", step: 4 },
      { text: "What keeps a diagram true: where it lives", step: 5 },
      { text: "What text beside the code buys, and its limit", step: 7 },
    ],
    steps: [
      {
        short: "Month 0", chapter: "problem", title: "True on the day it was drawn",
        body: ["The payments diagram matches production today. It is drawn in a <b>drawing tool</b> and kept in a shared document, and its author knows it well.", "A diagram is <b>true on the day it is drawn</b> and less true every week. Not because anyone is careless: the system changes and the picture does not."],
        metrics: { month: "0", missed: "0 of 5" },
        focus: PROD.concat(["pic", "author", "tray"]),
        scene: { ents: { api: blk(-12, 0, "Payments API", "violet", { s: 1.3 }), fraud: blk(-3, -9, "Fraud check", "slate"), queue: { type: "queue", x: -5, y: 11, n: 4, dir: [1, 0], label: "Event queue", tint: "violet" },
          worker: blk(4, 4, "Settlement worker", "violet"), pic: pic("The diagram", [{ text: "true today", tone: "green" }]), tray: missed(0),
          author: { type: "person", x: 13, y: 19, s: 1.3, label: "Its author", tint: "amber" } },
          links: { f: { from: "api", to: "fraud" }, q: { from: "api", to: "queue", style: "dashed" }, w: { from: "worker", to: "queue", style: "dashed" } }, flows: steady },
      },
      {
        short: "Four changes", chapter: "problem", title: "Four ordinary changes ship",
        body: ["Month 1, a <b>cache</b> in front of the database. Month 3, the fraud check moves to <b>a new provider</b>. Month 4, a second region for recovery. Month 6, the settlement worker splits in two.", "Each change ships. Updating the diagram goes on somebody's list, and <b>it stays there</b>."],
        changes: ["+ A cache and a second region", "~ Fraud check: a new provider", "~ Settlement worker: split in two", "~ 4 of 5 changes missed by the picture"],
        metrics: { month: "6", missed: { v: "4 of 5", tone: "red" } },
        focus: ["cache", "fraud", "region2", "worker", "api", "tray"],
        scene: (p) => { changed(p); p.ents.tray = missed(4); p.ents.pic.tags = [{ text: "true in month 0", tone: "amber" }]; return p; },
      },
      {
        short: "Author leaves", chapter: "problem", title: "The author leaves",
        body: ["Month 8, the original author leaves the company. The source file was <b>on their laptop</b>, so from here the diagram can only be replaced, not updated.", "Month 9, the queue is swapped for a managed one. Five changes shipped and <b>none reached the picture</b>. No single failure: each was a reasonable afternoon."],
        changes: ["- The author, and the only editable copy", "~ Event queue: now a managed one", "~ 5 of 5 changes missed"],
        metrics: { month: "9", missed: { v: "5 of 5", tone: "red" } },
        focus: ["pic", "queue", "tray", "worker"],
        scene: (p) => { delete p.ents.author; for (const id of ["cache", "fraud", "region2", "worker"]) delete p.ents[id].tags;
          p.ents.queue = { type: "queue", x: -5, y: 11, n: 4, dir: [1, 0], label: "Managed queue", tint: "teal", tags: [{ text: "month 9", tone: "muted" }] };
          p.ents.pic.tags = [{ text: "source file: gone", tone: "red" }]; p.ents.tray = missed(5); return p; },
      },
      {
        short: "3am", chapter: "problem", title: "3am in month 11, and a new joiner",
        body: ["Month 11, an incident at three in the morning. The diagram sends the engineer to <b>a service that no longer exists</b>: twenty minutes lost, at the worst time, and now nobody trusts it.", "Month 12, a new joiner is handed it, learns an architecture <b>five changes out of date</b>, and carries it for months."],
        callout: { kind: "warn", text: "A stale diagram is worse than none. With no diagram, the engineer knows to go and look. With a wrong one, they believe they already have." },
        changes: ["+ The engineer on call, following the picture", "+ The old fraud service the picture still shows, switched off in March"],
        metrics: { month: "11, then 12", missed: { v: "5 of 5", tone: "red" } },
        focus: ["oncall", "ghost", "pic", "fraud"],
        scene: (p) => { delete p.ents.queue.tags; p.ents.oncall = { type: "person", x: 13, y: 19, s: 1.3, label: "On call, 3am", tint: "red", tags: [{ text: "twenty minutes lost", tone: "red" }] };
          p.ents.ghost = blk(-4, -22, "Old fraud service", "slate", { state: "dead", tags: [{ text: "gone since March", tone: "red" }] });
          p.ents.pic.tags = [{ text: "new joiner: 5 changes behind", tone: "red" }];
          p.links.g = { from: "oncall", to: "ghost", via: [[13, -22]], style: "red" };
          p.flows = steady.concat([{ route: ["g"], kind: "bad", rate: 0.5, fail: 0.9 }]); return p; },
      },
      {
        short: "As text", chapter: "solution", title: "The same year, kept as text beside the code",
        body: ["Same year, same five changes. This time the diagram is <b>text in the repository</b>, and each change updated it <b>in the same pull request</b>. A reviewer saw the diff.", "The author leaving was a non-event: anybody can edit the file. At 3am the engineer finds the dependency <b>in under a minute</b>."],
        callout: { kind: "idea", text: "The file format is not the point. The diagram lives where the work happens, and is reviewed with the work." },
        changes: ["~ The diagram: text, in the repository", "~ 5 of 5 changes taken in, none missed", "- The old fraud service: gone from the picture too"],
        metrics: { month: "12", missed: { v: "0 of 5", tone: "green" } },
        focus: ["pic", "tray", "oncall", "fraud"],
        scene: (p) => { delete p.ents.ghost; delete p.links.g; p.ents.pic = pic("The diagram, as text", [{ text: "updated in each pull request", tone: "green" }], "green"); p.ents.tray = missed(0, true);
          p.ents.oncall.tags = [{ text: "found it in under a minute", tone: "green" }]; p.ents.oncall.tint = "amber";
          p.links.o = { from: "oncall", to: "fraud", via: [[13, -9]], style: "green" }; p.flows = steady.concat([{ route: ["o"], kind: "req", rate: 0.5 }]); return p; },
      },
      {
        short: "What it buys", chapter: "technique", title: "What text beside the code buys",
        body: ["Write the diagram as text in a file next to the code, and <b>render it automatically</b>. The picture becomes something rebuilt on every change, not something somebody has to remember to redraw.", "It keeps <b>a history</b> as well: what the architecture looked like at the time of an incident."],
        table: { head: ["What it buys", "Why it matters"], rows: [["It sits next to the code", "changing the system is the only moment anyone updates a diagram"], ["Same pull request", "\"you did not update the picture\" becomes a review comment"], ["A history", "the shape at the time of an incident, sometimes the whole investigation"], ["Anybody can edit it", "no licence, no \"only Priya has the source\""], ["It is diffable", "three lines changed, not a new image and a guess"]] },
        changes: ["~ The diagram: every version kept, each one diffable"],
        metrics: { month: "12", missed: { v: "0 of 5", tone: "green" } },
        focus: ["pic", "tray", "api", "fraud"],
        scene: (p) => { delete p.links.o; p.flows = steady.slice(); p.ents.pic = pic("The diagram, as text", [{ text: "history: every version", tone: "green" }, { text: "diff: 3 lines changed", tone: "green" }], "green", { pile: 4 }); return p; },
      },
      {
        short: "Its limit", chapter: "tradeoff", title: "Beautiful or true, and a date on both",
        body: ["The honest limit: <b>automatic layout is worse</b> than drawing by hand. For a level-1 context diagram in front of an executive, that matters, so draw the two or three that must be beautiful.", "Use text for the ones that must be <b>true</b>: nearly all of them. And date every one: \"Last reviewed August 2026\" lets a reader judge how much to believe."],
        changes: ["+ One hand-drawn picture, for the executive", "+ A review date on both"],
        metrics: { month: "12", missed: { v: "0 of 5", tone: "green" } },
        focus: ["pic", "exec", "tray"],
        scene: (p) => { p.ents.pic.tags = [{ text: "last reviewed August 2026", tone: "green" }]; p.ents.exec = { type: "doc", x: 0, y: -32, s: 1.2, label: "Context, drawn by hand", tint: "paper", tags: [{ text: "beautiful, dated too", tone: "amber" }] }; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A diagram is true on the day it is drawn, and <b>drifts with every change</b> that does not reach it.", "In a drawing tool, five ordinary changes were all missed, and <b>the author took the source</b> with them.", "<b>A stale diagram is worse than none</b>: it sends people to a service switched off in March, with confidence.", "Keep it as text beside the code, <b>changed in the same pull request</b>: it lives where the work is reviewed.", "Hand-draw only the two or three that must be beautiful, and <b>date every one</b>."],
        metrics: { month: "12", missed: { v: "0 of 5", tone: "green" } },
        focus: PROD.concat(["cache", "region2", "pic", "tray", "exec", "oncall"]),
      },
    ],
  };
})();
