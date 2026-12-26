'use client'

import { useEffect, useRef } from 'react'
import { mountElasticGrid } from './elastic-grid.mjs'
import styles from './studio.module.css'

export default function ElasticGrid({ dark }) {
  const ref = useRef(null)
  // Remount on theme changes to resolve the current studio ink color.
  useEffect(() => mountElasticGrid(ref.current), [dark])
  return <canvas ref={ref} className={styles.elasticGrid} aria-hidden="true" />
}
