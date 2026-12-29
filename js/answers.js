// Everything the guide can say. Nothing here is generated: each answer was written from Aarav's resume and project pages.
// A step is [what to point at, what to say]. An answer has the phrases that find it, its steps, and what to offer next.
window.Answers = (() => {
  const say = '#top .say', reach = '#contact .mail', skill = (n) => `.skills li:nth-child(${n})`, cert = (n) => `.certs li:nth-child(${n})`, fact = (n) => `.facts > div:nth-child(${n})`;

  /* ---------- the six projects ---------- */
  const projects = {
    regen: {
      name: 'RE-Gen Core', keys: ['re gen core', 're gen', 'regen', 'regen core', 'research paper', 'paper generator', 'citations', 'chunker'], id: '#regen',
      line: 'RE-Gen Core writes research paper drafts that cite only the files you gave it.',
      what: 'RE-Gen Core turns PDFs, notes and Word files into a research paper draft. The reference list contains only files you uploaded, because the code writes that list and the model cannot add to it.',
      how: 'It cuts files into passages of about 900 characters and stores them in ChromaDB. Each section of the paper runs its own search, gets the six closest passages, and is written from those.',
      stack: 'It is built with Python, Streamlit, ChromaDB and Sentence Transformers, with Groq running the writing model.',
      hard: 'The interesting challenge was trust, because language models like to invent references. Here a citation can only be created by handing the model a real passage, and thin sections are flagged before export.',
      limit: 'It is focused on one job: a draft in Word whose sources you can check. The splitter and the citation counter are small, separate functions, ready for their first automated tests. Page numbers beside each citation come next.',
      next: 'Next comes a set of thirty questions with known answers, to measure how often the right passage is found. Then the settings can be tuned by evidence.',
      deep: [['.flow', 'how'], ['#why-the-references-can-be-trusted', 'hard'], ['#where-it-stands-and-what-comes-next h3', 'limit']]
    },
    conflux: {
      name: 'Agent Conflux', keys: ['agent conflux', 'conflux', 'email agent', 'ai agent project', 'assistant project'], id: '#conflux',
      line: 'Agent Conflux is an assistant that can draft an email but can never send one by itself.',
      what: 'Agent Conflux is an assistant that reads your files, does exact maths and searches the web. It can draft an email or a phone call, but only a person can send it.',
      how: 'Gemini picks a tool, the server runs it and returns the result, for five rounds at most. An email or a call is saved as a draft, waits for your click, and expires after ten minutes.',
      stack: 'It is built with Python, FastAPI, Gemini function calling, ChromaDB and SQLite.',
      hard: 'The interesting challenge was the double click, which could send an email twice. So the check and the change happen in one database update. The first click changes one row and sends. The second changes nothing and is refused.',
      limit: 'It is a personal assistant by design, built for one owner. The data is already separated by owner, so more users can be added. The confirm step comes first in line for automated tests.',
      next: 'Next comes a test set for behaviour, with hidden instructions, wrong names and questions that have no answer. It should prove that nothing is ever sent without a click.',
      deep: [['.flow', 'how'], ['#why-a-double-click-cannot-send-twice', 'hard'], ['#where-it-stands-and-what-comes-next h3', 'limit']]
    },
    wayfarer: {
      name: 'Wayfarer', keys: ['wayfarer', 'errand', 'errands', 'route planner', 'errand planner', 'or tools', 'route optimization'], id: '#wayfarer',
      line: 'Wayfarer puts your errands in an order that reaches every place while it is open.',
      what: 'Wayfarer plans a day of errands. You type: bank before 2, medicines, parcel. It finds real places nearby and gives you an order that reaches each one while it is open.',
      how: 'Gemini only turns your sentence into a list. The order comes from Google OR-Tools, which treats the day as vehicle routing with time windows, and gets two seconds to solve it.',
      stack: 'It is built with Python, FastAPI, Google OR-Tools, Leaflet and Gemini, with place data from OpenStreetMap.',
      hard: 'Many shops on the map list no opening hours. Guessing would fail exactly when it hurts. So unknown hours stay marked as unknown, and any errand left out comes with a reason.',
      limit: 'It plans with open map data and typical travel times, so it runs without a paid maps account. When something is uncertain it says so, and it plans again from where you stand if the day changes.',
      next: 'Next, the plan should show how sure it is about each stop, and keep learned visit times in a real database.',
      deep: [['.flow', 'how'], ['#being-honest-about-uncertain-data', 'hard'], ['#where-it-stands-and-what-comes-next h3', 'limit']]
    },
    'real-guard': {
      name: 'Real Guard', keys: ['real guard', 'realguard', 'personal data', 'privacy project', 'policy engine', 'data privacy'], id: '#real-guard',
      line: 'Real Guard checks every piece of personal data before a recommender may see it.',
      what: 'Real Guard is a checkpoint between an app and its recommender. Every piece of personal data is allowed, made less precise, hidden or blocked before anything can learn from it.',
      how: 'Each field gets a category, the region picks the policy, and a table of rules decides. If there is no rule, the answer is block. 28 automated tests hold those promises in place.',
      stack: 'It is built with Python and a policy engine made of plain rules. OpenRouter is used only to draft new rules.',
      hard: 'The key decision was who judges each field. A privacy control must give the same answer every time and point to its rule. So the guard is plain code, and a person approves any rule the model drafts.',
      limit: 'It is a working prototype, made safely on invented people. The regional rules show how strictness can change from place to place, and a legal review would turn them into real policy.',
      next: 'Next, the guard would become its own service. Then it would be attacked on purpose, to see how many people can still be identified.',
      deep: [['.flow', 'how'], ['#why-the-guard-is-not-an-ai', 'hard'], ['#where-it-stands-and-what-comes-next h3', 'limit']]
    },
    'bio-sentinelx': {
      name: 'Bio-SentinelX', keys: ['bio sentinelx', 'bio sentinel', 'biosentinel', 'sentinelx', 'sentinel', 'outbreak', 'flood', 'health project', 'disease'], id: '#bio-sentinelx',
      line: 'Bio-SentinelX reads weather, floods and illness together to raise an early warning.',
      what: 'Bio-SentinelX reads weather, flood signals and illness reports together. It gives a personal risk report, a flood estimate, and an early warning when cases climb.',
      how: 'The outbreak rule compares this week with recent weeks, using average and spread. The flood service combines random forest, XGBoost and LightGBM, and a small model on top learns how much to trust each.',
      stack: 'It is built with React, TypeScript, FastAPI, scikit-learn, XGBoost, LightGBM and Gemini.',
      hard: 'Aarav checked the outbreak rule by hand and caught something no error message would show: the current week was counted in its own average. Leaving it out made the alarm work as intended.',
      limit: 'It is a research prototype, and the whole pipeline works from end to end. Its flood labels are partly made by formulas, so verified records are the next upgrade. Medical and safety decisions stay with the experts.',
      next: 'Real labels come first, such as drainage complaints and satellite images of past floods. Then training on some years and testing on later ones.',
      deep: [['.flow', 'how'], ['#the-outbreak-rule', 'hard'], ['#what-i-would-do-next', 'limit']]
    },
    berrybox: {
      name: 'BerryBox', keys: ['berrybox', 'berry box', 'berry', 'photo gallery', 'gallery', 'cloud project'], id: '#berrybox',
      line: 'BerryBox is a photo gallery that works today, with its AWS side designed route by route.',
      what: 'BerryBox is a photo gallery that works today without a server. You can upload, search, favourite, download and delete pictures.',
      how: 'The finished gallery keeps pictures in the browser. The planned cloud side uses Cognito for sign-in, S3 for photos, Lambda for resizing and a database for the details.',
      stack: 'It is built with plain HTML, CSS and JavaScript. The planned cloud side is on AWS.',
      hard: 'The discipline was to finish the screens first, then write down exactly what the cloud must provide. That showed early that originals needed their own download route, with the storage still closed.',
      limit: 'The gallery works today, and the AWS side is fully designed, route by route. Building it is the next stage, and each piece can be added and tested alone.',
      next: 'Sign-in comes first, then uploads, the resize function and the database, each one tested alone.',
      deep: [['.flow', 'how'], ['#the-contract', 'hard'], ['#what-gets-built-next p:last-of-type', 'limit']]
    }
  };
  const P = Object.keys(projects), at = (id, part) => `${projects[id].id} ${part}`;
  // Asked about one side of a project: "what are the limits of Wayfarer?"
  const sides = {
    stack: { q: 'What is it built with?', keys: ['tech stack', 'stack', 'built with', 'build with', 'made with', 'which technologies', 'technologies used', 'tools used', 'libraries', 'framework used', 'what tech'] },
    how: { q: 'How does it work?', keys: ['how does it work', 'how it works', 'how does', 'architecture', 'pipeline', 'under the hood', 'technical', 'explain in detail', 'work internally', 'algorithm'] },
    hard: { q: 'What was the key challenge?', keys: ['hardest part', 'hard part', 'was hard', 'difficult', 'challenge', 'challenges', 'problem faced', 'problems faced', 'bug', 'tricky'] },
    limit: { q: 'What is its scope?', keys: ['its limits', 'limit', 'limits', 'limitation', 'limitations', 'cannot do', 'drawback', 'drawbacks', 'missing', 'shortcoming', 'downside'] },
    next: { q: 'What comes next?', keys: ['what is next', 'comes next', 'next step', 'next steps', 'improve', 'improvement', 'improvements', 'future work', 'would you change', 'do differently', 'roadmap'] }
  };

  /* ---------- everything else ---------- */
  const list = [
    { id: 'hello', q: 'Who are you?', keys: ['hi', 'hello', 'hey', 'namaste', 'who are you', 'your name', 'what are you', 'jarvis', 'jarvis 2 1', 'who made you', 'good morning', 'good evening'],
      steps: [[null, 'I am Jarvis 2.1. Aarav made me. Ask me anything about Aarav, and I will walk you to the answer.']], more: ['about', 'projects', 'hire'] },
    { id: 'about', q: 'Tell me about Aarav', keys: ['about yourself', 'about aarav', 'describe yourself', 'describe aarav', 'introduce yourself', 'introduction', 'who is aarav', 'who is he', 'who is she', 'about him', 'about himself', 'about you', 'about me', 'about myself', 'walk me through your resume', 'background', 'summary', 'overview', 'bio of', 'profile'], broad: 1,
      steps: [[say, 'This is Aarav Garg, an AI engineer and final-year Computer Science student at VIT Vellore, with a CGPA of 8.45.'], [say, 'Aarav builds AI that shows its sources, asks before it acts and explains its plan. The goal now is a full-time AI engineering job.']], more: ['projects', 'skills', 'hire'] },
    { id: 'projects', q: 'Explain the projects', keys: ['projects', 'project', 'your work', 'his work', 'portfolio', 'all projects', 'six projects', 'what have you built', 'what has he built', 'built', 'show me the work', 'what did you make'], broad: 1,
      steps: [...P.map((p) => [at(p, '.say'), projects[p].line]), [cert(1), 'The certificates behind this work include AWS Cloud Practitioner and Oracle Generative AI Professional.']], more: ['best', 'conflux', 'regen'] },
    { id: 'best', q: 'Which project is best?', keys: ['best project', 'favourite project', 'favorite project', 'proudest', 'proud of', 'main project', 'most important project', 'strongest project', 'one project', 'greatest achievement', 'biggest achievement', 'achievement', 'accomplishment'],
      steps: [[at('conflux', '.say'), 'If you have time for one, I would show you Agent Conflux. ' + projects.conflux.what], [at('conflux', '.more'), projects.conflux.hard]], more: ['conflux:limit', 'conflux:next', 'projects'] },
    { id: 'hire', q: 'Why should we hire Aarav?', keys: ['why should we hire', 'why should i hire', 'should i hire', 'why hire', 'hire you', 'hire aarav', 'hire him', 'hire her', 'why aarav', 'why you', 'why do we hire', 'right fit', 'good fit', 'what makes you different', 'stand out', 'unique', 'what can you bring', 'what do you bring', 'value', 'convince me', 'recruit', 'select you'],
      steps: [[at('conflux', '.say'), 'First, Aarav builds AI you can trust. This agent can draft an email, but only a person can send it.'], [at('wayfarer', '.more'), 'Second, Aarav picks the right tool. Here a language model reads the request, and a proper solver does the planning.'], [skill(5), 'Third, Aarav builds the whole thing: the model work, the backend and the interface.'], [reach, 'And you can check every claim, because the code is public. The next step is one email.']], more: ['strengths', 'weakness', 'contact'] },
    { id: 'strengths', q: 'What are the strengths?', keys: ['strength', 'strengths', 'strong points', 'good at', 'best quality', 'qualities', 'strongest skill', 'superpower', 'what are you good at'],
      steps: [[at('real-guard', '.more'), 'One strength is careful engineering. Real Guard blocks anything it has no rule for, and 28 automated tests hold it to that.'], [at('bio-sentinelx', '.say'), 'Another is checking results. In Bio-SentinelX, Aarav tested the outbreak rule by hand, improved it, and shared the reasoning in public.'], ['#posters .huge', 'The third is a design eye. Aarav made more than 20 pieces for a university festival, so the tools also look clear and are easy to use.']], more: ['weakness', 'failure', 'hire'] },
    { id: 'weakness', q: 'What is a weakness?', keys: ['weakness', 'weaknesses', 'weak point', 'weak points', 'bad at', 'area of improvement', 'areas of improvement', 'improve yourself', 'improve on', 'shortcomings of aarav', 'not good at', 'negative'],
      steps: [[at('regen', '.spec'), 'Aarav likes to get the core idea right first, so in some early versions the automated tests came later in the plan.'], [at('wayfarer', '.spec'), 'That focus is now balanced by a clear standard. Wayfarer runs 13 tests whenever the code changes, and Real Guard has 28. RE-Gen Core and Agent Conflux have their first tests planned.'], [at('bio-sentinelx', '.spec'), 'The next thing to grow into is scale. The projects are working prototypes with a written path to more users, and a full-time team is the right place to take that step.']], more: ['strengths', 'failure', 'testing'] },
    { id: 'failure', q: 'Tell me about a mistake', keys: ['failure', 'failed', 'mistake', 'mistakes', 'went wrong', 'biggest bug', 'a time you failed', 'learned from', 'regret', 'wrong'],
      steps: [[at('bio-sentinelx', '.say'), 'A useful lesson came from Bio-SentinelX. The first outbreak rule ran without any error, but Aarav wanted proof, and did the sum by hand.'], [at('bio-sentinelx', '.more'), 'That showed the week being tested was part of its own average, so no alert could fire. Aarav corrected it and kept both versions on the page. The habit that stayed: check the result, even when the code runs.']], more: ['weakness', 'challenge', 'open:bio-sentinelx'] },
    { id: 'challenge', q: 'What was the hardest problem?', keys: ['hardest problem', 'hardest challenge', 'biggest challenge', 'difficult problem', 'challenging', 'tough problem', 'hardest', 'toughest', 'problem solving', 'problem you solved', 'solve a problem'],
      steps: [[at('conflux', '.say'), 'Giving a language model real tools without giving it the last word. ' + projects.conflux.hard]], more: ['failure', 'best', 'open:conflux'] },
    { id: 'skills', q: 'What are the skills?', keys: ['skill', 'skills', 'technical skills', 'what can you do', 'what can he do', 'technologies', 'expertise', 'what do you know', 'tech skills', 'competencies', 'abilities', 'programming languages', 'languages', 'coding languages'], broad: 1,
      steps: [[skill(1), 'Retrieval first: ChromaDB, embeddings, and a separate search for each section. Proved in RE-Gen Core and Agent Conflux.'], [skill(2), 'Then agents: Gemini function calling, tool registries, and gates that wait for a person.'], [skill(4), 'Machine learning with scikit-learn, XGBoost and LightGBM, and route planning with Google OR-Tools.'], [skill(5), 'For the backend: Python, FastAPI, Node.js, SQLite and MySQL. The resume also lists Java, C and C++, JavaScript, TypeScript and SQL.'], [skill(6), 'And cloud: AWS, Oracle Cloud and Docker, backed by certificates.']], more: ['certs', 'projects', 'coding'] },
    { id: 'certs', q: 'Which certificates?', keys: ['certificate', 'certificates', 'certification', 'certifications', 'certified', 'courses', 'credentials', 'badges'], broad: 1,
      steps: [[cert(1), 'The newest certificate is AWS Certified Cloud Practitioner, from August 2026.'], [cert(2), 'Two are from Oracle: Generative AI Professional, and AI Foundations Associate.'], [cert(4), 'HackerRank SQL, Google Cloud Compute, data structures in C++, Figma and MongoDB cover the tools around the AI work.']], more: ['skills', 'cloud', 'education'] },
    { id: 'experience', q: 'What work experience?', keys: ['experience', 'work experience', 'internship', 'internships', 'worked', 'job history', 'previous job', 'company', 'wivme', 'startup', 'employment', 'professional experience'], broad: 1,
      steps: [['#wivme .huge', 'From September to December 2025, Aarav was a remote Frontend Collaborator at Wivme AI, a startup. The work was Figma flows for mobile and web, then turning approved screens into code.'], ['#posters .huge', 'From December 2025 to March 2026, Aarav was Design and Print Coordinator for Riviera ’26, VIT’s cultural festival, and delivered more than 20 pieces on tight deadlines.']], more: ['teamwork', 'projects', 'education'] },
    { id: 'education', q: 'What about education?', keys: ['education', 'degree', 'college', 'university', 'study', 'studying', 'vit', 'vellore', 'cgpa', 'gpa', 'grades', 'marks', 'graduate', 'graduation', 'graduating', 'btech', 'b tech', 'qualification', 'school', 'academic', 'final year'], broad: 1,
      steps: [[fact(1), 'Aarav is studying for a B.Tech in Computer Science and Engineering at VIT Vellore, from 2023 to 2027.'], [fact(2), 'The CGPA is 8.45 out of 10.']], more: ['certs', 'coding', 'available'] },
    { id: 'coding', q: 'How much coding practice?', keys: ['leetcode', 'leetcode problems', 'problems have you solved', 'how many problems', 'hackerrank', 'dsa', 'data structures', 'algorithms', 'competitive programming', 'coding practice', 'coding profile', 'problems solved'],
      steps: [[fact(3), 'Aarav has solved 75 LeetCode problems as of December 2026, mostly in Java and MySQL.'], [cert(6), 'There is also a certificate for data structures and algorithms in C++, and one from HackerRank for SQL.']], more: ['skills', 'certs', 'contact'] },
    { id: 'teamwork', q: 'How is Aarav in a team?', keys: ['team', 'teamwork', 'team player', 'collaborate', 'collaboration', 'work with others', 'communication', 'agile', 'colleagues', 'people skills', 'soft skills'],
      steps: [['.wv-team h3', 'At Wivme AI, Aarav worked with developers and product managers, taking screens from Figma to working frontend code.'], ['#posters .does', 'For Riviera ’26, Aarav coordinated the festival’s design and print work across teams.']], more: ['pressure', 'leadership', 'experience'] },
    { id: 'pressure', q: 'Can Aarav handle deadlines?', keys: ['pressure', 'deadline', 'deadlines', 'stress', 'time management', 'multitask', 'prioritize', 'prioritise', 'workload', 'under pressure'],
      steps: [['#posters .does', 'More than 20 posters and print pieces for Riviera ’26 went out on tight festival deadlines.']], more: ['teamwork', 'leadership', 'strengths'] },
    { id: 'leadership', q: 'Any leadership experience?', keys: ['leadership', 'lead', 'leader', 'led a team', 'coordinator', 'managed', 'initiative', 'ownership', 'responsibility'],
      steps: [['#posters .huge', 'As Design and Print Coordinator for Riviera ’26, Aarav coordinated the design and print work between teams.'], ['#work .scene .say', 'And the projects show ownership. Each one goes from the idea to code you can read, with a clear plan for what comes next.']], more: ['teamwork', 'pressure', 'projects'] },
    { id: 'future', q: 'Where in five years?', keys: ['five years', '5 years', 'ten years', 'career goal', 'career goals', 'future', 'goal', 'goals', 'ambition', 'long term', 'see yourself', 'aspiration', 'plans'],
      steps: [[say, 'The direction is AI engineering with cloud underneath: assistants and retrieval systems that people can check and trust.'], [at('berrybox', '.spec'), 'The near steps are already written down. One is building the AWS side of BerryBox. For the longer story, ask Aarav in person.']], more: ['whyai', 'hire', 'contact'] },
    { id: 'whyai', q: 'Why AI engineering?', keys: ['why ai', 'why this role', 'why artificial intelligence', 'motivation', 'motivates', 'passion', 'passionate', 'interested in ai', 'why this job', 'why this field', 'what drives'],
      steps: [[at('conflux', '.say'), 'Look at what the projects share. Each asks how AI can be useful and still be checked by a person.'], [at('real-guard', '.say'), 'That question runs from a paper writer that cannot invent sources to a guard that protects personal data. It is the work Aarav wants to do full-time.']], more: ['projects', 'future', 'hire'] },
    { id: 'why-us', q: 'Why join our company?', keys: ['why our company', 'why us', 'why do you want to work', 'why join', 'work here', 'know about our company', 'why this company'],
      steps: [[reach, 'That depends on your team, so Aarav would love to hear about it. What Aarav looks for is AI engineering work where results are checked. One email starts the conversation.']], more: ['whyai', 'hire', 'contact'] },
    { id: 'available', q: 'Is Aarav available?', keys: ['available', 'availability', 'when can you start', 'when can he start', 'start date', 'joining date', 'join', 'looking for', 'open to work', 'full time', 'fulltime', 'job type', 'which role', 'what role', 'notice period'],
      steps: [['#contact .q', 'Yes. Aarav is looking for a full-time AI engineering job. The degree finishes in 2027, so please ask Aarav directly about exact dates.']], more: ['contact', 'education', 'hire'] },
    { id: 'contact', q: 'How do I contact Aarav?', keys: ['contact', 'email', 'mail', 'phone', 'phone number', 'reach', 'get in touch', 'linkedin', 'github', 'social', 'message aarav', 'talk to aarav', 'interview aarav', 'schedule', 'call aarav'], broad: 1,
      steps: [[reach, 'The fastest way is email. The address is right here.'], ['#contact .out', 'LinkedIn, GitHub and the resume are just below it. Thank you for visiting!']], more: ['resume', 'available', 'hire'] },
    { id: 'resume', q: 'Can I see the resume?', keys: ['resume', 'cv', 'curriculum vitae', 'download resume', 'pdf'],
      steps: [['#top .btns', 'The resume is one click away. Press the button marked Resume, and the PDF opens.']], more: ['about', 'experience', 'contact'] },
    { id: 'hobbies', q: 'What about hobbies?', keys: ['hobby', 'hobbies', 'free time', 'interests', 'fun', 'outside work', 'spare time', 'chess', 'running', 'marathon', 'sketch', 'sketching', 'sport', 'sports', 'like to do'],
      steps: [['#off .off', 'Away from the screen, Aarav runs, plays chess and sketches. Scroll here and a pawn turns into a king.'], [fact(4), 'Aarav has also taken part in marathons.']], more: ['design', 'about', 'strengths'] },
    { id: 'design', q: 'Does Aarav design too?', keys: ['design', 'designer', 'poster', 'posters', 'figma', 'ui', 'ux', 'ui ux', 'graphic', 'creative', 'riviera'],
      steps: [['#posters .huge', 'Yes. Aarav made more than 20 digital and print pieces for Riviera ’26.'], ['#wivme .huge', 'And at Wivme AI, Aarav designed app screens in Figma that became real frontend code.']], more: ['skills', 'experience', 'hobbies'] },
    { id: 'testing', q: 'How does Aarav test?', keys: ['test', 'tests', 'testing', 'unit test', 'unit tests', 'pytest', 'quality', 'code quality', 'ci cd', 'debug', 'debugging', 'automated tests'],
      steps: [[at('wayfarer', '.spec'), 'Wayfarer has 13 automated tests for closing times and impossible deadlines, and they run on GitHub whenever the code changes.'], [at('real-guard', '.spec'), 'Real Guard has 28, including what happens when a rule is missing. In RE-Gen Core and Agent Conflux, the parts to test first are already chosen and written down.']], more: ['weakness', 'strengths', 'failure'] },
    { id: 'cloud', q: 'Any cloud experience?', keys: ['cloud', 'aws', 'amazon web services', 'oracle', 'oci', 'google cloud', 'gcp', 'deployment', 'deploy', 'devops', 'serverless', 'lambda', 's3'],
      steps: [[skill(6), 'Aarav works with AWS, Oracle Cloud and Docker. Wayfarer is set up to deploy with Docker.'], [cert(1), 'There is an AWS Cloud Practitioner certificate and two from Oracle.'], [at('berrybox', '.more'), 'BerryBox has a full AWS design with Cognito, S3 and Lambda, written route by route and ready to build next.']], more: ['certs', 'berrybox', 'skills'] },
    { id: 'personal', q: 'A personal question', keys: ['salary', 'expected salary', 'compensation', 'ctc', 'package', 'pay', 'relocate', 'relocation', 'remote', 'visa', 'sponsorship', 'location', 'where do you live', 'where are you from', 'age', 'how old', 'married', 'family', 'religion', 'girlfriend', 'boyfriend', 'conflict', 'disagreement', 'difficult person', 'reference', 'references', 'other offers'],
      steps: [[reach, 'That is one for a direct conversation. Aarav will be happy to answer it by email.']], more: ['available', 'hire', 'teamwork'] },
    { id: 'learn', q: 'How does Aarav learn?', keys: ['learn', 'learning', 'learn new', 'keep up', 'up to date', 'new technology', 'fast learner', 'quick learner', 'self taught', 'curious', 'adapt'],
      steps: [[cert(1), 'By study and by building. In 2026 alone, Aarav earned certificates from AWS, Oracle and HackerRank.'], [at('bio-sentinelx', '.more'), 'Then Aarav builds the thing to understand it. Bio-SentinelX has decision trees and a small neural network written by hand in TypeScript.']], more: ['certs', 'challenge', 'failure'] },
    { id: 'site', q: 'How was this site made?', keys: ['this website', 'this site', 'this page', 'this portfolio made', 'how were you made', 'how do you work', 'are you ai', 'are you chatgpt', 'are you real', 'dots', 'webgl', 'website made', 'site made', 'chatbot'],
      steps: [[say, 'This page is plain HTML, CSS and JavaScript, and one cloud of dots drawn with WebGL.'], [null, 'I am not a live AI model. My answers were prepared, and I match your question to them right here in your browser. Your question never leaves this page.']], more: ['about', 'projects', 'skills'] },
    { id: 'thanks', q: 'Thank you', keys: ['thank', 'thanks', 'thank you', 'bye', 'goodbye', 'great', 'nice', 'awesome', 'cool', 'good job', 'well done', 'ok'],
      steps: [[null, 'Thank you! If you liked what you saw, Aarav would love an email.']], more: ['contact', 'resume', 'projects'] },

    /* questions about ideas, answered from the projects that use them */
    { id: 'rag', q: 'What is RAG?', keys: ['rag', 'retrieval', 'retrieval augmented generation', 'augmented generation'], steps: [[skill(1), 'RAG means the model looks things up before it writes. You search your own documents, hand over the best passages, and the answer is written from those.'], [at('regen', '.more'), 'In RE-Gen Core each section of the paper runs its own search, because a methods section and a results section need different evidence.']], more: ['embeddings', 'hallucination', 'regen'] },
    { id: 'embeddings', q: 'What are embeddings?', keys: ['embedding', 'embeddings', 'vector', 'vectors', 'vector database', 'chromadb', 'chroma', 'chunk', 'chunking', 'semantic search', 'sentence transformers'], steps: [[at('regen', '.spec'), 'An embedding turns text into numbers that capture its meaning, so similar ideas sit close together. ChromaDB stores them and finds the closest ones.'], [at('regen', '.more'), 'RE-Gen Core uses passages of 900 characters with 150 repeated, so an idea that falls on a cut survives in one piece.']], more: ['rag', 'hallucination', 'regen'] },
    { id: 'hallucination', q: 'How do you stop hallucination?', keys: ['hallucination', 'hallucinations', 'hallucinate', 'fake sources', 'invent', 'made up', 'grounding', 'accuracy of ai', 'trust ai'], steps: [[at('regen', '.say'), 'You design around it. In RE-Gen Core the code writes the reference list, so the model cannot invent a source.'], [at('conflux', '.more'), 'In Agent Conflux every answer is labelled with where it came from: documents, web, calculator, or the model’s own knowledge.']], more: ['rag', 'injection', 'regen'] },
    { id: 'agents', q: 'What is an AI agent?', keys: ['agent', 'agents', 'ai agents', 'agentic', 'function calling', 'tool calling', 'tool use', 'llm', 'llms', 'gemini', 'prompt engineering', 'prompt', 'generative ai', 'genai'], steps: [[skill(2), 'An agent is a language model that can use tools. It picks a tool, ordinary code runs it, and the result goes back to the model until the task is done.'], [at('conflux', '.more'), 'Agent Conflux stops after five rounds, and anything that leaves the building waits for your click.']], more: ['injection', 'conflux', 'hallucination'] },
    { id: 'injection', q: 'What about prompt injection?', keys: ['prompt injection', 'injection', 'security', 'secure', 'jailbreak', 'attack', 'hacker', 'malicious', 'safety', 'ai safety'], steps: [[at('conflux', '.say'), 'A document can hide an instruction for the model. Telling the model to ignore it helps, but it is not a lock.'], [at('conflux', '.more'), 'The lock is in the structure. No tool that the model can reach is able to send anything, so the worst it can do is write a strange draft.']], more: ['agents', 'real-guard', 'conflux'] },
    { id: 'solver', q: 'Why a solver and not an LLM?', keys: ['optimization', 'optimisation', 'solver', 'operations research', 'vehicle routing', 'vrp', 'time windows', 'constraint', 'constraints', 'why not llm', 'why not use an llm'], steps: [[at('wayfarer', '.more'), 'Because fluent text and correct arithmetic are separate skills. A language model may send you to a bank that has already shut. A solver treats closing time as a hard limit.']], more: ['wayfarer', 'wayfarer:hard', 'agents'] },
    { id: 'ml', q: 'Any machine learning?', keys: ['machine learning', 'ml', 'xgboost', 'lightgbm', 'random forest', 'ensemble', 'scikit', 'scikit learn', 'sklearn', 'neural network', 'deep learning', 'overfitting', 'model evaluation', 'evaluate', 'training data', 'data science', 'statistics'], steps: [[skill(4), 'Yes: scikit-learn, XGBoost and LightGBM. An ensemble works because different models make different mistakes, and a small model on top learns which to trust.'], [at('bio-sentinelx', '.say'), 'Aarav is also careful with numbers. Accuracy on training data always flatters, so the flood model will get its score from years it has never seen.']], more: ['bio-sentinelx', 'failure', 'skills'] }
  ];

  /* ---------- "does Aarav know ...?" ---------- */
  const know = [
    [['python'], 5, 'Yes, Python is the main language here. Five of the six projects use it.'],
    [['java'], 5, 'Yes. Java is on the resume, and it is the main language for LeetCode practice.', fact(3)],
    [['c++', 'cpp', 'c language'], 5, 'Yes. C and C++ are on the resume, with a certificate for data structures in C++.', cert(6)],
    [['javascript', 'js'], 7, 'Yes. BerryBox and this whole site are plain JavaScript.'],
    [['typescript', 'ts'], 7, 'Yes. Bio-SentinelX is written in React and TypeScript.'],
    [['react', 'reactjs', 'frontend', 'front end', 'tailwind'], 7, 'Yes. React and TypeScript in Bio-SentinelX, and frontend work at Wivme AI.'],
    [['node', 'nodejs', 'node js', 'express'], 5, 'Yes. Node.js and Express are on the resume, and Node.js is used in Friends Record.'],
    [['fastapi', 'fast api', 'backend', 'back end', 'rest api', 'api', 'apis'], 5, 'Yes. FastAPI runs Agent Conflux, Wayfarer and the flood service in Bio-SentinelX.'],
    [['sql', 'mysql', 'sqlite', 'database', 'databases'], 5, 'Yes: SQL with MySQL and SQLite, a HackerRank SQL certificate, and SQL practice on LeetCode.'],
    [['mongodb', 'mongo', 'nosql'], 5, 'Yes. MongoDB is on the resume, with two certificates from May 2025.', cert(8)],
    [['docker', 'container', 'containers'], 6, 'Yes. Wayfarer is packaged with Docker.'],
    [['streamlit'], 1, 'Yes. The whole RE-Gen Core interface is Streamlit, ten steps of it.', at('regen', '.spec')],
    [['power bi', 'excel', 'pivot table'], 5, 'Yes. Power BI and Excel are both on the resume.'],
    [['git', 'version control'], 5, 'Yes. Git and GitHub are on the resume, and the code for every project is on GitHub.']
  ].map(([keys, n, text, spot], i) => ({ id: 'know' + i, q: `Does Aarav know ${keys[0]}?`, keys, steps: [[spot || skill(n), text]], more: ['skills', 'projects', 'certs'] }));
  const unknown = ['kubernetes', 'tensorflow', 'pytorch', 'keras', 'langchain', 'llamaindex', 'azure', 'rust', 'golang', 'kotlin', 'swift', 'flutter', 'angular', 'vue', 'django', 'flask', 'spring', 'spark', 'hadoop', 'kafka', 'redis', 'postgresql', 'postgres', 'graphql', 'terraform', 'computer vision', 'opencv', 'ruby', 'php', 'scala', 'nextjs', 'huggingface', 'hugging face', 'fine tuning', 'reinforcement learning', 'mlops', 'blockchain', 'tableau', 'selenium', 'jenkins'];

  return {
    list: [...list, ...know], projects, sides, unknown,
    short: { about: 'About Aarav', projects: 'Projects', skills: 'Skills', hire: 'Why hire Aarav?', strengths: 'Strengths', weakness: 'Growth areas', failure: 'A lesson learned', contact: 'Contact', resume: 'Resume', certs: 'Certificates', education: 'Education', experience: 'Experience' },
    start: ['about', 'projects', 'skills', 'hire', 'strengths', 'experience'],
    greet: 'I am Jarvis 2.1, made by Aarav. Ask me anything about Aarav, and I will show you around.',
    again: 'What would you like to know next?',
    lost: 'That one is best answered by Aarav in person, by email. Meanwhile, here are a few things I can show you.',
    // How names and short forms should sound.
    aloud: [[/\bJarvis 2\.1/g, 'Jarvis two point one'], [/RE-Gen/g, 'Ree-Jen'], [/Bio-SentinelX/g, 'Bio Sentinel X'], [/\bCGPA\b/g, 'C G P A'], [/\bVIT\b/g, 'V I T'], [/B\.Tech/g, 'B Tech'], [/OR-Tools/g, 'O R Tools'], [/\bAWS\b/g, 'A W S'], [/FastAPI/g, 'Fast A P I'], [/ChromaDB/g, 'Chroma D B'], [/XGBoost/g, 'X G Boost'], [/LightGBM/g, 'Light G B M'], [/SQLite/g, 'S Q Lite'], [/MySQL/g, 'My S Q L'], [/LeetCode/g, 'Leet Code'], [/’26/g, ' twenty six'], [/Node\.js/g, 'Node J S'], [/scikit-learn/g, 'sy-kit learn'], [/\bS3\b/g, 'S 3'], [/\bPDFs\b/g, 'P D Fs'], [/\bPDF\b/g, 'P D F']]
  };
})();
