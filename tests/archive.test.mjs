import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {routes as builtRoutes} from '../.site-build/prerender.js';

const data=JSON.parse(readFileSync('src/content/institutional-registry.json','utf8'));
const routeNames=JSON.parse(readFileSync('src/content/archive-record-routes.json','utf8'));
const routes=Object.values(routeNames).flatMap(value=>value.split('|'));
const text=JSON.stringify(data);

test('public archive excludes private evidence and relationship CRM fields',()=>{
  assert.doesNotMatch(text,/mail\.google|docs\.google|app\.notion|\/Volumes\/|\/Users\/|@|MoneyTime|7,000|10,000/);
  const fields=['id','category','title','aliases','description','public_status','public_summary','timeline','deliverables','public_links','related_ids'].sort();
  for(const r of data.records){assert.deepEqual(Object.keys(r).sort(),fields);assert.notEqual(r.category,'partnership');}
});
test('all inventory records have stable unique routes without fabricated completion',()=>{
  assert.equal(data.records.length,121);assert.equal(routes.length,121);
  assert.equal(new Set(data.records.map(r=>r.id)).size,121);
  for(const record of data.records){
    assert.ok(routes.includes(record.title));
    const route=builtRoutes.find(route=>route.path==='/archive/records/'+record.id.toLowerCase());
    assert.equal(route?.title,record.title,record.id+' must retain its matching public route');
  }
  assert.equal(data.records.filter(r=>r.category==='research').length,26);
  assert.equal(data.records.filter(r=>r.category==='event').length,44);
});
test('terminal research and pending impact remain explicit',()=>{
  const fi=data.records.find(r=>r.id==='F4A-R002');assert.match(fi.public_status,/Development results/);assert.match(fi.public_summary,/underperformed/);assert.match(fi.public_summary,/18 cells/);
  assert.match(data.records.find(r=>r.id==='F4A-R004').public_status,/Archived concept/);
  assert.match(data.records.find(r=>r.id==='F4A-R001').public_summary,/practical-support criteria fail/);
});
test('every archive detail renders its status and evidence boundary before JavaScript',()=>{
  for(const record of data.records){const html=readFileSync('dist/archive/records/'+record.id.toLowerCase()+'.html','utf8');assert.ok(html.includes(record.id));assert.ok(html.includes(record.public_status));assert.match(html,/Recorded objective/);assert.match(html,/People and review/);assert.match(html,/Source access/);}
  const impact=readFileSync('dist/archive/impact.html','utf8');assert.match(impact,/Pending verification is not a zero outcome/);
});
