/* Walkthrough on the Containers first tab: an app that works on one laptop, a five-line Dockerfile, the image Docker
   bakes from it in layers, the registry it is pushed to, and the container a server runs. Then why line order makes
   rebuilds fast, why fifty containers fit where five virtual machines would, where the virtual machine still wins, and
   why data lives on a volume. Facts are the tab's and its two sorters'. */
(window.WALKS = window.WALKS || {})["k8s-kbox"] = (function () {
  const tag = (e, text, tone, more) => Object.assign({}, e, { tags: [{ text, tone }].concat(more || []) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const copy = (e, more) => Object.assign({}, e, more);
  /* act 1: from the laptop to a server */
  const laptop = { type: "device", x: -5, y: 11, label: "Your laptop", screen: "blue", s: 1.1 };
  const recipe = { type: "doc", x: -10, y: 0, lines: 4, label: "Dockerfile", tint: "paper", s: 1.2 };
  const LAYERS = [{ text: "CMD: start the app", tint: "violet" }, { text: "EXPOSE 8080", tint: "teal" }, { text: "RUN: install libraries", tint: "amber" }, { text: "COPY: the app's files", tint: "blue" }, { text: "FROM: a slim Python base", tint: "slate" }];
  const image = (items) => ({ type: "layers", x: -4, y: -8, label: "The image", items, s: 1.0 });
  const plain = (n) => image(Array.from({ length: n }, (_, i) => ({ tint: ["violet", "teal", "amber", "blue", "slate", "slate"][i] })));
  const registry = { type: "db", x: 4, y: -14, label: "Registry", tint: "teal", s: 1.15 };
  const server = (lit) => ({ type: "rack", x: 12, y: -4, n: 3, label: "A server", tint: "slate", s: 1.2, lit });
  const users = { type: "crowd", x: 19, y: -5, n: 3, label: "Users", tint: "sand" };
  /* act 2: one server's worth of containers against one server's worth of virtual machines */
  const ctr = { type: "cells", x: -5, y: 5, n: 50, cols: 10, s: 0.9, fill: 50, tint: "blue", label: "One server: 50 containers" };
  const vms = { type: "cells", x: 6, y: -6, n: 5, cols: 3, s: 2.6, fill: 5, tint: "orange", glyphs: ["OS", "OS", "OS", "OS", "OS"], label: "One server: 5 virtual machines" };
  const box = (x, y, label, state) => ({ type: "block", x, y, label, glyph: "app", tint: "blue", s: 1.1, state });
  const vol = { type: "db", x: 6, y: 6, label: "A volume", tint: "green", s: 1.2 };
  return {
    title: "Containers first: a box, not a pretend computer",
    summary: "Five recipe lines bake your app into an image, the image goes to a registry, and any server runs it as a container. Order the lines well and rebuilds are fast. Fifty containers fit where five virtual machines would, and data lives on a volume.",
    plain: "\"it works on my machine\" is the oldest excuse in software, and a container ends it. A short recipe says what goes in the box. Docker bakes it into an image that runs the same anywhere. This walk follows one app from a laptop to a server, then sets the container beside the virtual machine.",
    reallife: "A ready meal against a recipe. The recipe turns out differently in every kitchen, depending on the oven and what is in the cupboard. The ready meal was put together once, sealed, and tastes the same in any microwave.",
    startby: "Press Next to watch the app fail on a server, then follow the recipe from the laptop to the registry. Arrow keys work too.",
    terms: [
      ["container", "your app packed in a box with everything it needs, running; a running image"],
      ["server", "a computer that runs programs for other people over the network"],
      ["library", "ready-made code that your app builds on and needs installed"],
      ["Docker", "the tool that builds images and runs containers on one computer"],
      ["Dockerfile", "the short recipe Docker follows to build an image, one instruction per line"],
      ["image", "the baked, unchanging copy of an app and everything it needs"],
      ["base image", "the ready-made image a recipe starts from, such as a slim Linux with a language already installed"],
      ["Python", "a programming language; the app in the recipe is written in it"],
      ["Linux", "a free operating system that most servers run"],
      ["recipe lines", "FROM names the base image to start from. COPY puts files from your folder into the image. RUN runs a command while the image is built, such as installing libraries. EXPOSE names the door the app listens on, and opens nothing by itself. CMD names the program to start when the container runs"],
      ["8080", "the number of the door, or port, the app listens on"],
      ["port", "a numbered door on a server that a program listens on"],
      ["layer", "what each recipe line adds on top of the one before; unchanged layers are reused"],
      ["registry", "the shelf images are pushed to and pulled from"],
      ["push", "send an image up to the registry"],
      ["pull", "fetch an image down from the registry"],
      ["VM", "short for virtual machine"],
      ["virtual machine", "a whole pretend computer, with its own operating system, running inside a real one"],
      ["operating system", "the software that runs a computer and shares it out between programs"],
      ["OS", "short for operating system"],
      ["kernel", "the core of the operating system that talks to the hardware; containers on one computer all share it"],
      ["Windows", "an operating system; its software cannot run in a container on a Linux computer"],
      ["Kubernetes", "the manager that runs many containers across many computers and keeps the number you asked for running"],
      ["pod", "the smallest thing Kubernetes runs: one or more containers that live together"],
      ["node", "one computer in a cluster; very often a virtual machine"],
      ["cluster", "the group of computers Kubernetes manages as one"],
      ["volume", "storage attached to a container that outlives it"],
      ["disposable", "made to be thrown away and replaced without loss"],
    ],
    metrics: [{ k: "lines", label: "Recipe lines" }, { k: "fit", label: "On one server" }],
    legend: [{ kind: "req", label: "the app, or an image, on the move" }, { kind: "write", label: "a build step" }, { kind: "bad", label: "a failure" }, { kind: "res", label: "data coming back" }],
    goals: [
      { text: "What the five lines of a Dockerfile do", step: 2 },
      { text: "Image, container and registry", step: 4 },
      { text: "Why line order makes rebuilds fast", step: 5 },
      { text: "Container or virtual machine, and when each wins", step: 7 },
      { text: "Where data that matters must live", step: 8 },
    ],
    steps: [
      {
        short: "My machine", chapter: "problem", title: "It works on my machine",
        body: ["Your app runs perfectly on your laptop. Copied to a server, it fails: a different setup, a missing library. \"It works on my machine\" is the oldest excuse in software.", "A <b>container</b> ends it. The app travels with everything it needs, so it runs the same on a laptop, on a server and in a cluster."],
        pair: [{ title: "Without a container", text: "works here, fails there", tone: "red" }, { title: "With one", text: "exactly your app, everywhere", tone: "green" }],
        metrics: { lines: null, fit: null },
        scene: { ents: { laptop: tag(laptop, "works on my machine", "green"), server: tag(server(["bad", "bad", "bad"]), "fails here", "red"), users },
          links: { m: L("laptop", "server"), u: L("users", "server") },
          flows: [{ route: ["m"], kind: "bad", label: "the app", rate: 0.3 }, { route: ["u"], kind: "req", back: "bad", bounce: true, rate: 0.35 }] },
      },
      {
        short: "The recipe", chapter: "concept", title: "A recipe in five lines",
        body: ["You write a short recipe, a <b>Dockerfile</b>. It says which base to start from, which files to copy in, what to install and what command to run.", "Nearly every image on the internet is built from the same <b>five moves</b>."],
        table: { head: ["Line", "Does"], rows: [["FROM", "start from a base image"], ["COPY", "put the app's files in"], ["RUN", "install, while building"], ["EXPOSE", "name the door: 8080"], ["CMD", "what to start"]] },
        callout: { kind: "warn", text: "RUN works while the image is built. CMD works when the container starts. Mixing them up is the commonest Dockerfile mistake." },
        metrics: { lines: "5", fit: null },
        focus: ["laptop", "recipe"],
        scene: (p) => { p.ents = { laptop, recipe: tag(recipe, "5 lines", "blue"), server: server(["off", "off", "off"]) };
          p.links = { w: L("laptop", "recipe") }; p.flows = [{ route: ["w"], kind: "write", label: "recipe", rate: 0.3 }]; return p; },
      },
      {
        short: "The image", chapter: "how", title: "Docker bakes the recipe into an image",
        body: ["<b>Docker</b> follows the recipe and bakes an <b>image</b>: a frozen, complete copy of your app and everything it needs.", "Each line adds a <b>layer</b> on top of the one before. Unchanged layers are reused, so a rebuild is fast."],
        callout: { kind: "tip", text: "EXPOSE only names the door the app listens on. It opens nothing by itself, but tools and people read it." },
        metrics: { lines: "5", fit: null },
        focus: ["recipe", "image"],
        scene: (p) => { p.ents.image = tag(image(LAYERS), "frozen, complete", "blue"); p.ents.recipe = copy(recipe);
          p.links.b = L("recipe", "image"); p.flows = [{ route: ["b"], kind: "write", label: "bake", rate: 0.35 }]; return p; },
      },
      {
        short: "Registry", chapter: "how", title: "Push it to a registry, run it anywhere",
        body: ["The image is <b>pushed</b> to a <b>registry</b>, the shelf images are kept on. A server on the other side of the world <b>pulls</b> exactly the one you built.", "When the server runs the image, that running copy is a <b>container</b>. The users get exactly your app."],
        table: { head: ["Word", "Means"], rows: [["Image", "the baked, unchanging copy"], ["Container", "that image, running"], ["Registry", "the shelf images live on"]] },
        metrics: { lines: "5", fit: null },
        focus: ["image", "registry", "server", "users"],
        scene: (p) => { p.ents.image = plain(5); p.ents.registry = tag(registry, "push, then pull", "teal");
          p.ents.server = tag(server(["ok", "ok", "ok"]), "a container: the image running", "green"); p.ents.users = users;
          p.links = { w: L("laptop", "recipe"), b: L("recipe", "image"), p: L("image", "registry"), d: L("registry", "server"), u: L("users", "server") };
          p.flows = [{ route: ["p"], kind: "req", label: "push", rate: 0.3 }, { route: ["d"], kind: "req", label: "pull", rate: 0.3 }, { route: ["u"], kind: "req", back: "res", bounce: true, rate: 0.35 }]; return p; },
      },
      {
        short: "Line order", chapter: "technique", title: "Order the lines: what changes most goes last",
        body: ["This recipe copies all the code, then installs the libraries. So every code change rebuilds the <b>install layer</b>, and every library is installed again.", "Copy the <b>list of libraries</b> first and install, then copy the code. A code change now leaves the install layer untouched, and the rebuild takes seconds."],
        pair: [{ title: "Code copied first", text: "a code change reinstalls every library", tone: "red" }, { title: "Library list first", text: "a code change rebuilds in seconds", tone: "green" }],
        callout: { kind: "idea", text: "Layers stack. Change the base and every layer above it is rebuilt. Change the last line, and only that layer is." },
        changes: ["~ COPY the library list, RUN the install, then COPY the code", "~ Recipe: 5 lines → 6"],
        metrics: { lines: { v: "6", tone: "green" }, fit: null },
        focus: ["laptop", "recipe", "image"],
        scene: (p) => { for (const k of ["registry", "users"]) delete p.ents[k]; p.ents.server = server(["off", "off", "off"]);
          p.ents.laptop = tag(laptop, "a code change", "amber"); p.ents.recipe = tag(recipe, "6 lines", "blue");
          p.ents.image = tag(image([{ text: "CMD: rebuilt", tint: "amber" }, { text: "EXPOSE: rebuilt", tint: "amber" }, { text: "COPY the code: rebuilt", tint: "amber" }, { text: "RUN install: reused", tint: "green" }, { text: "COPY the list: reused", tint: "green" }, { text: "FROM: reused", tint: "green" }]), "install layer reused", "green");
          p.links = { w: L("laptop", "recipe"), b: L("recipe", "image") };
          p.flows = [{ route: ["w"], kind: "write", label: "change", rate: 0.3 }, { route: ["b"], kind: "write", rate: 0.35 }]; return p; },
      },
      {
        short: "Not a VM", chapter: "concept", title: "A container is not a virtual machine",
        body: ["A <b>virtual machine</b> is a whole pretend computer with its own operating system: gigabytes, minutes to start.", "A container shares the computer's <b>operating system</b> and packs only your app and its libraries: megabytes, a second to start. So <b>fifty</b> containers fit where five virtual machines would."],
        table: { head: ["", "Container", "Virtual machine"], rows: [["Size", "megabytes", "gigabytes"], ["Starts in", "a second", "minutes"], ["Per server", "fifty", "five"]] },
        metrics: { lines: "6", fit: { v: "50, not 5", tone: "green" } },
        scene: { ents: { ctr: tag(ctr, "one shared kernel", "blue"), vms: tag(vms, "an OS each", "orange"), image: Object.assign(plain(5), { x: -12, y: -5, s: 0.7, label: "The image" }) },
          links: { r: L("image", "ctr") }, flows: [{ route: ["r"], kind: "req", rate: 0.5, max: 4 }] },
      },
      {
        short: "VM wins", chapter: "tradeoff", title: "Where the virtual machine still wins",
        body: ["A shared kernel is a shared surface. When two customers must never share one, a <b>virtual machine</b> gives the strongest wall. It can also run Windows software on a Linux computer.", "The two usually meet in a cluster. Kubernetes <b>pods</b> hold containers, and the <b>nodes</b> they run on are very often virtual machines."],
        table: { head: ["You need", "Choose"], rows: [["Start in a second", "a container"], ["Fifty on one server", "containers"], ["Windows on Linux", "a virtual machine"], ["The strongest wall", "a virtual machine"]] },
        metrics: { lines: "6", fit: "50, not 5" },
        scene: (p) => { delete p.ents.image; p.links = {}; p.flows = []; p.ents.node = { type: "zone", x: -11, y: 0.5, w: 12.5, d: 9, label: "A node: often a virtual machine", labelAt: "back", tint: "orange" };
          p.ents.ctr = copy(ctr, { label: "Pods: containers" }); p.ents.vms = tag(vms, "strongest wall", "green", [{ text: "Windows on Linux", tone: "muted" }]); return p; },
      },
      {
        short: "Keep data", chapter: "insight", title: "Throw the box away, keep the data",
        body: ["Containers and virtual machines are both <b>disposable</b> by design. Throw one away, and everything written inside it is lost.", "Data that matters lives on a <b>volume</b> or a disk that outlives the box. A fresh container then picks up where the old one stopped."],
        pair: [{ title: "Written inside", text: "gone with the container", tone: "red" }, { title: "On a volume", text: "outlives the box", tone: "green" }],
        metrics: { lines: "6", fit: "50, not 5" },
        scene: { ents: { old: tag(box(-6, 6, "Old container", "dead"), "thrown away", "red"), fresh: tag(box(6, -6, "New container"), "same data", "green"), vol: tag(vol, "outlives the box", "green") },
          links: { a: L("old", "vol", { style: "dashed" }), b: L("vol", "fresh") }, flows: [{ route: ["b"], kind: "res", rate: 0.35 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>Dockerfile</b> is five moves: FROM, COPY, RUN, EXPOSE and CMD.", "Docker bakes it into an <b>image</b>, pushed to a <b>registry</b>. A running image is a <b>container</b>.", "Order the lines so what changes most comes <b>last</b>.", "A container shares the operating system: megabytes, a second, <b>fifty</b> to a server. A virtual machine is a whole computer: <b>five</b>.", "Keep data that matters on a <b>volume</b>, never only inside the box."],
        callout: { kind: "next", text: "Below, sort ten statements into container, virtual machine or both. Then name the recipe line behind eight descriptions." },
        metrics: { lines: "6", fit: "50, not 5" },
        frame: "all",
        scene: { ents: { recipe, image: plain(6), registry, server: server(["ok", "ok", "ok"]), vol: copy(vol, { x: 16, y: 4 }) },
          links: { b: L("recipe", "image"), p: L("image", "registry"), d: L("registry", "server"), v: L("server", "vol", { heads: "both" }) },
          flows: [{ route: ["p"], kind: "req", rate: 0.3 }, { route: ["d"], kind: "req", rate: 0.3 }, { route: ["v"], kind: "res", bounce: true, rate: 0.3 }] },
      },
    ],
  };
})();
