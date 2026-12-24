/* Walkthrough on the Start here tab: four jobs at a small shop, handed to four kinds of AI.
   Every number is one a later tab computes: the returns desk (9 of 12, then 12 of 12), the estate map (51, 31 and 43 squares),
   the late-order line (787 against 880 in 1,000) and the ten-sentence writer (11 copied, 9 made up). */
(window.WALKS = window.WALKS || {}).ai = (function () {
  const owner = { type: "person", x: -17, y: 4, label: "The owner", tint: "sand" };
  const jobs = { type: "queue", x: -10, y: 0, n: 4, label: "Four jobs", tint: "slate" };
  const clerk = { type: "block", x: 0, y: -10.5, label: "The clerk", glyph: "rules", tint: "blue" };
  const nav = { type: "block", x: 0, y: -3.5, label: "The navigator", glyph: "search", tint: "teal" };
  const app = { type: "model", x: 0, y: 3.5, label: "The apprentice", glyph: "learn", tint: "orange" };
  const writer = { type: "model", x: 0, y: 10.5, label: "The writer", glyph: "write", tint: "violet" };
  const cust = { type: "crowd", x: 15, y: 0, label: "Customers", tint: "sand", n: 4 };
  /* what each worker produced, as something you can count, beside the worker */
  const marks = (n, right, cols, s, x, y, label, tag, tone) => ({ type: "cells", x, y, n, cols, s, label, fill: Array.from({ length: n }, (_, i) => (i < right ? "green" : "red")), tags: [{ text: tag, tone, dy: -8 }] });
  const returns = (right) => marks(12, right, 6, 0.85, 7.5, -11, "Twelve returns", right + " of 12 right", right === 12 ? "green" : "amber");
  const squares = { type: "bar", x: 7, y: -4.5, v: 43, max: 51, ghost: true, w: 1.3, tint: "teal", label: "Squares looked at", tags: [{ text: "43 of 51, the shortest route", tone: "green" }] };
  const right = { type: "bar", x: 7, y: 2.5, v: 880, max: 1000, ghost: true, w: 1.3, tint: "orange", label: "Right on 1,000 new orders", tags: [{ text: "880, against 787 for the guess", tone: "green" }] };
  const photo = { type: "cells", x: 6.5, y: 4.5, n: 784, cols: 28, s: 0.21, label: "A small photo: 784 dots", fill: 784, tint: "slate", tags: [{ text: "784 dots in", tone: "violet", dy: -8 }] };
  const sentences = marks(20, 11, 10, 0.6, 7.5, 10.5, "Twenty sentences", "11 copied, 9 made up", "red");
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const j1 = L("jobs", "clerk"), j2 = L("jobs", "nav"), j3 = L("jobs", "app"), j4 = L("jobs", "writer");
  const o1 = L("clerk", "cust"), o2 = L("nav", "cust"), o3 = L("app", "cust"), o4 = L("writer", "cust");
  const ask = L("owner", "jobs", { style: "dashed" });
  const all = (t, flows) => ({
    ents: { owner, jobs, clerk: t[0] ? tag(clerk, t[0][0], t[0][1]) : clerk, nav: t[1] ? tag(nav, t[1][0], t[1][1]) : nav, app: t[2] ? tag(app, t[2][0], t[2][1]) : app, writer: t[3] ? tag(writer, t[3][0], t[3][1]) : writer, cust },
    links: { ask, j1, j2, j3, j4, o1, o2, o3, o4 }, flows: flows || [],
  });
  /* one worker at a time, with what it produced beside it */
  const one = (id, e, jl, ol, extra, kind) => {
    const ents = Object.assign({ owner, jobs, cust }, extra); ents[id] = e;
    const links = { ask }; links.j = jl; links.o = ol;
    return { ents, links, flows: [{ route: ["j", "o"], kind: kind || "req", rate: 0.5, speed: 70 }] };
  };
  return {
    title: "Four jobs at the shop, four kinds of AI",
    summary: "Hand four jobs at a small shop to four kinds of AI, a rulebook, a search, a learner and a writer, and see what each gets right and where each one fails.",
    plain: "the owner says “add AI” and the team has four jobs to hand over. This walk gives each job to the worker that suits it and writes down what happened. You see how many returns the rulebook got right and how many squares of the map the navigator looked at. You see how well a logbook beats a guess, and how many of the writer's sentences were made up. Every number is one you can reproduce on the later tabs.",
    reallife: "A workshop taking on four workers for four different jobs. You would not ask the one who follows a rulebook to write the adverts, or the one who writes adverts to decide refunds. Knowing which worker suits which job is most of what there is to know about AI.",
    startby: "Press Next to hand the four jobs over one at a time, and watch the four boxes above the scene. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence: any machine doing a job that would take thinking if a person did it"],
      ["rule", "an instruction of the form “if this is true, do that”, written by a person"],
      ["rule-based system", "a program that answers by working down a list of such rules"],
      ["search", "finding an answer by trying possibilities in a sensible order and keeping the best"],
      ["machine learning", "a program working out its own rule from examples, with nobody writing the rule"],
      ["logbook", "the shop's record of past orders: what each one was, and what happened to it"],
      ["example", "one past case with its answer attached, such as an order and whether it was late"],
      ["deep learning", "machine learning built from many layers of simple sums, used for photos, sound and language"],
      ["generative AI", "AI that produces something new, such as text or a picture, instead of only an answer"],
      ["made up", "said fluently by the machine although nothing it read says so; engineers call it a hallucination"],
      ["know-how", "what somebody has to know to do the job well"],
      ["rulebook", "the whole list of rules a program follows, in the order they are read"],
      ["chatbot", "a program you type to and that types back"],
      ["VAT", "a sales tax added to the price, worked out as a fixed share of it"],
    ],
    metrics: [{ k: "kind", label: "Kind of AI" }, { k: "who", label: "Where the know-how came from" }, { k: "why", label: "Can it say why" }, { k: "fail", label: "How it did" }],
    legend: [{ kind: "req", label: "a job handed over and answered" }, { kind: "bad", label: "a wrong answer reaching a customer" }, { kind: "write", label: "something a person wrote down" }],
    goals: [
      { text: "What the word AI covers, and what it does not", step: 2 },
      { text: "What rules are good at, and where they run out", step: 4 },
      { text: "How search and learning differ from rules", step: 6 },
      { text: "Why a writer can be fluent and wrong", step: 8 },
    ],
    steps: [
      {
        short: "Add AI", chapter: "problem", title: "“Add AI” is not one request",
        body: ["The owner of a small online shop comes back from a trade fair and says two words to the team: “add AI”.", "The team lists the four jobs that eat their week: deciding returns, planning the van's route, warning customers whose order will be late, and writing product descriptions. They are four different jobs, and no single kind of AI suits all four."],
        metrics: { kind: "not chosen yet", who: null, why: null, fail: null },
        table: { head: ["", "The four jobs"], rows: [["1", "decide returns"], ["2", "plan the van's route"], ["3", "warn of late orders"], ["4", "write descriptions"]] },
        focus: ["owner", "jobs"],
        scene: { ents: { owner, jobs: tag(jobs, "4 jobs waiting", "amber") }, links: { ask: L("owner", "jobs", { style: "dashed", label: "add AI" }) }, flows: [] },
      },
      {
        short: "What counts", chapter: "insight", title: "AI is a family, not one machine",
        body: ["AI means any machine doing a job that would take thinking if a person did it. That covers a list of rules written fifty years ago and a chatbot written last year.", "What separates the family members is where the know-how comes from. A person wrote it down, or the machine searched for the answer, or the machine worked a rule out from examples."],
        callout: { kind: "idea", text: "For anything sold as AI, ask one question first: who put the know-how in, and how?" },
        changes: ["+ Four workers, one for each kind"],
        metrics: { kind: "four kinds", who: "a person, a search, or examples", why: "depends on the kind", fail: null },
        table: { head: ["Kind", "Where the know-how comes from"], rows: [["rules", "a person wrote them"], ["search", "tried and compared"], ["learning", "found in examples"], ["writing", "learned from reading"]] },
        scene: all([["written rules", "blue"], ["tries possibilities", "blue"], ["learns from examples", "blue"], ["writes new text", "blue"]]),
      },
      {
        short: "Rules", chapter: "technique", title: "Job 1: the clerk decides returns from a rulebook",
        body: ["The returns manager writes six rules. Faulty goods get a refund. Opened hygiene items and sale items are refused. Anything past 30 days is refused. Unopened goods get a refund, and opened goods get shop credit.", "The clerk reads down the list and uses the first rule that fits. On twelve returns it gets nine right, and for each one it can name the rule that decided."],
        callout: { kind: "tip", text: "A rulebook is the only kind of AI here that can always say exactly why. That is why tax, insurance and safety checks still run on rules." },
        changes: ["+ Six rules, written by the manager", "+ Every decision names its rule", "~ 9 of 12 returns decided correctly"],
        metrics: { kind: "rules", who: "the manager wrote it", why: { v: "yes: it names the rule", tone: "green" }, fail: { v: "9 of 12 right", tone: "amber" } },
        table: { head: ["Twelve returns", "How many"], rows: [["right", "9"], ["wrong", "3"], ["no rule fit", "0"]] },
        focus: ["jobs", "clerk", "returns"],
        scene: one("clerk", tag(clerk, "6 rules", "blue"), j1, o1, { returns: returns(9) }),
      },
      {
        short: "Exceptions", chapter: "tradeoff", title: "The three it got wrong, and why the list never ends",
        body: ["The three mistakes were a Christmas present returned on day 38, shoes the shop sent in the wrong size, and a customer who wrote on day 28 and got no reply. Nobody had written a rule for any of them.", "Three more rules fix all three: 12 of 12. But five yes-or-no facts already make 32 situations, and ten make 1,024. Customers keep arriving with one more fact."],
        callout: { kind: "warn", text: "A rulebook never says “I do not know”. In a situation nobody thought about it still gives an answer, with the same confidence." },
        changes: ["+ Three exception rules: 12 of 12", "- Ten facts make 1,024 situations, and 32 were thought through"],
        metrics: { kind: "rules", who: "the manager wrote it", why: { v: "yes: it names the rule", tone: "green" }, fail: { v: "wrong in cases nobody wrote down", tone: "red" } },
        table: { head: ["", "Result"], rows: [["six rules", "9 of 12"], ["nine rules", "12 of 12"], ["5 facts", "32 situations"], ["10 facts", "1,024 situations"]] },
        focus: ["jobs", "clerk", "returns"],
        scene: one("clerk", tag(clerk, "9 rules, and counting", "amber"), j1, o1, { returns: returns(12) }),
      },
      {
        short: "Search", chapter: "technique", title: "Job 2: the navigator finds the van's route by trying",
        body: ["Nobody can write a rule for every street map. The navigator is given the map and one instruction: find the shortest way. On a housing estate full of dead ends, it is run three ways.", "Trying everywhere, nearest first, looks at 51 squares and finds the 18-step route. Heading straight for the customer looks at only 31 and comes back with 26 steps. Counting steps so far plus steps left looks at 43 and finds the 18."],
        callout: { kind: "idea", text: "Search needs no examples and no rulebook. It needs a clear goal, the legal moves, and time to try them. The shortcut that looks cleverest is the one a dead end fools." },
        changes: ["+ A goal and a map, and no rules", "~ 43 squares looked at for the shortest route", "- The greedy shortcut: 8 steps too long"],
        metrics: { kind: "search", who: "nobody: it tried and compared", why: { v: "yes: it can show the route", tone: "green" }, fail: { v: "18 steps, the shortest", tone: "green" } },
        table: { head: ["On the estate", "Looked at", "Route"], rows: [["try everywhere", "51", "18"], ["head straight", "31", "26"], ["so far + left", "43", "18"]] },
        focus: ["jobs", "nav", "squares"],
        scene: one("nav", nav, j2, o2, { squares }),
      },
      {
        short: "Learning", chapter: "technique", title: "Job 3: the apprentice learns from the logbook",
        body: ["Which orders will arrive late? The manager guesses: anything beyond 25 km. On 1,000 new orders that guess is right 787 times.", "The apprentice is given a logbook of 50 past orders instead of a rule. It tries every line from 1 to 80 km and keeps the one with the fewest mistakes: 42 km. On the same 1,000 new orders it is right 880 times."],
        callout: { kind: "idea", text: "Nobody told the machine 42. This is machine learning: the examples wrote the rule." },
        changes: ["+ 50 past orders, each marked late or on time", "+ A learned line at 42 km", "~ Right on 880 of 1,000 new orders, against 787 for the guess"],
        metrics: { kind: "machine learning", who: "50 examples in the logbook", why: { v: "here, yes: one line", tone: "amber" }, fail: { v: "880 of 1,000 right", tone: "green" } },
        table: { head: ["On 1,000 new orders", "Right"], rows: [["the guess, 25 km", "787"], ["the learned line, 42 km", "880"], ["learned from", "50 orders"]] },
        focus: ["jobs", "app", "right"],
        scene: one("app", tag(app, "late beyond 42 km", "green"), j3, o3, { right }),
      },
      {
        short: "Deep", chapter: "insight", title: "The same idea with millions of numbers",
        body: ["The apprentice learned one number from one column. Telling a mug from a kettle in a photo takes millions of numbers, arranged in layers, each layer working on what the one before it found.", "That is deep learning. It is still machine learning: examples in, a rule out. The rule is now far too large for anyone to read."],
        callout: { kind: "warn", text: "A learned line at 42 km can be read and argued with. Millions of learned numbers cannot, so a deep model is checked by testing its answers." },
        changes: ["+ Photos, sound and language come within reach", "- Nobody can read the rule it learned"],
        metrics: { kind: "deep learning", who: "many thousands of examples", why: { v: "no: only by testing", tone: "red" }, fail: null },
        table: { head: ["", "How big the learned rule is"], rows: [["one column", "1 number"], ["a small photo", "784 dots in"], ["a deep model", "millions of numbers"]] },
        focus: ["app", "photo"],
        scene: one("app", tag(app, "millions of numbers", "violet"), j3, o3, { photo }),
      },
      {
        short: "Writing", chapter: "technique", title: "Job 4: the writer makes new text, one word at a time",
        body: ["The writer has read the shop's ten product sentences. Asked to write, it picks a likely next word, then another, until it reaches a full stop.", "Out of 20 sentences, 11 are copies of what it read and 9 are new. One says the steel kettle boils in 4 minutes. The shelf says 3: the 4 came from the sentence about the glass kettle."],
        callout: { kind: "warn", text: "Every word was a likely next word, and the sentence is false. A writer has one voice for what it read and what it made up." },
        changes: ["+ Text nobody typed in", "- 9 of 20 sentences are on no shelf", "- Nothing marks which ones"],
        metrics: { kind: "generative AI", who: "everything it has read", why: { v: "no: it only sounds sure", tone: "red" }, fail: { v: "9 of 20 made up", tone: "red" } },
        table: { head: ["Twenty sentences", "How many"], rows: [["copied from a shelf", "11"], ["made up", "9"], ["marked as made up", "0"]] },
        focus: ["jobs", "writer", "sentences"],
        scene: one("writer", tag(writer, "9 of 20 made up", "red"), j4, o4, { sentences }, "bad"),
      },
      {
        short: "In charge", chapter: "solution", title: "Each worker has a job, and a person answers for all four",
        body: ["The clerk keeps the returns, with a person for the cases no rule fits. The navigator plans the van. The apprentice warns of late orders and is taught again when the roads change. The writer drafts, and an editor checks every line.", "Adding VAT to an order stays ordinary software. Closing a customer's account for good stays with a person."],
        callout: { kind: "tip", text: "The machine does not answer for its mistakes. Whoever put it to work does, so somebody has to be watching what it produces." },
        metrics: { kind: "one per job", who: "written, searched or learned", why: "rules and search can", fail: { v: "a person checks each", tone: "green" } },
        table: { head: ["Job", "Who does it"], rows: [["returns", "rules + a person"], ["the route", "search"], ["late orders", "learning"], ["descriptions", "writing + an editor"]] },
        scene: all([["returns", "green"], ["the route", "green"], ["late orders", "green"], ["first drafts", "amber"]], [{ route: ["j1", "o1"], rate: 0.4, speed: 70 }, { route: ["j2", "o2"], rate: 0.4, speed: 70 }, { route: ["j3", "o3"], rate: 0.4, speed: 70 }, { route: ["j4", "o4"], rate: 0.4, speed: 70 }]),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>AI</b> is a family: any machine doing a job that would take thinking if a person did it.", "<b>Rules</b>: a person writes the know-how down. Exact and explainable, and wrong in cases nobody wrote down.", "<b>Search</b>: given a goal and the legal moves, the machine tries possibilities and keeps the best.", "<b>Machine learning</b>: the machine works a rule out from examples. <b>Deep learning</b> is the same with millions of numbers.", "<b>Generative AI</b> writes what is likely to come next, which is not always what is true.", "A person chooses the worker, checks the work and answers for it."],
        callout: { kind: "next", text: "Each later tab is one of these workers with the controls in your hands. The Rules tab starts at the returns desk." },
        frame: "all",
        metrics: { kind: "one per job", who: "written, searched or learned", why: "rules and search can", fail: { v: "a person checks each", tone: "green" } },
      },
    ],
    page: "ai", pane: "aistart",
  };
})();
