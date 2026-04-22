import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { Cell, Drone } from '@/types/console'
import styles from '@/styles/console.module.css'

interface GridCanvasProps {
  grid: Cell[][]
  drones: Drone[]
  target: { x: number; y: number }
  found: boolean
  loading: boolean
}

const GRID_SIZE = 10
const CELL_SIZE = 34
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE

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

function ownerLabelForCell(cell: Cell, drones: Drone[]): string {
  if (cell.owner >= 0 && drones[cell.owner]) return drones[cell.owner].id
  return cell.ownerId || 'unowned'
}

const GridCanvas: React.FC<GridCanvasProps> = ({ grid, drones, target, found, loading }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [tooltip, setTooltip] = useState<{
    visible: boolean
    x: number
    y: number
    text: string
  }>({ visible: false, x: 0, y: 0, text: '' })
  const [foundKey, setFoundKey] = useState(0)
  const prevFoundRef = useRef(found)

  useEffect(() => {
    if (found && !prevFoundRef.current) {
      setFoundKey((k) => k + 1)
    }
    prevFoundRef.current = found
  }, [found])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const cell = grid[y][x]
        // warm grayscale: pull the brightness up/down with slight warm bias
        const base = Math.floor(24 + (1 - entropyValue(cell.certainty)) * 200)
        const r = base
        const g = Math.floor(base * 0.96)
        const b = Math.floor(base * 0.84)
        ctx.fillStyle = `rgb(${r},${g},${b})`
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)

        if (cell.owner >= 0) {
          ctx.fillStyle = `${drones[cell.owner]?.color ?? '#fff'}22`
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
        }

        if (x === target.x && y === target.y) {
          ctx.strokeStyle = found ? '#7fb069' : '#e3a526'
          ctx.lineWidth = 1.5
          ctx.strokeRect(
            x * CELL_SIZE + 2,
            y * CELL_SIZE + 2,
            CELL_SIZE - 4,
            CELL_SIZE - 4,
          )
          // Crosshair marker on target
          ctx.beginPath()
          ctx.moveTo(x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + 4)
          ctx.lineTo(x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE - 4)
          ctx.moveTo(x * CELL_SIZE + 4, y * CELL_SIZE + CELL_SIZE / 2)
          ctx.lineTo(x * CELL_SIZE + CELL_SIZE - 4, y * CELL_SIZE + CELL_SIZE / 2)
          ctx.stroke()
        }
      }
    }

    ctx.strokeStyle = 'rgba(42, 36, 28, 0.45)'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= GRID_SIZE; i += 1) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }

    drones.forEach((drone) => {
      const displayStatus = mapBackendStatus(drone.status)
      if (drone.stale) {
        ctx.strokeStyle = `${drone.color}55`
        ctx.lineWidth = 1
        ctx.setLineDash([2, 2])
        ctx.strokeRect(
          drone.x * CELL_SIZE + 5,
          drone.y * CELL_SIZE + 5,
          CELL_SIZE - 10,
          CELL_SIZE - 10,
        )
        ctx.setLineDash([])
        return
      }

      if (
        displayStatus === 'transit' &&
        drone.tx != null &&
        drone.ty != null &&
        (drone.x !== drone.tx || drone.y !== drone.ty)
      ) {
        ctx.beginPath()
        ctx.setLineDash([3, 4])
        ctx.moveTo(
          drone.x * CELL_SIZE + CELL_SIZE / 2,
          drone.y * CELL_SIZE + CELL_SIZE / 2,
        )
        ctx.lineTo(
          drone.tx * CELL_SIZE + CELL_SIZE / 2,
          drone.ty * CELL_SIZE + CELL_SIZE / 2,
        )
        ctx.strokeStyle = `${drone.color}88`
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.setLineDash([])
      }

      // Drone body — ring + dot
      const cx = drone.x * CELL_SIZE + CELL_SIZE / 2
      const cy = drone.y * CELL_SIZE + CELL_SIZE / 2
      ctx.beginPath()
      ctx.arc(cx, cy, 7, 0, Math.PI * 2)
      ctx.fillStyle = '#0c0a08'
      ctx.fill()
      ctx.strokeStyle = drone.color
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fillStyle = drone.color
      ctx.fill()
    })
  }, [grid, drones, target, found])

  useEffect(() => {
    draw()
  }, [draw])

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const gridX = Math.floor((event.clientX - rect.left) / CELL_SIZE)
      const gridY = Math.floor((event.clientY - rect.top) / CELL_SIZE)
      if (gridX < 0 || gridX >= GRID_SIZE || gridY < 0 || gridY >= GRID_SIZE) {
        setTooltip((prev) => ({ ...prev, visible: false }))
        return
      }
      const cell = grid[gridY][gridX]
      const owner = ownerLabelForCell(cell, drones)
      setTooltip({
        visible: true,
        x: gridX * CELL_SIZE + CELL_SIZE + 10,
        y: gridY * CELL_SIZE + 10,
        text: `[${gridX},${gridY}] H=${entropyValue(cell.certainty).toFixed(3)} · c=${cell.certainty.toFixed(2)} · ${owner}`,
      })
    },
    [grid, drones],
  )

  const handleMouseLeave = useCallback(() => {
    setTooltip((prev) => ({ ...prev, visible: false }))
  }, [])

  return (
    <div className={styles.gridPanel}>
      <div className={styles.gridHead}>
        <span>Terrain Grid</span>
        <span className={styles.gridHeadBadge}>10 × 10 · Entropy Map</span>
        <span className={styles.gridHeadSpacer} />
        <span>{found ? 'SURVIVOR LOCATED' : 'SCANNING'}</span>
      </div>
      <div className={styles.gridBody}>
        <div className={styles.gridCanvasWrap}>
          <div className={styles.canvasFrame}>
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className={styles.canvas}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            />
            {found && <div key={foundKey} className={styles.foundFlash} />}
            <div
              className={`${styles.tooltip} ${tooltip.visible ? styles.visible : ''}`}
              style={{ left: tooltip.x, top: tooltip.y }}
            >
              {tooltip.text}
            </div>
            <div className={`${styles.loadingOverlay} ${loading ? styles.active : ''}`}>
              Initialising mesh…
            </div>
          </div>

          <div className={styles.legend}>
            <span>HIGH ENTROPY</span>
            <div className={styles.legendGrad} />
            <span>LOW ENTROPY</span>
            <span className={styles.legendHint}>· Hover for cell detail</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default React.memo(GridCanvas)
