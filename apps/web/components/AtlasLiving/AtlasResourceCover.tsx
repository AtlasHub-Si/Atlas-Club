'use client'

import AtlasUniverseScene from './AtlasUniverseScene'
import styles from './LivingCampus.module.css'

// Only used where the content has no authored image, and never over media previews.
export default function AtlasResourceCover({ variant, fullHeight = false }: { variant: number; fullHeight?: boolean }) {
  return <div aria-hidden="true" className={styles.resourceCover} data-variant={variant} data-fullheight={fullHeight ? 'true' : 'false'}><AtlasUniverseScene variant={variant} hoverOnly/></div>
}
