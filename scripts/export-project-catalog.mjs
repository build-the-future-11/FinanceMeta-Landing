import { readFileSync, writeFileSync } from 'node:fs';
import { catalog } from '../.site-build/prerender.js';

// Public card fields only. Author, partner, source-path and private evidence fields
// never enter the cross-site snapshot.
const portfolio=JSON.parse(readFileSync('src/content/finance4all-portfolio.json','utf8'));
const records=[
  ...catalog.projects.map(p=>({
    id:`research:${p.slug}`,title:p.name,summary:p.question,status:p.status,
    collection:'Research & tools',topic:catalog.labs.find(l=>l.slug===p.lab).short,
    href:`/research/projects/${p.slug}`,tags:p.keywords,
  })),
  ...portfolio.projects.map(p=>({
    id:`portfolio:${p.id}`,title:p.project,summary:p.next_action,
    status:p.portfolio_state.replaceAll('_',' ').toLowerCase(),collection:'Program portfolio',
    topic:p.wave,href:`/projects/${p.id.toLowerCase()}`,tags:[p.id,p.wave],
  })),
];
const featured=['research:frem','research:market-data-integrity','research:fi-jepa','research:qf-01-calm-trade','research:qf-25-chrono-cert','research:budget-fwer'];
records.sort((a,b)=>(featured.includes(a.id)?featured.indexOf(a.id):-1)===-1
  ? (featured.includes(b.id)?1:0)
  : (featured.includes(b.id)?featured.indexOf(a.id)-featured.indexOf(b.id):-1));
if(new Set(records.map(p=>p.id)).size!==records.length)throw new Error('Duplicate catalog identity');
if(records.some(p=>!p.href.startsWith('/')))throw new Error('Project route must be local to FinanceMeta');
const output={updated:'2026-12-26',researchRecords:catalog.projects.length,programRecords:portfolio.projects.length,records};
writeFileSync('src/content/public-project-catalog.json',JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({records:records.length,research:catalog.projects.length,programs:portfolio.projects.length}));
