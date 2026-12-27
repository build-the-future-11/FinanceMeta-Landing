import recordRoutes from './archive-record-routes.json';
export const archiveRoutes = [
  {path:'/archive',title:'2026 institutional archive',description:'Research, education, events and community records with explicit evidence boundaries.'},
  ...[['research','Research'],['institutions','Labs and institutions'],['events','Events and competitions'],['education','Education and impact'],['community','Community and media']].map(([slug,title])=>({path:'/archive/'+slug,title,description:'Explore the 2026 institutional inventory and its verification status.'})),
  ...[['2026','2026 timeline'],['impact','Impact evidence'],['partnerships','Partnership evidence'],['governance','Governance and editorial review'],['publications','Research publication status']].map(([slug,title])=>({path:'/archive/'+slug,title,description:'Documented work and evidence requirements for Finance4All and FinanceMeta.'})),
  ...Object.entries(recordRoutes).flatMap(([prefix,titles])=>titles.split('|').map((title,index)=>({path:`/archive/records/f4a-${prefix.toLowerCase()}${String(index+1).padStart(3,'0')}`,title,description:'Objective, evidence status, timeline and review requirements.'}))),
];
