/* Revision notes for the Kubernetes lab: the printable PDF is built from this file
   (print.html?lab=k8s). Everything the lab teaches, written to be learned and
   revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).k8s = {
  lab: 'Kubernetes',
  title: 'From one Docker server to a fleet that runs itself',
  why: 'A container is your app packed in a box with everything it needs. Docker runs that box on one computer. Kubernetes runs hundreds of boxes across many computers and keeps them running: it restarts the ones that die, adds more when the queue grows, swaps in a new version without anyone noticing, and finds a new home for everything when a computer fails. It is also, honestly, more than many teams need.',
  picture: 'Docker is the <b>shipping container</b>: a standard box that fits any ship and any crane. Kubernetes is the <b>port</b>. The port does not care what is in the boxes: it decides which ship each box goes on, moves boxes off a ship that is sinking, and brings in more ships when the queue grows. <b>You still pack the boxes</b>, and the port cannot fix what is inside them.',
  onepage: [
    '<b>A container fixes packaging, not the machine.</b> On one server, a crash, a dead disk and a traffic spike each mean a person out of bed.',
    '<b>A cluster is nodes plus a control plane.</b> You write a wish, "keep three copies of shop:1.4 running", and the control plane keeps the world matching it.',
    '<b>Self-healing:</b> a dead copy is replaced in seconds; a dead node’s copies are placed on other nodes.',
    '<b>Each part answers one problem:</b> pod (the box), node (where it runs), deployment (the wish), service (a steady address), ingress (the door), config map and secret (the envelope), namespace (a room), persistent volume (the warehouse), autoscaler (more cranes).',
    '<b>Say what you want, not what to do.</b> One file: image, copies, port. kubectl apply hands it over; scaling is a number, an update is a version.',
    '<b>Updates roll one copy at a time</b> behind a readiness check, and rollout undo puts the last version back. Put it back first, think second.',
    '<b>The ladder:</b> one server while you can, a managed container service when you need copies without an operations team, a cluster when many apps share it or you need fine control.',
    '<b>Read the one-word state:</b> Pending (no place), ImagePullBackOff (no image), CrashLoopBackOff (read the logs), OOMKilled (memory limit).'
  ],
  chapters: [
    {
      title: 'One server at 2am, then a fleet that looks after itself',
      idea: 'Three different failures on one server have one shape: a person doing by hand what should happen by itself. A cluster takes your written wish and keeps the world matching it, all day, without you.',
      picture: 'One boat you load and sail yourself, against a port that runs itself. The port reloads a box that falls in the water, moves boxes off a sinking ship, and brings in more ships when the queue grows.',
      steps: {
        title: 'The walkthrough: what wakes you, and what stops waking you',
        items: [
          ['Your app in a container on one server', 'It works. A container solves "it works on my machine"; it does nothing about the machine.'],
          ['2am: the container crashes', 'A once-a-week bug fires. Someone is paged, types the start command again. Twenty minutes down.'],
          ['The server itself dies', 'The disk fails. Build a new server, install Docker, fetch the image: an hour at best, down all the time.'],
          ['Monday brings ten times the traffic', 'One copy cannot keep up; pages take twenty seconds and time out. By the time a second server is built, the rush is over.'],
          ['Hand the same container to a cluster', 'Three nodes and a control plane. Your wish: three copies. It places one per node; a front door shares the traffic.'],
          ['The same crash, and nobody wakes up', 'A copy dies: the control plane sees two, not three, and starts a third in seconds. Node 2 loses its disk: its copy moves to node 3.'],
          ['Monday again', 'The processor passes the line you set; the autoscaler turns three copies into nine, then back to three when the rush fades.'],
          ['A new version, site up throughout', 'Change 1.4 to 1.5: one new copy starts, passes its readiness check, one old copy stops, repeat. One command puts 1.4 back.']
        ]
      },
      tables: [{
        title: 'Who deals with it?',
        head: ['Situation', 'Who', 'Why'],
        rows: [
          ['A crash at 2am', 'Kubernetes', 'restarts a dead container within seconds; the bug remains, the outage does not'],
          ['The node loses its disk', 'Kubernetes', 'starts the same pods on other nodes'],
          ['Ten times the traffic', 'Kubernetes', 'an autoscaler adds copies, then removes them'],
          ['A new version without downtime', 'Kubernetes', 'a rolling update, each copy checked first'],
          ['Undo a bad version fast', 'Kubernetes', 'rollout undo: a minute or two'],
          ['Two apps want port 8080', 'Kubernetes', 'each pod has its own address'],
          ['A memory leak', 'Both', 'a memory limit restarts the pod before it takes the node; finding the leak is yours'],
          ['The database is down', 'You', 'the cluster cannot fix what it does not manage'],
          ['The certificate expires', 'You', 'renewal can be automated, but someone must set it up'],
          ['Nobody wants the product', 'You', 'a cluster runs an unwanted app beautifully']
        ]
      }],
      numbers: [
        ['20 min', 'down after a 2am crash on one server'],
        ['1 hour', 'at best to rebuild a dead server'],
        ['10×', 'Monday traffic after a newsletter'],
        ['3 → 9 → 3', 'copies, changed by the autoscaler']
      ],
      traps: [
        ['Kubernetes fixes bugs.', 'It restarts the box. The bug, the database it does not own, and whether anyone wants the app are still yours.'],
        ['You tell the cluster which node to use.', 'You state the wish; the control plane chooses where.']
      ],
      terms: [
        ['cluster', 'the group of computers Kubernetes manages as one'],
        ['node', 'one computer in the cluster'],
        ['control plane', 'the cluster’s brain: keeps the list of what you asked for and makes the nodes match'],
        ['autoscaler', 'adds and removes copies by the numbers, such as processor load'],
        ['dependencies', 'the other systems your app needs, such as its database'],
        ['port', 'here, a numbered door on a computer an app listens on, such as 8080']
      ],
      remember: 'Write down the wish; the cluster’s whole job is to keep the world matching it.'
    },
    {
      title: 'Containers first: the box',
      idea: 'A short recipe, the Dockerfile, is baked into an image: a frozen, complete copy of your app and everything it needs. Anyone who runs the image gets exactly your app.',
      picture: 'A box on a shared ship against a ship of your own. Fifty boxes ride one ship and share its engine. Your own ship has its own engine and crew, can be any kind of ship, and takes far longer to get going.',
      tables: [{
        title: 'Container or virtual machine?',
        head: ['', 'Container', 'Virtual machine'],
        rows: [
          ['What it packs', 'the app and its libraries; shares the computer’s kernel', 'a whole pretend computer with its own operating system'],
          ['Size and start', 'megabytes, about a second', 'gigabytes, minutes'],
          ['Density', 'about fifty fit on one ordinary server', 'about five'],
          ['Runs Windows software on Linux?', 'no: it runs what the host kernel runs', 'yes: it boots any operating system'],
          ['Wall between tenants', 'the operating system’s walls; a shared kernel is a shared surface', 'the strongest, hardware-style wall'],
          ['Built from', 'a short recipe file', 'usually an installed system, snapshotted'],
          ['What they share', 'isolation; running the same anywhere; losing what was written inside unless storage is attached', 'the same']
        ]
      }],
      steps: {
        title: 'The five-line recipe',
        items: [
          ['FROM python:3.12-slim', 'the base image to start from'],
          ['COPY . /app', 'copy your files in'],
          ['RUN pip install -r /app/requirements.txt', 'install what it needs'],
          ['EXPOSE 8080', 'which door it listens on'],
          ['CMD ["python", "/app/server.py"]', 'what to run when the container starts']
        ]
      },
      points: [
        '<b>Image</b>: the baked, unchanging copy. <b>Container</b>: that image running. <b>Registry</b>: the shelf images are pushed to and pulled from.',
        'Each recipe line adds a <b>layer</b>; unchanged layers are reused, so rebuilds are fast.',
        'Pods hold containers, and the nodes they run on are very often virtual machines: that is how the two usually meet.'
      ],
      traps: [
        ['A container is a small virtual machine.', 'It shares the host kernel and boots no operating system. That is why it is light and fast, and why its wall is weaker.'],
        ['Data inside a container is safe.', 'Both containers and virtual machines are disposable. Data that matters lives on a volume or disk.']
      ],
      terms: [
        ['container', 'an app packed in a box with everything it needs, running'],
        ['image', 'the baked, unchanging copy a container runs from'],
        ['registry', 'the shelf images are pushed to and pulled from'],
        ['Dockerfile', 'the short recipe Docker follows to build an image'],
        ['base image', 'the ready-made image a recipe starts from'],
        ['layer', 'what each recipe line adds on top of the one before'],
        ['CMD', 'the recipe line naming the program to start'],
        ['virtual machine', 'a whole pretend computer with its own operating system'],
        ['kernel', 'the core of the operating system; containers on one computer share it'],
        ['isolation', 'keeping one running thing from seeing or disturbing another']
      ],
      remember: 'Docker is the box: light because it shares the kernel, portable because it carries everything else.'
    },
    {
      title: 'The parts, each added when its problem appears',
      idea: 'Nobody learns Kubernetes from the list of parts. You meet each problem, the box died, the address changed, the password was baked in, two teams collided, and each part is the answer to one.',
      picture: 'Growing a port one problem at a time: one phone number for the quay, one gate for lorries, papers in an envelope taped to the box, a warehouse for goods that must outlast any box, a fenced zone per customer.',
      tables: [{
        title: 'The parts at a glance',
        head: ['Part', 'The problem it solves', 'In the port'],
        rows: [
          ['Pod', 'a container needs an address and a place to run; the smallest thing placed on a node', 'one box with a slot number'],
          ['Node', 'pods need a computer; add nodes for room', 'one ship'],
          ['Control plane', 'someone must keep the wish list and make the nodes match it', 'the harbour master’s office'],
          ['Deployment', 'three copies, replaced one at a time, restarted when they die: the wish written down', 'the standing order on the board'],
          ['Service', 'pod addresses change; one steady address in front of whichever pods are alive', 'one phone number for the quay'],
          ['Ingress', 'one door from the internet, holding the certificate, routing by site name and path', 'the one gate lorries use'],
          ['Config map and secret', 'settings and passwords handed to the pod at start, not baked into the image', 'the envelope taped to the box'],
          ['Namespace', 'teams on one cluster need rooms with their own names and limits', 'a zone per customer'],
          ['Persistent volume', 'a pod’s disk dies with it; data that must survive lives on a volume', 'the bonded warehouse'],
          ['Autoscaler', 'traffic rises and falls; copies and nodes follow the numbers', 'more cranes on a busy day']
        ]
      }],
      steps: {
        title: 'Meet the problems in order',
        items: [
          ['A pod on a node', 'You write a deployment; the control plane makes the pods. Each has its own address.'],
          ['The address changes', 'shop-a1 at 10.1.0.7 is replaced by shop-c9 at 10.1.0.12; the orders app calls a dead address. Never address a pod.'],
          ['A service', 'one steady name, shop, and a selector: any pod labelled app=shop.'],
          ['An ingress', 'the one public door: certificate, routing shop.example to the shop service and /orders elsewhere.'],
          ['The password in the image', 'two images that differ only in a password, and one pushed to a public registry.'],
          ['Config map, secret, volume', 'one image, two envelopes; uploads move to a persistent volume.'],
          ['Namespaces', 'two teams both name a service shop; rooms with limits stop the clash. Add rooms before anything else.']
        ]
      },
      points: [
        'A <b>readiness check</b> holds traffic back until a new copy says it is ready. The ingress ends the encrypted connection, so the certificate lives there, not in every copy.',
        '<b>Sizing:</b> add up what every copy requests, pack it onto nodes, then keep one node’s worth of <b>headroom</b> so a node can fail without pods being thrown off. Fewer, larger nodes waste less; more, smaller nodes lose less when one dies.'
      ],
      traps: [
        ['Call the pod at its address.', 'Pods are disposable; their addresses change. Call the service.'],
        ['Bake settings into the image.', 'Anything inside the image goes everywhere the image goes. Use a config map and a secret.'],
        ['Add namespaces later.', 'Retrofitting rooms on a shared cluster is painful.']
      ],
      terms: [
        ['pod', 'the smallest thing Kubernetes runs: one or a few containers sharing a box and an address'],
        ['deployment', 'your written wish: this image, this many copies, updated this way'],
        ['service', 'one steady address in front of a set of pods'],
        ['ingress', 'the one door into the cluster from the internet'],
        ['config map', 'settings handed to a pod when it starts'],
        ['secret', 'a password handed to a pod, stored and shown more carefully'],
        ['namespace', 'a room in the cluster with its own names and limits'],
        ['persistent volume', 'storage that outlives any pod'],
        ['readiness check', 'a test deciding whether a pod gets traffic yet'],
        ['core', 'one of the processor’s working units; a copy can ask for a quarter of one'],
        ['request', 'what a pod says it needs; it is only placed where that much is free'],
        ['headroom', 'spare room kept so a failed node’s pods can land elsewhere'],
        ['bin packing', 'fitting pods of different sizes onto nodes with little waste']
      ],
      remember: 'Box, ship, standing order, phone number, gate, envelope, room, warehouse, cranes.'
    },
    {
      title: 'Deploy an app: say what you want, not what to do',
      idea: 'Write down what you want in one file: this image, three copies, door 8080. Hand it over with one command, and from then on the cluster keeps the world matching the file.',
      picture: 'The standing order pinned on the port’s board: which box, how many, when to swap in the new model, which door. Change the order, not the port.',
      steps: {
        title: 'From the laptop to a rollback',
        items: [
          ['Bake and push', 'docker build -t registry.example/shop:1.4 . then docker push. From now on the image is the thing.'],
          ['Write the file', 'kind: Deployment, image shop:1.4, replicas: 3, containerPort: 8080. Twelve lines, kept in the repository.'],
          ['kubectl apply', 'the control plane sees three wanted and none running, places one pod per node; each node pulls the image. Thirty seconds to Running.'],
          ['Open the door', 'a service in front of pods labelled app=shop, and an ingress sending shop.example to it.'],
          ['Scale', 'change replicas: 3 to 9 and apply. Six more pods placed.'],
          ['Update', 'change the tag to 1.5 and apply. One new pod, readiness check, one old pod stopped, repeat. Never fewer than nine taking traffic.'],
          ['Roll back', 'kubectl rollout undo deployment/shop. Two minutes, no outage, then read the logs.']
        ]
      },
      tables: [{
        title: 'The four commands you actually run (kubectl)',
        head: ['Command', 'Does'],
        rows: [
          ['kubectl apply -f shop.yaml', 'hands the file over'],
          ['kubectl get pods', 'shows what is running and its state'],
          ['kubectl logs <pod>', 'reads one pod’s output'],
          ['kubectl rollout undo deployment/shop', 'puts the last version back']
        ]
      }, {
        title: 'The rolling update dial',
        head: ['Setting', 'Means', 'Effect'],
        rows: [
          ['max surge', 'how many extra copies above the target may start during an update', 'more surge, faster swap, more temporary cost'],
          ['max unavailable', 'how many copies below the target are allowed during an update', 'more missing, faster swap, less capacity meanwhile'],
          ['ready time', 'how long one new copy takes to pass its readiness check', 'sets how long the whole swap takes']
        ]
      }],
      traps: [
        ['Deploying means running commands on servers.', 'It means changing a file and applying it; the cluster works out the steps.'],
        ['Investigate a bad version before rolling back.', 'Put the last version back first and think second; the cluster made that cheap on purpose.']
      ],
      terms: [
        ['kubectl', 'the command-line tool you talk to the cluster with'],
        ['replicas', 'the number of copies the deployment keeps running'],
        ['resource limit', 'the most processor and memory a pod may use; above the memory limit it is killed'],
        ['max surge', 'extra copies allowed above the target during an update'],
        ['max unavailable', 'copies allowed to be missing during an update'],
        ['capacity', 'how many working copies are taking traffic at a moment']
      ],
      remember: 'Scale is a number, an update is a version, rollback is one command.'
    },
    {
      title: 'When a cluster is worth it, and when it is not',
      idea: 'A port is right for a shipping company and wrong for one person with one van. Climb only as high on the ladder as the job needs.',
      picture: 'One van of your own, a courier you pay per parcel, or your own port with a rent. The courier wins at low volume, the port once many customers keep it busy, the van right up until it breaks down.',
      tables: [{
        title: 'The ladder',
        head: ['Rung', 'You look after', 'Good for', 'Wrong for'],
        rows: [
          ['One server with Docker', 'everything: restarts, updates, the machine', 'a side project, a tool for ten people, the first month of anything', 'anything that must stay up when the machine does not'],
          ['Managed container service', 'the image and a few settings', 'web apps needing copies, updates and scaling without an operations team', 'odd networking, many apps talking privately, several clouds'],
          ['Kubernetes cluster', 'deployments, cluster upgrades, add-ons', 'many apps on shared machines, fine control, one way of working across clouds and your own data centre', 'one small app, nobody to run it, a deadline this week']
        ]
      }, {
        title: 'Which rung? (examples from the lab)',
        head: ['Job', 'Lowest rung that does it'],
        rows: [
          ['Village hall booking page, forty users a month', 'one server, or a managed service’s free tier'],
          ['Customer web app, three developers, no operations person', 'managed container service'],
          ['Forty services from six teams, strict rules on who talks to whom', 'cluster'],
          ['A nightly twenty-minute report', 'one server timer, or a scheduled managed container'],
          ['Same platform in your data centre and two clouds', 'cluster'],
          ['A prototype for Friday', 'one server'],
          ['Model serving needing specific graphics chips and tunable placement', 'cluster'],
          ['A shop quiet all year, swamped for two weeks in December', 'managed container service (pay per request)'],
          ['One more service where a well-run cluster already exists', 'cluster: the cost was the first app']
        ]
      }],
      points: [
        'Each cloud sells a managed cluster where the <b>control plane</b> is run for you: <b>GKE</b> (Google Cloud), <b>EKS</b> (AWS), <b>AKS</b> (Azure). Nodes, deployments and upgrades are still yours.',
        'Each also sells the simpler managed container service: <b>Cloud Run</b>, <b>Fargate with ECS</b>, <b>Container Apps</b>. Start there unless you can name the reason not to.',
        'The bill: a cluster has a <b>fixed floor</b> (control plane fee plus nodes) you pay even when nobody visits; a managed service charges <b>per request</b>, so a quiet month is nearly free.'
      ],
      traps: [
        ['A managed cluster is serverless.', 'The cloud runs only the control plane; you still look after machines.'],
        ['Kubernetes is the grown-up default.', 'It earns its keep with many apps or fine control; otherwise it costs money and a team.']
      ],
      terms: [
        ['managed container service', 'a cloud service that takes one image and runs copies of it, with no cluster to run'],
        ['managed service', 'one the cloud provider runs, patches and gets paged for'],
        ['on-premise', 'on computers in your own building'],
        ['fixed cost', 'what you pay every month whether or not anyone uses the app'],
        ['per request', 'paying only for the work done'],
        ['control plane fee', 'what a cloud charges per month to run a managed cluster’s brain']
      ],
      remember: 'One server while you can, a managed service when you need copies, a cluster when you can name why.'
    },
    {
      title: 'When it breaks: reading the cluster',
      idea: 'A cluster rarely says "broken". It gives a pod’s state in one word, and each word points at one or two causes. Knowing that map is most of what on-call is.',
      picture: 'The status board at a port: each code beside a box means one thing. The clerk who knows the codes finds the problem in a tenth of the time of the one who walks the quay first.',
      tables: [{
        title: 'The state words',
        head: ['You see', 'Cause', 'Do'],
        rows: [
          ['Pending, "insufficient memory"', 'no node has room', 'add a node or lower the request'],
          ['Pending, "claim is not bound"', 'storage it needs does not exist yet', 'fix the volume'],
          ['ImagePullBackOff / ErrImagePull', 'the image cannot be fetched: wrong name or tag, or no permission', 'check the tag exists and the node may pull'],
          ['CrashLoopBackOff', 'the app starts and dies, with growing pauses', 'read the logs; usually a missing setting or unreachable dependency'],
          ['OOMKilled', 'it used more memory than its limit', 'raise the limit if real, fix the leak if not'],
          ['Running, READY 0/1', 'the readiness check is failing', 'check what it asks and whether the app answers'],
          ['Service lists no pods', 'its selector matches no labels', 'fix the label typo'],
          ['Everything crashing right after a deploy', 'a bad version', 'rollout undo first, logs second'],
          ['Restart at the end of start-up', 'a liveness check firing too early, or used as a readiness check', 'longer initial delay; keep the two checks apart']
        ]
      }],
      steps: {
        title: 'The order to look',
        items: [
          ['kubectl get pods', 'which word?'],
          ['kubectl describe pod', 'the events at the bottom say why'],
          ['kubectl logs', 'what the app itself said'],
          ['kubectl rollout undo', 'if it started with the last change, put it back first']
        ]
      },
      points: [
        'A <b>readiness check</b> asks "may I send you traffic?" and holds traffic back. A <b>liveness check</b> asks "are you still alive?" and restarts the pod. Get them backwards and a slow start becomes a restart loop.'
      ],
      traps: [
        ['Pending means the app is broken.', 'Pending means it cannot be placed yet; the events say why.'],
        ['Running means serving.', 'Running but not ready gets no traffic.']
      ],
      terms: [
        ['Pending', 'asked for but nowhere to run yet'],
        ['ImagePullBackOff', 'the node could not fetch the image and is backing off'],
        ['CrashLoopBackOff', 'starts, dies, restarted with growing pauses'],
        ['OOMKilled', 'killed for using more memory than its limit'],
        ['liveness check', 'a test deciding whether a pod is alive; fail it and it restarts'],
        ['events', 'the cluster’s log of what it tried to do to a pod, shown by describe']
      ],
      remember: 'Pending: no place. ImagePull: no image. CrashLoop: read the logs. OOMKilled: the memory limit.'
    }
  ],
  check: [
    ['What is Kubernetes, in one sentence?', 'A manager that runs containers across many computers and keeps the number you asked for running: restarting, replacing, scaling and updating them without a person.'],
    ['How is it different from Docker on one server?', 'Docker runs a container on one machine and stops there. Kubernetes places containers across a cluster, restarts and moves them, scales them and rolls out versions without downtime.'],
    ['Container or virtual machine?', 'A container shares the operating system and packs only the app: megabytes, a second to start. A virtual machine is a whole pretend computer: gigabytes, minutes. Density and speed against the strongest isolation.'],
    ['What is a pod?', 'The smallest thing the cluster runs: one container, or a few sharing an address. A deployment makes and replaces them.'],
    ['What does a deployment do?', 'It is your wish written down: image, copies, how to update. The cluster keeps reality matching it and keeps the previous version for rollback.'],
    ['Why a service if pods have addresses?', 'Pod addresses change on every replacement. A service is one steady address in front of whichever pods are alive, found by labels.'],
    ['How does the outside world reach the app?', 'Through an ingress, the one door holding the certificate and routing by site name and path; a cloud load balancer brings traffic to it.'],
    ['How do you deploy a new version?', 'Change the image tag in the file and apply. Copies are replaced a few at a time, each passing its readiness check. If it goes wrong, rollout undo.'],
    ['Where do passwords and settings go?', 'Not in the image. Settings in a config map, passwords in a secret, both handed to the pod at start.'],
    ['A pod says CrashLoopBackOff. What first?', 'Read its logs: the reason is nearly always in what it printed before dying.'],
    ['A pod has been Pending for ten minutes.', 'Nothing had room, or a volume cannot attach. Describe the pod, read the events, add a node or lower the request.'],
    ['When should you not use Kubernetes?', 'One small app, nobody to run it, or a deadline this week. Use a managed container service.'],
    ['What does the cloud run in a managed cluster?', 'The control plane. You still own nodes, deployments, upgrades and add-ons: managed is not serverless.'],
    ['How many nodes do you need?', 'Add up the requests, pack them onto nodes, keep one node of headroom. Larger nodes waste less; smaller ones lose less when one dies.'],
    ['Readiness or liveness?', 'Readiness holds traffic back until ready; liveness restarts a pod that is no longer alive.']
  ]
};
