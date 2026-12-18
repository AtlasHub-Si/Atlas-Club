'use client'

import { useRef, type ReactNode, type PointerEvent } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import { getUriWithOrg, getConfig } from '@services/config/config'
import styles from './LivingCampus.module.css'
import AtlasGlareHover from './AtlasGlareHover'
import AtlasSpotlightCard from './AtlasSpotlightCard'
import AtlasUniverseScene from './AtlasUniverseScene'
import AtlasMembership, { AtlasJoinAction } from './AtlasMembership'
import AtlasGradientText from './AtlasGradientText'
import { isAtlasBrandEnabled } from './membershipConfig'

// Restrict this experience to the named Atlas organization or its explicitly
// opted-in single-tenant legacy default. Other tenants remain unchanged.
export function isAtlasLivingCampus(orgslug: string) {
  return isAtlasBrandEnabled(
    orgslug,
    getConfig('NEXT_PUBLIC_ATLAS_CLUBOS_BRAND', process.env.NEXT_PUBLIC_ATLAS_CLUBOS_BRAND ?? 'false'),
    {
      allowSingleTenantDefault: getConfig('NEXT_PUBLIC_ATLAS_CLUBOS_SINGLE_TENANT_DEFAULT'),
      tenancy: getConfig('LEARNHOUSE_TENANCY'),
      defaultOrg: getConfig('LEARNHOUSE_DEFAULT_ORG'),
    },
  )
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

export function AtlasLivingHome({ orgslug }: { orgslug: string }) {
  const c = useCopy()
  const rail = useRef<HTMLDivElement>(null)
  const slide = (direction: number) => {
    const el = rail.current
    if (!el) return
    const firstCard = el.firstElementChild
    const gap = Number.parseFloat(window.getComputedStyle(el).columnGap) || 18
    const step = (firstCard?.getBoundingClientRect().width || Math.max(240, el.clientWidth * 0.72)) + gap
    el.scrollBy({ left: direction * step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const library = getUriWithOrg(orgslug, '/library')
  const academy = getUriWithOrg(orgslug, '/courses')
  const destinations = [library, 'https://radar.atlashub.si', 'https://club.atlashub.si/projects/AEI-REPO-EXPLORER.html', academy, library, 'https://club.atlashub.si/projects/ATLAS-PROJECTS-HUB.html']
  return <div className={styles.campus} data-atlas-living="home">
    <section className={styles.hero} onPointerMove={pointerLight} onPointerLeave={resetLight} aria-label={c.eyebrow}>
      <div className={styles.heroScene}>
        <iframe className={styles.liveFrame} src="/atlas/living-scene/index.html" title="Atlas Living Core — interactive particles and luminous tubes" loading="eager" referrerPolicy="no-referrer" />
      </div>
      <div className={styles.heroCopy}><p className={styles.eyebrow}>{c.eyebrow}</p><h1>{c.lead}<em><AtlasGradientText className={styles.heroGradient} colors={['#f5e0b6','#d6b47e','#f8efd8','#9fc1cb']} animationSpeed={9} scale={2} yoyo direction="diagonal">{c.accent}</AtlasGradientText></em></h1><p className={styles.intro}>{c.text}</p><div className={styles.actions}><AtlasJoinAction orgslug={orgslug}/><Link className={styles.secondary} href={library}>{c.explore}<span aria-hidden="true">↗</span></Link><Link className={styles.secondary} href={academy}>{c.academy}</Link></div><a className={styles.portalLink} href="https://club.atlashub.si/entrar?tubes=1">{c.portal} <span aria-hidden="true">↗</span></a><div className={styles.diana}><Image src="/atlas/living-media/diana-avatar.webp" width={56} height={70} alt="Diana" unoptimized/><span><strong>Diana</strong><small>AtlasClub</small></span></div></div>
    </section>
    <section className={styles.portals} aria-label={c.title}><header className={styles.sectionHead}><div><h2>{c.title}</h2><p>{c.sub}</p></div><div className={styles.railControls}><button type="button" onClick={()=>slide(-1)} aria-label="Previous / Anterior">←</button><button type="button" onClick={()=>slide(1)} aria-label="Next / Seguinte">→</button></div></header>
      <div className={styles.grid} ref={rail} aria-label={c.title}>{c.pillars.map(([title,description],i)=>
        <AtlasGlareHover key={i} className={styles.portalShell} width="100%" height="auto" borderRadius="22px" glareColor={['#88e6ff','#8de7c6','#c5b7ff','#f1d29b','#a2eee1','#a8ceff'][i]} glareOpacity={.22} glareSize={27} transitionDuration={820} mode="hover">
          <Link href={destinations[i]} className={styles.portal} data-variant={i} onPointerMove={pointerLight} onPointerLeave={resetLight}>
            <div className={styles.universeVisual}>
              {i===3 || i===5 ? <Image className={styles.portalPhoto} src={i===3 ? "/atlas/living-media/club-learner.webp" : "/atlas/living-media/portal-clubatlas.webp"} alt="" fill sizes="(max-width:640px) 85vw, 420px" unoptimized/> : null}
              <AtlasUniverseScene variant={i}/>
            </div>
            <div className={styles.portalText}><h3>{title}</h3><p>{description}</p></div><span className={styles.arrow} aria-hidden="true">↗</span>
          </Link>
        </AtlasGlareHover>)}</div>
    </section>
    <AtlasMembership orgslug={orgslug}/>
    <div className={styles.clubBanner}><Image src="/atlas/living-media/banner.webp" width={1640} height={624} alt="AtlasClub — Quem tem, partilha. Quem precisa, pergunta." sizes="100vw" unoptimized /></div>
  </div>
}

export function AtlasSectionHeader({ orgslug, kind }: {orgslug:string;kind:'library'|'courses'}) {
  const c = useCopy()
  if (!isAtlasLivingCampus(orgslug)) return null
  return <section className={styles.sectionBanner} aria-label={c[kind]}><div className={styles.sectionAtmosphere} aria-hidden="true"><AtlasUniverseScene variant={kind==='library'?4:3}/></div><div className={styles.sectionText}><p className={styles.eyebrow}>ATLASCLUB</p><h2>{c[kind]}</h2><p>{kind==='library'?c.librarySub:c.coursesSub}</p><AtlasJoinAction orgslug={orgslug} compact/></div></section>
}

export function AtlasCardFrame({ orgslug, children }: { orgslug: string; children: ReactNode }) {
  if (!isAtlasLivingCampus(orgslug)) return <>{children}</>
  return <AtlasSpotlightCard className={styles.cardFrame} spotlightColor="#77bfd8" spotlightSize={210} intensity={.12} borderGlow={.72} proximity={0} smoothing={.24} flare={false}>{children}</AtlasSpotlightCard>
}

