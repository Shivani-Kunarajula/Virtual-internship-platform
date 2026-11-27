require('dotenv').config();
const connectDB = require('./utils/db');
const Question = require('./models/Question');
const Internship = require('./models/Internship');

async function seed(){
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/skillquest');
  await Question.deleteMany({});
  await Internship.deleteMany({});

  // SECTION 1: Technical MCQ – Core CS & Programming
  const technicalCore = [
    {
      text:'What is the time complexity of binary search on a sorted array?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'O(n)'},
        {text:'O(log n)',correct:true},
        {text:'O(n^2)'},
        {text:'O(1)'}
      ],
      points:1
    },
    {
      text:'Which data structure is best suited for implementing a LIFO order?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Queue'},
        {text:'Stack',correct:true},
        {text:'Linked List'},
        {text:'Heap'}
      ],
      points:1
    },
    {
      text:'In DBMS, which normal form removes partial dependency?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'1NF'},
        {text:'2NF',correct:true},
        {text:'3NF'},
        {text:'BCNF'}
      ],
      points:1
    },
    {
      text:'Which scheduling algorithm can cause starvation?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Round Robin'},
        {text:'First-Come, First-Served'},
        {text:'Shortest Job First',correct:true},
        {text:'Priority with aging'}
      ],
      points:1
    },
    {
      text:'Which of the following is true about an interface in OOP?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Can contain implementation code'},
        {text:'Cannot be implemented by multiple classes'},
        {text:'Defines a contract only',correct:true},
        {text:'Must be abstract + final'}
      ],
      points:1
    },
    {
      text:'In C/Java, what does the == operator do for primitive types?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Compares memory addresses'},
        {text:'Compares values',correct:true},
        {text:'Always returns false'},
        {text:'Performs bitwise XOR'}
      ],
      points:1
    },
    {
      text:'Which traversal of a BST gives elements in sorted order?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Pre-order'},
        {text:'In-order',correct:true},
        {text:'Post-order'},
        {text:'Level-order'}
      ],
      points:1
    },
    {
      text:'Which of the following is NOT a property of a binary heap?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Complete binary tree'},
        {text:'Heap-order property'},
        {text:'Every node has exactly two children',correct:true},
        {text:'Can be implemented using array'}
      ],
      points:1
    },
    {
      text:'Which data structure is typically used to implement a queue?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Stack'},
        {text:'Array or linked list',correct:true},
        {text:'Tree'},
        {text:'Graph'}
      ],
      points:1
    },
    {
      text:'Which layer of the OSI model is responsible for routing packets?',
      type:'mcq',
      section:'technical_core',
      options:[
        {text:'Application layer'},
        {text:'Transport layer'},
        {text:'Network layer',correct:true},
        {text:'Physical layer'}
      ],
      points:1
    }
  ];

  // SECTION 2: Technical MCQ – Applied & Web
  const technicalApplied = [
    {
      text:'Which HTML tag is used to include external JavaScript?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'<link>'},
        {text:'<script>',correct:true},
        {text:'<js>'},
        {text:'<code>'}
      ],
      points:1
    },
    {
      text:'In CSS, which property is used to create a flex container?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'display:flex',correct:true},
        {text:'position:flex'},
        {text:'flex:container'},
        {text:'layout:flex'}
      ],
      points:1
    },
    {
      text:'Which HTTP status code means Created?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'200'},
        {text:'201',correct:true},
        {text:'204'},
        {text:'404'}
      ],
      points:1
    },
    {
      text:'Which of the following is TRUE about RESTful APIs?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'They must always use SOAP'},
        {text:'They are stateless and resource oriented',correct:true},
        {text:'They require XML only'},
        {text:'They cannot use HTTPS'}
      ],
      points:1
    },
    {
      text:'Which git command creates and switches to a new branch feature?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'git branch feature'},
        {text:'git checkout feature'},
        {text:'git checkout -b feature',correct:true},
        {text:'git new feature'}
      ],
      points:1
    },
    {
      text:'In Node.js + Express, which method registers a GET route?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'app.fetch()'},
        {text:'app.route()'},
        {text:'app.get()',correct:true},
        {text:'app.http()'}
      ],
      points:1
    },
    {
      text:'Which database is document-oriented and commonly used with Node.js?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'PostgreSQL'},
        {text:'MongoDB',correct:true},
        {text:'MySQL'},
        {text:'SQLite'}
      ],
      points:1
    },
    {
      text:'What does CI/CD mainly help with?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'Manual deployment only'},
        {text:'Automated build, test, and deployment',correct:true},
        {text:'Version control for documents'},
        {text:'Replacing unit tests'}
      ],
      points:1
    },
    {
      text:'Which HTML tag is used to create a hyperlink?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'<link>'},
        {text:'<a>',correct:true},
        {text:'<href>'},
        {text:'<url>'}
      ],
      points:1
    },
    {
      text:'Which HTTP method is generally used to update an existing resource?',
      type:'mcq',
      section:'technical_applied',
      options:[
        {text:'GET'},
        {text:'POST'},
        {text:'PUT',correct:true},
        {text:'HEAD'}
      ],
      points:1
    }
  ];

  // SECTION 3: Non-Technical & Aptitude MCQ
  const aptitudeMcq = [
    {
      text:'A team delivers 3 modules in 6 days. How many days for 5 modules?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'8 days'},
        {text:'10 days',correct:true},
        {text:'6 days'},
        {text:'9 days'}
      ],
      points:1
    },
    {
      text:'If a student scores 36 out of 45, what is the percentage?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'70%'},
        {text:'75%',correct:true},
        {text:'80%'},
        {text:'90%'}
      ],
      points:1
    },
    {
      text:'Find the next number in the series: 3, 9, 27, 81, ?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'162'},
        {text:'243',correct:true},
        {text:'324'},
        {text:'210'}
      ],
      points:1
    },
    {
      text:'Which of the following is the MOST professional email line?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'Yo, send me the details ASAP.'},
        {text:'Please share the required details at your convenience.',correct:true},
        {text:'Ping me now.'},
        {text:'Why is this late?'}
      ],
      points:1
    },
    {
      text:'In a team, the best way to handle a misunderstanding is to:',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'Ignore it completely'},
        {text:'Talk politely with the person involved',correct:true},
        {text:'Complain to others'},
        {text:'Send an angry email to everyone'}
      ],
      points:1
    },
    {
      text:'If 5 workers complete a task in 12 days, how many workers are needed to finish it in 8 days?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'3'},
        {text:'4'},
        {text:'7.5 ≈ 8 workers',correct:true},
        {text:'10'}
      ],
      points:1
    },
    {
      text:'Which graph is typically used to show parts of a whole?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'Line graph'},
        {text:'Pie chart',correct:true},
        {text:'Scatter plot'},
        {text:'Histogram'}
      ],
      points:1
    },
    {
      text:'An intern regularly updates the team about blockers. This shows:',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'Poor time management'},
        {text:'Transparency and responsibility',correct:true},
        {text:'Lack of skill'},
        {text:'Disrespect'}
      ],
      points:1
    },
    {
      text:'If a train travels 120 km in 3 hours, what is its average speed?',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'30 km/h'},
        {text:'40 km/h',correct:true},
        {text:'60 km/h'},
        {text:'90 km/h'}
      ],
      points:1
    },
    {
      text:'In a meeting, the BEST way to disagree with someone is to:',
      type:'mcq',
      section:'aptitude_mcq',
      options:[
        {text:'Interrupt them loudly'},
        {text:'Listen fully and then share your view politely',correct:true},
        {text:'Roll your eyes so everyone notices'},
        {text:'Send a rude message later'}
      ],
      points:1
    }
  ];

  const qs = [...technicalCore, ...technicalApplied, ...aptitudeMcq];
  await Question.insertMany(qs);

  const beginnerInternships = [
    { company:'BrightByte Studios', role:'Frontend Explorer Intern', level:'Beginner', skills:['HTML','CSS','JavaScript Basics'], stipend:'₹5,000 / month', duration:'8 weeks', description:'Shadow a senior UI engineer and ship marketing pages.', interestTags:['Web Development','Product & No-Code'], applyLink:'https://skillquest.careers/apply/frontend-explorer', contactEmail:'internships+frontend@brightbyte.example.com' },
    { company:'Northwind Support', role:'Product Support Intern', level:'Beginner', skills:['Communication','Documentation'], stipend:'Unpaid (Certificate)', duration:'6 weeks', description:'Assist customers and build FAQ automation scripts.', interestTags:['Product & No-Code'], applyLink:'https://skillquest.careers/apply/product-support', contactEmail:'internships+support@northwind.example.com' },
    { company:'CloudCraft', role:'No-Code Automation Intern', level:'Beginner', skills:['Zapier','Airtable','Google Sheets'], stipend:'₹6,000 / month', duration:'6 weeks', description:'Automate workflows for internal ops teams.', interestTags:['Product & No-Code','Web Development'], applyLink:'https://skillquest.careers/apply/nocode', contactEmail:'internships+nocode@cloudcraft.example.com' },
    { company:'DataDawn', role:'Analytics Apprentice', level:'Beginner', skills:['Excel','SQL Basics'], stipend:'₹5,000 / month', duration:'10 weeks', description:'Clean CSV dumps and prepare dashboards.', interestTags:['Data Science & Analytics'], applyLink:'https://skillquest.careers/apply/data-apprentice', contactEmail:'internships+analytics@datadawn.example.com' },
    { company:'BrightPixel Labs', role:'QA Explorer', level:'Beginner', skills:['Testing','Documentation','Bug Reporting'], stipend:'₹5,500 / month', duration:'8 weeks', description:'Own regression cycles for weekly releases.', interestTags:['Web Development'], applyLink:'https://skillquest.careers/apply/qa-explorer', contactEmail:'internships+qa@brightpixel.example.com' }
  ];

  const intermediateInternships = [
    { company:'Futura Commerce', role:'Full-Stack Builder', level:'Intermediate', skills:['Node.js','React','MongoDB'], stipend:'₹10,000 / month', duration:'12 weeks', description:'Ship checkout experiences with mentor support.', interestTags:['Full-Stack Engineering','Web Development'], applyLink:'https://skillquest.careers/apply/fullstack-builder', contactEmail:'internships+fullstack@futuracommerce.example.com' },
    { company:'Insightlytics', role:'Data Science Intern', level:'Intermediate', skills:['Python','Pandas','PowerBI'], stipend:'₹12,000 / month', duration:'12 weeks', description:'Build churn models for SaaS clients.', interestTags:['Data Science & Analytics'], applyLink:'https://skillquest.careers/apply/data-science', contactEmail:'internships+datascience@insightlytics.example.com' },
    { company:'SecureStack', role:'Security Automation Intern', level:'Intermediate', skills:['OWASP','Python','Bash'], stipend:'Unpaid (Certificate + bonus for top performers)', duration:'10 weeks', description:'Automate vulnerability scans and reporting.', interestTags:['Cybersecurity','Cloud & DevOps'], applyLink:'https://skillquest.careers/apply/security-automation', contactEmail:'internships+security@securestack.example.com' },
    { company:'NimbusOps', role:'Cloud Apprentice', level:'Intermediate', skills:['AWS','Terraform','CI/CD'], stipend:'₹12,000 / month', duration:'10 weeks', description:'Manage IaC modules and blue/green deployments.', interestTags:['Cloud & DevOps'], applyLink:'https://skillquest.careers/apply/cloud-apprentice', contactEmail:'internships+cloud@nimbusops.example.com' },
    { company:'Conversify AI', role:'ML Ops Intern', level:'Intermediate', skills:['Python','MLFlow','Docker'], stipend:'₹13,000 / month', duration:'12 weeks', description:'Deploy and monitor NLP models at scale.', interestTags:['AI / Machine Learning','Full-Stack Engineering'], applyLink:'https://skillquest.careers/apply/mlops', contactEmail:'internships+mlops@conversify.example.com' }
  ];

  const advancedInternships = [
    { company:'Atlas Research', role:'AI Research Fellow', level:'Advanced', skills:['Deep Learning','PyTorch','MLOps'], stipend:'₹18,000 / month', duration:'16 weeks', description:'Prototype foundation model adapters for enterprise.', interestTags:['AI / Machine Learning'], applyLink:'https://skillquest.careers/apply/ai-research', contactEmail:'internships+ai@atlasresearch.example.com' },
    { company:'Volt Systems', role:'Backend Performance Intern', level:'Advanced', skills:['Go','Distributed Systems','PostgreSQL'], stipend:'₹17,000 / month', duration:'14 weeks', description:'Optimize event pipelines processing 5B msgs/day.', interestTags:['Full-Stack Engineering'], applyLink:'https://skillquest.careers/apply/backend-performance', contactEmail:'internships+backend@voltsystems.example.com' },
    { company:'Helios Cyber', role:'Offensive Security Intern', level:'Advanced', skills:['Red Team','Python','Burp Suite'], stipend:'₹19,000 / month', duration:'12 weeks', description:'Lead simulated attacks and document findings.', interestTags:['Cybersecurity'], applyLink:'https://skillquest.careers/apply/offsec', contactEmail:'internships+offsec@helioscyber.example.com' },
    { company:'Stratos Cloud', role:'DevOps Strategist', level:'Advanced', skills:['Kubernetes','ArgoCD','Observability'], stipend:'Unpaid (Certificate + stipend for select candidates)', duration:'16 weeks', description:'Build self-healing infra blueprints.', interestTags:['Cloud & DevOps'], applyLink:'https://skillquest.careers/apply/devops-strategist', contactEmail:'internships+devops@stratoscloud.example.com' },
    { company:'ProductNorth', role:'Product Innovation Intern', level:'Advanced', skills:['Strategy','UX Research','Low-code'], stipend:'₹17,500 / month', duration:'14 weeks', description:'Validate AI-powered productivity workflows.', interestTags:['Product & No-Code','Web Development'], applyLink:'https://skillquest.careers/apply/product-innovation', contactEmail:'internships+product@productnorth.example.com' }
  ];

  const virtualTracks = [
    { company:'SkillIntel', role:'AI Virtual Internship', level:'All', skills:['Python','Prompt Engineering','LLMs'], stipend:'Unpaid (Certificate)', duration:'6 weeks', description:'Project-based remote AI internship on the SkillIntel platform.', interestTags:['AI / Machine Learning'], applyLink:'https://skillintel.example.com/apply/ai-virtual', contactEmail:'internships+ai-virtual@skillintel.example.com' },
    { company:'SkillIntel', role:'Web Dev Virtual Internship', level:'All', skills:['HTML','CSS','React'], stipend:'Unpaid (Certificate)', duration:'6 weeks', description:'Ship a marketing site, design system, and dashboard in 6 weeks.', interestTags:['Web Development','Full-Stack Engineering'], applyLink:'https://skillintel.example.com/apply/web-virtual', contactEmail:'internships+web-virtual@skillintel.example.com' },
    { company:'SkillIntel', role:'Cybersecurity Sprint', level:'All', skills:['Security Basics','Python'], stipend:'Unpaid (Certificate)', duration:'4 weeks', description:'Defend a simulated startup from weekly attack scenarios.', interestTags:['Cybersecurity'], applyLink:'https://skillintel.example.com/apply/cyber-virtual', contactEmail:'internships+cyber-virtual@skillintel.example.com' }
  ];

  await Internship.insertMany([
    ...beginnerInternships,
    ...intermediateInternships,
    ...advancedInternships,
    ...virtualTracks
  ]);
  console.log('Seed done');
  process.exit(0);
}
seed();
