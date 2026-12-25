import resume from '../resume/resume.json';

export const intro='Site reliability engineer in Toronto';
// Small links under words on the main line. The words themselves have no panel.
export const wordLinks={
 career:[['Résumé','/resume']],
 life:[['Blog','https://blog.j6n.ca']],
 contact:[['Email','mailto:me@j6n.ca'],['GitHub','https://github.com/j6nca'],['LinkedIn','https://linkedin.com/in/j6n']]
};

export const content={
 observability:{title:'Observability',text:'Tools for monitoring, alerting and operating reliable systems.'},
 ai:{title:'AI',text:'Experiments with AI agents and their workflows.'},
 kubernetes:{title:'Kubernetes',text:'Tools for exploring and visualizing Kubernetes clusters.'},
 beacon:{title:'Beacon',text:'Open-source alerting and on-call platform with routing, schedules, escalation and acknowledgement.',links:[['GitHub','https://github.com/thanoslabs/beacon']]},
 '3d-space':{title:'3d-space',text:'A cozy little museum for my 3D prints',links:[['Visit museum','https://thanoslabs.github.io/3d-space/'],['GitHub','https://github.com/thanoslabs/3d-space']]},
 'orca-idle':{title:'orca-idle',text:'A playful idle RPG layout for Orca that turns coding agents into a pixel-art raid party.',links:[['GitHub','https://github.com/thanoslabs/orca-idle']]},
 contributions:{title:'GitHub contributions',text:'A year of building, experimenting and contributing.',contributions:true,links:[['View GitHub profile','https://github.com/j6nca']]},
 homelab:{title:'Homelab',text:'A place to experiment with Kubernetes, self-hosting and observability.',links:[['Explore the cluster repository','https://github.com/j6nca/homelab-cluster']]},
 writing:{title:'Blog',text:'Thoughts on engineering, building things, and whatever else catches my curiosity.',links:[['Read the blog','https://blog.j6n.ca']]},
"work-stackadapt":{"title":"StackAdapt","text":"Senior DevOps Engineer (Observability and Internal Services) · 2024–Present","links":[["View résumé","/resume"]]},
"work-tempo":{"title":"Tempo Software","text":"SRE II · 2022–2024","links":[["View résumé","/resume"]]},
"work-timeplay":{"title":"TimePlay","text":"Junior DevOps · 2021–2021","links":[["View résumé","/resume"]]},
"work-cryptonumerics":{"title":"Cryptonumerics","text":"DevOps Cloud Developer Intern · 2019–2019","links":[["View résumé","/resume"]]},
"work-via-rail":{"title":"VIA Rail Canada","text":"Innovation Engineer Intern · 2019–2019","links":[["View résumé","/resume"]]},
"work-td":{"title":"TD Bank","text":"DevOps Engineer Intern · 2017–2018","links":[["View résumé","/resume"]]},
"work-rave":{"title":"Rave","text":"Backend Engineer Intern · 2017–2017","links":[["View résumé","/resume"]]},
"seaglass":{"title":"Seaglass","text":"A thoughtful terminal interface for exploring Kubernetes.","links":[["GitHub","https://github.com/thanoslabs/seaglass"]]},
"nebula-md":{"title":"Nebula MD","text":"A connected space for ideas, notes, and discovery.","links":[["GitHub","https://github.com/thanoslabs/nebula-md"]]},
"kube-cats":{"title":"Kube Cats","text":"A playful way to see what is happening inside a cluster.","links":[["GitHub","https://github.com/j6nca/kube-cats"]]},
"keeb-test":{"title":"keeb.test","text":"A small, tactile keyboard tester set on a wooden desk. Press keys on the 3D keyboard or your own keyboard to compare recorded switch sounds.","links":[["Open keeb.test","https://keebs.j6n.dev"],["GitHub","https://github.com/thanoslabs/keeb-test"]]}
};

const expanded = {
  "homelab": {
    "tags": [
      "Kubernetes",
      "Talos",
      "Flux",
      "GitOps"
    ],
    "details": [
      "My home cluster is a practical environment for learning Kubernetes and experimenting with self-hosted infrastructure."
    ],
    "highlights": [
      "Declarative deployments with Flux",
      "Secret management and persistent storage",
      "Self-hosted media and home automation"
    ]
  },
  "seaglass": {
    "tags": [
      "Go",
      "Kubernetes",
      "TUI"
    ],
    "details": [
      "A keyboard-driven interface for exploring live Kubernetes resources without constantly switching between kubectl commands."
    ],
    "highlights": [
      "Fuzzy command palette and resource navigation",
      "Live resource tables, YAML and object details",
      "Pod logs, interactive shells and port forwarding",
      "Workload scaling and rollout management"
    ]
  },
  "nebula-md": {
    "tags": [
      "Go",
      "Obsidian",
      "Static sites"
    ],
    "details": [
      "A static-site generator for publishing my Obsidian vault as a connected website."
    ],
    "highlights": [
      "Graph views and linked notes",
      "Header parsing and light/dark themes",
      "Reusable GitHub Actions deployment workflow"
    ],
    "links": [
      [
        "GitHub",
        "https://github.com/thanoslabs/nebula-md"
      ],
      [
        "Documentation",
        "https://thanoslabs.github.io/nebula-md/"
      ]
    ]
  },
  "kube-cats": {
    "tags": [
      "Kubernetes",
      "Go",
      "Pixel art"
    ],
    "details": [
      "A playful, read-only cluster visualization that represents Kubernetes workloads with pixel cats. Built for fun rather than as a replacement for monitoring."
    ],
    "highlights": [
      "Randomized cat appearances",
      "Health and resource-pressure animations",
      "Configurable visualization"
    ],
    "links": [
      [
        "GitHub",
        "https://github.com/j6nca/kube-cats"
      ],
      [
        "Documentation",
        "https://j6nca.github.io/kube-cats/"
      ]
    ]
  },
  "keeb-test": {
    "tags": [
      "Three.js",
      "Web Audio",
      "Keyboards"
    ],
    "details": [
      "A browser-based keyboard tester with a modeled ANSI 60% keyboard, switch sound profiles and a session-only key trail."
    ],
    "highlights": [
      "Press keys on the 3D model or a physical keyboard",
      "Compare recorded switch sounds with small sample variation",
      "Optional Wooting analog travel over WebHID"
    ],
    "links": [
      [
        "Open keeb.test",
        "https://keebs.j6n.dev"
      ],
      [
        "GitHub",
        "https://github.com/thanoslabs/keeb-test"
      ]
    ]
  }
};
for(const [id,fields] of Object.entries(expanded)) Object.assign(content[id],fields);
const employers={'work-stackadapt':'StackAdapt','work-tempo':'Tempo Software','work-timeplay':'TimePlay (now Stream6ix)','work-cryptonumerics':'Cryptonumerics (now Snowflake)','work-via-rail':'VIA Rail Canada','work-td':'TD Bank','work-rave':'Rave'};
function date(value){if(!value||value.toLowerCase()==='present')return 'Present';const [year,month]=value.split('-');return month?new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(Number(year),Number(month)-1,1))):year;}
for(const [id,name] of Object.entries(employers)){const job=resume.work.find(j=>j.name===name);if(!job)continue;Object.assign(content[id],{text:job.position,details:[date(job.startDate)+' – '+date(job.endDate)],highlights:job.highlights||[]});}

// Locally hosted static project previews.
content["beacon"].media={type:'image',src:'/images/projects/beacon.webp',alt:"Beacon home page with a particle campfire and a search bar"};
content["seaglass"].media={type:'image',src:'/images/projects/seaglass.webp',alt:"Seaglass Kubernetes pod resource table"};
content["kube-cats"].media={type:'image',src:'/images/projects/kube-cats.webp',alt:"Pixel cats representing Kubernetes workloads"};
content["nebula-md"].media={type:'image',src:'/images/projects/nebula-md.webp',alt:"Full Nebula MD knowledge graph"};
content["orca-idle"].media={type:'image',src:'/images/projects/orca-idle.webp',alt:"Agent raid party battling a dragon"};
content["keeb-test"].media={type:'image',src:'/images/projects/keeb-test.jpg',alt:"A dark 60% keyboard and typing hands on a wooden desk"};
content["3d-space"].media={type:"image",src:"/images/projects/3d-space.png",alt:"Puffer Snoopy on display in the 3d-space museum"};
