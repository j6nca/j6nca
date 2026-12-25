import resume from '../resume/resume.json'
import { content } from '../canvas/content'
import { workLimit } from './timeline.mjs'

export const basics = resume.basics
export const allWork = resume.work
export const visibleWork = allWork.slice(0, workLimit(process.env.NEXT_PUBLIC_PORTFOLIO_WORK_LIMIT, allWork.length))
export const links = [
  ...basics.profiles.filter(p => p.url).map(p => [p.network, p.url]),
  ['Email', 'mailto:' + basics.email],
  ['Résumé', '/resume'],
  ['Blog', 'https://blog.j6n.ca'],
]

// Reuse the richer v5 cards and their actual screenshots first. The rest
// come directly from the résumé rather than silently dropping older work.
const featured = [
  ['3d-space', '3D printing'], ['keeb-test', 'Tools'], ['orca-idle', 'AI'],
  ['beacon', 'Observability'], ['seaglass', 'Kubernetes'], ['kube-cats', 'Kubernetes'],
  ['nebula-md', 'Tools'], ['homelab', 'Infrastructure'], ['writing', 'Writing'],
]
const key = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const seen = new Set(featured.map(([id]) => key(content[id].title)))
export const projects = [
  ...featured.map(([id, category]) => ({ id, category, ...content[id] })),
  ...resume.projects.filter(p => !seen.has(key(p.name))).map(p => ({
    id: 'resume-' + key(p.name), title: p.name, category: 'Archive', text: p.description,
    highlights: p.highlights || [], links: p.url ? [['Visit project', p.url]] : [],
  })),
]
