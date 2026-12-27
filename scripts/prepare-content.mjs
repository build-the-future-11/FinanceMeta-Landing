import { build } from 'vite';
import {writeFileSync,readFileSync} from 'node:fs';
import {editorialExplainers} from '../src/content/editorial.ts';
// Only card metadata is imported into the shared client catalog.
const metadata=editorialExplainers.map(({slug,title,dek,reviewedAt,readMinutes,lab,tags})=>({slug,title,dek,reviewedAt,readMinutes,lab:lab??null,tags:tags??null}));
writeFileSync('src/content/editorial-index.json',JSON.stringify(metadata,null,2)+'\n');
const png=readFileSync('public/social-preview.png');
if(png.readUInt32BE(16)!==1200||png.readUInt32BE(20)!==630)throw new Error('Expected a 1200 × 630 social card.');
console.log(`Prepared ${metadata.length} article summaries; verified the committed PNG social card.`);

// Navigation and saved-reading validation need summaries, not complete research briefs.
const shellBuild = await build({configFile:false,logLevel:'silent',build:{ssr:'src/content/shell-catalog-source.ts',write:false,minify:false}});
const shellCode = shellBuild.output.find(item=>item.type==='chunk').code;
const shell = await import('data:text/javascript;base64,'+Buffer.from(shellCode).toString('base64'));
writeFileSync('src/content/shell-catalog.json',JSON.stringify({researchRoutes:shell.researchRoutes,readingCatalog:shell.readingCatalog},null,2)+'\n');
console.log(`Prepared ${shell.researchRoutes.length} research route summaries for the shared shell.`);
