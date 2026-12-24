/* Walkthrough on the Seeing tab: a three by three filter slides across the shoe photo and writes a feature map;
   other filters ask other questions; pooling makes the notes survive a one-square nudge; and reusing one small
   filter keeps the dial count flat while a fully connected layer's count explodes with the photo's area.
   The photo, the filters and every sum are worked out here the same way the tab's simulations work them out. */
(window.WALKS = window.WALKS || {})["dl-dlsee"] = (function () {
  const SHOE = ["......", "...##.", "...##.", "..###.", "######", "######"];
  const photo = (dx) => { const g = Array.from({ length: 10 }, () => Array(10).fill(0)); SHOE.forEach((row, r) => { for (let c = 0; c < 6; c++) if (row[c] === "#" && 2 + c + dx < 10) g[2 + r][2 + c + dx] = 1; }); return g; };
  const conv = (g, k) => { const n = g.length - 2, o = []; for (let y = 0; y < n; y++) { o.push([]); for (let x = 0; x < n; x++) { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += g[y + i][x + j] * k[i][j]; o[y].push(s); } } return o; };
  const pad = (g) => { const n = g.length, o = Array.from({ length: n + 2 }, () => Array(n + 2).fill(0)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) o[y + 1][x + 1] = g[y][x]; return o; };
  const UP = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], FLAT = [[-1, -1, -1], [0, 0, 0], [1, 1, 1]];
  const edgeMap = (g) => conv(pad(pad(g)), UP).map((r) => r.map(Math.abs));
  const pool = (g, k) => { const n = g.length / k, o = []; for (let y = 0; y < n; y++) { o.push([]); for (let x = 0; x < n; x++) { let m = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) m = Math.max(m, g[k * y + j][k * x + i]); o[y].push(m); } } return o; };
  /* fills: ink stands up; a positive sum is green, a negative one amber, nothing written stays an empty slot */
  const inked = (g) => g.flat().map((v) => (v ? "blue" : null));
  const signed = (m) => m.flat().map((v) => (v > 0 ? { t: "green", g: String(v) } : v < 0 ? { t: "amber", g: "−" + -v } : null));
  const strength = (m, glyphs) => m.flat().map((v) => (v ? (glyphs ? { t: "green", g: String(v) } : "green") : null));
  const nine = (k) => k.flat().map((v) => (v > 0 ? { t: "green", g: "1" } : v < 0 ? { t: "amber", g: "−1" } : { t: "slate", g: "0" }));
  const before = edgeMap(photo(0)), after = edgeMap(photo(1));
  const pooled = (k, which) => { const m = pool(which, k); return { n: m.length * m.length, cols: m.length, fill: strength(m, m.length <= 6) }; };
  const ph = { type: "cells", x: -10.6, y: 13.4, n: 100, cols: 10, s: 0.95, label: "The shoe photo, 10 by 10", fill: inked(photo(0)) };
  const filter = { type: "cells", x: -14.8, y: -4.9, n: 9, cols: 3, s: 1.5, label: "Filter: nine numbers", fill: nine(UP) };
  const map = { type: "cells", x: 2.8, y: 0, n: 64, cols: 8, s: 1.1, label: "Feature map, 8 by 8", fill: Array(64).fill(null) };
  const mapB = { type: "cells", x: 12, y: -9.2, n: 144, cols: 12, s: 0.75, label: "After the nudge", fill: strength(after) };
  const overlap = { type: "bar", x: -4.9, y: -17.7, v: 46, max: 100, h: 44, ghost: true, label: "Overlap after a nudge", tint: "teal" };
  const BIG = 4194368;
  const fc = { type: "bar", x: 5.7, y: -22.6, v: 50240, max: 50240, h: 40, ghost: true, label: "Fully connected", tint: "orange" };
  const cv = { type: "bar", x: 11.7, y: -22.6, v: 640, max: 50240, h: 40, ghost: true, label: "Convolutional", tint: "teal" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const maps = (p, k, label) => { const a = pooled(k, before), b = pooled(k, after), s = k === 1 ? 0.75 : k === 2 ? 1.1 : 1.6;
    p.ents.map = Object.assign({}, map, a, { s, label: (label ? "Before, " : "Before the nudge") + label }); p.ents.mapB = Object.assign({}, mapB, b, { s, label: (label ? "After, " : "After the nudge") + label }); };
  return {
    title: "Seeing: slide a small filter, pool the notes, and count the dials",
    summary: "A three by three filter slides across the shoe photo and writes 64 sums into a feature map. Other filters ask other questions. Pooling makes the notes survive a one-square nudge, from 46% overlap to 88%. And one small filter reused everywhere needs 640 dials where wiring every square to every neuron needs 50,240.",
    plain: "a layer built for pictures does not look at the whole photo at once. It slides one small window across it, asks the same question at every position, and writes the answers as a new picture. Pooling then keeps one number per block, so the notes stop caring exactly where the product sits. Because the same small filter is reused everywhere, the layer needs very few dials.",
    reallife: "A night guard checking a car park with one small torch. The same sweep at every bay, a tick wherever a car is, and a report that says “a car in the north corner” rather than the exact space. One torch covers the whole car park.",
    startby: "Press Next to slide the filter, fill the map, then nudge the shoe and pool the notes. Arrow keys work too.",
    terms: [
      ["inked square", "a square of the photo with ink in it; it counts as 1, a blank one as 0"],
      ["window", "the three by three patch of the photo under the filter at one position"],
      ["filter", "the small square of numbers being slid, also called a kernel; a trained network learns them"],
      ["kernel", "another name for a filter"],
      ["convolution", "sliding a small filter over a picture and writing one sum per position"],
      ["feature map", "the new picture made of the sums: big numbers where the filter found its pattern"],
      ["edge map", "a feature map made by an edge filter"],
      ["edge", "a place where an inked square sits next to a blank one"],
      ["upright edge", "an edge you cross moving left to right, like the side of a bag"],
      ["flat edge", "an edge you cross moving top to bottom, like the bottom of a sole"],
      ["tally", "a total: here, the edges the first tab counted for each product"],
      ["blur", "a filter of nine ones: each sum counts the inked squares nearby, which smears the picture"],
      ["sharpen", "a filter that boosts a square and subtracts its four neighbours, so outlines stand out"],
      ["convolutional neural network", "a network made of these sliding-window layers"],
      ["CNN", "short for convolutional neural network"],
      ["blame", "how much one number is to blame for a wrong answer, worked out backwards from the answer"],
      ["nudge", "moving the product one square across the photo"],
      ["overlap", "how much of the notes is shared before and after the nudge; 100% means identical"],
      ["pooling", "shrinking a feature map by keeping one number for each block of squares"],
      ["block", "the square group of neighbours that pooling replaces with one number"],
      ["max pooling", "keeping the largest number in each block: was the pattern anywhere in here?"],
      ["average pooling", "keeping the mean of each block: how much of the pattern was in here?"],
      ["dial", "one adjustable number the training has to set; the formal word is parameter"],
      ["parameter", "a weight or a bias: one learned number inside a network"],
      ["fully connected", "a layer where every neuron reads every input, with a separate weight for each"],
      ["convolutional", "a layer of small filters, each slid across the whole picture"],
      ["weight sharing", "using the same filter weights at every position, which is why the count stays small"],
      ["channel", "one layer of colour: a grey photo has one, a colour photo has three, red, green and blue"],
    ],
    metrics: [{ k: "sums", label: "Sums written" }, { k: "overlap", label: "Overlap after a nudge" }, { k: "ratio", label: "Fully connected needs" }],
    legend: [{ kind: "res", label: "green: a positive sum, or an edge found" }, { kind: "write", label: "amber: a negative sum" }, { kind: "msg", label: "blue: an inked square" }, { kind: "req", label: "a sum on its way" }],
    goals: [
      { text: "How a filter turns a photo into a feature map", step: 2 },
      { text: "Why different filters find different things", step: 3 },
      { text: "What pooling buys, and what it costs", step: 6 },
      { text: "Why reusing one small filter needs so few dials", step: 8 },
    ],
    steps: [
      {
        short: "A window", chapter: "concept", title: "One small window, the same question everywhere",
        body: ["A layer built for pictures does not look at the whole photo at once. It slides one small <b>window</b> across it and asks the same question at every position: is there an edge here?", "The question is a <b>filter</b>: nine numbers in a three by three square. Lay it on the photo, multiply each number by the square under it, add the nine results, and write the <b>sum</b> in a new picture."],
        table: { head: ["The shoe", "Size"], rows: [["Photo", "10 by 10 squares"], ["Inked squares", "19"], ["Filter", "3 by 3: nine numbers"], ["Places the window fits", "8 by 8 = 64"]] },
        callout: { kind: "idea", text: "The same nine numbers are used at every position. That is the point." },
        metrics: { sums: "0 of 64", overlap: "–", ratio: "–" },
        focus: ["ph", "filter", "map"],
        scene: { ents: { ph, filter, map }, links: { pf: L("ph", "filter", { style: "dashed", heads: "none" }), fm: L("filter", "map") },
          flows: [{ route: ["fm"], kind: "req", label: "one sum", rate: 0.5, speed: 40 }] },
      },
      {
        short: "Fill the map", chapter: "how", title: "Slide one square along, 64 times",
        body: ["Slide one square along and do it again, <b>64</b> times: once for every place the window fits. The answers form a new picture, the <b>feature map</b>.", "This filter subtracts the left column from the right, so it marks where the ink starts or stops as you move sideways. Flat stretches score 0. Ignoring the signs, the sums add up to <b>60</b>: the shoe's upright-edge tally from the first tab."],
        table: { head: ["Feature map", "Shoe, upright edges"], rows: [["Sums written", "64, one per position"], ["Smallest and largest", "−3 and 3"], ["Total, ignoring signs", "60"]] },
        changes: ["+ 64 sums written", "~ Green where ink starts, amber where it stops"],
        metrics: { sums: { v: "64 of 64", tone: "green" }, overlap: "–", ratio: "–" },
        focus: ["filter", "map"],
        scene: (p) => { p.ents.filter = tag(filter, "upright edges", "green"); p.ents.map = Object.assign({}, map, { fill: signed(conv(photo(0), UP)), tags: [{ text: "total 60", tone: "green" }] }); return p; },
      },
      {
        short: "Other filters", chapter: "technique", title: "Change the nine numbers, change the question",
        body: ["Turn the filter on its side and it finds <b>flat edges</b> instead: total 72 for the shoe. Nine ones <b>blur</b>; five times the middle minus its four neighbours <b>sharpens</b>.", "A network of these sliding layers is a convolutional neural network, or CNN. In a trained one nobody draws the filters: they start as random numbers, the blame shapes them, and the first layer nearly always ends up as edge detectors."],
        table: { head: ["Filter", "Its sums show", "Shoe"], rows: [["Upright edges", "ink starting or stopping sideways", "total 60"], ["Flat edges", "ink starting or stopping downwards", "total 72"], ["Blur: nine ones", "inked squares nearby", "0 to 9"], ["Sharpen", "outlines stand out", "−2 to 3"]] },
        changes: ["~ Filter: upright edges to flat edges", "~ Map total: 60 to 72"],
        metrics: { sums: { v: "64 of 64", tone: "green" }, overlap: "–", ratio: "–" },
        focus: ["filter", "map"],
        scene: (p) => { p.ents.filter = Object.assign({}, filter, { fill: nine(FLAT), tags: [{ text: "flat edges", tone: "green" }] });
          p.ents.map = Object.assign({}, map, { fill: signed(conv(photo(0), FLAT)), tags: [{ text: "total 72", tone: "green" }] }); return p; },
      },
      {
        short: "A nudge", chapter: "problem", title: "Move the shoe one square, and the notes change",
        body: ["An edge map still changes when the product moves. Nudge the shoe <b>one square right</b>. Its upright-edge notes now share only <b>46%</b> of their ink with the notes before.", "The next inspector would see what looks like a different product."],
        table: { head: ["Edge map", "Value"], rows: [["Size", "12 by 12, a blank margin added first"], ["Numbers in it", "144"], ["Overlap after the nudge", "46%"]] },
        changes: ["~ The shoe moves 1 square right", "+ The upright-edge map, before and after"],
        metrics: { sums: "–", overlap: { v: "46%", tone: "red" }, ratio: "–" },
        focus: ["ph", "map", "mapB", "overlap"],
        scene: (p) => { delete p.links.fm; p.flows = []; p.ents.filter = tag(filter, "upright edges", "green");
          p.ents.ph = Object.assign({}, ph, { fill: inked(photo(1)), tags: [{ text: "moved 1 square right", tone: "amber" }] });
          maps(p, 1, ""); p.ents.overlap = tag(overlap, "46%", "red"); p.links.ab = L("map", "mapB", { style: "dashed", heads: "both" }); return p; },
      },
      {
        short: "Pool 2 by 2", chapter: "technique", title: "Pooling: keep one number per block",
        body: ["<b>Pooling</b> cuts the map into blocks and keeps one number for each. Keep the strongest edge in each 2 by 2 block, and 144 numbers become <b>36</b>.", "An edge that moves but stays inside its block changes nothing, so the overlap rises to <b>71%</b>. Keeping each block's average instead smears a strong edge across its block: 60%."],
        table: { head: ["Block", "Numbers kept", "Overlap"], rows: [["No pooling", "144", "46%"], ["2 by 2, the strongest", "36", "71%"], ["2 by 2, the average", "36", "60%"]] },
        changes: ["~ 144 numbers to 36", "~ Overlap: 46% to 71%"],
        metrics: { sums: "–", overlap: { v: "71%", tone: "amber" }, ratio: "–" },
        focus: ["map", "mapB", "overlap"],
        scene: (p) => { maps(p, 2, "pooled 2 by 2"); p.ents.overlap = tag(Object.assign({}, overlap, { v: 71 }), "71%", "amber"); return p; },
      },
      {
        short: "Bigger blocks", chapter: "tradeoff", title: "Bigger blocks agree more, and know less about where",
        body: ["With 4 by 4 blocks, 9 numbers are kept and the overlap reaches <b>88%</b>. One block for the whole map keeps 1 number, identical wherever the shoe sits.", "The price is in the last column: the next inspector knows less and less about <b>where</b> the edge was."],
        table: { head: ["Block", "Overlap", "Known about where"], rows: [["No pooling", "46%", "the exact square"], ["2 by 2", "71%", "which block of 4 squares"], ["4 by 4", "88%", "which block of 16 squares"], ["Whole map", "100%", "nothing: only whether it was there"]] },
        callout: { kind: "tip", text: "Rainfall by village, county and country: a storm that drifts one village east changes the village report completely and the national figure not at all." },
        changes: ["~ 36 numbers to 9", "~ Overlap: 71% to 88%"],
        metrics: { sums: "–", overlap: { v: "88%", tone: "green" }, ratio: "–" },
        focus: ["map", "mapB", "overlap"],
        scene: (p) => { maps(p, 4, "pooled 4 by 4"); p.ents.overlap = tag(Object.assign({}, overlap, { v: 88 }), "88%", "green"); return p; },
      },
      {
        short: "Count the dials", chapter: "solution", title: "One small filter, reused everywhere, needs few dials",
        body: ["Two ways to wire the first layer to a 28 by 28 photo. Connect every square to each of 64 neurons, and each neuron needs a dial for every square: <b>50,240</b> dials.", "Or give each of 64 filters its nine numbers and reuse it at every position: <b>640</b> dials, 79 times fewer. Each filter is reused at 676 positions."],
        table: { head: ["Wiring", "Sum", "Dials"], rows: [["Fully connected", "28 × 28 × 64 + 64", "50,240"], ["Convolutional", "3 × 3 × 64 + 64", "640"], ["Each filter reused at", "26 × 26", "676 positions"]] },
        changes: ["+ Two ways to wire the first layer"],
        metrics: { sums: "–", overlap: { v: "88%", tone: "green" }, ratio: { v: "79 times the dials", tone: "amber" } },
        focus: ["fc", "cv"],
        scene: (p) => { delete p.links.ab; p.ents.fc = tag(fc, "50,240 dials", "amber"); p.ents.cv = tag(cv, "640 dials", "green"); return p; },
      },
      {
        short: "A bigger photo", chapter: "insight", title: "The photo grew. The filters did not.",
        body: ["Grow the photo to 256 squares a side. The fully connected count grows with the photo's area: <b>4,194,368</b> dials. The filters stay at <b>640</b>.", "Every dial has to be set from examples, so fewer dials means fewer labelled photos needed. And a filter that learns an edge in one corner knows it in every corner."],
        table: { head: ["Photo side", "Fully connected", "Convolutional"], rows: [["8 squares", "4,160", "640"], ["28 squares", "50,240", "640"], ["256 squares", "4,194,368", "640"]] },
        callout: { kind: "tip", text: "A colour photo has three channels, red, green and blue. The filters then need 1,792 dials: still tiny." },
        changes: ["~ Photo side: 28 to 256", "~ Fully connected: 50,240 to 4,194,368", "~ Convolutional: still 640"],
        metrics: { sums: "–", overlap: { v: "88%", tone: "green" }, ratio: { v: "6,554 times the dials", tone: "red" } },
        focus: ["fc", "cv"],
        scene: (p) => { p.ents.fc = tag(Object.assign({}, fc, { v: BIG, max: BIG, h: 90 }), "4,194,368 dials", "red"); p.ents.cv = tag(Object.assign({}, cv, { max: BIG, h: 90 }), "640 dials", "green"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>filter</b> of nine numbers slides across the photo and writes one sum per position: a <b>feature map</b>.", "Different numbers ask different questions: upright edges, flat edges, blur, sharpen. A trained network learns them.", "<b>Pooling</b> keeps one number per block: the notes survive a nudge, and lose where exactly.", "<b>Reusing</b> one small filter keeps the dials flat while a fully connected layer's count explodes."],
        callout: { kind: "next", text: "The next tab, Sequences, reads words in order instead of squares side by side." },
        metrics: { sums: { v: "64 of 64", tone: "green" }, overlap: { v: "88%", tone: "green" }, ratio: { v: "6,554 times the dials", tone: "red" } },
        frame: "all",
        scene: (p) => { p.links.ab = L("map", "mapB", { style: "dashed", heads: "both" }); return p; },
      },
    ],
  };
})();
