import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, routes } from '../.site-build/prerender.js';

const updates=JSON.parse(readFileSync('src/content/project-updates.json','utf8')).projects;
const snapshot=JSON.parse(readFileSync('src/content/public-project-catalog.json','utf8'));

test('the recovered quant catalog retains every proposal and the F4A-15 identity separation',()=>{
  const quant=updates.filter(p=>p.sourceId.startsWith('quant-research:'));
  assert.equal(quant.length,49);
  for(let n=1;n<=48;n++)assert.ok(quant.some(p=>p.sourceId===`quant-research:QF-${String(n).padStart(2,'0')}`));
  assert.ok(quant.every(p=>p.status==='Proposed'&&p.results.includes('not evaluated')));
  assert.equal(quant.find(p=>p.sourceId==='quant-research:F4A-15').slug,'budget-fwer');
  assert.ok(routes.some(r=>r.path==='/projects/f4a-15'));
  assert.ok(routes.some(r=>r.path==='/research/projects/budget-fwer'));
});
test('the cross-site snapshot has exact public routes and current titles for every research record',()=>{
  const paths=new Set(routes.map(r=>r.path));
  assert.equal(snapshot.researchRecords,catalog.projects.length);
  assert.equal(snapshot.programRecords,48);
  assert.equal(new Set(snapshot.records.map(r=>r.id)).size,snapshot.records.length);
  for(const p of catalog.projects){
    const record=snapshot.records.find(r=>r.id===`research:${p.slug}`);
    assert.equal(record?.title,p.name);assert.equal(record.summary,p.question);assert.equal(record.status,p.status);
  }
  for(const r of snapshot.records)assert.ok(paths.has(r.href),r.href);
});
test('public catalog fields exclude private evidence and preserve unfavorable study status',()=>{
  for(const r of snapshot.records)assert.deepEqual(Object.keys(r).sort(),['id','title','summary','status','collection','topic','href','tags'].sort());
  assert.doesNotMatch(JSON.stringify(snapshot),/mail\.google|docs\.google|app\.notion|\/Volumes\/|\/Users\/|@/);
  for(const slug of ['frem','fi-jepa','fin-ml-cscr'])assert.equal(catalog.projects.find(p=>p.slug===slug).status,'Development results');
  assert.equal(catalog.projects.find(p=>p.slug==='eigenfinance').status,'Archived');
  assert.equal(catalog.projects.find(p=>p.slug==='market-data-integrity').status,'Software prototype');
  assert.equal(catalog.projects.find(p=>p.slug==='algorithmic-irr').status,'Scope unverified');
  assert.equal(catalog.projects.find(p=>p.slug==='lgwm').repository,undefined);
});

test('shared navigation summaries match the full research catalog without shipping experiment details',()=>{
  const shell=JSON.parse(readFileSync('src/content/shell-catalog.json','utf8'));
  for(const p of catalog.projects){
    const href=`/research/projects/${p.slug}`;
    assert.deepEqual(shell.researchRoutes.find(r=>r.path===href),{path:href,title:p.name,description:p.question});
    assert.deepEqual(shell.readingCatalog.find(r=>r.href===href),{href,title:p.name,description:p.question,type:'Research record',detail:p.status});
  }
  assert.equal(shell.readingCatalog.length,catalog.projects.length+catalog.publications.length);
  for(const r of shell.researchRoutes)assert.deepEqual(Object.keys(r).sort(),['description','path','title']);
});
