/* Revision notes for the Gemini Enterprise rollout lab: the printable PDF is
   built from this file (print.html?lab=gemini). Everything the lab teaches,
   written to be learned and revised: one idea per chapter, then points,
   steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).gemini = {
  lab: 'Gemini Enterprise rollout',
  title: 'Identity, data, guardrails and the people',
  why: 'A company’s knowledge is scattered across a wiki, a shared drive, a ticketing tool, the customer records and years of email. Gemini Enterprise puts one question box in front of all of it and answers from the documents each person is already allowed to see. Half the project is plumbing that must be right before anyone logs in; the other half is getting several thousand people to use it.',
  picture: 'Opening a library for a whole town. The first decision is the <b>membership card</b>, because every shelf’s rules depend on knowing who holds it. Then the shelves are stocked, <b>each book with its own borrower list</b>, a <b>librarian checks</b> what goes out, and a few <b>keen readers</b> show everyone else it is worth the walk.',
  onepage: [
    'It answers <b>grounded</b> in your documents, with sources, so the deployment is mostly an <b>access problem</b>, not an AI problem.',
    'Turn on the <b>Discovery Engine API</b> first. Employees get <b>Discovery Engine User</b>; only the deployment engineer gets <b>Admin</b>.',
    '<b>Your data picks the identity provider:</b> any Google Workspace source forces Google Identity; ingesting Microsoft 365 forces federation with Entra ID; mobile access forces OIDC.',
    '<b>Workforce</b> Identity Federation is for people; <b>Workload</b> Identity Federation is for machines. OIDC rotates keys by itself; SAML certificates expire on a date nobody remembers.',
    'Raise <b>backend timeouts to three to five minutes</b>: generative answers routinely pass the old thirty seconds. Keep streaming on. Fence with VPC Service Controls; check arrivals with Context-Aware Access.',
    'Prefer <b>ingestion</b> for day-one value. Cloud Storage and BigQuery connectors show <b>everything to everyone</b> until access control lists are enabled.',
    'Agents <b>draft and wait</b> for you to authorise; Agent Designer lets business users build them in plain words.',
    '<b>Model Armor</b> screens both directions with different templates; floor settings set a silent minimum.',
    'Search fixes: filters remove, boosts and the Ranking API reorder, Check Grounding flags unsupported claims, search tuning teaches your vocabulary.',
    'A perfect deployment nobody uses has failed: <b>Prepare, Excite, Activate, Expand, Transform</b>, top-down and bottom-up together, led by an executive sponsor.'
  ],
  chapters: [
    {
      title: 'The problem, and the rollout in one walk',
      idea: 'One question box over every system, answering only from what the asker may already read. Get identity and connector permissions right and it is safe by construction; get them wrong and you have a very fast document leak.',
      points: [
        'The flow is also the build plan: <b>interface, reasoning, data, actions</b>, wrapped in identity, networking and security.',
        '<b>It is not a chatbot:</b> it does multi-step work, breaks requests into parts and calls your systems through their APIs. That is what agent means here.',
        '<b>It does not act without you:</b> before scheduling or sending, it produces a draft in the chat and waits for you to authorise. Human supervision is the mechanism, not a promise.'
      ],
      steps: {
        title: 'Rolling it out (the walkthrough)',
        items: [
          ['Four systems that do not talk', '"What did we promise this customer last year?" is split across the wiki, a drive folder, the customer record and an email thread.'],
          ['The sign-in decision', 'decided first, because every permission check for years rests on it. A Google office suite means Google’s own sign-in.'],
          ['Federation and programs', 'with Microsoft 365 data copied in, the answer would be federation. A nightly job gets a workload identity, never a person’s login.'],
          ['Connect each source', 'wiki and customer records copied in with reader lists; drive and email asked live. A pilot of twelve starts.'],
          ['Answers carry the asker’s permissions', 'the account owner sees contract terms, a colleague only public notes. Test with two real accounts before launch.'],
          ['Screen both directions', 'tricks caught on the way in, a leaked password from an old email caught on the way out.'],
          ['Adoption is a people job', 'a sponsor, a champion per team, weekly measurement: weekly users climb from 12 to 300.']
        ]
      },
      numbers: [
        ['12 → 300', 'weekly users once a sponsor and champions took it on'],
        ['4', 'connectors in the walkthrough: two copied, two asked live']
      ],
      traps: [
        ['Index everything, regardless of permissions.', 'Every answer must come only from what that person may already read.'],
        ['Let a program sign in as a person.', 'When that person leaves the job dies, or keeps running under their name.']
      ],
      terms: [
        ['grounded', 'answering from your documents, with sources'],
        ['provisioning', 'switching the service on in the first place'],
        ['connector', 'a link to one of your systems so its content can be searched'],
        ['data store', 'the app’s unit of connected data: one connector, one store'],
        ['agent', 'something that does a job for you rather than just answering'],
        ['workload identity', 'an identity a program uses to prove who it is']
      ],
      remember: 'It is an access project first: know who is asking before you search for them.'
    },
    {
      title: 'Provisioning: one API switch, two very different roles',
      idea: 'Nothing exists until the Discovery Engine API is enabled. Then two similar-sounding roles separate using the assistant from deciding what the whole company can search.',
      picture: 'Handing out office keys: most people need the front door key; almost nobody needs the key to the room where the locks are changed.',
      tables: [{
        title: 'The two roles',
        head: ['Role', 'Who gets it', 'What it lets them do'],
        rows: [
          ['Discovery Engine Admin', 'the deployment engineer, and very few others', 'create connectors, configure the interface, set up agentic actions: decide what it sees and does'],
          ['Discovery Engine User', 'every employee who uses it, granted in bulk', 'open it and ask things']
        ]
      }],
      traps: [
        ['Grant Admin because a user could not get in.', 'Admin can connect a new data source: a decision about what the whole company can suddenly search.'],
        ['Enabling the API shows real progress.', 'It is a two-minute job that blocks everything; a poor measure of how far along you are.']
      ],
      terms: [
        ['Discovery Engine API', 'the engine underneath the product; must be enabled first'],
        ['IAM role', 'a named bundle of permissions'],
        ['service account', 'a login used by a program rather than a person']
      ],
      remember: 'Users ask; Admins decide what everyone can search.'
    },
    {
      title: 'Identity choice: your data sources choose for you',
      idea: 'Teams arrive with a preferred identity provider. Which systems you connect often overrules it, so establish the answer in week one.',
      picture: 'Choosing a front door lock when the building already has fire regulations: you may have a favourite brand, and the regulations decide.',
      tables: [{
        title: 'What forces what',
        head: ['Condition', 'Forces', 'Why'],
        rows: [
          ['Any Google Workspace or Google first-party source', 'Google Identity, no alternative', 'those sources enforce per-user permissions against a Google identity'],
          ['Ingesting from Microsoft 365', 'federation with Entra ID', 'the permissions are Entra’s; carrying who-can-see-what through ingestion needs that identity'],
          ['M365 federated connectors instead of ingesting', 'Google Identity, federation as fallback', 'the source applies its own permissions at query time'],
          ['Mobile app access needed', 'OIDC; SAML will not do', 'SAML is a browser redirect; mobile needs OIDC’s token flow'],
          ['Web only', 'SAML or OIDC', 'choose on operations: key rotation usually decides']
        ]
      }],
      points: [
        '<b>Google Identity:</b> accounts live in Google; simplest path; mandatory with Gmail, Drive or Calendar.',
        '<b>Workforce Identity Federation:</b> people keep signing in with Okta, Entra ID or an in-house ADFS server, and Google trusts that provider, over SAML 2.0 or OIDC.',
        'Finding this out in month three means redoing the security, identity and connector work.'
      ],
      terms: [
        ['Google Workspace', 'Google’s office apps for a company: Gmail, Drive, Calendar, Docs'],
        ['ingestion', 'copying content in so it can be searched'],
        ['federated connector', 'asks the source live with the user’s own token; nothing copied'],
        ['SAML / OIDC', 'two standard languages sign-in systems speak to each other in']
      ],
      remember: 'Google sources mean Google sign-in; ingested Microsoft 365 means Entra federation; mobile means OIDC.'
    },
    {
      title: 'Federation: borrowing somebody else’s front desk',
      idea: 'Google holds a trust relationship instead of accounts: whoever the company’s provider vouches for, Google believes.',
      picture: 'Entering a conference on a partner company’s badge: their reception vouches for you, the desk checks the voucher is genuine and addressed to them, and only then does anyone check which rooms you may enter.',
      points: [
        '<b>Workforce</b> Identity Federation is for people (employees, contractors, a vendor’s test team). <b>Workload</b> Identity Federation is for machines, such as a CI/CD pipeline deploying without a stored key.',
        'A <b>pool</b> holds external identities, one per environment, with shared settings such as session duration. A <b>provider</b> inside it says "trust Okta": protocol, issuer, audience, and attribute mapping.',
        'An <b>attribute condition</b> is a yes-or-no test on incoming claims, run before any IAM policy. <code>assertion.aud == \'prod-app\' || assertion.aud == \'test-app\'</code> admits users from <b>either</b> app; it is not AND and does no auditing.',
        'In mappings the <b>Google name goes on the left</b> (google.subject = assertion.email). A single person is <b>principal://</b>; a group sharing an attribute is <b>principalSet://</b>.'
      ],
      tables: [{
        title: 'OIDC or SAML',
        head: ['', 'OIDC', 'SAML 2.0'],
        rows: [
          ['You configure', 'an issuer URI and a client ID (the audience)', 'a metadata XML file from the provider'],
          ['Key rotation', 'Google checks the discovery URL for new keys by itself', 'someone must upload a new certificate before the old expires'],
          ['Mobile', 'yes', 'no'],
          ['Suits', 'modern providers with a discovery endpoint', 'legacy estates, such as on-premises ADFS behind a strict firewall']
        ]
      }, {
        title: 'Errors and what they really mean',
        head: ['Error', 'Really wrong'],
        rows: [
          ['Invalid Issuer', 'string exactness: usually a trailing slash on one side only'],
          ['Token Exchange Failed: Invalid Audience', 'step 3 of 5, the exchange: the client ID does not match the token’s audience'],
          ['Audience in the assertion does not match', 'the provider’s admin pasted the wrong string on their side'],
          ['400: Invalid Redirect URI', 'the assertion consumer service URL is wrong on the provider side ("the page just spun")'],
          ['google.subject must be a string', 'a mapping error: the claim is an array or missing'],
          ['Logged in, then permission denied', 'the CLI is pointed at the wrong project']
        ]
      }],
      traps: [
        ['A SAML certificate is set and forget.', 'It expires on a date nobody remembers and locks out every federated user at once.'],
        ['The issuer is trusted, so the client ID is unnecessary.', 'The audience says who the token was minted for and stops reuse elsewhere.'],
        ['Sessions extend while work is running.', 'A one-hour session kills a ninety-minute script at sixty minutes. Long jobs need a workload identity.']
      ],
      terms: [
        ['Workforce Identity Federation', 'Google trusting an outside provider for people'],
        ['Workload Identity Federation', 'the same idea for machines and pipelines'],
        ['pool', 'a container for external identities, one per environment'],
        ['provider', 'one identity source inside a pool'],
        ['issuer', 'who issued the badge, as a URI that must match exactly'],
        ['audience', 'who the badge was issued for'],
        ['claim', 'a fact the sign-in system asserts, such as an email'],
        ['attribute mapping', 'turning their claims into names Google understands'],
        ['attribute condition', 'a yes-or-no admission test before IAM'],
        ['principal / principalSet', 'one named person / a group sharing an attribute'],
        ['security token service', 'the exchange that turns an outside assertion into a cloud token'],
        ['key rotation', 'replacing signing keys before they expire']
      ],
      remember: 'People are workforce, machines are workload; OIDC rotates itself, SAML waits for a diary entry.'
    },
    {
      title: 'Networking: timeouts, streaming, a fence and a door check',
      idea: 'Corporate equipment drops any request over about thirty seconds. Generative answers routinely take longer, so the hard questions fail while short ones work.',
      picture: 'A phone system that hangs up after thirty seconds of silence: fine for a quick question, fatal if the other person is looking something complicated up.',
      tables: [{
        title: 'Four controls',
        head: ['Control', 'In plain terms', 'Stops'],
        rows: [
          ['VPC Service Controls', 'a virtual fence around the managed services', 'data leaving the perimeter, even with a valid credential used from the wrong place'],
          ['Context-Aware Access', 'a zero-trust check at request time: device health, location, live signals', 'a correct password on a jailbroken laptop in an unexpected country'],
          ['Raised backend timeouts', 'three to five minutes, not thirty seconds, on every load balancer and firewall', 'your own infrastructure cutting long answers'],
          ['Streaming', 'the answer arrives in chunks as it is written', 'the feeling of slowness; it also keeps the connection visibly alive']
        ]
      }],
      traps: [
        ['Turn off streaming to simplify the network.', 'It removes what makes a forty-second answer acceptable and what reassures idle timers.'],
        ['Nothing in the logs, so it is the product.', 'Long answers cut mid-way point at network timeouts.']
      ],
      terms: [
        ['backend timeout', 'how long network equipment waits before assuming failure'],
        ['streaming', 'sending the answer a piece at a time'],
        ['VPC Service Controls', 'a perimeter around managed services'],
        ['Context-Aware Access', 'checking each arrival’s device and context, not just identity']
      ],
      remember: 'Three to five minutes, streaming on, a fence round the data, a check at the door.'
    },
    {
      title: 'Data stores: copy it, or go and ask',
      idea: 'Ingestion copies content into an indexed store; federation asks the source live. Federation sounds better, but its quality and speed depend on someone else’s API, so day-one value usually means ingestion.',
      picture: 'Building a library: move the books in, or put up a sign saying which other building to walk to. Moving them is more work and far more reliable.',
      tables: [{
        title: 'Ingestion against federation',
        head: ['', 'Ingestion', 'Federation'],
        rows: [
          ['How', 'copied into a data store and indexed', 'each query sent to the source and answered there'],
          ['Choose when', 'no connector exists, or you need results on a date', 'a good connector exists and data must not be copied'],
          ['Costs', 'storage, ingestion time, a copy to keep in step', 'dependence on the source API for quality and latency; custom connectors where none exist']
        ]
      }],
      points: [
        '<b>The default that catches people out:</b> with Cloud Storage or BigQuery connectors, every app user sees everything they brought in <b>unless access control lists are enabled</b>. Nothing in the product warns you.',
        'Those services hold data per bucket or table, not per document owner, so someone must decide who sees what.',
        '<b>Bucket IAM</b> says who may load documents in, not who may see a result; a prompt instruction is a soft control the document has already slipped past. Use an <b>access-controlled data store</b> that filters each result by the searcher.',
        'Connectors vary: not all support fine-grained permissions or natural-language queries on day one. Say so in the first conversation.',
        'For personal or confidential data, use the <b>security foundation package</b> rather than assembling connector security by hand.'
      ],
      traps: [
        ['Connected data is per-user by default.', 'For Cloud Storage and BigQuery the default is everybody.'],
        ['Tell the model not to show finance files.', 'A soft control. Filter results by identity.']
      ],
      terms: [
        ['ingest', 'copy the content in and index it'],
        ['federate', 'leave it where it is and ask each time'],
        ['ACL', 'the list of who may see which document'],
        ['access-controlled data store', 'a store that filters each result against the searcher'],
        ['bucket IAM', 'storage permissions: who may load documents, not who may see results'],
        ['metadata', 'labels on a document, such as its department'],
        ['soft control', 'a rule the model is asked to follow']
      ],
      remember: 'Copy for day one, and switch the access lists on before real data goes in.'
    },
    {
      title: 'Agents: where they come from, and day-one value',
      idea: 'The gallery holds agents from Google, from your developers, and from business users with Agent Designer. And the assistant is useful before any custom agent exists.',
      picture: 'A temp’s job description. "Help the team" gets someone pleasant who achieves nothing; "give a yes or no, quote the limit, say who to ask if unsure" gets someone useful on day one.',
      tables: [{
        title: 'Three kinds of agent',
        head: ['Source', 'Built by', 'What it means'],
        rows: [
          ['Premade from Google', 'Google', 'ready, maintained for you, not yours to change'],
          ['Made available by your company', 'your developers, often with a development kit', 'full control, real code, an owner who maintains it'],
          ['Created with Agent Designer', 'non-technical business users, in plain words', 'the workflow experts automate it themselves, and nobody reviewed it']
        ]
      }],
      points: [
        'Creating an agent takes three basics: <b>name, goal, instructions</b>. Nearly all the quality lives in the instructions: use proper prompting, not one-liners.',
        'Day one: <b>search everything you may already see</b> (find, extract a fact, summarise, ask, prepare), and <b>bring your own material</b> (upload files, paste images, chat about images, video or code, with internal or web results).',
        '<b>Notebooks</b> turn a pile of documents into a podcast-style audio overview, often the moment a sceptical executive changes their mind.'
      ],
      terms: [
        ['agent gallery', 'the shelf of agents people pick from'],
        ['Agent Designer', 'builds agents from natural-language prompts, no code'],
        ['goal', 'what this agent is for, in one sentence'],
        ['instructions', 'the rules it follows every time'],
        ['notebooks', 'turn documents into an audio overview']
      ],
      remember: 'Name, goal, instructions, and the instructions do the work.'
    },
    {
      title: 'Model Armor: a screen facing both ways',
      idea: 'Model Armor sits between the person and the model and inspects and sanitises everything in transit. The two directions look for different things, so they need different templates.',
      picture: 'Scanners at a building entrance and exit: the one coming in looks for weapons, the one going out for stolen property. Setting both to look for weapons wastes everyone’s time at the exit.',
      tables: [{
        title: 'Four detections',
        head: ['Detection', 'Catches', 'Direction'],
        rows: [
          ['Malicious URL', 'phishing pages, malware downloads', 'both'],
          ['Prompt injection and jailbreak', 'instructions to make the model ignore its rules', 'input only: these attacks start in the prompt'],
          ['Sensitive data protection', 'personal and financial identifiers; basic covers a fixed set, advanced uses an inspection template', 'both'],
          ['Responsible AI', 'hate speech, dangerous, sexually explicit, harassment, each with a confidence level', 'both: where over-tightening causes most complaints']
        ]
      }, {
        title: 'Running it',
        head: ['Task', 'How'],
        rows: [
          ['Enable the API', 'from Model Armor in Security Command Center, or the command line'],
          ['Create templates', 'REST (for example curl), the command line, or Python'],
          ['Configure logging', 'Python or REST, not inside Logs Explorer'],
          ['Read results', 'Logs Explorer: prompt, response, verdict, metadata']
        ]
      }],
      points: [
        'It addresses <b>prompt injection</b> and <b>sensitive data disclosure</b>, and also malicious files, unsafe URLs and unsafe content. Not training-data poisoning, model theft or supply chain.',
        'Turn <b>prompt injection detection off on the output template</b>: screening responses for it only adds false positives.',
        'An internal employee ID is not a basic type: it needs the <b>advanced</b> filter with an inspection template.',
        '<b>Floor settings</b> at organisation, folder or project level set a minimum. A template below it saves without error and silently defaults up to the floor.',
        'Test with prompts that should trip it (a test malware URL, an identifier, an injection), and test the output direction separately. "What is the weather?" proves only that it is switched on.'
      ],
      terms: [
        ['Model Armor', 'screens prompts and answers for attacks and personal data'],
        ['template', 'defines the protections; the API applies them'],
        ['confidence level', 'how sure the scanner must be before it stops something'],
        ['floor setting', 'a company-wide minimum nobody below can undercut'],
        ['jailbreak', 'talking a model out of its own rules'],
        ['inspection template', 'the single source of truth for advanced sensitive data types']
      ],
      remember: 'Two templates for two directions, a floor beneath them, and tests that should fail.'
    },
    {
      title: 'Search quality: four complaints, four instruments',
      idea: '"The search is not good enough" is four different problems. Each has its own tool, and reaching for the wrong one is how weeks disappear.',
      picture: 'A library search that returns the right book, three superseded editions of it, and a competitor’s catalogue, in that order.',
      tables: [{
        title: 'Complaint and instrument',
        head: ['Complaint', 'Instrument', 'What it does'],
        rows: [
          ['Wrong documents', 'serving controls: filters', 'removes entries: decides what is eligible'],
          ['Right ones buried', 'boost, and the Ranking API', 'reorders; the Ranking API scores by context-aware meaning'],
          ['Says things the documents do not', 'Check Grounding API', 'flags unsupported statements and pinpoints evidence; does not rewrite'],
          ['Our vocabulary confuses it', 'search tuning, custom embeddings', 'moves where queries land using your examples']
        ]
      }, {
        title: 'Queries people can type',
        head: ['Query', 'Means'],
        rows: [
          ['Mary had a little lamb', 'partial match, as if AND between terms'],
          ['"Mary had a little lamb"', 'exact phrase, in that order'],
          ['jazz AND piano', 'every term must appear'],
          ['rock OR pop', 'at least one term'],
          ['NOT', 'not supported']
        ]
      }, {
        title: 'Search tuning needs',
        head: ['Provide', 'How much'],
        rows: [
          ['Training queries in your own terminology', 'the ones that matter most'],
          ['Extractive segments, 250 to 500 words, verbatim from the corpus', 'at least one per query'],
          ['Random negatives that answer no query', 'at least 10,000'],
          ['Relevance scores (0 irrelevant; 1/0 or 0 to 10)', 'at least 100 relevant']
        ]
      }],
      points: [
        '<b>Serving controls change the order; filters remove entries.</b> Extractive answers are presentation, not a way to change results.',
        '<b>NDCG</b> = DCG (the score you got, later positions counting less) divided by IDCG (the best possible). NDCG = 1 means the order could not be better.',
        'Search tuning adapts <b>where the query lands</b>; fine-tuning moves every embedding. Tuning is cheaper and works on unstructured stores only. A segment must be long enough to be the answer: "Larry Page" alone is not.'
      ],
      numbers: [
        ['250–500', 'words in a tuning segment'],
        ['10,000', 'random negatives at least'],
        ['100', 'relevant scores at least'],
        ['1', 'NDCG of a perfect order']
      ],
      terms: [
        ['filter', 'removes results entirely'],
        ['boost', 'keeps everything, moves some up'],
        ['Ranking API', 'reorders by meaning and scores each result'],
        ['Check Grounding', 'verifies an answer against its sources and flags gaps'],
        ['search tuning', 'teaching where your queries should land'],
        ['custom embeddings', 'changing how the content itself is represented'],
        ['NDCG', 'DCG over IDCG: 1 means the best possible order']
      ],
      remember: 'Filters remove, boosts reorder, grounding flags, tuning teaches.'
    },
    {
      title: 'Tune and govern: how your company talks, and what it said',
      idea: 'Out of the box it understands English, not your English. Four features close that gap, and logging what it said has an order of operations.',
      picture: 'Fitting CCTV: there is a technical order (power before recording) and a legal one (permission before you point it at people).',
      tables: [{
        title: 'Four configuration features',
        head: ['Feature', 'Solves'],
        rows: [
          ['Custom synonyms', 'PTO, leave, vacation and annual leave all find the same documents'],
          ['Private knowledge graph', '"Jane’s Q3 projects" surfaces Project Apollo though her name is not on it, because she manages the team that owns it'],
          ['Custom LLM instructions', 'house style, what to refuse, when to point at a human'],
          ['White-labelling', 'your branding, which matters more for adoption than technical people expect']
        ]
      }],
      steps: {
        title: 'Logging prompt and response content, in order',
        items: [
          ['Instrumentation first', 'OpenTelemetry tracing and logging must be on; otherwise the option is not even offered.'],
          ['Consent before content', 'user consents and data-handling policies in place: the legal prerequisite an engineer alone will miss.'],
          ['Restrict who reads it', 'a log of every employee’s questions needs narrower access than the product.']
        ]
      },
      points: [
        '<b>Adoption metrics</b> show how people use it over time; <b>usage and quality metrics</b> (search count, click-through) come from <b>user events</b>.',
        'The number that settles arguments links a metric to something the business already tracks, such as time-to-resolution falling as adoption climbs.',
        'Governance and observability exist to keep it secure, compliant, performant and demonstrably valuable as it scales.'
      ],
      terms: [
        ['custom synonyms', 'grouping words that mean the same here'],
        ['private knowledge graph', 'internal relationships from people data, not public knowledge'],
        ['instrumentation', 'the plumbing that emits traces and logs at all'],
        ['consent', 'permission to hold what people typed'],
        ['user events', 'the data behind search count and click-through rate']
      ],
      remember: 'Instrument, then consent, then log, then lock the log.'
    },
    {
      title: 'Change management: the half that is not the product',
      idea: 'A flawless deployment nobody uses has failed. Thousands of people must change a way of working for a benefit they have not felt yet.',
      picture: 'Getting a company onto a new expenses system: the software is easy; someone senior must want it, enthusiasts must prove it, and everyone else must see why bothering is worth it.',
      steps: {
        title: 'Five phases, in order',
        items: [
          ['Prepare', 'design the offering; engage security and networking from day one'],
          ['Excite', 'executive sponsors and analysis'],
          ['Activate', 'day-one value and the starter agent'],
          ['Expand', 'communications: raise awareness, and open a feedback channel'],
          ['Transform', 'train the wider organisation and measure']
        ]
      },
      tables: [{
        title: 'Likely risks and what to do',
        head: ['Risk', 'Do instead'],
        rows: [
          ['Identity and connector permissions surface late', 'settle them in week one; both involve teams you do not control'],
          ['On-premises connectivity overruns', 'verify network prerequisites first and plan explicit buffer: it is critical path'],
          ['Connector expectations too high', 'say plainly what each can and cannot do'],
          ['Search quality disappoints on real data', 'an evaluation framework with known-good data; iterate instructions, chunking and controls'],
          ['Complex defects stall delivery', 'budget debugging cycles and keep a loop to the product teams']
        ]
      }],
      points: [
        'Run <b>top-down and bottom-up at once</b>: top-down alone gives alignment without traction; bottom-up alone gives traction without direction.',
        'The <b>executive sponsor</b> is the most critical role: authorises the change, ties it to strategy, mobilises people.',
        'An <b>objection</b> is new information about their environment. Use it, show how the product addresses it, do not minimise it, and do not try to pre-empt everything. No objections is not engagement.'
      ],
      traps: [
        ['Start at Activate, it is the fun part.', 'Expand then reveals nobody senior authorised the change.']
      ],
      terms: [
        ['executive sponsor', 'the senior person who authorises the change and makes people act'],
        ['early adopters', 'enthusiasts who prove it and bring colleagues along'],
        ['day 1 value', 'something useful on the first day'],
        ['adoption', 'whether people actually use it']
      ],
      remember: 'Prepare, Excite, Activate, Expand, Transform, with a sponsor and champions.'
    }
  ],
  check: [
    ['How does it solve finding organisational information?', 'It retrieves from connected systems the person may see and generates a grounded answer with sources.'],
    ['What distinguishes an agent from a chatbot?', 'Agents reason, break down tasks, run multi-step workflows and use tools to reach enterprise systems. A chatbot answers.'],
    ['How is human supervision guaranteed for agentic actions?', 'The assistant drafts in the chat and the user must explicitly authorise before execution.'],
    ['What must be enabled first, and which role do employees need?', 'The Discovery Engine API. Employees get Discovery Engine User; the deployment engineer gets Admin.'],
    ['The deployment uses Google Workspace apps. Which identity?', 'Google Identity, strictly required.'],
    ['Ingesting from Microsoft 365?', 'Workforce Identity Federation with Entra ID.'],
    ['Mobile access is required. SAML or OIDC?', 'OIDC; SAML cannot serve mobile.'],
    ['Why is OIDC lower maintenance than SAML?', 'Google checks the discovery URL for new keys itself; SAML needs a certificate uploaded before expiry.'],
    ['A CI/CD pipeline and an outside QA team both need access.', 'Workload Identity Federation for the pipeline, Workforce for the people.'],
    ['Invalid Issuer, and the URLs look identical.', 'String exactness: almost always a trailing slash on one side.'],
    ['One-hour session, ninety-minute script.', 'It fails at sixty minutes; long jobs need a workload identity.'],
    ['What does assertion.aud == \'prod-app\' || assertion.aud == \'test-app\' do?', 'Admits users from either app. It is not AND and not auditing.'],
    ['What must network engineers change for generative AI?', 'Raise backend timeouts to three to five minutes.'],
    ['When ingestion rather than federation?', 'When no connector exists, and for day-one value, since federation depends on the source API and may need custom work.'],
    ['Cloud Storage and BigQuery connectors: per-user access by default?', 'No. Everyone sees everything until access control lists are enabled.'],
    ['Jane’s Q3 projects must surface Apollo though her name is not on it.', 'The private knowledge graph.'],
    ['What must happen before logging prompt content?', 'Tracing and logging instrumentation on, and user consents and data-handling policies in place.'],
    ['How do you split Model Armor filtering to avoid false positives?', 'Separate input and output templates, with prompt injection detection off on the output.'],
    ['Serving controls or filters?', 'Serving controls change the order; filters remove entries.'],
    ['Which phase trains the wider organisation, and who is the key stakeholder?', 'Transform; the executive sponsor.']
  ]
};
