/* Walkthrough on the Think tab: a one-line prompt for a food and water tracker leaves the build tool five
   guesses. Each layer added takes one guess away and changes the preview; then the layers are heard by their
   giveaway words, and reading the prompt back catches the one that is missing. */
(window.WALKS = window.WALKS || {})["vibe-vthink"] = (function () {
  const LAYER = {
    goal: { text: "goal", tint: "blue" },
    role: { text: "role", tint: "violet" },
    context: { text: "context", tint: "teal" },
    ai: { text: "AI or not", tint: "amber" },
    vibe: { text: "vibe", tint: "rose" },
    visual: { text: "visual", tint: "green" },
  };
  /* the pyramid lists its layers top first; the goal is the foundation everything else stands on */
  const TOP_FIRST = ["visual", "vibe", "ai", "context", "role", "goal"];
  const prompt = (keys, over) => ({ type: "layers", x: -5, y: 1, s: 1.05, size: 46, h: 8, label: "Your prompt",
    items: TOP_FIRST.filter((k) => keys.includes(k)).map((k) => Object.assign({}, LAYER[k], (over || {})[k])) });
  const you = { type: "person", x: -8, y: 11, label: "You", s: 1.3 };
  const tool = { type: "block", x: 5, y: -9, label: "The build tool", glyph: "build", tint: "orange" };
  const guesses = (n) => ({ type: "stack", x: 12, y: -3, n, max: 5, tint: "red", s: 1.35, label: "Guesses",
    tags: [{ text: n ? n + " to guess" : "nothing to guess", tone: n ? "red" : "green" }] });
  const preview = (tag, tone, screen) => ({ type: "device", x: 7, y: 7, s: 1.25, label: "The preview", screen: screen || "teal", tags: [{ text: tag, tone: tone || "green" }] });
  const sketch = { type: "doc", x: -13, y: 3, lines: 3, label: "Sketch", s: 1.1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { a: L("you", "prompt"), b: L("prompt", "tool"), c: L("tool", "preview") };
  const flows = (n) => {
    const f = [{ route: ["a", "b"], kind: "req", label: "prompt", rate: 0.35 }, { route: ["c"], kind: "write", rate: 0.5 }];
    if (n) f.push({ route: ["c"], kind: "bad", label: "guess", rate: 0.1 + n * 0.07 });
    return f;
  };
  /* one layer more: the pyramid grows, the pile of guesses shrinks, the preview changes */
  const add = (keys, n, tag, newest) => (p) => {
    p.ents.prompt = prompt(keys, { [newest]: { tone: "green" } });
    p.ents.guesses = guesses(n);
    p.ents.preview = preview(tag);
    p.flows = flows(n);
    return p;
  };
  const ALL = ["goal", "role", "context", "ai", "vibe", "visual"];
  return {
    title: "Each layer of the prompt takes away one guess",
    summary: "A one-line prompt for a food and water tracker leaves the build tool five guesses. Add the layers one at a time and watch each guess disappear and the preview change, then read the prompt back to catch the layer you forgot.",
    plain: "a prompt is the brief you give the build tool. A one-line brief still gets you an app, but the tool guesses everything you left out. This walk builds the prompt for a food and water tracker one layer at a time: the goal, a role, the context, whether it needs AI, the vibe, and an optional sketch. Each layer takes one guess away and changes the preview. Then it shows how to hear the layers in any prompt, and how to find the one that is missing.",
    reallife: "Ordering a sandwich at a counter. Say \"a sandwich, please\" and the person behind the counter picks the bread, the filling and the sauce for you. Each thing you say, such as brown bread, chicken, no mayonnaise, toasted, is one choice they no longer make for you.",
    startby: "Press Next to add one layer to the prompt. Watch the red pile of guesses shrink and the preview change. Arrow keys work too.",
    terms: [
      ["prompt", "the instructions you type to the build tool: the brief it builds from"],
      ["build tool", "the AI tool that turns your prompt into a running app"],
      ["preview", "the app running live beside the chat, as a user would see it"],
      ["lazy prompt", "a one-line request that leaves the tool to guess most things"],
      ["powerful prompt", "a prompt with all five main layers, so the tool has little left to guess"],
      ["layer", "one part of a powerful prompt: role, goal, context, AI or not, vibe, or visual"],
      ["guess", "a choice the tool makes for you because the prompt did not say"],
      ["goal", "what the app must do, in one sentence"],
      ["role", "who the AI should act as, which sets its priorities"],
      ["context", "who uses the app, how often, and what it must produce"],
      ["AI or not", "whether the app needs AI inside it, and where"],
      ["vibe", "the look and feel you want"],
      ["visual", "a sketch, mock-up or screenshot attached to show the layout"],
      ["sketch", "a quick drawing of a screen, even on paper, photographed and attached"],
      ["mock-up", "a rough picture of what a screen should look like"],
      ["user experience", "how easy and pleasant an app is to use"],
      ["skeuomorphic", "a style where buttons and cards look like real objects, with depth and texture"],
      ["default", "what the tool picks when you do not say"],
      ["template", "a ready-made design that many apps share"],
      ["chatbot", "a chat window inside an app that answers questions"],
      ["giveaway words", "words that tell you which layer a sentence belongs to, such as \"you are\" for a role"],
      ["read back", "reading your own prompt, layer by layer, before you send it"],
      ["rework", "doing a piece of work again because the first version missed the point"],
      ["AI", "artificial intelligence: software that does tasks that normally need human judgement"],
      ["AI layer", "the layer of the prompt that says whether the app needs AI inside it, and for what; the same as AI or not"],
    ],
    metrics: [{ k: "layers", label: "Layers in the prompt" }, { k: "guesses", label: "Guesses left" }, { k: "app", label: "The app" }],
    legend: [{ kind: "req", label: "your prompt" }, { kind: "write", label: "the app being built" }, { kind: "bad", label: "a guess the tool made" }],
    goals: [
      { text: "What a one-line prompt leaves the tool to guess", step: 1 },
      { text: "What each of the six layers changes in the app", step: 6 },
      { text: "How to hear the layers in someone else's prompt", step: 7 },
      { text: "Which layers go missing most, and which one ruins everything", step: 8 },
    ],
    steps: [
      {
        short: "One line", chapter: "problem", title: "One line, five guesses",
        body: ["You type one line: <em>help me build an app to track my food and water.</em> The build tool makes an app in seconds. But that line is only the <b>goal</b>.", "Everything else, the tool has to <b>guess</b>. It picks its own priorities, leaves AI out, uses its plain default look and invents a layout. This is a <b>lazy prompt</b>."],
        table: { head: ["Left out", "So the tool guesses"], rows: [["Role", "what to put first: speed, looks or ease of use"], ["Context", "how often you use it, so no summary appears"], ["AI or not", "whether AI belongs, so it leaves AI out"], ["Vibe", "the look, so you get its plain default"], ["Visual", "where things sit, so it invents a layout"]] },
        metrics: { layers: 1, guesses: { v: 5, tone: "red" }, app: "generic" },
        scene: { ents: { you, prompt: prompt(["goal"]), tool, guesses: guesses(5), preview: preview("plain default look", "amber", "slate") }, links, flows: flows(5) },
      },
      {
        short: "Role", chapter: "technique", title: "Add a role: who the tool should act as",
        body: ["Add one sentence: <em>You are an app builder who puts a good user experience first.</em>", "A <b>role</b> sets the tool's <b>priorities</b>. It no longer has to choose between speed, looks and ease of use. You chose: easy to use first."],
        changes: ["+ Role: an app builder who puts the user first", "- Guess: what to put first"],
        metrics: { layers: 2, guesses: { v: 4, tone: "red" }, app: "easy to use first" },
        focus: ["prompt", "guesses", "preview"],
        scene: add(["goal", "role"], 4, "easy to use first", "role"),
      },
      {
        short: "Context", chapter: "technique", title: "Add the context: how often, and what it must produce",
        body: ["Add: <em>I will use it every day to count calories and log water, and I want a weekly summary.</em>", "The <b>context</b> says who uses it, how often and what it must produce. A <b>weekly chart</b> appears in the preview. Context is the layer people skip most often."],
        changes: ["+ Context: every day, with a weekly summary", "+ A weekly chart in the preview", "- Guess: how often, and what to sum up"],
        metrics: { layers: 3, guesses: { v: 3, tone: "amber" }, app: "+ a weekly chart" },
        focus: ["prompt", "guesses", "preview"],
        scene: add(["goal", "role", "context"], 3, "+ a weekly chart", "context"),
      },
      {
        short: "AI or not", chapter: "technique", title: "Say whether it needs AI",
        body: ["Add: <em>Use AI to estimate calories when I upload a photo of my meal.</em> A <b>snap a meal</b> button appears, and the calories fill in by themselves.", "Saying <b>no AI needed</b> is this layer too. It stops the tool adding a chatbot nobody asked for."],
        changes: ["+ AI: estimate calories from a photo", "+ A snap a meal button", "- Guess: whether AI belongs"],
        metrics: { layers: 4, guesses: { v: 2, tone: "amber" }, app: "+ snap a meal" },
        focus: ["prompt", "guesses", "preview"],
        scene: add(["goal", "role", "context", "ai"], 2, "+ snap a meal button", "ai"),
      },
      {
        short: "Vibe", chapter: "technique", title: "Give it a vibe: the look and feel",
        body: ["Add: <em>Give it a skeuomorphic feel: buttons and cards that look like real objects.</em> The flat cards gain depth.", "Without a <b>vibe</b> you get the tool's plain <b>default</b> style. The vibe is the difference between your app and a template."],
        callout: { kind: "idea", text: "Role, goal, context, AI or not, vibe: the five main layers. With all five in, it is a <b>powerful prompt</b>." },
        changes: ["+ Vibe: skeuomorphic, like real objects", "- Guess: the look and feel"],
        metrics: { layers: 5, guesses: { v: 1, tone: "amber" }, app: "cards with depth" },
        focus: ["prompt", "guesses", "preview"],
        scene: add(["goal", "role", "context", "ai", "vibe"], 1, "cards with depth", "vibe"),
      },
      {
        short: "Sketch", chapter: "solution", title: "Optional: attach a sketch",
        body: ["Add: <em>Use the attached sketch of the home screen for the layout.</em> The <b>visual</b> layer is a sketch, a mock-up or a screenshot.", "It is optional, but <b>a sketch beats a paragraph</b> about layout. Now the tool has nothing left to guess: it is building your app, not its idea of one."],
        changes: ["+ Visual: a sketch of the home screen", "~ Layout: as sketched", "- The last guess"],
        metrics: { layers: 6, guesses: { v: 0, tone: "green" }, app: { v: "yours", tone: "green" } },
        focus: ["sketch", "prompt", "guesses", "preview"],
        scene: (p) => { add(ALL, 0, "laid out as sketched", "visual")(p); p.ents.sketch = sketch; p.links.s = L("sketch", "prompt", { style: "dashed" }); return p; },
      },
      {
        short: "Hear them", chapter: "insight", title: "Hear the layers in any prompt",
        body: ["Once you know the six layers, you can hear them in other people's prompts. Each one has <b>giveaway words</b>. The one-sentence job is always the goal.", "Learn to hear them, and you start writing them into your own prompts <b>without thinking</b>."],
        table: { head: ["Listen for", "Layer"], rows: [["\"You are a patient teacher...\"", "role"], ["\"My class will use it each morning\"", "context"], ["\"Use AI to...\" or \"No AI needed\"", "AI or not"], ["colours and style words", "vibe"], ["\"the attached drawing\"", "visual"]] },
        metrics: { layers: 6, guesses: { v: 0, tone: "green" }, app: { v: "yours", tone: "green" } },
        focus: ["prompt"],
        scene: (p) => { p.ents.prompt = prompt(ALL, { goal: { text: "goal: \"build a...\"" }, role: { text: "role: \"you are...\"" }, context: { text: "context: \"I will use it...\"" }, ai: { text: "AI: \"use AI to...\"" }, vibe: { text: "vibe: colours, style" }, visual: { text: "visual: \"attached\"" } }); return p; },
      },
      {
        short: "Read it back", chapter: "technique", title: "Read it back before you send it",
        body: ["Say the context sentence had been left out. Read the prompt back in layer order: role, goal, <b>context</b>... missing. So the tool guesses how often you use it, and no weekly summary appears.", "The layers most often missing are <b>context</b> and the <b>vibe</b>. The one that ruins everything is the <b>goal</b>: without it, the rest describes an app nobody specified."],
        callout: { kind: "tip", text: "Reading the prompt back before you send it is the habit that saves the most rework." },
        changes: ["- Context left out", "+ One guess back: how often, and what to sum up"],
        metrics: { layers: 5, guesses: { v: 1, tone: "red" }, app: { v: "no summary", tone: "amber" } },
        focus: ["prompt", "guesses", "preview"],
        scene: (p) => { p.ents.prompt = prompt(ALL, { context: { text: "context: missing", tint: "red", tone: "red" } }); p.ents.guesses = guesses(1); p.ents.preview = preview("no weekly summary", "amber"); p.flows = flows(1); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>lazy prompt</b> is only the goal: the tool guesses the rest.", "Each <b>layer</b> takes one guess away: role, goal, context, AI or not, vibe, and an optional visual.", "Saying <b>no AI needed</b> is still the AI layer.", "Listen for the <b>giveaway words</b>: \"you are\" is a role, \"I will use it\" is context, style words are the vibe.", "<b>Read it back</b> before sending. Context and the vibe go missing most; a missing goal ruins everything."],
        callout: { kind: "next", text: "With the prompt written, the next tab picks which tool to type it into." },
        metrics: { layers: 6, guesses: { v: 0, tone: "green" }, app: { v: "yours", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.prompt = prompt(ALL); p.ents.guesses = guesses(0); p.ents.preview = preview("yours"); p.flows = flows(0); return p; },
      },
    ],
  };
})();
