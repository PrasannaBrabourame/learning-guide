/* Walkthrough on the Pick a tool tab: one project, a booking flow sketched on a napkin, travels through all three
   tools in order. What you hold decides the tool: a picture goes to Stitch, an idea to AI Studio, a folder of code
   to Antigravity. A bar behind each tool shows how well it fits, and the tallest one moves as the project grows. */
(window.WALKS = window.WALKS || {})["vibe-vtools"] = (function () {
  const you = { type: "person", x: -12, y: 8, label: "You", s: 1.3 };
  const tools = {
    stitch: { type: "block", x: -8, y: 0, label: "Stitch", glyph: "draw", tint: "rose", s: 1.15 },
    studio: { type: "block", x: -2, y: -6, label: "AI Studio", glyph: "app", tint: "blue", s: 1.15 },
    anti: { type: "block", x: 4, y: -12, label: "Antigravity", glyph: "agents", tint: "violet", s: 1.15 },
  };
  /* how well each tool fits what you hold, as the tool chooser on this tab scores it; each bar stands at its tool's right */
  const fit = (x, y, v, tint, win) => ({ type: "bar", x, y, v, max: 11, h: 40, ghost: true, tint, w: 1.2, tags: win ? [{ text: "open first", tone: "green" }] : [] });
  const bars = (s, t, a) => {
    const top = Math.max(s, t, a);
    return {
      fs: fit(-6, -2.5, s, "rose", s === top), ft: fit(0, -8.5, t, "blue", t === top), fa: fit(6, -14.5, a, "violet", a === top),
    };
  };
  const sketch = { type: "doc", x: -7, y: 11, lines: 3, label: "Napkin sketch", s: 1.2 };
  const screens = { type: "cells", x: -2, y: 6, n: 5, cols: 5, s: 1.2, tint: "rose", label: "Five linked screens", tags: [{ text: "export to Figma", tone: "violet" }] };
  const app = { type: "device", x: 4, y: 0, s: 1.2, label: "Live preview", screen: "blue" };
  const folder = { type: "cells", x: 10, y: -6, n: 12, cols: 4, s: 1.1, tint: "slate", label: "Folder of code", tags: [{ text: "history in git", tone: "muted" }] };
  const agent = (x, y, label) => ({ type: "chip", x, y, glyph: "agent", s: 0.85, tint: "violet", label });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Start from what is in your hand",
    summary: "One project travels through Google's three vibe-coding tools: a napkin sketch becomes screens in Stitch, the screens become a working app in AI Studio, and when it grows into a folder of code with tests, agents take over in Antigravity.",
    plain: "Google offers three places to vibe-code, and the right one depends on what you hold when you start. A picture of a screen points to Stitch. An idea you want to see fast points to AI Studio. A real task in a folder of code points to Antigravity. This walk follows one project, a booking flow sketched on a napkin, through all three in that order. A bar behind each tool shows how well it fits, and the tallest bar moves as the project grows.",
    reallife: "Building a home extension. An architect turns your sketch into proper drawings. A builder puts up a first room quickly so you can stand in it. When the work spreads to wiring, plumbing and the roof, a team of trades works on it at once, and someone who knows the trade checks their work.",
    startby: "Press Next to hand the napkin sketch to the first tool. Watch which bar is tallest: that is the tool to open first. Arrow keys work too.",
    terms: [
      ["vibe-code", "describe the app you want in ordinary words and let an AI tool write the code"],
      ["Stitch", "Google's tool for turning sketches, screenshots or descriptions into designed screens"],
      ["AI Studio", "Google's web tool where one prompt becomes a working app with a live preview"],
      ["Antigravity", "Google's downloadable coding tool where you direct AI agents that edit files, run commands and use a browser"],
      ["wireframe", "a bare outline of a screen: boxes where things will go, no colour or detail"],
      ["screenshot", "a picture of what is on a screen"],
      ["canvas", "a big drawing area where screens and their parts are laid out side by side"],
      ["Figma", "a popular design tool for drawing screens"],
      ["export", "copy the work out of one tool so another can open it"],
      ["prompt", "the instructions you type to the AI"],
      ["preview", "the app running live beside the chat, as a user would see it"],
      ["one-click link", "a web address for the app, made by pressing publish once"],
      ["low code", "mostly choosing and configuring, with a little typing"],
      ["prototype", "a quick first version to try an idea"],
      ["code", "the written instructions that make an app work"],
      ["file", "one document of code inside the project"],
      ["git", "the tool that records every change to code so you can go back"],
      ["test", "a small program that checks the real program still works"],
      ["terminal", "the text window where commands are typed to a computer"],
      ["editor", "the program where code is written and changed"],
      ["browser", "the program you open web pages in"],
      ["agent", "an AI that can take actions on its own, not just answer in a chat"],
      ["agent-first", "you give agents a goal, and they plan and act on their own"],
      ["mission control", "the one screen where you start, watch and direct several agents"],
      ["codebase", "all the code files of one project together"],
      ["documentation", "the written notes that explain how the code works"],
      ["database", "where an app stores its records, such as bookings"],
      ["workspace", "the screen where you chat with the build tool, watch the app and publish it"],
    ],
    metrics: [{ k: "hold", label: "What you hold" }, { k: "open", label: "Open first" }, { k: "code", label: "Coding needed" }],
    legend: [{ kind: "req", label: "what you hand over" }, { kind: "write", label: "work the tool makes" }, { kind: "msg", label: "a goal for an agent" }],
    goals: [
      { text: "Which tool a picture, an idea or a folder of code points to", step: 1 },
      { text: "What Stitch makes from a sketch", step: 3 },
      { text: "What AI Studio makes from an idea", step: 4 },
      { text: "When a project moves to Antigravity, and what its agents do", step: 6 },
      { text: "Why many projects pass through all three, in order", step: 7 },
    ],
    steps: [
      {
        short: "Three tools", chapter: "concept", title: "Three tools, three starting points",
        body: ["Google offers three places to vibe-code. The right one depends on <b>what you hold</b> when you start.", "A <b>picture</b> of a screen points to Stitch. An <b>idea</b> you want to see fast points to AI Studio. A real <b>task in a folder of code</b> points to Antigravity."],
        table: { head: ["Tool", "You start with"], rows: [["Stitch", "a picture: a sketch, a wireframe or a screenshot"], ["AI Studio", "an idea you want to see, fast"], ["Antigravity", "a task in a folder of code"]] },
        metrics: { hold: "nothing yet", open: "it depends", code: "it depends" },
        scene: { ents: { stitch: Object.assign({}, tools.stitch, { tags: [{ text: "a picture", tone: "muted" }] }), studio: Object.assign({}, tools.studio, { tags: [{ text: "an idea", tone: "muted" }] }), anti: Object.assign({}, tools.anti, { tags: [{ text: "a folder of code", tone: "muted" }] }) }, links: {}, flows: [] },
      },
      {
        short: "A sketch", chapter: "how", title: "You hold a sketch: open Stitch",
        body: ["The idea starts as a booking flow drawn on a napkin. A <b>picture</b> points to <b>Stitch</b>, which turns sketches, wireframes and screenshots into designed screens.", "It suits designers and product builders, and needs no code. The bars show how well each tool fits what you hold: Stitch is far ahead."],
        metrics: { hold: "a sketch", open: { v: "Stitch", tone: "violet" }, code: { v: "none", tone: "green" } },
        focus: ["you", "sketch", "stitch", "fs", "ft", "fa"],
        scene: (p) => { for (const k of ["stitch", "studio", "anti"]) p.ents[k] = tools[k]; p.ents.you = you; p.ents.sketch = sketch; Object.assign(p.ents, bars(8, 3, 0)); p.links.h1 = L("sketch", "stitch"); p.flows = [{ route: ["h1"], kind: "req", label: "sketch", rate: 0.4 }]; return p; },
      },
      {
        short: "Screens", chapter: "how", title: "Several linked screens at once",
        body: ["Stitch works on a <b>visual canvas</b> of screens and their parts. From one sketch it draws <b>five linked screens</b> at once, and you can try three colour schemes before anyone builds anything.", "When the design team wants them, the screens <b>export to Figma</b>, a popular design tool."],
        changes: ["+ Five linked screens from one sketch", "+ Ready to export to Figma"],
        metrics: { hold: "five screens", open: { v: "Stitch", tone: "violet" }, code: { v: "none", tone: "green" } },
        focus: ["sketch", "stitch", "screens"],
        scene: (p) => { p.ents.screens = screens; p.links.w1 = L("stitch", "screens"); p.flows = [{ route: ["h1"], kind: "req", label: "sketch", rate: 0.3 }, { route: ["w1"], kind: "write", rate: 0.6 }]; return p; },
      },
      {
        short: "Make it work", chapter: "how", title: "You want it working by tomorrow: open AI Studio",
        body: ["Now you want a working version and a <b>link to share</b> at tomorrow's meeting, and you cannot code. An <b>idea</b> you want to see fast points to <b>AI Studio</b>, and its bar is now the tallest.", "One prompt, with the screens attached, becomes a working app with a <b>live preview</b>. No code or low code, and publishing is one click."],
        changes: ["~ The tallest bar: Stitch → AI Studio", "+ A working app with a live preview", "+ A link to share, in one click"],
        metrics: { hold: "screens and an idea", open: { v: "AI Studio", tone: "violet" }, code: { v: "none", tone: "green" } },
        focus: ["screens", "studio", "app", "fs", "ft", "fa"],
        scene: (p) => { delete p.ents.sketch; delete p.links.h1; Object.assign(p.ents, bars(2, 8, 1)); p.ents.screens = Object.assign({}, screens, { tags: [] }); p.ents.app = app; p.links.h2 = L("screens", "studio"); p.links.w2 = L("studio", "app"); p.flows = [{ route: ["h2"], kind: "req", label: "screens", rate: 0.4 }, { route: ["w2"], kind: "write", rate: 0.6 }]; return p; },
      },
      {
        short: "It grows", chapter: "problem", title: "It grows into a real project",
        body: ["Weeks later the prototype is a <b>folder of code</b>: many files, with its history in <b>git</b>. It needs <b>tests</b>, and tests run in the <b>terminal</b>.", "A fresh preview cannot open a folder of code, so AI Studio's bar falls and Antigravity's rises. This job has outgrown the preview."],
        changes: ["+ A folder of many files, with history", "+ Tests to run in the terminal", "~ The tallest bar: AI Studio → Antigravity"],
        metrics: { hold: "a folder of code", open: { v: "Antigravity", tone: "violet" }, code: { v: "someone reviews", tone: "amber" } },
        focus: ["app", "folder", "fs", "ft", "fa"],
        scene: (p) => { delete p.ents.screens; delete p.links.w1; delete p.links.h2; p.ents.app = Object.assign({}, app, { tags: [{ text: "cannot open a folder", tone: "amber" }] }); p.ents.folder = folder; Object.assign(p.ents, bars(1, 1, 11)); p.links.g = L("app", "folder", { style: "dashed" }); p.flows = [{ route: ["g"], kind: "write", label: "many files", rate: 0.3 }]; return p; },
      },
      {
        short: "Agents", chapter: "solution", title: "A folder of code: open Antigravity",
        body: ["<b>Antigravity</b> is <b>agent-first</b>. You give agents a goal, and they plan and act on their own across the <b>editor</b>, the <b>terminal</b> and the <b>browser</b>.", "Several agents work at once from one <b>mission control</b>: one updates the documentation while another reorganises the database code. Antigravity assumes someone who can read code reviews their work."],
        changes: ["+ Two agents working at once", "+ Tests run in the terminal"],
        metrics: { hold: "a folder of code", open: { v: "Antigravity", tone: "violet" }, code: { v: "someone reviews", tone: "amber" } },
        focus: ["anti", "a1", "a2", "folder"],
        scene: (p) => { delete p.ents.app; delete p.links.w2; delete p.links.g; p.ents.folder = Object.assign({}, folder, { tags: [] }); p.ents.a1 = agent(10, -14, "Agent: the docs"); p.ents.a2 = agent(16, -10, "Agent: the database"); p.links.g1 = L("anti", "a1"); p.links.g2 = L("anti", "a2"); p.links.e1 = L("a1", "folder"); p.links.e2 = L("a2", "folder");
          p.flows = [{ route: ["g1"], kind: "msg", label: "goal", rate: 0.3 }, { route: ["g2"], kind: "msg", label: "goal", rate: 0.3 }, { route: ["e1"], kind: "write", rate: 0.5 }, { route: ["e2"], kind: "write", rate: 0.5 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Start from <b>what you hold</b>, not from the tool you know.", "A <b>picture</b> goes to <b>Stitch</b>: several linked screens at once, ready for Figma.", "An <b>idea</b> goes to <b>AI Studio</b>: one prompt, a live preview, a link in one click.", "A <b>folder of code</b> goes to <b>Antigravity</b>: agents across the editor, the terminal and the browser.", "Many projects pass through <b>all three, in that order</b>."],
        callout: { kind: "next", text: "The next tab opens the build workspace and asks for changes, the vague way and the specific way." },
        metrics: { hold: "a folder of code", open: { v: "Antigravity", tone: "violet" }, code: { v: "someone reviews", tone: "amber" } },
        frame: "all",
        scene: (p) => { for (const k of ["fs", "ft", "fa"]) delete p.ents[k]; p.ents.sketch = sketch; p.ents.screens = Object.assign({}, screens, { tags: [] }); p.ents.app = Object.assign({}, app, { tags: [] }); p.ents.folder = Object.assign({}, folder, { tags: [] });
          p.links.h1 = L("sketch", "stitch"); p.links.w1 = L("stitch", "screens"); p.links.h2 = L("screens", "studio"); p.links.w2 = L("studio", "app"); p.links.g = L("app", "folder", { style: "dashed" });
          p.flows = [{ route: ["h1"], kind: "req", rate: 0.25 }, { route: ["h2"], kind: "req", rate: 0.25 }, { route: ["g"], kind: "write", rate: 0.25 }, { route: ["e1"], kind: "write", rate: 0.3 }, { route: ["e2"], kind: "write", rate: 0.3 }]; return p; },
      },
    ],
  };
})();
