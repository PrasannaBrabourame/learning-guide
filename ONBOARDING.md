# Onboarding: the Learning Guide

A static, self-contained learning guide for Technical Lead and AI Engineer
topics. **304 topics**, **35 hands-on labs**, **767 in-browser simulations**,
and a revision cheatsheet, served straight from the folder: no build step, no
dependencies, no external requests.

Deployed to GitHub Pages: <https://prasannabrabourame.github.io/learning-guide>.

---

## What it is

Two kinds of content, one site:

- **The topic bank** (`data/topics.json`): 304 interview topics, each with a
  technical answer, a plain-English take, use cases, a worked example, follow-ups,
  red flags, and a one-line memory aid. Rendered in the Q&A bank
  (`qa.html` + `assets/app.js`); the home page shows only how many each lab covers.
- **The labs** (`*.html`): 33 self-contained pages, each a tabbed set of
  interactive simulations you can operate and break on purpose. They share their
  chrome through `assets/lab.css` and `assets/lab.js` (header, tabs, theme,
  section-find, labs menu, version footer, bookmark control).

Plus `cheatsheet.html`: the whole guide distilled onto one printable page.

## Layout

```
index.html         The home page: hero and the three tracks of lab cards
qa.html            The Q&A bank: the 304 topics, browse view, quiz and flashcards
assets/anatomy-kit.js The isometric drawing kit (MIT); the walkthroughs in
                   `assets/walk.js` draw their scenes with it
assets/anatomy.css The kit's styles, following the lab's light or dark theme
assets/illusions.js One optical illusion per topic category (inline SVG, family
                   colour, both themes) with a caption tying it to the content
assets/app.js      Runs on the home page and the Q&A bank, each part only where
                   its elements exist: rendering, search/filter, progress,
                   bookmarks, the Reset control
assets/lab.js      Shared lab chrome (theme, tabs, find, labs menu, bookmarks)
assets/lab.css     Shared lab styling and theme tokens
assets/styles.css  Styling for the home page and the Q&A bank
data/topics.json   The 304 topics as plain JSON
data/models.json   The model atlas data: 737 AI models from 34 providers and
                   their launches, renames and retirements, as of 17 Dec 2026
data/services.json The three-cloud atlas data: 802 services, 175 cross-cloud
                   jobs with pros and cons, the change log, the look-alike
                   pairs, the acronym dictionary
print.html         Printable A4 revision notes for any lab (?lab=devops), from
                   data/notes/<lab>.js; the deploy prints each to pdf/<lab>.pdf
cheatsheet.html    Revision cheatsheet: filter, Test-yourself recall, and a
                   Mental-models band of technical diagrams + a roofline sim
<lab>.html         One lab each (cloud, devops, k8s, claude, atlas, hotseat, fde1, fde2, fde3, fde4, vibe, ai, ml, dl, gpu, train, classic, llm, models, ontology, serving,
                   fleet, adk, frames, agentcore, agentbuild, aieval, evals, metrics,
                   govern, gemini, peakweek, design)
```

## The non-negotiables (read before you touch anything)

These are hard rules for this repo, enforced across every change:

1. **The change workflow is mandatory.** Every change, docs included:
   open a GitHub issue first, branch, build, comment the pain points on the
   issue and close it, open a PR, squash-merge, delete the branch. Never commit
   straight to `main`.
2. **Commit messages carry no AI or assistant attribution.** No `Co-Authored-By`
   for an assistant, no "generated with" lines. Plain, human-voiced messages.
3. **`.claude/` is deliberately gitignored.** Never commit it, never add an
   exception for it.
4. **Everything published is white-labelled.** No source URLs, document names,
   presenter names, contact details or event logistics anywhere in the shipped
   content. The distinction that governs it: *names of products the guide
   teaches are content (LangGraph, Vertex AI, Model Armor); names, addresses and
   URLs of the places the material came from are sourcing, and sourcing never
   ships.* Source documents live under a gitignored `.tmp/`.
5. **No em dashes, ever.** Use commas, colons or semicolons. (`grep -c '—'` and
   `grep -c '&#8212;\|&mdash;'` must both be 0.)
6. **No external requests at runtime.** Same-origin assets only. A favicon file
   is fine; a CDN script is not.

## House conventions for simulations

Every sim follows the same shape so the guide reads as one system:

- A `.simplain` on-ramp above the controls: an "in real life" analogy, a
  "start by" first action, and a **per-simulation glossary** ("words here")
  that defines *every* acronym and piece of jargon on that screen, including
  strings the JS renders as you operate it. This is a checkable rule.
- Seeded determinism (`mulberry32`, `gauss`) so a sim behaves identically every
  run; no `Math.random()` where reproducibility matters.
- The `D()`/`box()`/`t()`/`tm()` SVG helpers, `MONO`/`SANS` fonts, the
  `.lzhop`/`.lzbad`/`.lzwarn`/`.ok` note classes, and the `.exam-line` + drill
  pattern the shared `lab.js` builds automatically.
- Motion sits behind `prefers-reduced-motion`; slider-driven outputs stand down
  during a drag.

## Visual lessons (walkthroughs)

A visual lesson is a walkthrough: one isometric scene that changes step by
step beside a short story, with Back and Next, the arrow keys, a step strip and
a "you'll learn" list. Every teaching tab opens with one, straight after its
intro card and above the tab's first "Try it" simulation; the exam tab does
not. Its "in real life" line is its own everyday comparison, never a copy of
the simulation's below it. The engine is `assets/walk.js` (its header
lists every field) with `assets/walk.css`; each lesson is one data file,
`data/walks/<key>.js`, registering `window.WALKS["<key>"]`. The card around it
(heading, plain-English line, the three on-ramp rows) is generated from that
file, so a lesson counts as one simulation like any other card.

**What makes one read well** (the bar is "a smart adult understands the idea
from the picture before reading the text"):

- **One story, a few big things.** Four to eight things on the floor, close
  together (within about 25 grid units), the star of the story at `s: 1.2` to
  `1.5`. A scene spread across the floor draws everything small.
- **Show amounts as objects.** A count is a `stack` of blocks, a level is a
  `bar` (with `ghost: true` to show the room left), capacity or memory is a tray
  of `cells`, a ranking or a hierarchy is `layers`, time is a `timeline` of
  slices, paperwork is a `doc`, a processor or a model is a `chip`, servers are
  a `rack` whose lights say ok, busy, bad or off. Change the object between
  steps (`n`, `v`, `fill`, `lit`, `segs`) so the reader sees the number move.
- **Zoom to the point.** `focus: [ids]` frames those things and dims the rest;
  add `"link:<id>"` to keep a link lit and in frame too (a line drawn on a
  chart, say). A link's label stays lit only when the link, or both its ends,
  are in focus, so a lit label is always inside the frame. Without `focus` the camera fits whatever the step shows. Use
  `frame: "all"` for a recap: it ignores `focus` and fits everything the step
  shows. Change the scene with `scene: (previous) => { ...; return previous; }`
  so things persist from step to step.
- **Phones get bigger labels.** On a narrow screen the engine draws the labels
  larger and nudges any two that would overlap apart (side labels keep their
  leader line), so a step needs no phone-only version. Probe it at
  `--width 390` as well as the default.
- **Packets carry words.** A flow's `label` ("order 77", "token", "alert") rides
  on the moving packet, `backLabel` on the reply. A flow runs along its links end
  to end; with `reverse: true` it runs against the arrows (a reply, or blame
  passed back through a network), whichever order the links are listed in.
- **Exact numbers go beside the picture.** A step's `table` (two or three
  columns, three to five rows) or `pair` (two short cards side by side) holds
  the figures the scene shows; `callout` holds the one sentence to remember;
  `changes` lists what this step added, removed or changed.
- **Six to nine steps**, each with a `chapter`: `concept`, `how`, `problem`,
  `technique`, `solution`, `tradeoff`, `insight`, and a last `recap`. Body text
  is one or two short paragraphs; plain words; no em dashes.
- **Teach the tab, not something new.** Every fact and number in a lesson must
  already be on its tab, so the revision notes stay complete; a story's own
  illustrative figures (a version number, an order id) are fine.
- **Words here** (`terms`) defines every word of jargon the lesson shows,
  including words on labels, tags and packets.

**Placing and checking one** (tools in the project's gitignored
`.claude/tools/walks/`; serve the repo on port 8000 first, or run
`serve.py` and set `WK_PORT=8001` when probing several labs at once):

```
python3 .claude/tools/walks/inject.py <lab> <key> <pane-id>     # card + script tag, re-run after edits
python3 .claude/tools/walks/probe.py <lab> --keys <key> --shots # every step: bad text, overlapping or cut-off labels
python3 .claude/tools/walks/placement.py                        # every lesson sits above its tab's first simulation
```

The probe writes a contact sheet of every step, `.tmp/wk-<key>.png`; read it
before calling a lesson done. Then run the layman-terms audit on the lab.
`data/walks/devops-run.js` (DevOps, Run and watch) is the worked example of
every new part.

## How to add content

- **A topic**: append to `data/topics.json` (keep its 2-space indent; append by
  string surgery, do not reformat the whole file), then bump the hardcoded
  counts (hero, search placeholder, `qa.html`, README) and confirm the lab-to-category
  card count still computes.
- **A simulation**: add a card (with its `.simplain`) into the lab's tab
  template and an IIFE after it. Verify every quantitative claim in Node
  *before* it reaches the page; then run the glossary, fuzzer and layout checks;
  then a browser probe of every path; then a layman-terms audit; then bump the
  lab's sim count and the site total.
- **A lab**: new `<lab>.html` from the house skeleton, wire it into `TRACKS`
  (`lab.js`), `LABS` (`app.js`), the dashboard cards and labs menu
  (`index.html`), the README, and the hero counts.

## Verifying a change

The quality machinery that keeps this honest:

- **Node pre-verification** of every number before it ships (parameter
  censuses, LoRA memory bills, k-means traps, roofline maths, eval flip counts).
- **A scratchpad harness** (`run.js` executing stub, `gloss.py` glossary
  coverage, `monkey.py` interaction fuzzer, `svgdump.py`/`layout.py` diagram
  overlap checks). Heads up: this harness lives outside the repo and has
  repeatedly vanished between sessions; when it is gone, verify with direct
  Node syntax checks plus headless-Chrome browser probes.
- **Headless-Chrome probes** driving every interaction path and asserting the
  rendered result, with a fake-clock pattern for clock-driven playbacks
  (`--virtual-time-budget` advances rAF but not `Date.now()`).
- **A layman-terms audit** on new sims (a smart adult with no background),
  and a **facts audit** on technical topics, before merge.
- **Deploy verification**: after squash-merge, wait for the Pages run and
  curl the live pages for the new content and the stamped version.

Versioning is automatic: `assets/version.js` is checked in as `dev`, and the
Pages workflow stamps `v<date>.<count> (<sha>)` at deploy, so a local checkout
honestly shows "local dev build".

## What's new (recent changes and implementations)

The most recent arc of work, newest first:

- **A visual lesson on every teaching tab.** 218 new walkthroughs, so every teaching tab now opens with a picture that moves step by step, above its first simulation (the exam tabs, the cloud cheat sheet, the cloud map and the question bank are left as they are). The engine gained bigger, non-overlapping labels on phones, flows that run backwards through several links, a recap frame that fits the whole step, and tables that wrap long names instead of breaking words. The model atlas now prints a 10 million token context as 10M (it showed 1M).
- **Visual lessons, engine two.** The walkthrough engine draws amounts as objects (stacks, bars with the room left, trays of cells, layered pyramids, timelines, document piles, chips, server racks with status lights), zooms the camera to each step's `focus`, labels the moving packets and puts a table or a two-card comparison beside the scene. The stage is landscape, with the "you'll learn" list under it. `data/walks/devops-run.js` (DevOps, Run and watch) is the worked example; the "Visual lessons" section above has the rules.
- **Ontology lab.** `ontology.html`, Under the hood after the model atlas: one company whose sales, billing and warehouse systems disagree on what a customer is, fixed with one shared meaning. The ladder from glossary to knowledge graph, classes, instances, properties and rules, triples and pattern queries, a reasoner, open and closed world, mapping columns, matching records, actions with permissions, grounding AI answers and agents in the graph, and design mistakes. Twenty-five simulations including two walkthroughs and the drill.
- **The model atlas.** `models.html`, data-driven like the three-cloud atlas: 737 AI models from 34 providers in `data/models.json` (as of 17 December 2026, as published by each provider), covering chat, reasoning, vision, image, video, speech, voice, music, embeddings, rerankers and moderation. The kinds, a filterable catalogue, side by side, a shortlist finder, the lifecycle with a timeline and a migration planner, open against closed, and model families. Sixteen simulations, two walkthroughs and the drill. Refresh `data/models.json` as models launch and retire.
- **AI evaluation lab.** `aieval.html`: AI evaluation from scratch in plain words, before the evaluation lab in the agent track. One shop's help chatbot: the seven kinds of wrong answer, five ways to check (exact match, rules, similarity, a judge model, a person) and how to stack them, rubrics that keep marks steady, DeepEval (test cases, metrics, thresholds, how faithfulness and G-Eval score, what a run costs), and red teaming with false refusals. Eighteen simulations, two walkthroughs and the drill.
- **Reading a spec sheet** (`llm.html`, new tab before the exam). The five
  headline numbers on a model announcement in plain words: total against
  active parameters (a mixture of experts holds everything, works with a few
  percent), the context window against the maximum output, and output tokens
  per second, standard against turbo. Four simulations and a table of ten
  models side by side, figures as published by each model's makers.
- **The PDFs are revision notes now.** Each lab's PDF is built from a written
  notes file, `data/notes/<lab>.js`, instead of the page itself: the lab on one
  page, then a chapter per idea with key points, steps, tables, numbers worth
  remembering, traps, words to know and a line to remember, then a
  test-yourself page with answers on the next, and an A to Z glossary. When a
  lab changes, update its notes file too.
- **Printable A4 notes for every lab.** `print.html?lab=<lab>` turns any lab
  into a document: tabs as chapters, walkthroughs as numbered steps, the exam
  questions, and an A to Z glossary of every word the simulations explained,
  with no simulations. The deploy prints all thirty to `pdf/<lab>.pdf` and each
  lab's header has a PDF link. A lab can hand over reference material hidden in
  a simulation through `window.PRINT`; the hot seat (all 47 questions with their
  answers) and the atlas (every job and every service) do.
- **AI, machine learning and deep learning labs.** `ai.html`, `ml.html` and
  `dl.html` open the Under the hood track as steps 1 to 3, in plain words, and
  the six labs that were there move to steps 4 to 9. The AI lab is the map of
  the family: a small shop hands four jobs to four kinds of worker (written
  rules, search, learning from a logbook, a writer), then when not to use AI,
  copied unfairness, and how sure a machine must be to act alone. The machine
  learning lab is the craft of one project on a seeded logbook of 1,000 past
  orders: framing the question, leakage, cleaning, encoding and scaling, three
  piles, baselines, cross-validation, the warning line, learning curves and
  drift. The deep learning lab is a line of inspectors passing notes: why
  depth needs a bend, blame passed backward, filters and pooling for pictures,
  a running note against attention for sentences, dropout and augmentation.
  Fifty simulations in all, with two isometric walkthroughs and the drill in
  each lab. They link out to the training, classic, language model and metrics
  labs for depth, so nothing is taught twice.
- **The scenario drill is styled from the shared stylesheet.** Its rules used
  to be copied into each older lab's page, so labs written later showed the
  drill as browser-default buttons. They now live in `assets/lab.css`; a new
  lab needs nothing in its own style block for the drill.
- **Claude lab.** `claude.html`, the last lab of the build track: the 4D
  framework for AI fluency (delegation, description, discernment, diligence,
  three parts each), Claude as a developer uses it (Claude Code part by part,
  then a request to the API line by line) and as an architect designs with it
  (workflows against agents, tools and MCP, the context budget, trust and
  cost). One story throughout, the shop's team of three, and one picture: a
  brilliant new colleague on their first day. Seventeen simulations and the
  drill, seven of them operable, and three isometric walkthroughs. It names
  no prices, version numbers or window sizes, because those date.
- **The Q&A bank.** The 304 question-and-answer topics left the bottom of the
  home page for a page of their own, `qa.html`: difficulty and category
  tiles, browse view, search, quiz and flashcards. The home page keeps the
  hero and the lab cards, pixel for pixel above where the topics were. Its
  topic buttons, search, Jump and each card's related-topics count now open
  the bank, and the old `index.html#lab=<key>` links are passed on. `app.js`
  runs on both pages, guarded. The labs menu now scrolls inside the window;
  its lower rows had been out of reach on the home page.
- **The machine figures are gone.** Every lab's first tab used to carry an
  isometric "machine behind this lab" figure. Seen in the labs, they did not
  help a learner: an unlabelled machine with numbered badges explains
  nothing by itself. All 26 were removed. The step-by-step walkthroughs,
  which are labelled and tell each lab's own story, stay, and the first tab's
  "where to begin" path is now two steps: the walk, then the first simulation.
- **DevOps lab.** `devops.html`: DevOps from scratch in plain words, as step 2
  of the cloud track. Release night against one change at a time, the parts
  used to build and publish (repository, pipeline, package, registry,
  environments), the pipeline up close, four ways to ship and the way back,
  what infrastructure as code is (the file, plan and apply, drift), and the
  four numbers. Fourteen simulations and the drill, and three isometric
  walkthroughs. The shop's version 1.4 ships here and the Kubernetes lab
  picks it up.
- **Every picture tells its own lab's story.** A pass over all 25 lab pages
  found that most walkthroughs and several machine figures, authored in
  batches after their labs, told invented stories (customer messages in a
  lab about a class of learners, a refund agent in a lab about an expense
  agent) with numbers that disagreed with the simulations beside them. Each
  walk and figure now uses its lab's own scenario and computed numbers; about
  30 simulations whose "start by" named a control that does not exist, or
  whose verdict contradicted the numbers on screen, were fixed; wrong-sense
  glossary entries copied between labs were replaced. Every first tab now
  opens with a three-step "where to begin" path (walk, machine, first
  simulation), built by `lab.js`, and the track line names the lab before.
- **Kubernetes lab.** `k8s.html`: containers against virtual machines, the parts
  of a cluster added when their problem appears, deploying an app from the
  recipe to a rollback, when a cluster is worth its cost, and reading the pod
  states when it breaks. Eleven simulations, three isometric walkthroughs and
  the drill; step 2 of the cloud track.
- **Vibe coding lab.** `vibe.html`, built from builder-guide material on
  building apps with Google's AI tools (white-labelled): the six-layer prompt,
  choosing between Stitch, AI Studio and Antigravity, small specific changes,
  the context window, AI features, publishing and a pre-flight check.
  Fifteen simulations, step 11 of the build track.

- **Atlas look-alikes.** A tag on every atlas and catalogue name that is
  often confused with a neighbour in the same cloud, opening a side-by-side
  comparison: 27 pairs in `data/services.json` (Pub/Sub against Eventarc,
  SQS against SNS, Service Bus against Event Grid and so on), each with the
  question that decides, pick-when for both, the trap and two situations.
  Five simulations on the tab: the side-by-side, a decider steered by three
  situation dials per pair, a sorting office that draws the messaging shape
  (router, queue, topic, stream) with the service behind it in each cloud,
  a name-the-question drill and a which-one drill.

- **The FDE bootcamp, day four.** The front-door chapter as a lab: which
  layer stops it, ingest or federate, the six-step life of a query with a
  threshold and the fallback the rewriter needs, the three latency clocks,
  the identity chooser with the day's five scenarios, the sign-in flow and
  the four ways federation breaks, a Model Armor template tuner against ten
  kinds of traffic, where the scan sits, the content policy built step by
  step, the key-management plan, a perimeter tester, the org-policy console,
  the logbook, the custom-portal authorisation flow, connector or tool server
  with a registration lint, and reading the trace. Eighteen original
  simulations plus the drill, white-labelled; wired as Day 4, completing the
  bootcamp card.

- **The FDE bootcamp, day three.** The optimise chapter as a lab: autoraters
  on trial (an agreement bench that computes percent agreement, correlation,
  kappa and alpha live and shows the first two lying), choosing the criteria a
  judge scores consistently from a table with distractor metrics and the
  homogeneity trap, a hill climb driven by the judge's rationales, a coding
  agent on a fixed small model whose pass rate is won in the harness, a
  diagnose-the-agent drill, a cost-per-query ledger with a budget and a
  quality floor graded on held-out queries, the caching breakeven, a tool
  response designer, the shrinking toolbox, a transcript manager, and the
  cheating agent against its defences. Seventeen original simulations,
  white-labelled; wired as Day 3 inside the bootcamp card.

- **The FDE bootcamp, day two.** Govern it, prove it, run it at scale: the
  decision-point versus enforcement-point habit, skills and the skills
  registry, the credential vault that takes every secret out of the agents,
  the seven-layer zero-trust perimeter, evaluation-driven development, a
  fleet under a degraded dependency, and the confused deputy refused below
  the model with row-level security. Sixteen original simulations, including
  a context budget for a skill catalogue, a front-matter and package linter,
  a registry you publish to and roll back, a credential router across two
  runtimes, a request sent through the layers with six attacks and a dry-run
  switch, a build gate that shows a green score lying, a cascade simulator
  with a circuit breaker and fallback ladder, and two users sending one
  prompt against a row-access policy. White-labelled: product names only.

- **The FDE bootcamp, day one.** A four-day forward-deployed-engineer
  bootcamp is being rebuilt as one lab per day; day one covers the anatomy
  of an enterprise agent, the runtime, orchestration, the two open protocols,
  the day's heterogeneous build, zero-trust identity and a discovery engine.
  Fifteen original simulations, including a turn you can crash and resume, a
  fan-out-and-join race with the day's two real mistakes as levers, an
  agent-card inspector, a 401-versus-403 tester, the lethal-trifecta attack
  with five controls, and an evolutionary search that escapes a local dip.
  White-labelled: product names only. Days two to four follow as `fde2.html`
  onwards; a lab key may now contain a digit in the related-topics deep link.

- **The hot seat.** The questions AI engineering and forward-deployed
  engineer panels actually ask, grouped by theme with what the panel is
  testing, a strong answer in plain and technical terms, the weak pattern and
  the follow-up. Simulations: an answer grader, an operable RAG pipeline with
  chunk size, top-k and re-ranking as levers, a cut-the-bill cost meter that
  ranks the levers by savings, a cheaper-better-safer-faster sorter, a
  model-migration stepper with and without an eval set, and the drill. Lives
  under Revision beside the cheatsheet; nothing in it identifies a candidate,
  an interviewer or a company.

- **The three-cloud atlas.** A new lab backed by `data/services.json`: the
  complete current catalogues of AWS, Google Cloud and Azure (802 services)
  mapped onto 175 cross-cloud jobs, each with the three names, a plain-English
  job, pros and cons per provider, when to pick which, and the cross-cloud trap.
  Simulations: name-that-cloud, the searchable atlas with a home-cloud toggle,
  the full per-provider catalogue browser, a depth map counted live from the
  data, a build-a-stack composer that swaps clouds in place, and a
  which-name-is-current quiz over 362 launches, renames and retirements since
  2024. The Cloud lab's translator tab became a door into it. The lab is
  data-driven: to update a service, edit the JSON, not the page.
- **The scenario drill works again.** Every lab's drill had been showing
  "Not enough scenarios" in real browsers: the shared code wanted the
  `&ldquo;` entity and browsers hand back the character. Both are accepted now.

- **Three more agent frameworks.** The "Pick your frame" lab gained a "Three
  more shapes" tab with a detail card and a distinctive simulation each for
  **Smolagents** (code-as-action versus JSON tool-calls, and the round-trips it
  saves), **AG2/AutoGen** (a steppable group chat where a manager picks the next
  speaker and you design the termination), and **GenKit** (a typed flow whose
  schema gates the door on the way in and out). The master "Which frame" table
  and its brief-matcher now cover all eight frames.
- **Observability, the OpenTelemetry angle.** The AgentCore lab's "Observe &
  prove" tab gained a "why 200 OK lies" simulation: the three signals, and the
  OTel plumbing (context propagation, sampling, exporter to collector to
  backend) that turns a green dashboard into an actual root cause.
- **Cheatsheet, three ways to use it.** A one-page revision cheatsheet
  distilling every lab's must-remember points; a **Test-yourself** active-recall
  mode that blurs the points until you click to check; and a **Mental models**
  band of twelve precise technical diagrams (transformer block, LCEL chain, KV
  cache, attention, the metric chain, confusion matrix, tool-calling loop,
  LangGraph super-step, LoRA, top-p nucleus, quantisation) plus an **interactive
  roofline simulator**.
- **Bookmarks and progress that persist.** Star topics; bookmark a whole lab or
  an individual simulation from the lab header; both surface on the dashboard
  and live in browser storage across refreshes. A single **Reset** control wipes
  them (the theme is kept).
- **A favicon** (the node-graph mark in brand teal, SVG plus PNG fallbacks).
- **New labs and simulations.** A "Pick your frame" lab (LangGraph, CrewAI,
  Strands, ADK, the Hermes-style self-editor, the Lang family, and Runnables
  and LCEL); fine-tuning, distillation and catastrophic forgetting in the
  training lab; the top-p nucleus and tool/function-calling loops in the LLM
  lab; guardrail-limits and access-controlled-search sims; and the classical-ML
  lab.
- **New topic sets.** The Agent Architect Professional decision map and nine
  new concepts; nine Gemini Enterprise scenarios; thirteen agent-architecture
  exam questions; business-KPI and metric-chain topics.
- **Housekeeping.** The global keyboard-shortcut layer was removed (with the
  labs' section-search given a real button in its place), and a source-document
  reference was stripped from 97 topic code fields to hold the white-label line.

## First tasks to get your bearings

1. Serve locally: `python3 -m http.server 8000`, then open
   `http://localhost:8000`.
2. Open the **training lab** and step a network training live; open the
   **frames lab** and crash a LangGraph run, then resume from its checkpoint.
3. Open the **cheatsheet**, press **Test yourself**, and drag the roofline.
4. Read one topic end to end in the Q&A bank to see the six-part shape.
5. Skim `assets/lab.js` to see how a lab page gets its shared chrome from one
   file.
