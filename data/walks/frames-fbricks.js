/* Walkthrough on The five bricks tab: every piece is a Runnable with the same sockets, the pipe
   snaps them together, and the five bricks differ only in what they do to the data. A strip under
   the main line shows the data's shape on each link; the walk ends on the RAG chain and on what
   happens to the question when the Passthrough brick is left out. */
(window.WALKS = window.WALKS || {})["frames-fbricks"] = (function () {
  /* the main line runs along x; side branches sit upstream of it */
  const B = (x, y, label, glyph, tint, extra) => Object.assign({ type: "block", x, y, label, glyph, tint, s: 1.1 }, extra || {});
  const pr = B(-2, 0, "Prompt", "text", "blue");
  const mo = { type: "model", x: 4, y: 0, glyph: "AI", label: "Model", tint: "violet", s: 1.25 };
  const pa = B(10, 0, "Parser", "parse", "blue");
  const lam = B(16, 0, "Your function", "code", "orange");
  const out = { type: "doc", x: 16, y: 0, lines: 3, label: "Output", tint: "paper", s: 1.1 };
  const mid = { type: "doc", x: -8, y: 0, lines: 3, label: "Input: a topic", tint: "paper", s: 1.1 };
  const inp = { type: "doc", x: -22, y: 0, lines: 3, label: "topic: AI agents", tint: "paper", s: 1.1 };
  const u = B(-15, -7, "tweet_chain", "post", "violet");
  const d = B(-15, 7, "linkedin_chain", "post", "violet");
  const br = B(-15, 0, "RunnableBranch", "if", "amber");
  const seg = (text, tint) => ({ w: 6, tint, text });
  const SHAPES = [seg("dict", "slate"), seg("prompt text", "blue"), seg("message", "violet"), seg("plain text", "green")];
  const strip = { type: "timeline", x: 4, y: 8, unit: 1, s: 1, segs: SHAPES, label: "The data's shape on each link" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const rail = () => ({ r0: L("mid", "pr"), r1: L("pr", "mo"), r2: L("mo", "pa"), r3: L("pa", "end") });
  const fork = () => ({ a: L("inp", "u"), b: L("inp", "d"), c: L("u", "mid"), e: L("d", "mid") });
  const clean = (s) => { for (const k in s.ents) { delete s.ents[k].state; delete s.ents[k].tags; } s.flows = []; return s; };
  return {
    title: "Five bricks, one socket",
    summary: "Every LangChain piece wears the same socket, so any brick snaps onto any other with a pipe. Follow the data through each of the five bricks, watch its shape change, then build the RAG chain and see what happens when the question is not carried along.",
    plain: "LangChain wraps every piece, a prompt, a model, a parser or a plain function, as a Runnable with the same three sockets. The pipe feeds one brick's output into the next brick's input. There are five bricks worth knowing, and they differ in exactly one thing: what they do to the data passing through.",
    reallife: "A train set where every carriage has the same coupling. A goods wagon, a tanker, a junction that splits the line and a carriage that just carries passengers through unchanged all clip together, so you can build any train you like.",
    startby: "Press Next to meet the shared socket, then follow one value down the line. Watch the strip under the line: it names the data's shape on every link. Arrow keys work too.",
    terms: [
      ["LangChain", "the library of building blocks for language-model apps"],
      ["Runnable", "any piece wrapped so it has the three shared sockets"],
      ["brick", "here, one Runnable you can snap into a chain"],
      ["socket", "a way to call a brick; every brick has the same ones"],
      ["invoke", "the socket for one input"],
      ["batch", "the socket for a list of inputs at once"],
      ["stream", "the socket that returns the reply piece by piece as it is written"],
      ["async", "versions that let your program get on with other work while it waits"],
      ["pipe", "the | symbol: feed the left brick's output into the right brick's input"],
      ["LCEL", "LangChain Expression Language: a chain of bricks joined with pipes"],
      ["prompt", "the brick that turns your input into the text sent to the model"],
      ["model", "the language model: it reads the prompt and writes a reply"],
      ["parser", "the brick that strips the model's message back to plain text"],
      ["function", "a few lines of your own code that take an input and return an output"],
      ["Python", "a popular programming language"],
      ["RunnableSequence", "the brick the pipe builds: each brick's output is the next brick's input"],
      ["RunnableParallel", "one input in, every branch run at once, a labelled bundle out"],
      ["RunnablePassthrough", "the brick that hands its input straight out, unchanged"],
      ["Passthrough", "short for RunnablePassthrough"],
      ["RunnableLambda", "the brick that turns any plain function into a Runnable"],
      ["RunnableBranch", "a fork: the first matching condition picks the path, the last entry is the default"],
      ["dict", "a set of named values, such as topic: machine learning"],
      ["prompt text", "the finished words sent to the model"],
      ["message", "the model's reply wrapped as an object: words plus hidden labels"],
      ["AIMessage", "the message object a model hands back"],
      ["plain text", "just the words, with no wrapping"],
      ["shape", "the form the data takes on a link: dict, text, message or bundle"],
      ["branch", "one of the paths inside a Parallel or a Branch"],
      ["bundle", "the dict a Parallel returns, with one named value per branch"],
      ["key", "the name a value is filed under in a bundle"],
      ["tweet_chain", "the example branch that writes a short social post"],
      ["linkedin_chain", "the example branch that writes a longer professional post"],
      ["count_words", "the example function: returns the text and its word_count"],
      ["word_count", "how many words the text has"],
      ["condition", "a yes-or-no test, such as: more than 200 words?"],
      ["default", "the last entry in a Branch, taken when no condition matches"],
      ["summarize", "the branch that shortens a long text"],
      ["RAG", "retrieval-augmented generation: fetch relevant documents, then answer from them"],
      ["retriever", "the brick that fetches documents relevant to the question"],
      ["format_docs", "the step that joins the fetched documents into one block of context"],
      ["context", "the fetched evidence placed in the prompt"],
      ["question", "the user's original question, carried to the prompt"],
      ["rag_prompt", "the prompt with two slots: context and question"],
      ["slot", "a gap in a prompt that a named value fills"],
      ["prompt slot", "one named gap in the prompt, such as context or question"],
      ["chain", "bricks joined end to end"],
      ["AI", "artificial intelligence: here, software built around a language model"],
    ],
    metrics: [{ k: "bricks", label: "Bricks met" }],
    legend: [{ kind: "req", label: "the data, moving down the chain" }, { kind: "bad", label: "a value that never arrives" }],
    goals: [
      { text: "Name the three sockets every brick shares", step: 1 },
      { text: "Follow one value through prompt, model and parser", step: 2 },
      { text: "Tell Parallel, Passthrough, Lambda and Branch apart", step: 6 },
      { text: "Build the RAG chain and keep the question", step: 8 },
    ],
    steps: [
      {
        short: "Sockets",
        chapter: "concept",
        title: "Every brick wears the same socket",
        body: ["LangChain wraps every piece as a <b>Runnable</b>: a prompt, a model, a parser, even a plain function.", "Every Runnable has the same three sockets, so any brick snaps onto any other. The <b>pipe</b> | feeds the left brick's output into the right one's input."],
        table: { head: ["Socket", "What it takes"], rows: [["invoke", "one input"], ["batch", "a list of inputs at once"], ["stream", "the reply, piece by piece as it is written"], ["async", "free versions that let your program do other work while it waits"]] },
        callout: { kind: "idea", text: "A chain of pipes is called LCEL. The five bricks differ in one thing only: what they do to the data." },
        metrics: { bricks: 0 },
        scene: { ents: { pr, mo, pa, end: lam }, links: { r1: L("pr", "mo", { label: "|" }), r2: L("mo", "pa", { label: "|" }), r3: L("pa", "end", { label: "|" }) }, flows: [] },
      },
      {
        short: "Sequence",
        chapter: "how",
        title: "RunnableSequence: one value in flight",
        body: ["prompt | model | parser builds a <b>RunnableSequence</b>. Each brick's output is the next brick's input.", "Watch the <b>shape</b> change: a dict becomes prompt text, the model wraps its reply in a message, and the parser strips it to plain text. Only one value is ever in flight."],
        table: { head: ["Stage", "Data", "Shape"], rows: [["Input", "topic: machine learning", "dict"], ["Prompt", "Tell me a joke about machine learning.", "prompt text"], ["Model", "AIMessage: Why did the neural network break up with the dataset?", "message"], ["Parser", "Why did the neural network break up with the dataset?", "plain text"]] },
        changes: ["+ The strip names the shape on each link"],
        metrics: { bricks: 1 },
        scene: (s) => {
          s.ents.mid = mid; s.ents.end = out; s.ents.strip = strip; s.links = rail();
          s.flows = [{ route: ["r0", "r1", "r2", "r3"], kind: "req", rate: 0.2, speed: 34, max: 1 }];
          return s;
        },
      },
      {
        short: "Parallel",
        chapter: "technique",
        title: "RunnableParallel: one in, a bundle out",
        body: ["<b>RunnableParallel</b> hands the <b>same input</b> to every branch, and the branches run at the same time.", "The topic AI agents goes to tweet_chain and linkedin_chain at once. Out comes a <b>bundle</b> keyed by the names you gave: tweet and linkedin."],
        table: { head: ["Key", "Value"], rows: [["input", "topic: AI agents"], ["tweet", "AI agents just automated my job"], ["linkedin", "Three ways AI agents change delivery: 1)…"]] },
        focus: ["inp", "u", "d", "mid"],
        metrics: { bricks: 2 },
        scene: (s) => {
          clean(s); s.ents.inp = inp; s.ents.u = u; s.ents.d = d;
          s.ents.mid = Object.assign({}, mid, { label: "Bundle: tweet, linkedin" });
          s.links = fork();
          s.flows = [{ route: ["a", "c"], kind: "req", rate: 0.3, speed: 30 }, { route: ["b", "e"], kind: "req", rate: 0.3, speed: 30 }];
          return s;
        },
      },
      {
        short: "Passthrough",
        chapter: "technique",
        title: "RunnablePassthrough: nothing, on purpose",
        body: ["<b>RunnablePassthrough</b> hands its input straight out, unchanged. On its own it looks pointless.", "Inside a Parallel it keeps the <b>original</b> next to something computed from it, so the input survives instead of being thrown away."],
        table: { head: ["Key", "Value"], rows: [["input", "topic: AI"], ["original", "topic: AI, unchanged"], ["joke", "Why did the AI cross the road?"]] },
        focus: ["inp", "u", "d", "mid"],
        metrics: { bricks: 3 },
        scene: (s) => {
          clean(s);
          s.ents.inp.label = "topic: AI";
          s.ents.u = B(-15, -7, "prompt | model | parser", "joke", "blue");
          s.ents.d = B(-15, 7, "RunnablePassthrough", "same", "paper", { state: "hot" });
          s.ents.mid.label = "Bundle: original, joke";
          s.flows = [{ route: ["a", "c"], kind: "req", rate: 0.3, speed: 30 }, { route: ["b", "e"], kind: "req", rate: 0.3, speed: 30 }];
          return s;
        },
      },
      {
        short: "Lambda",
        chapter: "technique",
        title: "RunnableLambda: your own code as a brick",
        body: ["Wrap any plain function in <b>RunnableLambda</b> and it gains the same sockets as everything else.", "count_words snaps on after the parser and returns the text with a <b>word_count</b> of 7. Your own logic fits the pipe exactly where you need it."],
        table: { head: ["Stage", "Data"], rows: [["From the parser", "Why did the neural network break up"], ["count_words", "your plain Python function runs"], ["Output", "the text, plus word_count: 7"]] },
        focus: ["mo", "pa", "end"],
        metrics: { bricks: 4 },
        scene: (s) => {
          clean(s); s.ents.mid.label = "Input: a topic";
          s.ents.end = Object.assign({}, lam, { label: "RunnableLambda", state: "hot", tags: [{ text: "word_count: 7", tone: "green" }] });
          s.links = rail();
          s.flows = [{ route: ["r0", "r1", "r2", "r3"], kind: "req", rate: 0.2, speed: 34, max: 1 }];
          return s;
        },
      },
      {
        short: "Branch",
        chapter: "technique",
        title: "RunnableBranch: the data picks the path",
        body: ["<b>RunnableBranch</b> checks each condition in order. The <b>first match wins</b>, and the last entry is the default.", "A 350-word essay is over 200 words, so it gets summarised. A 40-word note matches nothing and falls through to the <b>default</b>, a Passthrough, unchanged."],
        pair: [{ title: "350-word essay", text: "Over 200 words: summarised into three sentences on computing history.", tone: "green" }, { title: "40-word note", text: "No match: the default passes it through unchanged." }],
        focus: ["inp", "br", "u", "d", "mid"],
        metrics: { bricks: 5 },
        scene: (s) => {
          clean(s);
          s.ents.inp.label = "Some text";
          s.ents.br = Object.assign({}, br, { state: "hot" });
          s.ents.u = B(-15, -7, "summarize", "sum", "teal", { tags: [{ text: "if over 200 words", tone: "amber" }] });
          s.ents.d = B(-15, 7, "default: Passthrough", "same", "paper");
          s.ents.mid.label = "Output";
          s.links = { a: L("inp", "br"), f: L("br", "u"), g: L("br", "d"), c: L("u", "mid"), e: L("d", "mid") };
          s.flows = [{ route: ["a", "f", "c"], kind: "req", label: "350 words", rate: 0.2, speed: 30 }, { route: ["a", "g", "e"], kind: "req", label: "40 words", rate: 0.2, speed: 22 }];
          return s;
        },
      },
      {
        short: "RAG chain",
        chapter: "solution",
        title: "The RAG chain, brick by brick",
        body: ["A <b>RAG</b> answer needs two things at the prompt: the fetched <b>context</b> and the user's original <b>question</b>.", "A Parallel runs retriever | format_docs for the context and a Passthrough for the question. The bundle fills both slots, and the model answers <b>Paris</b>."],
        table: { head: ["Prompt slot", "Filled with"], rows: [["Context", "Paris is the capital of France. It sits on the Seine…"], ["Question", "What is France's capital?"], ["Answer", "Paris"]] },
        changes: ["+ Two branches feed one prompt", "~ The first link now carries a bundle"],
        scene: (s) => {
          clean(s); delete s.ents.br;
          s.ents.inp.label = "The question";
          s.ents.u = B(-15, -7, "retriever | format_docs", "find", "teal");
          s.ents.d = B(-15, 7, "RunnablePassthrough", "same", "paper");
          s.ents.mid = { type: "cells", x: -8, y: 0, n: 2, cols: 2, fill: ["teal", "blue"], label: "Bundle: context, question", s: 1.3 };
          s.ents.pr.label = "rag_prompt";
          s.ents.end = Object.assign({}, out, { label: "Answer", tags: [{ text: "Paris", tone: "green" }] });
          s.ents.strip.segs = [seg("bundle", "teal")].concat(SHAPES.slice(1));
          s.links = Object.assign(fork(), rail());
          s.flows = [{ route: ["a", "c", "r0", "r1", "r2", "r3"], kind: "req", rate: 0.2, speed: 36 }, { route: ["b", "e"], kind: "req", rate: 0.2, speed: 22 }];
          return s;
        },
      },
      {
        short: "Lost question",
        chapter: "problem",
        title: "Drop the Passthrough, lose the question",
        body: ["Remove the <b>Passthrough</b> and only context comes out of the Parallel. The prompt's question slot has <b>nothing</b> to fill it.", "The model gets three books and no question. Retrieval consumes the input and returns documents, so the original must be carried forward on purpose."],
        pair: [{ title: "No Passthrough", text: "Context but no question: three books and no question.", tone: "red" }, { title: "No context", text: "A question with no evidence: the model answers from memory.", tone: "red" }],
        focus: ["inp", "u", "mid", "pr"],
        scene: (s) => {
          clean(s); delete s.ents.d; delete s.links.b; delete s.links.e;
          s.ents.mid.fill = ["teal", { t: "red", state: "bad" }];
          s.ents.mid.tags = [{ text: "question: empty", tone: "red" }];
          s.ents.end.tags = [{ text: "no question to answer", tone: "red" }];
          s.ents.strip.segs = [seg("half a bundle", "red")].concat(SHAPES.slice(1));
          s.flows = [{ route: ["a", "c", "r0"], kind: "req", rate: 0.25, speed: 32 }];
          return s;
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        body: ["Five bricks, one socket, and one brick that does nothing on purpose."],
        recap: [
          "Every brick is a <b>Runnable</b> with the same sockets: invoke, batch and stream.",
          "<b>Sequence</b> passes one value down the pipe; <b>Parallel</b> sends one input to many branches and returns a bundle.",
          "<b>Passthrough</b> keeps the input; <b>Lambda</b> turns any function into a brick; <b>Branch</b> lets the data pick the path.",
          "The RAG chain needs a Passthrough, or the question is lost on the way to the prompt.",
        ],
        scene: (s) => {
          clean(s);
          s.ents.d = B(-15, 7, "RunnablePassthrough", "same", "paper");
          s.links.b = L("inp", "d"); s.links.e = L("d", "mid");
          s.ents.mid.fill = ["teal", "blue"];
          s.ents.end.tags = [{ text: "Paris", tone: "green" }];
          s.ents.strip.segs = [seg("bundle", "teal")].concat(SHAPES.slice(1));
          return s;
        },
        frame: "all",
      },
    ],
  };
})();
