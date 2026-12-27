import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
const origin=process.env.QA_ORIGIN||'http://127.0.0.1:4196';
const output=process.env.QA_EVIDENCE_DIR||'evidence/archive-browser';
mkdirSync(output,{recursive:true});
const server=process.env.QA_ORIGIN?undefined:spawn(process.execPath,['scripts/qa-server.mjs'],{env:{...process.env,QA_PORT:'4196'},stdio:['ignore','pipe','pipe']});
if(server) await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{server.kill();reject(new Error('Archive QA server did not start'));},10000);
  server.once('error',error=>{clearTimeout(timer);reject(error);});
  server.once('exit',code=>{clearTimeout(timer);reject(new Error(`Archive QA server exited ${code}`));});
  server.stdout.on('data',data=>{if(data.toString().includes('Local QA:')){clearTimeout(timer);resolve();}});
});
let browser;
try { browser=await chromium.launch({headless:true}); } catch(error) { server?.kill(); throw error; }
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
const page=await context.newPage();const errors=[];const scans=[];
page.on('pageerror',error=>errors.push(error.message));
async function visit(path){const response=await page.goto(origin+path,{waitUntil:'networkidle'});assert.equal(response.status(),200,path);assert.equal(await page.locator('h1').count(),1,path);}
let outcome='FAIL';
try {
  await visit('/archive');
  const search=page.getByRole('searchbox',{name:'Search the archive'});
  await search.fill('FinanceJEPA');await page.waitForFunction(()=>document.querySelectorAll('.archive-row').length===1);
  assert.match(await page.locator('.archive-row').innerText(),/FI-JEPA/);
  await page.getByLabel('Evidence status').selectOption('Development results · strong baselines remain ahead');
  await page.reload({waitUntil:'networkidle'});assert.equal(await search.inputValue(),'FinanceJEPA');assert.equal(await page.locator('.archive-row').count(),1);
  await page.getByRole('button',{name:'Clear filters'}).click();assert.equal(await page.locator('.archive-row').count(),121);
  await search.fill('no-matching-record-xyz');assert.equal(await page.locator('.archive-row').count(),0);assert.ok(await page.getByText('No records match these filters.',{exact:false}).isVisible());
  await visit('/archive/research');assert.equal(await page.locator('.archive-row').count(),26);
  await page.getByRole('link',{name:'FI-JEPA / FinanceJEPA',exact:true}).click();await page.waitForURL('**/archive/records/f4a-r002');assert.ok(await page.getByRole('heading',{name:'Status and evidence'}).isVisible());
  await page.goBack({waitUntil:'networkidle'});assert.equal(await page.locator('.archive-row').count(),26);
  for(const theme of ['light','dark'])for(const width of [320,375,768,1440])for(const path of ['/archive','/archive/records/f4a-r002','/archive/2026','/archive/impact']){
    await page.setViewportSize({width,height:1000});await visit(path);
    await page.evaluate(value=>{document.documentElement.dataset.theme=value;localStorage.setItem('financemeta-theme',value);},theme);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${path} ${theme} ${width} overflow`);
    await page.addScriptTag({url:origin+'/__qa/axe.js'});
    const violations=await page.evaluate(async()=>{const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});
    scans.push({path,theme,width,violations});
  }
  await page.setViewportSize({width:1440,height:1000});await visit('/archive/research');await page.evaluate(()=>{document.documentElement.dataset.theme='light';localStorage.setItem('financemeta-theme','light');});await page.screenshot({path:output+'/archive-desktop.png',fullPage:false});
  await page.setViewportSize({width:375,height:900});await visit('/archive/records/f4a-r002');await page.screenshot({path:output+'/archive-mobile.png',fullPage:true});
  assert.deepEqual(errors,[],'Runtime errors');assert.deepEqual(scans.flatMap(s=>s.violations.map(v=>({...v,path:s.path,width:s.width,theme:s.theme}))),[],'Accessibility violations');
  outcome='PASS';console.log(`Archive browser: search, aliases, status, reload, empty state, clear, navigation and ${scans.length} responsive/accessibility scans passed.`);
}finally{writeFileSync(output+'/report.json',JSON.stringify({outcome,errors,scans},null,2));await browser.close();server?.kill();}
