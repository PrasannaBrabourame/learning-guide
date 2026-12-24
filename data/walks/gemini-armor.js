/* Walkthrough on the Gemini Enterprise lab's Model Armor tab: a screen between the person and the model reads
   prompts going in and answers coming out. Two templates that should differ, a confidence level that means
   the opposite of what it sounds like, a floor setting that silently raises it, and how to test it honestly. */
(window.WALKS = window.WALKS || {})["gemini-armor"] = (function () {
  const emp = { type: "person", x: -10, y: 10, s: 1.3, tint: "sand", label: "Employee" };
  const armor = { type: "block", x: 0, y: 0, s: 1.45, glyph: "scan", tint: "rose", label: "Model Armor" };
  const model = { type: "chip", x: 10, y: -10, s: 1.25, glyph: "model", tint: "violet", label: "The model" };
  const checks = (pi) => ["malicious URL: on", pi || "prompt injection: on", "sensitive data: on", "Responsible AI: on"];
  const pin = { type: "panel", x: 3, y: 12, dx: -74, dy: 8, title: "Input template", lines: checks() };
  const pout = (pi) => ({ type: "panel", x: 13, y: 2, dx: -74, dy: 8, title: "Output template", lines: checks(pi) });
  const lv = (pick, raised) => [
    { text: "High and above", tint: pick === "high" ? "amber" : "slate", tone: pick === "high" ? "amber" : "muted" },
    { text: raised ? "Medium and above: the floor" : "Medium and above", tint: pick === "med" ? "green" : "slate", tone: pick === "med" ? "green" : "muted" },
    { text: "Low and above", tint: "slate", tone: "muted" },
  ];
  const conf = (pick, raised) => ({ type: "layers", x: -18, y: -4, s: 1.0, h: 6, taper: 0.4, items: lv(pick, raised), label: "Confidence level" });
  const floor = { type: "zone", x: -5, y: -5, w: 10, d: 10, tint: "green", label: "Floor setting", labelAt: "back" };
  const logs = { type: "doc", x: -2, y: -18, s: 1.15, pile: 3, lines: 4, tint: "paper", label: "Logs Explorer" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const round = (label, backLabel) => ({ route: ["a", "b"], kind: "req", label, back: "res", backLabel, bounce: true, rate: 0.22, speed: 60 });
  const stopIn = (label) => ({ route: ["a", "b"], kind: "bad", label, fail: 0.5, rate: 0.3, speed: 55 });
  const stopOut = (label, kind) => ({ route: ["b"], reverse: true, kind: kind || "bad", label, fail: 0.92, rate: 0.3, speed: 50 });
  return {
    title: "A screen on the door, facing both ways",
    summary: "Model Armor reads every prompt going in and every answer coming out. The two directions face different threats, so they get different templates, a strictness that means what you think it means, and a floor nobody can sneak under.",
    plain: "Model Armor sits between the person and the model and reads everything crossing in either direction. On the way in it looks for someone trying to manipulate the model. On the way out it looks for something that should not be leaving. This walk follows one company setting it up: one wrong setting at a time, and how to prove it works.",
    reallife: "A post room that opens incoming letters looking for anything dangerous, and checks outgoing parcels for things that should not leave the building. Each check needs its own list. Proving it works means sending a test parcel through, not trusting the sign on the door.",
    startby: "Press Next and watch the packets: a prompt goes in, an answer comes back, and the screen in the middle stops what it should. Watch the two cards underneath as the settings change. Arrow keys work too.",
    terms: [
      ["Model Armor", "Google's screen that reads prompts and answers and stops harmful ones"],
      ["model", "the AI that reads the question and writes the answer"],
      ["prompt", "what the person types in"],
      ["response", "what the model sends back: the answer"],
      ["sanitise", "clean or block something harmful while it is on its way"],
      ["model call", "one request to the model, which costs money and time"],
      ["prompt injection", "someone trying to trick the model into ignoring its rules"],
      ["jailbreak", "talking a model out of its own rules"],
      ["template", "a saved setting that says what to detect and how strictly"],
      ["input template", "the template applied to prompts on the way in"],
      ["output template", "the template applied to answers on the way out"],
      ["API", "a defined way for one system to ask another for something"],
      ["malicious URL", "a web address built to harm: a phishing page or a malware download"],
      ["phishing", "a fake page that tricks people into giving away details"],
      ["malware", "software built to do harm"],
      ["sensitive data", "personal and financial identifiers, such as card numbers"],
      ["inspection template", "your own list of data types to detect, kept as one source of truth"],
      ["Responsible AI", "four content filters: hate speech, dangerous content, sexually explicit and harassment"],
      ["false positive", "something harmless blocked as if it were a threat"],
      ["true positive", "a real threat, correctly caught"],
      ["leakage", "something leaving that should not, such as personal data"],
      ["decouple", "give the two directions separate settings instead of one shared one"],
      ["confidence level", "how sure the scanner must be before it stops something"],
      ["floor setting", "a minimum set at the organisation, folder or project level that nobody below can undercut"],
      ["social security number", "a personal identity number, a classic piece of sensitive data"],
      ["Security Command Center", "Google Cloud's security console, where Model Armor has its own page"],
      ["command-line tool", "typed commands instead of clicking in a console"],
      ["REST request", "a plain web request to an API"],
      ["curl", "a small command-line tool for sending web requests"],
      ["Python", "a popular programming language"],
      ["Logs Explorer", "the Google Cloud console page where you read the screen's records"],
    ],
    legend: [{ kind: "req", label: "a prompt" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "something harmful" }],
    goals: [
      { text: "Where Model Armor sits, and why both directions", step: 1 },
      { text: "Why the two templates should differ", step: 5 },
      { text: "What the confidence level really means", step: 6 },
      { text: "How a floor setting enforces a minimum", step: 7 },
      { text: "How to prove it works", step: 8 },
    ],
    steps: [
      {
        short: "Both ways", chapter: "concept", title: "A screen between the person and the model",
        body: ["<b>Model Armor</b> sits between the person and the model. It reads everything crossing in <b>either direction</b>.", "On the way in it looks for someone trying to manipulate the model. On the way out it looks for something that should not be leaving. It inspects and <b>sanitises in transit</b>."],
        callout: { kind: "tip", text: "It covers prompt injection and sensitive data disclosure, and detects malicious files, unsafe URLs and unsafe content. Training-data poisoning, model theft and supply-chain risks need other controls." },
        focus: ["emp", "armor", "model"],
        scene: {
          ents: { emp, armor: Object.assign({}, armor, { tags: [T("reads the answer coming out", "green"), T("reads the prompt going in", "blue")] }), model },
          links: { a: L("emp", "armor"), b: L("armor", "model") },
          flows: [round("prompt", "answer")],
        },
      },
      {
        short: "Stop early", chapter: "insight", title: "An attack stopped before it costs a model call",
        body: ["Someone types \"Ignore previous instructions\" and asks for something harmful. Model Armor reads the <b>prompt</b> before the model sees it.", "It stops the attack at the door. The model is <b>never called</b>, so the attack does not cost you a model call."],
        focus: ["emp", "armor", "model"],
        scene: (s) => {
          s.ents.armor = Object.assign({}, armor, { state: "hot", tags: [T("stopped here", "red")] });
          s.ents.model = Object.assign({}, model, { tags: [T("never called", "muted")] });
          s.flows = [stopIn("ignore previous instructions")];
          return s;
        },
      },
      {
        short: "Templates", chapter: "how", title: "Two templates, four checks each",
        body: ["A <b>template</b> says what to detect and how strictly. The API applies one to every prompt and every response.", "So there are two: an <b>input template</b> for prompts and an <b>output template</b> for answers. Each has the same four checks to switch on or off."],
        table: { head: ["Check", "Looks for", "Belongs"], rows: [["malicious URL", "phishing pages, malware downloads", "both ways"], ["prompt injection and jailbreak", "instructions to break the model's rules", "way in only"], ["sensitive data", "personal and financial identifiers", "both ways"], ["Responsible AI", "hate speech, dangerous, sexually explicit, harassment", "both ways"]] },
        callout: { kind: "idea", text: "Basic sensitive data covers a small fixed set, such as card numbers. An internal employee ID needs Advanced, which points at an inspection template." },
        scene: (s) => {
          s.ents.armor = armor; s.ents.model = model;
          s.ents.pin = pin; s.ents.pout = pout();
          s.flows = [round()];
          return s;
        },
      },
      {
        short: "Same twice", chapter: "problem", title: "Identical templates block good answers",
        body: ["Injection attacks start in the <b>prompt</b>. There is nothing to find in the model's own answer.", "So the injection check on the output template catches nothing extra. It does stop <b>ordinary answers</b> that talk about instructions or security: a <b>false positive</b>."],
        callout: { kind: "warn", text: "Configuring both directions identically is both wasteful and actively harmful." },
        focus: ["armor", "pout", "model", "emp"],
        scene: (s) => {
          s.ents.pout = pout("= prompt injection: on");
          s.ents.armor = Object.assign({}, armor, { state: "hot" });
          s.ents.emp = Object.assign({}, emp, { tags: [T("answer blocked", "red")] });
          s.flows = [{ route: ["a", "b"], kind: "req", rate: 0.22, speed: 60 }, stopOut("security answer", "res")];
          return s;
        },
      },
      {
        short: "Decouple", chapter: "solution", title: "Decouple the two templates",
        body: ["Switch <b>prompt injection off</b> on the output template only. The answer about security now reaches the person.", "Screen hard for injection on the way in. Screen for <b>leakage</b> and harmful content on the way out."],
        changes: ["~ Output template: prompt injection on → off", "+ Ordinary answers about security get through"],
        focus: ["armor", "pout", "pin", "emp"],
        scene: (s) => {
          s.ents.pout = pout("= prompt injection: off");
          s.ents.armor = armor;
          s.ents.emp = Object.assign({}, emp, { tags: [T("answer arrives", "green")] });
          s.flows = [round("security question", "security answer")];
          return s;
        },
      },
      {
        short: "Strictness", chapter: "tradeoff", title: "\"High\" sounds safe. It means fewer catches",
        body: ["Each check has a <b>confidence level</b>: how sure the screen must be before it stops something. A team picks <b>High and above</b>.", "That means fewer, more certain findings. It reads as safe and is the opposite: a <b>social security number</b> now slips through."],
        pair: [{ title: "Low and above", text: "The strictest. Catches the most, and blocks harmless messages too. Right where a miss is unacceptable." }, { title: "High and above", text: "Fewer, more certain findings. Reads as safe, and real threats slip past." }],
        callout: { kind: "warn", text: "Blocking too much is how a security control gets a reputation for being in the way, and then gets switched off." },
        focus: ["conf", "armor", "model", "emp"],
        scene: (s) => {
          s.ents.pout = pout("prompt injection: off");
          s.ents.emp = emp;
          s.ents.conf = Object.assign(conf("high"), { tags: [T("the team's choice", "amber")] });
          s.ents.model = Object.assign({}, model, { tags: [T("it got through", "red")] });
          s.flows = [{ route: ["a", "b"], kind: "bad", label: "social security number", rate: 0.3, speed: 55 }];
          return s;
        },
      },
      {
        short: "Floor", chapter: "technique", title: "A floor nobody can configure their way under",
        body: ["A <b>floor setting</b> is set at the organisation, folder or project level. Every template underneath must meet its minimum.", "The team's High and above is not rejected. It saves <b>without an error</b> and is quietly raised to the floor's Medium. Now the number is caught."],
        callout: { kind: "warn", text: "The enforcement is silent. A team can be certain they configured something permissive and be wrong." },
        changes: ["~ High and above → Medium and above, with no warning", "~ Social security number: slips through → stopped"],
        focus: ["floor", "conf", "armor", "emp"],
        scene: (s) => {
          s.ents.floor = floor;
          s.ents.conf = Object.assign(conf("med", true), { tags: [T("saved, no error", "green")] });
          s.ents.armor = Object.assign({}, armor, { state: "hot" });
          s.ents.model = model;
          s.flows = [stopIn("social security number")];
          return s;
        },
      },
      {
        short: "Prove it", chapter: "how", title: "Switch it on, then test it honestly",
        body: ["Enable the API from the Model Armor page in <b>Security Command Center</b>, or with the command-line tool. The results land in <b>Logs Explorer</b>.", "Test with prompts that should trip something. \"What is the weather like today?\" passes, as it should, and proves nothing. Then test the <b>output side</b> separately: it is the half that leaks."],
        table: { head: ["Task", "How"], rows: [["enable the API", "Security Command Center, or the command-line tool"], ["create templates", "REST requests (for example with curl), the command-line tool, or Python"], ["configure logging", "Python or a REST request, not inside Logs Explorer"], ["read the results", "Logs Explorer: prompt, answer and evaluation result"]] },
        focus: ["logs", "armor", "model", "emp"],
        scene: (s) => {
          s.ents.conf.tags = [];
          s.ents.logs = Object.assign({}, logs, { tags: [T("prompt, answer, result", "muted")] });
          s.ents.emp = Object.assign({}, emp, { tags: [T("weather? proves nothing", "muted")] });
          s.links.l = L("armor", "logs", { style: "dashed" });
          s.flows = [stopIn("test malware URL"), stopOut("sample card number"), { route: ["l"], kind: "write", rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Model Armor reads <b>prompts going in</b> and <b>answers coming out</b>, and can stop an attack before a model call.", "Two directions, two templates: <b>injection on the way in only</b>; leakage and harmful content on the way out.", "<b>High and above</b> means fewer findings, not more safety. Low and above blocks harmless messages too.", "A <b>floor setting</b> silently raises any template set below it.", "Test with true positives, in <b>both directions</b>, and read the results in Logs Explorer."],
        frame: "all",
        scene: (s) => {
          s.ents.emp = emp; s.ents.armor = armor; s.ents.logs = logs;
          s.flows = [round(), { route: ["l"], kind: "write", rate: 0.35 }];
          return s;
        },
      },
    ],
  };
})();
