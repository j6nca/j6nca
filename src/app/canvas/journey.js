export const chapters = [
  {
    "id": "start",
    "title": "Start",
    "axis": 180,
    "cross": 360
  },
  {
    "id": "about",
    "title": "About",
    "axis": 580,
    "cross": 360
  },
  {
    "id": "career",
    "title": "Career",
    "axis": 980,
    "cross": 360
  },
  {
    "id": "work-stackadapt",
    "title": "StackAdapt",
    "axis": 980,
    "cross": 150,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-tempo",
    "title": "Tempo Software",
    "axis": 980,
    "cross": 570,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-timeplay",
    "title": "TimePlay",
    "axis": 1220,
    "cross": 150,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-cryptonumerics",
    "title": "Cryptonumerics",
    "axis": 1220,
    "cross": 570,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-via-rail",
    "title": "VIA Rail Canada",
    "axis": 1460,
    "cross": 150,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-td",
    "title": "TD Bank",
    "axis": 1460,
    "cross": 570,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "work-rave",
    "title": "Rave",
    "axis": 1700,
    "cross": 150,
    "branch": true,
    "parent": "career"
  },
  {
    "id": "projects",
    "title": "Projects",
    "axis": 2100,
    "cross": 360
  },
  {
    "id": "homelab",
    "title": "Homelab",
    "axis": 2100,
    "cross": 150,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "seaglass",
    "title": "Seaglass",
    "axis": 2100,
    "cross": 570,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "nebula-md",
    "title": "Nebula MD",
    "axis": 2360,
    "cross": 150,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "kube-cats",
    "title": "Kube Cats",
    "axis": 2360,
    "cross": 570,
    "branch": true,
    "parent": "projects"
  },
  {
    "id": "life",
    "title": "Life",
    "axis": 2900,
    "cross": 360
  },
  {
    "id": "writing",
    "title": "Writing",
    "axis": 3300,
    "cross": 360
  },
  {
    "id": "contact",
    "title": "Contact",
    "axis": 3700,
    "cross": 360
  }
];
export const edges = [["start","about"],["about","career"],["career","projects"],["projects","life"],["life","writing"],["writing","contact"],["career","work-stackadapt"],["career","work-tempo"],["career","work-timeplay"],["career","work-cryptonumerics"],["career","work-via-rail"],["career","work-td"],["career","work-rave"],["projects","homelab"],["projects","seaglass"],["projects","nebula-md"],["projects","kube-cats"]];
export const worldWidth=3920,worldHeight=720;
export function layout(){return chapters.map(n=>({...n,x:n.axis,y:n.cross}));}
