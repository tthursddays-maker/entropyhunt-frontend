import React from 'react'
import type { Drone } from '@/types/console'
import styles from '@/styles/console.module.css'

interface DroneRosterProps {
  drones: Drone[]
  grid: { certainty: number }[][]
  onKillDrone: (droneId: string) => void
  canKill: boolean
}

function entropyValue(certainty: number): number {
  if (certainty <= 0 || certainty >= 1) return 0
  return -(certainty * Math.log2(certainty) + (1 - certainty) * Math.log2(1 - certainty))
}

function mapBackendStatus(rawStatus: string): string {
  return (
    {
      transiting: 'transit',
      claiming: 'transit',
      claim_won: 'searching',
      claim_lost: 'transit',
      stale: 'offline',
    } as Record<string, string>
  )[rawStatus] || rawStatus || 'idle'
}

const KillIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="square" />
  </svg>
)

const DroneRoster: React.FC<DroneRosterProps> = ({ drones, grid, onKillDrone, canKill }) => {
  return (
    <div className={styles.sideBlock}>
      <div className={styles.sideHead}>
        Drone Roster
        <span className={styles.sideHeadMeta}>
          {drones.filter((d) => !d.stale).length}/{drones.length} online
        </span>
      </div>
      <div className={styles.sideBody}>
        {drones.map((drone) => {
          const displayStatus = mapBackendStatus(drone.status)
          const chipClass = drone.stale
            ? styles.chipD
            : displayStatus === 'searching'
              ? styles.chipS
              : displayStatus === 'transit'
                ? styles.chipT
                : styles.chipI
          const chipText = drone.stale
            ? 'offline'
            : displayStatus === 'searching'
              ? 'search'
              : displayStatus === 'transit'
                ? 'transit'
                : 'idle'
          const currentEntropy = entropyValue(grid[drone.y]?.[drone.x]?.certainty ?? 0.5).toFixed(
            2,
          )
          const target =
            drone.tx == null || drone.ty == null ? '[--,--]' : `[${drone.tx},${drone.ty}]`
          const battery = drone.battery != null ? `${drone.battery}%` : '--'

          const handleKill = (e: React.MouseEvent) => {
            e.stopPropagation()
            if (!canKill || drone.stale) return
            onKillDrone(drone.id)
          }

          return (
            <div
              key={drone.id}
              className={`${styles.droneRow} ${drone.stale ? styles.stale : ''}`}
            >
              <div className={styles.drDot} style={{ background: drone.color }} />
              <div className={styles.drInfo}>
                <span className={styles.drName}>{drone.id}</span>
                <span className={styles.drMeta}>
                  [{drone.x},{drone.y}] → {target} · H={currentEntropy} · cells={drone.cells}
                  {drone.battery != null ? ` · bat ${battery}` : ''}
                </span>
              </div>
              <span className={`${styles.chip} ${chipClass}`}>{chipText}</span>
              <button
                type="button"
                className={styles.killBtn}
                onClick={handleKill}
                disabled={!canKill || drone.stale}
                aria-label={`Kill ${drone.id}`}
                title={canKill ? `Kill ${drone.id}` : 'Kill available in synthetic mode only'}
              >
                <KillIcon />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default React.memo(DroneRoster)
