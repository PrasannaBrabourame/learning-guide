/* Walkthrough on the Sequences tab: a recurrent layer reads a review one word at a time with one running note.
   The carry decides whether it forgets the opening complaint (0.5), holds it (1.5) or gets stuck on the first strong
   word (2); attention reads every word directly; then the three ways to read in order side by side.
   The reviews, the word scores and the sums are the tab's own (note = tanh(carry x note + 1.5 x word)). */
(window.WALKS = window.WALKS || {})["dl-dlseq"] = (function () {
  const SCORE = { love: 1, great: 1, perfect: 1, good: 1, broke: -1, terrible: -1, refund: -1, late: -1 };
  const EARLY = "terrible shoes the box was tidy and the parcel came on a tuesday in the morning".split(" ");
  const TURN = "great at first then after a week of walking the sole broke and i want a refund".split(" ");
  const run = (words, carry) => { let h = 0; return words.map((w) => (h = Math.tanh(carry * h + 1.5 * (SCORE[w] || 0)))); };
  /* the strip: one slot per word; a strong note keeps its colour, a weak one is amber, a forgotten one is empty */
  const notes = (words, carry) => run(words, carry).map((h) => (Math.abs(h) >= 0.5 ? (h < 0 ? "red" : "green") : Math.abs(h) >= 0.2 ? "amber" : null));
  const wordsOnly = (words) => words.map((w) => (SCORE[w] < 0 ? { t: "red", g: "−1" } : SCORE[w] > 0 ? { t: "green", g: "+1" } : "slate"));
  const attention = (words) => words.map((w) => (SCORE[w] ? { t: SCORE[w] < 0 ? "red" : "green", g: "78" } : "slate"));
  const strip = { type: "cells", x: -7.8, y: 7.8, n: 16, cols: 16, s: 1, label: "The review: 16 words", fill: wordsOnly(EARLY) };
  const rnn = { type: "block", x: -9.9, y: -12.7, label: "Recurrent layer", glyph: "RNN", tint: "violet", s: 1.1 };
  const lstm = { type: "block", x: 1.4, y: -1.4, label: "Gated layer", glyph: "LSTM", tint: "blue", s: 1.1 };
  const att = { type: "block", x: 12.7, y: 9.9, label: "Attention", glyph: "attn", tint: "teal", s: 1.1 };
  const carry = { type: "bar", x: -21.2, y: -4.2, v: 0.5, max: 2, h: 44, ghost: true, label: "Carry", tint: "violet" };
  const note = { type: "bar", x: 3.5, y: -12, v: 0, max: 1, h: 44, ghost: true, label: "Note after the last word", tint: "red" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const setCarry = (p, c) => { p.ents.carry = tag(Object.assign({}, carry, { v: c }), "carry " + c, "blue"); };
  const setNote = (p, v, text, tone, tint) => { p.ents.note = tag(Object.assign({}, note, { v, tint: tint || "red" }), text, tone); };
  return {
    title: "Sequences: one running note, a carry to tune, and attention",
    summary: "A recurrent layer reads a review one word at a time, carrying one running note. With a carry of 0.5 it forgets the opening complaint; at 1.5 it holds it; at 2 it gets stuck on the first strong word. Attention drops the note and reads every word directly, right on all four reviews.",
    plain: "a review is a sequence: the order matters and the length varies. The first layer built for sequences read one word at a time and kept a single running note, rewritten after every word. How much of the old note survives each step, the carry, decides whether the start of the review is forgotten or can never be changed. Attention drops the note and reads every word directly.",
    reallife: "Following a long recipe read aloud over the phone, with no paper. You keep a running idea of where you are, and the early steps blur. Attention is being handed the whole recipe card instead, so you can glance back at any line whenever you need it.",
    startby: "Press Next to read the review with a light carry, then a firmer one, then one pressed too hard. Arrow keys work too.",
    terms: [
      ["sequence", "data where order matters and length varies: words in a review, sales by day"],
      ["recurrent layer", "a layer that reads a sequence one item at a time and carries a running note forward"],
      ["recurrent network", "a network built from recurrent layers"],
      ["RNN", "recurrent neural network, the same thing in three letters"],
      ["running note", "the numbers the layer carries from one word to the next, formally the hidden state"],
      ["hidden state", "the formal name for the running note"],
      ["carry", "how much of the old note survives into the new one; a weight the network learns"],
      ["squash", "the step that keeps the note between −1 and 1; here it is tanh"],
      ["tanh", "the squash used here: it keeps the note between −1 and 1"],
      ["verdict", "what the final note says: below −0.2 an unhappy customer, above 0.2 a happy one, otherwise cannot tell"],
      ["vanishing blame", "the blame shrinking at every step on the way back, until the early ones get almost none"],
      ["blame", "how much one number is to blame for a wrong answer, worked out backwards from the answer"],
      ["gated layer", "a recurrent layer with small valves, called gates, that learn what to keep and what to overwrite"],
      ["gate", "a small valve on the running note that learns how much to let through"],
      ["shortcut", "a clue that predicts the answer in the training examples for a reason that will not hold elsewhere"],
      ["LSTM", "long short-term memory: a recurrent layer with small gates that learn what to keep and what to overwrite"],
      ["attention", "reading the answer off every word directly, each with its own weight, with no note to carry"],
      ["weight", "how much one word counts towards the answer"],
      ["transformer", "a network built from attention layers; it is what large language models are made of"],
      ["large language model", "a very large network trained on text to read and write language"],
    ],
    metrics: [{ k: "carry", label: "Carry" }, { k: "end", label: "Note after the last word" }, { k: "right", label: "Reviews right" }],
    legend: [{ kind: "bad", label: "red: unhappy, held firmly" }, { kind: "res", label: "green: happy, held firmly" }, { kind: "write", label: "amber: a fading note" }, { kind: "req", label: "a word being read" }],
    goals: [
      { text: "How a recurrent layer reads one word at a time", step: 1 },
      { text: "Why a light carry forgets and a heavy one gets stuck", step: 4 },
      { text: "What attention does instead", step: 5 },
      { text: "Why attention won, and what it costs", step: 6 },
    ],
    steps: [
      {
        short: "A sequence", chapter: "concept", title: "A review is a sequence, read one word at a time",
        body: ["A review is a <b>sequence</b>: the order matters and the length varies. The first layer built for sequences read one word at a time and kept a single <b>running note</b>.", "Each new note is the old one multiplied by a <b>carry</b>, plus the new word, squashed to stay between −1 and 1."],
        table: { head: ["The review", "Detail"], rows: [["Words", "16"], ["Strong word", "“terrible”, the first"], ["The other 15", "plain words about the box and the parcel"], ["The truth", "an unhappy customer"]] },
        metrics: { carry: "–", end: "–", right: "–" },
        focus: ["strip", "rnn"],
        scene: { ents: { strip, rnn }, links: { sr: L("strip", "rnn") }, flows: [{ route: ["sr"], kind: "req", label: "one word", rate: 0.5, speed: 45 }] },
      },
      {
        short: "Carry 0.5", chapter: "problem", title: "A light carry, and the complaint is forgotten",
        body: ["With a carry of <b>0.5</b>, the note shrinks at every plain word. After “terrible” it reads −0.91, then −0.42, then −0.21, and by the last word 0.000.", "Verdict: <b>cannot tell</b>. The early part of the review has been <b>forgotten</b>. At this carry the layer is right on 3 of the 4 reviews."],
        table: { head: ["After word", "The note"], rows: [["1, “terrible”", "−0.91"], ["2", "−0.42"], ["3", "−0.21"], ["16, the last", "0.000"]] },
        changes: ["+ Carry: 0.5", "- The complaint fades by word 4"],
        metrics: { carry: "0.5", end: { v: "0.000: cannot tell", tone: "red" }, right: { v: "3 of 4", tone: "amber" } },
        focus: ["carry", "strip", "rnn", "note"],
        scene: (p) => { setCarry(p, 0.5); p.ents.strip = Object.assign({}, strip, { label: "The note after each word", fill: notes(EARLY, 0.5) });
          setNote(p, 0, "cannot tell", "red"); p.links.cr = L("carry", "rnn", { style: "dashed" }); p.links.rn = L("rnn", "note"); return p; },
      },
      {
        short: "Carry 1.5", chapter: "technique", title: "A firmer carry, and the note holds",
        body: ["Raise the carry to <b>1.5</b> and the note holds: −0.86 at the last word, an <b>unhappy customer</b>.", "At this carry the layer is right on all <b>4 of 4</b> reviews."],
        table: { head: ["Carry", "Note at the end", "Reviews right"], rows: [["0.5", "0.000: cannot tell", "3 of 4"], ["1.0", "−0.30: unhappy", "4 of 4"], ["1.5", "−0.86: unhappy", "4 of 4"]] },
        changes: ["~ Carry: 0.5 to 1.5", "+ The complaint survives to the last word"],
        metrics: { carry: "1.5", end: { v: "−0.86: unhappy", tone: "green" }, right: { v: "4 of 4", tone: "green" } },
        focus: ["carry", "strip", "note"],
        scene: (p) => { setCarry(p, 1.5); p.ents.strip.fill = notes(EARLY, 1.5); setNote(p, 0.859, "unhappy: right", "green"); return p; },
      },
      {
        short: "Carry 2", chapter: "tradeoff", title: "Press too hard, and the note gets stuck",
        body: ["Push the carry to <b>2</b> and the note locks onto the first strong word. Read “great at first then after a week of walking the sole broke and i want a refund”: the note still says <b>happy</b> at the end.", "Only a middle band, a carry from 1.0 to 1.7, gets all four reviews right. The carry has to be <b>tuned</b>."],
        table: { head: ["Carry", "Reviews right", "What goes wrong"], rows: [["0.5", "3 of 4", "forgets the early complaint"], ["1.0 to 1.7", "4 of 4", "nothing, for these four"], ["2.0", "3 of 4", "stuck on the first strong word"]] },
        changes: ["~ Carry: 1.5 to 2", "~ A review that starts well and goes wrong", "- Verdict: happy, which is wrong"],
        metrics: { carry: "2", end: { v: "0.39: happy", tone: "red" }, right: { v: "3 of 4", tone: "amber" } },
        focus: ["carry", "strip", "note"],
        scene: (p) => { setCarry(p, 2); p.ents.strip = Object.assign({}, strip, { n: 17, cols: 17, label: "Good, then it goes wrong: 17 words", fill: notes(TURN, 2) });
          setNote(p, 0.387, "happy: wrong", "red", "green"); return p; },
      },
      {
        short: "Attention", chapter: "solution", title: "Attention: drop the note and read every word directly",
        body: ["The note has to survive every step between a word and the end: the <b>vanishing blame</b> from the last tab, laid sideways along a sentence. <b>Attention</b> drops the note and reads every word directly, each with its own weight.", "“Terrible” gets <b>78%</b> of the weight, wherever it sits. Nothing is carried, so nothing is forgotten, and there is no carry to tune: right on 4 of 4."],
        table: { head: ["Word", "Weight"], rows: [["terrible", "78%"], ["each of the other 15", "about 1%"], ["Weighted total", "−0.784: unhappy"]] },
        changes: ["- The running note and its carry", "+ Attention: a weight for every word"],
        metrics: { carry: "none to tune", end: { v: "−0.78: unhappy", tone: "green" }, right: { v: "4 of 4", tone: "green" } },
        focus: ["strip", "att", "note"],
        scene: (p) => { delete p.ents.carry; delete p.links.cr; p.ents.strip = Object.assign({}, strip, { label: "Weight on each word", fill: attention(EARLY) });
          p.ents.att = att; p.ents.rnn = rnn; p.links.sa = L("strip", "att"); p.links.an = L("att", "note"); setNote(p, 0.784, "unhappy: right", "green");
          p.flows = [{ route: ["sa"], kind: "req", label: "every word at once", rate: 0.4, speed: 45 }]; return p; },
      },
      {
        short: "Three ways", chapter: "tradeoff", title: "Three ways to read in order",
        body: ["Two repairs followed. <b>Gated layers</b>, such as the LSTM, put small valves on the note that learn what to keep and what to overwrite. Attention dropped the note altogether.", "Attention won, because it also lets a chip work on <b>all the words at once</b>. Its cost: the work grows with the square of the length. A network built from attention layers is a <b>transformer</b>, what large language models are made of."],
        table: { head: ["Layer", "What goes wrong", "Still used for"], rows: [["Plain", "forgets early words, or gets stuck on them", "teaching the idea; very small devices"], ["Gated (LSTM)", "one word after another, so slow on long text", "sensor readings, short series, small models"], ["Attention", "work grows with the square of the length", "nearly all language models, many vision models"]] },
        metrics: { carry: "none to tune", end: { v: "−0.78: unhappy", tone: "green" }, right: { v: "4 of 4", tone: "green" } },
        focus: ["rnn", "lstm", "att"],
        scene: (p) => { p.ents.rnn = tag(rnn, "forgets, or gets stuck", "red"); p.ents.lstm = tag(lstm, "valves on the note", "amber"); p.ents.att = tag(att, "every word at once", "green");
          p.links.sl = L("strip", "lstm"); p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>recurrent layer</b> reads one word at a time and rewrites one running note.", "The <b>carry</b> decides what survives: too light forgets the start, too heavy gets stuck on it.", "Gated layers add <b>valves</b>; <b>attention</b> drops the note and weighs every word directly.", "Attention won because a chip can read <b>all the words at once</b>, at a cost that grows with the square of the length."],
        callout: { kind: "next", text: "The next tab, Making it train, covers the habits that keep a deep network trainable and stop it learning a shortcut." },
        metrics: { carry: "none to tune", end: { v: "−0.78: unhappy", tone: "green" }, right: { v: "4 of 4", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["sa"], kind: "req", rate: 0.3, speed: 45 }]; return p; },
      },
    ],
  };
})();
