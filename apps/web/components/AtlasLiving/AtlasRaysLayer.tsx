'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import styles from './LivingCampus.module.css'

const LightRays = dynamic(() => import('./AtlasLightRays'), { ssr: false })

// Only allocate a GPU context when the panel is in view; CSS remains usable
// on unsupported WebGL devices and when the user requests reduced motion.
export default function AtlasRaysLayer() {
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!host.current || typeof IntersectionObserver === 'undefined') return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let intersecting = false
    const update = () => setVisible(intersecting && !motion.matches && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = !!entry?.isIntersecting
      update()
    }, { rootMargin: '80px' })
    observer.observe(host.current)
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return <div ref={host} className={styles.memberRays} aria-hidden="true">
    {visible && <LightRays raysOrigin="top-right" raysColor="#70BCD9" raysSpeed={0.34}
      lightSpread={0.66} rayLength={1.45} rayDensity={1.2} raySharpness={0.3}
      intensity={0.46} haze={0.14} glow={0.26} atmosphere={0.65}
      followMouse={true} mouseInfluence={0.06} cursorShadow={false}
      clickPulse={false} intro={false} maxDevicePixelRatio={0.8} opacity={0.66} />}
  </div>
}
