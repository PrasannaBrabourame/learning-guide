/* Revision notes for the vibe coding lab: the printable PDF is built from this
   file (print.html?lab=vibe). Everything the lab teaches, written to be learned
   and revised: one idea per chapter, then points, steps, numbers, traps, words. */
(window.NOTES = window.NOTES || {}).vibe = {
  lab: 'Vibe coding',
  title: 'Think it, build it, ship it',
  why: 'Vibe coding means describing the app you want in ordinary words and letting an AI tool write it, while a live preview changes as you talk. Most people get from an idea to a working preview in about a quarter of an hour. The skill is in the brief: saying what you want so the tool has nothing left to guess, picking the right tool, changing the app without breaking it, and putting it online safely.',
  picture: 'Hiring a very fast builder who never asks questions. Whatever you leave out of the brief, they guess. A one-line brief gets <b>a</b> house; a good brief gets <b>your</b> house. Everything in this lab is about writing a better brief, choosing the right builder, and checking the work before you hand out the keys.',
  onepage: [
    '<b>Vibe coding</b> is describing an app’s goal and feel in ordinary words to an AI tool that writes the code and shows a live preview. You direct; it implements.',
    'It became possible when models moved from <b>understanding</b>, to <b>thinking</b>, to <b>acting</b>: agentic AI edits files, runs commands and publishes on its own.',
    'A <b>lazy prompt</b> hands every decision to the tool, which decides for the average person. A <b>powerful prompt</b> has six layers: role, goal, context, AI or not, the vibe, a visual.',
    'Start in the tool that matches what you hold: a picture goes to <b>Stitch</b>, an idea to <b>AI Studio</b>, a codebase to <b>Antigravity</b>.',
    '<b>Small steps:</b> one specific change per message, check it, then the next. Vague asks touch more files, burn more tokens and break things.',
    'Long chats fill the <b>context window</b> and early rules fall out. Put lasting rules in a saved instruction, or start fresh with a summary.',
    'Add AI features by the <b>verb</b>: read a picture, change a picture, speak, listen, look up today, find places, make a clip, answer instantly, remember.',
    'Before sharing: <b>key out of the browser and a spending cap set</b> first, then a friendly failure message, a phone check, made-up sample data and link sharing set on purpose.'
  ],
  chapters: [
    {
      title: 'Say what you want, watch it appear',
      idea: 'You describe the app and the tool builds it beside the chat. The result is decided by the brief, so vibe coding is not "no thinking": it moves the thinking into what you say.',
      picture: 'Briefing a decorator. "Make it nice" gets you beige. "A reading corner for two, used in the evenings, warm, with one picture of the wall I mean" gets you the room you wanted, and asking for one change at a time keeps it that way.',
      points: [
        'The models behind these tools grew in three steps: <b>understanding</b> (read and explain), <b>thinking</b> (plan and reason), <b>action</b> (edit files, run, publish). Vibe coding needs the third step.',
        '<b>Agentic AI</b> does not just chat: it browses, runs commands and edits files on its own.',
        'Anyone with a real problem can vibe-code. <b>Builders</b> (little coding experience) lean on the AI for all of it; <b>developers</b> use it to go faster and review what it wrote.',
        'The line between them is not talent: it is whether a task needs someone who can <b>read the code</b>, such as a crash that only happens when two people save at once, or directing several agents at once. Writing the brief and checking the result belong to everyone.',
        'Six ideas carry the rest: vibe coding is the way of working, agentic AI makes it possible, <b>tokens</b> are the fuel, the <b>context window</b> is the memory, <b>MCP</b> is the plug, and <b>skills and artifacts</b> are what the agent keeps.'
      ],
      steps: {
        title: 'A prompt grows into an app (the walkthrough)',
        items: [
          ['A lazy prompt', '"Build me a habit tracker" gives a generic grid of checkboxes in a colour you did not pick. The tool guessed average.'],
          ['Add role and context', 'A designer who makes simple tools for tired people; a nurse on a phone, ten seconds, end of a night shift. Big buttons, one screen, a dark theme.'],
          ['All six layers', 'Add no AI needed inside, calm with no points or badges, and a napkin sketch with the streak counter on top. Now it builds your app.'],
          ['One big ask breaks it', 'Reminders, chart, export and dark mode in one message: the streak counter stops working and nobody can say which change did it.'],
          ['Small steps', 'Undo, then one feature per message, checked each time: four working features in about the same time.'],
          ['The window fills', 'Two hours in, the dark theme comes back light. Start a fresh conversation with a short summary of the app and its decisions.'],
          ['Publish', 'The tool puts it on a web address. Every later change is a small step, checked on the live app.']
        ]
      },
      traps: [
        ['A lazy prompt is wrong.', 'It is not wrong; it just hands every decision to the tool, and the tool decides for the average person.'],
        ['A bigger context window fixes forgetting.', 'It only delays it. Lasting rules belong in a saved instruction.'],
        ['Vibe coding means no thinking.', 'The brief still decides the result.']
      ],
      terms: [
        ['vibe coding', 'describing the app you want in ordinary words and letting an AI tool write the code'],
        ['agentic AI', 'AI that takes actions: browses the web, runs commands, edits files'],
        ['coding agent', 'an AI that reads a description, writes the code and runs the tests until they pass'],
        ['orchestrate', 'direct several agents working at once, like a conductor'],
        ['developer', 'someone who can write and read code and uses AI to work faster'],
        ['builder', 'someone with little coding experience who relies on AI to make the app'],
        ['token', 'a small chunk of text, roughly a short word; the unit the AI is billed and limited in'],
        ['quota', 'how many tokens or requests you may use in a day or a minute; the fuel tank'],
        ['context window', 'the fixed amount of text the model can be handed at once'],
        ['MCP', 'Model Context Protocol: a standard plug that lets an AI tool safely reach your files, drives or code storage'],
        ['skill', 'a saved set of instructions an agent loads for one kind of task'],
        ['artifact', 'something the agent makes and keeps, such as a plan or checklist, that survives between sessions']
      ],
      remember: 'The builder is fast and never asks: the brief is the whole job.'
    },
    {
      title: 'Think: a powerful prompt, one layer at a time',
      idea: 'Decide the problem, who uses it and how it should feel before you type. Six layers leave the tool nothing to guess.',
      picture: 'Ordering a birthday cake by phone. "A cake, please" gets a plain sponge. Say who it is for, how many, chocolate, no nuts, and send a photo of the design, and you get the cake you pictured. The baker was always good; the order was the problem.',
      tables: [{
        title: 'The six layers',
        head: ['Layer', 'What it says', 'Example'],
        rows: [
          ['Role', 'who the AI should act as, which sets its priorities', '"You are a patient teacher who explains things to ten-year-olds."'],
          ['Goal', 'what the app must do, in one sentence', '"Build a quiz app that tests times tables from 2 to 12."'],
          ['Context', 'who uses it, on what, how often, and anything it must produce', '"My class of thirty uses it on tablets for ten minutes each morning."'],
          ['AI or not', 'where AI earns its place, or that none is needed', '"Use AI to read a photo of a worksheet." or "No AI needed: just store the scores."'],
          ['Vibe', 'the look and feel', '"Bright, chunky buttons in primary colours, like a toy."'],
          ['Visual', 'a sketch, mock-up, wireframe or screenshot for the layout', '"Copy the layout of the attached drawing."']
        ]
      }],
      points: [
        'Five of the six layers are a sentence or two each. The sixth is a photo, and <b>a sketch beats a paragraph about layout</b> every time.',
        'Saying "no AI needed" is still the AI layer: it stops the tool adding a chatbot nobody asked for.',
        'A thing the app must produce, and on what rhythm (a weekly email of who improved), is <b>context</b>.',
        '<b>Read the prompt back in layer order</b> before sending. The most commonly missing layers are context and the vibe; the one that ruins everything is the goal.',
        'Missing a layer does not stop the app being built. Like a parcel with no postcode, it still goes somewhere, just somewhere you did not choose: that is rework.'
      ],
      traps: [
        ['Style words are the goal.', 'Style is the vibe. Without a goal, the rest describes an app that does nothing in particular.'],
        ['The tool will ask if something is missing.', 'It never asks. It picks the default.']
      ],
      terms: [
        ['role', 'who the AI should act as, which sets its priorities'],
        ['goal', 'what the app must do, in one sentence'],
        ['context', 'how and how often it will be used, and anything it must produce'],
        ['visual', 'a sketch, mock-up or screenshot attached for the layout'],
        ['lazy prompt', 'a one-line wish that leaves every decision to the tool'],
        ['powerful prompt', 'a prompt with all six layers'],
        ['mock-up', 'a rough picture of what a screen should look like'],
        ['wireframe', 'a bare outline of a screen: boxes where things will go'],
        ['default', 'what the tool picks when you do not say'],
        ['rework', 'doing work again because the first version missed the point'],
        ['skeuomorphic', 'a style where buttons and cards look like real objects, with depth and texture']
      ],
      remember: 'Role, goal, context, AI or not, vibe, visual: read it back before you send.'
    },
    {
      title: 'Pick a tool: three starting points',
      idea: 'Start from what you have in your hand. A picture of a screen, an idea to see fast, or a real engineering task in a folder of code each has its own tool.',
      picture: 'A sketchbook, a ready-meal kit and a full kitchen. Which you reach for depends on whether you have a picture to copy, an appetite to fill fast, or a recipe with twenty steps.',
      tables: [{
        title: 'Google’s three tools',
        head: ['Tool', 'Start with', 'Suits', 'How you work', 'Best at'],
        rows: [
          ['Stitch', 'a wireframe, screenshot or design prompt', 'designers and product builders', 'a visual canvas of screens and parts', 'several linked screens at once, exportable to Figma'],
          ['AI Studio', 'an idea you want to see, fast', 'beginners; no coding needed', 'no code or low code: one prompt, live preview', 'a working app from one prompt, deployed in one click'],
          ['Antigravity', 'an engineering task or mission', 'beginners to advanced', 'agent-first: you direct agents that work on their own', 'mission control for agents across the editor, terminal and browser']
        ]
      }],
      points: [
        'Many projects pass through <b>all three in that order</b>: screens designed in Stitch, an app tried in AI Studio, then a real project in git opened in Antigravity.',
        'Once there is a folder of code with history, or a change touches many files and needs tests run in the terminal, it is Antigravity’s job.',
        'Nobody is better; each is best at one thing.'
      ],
      traps: [
        ['Pick the most powerful tool for everything.', 'A quick quiz for a book club is fastest in AI Studio; a napkin sketch to five screens is Stitch.']
      ],
      terms: [
        ['Stitch', 'Google’s tool for turning sketches, screenshots or descriptions into designed screens'],
        ['AI Studio', 'Google’s web tool where one prompt becomes a working app with a live preview'],
        ['Antigravity', 'Google’s downloadable coding tool where you direct agents that edit files, run commands and use a browser'],
        ['Figma', 'a popular design tool for drawing screens'],
        ['low code', 'mostly configuring, a little typing'],
        ['agent-first', 'you give agents a goal and they plan and act on their own'],
        ['IDE', 'integrated development environment: the program developers write code in'],
        ['terminal', 'the text window where commands are typed'],
        ['git', 'the tool that records every change to code so you can go back'],
        ['repository', 'a folder of code with its full history, usually kept on GitHub'],
        ['refactor', 'reorganise code without changing what it does'],
        ['prototype', 'a quick first version to try an idea'],
        ['codebase', 'all the code files of one project'],
        ['hand-off', 'moving the work from one tool to the next']
      ],
      remember: 'A picture goes to Stitch, an idea to AI Studio, a codebase to Antigravity.'
    },
    {
      title: 'Build: change it in small steps, and keep the rules',
      idea: 'The tool is fast, so there is no prize for asking for everything at once. Ask for one specific thing, look, then ask for the next.',
      picture: 'Asking a decorator to "freshen up the house" against "paint the hall ceiling white". The first gets you a repainted kitchen you liked as it was, and a bigger bill.',
      tables: [{
        title: 'The build workspace, six places',
        head: ['Place', 'What it is for'],
        rows: [
          ['A · prompt and history', 'what you asked, and the files changed for each request (the action history)'],
          ['B · preview', 'the app running as a visitor would see it'],
          ['C · code', 'the raw files the AI wrote, such as the CSS that sets the colours'],
          ['D · toolbar and suggestions', 'where you type or speak, with suggestion chips for what to add next'],
          ['E · annotate', 'draw on the preview to point at what to change'],
          ['F · share and publish', 'hand someone the project, or put it live at a web address']
        ]
      }, {
        title: 'Specific against vague: the same four changes to an arcade game',
        head: ['', 'Specific asks', 'Vague asks'],
        rows: [
          ['Example', '"Add a power-up that doubles the fire rate for five seconds."', '"Make the game more fun."'],
          ['Tokens used', 'about 41k', 'about 123k'],
          ['File edits', '6', '15'],
          ['Things broken', '0', '4 (music restarts, unreadable score, made-up leaderboard, fire key moved)']
        ]
      }],
      points: [
        'One change per message, <b>named precisely</b>. Point at visual changes with the annotate pen.',
        'Read the <b>action history</b> after each request: a file you did not expect is a regression waiting to be found.',
        'A context window is like a whiteboard of fixed size in a long meeting: new notes go on the right and the oldest are wiped from the left, so the <b>rule written first is the first to go</b>.',
        'Rules that must hold for the whole project belong in a <b>saved instruction</b> the tool reads every turn: a skill, a rules file or an artifact. Restating them also works, if you remember.'
      ],
      traps: [
        ['Ask for four features at once to save time.', 'Four small steps take about as long and leave four working features instead of a mystery.'],
        ['The tool ignored my rule on purpose.', 'The message holding it slid out of the context window.']
      ],
      terms: [
        ['workspace', 'the screen where you chat, preview and publish'],
        ['preview', 'the app running live beside the chat'],
        ['action history', 'the list under your prompt of which files the AI changed for each request'],
        ['code view', 'the raw files the AI wrote'],
        ['suggestion chips', 'buttons offering ideas for what to add next'],
        ['annotate', 'draw or point on the preview to show what to change'],
        ['regression', 'something that used to work and stopped after a change'],
        ['request', 'one message asking the AI for a change'],
        ['turn', 'one message, from you or from the AI'],
        ['rule', 'an instruction that should hold for the whole project'],
        ['saved instruction', 'a rule stored outside the chat, read on every turn'],
        ['small steps', 'one change at a time, each checked before the next'],
        ['React', 'a popular toolkit for building web pages from reusable parts'],
        ['TypeScript', 'JavaScript with labels on every value, so mistakes show earlier'],
        ['CSS', 'the language that sets colours, fonts and layout on a web page']
      ],
      remember: 'One precise change, check the preview and the history, then the next.'
    },
    {
      title: 'Add AI: pick the feature by the verb',
      idea: 'Each AI feature does one job. Add the one the app’s promise depends on, get it working, then add the next.',
      picture: 'Fitting out a new shop: a till, a camera, a speaker, a map on the wall. Each does one job. Buy the speaker when you need announcements, not because the catalogue had it.',
      tables: [{
        title: 'Find the verb',
        head: ['If the app must…', 'Feature', 'Example'],
        rows: [
          ['read a picture', 'Image analysis', 'fill in a receipt’s amounts; pull numbers from a photographed chart'],
          ['change a picture', 'Image editing', 'remove a bin from a holiday photo'],
          ['speak', 'Speech generation', 'read the day’s plan aloud while driving'],
          ['listen', 'Transcription', 'meeting voice notes into minutes; live captions on a call'],
          ['know today’s facts', 'Search grounding', 'a study buddy that discusses this week’s news'],
          ['know places', 'Maps grounding', 'vegetarian restaurants open now within a ten-minute walk'],
          ['make a clip', 'Video generation', 'a product description into a short advert'],
          ['answer instantly', 'Fast responses', 'auto-complete as the user types'],
          ['remember', 'Chatbot memory', 'a helper that recalls what was said five messages ago'],
          ['handle plain text', 'The language model alone', 'sort a hundred comments into praise, complaints and questions']
        ]
      }],
      points: [
        'Every starter app has a <b>promise</b> that one feature must keep: a game with a talking announcer needs speech generation; a currency converter with today’s rates needs search grounding; a countdown with directions needs maps grounding.',
        'Each extra feature is another thing to test and pay for. <b>Two toppings that suit the base beat seven that fight each other.</b>',
        'More than three features at once: start with one, get it working, then add the next.',
        'Without search grounding a model only knows what it learned during training, which is always out of date.'
      ],
      traps: [
        ['Image analysis can change the photo.', 'It reads a picture. Changing one is image editing.'],
        ['Speech generation and transcription are the same.', 'One speaks, the other listens.']
      ],
      terms: [
        ['image analysis', 'the AI reading a picture: text on a receipt, items on a menu, numbers on a graph'],
        ['image editing', 'the AI changing a photo when you describe the change'],
        ['speech generation', 'turning text into a natural voice; text-to-speech'],
        ['transcription', 'turning speech into written text'],
        ['search grounding', 'the AI looking up current web information before it answers'],
        ['maps grounding', 'the AI using real map data: places, opening hours, routes'],
        ['video generation', 'making a short clip from a script or description'],
        ['fast responses', 'a small, quick model for instant replies and auto-complete'],
        ['chatbot memory', 'a conversation that remembers what was said earlier'],
        ['language model', 'the AI that reads and writes text; Gemini is Google’s'],
        ['latency', 'the wait between asking and getting an answer'],
        ['starter app', 'a simple app idea you can build in about fifteen minutes and grow from']
      ],
      remember: 'Find the verb, add the one feature the promise needs, then grow.'
    },
    {
      title: 'Ship it: online, safely',
      idea: 'Publishing is one click; sharing safely takes a two-minute check. The two checks that cost money come first.',
      picture: 'A pilot’s walk round the plane before take-off. It takes two minutes and nobody skips it, because the problems it finds cannot be fixed in the air.',
      tables: [{
        title: 'Three ways to put it online',
        head: ['Way', 'What it is', 'Limits'],
        rows: [
          ['Starter tier', 'publish straight from the build tool; each app becomes one Cloud Run service with a web address', 'no cloud project or billing needed, but only a couple of apps (two), in a single region you do not choose'],
          ['Standard deployment', 'link your own Google Cloud project with billing on, then publish as before', 'needed for a third app, a chosen region, or anything for a team or company'],
          ['Export', 'copy the code to GitHub, or to Firebase for hosting', 'the project outlives the tool, can be reviewed and handed to a developer']
        ]
      }],
      steps: {
        title: 'The pre-flight check before a stranger gets the link',
        items: [
          ['API key out of the browser code (costs money)', 'Anyone can view the page code, copy the key and spend on your account. Keep keys server side or let the platform hold them.'],
          ['Spending cap or daily quota set (costs money)', 'A popular link or a bot can run up a bill overnight. A cap turns a surprise invoice into "try again tomorrow".'],
          ['A friendly message when the AI fails', 'Otherwise visitors see a blank screen or raw error text and assume it is broken.'],
          ['Tried on a phone', 'Most people open a shared link on a phone.'],
          ['Sample data made up', 'Real names, emails or photos in a demo are personal data shown to strangers.'],
          ['Link sharing set on purpose', '"Anyone with the link" travels further than you think; "only people I invite" may lock out the person you meant.']
        ]
      },
      numbers: [
        ['~15 min', 'from an idea to a working preview'],
        ['2', 'apps on the starter tier'],
        ['1', 'region on the starter tier, not chosen by you'],
        ['6', 'pre-flight checks; the first 2 cost money if skipped']
      ],
      traps: [
        ['The key is safe because the code is mine.', 'Front-end code runs in the visitor’s browser, where anyone can read it.'],
        ['A team app can stay on the starter tier.', 'It belongs in the team’s own project, under their permissions and bill.']
      ],
      terms: [
        ['publish', 'putting the app on a web address so others can open it'],
        ['Cloud Run', 'Google Cloud’s service that runs an app and gives it a web address'],
        ['starter tier', 'publish a few apps in one region with no cloud project or billing'],
        ['standard deployment', 'publishing into your own Google Cloud project with billing on'],
        ['Google Cloud project', 'your own container for cloud resources, with its own permissions and bill'],
        ['billing account', 'the card or invoice account a cloud project charges to'],
        ['region', 'the part of the world where the app’s servers sit'],
        ['export', 'copy the project’s code out of the tool'],
        ['Firebase', 'Google’s platform for hosting apps with ready-made sign-in and databases'],
        ['API key', 'a secret that lets an app use a paid service; anyone holding it can spend on your account'],
        ['front end', 'the part of an app that runs in the visitor’s browser'],
        ['server side', 'the part that runs on the server, out of sight'],
        ['spending cap', 'a limit on how much the app may use or spend in a day'],
        ['personal data', 'anything that identifies a real person'],
        ['link sharing', 'who can open the link']
      ],
      remember: 'Key hidden and a cap set before anything else, then the other four checks.'
    }
  ],
  check: [
    ['What is vibe coding, in one sentence?', 'Describing an app’s goal and feel in ordinary words to an agentic tool that writes the code and shows a live preview. You direct; it implements. The brief still decides the result.'],
    ['Why did the tool build the wrong thing?', 'The prompt left it guessing. Add the missing layers: role, goal, context, AI or not, the vibe, and a visual. Read the prompt back before sending.'],
    ['Name the six layers of a powerful prompt.', 'Role, goal, context, AI or not, the vibe, a visual.'],
    ['Stitch, AI Studio or Antigravity?', 'Start from what you hold: a picture of a screen to Stitch, an idea to AI Studio, a task in an existing codebase to Antigravity. Many projects move through all three in that order.'],
    ['The tool keeps changing things you did not ask for. What do you do?', 'One specific change at a time, point with the annotate pen for visual changes, and check the action history for unexpected files.'],
    ['It forgot the style you asked for at the start. Why, and what fixes it?', 'The first message slid out of the context window. Put lasting rules in a saved instruction (a skill, a rules file or an artifact), or restate them.'],
    ['What is a token, and why care?', 'A small chunk of text, roughly a short word. Models read, write, bill and limit in tokens; long chats and big files use them up, and the daily quota is the fuel tank.'],
    ['What is MCP for?', 'A standard plug that lets an AI tool safely reach your files, Drive or GitHub code, instead of pasting them into every chat.'],
    ['The app must talk about today’s news. Which feature?', 'Search grounding: the model looks up current information before it answers.'],
    ['Read the receipt in this photo, or remove the bin from it?', 'Reading is image analysis; changing the photo is image editing.'],
    ['How do you publish your first app without billing?', 'The starter tier publishes from the build tool to Cloud Run with no cloud project or billing, limited to a couple of apps in one region. Beyond that, a standard deployment into your own project.'],
    ['How do you keep the code?', 'Export it to GitHub, or to Firebase for hosting, so the project outlives the tool and can be handed to a developer.'],
    ['Is it safe to share the link yet?', 'Not until the API key is out of the browser code and a spending cap is set. Then check the failure message, a phone screen, made-up sample data and who the link is shared with.'],
    ['Who is vibe coding for?', 'Anyone with a real problem. Builders lean on the AI for all of it; developers use it to go faster and review it. The difference shows when something breaks: who can read the code.'],
    ['What changed that made vibe coding possible?', 'Models moved from understanding, to thinking, to acting. Agentic AI browses, runs commands and edits files on its own.']
  ]
};
