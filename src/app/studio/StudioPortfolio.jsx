'use client'

import dynamic from 'next/dynamic'
import { Component, useCallback, useEffect, useRef, useState } from 'react'
import { allWork, basics, links, projects, visibleWork } from './data'
import { buildBeats, careerOverlayOpacity, sampleTimeline, lidStickers } from './timeline.mjs'
import { DEVICE, employerArt } from './device.mjs'
import { galleryScroll, screenDimensions } from './screen.mjs'
import ElasticGrid from './ElasticGrid'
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

const contactDetails = {
  github: 'M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.65 0c2.15-1.45 3.09-1.15 3.09-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z',
  linkedin: 'M4.8 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 9h3.6v12H3zM9.5 9H13v1.65C13.8 9.4 15 8.7 16.7 8.7c3.9 0 4.3 2.6 4.3 5.9V21h-3.6v-5.7c0-1.4-.03-3.2-2-3.2-2 0-2.3 1.5-2.3 3.1V21H9.5z',
  email: 'M3 5h18v14H3z M3 6l9 7 9-7',
  blog: 'M12 7v14 M12 7C9.5 4.5 6 4 3 5v14c3-1 6.5-.5 9 2 2.5-2.5 6-3 9-2V5c-3-1-6.5-.5-9 2Z M6 8.5c1.2 0 2.3.3 3.3.8 M6 12c1.2 0 2.3.3 3.3.8 M14.7 9.3c1-.5 2.1-.8 3.3-.8 M14.7 12.8c1-.5 2.1-.8 3.3-.8',
  resume: 'M6 2.5h8l4.5 4.5V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5Z M14 2.5V7h4.5 M8 11h7 M8 14.5h7 M8 18h4',
}
function ContactLink({label,href}) {
  const key=label.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')
  const path=contactDetails[key] || 'M10 13l4-4 M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0 M16 8l1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0'
  return <a href={href}><span className={styles.contactIcon}><svg viewBox="0 0 24 24" aria-hidden="true" fill={['github','linkedin'].includes(key)?'currentColor':'none'} stroke={['github','linkedin'].includes(key)?'none':'currentColor'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg></span><span className={styles.contactLabel}><strong>{label}</strong></span><Arrow diagonal /></a>
}

function ProjectImage({ project, eager = false }) {
  return project.media
    // Existing local screenshots are the artwork; static export does not need image optimization.
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={project.media.src} alt={project.media.alt} loading={eager ? 'eager' : 'lazy'} />
    : <div className={styles.projectPlaceholder} aria-hidden="true"><span>{project.title.slice(0, 2).toLowerCase()}</span></div>
}

function Gallery({ onSelect, bodyRef, contentRef, onContact }) {
  const [filter, setFilter] = useState('All')
  const filters = ['All', 'Kubernetes', 'Observability', 'AI', 'Tools', 'Infrastructure', '3D printing', 'Writing']
  const shown = filter === 'All' ? projects : projects.filter(p => p.category === filter)
  return <div className={styles.browser}>
    <div className={styles.browserBar}>
      <div className={styles.windowControls} aria-hidden="true"><i/><i/><i/></div>
      <div className={styles.address}><span>j6n.ca</span><span> / projects</span></div>
      <a href="https://github.com/j6nca" className={styles.browserLink} aria-label="GitHub profile"><Arrow diagonal /></a>
    </div>
    <div className={styles.browserBody} ref={bodyRef}>
      <div className={styles.galleryContent} ref={contentRef}>
      <div className={styles.galleryHeader}>
        <h2 id="projects-title">Projects</h2>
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
      <button type="button" className={styles.nextLink} onClick={onContact}>Get in touch <Arrow /></button>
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
    {lidStickers(allWork).map(({name, placement: s}) => {
      const art = employerArt(name)
      return <span key={name} data-diecut={!!art} style={{ left: (s.x / DEVICE.width + .5) * 100 + '%', top: (s.z / DEVICE.depth + .5) * 100 + '%', width: s.width / DEVICE.width * 100 + '%', height: s.height / DEVICE.depth * 100 + '%', background: art ? 'transparent' : '#fff', color:'#222', transform: 'translate(-50%,-50%) rotate(' + s.angle + 'rad)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {art ? <img src={art.src} alt="" /> : name.split(' (')[0]}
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
  const screenRef = useRef(null)
  const bodyRef = useRef(null)
  const contentRef = useRef(null)
  const [presentation, setPresentation] = useState(() => screenDimensions(1440,900))
  const [overflow, setOverflow] = useState(0)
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

  useEffect(() => {
    const resize = () => setPresentation(screenDimensions(document.documentElement.clientWidth,window.innerHeight))
    resize()
    window.addEventListener('resize',resize)
    return () => window.removeEventListener('resize',resize)
  }, [])

  useEffect(() => {
    if (!canRender || !bodyRef.current || !contentRef.current) return
    const body = bodyRef.current
    const measure = () => setOverflow(Math.max(0,body.scrollHeight-body.clientHeight))
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    observer.observe(contentRef.current)
    measure()
    return () => observer.disconnect()
  }, [canRender])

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
      const state = sampleTimeline(window.scrollY, offsets, window.innerHeight)
      scrollRef.current = state
      setActive(old => old === state.active ? old : state.active)
      const stage = beats[state.active]?.kind
      if (art.current) {
        art.current.dataset.interactive = String(stage === 'overview' || stage === 'experience')
        art.current.dataset.kind = stage
      }
      el.style.setProperty('--career-overlay', String(careerOverlayOpacity(beats[state.from], beats[state.to], state.t)))
      if (bodyRef.current) {
        const start=offsets[beats.findIndex(beat=>beat.kind==='projects')]
        const body=bodyRef.current
        body.scrollTop=galleryScroll(window.scrollY,start,body.scrollHeight-body.clientHeight)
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
  }, [canRender,overflow])

  const selected = beats[active]

  const galleryActive = ['projects','projects-end'].includes(selected.kind)
  useEffect(() => {
    if (screenRef.current) screenRef.current.inert = !galleryActive
  }, [galleryActive,canRender])

  // Tab focus can scroll an overflow-hidden container. Keep that movement
  // synchronized with the native document timeline rather than losing it.
  const syncGalleryFocus = event => {
    const item=event.target, body=bodyRef.current
    if (!galleryActive || !body || !body.contains(item)) return
    const start=document.getElementById('projects').getBoundingClientRect().top+window.scrollY
    const rect=body.getBoundingClientRect(), itemRect=item.getBoundingClientRect()
    const scale=rect.height/body.clientHeight
    if (!scale) return
    const top=body.scrollTop+(itemRect.top-rect.top)/scale
    const bottom=top+itemRect.height/scale
    const current=galleryScroll(window.scrollY,start,overflow)
    // Never move the page for focus already inside the visible browser area
    // (including a dialog returning focus to the clicked card).
    if(top>=current-2 && bottom<=current+body.clientHeight+2) return
    const desired=top<current?top:bottom-body.clientHeight
    window.scrollTo(0,start+galleryScroll(desired,0,overflow))
  }


  return <main ref={root} className={styles.studio} data-dark={dark} data-visual={canRender}>
    <ElasticGrid dark={dark}/>
    <header className={styles.header}>
      <a href="#hello" className={styles.brand} onClick={e => { e.preventDefault(); goTo('hello') }}>j6n</a>
      <div className={styles.headerActions}>
        <a href="/resume">Résumé <Arrow diagonal /></a>
        <button type="button" onClick={toggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>{dark ? '☀' : '☾'}</button>
      </div>
    </header>
    {canRender && <div ref={art} className={styles.art} aria-hidden="true">
      <VisualBoundary onError={() => setCanRender(false)}><LaptopModel beats={beats} scrollRef={scrollRef} invalidateRef={invalidateRef} employers={allWork} workCount={visibleWork.length} onChoose={onChoose} screenRef={screenRef} dark={dark}/></VisualBoundary>
    </div>}

    {canRender && <div ref={screenRef} className={styles.screenSurface}
      data-width={presentation.width} data-height={presentation.height}
      data-interactive={galleryActive} aria-hidden={!galleryActive}
      onFocusCapture={syncGalleryFocus}
      style={{width:presentation.width,height:presentation.height, '--screen-column': presentation.columnWidth ? presentation.columnWidth+'px' : '100%', '--screen-notch-height': presentation.height*.028+'px'}}>
      <Gallery onSelect={setProject} bodyRef={bodyRef} contentRef={contentRef} onContact={()=>goTo('contact')}/>
      <div className={styles.screenNotch} aria-hidden="true"/>
    </div>}

    <section id="hello" data-beat data-snap className={styles.intro}>
      <div className={styles.introCopy}>
        {/* The adjacent sender heading already identifies the portrait. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.introAvatar} src="/studio/portrait.webp" alt="" width={64} height={64} />
        <div className={styles.introMessage}>
          <h1>{basics.name}</h1>
          <p><code className={styles.introCode}>Hello World</code> 👋, I&apos;m a Site Reliability Engineer, and tinkerer from SYDE 2021 based in Toronto</p>
        </div>
      </div>
      {!canRender && <FallbackLaptop />}
      <button className={styles.scrollCue} onClick={() => goTo('work')} type="button">Scroll to explore <Arrow /></button>
    </section>

    <section id="work" data-beat data-snap className={styles.overview}>
      <div className={styles.overviewCopy}><h2>Work Experience</h2></div>
      {!canRender && <FallbackLaptop />}

    </section>

    {visibleWork.map((job,i) => <section className={styles.experience} data-side="right" id={'work-' + i} key={job.name} data-beat data-snap>
      <Career job={job} index={i} />
    </section>)}

    <section id="return" data-beat data-snap className={styles.returnBeat} aria-hidden="true"/>
    <section id="open" data-beat data-snap className={styles.openBeat} aria-hidden="true"/>

    {/* One oversized snap area lets visitors scroll every project before
        advancing to Contact; the internal beat starts camera exit at the end. */}
    <div className={styles.galleryTrack} data-snap>
      <section id="projects" data-beat className={styles.gallerySection}
        aria-labelledby={canRender ? undefined : 'projects-title'}
        style={canRender ? {height:overflow} : undefined}>
        {!canRender && <Gallery onSelect={setProject} onContact={()=>goTo('contact')}/>}
      </section>
      <section id="projects-end" data-beat className={styles.galleryExit} aria-hidden="true"/>
    </div>

    <section id="contact" data-beat data-snap className={styles.contact}>
      <div className={styles.contactCard}>
        <h2>Let’s Connect</h2>
        <div className={styles.contactLinks}>{links.map(([label,href]) => <ContactLink key={href} label={label} href={href}/>)}</div>
      </div>
      {!canRender && <FallbackLaptop />}
      <footer>© {new Date().getFullYear()} Jonathan Ng <button type="button" onClick={() => goTo('hello')}>Back to top ↑</button></footer>
    </section>
    {project && <ProjectDialog project={project} onClose={() => setProject(null)} />}
  </main>
}
