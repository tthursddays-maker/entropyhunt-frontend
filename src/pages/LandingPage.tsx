import React from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '@/components/shell/AppShell'
import { useMissionConfig } from '@/state/missionConfig'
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

export const LandingPage: React.FC = () => {
  const navigate = useNavigate()
  const { config, updateConfig, resetConfig } = useMissionConfig()

  const snapshotKpis = [
    { label: 'Drones', value: String(config.droneCount), note: 'Swarm nodes', accent: false },
    {
      label: 'Grid',
      value: `${config.gridSize}×${config.gridSize}`,
      note: 'Partition cells',
      accent: false,
    },
    {
      label: 'Entropy',
      value: `${config.totalEntropy} H`,
      note: 'Initial uncertainty',
      accent: false,
    },
    { label: 'Consensus', value: 'BFT', note: 'Byzantine tolerant', accent: true },
  ]

  const handleNumberChange = (key: 'gridSize' | 'totalEntropy' | 'droneCount') =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = Number.parseInt(event.target.value, 10)
      if (!Number.isNaN(next)) updateConfig({ [key]: next })
    }

  const handleTextChange = (key: 'meshEndpoint' | 'snapshotUrl') =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      updateConfig({ [key]: event.target.value })
    }

  const rightSlot = (
    <div className={styles.statusPill}>
      <span className={styles.statusDot} aria-hidden="true" />
      <span>Mesh Online</span>
      <span className={styles.statusSep} aria-hidden="true" />
      <span className={styles.statusMono}>{config.meshEndpoint}</span>
    </div>
  )

  return (
    <AppShell rightSlot={rightSlot} footerMessage="Mission standby · select operating surface">
      <div className={styles.page}>
        <section className={styles.left} aria-labelledby="mission-title">
          <span className={styles.eyebrow}>Vertex Swarm Challenge · Track 02 · Search &amp; Rescue</span>
          <h1 id="mission-title" className={styles.title}>
            Search. <em>Rescue.</em><br />Zero Cloud.
          </h1>
          <p className={styles.lede}>
            A peer-to-peer drone swarm partitions disaster terrain, negotiates search zones through
            Byzantine-fault-tolerant consensus, and keeps the mission alive when a third of the fleet
            drops &mdash; delivering cryptographically-auditable proofs until the survivor is located.
          </p>

          <div className={styles.entryRow}>
            <button
              type="button"
              className={`${styles.entry} ${styles.entryPrimary}`}
              onClick={() => navigate('/live')}
            >
              <div className={styles.entryHead}>
                <span className={styles.entryLabel}>01 · Live Ops</span>
                <ArrowIcon />
              </div>
              <div>
                <div className={styles.entryTitle}>Fleet Telemetry</div>
                <div className={styles.entryDesc}>
                  Streaming mesh consensus, drone state, and failure events direct from the active
                  swarm over SSE.
                </div>
              </div>
            </button>

            <button
              type="button"
              className={styles.entry}
              onClick={() => navigate('/console')}
            >
              <div className={styles.entryHead}>
                <span className={styles.entryLabel}>02 · Operator Console</span>
                <ArrowIcon />
              </div>
              <div>
                <div className={styles.entryTitle}>Mission Control</div>
                <div className={styles.entryDesc}>
                  Drive the grid interactively, inject packet loss and node dropouts, and step
                  through the live coordination timeline.
                </div>
              </div>
            </button>
          </div>

          <div className={styles.specStrip}>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Coordination</span>
              <span className={styles.specValue}>
                LEADERLESS <em>BFT</em>
              </span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Recovery</span>
              <span className={styles.specValue}>f ≤ ⌊n/3⌋</span>
            </div>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>Link</span>
              <span className={styles.specValue}>Vertex Mesh</span>
            </div>
          </div>
        </section>

        <aside className={styles.right} aria-label="Mission parameters">
          <div className={styles.rightHead}>
            <div className={styles.rightHeadLabel}>
              <span>Mission Parameters</span>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={resetConfig}
                aria-label="Reset mission parameters"
              >
                Reset
              </button>
            </div>
            <div className={styles.rightTitle}>Deployment Profile</div>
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

          <div className={styles.configGrid}>
            <label className={styles.configField}>
              <span className={styles.configLabel}>Grid Size</span>
              <div className={styles.configInputWrap}>
                <input
                  type="number"
                  min={4}
                  max={24}
                  step={1}
                  value={config.gridSize}
                  onChange={handleNumberChange('gridSize')}
                  className={styles.configInput}
                  aria-label="Grid size"
                />
                <span className={styles.configUnit}>cells²</span>
              </div>
            </label>

            <label className={styles.configField}>
              <span className={styles.configLabel}>Total Entropy</span>
              <div className={styles.configInputWrap}>
                <input
                  type="number"
                  min={10}
                  max={1000}
                  step={10}
                  value={config.totalEntropy}
                  onChange={handleNumberChange('totalEntropy')}
                  className={styles.configInput}
                  aria-label="Total entropy budget"
                />
                <span className={styles.configUnit}>H</span>
              </div>
            </label>

            <label className={styles.configField}>
              <span className={styles.configLabel}>Drones</span>
              <div className={styles.configInputWrap}>
                <input
                  type="number"
                  min={2}
                  max={24}
                  step={1}
                  value={config.droneCount}
                  onChange={handleNumberChange('droneCount')}
                  className={styles.configInput}
                  aria-label="Drone count"
                />
                <span className={styles.configUnit}>units</span>
              </div>
            </label>

            <label className={`${styles.configField} ${styles.configFieldWide}`}>
              <span className={styles.configLabel}>Mesh Endpoint</span>
              <div className={styles.configInputWrap}>
                <input
                  type="text"
                  value={config.meshEndpoint}
                  onChange={handleTextChange('meshEndpoint')}
                  className={styles.configInput}
                  aria-label="Mesh endpoint"
                  spellCheck={false}
                />
              </div>
            </label>

            <label className={`${styles.configField} ${styles.configFieldWide}`}>
              <span className={styles.configLabel}>Snapshot URL</span>
              <div className={styles.configInputWrap}>
                <input
                  type="text"
                  value={config.snapshotUrl}
                  onChange={handleTextChange('snapshotUrl')}
                  className={styles.configInput}
                  aria-label="Snapshot URL"
                  spellCheck={false}
                />
              </div>
            </label>
          </div>

          <div className={styles.paramFoot}>
            <span className={styles.paramFootLabel}>Profile persists across surfaces</span>
            <span className={styles.paramFootValue}>
              {config.gridSize}×{config.gridSize} · {config.droneCount} drones · {config.totalEntropy} H
            </span>
          </div>
        </aside>
      </div>
    </AppShell>
  )
}

export default LandingPage
