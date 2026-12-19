/* Revision notes for the ontology lab: the printable PDF is built from this file
   (print.html?lab=ontology). Everything the lab teaches, written to be learned and revised:
   one idea per chapter, then points, steps, tables, numbers, traps and words. */
(window.NOTES = window.NOTES || {}).ontology = {
  lab: 'Ontology',
  title: 'Teaching machines what things mean',
  why: 'Ask three systems in one company “how many customers do we have?” and you get three numbers, because each system means something different by “customer”. An ontology is a shared dictionary plus a rulebook: it names the things a business cares about, says how they connect and writes down the rules, in a form people and computers can both read. Dashboards, systems and AI agents then all answer from one meaning.',
  picture: 'A well-labelled kitchen. A <b>glossary</b> lists what the jars are called. A <b>taxonomy</b> puts them on shelves. An <b>ontology</b> adds the rules: flour goes in bread, bread needs an oven. A <b>knowledge graph</b> is the kitchen today, every jar on every shelf. A <b>reasoner</b> is the cook who works out what is missing before anyone writes a list.',
  onepage: [
    '<b>Three numbers usually means three meanings.</b> Sales counts clients, billing counts accounts, the warehouse counts addresses. Agree one definition, then make every system answer to it.',
    '<b>The ladder:</b> glossary (words), controlled vocabulary (one word per thing), taxonomy (a tree), thesaurus (other names, related ideas), ontology (links and rules), knowledge graph (the real things). Climb only as high as your questions need.',
    '<b>Five blocks:</b> class (a kind), instance (one real thing), data property (a value), relationship (a link), rule (domain and range, cardinality, constraints). Subclasses inherit everything.',
    '<b>Triples:</b> every fact is subject, predicate, object. RDF writes them; SPARQL asks them questions as patterns with blanks. Unique identifiers (IRIs) let facts from any system join onto the same thing.',
    '<b>Reasoning:</b> a reasoner follows OWL rules (subclass, transitive, inverse, symmetric, disjoint, exact counts) to work out facts nobody typed and to catch contradictions.',
    '<b>Open world:</b> an ontology treats a missing fact as not known; a database treats it as false. Different names are not different things until you say so.',
    '<b>At work:</b> object types, link types and actions over every system. Map columns by meaning, match records on strong signals (email, phone), and change data only through actions with permissions and a log.',
    '<b>With AI:</b> the ontology grounds an agent with definitions, a graph to follow (GraphRAG) and typed tools and actions. Let a model draft an ontology; let a person decide.',
    '<b>Design:</b> start from competency questions, model only what they need, reuse a standard (schema.org, FIBO, SNOMED CT, Dublin Core), and govern it with owners and versions.'
  ],
  chapters: [
    {
      title: 'What an ontology is, and why three systems disagree',
      idea: 'An ontology is a written, shared description of the things a business cares about, how they connect and the rules they follow, readable by people and computers. It is a dictionary plus a rulebook, not a database.',
      picture: 'Three friends asked how far the station is: one counts minutes, one bus stops, one miles. All honest, none comparable, until you agree what “far” means.',
      points: [
        'Copperleaf sells lamps, chairs and fans and delivers them. Its sales system says <b>client</b>, billing says <b>account</b>, the warehouse says <b>ship-to</b>.',
        'Each system is right for its own job. The word just means three things, so every report disagrees.',
        'The fix is a <b>definition</b> agreed by people first, then written into the ontology with its links and rules.',
        'Old words are kept as <b>other names</b> pointing to the agreed term, so nobody’s vocabulary is lost.',
        'Every system is <b>mapped once</b>, to the ontology, instead of to every report and every tool.'
      ],
      steps: {
        title: 'Three systems, one meaning (the walkthrough)',
        items: [
          ['Three numbers', 'Sales 1,240, billing 1,410, warehouse 1,980 customers.'],
          ['Three meanings', 'Clients spoken to, accounts per way of paying, addresses per delivery.'],
          ['Agree it', 'Customer: a person or business with at least one paid order, counted once.'],
          ['Write it down', 'Customer places Order, Order ships as Parcel, Parcel goes to Address; exactly one customer per order.'],
          ['Map', 'Columns pointed at the ontology by meaning; the gift recipient goes to Address; the card number is left out.'],
          ['Match', '4,630 records; 160 non-buyers dropped; 3,290 duplicates joined on email and phone.'],
          ['One number', '1,180 customers, with the definition printed beside it.'],
          ['Everyone uses it', 'Dashboards and the AI help agent count the same Customer objects.']
        ]
      },
      tables: [{ title: 'One question, three systems', head: ['Question', 'Sales', 'Billing', 'Warehouse', 'One meaning'], rows: [
        ['How many customers?', '1,240 clients', '1,410 accounts', '1,980 addresses', '1,180'],
        ['Asha’s orders in March?', '2 deals', '4 invoices (one a credit note)', '4 parcels', '3 orders'],
        ['Orders late last month?', 'not recorded', '12 late refunds', '41 late parcels', '29 late orders']
      ] }],
      numbers: [['3', 'systems, 3 meanings of customer'], ['1,180', 'customers once the definition is agreed'], ['1', 'mapping per system, to the ontology']],
      traps: [
        ['One of the systems must be broken.', 'Usually all are honest; they count different things under one word.'],
        ['An ontology is just a glossary.', 'It also links things and states rules a computer can check.'],
        ['An ontology is a database.', 'It describes meaning; the data can live anywhere.']
      ],
      terms: [
        ['ontology', 'a shared, written description of things, links and rules, readable by people and computers'],
        ['definition', 'one agreed sentence saying exactly what counts and what does not'],
        ['CRM', 'customer relationship management: the sales team’s system'],
        ['mapping', 'a note saying which column in a system means which thing in the ontology'],
        ['duplicate', 'two records describing the same real thing']
      ],
      remember: 'A number is only as clear as the definition behind it: write the definition once and make every system answer to it.'
    },
    {
      title: 'The ladder: from a word list to a knowledge graph',
      idea: 'Each rung adds one thing: names, one name per thing, a tree, related ideas, links and rules, then the real things. Climb only as high as your questions need.',
      picture: 'Moving house: a list of what is in the boxes, which room each goes to, the shelves, the house rules, then the unpacked house itself.',
      points: [
        '<b>Glossary</b>: words with meanings, A to Z.',
        '<b>Controlled vocabulary</b>: one preferred word per thing; other words point to it (use Customer for Client).',
        '<b>Taxonomy</b>: a tree from broad to narrow (Product, then Lamp).',
        '<b>Thesaurus</b>: the tree plus synonyms and related terms, but “related” does not say how.',
        '<b>Ontology</b>: named links between kinds and rules about them, so a computer can check and reason.',
        '<b>Knowledge graph</b>: the ontology filled with real things and real links.'
      ],
      tables: [{ title: 'What each rung can answer', head: ['Rung', 'Adds', 'Can answer'], rows: [
        ['Glossary', 'words with meanings', 'What does ship-to mean?'],
        ['Controlled vocabulary', 'one agreed word', 'Is client the same as customer?'],
        ['Taxonomy', 'a tree', 'Is a lamp a product?'],
        ['Thesaurus', 'other names, related ideas', 'What relates to an order?'],
        ['Ontology', 'links and rules', 'Can an order have two customers?'],
        ['Knowledge graph', 'real things and links', 'Which address did Asha’s lamp go to?']
      ] }],
      traps: [
        ['A shop’s category menu is an ontology.', 'It is a taxonomy: a tree with no rules.'],
        ['Related terms say how things connect.', 'Only an ontology names the link and its rules.']
      ],
      terms: [
        ['glossary', 'a list of words, each with a short meaning'],
        ['controlled vocabulary', 'an agreed list with one preferred word per thing'],
        ['taxonomy', 'words arranged in a tree, broad to narrow'],
        ['thesaurus', 'a taxonomy plus synonyms and related ideas'],
        ['knowledge graph', 'real things joined by real links, following an ontology'],
        ['preferred term', 'the one word everyone agrees to use for a thing']
      ],
      remember: 'Names, one name, a tree, relations, rules, real facts: each rung answers one more kind of question.'
    },
    {
      title: 'Building blocks: classes, instances, properties and rules',
      idea: 'Every ontology is built from kinds, single things, values, links and rules; each block earns its place by a question that needs it.',
      picture: '“Dog” is a kind; “Rex” is one dog; “owned by” links Rex to a person; “four years old” is a value about Rex.',
      points: [
        'A <b>class</b> is a kind of thing (Customer, Order). An <b>instance</b> is one real thing (Asha Rao, order 1001).',
        'A <b>data property</b> gives a value (an order’s promised date). A <b>relationship</b>, or object property, links two things (Customer places Order).',
        'A <b>subclass</b> inherits everything from its parent: a Business customer is a Customer, so it places orders too.',
        '<b>Domain and range</b> say what may sit at each end of a link: places goes from a Customer to an Order.',
        '<b>Cardinality</b> says how many: an order has exactly one customer.',
        '<b>Constraints</b> catch bad data at the door: a real date, a total not below zero.',
        'A checker that ignores subclasses rejects good data: Lina Park Ltd is a Business customer, therefore a Customer.'
      ],
      tables: [{ title: 'Which rule catches which bad record', head: ['Bad record', 'Rule that catches it'], rows: [
        ['Order with no customer', 'has a customer (minimum 1)'],
        ['Order with two customers', 'exactly one customer (maximum 1)'],
        ['Customer field holds a parcel', 'range: customer is a Customer'],
        ['A parcel places an order', 'domain: only customers place orders'],
        ['Promised “next Tuesday”', 'data type: a real date'],
        ['Total of minus £20', 'value: not below zero']
      ] }],
      traps: [
        ['Make the Leeds warehouse a class.', 'It is one real place: an instance of Warehouse.'],
        ['More blocks make a better model.', 'Add a block only when a real question needs it.']
      ],
      terms: [
        ['class', 'a kind of thing'],
        ['instance', 'one real thing of a kind'],
        ['data property', 'a value about a thing'],
        ['object property', 'a relationship linking two things'],
        ['subclass', 'a narrower kind that inherits everything from the broader one'],
        ['domain', 'the kind of thing allowed at the start of a link'],
        ['range', 'the kind of thing or value allowed at the end of a link'],
        ['cardinality', 'how many links of one kind are allowed'],
        ['constraint', 'a rule the data must obey']
      ],
      remember: 'If you can point at it, it is an instance; if you can count how many there are, it is a class.'
    },
    {
      title: 'Triples and graphs',
      idea: 'Every fact is a three-part sentence: subject, predicate, object. Unique identifiers make facts from any system join onto the same thing, and questions are patterns with blanks.',
      picture: 'A spreadsheet row cut into sticky notes, one fact each, with the order number at the top; notes from another department with the same number go on the same pile.',
      points: [
        'A <b>triple</b>: Asha places order 1001. All the triples together form a <b>graph</b> of dots and arrows.',
        '<b>RDF</b> is the standard way of writing triples. Every thing gets an <b>IRI</b>, a unique identifier that looks like a web address.',
        'A table row becomes one triple per column, plus a <b>type triple</b> saying which class the row is.',
        'Facts from billing about the same IRI join automatically; a fact already present is not stored twice.',
        '<b>SPARQL</b> asks questions as patterns of triples with blanks (?c, ?o). The answer is every filling that makes every line a real fact, found line by line.',
        'A <b>property graph</b> hangs details straight on dots and arrows; RDF needs extra pieces to say more about a link (reification).'
      ],
      tables: [{ title: 'RDF or a property graph', head: ['Style', 'Good at', 'Watch for'], rows: [
        ['RDF', 'shared meaning, standards, reasoning, merging across organisations', 'details on a link take extra pieces'],
        ['Property graph', 'fast walking along links, details on links', 'meaning is local; no shared standard rules']
      ] }],
      numbers: [['3', 'parts in every fact'], ['1', 'triple per column, plus the type triple'], ['5', 'RDF pieces to put a date and channel on one link, against 1 in a property graph']],
      traps: [
        ['Merging graphs needs join tables designed in advance.', 'Shared identifiers make facts join onto the same dot.'],
        ['Forget the type triple.', 'Without it no rule about the class applies to the thing.']
      ],
      terms: [
        ['triple', 'one fact: subject, predicate, object'],
        ['subject', 'the thing the fact is about'],
        ['predicate', 'the link or property, the verb of the fact'],
        ['object', 'the other thing, or the value'],
        ['RDF', 'the standard way of writing facts as triples'],
        ['IRI', 'a unique, web-style identifier so names never clash'],
        ['SPARQL', 'the standard question language for triples'],
        ['variable', 'a blank in a pattern, such as ?c'],
        ['property graph', 'a graph whose dots and arrows carry their own details'],
        ['reification', 'turning a link into a thing so you can say more about it']
      ],
      remember: 'One fact per triple, one identifier per thing, and a question is a pattern with blanks.'
    },
    {
      title: 'Reasoning: facts nobody typed in',
      idea: 'A reasoner follows the ontology’s rules, written in OWL, to work out new facts and to catch contradictions, round after round until nothing new appears.',
      picture: 'A detective’s notebook: the butler was in the kitchen, the kitchen is in the east wing, so the butler was in the east wing.',
      points: [
        '<b>OWL</b>, the Web Ontology Language, adds rule words on top of RDF: subclass, inverse, transitive, symmetric, disjoint, exact counts.',
        '<b>Subclass</b>: Lina is a Business customer, so a Customer; in the next round, a Party.',
        '<b>Transitive</b>: shelf 4 is part of the Leeds hub, part of the North region, part of the UK network.',
        '<b>Inverse</b>: Asha places order 1001, so order 1001 is placed by Asha. <b>Symmetric</b>: shares an address runs both ways.',
        'Some facts need two rounds. Switch a rule off and every fact depending on it disappears.',
        '<b>Closed world</b> (databases): not recorded means false. <b>Open world</b> (OWL): not recorded means not known. Rules such as disjoint and exactly one turn some not knowns into a proved yes or no.',
        'OWL does not assume that different names mean different things: two customers named for one order make the reasoner conclude they are the <b>same</b>, unless you state they are different, which makes it a contradiction.'
      ],
      tables: [{ title: 'Kinds of rule', head: ['Rule', 'Meaning', 'Example'], rows: [
        ['Subclass', 'members of the narrow kind are members of the broad kind', 'Business customer is a Customer'],
        ['Transitive', 'A to B and B to C gives A to C', 'part of'],
        ['Inverse', 'the link read backwards', 'places / is placed by'],
        ['Symmetric', 'runs both ways', 'shares an address with'],
        ['Disjoint', 'two kinds never overlap', 'Parcel and Customer']
      ] }],
      numbers: [['8', 'stated facts in the lab’s reasoner'], ['8', 'facts it works out'], ['2', 'rounds before nothing new appears']],
      traps: [
        ['A missing fact is a no.', 'In the open world it is only not known.'],
        ['Different names are different things.', 'Not to OWL, until you say so.']
      ],
      terms: [
        ['reasoner', 'a program that follows the rules to work out facts and spot contradictions'],
        ['OWL', 'the Web Ontology Language, the standard for ontology rules'],
        ['inferred fact', 'a fact the reasoner worked out'],
        ['transitive', 'a link that chains from A to B to C'],
        ['inverse', 'the same link read backwards, with its own name'],
        ['symmetric', 'a link that runs both ways'],
        ['disjoint', 'two kinds that can never overlap'],
        ['closed world', 'what is not recorded is false'],
        ['open world', 'what is not recorded is not known'],
        ['consistent', 'no rule broken anywhere in the facts']
      ],
      remember: 'Rules turn stated facts into more facts, and into firm answers; without rules, an open world only says not known.'
    },
    {
      title: 'Ontology at work: objects, links and actions',
      idea: 'In a business, the ontology is a layer over every system: object types, link types and actions with permissions, which people, apps and AI agents all read and write through.',
      picture: 'A bank counter: a teller pays small sums, a manager signs large ones, and every transaction goes in the day book.',
      points: [
        'Data platforms build on this idea; Palantir Foundry calls it the Ontology (object, link and action types). Semantic layers do a lighter version for metrics.',
        '<b>Map by meaning</b>, not column name: two email columns are one property; the warehouse recipient is a gift receiver, so it belongs on the Address; card numbers stay out.',
        'Keep each system’s own ID as a <b>source key</b> to trace back.',
        '<b>Entity resolution</b> joins records that are one real thing. Email and phone are strong signals; a shared name or postcode alone merges strangers and housemates.',
        'A <b>false merge</b> is worse than a missed one: it hands one person’s history to another.',
        '<b>Actions</b> check who, check the rules, make the change, write it back to the system underneath and log the attempt, allowed or refused. An AI agent gets the same checks, often with lower limits.'
      ],
      steps: {
        title: 'Putting an ontology to work',
        items: [
          ['Agree the model', 'object types, links and definitions, from real questions'],
          ['Map the sources', 'each column pointed at a property by meaning'],
          ['Resolve entities', 'records matched into one object on strong signals'],
          ['Define actions', 'allowed changes, who may run them, checks, log'],
          ['Govern', 'owners, versions, reviews, change log']
        ]
      },
      tables: [{ title: 'Who may do what to order 1001', head: ['Action', 'Support', 'Warehouse lead', 'Finance', 'AI agent'], rows: [
        ['Refund £49', 'yes', 'no', 'yes', 'yes, limit £50, customer confirms'],
        ['Refund £180', 'no, over £100', 'no', 'yes', 'no, over £50'],
        ['Change address', 'only before shipping', 'no', 'only before shipping', 'only before shipping'],
        ['Mark parcel lost', 'no', 'yes', 'no', 'no']
      ] }],
      traps: [
        ['Same name means same customer.', 'There are two Asha Raos; match on email and phone.'],
        ['Let agents write to tables directly.', 'Change data only through actions with checks and a log.']
      ],
      terms: [
        ['object type', 'a kind of thing in the business layer, such as Customer'],
        ['link type', 'a kind of connection between objects'],
        ['action', 'an allowed change with its own permissions, checks and log entry'],
        ['source key', 'a system’s own ID for a record, kept to trace back'],
        ['entity resolution', 'deciding which records are one real thing and joining them'],
        ['false merge', 'two different real things joined by mistake'],
        ['write-back', 'an action’s change saved to the system underneath']
      ],
      remember: 'Map by meaning, match on strong signals, and change data only through actions.'
    },
    {
      title: 'Ontology meets AI',
      idea: 'A language model writes fluently but does not know your meanings or see your data. The ontology grounds it with definitions, a graph to follow and typed tools and actions.',
      picture: 'A good librarian: looks up the right catalogue, follows the cross-references shelf by shelf, and hands you the answer with the books it came from.',
      points: [
        '<b>Model alone</b>: invents fluent company facts (a customer that does not exist).',
        '<b>Chunk search (RAG)</b>: finds similar paragraphs; good for one fact in one document, weak at counting and joining.',
        '<b>Graph search (GraphRAG)</b>: follows links from the things the question names; good for multi-step questions and exact counts.',
        'Answers carry their <b>evidence</b>: the path followed and the objects used.',
        'With raw tables an agent matched by name, used the wrong meaning of late and refunded twice wrongly with no log; with <b>ontology tools</b> it made one right, checked, logged refund.',
        'An agent works inside the asker’s <b>permissions</b>, enforced by the tools.',
        'A model can <b>draft</b> an ontology fast; a person reviews it for instances as classes, parts as kinds, duplicates and invented links.'
      ],
      steps: {
        title: 'One question through the graph (the walkthrough)',
        items: [
          ['The question', 'Which business customers had a late parcel in March, and the cost?'],
          ['Name the things', 'Business customer, Parcel, Refund; late is a defined term.'],
          ['Permissions', 'the agent inherits the manager’s access.'],
          ['Find', '38 business customers, by a typed tool.'],
          ['Follow links', '212 March orders, 260 parcels.'],
          ['Apply late', '9 late parcels, but 6 late orders from 4 customers (delay scans said 14).'],
          ['Answer', '4 customers, £410 refunded, with links to the 6 orders.']
        ]
      },
      traps: [
        ['A fluent answer is a grounded one.', 'Only an answer built from your facts, with evidence, is grounded.'],
        ['GraphRAG beats RAG everywhere.', 'For one fact in one document, chunk search is fine.']
      ],
      terms: [
        ['grounding', 'making the answer come from the company’s own facts'],
        ['RAG', 'retrieval-augmented generation: giving the model relevant text to answer from'],
        ['chunk', 'a short piece of a document stored for search'],
        ['GraphRAG', 'retrieval by following links in a knowledge graph'],
        ['typed tool', 'a tool that only accepts the right kind of thing, such as a Customer'],
        ['evidence path', 'the chain of links an answer was found along'],
        ['hallucination', 'a made-up statement delivered as fact']
      ],
      remember: 'Chunk search for one fact in one document, the graph for anything that joins or counts, never the model alone for company facts.'
    },
    {
      title: 'Design it well',
      idea: 'Start from competency questions, model only what they need, reuse a public standard, and govern the ontology like software.',
      picture: 'Packing for a trip: pack for the weather and plans you have and the bag closes; pack for every trip you might take and you never leave.',
      points: [
        '<b>Competency questions</b> are the real questions the ontology must answer; each one adds only the parts it needs.',
        'Modelling everything means a year of work before the first answer.',
        'Reuse <b>schema.org</b> (web pages, products, events), <b>FIBO</b> (finance), <b>SNOMED CT</b> (clinical terms), <b>Dublin Core</b> (documents and media); write your own only for what is special, and link it to a standard.',
        'Name classes in the singular, in one style. Version every change with notes. Give every part an owner.',
        'Never delete a term silently: retire it and point to its replacement.',
        'Four mistakes cover most of it: class and instance mixed up, kind-of used for part-of, duplicate terms, modelling too much.'
      ],
      tables: [{ title: 'Which standard to start from', head: ['Project', 'Standard'], rows: [
        ['Product prices in search results', 'schema.org'],
        ['Legal entities and loans for a regulator', 'FIBO'],
        ['Diagnoses shared between hospitals', 'SNOMED CT'],
        ['Title, author and date for archived reports', 'Dublin Core'],
        ['When a Copperleaf order counts as late', 'your own words']
      ] }],
      traps: [
        ['Wheel is a kind of Bicycle.', 'A wheel is part of a bicycle.'],
        ['Client and Customer as two classes.', 'One class; the other is another name.'],
        ['Design the whole company first.', 'Grow it one question at a time.']
      ],
      terms: [
        ['competency question', 'a real question the ontology must answer, used to decide what goes in'],
        ['scope', 'what is in and what is deliberately left out'],
        ['is-a', 'the kind-of link'],
        ['part-of', 'the piece-of link'],
        ['schema.org', 'a shared vocabulary for everyday things on web pages'],
        ['FIBO', 'the Financial Industry Business Ontology'],
        ['SNOMED CT', 'a standard set of clinical terms'],
        ['Dublin Core', 'a small standard for describing documents and media'],
        ['versioning', 'numbering each change and noting what changed']
      ],
      remember: 'Questions first, the smallest model that answers them, a standard where one fits, and an owner for every part.'
    }
  ],
  check: [
    ['What is an ontology, in one sentence?', 'A shared, written description of a business’s things, how they connect and their rules, readable by people and computers.'],
    ['Why do three systems give three customer counts?', 'Each counts a different thing under the same word; agree a definition, map each system and match duplicates.'],
    ['Taxonomy or ontology?', 'A taxonomy is a tree of kinds; an ontology adds named links and rules a computer can check.'],
    ['Ontology or knowledge graph?', 'The ontology is the model; the knowledge graph is the real things and links that follow it.'],
    ['Class or instance?', 'A class is a kind (Customer); an instance is one real thing (Asha Rao).'],
    ['Data property or object property?', 'A data property is a value; an object property links two things.'],
    ['What are domain and range?', 'The kinds allowed at each end of a link: places runs from a Customer to an Order.'],
    ['What is a triple?', 'Subject, predicate, object: one fact. RDF writes facts as triples.'],
    ['Why do graphs merge easily?', 'Shared unique identifiers (IRIs) make facts join onto the same thing.'],
    ['How does a SPARQL question work?', 'A pattern of triples with blanks; the answer is every filling that makes every line a real fact.'],
    ['RDF or a property graph?', 'RDF for shared meaning and reasoning; property graphs for fast traversal with details on links.'],
    ['What does a reasoner do?', 'Follows the OWL rules to infer facts and flag contradictions, round after round.'],
    ['Open world or closed world?', 'Closed: not recorded means false (databases). Open: not known (OWL).'],
    ['Two names for one order’s customer, no complaint. Why?', 'With exactly one customer per order, OWL concludes they are the same, unless stated different.'],
    ['How do you match records safely?', 'On strong signals such as email or phone; names or addresses alone merge strangers.'],
    ['What is an action?', 'A defined change with permissions, checks, write-back and a log, used by people and agents alike.'],
    ['How does an ontology stop an agent making things up?', 'Definitions, a graph to follow and typed tools and actions; answers carry evidence.'],
    ['GraphRAG or RAG?', 'RAG for one fact in one document; GraphRAG for counting and multi-step joins.'],
    ['Can a model write the ontology?', 'It can draft one; a person reviews for instances as classes, parts as kinds, duplicates and invented links.'],
    ['Where do you start?', 'Competency questions, the smallest model that answers them, and a reused standard.']
  ]
};
