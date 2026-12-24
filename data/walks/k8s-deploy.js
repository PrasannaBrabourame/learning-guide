/* Walkthrough on the deploy tab: an app from the recipe to a rollback, through a cluster. */
(window.WALKS = window.WALKS || {})["k8s-deploy"] = (function () {
  const laptop = { type: "device", x: -10, y: 10, label: "Your laptop", screen: "violet" };
  const reg = { type: "db", x: -13, y: -7, label: "Registry", tint: "violet" };
  const file = { type: "doc", x: -1, y: 9, lines: 4, label: "shop.yaml", tint: "amber", s: 1.1 };
  const cluster = { type: "zone", x: 1.5, y: -14.5, w: 18, d: 18, label: "the cluster", tint: "teal", labelAt: "right" };
  const cp = { type: "block", x: -2, y: -18, label: "Control plane", glyph: "brain", tint: "orange", s: 0.85 };
  /* each node is a rack of three slots; a lit slot is one copy of the app running there */
  const node = (i, x, y, lit) => ({ type: "rack", x, y, n: 3, label: "Node " + i, tint: "blue", s: 1.0, lit });
  const N1 = [5, -1], N2 = [10, -6], N3 = [15, -11];
  /* the running copies: one square each, the number on it is its version */
  const V4 = { t: "green", g: "1.4" }, V5 = { t: "blue", g: "1.5" };
  const copies = (n, fill) => ({ type: "cells", x: 8, y: -24, n, cols: 3, fill, s: 1.9, label: "Running copies" });
  const users = { type: "crowd", x: 11, y: 11, label: "Users", tint: "sand", n: 3 };
  const svc = { type: "block", x: 17, y: 1, label: "Service + ingress", glyph: "door", tint: "teal", s: 0.8 };
  const L = (from, to, extra) => Object.assign({ from, to, heads: "both" }, extra);
  const nine = (v) => Array.from({ length: 9 }, () => v);
  /* the cluster with the file applied: lit is the lights on each node, fill the running copies */
  const running = (lit, fill, extra) => {
    const s = {
      ents: { cluster, laptop, reg: Object.assign({}, reg, { tags: [{ text: "shop:1.4", tone: "green" }] }), file, cp,
        n1: node(1, N1[0], N1[1], lit[0]), n2: node(2, N2[0], N2[1], lit[1]), n3: node(3, N3[0], N3[1], lit[2]), copies: copies(fill.length, fill) },
      links: {
        k: L("file", "cp", { heads: "end", label: "kubectl apply", labelAt: 0.3 }),
        p1: L("reg", "n1", { heads: "end", style: "dashed" }),
        w1: L("cp", "n1", { style: "dashed", heads: "end" }), w2: L("cp", "n2", { style: "dashed", heads: "end" }), w3: L("cp", "n3", { style: "dashed", heads: "end" }),
      },
      flows: [{ route: ["w1"], kind: "ping", rate: 0.25 }, { route: ["w2"], kind: "ping", rate: 0.25 }, { route: ["w3"], kind: "ping", rate: 0.25 }],
    };
    if (extra) extra(s);
    return s;
  };
  /* the door: users reach the service, the service picks a pod on any node */
  const door = (s, n) => {
    s.ents.users = Object.assign({}, users, { n: n || 3 }); s.ents.svc = svc;
    s.links.u = L("users", "svc"); s.links.s1 = L("svc", "n1", { heads: "end" }); s.links.s2 = L("svc", "n2", { heads: "end" }); s.links.s3 = L("svc", "n3", { heads: "end" });
  };
  return {
    title: "Deploy an app: from the recipe to the rollback",
    summary: "Pack the app into an image, push it to a registry, write down what you want in one file, and hand it to the cluster. Then open the door, scale it, update it, and put the old version back when the new one is bad.",
    plain: "deploying to a cluster is not a list of commands to run on a server. It is: bake the app into an image and put the image on a shelf the cluster can reach. Then write what you want in a file (which image, how many copies, which door) and hand the file over with one command. The cluster works out the steps. Scaling is a number in the file. An update is a version in the file. A rollback is one command.",
    reallife: "Shipping through a port instead of sailing the cargo yourself. You pack the box once and leave it at the depot. You pin one standing order on the board: this box, three of them on the move, through this gate. The harbour master works out which ships. Change the order and the port works out the difference.",
    startby: "Press Next to take one app from a Dockerfile to a rollback. Each lit slot on a node is one copy running, and each square in Running copies shows its version. Arrow keys work too.",
    terms: [
      ["control plane", "the brain of the cluster: it keeps the list of what you asked for and makes the nodes match it"],
      ["cluster", "the group of computers Kubernetes manages as one"],
      ["node", "one computer in the cluster"],
      ["pod", "the smallest thing Kubernetes runs: one or more containers that live together"],
      ["Dockerfile", "the short recipe Docker follows to build an image, one instruction per line"],
      ["autoscaler", "the part that adds and removes copies, or nodes, as the load changes"],
      ["image", "the baked, unchanging copy of an app and everything it needs; a container is an image running"],
      ["registry", "the shelf images are pushed to and pulled from, so any node can fetch exactly the one you built"],
      ["YAML", "the plain-text format the files are written in: names, colons and indentation instead of brackets"],
      ["Deployment", "your written wish: this image, this many copies, updated this way; Kubernetes keeps the pods matching it"],
      ["containerPort", "the door number the app listens on inside its container: 8080 here"],
      ["kubectl", "the command-line tool you talk to the cluster with: apply a file, list pods, read logs"],
      ["replicas", "how many copies of the pod you want running at once"],
      ["image tag", "the version label after the colon in an image name, such as shop:1.4"],
      ["service", "one steady address that sends traffic to the pods whose labels match"],
      ["ingress", "the one door from the internet into the cluster, routing by site name to the right service"],
      ["readiness check", "a small test the cluster runs on a pod to decide whether to send it traffic yet"],
      ["rolling update", "replacing old copies with new ones a few at a time, so the app never goes fully down"],
      ["rollout undo", "the kubectl command that puts the previous version back"],
      ["rollback", "putting the previous version back with one command, because the cluster kept it"],
      ["get pods", "the kubectl command that lists every pod with its state word"],
    ],
    metrics: [{ k: "where", label: "The app is" }, { k: "copies", label: "Copies" }, { k: "version", label: "Version" }, { k: "cmd", label: "Last command" }],
    legend: [{ kind: "write", label: "an image moving" }, { kind: "req", label: "a request" }, { kind: "ping", label: "the control plane placing pods" }, { kind: "bad", label: "a failed request" }],
    goals: [
      { text: "Build an image and push it to a registry", step: 2 },
      { text: "Write the wish in one file and apply it", step: 4 },
      { text: "Open the door and scale by changing a number", step: 6 },
      { text: "Roll out a version and roll it back", step: 8 },
    ],
    steps: [
      {
        short: "The code", chapter: "problem", title: "An app on your laptop",
        body: ["The shop app works on your laptop. <b>Users cannot use your laptop.</b> Between here and them: an image, a shelf for it, a cluster, and one file.", "Every step below is one of those four."],
        metrics: { where: "your laptop", copies: 0, version: null, cmd: null },
        focus: ["laptop", "users"],
        scene: { ents: { laptop: Object.assign({}, laptop, { tags: [{ text: "shop/, works here", tone: "violet" }] }), users: Object.assign({}, users, { state: "dim", tags: [{ text: "cannot reach it", tone: "red" }] }) }, links: { gap: L("users", "laptop", { style: "off", heads: "none" }) }, flows: [] },
      },
      {
        short: "Build, push", chapter: "technique", title: "Bake an image and push it to the registry",
        body: ["<code>docker build</code> follows the five-line recipe and bakes the app into an <b>image</b>, tagged 1.4 by <code>-t registry.example/shop:1.4</code>. Then <code>docker push</code> puts it on the <b>registry</b>, a shelf every node in the cluster can reach.", "From now on, nothing on your laptop matters. The image is the thing."],
        changes: ["+ Image shop:1.4 built from the Dockerfile", "+ Pushed to the registry"],
        metrics: { where: "the registry", copies: 0, version: "1.4", cmd: "docker push" },
        focus: ["laptop", "reg"],
        scene: { ents: { laptop, reg: Object.assign({}, reg, { tags: [{ text: "shop:1.4", tone: "green" }] }) }, links: { b: L("laptop", "reg", { heads: "end", label: "docker push" }) }, flows: [{ route: ["b"], kind: "write", rate: 0.5 }] },
      },
      {
        short: "The file", chapter: "technique", title: "Write what you want, in one file",
        body: ["Not what to do: <b>what you want</b>. <em>kind: Deployment. image: shop:1.4. replicas: 3. containerPort: 8080.</em> Twelve lines of plain text.", "This file is the whole deployment. It goes in the repository next to the code. From now on, every change to how the app runs is a change to this file."],
        callout: { kind: "idea", text: "The file says what the world should look like. The cluster's job is to make it so, and keep it so." },
        table: { head: ["Line", "Says"], rows: [["kind", "Deployment"], ["image", "shop:1.4"], ["replicas", "3 copies"], ["containerPort", "8080"]] },
        metrics: { where: "the registry", copies: 0, version: "1.4", cmd: null },
        focus: ["laptop", "file"],
        scene: (s) => { s.links = {}; s.flows = []; s.ents.file = Object.assign({}, file, { tags: [{ text: "12 lines", tone: "amber" }] }); return s; },
      },
      {
        short: "Apply", chapter: "technique", title: "Hand it over: kubectl apply",
        body: ["<code>kubectl apply -f shop.yaml</code> sends the file to the <b>control plane</b>. It reads it, sees three copies are wanted and none exist, and places <b>one pod on each node</b>. Each node pulls shop:1.4 from the registry and starts it.", "Thirty seconds later, <code>kubectl get pods</code> shows three Running. You did not pick a node, pull an image or start anything."],
        table: { head: ["", "Copies"], rows: [["Wanted", "3"], ["Running before", "0"], ["Placed", "one per node"]] },
        changes: ["+ kubectl apply", "+ Three pods placed, image pulled, running"],
        metrics: { where: "the cluster", copies: { v: 3, tone: "green" }, version: "1.4", cmd: "kubectl apply" },
        scene: running([1, 1, 1], [V4, V4, V4], (s) => { s.flows.push({ route: ["k"], rate: 0.4 }, { route: ["p1"], kind: "write", rate: 0.3 }); }),
      },
      {
        short: "The door", chapter: "technique", title: "A service and an ingress: now users can reach it",
        body: ["Three running pods and nobody can reach them. Two more small files fix that. A <b>service</b> is one steady address in front of any pod labelled app=shop. An <b>ingress</b> sends shop.example through the front door to that service.", "Apply both. Users type the address, the ingress routes it, the service picks a pod. The app is live."],
        pair: [{ title: "Service", text: "one steady address in front of every pod labelled app=shop", tone: "teal" }, { title: "Ingress", text: "sends shop.example through the front door to that service", tone: "blue" }],
        changes: ["+ service.yaml and ingress.yaml, applied", "+ shop.example is live"],
        metrics: { where: { v: "live", tone: "green" }, copies: { v: 3, tone: "green" }, version: "1.4", cmd: "kubectl apply" },
        focus: ["users", "svc", "n1", "n3"],
        scene: running([1, 1, 1], [V4, V4, V4], (s) => { door(s); s.flows = [{ route: ["u"], bounce: true, rate: 0.5 }, { route: ["s1"], rate: 0.25 }, { route: ["s2"], rate: 0.25 }, { route: ["s3"], rate: 0.25 }]; }),
      },
      {
        short: "Scale", chapter: "technique", title: "Scale: change a number",
        body: ["Traffic grows. Change <em>replicas: 3</em> to <em>replicas: 9</em> and apply. The control plane sees <b>six are missing</b> and places them wherever there is room.", "That is the whole scaling procedure. An autoscaler can change the number for you, by the processor load, if you ask it to."],
        changes: ["~ replicas: 3 → 9", "+ Six more pods placed"],
        metrics: { where: { v: "live", tone: "green" }, copies: { v: 9, tone: "green" }, version: "1.4", cmd: "kubectl apply" },
        scene: running([3, 3, 3], nine(V4), (s) => { door(s, 5); s.ents.file = Object.assign({}, file, { tags: [{ text: "replicas: 9", tone: "amber" }] }); s.ents.cp = Object.assign({}, cp, { tags: [{ text: "wants 9", tone: "amber" }] }); s.flows = [{ route: ["u"], bounce: true, rate: 1 }, { route: ["s1"], rate: 0.5 }, { route: ["s2"], rate: 0.5 }, { route: ["s3"], rate: 0.5 }, { route: ["k"], rate: 0.3 }, { route: ["w1"], kind: "ping", rate: 0.4 }, { route: ["w2"], kind: "ping", rate: 0.4 }, { route: ["w3"], kind: "ping", rate: 0.4 }]; }),
      },
      {
        short: "Update", chapter: "technique", title: "Update: change a version",
        body: ["Version 1.5 is built and pushed. Change the tag in the file, apply. The control plane starts <b>one new pod</b>, waits for its <b>readiness check</b> to pass, then stops one old pod, and repeats.", "At every moment at least nine copies take traffic. Nobody saw a blank page."],
        table: { head: ["Turn", "The cluster"], rows: [["1", "starts one 1.5 copy"], ["2", "waits for its readiness check"], ["3", "stops one 1.4 copy"], ["4", "repeats until all are 1.5"]] },
        changes: ["~ image: shop:1.4 → shop:1.5", "~ Pods replaced one at a time"],
        metrics: { where: { v: "live", tone: "green" }, copies: { v: 9, tone: "green" }, version: "1.4 → 1.5", cmd: "kubectl apply" },
        scene: running([3, ["ok", "ok", "busy"], 3], [V5, V5, V5, V5, V5, V4, V4, V4, V4], (s) => { door(s, 5); s.ents.file = Object.assign({}, file, { tags: [{ text: "image: shop:1.5", tone: "amber" }] }); s.ents.cp = Object.assign({}, cp, { tags: [{ text: "wants shop:1.5", tone: "amber" }] }); s.ents.reg.tags = [{ text: "shop:1.4 · shop:1.5", tone: "green" }]; s.flows = [{ route: ["u"], bounce: true, rate: 0.8 }, { route: ["s1"], rate: 0.4 }, { route: ["s3"], rate: 0.4 }, { route: ["p1"], kind: "write", rate: 0.4 }, { route: ["w2"], kind: "ping", rate: 0.5 }]; }),
      },
      {
        short: "Rollback", chapter: "solution", title: "1.5 is bad: put 1.4 back",
        body: ["Ten minutes in, the error rate climbs: 1.5 has a bug. <code>kubectl rollout undo deployment/shop</code>. The cluster <b>kept the previous version</b> and rolls it back out the same careful way, one pod at a time.", "Two minutes, no outage, and now you have time to read the logs."],
        callout: { kind: "tip", text: "Put the last version back first and think second. The cluster made that cheap on purpose." },
        table: { head: ["Command", "Does"], rows: [["kubectl apply", "hands the file over"], ["kubectl get pods", "shows what is running"], ["kubectl logs", "reads one pod's output"], ["kubectl rollout undo", "puts the last version back"]] },
        changes: ["~ kubectl rollout undo", "~ Every pod back on 1.4"],
        metrics: { where: { v: "live", tone: "green" }, copies: { v: 9, tone: "green" }, version: { v: "1.4, rolled back", tone: "amber" }, cmd: "kubectl rollout undo" },
        focus: ["cp", "copies"],
        scene: running([3, 3, 3], nine(V4), (s) => { door(s, 5); s.ents.reg.tags = [{ text: "shop:1.4 · shop:1.5", tone: "green" }]; s.ents.cp = Object.assign({}, cp, { tags: [{ text: "rollout undo", tone: "amber" }] }); delete s.links.k; s.flows = [{ route: ["u"], bounce: true, rate: 0.8 }, { route: ["s1"], rate: 0.4 }, { route: ["s2"], rate: 0.4 }, { route: ["s3"], rate: 0.4 }, { route: ["w1"], kind: "ping", rate: 0.4 }, { route: ["w2"], kind: "ping", rate: 0.4 }, { route: ["w3"], kind: "ping", rate: 0.4 }]; }),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Build</b> an image from the recipe, <b>push</b> it to the registry.", "Write the <b>wish</b> in one file: image, replicas, port. <b>kubectl apply</b> hands it over; the cluster does the steps.", "A <b>service</b> and an <b>ingress</b> open the door.", "<b>Scale</b> is a number; an <b>update</b> is a version, rolled out one pod at a time behind a readiness check.", "<b>Rollback</b> is one command. Put it back first, think second."],
        callout: { kind: "next", text: "The next tab asks when a cluster is worth its cost. The one after shows how to read a pod that says something you do not understand." },
        metrics: { where: { v: "live", tone: "green" }, copies: { v: 9, tone: "green" }, version: "1.4", cmd: null },
        frame: "all",
        scene: (s) => { s.ents.cp = cp; s.links.k = L("file", "cp", { heads: "end", label: "kubectl apply", labelAt: 0.3 }); s.flows = [{ route: ["u"], bounce: true, rate: 0.6 }, { route: ["s2"], rate: 0.4 }]; return s; },
      },
    ],
    page: "k8s", pane: "kdeploy",
  };
})();
