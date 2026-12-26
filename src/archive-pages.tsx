import { useEffect, useState } from 'react';
import { PageHeader } from './components';
import { archive, archiveRecords, archiveSections, archiveExtraPages, archivePath, filterArchive, type ArchiveRecord } from './content/archive';
import './archive.css';

function ArchiveNav({path}: {path: string}) {
  return <nav className="archive-nav" aria-label="Institutional archive">
    {archiveSections.map(([title, href]) => <a key={href} href={href} aria-current={path === href ? 'page' : undefined}>{title}</a>)}
    <a href="/archive/2026" aria-current={path === '/archive/2026' ? 'page' : undefined}>Timeline</a>
    <a href="/archive/impact" aria-current={path === '/archive/impact' ? 'page' : undefined}>Impact evidence</a>
  </nav>;
}

function Status({record}: {record: ArchiveRecord}) {
  return <span className="archive-status">{record.public_status}</span>;
}

export function ArchiveDirectory({path = '/archive'}: {path?: string}) {
  const section = archiveSections.find(([,href]) => href === path) || archiveSections[0];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => {
    const restore = () => { const params = new URLSearchParams(location.search); setQuery(params.get('q') || ''); setStatus(params.get('status') || ''); };
    restore(); window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  function change(q: string, s: string) {
    setQuery(q); setStatus(s);
    const params = new URLSearchParams(location.search);
    q ? params.set('q', q) : params.delete('q'); s ? params.set('status', s) : params.delete('status');
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params.toString() : '') + location.hash);
  }
  const candidates = archiveRecords.filter(r => !section[2] || r.category === section[2]);
  const statuses = [...new Set(candidates.map(r => r.public_status))].sort();
  const matches = filterArchive(candidates, query, '', status);
  return <div className="institutional-archive">
    <PageHeader eyebrow="Finance4All / Institutional record" title={path === '/archive' ? 'The work, in context.' : section[0]}
      description="Explore the research, education and community initiatives in our 2026 inventory, with their status and evidence limits visible."/>
    <ArchiveNav path={path}/>
    <div className="archive-note"><strong>A record is a starting point.</strong><p>{archive.boundary} Reviewed {archive.asOf}.</p></div>
    <section aria-labelledby="archive-directory-title">
      <h2 id="archive-directory-title">Browse the records</h2>
      <div className="archive-filters">
        <label>Search the archive<input type="search" value={query} onChange={event => change(event.target.value, status)} placeholder="Project, topic or record ID"/></label>
        <label>Evidence status<select value={status} onChange={event => change(query, event.target.value)}><option value="">All statuses</option>{!statuses.includes(status) && status && <option value={status}>{status}</option>}{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
        <button type="button" onClick={() => change('', '')}>Clear filters</button>
      </div>
      <p role="status" aria-live="polite">{matches.length} of {candidates.length} records shown. These are inventory entries, not completed projects.</p>
      <div className="archive-records">{matches.map(record => <article className="archive-row" key={record.id}>
        <span className="archive-id">{record.id}</span><div><p className="archive-category">{record.category}</p><h3><a href={archivePath(record.id)}>{record.title}</a></h3><p>{record.public_summary}</p></div><Status record={record}/>
      </article>)}</div>
      {!matches.length && <p className="archive-empty">No records match these filters. Clear the filters or try a broader term.</p>}
    </section>
    <aside className="archive-note" aria-label="More institutional records"><a href="/archive/publications">Publication status</a> · <a href="/archive/partnerships">Partnership evidence</a> · <a href="/archive/governance">Governance and review</a></aside>
  </div>;
}

function RecordPage({record}: {record: ArchiveRecord}) {
  const related = archiveRecords.filter(r => record.related_ids.includes(r.id));
  return <div className="institutional-archive">
    <PageHeader eyebrow={`Institutional record / ${record.id}`} title={record.title} description={record.public_summary}/>
    <ArchiveNav path=""/><Status record={record}/>
    <div className="archive-detail-grid">
      <section><h2>Recorded objective</h2><p>{record.description}</p><p>This objective comes from the institutional inventory. It is not a statement that the work was delivered.</p>
        <h2>Status and evidence</h2><p>{record.public_summary}</p><p>Listing reviewed {archive.asOf}. Scientific completion, publication, deployment and participation are assessed separately.</p>
        <h2>Timeline</h2>{record.timeline.length ? <ul>{record.timeline.map(item => <li key={item.date + item.event}><time dateTime={item.date}>{item.date}</time> — {item.event}</li>)}</ul> : <p>No verified activity dates are included in this record yet.</p>}
        <h2>Deliverables</h2>{record.deliverables.length ? <ul>{record.deliverables.map(item => <li key={item}>{item}</li>)}</ul> : <p>Completed deliverables have not yet been verified for this record.</p>}
      </section>
      <aside><h2>People and review</h2><p>No accepted project lead, reviewer or contributor attribution is published in this record.</p><h2>Source access</h2>
        {record.public_links.length ? <ul>{record.public_links.map(link => <li key={link.url}><a href={link.url}>{link.label}</a></li>)}</ul> : <p>No source has been cleared for public linking from this record. Private correspondence and participant records are not displayed.</p>}
        <h2>Publication boundary</h2><p>A retained draft or result is not an accepted journal article. A program proposal is not a completed event.</p>
        <a href="/archive/governance">How records are reviewed</a>
      </aside>
    </div>
    {related.length > 0 && <section><h2>Related records</h2><p>Possible overlap is recorded without treating these as the same initiative.</p><ul>{related.map(r => <li key={r.id}><a href={archivePath(r.id)}>{r.title}</a></li>)}</ul></section>}
    <a href="/archive">Return to all records</a>
  </div>;
}

function Timeline() {
  const months = Array.from({length:12}, (_,i) => `2026-${String(i+1).padStart(2,'0')}`);
  return <div className="institutional-archive"><PageHeader eyebrow="Institutional archive / 2026" title="A year, with its gaps visible." description="Dated records show what was documented. Months without a verified entry remain open for reconciliation."/><ArchiveNav path="/archive/2026"/>
    <div className="archive-timeline">{months.map((month,i) => {
      const entries=archiveRecords.flatMap(r => r.timeline.filter(t => t.date.startsWith(month)).map(t => ({...t, record:r})));
      return <section key={month}><p className="archive-id">{String(i+1).padStart(2,'0')} / 2026</p><h2>{new Date(`${month}-01T12:00:00Z`).toLocaleString('en',{month:'long',timeZone:'UTC'})}</h2>{entries.length ? <ul>{entries.sort((a,b)=>a.date.localeCompare(b.date)).map(e => <li key={e.record.id+e.date}><time dateTime={e.date}>{e.date}</time><p><a href={archivePath(e.record.id)}>{e.record.title}</a> — {e.event}</p></li>)}</ul> : <p>No primary activity record is verified in this public index for this month. This does not establish that no work occurred.</p>}</section>;
    })}</div></div>;
}

function EvidencePage({path}: {path: string}) {
  const title = archiveExtraPages.find(([href]) => href===path)?.[1] || 'Institutional evidence';
  return <div className="institutional-archive"><PageHeader eyebrow="Finance4All / Evidence and accountability" title={title} description="What is known, what remains unverified, and what evidence is needed next."/><ArchiveNav path={path}/>
    {path==='/archive/impact' ? <>
      <h2>Reach has several meanings</h2><p>No aggregate learner-reach or learning-gain total has been verified for this archive. Pending verification is not a zero outcome.</p>
      <div className="archive-metrics">{['Unique learners taught directly','Partner-mediated participation','Schools with documented sessions','Matched learning assessments'].map(label=><section key={label}><h3>{label}</h3><p>Verification pending</p></section>)}</div>
      <h2>How impact will be counted</h2><p>Each reported total needs a time window, attendance denominator, deduplication method and source. Invitations, registrations, impressions and lesson completion are separate measures. Pre/post change alone does not establish a causal effect.</p><a href="/archive/education">View education records</a>
    </> : path==='/archive/partnerships' ? <>
      <h2>Confirm the relationship and its scope</h2><p>Outreach, introductions, discussions, signed agreements and completed delivery are different stages. A public partner attribution needs counterparty confirmation and approved wording. Logos require separate permission.</p><h2>Public directory</h2><p>No additional partner names or logos are published by this archive update. The private relationship register retains confirmations, unresolved proposals and removal requests for review.</p>
    </> : path==='/archive/publications' ? <>
      <h2>Research can conclude without a positive result</h2><p>Retained negative and inconclusive results are part of the research record. This archive does not claim journal acceptance or publication.</p><ul>{archiveRecords.filter(r=>['F4A-R001','F4A-R002'].includes(r.id)).map(r=><li key={r.id}><a href={archivePath(r.id)}>{r.title}</a> — {r.public_status}</li>)}</ul><h2>Before releasing a manuscript</h2><p>Bind the final manuscript to its protocol, retained results and reproducibility materials. Confirm authorship, consent, rights, limitations and the intended release route.</p>
    </> : <>
      <h2>One claim, one traceable record</h2><p>Each initiative has a stable identifier, recorded objective, explicit status, timeline and evidence boundary. Unknown dates, teams and outcomes remain unverified.</p><h2>Review before publication</h2><p>A responsible contributor confirms the artifact and attribution. A reviewer checks that each claim follows its evidence. Publication permissions and privacy review are recorded separately from scientific or operational completion.</p><h2>Research integrity</h2><p>Preserve failed, negative and inconclusive results. Changes after a completed evaluation require a disclosed successor protocol. Do not select favorable seeds, dates or comparisons after seeing outcomes.</p><h2>People and governance</h2><p>Editorial-board membership, reviewer acceptance and operational roles require confirmation before names are published. No board or staffed program is implied by this framework.</p><h2>Corrections</h2><p>Keep prior versions and record what changed, why, and which sources support the correction.</p><a href="/about/contact">Contact FinanceMeta</a>
    </>}
  </div>;
}

export function archivePageFor(path: string) {
  if (archiveSections.some(([,href])=>href===path)) return ()=><ArchiveDirectory path={path}/>;
  if (path==='/archive/2026') return Timeline;
  if (archiveExtraPages.some(([href])=>href===path)) return ()=><EvidencePage path={path}/>;
  const record=archiveRecords.find(r=>archivePath(r.id)===path);
  return record ? ()=><RecordPage record={record}/> : undefined;
}
