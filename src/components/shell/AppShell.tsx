import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useMissionConfig } from '@/state/missionConfig'
import styles from './AppShell.module.css'

interface AppShellProps {
  children: React.ReactNode
  /** Right-hand header slot for page-specific controls (mode pill, etc.). */
  rightSlot?: React.ReactNode
  /** Overrides the default footer message. */
  footerMessage?: React.ReactNode
}

const NAV_ITEMS = [
  { to: '/', label: 'Mission' },
  { to: '/console', label: 'Console' },
  { to: '/live', label: 'Live' },
]

const AppShell: React.FC<AppShellProps> = ({ children, rightSlot, footerMessage }) => {
  const location = useLocation()
  const { config } = useMissionConfig()

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>

      <header className={styles.header} role="banner">
        <div className={styles.brand} aria-label="EntropyHunt">
          <div className={styles.brandMark} aria-hidden="true">
            <span className={styles.brandDot} />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>EntropyHunt</span>
            <span className={styles.brandMeta}>SAR Swarm · Track 02</span>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={[styles.navItem, active ? styles.navItemActive : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className={styles.rightSlot}>{rightSlot}</div>
      </header>

      <main id="main" className={styles.main} role="main">
        {children}
      </main>

      <footer className={styles.footer} role="contentinfo">
        <div className={styles.footerLeft}>
          <span className={styles.footerPulse} aria-hidden="true" />
          <span aria-live="polite" aria-atomic="true">
            {footerMessage ?? 'System nominal · vertex mesh operational'}
          </span>
        </div>
        <div className={styles.footerRight}>
          <span className={styles.footerTag}>CH:02</span>
          <span className={styles.footerSep} />
          <span className={styles.footerTag}>GRID {config.gridSize}×{config.gridSize}</span>
          <span className={styles.footerSep} />
          <span className={styles.footerTag}>N={config.droneCount}</span>
          <span className={styles.footerSep} />
          <span className={styles.footerTag}>MESH OK</span>
        </div>
      </footer>
    </div>
  )
}

export default AppShell
