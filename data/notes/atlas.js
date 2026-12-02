/* Revision notes for the three-cloud atlas: the printable PDF is built from this
   file (print.html?lab=atlas). The method, the most important jobs per family in
   three-cloud tables, what was renamed, and all 27 look-alike pairs. The full
   catalogue of 802 services stays in the lab, where it can be searched. */
(window.NOTES = window.NOTES || {}).atlas = {
  lab: 'The three-cloud atlas',
  title: 'Same jobs, three dictionaries',
  why: 'Three companies sell roughly the same shop, and each wrote its own dictionary: a bottomless bucket for files is S3 in one, Cloud Storage in the next and Blob Storage in the third. Translation is mostly mechanical once you know one cloud. The part people skip is the small print: two services with the same job are rarely the same shape. These notes teach the method, the jobs that matter most in every family, what was renamed lately, and the look-alikes inside each cloud. The full catalogue of 802 services stays in the lab, where it can be searched.',
  picture: 'Renting a car in three countries. Every rental desk has the same four things: a car, a tank, a key, insurance. The words on the forms differ. What catches you out is the small print: one country’s "full insurance" has an excess, another’s "unlimited mileage" is not.',
  onepage: [
    '<b>Name the job before the product.</b> A bucket is a bucket; what each cloud calls it is the second question.',
    '<b>Translation is mostly mechanical.</b> Learn one cloud well and the second is new names for old ideas.',
    '<b>The small print is the whole answer</b> when it matters. Ask three things of any pair: what spans a region, what is guaranteed, what you pay per.',
    '<b>Every row reads the same way:</b> the job, three names with a status, honest gaps (no twin), buys you and bills you, pick when, and the trap.',
    '<b>Names carry a habit.</b> A plain noun is usually Google, an invented word usually AWS, "Microsoft X" reaches beyond Azure.',
    '<b>Vocabularies rot.</b> 362 changes since 2024: 48 renames, 75 retirements and 96 more announced. Check a name before you say it.',
    '<b>Look-alikes live inside one cloud.</b> Pub/Sub and Eventarc, SQS and SNS, Service Bus and Event Grid. Memorise the one question that decides, not the names.',
    '<b>Messaging comes in four shapes:</b> router, queue, topic, stream. Most messaging look-alikes are two shapes with similar names.'
  ],
  chapters: [
    {
      title: 'The method: same job, three names',
      idea: 'Underneath the branding the three clouds rent out the same dozen kinds of thing: machines, storage, databases, networks, queues, identity, monitoring, and now AI models and agents. Translate first, then read the small print.',
      steps: {
        title: 'One small system on three clouds (the walkthrough)',
        items: [
          ['The system, before any cloud', 'A user uploads a photo; a function resizes it into a bucket and puts a message on a queue; a nightly job loads the day into a warehouse.'],
          ['On AWS', 'Lambda, S3, SQS, Redshift.'],
          ['On Google Cloud', 'a Cloud Run function, Cloud Storage, Pub/Sub, BigQuery.'],
          ['On Azure', 'an Azure Function, Blob Storage, Service Bus, Fabric. Three clouds, one system, twelve names.'],
          ['Where the same is not the same', 'one bucket spans a continent, the others one region; one queue promises order, another only arrival; one warehouse charges per query, another per hour the cluster runs.'],
          ['The method for anything new', 'name the job, find the service with that job, read its small print against the one you know.']
        ]
      },
      tables: [{
        title: 'How to read an atlas row',
        head: ['Part', 'What it tells you'],
        rows: [
          ['The job', 'what you are doing, in words that belong to no cloud: "object storage", not S3'],
          ['Three names', 'each provider’s answer, with a status: GA, preview, retiring or retired'],
          ['No twin', 'an honest gap where a provider has nothing'],
          ['Buys you / bills you', 'what you gain, and what it costs in time, money or freedom'],
          ['Pick when', 'the situation where one of the three is the obvious choice'],
          ['Not the same thing', 'the cross-cloud trap that changes a design'],
          ['≈ look-alike', 'the same cloud sells an easily confused neighbour']
        ]
      }, {
        title: 'Naming habits',
        head: ['Cloud', 'Habit'],
        rows: [
          ['AWS', '"Amazon X" for things you use directly (S3, EC2, RDS), "AWS X" for things that plug into the rest of AWS (IAM, Lambda, CloudFormation), and a fondness for invented words'],
          ['Google Cloud', 'a plain noun that says the job (Cloud Storage, Cloud Run, Cloud SQL), or a name kept from a research paper or an acquisition (BigQuery, Spanner, Looker)'],
          ['Azure', '"Azure X" for infrastructure, "Microsoft X" when the product reaches beyond Azure into Microsoft 365 or other clouds (Entra, Purview, Defender, Fabric)']
        ]
      }],
      traps: [
        ['Same job means same behaviour.', 'The picture is identical; the behaviour underneath is not, and that is exactly where migrations go wrong.'],
        ['Breadth of a provider’s shelf means quality.', 'A thick shelf of previews is not a thick shelf; breadth is a clue about focus, not a verdict.']
      ],
      terms: [
        ['job', 'the cloud-neutral thing you need done, the unit of a row'],
        ['GA', 'generally available: sold and supported, not a preview'],
        ['preview', 'usable now, not yet promised; features and prices can change'],
        ['retiring', 'closed to new customers or given an end date'],
        ['retired', 'no longer offered'],
        ['no twin', 'the provider has no product under this heading'],
        ['region', 'one geographic area of data centres; a zone is one isolated site inside it'],
        ['home cloud', 'the provider you know best, read first']
      ],
      remember: 'Name the job, read across, then ask what spans a region, what is guaranteed, and what you pay per.'
    },
    {
      title: 'Compute and containers',
      idea: 'Renting machines, or moments of machine time, and having someone run fleets of containers for you. Interchangeable for plain work; the small print is billing, maintenance and concurrency.',
      tables: [{
        title: 'Core jobs',
        head: ['Job', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['Virtual machines', 'Amazon EC2', 'Compute Engine', 'Azure Virtual Machines'],
          ['VM fleets that grow and shrink', 'EC2 Auto Scaling', 'Managed instance groups', 'VM Scale Sets'],
          ['Serverless functions', 'AWS Lambda', 'Cloud Run functions', 'Azure Functions'],
          ['Serverless containers', 'AWS Fargate', 'Cloud Run', 'Azure Container Apps'],
          ['Managed Kubernetes', 'Amazon EKS', 'Google Kubernetes Engine', 'Azure Kubernetes Service'],
          ['Container and package registry', 'Amazon ECR', 'Artifact Registry', 'Azure Container Registry']
        ]
      }],
      points: [
        '<b>VMs:</b> Google bills per second and discounts automatically the longer a machine runs; Google and Azure live-migrate most VMs through maintenance, AWS still expects you to design for reboots. Pick Azure when Windows Server or SQL Server licences are paid for.',
        '<b>Fleets:</b> Google’s groups plug into the global load balancer natively; on AWS and Azure the balancer, health check and scaling group are separate, and a health-check mismatch is the usual reason a fleet flaps.',
        '<b>Functions:</b> Lambda runs one request per instance; Cloud Run functions and Azure Functions handle many, so shared state and connection pools behave differently.',
        '<b>Serverless containers:</b> Cloud Run scales to zero by default; an idle Fargate service still bills for a running task unless scaled to zero. App Runner is retiring, so Fargate on ECS is the AWS path.',
        '<b>Kubernetes:</b> a manifest runs anywhere. GKE Autopilot never shows you a node; EKS Auto Mode and AKS Automatic followed in 2024 and 2025, each priced differently (per pod request, a percentage on instances, nodes plus an optional fee).',
        '<b>Registries:</b> use each cloud’s own for its runtimes; cross-cloud pulls cost egress and need credentials outside the native identity model.'
      ],
      traps: [
        ['Lambda and Cloud Run functions are the same thing.', 'One request per instance against many: state and pools behave differently.'],
        ['Fargate scales to zero like Cloud Run.', 'Not by default; an idle service still bills a task.']
      ],
      terms: [
        ['VM', 'virtual machine: a rented computer carved out of a bigger physical one'],
        ['serverless', 'code or containers that run only when called, with no server to look after'],
        ['scale to zero', 'no instances, and no bill, while nothing is calling'],
        ['egress', 'data leaving a cloud, usually charged']
      ],
      remember: 'Interchangeable for plain work: check billing, maintenance and concurrency.'
    },
    {
      title: 'Storage and databases',
      idea: 'Places to keep bytes and structured data. The traps are what spans a zone or region, how fast an archive answers, and how each store punishes a bad partition.',
      tables: [{
        title: 'Core jobs',
        head: ['Job', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['Object storage', 'Amazon S3', 'Cloud Storage', 'Azure Blob Storage'],
          ['Block storage for VMs', 'Amazon EBS', 'Hyperdisk', 'Azure Disk Storage'],
          ['Managed relational database', 'Amazon RDS', 'Cloud SQL', 'Azure SQL Database'],
          ['High-performance relational', 'Amazon Aurora', 'AlloyDB for PostgreSQL', 'Azure SQL Database (Hyperscale)'],
          ['Key-value and document NoSQL', 'Amazon DynamoDB', 'Firestore', 'Azure Cosmos DB'],
          ['In-memory cache', 'Amazon ElastiCache', 'Memorystore for Valkey', 'Azure Managed Redis']
        ]
      }],
      points: [
        '<b>Buckets:</b> one Cloud Storage bucket can be multi-region and every class keeps millisecond access; S3 buckets are regional and Glacier Flexible and Deep Archive need a thaw; Blob archive needs rehydration.',
        '<b>Disks:</b> Google’s disks can be regional, replicated across two zones; EBS is single-zone, full stop.',
        '<b>Relational:</b> RDS charges Extended Support once an engine version leaves support; Cloud SQL maintenance windows cannot be fully disabled; Azure SQL serverless auto-pause makes the first query after idle wait about a minute. RDS for Oracle or Db2, Azure for SQL Server.',
        '<b>Aurora and AlloyDB</b> are not PostgreSQL underneath: their own storage engines, so versions lag and their special features vanish when you leave. Azure has no PostgreSQL twin yet.',
        '<b>NoSQL partitions:</b> DynamoDB throttles hot keys, Cosmos DB caps a logical partition at 20 GB, Firestore indexes every field and bills those writes. Firestore for live mobile sync; Cosmos DB for multi-region writes with a consistency dial.',
        '<b>Caches:</b> after the 2024 Redis licence change AWS and Google moved to Valkey, Azure to Redis Enterprise; commands and modules diverge, and only MemoryDB and Redis Enterprise promise durability.'
      ],
      numbers: [['20 GB', 'Cosmos DB cap on one logical partition'], ['~1 min', 'first query after Azure SQL serverless auto-pause'], ['2', 'zones a Google regional disk replicates across']],
      traps: [
        ['A disk outlives its zone everywhere.', 'Not on AWS: EBS is single-zone; plan snapshots or a replica.'],
        ['An archive tier answers fast everywhere.', 'Cloud Storage Archive and S3 Glacier Instant Retrieval do; Blob Archive and Deep Archive take hours.'],
        ['Aurora is PostgreSQL.', 'Compatible, not identical; it is its own engine.']
      ],
      terms: [
        ['object storage', 'a bottomless bucket for files of any size, addressed by name'],
        ['block storage', 'a disk attached to one machine'],
        ['rehydration', 'bringing an archived object back to a readable tier, often in hours'],
        ['partition', 'the slice of data one key lands in; a hot one throttles']
      ],
      remember: 'Ask what spans a zone, how fast the archive answers, and what a hot key costs.'
    },
    {
      title: 'Data, analytics, AI and agents',
      idea: 'Moving, storing and questioning large data, and calling, training and running models and agents. Cost models are opposite, and schemas and limits are not portable.',
      tables: [{
        title: 'Core jobs',
        head: ['Job', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['Data warehouse', 'Amazon Redshift', 'BigQuery', 'Microsoft Fabric'],
          ['Streaming ingest', 'Kinesis Data Streams', 'Pub/Sub', 'Azure Event Hubs'],
          ['ETL and integration', 'AWS Glue', 'Dataflow', 'Azure Data Factory'],
          ['Business intelligence', 'AWS Quick', 'Looker', 'Power BI'],
          ['End-to-end ML platform', 'Amazon SageMaker AI', 'Gemini Enterprise Agent Platform', 'Azure Machine Learning'],
          ['Foundation model API and hub', 'Amazon Bedrock', 'Model Garden', 'Foundry Models'],
          ['Agent building and runtime', 'Bedrock AgentCore', 'Agent Runtime', 'Foundry Agent Service']
        ]
      }],
      points: [
        '<b>Warehouses fail in opposite ways:</b> idle clusters on Redshift, runaway scans on BigQuery; Fabric bills capacity, not queries. BigQuery is often the reason companies pick Google.',
        '<b>Streams:</b> Event Hubs speaks Kafka, so Kafka clients repoint with a connection string. Kinesis and Event Hubs order within a shard or partition; Pub/Sub orders by key.',
        '<b>ETL:</b> Glue bundles catalogue and jobs, so moving it to Google is a redesign. Everywhere, check for zero-ETL or mirroring before writing a pipeline.',
        '<b>BI quietly decides the warehouse:</b> each tool works best against its own. Power BI is why many organisations land on Azure.',
        '<b>ML platforms:</b> AWS and Azure split classical ML from generative AI (two consoles, permission models, SDKs); Google folds both into one platform.',
        '<b>Model APIs:</b> same model, different quotas, context limits, regions and schemas. Write an adapter layer from day one or a model switch becomes a rewrite.',
        '<b>Agent runtimes:</b> AgentCore sessions last eight hours on microVMs or 14 days on runtime instances, Agent Runtime jobs up to seven days, Foundry threads persist with short runs. Design long work around these limits.'
      ],
      numbers: [['8 h / 14 days', 'AgentCore session limits'], ['7 days', 'Agent Runtime job limit']],
      traps: [
        ['A model behaves the same in every cloud.', 'Quotas, limits, regions and request shapes differ; keep an adapter.'],
        ['Pick the warehouse, then the BI tool.', 'The BI tool usually decides the warehouse.']
      ],
      terms: [
        ['data warehouse', 'a database built for big reports over huge tables'],
        ['ETL', 'extract, transform, load: moving and reshaping data'],
        ['zero-ETL', 'a native link that copies data without a pipeline you write'],
        ['adapter layer', 'your own code between the app and a model API, so the model can change']
      ],
      remember: 'Know how each one bills, and put an adapter in front of every model.'
    },
    {
      title: 'Networking and security',
      idea: 'Private networks, the doors into them, and who may do what. The single biggest structural difference in the atlas lives here: a Google network is global, the others are regional.',
      tables: [{
        title: 'Core jobs',
        head: ['Job', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['Private network', 'Amazon VPC', 'Virtual Private Cloud', 'Azure Virtual Network'],
          ['Load balancing', 'Elastic Load Balancing', 'Cloud Load Balancing', 'Azure Load Balancer'],
          ['DNS', 'Amazon Route 53', 'Cloud DNS', 'Azure DNS'],
          ['Content delivery', 'Amazon CloudFront', 'Cloud CDN', 'Azure Front Door'],
          ['Outbound NAT', 'NAT Gateway', 'Cloud NAT', 'Azure NAT Gateway'],
          ['API gateway', 'Amazon API Gateway', 'API Gateway', 'Azure API Management'],
          ['Identity and access', 'AWS IAM', 'IAM', 'Entra ID and Azure RBAC'],
          ['Organisation guardrails', 'AWS Organizations', 'Resource Manager', 'Azure Policy'],
          ['Key management', 'AWS KMS', 'Cloud KMS', 'Azure Key Vault'],
          ['Secrets', 'AWS Secrets Manager', 'Secret Manager', 'Azure Key Vault'],
          ['Audit of API calls', 'AWS CloudTrail', 'Cloud Audit Logs', 'Azure Activity Log']
        ]
      }],
      points: [
        '<b>Networks:</b> AWS and Azure networks are regional, a Google VPC is global. An AWS subnet lives in one zone; Azure and Google subnets span the region.',
        '<b>Load balancers:</b> Google does it all with one global family; AWS balancers are regional; Azure splits by scope and layer (Front Door global layer 7, Application Gateway regional layer 7, Load Balancer layer 4).',
        '<b>CDN:</b> Cloud CDN attaches to the global load balancer; Azure’s standalone CDN is retiring, so CDN now means Front Door.',
        '<b>NAT:</b> Cloud NAT is configured on the router, nothing to size; AWS NAT Gateway is one per zone (regional mode since late 2025); new Azure networks have no default outbound access, so an explicit NAT gateway is the pattern.',
        '<b>Permissions:</b> Google and Azure attach a principal to a role at a scope that inherits down; AWS writes JSON policies, more expressive and easier to get wrong.',
        '<b>Boundaries:</b> an AWS account is heavy, a Google project light, Azure splits subscription (billing) from resource group (lifecycle). Service control policies only deny; only Azure Policy also remediates.',
        '<b>Keys and secrets:</b> Key Vault does secrets, keys and certificates in one; AWS and Google split them across three services. Only AWS rotates credentials for you.',
        '<b>Audit:</b> management actions are logged free; data-plane events are off until you pay, on every provider.'
      ],
      traps: [
        ['Porting an AWS policy is translation.', 'It is a rethink: JSON policies against roles at a scope.'],
        ['"API Gateway" means the same everywhere.', 'AWS’s is full-featured, Google’s a thin front for serverless, Azure sells only the suite.']
      ],
      terms: [
        ['VPC', 'your own fenced-off private network inside a cloud'],
        ['NAT', 'lets private servers reach out to the internet without being reachable'],
        ['principal', 'a user, group or program that can be granted access'],
        ['data plane', 'the actual reads and writes of your data, as opposed to management actions']
      ],
      remember: 'Google’s network is global, the others regional, and only Azure’s guardrails fix what they find.'
    },
    {
      title: 'DevOps, operations and integration',
      idea: 'Shipping code, watching and paying for what runs, and letting programs talk. Most teams use the same CI tool everywhere; the clouds differ most in how they bill monitoring and how messages are kept.',
      tables: [{
        title: 'Core jobs',
        head: ['Job', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['CI/CD pipelines', 'AWS CodePipeline', 'Cloud Build', 'Azure Pipelines'],
          ['Infrastructure as code', 'AWS CloudFormation', 'Infrastructure Manager', 'Azure Resource Manager'],
          ['Metrics, dashboards, alerts', 'Amazon CloudWatch', 'Cloud Monitoring', 'Azure Monitor'],
          ['Centralised logs', 'CloudWatch Logs', 'Cloud Logging', 'Azure Monitor Logs'],
          ['Cost visibility and budgets', 'AWS Cost Explorer', 'Cloud Billing', 'Microsoft Cost Management'],
          ['Message queues', 'Amazon SQS', 'Pub/Sub', 'Azure Service Bus'],
          ['Publish and subscribe topics', 'Amazon SNS', 'Pub/Sub', 'Azure Service Bus']
        ]
      }],
      points: [
        '<b>CI/CD:</b> most teams run GitHub Actions across all three and treat the native service as the deploy target; use workload identity federation, not stored cloud keys.',
        '<b>Infrastructure as code:</b> Google standardised on Terraform; Bicep compiles to ARM and CDK to CloudFormation. Two-cloud teams standardise on Terraform.',
        '<b>Monitoring bills differently:</b> AWS per metric and alarm, Google per sample and alert policy, Azure per gigabyte of logs. Azure’s KQL is one query language across Monitor, Sentinel and Data Explorer, but its analytics tier costs several times more per gigabyte.',
        '<b>Budgets are mostly alerts, not caps:</b> only AWS Budgets actions stop instances unaided. All three lag by a day; Google’s BigQuery export is the natural place to analyse cost.',
        '<b>Queues:</b> Azure splits Service Bus (ordered, transactional) from Queue Storage (cheap, simple); a Pub/Sub queue fans out to every subscription; SQS Standard may deliver twice or out of order.',
        '<b>Topics:</b> standard SNS keeps nothing, so a missed delivery is gone without an SQS queue behind each subscriber; Service Bus and Pub/Sub buffer unread messages for days.'
      ],
      traps: [
        ['A budget stops the spending.', 'Mostly it only alerts.'],
        ['An SNS design moves to Azure as is.', 'Service Bus subscriptions store messages: storage nobody planned for.']
      ],
      terms: [
        ['KQL', 'the query language across Azure Monitor, Sentinel and Data Explorer'],
        ['workload identity federation', 'letting a CI system act in a cloud without stored keys'],
        ['fan-out', 'one message copied to many receivers']
      ],
      remember: 'Same CI everywhere; read how monitoring bills and whether the topic keeps anything.'
    },
    {
      title: 'Migration, end user and specialised',
      idea: 'Getting out of the old data centre, the desktops and apps people touch, and the specialist corners. Fewer core jobs, more gaps, and more products that one cloud simply does not sell.',
      tables: [{
        title: 'Most-used jobs',
        head: ['Job', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['Discovery and migration planning', 'Migration Evaluator', 'Migration Center', 'Azure Catalyst'],
          ['Server and VM migration', 'AWS Transform MGN', 'Migrate to Virtual Machines', 'Azure Catalyst'],
          ['Virtual desktops', 'Amazon WorkSpaces', 'no twin', 'Azure Virtual Desktop'],
          ['Mobile and web app backend', 'AWS Amplify', 'Firebase', 'no twin'],
          ['Static site hosting', 'AWS Amplify', 'Firebase Hosting', 'Azure Static Web Apps'],
          ['IoT device connectivity', 'AWS IoT Core', 'none since 2023', 'Azure IoT Hub']
        ]
      }],
      points: [
        '<b>Migration tools copy blocks; none decides whether the VMs should exist.</b> AWS closed Application Discovery Service and Migration Hub to new customers; Azure Migrate is the obvious choice for Windows and SQL Server estates.',
        '<b>Desktops:</b> Microsoft licensing decides the design: Windows 11 multi-session runs only on Azure; Google has no desktop service.',
        '<b>App backends:</b> Firebase hides Google Cloud, Amplify exposes AWS; a Firestore model and its rules do not translate to DynamoDB and IAM.',
        '<b>IoT:</b> only two clouds still run a first-party device broker; Google exited in 2023, so managed MQTT on Google needs a partner.'
      ],
      traps: [['Every cloud has a twin for every job.', 'Gaps are real: the atlas says "no twin" rather than inventing one.']],
      remember: 'Where one cloud has no twin, the design changes, not just the name.'
    },
    {
      title: 'The catalogue, the depth map and the stack builder',
      idea: 'The catalogue is the inventory, the depth map shows where each provider concentrates, and the stack builder shows how little the shape changes between clouds and how much the small print does.',
      tables: [{
        title: 'The catalogue at the atlas date',
        head: ['Provider', 'Services listed', 'GA', 'Preview', 'Retiring', 'Retired', 'With a twin'],
        rows: [
          ['AWS', '300', '240', '6', '31', '23', '200'],
          ['Google Cloud', '254', '237', '6', '6', '5', '176'],
          ['Azure', '232', '188', '5', '19', '20', '161']
        ]
      }, {
        title: 'Five stacks, layer by layer',
        head: ['Workload', 'Layers'],
        rows: [
          ['Web app with a database', 'front door, run the code, keep the data, glue, watch it'],
          ['Event-driven backend', 'front door, run the code, keep the data, glue (queues, topics, an event bus, a scheduler), watch it'],
          ['Data platform', 'land it, shape it, store and query, govern it, show it'],
          ['AI agent platform', 'models, the agent (platform, governance, guardrails), what it knows, prove it, glue'],
          ['Kubernetes microservices', 'front door, run the code, ship it, keep the data, watch it']
        ]
      }],
      points: [
        'Filter the catalogue to <b>retiring</b> and you have the list of things not to start new work on.',
        'The depth map counts services per family per provider. <b>Switch to GA only and some depth evaporates</b>: previews are not a full shelf.',
        'Swap the cloud under a stack and every box relabels in place. The boxes keep their places; <b>the cons change completely</b>, and where a cloud has no twin the box is left hollow.'
      ],
      numbers: [['802', 'services across the three catalogues'], ['175', 'cross-cloud jobs in the atlas'], ['14', 'families every catalogue is sorted into']],
      terms: [
        ['catalogue', 'a provider’s own list of everything it sells, as of the atlas date'],
        ['family', 'one of fourteen groupings, such as Storage or Databases'],
        ['breadth', 'how many services a provider lists; not how good any one is'],
        ['bill of materials', 'the services chosen for a stack, with one pro and one con each']
      ],
      remember: 'Same boxes, different small print: and a hollow box means no twin.'
    },
    {
      title: 'Renamed lately: names that changed',
      idea: 'Cloud vocabularies rot. A service you learned three years ago may have a new name, a new owner inside the company, or an end date. Calling it by the old name tells everyone how long ago you last looked.',
      tables: [{
        title: 'Renames worth knowing',
        head: ['Now', 'Was', 'Cloud', 'When'],
        rows: [
          ['AWS Ops Agent', 'AWS DevOps Agent', 'AWS', '2026'],
          ['Azure Catalyst', 'Azure Migrate', 'Azure', '2026'],
          ['Foundry IQ', 'Azure AI Search, earlier Azure Cognitive Search', 'Azure', '2026'],
          ['Gemini Enterprise Agent Platform', 'Vertex AI', 'Google Cloud', '2026'],
          ['Agent Runtime', 'Vertex AI Agent Engine', 'Google Cloud', '2026'],
          ['Agent Search', 'Vertex AI Search', 'Google Cloud', '2026'],
          ['Data Studio', 'Looker Studio', 'Google Cloud', '2026'],
          ['Managed Service for Apache Airflow', 'Cloud Composer', 'Google Cloud', '2026'],
          ['Cloud Run functions', 'Cloud Functions', 'Google Cloud', '2024'],
          ['AWS Transform MGN', 'AWS Application Migration Service', 'AWS', '2026'],
          ['AWS Quick', 'Amazon QuickSight, then Quick Suite, then Amazon Quick', 'AWS', '2025 to 2026'],
          ['Amazon SageMaker AI', 'Amazon SageMaker', 'AWS', '2024'],
          ['Amazon Q Developer', 'Amazon CodeWhisperer', 'AWS', '2024'],
          ['Amazon Data Firehose', 'Amazon Kinesis Data Firehose', 'AWS', '2024'],
          ['Microsoft Foundry', 'Azure AI Studio, then Azure AI Foundry', 'Azure', '2024 to 2025'],
          ['Foundry Agent Service', 'Azure AI Agent Service', 'Azure', '2025'],
          ['Azure OpenAI in Foundry Models', 'Azure OpenAI Service', 'Azure', '2025'],
          ['Azure Local', 'Azure Stack HCI', 'Azure', '2024'],
          ['Microsoft Entra ID', 'Azure Active Directory', 'Azure', '2023']
        ]
      }],
      numbers: [['362', 'changes logged since 2024'], ['113', 'launches'], ['48', 'renames'], ['75', 'retirements'], ['96', 'retirements announced'], ['30', 'new previews']],
      points: [
        'Before using a name from old notes, check it against the change log: if it is in neither the log nor the atlas, it may be gone.',
        'Redis changed its licence in 2024: ElastiCache and Memorystore moved to Valkey, Azure Managed Redis to Redis Enterprise.'
      ],
      terms: [['current name', 'what the provider calls the service today'], ['former name', 'what it was called before a rename']],
      remember: 'Say the current name: an old one dates you.'
    },
    {
      title: 'Look-alikes in Google Cloud',
      idea: 'Two services in the same cloud that overlap on a job. The label never settles it; one question about your situation does.',
      picture: 'Two tins on the same shelf, same colour, nearly the same label. One is soup, the other stock. Both go in a pan, and dinner is ruined if you swap them. The question that decides is what you are cooking.',
      tables: [{
        title: 'Nine pairs',
        head: ['Pair', 'The question that decides', 'The trap'],
        rows: [
          ['Pub/Sub · Eventarc', 'Who produces the event: your code publishing messages, or a Google Cloud service doing something?', 'Eventarc is routing, not a bus you publish to; it rides on Pub/Sub, whose bill and limits still apply, and most triggers need the matching audit logs switched on.'],
          ['Cloud Run · Cloud Run functions', 'A container with its own web server, or just a function body for one kind of request or event?', 'First-generation functions still exist under the new name and do not get Cloud Run’s features.'],
          ['Cloud SQL · Spanner', 'Does one primary genuinely fail to hold the writes, or do you need strongly consistent writes in several regions?', 'Spanner is not a faster Cloud SQL; it is a different database, and its PostgreSQL interface does not make an app portable.'],
          ['Cloud SQL · AlloyDB', 'Has a PostgreSQL workload outgrown managed community PostgreSQL in throughput or live analytics?', 'AlloyDB speaks only PostgreSQL, and its gains are invisible on small workloads where Cloud SQL costs less.'],
          ['BigQuery · Bigtable', 'Analysing billions of rows with SQL, or reading and writing single rows by key very fast?', 'Neither is a cheap or fast version of the other; pipelines often use both.'],
          ['Cloud Tasks · Cloud Scheduler', 'A fixed timetable, or one task per piece of work your code creates?', 'Scheduler fires on the clock whether or not there is work; a nightly batch is Scheduler starting a producer that enqueues Tasks.'],
          ['Secret Manager · Cloud KMS', 'Store and fetch a secret value, or own a key the cloud encrypts and signs with?', 'KMS does not store your password and Secret Manager signs nothing.'],
          ['Cloud Storage · Filestore', 'Objects read by name over an API, or a POSIX file system to open, seek and lock?', 'A mounted bucket is an object store in a file-system costume: no locking, slow small writes.'],
          ['Cloud Interconnect · Cloud VPN', 'How much bandwidth, how steady a latency, and how soon?', 'Interconnect is not encrypted by the link itself; many run VPN as its backup.']
        ]
      }],
      remember: 'Memorise the question, not the names: the names change, the question does not.'
    },
    {
      title: 'Look-alikes in AWS',
      idea: 'AWS’s pairs mostly differ on one of three things: one consumer or many, how long the work runs, or whether you are asking how the system behaved or who changed it.',
      tables: [{
        title: 'Nine pairs',
        head: ['Pair', 'The question that decides', 'The trap'],
        rows: [
          ['SQS · SNS', 'Should each message be worked on by exactly one consumer, or announced to everyone who cares?', 'SNS alone has no store-and-retry; the classic pattern is SNS fanning out to one SQS queue per consumer.'],
          ['SNS · EventBridge', 'Content-based routing, schemas, archive and replay and SaaS sources, or raw fan-out at the lowest latency and cost?', 'EventBridge targets are AWS-side (it does not text a phone) and it costs more per event.'],
          ['Lambda · Fargate', 'A short burst triggered by an event, or a container that runs for minutes, hours or always?', 'Lambda stops at fifteen minutes and has cold starts; always-on Fargate can cost more than a small EC2 instance.'],
          ['RDS · Aurora', 'An engine only RDS offers, or the fastest, most available MySQL or PostgreSQL AWS sells?', 'Aurora is compatible, not identical, and dearer per hour; a small or spiky database can be cheaper on RDS.'],
          ['Athena · Redshift', 'Occasional questions over data already in S3, or sustained dashboards and heavy joins?', 'Athena bills every scan; a dashboard refreshing all day gets slow and dear. Partitions and columnar formats decide its cost.'],
          ['Glue · EMR', 'A job-based ETL service that hides the cluster, or a tunable cluster with the open-source stack?', 'Glue is Spark with its own job model; EMR can be far cheaper for sustained heavy work.'],
          ['CloudWatch · CloudTrail', 'How did the system behave, or who changed it?', 'CloudTrail is not app logging and CloudWatch does not know who ran a command; send the trail to CloudWatch to alarm on it.'],
          ['EFS · EBS', 'One machine needing a fast disk, or many machines needing the same files?', 'EBS lives in one zone on one instance; EFS costs several times more per gigabyte, so a database on EFS is a mistake.'],
          ['Kinesis Data Streams · SQS', 'Several consumers reading the same records in order with replay, or each message consumed once and gone?', 'SQS has no replay; Kinesis makes you design shards, and a hot key throttles one.']
        ]
      }],
      points: ['<b>Both, on purpose:</b> SNS in front of SQS for durable fan-out; CloudTrail delivered to CloudWatch Logs to alarm on a dangerous call.'],
      remember: 'One consumer or many, how long it runs, behaviour or audit.'
    },
    {
      title: 'Look-alikes in Azure',
      idea: 'Azure’s pairs turn on processing once versus notifying, discrete events versus streams, code versus connectors, and containers versus Kubernetes.',
      tables: [{
        title: 'Nine pairs',
        head: ['Pair', 'The question that decides', 'The trap'],
        rows: [
          ['Service Bus · Event Grid', 'A message processed once, in order, maybe in a transaction, or a notification that something changed?', 'Event Grid pushes and expects the receiver up; Service Bus holds the message until pulled.'],
          ['Event Grid · Event Hubs', 'Discrete events one at a time, or a continuous stream read in order with replay?', 'Event Hubs is no notification service and Event Grid no telemetry pipe; a common design uses both.'],
          ['Functions · Logic Apps', 'Logic best expressed as code, or as a visual workflow of connectors?', 'Complex logic in a designer, or a connector rebuilt by hand in code; per-action billing surprises at volume.'],
          ['Container Apps · AKS', 'Do you want to run containers, or to run Kubernetes?', 'Container Apps hides Kubernetes: custom controllers, DaemonSets and kubectl mean AKS, whose nodes and on-call are yours.'],
          ['SQL Database · Cosmos DB', 'A relational schema with joins in one region, or documents at global scale with fast reads everywhere?', 'Cosmos DB’s request units punish unindexed queries; SQL Database geo-replication is readable copies, not multi-region writes.'],
          ['Blob Storage · Azure Files', 'Objects by name over an API, or a share mounted over SMB or NFS?', 'Blob is not a drive: no in-place edits or locking; SMB over the internet needs port 445, often blocked.'],
          ['Front Door · Application Gateway', 'Global users and edge features, or layer-7 routing inside one region’s network?', 'They stack: Front Door globally in front of an Application Gateway per region is the standard pattern.'],
          ['Queue Storage · Service Bus', 'A simple, enormous, cheap queue, or ordering, dead-lettering, transactions and topics?', 'Queue Storage has no ordering or pub-sub; tight polling on Service Bus costs money.'],
          ['Azure Firewall · Web Application Firewall', 'Controlling which addresses traffic may reach, or protecting a web app from attacks inside requests?', 'A network firewall lets an attack through open port 443; a WAF never sees a database talking out. Run both.']
        ]
      }],
      points: ['<b>Both, on purpose:</b> Event Hubs for the stream with Event Grid announcing capture files; a Logic App calling a Function for the one coded step; Front Door before Application Gateway; WAF at the app and Azure Firewall at the hub.'],
      remember: 'Once or notify, event or stream, code or connectors, containers or Kubernetes.'
    },
    {
      title: 'Messaging in four shapes',
      idea: 'Most messaging look-alikes are two of four shapes wearing similar names. Draw the shape you need first, then name it in each cloud.',
      picture: 'A sorting office with four desks. One sends a letter to one address (a queue). One photocopies it to everyone on a list (a topic). One files it in a dated archive anyone can read back through (a stream). The building itself sends a note when something happens, like the fire alarm (a router).',
      tables: [{
        title: 'The four shapes in three clouds',
        head: ['Shape', 'What it does', 'AWS', 'Google Cloud', 'Azure'],
        rows: [
          ['Router', 'watches the cloud’s own events, filters and delivers them', 'EventBridge', 'Eventarc', 'Event Grid'],
          ['Queue', 'each message handled once by one worker', 'SQS', 'Cloud Tasks (or a Pub/Sub subscription)', 'Service Bus queue, Queue Storage'],
          ['Topic', 'each message copied to every subscriber', 'SNS (with SQS behind for durability)', 'Pub/Sub, one subscription per consumer', 'Service Bus topic'],
          ['Stream', 'an ordered log readers move through and rewind', 'Kinesis Data Streams', 'Pub/Sub with retention and seek', 'Event Hubs']
        ]
      }],
      steps: {
        title: 'Five switches that pick the shape',
        items: [
          ['Who produces?', 'the cloud itself means a router; queues and topics never watch the cloud for you'],
          ['How many listeners?', 'one means a queue; several means a topic or a stream'],
          ['Is one listener down for an hour?', 'it needs its own durable copy'],
          ['Replay last week?', 'only a stream keeps it'],
          ['Strict order per customer?', 'ordering keys, sessions or partitions']
        ]
      },
      terms: [
        ['router', 'a service that watches the cloud’s own events and delivers them to subscribers'],
        ['queue', 'a line of messages that workers take one at a time; each handled once'],
        ['topic', 'a named channel that copies each message to every subscriber'],
        ['stream', 'an ordered log of records readers can rewind'],
        ['dead-letter', 'a side queue where a message that keeps failing is parked'],
        ['retention', 'how long a service keeps a message before discarding it']
      ],
      remember: 'Router, queue, topic, stream: pick the shape, then the name.'
    }
  ],
  check: [
    ['One relational database with strong consistency that scales writes across regions?', 'Spanner on Google Cloud; Aurora DSQL is AWS’s first true equivalent since 2025. Aurora Global Database is read replicas plus promotion; Azure has no relational equivalent (Cosmos DB is not relational).'],
    ['A serverless warehouse that charges only for what each query scans?', 'BigQuery. On AWS, Redshift Serverless or Athena; on Azure, the Fabric warehouse or Synapse serverless SQL.'],
    ['Kafka producers must keep working with no code change.', 'Azure Event Hubs speaks Kafka natively; on AWS Amazon MSK, on Google Cloud Managed Service for Apache Kafka. Kinesis and Pub/Sub need client changes.'],
    ['Managed Kubernetes with the least node management?', 'GKE Autopilot, longest; EKS Auto Mode and AKS Automatic on the other two.'],
    ['We already pay for Windows Server and SQL Server licences.', 'Azure Hybrid Benefit carries them into Azure VMs and Azure SQL, and often decides the business case.'],
    ['Reach a partner privately when address ranges overlap.', 'A private endpoint: AWS PrivateLink, Private Service Connect, Azure Private Link. The networks never join, so overlap does not matter.'],
    ['Guardrails that also fix a non-compliant resource?', 'Azure Policy, with deploy-if-not-exists remediation. AWS service control policies only deny; Google Organization Policy constrains creation.'],
    ['Stop data leaving a project even when the identity is authorised.', 'VPC Service Controls on Google Cloud; Azure Network Security Perimeter is closest; AWS assembles it from endpoint and service control policies.'],
    ['Run an agent in production with sessions, memory and a tool gateway.', 'Bedrock AgentCore, Agent Runtime with Agent Gateway, Foundry Agent Service. Model APIs alone are not the operating layer.'],
    ['Screen prompts for injection and responses for leaks.', 'Bedrock Guardrails, Model Armor, Content Safety in Foundry. A web application firewall is the wrong layer.'],
    ['Where did Azure Active Directory go?', 'It became Microsoft Entra ID in 2023; same service, new name.'],
    ['Archive petabytes cheaply, but restore a file in milliseconds.', 'Cloud Storage Archive or S3 Glacier Instant Retrieval. Blob Archive and Deep Archive need hours of rehydration.'],
    ['Redis changed its licence. What do the clouds sell now?', 'ElastiCache and Memorystore added Valkey; Azure Managed Redis runs on Redis Enterprise.'],
    ['A container orchestrator that is not Kubernetes?', 'Amazon ECS in practice; Service Fabric is legacy-leaning; Google has none.'],
    ['A file landed in the cloud and a function should run with no plumbing.', 'A router: Eventarc, EventBridge, Event Grid. Pub/Sub, SNS and Service Bus do not watch the cloud for you.'],
    ['One message, many listeners, each with its own durable copy.', 'SNS to one SQS queue per listener; Pub/Sub with one subscription each; a Service Bus topic with subscriptions.'],
    ['A new consumer must replay the stream from Tuesday.', 'Kinesis Data Streams, Pub/Sub retention and seek, Event Hubs by offset. Queues delete on consumption.'],
    ['What three questions expose the small print between two "equivalent" services?', 'What spans a region, what is guaranteed, and what you pay per.']
  ]
};
