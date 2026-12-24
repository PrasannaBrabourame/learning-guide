/* Walkthrough on the Cheaper, better, safer, faster tab: the sixteen ideas of the sorter, placed heading by heading
   into four piles beside one chatbot. Six ideas serve two headings, so the piles end at 6 cheaper, 4 better,
   5 safer and 7 faster: 22 places for 16 ideas. Then "one more for cheaper", and the doubles to lead with. */
(window.WALKS = window.WALKS || {})["hotseat-ifour"] = (function () {
  /* place things by where they sit on screen: sx across, sy down */
  const at = (sx, sy) => ({ x: (sx / 0.7071 + sy / 0.3536) / 2, y: (sy / 0.3536 - sx / 0.7071) / 2 });
  const pile = (sx, label, tint) => Object.assign({ type: "stack", n: 0, max: 7, s: 1.6, tint, label }, at(sx, -6));
  const count = (p, id, n, tone) => { p.ents[id].n = n; p.ents[id].tags = n ? [{ text: n + (n === 1 ? " idea" : " ideas"), tone }] : undefined; };
  const user = Object.assign({ type: "person", s: 1.3, label: "A user" }, at(-18, 3));
  const bot = Object.assign({ type: "block", s: 1.2, glyph: "bot", tint: "blue", label: "The chatbot" }, at(-9, 3));
  const big = Object.assign({ type: "model", s: 1.2, glyph: "AI", tint: "violet", label: "Large model" }, at(0, 3));
  const spot = at(-8, 10.5);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const talk = { route: ["q"], kind: "req", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.3, speed: 45 };
  const think = { route: ["m"], kind: "req", back: "res", bounce: true, rate: 0.4, speed: 45 };
  const g = (w, tint, text) => ({ w, tint, text });
  return {
    title: "Four piles of ideas, and the ones that fill two",
    summary: "Asked for one idea each to make an AI app cheaper, better, safer and faster, then one more for cheaper. Fill four piles from one chatbot, heading by heading, and watch six of the sixteen ideas land in two piles at once.",
    plain: "the question asks for one design choice under each of four headings, then, just as you relax, one more for cheaper. This walk takes the sixteen ideas from the sorter below and puts them on one chatbot, heading by heading. Each heading has its own kind of idea. Cheaper ones are levers on the bill, and better ones make quality a number. Safer ones keep a misbehaving model harmless, and faster ones change what the user feels. Six of them serve two headings, and those are the ones to lead with.",
    reallife: "Packing a rucksack with four pockets: money, comfort, safety and speed. A torch goes in safety. A good pair of boots goes in comfort and in speed. Ask someone who packed well for one more thing for the money pocket, and they have it ready.",
    startby: "Press Next to fill one pile at a time. Watch the four piles grow, and notice when one idea makes two of them grow. Arrow keys work too.",
    terms: [
      ["AI app", "an application built around a language model, such as a chatbot"],
      ["chatbot", "a program that answers typed questions, here by calling a model"],
      ["cache", "keep the opening every request repeats, so that part is billed at a fraction of the price and processed faster"],
      ["small model", "a cheaper, faster model, good enough for easy requests or one narrow job"],
      ["context", "background text sent with each question, such as passages fetched from documents"],
      ["chat history", "the earlier messages of the conversation, sent again with each request"],
      ["cap", "a limit on how long an answer may be"],
      ["batch", "group many requests into one discounted job when nobody is waiting for an instant reply"],
      ["eval set", "a fixed set of test questions with known good answers, used to score every change"],
      ["re-rank", "read the fetched passages again with a second model and re-sort them before answering"],
      ["citation", "the source shown with an answer, so users can check it"],
      ["structured output", "answers forced into a fixed shape, such as named fields, so code can check them"],
      ["guardrail service", "a ready-made filter that screens what goes into and comes out of a model for attacks, private data and unsafe content"],
      ["injection", "text that tries to make the model ignore its instructions"],
      ["tool call", "the model asking the app to run one tool, such as looking up an order, and waiting for the result"],
      ["read-only tool", "a tool that can look things up but cannot change anything"],
      ["least privilege", "giving a tool, agent or login only the permissions its job needs"],
      ["threshold", "the line above which an action needs a person's approval"],
      ["keys and secrets", "passwords and access keys that let programs into other systems"],
      ["repository", "the shared store of a project's code"],
      ["service account", "a login used by a program rather than a person"],
      ["stream", "show the answer word by word as it is written, instead of all at the end"],
      ["in parallel", "at the same time, instead of one after another"],
      ["development cost", "the cost of building something, paid once; the bill is the cost of running it, paid every month"],
    ],
    metrics: [{ k: "c", label: "Cheaper" }, { k: "b", label: "Better" }, { k: "s", label: "Safer" }, { k: "f", label: "Faster" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "an attack" }, { kind: "msg", label: "waiting for a person" }],
    goals: [
      { text: "Cheaper ideas are levers on the bill, and most are faster too", step: 2 },
      { text: "Better means quality you can measure and check", step: 3 },
      { text: "Safer means harmless even when the model misbehaves", step: 4 },
      { text: "The right answer to one more for cheaper", step: 6 },
      { text: "Lead with the ideas that serve two headings", step: 7 },
    ],
    steps: [
      {
        short: "Four piles", chapter: "problem", title: "One idea each, and then one more",
        body: ["The question: one design choice that makes an AI app <b>cheaper</b>, one <b>better</b>, one <b>safer</b>, one <b>faster</b>. Then, just as you relax: <b>one more for cheaper</b>.", "One idea per pile runs dry at the follow-up. Below are sixteen real ideas for this chatbot, placed heading by heading."],
        callout: { kind: "idea", text: "The point is to walk out with four ideas per heading ready, not one." },
        metrics: { c: "0", b: "0", s: "0", f: "0" },
        focus: ["cheap", "better", "safer", "faster", "bot"],
        scene: { ents: { user, bot, big, cheap: pile(1, "Cheaper", "green"), better: pile(6.5, "Better", "blue"), safer: pile(12, "Safer", "teal"), faster: pile(17.5, "Faster", "amber") },
          links: { q: L("user", "bot"), m: L("bot", "big") }, flows: [talk, think] },
      },
      {
        short: "Cheaper", chapter: "technique", title: "Cheaper: levers on the bill",
        body: ["Six ideas make it <b>cheaper</b>. Cache the opening every request repeats, send easy requests to a <b>small model</b>, and trim the context and chat history. Cap the answer length, batch overnight jobs, and give one narrow job its own small model.", "Watch the faster pile: <b>five of the six</b> fill it too. Fewer tokens and smaller models also take less time."],
        table: { head: ["Cheaper idea", "Also faster?"], rows: [["Cache the repeated opening", "yes"], ["Route easy requests to a small model", "yes"], ["Trim the context, cap the answer", "yes, both"], ["A small model for one narrow job", "yes"], ["Batch overnight jobs", "no: nobody is waiting"]] },
        changes: ["+ 6 cheaper ideas", "+ 5 of them also faster"],
        metrics: { c: { v: "6", tone: "green" }, b: "0", s: "0", f: { v: "5", tone: "amber" } },
        focus: ["bot", "big", "small", "cheap", "faster"],
        scene: (p) => { count(p, "cheap", 6, "green"); count(p, "faster", 5, "amber");
          p.ents.small = Object.assign({ type: "model", s: 0.95, glyph: "AI", tint: "teal", label: "Small model", tags: [{ text: "takes the easy requests", tone: "green" }] }, spot);
          p.links.e = L("bot", "small"); p.flows = [talk, think, { route: ["e"], kind: "req", label: "easy", back: "res", bounce: true, rate: 0.4, speed: 45 }]; return p; },
      },
      {
        short: "Better", chapter: "technique", title: "Better: quality you can measure and check",
        body: ["Four ideas make it <b>better</b>. Keep a fixed <b>eval set</b> and score every prompt change against it: quality becomes a number instead of an opinion. Re-rank the fetched passages before answering.", "Show <b>citations</b>, so users can check where each answer came from. Force <b>structured output</b> and check it in code: that one fills the safer pile too."],
        table: { head: ["Better idea", "Why it helps"], rows: [["Eval set, every change scored", "quality is a number"], ["Re-rank the fetched passages", "the right one reaches the model more often"], ["Citations", "trusted more, corrected sooner"], ["Structured output, checked in code", "answers can be checked; also safer"]] },
        changes: ["+ 4 better ideas", "+ 1 of them also safer"],
        metrics: { c: "6", b: { v: "4", tone: "blue" }, s: { v: "1", tone: "green" }, f: "5" },
        focus: ["bot", "eval", "better", "safer"],
        scene: (p) => { delete p.ents.small; delete p.links.e; count(p, "better", 4, "blue"); count(p, "safer", 1, "green");
          p.ents.eval = Object.assign({ type: "doc", pile: 3, lines: 5, s: 1.2, tint: "blue", label: "Eval set", tags: [{ text: "score every change", tone: "blue" }] }, spot);
          p.links.ev = L("eval", "bot", { style: "dashed" });
          p.flows = [Object.assign({}, talk, { backLabel: "answer + source" }), think, { route: ["ev"], kind: "write", label: "score", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Safer", chapter: "technique", title: "Safer: harmless even when the model misbehaves",
        body: ["Five ideas make it <b>safer</b>. A <b>guardrail service</b> screens what goes in and out. Tools are <b>read-only</b> and scoped to the task, so a fooled model cannot do damage it was never allowed to do. A <b>person approves</b> refunds above a threshold.", "Add the structured-output check, and basic hygiene: rotate keys, keep secrets out of the repository, use least-privilege service accounts. Say it as a reflex, not as the whole answer."],
        changes: ["+ Guardrail on the way in and out", "+ A person approves big refunds", "~ Safer pile: 1 → 5"],
        metrics: { c: "6", b: "4", s: { v: "5", tone: "green" }, f: "5" },
        focus: ["user", "guard", "bot", "approver", "safer"],
        scene: (p) => { delete p.ents.eval; delete p.links.ev; count(p, "safer", 5, "green");
          p.ents.guard = Object.assign({ type: "block", s: 0.85, glyph: "check", tint: "teal", label: "Guardrail" }, at(-13.5, 3));
          p.ents.approver = Object.assign({ type: "person", s: 1.3, tint: "rose", label: "Approves refunds", tags: [{ text: "above the threshold", tone: "muted" }] }, spot);
          p.links = { a: L("user", "guard"), b: L("guard", "bot"), m: L("bot", "big"), ap: L("bot", "approver") };
          p.flows = [{ route: ["a", "b"], kind: "req", label: "question", rate: 0.35, speed: 45 }, { route: ["a"], kind: "bad", label: "injection", fail: 0.9, rate: 0.3, speed: 40 }, think,
            { route: ["ap"], kind: "msg", label: "refund over the line", back: "res", backLabel: "approved", bounce: true, rate: 0.25, speed: 40 }]; return p; },
      },
      {
        short: "Faster", chapter: "technique", title: "Faster: what the user feels",
        body: ["Two ideas only make it <b>faster</b>. <b>Stream</b> the answer word by word: the total time is the same, but the first word arrives in under a second, and that is what users feel.", "Run independent fetches and tool calls <b>in parallel</b>: three calls that do not depend on each other take the time of the slowest one, not the sum. With the five from cheaper, the faster pile holds seven."],
        changes: ["+ Answer streamed word by word", "+ Independent calls run at once", "~ Faster pile: 5 → 7"],
        metrics: { c: "6", b: "4", s: "5", f: { v: "7", tone: "amber" } },
        focus: ["user", "bot", "t1", "t2"],
        scene: (p) => { delete p.ents.guard; delete p.ents.approver; count(p, "faster", 7, "amber");
          p.ents.user.tags = [{ text: "first word in under a second", tone: "amber" }];
          p.ents.t1 = Object.assign({ type: "timeline", unit: 1.1, s: 1.4, label: "One after another", segs: [g(2, "blue", "call 1"), g(3, "teal", "call 2"), g(1.5, "violet", "call 3")] }, at(-7, 8.5));
          p.ents.t2 = Object.assign({ type: "timeline", unit: 1.1, s: 1.4, label: "In parallel", segs: [g(3, "amber", "all three"), { w: 3.5, tint: null }] }, at(-13.4, 11.7));
          p.links = { q: L("user", "bot"), m: L("bot", "big") };
          p.flows = [{ route: ["q"], kind: "req", label: "question", rate: 0.25, speed: 45 }, { route: ["q"], kind: "res", reverse: true, rate: 3, speed: 60, max: 12 }, think]; return p; },
      },
      {
        short: "One more", chapter: "insight", title: "One more for cheaper: a lever on the bill",
        body: ["Just as you relax: <b>one more for cheaper</b>. The answer is another lever on the <b>bill</b>: cache, route, trim, cap or batch. Batch the overnight jobs: batch work is discounted, and nobody is waiting for it.", "<b>Reusing components</b> is the tempting wrong answer. It saves building time, a development cost, not the running bill the question was about."],
        pair: [{ title: "Reuse existing components", text: "Saves building time once. The question was about the bill." }, { title: "Batch the overnight jobs", text: "Discounted, and nobody is waiting, so the wait does not matter.", tone: "green" }],
        metrics: { c: { v: "6", tone: "green" }, b: "4", s: "5", f: "7" },
        focus: ["jobs", "reuse", "big", "cheap"],
        scene: (p) => { delete p.ents.t1; delete p.ents.t2; delete p.ents.user.tags;
          p.ents.jobs = Object.assign({ type: "queue", n: 5, s: 1.1, tint: "green", label: "Overnight jobs" }, at(6, 9));
          p.ents.reuse = Object.assign({ type: "doc", pile: 2, lines: 4, s: 1.1, state: "dead", label: "Reuse components", tags: [{ text: "not the bill", tone: "red" }] }, at(-8, 10.5));
          p.links.j = L("jobs", "big"); p.flows = [talk, think, { route: ["j"], kind: "heavy", label: "one batch", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Doubles", chapter: "insight", title: "Sixteen ideas, 22 places: lead with the doubles",
        body: ["The piles hold <b>22 places</b> for <b>16 ideas</b>, because six ideas sit under two headings. Five make it cheaper and faster; structured output makes it better and safer.", "Those six are the ones to <b>lead with</b>: one sentence, two headings answered. The tray shows all sixteen, the doubles in gold."],
        table: { head: ["Idea", "Serves"], rows: [["Cache the repeated opening", "cheaper, faster"], ["Route easy requests to a small model", "cheaper, faster"], ["Trim the context, cap the answer", "cheaper, faster"], ["A small model for one narrow job", "cheaper, faster"], ["Structured output, checked in code", "better, safer"]] },
        callout: { kind: "tip", text: "Four or more ideas under every heading, and the doubles first." },
        metrics: { c: "6", b: "4", s: "5", f: "7" },
        focus: ["ideas", "cheap", "better", "safer", "faster"],
        scene: (p) => { delete p.ents.jobs; delete p.ents.reuse; delete p.links.j; p.flows = [talk, think];
          p.ents.ideas = Object.assign({ type: "cells", n: 16, cols: 8, s: 1.2, label: "The sixteen ideas", fill: Array.from({ length: 16 }, (_, i) => (i < 6 ? "amber" : "slate")), tags: [{ text: "6 serve two headings", tone: "amber" }] }, at(4, 10)); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Cheaper</b> ideas are levers on the bill: cache, route to a small model, trim, cap, batch.", "<b>Better</b> means measured and checkable: an eval set, re-ranking, citations, structured output.", "<b>Safer</b> means harmless when the model misbehaves: a guardrail, read-only tools, a person for big refunds, key hygiene.", "<b>Faster</b> is what users feel: stream the answer, run independent calls in parallel.", "Have four per heading ready, answer <b>one more for cheaper</b> with a lever on the bill, and <b>lead with the doubles</b>."],
        metrics: { c: "6", b: "4", s: "5", f: "7" },
        frame: "all",
      },
    ],
  };
})();
