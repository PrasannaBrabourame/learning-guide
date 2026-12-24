/* Walkthrough on the Search tab: the van needs a route across the estate, and three ways of trying squares are raced on it
   (51 squares and 18 steps, 31 and 26, 43 and 18), then the machine looks ahead at every game of counters. The squares looked at
   and the routes are the tab's own search, run on the estate map; 1,104, 2,031 and 489,396 are its look-ahead counts. */
(window.WALKS = window.WALKS || {})["ai-aisearch"] = (function () {
  const MAP = ["............", "..#########.", "...#...#....", "...#.#.#.#..", ".S.#.#.#.#.G", "...#.#.#.#..", ".....#...#..", "..#########."];
  /* the order each way looked at the squares, and the route it settled on, as [row, column] */
  const ORDER = {
    bfs: [[4,1],[4,2],[5,1],[3,1],[4,0],[5,2],[3,2],[6,1],[5,0],[2,1],[3,0],[6,2],[2,2],[7,1],[6,0],[1,1],[2,0],[6,3],[7,0],[0,1],[1,0],[6,4],[0,2],[0,0],[5,4],[0,3],[4,4],[0,4],[3,4],[0,5],[2,4],[0,6],[2,5],[0,7],[2,6],[0,8],[3,6],[0,9],[4,6],[0,10],[5,6],[0,11],[6,6],[1,11],[6,7],[2,11],[6,8],[3,11],[2,10],[5,8],[4,11]],
    greedy: [[4,1],[4,2],[5,2],[3,2],[5,1],[3,1],[4,0],[6,2],[6,3],[6,4],[5,4],[4,4],[3,4],[2,4],[2,5],[2,6],[3,6],[4,6],[5,6],[6,6],[6,7],[6,8],[5,8],[4,8],[3,8],[2,8],[2,9],[2,10],[2,11],[3,11],[4,11]],
    astar: [[4,1],[4,2],[5,2],[3,2],[5,1],[3,1],[4,0],[6,2],[6,3],[6,4],[5,4],[4,4],[2,2],[6,1],[5,0],[2,1],[3,0],[3,4],[7,1],[6,0],[1,1],[2,0],[2,4],[2,5],[2,6],[3,6],[4,6],[7,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[0,11],[1,11],[2,11],[3,11],[4,11]],
  };
  const OUTSIDE = [[4,1],[3,1],[2,1],[1,1],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[0,11],[1,11],[2,11],[3,11],[4,11]];
  const PATH = { bfs: OUTSIDE, astar: OUTSIDE,
    greedy: [[4,1],[4,2],[5,2],[6,2],[6,3],[6,4],[5,4],[4,4],[3,4],[2,4],[2,5],[2,6],[3,6],[4,6],[5,6],[6,6],[6,7],[6,8],[5,8],[4,8],[3,8],[2,8],[2,9],[2,10],[2,11],[3,11],[4,11]] };
  const key = (r, c) => r * 12 + c, est = (r, c) => Math.abs(r - 4) + Math.abs(c - 11);
  /* one slot per square: grey walls, blue for looked at, the route in its own colour, and the estimate printed on top when asked */
  function mapFill(way, glyphs, pathTint) {
    const looked = new Set((ORDER[way] || []).map(([r, c]) => key(r, c))), path = new Set((PATH[way] || []).map(([r, c]) => key(r, c))), f = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) {
      const ch = MAP[r][c], k = key(r, c), g = glyphs ? String(est(r, c)) : "";
      if (ch === "#") f.push("slate");
      else if (ch === "S" || ch === "G") f.push({ t: "amber", g: ch });
      else if (path.has(k)) f.push({ t: pathTint || "green", g });
      else if (looked.has(k)) f.push({ t: "blue", g });
      else f.push(glyphs ? { t: "paper", g } : null);
    }
    return f;
  }
  /* where a square's middle sits on the floor, so the van can drive along the route */
  const MS = 1.4, C = 8.5 * MS, GP = 1.6 * MS, PD = 2.2 * MS, MW = 12 * C + 11 * GP + 2 * PD, MD = 8 * C + 7 * GP + 2 * PD;
  const at = (r, c) => [(-MW / 2 + PD + c * (C + GP) + C / 2) / 10, (-MD / 2 + PD + r * (C + GP) + C / 2) / 10];
  const drive = (way) => ({ from: "depot", to: "cust", via: PATH[way].map(([r, c]) => at(r, c)), style: "off", heads: "none" });
  const map = { type: "cells", x: 0, y: 0, n: 96, cols: 12, s: MS, label: "The estate", fill: mapFill("", false) };
  const depot = { type: "block", x: -11.5, y: 0.7, s: 0.8, label: "The depot", glyph: "van", tint: "amber" };
  const cust = { type: "person", x: 11.5, y: 0.7, s: 1.2, label: "The customer", tint: "sand" };
  const bar = (x, v, tint, label, tag, tone) => ({ type: "bar", x, y: -12, v, max: 51, ghost: true, w: 1.3, tint, label, tags: [{ text: tag, tone }] });
  const b1 = bar(-8, 51, "blue", "Try everywhere", "51 squares", "blue");
  const b2 = bar(-1, 31, "red", "Head straight for it", "31 squares", "red");
  const b3 = bar(6, 43, "green", "Steps so far plus left", "43 squares", "green");
  /* the game sits to the right: you, the pile and the machine in a row, the two look-ahead bars behind the machine */
  const pile = { type: "stack", x: 21.5, y: -3.5, n: 12, max: 12, s: 1.2, tint: "amber", label: "The pile", tags: [{ text: "12 counters", tone: "amber" }] };
  const you = { type: "person", x: 18, y: 0, s: 1.2, label: "You", tint: "blue" };
  const mach = { type: "chip", x: 25, y: -8, s: 1.3, label: "The machine", tint: "violet" };
  const p12 = { type: "bar", x: 17.5, y: -15, v: 2031, max: 489396, w: 1.3, tint: "violet", label: "Pile of 12", tags: [{ text: "2,031 positions", tone: "violet" }] };
  const p21 = { type: "bar", x: 22, y: -18, v: 489396, max: 489396, w: 1.3, tint: "red", label: "Pile of 21", tags: [{ text: "489,396 positions", tone: "red" }] };
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const van = () => ({ route: ["go"], kind: "msg", label: "van", rate: 0.22, speed: 75, max: 1 });
  const take = (a, b) => [{ route: ["y"], kind: "req", label: "take " + a, rate: 0.3, speed: 40, max: 1 }, { route: ["m"], kind: "write", label: "take " + b, rate: 0.3, speed: 40, max: 1 }];
  return {
    title: "Finding the van's route by trying squares",
    summary: "Nobody can write a rule for the shortest route, but anyone can check one. Race three ways of trying squares across a housing estate, then watch a machine look ahead at every game of counters.",
    plain: "some jobs have no rule that gives the answer, but a way to check an answer once you have one. Search means trying possibilities in a sensible order until one works. This walk races three ways of searching for the van's route across a housing estate full of dead ends, then plays a game against a machine that looks ahead at every move.",
    reallife: "Finding your way out of a hedge maze. You could try every path in turn, head straight for the tower you can see over the hedges, or keep count of how far you have come as well as how far the tower looks. Checking whether you are out is easy; finding the way is the work.",
    startby: "Press Next to race the three ways across the estate, watching the blue squares and the bars behind the map. Arrow keys work too.",
    terms: [
      ["search", "finding an answer by trying possibilities in a sensible order and keeping the best"],
      ["square", "one block of the street map; the van moves up, down, left or right, one square at a time"],
      ["S and G", "the depot the van starts from, and the customer it must reach"],
      ["looked at", "a square the machine examined while searching, whether or not the route uses it"],
      ["route", "the chain of squares from S to G that the search ends up with"],
      ["depot", "the building the van sets out from"],
      ["estimate", "a quick guess at the steps left, counted as if no square were blocked; engineers call it a heuristic"],
      ["breadth-first search", "trying everything one step away, then everything two steps away, and so on outwards; it always finds a shortest route"],
      ["greedy search", "always moving to the square that looks closest to the goal, ignoring how far it has already come"],
      ["A*", "said “A star”: choosing the square where steps taken so far plus the estimate of steps left is smallest"],
      ["counter", "one token in the pile"],
      ["look ahead", "play the game forward in imagination: my move, every reply to it, every reply to those"],
      ["position", "the state of the game at one moment: how many counters are left and whose turn it is"],
      ["positions looked at", "how many imagined positions the machine examined before choosing its move"],
      ["minimax", "the name for this way of looking ahead: assume the other player picks the reply that is worst for you, and choose the move whose worst case is best"],
    ],
    metrics: [{ k: "way", label: "Way of searching" }, { k: "looked", label: "Looked at" }, { k: "result", label: "Result" }],
    legend: [{ kind: "msg", label: "the van on its route" }, { kind: "req", label: "your move" }, { kind: "write", label: "the machine's move" }],
    goals: [
      { text: "What search is, and why it needs no examples", step: 1 },
      { text: "Why the quickest search can give the wrong answer", step: 4 },
      { text: "Three ways of searching, and what each one costs", step: 5 },
      { text: "How a machine looks ahead in a game, and where that runs out", step: 8 },
    ],
    steps: [
      {
        short: "The route", chapter: "problem", title: "No rule for the answer, but a way to check one",
        body: ["The van must get from the depot, S, to a customer, G, across a housing estate full of dead ends. Grey squares are blocked.", "Nobody can write a rule that says what the shortest route is. But anyone can measure a route once they have one. So the machine <b>tries routes</b>. That is <b>search</b>."],
        table: { head: ["Where you meet search", "What gets tried"], rows: [["The route on your phone", "roads"], ["A school timetable", "forty lessons in one week"], ["A warehouse robot", "paths between shelves"], ["A board game program", "moves and replies"]] },
        callout: { kind: "idea", text: "Nothing here is learned from examples. The machine is given the map, or the rules of a game, and works the rest out by trying." },
        metrics: { way: "none yet", looked: null, result: null },
        focus: ["map", "depot", "cust"],
        scene: { ents: { map, depot, cust }, links: {}, flows: [] },
      },
      {
        short: "The estimate", chapter: "concept", title: "A quick guess at the distance left",
        body: ["A clever search needs a sense of direction. Each square gets an <b>estimate</b>: the steps to the customer, counted as if no square were blocked.", "From the depot the estimate says 10. The real shortest route is 18, because walls are in the way. An estimate is quick to work out, and it is <b>only a guess</b>."],
        callout: { kind: "tip", text: "Engineers call such a guess a heuristic. A good one tells the search where to look first." },
        changes: ["+ An estimate printed on every open square"],
        metrics: { way: "none yet", looked: null, result: null },
        focus: ["map"],
        scene: (p) => { p.ents.map = Object.assign({}, map, { fill: mapFill("", true) }); return p; },
      },
      {
        short: "Everywhere", chapter: "how", title: "Try everywhere, nearest first",
        body: ["The first way ignores the estimate. It tries every square one step from the depot, then every square two steps away, and so on outwards, like water spreading. Engineers call it breadth-first search.", "The first time it touches the customer it has a shortest route: <b>18 steps</b>. It is never wrong, and it is slow. It looked at <b>51 squares</b>, because it has no idea which way the customer is."],
        changes: ["+ 51 squares looked at, in blue", "+ An 18-step route, round the outside"],
        metrics: { way: "try everywhere", looked: "51 squares", result: { v: "18 steps, the shortest", tone: "green" } },
        focus: ["map", "cust", "b1"],
        scene: (p) => { p.ents.map = Object.assign({}, map, { fill: mapFill("bfs", false) }); p.ents.b1 = b1; p.links.go = drive("bfs"); p.flows = [van()]; return p; },
      },
      {
        short: "Straight for it", chapter: "problem", title: "Head straight for it: quick, and 8 steps too long",
        body: ["The second way trusts the estimate alone. It always moves to the square with the smallest number, and ignores how far it has already come. Engineers call it greedy search.", "It looks at only <b>31 squares</b>. Then it winds through the estate and never notices the road around the outside. Its route is <b>26 steps</b>, 8 longer than the shortest."],
        callout: { kind: "warn", text: "On open streets the same method looks at 20 squares and finds the shortest route, 15 steps. It got away with it there. It makes no promise." },
        changes: ["+ 31 squares looked at", "- A 26-step route: 8 steps too long"],
        metrics: { way: "head straight for it", looked: "31 squares", result: { v: "26 steps, 8 too long", tone: "red" } },
        focus: ["map", "cust", "b1", "b2"],
        scene: (p) => { p.ents.map = Object.assign({}, map, { fill: mapFill("greedy", true, "red") }); p.ents.b2 = b2; p.links.go = drive("greedy"); return p; },
      },
      {
        short: "So far + left", chapter: "solution", title: "Steps so far plus steps left: fewer squares, still the shortest",
        body: ["The third way adds two numbers for each square: the steps already taken to reach it, plus the estimate of steps left. It tries the square where the sum is smallest. Engineers call it A*.", "It looks at <b>43 squares</b> and still finds the <b>18-step</b> route. Counting the steps already taken stops a dead end fooling it. This is the method inside most route planners."],
        table: { head: ["On the estate", "Looked at", "Route"], rows: [["Try everywhere", "51", "18 steps"], ["Head straight for it", "31", "26 steps"], ["Steps so far plus left", "43", "18 steps"]] },
        callout: { kind: "idea", text: "All the cleverness is in the order of trying, because there are always more possibilities than time." },
        changes: ["+ 43 squares looked at", "+ The 18-step route again"],
        metrics: { way: "steps so far plus steps left", looked: "43 squares", result: { v: "18 steps, the shortest", tone: "green" } },
        focus: ["map", "cust", "b1", "b3"],
        scene: (p) => { p.ents.map = Object.assign({}, map, { fill: mapFill("astar", true) }); p.ents.b3 = b3; p.links.go = drive("astar"); return p; },
      },
      {
        short: "Look ahead", chapter: "concept", title: "A game: the machine plays every game to the end",
        body: ["A pile of 12 counters. Take one, two or three on your turn, and whoever takes the last counter wins. The machine has <b>no strategy</b> written into it.", "You take 1. Facing 11, the machine plays out every possible game to the end, <b>1,104 positions</b>, and takes 3. It leaves you 8."],
        callout: { kind: "tip", text: "It assumes you will always pick your best reply, and chooses the move whose worst case is best. Engineers call this minimax." },
        changes: ["+ You take 1: 11 left", "+ The machine takes 3: 8 left"],
        metrics: { way: "look ahead", looked: "1,104 positions", result: "8 counters left for you" },
        focus: ["pile", "you", "mach"],
        scene: () => ({ ents: { pile: tag(Object.assign({}, pile, { n: 8 }), "8 left", "amber"), you, mach: tag(mach, "1,104 positions looked at", "violet") },
          links: { y: L("pile", "you"), m: L("pile", "mach") }, flows: take(1, 3) }),
      },
      {
        short: "The pattern", chapter: "insight", title: "It found a pattern nobody wrote down",
        body: ["You take 2; it takes 2 and leaves 4. You take 1; it takes the last 3 and wins. Each time, it left you a <b>multiple of four</b>.", "That is the pattern its look-ahead found by trying every game: leave the other player 4, 8, 12, 16 or 20, and whatever they take, <b>take the rest of the four</b>."],
        table: { head: ["Moves", "Left"], rows: [["The start", "12"], ["You take 1, it takes 3", "8"], ["You take 2, it takes 2", "4"], ["You take 1, it takes 3", "0: it wins"]] },
        callout: { kind: "idea", text: "Looking ahead never misses a win that exists. From a pile of 12 with you moving first, the machine can always win." },
        changes: ["~ 8 left, then 4, then none", "+ The machine took the last counter"],
        metrics: { way: "look ahead", looked: "every game, each move", result: { v: "the machine wins", tone: "red" } },
        focus: ["pile", "you", "mach"],
        scene: (p) => { p.ents.pile = tag(Object.assign({}, pile, { n: 0 }), "none left", "red"); p.ents.mach = tag(mach, "took the last counter", "red"); p.flows = take(1, 3); return p; },
      },
      {
        short: "Too many", chapter: "tradeoff", title: "Bigger games: too many positions to try them all",
        body: ["Facing a pile of 12, the look-ahead covers <b>2,031 positions</b>. A pile of 21 means <b>489,396</b>. The two bars are drawn to the same scale.", "Chess has more possible games than there are atoms in the universe. So a chess program looks only some moves ahead and <b>estimates the rest</b>, like the route planner's guess at the distance left."],
        table: { head: ["The game", "Positions to look at"], rows: [["A pile of 12", "2,031"], ["A pile of 21", "489,396"], ["Chess", "more games than atoms in the universe"]] },
        changes: ["+ A pile of 21: 489,396 positions"],
        metrics: { way: "look ahead", looked: { v: "489,396 positions", tone: "red" }, result: "a pile of 21" },
        focus: ["p12", "p21", "mach"],
        scene: (p) => { p.ents.p12 = p12; p.ents.p21 = p21; p.ents.mach = mach; delete p.links.y; delete p.links.m; p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Search</b> finds an answer by trying possibilities and checking each one. Nothing is learned from examples.", "<b>Try everywhere</b> always finds a shortest route, and is the slowest: 51 squares.", "<b>Head straight for it</b> follows the estimate alone: 31 squares, and a route 8 steps too long.", "<b>Steps so far plus steps left</b> looks at 43 squares and still finds the 18-step route.", "A game program <b>looks ahead</b> at every reply. Big games have too many positions, so it estimates the rest."],
        callout: { kind: "next", text: "Below, race the three ways on three maps, then play the counters game against the machine." },
        metrics: { way: "three ways, and a look-ahead", looked: "31 to 489,396", result: { v: "the shortest route, and the win", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents = Object.assign({ map: Object.assign({}, map, { fill: mapFill("astar", false) }), depot, cust, b1, b2, b3 }, p.ents); p.ents.pile.tags = []; p.links.go = drive("astar"); p.flows = [van()]; return p; },
      },
    ],
  };
})();
