export const chapters = [
 {id:'start',title:'Start',axis:180,cross:360},
 {id:'about',title:'About',axis:580,cross:360},
 {id:'career',title:'Career',axis:980,cross:360},
 {id:'projects',title:'Projects',axis:1380,cross:360},
 {id:'life',title:'Life',axis:1780,cross:360},
 {id:'contact',title:'Contact',axis:2180,cross:360},
 {id:'resume',title:'Résumé',axis:780,cross:150,branch:true},
 {id:'homelab',title:'Homelab',axis:1180,cross:570,branch:true},
 {id:'writing',title:'Writing',axis:1580,cross:150,branch:true},
];
export const edges=[['start','about'],['about','career'],['career','projects'],['projects','life'],['life','contact'],['about','resume'],['resume','career'],['career','homelab'],['homelab','projects'],['projects','writing'],['writing','life']];
export function layout(portrait){return chapters.map(n=>({...n,x:portrait?n.cross:n.axis,y:portrait?n.axis:n.cross}));}
