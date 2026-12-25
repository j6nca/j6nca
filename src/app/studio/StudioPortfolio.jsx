'use client'

import dynamic from 'next/dynamic'
import { Component, useCallback, useEffect, useRef, useState } from 'react'
import { allWork, basics, links, projects, visibleWork } from './data'
import { buildBeats, careerMask, clamp, sampleTimeline, stickerFor } from './timeline.mjs'
import { DEVICE, employerArt } from './device.mjs'
import styles from './studio.module.css'

const LaptopModel = dynamic(() => import('./LaptopModel'), { ssr: false })
const beats = buildBeats(visibleWork.length)

class VisualBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}


function date(value) {
  if (!value || value.toLowerCase() === 'present') return 'Present'
  const [year, month] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('en-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, 1)))
}

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className={styles.arrow} data-diagonal={diagonal}/>
}

function ProjectImage({ project, eager = false }) {
  return project.media
    // Existing local screenshots are the artwork; static export does not need image optimization.
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={project.media.src} alt={project.media.alt} loading={eager ? 'eager' : 'lazy'} />
    : <div className={styles.projectPlaceholder} aria-hidden="true"><span>{project.title.slice(0, 2).toLowerCase()}</span></div>
}

function Gallery({ onSelect }) {
  const [filter, setFilter] = useState('All')
  const filters = ['All', 'Kubernetes', 'Observability', 'AI', 'Tools', 'Infrastructure', '3D printing', 'Writing', 'Archive']
  const shown = filter === 'All' ? projects : projects.filter(p => p.category === filter)
  return <div className={styles.browser}>
    <div className={styles.browserBar}>
      <div className={styles.windowControls} aria-hidden="true"><i/><i/><i/></div>
      <div className={styles.address}><span>j6n.ca</span><span> / projects</span></div>
      <a href="https://github.com/j6nca" className={styles.browserLink} aria-label="GitHub profile"><Arrow diagonal /></a>
    </div>
    <div className={styles.browserBody}>
      <div className={styles.galleryHeader}>
        <div><p className={styles.mono}>Projects</p><h2 id="projects-title">Things I build.</h2></div>
        <p>Open-source tools, experiments, and things made out of curiosity.</p>
      </div>
      <div className={styles.filters} aria-label="Filter projects">
        {filters.map(f => <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <div className={styles.projectGrid}>
        {shown.map((project, i) => <button key={project.id} type="button" className={styles.projectCard} onClick={() => onSelect(project)}>
          <div className={styles.projectMedia}><ProjectImage project={project} eager={i < 6} /></div>
          <div className={styles.projectText}>
            <span className={styles.projectCategory}>{project.category}</span>
            <h3>{project.title} <Arrow diagonal /></h3>
            <p>{project.text}</p>
          </div>
        </button>)}
      </div>
    </div>
  </div>
}

function ProjectDialog({ project, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous; if (dialog.open) dialog.close() }
  }, [])
  return <dialog ref={ref} className={styles.dialog} onClose={onClose} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
    <div className={styles.dialogInner}>
      <button type="button" className={styles.close} aria-label="Close project" onClick={() => ref.current.close()}>×</button>
      <p className={styles.mono}>{project.category}</p>
      <h2>{project.title}</h2>
      <div className={styles.dialogMedia}><ProjectImage project={project} eager /></div>
      <p>{project.text}</p>
      {project.details?.map(t => <p key={t}>{t}</p>)}
      {!!project.tags?.length && <div className={styles.tags}>{project.tags.map(t => <span key={t}>{t}</span>)}</div>}
      {!!project.highlights?.length && <ul>{project.highlights.map(t => <li key={t}>{t}</li>)}</ul>}
      <div className={styles.dialogLinks}>{project.links?.map(([label, href]) => <a key={href} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{label} <Arrow diagonal /></a>)}</div>
    </div>
  </dialog>
}

function FallbackLaptop() {
  return <div className={styles.fallbackLaptop} aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className={styles.fallbackMark} src="/studio/employers/apple.png" alt="" />
    {allWork.slice(0, 7).map((job, i) => {
      const s = stickerFor(i), art = employerArt(job.name)
      return <span key={job.name} style={{ left: (s.x / DEVICE.width + .5) * 100 + '%', top: (s.z / DEVICE.depth + .5) * 100 + '%', width: s.width / DEVICE.width * 100 + '%', height: s.height / DEVICE.depth * 100 + '%', background: art?.background || '#fff', color:'#222', transform: 'translate(-50%,-50%) rotate(' + s.angle + 'rad)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {art ? <img src={art.src} alt="" /> : job.name.split(' (')[0]}
      </span>
    })}
  </div>
}

function Career({ job, index }) {
  const [expanded, setExpanded] = useState(false)
  return <div className={styles.experienceCopy}>
    <p className={styles.mono}>{date(job.startDate)} — {date(job.endDate)}</p>
    <h2>{job.name.split(' (')[0]}</h2>
    <h3>{job.position}</h3>
    <ul className={styles.highlights}>{job.highlights.slice(0, expanded ? undefined : 3).map(t => <li key={t}>{t}</li>)}</ul>
    {job.highlights.length > 3 && <button type="button" className={styles.textLink} aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? 'Show less' : 'More highlights'} <span aria-hidden="true">{expanded ? '−' : '+'}</span></button>}
    <a className={styles.textLink} href="/resume">Full résumé <Arrow diagonal /></a>
    <p className={styles.careerIndex}>{String(index+1).padStart(2,'0')} / {String(visibleWork.length).padStart(2,'0')}</p>
  </div>
}

export default function StudioPortfolio() {
  const root = useRef(null)
  const art = useRef(null)
  const scrollRef = useRef({ from:0, to:0, t:0, active:0 })
  const invalidateRef = useRef(null)
  const [active, setActive] = useState(0)
  const [canRender, setCanRender] = useState(false)
  const [dark, setDark] = useState(false)
  const [project, setProject] = useState(null)
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const appearance = window.matchMedia('(prefers-color-scheme: dark)')
    let saved
    try { saved = localStorage.getItem('studio-theme') } catch {}
    setDark(saved ? saved === 'dark' : appearance.matches)
    let webgl = false
    try {
      const c = document.createElement('canvas')
      const context = c.getContext('webgl2') || c.getContext('webgl')
      webgl = !!context
      context?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {}
    const update = () => { setReduce(motion.matches); setCanRender(webgl && !motion.matches) }
    update()
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  const toggleTheme = () => {
    const value = !dark
    setDark(value)
    try { localStorage.setItem('studio-theme', value ? 'dark' : 'light') } catch {}
  }

  const goTo = useCallback(id => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' })
  }, [reduce])
  const onChoose = useCallback(index => goTo('work-' + index), [goTo])

  useEffect(() => {
    const el = root.current
    const sections = Array.from(el.querySelectorAll('[data-beat]'))
    let raf = 0
    let offsets = []
    const measure = () => {
      offsets = sections.map(section => section.getBoundingClientRect().top + window.scrollY)
      schedule()
    }
    const update = () => {
      raf = 0
      const state = sampleTimeline(window.scrollY, offsets)
      scrollRef.current = state
      setActive(old => old === state.active ? old : state.active)
      const from = beats[state.from]?.kind, to = beats[state.to]?.kind
      const stage = beats[state.active]?.kind
      if (art.current) {
        let opacity = 1
        if (from === 'open' && to === 'projects') opacity = 1 - clamp((state.t - .25) / .65)
        if (from === 'projects') opacity = to === 'contact' ? clamp((state.t - .55) / .4) : 0
        art.current.style.opacity = String(opacity)
        art.current.dataset.interactive = String(stage === 'overview' || stage === 'experience')
        art.current.dataset.kind = stage
        art.current.style.setProperty('--career-mask', String(careerMask(beats[state.from], beats[state.to], state.t)))
      }
      invalidateRef.current?.()
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(update) }
    const observer = new ResizeObserver(measure)
    sections.forEach(section => observer.observe(section))
    window.addEventListener('scroll', schedule, { passive:true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [canRender])

  const selected = beats[active]
  const currentChapter = ['overview','experience','overhead'].includes(selected.kind) ? 'work' : ['open','projects'].includes(selected.kind) ? 'projects' : selected.id

  return <main ref={root} className={styles.studio} data-dark={dark} data-visual={canRender}>
    <header className={styles.header}>
      <a href="#hello" className={styles.brand} onClick={e => { e.preventDefault(); goTo('hello') }}>j6n<span>.</span></a>
      <div className={styles.headerActions}>
        <a href="/resume">Résumé <Arrow diagonal /></a>
        <button type="button" onClick={toggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? '☀' : '☾'}</button>
      </div>
    </header>
    <nav className={styles.chapterNav} aria-label="Portfolio chapters">
      {['hello','work','projects','contact'].map((id,i) =>
        <button type="button" key={id} onClick={() => goTo(id)} aria-current={currentChapter === id ? 'location' : undefined}>
          <span className={styles.chapterDot}/><span>{['Intro','Work','Projects','Contact'][i]}</span>
        </button>)}
    </nav>
    {canRender && <div ref={art} className={styles.art} aria-hidden="true">
      <VisualBoundary onError={() => setCanRender(false)}><LaptopModel beats={beats} scrollRef={scrollRef} invalidateRef={invalidateRef} employers={allWork} workCount={visibleWork.length} onChoose={onChoose} projects={projects} dark={dark}/></VisualBoundary>
    </div>}

    <section id="hello" data-beat className={styles.intro}>
      <div className={styles.introCopy}>
        <p className={styles.mono}>Hello, world.</p>
        <h1>{basics.name}<span>.</span></h1>
        <p>{basics.label} in Toronto. Building reliable systems, useful tools, and creative experiments.</p>
      </div>
      {!canRender && <FallbackLaptop />}
      <button className={styles.scrollCue} onClick={() => goTo('work')} type="button">Scroll to explore <Arrow /></button>
    </section>

    <section id="work" data-beat className={styles.overview}>
      <div className={styles.overviewCopy}><p className={styles.mono}>Work</p><h2>Where I’ve been.</h2></div>
      {!canRender && <FallbackLaptop />}
      <div className={styles.stickerLinks}>
        {visibleWork.map((job,i) => <button type="button" key={job.name} onClick={() => onChoose(i)}>{job.name.split(' (')[0]} <Arrow diagonal /></button>)}
        <a href="/resume">All experience <Arrow diagonal /></a>
      </div>
    </section>

    {visibleWork.map((job,i) => <section className={styles.experience} data-side="right" id={'work-' + i} key={job.name} data-beat>
      <Career job={job} index={i} />
    </section>)}

    <section id="return" data-beat className={styles.returnBeat}>
      <div><h2>Beyond work.</h2><p>Here’s what I’ve been building.</p></div>
    </section>
    <section id="open" data-beat className={styles.openBeat}>
      <div><p className={styles.mono}>Personal projects</p><h2>Let’s open it up.</h2></div>
    </section>

    <section id="projects" aria-labelledby="projects-title" data-beat className={styles.gallerySection}>
      <Gallery onSelect={setProject} />
      <button type="button" className={styles.nextLink} onClick={() => goTo('contact')}>Get in touch <Arrow /></button>
    </section>

    <section id="contact" data-beat className={styles.contact}>
      <div className={styles.contactCard}>
        <p className={styles.mono}>Contact</p>
        <h2>Let’s connect.</h2>
        <p>Have something interesting to build or talk about?</p>
        <div className={styles.contactLinks}>{links.map(([label,href]) => <a key={href} href={href}>{label}<Arrow diagonal /></a>)}</div>
      </div>
      {!canRender && <FallbackLaptop />}
      <footer>© {new Date().getFullYear()} Jonathan Ng <button type="button" onClick={() => goTo('hello')}>Back to top ↑</button></footer>
    </section>
    {project && <ProjectDialog project={project} onClose={() => setProject(null)} />}
  </main>
}
