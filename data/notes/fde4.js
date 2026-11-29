/* Revision notes for the FDE bootcamp, day four: the printable PDF is built
   from this file (print.html?lab=fde4). Everything the lab teaches, written to
   be learned and revised: one idea per chapter, then points, steps, numbers,
   traps and words. */
(window.NOTES = window.NOTES || {}).fde4 = {
  lab: 'The FDE bootcamp, day four',
  title: 'Federate it, fence it, plug it in',
  why: 'The first three days were one agent, then many agents, then whether they were any good. Day four asks where all of it lives: one enterprise app every employee opens, the front door. Behind it sit the agents you built, data in more than a hundred and fifty systems reached through connectors, and the controls a security team asks about before a single user is licensed. The day follows a query inwards (how it travels, who was let in, what screens every word, what stops data leaving), then turns the door around to plug in a customer’s own portal and tool servers, and ends with what to do when it goes wrong.',
  picture: 'An office building. Reception checks who you are (identity). The badge opens floors, decided live at each floor (authorisation). Security screens what you carry in and out (Model Armor and content policies). The walls and the one staffed entrance decide where a visitor may arrive from (the service perimeter). The safe holds what is stored under the company’s own key (customer-managed keys). The visitor log proves afterwards who came and went (logs). The goods entrance round the back is the API, where the company’s portal and tool servers plug in under the same rules.',
  onepage: [
    '<b>One front door.</b> Ten agents with ten logins and ten screens is ten things to get wrong; one app makes identity, screening, perimeter and logging a property of the building.',
    '<b>Federate by default.</b> Read each source live, as the person asking; copies go stale, and so do the access lists copied with them.',
    '<b>A query is classified, rewritten, fanned out, de-duplicated, reranked and grounded</b>, and its speed is three clocks: first token, first answer token, last token.',
    '<b>Identity:</b> the provider’s own directory is the default; federate only for ingestion from the Microsoft suite, a session timeout the free tier cannot give, or an estate already federated.',
    '<b>Screen every word in the right place:</b> Model Armor on prompts and replies; a content policy on the connector, so a sensitive document is stopped before the model reads it.',
    '<b>Fence the building:</b> customer-managed keys for what is stored, a service perimeter against exfiltration, org policies on connectors, and logs that are mostly off until you switch them on.',
    '<b>Plug in through the API:</b> streaming assist for portals, an eleven-step authorisation flow for federated connectors, and your own tool server when the data is proprietary.',
    '<b>When it goes wrong,</b> quote the assist token so the provider can read the trace; “different answers each time” is an evaluation problem, not a defect.'
  ],
  chapters: [
    {
      title: 'One front door for the whole company',
      idea: 'Questions at work cross systems. One app every employee uses, with each source plugged in live as the person asking, and fences on who gets in, what the model may see and where it may reach.',
      picture: 'A hotel reception: one desk, and a key for every room behind it. The receptionist does not photocopy every guest’s passport into a drawer; they look at the real record when asked, and only for the person standing there. Some drawers are locked even to reception.',
      steps: {
        title: 'From bolted-on assistants to one front door (the walkthrough)',
        items: [
          ['An assistant per system', 'the drive, the ticket tracker, soon HR: none can answer “which tickets mention the contract in the drive?”'],
          ['One company app', 'the only thing to learn and the only thing to secure'],
          ['The tempting copy', 'copy every file nightly: a contract updated at 10am is quoted wrong until tonight, and copied permissions go stale the same way'],
          ['Federation', 'throw the copy away and read the real file live; nothing to refresh, and the drive decides who sees what'],
          ['Your permissions travel', 'finance gets the budget file, others do not; the app never widens access, only carries it'],
          ['Fence one: who gets in', 'the company sign-in that opens laptop and email; leavers lose access everywhere at once'],
          ['Fence two: what the model sees', 'a content policy on the HR spreadsheet keeps salaries and health notes from the model, whoever asks'],
          ['Fence three: where it may reach', 'a team’s tool server only once its address is on a short, reviewed allow-list']
        ]
      },
      points: [
        'Permissions say <b>who may see a file</b>. A content policy says <b>what may be shown to the model at all</b>. You need both.',
        'An external, customer-facing bot is a different product on a different door.'
      ],
      tables: [{
        title: 'Which layer stops it?',
        head: ['Layer', 'In the building', 'Stops'],
        rows: [
          ['Org policy', 'a head-office rule: no branch installs a side door', 'connectors nobody approved, even by a full project admin'],
          ['IAM', 'the badge for some floors', 'actions a role does not allow'],
          ['Model Armor', 'the guard reading your bag', 'unsafe prompts and replies'],
          ['Service perimeter', 'the fence and single staffed gate', 'access from the wrong network or place; exfiltration'],
          ['Keys and redaction', 'the safe, and the shredder', 'reading stored data without your key; sensitive values'],
          ['Logs', 'the visitor book', 'nothing: they prove what happened']
        ]
      }],
      traps: [
        ['Copying every source into the app is simplest.', 'The copy and its access lists go stale; federation reads the real thing.'],
        ['The app’s permissions protect HR data from the model.', 'Permissions decide who sees it; only a content policy stops the model seeing it.']
      ],
      terms: [
        ['front door', 'the one enterprise app every employee opens'],
        ['connector', 'a ready-made link from the app to one system'],
        ['federation', 'reading each source live, at the moment of the question'],
        ['org policy', 'a constraint every resource beneath inherits, beyond an admin’s reach'],
        ['service perimeter', 'a boundary deciding which identities, from where, may reach the services inside'],
        ['customer-managed key', 'an encryption key the customer creates and controls'],
        ['Model Armor', 'the screening service that allows, blocks or redacts prompts and replies'],
        ['identity provider', 'the system where people prove who they are'],
        ['data store', 'the app’s unit of connected data; one connector, one store']
      ],
      remember: 'One door, live links, three fences: who, what the model sees, where it may reach.'
    },
    {
      title: 'Life of a query: from search-first to agent-first',
      idea: 'The first design copied everything into indexes before anyone could ask. The second hands the question to a root agent whose connectors are agents talking to each source live.',
      picture: 'A good librarian. You ask one question; she rephrases it two or three ways, sends an assistant to each shelf at once, throws out duplicate copies, keeps the three most relevant, and answers with page numbers. The assistant sent with your exact wording finds the book whose title you got right and she got wrong.',
      points: [
        '<b>Search-first:</b> ingestion jobs copied data and access lists into the provider’s indexes. The flaw was effort against return: copy, rework schemas, rebuild indexes, keep a stale copy fresh (hours at best, usually a day), and pay for it.',
        '<b>Agent-first:</b> a root agent with a dedicated agent per connector (search, calendar, tickets), built on the agent kit, reaching sources live through a federated search service.',
        'Federation, arriving with the tool protocol, grew the catalogue from a few dozen to <b>over 150</b> connectors in a year: a connector became a thin adapter, not a pipeline.',
        'An agent reaches the conversation <b>as a tool</b> (the caller sees only its output) or by <b>context injection</b> (it may modify the shared context).',
        'Coming: a planner-plus-skills design that flattens the tree, and <b>long-running agent nodes</b> (private preview) that run a task for up to a day in a sandboxed machine. Not needed for most cases yet.'
      ],
      steps: {
        title: 'What happens to one question',
        items: [
          ['Classify the intent', 'does it want an answer, and which route: fast or thinking'],
          ['Rewrite', 'spelling, expansion, splitting a compound question; keep the original as a variant too'],
          ['Fan out', 'several variants to indexed and federated sources at once'],
          ['De-duplicate', 'collapse hits pointing at the same document address'],
          ['Rerank', 're-score against the rewritten query; drop below the threshold'],
          ['Ground and answer', 'blend the top few into context; answer with citations and a grounding score']
        ]
      },
      tables: [{
        title: 'Ingest or federate?',
        head: ['', 'Ingestion', 'Federation'],
        rows: [
          ['What happens', 'crawls the source, copies data and access lists into a store and index', 'asks the source live with the user’s own token'],
          ['Freshness', 'stale until the next crawl', 'always current'],
          ['Permissions', 'copied, and you own keeping them right', 'decided by the source; a 403 passes straight back'],
          ['Use when', 'no live permission-aware API, a static corpus, or a regulator wants the copy under your keys', 'by default']
        ]
      }, {
        title: 'The three clocks',
        head: ['Clock', 'Measures', 'Moved by'],
        rows: [
          ['TTFT', 'until the first chunk of anything, text or thought', 'streaming thoughts (and nothing else)'],
          ['TTFA', 'until the first chunk of the visible answer', 'less thinking, fewer steps'],
          ['TTLT', 'the whole response', 'capping tool responses, caching the tool list, parallel steps, lower thinking']
        ]
      }],
      numbers: [
        ['150+', 'connectors behind the front door'],
        ['1 day', 'how long a long-running agent node may work on a task']
      ],
      traps: [
        ['The rewritten query is always better.', 'Keep the original as a variant; the exact wording sometimes wins.'],
        ['Stream the thoughts to make it fast.', 'That moves only time to first token. A 30-second answer is usually the second turn re-reading a 50 KB tool response.']
      ],
      terms: [
        ['ingestion connector', 'copies data and access lists into a store the provider holds'],
        ['federated connector', 'asks the source live with the user’s token; nothing copied'],
        ['access list (ACL)', 'who may read what, as the source records it'],
        ['stale window', 'how long a change at the source takes to show through the app'],
        ['intent classification', 'deciding whether and how to answer'],
        ['query rewrite', 'spelling, expansion and splitting into sub-questions'],
        ['reranking', 're-scoring every hit and dropping those below a threshold'],
        ['grounding score', 'how much of the answer is supported by its citations'],
        ['TTFT, TTFA, TTLT', 'time to first token, first answer token, last token'],
        ['prefill', 'the model reading the prompt before writing; grows with the prompt']
      ],
      remember: 'Classify, rewrite, fan out, de-duplicate, rerank, ground; and read all three clocks.'
    },
    {
      title: 'Who gets in: two kinds of pass',
      idea: 'Authentication belongs to the identity provider, authorisation to IAM, serving to the licence, and under federation the source decides live which documents you may read.',
      picture: 'A company badge against an old employer’s pass. The badge works at every door and never changes when someone marries and changes their name. The old pass works at the one door it was configured for, until the name on it changes and the building thinks a stranger has arrived.',
      points: [
        '<b>Admins</b> sign in to the console, command line, API or infrastructure as code and need cloud IAM roles. <b>End users</b> sign in to the app and need an identity, the enterprise-user (or restricted-user) role, and a <b>licence</b> assigned at a project and location.',
        '<b>Cloud Identity</b>: the provider’s directory; people and groups are synced into accounts that work for every product.',
        '<b>Workforce Identity Federation</b>: bring your own provider into a workforce pool; nothing is created, and it works only for specific products. Both support single sign-on.',
        'With federation there is an extra hop: the provider’s token goes to the <b>security token service</b>, which returns a cloud token.',
        'The advice flipped: launched (end of 2024) with ingestion only; federated connectors became the general recommendation by autumn 2025; by spring 2026 <b>Cloud Identity is the default</b> and federation the exception.',
        'Why the directory: it supports federated connectors with no access lists, the mobile app, type-ahead sharing, and <b>immutability</b>: a renamed email is harmless for an account and catastrophic for a pool whose subject is the email.'
      ],
      tables: [{
        title: 'The three real reasons to still federate',
        head: ['Reason', 'Why'],
        rows: [
          ['Ingestion from the Microsoft suite', 'its copied access lists carry group identifiers only that directory can resolve'],
          ['A required session timeout', 'the free tier fixes it at 60 minutes; configuring it is premium, about $6 per user per month'],
          ['The customer said so', 'mostly right; custom apps calling the API are now fully supported by the directory']
        ]
      }],
      steps: {
        title: 'Federated path watchpoints',
        items: [
          ['Map every identifier', 'an ingestion connector needs, or access lists will not match'],
          ['SAML to OIDC', 'is a new provider under the same pool; licences follow the subject; connectors unaffected'],
          ['OIDC for mobile', 'required for the mobile app with your own identity'],
          ['Over 150 groups', 'the groups claim is redacted from the token entirely'],
          ['Provision the pool', 'a sync of users and groups fixes the redaction and gives sharing type-ahead']
        ]
      },
      numbers: [
        ['60 min', 'idle timeout on the directory’s free tier'],
        ['~$6', 'per user per month to configure it'],
        ['150', 'groups before the groups claim is redacted']
      ],
      traps: [
        ['Federate the users so permissions match the source.', 'With federated connectors the user signs in at the source anyway; the directory only has to protect the app.'],
        ['An email change is harmless.', 'In a pool keyed on email the person becomes a new principal and loses licence, history and shares.'],
        ['Memorise the configuration steps.', 'Keep the documentation open; every identity provider spells them differently.']
      ],
      terms: [
        ['Cloud Identity', 'the provider’s own directory'],
        ['Workforce Identity Federation', 'bring-your-own identity into a workforce pool'],
        ['assertion', 'the signed statement of who the user is'],
        ['security token service', 'exchanges an external assertion for a cloud token'],
        ['subject', 'the attribute a pool uses as the person’s identity'],
        ['groups claim', 'the list of groups in the token'],
        ['provisioning (SCIM)', 'syncing users and groups into the pool'],
        ['principal set', 'the pool-level identity IAM, the perimeter and sharing use'],
        ['OIDC and SAML', 'the two sign-in protocols a pool accepts; mobile needs OIDC']
      ],
      remember: 'Company badge by default; federate only for a reason you can name.'
    },
    {
      title: 'Screen every word, in the right place',
      idea: 'There are two places to check sensitive data, and they catch different things: Model Armor on the prompt and reply at the app, and a content policy on documents at the connector.',
      picture: 'Checking a parcel at the warehouse gate rather than at the customer’s door. The gate check means it never enters the building. The door check still works, but by then the parcel has been on the conveyor, through the sorting hall and in the van, and the camera footage is kept for sixty days.',
      steps: {
        title: 'Five checkpoints for one query',
        items: [
          ['One: the prompt', 'Model Armor’s prompt template with its inspection template'],
          ['Two: rewrite and fetch', 'the query is rewritten; the connector fetches documents'],
          ['Three: the content policy', 'on the connector: labels, information types, images, before the model reads'],
          ['Four: the model', 'reads only what survived'],
          ['Five: the reply', 'Model Armor’s response template']
        ]
      },
      points: [
        'Model Armor is four detectors behind one policy: <b>content safety</b>, <b>sensitive data</b> (150 built-in types plus custom), <b>prompt injection and jailbreak</b>, and <b>malware and unsafe links</b>. Included in every edition; US and EU locations.',
        'A response template at step five sees the HR spreadsheet only after it passed through the engine, the model’s context and possibly the <b>60-day</b> history. A content policy at step three stops it first.',
        'Data arriving through connectors and indirect injection hidden in retrieved documents are <b>not</b> scanned by Model Armor; the content policy is what sits there.',
        'The model’s own safety may decline a jailbreak, but a customer who wants to see the attempt, or show nothing, needs Model Armor in front with logging on.',
        'A wrongly overshared “secrets” file is a <b>classification</b> problem, not a model problem: label confidential files and block on the label.',
        'A content policy handles bigger files, document and sensitivity labels, allow and block rules, 200+ classifiers including image safety, and text inside images. It does not cover ingested connectors or actions yet.'
      ],
      tables: [{
        title: 'Model Armor best practices',
        head: ['Do', 'Why'],
        rows: [
          ['Advanced sensitive-data setting with a custom inspection template', 'the basic one is for demos'],
          ['Enable Model Armor’s own logging', 'the app’s log lacks severity and prompt-or-response'],
          ['Separate prompt and response templates', 'they need different detectors'],
          ['Multi-language support', 'or a jailbreak in another language walks through'],
          ['Confidence high, audit the logs', 'fewer false positives'],
          ['Disable prompt injection on the response template', 'a reply quoting “ignore my previous message” is not an attack'],
          ['Inspect-only as a dry run or last resort', 'for customers who cannot tolerate blocking']
        ]
      }],
      numbers: [
        ['4 MB', 'files above this are skipped by Model Armor and fail open'],
        ['~10,000', 'tokens per filter for injection and safety; about 130,000 for sensitive data'],
        ['10 / 30 MB', 'plain text and rich documents a content policy accepts'],
        ['60 days', 'conversation history is kept'],
        ['150', 'built-in sensitive information types'],
        ['200+', 'classifiers in a content policy']
      ],
      traps: [
        ['A Model Armor template on the app is enough for the HR spreadsheet.', 'The reply check comes after the model read it; put a content policy on the connector.'],
        ['The screening caught the six-megabyte PDF.', 'Over 4 MB it is skipped and fails open, and images inside PDFs are not scanned. Shard large files first.'],
        ['Turn on prompt-injection detection everywhere.', 'Not on responses: quoted emails trip it.']
      ],
      terms: [
        ['template', 'a named Model Armor configuration'],
        ['PIJB', 'the prompt-injection and jailbreak detector'],
        ['RAI', 'responsible-AI content safety categories'],
        ['inspection template', 'which sensitive types to look for, and how likely a match must be'],
        ['de-identification template', 'what to do with a match: mask, tokenise, replace'],
        ['content policy', 'a sensitive-data scan on a connector’s documents before the model sees them'],
        ['indirect prompt injection', 'an instruction hidden in a retrieved document'],
        ['sensitivity label', 'a classification stamped on a file by its document suite'],
        ['likelihood', 'how confident the scanner must be; very likely suits an exact label'],
        ['action', 'an agent writing out to another system']
      ],
      remember: 'Stop the parcel at the gate: content policy on the connector, Model Armor on the words.'
    },
    {
      title: 'The perimeter: keys, the fence, head-office rules, the logbook',
      idea: 'Four controls sit outside the model entirely, and each answers a different question a security team will ask.',
      picture: 'A fence with one staffed gate. The gate list says which vans may enter (the ingress rule). A sign at the top saying anyone from this town may come in overrides the gate list, which is why it is not recommended. The fence does nothing about the shop window facing the street (web grounding), and a van leaving the yard needs its own pass (actions and the egress rule).',
      tables: [{
        title: 'Customer-managed keys',
        head: ['Topic', 'Rule'],
        rows: [
          ['Kinds', 'a key in the cloud key service, in a hardware security module, or in an external key manager'],
          ['Covers', 'access tokens, indexed content, action authorisation data, session data kept 60 days'],
          ['Order (cannot be undone)', 'register keys in project settings, choose the key when the data store is created, assign the store, let the service agent encrypt and decrypt'],
          ['Limits', 'regional locations only; a store’s key never changes; rotation breaks a third-party connector today; a store made before the key can never be protected'],
          ['When it matters', 'when you ingest; under federation the app stores little']
        ]
      }, {
        title: 'Org policies for connectors',
        head: ['Constraint', 'What it does'],
        rows: [
          ['Allowed data sources', 'restricts which connector types may be deployed; on by default inside a perimeter'],
          ['Disable custom tool-server connectors', 'blocks bring-your-own tool servers; enforced everywhere by default'],
          ['Allowed egress domains', 'limits the domains tool servers and connectors may reach']
        ]
      }, {
        title: 'The logbook',
        head: ['Log', 'Default', 'Answers'],
        rows: [
          ['Admin activity', 'always on', 'who configured what'],
          ['Data access', 'off: enable', 'who read what'],
          ['User prompt log', 'off: enable, pick 30, 60 or 90 days, sink for longer', 'what users asked and what agents did'],
          ['Model Armor verdicts', 'off: enable', 'severity, and prompt or response']
        ]
      }],
      points: [
        'The <b>service perimeter</b> exists to stop exfiltration that IAM, network controls and org policies all let through. An ingress rule for the VPN range locks the app to the office network, at no extra charge.',
        'A fully authorised employee abroad gets a generic error; only the logs say <b>blocked by the perimeter</b>. Add the perimeter after the app exists: build the house, then the fence.',
        'The perimeter cannot block web grounding, and blocks <b>actions</b> until each is allow-listed on egress.',
        'Org policies are inherited from above, so even an admin with full project rights is refused; they apply at creation and are <b>not retroactive</b>.',
        'Sensitive data is <b>not filtered</b> from usage logs: mask before they reach a central data lake.'
      ],
      traps: [
        ['Put a top-level access level on the perimeter.', 'It overrides the ingress rules.'],
        ['Rotate the customer key whenever you like.', 'Rotation breaks a third-party connector on a single-region key today.'],
        ['Logging is on by default.', 'Only admin activity is.']
      ],
      terms: [
        ['KMS, HSM, EKM', 'keys in the cloud service, in a hardware module, or outside the cloud'],
        ['key version rotation', 'replacing key material on a schedule'],
        ['ingress rule', 'who may come into the perimeter, from where, to do what'],
        ['egress rule', 'what inside the perimeter may reach outside'],
        ['access level', 'a named condition such as an IP range, country or device policy'],
        ['exfiltration', 'data carried out to somewhere it should not go'],
        ['inheritance', 'a policy above applies to every project beneath'],
        ['retroactive', 'applying to things that already exist; these policies do not'],
        ['log sink', 'a route copying logs to cheaper storage for longer keeping']
      ],
      remember: 'Keys for the copy, a fence for the exits, rules from above, and switch the logs on.'
    },
    {
      title: 'Plug it in: the API, the flow, your own tool server',
      idea: 'Customers want the assistant inside their own portal and their own data behind it. Everything goes through the API, and federated connectors need an authorisation flow a custom portal must copy.',
      picture: 'Signing a visitor in for a partner company. Your reception (the UI) asks your back office (the backend) which partners the visitor is cleared with; the building’s registry (the API) answers; the partner’s security desk (the third-party server) checks identity; a neutral porter (the redirect handler) walks the signed slip back; the registry files it.',
      points: [
        'Two API methods: <b>streaming assist</b> (recommended: a real-time multi-turn conversation, what the app’s own front end uses) and <b>search</b> (a results list). A licence per calling user.',
        'A federated connector works only for a user who has signed in at the source and consented. The <b>federated-connector authorisation flow</b> (private preview) lets a custom portal do it: the provider’s shared backend handles the redirect.',
        'In practice: capture the user’s cloud token at login, read the widget configuration for each connector’s state and authorisation URL, let the user click through, call acquire-and-store-refresh-token, then mark the connector authorised in the engine’s user data.',
        'A <b>bring-your-own tool server</b> is registered by public URL with authorisation details (offline access and a consent prompt so a refresh token exists, PKCE), then behaves like any data store for a no-code agent.',
        'The fourth question is use-case first: do you need a connector at all? A career-coach agent or a deal advisor can be a tool server plus the no-code designer, or an agent with the integration connectors.'
      ],
      steps: {
        title: 'The eleven-step authorisation flow',
        items: [
          ['UI loads from the backend', ''],
          ['Backend asks the API', 'for the engine’s connectors'],
          ['API returns them', 'with an authorisation URL for any not yet authorised'],
          ['UI shows Authorise', 'wherever a URL came back'],
          ['User clicks', 'a pop-up opens the third party’s consent flow'],
          ['Third party redirects', 'to the provider’s handler after login and consent'],
          ['Handler posts back', 'code and state to the parent window'],
          ['UI calls the backend', 'with them'],
          ['Backend calls the API', 'which exchanges the code for a refresh and an access token'],
          ['API reports authorised', 'to the backend'],
          ['Backend tells the UI', 'which shows Unauthorise']
        ]
      },
      tables: [{
        title: 'Ready-made connector or your own tool server?',
        head: ['', 'Ready-made connector', 'Your own tool server'],
        rows: [
          ['Speed to value', 'instant, plug and play', 'slower, developer-led'],
          ['Data scope', 'curated: mail, calendar, documents, incidents, projects', 'deep: proprietary databases, legacy systems, live telemetry'],
          ['Maintenance', 'the provider', 'you'],
          ['Picture', 'a takeaway meal', 'a fully stocked commercial kitchen']
        ]
      }],
      numbers: [
        ['11', 'steps in the federated-connector authorisation flow'],
        ['5', 'components: UI, backend, enterprise API, redirect handler, third-party server']
      ],
      traps: [
        ['Let the custom portal handle the redirect itself.', 'The provider’s handler receives it and relays completion over the API.'],
        ['Register the tool server without offline access.', 'Then no refresh token exists and access lapses.'],
        ['A tool server will replace the ready-made connectors.', 'Pick by use case: standard objects suit connectors; proprietary data suits a tool server you can maintain.']
      ],
      terms: [
        ['streaming assist', 'the API method for a real-time conversational exchange'],
        ['widget configuration', 'the per-user view of connectors and their authorisation state'],
        ['authorisation code', 'the short-lived code returned after consent, exchanged for tokens'],
        ['state', 'an opaque value tying the callback to its request'],
        ['refresh token', 'the long-lived credential for fetching new access tokens'],
        ['offline access', 'the parameter that makes the provider issue a refresh token'],
        ['PKCE', 'an extra proof step in the authorisation-code flow'],
        ['integration connectors', 'the kit’s managed adapters to enterprise applications'],
        ['engine user data', 'the per-user record that marks a connector authorised']
      ],
      remember: 'Streaming assist for the portal, eleven steps for consent, a kitchen only if you will cook.'
    },
    {
      title: 'When it goes wrong',
      idea: 'The app is managed, so you may not see why an answer was wrong. Quote the assist token and the provider can reconstruct the whole conversation; inconsistent answers are an evaluation question.',
      picture: 'A mechanic’s diagnostic printout. The customer says the car is slow; the printout says the engine is fine and the handbrake was on. Reading the printout is the skill; the complaint is only where you start.',
      points: [
        'Open the chat, copy its <b>assist token</b>, raise a support ticket quoting it.',
        'The provider’s debugger shows the answer, citations against every source retrieved with relevance scores, the personal context assembled, the connectors and tool calls with response sizes, per-agent model metrics (tokens, cache reads and hits, latency), and the planner’s steps and thoughts.',
        'If the same question runs on an agent <b>you</b> deployed on the agent runtime, you have all of this yourself in its traces.',
        '“Different answers each time” is an <b>evaluation</b> problem: an open-source evaluation framework drives the app’s API in batch, measures the latency clocks, grounding and quality rubrics, and compares configurations before you hand one over.'
      ],
      traps: [
        ['Inconsistent answers are a bug to report.', 'Measure consistency per configuration with the evaluation framework and choose one.'],
        ['Support can read all your users’ content.', 'They see enough to name the agent, skill, tool and token cost, not your content beyond that.']
      ],
      terms: [
        ['assist token', 'the identifier of one conversation, used to reconstruct it'],
        ['user-visible citations', 'the sources the answer cited, not every source retrieved'],
        ['prefill cache', 'reuse of an already-read prefix; reads, writes and hits reported per call'],
        ['thinking budget', 'how much deliberation the model was allowed']
      ],
      remember: 'Bad answer: quote the token. Different answers: run the evaluation.'
    }
  ],
  check: [
    ['Why one enterprise app rather than each team its own agent?', 'Identity, screening, perimeter and logging become properties of the building, not each room, and 150+ connectors are already behind it.'],
    ['Ingest or federate?', 'Federate by default: nothing copied, permissions decided live, a 403 passed straight back. Ingest only with no live permission-aware API, a static corpus, or a regulator wanting the copy under your keys.'],
    ['Walk me through a query.', 'Classify and route, rewrite and split (keeping the original), fan out in parallel, de-duplicate by address, rerank and drop below the threshold, ground on the top few, answer with citations and a grounding score.'],
    ['The app takes thirty seconds. What do you look at?', 'The latency lanes: usually a second turn re-reading a large tool response. Cap it, cache the tool list, run steps in parallel, lower thinking. Streaming thoughts only moves time to first token.'],
    ['Which identity should the customer use?', 'The provider’s directory by default. Federate only for Microsoft-suite ingestion, a session timeout the free tier cannot give, or an existing federated estate.'],
    ['A user changed their email and lost their notebooks. Why?', 'The pool’s subject was the email, so they became a new principal; a directory account survives a rename.'],
    ['Group-based access stopped working for one power user.', 'Above 150 groups the groups claim is redacted; provision users and groups into the pool.'],
    ['The customer needs a four-hour session.', 'The free tier fixes 60 minutes; configuring it costs about $6 per user per month, or federate so their provider owns the session.'],
    ['Is a Model Armor template on the app enough for the HR spreadsheet?', 'No. Put a content policy on the connector, which stops the document before the model reads it.'],
    ['Model Armor keeps blocking harmless replies.', 'Disable prompt-injection detection on the response template, set confidence high, use separate templates and a custom inspection template, trial in inspect-only with logging.'],
    ['The screening missed a six-megabyte PDF.', 'Model Armor skips files over 4 MB and fails open; a content policy takes 30 MB with text recognition. Shard large files.'],
    ['They want their own keys. What matters?', 'Regional location, keys registered before any store is created, the key chosen at creation, the service agent able to encrypt and decrypt. The store’s key never changes, and rotation breaks a third-party connector today.'],
    ['Lock the app to the office network.', 'A service perimeter with an ingress rule for the VPN range, added after the app exists; no top-level access level; actions need egress allow-listing.'],
    ['An admin connected a mailbox nobody approved.', 'Org policies inherited from above: allowed data sources, the tool-server constraint, allowed egress domains. Applied at creation, not retroactive.'],
    ['Which logs do we turn on?', 'Admin activity is always on; enable data access, the user prompt log with a retention and a sink, and Model Armor verdicts; mask before the data lake.'],
    ['Embed the assistant in our portal.', 'Streaming assist through the API with a licence per user; for federated connectors, the backend reads the widget configuration and completes the authorisation flow.'],
    ['Connector or bring-your-own tool server?', 'A connector for standard objects; a tool server for proprietary data you can maintain, registered with offline access; or an agent with integration connectors. The use case decides.'],
    ['The app gives different answers each time.', 'An evaluation problem: run the evaluation framework per configuration. For one bad answer, raise a ticket with the assist token.']
  ]
};
