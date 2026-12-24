# Learning Guide

A static learning guide for Technical Lead & AI Engineer topics, covering 304 topics. No build step, no dependencies, no external requests, just serve the folder.

Each topic is broken down into:
- 🧠 Technical answer
- 💡 In layman's terms
- 🛠 Practical use cases
- 🎯 Follow-up checks
- ⚠ Red flags
- 📌 One-line memory aid

## Difficulty and colour

Every topic carries a `difficulty` of **Low** (recall/definition), **Medium**
(mechanics or comparison), **High** (production design and judgement) or
**Complex** (multi-system trade-offs under ambiguity). Filter by level from
the toolbar, or click a level in the Q&A bank to drill straight into it.
Each badge shows its label as text, so the level never depends on colour
alone; all eight badge colours clear WCAG AA contrast in both themes.

The 43 categories are coloured by **domain family** (Cloud & Infrastructure,
Architecture & Platform, AI & LLM, Agents & MCP, Security & Governance,
Leadership & Business, Reliability & Ops, Data, RAG & Retrieval) rather than
one hue each, 41 hues are not visually distinguishable, 9 are, and the
colour then carries meaning. Tiles remain sorted alphabetically. Each category also carries an
optical illusion chosen for the idea it teaches (the Kanizsa triangle for
retrieval-augmented generation, because the triangle you see is not drawn),
drawn inline in the family colour on its tile in the Q&A bank; open the
category and the browse view shows it large with the one line that says why
it fits.

## Files

```
index.html        The home page: top bar, hero and the three tracks of lab cards
qa.html           The Q&A bank: the 304 topics, with the difficulty and
                  category tiles, browse view, search, quiz and flashcards
assets/styles.css Styling for both pages (light/dark theme, aurora backdrop,
                  tiles, print)
assets/fonts/     Self-hosted Inter and Newsreader subsets (woff2, 352 KB)
assets/favicon.svg An inline SVG favicon (the node-graph mark, brand teal),
                  with favicon.png and apple-touch-icon.png fallbacks;
                  linked from every page, no external request
cloud.html        Cloud lab: request journey, OSI (including what the data
                  physically is at each layer, from data to segment, packet,
                  frame and bits), landing zone (VPC tiers, proxies, private
                  link, CIDR, security groups and policy evaluation), VPC
                  design (how many, public vs private, subnet sizing,
                  component advice), network simulator, NGINX, IAM, SAP-C02
                  cheatsheet, pillars, DR simulator, translator
hotseat.html      The hot seat: the questions AI engineering and
                  forward-deployed engineer panels actually ask, by theme,
                  each with what the panel is testing, a strong answer in
                  plain and technical terms, the weak pattern and the
                  follow-up; an answer grader, an operable RAG pipeline, a
                  cut-the-bill cost meter, a cheaper-better-safer-faster
                  sorter, a model-migration stepper and the drill
devops.html       DevOps lab: from release night to a change that ships itself
                  (release night against one change at a time, true or a myth,
                  name the part, twelve tool names and eight jobs, push a
                  change and watch the pipeline, spend the pipeline's ten
                  minutes, read the pipeline file, ship a version four ways,
                  which way would you ship this, edit the file and read the
                  plan, somebody clicked in production, a description or a
                  list of steps, the four numbers, which evidence answers it,
                  three isometric walkthroughs) and the scenario drill
k8s.html          Kubernetes lab: from one Docker server to a fleet that runs
                  itself (what breaks at 2am, name the part, container or
                  virtual machine, which line of the recipe, match the job to
                  the part, size the cluster, read the file, the rolling
                  update dial, does this need Kubernetes, the bill three ways,
                  read the symptom, three isometric walkthroughs) and the
                  scenario drill
atlas.html        Three-cloud atlas: every AWS, Google Cloud and Azure
                  service (802 as of December 2026) mapped onto 175
                  cross-cloud jobs, each with the three names, plain-English
                  job, pros and cons per provider, when to pick which, and
                  the cross-cloud trap; a home-cloud translator, the full
                  per-provider catalogue with status and former names, a
                  depth map counted live from the catalogue, a build-a-stack
                  composer that swaps clouds in place, a change log of
                  362 launches, renames and retirements since 2024, and a
                  look-alikes tab: 27 within-cloud pairs that overlap on a job
                  (Pub/Sub against Eventarc, SQS against SNS, Service Bus
                  against Event Grid), each with the question that decides,
                  pick-when for both and the trap, tagged on every name in
                  the atlas and the catalogue, plus a decider steered by
                  situation dials, a sorting office that draws the messaging
                  shape across the three clouds, and two drills
data/services.json The atlas data: families, rows, the three catalogues,
                  the change log, the look-alike pairs and the acronym
                  dictionary, plain JSON
agentcore.html    AgentCore lab: running agents in production, covering
                  runtime, identity, gateway, memory, observability
                  (traces, the three signals and OpenTelemetry plumbing),
                  evaluation and multi-agent patterns
agentbuild.html   Agents-building-agents lab: spec-driven development with a
                  coding agent, the ADK loop, and the Managed Agents API
adk.html          ADK lab: agents, tools and tool schemas, session state,
                  callbacks and plugins, orchestration and delegation,
                  grounding and MCP, the Agent Sandbox, skills, deployment
frames.html       Agent-frameworks lab: eight ways to build an agent,
                  starting from one support ticket (LangGraph's drawn graph with
                  checkpoints and resume, CrewAI's cast of roles,
                  Strands' model-driven loop, ADK's kit, the Hermes-style
                  self-editor, Smolagents' code-as-action, AG2/AutoGen's
                  group chat, GenKit's typed flows), which frame for which
                  job including no framework at all, and the Lang family untangled
                  (LangChain, LangGraph, LangSmith, Langflow, Langfuse)
                  by layer and vendor, and the Runnables and LCEL
                  bricks (Sequence, Parallel, Passthrough, Lambda,
                  Branch) that make LangChain compose
aieval.html       AI evaluation lab: how to know an AI answer is wrong
                  (would you have sent this answer, which kind of wrong,
                  hold the answer against the source, five checkers and
                  twelve answers, how many should a person read, vague
                  against specific rubrics, build a rubric, one test case
                  through DeepEval's faithfulness metric, G-Eval with your
                  own criteria, what a test run costs, which metric answers
                  this, attack night, from attack to test, two isometric
                  walkthroughs) and the scenario drill
evals.html        Evaluation lab, why testing breaks on generative systems,
                  metrics and autoraters, rubrics, trajectories and golden
                  paths, offline vs online, the managed platform, ADK
                  build-time evals, hill climbing, unit economics, upgrades
metrics.html      Metrics lab: which number to trust when a miss costs more
                  than a false alarm. Sample size and the honest band, the
                  triage map (something happened, look here), precision and
                  recall with the F1 trap, the ranked list and the operating
                  point, MAE against the quadratic penalty, stability and the
                  boilerplate detector, the retrieval ceiling, deterministic
                  gates and the deadband, judging the judge, drift, fairness
                  by slice, and the toolbox of off-the-shelf eval frameworks,
                  including a judge-scored build gate you can make flaky and
                  then cure
gemini.html       Gemini Enterprise lab, architecture and provisioning, the
                  identity decision, Workforce Identity Federation, networking,
                  data stores and connectors, agents, Model Armor, search
                  quality and tuning, governance, change management
govern.html       Govern & secure lab, the agent gateway on both sides, the
                  policy chain, private egress, agent identity, delegated
                  access, the threat landscape, the red-team week, boundaries and controls,
                  perimeters, the registry, tracing and audit
ai.html           AI lab: from hand-written rules to machines that write
                  (where does it sit in the family, which worker is inside,
                  run the returns desk from a rulebook, count the situations
                  nobody wrote a rule for, three ways to find the van's route,
                  play a machine that looks ahead, your guess against a line
                  learned from the logbook, which kind of learning is this, a
                  writer that has read ten sentences, true or a myth, should
                  this be AI at all, the learner copies the clerk, how sure
                  must it be before it acts alone, two isometric walkthroughs)
                  and the scenario drill
ml.html           Machine learning lab: from a logbook of past orders to a
                  prediction you can trust (write the rule yourself then let
                  the logbook write it, true or a myth, what kind of answer
                  is being asked for, pick the columns and find the one that
                  cheats, clean the logbook, turn the courier's name into
                  numbers, put the columns on one scale, peek at the test
                  pile and watch the score lie, beat the laziest answer
                  first, one split or five turns each, set the warning line
                  by what mistakes cost, more data or better columns, twelve
                  weeks after launch, is machine learning the right tool,
                  two isometric walkthroughs) and the scenario drill
dl.html           Deep learning lab: layers that learn their own features
                  (a photo will not fit in a table, nudge the photo two
                  squares, true or a myth, one neuron cannot spot an edge,
                  take the bend out and the stack collapses, four bends one
                  input, pass the blame back by hand, a tall line loses the
                  message, slide a filter across the photo, pooling, count
                  the dials, read a review one word at a time, dropout and
                  the shortcut it breaks, make more photos out of the ones
                  you have, which kind of network for which job, two
                  isometric walkthroughs) and the scenario drill
gpu.html          GPU lab. The layer everything else sits on: why a GPU is
                  shaped differently from a CPU, threads/warps/SMs and warp
                  divergence, the five-rung memory ladder, the roofline model
                  and arithmetic intensity, coalescing, tiling, tensor cores
                  and number formats, operator fusion and FlashAttention,
                  and Triton vs torch.compile (with graph breaks)
train.html        Training lab: watch a model learn, live in the page. The
                  loop (guess, measure, nudge), the learning rate's four
                  personalities, a real network training on blobs / rings /
                  XOR / spiral with the boundary forming, the overfitting
                  U-curve, early stopping as a game, why batching is a
                  hardware decision, and adapting a foundation model: prompt
                  vs RAG vs fine-tuning, LoRA arithmetic on a 7B shape, and
                  catastrophic forgetting live, with the replay fix,
                  and distillation, bottling the teacher into a student
                  a fifth its size
classic.html      Classical ML lab: four little machines that still run the
                  world. Three kinds of learning, nearest neighbours with a
                  poisoned memory, a decision tree you build and destabilise,
                  k-means as food trucks with a genuine local-optimum trap,
                  the perceptron to margin to logistic confidence, PCA as a
                  lamp whose brightest shadow can hide the meaning, and which
                  machine for which job
llm.html          LLM internals lab, the generation loop, tokenisation and
                  BPE, embeddings and position, attention (Q/K/V, heads,
                  the attention sink), the transformer block and what breaks
                  without residuals, sampling, tool and function calling
                  (the model proposes, your code disposes), the KV cache and
                  its arithmetic, quantisation (GPTQ/AWQ/naive), continuous
                  batching and paged attention, and reading a model's spec
                  sheet: total against active parameters, the context window
                  against the output limit, and tokens per second
models.html       The model atlas: every AI model, what it is for, and when
                  it retires (data/models.json, 737 models from 34
                  providers as of 17 December 2026: the kinds by what goes
                  in and comes out, which kind for which job, the full
                  catalogue with filters, who makes what, side by side,
                  find me a model, three years of launches and shutdowns,
                  still alive or switched off, plan a move before the
                  shutdown, open and closed by provider, rent or run your
                  own, one family in several sizes, two isometric
                  walkthroughs) and the scenario drill
ontology.html     Ontology: teaching machines what things mean (one company
                  whose three systems disagree on what a customer is: the
                  ladder from glossary to knowledge graph, classes,
                  instances, properties and rules, triples and pattern
                  queries, RDF against property graphs, a reasoner, open
                  and closed world, mapping columns, matching records,
                  actions with permissions, grounding AI in the graph,
                  reviewing an AI-drafted ontology, design mistakes, two
                  walkthroughs) and the scenario drill
serving.html      LLM serving lab, what an inference engine does that a model
                  does not: prefill vs decode, iteration-level scheduling and
                  preemption, prefix caching, speculative decoding, CUDA
                  graphs, multi-LoRA, prefill/decode disaggregation, KV cache
                  tiers, constrained decoding and tool parsing, padding waste
                  in ragged batches, the request lifecycle (streaming,
                  cancellation, invalid input) and benchmark methodology, and
                  TTFT/TPOT/tail-latency SLOs
fleet.html        Fleet lab, the orchestration layer above one engine:
                  discovery and readiness, KV-aware routing, moving KV state
                  versus recomputing it, sizing disaggregated prefill and
                  decode pools, planner control loops and why they oscillate,
                  what a worker dying does to an in-flight stream, and
                  capacity acceptance
peakweek.html     Peak Week lab, a sorter fails at a parcel hub on the
                  busiest night of the year, and one agent is carried through
                  the whole life of a system: groundwork, make it work (tools,
                  docstrings, route search), make it survive (sessions, Memory
                  Bank, sandbox, the smoke test that saves the deploy), make it
                  safe (Model Armor, least privilege), make it good (graded
                  eval, LLM-as-judge), make it theirs (publishing, and the
                  session-id bug that only shows up there)
fde1.html         FDE bootcamp lab, day one: the anatomy of an enterprise
                  agent (same model, different body), one turn of the runtime
                  stepped and crashed, state scopes, five ways to compose
                  agents with a fan-out-and-join race, the two open protocols
                  (which edge, task lifecycle, an agent-card inspector), the
                  day's build of five specialists on three runtimes with a
                  401-versus-403 tester and a troubleshooting drill, zero-trust
                  identity (the lethal trifecta, a token inspector, own
                  authority versus on behalf of), and a discovery engine that
                  evolves an order quantity out of a local dip
fde2.html         FDE bootcamp lab, day two: decision points, enforcement
                  points, identity and evidence; skills and the skills
                  registry (a context budget, a front-matter and package
                  linter, name the practice, immutable revisions you publish,
                  pin and roll back); the credential vault with a credential
                  router and a why-is-my-agent-missing-from-the-map
                  diagnostic; the seven-layer perimeter (a request through the
                  layers with six attacks and a dry-run switch, a prompt-filter
                  tuner, which layer); evaluation-driven development (the gate
                  that shows a green score lying, which check catches it); the
                  cascade with a circuit breaker and fallback ladder, cost at
                  three altitudes; and the confused deputy refused with
                  row-level security and the loop closed
fde3.html         FDE bootcamp lab, day three: the judge on trial (which check
                  sees it, an agreement bench that computes percent agreement,
                  correlation, kappa and alpha live, pointwise or pairwise),
                  climbing with a judge (choose the reliable criteria from a
                  table with distractor metrics, the hill climb that reads the
                  judge's rationales), the coding-agent harness (a fixed small
                  model whose pass rate is won in the tools and instructions,
                  diagnose the agent not the task, which code-intelligence rung),
                  the bill (cost per query against a budget and a quality floor
                  with a cost-quality scatter, the caching breakeven, which
                  consumption option), fewer tokens (the tool response designer,
                  shrink the toolbox, the transcript manager), keeping it honest
                  (the cheating agent against its defences, which spend control)
                  and the scenario drill
fde4.html         FDE bootcamp lab, day four: the front door (which layer
                  stops it), life of a query (ingest or federate, the six-step
                  query pipeline with a threshold and a fallback, the three
                  latency clocks), who gets in (the identity chooser with the
                  day's five scenarios, the sign-in flow and where it breaks),
                  screen every word (the Model Armor template tuner against
                  ten kinds of traffic, where the scan sits, the content
                  policy built step by step, Model Armor or content policy),
                  the perimeter (the key-management plan, the perimeter
                  tester, the org-policy console, which questions the logs
                  can answer), plug it in (who does each step of the
                  custom-portal authorisation flow, connector or tool server
                  with a registration lint, which method), read the trace,
                  and the scenario drill
claude.html       Claude lab: a brilliant new colleague, and how to work with one
                  (the 4D framework for AI fluency: delegation, description,
                  discernment, diligence; Claude Code part by part; the API
                  line by line; workflow and agent patterns; tools, MCP and
                  the context budget; trust and cost. Build the brief, check
                  the draft, the session's context meter, who remembers the
                  conversation, one agent or a team, pack the window, which
                  model for this job, ten sorters, three isometric
                  walkthroughs) and the scenario drill
vibe.html         Vibe coding lab: think it, build it, ship it (developer
                  or builder, name the idea, the six-layer prompt builder,
                  label the layer, find the missing layer, which tool to open
                  first, the tool sorter, a tour of the build workspace,
                  small specific changes against vague ones, the rule that
                  falls out of the context window, which AI feature, compose
                  an app from a starter, which way to publish, the pre-flight
                  check before sharing a link) and the scenario drill
design.html       Diagram lab, audiences, levels of zoom, anatomy, notation,
                  choosing services, what people leave out, the questions
                  behind the picture, surviving a review, diagram rot, the
                  do's and don'ts, and the whiteboard interview
assets/lab.css    Styling shared by every lab page (and the cheatsheet),
                  layout, the top bar, tabs, callouts, the plain-English
                  on-ramp, diagrams
assets/lab.js     Behaviour shared by every lab page, theme toggle,
                  the header bookmark control (bookmark a lab or a single
                  simulation, saved in browser storage, shown on the
                  dashboard),
                  tab deep links, the scenario drill, the navigation rail,
                  the labs menu and the track line
assets/anatomy-kit.js The isometric drawing kit (MIT, from the open-source
                  "anatomy" skill) wrapped in one function. The step-by-step
                  walkthroughs draw their scenes with it. Each lab once also
                  carried a "machine" figure built with it; those were removed
                  as not helping a learner, and the walkthroughs stayed
assets/anatomy.css The kit's styles, light by default and dark with the lab
assets/illusions.js One optical illusion per topic category, drawn as inline SVG
                  in the family colour, with the line that says why it fits;
                  small on the Q&A bank's tiles, large in the browse view
assets/app.js     Runs on both pages, each part only where its elements exist.
                  Home page: counters, heat map, bookmarks and the related-
                  topics counts. Q&A bank: rendering, search/filter, quiz
                  mode, flashcard drills, jump-to-topic palette,
                  progress rings + streak tracking, starred bookmarks and a reset control, lab-to-topic mapping
print.html        Printable revision notes for any lab (print.html?lab=devops),
                  built from data/notes/<lab>.js: the lab on one page, then
                  a chapter per idea with key points, steps, tables, numbers,
                  traps, words and a line to remember, a test-yourself page
                  with answers and an A to Z glossary. No simulations.
                  assets/print.js renders it, assets/print.css sets it for
                  paper; the deploy prints every lab to pdf/<lab>.pdf and
                  each lab's header links its PDF
data/notes/       One revision-notes file per lab, written for learning
cheatsheet.html   Revision cheatsheet: every lab's must-remember points
                  on one printable, filterable page, each card linked to
                  its lab, with a Test-yourself active-recall mode that
                  hides the points until you click to check, and a
                  Mental-models band of technical diagrams (transformer
                  block, LCEL chain, KV cache, attention, the metric
                  chain) plus an interactive roofline simulator
data/topics.json  The 304 topics as plain JSON (incl. per-topic difficulty)
```

There are 549 simulations across the thirty-five labs. Every one carries a
plain-English on-ramp above its controls: an everyday analogy for the mechanism, one concrete first action,
and a short glossary of only the jargon that appears on that screen. The
glossary is per-simulation rather than per-page, because someone lost in
the middle of an interaction does not scroll away to look a word up.

That last part is a checkable rule, not an aspiration: **every acronym,
product name and piece of domain jargon that appears on a simulation's
screen (including the text the simulation renders as you operate it) is
defined in that simulation's own glossary.** The two exceptions are the
scenario drill and the cloud-differences quiz, which replay other
simulations' answers and are read by someone who has already passed those
screens; glossing the whole page's vocabulary there buries the entries
that matter.

Per-simulation does not mean per-simulation wording. Where a term means the
same thing on two screens it is worded the same way on both, so that someone
reading three labs is not asked to re-learn "blast radius" each time. Where
it means genuinely different things (an LLM token and an access token, a
GPU block and a cache block) the definitions stay different, and a wording
that names something on its own screen keeps that clause.

## Reading the theme

The visual design is trying to get out of the way. Three rules hold it
together:

**One accent.** Everything the reader can act on (links, the active tab, the
focus ring) is the same teal (`--accent`). It used to be three: amber tabs,
teal links and a violet eyebrow, none of which meant anything. Colour inside a
simulation still carries meaning, and is left alone: green, amber and red are
pass, warn and fail, and the provider blues and oranges identify AWS, Azure and
GCP.

**One measure.** Prose is capped at a readable line length rather than running
the full 1280px column, which is about 150 characters and roughly twice what is
comfortable. Diagrams, simulations, tables and code keep the whole width. They
are read by scanning, not line by line.

**One place to navigate from.** Each lab opens with a single row: back to the
guide, this lab's related topics, all labs, and the theme and search controls.
The twelve sibling-lab links that used to sit above every title are behind
**⊞ all labs**, grouped into the same three tracks the dashboard uses and
numbered in the same order. Under the title, a line says where the reader is
standing: `Under the hood · lab 6 of 9 · next: One token at a time`,
so the reading order the dashboard sets survives past the front door. Both are
generated from one table in `assets/lab.js`, so adding a lab is one edit.

**Motion, only where it teaches.** Results animate in when a simulation
re-renders, and three simulations whose whole lesson is time passing (the
generation loop, the queue behind thirty-nine long prompts, the worker list
going stale) have a "watch it happen" playback against a compressed clock.
The dashboard enters the same way (the hero and the lab cards stagger in, and
the activity heatmap draws as a wave of days), and switching theme crossfades
on every page instead of hard-cutting. Everything sits behind
`prefers-reduced-motion`, and outputs driven by a slider stand down
automatically so a drag never flickers.

## Labs and topics are linked

Each lab card carries one plain line saying what the lab lets you do, and that
is the only prose on it. The cards used to carry a four-sentence description as
well, which assumed the thing the lab teaches: "a docstring decides whether a
tool is ever chosen" is a good sentence about the ADK lab and no help at all to
somebody deciding whether to open it. The detail lives in the lab; the card only
has to be scannable alongside eighteen others.

Each hands-on lab card carries a **related-topics** strip showing how many of
the 304 topics that lab actually covers. Clicking it opens the Q&A bank
filtered to just those, rather than the whole pile. The map from lab to categories lives
in `assets/app.js` (`LABS`); the counts are computed from `data/topics.json` at
load, so adding a topic updates the right card by itself. Every lab page has a
matching **▤ related topics** chip that links back to its own reading, and the
view is shareable as `qa.html#lab=<key>`. The old address,
`index.html#lab=<key>`, still works: the home page passes it on.

Categories a lab only brushes against are deliberately left out, a link that
returns half the site is the problem it was meant to fix.

Data, styling, and behaviour are split into separate files so each can be
edited and diffed independently, e.g. adding a topic only touches
`data/topics.json`.

The thirty-three lab pages are self-contained, but the chrome around the content
is not copied into each one: it lives in `assets/lab.css` and `assets/lab.js`,
which every lab links. That split exists because the copies drifted, a callout
that needed a size rule needed thirteen separate patches, and one lab shipped
with a stale copy of a rule because it was generated from an older snapshot.
Each lab still carries its own `<style>` after `lab.css`, holding only the rules
that lab actually needs, and its own inline `<script>` before `lab.js`, which
reads what that script rendered.

## Versioning

Every footer shows the site's version, stamped by the deploy workflow from the
deployed commit: calendar date, commit count, short SHA (for example
`v2026.09.07.94 · abdd3dc`). Nothing is bumped by hand, and there is still no
build step: the checked-in `assets/version.js` says `dev`, so a local checkout
honestly shows `local dev build`.

## Printable notes

Every lab has an A4 PDF of revision notes, linked from the lab's header. The
notes are written, not extracted: `data/notes/<lab>.js` holds them (the schema
is documented in `assets/print.js`), and a change to a lab should be matched
in its notes. The deploy workflow serves the site, opens `print.html?lab=<lab>`
for each lab in headless Chrome and prints it to `pdf/<lab>.pdf`; the PDFs are
never committed (`pdf/` is ignored). A lab with no notes file falls back to the
older reading copy: `assets/print.js` loads the lab in a hidden frame, lets
its scripts run, and keeps what teaches without a screen: the explanations,
tables and figures, each walkthrough as numbered steps from its data file, the
exam questions, and every simulation's everyday comparison, with its words
gathered into a glossary. Controls and the drill are left out. Where a
simulation is really reference material, a lab hands over the whole of it
through `window.PRINT` (the hot seat's question bank, the atlas tables). In a
local checkout the header link opens the print view instead, ready to print.

## View locally

Both pages fetch `data/topics.json`, which browsers block over `file://`,
so serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. (On GitHub Pages it just works.)

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. In the repo settings, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
4. Save. The site will be published at `https://<username>.github.io/<repo>/`.
