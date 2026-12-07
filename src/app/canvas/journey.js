export const chapters = [
  {
    "id": "start",
    "title": "Start",
    "axis": 180,
    "cross": 1440
  },
  {
    "id": "about",
    "title": "About",
    "axis": 580,
    "cross": 1440
  },
  {
    "id": "career",
    "title": "Career",
    "axis": 980,
    "cross": 1440
  },
  {
    "id": "work-stackadapt",
    "title": "StackAdapt",
    "axis": 980,
    "cross": 1260,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-tempo",
    "title": "Tempo Software",
    "axis": 980,
    "cross": 1080,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-timeplay",
    "title": "TimePlay",
    "axis": 980,
    "cross": 900,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-cryptonumerics",
    "title": "Cryptonumerics",
    "axis": 980,
    "cross": 720,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-via-rail",
    "title": "VIA Rail Canada",
    "axis": 980,
    "cross": 540,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-td",
    "title": "TD Bank",
    "axis": 980,
    "cross": 360,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-rave",
    "title": "Rave",
    "axis": 980,
    "cross": 180,
    "branch": true,
    "parent": "career"
  },
  {id:"contributions",title:"Contributions",axis:1180,cross:1355,prop:true},
  {
    "id": "projects",
    "title": "Projects",
    "axis": 1380,
    "cross": 1440
  },
  {
    "id": "writing",
    "title": "Blog",
    "axis": 1380,
    "cross": 1620,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "homelab",
    "title": "Homelab",
    "axis": 1380,
    "cross": 1800,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "seaglass",
    "title": "Seaglass",
    "axis": 1380,
    "cross": 1980,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "nebula-md",
    "title": "Nebula MD",
    "axis": 1380,
    "cross": 2160,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "kube-cats",
    "title": "Kube Cats",
    "axis": 1380,
    "cross": 2340,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "life",
    "title": "Life",
    "axis": 1780,
    "cross": 1440
  },
  {
    "id": "contact",
    "title": "Contact",
    "axis": 2180,
    "cross": 1440
  }
];
export const edges = [["start","about"],["about","career"],["career","projects"],["projects","life"],["life","contact"],["career","work-stackadapt"],["work-stackadapt","work-tempo"],["work-tempo","work-timeplay"],["work-timeplay","work-cryptonumerics"],["work-cryptonumerics","work-via-rail"],["work-via-rail","work-td"],["work-td","work-rave"],["projects","writing"],["writing","homelab"],["homelab","seaglass"],["seaglass","nebula-md"],["nebula-md","kube-cats"]];
export const worldWidth=2400,worldHeight=2580;
export const mobileSpine=360;
export const desktopSpine=1440;
export function layout(mobile=false){return chapters.map(n=>({...n,x:n.axis,y:mobile?mobileSpine+(n.prop?n.cross-desktopSpine:Math.abs(n.cross-desktopSpine)):n.cross}));}
