/* Walkthrough: what happens between your prompt and the answer. Next token, again.
   The scores are bars (height is the score), the text so far is a strip of tokens that grows one slice a round,
   and the context window is a tray of 80 squares of 100 tokens each. */
(window.WALKS = window.WALKS || {}).llm = (function () {
  const you = { type: "person", x: -9.2, y: 6.4, label: "You", tint: "sand" };
  const tok = { type: "block", x: -7.8, y: -0.7, label: "Tokeniser", glyph: "cut", tint: "amber", s: 0.85 };
  const model = { type: "model", x: 0, y: 0, s: 1.3, label: "The model", glyph: "AI", tint: "violet" };
  const sampler = { type: "block", x: 10.6, y: -5, label: "The sampler", glyph: "pick", tint: "orange", s: 0.85 };
  const tool = { type: "block", x: 14, y: 2, label: "A tool", glyph: "tool", tint: "blue", s: 0.8 };
  /* the three most likely next tokens as bars: the height is the score, out of 1 */
  const BX = [-1.4, 2.1, 5.6];
  const scores = (rows) => {
    const out = {};
    rows.forEach(([word, v, note, tone, state], i) => {
      out["B" + (i + 1)] = Object.assign({ type: "bar", x: BX[i], y: -7.1, s: 0.9, v, max: 1, h: 40, ghost: true, tint: i ? "slate" : "violet",
        label: word, tags: [{ text: v.toFixed(2) + (note ? ", " + note : ""), tone: tone || "muted" }] }, state ? { state } : {});
    });
    return out;
  };
  /* the text so far as a strip of tokens, left edge fixed, one slice per token */
  const tape = (words) => {
    const segs = words.map(([text, tint, state]) => Object.assign({ w: Math.max(3, text.length + 2), tint, text }, state ? { state } : {}));
    const len = segs.reduce((a, g) => a + g.w, 0) * 0.25;
    return { type: "timeline", x: 1.4 + len / 2, y: 7.1, s: 1, unit: 0.25, segs, tags: [{ text: "The reply so far", tone: "blue", dx: 40, dy: -20 }] };
  };
  const PROMPT = [["The", "sand"], ["capital", "sand"], ["of", "sand"], ["France", "sand"], ["is", "sand"]];
  const ctx = (used, text, tone) => ({ type: "cells", x: -3, y: 11, n: 80, cols: 10, cell: 3.5, s: 1,
    fill: Array.from({ length: 80 }, (_, i) => (i < Math.floor(used / 100) ? (i < 3 ? { t: "red", state: "bad" } : "slate") : null)),
    label: "Context window: 8,000 tokens", tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const step = (rows, words, extra) => { const s = {
    ents: Object.assign({ you, tok, model, sampler, tape: tape(words), ctx: ctx(0, "the prompt + the reply so far", "muted") }, rows ? scores(rows) : {}),
    links: { u: L("you", "tok", { via: [["you", "tok"]] }), t: L("tok", "model"), m: L("model", "sampler", { via: [["model", "sampler"]] }), s: L("sampler", "tape", { via: [["sampler", "tape"]] }), b: L("tape", "model", { style: "dashed", via: [["model", "tape"]], label: "back in, next round", labelAt: 0.3 }), c: L("ctx", "model", { style: "dashed", heads: "none" }) },
    flows: [{ route: ["t", "m"], rate: 0.5, speed: 80 }, { route: ["s"], rate: 0.5, kind: "write" }, { route: ["b"], rate: 0.5, kind: "ping" }],
  }; if (extra) extra(s); return s; };
  const NEXT = [["comma", 0.41], ["full stop", 0.33], ["and", 0.09]];
  return {
    title: "Next token, again",
    summary: "A language model does one thing: given the text so far, it scores every possible next piece. Watch one word get picked, stamped, and fed back in, then see where tools, the window and the dial fit.",
    plain: "a language model does one thing: given the words so far, it gives every possible next piece of text a score, and one is picked. That piece is added to the text and the whole thing runs again. A reply is that one step, repeated. This walk shows the step, the dial that makes it creative or careful, how a tool call is just another kind of text, and what the window it reads from can and cannot hold.",
    reallife: "Predictive text on a phone, taken seriously. It suggests the next word from everything typed so far; tap one, and it suggests again. A whole message is tapping the suggestions, one at a time, with the suggestions getting cleverer the more of the message they can see.",
    startby: "Press Next to watch the next token get scored, picked, stamped and fed back in. Arrow keys work too.",
    terms: [
      ["token", "a piece of text about four letters long, the unit the model reads and writes"],
      ["tokeniser", "the part that chops your text into tokens before the model sees it"],
      ["sampler", "the part that picks one token from the model's scores; the dial on it sets how adventurous the pick is"],
      ["temperature", "the dial on the sampler: low always takes the top choice, high picks lower ones more often"],
      ["context window", "the fixed amount of text the model can be handed at once; the prompt and the reply so far must fit"],
      ["tool call", "the model writing a request for a function to be run, in a shape your code recognises and acts on"],
      ["tool result", "what your code sends back into the model's context after running the tool"],
      ["get_weather", "an example tool that returns the current weather for a city"],
    ],
    metrics: [{ k: "sofar", label: "The reply so far" }, { k: "top", label: "Top choice" }, { k: "window", label: "Window used" }],
    legend: [{ kind: "req", label: "tokens going in" }, { kind: "write", label: "a token stamped" }, { kind: "ping", label: "fed back in" }, { kind: "msg", label: "a tool call" }],
    goals: [
      { text: "The one step: score every next token, pick one, repeat", step: 3 },
      { text: "What the temperature dial changes", step: 4 },
      { text: "A tool call is just text in a recognised shape", step: 5 },
      { text: "What the context window holds and when it runs out", step: 6 },
    ],
    steps: [
      {
        short: "Chop", chapter: "technique", title: "Your words become tokens",
        body: ["You type <em>The capital of France is</em>. The tokeniser chops it into pieces about four letters long. Common words are one token; rare words are several. Every word here is common, so five words make five tokens.", "The model never sees letters. It sees a list of token numbers."],
        callout: { kind: "idea", text: "Everything the model does, it does to tokens. That is why it counts letters badly and why bills are in tokens." },
        metrics: { sofar: "The capital of France is", top: null, window: "5 of 8,000" },
        focus: ["you", "tok", "tape"],
        scene: step(null, PROMPT, (s) => { s.flows = [{ route: ["u"], rate: 0.5 }, { route: ["t"], rate: 0.5 }]; }),
      },
      {
        short: "Score", chapter: "technique", title: "Every possible next token gets a score",
        body: ["The model reads all five tokens and gives a score to every token it knows, tens of thousands of them. <em>Paris</em> 0.82, <em>the</em> 0.06, <em>a</em> 0.04, and a long tail.", "It has not chosen anything. It has only said how likely each next piece is."],
        table: { head: ["Next token", "Score"], rows: [["Paris", "0.82"], ["the", "0.06"], ["a", "0.04"], ["about 50,000 more", "a long tail"]] },
        changes: ["+ A score for every token in the vocabulary"],
        metrics: { sofar: "The capital of France is", top: "Paris 0.82", window: "5 of 8,000" },
        focus: ["model", "B1", "B2", "B3"],
        scene: step([["Paris", 0.82], ["the", 0.06], ["a", 0.04]], PROMPT, (s) => { const b = Object.assign({}, s.links.b); delete b.label; s.links.b = b; s.flows = [{ route: ["t", "m"], rate: 0.5, speed: 80 }]; }),
      },
      {
        short: "Pick", chapter: "technique", title: "Pick one, stamp it, go again",
        body: ["The sampler picks one token from the scores, usually the top one. <em>Paris</em> is stamped onto the reply. Now the text is six tokens long, and the whole thing runs again on all six. This time the scores are closer: a comma 0.41, a full stop 0.33, <em>and</em> 0.09.", "A reply of two hundred words is this step two hundred and something times. The model never plans the sentence; it only ever picks the next piece."],
        table: { head: ["Next token", "Score"], rows: [["comma", "0.41"], ["full stop", "0.33"], ["and", "0.09"]] },
        changes: ["+ Paris, stamped", "~ Six tokens go back in"],
        metrics: { sofar: "The capital of France is Paris", top: ", 0.41", window: "6 of 8,000" },
        focus: ["sampler", "tape", "B1", "B2"],
        scene: step(NEXT, PROMPT.concat([["Paris", "amber", "lit"]])),
      },
      {
        short: "The dial", chapter: "tradeoff", title: "The dial: careful or adventurous",
        body: ["Turn the sampler's temperature down to zero and it always takes the top choice: the same reply every time, safe and a little dull. Turn it up and lower-scored tokens win more often: more variety, more surprises, more mistakes. Turned up here, it passes over the comma at 0.41 and picks <em>and</em> at 0.09.", "Facts and code want it low. Brainstorming wants it higher."],
        callout: { kind: "tip", text: "If an agent gives you a different answer every run, the dial is one reason. For anything you need to repeat exactly, turn it down." },
        changes: ["~ Temperature raised", "~ and picked over the comma"],
        metrics: { sofar: "The capital of France is Paris and", top: ", 0.41, not picked", window: "7 of 8,000" },
        focus: ["sampler", "B1", "B3", "tape"],
        scene: step([["comma", 0.41, "top choice", "muted"], ["full stop", 0.33], ["and", 0.09, "picked", "amber", "lit"]], PROMPT.concat([["Paris", "blue"], ["and", "amber", "lit"]]),
          (s) => { s.ents.sampler = Object.assign({}, sampler, { state: "lit", tags: [{ text: "temperature: high", tone: "amber" }] }); }),
      },
      {
        short: "A tool", chapter: "technique", title: "A tool call is text in a recognised shape",
        body: ["Ask <em>what is the weather in Paris?</em> The model cannot look anything up. But it has been shown the shape of a tool request, so the most likely next tokens are <code>get_weather(city=\"Paris\")</code>.", "Your code recognises that shape, runs the function, and puts the result back into the text. The model then continues as if it had always known."],
        changes: ["+ A tool request written as tokens", "+ The result fed back in as more text"],
        metrics: { sofar: "get_weather(city=\"Paris\")", top: "→ run it", window: "40 of 8,000" },
        focus: ["tool", "tape", "model", "B1"],
        scene: step([["get_weather(", 0.62], ["I don't know", 0.11], ["It is", 0.08]], [["get_weather(", "blue"], ["city=", "blue"], ["\"Paris\")", "amber", "lit"]],
          (s) => { s.ents.tool = tool; s.links.k = L("tape", "tool", { style: "dashed" }); s.links.r = L("tool", "model", { style: "dashed", via: [["model", "tool"]], label: "14°C, cloud", labelAt: 0.3 }); s.flows = [{ route: ["k"], kind: "msg", rate: 0.4 }, { route: ["r"], kind: "res", rate: 0.4 }]; }),
      },
      {
        short: "The window", chapter: "problem", title: "The window: everything must fit",
        body: ["The model can only read a fixed number of tokens at once: the prompt, every document you pasted, every tool result, and the reply so far. That is the context window.", "Paste a long report and a long conversation and the window fills. Then the oldest tokens fall off the front, and the model forgets what you said first."],
        callout: { kind: "warn", text: "Nothing outside the window exists to the model. Memory, documents and history only count if they are inside it right now." },
        changes: ["~ A long document pasted in", "~ Window nearly full"],
        metrics: { sofar: "...", top: null, window: { v: "7,900 of 8,000", tone: "red" } },
        focus: ["ctx", "model"],
        scene: step(null, [["...", "slate"]], (s) => { s.ents.ctx = ctx(7900, "7,900 of 8,000: the start is about to fall off", "red"); s.ents.model = Object.assign({}, model, { state: "hot" }); s.flows = [{ route: ["c"], rate: 0.6, kind: "heavy" }]; }),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Text becomes <b>tokens</b>; the model only ever sees tokens.", "One step: <b>score every next token, pick one, stamp it, feed it back</b>. A reply is that step repeated.", "The <b>temperature</b> dial trades sameness for variety.", "A <b>tool call</b> is tokens in a shape your code recognises.", "Everything must fit in the <b>context window</b>; outside it, nothing exists."],
        callout: { kind: "next", text: "The rest of this lab opens each piece up: shapes, tokens, embeddings, attention, the block, generation, tool calls, the cache, quantisation and batching." },
        metrics: { sofar: "The capital of France is Paris, which is the largest", top: null, window: "11 of 8,000" },
        frame: "all",
        scene: step([["comma", 0.41, "picked", "amber", "lit"], ["full stop", 0.33], ["and", 0.09]], [["...", "slate"], ["Paris", "blue"], [",", "blue"], ["which", "blue"], ["is", "blue"], ["the", "blue"], ["largest", "amber", "lit"]],
          (s) => { s.flows = [{ route: ["t", "m"], rate: 0.4, speed: 80 }, { route: ["s"], rate: 0.4, kind: "write" }, { route: ["b"], rate: 0.4, kind: "ping" }]; }),
      },
    ],
  };
})();
