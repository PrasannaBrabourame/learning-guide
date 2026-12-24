/* Walkthrough on the Depth map tab: test the claim that the biggest catalogue is deepest everywhere.
   Counts are the tab's own (data/services.json catalogue, as of 2026-12-03): services listed in each of
   the 14 families for AWS, Google Cloud and Azure, everything listed and GA only. Totals 306, 256, 240. */
(window.WALKS = window.WALKS || {})["atlas-adepth"] = (function () {
  const at = (X, Z) => ({ x: (Z + X) / 2, y: (Z - X) / 2 }); /* X runs left to right on screen, Z back to front */
  const TINT = ["orange", "blue", "teal"], NAME = ["AWS", "Google Cloud", "Azure"], ID = ["bAws", "bGcp", "bAz"], PILE = ["sAws", "sGcp", "sAz"];
  const POS = [at(-5, 3), at(3, 3), at(11, 3)];
  /* services listed in each family, in the tab's order (Compute ... Industry & specialised): AWS, Google Cloud, Azure */
  const LISTED = [[13, 12, 16], [8, 13, 9], [16, 12, 15], [13, 16, 17], [20, 17, 16], [32, 37, 33], [20, 24, 24], [34, 36, 23], [27, 19, 19], [36, 25, 21], [9, 12, 8], [7, 11, 8], [18, 4, 9], [53, 18, 22]];
  const GA = [[12, 12, 13], [7, 9, 9], [13, 12, 13], [12, 15, 12], [17, 15, 13], [19, 36, 25], [18, 23, 21], [30, 36, 19], [19, 14, 16], [32, 23, 19], [9, 11, 8], [4, 11, 8], [11, 4, 5], [39, 16, 10]];
  const AI = 5, IND = 13, TOP = 53, H = 60;
  /* the map as a tray: one stripe of 14 cells per cloud, one cell per family */
  const grid = (fn) => { const a = []; for (let p = 0; p < 3; p++) for (let f = 0; f < 14; f++) a.push(fn(p, f)); return a; };
  const FULL = grid((p) => TINT[p]);
  const DARKEST = grid((p, f) => (LISTED[f][p] === Math.max(...LISTED[f]) ? { t: TINT[p], state: "lit" } : "paper"));
  const ROW = (r) => grid((p, f) => (f === r ? { t: TINT[p], state: "lit" } : "paper"));
  const map = (fill, tags) => Object.assign({ type: "cells", n: 42, cols: 14, dir: "y", s: 0.75, fill, label: "The depth map", tags: tags || [] }, at(-16, -8));
  /* one bar per cloud for the row being read; with GA only, the ghost above the bar is what dropped out */
  const bar = (p, v, max, h, tags, extra) => Object.assign({ type: "bar", v, max, h, w: 1.6, tint: TINT[p], label: NAME[p], tags }, POS[p], extra || {});
  const rowBars = (r) => { const o = {}; for (let p = 0; p < 3; p++) o[ID[p]] = bar(p, LISTED[r][p], TOP, H, [String(LISTED[r][p])]); return o; };
  const gaBars = (r) => { const o = {}; for (let p = 0; p < 3; p++) { const l = LISTED[r][p], g = GA[r][p]; o[ID[p]] = bar(p, g, l, (H * l) / TOP, [g + " of " + l], { ghost: true }); } return o; };
  const pile = (p, n) => Object.assign({ type: "stack", n, max: n, s: 1.4, tint: TINT[p], label: NAME[p], tags: [n + " rows"] }, POS[p]);
  const rep = (n, v) => Array(n).fill(v);
  const list = (n, cols, fill, label) => Object.assign({ type: "cells", n, cols, s: 0.7, fill, label }, at(-16, 12));
  const drop = (p, ents) => { for (const k of ents) delete p.ents[k]; delete p.links.click; p.flows = []; return p; };
  return {
    title: "Where each cloud is deep, and what the depth is made of",
    summary: "Test the claim that the biggest catalogue is deepest everywhere: read the map row by row, count GA only, open a cell to see what is counted, then find the widest gap and question its smallest cell.",
    plain: "the depth map counts how many services each cloud lists in each of the 14 families, and a darker cell means more. This walk tests a common claim, that the biggest catalogue is deepest everywhere. It reads rows, counts only what is sold and supported, and opens cells to see what the numbers are made of.",
    reallife: "Three libraries compared by shelf space. One has a whole wall of cookery books, another a single shelf. Then you notice half the wall is out of print. Count what you can still borrow, and remember a big wall says what a library collects, not which book is best.",
    startby: "Press Next to test the claim on the map. Watch the three bars change as the walk reads a row, counts GA only, and opens a cell. Arrow keys work too.",
    terms: [
      ["AWS, Google Cloud, Azure", "the three big clouds: Amazon Web Services, Google's cloud and Microsoft's cloud"],
      ["depth map", "this tab: a grid counting how many services each cloud lists in each family"],
      ["family", "one of 14 groups used across this lab, such as Storage or Databases"],
      ["row", "one family, read across the three clouds"],
      ["cell", "one square of the map: one cloud's count for one family"],
      ["darker", "a bigger number than the other cells in the same row"],
      ["totals row", "the bottom row of the map, labelled everything: each cloud's whole count"],
      ["pile", "a stack of blocks, one block for each row where that cloud's cell is the darkest"],
      ["everything listed", "counting every service a cloud lists, whatever its sticker"],
      ["GA only", "counting only the services that are generally available"],
      ["GA", "generally available: sold and supported, not a preview"],
      ["sticker", "the status chip beside each name: GA, preview, retiring or retired"],
      ["preview", "usable now, but not yet promised; features and prices can change"],
      ["retiring", "closed to new customers or given an end date"],
      ["retired", "no longer offered at all"],
      ["ghost", "the see-through top of a bar: the part that GA only took away"],
      ["gap", "the biggest count in a row minus the smallest"],
      ["widest gap", "the row where the three counts differ most; the tab names it under the map"],
      ["breadth", "how many different services a cloud lists; not how good any one of them is"],
      ["AI, ML & agents", "the family for training, hosting and calling AI models, and running the agents built on them"],
      ["AI", "artificial intelligence: software that does tasks that seem to need human thinking"],
      ["ML", "machine learning: software that learns patterns from examples instead of following written rules"],
      ["agent", "an AI program that plans steps and uses tools to finish a task"],
      ["Industry & specialised", "the family for corners such as IoT, media, games and satellites"],
      ["IoT", "internet of things: sensors and machines that send data to the cloud"],
      ["Amazon Bedrock", "AWS's managed access to foundation models, the large ready-made AI models"],
      ["Amazon Kendra", "AWS's search over company documents; closed to new customers, so retiring"],
      ["AWS DeepRacer", "a racing league AWS ran for learning machine learning; ended 15 December 2025"],
      ["Cloud IoT Core", "Google Cloud's service for connecting devices; shut down in August 2023"],
      ["AWS IoT Core", "AWS's service for connecting devices, still GA"],
      ["Earth Engine", "Google Cloud's service for analysing satellite pictures of the whole planet"],
    ],
    metrics: [{ k: "gap", label: "Gap in this row" }, { k: "open", label: "Services in the open cell" }],
    legend: [{ kind: "req", label: "a click on one cell of the map" }],
    goals: [
      { text: "Read the map row by row, and test a claim with it", step: 2 },
      { text: "Count GA only and see which depth drops out", step: 4 },
      { text: "Open a cell to see exactly what is counted", step: 5 },
      { text: "Question the smallest cell in the widest gap", step: 7 },
      { text: "Treat breadth as a clue about focus, not a score", step: 8 },
    ],
    steps: [
      {
        short: "The claim",
        chapter: "problem",
        title: "AWS lists the most. Is it deepest everywhere?",
        body: [
          "The bottom row of the depth map adds each column up. <b>AWS</b> lists 306 services, Google Cloud 256, Azure 240.",
          "A common claim follows: the biggest catalogue must be the <b>deepest</b> in every family. The map can test that, one row at a time.",
        ],
        table: { head: ["Cloud", "Services listed"], rows: [["AWS", "306"], ["Google Cloud", "256"], ["Azure", "240"]] },
        focus: ["map", "bAws", "bGcp", "bAz"],
        scene: {
          ents: {
            map: map(FULL, ["totals row"]),
            bAws: bar(0, 306, 306, H, ["306"]),
            bGcp: bar(1, 256, 306, H, ["256"]),
            bAz: bar(2, 240, 306, H, ["240"]),
          },
        },
      },
      {
        short: "Row by row",
        chapter: "concept",
        title: "Mark the darkest cell in each row",
        body: [
          "Each <b>row</b> is a family, such as Storage or Databases. Each <b>cell</b> is one cloud's count in that family, and darker means more.",
          "Mark the darkest cell in each of the 14 rows. AWS has 6, Google Cloud 6, Azure 3. Networking is a tie at 24.",
          "So the claim fails: the biggest catalogue is deepest in <b>under half</b> the rows.",
        ],
        table: { head: ["Cloud", "Darkest in", "For example"], rows: [["AWS", "6 rows", "Storage"], ["Google Cloud", "6 rows", "Security"], ["Azure", "3 rows", "Databases"]] },
        changes: ["~ Each bar becomes a pile: one block per row where that cloud is darkest"],
        focus: ["map", "sAws", "sGcp", "sAz"],
        scene: (p) => {
          drop(p, ID);
          p.ents.map = map(DARKEST, ["darkest in each row"]);
          p.ents.sAws = pile(0, 6); p.ents.sGcp = pile(1, 6); p.ents.sAz = pile(2, 3);
          return p;
        },
      },
      {
        short: "One row",
        chapter: "how",
        title: "Read one row: AI, ML & agents",
        body: [
          "Pick the row for <b>AI, ML &amp; agents</b>: training, hosting and calling models, and running the agents built on them.",
          "AWS lists 32, Google Cloud 37, Azure 33. Google Cloud is darkest, but the <b>gap</b> between biggest and smallest is only 5.",
        ],
        table: { head: ["Cloud", "Listed"], rows: [["AWS", "32"], ["Google Cloud", "37"], ["Azure", "33"]] },
        metrics: { gap: 5 },
        focus: ["map", "bAws", "bGcp", "bAz"],
        scene: (p) => {
          drop(p, PILE);
          Object.assign(p.ents, rowBars(AI));
          p.ents.map = map(ROW(AI), ["row: AI, ML & agents"]);
          return p;
        },
      },
      {
        short: "GA only",
        chapter: "technique",
        title: "Count GA only, and watch depth drop out",
        body: [
          "Switch the count to <b>GA only</b>: sold and supported. Previews, retiring and retired services drop out.",
          "AWS falls from 32 to 19. Google Cloud barely moves, 37 to 36. Azure falls from 33 to 25. Each bar's <b>ghost</b> is what dropped out.",
          "The gap grows to 17, and AWS is now the <b>smallest</b> of the three.",
        ],
        table: { head: ["Cloud", "Everything", "GA only"], rows: [["AWS", "32", "19"], ["Google Cloud", "37", "36"], ["Azure", "33", "25"]] },
        callout: { kind: "idea", text: "A thick shelf of things on their way out is not the same as a thick shelf." },
        metrics: { gap: 17 },
        focus: ["bAws", "bGcp", "bAz"],
        scene: (p) => {
          Object.assign(p.ents, gaBars(AI));
          p.ents.map.tags = ["row: AI, ML & agents", "counting: GA only"];
          return p;
        },
      },
      {
        short: "Open a cell",
        chapter: "how",
        title: "Click AWS's cell to see what is counted",
        body: [
          "Switch back to everything listed and <b>click</b> AWS's cell in that row. A list opens: all 32 services, each with its <b>sticker</b>.",
          "19 are GA (green), such as Amazon Bedrock. 6 are retiring (red), such as Amazon Kendra. 7 are retired (pale), such as AWS DeepRacer.",
          "So AWS's drop was not previews. It was <b>old services</b> on their way out.",
        ],
        table: { head: ["Sticker", "How many", "For example"], rows: [["GA", "19", "Amazon Bedrock"], ["retiring", "6", "Amazon Kendra"], ["retired", "7", "AWS DeepRacer"]] },
        metrics: { gap: 5, open: 32 },
        focus: ["map", "bAws", "list"],
        scene: (p) => {
          Object.assign(p.ents, rowBars(AI));
          p.ents.bAws.state = "lit";
          p.ents.map.tags = ["row: AI, ML & agents"];
          p.ents.list = list(32, 8, [].concat(rep(19, "green"), rep(6, "red"), rep(7, "paper")), "AWS's 32");
          p.links.click = { from: "map", to: "list", style: "dashed" };
          p.flows = [{ route: ["click"], kind: "req", label: "AWS cell" }];
          return p;
        },
      },
      {
        short: "Widest gap",
        chapter: "insight",
        title: "Find the widest gap: Industry & specialised",
        body: [
          "Under the map, the tab names the row where the three counts differ most. It is <b>Industry &amp; specialised</b>: IoT, media, games, satellites and other corners.",
          "AWS lists 53, Google Cloud 18, Azure 22. The gap is 35, the <b>widest</b> on the map.",
        ],
        table: { head: ["Cloud", "Listed"], rows: [["AWS", "53"], ["Google Cloud", "18"], ["Azure", "22"]] },
        changes: ["- The list closes", "~ The bars show the Industry & specialised row"],
        metrics: { gap: 35 },
        focus: ["map", "bAws", "bGcp", "bAz"],
        scene: (p) => {
          drop(p, ["list"]);
          Object.assign(p.ents, rowBars(IND));
          p.ents.bAws.tags = ["53", { text: "widest gap", tone: "amber" }];
          p.ents.map = map(ROW(IND), ["row: Industry & specialised"]);
          return p;
        },
      },
      {
        short: "Smallest cell",
        chapter: "technique",
        title: "Click the smallest cell, then ask a question",
        body: [
          "Now click the <b>smallest</b> cell in that row: Google Cloud's 18. Sixteen are GA and two are retired.",
          "One of the two is <b>Cloud IoT Core</b>, Google's service for connecting devices, shut down in August 2023. AWS's 53 still include AWS IoT Core.",
          "So ask: what does Google expect device teams to use <b>instead</b>? The list cannot say. The atlas rows carry that judgement.",
        ],
        table: { head: ["Sticker", "How many", "For example"], rows: [["GA", "16", "Earth Engine"], ["retired", "2", "Cloud IoT Core"]] },
        callout: { kind: "tip", text: "A small cell is a question, not a verdict. Take the question to the atlas row for that job." },
        metrics: { gap: 35, open: 18 },
        focus: ["map", "bGcp", "list"],
        scene: (p) => {
          p.ents.bGcp.state = "lit";
          p.ents.list = list(18, 6, [].concat(rep(16, "green"), rep(2, "paper")), "Google Cloud's 18");
          p.links.click = { from: "map", to: "list", style: "dashed" };
          p.flows = [{ route: ["click"], kind: "req", label: "Google cell" }];
          return p;
        },
      },
      {
        short: "GA again",
        chapter: "tradeoff",
        title: "GA only changes which cell is smallest",
        body: [
          "Switch to <b>GA only</b> for this row. AWS falls to 39, Google Cloud to 16, Azure to 10.",
          "Azure's 22 included 9 retired, 2 retiring and 1 preview. So Azure's cell is now the <b>smallest</b>, and the gap is 29.",
          "Either way, AWS has the deepest shelf here. That shows where AWS <b>concentrates</b>, not that its services are better.",
        ],
        table: { head: ["Cloud", "Everything", "GA only"], rows: [["AWS", "53", "39"], ["Google Cloud", "18", "16"], ["Azure", "22", "10"]] },
        callout: { kind: "idea", text: "Breadth is a clue about focus, not a score. The atlas rows carry the judgement." },
        metrics: { gap: 29 },
        focus: ["bAws", "bGcp", "bAz"],
        scene: (p) => {
          drop(p, ["list"]);
          Object.assign(p.ents, gaBars(IND));
          p.ents.bAz.tags = ["10 of 22", { text: "smallest now", tone: "amber" }];
          p.ents.map.tags = ["row: Industry & specialised", "counting: GA only"];
          return p;
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        frame: "all",
        recap: [
          "The depth map counts each cloud's services in each of 14 <b>families</b>; darker means more.",
          "The biggest catalogue is not deepest everywhere: AWS is darkest in 6 rows, Google Cloud in 6, Azure in 3.",
          "<b>GA only</b> drops previews and old services: AWS's AI row falls from 32 to 19.",
          "<b>Click a cell</b> to see exactly what is counted, sticker by sticker.",
          "Find the <b>widest gap</b>, open its smallest cell, and ask what that cloud expects you to use instead.",
        ],
        callout: { kind: "next", text: "The depth map is just below. Find the widest gap, click its smallest cell, then switch to GA only and see which cell is smallest now." },
        metrics: { gap: 29 },
        scene: (p) => {
          p.ents.bAz.tags = ["10 of 22"];
          return p;
        },
      },
    ],
  };
})();
