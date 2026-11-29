/* Revision notes for the cloud lab: the printable PDF is built from this file
   (print.html?lab=cloud). Everything the lab teaches, written to be learned and
   revised: one idea per chapter, then points, steps, tables, traps, words. */
(window.NOTES = window.NOTES || {}).cloud = {
  lab: 'How the cloud actually works',
  title: 'One request, every pillar, across AWS, GCP and Azure',
  why: 'One tap on a phone crosses a phone book, a corner shop, a receptionist, the staff, a sticky note, a ledger and an out-tray before an answer comes back. This lab walks that journey, then builds the network, the estate and the permissions around it, the architect’s pillars, disaster recovery, and the two professional exams (AWS SAP-C02 and the Google Cloud Professional Cloud Architect). It closes with the handful of differences between the three clouds that actually change a design.',
  picture: 'A <b>relay of people passing a note</b> across a building. Remove one and sometimes the note still gets through another way; remove a different one and everything stops. Every cloud component is one of those people, and knowing what happens when each is taken away is the whole skill.',
  onepage: [
    '<b>A request has stops:</b> DNS, CDN edge, load balancer, app servers, cache, database, queue and worker. Each exists because something specific breaks without it.',
    '<b>Debug from the bottom up:</b> route, port, handshake, app. The lowest broken layer is the one to fix; a timeout is the network, AccessDenied is permissions, a 500 is the app.',
    '<b>A subnet is public only because of a route</b> to the internet gateway. Private subnets reach out through NAT; nothing reaches in.',
    '<b>A landing zone is the estate before tenants:</b> accounts, hub and spoke, an address plan you cannot renumber, and two questions that place every tier.',
    '<b>Reaching something needs a road AND a key:</b> network controls and identity policies are and-ed; one explicit deny anywhere wins.',
    '<b>Pick by layer:</b> a layer 4 balancer reads the envelope; a layer 7 balancer opens the letter. 502, 504 and 499 are three different problems.',
    '<b>Permissions only accumulate</b> unless something removes them: groups, short-lived identities, time-boxed admin, guardrails nobody can grant past.',
    '<b>Exams reward fit, not capability:</b> read the last sentence, eliminate on the constraint, prefer the managed and simpler answer. Disaster recovery is chosen by the stated RTO and RPO, never past them.'
  ],
  chapters: [
    {
      title: 'One tap: every stop between the phone and the answer',
      idea: 'Every request is a conversation between machines. Each stop costs a little time and is one more place to break, and each exists because something specific goes wrong without it.',
      picture: 'Posting a letter: look up the address, the sorting office, the postman, someone inside finds your file and posts the reply. If nothing comes back, work out how far the letter got.',
      tables: [{
        title: 'The ten stops',
        head: ['Stop', 'In plain words', 'Services', 'Take it away and'],
        rows: [
          ['You tap', 'only a name has left the phone', 'browser or app', 'nothing to break yet'],
          ['DNS, the phone book', 'turns the name into an address; can send Tokyo callers to the Tokyo branch', 'Route 53, Cloud DNS', 'everyone memorises addresses; nothing can move; health checks make DNS failover possible'],
          ['CDN edge, the corner shop', 'answers from a local shelf in milliseconds', 'CloudFront, Cloud CDN', 'every image crosses the world; a viral post flattens the servers'],
          ['Object storage, the warehouse', 'files in a store that never fills; cold files slide to cheaper shelves', 'S3, Cloud Storage', 'files live on servers and die with them'],
          ['Load balancer, the receptionist', 'sends each visitor to a healthy, free desk; usually where TLS ends', 'ALB, Cloud Load Balancing', 'one published server becomes the bottleneck and the single point of failure'],
          ['App servers, the staff', 'do the work; more appear when busy; must hold no important state', 'instances, containers, functions', 'fixed capacity: pay for Christmas all year, or fall over'],
          ['Cache, the sticky note', 'remembers recent answers; the hard part is knowing when they are stale', 'ElastiCache, Memorystore (Redis)', 'the database becomes the bottleneck first'],
          ['Database, the ledger', 'the truth; one writer, read replicas, backups, a standby in another zone', 'RDS/Aurora, Cloud SQL/Spanner', 'nothing survives a restart: the one part you cannot make stateless'],
          ['Queue, the out-tray', 'slow work waits; spikes are absorbed; "email broken" becomes "email late"', 'SQS, Pub/Sub', 'every click waits for the slowest third party'],
          ['Worker, the back office', 'empties the tray at its own pace; must be safe to run a message twice', 'a scaled consumer', 'failed work is lost, bursts have nowhere to wait']
        ]
      }],
      steps: {
        title: 'Four faults, found from the bottom up (the walkthrough)',
        items: [
          ['The trip', 'DNS about 20 ms, connection and handshake about 40 ms, hand-off about 15 ms, query and the trip home about 80 ms: under a fifth of a second.'],
          ['No route', 'the subnet lost its route to the internet gateway: a healthy server nobody reaches. One line in a route table.'],
          ['Port closed', 'the security group allows 80 but not 443: refused at the door, so the server’s logs are empty. That emptiness is the clue.'],
          ['Wrong certificate', 'issued for another name: the phone drops the connection in the handshake.'],
          ['The app itself', 'every layer works and the server returns 500: stop looking at the network.']
        ]
      },
      points: [
        'The database sits in a private subnet with no route to the internet; the only path to it runs through the server, where every request is checked.',
        'The browser’s error names the layer: a certificate warning is encryption, a timeout is usually the network, a 500 is the app.',
        'Queues deliver <b>at least once</b>, so a worker must be safe to run the same message twice.'
      ],
      terms: [
        ['DNS', 'the phone book that turns a name into an address'],
        ['CDN', 'copies of your content kept near users'],
        ['origin', 'your own servers, where the real copy lives'],
        ['object storage', 'a service that holds files, addressed by name'],
        ['load balancer', 'the receptionist deciding which server takes a request'],
        ['cache', 'a copy of a recent answer kept close by'],
        ['request', 'one tap travelling to a server and back']
      ],
      remember: 'Start at the bottom and climb: the first failure is the one to fix.'
    },
    {
      title: 'The OSI layers: seven conversations at once',
      idea: 'The seven layers are not seven steps. They are seven conversations happening at once, each layer talking only to its counterpart at the far end and treating everything from above as sealed cargo.',
      picture: 'Posting a birthday card: the card, the envelope, the sorting office, the van. Post has worked this way for two centuries and networks copied it, so the analogy is the actual design.',
      tables: [{
        title: 'The layers, top down',
        head: ['Layer', 'The one question', 'What the data is', 'When it breaks', 'Prove it with'],
        rows: [
          ['7 Application', 'what does the message mean?', 'a readable message: GET /path, headers, a JSON body', '404 from a wrong rule, 502 from a target returning garbage, an expired certificate', 'curl -v'],
          ['6 Presentation', 'what format, encrypted?', 'bytes: UTF-8, compressed, TLS ciphertext', 'handshake failure after disabling a cipher; content compressed twice', 'openssl s_client'],
          ['5 Session', 'an ongoing conversation?', 'a stream tagged with its conversation', 'random log-outs with no stickiness; a long poll dying at exactly 60 s (a timeout, never your code)', 'watch for round numbers'],
          ['4 Transport', 'which app, did it all arrive?', 'TCP segments or UDP datagrams, with ports and sequence numbers', 'refused = reached the host, nothing listening; timed out = a firewall dropped you', 'nc -vz host 443'],
          ['3 Network', 'which machine, across networks?', 'packets with source and destination IP', 'no route; overlapping CIDRs that can never be peered', 'ping, traceroute, reachability tools'],
          ['2 Data link', 'which device on this hop?', 'frames with MAC addresses, rewritten every hop', 'small requests work, large uploads hang: an MTU mismatch', 'ping -M do -s 1472'],
          ['1 Physical', 'which signal?', 'bits as voltage, light or radio', 'a zone loses power or a fibre is cut', 'the status page, and whether you spread across zones']
        ]
      }, {
        title: 'At 3am: cut the search in half',
        head: ['You observe', 'Layer', 'Because'],
        rows: [
          ['cannot ping the IP', '3', 'nothing reaches the machine: routing, address or a network block'],
          ['ping works, port refused', '4', 'routing is fine; a firewall or nothing listening'],
          ['port open, a 500', '7', 'the network path works; the app failed'],
          ['works by IP, fails by name', '7 (DNS)', 'only the name lookup is broken'],
          ['works from one machine, not another', '3 or 4', 'the path or permission: a source range, security group or route']
        ]
      }, {
        title: 'ALB or NLB: a layer question',
        head: ['', 'ALB (layer 7)', 'NLB (layer 4)'],
        rows: [
          ['Sees', 'the whole HTTP request: method, path, host, headers, cookies', 'only addresses and ports'],
          ['Can', 'route by path or host, rewrite, authenticate, stick sessions', 'carry any TCP or UDP protocol'],
          ['TLS', 'terminates it, which is how it reads the request', 'terminates, or passes encrypted bytes through'],
          ['Client IP', 'replaced; read X-Forwarded-For', 'preserved'],
          ['Reach for it when', 'HTTP with routing rules, WAF, per-path targets', 'not HTTP, extreme throughput, static IPs, true source IP']
        ]
      }, {
        title: 'Four things that block a packet, at four layers',
        head: ['Layer', 'Control', 'Behaviour', 'What failure looks like'],
        rows: [
          ['L3', 'route table', 'no path at all', 'timeout, and no firewall log anywhere'],
          ['L3/L4', 'network ACL', 'subnet, stateless: return traffic needs its own rule', 'requests leave, replies vanish (ephemeral ports)'],
          ['L4', 'security group', 'instance, stateful', 'silent timeout on one port while others work'],
          ['L7', 'WAF rule', 'judges the request content', 'a fast, clean 403 with a rule id']
        ]
      }],
      points: [
        'Each layer wraps what came from above in its own header and never opens the payload. That is why an NLB can carry a protocol it has never seen, and an ALB must decrypt before routing by path.',
        'Memory aids: top down "All People Seem To Need Data Processing"; bottom up "Please Do Not Throw Sausage Pizza Away".',
        'Real networks run TCP/IP; layers 5 to 7 blur into one in practice. OSI survives as a shared vocabulary: "a layer 3 problem" means routing.',
        'Debug by climbing: ping (L3), nc (L4), openssl (L6), curl (L7). Each rung only makes sense once the one below passed.'
      ],
      terms: [
        ['encapsulation', 'wrapping something in an outer layer that hides what is inside'],
        ['payload', 'the part being carried, which the carrier never opens'],
        ['header', 'the writing on the outside of the wrapper'],
        ['hop', 'one leg of the journey, between two neighbours'],
        ['TCP', 'delivers data reliably and in order'],
        ['UDP', 'fire and forget: faster, no delivery promise'],
        ['TLS', 'the encryption that makes it https'],
        ['MAC address', 'the name of one network card, used for one hop'],
        ['MTU', 'the largest packet a link will carry'],
        ['NAT', 'lets private machines reach out without being reachable'],
        ['WAF', 'a filter that blocks known-bad web requests']
      ],
      remember: 'Refused means you arrived; timed out means you were dropped; climb the stack to find which floor.'
    },
    {
      title: 'Network building blocks',
      idea: 'A private subnet is private because its route table has no path to the internet gateway, not because of a firewall. Most network questions are about which path exists and which control sits on it.',
      picture: 'A gated estate: public houses have a path to the front gate; private houses have none. Residents can order a taxi out through the gate and it brings them back, but a stranger cannot ride it in.',
      tables: [{
        title: 'Scenes from the simulator',
        head: ['Scene', 'What happens', 'The lesson'],
        rows: [
          ['Internet to web server (public subnet, public IP)', 'reached', 'this is what a public subnet means'],
          ['Internet to database (private subnet)', 'dropped at the gateway', 'no route, and no firewall involved'],
          ['Database out via NAT', 'succeeds; replies return through the same translation', 'NAT is one way by design'],
          ['Internet to the NAT gateway', 'dropped', 'inbound needs a load balancer or public instance'],
          ['GCP, Tokyo app to Frankfurt database', 'connected; one firewall rule covers both', 'one global VPC'],
          ['AWS or Azure, same request, day one', 'nothing denied it; the road is not built', 'regional networks need peering or a hub'],
          ['Tokyo to Sydney via Frankfurt', 'needs a peering per pair, or a Transit Gateway or Virtual WAN', 'peering is not transitive'],
          ['Overlapping CIDRs', 'can never be joined', 'plan addresses before building'],
          ['ALB to a raw TCP game server', 'wrong layer', 'non-HTTP needs the NLB'],
          ['VPC A to VPC B over PrivateLink', 'connected, networks never routable to each other', 'one service, not one network'],
          ['VPC A to S3 where the bucket policy denies', 'denied at the destination', 'connectivity and authorisation are different problems']
        ]
      }],
      points: [
        'Global does not mean global subnets (even on GCP a subnet is regional), free (inter-region traffic is billed), or faster than physics (Tokyo to Frankfurt is still a quarter of a second). And one wrong GCP firewall rule can reach every region at once.',
        'Three doors at three layers: <b>API Gateway</b> (auth, quotas, per-route contracts, can invoke a function), <b>ALB</b> (paths and hosts), <b>NLB</b> (TCP/UDP, keeps the client IP).',
        'A <b>security group</b> is stateful (the reply is allowed automatically) and deny by default; a <b>network ACL</b> is stateless and needs both directions written.',
        '<b>PrivateLink</b> puts an endpoint in your own VPC; arriving at the letterbox is not being let in: the target’s resource policy still decides.',
        'AWS reserves the first four addresses and the last in every subnet; GCP reserves four. A /28 gives <b>11</b> usable, not 16.'
      ],
      terms: [
        ['CIDR', 'a range of addresses written as a block, like 10.0.0.0/16'],
        ['route table', 'a subnet’s map: for each destination, which door the traffic uses'],
        ['internet gateway', 'the VPC’s one door to the internet'],
        ['NAT gateway', 'lets private machines reach out without being reachable'],
        ['peering', 'connecting two networks so they can reach each other'],
        ['private link', 'a hatch exposing one service instead of joining networks'],
        ['stateful / stateless', 'whether a firewall remembers it let a request in']
      ],
      remember: 'Public is a route plus an address; private is the absence of a route.'
    },
    {
      title: 'The landing zone: the estate before the tenants',
      idea: 'A landing zone is the accounts, networks, address plan, doors and rules you lay out once so every application inherits them. Getting it roughly right is cheap; changing it after four hundred workloads is the most expensive work there is.',
      picture: 'A business park before its first tenant: the perimeter fence, the security gate, public and staff-only roads, the loading bay, the postcodes. Nobody notices when it is right; everyone notices when two buildings share an address.',
      tables: [{
        title: 'The containers, and which are real walls',
        head: ['Layer', 'What it is', 'Wall?'],
        rows: [
          ['Organisation', 'the whole company: billing, guardrails, who may create what', 'governance'],
          ['Account / subscription / project', 'the strongest wall you get', 'hard: a mistake cannot cross it'],
          ['VPC / VNet', 'one private network; nothing routes in or out unless you say so', 'hard between networks'],
          ['Subnet', 'a slice with its own routing and rules', 'soft: one misconfigured rule opens it'],
          ['Resource', 'the server, database, load balancer', 'soft']
        ]
      }, {
        title: 'Why one company has four networks (hub and spoke)',
        head: ['Network', 'What it is', 'Protects you from'],
        rows: [
          ['Internet-facing (DMZ)', 'the shopfront: the only door onto the internet', 'a break-in reaching the office or warehouse'],
          ['Perimeter (inspection, transit)', 'the gate everything drives through: firewalls, outbound proxy, the router joining the estate', 'traffic going A to B unseen'],
          ['Intranet (corporate, shared)', 'the link to offices and the tools everything depends on', 'the internet edge being one hop from the corporate directory'],
          ['Workload spokes', 'where applications live, per environment, unit or system', 'one team’s bad afternoon becoming everyone’s']
        ]
      }, {
        title: 'The seven tiers',
        head: ['Tier', 'What lives there', 'Route to the internet?', 'Who may reach it'],
        rows: [
          ['Public / edge', 'load balancers, reverse proxies, NAT', 'yes, the only tier with one', 'the world, on 443 only'],
          ['Firewall', 'firewall endpoints only', 'routed through, not out', 'nothing directly'],
          ['Bastion / management', 'the one jump host, if any', 'no', 'named admins, MFA, recorded'],
          ['App', 'servers, containers, functions', 'outbound only, via the proxy', 'the load balancer’s security group'],
          ['Shared utility', 'directory, DNS, patching, monitoring, backup', 'outbound only, tightly listed', 'every spoke; it must not reach back'],
          ['Endpoint', 'private endpoints to cloud services', 'no, that is the point', 'app and data tiers'],
          ['Data', 'databases, caches, queues', 'none at all', 'the app tier’s security group only']
        ]
      }],
      points: [
        'Spokes talk through the hub, never directly: one place where traffic between your own networks can be seen and stopped. Forty meshed spokes means about eight hundred unwatched paths.',
        'The hub has different names: Transit Gateway (AWS), Virtual WAN hub or hub VNet (Azure), shared VPC or Network Connectivity Center (GCP).',
        'Two questions place anything: <b>does the internet need to reach it?</b> and <b>does it need to reach out?</b> Almost nothing you write belongs in a public subnet.'
      ],
      terms: [
        ['landing zone', 'the accounts, networks, address plan and rules laid out before workloads'],
        ['blast radius', 'the most damage something can do if it goes wrong'],
        ['hub and spoke', 'networks joined through one central hub'],
        ['perimeter', 'the gate all traffic passes through and is inspected at'],
        ['bastion', 'the single controlled door administrators use'],
        ['egress', 'traffic going out'],
        ['organisation policy', 'a company-wide rule no project can override']
      ],
      remember: 'Two hard walls (account, network), two soft ones (subnet, resource), and every spoke through the hub.'
    },
    {
      title: 'A road AND a key: what actually stops a request',
      idea: 'Getting in needs a road to the door and a key that turns. Network controls and identity policies are separate systems, and-ed together, and one explicit deny anywhere beats every allow.',
      picture: 'A building: a road to the door, a key that turns, and your name on the list inside. Missing the road and missing the key feel completely different: one is being lost, the other a locked door.',
      tables: [{
        title: 'Security group, network ACL, firewall',
        head: ['', 'Security group', 'Network ACL', 'Firewall'],
        rows: [
          ['Attaches to', 'the resource’s interface', 'the whole subnet', 'traffic routed into it'],
          ['Stateful?', 'yes', 'no: allow the return traffic yourself', 'yes'],
          ['Rules', 'allow only', 'allow and deny', 'allow, deny, inspect by domain, protocol or signature'],
          ['Evaluated', 'all at once; any match permits', 'in number order; first match wins', 'rule groups in order'],
          ['Can refer to', 'another security group by name', 'address ranges only', 'domain names'],
          ['Use it for', 'real access control, always', 'a coarse subnet-wide backstop', 'egress control and deep inspection']
        ]
      }, {
        title: 'The badge and the door',
        head: ['', 'Identity policy (on the badge)', 'Resource policy (on the door)'],
        rows: [
          ['Attached to', 'a user, group or role', 'the thing being accessed'],
          ['Answers', 'what may this identity do, to what?', 'who may do things to me?'],
          ['Examples', 'IAM role policy, Azure role assignment, GCP binding', 'S3 bucket, KMS key, SQS queue, VPC endpoint policy'],
          ['Cross-account', 'not enough alone', 'not enough alone: both must say yes'],
          ['Can name an outsider', 'no', 'yes, which is how a bucket becomes public (Principal: *)']
        ]
      }, {
        title: 'The pairing rules (belongs with / never with)',
        head: ['This', 'Belongs with', 'Never with'],
        rows: [
          ['Internet gateway', 'the internet-facing VPC only', 'a workload spoke (it bypasses inspection)'],
          ['App servers', 'a private subnet per zone behind a load balancer', 'a public subnet; internet access is an egress question'],
          ['Databases', 'the data tier, reachable only from the app tier', 'any subnet with an internet route; check the public-accessibility flag'],
          ['NAT gateway', 'a public subnet per zone, proxy in front', 'being mistaken for a security control'],
          ['Firewall', 'its own subnet per zone', 'sharing a subnet (Azure refuses)'],
          ['Partner access', 'a private link to one service', 'peering, which locks both address plans together'],
          ['Security group rules', 'a reference to another group', 'a hard-coded CIDR'],
          ['Workload credentials', 'an attached role or managed identity', 'an access key in a config file'],
          ['A KMS key', 'a key policy delegating to IAM first', 'an IAM policy alone'],
          ['Private endpoints', 'an endpoint policy scoped to your organisation', 'left open: a tidy route to someone else’s account']
        ]
      }],
      steps: {
        title: 'The order every request is decided in',
        items: [
          ['Any explicit deny, anywhere', 'wins immediately; nothing further is read'],
          ['The organisation guardrail', 'must permit it; a member-account admin cannot exceed it'],
          ['Any permissions boundary', 'the ceiling on what a delegated role can grant itself'],
          ['The identity policy', 'and, cross-account, the resource policy too'],
          ['The network', 'a route, a security group that allows it, an ACL that lets the reply home']
        ]
      },
      points: [
        'The stateless ACL outage: allow inbound 443 and outbound 443, and replies still vanish, because they leave from high ports. Allow outbound <b>1024-65535</b>.',
        'A <b>KMS key policy</b> is the root of trust: an IAM grant of kms:Decrypt does nothing until the key policy delegates to IAM.',
        'A <b>VPC endpoint policy</b> scoped to your organisation stops a valid role on a private path uploading to someone else’s account: a data perimeter.',
        'A private endpoint works only because DNS returns the private address. Get the private zone wrong and traffic quietly goes over the internet through NAT; the only symptom is the NAT bill.',
        '<b>CIDR</b>: a /16 is 65,536 addresses, a /24 256, a /28 16. Use only private ranges (10/8, 172.16/12, 192.168/16), never overlap anything you might connect, allocate top down, leave headroom. AWS adds secondary ranges but never resizes a subnet; Azure resizes only an empty subnet; GCP expands but never shrinks.',
        'A <b>reverse proxy</b> faces visitors coming in (TLS, routing, WAF, rate limits); a <b>forward proxy</b> faces your workloads going out (allow-list, inspection, logs).'
      ],
      traps: [
        ['It hangs, so it is a permissions problem.', 'Permissions answer at once with AccessDenied. A hang is a network control.'],
        ['The role has full access, so it must work.', 'Look for an explicit deny above it: SCP, boundary, endpoint policy, or the key policy.'],
        ['NAT is a security control.', 'It hides who is asking; it does not care where they go. That is the forward proxy’s job.']
      ],
      terms: [
        ['security group', 'a stateful allow-list on one resource’s interface'],
        ['network ACL', 'a stateless allow and deny list on a subnet edge'],
        ['identity policy', 'what an identity may do'],
        ['resource policy', 'who may act on this resource'],
        ['SCP', 'service control policy: an organisation-wide cap on what accounts may do'],
        ['AccessDenied', 'a fast, explicit refusal, as opposed to a hang'],
        ['reverse proxy', 'takes requests on the user’s behalf in front of your servers'],
        ['forward proxy', 'checks whether your workloads may go somewhere, and logs it'],
        ['gateway endpoint', 'a free private door to object storage, added to a route table'],
        ['interface endpoint', 'a private address in your network for a service']
      ],
      remember: 'A road and a key, both must say yes, and one deny beats everything.'
    },
    {
      title: 'VPC design: who can reach whom by accident',
      idea: 'Inside a VPC everything can reach everything unless a rule says no; between VPCs nothing can reach anything unless somebody built a path. Decide which things should be one mistake away from each other.',
      picture: 'An office building: the plot is the VPC, floors are subnets, the lobby entrance is the internet gateway, the staff-only exit is NAT, each office door has a key list (security group), each lift lobby has a guard (network ACL), the receptionist is the load balancer, the mailroom opening suspicious post is the web firewall.',
      steps: {
        title: 'Building the fences (the walkthrough)',
        items: [
          ['One server on the open internet', 'scanners find it within an hour and try passwords on the database.'],
          ['The VPC', '10.0.0.0/16, 65,536 addresses; nothing in or out yet.'],
          ['Subnets', 'public 10.0.1.0/24 and private 10.0.2.0/24, each twice in two zones. A subnet is a slice of addresses plus a route table.'],
          ['Internet gateway and route', '0.0.0.0/0 to the gateway in the public table only, and a public address on the web server.'],
          ['NAT', 'a NAT gateway in the public subnet; the private table sends outbound through it.'],
          ['Security groups', 'web 443 from anywhere, app 8080 from the web group, database from the app group. Write rules in terms of groups.'],
          ['Network ACL', 'a second fence on the private subnet edge; can deny a range; checks each direction.'],
          ['Load balancer', 'the only public address; web servers move to the private subnet.'],
          ['Web application firewall', 'reads the request text and blocks known attack shapes.'],
          ['Count the fences', 'six between a stranger and the database, none depending on the app’s code.']
        ]
      },
      tables: [{
        title: 'Five axes to split networks on',
        head: ['Split by', 'Right when', 'Costs you'],
        rows: [
          ['Environment', 'almost always: the first split', 'almost nothing'],
          ['Workload or team', 'teams genuinely deploy independently', 'a hub and careful address planning'],
          ['Data sensitivity', 'card data, health records, an auditor', 'every crossing becomes a designed interface'],
          ['Region', 'latency or residency (forced on AWS and Azure; a choice on GCP)', 'multi-region everything'],
          ['Connectivity need', 'both an internet presence and a corporate link', 'a perimeter to route through']
        ]
      }, {
        title: 'Sizing subnets',
        head: ['Tier', 'Needs', 'Size'],
        rows: [
          ['Public / edge', 'a handful of addresses', 'tiny: /27 or /28 per zone'],
          ['App', 'one per instance at peak plus a deployment’s overlap', 'large'],
          ['Data', 'a few per database and replica', 'small'],
          ['Endpoint', 'one per endpoint per zone, only ever growing', 'bigger than feels necessary: it runs out first'],
          ['Firewall', 'vendor minimums', 'Azure demands at least /26']
        ]
      }, {
        title: 'A starting point that is defensible on day one',
        head: ['Decision', 'Start with', 'Change it when'],
        rows: [
          ['Networks', 'two: production and non-production', 'a third team needs isolation, or regulated data arrives'],
          ['Address block', 'a /16 per network from a written plan, mostly unallocated', 'never: this one cannot be redone'],
          ['Zones', 'three, one subnet per tier per zone', 'only downward, accepting zone failure'],
          ['Internet access out', 'NAT per zone and private endpoints from the start', 'add a proxy when data is worth taking'],
          ['Admin access', 'a managed session service, no bastion', 'only if no managed option exists'],
          ['Joining networks', 'one peering', 'a hub at three or four networks']
        ]
      }],
      points: [
        'A public subnet does not mean a public address, and a public address in a private subnet does nothing: you need the route and the address.',
        'A managed database’s <b>public accessibility</b> setting gives it an address and a path regardless of subnet: the commonest way a database reaches the internet.',
        'Only four kinds of thing belong in a public subnet: internet-facing load balancers, NAT gateways, outbound proxies, and a bastion only if nothing managed exists.',
        'You can grow a VPC by adding a range; you cannot resize a subnet in use. Too small is a migration; too large costs nothing.'
      ],
      traps: [
        ['One VPC per workload is disciplined.', 'It produces forty networks and a routing table two people understand. Split by environment first.'],
        ['A single NAT gateway is enough.', 'Until its zone fails and takes outbound connectivity for every zone. One per zone.']
      ],
      terms: [
        ['VPC', 'your own private network in a cloud'],
        ['subnet', 'a slice of addresses plus a route table'],
        ['environment', 'production, testing, sandbox: the same system at different stakes'],
        ['hub', 'one place all networks attach to'],
        ['headroom', 'spare addresses for growth you have not imagined'],
        ['SSH', 'an encrypted terminal connection to a machine']
      ],
      remember: 'Get the addressing right, keep the rest small, add parts when you can name what breaks without them.'
    },
    {
      title: 'NGINX and the two kinds of load balancer',
      idea: 'NGINX is a fast, calm receptionist in front of your app: web server, reverse proxy, load balancer and edge in one process. A load balancer either reads the envelope (layer 4) or opens the letter (layer 7).',
      picture: 'Two receptionists: one reads the envelope and sends the courier up unopened, fast and good for any parcel; the other opens the letter and walks it to the right person, slower and far more useful.',
      tables: [{
        title: 'Layer 4 or layer 7',
        head: ['', 'Layer 4', 'Layer 7'],
        rows: [
          ['Reads', 'the envelope: addresses and port', 'the letter: path, site name, cookies'],
          ['Does', 'forwards the connection as it is', 'ends the connection, decrypts, opens its own to the server'],
          ['Certificate', 'on every server (bytes pass through)', 'once, on the balancer'],
          ['Health check', 'can I open port 443?', 'GET /health and read the answer'],
          ['Protocols', 'anything with connections: web, databases, games, email', 'web only'],
          ['Pick when', 'a port is all it must decide by, or raw client IP', 'a page, site name or cookie decides']
        ]
      }, {
        title: 'What goes wrong, and what you see',
        head: ['You see', 'It means', 'Do'],
        rows: [
          ['502 Bad Gateway', 'the app said nothing: crashed, not listening, wrong port', 'check the app and upstream address; almost never NGINX'],
          ['504 Gateway Timeout', 'the app answered too slowly (default patience 60 s)', 'fix the slow endpoint; raise proxy_read_timeout only for genuinely long work'],
          ['499 in the log', 'the visitor gave up first (NGINX-only code)', 'not a bug, but many mean you are too slow'],
          ['413 Request Entity Too Large', 'the default upload limit is 1 MB', 'client_max_body_size on that route'],
          ['Streaming arrives all at once', 'buffering', 'proxy_buffering off on that route'],
          ['Every visitor has the same IP', 'forwarded headers missing', 'X-Forwarded-For, set_real_ip_from for trusted proxies'],
          ['Too many open files', 'the connection ceiling', 'raise worker_connections and worker_rlimit_nofile together'],
          ['Upstream ports exhausted', 'a new connection per request', 'keepalive in the upstream, HTTP/1.1, empty Connection header'],
          ['A config change took the site down', 'it was not tested', 'nginx -t, then nginx -s reload (graceful)']
        ]
      }],
      steps: {
        title: 'One request through NGINX',
        items: [
          ['Accept', 'listen 443 ssl; NGINX holds the connection, the app knows nothing yet'],
          ['TLS', 'the padlock is undone at the front desk: one place to renew certificates'],
          ['Which site', 'server_name from the Host header; no match means the first block answers'],
          ['Which path', 'exact = first, then longest prefix, then regexes in order'],
          ['Cache', 'a hit is a disk read; proxy_cache_use_stale serves old copies while the app is down'],
          ['Which copy', 'upstream with least_conn; passive health checks (active ones are paid)'],
          ['Pass it on honestly', 'Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto'],
          ['The answer back', 'gzip; buffering protects the app from slow clients, but off for streaming'],
          ['Log it', 'request_time against upstream_response_time: a big gap means a slow client, not a slow app']
        ]
      },
      points: [
        'One worker per CPU core, each an event loop holding thousands of connections, so memory stays flat as traffic climbs.',
        'A port that answers is not a server that works: a layer 4 check keeps sending a third of users to a crashed app.',
        'Big sites run layer 4 at the edge and layer 7 behind. In Kubernetes, NGINX is usually the ingress controller.',
        'Rate limiting is a leaky bucket: burst is how full it may get; nodelay lets the burst through at once.',
        'NGINX you run: your upkeep, total control, the cost of the machines, the same config anywhere. A managed balancer: their upkeep, what the console exposes, per hour plus per request.'
      ],
      terms: [
        ['reverse proxy', 'forwards requests to your app and brings the answer back'],
        ['upstream', 'the group of app servers NGINX forwards to'],
        ['cache hit', 'the answer already stored, so no work is repeated'],
        ['hit rate', 'the share of requests answered from the cache'],
        ['keepalive', 'reusing connections instead of opening a new one each time']
      ],
      remember: '502: the app said nothing. 504: it said it too late. 499: the visitor left first.'
    },
    {
      title: 'IAM and policy across three clouds',
      idea: 'Every permission says one sentence: who may do what, on which thing, when. The three clouds disagree about the grammar, and about whether a grant high in the tree flows down.',
      picture: 'Giving someone a master key at head office: it opens the branch offices and every cupboard in them, and nobody at the branch was asked.',
      tables: [{
        title: 'The same concept, three names',
        head: ['What', 'AWS', 'GCP', 'Azure'],
        rows: [
          ['The grant', 'a JSON policy on an identity or resource', 'a binding: member, role, resource', 'a role assignment: principal, role, scope'],
          ['Workload identity', 'IAM role (instance profile, IRSA)', 'service account', 'managed identity'],
          ['Containers', 'Organization, OU, account', 'organisation, folder, project', 'tenant, management group, subscription, resource group'],
          ['Permission guardrail', 'service control policy', 'IAM deny policy', 'deny assignment (rarely yours)'],
          ['Configuration guardrail', '(SCPs cap actions, not shapes)', 'organisation policy constraints', 'Azure Policy'],
          ['Ceiling for delegation', 'permissions boundary', 'none', 'none'],
          ['Temporary elevation', 'Identity Center temporary access', 'Privileged Access Manager', 'PIM, eligible not assigned'],
          ['The escalation permission', 'iam:PassRole', 'iam.serviceAccounts.actAs', 'assigning a managed identity'],
          ['Inherit down the tree?', 'no: the tree only restricts', 'yes', 'yes'],
          ['The dangerous default', 'a wildcard action and resource', 'basic roles: Owner, Editor, Viewer', 'Owner, User Access Administrator']
        ]
      }, {
        title: 'Segregation: where to draw the lines',
        head: ['Line', 'How', 'Buys you'],
        rows: [
          ['Environment', 'a separate account, project or subscription, not a tag', 'the only boundary that stops a script pointed at the wrong place'],
          ['Application', 'one per application per environment, when big enough', 'blast radius and clean cost'],
          ['Duty', 'whoever grants is not whoever uses; pipelines deploy, people approve', 'no self-granting'],
          ['Human and machine', 'never share identities between people and workloads', 'clean revocation'],
          ['Read, write, admin', 'three tiers, admin time-boxed', 'no standing admin to find'],
          ['Break glass', 'two unused accounts, sealed, alerting on use', 'no permanent weakening of guardrails']
        ]
      }],
      steps: {
        title: 'Provisioning roles without a second job',
        items: [
          ['Identity in one place', 'one identity provider federated into every cloud'],
          ['Groups carry access', 'joining the group is onboarding; leaving is offboarding'],
          ['Roles from the catalogue', 'predefined first; custom only when the closest is too wide'],
          ['Elevation is temporary', 'request, justify, approve, expire'],
          ['Grants live in code', 'role assignments reviewed like any change'],
          ['Review on a schedule', 'and report what is reachable, not just what was granted']
        ]
      },
      points: [
        'Two gates: a <b>guardrail</b> asks "may anyone do this here, ever?" without caring who you are; a <b>permission</b> asks "may this caller?". Both must open.',
        'A machine proves who it is through its surroundings: short-lived tokens, nothing stored. Turn off key creation with a guardrail; use workload identity federation for CI.',
        'Escalation hides in "may attach an identity": the permission to hand out an identity is the permission to become it.',
        'Read access to production: one grant per account on AWS; one binding on the folder (GCP) or management group (Azure), covering future projects too.',
        'Permissions only accumulate unless something removes them: expiry, group membership, identities dying with their resource.'
      ],
      traps: [
        ['An SCP can fix a missing permission.', 'SCPs never grant; they only cap.'],
        ['Editor is a modest role.', 'It can delete almost anything.'],
        ['Share one identity across services.', 'It collects everyone’s permissions and makes the audit log useless.']
      ],
      terms: [
        ['IAM', 'identity and access management: who may do what'],
        ['least privilege', 'granting the smallest thing that does the job'],
        ['inheritance', 'a permission given high up applies to everything beneath'],
        ['guardrail', 'a rule above an account nobody inside can override'],
        ['explicit deny', 'a refusal that beats every grant'],
        ['boundary', 'a ceiling on what one identity may do'],
        ['break glass', 'sealed emergency accounts whose use alerts loudly']
      ],
      remember: 'Grant to groups, keep admin temporary, and make removal automatic.'
    },
    {
      title: 'The GCP Professional Cloud Architect exam',
      idea: 'Google’s exam gives four defensible architectures and asks which one this company can accept. The losing answers are not wrong; a stated constraint rules them out.',
      picture: 'Choosing a car for someone else: the fastest one is not the answer if they said it must fit three child seats and cost under fifteen thousand.',
      tables: [{
        title: 'How it differs from the AWS professional exam',
        head: ['', 'AWS professional', 'Google architect'],
        rows: [
          ['Question shape', 'a situation, four services', 'a situation, four architectures, several of which work'],
          ['What decides it', 'a trigger phrase', 'a stated requirement that eliminates the others'],
          ['Case studies', 'none', 'published in advance; many questions reference them'],
          ['Non-technical marks', 'some', 'many: business, stakeholders, team capability, cost']
        ]
      }, {
        title: 'A case study is four kinds of sentence',
        head: ['Kind', 'Reads like', 'Does'],
        rows: [
          ['Business requirement', '"reduce time to market", "cut costs 30%"', 'eliminates options; often decides between equals'],
          ['Technical requirement', '"99.9% availability", "must not lose telemetry"', 'sets the floor'],
          ['Constraint', '"no downtime", "data stays in the EU", "no Kubernetes experience"', 'the quiet killer'],
          ['Scene-setting', 'company history, ambitions', 'nothing']
        ]
      }, {
        title: 'Google-shaped answers when two options work',
        head: ['Choice', 'The exam wants'],
        rows: [
          ['Managed or self-operated', 'managed, unless the case says otherwise'],
          ['Policy or written standard', 'the enforced organisation policy constraint'],
          ['Where to put a control', 'as high as it belongs: organisation, folder, project'],
          ['Granting access', 'a predefined role on a group, narrowest scope'],
          ['Joining networks', 'Shared VPC when one team owns the network'],
          ['Reaching Google services privately', 'Private Google Access or Private Service Connect'],
          ['A monolith under time pressure', 'lift onto Compute Engine now, modernise later'],
          ['Cutting compute cost', 'committed use for steady load, Spot for interruptible'],
          ['Regulated data', 'whatever constrains location and access, even at a cost']
        ]
      }, {
        title: 'Signals that settle questions',
        head: ['Signal', 'Points to', 'The deciding boundary'],
        rows: [
          ['relational, global, strongly consistent', 'Spanner', 'only when one primary cannot hold the writes'],
          ['relational, one region', 'Cloud SQL (AlloyDB for heavy PostgreSQL)', 'the default'],
          ['huge writes, key lookups, time series', 'Bigtable', 'no joins; above about a terabyte'],
          ['ad-hoc analytics over history', 'BigQuery', 'a warehouse, not a serving database'],
          ['documents, mobile clients, offline sync', 'Firestore', 'client sync is the tell'],
          ['interruptible, batch, fault-tolerant', 'Spot VMs', 'must tolerate being stopped'],
          ['steady, always on', 'committed use discounts', 'sustained use applies automatically'],
          ['accessed under once a month / quarterly / rarely', 'Nearline / Coldline / Archive', '30 / 90 / 365-day minimums'],
          ['private dedicated bandwidth', 'Dedicated Interconnect', 'Partner if no colocation; HA VPN if internet is fine'],
          ['prevent data leaving even with valid credentials', 'VPC Service Controls', 'the phrase about credentials'],
          ['host maintenance must not restart the VM', 'live migration', 'Google-specific']
        ]
      }],
      points: [
        'Read the case once for the story, then with a pen for the eight to twelve sentences that rule options out.',
        'Worked case (fictional): 4,000 lorries reporting every ten seconds, telemetry must not be lost, personal data stays in the EU, nine ops staff with no Kubernetes, a Java monolith that cannot be rewritten, contracts ending in fourteen months.',
        'Where a control belongs: "across the company, nobody may" is an organisation policy; "everyone in the data department" a folder; "this team" a project; "this one bucket" the resource.',
        'IAM grants what an identity may do; an organisation policy constrains what may exist. "Nobody may create a public bucket" is a policy constraint, not IAM.'
      ],
      steps: {
        title: 'On the day',
        items: [
          ['Read the case studies beforehand', 'and carry the constraint list in your head'],
          ['Re-read constraints before options', 'the options are written to be individually attractive'],
          ['Eliminate on the least technical word', '"guarantee", "no downtime", "small team", "must remain in"'],
          ['When two survive, prefer less operational burden', 'managed, enforced, existing'],
          ['Do not reach for the most capable service', 'unjustified capability is wrong, not safe'],
          ['Flag and move at ninety seconds', 'marks are equal']
        ]
      },
      terms: [
        ['case study', 'a long company scenario published in advance'],
        ['constraint', 'something that rules options out'],
        ['Shared VPC', 'one host project owns the network; service projects use it'],
        ['VPC Service Controls', 'a perimeter data may not cross, whoever asks'],
        ['committed use discount', 'a lower rate for a one or three year commitment'],
        ['Spot VM', 'a cheap machine the cloud may take back at any moment']
      ],
      remember: 'Several work; the constraint picks one. Prefer managed, enforced, and existing.'
    },
    {
      title: 'The AWS SAP-C02 cheatsheet',
      idea: 'SAP-C02 assumes you know what services do and tests whether, in a messy scenario, you pick the option that meets every stated requirement at the lowest cost and effort.',
      picture: 'Flashcards before a driving theory test: reading the code feels like learning; turning a card and getting it wrong is what sticks.',
      tables: [{
        title: 'The exam',
        head: ['Domain', 'Weight', 'Asks'],
        rows: [
          ['1 Organisational complexity', '26%', 'many accounts, shared networks, guardrails, cross-account, central billing and logging'],
          ['2 New solutions', '29%', 'green-field design against availability, latency, RTO/RPO, security, cost'],
          ['3 Continuous improvement', '25%', 'improve something slow, fragile, insecure or expensive, usually without a rewrite'],
          ['4 Migration and modernisation', '20%', 'out of the data centre, then cloud-native, often as two steps']
        ]
      }, {
        title: 'Trigger words (selection)',
        head: ['When you see', 'Usually', 'Because'],
        rows: [
          ['private, consistent bandwidth from the data centre', 'Direct Connect + VPN backup', 'a VPN rides the internet'],
          ['Direct Connect and encrypted', 'IPsec VPN over it, or MACsec', 'Direct Connect is private, not encrypted'],
          ['hundreds of VPCs talking', 'Transit Gateway', 'peering is not transitive'],
          ['two VPCs, cheapest', 'VPC peering', 'no attachment charge'],
          ['expose a service without routing', 'PrivateLink endpoint service', 'no CIDR overlap worry'],
          ['private S3 or DynamoDB', 'gateway endpoint', 'free; interface endpoints are billed'],
          ['static IP, TCP/UDP, global', 'Global Accelerator', 'anycast at layer 4'],
          ['many accounts, one set of guardrails', 'Organizations + SCPs', 'cap, never grant; not the management account'],
          ['delegate admin within a limit', 'permissions boundary', 'AWS-only'],
          ['on-premises AD, single sign-on', 'IAM Identity Center federated', 'never IAM users'],
          ['audit every API call org-wide', 'organisation CloudTrail to a locked bucket', 'delivered where audited accounts cannot edit'],
          ['infrequent, must cost nothing idle', 'Lambda', 'scale to zero'],
          ['runs over fifteen minutes', 'Fargate, ECS or Batch', 'Lambda’s hard ceiling'],
          ['steady 24/7', 'Compute Savings Plans', 'baseline commitment'],
          ['fault-tolerant batch, lowest cost', 'Spot', 'never for jobs that cannot be interrupted'],
          ['per-core licensing', 'Dedicated Hosts', 'they expose sockets and cores'],
          ['unknown access pattern', 'S3 Intelligent-Tiering', 'the safe default'],
          ['must not be deleted, even by admins', 'Object Lock, compliance mode', 'governance mode can be overridden'],
          ['shared POSIX file system', 'EFS', 'EBS is one instance'],
          ['Windows shares with AD', 'FSx for Windows', 'SMB + AD'],
          ['single-digit ms at any scale', 'DynamoDB', 'no joins'],
          ['relational, minimal failover downtime', 'Multi-AZ', 'read replicas are for reads'],
          ['several regions write the same table', 'DynamoDB global tables', 'no relational answer on AWS'],
          ['ad-hoc SQL over S3', 'Athena', 'no cluster'],
          ['one event, many consumers', 'SNS fan-out to SQS', 'a slow consumer cannot block others'],
          ['multi-step with retries and approvals', 'Step Functions', 'orchestration beats Lambda chains'],
          ['database to a new engine, minimal downtime', 'SCT + DMS', 'replicate until cutover'],
          ['petabytes, the wire takes weeks', 'Snowball / Snowmobile', 'do the arithmetic'],
          ['detect threats from API activity', 'GuardDuty', 'Config, Inspector and Macie do other jobs']
        ]
      }, {
        title: 'Numbers that decide answers',
        head: ['Thing', 'Number', 'Decides'],
        rows: [
          ['Lambda', '15 minutes, up to 10 GB', 'longer moves to Fargate, ECS or Batch'],
          ['Lambda in a VPC', 'no internet without NAT', 'a classic wrong answer'],
          ['SQS', '256 KB per message, 14 days retention', 'big payloads go to S3 with a pointer'],
          ['Kinesis shard', '1 MB/s in, 2 MB/s out', 'divide the stated rate'],
          ['S3 object', '5 TB, multipart above 5 GB', 'upload strategy'],
          ['DynamoDB item', '400 KB', 'blobs belong in S3'],
          ['Aurora', 'up to 15 replicas, about 1 s global lag', 'read scaling and cross-region RPO'],
          ['RDS backups', 'up to 35 days', 'longer needs snapshots or Backup'],
          ['ALB idle timeout', '60 s default', 'connections dropping at a round number'],
          ['VPC subnet', '/16 largest, /28 smallest, 5 reserved', 'a /28 gives 11'],
          ['SCPs', 'do not apply to the management account', 'a domain-one trap']
        ]
      }, {
        title: 'False options that appear anyway',
        head: ['Distractor', 'The truth'],
        rows: [
          ['An SCP grants a permission', 'it only caps'],
          ['Security groups are stateless', 'stateful; NACLs are stateless'],
          ['Peering is transitive', 'it is not'],
          ['Direct Connect is encrypted', 'private, not encrypted'],
          ['Multi-AZ scales reads', 'it is for availability'],
          ['A read replica gives zero RPO', 'it is asynchronous'],
          ['Governance-mode Object Lock is immutable', 'a privileged user can override it'],
          ['Encryption at rest covers in transit', 'two separate requirements']
        ]
      }, {
        title: 'How the wording steers you',
        head: ['Phrase', 'Steers to'],
        rows: [
          ['least operational overhead', 'the managed service, even at higher cost'],
          ['most cost-effective', 'the cheapest that still meets every requirement'],
          ['without changing the application', 'lift and shift, a gateway, a drop-in'],
          ['minimal downtime', 'replication and cutover'],
          ['must not traverse the public internet', 'PrivateLink, endpoints, Direct Connect'],
          ['eventually consistent is acceptable', 'asynchronous replication, caching, NoSQL'],
          ['audit / who did what', 'CloudTrail (Config is what it looks like)']
        ]
      }],
      points: [
        '75 questions in 180 minutes (about 2 minutes 20 seconds each); scaled score, 750 of 1000 to pass.',
        'Read the last sentence first; skim options; strike the factually wrong (usually two); find the one breaking a stated constraint; if two survive prefer managed and simpler; flag at ninety seconds.',
        'Four decisions carry most marks: getting to AWS (Direct Connect, VPN, Transit Gateway), where data goes (S3, EBS gp3, EFS/FSx, RDS/Aurora, DynamoDB, Athena/Redshift), DR by RTO/RPO, and multi-account staples (SCP, boundary, org trail, Resource Access Manager, Control Tower, aws:PrincipalOrgID).'
      ],
      terms: [
        ['Transit Gateway', 'AWS’s hub for connecting many networks'],
        ['Direct Connect', 'a dedicated private circuit into AWS'],
        ['IPsec / MACsec', 'encryption for VPN traffic / for a physical link'],
        ['DMS / SCT', 'Database Migration Service / Schema Conversion Tool'],
        ['Savings Plans', 'a flexible spend commitment for lower compute prices'],
        ['Spot', 'spare capacity at a deep discount that can be taken back']
      ],
      remember: 'Read the last sentence first, eliminate, then prefer the managed survivor.'
    },
    {
      title: 'Pools, timeouts and MVC',
      idea: 'Three pieces of plumbing that cause most mysterious hangs: connection pools sized by arithmetic, idle timeouts that must agree across layers, and code where business rules know nothing of how they were reached.',
      picture: 'A restaurant: the waiter takes orders and never cooks, the kitchen knows the recipes and never talks to you, the plate is how it arrives. That is controller, model and view.',
      tables: [{
        title: 'Connection pool sizing',
        head: ['Question', 'Answer'],
        rows: [
          ['How many connections?', 'requests per second × query time: 400/s at 25 ms needs about 10 (Little’s Law)'],
          ['Why not a huge max?', 'past about the core count, connections contend and throughput falls'],
          ['What does min buy?', 'warm connections, skipping handshake, login and TLS after a quiet spell'],
          ['The autoscaling trap', 'total = instances × max: 20 instances × 20 = 400 at the database'],
          ['Serverless', 'every function may hold a pool; a proxy (RDS Proxy, PgBouncer) multiplexes them']
        ]
      }, {
        title: 'The four pool timeouts',
        head: ['Setting', 'Means', 'Set wrong and'],
        rows: [
          ['connection timeout', 'how long a request waits for a free connection', 'pile-ups, or a spike becomes errors'],
          ['idle timeout', 'how long a spare connection lives', 'constant handshakes, or hoarding'],
          ['max lifetime', 'recycle even healthy connections', 'must be shorter than every idle timeout below, or you hand out a dead socket'],
          ['leak detection', 'warn when held too long', 'a forgotten return drains the pool hours after a deploy']
        ]
      }, {
        title: 'Who closes what',
        head: ['Layer', 'Typical default', 'When it fires'],
        rows: [
          ['ALB', '60 s idle (1 to 4000)', 'an in-flight request becomes a 504'],
          ['NLB', '350 s TCP flows', 'drops the flow; use keep-alive below it'],
          ['NAT gateway', '350 s idle', 'drops silently: the caller hangs'],
          ['API Gateway integration', '29 s', 'a timeout: slower work must be asynchronous'],
          ['App keep-alive', '5 to 75 s', 'shorter than the balancer’s causes intermittent 502s'],
          ['Pool max lifetime', '30 min', 'must be under everything below it'],
          ['Database idle', 'minutes to hours', 'the pool learns only on next use']
        ]
      }, {
        title: 'MVC: who owns what',
        head: ['Layer', 'Owns', 'Must never'],
        rows: [
          ['Model', 'the data and its rules (is this refundable?)', 'know about web requests or produce HTML'],
          ['View', 'turning an answer into HTML, JSON, a PDF', 'query or decide'],
          ['Controller', 'receive, validate shape, call the model, pick a view, map errors', 'contain business rules']
        ]
      }, {
        title: 'Four ways MVC goes wrong',
        head: ['Smell', 'Looks like', 'Hurts because'],
        rows: [
          ['Fat controller', 'rules in the request handler', 'rules testable only through HTTP; a second caller reimplements them'],
          ['Logic in the view', 'templates that query or calculate', 'silent N+1 queries'],
          ['Anaemic model', 'getters and setters only', 'the same rule written several times, drifting (the commonest)'],
          ['God model', 'one class touching everything', 'every change risks everything']
        ]
      }],
      points: [
        'Pool exhaustion and a slow database look identical: waiting for a connection is the pool; waiting on a query is the database.',
        'Two rules prevent most timeout bugs: <b>downstream more patient than upstream</b> (app keep-alive longer than the balancer’s idle timeout), and <b>pool lifetime shorter than every idle timeout beneath it</b>.',
        'Reading symptoms: 504 something upstream lost patience; 502 the connection died mid-handover; a silent hang is usually NAT; a reset after a quiet period is a stale pooled connection.',
        'Relatives: MVP (passive view), MVVM (binding), MVT (Django’s naming), layered or hexagonal (the domain in the middle). The point: business rules should not know how they were reached.'
      ],
      terms: [
        ['connection pool', 'a set of open database connections lent out to requests'],
        ['Little’s Law', 'concurrency = arrival rate × time in system'],
        ['idle timeout', 'how long something sits unused before being closed'],
        ['MVC', 'model, view, controller: data and rules, presentation, request handling']
      ],
      remember: 'Size pools by arithmetic, make each layer more patient than the one in front, keep rules out of controllers.'
    },
    {
      title: 'The architect’s pillars',
      idea: 'Every pro-level question is choosing the right abstraction for a workload: the compute rung, the storage shape, the database shape, the security rings, the DR strategy, the migration R, the cost lever, the signal, the decoupling, the edge.',
      picture: 'Renting kitchens: EC2 is a whole kitchen you clean yourself; Fargate a food truck someone else maintains; Lambda a chef paid per dish, costing nothing when nobody is hungry.',
      tables: [{
        title: 'The pillars in one table',
        head: ['Pillar', 'Key decisions', 'Exam tells'],
        rows: [
          ['Compute', 'EC2 → ECS/EKS on EC2 → Fargate → Lambda (15 min, scale to zero); Savings Plans for baseline; Spot up to 90% off, 2-minute warning; placement groups cluster, spread, partition', 'unpredictable and scale to zero → Lambda; steady → Savings Plan; batch cheapest → Spot; no refactor → EC2 first'],
          ['Storage', 'S3 tiers (Intelligent-Tiering when unsure; lifecycle to IA and Glacier; 11 nines); EBS gp3, io2 for high IOPS; EFS (NFS) vs FSx (Windows, Lustre, ONTAP); Storage Gateway, DataSync, Snow, Transfer Family', 'unknown pattern → Intelligent-Tiering; Windows + AD → FSx for Windows; 500 TB over 100 Mbps → Snowball'],
          ['Databases', 'RDS; Aurora (6-way storage, 15 replicas, Global about 1 s lag); DynamoDB (DAX, global tables, Streams); ElastiCache Redis or Memcached; Redshift, Neptune, Timestream, OpenSearch, DocumentDB', 'global low-latency writes → DynamoDB global tables; relational RPO about 1 s cross-region → Aurora Global; social graph → Neptune'],
          ['Security', 'Organizations and SCPs; roles not keys; Identity Center; KMS envelope encryption (CloudHSM for FIPS 140-2 L3); GuardDuty, Inspector, Macie, Config, Security Hub, CloudTrail; WAF and Shield Advanced', 'prevent across all accounts → SCP; PII in S3 → Macie; who called an API → CloudTrail'],
          ['Resilience', 'multi-AZ first (ALB + ASG over three zones, multi-AZ database); then the four DR strategies; Route 53 failover or Global Accelerator', 'extract RTO/RPO first, pick the cheapest that meets them'],
          ['Migration', 'the 7 Rs: retire, retain, relocate, rehost, replatform, repurchase, refactor; MGN; DMS with CDC + SCT; strangler fig', 'engine change with minimal downtime → SCT + DMS; 500 VMs fast → MGN'],
          ['Cost', 'data in free, out billed; cross-AZ billed both ways; NAT per GB; gateway endpoints; Savings Plans; budgets, tags, anomaly detection', 'reduce NAT cost → endpoints; check data-transfer paths before compute'],
          ['Observability', 'CloudWatch, X-Ray; CloudTrail (who did what) vs Config (what it looks like, and history); Systems Manager Session Manager; StackSets', 'who deleted the bucket → CloudTrail; was SSH ever open → Config; shell without port 22 → Session Manager'],
          ['Integration', 'SQS (one consumer, buffer, DLQ), SNS (fan-out), EventBridge (rules, cross-account), Kinesis (ordered, replayable), Firehose, Step Functions, API Gateway vs ALB', 'spiky writes → SQS; one event, many processors → fan-out; replay → Kinesis'],
          ['Edge', 'CloudFront (cache, OAC, signed URLs); Global Accelerator (2 static anycast IPs, any TCP/UDP, no cache); Route 53 policies: simple, weighted, latency, geolocation, geoproximity, failover, multivalue', 'static IPs for a client firewall → Global Accelerator; EU users to EU → geolocation; gradual shift → weighted']
        ]
      }],
      points: [
        'Pick the highest rung of the compute ladder your constraints allow: everything below it is work your team does forever.',
        'Ask first what <b>shape</b> the data is: rows and joins, key lookups, documents, analytics. The wrong branch is a rewrite later.',
        'Security is rings: organisation, account, network, identity, data. Each assumes the one outside it has failed.',
        'Metrics say something is wrong, logs say what happened, traces say where.',
        'A queue between checkout and email turns a broken email service into late emails instead of broken checkout.',
        'Distance is latency: Sydney to Ireland is about 250 ms each way; a Sydney edge copy is about 20 ms.'
      ],
      terms: [
        ['Fargate', 'run containers without managing servers'],
        ['Intelligent-Tiering', 'S3 storage that moves objects between tiers automatically'],
        ['CDC', 'change data capture: keep copying changes until cutover'],
        ['strangler fig', 'route slices of traffic to new services behind the same API'],
        ['fan-out', 'one event delivered to many independent consumers'],
        ['anycast', 'one address served from many locations, reaching the nearest']
      ],
      remember: 'Highest compute rung, right data shape, rings of security, cheapest DR that meets the numbers.'
    },
    {
      title: 'Disaster recovery: four strategies',
      idea: 'Availability inside a region is multi-AZ and nearly free. Recovery across regions is a business decision priced by two numbers: how long you may be down (RTO) and how much data you may lose (RPO).',
      picture: 'A bank says "closed five minutes at most, lose no transactions": an expensive always-on second city. A blog says "back within a day": keep backups and rebuild.',
      tables: [{
        title: 'The four strategies (primary us-east-1, recovery eu-west-1)',
        head: ['Strategy', 'Running in the recovery region', 'RTO', 'RPO', 'Cost', 'Picture'],
        rows: [
          ['Backup and restore', 'only backups: replicated S3, snapshots, AMIs; rebuild from templates', 'hours (4 to 24)', 'hours (last backup)', 'very low', 'insurance plus blueprints'],
          ['Pilot light', 'the database replicating; app servers as images with the group at zero', 'tens of minutes', 'minutes', 'low', 'the heater’s pilot flame'],
          ['Warm standby', 'a full but shrunken live copy', 'minutes', 'seconds to minutes', 'medium', 'a small furnished flat in another city'],
          ['Multi-site active/active', 'full capacity taking real traffic', 'about zero', 'about zero', 'highest', 'living in both houses']
        ]
      }],
      steps: {
        title: 'Failover sequences',
        items: [
          ['Backup and restore', 'build from infrastructure as code, restore the data; automate it or hours become days'],
          ['Pilot light', 'promote the database copy, scale the group up from zero, flip DNS'],
          ['Warm standby', 'scale up, shift traffic; can take a trickle of live traffic to prove it works'],
          ['Active/active', 'stop sending traffic to the failed region; data needs multi-region writes (DynamoDB global tables, Aurora Global write forwarding)']
        ]
      },
      points: [
        'RPO is measured backwards from the disaster (lost data); RTO forwards (lost time). Back up more often to shrink RPO; keep a warmer standby to shrink RTO.',
        'Data options: Aurora Global (about 1 s RPO), DynamoDB global tables (active-active), S3 cross-region replication, cross-region snapshot copies (the worst RPO).',
        'Pilot light and warm standby differ in one thing: in warm standby, compute is already running.'
      ],
      traps: [
        ['Choose active/active to be safe.', 'Only when the question stops mentioning cost. "RTO 5 minutes, RPO seconds, cost-sensitive" is warm standby.'],
        ['A read replica is a disaster plan.', 'It is asynchronous: it shrinks RPO, it does not make it zero.']
      ],
      terms: [
        ['RTO', 'recovery time objective: how long you may be down'],
        ['RPO', 'recovery point objective: how much recent data you may lose'],
        ['AMI', 'a saved machine image'],
        ['failover', 'switching to the standby when the main fails']
      ],
      remember: 'Read the RTO and RPO first, then buy the cheapest standby that meets them.'
    },
    {
      title: 'Cloud differences that change a design',
      idea: 'The three clouds mostly sell the same things under different names; the atlas lab keeps the names. A handful of structural differences genuinely change an architecture, and they are worth knowing cold.',
      picture: 'Three cars from three makers: most differences are where the buttons are; one is whether it is front or rear wheel drive, and that changes how you drive.',
      tables: [{
        title: 'The differences',
        head: ['Topic', 'AWS', 'GCP', 'Azure'],
        rows: [
          ['Network model', 'VPC regional, subnets zonal; you build the global network', 'VPC global, subnets regional; one firewall policy', 'VNet regional; subnets span the region'],
          ['Isolation boundary', 'the account: heavyweight, planned', 'the project: created in seconds', 'subscription (billing, quota, policy) plus resource group (lifecycle)'],
          ['IAM', 'identity and resource JSON policies, STS', 'bindings inherited down the tree; service accounts', 'RBAC role assignments inherited; managed identities; Azure Policy'],
          ['Global load balancing', 'regional ALB/NLB plus CloudFront, Global Accelerator, Route 53', 'one global anycast balancer, CDN a checkbox', 'Front Door, Application Gateway, Load Balancer, Traffic Manager'],
          ['Pricing', 'commit to Savings Plans or reservations', 'sustained use discounts automatic; per-second billing', 'reservations, savings plans, Hybrid Benefit for existing licences'],
          ['Analytics', 'Redshift you size; Athena; Kinesis shards', 'BigQuery, pay per byte scanned; Pub/Sub, no shards', 'Synapse moving to Fabric; Databricks; Power BI'],
          ['Global relational', 'Aurora Global: one writer region', 'Spanner: multi-region writes with SQL', 'Azure SQL geo-replication; Cosmos DB not relational'],
          ['Containers', 'EKS with assembly; ECS simpler', 'GKE the reference; Autopilot; Cloud Run', 'AKS; Container Apps; App Service'],
          ['Maintenance', 'occasional scheduled reboots', 'live migration', 'memory-preserving migration; availability sets'],
          ['Zones', 'a subnet per zone; cross-AZ billed both ways', 'zone chosen per resource', 'zone per resource; not every region has zones; region pairs'],
          ['Serverless', 'Lambda: one request per instance, 15 min', 'Cloud Run: many concurrent requests, 60 min', 'Functions; Container Apps with KEDA'],
          ['Where a packet stops', 'security groups plus stateless ACLs', 'one stateful firewall layer by tag or service account', 'NSGs on subnet and NIC (both must allow); application security groups'],
          ['Monitoring', 'CloudWatch, X-Ray, Logs Insights syntax', 'Cloud Operations, managed Prometheus', 'Azure Monitor and KQL everywhere'],
          ['Hybrid', 'Outposts: a rack in your building', 'Distributed Cloud: Kubernetes-first software', 'Arc: govern what you already own, anywhere'],
          ['Landing zone', 'Control Tower', 'resource hierarchy and organisation policy', 'Azure Landing Zones, subscription vending']
        ]
      }],
      points: [
        'On GCP much of the SAP-C02 networking (Transit Gateway meshes, inter-region peering) is simply not needed; AWS gives finer blast-radius isolation by default.',
        'An AWS diagram with three subnets per tier does not translate: on GCP and Azure it is one subnet and a placement policy.',
        'Cloud Run’s concurrency can make IO-bound work an order of magnitude cheaper than Lambda, and it changes code: no per-request state in globals.',
        'Getting data in is free everywhere; getting it out, and sometimes across zones, is not. Every request crossing providers is billed at internet rates.',
        'Learn one cloud deeply, then the deltas. For GCP after AWS: global VPC, projects, BigQuery, Spanner, Cloud Run, IAM bindings. For Azure: AZ-104 then AZ-305.'
      ],
      terms: [
        ['VPC / VNet', 'your own private network, named differently per cloud'],
        ['region', 'a geography containing several zones'],
        ['zone', 'one failure domain within a region'],
        ['Hybrid Benefit', 'Azure’s use of existing Windows Server and SQL Server licences'],
        ['OpenTelemetry', 'the portable standard for collecting traces, metrics and logs']
      ],
      remember: 'Same language, a small dictionary of differences: global VPC, light projects, one anycast balancer, BigQuery, Spanner.'
    }
  ],
  check: [
    ['Name the stops a request passes and what each removes the need for.', 'DNS (memorised addresses), CDN edge (global round trips), object storage (files on servers), load balancer (one published server), app servers (fixed capacity), cache (database bottleneck), database (lost state), queue and worker (waiting on slow work).'],
    ['A site is down. In what order do you check?', 'Address, then route, port, handshake, app: the lowest broken layer is the one to fix.'],
    ['Connection refused or timed out: what is the difference?', 'Refused: you reached the host and nothing listened. Timed out: a firewall dropped you silently.'],
    ['What makes a subnet public?', 'A route to the internet gateway in its route table. Nothing else.'],
    ['An instance in a public subnet has no public IP. Reachable from the internet?', 'No: the subnet gives the route, the address gives the reachability.'],
    ['A managed database in a private subnet is reachable from the internet. Why?', 'Its public accessibility setting is on, which overrides the subnet.'],
    ['Instances in a private subnet cannot download updates.', 'No NAT gateway, or no route to it. Not a security group issue.'],
    ['Requests arrive and replies never get back.', 'A stateless network ACL: allow outbound 1024-65535.'],
    ['AccessDenied, but the role has the permission.', 'An explicit deny above it: SCP, permissions boundary, endpoint policy, or the KMS key policy.'],
    ['Another account needs to read your bucket.', 'Both a resource policy naming them and an identity policy on their side.'],
    ['A partner needs one internal API and their addresses overlap yours.', 'PrivateLink or Private Service Connect: the networks are never joined.'],
    ['A private endpoint exists but traffic still crosses the internet.', 'The private DNS zone is not associated with the VPC.'],
    ['Connect forty VPCs with least overhead.', 'A Transit Gateway or Virtual WAN hub: forty attachments instead of 780 peerings.'],
    ['How many NAT gateways?', 'One per availability zone.'],
    ['Which subnet runs out of addresses first?', 'Usually the endpoint tier: an address per endpoint per zone, only ever growing.'],
    ['A /28 gives how many usable addresses on AWS?', 'Eleven: five are reserved.'],
    ['When is layer 7 load balancing needed?', 'When routing depends on a page, site name or cookie, or a health check must read the app’s answer.'],
    ['502, 504 or 499?', '502: the app said nothing. 504: too late. 499: the visitor left first.'],
    ['Why can an SCP not fix a missing permission?', 'SCPs only cap; they never grant.'],
    ['What is the quiet privilege escalation path?', 'Permission to attach or impersonate an identity: iam:PassRole, actAs, assigning a managed identity.'],
    ['On the Google architect exam, two options both work. Which?', 'The one with less operational burden that meets the stated constraint: managed, enforced, existing.'],
    ['On SAP-C02, what do you read first?', 'The last sentence: it holds the deciding requirement.'],
    ['Direct Connect must be encrypted.', 'Add an IPsec VPN over it, or MACsec: Direct Connect is private, not encrypted.'],
    ['A job runs for twenty minutes. Lambda?', 'No: the ceiling is fifteen minutes. Use Fargate, ECS or Batch.'],
    ['RTO 5 minutes, RPO seconds, cost-sensitive.', 'Warm standby, not active/active.'],
    ['How many pool connections for 400 requests a second at 25 ms each?', 'About ten.'],
    ['Intermittent 502s behind a load balancer.', 'The app’s keep-alive is shorter than the balancer’s idle timeout.'],
    ['Where do business rules belong in MVC?', 'In the model; the controller should read like a table of contents.'],
    ['What is the biggest structural difference between AWS and GCP networking?', 'GCP’s VPC is global with regional subnets; AWS VPCs are regional with zonal subnets.']
  ]
};
