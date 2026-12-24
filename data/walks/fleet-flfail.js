/* Walkthrough on the fleet lab's When a worker dies tab: worker A dies with a request on it, at
   different moments and under the tab's three policies. Before the first token a retry costs the user
   nothing; after 400 tokens every choice costs something; and every request on A dies together. */
(window.WALKS = window.WALKS || {})["fleet-flfail"] = (function () {
  const screen = (tag) => ({ type: "device", x: -11, y: 6, s: 0.9, screen: "teal", label: "The user's screen", tags: tag ? [tag] : null });
  const router = { type: "block", x: -4.5, y: 3.5, glyph: "route", tint: "orange", s: 1.0, label: "The router" };
  const wa = (dead) => ({ type: "rack", x: 0, y: -5.5, n: 2, s: 1.2, tint: "violet", label: "Worker A", lit: dead ? ["bad", "bad"] : ["busy", "ok"], state: dead ? "dead" : null });
  const wb = (busy) => ({ type: "rack", x: 6.5, y: 1, n: 2, s: 1.2, tint: "teal", label: "Worker B", lit: busy ? ["busy", "ok"] : ["ok", "off"] });
  /* a worker's KV cache as a tray: the prompt's slot first, then the answer so far */
  const kv = (who, fill, tag, dead) => ({ type: "cells", x: who === "A" ? 5 : 11.5, y: who === "A" ? -10 : -3.5, n: 10, cols: 5, s: 1.0, fill,
    tint: who === "A" ? "violet" : "teal", state: dead ? "dead" : null, label: who === "A" ? "A's KV cache" : "B's KV cache",
    tags: tag ? [Object.assign({ dx: 58, dy: 12 }, tag)] : null });
  /* the request's life, as the tab draws it: 6 slices of prefill, then tokens sent, then a red slice where A died */
  const life = (pre, sent, died) => {
    const segs = [];
    if (pre) segs.push({ w: pre, tint: "blue" });
    if (sent) segs.push({ w: sent, tint: "teal", text: sent > 40 ? "400 tokens sent" : "" });
    if (died) segs.push({ w: 1, tint: "red" });
    const used = pre + sent + (died ? 1 : 0);
    if (used < 61) segs.push({ w: 61 - used, tint: null });
    return { type: "timeline", x: 1, y: 11, unit: 0.25, label: "The request so far: prefill, then tokens", segs };
  };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { in: L("screen", "router"), toA: L("router", "wa"), toB: L("router", "wb") };
  const ask = (route, extra) => Object.assign({ route, kind: "req", rate: 0.35, bounce: true, back: "res" }, extra);
  return {
    title: "What has the user already seen?",
    summary: "Worker A dies with a request on it. Before the first token, a retry costs the user nothing. After 400 tokens every choice costs something: a restart, a slow replay, or an honest error. And every request on A dies together.",
    plain: "a worker keeps the state of every request it is answering in its own GPU memory. When the worker dies, that state dies too. What the fleet can do next depends on one thing: how much of the answer the user has already seen. This walk kills worker A at different moments and tries three ways to recover.",
    reallife: "A waiter drops a tray. If it was on its way from the kitchen, the kitchen plates the meal again and the diner just waits a little longer. If the diner was halfway through eating, there is no quiet fix: serve the whole meal again, or go over and explain.",
    startby: "Press Next to see where a request's state lives, then watch worker A die at different moments and read what the user's screen shows. Arrow keys work too.",
    terms: [
      ["worker", "one machine running one copy of the model"],
      ["router", "the piece that decides which worker gets each request"],
      ["GPU", "the graphics chip a model runs on"],
      ["KV cache", "a request's stored memory of everything it has read and written, kept in one GPU's memory"],
      ["stateless", "keeping nothing between requests, so any machine can take the next one"],
      ["load balancer", "the piece that spreads a web service's requests across its machines"],
      ["in flight", "a request that has started but not finished"],
      ["prompt", "the text sent to the model"],
      ["prefill", "the model reading the whole prompt in one pass before it writes anything"],
      ["token", "a word piece; answers are sent to the user a token at a time"],
      ["first token", "the first word piece of the answer; before it arrives, the user has seen nothing"],
      ["stream", "sending the answer piece by piece as it is written"],
      ["retry", "run the request again on another worker"],
      ["replay", "re-sending tokens the user has already been shown"],
      ["fail fast", "stop immediately and say so rather than trying to recover"],
      ["policy", "what the fleet does when a worker dies"],
      ["client", "the app or software receiving the answer"],
      ["partial answer", "an answer that stops before it is finished"],
      ["blast radius", "how many requests one failure takes with it"],
      ["cap", "a limit on how much of the traffic one worker may hold"],
    ],
    metrics: [{ k: "when", label: "Worker A dies" }, { k: "seen", label: "Tokens the user has seen" }, { k: "cost", label: "Cost" }],
    legend: [{ kind: "req", label: "the request" }, { kind: "res", label: "tokens to the user" }, { kind: "bad", label: "an error, or a request lost" }],
    goals: [
      { text: "Why a dead worker takes its requests' state with it", step: 1 },
      { text: "Why a retry before the first token costs the user nothing", step: 2 },
      { text: "What each policy costs once tokens have been sent", step: 6 },
      { text: "Why piling traffic on one worker piles up the risk", step: 7 },
    ],
    steps: [
      {
        short: "In flight", chapter: "concept", title: "The state lives in one GPU",
        body: ["A request is <b>in flight</b> on worker A, and the first words are on the user's screen. Its <b>KV cache</b>, the memory of everything it has read and written, lives in A's GPU and nowhere else.", "A web service that keeps nothing between requests can lose a machine and nobody notices. Model serving is <b>not stateless</b>."],
        pair: [{ title: "Stateless web service", text: "A machine dies; the load balancer sends the next request elsewhere." }, { title: "Model serving", text: "A worker dies, and every conversation on it dies too." }],
        metrics: { when: null, seen: "12 so far", cost: null },
        focus: ["wa", "kvA", "router", "screen"],
        scene: { ents: { screen: screen({ text: "the first words", tone: "muted" }), router, wa: wa(false), wb: wb(false), kvA: kv("A", 2), kvB: kv("B", 0), life: life(6, 2, false) }, links: Object.assign({}, links),
          flows: [ask(["in", "toA"], { label: "prompt", backLabel: "tokens", rate: 0.4 })] },
      },
      {
        short: "Before tokens", chapter: "solution", title: "Before the first token: retry, and nobody knows",
        body: ["Worker A dies <b>during prefill</b>, before any output. Nothing has been sent, so the router retries on B, and B reads the prompt again.", "The user sees the answer slightly later, and nothing else. This is the only case where recovery costs the user nothing. It is also the <b>most common</b>, so build for it."],
        table: { head: ["Worker A dies", "The user sees", "Cost"], rows: [["While still queued", "the answer, slightly later", "one extra prefill"], ["During prefill", "the answer, slightly later", "one extra prefill"], ["After the first token", "depends on the policy", "never free"]] },
        metrics: { when: "during prefill", seen: "0", cost: { v: "one extra prefill", tone: "green" } },
        focus: ["wa", "wb", "kvA", "kvB", "screen"],
        scene: (p) => { p.ents.wa = wa(true); p.ents.kvA = kv("A", 1, { text: "lost with A", tone: "red" }, true); p.ents.wb = wb(true); p.ents.kvB = kv("B", 1);
          p.ents.life = life(6, 0, true); p.ents.screen = screen({ text: "the answer, slightly later", tone: "green" }); p.links.toB = L("router", "wb", { label: "retry", labelAt: 0.5 });
          p.flows = [{ route: ["in", "toA"], kind: "req", rate: 0.25, fail: 0.92 }, ask(["in", "toB"], { label: "retry", backLabel: "tokens" })]; return p; },
      },
      {
        short: "Silent retry", chapter: "problem", title: "After 400 tokens, a silent retry is not silent",
        body: ["Now A dies after streaming <b>400 tokens</b>. Retry silently on B, and B starts the answer again from the beginning.", "The user sees 400 tokens, then the same answer <b>restarting</b>. A person reads that as a fault; software reading the stream sees a broken document."],
        callout: { kind: "warn", text: "Those 400 tokens already reached the user, and they cannot be recalled." },
        changes: ["~ A dies after 400 tokens, not during prefill", "~ The screen: the answer begins twice"],
        metrics: { when: "after 400 tokens", seen: "400", cost: { v: "duplicate output", tone: "red" } },
        focus: ["life", "kvA", "wb", "screen"],
        scene: (p) => { p.ents.kvA = kv("A", 10, { text: "lost: prompt + 400 tokens", tone: "red" }, true); p.ents.kvB = kv("B", 3, { text: "starting over", tone: "amber" });
          p.ents.life = life(6, 54, true); p.ents.screen = screen({ text: "400 tokens, then it starts again", tone: "red" });
          p.flows = [ask(["in", "toB"], { label: "retry", backLabel: "from the top" })]; return p; },
      },
      {
        short: "Replay", chapter: "technique", title: "Retry and replay: whole, but slow",
        body: ["Second policy: retry, and <b>replay</b> what was already sent. The answer completes as one piece, with 400 tokens re-sent that the user had already read.", "B must re-run the prefill <b>and</b> regenerate 400 tokens before anything new appears. Recovery takes longer than the answer had taken so far, and the model's random word choices may not come out the same."],
        changes: ["~ B's KV cache: rebuilt to token 400", "~ The screen: one answer, the start sent twice"],
        metrics: { when: "after 400 tokens", seen: "400", cost: { v: "a full re-run", tone: "amber" } },
        focus: ["kvB", "wb", "screen", "life"],
        scene: (p) => { p.ents.kvB = kv("B", 10, { text: "rebuilt: prompt + 400 tokens", tone: "amber" });
          p.ents.screen = screen({ text: "complete, 400 tokens sent twice", tone: "amber" });
          p.flows = [ask(["in", "toB"], { label: "replay", backLabel: "tokens", rate: 0.3 })]; return p; },
      },
      {
        short: "Replay early", chapter: "solution", title: "Twelve tokens in, replay is a small stutter",
        body: ["The same replay when A dies after only <b>12 tokens</b>. B re-runs a short way, the user sees a barely visible <b>stutter</b>, and ends up with one coherent answer.", "This early, replay is usually the right answer."],
        changes: ["~ A dies after 12 tokens", "~ B's KV cache: rebuilt to token 12", "~ The screen: a small stutter"],
        metrics: { when: "after 12 tokens", seen: "12", cost: { v: "a re-run to token 12", tone: "green" } },
        focus: ["life", "kvA", "kvB", "screen"],
        scene: (p) => { p.ents.life = life(6, 2, true); p.ents.kvA = kv("A", 2, { text: "lost with A", tone: "red" }, true); p.ents.kvB = kv("B", 2, { text: "rebuilt quickly", tone: "green" });
          p.ents.screen = screen({ text: "a small stutter", tone: "green" }); return p; },
      },
      {
        short: "Fail fast", chapter: "tradeoff", title: "Or stop, and say so",
        body: ["Third policy: <b>fail fast</b> and tell the client. After 400 tokens the user gets an explicit error, and knows the answer is incomplete.", "A stream that just stops looks like the model refused or crashed, and the client cannot tell which. Whoever knows if a <b>partial answer</b> is dangerous should make this choice."],
        table: { head: ["After 400 tokens", "The user gets", "Cost"], rows: [["Silent retry", "the answer starting twice", "duplicate output"], ["Retry and replay", "one answer, start sent twice", "a full re-run"], ["Fail fast", "an explicit error", "no wasted compute"]] },
        metrics: { when: "after 400 tokens", seen: "400", cost: { v: "a visible error", tone: "amber" } },
        focus: ["screen", "router", "life", "wb"],
        scene: (p) => { p.ents.life = life(6, 54, true); p.ents.kvA = kv("A", 10, { text: "lost: prompt + 400 tokens", tone: "red" }, true);
          p.ents.wb = wb(false); p.ents.kvB = kv("B", 0); p.links.toB = L("router", "wb", { style: "off" });
          p.ents.screen = screen({ text: "error: answer incomplete", tone: "amber" });
          p.flows = [{ route: ["in"], reverse: true, kind: "bad", label: "error", rate: 0.3 }]; return p; },
      },
      {
        short: "Blast radius", chapter: "insight", title: "Every request on A dies together",
        body: ["A worker rarely holds just one request. Every request <b>in flight</b> on it dies with it, so the <b>blast radius</b> is everything it was holding.", "Pile traffic onto one worker to reuse its cache, and you pile up the risk too. The usual answer is a <b>cap</b> on how much of the traffic any one worker may hold."],
        callout: { kind: "idea", text: "Recovery is cheap before the first token and expensive after it. Retry hard while nothing has been sent; be careful and explicit once the stream has started." },
        changes: ["~ A's KV cache: many requests, all lost", "~ B's KV cache: only two"],
        metrics: { when: "holding many requests", seen: null, cost: { v: "every request on A", tone: "red" } },
        focus: ["wa", "kvA", "wb", "kvB"],
        scene: (p) => { p.ents.screen = screen(null); p.ents.life = life(6, 2, true);
          p.ents.kvA = kv("A", ["violet", "blue", "amber", "rose", "violet", "blue", "amber", "rose", null, null], { text: "every request lost", tone: "red" }, true);
          p.ents.wb = wb(true); p.ents.kvB = kv("B", ["teal", "green", null, null, null, null, null, null, null, null]);
          p.links.toB = L("router", "wb"); p.flows = [{ route: ["in", "toA"], kind: "req", rate: 0.6, fail: 0.92 }, ask(["in", "toB"], { backLabel: "tokens", rate: 0.3 })]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A request's <b>KV cache</b> lives in one GPU; when the worker dies, the state dies with it.", "Before the first token, a <b>retry</b> costs the user nothing, and it is the most common case.", "After tokens are sent, a <b>silent retry</b> shows the answer twice; <b>replay</b> is whole but slow.", "<b>Fail fast</b> is honest; a stream that just stops looks like a refusal or a crash.", "Every request on a worker dies together, so <b>cap</b> each worker's share."],
        metrics: { when: null, seen: null, cost: null },
        frame: "all",
        scene: (p) => { p.ents.wa = wa(false); p.ents.wb = wb(true);
          p.ents.kvA = kv("A", ["violet", "blue", "amber", "rose", null, null, null, null, null, null], { text: "capped", tone: "green" }); p.ents.kvB = kv("B", ["teal", "green", "amber", "violet", null, null, null, null, null, null], { text: "capped", tone: "green" });
          p.ents.life = life(6, 2, false); p.ents.screen = screen({ text: "the first words", tone: "muted" });
          p.flows = [ask(["in", "toA"], { label: "prompt", backLabel: "tokens", rate: 0.3 }), ask(["in", "toB"], { backLabel: "tokens", rate: 0.3 })]; return p; },
      },
    ],
  };
})();
