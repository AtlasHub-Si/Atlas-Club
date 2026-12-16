'use client'

import { useId, type ReactNode, type PointerEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import { getUriWithOrg } from '@services/config/config'
import styles from './LivingCampus.module.css'

// Restrict this experience to the existing Atlas-branded build and the
// documented Atlas organization. Other tenants and dashboard routes stay unchanged.
export function isAtlasLivingCampus(orgslug: string) {
  return process.env.NEXT_PUBLIC_ATLAS_CLUBOS_BRAND === 'true' && orgslug === 'atlas-club'
}

type Copy = { eyebrow: string; lead: string; accent: string; text: string; explore: string; academy: string; portal: string; title: string; sub: string; library: string; librarySub: string; courses: string; coursesSub: string; pillars: readonly [string, string][] }
const pt: Copy = {
  eyebrow: 'ATLASCLUB / TECH · IA · COMUNIDADE', lead: 'O futuro não se espera.', accent: 'Constrói-se em conjunto.',
  text: 'Quem tem, partilha. Quem precisa, pergunta. Conhecimento, aprendizagem e projetos reais de inteligência artificial.',
  explore: 'Explorar a biblioteca', academy: 'Conhecer a academia', portal: 'Portal Living Core',
  title: 'Seis universos. Uma comunidade.', sub: 'Escolhe o teu percurso de descoberta.',
  library: 'Biblioteca viva', librarySub: 'Explora recursos, coleções e conhecimento organizado.',
  courses: 'Atlas Academy', coursesSub: 'Descobre os percursos de aprendizagem disponíveis para ti.',
  pillars: [['Arquitetura SI Agêntica','Organizações AI-Native, agentes e sistemas.'],['Atlas Radar & AtlasNews','Inteligência editorial e notícias.'],['Engineering Intelligence','Investigação técnica e projetos open source.'],['Atlas Academy','Formações e aprendizagem prática.'],['Curadoria & Seleções','Recursos e referências para explorar.'],['AtlasHub Projects','Experiências, projetos e colaboração.']]
}
const en: Copy = {
  eyebrow: 'ATLASCLUB / TECH · AI · COMMUNITY', lead: 'The future is not waiting.', accent: 'We build it together.',
  text: 'Share what you know. Ask what you need. Knowledge, learning and real artificial intelligence projects.',
  explore: 'Explore the library', academy: 'Discover the academy', portal: 'Living Core portal',
  title: 'Six worlds. One community.', sub: 'Choose your path of discovery.',
  library: 'Living library', librarySub: 'Explore resources, collections and organized knowledge.',
  courses: 'Atlas Academy', coursesSub: 'Discover the learning paths available to you.',
  pillars: [['Agentic SI Architecture','AI-native organizations, agents and systems.'],['Atlas Radar & AtlasNews','Editorial intelligence and news.'],['Engineering Intelligence','Technical research and open-source projects.'],['Atlas Academy','Training and practical learning.'],['Curation & Selections','Resources and references to explore.'],['AtlasHub Projects','Experiments, projects and collaboration.']]
}
const fr: Copy = {
  eyebrow: 'ATLASCLUB / TECH · IA · COMMUNAUTÉ', lead: 'L’avenir ne s’attend pas.', accent: 'Il se construit ensemble.',
  text: 'Partagez vos connaissances, posez vos questions. Apprentissage et projets réels en intelligence artificielle.',
  explore: 'Explorer la bibliothèque', academy: 'Découvrir l’académie', portal: 'Portail Living Core',
  title: 'Six univers. Une communauté.', sub: 'Choisissez votre parcours de découverte.',
  library: 'Bibliothèque vivante', librarySub: 'Explorez les ressources, les collections et les connaissances.',
  courses: 'Atlas Academy', coursesSub: 'Découvrez les parcours de formation qui vous sont accessibles.',
  pillars: [['Architecture SI agentique','Organisations AI-native, agents et systèmes.'],['Atlas Radar & AtlasNews','Veille éditoriale et actualités.'],['Engineering Intelligence','Recherche technique et projets open source.'],['Atlas Academy','Formation et apprentissage pratique.'],['Curation & Sélections','Ressources et références à explorer.'],['AtlasHub Projects','Expériences, projets et collaboration.']]
}
const es: Copy = {
  eyebrow: 'ATLASCLUB / TECH · IA · COMUNIDAD', lead: 'El futuro no se espera.', accent: 'Se construye en conjunto.',
  text: 'Comparte lo que sabes. Pregunta lo que necesitas. Conocimiento, aprendizaje y proyectos reales de inteligencia artificial.',
  explore: 'Explorar la biblioteca', academy: 'Conocer la academia', portal: 'Portal Living Core',
  title: 'Seis universos. Una comunidad.', sub: 'Elige tu camino de descubrimiento.',
  library: 'Biblioteca viva', librarySub: 'Explora recursos, colecciones y conocimiento organizado.',
  courses: 'Atlas Academy', coursesSub: 'Descubre las rutas de aprendizaje disponibles para ti.',
  pillars: [['Arquitectura SI agéntica','Organizaciones AI-native, agentes y sistemas.'],['Atlas Radar & AtlasNews','Inteligencia editorial y noticias.'],['Engineering Intelligence','Investigación técnica y proyectos open source.'],['Atlas Academy','Formación y aprendizaje práctico.'],['Curaduría y Selecciones','Recursos y referencias para explorar.'],['AtlasHub Projects','Experimentos, proyectos y colaboración.']]
}
function useCopy() {
  const { i18n } = useTranslation()
  const lang = (i18n.resolvedLanguage || i18n.language || 'pt').split('-')[0]
  return lang === 'fr' ? fr : lang === 'es' ? es : lang === 'en' ? en : pt
}

function pointerLight(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const bounds = e.currentTarget.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return
  e.currentTarget.style.setProperty('--atlas-x', ((e.clientX - bounds.left) / bounds.width * 100).toFixed(1) + '%')
  e.currentTarget.style.setProperty('--atlas-y', ((e.clientY - bounds.top) / bounds.height * 100).toFixed(1) + '%')
}
function resetLight(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty('--atlas-x')
  e.currentTarget.style.removeProperty('--atlas-y')
}

// Independent SVG composition; no third-party shader or component source.
function FlowArt({ compact = false }: { compact?: boolean }) {
  const id = useId()
  const rim = id + '-rim'
  const flow = id + '-flow'
  return <svg className={compact ? styles.compactArt : styles.flowArt} viewBox="0 0 760 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={rim} x1="0%" y1="80%" x2="100%" y2="0%"><stop stopColor="#10283e"/><stop offset=".38" stopColor="#58d9e4"/><stop offset=".68" stopColor="#2a64b7"/><stop offset="1" stopColor="#e6bc79"/></linearGradient>
      <linearGradient id={flow}><stop stopColor="#e6bc79" stopOpacity="0"/><stop offset=".48" stopColor="#e6bc79"/><stop offset=".58" stopColor="#e1f9ff"/><stop offset="1" stopColor="#36bdd0" stopOpacity="0"/></linearGradient>
    </defs>
    {Array.from({length: 8}, (_, i) => <g key={i} transform={'translate(' + (i * 13 - 40) + ' ' + (i * 12 - 45) + ')'}>
      <path d="M-90 390 C 78 26, 252 458, 421 239 S 668 9, 850 176" fill="none" stroke={'url(#'+rim+')'} strokeWidth={i % 3 === 0 ? 5 : 1.3} opacity={.26 + i * .055}/>
      <path className={styles.energy} style={{animationDelay: '-' + i * 1.4 + 's'}} d="M-90 390 C 78 26, 252 458, 421 239 S 668 9, 850 176" fill="none" stroke={'url(#'+flow+')'} strokeWidth="2" strokeDasharray="60 680" pathLength="740"/>
    </g>)}
    <g fill="none" stroke="#a0d9ec" strokeOpacity=".23"><ellipse cx="463" cy="252" rx="178" ry="132" transform="rotate(-27 463 252)"/><ellipse cx="463" cy="252" rx="218" ry="159" transform="rotate(25 463 252)"/><circle cx="463" cy="252" r="188" strokeDasharray="2 9"/></g>
    {Array.from({length:24},(_,i)=><circle key={i} cx={30+(i*149)%700} cy={30+(i*107)%460} r={i%6===0?2:1} fill={i%3===0?'#e6bc79':'#7dd8eb'} opacity=".56"/>)}
  </svg>
}

function PortalArt({ variant }: { variant: number }) {
  const id = useId()
  const gradient = id + '-g'
  const colors = ['#67d2e9','#99c9e7','#bca3ef','#e3bc7d','#79c5b6','#e2c28f']
  const ink = colors[variant] || colors[0]
  return <svg className={styles.portalArt} viewBox="0 0 320 200" aria-hidden="true" focusable="false">
    <defs><linearGradient id={gradient} x1="0%" y1="100%" x2="100%" y2="0%"><stop stopColor="#0d2238"/><stop offset=".65" stopColor={ink}/><stop offset="1" stopColor="#f5f4e7"/></linearGradient></defs>
    <g fill="none" stroke={ink} strokeOpacity=".2">{Array.from({length:6},(_,i)=><ellipse key={i} cx="220" cy="96" rx={30+i*18} ry={19+i*12} transform={'rotate('+(variant*19-28)+' 220 96)'}/>)}</g>
    <g stroke={'url(#'+gradient+')'} strokeWidth="1.4" fill="none">
      {variant===0 ? <>{Array.from({length:8},(_,i)=><path key={i} d={'M220 96 L'+(220+84*Math.cos(i*Math.PI/4))+' '+(96+68*Math.sin(i*Math.PI/4))+' L'+(220+38*Math.cos((i+1)*Math.PI/4))+' '+(96+30*Math.sin((i+1)*Math.PI/4))+' Z'}/>)}<circle cx="220" cy="96" r="23"/></>
      :variant===1 ? <><circle cx="220" cy="96" r="62"/><ellipse cx="220" cy="96" rx="28" ry="62"/><path d="M158 96h124M173 62q47 25 94 0M173 130q47-25 94 0M220 96l59-26"/><circle cx="279" cy="70" r="4" fill={ink}/></>
      :variant===2 ? <>{Array.from({length:7},(_,i)=><path key={i} d={'M'+(160+i*17)+' 148 L'+(198+i*7)+' '+(30+i*11)+' L'+(276-i*7)+' '+(64+i*8)+' Z'}/>)}</>
      :variant===3 ? <><path d="M155 70l65-24 65 24-65 26zM170 83v39l50 24 50-24V83M220 96v50M285 70v61"/><path d="M155 139l65 25 65-25M155 151l65 25 65-25" opacity=".55"/></>
      :variant===4 ? <>{Array.from({length:5},(_,i)=><rect key={i} x={168+i*10} y={42+i*12} width="88" height="77" rx="4" transform={'rotate('+(i*7-14)+' 220 96)'}/>)}</>
      :<>{Array.from({length:5},(_,i)=><g key={i} transform={'rotate('+(i*72)+' 220 96)'}><path d="M220 96l-34-58 34-18 34 18z"/><circle cx="220" cy="20" r="3" fill={ink}/></g>)}<circle cx="220" cy="96" r="14"/></>}
    </g>
  </svg>
}

export function AtlasLivingHome({ orgslug }: { orgslug: string }) {
  const c = useCopy()
  const library = getUriWithOrg(orgslug, '/library')
  const academy = getUriWithOrg(orgslug, '/courses')
  const destinations = [library, 'https://radar.atlashub.si', 'https://club.atlashub.si/projects/AEI-REPO-EXPLORER.html', academy, library, 'https://club.atlashub.si/projects/ATLAS-PROJECTS-HUB.html']
  return <div className={styles.campus} data-atlas-living="home">
    <section className={styles.hero} onPointerMove={pointerLight} onPointerLeave={resetLight} aria-label={c.eyebrow}>
      <div className={styles.heroScene} aria-hidden="true"><FlowArt/><div className={styles.orbit}/><div className={styles.mark}><Image src="/atlas/atlas-clubos-mark.svg" width={144} height={144} alt="" priority className={styles.brandMark}/></div><span className={styles.sceneIndex}>ATLAS / 01</span></div>
      <div className={styles.heroCopy}><p className={styles.eyebrow}>{c.eyebrow}</p><h1>{c.lead}<em>{c.accent}</em></h1><p className={styles.intro}>{c.text}</p><div className={styles.actions}><Link className={styles.primary} href={library}>{c.explore}<span aria-hidden="true">↗</span></Link><Link className={styles.secondary} href={academy}>{c.academy}</Link></div><a className={styles.portalLink} href="https://club.atlashub.si/entrar?tubes=1">{c.portal} <span aria-hidden="true">↗</span></a></div>
    </section>
    <section className={styles.portals} aria-label={c.title}><header className={styles.sectionHead}><div><p className={styles.eyebrow}>ATLAS / 02 — DISCOVERY</p><h2>{c.title}</h2></div><p>{c.sub}</p></header>
      <div className={styles.grid}>{c.pillars.map(([title,description],i)=><Link key={i} href={destinations[i]} className={styles.portal} data-variant={i} onPointerMove={pointerLight} onPointerLeave={resetLight}><PortalArt variant={i}/><span className={styles.number}>0{i+1}</span><div className={styles.portalText}><h3>{title}</h3><p>{description}</p></div><span className={styles.arrow} aria-hidden="true">↗</span></Link>)}</div>
    </section>
  </div>
}

export function AtlasSectionHeader({ orgslug, kind }: {orgslug:string;kind:'library'|'courses'}) {
  const c = useCopy()
  if (!isAtlasLivingCampus(orgslug)) return null
  return <section className={styles.sectionBanner} aria-label={c[kind]}><FlowArt compact/><div><p className={styles.eyebrow}>ATLASCLUB / {kind === 'library' ? 'KNOWLEDGE' : 'LEARNING'}</p><h2>{c[kind]}</h2><p>{kind==='library'?c.librarySub:c.coursesSub}</p></div></section>
}

export function AtlasCardFrame({ orgslug, children }: { orgslug: string; children: ReactNode }) {
  if (!isAtlasLivingCampus(orgslug)) return <>{children}</>
  return <div className={styles.cardFrame} onPointerMove={pointerLight} onPointerLeave={resetLight}>{children}</div>
}
