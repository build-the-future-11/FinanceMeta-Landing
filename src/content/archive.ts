import inventory from './institutional-registry.json';

export const archive = inventory;
export interface ArchiveRecord {
  id: string; category: string; title: string; aliases: string[]; description: string;
  public_status: string; public_summary: string;
  timeline: {date: string; event: string}[]; deliverables: string[];
  public_links: {label: string; url: string}[]; related_ids: string[];
}
export const archiveRecords: ArchiveRecord[] = inventory.records;
export const archivePath = (id: string) => '/archive/records/' + id.toLowerCase();
export const archiveSections = [
  ['All records', '/archive', ''],
  ['Research', '/archive/research', 'research'],
  ['Labs & institutions', '/archive/institutions', 'institution'],
  ['Events & competitions', '/archive/events', 'event'],
  ['Education & impact', '/archive/education', 'education'],
  ['Community & media', '/archive/community', 'community'],
] as const;
export const archiveExtraPages = [
  ['/archive/2026', '2026 timeline', 'A chronology of documented materials and unresolved delivery evidence.'],
  ['/archive/impact', 'Impact evidence', 'How Finance4All distinguishes attendance, direct reach, partner reach and learning.'],
  ['/archive/partnerships', 'Partnership evidence', 'Relationships require confirmation and permission before public attribution.'],
  ['/archive/governance', 'Governance and editorial review', 'Review requirements for institutional records, research and public claims.'],
  ['/archive/publications', 'Research publication status', 'Retained manuscripts and publication status are tracked separately.'],
] as const;

export function filterArchive(records: ArchiveRecord[], query: string, category: string, status: string) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return records.filter(record => (!category || record.category === category) && (!status || record.public_status === status) &&
    terms.every(term => [record.id, record.title, ...record.aliases, record.description, record.public_status, record.public_summary].join(' ').toLocaleLowerCase().includes(term)));
}
