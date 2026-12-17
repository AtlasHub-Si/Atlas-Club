'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useOrgMembership } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { getUriWithOrg } from '@services/config/config'
import { atlasJoinIsInviteOnly, atlasSocialLinks } from './membershipConfig'
import styles from './LivingCampus.module.css'
import AtlasBorderGlow from './AtlasBorderGlow'
import AtlasRaysLayer from './AtlasRaysLayer'

const words = {
  pt: {
    headline: 'O conhecimento cresce quando é partilhado.',
    intro: 'Explora o Club livremente. Aderir gratuitamente permite criar o teu perfil e aceder aos recursos disponibilizados aos membros.',
    join: 'Fazer parte do AtlasClub', invite: 'Aderir por convite', login: 'Já sou membro', member: 'Explorar a biblioteca',
    memberMsg: 'Já fazes parte desta comunidade. Continua a descobrir os recursos a que tens acesso.',
    free: 'AtlasClub Free', freeDesc: 'Adesão gratuita, recursos para membros e aprendizagem em comunidade.',
    premium: 'AtlasClub Premium', premiumDesc: 'Formações avançadas, mentorias e experiências exclusivas.', future: 'Em preparação',
    channels: 'Acompanha o Club', contact: 'Contactar a equipa AtlasHub',
    header: 'Junta-te à comunidade para aceder aos recursos gratuitos destinados aos membros.',
  },
  en: {
    headline: 'Knowledge grows when it is shared.',
    intro: 'Explore the Club freely. Joining for free lets you create a profile and access resources made available to members.',
    join: 'Join AtlasClub', invite: 'Join by invitation', login: 'Already a member?', member: 'Explore the library',
    memberMsg: 'You are part of this community. Keep discovering the resources you can access.',
    free: 'AtlasClub Free', freeDesc: 'Free membership, member resources and shared learning.',
    premium: 'AtlasClub Premium', premiumDesc: 'Advanced training, mentoring and exclusive experiences.', future: 'In preparation',
    channels: 'Follow the Club', contact: 'Contact the AtlasHub team',
    header: 'Join the community to access free resources made available to members.',
  },
  fr: {
    headline: 'Le savoir grandit quand on le partage.',
    intro: 'Explorez le Club librement. Adhérez gratuitement pour créer votre profil et accéder aux ressources proposées aux membres.',
    join: 'Rejoindre AtlasClub', invite: 'Adhérer sur invitation', login: 'Déjà membre ?', member: 'Explorer la bibliothèque',
    memberMsg: 'Vous faites partie de cette communauté. Continuez à découvrir les ressources auxquelles vous avez accès.',
    free: 'AtlasClub Free', freeDesc: 'Adhésion gratuite, ressources membres et apprentissage collectif.',
    premium: 'AtlasClub Premium', premiumDesc: 'Formations avancées, mentorat et expériences exclusives.', future: 'En préparation',
    channels: 'Suivre le Club', contact: 'Contacter l’équipe AtlasHub',
    header: 'Rejoignez la communauté pour accéder aux ressources gratuites réservées aux membres.',
  },
  es: {
    headline: 'El conocimiento crece cuando se comparte.',
    intro: 'Explora el Club libremente. Únete gratis para crear tu perfil y acceder a los recursos disponibles para los miembros.',
    join: 'Unirse a AtlasClub', invite: 'Unirse por invitación', login: '¿Ya eres miembro?', member: 'Explorar la biblioteca',
    memberMsg: 'Ya formas parte de esta comunidad. Sigue descubriendo los recursos a los que tienes acceso.',
    free: 'AtlasClub Free', freeDesc: 'Membresía gratuita, recursos para miembros y aprendizaje en comunidad.',
    premium: 'AtlasClub Premium', premiumDesc: 'Formación avanzada, mentoría y experiencias exclusivas.', future: 'En preparación',
    channels: 'Sigue al Club', contact: 'Contactar con el equipo AtlasHub',
    header: 'Únete a la comunidad para acceder a los recursos gratuitos destinados a miembros.',
  },
}

function useMembership(orgslug: string) {
  const { i18n } = useTranslation()
  const lang = (i18n.resolvedLanguage || i18n.language || 'pt').split('-')[0]
  const c = words[lang as keyof typeof words] || words.pt
  const { org, isUserPartOfTheOrg } = useOrgMembership()
  const session = useLHSession()
  const loading = !org || !session || session.status === 'loading'
  const signedIn = session?.status === 'authenticated'
  const member = signedIn && isUserPartOfTheOrg
  const invite = atlasJoinIsInviteOnly(org?.config?.config)
  const join = getUriWithOrg(orgslug, '/signup')
  const login = getUriWithOrg(orgslug, '/login')
  const library = getUriWithOrg(orgslug, '/library')
  return { c, org, loading, signedIn, member, invite, join, login, library }
}

export function AtlasJoinAction({ orgslug, compact = false }: { orgslug: string; compact?: boolean }) {
  const m = useMembership(orgslug)
  if (m.loading || m.member) return null
  return compact
    ? <div className={styles.memberInline}><p>{m.c.header}</p><Link className={styles.secondary} href={m.join}>{m.invite ? m.c.invite : m.c.join}</Link></div>
    : <Link className={styles.primary} href={m.join}>{m.invite ? m.c.invite : m.c.join}<span aria-hidden="true">↗</span></Link>
}

export default function AtlasMembership({ orgslug }: { orgslug: string }) {
  const m = useMembership(orgslug)
  const channels = atlasSocialLinks(m.org?.socials, m.org?.links)
  return <section className={styles.memberPanel} aria-labelledby="atlas-membership-title">
    <AtlasRaysLayer/>
    <div className={styles.memberIntro}>
      <h2 id="atlas-membership-title">{m.c.headline}</h2>
      <p>{m.member ? m.c.memberMsg : m.c.intro}</p>
      {!m.loading && <div className={styles.actions}>
        {m.member ? <Link className={styles.primary} href={m.library}>{m.c.member}</Link> : <>
          <Link className={styles.primary} href={m.join}>{m.invite ? m.c.invite : m.c.join}<span aria-hidden="true">↗</span></Link>
          {!m.signedIn && <Link className={styles.secondary} href={m.login}>{m.c.login}</Link>}
        </>}
      </div>}
    </div>
    <div className={styles.memberOptions}>
      <AtlasBorderGlow className={styles.freeGlow} backgroundColor="#102d38" borderRadius={20} glowRadius={24} glowIntensity={0.72} glowColor="190 68 70" colors={['#75D9EA','#9CE8CE','#357A9D']} fillOpacity={0.26}><div className={styles.planContent}><h3>{m.c.free}</h3><p>{m.c.freeDesc}</p></div></AtlasBorderGlow>
      <AtlasBorderGlow className={styles.premiumGlow} backgroundColor="#222936" borderRadius={20} glowRadius={24} glowIntensity={0.66} glowColor="40 72 72" colors={['#E4BF83','#B79465','#7399B2']} fillOpacity={0.20}><div className={styles.planContent}><span>{m.c.future}</span><h3>{m.c.premium}</h3><p>{m.c.premiumDesc}</p></div></AtlasBorderGlow>
    </div>
    <div className={styles.memberChannels}>
      {channels.length > 0 && <div><h3>{m.c.channels}</h3><div className={styles.channelLinks}>{channels.map(channel => <a key={channel.url} href={channel.url} target="_blank" rel="noopener noreferrer">{channel.label} <span aria-hidden="true">↗</span></a>)}</div></div>}
      <a href="https://wa.me/5562991903462" target="_blank" rel="noopener noreferrer" className={styles.contactLink}>{m.c.contact} · WhatsApp <span aria-hidden="true">↗</span></a>
    </div>
  </section>
}
