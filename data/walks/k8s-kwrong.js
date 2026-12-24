/* Walkthrough on the When it breaks tab: five pods, each showing one state word, and the cause each word points at:
   Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled, and Running with no traffic. Then the order to look and the
   two checks that must not be swapped. Facts are the tab's and its read-the-symptom sorter's. */
(window.WALKS = window.WALKS || {})["k8s-kwrong"] = (function () {
  const tag = (e, text, tone, more) => Object.assign({}, e, { tags: [{ text, tone }].concat(more || []) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* the five pods along the board, each named by its state word */
  const pod = (x, y, label, tint, state) => ({ type: "block", x, y, label, glyph: "pod", tint, s: 1.1, state });
  const P1 = pod(-12, 4, "Pending", "amber"), P2 = pod(-6, 2, "ImagePullBackOff", "orange"), P3 = pod(0, 0, "CrashLoopBackOff", "red");
  const P4 = pod(6, -2, "OOMKilled", "rose"), P5 = pod(12, -4, "Running, no traffic", "blue");
  const you = { type: "person", x: -2, y: 18, label: "On call", tint: "sand", s: 1.2 };
  const board = { type: "doc", x: -11, y: 15, lines: 4, label: "kubectl get pods", tint: "paper", s: 1.15 };
  /* one pod at a time, with what it points at */
  const one = (label, tint, state) => pod(0, 0, label, tint, state);
  const rack = (x, y, label, lit) => ({ type: "rack", x, y, n: 3, label, tint: "slate", s: 1.1, lit });
  const FULL = ["busy", "busy", "busy"];
  const BOARD = { ents: { you: Object.assign({}, you, { tags: [{ text: "which word?", tone: "amber", dx: 48 }] }), board, p1: P1, p2: P2, p3: P3, p4: P4, p5: P5 },
    links: { b: L("you", "board", { heads: "both" }) }, flows: [{ route: ["b"], kind: "req", back: "res", bounce: true, rate: 0.3 }] };
  return {
    title: "When it breaks: read the one word",
    summary: "A cluster rarely says it is broken. It gives each pod a state in one word, and each word points at one cause. Look in order: get pods, describe, logs, and put the last change back first if that is when it started.",
    plain: "a cluster rarely tells you \"it is broken\". It tells you a pod's state in one word, and each word points at one cause. This walk takes five pods that went wrong in five ways, and finds each cause the quick way.",
    reallife: "The status board at a harbour. Each code beside a box means one thing: no ship had room, the box never arrived from the depot, it keeps falling off. The clerk who knows the codes finds the problem in a tenth of the time.",
    startby: "Press Next to see the five state words, then follow each pod to its cause. Arrow keys work too.",
    terms: [
      ["cluster", "the group of computers Kubernetes manages as one"],
      ["Kubernetes", "the manager that runs many containers across many computers and keeps the number you asked for running"],
      ["pod", "the smallest thing Kubernetes runs: one or more containers that live together"],
      ["node", "one computer in the cluster"],
      ["on call", "the person who answers when something breaks, day or night"],
      ["kubectl", "the command-line tool you talk to the cluster with: list pods, describe one, read logs"],
      ["get pods", "the kubectl command that lists every pod with its state word"],
      ["describe", "the kubectl command that shows one pod in detail, with its events at the bottom"],
      ["events", "the cluster's own log of what it tried to do to a pod and what happened"],
      ["logs", "what the app itself printed while it ran"],
      ["rollout undo", "the kubectl command that puts the previous version back"],
      ["Pending", "the pod has been asked for but has nowhere to run yet"],
      ["ImagePullBackOff", "the node could not fetch the image from the registry, and is backing off before trying again"],
      ["ErrImagePull", "the same failure to fetch the image, before the backing off starts"],
      ["CrashLoopBackOff", "the app starts, dies, and is restarted with a growing pause between tries"],
      ["OOMKilled", "killed for using more memory than its limit (out of memory)"],
      ["memory limit", "the most memory a pod is allowed to use"],
      ["volume", "storage attached to a pod that outlives it"],
      ["claim", "a pod's request for storage; not bound means none exists for it yet"],
      ["registry", "the shelf images are pushed to and pulled from"],
      ["image", "the baked, unchanging copy of an app that a container runs"],
      ["tag", "the version name on an image, such as 1.5-rc"],
      ["shop:1.5-rc", "an image name and tag: the shop app, version 1.5, release candidate"],
      ["setting", "a value the app reads when it starts, such as a database address"],
      ["dependency", "another service the app needs to reach, such as its database"],
      ["leak", "a fault that makes an app hold on to more and more memory"],
      ["service", "one steady address that sends traffic to the pods whose labels match"],
      ["label", "a name tag on a pod; a service sends traffic to pods whose tags match its selector"],
      ["selector", "the labels a service looks for"],
      ["readiness check", "a small test that decides whether to send a pod traffic yet"],
      ["liveness check", "a small test that decides whether a pod is alive; fail it and the pod is restarted"],
      ["initial delay", "how long a check waits after the pod starts before it first asks"],
    ],
    metrics: [{ k: "state", label: "The pod's state" }, { k: "restarts", label: "Restarts" }],
    legend: [{ kind: "req", label: "a request, a pull or a check" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "refused, failed or killed" }, { kind: "ping", label: "a lookup" }],
    goals: [
      { text: "What each state word points at", step: 1 },
      { text: "The order to look: get, describe, logs, undo", step: 2 },
      { text: "Why a pod is stuck, refused or crashing", step: 5 },
      { text: "Why a running pod can get no traffic", step: 7 },
      { text: "Readiness and liveness, and why not to swap them", step: 8 },
    ],
    steps: [
      {
        short: "One word", chapter: "problem", title: "Every pod's state is one word",
        body: ["A cluster rarely says \"it is broken\". It gives each <b>pod</b> a state in one word, and each word points at one cause.", "Here five of the shop's pods have gone wrong in five ways. Knowing which word means what is most of what being <b>on call</b> is."],
        table: { head: ["State", "Points at"], rows: [["Pending", "nowhere to run yet"], ["ImagePullBackOff", "the image cannot be fetched"], ["CrashLoopBackOff", "it starts and dies"], ["OOMKilled", "over its memory limit"], ["Running, no traffic", "a check, or a label"]] },
        metrics: { state: "5 words", restarts: null },
        scene: BOARD,
      },
      {
        short: "The order", chapter: "technique", title: "The order to look",
        body: ["First <b>kubectl get pods</b>: which word? Then <b>describe</b> the pod: the events at the bottom say why. Then read the <b>logs</b>: what the app itself said.", "And if the trouble started with the last change, put it back first with <b>rollout undo</b>. Think second."],
        table: { head: ["Step", "Command", "Tells you"], rows: [["1", "get pods", "which word"], ["2", "describe pod", "why: the events"], ["3", "logs", "what the app said"], ["4", "rollout undo", "puts it back"]] },
        metrics: { state: "5 words", restarts: null },
        focus: ["you", "board", "events", "logs"],
        scene: (p) => { p.ents.events = { type: "doc", x: -16, y: 6, lines: 3, label: "describe: the events", tint: "paper", s: 1.05 }; p.ents.logs = { type: "doc", x: 5, y: 15, lines: 4, label: "logs", tint: "slate", s: 1.05 };
          p.links = { b: L("you", "board", { heads: "both" }), e: L("board", "events"), g: L("you", "logs") };
          p.flows = [{ route: ["b"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["e"], kind: "ping", rate: 0.3 }, { route: ["g"], kind: "ping", rate: 0.3 }]; return p; },
      },
      {
        short: "Pending", chapter: "problem", title: "Pending: nowhere to run yet",
        body: ["<b>Pending</b> means the pod was asked for but cannot be placed. Its events say why: \"0/3 nodes are available: insufficient memory\".", "Another Pending pod says its volume claim is not bound: the <b>storage</b> it needs does not exist yet. Pending always means cannot be placed, and the events say why."],
        table: { head: ["The events say", "Do"], rows: [["insufficient memory", "add a node, or ask for less"], ["claim not bound", "create the storage first"]] },
        metrics: { state: { v: "Pending", tone: "amber" }, restarts: "0" },
        scene: { ents: { pod: tag(one("Pending", "amber"), "cannot be placed", "amber"), a: tag(rack(-11, 3, "Node 1", FULL), "full", "red"), b: tag(rack(-8, -6, "Node 2", FULL), "full", "red"),
            vol: tag({ type: "db", x: 4, y: -10, label: "Its volume", tint: "green", s: 1.1, state: "dim" }, "not there yet", "red") },
          links: { x: L("pod", "a", { style: "dashed" }), y: L("pod", "b", { style: "dashed" }), v: L("pod", "vol", { style: "off" }) },
          flows: [{ route: ["x"], kind: "bad", fail: 0.8, rate: 0.3 }, { route: ["y"], kind: "bad", fail: 0.8, rate: 0.25 }] },
      },
      {
        short: "No image", chapter: "problem", title: "ImagePullBackOff: the image cannot be fetched",
        body: ["The node asked the <b>registry</b> for the image shop:1.5-rc and was refused. It backs off and tries again, which is the BackOff in the name.", "There are three causes: a wrong name, a wrong tag, or no permission to pull. A typo such as \"regisrty\" fails the same way, as <b>ErrImagePull</b>, before the backing off starts."],
        table: { head: ["Cause", "Check"], rows: [["Wrong name", "the spelling"], ["Wrong tag", "the tag exists"], ["No permission", "the node may pull"]] },
        metrics: { state: { v: "ImagePullBackOff", tone: "red" }, restarts: "0" },
        scene: { ents: { pod: tag(one("ImagePullBackOff", "orange"), "no image", "red"), node: rack(-9, 3, "Its node", ["ok", "ok", "ok"]), reg: tag({ type: "db", x: 1, y: -11, label: "Registry", tint: "teal", s: 1.15 }, "no such tag", "red") },
          links: { n: L("node", "pod"), r: L("node", "reg") }, flows: [{ route: ["r"], kind: "req", label: "shop:1.5-rc", back: "bad", bounce: true, rate: 0.3 }] },
      },
      {
        short: "Crash loop", chapter: "problem", title: "CrashLoopBackOff: read the logs",
        body: ["<b>CrashLoopBackOff</b>: the app starts, dies, waits a little longer, and starts again. This pod restarted six times in nine minutes.", "The reason is in the <b>logs</b> of the last try: nearly always a missing setting or a dependency it cannot reach. If every pod crashes just after a deploy, roll it back first and read the logs second."],
        callout: { kind: "warn", text: "The cluster kept the old version for exactly this. Rollout undo first, then think." },
        metrics: { state: { v: "CrashLoopBackOff", tone: "red" }, restarts: { v: "6 in 9 min", tone: "red" } },
        focus: ["pod", "loop", "logs"],
        scene: { ents: { pod: tag(one("CrashLoopBackOff", "red"), "starts, dies", "red"),
            loop: { type: "timeline", x: 4, y: 8, unit: 1.1, label: "Start, die, wait longer", segs: [{ w: 0.7, tint: "red" }, { w: 0.6, tint: "slate" }, { w: 0.7, tint: "red" }, { w: 1.2, tint: "slate" }, { w: 0.7, tint: "red" }, { w: 2.4, tint: "slate" }, { w: 0.7, tint: "red" }] },
            logs: tag({ type: "doc", x: 5, y: -9, lines: 4, label: "Its logs", tint: "slate", s: 1.1 }, "a missing setting", "amber") },
          links: { g: L("pod", "logs") }, flows: [{ route: ["g"], kind: "ping", rate: 0.35 }] },
      },
      {
        short: "Out of memory", chapter: "problem", title: "OOMKilled: over its memory limit",
        body: ["This pod shows Running now, but it was restarted three times. Describe shows the last state: Terminated, reason <b>OOMKilled</b>.", "It used more memory than its <b>limit</b>, so it was killed. Raise the limit if the need is real. Fix the leak if it is not."],
        pair: [{ title: "The need is real", text: "raise the memory limit" }, { title: "It keeps growing", text: "a leak: fix the app", tone: "red" }],
        metrics: { state: { v: "OOMKilled", tone: "red" }, restarts: { v: "3", tone: "amber" } },
        focus: ["pod", "mem"],
        scene: { ents: { pod: tag(one("OOMKilled", "rose"), "killed, restarted", "red"),
            mem: tag({ type: "cells", x: 6, y: -6, n: 10, cols: 5, s: 1.4, label: "Its memory limit", fill: Array.from({ length: 10 }, () => ({ t: "red", state: "bad" })) }, "full: wants more", "red") },
          links: { m: L("pod", "mem") }, flows: [{ route: ["m"], kind: "heavy", rate: 0.5 }] },
      },
      {
        short: "No traffic", chapter: "problem", title: "Running, but no traffic",
        body: ["The pod is Running, yet the site shows errors. Two causes cover nearly every case.", "READY says 0/1: the <b>readiness check</b> has not passed, so no traffic is sent. Or the <b>service</b> lists no pods behind it: its selector matches no pod's <b>label</b>, through a typo on one side."],
        pair: [{ title: "READY says 0/1", text: "the readiness check is failing" }, { title: "Nothing behind the service", text: "the labels do not match", tone: "red" }],
        metrics: { state: { v: "Running, 0/1", tone: "amber" }, restarts: "0" },
        scene: { ents: { pod: tag(one("Running, no traffic", "blue"), "READY 0/1", "amber"), svc: tag({ type: "block", x: -10, y: 4, label: "Service", glyph: "svc", tint: "teal", s: 1.1 }, "no pods behind it", "red"),
            users: { type: "crowd", x: -18, y: 12, n: 3, label: "Customers", tint: "sand" } },
          links: { u: L("users", "svc"), s: L("svc", "pod", { style: "off" }) },
          flows: [{ route: ["u"], kind: "req", back: "bad", bounce: true, rate: 0.35 }] },
      },
      {
        short: "Two checks", chapter: "technique", title: "Two checks, never swapped",
        body: ["A <b>readiness check</b> asks \"may I send you traffic?\" and holds traffic back until the answer is yes. A <b>liveness check</b> asks \"are you still alive?\" and restarts the pod when the answer is no.", "Get them backwards and a slow start becomes a restart loop. Here the pod is killed every time it finishes loading a large file."],
        pair: [{ title: "Readiness", text: "not yet? hold the traffic back", tone: "green" }, { title: "Liveness", text: "not alive? restart the pod", tone: "red" }],
        callout: { kind: "tip", text: "Give the liveness check a longer initial delay, and keep the two checks apart." },
        metrics: { state: "starting", restarts: { v: "every few minutes", tone: "red" } },
        scene: { ents: { pod: tag(one("A slow starter", "blue"), "loading a large file", "amber"),
            ready: tag({ type: "block", x: -10, y: 2, label: "Readiness check", glyph: "ready?", tint: "green", s: 0.95 }, "may I send traffic?", "green"),
            live: tag({ type: "block", x: 2, y: -10, label: "Liveness check", glyph: "alive?", tint: "rose", s: 0.95 }, "are you alive?", "red"),
            svc: { type: "block", x: -3, y: 11, label: "Service", glyph: "svc", tint: "teal", s: 1.0 } },
          links: { r: L("ready", "pod", { style: "dashed" }), l: L("live", "pod", { style: "dashed" }), s: L("svc", "pod") },
          flows: [{ route: ["s"], kind: "req", fail: 0.7, rate: 0.3 }, { route: ["l"], kind: "bad", label: "restart", rate: 0.25 }, { route: ["r"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Each state word points at one cause. <b>Pending</b>: no place. <b>ImagePull</b>: no image. <b>CrashLoop</b>: read the logs.", "<b>OOMKilled</b>: the memory limit. Running but not ready: the <b>readiness check</b>. Nothing behind the service: the <b>labels</b>.", "Look in order: get pods, describe, logs.", "If it began with the last change, <b>put it back first</b> and think second.", "Readiness holds traffic back. Liveness restarts. Never swap them."],
        callout: { kind: "next", text: "Below, read ten things the cluster showed you and pick the cause of each." },
        metrics: { state: "5 words", restarts: null },
        frame: "all",
        scene: BOARD,
      },
    ],
  };
})();
