/* Walkthrough on the Make it yours tab: the three doors (brief it, hand it the book, teach it) and the
   gaps that pick a door; LoRA's sticky notes at the tab's default setting (rank 8 on q and v of a
   6.74B model: 4.19M trainable, 0.062%) and its memory bill (108, 13.5 and 3.8 GB against one 24 GB
   card); the forgetting simulation's seeded results (clinic model 100% and 50%; notes only 46% and
   99%; frozen 47% and 99%; replay 92% and 99%); and the distillation results (14 labels: 83% test,
   83% agreement; 1,500 teacher-labelled points: 100% and 100%). */
(window.WALKS = window.WALKS || {})["train-ttune"] = (function () {
  const P = (u, v) => [(u + v) * 0.7071, (v - u) * 0.7071];   /* u: right across the screen, v: toward you */
  const at = (u, v) => { const [x, y] = P(u, v); return { x, y }; };
  const [wx, wy] = P(2.5, 0);
  const bar = (u, v, val, max, tint, label, tag, tone, extra) => Object.assign({ type: "bar", v: val, max, h: 64, w: 1.2, ghost: true, tint, label, tags: [{ text: tag, tone }] }, at(u, v), extra || {});
  const clinic = (frozen) => Object.assign({ type: "layers", s: 1.1, label: "Clinic model", items: [{ text: "last layer", tint: "amber" }, { text: frozen ? "earlier layers: frozen" : "earlier layers", tint: frozen ? "slate" : "amber" }] }, at(-7.5, 0));
  const meters = (p, old, oldTag, oldTone, pocket, pocketTag) => {
    p.ents.oldB = bar(8, -3, old, 100, oldTone === "red" ? "red" : "green", "Old caseload right", oldTag, oldTone, oldTone === "red" ? { state: "hot" } : {});
    p.ents.pocketB = bar(12, -1, pocket, 100, "green", "Pocket right", pocketTag, "green");
    return p;
  };
  const doors = {
    ents: {
      model: Object.assign({ type: "model", s: 1.3, tint: "violet", label: "Foundation model", tags: [{ text: "years of training" }] }, at(-7.5, 0)),
      brief: Object.assign({ type: "doc", tint: "paper", label: "Brief it: the prompt" }, at(2, -8)),
      book: Object.assign({ type: "db", tint: "blue", label: "Hand it the book: retrieval" }, at(4, 0)),
      teach: Object.assign({ type: "cells", n: 9, cols: 3, s: 0.9, tint: "violet", label: "Teach it: change the weights" }, at(6, 8)),
    },
    links: { lBrief: { from: "brief", to: "model" }, lBook: { from: "book", to: "model" }, lTeach: { from: "teach", to: "model", style: "dashed" } },
    flows: [
      { route: ["lBrief"], kind: "msg", label: "brief", rate: 0.35, speed: 45 },
      { route: ["lBook"], kind: "res", label: "page", rate: 0.35, speed: 45 },
      { route: ["lTeach"], kind: "write", label: "nudge", rate: 0.35, speed: 45 },
    ],
  };
  return {
    title: "Adapt a big model: three doors, and what teaching costs",
    summary: "You almost never train from scratch. Brief the model, hand it the book, or teach it new weights. Then watch sticky-note training cut the memory bill from 108 GB to 3.8 GB. Watch specialising wipe out an old skill, and a small student learn a big teacher's map.",
    plain: "a big model someone else trained already knows a lot. To fit it to your job you can change what you tell it, or give it documents to read when a question comes in. Or you can train its weights a little further. Only training changes the model itself, so only training costs memory, and it can overwrite old skills unless some old examples stay in the mix.",
    reallife: "Bringing a skilled cook into your restaurant. You can pin tonight's notes by the stove, hand over the supplier's price list, or train their palate in the house style. Train them only on the house speciality and they start fumbling the everyday dishes, so you keep a few of those in every training week.",
    startby: "Press Next to walk through the three doors, then the cost of the third. The bars on the right change meaning in each part: read the label under each one. Arrow keys work too.",
    terms: [
      ["foundation model", "a big general model someone else already trained; you start from it, never from zero"],
      ["weights", "the numbers that hold everything a model has learned"],
      ["brief it", "change only the written brief the model reads before answering"],
      ["prompt", "the written brief the model reads before it answers"],
      ["prompt engineering", "improving only that written brief; the model itself does not change"],
      ["hand it the book", "keep the facts outside the model and fetch them when a question comes in"],
      ["retrieval", "fetching the relevant documents at question time for the model to read"],
      ["RAG", "retrieval-augmented generation: fetch the right documents, then let the model read them"],
      ["teach it", "change the weights themselves"],
      ["fine-tuning", "continuing training on your own examples, so the weights themselves change"],
      ["full fine-tune", "updating every weight in the model: the expensive kind"],
      ["PEFT", "parameter-efficient fine-tuning: freeze the model and train a small add-on instead of everything"],
      ["gate", "a plain code check that blocks an output, whatever the model thinks"],
      ["register", "the tone and word choices a profession writes in"],
      ["LoRA", "low-rank adaptation: freeze the big matrix and train two thin strips whose product is the correction"],
      ["matrix", "one rectangular block of weights; a model is thousands of them"],
      ["frozen", "left exactly as trained, receiving no updates"],
      ["rank", "r, the width of the strips: how rich a correction the notes can express"],
      ["r", "the rank: the width of the two strips"],
      ["q and v", "two of the four matrices in the attention part of every layer, where the original recipe put its notes"],
      ["trainable", "allowed to change during training"],
      ["sticky notes", "the two thin trained strips; the frozen page under them never changes"],
      ["GB", "gigabytes: a measure of memory"],
      ["gradients", "the direction training works out to nudge each number it may change"],
      ["optimiser", "the part of training that makes each update; it keeps extra bookkeeping for every number it may change"],
      ["QLoRA", "LoRA with the frozen page squeezed to 4-bit numbers, so the page shrinks too"],
      ["4-bit", "numbers stored coarsely, in 4 bits each, to save memory"],
      ["card", "one graphics card (GPU) and its own memory"],
      ["GPU", "the graphics chip that does a model's arithmetic"],
      ["activations", "the working numbers a model produces as it runs; they need memory too"],
      ["clinic model", "a small network trained on an everyday caseload"],
      ["caseload", "the everyday cases the clinic model learned first"],
      ["pocket", "the specialist cases: one small corner of the map where the right answer flips"],
      ["specialise", "continue training on a new domain's examples"],
      ["catastrophic forgetting", "new training overwriting an old skill, because nothing in the new data defends it"],
      ["freeze", "lock some layers so training cannot move them"],
      ["layer", "one row of the network's neurons"],
      ["batch", "the small group of examples one training step learns from"],
      ["loss", "one number for how wrong the model is; training pushes it down"],
      ["replay", "mixing a slice of the old data back into the specialist training"],
      ["learning rate", "the step size, from the step size tab"],
      ["test suite", "a fixed set of checks a model must pass before it is released"],
      ["serve", "run a model for real users"],
      ["distillation", "training a small student model to imitate a big teacher's answers"],
      ["teacher", "the big trained model"],
      ["student", "the small model learning to copy it"],
      ["dials", "this lab's word for learnable numbers"],
      ["archive", "the original labelled training set, lost in this story"],
      ["held-out test", "fresh cases neither model trained on, where accuracy is measured"],
      ["soft labels", "the teacher's confidence, not just its verdict: 0.93 teal means 93% sure it is teal"],
      ["agreement", "the share of the test where student and teacher give the same answer"],
      ["compute", "machine time, which training spends"],
    ],
    legend: [{ kind: "msg", label: "a brief" }, { kind: "res", label: "a fetched page, or a soft label" }, { kind: "write", label: "a training nudge" }],
    goals: [
      { text: "The three doors, and which gap each one fixes", step: 2 },
      { text: "How LoRA trains 0.062% of a model", step: 3 },
      { text: "Why the memory bill drops from 108 GB to 3.8 GB", step: 4 },
      { text: "Catastrophic forgetting, and the replay fix", step: 7 },
      { text: "Distillation: a student a fifth the size", step: 8 },
    ],
    steps: [
      {
        short: "Three doors", chapter: "concept", title: "Three ways to close the gap",
        body: ["You will almost never train from scratch. You start from a <b>foundation model</b> that already spent years' worth of compute learning language.", "To close the gap to your job there are three doors: <b>brief it</b>, <b>hand it the book</b>, or <b>teach it</b>. Only the third changes the model."],
        table: { head: ["Door", "What changes"], rows: [["brief it: prompt engineering", "nothing: only the brief it reads"], ["hand it the book: RAG", "nothing: the facts stay outside"], ["teach it: fine-tuning", "the weights themselves"]] },
        focus: ["model", "brief", "book", "teach"],
        scene: doors,
      },
      {
        short: "Which door", chapter: "technique", title: "Ask where the failure lives",
        body: ["Ask one question: does the failure live in the <b>facts</b> it was given, or in how it <b>reads and writes</b>?", "Facts that change daily or must be cited go to <b>retrieval</b>. Vocabulary, voice and format live in the <b>weights</b>, so they go to fine-tuning, usually the PEFT kind."],
        table: { head: ["The gap", "The door"], rows: [["specialist medical vocabulary", "teach it: PEFT"], ["today's prices, cited", "hand it the book"], ["house voice, 12,000 example replies", "teach it, plus a gate"], ["demo on Friday, no data", "brief it"], ["confidential contracts per client", "hand it the book"]] },
        callout: { kind: "idea", text: "Weights hold skills, style and vocabulary. The prompt holds instructions. Retrieval holds facts." },
        focus: ["brief", "book", "teach"],
        scene: (p) => { p.ents.brief.tags = [{ text: "Friday demo, no data", tone: "muted" }]; p.ents.book.tags = [{ text: "daily prices, per-client contracts", tone: "blue" }];
          p.ents.teach.tags = [{ text: "medical vocabulary, house voice", tone: "violet" }]; p.ents.teach.state = "lit"; return p; },
      },
      {
        short: "Sticky notes", chapter: "how", title: "LoRA: sticky notes on a frozen page",
        body: ["The usual way to teach is <b>LoRA</b>. Each big weight matrix, 4,096 × 4,096 numbers, stays <b>frozen</b>, like a printed page you may not reprint.", "Training touches only two thin strips of 4,096 × r, the <b>sticky notes</b>. At rank 8 on the q and v matrices, that is 4.19M trainable numbers out of 6.74B: <b>0.062%</b>."],
        table: { head: ["Part", "Size", "Trained?"], rows: [["the page, W", "4,096 × 4,096", "no, frozen"], ["strip A", "4,096 × r", "yes"], ["strip B", "r × 4,096", "yes"]] },
        callout: { kind: "tip", text: "Ranks as small as 1 to 4, on q and v only, matched full fine-tuning on several benchmarks. A domain usually needs a nudge, not a rewrite." },
        focus: ["W", "A", "B", "model"],
        scene: (p) => { ["brief", "book", "teach"].forEach((k) => delete p.ents[k]); p.flows = [];
          p.ents.model.tags = [{ text: "6.74B numbers, frozen" }];
          p.ents.W = { type: "cells", x: wx, y: wy, n: 36, cols: 6, s: 0.85, tint: "slate", label: "Frozen page W: 4,096 × 4,096" };
          p.ents.A = { type: "cells", x: wx, y: wy - 4.4, n: 6, cols: 6, s: 0.85, tint: "amber", label: "Strip A: 4,096 × r" };
          p.ents.B = { type: "cells", x: wx - 4.4, y: wy, n: 6, cols: 1, s: 0.85, tint: "amber", label: "Strip B: r × 4,096" };
          p.links = { part: { from: "model", to: "W", style: "dashed" } };
          p.flows = [{ route: ["part"], kind: "write", label: "nudge", rate: 0.3, speed: 40, reverse: true }]; return p; },
      },
      {
        short: "Memory bill", chapter: "tradeoff", title: "The memory bill: 108 GB down to 3.8 GB",
        body: ["Training memory holds the weights, plus <b>gradients</b> and <b>optimiser</b> bookkeeping for every number that may change. A <b>full fine-tune</b> of this 6.74B model needs <b>108 GB</b>.", "LoRA trains so few numbers that it needs <b>13.5 GB</b>. <b>QLoRA</b> also squeezes the frozen page to 4-bit numbers: 3.8 GB, one 24 GB card with room left for activations."],
        table: { head: ["Way to train", "Memory"], rows: [["full fine-tune", "108 GB"], ["LoRA", "13.5 GB"], ["QLoRA", "3.8 GB"], ["one desktop card holds", "24 GB"]] },
        callout: { kind: "warn", text: "Save the full fine-tune for one narrow task with oceans of labels and a hard cost ceiling. It also forgets more on the way." },
        changes: ["+ Memory to train, three ways", "+ One 24 GB card, for scale"],
        focus: ["fullB", "loraB", "qB", "card"],
        scene: (p) => { p.flows = [];
          p.ents.fullB = bar(7.5, -4, 108, 108, "rose", "Full fine-tune", "108 GB", "red", { state: "hot" });
          p.ents.loraB = bar(10, -2, 13.5, 108, "amber", "LoRA", "13.5 GB", "amber");
          p.ents.qB = bar(12.5, 0, 3.8, 108, "green", "QLoRA", "3.8 GB", "green");
          p.ents.card = Object.assign({ type: "chip", s: 0.9, label: "One 24 GB card" }, at(12.5, 6)); return p; },
      },
      {
        short: "Forgetting", chapter: "problem", title: "Specialise, and the old skill collapses",
        body: ["Now a small clinic model, trained until its everyday <b>caseload</b> is 100% right. A specialist ward sends notes: a small <b>pocket</b> of cases where the right reading flips. The model gets the pocket 50% right.", "Train on the ward's notes only, for 1,500 steps. The pocket climbs to 99%. The old caseload falls to <b>46%</b>: worse than guessing."],
        callout: { kind: "warn", text: "That is catastrophic forgetting: the disagreement was local, the damage is global." },
        changes: ["~ Pocket: 50% to 99%", "~ Old caseload: 100% to 46%"],
        focus: ["clinic", "notes", "oldB", "pocketB"],
        scene: (p) => { ["model", "W", "A", "B", "fullB", "loraB", "qB", "card"].forEach((k) => delete p.ents[k]);
          p.ents.clinic = clinic(false);
          p.ents.notes = Object.assign({ type: "doc", pile: 3, tint: "rose", label: "Specialist notes" }, at(4, -6.5));
          p.ents.old = Object.assign({ type: "cells", n: 16, cols: 4, s: 0.8, tint: "slate", label: "Old caseload" }, at(4, 5));
          meters(p, 46, "46%, was 100%", "red", 99, "99%, was 50%");
          p.links = { lNotes: { from: "notes", to: "clinic" }, lOld: { from: "old", to: "clinic", style: "dashed" } };
          p.flows = [{ route: ["lNotes"], kind: "write", label: "note", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "Freeze", chapter: "problem", title: "Freeze the early layers: it still forgets",
        body: ["Try the gentle-sounding fix: <b>freeze</b> all but the last layer, then train on the notes again. The old caseload still falls, to <b>47%</b>. The pocket reaches 99%.", "Freezing limits <b>where</b> change happens, not what the loss cares about. With only specialist notes in the batch, whatever can move gets spent on the pocket."],
        callout: { kind: "idea", text: "The fix is in the data, not the plumbing." },
        changes: ["~ Earlier layers: frozen", "~ Old caseload: 47%, barely better"],
        focus: ["clinic", "oldB", "pocketB"],
        scene: (p) => { p.ents.clinic = clinic(true); meters(p, 47, "47%", "red", 99, "99%"); return p; },
      },
      {
        short: "Replay", chapter: "solution", title: "Mix the old caseload back in",
        body: ["Now make <b>half of every batch</b> old caseload. The loss has to defend the general skill while it learns the pocket. Both survive: old caseload <b>92%</b>, pocket 99%.", "Production runs do this: mix old data back in (<b>replay</b>), keep the learning rate low, and gate the release on a general test suite."],
        table: { head: ["Way to specialise", "Old caseload", "Pocket"], rows: [["before: the clinic model", "100%", "50%"], ["specialist notes only", "46%", "99%"], ["freeze all but the last layer", "47%", "99%"], ["notes plus old caseload", "92%", "99%"]] },
        callout: { kind: "tip", text: "The few points still missed sit where the two readings truly conflict: no single map can satisfy both at the same spot." },
        focus: ["clinic", "old", "oldB", "pocketB"],
        scene: (p) => { p.ents.clinic = clinic(false); meters(p, 92, "92%", "green", 99, "99%");
          p.ents.old.state = "lit"; p.links.lOld.style = "solid";
          p.flows = [{ route: ["lNotes"], kind: "write", label: "note", rate: 0.4, speed: 50 }, { route: ["lOld"], kind: "write", label: "old", rate: 0.4, speed: 50 }]; return p; },
      },
      {
        short: "Distil", chapter: "technique", title: "Too big to serve: distil it into a student",
        body: ["When the model is right but too big to serve, distil it. A <b>teacher</b> with 354 dials learned a spiral from a 140-case archive that is now gone. It scores 100% on a held-out test.", "A <b>student</b> a fifth its size, 74 dials, trained on the 14 surviving labels, scores 83%. Trained on 1,500 fresh points the teacher labelled, confidence included, it scores <b>100%</b>."],
        table: { head: ["The student learned from", "Test", "Agrees with teacher"], rows: [["the 14 surviving labels", "83%", "83%"], ["the teacher: 1,500 soft labels", "100%", "100%"]] },
        callout: { kind: "warn", text: "The student buys the map, not the textbook. It also inherits the teacher's mistakes, so it must still pass the held-out test." },
        focus: ["teacher", "student", "s14B", "sTB"],
        scene: (p) => { ["clinic", "notes", "old", "oldB", "pocketB"].forEach((k) => delete p.ents[k]);
          p.ents.teacher = Object.assign({ type: "model", s: 1.3, tint: "violet", label: "Teacher: 354 dials", tags: [{ text: "100% on the test", tone: "green" }] }, at(-7.5, 0));
          p.ents.student = Object.assign({ type: "model", s: 0.8, tint: "teal", label: "Student: 74 dials" }, at(2.5, 0));
          p.ents.few = Object.assign({ type: "cells", n: 14, cols: 7, s: 0.7, tint: "amber", label: "14 surviving labels" }, at(-2.5, 5));
          p.ents.s14B = bar(8, -3, 83, 100, "amber", "Student from 14 labels", "83%", "amber");
          p.ents.sTB = bar(12, -1, 100, 100, "green", "Student from the teacher", "100%", "green");
          p.links = { lTeach: { from: "teacher", to: "student" }, lFew: { from: "few", to: "student", style: "dashed" } };
          p.flows = [{ route: ["lTeach"], kind: "res", label: "0.93 teal", rate: 0.45, speed: 50 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Three doors: <b>brief it</b>, <b>hand it the book</b>, or <b>teach it</b>. Only the third changes the weights.", "Facts go to retrieval; vocabulary, voice and format go to the <b>weights</b>.", "<b>LoRA</b> trains two thin strips, 0.062% of the model: 108 GB of memory becomes 13.5 GB, or 3.8 GB with QLoRA.", "Specialising on new notes alone causes <b>catastrophic forgetting</b>; replay keeps the old skill.", "<b>Distillation</b>: a small student learns the teacher's map from its soft labels."],
        frame: "all",
      },
    ],
  };
})();
