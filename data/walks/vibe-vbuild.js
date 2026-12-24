/* Walkthrough on the Build tab: a finished retro arcade game gets four changes, first asked the vague way and then
   the exact way. The code tray lights the files each ask touches, a bar fills with the day's tokens and a red pile
   counts what broke. Then the session runs long, the first message slides out of the context window, and a saved
   instruction keeps the rule in view. */
(window.WALKS = window.WALKS || {})["vibe-vbuild"] = (function () {
  /* rows from back to front: the tool and the token bar; your prompt, the code and the breakages; the preview */
  const tool = { type: "block", x: -9, y: -3, label: "The build tool", glyph: "build", tint: "orange", s: 1.1 };
  const history = (pile, lines) => ({ type: "doc", x: -7, y: 7, s: 1.3, pile, lines, label: "A: prompt and history" });
  const preview = (tag, tone) => ({ type: "device", x: 4, y: 8, s: 1.3, label: "B: the preview", screen: "violet", tags: tag ? [{ text: tag, tone: tone || "green" }] : [] });
  /* one slot per file: the app, the game, the enemies, the music player, the colours, the controls, then two new ones */
  const P = "blue", T = { t: "amber", state: "lit" }, X = { t: "red", state: "bad" }, N = { t: "green", state: "lit" };
  const code = (fill) => ({ type: "cells", x: 1, y: -1, n: 8, cols: 4, s: 1.35, fill, label: "C: the code, a slot per file" });
  const tokens = (v, tone, label) => ({ type: "bar", x: -3, y: -9, v, max: 200, ghost: true, w: 1.4, tint: tone === "red" ? "red" : tone === "green" ? "green" : "amber", label: label || "Tokens used", tags: [{ text: v + "k of 200k", tone: tone || "amber" }] });
  const broken = (n) => ({ type: "stack", x: 10, y: 2, n, max: 4, s: 1.3, tint: "red", label: "Things that broke", tags: [{ text: n ? n + " broken" : "nothing broken", tone: n ? "red" : "green" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { u: L("history", "tool"), w: L("tool", "code"), v: L("code", "preview") };
  /* twelve turns of conversation; the context window holds the last six */
  const turns = (lost) => { const f = []; for (let i = 1; i <= 12; i++) f.push(i <= 6 ? { t: i === 1 && lost ? "red" : "slate", g: String(i), state: i === 1 && lost ? "bad" : undefined } : { t: "blue", g: String(i), state: "lit" }); return f; };
  /* two rows of six: the back row has slid out of view, the front row is what the tool still sees */
  const windowTray = { type: "cells", x: 2, y: -1, n: 12, cols: 6, s: 1.4, fill: turns(true), label: "The conversation: 12 turns", tags: [{ text: "the tool sees turns 7 to 12", tone: "blue" }] };
  const rules = { type: "doc", x: -13, y: 1, s: 1.2, lines: 2, label: "Saved rules", tags: [{ text: "keep the look purple", tone: "violet" }] };
  return {
    title: "Ask small, ask exactly, and pin the rules",
    summary: "A retro arcade game gets four changes, first the vague way and then the exact way: count the files touched, the tokens used and what broke. Then a long session pushes the first message out of view, and a saved instruction keeps the rule.",
    plain: "the build workspace is where you talk to the tool, watch the app running and read its code. This walk asks a finished retro arcade game for four changes. Asked the vague way, such as \"make the game more fun\", the changes touch more files, use more tokens and break things you liked. Asked the exact way, they touch only what they must. Then the session gets long: the tool sees only the last few turns, so a rule from your first message slides out of view unless it lives in a saved instruction.",
    reallife: "A hairdresser. Say \"do something different\" and you may leave with a colour you never wanted. Say \"two centimetres off the back\" and you get exactly that. A lasting rule, such as never a fringe, belongs on your client card, read at every visit, not only in what you said when you first sat down.",
    startby: "Press Next to ask for the first change the vague way. Watch the files light up in the code tray, the token bar rise and the red pile of breakages grow. Arrow keys work too.",
    terms: [
      ["workspace", "the screen where you chat with the build tool, watch the app and publish it"],
      ["build tool", "the AI tool that turns what you type into a running app and keeps changing it"],
      ["action history", "the list under each request of which files the tool changed"],
      ["preview", "the app running live, exactly as a user would see it"],
      ["code", "the written instructions that make an app work"],
      ["file", "one document of code inside the project; the more files a request touches, the more can break"],
      ["request", "one message asking the tool for a change"],
      ["vague", "asking for a feeling, such as \"more fun\", so the tool must guess what you mean"],
      ["exact", "naming the one change you want, so the tool has nothing to guess"],
      ["token", "a small chunk of text the AI reads and writes, roughly a short word; the unit you are billed and limited in"],
      ["200k a day", "an illustrative daily allowance of 200,000 tokens; k means thousand"],
      ["regression", "something that used to work and stopped working after a change"],
      ["annotate", "draw or point on the preview to show the tool exactly what to change"],
      ["suggestion chips", "buttons the tool offers with ideas for what to add next"],
      ["publish", "put the app on the internet at a public address"],
      ["power-up", "a bonus item in a game that gives the player a short advantage"],
      ["fire rate", "how fast the player's ship shoots"],
      ["scanlines", "faint horizontal stripes that make a screen look like an old television"],
      ["leaderboard", "a table of the best scores and who made them"],
      ["turn", "one message, from you or from the tool"],
      ["context window", "how much the AI can hold in mind at once: the recent conversation, files and instructions"],
      ["default", "what the tool picks when nobody told it otherwise"],
      ["rule", "an instruction that should hold for the whole project"],
      ["saved instruction", "a rule stored outside the chat, so the tool reads it on every turn"],
      ["skill", "a saved set of instructions an agent loads when it needs them"],
      ["rules file", "a file in the project that lists its lasting rules"],
      ["artifact", "a structured thing the agent makes and keeps, such as a plan, that survives between sessions"],
      ["AI feature", "one thing the AI inside an app can do, such as read a photo or search the web"],
    ],
    metrics: [{ k: "files", label: "File edits" }, { k: "tok", label: "Tokens used, of 200k a day" }, { k: "broke", label: "Things broken" }],
    legend: [{ kind: "req", label: "your request" }, { kind: "write", label: "a file changed" }, { kind: "bad", label: "something broke" }, { kind: "msg", label: "the pen, a turn, a rule" }],
    goals: [
      { text: "The six places in the build workspace", step: 1 },
      { text: "What a vague request costs: files, tokens and breakages", step: 3 },
      { text: "How exact requests and the annotate pen keep changes small", step: 5 },
      { text: "Why the tool forgets your first rule, and where to keep it", step: 8 },
    ],
    steps: [
      {
        short: "Workspace", chapter: "concept", title: "Six places on one screen",
        body: ["The game is already built: a retro arcade game with a music player. Everything happens in one <b>workspace</b>, and it has six places worth knowing.", "Learn the map once and every session after is faster. The floor shows three of them: the <b>action history</b>, the <b>preview</b> and the <b>code</b>."],
        pair: [{ title: "On the left", text: "A: your prompt and the action history. D: the toolbar, with suggestion chips, a microphone and upload. E: the annotate pen." }, { title: "On the right", text: "B: the preview, the app running. C: the code, the raw files. F: share or publish, at the top right." }],
        metrics: { files: 0, tok: "0", broke: 0 },
        scene: { ents: { tool, history: history(1, 2), preview: preview("the game, running", "muted"), code: code([P, P, P, P, P, P, null, null]) }, links, flows: [{ route: ["u"], kind: "req", rate: 0.25 }, { route: ["v"], kind: "write", rate: 0.3 }] },
      },
      {
        short: "Vague ask", chapter: "problem", title: "\"Make the game more fun\"",
        body: ["You ask the vague way: <em>make the game more fun.</em> The tool must guess what fun means, so it changes <b>five files</b>: the game, the enemies, the music player, the app and the colours.", "That uses <b>44k tokens</b> of an illustrative 200k a day. And now the music restarts every time a level begins. Nobody asked for that: it is a <b>regression</b>."],
        changes: ["+ 5 files edited", "+ 44k tokens used", "- The music now restarts every level"],
        metrics: { files: 5, tok: "44k", broke: { v: 1, tone: "red" } },
        focus: ["tool", "code", "tokens", "broken", "preview"],
        scene: (p) => { p.ents.code = code([T, T, T, X, T, P, null, null]); p.ents.tokens = tokens(44); p.ents.broken = broken(1); p.ents.history = history(1, 3); p.ents.preview = preview("music restarts each level", "red");
          p.flows = [{ route: ["u"], kind: "req", label: "make the game more fun", rate: 0.3 }, { route: ["w"], kind: "write", label: "5 files", rate: 0.5 }, { route: ["v"], kind: "bad", label: "music restarts", rate: 0.3 }]; return p; },
      },
      {
        short: "Three more", chapter: "problem", title: "Three more vague asks",
        body: ["Three more the same way: <em>make it look cooler</em>, <em>add some stats</em>, <em>the controls feel wrong.</em> Each one touches files you did not expect.", "Four asks: <b>15 file edits</b>, <b>123k tokens</b> and <b>four things broken</b>. The tool did exactly what it was told: it guessed."],
        table: { head: ["Vague ask", "What broke"], rows: [["Make the game more fun", "the music restarts every level"], ["Make it look cooler", "the score is pink on purple, hard to read"], ["Add some stats", "a leaderboard of made-up names appeared"], ["The controls feel wrong", "fire moved from the space bar to the up arrow"]] },
        metrics: { files: 15, tok: { v: "123k", tone: "amber" }, broke: { v: 4, tone: "red" } },
        focus: ["tool", "code", "tokens", "broken", "preview"],
        scene: (p) => { p.ents.code = code([T, T, T, X, X, X, N, X]); p.ents.tokens = tokens(123, "red"); p.ents.broken = broken(4); p.ents.history = history(3, 4); p.ents.preview = Object.assign(preview("4 things broken", "red"), { state: "hot" });
          p.flows = [{ route: ["u"], kind: "req", label: "vague ask", rate: 0.45 }, { route: ["w"], kind: "write", label: "15 edits", rate: 0.6 }, { route: ["w"], kind: "write", rate: 0.9 }, { route: ["v"], kind: "bad", label: "broken", rate: 0.45 }]; return p; },
      },
      {
        short: "Exact ask", chapter: "solution", title: "Start again, and ask exactly",
        body: ["Start again from the same game. This time name the change: <em>add a power-up that doubles the player's fire rate for five seconds.</em>", "The tool touches <b>two files</b>: a new one for the power-up, and the game. It uses <b>16k tokens</b>, and <b>nothing breaks</b>."],
        changes: ["+ 1 new file: the power-up", "~ 1 file changed: the game", "+ 16k tokens used"],
        metrics: { files: 2, tok: "16k", broke: { v: 0, tone: "green" } },
        focus: ["tool", "code", "tokens", "broken", "preview"],
        scene: (p) => { p.ents.code = code([P, T, P, P, P, P, N, null]); p.ents.tokens = tokens(16, "green"); p.ents.broken = broken(0); p.ents.history = history(1, 2); p.ents.preview = preview("+ a power-up, as asked"); delete p.ents.preview.state;
          p.flows = [{ route: ["u"], kind: "req", label: "double fire for 5 seconds", rate: 0.3 }, { route: ["w"], kind: "write", label: "2 files", rate: 0.35 }, { route: ["v"], kind: "res", rate: 0.3 }]; return p; },
      },
      {
        short: "Point at it", chapter: "technique", title: "Point at it with the annotate pen",
        body: ["Some changes are easier to show than to say. With the <b>annotate</b> pen you draw on the preview: <em>the ship stops at the left edge: let it wrap round to the right.</em>", "A <b>picture of the change</b> beats a paragraph. The colours and the high score go in the same exact way, one at a time."],
        table: { head: ["Exact ask", "Files", "Tokens"], rows: [["A power-up: double fire rate for five seconds", "2", "16k"], ["Purples and pinks, with faint scanlines", "1", "6k"], ["A high score kept between visits", "2", "12k"], ["Drawn on the preview: wrap at the left edge", "1", "7k"]] },
        metrics: { files: 6, tok: "41k", broke: { v: 0, tone: "green" } },
        focus: ["history", "preview", "code", "tokens"],
        scene: (p) => { p.ents.code = code([T, T, P, P, T, P, N, N]); p.ents.tokens = tokens(41, "green"); p.ents.history = history(4, 2); p.ents.preview = preview("E: annotated", "violet"); p.links.pen = L("history", "preview");
          p.flows = [{ route: ["pen"], kind: "msg", label: "wrap at the left edge", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.4 }, { route: ["v"], kind: "res", rate: 0.3 }]; return p; },
      },
      {
        short: "Compare", chapter: "insight", title: "The same four changes: 6 file edits against 15",
        body: ["Side by side: the exact way made <b>6 file edits</b> and used <b>41k tokens</b>. The vague way made 15, used 123k and broke four things.", "So read the <b>action history</b> after every request. A file you did not expect to change is a <b>regression</b> waiting to be found."],
        table: { head: ["Four changes", "Vague", "Exact"], rows: [["File edits", "15", "6"], ["Tokens used", "123k", "41k"], ["Things broken", "4", "0"]] },
        callout: { kind: "idea", text: "One change per message, named precisely. Point at visual changes with the annotate pen." },
        metrics: { files: 6, tok: "41k", broke: { v: 0, tone: "green" } },
        focus: ["tokens", "vague", "code"],
        scene: (p) => { delete p.links.pen; p.ents.tokens = tokens(41, "green", "Exact way"); p.ents.vague = Object.assign(tokens(123, "red", "Vague way"), { x: 3, y: -15 }); p.ents.code = Object.assign(code([T, T, P, P, T, P, N, N]), { tags: [{ text: "any file you did not expect?", tone: "amber" }] }); p.ents.preview = preview("");
          p.flows = []; return p; },
      },
      {
        short: "It forgets", chapter: "problem", title: "Twelve turns later, the first rule is gone",
        body: ["In your very first message you set a rule: <em>keep the look purple.</em> But the tool can only hold so much at once. Here its <b>context window</b> holds the last <b>six turns</b>.", "By turn 12, turns 1 to 6 have slid out of view, and the rule went with them. The next answer quietly drifts back to the <b>default</b> look: flat grey."],
        changes: ["- Turns 1 to 6 out of view, the rule with them", "~ The look: purple → flat grey"],
        metrics: { files: "–", tok: "–", broke: { v: 1, tone: "red" } },
        focus: ["tool", "window", "preview"],
        scene: (p) => { for (const k of ["code", "tokens", "vague", "broken"]) delete p.ents[k]; p.ents.history = history(4, 4); p.links = { u: L("history", "tool"), c: L("window", "tool"), p2: L("tool", "preview") };
          p.ents.window = windowTray; p.ents.preview = Object.assign(preview("flat grey again", "red"), { screen: "slate" });
          p.flows = [{ route: ["u"], kind: "req", label: "turn 12", rate: 0.3 }, { route: ["c"], kind: "msg", label: "last 6 turns", rate: 0.3 }, { route: ["p2"], kind: "bad", label: "flat grey", rate: 0.3 }]; return p; },
      },
      {
        short: "Pin the rule", chapter: "solution", title: "Pin the rule where it is read every turn",
        body: ["Put lasting rules in a <b>saved instruction</b> the tool reads on every turn: a skill, a project rules file or an artifact. It lives outside the chat, so it never slides out.", "A bigger window only <b>delays</b> the forgetting. Restating the rule in the chat also works, if you remember to."],
        pair: [{ title: "A bigger window", text: "Holds more turns, so the rule lasts longer. It still slides out in the end." }, { title: "A saved instruction", text: "Read on every turn, however long the session. The rule stays.", tone: "green" }],
        metrics: { files: "–", tok: "–", broke: { v: 0, tone: "green" } },
        focus: ["rules", "tool", "window", "preview"],
        scene: (p) => { p.ents.rules = rules; p.links.r = L("rules", "tool"); p.ents.preview = preview("purple again"); p.ents.window = Object.assign({}, windowTray, { fill: turns(false) });
          p.flows = [{ route: ["u"], kind: "req", label: "turn 13", rate: 0.3 }, { route: ["r"], kind: "msg", label: "rule", rate: 0.35 }, { route: ["c"], kind: "msg", rate: 0.3 }, { route: ["p2"], kind: "write", rate: 0.35 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Learn the <b>workspace</b> once: history on the left, the preview or the code on the right, the pen at the bottom.", "<b>Vague asks</b> make the tool guess: more files, more tokens, more things broken.", "<b>One exact change per message</b>, and point at visual ones with the <b>annotate</b> pen.", "Read the <b>action history</b>: an unexpected file is a regression waiting to be found.", "Rules for the whole project go in a <b>saved instruction</b>, not only in the first message."],
        callout: { kind: "next", text: "The next tab decides which AI features, if any, the app itself should use." },
        metrics: { files: "–", tok: "–", broke: { v: 0, tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
