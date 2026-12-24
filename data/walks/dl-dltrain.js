/* Walkthrough on the Making it train tab: every shoe in the studio photos sat on the same grey table, and the last
   inspector leans on that shortcut (perfect in training, 261 of 400 new photos). Dropout breaks the habit (334 at 50%,
   too much at 80%); shifted and mirrored copies teach that position does not matter (73, then 124 and 126 of 150);
   and the habits that keep a deep model trainable. Every number is the tab's own simulations' result. */
(window.WALKS = window.WALKS || {})["dl-dltrain"] = (function () {
  /* seven notes reach the last inspector: six honest ones and the grey table; a blanked note is an empty slot */
  const notesFill = (blank) => Array.from({ length: 7 }, (_, i) => (blank.includes(i) ? null : i === 6 ? { t: "amber", g: "T" } : { t: "green", g: String(i + 1) }));
  const notes = { type: "cells", x: -8.5, y: 17, n: 7, cols: 7, s: 1.4, label: "Seven notes", fill: notesFill([]) };
  const insp = { type: "model", x: -6.4, y: 3.5, label: "The last inspector", tint: "violet", s: 1.3 };
  const share = { type: "bar", x: -23.3, y: -2.1, v: 37, max: 100, h: 44, ghost: true, label: "Weight on the grey table", tint: "amber" };
  const newp = { type: "bar", x: -12.7, y: -12.7, v: 261, max: 400, h: 50, ghost: true, label: "New photos right", tint: "teal" };
  /* the stored photos, one colour per product (shoe, shirt, bag): the original, then 8 shifted copies, then a mirror
     of each of those 9; the copies a step adds are outlined */
  const store = (each, fresh) => ({ n: each * 3, cols: Math.min(9, each * 3), fill: [].concat(...["blue", "violet", "teal"].map((t) =>
    Array.from({ length: each }, (_, i) => (fresh(i) ? { t, state: "lit" } : t)))) });
  const stored = Object.assign({ type: "cells", x: 12, y: 4.9, s: 1, label: "Stored photos" }, store(1, () => false));
  const cust = { type: "bar", x: 5.3, y: -8.1, v: 73, max: 150, h: 44, ghost: true, label: "Customer photos right", tint: "teal" };
  const habits = { type: "doc", x: 4.2, y: 18.4, lines: 6, label: "Habits that keep it trainable", tint: "paper", s: 1.6 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const set = (p, id, v, text, tone) => { p.ents[id] = tag(Object.assign({}, p.ents[id], { v }), text, tone); };
  return {
    title: "Making it train: break the shortcut, copy the photos, keep the habits",
    summary: "Every shoe in the studio photos sat on the same grey table, so the last inspector leans on the table: perfect in training, 261 of 400 on new photos. Dropout breaks the habit (334 of 400 at 50%), and shifted copies of three stored photos lift 73 of 150 customer photos to 124. Then the habits that keep a deep model trainable.",
    plain: "a deep model learns whatever gets it right in training, including clues that will not hold anywhere else. Dropout switches off a random share of the notes on every training round, so the model cannot lean on one of them. Augmentation makes extra training photos from the ones you have, so it learns what the product is rather than where it sat. A few more habits keep a deep stack trainable at all.",
    reallife: "Learning to recognise a friend from one holiday photo, sunglasses and all. Practise on the same face in different light, from different sides and without the sunglasses, and you will still know them on a rainy Monday.",
    startby: "Press Next to watch the shortcut take over, then switch on dropout, then add copies of the photos. Arrow keys work too.",
    terms: [
      ["note", "one number an earlier inspector passes on; here six honest notes and one about the grey table"],
      ["last inspector", "the final layer, which weighs the notes and names the product"],
      ["shortcut", "a clue that predicts the answer in the training photos for a reason that will not hold elsewhere"],
      ["weight", "how much the last inspector counts one note"],
      ["training photos", "the 120 studio photos the weights are set from"],
      ["new photos", "400 customer photos the model never saw, where the grey table is as likely as not"],
      ["overfitting", "doing well on the training examples and worse on new ones, because the wrong thing was learned"],
      ["dropout", "switching off a random share of a layer's notes on each training round, and none when the model is used"],
      ["round", "one photo shown, one small adjustment made"],
      ["regularisation", "any measure that makes a model less able to memorise; dropout is one"],
      ["augmentation", "making extra training examples by altering the ones you have in ways that keep the label true"],
      ["stored photo", "a photo the model keeps with its label and compares new photos against"],
      ["shifted copy", "the same photo moved one square in any of eight directions"],
      ["mirrored copy", "the same photo flipped left to right"],
      ["customer photo", "one of 150 test photos: every product, nudged up to two squares, facing either way"],
      ["label", "the right answer attached to an example, here the product name"],
      ["skip connection", "a side road around a layer for the signal and the blame"],
      ["starting weights", "the random numbers a network holds before training, also called its initialisation"],
      ["normalisation layer", "a layer with no opinion of its own that rescales the notes passing through it; the best known is batch normalisation"],
      ["pre-trained model", "a network already trained on a huge general pile, which you adapt with a little of your own data"],
      ["fine-tuning", "continuing the training of a pre-trained network on your own, smaller set of examples"],
      ["graphics chip", "a chip that does thousands of small sums at once, used to train deep models"],
    ],
    metrics: [{ k: "share", label: "Weight on the grey table" }, { k: "newp", label: "New photos right" }, { k: "stored", label: "Stored photos" }, { k: "cust", label: "Customer photos right" }],
    legend: [{ kind: "write", label: "the grey-table shortcut" }, { kind: "res", label: "an honest note" }, { kind: "req", label: "a note or a photo on its way" }],
    goals: [
      { text: "How a shortcut fools the training score", step: 2 },
      { text: "What dropout does, and when it is too much", step: 4 },
      { text: "Why copies of the photos help, and which copies", step: 7 },
      { text: "What else keeps a deep model trainable", step: 8 },
    ],
    steps: [
      {
        short: "A shortcut", chapter: "problem", title: "Seven notes, and one of them is a shortcut",
        body: ["Seven notes reach the last inspector. Six are honest but noisy. The seventh is a <b>shortcut</b>: every shoe in the shop's own photos was shot on the same <b>grey table</b>.", "So grey table predicts shoe perfectly in training, and means nothing in a customer's photo."],
        table: { head: ["Photos", "How many", "Grey table means shoe"], rows: [["Studio (training)", "120", "always"], ["Customer (new)", "400", "as likely as not"]] },
        metrics: { share: "–", newp: "–", stored: "–", cust: "–" },
        focus: ["notes", "insp"],
        scene: { ents: { notes, insp }, links: { ni: L("notes", "insp") }, flows: [{ route: ["ni"], kind: "req", rate: 0.6, speed: 50 }] },
      },
      {
        short: "Perfect in training", chapter: "insight", title: "Perfect in training, 65% on new photos",
        body: ["With every note always present, the cheapest way to be right in training is to lean on the grey table. It carries <b>37%</b> of all the weight.", "Training: <b>120 of 120</b>. New photos: <b>261 of 400</b>, 65%. In customer photos the table says nothing, so that weight is pure noise. This is <b>overfitting</b>."],
        table: { head: ["Note", "Weight"], rows: [["Grey table", "3.20"], ["Strongest honest note", "1.20"], ["Weakest honest note", "0.55"]] },
        changes: ["+ Training: 120 of 120", "- New photos: 261 of 400"],
        metrics: { share: { v: "37%", tone: "red" }, newp: { v: "261 of 400", tone: "red" }, stored: "–", cust: "–" },
        focus: ["insp", "share", "newp"],
        scene: (p) => { p.ents.insp = tag(insp, "training: 120 of 120", "green"); p.ents.share = tag(share, "37%", "red"); p.ents.newp = tag(newp, "261 of 400", "red");
          p.links.is = L("insp", "share", { style: "dashed", heads: "none" }); p.links.inp = L("insp", "newp"); return p; },
      },
      {
        short: "Dropout 50%", chapter: "technique", title: "Dropout: blank a random half of the notes each round",
        body: ["<b>Dropout</b> blanks a random share of the notes on every training round, the shortcut included. The inspector cannot count on any one of them, so it spreads its weight across the honest notes.", "At 50%, the shortcut's share falls from 37% to <b>27%</b>, and new photos rise from 261 to <b>334 of 400</b>. Training stays at 120 of 120: the training score alone would never have shown the problem."],
        table: { head: ["Dropout", "New photos right", "Shortcut's share"], rows: [["0%", "261 of 400", "37%"], ["50%", "334 of 400", "27%"], ["60%, best", "335 of 400", "26%"]] },
        callout: { kind: "tip", text: "A coach who benches a random player each practice ends up with a team where everyone can answer." },
        changes: ["+ Dropout: 50% of notes blanked each round", "~ New photos: 261 to 334"],
        metrics: { share: { v: "27%", tone: "amber" }, newp: { v: "334 of 400", tone: "green" }, stored: "–", cust: "–" },
        focus: ["notes", "share", "newp"],
        scene: (p) => { p.ents.notes = tag(Object.assign({}, notes, { fill: notesFill([1, 3, 6]) }), "blanked at random", "amber");
          set(p, "share", 27, "27%", "amber"); set(p, "newp", 334, "334 of 400", "green"); return p; },
      },
      {
        short: "Too much", chapter: "tradeoff", title: "At 80%, too much is missing",
        body: ["At <b>80%</b>, so many notes are missing on each round that there is little left to learn from. New photos fall back to <b>303 of 400</b>, from the best of 335.", "Dropout is a training habit only: when the model is used, no notes are blanked."],
        table: { head: ["Dropout", "New photos right"], rows: [["0%", "261"], ["50%", "334"], ["60%", "335, the best"], ["80%", "303"]] },
        changes: ["~ Dropout: 50% to 80%", "- New photos: 334 to 303"],
        metrics: { share: { v: "31%", tone: "amber" }, newp: { v: "303 of 400", tone: "amber" }, stored: "–", cust: "–" },
        focus: ["notes", "newp"],
        scene: (p) => { p.ents.notes = tag(Object.assign({}, notes, { fill: notesFill([0, 1, 2, 3, 5, 6]) }), "most blanked", "red");
          set(p, "share", 31, "31%", "amber"); set(p, "newp", 303, "303 of 400", "amber"); return p; },
      },
      {
        short: "Three photos", chapter: "problem", title: "One tidy photo per product is not enough",
        body: ["A second problem. The shop has one tidy photo of each product, and customers send photos that are <b>off centre</b> and sometimes <b>mirrored</b>.", "Compared square by square with three stored photos, only <b>73 of 150</b> customer photos are named correctly: fewer than half. Labelled photos are expensive, and copies are free."],
        table: { head: ["Customer photos", "Detail"], rows: [["How many", "150"], ["Nudged", "up to two squares"], ["Facing", "either way"]] },
        changes: ["+ Three stored photos: shoe, shirt and bag"],
        metrics: { share: { v: "27%", tone: "amber" }, newp: { v: "334 of 400", tone: "green" }, stored: "3", cust: { v: "73 of 150", tone: "red" } },
        focus: ["stored", "cust"],
        scene: (p) => { p.ents.notes = notes; p.ents.newp = tag(Object.assign({}, newp, { v: 334 }), "334 of 400", "green"); p.ents.share = tag(Object.assign({}, share, { v: 27 }), "27%", "amber");
          p.ents.stored = tag(stored, "3 originals", "blue"); p.ents.cust = tag(cust, "73 of 150", "red"); p.links.sc = L("stored", "cust"); p.flows = [{ route: ["sc"], kind: "req", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "Shifted copies", chapter: "technique", title: "Shifted copies: the same product, moved",
        body: ["<b>Augmentation</b> makes extra training photos by altering the ones you have in ways that keep the label true. Add each photo moved one square in every direction: <b>27</b> stored photos.", "Customer photos right: <b>124 of 150</b>, up from 73. Nobody labelled anything new. The model has learned that position does not matter, without being told."],
        table: { head: ["Stored", "Photos kept", "Right, of 150"], rows: [["Originals only", "3", "73"], ["+ shifted copies", "27", "124"]] },
        callout: { kind: "tip", text: "Learning a friend from one passport photo: study tilted, cropped and flipped copies, and you learn they are still the same person when the photo is not perfect." },
        changes: ["+ 8 shifted copies of each photo", "~ Customer photos right: 73 to 124"],
        metrics: { share: { v: "27%", tone: "amber" }, newp: { v: "334 of 400", tone: "green" }, stored: "27", cust: { v: "124 of 150", tone: "green" } },
        focus: ["stored", "cust"],
        scene: (p) => { p.ents.stored = tag(Object.assign({}, stored, store(9, (i) => i > 0)), "27: originals and shifts", "blue"); set(p, "cust", 124, "124 of 150", "green"); return p; },
      },
      {
        short: "Mirrored copies", chapter: "tradeoff", title: "Mirrored copies help only where the photos differ that way",
        body: ["Add mirrored copies too: <b>54</b> stored photos, and <b>126 of 150</b>. Mirrored copies on their own score 70, slightly worse than none.", "The shirt and the bag look the same in a mirror, so their copies add nothing. An augmentation only helps when it matches a difference the real photos have. Here that difference is mostly <b>position</b>."],
        table: { head: ["Stored", "Photos kept", "Right, of 150"], rows: [["Originals only", "3", "73"], ["+ mirrored", "6", "70"], ["+ shifted", "27", "124"], ["+ shifted and mirrored", "54", "126"]] },
        changes: ["+ Mirrored copies", "~ Customer photos right: 124 to 126"],
        metrics: { share: { v: "27%", tone: "amber" }, newp: { v: "334 of 400", tone: "green" }, stored: "54", cust: { v: "126 of 150", tone: "green" } },
        focus: ["stored", "cust"],
        scene: (p) => { p.ents.stored = tag(Object.assign({}, stored, store(18, (i) => i > 8)), "54: shifts and mirrors", "blue"); set(p, "cust", 126, "126 of 150", "green"); return p; },
      },
      {
        short: "The habits", chapter: "insight", title: "Depth is not free, and a few habits keep it trainable",
        body: ["A deep model wants far more labelled examples than a table model, hours on a <b>graphics chip</b> instead of seconds on a laptop, and it cannot easily say why it answered as it did.", "For most shops the sensible route is to start from a <b>pre-trained model</b> and adapt it, which is called fine-tuning. These habits keep a deep stack <b>trainable</b>."],
        table: { head: ["Habit", "The fault it prevents"], rows: [["Ramp, and skip connections", "blame shrinking to nothing in a tall stack"], ["Careful starting weights", "a stack that is dead or overflowing before round one"], ["Normalisation layers", "later layers chasing inputs that keep shifting"], ["Dropout", "leaning on one shortcut note"], ["Augmentation", "learning where the product sat instead of what it is"]] },
        changes: ["+ Six habits that keep a deep model trainable"],
        metrics: { share: { v: "27%", tone: "amber" }, newp: { v: "334 of 400", tone: "green" }, stored: "54", cust: { v: "126 of 150", tone: "green" } },
        focus: ["habits", "insp"],
        scene: (p) => { p.ents.habits = habits; p.links.hi = L("habits", "insp", { style: "dashed" }); p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A model learns whatever wins in training, including a <b>shortcut</b> like the grey table: 120 of 120 in training, 261 of 400 new.", "<b>Dropout</b> blanks notes at random so no single note can carry it: 334 of 400 at 50%, and too much at 80%.", "<b>Augmentation</b> makes free copies that keep the label: shifted copies took 73 of 150 to 124.", "Depth is not free; start from a <b>pre-trained</b> model and keep the habits that make it trainable."],
        callout: { kind: "next", text: "The next tab, Exam angle, turns the whole lab into a drill and short answers to test yourself." },
        metrics: { share: { v: "27%", tone: "amber" }, newp: { v: "334 of 400", tone: "green" }, stored: "54", cust: { v: "126 of 150", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["ni"], kind: "req", rate: 0.4, speed: 50 }, { route: ["sc"], kind: "req", rate: 0.4, speed: 50 }]; return p; },
      },
    ],
  };
})();
