import { labs, projects, cohorts, publications, publicationPath, episodes, events, people, chapters } from './research';
export const researchRoutes = [
 ...episodes.map(e=>({path:`/podcast/${e.slug}`,title:e.title,description:e.summary})),
 ...events.map(e=>({path:`/events/${e.slug}`,title:e.title,description:e.description})),
 ...people.map(p=>({path:`/about/team/${p.slug}`,title:p.name,description:p.bio})),
 ...chapters.map(c=>({path:`/network/chapters/${c.slug}`,title:c.name,description:c.location})),
 ...labs.map(l=>({path:`/research/labs/${l.slug}`,title:l.title,description:l.thesis})),
 ...projects.map(p=>({path:`/research/projects/${p.slug}`,title:p.name,description:p.question})),
 ...cohorts.map(c=>({path:`/research/cohorts/${c.slug}`,title:c.title,description:c.question})),
 ...publications.map(p=>({path:publicationPath(p),title:p.title,description:p.abstract})),
];
export const readingCatalog = [
 ...projects.map(p=>({href:`/research/projects/${p.slug}`,title:p.name,description:p.question,type:'Research record',detail:p.status})),
 ...publications.map(p=>({href:publicationPath(p),title:p.title,description:p.abstract,type:'Explainer',detail:`${p.readMinutes} min read`})),
];
