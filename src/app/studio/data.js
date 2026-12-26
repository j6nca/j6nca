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

// Only showcase the curated featured projects from the v5 graph. Older
// projects remain available in the résumé and previous portfolio.
const featured = [
  ['3d-space', '3D printing'], ['keeb-test', 'Tools'], ['orca-idle', 'AI'],
  ['beacon', 'Observability'], ['seaglass', 'Kubernetes'], ['kube-cats', 'Kubernetes'],
  ['nebula-md', 'Tools'], ['homelab', 'Infrastructure'], ['writing', 'Writing'],
]
export const projects = featured.map(([id, category]) => ({ id, category, ...content[id] }))
