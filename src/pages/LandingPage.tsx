import React from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '@/components/shell/AppShell'
import { landingPageData } from '@/data/landingData'
import styles from './LandingPage.module.css'

const ArrowIcon: React.FC = () => (
  <svg
    className={styles.entryArrow}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="square"
    aria-hidden="true"
  >
    <path d="M4 12L12 4" />
    <path d="M6 4h6v6" />
  </svg>
)

const ExternalIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M4 12L12 4" strokeLinecap="square" />
    <path d="M6 4h6v6" strokeLinecap="square" />
  </svg>
)

export const LandingPage: React.FC = () => {
  const navigate = useNavigate()
  const { summaryCards, events, runMeta, artifacts } = landingPageData

  const snapshotKpis = [
    { label: 'Drones', value: summaryCards[0]?.value ?? '5', note: 'Active swarm nodes', accent: false },
    { label: 'Grid', value: summaryCards[1]?.value ?? '10×10', note: 'Terrain cells', accent: false },
    { label: 'Duration', value: summaryCards[2]?.value ?? '60s', note: 'Last runtime', accent: false },
    { label: 'Consensus', value: 'BFT', note: 'Byzantine tolerant', accent: true },
  ]

  const rightSlot = (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'var(--ok)',
          boxShadow: '0 0 8px var(--ok)',
        }}
        aria-hidden="true"
      />
      <span>Systems Ready</span>
    </div>
  )

  return (
    <AppShell rightSlot={rightSlot} footerMessage="Mission control standby · select operating surface">
      <div className={styles.page}>
        <section className={styles.left} aria-labelledby="mission-title">
          <span className={styles.eyebrow}>Vertex Swarm Challenge · Track 02</span>
          <h1 id="mission-title" className={styles.title}>
            Autonomous<br />Search &amp; <em>Rescue</em>
          </h1>
          <p className={styles.lede}>
            A coordinated drone swarm divides disaster terrain, negotiates search
            zones through Byzantine-fault-tolerant consensus, and survives packet
            loss and node failure — emitting cryptographically-auditable proofs
            until a survivor is located.
          </p>

          <div className={styles.entryRow}>
            <button
              type="button"
              className={`${styles.entry} ${styles.entryPrimary}`}
              onClick={() => navigate('/live')}
            >
              <div className={styles.entryHead}>
                <span className={styles.entryLabel}>01 · Live</span>
                <ArrowIcon />
              </div>
              <div>
                <div className={styles.entryTitle}>Live Feed</div>
                <div className={styles.entryDesc}>
                  Real-time telemetry from a running simulation over SSE.
                  Watch consensus, mesh, and failure events as they occur.
                </div>
              </div>
            </button>

            <button
              type="button"
              className={styles.entry}
              onClick={() => navigate('/console')}
            >
              <div className={styles.entryHead}>
                <span className={styles.entryLabel}>02 · Console</span>
                <ArrowIcon />
              </div>
              <div>
                <div className={styles.entryTitle}>Operator Console</div>
                <div className={styles.entryDesc}>
                  Replay snapshots, drive the synthetic demo, induce failures,
                  and step through the coordination timeline.
                </div>
              </div>
            </button>
          </div>

          <div className={styles.specStrip}>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Last Run</span>
              <span className={styles.specValue}>
                SURVIVOR <em>LOCATED</em>
              </span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Proofs</span>
              <span className={styles.specValue}>47 / 47</span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Failures</span>
              <span className={styles.specValue}>1 recovered</span>
            </div>
          </div>
        </section>

        <aside className={styles.right} aria-label="Operational snapshot">
          <div className={styles.rightHead}>
            <div className={styles.rightHeadLabel}>
              <span>Last Verified Run</span>
              <span className={styles.rightHeadDot}>Nominal</span>
            </div>
            <div className={styles.rightTitle}>Operational Snapshot</div>
          </div>

          <div className={styles.kpiGrid}>
            {snapshotKpis.map((kpi) => (
              <div key={kpi.label} className={styles.kpiCell}>
                <span className={styles.kpiCellLabel}>{kpi.label}</span>
                <span
                  className={`${styles.kpiCellValue} ${kpi.accent ? styles.accent : ''}`}
                >
                  {kpi.value}
                </span>
                <span className={styles.kpiCellNote}>{kpi.note}</span>
              </div>
            ))}
          </div>

          <div className={styles.timeline}>
            <div className={styles.timelineHead}>
              <span>Event Timeline · Last Run</span>
              <span>{events.items.length} entries</span>
            </div>
            <ul className={styles.timelineList}>
              {events.items.map((event, index) => (
                <li key={index} className={styles.timelineItem}>
                  <span
                    className={`${styles.timelineBadge} ${styles[event.type]}`}
                  >
                    {event.label}
                  </span>
                  <span className={styles.timelineMsg}>{event.message}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.artifactStrip}>
            <span className={styles.artifactStripLabel}>Artifacts</span>
            {artifacts.links.map((link) => (
              <a key={link.label} className={styles.artifactLink} href={link.href}>
                {link.label}
                <ExternalIcon />
              </a>
            ))}
          </div>
        </aside>
      </div>
      {/* hidden for SEO/semantics */}
      <span style={{ display: 'none' }}>{runMeta}</span>
    </AppShell>
  )
}

export default LandingPage
