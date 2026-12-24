/* Walkthrough on the GPU lab's tensor-cores tab: a second set of arithmetic units that only multiply small
   matrices, 312 TFLOP/s against 19.5. The same 4096 x 4096 matrix multiply in five number formats, with
   bars for speed, precision and range and a memory grid for one matrix; then the accumulator that keeps the
   sums honest, and the shapes that decide whether you get any of it. */
(window.WALKS = window.WALKS || {})["gpu-tc"] = (function () {
  /* positions: u runs across the screen, v down it; the units on top, the format's gauges below */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const ord = Object.assign({ type: "chip", glyph: "sums", label: "Ordinary units", tint: "slate", s: 1.1, pins: 5, tags: [{ text: "19.5 TFLOP/s", tone: "muted" }] }, at(-16, -20));
  const tc = Object.assign({ type: "chip", glyph: "matrix", label: "Tensor cores", tint: "orange", s: 1.3, pins: 6, tags: [{ text: "312 TFLOP/s", tone: "amber" }] }, at(0, -20));
  const acc = Object.assign({ type: "cells", n: 8, cols: 4, tint: "green", s: 1.0, fill: 8, label: "Accumulator: FP32", tags: [{ text: "running total", tone: "green" }] }, at(16, -20));
  const gauge = (label, v, max, tag, tone, tint, u) => Object.assign({ type: "bar", v, max, w: 1.4, ghost: true, tint, label, tags: [{ text: tag, tone }] }, at(u, 14));
  const mem = (fill, tag, tint) => Object.assign({ type: "cells", n: 16, cols: 4, tint, s: 1.1, fill, label: "Memory for one 4096 × 4096 matrix", tags: [{ text: tag, tone: "muted" }] }, at(0, 34));
  /* one format: speed (TFLOP/s, out of 624), precision (bits, out of 24), range (powers of ten, out of 38), memory */
  const fmt = (p, f) => {
    p.ents.speed = gauge("Speed", f.tf, 624, f.tf + " TFLOP/s", f.tone || "", f.tint, -14);
    p.ents.prec = gauge("Precision", f.bits, 24, f.btag, f.btone || "", f.tint, 0);
    p.ents.range = gauge("Range", f.r, 38, f.rtag, f.rtone || "", f.tint, 14);
    p.ents.mem = mem(f.cells, f.mb, f.tint);
    p.ents.ord = Object.assign({}, ord, { state: f.tc ? "dim" : "hot" });
    p.ents.tc = Object.assign({}, tc, f.tc ? { state: "hot" } : { state: "dim", tags: [{ text: "unused", tone: "red" }] });
    return p;
  };
  const BF16 = { tf: 312, tint: "green", bits: 8, btag: "8 bits", r: 38, rtag: "~1e±38", rtone: "green", cells: 8, mb: "34 MB", tc: true };
  return {
    title: "Tensor cores: sixteen times faster, if you bring smaller numbers",
    summary: "The card has a second set of arithmetic units that only multiply small matrices, 312 TFLOP/s against 19.5. Run the same matrix multiply in five number formats and watch speed, memory, precision and range move, then see the accumulator that keeps the sums honest and the shapes that decide whether you get any of it.",
    plain: "beside the ordinary arithmetic units sit tensor cores, which only multiply small matrices but do it enormously faster. The catch is that they want smaller numbers: 16 bits rather than 32, or fewer. Smaller numbers are faster and lighter but rounder, and some formats also shrink how big or small a number can get. For neural networks that trade is usually fine.",
    reallife: "A coin-counting machine at a bank. It counts coins far faster than any teller, but it only takes standard coins in a neat stack. Hand it a bag of mixed foreign change and it is no use at all; the teller counts it slowly by hand.",
    startby: "Press Next to meet the tensor cores, then step through the five number formats and watch the gauges move. Arrow keys work too.",
    terms: [
      ["tensor cores", "special units that only multiply small matrices and add the result to a running total"],
      ["ordinary units", "the card's general arithmetic units, which can do any sum but more slowly"],
      ["arithmetic units", "the parts of the chip that do the sums"],
      ["TFLOP/s", "trillions of sums a second, where one sum is one multiply or one add"],
      ["matrix", "a grid of numbers"],
      ["matmul", "short for matrix multiply"],
      ["accumulator", "the running total the products are added into, kept at higher precision"],
      ["precision", "how finely a number can be stored: how many digits it keeps"],
      ["range", "how large or how small a number a format can hold at all"],
      ["bits", "the 0s and 1s a number is stored in"],
      ["FP32", "a 32-bit floating-point number: the usual size"],
      ["TF32", "a 32-bit format with FP32's range but only 11 bits of precision, made for tensor cores"],
      ["FP16", "a 16-bit number format: half the memory of FP32, with a narrow range"],
      ["BF16", "a different 16-bit format: FP32's range, less precision than FP16"],
      ["FP8", "an 8-bit number format: a quarter the size of FP32, with much less precision"],
      ["floating-point", "a way of storing numbers with a moving decimal point, so they can be very large or very small"],
      ["MB", "megabytes: millions of bytes"],
      ["~1e±38", "from a 1 with 38 zeros after it, down to 38 zeros after the decimal point"],
      ["~1e±5", "only about five powers of ten either way: a far narrower range"],
      ["6e-8", "0.00000006: about the smallest value FP16 can hold before it becomes zero"],
      ["infinity", "what a number becomes when it is too large for its format"],
      ["loss scaling", "multiply the loss up, do the backward pass, then scale back down, so tiny values survive FP16"],
      ["loss", "the number training tries to shrink: how wrong the model was"],
      ["backward pass", "the part of training that works out how to adjust each weight"],
      ["neural networks", "models built from layers of weighted sums, such as today's AI models"],
      ["PyTorch", "a popular toolkit for building and training AI models"],
      ["memory footprint", "how much memory something takes up"],
      ["scaling factors", "numbers kept beside each tensor so its values fit FP8's narrow range"],
      ["tensor", "a block of numbers, such as a layer's weights"],
      ["Hopper", "the generation of the card maker's data-centre chips after the A100"],
      ["inference", "running a trained model to get answers"],
      ["training", "teaching a model by adjusting its weights over many examples"],
      ["hidden size", "the width of a model's layers, such as 4096"],
      ["datasheet", "the maker's page of headline figures for a card"],
      ["fall back", "quietly use the ordinary units instead, at the slow speed"],
      ["pad", "add filler rows or columns to make a shape fit"],
      ["drift", "small rounding errors adding up until the answer is wrong"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
    ],
    metrics: [{ k: "speed", label: "Speed" }, { k: "mem", label: "Memory per matrix" }, { k: "prec", label: "Precision" }, { k: "range", label: "Range" }],
    legend: [{ kind: "res", label: "products into the accumulator" }, { kind: "bad", label: "a fallback to the ordinary units" }],
    goals: [
      { text: "What tensor cores do, and how much faster they are", step: 1 },
      { text: "What TF32, FP16 and BF16 each buy and cost", step: 5 },
      { text: "Why FP8 is faster still, and harder to use", step: 6 },
      { text: "Why the accumulator and the shapes matter", step: 8 },
    ],
    steps: [
      {
        short: "Two units", chapter: "concept", title: "A second set of arithmetic units",
        body: ["Beside the ordinary arithmetic units sit <b>tensor cores</b>. They do one thing: multiply small matrices and add the result into an accumulator.", "At that job they are enormously faster: <b>312 TFLOP/s against 19.5</b>. For anything else they are useless."],
        table: { head: ["Unit", "Speed", "Does"], rows: [["Ordinary units", "19.5 TFLOP/s", "any sum"], ["Tensor cores", "312 TFLOP/s", "small matrix multiplies only"]] },
        callout: { kind: "idea", text: "The catch is precision. Tensor cores want their inputs in a smaller number format: 16 bits rather than 32, or fewer." },
        metrics: { speed: "312 vs 19.5", mem: "pick a format", prec: "pick a format", range: "pick a format" },
        focus: ["ord", "tc"],
        scene: { ents: { ord, tc }, links: {}, flows: [] },
      },
      {
        short: "FP32", chapter: "problem", title: "FP32: safe, and 94% of the card left idle",
        body: ["<b>FP32</b> stores each number in 32 bits: 24 bits of precision and a huge range. It is the safe default.", "But it cannot touch the tensor cores at all. It runs at <b>19.5 TFLOP/s</b> and leaves <b>94%</b> of the card's arithmetic unused."],
        changes: ["+ FP32: 32 bits a number, 67 MB a matrix", "+ Only the ordinary units can use it"],
        metrics: { speed: { v: "19.5 TFLOP/s, 1×", tone: "red" }, mem: "67 MB", prec: "24 bits", range: "~1e±38" },
        focus: ["ord", "tc", "speed", "mem"],
        scene: (p) => fmt(p, { tf: 19.5, tint: "blue", tone: "red", bits: 24, btag: "24 bits", r: 38, rtag: "~1e±38", cells: 16, mb: "67 MB", tc: false }),
      },
      {
        short: "TF32", chapter: "how", title: "TF32: eight times faster, not one byte smaller",
        body: ["<b>TF32</b> keeps FP32's range with only 11 bits of precision, and runs on the tensor cores: <b>156 TFLOP/s</b>, 8× FP32.", "It is the quiet default for matmuls in modern PyTorch. But storage is still <b>32 bits</b>, so it saves no memory at all, only time."],
        callout: { kind: "warn", text: "Easy to assume it halved your memory footprint. It did not." },
        changes: ["~ Speed: 19.5 → 156 TFLOP/s", "~ Precision: 24 → 11 bits", "~ Memory: still 67 MB"],
        metrics: { speed: { v: "156 TFLOP/s, 8×", tone: "amber" }, mem: { v: "67 MB, unchanged", tone: "red" }, prec: "11 bits", range: "~1e±38" },
        focus: ["tc", "speed", "prec", "mem"],
        scene: (p) => fmt(p, { tf: 156, tint: "teal", tone: "amber", bits: 11, btag: "11 bits", r: 38, rtag: "~1e±38", cells: 16, mb: "still 67 MB", tc: true }),
      },
      {
        short: "FP16", chapter: "tradeoff", title: "FP16: half the memory, and a narrow range",
        body: ["<b>FP16</b> stores 16 bits: half the memory and <b>16×</b> the arithmetic of FP32. The problem is the range, not the precision.", "Values below about <b>6e-8</b> become zero; values above <b>65,504</b> become infinity. So FP16 training needs <b>loss scaling</b>."],
        callout: { kind: "tip", text: "Loss scaling: multiply the loss up, do the backward pass, then scale back down." },
        changes: ["~ Speed: 312 TFLOP/s", "~ Memory: 67 → 34 MB", "~ Range: shrinks to ~1e±5"],
        metrics: { speed: { v: "312 TFLOP/s, 16×", tone: "green" }, mem: { v: "34 MB", tone: "green" }, prec: "11 bits", range: { v: "~1e±5", tone: "red" } },
        focus: ["range", "speed", "mem"],
        scene: (p) => fmt(p, { tf: 312, tint: "amber", tone: "green", bits: 11, btag: "11 bits", r: 5, rtag: "~1e±5: under 6e-8 is 0", rtone: "red", cells: 8, mb: "34 MB", tc: true }),
      },
      {
        short: "BF16", chapter: "solution", title: "BF16: the same speed, FP32's range",
        body: ["<b>BF16</b> is also 16 bits and just as fast, but it traded precision for range: only <b>8 bits of precision</b>, with FP32's range.", "Neural networks care about range far more than the last digit. So most large-model training <b>settled on BF16</b> and stopped needing loss scaling."],
        pair: [{ title: "FP16", text: "11 bits of precision, range ~1e±5. Needs loss scaling.", tone: "red" }, { title: "BF16", text: "8 bits of precision, range ~1e±38. No loss scaling.", tone: "green" }],
        changes: ["~ Range: back to ~1e±38", "~ Precision: 11 → 8 bits"],
        metrics: { speed: { v: "312 TFLOP/s, 16×", tone: "green" }, mem: { v: "34 MB", tone: "green" }, prec: "8 bits", range: { v: "~1e±38", tone: "green" } },
        focus: ["range", "prec", "speed"],
        scene: (p) => fmt(p, BF16),
      },
      {
        short: "FP8", chapter: "technique", title: "FP8: twice as fast again, with care",
        body: ["<b>FP8</b> halves the size again: <b>624 TFLOP/s</b>, 32× FP32, and 17 MB a matrix. Precision drops to 3 or 4 bits.", "It needs <b>scaling factors kept per tensor</b> to stay usable, and support is uneven across hardware and libraries."],
        callout: { kind: "idea", text: "Used for inference on Hopper and later, and increasingly for training with careful scaling per tensor. Real gains, real operational cost." },
        changes: ["~ Speed: 312 → 624 TFLOP/s", "~ Memory: 34 → 17 MB", "~ Precision: 3 or 4 bits; range narrow"],
        metrics: { speed: { v: "624 TFLOP/s, 32×", tone: "green" }, mem: { v: "17 MB", tone: "green" }, prec: { v: "3 or 4 bits", tone: "red" }, range: { v: "narrow", tone: "red" } },
        focus: ["speed", "prec", "range", "mem"],
        scene: (p) => fmt(p, { tf: 624, tint: "violet", tone: "green", bits: 4, btag: "3 or 4 bits", btone: "red", r: 4, rtag: "narrow", rtone: "red", cells: 4, mb: "17 MB", tc: true }),
      },
      {
        short: "Accumulator", chapter: "insight", title: "Low precision in, high precision out",
        body: ["Tensor cores multiply in low precision but add into a <b>higher-precision accumulator</b>, usually FP32.", "That design makes the whole trade work. Without it, summing thousands of low-precision products would <b>drift badly</b>."],
        changes: ["~ Back to BF16, the common choice", "+ The accumulator: an FP32 running total"],
        metrics: { speed: { v: "312 TFLOP/s, 16×", tone: "green" }, mem: { v: "34 MB", tone: "green" }, prec: "8 bits in, FP32 sums", range: { v: "~1e±38", tone: "green" } },
        focus: ["tc", "acc"],
        scene: (p) => { fmt(p, BF16); p.ents.acc = acc; p.links = { a: { from: "tc", to: "acc" } }; p.flows = [{ route: ["a"], kind: "res", rate: 1.4, speed: 70, label: "products" }]; return p; },
      },
      {
        short: "Shapes", chapter: "problem", title: "Shapes decide whether you get any of it",
        body: ["Tensor cores work on fixed tile sizes. Dimensions that are not <b>multiples of 8 or 16</b> make the library pad or fall back.", "A fallback quietly gives you the <b>FP32 number</b>, not the big one. A hidden size of 4096 is good for reasons unrelated to modelling."],
        callout: { kind: "warn", text: "Much of any datasheet's \"N× faster\" is a tensor-core number: reachable only on matrix work, at low precision, in the right shapes." },
        changes: ["~ A shape that is not a multiple of 8", "~ The work falls back to the ordinary units", "~ Speed: 312 → 19.5 TFLOP/s"],
        metrics: { speed: { v: "19.5 TFLOP/s", tone: "red" }, mem: "34 MB", prec: "8 bits", range: "~1e±38" },
        focus: ["tc", "ord", "speed"],
        scene: (p) => {
          p.ents.tc = Object.assign({}, tc, { state: "dim", tags: [{ text: "not a multiple of 8", tone: "red" }] });
          p.ents.ord = Object.assign({}, ord, { state: "hot", tags: [{ text: "fell back: 19.5", tone: "red" }] });
          p.ents.speed = gauge("Speed", 19.5, 624, "19.5 TFLOP/s", "red", "rose", -14);
          p.links = { a: { from: "tc", to: "acc" }, f: { from: "tc", to: "ord", style: "dashed" } };
          p.flows = [{ route: ["f"], kind: "bad", rate: 0.6, speed: 40, label: "fallback" }]; return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Tensor cores</b> only multiply small matrices, but at 312 TFLOP/s against 19.5.", "FP32 cannot use them. <b>TF32</b> is 8× faster but saves no memory.", "<b>FP16</b> halves memory but its narrow range needs loss scaling; <b>BF16</b> keeps FP32's range, so large-model training settled on it.", "<b>FP8</b> doubles speed again, with scaling kept per tensor.", "Products add into an <b>FP32 accumulator</b>, and shapes must be <b>multiples of 8 or 16</b> or the speed quietly falls back."],
        metrics: { speed: { v: "312 TFLOP/s, 16×", tone: "green" }, mem: { v: "34 MB", tone: "green" }, prec: "8 bits in, FP32 sums", range: { v: "~1e±38", tone: "green" } },
        frame: "all",
        scene: (p) => { fmt(p, BF16); p.links = { a: { from: "tc", to: "acc" } }; p.flows = [{ route: ["a"], kind: "res", rate: 1.4, speed: 70, label: "products" }]; return p; },
      },
    ],
  };
})();
