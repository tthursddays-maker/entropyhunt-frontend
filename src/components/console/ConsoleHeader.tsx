import React, { useEffect, useRef, useState } from 'react'
import styles from '@/styles/console.module.css'

interface ConsoleToolbarProps {
  sourceMode: string
  liveUrl: string
  onLiveUrlChange: (value: string) => void
  onConnectLive: () => void
  onDisconnectLive: () => void
  onClearReplay: () => void
  onDropPackets: () => void
  onToggleAutoDemo: () => void
  onKillRandom: () => void
  onReviveAll: () => void
  onFileLoad: (file: File) => void
  isLiveConnected: boolean
  isReplayLoaded: boolean
  packetDropActive: boolean
  autoDemoEnabled: boolean
}

const MoreIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
    <circle cx="3" cy="8" r="1.3" />
    <circle cx="8" cy="8" r="1.3" />
    <circle cx="13" cy="8" r="1.3" />
  </svg>
)

const UploadIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M8 2v8M4.5 5.5L8 2l3.5 3.5" strokeLinecap="square" />
    <path d="M3 13h10" strokeLinecap="square" />
  </svg>
)

const ConsoleToolbar: React.FC<ConsoleToolbarProps> = ({
  sourceMode,
  liveUrl,
  onLiveUrlChange,
  onConnectLive,
  onDisconnectLive,
  onClearReplay,
  onDropPackets,
  onToggleAutoDemo,
  onKillRandom,
  onReviveAll,
  onFileLoad,
  isLiveConnected,
  isReplayLoaded,
  packetDropActive,
  autoDemoEnabled,
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handler = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const escHandler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', escHandler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', escHandler)
    }
  }, [menuOpen])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFileLoad(file)
    e.target.value = ''
  }

  const runWith = <T,>(fn: () => T) => {
    fn()
    setMenuOpen(false)
  }

  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Console controls">
      <span className={styles.toolbarLabel}>Source</span>
      <span
        className={`${styles.modePill} ${styles[sourceMode] ?? styles.synthetic}`}
        aria-live="polite"
      >
        {sourceMode === 'live'
          ? 'Live Mesh'
          : sourceMode === 'replay'
            ? 'Archive'
            : 'Local Sandbox'}
      </span>

      <span className={styles.toolbarSpacer} />

      {/* Contextual primary action depending on current mode */}
      {sourceMode === 'synthetic' && (
        <>
          <button
            type="button"
            className={`${styles.btn} ${packetDropActive ? styles.btnActive : ''}`}
            onClick={onDropPackets}
            aria-pressed={packetDropActive}
          >
            {packetDropActive ? 'Packet Loss 20%' : 'Induce Packet Loss'}
          </button>
          <button
            type="button"
            className={`${styles.btn} ${autoDemoEnabled ? styles.btnActive : ''}`}
            onClick={onToggleAutoDemo}
            aria-pressed={autoDemoEnabled}
          >
            {autoDemoEnabled ? 'Scenario · Running' : 'Run Scenario'}
          </button>
        </>
      )}

      {sourceMode === 'replay' && (
        <button type="button" className={styles.btn} onClick={onClearReplay}>
          Close Archive
        </button>
      )}

      {sourceMode === 'live' && (
        <>
          <input
            className={styles.liveInput}
            value={liveUrl}
            onChange={(e) => onLiveUrlChange(e.target.value)}
            aria-label="Live snapshot URL"
          />
          <button type="button" className={styles.btn} onClick={onDisconnectLive}>
            Stop Live
          </button>
        </>
      )}

      {/* Overflow menu — secondary and destructive controls behind a single deliberate interaction */}
      <div className={styles.menuWrap} ref={menuRef}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnIcon}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="More controls"
        >
          <MoreIcon />
        </button>

        {menuOpen && (
          <div className={styles.menu} role="menu">
            <div className={styles.menuHeader}>Data Source</div>

            <label className={`${styles.menuItem} ${styles.fileBtn}`} role="menuitem">
              <span>
                <UploadIcon />
                <span style={{ marginLeft: 8 }}>Load Archive (.json)</span>
              </span>
              <input type="file" accept="application/json" onChange={handleFileChange} />
            </label>

            {isReplayLoaded && (
              <button
                type="button"
                className={styles.menuItem}
                onClick={() => runWith(onClearReplay)}
                role="menuitem"
              >
                <span>Close Archive</span>
              </button>
            )}

            {sourceMode !== 'live' && (
              <button
                type="button"
                className={styles.menuItem}
                onClick={() => runWith(onConnectLive)}
                role="menuitem"
              >
                <span>Attach Live Mesh</span>
              </button>
            )}

            {sourceMode === 'synthetic' && (
              <>
                <div className={styles.menuDivider} />
                <div className={styles.menuHeader}>Failure Injection</div>
                <button
                  type="button"
                  className={styles.menuItem}
                  onClick={() => runWith(onReviveAll)}
                  role="menuitem"
                >
                  <span>Revive All Drones</span>
                </button>
                <button
                  type="button"
                  className={`${styles.menuItem} ${styles.menuItemDanger}`}
                  onClick={() => runWith(onKillRandom)}
                  role="menuitem"
                >
                  <span>Kill Random Drone</span>
                </button>
              </>
            )}

            {sourceMode === 'live' && (
              <>
                <div className={styles.menuDivider} />
                <div className={styles.menuHeader}>Mesh Endpoint</div>
                <div style={{ padding: '6px 10px' }}>
                  <input
                    className={styles.liveInput}
                    style={{ width: '100%' }}
                    value={liveUrl}
                    onChange={(e) => onLiveUrlChange(e.target.value)}
                    aria-label="Live snapshot URL"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default React.memo(ConsoleToolbar)
