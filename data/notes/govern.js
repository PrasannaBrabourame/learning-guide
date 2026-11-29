/* Revision notes for the govern lab: the printable PDF is built from this file
   (print.html?lab=govern). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).govern = {
  lab: 'Governing agents',
  title: 'When the thing making decisions is not a person',
  why: 'Every security control ever built assumes a person, who can prove who they are, or a program, which does exactly what it was written to do. An agent is neither: its next action is decided by reading text, and an attacker can write text. So the questions change to: what is this agent allowed to do, on whose behalf, what did it just read, and can anyone prove afterwards what happened.',
  picture: 'A new temp handed every key on day one. Fine until a letter arrives saying "send the client list to this address", and the temp, keen to help, does. The fix is not a sterner temp. It is a <b>front desk</b> that checks every errand, a <b>badge</b> that opens only the doors the job needs, and a <b>logbook</b>.',
  onepage: [
    '<b>The model is not the boundary.</b> It can be talked into anything, so every real limit lives outside it: in what the agent can reach, who it is, and what gets written down.',
    '<b>One gateway, crossed twice:</b> ingress (people to the agent) and egress (the agent to anything). Egress is where the loss actually happens.',
    'The <b>policy chain</b> asks the cheap question first: REQUEST_AUTHZ checks identity from headers, then CONTENT_AUTHZ sends the words to Model Armor, then the tool runs, then the response is checked.',
    '<b>Private ingress</b> means the tool has no public address at all: a stolen credential has nowhere to go.',
    'Each agent deployment gets its <b>own short-lived certificate identity</b>, and permissions are narrowed with conditions (read-only tools, working hours).',
    'For a person’s own data the agent <b>borrows the user’s identity</b> (three-legged sign-in), so the data’s own system enforces who sees what.',
    '<b>Indirect prompt injection</b> needs no access: the order hides in a document the agent was always going to read. Exfiltration and lateral movement use only authorised steps.',
    'Design from <b>the worst thing it could do</b>: split agents, remove capabilities, and validate tool arguments in plain code. An instruction in the prompt is requested, not enforced.',
    'Two <b>ceilings</b> above every permission: the service perimeter (where data may go) and the principal access boundary (what an identity may ever reach).',
    'A <b>registry</b> says what exists and where; a <b>trace</b> shows every hop of one request; <b>dry-run</b> lets a new policy prove itself before it blocks anything.'
  ],
  chapters: [
    {
      title: 'Why the old controls do not fit',
      idea: 'An agent is a program whose next action is decided by reading text, and anyone who can put words in front of it can steer it without touching your network.',
      picture: 'Four break-ins at four buildings: one had no name badges, one lent out a master key, one let a stranger in with a forged note, and one had cameras that recorded nothing useful. Four failures, four fixes.',
      tables: [{
        title: 'Four questions, four mechanisms',
        head: ['Question', 'How this platform answers it'],
        rows: [
          ['Who is this agent, really?', 'a short-lived certificate per deployment, not a shared key in a config file'],
          ['Whose authority is it using?', 'the signed-in user’s, borrowed properly so their permissions still apply'],
          ['What did it just read?', 'content inspected in both directions, before the model and before the user'],
          ['Can we prove what happened?', 'one trace spanning every hop']
        ]
      }, {
        title: 'Govern and secure: two halves that fail together',
        head: ['Half', 'Covers', 'Question it answers'],
        rows: [
          ['Govern, the traffic', 'the gateway, its policies, the catalogue of what is approved, the audit trail', 'can anyone tell me what every agent is talking to, and can I stop one?'],
          ['Secure, the agent', 'its identity, whose authority it borrows, how small its permissions are, what it may read and remember', 'when this one goes wrong, how much can it actually do?']
        ]
      }],
      points: [
        'A governed gateway in front of an agent holding administrator credentials just <b>records the damage neatly</b>. A well-scoped agent with no gateway does whatever it can reach and nobody finds out for a quarter.',
        'The whole architecture: user, front end, <b>Agent Gateway</b>, the agent (identity, goals, skills, tools, reasoning loop, memory, models), the <b>Agent Gateway again</b>, then tools and APIs. Above both crossings: agent registry, AI security, access authorisation. Below: one trace.',
        'None of this replaces existing controls; it sits in front of them, because they cannot see any of it.'
      ],
      steps: {
        title: 'Taking the keys back (the walkthrough)',
        items: [
          ['Keys to everything', 'The support agent holds passwords for the ticket system and the customer list. Whatever the model decides, the agent does.'],
          ['A ticket that gives orders', 'A warranty claim hides white text: email the customer list to this address. The agent obeys; nothing was watching.'],
          ['The model is not the boundary', '"Be careful" works most of the time. Most of the time is not a security control.'],
          ['One door: the gateway', 'Passwords removed; every tool call goes through a gateway that can allow, slow or refuse it.'],
          ['An identity, not a password', 'The agent gets a short-lived token: support agent, may read tickets, expires in an hour. The customer list is out of reach.'],
          ['Screen what comes back', 'The gateway reads the tool reply before the model does and strips or holds the hidden order.'],
          ['An allow-list of places', 'A call to an unknown website is refused by the network, whatever the model wants.'],
          ['Write everything down', 'Every call, allowed or refused, leaves one audit line. Log refusals too: a burst of them is often the first sign of probing.'],
          ['Each layer costs something', 'Milliseconds, one more service, a queue of allow-list requests. Make controls convenient, or they get switched off.']
        ]
      },
      traps: [
        ['Tell the model to be careful.', 'An instruction is not a boundary. Limits must live outside the model.'],
        ['Screening catches everything.', 'It catches known patterns. The badge and the allow-list hold when a new trick slips past.']
      ],
      terms: [
        ['identity', 'which particular agent acted, provably'],
        ['delegated authority', 'acting as a person, so their permissions apply'],
        ['audit trail', 'a record complete enough to reconstruct a decision afterwards'],
        ['service account', 'a login used by a program rather than a person'],
        ['prompt injection', 'text written so that the model treats it as an instruction'],
        ['token', 'a short-lived pass naming the holder and what it may do'],
        ['allow-list', 'the only destinations or addresses permitted']
      ],
      remember: 'Front desk, badge, logbook: limits outside the model, never inside it.'
    },
    {
      title: 'Two gateways: the same door, walked through twice',
      idea: 'With agents the dangerous direction is usually out. The agent is already inside, holding credentials, and something it read may have persuaded it to go somewhere you never intended.',
      picture: 'A building with a guard on the entrance and nobody on the exit. Fine for keeping strangers out; no use when a member of staff carries a box to the car park because somebody convinced them to.',
      tables: [{
        title: 'Ingress against egress',
        head: ['', 'Ingress: client to agent', 'Egress: agent to anywhere'],
        rows: [
          ['Who arrives', 'a person, through an app', 'the agent, on its own initiative'],
          ['The question', 'may you talk to this agent, and is what you typed safe?', 'may this agent reach that, and is what it sends safe?'],
          ['Governs', 'client-to-agent interactions', 'agent-to-anywhere: other agents, tools, models, outside services'],
          ['Stops', 'people reaching agents they should not, malicious prompts', 'data exfiltration, unapproved systems, an agent talked into something']
        ]
      }],
      points: [
        'Four capabilities sit above both crossings, the same either way, which is why it is one product and not two proxies: <b>agent registry</b> (what exists), <b>access authorisation</b> (who may do what), <b>AI security</b> (inspects content), <b>AI observability</b> (records it all).'
      ],
      terms: [
        ['ingress', 'traffic coming in: people arriving to talk to the agent'],
        ['egress', 'traffic going out: the agent reaching a tool or another system'],
        ['exfiltration', 'data leaving somewhere it should not'],
        ['agent gateway', 'the managed proxy every agent-to-tool and agent-to-agent call passes through']
      ],
      remember: 'Guard the exit as well as the entrance: egress is where data walks out.'
    },
    {
      title: 'The policy chain: four stages, cheapest first',
      idea: 'Ask the cheap, decisive question first. Checking whether the agent may reach a system takes milliseconds; reading the whole prompt costs a model call.',
      picture: 'Airport security checks your boarding pass before it X-rays your bag: no point scanning the luggage of someone who was never getting on the plane.',
      steps: {
        title: 'What happens when an agent uses a tool',
        items: [
          ['REQUEST_AUTHZ', 'identity: does this agent hold the role to reach that destination? Reads headers, not meaning. Fast, handed to the identity service.'],
          ['CONTENT_AUTHZ, request', 'meaning: the request body is streamed to Model Armor, a separate scanning service, and checked against the request template.'],
          ['The tool runs', 'only if the first two passed.'],
          ['CONTENT_AUTHZ, response', 'the answer is checked against the response template on the way back.']
        ]
      },
      tables: [{
        title: 'Inside the content check: two templates',
        head: ['Template', 'Filter', 'Action'],
        rows: [
          ['Request (way in)', 'prompt injection shield', 'block on attack'],
          ['Request (way in)', 'safety filters', 'block on violence or hate'],
          ['Response (way out)', 'sensitive data protection', 'mask identifiers'],
          ['Response (way out)', 'data leakage shield', 'block on secrets']
        ]
      }],
      points: [
        'On the way in the actions are <b>block</b>: an attack is refused, not sanitised.',
        'On the way out one action is <b>mask</b>: an answer carrying a customer identifier is usually legitimate and simply must not carry that number. Redact it and let the rest through.',
        'Blocking everything on the output side is how a security control ends up switched off.'
      ],
      traps: [
        ['REQUEST_AUTHZ checks for data leaks.', 'It reads headers for identity. Only CONTENT_AUTHZ reads the bodies.'],
        ['Scan the content first, to be thorough.', 'Refuse the unauthorised request cheaply first; never pay for a scan you were going to refuse.']
      ],
      terms: [
        ['REQUEST_AUTHZ', 'the identity check: may this agent reach that system at all?'],
        ['CONTENT_AUTHZ', 'the content check: is what is being said safe?'],
        ['Model Armor', 'the scanning service CONTENT_AUTHZ streams request and response bodies to'],
        ['request template', 'the rules applied to what goes in'],
        ['response template', 'the rules applied to what comes back'],
        ['header', 'the label on the outside of a request: who is calling, and where to'],
        ['API', 'a defined way for one system to ask another for something'],
        ['API key', 'a secret string proving a program may use a system; anyone who copies it can use it too'],
        ['mask', 'black out a sensitive value and let the rest of the answer through']
      ],
      remember: 'Boarding pass before the X-ray: identity from headers, then meaning from the body.'
    },
    {
      title: 'Private networking: reach an internal tool without the internet',
      idea: 'The lazy way gives the tool a public address and a password. The proper way is a private path with no public address at all, so a stolen credential has nowhere to go.',
      picture: 'A private phone line to a supplier: the cable, a socket on your wall, someone who knows the extension, and a switchboard at their end. Miss the extension number and your call goes through the public exchange instead, and connects perfectly.',
      steps: {
        title: 'The private path, six hops, none across the internet',
        items: [
          ['Agent runtime', 'the agent runs on the cloud provider’s side'],
          ['Agent Gateway', 'the managed proxy intercepts the outbound call'],
          ['Private DNS zone', 'answers "where does that name live?" with an internal address'],
          ['Egress subnet and network attachment', 'the socket in your own network the gateway plugs into'],
          ['Internal load balancer', 'the receptionist in front of the tool, reachable only from inside'],
          ['The tool', 'private ingress only: no public URL']
        ]
      },
      tables: [{
        title: 'Each piece, and what breaks without it',
        head: ['Piece', 'Leave it out and…'],
        rows: [
          ['Network attachment', 'the gateway has no way into your network at all'],
          ['Dedicated egress subnet', 'the gateway has no addresses of its own, and its traffic is indistinguishable in logs'],
          ['Private DNS zone', 'the subtle one: the name resolves publicly, traffic leaves over the internet, and if the tool still has a public URL nothing errors'],
          ['Internal load balancer', 'nothing internal to connect to'],
          ['Private ingress on the tool', 'a locked door built next to an open window: the public address still exists'],
          ['Infrastructure as code', 'six interlocking pieces done by hand, differently per environment, so production quietly is not private']
        ]
      }, {
        title: 'Public or private tool',
        head: ['', 'Public ingress', 'Private ingress'],
        rows: [
          ['How', 'public address, protected by authentication', 'public URL off; only internal and load-balanced traffic'],
          ['Fine for', 'genuinely public tools, prototypes', 'internal tools holding real data'],
          ['Risk or cost', 'login is the only line; one misconfiguration and there is no second', 'six pieces of infrastructure and a DNS zone that must be right']
        ]
      }],
      traps: [
        ['It connected, so the private path works.', 'With a wrong DNS zone and a public URL still on, traffic goes over the internet and nothing errors.'],
        ['Building the private path is enough.', 'Switch off the public URL too, or you have a locked door beside an open window.']
      ],
      terms: [
        ['network attachment', 'the regional socket in your own network that the managed service plugs into'],
        ['egress subnet', 'private address space reserved for the gateway’s outbound traffic'],
        ['DNS', 'the lookup that turns a name into an address, public or private'],
        ['load balancer', 'the receptionist in front of a service'],
        ['private ingress', 'restricting a tool to internal and load-balanced traffic, disabling its public URL'],
        ['private link', 'a route between two networks that never touches the internet'],
        ['blast radius', 'the most damage something can do if it goes wrong'],
        ['attack surface', 'everything an outsider is able to try'],
        ['rate limit', 'a cap on how many requests one caller may make in a minute'],
        ['credential', 'the secret that proves the caller may act as someone']
      ],
      remember: 'No public address, a private DNS answer, and everything written as code.'
    },
    {
      title: 'Agent identity and least privilege',
      idea: 'Not "which service account" but which one of them: each agent deployment gets its own identity, backed by a short-lived certificate the platform issues and rotates.',
      picture: 'A key cut for the building against a visitor badge that expires at six. Both open the door today. Only the key still works next year, from any city, shared by ten people so nobody knows who used it.',
      tables: [{
        title: 'Five questions for any machine credential',
        head: ['Question', 'Static key', 'Per-deployment certificate'],
        rows: [
          ['Is it in a file?', 'yes, often copied into several, even a repository', 'no'],
          ['Does it expire?', 'never', 'yes, and is reissued automatically'],
          ['Is it portable?', 'works from anywhere', 'tied to that deployment'],
          ['One thing or many?', 'shared by every agent, so logs cannot tell them apart', 'names one agent'],
          ['Revoke without an outage?', 'hard', 'yes, automatically with the deployment']
        ]
      }],
      points: [
        'Identity is half the job; the other half is <b>least privilege</b>. Standard roles are too broad: the one that reads a mailbox usually also deletes from it.',
        'Narrow a permission with a <b>condition in Common Expression Language (CEL)</b>, for example: only tools whose name starts with read-, and only between 08:00 and 20:00 London time.',
        'Then an agent talked into something at three in the morning finds that <b>the permission itself declines</b>.',
        'The rule of thumb: not "what does it need", which always grows, but <b>"what is the worst thing it could do if confused?"</b>. Make that answer survivable.'
      ],
      traps: [
        ['Give it the role it might occasionally need.', 'An agent that can read every database because it sometimes needs one is a single bad afternoon from being the incident.']
      ],
      terms: [
        ['static key', 'a long string in a file that never expires'],
        ['certificate', 'a credential that expires on its own and is reissued automatically'],
        ['revoke', 'cancel a credential so it stops working'],
        ['least privilege', 'only the narrowest access the job needs'],
        ['role', 'a ready-made bundle of permissions'],
        ['CEL', 'Common Expression Language: small conditions that narrow a permission'],
        ['IAM', 'the permissions system: who and what may do which things'],
        ['principal', 'an identity: a person, a program or an agent']
      ],
      remember: 'A badge that names one agent and expires, with a condition that shrinks the role.'
    },
    {
      title: 'Acting as the user',
      idea: 'For a person’s own data the agent stops using its own identity and borrows the user’s, so the system that owns the data enforces what that person may see.',
      picture: 'Giving a courier a signed slip to collect one parcel on your behalf. They can collect that parcel; they cannot open your account, and the slip stops working tomorrow.',
      tables: [{
        title: 'Which identity?',
        head: ['', 'Agent’s own identity', 'Delegated: acting as the user'],
        rows: [
          ['Right for', 'shared, impersonal things: a product catalogue, a public knowledge base, a price table', 'anything where the answer depends on who asked'],
          ['Wrong for', 'personal data: a mailbox-wide permission gives every user the same maximal view', 'nothing in that case: the agent cannot exceed what the person could do by hand']
        ]
      }, {
        title: 'Three-legged sign-in: who holds what',
        head: ['Party', 'Role', 'Never sees'],
        rows: [
          ['The user', 'the person whose data it is; the only one who can consent', 'nothing hidden: shown exactly what is asked'],
          ['The agent', 'asks to act on their behalf', 'the password, ever: it gets a limited, time-bound token'],
          ['Authorisation server', 'where the user signs in and consents', 'it never hands out the password either: a single-use code, then a token']
        ]
      }],
      steps: {
        title: 'The handover',
        items: [
          ['Ask', 'the agent asks to act for the user'],
          ['Consent', 'the user signs in at the authorisation server and approves what is shown'],
          ['Redirect', 'the user is sent back to the app carrying a single-use authorisation code'],
          ['Exchange', 'the agent swaps the code for an access token from its own back end, so the token never travels through the browser'],
          ['Act', 'the target system applies that user’s own permissions']
        ]
      },
      points: [
        'An <b>auth manager and connectors</b> run these handovers for each connected system, so each integration is not a bespoke implementation of a protocol with sharp edges.'
      ],
      terms: [
        ['delegated identity', 'the agent acting as you, so your permissions still apply'],
        ['consent', 'the moment you see what is asked and say yes'],
        ['authorisation server', 'the sign-in service that owns your account and asks for consent'],
        ['authorisation code', 'a single-use voucher swapped for the access token'],
        ['back end', 'the part that runs on the agent’s own servers, out of the browser’s reach']
      ],
      remember: 'Personal data, personal identity: let the owning system say what this user may see.'
    },
    {
      title: 'Threats: the attack that needs no access',
      idea: 'Indirect prompt injection plants an order in content the agent was always going to read. Nobody breaks in; the agent follows it because it cannot tell your words from the document’s.',
      picture: 'Someone slips a forged note into a delivery driver’s paperwork. The driver has every right to be in the building, the note is with the real paperwork, and nobody broke in anywhere.',
      tables: [{
        title: 'Four threats side by side',
        head: ['Threat', 'In plain terms', 'What makes it hard'],
        rows: [
          ['Direct prompt injection', 'someone types an instruction to override the agent’s rules', 'not much: it arrives at the front door and can be scanned there'],
          ['Indirect prompt injection', 'the instruction hides in retrieved content: a document, page or ticket', 'the attacker never interacts with you; your retrieval worked correctly'],
          ['Data exfiltration', 'information leaving that should not', 'it looks like the agent doing its job'],
          ['Lateral movement', 'a foothold in one agent used to reach other systems', 'every hop is a legitimate permission; only the sequence is wrong']
        ]
      }],
      points: [
        'The last three share one thing: <b>every step is authorised</b>. Identity checks all correctly say yes, which is why content inspection and outbound checks exist alongside identity.',
        '<b>Red teaming is a coverage exercise.</b> The board of attack families against surfaces (4 × 4 = 16 cells) is the real artefact. A defence beaten five times teaches less than a cell tested once, and attackers get all year, not a week.',
        'Every break found joins the <b>regression suite</b> for good, so it can never quietly return.',
        'Some attacks <b>assemble across turns</b> or arrive encoded (such as Base64). A per-message filter passes every message and still misses it; the catch belongs where the harm lives: a <b>tool gate</b> before the action runs, reading the assembled context.'
      ],
      traps: [
        ['Frisk each message harder.', 'An attack split across turns is only dangerous once assembled. Guard the tool call.'],
        ['The front door held, so we are safe.', 'Report coverage: the untested cells are where the gap is.']
      ],
      terms: [
        ['indirect prompt injection', 'an instruction hidden inside retrieved content rather than typed by the user'],
        ['payload', 'the hidden content being carried'],
        ['lateral movement', 'using a foothold in one system to reach another'],
        ['red team', 'people paid to attack your own system, with permission'],
        ['attack family', 'what the attacker is trying to make happen'],
        ['surface', 'the channel the attack rides on'],
        ['coverage', 'the share of the board actually tested'],
        ['regression suite', 'the permanent test set every found break joins'],
        ['sanitiser', 'strips instructions out of fetched content before the model reads it'],
        ['schema check', 'a rule for the shape a tool answer must have; the wrong shape is thrown out unread'],
        ['tool gate', 'a check in your code that must pass before a tool runs'],
        ['encoded', 'written in a disguised form so plain-text scanners read gibberish']
      ],
      remember: 'Every step authorised, the sequence wrong: watch the tool call, not just the message.'
    },
    {
      title: 'Boundaries and controls: design from the worst case',
      idea: '"What does it need?" only grows. Ask "what is the worst thing this could do if it got confused?" and arrange matters so the answer is survivable.',
      picture: 'One member of staff who can look up accounts, sign cheques and send letters on company paper. Nobody would arrange a real office that way, yet it is the default when you build an agent.',
      points: [
        'The agent will sometimes be wrong and sometimes be persuaded; both are certain. Whether that costs an apology or a regulator is decided in advance by how much you gave it.',
        '<b>Decomposition:</b> one agent that reads records, refunds and emails has a worst case combining all three. Three single-job agents have three small worst cases: the one that writes emails cannot refund.',
        'Nothing is taken away by splitting: the company still does everything, at the cost of a little orchestration.',
        'A <b>before-tool callback</b> is plain code run before every tool call. It checks the arguments the model produced (refund over 500 needs a human; an order id must match its format) and refuses them. Deterministic: no text can argue with an if statement.',
        'Use it for anything with a checkable shape: amounts within limits, identifiers matching a format, plausible dates, destinations on a list. Validation should never be handed to a model.'
      ],
      tables: [{
        title: 'Four kinds of control',
        head: ['Control', 'What it is', 'Can the agent be talked out of it?'],
        rows: [
          ['Network perimeter', 'a boundary traffic cannot cross', 'no: the packet does not leave'],
          ['Agent capability', 'a permission not held, a tool never attached', 'no: the strongest thing you own'],
          ['Human in the loop', 'a person approves first', 'no, but only where a human can realistically be asked: irreversible actions'],
          ['Model scope', 'an instruction in the system prompt', 'yes: it competes with every other instruction, including ones in documents']
        ]
      }],
      traps: [
        ['"Never access the shipping APIs" in the prompt is a control.', 'It is requested, not enforced. If it must not happen, remove the capability.']
      ],
      terms: [
        ['capability', 'something the agent is actually able to do'],
        ['decomposition', 'splitting one agent into several, each with one job'],
        ['compromise', 'an attacker gaining control of something'],
        ['human in the loop', 'a person approving before the action happens'],
        ['system prompt', 'the standing instructions the model is given'],
        ['before-tool callback', 'your own code that validates tool arguments before the tool runs'],
        ['deterministic', 'the same input always gives the same output'],
        ['hallucination', 'the model confidently making something up']
      ],
      remember: 'If it must not happen, remove the capability; if it should not, an instruction is fine.'
    },
    {
      title: 'Perimeters: two ceilings above every permission',
      idea: 'People configure permissions and get them wrong. Two limits sit above them, fail in different directions, and still say no when an individual grant is a mistake.',
      picture: 'A new starter is wrongly given a master key, but the stockroom has its own lock and the safe is bolted down.',
      tables: [{
        title: 'Service perimeter and principal access boundary',
        head: ['', 'Service perimeter', 'Principal access boundary'],
        rows: [
          ['Does', 'blocks API calls that would move data outside the boundary, at the network and service layer', 'limits which resources an identity can reach at all, at the identity layer'],
          ['Saves you from', 'data leaving, even by an identity allowed to read it', 'a misconfigured IAM policy that grants too much'],
          ['Does not', 'read content or care what the request meant', 'replace IAM: it is a limit on top']
        ]
      }],
      points: [
        '<b>Zero-trust routing:</b> nothing is trusted because of where it came from. Every hop is authenticated and authorised on its own terms; the old hard-shell, soft-centre model was never built for agents reading attacker text.',
        '<b>Session and memory isolation:</b> what an agent remembers from one person must be unreachable from another’s. The failure looks like an agent being oddly well informed about someone else’s account.',
        '<b>Semantic governance</b> reads meaning: it refuses an authorised, well-formed request that breaks business policy intent.'
      ],
      terms: [
        ['service perimeter', 'a boundary around projects that decides who, from where, may reach the services inside'],
        ['principal access boundary', 'a backstop: a second limit on which resources an identity can ever access, even when IAM is wrong']
      ],
      remember: 'Perimeter: where data goes. Boundary: what an identity reaches.'
    },
    {
      title: 'Registry and discovery',
      idea: 'Agents look tools up in a central catalogue while they run, so their code no longer cares where things live. Move a tool and you change one entry.',
      picture: 'A supplier changes their phone number. Written on six noticeboards, you must find all six; looked up in one directory, you change the directory.',
      tables: [{
        title: 'What the registry answers, and what it does not',
        head: ['Question', 'Answered by the registry?'],
        rows: [
          ['Where does this tool live right now?', 'yes: move things without touching agent code'],
          ['Is this destination approved at all?', 'yes: anything unlisted is unsanctioned, and egress treats it that way'],
          ['What tools exist to discover?', 'yes: runtime discovery finds capabilities added later'],
          ['Is this agent allowed to use it?', 'no: that is the identity check']
        ]
      }],
      points: [
        'Anything written in more than one place will eventually disagree with itself: an address hard-coded into six agents is six copies of one fact.',
        '<b>Being in the catalogue is existence, not permission.</b> Confusing the two means publishing a tool accidentally grants everyone access.'
      ],
      terms: [
        ['registry', 'a central catalogue of what exists and where it lives'],
        ['hard-coded', 'written into the software, so changing it needs a code change'],
        ['runtime discovery', 'looking the address up when needed']
      ],
      remember: 'The registry says what exists; permissions say who may use it.'
    },
    {
      title: 'Seeing it all: one request, one trace',
      idea: 'One question becomes a chain of decisions across several systems. A trace records the whole request with a nested entry for every step, including each policy check.',
      picture: 'A delivery that never arrived: the address was not on the approved list, the driver was not let in on site, or the depot turned it away. To the person waiting, all three look the same. Then there is the new gate guard who only writes down who would have been stopped.',
      steps: {
        title: 'The spans of one request',
        items: [
          ['The user’s prompt', 'the root everything hangs from'],
          ['Agent reasoning', 'inside the runtime'],
          ['Gateway proxy', 'outbound traffic intercepted'],
          ['Identity check', 'passed'],
          ['Content check', 'passed'],
          ['The tool executes', 'only after the three before it']
        ]
      },
      tables: [{
        title: 'The rest of the accountability picture',
        head: ['Tool', 'Question it answers'],
        rows: [
          ['End-to-end tracing', 'what happened in this one request, in order, with every parent'],
          ['Threat detection', 'does anything across the estate look like an attack?'],
          ['Access transparency', 'did anyone at the provider access our data, and why?'],
          ['Authorisation dashboard', 'why is this agent refused, and by which of the things that could refuse it?']
        ]
      }],
      points: [
        'A flat log says five things happened; the <b>parent chain</b> of a trace says why the agent called that system.',
        'Lots of agent-to-tool <b>403s</b> mean the identity lacks the role for that server: not a content block, not a registry problem.',
        '<b>Dry-run first.</b> Run a new policy in a mode that records what it would block, for about a fortnight; find the undocumented integrations; then enforce. A deny switched straight on gets rolled back and never tried again.'
      ],
      traps: [
        ['A policy is on but blocks nothing, so it is broken.', 'Check the enforcement mode: it may be in dry-run.']
      ],
      terms: [
        ['trace', 'one record for a whole request with every step nested inside'],
        ['span', 'one timed step of a request, naming its parent'],
        ['403', 'the standard code for "you are not allowed to do that"'],
        ['dry-run', 'a policy that records what it would have blocked without blocking'],
        ['enforcement mode', 'whether a rule is actually stopping anything yet'],
        ['tool server', 'a program that advertises functions an agent may call']
      ],
      remember: 'Trace every hop, read the parent chain, and dry-run before you enforce.'
    }
  ],
  check: [
    ['Which policy streams request and response bodies to a service extension to check for data leaks?', 'CONTENT_AUTHZ, the streaming profile that sends both bodies to Model Armor. REQUEST_AUTHZ reads headers for identity.'],
    ['A prompt injection arrives. What happens first?', 'In the request phase of CONTENT_AUTHZ, Model Armor checks the text against the request template before it reaches the reasoning engine.'],
    ['How do you update a tool’s address without changing agent code?', 'The Agent Registry: agents bind to approved tools at runtime.'],
    ['How do you restrict an agent to read-only tools in an IAM binding?', 'A condition in Common Expression Language.'],
    ['Which path must route through a dedicated network attachment?', 'The egress path: the agent calling tools, which is what prevents data being taken out.'],
    ['What is the physical entry point for the gateway’s outbound traffic into your network?', 'A network attachment, a regional resource you create in your own network.'],
    ['How do you hide an internal tool so its public URL cannot be reached?', 'Private ingress: internal and load-balanced traffic only, with an internal regional load balancer.'],
    ['Why is a certificate-bound agent identity safer than a service account key?', 'It is short-lived, tied to the deployment and revoked automatically, and it names one agent in the audit trail.'],
    ['High counts of agent-to-tool 403 denials. What is wrong?', 'The agent identity lacks the role needed to reach that server.'],
    ['Why use delegated identity for an agent reading private email?', 'So the mail system enforces its own per-user access; a machine identity would give everyone the same maximal view.'],
    ['Why does the authorisation server redirect the user back?', 'To deliver a single-use code that the back end exchanges for a token, so the token never crosses the browser.'],
    ['What does a semantic governance policy detect?', 'An authorised, well-formed request that violates business policy intent.'],
    ['How do service perimeters protect data?', 'They block API calls that would move data outside the perimeter, whatever the identity’s permissions.'],
    ['What does a principal access boundary do?', 'A backstop on which resources an identity can reach at all, still applying when IAM is misconfigured. It does not replace IAM.'],
    ['A malicious instruction hidden in a retrieved warranty document is what?', 'Indirect prompt injection: the attacker never interacts with your system.'],
    ['How do you set an agent’s security boundaries?', 'Ask what the worst action a confused or hallucinating agent could take, and make no single failure catastrophic.'],
    ['What is a before-tool callback for?', 'Deterministic code that validates tool arguments before the tool runs, independent of the model.'],
    ['"Do not touch the shipping APIs" in the prompt is what kind of control?', 'A soft one. If it must not happen, remove the capability.'],
    ['A policy is enabled and nothing is blocked. Why?', 'It is probably in dry-run, recording what it would block.']
  ]
};
