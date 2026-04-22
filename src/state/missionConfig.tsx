import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Mission configuration — canonical parameters pushed to every operating surface
 * (Mission, Console, Live). Values are persisted locally so a session survives
 * navigation and page reload, mirroring the behaviour of a real operator fleet
 * console backed by a coordination mesh.
 */
export interface MissionConfig {
  /** Search grid edge (cells per side, square grid). */
  gridSize: number
  /** Total entropy budget distributed across the grid (H₀). */
  totalEntropy: number
  /** Number of drones launched at mission start. */
  droneCount: number
  /** Vertex mesh endpoint (host:port or transport URL). */
  meshEndpoint: string
  /** Live snapshot endpoint used by the Console live mode. */
  snapshotUrl: string
}

export const DEFAULT_MISSION_CONFIG: MissionConfig = {
  gridSize: 10,
  totalEntropy: 100,
  droneCount: 5,
  meshEndpoint: 'vertex://mesh.local:7300',
  snapshotUrl: 'http://127.0.0.1:8765/snapshot.json',
}

const STORAGE_KEY = 'entropyhunt.missionConfig.v1'

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.max(min, Math.min(max, Math.round(value)))
}

function sanitize(partial: Partial<MissionConfig>): MissionConfig {
  const base = { ...DEFAULT_MISSION_CONFIG, ...partial }
  return {
    gridSize: clampInt(base.gridSize, 4, 24),
    totalEntropy: clampInt(base.totalEntropy, 10, 1000),
    droneCount: clampInt(base.droneCount, 2, 24),
    meshEndpoint: (base.meshEndpoint || DEFAULT_MISSION_CONFIG.meshEndpoint).trim().slice(0, 120),
    snapshotUrl: (base.snapshotUrl || DEFAULT_MISSION_CONFIG.snapshotUrl).trim().slice(0, 240),
  }
}

interface MissionConfigContextValue {
  config: MissionConfig
  updateConfig: (patch: Partial<MissionConfig>) => void
  resetConfig: () => void
}

const MissionConfigContext = createContext<MissionConfigContextValue | null>(null)

export const MissionConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<MissionConfig>(() => {
    if (typeof window === 'undefined') return DEFAULT_MISSION_CONFIG
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return DEFAULT_MISSION_CONFIG
      const parsed = JSON.parse(raw) as Partial<MissionConfig>
      return sanitize(parsed)
    } catch {
      return DEFAULT_MISSION_CONFIG
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    } catch {
      /* storage unavailable — ignore */
    }
  }, [config])

  const updateConfig = useCallback((patch: Partial<MissionConfig>) => {
    setConfig((prev) => sanitize({ ...prev, ...patch }))
  }, [])

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_MISSION_CONFIG)
  }, [])

  const value = useMemo(
    () => ({ config, updateConfig, resetConfig }),
    [config, updateConfig, resetConfig],
  )

  return <MissionConfigContext.Provider value={value}>{children}</MissionConfigContext.Provider>
}

export function useMissionConfig(): MissionConfigContextValue {
  const ctx = useContext(MissionConfigContext)
  if (!ctx) {
    throw new Error('useMissionConfig must be used inside <MissionConfigProvider>')
  }
  return ctx
}
